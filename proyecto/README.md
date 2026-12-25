# proyecto/ · Código y comandos

Remotion 4.0.538 + React 18 + three.js; voz y mezcla en Python. Todo se ejecuta desde `proyecto/`.

| Carpeta | Qué es |
|---|---|
| [src/](src/README.md) | Código de los vídeos: estilos, reels y piezas comunes |
| [tools/](tools/README.md) | Voz, transcripción, mezcla, portada, capturas |
| [sfx/](sfx/README.md) | Banco de efectos |
| [public/](public/README.md) | Material que carga Remotion |

## Puesta en marcha

```bash
npm ci                                   # incluye Sculta y Playwright
npx playwright install chromium          # una vez, fuera de la nube (para la portada)
python3 -m venv .venv && .venv/bin/pip install faster-whisper numpy   # en el Mac ya está hecho
# Prueba de humo
npx remotion still  src/index.ts RamBajaThumb out/prueba_miniatura.png
npx remotion render src/index.ts RamBaja out/prueba.mp4 --frames=0-89 --gl=angle
```

**En el PC con Windows (2026-12-22):** ya instalado. Usar Git Bash y estas equivalencias:

- `python3` y `.venv/bin/python` → `.venv/Scripts/python.exe` (Python 3.12, creado con `uv`), con `PYTHONUTF8=1`.
- La carpeta del modelo de Whisper se pasa con `cygpath -m "$M"`.
- Drive: `/g/Mi unidad/VIDEOS/` (en lugar de `~/Library/CloudStorage/…`).
- El material que no va a GitHub hay que copiarlo del Mac: `public/music/` (su canción) y `public/sfx/` (sin
  `pad.wav`, `mix_plantilla.py` falla).

## Voz

Quitar respiraciones y pausas largas, **nunca cortar dentro de una palabra ni el final**, ni por los huecos entre palabras
de Whisper. Acelerar como mucho 1,1×.

```bash
# 1. A WAV. Las notas de voz pueden pasar de 0 dBFS: bajar 8 dB en vez de recortar
ffmpeg -i bruto.m4a -af volume=-8dB -ar 44100 -ac 1 voice_src/<tema>_raw.wav
# 2. Quitar respiraciones y huecos largos, 1,08×
THRESH=-32 CLEANGAP=1 python3 tools/tighten.py voice_src/<tema>_raw.wav voice_src/<tema>_tight.wav 1.08 0.3 0.2
# 3. Pausas a 0,18 s como máximo
python3 -I tools/voz/pausas.py fix voice_src/<tema>_tight.wav public/voice/<tema>.wav --keep 0.18
python3 -I tools/voz/pausas.py check public/voice/<tema>.wav
```

Transcribir el bruto y el limpio y comparar: no puede faltar ninguna palabra. Escuchar el final. Mandar a Adnan
`AAAA-MM-DD_<tema>_audio-para-aprobar-tu-voz.m4a` y esperar su OK.

## Transcripción y tiempos

```bash
M=$(ls -d ~/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/*)
.venv/bin/python -I tools/transcribe_local.py "$M" public/voice/<tema>.wav voice_src/<tema>.words.json "palabras raras"
python3 tools/from_transcript.py voice_src/<tema>.words.json public/voice/<tema>.wav src/reels/<tema>/timing.json
```

Corregir "aía" → IA y palabras partidas. Manda lo que dijo, no el guion. Si duda entre palabras cortas, comparar con el
modelo `medium`.

## Sonido y mezcla

```bash
cp tools/reels/mix_plantilla.py tools/reels/mix_<tema>.py   # cambiar TEMA y escribir los cue()
python3 tools/reels/mix_<tema>.py                           # → public/mix/<tema>.wav
```

- Nunca partir de una mezcla antigua. `cue(t, "whoosh", 0.09)` da otra variante cada vez; `banco.guardar()` al final.
- Un sonido por movimiento (cuál y cuándo, en la `direccion.md` del estilo). Con voz, volumen de 0,05 a 0,2.
- **Cada clic en pantalla lleva su sonido** (`click` o `toggle`), el mismo aparato en todo el reel.
- **Estilo hacker (Gotham), 2026-12-25:** siempre `public/music/matryoshka.mp3` ("Matryoshka (Extended)", drenchrome),
  empezando en 0:00 y con **-20 dB de ganancia sobre la pista original** (como el volumen de TikTok que le gustó a Adnan;
  la pista está a -9 LUFS, así que queda a ~-29 LUFS, unos 15 dB por debajo de la voz). Ver `tools/reels/mix_filee-conversor-local.py`.
  El mp3 no va a GitHub (repo público, canción comercial): copia en la carpeta del proyecto `noticiasde-ia/public/music/`.
- En el resto de estilos, la canción de Adnan va ~26 dB por debajo de la voz. Resultado: -14 LUFS, pico ≤ -1,5 dB.
- Si el reel abre sin voz, el `loudnorm` sube ahí la música: ganancia fija + limitador (ver `tools/reels/mix_cpp3d.py`).
- Remotion solo reproduce `public/mix/<tema>.wav` (si falta, el render falla con `EPIPE`).

## Render

```bash
# revisión
npx remotion render src/reels/<tema>/index.ts <Comp> out/<tema>_v1.mp4 --concurrency=4 --gl=angle
# final (siempre PNG; con three.js: el mismo comando SIN --gl=angle)
npx remotion render src/reels/<tema>/index.ts <Comp> out/AAAA-MM-DD_<tema>_video-calidad-maxima.mp4 \
  --concurrency=4 --crf=16 --image-format=png --x264-preset=slow --gl=angle
```

Un componente que hace `return null` antes de un hook rompe el render (error React #300).
Varios renders a la vez: `npx remotion bundle src/index.ts --out-dir out/bundle` una vez y usar `out/bundle` como entrada. Si
cada uno empaqueta por su cuenta, se borran la caché entre ellos y fallan (`EPERM`).
