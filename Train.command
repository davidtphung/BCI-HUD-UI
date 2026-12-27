#!/bin/bash
# Keep PyTorch separate from the acquisition environment. Accept paths with spaces.
set -eu
umask 077
root=$(cd "$(dirname "$0")" && pwd -P)
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export PATH="$PATH:/opt/homebrew/opt/python@3.12/bin:/usr/local/opt/python@3.12/bin"
export PATH="$PATH:/opt/homebrew/opt/python@3.11/bin:/usr/local/opt/python@3.11/bin"
if [ "$#" -eq 0 ] || [ "$1" = --help ] || [ "$1" = -h ]; then
  echo 'Use Terminal in the extracted Ganglion Mac kit folder.'
  echo 'bash Train.command [--practice] [--prepare-only] "take.json" ["second.json"]'
  echo 'Drag a saved Ganglion Live JSON into Terminal after the command.'
  echo 'Use --practice only for generated takes. Use --prepare-only for raw arrays.'
  echo 'Training needs a complete guided take. First use downloads PyTorch from PyPI.'
  exit 0
fi
req="$root/analysis/live/requirements.txt"
env="$root/.venv-train"
if [ ! -s "$req" ] || [ ! -s "$root/analysis/live/train.py" ] || [ ! -s "$root/analysis/live/recording.py" ] || [ ! -s "$root/analysis/live/report.py" ]; then
  echo 'Missing trainer files. Extract the complete Ganglion Mac kit.' >&2
  exit 1
fi
compatible() {
  "$1" -I -B -S -c 'import sys; raise SystemExit(sys.version_info[:2] not in ((3,11),(3,12)))' 2>/dev/null
}
if [ ! -e "$env" ]; then
  python=""
  for candidate in "$root/.venv/bin/python" python3.12 python3.11 python3; do
    if [[ "$OSTYPE" == darwin* ]] && [ "$(command -v "$candidate" || true)" = /usr/bin/python3 ] && ! /usr/bin/xcode-select -p >/dev/null 2>&1; then continue; fi
    if compatible "$candidate"; then python="$candidate"; break; fi
  done
  if [ -z "$python" ]; then
    echo 'Install Python 3.11 or 3.12. With Homebrew, use brew install python@3.12.' >&2
    exit 1
  fi
  "$python" -I -m venv "$env"
fi
python="$env/bin/python"
if [ ! -f "$env/pyvenv.cfg" ] || ! compatible "$python"; then
  echo 'The training environment is incomplete. Extract the kit into a fresh folder.' >&2
  exit 1
fi
if ! cmp -s "$req" "$env/requirements.txt" || ! "$python" -I -c "import numpy,torch" >/dev/null 2>&1; then
  echo 'Installing NumPy and CPU training tools inside .venv-train. First run needs internet.'
  "$python" -I -m pip install --require-virtualenv --only-binary=:all: --disable-pip-version-check -r "$req"
  "$python" -I -c 'import numpy,torch'
  cp "$req" "$env/requirements.txt"
fi
exec "$python" -I "$root/analysis/live/train.py" "$@"
