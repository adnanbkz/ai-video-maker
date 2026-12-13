---
name: "video-explicativo"
description: "Hacer un reel explicativo de noticiasde.ia (IA, software, ciberseguridad) de principio a fin con todas las reglas de Adnan: guion, voz, montaje, revisión, entrega y publicación."
---

# video-explicativo: reels de noticiasde.ia con todas las reglas

Proyecto: `/mnt/project-files/noticiasde-ia/` (copiar a `~/noticiasde-ia`, sin node_modules, y `npm install`; al
terminar volver a copiar código, guiones, tools y mix). **Leer `CLAUDE.md` entero antes de nada** (sobre todo "Reglas
vigentes"): si algo de esta skill choca con el CLAUDE.md o con lo que Adnan diga en el chat, manda lo más reciente.
Manual de criterio: repo `github.com/adnanbkz/ai-video-maker`. Todo en español y en 2ª persona.

## 0. Orden de trabajo (siempre)
1. Leer CLAUDE.md + memoria del proyecto.
2. Elegir tema e investigarlo con fuentes recientes y fiables. Nada de cifras inventadas ni exageradas. Reel de
   referencia de Instagram = abrirlo con Otto (skill `watch`); es SOLO fuente de la noticia, nunca se copia su guion.
3. Guion: lo escribe un subagente **Claude Haiku 5.5** (Agent con model `haiku`) siguiendo `guion-viral` + pase de
   humanizar. Se guarda en `guiones/<tema>.md` y a Adnan se le da en TEXTO PLANO para leer tal cual, sin títulos.
   El guion se queda en el hilo, nunca en el chat principal del proyecto.
4. Voz: **la grabación de Adnan** → limpiar → mandar `.m4a` para aprobar y ESPERAR el OK (salvo "hazlo de una" /
   "no me pidas okey"). TTS solo si él lo pide (ver CLAUDE.md "TTS legacy").
5. Transcribir con faster-whisper local → `from_transcript.py` → `envelope.py`.
6. Mezcla con SFX del banco (`tools/mix_plantilla.py` → `tools/mix_<tema>.py`).
7. Montaje Remotion anclado a palabras → revisión fotograma a fotograma → corregir → render final a máxima calidad.
8. Entrega SOLO en Google Drive con descripción y tags pegados en el chat.
9. Publicación solo con confirmación explícita (ver §9).

## 1. Elegir el formato
- **Por defecto: estilo FIREWALL** (pantallas que se suceden al ritmo de las ideas, fondos que cambian por bloque,
  nada plano). Cada reel con su propio "mundo" visual, distinto del anterior. Base `src/firewall/`.
- **Herramienta/modelo/app gratis que se puede usar hoy → FORMATO NEMOTRON** (`formatos/formato-nemotron.md`,
  `src/nemotron/`).
- **Producto/gadget tech → esqueleto Flipper**: marca conocida + lo que le falta → romper el mito → cifras comparadas
  → "¿y para qué?" → contraste en una línea → fecha/precio → pregunta binaria.
- **Ciberseguridad (hackers, malware, vulnerabilidades, filtraciones) → SIEMPRE estilo GOTHAM hacker** (ciudad
  nocturna de Gotham con sus edificios, estética hacker).
- Otros: "¿Cómo narices funciona esto?" (face-cam), HISTORIA (inglés, sin mascota, misterio), ALGORITMO CON ANIMALES,
  3D (three.js + modelos de Sketchfab o hechos con Sculta). Pixel art: el mundo pixelado, la mascota NUNCA.

## 2. Guion (lo redacta Haiku 5.5)
- Skill `guion-viral` + estructura de 5 bloques: **Gancho → Pregunta/Retraso 1 → Re-gancho → Pregunta/Retraso 2 →
  Respuesta**. La respuesta no sale antes del bloque 5.
- **30–40 s** ideal (máximo 1:30), ~3,5 palabras/s. **Gancho ≤ 12 palabras y < 3 s**, lo más fuerte primero, sin
  "¿sabías que…?", sin saludo ni contexto. 10+ ganchos y 10+ conectores candidatos, se elige el mejor.
- Frases de 3–10 palabras, presente, 2ª persona, verbos fuertes. Un re-gancho cada ~7 s (cifra nueva, giro).
- **Prohibido:** "y es gratis" (ni variantes), "aquí viene lo bestia", "lo más curioso", y el relleno
  ("básicamente", "realmente", "la verdad es que", "como veis", "es decir", "de hecho", "pues", "bueno", "en este
  vídeo", "hoy os traigo").
- Si se puede, la respuesta es algo que puede hacer hoy (3 pasos) o una consecuencia práctica clara.
- CTA final: "Sígueme en noticias de punto IA…" o pregunta para comentar. Si hay artículo en su web, mencionarla y
  poner el enlace en la descripción.
- `guiones/<tema>.md`: los 5 bloques, ganchos alternativos, fuentes con fecha y lo NO verificado. Todo cambio de
  texto se escribe en el .md en el momento.

## 3. Voz (su grabación)
- Estándar de oro "AUDIO PERFECTO": quitar respiraciones y huecos largos (`tighten.py` + `pausas.py fix --keep
  0.18`), ninguna pausa > 0,18 s, 1,08×, comparar transcripción antes/después (no falta ni una palabra), **nunca
  cortar el final**, nunca cortar por los huecos de Whisper, quitar frases que se van del tema.
- `pausas.py check` OK. Mandar `AAAA-MM-DD_<tema>_audio-para-aprobar.m4a` y esperar OK.

## 4. Sincronía
- Escenas y subtítulos anclados SIEMPRE a la transcripción palabra a palabra del audio final (`A("palabra", n)`).

## 5. Visual
- **RITMO DE SPEEDY** (2026-12-13, sustituye al tranquilo del 2026-12-07): algo cambia cada 1–2,5 s dentro de la
  misma escena, idea nueva cada ~3–4 s, todo legible. Estilo por defecto: prueba C de `formatos/estilo-speedy.md`.
- **Primer fotograma = el gancho**, nunca la mascota. La mascota entra después por un lado.
- **Mascota en TODOS los vídeos explicando** (nudo turquesa con máscara y capa): presenta, reacciona, cambia de lado
  por bloque, se despide en el móvil final. Nunca deformarla, recolorearla ni pixelarla.
- **Material visual: real o generado con IA, lo que quede más visual** (2026-12-13). Imágenes, ilustraciones, 3D
  (Sculta, Sketchfab, Higgsfield `generate_3d`) y clips generados (Higgsfield, vidIQ, ElevenLabs) están permitidos;
  decir el precio antes de gastar créditos en vídeo. Las capturas reales siguen sirviendo para probar un dato: se
  enseñan ENTERAS y legibles (nunca recortadas) y con códigos, tokens y correos pixelados. Zoom/recuadro solo donde
  aporte, no en cada cifra. Nada generado que finja ser una captura o foto real de un hecho. Logos en PNG
  transparente de calidad.
- Fondo nunca negro plano: color con profundidad, grano y capas desenfocadas, cambia por bloque.
- **Poca letra**: subtítulos TikTok de 1–3 palabras, Montserrat 900 blanco con borde negro, clave en amarillo, sin
  cajas ni emojis. Rótulos de 1–2 palabras.
- **Nada se solapa**; zonas seguras de Instagram: arriba ~250 px, abajo ~400 px. Marca "noticiasde.ia" visible.
- Final: móvil con el perfil de Instagram y botón SEGUIR (`FollowPhone`), avatar = mascota.
- 1080×1920, 30 fps, H.264 + AAC.

## 6. Sonido
- Música solo la que Adnan dé o apruebe, muy baja (~17 dB bajo la voz). Si no hay: voz + SFX del banco `sfx/lib/`
  vía `tools/sfx_banco.py` (`banco.guardar()`), partiendo de `tools/mix_plantilla.py`. Pocos SFX en cortes y golpes,
  clics reales en cada clic, bajos pero audibles. Loudnorm -14 LUFS, pico -1,5 dB.

## 7. Revisión antes de entregar (obligatoria)
- Mosaico `fps=2` y stills cada 0,5 s en cada transición → revisar uno a uno: solapes, incoherencias (fechas, cifras,
  líneas de tiempo), capturas cortadas, fantasmas en transiciones, que todo se pueda leer, mascota explicando.
- Sin aire > 0,3 s antes del "Sígueme"; última palabra entera.
- Render final en PNG: `--crf=16 --image-format=png --x264-preset=slow --gl=angle` (3D sin `--gl=angle`).

## 8. Entrega (SOLO Google Drive)
- Carpeta `VIDEOS/AAAA-MM-DD_<tema>/` con `_video-calidad-maxima.mp4` (render final sin recomprimir),
  `_miniatura.png` y `_descripcion.md`. **Nunca en el Mac**, nunca previews ni versiones comprimidas. El vídeo sube
  por Drive para escritorio del Mac (partes + md5 del `mdat`); si el Mac está desconectado, decir claramente que NO
  está en Drive todavía.
- **Miniatura** 1080×1920 estilo pegatina (morado → ámbar; rojo si es peligro), objeto protagonista grande, mascota,
  titular de 2–4 palabras. **Nunca la cara de Adnan** (2026-12-10).
- **Pegar SIEMPRE en el mensaje** la descripción de Instagram (hashtags, sin créditos de imágenes) y los tags de
  YouTube (una línea, 15–25, separados por comas), en bloque de código. Decir de dónde salió cada imagen.

## 9. Publicación (vidIQ)
- **Por defecto: Instagram TRIAL con graduación AUTOMÁTICA**; TikTok y YouTube SOLO cuando el Trial funcione bien.
- Antes de publicar: enseñar el post y **confirmar explícitamente** Trial vs normal y graduación manual/auto. Un "ok"
  suelto no responde preguntas abiertas.
- TikTok: todos, comentarios activados, aceptar música. IG: recordar ocultar likes y compartidos (vidIQ no puede);
  vidIQ tampoco pone portada en IG/TikTok ni comenta ni borra reels: avisar.

## 10. Checklist final
- [ ] Datos verificados, fuentes en el guion; guion de Haiku, original, sin frases prohibidas.
- [ ] 5 bloques, gancho < 3 s, 30–40 s, CTA.
- [ ] Audio aprobado, sin pausas largas, final entero.
- [ ] Primer fotograma = gancho; mascota explicando; visual rico (real o generado); capturas enteras.
- [ ] Ritmo de speedy (algo cambia cada 1–2,5 s dentro de la escena) y legible, nada solapado, sin incoherencias.
- [ ] Música solo aprobada; SFX bajos.
- [ ] Drive (máxima calidad), miniatura sin cara, descripción y tags pegados en el chat.
- [ ] Publicación solo con confirmación explícita.
