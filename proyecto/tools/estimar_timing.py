#!/usr/bin/env python3
"""Tiempos ESTIMADOS de un guion (antes de grabar la voz).
Cada párrafo (separado por línea en blanco) = una 'line' = una escena.
uso: python3 tools/estimar_timing.py guion.txt salida.timing.json [silabas_por_segundo]
Cuando exista la voz, se sustituye por los tiempos reales de faster-whisper manteniendo 'line'."""
import json, re, sys

src, dst = sys.argv[1], sys.argv[2]
SPS = float(sys.argv[3]) if len(sys.argv) > 3 else 5.4

def silabas(w):
    t = re.sub(r"[^a-záéíóúüñ0-9]", "", w.lower())
    if not t:
        return 1
    if t.isdigit():
        return 2 * len(t)
    return max(1, len(re.findall(r"[aeiouáéíóúü]+", t)))

pars = [p.strip() for p in open(src, encoding="utf-8").read().split("\n\n") if p.strip()]
t = 0.6
words = []
for li, p in enumerate(pars):
    for w in p.split():
        d = max(0.14, silabas(w) / SPS)
        words.append({"w": w, "line": li, "start": round(t, 3), "end": round(t + d, 3)})
        t += d + 0.03
        if re.search(r"[.?!]$", w):
            t += 0.32
        elif re.search(r"[,:;]$", w):
            t += 0.16
    t += 0.45  # pausa entre párrafos
json.dump({"duration": round(t + 1.0, 2), "words": words}, open(dst, "w", encoding="utf-8"), ensure_ascii=False)
print(len(pars), "párrafos,", len(words), "palabras,", round(t, 1), "s")
