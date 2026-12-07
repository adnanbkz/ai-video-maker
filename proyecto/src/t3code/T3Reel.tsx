// Reel "T3 Code te estaba rastreando" (telemetría, 2026-11-28), voz Emilio, Gotham hacker con capturas reales. Base: src/cheat/CheatReel.tsx.
// Mundo 2D pixel Gotham (kit del reel pentest / ia-rompe-github).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
import WORDS from "./t3_words.json";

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
  site: "t3code/site.png", gh: "t3code/gh.png", pr: "t3code/pr.png", prcrop: "t3code/pr_crop.png", tel: "t3code/tel_crop.png", xataka: "t3code/xataka_crop.png",
  rel: "t3code/rel.png", pulls: "t3code/ghpulls.png", t3: "t3code/t3_apple.png", claude: "t3code/claude.png", openai: "t3code/openai.png", cursor: "t3code/h_cursor_light.png",
  x: "t3code/x.png", github: "t3code/github.png",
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
const KEYS = new Set(["t3", "code", "rastreando", "gratis", "telemetry", "junio", "noviembre", "chinos", "telemetria", "marzo", "hash", "huella", "unica", "ordenadores", "tokens", "x", "false", "boton", "noticiasdeia", "claude", "codex", "cursor"]);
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
  ptxt(ctx, big, x, y + 25 * s, Math.min(92, 230 / (big.length * 0.95)) * s, "#2b3358");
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

// ======================= T3 CODE: TE ESTABA RASTREANDO =======================
const T = () => ({
  rastreando: A("rastreando"), se: A("se", 1), t3: A("t3"), miles: A("miles"), junta: A("junta"), cc1: A("claudecode|claude", 1), codex1: A("codex", 1), cursor: A("cursor"), app1: A("app", 1),
  gratis: A("gratis"), codigo1: A("código", 1), web: A("web"), notel: A("notelemetry|no", 1), pero1: A("pero", 1), junio: A("junio"), quitaron: A("quitaron"),
  noviembre: A("noviembre"), chinos: A("chinos"), auditaron: A("auditaron"), tel1: A("telemetría", 1), activada: A("activada"), defecto1: A("defecto", 1), marzo: A("marzo"),
  como: A("como|cómo"), quien: A("quién"), app2: A("app", 2), leia: A("leía"), archivos1: A("archivos", 1), cc2: A("claudecode|claude", 2), codex2: A("codex", 2),
  sacaba: A("sacaba"), identificador: A("identificador"), hash: A("hash"), huella: A("huella"), nombre: A("nombre"), pero2: A("pero", 2), reconocian: A("reconocían"), ordenadores: A("ordenadores"),
  modelos: A("modelos"), hora: A("hora"), tokens: A("tokens"), polemica: A("polémica"), explota: A("explotó"), x: A("x"), dijeron: A("dijeron"), cerrarian: A("cerrarían"), desdijeron: A("desdijeron"),
  ya: A("ya"), leen: A("leen"), pero3: A("pero", 3), sigue: A("sigue"), boton: A("botón"), si: A("si"), variable: A("variable"), fals: A("false"),
  mandaselo: A("mándaselo"), amigo: A("amigo"), sigueme: A("sígueme"), nia: A("noticiasde.ia"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SKC: Record<string, [string, string, string]> = {
  gancho: ["#070a18", "#141a40", "#3a4a9a"],
  nombre: ["#06101e", "#0f2c48", "#2f7fb0"],
  junta: ["#0c0a1d", "#1c1450", "#5a4ac8"],
  gratis: ["#071410", "#0f3326", "#2f9a6a"],
  giro: ["#160606", "#4a0f14", "#c8342e"],
  como: ["#120f2e", "#2a2a66", "#7a5ac8"],
  hash: ["#07101a", "#123048", "#3aa0c8"],
  datos: ["#160612", "#3a0f2a", "#b03a7a"],
  x: ["#0c0a1d", "#221a55", "#7a5ac8"],
  final: ["#0e1a14", "#1f4a36", "#3aa070"],
};

// ventana "hacker" con una captura real dentro (srcY = desde qué altura de la imagen, en fracción)
const shotWin = (ctx: Ctx, k: ImgKey, x: number, y: number, w: number, h: number, s: number, title: string, o: { srcY?: number; zoom?: number; glowCol?: string } = {}) => {
  const im = IMGS[k];
  if (s <= 0 || !im) return;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = o.glowCol ?? CYAN; ctx.shadowBlur = 40;
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0d1117"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#1b2233"; ctx.fillRect(x, y, w, 46);
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 26 + i * 28, y + 23, 9, 0, Math.PI * 2); ctx.fill(); });
  ctx.font = `700 22px ${MONO}`; ctx.fillStyle = "#c9d4ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(title, x + 112, y + 24);
  ctx.beginPath(); ctx.rect(x, y + 46, w, h - 46); ctx.clip();
  const z = o.zoom ?? 1;
  const dw = w * z, dh = (dw * im.naturalHeight) / im.naturalWidth;
  const sy = (o.srcY ?? 0) * dh;
  ctx.drawImage(im, x + (w - dw) / 2, y + 46 - sy, dw, dh);
  ctx.restore();
};
// tarjeta con captura entera (sin barra)
const shotCard = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = -0.015, col = "#ffffff") => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = col; ctx.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); ctx.shadowBlur = 0;
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return h;
};
// interruptor grande
const toggle = (ctx: Ctx, x: number, y: number, s: number, on: number, label: string, col = RED) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -170, -85, 340, 170, 85); ctx.fillStyle = OUT; ctx.fill();
  rr(ctx, -158, -73, 316, 146, 73);
  const g = ctx.createLinearGradient(-158, 0, 158, 0); g.addColorStop(0, "#2b3358"); g.addColorStop(1, "#2b3358");
  ctx.fillStyle = on > 0.5 ? col : "#2b3358"; ctx.fill();
  const kx = lerp(-85, 85, easeInOut(on));
  ctx.beginPath(); ctx.arc(kx, 0, 60, 0, Math.PI * 2); ctx.fillStyle = "#f2f4fb"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
  ptxt(ctx, on > 0.5 ? "ON" : "OFF", x + (on > 0.5 ? -80 : 80) * s, y, 46 * s, "#fff");
  ptxt(ctx, label, x, y - 140 * s, 44 * s, "#fff");
};
// huella dactilar
const fingerprint = (ctx: Ctx, x: number, y: number, s: number, t: number, col = CYAN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = col; ctx.shadowBlur = 30;
  ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const r = 18 + i * 16;
    const a0 = Math.PI * (1.05 + (i % 2) * 0.08), a1 = Math.PI * (1.95 - (i % 3) * 0.06) + Math.PI * 0.75;
    ctx.beginPath(); ctx.ellipse(0, 10, r * 0.8, r, 0, a0, a1); ctx.stroke();
  }
  const sy = -110 + ((t * 160) % 240);
  ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillRect(-120, sy, 240, 5);
  ctx.restore();
};
// avión de papel (enviar)
const sendIcon = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x + Math.sin(t * 3) * 10, y - Math.abs(Math.sin(t * 3)) * 14); ctx.rotate(-0.25); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(160, -120); ctx.lineTo(60, 130); ctx.lineTo(10, 30); ctx.closePath();
  ctx.fillStyle = "#f2f4fb"; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.lineJoin = "round"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 30); ctx.lineTo(160, -120); ctx.stroke();
  ctx.restore();
};
// explosión de cómic
const boom = (ctx: Ctx, x: number, y: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 150 : 260; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
};

