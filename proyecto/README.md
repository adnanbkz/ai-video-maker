# proyecto/ · Código y comandos

Remotion 4.0.538 + React 18 + three.js. Herramientas de voz y mezcla en Python. Todo se ejecuta desde `proyecto/`.

## Puesta en marcha

```bash
npm ci                                   # incluye Sculta y Playwright
npx playwright install chromium          # una vez, fuera de la nube (para la portada)
python3 -m venv .venv && .venv/bin/pip install faster-whisper numpy   # en el Mac ya está hecho
# Prueba de humo (3 s del reel de referencia y su miniatura)
npx remotion still  src/index.ts RamBajaThumb out/prueba_miniatura.png
npx remotion render src/index.ts RamBaja out/prueba.mp4 --frames=0-89 --gl=angle
```

## Qué hay

| Carpeta | Qué es |
|---|---|
| `src/speedy/SpeedyTest.tsx` | **Base del estilo speedy**: `World` (variante C = estilo por defecto), `Captions` (caja de selección), `Presenter` (mascota abajo), etiquetas 3D, cámara |
| `src/ag2/AG2Reel.tsx` | Reel completo en estilo speedy con voz, tiempos y mascota |
| `src/fijo/glb.tsx` | `useGLB` para cargar modelos `.glb` en Remotion |
| `src/kit/` | Mascota 2D (`mascota.ts`) y 3D, `motion.tsx`, personajes |
| `src/cpp3d/`, `src/universalbrain/`, `src/explore/` | Últimos reels: 3D con assets reales, capturas grabadas, mezcla con música |
| `src/sap/` + `batman/` + `github/` | Base del mundo Gotham (ciberseguridad) |
| `src/ramb/` + `src/flipper2/` | Estilo anterior (capturas reales); `ramb` se usa para la prueba de humo |
| `src/roc/`, `src/xp/` | Vídeos horizontales en curso |
| `tools/` | Voz, transcripción, mezcla (`mix_plantilla.py`), banco de SFX, `portada/`, guía de `sculta/` |
| `sfx/lib/` | ~1.000 efectos CC0 por categorías + `catalogo.json` |
| `public/` | Material: `mascota/`, `logos/`, `music/` (su canción), `voice/`, `mix/`, uno por reel (no va a GitHub) |

`npx remotion studio` abre todas las composiciones. Cada reel tiene también su entrada `src/index_<tema>.ts`.

## Reel nuevo

Crear `src/<tema>/`, `src/Root<Tema>.tsx` y `src/index_<tema>.ts` partiendo de `src/ag2/` (reel con voz) y de las
piezas de `src/speedy/SpeedyTest.tsx`; añadirlo a `src/Root.tsx`. Las escenas se anclan a las palabras de la
transcripción (`timing.words`), nunca a segundos a mano. Para montar antes de tener la voz: `tools/placeholder_timing.py`.

## Voz

