#!/bin/zsh
# Las tres imágenes de prueba (1080×1920) en <vídeo>/pruebas/. Tarda menos de un minuto si no hay cola en Blender.
#   tools/reels/bizum-150/pruebas.sh            MUESTRAS=32 por defecto
set -e
P=${0:A:h:h:h:h}; V=${P:h:h}/2026-12-29_bizum-150; T=$(mktemp -d)
B=${P:h:h}/serie-pov-it/nuevos/blender-turno.sh
cd $P
python3 tools/reels/bizum-150/tiempos.py
tools/reels/bizum-150/pantallas.sh foto movil 30 110 216 255
tools/reels/bizum-150/pantallas.sh foto jose 996 1048
export ANCHO=1080 MUESTRAS=${MUESTRAS:-32} PNG=1 SALIDA=$T
$B -b --factory-startup -P tools/reels/bizum-150/escena_terraza.py -- 30,216
$B -b --factory-startup -P tools/reels/bizum-150/escena_jose.py -- 1048
node tools/reels/bizum-150/prueba.mjs $T $V/pruebas 1 30=1_titulo 216=2_opciones 1090=3_remate
rm -rf $T
