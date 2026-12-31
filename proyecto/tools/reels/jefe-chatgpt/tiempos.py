"""Todos los momentos de jefe-chatgpt, colgados de las palabras grabadas → src/reels/jefe-chatgpt/tiempos.json (lo leen Blender, las pantallas, los textos y la mezcla).

    .venv/bin/python tools/reels/jefe-chatgpt/tiempos.py

Lee (sin tocarlos): 2026-12-29_jefe-chatgpt/audios/*.mp3 y palabras.json, y la despedida, 2026-12-27_sasser-2004/audios/n7.mp3
Escribe:            tiempos.json y public/voice/jefe-chatgpt_{narrador,jefe}.wav
Las respiraciones cuentan como voz. PAUSA mete silencio solo donde la onda ya está callada (menos de -50 dB) y con fundidos de 10 ms: si no, se para aquí.
"""
import json, os, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
VID = os.path.abspath(os.path.join(ROOT, "../.."))
AUD = os.path.join(VID, "2026-12-29_jefe-chatgpt/audios")
SAL = os.path.join(ROOT, "src/reels/jefe-chatgpt/tiempos.json")
SR, FPS = 44100, 30

ARCHIVO = {k: os.path.join(AUD, k + ".mp3") for k in ("j1", "j2", "j3", "n1", "n2", "n3", "n4", "n5", "j4")}
ARCHIVO["n6"] = os.path.join(VID, "2026-12-27_sasser-2004/audios/n7.mp3")
VOZ = {k: v["voz"] for k, v in json.load(open(os.path.join(AUD, "duraciones.json"))).items()}
VOZ["n6"] = [0.06, 2.14]                                     # medido en la onda
PAL = json.load(open(os.path.join(AUD, "palabras.json"), encoding="utf-8"))
PAL["n6"] = [["Sígueme", .10, .62], ["en", .66, .78], ["noticiasde.ia", .84, 2.10]]
# (toma, segundo del mp3 donde ya está callada, silencio que se añade): las dos pausas de chiste del guion
PAUSA = [("n4", 5.12, .16), ("j4", 5.28, .16)]
# lo que se lee, cuando no es lo que hay en palabras.json
ESCRITO = {"n2": ["Ahí", "pone", "«baja", "voluntaria».", "Si", "firmas,", "adiós", "al", "paro."]}


