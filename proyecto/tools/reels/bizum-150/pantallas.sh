#!/bin/zsh
# Pantallas de bizum-150 → W/pantallas/{movil,jose}/fNNNNN.jpg (NNNNN = fotograma absoluto).
# Uso (desde cualquier sitio):
#   pantallas.sh                               las dos secuencias enteras
#   pantallas.sh movil|jose [desde hasta]      una secuencia, o solo ese tramo de fotogramas ABSOLUTOS
#   pantallas.sh foto movil|jose N [N…]        fotogramas sueltos en su sitio (los de las imágenes de prueba: movil 30 229 · jose 1048)
#   SALIDA=/tmp/x pantallas.sh foto …          …o en otra carpeta, para mirarlos
# Entorno: CONC=4 pestañas a la vez.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_bizum-150
SRC=$ROOT/src/reels/bizum-150; CONC=${CONC:-4}
cd $ROOT

typeset -A COMP INI FIN
COMP=(movil Movil jose Jose); INI=(movil inicio jose corte_jose); FIN=(movil corte_jose jose congela)
rango() { node -p "const j=JSON.parse(require('fs').readFileSync('$SRC/tiempos.json','utf8')),f=k=>Math.round(j.t[k]*j.fps);f('${INI[$1]}')+' '+f('${FIN[$1]}')" }

# un solo paquete para todo, sin copiar public/ (aquí no se usa nada de allí y pesa mucho)
OBRA=$(mktemp -d); trap 'rm -rf $OBRA' EXIT
mkdir $OBRA/vacio
npx remotion bundle src/reels/bizum-150/pantallas/index.ts --out-dir=$OBRA/paquete --public-dir=$OBRA/vacio --log=error >/dev/null

secuencia() { # nombre [desde hasta]
  local n=$1 a b d h g num
  read a b <<< $(rango $n)
  d=${2:-$a}; h=${3:-$b}; (( d < a )) && d=$a; (( h > b )) && h=$b
  local dst=$W/pantallas/$n tmp=$OBRA/$n
  mkdir -p $dst
  npx remotion render $OBRA/paquete ${COMP[$n]} $tmp --sequence --image-format=jpeg --jpeg-quality=93 --frames=$((d - a))-$((h - a)) --gl=angle --concurrency=$CONC --log=error
  for g in $tmp/*.(jpeg|jpg); do num=${${g:t:r}##*-}; mv -f $g $dst/f$(printf %05d $((10#$num + a))).jpg; done
  echo "$n: f$d–f$h (rango $a–$b), $(command ls $dst | wc -l | tr -d ' ') de $((b - a + 1)) en disco"
}
foto() {
  local n=$1 a b f dst=${SALIDA:-$W/pantallas/$1}; shift
  read a b <<< $(rango $n); mkdir -p $dst
  for f in $@; do npx remotion still $OBRA/paquete ${COMP[$n]} $dst/f$(printf %05d $f).jpg --image-format=jpeg --jpeg-quality=95 --frame=$((f - a)) --log=error; done
}
case ${1:-todo} in
  todo) secuencia movil; secuencia jose ;;
  movil|jose) secuencia $@ ;;
  foto) shift; foto $@ ;;
  *) echo "no conozco '$1'"; exit 1 ;;
esac
