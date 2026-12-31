"""Tiempos de whatsapp-madre (N01), con la voz ya grabada.

Uso (desde proyecto/):  .venv/bin/python tools/reels/whatsapp-madre/tiempos.py
Lee:      2026-12-29_whatsapp-madre/audios/n1..n7.mp3 y palabras.json (segundos de cada palabra dentro de su mp3), y la despedida de sasser-2004 (n7.mp3)
Escribe:  src/reels/whatsapp-madre/tiempos.json   momentos (t), palabras, vibraciones, cursor de la cuenta atrás, cifras, tonos, sílabas del murmullo y tensión
          public/voice/whatsapp-madre_narrador.wav
Cada momento cuelga de una palabra: para mover algo se cambia aquí y se repiten pantallas.sh, escena.py, mezcla.py y montar.sh.
"""
import json, os, re, subprocess, unicodedata, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_whatsapp-madre"))
DESPEDIDA = os.path.abspath(os.path.join(ROOT, "../../2026-12-27_sasser-2004/audios/n7.mp3"))
SR, FPS = 44100, 30
TOMAS = ("n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8")
VOZ = json.load(open(os.path.join(W, "audios/palabras.json"), encoding="utf-8"))
VOZ["n8"] = [["Sígueme", 0.10, 0.62], ["en", 0.66, 0.76], ["noticiasde.ia", 0.80, 2.14]]
SILENCIO = [("n7", "dinero…", 0.50)]                      # aire que se mete en mitad del silencio que hay detrás de esa palabra: la pausa del chiste (0,5 → 1,0 s)
limpia = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()))


def leer(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768


def callados(x, umbral=-48, minimo=0.06):
    """tramos en silencio de verdad (dB bajo el pico): [(desde, hasta)] en segundos. Las respiraciones suenan por encima, así que cuentan como voz"""
    n = SR // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, "same") + 1e-14); q = 20 * np.log10(e / np.abs(x).max()) < umbral
    b = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]]))); return [(a / SR, c / SR) for a, c in zip(b[::2], b[1::2]) if c - a >= minimo * SR]


AUDIO, PALS = {}, {}
for k in TOMAS:
    x = leer(DESPEDIDA if k == "n8" else os.path.join(W, "audios", k + ".mp3")); x = x / np.abs(x).max() * 0.8; C = callados(x); ps = [list(p) for p in VOZ[k]]
    for i, p in enumerate(ps):                            # Whisper reparte las pausas a ojo: los bordes que caen dentro de un silencio se llevan a donde de verdad suena
        for a, b in C:
            if a <= p[1] < b: p[1] = b
            if a < p[2] <= b: p[2] = a
        if i and p[1] < ps[i - 1][2]: p[1] = ps[i - 1][2]
        for a, b in C:                                    # un silencio entero dentro de la palabra: se queda en el lado de fuera
            if b - a > 0.2 and p[1] < a and b < p[2]: p[2] = a if a - p[1] > p[2] - b else p[2]
    for t_, w, d in SILENCIO:
        if t_ != k: continue
        i = next(j for j, p in enumerate(ps) if p[0] == w); a, b = next(c for c in C if c[0] <= ps[i][2] + 0.02 and c[1] >= ps[i + 1][1] - 0.02)
        m, r = int((a + b) / 2 * SR), int(0.010 * SR); v = np.linspace(0, 1, r)
        assert np.sqrt(np.mean(x[m - r:m + r] ** 2)) < 10 ** (-55 / 20), f"{k}: el corte no cae en silencio"
        A, B = x[:m].copy(), x[m:].copy(); A[-r:] *= v[::-1]; B[:r] *= v; x = np.concatenate([A, np.zeros(int(d * SR)), B])
        for p in ps[i + 1:]: p[1] += d; p[2] += d
    AUDIO[k], PALS[k] = x, ps

t, INI, PAL = {}, {}, []


def pon(k, s):
    """la primera palabra de la toma k empieza a oírse en el segundo s; devuelve dónde acaba la última"""
    INI[k] = s - PALS[k][0][1]
    PAL.extend(dict(toma=k, w=p, s=round(INI[k] + a, 3), e=round(INI[k] + b, 3)) for p, a, b in PALS[k])
    t[k + "_s"], t[k + "_e"] = s, INI[k] + PALS[k][-1][2]
    return t[k + "_e"]


