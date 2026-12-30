// Material real para el reel bindureembolso (2026-12-30).
// Captura el post de Bindu, la imagen que adjunta y la nota de Anthropic.
// Uso (desde proyecto/): node tools/reels/material_bindureembolso.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/bindureembolso";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

async function saveImage(url, name) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No baja ${name}`);
  const raw = path.join(OUT, `${name}.jpg`);
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  ffmpeg(["-i", raw, "-vf", "scale=1080:-2", "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)]);
  fs.unlinkSync(raw);
}

await saveImage("https://pbs.twimg.com/media/HazCcx3a8AAfcCj.jpg?name=orig", "captura");

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 1600 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/bindureddy/status/2138297726190432332", { waitUntil: "domcontentloaded", timeout: 60000 });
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
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 900) },
});
await tweet.close();

const note = await browser.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 2, colorScheme: "light" });
await note.goto("https://www.anthropic.com/news/expanding-safeguards-ai-research", { waitUntil: "domcontentloaded", timeout: 60000 });
await note.getByText("block research on pretraining").first().waitFor({ timeout: 30000 });
await note.waitForTimeout(600);
const heading = note.locator("h1").first();
await heading.scrollIntoViewIfNeeded();
const hbox = await heading.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: Math.max(0, b.x - 24), y: Math.max(0, b.y + window.scrollY - 80), w: Math.min(860, b.width + 48) };
});
await note.screenshot({
  path: path.join(OUT, "nota-raw.png"),
  fullPage: true,
  animations: "disabled",
  clip: { x: hbox.x, y: hbox.y, width: hbox.w, height: 980 },
});
await note.close();
await browser.close();

ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=1040:1018:0:118", "-frames:v", "1", "-update", "1", path.join(OUT, "post.png")]);
ffmpeg(["-i", path.join(OUT, "nota-raw.png"), "-vf", "crop=1262:1760:0:150,scale=1280:-2", "-frames:v", "1", "-update", "1", path.join(OUT, "nota.png")]);
fs.unlinkSync(path.join(OUT, "post-raw.png"));
fs.unlinkSync(path.join(OUT, "nota-raw.png"));

for (const name of ["post", "captura", "nota"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
