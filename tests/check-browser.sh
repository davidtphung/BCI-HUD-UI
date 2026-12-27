#!/usr/bin/env bash
set -euo pipefail
suite=$1
log=$(mktemp)
trap 'rm -f "$log"' EXIT
if ! npm run "test:$suite" 2>&1 | tee "$log"; then
  reason=$(grep -EA10 -m1 'Error|Timeout|net::|FAILED|assertion' "$log" | tr '\n' ' ' || echo 'See the test log')
  echo "::error title=$suite::${reason:0:480}"
  exit 1
fi
echo "::notice title=$suite::$(tail -n 1 "$log")"
