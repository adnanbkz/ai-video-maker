// Material real para el reel swyxtemas (2026-12-31).
// Captura el post de swyx, la imagen del artículo y la página oficial.
// Uso (desde proyecto/): node tools/reels/material_swyxtemas.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/swyxtemas";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

function crop(src, dest, vf) {
  ffmpeg(["-i", path.join(OUT, src), "-vf", vf, "-frames:v", "1", "-update", "1", path.join(OUT, dest)]);
}

async function saveImage(url, name) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No baja ${name}: ${res.status}`);
  const raw = path.join(OUT, `${name}.jpg`);
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  ffmpeg(["-i", raw, "-frames:v", "1", "-update", "1", path.join(OUT, `${name}-full.png`)]);
  fs.unlinkSync(raw);
}

await saveImage("https://pbs.twimg.com/media/Ha07k-ubkAAluvW.jpg?name=orig", "articulo");

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/swyx/status/2138431656059109403", { waitUntil: "domcontentloaded", timeout: 60000 });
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
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 1800) },
});
await tweet.close();

const page = await browser.newPage({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: 2, colorScheme: "light" });
await page.goto("https://ai.engineer/europe/2027", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.getByText("ExCeL London").first().waitFor({ timeout: 30000 });
await page.getByText("CFP closes on December 31").first().waitFor({ timeout: 20000 });
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT, "oficial-raw.png"), animations: "disabled" });
await page.getByText("Tracks are preliminary").first().scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(OUT, "pistas-raw.png"), animations: "disabled" });
await page.getByText("Evals", { exact: true }).first().scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(OUT, "evals-raw.png"), animations: "disabled" });
await page.getByText("February 18, 2027").first().evaluate((e) => e.scrollIntoView({ block: "start" }));
await page.evaluate(() => window.scrollBy(0, -24));
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(OUT, "outcome-raw.png"), animations: "disabled" });
await page.close();
await browser.close();

crop("articulo-full.png", "pistas.png", "crop=1190:780:300:700");
crop("post-raw.png", "post.png", "crop=1040:1720:0:110");
crop("oficial-raw.png", "oficial.png", "crop=1680:980:20:680");
crop("oficial-raw.png", "plazo.png", "crop=1680:90:40:8");
crop("pistas-raw.png", "preliminar.png", "crop=1900:180:380:1345");
crop("outcome-raw.png", "temas.png", "crop=2360:1730:80:230");

for (const name of ["post", "pistas", "oficial", "temas", "preliminar", "plazo"]) {
  console.log(name, fs.statSync(path.join(OUT, `${name}.png`)).size);
}
