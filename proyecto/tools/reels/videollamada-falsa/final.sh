#!/usr/bin/env bash
# Final a 1080 de videollamada-falsa, cuando Adnan dé el visto bueno al borrador:   bash tools/reels/videollamada-falsa/final.sh
# Blender por tramos cortos y con turno (se salta los fotogramas ya hechos: si se corta, se lanza otra vez), mezcla y montaje.
set -euo pipefail
export PATH=/opt/homebrew/bin:$PATH
cd "$(dirname "$0")/../../.."
PRIO=${PRIO:-1} tools/reels/videollamada-falsa/fotogramas.sh 1080
GUARDAR=1 .venv/bin/python tools/reels/videollamada-falsa/mezcla.py
bash tools/reels/videollamada-falsa/montar.sh
