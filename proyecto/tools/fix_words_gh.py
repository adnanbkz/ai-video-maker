"""Corrige errores típicos de Whisper en las voces de la serie GitHub (2026-10-30) y quita "punto" de noticias de punto IA.
Uso: python3 tools/fix_words_gh.py voice_src/<x>.words.json"""
import json, sys
p = sys.argv[1]
d = json.load(open(p)); w = d["words"]; out = []
i = 0
def merge(a, b, text):
    return {"text": text, "type": "word", "start": a["start"], "end": b["end"]}
while i < len(w):
    t = w[i]["text"]; nx = w[i + 1]["text"] if i + 1 < len(w) else ""
    if t.lower() == "punto" and out and out[-1]["text"] == "de" and len(out) > 1 and out[-2]["text"].lower() == "noticias":
        w[i + 1]["start"] = w[i]["start"]; i += 1; continue
    if t == "Noticias": w[i]["text"] = "noticias"
    if t in ("la", "a") and nx.startswith("gente"):
        out.append({"text": "el" if t == "la" else "a", "type": "word", "start": w[i]["start"], "end": w[i]["start"] + 0.08}) if t == "la" else None
        out.append({"text": "agente" + nx[5:], "type": "word", "start": w[i]["start"] + (0.08 if t == "la" else 0), "end": w[i + 1]["end"]})
        i += 2; continue
    if t == "pidiendo" and nx.startswith("te"):
        out.append(merge(w[i], w[i + 1], "pidiéndote" + nx[2:])); i += 2; continue
    rep = {"Cloud,": "Claude,", "GPT,": "¿GPT,", "Gemini,": "Gemini…?"}
    if t in rep and i < 4: w[i]["text"] = rep[t]
    out.append(w[i]); i += 1
d["words"] = out
json.dump(d, open(p, "w"), ensure_ascii=False)
print(" ".join(x["text"] for x in out))
