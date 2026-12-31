"""Todos los momentos de videollamada-falsa, colgados de las palabras grabadas → src/reels/videollamada-falsa/tiempos.json (lo leen Blender, las pantallas, los textos y la mezcla).

    .venv/bin/python tools/reels/videollamada-falsa/tiempos.py

Lee (sin tocarlos): 2026-12-29_videollamada-falsa/audios/*.mp3 y palabras.json, y la despedida, 2026-12-27_sasser-2004/audios/n7.mp3
Escribe:            tiempos.json y public/voice/videollamada-falsa_{narrador,jefe}.wav
Las respiraciones cuentan como voz. PAUSA mete silencio solo donde la onda ya está callada (menos de -50 dB) y con fundidos de 10 ms: si no, se para aquí.
Lo único que se repite a propósito es la sílaba «ya» de «¡Paga ya!» (ya-ya-ya): es la videollamada, que se atasca.
"""
import json, os, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
VID = os.path.abspath(os.path.join(ROOT, "../.."))
AUD = os.path.join(VID, "2026-12-29_videollamada-falsa/audios")
SAL = os.path.join(ROOT, "src/reels/videollamada-falsa/tiempos.json")
SR, FPS = 44100, 30

ARCHIVO = {k: os.path.join(AUD, k + ".mp3") for k in ("j1", "n1", "n2", "n3", "n4", "n5", "n6", "j2", "n7")}
ARCHIVO["n8"] = os.path.join(VID, "2026-12-27_sasser-2004/audios/n7.mp3")
VOZ = {k: v["voz"] for k, v in json.load(open(os.path.join(AUD, "duraciones.json"))).items()}
VOZ["n8"] = [.06, 2.14]                                      # medido en la onda
PAL = json.load(open(os.path.join(AUD, "palabras.json"), encoding="utf-8"))
PAL["n8"] = [["Sígueme", .10, .62], ["en", .66, .78], ["noticiasde.ia", .84, 2.10]]
PAL["n3"][0][2] = .80                                        # «Cuelgas.» acaba ahí en la onda; el resto, hasta «La», es silencio (y ahí va el clonc)
# (toma, segundo del mp3 donde ya está callada, silencio que se añade): las dos pausas del guion
PAUSA = [("n1", 2.20, .25), ("n2", 2.42, .45)]
ATASCO = (.468, .600, 3)                                     # j1: el trozo «ya» que se repite, y cuántas veces
# lo que se lee, cuando no es lo que hay en palabras.json
ESCRITO = {"n1": ["Tu", "jefe", "te", "pide", "un", "pago.", "Y", "no", "es", "tu", "jefe."], "n2": ["Todos", "dicen", "que", "sí", "con", "la", "cabeza.", "A", "la", "vez."]}
# en qué trozo va cada palabra (los subtítulos cambian de trozo): toma → palabra por la que empieza el segundo
PARTE = {"n1": 6, "n2": 7, "n3": 1, "n6": 8, "j2": 2}


