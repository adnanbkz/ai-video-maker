# proyecto/ · El código para renderizar los reels

Copia del proyecto Remotion de noticiasde.ia (a 2026-12-07) para que **cualquier Claude, en cualquier cuenta**, pueda
montar y renderizar un reel sin acceso a la carpeta del proyecto original (`/mnt/project-files/noticiasde-ia/`).

Probado el 2026-12-07 desde una copia limpia: `npm ci` + render del reel "La RAM bajará en 2028" y su miniatura. Funciona.

## Puesta en marcha (contenedor nuevo o tu Mac)

```bash
cd proyecto
npm ci                                   # Remotion 4.0.538, React 18, three.js, fuentes
pip install faster-whisper numpy         # transcripción palabra a palabra + mezclas
# ffmpeg tiene que estar instalado (en los contenedores de Claude ya está)

# Prueba de humo: renderiza 3 s del reel de referencia y su miniatura
npx remotion still  src/index_ramb.ts RamBajaThumb out/prueba_miniatura.png
npx remotion render src/index_ramb.ts RamBaja out/prueba.mp4 --frames=0-89 --gl=angle
```

`remotion.config.ts` usa el Chromium preinstalado de los contenedores de Claude si existe; si no (tu Mac), Remotion
descarga el suyo. Se puede forzar con `REMOTION_BROWSER=/ruta/al/chrome`.

## Qué hay

| Carpeta | Qué es |
|---|---|
| `src/` | Todas las composiciones (un reel = `src/<tema>/` + `src/Root<Tema>.tsx` + `src/index_<tema>.ts`), los kits y los tiempos de voz (`<tema>.timing.json`) |
| `src/kit/` | Mascota 2D (`mascota.ts`) y 3D (`mascota3d.tsx`), miniaturas (`thumb.ts`), `motion.tsx` (`FollowPhone`, `Captions`, `MotionReel`) |
| `src/flipper2/engine.tsx` | **Motor actual** de los reels con capturas reales: `SideMascot`, `Captions`, `Stamp`, `Poll`, paletas, anclas a palabras |
| `src/ramb/` | **Reel de referencia más reciente** (2026-12-07): capturas reales con la frase marcada en la web, mascota lateral, final "Seguir". Copiar este para un reel nuevo |
| `src/flipper/` | El reel del Flipper One: referencia de **ritmo tranquilo** y de guion ganador |
| `src/nemotron/`, `src/terminos/`, `src/sap/`, `src/cheat/`, `src/t3code/`, `src/alerta/`, `src/artexd/` | Formato Nemotron, `Shot` (zoom centrado), Gotham hacker con capturas reales |
| `tools/` | Limpieza de voz (`tighten.py`, `voz/pausas.py`), transcripción (`transcribe_local.py`), mezclas (`mix_plantilla.py` + una por reel), `sfx_banco.py`, `mdat_md5.py`, skill `ig-research`, guía de Sculta (`tools/sculta/`) |
| `sfx/lib/` | Banco de ~1.000 efectos CC0 por categorías + `catalogo.json` |
| `public/mascota/`, `public/logos/` | Mascota en PNG/SVG y logos PNG transparentes |
| `public/ramb/`, `public/mix/ram-baja-2028.wav` | Material del reel de referencia (para la prueba de humo) |
| `MANUAL-TECNICO.md` | Copia del manual técnico de comandos (el `CLAUDE.md` del proyecto) |

## Qué NO hay (y por qué)

- `public/voice/`, `public/mix/` (salvo el de referencia), `public/refs/`, `public/video/`, `public/modelos3d/`,
  capturas de cada reel, `voice_src/`, `videos/`, `entregas/`: pesan varios GB y son de reels ya hechos. Los
  modelos 3D (GLB) están en el proyecto original; si hacen falta, pedírselos a Adnan o bajarlos otra vez de Sketchfab
  (el token de Sketchfab **no** va en este repo).
- Las composiciones de reels antiguos compilan, pero renderizarlas falla si su material de `public/` no está.
  Para un reel nuevo no hace falta: se crea su propia carpeta `public/<tema>/`.
- Modelo de Whisper: se descarga con `faster-whisper` (`Systran/faster-whisper-small`). Si HuggingFace falla, ver
  `MANUAL-TECNICO.md` (copia en npm).

## Reel nuevo, paso a paso

```bash
cp -r src/ramb src/<tema>                       # y renombrar componentes / staticFile("ramb/…") → "<tema>/…"
# Root<Tema>.tsx + index_<tema>.ts copiando RootRamb.tsx / index_ramb.ts
python3 tools/transcribe_local.py <modelo> public/voice/<tema>.wav voice_src/<tema>.words.json
python3 tools/from_transcript.py voice_src/<tema>.words.json public/voice/<tema>.wav src/<tema>.timing.json
cp tools/mix_plantilla.py tools/mix_<tema>.py   # TEMA = "<tema>", cue() de SFX → public/mix/<tema>.wav
npx remotion render src/index_<tema>.ts <Comp> out/<tema>_v1.mp4 --concurrency=4 --gl=angle      # revisión
npx remotion render src/index_<tema>.ts <Comp> out/AAAA-MM-DD_<tema>_video-calidad-maxima.mp4 \
  --concurrency=4 --crf=16 --image-format=png --x264-preset=slow --gl=angle                       # final
```

(3D con three.js: el mismo comando **sin** `--gl=angle`.)

## Mantenerlo al día

Si se mejora el motor o una herramienta en el proyecto original, copiar aquí lo cambiado (sin `node_modules`, sin
audios ni vídeos pesados, sin tokens).
