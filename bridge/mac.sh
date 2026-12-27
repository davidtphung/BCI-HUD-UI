#!/bin/bash
# Run from a local checkout. Never trust another browser origin implicitly.
set -eu
cd "$(dirname "$0")/.."
case "${1:-}" in
  synthetic|native) mode="--$1" ;;
  usb) mode=--usb ;;
  kit) mode=kit ;;
  *) echo "Usage: bash bridge/mac.sh synthetic|usb|native [--studio] or bash Start.command" >&2; exit 2 ;;
esac
shift
if [ "$mode" != kit ] && { [ "$#" -gt 1 ] || { [ "$#" -eq 1 ] && [ "$1" != --studio ]; }; }; then
  echo "Only --studio is supported as an optional flag." >&2
  exit 2
fi

files=ok
if [ "$mode" = kit ]; then
  if [ "$#" -eq 0 ]; then exec /bin/bash Start.command; fi
  for file in bridge/{local_kit.py,stream.py,doctor.py,requirements.txt} \
              dist/{index.html,kit/index.html,recorder/index.html,channels/index.html,datasets/index.html,live/index.html,bci_dsp.wasm} \
              dist/kit/Ganglion-Mac-Quick-Start.pdf; do
    [ -s "$file" ] || files=incomplete
  done
  if [ "$files" = incomplete ] && [ "$1" != doctor ]; then
    echo "Incomplete studio. Extract the full Mac kit or run npm ci && npm run build in the source checkout." >&2
    exit 1
  fi
elif [ ! -s bridge/doctor.py ]; then
  echo "Missing bridge files. Use a complete source checkout." >&2
  exit 1
fi

# Avoid loading site customizations, site packages or generating bytecode
# while inspecting the runtime. A stale .venv must never install into another Python.
python=""
probe=""
runtime=missing
if [ -e .venv ] || [ -L .venv ]; then runtime=broken; fi
for name in .venv/bin/python python3.12 python3.11 python3; do
  if [ "$name" = .venv/bin/python ]; then
    [ -s .venv/pyvenv.cfg ] && [ -x "$name" ] || continue
  fi
  # On a bare Mac, /usr/bin/python3 can prompt to install developer tools.
  if [[ "$OSTYPE" == darwin* ]] && [ "$(command -v "$name" || true)" = /usr/bin/python3 ] &&
     [ -x /usr/bin/xcode-select ] && ! /usr/bin/xcode-select -p >/dev/null 2>&1; then
    continue
  fi
  version=$("$name" -I -B -S -c 'import sys; print("%d.%d" % sys.version_info[:2])' 2>/dev/null) || continue
  case "$version" in
    3.11|3.12) ;;
    # A different version can still run the standard library checks.
    3.9|3.[1-9][0-9]) probe="$name"; continue ;;
    *) continue ;;
  esac
  python="$name"
  if [ "$runtime" != broken ] || [ "$name" = .venv/bin/python ]; then runtime="$version"; fi
  break
done

if [ "$mode" = kit ] && [ "$1" = doctor ]; then
  if [ -n "$python" ]; then probe="$python"; fi
  if [ -n "$probe" ] && [ -s bridge/doctor.py ]; then
    exec "$probe" -I -B -S bridge/doctor.py "$files" "$runtime"
  fi
  echo "Setup diagnostics  /  Limited offline check"
  if [ "$files" = incomplete ]; then echo "FIX   Extract the full kit or rebuild the source checkout."; fi
  case "$runtime" in
    missing) echo "FIX   Install Python 3.11 or 3.12. With Homebrew, run brew install python@3.12." ;;
    broken) echo "FIX   Extract a fresh kit in a writable folder and use Python 3.11 or 3.12." ;;
  esac
  echo "NEXT  Reopen Terminal and run bash Start.command doctor to check packages, ports and USB candidates."
  echo "Ganglion kit | files=$files | python=$runtime | packages=unknown | 4173=unknown | 8765=unknown | serial=unknown"
  exit 1
fi

case "$runtime" in
  missing) echo "Install Python 3.12 first. With Homebrew, use brew install python@3.12. Reopen Terminal and try again." >&2; exit 1 ;;
  broken) echo "This folder's .venv needs a working Python 3.11 or 3.12. Extract a fresh kit first." >&2; exit 1 ;;
esac
if [ "$python" != .venv/bin/python ]; then
  "$python" -I -m venv .venv || {
    echo "Could not prepare Python. Use a writable folder and Python 3.11 or 3.12 with venv." >&2
    exit 1
  }
fi
if ! .venv/bin/python -I -B -S bridge/doctor.py --packages-ready; then
  echo "Installing the pinned BrainFlow dependencies in this folder. This needs internet on first use."
  .venv/bin/python -m pip install --require-virtualenv --only-binary=:all: --disable-pip-version-check -r bridge/requirements.txt || {
    echo "Installation incomplete. Check PyPI access and keep certificate checks enabled. Retry the software check." >&2
    exit 1
  }
  cp bridge/requirements.txt .venv/studio-requirements.txt
  .venv/bin/python -I -B -S bridge/doctor.py --packages-ready || {
    echo "Package files are missing. Extract a fresh kit in a writable folder and run the software check." >&2
    exit 1
  }
fi
if [ "$mode" = kit ]; then
  exec .venv/bin/python -u bridge/local_kit.py "$@"
fi
exec .venv/bin/python bridge/stream.py "$mode" "$@"
