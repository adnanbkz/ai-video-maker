#!/bin/zsh
# Las tres imágenes de prueba de jefe-chatgpt, con sus textos → W/pruebas/{1_titulo,2_opciones,3_remate}.png
#   tools/reels/jefe-chatgpt/prueba.sh             1080 × 1920 y 32 muestras (medio minuto)
#   tools/reels/jefe-chatgpt/prueba.sh borrador    lo mismo con 8 muestras, en una carpeta temporal: escribe dónde
# Los segundos salen de «pruebas», en tiempos.py. Blender va siempre por blender-turno.sh.
set -e
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; V=${ROOT:h:h}; W=$V/2026-12-29_jefe-chatgpt; TURNO=$V/serie-pov-it/nuevos/blender-turno.sh
TMP=$(mktemp -d); SAL=$W/pruebas; N=32
if [[ $1 == borrador ]]; then N=8; SAL=$(mktemp -d); fi
cd $ROOT
.venv/bin/python $AQUI/tiempos.py
$AQUI/pantallas.sh > /dev/null
f=($(.venv/bin/python -c "import json; j=json.load(open('src/reels/jefe-chatgpt/tiempos.json')); print(*[round(j['pruebas'][k]*j['fps']) for k in ('titulo','opciones','remate')])"))
export MUESTRAS=$N ANCHO=1080 PNG=1
mira() { grep -E "^FRAME|Error|AVISO" || true }
SALIDA=$TMP/fotos $TURNO -b --factory-startup -P $AQUI/escena.py -- $f[1],$f[2] 2>&1 | mira
SALIDA=$TMP/rellano LADO=2000 $TURNO -b --factory-startup -P $AQUI/mirilla.py -- $f[3] 2>&1 | mira
PUERTA=1 SALE=$TMP/puerta.png $TURNO -b --factory-startup -P $AQUI/mirilla.py 2>&1 | mira
.venv/bin/python $AQUI/mirilla_lente.py $TMP/rellano $TMP/puerta.png $TMP/fotos
node $AQUI/prueba.mjs $TMP/fotos $TMP/con 1 revisa
mkdir -p $SAL
i=1; for n in 1_titulo 2_opciones 3_remate; do mv -f $TMP/con/f$(printf %05d $f[$i]).png $SAL/$n.png; i=$((i + 1)); done
rm -rf $TMP; echo "→ $SAL"
