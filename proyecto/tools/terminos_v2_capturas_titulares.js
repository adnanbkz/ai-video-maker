const { chromium } = require('playwright');
const fs = require('fs');
const jobs = [
 { n: 'h_param', u: 'https://www.xatakamovil.com/movil-y-sociedad/meta-se-crece-chatgpt-llama-3-1-casi-medio-billon-parametros-codigo-abierto', terms: ['Meta', 'Llama 3.1', 'medio billón de parámetros'] },
 { n: 'h_tokens', u: 'https://wwwhatsnew.com/2026/10/18/ia-se-olvida-tokens-ventana-de-contexto/', terms: ['TOKENS', 'VENTANA DE CONTEXTO'] },
 { n: 'h_local', u: 'https://wwwhatsnew.com/2026/04/25/ia-local-ollama-lm-studio-ejecutar-ia-tu-ordenador/', terms: ['IA LOCAL', 'SIN ENVIAR DATOS A NADIE'] },
 { n: 'h_aluc', u: 'https://www.xataka.com/robotica-e-ia/alucinaciones-siguen-siendo-talon-aquiles-ia-ultimos-modelos-openai-inventan-cuenta', terms: ['alucinaciones', 'inventan'] },
 { n: 'h_abog', u: 'https://www.geeknetic.es/Noticia/28924/Dos-abogados-reciben-una-multa-de-5000-dolares-tras-usar-ChatGPT-para-escribir-documentos-legales-falsos.html', terms: ['abogados', 'multa de 5000 dólares', 'ChatGPT', 'falsos'] },
];
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const j of jobs) {
    const p = await b.newPage({ viewport: { width: 900, height: 1600 }, deviceScaleFactor: 3, locale: 'es-ES' });
    try { await p.goto(j.u, { waitUntil: 'domcontentloaded', timeout: 40000 }); } catch (e) {}
    await p.waitForTimeout(3500);
    for (const s of ['#didomi-notice-agree-button', 'button:has-text("Aceptar")', 'button:has-text("ACEPTAR")', 'button:has-text("Acepto")', 'button:has-text("Consentir")', 'button:has-text("Aceptar todo")']) { try { await p.click(s, { timeout: 800 }); } catch (e) {} }
    await p.waitForTimeout(800);
    const r = await p.evaluate((terms) => {
      // ocultar cosas fijas (cabeceras pegajosas, banners)
      document.querySelectorAll('*').forEach((el) => { const cs = getComputedStyle(el); if ((cs.position === 'fixed' || cs.position === 'sticky') && el.tagName !== 'H1') el.style.setProperty('display', 'none', 'important'); });
      const h1 = [...document.querySelectorAll('h1')].find((e) => e.innerText.trim());
      h1.scrollIntoView({ block: 'center' });
      const res = { terms: {} };
      for (const t of terms) {
        const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
        let nd; while ((nd = walker.nextNode())) {
          const i = nd.textContent.toLowerCase().indexOf(t.toLowerCase());
          if (i < 0) continue;
          const rg = document.createRange(); rg.setStart(nd, i); rg.setEnd(nd, i + t.length);
          const span = document.createElement('span'); span.className = 'hlterm'; rg.surroundContents(span);
          break;
        }
      }
      return true;
    }, j.terms);
    await p.waitForTimeout(500);
    const info = await p.evaluate((terms) => {
      const h1 = [...document.querySelectorAll('h1')].find((e) => e.innerText.trim());
      const hb = h1.getBoundingClientRect();
      const spans = [...h1.querySelectorAll('.hlterm')].map((s) => ({ text: s.textContent, rects: [...s.getClientRects()].map((q) => [q.x, q.y, q.width, q.height]) }));
      return { h1: [hb.x, hb.y, hb.width, hb.height], spans, bg: getComputedStyle(document.body).backgroundColor };
    }, j.terms);
    const pad = 28;
    const clip = { x: Math.max(0, info.h1[0] - pad), y: Math.max(0, info.h1[1] - pad), width: Math.min(900, info.h1[2] + pad * 2), height: info.h1[3] + pad * 2 };
    await p.screenshot({ path: j.n + '.png', clip });
    // cajas relativas al recorte (px CSS)
    out[j.n] = { clip, w: clip.width, h: clip.height, spans: info.spans.map((s) => ({ text: s.text, rects: s.rects.map(([x, y, w, h]) => [Math.round(x - clip.x), Math.round(y - clip.y), Math.round(w), Math.round(h)]) })) };
    // también captura amplia con imagen
    await p.screenshot({ path: j.n + '_full.png' });
    console.log(j.n, JSON.stringify(out[j.n]));
    await p.close();
  }
  fs.writeFileSync('heads.json', JSON.stringify(out, null, 1));
  await b.close();
})();
