"""Recortes, clips y marcas del reel Universal Brain (2026-12-12).
Recorta las capturas (fracciones de la captura original), reubica las marcas medidas en el DOM dentro de cada recorte
y escribe src/reels/universalbrain/assets.ts con tamaños y marcas. Los vídeos salen de las grabaciones de la web de Meta.
Uso: python3 tools/reels/prep_universalbrain.py <carpeta material>"""
import json, subprocess, sys
M = sys.argv[1]
OUT = "public/universalbrain"
mk = json.load(open(f"{M}/marcas.json"))
gh = mk  # medidas de GitHub en el mismo json

def size(p):
    w, h = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip().split(",")
    return int(w), int(h)

def crop(src, dst, x0, y0, x1, y1, maxw=2000):
    W, H = size(src)
    cw, ch, cx, cy = round((x1 - x0) * W), round((y1 - y0) * H), round(x0 * W), round(y0 * H)
    sc = f",scale={maxw}:-2" if cw > maxw else ""
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"crop={cw}:{ch}:{cx}:{cy}{sc}", f"{OUT}/{dst}.png"], check=True)
    return size(f"{OUT}/{dst}.png")

def remap(r, x0, y0, x1, y1):
    if r[0] == "el": r = r[1:]
    x, y, w, h = r
    return [round((x - x0) / (x1 - x0), 4), round((y - y0) / (y1 - y0), 4), round(w / (x1 - x0), 4), round(h / (y1 - y0), 4)]

SZ, MK = {}, {}
def add(name, src, box, marks):
    SZ[name] = crop(src, name, *box)
    MK[name] = [remap(r, *box) for r in marks]

D = f"{M}/meta"; G = f"{M}/github"
m = lambda sec, p, i=0: mk[sec]["marks"][p][i]
# 1. gancho: "Thirteen years’ worth / of brain activity"
add("data_titulo", f"{D}/data.png", (0.185, 0.166, 0.82, 0.252), [])
add("model_titulo", f"{D}/model.png", (0.185, 0.14, 0.60, 0.212), [])
add("results_titulo", f"{D}/results.png", (0.185, 0.2, 0.815, 0.262), [])
# 2. resultados: titular + párrafo + cabeceras "#1 overall"
hdr = [r for r in mk["results"]["marks"]["#1 overall"] if abs(r[1] - 0.54) < 0.01]
t74 = [0.4702, 0.2924, 0.0644, 0.0162]  # "74" + "tasks" (medidos por separado: el número va en su propio span)
add("results", f"{D}/results.png", (0.03, 0.198, 0.97, 0.565), hdr + [t74, [0.03 + 0.94 * 0.47, 0.198 + 0.367 * 0.34, 0.94 * 0.06, 0.367 * 0.04]])
# 3. diagrama del modelo (Encoder = un solo modelo; columna de aparatos)
add("diagrama", f"{D}/model.png", (0.03, 0.282, 0.97, 0.548), [[0.455, 0.326, 0.128, 0.14], [0.058, 0.322, 0.188, 0.149], [0.03 + 0.94 * 0.30, 0.282 + 0.266 * 0.42, 0.94 * 0.06, 0.266 * 0.06]])
# 4. escala: titular aparte + gráficas
add("escala_titulo", f"{D}/model.png", (0.185, 0.568, 0.64, 0.6), [m("model", "Bigger models play this game better")])
add("escala", f"{D}/model.png", (0.03, 0.672, 0.97, 0.902), [[0.03 + 0.94 * 0.28, 0.672 + 0.23 * 0.47, 0.94 * 0.06, 0.23 * 0.06]])
# 5. conclusión (investigación)
add("conclusion", f"{D}/release.png", (0.185, 0.27, 0.80, 0.395), [])
# 6. cerebros: nombre del modelo (portada estática)
add("lockup", f"{D}/top.png", (0.03, 0.335, 0.30, 0.495), [])
# 7. GitHub: tabla + nota v0.1, y licencia
# las medidas de GitHub salen un 2,8 % estrechas respecto a la captura (comprobado dibujándolas encima): se escalan en x
GX = lambda r: [r[0] * 1.028, r[1], r[2] * 1.028, r[3]]
gm = {k: [GX(r) for r in v] for k, v in mk["gh_model"]["marks"].items()}
add("gh_model", f"{G}/gh_model.png", (0.0, 0.476, 1.0, 0.96), [gm["(v0.1)"][0], gm["trained on a subset of the pretraining studies"][0], gm["trained on a subset of the pretraining studies"][1], gm["coming soon"][1]])
gl = {k: [GX(r) for r in v if r[0] != "el"] for k, v in mk["gh_license"]["marks"].items()}
add("gh_licencia", f"{G}/gh_license.png", (0.266, 0.58, 0.705, 0.83), [gl["non-commercial use"][0], gl["CC BY-NC 4.0"][0]])
# 8. panel de tecleo (vídeo): marcas relativas al recorte del panel
pane = mk["dc_typ"]["marks"]
TY = (0.0, 0.0, 1.0, 0.85)
MK["tecleo"] = [remap(pane["71%"][0], *TY), remap(pane["63%"][0], *TY), [0.59, 0.63, 0.1, 0.1]]

# fotos reales
F = f"{M}/fotos"
for src, dst in [("eeg_gorro.jpg", "foto_eeg"), ("meg_nimh.jpg", "foto_meg"), ("resonancia2.jpg", "foto_resonancia"), ("fnirs.jpg", "foto_fnirs")]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{F}/{src}", "-vf", "scale='min(1600,iw)':-2", "-q:v", "2", f"{OUT}/{dst}.jpg"], check=True)
    SZ[dst] = size(f"{OUT}/{dst}.jpg")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{F}/chatgpt_logo.png", "-vf", "scale=480:-1", f"{OUT}/chatgpt.png"], check=True)

# vídeos (grabaciones de la web; 1100x1300 a escala CSS)
def vid(src, dst, ss, dur, cx, cy, cw, ch, pad=0):
    vf = f"crop={cw}:{ch}:{cx}:{cy},fps=30" + (f",tpad=stop_mode=clone:stop_duration={pad}" if pad else "")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", src, "-vf", vf, "-an", "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", f"{OUT}/{dst}.mp4"], check=True)
    SZ[dst] = size(f"{OUT}/{dst}.mp4")
def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
h = f"{D}/hero.webm"; vid(h, "hero", dur(h) - 12, 12, 20, 420, 1070, 510)
c = f"{D}/cerebros.webm"; vid(c, "cerebros", dur(c) - 9.5, 9.5, 20, 470, 1060, 220)
# el panel en la grabación: [69, 412, 954, 596]
vid(f"{D}/tecleo.webm", "tecleo", 37.93, 6.0, 69, 412, 954, round(596 * 0.85), pad=6)

open("src/reels/universalbrain/assets.ts", "w").write(
    "// Generado por tools/reels/prep_universalbrain.py: tamaños (px) y marcas [x, y, w, h] en fracciones de cada recorte.\n"
    f"export const SZ: Record<string, [number, number]> = {json.dumps(SZ)};\n"
    f"export const MK: Record<string, [number, number, number, number][]> = {json.dumps(MK)};\n")
print(json.dumps(SZ)); print(json.dumps(MK))