// zona de vídeo real (grabaciones de pantalla en DOM, encima del lienzo)
export const VIDS = [
  { src: "t3code/rec_gh.mp4", title: "github.com/pingdotgg/t3code", from: "nombre", to: "junta" },
  { src: "t3code/rec_site.mp4", title: "t3.codes", from: "gratis", to: "giro" },
  { src: "t3code/rec_prfiles.mp4", title: "PR #42299 · merged", from: "pr", to: "sigue" },
] as const;
export const VID_BOX = { x: 230, y: 420, w: 620, h: 775 };

const blocks = (tt: TT) => ({
  nombre: tt.se - 0.1, junta: tt.junta - 0.1, gratis: tt.gratis - 0.1, giro: tt.pero1 - 0.1, nov: tt.noviembre - 0.1, on: tt.tel1 - 0.1, como: tt.como - 0.15,
  lee: tt.app2 - 0.15, hash: tt.sacaba - 0.1, nombre2: tt.nombre - 0.55, datos: tt.modelos - 0.15, x: tt.polemica - 0.12, cierra: tt.dijeron - 0.1,
  pr: tt.ya - 0.1, sigue: tt.pero3 - 0.1, fix: tt.si - 0.1, manda: tt.mandaselo - 0.1, cta: tt.sigueme - 0.1,
});

