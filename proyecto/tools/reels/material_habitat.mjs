// Material real para el reel habitat (2026-12-31).
// Captura el post de Amjad, su respuesta y la página oficial de Agent Habitat.
// Uso (desde proyecto/): node tools/reels/material_habitat.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/habitat";
fs.mkdirSync(OUT, { recursive: true });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SCALE = 2;

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

function crop(src, dest, vf) {
  ffmpeg(["-i", path.join(OUT, src), "-vf", vf, "-frames:v", "1", "-update", "1", path.join(OUT, dest)]);
}

async function tweetShot(browser, user, id, dest) {
  const page = await browser.newPage({ viewport: { width: 520, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" });
  await page.goto(`https://www.teapaw.org/${user}/status/${id}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.locator(".main-tweet").first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(800);
  await page.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
    for (const e of els) e.remove();
  }).catch(() => {});
  const box = await page.locator(".main-tweet").first().evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height };
  });
  await page.screenshot({
    path: path.join(OUT, dest),
    fullPage: true,
    animations: "disabled",
    clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 2200) },
  });
  await page.close();
}

async function sentenceShot(page, needle, raw, dest) {
  const box = await page.evaluate((text) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent && node.textContent.includes(text)) {
        let el = node.parentElement;
        while (el && !["P", "LI", "H2", "H3"].includes(el.tagName)) el = el.parentElement;
        if (!el) el = node.parentElement;
        el.scrollIntoView({ block: "center" });
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      }
    }
    return null;
  }, needle);
  if (!box) throw new Error(`No está el texto: ${needle}`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, raw), animations: "disabled" });
  const pad = 18;
  const x = Math.max(0, Math.round((box.x - pad) * SCALE));
  const y = Math.max(0, Math.round((box.y - pad) * SCALE));
  const w = Math.round((box.w + pad * 2) * SCALE);
  const h = Math.round((box.h + pad * 2) * SCALE);
  // El ítem de las 11 pistas arrastra la línea anterior del listado.
  const cut = dest === "pistas.png" ? 40 : 0;
  crop(raw, dest, `crop=${w}:${h - cut}:${x}:${y + cut}`);
  console.log(dest, w, h, x, y);
}

const browser = await chromium.launch();
await tweetShot(browser, "amasad", "2138683828571169117", "post-raw.png");
await tweetShot(browser, "amasad", "2138690789236789699", "reply-raw.png");

const docs = await browser.newPage({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: SCALE, colorScheme: "light", userAgent: UA });
await docs.goto("https://frontier.replit.com/agent-habitat-architecture/", { waitUntil: "domcontentloaded", timeout: 60000 });
await docs.getByRole("heading", { name: "Agent Habitat Architecture" }).waitFor({ timeout: 30000 });
await docs.waitForTimeout(900);
await docs.screenshot({ path: path.join(OUT, "docs-raw.png"), animations: "disabled" });
await sentenceShot(docs, "Those boundaries must hold even when an agent", "limites-raw.png", "limites.png");
await sentenceShot(docs, "The core idea:", "idea-raw.png", "idea.png");
await sentenceShot(docs, "across 11 tracks", "pistas-raw.png", "pistas.png");
await sentenceShot(docs, "only as mature as your lowest score", "baja-raw.png", "baja.png");
await sentenceShot(docs, "Use the Agent Habitat Maturity scale", "escala-raw.png", "escala.png");
await docs.close();
await browser.close();

crop("post-raw.png", "post.png", "crop=1000:1430:16:100");
crop("reply-raw.png", "reply.png", "crop=1000:250:20:118");
crop("docs-raw.png", "cabecera.png", "crop=1760:620:340:1320");
crop("docs-raw.png", "entorno.png", "crop=1400:460:760:1920");
crop("docs-raw.png", "docs.png", "crop=1760:900:340:1100");

for (const name of ["post", "reply", "cabecera", "entorno", "docs", "limites", "idea", "pistas", "baja", "escala"]) {
  console.log(name, fs.statSync(path.join(OUT, `${name}.png`)).size);
}
