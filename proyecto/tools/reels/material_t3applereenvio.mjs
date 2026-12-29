// Material real para el reel t3applereenvio (2026-12-30).
// Captura el post de Theo, sus dos imágenes y la ficha pública de la App Store.
// Uso (desde proyecto/): node tools/reels/material_t3applereenvio.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3applereenvio";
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

const post = await open("https://www.teapaw.org/theo/status/2138044368389087507");
try {
  await post.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
  await post.waitForTimeout(800);
  await post.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
    for (const e of els) e.remove();
  }).catch(() => {});
  await post.locator(".main-tweet .attachments, .main-tweet .attachment, .main-tweet img.still-image").evaluateAll((els) => {
    for (const e of els) e.remove();
  }).catch(() => {});
  await shoot(post, "post", [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content")], { m: 16 });
  const rawPost = path.join(OUT, "post.png");
  const cropped = spawnSync("ffmpeg", ["-y", "-i", rawPost, "-vf", "crop=iw:236:0:0", "-frames:v", "1", "-update", "1", path.join(OUT, "post-crop.png")], { stdio: "inherit" });
  if (cropped.status !== 0) throw new Error("No recorta el post");
  fs.renameSync(path.join(OUT, "post-crop.png"), rawPost);
} catch (e) {
  console.warn("Sin captura del post:", e.message);
  process.exitCode = 1;
}
await post.close();

async function savePng(url, name) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No baja ${name}`);
  const raw = path.join(OUT, `${name}.download`);
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  const out = spawnSync("ffmpeg", ["-y", "-i", raw, "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)], { stdio: "inherit" });
  if (out.status !== 0) throw new Error(`No convierte ${name}`);
  fs.unlinkSync(raw);
}
await savePng("https://pbs.twimg.com/media/Havb86wa4AAVHQB.png?name=orig", "lista");
await savePng("https://pbs.twimg.com/media/Havb9rGawAAkZWs.png?name=orig", "nota");

const store = await open("https://apps.apple.com/us/app/t3-code-remote-claude-more/id6787819824", 430);
await store.locator("h1").first().waitFor({ timeout: 30000 });
await store.getByText("Version 2.6.2").first().waitFor({ state: "attached", timeout: 30000 });
await store.waitForTimeout(800);
const block = store.locator("div.metadata").filter({ hasText: "Version 2.6.2" }).first();
await block.scrollIntoViewIfNeeded();
await store.waitForTimeout(400);
await shoot(store, "nombre", [store.locator("h1").first()], { m: 18 });
await block.scrollIntoViewIfNeeded();
await store.waitForTimeout(400);
await shoot(store, "version", [store.getByRole("heading", { name: "What’s New" }).first(), block], { m: 18 });
await store.close();

await browser.close();
console.log(`Material listo en ${OUT}`);
