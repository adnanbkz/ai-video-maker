#!/bin/zsh
# Los fotogramas de Blender de whatsapp-oficina, por tramos y con la cola (blender-turno.sh). Se salta los que ya existen: se puede cortar y repetir.
#   fotogramas.sh 540    → W/borradores/fotogramas-540/fNNNNN.jpg   (540×960, 16 muestras)
#   fotogramas.sh 1080   → W/fotogramas-1080/fNNNNN.jpg             (1080×1920, 32 muestras; el final)
# Los números son los del vídeo. De `congela` al final no hay fotogramas: montar.sh repite el último. Los tramos salen de tiempos.json.
# Entorno: MUESTRAS, PRIO (2), TRAMO (cuántos fotogramas por turno), SOLO=oficina|cama
set -e
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; V=${ROOT:h:h}; W=$V/2026-12-29_whatsapp-oficina; COLA=$V/serie-pov-it/nuevos/blender-turno.sh
export ANCHO=${1:-540} SALTA=1 PRIO=${PRIO:-2}
if [[ $ANCHO == 1080 ]]; then export SALIDA=$W/fotogramas-1080 MUESTRAS=${MUESTRAS:-32}; TRAMO=${TRAMO:-120}; else export SALIDA=$W/borradores/fotogramas-540 MUESTRAS=${MUESTRAS:-16}; TRAMO=${TRAMO:-300}; fi
mkdir -p $SALIDA $W/registros
python3 - $ROOT/src/reels/whatsapp-oficina/tiempos.json $TRAMO "${SOLO:-}" <<'PY' | while read escena a b; do
import json, sys
j = json.load(open(sys.argv[1])); n = int(sys.argv[2]); f = lambda k: round(j["t"][k] * j["fps"])
for e, a, b in (("oficina", 0, f("corte_cama") - 1), ("oficina", f("corte_jose"), f("corte_cama2") - 1), ("cama", f("corte_cama"), f("corte_jose") - 1), ("cama", f("corte_cama2"), f("congela"))):
    if sys.argv[3] in ("", e):
        for i in range(a, b + 1, n): print(e, i, min(b, i + n - 1))
PY
  echo "$(date +%H:%M:%S) $escena $a-$b"
  $COLA -b --factory-startup -P $AQUI/escena_$escena.py -- $a-$b > $W/registros/blender_${ANCHO}_${escena}_$a.log 2>&1 < /dev/null || { tail -20 $W/registros/blender_${ANCHO}_${escena}_$a.log; exit 1; }
done
echo "$(date +%H:%M:%S) fotogramas en $SALIDA: $(command ls $SALIDA | wc -l | tr -d ' ')"
