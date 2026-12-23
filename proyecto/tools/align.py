"""Alinea el guion con el audio sin ASR: detecta silencios con ffmpeg y reparte
las palabras por sílabas dentro del tiempo con voz. Escribe src/reels/<tema>/timing.json.
Uso: python3 tools/align.py guiones/php2shell.md public/voice/php2shell.wav src/reels/php2shell/timing.json [frase=segundo ...]
Opcional: "7=41.51" fuerza que la frase 7 (numeración del guion) empiece en ese segundo, si el
reparto automático la coloca en la pausa equivocada.
"""
import json, re, subprocess, sys

guion, wav, out = sys.argv[1:4]
lines = [re.sub(r"^\d+\.\s*", "", l.strip()) for l in open(guion, encoding="utf-8") if re.match(r"^\d+\.", l)]
words = []
for li, l in enumerate(lines):
    for w in l.split():
        words.append({"w": w, "line": li})

SPOKEN = {"php2shell": 6, "php": 4, "ia": 2, "noticiasde.ia": 7, "21": 4, "wordpress": 3, "wiz": 1, "calif": 2,
          "chatgpt": 4, "gpt": 3, "gpt-1": 4, "gpt-2": 4, "gpt-3": 4, "t": 1, "openai": 4, "ias": 2, "google": 2,
          "transformer": 3, "elon": 2, "musk": 1, "sam": 1, "altman": 2, "2015": 4, "2017": 6, "2018": 5, "2019": 6,
          "2020": 4, "2022": 5, "30": 2}

def syl(w):
    k = w.lower().strip(".,:;!?¿¡\"")
    if k in SPOKEN:
        return SPOKEN[k]
    w = re.sub(r"[^a-záéíóúüñ0-9]", "", w.lower())
    if w.isdigit():
        return 2 * len(w)
    n = len(re.findall(r"[aeiouáéíóúü]+", w))
    return max(1, n)

log = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
dur = float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", log).groups()[2]) + 60 * int(re.search(r"Duration: (\d+):(\d+)", log).group(2))
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
segs, cur = [], 0.0
for s, e in sil:
    if s - cur > 0.12:
        segs.append((cur, s))
    cur = e
if dur - cur > 0.12:
    segs.append((cur, dur))
speech = sum(e - s for s, e in segs)

def to_real(x):  # x en segundos de voz -> tiempo real
    for s, e in segs:
        if x < e - s:
            return s + x
        x -= e - s
    return segs[-1][1]

def to_speech(t):  # tiempo real -> segundos de voz
    x = 0.0
    for a, b in segs:
        if t <= a:
            return x
        if t <= b:
            return x + t - a
        x += b - a
    return x

weights = [syl(w["w"]) for w in words]
cum = [0.0]
for wt in weights:
    cum.append(cum[-1] + wt)
total = cum[-1]
# 1) estimación proporcional del inicio de cada palabra (en tiempo de voz)
est = [c / total * speech for c in cum]
# 2) anclas: fin de frase (. ? ! :) se ajusta al silencio más cercano
gaps = [(segs[i][1], segs[i + 1][0]) for i in range(len(segs) - 1)]
anchors = [(0, 0.0)]
last_gap = -1
for i, w in enumerate(words[:-1]):
    if re.search(r"[.?!:]\"?$", w["w"]):
        t_est = to_real(est[i + 1])
        best = None
        for gi, (a, b) in enumerate(gaps):
            if gi <= last_gap:
                continue
            d = abs((a + b) / 2 - t_est) - 1.5 * (b - a)
            if d < 1.6 and (best is None or d < best[0]):
                best = (d, gi)
        if best:
            last_gap = best[1]
            anchors.append((i + 1, to_speech(gaps[best[1]][1])))
for arg in sys.argv[4:]:
    li, sec = arg.split("=")
    i0 = next(i for i, w in enumerate(words) if w["line"] == int(li) - 1)
    ts = to_speech(float(sec))
    anchors = [(i, x) for i, x in anchors if (i < i0 and x < ts) or (i > i0 and x > ts)] + [(i0, ts)]
    anchors.sort()
anchors.append((len(words), speech))
# 3) reparto por sílabas entre anclas
pos = [0.0] * (len(words) + 1)
for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
    span = cum[i1] - cum[i0]
    for k in range(i0, i1 + 1):
        pos[k] = t0 + (cum[k] - cum[i0]) / span * (t1 - t0) if span else t0
for i, w in enumerate(words):
    w["start"] = round(to_real(pos[i]), 3)
    w["end"] = round(to_real(pos[i + 1] - 1e-6), 3)
# una palabra nunca empieza dentro de un silencio
for w in words:
    for a, b in gaps:
        if a - 0.01 <= w["start"] < b:
            w["start"] = round(b, 3)
        if a < w["end"] <= b + 0.01 and w["end"] - w["start"] > 0:
            w["end"] = round(max(a, w["start"] + 0.05), 3)

json.dump({"duration": dur, "segments": segs, "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for li, l in enumerate(lines):
    ws = [w for w in words if w["line"] == li]
    print(f"{ws[0]['start']:6.2f}-{ws[-1]['end']:6.2f}  {l[:70]}")
