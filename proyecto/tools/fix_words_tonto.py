"""Arregla la transcripción del reel chatgpt-mas-tonto: tildes, 39 %, marca del canal.
Uso: python3 tools/fix_words_tonto.py src/tonto.timing.json"""
import json, re, sys
p = sys.argv[1]
d = json.load(open(p, encoding="utf-8"))
FIX = {"lia": "lía", "lie": "líe", "pegaselo": "pégaselo", "pegárselo": "pégaselo", "aía": "IA", "salesforce": "Salesforce"}
out = []
ws = d["words"]
i = 0
while i < len(ws):
    w = dict(ws[i])
    core = re.sub(r"[^\wáéíóúñ]", "", w["w"].lower())
    tail = re.sub(r"^.*?([.,?!:;…]*)$", r"\1", w["w"])
    if core in FIX:
        w["w"] = FIX[core] + tail
    # "39" + "%" -> "39%"
    if re.fullmatch(r"\d+", w["w"]) and i + 1 < len(ws) and ws[i + 1]["w"].startswith("%"):
        w["w"] = w["w"] + "%"
        w["end"] = ws[i + 1]["end"]
        i += 1
    # "noticias de (punto) IA" -> marca
    texts = [x["w"].lower().strip(".,") for x in ws[i : i + 4]]
    if texts[:1] == ["noticias"]:
        n = 4 if texts[2:3] == ["punto"] else 3
        if len(texts) >= n and texts[n - 1].startswith("ia"):
            w = {"w": "noticiasde.ia", "line": w["line"], "start": ws[i]["start"], "end": ws[i + n - 1]["end"]}
            i += n
            out.append(w)
            continue
    out.append(w)
    i += 1
d["words"] = out
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(" ".join(x["w"] for x in out))