const stampK = (k: number, ctx: Ctx, ...a: [string, number, number, number, number, string?, number?, number?]) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; stamp(ctx, ...a); ctx.restore(); };
const typedK = (k: number, ctx: Ctx, ...a: [string, number, number, number, string, number, number, number?]) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; typed(ctx, ...a); ctx.restore(); };
const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const B = blocks(tt);
  const sc = t < B.nombre ? "gancho" : t < B.junta ? "nombre" : t < B.gratis ? "junta" : t < B.giro ? "gratis" : t < B.como ? "giro" : t < B.hash ? "como"
    : t < B.datos ? "hash" : t < B.x ? "datos" : t < B.pr ? "x" : t < B.fix ? "giro" : "final";
  const cuts = Object.values(B);
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  const hits = [tt.rastreando, tt.miles, tt.notel, tt.quitaron, tt.activada, tt.marzo, tt.hash, tt.huella, tt.ordenadores, tt.tokens, tt.explota, tt.desdijeron, tt.boton, tt.fals];
  let sx = 0, sy = 0;
  for (const h of hits) { const k = shake(t, h, h === tt.marzo || h === tt.explota ? 22 : 11, 0.35); sx += k.x; sy += k.y; }
  ctx.save();
  const zoom = 1 + 0.025 * Math.exp(-Math.max(0, t - lastCut) * 4) + 0.008 * Math.sin(t * 0.9);
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  drawSky(ctx, SKC[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" || sc === "datos" ? RED : sc === "gratis" || sc === "final" ? GRN : CYAN, 0.55);
  drawGround(ctx, sc === "nombre" ? 1 : sc === "giro" ? 2 : sc === "gratis" ? 3 : 0);
  rain(ctx, t, 0.45);
  const W2 = (a: number, b: number, d = 0.22) => pop(t, a, 0.35) * out(t, b, d);
  const vbox = (a: number, b: number) => { const q = W2(a, b); if (q > 0) { ctx.save(); ctx.shadowColor = CYAN; ctx.shadowBlur = 50; ctx.fillStyle = OUT; const c = VID_BOX; ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(q, q); ctx.fillRect(-c.w / 2 - 8, -c.h / 2 - 54, c.w + 16, c.h + 62); ctx.restore(); } };

  // ===== 1. GANCHO: la web real de T3 Code desde el fotograma 0 =====
  if (t < B.nombre + 0.3) {
    const k = out(t, B.nombre);
    shotWin(ctx, "site", 90, 400, 900, 760, pop(t, 0, 0.2) * k, "https://t3.codes", { zoom: 1 + t * 0.04, glowCol: t > tt.rastreando ? RED : CYAN });
    if (t > 0.5) { // escáner rojo que barre la web
      const q = k * clamp((t - 0.5) / 0.3);
      const yy = 446 + ((t - 0.5) * 520) % 700;
      ctx.save(); ctx.globalAlpha = q; ctx.fillStyle = "rgba(232,51,61,0.22)"; ctx.fillRect(90, yy - 26, 900, 52); ctx.fillStyle = RED; ctx.fillRect(90, yy, 900, 5); ctx.restore();
    }
    if (t > tt.rastreando - 0.1) stampK(k, ctx, "RASTREANDO", 540, 1000, t, tt.rastreando - 0.1, RED, -0.1, 84);
    pixelTitle(ctx, "TU APP DE IA", "TE ESPIABA", 200, pop(t, 0, 0.2) * k, "#ffffff", RED);
  }
  // ===== 2. SE LLAMA T3 CODE (vídeo real del repo) =====
  if (t > B.nombre - 0.1 && t < B.junta + 0.3) {
    const k = out(t, B.junta);
    vbox(B.nombre, B.junta);
    if (t > tt.miles - 0.1) chip(ctx, "82.600 ESTRELLAS", 540, 1290, pop(t, tt.miles - 0.1) * k, YEL, OUT, 34);
    pixelTitle(ctx, "SE LLAMA", "T3 CODE", 200, pop(t, B.nombre) * k, "#ffffff", CYAN);
  }
  // ===== 3. JUNTA CLAUDE CODE, CODEX Y CURSOR =====
  if (t > B.junta - 0.1 && t < B.gratis + 0.3) {
    const k = out(t, B.junta === 0 ? 0 : B.gratis);
    const hub = pop(t, B.junta, 0.4) * k;
    const HX = 540, HY = 1000;
    const slots: [ImgKey, string, number, number, number][] = [["claude", "CLAUDE CODE", 230, 560, tt.cc1], ["openai", "CODEX", 540, 470, tt.codex1], ["cursor", "CURSOR", 850, 560, tt.cursor]];
    slots.forEach(([key, lab, x, y, at]) => {
      if (t < at - 0.15) return;
      const q = pop(t, at - 0.15, 0.4) * k;
      const pl = clamp((t - at) / 0.4);
      ctx.save(); ctx.globalAlpha = q; ctx.strokeStyle = t > tt.app1 ? GRN : CYAN; ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 60;
      ctx.beginPath(); ctx.moveTo(x, y + 90); ctx.lineTo(lerp(x, HX, pl), lerp(y + 90, HY - 120, pl)); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(x, y); ctx.scale(q, q); box(ctx, -90, -90, 180, 180, "#141a2e", OUT, 6, 8); ctx.restore();
      img(ctx, key, x, y, 120 * q, 120 * q);
      chip(ctx, lab, x, y + 140, q, "#11162a", "#fff", 26);
    });
    if (hub > 0) { ctx.save(); ctx.translate(HX, HY); ctx.scale(hub, hub); ctx.shadowColor = t > tt.app1 ? GRN : CYAN; ctx.shadowBlur = 50 + 20 * Math.sin(t * 6); ctx.fillStyle = OUT; ctx.fillRect(-125, -125, 250, 250); ctx.restore(); img(ctx, "t3", HX, HY, 240 * hub, 240 * hub); }
    if (t > tt.app1 - 0.35) chip(ctx, "UNA SOLA APP", 540, 1200, pop(t, tt.app1 - 0.35) * k, GRN, OUT, 36);
    pixelTitle(ctx, "UN PANEL", "PARA TODOS", 200, pop(t, B.junta) * k, "#ffffff", CYAN);
  }
  // ===== 4. GRATIS, OPEN SOURCE Y "NO TELEMETRY" (vídeo real de la web) =====
  if (t > B.gratis - 0.1 && t < B.giro + 0.3) {
    const k = out(t, B.giro);
    vbox(B.gratis, B.giro);
    if (t > tt.notel - 0.1) stampK(k, ctx, "NO TELEMETRY", 540, 1300, t, tt.notel - 0.1, GRN, -0.06, 70);
    const tq = t < tt.codigo1 - 0.1 ? 0 : t < tt.web - 0.1 ? 1 : 2;
    const titles: [string, string, string, number][] = [["GRATIS", "TOTAL", GRN, B.gratis], ["CODIGO", "ABIERTO", GRN, tt.codigo1 - 0.1], ["Y SU WEB", "PROMETIA", YEL, tt.web - 0.1]];
    pixelTitle(ctx, titles[tq][0], titles[tq][1], 200, pop(t, titles[tq][3]) * k, "#ffffff", titles[tq][2]);
  }
  // ===== 5. EN JUNIO QUITAN EL CARTEL =====
  if (t > B.giro - 0.1 && t < B.nov + 0.3) {
    const k = out(t, B.nov);
    const gone = clamp((t - tt.quitaron - 0.35) / 0.5);
    ctx.save(); ctx.globalAlpha = 1 - gone * 0.75; ctx.translate(540, 640 + gone * 60); ctx.rotate(gone * 0.25);
    const q = pop(t, B.giro) * k;
    if (q > 0) { ctx.scale(q, q); box(ctx, -330, -95, 660, 190, "#0f2a1c", GRN, 8, 10); ptxt(ctx, "NO TELEMETRY", 0, 0, 72, GRN); }
    ctx.restore();
    if (t > tt.quitaron) crossMark(ctx, 540, 650, pop(t, tt.quitaron) * k * 1.6);
    calendar(ctx, 540, 1000, pop(t, tt.junio - 0.1) * k, "2026", "JUNIO", RED);
    if (t > tt.quitaron + 0.4) stampK(k, ctx, "SIN AVISAR", 540, 1250, t, tt.quitaron + 0.5, RED, -0.08, 64);
    pixelTitle(ctx, "PERO EN JUNIO", "LO BORRAN", 200, pop(t, B.giro) * k, "#ffffff", RED);
  }
  // ===== 6. NOVIEMBRE: AUDITAN EL CÓDIGO (captura real del código) =====
  if (t > B.nov - 0.1 && t < B.on + 0.3) {
    const k = out(t, B.on);
    shotWin(ctx, "pulls", 90, 380, 900, 700, pop(t, B.nov) * k, "github.com/pingdotgg/t3code", { zoom: 1.35, srcY: 0.12 });
    if (t > tt.auditaron - 0.1) { // lupa que recorre el código
      const q = pop(t, tt.auditaron - 0.1) * k;
      const lx = 300 + Math.sin((t - tt.auditaron) * 2.2) * 260, ly = 760 + Math.cos((t - tt.auditaron) * 1.7) * 140;
      ctx.save(); ctx.translate(lx, ly); ctx.scale(q, q);
      ctx.lineWidth = 26; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 100, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 14; ctx.strokeStyle = YEL; ctx.stroke();
      ctx.fillStyle = "rgba(255,210,63,0.12)"; ctx.fill();
      ctx.lineWidth = 34; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(72, 72); ctx.lineTo(160, 160); ctx.stroke();
      ctx.lineWidth = 20; ctx.strokeStyle = YEL; ctx.stroke(); ctx.restore();
    }
    if (t > tt.chinos - 0.1) chip(ctx, "DEVS CHINOS AUDITAN EL CODIGO", 540, 1180, pop(t, tt.chinos - 0.1) * k, YEL, OUT, 30);
    pixelTitle(ctx, "EN NOVIEMBRE", "LO AUDITAN", 200, pop(t, B.nov) * k, "#ffffff", YEL);
  }
  // ===== 7. TELEMETRÍA ACTIVADA POR DEFECTO DESDE MARZO =====
  if (t > B.on - 0.1 && t < B.como + 0.3) {
    const k = out(t, B.como);
    const on = clamp((t - tt.activada) / 0.3);
    toggle(ctx, 540, 640, pop(t, B.on) * k * 1.3, on, "TELEMETRIA", RED);
    if (t > tt.defecto1 - 0.2) stampK(k, ctx, "POR DEFECTO", 540, 900, t, tt.defecto1 - 0.2, RED, -0.08, 66);
    if (t > tt.marzo - 0.15) calendar(ctx, 540, 1130, pop(t, tt.marzo - 0.15) * k * 0.9, "DESDE", "MARZO", RED);
    pixelTitle(ctx, "TELEMETRIA", "ACTIVADA", 200, pop(t, B.on) * k, "#ffffff", RED);
  }
  // ===== 8. ¿CÓMO SABÍAN QUIÉN ERAS? =====
  if (t > B.como - 0.1 && t < B.lee + 0.3) {
    const k = out(t, B.lee);
    hacker(ctx, 540, 1050, pop(t, B.como) * k * 2.4, t, RED);
    questionBlock(ctx, 540, 520, pop(t, tt.quien - 0.1) * k * 1.2, t);
    pixelTitle(ctx, "¿COMO SABIAN", "QUIEN ERAS?", 200, pop(t, B.como) * k, "#ffffff", YEL);
  }
  // ===== 9. LEÍA TUS ARCHIVOS DE CLAUDE CODE Y CODEX =====
  if (t > B.lee - 0.1 && t < B.hash + 0.3) {
    const k = out(t, B.hash);
    const fx: [number, string, ImgKey, number][] = [[290, "~/.claude.json", "claude", tt.cc2], [790, "~/.codex/auth.json", "openai", tt.codex2]];
    // T3 en el centro que lanza el rayo
    const hq = pop(t, B.lee) * k;
    if (hq > 0) { ctx.save(); ctx.translate(540, 1050); ctx.scale(hq, hq); ctx.fillStyle = OUT; ctx.fillRect(-85, -85, 170, 170); ctx.restore(); img(ctx, "t3", 540, 1050, 160 * hq, 160 * hq); }
    fx.forEach(([x, name, logo, at], i) => {
      const q = pop(t, tt.leia - 0.1 + i * 0.15) * k;
      if (q <= 0) return;
      const hot = t > at - 0.1 ? 1 : 0;
      fileDoc(ctx, x, 640, q * 0.95, i === 0 ? ".claude.json" : "auth.json", hot ? RED : "#9aa3b8", hot, t);
      img(ctx, logo, x, 560, 90 * q, 90 * q);
      mono(ctx, name, x, 840, 28, hot ? "#ffb3b8" : "#dfe6ff", q, "center");
      // rayo de lectura desde T3 hasta el archivo
      const p = clamp((t - tt.leia - i * 0.15) / 0.45);
      if (p > 0) { ctx.save(); ctx.globalAlpha = q * (0.6 + 0.4 * Math.sin(t * 14 + i)); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 965); ctx.lineTo(lerp(540, x, p), lerp(965, 880, p)); ctx.stroke(); ctx.restore(); }
    });
    if (t > tt.archivos1 - 0.1) chip(ctx, "LEIDO SIN PEDIRTE PERMISO", 540, 1240, pop(t, tt.archivos1 - 0.1) * k, RED, "#fff", 30);
    pixelTitle(ctx, "LEIA TUS", "ARCHIVOS", 200, pop(t, B.lee) * k, "#ffffff", RED);
  }
  // ===== 10. ID -> HASH -> HUELLA ÚNICA (con el texto real del PR) =====
  if (t > B.hash - 0.1 && t < B.nombre2 + 0.3) {
    const k = out(t, B.nombre2);
    shotCard(ctx, "prcrop", 540, 505, 940, pop(t, B.hash) * k, -0.01, "#0d1117");
    // subrayado del "SHA-256 hashes" real
    if (t > tt.hash - 0.1) { const q = clamp((t - tt.hash + 0.1) / 0.3) * k; ctx.save(); ctx.globalAlpha = q * 0.9; ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.strokeRect(88, 422, 350, 42); ctx.restore(); }
    const q2 = pop(t, tt.identificador - 0.1) * k;
    if (q2 > 0) {
      ctx.save(); ctx.globalAlpha = q2;
      box(ctx, 90, 700, 900, 110, "#0f1428", OUT, 6, 8);
      mono(ctx, "account_id: 4c1e-a82f-77d0", 130, 755, 36, "#dfe6ff", 1);
      ctx.restore();
    }
    if (t > tt.hash - 0.3) {
      const q = pop(t, tt.hash - 0.3) * k;
      arrow(ctx, 540, 830, 540, 880, clamp((t - tt.hash + 0.3) / 0.3), YEL);
      ctx.save(); ctx.globalAlpha = q; box(ctx, 90, 900, 900, 110, "#1a1405", OUT, 6, 8); ctx.restore();
      typedK(k, ctx, "sha256: 9f3ac71e0b52d4e8a61f…", 130, 955, 34, YEL, t, tt.hash - 0.1, 40);
    }
    if (t > tt.huella - 0.15) { fingerprint(ctx, 540, 1140, pop(t, tt.huella - 0.15) * k * 0.9, t, CYAN); }
    if (t > tt.huella - 0.15) stampK(k, ctx, "HUELLA UNICA", 540, 1300, t, tt.huella, CYAN, -0.04, 46);
    const tq = t < tt.hash - 0.2 ? 0 : 1;
    pixelTitle(ctx, tq ? "LO CONVERTIA" : "SACABA TU", tq ? "EN UN HASH" : "IDENTIFICADOR", 200, pop(t, tq ? tt.hash - 0.2 : B.hash) * k, "#ffffff", CYAN);
  }
  // ===== 11. SIN NOMBRE, PERO EN TODOS TUS ORDENADORES =====
  if (t > B.nombre2 - 0.1 && t < B.datos + 0.3) {
    const k = out(t, B.datos);
    const q0 = pop(t, B.nombre2) * k;
    if (q0 > 0) {
      ctx.save(); ctx.translate(540, 520); ctx.scale(q0, q0);
      box(ctx, -300, -110, 600, 220, "#f2f4fb", OUT, 7, 10);
      ctx.fillStyle = "#cfd6ea"; ctx.fillRect(-270, -80, 140, 160);
      ctx.restore();
      ptxt(ctx, "?", 540 - 200 * q0, 520, 110 * q0, "#2b3358");
      mono(ctx, "NOMBRE: ????", 540 - 90 * q0, 480, 40 * q0, "#2b3358", 1);
      mono(ctx, "ID: 9f3ac71e", 540 - 90 * q0, 560, 40 * q0, RED, 1);
    }
    const hits2 = clamp((t - tt.reconocian) / 0.4);
    [250, 540, 830].forEach((x, i) => {
      const q = pop(t, tt.pero2 - 0.1 + i * 0.12) * k;
      laptop(ctx, x, 1000, q * 0.68, t, t > tt.ordenadores - 0.1 ? 1 : 0);
      if (hits2 > 0) { ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 50; ctx.beginPath(); ctx.moveTo(540, 640); ctx.lineTo(lerp(540, x, hits2), lerp(640, 840, hits2)); ctx.stroke(); ctx.restore(); }
      if (t > tt.ordenadores) chip(ctx, "9f3ac71e", x, 1060, pop(t, tt.ordenadores + i * 0.1) * k, RED, "#fff", 24);
    });
    pixelTitle(ctx, t < tt.pero2 - 0.1 ? "SIN TU NOMBRE" : "PERO TE", t < tt.pero2 - 0.1 ? "..." : "RECONOCIAN", 200, pop(t, t < tt.pero2 - 0.1 ? B.nombre2 : tt.pero2 - 0.1) * k, "#ffffff", RED);
  }
  // ===== 12. MODELOS, HORA Y TOKENS =====
  if (t > B.datos - 0.1 && t < B.x + 0.3) {
    const k = out(t, B.x);
    const q = pop(t, B.datos) * k;
    if (win(ctx, 90, 400, 900, 720, "ingest.t3.codes  (evento de ejemplo)", q, { bg: "#0f1428", bar: "#4a0f2a" })) {
      ctx.save(); ctx.translate(540, 760); ctx.scale(q, q); ctx.translate(-540, -760);
      mono(ctx, "distinct_id: \"9f3ac71e\"", 130, 500, 38, "#9aa3b8", 1);
      const rows: [string, string, number][] = [["modelo", "\"opus\"", tt.modelos], ["hora", "\"03:14\"", tt.hora], ["tokens", "", tt.tokens]];
      rows.forEach(([a, b, at], i) => {
        if (t < at - 0.1) return;
        const qq = pop(t, at - 0.1);
        const val = a === "tokens" ? fmtN(lerp(0, 48210, easeOut(clamp((t - at) / 0.8)))) : b;
        ctx.save(); ctx.globalAlpha = clamp(qq);
        ctx.fillStyle = "rgba(232,51,61,0.18)"; ctx.fillRect(110, 590 + i * 150, 860, 110);
        mono(ctx, a + ":", 140, 645 + i * 150, 54, "#ff8fa0", 1);
        mono(ctx, val, 470, 645 + i * 150, 54, "#ffffff", 1);
        ctx.restore();
      });
      ctx.restore();
    }
    const tq = t < tt.hora - 0.1 ? 0 : t < tt.tokens - 0.1 ? 1 : 2;
    const titles: [string, string, number][] = [["QUE MODELO", "USAS", B.datos], ["A QUE", "HORA", tt.hora - 0.1], ["CUANTOS", "TOKENS", tt.tokens - 0.1]];
    pixelTitle(ctx, titles[tq][0], titles[tq][1], 200, pop(t, titles[tq][2]) * k, "#ffffff", "#ff7ac0");
  }
  // ===== 13. EXPLOTA EN X (+ titular real de Xataka) =====
  if (t > B.x - 0.1 && t < B.cierra + 0.3) {
    const k = out(t, B.cierra);
    const bq = t > tt.explota - 0.1 ? pop(t, tt.explota - 0.1, 0.35) * k : 0;
    boom(ctx, 540, 600, bq * (0.95 + 0.05 * Math.sin(t * 12)), YEL);
    const xq = pop(t, B.x) * k;
    if (xq > 0) { ctx.save(); ctx.translate(540, 600); ctx.scale(xq, xq); box(ctx, -110, -110, 220, 220, "#000", OUT, 7, 8); ctx.restore(); img(ctx, "x", 540, 600, 170 * xq, 170 * xq); }
    if (t > tt.explota - 0.1) shotCard(ctx, "xataka", 540, 1010, 800, pop(t, tt.explota - 0.1) * k, 0.015);
    pixelTitle(ctx, "LA POLEMICA", "EXPLOTA EN X", 200, pop(t, B.x) * k, "#ffffff", YEL);
  }
  // ===== 14. CERRARÍAN EL CÓDIGO... Y SE DESDICEN =====
  if (t > B.cierra - 0.1 && t < B.pr + 0.3) {
    const k = out(t, B.pr);
    const q = pop(t, B.cierra) * k;
    if (q > 0) { ctx.save(); ctx.translate(540, 760); ctx.scale(q, q); box(ctx, -330, -230, 660, 460, "#0d1117", OUT, 7, 10); ctx.restore(); img(ctx, "github", 540, 700, 230 * q, 230 * q); mono(ctx, "pingdotgg/t3code", 540, 900 * 1, 40 * q, "#dfe6ff", q, "center"); }
    const closed = t > tt.cerrarian && t < tt.desdijeron;
    if (t > tt.cerrarian - 0.1) lock(ctx, 790, 560, pop(t, tt.cerrarian - 0.1) * k * (t > tt.desdijeron ? out(t, tt.desdijeron + 0.35, 0.3) : 1) * 1.1, closed ? RED : GRN);
    if (t > tt.desdijeron - 0.1) stampK(k, ctx, "SE DESDICEN", 540, 1150, t, tt.desdijeron - 0.1, YEL, -0.08, 70);
    pixelTitle(ctx, t < tt.desdijeron - 0.1 ? "IBAN A CERRAR" : "...Y AL FINAL", t < tt.desdijeron - 0.1 ? "EL CODIGO" : "NO", 200, pop(t, t < tt.desdijeron - 0.1 ? B.cierra : tt.desdijeron - 0.1) * k, "#ffffff", t < tt.desdijeron - 0.1 ? RED : YEL);
  }
  // ===== 15. YA NO LEEN TUS ARCHIVOS (vídeo real del PR) =====
  if (t > B.pr - 0.1 && t < B.sigue + 0.3) {
    const k = out(t, B.sigue);
    vbox(B.pr, B.sigue);
    chip(ctx, "PR #42299 APROBADO", 540, 1290, pop(t, B.pr + 0.15) * k, GRN, OUT, 30);
    pixelTitle(ctx, "YA NO LEEN", "TUS ARCHIVOS", 200, pop(t, B.pr) * k, "#ffffff", GRN);
  }
  // ===== 16. PERO SIGUE ENCENDIDA Y SIN BOTÓN =====
  if (t > B.sigue - 0.1 && t < B.fix + 0.3) {
    const k = out(t, B.fix);
    const q = pop(t, B.sigue) * k;
    if (win(ctx, 140, 420, 800, 520, "T3 Code · Ajustes", q, { bg: "#0f1428", bar: "#2b3358" })) {
      ctx.save(); ctx.translate(540, 680); ctx.scale(q, q); ctx.translate(-540, -680);
      const rows = ["Tema", "Notificaciones", "Telemetria"];
      rows.forEach((r, i) => {
        const yy = 540 + i * 130;
        ptxt(ctx, r, 190, yy, 40, i === 2 ? "#ffb3b8" : "#dfe6ff", 1, "left");
        if (i < 2) { rr(ctx, 760, yy - 32, 120, 64, 32); ctx.fillStyle = i === 0 ? CYAN : "#2b3358"; ctx.fill(); ctx.beginPath(); ctx.arc(i === 0 ? 848 : 792, yy, 26, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); }
        else { ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = RED; ctx.lineWidth = 5; rr(ctx, 760, yy - 32, 120, 64, 32); ctx.stroke(); ctx.restore(); ptxt(ctx, "?", 820, yy, 44, RED); }
      });
      ctx.restore();
    }
    if (t > tt.sigue - 0.1) chip(ctx, "SIGUE ENCENDIDA", 540, 1030, pop(t, tt.sigue - 0.1) * k, RED, "#fff", 36);
    if (t > tt.boton - 0.15) stampK(k, ctx, "SIN BOTON", 540, 1220, t, tt.boton - 0.15, RED, -0.08, 76);
    pixelTitle(ctx, "PERO SIGUE", "ENCENDIDA", 200, pop(t, B.sigue) * k, "#ffffff", RED);
  }
  // ===== 17. APÁGALA TÚ: LA VARIABLE (doc real + terminal) =====
  if (t > B.fix - 0.1 && t < B.manda + 0.3) {
    const k = out(t, B.manda);
    shotCard(ctx, "tel", 540, 520, 900, pop(t, B.fix) * k, -0.01, "#0d1117");
    const q = pop(t, tt.variable - 0.15) * k;
    if (win(ctx, 90, 820, 900, 260, "~/.zshrc", q, { bg: "#0b0f1a", bar: "#1f4a36" })) {
      ctx.save(); ctx.translate(540, 950); ctx.scale(q, q); ctx.translate(-540, -950);
      mono(ctx, "$", 120, 930, 32, GRN, 1);
      typed(ctx, "export T3CODE_TELEMETRY_ENABLED=", 160, 930, 32, "#dfe6ff", t, tt.variable - 0.05, 30);
      if (t > tt.fals - 0.1) { ctx.save(); ctx.font = `700 32px ${MONO}`; const w0 = ctx.measureText("export T3CODE_TELEMETRY_ENABLED=").width; ctx.restore(); mono(ctx, "false", 160 + w0, 930, 32, GRN, clamp((t - tt.fals + 0.1) / 0.15)); }
      ctx.restore();
    }
    if (t > tt.fals) checkMark(ctx, 540, 1230, pop(t, tt.fals) * k * 1.1, GRN);
    pixelTitle(ctx, "APAGALA", "TU MISMO", 200, pop(t, B.fix) * k, "#ffffff", GRN);
  }
  // ===== 18. MÁNDASELO =====
  if (t > B.manda - 0.1 && t < B.cta + 0.3) {
    const k = out(t, B.cta);
    sendIcon(ctx, 540, 800, pop(t, B.manda) * k * 1.4, t);
    if (t > tt.amigo - 0.1) chip(ctx, "A ESE AMIGO QUE USA T3 CODE", 540, 1120, pop(t, tt.amigo - 0.1) * k, CYAN, OUT, 30);
    pixelTitle(ctx, "MANDASELO", "YA", 200, pop(t, B.manda) * k, "#ffffff", CYAN);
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
  const m0 = 1.2;
  if (t >= m0 - 0.3 && t < B.cta) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.6));
    const bl = [B.nombre, B.junta, B.gratis, B.giro, B.on, B.como, B.lee, B.hash, B.nombre2, B.datos, B.x, B.pr, B.sigue, B.fix, B.manda];
    const kb = bl.filter((b) => t >= b).length;
    const isLeft = (q: number) => q % 2 === 1;
    const lastB = Math.max(-9, ...bl.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const xT = (l: boolean) => (l ? 95 : 985);
    const xNow = kb === 0 ? lerp(1200, 985, inP) : lerp(xT(isLeft(kb - 1)), xT(isLeft(kb)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if ([tt.rastreando, tt.notel, tt.marzo, tt.hash, tt.ordenadores, tt.tokens, tt.boton, tt.fals].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if (t > B.como && t < B.lee) g = GEST.shrug(t);
    else if (t > B.manda) g = GEST.cheer(t);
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

export const loadT3Imgs = () =>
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
export { IMGS as T3_IMGS, ptxt as t3Ptxt, shotWin, T as t3T };

// capa de vídeo real: ventana con barra + grabación de pantalla, con la misma entrada en muelle que el lienzo
const VidLayer: React.FC<{ t: number }> = ({ t }) => {
  const tt = T();
  const B = blocks(tt) as Record<string, number>;
  const { fps } = useVideoConfig();
  return (
    <>
      {VIDS.map((v) => {
        const a = B[v.from], b = B[v.to];
        const s = pop(t, a, 0.35) * out(t, b, 0.22);
        const from = Math.max(0, Math.floor((a - 0.1) * fps));
        const dur = Math.ceil((b + 0.3 - a + 0.1) * fps);
        const c = VID_BOX;
        return (
          <Sequence key={v.src} from={from} durationInFrames={dur} layout="none">
            <div style={{ position: "absolute", left: c.x, top: c.y - 46, width: c.w, height: c.h + 46, transform: `scale(${Math.max(0, s)})`, opacity: s > 0 ? 1 : 0, background: "#0d1117", overflow: "hidden", borderRadius: 4 }}>
              <div style={{ height: 46, background: "#1b2233", display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#c9d4ff" }}>
                {["#ff5f57", "#ffbd2e", "#28c840"].map((col) => <span key={col} style={{ width: 18, height: 18, borderRadius: 9, background: col, display: "inline-block" }} />)}
                <span style={{ marginLeft: 14 }}>{v.title}</span>
              </div>
              <OffthreadVideo src={staticFile(v.src)} startFrom={v.src.includes("prfiles") ? 60 : 20} muted style={{ width: c.w, height: c.h, objectFit: "cover", objectPosition: "top" }} />
            </div>
          </Sequence>
        );
      })}
    </>
  );
};

export const T3Reel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadT3Imgs(),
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
      <VidLayer t={frame / fps} />
      {withAudio ? <Audio src={staticFile("mix/t3code.wav")} /> : null}
    </AbsoluteFill>
  );
};
