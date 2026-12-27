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
if [ ! -x .venv/bin/python ]; then
  python=""
  for name in python3.12 python3.11 python3; do
    if "$name" -c 'import sys; sys.exit(sys.version_info[:2] not in [(3,11),(3,12)])' 2>/dev/null; then
      python="$name"
      break
    fi
  done
  if [ -z "$python" ]; then echo "Install Python 3.12 first. With Homebrew, use brew install python@3.12. Reopen Terminal and try again." >&2; exit 1; fi
  "$python" -m venv .venv
fi
.venv/bin/python -c 'import sys; sys.exit(sys.version_info[:2] not in [(3,11),(3,12)])' || {
  echo "This checkout’s .venv needs Python 3.11 or 3.12. Try a fresh checkout." >&2
  exit 1
}
if ! cmp -s bridge/requirements.txt .venv/studio-requirements.txt; then
  echo "Installing the pinned BrainFlow dependencies in this folder. This needs internet on first use."
  .venv/bin/python -m pip install --only-binary=:all: --disable-pip-version-check -r bridge/requirements.txt
  cp bridge/requirements.txt .venv/studio-requirements.txt
fi
if [ "$mode" = kit ]; then
  exec .venv/bin/python -u bridge/local_kit.py "$@"
fi
exec .venv/bin/python bridge/stream.py "$mode" "$@"
