// Reel "AlphaProof Code verifica Signal" (DeepMind, 2026-11-23), Gotham hacker 2D pixel. Base: src/mal/MalReel.tsx.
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
import WORDS from "./signal_words.json";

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
  signal: "logos/sig/signal.svg", g: "logos/sig/google_g.svg", gemini: "logos/sig/googlegemini.svg",
  card: "logos/sig/dm_card.png", diagram: "logos/sig/dm_diagram.jpg", hero: "logos/sig/dm_hero.jpg", tiles: "logos/sig/dm_3.jpg",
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
const KEYS = new Set(["signal", "dentro", "cifrado", "maquina", "chats", "nadie", "hackeo", "bestia", "anos", "cuatro", "semanas", "6", "millones", "alphaproof", "code", "deepmind", "gemini", "lean", "bugs", "dos", "demostrado", "seguro", "protegidos", "hospitales", "electricas", "experto", "noticiasdeia"]);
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

// ---------- tiempos ----------
const T = () => ({
  g: A("google", 1), metido: A("metido"), deciden: A("deciden"), dentro: A("dentro"), signal1: A("signal", 1), leido: A("leido"), linea: A("linea", 1),
  b2: A("hasta") - 0.1, maquina: A("maquina"), movil1: A("movil", 1), protege: A("protege"), miles: A("miles"), chats: A("chats"),
  encontro: A("encontro"), nadie: A("nadie"),
  b3: A("pero") - 0.1, hackeo: A("hackeo"), bestia: A("bestia"), expertos: A("expertos"), anos: A("anos"),
  ia2: A("esta") - 0.05, cuatro: A("cuatro"), semanas: A("semanas"), n6: A("6"), lineas: A("lineas"), pruebas: A("pruebas"),
  b4: A("y", 2) - 0.1, alpha: A("alphaproof") - 0.3, deepmind: A("deepmind"), agentes1: A("agentes", 1), gemini: A("gemini"),
  humanos: A("humanos"), demostrar: A("demostrar"), agentes2: A("agentes", 2), lean: A("lean"), lenguaje: A("lenguaje"), comprueba: A("comprueba"),
  probarla: A("para"), colaron: A("colaron"), bugs: A("bugs"), antiguos: A("antiguos"), cazo: A("cazo"), dos2: A("dos", 2),
  b5: A("la", 2) - 0.1, roto: A("roto"), signal2: A("signal", 2), demostrado: A("demostrado"), seguro: A("seguro"),
  aunque: A("aunque"), hackeen: A("hackeen"), mensajes: A("mensajes"), protegidos: A("protegidos"),
  siguiente: A("siguiente") - 0.15, hospitales: A("hospitales"), redes: A("redes"),
  tu: A("te", 2) - 0.1, experto: A("experto"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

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

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.b2 ? "gancho" : t < tt.b3 ? "movil" : t < tt.b4 ? "giro" : t < tt.b5 ? "como" : "final";
  const cuts = [tt.leido - 0.1, tt.b2, tt.protege - 0.1, tt.encontro - 0.3, tt.b3, tt.expertos - 0.4, tt.ia2, tt.n6 - 0.4, tt.b4, tt.alpha, tt.agentes1 - 0.1, tt.humanos - 0.1, tt.agentes2 - 0.1, tt.lenguaje - 0.1, tt.probarla - 0.1, tt.cazo - 0.2, tt.b5, tt.demostrado - 0.1, tt.aunque - 0.1, tt.mensajes - 0.1, tt.siguiente, tt.tu];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, tt.dentro, 14, 0.5), shake(t, tt.nadie, 12, 0.4), shake(t, tt.hackeo, 16, 0.5), shake(t, tt.bestia, 16, 0.5), shake(t, tt.cuatro, 12, 0.4), shake(t, tt.n6, 12, 0.4), shake(t, tt.cazo, 14, 0.5), shake(t, tt.demostrado, 14, 0.5), shake(t, tt.hackeen, 10, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" ? RED : sc === "final" ? GRN : CYAN, 0.55);
  drawGround(ctx, sc === "movil" ? 1 : sc === "giro" ? 2 : sc === "como" ? 3 : 0);
  rain(ctx, t, sc === "giro" || sc === "gancho" ? 0.8 : 0.35);

  // ===== 1. GANCHO: una IA de Google se cuela en Signal =====
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    const pA = out(t, tt.leido - 0.1);
    if (t < tt.leido) {
      // móvil con Signal desde el fotograma 0, robot con la G de Google que se cuela dentro
      const s = pop(t, 0, 0.3) * a * pA;
      const into = easeInOut(clamp((t - tt.metido) / 0.6));
      phone(ctx, 640, 900, s * 1.0, t, { logo: 1, red: t > tt.dentro ? 1 : 0 });
      img(ctx, "signal", 640, 470, 150 * s, 150 * s);
      const rx = lerp(260, 560, into), ry = lerp(1250, 980, into), rs = lerp(13, 8, into);
      robot(ctx, rx, ry, rs * pop(t, 0.15) * a * pA, t, 1);
      img(ctx, "g", rx, ry - rs * 15, 70 * pop(t, 0.2) * a * pA, 70 * pop(t, 0.2) * a * pA);
      if (t > tt.dentro) { const f = fade(t, tt.dentro); ctx.save(); ctx.globalAlpha = 0.22 * f * (0.6 + 0.4 * Math.sin(t * 14)) * a; ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore(); chip(ctx, "INTRUSO DETECTADO", 540, 1300, pop(t, tt.dentro) * a * pA, RED, "#fff", 34); }
    }
    if (t > tt.leido - 0.2) {
      const s = pop(t, tt.leido - 0.2) * a;
      codeWin(ctx, 90, 450, 900, 640, "libsignal / ratchet.rs", RUST, s, t, tt.leido - 0.2, { bar: "#7a1a1f", scan: true, cps: 10 });
      robot(ctx, 540, 1290, 11 * pop(t, tt.linea - 0.2) * a, t, 1);
      img(ctx, "g", 540, 1290 - 165, 60 * pop(t, tt.linea) * a, 60 * pop(t, tt.linea) * a);
    }
    if (t < tt.leido - 0.1) pixelTitle(ctx, "UNA IA DENTRO", "DE SIGNAL", 200, pop(t, 0, 0.3) * a, "#ffffff", t > tt.dentro ? RED : CYAN);
    else pixelTitle(ctx, "LEE SU CIFRADO", "LINEA A LINEA", 200, pop(t, tt.leido - 0.1) * a, "#ffffff", RED);
  }

  // ===== 2. Retraso #1: hasta el código máquina, miles de millones de chats, ¿qué encontró? =====
  if (t > tt.b2 - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    const pA = out(t, tt.protege - 0.1), pB = out(t, tt.encontro - 0.3);
    if (t < tt.protege) {
      const s = pop(t, tt.b2) * a * pA;
      codeWin(ctx, 120, 440, 840, 470, "objdump -d libsignal.so", ASM, s, t, tt.b2, { bar: "#1f4a36", cps: 12, size: 34 });
      const pm = pop(t, tt.maquina - 0.1) * a * pA;
      cpu(ctx, 330, 1150, pm * 0.95, t);
      phone(ctx, 760, 1130, pop(t, tt.movil1 - 0.2) * a * pA * 0.5, t, { logo: 1 });
      arrow(ctx, 450, 1150, 640, 1150, clamp((t - tt.movil1 + 0.2) / 0.3) * a * pA, CYAN);
    }
    if (t > tt.protege - 0.2 && t < tt.encontro) {
      const s = pop(t, tt.protege - 0.2) * a * pB;
      // muro de chats que se multiplica
      for (let i = 0; i < 24; i++) {
        const c = i % 4, r = Math.floor(i / 4);
        const si = pop(t, tt.protege - 0.1 + i * 0.05) * a * pB;
        if (si <= 0) continue;
        const x = 210 + c * 220, y = 470 + r * 120;
        ctx.save(); ctx.translate(x, y); ctx.scale(si, si);
        box(ctx, -90, -40, 180, 80, i % 3 === 0 ? BLUE : "#dfe6ff", OUT, 5, 5);
        ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.7)" : "#9aa3b8"; ctx.fillRect(-66, -6, 110, 10);
        ctx.restore();
        lock(ctx, x + 72 * si, y - 30 * si, si * 0.18, YEL);
      }
      const sn = pop(t, tt.miles - 0.1) * a * pB;
      if (sn > 0) { ctx.save(); ctx.translate(540, 1250); ctx.scale(sn, sn); box(ctx, -330, -80, 660, 160, BLUE, OUT, 8, 10); ctx.restore(); ptxt(ctx, "+" + fmtN(lerp(1e6, 1e9, easeOut(clamp((t - tt.miles) / 0.9)))), 540, 1250, 70 * sn, "#fff"); }
      void s;
    }
    if (t > tt.encontro - 0.35) {
      const s = pop(t, tt.encontro - 0.35) * a;
      questionBlock(ctx, 540, 820, s * 4.2, t);
      // lupa barriendo
      const lx = 540 + Math.sin(t * 2.4) * 220;
      ctx.save(); ctx.translate(lx, 1180); ctx.scale(s, s);
      ctx.strokeStyle = OUT; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.moveTo(50, 50); ctx.lineTo(120, 120); ctx.stroke();
      ctx.strokeStyle = YEL; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(94,200,255,0.25)"; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (t > tt.nadie) sparks(ctx, 540, 820, t, fade(t, tt.nadie) * a, 4);
    }
    if (t < tt.protege - 0.1) pixelTitle(ctx, "HASTA EL", "CODIGO MAQUINA", 200, pop(t, tt.b2) * a, "#ffffff", GRN);
    else if (t < tt.encontro - 0.3) pixelTitle(ctx, "MILES DE MILLONES", "DE CHATS", 200, pop(t, tt.protege - 0.1) * a, "#ffffff", CYAN);
    else pixelTitle(ctx, "¿Y QUE", "ENCONTRO?", 200, pop(t, tt.encontro - 0.3) * a, "#ffffff", YEL);
  }

  // ===== 3. Re-gancho: no es un hackeo; años → 4 semanas; 6 millones de líneas =====
  if (t > tt.b3 - 0.1 && t < tt.b4 + 0.3) {
    const a = out(t, tt.b4);
    const pA = out(t, tt.expertos - 0.4), pB = out(t, tt.ia2), pC = out(t, tt.n6 - 0.4);
    if (t < tt.expertos - 0.3) {
      const s = pop(t, tt.b3) * a * pA;
      hacker(ctx, 540, 1250, s * 2.4, t, RED);
      if (t > tt.hackeo) crossMark(ctx, 540, 820, pop(t, tt.hackeo) * a * pA * 2.4);
      if (t > tt.hackeo) stamp(ctx, "NO ES UN HACKEO", 540, 560, t, tt.hackeo, RED, -0.08, 62);
      if (t > tt.bestia - 0.1) { const f = fade(t, tt.bestia - 0.1); ctx.save(); ctx.globalAlpha = 0.3 * f * (1 - fade(t, tt.bestia + 0.3, 0.4)) * a; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }
    if (t > tt.expertos - 0.45 && t < tt.ia2 + 0.1) {
      const s = pop(t, tt.expertos - 0.45) * a * pB;
      // 5 expertos en sus mesas
      for (let i = 0; i < 5; i++) {
        const x = 180 + i * 180, y = 1180;
        const si = pop(t, tt.expertos - 0.4 + i * 0.07) * a * pB;
        if (si <= 0) continue;
        person(ctx, x, y, 14 * si, ["#5ec8ff", "#ffd23f", "#47d16a", "#ff8a5c", "#c08aff"][i]);
        ctx.save(); ctx.translate(x, y + 10); ctx.scale(si, si); box(ctx, -70, 0, 140, 26, "#9aa3b8", OUT, 4, 0); ctx.restore();
      }
      const yrs = 2019 + Math.min(7, Math.floor(Math.max(0, t - tt.anos + 0.2) * 9));
      calendar(ctx, 540, 720, s * 1.25, "CALENDARIO", String(yrs), RED);
      if (t > tt.anos) chip(ctx, "AÑOS DE TRABAJO", 540, 960, pop(t, tt.anos) * a * pB, RED, "#fff", 34);
    }
    if (t > tt.ia2 - 0.05 && t < tt.n6) {
      const s = pop(t, tt.ia2 - 0.05) * a * pC;
      robot(ctx, 300, 1240, 13 * s, t, 1);
      img(ctx, "g", 300, 1240 - 200, 70 * s, 70 * s);
      const weeks = Math.min(4, Math.max(0, Math.floor((t - tt.cuatro + 0.3) * 5)));
      calendar(ctx, 540, 650, s * 1.1, "SEMANAS", String(weeks), GRN);
      bar(ctx, 160, 930, 760, 1, RED, "EXPERTOS", "AÑOS", pop(t, tt.ia2) * a * pC);
      bar(ctx, 160, 1080, 760, 0.06 * clamp((t - tt.cuatro) / 0.4), GRN, "IA", "4 SEMANAS", pop(t, tt.cuatro - 0.1) * a * pC);
    }
    if (t > tt.n6 - 0.45) {
      const s = pop(t, tt.n6 - 0.45) * a;
      codeWin(ctx, 120, 560, 840, 520, "Proofs.lean", LEAN, s, t, tt.n6 - 0.4, { bar: "#3a2a66", cps: 26, size: 28 });
      const sn = pop(t, tt.n6 - 0.2) * a;
      if (sn > 0) { ctx.save(); ctx.translate(540, 470); ctx.scale(sn, sn); box(ctx, -330, -70, 660, 140, YEL, OUT, 8, 10); ctx.restore(); ptxt(ctx, fmtN(lerp(0, 6e6, easeOut(clamp((t - tt.n6 + 0.2) / 1.2)))), 540, 470, 76 * sn, OUT === "#0b0d14" ? "#fff" : "#fff"); }
      chip(ctx, "LINEAS DE PRUEBAS", 540, 1180, pop(t, tt.lineas) * a, OUT, "#fff", 30);
    }
    if (t < tt.expertos - 0.4) pixelTitle(ctx, "PERO OJO:", t > tt.bestia - 0.1 ? "MAS BESTIA" : "NO ES UN HACKEO", 200, pop(t, tt.b3) * a, "#ffffff", RED);
    else if (t < tt.ia2) pixelTitle(ctx, "EXPERTOS:", "AÑOS", 200, pop(t, tt.expertos - 0.4) * a, "#ffffff", RED);
    else if (t < tt.n6 - 0.4) pixelTitle(ctx, "ESTA IA:", "4 SEMANAS", 200, pop(t, tt.ia2) * a, "#ffffff", GRN);
    else pixelTitle(ctx, "+6 MILLONES", "DE LINEAS", 200, pop(t, tt.n6 - 0.4) * a, "#ffffff", YEL);
  }

  // ===== 4. Retraso #2: ¿cómo lo hace? =====
  if (t > tt.b4 - 0.1 && t < tt.b5 + 0.3) {
    const a = out(t, tt.b5);
    const p1 = out(t, tt.alpha), p2 = out(t, tt.agentes1 - 0.1), p3 = out(t, tt.humanos - 0.1), p4 = out(t, tt.agentes2 - 0.1), p5 = out(t, tt.probarla - 0.1);
    if (t < tt.alpha + 0.1) {
      const s = pop(t, tt.b4) * a * p1;
      questionBlock(ctx, 300, 800, s * 3, t); questionBlock(ctx, 780, 900, s * 2.2, t + 1);
      robot(ctx, 540, 1250, 12 * s, t, 1);
    }
    if (t > tt.alpha - 0.1 && t < tt.agentes1) {
      const s = pop(t, tt.alpha - 0.1) * a * p2;
      photoCard(ctx, "card", 540, 640, 900, s, -0.02);
      photoCard(ctx, "hero", 540, 1040, 640, pop(t, tt.deepmind - 0.3) * a * p2, 0.03);
      img(ctx, "g", 220, 1220, 90 * pop(t, tt.deepmind) * a * p2, 90 * pop(t, tt.deepmind) * a * p2);
    }
    if (t > tt.agentes1 - 0.2 && t < tt.humanos) {
      for (let i = 0; i < 6; i++) {
        const c = i % 3, r = Math.floor(i / 3);
        robot(ctx, 290 + c * 250, 760 + r * 300, 12 * pop(t, tt.agentes1 - 0.15 + i * 0.05) * a * p3, t + i, 1);
      }
      const sg = pop(t, tt.gemini - 0.1) * a * p3;
      if (sg > 0) { ctx.save(); ctx.translate(540, 1280); ctx.scale(sg, sg); box(ctx, -170, -60, 340, 120, "#f2f4fb", OUT, 6, 8); ctx.restore(); img(ctx, "gemini", 440, 1280, 80 * sg, 80 * sg); ptxt(ctx, "GEMINI", 590, 1280, 34 * sg, "#2b3358"); }
    }
    if (t > tt.humanos - 0.2 && t < tt.agentes2) {
      const s = pop(t, tt.humanos - 0.2) * a * p4;
      photoCard(ctx, "diagram", 540, 700, 940, s, -0.015);
      person(ctx, 330, 1290, 20 * pop(t, tt.humanos) * a * p4, "#5ec8ff");
      fileDoc(ctx, 640, 1150, pop(t, tt.deciden) * a * p4 * 0.8, "SPEC", YEL, 0, t);
      if (t > tt.demostrar) checkMark(ctx, 790, 1040, pop(t, tt.demostrar) * a * p4, GRN);
    }
    if (t > tt.agentes2 - 0.2 && t < tt.probarla) {
      const s = pop(t, tt.agentes2 - 0.2) * a * p5;
      codeWin(ctx, 90, 450, 900, 560, "Signal.lean", LEAN, s, t, tt.agentes2 - 0.2, { bar: "#3a2a66", cps: 7, size: 30 });
      const sh = pop(t, tt.comprueba - 0.1) * a * p5;
      shield(ctx, 540, 1180, sh * 1.1, GRN);
      if (t > tt.comprueba) chip(ctx, "COMPROBADO", 790, 1240, pop(t, tt.comprueba + 0.2) * a * p5, GRN, OUT, 30);
      if (t > tt.lean - 0.1 && t < tt.comprueba) chip(ctx, "LEAN", 540, 1180, pop(t, tt.lean - 0.1) * a * p5, YEL, OUT, 44);
    }
    if (t > tt.probarla - 0.2) {
      const s = pop(t, tt.probarla - 0.2) * a;
      codeWin(ctx, 90, 450, 900, 520, "libsignal (copia aislada)", RUST, s, t, tt.probarla - 3, { bar: "#2b3358", cps: 0.1 + 9, size: 30 });
      const b1 = pop(t, tt.bugs - 0.2) * a, b2 = pop(t, tt.bugs) * a;
      const bx1 = 330 + Math.sin(t * 3) * 30, bx2 = 760 + Math.cos(t * 2.6) * 30;
      bug(ctx, bx1, 760, b1 * 1.2, t); bug(ctx, bx2, 880, b2 * 1.2, t + 1);
      if (t > tt.cazo - 0.2) {
        crosshair(ctx, bx1, 760, pop(t, tt.cazo - 0.2) * a, t); crosshair(ctx, bx2, 880, pop(t, tt.cazo) * a, t);
        crossMark(ctx, bx1, 760, pop(t, tt.dos2 - 0.2) * a * 1.4); crossMark(ctx, bx2, 880, pop(t, tt.dos2) * a * 1.4);
      }
      if (t > tt.antiguos) chip(ctx, "BUGS REALES YA ARREGLADOS", 540, 1150, pop(t, tt.antiguos) * a, OUT, YEL, 28);
      if (t > tt.dos2) chip(ctx, "2 / 2 CAZADOS", 540, 1260, pop(t, tt.dos2) * a, GRN, OUT, 40);
    }
    if (t < tt.alpha) pixelTitle(ctx, "¿Y COMO", "LO HACE?", 200, pop(t, tt.b4) * a, "#ffffff", YEL);
    else if (t < tt.agentes1 - 0.1) pixelTitle(ctx, "ALPHAPROOF", "CODE", 200, pop(t, tt.alpha) * a, "#ffffff", CYAN);
    else if (t < tt.humanos - 0.1) pixelTitle(ctx, "EQUIPO DE", "AGENTES", 200, pop(t, tt.agentes1 - 0.1) * a, "#ffffff", CYAN);
    else if (t < tt.agentes2 - 0.1) pixelTitle(ctx, "HUMANOS:", "QUE DEMOSTRAR", 200, pop(t, tt.humanos - 0.1) * a, "#ffffff", YEL);
    else if (t < tt.probarla - 0.1) pixelTitle(ctx, "PRUEBA EN", "LEAN", 200, pop(t, tt.agentes2 - 0.1) * a, "#ffffff", GRN);
    else pixelTitle(ctx, t > tt.cazo - 0.2 ? "LOS CAZO" : "LE COLARON", t > tt.cazo - 0.2 ? "LOS DOS" : "2 BUGS", 200, pop(t, tt.probarla - 0.1) * a, "#ffffff", t > tt.cazo - 0.2 ? GRN : RED);
  }

  // ===== 5. Respuesta =====
  if (t > tt.b5 - 0.1 && t < tt.tu + 0.3) {
    const a = out(t, tt.tu);
    const p1 = out(t, tt.demostrado - 0.1), p2 = out(t, tt.aunque - 0.1), p3 = out(t, tt.siguiente);
    if (t < tt.demostrado) {
      const s = pop(t, tt.b5) * a * p1;
      phone(ctx, 540, 930, s, t, { logo: 1 });
      img(ctx, "signal", 540, 1300, 120 * pop(t, tt.signal2 - 0.2) * a * p1, 120 * pop(t, tt.signal2 - 0.2) * a * p1);
      if (t > tt.roto) chip(ctx, "NO LO HA ROTO", 540, 520, pop(t, tt.roto) * a * p1, GRN, OUT, 40);
    }
    if (t > tt.demostrado - 0.2 && t < tt.aunque) {
      const s = pop(t, tt.demostrado - 0.2) * a * p2;
      shield(ctx, 540, 820, s * 2.2, GRN);
      img(ctx, "signal", 540, 1180, 130 * pop(t, tt.seguro - 0.3) * a * p2, 130 * pop(t, tt.seguro - 0.3) * a * p2);
      stamp(ctx, "DEMOSTRADO", 540, 520, t, tt.demostrado, GRN, -0.06, 70);
      mono(ctx, "∎ Q.E.D.", 760, 1180, 44, GRN, pop(t, tt.seguro) * a * p2);
    }
    if (t > tt.aunque - 0.2 && t < tt.siguiente) {
      const s = pop(t, tt.aunque - 0.2) * a * p3;
      const hacked = t > tt.hackeen && t < tt.mensajes - 0.1 ? 1 : 0;
      phone(ctx, 380, 900, s * 0.95, t, { logo: 1, red: hacked, locked: t > tt.protegidos - 0.2 ? pop(t, tt.protegidos - 0.2) : 0 });
      hacker(ctx, 720, 1270, pop(t, tt.hackeen - 0.1) * a * p3 * 1.6 * (t < tt.mensajes ? 1 : 1 - fade(t, tt.mensajes, 0.4)), t, RED);
      if (t > tt.mensajes - 0.1) {
        chip(ctx, "ANTES", 800, 620, pop(t, tt.mensajes - 0.1) * a * p3, OUT, "#fff", 30); lock(ctx, 800, 770, pop(t, tt.mensajes) * a * p3 * 0.7, GRN);
        chip(ctx, "DESPUES", 800, 920, pop(t, tt.mensajes + 0.2) * a * p3, OUT, "#fff", 30); lock(ctx, 800, 1070, pop(t, tt.mensajes + 0.3) * a * p3 * 0.7, GRN);
      }
    }
    if (t > tt.siguiente - 0.2) {
      const s = pop(t, tt.siguiente - 0.2) * a;
      hospital(ctx, 330, 1240, pop(t, tt.hospitales - 0.1) * a * 1.3, t > tt.hospitales + 0.3 ? 1 : 0);
      pylon(ctx, 780, 1260, pop(t, tt.redes - 0.1) * a * 1.5, t, fade(t, tt.redes + 0.2));
      shield(ctx, 330, 650, pop(t, tt.hospitales + 0.3) * a * 0.8, GRN);
      shield(ctx, 780, 650, pop(t, tt.redes + 0.3) * a * 0.8, GRN);
      void s;
    }
    if (t < tt.demostrado - 0.1) pixelTitle(ctx, "NO HA ROTO", "SIGNAL", 200, pop(t, tt.b5) * a, "#ffffff", GRN);
    else if (t < tt.aunque - 0.1) pixelTitle(ctx, "SU CIFRADO", "ES SEGURO", 200, pop(t, tt.demostrado - 0.1) * a, "#ffffff", GRN);
    else if (t < tt.siguiente) pixelTitle(ctx, "TE HACKEAN EL MOVIL:", "MENSAJES A SALVO", 200, pop(t, tt.aunque - 0.1) * a, "#ffffff", GRN);
    else pixelTitle(ctx, "LO SIGUIENTE:", "HOSPITALES Y LUZ", 200, pop(t, tt.siguiente) * a, "#ffffff", YEL);
  }

  // ===== 6. CTA =====
  if (t > tt.tu - 0.1) {
    const s13 = pop(t, tt.tu);
    shield(ctx, 300, 760, s13 * 0.9, GRN);
    mono(ctx, "∀x. seguro(x)", 300, 930, 34, YEL, s13, "center");
    person(ctx, 800, 900, 26 * pop(t, tt.experto - 0.3), "#5ec8ff");
    ptxt(ctx, "VS", 550, 780, 90 * s13, RED);
    chip(ctx, "PRUEBA", 300, 1010, pop(t, tt.tu + 0.4), GRN, OUT, 34);
    chip(ctx, "EXPERTO", 800, 1010, pop(t, tt.experto), CYAN, OUT, 34);
    if (t < tt.sigueme - 0.1) chip(ctx, "COMENTA", 520, 1110, pop(t, tt.experto + 0.3), YEL, OUT, 34);
    else chip(ctx, "SIGUEME  @noticiasde.ia", 500, 1110, pop(t, tt.sigueme - 0.1), YEL, OUT, 34);
    pixelTitle(ctx, "¿TE FIAS MAS DE", "UNA PRUEBA?", 200, s13, "#ffffff", YEL);
  }

  // ===== mascota =====
  const m0 = tt.g;
  if (t >= m0 - 0.3) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.5));
    const blocks = [tt.b2, tt.b3, tt.b4, tt.b5, tt.tu];
    const k = blocks.filter((b) => t >= b).length;
    const leftSide = k === 1 || k === 3;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const prevLeft = k - 1 === 1 || k - 1 === 3;
    const xTarget = (l: boolean) => (l ? 95 : 985);
    const xNow = k === 0 ? lerp(1200, 985, inP) : lerp(xTarget(prevLeft), xTarget(leftSide), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (t >= tt.tu) g = GEST.cheer(t);
    else if (t > tt.b4 && t < tt.alpha) g = GEST.shrug(t);
    else if (t > tt.encontro && t < tt.b3) g = GEST.shrug(t);
    else if (t > tt.demostrado && t < tt.aunque) g = GEST.cheer(t);
    else if ([tt.dentro, tt.hackeo, tt.cuatro, tt.n6, tt.lean, tt.cazo, tt.hospitales].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    const big = t > tt.tu ? easeOut(fade(t, tt.tu, 0.5)) : 0;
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

export const loadSigImgs = () =>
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
export { IMGS as SIG_IMGS, img as sigImg, photoCard as sigPhoto, bug, skyline, keyIcon, lock, checkMark };

export const SignalReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadSigImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/signal.wav")} /> : null}
    </AbsoluteFill>
  );
};