Reglas: quitar respiraciones y pausas largas, **nunca cortar dentro de una palabra ni el final**, nunca cortar por los
huecos entre palabras de Whisper, acelerar como mucho 1,1×.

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
python3 tools/from_transcript.py voice_src/<tema>.words.json public/voice/<tema>.wav src/<tema>.timing.json
python3 tools/envelope.py public/voice/<tema>.wav src/<tema>.env.json      # boca de la mascota
```

Corregir "aía" → IA y palabras partidas. Lo que manda es lo que dijo, no el guion. Si duda entre palabras cortas,
comparar con el modelo `medium`.

## Sonido y mezcla

```bash
cp tools/mix_plantilla.py tools/mix_<tema>.py   # cambiar TEMA y escribir los cue() → public/mix/<tema>.wav
```

- Nunca partir de una mezcla antigua. `cue(t, "whoosh", 0.09)` da otra variante cada vez; `banco.guardar()` al final.
- Foley en cada movimiento (whoosh en giros de cámara, tap al encajar piezas, pop en etiquetas, toggle en LEDs,
  success/error en estados). Volumen con voz ~0,05–0,2.
- **Cada clic en pantalla lleva su sonido** (`click` o `toggle`), el mismo aparato en todo el reel.
- La plantilla mete su canción ~26 dB por debajo de la voz. Resultado: -14 LUFS, pico ≤ -1,5 dB.
- Si el reel abre con un tramo sin voz, el `loudnorm` sube la música ahí: usar ganancia fija + limitador
  (ver `tools/mix_cpp3d.py`).
- Remotion solo reproduce `public/mix/<tema>.wav` (si falta, el render falla con `EPIPE`).

## 3D

- **Sculta** (3D por código, sin GPU) para piezas a medida: servidores, chips, carcasas, texto 3D. Chuleta:
  `npx sculta spec`. Modelo → GLB + vista previa de 4 ángulos (mirarla antes de usarlo; `--scene` siempre que haya
  varias piezas):
  `npx sculta eval --strict --scene --out public/modelos3d/<tema>/<pieza>.glb --render /tmp/<pieza>.png < pieza.sculta`.
  Guía y ejemplo en `tools/sculta/`. No hace personajes ni animación.
- **Blender** (Mac, addon MCP): modelos de Sketchfab y HDRI de Poly Haven (casillas en N → MCP for Blender).
- **Imagen → 3D:** Higgsfield `generate_3d` (gasta créditos).
- En Remotion: `useGLB` fuera del `<ThreeCanvas>`. Fotogramas de prueba antes del render largo. Cuando el vídeo esté
  en Drive, los fotogramas renderizados sobran (ocupan GB): proponer a Adnan borrarlos.

## Render

```bash
# revisión
npx remotion render src/index_<tema>.ts <Comp> out/<tema>_v1.mp4 --concurrency=4 --gl=angle
# final (siempre PNG; con three.js: el mismo comando SIN --gl=angle)
npx remotion render src/index_<tema>.ts <Comp> out/AAAA-MM-DD_<tema>_video-calidad-maxima.mp4 \
  --concurrency=4 --crf=16 --image-format=png --x264-preset=slow --gl=angle
```

Gotcha: un componente que hace `return null` antes de un hook rompe el render (error React #300).

## Portada

`tools/portada/`: `node render.js ejemplos/muse-charm.json /ruta/AAAA-MM-DD_<tema>` saca la vertical (1080×1920) y
la de YouTube (1280×720) desde un JSON. Sin la capa de la cara (2026-12-10). El estilo de portada está por decidir:
ver README.

## Subir a Drive

En el Mac: copiar los 3 archivos a `~/Library/CloudStorage/GoogleDrive-<cuenta>/My Drive/VIDEOS/AAAA-MM-DD_<tema>/`
(la app Google Drive tiene que estar abierta: `open -a "Google Drive"`). Desde la nube el conector solo sube ~3 MB:
el vídeo va por el Mac. Comprobar con `python3 tools/mdat_md5.py <mp4>` que la copia es idéntica.
El vídeo no se queda en el Mac.

## Material de internet

- Capturas y grabaciones: Playwright (deviceScaleFactor 3), enteras. Si la web bloquea, el navegador del Mac.
- Logos: simple-icons (jsdelivr), webs oficiales. Wikimedia limita con 429: pocas búsquedas y pausas.
- Reels de referencia: `rea-video` para despiezarlos.
- TTS solo si Adnan lo pide: ElevenLabs, voz Emilio (`ZCh4e9eZSUf41K4cmCEL`). Receta con más vida (2026-12-20, Adnan:
  "perfecto"; con una sola toma de `eleven_multilingual_v2` "suena igual toda la frase"): `eleven_v4`, stability 0,3,
  similarity 0,8, **una toma por frase** con 1–2 etiquetas de tono en inglés (`[curious]`, `[excited]`, `[confident]`,
  `[playful]`, `[serious]`, `[reassuring]`), texto pasado antes por `tools/voz/pronunciar.py tts` y tomas unidas con
  `tools/voz/unir_tomas.py --keep 0.2`. Ejemplo: `tools/mix_graphify.py` / `src/graphify/`.
  **Menos entusiasmo (2026-12-22, Adnan: "bájale un poco el entusiasmo... está bien pero demasiado", para los próximos
  vídeos):** nada de `[excited]` ni `[playful]`; usar `[confident]`, `[curious]`, `[warm]` y stability 0,5. Animación
  igual de tranquila: entradas sin rebote, sin saltos de la mascota y cámara suave.
