# Entrega y publicación

## Archivos

Nombre `AAAA-MM-DD_<tema>_<qué-es>.<ext>`, en Drive, carpeta `VIDEOS SNACKS`, una subcarpeta por vídeo:

- `…_video-calidad-maxima.mp4`: el que saca `render.sh`, sin recomprimir.
- `…_miniatura.png`: fotograma 0 con 1–3 palabras en caja ámbar.

  ```bash
  ffmpeg -ss 0 -i proyecto/out/<tema>/video.mp4 -frames:v 1 fotograma.png
  python3 snacksde-ia/herramientas/portada.py fotograma.png "SIN TÍTULO" miniatura.png
  ```
- `…_descripcion.md`: el texto de Instagram y, aparte, `## Tags de YouTube` (15–25, separados por comas).

Desde la nube, el conector de Drive no sube vídeos grandes: van por el Mac de Adnan.

## Descripción

Gancho en la primera línea, qué es en una frase, 3–5 datos con emoji, la pregunta del final, la fuente con la fecha en
que se consultó y unos 15 hashtags. La descripción y los tags se pegan también en el chat.

## Publicar

- **Solo cuando Adnan haya visto el vídeo** y diga si va al perfil, a trials o a los dos.
- Instagram, con **Metricool** (2026-12-28). Antes de enviar, comprobar que la cuenta es **snacksde.ia** y no
  noticiasde.ia.
- Marcarlo como hecho con IA: la voz es sintética y suena real.
