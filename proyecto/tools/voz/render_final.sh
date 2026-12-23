#!/usr/bin/env bash
# Render final con los checks de voz por delante (2026-11-22). Si la voz tiene pausas largas, NO renderiza.
# Uso: bash tools/voz/render_final.sh <tema> <Composicion> [--3d]
set -euo pipefail
cd "$(dirname "$0")/../.."
TEMA=$1; COMP=$2
python3 -I tools/voz/pausas.py check "public/voice/$TEMA.wav"
[ -f "public/mix/$TEMA.wav" ] || { echo "Falta public/mix/$TEMA.wav (python3 tools/reels/mix_$TEMA.py)"; exit 1; }
[ "public/mix/$TEMA.wav" -nt "public/voice/$TEMA.wav" ] || { echo "La mezcla es más vieja que la voz: vuelve a mezclar"; exit 1; }
GL="--gl=angle"; [ "${3:-}" = "--3d" ] && GL=""
npx remotion render ${ENTRY:-src/index.ts} "$COMP" "out/${TEMA}_final.mp4" --concurrency=4 --crf=16 --image-format=png --x264-preset=slow $GL
