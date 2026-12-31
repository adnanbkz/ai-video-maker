#!/bin/zsh
# Dibujos de jefe-chatgpt que van pegados en la escena 3D → W/pantallas/
#   pantallas.sh           todo: cajas y papeles fijos, y las tres secuencias que cambian (portatil, raya, escribe), con el número del fotograma del vídeo
#   pantallas.sh fijas     solo los cuatro dibujos quietos          pantallas.sh portatil | raya | escribe   solo esa secuencia
# Si cambia tiempos.json, se repiten las secuencias. Tarda alrededor de un minuto.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_jefe-chatgpt
IDX=$ROOT/src/reels/jefe-chatgpt/pantallas/index.ts; cd $ROOT; mkdir -p $W/pantallas
PUB=$(mktemp -d); trap 'rm -rf "${PUB:?}"' EXIT             # estos dibujos no usan nada de public/
fr() { .venv/bin/python -c "import json;j=json.load(open('src/reels/jefe-chatgpt/tiempos.json'));print(round(j['t']['$1']*j['fps'])+($2))" }
serie() {   # nombre, primero, último
  rm -rf "${PUB:?}/s" "${W:?}/pantallas/${1:?}"; mkdir -p $W/pantallas/$1
  npx remotion render $IDX $1 $PUB/s --sequence --image-format=jpeg --jpeg-quality=92 --frames=$2-$3 --concurrency=4 --public-dir=$PUB --log=error
  for g in $PUB/s/*.(jpeg|jpg); do mv -f $g $W/pantallas/$1/f$(printf %05d $((10#${${g:t:r}##*-}))).jpg; done
  echo "$1 $2-$3"
}
que=${1:-todo}
if [[ $que == (todo|fijas) ]]; then
  for p in caja-tuya caja-suya papel-baja papel-despido; do npx remotion still $IDX $p $W/pantallas/$p.png --public-dir=$PUB --log=error; echo $p; done
fi
[[ $que == (todo|portatil) ]] && serie portatil $(fr pulgar -8) $(fr mirilla -1)
[[ $que == (todo|raya) ]] && serie raya $(fr subraya -1) $(fr subraya 18)
[[ $que == (todo|escribe) ]] && serie escribe $(fr escribe -1) $(fr escrito 1)
exit 0
