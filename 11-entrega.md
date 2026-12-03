# 11 · Entrega

## Qué se entrega con cada vídeo

1. **MP4** (`_video.mp4` y `_video-calidad-maxima.mp4`).
2. **Miniatura** 1080×1920 PNG (`_miniatura.png`).
3. **Descripción** (`_descripcion.md`): descripción de Instagram con hashtags + sección aparte `## Tags de YouTube`
   (una línea, separados por comas, sin `#` ni comillas, ~15–25 tags; nunca dentro de la descripción). Enlace al
   artículo de la web si lo hay. Si es recreación de otro creador y Adnan lo pide, se le cita.
4. En el **mensaje del chat**: la descripción y los tags pegados como texto, en bloque de código (2026-11-09: "ponme
   siempre la descripción en el chat").
5. Decir en el mensaje qué imágenes se usaron y de dónde (no en el vídeo).

## Dónde

- **Mac (instrucción del proyecto):** `~/Documents/noticiasde.ia.videos/AAAA-MM-DD_slug/` con el vídeo (nombre
  descriptivo), la miniatura y la descripción dentro.
- **Google Drive:** carpeta `VIDEOS`, mismo formato `AAAA-MM-DD_slug/`, siempre con la versión de calidad máxima.
- **Proyecto:** `/mnt/project-files/entregas/AAAA-MM-DD_slug/` y adjunto en el chat. Cuando ya esté en el Mac y en
  Drive, se pueden borrar los vídeos de aquí (la nube se llena).
- **Si el Mac no está conectado, decirle claramente que NO está en el Mac todavía** y dejarlo apuntado como pendiente.

## Cómo (técnico)

- Mejor camino: subir a Drive para escritorio del Mac y copiar esa carpeta al Mac con `device_bash` (`cp` local, sin
  límite de tamaño, calidad máxima).
- `device_commit_files` admite ≤ 25 MB por archivo; más grande → partes de 20 MB y `cat` en el Mac.
- El conector de Drive desde la nube solo sube archivos pequeños (~3 MB): sirve para miniatura y descripción, no para
  vídeos.
- Comprobar con el md5 del `mdat` (`tools/mdat_md5.py`): la carpeta del proyecto reescribe la caja C2PA de los mp4.

## Nombres

`AAAA-MM-DD_<tema>_<qué-es>.<ext>` en minúsculas con guiones: `_video.mp4`, `_video-calidad-maxima.mp4`,
`_miniatura.png`, `_descripcion.md`, `_guion.md`, `_texto-para-grabar.txt`, `_audio-para-aprobar-tu-voz.m4a`,
`_fotogramas.png`. Nunca `video.mp4` o `descripcion.md` a secas.
