"""Tiempos de movil-robado (N02), con la voz ya grabada.

Uso (desde proyecto/):  .venv/bin/python tools/reels/movil-robado/tiempos.py
Lee:      2026-12-29_movil-robado/audios/n1..n9.mp3 y palabras.json (segundos de cada palabra dentro de su mp3), y la despedida de sasser-2004 (n7.mp3)
Escribe:  src/reels/movil-robado/tiempos.json   momentos (t), palabras, cursor de la cuenta atrás, latidos y tensión
          public/voice/movil-robado_narrador.wav
Cada momento cuelga de una palabra: para mover algo se cambia aquí y se repiten pantallas.sh, dormitorio.py, mezcla.py y montar.sh.
"""
import json, os, re, subprocess, unicodedata, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_movil-robado"))
DESPEDIDA = os.path.abspath(os.path.join(ROOT, "../../2026-12-27_sasser-2004/audios/n7.mp3"))
SR, FPS = 44100, 30
TOMAS = tuple(f"n{i}" for i in range(1, 11))
VOZ = json.load(open(os.path.join(W, "audios/palabras.json"), encoding="utf-8"))
VOZ["n10"] = [["Sígueme", 0.10, 0.62], ["en", 0.66, 0.76], ["noticiasde.ia", 0.80, 2.14]]
# cómo se escribe en pantalla lo que en el texto de la voz lleva puntos suspensivos
ESCRITO = {"n2": "Y esa nota que se llama «contraseñas».", "n3": "Ya le ha dado «me gusta» a tu ex."}
# aire que se mete en mitad del silencio que hay detrás de esa palabra: las pausas del chiste. La de «me gusta… a tu ex» no se toca:
# ahí Ricky respira (−44 dB, no es silencio) y ya trae 0,3 s
SILENCIO = [("n2", "llama", 0.12), ("n8", "ladron", 0.32)]
limpia = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()))


def leer(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768


def callados(x, umbral=-48, minimo=0.06):
    """tramos en silencio de verdad (dB bajo el pico): [(desde, hasta)] en segundos. Las respiraciones suenan por encima, así que cuentan como voz"""
    n = SR // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, "same") + 1e-14); q = 20 * np.log10(e / np.abs(x).max()) < umbral
    b = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]]))); return [(a / SR, c / SR) for a, c in zip(b[::2], b[1::2]) if c - a >= minimo * SR]


AUDIO, PALS = {}, {}
for k in TOMAS:
    x = leer(DESPEDIDA if k == "n10" else os.path.join(W, "audios", k + ".mp3")); x = x / np.abs(x).max() * 0.8; C = callados(x); ps = [list(p) for p in VOZ[k]]
    if k in ESCRITO:
        assert len(ESCRITO[k].split()) == len(ps), k
        for p, w in zip(ps, ESCRITO[k].split()): p[0] = w
    for i, p in enumerate(ps):                            # Whisper reparte las pausas a ojo: los bordes que caen dentro de un silencio se llevan a donde de verdad suena
        for a, b in C:
            if a <= p[1] < b: p[1] = b
            if a < p[2] <= b: p[2] = a
        if i and p[1] < ps[i - 1][2]: p[1] = ps[i - 1][2]
        for a, b in C:                                    # un silencio entero dentro de la palabra: se queda en el lado de fuera
            if b - a > 0.2 and p[1] < a and b < p[2]: p[2] = a if a - p[1] > p[2] - b else p[2]
    for t_, w, d in SILENCIO:
        if t_ != k: continue
        i = next(j for j, p in enumerate(ps) if limpia(p[0]) == w); hay = [c for c in C if c[0] <= ps[i][2] + 0.06 and c[1] >= ps[i + 1][1] - 0.06]
        assert hay, f"{k}: detrás de «{w}» no hay silencio de verdad; los que hay: {[(round(a, 2), round(b, 2)) for a, b in C]}, palabras {ps[i:i + 2]}"
        a, b = hay[0]; m, r = int((a + b) / 2 * SR), int(0.010 * SR); v = np.linspace(0, 1, r)
        assert np.sqrt(np.mean(x[m - r:m + r] ** 2)) < 10 ** (-50 / 20), f"{k}: el corte no cae en silencio"
        A, B = x[:m].copy(), x[m:].copy(); A[-r:] *= v[::-1]; B[:r] *= v; x = np.concatenate([A, np.zeros(int(d * SR)), B])
        for p in ps[i + 1:]: p[1] += d; p[2] += d
        print(f"{k}: detrás de «{w}» había {b - a:.2f} s de silencio; ahora {b - a + d:.2f} s")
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


