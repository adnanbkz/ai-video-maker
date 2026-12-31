"""Tiempos de factura-aws-b (N06): el capítulo factura-aws remontado para que empiece por el cobro. Ni voz nueva ni Blender.

Uso (desde proyecto/):  .venv/bin/python tools/reels/factura-aws-b/tiempos.py
Lee (sin tocarlo):  2026-12-28_factura-aws/audios/*.mp3 y src/reels/factura-aws/tiempos.json (palabras, factura y máquinas del original)
Escribe:  src/reels/factura-aws-b/tiempos.json   momentos, palabras, factura y «cuadros»: qué fotograma del original va en cada fotograma de aquí
          public/voice/factura-aws-b_{narrador,jose}.wav
Todo se calcula desde TROZOS (voz) y los tramos de imagen (pon_img): para mover algo se cambia ahí y se repiten mezcla.py y montar.sh.
"""
import json, os, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
ORIG = os.path.abspath(os.path.join(ROOT, "../../2026-12-28_factura-aws"))
SRC = os.path.join(ROOT, "src/reels/factura-aws-b")
SR, FPS = 44100, 30
O = json.load(open(os.path.join(ROOT, "src/reels/factura-aws/tiempos.json"), encoding="utf-8"))
AIRE = {("n4", "tu"): 0.30, ("n4", "Un"): 0.40, ("n6", "Pues"): 0.70}      # silencio que el original metió dentro de las tomas: aquí no se mete


