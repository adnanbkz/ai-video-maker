# 10 · Montaje y render (técnico)

El detalle de comandos vive en el `CLAUDE.md` del proyecto. Lo esencial:

## Proyecto

- Remotion **4.0.538**, React 18, TypeScript. Fuentes `@fontsource/montserrat`, `inter`, `jetbrains-mono`.
- Copia persistente sin `node_modules`: `/mnt/project-files/noticiasde-ia/` (proyecto de Claude de Adnan). En un
  contenedor nuevo: copiar a `~/noticiasde-ia`, `npm install`, y al terminar volver a copiar lo cambiado.
- **Desde cualquier otro Claude:** la carpeta [proyecto/](proyecto/) de este repo es una copia del código lista para
  `npm ci` (instrucciones y prueba de humo en [proyecto/README.md](proyecto/README.md)).
- **Plantilla para un reel nuevo:** `src/ramb/RamReel.tsx` (2026-12-07) sobre el motor `src/flipper2/engine.tsx`.
- Cada vídeo = composición en `src/<tema>/` + `<Tema>Thumb`.
- `remotion.config.ts` usa el Chromium preinstalado del contenedor si existe (si no, Remotion descarga el suyo).
- **Ritmo tranquilo** (2026-12-07): cada `Sequence` con texto dura al menos lo que se tarda en leerlo; ver
  [05-estilo-visual.md](05-estilo-visual.md).

## Vídeo

- 9:16, 1080×1920, 30 fps, H.264 + AAC. Marca "noticiasde.ia" visible y pequeña arriba.
- Remotion solo reproduce la pista `public/mix/<tema>.wav` (si falta, falla con `EPIPE`).
- Iconos SVG propios: el Chrome headless no tiene emojis.

## Render final (siempre PNG, nunca JPEG por defecto)

- **2D / DOM:** `npx remotion render src/index.ts <Comp> out/<tema>_final.mp4 --concurrency=4 --crf=16 --image-format=png --x264-preset=slow --gl=angle`
- **3D (three.js):** el mismo **sin** `--gl=angle` (usa swangle del config).
- Revisión: render v1 → mosaicos → corregir → final. Stills sueltos con `remotion bundle` + `remotion still`.
- Gotcha React: un componente que hace `return null` antes de un hook rompe el render (error #300).

## Piezas reutilizables

- `src/nemotron/`: `Browser`, `Stamp`, `Pop`, `SideMascot`, `Captions`, `useShake`.
- `src/terminos/TerminosReel.tsx`: `Shot` (zoom centrado con resaltado exacto).
- `src/firewall/`: `Win`, `Pop`, mapa, `SideMascot`, barra de tareas.
- `src/sap/SapReel.tsx`, `src/cheat/CheatReel.tsx`, `src/t3code/`: Gotham con capturas y vídeos reales.
- `src/kit/motion.tsx`: `FollowPhone` (final "Seguir"), `MotionReel`, subtítulos.
- 3D: `src/ventana/VentanaReel.tsx`, GLB en `public/modelos3d/`.

## Material de internet

- Capturas y grabaciones: Playwright (deviceScaleFactor 3 para zooms). Si la web bloquea desde la nube, usar el Mac.
- Logos: simple-icons (jsdelivr), webs oficiales, raw.githubusercontent.
- Wikimedia limita con 429: pocas búsquedas y pausas entre descargas.
- Reels de referencia de Instagram: abrir con **Otto** (skill `watch`) antes que con nada más.
