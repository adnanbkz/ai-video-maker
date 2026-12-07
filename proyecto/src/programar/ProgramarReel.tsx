// Reel "Programar no es solo código" (2026-11-27), voz de Adnan, Gotham hacker tranquilo. Base: src/openworks/OpenWorksReel.tsx.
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
import { drawSky, drawGround, pixelTitle, chip, rain, questionBlock, blueprint } from "../batman/BatmanReel";
import { box, robot, sparks } from "../github/GithubReel";
import WORDS from "./pr_words.json";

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
  torvalds: "logos/prog/p_torvalds.jpg", carmack: "logos/prog/p_carmack.jpg", brooks: "logos/prog/p_brooks.jpg",
  fowler: "logos/prog/p_fowler.jpg", thompson: "logos/prog/p_thompson.jpg",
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
const KEYS = new Set(["seniors", "senior", "codigo", "linus", "torvalds", "linux", "malos", "buenos", "datos", "carmack", "doom", "herramienta", "gente", "nunca", "problema", "1986", "dificil", "construir", "decidir", "millones", "nadie", "fowler", "maquina", "personas", "thompson", "unix", "mil", "importa", "ia", "segundos", "entrega", "riesgos", "demas", "noticiasdeia"]);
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

// ======================= PROGRAMAR NO ES SOLO CÓDIGO =======================
const T = () => ({
  confirman: A("confirman"), separa: A("separa"), codigo1: A("código", 1),
  linus: A("linus"), linux: A("linux"), malos: A("malos"), preocupan: A("preocupan"), ayudar: A("ayudar"), buenos1: A("buenos", 1), estructuras: A("estructuras"),
  john: A("john"), doom: A("doom"), software1: A("software", 1), herramienta: A("herramienta"), gente: A("gente"), nunca: A("nunca"),
  entonces: A("entonces"), senior1: A("senior", 1), programar: A("programar"),
  primero1: A("primero", 1), problema1: A("problema", 1), fred: A("fred"), padres: A("padres"), n1986: A("1986"), dificil1: A("difícil", 1), construir: A("construir"),
  despues: A("después"), decidir2: A("decidir", 2), primero2: A("primero", 2), fuera: A("fuera"), cuesta: A("cuesta"),
  disenar: A("diseñar"), millones: A("millones"), romperse: A("romperse"),
  pero: A("pero"), nadie: A("nadie"), carrera: A("carrera"),
  martin: A("martin"), tonto: A("tonto"), maquina: A("máquina"), buenos2: A("buenos", 2), personas: A("personas"),
  hablar: A("hablar"), explicar: A("explicar"), documentacion: A("documentación"), revisar: A("revisar"),
  ken: A("ken"), unix: A("unix"), productivos: A("productivos"), tiro: A("tiró"), mil: A("mil"),
  vale: A("vale"), importa: A("importa"), porque: A("porque"), sintaxis: A("sintaxis"), tutorial: A("tutorial"), ia: A("ia"), segundos: A("segundos"),
  dificil2: A("difícil", 2), problema2: A("problema", 2), solucion: A("solución"),
  un: A("senior", 2) - 0.12, entrega: A("entrega"), riesgos: A("riesgos"),
  tu: A("y", 6) - 0.02, mejorando: A("mejorando"), demas: A("demás", 2),
  sigueme: A("sígueme"), nia: A("noticiasde.ia"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SKP: Record<string, [string, string, string]> = {
  gancho: ["#070a18", "#141a40", "#3a4a9a"],
  linus: ["#06101e", "#0f2c48", "#2f7fb0"],
  carmack: ["#140708", "#3a1012", "#a83a2e"],
  pregunta: ["#0c0a1d", "#1c1450", "#5a4ac8"],
  trabajo: ["#071410", "#0f3326", "#2f9a6a"],
  giro: ["#160612", "#3a0f2a", "#b03a7a"],
  respuesta: ["#0c0a1d", "#221a55", "#7a5ac8"],
  final: ["#07101a", "#123048", "#3aa0c8"],
};
const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
// foto real recortada en cuadrado con placa de nombre
const portrait = (ctx: Ctx, k: ImgKey, x: number, y: number, size: number, s: number, name: string, role: string, col: string, rot = -0.02) => {
  const im = IMGS[k];
  if (!im || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -size / 2, -size / 2, size, size, "#fff", OUT, 8, 14);
  ctx.drawImage(im, -size / 2, -size / 2, size, size);
  const g = ctx.createLinearGradient(0, size * 0.15, 0, size / 2);
  g.addColorStop(0, "rgba(10,12,22,0)"); g.addColorStop(1, "rgba(10,12,22,0.55)");
  ctx.fillStyle = g; ctx.fillRect(-size / 2, size * 0.15, size, size * 0.35);
  ctx.restore();
  ctx.save(); ctx.translate(x, y + size / 2 + 10); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `700 40px ${PIX}`;
  const w = Math.max(ctx.measureText(name).width + 60, 300);
  box(ctx, -w / 2, -40, w, 80, col, OUT, 6, 6);
  ctx.fillStyle = OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, 0, 2);
  ctx.restore();
  if (role) chip(ctx, role, x, y + size / 2 + 100 * s, s, "#11162a", "#dfe6ff", 28);
};
// nodos conectados (estructura de datos)
const dataGraph = (ctx: Ctx, x: number, y: number, s: number, t: number, p: number) => {
  if (s <= 0) return;
  const N: [number, number][] = [[0, -170], [-200, -40], [200, -40], [-280, 140], [-110, 150], [110, 150], [280, 140]];
  const E: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 5]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  E.forEach(([a, b], i) => {
    const q = clamp(p * E.length - i);
    if (q <= 0) return;
    const [x0, y0] = N[a], [x1, y1] = N[b];
    ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); ctx.stroke();
    ctx.strokeStyle = CYAN; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); ctx.stroke();
  });
  N.forEach(([nx, ny], i) => {
    const q = clamp(p * N.length - i * 0.8);
    if (q <= 0) return;
    ctx.save(); ctx.translate(nx, ny); ctx.scale(q, q);
    box(ctx, -46, -46, 92, 92, i === 0 ? YEL : "#20284c", OUT, 6, 8);
    ctx.fillStyle = i === 0 ? OUT : CYAN; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3 + i);
    ctx.fillRect(-20, -20, 40, 40);
    ctx.restore();
  });
  ctx.restore();
};
// llave inglesa
const wrench = (ctx: Ctx, x: number, y: number, s: number, rot = -0.6) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const shape = (c: string, e: number) => {
    ctx.fillStyle = c; ctx.fillRect(-22 - e, -20 - e, 44 + e * 2, 220 + e * 2);
    ctx.beginPath(); ctx.arc(0, -60, 70 + e, 0, Math.PI * 2); ctx.fill();
  };
  shape(OUT, 8); shape("#cfd6ea", 0);
  ctx.fillStyle = OUT; ctx.fillRect(-26, -150, 52, 90);
  ctx.restore();
};
const crowd = (ctx: Ctx, x: number, y: number, n: number, s: number, t: number) => {
  if (s <= 0) return;
  const cols = [CYAN, YEL, GRN, "#c88ae8", "#ff8a5c", "#5ec8ff"];
  for (let i = 0; i < n; i++) {
    const q = clamp(s * 1.4 - i * 0.06);
    if (q <= 0) continue;
    const px = x + (i - (n - 1) / 2) * 74, py = y + Math.sin(t * 4 + i) * 4 * q;
    person(ctx, px, py, 14 * q, cols[i % cols.length]);
  }
};
// usuarios que suben
const fmtN2 = (n: number) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
// lista con casillas
const todo = (ctx: Ctx, x: number, y: number, rows: [string, number, "ok" | "no" | ""][], t: number, s: number) => {
  if (s <= 0) return;
  rows.forEach(([lb, tc, kind], i) => {
    const q = pop(t, tc, 0.4) * s;
    if (q <= 0) return;
    const yy = y + i * 130;
    ctx.save(); ctx.translate(x, yy); ctx.scale(q, q);
    box(ctx, -400, -50, 800, 100, "#11162a", OUT, 6, 8);
    ctx.restore();
    ptxt(ctx, lb, x - 340 * q, yy, 40 * q, "#dfe6ff", 1, "left");
    if (kind === "ok") checkMark(ctx, x + 330 * q, yy, q * 0.7, GRN);
    if (kind === "no") crossMark(ctx, x + 330 * q, yy, q * 0.7);
  });
};
// papelera que se come líneas de código
const trash = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -80, -100, 160, 190, "#5a6380", OUT, 7, 6);
  box(ctx, -100, -130, 200, 34, "#7a8299", OUT, 7, 4);
  ctx.fillStyle = OUT; for (let i = 0; i < 3; i++) ctx.fillRect(-46 + i * 38, -70, 14, 130);
  ctx.restore();
};
// balanza de la pregunta final
const scale2 = (ctx: Ctx, x: number, y: number, s: number, t: number, l: string, r: string, tilt: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-16, -260, 32, 420); ctx.fillRect(-120, 150, 240, 30);
  ctx.fillStyle = "#cfd6ea"; ctx.fillRect(-8, -252, 16, 404);
  const a = tilt * 0.18 + Math.sin(t * 1.6) * 0.04;
  ctx.save(); ctx.translate(0, -250); ctx.rotate(a);
  ctx.fillStyle = OUT; ctx.fillRect(-330, -12, 660, 24); ctx.fillStyle = YEL; ctx.fillRect(-324, -6, 648, 12);
  ctx.restore();
  const side = (sx: number, lab: string, col: string) => {
    const py = -250 + Math.sin(a) * sx + 150;
    ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx * Math.cos(a), -250 + Math.sin(a) * sx); ctx.lineTo(sx - 110, py); ctx.moveTo(sx * Math.cos(a), -250 + Math.sin(a) * sx); ctx.lineTo(sx + 110, py); ctx.stroke();
    box(ctx, sx - 150, py, 300, 40, col, OUT, 6, 8);
    ctx.font = `700 34px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = OUT; ctx.fillText(lab, sx + 3, py - 40 + 3); ctx.fillStyle = "#fff"; ctx.fillText(lab, sx, py - 40);
  };
  side(-300, l, CYAN); side(300, r, GRN);
  ctx.restore();
};
// barra de comentario que se escribe sola
const commentBar = (ctx: Ctx, x: number, y: number, s: number, t: number, t0: number, txt: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -420, -50, 840, 100, 50); ctx.fillStyle = "#f2f4fb"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
  const n = Math.max(0, Math.floor((t - t0) * 16));
  const shown = txt.slice(0, n);
  ctx.font = `700 34px ${SANS}`; ctx.fillStyle = "#2b3358"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(shown || "Añade un comentario...", -370, 2);
  if (Math.floor(t * 3) % 2 === 0 && shown) { const w = ctx.measureText(shown).width; ctx.fillRect(-370 + w + 4, -20, 4, 40); }
  ctx.restore();
};
// móvil final con el perfil (avatar = mascota)
const followPhone = (ctx: Ctx, x: number, y: number, s: number, t: number, pressed: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 50;
  rr(ctx, -250, -420, 500, 840, 56); ctx.fillStyle = "#0b0e18"; ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 6; ctx.strokeStyle = "#3a4466"; ctx.stroke();
  rr(ctx, -228, -398, 456, 796, 42); ctx.fillStyle = "#111522"; ctx.fill();
  rr(ctx, -60, -386, 120, 26, 13); ctx.fillStyle = "#000"; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(-120, -240, 78, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(-200, -320, -40, -160); g.addColorStop(0, "#ffd9ec"); g.addColorStop(1, "#cfe8ff"); ctx.fillStyle = g; ctx.fillRect(-200, -320, 160, 160);
  mascot(ctx, { x: -120, y: -150, s: 0.1, t, dir: 1, aura: 0, bob: false, ...GEST.wave(t) });
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = "#d62976"; ctx.beginPath(); ctx.arc(-120, -240, 84, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `800 34px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("noticiasde.ia", -18, -268);
  ctx.font = `600 24px ${SANS}`; ctx.fillStyle = "#aab3d6"; ctx.fillText("Tech e IA explicada fácil", -18, -222);
  const by = pressed ? 4 : 0;
  rr(ctx, -196, -120 + by, 392, 92, 20); ctx.fillStyle = pressed ? "#2b3358" : "#3A76F0"; ctx.fill();
  ctx.font = `800 40px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(pressed ? "Siguiendo" : "Seguir", 0, -72 + by);
  for (let i = 0; i < 6; i++) { const cx = -142 + (i % 3) * 142, cy = 90 + Math.floor(i / 3) * 176; rr(ctx, cx - 66, cy - 82, 132, 164, 10); ctx.fillStyle = [YEL, CYAN, "#7a5ac8", GRN, "#5ec8ff", RED][i] + "aa"; ctx.fill(); }
  ctx.restore();
};
const cursorArrow = (ctx: Ctx, x: number, y: number, s: number, down: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (down ? 0.9 : 1), s * (down ? 0.9 : 1));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.lineTo(18, 54); ctx.lineTo(30, 82); ctx.lineTo(42, 76); ctx.lineTo(30, 50); ctx.lineTo(54, 50); ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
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
// plano de la app que se dibuja (decidir qué construir)
const plan = (ctx: Ctx, x: number, y: number, s: number, t: number, p: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -400, -260, 800, 520, "#1c4a8a", OUT, 8, 10);
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2;
  for (let gx = -380; gx < 400; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, -250); ctx.lineTo(gx, 250); ctx.stroke(); }
  for (let gy = -240; gy < 260; gy += 40) { ctx.beginPath(); ctx.moveTo(-390, gy); ctx.lineTo(390, gy); ctx.stroke(); }
  const R: [number, number, number, number][] = [[-340, -210, 680, 70], [-340, -110, 200, 310], [-110, -110, 450, 140], [-110, 60, 210, 140], [130, 60, 210, 140]];
  ctx.strokeStyle = "#dfe9ff"; ctx.lineWidth = 6; ctx.setLineDash([18, 10]);
  R.forEach(([rx, ry, rw, rh], i) => {
    const q = clamp(p * R.length - i);
    if (q <= 0) return;
    ctx.globalAlpha = q; ctx.strokeRect(rx, ry, rw * q, rh);
  });
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  ctx.restore();
  void t;
};
const JS: [string, string][] = [
  ["function deploy(app) {", CYAN], ["  const cfg = load(env);", "#dfe6ff"], ["  for (const s of servers)", "#dfe6ff"], ["    s.push(app, cfg);", GRN],
  ["  return ok;", YEL], ["}", CYAN], ["if (users > 1e6) scale();", "#dfe6ff"], ["log('listo');", GRN],
];
const BAD: [string, string][] = [
  ["if (x == 1) { ... }", "#dfe6ff"], ["if (x == 2) { ... }", "#dfe6ff"], ["if (x == 3) { ... }", "#dfe6ff"], ["if (x == 4) { ... }", "#dfe6ff"],
  ["if (x == 5) { ... }", "#dfe6ff"], ["if (x == 6) { ... }", RED],
];

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const B = {
    linus: tt.linus - 0.1, carmack: tt.john - 0.1, q1: tt.entonces - 0.1, brooks: tt.primero1 - 0.1, decidir: tt.despues - 0.1,
    disenar: tt.disenar - 0.1, giro: tt.pero - 0.1, fowler: tt.martin - 0.1, lista: tt.hablar - 0.1, ken: tt.ken - 0.1,
    q2: tt.vale - 0.1, ans: tt.porque - 0.1, dificil: tt.dificil2 - 0.1, mide: tt.un, tu: tt.tu, cta: tt.sigueme - 0.1,
  };
  const sc = t < B.linus ? "gancho" : t < B.carmack ? "linus" : t < B.q1 ? "carmack" : t < B.brooks ? "pregunta" : t < B.giro ? "trabajo"
    : t < B.q2 ? "giro" : t < B.cta ? "respuesta" : "final";
  const cuts = Object.values(B);
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  // tranquilo: sin sacudidas, solo una respiración lenta de cámara
  const breathe = 1 + 0.01 * Math.sin(t * 0.5);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2, -H / 2);
  drawSky(ctx, SKP[sc], t, 0, 1);
  skyline(ctx, t, sc === "carmack" || sc === "giro" ? RED : sc === "trabajo" ? GRN : CYAN, 0.55);
  drawGround(ctx, sc === "linus" ? 1 : sc === "carmack" || sc === "giro" ? 2 : sc === "trabajo" ? 3 : 0);
  rain(ctx, t, 0.3);

  const W2 = (a: number, b: number, d = 0.25) => pop(t, a, 0.4) * out(t, b, d); // aparece en a y se va en b

  // ===== 1. GANCHO =====
  if (t < B.linus + 0.3) {
    const k = out(t, B.linus);
    const s = pop(t, 0, 0.25) * k;
    codeWin(ctx, 110, 470, 860, 520, "senior.js", JS, s, t, 0, { cps: 5, size: 32 });
    if (t > tt.separa) {
      const q = pop(t, tt.separa - 0.1) * k;
      ctx.save(); ctx.globalAlpha = 0.5 * q; ctx.fillStyle = "#0b0d14"; ctx.fillRect(110, 470, 860, 520); ctx.restore();
    }
    if (t > tt.codigo1 - 0.1) stamp(ctx, "NO ES EL CODIGO", 540, 1180, t, tt.codigo1 - 0.1, RED, -0.08, 62);
    pixelTitle(ctx, "LOS SENIORS", "LO CONFIRMAN", 200, pop(t, 0, 0.25) * k, "#ffffff", YEL);
  }
  // ===== 2. LINUS =====
  if (t > B.linus - 0.1 && t < B.carmack + 0.3) {
    const k = out(t, B.carmack);
    const p1 = out(t, tt.malos - 0.1);
    portrait(ctx, "torvalds", 540, 760, 520, pop(t, B.linus, 0.45) * k * p1, "LINUS TORVALDS", "", CYAN);
    if (t > tt.linux - 0.1) chip(ctx, "CREADOR DE LINUX", 540, 1180, pop(t, tt.linux - 0.1) * k * p1, YEL, OUT, 40);
    if (t > tt.malos - 0.2) {
      const q = W2(tt.malos - 0.2, B.carmack);
      const bad = out(t, tt.buenos1 - 0.05, 0.3);
      // malos: líneas de código
      codeWin(ctx, 110, 560, 860, 360, "malo.js", BAD, q * bad, t, tt.malos - 0.2, { cps: 14, size: 32, bar: "#7a1a1f" });
      if (t > tt.malos) crossMark(ctx, 900, 560, pop(t, tt.preocupan) * bad * q);
      // buenos: estructuras de datos
      if (t > tt.buenos1 - 0.2) {
        dataGraph(ctx, 540, 800, pop(t, tt.buenos1 - 0.2) * q * 1.1, t, clamp((t - tt.buenos1 + 0.1) / 1.6));
        if (t > tt.estructuras + 0.6) checkMark(ctx, 900, 560, pop(t, tt.estructuras + 0.6) * q, GRN);
      }
    }
    const tq = t < tt.malos - 0.1 ? 0 : t < tt.buenos1 - 0.1 ? 1 : 2;
    if (tq === 0) pixelTitle(ctx, "LINUS", "TORVALDS", 200, pop(t, B.linus) * k, "#ffffff", CYAN);
    else if (tq === 1) pixelTitle(ctx, "LOS MALOS:", "EL CODIGO", 200, pop(t, tt.malos - 0.1) * k, "#ffffff", RED);
    else pixelTitle(ctx, "LOS BUENOS:", "LOS DATOS", 200, pop(t, tt.buenos1 - 0.1) * k, "#ffffff", GRN);
  }
  // ===== 3. CARMACK =====
  if (t > B.carmack - 0.1 && t < B.q1 + 0.3) {
    const k = out(t, B.q1);
    const p1 = out(t, tt.software1 - 0.1);
    portrait(ctx, "carmack", 540, 760, 520, pop(t, B.carmack, 0.45) * k * p1, "JOHN CARMACK", "", RED, 0.02);
    if (t > tt.doom - 0.1) chip(ctx, "CREADOR DE DOOM", 540, 1180, pop(t, tt.doom - 0.1) * k * p1, RED, "#fff", 40);
    if (t > tt.software1 - 0.2) {
      const q = W2(tt.software1 - 0.2, B.q1);
      laptop(ctx, 300, 1010, q * 1.1, t);
      wrench(ctx, 300, 560, pop(t, tt.herramienta - 0.1) * q * 1.1);
      arrow(ctx, 470, 800, 650, 800, clamp((t - tt.ayudar + 0.1) / 0.4) * q, GRN);
      crowd(ctx, 830, 960, 4, pop(t, tt.gente - 0.3) * q, t);
      if (t > tt.nunca - 0.05) stamp(ctx, "NUNCA LO ENTENDIERON", 540, 1180, t, tt.nunca - 0.05, RED, -0.06, 46);
    }
    if (t < tt.software1 - 0.1) pixelTitle(ctx, "JOHN", "CARMACK", 200, pop(t, B.carmack) * k, "#ffffff", RED);
    else pixelTitle(ctx, "EL SOFTWARE", "ES UNA HERRAMIENTA", 200, pop(t, tt.software1 - 0.1) * k, "#ffffff", YEL);
  }
  // ===== 4. PREGUNTA =====
  if (t > B.q1 - 0.1 && t < B.brooks + 0.3) {
    const k = out(t, B.brooks);
    questionBlock(ctx, 540, 560, pop(t, B.q1) * k * 2.4, t);
    hacker(ctx, 540, 1300, pop(t, tt.senior1 - 0.2) * k * 2.4, t, CYAN);
    if (t > tt.programar) chip(ctx, "¿TODO EL DIA?", 540, 1380, pop(t, tt.programar) * k, YEL, OUT, 40);
    pixelTitle(ctx, "¿QUE HACE", "UN SENIOR?", 200, pop(t, B.q1) * k, "#ffffff", YEL);
  }
  // ===== 5. BROOKS: ENTENDER EL PROBLEMA =====
  if (t > B.brooks - 0.1 && t < B.decidir + 0.3) {
    const k = out(t, B.decidir);
    const p0 = out(t, tt.fred - 0.1);
    const p1 = out(t, tt.dificil1 - 0.15);
    if (t < tt.fred + 0.1) {
      const q = pop(t, B.brooks) * k * p0;
      crowd(ctx, 540, 1100, 1, q * 2.2, t);
      questionBlock(ctx, 540, 720, q * 2.2, t);
    }
    if (t > tt.fred - 0.2 && t < tt.dificil1) {
      const q = pop(t, tt.fred - 0.2, 0.45) * k * p1;
      portrait(ctx, "brooks", 540, 740, 480, q, "FRED BROOKS", "", YEL, -0.02);
      if (t > tt.padres) chip(ctx, "PADRE DE LA INGENIERIA", 540, 1120, pop(t, tt.padres) * k * p1, "#11162a", "#dfe6ff", 32);
      if (t > tt.n1986 - 0.1) calendar(ctx, 870, 1030, pop(t, tt.n1986 - 0.1) * k * p1 * 0.8, "AÑO", "1986", RED);
    }
    if (t > tt.dificil1 - 0.2) {
      const q = W2(tt.dificil1 - 0.2, B.decidir);
      plan(ctx, 540, 800, q, t, clamp((t - tt.dificil1 + 0.1) / 1.6));
      if (t > tt.construir - 0.1) stamp(ctx, "¿QUE CONSTRUIR?", 540, 1180, t, tt.construir - 0.1, YEL, -0.06, 56);
    }
    if (t < tt.dificil1 - 0.1) pixelTitle(ctx, "1. ENTENDER", "EL PROBLEMA", 200, pop(t, B.brooks) * k, "#ffffff", GRN);
    else pixelTitle(ctx, "LO MAS DIFICIL", "DECIDIR QUE HACER", 200, pop(t, tt.dificil1 - 0.1) * k, "#ffffff", YEL);
  }
  // ===== 6. DECIDIR =====
  if (t > B.decidir - 0.1 && t < B.disenar + 0.3) {
    const k = out(t, B.disenar);
    todo(ctx, 540, 640, [["LOGIN", tt.primero2 - 0.1, "ok"], ["PAGOS", tt.primero2 + 0.25, "ok"], ["MODO OSCURO", tt.fuera - 0.2, "no"]], t, k);
    if (t > tt.cuesta - 0.2) {
      const q = pop(t, tt.cuesta - 0.2) * k;
      bar(ctx, 160, 1130, 760, clamp((t - tt.cuesta + 0.1) / 0.6) * 0.72, YEL, "COSTE", "", q);
    }
    pixelTitle(ctx, "2. DECIDIR", "QUE VA PRIMERO", 200, pop(t, B.decidir) * k, "#ffffff", YEL);
  }
  // ===== 7. DISEÑAR =====
  if (t > B.disenar - 0.1 && t < B.giro + 0.3) {
    const k = out(t, B.giro);
    for (let i = 0; i < 6; i++) server(ctx, 250 + (i % 3) * 290, 640 + Math.floor(i / 3) * 260, pop(t, B.disenar + i * 0.07) * k, t, { ok: t > tt.romperse ? 1 : 0 });
    if (t > tt.millones - 0.2) {
      const q = pop(t, tt.millones - 0.2) * k;
      const v = lerp(0, 1000000, easeOut(clamp((t - tt.millones + 0.2) / 1.0)));
      ctx.save(); ctx.translate(540, 1180); ctx.scale(q, q); box(ctx, -330, -70, 660, 140, "#11162a", OUT, 8, 10); ctx.restore();
      ptxt(ctx, fmtN2(v), 470, 1180, 66 * q, YEL);
      person(ctx, 780, 1210, 12 * q, CYAN);
    }
    pixelTitle(ctx, "3. DISEÑAR", "QUE AGUANTE", 200, pop(t, B.disenar) * k, "#ffffff", CYAN);
  }
  // ===== 8. RE-GANCHO =====
  if (t > B.giro - 0.1 && t < B.fowler + 0.3) {
    const k = out(t, B.fowler);
    if (t < B.giro + 0.5) { ctx.save(); ctx.globalAlpha = 0.18 * (1 - fade(t, B.giro, 0.5)); ctx.fillStyle = "#b03a7a"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    lock(ctx, 540, 900, pop(t, B.giro, 0.5) * k * 1.6, YEL);
    if (t > tt.carrera - 0.1) chip(ctx, "NO SALE EN LA CARRERA", 540, 1180, pop(t, tt.carrera - 0.1) * k, "#b03a7a", "#fff", 40);
    pixelTitle(ctx, "LO QUE NADIE", "TE CUENTA", 200, pop(t, B.giro) * k, "#ffffff", "#ff7ac0");
  }
  // ===== 9. FOWLER =====
  if (t > B.fowler - 0.1 && t < B.lista + 0.3) {
    const k = out(t, B.lista);
    const p1 = out(t, tt.tonto - 0.15);
    portrait(ctx, "fowler", 540, 760, 500, pop(t, B.fowler, 0.45) * k * p1, "MARTIN FOWLER", "", "#ff7ac0", 0.02);
    if (t > tt.tonto - 0.2) {
      const q = W2(tt.tonto - 0.2, B.lista);
      const m = out(t, tt.buenos2 - 0.05, 0.3);
      cpu(ctx, 540, 780, q * m * 1.3, t);
      if (t > tt.maquina) chip(ctx, "SOLO LA MAQUINA", 540, 1100, pop(t, tt.maquina) * q * m, RED, "#fff", 38);
      if (t > tt.buenos2 - 0.2) {
        crowd(ctx, 540, 960, 6, pop(t, tt.buenos2 - 0.2) * q * 1.2, t);
        if (t > tt.personas) { chip(ctx, "LAS PERSONAS", 540, 1100, pop(t, tt.personas) * q, GRN, OUT, 38); checkMark(ctx, 540, 620, pop(t, tt.personas) * q, GRN); }
      }
    }
    if (t < tt.tonto - 0.1) pixelTitle(ctx, "MARTIN", "FOWLER", 200, pop(t, B.fowler) * k, "#ffffff", "#ff7ac0");
    else pixelTitle(ctx, "CODIGO PARA", "PERSONAS", 200, pop(t, tt.tonto - 0.1) * k, "#ffffff", GRN);
  }
  // ===== 10. LISTA =====
  if (t > B.lista - 0.1 && t < B.ken + 0.3) {
    const k = out(t, B.ken);
    todo(ctx, 540, 600, [["HABLAR", tt.hablar - 0.05, "ok"], ["EXPLICAR", tt.explicar - 0.05, "ok"], ["DOCUMENTAR", tt.documentacion - 0.05, "ok"], ["REVISAR", tt.revisar - 0.05, "ok"]], t, k);
    pixelTitle(ctx, "EL TRABAJO", "DE VERDAD", 200, pop(t, B.lista) * k, "#ffffff", YEL);
  }
  // ===== 11. KEN THOMPSON =====
  if (t > B.ken - 0.1 && t < B.q2 + 0.3) {
    const k = out(t, B.q2);
    const p1 = out(t, tt.productivos - 0.15);
    portrait(ctx, "thompson", 540, 760, 500, pop(t, B.ken, 0.45) * k * p1, "KEN THOMPSON", "", GRN, -0.02);
    if (t > tt.unix - 0.1) chip(ctx, "CREADOR DE UNIX", 540, 1170, pop(t, tt.unix - 0.1) * k * p1, GRN, OUT, 40);
    if (t > tt.productivos - 0.2) {
      const q = W2(tt.productivos - 0.2, B.q2);
      const del = clamp((t - tt.tiro) / 0.8);
      ctx.save(); ctx.globalAlpha = 1 - del * 0.85;
      codeWin(ctx, 110, 520, 600, 520, "viejo.c", BAD, q, t, tt.productivos - 0.2, { cps: 14, size: 28 });
      ctx.restore();
      trash(ctx, 840, 900, pop(t, tt.tiro - 0.3) * q * 1.1);
      if (t > tt.mil - 0.1) stamp(ctx, "-1.000 LINEAS", 540, 1180, t, tt.mil - 0.1, GRN, -0.06, 64);
    }
    if (t < tt.productivos - 0.1) pixelTitle(ctx, "KEN", "THOMPSON", 200, pop(t, B.ken) * k, "#ffffff", GRN);
    else pixelTitle(ctx, "SU MEJOR DIA:", "BORRAR CODIGO", 200, pop(t, tt.productivos - 0.1) * k, "#ffffff", GRN);
  }
  // ===== 12. ¿POR QUÉ AHORA? =====
  if (t > B.q2 - 0.1 && t < B.ans + 0.3) {
    const k = out(t, B.ans);
    questionBlock(ctx, 540, 800, pop(t, B.q2) * k * 3.2, t);
    pixelTitle(ctx, "¿Y POR QUE", "IMPORTA AHORA?", 200, pop(t, B.q2) * k, "#ffffff", YEL);
  }
  // ===== 13. LA SINTAXIS LA REGALAN =====
  if (t > B.ans - 0.1 && t < B.dificil + 0.3) {
    const k = out(t, B.dificil);
    browser(ctx, 110, 480, 860, 300, "youtube.com/tutorial-sintaxis", pop(t, tt.sintaxis - 0.2) * k, 0, t);
    if (t > tt.ia - 0.3) {
      const q = pop(t, tt.ia - 0.3) * k;
      robot(ctx, 300, 1250, 12 * q, t, 1);
      codeWin(ctx, 460, 860, 520, 330, "ia.js", JS, q, t, tt.ia, { cps: 18, size: 26 });
      if (t > tt.segundos - 0.1) chip(ctx, "2 SEGUNDOS", 720, 1250, pop(t, tt.segundos - 0.1) * k, YEL, OUT, 40);
    }
    pixelTitle(ctx, "LA SINTAXIS", "ES LO FACIL", 200, pop(t, B.ans) * k, "#ffffff", CYAN);
  }
  // ===== 14. LO DIFÍCIL =====
  if (t > B.dificil - 0.1 && t < B.mide + 0.3) {
    const k = out(t, B.mide);
    questionBlock(ctx, 260, 860, pop(t, tt.problema2 - 0.2) * k * 2.2, t);
    arrow(ctx, 400, 860, 660, 860, clamp((t - tt.solucion + 0.4) / 0.5) * k, GRN);
    checkMark(ctx, 820, 860, pop(t, tt.solucion) * k * 1.6, GRN);
    pixelTitle(ctx, "LO DIFICIL:", "ENTENDER", 200, pop(t, B.dificil) * k, "#ffffff", YEL);
  }
  // ===== 15. CÓMO SE MIDE =====
  if (t > B.mide - 0.1 && t < B.tu + 0.3) {
    const k = out(t, B.tu);
    const q = pop(t, B.mide) * k;
    bar(ctx, 160, 700, 760, 0.9, "#5a6380", "LINEAS DE CODIGO", "", q);
    if (t > tt.entrega - 0.5) crossMark(ctx, 900, 640, pop(t, tt.entrega - 0.5) * k * 0.8);
    bar(ctx, 160, 940, 760, clamp((t - tt.entrega + 0.1) / 0.6) * 0.85, GRN, "RESULTADOS", "", pop(t, tt.entrega - 0.2) * k);
    bar(ctx, 160, 1140, 760, clamp((t - tt.riesgos + 0.1) / 0.6) * 0.8, CYAN, "RIESGOS EVITADOS", "", pop(t, tt.riesgos - 0.2) * k);
    pixelTitle(ctx, "ASI SE MIDE", "UN SENIOR", 200, pop(t, B.mide) * k, "#ffffff", GRN);
  }
  // ===== 16. PREGUNTA FINAL =====
  if (t > B.tu - 0.1 && t < B.cta + 0.3) {
    const k = out(t, B.cta);
    scale2(ctx, 540, 1000, pop(t, B.tu) * k, t, "CODIGO", "TODO LO DEMAS", clamp((t - tt.demas + 0.6) / 0.6) * 1);
    commentBar(ctx, 540, 1240, pop(t, tt.mejorando) * k, t, tt.mejorando + 0.3, "Todo lo demás");
    pixelTitle(ctx, "¿Y TU EN QUE", "ESTAS MEJORANDO?", 200, pop(t, B.tu) * k, "#ffffff", YEL);
  }
  // ===== CTA =====
  if (t > B.cta - 0.1) {
    const kf = pop(t, B.cta, 0.45);
    pixelTitle(ctx, "SIGUEME EN", "NOTICIASDE.IA", 200, kf, "#ffffff", CYAN);
    const pt = tt.nia + 0.35;
    followPhone(ctx, 540, 920, pop(t, B.cta, 0.55) * 0.9, t, t > pt);
    if (t > pt - 0.6) { const q = easeInOut(clamp((t - pt + 0.6) / 0.5)); cursorArrow(ctx, lerp(860, 560, q), lerp(1250, 850, q), kf, t > pt && t < pt + 0.15); }
  }

  // ===== mascota (entra con el gancho ya en pantalla, cambia de lado en cada bloque) =====
  const m0 = tt.linus;
  if (t >= m0 - 0.3 && t < B.cta) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.6));
    const blocks = [B.carmack, B.q1, B.brooks, B.giro, B.lista, B.q2, B.mide, B.tu];
    const kb = blocks.filter((b) => t >= b).length;
    const isLeft = (q: number) => q % 2 === 1;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.5));
    const xT = (l: boolean) => (l ? 95 : 985);
    const xNow = kb === 0 ? lerp(1200, 985, inP) : lerp(xT(isLeft(kb - 1)), xT(isLeft(kb)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t > B.q1 && t < B.brooks) g = GEST.shrug(t);
    else if (t > B.q2 && t < B.ans) g = GEST.shrug(t);
    else if ([tt.nunca, tt.construir, tt.personas, tt.mil, tt.riesgos].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if (t > B.tu) g = GEST.cheer(t);
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow, y: GROUND + 8, s: 0.2, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.6 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.3);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.12 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  if (t < B.cta) captions(ctx, t);
};

export const loadPrImgs = () =>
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
export { portrait, IMGS as PR_IMGS };

export const ProgramarReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadPrImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/programar-no-es-solo-codigo.wav")} /> : null}
    </AbsoluteFill>
  );
};
