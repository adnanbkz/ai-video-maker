"""Tiempos de whatsapp-oficina (N03), con las voces de verdad: cada momento cuelga de una palabra.

Uso (desde proyecto/):  .venv/bin/python tools/reels/whatsapp-oficina/tiempos.py
Lee:      2026-12-29_whatsapp-oficina/audios/{*.mp3, palabras.json, duraciones.json} y la despedida, 2026-12-27_sasser-2004/audios/n7.mp3
Escribe:  src/reels/whatsapp-oficina/tiempos.json   (lo leen Blender, las pantallas, los textos y mezcla.py)
          public/voice/whatsapp-oficina_{narrador,jose}.wav
Para mover algo: cambia aquí su distancia a la palabra y repite pantallas.sh, las escenas, mezcla.py y montar.sh.
"""
import json, os, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_whatsapp-oficina"))
AUD = os.path.join(W, "audios")
SR, FPS = 44100, 30
PAL = json.load(open(os.path.join(AUD, "palabras.json"), encoding="utf-8"))
VOZ = {k: v["voz"] for k, v in json.load(open(os.path.join(AUD, "duraciones.json"))).items()}
RUTA = {k: os.path.join(AUD, f"{k}.mp3") for k in PAL}
# la despedida de siempre (0 créditos). Palabras medidas en sasser-2004; en la onda suena de 0,02 a 2,13
RUTA["n9"] = os.path.abspath(os.path.join(W, "../2026-12-27_sasser-2004/audios/n7.mp3"))
PAL["n9"], VOZ["n9"] = [["Sígueme", 0.02, 0.48], ["en", 0.48, 0.60], ["noticiasde.ia", 0.60, 2.13]], [0.02, 2.13]
# el reconocedor puso «¡Eh!» en 0,60, dentro del silencio; en la onda suena de 0,02 a 0,40, y «¡Que» empieza en 0,68
PAL["j1"][0][1:], PAL["j1"][1][1:] = [0.02, 0.40], [0.68, 0.78]

F = lambda s: round(s * FPS) / FPS                             # al fotograma más cercano
ini = {}                                                       # segundo del vídeo en el que empieza el mp3 de cada toma


def di(k, s):
    """la voz de la toma k EMPIEZA A OÍRSE en el segundo s"""
    ini[k] = s - VOZ[k][0]


def fin(k): return ini[k] + VOZ[k][1]


def pal(k, w, donde=0):
    """segundo en que empieza (donde=0) o acaba (donde=1) la palabra w de la toma k"""
    p = next(p for p in PAL[k] if p[0].lower().strip("¡!¿?.,:…«»") == w)
    return ini[k] + p[1 + donde]


