// Reel "Claude Instalar como app" (2026-11-25), voz de Adnan, Gotham hacker 2D pixel. Base: src/openworks/OpenWorksReel.tsx.
// Mundo 2D pixel Gotham (kit del reel pentest / ia-rompe-github).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, glow, shake } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { drawSky, drawGround, pixelTitle, chip, rain, questionBlock } from "../batman/BatmanReel";
import { box, robot, sparks } from "../github/GithubReel";
import WORDS from "./ca_words.json";

type Word = { w: string; s: number; e: number };
const RAW = WORDS as Word[];
const words: Word[] = (() => { const i = RAW.findIndex((w, k) => k > RAW.length - 6 && w.w.toLowerCase() === "noticias"); return i < 0 ? RAW : [...RAW.slice(0, i), { w: "noticiasde.ia", s: RAW[i].s, e: RAW[RAW.length - 1].e }]; })();
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 2.0;

const GROUND = 1400;
const YEL = "#FFD23F";
const OUT = "#0b0d14";
const RED = "#e8333d";
const GRN = "#47d16a";
const CYAN = "#5ec8ff";
const MONO = "JetBrains Mono";
const PIX = "Silkscreen";
const SANS = "Montserrat";

const pop = (t: number, t0: number, d = 0.45) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.3) => clamp((t - t0) / d);
const out = (t: number, b: number, d = 0.22) => 1 - clamp((t - (b - d)) / d);

// ---------- imágenes reales ----------
const IMG_FILES = {
  claude: "logos/ca/claude_c.svg", apple: "logos/ca/apple_c.svg", windows: "logos/ca/windows_c.svg", demos: "logos/ca/sa.png",
  web: "claude-apps/web-articulo.png", map: "logos/ow/usmap.png", openai: "logos/ow/openai.svg", signal: "logos/sig/signal.svg",
};
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};
const img = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, h: number, s = 1, a = 1) => {
  const im = IMGS[k];
  if (!im || s <= 0 || a <= 0) return;
  const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
  const r = Math.min(w / iw, h / ih);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.drawImage(im, (-iw * r) / 2, (-ih * r) / 2, iw * r, ih * r);
  ctx.restore();
};
const photoCard = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = -0.02) => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "#fff", OUT, 8, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return h;
};

// ---------- piezas pixel ----------
const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = PIX) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(s, x + Math.max(3, size * 0.08), y + Math.max(3, size * 0.08));
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(5, size * 0.14); ctx.lineJoin = "round"; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
};
const mono = (ctx: Ctx, s: string, x: number, y: number, size: number, col: string, a = 1, align: CanvasTextAlign = "left") => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${MONO}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = col;
  ctx.fillText(s, x, y); ctx.restore();
};
const win = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, s: number, o: { bg?: string; bar?: string } = {}) => {
  if (s <= 0) return false;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  box(ctx, x, y, w, h, o.bg ?? "#f2f4fb", OUT, 6, 12);
  ctx.fillStyle = o.bar ?? "#2b3358"; ctx.fillRect(x, y, w, 46);
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + 16 + i * 30, y + 15, 18, 18); });
  ctx.font = `700 22px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(title, x + 120, y + 24);
  ctx.restore();
  return true;
};
const stamp = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.18, size = 76) => {
  const p = clamp((t - t0) / 0.25);
  if (p <= 0) return;
  const s = lerp(2.4, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 1.5);
  ctx.font = `700 ${size}px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 60;
  ctx.fillStyle = "rgba(11,13,20,0.55)"; ctx.fillRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
  ctx.restore();
};
const bar = (ctx: Ctx, x: number, y: number, w: number, p: number, col: string, label: string, val: string, a: number) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ptxt(ctx, label, x, y - 40, 30, "#dfe6ff", 1, "left");
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 6, w + 12, 56);
  ctx.fillStyle = "#1a1f38"; ctx.fillRect(x, y, w, 44);
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(p), 44);
  ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x, y, w * clamp(p), 8);
  if (val) ptxt(ctx, val, x + w, y - 40, 40, col, 1, "right");
  ctx.restore();
};
const checkMark = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-4, 15); ctx.lineTo(20, -15); ctx.stroke();
  ctx.restore();
};
const crossMark = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); ctx.stroke();
  ctx.restore();
};







// servidor pequeño
const server = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { dead?: number; pulse?: number; ok?: number } = {}) => {
  if (s <= 0) return;
  const dead = o.dead ?? 0;
  ctx.save(); ctx.translate(x + (dead > 0 && dead < 0.4 ? Math.sin(t * 80) * 5 : 0), y); ctx.scale(s, s);
  box(ctx, -60, -90, 120, 180, dead > 0.3 ? "#2a1418" : "#20284c", OUT, 5, 7);
  for (let i = 0; i < 3; i++) {
    const yy = -72 + i * 54;
    ctx.fillStyle = "#11162c"; ctx.fillRect(-46, yy, 92, 40);
    const blink = Math.sin(t * (7 + i * 3) + x * 0.3 + y) > 0;
    ctx.fillStyle = dead > 0.3 ? "#3a1a1f" : blink ? GRN : "#1f4a2c"; ctx.fillRect(-36, yy + 14, 12, 10);
    ctx.fillStyle = dead > 0.3 ? "#2a1418" : CYAN; ctx.fillRect(-16, yy + 16, 46, 6);
  }
  if ((o.pulse ?? 0) > 0) { ctx.globalAlpha = o.pulse ?? 0; ctx.strokeStyle = YEL; ctx.lineWidth = 10; ctx.strokeRect(-72, -102, 144, 204); ctx.globalAlpha = 1; }
  ctx.restore();
  if (dead > 0.3) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp((dead - 0.3) * 3);
    ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = "square";
    ctx.beginPath(); ctx.moveTo(-44, -66); ctx.lineTo(44, 66); ctx.moveTo(44, -66); ctx.lineTo(-44, 66); ctx.stroke();
    ctx.restore();
  }
  if ((o.ok ?? 0) > 0 && dead < 0.3) checkMark(ctx, x + 50 * s, y - 90 * s, (o.ok ?? 0) * s * 0.6);
};

// personita pixel
const person = (ctx: Ctx, x: number, y: number, px: number, col: string) => {
  ctx.fillStyle = OUT; ctx.fillRect(x - px * 1.5, y - px * 5.5, px * 3, px * 5.5);
  ctx.fillStyle = "#d9a07a"; ctx.fillRect(x - px, y - px * 5, px * 2, px * 2);
  ctx.fillStyle = col; ctx.fillRect(x - px, y - px * 3, px * 2, px * 2.5);
};

// candado pixel
const lock = (ctx: Ctx, x: number, y: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, -40, 50, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -40, 50, Math.PI, 0); ctx.stroke();
  box(ctx, -80, -40, 160, 130, col, OUT, 8, 8);
  ctx.fillStyle = OUT; ctx.fillRect(-12, 0, 24, 50);
  ctx.restore();
};

