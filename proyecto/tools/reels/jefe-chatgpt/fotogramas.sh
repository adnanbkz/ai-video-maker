#!/bin/zsh
# Los fotogramas de jefe-chatgpt, por tramos y sin repetir los que ya están (se puede cortar y volver a lanzar).
#   tools/reels/jefe-chatgpt/fotogramas.sh 540  [oficina|rellano|todo]   → W/borradores/fotogramas-540/{oficina,rellano,puerta,mirilla}/fNNNNN.jpg   (16 muestras)
#   tools/reels/jefe-chatgpt/fotogramas.sh 1080 [oficina|rellano|todo]   → W/fotogramas-1080/{…}                                                      (48 muestras)
# Blender va siempre por blender-turno.sh (PRIO). DESDE=a HASTA=b limita los fotogramas; para rehacer unos, se borran antes.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; V=${ROOT:h:h}; W=$V/2026-12-29_jefe-chatgpt; TURNO=$V/serie-pov-it/nuevos/blender-turno.sh
ANCHO=${1:-540}; QUE=${2:-todo}
if [[ $ANCHO == 540 ]]; then D=$W/borradores/fotogramas-540; N=16; LADO=900; PASO=90; else D=$W/fotogramas-1080; N=48; LADO=2000; PASO=60; fi
cd $ROOT; mkdir -p $D
fr() { .venv/bin/python -c "import json;j=json.load(open('src/reels/jefe-chatgpt/tiempos.json'));print(round(j['t']['$1']*j['fps']))" }
MIR=$(fr mirilla); CON=$(fr congela); A=${DESDE:-0}; B=${HASTA:-$CON}
export ANCHO MUESTRAS=${MUESTRAS:-$N} LADO SALTA=1 PRIO=${PRIO:-1}
mira() { grep -E "Error|AVISO|Traceback" || true }
falta() { local f; for ((f = $2; f <= $3; f++)); do [[ -s $1/f$(printf %05d $f).jpg || -s $1/f$(printf %05d $f).png ]] || return 0; done; return 1 }
tramos() {   # escena.py, carpeta, primero, último
  local a b; for ((a = $3; a <= $4; a += PASO)); do b=$((a + PASO - 1)); ((b > $4)) && b=$4
    falta $D/$2 $a $b || continue
    SALIDA=$D/$2 $TURNO -b --factory-startup -P $AQUI/$1 -- $a-$b 2>&1 | mira; echo "$2 $a-$b $(date +%H:%M:%S)"; done
}
if [[ $QUE == (todo|oficina) ]]; then tramos escena.py oficina $A $((B < MIR ? B : MIR - 1)); fi
if [[ $QUE == (todo|rellano) ]]; then
  PUERTA=1 SALE=$D/puerta $TURNO -b --factory-startup -P $AQUI/mirilla.py 2>&1 | mira
  tramos mirilla.py rellano $((A > MIR ? A : MIR)) $B
  .venv/bin/python $AQUI/mirilla_lente.py $D/rellano $D/puerta $D/mirilla $ANCHO jpg | tail -1
fi
echo "listo: $D"
