// Material real para el reel t3codebench (2026-12-29).
// Captura el post de Theo, la gráfica citada y las tablas oficiales de TypeScript 7.1.
// Uso (desde proyecto/): node tools/reels/material_t3codebench.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3codebench";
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

const post = await open("https://www.teapaw.org/theo/status/2138027380623241645");
try {
  await post.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
  await post.waitForTimeout(800);
  await post.locator(".main-tweet .tweet-date, .main-tweet .tweet-published").evaluateAll((els) => {
    for (const e of els) e.remove();
  }).catch(() => {});
  await shoot(post, "post", [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content"), post.locator(".main-tweet .quote")], { m: 16 });
} catch (e) {
  console.warn("Sin captura del post:", e.message);
  process.exitCode = 1;
}
await post.close();

const img = await fetch("https://pbs.twimg.com/media/HavLpnGWMAATVml.jpg?name=orig");
if (!img.ok) throw new Error("No baja la gráfica citada");
const raw = path.join(OUT, "grafica.jpg");
fs.writeFileSync(raw, Buffer.from(await img.arrayBuffer()));
const conv = spawnSync("ffmpeg", ["-y", "-i", raw, "-frames:v", "1", "-update", "1", path.join(OUT, "grafica.png")], { stdio: "inherit" });
if (conv.status !== 0) throw new Error("No convierte la gráfica a PNG");
fs.unlinkSync(raw);

const blog = await open("https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/", 900);
await blog.locator("h1").first().waitFor({ timeout: 30000 });
await blog.getByText("December 17th, 2026").first().waitFor({ timeout: 30000 });
await blog.waitForTimeout(600);
await shoot(blog, "anuncio", [blog.locator("h1").first(), blog.getByText("December 17th, 2026").first()], { m: 18 });
const method = blog.getByText("4 type-checker threads").first();
await method.scrollIntoViewIfNeeded();
await shoot(blog, "metodo", [method], { m: 16 });
const timeTable = blog.locator("table").filter({ hasText: "t3code-server" }).filter({ hasText: "Speedup" }).first();
const memTable = blog.locator("table").filter({ hasText: "t3code-server" }).filter({ hasText: "Memory Reduction" }).first();
await timeTable.scrollIntoViewIfNeeded();
await shoot(blog, "tabla", [timeTable], { m: 12 });
await memTable.scrollIntoViewIfNeeded();
await shoot(blog, "memoria", [memTable], { m: 12 });
await blog.close();

async function savePng(url, name) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No baja ${name}`);
  const raw = path.join(OUT, `${name}.download`);
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  const out = spawnSync("ffmpeg", ["-y", "-i", raw, "-frames:v", "1", "-update", "1", path.join(OUT, `${name}.png`)], { stdio: "inherit" });
  if (out.status !== 0) throw new Error(`No convierte ${name}`);
  fs.unlinkSync(raw);
}
await savePng("https://devblogs.microsoft.com/typescript/wp-content/uploads/sites/11/2026/12/ts71-stable-wall-compare-dark-1.png", "graficaoficial");

await browser.close();
console.log(`Material listo en ${OUT}`);
