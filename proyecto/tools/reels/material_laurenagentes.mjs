// Material real para el reel laurenagentes (2026-12-29).
// Descarga las 10 imágenes del post de Lauren Tan, recorta los detalles y captura el post y la documentación.
// Uso (desde proyecto/): node tools/reels/material_laurenagentes.mjs
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const OUT = "public/laurenagentes";
fs.mkdirSync(path.join(OUT, "original"), { recursive: true });

const MEDIA = [
  "HarDQeBW0AAAmNr.jpg", "HarDQJaWQAANtQg.png", "HarDTt7WEAAJj2b.jpg", "HarPBTQWIAA2CnI.jpg", "HarDPxkWsAA43Yg.jpg",
  "HarDQOhXUAAL4kq.jpg", "HarDRrXWoAAhHF5.png", "HarDUCAWIAAKus0.jpg", "HarDSO-XAAAMzaW.jpg", "HarDSQNXQAAfMLq.jpg",
];
const original = (n) => path.join(OUT, "original", `${n}${path.extname(MEDIA[n - 1])}`);

// Recortes en coordenadas de 1024x576: [nombre, imagen (1-10), x, y, ancho, alto, zona vecina a ocultar, trozos extra debajo]
const CROPS = [
  ["filtros", 8, 495, 138, 500, 420],
  ["projects", 1, 35, 188, 500, 285],
  // La frase del pie de la imagen 7, partida en dos líneas para que se lea en vertical.
  ["reglas", 7, 44, 508, 462, 32, null, [[504, 508, 356, 32]]],
  ["blinded", 5, 30, 192, 530, 332, [480, 470, 90, 60]],
  ["gate", 5, 700, 272, 205, 252, [775, 268, 30, 19.5]],
  ["substance", 3, 40, 222, 360, 172],
  ["velocity", 2, 30, 222, 968, 338],
  ["setup", 9, 312, 172, 210, 268, [356, 190, 170, 20]],
];

for (const [i, f] of MEDIA.entries()) {
  if (fs.existsSync(original(i + 1))) continue;
  const r = await fetch(`https://pbs.twimg.com/media/${f}?name=orig`);
  if (!r.ok) throw new Error(`No se descarga ${f}: ${r.status}`);
  fs.writeFileSync(original(i + 1), Buffer.from(await r.arrayBuffer()));
}

const browser = await chromium.launch();
const canvasPage = await browser.newPage();

// Recorta (si hay caja) y añade un margen del color del fondo.
async function frame(src, dest, crop = null) {
  const mime = src.endsWith(".png") ? "png" : "jpeg";
  const data = `data:image/${mime};base64,${fs.readFileSync(src).toString("base64")}`;
  const b64 = await canvasPage.evaluate(async ({ data, crop }) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    const k = crop ? img.width / 1024 : 1;
    const [x, y, w, h, hide, extra = []] = crop ?? [0, 0, img.width, img.height];
    const s = k * Math.min(1, 1800 / (w * k));
    const cw = Math.round(w * s), ch = Math.round(h * s), pad = crop ? 48 : 40, gap = 16 * s;
    const cv = document.createElement("canvas");
    cv.width = cw + pad * 2;
    cv.height = Math.round(ch + extra.reduce((a, e) => a + e[3] * s + gap, 0)) + pad * 2;
    const c = cv.getContext("2d", { willReadFrequently: true });
    c.drawImage(img, (x + 2) * k, (y + 2) * k, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    c.fillStyle = `rgb(${r},${g},${b})`;
    c.fillRect(0, 0, cv.width, cv.height);
    c.imageSmoothingQuality = "high";
    c.drawImage(img, x * k, y * k, w * k, h * k, pad, pad, cw, ch);
    let oy = pad + ch + gap;
    for (const e of extra) {
      c.drawImage(img, e[0] * k, e[1] * k, e[2] * k, e[3] * k, pad, oy, e[2] * s, e[3] * s);
      oy += e[3] * s + gap;
    }
    if (hide) c.fillRect(pad + (hide[0] - x) * s, pad + (hide[1] - y) * s, hide[2] * s, hide[3] * s);
    return cv.toDataURL("image/png").split(",")[1];
  }, { data, crop });
  fs.writeFileSync(dest, Buffer.from(b64, "base64"));
}

for (const [name, n, ...crop] of CROPS) await frame(original(n), path.join(OUT, `${name}.png`), crop);

// Captura el bloque que va del primer al último elemento indicado.
async function capture(name, url, width, pick, margin = 8) {
  const page = await browser.newPage({ viewport: { width, height: 1600 }, deviceScaleFactor: 3, colorScheme: "dark" });
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    const els = pick(page).map((l) => l.first());
    await els[0].waitFor({ timeout: 20000 });
    await els[0].evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1200);
    const boxes = await Promise.all(els.map((e) => e.boundingBox()));
    const top = await page.evaluate(() => window.scrollY);
    const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
    const x1 = Math.max(...boxes.map((b) => b.x + b.width)), y1 = Math.max(...boxes.map((b) => b.y + b.height));
    const dest = path.join(OUT, `${name}.png`);
    const clip = { x: x0 - margin, y: y0 + top - margin, width: x1 - x0 + margin * 2, height: y1 - y0 + margin * 2 };
    await page.screenshot({ path: dest, fullPage: true, clip });
    await frame(dest, dest);
  } finally {
    await page.close();
  }
}

try {
  await capture("post", "https://www.teapaw.org/poteto/status/2137749795133354178", 620, (p) => [
    p.locator(".main-tweet img.avatar"), p.locator(".main-tweet .tweet-content"),
  ], 4);
} catch (e) {
  console.warn("Sin captura del post en teapaw.org:", e.message);
  process.exitCode = 1;
}
await capture("docs", "https://docs.grok.com/build/agents-window/agent/projects", 460, (p) => [
  p.locator("main h2", { hasText: "How a project works" }), p.locator("main li", { hasText: "The coordinator plans and delegates" }),
], 10);
await capture("billing", "https://docs.grok.com/build/agents-window/cloud-agent", 460, (p) => [
  p.locator("main h2", { hasText: "Billing" }), p.locator("main p", { hasText: "Cloud Agents use your plan" }),
], 10);
await browser.close();
console.log(`Material listo en ${OUT}`);