def leer(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768


def nivel(x, n=441): return np.sqrt(np.maximum(np.convolve(x ** 2, np.ones(n) / n, mode="same"), 0))


TOMA, CERO = {}, {}
for k in ("n2", "n3", "n4", "n5", "n6", "j1", "n7"):
    x = leer(os.path.join(ORIG, "audios", f"{k}.mp3")); x = x / np.abs(x).max() * 0.8; TOMA[k] = x
    e = nivel(x); CERO[k] = max(0, np.where(e > max(e.max() * 0.012, 1e-4))[0][0] - int(0.04 * SR)) / SR      # donde empieza la toma en el original (recorta)


def palabras(k):
    """palabras de la toma en segundos de su archivo mp3"""
    out, mas = [], 0.0
    for p in O["palabras"]:
        if p["toma"] != k: continue
        mas += AIRE.get((k, p["w"]), 0)
        out.append([p["w"], p["s"] - O["t"][f"{k}_s"] - mas + CERO[k], p["e"] - O["t"][f"{k}_s"] - mas + CERO[k]])
    if k == "n3": y = next(i for i, p in enumerate(out) if p[0] == "y"); out[y][1:] = [1.89, out[y + 1][1]]      # Whisper puso la «y» antes de la pausa; en la onda suena detrás
    return out


# ---------- VOZ: (nombre, toma, desde, hasta) en segundos del mp3. Los cortes caen en silencio de estudio (-85 dB o menos), medido en la onda ----------
TROZOS = {
    "a1": ("n2", 0.02, 1.66),     # Y no has pedido nada.                          suena 0,10-1,44 · silencio 1,44-1,89
    "a2": ("n3", 1.68, 6.79),     # …y hay cientos de máquinas […] Ninguna es tuya. suena 1,89-6,56 · silencio 1,46-1,89 (tras «ThinkPad…»)
    "a3": ("n2", 6.09, 7.43),     # con tu tarjeta.                                suena 6,28-7,18 · silencio 5,89-6,28
    "a4": ("n5", 0.00, 3.03),     # Anulas la clave, apagas las máquinas…          suena 0,10-2,81 · silencio 2,81-3,25
    "a5": ("n4", 0.00, 6.95),     # Ni rusos ni nada: tu clave estaba en GitHub […] entera
    "a6": ("n6", 0.00, 5.43),     # José. El becario… de ciberseguridad. Pues le reenvías la factura. entera
    "j1": ("j1", 0.00, 4.63),     # la de José, entera
    "n7": ("n7", 0.00, 2.39),     # Sígueme en noticiasde.ia, entera
}
ESCRIBE = {("a2", 0): "Y", ("a3", 0): "Con"}       # empiezan frase: mayúscula en el subtítulo
ini, voz, suena = {}, {}, {}
for k, (toma, a, b) in TROZOS.items():
    x = TOMA[toma][int(a * SR):int(b * SR)].copy(); r = int(0.010 * SR); q = nivel(x, 220)
    for borde, n in (("principio", q[: int(0.02 * SR)]), ("final", q[-int(0.02 * SR):])):      # si algún corte pisara voz, se para aquí
        assert n.max() < 10 ** (-55 / 20) or (a == 0 and borde == "principio"), f"{k}: el {borde} del corte no cae en silencio ({20*np.log10(n.max()):.0f} dB)"
    x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
    on = np.where(q > 10 ** (-48 / 20))[0]; suena[k] = (on[0] / SR, on[-1] / SR); voz[k] = x


def di(k, t):
    """la voz del trozo k EMPIEZA A OÍRSE en el segundo t"""
    ini[k] = t - suena[k][0]
def fin(k): return ini[k] + suena[k][1]
def pal(k, i):
    toma, a, b = TROZOS[k]; w = [p for p in palabras(toma) if a - 0.02 <= (p[1] + p[2]) / 2 <= b]
    return ini[k] + w[i][1] - a, ini[k] + w[i][2] - a
def crudo(k, s): return ini[k] + s - TROZOS[k][1]              # segundo del mp3 -> segundo del vídeo


# ---------- IMAGEN: cuadros[i] = (escena, fotograma del original) ----------
cuadros = []
def pon_img(hasta, esc, lista):
    """rellena hasta el fotograma `hasta` (sin incluir) con la lista de fotogramas del original"""
    n = hasta - len(cuadros); assert n > 0 and len(lista) == n, (hasta, esc, n, len(lista)); cuadros.extend((esc, int(f)) for f in lista)
def seguido(n, a): return list(range(a, a + n))
def rampa(n, a, b):
    """n fotogramas de a hasta b (sin incluir): acelera y frena, para que un trozo largo pase deprisa sin salto de manos"""
    u = np.arange(n) / n; v = 0.35 * u + 0.65 * (u - np.sin(2 * np.pi * u) / (2 * np.pi)); return [round(a + (b - a) * q) for q in v]
def mece(n, a, b):
    """n fotogramas yendo y viniendo despacio entre a y b, empezando en a: la cámara respira y no se nota el bucle"""
    m = max(1, round(n / (np.pi * (b - a) / 2 * 1.0))); return [round((a + b) / 2 - (b - a) / 2 * np.cos(np.pi * m * i / n)) for i in range(n)]
F = lambda s: round(s * FPS)
o = lambda k: round(O["t"][k] * FPS)                          # momento del original, en fotogramas
T = {}

# 1 · el cobro: el móvil en rojo, desde el 5,3 del original
T["aviso"] = 0.0
E0 = 159
T["pedidos"] = (o("pedidos") - E0) / FPS                       # el pulgar pasa a TUS PEDIDOS: 0
di("a1", 0.55)
# 2 · el mapa. La voz y los países van clavados al original: se enciende uno por palabra
di("a2", 2.12)
d2 = o("n3_s") + F(1.89 - CERO["n3"]) - F(2.12)                # fotograma del original = fotograma de aquí + d2
T["corte_mapa"] = 2.2667
pon_img(F(T["corte_mapa"]), "dormitorio", seguido(F(T["corte_mapa"]), E0))
T["cientos"], T["mundo"], T["ninguna"] = ((o(k) - d2) / FPS for k in ("cientos", "mundo", "ninguna"))
T["etiqueta"] = 3.1                                            # la factura no sale hasta que se ha ido el título
T["opciones"] = crudo("a2", 4.97) + 0.07                       # fin de «mundo»: entran mientras dice «Ninguna es tuya»
T["crono"] = T["opciones"] + 1.1                               # las cuatro ya se han leído: 00:05
T["respuesta"] = round(T["crono"] * FPS) / FPS + 5.0
pon_img(F(T["opciones"]), "dormitorio", seguido(F(T["opciones"]) - len(cuadros), len(cuadros) + d2))
pon_img(F(T["crono"]), "dormitorio", rampa(F(T["crono"]) - len(cuadros), cuadros[-1][1] + 1, o("crono")))      # 4 s del original en 1,1: las manos llegan al teclado a toda prisa
pon_img(F(T["respuesta"]), "dormitorio", seguido(150, o("crono")))
di("a3", T["crono"] + 1.50)                                    # la frase que aprieta en plena cuenta atrás
T["gato_cruza"], T["gato_fin"] = T["crono"] + 2.4, T["crono"] + 4.4
# 3 · la respuesta: verde, y la mano derecha va al ratón
T["anula"] = T["respuesta"] + 1.0
n = F(T["anula"]) - F(T["respuesta"])
pon_img(F(T["respuesta"]) + 17, "dormitorio", seguido(8, 824) + rampa(9, 832, 857))
pon_img(F(T["anula"]), "dormitorio", rampa(n - 17, 918, 940))
di("a4", T["anula"] + 0.10)
d4 = o("n5_s") + F(0.10 - CERO["n5"]) - F(T["anula"] + 0.10)
T["clic_anula"], T["apaga"], T["clic_apaga"], T["ola"], T["apagado"] = ((o(k) - d4) / FPS for k in ("clic_anula", "apaga", "clic_apaga", "ola", "apagado"))
T["lista"] = T["anula"]
T["lista_fin"] = T["lista"] + 2.95                             # quieta: 2,95 s
pon_img(F(T["lista_fin"]), "dormitorio", [min(f, 1184) for f in seguido(F(T["lista_fin"]) - len(cuadros), len(cuadros) + d4)])
# 4 · por qué
T["github"] = T["lista_fin"]
di("a5", T["github"] + 0.12)
T["registro"] = crudo("a5", 4.60)                              # entre «todos.» y «Un robot»
n = F(T["registro"]) - len(cuadros)
pon_img(F(T["registro"]), "dormitorio", seguido(42, 940) + mece(n - 42, 982, 998))
d5 = o("robot") - F(pal("a5", 15)[0])
T["robot"], T["minuto"] = ((o(k) - d5) / FPS for k in ("robot", "minuto"))
T["quien"] = fin("a5") + 0.38
pon_img(F(T["quien"]), "dormitorio", seguido(F(T["quien"]) - len(cuadros), len(cuadros) + d5))
# 5 · José
T["jose_nombre"] = T["quien"] + 0.60
pon_img(len(cuadros) + 5, "mano", [1186, 1188, 1190, 1192, 1194])                                                # la mano deja el ratón (mano.py)
pon_img(F(T["jose_nombre"]), "dormitorio", rampa(F(T["jose_nombre"]) - len(cuadros), 1198, o("jose_nombre")))   # teclea deprisa
di("a6", T["jose_nombre"] + 0.03)
d6 = o("jose_nombre") - F(T["jose_nombre"])
T["jose_puesto"] = (o("jose_puesto") - d6) / FPS
T["reenvia"] = pal("a6", 6)[0]                                  # «le»
n = F(T["reenvia"]) - len(cuadros); m = 1343 - o("jose_nombre")  # hasta justo antes de que salga «GitHub le avisó…»: no da tiempo a leerlo
pon_img(F(T["reenvia"]), "dormitorio", seguido(min(n, m), o("jose_nombre")) + [1342 - i for i in range(max(0, n - m))])
d7 = o("reenvia") - F(T["reenvia"])
T["dedo_envia"], T["envia"] = ((o(k) - d7) / FPS for k in ("dedo_envia", "envia"))
T["corte_jose"] = T["envia"] + 0.40
pon_img(F(T["corte_jose"]), "dormitorio", seguido(F(T["corte_jose"]) - len(cuadros), len(cuadros) + d7))
# 6 · el cuarto de José: se entra ya con la cámara posándose
E6 = 1486
d8 = E6 - F(T["corte_jose"])
ini["j1"] = (o("j1_s") - d8) / FPS - CERO["j1"]
T["aterriza"] = (o("aterriza") - d8) / FPS
T["coment1"], T["coment2"], T["coment3"] = ((o(k) - d8) / FPS for k in ("coment1", "coment2", "coment3"))
T["ding_jose"] = fin("j1") + 0.10
T["factura_jose"] = F(T["ding_jose"]) / FPS + 12 / FPS
T["negro_jose"] = T["factura_jose"] - 2 / FPS
T["salto_2054"] = T["factura_jose"] + 1.50
T["pregunta"] = T["salto_2054"] + 1.10
di("n7", T["pregunta"] + 0.40)
T["fin"] = fin("n7") + 0.80
pon_img(F(T["ding_jose"]), "jose", seguido(F(T["ding_jose"]) - len(cuadros), E6))
pon_img(F(T["salto_2054"]), "jose", seguido(F(T["salto_2054"]) - len(cuadros), o("ding_jose")))
pon_img(F(T["fin"]), "jose", [min(f, 1777) for f in seguido(F(T["fin"]) - len(cuadros), o("salto_2054"))])
T["parpadea"] = (o("parpadea") - o("salto_2054")) / FPS + T["salto_2054"]
for k in TROZOS: T[f"{k}_s"], T[f"{k}_e"] = ini[k] + suena[k][0], fin(k)
T = {k: round(v * FPS) / FPS if k[:2] not in ("a1", "a2", "a3", "a4", "a5", "a6", "j1", "n7") else round(v, 4) for k, v in T.items()}

# ---------- la factura y las máquinas: las mismas que enseñan las pantallas en ese fotograma del original ----------
def eventos(l, hasta):
    """pasa una lista del original a este montaje: [(segundo, evento, si hubo salto)]"""
    out, ult = [], None
    for i, (esc, f) in enumerate(cuadros[:hasta]):
        v = [e for e in l if F(e["t"]) <= f][-1:]
        if not v: continue
        if ult is None or v[0] is not ult:
            entre = [e for e in l if (F(ult["t"]) if ult else -1) < F(e["t"]) <= f]
            out.append((i / FPS, v[0], any(e.get("s") == 1 for e in entre))); ult = v[0]
    return out
R_ = F(T["respuesta"])
factura = [dict(t=a, n=e["n"], s=1 if s and i else 0) for i, (a, e, s) in enumerate(eventos(O["factura"], R_ + 1))]
factura[0]["s"] = 1
assert factura[-1]["n"] == 99991
factura += [dict(t=T["a4_s"], n=99992, s=2), dict(t=T["clic_anula"], n=99994, s=2), dict(t=T["apaga"] + 0.1, n=99996, s=2), dict(t=T["ola"] + 0.4, n=99998, s=2), dict(t=T["apagado"], n=99999, s=2)]
maquinas = [dict(t=a, n=e["n"], p=e["p"]) for a, e, _ in eventos(O["maquinas"], F(T["lista_fin"])) ]
paises = [dict(nombre=p["nombre"], on=(F(p["on"]) - d2) / FPS, off=(F(p["off"]) - d4) / FPS) for p in O["paises"]]
gotas = []
for i, (esc, f) in enumerate(cuadros):
    if any(F(g) == f for g in O["gotas"]) and i / FPS < T["pregunta"]: gotas.append(i / FPS)
duda = [[T["crono"] + (a - O["t"]["crono"]), l] for a, l in O["duda"]]      # los dedos del original siguen a este cursor
tension = [(0.0, 0.30), (T["corte_mapa"], 0.44), (T["mundo"], 0.58), (T["opciones"], 0.63), (T["crono"], 0.72), (T["crono"] + 2, 0.85), (T["respuesta"] - 1.5, 0.94), (T["respuesta"] - 0.05, 1.0), (T["respuesta"], 0.0)]

# ---------- comprobaciones ----------
pistas = []
for k in TROZOS:
    toma, a, b = TROZOS[k]; w = [p for p in palabras(toma) if a - 0.02 <= (p[1] + p[2]) / 2 <= b]
    for i, (p, s, e) in enumerate(w): pistas.append(dict(toma=k, w=ESCRIBE.get((k, i), p), s=round(ini[k] + s - a, 3), e=round(ini[k] + e - a, 3)))
orden = list(TROZOS)
for a, b in zip(orden, orden[1:]):
    hueco = T[f"{b}_s"] - T[f"{a}_e"]; assert hueco > 0.1, f"{a} pisa a {b}"
    assert hueco < 4, f"{hueco:.1f} s sin voz entre {a} y {b}"
l = ["aviso", "pedidos", "corte_mapa", "cientos", "etiqueta", "mundo", "opciones", "ninguna", "crono", "respuesta", "anula", "clic_anula", "apaga", "clic_apaga", "ola", "apagado", "lista_fin", "registro", "robot", "minuto", "quien", "jose_nombre",
     "jose_puesto", "reenvia", "envia", "corte_jose", "coment1", "coment2", "coment3", "ding_jose", "factura_jose", "salto_2054", "pregunta", "fin"]
for a, b in zip(l, l[1:]): assert T[a] < T[b], f"{a} ({T[a]:.2f}) no va antes de {b} ({T[b]:.2f})"
assert 5 <= T["opciones"] <= 7.5 and abs(T["respuesta"] - T["crono"] - 5) < 1e-6 and 2.5 <= T["lista_fin"] - T["lista"] <= 3.05 and T["fin"] <= 40.05
assert len(cuadros) == F(T["fin"]) and maquinas[-1]["n"] == 0
ENLACE = os.path.join(ORIG, "../2026-12-29_factura-aws-b/fotogramas-enlace")
for esc, f in set(cuadros): assert os.path.exists(os.path.join(ENLACE if esc == "mano" else os.path.join(ORIG, "fotogramas-1080"), esc, f"f{f:05d}.jpg")), (esc, f, "¿falta mano.py?")

r4 = lambda v: round(v, 4)
out = dict(fps=FPS, frames=len(cuadros), t={k: r4(v) for k, v in T.items()}, palabras=pistas, factura=[dict(f, t=r4(f["t"])) for f in factura], maquinas=[dict(m, t=r4(m["t"])) for m in maquinas],
           paises=[dict(p, on=r4(p["on"]), off=r4(p["off"])) for p in paises], duda=[[r4(a), b] for a, b in duda], gotas=[r4(g) for g in gotas], tension=[[r4(a), b] for a, b in tension], cuadros=[[e, f] for e, f in cuadros])
s = "{\n" + ",\n".join(f" {json.dumps(k)}: " + ("[\n" + ",\n".join("  " + json.dumps(q, ensure_ascii=False) for q in v) + "\n ]" if isinstance(v, list) and k != "cuadros" else "{\n" + ",\n".join(f"  {json.dumps(a)}: {b}" for a, b in v.items()) + "\n }" if isinstance(v, dict) else json.dumps(v)) for k, v in out.items()) + "\n}\n"
open(os.path.join(SRC, "tiempos.json"), "w", encoding="utf-8").write(s)
n = int((T["fin"] + 0.5) * SR); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for nombre, cuales in (("narrador", [k for k in TROZOS if k != "j1"]), ("jose", ["j1"])):
    b = np.zeros(n)
    for k in cuales: i = int(ini[k] * SR); a0 = max(0, -i); b[max(0, i):i + len(voz[k])] += voz[k][a0:]
    with wave.open(os.path.join(ROOT, f"public/voice/factura-aws-b_{nombre}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"fin {T['fin']:.2f} s · {len(cuadros)} fotogramas · opciones {T['opciones']:.2f} · respuesta {T['respuesta']:.2f}")
for k, v in sorted(T.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v*FPS):5d}  {k}")
ant = None
for i, (e, f) in enumerate(cuadros):
    if ant and (e != ant[0] or not 0 <= f - ant[1] <= 1) and abs(f - ant[1]) > 8: print(f"  corte de imagen en f{i} ({i/FPS:.2f} s): {ant[0]} f{ant[1]} → {e} f{f}")
    ant = (e, f)
