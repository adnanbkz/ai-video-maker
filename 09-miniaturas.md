# 09 · Miniaturas (portadas)

## Regla vigente (2026-12-10): portadas SIN la cara de Adnan

Obligatorio desde 2026-10-27, sea cual sea el estilo del vídeo ("ASÍ ME ENCANTA"). 1080×1920 PNG (+ 1280×720 si va a
YouTube).

**Nunca la cara de Adnan** (2026-12-10: "deja de usar mi cara en las portadas pls"; anula la regla de portadas con cara
del 2026-12-08). Del reel DgklN2Cy71l sigue valiendo: 1 visual protagonista (objeto con flecha, split de años, gráfica
numerada, niveles) + 1–3 palabras con UNA en caja. Plantilla `tools/portada/` sin la capa de la cara.

## Receta del 2026-12-08 y plantilla (la parte de la CARA quedó anulada el 2026-12-10)

Adnan: *"todas las portadas de ahora en adelante tienen que seguir este vídeo
(instagram.com/reel/DgklN2Cy71l), como bien dice, hay que combinarlo, quiero usar mi cara en las portadas"*.

### Lo que dice el reel ("10/10 Viral Thumbnail Formats", @sam.gaudet, 12 s)

Diez formatos que funcionan:

| # | Formato | Qué es |
|---|---|---|
| 1 | Minimal | Cara + 1–2 palabras enormes con contraste (blanco + amarillo) |
| 2 | Landscape minimal | La persona pequeña en un paisaje épico |
| 3 | Whiteboard | Cara en el centro + dibujos/iconos alrededor + titular |
| 4 | Powerpoint | La persona al lado de una "diapositiva" con una gráfica |
| 5 | Levels | Fila de columnas numeradas 1, 2, 3… (niveles) |
| 6 | Overwhelm | Cara + capturas reales de apps amontonadas |
| 7 | Mystery object | Cara + objeto en la mano, con flecha y 2 palabras |
| 8 | Split screen | Antes/después, 2027 vs 2035, con etiquetas en caja |
| 9 | Triple split | Tres paneles con un titular en caja roja |
| 10 | Visual graph | Curva rojo → verde con puntos numerados |

Y el consejo final: **"Combine them"**: el ejemplo junta CARA + GRÁFICA numerada + texto corto con una palabra en caja
("Keep it simple").

### La receta noticiasde.ia (obligatoria)

Toda portada = **CARA** + **1 VISUAL** + **TEXTO**, nada más:

1. **Cara de Adnan siempre**, grande (≥ 40 % del alto), expresión exagerada (sorpresa, explicando, señalando),
   recortada con contorno blanco grueso y sombra. Mirando HACIA el visual. Si la foto está cortada por un borde, ese
   lado va fundido (`"fundido": "der"`) o fuera del lienzo.
2. **Un solo visual** de los formatos del reel, elegido según la noticia:
   - aparato/producto/logo → **objeto misterioso** (recorte real + flecha amarilla curva),
   - "antes/después", fechas, A vs B → **split** (2 o 3 paneles con etiqueta),
   - "cómo pasar de X a Y", crecimiento, pasos → **gráfica** numerada,
   - ranking/tipos → **niveles**.
   Siempre imagen REAL (foto oficial, captura), nunca dibujada.
3. **Texto de 1–3 palabras** (máx. 2 líneas), Montserrat 900 en mayúsculas, crema con contorno oscuro, y **UNA palabra
   en caja** (amarilla por defecto, roja = peligro/hackeo, verde = mejora, turquesa = IA).
4. Se mantiene la marca del canal: fondo degradado morado → ámbar (`dusk`; `alerta` rojo para hackeos; `ia` azul-
   turquesa para ciencia) con rayos de cómic y ciudad desenfocada, **mascota pequeña** en una esquina, como mucho
   **una pegatina roja** (precio, dato), marca `noticiasde.ia` abajo.
   Variante **fondo oscuro** (`"paleta": "oscuro"`, probada 2026-12-08 a petición de Adnan): casi negro, rayos
   turquesa suaves y halo turquesa detrás de la cara; la foto se funde por abajo (`"fundido": "abajo"`).
5. **Keep it simple:** si sobra algo, se quita. Nada se solapa con la cara ni con el titular.

