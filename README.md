# Manual de noticiasde.ia

Reels verticales en español (España) sobre IA, software y ciberseguridad, para gente que no es experta.
9:16, 1080×1920, 30 fps, 30–60 s (máximo 1:30). Si Adnan pide una duración, es aproximada.

| Archivo | Cuándo leerlo |
|---|---|
| Este README | Siempre, entero |
| [guion.md](guion.md) | Al escribir el guion (se lo pasas al subagente Opus 5.5) |
| [estilo.md](estilo.md) | Al montar el vídeo (estilo speedy) |
| [proyecto/README.md](proyecto/README.md) | Comandos: voz, transcripción, mezcla, 3D, render, portada, subir a Drive |

Si dos reglas chocan, manda la más reciente. Regla nueva de Adnan → se escribe en el momento en el archivo que toque,
con fecha, quitando la vieja. Nunca guardes tokens ni claves en el repo. Desde otro Claude: dale acceso a este repo
(`adnanbkz/ai-video-maker`) y pídele que lea `CLAUDE.md`.

## Reglas de oro

1. **Su voz siempre.** TTS solo si él lo pide. Si pide voz IA: Emilio, una toma por frase, con algo menos de entusiasmo que en los reels del 20-12 (2026-12-22: "bájale un poco el entusiasmo"). Un comentario de estilo vale para los vídeos siguientes: no se rehacen los ya terminados salvo que lo pida.
2. **El guion lo escribe Claude Opus 5.5** (subagente con model `opus`, 2026-12-14) con [guion.md](guion.md).
   A Adnan se le pasa **solo el texto plano** para leer tal cual.
3. **Prohibido:** "y es gratis", "aquí viene lo bestia", "lo más curioso". Si pasa un reel de otro, es solo la fuente
   de la noticia: guion 100 % propio.
4. **Datos comprobados** en fuentes recientes. Lo no confirmado se dice como rumor.
5. **Estilo speedy** (2026-12-13, confirmado el 2026-12-14 frente al sello visual): un objeto grande por escena (3D,
   2D o imagen IA) con cámara que no para, subtítulos arriba con caja de selección y mascota abajo en el centro.
   Ciberseguridad = mundo Gotham. → [estilo.md](estilo.md)
6. **Ritmo de speedy:** algo cambia cada 1–2,5 s dentro de la misma escena, idea nueva cada ~3–4 s, y todo se puede leer.
7. **Material real o generado con IA** (2026-12-13): lo que quede más visual. Las capturas reales que prueban un dato
   van enteras y legibles, con códigos, tokens y correos pixelados. Nada generado que finja ser una captura o foto real.
   Generar vídeo gasta créditos: decir el precio antes.
8. **Que no se note hecho con IA** (lista en [estilo.md](estilo.md)).
9. **El fotograma 0 es el gancho**; la mascota entra a ~0,9 s.
10. **Sonido:** solo la música que Adnan da o aprueba (ahora su canción "I Can Do Anything", bajita en todos los
    vídeos, 2026-12-09) + SFX del banco en cada movimiento. Nunca música elegida por nosotros.
11. **Audio aprobado antes de renderizar** (salvo "hazlo de una" / "no me pidas okey").
12. **Escenas y subtítulos anclados a la transcripción real**, nunca a los tiempos del guion.
13. **Final:** el reel acaba ~1 s después de su última palabra, con un fundido corto. Sin perfil ni móvil de "Sígueme"
    (2026-12-12). La frase de CTA hablada sí puede ir.
14. **3D bonito, nunca cajas:** modelos de Sketchfab y HDRI de Poly Haven (Blender), piezas a medida con Sculta, o
    imagen → 3D. Fotogramas de prueba antes del render largo. Créditos CC-BY al final de la descripción.
15. **Revisar fotograma a fotograma** antes de entregar.
16. **Entrega solo en Google Drive**, solo a máxima calidad. Nunca en el Mac. Descripción y tags pegados en el chat.
17. **Nunca publicar sin confirmar** qué y cómo. Un "ok" suelto no responde una pregunta abierta.

**Pedir permiso para:** aprobar el audio, publicar, borrar cosas, gastar créditos o mucho uso (clips IA, Roblox
Studio, renders enormes) y tocar configuraciones. "Déjalo para la noche" = no gastar su uso de día.

