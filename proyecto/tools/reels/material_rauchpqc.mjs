// Material real para el reel rauchpqc (2026-12-31).
// Captura el post de Rauch, el comunicado de NIST, la documentación de Vercel y el blog.
// Uso (desde proyecto/): node tools/reels/material_rauchpqc.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/rauchpqc";
fs.mkdirSync(OUT, { recursive: true });

function ffmpeg(args) {
  const run = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg falló: ${args.join(" ")}`);
}

function crop(src, dest, vf) {
  ffmpeg(["-i", path.join(OUT, src), "-vf", vf, "-frames:v", "1", "-update", "1", path.join(OUT, dest)]);
}

const browser = await chromium.launch();

const tweet = await browser.newPage({ viewport: { width: 520, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" });
await tweet.goto("https://www.teapaw.org/rauchg/status/2138454083388518872", { waitUntil: "domcontentloaded", timeout: 60000 });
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
  clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: Math.min(box.h + 16, 2200) },
});
await tweet.close();

async function shot(url, dest, waitText) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: 2, colorScheme: "light" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.getByText(waitText).first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, dest), animations: "disabled" });
  return page;
}

const nist = await shot(
  "https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography",
  "nist-raw.png",
  "USG Follow-Up Joint Statement",
);
await nist.getByText("December 30, 2026").first().scrollIntoViewIfNeeded();
await nist.waitForTimeout(400);
await nist.screenshot({ path: path.join(OUT, "nist-fecha-raw.png"), animations: "disabled" });
await nist.getByText("EC DH P-256").first().scrollIntoViewIfNeeded();
await nist.waitForTimeout(400);
await nist.screenshot({ path: path.join(OUT, "nist-curvas-raw.png"), animations: "disabled" });
await nist.getByText("accelerated timeline").first().scrollIntoViewIfNeeded();
await nist.waitForTimeout(400);
await nist.screenshot({ path: path.join(OUT, "nist-migrar-raw.png"), animations: "disabled" });
await nist.close();

const docs = await shot("https://vercel.com/docs/cdn-security/encryption", "docs-raw.png", "X25519MLKEM768");
await docs.getByText("X25519MLKEM768").first().scrollIntoViewIfNeeded();
await docs.waitForTimeout(400);
await docs.screenshot({ path: path.join(OUT, "docs-tls-raw.png"), animations: "disabled" });
await docs.getByText("P-384 curve").first().scrollIntoViewIfNeeded();
await docs.waitForTimeout(400);
await docs.screenshot({ path: path.join(OUT, "docs-p384-raw.png"), animations: "disabled" });
await docs.close();

const blog = await shot(
  "https://vercel.com/blog/vercels-response-to-the-nsa-guidance-on-post-quantum-cryptography",
  "blog-raw.png",
  "already meets the prioritized standards",
);
await blog.getByText("already meets the prioritized standards").first().scrollIntoViewIfNeeded();
await blog.waitForTimeout(400);
await blog.screenshot({ path: path.join(OUT, "blog-cumple-raw.png"), animations: "disabled" });
await blog.close();

await browser.close();

crop("post-raw.png", "post.png", "crop=1000:650:16:128");
crop("post-raw.png", "aviso.png", "crop=990:380:24:328");
crop("nist-raw.png", "nist.png", "crop=2140:400:50:340");
crop("nist-curvas-raw.png", "curvas.png", "crop=2240:340:40:1140");
crop("nist-curvas-raw.png", "migrar.png", "crop=2320:420:30:1450");
crop("docs-tls-raw.png", "tls.png", "crop=1760:500:540:1160");
crop("docs-p384-raw.png", "p384.png", "crop=1600:400:580:1288");
crop("blog-cumple-raw.png", "cumple.png", "crop=1560:700:540:900");

for (const name of ["post", "aviso", "nist", "curvas", "migrar", "tls", "p384", "cumple"]) {
  console.log(name, fs.statSync(path.join(OUT, `${name}.png`)).size);
}
