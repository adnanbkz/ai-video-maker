---
name: video-explicativo
description: Hacer un reel explicativo de noticiasde.ia (IA, software, ciberseguridad) de principio a fin con TODAS las reglas de Adnan: guion, voz, montaje Remotion, revisión, entrega y publicación.
---

# video-explicativo: reels de noticiasde.ia con todas las reglas

> **Desde 2026-12-04 los guiones los escribe Claude Haiku 5.5** (subagente con model `haiku`) siguiendo esta skill y
> el pase humanize. Prohibido "y es gratis" (2026-12-05) y "aquí viene lo bestia" / "lo más curioso" (2026-12-03).
> Reel de referencia = solo fuente: guion 100 % original.

Proyecto: `/mnt/project-files/noticiasde-ia/` (copiar a `~/noticiasde-ia`, sin node_modules, y `npm install`; al
terminar volver a copiar código, guiones, tools y mix). **Leer `CLAUDE.md` entero antes de nada**: si algo de esta skill
choca con el CLAUDE.md o con lo que Adnan diga en el chat, manda lo más reciente. Todo en español y en 2ª persona.

## 0. Orden de trabajo (siempre)
1. Leer CLAUDE.md + memoria del proyecto.
2. Elegir tema e investigarlo con fuentes recientes y fiables (Xataka, Infobae, webs oficiales, Hugging Face…).
   Nada de cifras inventadas ni exageradas; lo que no se pueda verificar, fuera. Reel de referencia de Instagram =
   abrirlo SIEMPRE con Otto (skill `watch`), sacar fotogramas y comprobar sus datos.
3. Guion en `guiones/<tema>.md` → mandárselo a Adnan en TEXTO PLANO para leer tal cual, sin títulos ni subtítulos.
4. Voz (grabación de Adnan o TTS) → limpiar → mandar `.m4a` para aprobar y ESPERAR el OK (salvo "hazlo de una" /
   "no me pidas okey").
5. Transcribir con faster-whisper local → `from_transcript.py` → `envelope.py`.
6. Mezcla con SFX del banco (`tools/mix_plantilla.py` → `tools/mix_<tema>.py`).
7. Montaje Remotion anclado a palabras → mosaico de revisión → corregir → render final.
8. Entrega SOLO en Drive (máxima calidad) con descripción y tags pegados en el chat.
9. Publicación solo con confirmación explícita (ver §9).

## 1. Elegir el formato
- **Por defecto: estilo FIREWALL** (muchas pantallas que se abren y sustituyen, fondos que cambian por bloque, nada
  estático, imágenes reales). Cada reel con su propio "mundo" visual, distinto del anterior. Base `src/firewall/`.
- **Noticia de herramienta/modelo/app gratis que se puede usar hoy → FORMATO NEMOTRON** (el que más ha gustado,
  2026-11-28). Receta medida en `formatos/formato-nemotron.md`, código base `src/nemotron/` (Browser con zoom y
  resaltado, Stamp, Pop, SideMascot, Captions, useShake).
- **Producto/gadget tech → esqueleto Flipper** (el de 120K views): marca conocida + lo que le falta → romper el mito →
  cifras comparadas con un multiplicador → "¿y para qué?" → contraste en una línea → fecha/precio → pregunta binaria.
- **Ciberseguridad (hackers, malware, vulnerabilidades, filtraciones) → SIEMPRE estilo GOTHAM hacker** (ciudad
  nocturna con edificios, estética hacker), con capturas reales dentro del estilo.
- Otros: "¿Cómo narices funciona esto?" (face-cam), HISTORIA (inglés, sin mascota, misterio), ALGORITMO CON ANIMALES
  (`formatos/`). Pixel art: el mundo pixelado, la mascota NUNCA.

## 2. Guion
- Skill `guion-viral` + estructura de 5 bloques obligatoria: **Gancho → Pregunta/Retraso 1 → Re-gancho →
  Pregunta/Retraso 2 → Respuesta**. La respuesta no sale antes del bloque 5.
