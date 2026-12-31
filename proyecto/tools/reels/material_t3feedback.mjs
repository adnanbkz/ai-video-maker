// Material real para el reel t3feedback (2026-12-31).
// Captura el post de Theo, la captura citada y la documentación de telemetría.
// Uso (desde proyecto/): node tools/reels/material_t3feedback.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3feedback";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

function crop(src, dest, vf) {
  ffmpeg(["-i", path.join(OUT, src), "-vf", vf, "-frames:v", "1", "-update", "1", path.join(OUT, dest)]);
}

async function tweetShot(browser, user, id, dest) {
  const page = await browser.newPage({ viewport: { width: 520, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" });
  await page.goto(`https://www.teapaw.org/${user}/status/${id}`, { waitUntil: "domcontentloaded", timeout: 60000 });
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
    path: path.join(OUT, dest),
    fullPage: true,
    animations: "disabled",
    clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 2200) },
  });
  await page.close();
}

const browser = await chromium.launch();
await tweetShot(browser, "theo", "2138455453386588392", "post-raw.png");
await tweetShot(browser, "mostdef_not_m", "2138453211585679487", "cita-raw.png");

const docs = await browser.newPage({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: 2, colorScheme: "light" });
await docs.goto("https://t3.codes/docs/telemetry", { waitUntil: "domcontentloaded", timeout: 60000 });
await docs.getByRole("heading", { name: "Agent feedback" }).waitFor({ timeout: 30000 });
await docs.getByRole("heading", { name: "Agent feedback" }).scrollIntoViewIfNeeded();
await docs.waitForTimeout(700);
await docs.screenshot({ path: path.join(OUT, "docs-raw.png"), animations: "disabled" });
await docs.close();
await browser.close();

const cita = spawnSync("curl", ["-fsSL", "-A", "Mozilla/5.0", "-o", path.join(OUT, "captura.png"), "https://pbs.twimg.com/media/Ha1PPHdWoAExzN_.png?name=orig"], { stdio: "inherit" });
if (cita.status !== 0) throw new Error("no se pudo bajar la captura");

crop("post-raw.png", "post.png", "crop=1000:470:16:120");
crop("post-raw.png", "theo.png", "crop=1000:118:24:208");
crop("captura.png", "tarjeta.png", "crop=560:500:18:268");
crop("captura.png", "pregunta.png", "crop=540:72:28:272");
crop("docs-raw.png", "docs.png", "crop=1420:430:600:1410");
crop("docs-raw.png", "defecto.png", "crop=1420:220:600:1488");
crop("docs-raw.png", "revisas.png", "crop=1420:220:600:1548");
crop("docs-raw.png", "kb.png", "crop=1420:240:600:1548");
crop("docs-raw.png", "local.png", "crop=1420:250:600:1655");

for (const name of ["post", "theo", "tarjeta", "pregunta", "docs", "defecto", "revisas", "kb", "local"]) {
  console.log(name, fs.statSync(path.join(OUT, `${name}.png`)).size);
}
