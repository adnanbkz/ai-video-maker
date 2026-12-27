# Material

Reglas de qué vale: [estilos/comun](../../estilos/comun/README.md). Los comandos se ejecutan desde `proyecto/`.

## 3D

- **Sketchfab y Poly Haven** (modelos y HDRI), con Blender en el Mac (addon MCP; casillas en N → MCP for Blender). Créditos
  CC-BY al final de la descripción.
- **Sculta** (3D por código, sin GPU) para piezas a medida: servidores, chips, texto 3D. No hace personajes ni animación.
  Chuleta: `npx sculta spec`; guía: `proyecto/tools/sculta/`. Mirar la vista previa antes de usar la pieza:
  `npx sculta eval --strict --scene --out public/modelos3d/<tema>/<pieza>.glb --render /tmp/<pieza>.png < pieza.sculta`
- **Imagen → 3D:** Higgsfield `generate_3d` (gasta créditos).
- En Remotion, `useGLB` va fuera del `<ThreeCanvas>`.

## Imágenes, capturas y logos

- Generadas: Higgsfield, vidIQ o ElevenLabs. Decir el precio antes.
- Capturas y grabaciones: Playwright (`deviceScaleFactor` 3), enteras. Si la web bloquea, el navegador del Mac.
- Logos: simple-icons (jsdelivr) y webs oficiales. Wikimedia limita con 429: pocas búsquedas y con pausas.
- Reels de referencia: `rea-video` para despiezarlos; `proyecto/tools/ig-research/` para investigar cuentas.
- Reutilizable (fotos, banners): `noticIAs Misc` en Drive y en `~/Documents/noticiasde.ia.videos/`.

## TTS

Solo si Adnan lo pide: ElevenLabs, voz Emilio (`ZCh4e9eZSUf41K4cmCEL`), `eleven_multilingual_v2`. En estilo pov, las voces
fijas de [su guía](../../estilos/pov/README.md): Ricky y Daniel.
