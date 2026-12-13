# noticiasde.ia: cómo hacemos los vídeos

Canal de Instagram de noticias de IA y tecnología, en español. Objetivo: vídeos virales para crecer la cuenta.
**Lee este archivo entero antes de generar nada.** Limpiado el 2026-12-13 (fuera TTS legacy detallado, reglas anuladas
y duplicados; versión anterior: `backups/CLAUDE_2026-12-13_antes-de-limpieza.md`). Si una regla nueva choca con otra,
**manda la más reciente** y se corrige aquí en el momento. Vuelve a leer este archivo justo antes de escribir en él y
nunca lo sobrescribas con una copia vieja.

---

## ✅ REGLAS VIGENTES A 2026-12-13 (mandan sobre CUALQUIER cosa más antigua de este archivo)

1. **RITMO DE SPEEDY (Adnan, 2026-12-13; sustituye al "ritmo tranquilo" del 2026-12-07).** Algo cambia en pantalla
   cada **1–2,5 s**, pero es la MISMA escena evolucionando (cámara que se mueve, pieza que se abre, etiqueta que aparece,
   cifra que cuenta), no cortes sin parar. Una idea/concepto nuevo cada ~3–4 s. Lo que sigue valiendo del 2026-12-07:
   todo texto se puede leer (subtítulo palabra a palabra sincronizado con la voz; etiquetas de 1–3 palabras).
2. **Guiones por Claude Haiku 5.5** (`claude-haiku-5-5`, subagente con model "haiku", 2026-12-04) siguiendo
   `guion-viral` + pase humanize; el resto del trabajo sigue en el hilo. **Nunca "y es gratis"** ni variantes
   (2026-12-05). **Nunca "aquí viene lo bestia" / "lo más curioso"** (2026-12-03). Reel de referencia que pase Adnan =
   solo fuente de la noticia: guion 100 % original (estructura, frases y gancho propios).
3. **Entrega SOLO en Google Drive** (carpeta VIDEOS, `AAAA-MM-DD_slug/` con vídeo, miniatura y descripción), **NUNCA en
   el Mac** (2026-12-03), y **solo el render a máxima calidad** (2026-12-04): nada de previews, versiones comprimidas ni
   duplicados. La sección "Entrega" de abajo ya está corregida.
4. **Su voz siempre** (2026-12-02): todo vídeo nuevo va con su grabación; TTS solo si él lo pide (ver "Voz").
   Ciberseguridad = estilo Gotham hacker (con la composición speedy: subtítulos arriba, mascota abajo, etiquetas finas). Publicar = IG Trial con graduación automática, confirmando antes qué se
   publica (Trial vs normal, graduación) y qué se sube exactamente.
5. En capturas reales, **pixelar siempre códigos, tokens y correos** (2026-12-06). Las capturas se enseñan **enteras y
   legibles** (contain, nunca recortadas, 2026-12-08).
