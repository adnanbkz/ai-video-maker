# Sello visual (2026-12-14)

El envoltorio es **siempre el mismo**; solo cambia lo que se enseña. Viendo 2 s de cualquier reel se tiene que saber
que es de noticiasde.ia. Plantilla con todas las medidas: `~/Documents/noticiasde.ia.videos/2026-12-12_sello-visual/sello.html`
(`?l=1|2|3`), con ejemplos aprobados en la misma carpeta.

**En Remotion (2026-12-14):** `proyecto/src/kit/sello.tsx` (en el Mac, aún sin subir a GitHub) trae el sello hecho componentes: `Casa`, `Acabado` (viñeta
y grano), `Subtitulo`, `MascotaSello`, `Recuadro` y las tres composiciones `Captura`, `Partida` y `Dato`. Ejemplo de
uso completo: `src/appiamultas/AppIaMultasReel.tsx` (una lista de escenas anclada a las palabras). `src/kit/core.ts`
sigue con el estilo anterior: no lo uses para reels nuevos. La letra solo existe en macOS: renderiza en el Mac y nunca
la sustituyas por Montserrat.
- La prueba de un Dato es una tira corta que se lee como un titular, no un párrafo. Para PDF, recorta frases literales
  línea a línea y apílalas (`proyecto/tools/pruebas_appiamultas.py`). Para webs largas, captura en vista móvil para que
  el texto se ajuste al ancho.

## Lo fijo

| Pieza | Regla |
|---|---|
| Fondo "casa" | Petróleo muy oscuro (`#0d191b → #091315 → #060d0e`), luz turquesa suave detrás de la mascota, capas desenfocadas, viñeta y grano (`feTurbulence`, opacidad .13, `overlay`). Nunca negro plano |
| Letra | **Helvetica Neue Condensed Bold** (`font-stretch: condensed; font-weight: 700`) en subtítulos, cifras y rótulos |
| Color | Blanco + **turquesa `#14D3D6`** como único acento (palabra clave, unidad de la cifra, recuadro del dato) |
| Subtítulo | 1–3 palabras en minúscula (siglas aparte), 112 px, blanco con borde negro de 12 px, alineado a la izquierda en x = 80, y = 1236, ancho máx. 520. Sin emojis |
| Mascota | Abajo a la derecha: x = 600, y = 1150, 440 px de ancho. Mismo sitio todo el reel; cambia el gesto, no el sitio |
| Recuadro del dato | Borde turquesa de 6 px, radio 12, justo sobre la palabra que dice la voz. Único borde de color |
| Capturas | Sin sombra, sin borde, sin brillo |
| Zonas | 0–250 sin texto (interfaz de IG) · contenido 250–1100 · subtítulo y mascota 1150–1525 · 1520–1920 libre |

## Las 3 composiciones (ninguna más)

1. **Captura:** la captura o grabación real a pantalla completa, zoom lento centrado en el dato y recuadro turquesa.
   La parte de abajo se funde para que se lea el subtítulo. Sin mascota.
2. **Partida:** imagen o vídeo real arriba (0 a ~1100) que se funde en la casa; abajo, mascota y subtítulo.
3. **Dato:** casa entera; arriba el recorte de la prueba (x = 80, y = 330, ~860 px de ancho) y debajo la cifra a
   440 px, blanca, con la unidad en turquesa a 190 px.

Se cambia de composición cuando cambia la idea, nunca dentro de la misma idea.

El "mundo" del tema (Gotham para ciberseguridad, Windows 95, pixel art, 3D…) va **solo dentro de la zona de
contenido**. En formatos sin mascota (Historia) o con Adnan a cámara se mantienen letra, color, subtítulo y grano.

## Movimiento y ritmo

- Entrada de pantallas: escala 0,82 → 1, opaca, sin rebote. Lo que sale se corta limpio (sin fantasmas).
- Cámara que respira siempre; zoom solo hacia el dato. Sacudidas solo en 2–3 golpes del reel.
- **Ritmo tranquilo:** algo con texto se queda al menos ~2 s (1 s + 0,3 s por palabra). Una pantalla por idea.
- Nada se solapa: cada cosa en su zona.

## Material

- Capturas y grabaciones de las webs reales (Playwright a deviceScaleFactor 3 para los zooms), vídeos y fotos reales.
  Mejor titulares reales y fotos cotidianas que documentación densa.
- Logos en PNG transparente de calidad. Las capturas que manda Adnan van dentro del vídeo.
- Si una descarga falla, avisar; nunca cambiar una foto que pidió por un dibujo sin decírselo.
- Sin créditos de imágenes en el vídeo.

## La mascota

Nudo turquesa de seis bucles con cara, máscara y capa de vigilante (nada de Batman/DC). Código `src/kit/mascota.ts`.
Nunca en los primeros fotogramas, nunca pixelada, deformada ni con otros colores. Sale en todos los reels salvo en
Historia y en la composición Captura.

## Que no se note hecho con IA

Nada de: bordes de colores por todas partes, naranja con negro, pills, emojis, degradados morados, tarjetas flotando
con sombra, glow neón, zoom en cada frase, subtítulos en mayúsculas, transiciones de PowerPoint, rebotes o muelles,
flechas rojas, B-roll que no viene a cuento, texto que repite lo que dice la voz, texto que no da tiempo a leer,
cortes a media palabra, sonidos genéricos ni 10 s sin que nada se mueva.

## Revisión (obligatoria antes de entregar)

Mosaicos del render (`ffmpeg -i v1.mp4 -vf "fps=6,scale=180:320,tile=10x4" mosaico_%02d.png`) y stills de cada
escena. Buscar: datos o fechas incoherentes, solapes, fantasmas, zooms descentrados, recuadros sobre la palabra
equivocada, desfase con la voz y cualquier texto que no se pueda leer.
