#!/bin/zsh
# Las tres imágenes de prueba, de principio a fin → W/pruebas/{1_titulo,2_opciones,3_remate}.png
#   prueba.sh            a 1080 con 28 muestras
#   ANCHO=540 MUESTRAS=8 prueba.sh /ruta/borrador     borrador rápido en otra carpeta
# Los fotogramas salen de tiempos.json, así que siguen valiendo cuando lleguen las voces.
set -e
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_movil-robado; TURNO=${ROOT:h:h}/serie-pov-it/nuevos/blender-turno.sh
DST=${1:-$W/pruebas}; mkdir -p $DST
cd $ROOT
python3 $AQUI/tiempos.py >/dev/null
read TI OP RE <<< $(node -p "const j=JSON.parse(require('fs').readFileSync('src/reels/movil-robado/tiempos.json','utf8')),f=s=>Math.round(s*j.fps);[f(j.t.banco+0.32),f(j.t.gusta+0.17),f(j.t.ex_escribe+1.3)].join(' ')")
OBRA=$(mktemp -d); trap 'rm -rf $OBRA' EXIT
$AQUI/pantallas.sh foto portatil $OP
$AQUI/pantallas.sh foto movil $RE
cd $AQUI
PNG=1 ANCHO=${ANCHO:-1080} MUESTRAS=${MUESTRAS:-28} SALIDA=$OBRA/escena $TURNO -b --factory-startup -P dormitorio.py -- $TI,$OP,$RE 2>&1 | command grep -E "FRAME|MONTADO|AVISO|Error|Traceback"
cd $ROOT
node tools/reels/movil-robado/prueba.mjs $OBRA/escena $OBRA/textos
cp $OBRA/textos/f$(printf %05d $TI).png $DST/1_titulo.png
cp $OBRA/textos/f$(printf %05d $OP).png $DST/2_opciones.png
cp $OBRA/textos/f$(printf %05d $RE).png $DST/3_remate.png
echo "f$TI f$OP f$RE → $DST"
