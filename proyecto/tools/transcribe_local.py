# Transcripción local con Whisper small (faster-whisper), sin ElevenLabs. Ver CLAUDE.md, paso 6.
# Uso: python3 -I tools/transcribe_local.py <carpeta_modelo> public/voice/<tema>.wav voice_src/<tema>.words.json "palabras raras"
import json, sys, os
from faster_whisper import WhisperModel
model_dir, wav, out = sys.argv[1:4]
prompt = sys.argv[4] if len(sys.argv) > 4 else None
import subprocess, numpy as np
raw = subprocess.run(["ffmpeg","-v","error","-i",wav,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32)/32768
m = WhisperModel(model_dir, device="cpu", compute_type="int8")
segs, info = m.transcribe(audio, language=os.environ.get("LANG_VOZ","es"), word_timestamps=True, initial_prompt=prompt, vad_filter=False, beam_size=5)
words = []
for s in segs:
    for w in s.words:
        words.append({"text": w.word.strip(), "type": "word", "start": round(w.start, 3), "end": round(w.end, 3)})
json.dump({"words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(" ".join(w["text"] for w in words))
