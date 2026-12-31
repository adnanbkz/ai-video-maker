"""Tiempos de bizum-150 (N07), con las voces grabadas el 30-12-2026.   Uso (desde proyecto/):  .venv/bin/python tools/reels/bizum-150/tiempos.py

Lee:      W/audios/n1..n7.mp3 y palabras.json (segundos de cada palabra dentro de su mp3) y la despedida de 2026-12-27_sasser-2004/audios/n7.mp3 (aquí, n8)
Escribe:  src/reels/bizum-150/tiempos.json     momentos (t), palabras, vibraciones, mensajes, gestos del dedo, cursor de la cuenta atrás y tensión de la música
          public/voice/bizum-150_narrador.wav  la voz entera, colocada
Todo cuelga de una palabra: si cambia una toma o un AIRE, se repiten tiempos.py, pantallas.sh, las dos escenas, mezcla.py y montar.sh.
"""
import json, os, re, subprocess, unicodedata, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
VIDEOS = os.path.abspath(os.path.join(ROOT, "../.."))
W = os.path.join(VIDEOS, "2026-12-29_bizum-150")
FPS, SR = 30, 44100
MP3 = {k: os.path.join(W, "audios", f"{k}.mp3") for k in ("n1", "n2", "n3", "n4", "n5", "n6", "n7")}
MP3["n8"] = os.path.join(VIDEOS, "2026-12-27_sasser-2004", "audios", "n7.mp3")
VOZ = json.load(open(os.path.join(W, "audios", "palabras.json"), encoding="utf-8"))
VOZ["n8"] = [["Sígueme", 0.06, 0.52], ["en", 0.52, 0.64], ["noticiasde.ia", 0.64, 2.16]]
# Silencio que se mete DENTRO de una toma: {toma: [(segundo del mp3 donde se abre, cuánto)]}. Solo en silencio de estudio (−80 dB), con fundidos de 10 ms.
# Las pausas de los chistes ya venían bien en las tomas (antes de «Ya» 0,41 · de «nada» 0,42 con su aire · de «Por seguridad» 0,53): solo se abren un poco las dos de la sorpresa.
AIRE = {"n4": [(3.88, 0.15), (5.34, 0.20)]}      # «…otra vez: | no te los manda…» y «…manda… | te los pide.»
limpia = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()))


def leer(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768


def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-7)


def con_aire(k):
    """la toma con sus silencios de más, sus palabras recolocadas y dónde empieza y acaba lo que se oye (respiración incluida)"""
    x = leer(MP3[k]); r = int(.010 * SR); mas = 0.0; pal = [list(p) for p in VOZ[k]]
    for s, d in AIRE.get(k, []):
        i = int((s + mas) * SR)
        assert db(x[i - 3 * r:i + 3 * r]) < -78, f"{k}: en {s} s no hay silencio de verdad ({db(x[i - 3 * r:i + 3 * r]):.0f} dB)"
        a, b = x[:i].copy(), x[i:].copy(); a[-r:] *= np.linspace(1, 0, r); b[:r] *= np.linspace(0, 1, r)
        x = np.concatenate([a, np.zeros(int(d * SR)), b])
        for p in pal:
            if p[1] >= s + mas: p[1] += d; p[2] += d
        mas += d
    n = 220; e = np.array([db(x[i:i + n]) for i in range(0, len(x) - n, n)]); on = np.where(e > -58)[0]
    return x, pal, on[0] * n / SR, (on[-1] + 1) * n / SR


TOMA = {k: con_aire(k) for k in MP3}
PAL, t, INI = [], {}, {}


def di(k, s):
    """la toma k empieza a OÍRSE en el segundo s; devuelve cuándo se calla"""
    x, pal, a, b = TOMA[k]; INI[k] = s - a
    PAL.extend(dict(toma=k, w=w, s=round(INI[k] + p, 3), e=round(INI[k] + q, 3)) for w, p, q in pal)
    t[k + "_s"], t[k + "_e"] = s, INI[k] + b
    return t[k + "_e"]


def en(k, w, n=0, fin=False):
    """cuándo se dice la palabra w de la toma k (n = cuál, si sale varias veces)"""
    return [p["e" if fin else "s"] for p in PAL if p["toma"] == k and limpia(p["w"]) == limpia(w)][n]


