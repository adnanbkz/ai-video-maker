// Material real para el reel t3grokbot (2026-12-29).
// Descarga el vídeo de Theo, saca recortes, prepara los logos y captura el post y la documentación de T3 Code.
// Uso (desde proyecto/, con ffmpeg instalado): node tools/reels/material_t3grokbot.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const OUT = "public/t3grokbot";
const VIDEO = "https://video.twimg.com/amplify_video/2137802842757005312/vid/avc1/3144x2160/C-yH6vTO8wXAcHhq.mp4?tag=29";
const REPO = "https://raw.githubusercontent.com/pingdotgg/t3code/main";
const DOCS = "https://t3.codes/docs";
fs.mkdirSync(OUT, { recursive: true });

async function get(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No se descarga ${url}: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

const mp4 = path.join(OUT, "original.mp4");
if (!fs.existsSync(mp4)) fs.writeFileSync(mp4, await get(VIDEO));

// [nombre, segundo, recorte en el vídeo de 3144x2160 (ancho:alto:x:y), zonas a pixelar dentro del recorte]
const CROPS = [
  ["buscar", 2.0, "900:350:912:565"],
  ["apps", 5.0, "1300:960:925:500"],
  ["conectar", 8.6, "1270:450:940:775", [[540, 64, 290, 221]]],
];
for (const [name, s, crop, masks = []] of CROPS) {
  let f = `[0:v]crop=${crop}[v0]`;
  masks.forEach(([w, h, x, y], i) => {
    f += `;[v${i}]split[a${i}][b${i}];[b${i}]crop=${w}:${h}:${x}:${y},scale=24:4,scale=${w}:${h}:flags=neighbor[m${i}];[a${i}][m${i}]overlay=${x}:${y}[v${i + 1}]`;
  });
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(s), "-i", mp4, "-frames:v", "1", "-filter_complex", f, "-map", `[v${masks.length}]`, path.join(OUT, `${name}.png`)]);
}

const browser = await chromium.launch();

// Logos centrados sobre fondo liso. El de Grok Bot es pequeño: se amplía y se recupera el contraste del borde.
const LOGOS = [
  ["logo_grokbot", "apps/web/src/components/mcp/logos/grokbot.png", "#FFFFFF", 1.15, "url(#nitido)"],
  ["logo_t3", "assets/prod/t3-black-web-icon-512x512.png", "#000000", 0.98, "contrast(1.25) brightness(0.95)"],
  ["logo_claude", "apps/marketing/public/harnesses/claude-ai-icon.svg", "#1B1A19", 0.6],
  ["logo_codex", "apps/mobile-nitro/src/features/modelPicker/icons/codex-dark.svg", "#1B1A19", 0.56],
];
const lp = await browser.newPage({ viewport: { width: 512, height: 512 } });
for (const [name, file, bg, k, filter = "none"] of LOGOS) {
  const mime = file.endsWith("svg") ? "svg+xml" : "png";
  const src = `data:image/${mime};base64,${(await get(`${REPO}/${file}`)).toString("base64")}`;
  await lp.setContent(`<body style="margin:0"><svg width="0" height="0" style="position:absolute"><filter id="nitido" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.5"/><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="6" intercept="-2.5"/>`).join("")}</feComponentTransfer></filter></svg><div style="width:512px;height:512px;overflow:hidden;position:relative;background:${bg}"><img src="${src}" style="position:absolute;left:${256 - 256 * k}px;top:${256 - 256 * k}px;width:${512 * k}px;height:${512 * k}px;filter:${filter}"></div></body>`);
  await lp.locator("img").evaluate((i) => i.decode());
  await lp.screenshot({ path: path.join(OUT, `${name}.png`) });
}
await lp.close();

async function open(url, width = 380) {
  const page = await browser.newPage({ viewport: { width, height: 1800 }, deviceScaleFactor: 3, colorScheme: "dark" });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  return page;
}

async function shoot(page, name, els, m = 14, extraLeft = 0) {
  const locs = els.map((e) => e.first());
  for (const l of locs) await l.waitFor({ state: "attached", timeout: 20000 });
  await locs[0].scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const boxes = await Promise.all(locs.map((l) => l.evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y + window.scrollY, r: b.right, b: b.bottom + window.scrollY };
  })));
  const [x, y, r, b] = [Math.min(...boxes.map((q) => q.x)) - extraLeft, Math.min(...boxes.map((q) => q.y)), Math.max(...boxes.map((q) => q.r)), Math.max(...boxes.map((q) => q.b))];
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled", clip: { x: x - m, y: y - m, width: r - x + 2 * m, height: b - y + 2 * m } });
}

const post = await open("https://www.teapaw.org/theo/status/2137803098911539676", 420);
try {
  await post.locator(".main-tweet .tweet-content").first().waitFor({ timeout: 20000 });
  await post.waitForTimeout(800);
  await shoot(post, "post", [post.locator(".main-tweet img.avatar"), post.locator(".main-tweet .tweet-content")], 8);
} catch (e) {
  console.warn("Sin captura del post:", e.message);
  process.exitCode = 1;
}
await post.close();

const prep = (p) => p.addStyleTag({ content: "header, nav, aside, [class*=fixed], [class*=sticky] { visibility: hidden !important; } li::marker { content: ''; } strong { color: #8CC4FF !important; }" });

const d = await open(`${DOCS}/outside-agents`);
await d.locator("#approve-access-and-permissions").waitFor({ state: "attached" });
await d.waitForTimeout(1000);
await prep(d);
const li = (text) => [d.locator("article li, main li", { hasText: text })];
await shoot(d, "connect", li("require T3 Connect enabled"));
await shoot(d, "lectura", li("Inspect projects, threads"));
await shoot(d, "revocar", li("revoke anytime"));
await d.close();

await browser.close();
console.log(`Material listo en ${OUT}`);