def en(k, w, fin=False):
    return next(p["e" if fin else "s"] for p in PAL if p["toma"] == k and limpia(p["w"]) == limpia(w))


# 1 · el título: un emoji por golpe de voz
t["inicio"] = 0.0
t["gancho_fin"] = pon("n1", 0.15)
t["emoji1"], t["emoji2"], t["emoji3"] = en("n1", "que"), en("n1", "Hasta"), en("n1", "emojis")
# 2 · «Es su número»: el índice toca el nombre. «Y tiene prisa»: vibra otra vez
fin2 = pon("n2", t["gancho_fin"] + 0.25)
t["bizum"], t["prisa"] = t["n2_s"], en("n2", "tiene")
t["toca"] = en("n2", "número") + 0.16
# 3 · opciones, y la cuenta atrás de 5 s (regla de Adnan) con la frase de Ricky encima
t["opciones"] = fin2 + 0.08
t["crono"] = round((t["opciones"] + 0.9) * FPS) / FPS
t["respuesta"] = t["crono"] + 5.0
pon("n3", t["crono"] + 0.3)
t["carino"] = en("n3", "segundos", True) + 0.05            # en la pausa de «Cinco segundos.»
t["cierra"] = en("n3", "espera", True) + 0.12              # «una madre no espera» → ¡¡Que cierra!!
# 4 · la respuesta. El retrato se da la vuelta y el ladrón pone su excusa: se queda para leerla
pon("n4", t["respuesta"] + 0.2)
t["marco_fuera"], t["ladron"] = en("n4", "En"), en("n4", "contesta")
t["excusa"] = en("n4", "ladrón") + 0.02
# 5 · las seis cifras, de una en una; con la sexta le cae la peluca
fin5 = pon("n5", t["n4_e"] + 1.30)
t["cuenta"], t["cifras"] = t["n5_s"] - 0.12, en("n5", "código")
VUELA = 0.23
CIFRAS = [t["cifras"] + i * (fin5 - VUELA - t["cifras"]) / 5 for i in range(6)]
t["peluca"] = CIFRAS[-1] + VUELA + 0.30                    # le aterriza en la cabeza
# 6 · la regla, quieta hasta que tu madre descuelga. En «llamas», el pulgar llama desde el teléfono
fin6 = pon("n6", t["peluca"] + 0.75)
t["regla"], t["llama"] = t["n6_s"] - 0.10, en("n6", "llamas") + 0.10
t["descuelga"] = fin6 + 0.45
# 7 · la de verdad. El murmullo se calla en «táperes»
pon("n7", t["descuelga"] + 0.95)
t["baja"], t["foco"], t["te_pide"], t["taperes"] = t["n7_s"], en("n7", "dinero", True), next(p["s"] for p in PAL if p["toma"] == "n7" and p["w"] == "Te"), en("n7", "táperes")
t["calla"] = t["taperes"] - 0.06
# 8 · la tapa: resbala hacia ti, da en el canto de la cómoda y acaba en el suelo
t["tapa"] = t["n7_e"] + 0.30
t["clac1"] = t["tapa"] + 0.24 + 0.42                      # resbala y cae un metro
t["clac2"], t["clac3"] = t["clac1"] + 0.50, t["clac1"] + 0.76
t["congela"] = t["clac3"] + 0.62                        # la tapa deja de bailar y, casi medio segundo, nada
t["fin"] = pon("n8", t["congela"] + 0.45) + 1.0

