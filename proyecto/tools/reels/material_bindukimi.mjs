// Material real para el reel bindukimi (2026-12-30).
// Captura el post de Bindu, su tabla, LiveBench, la nota de Kimi y Hugging Face.
// Uso (desde proyecto/): node tools/reels/material_bindukimi.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/bindukimi";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

function crop(src, dest, vf) {
  ffmpeg(["-i", path.join(OUT, src), "-vf", vf, "-frames:v", "1", "-update", "1", path.join(OUT, dest)]);
  fs.unlinkSync(path.join(OUT, src));
}

async function saveImage(url, name) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No baja ${name}: ${res.status}`);
  const raw = path.join(OUT, `${name}.jpg`);
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  ffmpeg(["-i", raw, "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)]);
  fs.unlinkSync(raw);
}

await saveImage("https://pbs.twimg.com/media/Ha0UDTXaEAAbs55.jpg?name=orig", "tabla");

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 1800 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/bindureddy/status/2138387947917554174", { waitUntil: "domcontentloaded", timeout: 60000 });
await tweet.locator(".main-tweet").first().waitFor({ timeout: 20000 });
await tweet.waitForTimeout(800);
await tweet.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
  for (const e of els) e.remove();
}).catch(() => {});
const box = await tweet.locator(".main-tweet").first().evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height };
});
await tweet.screenshot({
  path: path.join(OUT, "post-raw.png"),
  fullPage: true,
  animations: "disabled",
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 1400) },
});
await tweet.close();
crop("post-raw.png", "post.png", "crop=1040:610:0:100");

const live = await browser.newPage({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2, colorScheme: "light" });
await live.goto("https://livebench.ai/", { waitUntil: "networkidle", timeout: 60000 });
await live.getByText("Kimi K3.2 Flash").first().waitFor({ timeout: 30000 });
await live.getByText("Last updated 16 December 2026").first().waitFor({ timeout: 15000 });
await live.waitForTimeout(500);
await live.screenshot({ path: path.join(OUT, "live-raw.png"), animations: "disabled", fullPage: false });
crop("live-raw.png", "fecha.png", "crop=2200:520:80:980");
const kimiRow = live.getByText("Kimi K3.2 Flash").first();
await kimiRow.scrollIntoViewIfNeeded();
await live.waitForTimeout(400);
await live.screenshot({ path: path.join(OUT, "filas-raw.png"), animations: "disabled", fullPage: false });
await live.close();
crop("filas-raw.png", "filas.png", "crop=2720:640:40:760");
// coste uses the same rows; recapture is unnecessary if filas already includes the cost column.
ffmpeg(["-i", path.join(OUT, "filas.png"), "-vf", "crop=2720:520:0:100", "-frames:v", "1", "-update", "1", path.join(OUT, "coste.png")]);

const news = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
await news.goto("https://www.kimi.com/news/kimi-k3-2-flash", { waitUntil: "domcontentloaded", timeout: 60000 });
await news.getByText("开放模型权重").first().waitFor({ timeout: 30000 });
await news.getByText("开放模型权重").first().scrollIntoViewIfNeeded();
await news.waitForTimeout(500);
await news.screenshot({ path: path.join(OUT, "kimi-raw.png"), animations: "disabled", fullPage: false });
await news.close();
crop("kimi-raw.png", "kimi.png", "crop=1900:420:80:700");

const hf = await browser.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2, colorScheme: "light" });
await hf.goto("https://huggingface.co/moonshotai/models", { waitUntil: "domcontentloaded", timeout: 60000 });
await hf.getByText("Kimi-K3.1-Pro").first().waitFor({ timeout: 30000 });
await hf.waitForTimeout(800);
await hf.screenshot({ path: path.join(OUT, "hf-raw.png"), animations: "disabled", fullPage: false });
await hf.close();
crop("hf-raw.png", "hf.png", "crop=1500:720:700:420");

await browser.close();

for (const name of ["post", "tabla", "fecha", "filas", "coste", "kimi", "hf"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
