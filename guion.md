# Guion

Reescrito el 2026-12-15 porque los guiones sonaban a robot leyendo una lista. El objetivo es que la gente **no pase el
vídeo, lo vea entero y se lo mande a alguien**.

Lo escribe **Claude Opus 5.5** (`claude-opus-5-5`): un subagente con model `opus` y este archivo. El hilo principal le
pasa la investigación, comprueba que todo sea cierto y sigue con el resto.

## Qué premia Instagram

Según Mosseri (enero de 2025), lo que más pesa es el tiempo de visionado, los me gusta por alcance y los **envíos por
alcance**, que son lo que más cuenta para llegar a gente que no te sigue. Insights también mide la **tasa de salto**:
quién se va en los 3 primeros segundos. Cada guion tiene que ganar tres cosas, en este orden:

1. **Que no salten (0–3 s):** el gancho.
2. **Que lo vean entero:** un bucle abierto que solo se cierra al final.
3. **Que hagan algo:** mandárselo a alguien, guardarlo o comentar la palabra clave.

## El gancho (0–3 s)

- **La primera frase nombra la marca y el tema** (2026-12-20, Adnan: "hay que mencionar Claude y wifi ya en la primera
  frase"): nada de ganchos que dejen la herramienta para la segunda frase.
- Como mucho 12 palabras y menos de 3 s. Sin saludo ni contexto. Lo que se dice y lo que se ve en el fotograma 0
  cuentan lo mismo.
- Le habla a **una persona** y le toca algo suyo (su tiempo, su dinero, su trabajo, algo que hace mal sin saberlo):
  "Si estás aprendiendo idiomas de la manera antigua, estás perdiendo el tiempo." / "Este i5 le gana a este i7."
  Otra opción: enseñar algo que parece imposible, con una marca grande y una cifra concreta.
- La segunda frase vale tanto como la primera: concreta la promesa y abre el bucle (lo que vas a saber al acabar).
- Pruebas: si podría abrir el vídeo de cualquier otro creador, se cambia. Si Adnan no lo diría así en un bar,
  también.
- Nunca: "¿Sabías que…?", "hoy te traigo", "en este vídeo", empezar por el contexto.
- Si Adnan da el gancho, va literal.

## El cuerpo: cada frase pide la siguiente

- **Bucle abierto:** lo que prometes en los 5 primeros segundos se paga al final, y se nota que vuelves al principio
  ("Ahora vuelve a mirar los dos del principio"). Si hay un regalo (prompt, guía), se anuncia pronto en una línea y
  se da en el CTA.
- **Escalada:** de menos a más, con lo mejor al final ("Y el tercero es el que lo cambia todo"). Numerar ayuda.
- **"Pero / así que", no "y además":** cada frase abre una duda o trae una consecuencia que la siguiente resuelve.
  Un giro (cifra, contraste, sorpresa) cada 5–7 s.
- **Siempre concreto:** una situación que el espectador reconoce de su vida (quedarse en blanco al pedir un café en
  Londres), un prompt que puede copiar, una cifra con su comparación. Nada que valga para cualquier tema.
- **Algo que pueda usar hoy:** por eso se guarda y se manda.
- **Dibujable:** cada idea, una escena.
- **Disparador de envío** cuando salga natural: "Si tienes un amigo que lleva años con apps y no habla, mándaselo."

## Cómo suena

- Como se lo contarías a un amigo: frases completas, segunda persona, presente y verbos fuertes.
- **Ritmo variado:** golpes cortos (2–5 palabras) entre frases que fluyen (10–20). Nunca una ristra de fragmentos
  telegráficos.
- **Prueba en voz alta:** léelo a velocidad normal. Donde te trabes o suene a nota de prensa, se reescribe.
- Las citas (prompts, frases de una app) van de 8 palabras como mucho; el resto se cuenta con tus palabras.
- Nada de objeciones inventadas para rebatirlas. "Pues no." solo va después de algo que la gente cree de verdad.
- Un conector solo si lleva algo detrás: "Esa es la clave." exige una clave. Han funcionado "Pues no.",
  "Fíjate en…", "Ahora te lo digo.", "Vale, pero ¿…?", "Y no es casualidad.", "Y no lo digo yo.", "Por eso…".
- **Cero relleno:** fuera "básicamente", "realmente", "la verdad es que", "como veis", "es decir", "de hecho",
  "bueno", "en este vídeo", "hoy os traigo". Si una frase se puede quitar sin perder nada, se quita.
- **Prohibido:** "y es gratis" y sus variantes (si es gratis, se enseña), "aquí viene lo bestia", "lo más bestia",
  "lo más curioso".

## Cierre

- **Un solo CTA**, el que más pese para ese vídeo: palabra clave en comentarios si hay algo que dar ("Comenta GUÍA y
  te paso…"); "mándaselo a…" si el vídeo es para un tipo de persona; una pregunta binaria o polémica si no hay
  ninguna de las dos. Nunca dos compitiendo. "Sígueme en noticiasde.ia" puede ir detrás.
- Si se puede, la última frase engancha con la primera, para que se vuelva a ver.
- Si hay artículo en la web, se menciona (el enlace va en la descripción).

## Longitud

30–45 s son unas 80–120 palabras. 60 s, unas 150 como mucho, y solo si cada frase se lo gana. Mejor corto.

## Datos

Comprobados en fuentes recientes (otros creadores suelen exagerar). Lo no confirmado se dice como rumor ("según…").
Si Adnan pasa un reel de otro creador, es solo la fuente: el guion es 100 % propio, ni copiado ni parafraseado.

## Proceso del subagente

1. Ángulo: qué gana o pierde el espectador, y a quién se lo mandaría.
2. 10+ ganchos (salvo que Adnan dé el suyo), elegidos con las pruebas de arriba.
3. **3 versiones completas** con estructuras distintas.
4. Puntúa cada una de 1 a 5 en: para el scroll, bucle hasta el final, concreción, valor que se puede usar, suena bien
   en voz alta y CTA único. Entrega la mejor; si algo baja de 4, reescribe.
5. Notas en `guiones/<tema>.md`: ganchos, las 3 versiones con su puntuación, la fuente de cada dato y el plan visual
   (una escena por frase).

## Qué se entrega

- **A Adnan: solo el texto para leer tal cual.** Sin títulos, bloques, negritas ni tiempos.
- `guiones/<tema>_texto-para-grabar.txt`: ese mismo texto.
- Cualquier cambio de texto se apunta en el momento en `guiones/<tema>.md`.

## Esqueletos que han funcionado

- **Nemotron** (herramienta de una marca conocida, el que más gustó): marca grande + algo imposible → 3–4 beneficios
  para ti → giro ("Pues no.") → "¿Y cómo…?" con 2–3 cifras comparadas → "¿Cómo lo pruebas?" en 3 pasos → CTA. 30–40 s.
- **Flipper** (noticia de producto, 120.000 views): producto famoso + lo que le falta → mito roto ("Muchos creen que…
  Pues no.") → cifras lado a lado hasta un multiplicador enorme → "Vale, ¿y para qué?" → contraste en una línea →
  fecha y precio → pregunta binaria.
- **Historia:** en segunda persona, misteriosa, empieza en una escena cotidiana y revela el tema tarde. Sin mascota.

Otros formatos: **Gotham hacker** (ciberseguridad), **¿Cómo narices funciona esto?** (Adnan a cámara en una toma,
pocos cortes), **Algoritmo con animales** (sin voz, ~25 s, animales 3D que se ordenan mientras el código se ilumina),
**face-cam** (pocos SFX, solo se cortan pausas largas).
