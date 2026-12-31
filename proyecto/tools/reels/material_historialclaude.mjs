// Material real para el reel historialclaude (2026-12-29).
// Captura los posts de Theo y las secciones oficiales de Claude Code sobre el historial.
// Uso (desde proyecto/): node tools/reels/material_historialclaude.mjs
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const OUT = "public/historialclaude";
const DOCS = "https://code.claude.com/docs/en";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });

async function open(url, width = 420) {
  const page = await browser.newPage({ viewport: { width, height: 1600 }, deviceScaleFactor: 3, colorScheme: "dark" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  return page;
}

// Captura la unión de los elementos, resaltando antes las frases indicadas.
async function shoot(page, name, els, { mark = [], m = 14 } = {}) {
  const locs = els.map((e) => e.first());
  for (const l of locs) await l.waitFor({ state: "attached", timeout: 20000 });
  for (const text of mark) {
    const ok = await locs[0].evaluate((root, text) => {
      const scope = root.closest("article, main") ?? document.body;
      const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        const i = n.data.indexOf(text);
        if (i < 0) continue;
        const r = document.createRange();
        r.setStart(n, i);
        r.setEnd(n, i + text.length);
        const s = document.createElement("span");
        s.style.background = "rgba(77,163,255,0.38)";
        r.surroundContents(s);
        return true;
      }
      return false;
    }, text);
    if (!ok) throw new Error(`No encuentro en ${name}: ${text}`);
  }
  await locs[0].scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const boxes = await Promise.all(locs.map((l) => l.evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y + window.scrollY, r: b.right, b: b.bottom + window.scrollY };
  })));
  const [x, y, r, b] = [Math.min(...boxes.map((q) => q.x)), Math.min(...boxes.map((q) => q.y)), Math.max(...boxes.map((q) => q.r)), Math.max(...boxes.map((q) => q.b))];
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled", clip: { x: x - m, y: y - m, width: r - x + 2 * m, height: b - y + 2 * m } });
}

async function post(name, id) {
  const p = await open(`https://www.teapaw.org/theo/status/${id}`);
  try {
    await p.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
    await p.waitForTimeout(800);
    // Oculta el enlace final, que el espejo reescribe con su propio dominio.
    await p.locator(".main-tweet .tweet-content").first().evaluate((e) => {
      const last = [...e.querySelectorAll("a")].pop();
      if (!last || last.nextSibling) return;
      let n = last.previousSibling;
      while (n && (n.nodeName === "BR" || !n.textContent.trim())) { const prev = n.previousSibling; n.remove(); n = prev; }
      last.remove();
    });
    await shoot(p, name, [p.locator(".main-tweet img.avatar"), p.locator(".main-tweet .tweet-content")], { m: 6 });
  } catch (e) {
    console.warn(`Sin captura del post ${id}:`, e.message);
    process.exitCode = 1;
  }
  await p.close();
}
await post("post", "2137787894286967073");
await post("prompt", "2136193754206015597");

const hide = (p) => p.addStyleTag({ content: "#navbar, nav, header, .fixed, .sticky, button, [class*=fixed] { visibility: hidden !important; }" });

const ref = await open(`${DOCS}/settings-reference`);
await ref.locator("#cleanupperioddays").waitFor({ state: "attached", timeout: 60000 });
await ref.waitForTimeout(1500);
await hide(ref);
await ref.getByText("Back to index").evaluateAll((els) => els.forEach((e) => {
  let n = e;
  while (n.parentElement && !["fixed", "absolute", "sticky"].includes(getComputedStyle(n).position)) n = n.parentElement;
  if (n.parentElement) n.style.display = "none";
}));
const head = ref.locator("#cleanupperioddays");
const after = (tag, text) => head.locator(`xpath=following::${tag}[contains(., "${text}")]`);
await shoot(ref, "aviso", [head, after("span", "Set how many days").or(after("p", "Set how many days"))], { mark: ["without showing a message", "no longer appears"] });
await shoot(ref, "defecto", [after("ul", "Default")]);
await shoot(ref, "cero", [after("span", "fails validation").or(after("p", "fails validation"))]);
await shoot(ref, "escritorio", [after("span", "By default, Claude Code keeps").or(after("p", "By default, Claude Code keeps"))]);
await ref.close();

const dir = await open(`${DOCS}/claude-directory`);
await dir.locator("#plaintext-storage").waitFor({ state: "attached" });
await dir.waitForTimeout(1500);
await hide(dir);
const plain = dir.locator("#plaintext-storage");
await shoot(dir, "cifrado", [plain, plain.locator('xpath=following::*[self::p or self::span][contains(., "are not encrypted")]')], { mark: ["are not encrypted at rest"] });
await dir.close();

await browser.close();
console.log(`Material listo en ${OUT}`);
