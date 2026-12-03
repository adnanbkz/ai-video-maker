# 04 · Voz y audio

## Regla principal (2026-12-02)

> "De ahora en adelante todos los vídeos los haré con mi voz."

Todos los vídeos nuevos van con **la voz grabada de Adnan**. TTS solo si él lo pide expresamente.

## Cómo graba Adnan

- Lee el texto plano que se le pasa (ver [03-guion.md](03-guion.md)). Puede improvisar: **lo que manda es lo que dijo,
  no el guion**.
- Sube un `.m4a` o `.mov` al chat o a `/mnt/project-files/`.

## Limpieza "gold standard" (2026-11-25: "AUDIO PERFECTO, MÁS ASÍ")

Resultado de referencia: 64 s en bruto → 48 s, respiraciones y huecos fuera, ninguna pausa > 0,18 s, 1,08×,
transcripción comparada antes y después (no falta ninguna palabra), final intacto.

```bash
# 1. A WAV
ffmpeg -i raw.m4a -af adeclip -ar 44100 -ac 1 voice_src/<tema>_raw.wav
# 2. Quitar respiraciones y huecos largos, acelerar 1.08x
THRESH=-32 CLEANGAP=1 python3 tools/tighten.py voice_src/<tema>_raw.wav voice_src/<tema>_tight.wav 1.08 0.3 0.2
# 3. Tope de pausas a 0,18 s
python3 -I tools/voz/pausas.py fix voice_src/<tema>_tight.wav public/voice/<tema>.wav --keep 0.18
python3 -I tools/voz/pausas.py check public/voice/<tema>.wav
# 4. Transcribir bruto Y limpio con faster-whisper small y comparar listas de palabras
```

Reglas de corte:
- **Quitar respiraciones** (son más fuertes que el silencio: un umbral simple las deja).
- **Acortar solo pausas largas de verdad**. Nunca cortar por los huecos entre palabras de Whisper (se come sílabas).
- **Nunca cortar el final.** La última frase entera, con su cola. Escuchar el final antes de mandar.
- Acelerar como mucho 1,1×.
- Quitar frases que se van del tema en tomas en bruto.
- Entre la última frase y el "Sígueme" no más de 0,3 s de aire.

## Aprobación

Mandar `AAAA-MM-DD_<tema>_audio-para-aprobar-tu-voz.m4a` y **esperar su OK antes de renderizar**. Excepción: "hazlo de
una", "no me pidas okey", "dale todo para adelante".

## Transcripción y sincronía

- **faster-whisper** local, modelo `small`, CPU int8, beam 5, `word_timestamps=True`
  (`tools/transcribe_local.py`). Pasarle un array de numpy (la versión de `av` instalada falla al abrir archivos).
  Nunca Scribe de ElevenLabs (~1.000 créditos).
- Escenas y subtítulos se anclan a las palabras reales (`A("palabra", n)`), nunca a segundos a mano ni al guion.
- Corregir "aía" → IA y palabras partidas. Copiar lo que dijo de verdad al guion ("Versión grabada").

## TTS (solo si él la pide)

Se conserva por si acaso. Plan ElevenLabs **Creator**.

- Voz principal: **Emilio** (`ZCh4e9eZSUf41K4cmCEL`) en `eleven_multilingual_v2` (en v3 sale seseo latino). Ajustes
  "cañero" (opción A, 2026-11-22): stability 0.3, similarity 0.8, style 0.5, speaker boost, speed 1.08, vía
  `creative_add_flow_node` + `creative_run_flow_nodes`.
- Segunda voz (historia, documental): **Nico - History & Documentary** (`FXn3GKRRt9FCEyTbrkaL`).
- Reparto cómico (oficina/quiz, eleven_v3, una toma por línea con etiquetas): Marc = Gabriel Blanco
  (`RwzBDEn5f6FIgpAjH9YN`), Sofía = Inés González (`nH81SxhcPaX89XdDlp2m`), hacker = Johnny The Rogue
  (`HMCmDsbKeaSZp5LMOYKR`).
- **Nunca:** Juanjo (`30jLfQdV8RTduXvosh02`, "se escucha FATAL"), acelerar a 1,15×, voces graves tipo Batman, el clon
  instantáneo "Adnan Voz" (`VHmNmg6ehys35HybKK1l`, sonaba mal; si algún día hay clon profesional, probarlo).
- Pronunciación: todo término inglés dicho en inglés (GitHub, deploy, prompt). Siglas con nombres de letra en inglés
  pegados (API "eipi-ái", MCP "emsipí", GPU "yipiú", CEO "si-i-óu"). Excepción: siglas que en España se dicen en
  español (PC "pecé", USB "uesebé", PDF "pedeéfe", GPS, SMS, GTA, NSA, FBI, NASA…). "IA" se escribe "i a".
  Todo texto pasa antes por `tools/voz/pronunciar.py`.
- Pausas: tope duro 0,30 s (0,22 s en el gancho), tomas unidas con `tools/voz/unir_tomas.py`. Sin "…" ni `[pause]`.
  El gancho sin pausas.
- Natural: cada frase en su toma, con emoción; sin acelerar; mandar muestra de 1–2 frases antes de todo.
- Sin trabas: `tools/check_voz.py` después de generar; una palabra rara = regenerar solo esa frase. Escuchar los
  primeros 5 s.
