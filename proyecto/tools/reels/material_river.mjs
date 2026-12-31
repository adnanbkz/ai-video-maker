// Material real para el reel river (2026-12-31).
// Captura el post de Amjad, el anuncio de River AI, la página oficial y Hugging Face.
// Uso (desde proyecto/): node tools/reels/material_river.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/river";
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
  await page.waitForTimeout(900);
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

async function sentenceShot(page, needle, dest) {
  const found = await page.evaluate((text) => {
    const nodes = [...document.querySelectorAll("p, li, h1, h2, h3, td, figcaption, div, span")];
    let best = null;
    for (const el of nodes) {
      const own = (el.innerText || "").replace(/\s+/g, " ");
      if (!own.includes(text)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 12 || r.height > 420) continue;
      const area = r.width * r.height;
      if (!best || area < best.area) best = { el, area };
    }
    if (!best) return false;
    let el = best.el;
    if (el.tagName === "SPAN" && el.parentElement) el = el.parentElement;
    el.setAttribute("data-shot", "1");
    el.scrollIntoView({ block: "center" });
    return true;
  }, needle);
  if (!found) throw new Error(`No está el texto: ${needle}`);
  await page.waitForTimeout(400);
  const loc = page.locator("[data-shot='1']").first();
  await loc.screenshot({ path: path.join(OUT, dest), animations: "disabled" });
  await page.evaluate(() => document.querySelector("[data-shot='1']")?.removeAttribute("data-shot"));
  console.log(dest, "ok");
}

const VIDEO = "https://video.twimg.com/amplify_video/2138698315344859136/vid/avc1/1280x720/l6LGDUEkczc1UHUn.mp4?tag=29";
const videoPath = path.join(OUT, "river-video.mp4");
if (!fs.existsSync(videoPath)) {
  const res = await fetch(VIDEO);
  if (!res.ok) throw new Error(`No baja el vídeo del anuncio: ${res.status}`);
  fs.writeFileSync(videoPath, Buffer.from(await res.arrayBuffer()));
}

const browser = await chromium.launch();
await tweetShot(browser, "amasad", "2138704288365101503", "post-raw.png");
await tweetShot(browser, "river_ai_inc", "2138699333369495631", "anuncio-raw.png");

const docs = await browser.newPage({ viewport: { width: 1280, height: 1500 }, deviceScaleFactor: SCALE, colorScheme: "light", userAgent: UA });
await docs.goto("https://river.ai/river-1-base", { waitUntil: "networkidle", timeout: 90000 });
await docs.getByRole("heading", { name: /Introducing River-1-Base/ }).waitFor({ timeout: 30000 });
await docs.waitForTimeout(800);
await docs.screenshot({ path: path.join(OUT, "docs-raw.png"), animations: "disabled" });
await sentenceShot(docs, "2.66-trillion-parameter open-weight foundation model", "intro.png");
await sentenceShot(docs, "2,304 NVIDIA GB300 GPUs", "gpus.png");
await sentenceShot(docs, "pure base model", "base.png");
await sentenceShot(docs, "lowest held-out code and scientific loss", "perdida.png");
await docs.close();

const lic = await browser.newPage({ viewport: { width: 980, height: 1400 }, deviceScaleFactor: SCALE, colorScheme: "light", userAgent: UA });
await lic.goto("https://huggingface.co/riverai-org/River-1-Base/raw/main/LICENSE", { waitUntil: "domcontentloaded", timeout: 60000 });
await lic.getByText(/River-1 Open Model License Agreement/).waitFor({ timeout: 20000 });
await lic.evaluate(() => {
  const needle = "You shall include";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = null;
  while (walker.nextNode()) {
    if ((walker.currentNode.textContent || "").includes(needle)) { node = walker.currentNode; break; }
  }
  if (!node || !node.parentElement) return;
  const mark = document.createElement("pre");
  mark.setAttribute("data-shot", "1");
  mark.style.cssText = "white-space:pre-wrap;font:26px/1.5 ui-sans-serif,system-ui,sans-serif;padding:36px 40px;margin:0;background:#fff;color:#111;width:640px";
  const text = (document.body.innerText || "").replace(/\s+/g, " ");
  const i = text.indexOf("2.2.1");
  const j = text.indexOf("2.2.2");
  mark.textContent = text.slice(i, j).trim();
  document.body.innerHTML = "";
  document.body.appendChild(mark);
});
await lic.locator("[data-shot='1']").screenshot({ path: path.join(OUT, "licencia.png"), animations: "disabled" });
await lic.close();

const hf = await browser.newPage({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: SCALE, colorScheme: "light", userAgent: UA });
await hf.goto("https://huggingface.co/riverai-org/River-1-Base", { waitUntil: "domcontentloaded", timeout: 60000 });
await hf.getByRole("heading", { name: /River-1 Base/ }).waitFor({ timeout: 30000 });
await hf.waitForTimeout(1200);
await hf.screenshot({ path: path.join(OUT, "hf-raw.png"), animations: "disabled" });
await hf.close();
await browser.close();

crop("docs-raw.png", "cabecera.png", "crop=1900:860:300:180");
crop("hf-raw.png", "hf.png", "crop=1900:1280:0:120");
crop("post-raw.png", "post.png", "crop=iw:ih-220:0:90");
crop("anuncio-raw.png", "anuncio.png", "crop=iw:ih-150:0:90");

for (const name of ["post-raw", "anuncio-raw", "cabecera", "intro", "gpus", "base", "licencia", "perdida", "hf"]) {
  console.log(name, fs.statSync(path.join(OUT, `${name}.png`)).size);
}
