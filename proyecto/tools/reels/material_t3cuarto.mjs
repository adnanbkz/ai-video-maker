// Material real para el reel t3cuarto (2026-12-31).
// Captura el post de Theo, su lista, la lista oficial de Apple y la ficha.
// Uso (desde proyecto/): node tools/reels/material_t3cuarto.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3cuarto";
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

await saveImage("https://pbs.twimg.com/media/Ha0kIuZaYAAcM0f.jpg?name=orig", "lista");
ffmpeg(["-i", path.join(OUT, "lista-full.png"), "-frames:v", "1", "-update", "1", path.join(OUT, "lista.png")]);
crop("lista-full.png", "puesto.png", "crop=1163:250:0:1225");
crop("lista-full.png", "delante.png", "crop=1163:760:0:430");
crop("lista-full.png", "detras.png", "crop=1163:480:0:1520");
fs.unlinkSync(path.join(OUT, "lista-full.png"));

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 2200 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/theo/status/2138405132954198207", { waitUntil: "domcontentloaded", timeout: 60000 });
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
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 1600) },
});
await tweet.close();
crop("post-raw.png", "post.png", "crop=1040:968:0:118");
fs.unlinkSync(path.join(OUT, "post-raw.png"));

const desk = await browser.newPage({ viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2, colorScheme: "light" });
await desk.goto("https://apps.apple.com/us/charts/iphone/developer-tools-apps/6026", { waitUntil: "domcontentloaded", timeout: 60000 });
await desk.getByText("T3 Code - Remote Coding Agents").first().waitFor({ timeout: 30000 });
await desk.getByText("Free", { exact: true }).first().waitFor({ timeout: 15000 });
await desk.waitForTimeout(600);
await desk.screenshot({ path: path.join(OUT, "apple-raw.png"), animations: "disabled" });
crop("apple-raw.png", "apple.png", "crop=2040:980:500:20");
const country = desk.getByText("United States", { exact: true }).first();
await country.scrollIntoViewIfNeeded();
await desk.waitForTimeout(400);
await desk.screenshot({ path: path.join(OUT, "pais-raw.png"), animations: "disabled" });
await desk.close();
crop("pais-raw.png", "pais-wide.png", "crop=640:120:500:1960");
crop("pais-wide.png", "pais.png", "crop=230:100:45:5");
fs.unlinkSync(path.join(OUT, "pais-wide.png"));
fs.unlinkSync(path.join(OUT, "apple-raw.png"));
fs.unlinkSync(path.join(OUT, "pais-raw.png"));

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
crop("ficha-raw.png", "nombre.png", "crop=920:300:0:70");
crop("ficha-raw.png", "ficha.png", "crop=920:230:0:455");
crop("ficha-raw.png", "version.png", "crop=920:260:0:2500");
fs.unlinkSync(path.join(OUT, "ficha-raw.png"));

for (const name of ["post", "lista", "puesto", "delante", "detras", "apple", "pais", "nombre", "ficha", "version"]) {
  const p = path.join(OUT, `${name}.png`);
  if (!fs.existsSync(p)) throw new Error(`Falta ${name}.png`);
  console.log(name, fs.statSync(p).size);
}
