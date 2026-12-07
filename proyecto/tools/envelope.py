"""Envolvente de la voz por fotograma (30 fps), 0..1, para mover la boca de la mascota.
Uso: python3 tools/envelope.py public/voice/<tema>.wav src/<tema>.env.json
"""
import json, sys, wave
import numpy as np

wav, out = sys.argv[1:3]
with wave.open(wav) as w:
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
hop = sr // 30
n = len(x) // hop + 1
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
db = 20 * np.log10(rms)
ref = np.percentile(db, 95)
v = np.clip((db - (ref - 16)) / 14, 0, 1)
# suavizado: sube rápido, baja algo más lento
o = np.zeros_like(v)
for i in range(n):
    p = o[i - 1] if i else 0
    o[i] = p + (v[i] - p) * (0.7 if v[i] > p else 0.45)
json.dump([round(float(a), 2) for a in o], open(out, "w"))
print(n, "frames", float(o.mean()))
