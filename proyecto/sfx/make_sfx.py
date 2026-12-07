"""Genera efectos de sonido simples con numpy y los guarda en public/sfx/*.wav.

Uso: python3 sfx/make_sfx.py
"""
import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(7)


def t(dur):
    return np.linspace(0, dur, int(SR * dur), endpoint=False)


def env(n, attack=0.01, release=0.2):
    a = max(1, int(SR * attack))
    r = max(1, int(SR * release))
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] *= np.linspace(1, 0, r)
    return e


def lowpass(x, alpha):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def save(name, x, gain=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, name + ".wav"), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def whoosh(dur=0.6):
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    # barrido del filtro: de oscuro a brillante y de vuelta
    sweep = 0.02 + 0.25 * np.sin(np.linspace(0, np.pi, n))
    y = np.empty(n)
    acc = 0.0
    for i in range(n):
        acc += sweep[i] * (noise[i] - acc)
        y[i] = acc
    return y * np.sin(np.linspace(0, np.pi, n)) ** 2


def impact(dur=1.2):
    tt = t(dur)
    freq = 90 * np.exp(-tt * 3) + 35
    body = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * 3.5)
    click = rng.standard_normal(len(tt)) * np.exp(-tt * 60) * 0.6
    return body + lowpass(click, 0.3)


def alarm(dur=1.6):
    tt = t(dur)
    f = np.where((tt * 4) % 1 < 0.5, 880, 660)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    return lowpass(x, 0.15) * env(len(tt), 0.01, 0.1)


def glitch(dur=0.5):
    n = int(SR * dur)
    x = np.zeros(n)
    pos = 0
    while pos < n:
        seg = int(SR * rng.uniform(0.015, 0.06))
        kind = rng.integers(3)
        tt = np.arange(min(seg, n - pos)) / SR
        if kind == 0:
            x[pos:pos + len(tt)] = rng.standard_normal(len(tt)) * 0.7
        elif kind == 1:
            x[pos:pos + len(tt)] = np.sign(np.sin(2 * np.pi * rng.uniform(200, 2000) * tt))
        pos += seg
    return np.round(x * 4) / 4  # bitcrush


def typing(dur=1.5):
    n = int(SR * dur)
    x = np.zeros(n)
    pos = 0
    while pos < n - 2000:
        k = int(SR * 0.012)
        click = rng.standard_normal(k) * np.exp(-np.arange(k) / (SR * 0.002))
        x[pos:pos + k] += click * rng.uniform(0.5, 1.0)
        pos += int(SR * rng.uniform(0.05, 0.12))
    return lowpass(x, 0.5)


def riser(dur=2.0):
    tt = t(dur)
    f = 200 * (8 ** (tt / dur))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    noise = lowpass(rng.standard_normal(len(tt)), 0.1)
    return (tone * 0.5 + noise * 0.8) * (tt / dur) ** 2 * env(len(tt), 0.01, 0.05)


def ding(dur=1.0):
    tt = t(dur)
    x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1320, 1), (2640, 0.3), (3960, 0.1)])
    return x * np.exp(-tt * 5) * env(len(tt), 0.002, 0.05)


def pop(dur=0.18):
    tt = t(dur)
    f = 300 + 900 * np.exp(-tt * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25)


def tap(dur=0.08):
    tt = t(dur)
    return (np.sin(2 * np.pi * 1800 * tt) * 0.5 + rng.standard_normal(len(tt)) * 0.3) * np.exp(-tt * 90)


def stamp(dur=0.5):
    tt = t(dur)
    thud = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-tt * 8) + 50) / SR) * np.exp(-tt * 12)
    slap = lowpass(rng.standard_normal(len(tt)), 0.4) * np.exp(-tt * 45)
    return thud + slap * 0.8


def flip(dur=0.12):
    tt = t(dur)
    n = rng.standard_normal(len(tt))
    return (n - lowpass(n, 0.2)) * np.sin(np.linspace(0, np.pi, len(tt))) ** 2


def pad(dur=8.0, base=110.0):
    """Colchón ambiental suave (acorde menor con trémolo lento)."""
    tt = t(dur)
    x = sum(np.sin(2 * np.pi * f * tt + np.sin(tt * 0.3 + i)) * a
            for i, (f, a) in enumerate([(base, 1), (base * 1.19, 0.6), (base * 1.5, 0.5), (base * 2, 0.25)]))
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.18 * tt)
    return lowpass(x, 0.08) * env(len(tt), 1.5, 1.5)


def success(dur=0.9):
    tt = t(dur)
    x = np.zeros(len(tt))
    for k, f in enumerate([660, 880, 1320]):
        s0 = int(SR * k * 0.09)
        seg = tt[: len(tt) - s0]
        x[s0:] += np.sin(2 * np.pi * f * seg) * np.exp(-seg * 6)
    return x


def boom(dur=2.5):
    """Impacto grave largo para títulos fuertes."""
    tt = t(dur)
    sub = np.sin(2 * np.pi * np.cumsum(60 * np.exp(-tt * 1.2) + 28) / SR) * np.exp(-tt * 1.6)
    noise = lowpass(rng.standard_normal(len(tt)), 0.05) * np.exp(-tt * 3)
    return sub + noise * 0.6


def siren(dur=2.6):
    """Sirena de ambulancia europea (dos tonos), suave."""
    tt = t(dur)
    f = np.where((tt * 1.6) % 1 < 0.5, 660, 880)
    f = lowpass(f.astype(float), 0.002)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return lowpass(x, 0.3) * env(len(tt), 0.3, 0.6)


def engine(dur=2.0):
    """Zumbido eléctrico de coche que pasa (sube y baja)."""
    tt = t(dur)
    f = 180 + 90 * np.sin(np.pi * tt / dur)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + lowpass(rng.standard_normal(len(tt)), 0.03)
    return x * np.sin(np.pi * tt / dur) ** 2


if __name__ == "__main__":
    for name, fn in [("whoosh", whoosh), ("impact", impact), ("alarm", alarm),
                     ("glitch", glitch), ("typing", typing), ("riser", riser), ("ding", ding),
                     ("pop", pop), ("tap", tap), ("stamp", stamp), ("flip", flip), ("pad", pad),
                     ("success", success), ("boom", boom),
                     ("siren", siren), ("engine", engine)]:
        save(name, fn())
        print("ok", name)
