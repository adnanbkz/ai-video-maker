# Investigación — "¿Qué modelo abierto te cabe en tu PC?" (2026-12-24)

Pedido de Adnan (23-12): reel con el reel IG DhTncdJvUSa como fuente (no copiar su guion), gancho literal:
"¿Qué modelo abierto te cabe en tu PC?" (buena primera pantalla). Estilo kodekloud, voz IA tranquila.

## La noticia

- Hugging Face (organización **OpenEvals**) tiene un **Local LLM Leaderboard**: clasifica modelos abiertos y sus
  versiones comprimidas (cuantizaciones) según lo listos que son en tareas reales de programación con agentes, y
  según cuánta memoria piden. Space `OpenEvals/local-llm-leaderboard`, creado 14-dic-2026, actualizado 23-dic-2026.
- Lo anunció Niels Rogge (Hugging Face) el 22-dic en X: inspirado en Artificial Analysis, "burned 12,000 GPU hours"
  (según su autor: 12.000 horas de GPU de pruebas).
- La tabla deja filtrar por memoria ("Fits in"): VRAM de tarjeta gráfica o memoria unificada de Mac, y por motor
  (llama.cpp, MLX…). Te enseña el mejor modelo que te cabe.
- Índice v0.1 (preview, 20-dic): 50 % DeepSWE (113 tareas de programación) + 50 % Terminal-Bench 2.1 (88 tareas de
  terminal). Solo dos pruebas, solo programación/agentes. Es una versión 0.1: puede cambiar.
- La memoria mínima que da la tabla es para contexto largo (262.000 tokens). Con menos contexto pide menos.

## Datos de la tabla (index.json/results.json del Space, leídos 24-dic 00:00 UTC)

Índice (0–100) · memoria mínima de VRAM:

| Modelo | VRAM | Índice |
|---|---|---|
| Muse Glimmer 1.5 (Meta, 30B) comprimido a 2 bits (IQ2_XXS) | 13,0 GB | 61,2 |
| Muse Glimmer 1.5 comprimido a 3 bits (IQ3_XXS) | 15,6 GB | 69,0 |
| Muse Glimmer 1.5 4 bits (NVFP4) | 20,0 GB | 70,25 |
| Muse Glimmer 1.5 8 bits (Q8_0), casi sin comprimir | 33,3 GB (34,7 GB memoria unificada Mac) | 77,1 |
| Qwen4-35B-A3B a 4 bits (UD-Q4_K_XL), el famoso | 31,6 GB | 58,7 |
| Inkling 2 Mini a 4 bits | 23,0 GB | 45,6 |
| DeepSeek V4.1 Flash comprimido a 2 bits | 201,3 GB | 82,65 |
| DeepSeek V4.1 Flash por API (el original, en servidores) | — | 83,4 (1.º) |

Lecturas útiles:
- **El más pequeño de toda la tabla pide 13 GB.** Por debajo no hay nada medido.
- Con una gráfica de 16 GB: Muse Glimmer 1.5 a 3 bits (15,6 GB) saca 69. Qwen4 a 4 bits pide 31,6 GB (no cabe) y saca
  menos, 58,7. → Lo fácil (bajarse el famoso / el más grande que encuentres) falla: no cabe y además es peor.
- Con 24 GB: Muse Glimmer 1.5 a 4 bits (20 GB) → 70.
- Con unos 35 GB (Mac con memoria unificada grande): Muse Glimmer 1.5 casi entero → 77.
- Arriba del todo: DeepSeek V4.1 Flash comprimido saca 82,65 casi lo mismo que el original por API (83,4), pero pide
  ~200 GB de VRAM: eso no es un PC normal.
- Comprimir cuesta poco: Muse de 33 GB a 15,6 GB baja de 77 a 69.

## El pero
- Versión 0.1, solo dos pruebas y solo de programar con agentes: sirve como lista corta, no como verdad.
- Las cifras de memoria son para contexto largo; con menos contexto cabe en menos, pero irá con menos memoria de
  conversación. Con modelos MoE se puede mandar parte a la RAM del sistema, pero va varias veces más lento.

## Cuidado
- No decir que Hugging Face "hizo" los modelos. No decir "gratis" ni variantes (prohibido).
- No inventar modelos de gráfica concretos; decir "una gráfica de 16 GB", "24 GB".
- Muse Glimmer 1.5 ya salió en un reel nuestro (20-dic, "Muse Glimmer 1.5 de Meta en local"); el reel "modelos locales vs
  Fable 5.2" (22-dic) fue de DeepSeek V4.1 Flash contra Fable: no repetir ese enfoque.

## Fuentes
- https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard (index.json, results.json, methodology)
- Post de Niels Rogge en X, 22-dic-2026 ("Introducing the Local LLM Leaderboard", 12,000 GPU hours)
- Reel de referencia IG DhTncdJvUSa (solo como fuente)
