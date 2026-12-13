# 08 · Formatos

## Formato NEMOTRON ⭐ (primera opción para noticias de herramientas)

"A la gente le ha ENCANTADO" (2026-11-28). Herramienta, modelo o app **gratis** de una marca conocida que puedes usar
hoy. 30–40 s, ~3,5 palabras/s, gancho objeto físico + marca + regalo (≤ 3 s), re-gancho con giro, cifras con imagen,
respuesta = tutorial de 3 pasos. Capturas reales o imágenes generadas (zoom/resaltado solo donde aporte), fondo de color por bloque, **al
ritmo tranquilo** (2026-12-07: cada captura se queda hasta poder leerla). Sin "y es gratis" ni "aquí viene lo bestia"
(la receta original los usaba; ya están prohibidos). Código base `src/nemotron/`.
Receta completa con métricas y checklist: [formatos/formato-nemotron.md](formatos/formato-nemotron.md).
Reels hechos así: Nemotron pendrive, RTX Spark mini PC, Gemma en el móvil en modo avión, Claude Platform OAuth.

## Esqueleto FLIPPER (noticias de producto) ⭐ referencia de ritmo

El mejor vídeo hasta 2026-11-07 (120.000 views en IG). Producto conocido + lo que le falta → mito roto → comparación
de cifras con un multiplicador → "¿y para qué?" → contraste en una línea → fecha/precio → pregunta binaria.
Detalle en [03-guion.md](03-guion.md). Su montaje (`proyecto/src/flipper/`) es además la **referencia de ritmo
tranquilo** desde el 2026-12-07: "buen ritmo", todo se puede leer.

## GOTHAM HACKER (ciberseguridad)

Obligatorio para hackeos, malware, filtraciones, vulnerabilidades. Ciudad nocturna, edificios, estética hacker, con
capturas reales de las noticias dentro. Ver [05-estilo-visual.md](05-estilo-visual.md).

## LATERALES (2026-11-04)

Mascota en los lados, escenas nada estáticas, muy visual, imágenes reales. Plantilla `src/impeccable/ImpeccableReel.tsx`
(`SideMascot`, transiciones `Seg` con barrido, cámara que respira, tarjetas de navegador inclinadas en 3D).

## HISTORIA (2026-11-06)

En **segunda persona** ("Imagine you wake up…"), en inglés, **sin mascota**, escenas ilustradas en movimiento.
**Siempre misteriosos:** no decir el tema al principio ni en un título fijo; empezar en una escena cotidiana y
revelarlo tarde. La miniatura tampoco destripa el final. Ejemplo `src/bitcoin2009/`.

## ¿CÓMO NARICES FUNCIONA ESTO? (Adnan a cámara)

Serie explicativa con él a cámara en una toma, pocos cortes, subtítulos pequeños, cabecera de serie que se escribe
sola, recortes que no tapan la cara, mascota pequeña en una esquina. Receta: [formatos/como-narices-funciona.md](formatos/como-narices-funciona.md).

## ALGORITMO CON ANIMALES (sin voz)

~25 s, un plano 3D con animales numerados que se ordenan saltando mientras el código se ilumina abajo. Ejemplos Bubble
Sort (capibaras) y Quick Sort. Receta: [formatos/algoritmo-animales.md](formatos/algoritmo-animales.md).

## QUIZ DE OFICINA / CÓMIC (personajes)

Mismos personajes (Marc, Sofía, el hacker) y mismas escenas de oficina, distintos dilemas de ciberseguridad. Voces del
reparto en [04-voz-y-audio.md](04-voz-y-audio.md). Burbujas y subtítulos con frases enteras, nunca fragmentos.
Con Roblox Studio: **avisar del coste antes** (un vídeo gastó una sesión entera de uso); reutilizar el place
"BASEPLATE AI" guardado.

## FACE-CAM

Adnan graba vertical con pausas de 2 s en los cortes. Edición sobria: pocos SFX (~1 cada 8–10 s), sin zoom en cada
corte, solo cortar pausas largas de verdad.

## Pixel art / Windows XP

Válidos como "mundo" del reel, con capturas o imágenes (reales o generadas) dentro y **la mascota sin pixelar**.
