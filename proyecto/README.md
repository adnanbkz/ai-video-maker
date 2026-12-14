# proyecto/ · Código y comandos

Remotion 4.0.538 + React 18 + three.js. Herramientas de voz y mezcla en Python. Todo se ejecuta desde `proyecto/`.

## Puesta en marcha

```bash
npm ci
python3 -m venv .venv && .venv/bin/pip install faster-whisper numpy   # en el Mac ya está hecho
# Prueba de humo (3 s del reel de referencia y su miniatura)
npx remotion still  src/index.ts RamBajaThumb out/prueba_miniatura.png
npx remotion render src/index.ts RamBaja out/prueba.mp4 --frames=0-89 --gl=angle
```

## Qué hay

| Carpeta | Qué es |
|---|---|
| `src/kit/` | Mascota 2D (`mascota.ts`) y 3D, letras y colores (`core.ts`), miniaturas |
| `src/flipper2/engine.tsx` | Motor de los reels con capturas reales (ventanas, subtítulos, anclas a palabras) |
| `src/ramb/` | **Plantilla** para un reel nuevo (con su material, para la prueba de humo) |
| `src/cpp3d/`, `src/universalbrain/`, `src/explore/` | Últimos reels: 3D con assets reales, capturas grabadas, mezcla con música |
| `src/sap/` + `batman/` + `github/` | Base del estilo Gotham (ciberseguridad) |
| `src/roc/`, `src/xp/` | Vídeos horizontales en curso |
| `tools/` | Voz, transcripción, mezcla (`mix_plantilla.py`), banco de SFX (`sfx_banco.py`) |
| `sfx/lib/` | ~1.000 efectos CC0 por categorías + `catalogo.json` |
| `public/` | Material: `mascota/`, `logos/`, `music/` (su canción, no va a GitHub), `voice/`, `mix/`, uno por reel |

`npx remotion studio` abre todas las composiciones. Cada reel tiene también su entrada `src/index_<tema>.ts`.

## Reel nuevo

```bash
cp -r src/ramb src/<tema>          # renombrar componentes y staticFile("ramb/…") → "<tema>/…"
# crear src/Root<Tema>.tsx + src/index_<tema>.ts copiando RootRamb.tsx / index_ramb.ts y añadirlo a src/Root.tsx
```

Las escenas se anclan a las palabras con `A("palabra", n)` (`makeAnchor(timing.words)`; n = enésima vez que se
dice). Nunca segundos a mano. Para montar antes de tener la voz: `tools/placeholder_timing.py`.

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
- Un efecto por entrada (whoosh en cortes, pop/tap en elementos, impact en el giro). Volumen con voz ~0,05–0,2.
- **Cada clic en pantalla lleva su sonido** (`click` o `toggle`), el mismo aparato en todo el reel, en el fotograma
  exacto del clic.
- La plantilla ya mete su canción ~26 dB por debajo de la voz. Resultado: -14 LUFS, pico ≤ -1,5 dB.
- Si el reel abre con un tramo sin voz, el `loudnorm` sube la música ahí: usar ganancia fija + limitador
  (ver `tools/mix_cpp3d.py`).
- Remotion solo reproduce `public/mix/<tema>.wav` (si falta, el render falla con `EPIPE`).

## Render

```bash
# revisión
npx remotion render src/index_<tema>.ts <Comp> out/<tema>_v1.mp4 --concurrency=4 --gl=angle
# final (siempre PNG; 3D con three.js: el mismo comando SIN --gl=angle)
npx remotion render src/index_<tema>.ts <Comp> out/AAAA-MM-DD_<tema>_video-calidad-maxima.mp4 \
  --concurrency=4 --crf=16 --image-format=png --x264-preset=slow --gl=angle
```

Gotcha: un componente que hace `return null` antes de un hook rompe el render (error React #300).

## 3D con Blender

Modelos de Sketchfab y HDRI de Poly Haven con el addon MCP de Blender (casillas en N → MCP for Blender). Fotogramas
de prueba antes del render largo. Cuando el vídeo esté en Drive, los fotogramas renderizados sobran (ocupan GB):
proponer a Adnan borrarlos.

## Subir a Drive

En el Mac: copiar los 3 archivos a `~/Library/CloudStorage/GoogleDrive-<cuenta>/My Drive/VIDEOS/AAAA-MM-DD_<tema>/`
(la app Google Drive tiene que estar abierta: `open -a "Google Drive"`). Desde la nube el conector solo sube ~3 MB:
el vídeo va por el Mac. Comprobar con `python3 tools/mdat_md5.py <mp4>` que la copia es idéntica.
El vídeo no se queda en el Mac.

## Material de internet

- Capturas y grabaciones: Playwright (deviceScaleFactor 3) o el navegador del Mac si la web bloquea.
- Logos: simple-icons (jsdelivr), webs oficiales. Wikimedia limita con 429: pocas búsquedas y pausas.
- Reels de referencia de Instagram: Otto (`tools/ootto-watch`) o `rea-video` para despiezarlos.
- TTS solo si Adnan lo pide: ElevenLabs, voz Emilio (`ZCh4e9eZSUf41K4cmCEL`), `eleven_multilingual_v2`.
