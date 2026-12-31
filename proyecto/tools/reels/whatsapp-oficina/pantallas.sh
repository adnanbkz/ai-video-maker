#!/bin/zsh
# Pantallas de whatsapp-oficina → W/pantallas/{monitor,movil}/fNNNNN.jpg (NNNNN = fotograma absoluto del reel).
#   pantallas.sh foto 30 296 1062          esos fotogramas, de las dos pantallas (basta para las imágenes de prueba)
#   pantallas.sh monitor|movil DESDE HASTA  un tramo entero, para animar
set -e
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_whatsapp-oficina; cd $ROOT
OBRA=$(mktemp -d); trap 'rm -rf $OBRA' EXIT; mkdir $OBRA/vacio
npx remotion bundle src/reels/whatsapp-oficina/pantallas/index.ts --out-dir=$OBRA/paquete --public-dir=$OBRA/vacio --log=error >/dev/null
typeset -A COMP; COMP=(monitor Monitor movil Movil)
if [[ $1 == foto ]]; then
  shift; mkdir -p $W/pantallas/monitor $W/pantallas/movil
  for f in $@; do for n in monitor movil; do npx remotion still $OBRA/paquete ${COMP[$n]} $W/pantallas/$n/f$(printf %05d $f).jpg --image-format=jpeg --jpeg-quality=95 --frame=$f --log=error >/dev/null; done; done
else
  n=$1; a=$2; b=$3; mkdir -p $W/pantallas/$n
  npx remotion render $OBRA/paquete ${COMP[$n]} $OBRA/s --sequence --image-format=jpeg --jpeg-quality=93 --frames=$a-$b --gl=angle --concurrency=${CONC:-4} --log=error
  for g in $OBRA/s/*.(jpeg|jpg); do num=${${g:t:r}##*-}; mv -f $g $W/pantallas/$n/f$(printf %05d $((10#$num))).jpg; done
fi
echo "pantallas listas en $W/pantallas"