## Flujo

1. **Noticia:** la da Adnan o se buscan tendencias (Xataka, Infobae, webs oficiales, outliers de vidIQ). Reciente,
   verificable y que se entienda sin saber de IA. Mejor si es útil (algo que se pueda hacer): es lo que se guarda y comparte.
2. **Investigar** y apuntar las fuentes.
3. **Guion** con el subagente Opus 5.5 → revisar los datos → mandarle el texto plano.
4. **Adnan graba** (.m4a). Las notas de voz adjuntas suelen estar ya en `~/Downloads` (`New Recording N.m4a`).
5. **Limpiar la voz** y mandarle `…_audio-para-aprobar-tu-voz.m4a`. Esperar su OK.
6. **Transcribir** palabra a palabra.
7. **Material:** 3D, imágenes o clips generados, fotos y capturas reales, logos en PNG transparente.
8. **Montar** en Remotion con el estilo speedy → mezcla de voz, SFX y música.
9. **Render de revisión** → mosaicos de fotogramas → corregir → **render final**.
10. **Portada** y **descripción**.
11. **Subir a Drive** y pegar descripción y tags en el chat.
12. **Publicar** solo con su sí.

Cada reel trabaja en `~/Documents/noticiasde.ia.videos/AAAA-MM-DD_<tema>/` (guiones, voz, material, portada) y su
código en `proyecto/src/<tema>/`.

## Portada

1080×1920 PNG (+ 1280×720 si va a YouTube). **Nunca su cara** (2026-12-10: "deja de usar mi cara en las portadas").
Un solo visual protagonista y un título corto; nada de subtextos ni de "noticiasde.ia".

**Estilo por decidir (2026-12-14):** pidió 5 propuestas en 3D para elegir una. Hasta que elija, preguntarle. Plantillas
que existen: `proyecto/tools/portada/` (receta del reel DgklN2Cy71l, Montserrat con una palabra en caja) y
`~/Documents/noticiasde.ia.videos/2026-12-08_carpetas-agentes/miniatura/sin-cara.html` (Helvetica condensada blanca
+ imagen del tema). Formato Historia: la portada no destripa el final.

## Entrega

En Drive, `My Drive/VIDEOS/AAAA-MM-DD_<tema>/`:

- `AAAA-MM-DD_<tema>_video-calidad-maxima.mp4`: el render final tal cual. Nada de previews ni versiones comprimidas.
- `AAAA-MM-DD_<tema>_miniatura.png`
- `AAAA-MM-DD_<tema>_descripcion.md`: descripción de Instagram con hashtags (+ enlace al artículo de la web si lo
  hay) y una sección aparte `## Tags de YouTube` (una línea, separados por comas, sin `#`, 15–25 tags).

En el chat: la descripción y los tags en un bloque de código, y de dónde salen las imágenes. Si el vídeo no se pudo
subir, decir claramente que **no** está en Drive. Nombres siempre `AAAA-MM-DD_<tema>_<qué-es>.<ext>`.

Recursos reutilizables (fotos, banners, mascota): carpeta `noticIAs Misc` en Drive y en `~/Documents/noticiasde.ia.videos/`.

## Publicación

- Por defecto: **Instagram Trial Reel con graduación automática**, con vidIQ. TikTok y YouTube solo cuando el Trial
  funciona (mirar a los ~2 días). Antes, enseñarle exactamente qué se publica y dónde. Horas = hora de Madrid.
- vidIQ no puede ocultar likes en IG, poner portada en IG/TikTok ni comentar: recordárselo.
- YouTube: público, categoría 25, tags de la descripción, miniatura JPG < 2 MB.
- Avisar antes de cualquier respuesta automática masiva (ManyChat ya le costó un baneo).

## Canal y web

- Redes: Instagram `noticiasde.ia` (principal), TikTok `@noticiasde.ia`, YouTube `@noticiasde_ia`.
- Web: noticiasdeia.netlify.app (repo `adnanbkz/noticiasde.ia`, Astro). Artículos serios, sin emojis. Cada deploy
  gasta ~15 de 300 créditos al mes: agrupar cambios en pocos PRs.
- Sobre Adnan: IoT + IA + datos, programa cobots de Universal Robots. Nunca mencionar soldadura.
