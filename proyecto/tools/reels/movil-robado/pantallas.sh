#!/bin/zsh
# Pantallas del reel movil-robado → W/pantallas/{movil,portatil}/fNNNNN.jpg (NNNNN = fotograma absoluto).
#   pantallas.sh                              las dos secuencias enteras
#   pantallas.sh movil|portatil               una
#   pantallas.sh foto movil|portatil N [N…]   fotogramas sueltos (para las imágenes de prueba)
# Entorno: CONC=4 pestañas a la vez.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_movil-robado
SRC=$ROOT/src/reels/movil-robado; CONC=${CONC:-4}
cd $ROOT
typeset -A COMP INI FIN
COMP=(movil Movil portatil Portatil); INI=(movil vibra portatil nota); FIN=(movil fin portatil vibra)      # los mismos rangos que pantallas/base.tsx
rango() { node -p "const j=JSON.parse(require('fs').readFileSync('$SRC/tiempos.json','utf8')),f=k=>Math.round(j.t[k]*j.fps);f('${INI[$1]}')+' '+f('${FIN[$1]}')" }
OBRA=$(mktemp -d); trap 'rm -rf $OBRA' EXIT
mkdir $OBRA/vacio
npx remotion bundle src/reels/movil-robado/pantallas/index.ts --out-dir=$OBRA/paquete --public-dir=$OBRA/vacio --log=error >/dev/null

secuencia() {
  local n=$1 a b g num dst=$W/pantallas/$1 tmp=$OBRA/$1
  read a b <<< $(rango $n); mkdir -p $dst; rm -f $dst/f*.jpg
  npx remotion render $OBRA/paquete ${COMP[$n]} $tmp --sequence --image-format=jpeg --jpeg-quality=93 --gl=angle --concurrency=$CONC --log=error
  for g in $tmp/*.(jpeg|jpg); do num=${${g:t:r}##*-}; mv -f $g $dst/f$(printf %05d $((10#$num + a))).jpg; done
  echo "$n: f$a–f$b, $(command ls $dst | wc -l | tr -d ' ') de $((b - a + 1)) en disco"
}
foto() {
  local n=$1 a b f; shift
  read a b <<< $(rango $n); mkdir -p $W/pantallas/$n
  for f in $@; do npx remotion still $OBRA/paquete ${COMP[$n]} $W/pantallas/$n/f$(printf %05d $f).jpg --image-format=jpeg --jpeg-quality=95 --frame=$((f - a)) --log=error; done
}
case ${1:-todo} in
  todo) secuencia movil; secuencia portatil ;;
  movil|portatil) secuencia $1 ;;
  foto) shift; foto $@ ;;
  *) echo "no conozco '$1'"; exit 1 ;;
esac
