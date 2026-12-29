#!/bin/bash
# Fotogramas sueltos en un mosaico, para revisar antes del render largo.
# Uso, desde la raíz del repo: snacksde-ia/herramientas/hoja.sh <tema> 0 1.5 3 8.2   → proyecto/out/<tema>/hoja.png
set -euo pipefail
tema=${1:?"Uso: hoja.sh <tema> <segundo> [segundo...]"}; shift
[[ $# -gt 0 ]] || { echo "Faltan los segundos"; exit 1; }
cd "$(dirname "$0")/../../proyecto"
out=out/$tema; rm -rf "$out/hoja"; mkdir -p "$out/hoja"
npx remotion bundle "src/reels/$tema/index.ts" --out-dir="$out/bundle" --log=error
i=0
for t in "$@"; do printf '%s %03d\n' "$(python3 -c 'import sys; print(round(float(sys.argv[1])*30))' "$t")" $i; i=$((i+1)); done |
  xargs -P 4 -L1 bash -c 'npx remotion still "$0/bundle" Snack "$0/hoja/$2.png" --frame="$1" --scale=0.5 --log=error' "$out"
col=$(( $# < 6 ? $# : 6 ))
ffmpeg -v error -y -framerate 1 -i "$out/hoja/%03d.png" -vf "scale=360:-1,tile=${col}x$(( ($# + col - 1) / col ))" -frames:v 1 "$out/hoja.png"
echo "proyecto/$out/hoja.png"
