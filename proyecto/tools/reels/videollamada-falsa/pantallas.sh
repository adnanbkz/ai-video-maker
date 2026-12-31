#!/bin/zsh
# Las dos pantallas de videollamada-falsa → W/pantallas/{movil,movil_jefe}/fNNNNN.jpg, con el número del fotograma del vídeo.
#   pantallas.sh                    las dos enteras (unos 3 minutos)
#   pantallas.sh movil [a-b]        solo tu móvil, entero o de un fotograma a otro          pantallas.sh jefe [a-b]   solo el del jefe
# Antes: tiempos.py, y las casillas de la videollamada (casillas.py). Si cambia tiempos.json, se repiten.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-29_videollamada-falsa
IDX=$ROOT/src/reels/videollamada-falsa/pantallas/index.ts; cd $ROOT; mkdir -p $W/pantallas
PUB=$(mktemp -d); trap 'rm -rf "${PUB:?}"' EXIT
mkdir -p $PUB/videollamada-falsa; cp -Rc $W/pantallas/casillas $PUB/videollamada-falsa/casillas
for q in marta carlos jose paco; do sips -Z 620 $PUB/videollamada-falsa/casillas/$q/* >/dev/null; done      # se ven a la mitad que el jefe: así carga antes
fr() { .venv/bin/python -c "import json;j=json.load(open('src/reels/videollamada-falsa/tiempos.json'));print(round(j['t']['$1']*j['fps'])+($2))" }
serie() {   # composición, carpeta, a-b
  mkdir -p $W/pantallas/$2; rm -rf "${PUB:?}/s"
  npx remotion render $IDX $1 $PUB/s --sequence --image-format=jpeg --jpeg-quality=92 --frames=$3 --concurrency=4 --gl=angle --public-dir=$PUB --log=error >/dev/null
  for g in $PUB/s/*.(jpeg|jpg); do mv -f $g $W/pantallas/$2/f$(printf %05d $((10#${${g:t:r}##*-}))).jpg; done
  echo "$2 $3"
}
que=${1:-todo}
[[ $que == (todo|movil) ]] && serie Movil movil ${2:-0-$(fr congela 0)}
[[ $que == (todo|jefe) ]] && serie MovilJefe movil_jefe ${2:-$(fr suena -2)-$(fr congela 0)}
exit 0
