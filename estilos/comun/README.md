# Común a todos los estilos

## Material

- Lo que quede más visual: 3D, imágenes o clips generados, fotos y capturas reales. Lo generado se etiqueta "Ilustración".
- Nada generado que finja ser una captura, un titular o una foto real.
- Capturas reales enteras y legibles. Códigos, tokens, contraseñas y correos, pixelados. Las que manda Adnan van dentro.
- Logos en PNG transparente. Sin créditos de imágenes en el vídeo. Si Adnan pide una foto concreta, sale esa.
- Si una descarga o generación falla, avisar.

## Sincronía

- Todo se ancla a las palabras de la transcripción, nunca a segundos a mano.
- El fotograma 0 es el gancho: imagen completa, nunca negro.
- Lo importante, entre y 250 y 1500, y lejos del borde derecho en la mitad de abajo: el resto lo tapa Instagram.

## Que no se note hecho con IA

Nada de: mascotas ni personajes de marca (2026-12-23), bordes de colores por todas partes, naranja con negro, pills,
emojis, degradados morados, tarjetas flotando con sombra, glow neón, zoom en cada frase, subtítulos en mayúsculas
(los titulares de explicacion-2d no cuentan),
transiciones de PowerPoint, rebotes, flechas rojas, B-roll que no viene a cuento, texto que repite la voz o no da tiempo
a leer, cortes a media palabra ni sonidos genéricos.

## Revisión (obligatoria antes de entregar)

```bash
ffmpeg -i v1.mp4 -vf "fps=6,scale=180:320,tile=10x4" mosaico_%02d.png
```

Mosaicos y un fotograma grande por escena. Buscar:

- datos o fechas incoherentes, solapes, restos en las transiciones, etiquetas sobre la pieza equivocada;
- desfase con la voz, texto que no se lee, zonas tapadas por Instagram;
- fotograma 0 y último: ¿funcionan como imagen suelta?
- sin sonido: ¿se entiende de qué va?
