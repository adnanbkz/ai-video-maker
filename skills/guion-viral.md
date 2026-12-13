---
name: guion-viral
description: Escribe o revisa guiones virales de Reels en español para noticiasde.ia (gancho, retención, CTA). Usar SIEMPRE antes de entregar cualquier guion del canal.
---

# Guiones virales para noticiasde.ia

> **Desde 2026-12-04 los guiones los escribe Claude Haiku 5.5** (subagente con model `haiku`) siguiendo esta skill y
> el pase humanize. Prohibido "y es gratis" (2026-12-05) y "aquí viene lo bestia" / "lo más curioso" (2026-12-03).
> Reel de referencia = solo fuente: guion 100 % original.
Se usa en TODOS los guiones del canal. Leer antes CLAUDE.md.

## Estructura obligatoria de engagement (Adnan, 2026-10-30)
Abrir una pregunta en el segundo 0 y NO responderla hasta el final. Cinco bloques, en este orden:

| Bloque | 30 s | 45–60 s | Qué hace |
|---|---|---|---|
| 1. Gancho | 0–4 s | 0–5 s | Frase de 6–12 palabras que abre la pregunta central (dato chocante, creencia rota, "tu móvil…"). Sin saludo. |
| 2. Pregunta / Retraso #1 | 4–11 s | 5–20 s | Formular la pregunta y aplazar la respuesta: contexto mínimo, pista, lo que la gente cree (y está mal). |
| 3. Re-gancho | 11–17 s | 20–30 s | Giro fuerte a mitad: cifra nueva, "pero aquí viene lo raro", contradicción. |
| 4. Pregunta / Retraso #2 | 17–24 s | 30–45 s | Segunda pregunta más concreta ("¿y cómo lo hace?"); un paso del mecanismo, se aplaza un poco más. |
| 5. Respuesta | 24–30 s | 45–60 s | Resolver el gancho claro y dibujable + consecuencia práctica + pregunta/"mándaselo a…" + "Sígueme en noticias de punto IA". |

- La respuesta nunca aparece antes del bloque 5; si un dato la delata, moverlo al final.
- El .md marca los 5 bloques (`## 1. Gancho` …) con su duración estimada.
- Longitud: 30 s ≈ 75–85 palabras; 45–60 s ≈ 120–160 palabras.

## Gancho
- Fórmulas: pregunta imposible, dato chocante con cifra, "esto que haces cada día es mentira", afectación directa.
- Escribir 3 ganchos alternativos, elegir el mejor y dejar los otros en el .md.

## Frases
- 4–12 palabras, una idea por frase, fáciles de leer en voz alta, segunda persona, ejemplos cotidianos.
- Cada frase tiene que poder dibujarse; si no, reescribirla.
- Datos comprobados con fuente. En TTS, números con letras.
- Pase final de humanizar: que suene hablado y natural, como lo diría Adnan, nada de frases de IA.

## CAÑERO SIEMPRE (Adnan, 2026-11-22: "no enganchan NADA, tiene que ser todo mucho más cañero")
- Gancho ≤ 10 palabras y < 2,5 s, lo más bestia primero. Prohibido abrir con "¿sabías que…?", saludo o contexto.
- Frases de 3–10 palabras, presente, segunda persona, verbos fuertes. Ritmo corta-corta-media.
- Re-gancho cada ~7 s (cifra nueva, mito roto, "Pues no."; nunca "aquí viene lo bestia").
- Cero relleno: fuera "básicamente", "realmente", "la verdad es que", "como veis", "es decir", "de hecho", "pues",
  "bueno", "en este vídeo", "hoy os traigo". Si una frase se puede quitar sin perder nada, fuera.
- Mejor 30–40 s que 60. Sin "…" ni pausas dramáticas; ¡exclamaciones! y 1–2 MAYÚSCULAS de énfasis por bloque.
- Se entrega a Adnan como TEXTO PLANO para leer tal cual (sin títulos ni bloques); el .md guarda la estructura.
- Solo si va con TTS: `python3 -I tools/voz/pronunciar.py check "<texto de voz>"` sin términos sin cubrir.

## Checklist antes de entregar
Gancho <2,5 s y ≤10 palabras · cero relleno · sin "y es gratis" ni "lo bestia" · pregunta abierta y no respondida hasta el bloque 5 · retraso #1 · re-gancho fuerte a mitad · retraso #2 ·
respuesta clara al final · frases dibujables · fuentes · pregunta final o "mándaselo a…" · CTA · mascota explicando.
Guardar en `guiones/<tema>.md` con los 5 bloques, los 3 ganchos y las fuentes.
