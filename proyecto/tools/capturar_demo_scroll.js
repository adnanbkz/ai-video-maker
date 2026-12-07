const { chromium } = require('playwright');
const [,, name, url, frames, w, h, from, to] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5 });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  await p.addStyleTag({ content: 'body > nav, .navigation, [class*=nav-] , a[href="/"], a[href*="info"]{} ' });
  // ocultar iconos fijos de esquina (navegación del sitio) y casillas de debug
  await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if ((cs.position === 'fixed') && el.getBoundingClientRect().width < 80) el.style.display = 'none'; }
    for (const el of document.querySelectorAll('input[type=checkbox]')) { const f = el.closest('form,fieldset,div'); if (f && f.innerText.length < 200) f.style.display = 'none'; } });
  const info = await p.evaluate(() => { let best = document.scrollingElement, bs = best.scrollHeight - best.clientHeight, dir = 'y';
    for (const el of document.querySelectorAll('*')) { const cs = getComputedStyle(el);
      const y = el.scrollHeight - el.clientHeight, x = el.scrollWidth - el.clientWidth;
      if (/(auto|scroll)/.test(cs.overflowY) && y > bs) { best = el; bs = y; dir = 'y'; }
      if (/(auto|scroll)/.test(cs.overflowX) && x > bs) { best = el; bs = x; dir = 'x'; } }
    best.setAttribute('data-cap', '1'); best.style.scrollSnapType = 'none'; best.style.scrollBehavior = 'auto'; document.documentElement.style.scrollSnapType='none'; return { max: bs, dir, tag: best.tagName + '.' + best.className }; });
  const N = +frames, f0 = +(from || 0), f1 = +(to || 1);
  require('fs').mkdirSync(name, { recursive: true });
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1); const e = f0 + (f1 - f0) * (0.5 - 0.5 * Math.cos(Math.PI * t));
    await p.evaluate(([d, v]) => { const el = document.querySelector('[data-cap]'); if (d === 'x') el.scrollLeft = v; else el.scrollTop = v; }, [info.dir, e * info.max]);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: `${name}/f${String(i).padStart(4, '0')}.png` });
  }
  console.log(name, JSON.stringify(info));
  await b.close();
})();
