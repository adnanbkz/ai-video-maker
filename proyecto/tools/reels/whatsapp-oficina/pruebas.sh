#!/bin/zsh
# Las tres imágenes de prueba, de principio a fin: pantallas (Remotion) → escena (Blender) → textos encima (Remotion).
#   pruebas.sh                    las buenas: 1080, 32 muestras  → 2026-12-29_whatsapp-oficina/pruebas/{1_titulo,2_opciones,3_remate}.png
#   ANCHO=540 MUESTRAS=8 SALIDA=/tmp/x pruebas.sh     rápidas, a otra carpeta
#   SOLO=textos pruebas.sh        solo los textos, sobre los fotogramas de Blender que ya haya
set -e
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; V=${ROOT:h:h}; W=$V/2026-12-29_whatsapp-oficina
BLENDER=$V/serie-pov-it/nuevos/blender-turno.sh
export ANCHO=${ANCHO:-1080} MUESTRAS=${MUESTRAS:-32} PNG=1
DST=${SALIDA:-$W/pruebas}; FOT=$W/fotogramas/prueba; [[ -n $SALIDA ]] && FOT=$SALIDA/limpias
TITULO=30; OPCIONES=306; REMATE=1062          # segundos 1,0 · 10,2 · 35,4
mkdir -p $DST $FOT; cd $AQUI
if [[ $SOLO != textos ]]; then
  python3 tiempos.py; ./pantallas.sh foto $TITULO $OPCIONES $REMATE
  SALIDA=$FOT $BLENDER -b --factory-startup -P escena_oficina.py -- $TITULO | grep -E "FRAME|Error|line" || true
  SALIDA=$FOT $BLENDER -b --factory-startup -P escena_cama.py -- $OPCIONES,$REMATE | grep -E "FRAME|Error|line" || true
fi
cd $ROOT
PUB=$(mktemp -d); trap 'rm -rf $PUB' EXIT       # un «public» de quita y pon: el de verdad pesa casi 1 GB
mkdir -p $PUB/whatsapp-oficina/prueba; cp -Rc public/fonts $PUB/fonts; cp -c $FOT/f*.png $PUB/whatsapp-oficina/prueba/
npx remotion bundle src/reels/whatsapp-oficina/index.ts --out-dir=$PUB.paq --public-dir=$PUB --log=error >/dev/null
for p in 1_titulo:$TITULO 2_opciones:$OPCIONES 3_remate:$REMATE; do
  npx remotion still $PUB.paq WhatsappOficina $DST/${p%%:*}.png --frame=${p##*:} --props='{"fotos":true,"revisa":false}' --gl=angle --log=error
  # y los textos, medidos: solapes, zona segura (x 40-1040, y 250-1500) y lo que no se puede tapar (zonas.ts)
  npx remotion render $PUB.paq WhatsappOficina $PUB/r --sequence --image-format=jpeg --scale=0.1 --muted --frames=${p##*:}-${p##*:} --props='{"fotos":true,"revisa":true}' --gl=angle --log=verbose 2>&1 | grep -oE "REVISA .*" | head -5
done
rm -rf $PUB.paq
echo "listas en $DST"
