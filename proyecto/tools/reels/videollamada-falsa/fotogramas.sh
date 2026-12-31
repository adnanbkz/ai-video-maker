#!/bin/zsh
# Los fotogramas de videollamada-falsa, por tramos y sin repetir los que ya están (se puede cortar y volver a lanzar).
#   tools/reels/videollamada-falsa/fotogramas.sh 540    → W/borradores/fotogramas-540/fNNNNN.jpg   (16 muestras)
#   tools/reels/videollamada-falsa/fotogramas.sh 1080   → W/fotogramas-1080/fNNNNN.jpg             (48 muestras)
# Blender va siempre por blender-turno.sh (PRIO). DESDE=a HASTA=b limita los fotogramas; para rehacer unos, se borran antes.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; V=${ROOT:h:h}; W=$V/2026-12-29_videollamada-falsa; TURNO=$V/serie-pov-it/nuevos/blender-turno.sh
ANCHO=${1:-540}
if [[ $ANCHO == 540 ]]; then D=$W/borradores/fotogramas-540; N=16; PASO=${PASO:-90}; else D=$W/fotogramas-1080; N=48; PASO=${PASO:-60}; fi
cd $ROOT; mkdir -p $D
CON=$(.venv/bin/python -c "import json;j=json.load(open('src/reels/videollamada-falsa/tiempos.json'));print(round(j['t']['congela']*j['fps']))")
A=${DESDE:-0}; B=${HASTA:-$CON}
export ANCHO MUESTRAS=${MUESTRAS:-$N} SALTA=1 PRIO=${PRIO:-2} SALIDA=$D
falta() { local f; for ((f = $1; f <= $2; f++)); do [[ -s $D/f$(printf %05d $f).jpg ]] || return 0; done; return 1 }
for ((a = A; a <= B; a += PASO)); do
  b=$((a + PASO - 1)); ((b > B)) && b=$B
  falta $a $b || continue
  $TURNO -b --factory-startup -P $AQUI/escena.py -- $a-$b 2>&1 | { grep -E "Error|AVISO|Traceback" || true }
  echo "$a-$b $(date +%H:%M:%S)"
done
echo "listo: $D"