f_ = lambda s: round(s * FPS) / FPS                     # al fotograma
t["inicio"] = 0.0
fin1 = di("n1", 0.20)
t["frena"] = f_(en("n1", "Ya"))                         # el dedo se para a un dedo del botón
t["gancho_fin"] = f_(fin1 + .07)
t["msj1"] = f_(fin1 + .13)                              # «Me he equivocado. ¿Me lo devuelves?»
fin2 = di("n2", t["msj1"] + .40)
t["msj2"] = f_(en("n2", "abuela") + .22)                # «Es de mi abuela»
t["opciones"] = f_(fin2 + .07)
t["crono"] = t["opciones"] + 33 / FPS                   # las cuatro ya se han leído
t["respuesta"] = t["crono"] + 5.0                       # regla de Adnan: cuenta atrás de 5 s
fin3 = di("n3", t["crono"] + .25)
t["msj3"], t["msj4"] = f_(t["n3_s"] + .03), f_(en("n3", "audio"))     # «¿Hola?» · «Audio · 4:00» (y el café deja de echar humo)
fin4 = di("n4", t["respuesta"] + .20)
t["cuenta"] = f_(en("n4", "cuenta") - .02)              # el dedo ya ha pasado a tu cuenta
t["cero"] = f_(en("n4", "nada"))                        # 0 €
t["lees"] = f_(en("n4", "lees") + .05)                  # vuelta a la tarjeta de antes; se va el marco y entra la cámara
t["solicitud"] = f_(en("n4", "no"))                     # «Solicitud» se pone roja y crece
t["pagas"] = f_(en("n4", "te", 1))                      # PAGAS TÚ
t["abre_x"] = f_(en("n4", "pide") + .10)                # la ✕ se abre: RECHAZAR
t["rechaza1"] = f_(en("n4", "pide") + .62)              # el dedo la toca; sello
fin5 = di("n5", fin4 + .80)
t["entrado"] = f_(en("n5", "sí", 1) + .06)                 # otra pantalla: HA ENTRADO +150 €
t["tampoco"], t["robado"] = f_(en("n5", "Tampoco")), f_(en("n5", "robado") + .05)
t["regla"] = f_(fin5 + .08)
fin6 = di("n6", t["regla"] + .15)
t["banco"] = f_(en("n6", "tu") - .08)                   # pantalla de tu banco
t["llama"] = f_(en("n6", "banco") + .18)                # el dedo toca el botón: Llamando…
t["ding"] = f_(fin6 + .35)                              # el mismo aviso del segundo 0, ahora de José
fin7 = di("n7", t["ding"] + .55)
t["rechaza2"] = f_(en("n7", "rechazas") + .12)          # sin dudar ni un segundo
t["corte_jose"] = f_(fin7 + .12)
t["te_mira"], t["cae_vaso"] = f_(t["corte_jose"] + .8), f_(t["corte_jose"] + 1.3)
t["congela"] = f_(t["corte_jose"] + 1.9)
t["fin"] = f_(di("n8", t["congela"] + 1.25) + 1.0)      # el vaso bota y rueda (0,7 s), medio segundo sin nada, la despedida y 1 s quieto

# ---------- el móvil vibra ----------
vibra = [(t[k], t[k] + d) for k, d in (("inicio", 0.75), ("msj1", 0.32), ("msj2", 0.32), ("msj3", 0.32), ("msj4", 0.32), ("tampoco", 0.32), ("ding", 0.55))]
# ---------- por dónde va el cursor (y lo que duda el dedo) en la cuenta atrás ----------
c = t["crono"]
duda = [(c, "B"), (c + 0.95, "A"), (c + 1.75, "B"), (c + 2.45, "C"), (c + 3.00, "B"), (c + 3.45, "D"), (c + 3.85, "A"), (c + 4.20, "B"), (c + 4.50, "C"), (c + 4.75, "B")]
# ---------- el dedo sobre el cristal: los usan las pantallas (la página sigue al dedo) y la escena (el dedo). x, y en la pantalla de 900×1800 ----------
DESLIZA = 7 / FPS                                       # lo que está el dedo apoyado
gestos = [dict(tipo="pasa", a=t[k] - 9 / FPS, b=t[k] - 9 / FPS + DESLIZA, x0=x0, x1=x1, y=1395) for k, x0, x1 in (("cuenta", 700, 310), ("lees", 330, 720), ("entrado", 700, 310), ("banco", 700, 310))]
gestos += [dict(tipo="toca", a=t[k], b=t[k] + 3 / FPS, x0=x, x1=x, y=y) for k, x, y in (("rechaza1", 640, 1104), ("llama", 520, 1012), ("rechaza2", 206, 1078))]
gestos.sort(key=lambda g: g["a"])
tension = [(0.0, .30), (t["n2_s"], .42), (t["opciones"], .60), (t["crono"], .75), (t["crono"] + 2.5, .86), (t["respuesta"] - 1.2, .95), (t["respuesta"] - .05, 1.0), (t["respuesta"], 0.0)]

# ---------- comprobaciones ----------
orden = [f"n{i}" for i in range(1, 9)]
for a, b in zip(orden, orden[1:]):
    h = t[b + "_s"] - t[a + "_e"]; assert .1 < h < 4, f"{h:.2f} s entre {a} y {b}"
    print(f"  sin voz {a} → {b}: {h:.2f} s")
l = ["inicio", "frena", "gancho_fin", "msj1", "msj2", "opciones", "crono", "msj3", "msj4", "respuesta", "cuenta", "cero", "lees", "solicitud", "pagas", "abre_x", "rechaza1", "entrado", "tampoco", "robado", "regla", "banco", "llama", "ding", "rechaza2",
     "corte_jose", "te_mira", "cae_vaso", "congela", "fin"]
for a, b in zip(l, l[1:]): assert t[a] < t[b], f"{a} ({t[a]:.2f}) no va antes de {b} ({t[b]:.2f})"
assert 25 <= t["fin"] <= 42 and 5 <= t["opciones"] <= 7 and abs(t["respuesta"] - t["crono"] - 5) < 1e-6 and t["ding"] - t["regla"] >= 2.5 and t["n3_e"] < t["respuesta"]

r4 = lambda v: round(float(v), 4)
out = dict(fps=FPS, frames=round(t["fin"] * FPS), t={k: r4(v) for k, v in t.items()}, palabras=PAL, vibra=[[r4(a), r4(b)] for a, b in vibra], duda=[[r4(a), o] for a, o in duda],
           gestos=[{k: (r4(v) if k in "ab" else v) for k, v in g.items()} for g in gestos], tension=[[r4(a), b] for a, b in tension])
json.dump(out, open(os.path.join(ROOT, "src/reels/bizum-150/tiempos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
b = np.zeros(int((t["fin"] + .5) * SR)); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for k in orden:
    x = TOMA[k][0]; x = x / np.abs(x).max() * .8; i = int(round(INI[k] * SR)); a0 = max(0, -i); y = x[a0:]; b[max(0, i):max(0, i) + len(y)] += y
with wave.open(os.path.join(ROOT, "public/voice/bizum-150_narrador.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"fin {t['fin']:.2f} s · {out['frames']} fotogramas")
for k, v in sorted(t.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v * FPS):5d}  {k}")