Tamaños: **1080×1920** (reel) y **1280×720** (YouTube), las dos de cada vídeo. En la vertical, todo lo importante
entre y = 240 y 1680 (la cuadrícula de Instagram recorta a 3:4).

### Plantilla

`proyecto/tools/portada/` (copia de `/mnt/project-files/noticiasde-ia/tools/portada/`):

Requisitos: `npm ci` en `proyecto/` (incluye Playwright) y, fuera de la nube de Claude, una vez
`npx playwright install chromium`.

```bash
cd tools/portada
node render.js ejemplos/muse-charm.json /ruta/AAAA-MM-DD_slug
# → AAAA-MM-DD_slug_miniatura.png (1080×1920) + AAAA-MM-DD_slug_miniatura-youtube.png (1280×720)
```

El JSON tiene `comun` (vale para los dos tamaños) y `16x9` / `9x16` para retocar posiciones:

```json
{
  "comun": {
    "paleta": "dusk",
    "cara": { "src": "../caras/cara_sorpresa.png", "lado": "izq", "fundido": "der" },
    "visual": { "tipo": "objeto", "src": "muse_cut.png" },
    "texto": { "lineas": [[{"t":"EL LLAVERO"}], [{"t":"CON"}, {"t":"IA","caja":"amarillo"}]] },
    "pegatina": { "t": "299$" }
  },
  "16x9": { "cara": { "src": "../caras/cara_sorpresa.png", "x": -60, "y": 110, "h": 640, "fundido": "der" } }
}
```

- `visual.tipo`: `objeto` (`src`, `flecha`, `flechaPts`), `split` (`paneles: [{src,label,labelBg}]`),
  `grafica` (`puntos`, `etiquetas`), `niveles` (`items: [{src}]`).
- `logos`: `[{src, bg, x, y, size, rot}]` = logos en círculo con borde blanco flotando junto a la cara (p. ej. Facebook
  y Claude). Están en `logos/`.
- Cualquier elemento acepta `x`, `y`, `h`/`size`, `rot` para recolocarlo. El titular se encoge solo si no cabe.
- Fotos de la cara: carpeta `caras/` de la plantilla y Drive `noticIAs Misc/fotos/`. Recortar el fondo con rembg
  (`birefnet-portrait`), guardar como `cara_<expresion>.png`.
- Mascota: `assets/mascota.js` es `src/kit/mascota.ts` empaquetado (`npx esbuild m_entry.ts --bundle --format=iife
  --outfile=assets/mascota.js` si cambia la mascota).

Ejemplo aprobable: `formatos/ejemplo-portada-cara_9x16.png` y `_16x9.png` (Muse Charm, 2026-12-08).

---

## Regla anterior (2026-10-27 → 2026-12-08, sigue valiendo para el fondo y la marca)

1080×1920 PNG, estilo colorido pegatina ("ASÍ ME ENCANTA"):

- **Fondo:** degradado morado → ámbar (`PAL.dusk`); rojo (`PAL.alerta`) para hackeos/peligro; azul-turquesa
  (`PAL.ia`) para ciencia. Ciudad desenfocada con ventanas cálidas. **Nunca negro con rejilla.**
- Rayos de cómic y destellos desde el protagonista.
- **Objeto protagonista grande y con volumen** (degradados, contorno oscuro grueso, sombra en el suelo) en y≈850–1480.
  Real, generado o 3D. Dos objetos con flecha curva si es "A pasa a B". Logos o capturas en tarjetas inclinadas.
- **Mascota grande** (escala ≈0,4–0,45), boca abierta, gesto exagerado.
- **Titular pegatina** de 2–4 palabras en y≈330–820: Montserrat 900 mayúsculas, contorno grueso, sombra sólida; línea 1
  crema, línea 2 más grande turquesa (IA) o roja (peligro). Una pegatina roja y como mucho una estrella amarilla.
- Marca abajo.
- Prohibido: titular blanco plano, objetos pequeños y planos, miniaturas oscuras minimalistas.
- Formato Historia: la miniatura no destripa el final.

Kit antiguo (canvas): `src/kit/thumb.ts`, ejemplo `src/ps5/Thumb.tsx`. Desde 2026-12-08 la **mascota grande** deja su
sitio a la **cara de Adnan**; la mascota queda pequeña en una esquina.
