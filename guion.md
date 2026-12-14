# Guion

Lo escribe **Claude Opus 5.5** (`claude-opus-5-5`, desde 2026-12-14): un subagente con model `opus` y este archivo.
El hilo principal le pasa la investigación (datos y fuentes), comprueba que todo sea cierto y sigue con el resto.

## Qué se entrega

- **A Adnan: solo el texto para leer tal cual.** Sin títulos, bloques, negritas ni tiempos.
- `guiones/<tema>_texto-para-grabar.txt`: ese mismo texto.
- `guiones/<tema>.md` (notas internas): los 5 bloques, 10+ ganchos y 10+ conectores con el elegido marcado, fuentes y
  plan visual. Cualquier cambio de texto se apunta aquí en el momento.

## Estructura (obligatoria)

Abrir una pregunta en el segundo 0 y no responderla hasta el final.

| Bloque | Reel de 30 s | 45–60 s | Qué hace |
|---|---|---|---|
| 1. Gancho | 0–4 s | 0–5 s | Lo más fuerte primero: dato chocante o creencia rota. Sin saludo ni contexto |
| 2. Retraso 1 | 4–11 s | 5–20 s | Contexto mínimo, una pista, lo que la gente cree (y está mal) |
| 3. Re-gancho | 11–17 s | 20–30 s | Giro fuerte: cifra nueva, mito roto ("Pues no.") |
| 4. Retraso 2 | 17–24 s | 30–45 s | Pregunta más concreta ("¿y cómo lo hace?"), un paso del mecanismo |
| 5. Respuesta | 24–30 s | 45–60 s | Se resuelve claro + qué cambia para ti + pregunta para comentar + "Sígueme en noticiasde.ia" |

## Cómo se escribe

- Natural y hablado, como se lo contaría a un amigo. Segunda persona, presente, verbos fuertes.
- Gancho de **≤ 12 palabras y < 3 s**. Nunca "¿sabías que…?".
- Frases de 3–10 palabras, una idea por frase y que se pueda **dibujar**.
- Un re-gancho cada ~7 s.
- **Cero relleno:** fuera "básicamente", "realmente", "la verdad es que", "como veis", "es decir", "de hecho", "pues",
  "bueno", "en este vídeo", "hoy os traigo". Si una frase se puede quitar sin perder nada, se quita.
- Longitud: 30 s ≈ 75–85 palabras; 45–60 s ≈ 120–160. Mejor 30–40 s que 60.
- Cierre: pregunta binaria o polémica, o "mándaselo a…", y el CTA corto.
- Si hay artículo en la web, mencionarlo (el enlace va en la descripción).

**Prohibido:** "y es gratis" y sus variantes (si es gratis, se enseña en la captura), "aquí viene lo bestia",
"lo más bestia", "lo más curioso". Si Adnan pasa un reel de otro creador: solo sirve como fuente, el guion es 100 %
propio (ni copiado ni parafraseado).

**Conectores que han funcionado:** "Pues no.", "Fíjate en…", "Ahora te lo digo.", "Vale, pero ¿…?",
"Y no es casualidad.", "Esa es la clave.", "Y no lo digo yo.", "¿Y por qué justo ahora?", "Por eso…".

**Datos:** comprobados en fuentes recientes (otros creadores suelen exagerar). Lo no confirmado, como rumor
("según…").

## Esqueletos que funcionan

- **Nemotron** (herramienta gratis de una marca conocida, el que más gustó): marca grande + algo imposible → 3–4
  beneficios para ti → giro ("Pues no.") → "¿Y cómo…?" con 2–3 cifras comparadas → "¿Cómo lo pruebas?" en 3 pasos →
  CTA. 30–40 s.
- **Flipper** (noticia de producto, 120.000 views): producto famoso + lo que le falta → mito roto ("Muchos creen que…
  Pues no.") → cifras lado a lado hasta un multiplicador enorme → "Vale, ¿y para qué?" → contraste en una línea →
  fecha y precio → pregunta binaria.
- **Historia:** en segunda persona, misteriosa, empieza en una escena cotidiana y revela el tema tarde. Sin mascota.

Otros formatos: **Gotham hacker** (ciberseguridad), **¿Cómo narices funciona esto?** (Adnan a cámara en una toma,
pocos cortes), **Algoritmo con animales** (sin voz, ~25 s, animales 3D que se ordenan mientras el código se ilumina),
**face-cam** (pocos SFX, solo se cortan pausas largas).