6. **IMÁGENES, ILUSTRACIONES, 3D Y CLIPS GENERADOS CON IA PERMITIDOS (Adnan, 2026-12-13: "quita la regla de nada de
   imágenes generadas").** Anula el "material real primero / no generar imágenes propias" del 2026-11-27. Las capturas
   y vídeos reales siguen siendo una opción buena (sobre todo para probar un dato), pero ya no son obligatorios: se
   elige lo que quede más visual. Herramientas: Higgsfield (`generate_image`, `generate_video`, `generate_3d`), vidIQ
   (`vidiq_image_generate`, `vidiq_generate_video`), ElevenLabs (`creative_generate_image/video`), Sculta para 3D por
   código (ver "3D"). Gastan créditos: decir el precio antes de lanzar clips de vídeo. Siguen valiendo: datos
   correctos, nada que se haga pasar por una captura o foto real de algo que no pasó, mascota nunca deformada.
   El zoom + recuadro en cada cifra deja de ser obligatorio: solo cuando la captura lo pida.
7. **Portadas SIN su cara** (2026-12-10: "deja de usar mi cara en las portadas pls"). Ver "Miniatura".
8. **Música:** solo la que Adnan dé o apruebe (2026-12-08 eligió "Your Late Night Ritual - Dark Jazz Noir" para los
   Docker, `public/music/fondo_jazz.wav`, ~17 dB bajo la voz: "flojo pero que se escuche"). Si no da ninguna: solo voz
   + SFX del banco.

Manual de criterio completo (reglas, formatos, cómo usarlo desde otro Claude): repo `github.com/adnanbkz/ai-video-maker`.

---

## 🔥 ALARMA DE RENDIMIENTO (2026-11-22, sigue vigente lo que no es TTS)

**A. Pronunciación (solo TTS):** ver "Voz > TTS legacy".

**B. PAUSAS: ningún silencio de más de 0,30 s en la voz (0,22 s en el gancho).**
- Grabaciones de Adnan: después de `tighten.py`, `python3 -I tools/voz/pausas.py fix <in> <out> --keep 0.18`.
- `python3 -I tools/voz/pausas.py check public/voice/<tema>.wav` mide el silencio real (respiraciones incluidas) y
  sale con error si algo pasa del tope. `tools/mix_plantilla.py` lo ejecuta antes de mezclar: sin check no hay
  `public/mix/<tema>.wav` y no hay render. Render final con `bash tools/voz/render_final.sh <tema> <Comp> [--3d]`.
- En el vídeo tampoco puede haber "aire": entre la última frase y el "Sígueme" no más de 0,3 s.

**C. GUION DIRECTO.**
- Gancho de ≤ 10–12 palabras y < 3 s con lo más fuerte primero (sin "¿sabías que…?", sin contexto, sin saludo).
  Frases de 3–10 palabras, presente, segunda persona, verbos fuertes. Un re-gancho cada ~7 s (una cifra nueva, un
  giro; NUNCA "aquí viene lo bestia" ni "lo más curioso"). Cero relleno: fuera "básicamente", "realmente", "la verdad
  es que", "como veis", "es decir", "de hecho", "pues", "bueno", "en este vídeo", "hoy os traigo". Reels de 30–40 s
  mejor que de 60 (máximo 1:30).
- Montaje al RITMO DE SPEEDY (Reglas vigentes 1); el primer plano ya es el gancho.

---

## ⚠️ REGLAS DE ORO (se comprueban antes de entregar cualquier cosa)

0. **ESTILO BASE "SPEEDY" (Adnan, 2026-12-13; sustituye al estilo "firewall" del 2026-11-07, que queda solo como kit).**
   Copiado de @speedy_devv (explicadores tech de 5–14 M de vistas). Receta medida y piezas: `formatos/estilo-speedy.md`;
   código base `src/speedy/SpeedyTest.tsx` y `src/ag2/AG2Reel.tsx`. Se copia el estilo visual, nunca el guion.
   - Un objeto protagonista grande por escena (3D de producto, 2D vectorial o imagen/clip generado con IA), sobre
     fondo oscuro, con **cámara que nunca para** (push-in, órbita, macro que entra en el objeto).
   - **Vista explotada** del aparato o concepto, con **etiquetas técnicas finas** (punto + línea guía + texto mono en
     mayúsculas) en cada pieza.
   - Transiciones por **morph / continuidad** (el objeto se convierte en el siguiente); corte duro solo en comparativas.
   - **Subtítulos ARRIBA** (y≈290) palabra a palabra, ya dichas en gris, palabra clave en **caja de selección tipo
     Figma** (borde de color + puntos en las esquinas). Sustituye a "subtítulos TikTok 2-3 palabras" de la regla 4.
   - **Mascota abajo en el centro de cintura para arriba**, cambiando de gesto con cada idea (presentador fijo, ya no
     cambia de lado).
   - Cifras grandes que cuentan en vivo; un acento de color por vídeo (verde/rojo/ámbar solo para estados).
   - Foley en cada movimiento (clic, snap, whoosh, zumbido de LED, tic de contador). Final en bucle con el plano del
     principio + "Sígueme".
   - **MEZCLA SEGÚN EL TEMA (Adnan, 2026-12-13):** **3D** para aparatos y hardware (vista explotada, cámara que entra);
     **esquema 2D vectorial** para conceptos, procesos y datos (dibujos que se transforman, cifras que cuentan);
     **imagen o clip generado con IA** para el gancho cuando haya créditos (con etiquetas encima). Las tres partes
     comparten subtítulos, etiquetas, mascota y paleta, así que se pueden mezclar en un mismo reel.
   - **PRUEBA C = ESTILO POR DEFECTO (Adnan, 2026-12-13: "deja el c como default"):** la referencia es `pruebas/2026-12-13_estilo-speedy/2026-12-13_estilo-speedy_prueba-C.mp4`: gancho con imagen IA del objeto (etiquetas encima) que pasa a 3D, y el resto en 3D sobre fondo azul petróleo (#0A1A24) con viñeta y grano (componente `World` variante C de `src/speedy/SpeedyTest.tsx`). Esquema 2D solo cuando un concepto no se pueda contar en 3D.
   - Fondo oscuro casi negro con viñeta suave, o tinte del tema (azul petróleo) con grano; nunca un negro plano sin
     profundidad (la regla 13 se cumple con la viñeta/grano).
   - Ritmo de speedy (Reglas vigentes 1, elegido el 2026-12-13).

1. **LOS PRIMEROS FOTOGRAMAS SON DEL GANCHO, NUNCA DE LA MASCOTA (2026-11-07).** Desde el fotograma 0 se ve algo del
   hook (imagen, pantalla, dato, escena). La mascota entra después, por un lado, con el gancho ya en pantalla.

2. **LA MASCOTA SALE EN TODOS LOS VÍDEOS, EXPLICANDO (2026-10-27).** Presenta, reacciona, explica y se despide en el
   "Sígueme", en cualquier estilo (2D, motion, 3D, face-cam) y en la miniatura. Si no sale explicando, no se entrega.
   Lleva **capa** por defecto desde el 2026-11-07 (detalles en "Mascota"). Excepción: los formatos que dicen "sin
   mascota" (Historia).

3. **GUION CON LA ESTRUCTURA DE ENGAGEMENT Y LA SKILL `guion-viral`** (Gancho → Retraso 1 → Re-gancho → Retraso 2 →
   Respuesta; ver sección siguiente). (2026-10-28 / 2026-10-30)

4. **POCA LETRA Y QUE NO PAREZCA HECHO CON IA (2026-10-27 + consejos de @gonzalo_lopezg, 2026-11-08).**
   - Subtítulos estilo TikTok clásico: 2–3 palabras, letra limpia, sin animaciones exageradas ni píldoras/cajas de
     colores. Nada de titulares grandes, párrafos ni listas: lo que se cuenta se **dibuja**. Rótulos de 1–2 palabras;
     una cifra grande solo cuando el dato lo pide.
   - Sin emojis ni iconos decorativos: imágenes (reales o generadas) en su lugar.
   - Pop-ups sobrios con aspecto nativo (notificaciones, ventanas reales), no efectos de plantilla.
   - En tomas en bruto de Adnan, quitar frases que se van del tema.
   - Clips en bruto: se pueden coger del conector de Google Drive. Inspiración viral: skill `ia-trends-research`.

5. **AUDIO: PRIMERO EL AUDIO LIMPIO, LUEGO LA TRANSCRIPCIÓN, DESPUÉS LOS SUBTÍTULOS (2026-10-27).** Escenas y
   subtítulos se anclan SIEMPRE a la transcripción palabra a palabra (faster-whisper local) del audio ya recortado. Nunca a los
   tiempos del guion ni a `align.py`: Adnan improvisa y todo se descuadra.

6. **AUDIO APROBADO ANTES DE RENDERIZAR (2026-10-27).** Cada audio generado o editado se le manda (.m4a) y se espera su
   OK. Excepción solo si él dice en ese reel "no me preguntes" / "hazlo de una".

7. **RECORTES DE VOZ QUE SUENEN BIEN (2026-11-08 / 2026-11-09, se enfadó dos veces).**
   - Quitar respiraciones (son más fuertes que el silencio: un umbral simple las deja) y acortar solo las pausas largas
     de verdad a un silencio limpio de 0,2–0,3 s.
   - **Nunca cortar por los huecos entre palabras de Whisper** (se come sílabas).
   - **Nunca cortar el final**: la última frase se deja entera, con su cola.
   Comandos en "Voz".

8. **VOZ TTS SIN TRABAS** (solo si hay TTS): `tools/check_voz.py` antes de montar (ver "Voz > TTS legacy").

9. **CAMBIO DE TEXTO = CAMBIO EN EL .md.** Cualquier cambio del guion se escribe en el momento en `guiones/<tema>.md`
   (es desde donde graba). (2026-10-27)

10. **IMÁGENES BONITAS (2026-10-30, actualizada 2026-12-13).** Marca, empresa o producto = su logo real en **PNG de
    calidad con fondo transparente** (nunca JPG con fondo blanco, pixelado o con marca de agua). Imágenes reales o
    generadas, combinadas con motion (muelle, flotar, girar, apilar, brillo), sin tapar la animación ni a la mascota.
    Si Adnan pide fotos concretas de internet, salen esas; nunca cambiarlas por otra cosa sin decírselo. Si una
    descarga o generación falla, avisar en el momento. **Sin licencias ni créditos de imágenes en el vídeo ni en la
    descripción.**

11. **MÚSICA:** ver Reglas vigentes 8 (solo la que él dé o apruebe; nunca la de `sfx/musica/` ni la de mezclas antiguas).

11b. **SONIDOS VARIADOS, NUNCA LOS MISMOS (2026-11-08).** Efectos siempre del banco `sfx/lib/` con `tools/sfx_banco.py`
    (plantilla `tools/mix_plantilla.py`). Ver "Efectos de sonido".

12. **NADA SE SOLAPA (2026-11-08).** Subtítulos, ventanas, imágenes, rótulos, mascota y modelos 3D tienen cada uno su
    zona. Antes de entregar: stills de cada escena y de cada transición (≥1 cada 0,5 s en los cambios), revisados uno a
    uno. Si dos cosas coinciden, la que entra espera o cambia de zona. Se comprueba en el mosaico y en el render final.

13. **NUNCA FONDO NEGRO PLANO (2026-10-27; matizado 2026-12-13 por el estilo speedy).** Fondo oscuro casi negro vale, pero siempre con viñeta, grano o brillos que den profundidad.

14. **DATOS CORRECTOS.** Fuentes recientes y fiables; nada de cifras inventadas ni exageraciones (las referencias
    suelen exagerar: comprobar).

15. **NOMBRES CLAROS (2026-10-30):** `AAAA-MM-DD_<tema>_<qué-es>.<ext>`, nunca `video.mp4` o `descripcion.md` a secas.

16. **DESCRIPCIÓN Y TAGS PEGADOS EN EL CHAT (2026-11-09).** En cada entrega, la descripción de Instagram (con hashtags)
    y los tags de YouTube van como texto en el mensaje, en bloque de código. El vídeo y la miniatura van SOLO a Drive (nunca al Mac, 2026-12-03).

17. **OTTO PARA TODO LO DE INSTAGRAM (2026-11-17, Adnan: "es el mejor agente de instagram").** Cualquier reel, post o
    enlace de Instagram se abre con Otto antes que con nada más: skill `watch` (`/watch <url>`, o
    `python3 <skill>/scripts/watch.py "<url>" --engine local --detail efficient --out-dir <dir>`), que baja el vídeo,
    saca fotogramas y la descripción (`download/**/*.info.json`). Si Otto falla, entonces vidIQ/Playwright.

---

## 🎬 Estructura de guion (2026-10-30)

Referencia: `tools/guion-viral/estructura_guion.png`. La idea: **abrir una pregunta en el segundo 0 y no responderla
hasta el final**, retrasándola dos veces con un re-gancho en el centro.

| Bloque | Reel de 30 s | Reel de 45–60 s | Qué hace |
|---|---|---|---|
| **1. Gancho** | 0–4 s | 0–5 s | Una frase (6–12 palabras) que abre la pregunta: dato chocante, creencia que se rompe, "tu móvil hace X". Sin saludo ni contexto. |
| **2. Pregunta / Retraso #1** | 4–11 s | 5–20 s | Se plantea la pregunta y se retrasa: contexto mínimo, una pista, lo que la gente cree (y está mal). |
| **3. Re-gancho** | 11–17 s | 20–30 s | Giro: cifra nueva, "pero aquí viene lo raro", algo que sube la apuesta. Aquí se va más gente: tiene que ser fuerte. |
| **4. Pregunta / Retraso #2** | 17–24 s | 30–45 s | Segunda pregunta más concreta ("¿y cómo lo hace?"); un paso del mecanismo, una comparación. |
| **5. Respuesta** | 24–30 s | 45–60 s | Se resuelve claro y dibujable + consecuencia práctica + pregunta para comentar o "mándaselo a…" + "Sígueme en noticias de punto IA". |

- `guiones/<tema>.md` marca los 5 bloques (`## 1. Gancho`…) con su duración, 3 ganchos alternativos y las fuentes.
- La respuesta nunca antes del bloque 5. Si un dato la delata, va al final.
- Reel de referencia = solo fuente de la noticia: guion 100 % original dentro de esta estructura (y comprobar sus datos).
- Montaje: cada bloque con su cambio visual fuerte (transición + SFX); el re-gancho con sacudida o golpe.
- Longitud: 30 s ≈ 75–85 palabras; 45–60 s ≈ 120–160. Frases cortas (4–12 palabras), una idea y dibujable cada una.
- Si la skill `guion-viral` no está, aplicar a mano su checklist (`tools/guion-viral/SKILL.md`) y decírselo a Adnan.

---

## Modus operandi (siempre en este orden)

1. Leer este CLAUDE.md.
2. Investigar el tema (fuentes recientes y fiables).
3. Guion → `guiones/<tema>.md` → mandárselo a Adnan.
4. Voz: grabación de Adnan, o TTS si la pide → limpiar (regla 7) → **mandar para aprobar** (regla 6).
5. Transcribir con Whisper local → `from_transcript.py` → `envelope.py`.
6. SFX del banco + mezcla `tools/mix_<tema>.py` desde `tools/mix_plantilla.py`.
7. Montar en Remotion anclado a las palabras → mosaico de revisión (solapes, regla 12) → render final.
   Si el reel lleva paso final en Edits, ver "Edits".
8. Entregar (ver "Entrega").

---

## Voz

- **Graba Adnan** (`.m4a`/`.mov`, al chat o a `/mnt/project-files/`). Estándar de oro (2026-11-25, "AUDIO PERFECTO, MÁS
  ASÍ"): 64 s en bruto → 48 s, respiraciones y huecos fuera, ninguna pausa > 0,18 s, 1,08×, transcripción comparada
  antes/después (no falta ni una palabra), final intacto.
- **Limpieza (regla 7):**
  - A WAV: `ffmpeg -i voz.m4a -af adeclip -ar 44100 -ac 1 voice_src/<tema>_raw.wav`
  - `THRESH=-32 CLEANGAP=1 python3 tools/tighten.py voice_src/<tema>_raw.wav public/voice/<tema>.wav 1.08 0.3 0.2`
    (respiraciones ≈ -45…-30 dBFS de 0,15–0,8 s entre frases → silencio limpio con fundidos cortos; márgenes de voz
    60–80 ms), luego `pausas.py fix --keep 0.18` (alarma B). Acelerar como mucho 1,1×. Hacerlo **antes** de transcribir.
  - Escuchar el final antes de mandar: que no falte la última palabra.
- Mandar `AAAA-MM-DD_<tema>_audio-para-aprobar.m4a` y **esperar el OK** (regla 6).
- **Nunca Scribe para transcribir** (~1.000 créditos): siempre Whisper local.

### TTS legacy (solo si Adnan lo pide expresamente; también la cuenta hermana snacksde.ia, que va siempre con TTS)
- ElevenLabs (plan Creator), `eleven_multilingual_v2`. Narrador **Emilio** (`ZCh4e9eZSUf41K4cmCEL`; ajustes cañeros:
  stability 0.3, similarity 0.8, style 0.5, speaker boost, speed 1.08 vía `creative_add_flow_node` +
  `creative_run_flow_nodes`). Segunda voz calmada: "Nico - History & Documentary" (`FXn3GKRRt9FCEyTbrkaL`). Reparto
  cómico: Gabriel Blanco (`RwzBDEn5f6FIgpAjH9YN`), Inés González, Johnny The Rogue, eleven_v3 línea a línea.
  Nunca Juanjo, nunca voces graves tipo Batman, nunca el clon instantáneo "Adnan Voz".
- Antes de generar: `python3 -I tools/voz/pronunciar.py tts <texto.txt> -o voice_src/<tema>/tts.txt --map
  voice_src/<tema>/map.json` (todo término inglés en inglés; siglas en inglés pegadas con tilde; CEO = "si-i-óu"; PC,
  USB, PDF, GPS, NSA, GTA, DNI… en español; IA → "i a"; diccionario `tools/voz/pronunciacion.json`). Tras transcribir,
  `pronunciar.py restaurar …` para la grafía real de los subtítulos.
- Natural: cada frase en su toma, sin acelerar, tomas unidas SOLO con `tools/voz/unir_tomas.py`; `pausas.py check`.
- `python3 -I tools/check_voz.py <audio> <texto.txt> <modelo-whisper-medium>`: palabra trabada = regenerar solo esa
  frase y empalmarla en un silencio. Ojo con los primeros 5 s.

## Transcripción y sincronía

- Whisper local = **faster-whisper** (no el `openai-whisper` original): `pip install faster-whisper`; modelo `small` de
  HuggingFace (`Systran/faster-whisper-small`), CPU int8, beam 5, `word_timestamps=True`.
  Prueba 2026-11-21 con 3 audios reales (40-80 s) contra openai-whisper small: mismas palabras (99-100 %), inicio de
  palabra igual en la mediana y 97-99 % a menos de 0,1 s, y 2,6-3x más rápido. No volver al Whisper original.
  Pasarle un array de numpy (la versión de `av` instalada falla al abrir archivos).
  `python3 -I tools/transcribe_local.py <modelo> public/voice/<tema>.wav voice_src/<tema>.words.json`
  Si HuggingFace da 429/falla (pasa a menudo por la IP compartida): modelo en npm
  `@skillninja/shortmovie-telop-model-p0..p3` (`npm pack` y juntar `model.bin.part0..3`). Medium para `check_voz`:
  `snapshot_download('Systran/faster-whisper-medium')`.
  Corregir "aía"→IA y unir palabras partidas.
- `python3 tools/from_transcript.py voice_src/<tema>.words.json public/voice/<tema>.wav src/<tema>.timing.json`
- Boca de la mascota: `python3 tools/envelope.py public/voice/<tema>.wav src/<tema>.env.json`
- Copiar lo que dice de verdad al guion (sección "Versión grabada").
- Anclar a palabras: `A("palabra", n)` = n-ésima vez que se dice (admite `A("quince|15")`); nunca segundos a mano.
  Ojo: cuenta todas las apariciones, comprobar el índice.
- Montar antes de tener voz: `python3 tools/placeholder_timing.py guiones/<tema>.md src/<tema>.timing.json`
  (provisional, se sustituye en cuanto llega la voz).

## Efectos de sonido

- **Banco obligatorio** `sfx/lib/<categoría>/` (~690 efectos CC0 de OpenGameArt + variantes sintéticas `_sNN`):
  whoosh, pop, tap, ding, impact, boom, stamp, riser, glitch, typing, success, error, swipe, camera, cash, laser,
  alarm. Catálogo `sfx/lib/catalogo.json`. CC0 = sin créditos.
- **Clics REALES (2026-12-01, Adnan):** cada clic en pantalla (cursor que pulsa, botón, tecla, toggle) lleva su sonido de
  `click` (186 clics grabados de ratones, teclados y pulsadores: pulsar + soltar) o `toggle` (140 interruptores,
  cerrojos, synth on/off). Fuente: buttons.joshwcomeau.com (repo github.com/joshwcomeau/button-sounds, licencia MIT,
  uso libre también en vídeo; sin créditos en el vídeo, el aviso MIT queda en `sfx/lib/click/LICENSE`). Bajos pero
  audibles: `cue(t, "click", 0.08)` con voz (0.06–0.1), ~0.2 sin voz. Encajar el clic en el fotograma en que el
  cursor pulsa, no antes. Mismo aparato en todo el reel: `cue(t, "click/hi75-soft", 0.08)` rota sus muestras
  (nombres = aparato_NN; buenos para ratón: asus-mouse, rival-3, mx-master-3, ergo-mx; teclado: hi75-*, halo-*).
  Reimportar: `python3 sfx/import_button_sounds.py <carpeta con los .wav de package/audio del repo>`.
- Uso: copiar `tools/mix_plantilla.py` (cambiar `TEMA`; **nunca** partir de una mezcla antigua, usan los 18 sonidos de
  siempre). `banco = Banco(TEMA)`; `cue(t, "whoosh", 0.09)` da otra variante cada vez, priorizando las menos usadas;
  `banco.get("whoosh/whoosh_017")` para uno concreto; al final **`banco.guardar()`** (apunta en `sfx/lib/usados.json`).
  No leer `public/sfx/*.wav` a mano para las entradas.
- `sfx/make_sfx.py` → `public/sfx/` solo para lo que el banco no tiene (colchón `pad`, motores, latidos).
- Ampliar: `python3 sfx/make_sfx_variantes.py` (otra semilla) o packs CC0 de opengameart.org (`sfx/build_lib.py`).
  Desde la nube Freesound/Openverse/kenney.nl dan 403 al descargar. Solo CC0.
- **Música:** solo la que Adnan dé o apruebe (Reglas vigentes 8), muy baja (~17 dB bajo la voz). Nunca la de
  `sfx/musica/` ni la copiada de mezclas antiguas.
- **Volumen:** con voz, `cue()` ~0.08–0.2 y pad ~0.03 (la voz manda; si se queja, bajar más). Sin voz (él pone
  música en Instagram): un efecto en cada entrada (whoosh, pop, tap/ding, impact en el CTA, click en cada clic), sin pad, a ~0.2–0.35.
- Mezcla → voz + SFX + pad, limitador suave, loudnorm -14 LUFS, pico ≤ -1,5 dB, sin distorsión → `public/mix/<tema>.wav`.
  Remotion solo reproduce esa pista (si falta, el render falla con `EPIPE`).

## Montaje y render

- **9:16, 1080×1920, 30 fps**, H.264 + AAC. Zonas libres de la interfaz de Instagram: arriba ~250 px, abajo ~400 px.
  Marca "noticiasde.ia" visible. Ritmo de speedy (Reglas vigentes 1, 2026-12-13): algo cambia cada 1–2,5 s dentro de la escena; transiciones por morph.
- Tipografía base Inter 800/900 + JetBrains Mono, Montserrat 800/900 en 2D/miniaturas; acento turquesa `#14D3D6`.
  Iconos SVG propios: el Chrome headless no tiene emojis.
- Revisión: render v1 → mosaico `ffmpeg -i out/v1.mp4 -vf "fps=2,scale=180:320,tile=16x4" rev_%02d.png` → solapes,
  objetos invisibles, sincronía, mascota explicando → corregir → final. Stills sueltos: `npx remotion bundle src/index.ts
  --out-dir=/root/bundle` una vez y `remotion still /root/bundle …` en paralelo.
- **Render final** (siempre PNG; el JPEG por defecto mete bloques y bandas):
  - **2D / DOM:** `npx remotion render src/index.ts <Composicion> out/<tema>_final.mp4 --concurrency=4 --crf=16 --image-format=png --x264-preset=slow --gl=angle`
    (con el swangle por defecto salen cajas negras en glows/blur y va ~4× más lento).
  - **3D (three.js):** el mismo comando **sin `--gl=angle`** (falla "Error creating WebGL context"); usa el swangle de
    `remotion.config.ts`. ~1–2 fps a 4 núcleos.
- Gotcha React: un componente que hace `return null` antes de llamar a un hook rompe el render (error #300) a mitad.

## Edits (app de Instagram) — paso final de los reels con voz de Adnan (2026-11-08)

Instagram premia lo editado en Edits. Flujo: Remotion solo hace la animación → voz, subtítulos, SFX, música y export en
Edits, desde el MCP local "metapilot-native" (`http://127.0.0.1:19501/mcp`) en su Mac. Necesita una sesión de Remote
Control en el Mac con Edits abierto; el token está en sus mensajes (no guardarlo). Proyecto Remotion de la serie
Gotham/superhéroes: vive en el Mac (`2026-11-08_clases-java-batman/proyecto/`).
- Música del catálogo de Edits a ~-24 dB bajo la voz. **Edits quita la música de catálogo al exportar vídeos >60 s**:
  solo se conserva publicando directo desde Edits (primero exportar a mano dentro de Edits; luego aparece "Compartir en
  Instagram"). Avisarle siempre.
- Reels con voz TTS: hasta ahora se montan enteros en Remotion (subtítulos incluidos), sin paso por Edits.

## Entrega

Con cada vídeo: **MP4**, **descripción de Instagram** con hashtags + sección aparte `## Tags de YouTube` (una línea,
separada por comas, sin `#` ni comillas, ~15–25 tags, nunca dentro de la descripción; fuente
`guiones/<tema>_descripcion.md`) y **miniatura** 1080×1920 PNG. Descripción y tags también pegados en el chat (regla 16).
Si el reel es recreación de otro creador y Adnan lo pide, se le cita en la descripción.

- **SOLO EN GOOGLE DRIVE (Adnan, 2026-12-03), SOLO MÁXIMA CALIDAD (2026-12-04).** Carpeta `VIDEOS`
  (https://drive.google.com/drive/folders/1uf_coIsGcan69q3xS3G0JGB8EEZcoqcw), subcarpeta `AAAA-MM-DD_<tema>/` con
  `_video-calidad-maxima.mp4` (el render final, sin recomprimir), `_miniatura.png` y `_descripcion.md`. **Nunca copiar
  vídeos al Mac.** Nada de previews, versiones de 22 MB ni duplicados en Drive.
- **Cómo llega a Drive:** el conector de Drive desde la nube solo sube ~3 MB por llamada (vale para miniatura y .md, no
  para vídeos). Para el vídeo, con el Mac conectado (carpeta `/Users/adnanboukhzar/Library/CloudStorage`):
  `device_commit_files` en partes de ≤22 MB a `~/Library/CloudStorage/.tmp_sync/` (fuera de la cuenta de Drive, no se
  sincroniza), unir con `cat` en `device_bash` hacia `.../GoogleDrive-<cuenta>/My Drive/VIDEOS/AAAA-MM-DD_<tema>/`,
  comprobar que decodifica (ffmpeg) y el md5 de la cola/del `mdat` (`tools/mdat_md5.py`: la carpeta de proyecto
  reescribe la cabecera C2PA de los mp4), y borrar las partes con Desktop Commander (`rm` en `device_bash` está
  bloqueado). Si el Mac no está conectado: adjuntar el vídeo en el hilo y decir claramente que NO está en Drive todavía.
- **Proyecto:** `/mnt/project-files/entregas/AAAA-MM-DD_<tema>/` con los nombres buenos, y adjuntar. Cuando ya esté en
  Drive, se pueden borrar de aquí los vídeos (la nube se llena).
- Nombres: `_video.mp4`, `_video-calidad-maxima.mp4`, `_miniatura.png`, `_descripcion.md`, `_guion.md`,
  `_audio-para-aprobar.m4a`, `_fotogramas.png`.
- Decir qué imágenes se usaron y de dónde (en el mensaje, no en el vídeo).

## Miniatura / portada (SIN su cara desde 2026-12-10)

Siempre 1080×1920 (+ 1280×720 si va a YouTube), sea cual sea el estilo del vídeo. **Nunca la cara de Adnan** ("deja de
usar mi cara en las portadas pls", anula la regla del 2026-12-08). Del reel DgklN2Cy71l sigue valiendo la receta sin
cara: 1 visual protagonista (objeto con flecha / split 2027-2035 / gráfica numerada / niveles) + 1–3 palabras con UNA
en caja. Plantilla `tools/portada/` (`node render.js ejemplos/<x>.json <salida>`, quitar la capa de la cara); kit
`src/kit/thumb.ts`, ejemplo `src/ps5/Thumb.tsx` (`PS5ColorThumb`).
- Fondo degradado morado → ámbar (`thumbBg` con `PAL.dusk`; `PAL.alerta` rojo para hackeos/peligro, `PAL.ia`
  azul-turquesa para ciencia) + ciudad desenfocada con ventanas cálidas. Nunca negro con rejilla.
- Rayos de cómic (`burst`) y destellos (`sparkle`) desde el protagonista.
- Objeto protagonista grande y con volumen (real, generado o 3D) en y≈850–1480; dos objetos con `curvyArrow` si es
  "A pasa a B".
- Mascota grande (s≈0.4–0.45, `thumbMascot`), boca abierta, gesto exagerado.
- Titular pegatina (`headline`) de 2–4 palabras, y≈330–820: Montserrat 900 mayúsculas, contorno grueso, sombra sólida;
  línea 1 crema, línea 2 más grande turquesa (IA) o roja (peligro). Marca abajo (`thumbFinish`). Prohibido titular
  blanco plano y objetos pequeños y planos.

## Mascota del canal

Nudo turquesa de seis bucles con cara, guantes blancos, piernas finas y zapatos crema, **máscara de murciélago**
(desde 2026-11-02: capucha `#1E2430` hasta debajo de los ojos, orejas puntiagudas, lentes blancas, boca sonriente al
aire) y **capa de vigilante** (desde 2026-11-07: índigo con forro turquesa y borde festoneado). Nada de Batman/DC: ni
nombre, ni logo. Emblema propio (nudo con alas): `Emblem`, `SkySignal` en `src/vigilante/VigilanteReel.tsx`.
- **2D:** `src/kit/mascota.ts` → `mascot()` con gestos `GEST` (idle, wave, point, explain, cheer, shrug); capa por
  defecto (`capa: false` la quita, `viento` 0–1.5). Funciona en Canvas y en un `<canvas>` dentro de escenas DOM.
- **3D:** `src/kit/mascota3d.tsx` → `<Mascota3D width height gesto boca giro escudo entrada />` (idle, wave, point,
  thumbs, stop, cheer, shield, explain; `mascara={false}` = versión antigua). **Todavía sin capa.**
- **Archivos** `public/mascota/`: `mascota_transparente.svg/.png` (1600×1600) en vídeos; `mascota.svg/.png` (fondo
  pastel) para perfil. **Todavía sin capa.** SVG (viewBox 1200×1200) con grupos: `extremidades`, `zapatos`, `nudo-azul`
  (`contorno-nudo` + `cintas-azules`), `orejas`, `rostro` (`mascara`, `lentes`, `boca`), `manos`.
  Colores: contorno `#18222F`, turquesas `#14D3D6 #0BC5CE #35E5E4 #10CCD1 #26DADD #09B8CA`, crema `#FFF9E6`, boca `#4B2026`.
  Copias antiguas: `backups/mascota_original_2026-11-02/`, `backups/mascota_sin_capa_2026-11-07/`.
- Animar por partes (brazos, boca con la amplitud de la voz, rebote, giro del nudo). **Nunca deformarla, estirarla ni
  cambiarle colores o proporciones.**
- **NUNCA PIXELAR LA MASCOTA (Adnan, 2026-11-27: "si digo que quiero un vídeo pixelado, no me pixeles mi personaje, que se ve fatal").**
  En los vídeos de estilo pixel art el mundo, los objetos y los fondos van en píxeles, pero la mascota se dibuja SIEMPRE
  con `mascot()` a resolución completa, nítida y por encima del lienzo pixelado (nada de dibujarla pequeña y escalarla,
  ni umbralizar el alfa, ni versión "pixel"). Ejemplo de lo que NO hacer: `pixMascot` en `src/mods/ModsReel.tsx`.
- **Final "Sígueme":** móvil con el perfil de Instagram y botón SEGUIR; el avatar es la mascota sobre fondo pastel
  (nunca un círculo con "IA"). `FollowPhone` en `src/kit/motion.tsx`.

## Kits y estilos (herramientas, no estilos por defecto: el defecto es la regla 0, estilo speedy)

- **Firewall** (estilo base del 2026-11-07 al 2026-12-13): `src/firewall/` (`Win`, `Pop`, mapa, `SideMascot`). Ahora solo kit.

- **Motion graphics** `src/kit/motion.tsx`: DOM/React con `spring()`. `In`, `Pill`, `Window`, `Burst`, `Waves`,
  subtítulos, `FollowPhone`, `MotionReel` (escenas + transiciones), `makeA(words)`.
- **2D dibujado (Canvas)** `src/kit/` (`core.ts`, `chars.ts`, `props.ts`, `CanvasReel.tsx`, `timing.ts`): figuras de
  palo con luz cálida de borde, atardecer morado con ventanas ámbar, desenfoque por capas (`layer(ctx, blur, …)`).
- **2D pixel "Gotham"** (serie de superhéroes: clases Java, stack/heap, ALU, pentest): `src/alu/`, `src/pentest/` y el
  proyecto del Mac.
- **Face-cam** (`src/skillspector/`): Adnan graba en vertical (HEVC .mov) con pausas de 2 s en los cortes. Transcribir
  el original, sacar los tramos con voz (unir huecos ≤ 0,35 s, margen 0,08/0,1 s), cortar vídeo+audio con ffmpeg y
  acelerar a 1,1×; recolocar tiempos con esos cortes (no retranscribir). Zoom alterno 1,02/1,14 en cada corte,
  subtítulos en y≈1480, paneles en y≈1110–1460 para no tapar la cara, mascota a un lado. Clip horizontal y espejado:
  hflip + crop.
- **3D** (three.js en Remotion): `three@0.169.0`, `@react-three/fiber@8.17.10`, `@remotion/three@4.0.538`;
  `remotion.config.ts` con `Config.setChromiumOpenGlRenderer("swangle")`.
  - GLB de Adnan por defecto en `public/modelos3d/`: `phone-fijo.glb`, `iphone18promax.glb` (recolorear con
    `COLOUR_Cherry_*`; pantalla del modelo normalizado a 3.3 en z≥0.15), `cara-hombre.glb`. Cargar con
    `src/fijo/glb.tsx` (`useGLB` **fuera** del `<ThreeCanvas>` y montar el lienzo cuando ya cargaron; si no, salen en
    blanco). Centrar y escalar con `Box3`.
  - Ejemplo completo: `src/ventana/VentanaReel.tsx` (un `<ThreeCanvas>`, cámara por keyframes `CamRig`, texturas de
    texto con `CanvasTexture`, imágenes reales con `useTex`, mascota 2D encima). Keyframes `kf()` y acceso a nodos:
    `src/nvidia/glbx.tsx`. Capas/plegado: `src/iphoneduo/layers3d.tsx`; pila CSS barata: `Stack3D` en `src/llm/`.
  - Modelos negros: env map `RoomEnvironment` + luces de borde de color. Velocidad: hornear fondo en PNG y grano en 8 PNG.
  - **Sketchfab** (token en la memoria del proyecto): `GET https://api.sketchfab.com/v3/search?type=models&downloadable=true&q=...`
    y `GET /v3/models/<uid>/download` (campo `glb.url`), cabecera `Authorization: Token <token>`. Ya bajados:
    `public/modelos3d/ventana/` (cerebro, servidor, libros, lupa, monedas, birrete, post-it; **la GPU sale rota**) y
    `public/modelos3d/nvidia/` (RTX 5090 con `Fan1/Fan2` girando en Y local, Steam Deck, Tux, caja fuerte, candado,
    RTX 3080, PC gamer). Gratis también: Poly Pizza, Kenney, Quaternius, Poly Haven, NASA 3D.
  - **SCULTA (instalado 2026-12-13, Adnan: "instala wrong-nebula/sculta para el 3D de blender")**: motor 3D por código
    sin GPU (github.com/wrong-nebula/sculta, npm `sculta-3d`, devDependency del proyecto). Para piezas a medida que no
    están en Sketchfab (servidores, chips, carcasas, engranajes, logos/texto 3D, booleanas): se escribe en
    Sculta-Pipe, sale un `.glb` y se anima en Remotion como cualquier GLB. Chuleta `npx sculta spec`;
    `npx sculta eval --strict --scene --out public/modelos3d/<tema>/<pieza>.glb --render /tmp/<pieza>.png < pieza.sculta`
    (SIEMPRE `--scene` con varias piezas; mirar el PNG de 4 vistas antes de usarlo). Guía, ejemplo y skill oficial en
    `tools/sculta/`. No hace personajes orgánicos, rigging ni animación (eso: Remotion, Blender o Higgsfield
    `generate_3d` desde una imagen).
  - **Blender** (en su Mac, vía Remote Control): Sculta exporta `.blend` con
    `BLENDER_BIN=/Applications/Blender.app/Contents/MacOS/Blender npx -y sculta-3d eval --scene --out x.blend < x.sculta`;
    MCP `claude mcp add sculta -- npx -y -p sculta-3d sculta-mcp` (pedirle permiso antes de tocar su configuración).
    Skill `finn-x-blender-mcp` para animaciones 4K con Blender MCP.

### Piezas reutilizables
- `src/firewall/`: ver regla 0. `src/rust/RustReel.tsx`: ventanas de acero con remaches, brasas, engranajes.
- `src/airpods/AirpodsReel.tsx`: `Air`, `EarCanal`, `Earbud`, `PlaneWindow`, `WaveLine`, hoja "Enviar" de Instagram
  para el CTA "mándaselo a…".
- `src/busca/BuscaReel.tsx`: `GlassBox`/`Brain`, `Note`, `AppFrame` + `Gear`, `Sheet`, `Bubble`, `Photo`.
- `src/llm/LLMReel.tsx`: barra de pasos con iconos, `Stack3D`. `src/influencers/scenes.ts`: `photo()` para capturas en
  móviles 2D. `src/zurich/ZurichReel.tsx`: pestañas y tarjetas blancas.

## Material visual (real o generado, Reglas vigentes 6)

- Red completa (entorno "VIDEOMAKER"). Wikimedia Commons → `public/refs/` (limita con 429: pocas búsquedas, URLs de
  miniatura de la API a 960/1280 px, 2–3 s entre descargas, o `en.wikipedia.org/api/rest_v1/page/summary/<página>`).
  Logos: simple-icons por jsdelivr (`cdn.jsdelivr.net/npm/simple-icons@13.21.0`), webs oficiales,
  raw.githubusercontent. Capturas de webs reales: Playwright (enteras, nunca recortadas). Apuntar el origen en el
  guion, nunca en el vídeo.
- Generado: imágenes/ilustraciones/clips con Higgsfield, vidIQ o ElevenLabs; 3D con Sculta o Higgsfield `generate_3d`.
  Mismo "mundo" visual en todo el reel; nada generado que finja ser una captura o foto real de un hecho.
- **Capturas que manda Adnan van dentro del vídeo** (en móviles o tarjetas), no solo de referencia.
- **Recrear un reel de referencia: SIEMPRE con OTTO primero (regla 17).** Luego mosaicos de fotogramas, comprobar datos,
  reescribir en la estructura de engagement.

## Proyecto

- Remotion **4.0.538**, React 18, TypeScript, `@fontsource/montserrat`, `inter`, `jetbrains-mono` (y `fraunces`).
  Entrada `src/index.ts` → `src/Root.tsx`; cada vídeo = composición en `src/<tema>/` (+ `<Tema>Thumb`).
- `remotion.config.ts` apunta al Chrome headless preinstalado del contenedor.
- Copia persistente (sin `node_modules`): `/mnt/project-files/noticiasde-ia/`. En un contenedor nuevo: copiar a
  `~/noticiasde-ia` y `npm install`. Al terminar, volver a copiar lo cambiado (código, guiones, tools, mix).
- Publicación: vidIQ (YouTube @noticiasde_ia, TikTok, IG con Trial Reels), ver "Reglas vigentes 4" y el manual (12-publicacion.md).

## Formatos especiales

- **ESTILO SPEEDY** (2026-12-13, estilo base): `formatos/estilo-speedy.md`.
- **FORMATO NEMOTRON** (2026-11-28, "a la gente le ha ENCANTADO"): herramienta/modelo GRATIS de una marca conocida que
  puedes usar hoy. 30–40 s, ~3,5 palabras/s, gancho objeto físico + marca + regalo (≤ 3 s), re-gancho con giro
  ("por dentro no es NVIDIA, es Gemma de Google"), cifras con imagen, respuesta = tutorial de 3 pasos. Capturas
  reales o imágenes generadas (zoom/resaltado solo donde aporte), ritmo de speedy (2026-12-13), fondo de color por bloque. Receta completa medida:
  `formatos/formato-nemotron.md`; código base `src/nemotron/`. **Primera opción para noticias de herramientas.**
- **"¿Cómo narices funciona esto?"** (2026-10-30): Adnan a cámara en una toma (refs DcUSNYlAACU, Da6R0B0gMdK). Todo en
  `formatos/como-narices-funciona.md`; episodio 1 `guiones/modo-incognito.md`. Pocos cortes, subtítulos pequeños,
  cabecera de serie que se escribe sola, recortes que no tapan la cara, mascota pequeña en una esquina, cierre con
  pregunta + móvil "Seguir".
- **HISTORIA** (2026-11-06): 2ª persona ("Imagine you wake up…"), en inglés, **sin mascota**, escenas ilustradas en
  movimiento. Ejemplo `src/bitcoin2009/`. **Siempre misteriosos:** no decir el tema al principio ni en un título fijo;
  empezar en una escena cotidiana y revelarlo tarde (ref DfXBfe1O2Kt). La estructura de engagement sigue aplicando
  ("¿qué va a pasar?"). La miniatura tampoco destripa el final.
- **ALGORITMO CON ANIMALES** (2026-11-08): sin voz, ~25 s, un plano 3D con animales numerados que se ordenan saltando
  mientras el código se ilumina abajo (ref DeDIsGtEhOK). Ejemplos `src/bubble/` (Bubble Sort, capibaras) y Quick Sort.
  Detalle: `formatos/algoritmo-animales.md`.
