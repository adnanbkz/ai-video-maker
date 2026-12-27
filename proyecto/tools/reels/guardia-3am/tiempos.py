"""Tiempos del reel guardia-3am: junta las tomas de voz, saca las palabras y calcula TODOS los momentos del vídeo.

Uso (desde proyecto/):  .venv/bin/python tools/reels/guardia-3am/tiempos.py
Entrada: 2026-12-27_guardia-3am/audios/{n1..n6,j1}.(wav|mp3|m4a). Si falta una toma usa audios/provisional/ (voz del Mac).
Salida:  src/reels/guardia-3am/tiempos.json  (lo leen Blender, las pantallas, los textos y la mezcla)
         public/voice/guardia-3am_narrador.wav y _jose.wav (pistas enteras, ya colocadas en el tiempo)
"""
import json, os, re, subprocess, sys, unicodedata, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-27_guardia-3am"))
SR, FPS = 44100, 30
TOMAS = {
    "n1": "Tienes guardia, y te suena el pager a las tres de la mañana.",
    "n2": "Abres tu ThinkPad corriendo.",
    "n3": "Abres la terminal, te conectas por SSH, lanzas el script para ver los logs,",
    "n4": "y te sale esto en producción.",
    "n5": "Me cago en la leche, es el fokin becario. Voy a mandarle un regalo.",
    "j1": "Ahora sí me van a tomar en serio.",
    "n6": "Sígueme en noticiasde.ia para no perderte más información útil.",
}
SAY = {"n": ("Reed (Spanish (Spain))", 205), "j": ("Rocko (Spanish (Spain))", 190)}


def ruta(k):
    for ext in ("wav", "mp3", "m4a"):
        p = os.path.join(W, "audios", f"{k}.{ext}")
        if os.path.exists(p):
            return p, False
    p = os.path.join(W, "audios/provisional", f"{k}.aiff")
    if not os.path.exists(p):
        v, r = SAY[k[0]]
        subprocess.run(["say", "-v", v, "-r", str(r), "-o", p, TOMAS[k].replace("noticiasde.ia", "noticias de punto i a").replace("SSH", "ese ese hache")], check=True)
    return p, True


def leer(p, sr):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64) / 32768


def recorta(x):
    """quita solo el silencio digital de los extremos (deja 40 ms delante y 90 ms detrás)"""
    e = np.sqrt(np.convolve(x ** 2, np.ones(441) / 441, mode="same"))
    on = np.where(e > max(e.max() * 0.012, 1e-4))[0]
    return x[max(0, on[0] - int(0.04 * SR)): min(len(x), on[-1] + int(0.09 * SR))]


