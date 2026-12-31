#!/bin/zsh
# Fotogramas seguidos de las dos escenas, por la cola de Blender y en tramos (si se corta, se lanza igual y sigue donde estaba).
#   tools/reels/bizum-150/fotogramas.sh                    borrador: 540×960 en W/borradores/fotogramas-540/{terraza,jose}
#   ANCHO=1080 tools/reels/bizum-150/fotogramas.sh         final: 1080×1920 en W/fotogramas-1080/{terraza,jose}
#   … terraza 860-945                                      rehace solo ese trozo (borra antes esos fotogramas)
# Entorno: MUESTRAS (10 en borrador, 24 en el final) · PROCESOS=2 · PRIO=2
set -e
P=${0:A:h:h:h:h}; W=${P:h:h}/2026-12-29_bizum-150; B=${P:h:h}/serie-pov-it/nuevos/blender-turno.sh; R=$P/tools/reels/bizum-150
export ANCHO=${ANCHO:-540} SALTA=1 PRIO=${PRIO:-2}; export MUESTRAS=${MUESTRAS:-$(( ANCHO < 1080 ? 10 : 24 ))}
D=$W/fotogramas-1080; (( ANCHO < 1080 )) && D=$W/borradores/fotogramas-$ANCHO
TRAMO=$(( ANCHO < 1080 ? 250 : 125 )); mkdir -p $D/terraza $D/jose $D/registros
read CORTE CONG <<< $(node -p "const j=JSON.parse(require('fs').readFileSync('$P/src/reels/bizum-150/tiempos.json','utf8'));Math.round(j.t.corte_jose*j.fps)+' '+Math.round(j.t.congela*j.fps)")
L=()
if [ -n "$1" ]; then
  for f in $(seq -f %05g ${2%-*} ${2#*-}); do rm -f "${D:?}/${1:?}/f$f.jpg"; done
  L=("$1 $2")
else
  for ((a = 0; a < CORTE; a += TRAMO)); do b=$(( a + TRAMO - 1 )); (( b >= CORTE )) && b=$(( CORTE - 1 )); L+=("terraza $a-$b"); done
  L+=("jose $CORTE-$CONG")
fi
print -l $L | xargs -P ${PROCESOS:-2} -L 1 zsh -c 'SALIDA='"$D"'/$0 '"$B"' -b --factory-startup -P '"$R"'/escena_$0.py -- $1 > '"$D"'/registros/$0_$1.log 2>&1; echo "$(date +%H:%M:%S) $0 $1 · hechos $(ls '"$D"'/$0 | wc -l | tr -d " ")"'
echo "fotogramas en disco: terraza $(command ls $D/terraza | wc -l | tr -d ' ') de $CORTE · jose $(command ls $D/jose | wc -l | tr -d ' ') de $(( CONG - CORTE + 1 ))"
