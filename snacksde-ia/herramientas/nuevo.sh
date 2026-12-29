#!/bin/bash
# Crea un reel nuevo a partir de la plantilla. Uso, desde la raíz del repo: snacksde-ia/herramientas/nuevo.sh <tema>
set -euo pipefail
tema=${1:?"Uso: nuevo.sh <tema>, por ejemplo sueldo-redondo"}
[[ $tema =~ ^[a-z0-9-]+$ ]] || { echo "El tema va en minúsculas, con números y guiones"; exit 1; }
snack=$(cd "$(dirname "$0")/.." && pwd); proy=$snack/../proyecto
src=$proy/src/reels/$tema; pub=$proy/public/$tema
if [[ -e $src || -e $pub ]]; then echo "Ya existe $tema: no se toca"; exit 1; fi
cp -r "$snack/plantilla/src" "$src"; cp -r "$snack/plantilla/public" "$pub"
for f in "$src"/*.tsx; do sed "s#\"TEMA/#\"$tema/#g" "$f" > "$f.tmp"; mv "$f.tmp" "$f"; done
# Audio en silencio para poder sacar fotogramas antes de tener la voz; voz.py lo sustituye
seg=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["duration"])' "$src/timing.json")
ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=stereo -t "$seg" "$pub/mezcla.wav"
echo "Listo: proyecto/src/reels/$tema y proyecto/public/$tema (todavía con las escenas y los tiempos de la beca)"