// ---------- subtítulos (2–3 palabras, estilo TikTok sobrio) ----------
const KEYS = new Set(["claude", "instalar", "app", "apps", "mac", "windows", "icono", "ventana", "notificaciones", "codigo", "gratis", "bestia", "dos", "buscar", "pagar", "profe", "examenes", "tienda", "pedidos", "tu", "gana", "actualiza", "sola", "gente", "descargo", "hago", "ojo", "acceso", "total", "archivos", "problemas", "web", "harias", "noticiasdeia"]);
const chunks = (() => {
  const res: { ws: Word[]; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const endP = /[.,?!:]$/.test(w.w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (endP || cur.length >= 3 || len > 16) flush();
    const nx = words[i + 1];
    if (nx && nx.s - w.e > 0.35) flush();
  });
  flush();
  return res;
})();
const captions = (ctx: Ctx, t: number) => {
  const c = chunks.find((c, i) => t >= c.s - 0.05 && t < (chunks[i + 1]?.s ?? c.e + 0.8) - 0.05 && t < c.e + 0.8);
  if (!c) return;
  const y = 1590;
  ctx.save();
  ctx.font = `900 64px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  let ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18;
  let total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 980 / total);
  let x = W / 2 - total / 2;
  const s = (0.9 + 0.1 * easeOut(clamp((t - c.s) / 0.12))) * fit;
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  parts.forEach((p, i) => {
    const key = KEYS.has(norm(p));
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = key ? YEL : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[i] + sp;
  });
  ctx.restore();
};

// hacker encapuchado pixel
const hacker = (ctx: Ctx, x: number, y: number, s: number, t: number, col: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-58, -150, 116, 150); ctx.fillRect(-46, -196, 92, 60);
  ctx.fillStyle = "#1e2430"; ctx.fillRect(-50, -142, 100, 142); ctx.fillRect(-38, -188, 76, 52);
  ctx.fillStyle = "#05070c"; ctx.fillRect(-26, -176, 52, 34);
  ctx.fillStyle = col; ctx.fillRect(-18, -164, 10, 6); ctx.fillRect(8, -164, 10, 6);
  // portátil
  box(ctx, -70, -60, 140, 60, "#9aa3b8", OUT, 5, 0);
  ctx.fillStyle = col; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); ctx.fillRect(-60, -52, 120, 8); ctx.globalAlpha = 1;
  ctx.restore();
};

// virus pixel
const bug = (ctx: Ctx, x: number, y: number, s: number, t: number, col = RED) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 6 + x) * 0.08);
  ctx.fillStyle = OUT;
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i / 8) * Math.PI * 2 + t * 0.6); ctx.fillRect(-6, -58, 12, 26); ctx.fillRect(-12, -66, 24, 14); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i / 8) * Math.PI * 2 + t * 0.6); ctx.fillStyle = col; ctx.fillRect(-7, -61, 14, 8); ctx.restore(); }
  ctx.fillStyle = OUT; ctx.fillRect(-16, -10, 10, 10); ctx.fillRect(6, -10, 10, 10); ctx.fillRect(-12, 10, 24, 6);
  ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(-20, -24, 12, 6);
  ctx.restore();
};

// tarjeta de repo estilo GitHub
const repoCard = (ctx: Ctx, x: number, y: number, w: number, name: string, s: number, inf: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const h = 92;
  box(ctx, -w / 2, -h / 2, w, h, inf > 0.5 ? "#2a1016" : "#161b2e", OUT, 5, 7);
  // icono de repo
  ctx.fillStyle = inf > 0.5 ? RED : "#8b95b8"; ctx.fillRect(-w / 2 + 20, -20, 28, 36); ctx.fillStyle = OUT; ctx.fillRect(-w / 2 + 26, -14, 16, 4); ctx.fillRect(-w / 2 + 26, -4, 16, 4);
  ctx.font = `700 26px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = inf > 0.5 ? "#ffb3b8" : CYAN;
  let nm = name; while (ctx.measureText(nm).width > w - 150 && nm.length > 4) nm = nm.slice(0, -2);
  ctx.fillText(nm === name ? nm : nm + "…", -w / 2 + 64, -2);
  if (inf > 0) {
    ctx.globalAlpha = clamp(inf * 2) * (0.6 + 0.4 * Math.sin(t * 10));
    ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (inf > 0.5) bug(ctx, x + (w / 2 - 44) * s, y, 0.42 * s * clamp((inf - 0.5) * 4), t);
};

// documento con esquina doblada
const fileDoc = (ctx: Ctx, x: number, y: number, s: number, name: string, col: string, evil = 0, t = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 230, h = 290;
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -h / 2 + 8); ctx.lineTo(w / 2 - 50 + 8, -h / 2 + 8); ctx.lineTo(w / 2 + 8, -h / 2 + 58); ctx.lineTo(w / 2 + 8, h / 2 + 8); ctx.lineTo(-w / 2 + 8, h / 2 + 8); ctx.fill();
  ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2 - 50, -h / 2); ctx.lineTo(w / 2, -h / 2 + 50); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = "#cfd6ea"; ctx.beginPath(); ctx.moveTo(w / 2 - 50, -h / 2); ctx.lineTo(w / 2 - 50, -h / 2 + 50); ctx.lineTo(w / 2, -h / 2 + 50); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i === 3 && evil > 0 ? RED : "#9aa3b8"; ctx.fillRect(-w / 2 + 26, -h / 2 + 76 + i * 30, (i % 2 ? 120 : 170) * (i === 3 && evil > 0 ? 1 : 1), 12); }
  ctx.fillStyle = col; ctx.fillRect(-w / 2 - 20, h / 2 - 70, w + 40, 56);
  ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 - 20, h / 2 - 70, w + 40, 56);
  ctx.font = `700 28px ${MONO}`; ctx.fillStyle = OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, 0, h / 2 - 41);
  ctx.restore();
  if (evil > 0) {
    ctx.save(); ctx.globalAlpha = evil * (0.5 + 0.5 * Math.sin(t * 9)); ctx.strokeStyle = RED; ctx.lineWidth = 8;
    ctx.strokeRect(x - 140 * s, y - 160 * s, 280 * s, 320 * s); ctx.restore();
  }
};

// línea de código que se escribe sola
const typed = (ctx: Ctx, s: string, x: number, y: number, size: number, col: string, t: number, t0: number, cps = 38) => {
  if (t < t0) return;
  const n = Math.floor((t - t0) * cps);
  const txt = s.slice(0, n);
  mono(ctx, txt, x, y, size, col, 1);
  if (n < s.length && Math.floor(t * 4) % 2 === 0) { ctx.font = `700 ${size}px ${MONO}`; const w = ctx.measureText(txt).width; ctx.fillStyle = col; ctx.fillRect(x + w + 4, y - size / 2, size * 0.55, size); }
};

// diálogo de confianza del editor
const trustDialog = (ctx: Ctx, t: number, t0: number, click: number, s: number) => {
  if (!win(ctx, 140, 700, 800, 380, "Claude Code", s, { bg: "#f2f4fb", bar: "#2b3358" })) return;
  ctx.save(); ctx.translate(540, 890); ctx.scale(s, s); ctx.translate(-540, -890);
  ptxt(ctx, "¿CONFIAS EN", 540, 800, 40, "#2b3358");
  ptxt(ctx, "ESTA CARPETA?", 540, 856, 40, "#2b3358");
  const yes = clamp((t - click) / 0.15);
  box(ctx, 200, 940, 300, 90, "#d4dae8", OUT, 5, 6); ptxt(ctx, "NO", 350, 986, 34, "#5a6380");
  box(ctx, 580, 940, 300, 90, yes > 0 ? GRN : "#2a7fff", OUT, 5, 6); ptxt(ctx, "SI, CONFIO", 730, 986, 30, "#fff");
  // cursor
  const cx = lerp(930, 730, easeInOut(clamp((t - t0) / Math.max(0.2, click - t0)))), cy = lerp(1160, 990, easeInOut(clamp((t - t0) / Math.max(0.2, click - t0))));
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 56); ctx.lineTo(cx + 15, cy + 42); ctx.lineTo(cx + 40, cy + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(cx + 5, cy + 10); ctx.lineTo(cx + 5, cy + 44); ctx.lineTo(cx + 15, cy + 34); ctx.lineTo(cx + 30, cy + 35); ctx.closePath(); ctx.fill();
  ctx.restore();
};

// icono de llave pixel
const keyIcon = (ctx: Ctx, x: number, y: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-30, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-10, -12, 90, 24); ctx.fillRect(50, 4, 14, 26); ctx.fillRect(70, 4, 12, 20);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-30, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-10, -6, 84, 12); ctx.fillRect(54, 4, 6, 20); ctx.fillRect(72, 4, 6, 14);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-34, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
const cloudIcon = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const blob = (c: string, e: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-34, 8, 30 + e, 0, Math.PI * 2); ctx.arc(4, -12, 40 + e, 0, Math.PI * 2); ctx.arc(42, 10, 28 + e, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-34, 8, 76, 30 + e); };
  blob(OUT, 7); blob("#dfe9ff", 0);
  ctx.restore();
};
// portátil del desarrollador
const laptop = (ctx: Ctx, x: number, y: number, s: number, t: number, infected = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -170, -230, 340, 220, infected > 0.5 ? "#2a0f14" : "#0f1428", OUT, 8, 0);
  ctx.fillStyle = OUT; ctx.fillRect(-210, -12, 420, 30); ctx.fillStyle = "#9aa3b8"; ctx.fillRect(-202, -8, 404, 18);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = infected > 0.5 ? RED : i % 2 ? CYAN : GRN; ctx.fillRect(-140, -200 + i * 34, 60 + ((i * 53 + Math.floor(t * 4) * 17) % 180), 12); }
  ctx.restore();
};
// ranura de herramienta (logo real o pixel)
const toolSlot = (ctx: Ctx, k: ImgKey | null, label: string, x: number, y: number, s: number, inf: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -56, -56, 112, 112, inf > 0.5 ? "#4a1016" : "#1a1f38", OUT, 5, 5);
  ctx.restore();
  if (k) img(ctx, k, x, y, 70 * s, 70 * s);
  else ptxt(ctx, label, x, y, 22 * s, "#dfe6ff", 1);
  if (inf > 0.5) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 10 + x); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.strokeRect(x - 62 * s, y - 62 * s, 124 * s, 124 * s); ctx.restore(); }
};

// flecha pixel
const arrow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, p: number, col: string) => {
  if (p <= 0) return;
  const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  ctx.save(); ctx.lineCap = "square";
  ctx.strokeStyle = OUT; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.setLineDash([26, 14]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-22, -30); ctx.lineTo(-22, 30); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -20); ctx.lineTo(-14, 20); ctx.fill();
  ctx.restore();
};

// edificios de Gotham al fondo (siluetas extra con ventanas, más capa de profundidad)
const skyline = (ctx: Ctx, t: number, tint: string, a: number) => {
  const r = rng(77);
  ctx.save(); ctx.globalAlpha = a;
  let x = -20;
  while (x < W + 40) {
    const w = 70 + r() * 90, h = 260 + r() * 420;
    ctx.fillStyle = "#0a0c16"; ctx.fillRect(x, GROUND - h, w, h);
    if (r() > 0.6) { ctx.fillRect(x + w / 2 - 8, GROUND - h - 60, 16, 60); }
    for (let yy = GROUND - h + 20; yy < GROUND - 20; yy += 30)
      for (let xx = x + 10; xx < x + w - 14; xx += 22) {
        const ph = r();
        if (ph > 0.72) { ctx.fillStyle = ph > 0.93 ? tint : "rgba(255,210,120,0.55)"; ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 2 + ph * 40)); ctx.fillRect(xx, yy, 10, 14); ctx.globalAlpha = a; }
      }
    x += w + 6;
  }
  ctx.restore();
};

