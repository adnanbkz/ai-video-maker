// Uso: node render.js ejemplos/muse-charm.json salida_prefijo
// Genera <prefijo>_miniatura.png (1080x1920) y <prefijo>_miniatura-youtube.png (1280x720)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const cfgPath = path.resolve(process.argv[2]); const out = process.argv[3] || "portada";
  const all = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  const base = path.dirname(cfgPath);
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  for (const [fmt, suf, W, H] of [["9x16", "_miniatura.png", 1080, 1920], ["16x9", "_miniatura-youtube.png", 1280, 720]]) {
    // mezcla por elemento: un ajuste en "16x9"/"9x16" (p. ej. solo x/y) conserva el resto de "comun"
    const over = all[fmt] || {}, cfg = { ...all.comun, ...over, formato: fmt };
    for (const k of ["cara", "visual", "texto", "pegatina"]) if (all.comun && all.comun[k] && over[k]) cfg[k] = { ...all.comun[k], ...over[k] };
    // rutas de imágenes relativas al json
    const fix = (s) => (s && !/^(https?:|data:|file:)/.test(s) ? "file://" + path.resolve(base, s) : s);
    if (cfg.logos) cfg.logos = cfg.logos.map(g => ({ ...g, src: fix(g.src) }));
    if (cfg.cara) cfg.cara = { ...cfg.cara, src: fix(cfg.cara.src) };
    if (cfg.visual) { const v = JSON.parse(JSON.stringify(cfg.visual)); if (v.src) v.src = fix(v.src); (v.paneles || []).forEach(p => p.src = fix(p.src)); (v.items || []).forEach(p => p.src = fix(p.src)); cfg.visual = v; }
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await p.goto("file://" + path.join(__dirname, "portada.html"));
    await p.evaluate(async (c) => { await document.fonts.load("900 100px M"); window.renderPortada(c); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))); }, cfg);
    await p.waitForTimeout(300);
    await p.locator("#c").screenshot({ path: out + suf });
    await p.close(); console.log("ok", out + suf);
  }
  await b.close();
})();
