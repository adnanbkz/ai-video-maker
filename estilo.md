# Estilo visual: "speedy" (2026-12-13)

Copiado del estilo de **@speedy_devv** (explicadores de tech con 5–14 M de vistas). Se copia el estilo visual, nunca el
guion. El 2026-12-14 Adnan lo confirmó por encima del sello visual ("speedy entero").

**Por defecto, la "prueba C":** gancho con una imagen generada del objeto (con etiquetas encima) que pasa a 3D, y el
resto en 3D sobre azul petróleo (`#0A1A24`) con viñeta y grano. Código: `proyecto/src/speedy/SpeedyTest.tsx`
(`World` variante C, `Captions`, `Presenter`); reel completo con voz: `proyecto/src/ag2/AG2Reel.tsx`.

**Según el tema:** 3D para aparatos y hardware; esquema 2D vectorial para conceptos, procesos y datos (solo si no se
puede contar en 3D); imagen o clip IA para el gancho cuando haya créditos. Se combinan en un mismo reel.

## Cómo se ve

| Pieza | Regla |
|---|---|
| Escena | Un objeto protagonista, grande y centrado (3D de producto, 2D plano o imagen generada) |
| Cámara | Nunca quieta: push-in, órbita, macro que entra en el objeto y se vuelve diagrama |
| Vista explotada | El objeto se abre en capas y cada capa lleva su etiqueta. Es el truco estrella |
| Etiquetas | Finas: punto en la pieza + línea guía + texto blanco en mayúsculas monoespaciado. A un solo lado |
| Transiciones | Morph y continuidad espacial (el objeto se transforma en el siguiente). Corte duro solo en comparativas |
| Subtítulos | **Arriba** (y ≈ 290–380), palabra a palabra, blanco; las ya dichas en gris; la palabra clave en una **caja de selección tipo Figma** (borde de color, relleno suave, puntos en las esquinas). Sin emojis |
| Mascota | **Abajo en el centro**, de cintura para arriba (desde y ≈ 1290), cambiando de gesto con cada idea |
| Mundo | Zona y ≈ 420–1280 |
| Color | Fondo oscuro con viñeta y grano, nunca negro plano. Un acento por vídeo; verde, rojo o ámbar solo para estados |
| Cifras | Grandes, en negrita, contando en vivo |
| Sonido | Foley en cada movimiento: clic, whoosh, "snap" al encajar piezas, tic en contadores |

**Ritmo:** algo cambia cada 1–2,5 s, pero es la misma escena evolucionando (cámara, pieza que se abre, etiqueta,
cifra), no cortes sin parar. Idea nueva cada ~3–4 s. Todo lo que sale se tiene que poder leer.

**Ciberseguridad = mundo Gotham:** ciudad nocturna con edificios y estética hacker (base `src/sap/` + `src/batman/`),
con capturas o clips dentro; también vale una Gotham generada o en 3D.

## Material

- Lo que quede más visual: 3D, imágenes, ilustraciones y clips generados (Higgsfield, vidIQ, ElevenLabs), fotos y
  capturas reales. Un mismo "mundo" visual en todo el reel. Etiquetar lo generado como "Ilustración".
- Nada generado que finja ser una captura, un titular o una foto real de algo que no pasó.
- Capturas reales: enteras y legibles (dentro de una tarjeta o pantalla 3D), nunca recortadas. Códigos, tokens,
  contraseñas y correos, pixelados. Las capturas que manda Adnan van dentro del vídeo.
- Logos en PNG transparente de calidad. Sin créditos de imágenes en el vídeo.
- Si una descarga o generación falla, avisar. Si Adnan pide una foto concreta, sale esa.

## La mascota

Nudo turquesa de seis bucles con cara, máscara y capa de vigilante (nada de Batman/DC). Código `src/kit/mascota.ts`.
Sale en todos los reels salvo en Historia. Nunca en el primer fotograma, nunca pixelada, deformada ni regenerada con IA.

## Que no se note hecho con IA

Nada de: bordes de colores por todas partes, naranja con negro, pills, emojis, degradados morados, tarjetas flotando
con sombra, glow neón en títulos, zoom en cada frase, subtítulos en mayúsculas, transiciones de PowerPoint, rebotes
exagerados, flechas rojas, B-roll que no viene a cuento, texto que repite lo que dice la voz, texto que no da tiempo a
leer, cortes a media palabra ni sonidos genéricos.

## Revisión (obligatoria antes de entregar)

Mosaicos del render (`ffmpeg -i v1.mp4 -vf "fps=6,scale=180:320,tile=10x4" mosaico_%02d.png`) y stills de cada
escena. Buscar: datos o fechas incoherentes, solapes, fantasmas en transiciones, etiquetas sobre la pieza equivocada,
desfase con la voz, zonas de la interfaz de IG tapadas (arriba ~250 px) y cualquier texto que no se pueda leer.
