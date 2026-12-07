"""Tono de alerta tipo ES-Alert / EU-Alert (853 Hz + 960 Hz a la vez, a pulsos) para el vídeo de ES-Alert.
Uso: python3 sfx/make_sfx_esalert.py  -> public/sfx/esalert.wav
"""
import os, wave
import numpy as np

SR = 44100
dur = 2.2
t = np.arange(int(dur * SR)) / SR
x = 0.5 * np.sin(2 * np.pi * 853 * t) + 0.5 * np.sin(2 * np.pi * 960 * t)
# pulsos: 0.45 s sonando, 0.15 s silencio, con bordes suaves
gate = ((t % 0.6) < 0.45).astype(float)
k = int(0.01 * SR)
gate = np.convolve(gate, np.ones(k) / k, mode="same")
x *= gate
x[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
x = x / np.max(np.abs(x)) * 0.8
out = os.path.join(os.path.dirname(__file__), "..", "public/sfx/esalert.wav")
with wave.open(out, "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes())
print("ok", out)
