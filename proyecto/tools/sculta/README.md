# Sculta (3D para los reels) — instalado 2026-12-13

Sculta (github.com/wrong-nebula/sculta, GPL-3.0, npm `sculta-3d` 0.4.6) es un motor de modelado 3D sin GPU pensado
para agentes: sustituye al Blender "headless" para hacer piezas 3D por código (cajas, engranajes, carcasas, texto 3D,
booleanas) en milisegundos. Saca `.glb` (para three.js/Remotion), `.png` de vista previa, `.svg` de plano y `.blend`
(este último solo con Blender instalado en el mismo equipo).

No hace: rigging, animación, esculpido orgánico, texturas pintadas ni render final con trazado de rayos. Eso se anima
en Remotion (three.js) o en Blender.

## Uso en el contenedor (ya está en package.json como devDependency; también vale `npx -y sculta-3d`)

```bash
npx sculta spec                       # chuleta del lenguaje (~485 tokens); spec --topic deform|curves|uv|remesh|scene
npx sculta eval --strict --scene \
  --out public/modelos3d/<tema>/<pieza>.glb --render /tmp/<pieza>.png \
  < tools/sculta/ejemplos/servidor.sculta
```
- SIEMPRE `--scene` si hay varias piezas (sin él solo exporta la última).
- Mirar el `.png` (4 vistas) antes de meterlo en el vídeo.
- El `.glb` se carga en Remotion como cualquier GLB: `src/fijo/glb.tsx` (`useGLB` fuera del `<ThreeCanvas>`), render
  3D sin `--gl=angle`.

## En el Mac de Adnan (Blender)
- `.blend`: `BLENDER_BIN=/Applications/Blender.app/Contents/MacOS/Blender npx -y sculta-3d eval --scene --out pieza.blend < pieza.sculta`
- MCP para Claude Code/Desktop (pedirle permiso antes de tocar su configuración):
  `claude mcp add sculta -- npx -y -p sculta-3d sculta-mcp`
  (o en claude_desktop_config.json: `"sculta": {"command": "npx", "args": ["-y", "-p", "sculta-3d", "sculta-mcp"]}`).

Skill oficial completa: `SKILL.md` en esta carpeta.
