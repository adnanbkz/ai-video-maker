// Material real para el reel swyxlimites (2026-12-30).
// Captura el post de swyx, el esquema del ensayo y la página del episodio.
// Uso (desde proyecto/): node tools/reels/material_swyxlimites.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

const OUT = "public/swyxlimites";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 520, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" });
await page.goto("https://www.teapaw.org/swyx/status/2138376309608955908", { waitUntil: "domcontentloaded", timeout: 60000 });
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
  path: path.join(OUT, "post-raw.png"),
  fullPage: true,
  animations: "disabled",
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: box.h + 16 },
});
await page.close();
ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=1040:500:0:820", "-frames:v", "1", "-update", "1", path.join(OUT, "post.png")]);
fs.unlinkSync(path.join(OUT, "post-raw.png"));

const chartUrl = "https://media.beehiiv.com/cdn-cgi/image/fit=scale-down,width=1600,format=auto,onerror=redirect,quality=80/uploads/asset/file/d371f672-a7d9-45f1-995c-b893322d8e52/image.png";
const chart = await fetch(chartUrl);
if (!chart.ok) throw new Error(`No baja el esquema: ${chart.status}`);
fs.writeFileSync(path.join(OUT, "esquema.jpg"), Buffer.from(await chart.arrayBuffer()));
ffmpeg(["-i", path.join(OUT, "esquema.jpg"), "-frames:v", "1", "-update", "1", path.join(OUT, "esquema.png")]);
fs.unlinkSync(path.join(OUT, "esquema.jpg"));

const essay = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
await essay.goto("https://latent.space/p/aisys/", { waitUntil: "domcontentloaded", timeout: 60000 });
await essay.getByRole("heading", { name: "The Case for AI Systems Engineering" }).first().waitFor({ timeout: 30000 });
await essay.waitForTimeout(600);
await essay.screenshot({ path: path.join(OUT, "fecha.png"), animations: "disabled", clip: { x: 24, y: 88, width: 760, height: 250 } });
await essay.close();

const ep = await browser.newPage({ viewport: { width: 980, height: 1200 }, deviceScaleFactor: 2, colorScheme: "light" });
await ep.goto("https://newsletter.pragmaticengineer.com/p/creating-your-own-luck-in-the-tech", { waitUntil: "domcontentloaded", timeout: 60000 });
await ep.getByRole("heading", { name: "Creating your own luck in the tech industry with swyx" }).first().waitFor({ timeout: 30000 });
await ep.waitForTimeout(800);
await ep.evaluate(() => window.scrollTo(0, 280));
await ep.waitForTimeout(400);
await ep.screenshot({ path: path.join(OUT, "episodio.png"), animations: "disabled", clip: { x: 16, y: 70, width: 620, height: 280 } });
const close = ep.getByText("close the year").first();
await close.waitFor({ timeout: 20000 });
await close.scrollIntoViewIfNeeded();
await ep.waitForTimeout(400);
const closeBox = await close.evaluate((e) => {
  const b = e.getBoundingClientRect();
  return { x: b.x, y: b.y };
});
await ep.screenshot({
  path: path.join(OUT, "cierre.png"),
  animations: "disabled",
  clip: { x: 16, y: Math.max(0, closeBox.y - 150), width: 640, height: 280 },
});
await ep.close();
await browser.close();

for (const name of ["post", "esquema", "fecha", "episodio", "cierre"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
