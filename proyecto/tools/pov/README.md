# Prueba pov en Blender: "¿Y si mañana se cayera internet en todo el mundo?"

12 s, 360 fotogramas. Seguir desde aquí en cualquier Claude Code. Todo se ejecuta desde `proyecto/`.

1. **Imagen** (Blender 4.2; en 5.x el motor es `BLENDER_EEVEE` y el compositor va en `S.compositing_node_group`):

```bash
ANCHO=1080 MUESTRAS=32 SOMBRAS=1 /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/pov/escena.py -- /tmp/pov/test/ 1,150,185,330  # prueba
ANCHO=1080 MUESTRAS=32 SOMBRAS=1 /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/pov/escena.py -- /tmp/pov/frames/               # todo
mkdir -p public/pov && ffmpeg -framerate 30 -i /tmp/pov/frames/f%04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p public/pov/pov_calle.mp4
```

2. **Textos:** `npx remotion render src/estilos/pov/index.ts PovCalle out/pov_calle_textos.mp4 --crf=16`
3. **Sonido** (ambiente, apagón y dos voces, ya mezclado):
   `ffmpeg -i out/pov_calle_textos.mp4 -i tools/pov/mezcla.m4a -map 0:v -map 1:a -c copy -t 12 out/pov_calle_final.mp4`
4. Revisar fotogramas antes de enseñarlo.

El estilo está en `../estilos/pov/`. Hay una rama `claude/pov-render-mac` con el vídeo del paso 1 si el Mac llegó a terminarlo.
`skyline.glb`: Low Poly Night City Building Skyline (Sketchfab, CC BY). Dato: 6.000 millones de personas conectadas (UIT, 2025).
