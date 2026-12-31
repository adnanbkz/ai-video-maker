"""timing.json con la GRAFÍA DEL GUION y los tiempos de Whisper (así los subtítulos nunca heredan errores de oído).
Uso: python3 -I tools/timing_guion.py guiones.txt words.json voz.wav src/reels/<tema>/timing.json
Las palabras que Whisper no reconoce igual se reparten el hueco entre las vecinas que sí coinciden."""
import json, re, sys, difflib, unicodedata, wave
txt, wj, wav, out = sys.argv[1:5]
n = lambda s: re.sub(r"[^a-z0-9]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn"))
S = open(txt, encoding="utf-8").read().split()
W = [w for w in json.load(open(wj, encoding="utf-8"))["words"] if n(w["text"])]
a, b = [n(x) for x in S], [n(w["text"]) for w in W]
t = [None] * len(S)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == "equal":
        for k in range(i2 - i1): t[i1 + k] = (W[j1 + k]["start"], W[j1 + k]["end"])
    elif i2 > i1:
        s = W[j1]["start"] if j1 < len(W) else W[-1]["end"]
        e = W[j2 - 1]["end"] if j2 > j1 else s + 0.05
        L = [len(a[i]) for i in range(i1, i2)]; c = s
        for i in range(i1, i2):
            d = (e - s) * L[i - i1] / sum(L); t[i] = (c, c + d); c += d
        print("repartido:", S[i1:i2], [w["text"] for w in W[j1:j2]], round(s, 2), round(e, 2))
line, words = 0, []
for w, (s, e) in zip(S, t):
    words.append({"w": w, "line": line, "start": round(s, 3), "end": round(e, 3)})
    if re.search(r"[.?!]$", w): line += 1
with wave.open(wav) as f: dur = f.getnframes() / f.getframerate()
assert all(x["start"] <= y["start"] for x, y in zip(words, words[1:])), "tiempos desordenados"
json.dump({"duration": round(dur, 3), "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(out, len(words), "palabras", line, "frases", round(dur, 2), "s")
