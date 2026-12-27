#!/bin/bash
# Use from the extracted Ganglion Mac package or a built checkout.
set -eu
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
printf '\nTelepathy Studio  /  OpenBCI Ganglion  /  Mac setup\n\n'
if [ ! -f dist/recorder/index.html ] || [ ! -f dist/index.html ]; then
  echo "No built studio found. Extract the full Mac kit or run npm ci && npm run build in the source checkout." >&2
  exit 1
fi
exec /bin/bash bridge/mac.sh kit "$@"
