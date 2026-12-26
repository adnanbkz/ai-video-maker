# 2026-12-26 · Bloodshot: ¿cómo cabe una película en 5 MB?

Estilo kodekloud (elegido por el coordinador, no por Adnan). Voz IA Emilio (ZCh4e9eZSUf41K4cmCEL, eleven_v4,
[calm, relaxed, low-key, conversational]), 1,05× y pausas a 0,16 s → 55,8 s. Tiempos: Scribe sobre la propia toma,
remapeados con pausas.py; Whisper medium sin trabas. Música "I Can Do Anything" ~-26 dB.
Fuente: post de X que pasó Adnan (t.co → github.com/anomalyco/bloodshot). Guion 100 % propio.

## TEXTO FINAL

¿Cómo cabe una película entera en un archivo de cinco megas? Porque no es un vídeo: es un programa que la dibuja. Se
llama Bloodshot, lo acaba de liberar el equipo de OpenCode, y es un estudio de cine que se escribe con código. Modelas en
3D, simulas fuego y humo, animas personajes, editas y mezclas el sonido. Todo en el mismo sitio, y todo se compila en un
único archivo. Pero lo potente llega al renderizar. Imagina que Ana tiene un corto de treinta segundos a veinticuatro
fotogramas por segundo: setecientas veinte imágenes. Lo normal es sacarlas una detrás de otra en su ordenador, y
esperar. Pero aquí cada fotograma se calcula solo, sin mirar el anterior. Así que Ana puede repartirlos entre setecientas
veinte máquinas, una imagen cada una. En teoría, todas a la vez. Eso sí: va por la versión cero punto uno y está escrito
en Blood, un lenguaje nuevo que todavía cambia. El código es abierto, con licencia MIT. Si conoces a alguien que hace
animación, mándaselo. Sígueme en noticiasde.ia para no perderte más información útil.

## Datos (comprobados 26-12-2026)

- github.com/anomalyco/bloodshot: "A code-first film studio written in Blood", MIT, v0.1.1 (la 0.1.0, hace ~19 h),
  2,3k estrellas. La organización anomalyco es la de opencode.
- README: 3D, path tracing, simulación (fluidos, fuego y humo, pelo, rigging), motion graphics, edición y mezcla de sonido;
  "each film compiles to a single ~5 MB native binary with no third-party runtime libraries"; "every frame renders
  independently with deterministic output — so you can … split any frame across machines in any order".
- 720 = 30 s × 24 fps (cuenta del post; "en teoría").
- Blood (anomalyco/blood): lenguaje "early pre-alpha", sin compatibilidad hacia atrás antes de 1.0.