const SK: Record<string, [string, string, string]> = {
  gancho: ["#0c0a1d", "#1c1450", "#3a76f0"],
  movil: ["#071425", "#123a5e", "#2f8fb0"],
  giro: ["#1d0606", "#4a0f14", "#c8342e"],
  como: ["#120f2e", "#2a2a66", "#7a5ac8"],
  final: ["#0e1a14", "#1f4a36", "#3aa070"],
};
const BLUE = "#3A76F0";

// móvil pixel con chat de Signal
const phone = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { red?: number; locked?: number; logo?: number } = {}) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -170, -320, 340, 640, "#11162a", OUT, 8, 12);
  const red = o.red ?? 0;
  ctx.fillStyle = red > 0.5 ? "#3a0f16" : "#f2f4fb"; ctx.fillRect(-150, -290, 300, 580);
  ctx.fillStyle = red > 0.5 ? RED : BLUE; ctx.fillRect(-150, -290, 300, 70);
  ctx.font = `700 26px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(red > 0.5 ? "ALERTA" : "Signal", -80, -254);
  const bubbles: [number, number, number][] = [[-1, -170, 180], [1, -100, 150], [-1, -30, 210], [1, 40, 120], [-1, 110, 170], [1, 180, 190]];
  bubbles.forEach(([side, by, bw], i) => {
    const p = clamp(((t + 6) * 1.2 - i * 0.25) % 8);
    if (p <= 0) return;
    const bx = side < 0 ? -130 : 130 - bw;
    ctx.fillStyle = OUT; ctx.fillRect(bx + 4, by - 22 + 4, bw, 48);
    ctx.fillStyle = side < 0 ? (red > 0.5 ? "#5a1a22" : "#dfe6ff") : red > 0.5 ? RED : BLUE; ctx.fillRect(bx, by - 22, bw, 48);
    ctx.fillStyle = side < 0 ? "#9aa3b8" : "rgba(255,255,255,0.7)"; ctx.fillRect(bx + 14, by - 4, bw - 40, 8);
  });
  ctx.restore();
  if ((o.logo ?? 0) > 0) img(ctx, "signal", x - 112 * s, y - 254 * s, 46 * s, 46 * s, 1, o.logo);
  if ((o.locked ?? 0) > 0) lock(ctx, x + 120 * s, y + 270 * s, (o.locked ?? 0) * s * 0.55, GRN);
};

// chip de procesador pixel
const cpu = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = OUT; ctx.fillRect(-90 + i * 34, -130, 14, 40); ctx.fillRect(-90 + i * 34, 90, 14, 40); ctx.fillRect(-130, -90 + i * 34, 40, 14); ctx.fillRect(90, -90 + i * 34, 40, 14); }
  box(ctx, -100, -100, 200, 200, "#20284c", OUT, 7, 8);
  ctx.fillStyle = "#11162c"; ctx.fillRect(-60, -60, 120, 120);
  ctx.fillStyle = CYAN; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); ctx.fillRect(-40, -40, 80, 80); ctx.globalAlpha = 1;
  ptxt(ctx, "ARM", 0, 0, 30, "#fff");
  ctx.restore();
};

// ventana de código que corre
const codeWin = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, lines: [string, string][], s: number, t: number, t0: number, o: { bar?: string; scan?: boolean; size?: number; cps?: number } = {}) => {
  if (!win(ctx, x, y, w, h, title, s, { bg: "#0f1428", bar: o.bar ?? "#2b3358" })) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.beginPath(); ctx.rect(x + 10, y + 50, w - 20, h - 60); ctx.clip();
  const size = o.size ?? 30, lh = size * 1.6;
  const shown = Math.floor(Math.max(0, t - t0) * (o.cps ?? 9));
  const vis = Math.floor((h - 80) / lh);
  const off = Math.max(0, shown - vis);
  for (let i = off; i < Math.min(shown, off + vis + 1) && i < 400; i++) {
    const [s1, c] = lines[i % lines.length];
    mono(ctx, s1, x + 30, y + 90 + (i - off) * lh, size, c, 1);
  }
  if (o.scan) {
    const sy = y + 60 + ((t * 420) % (h - 70));
    ctx.fillStyle = "rgba(232,51,61,0.25)"; ctx.fillRect(x, sy - 18, w, 36);
    ctx.fillStyle = RED; ctx.fillRect(x, sy, w, 4);
  }
  ctx.restore();
};
const RUST: [string, string][] = [
  ["fn ratchet_step(&mut self, pk) {", CYAN], ["  let dh = x25519(self.sk, pk);", "#dfe6ff"], ["  let (rk, ck) = kdf(self.rk, dh);", "#dfe6ff"],
  ["  self.chain = ck;", "#dfe6ff"], ["}", CYAN], ["fn pqxdh_init(bundle) {", CYAN], ["  let ss = kyber.encaps(bundle.pq);", YEL],
  ["  let sk = hkdf(dh1 || dh2 || ss);", "#dfe6ff"], ["  encrypt(msg, sk)", GRN], ["}", CYAN],
];
const ASM: [string, string][] = [
  ["ldr   x0, [sp, #16]", GRN], ["eor   w8, w9, w10", GRN], ["ror   w8, w8, #7", GRN], ["add   x1, x1, #32", GRN], ["bl    sha256_block", YEL],
  ["str   q0, [x2], #16", GRN], ["cmp   x3, #0", GRN], ["b.ne  .loop", RED], ["ldp   x29, x30, [sp]", GRN], ["ret", CYAN],
];
const LEAN: [string, string][] = [
  ["theorem forward_secrecy", YEL], ["  (s : Session) (h : compromised s t)", "#dfe6ff"], ["  : secret (msgs_before t) := by", "#dfe6ff"],
  ["  intro m hm", CYAN], ["  simp [ratchet, kdf_oneway]", CYAN], ["  exact chain_key_erased s t hm", CYAN], ["  -- goals accomplished", GRN],
  ["theorem post_compromise", YEL], ["  : secret (msgs_after (t+k)) := by", "#dfe6ff"], ["  apply heal_after_dh", CYAN], ["  omega", CYAN],
];

// contador que sube
const fmtN = (n: number) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// calendario pixel
const calendar = (ctx: Ctx, x: number, y: number, s: number, top: string, big: string, col: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -130, -140, 260, 280, "#f2f4fb", OUT, 7, 10);
  ctx.fillStyle = col; ctx.fillRect(-130, -140, 260, 70);
  ctx.fillStyle = OUT; ctx.fillRect(-80, -160, 20, 40); ctx.fillRect(60, -160, 20, 40);
  ctx.restore();
  ptxt(ctx, top, x, y - 105 * s, 28 * s, "#fff");
  ptxt(ctx, big, x, y + 25 * s, 92 * s, OUT === "#0b0d14" ? "#2b3358" : "#2b3358");
};

// hospital / torre eléctrica
const hospital = (ctx: Ctx, x: number, y: number, s: number, glow1: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -150, -300, 300, 300, "#dfe6ff", OUT, 7, 8);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = glow1 > 0.5 ? "#ffe08a" : "#5a6380"; ctx.fillRect(-120 + c * 64, -200 + r * 60, 40, 36); }
  ctx.fillStyle = RED; ctx.fillRect(-20, -290, 40, 100); ctx.fillRect(-50, -260, 100, 40);
  ctx.restore();
};
const pylon = (ctx: Ctx, x: number, y: number, s: number, t: number, on: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 18; ctx.lineCap = "square";
  const tw = () => { ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-20, -360); ctx.lineTo(20, -360); ctx.lineTo(90, 0); ctx.moveTo(-60, -150); ctx.lineTo(60, -150); ctx.moveTo(-40, -250); ctx.lineTo(40, -250); ctx.moveTo(-120, -300); ctx.lineTo(120, -300); ctx.moveTo(-58, -150); ctx.lineTo(40, -250); ctx.moveTo(58, -150); ctx.lineTo(-40, -250); ctx.stroke(); };
  tw(); ctx.strokeStyle = "#9aa3b8"; ctx.lineWidth = 8; tw();
  if (on > 0) { ctx.globalAlpha = on * (0.6 + 0.4 * Math.sin(t * 12)); ctx.fillStyle = YEL; ctx.fillRect(-130, -310, 20, 20); ctx.fillRect(110, -310, 20, 20); }
  ctx.restore();
};
// escudo con check
const shield = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const path = (k: number) => { ctx.beginPath(); ctx.moveTo(0, -110 * k); ctx.lineTo(95 * k, -70 * k); ctx.lineTo(85 * k, 30 * k); ctx.quadraticCurveTo(50 * k, 90 * k, 0, 115 * k); ctx.quadraticCurveTo(-50 * k, 90 * k, -85 * k, 30 * k); ctx.lineTo(-95 * k, -70 * k); ctx.closePath(); };
  path(1.1); ctx.fillStyle = OUT; ctx.fill(); path(1); ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.lineCap = "square"; ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(-8, 30); ctx.lineTo(42, -30); ctx.stroke();
  ctx.restore();
};
// mira de caza
const crosshair = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 1.5);
  ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = RED; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-4, -118, 8, 46); }
  ctx.restore();
};


const OAI_GREEN = "#10A37F";
const CITIES: [number, number][] = [[.09, .06], [.075, .095], [.12, .58], [.135, .36], [.47, .80], [.53, .82], [.47, .62], [.545, .48], [.61, .48], [.655, .32], [.615, .27], [.48, .14], [.68, .335], [.77, .31], [.67, .60], [.605, .73], [.73, .67], [.80, .58], [.815, .665], [.905, .29]];

// tarjeta blanca con logo real
const logoCard = (ctx: Ctx, k: ImgKey, x: number, y: number, s: number, size = 170, bg = "#f2f4fb") => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -size / 2, -size / 2, size, size, bg, OUT, 7, 9);
  ctx.restore();
  img(ctx, k, x, y, size * 0.62 * s, size * 0.62 * s);
};
// billete pixel
const bill = (ctx: Ctx, x: number, y: number, s: number, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -80, -40, 160, 80, "#5fbf6a", OUT, 5, 4);
  ctx.fillStyle = "#3d8f47"; ctx.fillRect(-66, -28, 132, 56);
  ctx.fillStyle = "#bfe8c4"; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
  ctx.font = `700 30px ${PIX}`; ctx.fillStyle = "#2a6a33"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("$", 0, 2);
  ctx.restore();
};
const moneyRain = (ctx: Ctx, t: number, t0: number, a: number, n = 14) => {
  if (a <= 0 || t < t0) return;
  const r = rng(5);
  for (let i = 0; i < n; i++) {
    const x = 60 + r() * 960, sp = 260 + r() * 260, ph = r() * 3;
    const y = -120 + ((t - t0 + ph) * sp) % 1700;
    bill(ctx, x, y, a * (0.55 + r() * 0.4), Math.sin(t * 2 + i) * 0.5);
  }
};
// tienda de barrio pixel
const shop = (ctx: Ctx, x: number, y: number, s: number, t: number, col: string, label: string, lit = 1) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -110, -200, 220, 200, "#2b2f4a", OUT, 6, 6);
  // toldo
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#f2f4fb" : col; ctx.fillRect(-120 + i * 40, -210, 40, 50); }
  ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.strokeRect(-120, -210, 240, 50);
  ctx.fillStyle = lit > 0.5 ? "#ffe08a" : "#3a4060"; ctx.fillRect(-90, -140, 90, 80);
  ctx.fillStyle = "#151a30"; ctx.fillRect(20, -140, 70, 140);
  ctx.fillStyle = OUT; ctx.fillRect(-90, -102, 90, 5); ctx.fillRect(-48, -140, 5, 80);
  ctx.restore();
  ptxt(ctx, label, x, y - 240 * s, 22 * s, "#fff");
};
// regalo pixel
const gift = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -90, -70, 180, 140, RED, OUT, 7, 6);
  box(ctx, -105, -105, 210, 45, "#ff5a63", OUT, 7, 0);
  ctx.fillStyle = YEL; ctx.fillRect(-14, -105, 28, 175);
  ctx.fillStyle = YEL; ctx.beginPath(); ctx.ellipse(-34, -118, 34, 18, -0.4, 0, Math.PI * 2); ctx.ellipse(34, -118, 34, 18, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
// anzuelo
const hook = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 10); ctx.scale(s, s);
  ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -900); ctx.lineTo(0, -60); ctx.stroke();
  ctx.lineCap = "round";
  ctx.strokeStyle = OUT; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 40); ctx.arc(-40, 40, 40, 0, Math.PI, false); ctx.lineTo(-80, 10); ctx.stroke();
  ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 40); ctx.arc(-40, 40, 40, 0, Math.PI, false); ctx.lineTo(-80, 10); ctx.stroke();
  ctx.fillStyle = "#cfd6ea"; ctx.beginPath(); ctx.moveTo(-80, -6); ctx.lineTo(-96, 22); ctx.lineTo(-66, 20); ctx.fill();
  ctx.restore();
};
// caja registradora
const register = (ctx: Ctx, x: number, y: number, s: number, t: number, open: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -150, -60, 300, 140, "#9aa3b8", OUT, 7, 8);
  box(ctx, -110, -190, 220, 120, "#2b3358", OUT, 7, 0);
  ctx.fillStyle = GRN; ctx.font = `700 46px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(open > 0.5 ? "PAGAR" : "0,00", 0, -128);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = OUT; ctx.fillRect(-120 + c * 62, -40 + r * 40, 50, 28); ctx.fillStyle = "#dfe6ff"; ctx.fillRect(-116 + c * 62, -36 + r * 40, 42, 20); }
  const dy = easeOut(clamp(open)) * 60;
  box(ctx, -160, 80 + dy - 30, 320, 50, "#7a8299", OUT, 6, 0);
  ctx.restore();
};
const browser = (ctx: Ctx, x: number, y: number, w: number, h: number, url: string, s: number, bad: number, t: number) => {
  if (!win(ctx, x, y, w, h, bad > 0.5 ? "!!" : "Navegador", s, { bg: bad > 0.5 ? "#2a0f14" : "#f2f4fb", bar: bad > 0.5 ? "#7a1a1f" : "#2b3358" })) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  box(ctx, x + 24, y + 66, w - 48, 64, "#fff", OUT, 5, 0);
  mono(ctx, url, x + 90, y + 98, 30, bad > 0.5 ? RED : "#2b3358");
  if (bad > 0.5) { ctx.fillStyle = RED; ctx.fillRect(x + 40, y + 84, 30, 30); }
  else { lock(ctx, x + 56, y + 104, 0.2, GRN); }
  ctx.restore();
  void t;
};
// popup de estafa
const scamPop = (ctx: Ctx, x: number, y: number, s: number, t: number, line1: string, line2: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 5) * 0.01);
  box(ctx, -400, -95, 800, 190, "#fff", OUT, 6, 10);
  ctx.fillStyle = YEL; ctx.fillRect(-380, -75, 90, 90); ctx.fillStyle = OUT; ctx.font = `700 70px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", -335, -28);
  ctx.textAlign = "left";
  ctx.font = `800 36px ${SANS}`; ctx.fillStyle = "#1a1f38"; ctx.fillText(line1, -270, -40);
  ctx.font = `700 30px ${SANS}`; ctx.fillStyle = "#5a6380"; ctx.fillText(line2, -270, 10);
  box(ctx, -270, 40, 260, 44, GRN, OUT, 4, 0); ctx.font = `800 24px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText("RECLAMAR", -140, 63);
  ctx.restore();
};

