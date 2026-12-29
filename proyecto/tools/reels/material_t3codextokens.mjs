// Material real para el reel t3codextokens (2026-12-29).
// Captura el post de Theo y las páginas oficiales de T3 Code y de OpenAI sobre uso y caché.
// Uso (desde proyecto/): node tools/reels/material_t3codextokens.mjs
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const OUT = "public/t3codextokens";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function open(url, width = 420) {
  const page = await browser.newPage({ viewport: { width, height: 1800 }, deviceScaleFactor: 3, colorScheme: "dark" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  return page;
}

async function shoot(page, name, els, { mark = [], m = 14 } = {}) {
  const locs = els.map((e) => e.first());
  for (const l of locs) await l.waitFor({ state: "attached", timeout: 25000 });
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

const post = await open("https://www.teapaw.org/theo/status/2137815821040943262");
try {
  await post.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
  await post.waitForTimeout(800);
  await shoot(post, "post", [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content")], { m: 8 });
} catch (e) {
  console.warn("Sin captura del post:", e.message);
  process.exitCode = 1;
}
await post.close();

const hide = (p) => p.addStyleTag({ content: "header, nav, aside, [class*=fixed], [class*=sticky], button { visibility: hidden !important; }" });

const faq = await open("https://t3.codes/docs/faq", 440);
await faq.locator("article h2, main h2", { hasText: "Is T3 Code a harness?" }).first().waitFor({ timeout: 30000 });
await faq.waitForTimeout(800);
await hide(faq);
await shoot(faq, "harness", [faq.locator("article h2, main h2", { hasText: "Is T3 Code a harness?" }), faq.locator("article p, main p", { hasText: "drives those harnesses" })]);
await shoot(faq, "precio", [faq.locator("article h2, main h2", { hasText: "How much does T3 Code cost?" }), faq.locator("article p, main p", { hasText: "You pay your own model" })]);
await faq.close();

const codex = await open("https://t3.codes/docs/providers-codex", 440);
await codex.getByText("runs OpenAI").first().waitFor({ timeout: 30000 });
await codex.waitForTimeout(800);
await hide(codex);
await shoot(codex, "cuenta", [codex.locator("p", { hasText: "runs OpenAI" })], );
await codex.close();

const usage = await open("https://t3.codes/docs/usage", 460);
await usage.getByText("cache hit rates").first().waitFor({ timeout: 30000 });
await usage.waitForTimeout(800);
await hide(usage);
await shoot(usage, "uso", [usage.locator("h1"), usage.locator("p", { hasText: "cache hit rates" })], { mark: ["token usage", "cache hit rates"] });
await usage.close();

const cache = await open("https://developers.openai.com/api/docs/guides/prompt-caching", 520);
await cache.getByText("discounted up to").first().waitFor({ timeout: 40000 });
await cache.waitForTimeout(1000);
await hide(cache);
await shoot(cache, "cache", [cache.locator("li", { hasText: "discounted up to 95%" })], { mark: ["discounted up to 95%"] });
await cache.close();

await browser.close();
console.log(`Material listo en ${OUT}`);
