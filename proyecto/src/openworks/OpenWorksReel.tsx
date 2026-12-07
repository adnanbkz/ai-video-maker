// Reel "OpenAI te paga hasta 8.000 $ al mes" (OpenWorks, 2026-11-24), Gotham hacker 2D pixel. Base: src/signal/SignalReel.tsx.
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
import WORDS from "./ow_words.json";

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
  openai: "logos/ow/openai.svg", anthropic: "logos/ow/anthropic.svg", hero: "logos/ow/rundown.png", chef: "logos/ow/forklog.png", map: "logos/ow/usmap.png",
  signal: "logos/sig/signal.svg",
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
const KEYS = new Set(["openai", "8000", "dolares", "ia", "openworks", "20", "ciudades", "4", "dias", "taller", "ojo", "dinero", "guerra", "anthropic", "adelantado", "3", "meses", "chatgpt", "business", "engancha", "pagar", "real", "portfolio", "estados", "unidos", "cuidado", "estafadores", "oficial", "apuntarias", "noticiasdeia"]);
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


// ======================= OPENWORKS =======================
const T = () => ({
  paga: A("paga"), n8k: A("8.000", 1), saber: A("saber"), llama: A("llama"), openworks: A("openworks"), salir: A("salir"),
  buscan: A("buscan"), expertos: A("expertos"), n20: A("20"), ciudades: A("ciudades"),
  mision: A("misión"), n4: A("4"), negocios: A("negocios"), barrio: A("barrio"), mas: A("más"), taller: A("taller"), yya: A("ya", 1),
  b2: A("pero") - 0.1, porque1: A("por", 2), regala1: A("regala", 1), dinero: A("dinero"),
  porque2: A("porque"), guerra: A("guerra"), empresas: A("empresas"), anthropic: A("anthropic"), adelantado: A("adelantado"),
  asi: A("así"), cambia: A("cambia"), juego: A("juego"), negocio: A("negocio"), n3: A("3"), meses: A("meses"), chatgpt: A("chatgpt"),
  lo: A("lo", 1), engancha: A("engancha"), despues: A("después"), pagar: A("pagar"),
  b3: A("que", 3) - 0.1, problema: A("problema"), resuelto: A("resuelto"), portfolio: A("portfolio"),
  momento: A("de", 7) - 0.05, estados: A("estados"),
  cuidado: A("y", 6) - 0.05, estafadores: A("estafadores"), huelen: A("huelen"), n8k2: A("8.000", 2),
  ofertas: A("ofertas"), web: A("web"), oficial: A("oficial"),
  cta: A("te", 3), sigueme: A("sígueme"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SKO: Record<string, [string, string, string]> = {
  gancho: ["#07140c", "#0f3a24", "#47d16a"],
  mapa: ["#071425", "#123a5e", "#2f8fb0"],
  giro: ["#1d0606", "#4a0f14", "#c8342e"],
  jugada: ["#120f2e", "#2a2a66", "#7a5ac8"],
  pide: ["#0c0a1d", "#1c1450", "#3a76f0"],
  estafa: ["#1d0606", "#3d0a1a", "#e8333d"],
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
// formulario de solicitud
const formWin = (ctx: Ctx, t: number, tt: TT, s: number) => {
  if (!win(ctx, 110, 470, 860, 640, "openworks / solicitud", s, { bg: "#f2f4fb", bar: OAI_GREEN })) return;
  ctx.save(); ctx.translate(540, 790); ctx.scale(s, s); ctx.translate(-540, -790);
  img(ctx, "openai", 190, 580, 70, 70);
  ptxt(ctx, "PARTNER", 400, 580, 40, "#2b3358", 1, "left");
  const rows: [string, number][] = [["CURRICULUM", tt.problema - 0.4], ["PROBLEMA REAL", tt.resuelto], ["RESUELTO CON IA", tt.resuelto + 0.25], ["PORTFOLIO", tt.portfolio]];
  rows.forEach(([lb, tc], i) => {
    const y = 700 + i * 100;
    ctx.fillStyle = OUT; ctx.fillRect(170, y - 34, 68, 68); ctx.fillStyle = "#fff"; ctx.fillRect(176, y - 28, 56, 56);
    ptxt(ctx, lb, 270, y, 36, "#2b3358", 1, "left");
    if (t > tc) checkMark(ctx, 204, y, pop(t, tc) * 0.62, GRN);
  });
  ctx.restore();
};
// navegador con URL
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

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.buscan ? "gancho" : t < tt.b2 ? "mapa" : t < tt.asi ? "giro" : t < tt.b3 ? "jugada" : t < tt.cuidado ? "pide" : "estafa";
  const cuts = [tt.saber - 0.1, tt.llama - 0.1, tt.buscan - 0.1, tt.mision - 0.1, tt.mas - 0.1, tt.b2, tt.porque2 - 0.1, tt.asi - 0.1, tt.negocio - 0.1, tt.lo - 0.1, tt.despues - 0.1, tt.b3, tt.momento, tt.cuidado, tt.ofertas - 0.1, tt.cta - 0.1];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, tt.n8k, 14, 0.5), shake(t, tt.n20, 10, 0.4), shake(t, tt.yya, 12, 0.4), shake(t, tt.b2 + 0.1, 16, 0.5), shake(t, tt.adelantado, 14, 0.5), shake(t, tt.engancha, 12, 0.4), shake(t, tt.pagar, 14, 0.5), shake(t, tt.estafadores, 16, 0.5), shake(t, tt.n8k2, 10, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SKO[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" || sc === "estafa" ? RED : sc === "gancho" ? GRN : CYAN, 0.55);
  drawGround(ctx, sc === "mapa" ? 1 : sc === "giro" || sc === "estafa" ? 2 : sc === "jugada" ? 3 : 0);
  rain(ctx, t, sc === "estafa" || sc === "giro" ? 0.8 : 0.35);

  // ===== 1. GANCHO =====
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    const pA = out(t, tt.saber - 0.1), pB = out(t, tt.llama - 0.1), pC = out(t, tt.buscan - 0.1), pD = out(t, tt.mas - 0.1);
    if (t < tt.saber) {
      // fotograma 0: terminal con el contador de dinero + logo de OpenAI
      const s = pop(t, 0, 0.25) * a * pA;
      codeWin(ctx, 110, 520, 860, 300, "openai / payroll", [["> transfer --monthly", GRN], ["  status: APROBADO", YEL]], s, t, 0, { bar: OAI_GREEN, cps: 14, size: 34 });
      const sn = pop(t, 0.15) * a * pA;
      if (sn > 0) {
        ctx.save(); ctx.translate(540, 990); ctx.scale(sn, sn); box(ctx, -360, -110, 720, 220, YEL, OUT, 9, 12); ctx.restore();
        const v = lerp(0, 8000, easeOut(clamp((t - 0.1) / Math.max(0.3, tt.n8k + 0.3 - 0.1))));
        ptxt(ctx, fmtN(v) + " $", 540, 970, 104 * sn, "#fff");
        ptxt(ctx, "AL MES", 540, 1060, 34 * sn, OUT === "#0b0d14" ? "#2b3358" : "#2b3358");
      }
      logoCard(ctx, "openai", 540, 1260, pop(t, tt.paga - 0.1) * a * pA, 170);
      moneyRain(ctx, t, tt.n8k, a * pA * fade(t, tt.n8k, 0.2));
    }
    if (t > tt.saber - 0.2 && t < tt.llama) {
      const s = pop(t, tt.saber - 0.2) * a * pB;
      hacker(ctx, 540, 1300, s * 2.6, t, GRN);
      chip(ctx, "IA", 540, 860, pop(t, tt.saber + 0.2) * a * pB, GRN, OUT, 70);
      for (let i = 0; i < 5; i++) bill(ctx, 540 + Math.cos(i * 1.3 + t * 2) * 300, 1000 + Math.sin(i * 1.7 + t * 2) * 180, pop(t, tt.saber + i * 0.05) * a * pB * 0.9, i);
    }
    if (t > tt.llama - 0.2 && t < tt.buscan) {
      const s = pop(t, tt.llama - 0.2) * a * pC;
      photoCard(ctx, "hero", 540, 860, 920, s, -0.02);
      if (t > tt.salir - 0.1) stamp(ctx, "NUEVO", 820, 1180, t, tt.salir - 0.1, GRN, -0.12, 64);
      logoCard(ctx, "openai", 240, 1200, pop(t, tt.openworks) * a * pC, 140);
    }
    if (t > tt.buscan - 0.2 && t < tt.mision) {
      const s = pop(t, tt.buscan - 0.2) * a;
      usMap(ctx, 540, 900, 980, s * out(t, tt.mision - 0.05), t, clamp((t - tt.n20 + 0.2) / 0.9), tt.n20 - 0.2);
      if (t > tt.n20 - 0.1) { const sn = pop(t, tt.n20 - 0.1) * a * out(t, tt.mision - 0.05); ctx.save(); ctx.translate(540, 1240); ctx.scale(sn, sn); box(ctx, -170, -70, 340, 140, YEL, OUT, 8, 10); ctx.restore(); ptxt(ctx, String(Math.min(20, Math.floor(Math.max(0, t - tt.n20 + 0.1) * 30))), 540, 1240, 92 * sn, "#fff"); }
    }
    if (t > tt.mision - 0.2 && t < tt.mas) {
      const s = pop(t, tt.mision - 0.2) * a * pD;
      const d = Math.min(4, Math.max(0, Math.floor((t - tt.n4 + 0.25) * 8)));
      calendar(ctx, 540, 720, s * 1.05, "DIAS", String(d), GRN);
      const lit = t > tt.negocios ? 1 : 0;
      shop(ctx, 250, 1290, pop(t, tt.negocios - 0.2) * a * pD * 0.95, t, RED, "BAR", lit);
      shop(ctx, 540, 1290, pop(t, tt.negocios - 0.05) * a * pD * 0.95, t, CYAN, "TIENDA", lit);
      shop(ctx, 830, 1290, pop(t, tt.barrio - 0.2) * a * pD * 0.95, t, YEL, "TALLER", lit);
    }
    if (t > tt.mas - 0.2) {
      const s = pop(t, tt.mas - 0.2) * a;
      photoCard(ctx, "chef", 540, 830, 760, s, 0.025);
      chip(ctx, "+ 1 TALLER AL MES", 540, 1230, pop(t, tt.taller - 0.1) * a, YEL, OUT, 40);
      if (t > tt.yya && t < tt.b2 + 0.05) stamp(ctx, "Y YA", 540, 1060, t, tt.yya, GRN, -0.1, 90);
    }
    if (t < tt.saber - 0.1) pixelTitle(ctx, "OPENAI TE PAGA", "8.000 $ AL MES", 200, pop(t, 0, 0.25) * a, "#ffffff", YEL);
    else if (t < tt.llama - 0.1) pixelTitle(ctx, "POR SABER", "DE IA", 200, pop(t, tt.saber - 0.1) * a, "#ffffff", GRN);
    else if (t < tt.buscan - 0.1) pixelTitle(ctx, "SE LLAMA", "OPENWORKS", 200, pop(t, tt.llama - 0.1) * a, "#ffffff", GRN);
    else if (t < tt.mision - 0.1) pixelTitle(ctx, "SE BUSCAN", "20 CIUDADES", 200, pop(t, tt.buscan - 0.1) * a, "#ffffff", YEL);
    else if (t < tt.mas - 0.1) pixelTitle(ctx, "TU MISION:", "4 DIAS AL MES", 200, pop(t, tt.mision - 0.1) * a, "#ffffff", GRN);
    else pixelTitle(ctx, "MAS UN", "TALLER", 200, pop(t, tt.mas - 0.1) * a, "#ffffff", YEL);
  }

  // ===== 2. RE-GANCHO + RETRASO 2 =====
  if (t > tt.b2 - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    const p1 = out(t, tt.porque2 - 0.1), p2 = out(t, tt.asi - 0.1), p3 = out(t, tt.negocio - 0.1), p4 = out(t, tt.lo - 0.1), p5 = out(t, tt.despues - 0.1);
    if (t < tt.porque2) {
      const s = pop(t, tt.b2) * a * p1;
      if (t < tt.b2 + 0.4) { ctx.save(); ctx.globalAlpha = 0.25 * (1 - fade(t, tt.b2, 0.4)); ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      questionBlock(ctx, 300, 760, s * 3, t);
      logoCard(ctx, "openai", 730, 820, pop(t, tt.porque1) * a * p1, 220);
      for (let i = 0; i < 4; i++) bill(ctx, 380 + i * 120, 1220 + Math.sin(t * 4 + i) * 20, pop(t, tt.regala1 + i * 0.06) * a * p1, (i - 1.5) * 0.2);
      if (t > tt.dinero - 0.1) chip(ctx, "¿GRATIS?", 540, 1060, pop(t, tt.dinero - 0.1) * a * p1, RED, "#fff", 44);
    }
    if (t > tt.porque2 - 0.2 && t < tt.asi) {
      const s = pop(t, tt.porque2 - 0.2) * a * p2;
      logoCard(ctx, "openai", 300, 700, s, 220);
      logoCard(ctx, "anthropic", 780, 700, pop(t, tt.guerra - 0.1) * a * p2, 220, "#f0eee6");
      ptxt(ctx, "VS", 540, 700, 90 * pop(t, tt.guerra) * a * p2, RED);
      const ov = clamp((t - tt.anthropic) / 1.0);
      bar(ctx, 160, 1060, 760, lerp(0.62, 0.48, ov), OAI_GREEN, "OPENAI", "", pop(t, tt.empresas - 0.2) * a * p2);
      bar(ctx, 160, 1220, 760, lerp(0.35, 0.56, ov), "#D97757", "ANTHROPIC", "", pop(t, tt.empresas) * a * p2);
      if (t > tt.adelantado) stamp(ctx, "ADELANTADA", 540, 900, t, tt.adelantado, RED, -0.06, 60);
    }
    if (t > tt.asi - 0.2 && t < tt.negocio) {
      const s = pop(t, tt.asi - 0.2) * a * p3;
      robot(ctx, 340, 1280, 13 * s, t, 1);
      img(ctx, "openai", 340, 1280 - 200, 70 * s, 70 * s);
      arrow(ctx, 420, 1150, 640, 1150, clamp((t - tt.cambia) / 0.4) * a * p3, GRN);
      shop(ctx, 800, 1290, pop(t, tt.juego - 0.2) * a * p3, t, YEL, "TU BARRIO", 1);
      crossMark(ctx, 300, 760, pop(t, tt.cambia) * a * p3 * 1.2);
      ptxt(ctx, "MEJOR MODELO", 300, 860, 30 * pop(t, tt.cambia) * a * p3, "#dfe6ff");
      checkMark(ctx, 780, 760, pop(t, tt.juego) * a * p3 * 1.2, GRN);
      ptxt(ctx, "CLIENTES", 780, 860, 30 * pop(t, tt.juego) * a * p3, "#dfe6ff");
    }
    if (t > tt.negocio - 0.2 && t < tt.lo) {
      const s = pop(t, tt.negocio - 0.2) * a * p4;
      shop(ctx, 300, 1300, s, t, CYAN, "NEGOCIO", 1);
      gift(ctx, 760, 1180, pop(t, tt.n3 - 0.2) * a * p4 * 1.2);
      calendar(ctx, 540, 720, pop(t, tt.n3 - 0.1) * a * p4 * 1.05, "MESES", String(Math.min(3, Math.max(0, Math.floor((t - tt.n3 + 0.2) * 8)))), GRN);
      if (t > tt.chatgpt - 0.1) { const sc2 = pop(t, tt.chatgpt - 0.1) * a * p4; ctx.save(); ctx.translate(540, 980); ctx.scale(sc2, sc2); box(ctx, -300, -55, 600, 110, "#f2f4fb", OUT, 6, 8); ctx.restore(); img(ctx, "openai", 300, 980, 70 * sc2, 70 * sc2); ptxt(ctx, "CHATGPT BUSINESS", 580, 980, 30 * sc2, "#2b3358"); }
    }
    if (t > tt.lo - 0.2 && t < tt.despues) {
      const s = pop(t, tt.lo - 0.2) * a * p5;
      const up = easeInOut(clamp((t - tt.engancha - 0.1) / 0.6)) * 140;
      shop(ctx, 540, 1300 - up, s * 1.1, t, CYAN, "NEGOCIO", 1);
      hook(ctx, 600, 960 - up, s * 1.4, t);
      if (t > tt.engancha) chip(ctx, "ENGANCHADO", 540, 1420 - up, pop(t, tt.engancha) * a * p5, YEL, OUT, 36);
    }
    if (t > tt.despues - 0.2) {
      const s = pop(t, tt.despues - 0.2) * a;
      register(ctx, 540, 1150, s * 1.4, t, clamp((t - tt.pagar) / 0.3));
      if (t > tt.pagar) { stamp(ctx, "A PAGAR", 540, 700, t, tt.pagar, RED, -0.1, 84); moneyRain(ctx, t, tt.pagar, a * 0.8, 8); }
    }
    if (t < tt.porque2 - 0.1) pixelTitle(ctx, "¿POR QUE REGALA", "DINERO?", 200, pop(t, tt.b2) * a, "#ffffff", RED);
    else if (t < tt.asi - 0.1) pixelTitle(ctx, "LA GUERRA DE", "LAS EMPRESAS", 200, pop(t, tt.porque2 - 0.1) * a, "#ffffff", RED);
    else if (t < tt.negocio - 0.1) pixelTitle(ctx, "CAMBIA DE", "JUEGO", 200, pop(t, tt.asi - 0.1) * a, "#ffffff", CYAN);
    else if (t < tt.lo - 0.1) pixelTitle(ctx, "3 MESES", "GRATIS", 200, pop(t, tt.negocio - 0.1) * a, "#ffffff", GRN);
    else if (t < tt.despues - 0.1) pixelTitle(ctx, "LO", "ENGANCHA", 200, pop(t, tt.lo - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "Y DESPUES", "A PAGAR", 200, pop(t, tt.despues - 0.1) * a, "#ffffff", RED);
  }

  // ===== 3. QUÉ PIDEN + ESTAFAS =====
  if (t > tt.b3 - 0.1 && t < tt.cta + 0.3) {
    const a = out(t, tt.cta - 0.1);
    const p1 = out(t, tt.momento), p2 = out(t, tt.cuidado), p3 = out(t, tt.ofertas - 0.1);
    if (t < tt.momento + 0.1) formWin(ctx, t, tt, pop(t, tt.b3) * a * p1);
    if (t > tt.momento - 0.2 && t < tt.cuidado) {
      const s = pop(t, tt.momento - 0.2) * a * p2;
      usMap(ctx, 540, 880, 980, s, t, 1, tt.momento);
      if (t > tt.estados) chip(ctx, "SOLO EE. UU.", 540, 1250, pop(t, tt.estados) * a * p2, YEL, OUT, 46);
      if (t > tt.estados + 0.5) chip(ctx, "ESPAÑA: AUN NO", 540, 1360, pop(t, tt.estados + 0.5) * a * p2, RED, "#fff", 34);
    }
    if (t > tt.cuidado - 0.2 && t < tt.ofertas) {
      const s = pop(t, tt.cuidado - 0.2) * a * p3;
      hacker(ctx, 390, 1320, pop(t, tt.estafadores - 0.2) * a * p3 * 2.0, t, RED);
      hacker(ctx, 790, 1320, pop(t, tt.estafadores) * a * p3 * 1.7, t + 1, RED);
      scamPop(ctx, 540, 640, s, t, "OpenWorks: ¡SELECCIONADO!", "Paga 49 $ para cobrar 8.000 $");
      if (t > tt.huelen) browser(ctx, 110, 820, 860, 220, "openworks-pago.xyz", pop(t, tt.huelen - 0.1) * a * p3, 1, t);
      if (t > tt.n8k2) stamp(ctx, "ESTAFA", 540, 1180, t, tt.n8k2, RED, -0.12, 80);
    }
    if (t > tt.ofertas - 0.2) {
      const s = pop(t, tt.ofertas - 0.2) * a;
      browser(ctx, 90, 560, 900, 240, "openai.com/openworks", s, 0, t);
      if (t > tt.web - 0.1) shield(ctx, 540, 1080, pop(t, tt.web - 0.1) * a * 1.3, GRN);
      if (t > tt.oficial) chip(ctx, "SOLO LA OFICIAL", 540, 1300, pop(t, tt.oficial) * a, GRN, OUT, 40);
    }
    if (t < tt.momento) pixelTitle(ctx, "¿QUE", "TE PIDEN?", 200, pop(t, tt.b3) * a, "#ffffff", CYAN);
    else if (t < tt.cuidado) pixelTitle(ctx, "DE MOMENTO", "SOLO EE. UU.", 200, pop(t, tt.momento) * a, "#ffffff", YEL);
    else if (t < tt.ofertas - 0.1) pixelTitle(ctx, "CUIDADO:", "ESTAFADORES", 200, pop(t, tt.cuidado) * a, "#ffffff", RED);
    else pixelTitle(ctx, "SOLO EN LA", "WEB OFICIAL", 200, pop(t, tt.ofertas - 0.1) * a, "#ffffff", GRN);
  }

  // ===== CTA =====
  if (t > tt.cta - 0.1) {
    const s13 = pop(t, tt.cta - 0.1);
    logoCard(ctx, "openai", 300, 760, s13, 200);
    bill(ctx, 300, 950, pop(t, tt.cta + 0.2), -0.1);
    ptxt(ctx, "?", 760, 800, 220 * pop(t, tt.cta + 0.1), YEL);
    if (t < tt.sigueme - 0.1) chip(ctx, "COMENTA: SI / NO", 540, 1110, pop(t, tt.cta + 0.3), YEL, OUT, 36);
    else chip(ctx, "SIGUEME  @noticiasde.ia", 500, 1110, pop(t, tt.sigueme - 0.1), YEL, OUT, 34);
    pixelTitle(ctx, "¿TE", "APUNTARIAS?", 200, s13, "#ffffff", YEL);
  }

  // ===== mascota (entra con el gancho ya en pantalla) =====
  const m0 = tt.saber;
  if (t >= m0 - 0.3) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.5));
    const blocks = [tt.buscan, tt.b2, tt.asi, tt.b3, tt.cuidado, tt.cta];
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
    else if (t > tt.b2 && t < tt.porque2) g = GEST.shrug(t);
    else if (t > tt.mas && t < tt.b2) g = GEST.cheer(t);
    else if ([tt.n20, tt.adelantado, tt.pagar, tt.estafadores, tt.oficial].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    const big = t > tt.cta ? easeOut(fade(t, tt.cta, 0.5)) : 0;
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow - big * 60, y: GROUND + 8, s: 0.2 + big * 0.07, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.9 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.25 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadOwImgs = () =>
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
export { IMGS as OW_IMGS, img as owImg, photoCard as owPhoto, logoCard, bill, skyline, checkMark, usMap };

export const OpenWorksReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadOwImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/openworks.wav")} /> : null}
    </AbsoluteFill>
  );
};
