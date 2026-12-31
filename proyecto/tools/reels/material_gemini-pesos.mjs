// Material real para el reel gemini-pesos (2026-12-30).
// Captura el post de Bindu y la nota oficial de Google.
// Uso (desde proyecto/): node tools/reels/material_gemini-pesos.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/gemini-pesos";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 1400 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/bindureddy/status/2138272152596160717", { waitUntil: "domcontentloaded", timeout: 60000 });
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
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: box.h + 16 },
});
await tweet.close();

const blog = await browser.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 2, colorScheme: "light" });
await blog.goto("https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/", { waitUntil: "domcontentloaded", timeout: 60000 });
await blog.getByText("Gemini 4 Hydrogen").first().waitFor({ timeout: 30000 });
await blog.waitForTimeout(800);
const article = blog.locator("article").first();
const target = (await article.count()) ? article : blog.locator("main").first();
await target.scrollIntoViewIfNeeded();
const abox = await target.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: b.x, y: b.y + window.scrollY, w: b.width, h: Math.min(b.height, 2200) };
});
await blog.screenshot({
  path: path.join(OUT, "nota-raw.png"),
  fullPage: true,
  animations: "disabled",
  clip: { x: Math.max(0, abox.x), y: Math.max(0, abox.y), width: abox.w, height: abox.h },
});
await blog.close();
await browser.close();

ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=1040:760:0:118", "-frames:v", "1", "-update", "1", path.join(OUT, "post.png")]);
ffmpeg(["-i", path.join(OUT, "nota-raw.png"), "-vf", "crop=1800:1540:0:60,scale=1280:-2", "-frames:v", "1", "-update", "1", path.join(OUT, "nota.png")]);
fs.unlinkSync(path.join(OUT, "post-raw.png"));
fs.unlinkSync(path.join(OUT, "nota-raw.png"));

for (const name of ["post", "nota"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
