# sfx/

- `lib/`: ~1.000 efectos CC0 por categorías (`whoosh`, `tap`, `click`, `impact`…), con `catalogo.json`. `usados.json` evita
  repetir los de los últimos reels: no borrarlo.
- Se usan con `cue(t, "categoría", volumen)` en la mezcla, no a mano.
- `build_lib.py` e `import_button_sounds.py` amplían el banco; `make_sfx*.py` crean sonidos sintéticos. Solo CC0.
