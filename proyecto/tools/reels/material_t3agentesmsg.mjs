// Material real para el reel t3agentesmsg (2026-12-30).
// Captura los dos posts de Theo, el gráfico y la portada oficial de T3 Code.
// Uso (desde proyecto/): node tools/reels/material_t3agentesmsg.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3agentesmsg";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function open(url, width = 420) {
  const page = await browser.newPage({ viewport: { width, height: 1800 }, deviceScaleFactor: 3, colorScheme: "dark" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  return page;
}

async function shoot(page, name, els, { m = 14 } = {}) {
  const locs = els.map((e) => e.first());
  for (const l of locs) await l.waitFor({ state: "attached", timeout: 25000 });
  await locs[0].scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const boxes = await Promise.all(locs.map((l) => l.evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y + window.scrollY, r: b.right, b: b.bottom + window.scrollY };
  })));
  const [x, y, r, b] = [Math.min(...boxes.map((q) => q.x)), Math.min(...boxes.map((q) => q.y)), Math.max(...boxes.map((q) => q.r)), Math.max(...boxes.map((q) => q.b))];
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled", clip: { x: x - m, y: y - m, width: r - x + 2 * m, height: b - y + 2 * m } });
}

async function capturePost(url, name) {
  const post = await open(url);
  try {
    await post.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
    await post.waitForTimeout(800);
    await post.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
      for (const e of els) e.remove();
    }).catch(() => {});
    await post.locator(".main-tweet .attachments, .main-tweet .attachment, .main-tweet img.still-image, .main-tweet .quote").evaluateAll((els) => {
      for (const e of els) e.remove();
    }).catch(() => {});
    await shoot(post, name, [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content"), post.locator(".main-tweet .tweet-stats, .main-tweet .tweet-footer")], { m: 18 });
    const rawPost = path.join(OUT, `${name}.png`);
    const cropped = spawnSync("ffmpeg", ["-y", "-i", rawPost, "-vf", "crop=iw:ih-28:0:28", "-frames:v", "1", "-update", "1", path.join(OUT, `${name}-crop.png`)], { stdio: "inherit" });
    if (cropped.status !== 0) throw new Error(`No recorta ${name}`);
    fs.renameSync(path.join(OUT, `${name}-crop.png`), rawPost);
  } catch (e) {
    console.warn(`Sin captura de ${name}:`, e.message);
    process.exitCode = 1;
  }
  await post.close();
}

await capturePost("https://www.teapaw.org/theo/status/2138081478995300518", "post");
await capturePost("https://www.teapaw.org/theo/status/2138085076101693510", "tokens");

const chartUrl = "https://pbs.twimg.com/media/Hav9svjbsAAyGSy.jpg?name=orig";
const raw = path.join(OUT, "grafico.download");
const res = await fetch(chartUrl);
if (!res.ok) throw new Error("No baja el gráfico");
fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
const conv = spawnSync("ffmpeg", ["-y", "-i", raw, "-frames:v", "1", "-update", "1", path.join(OUT, "grafico.png")], { stdio: "inherit" });
if (conv.status !== 0) throw new Error("No convierte el gráfico");
fs.unlinkSync(raw);

const site = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
await site.goto("https://t3.codes/", { waitUntil: "domcontentloaded", timeout: 60000 });
await site.locator("h1").first().waitFor({ timeout: 30000 });
await site.waitForTimeout(800);
await shoot(site, "web", [site.locator("h1").first()], { m: 28 });
await site.close();

await browser.close();
console.log(`Material listo en ${OUT}`);
