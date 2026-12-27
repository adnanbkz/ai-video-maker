#!/bin/zsh
# Pantallas del reel guardia-3am → W/pantallas/{portatil,movil,jose}/fNNNNN.jpg (NNNNN = fotograma absoluto), calavera.png y tecleo.json
# Uso (desde cualquier sitio):
#   pantallas.sh                      todo (tecleo, calavera y las tres secuencias)
#   pantallas.sh tecleo|calavera      solo esa pieza
#   pantallas.sh portatil|movil|jose [desde hasta]   una secuencia, o solo ese tramo de fotogramas ABSOLUTOS
# Entorno: CONC=4 pestañas a la vez.
set -e
setopt null_glob
AQUI=${0:A:h}; ROOT=${AQUI:h:h:h}; W=${ROOT:h:h}/2026-12-27_guardia-3am
SRC=$ROOT/src/reels/guardia-3am; IDX=$SRC/pantallas/index.ts; CONC=${CONC:-4}
cd $ROOT

tecleo() {
  node --input-type=module -e '
    import fs from "node:fs"; import { pathToFileURL } from "node:url";
    const d = process.argv[1];
    const { lista } = await import(pathToFileURL(d + "/pantallas/tecleo.mjs").href);
    const l = lista(JSON.parse(fs.readFileSync(d + "/tiempos.json", "utf8")).t);
    fs.writeFileSync(d + "/tecleo.json", "[\n" + l.map((k) => " " + JSON.stringify(k)).join(",\n") + "\n]\n");
    console.log("tecleo.json:", l.length, "pulsaciones");' $SRC
}
calavera() { mkdir -p $W/pantallas; npx remotion still $IDX Calavera $W/pantallas/calavera.png --image-format=png --log=error; echo "calavera.png"; }

secuencia() { # nombre Comp evento_ini evento_fin [desde hasta]
  local n=$1 comp=$2 a b d h
  read a b <<< $(node -p "const j=JSON.parse(require('fs').readFileSync('$SRC/tiempos.json','utf8')),f=k=>k==='0'?0:Math.round(j.t[k]*j.fps);f('$3')+' '+f('$4')")
  d=${5:-$a}; h=${6:-$b}; (( d < a )) && d=$a; (( h > b )) && h=$b
  local dst=$W/pantallas/$n tmp=$W/pantallas/tmp_$n
  rm -rf $tmp; mkdir -p $dst
  npx remotion render $IDX $comp $tmp --sequence --image-format=jpeg --jpeg-quality=92 --frames=$((d - a))-$((h - a)) --concurrency=$CONC --log=error
  local g num
  for g in $tmp/*.(jpeg|jpg); do
    num=${${g:t:r}##*-}
    mv -f $g $dst/f$(printf %05d $((10#$num + a))).jpg
  done
  rm -rf $tmp
  for g in $dst/f*.jpg; do num=$((10#${${g:t:r}#f})); (( num < a || num > b )) && rm -f $g; done  # restos de otros tiempos
  echo "$n: f$d–f$h (rango $a–$b), $(ls $dst | wc -l | tr -d ' ') de $((b - a + 1)) en disco"
}
portatil() { secuencia portatil Portatil teclado_on corte_jose $@ }
movil()    { secuencia movil Movil 0 corte_jose $@ }
jose()     { secuencia jose Jose corte_jose fin $@ }

case ${1:-todo} in
  todo) tecleo; calavera; movil; portatil; jose ;;
  tecleo|calavera|portatil|movil|jose) $@ ;;
  *) echo "no conozco '$1'"; exit 1 ;;
esac