T = {}
# ---------- 1 · tu mesa de la oficina, de noche
di("n1", 0.35)
T["intro"] = pal("n1", "jefe") + 0.27                          # el golpe de Intro, mientras dice «jefe»
T["corte_cama"] = max(3.0, fin("n1") + 0.45)
# ---------- 2 · tu cama
di("n2", T["corte_cama"] + 0.55)
T["brazos"] = pal("n2", "mesa", 1) + 0.02                      # «Me llevabas en brazos» entra en la pausa de detrás de «mesa»
T["opciones"] = min(6.8, fin("n2") - 0.5)
T["crono"] = T["opciones"] + 0.95                              # las cuatro ya se han escrito
T["crono"] = F(T["crono"])
T["respuesta"] = T["crono"] + 5.0                              # cinco segundos exactos
di("n3", T["crono"] + 0.90)
T["corazones"] = pal("n3", "corazones")
T["papa"] = T["crono"] + 4.0                                   # callada ya la voz: que se lea
di("n4", T["respuesta"] + 0.35)
T["sello"] = pal("n4", "sirve")
T["adoptas"] = pal("n4", "ordenador")                          # la prueba de que va por libre
T["regla"] = fin("n4") + 0.14
di("n5", T["regla"] + 0.45)
T["menu"] = T["regla"] + 0.33                                 # el pulgar toca los tres puntos
T["toca_vinculados"] = pal("n5", "vinculados") + 0.62
T["ordenador"] = T["toca_vinculados"] + 1.0
T["cierra"] = max(fin("n5") + 0.30, T["ordenador"] + 1.0)
T["corte_jose"] = T["cierra"] + 0.47
# ---------- 3 · tu mesa, de lado
di("n6", T["corte_jose"] + 0.22)
T["piensa"] = pal("n6", "becario")                             # busca la palabra mirando al techo
T["poe"] = pal("n6", "cerraba") + 0.10                         # ¡la tiene! y teclea «poe»
T["fuera"] = fin("n6") + 0.10                                  # fin de «cerraba él»
di("j1", T["fuera"] + 0.45)
T["corte_cama2"] = fin("j1") + 0.38
# ---------- 4 · tu cama otra vez
di("n7", T["corte_cama2"] + 0.32)
T["elige"] = pal("n7", "enviado")                              # el dedo aprieta el mensaje
T["eliminar"] = T["elige"] + 0.33                              # y sale el botón rojo
T["baja"] = pal("n7", "dos")
T["escribiendo"] = fin("n7") + 0.30
T["hijo"] = T["escribiendo"] + 0.85
T["sueldo"] = T["hijo"] + 0.85
di("n8", T["sueldo"] + 1.10)
T["vuelve"] = pal("n8", "vuelve") - 0.02
T["menu2"] = T["vuelve"] - 0.07                                # otra vez los tres puntos
T["congela"] = fin("n8") + 0.95
di("n9", T["congela"] + 0.30)
T["fin"] = fin("n9") + 1.0
T = {k: F(v) for k, v in T.items()}
for k in ini: T[k + "_s"], T[k + "_e"] = round(ini[k] + VOZ[k][0], 4), round(fin(k), 4)

# ---------- lo que «escribes tú»: (segundo en que sale, texto). "corazones" son dibujos. Los tres últimos se ven; el nuevo empuja
MENSAJES = [(0.0, "¿Duermes?"), (T["intro"], "He soñado contigo"), (T["brazos"], "Me llevabas en brazos"), (T["corazones"], "corazones"), (T["papa"], "¿Puedo llamarte papá?"), (T["adoptas"], "¿Me adoptas?")]


def letras(txt, ya, tramos, sem):
    """segundo de cada letra a partir de la `ya`: tramos = [(cuántas letras, desde, hasta)], con ritmo de persona"""
    g, s = np.random.default_rng(sem), []
    for n, a, b in tramos:
        p = np.cumsum(g.uniform(0.7, 1.35, n)); s += list(a + (b - a) * (p - p[0]) / max(1e-9, p[-1] - p[0]))
    assert len(s) == len(txt) - ya, (txt, len(s), len(txt) - ya)
    return [round(float(x), 4) for x in s]


# en el fotograma 0 ya se lee «He soña» (así se entiende a la primera). El segundo se queda a medias: José duda en «un » y remata con «poe»
A1, A3 = "He soñado contigo", "Te he escrito un poe"
TECLEO = [dict(txt=A1, ya=7, letras=letras(A1, 7, [(10, 0.10, 1.38)], 4), sale=T["intro"]),
          dict(txt=A3, ya=6, letras=letras(A3, 6, [(11, T["corte_jose"] + 0.10, T["piensa"] - 0.05), (3, T["poe"], T["fuera"] - 0.16)], 9), sale=None)]