- Duración ideal **30–40 s** (máximo 1:30). ~3,5 palabras/s → 35 s ≈ 120–135 palabras.
- **Gancho ≤ 12 palabras y < 3 s**, lo más bestia primero, sin "¿sabías que…?", sin saludo, sin contexto, sin pausas
  dramáticas. Ideal: objeto físico/imaginable + marca grande + premio o shock ("NVIDIA ha metido una IA en un
  pendrive.") [nunca "y es gratis"].
- Frases de 3–10 palabras, presente, 2ª persona, verbos fuertes. Un re-gancho cada ~7 s (nunca "aquí viene lo bestia" ni "lo más curioso";
  una cifra nueva, un giro de identidad). Beneficios que tocan al espectador (gratis, privado, sin internet, ahorro).
- Si se puede, la respuesta es **algo que puede hacer hoy** (tutorial de 3 pasos imperativos: descargas / buscas /
  pulsas) o una consecuencia práctica clara.
- Cero relleno: fuera "básicamente", "realmente", "la verdad es que", "como veis", "es decir", "de hecho", "pues",
  "bueno", "en este vídeo", "hoy os traigo".
- CTA final pegado: "Sígueme en noticias de punto IA para no perderte más noticias así." (o pregunta polarizante para
  comentarios). Si hay artículo en la web, mencionar la web en el guion y poner el enlace en la descripción.
- `guiones/<tema>.md`: los 5 bloques con tiempos, 3 ganchos alternativos, fuentes comprobadas con fecha y lo NO
  verificado. Todo cambio de texto se escribe en el .md en el momento.

## 3. Voz
- Narrador TTS principal **EMILIO** (`ZCh4e9eZSUf41K4cmCEL`), multilingual_v2 con stability 0.3, similarity 0.8,
  style 0.5, speaker boost, speed 1.08 (vía `creative_add_flow_node` + `creative_run_flow_nodes`). Segunda voz:
  "Nico - History & Documentary" (`FXn3GKRRt9FCEyTbrkaL`). Nunca Juanjo, nunca voces graves tipo Batman, nunca el clon
  instantáneo "Adnan Voz". Adnan a menudo prefiere grabarse él: si manda grabación, manda su voz.
- Antes de TTS: `python3 -I tools/voz/pronunciar.py tts …` (todo término inglés en inglés; siglas en inglés pegadas
  con tilde; CEO = "si-i-óu"; PC, GTA, NSA, USB, PDF, GPS, CD, DNI… en español; IA → "i a").
- Tomas unidas SOLO con `tools/voz/unir_tomas.py`. Natural: sin acelerar más de lo indicado, sin huecos raros.
- **Tope duro de pausas: ningún silencio > 0,30 s (0,22 s en el gancho)** → `tools/voz/pausas.py check`.
- `tools/check_voz.py` sin trabas (regenerar solo la frase trabada). Nunca Scribe para transcribir.
- **Grabación de Adnan (estándar de oro "AUDIO PERFECTO")**: quitar respiraciones y huecos largos (`tighten.py` +
  `pausas.py fix --keep 0.18`), ninguna pausa > 0,18 s, 1,08×, comparar transcripción antes/después (no falta ni una
  palabra), **nunca cortar el final**, nunca cortar por los huecos de Whisper, quitar frases que se van del tema.
- Mandar `AAAA-MM-DD_<tema>_audio-para-aprobar.m4a` y esperar OK.

## 4. Sincronía
- Escenas y subtítulos anclados SIEMPRE a la transcripción palabra a palabra del audio final (`A("palabra", n)`),
  nunca a los tiempos del guion ni segundos a mano.

## 5. Visual
- **Primer fotograma = el gancho** (imagen/pantalla/dato), nunca la mascota. La mascota entra después por un lado.
- **Mascota en TODOS los vídeos explicando** (nudo turquesa con máscara y capa): presenta, reacciona con gestos
  distintos por frase, cambia de lado por bloque, salta en las palabras golpe, se despide en el móvil final. Nunca
  deformarla, recolorearla ni pixelarla.
- **MATERIAL REAL PRIMERO**: capturas y grabaciones de webs reales (Playwright o su Mac/navegador), vídeos y animaciones
  reales, fotos reales (Wikimedia), logos PNG transparentes de calidad. Nada de generar ilustraciones propias si existe
  lo real. Cada dato con su prueba en pantalla: zoom al sitio exacto + recuadro de color en la palabra.
- **Ritmo TRANQUILO** (2026-12-07, sustituye al "corte cada ~2 s"): cada elemento se queda hasta poder leerlo, como
  el reel del Flipper One; rápido solo si Adnan lo pide. Zoom/resaltado en cada cifra, 2–3 sellos máximo por reel.
- Fondo nunca negro plano: degradado de color con profundidad, grano y capas desenfocadas, **cambia de color en cada
  bloque** (el re-gancho en rojo/alerta).
- **Poca letra**: subtítulos TikTok de 1–3 palabras, Montserrat 900 blanco con borde negro, palabras clave en
  amarillo, sin cajas/píldoras, sin emojis. Lo que se cuenta se dibuja. Rótulos de 1–2 palabras.
- Pop-ups sobrios con aspecto nativo (ventanas, notificaciones reales). Transiciones limpias, sin fantasmas.
- **Nada se solapa**: subtítulos, ventanas, mascota y rótulos cada uno en su zona. Zonas seguras de Instagram: arriba
  ~250 px, abajo ~400 px. Marca "noticiasde.ia" visible.
- Final: móvil con el perfil de Instagram y botón SEGUIR que se pulsa (`FollowPhone`), avatar = mascota.
- 1080×1920, 30 fps, H.264 + AAC.

## 6. Sonido
- **Cero música** (nunca dark jazz). Solo voz + SFX del banco `sfx/lib/` vía `tools/sfx_banco.py` (variantes
  distintas cada reel, `banco.guardar()`). Partir de `tools/mix_plantilla.py`, nunca de una mezcla antigua.
- Pocos SFX escogidos en cortes y golpes (whoosh/swipe en cortes, pop/tap en elementos, stamp en sellos, typing en
  texto, impact en el giro), ganancias 0,05–0,13: bajos pero audibles. Loudnorm -14 LUFS, pico -1,5 dB, sin distorsión.

## 7. Revisión antes de entregar (obligatoria)
- Render v1 → mosaico `fps=2` y stills cada 0,5 s en cada transición → revisar uno a uno: solapes, objetos
  invisibles, sincronía, mascota explicando, **incoherencias** (fechas, líneas de tiempo, cifras que no casan con lo que
  se dice, texto de capturas equivocado). Corregir y repetir.
- Comprobar que no hay aire > 0,3 s entre la última frase y el "Sígueme" y que la última palabra está entera.
- Render final en PNG: `npx remotion render … --crf=16 --image-format=png --x264-preset=slow --gl=angle` (3D sin
  `--gl=angle`).

## 8. Entrega
- **SOLO Google Drive** (2026-12-03/04), carpeta VIDEOS/`AAAA-MM-DD_<tema>/` con `_video-calidad-maxima.mp4` (solo
  el render a máxima calidad, nada de previews ni comprimidos), `_miniatura.png` y `_descripcion.md`. **Nunca en el
  Mac.** Vídeo vía Drive para escritorio del Mac (ver 11-entrega.md del manual). Si no se puede, decir claramente que
  NO está en Drive todavía.
- **Miniatura** 1080×1920 estilo pegatina colorida (morado → ámbar; rojo si es peligro), objeto protagonista grande,
  mascota grande con gesto, titular de 2–4 palabras (kit `src/kit/thumb.ts`).
- **Pegar SIEMPRE en el mensaje** la descripción de Instagram (con hashtags, sin créditos de imágenes) y los tags de
  YouTube (una línea separada por comas, 15–25, fuera de la descripción), en bloque de código.
- Decir en el mensaje qué imágenes se usaron y de dónde (nunca en el vídeo).
- Recursos reutilizables (fotos, banners, muñecos) a "noticIAs Misc" (Drive).

## 9. Publicación (vidIQ)
- **Por defecto: Instagram como TRIAL con graduación AUTOMÁTICA**; TikTok y YouTube SOLO cuando el Trial funcione bien.
- Antes de publicar: enseñar el post y **confirmar explícitamente** Trial vs normal y graduación manual/auto, y decir
  exactamente qué se va a publicar. Nunca publicar con un valor por defecto en una pregunta sin responder; un "ok"
  suelto no responde preguntas abiertas.
- TikTok: todos, comentarios activados, aceptar música. IG: recordar ocultar likes y compartidos (vidIQ no puede),
  vidIQ tampoco pone portada en IG/TikTok ni comenta ni borra reels: avisar.
- Avisar antes de cualquier respuesta automática masiva (riesgo de baneo).

## 10. Checklist final (todo en sí antes de entregar)
- [ ] Datos verificados, fuentes en el guion.
- [ ] 5 bloques, gancho ≤ 3 s, 30–40 s, sin relleno, CTA.
- [ ] Audio aprobado, sin pausas > 0,30 s, final entero, pronunciación correcta.
- [ ] Primer fotograma = gancho; mascota explicando; material real con zoom/resaltado.
- [ ] Ritmo tranquilo (todo legible), fondo de color por bloque, nada solapado, sin incoherencias en los fotogramas.
- [ ] Sin música, SFX del banco bajos.
- [ ] Solo Drive (máxima calidad), miniatura, descripción y tags pegados en el chat.
- [ ] Publicación solo con confirmación explícita (IG Trial auto por defecto).
