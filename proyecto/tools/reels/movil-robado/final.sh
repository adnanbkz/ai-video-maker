#!/usr/bin/env bash
# Final a 1080 de movil-robado, cuando Adnan dé el visto bueno al borrador:   bash tools/reels/movil-robado/final.sh
# Blender por tramos cortos y con turno (se salta los fotogramas ya hechos: si se corta, se lanza otra vez), mezcla y montaje.
set -euo pipefail
export PATH=/opt/homebrew/bin:$PATH
cd "$(dirname "$0")/../../.."
W="$(cd ../../2026-12-29_movil-robado && pwd)"; TURNO="$(cd ../../serie-pov-it/nuevos && pwd)/blender-turno.sh"; F="$W/fotogramas-1080"; N=movil-robado
FIN=$(python3 -c "import json;j=json.load(open('src/reels/$N/tiempos.json'));print(round(j['t']['congela']*j['fps']))")
mkdir -p "$F"
[ -f "$W/pantallas/portatil/f$(python3 -c "import json;j=json.load(open('src/reels/$N/tiempos.json'));print(f\"{round(j['t']['vibra']*j['fps']):05d}\")").jpg" ] || { echo "ERROR: faltan las pantallas de estos tiempos (pantallas.sh)"; exit 1; }
for a in $(seq 0 100 "$FIN"); do
  b=$((a + 99)); [ "$b" -gt "$FIN" ] && b=$FIN
  SALTA=1 ANCHO=1080 MUESTRAS=24 SALIDA="$F" PRIO=${PRIO:-1} "$TURNO" -b --factory-startup -P tools/reels/$N/dormitorio.py -- "$a-$b" > "$F/tramo.log" 2>&1 || { tail -20 "$F/tramo.log"; exit 1; }
  echo "fotogramas $a-$b · $(date +%H:%M:%S)"
done
GUARDAR=1 .venv/bin/python tools/reels/$N/mezcla.py
bash tools/reels/$N/montar.sh
