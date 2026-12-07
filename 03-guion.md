# 03 · Guion

## Reglas básicas

- **Lo escribe Claude Haiku 5.5** (`claude-haiku-5-5`, desde 2026-12-04, instrucción del proyecto): el hilo lanza un
  subagente con model `haiku` que redacta el guion siguiendo `guion-viral` y el pase humanize. El hilo principal le da
  la investigación (datos y fuentes), revisa que todo sea cierto y sigue con el resto del trabajo. El guion se queda en
  el hilo del vídeo, nunca pegado en el chat general del proyecto.
- **Reels de referencia = solo fuente** (2026-12-05): si Adnan pasa un reel ya hecho, se usa solo para sacar la
  noticia. El guion es 100 % original: estructura, frases y gancho propios. Nada copiado ni parafraseado.
- **Skill `guion-viral` siempre** (copia en [skills/guion-viral.md](skills/guion-viral.md)). Si no está disponible,
  aplicar su checklist a mano y decírselo a Adnan.
- **Pase "humanize" siempre** (2026-12-02, Adnan): el guion tiene que sonar escrito por el mejor guionista del mundo:
  natural, hablado, humano. Como lo diría él a un amigo, no como un texto leído. (No hay una skill llamada
  "humanize" instalada a 2026-12-02: el pase se hace a mano.)
- **Al chat solo el texto plano para leer tal cual** (2026-11-25: "quiero que me pases siempre un guión para decir tal
  cual, no con títulos y subtítulos"). Sin "Gancho", sin "Bloque 1", sin negritas, sin tiempos. También se guarda en
  `guiones/<tema>_texto-para-grabar.txt`.
- La estructura, el plan visual, los ganchos alternativos y las fuentes van en `guiones/<tema>.md` como notas internas.
- **Cualquier cambio de texto se escribe en el .md en el momento** (él graba desde ahí).
- Mencionar su web en el guion cuando haya artículo, y poner el enlace en la descripción.

## Estructura de engagement (obligatoria, 2026-10-30)

Abrir una pregunta en el segundo 0 y no responderla hasta el final, retrasándola dos veces.

| Bloque | Reel de 30 s | Reel de 45–60 s | Qué hace |
|---|---|---|---|
| 1. Gancho | 0–4 s | 0–5 s | Una frase que abre la pregunta: dato chocante, creencia que se rompe. Sin saludo ni contexto. |
| 2. Retraso 1 | 4–11 s | 5–20 s | Contexto mínimo, una pista, lo que la gente cree (y está mal). |
| 3. Re-gancho | 11–17 s | 20–30 s | Giro: cifra nueva, mito roto, "Pues no.". Aquí se va más gente: tiene que ser fuerte. |
| 4. Retraso 2 | 17–24 s | 30–45 s | Pregunta más concreta ("¿y cómo lo hace?"), un paso del mecanismo, una comparación. |
| 5. Respuesta | 24–30 s | 45–60 s | Se resuelve claro y dibujable + consecuencia práctica + pregunta para comentar + "Sígueme en noticias de punto IA". |

## Reglas "cañero" (alarma de rendimiento, 2026-11-22: "no enganchan NADA")

- Gancho de **≤ 10–12 palabras y < 3 s** que suelta lo más fuerte primero. Sin "¿sabías que…?", sin saludo.
- Frases de 3–10 palabras, presente, segunda persona, verbos fuertes.
- Un re-gancho cada ~7 s (una cifra nueva, un mito roto, una pregunta del espectador).
- **Cero relleno:** fuera "básicamente", "realmente", "la verdad es que", "como veis", "es decir", "de hecho",
  "pues", "bueno", "en este vídeo", "hoy os traigo". Si una frase se puede quitar sin perder nada, se quita.
- Reels de 30–40 s mejor que de 60. Longitud: 30 s ≈ 75–85 palabras; 45–60 s ≈ 120–160. Ritmo ideal ~3,5 palabras/s.
- Cada frase, una idea y **dibujable**.
- Cierre con pregunta binaria o polémica para comentarios, o "mándaselo a…", y CTA corto: "Sígueme en noticiasde.ia".

## Esqueletos que han funcionado

### Formato Nemotron (herramienta gratis, el que más gustó)
`[MARCA GRANDE] ha [hecho algo imposible/pequeño/gratis]. Y [premio].` → 3–4 beneficios concretos para ti →
giro de identidad con un conector propio (p. ej. `Pues no.` / `Y no es casualidad.`) → `¿Y cómo [lo imposible]?` + 2–3 cifras con comparación →
`¿Cómo lo pruebas?` + 3 pasos imperativos → CTA. Receta completa: [formatos/formato-nemotron.md](formatos/formato-nemotron.md).

### Esqueleto Flipper (120.000 views solo en IG, 2026-11-07)
1. Gancho = producto famoso + resta: "Los creadores del Flipper Zero han sacado otro aparato. Y no trae NFC, ni
   infrarrojos, ni radio."
2. Poner en voz la pregunta del espectador + romper el mito obvio ("Muchos creen que es un Zero 2. Pues no.").
3. Re-gancho = cifras lado a lado terminando en UN multiplicador gigante ("unas 32.000 veces más memoria").
4. Retraso 2 = el escéptico: "Vale, ¿y para qué tanta potencia?"
5. Respuesta = contraste en una línea ("El Zero hackeaba mandos. El One se mete en redes enteras.").
6. Gancho temporal con fecha + precio.
7. Cierre con pregunta binaria (¿revolución o hype?).

### Formato Historia
Segunda persona, misterioso, el tema se revela tarde. Ver [08-formatos.md](08-formatos.md).

## Frases prohibidas y conectores (2026-12-03 y 2026-12-05)

- **Nunca "y es gratis"** ni variantes ("y encima gratis", "y lo mejor: gratis"…) (2026-12-05). Si es gratis, se
  enseña (precio 0 en la captura) o se dice de otra forma dentro de una frase con más información.
- **Nunca "aquí viene lo bestia", "lo más bestia", "lo más curioso"** (2026-12-03: "búscame mejores conectores"). Los
  datos lo respaldan: los reels con "lo bestia" (RTX Spark 2,0k, RSA 1,9k, SAP 1,6k, Gemma 157 views) flojearon frente
  a los que no lo tenían (programar no es solo código 24,7k, Claude Saga 6 23,7k).
- Para cada guion: **10+ opciones de gancho y 10+ de conectores**, marcar la elegida (van en las notas internas).
- Conectores que han funcionado en sus éxitos: "Pues no.", "Fíjate en…", "Ahora te lo digo.", "Vale, pero ¿…?",
  "Y no es casualidad.", "Esa es la clave.", "Y no lo digo yo.", "¿Y qué cambia X? Que…", "¿Y por qué justo ahora?",
  "Por eso…".

## Datos

- Fuentes recientes y fiables; las referencias de otros creadores suelen exagerar: comprobar.
- Lo no confirmado se dice como rumor ("según…", "no está confirmado").
- Fuentes de contenido sí pueden ir en la descripción ("Fuente: blog de X"); licencias de imágenes no.
