# src/

| Carpeta | Qué hay |
|---|---|
| `estilos/speedy/` | Base de speedy: `World` (la variante C es la de por defecto), `Captions`, etiquetas 3D y cámara |
| `estilos/kodekloud/` | Base de kodekloud: `kit.tsx` (piezas) y `Demo.tsx` (demo, portada y lámina) |
| `reels/<tema>/` | Un reel por carpeta: componente, `Root.tsx`, `index.ts` y `timing.json` |
| `kit/` | Común: `motion.tsx`, `thumb.ts` (miniaturas), `glb.tsx` (`useGLB`), personajes |

Reels que sirven de base: `ag2` (speedy completo con voz), `cpp3d`, `universalbrain` y `explore` (3D, capturas y música),
`sap` + `batman` + `github` (mundo Gotham), `ramb` + `flipper2` (capturas reales; `ramb` es la prueba de humo). `roc` y `xp`
son horizontales y están en curso.

## Reel nuevo

1. Crea `reels/<tema>/` con esos archivos, copiando `reels/ag2/` (speedy) o `estilos/kodekloud/Demo.tsx`.
2. Añádelo a `Root.tsx`, para verlo en `npx remotion studio`.
3. Ancla las escenas a `timing.words`, nunca a segundos a mano. Sin voz todavía: `tools/placeholder_timing.py`. En kodekloud,
   `makeA` y `deVoz`; `aRitmo` es solo para pruebas.
4. Las piezas se importan de `estilos/` o `kit/`, nunca de otro reel.

```bash
npx remotion studio src/estilos/kodekloud/index.ts     # ver un estilo suelto
npx remotion render src/estilos/kodekloud/index.ts KodekloudDemo out/demo.mp4 --concurrency=4 --gl=angle
```
