// Material real para el reel skydivebambu (2026-12-30).
// Captura el post de Simon, un fotograma del clip, la página de OpenAI y el centro de ayuda.
// Uso (desde proyecto/): node tools/reels/material_skydivebambu.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/skydivebambu";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const headed = await chromium.launch({ headless: false, channel: "chrome", args: ["--disable-blink-features=AutomationControlled"] });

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

const post = await open("https://www.teapaw.org/simonw/status/2138085313545457866");
try {
  await post.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
  await post.waitForTimeout(800);
  await post.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
    for (const e of els) e.remove();
  }).catch(() => {});
  await post.getByRole("button", { name: "Relevant" }).evaluate((e) => e.parentElement?.remove()).catch(() => {});
  await shoot(post, "post", [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content"), post.locator(".main-tweet .tweet-stats, .main-tweet .tweet-footer")], { m: 18 });
  const rawPost = path.join(OUT, "post.png");
  const cropped = spawnSync("ffmpeg", ["-y", "-i", rawPost, "-vf", "crop=iw:528:0:28", "-frames:v", "1", "-update", "1", path.join(OUT, "post-crop.png")], { stdio: "inherit" });
  if (cropped.status !== 0) throw new Error("No recorta el post");
  fs.renameSync(path.join(OUT, "post-crop.png"), rawPost);
} catch (e) {
  console.warn("Sin captura del post:", e.message);
  process.exitCode = 1;
}
await post.close();

const videoUrl = "https://video.twimg.com/tweet_video/HawFGEUacAA5q0E.mp4";
const rawVideo = path.join(OUT, "clip.mp4");
const videoRes = await fetch(videoUrl);
if (!videoRes.ok) throw new Error("No baja el clip");
fs.writeFileSync(rawVideo, Buffer.from(await videoRes.arrayBuffer()));
const still = spawnSync("ffmpeg", ["-y", "-ss", "3.2", "-i", rawVideo, "-vf", "crop=480:272:0:2,scale=1280:-2", "-frames:v", "1", "-update", "1", path.join(OUT, "clip.png")], { stdio: "inherit" });
if (still.status !== 0) throw new Error("No saca el fotograma del clip");
fs.unlinkSync(rawVideo);

async function captureBox(page, name, box) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled", clip: box });
}

const web = await headed.newPage({ viewport: { width: 1280, height: 1600 } });
await web.goto("https://openai.com/index/meet-skydive/", { waitUntil: "domcontentloaded", timeout: 60000 });
const title = web.getByRole("heading", { name: "Meet Skydive" }).first();
await title.waitFor({ timeout: 30000 });
const date = web.getByText("December 14, 2026", { exact: true }).first();
await date.waitFor({ timeout: 15000 });
await date.scrollIntoViewIfNeeded();
await web.waitForTimeout(800);
const dateBox = await date.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { y: b.y + window.scrollY };
});
await captureBox(web, "web", { x: 180, y: Math.max(0, dateBox.y - 28), width: 920, height: 640 });
const para = web.getByText("Skydive is a new interface for your computer", { exact: false }).first();
await para.scrollIntoViewIfNeeded();
await web.waitForTimeout(500);
const paraBox = await para.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: Math.max(40, b.x - 24), y: Math.max(0, b.y + window.scrollY - 28), width: Math.min(980, b.width + 48) };
});
await captureBox(web, "acciones-raw", { ...paraBox, height: 360 });
const accionesCrop = spawnSync("ffmpeg", ["-y", "-i", path.join(OUT, "acciones-raw.png"), "-vf", "crop=iw:268:0:0", "-frames:v", "1", "-update", "1", path.join(OUT, "acciones.png")], { stdio: "inherit" });
if (accionesCrop.status !== 0) throw new Error("No recorta las acciones");
fs.unlinkSync(path.join(OUT, "acciones-raw.png"));
await web.close();

const help = await headed.newPage({ viewport: { width: 1440, height: 1600 } });
await help.goto("https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows", { waitUntil: "domcontentloaded", timeout: 60000 });
const avail = help.getByRole("heading", { name: "Availability" }).first();
await avail.waitFor({ state: "visible", timeout: 60000 });
await help.addStyleTag({ content: "aside, nav[aria-label], [class*='sidebar'], [class*='toc'] { display:none !important; }" });
await avail.scrollIntoViewIfNeeded();
await help.waitForTimeout(600);
const availBox = await avail.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: Math.max(20, b.x - 16), y: Math.max(0, b.y + window.scrollY - 12), width: 980, height: 280 };
});
await captureBox(help, "ayuda-raw", availBox);
const trimmed = spawnSync("ffmpeg", ["-y", "-i", path.join(OUT, "ayuda-raw.png"), "-vf", "crop=iw:ih-48:0:0", "-frames:v", "1", "-update", "1", path.join(OUT, "ayuda.png")], { stdio: "inherit" });
if (trimmed.status !== 0) throw new Error("No recorta la ayuda");
fs.unlinkSync(path.join(OUT, "ayuda-raw.png"));
await help.close();

await browser.close();
await headed.close();
console.log(`Material listo en ${OUT}`);
