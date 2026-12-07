// Reel "De hacer trampas a ser hacker" (Cheat Engine, 2026-11-28), voz Emilio, Gotham hacker cañero. Base: src/programar/ProgramarReel.tsx.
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
import WORDS from "./ce_words_adnan.json";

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
const IMG_FILES = { ce: "logos/cheat/celogo.png", defcon: "logos/cheat/defcon.png" };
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
const KEYS = new Set(["logo", "100", "85", "999", "20", "12", "trampas", "hackear", "cheat", "engine", "cien", "ochenta", "cinco", "uno", "novecientos", "noventa", "nueve", "inmortal", "memoria", "malware", "bestia", "manfred", "veinte", "doce", "billones", "2017", "def", "con", "defcon", "ciberseguridad", "mismo", "punteros", "inversa", "anticheat", "antivirus", "tramposo", "aprendiz", "noticiasdeia"]);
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
  void o.logo;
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

// ======================= DE HACER TRAMPAS A SER HACKER =======================
const T = () => ({
  trampas: A("trampas"), hackear: A("hackear"), abrias: A("abrías"), cheat1: A("cheat", 1), buscabas1: A("buscabas", 1), cien: A("100"),
  pegaban: A("pegaban"), ochenta: A("85"), miles: A("miles"), quedaba: A("quedaba"), uno: A("uno"), cambiabas: A("cambiabas"), novecientos: A("999"), inmortal: A("inmortal"),
  pero: A("eso", 1), hacias: A("hacías", 1), podriamos: A("podríamos"), nombre: A("nombre"), memoria: A("memoria"), programa: A("programa"), primero: A("primero"), analista: A("analista"), malware: A("malware"),
  aqui: A("aquí"), bestia: A("bestia"), manfred: A("manfred"), veinte: A("20"), online: A("online"), acumular: A("acumular"), doce: A("12"), monedas: A("monedas"),
  n2017: A("2017"), defcon: A("defcon"), vegas: A("vegas"), hoy: A("hoy"), investigador: A("investigador"), mismas: A("mismas"),
  porque: A("porque"), saltarse: A("saltarse"), protegerlo: A("protegerlo"), mismo: A("mismo"),
  punteros: A("punteros"), inversa: A("inversa"), anticheat: A("anticheat"), antivirus: A("antivirus"),
  tramposo: A("tramposo"), aprendiz: A("aprendiz"), rompiste: A("rompiste"), comentarios: A("comentarios"),
  sigueme: A("sígueme"), nia: A("noticiasde.ia"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SKC: Record<string, [string, string, string]> = {
  gancho: ["#070a18", "#141a40", "#3a4a9a"],
  scan: ["#06101e", "#0f2c48", "#2f7fb0"],
  nombre: ["#071410", "#0f3326", "#2f9a6a"],
  giro: ["#160606", "#4a0f14", "#c8342e"],
  defcon: ["#0c0a1d", "#1c1450", "#5a4ac8"],
  hoy: ["#07101a", "#123048", "#3aa0c8"],
  mismo: ["#160612", "#3a0f2a", "#b03a7a"],
  final: ["#0c0a1d", "#221a55", "#7a5ac8"],
};

// ventana del juego: personaje pixel con barra de vida
const gameWin = (ctx: Ctx, x: number, y: number, w: number, h: number, s: number, t: number, hp: string, hpFrac: number, o: { hit?: number; gold?: number; title?: string } = {}) => {
  if (!win(ctx, x, y, w, h, o.title ?? "game.exe", s, { bg: "#1a2a1a", bar: "#2b3358" })) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.beginPath(); ctx.rect(x + 6, y + 46, w - 12, h - 52); ctx.clip();
  // escenario: cielo noche + suelo
  const g = ctx.createLinearGradient(0, y + 46, 0, y + h); g.addColorStop(0, "#1b2450"); g.addColorStop(1, "#3a2a5a");
  ctx.fillStyle = g; ctx.fillRect(x, y + 46, w, h);
  ctx.fillStyle = "#2f6a2f"; ctx.fillRect(x, y + h - 70, w, 70); ctx.fillStyle = "#1f4a1f"; ctx.fillRect(x, y + h - 70, w, 10);
  // héroe
  const hx = x + w * 0.3, hy = y + h - 70;
  const hit = o.hit ?? 0;
  const px = 9;
  ctx.save(); ctx.translate(hit > 0 && hit < 1 ? Math.sin(t * 70) * 8 : 0, 0);
  ctx.fillStyle = OUT; ctx.fillRect(hx - px * 3.5, hy - px * 13, px * 7, px * 13);
  ctx.fillStyle = (o.gold ?? 0) > 0.5 ? YEL : "#d9a07a"; ctx.fillRect(hx - px * 2.5, hy - px * 12, px * 5, px * 4);
  ctx.fillStyle = (o.gold ?? 0) > 0.5 ? "#ffef9a" : CYAN; ctx.fillRect(hx - px * 2.5, hy - px * 8, px * 5, px * 5);
  ctx.fillStyle = "#3a3a6a"; ctx.fillRect(hx - px * 2.5, hy - px * 3, px * 2, px * 3); ctx.fillRect(hx + px * 0.5, hy - px * 3, px * 2, px * 3);
  ctx.fillStyle = OUT; ctx.fillRect(hx - px, hy - px * 11, px, px); ctx.fillRect(hx + px, hy - px * 11, px, px);
  ctx.restore();
  if (hit > 0 && hit < 1) { ctx.globalAlpha = 1 - hit; ctx.fillStyle = RED; ctx.fillRect(x, y + 46, w, h); ctx.globalAlpha = 1; }
  // enemigo
  const ex = x + w * 0.72;
  ctx.fillStyle = OUT; ctx.fillRect(ex - 50, hy - 100, 100, 100);
  ctx.fillStyle = "#8a2a3a"; ctx.fillRect(ex - 42, hy - 92, 84, 84);
  ctx.fillStyle = YEL; ctx.fillRect(ex - 28, hy - 70, 14, 14); ctx.fillRect(ex + 14, hy - 70, 14, 14);
  // barra de vida
  ctx.fillStyle = OUT; ctx.fillRect(x + 26, y + 64, w - 52, 50);
  ctx.fillStyle = "#3a0f16"; ctx.fillRect(x + 32, y + 70, w - 64, 38);
  ctx.fillStyle = (o.gold ?? 0) > 0.5 ? YEL : hpFrac < 0.9 ? "#ff8a3a" : GRN; ctx.fillRect(x + 32, y + 70, (w - 64) * clamp(hpFrac), 38);
  ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x + 32, y + 70, (w - 64) * clamp(hpFrac), 8);
  ptxt(ctx, `VIDA ${hp}`, x + 46, y + 90, 30, "#fff", 1, "left");
  ctx.restore();
};

// ventana de Cheat Engine: valor buscado + direcciones encontradas
const ceWin = (ctx: Ctx, x: number, y: number, w: number, h: number, s: number, t: number, value: string, found: string, rows: [string, string][], hl: number) => {
  if (!win(ctx, x, y, w, h, "Cheat Engine", s, { bg: "#e9ecf5", bar: "#1d3a6a" })) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  // logo real
  const im = IMGS.ce;
  if (im) ctx.drawImage(im, x + w - 120, y + 62, 92, 92);
  ctx.font = `700 26px ${MONO}`; ctx.fillStyle = "#2b3358"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("Value:", x + 30, y + 92);
  box(ctx, x + 150, y + 66, 300, 54, "#fff", OUT, 4, 0);
  mono(ctx, value, x + 168, y + 94, 32, "#1d3a6a");
  ctx.fillStyle = "#2b3358"; ctx.font = `700 26px ${MONO}`; ctx.fillText(`Found: ${found}`, x + 30, y + 152);
  // tabla
  box(ctx, x + 24, y + 186, w - 48, h - 210, "#fff", OUT, 4, 0);
  ctx.fillStyle = "#cfd6ea"; ctx.fillRect(x + 28, y + 190, w - 56, 40);
  mono(ctx, "Address", x + 44, y + 210, 24, "#2b3358"); mono(ctx, "Value", x + w * 0.62, y + 210, 24, "#2b3358");
  rows.forEach(([a, v], i) => {
    const yy = y + 254 + i * 44;
    if (yy > y + h - 40) return;
    if (i === 0 && hl > 0) { ctx.globalAlpha = hl * (0.55 + 0.45 * Math.sin(t * 9)); ctx.fillStyle = "#3a76f0"; ctx.fillRect(x + 28, yy - 20, w - 56, 40); ctx.globalAlpha = 1; }
    mono(ctx, a, x + 44, yy, 26, i === 0 && hl > 0 ? "#fff" : "#2b3358");
    mono(ctx, v, x + w * 0.62, yy, 26, i === 0 && hl > 0 ? "#fff" : "#2b3358");
  });
  ctx.restore();
};

// volcado hexadecimal de memoria
const hexDump = (ctx: Ctx, x: number, y: number, w: number, h: number, s: number, t: number, t0: number, hlRow: number) => {
  if (!win(ctx, x, y, w, h, "memoria", s, { bg: "#0f1428", bar: "#1f4a36" })) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.beginPath(); ctx.rect(x + 8, y + 50, w - 16, h - 58); ctx.clip();
  const r = rng(11);
  const scroll = Math.max(0, t - t0) * 60;
  for (let i = 0; i < 14; i++) {
    const yy = y + 90 + i * 40 - (scroll % 40);
    const row = i + Math.floor(scroll / 40);
    const addr = (0x1a2f3c00 + row * 16).toString(16).toUpperCase();
    mono(ctx, addr, x + 26, yy, 24, "#5a6380");
    let bytes = "";
    const rr2 = rng(row * 13 + 7);
    for (let b = 0; b < 8; b++) bytes += Math.floor(rr2() * 256).toString(16).padStart(2, "0").toUpperCase() + " ";
    mono(ctx, bytes, x + 200, yy, 24, row % 5 === hlRow ? YEL : GRN);
  }
  void r;
  ctx.restore();
};

// cadena de punteros: base -> puntero -> vida
const pointerChain = (ctx: Ctx, y: number, s: number, t: number, t0: number) => {
  if (s <= 0) return;
  const nodes: [string, string, string][] = [["game.exe", "+0x1F0", CYAN], ["PTR", "+0x48", "#c88ae8"], ["VIDA", "999", YEL]];
  nodes.forEach(([a, b, col], i) => {
    const q = pop(t, t0 + i * 0.25, 0.4) * s;
    if (q <= 0) return;
    const cy = y + i * 230;
    ctx.save(); ctx.translate(540, cy); ctx.scale(q, q);
    box(ctx, -260, -70, 520, 140, "#11162a", OUT, 7, 10);
    ctx.fillStyle = col; ctx.fillRect(-260, -70, 16, 140);
    ctx.restore();
    ptxt(ctx, a, 540 - 200 * q, cy, 44 * q, col, 1, "left");
    mono(ctx, b, 540 + 220 * q, cy, 34 * q, "#dfe6ff", q, "right");
    if (i > 0) arrow(ctx, 540, cy - 230 + 80, 540, cy - 80, clamp((t - t0 - i * 0.25 + 0.15) / 0.3) * s, col);
  });
};

// tarjeta de charla de DEF CON
const talkCard = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.02);
  box(ctx, -420, -150, 840, 300, "#0b0e18", OUT, 8, 14);
  ctx.strokeStyle = "#47d16a"; ctx.lineWidth = 4; ctx.strokeRect(-404, -134, 808, 268);
  ctx.restore();
  mono(ctx, "DEF CON 25 · 2017 · TRACK 3", x - 380 * s, y - 90 * s, 26 * s, GRN, s);
  ptxt(ctx, "TWENTY YEARS OF", x, y - 20 * s, 46 * s, "#fff", s);
  ptxt(ctx, "MMORPG HACKING", x, y + 40 * s, 46 * s, YEL, s);
  mono(ctx, "Manfred (@_EBFE)", x - 380 * s, y + 105 * s, 28 * s, "#dfe6ff", s);
};

