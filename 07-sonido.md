# 07 · Sonido

## Cero música (2026-11-23)

> "Quitar el dark jazz completamente, suena muy raro."

Ningún vídeo lleva música en la mezcla. Solo **voz + SFX del banco**. Prohibido copiar el bloque de música de mezclas
antiguas (`mix_bug.py`, `mix_juegos.py`…).

## Banco de efectos

- `sfx/lib/<categoría>/` (~690 efectos CC0 + variantes): whoosh, pop, tap, ding, impact, boom, stamp, riser, glitch,
  typing, success, error, swipe, camera, cash, laser, alarm. Catálogo `sfx/lib/catalogo.json`.
- **Sonidos variados, nunca los mismos** (2026-11-08: "noto que los sonidos siempre son iguales"). Usar siempre
  `tools/sfx_banco.py` desde `tools/mix_plantilla.py`; nunca partir de una mezcla antigua. `banco.guardar()` al final.
- **Clics reales** (2026-12-01): cada clic en pantalla (cursor, botón, tecla, toggle) lleva su sonido de `click` (186
  ratones/teclados) o `toggle` (140 interruptores). Mismo aparato en todo el reel. Encajar el clic en el fotograma en
  que el cursor pulsa.
- Pocos y bien elegidos: un efecto en cada entrada (whoosh/swipe en cortes, pop/tap en elementos, stamp en sellos,
  typing en textos, impact en el giro). Nada de sonidos "espontáneos" raros que distraigan (2026-11-16).

## Volúmenes

- Con voz: `cue()` ~0,05–0,2 (la voz manda; bajos pero audibles). Clics ~0,06–0,1.
- Sin voz (él pone música en IG): ~0,2–0,35, sin colchón.
- Mezcla: limitador suave, loudnorm -14 LUFS, pico ≤ -1,5 dB, sin distorsión → `public/mix/<tema>.wav`.
- Cortes naturales, nada de golpes de volumen.
