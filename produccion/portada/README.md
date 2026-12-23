# Portada

PNG de 1080×1920 (y 1280×720 si va a YouTube). Un solo visual y un título corto. **Nunca su cara** (2026-12-10), sin
mascota (2026-12-23), sin subtextos ni "noticiasde.ia". En formato Historia no destripa el final.

- **kodekloud:** la de su estilo, composición `KodekloudPortada`.
- **speedy: por decidir** (2026-12-14). Pidió 5 propuestas en 3D para elegir; hasta entonces, preguntarle.
- **sello y explicacion-2d: sin portada propia.** Preguntarle.

Plantillas: `~/Documents/noticiasde.ia.videos/2026-12-08_carpetas-agentes/miniatura/sin-cara.html` (Helvetica condensada) y
`proyecto/tools/portada/` (Montserrat con una palabra en caja), que saca los dos formatos desde un JSON (quitar la capa
`cara`):

```bash
cd proyecto/tools/portada && node render.js ejemplos/muse-charm.json /ruta/AAAA-MM-DD_<tema>
```
