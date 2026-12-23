"""Sustituye la frase de NeuralBench del audio limpio por la toma regrabada (Adnan, 2026-12-12).
Corte en silencios reales (silencedetect -40 dB), no en huecos de Whisper. Pausas resultantes ~0,18 s.
Uso: python3 tools/reels/empalme_frase_universalbrain.py base.wav frase.wav out.wav"""
import sys, wave, numpy as np
base, frase, out = sys.argv[1:4]
def rd(f):
    with wave.open(f) as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2
        return w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64)
sr, b = rd(base); sr2, f = rd(frase); assert sr == sr2
S = lambda t: int(round(t * sr))
CUT_A = 32.010   # mitad del silencio 31.934-32.086 tras "venga."
CUT_B = 37.040   # inicio del silencio 37.040-37.175 antes de "Y su gran resultado"
F_END = 4.750    # cola de la toma nueva (voz hasta 4.693)
fade = S(0.008)
def fo(x): x = x.copy(); x[-fade:] *= np.linspace(1, 0, fade); return x
def fi(x): x = x.copy(); x[:fade] *= np.linspace(0, 1, fade); return x
A = fo(b[:S(CUT_A)])
F = fi(fo(f[:S(F_END)]))
B = fi(b[S(CUT_B):])
gap1 = np.zeros(S(0.18 - (CUT_A - 31.934) - 0.02))   # silencio de A + 20 ms previos de la toma = 0,18
y = np.concatenate([A, gap1, F, B])
with wave.open(out, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
print(f"{len(b)/sr:.2f}s -> {len(y)/sr:.2f}s")