// tarjeta de identificación de empresa
const badge = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.rotate(Math.sin(t * 1.5) * 0.04); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-12, -330, 24, 120);
  box(ctx, -230, -220, 460, 520, "#f2f4fb", OUT, 8, 14);
  ctx.fillStyle = "#1d3a6a"; ctx.fillRect(-230, -220, 460, 90);
  ctx.restore();
  ptxt(ctx, "STAFF", x, y - 175 * s, 44 * s, "#fff", s);
  hacker(ctx, x, y + 70 * s, s * 0.9, t, GRN);
  chip(ctx, "SECURITY RESEARCHER", x, y + 200 * s, s, GRN, OUT, 32);
};

// candado roto
const brokenLock = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  lock(ctx, x - 14, y, s, RED);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(-10, 30); ctx.lineTo(-30, 60); ctx.lineTo(30, 100); ctx.stroke();
  ctx.restore();
  void t;
};

// monedas que caen
const coins = (ctx: Ctx, t: number, t0: number, a: number) => {
  if (a <= 0) return;
  const r = rng(5);
  for (let i = 0; i < 26; i++) {
    const x0 = 120 + r() * 840, sp = 500 + r() * 500, ph = r() * 2;
    const yy = 380 + ((Math.max(0, t - t0) * sp + ph * 300) % 900);
    ctx.save(); ctx.globalAlpha = a * 0.9; ctx.translate(x0, yy); ctx.scale(Math.abs(Math.cos(t * 6 + ph * 4)), 1);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c89a1a"; ctx.fillRect(-4, -12, 8, 24);
    ctx.restore();
  }
};

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const B = {
    scan: tt.abrias - 0.1, nombre: tt.pero - 0.1, giro: tt.aqui - 0.15, defcon: tt.n2017 - 0.3, hoy: tt.hoy - 0.15,
    mismo: tt.porque - 0.1, punteros: tt.punteros - 0.1, anti: tt.anticheat - 0.25, tramp: tt.podriamos - 0.1, q: tt.rompiste - 0.35, cta: tt.sigueme - 0.1,
  };
  const sc = t < B.scan ? "gancho" : t < B.nombre ? "scan" : t < B.giro ? "nombre" : t < B.defcon ? "giro" : t < B.hoy ? "defcon"
    : t < B.mismo ? "hoy" : t < B.tramp ? "mismo" : "final";
  const cuts = Object.values(B);
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  // golpes de cámara en cada cifra y en cada corte (cañero)
  const hits = [tt.hackear, tt.cien, tt.pegaban, tt.ochenta, tt.uno, tt.novecientos, tt.inmortal, tt.malware, tt.bestia, tt.doce, tt.defcon, tt.mismo, tt.antivirus, tt.aprendiz];
  let sx = 0, sy = 0;
  for (const h of hits) { const k = shake(t, h, h === tt.bestia ? 22 : 11, 0.35); sx += k.x; sy += k.y; }
  ctx.save();
  const zoom = 1 + 0.025 * Math.exp(-Math.max(0, t - lastCut) * 4) + 0.008 * Math.sin(t * 0.9);
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  drawSky(ctx, SKC[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" || sc === "mismo" ? RED : sc === "nombre" || sc === "hoy" ? GRN : CYAN, 0.55);
  drawGround(ctx, sc === "scan" ? 1 : sc === "giro" ? 2 : sc === "nombre" ? 3 : 0);
  rain(ctx, t, 0.45);

  const W2 = (a: number, b: number, d = 0.22) => pop(t, a, 0.35) * out(t, b, d);

  // ===== 1. GANCHO: el juego desde el fotograma 0 =====
  if (t < B.scan + 0.3) {
    const k = out(t, B.scan);
    // "Este logo te sonará": logo real de Cheat Engine en grande desde el fotograma 0
    if (t < tt.hacias + 0.3) {
      const kl = out(t, tt.hacias);
      const im = IMGS.ce;
      const q = pop(t, 0, 0.25) * kl;
      if (im && q > 0) { ctx.save(); ctx.translate(540, 820); ctx.rotate(Math.sin(t * 2) * 0.08 + t * 0.4); ctx.scale(q, q); ctx.shadowColor = "rgba(94,200,255,0.6)"; ctx.shadowBlur = 60; ctx.drawImage(im, -280, -280, 560, 560); ctx.restore(); }
      if (t > 0.3) { const q2 = pop(t, 0.3) * kl; if (q2 > 0) pixelTitle(ctx, "ESTE LOGO", "TE SONARA", 200, q2, "#ffffff", CYAN); }
    }
    const gIn = tt.hacias - 0.1;
    gameWin(ctx, 110, 460, 860, 600, pop(t, gIn, 0.25) * k, t, "100", 1, { title: "partida.exe", hit: t > gIn + 1.2 ? clamp((t - gIn - 1.2) / 0.6) : 0 });
    // logo real de Cheat Engine que entra girando antes del segundo 1,5
    if (t > gIn + 0.6) { const q = pop(t, gIn + 0.6, 0.4) * k; const im = IMGS.ce; if (im && q > 0) { ctx.save(); ctx.translate(700, 700); ctx.rotate(t * 1.2); ctx.scale(q, q); ctx.drawImage(im, -80, -80, 160, 160); ctx.restore(); } }
    if (t > tt.hackear - 0.1) stamp(ctx, "HACKER", 540, 1180, t, tt.hackear - 0.1, GRN, -0.1, 90);
    if (t < gIn) { /* título del logo */ }
    else if (t < tt.hackear - 0.1) pixelTitle(ctx, "HACIAS", "TRAMPAS", 200, pop(t, gIn, 0.2) * k, "#ffffff", RED);
    else pixelTitle(ctx, "Y APRENDIAS", "A HACKEAR", 200, pop(t, tt.hackear - 0.1) * k, "#ffffff", GRN);
  }
  // ===== 2. EL ESCANEO =====
  if (t > B.scan - 0.1 && t < B.nombre + 0.3) {
    const k = out(t, B.nombre);
    const hpTxt = t < tt.pegaban ? "100" : t < tt.novecientos ? "85" : "999";
    const hpF = t < tt.pegaban ? 1 : t < tt.novecientos ? 0.85 : 1;
    const hit = t > tt.pegaban ? clamp((t - tt.pegaban) / 0.6) : 0;
    gameWin(ctx, 110, 1000, 860, 330, pop(t, B.scan + 0.15) * k, t, hpTxt, hpF, { hit, gold: t > tt.novecientos ? 1 : 0 });
    const value = t < tt.cien ? "" : t < tt.ochenta ? "100" : t < tt.novecientos ? "85" : "999";
    const found = t < tt.cien + 0.3 ? "0" : t < tt.ochenta + 0.2 ? fmtN(lerp(0, 2481337, easeOut(clamp((t - tt.cien - 0.3) / 0.6)))) : t < tt.quedaba ? fmtN(lerp(2481337, 18432, easeOut(clamp((t - tt.ochenta - 0.2) / 0.8)))) : t < tt.uno ? "18.432" : "1";
    const many: [string, string][] = [["0x0A3F21C0", "100"], ["0x0B77E4A8", "100"], ["0x1A2F3C08", "100"], ["0x1C0D9F14", "100"], ["0x2E4410B0", "100"], ["0x3F81A7C4", "100"], ["0x40CC2E18", "100"]];
    const rowsV = t < tt.cien + 0.3 ? [] : t < tt.ochenta ? many : t < tt.uno ? many.map(([a]) => [a, "85"] as [string, string]) : [["0x1A2F3C08", t < tt.novecientos ? "85" : "999"] as [string, string]];
    ceWin(ctx, 110, 400, 860, 560, pop(t, tt.cheat1 - 0.1, 0.4) * k, t, value, found, rowsV, t > tt.uno ? 1 : 0);
    if (t > tt.inmortal - 0.1) stamp(ctx, "INMORTAL", 540, 1160, t, tt.inmortal - 0.1, YEL, -0.08, 84);
    const tq = t < tt.pegaban ? 0 : t < tt.quedaba ? 1 : t < tt.cambiabas ? 2 : 3;
    const titles: [string, string, string][] = [["BUSCAS", "TU VIDA", CYAN], ["TE PEGAN", "BUSCAS 85", "#ff8a3a"], ["QUEDA", "UNA SOLA", YEL], ["LA CAMBIAS", "A 999", YEL]];
    const at0 = [B.scan, tt.pegaban - 0.1, tt.quedaba - 0.1, tt.cambiabas - 0.1][tq];
    pixelTitle(ctx, titles[tq][0], titles[tq][1], 200, pop(t, at0) * k, "#ffffff", titles[tq][2]);
  }
  // ===== 3. TIENE NOMBRE =====
  if (t > B.nombre - 0.1 && t < B.giro + 0.3) {
    const k = out(t, B.giro);
    hexDump(ctx, 110, 440, 860, 560, pop(t, B.nombre + 0.1) * k * out(t, tt.analista - 0.15, 0.25), t, tt.memoria, Math.floor(t * 2) % 5);
    if (t > tt.programa - 0.1 && t < tt.analista) chip(ctx, "MIENTRAS FUNCIONA", 540, 1100, pop(t, tt.programa - 0.1) * k * out(t, tt.analista - 0.15, 0.25), GRN, OUT, 40);
    if (t > tt.analista - 0.3) {
      const q = W2(tt.analista - 0.3, B.giro);
      hacker(ctx, 360, 1080, q * 2.0, t, GRN);
      bug(ctx, 760, 760, pop(t, tt.malware - 0.1) * q * 2.0, t);
      crosshair(ctx, 760, 760, pop(t, tt.malware) * q * 1.3, t);
      if (t > tt.malware) chip(ctx, "ANALISTA DE MALWARE", 540, 1180, pop(t, tt.malware) * q, RED, "#fff", 40);
    }
    if (t < tt.memoria - 0.1) pixelTitle(ctx, "ESO TIENE", "NOMBRE", 200, pop(t, B.nombre) * k, "#ffffff", GRN);
    else pixelTitle(ctx, "LEER LA", "MEMORIA", 200, pop(t, tt.memoria - 0.1) * k, "#ffffff", GRN);
  }
  // ===== 4. RE-GANCHO: MANFRED =====
  if (t > B.giro - 0.1 && t < B.defcon + 0.3) {
    const k = out(t, B.defcon);
    if (t < B.giro + 0.5) { ctx.save(); ctx.globalAlpha = 0.3 * (1 - fade(t, B.giro, 0.5)); ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (t < tt.manfred - 0.1) {
      const q = pop(t, B.giro, 0.3) * out(t, tt.manfred - 0.1);
      stamp(ctx, "LO BESTIA", 540, 820, t, B.giro + 0.1, RED, -0.08, 110);
      void q;
    }
    if (t > tt.manfred - 0.25) {
      const q = W2(tt.manfred - 0.25, B.defcon);
      const p2 = out(t, tt.acumular - 0.1, 0.25);
      hacker(ctx, 420, 960, q * p2 * 2.2, t, RED);
      if (t > tt.manfred) chip(ctx, "MANFRED (@_EBFE)", 540, 1060, pop(t, tt.manfred) * q * p2, RED, "#fff", 42);
      if (t > tt.veinte - 0.1) calendar(ctx, 180, 600, pop(t, tt.veinte - 0.1) * q * p2 * 0.75, "AÑOS", "+20", RED);
      if (t > tt.online - 0.3) {
        const names = ["ULTIMA ONLINE", "LINEAGE II", "WORLD OF WARCRAFT"];
        names.forEach((n, i) => chip(ctx, n, 800, 600 + i * 100, pop(t, tt.online - 0.3 + i * 0.12) * q * p2, "#11162a", YEL, 30));
      }
      if (t > tt.acumular - 0.2) {
        const q2 = pop(t, tt.acumular - 0.2) * q;
        coins(ctx, t, tt.acumular, q2);
        const v = lerp(0, 12e12, easeOut(clamp((t - tt.doce + 0.2) / 0.9)));
        ctx.save(); ctx.translate(540, 880); ctx.scale(q2, q2); box(ctx, -440, -110, 880, 220, "#11162a", OUT, 8, 12); ctx.restore();
        ptxt(ctx, fmtN(v) + " $", 540, 860, 60 * q2, YEL);
        if (t > tt.monedas - 0.1) chip(ctx, "EN MONEDAS DEL JUEGO", 540, 940, pop(t, tt.monedas - 0.1) * q, YEL, OUT, 30);
      }
    }
    if (t < tt.manfred - 0.1) pixelTitle(ctx, "Y AQUI VIENE", "LO BESTIA", 200, pop(t, B.giro) * k, "#ffffff", RED);
    else if (t < tt.acumular - 0.1) pixelTitle(ctx, "20 AÑOS", "ROMPIENDO JUEGOS", 200, pop(t, tt.manfred - 0.1) * k, "#ffffff", RED);
    else pixelTitle(ctx, "12 BILLONES", "DE DOLARES", 200, pop(t, tt.acumular - 0.1) * k, "#ffffff", YEL);
  }
  // ===== 5. DEF CON =====
  if (t > B.defcon - 0.1 && t < B.hoy + 0.3) {
    const k = out(t, B.hoy);
    const q = pop(t, B.defcon, 0.4) * k;
    img(ctx, "defcon", 540, 680, 380, 380, q);
    if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.strokeRect(540 - 195 * q, 680 - 195 * q, 390 * q, 390 * q); ctx.restore(); }
    talkCard(ctx, 540, 1080, pop(t, tt.defcon - 0.1) * k);
    pixelTitle(ctx, "2017: LO CUENTA", "EN DEF CON", 200, q, "#ffffff", "#c88ae8");
    if (t > tt.vegas - 0.1) chip(ctx, "LAS VEGAS", 860, 520, pop(t, tt.vegas - 0.1) * k, "#c88ae8", OUT, 32);
  }
  // ===== 6. HOY =====
  if (t > B.hoy - 0.1 && t < B.mismo + 0.3) {
    const k = out(t, B.mismo);
    badge(ctx, 540, 840, pop(t, tt.investigador - 0.2, 0.45) * k, t);
    if (t > tt.mismas - 0.2) {
      const q = pop(t, tt.mismas - 0.2) * k;
      for (let i = 0; i < 3; i++) server(ctx, 250 + i * 290, 1250, q * 0.8, t, { ok: q });
    }
    if (t < tt.mismas - 0.1) pixelTitle(ctx, "¿Y HOY?", "CIBERSEGURIDAD", 200, pop(t, B.hoy) * k, "#ffffff", CYAN);
    else pixelTitle(ctx, "PARA LAS EMPRESAS", "DE JUEGOS", 200, pop(t, tt.mismas - 0.1) * k, "#ffffff", GRN);
  }
  // ===== 7. MISMO CONOCIMIENTO =====
  if (t > B.mismo - 0.1 && t < B.punteros + 0.3) {
    const k = out(t, B.punteros);
    brokenLock(ctx, 280, 820, pop(t, tt.saltarse - 0.1) * k * 1.2, t);
    chip(ctx, "ATACAR", 280, 1010, pop(t, tt.saltarse - 0.1) * k, RED, "#fff", 36);
    shield(ctx, 800, 800, pop(t, tt.protegerlo - 0.1) * k * 1.2, GRN);
    chip(ctx, "DEFENDER", 800, 1010, pop(t, tt.protegerlo - 0.1) * k, GRN, OUT, 36);
    if (t > tt.mismo - 0.2) { ptxt(ctx, "=", 540, 820, 140 * pop(t, tt.mismo - 0.2) * k, YEL); stamp(ctx, "MISMO CONOCIMIENTO", 540, 1180, t, tt.mismo - 0.05, YEL, -0.06, 56); }
    pixelTitle(ctx, "ROMPER", "Y PROTEGER", 200, pop(t, B.mismo) * k, "#ffffff", "#ff7ac0");
  }
  // ===== 8. PUNTEROS / ANTI-CHEAT =====
  if (t > B.punteros - 0.1 && t < B.tramp + 0.3) {
    const k = out(t, B.tramp);
    const p1 = out(t, B.anti, 0.25);
    pointerChain(ctx, 560, p1 * k, t, B.punteros);
    if (t > tt.inversa - 0.1 && t < B.anti + 0.3) chip(ctx, "INGENIERIA INVERSA", 540, 1180, pop(t, tt.inversa - 0.1) * k * p1, CYAN, OUT, 40);
    if (t > B.anti - 0.1) {
      const q = W2(B.anti - 0.1, B.tramp);
      for (let i = 0; i < 3; i++) { const ph = ((t - B.anti) * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = q * (1 - ph) * 0.8; ctx.strokeStyle = CYAN; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, 760, 120 + ph * 260, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      shield(ctx, 540, 760, q * 1.6, CYAN);
      if (t > tt.antivirus - 0.1) { bug(ctx, 840, 600, pop(t, tt.antivirus - 0.1) * q * 1.1, t); crossMark(ctx, 900, 540, pop(t, tt.antivirus + 0.15) * q); stamp(ctx, "= ANTIVIRUS", 540, 1180, t, tt.antivirus - 0.05, CYAN, -0.06, 64); }
    }
    if (t < B.anti) pixelTitle(ctx, "LOS PUNTEROS", "QUE BUSCABAS", 200, pop(t, B.punteros) * k, "#ffffff", CYAN);
    else pixelTitle(ctx, "EL ANTI-CHEAT", "CONTRA EL QUE PELEABAS", 200, pop(t, B.anti) * k, "#ffffff", CYAN);
  }
  // ===== 9. NO ERAS UN TRAMPOSO =====
  if (t > B.tramp - 0.1 && t < B.cta + 0.3) {
    const k = out(t, B.cta);
    const p1 = out(t, B.q, 0.25);
    if (t < B.q + 0.3) {
      ctx.save(); ctx.globalAlpha = p1 * k;
      ptxt(ctx, "TRAMPOSO", 540, 720, 100 * pop(t, B.tramp), "#9aa3b8");
      if (t > tt.tramposo + 0.3) { const q = clamp((t - tt.tramposo - 0.3) / 0.25); ctx.fillStyle = RED; ctx.fillRect(540 - 330, 712, 660 * q, 18); }
      ctx.restore();
      if (t > tt.aprendiz - 0.15) { ptxt(ctx, "APRENDIZ", 540, 960, 100 * pop(t, tt.aprendiz - 0.15) * p1 * k, GRN); checkMark(ctx, 975, 960, pop(t, tt.aprendiz) * p1 * k * 0.9, GRN); }
      pixelTitle(ctx, "NO ERAS", "UN TRAMPOSO", 200, pop(t, B.tramp) * p1 * k, "#ffffff", GRN);
    }
    if (t > B.q - 0.1) {
      const q = W2(B.q - 0.1, B.cta);
      img(ctx, "ce", 540, 760, 300, 300, q);
      commentBar(ctx, 540, 1080, q, t, tt.rompiste + 0.4, "El GTA San Andreas");
      pixelTitle(ctx, "¿QUE JUEGO", "ROMPISTE TU?", 200, q, "#ffffff", YEL);
    }
  }
  // ===== CTA =====
  if (t > B.cta - 0.1) {
    const kf = pop(t, B.cta, 0.45);
    pixelTitle(ctx, "SIGUEME EN", "NOTICIASDE.IA", 200, kf, "#ffffff", CYAN);
    const pt = tt.nia + 0.35;
    followPhone(ctx, 540, 920, pop(t, B.cta, 0.55) * 0.9, t, t > pt);
    if (t > pt - 0.6) { const q = easeInOut(clamp((t - pt + 0.6) / 0.5)); cursorArrow(ctx, lerp(860, 560, q), lerp(1250, 850, q), kf, t > pt && t < pt + 0.15); }
  }

  // ===== mascota: entra con el gancho ya en pantalla y cambia de lado en cada bloque =====
  const m0 = tt.hacias;
  if (t >= m0 - 0.3 && t < B.cta) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.6));
    const blocks = [B.nombre, B.giro, B.defcon, B.hoy, B.mismo, B.punteros, B.tramp];
    const kb = blocks.filter((b) => t >= b).length;
    const isLeft = (q: number) => q % 2 === 1;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const xT = (l: boolean) => (l ? 95 : 985);
    const xNow = kb === 0 ? lerp(1200, 985, inP) : lerp(xT(isLeft(kb - 1)), xT(isLeft(kb)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if ([tt.inmortal, tt.malware, tt.doce, tt.mismo, tt.antivirus].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if (t > B.giro && t < tt.manfred) g = GEST.shrug(t);
    else if (t > tt.aprendiz) g = GEST.cheer(t);
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow, y: GROUND + 8, s: 0.2, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.6 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.16 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  if (t < B.cta) captions(ctx, t);
};

export const loadCeImgs = () =>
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
export { IMGS as CE_IMGS, ptxt as cePtxt, gameWin, ceWin };

export const CheatReelAdnan: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadCeImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/cheat-engine-adnan.wav")} /> : null}
    </AbsoluteFill>
  );
};
