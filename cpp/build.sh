#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p public
# No libc, runtime or imported memory. Zig's Clang is an optional alternative.
if command -v em++ >/dev/null 2>&1; then
  em++ cpp/bci_dsp.cpp -std=c++20 -O3 -ffreestanding -nostdlib -fno-builtin -Wl,--no-entry \
    -Wl,--export=dsp_reset -Wl,--export=dsp_sample -Wl,--export=dsp_rms -Wl,--export=spring_velocity -o public/bci_dsp.wasm
elif command -v zig >/dev/null 2>&1; then
  zig c++ -target wasm32-freestanding -std=c++20 -O3 -ffreestanding -nostdlib \
    -Wl,--no-entry -Wl,--export=dsp_reset -Wl,--export=dsp_sample -Wl,--export=dsp_rms -Wl,--export=spring_velocity cpp/bci_dsp.cpp -o public/bci_dsp.wasm
else
  echo "Install Emscripten (em++) or Zig to rebuild. npm run dev also works without WASM." >&2
  exit 1
fi
