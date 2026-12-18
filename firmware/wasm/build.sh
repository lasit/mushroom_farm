#!/usr/bin/env bash
# Builds the fruiting-room rules (FarmLogic) to WebAssembly and embeds them in tools/live/farm_program.js.
# Needs clang and wasm-ld (Ubuntu: apt-get install clang lld). Run from anywhere: firmware/wasm/build.sh
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../build
clang++ --target=wasm32 -O2 -std=c++17 -ffreestanding -fno-exceptions -fno-rtti -nostdlib -Iinclude \
  -Wall -Wextra -Werror -c ../lib/FarmLogic/src/FarmLogic.cpp -o ../build/FarmLogic.wasm.o
clang++ --target=wasm32 -O2 -std=c++17 -ffreestanding -fno-exceptions -fno-rtti -nostdlib -Iinclude \
  -Wall -Wextra -Werror -c wrapper.cpp -o ../build/wrapper.wasm.o
clang --target=wasm32 -O2 -ffreestanding -nostdlib -Wall -Werror -c runtime.c -o ../build/runtime.wasm.o
wasm-ld --no-entry --export=__wasm_call_ctors --export-dynamic --strip-all -o ../build/farm_logic.wasm \
  ../build/FarmLogic.wasm.o ../build/wrapper.wasm.o ../build/runtime.wasm.o
node embed.js ../build/farm_logic.wasm ../../tools/live/farm_program.js
