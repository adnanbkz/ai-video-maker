"""Tiempos provisionales a partir del guion, para montar escenas antes de tener la voz.
Uso: python3 tools/placeholder_timing.py guiones/<tema>.md src/reels/<tema>/timing.json
Lee solo la sección "## Guion" (sin los rótulos **[...]**). ~2,7 palabras/s, pausas en comas y puntos.
Marca "placeholder": true para que el vídeo no cargue la mezcla de audio.
"""
import json, re, sys

src, out = sys.argv[1:3]
txt = open(src, encoding="utf-8").read().split("## Guion", 1)[1].split("\n## ", 1)[0]
txt = re.sub(r"\*\*\[.*?\]\*\*", " ", txt).replace("...", "…")
toks = txt.split()
# "noticiasde.ia" se queda como una palabra (igual que from_transcript.py)
t, words, line = 0.4, [], 0
for w in toks:
    d = 0.1 + 0.04 * len(re.sub(r"\W", "", w))
    words.append({"w": w, "line": line, "start": round(t, 3), "end": round(t + d, 3)})
    t += d + 0.03
    if re.search(r"[.?!…:]$", w):
        t += 0.35
        line += 1
    elif w.endswith(","):
        t += 0.15
json.dump({"duration": round(t + 0.6, 3), "placeholder": True, "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(words), "palabras,", round(t, 1), "s")