# 1 · el cable, con el hueco del móvil. En «banco» se enciende la hucha
t["ini"] = 0.0
fin1 = pon("n1", 0.20)
t["banco"] = en("n1", "banco")
t["suelta"] = fin1 + 0.10                                  # se te cae el cable y giras: de paso se ve la cola
t["gancho_fin"] = t["suelta"] + 0.58                     # aguanta durante el giro: con 2,1 s no daba tiempo a leerlo. Se va justo antes del subtítulo de la n2
# 2 · abres el portátil: la nota se enciende con su palabra
fin2 = pon("n2", t["suelta"] + 0.62)
t["agarra"] = t["suelta"] + 0.55                          # las yemas llegan al canto de la tapa
t["nota"] = en("n2", "nota") + 0.10
t["clave"] = en("n2", "contraseñas")
# 3 · opciones, y la cuenta atrás de 5 s (regla de Adnan) con la frase de Ricky encima
t["opciones"] = fin2 - 0.12
t["crono"] = round((t["opciones"] + 0.95) * FPS) / FPS
t["respuesta"] = t["crono"] + 5.0
pon("n3", t["crono"] + 0.85)
t["gusta"] = en("n3", "gusta")                            # destello rosa bajo la mantita
# 4 · la respuesta y el porqué. La A no se tacha: «Eso, después»
fin4 = pon("n4", t["respuesta"] + 0.22)
t["linea"] = en("n4", "línea")
# 5 · las dos webs, una por móvil
fin5 = pon("n5", fin4 + 0.42)
t["android"] = t["n5_s"] - 0.10
t["clic_bloquea"] = en("n5", "número", True) - 0.10
t["iphone"] = en("n5", "iPhone") - 0.04
t["clic_apple"] = en("n5", "Apple") + 0.12
# 6 · que esté activado de antes
fin6 = pon("n6", fin5 + 0.36)
t["activa"], t["activado"], t["hoy"] = t["n6_s"] - 0.10, en("n6", "activado"), en("n6", "hoy")
# 7 · la regla, quieta
t["lista"] = fin6 + 0.22
fin7 = pon("n7", t["lista"] + 0.24)
t["vibra"] = fin7 + 0.40                                   # la mantita vibra y se va el marco
# 8 · el gato
t["destapa"] = t["vibra"] + 0.95                           # tirón seco de la mantita
fin8 = pon("n8", t["destapa"] + 0.62)
t["pastilla"], t["pastilla_fin"] = t["destapa"] + 0.55, en("n8", "gato") + 0.10
t["ex_escribe"] = fin8 + 0.32
fin9 = pon("n9", t["ex_escribe"] + 1.25)
t["pata"] = t["ex_escribe"] + 0.62                         # el gato levanta la pata…
t["pata_toca"] = t["n9_s"] - 0.05                          # …y la vuelve a poner encima, sin dejar de mirarte
t["congela"] = fin9 + 0.32
t["pregunta"] = t["congela"] + 0.10
t["fin"] = pon("n10", t["congela"] + 0.45) + 1.0

# el cursor que duda: pasa por las cuatro, cada vez más deprisa. Cae en la B un instante antes del destello
c = t["crono"]
duda = [(c, "A"), (c + 0.95, "C"), (c + 1.70, "B"), (c + 2.45, "A"), (c + 3.00, "D"), (c + 3.45, "A"), (c + 3.85, "C"), (c + 4.20, "B"), (c + 4.50, "A"), (c + 4.75, "D")]
latidos = [c + x for x in (0, 1, 2, 3, 3.5, 4, 4.33, 4.67)]
tension = [(0.0, 0.30), (t["n2_s"], 0.42), (t["opciones"], 0.58), (t["crono"], 0.70), (t["gusta"], 0.84), (t["respuesta"] - 0.9, 0.95), (t["respuesta"] - 0.05, 1.0), (t["respuesta"], 0.0)]

# ---------- comprobaciones ----------
orden = ["ini", "n1_s", "banco", "suelta", "agarra", "gancho_fin", "n2_s", "nota", "clave", "opciones", "crono", "gusta", "respuesta", "linea", "android", "clic_bloquea", "iphone", "clic_apple", "activa", "activado", "hoy", "lista", "n7_s", "vibra", "destapa", "pastilla", "pastilla_fin", "ex_escribe", "pata", "pata_toca", "congela", "pregunta", "n10_s", "fin"]
for a, b in zip(orden, orden[1:]): assert t[a] < t[b], f"{a} ({t[a]:.2f}) no va antes de {b} ({t[b]:.2f})"
huecos = [(TOMAS[i], TOMAS[i + 1], t[TOMAS[i + 1] + "_s"] - t[TOMAS[i] + "_e"]) for i in range(len(TOMAS) - 1)]
assert all(0.1 < h < 4 for *_, h in huecos) and 5 <= t["opciones"] and t["opciones"] + 0.62 <= 7 and abs(t["respuesta"] - t["crono"] - 5) < 1e-6 and t["vibra"] - t["lista"] >= 2.5 and 25 <= t["fin"] <= 42

out = dict(fps=FPS, frames=round(t["fin"] * FPS), t={k: round(v, 4) for k, v in t.items()}, palabras=PAL, duda=[[round(a, 4), o] for a, o in duda], latidos=[round(a, 4) for a in latidos], tension=[[round(a, 4), b] for a, b in tension])
json.dump(out, open(os.path.join(ROOT, "src/reels/movil-robado/tiempos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = int((t["fin"] + 0.5) * SR); b = np.zeros(n); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for k in TOMAS: i = int(round(INI[k] * SR)); a0 = max(0, -i); x = AUDIO[k][a0:]; b[max(0, i):max(0, i) + len(x)] += x[: n - max(0, i)]
with wave.open(os.path.join(ROOT, "public/voice/movil-robado_narrador.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{t['fin']:.2f} s, {out['frames']} fotogramas · huecos sin voz: " + ", ".join(f"{a}-{b} {h:.2f}" for a, b, h in huecos))
for k, v in sorted(t.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v * FPS):5d}  {k}")
