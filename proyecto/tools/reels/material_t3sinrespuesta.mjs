// Material real para el reel t3sinrespuesta (2026-12-30).
// Captura el post de Theo, la captura que cita y la ficha de la App Store.
// Uso (desde proyecto/): node tools/reels/material_t3sinrespuesta.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

const OUT = "public/t3sinrespuesta";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

const page = await browser.newPage({ viewport: { width: 520, height: 2200 }, deviceScaleFactor: 2, colorScheme: "dark" });
await page.goto("https://www.teapaw.org/theo/status/2138353088704795051", { waitUntil: "domcontentloaded", timeout: 60000 });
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

ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=1040:250:0:128", "-frames:v", "1", "-update", "1", path.join(OUT, "post.png")]);
ffmpeg(["-i", path.join(OUT, "post-raw.png"), "-vf", "crop=1040:210:0:360", "-frames:v", "1", "-update", "1", path.join(OUT, "cita.png")]);
fs.unlinkSync(path.join(OUT, "post-raw.png"));

const photo = await fetch("https://pbs.twimg.com/media/HavBUZ2agAACj65.jpg?name=orig");
if (!photo.ok) throw new Error(`No baja la captura citada: ${photo.status}`);
fs.writeFileSync(path.join(OUT, "aviso.jpg"), Buffer.from(await photo.arrayBuffer()));
ffmpeg(["-i", path.join(OUT, "aviso.jpg"), "-frames:v", "1", "-update", "1", path.join(OUT, "aviso.png")]);
fs.unlinkSync(path.join(OUT, "aviso.jpg"));

const store = await browser.newPage({ viewport: { width: 430, height: 1800 }, deviceScaleFactor: 3, colorScheme: "dark" });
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

for (const name of ["post", "cita", "aviso", "nombre", "version"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
