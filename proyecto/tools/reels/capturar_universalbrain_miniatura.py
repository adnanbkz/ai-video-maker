"""Capturas de la cabeza de puntos de la portada de Meta a alta resolución (DSF 3) para la miniatura del reel
Universal Brain (2026-12-12). La animación cambia de aparato cada pocos segundos: saca una captura cada 0,8 s y luego
se elige la mejor. Uso: python3 tools/reels/capturar_universalbrain_miniatura.py <carpeta_salida> <chrome-headless-shell>"""
import os, sys, time
from playwright.sync_api import sync_playwright

out, exe = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
URL = "https://aidemos.atmeta.com/universal-brain/blog/"
HIDE = """() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el);
  if ((cs.position === 'fixed' || cs.position === 'sticky') && el.getBoundingClientRect().top < 120 && el.getBoundingClientRect().height < 140) el.style.visibility = 'hidden'; } }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe, args=["--use-angle=metal", "--enable-gpu"])
    pg = b.new_page(viewport={"width": 1100, "height": 1300}, device_scale_factor=3)
    pg.goto(URL, wait_until="networkidle", timeout=90000); time.sleep(3)
    pg.evaluate("document.querySelector('#hero-stage').scrollIntoView({block: 'center'})"); time.sleep(1); pg.evaluate(HIDE)
    for i in range(24):
        pg.locator("#hero-stage").screenshot(path=f"{out}/cabeza_{i:02d}.png")
        time.sleep(0.8)
    b.close()
print("ok")