def leer(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768


onda = {k: leer(p) for k, p in ARCHIVO.items()}
for k, s, d in PAUSA:
    x, i, r = onda[k], int(s * SR), int(.010 * SR)
    niv = 20 * np.log10(np.sqrt((x[i - r:i + r] ** 2).mean()) + 1e-9)
    assert niv < -50, f"{k}: en {s} s hay sonido ({niv:.0f} dB), ahí no se corta"
    a, b = x[:i].copy(), x[i:].copy(); a[-r:] *= np.linspace(1, 0, r); b[:r] *= np.linspace(0, 1, r)
    onda[k] = np.concatenate([a, np.zeros(int(d * SR)), b])
    PAL[k] = [[w, p + d * (p >= s - .05), q + d * (p >= s - .05)] for w, p, q in PAL[k]]; VOZ[k] = [VOZ[k][0], VOZ[k][1] + d]
i = next(n for n, p in enumerate(PAL["n4"]) if p[0] == "cuarenta")                # «cuarenta y cinco» se lee 45
PAL["n4"][i:i + 3] = [["45", PAL["n4"][i][1], PAL["n4"][i + 2][2]]]

ini = {}
def di(k, t): ini[k] = round(t * FPS) / FPS - VOZ[k][0]       # la voz de k empieza a oírse en t
def on(k): return ini[k] + VOZ[k][0]
def fin(k): return ini[k] + VOZ[k][1]
def pal(k, w, lado=0): return ini[k] + next(p for p in PAL[k] if w in p[0].lower())[1 + lado]


# ---------------------------------------------------------------- los momentos
t = {}
t["caja"] = 0.0                                             # la caja llega empujando
di("j1", .12)
di("j2", fin("j1") + .32)
t["pulgar"] = on("j2") - .36                                # el jefe señala con el pulgar
t["silla"] = on("j2") + .10                                 # giras la cabeza
t["gran_idea"] = pal("j2", "vacaciones") - .04              # se va el título y el portátil habla
t["papel"] = fin("j2") + .26                                # vuelves: llega la carpeta
di("j3", t["papel"] + .42)
t["boli"] = pal("j3", "aquí") + .04                         # el boli pasa de su mano a la tuya
t["opciones"] = fin("j3") + .26
t["crono"] = round((t["opciones"] + 1.2) * FPS) / FPS       # las cuatro ya leídas: 00:05
t["respuesta"] = t["crono"] + 5.0                           # cuenta atrás de 5 s (regla de Adnan)
di("n1", t["crono"] + .95)
t["reloj"] = t["crono"] + 2.05                              # mira el reloj
t["codo"] = pal("n1", "detalle") + .10                      # te empuja la mano hacia la firma
t["codo2"] = t["codo"] + .62
di("n2", t["respuesta"] + .25)
t["senala"] = pal("n2", "baja") - .22                       # tu índice llega al título
t["subraya"] = pal("n2", "voluntaria") - .10
t["silba"] = pal("n2", "voluntaria", 1) - .55
t["sin_paro"] = pal("n2", "adi")                            # sello
t["regla"] = fin("n2") + .14
di("n3", t["regla"] + .22)
t["escribe"] = pal("n3", "fírmala") + .06                   # «No conforme»
t["rubrica"] = pal("n3", "tienes") - .22                    # y la firma
t["escrito"] = pal("n3", "días") + .10
t["regla_fin"] = t["banco"] = fin("n3") + .16
di("n4", t["banco"] + .22)
t["cambia"], t["cambia_fin"] = pal("n4", "cambiar"), pal("n4", "ia.") + .35
t["telefonos"] = pal("n4", "puestos") - .10
t["perdon"] = pal("n4", "mes") - .06
t["pidio"] = pal("n4", "pidió") - .04                       # PERDÓN; los teléfonos se callan de golpe
t["mirilla"] = fin("n4") + .16                              # corte: suena tu timbre
di("n5", t["mirilla"] + .50)
t["se_gira"] = pal("n5", "tres") - .10
t["timbre2"] = t["se_gira"] + .62
di("j4", fin("n5") + .30)
t["vacaciones"], t["suspira"], t["gran_idea2"], t["recoge"] = on("j4"), ini["j4"] + 2.70, pal("j4", "gran"), pal("j4", "recoge")
t["ojo"] = fin("j4") + .02
t["congela"] = t["ojo"] + .62
t["pregunta"] = t["congela"] + .04
di("n6", t["congela"] + .20)
t["fin"] = fin("n6") + 1.0                                  # 1 s quieto tras la última palabra

t = {k: round(v * FPS) / FPS for k, v in t.items()}
F = round(t["fin"] * FPS)

# por dónde salta el cursor de las opciones en la cuenta atrás, cada vez más deprisa
duda = [(t["crono"] + s, l) for s, l in ((.0, "A"), (.95, "B"), (1.75, "C"), (2.4, "A"), (2.95, "D"), (3.4, "B"), (3.8, "A"), (4.15, "C"), (4.45, "D"), (4.72, "A"))]
tension = [(0, .20), (t["silla"], .28), (t["papel"], .45), (t["opciones"], .60), (t["crono"], .72), (t["crono"] + 3, .88), (t["respuesta"] - .05, 1.0), (t["respuesta"], 0.0)]

# ---------------------------------------------------------------- comprobaciones
orden = ["j1", "j2", "j3", "n1", "n2", "n3", "n4", "n5", "j4", "n6"]
hueco = {f"{a}-{b}": round(on(b) - fin(a), 2) for a, b in zip(orden, orden[1:])}
assert min(hueco.values()) > .1 and max(hueco.values()) < 4, hueco
assert 5 <= t["opciones"] <= 7 and abs(t["respuesta"] - t["crono"] - 5) < 1e-6 and 25 <= t["fin"] <= 42, t
assert t["regla_fin"] - t["regla"] >= 2.5 + .4
seq = ["caja", "pulgar", "silla", "gran_idea", "papel", "boli", "opciones", "crono", "reloj", "codo", "codo2", "respuesta", "senala", "subraya", "silba", "sin_paro", "regla", "escribe", "rubrica", "escrito", "banco", "cambia", "telefonos", "cambia_fin",
       "perdon", "pidio", "mirilla", "se_gira", "timbre2", "vacaciones", "suspira", "gran_idea2", "recoge", "ojo", "congela", "pregunta", "fin"]
for a, b in zip(seq, seq[1:]): assert t[a] < t[b], f"{a} ({t[a]:.2f}) no va antes de {b} ({t[b]:.2f})"

pistas = []
for k in orden:
    for n, (w, a, b) in enumerate(PAL[k]): pistas.append(dict(toma=k, w=ESCRITO.get(k, [p[0] for p in PAL[k]])[n], s=round(ini[k] + a, 3), e=round(ini[k] + b, 3)))
frases = {f"{k}_{l}": round(v, 4) for k in orden for l, v in (("s", on(k)), ("e", fin(k)))}
pruebas = dict(titulo=1.0, opciones=round(t["crono"] + 2.6, 3), remate=round(t["recoge"] + .35, 3))      # los tres fotogramas que aprobó Adnan

J = dict(fps=FPS, frames=F, t={k: round(v, 4) for k, v in t.items()}, frases=frases, palabras=pistas, duda=[(round(a, 4), l) for a, l in duda], tension=[(round(a, 4), v) for a, v in tension], pruebas=pruebas)
json.dump(J, open(SAL, "w"), ensure_ascii=False, indent=1)
n = int((t["fin"] + .5) * SR); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for nombre, letra in (("narrador", "n"), ("jefe", "j")):
    b = np.zeros(n)
    for k in orden:
        if k[0] != letra: continue
        x, a = onda[k], int(round(ini[k] * SR)); c = max(0, -a); x = x[c:]; a = max(0, a); b[a:a + len(x)] += x[:n - a]
    with wave.open(os.path.join(ROOT, f"public/voice/jefe-chatgpt_{nombre}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{t['fin']:.2f} s · {F} fotogramas · huecos sin voz {hueco}")
for k, v in sorted({**t, **frases}.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v * FPS):5d}  {k}")