vibra = [(t[k], t[k] + 0.32) for k in ("inicio", "emoji1", "emoji2", "emoji3", "bizum", "prisa", "carino", "cierra", "excusa")]
c = t["crono"]
duda = [(c, "A"), (c + 0.95, "C"), (c + 1.75, "A"), (c + 2.45, "D"), (c + 3.00, "C"), (c + 3.45, "A"), (c + 3.85, "B"), (c + 4.20, "D"), (c + 4.50, "A"), (c + 4.75, "C")]
# tono de línea: tuu… tuu… (el de verdad es 1,5 s cada 4,5; aquí, más corto, para que se oigan dos antes de que descuelgue)
tonos = []; s = t["llama"] + 0.35
while s + 0.6 < t["descuelga"]: tonos.append((s, min(s + 1.0, t["descuelga"] - 0.05))); s += 2.0
# murmullo de auricular: sílabas (segundo, dura, tono en semitonos, fuerza, vocal). Lo usan el sonido y el aro del retrato
rnd = np.random.default_rng(14); silabas = []; s = t["descuelga"] + 0.12; k = 0
while s < t["calla"] - 0.09:
    n = int(rnd.integers(5, 10)); m = rnd.uniform(1, 3)     # una regañina: frases que empiezan arriba, bajan y rematan con un golpe
    for i in range(n):
        d = float(rnd.uniform(0.085, 0.135)) * (1.5 if i == n - 1 else 1)
        if s + d > t["calla"]: break
        silabas.append((s, d, float(m + 3.0 * np.sin(np.pi * i / n) - 3.5 * i / n + (3.0 if i == n - 2 else 0) + rnd.uniform(-0.8, 0.8)), float(rnd.uniform(0.65, 1.0)) * (1.15 if i == n - 2 else 1), int(rnd.integers(0, 5)))); s += d + float(rnd.uniform(0.012, 0.035))
    s += float(rnd.uniform(0.09, 0.17)); k += 1
tension = [(0.0, 0.30), (t["bizum"], 0.45), (t["opciones"], 0.60), (t["crono"], 0.75), (t["crono"] + 2.5, 0.87), (t["respuesta"] - 1.2, 0.95), (t["respuesta"] - 0.05, 1.0), (t["respuesta"], 0.0)]

# ---------- comprobaciones ----------
orden = ["inicio", "emoji1", "emoji2", "emoji3", "gancho_fin", "bizum", "toca", "prisa", "opciones", "crono", "carino", "cierra", "respuesta", "marco_fuera", "ladron", "excusa", "cuenta", "cifras", "peluca", "regla", "llama", "descuelga", "baja", "foco", "te_pide", "calla", "taperes", "tapa", "clac1", "clac2", "clac3", "congela", "fin"]
for a, b in zip(orden, orden[1:]): assert t[a] < t[b], f"{a} ({t[a]:.2f}) no va antes de {b} ({t[b]:.2f})"
huecos = [(TOMAS[i], TOMAS[i + 1], t[TOMAS[i + 1] + "_s"] - t[TOMAS[i] + "_e"]) for i in range(len(TOMAS) - 1)]
assert all(0.1 < h < 4 for *_, h in huecos) and 5 <= t["opciones"] and t["opciones"] + 0.62 <= 7 and abs(t["respuesta"] - t["crono"] - 5) < 1e-6 and t["descuelga"] - t["regla"] >= 2.5 and 25 <= t["fin"] <= 42

out = dict(fps=FPS, frames=round(t["fin"] * FPS), t={k: round(v, 4) for k, v in t.items()}, palabras=PAL, vibra=[[round(a, 4), round(b, 4)] for a, b in vibra], duda=[[round(a, 4), o] for a, o in duda],
           cifras=[round(a, 4) for a in CIFRAS], vuela=VUELA, tonos=[[round(a, 4), round(b, 4)] for a, b in tonos], silabas=[[round(a, 3), round(b, 3), round(m, 2), round(g, 2), v] for a, b, m, g, v in silabas], tension=[[round(a, 4), b] for a, b in tension])
json.dump(out, open(os.path.join(ROOT, "src/reels/whatsapp-madre/tiempos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = int((t["fin"] + 0.5) * SR); b = np.zeros(n); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for k in TOMAS: i = int(round(INI[k] * SR)); a0 = max(0, -i); x = AUDIO[k][a0:]; b[max(0, i):max(0, i) + len(x)] += x[: n - max(0, i)]
with wave.open(os.path.join(ROOT, "public/voice/whatsapp-madre_narrador.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{t['fin']:.2f} s, {out['frames']} fotogramas · huecos sin voz: " + ", ".join(f"{a}-{b} {h:.2f}" for a, b, h in huecos))
for k, v in sorted(t.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v * FPS):5d}  {k}")
