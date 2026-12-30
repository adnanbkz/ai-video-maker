// Material real para el reel t3apple12h (2026-12-30).
// Captura la actualización de Theo, su respuesta, las dos imágenes y la ficha de la App Store.
// Uso (desde proyecto/): node tools/reels/material_t3apple12h.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3apple12h";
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
  ffmpeg(["-i", raw, "-vf", "scale=1280:-2,pad=1280:726:(ow-iw)/2:(oh-ih)/2:0x000000", "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)]);
  fs.unlinkSync(raw);
}

await saveImage("https://pbs.twimg.com/media/HavBUZ2agAACj65.jpg?name=orig", "captura");
await saveImage("https://pbs.twimg.com/media/Hax7A0mWQAAGp9q.jpg?name=orig", "fiestas");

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
  await page.close();
}

await shootTweet("https://www.teapaw.org/theo/status/2138215634458833391", "post");
await shootTweet("https://www.teapaw.org/theo/status/2138220736355705103", "respuesta");
ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=iw:168:0:118", "-frames:v", "1", "-update", "1", path.join(OUT, "post.png")]);
ffmpeg(["-i", path.join(OUT, "respuesta-raw.png"), "-vf", "crop=iw:186:0:128", "-frames:v", "1", "-update", "1", path.join(OUT, "respuesta.png")]);
fs.unlinkSync(path.join(OUT, "post-raw.png"));
fs.unlinkSync(path.join(OUT, "respuesta-raw.png"));

const store = await browser.newPage({ viewport: { width: 430, height: 1600 }, deviceScaleFactor: 3, colorScheme: "dark" });
await store.goto("https://apps.apple.com/us/app/t3-code-remote-claude-more/id6787819824", { waitUntil: "domcontentloaded", timeout: 60000 });
await store.locator("h1").first().waitFor({ timeout: 30000 });
await store.getByText("Version 2.6.2").first().waitFor({ state: "attached", timeout: 30000 });
await store.waitForTimeout(800);
async function shoot(page, name, els) {
  const locs = els.map((e) => e.first());
  for (const l of locs) await l.waitFor({ state: "attached", timeout: 25000 });
  await locs[0].scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const boxes = await Promise.all(locs.map((l) => l.evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y + window.scrollY, r: b.right, b: b.bottom + window.scrollY };
  })));
  const [x, y, r, b] = [Math.min(...boxes.map((q) => q.x)), Math.min(...boxes.map((q) => q.y)), Math.max(...boxes.map((q) => q.r)), Math.max(...boxes.map((q) => q.b))];
  const m = 18;
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled", clip: { x: x - m, y: y - m, width: r - x + 2 * m, height: b - y + 2 * m } });
}
await shoot(store, "nombre", [store.locator("h1")]);
const block = store.locator("div.metadata").filter({ hasText: "Version 2.6.2" }).first();
await block.scrollIntoViewIfNeeded();
await store.waitForTimeout(400);
await shoot(store, "version", [store.getByRole("heading", { name: "What’s New" }), block]);
await store.close();
await browser.close();

for (const name of ["captura", "fiestas", "post", "respuesta", "nombre", "version"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
