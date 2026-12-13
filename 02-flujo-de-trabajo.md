# 02 · Flujo de trabajo (siempre en este orden)

1. **Leer este manual y el `CLAUDE.md` del proyecto** (`/mnt/project-files/noticiasde-ia/CLAUDE.md`).
2. **Elegir la noticia.** Adnan puede dar el tema o pedir que busquemos tendencias (Xataka, Infobae, webs oficiales,
   vidIQ outliers, skill `ia-trends-research`). Criterio: algo bestia, reciente, verificable y que se entienda sin
   saber de IA. Herramienta gratis de una marca conocida → formato Nemotron.
3. **Investigar** con fuentes recientes y fiables. Apuntar fuentes en `guiones/<tema>.md`. Comprobar cada cifra.
   Si algo no está confirmado, decirlo como rumor.
4. **Guion escrito por un subagente Haiku 5.5** (model `haiku`) con la skill `guion-viral` → pase **humanize**
   (sin "y es gratis", sin "lo bestia"; si hay reel de referencia, guion 100 % original) → `guiones/<tema>.md` (notas internas: 5 bloques, 3
   ganchos alternativos, fuentes, plan visual) + `guiones/<tema>_texto-para-grabar.txt`. A Adnan se le manda **solo el
   texto plano** para leer tal cual. → [03-guion.md](03-guion.md)
5. **Adnan graba** (.m4a / .mov) y lo sube al chat o a la carpeta del proyecto.
6. **Limpiar el audio** con el pipeline "gold standard" (quitar respiraciones y huecos, nunca cortar el final,
   comparar transcripción antes/después) → **mandar el .m4a para aprobar** y esperar el OK. → [04-voz-y-audio.md](04-voz-y-audio.md)
7. **Transcribir** con faster-whisper (palabra a palabra) → tiempos para escenas y subtítulos.
8. **Conseguir el material visual**: imágenes/clips/3D generados con IA, fotos y vídeos reales, capturas enteras de
   las fuentes (códigos y correos pixelados), logos PNG transparentes. Lo que quede más visual.
9. **SFX del banco** + mezcla `tools/mix_<tema>.py` desde `tools/mix_plantilla.py`. Música solo si Adnan la da o aprueba. → [07-sonido.md](07-sonido.md)
10. **Montaje en Remotion** ([proyecto/](proyecto/)) anclado a las palabras, **al ritmo de speedy** (todo legible), → render de revisión → **mosaicos de fotogramas** y revisión una a
    una (solapes, incoherencias, fantasmas, zooms, sincronía) → corregir → render final. → [10-montaje-y-render.md](10-montaje-y-render.md)
11. **Miniatura** 1080×1920 estilo pegatina morado/ámbar. → [09-miniaturas.md](09-miniaturas.md)
12. **Descripción de IG** (con hashtags) + **tags de YouTube** en `guiones/<tema>_descripcion.md`.
13. **Entregar SOLO en Drive** (`VIDEOS/AAAA-MM-DD_slug/`, solo máxima calidad) + pegar descripción y tags en el chat. → [11-entrega.md](11-entrega.md)
14. **Publicar** como IG Trial (graduación automática), confirmando antes exactamente qué se publica. TikTok/YouTube
    solo si el Trial va bien. → [12-publicacion.md](12-publicacion.md)
15. **Actualizar la memoria/manual** con cualquier regla nueva que haya salido.

## Cuándo pedir permiso y cuándo no

- **Sí pedir:** aprobar el audio, publicar (siempre confirmar qué y cómo), gastar mucho uso (Roblox Studio, renders
  enormes), borrar cosas.
- **No pedir:** si dice "hazlo de una", "dale todo para adelante" o "no me pidas okey", se salta la aprobación del
  audio en ese reel.
- "Déjalo para la noche" = no gastar su uso de día.

## Lotes de vídeos

Cuando pide "muchos vídeos": buscar noticias en tendencia él mismo (xataka, infobae…), guiones claros de
menos de 1:30 (montaje al ritmo de speedy, 2026-12-13), súper visuales, nada raro, y **revisar fotogramas con cuidado** buscando incoherencias (como el error de
la línea de tiempo del reel del primer virus).
