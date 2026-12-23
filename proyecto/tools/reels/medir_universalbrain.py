"""Mide (en el DOM) dónde están las frases a marcar, relativas al elemento capturado. (2026-12-12)
Uso: python3 tools/reels/medir_universalbrain.py <salida.json> <chrome-headless-shell>"""
import json, sys, time
from playwright.sync_api import sync_playwright
out, exe = sys.argv[1], sys.argv[2]
JS = """(a) => { const [sel, phr] = a; const root = document.querySelector(sel); const R = root.getBoundingClientRect(); const res = {};
 const N = s => s.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ');
 const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const ns = []; while ((n = w.nextNode())) ns.push(n);
 const rel = q => [(q.left - R.left) / R.width, (q.top - R.top) / R.height, q.width / R.width, q.height / R.height].map(v => +v.toFixed(4));
 for (const p of phr) { res[p] = [];
   for (const tn of ns) { const d = N(tn.data); const i = d.indexOf(p); if (i < 0) continue;
     // índice equivalente en el texto original (mismos caracteres salvo espacios colapsados)
     let k = 0, j = 0; while (j < i && k < tn.data.length) { if (/\\s/.test(tn.data[k])) { while (k + 1 < tn.data.length && /\\s/.test(tn.data[k + 1])) k++; } k++; j++; }
     const r = document.createRange(); r.setStart(tn, k); r.setEnd(tn, Math.min(tn.data.length, k + p.length));
     for (const q of r.getClientRects()) if (q.width > 0) res[p].push(rel(q)); }
   if (!res[p].length) { let best = null; for (const el of root.querySelectorAll('*')) { if (N(el.textContent).includes(p)) { if (!best || el.textContent.length < best.textContent.length) best = el; } }
     if (best) res[p].push(['el'].concat(rel(best.getBoundingClientRect()))); } }
 return { size: [R.width, R.height], marks: res }; }"""
HIDE = """() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el);
  if ((cs.position === 'fixed' || cs.position === 'sticky') && el.getBoundingClientRect().top < 120 && el.getBoundingClientRect().height < 140) el.style.visibility = 'hidden'; } }"""
res = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe)
    pg = b.new_page(viewport={"width": 1100, "height": 1300}, device_scale_factor=1)
    pg.goto("https://aidemos.atmeta.com/universal-brain/blog/", wait_until="networkidle", timeout=90000); time.sleep(2)
    pg.click("#dc-tab-typ"); time.sleep(1)
    for sec, phr in [("#data", ["113,000 hours", "526", "35,000 people", "Thirteen years’ worth"]),
                     ("#results", ["74 tasks", "60 existing models", "#1 overall", "It comes first for each of the five devices", "Number one on every device"]),
                     ("#model", ["Bigger models play this game better", "same encoder", "hiding three quarters of each recording", "One model learns"]),
                     ("#goal", ["One brain, many", "ways to record it"]),
                     ("#top", ["113,000 hours"])]:
        pg.locator(sec).scroll_into_view_if_needed(); time.sleep(1.5); pg.evaluate(HIDE)
        res[sec[1:]] = pg.evaluate(JS, [sec, phr])
    # panel de tecleo: el contenedor con pestañas (padre de #dc-typ) y el propio #dc-typ
    pg.evaluate("document.querySelector('#dc-typ').scrollIntoView({block:'center', behavior:'instant'})"); time.sleep(1.5)
    res["dc_typ_viewport"] = pg.evaluate("(() => { const r = document.querySelector('#dc-typ').getBoundingClientRect(); const p = document.querySelector('#dc-typ').closest('.fig, .card, section > div') ; const q = (p||document.querySelector('#dc-typ').parentElement).getBoundingClientRect(); return {pane:[r.left,r.top,r.width,r.height], panel:[q.left,q.top,q.width,q.height]}; })()")
    res["dc_typ"] = pg.evaluate(JS, ["#dc-typ", ["71%", "63%", "Typed", "Our model", "Brain2Qwerty"]])
    pg.goto("https://github.com/facebookresearch/universal-brain", wait_until="networkidle", timeout=90000); time.sleep(2)
    pg.evaluate("""() => { const art = document.querySelector('article.markdown-body'); const kids = [...art.children];
      const wrap = (a, z, id) => { const i = kids.findIndex(k => k.textContent.trim().startsWith(a)); let j = kids.findIndex((k, x) => x > i && k.textContent.trim().startsWith(z)); if (i < 0) return; if (j < 0) j = kids.length;
        const d = document.createElement('div'); d.id = id; d.style.padding = '18px 24px'; d.style.background = '#fff'; art.insertBefore(d, kids[i]); for (let x = i; x < j; x++) d.appendChild(kids[x]); };
      wrap('Highlights', 'Model', 'gh_highlights'); wrap('Model', 'Tutorials', 'gh_model'); wrap('License', '\\u0000', 'gh_license'); }""")
    for sec, phr in [("#gh_license", ["Code: MIT.", "Weights: CC BY-NC 4.0 (non-commercial use).", "CC BY-NC 4.0", "non-commercial use"]),
                     ("#gh_highlights", ["One model, five devices", "113k hours", "First on every device of NeuralBench"]),
                     ("#gh_model", ["trained on a subset of the pretraining studies", "(v0.1)", "coming soon"])]:
        res[sec[1:]] = pg.evaluate(JS, [sec, phr])
    b.close()
json.dump(res, open(out, "w"), indent=1)
for k, v in res.items():
    if "marks" in v:
        for p, rs in v["marks"].items(): print(k, "|", p, "|", rs)
    else: print(k, v)
