# 11 · Entrega

## Qué se entrega con cada vídeo

1. **MP4 a máxima calidad** (`_video-calidad-maxima.mp4`, el render final tal cual, sin recomprimir). Nada de
   versiones de 22 MB, previews ni demos en la entrega (2026-12-04).
2. **Miniatura** 1080×1920 PNG (`_miniatura.png`).
3. **Descripción** (`_descripcion.md`): descripción de Instagram con hashtags + sección aparte `## Tags de YouTube`
   (una línea, separados por comas, sin `#` ni comillas, ~15–25 tags; nunca dentro de la descripción). Enlace al
   artículo de la web si lo hay. Si es recreación de otro creador y Adnan lo pide, se le cita.
4. En el **mensaje del chat**: la descripción y los tags pegados como texto, en bloque de código (2026-11-09: "ponme
   siempre la descripción en el chat").
5. Decir en el mensaje qué imágenes se usaron y de dónde (no en el vídeo).

## Dónde: SOLO Google Drive (instrucción del proyecto, 2026-12-03 y 2026-12-04)

> "Guarda todos los vídeos pesados en Google Drive, no lo hagas en el Mac."
> "Pon los vídeos de máxima calidad solo, en el Drive."

- **Google Drive**, carpeta `VIDEOS`, subcarpeta `AAAA-MM-DD_slug/` con el vídeo (nombre descriptivo), la miniatura y
  la descripción (.md) dentro. **Solo el render a máxima calidad.**
- **Nunca en el Mac.** Ni copia, ni carpeta `noticiasde.ia.videos` para vídeos nuevos.
- **Proyecto/chat:** el vídeo también se puede adjuntar en el hilo para revisarlo; cuando ya está en Drive, se pueden
  borrar de la nube los vídeos pesados (el espacio se llena).
- Si no se puede subir a Drive (Mac apagado), **decir claramente que NO está en Drive todavía** y dejarlo apuntado.

## Cómo (técnico)

- El conector de Google Drive desde la nube solo sube ~3 MB por llamada: vale para **miniatura y descripción**, no
  para el vídeo.
- El vídeo va por **Google Drive para escritorio del Mac** (el Mac solo hace de puente, el vídeo no se queda ahí):
  1. Con el Mac conectado y acceso a `~/Library/CloudStorage`: `device_commit_files` en partes de ≤ 22 MB a
     `~/Library/CloudStorage/.tmp_sync/` (fuera de la cuenta de Drive, no se sincroniza).
  2. `cat` de las partes en `device_bash` hacia `.../GoogleDrive-<cuenta>/My Drive/VIDEOS/AAAA-MM-DD_slug/<nombre>.mp4`.
  3. Comprobar que decodifica (ffmpeg) y el md5 del final del archivo o del `mdat` (`proyecto/tools/mdat_md5.py`): la
     carpeta de proyecto de Claude reescribe la cabecera C2PA de los mp4, así que el md5 entero no coincide.
  4. Borrar las partes con Desktop Commander (`rm` en `device_bash` está bloqueado).
- Drive sincroniza solo.

## Nombres

`AAAA-MM-DD_<tema>_<qué-es>.<ext>` en minúsculas con guiones: `_video-calidad-maxima.mp4`,
`_miniatura.png`, `_descripcion.md`, `_guion.md`, `_texto-para-grabar.txt`, `_audio-para-aprobar-tu-voz.m4a`,
`_fotogramas.png`. Nunca `video.mp4` o `descripcion.md` a secas.
