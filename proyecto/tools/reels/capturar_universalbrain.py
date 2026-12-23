"""Capturas reales para el reel Universal Brain (2026-12-12).
Secciones de la web de Meta a deviceScaleFactor 2 + rectángulos de las frases a marcar (fracciones de cada captura).
Uso: python3 tools/reels/capturar_universalbrain.py <carpeta_salida> <chrome-headless-shell>"""
import json, sys, time
from playwright.sync_api import sync_playwright

out, exe = sys.argv[1], sys.argv[2]
URL = "https://aidemos.atmeta.com/universal-brain/blog/"
PHRASES = ["113,000", "526 studies", "35,000 people", "Thirteen years", "electric fields, at the scalp", "blood oxygen, by MRI",
           "71%", "63%", "el signo conserva los resultados", "el cielo conmarca los resultados", "el fuego no marca los resultados",
           "74 tasks", "60 existing models", "first for each of the five devices", "Number one on every device",
           "Bigger models play this game better", "keep improving throughout training", "hiding three quarters",
           "One brain, many ways to record it", "same encoder", "Brain2Qwerty"]
RECT_JS = """(phr) => {
  const res = {};
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; const nodes = [];
  while ((n = walker.nextNode())) nodes.push(n);
  for (const p of phr) {
    res[p] = [];
    for (const tn of nodes) {
      const i = tn.data.indexOf(p);
      if (i < 0) continue;
      const r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + p.length);
      for (const q of r.getClientRects()) if (q.width > 0) res[p].push([q.left + scrollX, q.top + scrollY, q.width, q.height]);
    }
  }
  return res;
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe)
    pg = b.new_page(viewport={"width": 1100, "height": 1300}, device_scale_factor=2)
    pg.goto(URL, wait_until="networkidle", timeout=90000)
    time.sleep(3)
    # recorrer la página despacio para disparar las animaciones de entrada
    H = pg.evaluate("document.body.scrollHeight")
    for y in range(0, H, 400):
        pg.evaluate(f"window.scrollTo(0,{y})"); time.sleep(0.35)
    pg.click("#dc-tab-typ"); time.sleep(1.5)
    meta = {}
    for sec in ["top", "goal", "data", "model", "results", "decoding", "release"]:
        el = pg.locator(f"#{sec}")
        el.scroll_into_view_if_needed(); time.sleep(2.5)
        bb = el.bounding_box()
        box = pg.evaluate(f"(() => {{ const r = document.getElementById('{sec}').getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height]; }})()")
        el.screenshot(path=f"{out}/{sec}.png")
        meta[sec] = {"box": box}
        print(sec, [round(v) for v in box])
    meta["phrases"] = pg.evaluate(RECT_JS, PHRASES)
    json.dump(meta, open(f"{out}/rects.json", "w"), indent=1)
    b.close()
