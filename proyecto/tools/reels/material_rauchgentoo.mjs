// Material real para el reel rauchgentoo (2026-12-30).
// Captura el post de Rauch, la portada de Gentoo, el manual y la página de Debian.
// Uso (desde proyecto/): node tools/reels/material_rauchgentoo.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

const OUT = "public/rauchgentoo";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function open(url, width = 1100, scheme = "light") {
  const page = await browser.newPage({ viewport: { width, height: 1600 }, deviceScaleFactor: 2, colorScheme: scheme });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  return page;
}

async function shootLocator(page, name, locator, pad = 20) {
  await locator.first().waitFor({ timeout: 25000 });
  await locator.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const box = await locator.first().evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height };
  });
  const x = Math.max(0, box.x - pad);
  const y = Math.max(0, box.y - pad);
  await page.screenshot({
    path: path.join(OUT, `${name}.png`),
    fullPage: true,
    animations: "disabled",
    clip: { x, y, width: box.w + pad * 2, height: box.h + pad * 2 },
  });
  console.log(name, Math.round(box.w), Math.round(box.h));
}

const post = await open("https://www.teapaw.org/rauchg/status/2138091180613398757", 520, "dark");
try {
  await post.locator(".main-tweet").first().waitFor({ timeout: 20000 });
  await post.waitForTimeout(800);
  await post.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
    for (const e of els) e.remove();
  }).catch(() => {});
  await shootLocator(post, "post-raw", post.locator(".main-tweet"), 8);
  ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=iw:1280:0:120", "-frames:v", "1", "-update", "1", path.join(OUT, "post-full.png")]);
  ffmpeg(["-i", path.join(OUT, "post-full.png"), "-vf", "crop=iw:200:0:0", "-frames:v", "1", "-update", "1", path.join(OUT, "anos.png")]);
  ffmpeg(["-i", path.join(OUT, "post-full.png"), "-vf", "crop=iw:180:0:200", "-frames:v", "1", "-update", "1", path.join(OUT, "portage.png")]);
  ffmpeg(["-i", path.join(OUT, "post-full.png"), "-vf", "crop=iw:200:0:510", "-frames:v", "1", "-update", "1", path.join(OUT, "nicho.png")]);
  ffmpeg(["-i", path.join(OUT, "post-full.png"), "-vf", "crop=iw:200:0:735", "-frames:v", "1", "-update", "1", path.join(OUT, "agentes.png")]);
  fs.unlinkSync(path.join(OUT, "post-raw.png"));
  fs.unlinkSync(path.join(OUT, "post-full.png"));
} catch (e) {
  console.warn("Sin captura del post:", e.message);
  process.exitCode = 1;
}
await post.close();

const home = await open("https://www.gentoo.org/");
const welcome = home.getByText("source-based Linux distribution").first();
await welcome.waitFor({ timeout: 25000 });
await shootLocator(home, "portada", welcome, 36);
await shootLocator(home, "home-raw", home.locator("body"), 0);
ffmpeg(["-i", path.join(OUT, "home-raw.png"), "-vf", "crop=iw:490:0:0,scale=1280:-2,pad=1280:726:(ow-iw)/2:(oh-ih)/2:0x1b1230", "-frames:v", "1", "-update", "1", path.join(OUT, "portatil.png")]);
fs.unlinkSync(path.join(OUT, "home-raw.png"));
await home.close();

const manual = await open("https://wiki.gentoo.org/wiki/Handbook:AMD64/Installation/About");
const manualLine = manual.getByText("compiling source code provided by upstream").first();
await manualLine.waitFor({ timeout: 25000 });
await shootLocator(manual, "manual-raw", manualLine, 16);
ffmpeg(["-i", path.join(OUT, "manual-raw.png"), "-vf", "crop=iw:ih-28:0:28", "-frames:v", "1", "-update", "1", path.join(OUT, "manual.png")]);
fs.unlinkSync(path.join(OUT, "manual-raw.png"));
await manual.close();

const base = await open("https://wiki.gentoo.org/wiki/Handbook:AMD64/Installation/Base");
const defaultLine = base.getByText("compile packages from code source by default").first();
await defaultLine.waitFor({ timeout: 25000 });
await shootLocator(base, "defecto-raw", defaultLine, 16);
ffmpeg(["-i", path.join(OUT, "defecto-raw.png"), "-vf", "crop=iw:ih-34:0:28", "-frames:v", "1", "-update", "1", path.join(OUT, "defecto.png")]);
fs.unlinkSync(path.join(OUT, "defecto-raw.png"));
await base.close();

const debian = await open("https://www.debian.org/intro/about");
const debLine = debian.getByText("precompiled software").first();
await debLine.waitFor({ timeout: 25000 });
await shootLocator(debian, "debian", debLine, 16);
await debian.close();

await browser.close();
fs.rmSync(path.join(OUT, "post.png"), { force: true });
for (const name of ["anos", "portage", "nicho", "agentes", "portada", "portatil", "manual", "defecto", "debian"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
}
