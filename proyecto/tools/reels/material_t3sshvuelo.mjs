// Material real para el reel t3sshvuelo (2026-12-30).
// Captura el post de Theo, su respuesta, fotogramas del vídeo y el registro de Claude Code.
// Uso (desde proyecto/): node tools/reels/material_t3sshvuelo.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3sshvuelo";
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
    await post.locator(".main-tweet .attachments, .main-tweet .attachment, .main-tweet img.still-image, .main-tweet video").evaluateAll((els) => {
      for (const e of els) e.remove();
    }).catch(() => {});
    await shoot(post, name, [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content")], { m: 16 });
  } catch (e) {
    console.warn(`Sin captura de ${name}:`, e.message);
    process.exitCode = 1;
  }
  await post.close();
}

await capturePost("https://www.teapaw.org/theo/status/2138076332819161459", "post");
await capturePost("https://www.teapaw.org/theo/status/2138076484611047738", "respuesta");

const videoUrl = "https://video.twimg.com/amplify_video/2138075948356706304/vid/avc1/2704x1776/lxo74c4GSfii-UDS.mp4?tag=29";
const videoPath = path.join(OUT, "vuelo.mp4");
const videoRes = await fetch(videoUrl);
if (!videoRes.ok) throw new Error("No baja el vídeo");
fs.writeFileSync(videoPath, Buffer.from(await videoRes.arrayBuffer()));

function frame(seconds, name) {
  const out = spawnSync("ffmpeg", ["-y", "-ss", String(seconds), "-i", videoPath, "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)], { stdio: "inherit" });
  if (out.status !== 0) throw new Error(`No saca el fotograma ${name}`);
}
frame(5, "ssh");
frame(25, "claude");
frame(35, "t3");
frame(75, "wifi");
fs.unlinkSync(videoPath);

const log = await browser.newPage({ viewport: { width: 1100, height: 1400 }, deviceScaleFactor: 2, colorScheme: "light" });
await log.goto("https://code.claude.com/docs/en/changelog", { waitUntil: "domcontentloaded", timeout: 60000 });
const heading = log.locator("#\\32 -1-358");
await heading.waitFor({ state: "attached", timeout: 30000 });
await heading.evaluate((e) => {
  const block = e.parentElement;
  if (block) {
    for (const child of Array.from(block.children)) {
      if (child !== e) child.style.display = "none";
    }
  }
  for (const node of Array.from(e.querySelectorAll("li, ul"))) node.style.display = "none";
});
await heading.scrollIntoViewIfNeeded();
await log.waitForTimeout(500);
const box = await heading.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: b.x, y: b.y, w: b.width, h: b.height };
});
await log.screenshot({
  path: path.join(OUT, "registro.png"),
  clip: { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 12), width: 240, height: 110 },
});
await log.close();

await browser.close();
console.log(`Material listo en ${OUT}`);
