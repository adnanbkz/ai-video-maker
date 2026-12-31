#!/bin/zsh
# Pantalla del móvil del reel whatsapp-madre → W/pantallas/movil/fNNNNN.jpg (NNNNN = fotograma absoluto).
# Antes hacen falta los retratos: blender-turno.sh -b --factory-startup -P retratos.py -- madre,ladron,disfraz,peluca
# Uso (desde cualquier sitio):
#   pantallas.sh                    la secuencia entera
#   pantallas.sh movil desde hasta  solo ese tramo de fotogramas ABSOLUTOS
#   pantallas.sh foto N [N…]        fotogramas sueltos en la misma carpeta (Blender los usa para las pruebas)
# Entorno: CONC=4 pestañas a la vez.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_whatsapp-madre
SRC=$ROOT/src/reels/whatsapp-madre; CONC=${CONC:-4}; DST=$W/pantallas/movil
cd $ROOT; mkdir -p $DST
OBRA=$(mktemp -d); trap 'rm -rf "${OBRA:?}"' EXIT
npx remotion bundle src/reels/whatsapp-madre/pantallas/index.ts --out-dir=$OBRA/paquete --public-dir=$W/pantallas/retratos --log=error >/dev/null
ULT=$(node -p "JSON.parse(require('fs').readFileSync('$SRC/tiempos.json','utf8')).frames-1")
case ${1:-movil} in
  movil)
    d=${2:-0}; h=${3:-$ULT}; (( h > ULT )) && h=$ULT
    npx remotion render $OBRA/paquete Movil $OBRA/movil --sequence --image-format=jpeg --jpeg-quality=93 --frames=$d-$h --gl=angle --concurrency=$CONC --log=error
    for g in $OBRA/movil/*.(jpeg|jpg); do num=${${g:t:r}##*-}; mv -f $g $DST/f$(printf %05d $((10#$num))).jpg; done
    echo "movil: f$d–f$h, $(command ls $DST | wc -l | tr -d ' ') de $((ULT + 1)) en disco" ;;
  foto) shift; for f in $@; do npx remotion still $OBRA/paquete Movil $DST/f$(printf %05d $f).jpg --image-format=jpeg --jpeg-quality=95 --frame=$f --log=error; done; echo "movil: $@" ;;
  *) echo "no conozco '$1'"; exit 1 ;;
esac
