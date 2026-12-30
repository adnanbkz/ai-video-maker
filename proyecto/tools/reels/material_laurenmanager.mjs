// Material real para el reel laurenmanager (2026-12-30).
// Baja las tres imágenes del post, captura el post, la respuesta y la página de Grok Build.
// Uso (desde proyecto/): node tools/reels/material_laurenmanager.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/laurenmanager";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

const images = [
  ["org", "https://pbs.twimg.com/media/HawObpvW4AAnK6s.jpg?name=orig"],
  ["velocidad", "https://pbs.twimg.com/media/HawUzgdWgAAUyem.jpg?name=orig"],
  ["rendimiento", "https://pbs.twimg.com/media/HawllaJWsAAJgpS.jpg?name=orig"],
];
for (const [name, url] of images) {
  const raw = path.join(OUT, `${name}-raw.jpg`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No baja ${name}`);
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  ffmpeg(["-i", raw, "-vf", "scale=1280:-2,pad=1280:726:(ow-iw)/2:(oh-ih)/2:0x000000", "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)]);
  fs.unlinkSync(raw);
}

const browser = await chromium.launch();
async function shootTweet(url, name) {
  const page = await browser.newPage({ viewport: { width: 520, height: 1400 }, deviceScaleFactor: 2, colorScheme: "dark" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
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
    path: path.join(OUT, `${name}-raw.png`),
    fullPage: true,
    animations: "disabled",
    clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: box.h + 16 },
  });
  if (name === "post") {
    ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=iw:430:0:120", "-frames:v", "1", "-update", "1", path.join(OUT, "post.png")]);
  } else {
    ffmpeg(["-i", path.join(OUT, "respuesta-raw.png"), "-vf", "crop=iw:ih-150:0:140", "-frames:v", "1", "-update", "1", path.join(OUT, "respuesta.png")]);
  }
  fs.unlinkSync(path.join(OUT, `${name}-raw.png`));
  await page.close();
}

await shootTweet("https://www.teapaw.org/poteto/status/2138126085673914706", "post");
await shootTweet("https://www.teapaw.org/poteto/status/2138130420294176933", "respuesta");

const headed = await chromium.launch({ headless: false, channel: "chrome", args: ["--disable-blink-features=AutomationControlled"] });
const web = await headed.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
await web.goto("https://grok.com/product/build", { waitUntil: "domcontentloaded", timeout: 60000 });
await web.getByText("Cursor is now Grok Build").first().waitFor({ timeout: 30000 });
await web.waitForTimeout(800);
await web.screenshot({
  path: path.join(OUT, "web.png"),
  animations: "disabled",
  clip: { x: 40, y: 110, width: 760, height: 270 },
});
await headed.close();
await browser.close();

for (const name of ["org", "velocidad", "rendimiento", "post", "respuesta", "web"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
