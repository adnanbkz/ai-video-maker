// Material real para el reel t3aprobada (2026-12-31).
// Captura el post de Theo, el aviso de la versión y la ficha de Estados Unidos.
// Uso (desde proyecto/): node tools/reels/material_t3aprobada.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3aprobada";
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

await saveImage("https://pbs.twimg.com/media/Ha0poxXb0AA-UEh.jpg?name=orig", "aviso");
ffmpeg(["-i", path.join(OUT, "aviso-full.png"), "-frames:v", "1", "-update", "1", path.join(OUT, "aviso.png")]);
crop("aviso-full.png", "linea.png", "crop=1040:190:30:420");
crop("aviso-full.png", "hora.png", "crop=820:300:140:100");
fs.unlinkSync(path.join(OUT, "aviso-full.png"));

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/theo/status/2138411181249593784", { waitUntil: "domcontentloaded", timeout: 60000 });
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
crop("post-raw.png", "post.png", "crop=1040:728:0:122");
fs.unlinkSync(path.join(OUT, "post-raw.png"));

const store = await browser.newPage({ viewport: { width: 460, height: 1400 }, deviceScaleFactor: 2, colorScheme: "dark" });
await store.goto("https://apps.apple.com/us/app/t3-code-remote-coding-agents/id6787819824", { waitUntil: "domcontentloaded", timeout: 60000 });
await store.locator("h1").first().waitFor({ timeout: 30000 });
console.log("listing", await store.locator("h1").first().innerText());
await store.getByText("Version 2.6.3").first().waitFor({ state: "attached", timeout: 30000 });
await store.getByText("Developer Tools").first().waitFor({ timeout: 15000 });
await store.waitForTimeout(700);
await store.screenshot({ path: path.join(OUT, "ficha-raw.png"), animations: "disabled", fullPage: true });
await store.close();
await browser.close();
crop("ficha-raw.png", "nombre.png", "crop=924:340:0:60");
crop("ficha-raw.png", "version.png", "crop=924:330:0:2490");
fs.unlinkSync(path.join(OUT, "ficha-raw.png"));

for (const name of ["post", "aviso", "linea", "hora", "nombre", "version"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
