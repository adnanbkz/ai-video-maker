"""Variantes sintéticas aleatorias (whoosh, riser, glitch, typing) para que nunca suenen igual.
Uso: python3 sfx/make_sfx_variantes.py  -> public/sfx/lib/<cat>/<cat>_sNN.wav"""
import os, sys, wave
import numpy as np
SR = 44100
LIB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "public/sfx/lib")
rng = np.random.default_rng(2026)
def save(cat, n, x, peak):
    x = x / (np.abs(x).max() + 1e-9) * peak
    os.makedirs(os.path.join(LIB, cat), exist_ok=True)
    with wave.open(os.path.join(LIB, cat, f"{cat}_s{n:02d}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
def bandnoise(n, f_lo, f_hi):
    """ruido filtrado con banda que se mueve (filtro por FFT a trozos)"""
    out = np.zeros(n); hop = 1024
    for i in range(0, n, hop):
        k = i / n
        c = f_lo + (f_hi - f_lo) * k
        seg = rng.standard_normal(hop * 2)
        F = np.fft.rfft(seg); fr = np.fft.rfftfreq(len(seg), 1 / SR)
        F *= np.exp(-((np.log(fr + 1) - np.log(c)) ** 2) / 0.35)
        s = np.fft.irfft(F)[:hop] * np.hanning(hop * 2)[:hop] * 2
        out[i:i + hop] += s[: max(0, min(hop, n - i))]
    return out
for i in range(1, 25):  # whoosh
    d = rng.uniform(0.3, 1.1); n = int(d * SR); t = np.linspace(0, 1, n)
    lo, hi = rng.uniform(250, 900), rng.uniform(1800, 7000)
    if rng.random() < 0.5: lo, hi = hi, lo
    x = bandnoise(n, lo, hi)
    p = rng.uniform(0.35, 0.7); env = np.where(t < p, (t / p) ** 2, ((1 - t) / (1 - p)) ** 1.5)
    x *= env
    if rng.random() < 0.4: x += 0.25 * np.sin(2 * np.pi * np.cumsum(np.linspace(90, 40, n)) / SR) * env
    save("whoosh", i, x, 0.8)
for i in range(1, 13):  # riser
    d = rng.uniform(1.0, 3.0); n = int(d * SR); t = np.linspace(0, 1, n)
    f0, f1 = rng.uniform(120, 300), rng.uniform(800, 2400)
    tone = np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t ** rng.uniform(1, 2.5))) / SR)
    x = tone * rng.uniform(0.2, 0.6) + bandnoise(n, 400, rng.uniform(3000, 8000)) * rng.uniform(0.5, 1)
    x *= t ** rng.uniform(1.5, 3); x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    save("riser", i, x, 0.75)
for i in range(1, 17):  # glitch
    d = rng.uniform(0.15, 0.6); n = int(d * SR); x = np.zeros(n); pos = 0
    while pos < n:
        L = int(rng.uniform(0.01, 0.06) * SR); kind = rng.integers(3)
        if kind == 0: s = rng.standard_normal(L)
        elif kind == 1: s = np.sign(np.sin(2 * np.pi * rng.uniform(200, 3000) * np.arange(L) / SR))
        else: s = np.repeat(rng.uniform(-1, 1, L // 40 + 1), 40)[:L]
        s *= rng.uniform(0.3, 1) * (rng.random() > 0.2)
        x[pos:pos + L] = s[: n - pos]; pos += L
    bits = rng.integers(3, 7); x = np.round(x * 2 ** bits) / 2 ** bits
    save("glitch", i, x, 0.6)
for i in range(1, 9):  # typing: ráfagas de teclas sintéticas
    d = rng.uniform(1.0, 2.5); n = int(d * SR); x = np.zeros(n); pos = int(0.01 * SR)
    while pos < n - 2000:
        L = int(0.025 * SR); k = rng.standard_normal(L) * np.exp(-np.arange(L) / (SR * rng.uniform(0.003, 0.008)))
        k += 0.4 * np.sin(2 * np.pi * rng.uniform(1500, 3500) * np.arange(L) / SR) * np.exp(-np.arange(L) / (SR * 0.004))
        x[pos:pos + L] += k * rng.uniform(0.5, 1); pos += int(rng.uniform(0.06, 0.18) * SR)
    save("typing", i, x, 0.5)
print("ok", LIB)