def norm(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def alinea(k, x):
    """tiempos por palabra: Whisper local y encaje proporcional sobre el texto conocido"""
    from faster_whisper import WhisperModel
    global _M
    if "_M" not in globals():
        import glob
        _M = WhisperModel(glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/*"))[0], device="cpu", compute_type="int8")
    n16 = int(len(x) * 16000 / SR)
    a16 = np.interp(np.linspace(0, len(x) - 1, n16), np.arange(len(x)), x).astype(np.float32)
    segs, _ = _M.transcribe(a16, language="es", word_timestamps=True, initial_prompt=TOMAS[k], beam_size=5)
    w = [(norm(q.word), q.start, q.end) for s in segs for q in s.words if norm(q.word)]
    ref = TOMAS[k].split()
    import difflib
    sm = difflib.SequenceMatcher(None, [norm(r) for r in ref], [a for a, _, _ in w], autojunk=False)
    t = [None] * len(ref)
    for i, j, n in sm.get_matching_blocks():
        for q in range(n):
            t[i + q] = (w[j + q][1], w[j + q][2])
    dur = len(x) / SR
    # huecos: reparto por número de letras entre las palabras conocidas de los lados
    i = 0
    while i < len(ref):
        if t[i] is None:
            j = i
            while j < len(ref) and t[j] is None:
                j += 1
            a = t[i - 1][1] if i else 0.04
            b = t[j][0] if j < len(ref) else dur - 0.09
            L = [max(2, len(norm(r))) for r in ref[i:j]]
            c = a
            for q, l in enumerate(L):
                e = c + (b - a) * l / sum(L)
                t[i + q] = (c, e)
                c = e
            i = j
        else:
            i += 1
    return [dict(w=r, s=round(a, 3), e=round(b, 3)) for r, (a, b) in zip(ref, t)], " ".join(a for a, _, _ in w)


tomas, falta = {}, []
for k in TOMAS:
    p, prov = ruta(k)
    x = recorta(leer(p, SR))
    x = x / max(np.abs(x).max(), 1e-6) * 0.8
    pal, oido = alinea(k, x)
    tomas[k] = dict(x=x, d=len(x) / SR, pal=pal, prov=prov)
    if prov:
        falta.append(k)
    print(f"{k} {'PROVISIONAL' if prov else 'ok':12s} {len(x)/SR:5.2f}s  oído: {oido}")


def pal(k, palabra, lado="s"):
    for q in tomas[k]["pal"]:
        if norm(q["w"]) == norm(palabra):
            return q[lado]
    raise KeyError((k, palabra))


# ---------- la línea de tiempo (segundos absolutos) ----------
T, ini = {}, {}
D = lambda k: tomas[k]["d"]
def pon(k, t):
    ini[k] = t
    T[f"{k}_s"], T[f"{k}_e"] = t, t + D(k)
A = lambda k, w, lado="s": ini[k] + pal(k, w, lado)

T["alarma"] = 0.0
pon("n1", 0.9)
T["gancho_fin"] = max(3.0, A("n1", "pager", "e") + 0.4)
T["mano_movil"] = T["n1_e"] - 1.0          # la mano entra hacia el móvil
T["silencia"] = T["n1_e"] + 0.05            # dedo en la pantalla: la alarma calla
T["giro"] = T["silencia"] + 0.3             # te incorporas y giras la cabeza hacia el portátil
T["giro_fin"] = T["giro"] + 0.75
pon("n2", T["giro"] + 0.35)
T["agarra"] = T["giro_fin"] + 0.05          # las dos manos llegan a la tapa
T["abre"] = max(T["agarra"] + 0.4, A("n2", "ThinkPad"))
T["abierto"] = T["abre"] + 0.75             # tapa arriba; el teclado se enciende a mitad de recorrido
T["teclado_on"] = T["abre"] + 0.4
T["trackpoint"] = T["teclado_on"] + 0.12
pon("n3", max(T["n2_e"] + 0.45, T["abierto"] + 0.35))
T["terminal"] = T["abierto"] + 0.15         # aparece el prompt local
T["ssh_tecleo"] = T["n3_s"] + 0.2
T["ssh_enter"] = A("n3", "SSH", "e") + 0.05
T["script_tecleo"] = max(T["ssh_enter"] + 0.35, A("n3", "lanzas"))
T["script_enter"] = max(T["script_tecleo"] + 0.6, A("n3", "script", "e"))
T["logs"] = T["script_enter"] + 0.1
pon("n4", max(T["n3_e"] + 0.12, T["logs"] + 1.6))
T["wannacry"] = A("n4", "esto")             # IMPACTO: banner rojo
T["opciones"] = T["n4_e"] + 0.9             # entra "¿Qué haces?" y A, B, C, D (0,22 s cada una)
T["crono"] = T["opciones"] + 1.2            # 00:10
T["jefe"] = T["crono"] + 4.6                # vibra el móvil: mensaje del jefe
T["respuesta"] = T["crono"] + 10.0          # 00:00 -> D en verde
T["explica1"] = T["respuesta"] + 0.9        # "WannaCry ataca Windows."
T["explica2"] = T["explica1"] + 1.9         # "Tu servidor es Linux."
T["explica_fin"] = T["explica2"] + 2.1
T["panel"] = T["explica2"] + 1.5            # tmux parte la pantalla
T["who_tecleo"] = T["panel"] + 0.45
T["who_enter"] = T["who_tecleo"] + 0.5
T["who_sale"] = T["who_enter"] + 0.15       # dos usuarios conectados: 1,3 s quieto para leerlo
T["becario_marca"] = T["who_sale"] + 1.0    # se resalta la línea del becario
pon("n5", T["who_sale"] + 1.5)
T["regalo_tecleo"] = A("n5", "Voy") - 0.15
T["regalo_enter"] = max(T["n5_e"] + 0.02, T["regalo_tecleo"] + 1.5)
T["corte_jose"] = T["regalo_enter"] + 0.45  # CORTE DURO: ya no es pov, José de lado
pon("j1", T["corte_jose"] + 1.6)
T["apagon"] = A("j1", "serio")              # 2 fotogramas en negro
T["calavera"] = T["apagon"] + 2 / FPS       # Petya en rojo
T["susto"] = T["calavera"] + 0.2
T["zoom_gafas"] = T["calavera"] + 0.9
T["congela"] = T["zoom_gafas"] + 1.7        # se congela con la calavera en las gafas
T["marcador"] = T["congela"] + 0.35         # Guardia 1 — Becario José 0
pon("n6", T["marcador"] + 0.9)
T["fin"] = T["n6_e"] + 1.0
T = {k: round(v * FPS) / FPS for k, v in T.items()}  # todo cae en fotograma exacto

# ---------- servidores que van cayendo (Adnan, 2026-12-27: "a medida que pasa el tiempo que se vayan cayendo más") ----------
# De 1 a 214 entre la alarma y `respuesta`, cada vez más deprisa; salto a 48 al salir WannaCry; en `respuesta` baja a 0.
import random
_r = random.Random(3)
serv = [(0.0, 1)]
def caen(t0, t1, n0, n1, curva, sep0, sep1):
    """caídas sueltas de n0 a n1 entre t0 y t1; la separación baja de sep0 a sep1 segundos"""
    x = t0
    while True:
        k = (x - t0) / (t1 - t0)
        x += (sep0 + (sep1 - sep0) * k) * _r.uniform(0.75, 1.25)
        if x >= t1 - 0.05:
            break
        n = round(n0 + (n1 - n0) * ((x - t0) / (t1 - t0)) ** curva)
        if n > serv[-1][1]:
            serv.append((round(x * FPS) / FPS, n))
caen(1.0, T["wannacry"], 1, 31, 1.7, 1.5, 0.45)
serv.append((T["wannacry"], 48))
caen(T["wannacry"] + 0.3, T["respuesta"], 48, 214, 1.8, 0.8, 0.14)
serv.append((T["respuesta"], 0))
# tensión de la música, 0..1: sube siempre hasta `respuesta`, con escalones en los golpes de la historia
tension = [(0.0, 0.08), (T["silencia"], 0.14), (T["abierto"], 0.24), (T["logs"], 0.40), (T["wannacry"] - 0.07, 0.58),
           (T["wannacry"], 0.62), (T["crono"], 0.68), (T["jefe"], 0.80), (T["respuesta"] - 3, 0.92), (T["respuesta"] - 0.05, 1.0), (T["respuesta"], 0.0)]

pal_abs = [dict(toma=k, w=q["w"], s=round(ini[k] + q["s"], 3), e=round(ini[k] + q["e"], 3)) for k in TOMAS for q in tomas[k]["pal"]]
out = dict(fps=FPS, provisional=falta, frames=round(T["fin"] * FPS), t={k: round(v, 4) for k, v in T.items()}, palabras=pal_abs,
           servidores=[dict(t=round(a, 4), n=n) for a, n in serv], tension=[[round(a, 4), v] for a, v in tension])
json.dump(out, open(os.path.join(ROOT, "src/reels/guardia-3am/tiempos.json"), "w"), ensure_ascii=False, indent=1)
n = int((T["fin"] + 0.5) * SR)
os.makedirs(os.path.join(ROOT, "public/voice"), exist_ok=True)
for nombre, pref in (("narrador", "n"), ("jose", "j")):
    b = np.zeros(n)
    for k in TOMAS:
        if k[0] == pref:
            i = int(ini[k] * SR)
            b[i:i + len(tomas[k]["x"])] += tomas[k]["x"]
    with wave.open(os.path.join(ROOT, f"public/voice/guardia-3am_{nombre}.wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
print("\nfin", T["fin"], "s ·", out["frames"], "fotogramas · provisionales:", falta or "ninguna")
print("servidores:", " ".join(f"{a:.1f}s:{n}" for a, n in serv))
for k, v in sorted(T.items(), key=lambda q: q[1]):
    print(f"  {v:6.2f}  f{round(v*FPS):5d}  {k}")