# por dónde va el cursor que duda en la cuenta atrás: sobre todo entre la A y la D
c = T["crono"]
DUDA = [(c + a, l) for a, l in ((0.0, "A"), (0.7, "D"), (1.3, "A"), (1.9, "C"), (2.4, "D"), (2.9, "A"), (3.3, "B"), (3.6, "D"), (3.9, "A"), (4.2, "C"), (4.45, "A"), (4.7, "D"), (4.9, "A"))]
# los toques del pulgar: momento, y sitio en unidades de la pantalla del móvil (900×1800). Los leen Blender (el dedo) y Movil.tsx (lo que se enciende)
TOQUES = dict(menu=(838, 150), toca_vinculados=(790, 772), ordenador=(790, 812), cierra=(770, 800), elige=(790, 812), menu2=(838, 150))
BOTON = (752, 940)                                             # aquí se queda, sin tocar: a un dedo de VINCULAR DISPOSITIVO
# lo que aprieta la música (mezcla.py): sube y se corta en seco en la respuesta
TENSION = [(0.0, 0.15), (T["corte_cama"], 0.34), (T["brazos"], 0.46), (T["opciones"], 0.60), (c, 0.72), (T["corazones"], 0.86), (T["papa"], 0.95), (T["respuesta"] - 0.05, 1.0), (T["respuesta"], 0.0)]

# ---------- comprobaciones
orden = ["n1", "n2", "n3", "n4", "n5", "n6", "j1", "n7", "n8", "n9"]
hueco = {}
for a, b in zip(orden, orden[1:]):
    hueco[f"{a}→{b}"] = h = T[f"{b}_s"] - T[f"{a}_e"]
    assert 0.1 < h < 4, f"{h:.2f} s entre {a} y {b}"
l = ["intro", "corte_cama", "brazos", "opciones", "crono", "corazones", "papa", "respuesta", "sello", "adoptas", "regla", "menu", "toca_vinculados", "ordenador", "cierra", "corte_jose", "piensa", "poe", "fuera", "corte_cama2",
     "elige", "eliminar", "baja", "escribiendo", "hijo", "sueldo", "menu2", "vuelve", "congela", "fin"]
for a, b in zip(l, l[1:]): assert T[a] < T[b], f"{a} ({T[a]:.2f}) no va antes de {b} ({T[b]:.2f})"
assert 5 <= T["opciones"] <= 7 and abs(T["respuesta"] - T["crono"] - 5) < 1e-6 and T["corte_jose"] - T["regla"] >= 2.5 and 25 <= T["fin"] <= 42

palabras = [dict(toma=k, w=w, s=round(ini[k] + s, 4), e=round(ini[k] + e, 4)) for k in orden for w, s, e in PAL[k]]
r4 = lambda v: round(float(v), 4)
out = dict(fps=FPS, frames=round(T["fin"] * FPS), t={k: r4(v) for k, v in T.items()}, palabras=palabras, mensajes=[dict(t=r4(t), txt=x) for t, x in MENSAJES], tecleo=TECLEO, duda=[[r4(a), b] for a, b in DUDA], toques={k: dict(t=r4(T[k]), x=x, y=y) for k, (x, y) in TOQUES.items()}, boton=BOTON,
           tension=[[r4(a), b] for a, b in TENSION])
json.dump(out, open(os.path.join(ROOT, "src/reels/whatsapp-oficina/tiempos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# ---------- la voz, colocada
n = int((T["fin"] + 0.5) * SR); os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for nombre, cuales in (("narrador", [k for k in orden if k != "j1"]), ("jose", ["j1"])):
    b = np.zeros(n)
    for k in cuales:
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", RUTA[k], "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768
        x = x / np.abs(x).max() * 0.8; r = int(0.010 * SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
        i = int(round(ini[k] * SR)); b[i:i + len(x)] += x
    with wave.open(os.path.join(ROOT, f"public/voice/whatsapp-oficina_{nombre}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"fin {T['fin']:.2f} s · {out['frames']} fotogramas · opciones {T['opciones']:.2f} · regla quieta {T['corte_jose'] - T['regla']:.2f} s · hueco sin voz más largo {max(hueco.values()):.2f} s ({max(hueco, key=hueco.get)})")
for k, v in sorted(T.items(), key=lambda q: q[1]): print(f"  {v:6.2f}  f{round(v * FPS):5d}  {k}")
