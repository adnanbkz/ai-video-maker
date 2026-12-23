"""Grabaciones reales de la web de Meta para el reel Universal Brain (2026-12-12).
- capturas sin la barra fija (model, results, decoding al terminar la animación)
- vídeos (recordVideo) de: cerebro de la portada, cinco cerebros, prueba de tecleo
Uso: python3 tools/reels/grabar_universalbrain.py <carpeta_salida> <chrome-headless-shell>"""
import json, os, shutil, sys, time
from playwright.sync_api import sync_playwright

out, exe = sys.argv[1], sys.argv[2]
URL = "https://aidemos.atmeta.com/universal-brain/blog/"
HIDE = """() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el);
  if ((cs.position === 'fixed' || cs.position === 'sticky') && el.getBoundingClientRect().top < 120 && el.getBoundingClientRect().height < 140) el.style.visibility = 'hidden'; } }"""
BOX = "(s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }"

def warm(pg):
    pg.goto(URL, wait_until="networkidle", timeout=90000); time.sleep(2)
    H = pg.evaluate("document.body.scrollHeight")
    for y in range(0, H, 500):
        pg.evaluate(f"window.scrollTo(0,{y})"); time.sleep(0.25)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe)
    # 1) capturas estáticas sin barra
    pg = b.new_page(viewport={"width": 1100, "height": 1300}, device_scale_factor=2)
    warm(pg)
    pg.click("#dc-tab-typ")
    for sec in ["goal", "data", "model", "results"]:
        pg.locator(f"#{sec}").scroll_into_view_if_needed(); time.sleep(2.5); pg.evaluate(HIDE)
        pg.locator(f"#{sec}").screenshot(path=f"{out}/{sec}.png")
    pg.locator("#dc-typ").scroll_into_view_if_needed(); time.sleep(14); pg.evaluate(HIDE)
    pg.locator("#dc-typ").screenshot(path=f"{out}/typing_panel.png")
    pg.close()
    # 2) vídeos
    boxes = {}
    for name, sel, secs, prep in [("hero", "#hero-stage", 12, None), ("cerebros", "#goal", 10, None), ("tecleo", "#dc-typ", 24, "typ")]:
        d = f"{out}/_vid_{name}"; shutil.rmtree(d, ignore_errors=True)
        ctx = b.new_context(viewport={"width": 1100, "height": 1300}, record_video_dir=d, record_video_size={"width": 1100, "height": 1300})
        pg = ctx.new_page(); warm(pg)
        if prep == "typ": pg.click("#dc-tab-typ")
        pg.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block: 'center'}})"); time.sleep(0.3); pg.evaluate(HIDE)
        t0 = time.time(); boxes[name] = {"box": pg.evaluate(BOX, sel)}
        if prep == "typ":
            # volver al primer ejemplo si hay flechas
            pass
        time.sleep(secs)
        boxes[name]["t0"] = t0
        vid = pg.video.path(); ctx.close()
        shutil.move(vid, f"{out}/{name}.webm"); shutil.rmtree(d, ignore_errors=True)
        print(name, [round(v) for v in boxes[name]["box"]])
    json.dump(boxes, open(f"{out}/video_boxes.json", "w"), indent=1)
    b.close()
