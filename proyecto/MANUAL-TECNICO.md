# noticiasde.ia: cómo hacemos los vídeos

Canal de Instagram de noticias de IA y tecnología, en español. Objetivo: vídeos virales para crecer la cuenta.
**Lee este archivo entero antes de generar nada.** Optimizado el 2026-11-11 (versión anterior:
`backups/CLAUDE_2026-11-11_antes-de-optimizar.md`). Si una regla nueva choca con otra, **manda la más reciente** y se
corrige aquí en el momento.

---

## ✅ REGLAS VIGENTES A 2026-12-07 (mandan sobre CUALQUIER cosa más antigua de este archivo)

1. **RITMO TRANQUILO (Adnan, 2026-12-07).** Nada de vídeos súper rápidos: cada elemento en pantalla se queda el tiempo
   suficiente para **leerlo**. Ritmo calmado por defecto, como el reel del Flipper One ("buen ritmo"). Rápido solo si
   él lo pide. Anula el "cambio cada 1,5–2 s / nada quieto más de 2 s" que aparece más abajo: el movimiento suave
   (cámara que respira, mascota) sigue, pero los cambios de pantalla y de texto van al ritmo de la lectura.
2. **Guiones por Claude Haiku 5.5** (`claude-haiku-5-5`, subagente con model "haiku", 2026-12-04) siguiendo
   `guion-viral` + pase humanize; el resto del trabajo sigue en el hilo. **Nunca "y es gratis"** ni variantes
   (2026-12-05). **Nunca "aquí viene lo bestia" / "lo más curioso"** (2026-12-03). Reel de referencia que pase Adnan =
   solo fuente de la noticia: guion 100 % original (estructura, frases y gancho propios).
3. **Entrega SOLO en Google Drive** (carpeta VIDEOS, `AAAA-MM-DD_slug/` con vídeo, miniatura y descripción), **NUNCA en
   el Mac** (2026-12-03), y **solo el render a máxima calidad** (2026-12-04): nada de previews, versiones comprimidas ni
   duplicados. La sección "Entrega" de abajo ya está corregida.
4. Su voz siempre (2026-12-02); ciberseguridad = estilo Gotham hacker; publicar = IG Trial con graduación automática,
   confirmando antes qué se publica.
5. En capturas reales, **pixelar siempre códigos, tokens y correos** (2026-12-06).

Manual de criterio completo (reglas, formatos, cómo usarlo desde otro Claude): repo `github.com/adnanbkz/ai-video-maker`.

---

## 🔥 ALARMA DE RENDIMIENTO (Adnan, 2026-11-22): "los últimos vídeos han performeado fatal, no enganchan NADA"

Tres causas que dijo él. Estas reglas mandan sobre cualquier otra más antigua de voz, pausas o ritmo:

**A. PRONUNCIACIÓN: la voz no puede decir mal ni un término en inglés o una sigla.**
- **TODO TÉRMINO EN INGLÉS SE DICE EN INGLÉS (Adnan, 2026-11-22: "lo quiero así con cualquier término en inglés").**
  Palabras y marcas inglesas tal cual, que la voz las diga como alguien que sabe inglés (GitHub, deploy, prompt, pull
  request, Nvidia), nunca españolizadas ("guit jab", "diplói" quedan prohibidas). Siglas = nombres de letra en inglés
  pegados con tilde en la última: MD → "emdí", API → "eipiái", MCP → "emsipí", GPU → "yipiú", GPT → "yipití".
  **Excepción: siglas que en España se dicen en español de toda la vida (Adnan, 2026-11-23: "dices PISI en lugar de
  PECE, pisi no es ni inglés")**: PC = "pecé", CD = "cedé", DVD = "deuvedé", USB = "uesebé", PDF = "pedeéfe", GPS, SMS,
  5G = "cinco gé", FBI = "efebeí", CIA, NASA, ONU, OTAN, DNI, ONG… Lista en `siglas_espanolas` del diccionario; ante una
  sigla nueva, preguntarse cómo la dice un español de la calle antes de dejar que se deletree en inglés.
  Cuando dos letras se juntan por vocal se separan con guion o se funden: CEO = "si-i-óu" (Adnan oyó "CIO" el
  2026-11-24), API = "eipi-ái". El script lo hace solo.
  Otra excepción: IA, que se escribe "i a" para la voz (escrito "IA" a pelo se bugeó el 2026-11-22).
- Todo texto para TTS pasa ANTES por `python3 -I tools/voz/pronunciar.py tts <texto.txt> -o voice_src/<tema>/tts.txt
  --map voice_src/<tema>/map.json`. Aplica `tools/voz/pronunciacion.json` (GitHub → tal cual en inglés, MCP → "emsipí",
  CLAUDE.md → "Claude punto emdí" (Adnan: GitHub dicho en inglés, nunca "guit jab"; .md con la M y la D pegadas), API → "eipiái"…). Siglas nuevas se deletrean solas en inglés y palabras inglesas nuevas se dejan tal
  cual, pero las avisa para escucharlas; **FALLA** con lo que no sabe leer (letras y cifras mezcladas, símbolos). No se
  genera voz hasta que diga "OK".
- Término nuevo que la voz diga bien = se añade al diccionario (verificado). Una respelling que suene mal se corrige en el diccionario, no en el guion.
- Al escuchar la toma, comprobar uno a uno los términos del `map.json`; los confirmados van a `verificado`.
- Subtítulos con la grafía real: tras transcribir, `pronunciar.py restaurar voice_src/<tema>.words.json
  voice_src/<tema>/map.json voice_src/<tema>.words.json` (si alguna respelling cambia la grafía).
- Números y cifras con letras en multilingual_v2 (ya era regla). En el guion .md se sigue escribiendo normal.

**B. PAUSAS: ningún silencio de más de 0,30 s en la voz (0,22 s en el gancho). Tope DURO y automático.**
- Las tomas se unen SIEMPRE con `python3 -I tools/voz/unir_tomas.py public/voice/<tema>.wav b1.mp3 b2.mp3 …`
  (recorta por energía, hueco de 0,12 s entre tomas, cada pausa interna a 0,16 s cortando por el centro del silencio,
  nunca dentro de una palabra, la cola final intacta). **Prohibido** volver a los scripts sueltos tipo
  `tools/mal_audio.py` / `nsa_audio.py`: metían 0,3 s de hueco + 0,25 s de cola entre bloques y medían pausas con
  Whisper; de ahí salían las pausas de 0,6–1,2 s (medido el 2026-11-22 en el reel malware-repos: 10 pausas de 0,5–0,7 s).
- Grabaciones de Adnan: después de `tighten.py`, `python3 -I tools/voz/pausas.py fix <in> <out> --keep 0.18`.
- `python3 -I tools/voz/pausas.py check public/voice/<tema>.wav` mide el silencio real (energía, respiraciones
  incluidas) y sale con error si algo pasa del tope. `tools/mix_plantilla.py` lo ejecuta antes de mezclar: sin check
  no hay `public/mix/<tema>.wav` y no hay render. Render final con `bash tools/voz/render_final.sh <tema> <Comp> [--3d]`.
- En el vídeo tampoco puede haber "aire": entre la última frase y el "Sígueme" no más de 0,3 s.

**C. TODO MUCHO MÁS CAÑERO, SIEMPRE.**
- Guion: gancho de ≤ 10 palabras y < 2,5 s que suelta lo más bestia primero (sin "¿sabías que…?", sin contexto, sin
  saludo). Frases de 3–10 palabras, presente, segunda persona, verbos fuertes. Un re-gancho cada ~7 s ("pero ojo",
  una cifra nueva; NUNCA "aquí viene lo bestia", prohibido 2026-12-03). Cero relleno: fuera "básicamente", "realmente", "la verdad es que",
  "como veis", "es decir", "de hecho", "pues", "bueno", "en este vídeo", "hoy os traigo". Si una frase se puede quitar
  sin perder nada, se quita. Reels de 30–40 s mejor que de 60.
- Sin puntos suspensivos ni pausas dramáticas en la TTS (ni `<break>`, ni "…", ni `[pause]`). Exclamaciones y
  MAYÚSCULAS de énfasis en 1–2 palabras por bloque.
- Entrega de la voz: la que gane la muestra del 2026-11-22 (`entregas/2026-11-22_voz-canera-demo/`, **elegida la A** (Adnan,
  2026-11-22)). La voz es ahora Emilio (2026-11-24) con los mismos ajustes, energía alta, nunca leído plano. Cómo se genera cada opción (MCP de ElevenLabs):
  - **A, multilingual_v2 cañero:** `creative_add_flow_node` (tts, voz Emilio `ZCh4e9eZSUf41K4cmCEL`) con `model_parameters.voice_settings =
    {stability 0.3, similarity_boost 0.8, style 0.5, use_speaker_boost true, speed 1.08}` y luego
    `creative_run_flow_nodes` (`creative_generate_speech` no acepta ajustes). Con stability 0.3 a veces mete una sílaba
    rara (en la demo una toma dijo "gonto"): `check_voz.py` obligatorio y quedarse con la toma limpia.
  - **B, eleven_v4 con etiquetas:** `[excited]` al principio, `[fast]`/`[intense]` donde sube la apuesta; sin `[pause]`.
    Comprobar seseo (si sale acento latino, volver a A).
  - Los nodos TTS aceptan `pronunciation_dictionary_locators`: si algún día se crea un diccionario en ElevenLabs, va
    ahí; mientras, manda `pronunciar.py` (funciona con cualquier modelo).
- Montaje: ~~cambio visual cada 1,5–2 s~~ **SUSTITUIDO el 2026-12-07 por el RITMO TRANQUILO (ver Reglas vigentes):**
  cada cosa se queda lo que se tarda en leerla; zoom/resaltado en cada cifra sí; el primer plano ya es el gancho.

---

## ⚠️ REGLAS DE ORO (se comprueban antes de entregar cualquier cosa)

0. **ESTILO "FIREWALL": MUCHAS PANTALLAS, FONDOS QUE CAMBIAN, NADA ESTÁTICO (2026-11-07).** Es el estilo por defecto
   de todos los vídeos (sustituye al "presentador abajo" y al Estilo 2 fijo). Referencia: `src/firewall/FirewallReel.tsx`.
   - Varias pantallas (ventanas, mapas, tarjetas, paneles) que se abren, cierran y sustituyen cada 2–3 s, cada una con
     su entrada (muelle, zoom, barrido) y su SFX. Una pantalla "fija" que evoluciona + una de detalle que cambia con cada frase.
   - Los fondos cambian por bloque o escena (color, textura, escenario), siempre con profundidad, grano y capas desenfocadas.
   - Todo se mueve: cámara que respira, objetos que fluyen, sacudidas en los golpes, mascota que cambia de lado en cada
     bloque (y la pantalla de detalle se desplaza con ella).
   - Imágenes reales de internet siempre que se pueda (regla 10), integradas y con movimiento.
   - Cada reel con su propio "mundo" visual que encaje con el tema (firewall = Windows 95 retro, Rust = fundición,
     Fable = carrusel de Claude…), sin repetir el del reel anterior.
   Piezas en `src/firewall/`: `Win`, `Pop`, mapa con sobres que circulan, `SideMascot` con cambio de lado, barra de tareas.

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
   - Sin emojis ni iconos decorativos: capturas e imágenes reales en su lugar.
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

8. **VOZ TTS SIN TRABAS (2026-11-03, muy enfadado).** ElevenLabs a veces se traba ("intelililigencia"). Antes de montar:
   `python3 -I tools/check_voz.py <audio> <texto.txt> <modelo-whisper-medium>`. Cualquier palabra rara que no sea solo
   grafía (cifras, "chat GPT") = regenerar **solo esa frase** (2 tomas, ~100 créditos), elegir la limpia con el mismo
   script y empalmarla en un silencio. Ojo con los primeros 5 s. Si Whisper "corrige" una palabra, es una traba: se
   arregla en el audio, no en el JSON.

9. **CAMBIO DE TEXTO = CAMBIO EN EL .md.** Cualquier cambio del guion se escribe en el momento en `guiones/<tema>.md`
   (es desde donde graba). (2026-10-27)

10. **IMÁGENES REALES Y PNG BONITOS (2026-10-30).** Marca, empresa o producto = su logo/imagen real en **PNG de calidad
    con fondo transparente** (nunca JPG con fondo blanco, pixelado o con marca de agua). Siempre que se pueda, imágenes
    reales combinadas con motion (muelle, flotar, girar, apilar, brillo), sin tapar la animación ni a la mascota. Si
    Adnan pide fotos de internet, salen en el vídeo; nunca cambiarlas por un dibujo sin decírselo. Si una descarga
    falla, avisar en el momento. **Sin licencias ni créditos de imágenes en el vídeo ni en la descripción.**

11. **CERO MÚSICA DE FONDO, NADA DE DARK JAZZ (Adnan, 2026-11-23: "quitar el dark jazz completamente, suena muy raro").**
    Ningún vídeo lleva música en la mezcla, tampoco los explicativos (anula la regla del 2026-11-21 de "dark jazz solo en
    explicativos y bajo"). Prohibido usar `sfx/musica/dark-jazz_*` o copiar el bloque de música de las mezclas antiguas
    (`mix_bug.py`, `mix_juegos.py`… lo llevan). Solo voz + SFX del banco.

11b. **SONIDOS VARIADOS, NUNCA LOS MISMOS (2026-11-08).** Efectos siempre del banco `sfx/lib/` con `tools/sfx_banco.py`
    (plantilla `tools/mix_plantilla.py`). Ver "Efectos de sonido".

12. **NADA SE SOLAPA (2026-11-08).** Subtítulos, ventanas, imágenes, rótulos, mascota y modelos 3D tienen cada uno su
    zona. Antes de entregar: stills de cada escena y de cada transición (≥1 cada 0,5 s en los cambios), revisados uno a
    uno. Si dos cosas coinciden, la que entra espera o cambia de zona. Se comprueba en el mosaico y en el render final.

13. **NUNCA FONDO NEGRO PLANO (2026-10-27).** Fondo de color con profundidad, grano, brillos y capas desenfocadas.

14. **DATOS CORRECTOS.** Fuentes recientes y fiables; nada de cifras inventadas ni exageraciones (las referencias
    suelen exagerar: comprobar).

15. **NOMBRES CLAROS (2026-10-30):** `AAAA-MM-DD_<tema>_<qué-es>.<ext>`, nunca `video.mp4` o `descripcion.md` a secas.

16. **DESCRIPCIÓN Y TAGS PEGADOS EN EL CHAT (2026-11-09).** En cada entrega, la descripción de Instagram (con hashtags)
    y los tags de YouTube van como texto en el mensaje, en bloque de código. El vídeo y la miniatura van SOLO a Drive (nunca al Mac, 2026-12-03).

17. **OTTO PARA TODO LO DE INSTAGRAM (2026-11-17, Adnan: "es el mejor agente de instagram").** Cualquier reel, post o
    enlace de Instagram se abre con Otto antes que con nada más: skill `watch` (`/watch <url>`, o
    `python3 <skill>/scripts/watch.py "<url>" --engine local --detail efficient --out-dir <dir>`), que baja el vídeo,
    saca fotogramas y la descripción (`download/**/*.info.json`). El 2026-11-17 entró donde `yt-dlp` a pelo, vidIQ y
    Exa fallaban. Copia antigua de ootto-watch en `tools/ootto-watch/`. Si Otto falla, entonces vidIQ/Playwright.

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
- Reel de referencia = reescribirlo con nuestras palabras dentro de esta estructura (y comprobar sus datos).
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

- **Por defecto graba Adnan** (`.m4a`/`.mov`, al chat o a `/mnt/project-files/`).
- **TTS con ElevenLabs Creator** (plan de Adnan desde 2026-11) cuando lo pide: `creative_generate_speech`, modelo
  `eleven_multilingual_v2` (~1 crédito/carácter, ~1.000 por reel de 1 min). Guion de ~800–900 caracteres, **1 sola
  toma**, nada de regenerar a ciegas. Escribir "noticias de punto i a" para que lo pronuncie bien (pronunciar.py ya lo hace).
  - **VOZ PRINCIPAL = EMILIO (`ZCh4e9eZSUf41K4cmCEL`) desde el 2026-11-24 (Adnan: "volvemos a la voz de Emilio porque
    triunfa mucho más").** Sustituye a Marcos The Agent como narrador de todos los vídeos nuevos. Se le aplican igual
    las reglas de la alarma (pronunciar.py, tope de pausas, entrega cañera con los ajustes de la opción A).
    - Segunda voz / vídeos explicativos, de historia o más calmados: **"Nico - History & Documentary"
      (`FXn3GKRRt9FCEyTbrkaL`)**, peninsular, narrador tranquilo de documental.
    - Con eleven_v3/v4 comprobar que no salga seseo (acento latino); si sale, volver a multilingual_v2.
  - Antiguas (ya no por defecto): Marcos The Agent (`eEyWolF7iBpMA65GbtAm`, narrador del 2026-11-16 al 2026-11-24),
    Gabriel Blanco (`RwzBDEn5f6FIgpAjH9YN`), Rafa N
    (`iJQjCIhyynnZMKT6NN3H`). El reparto de personajes de los reels cómicos (Marc, Sofía, hacker) se mantiene.
  - **Nunca Juanjo** (`30jLfQdV8RTduXvosh02`, "se escucha FATAL"), nunca Turbo/Flash para el final, nada de voces
    graves tipo Batman (descartadas el 2026-11-07).
  - **Nunca Scribe para transcribir** (~1.000 créditos): siempre Whisper local. Error 429 = reintentar en unos minutos (no cobra).
  - Clon de Adnan: el instantáneo "Adnan Voz" (`VHmNmg6ehys35HybKK1l`) sonaba mal y NO se usa (2026-11-16). Adnan creará
    un Professional Voice Clone (Creator, 30–60+ min de audio limpio); cuando exista, probarlo con multilingual_v2 y v4.
  - **VOZ NATURAL (2026-11-11, Adnan: "suena demasiado antinatural" en el quiz de la oficina).** Nada de acelerar
    la TTS (1,0×), nada de generar todo el guion en una toma y trocearlo con huecos fijos. Cada frase o línea de
    diálogo en su propia toma, con emoción (eleven_v3/v4 con etiquetas tipo [curious], [worried]) y puntuación
    conversacional; pausas naturales de la toma. Mandar primero una muestra de 1–2 frases para aprobar.
  - Las previews de la biblioteca (`preview_url` de `creative_list_voices`) enseñan voces sin gastar créditos.
- **Limpieza (regla 7):**
  - A WAV: `ffmpeg -i voz.m4a -af adeclip -ar 44100 -ac 1 voice_src/<tema>_raw.wav`
  - Grabación de Adnan: `THRESH=-32 CLEANGAP=1 python3 tools/tighten.py voice_src/<tema>_raw.wav public/voice/<tema>.wav 1.08 0.3 0.2`
    (respiraciones ≈ -45…-30 dBFS de 0,15–0,8 s entre frases → silencio limpio con fundidos cortos; márgenes de voz
    60–80 ms). Acelerar como mucho 1,1×. Hacerlo **antes** de transcribir.
  - TTS: tomas unidas con `tools/voz/unir_tomas.py` (alarma B), nunca a mano. Antiguo: `python3 tools/tighten.py raw.wav out.wav 1.05 0.3 0.18` (si ya está transcrita, añadir
    `raw.words.json voice_src/<tema>.words.json` y recoloca los tiempos sin retranscribir).
  - Escuchar el final antes de mandar: que no falte la última palabra.
- Antes de mandarlo: `pronunciar.py` OK (alarma A) + `pausas.py check` OK (alarma B) + `check_voz.py` sin trabas.
- Mandar `AAAA-MM-DD_<tema>_audio-para-aprobar.m4a` y **esperar el OK**.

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
- (¿Borrar?) **earshot** (opcional, github.com/Leonxlnx/earshot) para elegir entre candidatos con
  `earshot rank "<descripción>" a.wav b.wav …`; instalarlo tarda ~30–40 min por sesión. Skills en `tools/earshot-skills/`.
- Ampliar: `python3 sfx/make_sfx_variantes.py` (otra semilla) o packs CC0 de opengameart.org (`sfx/build_lib.py`).
  Desde la nube Freesound/Openverse/kenney.nl dan 403 al descargar. Solo CC0.
- **Sin música (2026-11-23, regla 11):** ni dark jazz ni ninguna otra; las mezclas antiguas que la llevan no se copian.
- **Volumen:** con voz, `cue()` ~0.08–0.2 y pad ~0.03 (la voz manda; si se queja, bajar más). Sin voz (él pone
  música en Instagram): un efecto en cada entrada (whoosh, pop, tap/ding, impact en el CTA, click en cada clic), sin pad, a ~0.2–0.35.
- Mezcla → voz + SFX + pad, limitador suave, loudnorm -14 LUFS, pico ≤ -1,5 dB, sin distorsión → `public/mix/<tema>.wav`.
  Remotion solo reproduce esa pista (si falta, el render falla con `EPIPE`).

## Montaje y render

- **9:16, 1080×1920, 30 fps**, H.264 + AAC. Zonas libres de la interfaz de Instagram: arriba ~250 px, abajo ~400 px.
  Marca "noticiasde.ia" visible. Ritmo tranquilo (Reglas vigentes 2026-12-07): cada elemento se queda hasta poder leerlo; transiciones de ~0,3 s.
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

## Portadas con la cara de Adnan (OBLIGATORIO desde 2026-12-08)

Receta del reel DgklN2Cy71l ("10/10 Viral Thumbnail Formats", combinarlos): CARA de Adnan grande con contorno blanco
+ 1 visual real (objeto con flecha / split 2027-2035 / gráfica numerada / niveles) + 1–3 palabras con UNA en caja.
Fondo y marca de abajo se mantienen; la mascota queda pequeña en una esquina. Siempre 1080×1920 + 1280×720.
Plantilla: `tools/portada/` → `node render.js ejemplos/muse-charm.json <salida>`. Detalle en el manual
(repo ai-video-maker, 09-miniaturas.md).

## Miniatura: estilo colorido (2026-10-27; fondo/marca siguen valiendo, la mascota grande pasa a ser la cara)

Sea cual sea el estilo del vídeo. Kit `src/kit/thumb.ts`; ejemplo `src/ps5/Thumb.tsx` (`PS5ColorThumb`).
- Fondo degradado morado → ámbar (`thumbBg` con `PAL.dusk`; `PAL.alerta` rojo para hackeos/peligro, `PAL.ia`
  azul-turquesa para ciencia) + ciudad desenfocada con ventanas cálidas. Nunca negro con rejilla.
- Rayos de cómic (`burst`) y destellos (`sparkle`) desde el protagonista.
- Objeto protagonista grande y con volumen (degradados, contorno oscuro grueso, `floorShadow`) en y≈850–1480; dos
  objetos con `curvyArrow` si es "A pasa a B". Logos o capturas reales en tarjetas inclinadas.
- Mascota grande (s≈0.4–0.45, `thumbMascot`), boca abierta, gesto exagerado.
- Titular pegatina (`headline`) de 2–4 palabras, y≈330–820: Montserrat 900 mayúsculas, contorno grueso, sombra sólida;
  línea 1 crema, línea 2 más grande turquesa (IA) o roja (peligro). Una pegatina roja (`sticker`) y como mucho un
  `starBurst`. Marca abajo (`thumbFinish`). Prohibido titular blanco plano y objetos pequeños y planos.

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

## Kits y estilos (herramientas, no estilos por defecto: el defecto es la regla 0)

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

### Piezas reutilizables
- `src/firewall/`: ver regla 0. `src/rust/RustReel.tsx`: ventanas de acero con remaches, brasas, engranajes.
- `src/airpods/AirpodsReel.tsx`: `Air`, `EarCanal`, `Earbud`, `PlaneWindow`, `WaveLine`, hoja "Enviar" de Instagram
  para el CTA "mándaselo a…".
- `src/busca/BuscaReel.tsx`: `GlassBox`/`Brain`, `Note`, `AppFrame` + `Gear`, `Sheet`, `Bubble`, `Photo`.
- `src/llm/LLMReel.tsx`: barra de pasos con iconos, `Stack3D`. `src/influencers/scenes.ts`: `photo()` para capturas en
  móviles 2D. `src/zurich/ZurichReel.tsx`: pestañas y tarjetas blancas.

## Material visual de internet

- Red completa (entorno "VIDEOMAKER"). Wikimedia Commons → `public/refs/` (limita con 429: pocas búsquedas, URLs de
  miniatura de la API a 960/1280 px, 2–3 s entre descargas, o `en.wikipedia.org/api/rest_v1/page/summary/<página>`).
  Logos: simple-icons por jsdelivr (`cdn.jsdelivr.net/npm/simple-icons@13.21.0`), webs oficiales,
  raw.githubusercontent. Capturas de webs reales: Playwright. Apuntar el origen en el guion, nunca en el vídeo.
- **Capturas que manda Adnan van dentro del vídeo** (en móviles o tarjetas), no solo de referencia.
- **Recrear un reel de referencia: SIEMPRE con OTTO primero (regla 17).** Luego mosaicos de fotogramas, comprobar datos,
  reescribir en la estructura de engagement.

## Proyecto

- Remotion **4.0.538**, React 18, TypeScript, `@fontsource/montserrat`, `inter`, `jetbrains-mono` (y `fraunces`).
  Entrada `src/index.ts` → `src/Root.tsx`; cada vídeo = composición en `src/<tema>/` (+ `<Tema>Thumb`).
- `remotion.config.ts` apunta al Chrome headless preinstalado del contenedor.
- Copia persistente (sin `node_modules`): `/mnt/project-files/noticiasde-ia/`. En un contenedor nuevo: copiar a
  `~/noticiasde-ia` y `npm install`. Al terminar, volver a copiar lo cambiado (código, guiones, tools, mix).
- Instagram no está conectado: Adnan sube los vídeos a mano (o desde Edits).

## Formatos especiales

- **FORMATO NEMOTRON** (2026-11-28, "a la gente le ha ENCANTADO"): herramienta/modelo GRATIS de una marca conocida que
  puedes usar hoy. 30–40 s, ~3,5 palabras/s, gancho objeto físico + marca + regalo (≤ 3 s), re-gancho con giro
  ("por dentro no es NVIDIA, es Gemma de Google"), cifras con imagen, respuesta = tutorial de 3 pasos. Capturas
  reales con zoom + resaltado en cada dato, ritmo tranquilo (2026-12-07), fondo de color por bloque. Receta completa medida:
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
