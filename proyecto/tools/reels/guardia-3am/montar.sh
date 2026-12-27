#!/usr/bin/env bash
# Montaje del reel guardia-3am: fotogramas de Blender → public/guardia-3am/escena.mp4 → render de Remotion (textos + audio).
#   BORRADOR=1 bash tools/reels/guardia-3am/montar.sh   → W/borradores/guardia-3am_borrador_<día-hora>.mp4 (540×960, rápido)
#   bash tools/reels/guardia-3am/montar.sh              → W/guardia-3am_final.mp4 (1080×1920, crf 16, PNG, preset slow)
# Entorno:
#   SOLO=escena   solo el vídeo de fondo        SOLO=render   solo Remotion (usa la escena que haya)
#   SOLO=revisa   mide los textos en todos los fotogramas y avisa de solapes o salidas de la zona segura (no guarda vídeo)
#   FRAMES=300-420  solo ese trozo del render   HILOS=4  fotogramas a la vez
#   FOTOS=carpeta  otra carpeta de fotogramas   SALIDA=x.mp4  otro archivo de salida
set -euo pipefail
cd "$(dirname "$0")/../../.."
W="$(cd ../../2026-12-27_guardia-3am && pwd)"
ENTRADA=src/reels/guardia-3am/index.ts
ESCENA=public/guardia-3am/escena.mp4
BORRADOR=${BORRADOR:-}; SOLO=${SOLO:-}; HILOS=${HILOS:-4}
FOTOS=${FOTOS:-$W/fotogramas}
TRAMO=(); [ -n "${FRAMES:-}" ] && TRAMO=(--frames="$FRAMES")
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

if [ "$SOLO" = revisa ]; then
  npx remotion render $ENTRADA Guardia3am "$TMP/revisa" --sequence --image-format=jpeg --scale=0.1 --muted --gl=angle --concurrency="$HILOS" \
    --props='{"revisa":true,"relleno":true}' --log=verbose ${TRAMO[@]+"${TRAMO[@]}"} > "$TMP/log" 2>&1 || { tail -20 "$TMP/log"; exit 1; }
  grep -o 'REVISA [0-9]* .*' "$TMP/log" | sort -u -k2,2n > "$TMP/r" || true
  echo "fotogramas medidos: $(wc -l < "$TMP/r" | tr -d ' ') · con problemas: $(grep -c ' MAL ' "$TMP/r" || true)"
  grep ' MAL ' "$TMP/r" || true
  echo "capas que coinciden (desde → hasta):"
  python3 - "$TMP/r" <<'PY'
import re, sys
ant = None
for l in open(sys.argv[1]):
    m = re.match(r"REVISA (\d+) \[(.*?)\]", l)
    f, c = int(m[1]), m[2]
    if c != ant:
        print(f"  f{f:05d}  {c or '(nada)'}")
        ant = c
PY
  exit 0
fi

if [ "$SOLO" != render ]; then
  mkdir -p public/guardia-3am
  ANCHO=1080; [ -n "$BORRADOR" ] && ANCHO=540
  python3 - "$FOTOS" "$TMP" "$ANCHO" "$ESCENA" "$TMP/negro.jpg" <<'PY'
import itertools, json, os, struct, subprocess, sys
fotos, tmp, ancho, sale, negro = sys.argv[1:]
ancho = int(ancho)
j = json.load(open("src/reels/guardia-3am/tiempos.json"))
corte, total = round(j["t"]["corte_jose"] * j["fps"]), j["frames"]

def mide(p):
    """ancho de la imagen, o None si no existe o está a medio escribir"""
    try:
        d = open(p, "rb").read()
    except OSError:
        return None
    if d[:4] == b"\x89PNG":
        return struct.unpack(">I", d[16:20])[0] if b"IEND" in d[-16:] else None
    if d[:2] != b"\xff\xd8" or d[-2:] != b"\xff\xd9":
        return None
    i = 2
    while i < len(d) - 9:
        if d[i] != 0xFF:
            return None
        m, n = d[i + 1], struct.unpack(">H", d[i + 2:i + 4])[0]
        if 0xC0 <= m <= 0xCF and m not in (0xC4, 0xC8, 0xCC):
            return struct.unpack(">H", d[i + 7:i + 9])[0]
        i += 2 + n
    return None

