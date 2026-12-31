#!/bin/bash
# Render final en 3 tramos a la vez, más la mezcla de audio.
# Uso, desde la raíz del repo: snacksde-ia/herramientas/render.sh <tema>   → proyecto/out/<tema>/video.mp4
set -euo pipefail
tema=${1:?"Uso: render.sh <tema>"}
cd "$(dirname "$0")/../../proyecto"
out=out/$tema; mkdir -p "$out"; rm -f "$out"/s[123].mp4
npx remotion bundle "src/reels/$tema/index.ts" --out-dir="$out/bundle" --log=error
n=$(python3 -c 'import json,sys; print(int(json.load(open(sys.argv[1]))["duration"]*30+0.5))' "src/reels/$tema/timing.json")
c=$((n / 3)); pids=()
for k in 1 2 3; do
  ini=$(( (k-1)*c )); fin=$(( k == 3 ? n-1 : k*c-1 ))
  npx remotion render "$out/bundle" Snack "$out/s$k.mp4" --frames=$ini-$fin --muted --concurrency=2 --crf=16 --log=error & pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
printf 'file s1.mp4\nfile s2.mp4\nfile s3.mp4\n' > "$out/tramos.txt"
# Remotion saca los tramos en rango completo y bt601; Instagram espera rango de televisión y bt709
ffmpeg -y -v error -f concat -i "$out/tramos.txt" -i "public/$tema/mezcla.wav" -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset fast -crf 17 -c:a aac -b:a 256k -movflags +faststart -shortest "$out/video.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,color_range,nb_frames,duration -of csv "$out/video.mp4"
