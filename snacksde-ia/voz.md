# Voz y sonido

## Voz

| | |
|---|---|
| Voz | **Laura López** (`yiWEefwu5z3DQCM79clN`), elegida por Adnan el 2026-12-29: "esa es perfecta, el entusiasmo que tiene" |
| Modelo | `eleven_v4`, `language_code: es` |
| Ritmo | Siempre rápido: "ahora hay mucho brainrot". Una voz lenta no vale |

1. Genera el guion con sus [etiquetas de emoción](guion.md) y escúchalo entero. Si falla una frase, se repite solo esa:
   cada toma gasta créditos.
2. Saca los tiempos de cada palabra. ElevenLabs los da con la toma; si no, desde `proyecto/`:

   ```bash
   python3 -I tools/transcribe_local.py <carpeta_modelo> toma.mp3 palabras.json "palabras raras del guion"
   ```

   Corrige lo que transcriba mal y deja las cifras como deben salir en el subtítulo ("85.000"). El formato está en
   [plantilla/palabras-ejemplo.json](plantilla/palabras-ejemplo.json).
3. Desde la raíz del repo:

   ```bash
   snacksde-ia/herramientas/nuevo.sh <tema>
   python3 snacksde-ia/herramientas/voz.py <tema> toma.mp3 palabras.json musica-suave.wav
   ```

`voz.py` deja las pausas en 0,14 s en el gancho y 0,16 s en el resto, recoloca los tiempos y hace la mezcla. Si aun así
va lenta, `--vel 1.05` (máximo 1,1).

## Sonido

- **Música suave 18 dB por debajo de la voz, y nada más.** Es la mezcla que Adnan dio por perfecta el 2026-12-23.
- Resultado: -14 LUFS, pico por debajo de -1,5 dB. `voz.py` imprime los dos.
- Canción nueva: instrumental, y pasada por `musica_suave.py`, que le quita bombo, platillos y pulsos.
