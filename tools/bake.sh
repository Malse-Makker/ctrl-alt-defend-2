#!/usr/bin/env bash
# Builds rooms at the same time: tools/bake.sh 2 3 4 [--draft]
set -euo pipefail
cd "$(dirname "$0")/.."
npx tsx tools/export-levels.ts
draft=""; ids=()
for a in "$@"; do [[ $a == --draft ]] && draft="--draft" || ids+=("$a"); done
cores=$(( ($(nproc) - 1) / ${#ids[@]} )); (( cores < 2 )) && cores=2
for i in "${ids[@]}"; do
  ( blender -b --factory-startup --threads "$cores" --python-exit-code 1 --python art/blender/build.py -- "level:$i" $draft 2>&1 | grep -E "Error|error|File \"|baked|triangles|level:" | sed "s/^/[$i] /" ) &
done
wait
