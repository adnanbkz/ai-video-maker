#!/usr/bin/env bash
# Montaje de bizum-150: fotogramas de Blender → public/bizum-150/escena.mp4 → Remotion (textos + sonido).
#   BORRADOR=1 bash tools/reels/bizum-150/montar.sh   → W/borradores/bizum-150_borrador_<día-hora>.mp4 (540×960), con W/borradores/fotogramas-540
#   bash tools/reels/bizum-150/montar.sh              → W/bizum-150_final.mp4 (1080×1920, crf 16, PNG, preset slow), con W/fotogramas-1080
# Entorno:
#   SOLO=escena   solo el fondo            SOLO=render   solo Remotion (con la escena que haya)
#   SOLO=revisa   mide los textos en todos los fotogramas: solapes, zona segura y zonas.ts (no guarda vídeo)
#   SOLO=portada  W/2026-12-29_bizum-150_miniatura.png (con BORRADOR=1, en borradores/ y con el fotograma de 540)
#   FRAMES=300-420  un trozo       HILOS=4       FOTOS=carpeta       SALIDA=x.mp4
# No lanza Blender: los fotogramas los hace fotogramas.sh.
set -euo pipefail
cd "$(dirname "$0")/../../.."
N=bizum-150; W="$(cd ../../2026-12-29_$N && pwd)"; ENTRADA=src/reels/$N/index.ts; ESCENA=public/$N/escena.mp4
BORRADOR=${BORRADOR:-}; SOLO=${SOLO:-}; HILOS=${HILOS:-4}
FOTOS=${FOTOS:-$W/$([ -n "$BORRADOR" ] && echo borradores/fotogramas-540 || echo fotogramas-1080)}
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
  npx remotion render $ENTRADA Bizum150 "$TMP/revisa" --sequence --image-format=jpeg --scale=0.1 --muted --gl=angle --concurrency="$HILOS" \
    --public-dir="$PUB" --props='{"revisa":true}' --log=verbose ${TRAMO[@]+"${TRAMO[@]}"} > "$TMP/log" 2>&1 || { tail -20 "$TMP/log"; exit 1; }
  /usr/bin/grep -o 'REVISA [0-9]* .*' "$TMP/log" | sort -u -k2,2n > "$TMP/r" || true
  echo "fotogramas medidos: $(wc -l < "$TMP/r" | tr -d ' ') · con problemas: $(/usr/bin/grep -c ' MAL ' "$TMP/r" || true)"
  /usr/bin/grep ' MAL ' "$TMP/r" || true
  echo "textos a la vez (desde el fotograma…):"
  python3 - "$TMP/r" <<'PY'
import re, sys
ant = None
for l in open(sys.argv[1]):
    m = re.match(r"REVISA (\d+) \[(.*?)\]", l)
    if m[2] != ant: ant = m[2]; print(f"  f{int(m[1]):05d}  {ant or '(nada)'}")
PY
  exit 0
fi
if [ "$SOLO" = portada ]; then
  F0="$FOTOS/terraza/f00000.jpg"; [ -f "$F0" ] || { echo "ERROR: falta $F0"; exit 1; }
  cp "$F0" public/$N/portada.jpg; publica $N/portada.jpg
  SALE="${SALIDA:-$W/$([ -n "$BORRADOR" ] && echo borradores/${N}_miniatura_borrador.png || echo 2026-12-29_${N}_miniatura.png)}"
  npx remotion still $ENTRADA Portada "$SALE" --public-dir="$PUB" --gl=angle --log=error; echo "listo: $SALE"; exit 0
fi
if [ "$SOLO" != render ]; then
  ANCHO=1080; [ -n "$BORRADOR" ] && ANCHO=540
  python3 - "$FOTOS" "$TMP" "$ANCHO" "$ESCENA" "src/reels/$N/tiempos.json" <<'PY'
import json, os, struct, subprocess, sys
fotos, tmp, ancho, sale, tiempos = sys.argv[1:]; ancho = int(ancho); j = json.load(open(tiempos)); d = os.path.join(tmp, "s"); os.makedirs(d)
corte, cong = round(j["t"]["corte_jose"] * j["fps"]), round(j["t"]["congela"] * j["fps"]); mal = []

def mide(p):
    """ancho del JPEG, o None si no existe o está a medio escribir"""
    try: b = open(p, "rb").read()
    except OSError: return None
    if b[:2] != b"\xff\xd8" or b[-2:] != b"\xff\xd9": return None
    i = 2
    while i < len(b) - 9:
        m, n = b[i + 1], struct.unpack(">H", b[i + 2:i + 4])[0]
        if 0xC0 <= m <= 0xCF and m not in (0xC4, 0xC8, 0xCC): return struct.unpack(">H", b[i + 7:i + 9])[0]
        i += 2 + n

for f in range(j["frames"]):                             # Blender para en «congela»: desde ahí la imagen es la misma hasta el final
    q = min(f, cong); p = os.path.join(fotos, "terraza" if q < corte else "jose", f"f{q:05d}.jpg")
    if mide(p) != ancho: mal.append(f)
    os.symlink(os.path.abspath(p), os.path.join(d, f"{f:05d}.jpg"))
if mal: sys.exit(f"ERROR: {len(mal)} fotogramas faltan o no miden {ancho} de ancho, desde el {mal[0]}: fotogramas.sh")
cod = ["-c:v", "libx264", "-threads", "4", "-preset", "veryfast" if ancho < 1080 else "medium", "-crf", "18" if ancho < 1080 else "8", "-g", "15", "-bf", "0", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-video_track_timescale", "30000", "-movflags", "+faststart"]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(j["fps"]), "-i", f"{d}/%05d.jpg", "-vf", f"scale={ancho}:{ancho*16//9}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p", *cod, sale], check=True)
n = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=width,height,nb_read_packets", "-of", "csv=p=0", sale], capture_output=True, text=True, check=True).stdout.strip()
print("escena:", sale, n, "· esperados", j["frames"])
if int(n.split(",")[2]) != j["frames"]: sys.exit("ERROR: la escena no tiene los fotogramas que manda tiempos.json")
PY
fi
[ "$SOLO" = escena ] && exit 0
[ -f public/mix/$N.wav ] || { echo "ERROR: falta public/mix/$N.wav (mezcla.py)"; exit 1; }
publica $N/escena.mp4 mix/$N.wav
if [ -n "$BORRADOR" ]; then
  SALE="${SALIDA:-$W/borradores/${N}_borrador_$(date +%d-%H%M).mp4}"
  npx remotion render $ENTRADA Bizum150 "$SALE" --scale=0.5 --image-format=jpeg --crf=20 --x264-preset=veryfast --color-space=bt709 --gl=angle --public-dir="$PUB" --concurrency="$HILOS" --log=error ${TRAMO[@]+"${TRAMO[@]}"}
else
  [ "$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$ESCENA")" = 1080 ] || { echo "ERROR: $ESCENA es la del borrador; quita SOLO=render para rehacerla a 1080"; exit 1; }
  SALE="${SALIDA:-$W/${N}_final.mp4}"
  npx remotion render $ENTRADA Bizum150 "$SALE" --image-format=png --crf=16 --x264-preset=slow --color-space=bt709 --audio-bitrate=320k --gl=angle --public-dir="$PUB" --concurrency="$HILOS" --log=error ${TRAMO[@]+"${TRAMO[@]}"}
fi
echo "listo: $SALE ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SALE") s)"
