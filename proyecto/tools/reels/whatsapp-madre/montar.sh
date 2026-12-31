#!/usr/bin/env bash
# Montaje de whatsapp-madre: fotogramas de Blender → escena.mp4 → Remotion (textos + sonido).
#   BORRADOR=1 bash tools/reels/whatsapp-madre/montar.sh   → W/borradores/whatsapp-madre_borrador_<día-hora>.mp4 (540×960, con borradores/fotogramas-540)
#   bash tools/reels/whatsapp-madre/montar.sh              → W/whatsapp-madre_final.mp4 (1080×1920, con W/fotogramas-1080, crf 16, PNG, preset slow)
# Entorno:
#   SOLO=escena   solo el fondo            SOLO=render   solo Remotion (con la escena que haya)
#   SOLO=revisa   mide los textos en todos los fotogramas: solapes, zona segura y zonas.ts (no guarda vídeo)
#   SOLO=portada  W/2026-12-29_whatsapp-madre_miniatura.png        FRAMES=300-420  un trozo       HILOS=4       SALIDA=x.mp4
# No lanza Blender: los fotogramas salen antes, por tramos (órdenes en MONTAJE.md). Del congelado al final los pone Remotion.
set -euo pipefail
cd "$(dirname "$0")/../../.."
W="$(cd ../../2026-12-29_whatsapp-madre && pwd)"
N=whatsapp-madre; COMP=WhatsappMadre; ENTRADA=src/reels/$N/index.ts; ESCENA=public/$N/escena.mp4
BORRADOR=${BORRADOR:-}; SOLO=${SOLO:-}; HILOS=${HILOS:-4}
if [ -n "$BORRADOR" ]; then FOTOS="$W/borradores/fotogramas-540"; ANCHO=540; else FOTOS="$W/fotogramas-1080"; ANCHO=1080; fi
TRAMO=(); [ -n "${FRAMES:-}" ] && TRAMO=(--frames="$FRAMES")
TMP=$(mktemp -d); trap 'rm -rf "${TMP:?}"' EXIT
mkdir -p public/$N public/mix "$W/borradores"

# Remotion copia entera la carpeta public (casi 1 GB): se le da una con lo justo. En APFS "cp -c" clona y no ocupa.
publica() {
  PUB="$TMP/public"; rm -rf "${PUB:?}"; mkdir -p "$PUB/$N" "$PUB/mix"; cp -Rc public/fonts "$PUB/fonts"
  local f; for f in "$@"; do if [ -f "public/$f" ]; then cp -c "public/$f" "$PUB/$f"; fi; done
}

if [ "$SOLO" = revisa ]; then
  publica   # sin escena: aquí solo se miden textos
  npx remotion render $ENTRADA $COMP "$TMP/revisa" --sequence --image-format=jpeg --scale=0.1 --muted --gl=angle --concurrency="$HILOS" \
    --public-dir="$PUB" --props='{"revisa":true}' --log=verbose ${TRAMO[@]+"${TRAMO[@]}"} > "$TMP/log" 2>&1 || { tail -20 "$TMP/log"; exit 1; }
  /usr/bin/grep -o 'REVISA [0-9]* .*' "$TMP/log" | sort -u -k2,2n > "$TMP/r" || true
  echo "fotogramas medidos: $(wc -l < "$TMP/r" | tr -d ' ') · con problemas: $(/usr/bin/grep -c ' MAL ' "$TMP/r" || true)"
  /usr/bin/grep ' MAL ' "$TMP/r" || true
  exit 0
fi
if [ "$SOLO" = portada ]; then
  FOTO="$W/fotogramas-1080/f00000.jpg"; [ -f "$FOTO" ] || FOTO="$W/portada-1080/f00000.jpg"
  [ -f "$FOTO" ] || { echo "ERROR: falta el fotograma 0 a 1080 ($FOTO)"; exit 1; }
  cp "$FOTO" public/$N/portada.jpg
  publica $N/portada.jpg; SALE="${SALIDA:-$W/2026-12-29_whatsapp-madre_miniatura.png}"
  npx remotion still $ENTRADA Portada "$SALE" --public-dir="$PUB" --gl=angle --log=error; echo "listo: $SALE"; exit 0
fi
if [ "$SOLO" != render ]; then
  python3 - "$FOTOS" "$TMP" "$ANCHO" "$ESCENA" "src/reels/$N/tiempos.json" <<'PY'
import json, os, subprocess, sys
fotos, tmp, ancho, sale, tiempos = sys.argv[1:]; ancho = int(ancho); j = json.load(open(tiempos)); d = os.path.join(tmp, "s"); os.makedirs(d)
total = round(j["t"]["congela"] * j["fps"]) + 1                                                # el del congelado es el último de Blender
falta = [i for i in range(total) if not os.path.exists(os.path.join(fotos, f"f{i:05d}.jpg"))]
if falta: sys.exit(f"ERROR: faltan {len(falta)} fotogramas en {fotos}: {falta[:12]}…")
for i in range(total + 2): os.symlink(os.path.join(fotos, f"f{min(i, total - 1):05d}.jpg"), os.path.join(d, f"{i:05d}.jpg"))
cod = ["-c:v", "libx264", "-preset", "veryfast" if ancho < 1080 else "medium", "-crf", "16" if ancho < 1080 else "8", "-g", "15", "-bf", "0", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-video_track_timescale", "30000", "-threads", "4", "-movflags", "+faststart"]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(j["fps"]), "-i", f"{d}/%05d.jpg", "-vf", f"scale={ancho}:{ancho*16//9}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p", *cod, sale], check=True)
n = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=width,height,nb_read_packets", "-of", "csv=p=0", sale], capture_output=True, text=True, check=True).stdout.strip()
print("escena:", sale, n, "· de Blender", total, "· el vídeo dura", j["frames"])
if int(n.split(",")[2]) != total + 2: sys.exit("ERROR: la escena no tiene los fotogramas que manda tiempos.json")
PY
fi
[ "$SOLO" = escena ] && exit 0
[ -f public/mix/$N.wav ] || { echo "ERROR: falta public/mix/$N.wav (mezcla.py)"; exit 1; }
publica $N/escena.mp4 mix/$N.wav
if [ -n "$BORRADOR" ]; then
  SALE="${SALIDA:-$W/borradores/${N}_borrador_$(date +%d-%H%M).mp4}"
  npx remotion render $ENTRADA $COMP "$SALE" --scale=0.5 --image-format=jpeg --crf=20 --x264-preset=veryfast --color-space=bt709 --gl=angle --public-dir="$PUB" --concurrency="$HILOS" --log=error ${TRAMO[@]+"${TRAMO[@]}"}
else
  [ "$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$ESCENA")" = 1080 ] || { echo "ERROR: $ESCENA es la del borrador; quita SOLO=render para rehacerla a 1080"; exit 1; }
  SALE="${SALIDA:-$W/${N}_final.mp4}"
  npx remotion render $ENTRADA $COMP "$SALE" --image-format=png --crf=16 --x264-preset=slow --color-space=bt709 --audio-bitrate=320k --gl=angle --public-dir="$PUB" --concurrency="$HILOS" --log=error ${TRAMO[@]+"${TRAMO[@]}"}
fi
echo "listo: $SALE ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SALE") s)"