def tramos(l):
    out = []
    for _, g in itertools.groupby(enumerate(l), lambda q: q[1] - q[0]):
        g = [q[1] for q in g]
        out.append(f"{g[0]}" if len(g) == 1 else f"{g[0]}–{g[-1]} ({len(g)})")
    return ", ".join(out)

lista = []
for carpeta, a, b in (("dormitorio", 0, corte), ("jose", corte, total)):
    hay, anchos = {}, {}
    for f in range(a, b):
        for ext in ("jpg", "png"):
            p = os.path.join(fotos, carpeta, f"f{f:05d}.{ext}")
            w = mide(p)
            if w and (f not in hay or os.path.getmtime(p) > os.path.getmtime(hay[f])):
                hay[f], anchos[f] = p, w
    if not hay:
        print(f"AVISO {carpeta}: no hay ningún fotograma ({a}–{b-1}); va en negro")
        if not os.path.exists(negro):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x0A0E16:s=540x960", "-frames:v", "1", negro], check=True)
        lista += [negro] * (b - a)
        continue
    faltan = [f for f in range(a, b) if f not in hay]
    if faltan:
        print(f"AVISO {carpeta}: faltan {len(faltan)} de {b-a} fotogramas, se repite el anterior: {tramos(faltan)}")
    peq = [f for f in hay if anchos[f] < 1080]
    if peq and ancho == 1080:
        print(f"AVISO {carpeta}: {len(peq)} fotogramas son de borrador (menos de 1080 px): {tramos(sorted(peq))}")
    ant = hay[min(hay)]
    for f in range(a, b):
        ant = hay.get(f, ant)
        lista.append(ant)

# enlaces numerados y un trozo de vídeo por cada racha con la misma extensión
cod = ["-c:v", "libx264", "-preset", "veryfast" if ancho < 1080 else "medium", "-crf", "18" if ancho < 1080 else "8", "-g", "15", "-bf", "0", "-pix_fmt", "yuv420p",
       "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-video_track_timescale", "30000"]
partes = []
for n, (ext, g) in enumerate(itertools.groupby(lista, lambda p: p[-3:])):
    d = os.path.join(tmp, f"s{n}")
    os.makedirs(d)
    for i, p in enumerate(g):
        os.symlink(os.path.abspath(p), os.path.join(d, f"{i:05d}.{ext}"))
    v = os.path.join(tmp, f"s{n}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(j["fps"]), "-i", f"{d}/%05d.{ext}", "-vf",
                    f"scale={ancho}:{ancho*16//9}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p", *cod, v], check=True)
    partes.append(v)
open(os.path.join(tmp, "l.txt"), "w").writelines(f"file '{p}'\n" for p in partes)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "l.txt"), "-c", "copy", "-movflags", "+faststart", sale], check=True)
n = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=width,height,nb_read_packets", "-of", "csv=p=0", sale], capture_output=True, text=True, check=True).stdout.strip()
print("escena:", sale, n, "· esperados", total)
if int(n.split(",")[2]) != total:
    sys.exit("ERROR: la escena no tiene los fotogramas que manda tiempos.json")
PY
fi
[ "$SOLO" = escena ] && exit 0

[ -f public/mix/guardia-3am.wav ] || echo "AVISO: no está public/mix/guardia-3am.wav; el vídeo sale sin sonido"
[ -f "$ESCENA" ] || echo "AVISO: no está $ESCENA; sale el fondo de relleno"
if [ -n "$BORRADOR" ]; then
  mkdir -p "$W/borradores"
  SALE="${SALIDA:-$W/borradores/guardia-3am_borrador_$(date +%d-%H%M).mp4}"
  npx remotion render $ENTRADA Guardia3am "$SALE" --scale=0.5 --image-format=jpeg --crf=22 --x264-preset=veryfast --color-space=bt709 --gl=angle --concurrency="$HILOS" --log=error ${TRAMO[@]+"${TRAMO[@]}"}
else
  if [ -f "$ESCENA" ] && [ "$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$ESCENA")" != 1080 ]; then
    echo "ERROR: $ESCENA es la del borrador; quita SOLO=render para rehacerla a 1080"; exit 1
  fi
  SALE="${SALIDA:-$W/guardia-3am_final.mp4}"
  npx remotion render $ENTRADA Guardia3am "$SALE" --image-format=png --crf=16 --x264-preset=slow --color-space=bt709 --audio-bitrate=320k --gl=angle --concurrency="$HILOS" --log=error ${TRAMO[@]+"${TRAMO[@]}"}
fi
echo "listo: $SALE ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SALE") s)"