const usMap = (ctx: Ctx, cx: number, cy: number, w: number, s: number, t: number, pins: number, t0: number) => {
  const im = IMGS.map;
  if (!im || s <= 0) return;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  CITIES.forEach(([fx, fy], i) => {
    const k = i / CITIES.length;
    if (k >= pins) return;
    const ps = pop(t, t0 + i * 0.05, 0.3) * s;
    if (ps <= 0) return;
    const px = cx + (fx - 0.5) * w * s, py = cy + (fy - 0.5) * h * s;
    ctx.save(); ctx.globalAlpha = 0.35 * (0.5 + 0.5 * Math.sin(t * 6 + i)); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(px, py, 26 * ps, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(px, py); ctx.scale(ps, ps);
    ctx.fillStyle = OUT; ctx.fillRect(-11, -11, 22, 22); ctx.fillStyle = YEL; ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  });
};
// ======================= CLAUDE INSTALAR COMO APP =======================
const T = () => ({
  ayer: A("ayer"), instalar: A("instalar"), describes: A("describes"), construye: A("construye"), pulsas: A("pulsas"), boton1: A("botón", 1),
  ya: A("ya", 1), mac: A("mac"), windows: A("windows"), con: A("con", 1), icono: A("icono"), ventana: A("ventana"), notif: A("notificaciones"),
  sin: A("sin"), hasta1: A("hasta", 1), gratis: A("gratis"),
  b3: A("pero") - 0.08, bestia: A("bestia"), hasta2: A("hasta", 2), dos: A("dos"), opciones: A("opciones"), buscar: A("buscar"), pareciera: A("pareciera"), pagar: A("pagar"), alguien: A("alguien"),
  b4: A("ahora", 2) - 0.08, corregir: A("corregir"), tienda: A("tienda"), control: A("control"), tu: A("tú", 2) - 0.06, tuya: A("tuya"), gana: A("gana"),
  gusta: A("no", 2) - 0.06, claude2: A("claude", 2), actualiza: A("actualiza"), sola: A("sola"),
  b5: A("por", 1) - 0.08, gente: A("gente"), propias: A("propias"), pregunta: A("la", 6) - 0.06, descargo: A("descargo"), es2: A("es", 5) - 0.04, hago: A("hago"),
  ojo0: A("eso", 2) - 0.06, ojo: A("ojo"), acceso: A("acceso"), archivos: A("archivos"), problemas: A("problemas"),
  web0: A("te", 5) - 0.06, webw: A("web"), cta: A("tu", 3) - 0.05, sigueme: A("sígueme"), nia: A("noticiasde.ia"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SKO: Record<string, [string, string, string]> = {
  gancho: ["#07140c", "#0f3a24", "#47d16a"],
  build: ["#071425", "#123a5e", "#2f8fb0"],
  giro: ["#1d0606", "#4a0f14", "#c8342e"],
  gente: ["#120f2e", "#2a2a66", "#7a5ac8"],
  futuro: ["#0c0a1d", "#1c1450", "#3a76f0"],
  riesgo: ["#1d0606", "#3d0a1a", "#e8333d"],
  web: ["#120f2e", "#2a2a66", "#d97757"],
};
const CL = "#D97757"; // naranja Claude
const PURP = "#7a5ac8";

// ---------- piezas propias ----------
const inS = (ctx: Ctx, x: number, y: number, s: number, fn: () => void, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore();
};
// contenido dentro de una ventana (mismo escalado que win)
const winIn = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, s: number, fn: () => void, o: { bg?: string; bar?: string } = {}) => {
  if (!win(ctx, x, y, w, h, title, s, o)) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2)); fn(); ctx.restore();
};
const GLYPHS: [string, string, string][] = [
  ["#47d16a", "$", "GASTOS"], ["#5ec8ff", "A+", "NOTAS"], ["#FFD23F", "#", "PEDIDOS"], ["#e8333d", "<3", "GYM"], ["#7a5ac8", "Zz", "SUENO"],
  ["#D97757", ">_", "TERM"], ["#3A76F0", "~", "RIEGO"], ["#ff8fc8", "!", "AVISOS"], ["#f2f4fb", "?", "QUIZ"],
];
const appIcon = (ctx: Ctx, x: number, y: number, s: number, i: number, label = true) =>
  inS(ctx, x, y, s, () => {
    const [col, g, name] = GLYPHS[i % GLYPHS.length];
    box(ctx, -62, -62, 124, 124, col, OUT, 7, 8);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(-62, -62, 124, 18);
    ptxt(ctx, g, 0, 4, 54, OUT);
    if (label) ptxt(ctx, name, 0, 102, 24, "#fff");
  });
const cursor = (ctx: Ctx, x: number, y: number, s: number, down = 0) =>
  inS(ctx, x, y, s * (1 - 0.15 * down), () => {
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(54, 40); ctx.lineTo(24, 46); ctx.lineTo(40, 80); ctx.lineTo(26, 86); ctx.lineTo(10, 52); ctx.lineTo(-8, 72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(42, 36); ctx.lineTo(18, 40); ctx.lineTo(32, 72); ctx.lineTo(28, 74); ctx.lineTo(13, 42); ctx.lineTo(0, 56); ctx.closePath(); ctx.fill();
  });
const ring = (ctx: Ctx, x: number, y: number, t: number, t0: number, col = YEL) => {
  const k = clamp((t - t0) / 0.4);
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 20 + 90 * k, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
};
const bigButton = (ctx: Ctx, x: number, y: number, s: number, label: string, pressed: number, col = CL) =>
  inS(ctx, x, y, s, () => {
    const d = 18 * pressed;
    ctx.fillStyle = OUT; ctx.fillRect(-300, -86, 600, 196);
    ctx.fillStyle = "#8a4430"; ctx.fillRect(-292, -60, 584, 162);
    box(ctx, -292, -78 + d, 584, 150, col, OUT, 0, 0);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(-292, -78 + d, 584, 20);
    ptxt(ctx, label, 0, -2 + d, 62, "#fff");
  });
const notif = (ctx: Ctx, x: number, y: number, s: number, title: string, body: string, col = CL) =>
  inS(ctx, x, y, s, () => {
    box(ctx, -330, -70, 660, 140, "#f2f4fb", OUT, 6, 10);
    box(ctx, -306, -46, 92, 92, col, OUT, 4, 0);
    ptxt(ctx, "$", -260, 2, 44, OUT);
    ctx.save(); ctx.font = `800 30px ${SANS}`; ctx.fillStyle = OUT; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(title, -190, -20);
    ctx.font = `700 26px ${SANS}`; ctx.fillStyle = "#4a5170"; ctx.fillText(body, -190, 22); ctx.restore();
  });
const row = (ctx: Ctx, x: number, y: number, w: number, a: string, b: string, colB: string, k = 1) => {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(k);
  ctx.fillStyle = "#dde3f5"; ctx.fillRect(x, y - 30, w, 60);
  ctx.font = `800 30px ${SANS}`; ctx.fillStyle = OUT; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(a, x + 20, y);
  ctx.font = `700 30px ${PIX}`; ctx.fillStyle = colB; ctx.textAlign = "right"; ctx.fillText(b, x + w - 20, y);
  ctx.restore();
};
const bubble = (ctx: Ctx, x: number, y: number, w: number, s: number, fn: () => void, col = "#2b3358") =>
  inS(ctx, x, y, s, () => { box(ctx, -w / 2, -48, w, 96, col, OUT, 5, 6); ctx.fillStyle = col; ctx.fillRect(w / 2 - 70, 40, 34, 26); fn(); });
const warnTri = (ctx: Ctx, x: number, y: number, s: number) =>
  inS(ctx, x, y, s, () => {
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(170, 130); ctx.lineTo(-170, 130); ctx.closePath(); ctx.fill();
    ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(0, -116); ctx.lineTo(136, 110); ctx.lineTo(-136, 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = OUT; ctx.fillRect(-14, -54, 28, 104); ctx.fillRect(-14, 68, 28, 28);
  });
const folder = (ctx: Ctx, x: number, y: number, s: number, name: string, red = 0) =>
  inS(ctx, x, y, s, () => {
    const c = red > 0.5 ? RED : "#5ec8ff";
    box(ctx, -80, -50, 70, 24, c, OUT, 5, 0);
    box(ctx, -80, -30, 160, 110, c, OUT, 5, 6);
    ptxt(ctx, name, 0, 110, 22, "#fff");
  });
// edificio de Gotham con ventanas que se encienden (cada ventana = una app)
const tower = (ctx: Ctx, x: number, w: number, h: number, lit: number, seed: number, t: number) => {
  const y = GROUND - h;
  ctx.fillStyle = "#0b0f22"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 6, w + 12, 6);
  const r = rng(seed);
  const cols = Math.floor((w - 20) / 44), rows = Math.floor((h - 30) / 56);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const on = r() < lit;
    const ci = Math.floor(r() * GLYPHS.length);
    const fl = 0.75 + 0.25 * Math.sin(t * 3 + i + j * 2);
    ctx.fillStyle = on ? GLYPHS[ci][0] : "#1a2040";
    ctx.globalAlpha = on ? fl : 1;
    ctx.fillRect(x + 16 + i * 44, y + 24 + j * 56, 28, 34);
    ctx.globalAlpha = 1;
  }
};
const followPhone = (ctx: Ctx, x: number, y: number, s: number, t: number, press: number) =>
  inS(ctx, x, y, s, () => {
    box(ctx, -230, -400, 460, 800, "#111522", OUT, 10, 14);
    ctx.fillStyle = "#000"; ctx.fillRect(-60, -388, 120, 22);
    ctx.fillStyle = "#1b2033"; ctx.fillRect(-206, -350, 412, 720);
    // avatar
    ctx.fillStyle = CL; ctx.beginPath(); ctx.arc(-120, -230, 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5ec8ff"; ctx.beginPath(); ctx.arc(-120, -230, 52, 0, Math.PI * 2); ctx.fill();
    ptxt(ctx, "IA", -120, -226, 40, OUT);
    ctx.save(); ctx.font = `800 30px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("noticiasde.ia", -30, -255); ctx.font = `700 22px ${SANS}`; ctx.fillStyle = "#aab3d6"; ctx.fillText("Noticias de IA cada día", -30, -212); ctx.restore();
    const followed = press > 0.5;
    const by = 0 + (press > 0 && press < 1 ? 6 : 0);
    box(ctx, -186, -110 + by, 372, 90, followed ? "#2b3358" : "#3A76F0", OUT, 0, 0);
    ctx.save(); ctx.font = `800 38px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(followed ? "Siguiendo" : "Seguir", 0, -64 + by); ctx.restore();
    for (let i = 0; i < 6; i++) { const cx = -138 + (i % 3) * 138, cy = 70 + Math.floor(i / 3) * 170; ctx.fillStyle = GLYPHS[i][0]; ctx.globalAlpha = 0.85; ctx.fillRect(cx - 64, cy - 78, 128, 156); ctx.globalAlpha = 1; ptxt(ctx, GLYPHS[i][1], cx, cy, 40, OUT); }
  });

// ======================= DRAW =======================
const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.describes - 0.1 ? "gancho" : t < tt.b3 ? "build" : t < tt.b4 ? "giro" : t < tt.b5 ? "gente" : t < tt.ojo0 ? "futuro" : t < tt.web0 ? "riesgo" : "web";
  const C = {
    s1b: tt.ayer - 0.15, s1c: tt.instalar - 0.15,
    s2a: tt.describes - 0.1, s2b: tt.construye - 0.25, s2c: tt.pulsas - 0.1, s2d: tt.ya - 0.1, s2e: tt.con - 0.1, s2f: tt.sin - 0.1, s2g: tt.hasta1 - 0.1,
    s3a: tt.b3, s3b: tt.hasta2 - 0.1, s3c: tt.buscar - 0.1, s3d: tt.pagar - 0.3,
    s4a: tt.b4, s4b: tt.tienda - 0.2, s4c: tt.tu, s4d: tt.gusta, s4e: tt.claude2 - 0.15,
    s5a: tt.b5, s5b: tt.pregunta, s5c: tt.es2,
    s6a: tt.ojo0, s6b: tt.acceso - 0.15, s6c: tt.problemas - 0.3,
    s7: tt.web0, s8a: tt.cta, s8b: tt.sigueme - 0.1,
  };
  const order = Object.values(C).sort((a, b) => a - b);
  const nextOf = (c: number) => order.find((x) => x > c + 0.001) ?? END + 5;
  const on = (c: number) => t > c - 0.2 && t < nextOf(c) + 0.05;
  const S = (c: number, d = 0) => pop(t, c - 0.12 + d) * out(t, nextOf(c));
  const lastCut = Math.max(-9, ...order.filter((c) => c <= t && c > 0.5));
  ctx.save();
  const shs = [shake(t, tt.boton1, 10, 0.35), shake(t, tt.bestia, 16, 0.5), shake(t, tt.pagar, 12, 0.4), shake(t, tt.hago, 14, 0.5), shake(t, tt.ojo, 16, 0.5), shake(t, tt.problemas, 12, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SKO[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" || sc === "riesgo" ? RED : sc === "gancho" ? GRN : sc === "web" ? CL : CYAN, 0.55);
  drawGround(ctx, sc === "build" ? 1 : sc === "giro" || sc === "riesgo" ? 2 : sc === "gente" ? 3 : 0);
  rain(ctx, t, sc === "riesgo" || sc === "giro" ? 0.8 : 0.35);

  // ===== 1. GANCHO =====
  if (t < C.s1b + 0.05) {
    // fotograma 0: escritorio lleno de apps que no existen en ninguna tienda
    const a = out(t, C.s1b);
    pixelTitle(ctx, "CLAUDE CAMBIA", "LAS APPS", 200, (t < 0.05 ? 1 : pop(t, -0.3)) * a, "#ffffff", YEL);
    winIn(ctx, 110, 470, 860, 640, "Escritorio", a, () => {
      for (let i = 0; i < 9; i++) {
        const k = i < 4 ? 1 : pop(t, -0.6 + i * 0.22, 0.3);
        const gl = i >= 4 && t - (-0.6 + i * 0.22) < 0.25 ? (rng(frame + i)() - 0.5) * 14 : 0;
        appIcon(ctx, 260 + (i % 3) * 280 + gl, 600 + Math.floor(i / 3) * 190, k * 0.8, i);
      }
    }, { bg: "#141a3a" });
    logoCard(ctx, "claude", 540, 1230, pop(t, 0.6) * a, 170, "#1b1a17");
  }
  if (on(C.s1b)) {
    const s = S(C.s1b);
    pixelTitle(ctx, "AYER", "MISMO", 200, s, "#ffffff", GRN);
    calendar(ctx, 540, 760, s * 1.1, "NOV", "24", GRN);
    if (t > tt.instalar - 0.6) stamp(ctx, "NUEVO", 760, 1080, t, tt.instalar - 0.6, GRN, -0.14, 70);
  }
  if (on(C.s1c)) {
    const s = S(C.s1c);
    pixelTitle(ctx, "INSTALAR", "COMO APP", 200, s, "#ffffff", CL);
    winIn(ctx, 140, 480, 800, 560, "Claude · artefacto", s, () => {
      appIcon(ctx, 330, 700, 1.1, 0, false);
      mono(ctx, "Mis gastos", 260, 860, 30, "#dfe6ff");
      // menú contextual
      const mk = pop(t, tt.instalar - 0.05, 0.25);
      inS(ctx, 640, 760, mk, () => {
        box(ctx, -190, -150, 380, 300, "#f2f4fb", OUT, 5, 8);
        const items = ["Copiar", "Publicar", "Instalar como app"];
        items.forEach((it, i) => {
          const hi = i === 2 && t > tt.instalar + 0.2;
          if (hi) { ctx.fillStyle = CL; ctx.fillRect(-180, -120 + i * 92, 360, 70); }
          ctx.save(); ctx.font = `800 28px ${SANS}`; ctx.fillStyle = hi ? "#fff" : OUT; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(it, -160, -85 + i * 92); ctx.restore();
        });
      });
    }, { bg: "#141a3a", bar: CL });
    const cx = lerp(820, 620, easeInOut(clamp((t - tt.instalar) / 0.4)));
    cursor(ctx, cx, lerp(1000, 950, easeInOut(clamp((t - tt.instalar) / 0.4))), s, t > tt.instalar + 0.55 && t < tt.instalar + 0.7 ? 1 : 0);
    ring(ctx, cx, 950, t, tt.instalar + 0.55, CL);
  }

  // ===== 2. RETRASO #1: cómo funciona =====
  if (on(C.s2a)) {
    const s = S(C.s2a);
    pixelTitle(ctx, "LE", "DESCRIBES", 200, s, "#ffffff", CL);
    winIn(ctx, 110, 470, 860, 600, "Claude", s, () => {
      bubble(ctx, 600, 620, 640, pop(t, C.s2a + 0.05, 0.3), () => { typed(ctx, "Hazme una app para", -290, -12, 30, "#fff", t, C.s2a + 0.2, 40); typed(ctx, "controlar mis gastos", -290, 26, 30, "#fff", t, C.s2a + 0.7, 40); }, "#3A76F0");
      logoCard(ctx, "claude", 230, 860, pop(t, C.s2a + 0.6) , 110, "#1b1a17");
      if (t > C.s2a + 0.8) { for (let i = 0; i < 3; i++) { ctx.fillStyle = "#dfe6ff"; ctx.globalAlpha = 0.4 + 0.6 * (Math.floor(t * 6 + i) % 3 === 0 ? 1 : 0); ctx.fillRect(330 + i * 40, 850, 22, 22); ctx.globalAlpha = 1; } }
    }, { bg: "#141a3a", bar: CL });
  }
  if (on(C.s2b)) {
    const s = S(C.s2b);
    pixelTitle(ctx, "TE LO", "CONSTRUYE", 200, s, "#ffffff", GRN);
    codeWin(ctx, 110, 470, 860, 600, "gastos.app", [["<App titulo='Gastos'>", GRN], ["  total = sumar(gastos)", "#dfe6ff"], ["  si total > 80%:", YEL], ["    avisar('Ojo!')", CL], ["  <Grafica mes />", CYAN], ["</App>", GRN]], s, t, C.s2b, { bar: CL, cps: 12, size: 32 });
  }
  if (on(C.s2c)) {
    const s = S(C.s2c);
    pixelTitle(ctx, "PULSAS", "UN BOTON", 200, s, "#ffffff", CL);
    const pr = t > tt.boton1 && t < tt.boton1 + 0.18 ? 1 : 0;
    bigButton(ctx, 540, 800, s, "INSTALAR", pr);
    cursor(ctx, lerp(820, 600, easeInOut(clamp((t - C.s2c) / 0.3))), lerp(1050, 830, easeInOut(clamp((t - C.s2c) / 0.3))), s, pr);
    ring(ctx, 600, 830, t, tt.boton1, YEL);
  }
  if (on(C.s2d)) {
    const s = S(C.s2d);
    pixelTitle(ctx, "UNA APP", "DE VERDAD", 200, s, "#ffffff", CYAN);
    photoCard(ctx, "demos", 540, 690, 940, s, -0.02);
    logoCard(ctx, "apple", 400, 1110, pop(t, tt.mac - 0.12) * out(t, nextOf(C.s2d)), 170, "#1b2033");
    logoCard(ctx, "windows", 680, 1110, pop(t, tt.windows - 0.12) * out(t, nextOf(C.s2d)), 170, "#1b2033");
  }
  if (on(C.s2e)) {
    const s = S(C.s2e);
    pixelTitle(ctx, "ICONO, VENTANA", "Y AVISOS", 200, s, "#ffffff", YEL);
    // dock
    inS(ctx, 540, 1120, s, () => {
      box(ctx, -340, -70, 680, 140, "rgba(30,36,70,0.9)", OUT, 6, 8);
      for (let i = 0; i < 4; i++) appIcon(ctx, -250 + i * 130, 0, 0.75, i + 4, false);
    });
    const drop = easeOut(clamp((t - tt.icono + 0.1) / 0.45));
    if (t > tt.icono - 0.1) appIcon(ctx, 540 + 270, lerp(560, 1120, drop), s * (1.3 - 0.55 * drop), 0, false);
    winIn(ctx, 170, 490, 560, 350, "Gastos", pop(t, tt.ventana - 0.1) * out(t, nextOf(C.s2e)), () => {
      bar(ctx, 210, 610, 480, 0.62, GRN, "Comida", "62%", 1);
      bar(ctx, 210, 710, 480, 0.84, RED, "Ocio", "84%", 1);
    }, { bg: "#141a3a", bar: GRN });
    notif(ctx, 540, lerp(400, 960, easeOut(clamp((t - tt.notif + 0.1) / 0.35))), t > tt.notif - 0.1 ? out(t, nextOf(C.s2e)) : 0, "Gastos", "Llevas el 84% del ocio", GRN);
  }
  if (on(C.s2f)) {
    const s = S(C.s2f);
    pixelTitle(ctx, "SIN", "CODIGO", 200, s, "#ffffff", GRN);
    ctx.save(); ctx.globalAlpha = 0.45; codeWin(ctx, 140, 480, 800, 520, "codigo.js", [["function x() {", "#dfe6ff"], ["  return ???", "#dfe6ff"]], s, t, 0, { cps: 99, size: 32 }); ctx.restore();
    crossMark(ctx, 540, 740, pop(t, tt.sin + 0.05) * 2.4 * out(t, nextOf(C.s2f)));
  }
  if (on(C.s2g)) {
    const s = S(C.s2g);
    pixelTitle(ctx, "HASTA EN EL", "PLAN GRATIS", 200, s, "#ffffff", GRN);
    ["FREE", "PRO", "MAX"].forEach((p, i) => {
      const k = pop(t, C.s2g + i * 0.1) * out(t, nextOf(C.s2g));
      inS(ctx, 270 + i * 270, 760, k * (i === 0 && t > tt.gratis ? 1.12 : 1), () => {
        box(ctx, -110, -150, 220, 300, i === 0 ? "#1f6b3a" : "#2b3358", OUT, 6, 8);
        ptxt(ctx, p, 0, -60, 46, "#fff");
        if (i === 0 && t > tt.gratis) checkMark(ctx, 0, 50, 1.1, GRN);
        else checkMark(ctx, 0, 50, 0.8, "#8a93b8");
      });
    });
    if (t > tt.gratis) stamp(ctx, "0 €", 540, 1080, t, tt.gratis, GRN, -0.1, 80);
  }

  // ===== 3. RE-GANCHO =====
  if (on(C.s3a)) {
    const s = S(C.s3a);
    pixelTitle(ctx, "LO BESTIA", "NO ES EL BOTON", 200, s, "#ffffff", RED);
    bigButton(ctx, 540, 800, s * 0.85, "INSTALAR", 0, "#6b6f86");
    crossMark(ctx, 540, 800, pop(t, tt.bestia - 0.05) * 2.2 * out(t, nextOf(C.s3a)));
    questionBlock(ctx, 540, 1130, pop(t, tt.bestia + 0.3) * 1.5 * out(t, nextOf(C.s3a)), t);
  }
  if (on(C.s3b)) {
    const s = S(C.s3b);
    pixelTitle(ctx, "HASTA AHORA", "DOS OPCIONES", 200, s, "#ffffff", YEL);
    if (t < tt.dos - 0.1) {
      winIn(ctx, 240, 520, 600, 440, "app.exe", s * out(t, tt.dos - 0.05), () => {
        ptxt(ctx, "NO EXISTE", 540, 700, 52, RED);
        mono(ctx, "Error 404: tu app", 330, 800, 30, "#dfe6ff");
      }, { bg: "#141a3a", bar: RED });
    } else {
      ["1", "2"].forEach((n, i) => {
        const k = pop(t, (i === 0 ? tt.dos : tt.opciones) - 0.1) * out(t, nextOf(C.s3b));
        inS(ctx, 330 + i * 420, 780, k, () => {
          box(ctx, -150, -200, 300, 400, i === 0 ? "#2f8fb0" : "#c8342e", OUT, 7, 10);
          ptxt(ctx, n, 0, -40, 150, "#fff");
          ptxt(ctx, i === 0 ? "BUSCAR" : "PAGAR", 0, 130, 40, "#fff");
        });
      });
    }
  }
  if (on(C.s3c)) {
    const s = S(C.s3c);
    pixelTitle(ctx, "BUSCAR UNA", "QUE SE PAREZCA", 200, s, "#ffffff", CYAN);
    winIn(ctx, 110, 470, 860, 640, "Tienda de apps", s, () => {
      box(ctx, 150, 530, 780, 70, "#fff", OUT, 4, 0);
      typed(ctx, "app para mi tienda", 180, 566, 30, OUT, t, C.s3c + 0.1, 30);
      ["Tienda Pro", "MegaShop 360", "Pedidos+"].forEach((n, i) => {
        const k = clamp((t - C.s3c - 0.35 - i * 0.18) / 0.15);
        row(ctx, 150, 670 + i * 120, 780, n, "CASI", YEL, k);
        if (t > tt.pareciera + i * 0.15) crossMark(ctx, 880, 670 + i * 120, 0.5);
      });
    }, { bg: "#141a3a", bar: "#2f8fb0" });
  }
  if (on(C.s3d)) {
    const s = S(C.s3d);
    pixelTitle(ctx, "O PAGAR", "A ALGUIEN", 200, s, "#ffffff", RED);
    inS(ctx, 540, 780, s, () => {
      box(ctx, -320, -300, 640, 600, "#f7f3e8", OUT, 7, 12);
      ptxt(ctx, "PRESUPUESTO", 0, -230, 44, OUT);
      ["Diseño", "Programación", "Mantenimiento"].forEach((n, i) => row(ctx, -280, -120 + i * 90, 560, n, "...", "#4a5170", clamp((t - C.s3d - 0.2 - i * 0.15) / 0.15)));
      ctx.fillStyle = OUT; ctx.fillRect(-280, 150, 560, 6);
      const v = lerp(0, 4800, easeOut(clamp((t - tt.alguien) / 0.6)));
      ptxt(ctx, "TOTAL " + fmtN(v) + " €", 0, 220, 50, RED);
    });
    for (let i = 0; i < 5; i++) bill(ctx, 380 + i * 80, 1180 - (i % 2) * 20, pop(t, tt.alguien + i * 0.08) * out(t, nextOf(C.s3d)), -0.2 + i * 0.1);
  }

  // ===== 4. RETRASO #2: cada uno su app =====
  if (on(C.s4a)) {
    const s = S(C.s4a);
    pixelTitle(ctx, "EL PROFE", "SE HACE SU APP", 200, s, "#ffffff", CYAN);
    winIn(ctx, 170, 470, 740, 640, "Notas 3ºB", s, () => {
      [["Lucía", "9.5", GRN], ["Mario", "7.0", YEL], ["Aya", "8.2", GRN], ["Iker", "4.5", RED], ["Sara", "6.8", YEL]].forEach(([n, g, c], i) => {
        const k = clamp((t - C.s4a - 0.2 - i * 0.12) / 0.15);
        const gv = t > tt.corregir + i * 0.12 ? g : "--";
        row(ctx, 210, 560 + i * 100, 660, n, gv, c, k);
      });
    }, { bg: "#141a3a", bar: "#2f8fb0" });
    inS(ctx, 540, 1160, pop(t, tt.corregir) * out(t, nextOf(C.s4a)), () => chip(ctx, "CORRIGE EXAMENES", 0, 0, 1, CYAN, OUT, 34));
  }
  if (on(C.s4b)) {
    const s = S(C.s4b);
    pixelTitle(ctx, "LA TIENDA", "DEL BARRIO", 200, s, "#ffffff", YEL);
    shop(ctx, 540, 720, s * 0.95, t, YEL, "TIENDA", 1);
    winIn(ctx, 200, 850, 680, 300, "Pedidos", pop(t, tt.control - 0.15) * out(t, nextOf(C.s4b)), () => {
      row(ctx, 230, 940, 620, "#041 Pan x6", "LISTO", GRN, 1);
      row(ctx, 230, 1020, 620, "#042 Fruta", t > tt.control + 0.6 ? "LISTO" : "...", t > tt.control + 0.6 ? GRN : YEL, 1);
      row(ctx, 230, 1100, 620, "#043 Leche", "3 DIAS", RED, clamp((t - tt.control - 0.3) / 0.2));
    }, { bg: "#141a3a", bar: "#b07a12" });
  }
  if (on(C.s4c)) {
    const s = S(C.s4c);
    pixelTitle(ctx, "Y TU,", "LA TUYA", 200, s, "#ffffff", YEL);
    const apps: [number, string, number, number][] = [[6, "Riego plantas", 300, 620], [3, "Mi gym", 760, 560], [4, "Sueño", 330, 1000], [8, "Quiz amigos", 750, 960]];
    apps.forEach(([gi, n, x, y], i) => {
      const k = pop(t, C.s4c + i * 0.35, 0.3) * out(t, nextOf(C.s4c));
      inS(ctx, x, y, k, () => { box(ctx, -170, -150, 340, 300, "#141a3a", OUT, 6, 8); ctx.fillStyle = GLYPHS[gi][0]; ctx.fillRect(-170, -150, 340, 40); appIcon(ctx, 0, -10, 0.9, gi, false); ptxt(ctx, n.toUpperCase(), 0, 110, 24, "#fff"); }, (i % 2 ? 0.04 : -0.04));
    });
  }
  if (on(C.s4d)) {
    const s = S(C.s4d);
    pixelTitle(ctx, "¿NO TE", "GUSTA ALGO?", 200, s, "#ffffff", CL);
    winIn(ctx, 140, 470, 800, 640, "Claude", s, () => {
      bubble(ctx, 560, 600, 700, pop(t, C.s4d + 0.1, 0.3), () => { typed(ctx, "Ponla en modo oscuro", -320, -12, 30, "#fff", t, C.s4d + 0.25, 36); typed(ctx, "y con gráfica semanal", -320, 26, 30, "#fff", t, C.s4d + 0.85, 36); }, "#3A76F0");
      logoCard(ctx, "claude", 260, 830, pop(t, tt.claude2 - 0.3), 110, "#1b1a17");
    }, { bg: "#141a3a", bar: CL });
  }
  if (on(C.s4e)) {
    const s = S(C.s4e);
    pixelTitle(ctx, "SE ACTUALIZA", "SOLA", 200, s, "#ffffff", GRN);
    const upd = clamp((t - tt.actualiza + 0.1) / 0.5);
    const done = t > tt.sola;
    winIn(ctx, 170, 470, 740, 560, done ? "Gastos v2" : "Gastos", s, () => {
      if (!done) { bar(ctx, 220, 620, 640, 0.62, GRN, "Comida", "62%", 1); bar(ctx, 220, 740, 640, 0.84, RED, "Ocio", "84%", 1); }
      else { [0.4, 0.7, 0.5, 0.9, 0.6, 0.3, 0.8].forEach((v, i) => { ctx.fillStyle = i === 3 ? CL : CYAN; const hh = 280 * v * easeOut(clamp((t - tt.sola - i * 0.04) / 0.3)); ctx.fillRect(240 + i * 88, 900 - hh, 60, hh); }); }
    }, { bg: done ? "#07080f" : "#2b3358", bar: done ? GRN : "#2b3358" });
    if (t > tt.actualiza - 0.1 && !done) bar(ctx, 220, 1120, 640, upd, YEL, "ACTUALIZANDO", Math.round(upd * 100) + "%", 1);
    if (done) chip(ctx, "ACTUALIZADA", 540, 1130, pop(t, tt.sola) * out(t, nextOf(C.s4e)), GRN, OUT, 38);
  }

  // ===== 5. RESPUESTA =====
  if (on(C.s5a)) {
    const s = S(C.s5a);
    pixelTitle(ctx, "CADA VEZ MAS", "GENTE CON SU APP", 200, s, "#ffffff", YEL);
    const lit = clamp((t - C.s5a) / (tt.propias + 0.4 - C.s5a)) * 0.85 + 0.05;
    ctx.save(); ctx.globalAlpha = s;
    tower(ctx, 150, 220, 760, lit, 3, t); tower(ctx, 420, 260, 900, lit, 7, t); tower(ctx, 730, 200, 680, lit, 11, t);
    ctx.restore();
  }
  if (on(C.s5b)) {
    const s = S(C.s5b);
    pixelTitle(ctx, "LA PREGUNTA", "YA NO ES", 200, s, "#ffffff", YEL);
    inS(ctx, 540, 760, s, () => {
      box(ctx, -390, -150, 780, 300, "#141a3a", OUT, 6, 10);
      ctx.save(); ctx.font = `900 54px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("¿Qué app", 0, -45); ctx.fillText("me descargo?", 0, 35); ctx.restore();
      const k = clamp((t - tt.descargo - 0.25) / 0.25);
      if (k > 0) { ctx.fillStyle = RED; ctx.fillRect(-340, -8, 680 * k, 18); }
    });
    if (t > tt.descargo - 0.2) bigButton(ctx, 540, 1080, pop(t, tt.descargo - 0.2) * out(t, nextOf(C.s5b)) * 0.7, "DESCARGAR", 0, "#3A76F0");
  }
  if (on(C.s5c)) {
    const s = S(C.s5c);
    inS(ctx, 540, 700, s, () => { box(ctx, -420, -200, 840, 400, CL, OUT, 8, 12); ctx.save(); ctx.font = `900 80px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Es ¿qué app", 0, -60); ctx.fillText("me hago?", 0, 60); ctx.restore(); });
    for (let i = 0; i < 6; i++) appIcon(ctx, 540 + Math.cos(i * 1.05 + t * 1.5) * 360, 1060 + Math.sin(i * 1.05 + t * 1.5) * 70, pop(t, tt.hago - 0.1 + i * 0.05) * 0.55 * out(t, nextOf(C.s5c)), i, false);
  }

  // ===== OJO: acceso total =====
  if (on(C.s6a)) {
    const s = S(C.s6a);
    pixelTitle(ctx, "ESO SI,", "OJO", 200, s, "#ffffff", RED);
    warnTri(ctx, 540, 760, pop(t, tt.ojo - 0.15) * 1.3 * out(t, nextOf(C.s6a)));
  }
  if (on(C.s6b)) {
    const s = S(C.s6b);
    pixelTitle(ctx, "ACCESO TOTAL", "A TUS ARCHIVOS", 200, s, "#ffffff", RED);
    winIn(ctx, 130, 470, 820, 560, "Permiso", s, () => {
      ptxt(ctx, "ACCESO TOTAL", 540, 580, 52, RED);
      ["Ejecutar programas", "Leer y cambiar archivos", "Borrarlos sin preguntar"].forEach((n, i) => {
        const k = clamp((t - C.s6b - 0.15 - i * 0.2) / 0.15);
        ctx.save(); ctx.globalAlpha = k; ctx.font = `800 32px ${SANS}`; ctx.fillStyle = i === 2 ? RED : OUT; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("• " + n, 200, 680 + i * 70); ctx.restore();
      });
      box(ctx, 200, 910, 300, 76, "#dde3f5", OUT, 4, 0); box(ctx, 580, 910, 300, 76, RED, OUT, 4, 0);
      ptxt(ctx, "NO", 350, 950, 32, OUT); ptxt(ctx, "PERMITIR", 730, 950, 32, "#fff");
    }, { bg: "#f2f4fb", bar: RED });
    if (t > tt.archivos) bug(ctx, 800, 1130, pop(t, tt.archivos) * 1.3 * out(t, nextOf(C.s6b)), t, RED);
  }
  if (on(C.s6c)) {
    const s = S(C.s6c);
    pixelTitle(ctx, "Y VARIOS", "PROBLEMAS", 200, s, "#ffffff", RED);
    ["Fotos", "Trabajo", "Facturas"].forEach((n, i) => {
      const red = t > tt.problemas + i * 0.2 ? 1 : 0;
      const dy = red ? Math.sin(t * 30 + i) * 4 : 0;
      folder(ctx, 270 + i * 270, 760 + dy, pop(t, C.s6c + i * 0.1) * 1.4 * out(t, nextOf(C.s6c)), n.toUpperCase(), red);
      if (red) crossMark(ctx, 270 + i * 270, 790, 0.7 * out(t, nextOf(C.s6c)));
    });
    bug(ctx, 540, 1100, pop(t, C.s6c + 0.2) * 1.2 * out(t, nextOf(C.s6c)), t, RED);
  }

  // ===== WEB: la captura justo en "te lo cuento todo en mi web" =====
  if (on(C.s7)) {
    const s = S(C.s7, 0.08);
    pixelTitle(ctx, "TE LO CUENTO", "EN MI WEB", 200, s, "#ffffff", CL);
    const scroll = easeInOut(clamp((t - C.s7) / 1.3)) * 10;
    photoCard(ctx, "web", 540, 790 - scroll, 960, s, -0.015);
    chip(ctx, "noticiasdeia.netlify.app", 540, 1150, pop(t, tt.webw - 0.2) * out(t, nextOf(C.s7)), CL, "#fff", 30);
  }

  // ===== CTA =====
  if (on(C.s8a)) {
    const s = S(C.s8a);
    pixelTitle(ctx, "¿TU QUE APP", "TE HARIAS?", 200, s, "#ffffff", YEL);
    bubble(ctx, 540, 720, 700, s, () => { ctx.save(); ctx.font = `800 40px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Cuéntamelo en comentarios", 0, 2); ctx.restore(); }, "#3A76F0");
    for (let i = 0; i < 5; i++) appIcon(ctx, 260 + i * 140, 980, pop(t, C.s8a + 0.15 + i * 0.08) * 0.75 * out(t, nextOf(C.s8a)), i + 2, false);
  }
  if (t > C.s8b - 0.2) {
    const s = pop(t, C.s8b - 0.12);
    pixelTitle(ctx, "SIGUEME EN", "NOTICIASDE.IA", 200, s, "#ffffff", YEL);
    const pt = tt.nia + 0.35;
    followPhone(ctx, 540, 830, s * 0.95, t, t > pt ? 1 : 0);
    if (t > pt - 0.5) { const k = easeInOut(clamp((t - pt + 0.5) / 0.45)); cursor(ctx, lerp(820, 560, k), lerp(1150, 800, k), s, t > pt && t < pt + 0.15 ? 1 : 0); }
    ring(ctx, 540, 770, t, pt, YEL);
  }

  // ===== mascota (entra con el gancho ya en pantalla) =====
  const m0 = tt.describes;
  if (t >= m0 - 0.3) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.5));
    const blocks = [tt.b3, tt.b4, tt.b5, tt.ojo0, tt.web0, tt.cta];
    const k = blocks.filter((b) => t >= b).length;
    const isLeft = (q: number) => q % 2 === 1;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const xT = (l: boolean) => (l ? 95 : 985);
    const xNow = k === 0 ? lerp(1200, 985, inP) : lerp(xT(isLeft(k - 1)), xT(isLeft(k)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (t >= tt.cta) g = GEST.cheer(t);
    else if (t > tt.b3 && t < tt.hasta2) g = GEST.shrug(t);
    else if (t > tt.es2 && t < tt.ojo0) g = GEST.cheer(t);
    else if ([tt.boton1, tt.mac, tt.gratis, tt.pagar, tt.corregir, tt.actualiza, tt.ojo, tt.webw].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow, y: GROUND + 8, s: 0.2, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.9 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.22 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadCaImgs = () =>
  Promise.all(
    (Object.keys(IMG_FILES) as ImgKey[]).map(
      (k) =>
        new Promise<void>((res) => {
          const im = new Image();
          im.onload = () => { IMGS[k] = im; res(); };
          im.onerror = () => { console.warn("no carga", k); res(); };
          im.src = staticFile(IMG_FILES[k]);
        }),
    ),
  );
export { IMGS as CA_IMGS, img as caImg, photoCard as caPhoto, logoCard, appIcon, GLYPHS };

export const ClaudeAppsReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadCaImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, T(), frame);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/claude-apps.wav")} /> : null}
    </AbsoluteFill>
  );
};
