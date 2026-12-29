// Material real para el reel claudecopyright (2026-12-29).
// Descarga la captura citada por Theo y fotografía su post y las páginas oficiales de Anthropic.
// Uso (desde proyecto/): node tools/reels/material_claudecopyright.mjs
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const OUT = "public/claudecopyright";
fs.mkdirSync(OUT, { recursive: true });
const DOCS = "https://platform.claude.com/docs/en/release-notes/system-prompts";

const src = path.join(OUT, "original.jpg");
if (!fs.existsSync(src)) {
  const r = await fetch("https://pbs.twimg.com/media/HaqWimnaQAAL7Dg.jpg?name=orig");
  if (!r.ok) throw new Error(`No se descarga la captura: ${r.status}`);
  fs.writeFileSync(src, Buffer.from(await r.arrayBuffer()));
}

const browser = await chromium.launch();

// Recortes de la captura original (1486x1356): [nombre, x, y, ancho, alto]
const CROPS = [
  ["captura", 10, 515, 1290, 820],
];
const cp = await browser.newPage();
const b64 = fs.readFileSync(src).toString("base64");
for (const [name, x, y, w, h] of CROPS) {
  const png = await cp.evaluate(async ({ b64, x, y, w, h }) => {
    const img = new Image();
    img.src = `data:image/jpeg;base64,${b64}`;
    await img.decode();
    const pad = 40, cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.width = w + pad * 2; cv.height = h + pad * 2;
    c.drawImage(img, x + 4, y + 4, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    c.fillStyle = `rgb(${r},${g},${b})`;
    c.fillRect(0, 0, cv.width, cv.height);
    c.drawImage(img, x, y, w, h, pad, pad, w, h);
    return cv.toDataURL("image/png").split(",")[1];
  }, { b64, x, y, w, h });
  fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(png, "base64"));
}
await cp.close();

const open = async (url, width) => {
  const page = await browser.newPage({ viewport: { width, height: 1400 }, deviceScaleFactor: 3, colorScheme: "dark" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  return page;
};

// Captura una unión de cajas, con margen.
async function shoot(page, name, boxes, m = 14) {
  const [mx, mt, mb] = Array.isArray(m) ? [m[0], m[1], m[2] ?? m[1]] : [m, m, m];
  const s = await page.evaluate(() => window.scrollY);
  const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.width)), y1 = Math.max(...boxes.map((b) => b.y + b.height));
  await page.screenshot({
    path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled",
    clip: { x: x0 - mx, y: y0 + s - mt, width: x1 - x0 + mx * 2, height: y1 - y0 + mt + mb },
  });
}
async function shootEls(page, name, els, m) {
  for (const e of els) await e.first().waitFor({ timeout: 20000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const boxes = await Promise.all(els.map((e) => e.first().evaluate((el) => el.getBoundingClientRect().toJSON())));
  await shoot(page, name, boxes, m);
}

try {
  const p = await open("https://www.teapaw.org/theo/status/2137766504477376943", 400);
  await p.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
  await p.waitForTimeout(1000);
  await shootEls(p, "theo", [p.locator(".main-tweet img.avatar"), p.locator(".main-tweet .tweet-content")], 10);
  await shootEls(p, "citado", [p.locator(".main-tweet .quote .tweet-name-row"), p.locator(".main-tweet .quote-text")], [12, 10, 1]);
  await p.close();
} catch (e) {
  console.warn("Sin captura del post en teapaw.org:", e.message);
  process.exitCode = 1;
}

const ov = await open(`${DOCS}/overview`, 480);
await ov.locator("p", { hasText: "For current models" }).first().waitFor();
await ov.waitForTimeout(1500);
await shootEls(ov, "version", [ov.locator("p", { hasText: "For current models" })], 12);
// Las dos primeras tarjetas del índice, con el ancho de la columna.
const para = await ov.locator("p", { hasText: "For current models" }).first().boundingBox();
const idxBox = await ov.locator("h2, h3, a, div, p, span").filter({ hasText: /^Claude Sonnet 5\.6$/ }).last().boundingBox();
const top = para.y + para.height + 16;
await shoot(ov, "indice", [{ x: para.x, y: top, width: para.width, height: idxBox.y + idxBox.height + 30 - top }], [10, 4]);
await ov.close();

// Frases del texto oficial de Claude Opus 5.6: se resalta la frase y se recorta alrededor.
const op = await open(`${DOCS}/claude-opus-5-6`, 480);
await op.locator("pre").first().waitFor();
await op.waitForTimeout(1500);
await shootEls(op, "opus", [op.locator("main h1"), op.locator("main h2", { hasText: "2026" })], 14);
await op.addStyleTag({ content: "pre { padding-left: 14px !important; padding-right: 14px !important; } header, nav, [data-sticky], .sticky, .fixed { visibility: hidden !important; }" });
const SPANS = [
  ["letras", "Claude does not reproduce song lyrics", "describes as their own song."],
  ["fecha", "Song lyrics and poems first published before 1929", "declines when it is unsure."],
  ["personajes", "it does not draw a known character", "does not make it original."],
  ["crear", "Original characters and designs", "protected visual work in words."],
];
for (const [name, from, to] of SPANS) {
  const r = await op.evaluate(({ from, to }) => {
    const pre = document.querySelector("pre");
    document.querySelectorAll(".sp-mark").forEach((m) => (m.className = ""));
    const w = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let text = "";
    for (let n; (n = w.nextNode());) {
      nodes.push([n, text.length]);
      text += n.data;
    }
    const i = text.indexOf(from), j = text.indexOf(to, i) + to.length;
    if (i < 0 || j < to.length) return null;
    const parts = nodes.filter(([n, o]) => o < j && o + n.data.length > i).map(([n, o]) => {
      const r = document.createRange();
      r.setStart(n, Math.max(0, i - o));
      r.setEnd(n, Math.min(n.data.length, j - o));
      const span = document.createElement("span");
      span.className = "sp-mark";
      span.style.background = "rgba(77,163,255,0.32)";
      r.surroundContents(span);
      return span;
    });
    parts[0].scrollIntoView({ block: "center" });
    const a = parts[0].getClientRects()[0], b = [...parts.at(-1).getClientRects()].at(-1), c = pre.getBoundingClientRect();
    const lh = parseFloat(getComputedStyle(pre).lineHeight) || 24, gap = (lh - a.height) / 2;
    return { x: c.x + 2, y: a.top - gap - lh * 2, width: c.width - 4, height: b.bottom - a.top + gap * 2 + lh * 4 };
  }, { from, to });
  if (!r) throw new Error(`No encuentro: ${from}`);
  await shoot(op, name, [r], 0);
  await op.evaluate(() => document.querySelectorAll(".sp-mark").forEach((m) => (m.style.background = "")));
}
await browser.close();
console.log(`Material listo en ${OUT}`);
