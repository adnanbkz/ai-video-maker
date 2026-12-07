# Monta la pista de voz del reel Oficina a partir de las tomas de Emilio y Laura (2026-11-11).
# Cada pieza = (voz, inicio, fin, quién, hueco_antes). Velocidad 1.08 (regla: máx 1.1). Huecos limpios.
import json, subprocess, numpy as np, sys
SR = 44100; SPEED = 1.08
def load(v):
    raw = subprocess.run(["ffmpeg","-v","error","-i",f"voice_src/ofi_{v}.wav","-filter:a",f"atempo={SPEED}","-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
A = {"emilio": load("emilio"), "laura": load("laura")}
W = {v: json.load(open(f"voice_src/ofi_{v}.words.json")) for v in A}
P = [  # voz, ini, fin (s en la toma original), quién, hueco antes (s)
    ("emilio", 0.00, 3.20, "narrador", 0.0),
    ("laura", 0.00, 1.95, "laura", 0.22),
    ("emilio", 3.80, 6.40, "tu", 0.22),
    ("laura", 2.20, 5.75, "laura", 0.22),
    ("emilio", 6.92, 7.92, "narrador", 0.25),
    ("emilio", 8.74, 11.32, "narrador", 5.05),   # cuenta atrás 5..1 en silencio
    ("emilio", 11.80, 15.86, "narrador", 0.25),
    ("emilio", 16.20, 20.56, "narrador", 0.25),
    ("emilio", 21.08, 25.10, "narrador", 0.25),
    ("emilio", 25.55, 29.40, "narrador", 0.35),
]
out = []; words = []; segs = []; t = 0.0
for v, a, b, who, gap in P:
    t += gap
    i0, i1 = int(a / SPEED * SR), int(b / SPEED * SR)
    clip = A[v][i0:i1].copy()
    f = int(0.012 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    out.append(np.zeros(int(gap * SR), np.float32)); out.append(clip)
    for w in W[v]:
        if w["start"] >= a - 0.02 and w["end"] <= b + 0.05:
            words.append({"w": w["w"], "start": round(t + (w["start"] - a) / SPEED, 3), "end": round(t + (w["end"] - a) / SPEED, 3), "who": who})
    segs.append({"who": who, "from": round(t, 3), "to": round(t + len(clip) / SR, 3)})
    t += len(clip) / SR
out.append(np.zeros(int(1.6 * SR), np.float32))
y = np.concatenate(out)
pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-16:TP=-1.5","-ar","44100","public/voice/oficina.wav"], input=pcm, check=True)
dur = len(y) / SR
json.dump({"duration": round(dur, 3), "words": words, "segs": segs}, open("src/oficina.timing.json", "w"), ensure_ascii=False, indent=1)
print("dur", round(dur, 2)); [print(s) for s in segs]
