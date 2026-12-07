# Revisa que la voz TTS no se trabe: transcribe con Whisper medium (palabra a palabra) y compara con el texto del guion.
# Uso: python3 -I tools/check_voz.py <audio> <texto.txt | "texto"> [modelo]
# Marca palabras que no coinciden (repeticiones, sílabas de más: "intelililigencia", "desartificial"). Si sale algo, regenerar ESA frase.
import sys, os, re, difflib, subprocess, unicodedata
import numpy as np
from faster_whisper import WhisperModel
aud, txt = sys.argv[1], sys.argv[2]
if os.path.exists(txt):
    txt = open(txt, encoding="utf-8").read()
mdl = sys.argv[3] if len(sys.argv) > 3 else "medium"
def n(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)
NUM = {"85000": "ochentaycincomil", "60": "sesenta", "50": "cincuenta", "5": "cinco", "ia": "ia"}
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", aud, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
m = WhisperModel(mdl, device="cpu", compute_type="int8")
segs, _ = m.transcribe(a, language=os.environ.get("LANG_VOZ","es"), word_timestamps=True, beam_size=5, condition_on_previous_text=False)
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
H = [n(w[0]) for w in heard]
H = [NUM.get(h, h) for h in H]
S = [n(w) for w in txt.split() if n(w)]
bad = 0
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, S, H, autojunk=False).get_opcodes():
    if op == "equal":
        continue
    t0 = heard[j1][1] if j1 < len(heard) else heard[-1][2]
    print(f"[{op}] {t0:6.2f}s  guion: {' '.join(S[i1:i2])!r:40}  oído: {' '.join(w[0] for w in heard[j1:j2])!r}")
    bad += 1
print("OK, sin trabas" if not bad else f"{bad} diferencias: revisar")
