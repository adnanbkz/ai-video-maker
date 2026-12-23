"""Convierte la transcripción con tiempos por palabra (ElevenLabs Scribe, words.json)
en src/reels/<tema>/timing.json, con el mismo formato que tools/align.py.
Uso: python3 tools/from_transcript.py voice_src/<tema>.words.json public/voice/<tema>.wav src/reels/<tema>/timing.json
"""
import json, re, subprocess, sys

src, wav, out = sys.argv[1:4]
ws = [w for w in json.load(open(src, encoding="utf-8"))["words"] if w.get("type", "word") == "word"]
# "Noticias de IA" -> marca del canal
merged = []
i = 0
while i < len(ws):
    t = [w["text"] for w in ws[i : i + 3]]
    if len(t) == 3 and t[0].lower() == "noticias" and t[1].lower() == "de" and t[2].lower().startswith("ia"):
        merged.append({"text": "noticiasde.ia" + t[2][2:], "start": ws[i]["start"], "end": ws[i + 2]["end"]})
        i += 3
    else:
        merged.append(ws[i])
        i += 1
line = 0
words = []
for w in merged:
    words.append({"w": w["text"], "line": line, "start": round(w["start"], 3), "end": round(w["end"], 3)})
    if re.search(r"[.?!]$", w["text"]):
        line += 1
log = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], capture_output=True, text=True).stdout
json.dump({"duration": float(log), "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(words), "palabras,", line, "frases")