def leer(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768


onda = {k: leer(p) for k, p in ARCHIVO.items()}
for k, s, d in PAUSA:
    x, i, r = onda[k], int(s * SR), int(.010 * SR)
    niv = 20 * np.log10(np.sqrt((x[i - r:i + r] ** 2).mean()) + 1e-9)
    assert niv < -50, f"{k}: en {s} s hay sonido ({niv:.0f} dB), ahí no se corta"
    a, b = x[:i].copy(), x[i:].copy(); a[-r:] *= np.linspace(1, 0, r); b[:r] *= np.linspace(0, 1, r)
    onda[k] = np.concatenate([a, np.zeros(int(d * SR)), b])
    PAL[k] = [[w, p + d * (p >= s - .05), q + d * (p >= s - .05)] for w, p, q in PAL[k]]; VOZ[k] = [VOZ[k][0], VOZ[k][1] + d]
a, b, n = ATASCO                                             # ya-ya-ya…: el mismo trozo, pegado, con 4 ms de fundido para que no chasque
ya = onda["j1"][int(a * SR):int(b * SR)].copy(); r = int(.004 * SR); ya[:r] *= np.linspace(0, 1, r); ya[-r:] *= np.linspace(1, 0, r)
onda["j1"] = np.concatenate([onda["j1"][:int(a * SR)], *[ya] * n, onda["j1"][int(a * SR):]])
extra = n * (b - a); PAL["j1"][1][2] += extra; VOZ["j1"] = [VOZ["j1"][0], VOZ["j1"][1] + extra]

ini = {}
def di(k, t): ini[k] = round(t * FPS) / FPS - VOZ[k][0]       # la voz de k empieza a oírse en t
def on(k): return ini[k] + VOZ[k][0]
def fin(k): return ini[k] + VOZ[k][1]
def pal(k, w, lado=0, n=0): return ini[k] + [p for p in PAL[k] if w in p[0].lower()][n][1 + lado]


# ---------------------------------------------------------------- los momentos
t = {}
t["grito"] = 0.0                                            # la cara ya cuelga de la tira de celo
di("j1", .04)
di("n1", fin("j1") + .14)
t["golpecito"] = on("n1") + .24                             # primera palmada: el contacto
t["vuelve"] = t["golpecito"] + .47                          # segunda: la cara encaja
t["acerca"] = pal("n1", "pago", 1) - .06                    # el móvil sube a tus ojos y se va el título
t["titulo_fuera"] = t["acerca"] + .02
t["cae"] = pal("n1", "y") - .02                             # se vuelve a caer
t["opciones"] = fin("n1") + .25
t["crono"] = round((t["opciones"] + .9) * FPS) / FPS        # las cuatro ya en pantalla: 00:05
t["respuesta"] = t["crono"] + 5.0                           # cuenta atrás de 5 s (regla de Adnan)
di("n2", t["crono"] + .55)
t["a_la_vez"] = ini["n2"] + PAL["n2"][7][1]                  # los cinco se paran y te miran
di("n3", t["respuesta"] + .65)
t["cuelgas"] = on("n3")
t["fuera"] = t["cuelgas"] + .35                             # se va el marco: sube el móvil y baja el pulgar
t["colgar"] = t["cuelgas"] + .82                            # la yema llega al botón, al acabar la palabra
t["copia"] = pal("n3", "copia")                             # las cinco caras, al suelo
di("n4", fin("n3") + .30)
t["hongkong"] = on("n4") - .10
t["empleado"] = pal("n4", "un")                             # empiezan los quince golpes
t["veinticinco"] = pal("n4", "veinticinco")
di("n5", fin("n4") + .25)
t["segun"] = on("n5") - .04
t["policia"] = pal("n5", "polic")                           # caen los sellos
t["unico"] = ini["n5"] + PAL["n5"][3][1]                    # «el único real era…»
t["el"] = pal("n5", "él.")                                  # …«él»: se enciende
t["regla"] = fin("n5") + .10
di("n6", t["regla"] + .10)
t["contesta"] = pal("n6", "contesta") - .02                 # se va la regla: la ficha del jefe
t["llama"] = fin("n6") + .18                                # el pulgar aprieta LLAMAR
t["suena"] = t["llama"] + .40                               # suena a tu espalda
t["coge"] = t["suena"] + 1.0                                # se lo lleva a la oreja, del revés
t["conecta"] = t["coge"] + .33                              # descuelga: el reloj de tu móvil echa a andar (00:01 en «yo»)
di("j2", t["coge"] + .42)
t["yo"] = pal("j2", "yo")                                   # se señala
t["busca"] = pal("j2", "si") - .10                          # se lo quita de la oreja y le busca la cámara
t["linterna"] = pal("j2", "cámara") + .14                   # …y se le enciende en el ojo
t["sonrie"] = fin("j2")
di("n7", fin("j2") + .30)
t["congela"] = fin("n7") + .20
t["n7_si"] = pal("n7", "sí")                                # «este SÍ»: te brinda con el café
di("n8", t["congela"] + .20)
t["despedida"] = on("n8")
t["fin"] = fin("n8") + 1.0                                  # 1 s quieto tras la última palabra

t = {k: round(v * FPS) / FPS for k, v in sorted(t.items(), key=lambda q: q[1])}
F = round(t["fin"] * FPS)

# por dónde va el cursor en la cuenta atrás: pasa por la C (tu casilla se queda «cargando»), dos veces por la tentadora, y acaba dudando entre A y B
duda = [(t["crono"] + s, l) for s, l in ((.0, "D"), (.65, "C"), (1.55, "B"), (2.2, "A"), (2.75, "B"), (3.3, "A"), (3.75, "B"), (4.1, "A"), (4.4, "B"), (4.68, "A"))]
tension = [(0, .30), (t["cae"] - .1, .34), (t["cae"], .50), (t["opciones"], .62), (t["crono"] + 2, .82), (t["respuesta"] - .05, 1.0), (t["respuesta"], 0.0)]

# la boca del falso: [centro, media anchura, cuánto se abre] de cada sílaba. Primero lo que grita; luego lo repite por lo bajo, y no calla hasta «A la vez»
SIL = [(.21, .11, .9), (.36, .08, 1.0), (.55, .09, 1.0)]     # pa-ga-ya, en segundos de la toma sin atascar
g = ini["j1"]
boca = [(g + .21, .11, .9), (g + .36, .08, 1.0)] + [(g + ATASCO[0] + .07 + .132 * i, .066, 1.0) for i in range(3)] + [(g + .55 + extra, .14, 1.0)]
murmura, s = [], t["vuelve"] + .55
while s + .85 < t["a_la_vez"]:
    if not t["cae"] - .85 < s < t["cae"] + .05: murmura.append(round(s, 3)); boca += [(s + c, h, .85 * k) for c, h, k in SIL]
    s += .98

# los quince pagos: de «Kong» a «veinticinco», cada vez más seguidos
a, b = pal("n4", "kong", 1), t["veinticinco"] - .12
golpes = [round(a + (b - a) * (.45 * i / 14 + .55 * (1 - (1 - i / 14) ** 2)), 4) for i in range(15)]
# una cabezada por segundo, los cuatro a la vez, contadas hacia atrás desde «A la vez» (ahí tienen la cabeza arriba): cuándo está abajo del todo
cabezadas = [round(t["a_la_vez"] - .5 - i, 4) for i in range(12) if t["a_la_vez"] - .5 - i > 0][::-1]
# «el único real era…»: el marco que va mirando a los cinco falsos, cada vez más despacio, y cae en «él»
busca = [round(t["unico"] + (t["el"] - t["unico"]) * u, 4) for u in (.02, .19, .37, .56, .77)]
atasco = [round(ini["j1"] + ATASCO[0], 4), round(ATASCO[1] - ATASCO[0], 4), ATASCO[2]]

# ---------------------------------------------------------------- comprobaciones
orden = ["j1", "n1", "n2", "n3", "n4", "n5", "n6", "j2", "n7", "n8"]
hueco = {f"{a}-{b}": round(on(b) - fin(a), 2) for a, b in zip(orden, orden[1:])}
assert min(hueco.values()) > .05 and max(hueco.values()) < 4, hueco
assert 5 <= t["opciones"] <= 7 and abs(t["respuesta"] - t["crono"] - 5) < 1e-6 and 25 <= t["fin"] <= 42, t
assert t["crono"] < on("n2") and fin("n2") < t["respuesta"]
assert t["contesta"] - t["regla"] >= 2.5 + .5
assert t["crono"] < t["a_la_vez"] < t["respuesta"] - .8
seq = "grito golpecito vuelve acerca cae opciones crono a_la_vez respuesta cuelgas fuera colgar copia hongkong veinticinco segun policia unico el regla contesta llama suena coge conecta yo busca linterna sonrie n7_si congela despedida fin".split()
for a, b in zip(seq, seq[1:]): assert t[a] <= t[b], f"{a} ({t[a]:.2f}) no va antes de {b} ({t[b]:.2f})"

pistas = []
for k in orden:
    for n, (w, a, b) in enumerate(PAL[k]):
        toma = k if k not in PARTE else k + ("a" if n < PARTE[k] else "b")
        pistas.append(dict(toma=toma, w=ESCRITO.get(k, [p[0] for p in PAL[k]])[n], s=round(ini[k] + a, 3), e=round(ini[k] + b, 3)))
frases = {f"{k}_{l}": round(v, 4) for k in orden for l, v in (("s", on(k)), ("e", fin(k)))}
pruebas = dict(titulo=round(33 / 30, 4), opciones=round(t["crono"] + 2.4, 3), remate=round(t["linterna"] + .30, 3))      # los tres fotogramas que aprobó Adnan

J = dict(fps=FPS, frames=F, t={k: round(v, 4) for k, v in t.items()}, frases=frases, palabras=pistas, duda=[(round(a, 4), l) for a, l in duda],
         tension=[(round(a, 4), v) for a, v in tension], boca=[[round(x, 3) for x in b] for b in boca], murmura=murmura, golpes=golpes, cabezadas=cabezadas, busca=busca, atasco=atasco, pruebas=pruebas)
json.dump(J, open(SAL, "w"), ensure_ascii=False, indent=1)
n = int((t["fin"] + .5) * SR); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for nombre, letra in (("narrador", "n"), ("jefe", "j")):
    b = np.zeros(n)
    for k in orden:
        if k[0] != letra: continue
        x, a = onda[k], int(round(ini[k] * SR)); c = max(0, -a); x = x[c:]; a = max(0, a); b[a:a + len(x)] += x[:n - a]
    with wave.open(os.path.join(ROOT, f"public/voice/videollamada-falsa_{nombre}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{t['fin']:.2f} s · {F} fotogramas · huecos sin voz {hueco}")
for k, v in sorted({**t, **frases}.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v * FPS):5d}  {k}")
