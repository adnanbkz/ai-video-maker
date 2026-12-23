"""README real de facebookresearch/universal-brain: tabla de modelos + nota v0.1, y licencia. (2026-12-12)
Uso: python3 tools/reels/capturar_universalbrain_github.py <carpeta_salida> <chrome-headless-shell>"""
import json, sys, time
from playwright.sync_api import sync_playwright
out, exe = sys.argv[1], sys.argv[2]
PHR = ["released checkpoints (v0.1) were trained on a subset of the pretraining studies", "coming soon",
       "Weights: CC BY-NC 4.0 (non-commercial use)", "Code: MIT", "universal-brain-large", "One model, five devices",
       "Pretrained on 113k hours of recordings", "First on every device of NeuralBench"]
JS = """(a) => { const [sel, phr] = a; const root = document.querySelector(sel).getBoundingClientRect(); const res = {};
 const w = document.createTreeWalker(document.querySelector(sel), NodeFilter.SHOW_TEXT); let n; const ns = []; while ((n = w.nextNode())) ns.push(n);
 for (const p of phr) { res[p] = []; for (const tn of ns) { const i = tn.data.indexOf(p); if (i < 0) continue;
   const r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + p.length);
   for (const q of r.getClientRects()) if (q.width > 0) res[p].push([(q.left - root.left) / root.width, (q.top - root.top) / root.height, q.width / root.width, q.height / root.height]); } }
 return { size: [root.width, root.height], marks: res }; }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe)
    pg = b.new_page(viewport={"width": 1000, "height": 1400}, device_scale_factor=2, color_scheme="light")
    pg.goto("https://github.com/facebookresearch/universal-brain", wait_until="networkidle", timeout=90000); time.sleep(2)
    pg.add_style_tag(content="header, .AppHeader, .js-header-wrapper { display:none !important }")
    # envolver en un div cada tramo del README para hacerle captura
    pg.evaluate("""() => {
      const art = document.querySelector('article.markdown-body');
      const kids = [...art.children];
      const wrap = (fromText, toText, id) => {
        const i = kids.findIndex(k => k.textContent.trim().startsWith(fromText));
        let j = kids.findIndex((k, x) => x > i && k.textContent.trim().startsWith(toText));
        if (i < 0) return; if (j < 0) j = kids.length;
        const d = document.createElement('div'); d.id = id; d.style.padding = '18px 24px'; d.style.background = '#fff';
        art.insertBefore(d, kids[i]); for (let x = i; x < j; x++) d.appendChild(kids[x]);
      };
      wrap('Highlights', 'Model', 'gh_highlights');
      wrap('Model', 'Tutorials', 'gh_model');
      wrap('License', '\u0000', 'gh_license');
    }""")
    time.sleep(1)
    meta = {}
    for id_ in ["gh_highlights", "gh_model", "gh_license"]:
        if pg.locator(f"#{id_}").count() == 0: print("falta", id_); continue
        pg.locator(f"#{id_}").screenshot(path=f"{out}/{id_}.png")
        meta[id_] = pg.evaluate(JS, [f"#{id_}", PHR])
        print(id_, meta[id_]["size"])
    json.dump(meta, open(f"{out}/marks.json", "w"), indent=1)
    b.close()
