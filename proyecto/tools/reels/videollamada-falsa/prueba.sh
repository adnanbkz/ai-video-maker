#!/bin/zsh
# Las tres imágenes de prueba de videollamada-falsa (N04), de principio a fin → 2026-12-29_videollamada-falsa/pruebas/
#   tools/reels/videollamada-falsa/prueba.sh                      a 1080 con 32 muestras, un minuto y pico
#   ANCHO=540 MUESTRAS=8 tools/reels/videollamada-falsa/prueba.sh    rápido, para mirar un cambio (sale en fotogramas/rapida, no en pruebas/)
# No gasta nada: ni voces ni descargas.
set -e
D=${0:A:h}; P=${D:h:h:h}; B=${P:h:h}; W=$B/2026-12-29_videollamada-falsa
BL=$B/serie-pov-it/nuevos/blender-turno.sh
export ANCHO=${ANCHO:-1080} MUESTRAS=${MUESTRAS:-32}
F=33,255,975                                                 # el título (1,1 s), las opciones (8,5 s) y el remate (32,5 s)
SAL=$W/pruebas; [[ $ANCHO = 1080 ]] || SAL=$W/fotogramas/rapida
cd $P; mkdir -p $SAL
filtra() { command grep -E "^FRAME|Error|Traceback|AVISO|REVISA" || true }
python3 $D/tiempos.py
$BL -b --factory-startup -P $D/casillas.py -- 33,75 2>&1 | filtra      # el bucle de asentir dura 90 fotogramas: 255 → 75
node $D/fotos.mjs pantallas Movil $F $W/pantallas/movil
node $D/fotos.mjs pantallas MovilJefe 975 $W/pantallas/movil_jefe
rm -rf $W/fotogramas/prueba
SALIDA=$W/fotogramas/prueba PNG=1 $BL -b --factory-startup -P $D/escena.py -- $F 2>&1 | filtra
node $D/fotos.mjs reel VideollamadaFalsa $F $W/fotogramas/textos $W/fotogramas/prueba
cp $W/fotogramas/textos/f00033.png $SAL/1_titulo.png
cp $W/fotogramas/textos/f00255.png $SAL/2_opciones.png
cp $W/fotogramas/textos/f00975.png $SAL/3_remate.png
echo listo: $SAL
