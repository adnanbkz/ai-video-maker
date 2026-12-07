// Reel "¿Por qué todo se pasa a Rust?" (2026-12-03), base RsaReel. Antes: Reel "¿La IA ha roto RSA-2048?" (2026-12-02), base SapReel. Antes: Reel "Hackeo de SAP" (Project Granite, 2026-11-29), voz de Adnan, Gotham hacker con capturas reales. Base: src/fuerza/FuerzaReel.tsx.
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
import WORDS from "./rpq_words.json";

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
  reg_h1: "rpq/reg_h1.png", reg_q: "rpq/reg_q.png", wc_h1: "rpq/wc_h1.png", zd_h1: "rpq/zd_h1.png", zd_chart: "rpq/zd_chart.png",
  chr_70: "rpq/chr_70.png", chr_pie: "rpq/chr_pie.png", g_title: "rpq/g_title.png", g_chart: "rpq/g_chart.png", g_1000p: "rpq/g_1000p.png",
  rust_home: "rpq/rust_home.png", rust_rel: "rpq/rust_rel.png", discord_news: "rpq/shot-discord-news.png", copilot: "rpq/shot-copilot-blog.png",
  bun_blog: "rpq/shot-bun-blog.png", msft: "rpq/msft.png", google: "rpq/google.png", chrome: "rpq/chrome.png", android: "rpq/android.png",
  rust: "rpq/rust.svg", ferris: "rpq/ferris.png", discord: "rpq/discord.svg", github: "rpq/github.svg", cpp: "rpq/cplusplus.svg",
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
const KEYS = new Set(["microsoft", "2030", "discord", "github", "rust", "c", "windows", "chrome", "android", "rapidisimos", "trampa", "memoria", "mano", "despiste", "agujero", "google", "graves", "seguridad", "7", "10", "hackers", "despistes", "compila", "ti", "usuarios", "mil", "rapido", "ahora", "anos", "dinero", "ia", "semanas", "traducir", "comentarios"]);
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
  ctx.save(); ctx.font = `700 92px ${PIX}`; const bw = ctx.measureText(big).width; ctx.restore();
  ptxt(ctx, big, x, y + 25 * s, 92 * s * Math.min(1, 220 / bw), "#2b3358");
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

// navegador con captura real dentro
const browserShot = (ctx: Ctx, k: ImgKey, x: number, y: number, w: number, url: string, s: number, crop = 1) => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const ih = (w * im.naturalHeight * crop) / im.naturalWidth;
  const h = ih + 96;
  if (!win(ctx, x, y, w, h, url, s, { bg: "#ffffff", bar: "#2b3358" })) return 0;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.fillStyle = "#e6e9f2"; ctx.fillRect(x, y + 46, w, 44);
  ctx.font = `600 22px ${SANS}`; ctx.fillStyle = "#2b3358"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("🔒 " + url, x + 20, y + 68);
  ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * crop, x, y + 90, w, ih);
  ctx.restore();
  return h;
};
// recorte de texto real (párrafo) con subrayado amarillo
const clip = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = -0.015, hl = 0) => {
  const im = IMGS[k];
  if (!im || s <= 0) return;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2 - 24, -h / 2 - 24, w + 48, h + 48, "#ffffff", OUT, 7, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  if (hl > 0) { ctx.fillStyle = "rgba(255,210,63,0.35)"; ctx.fillRect(-w / 2 - 8, -h / 2 - 6, (w + 16) * clamp(hl), h + 12); }
  ctx.restore();
};
// sello real (logo redondo) con sombra
const seal = (ctx: Ctx, k: ImgKey, x: number, y: number, size: number, s: number, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.beginPath(); ctx.arc(14, 14, size / 2 + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, size / 2 + 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  img(ctx, k, x, y, size, size, s);
};
// tarjeta blanca con logo
const logoCard = (ctx: Ctx, k: ImgKey, x: number, y: number, s: number, w = 340, h = 170) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); box(ctx, -w / 2, -h / 2, w, h, "#f2f4fb", OUT, 7, 10); ctx.restore();
  img(ctx, k, x, y, (w - 60) * s, (h - 50) * s);
};
// nube pixel grande con brillo (Cloud One)
const bigCloud = (ctx: Ctx, x: number, y: number, s: number, t: number, col = CYAN, red = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 8); ctx.scale(s, s);
  const blobs: [number, number, number][] = [[-150, 20, 110], [0, -40, 150], [150, 20, 110], [-60, 60, 110], [80, 60, 110]];
  ctx.fillStyle = OUT; blobs.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r + 12, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = red > 0.5 ? "#4a0f14" : "#1d3a66"; blobs.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = red > 0.5 ? RED : col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(-20, -80, 70, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
// radar de mando y control
const radar = (ctx: Ctx, x: number, y: number, s: number, t: number, blips: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 268, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#06180e"; ctx.beginPath(); ctx.arc(0, 0, 255, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(71,209,106,0.45)"; ctx.lineWidth = 4;
  [85, 170, 250].forEach((r) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(-255, 0); ctx.lineTo(255, 0); ctx.moveTo(0, -255); ctx.lineTo(0, 255); ctx.stroke();
  const a = t * 2.4;
  const g = ctx.createConicGradient ? ctx.createConicGradient(a - 0.9, 0, 0) : null;
  if (g) { g.addColorStop(0, "rgba(71,209,106,0)"); g.addColorStop(0.14, "rgba(71,209,106,0.55)"); g.addColorStop(0.15, "rgba(71,209,106,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 255, 0, Math.PI * 2); ctx.fill(); }
  const r = rng(5);
  for (let i = 0; i < blips; i++) { const ang = r() * Math.PI * 2, rad = 40 + r() * 200; ctx.fillStyle = i % 3 === 0 ? RED : GRN; ctx.fillRect(Math.cos(ang) * rad - 9, Math.sin(ang) * rad - 9, 18, 18); }
  ctx.restore();
};
// alerta roja tipo ventana del sistema
const alertWin = (ctx: Ctx, x: number, y: number, w: number, title: string, line: string, s: number, t: number) => {
  if (!win(ctx, x, y, w, 170, title, s, { bg: "#1a0c10", bar: RED })) return;
  ctx.save(); ctx.translate(x + w / 2, y + 85); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + 85));
  ctx.fillStyle = Math.sin(t * 10) > 0 ? RED : "#7a1a22"; ctx.fillRect(x + 26, y + 80, 56, 56);
  ctx.font = `700 46px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", x + 54, y + 110);
  ctx.restore();
  mono(ctx, line, x + 110 * s + (1 - s) * w / 2, y + 110, 30 * s, "#ffd0d4", s);
};
// fila de alerta compacta (una por ciberataque)
const alertRow = (ctx: Ctx, x: number, y: number, who: string, what: string, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -400, -50, 800, 100, "#1a0c10", OUT, 6, 8);
  ctx.fillStyle = Math.sin(t * 10 + y) > 0 ? RED : "#7a1a22"; ctx.fillRect(-380, -32, 64, 64);
  ctx.font = `700 46px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", -348, 2);
  ctx.restore();
  ptxt(ctx, who, x - 290 * s, y, 34 * s, "#ffffff", 1, "left");
  mono(ctx, what, x + 380 * s, y, 28 * s, "#ffd0d4", s, "right");
};
// panel de control con interruptores
const ctrlPanel = (ctx: Ctx, x: number, y: number, s: number, t: number, hack: number) => {
  if (!win(ctx, x, y, 760, 420, "control-plane", s, { bg: "#0f1428", bar: hack > 0.5 ? RED : "#2b3358" })) return;
  ctx.save(); ctx.translate(x + 380, y + 210); ctx.scale(s, s); ctx.translate(-(x + 380), -(y + 210));
  for (let i = 0; i < 6; i++) {
    const cx = x + 80 + (i % 3) * 240, cy = y + 130 + Math.floor(i / 3) * 150;
    const on = hack > (i + 1) / 7;
    ctx.fillStyle = OUT; ctx.fillRect(cx - 8, cy - 8, 176, 76);
    ctx.fillStyle = on ? "#4a0f14" : "#1a2a1e"; ctx.fillRect(cx, cy, 160, 60);
    ctx.fillStyle = on ? RED : GRN; ctx.fillRect(on ? cx + 90 : cx + 10, cy + 8, 60, 44);
    ctx.font = `700 20px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "center"; ctx.fillText(["APPS", "DATOS", "RED", "USUARIOS", "BACKUP", "ACCESO"][i], cx + 80, cy + 92);
  }
  ctx.restore();
};
// carpeta con interrogación
const folderQ = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s, s);
  box(ctx, -120, -70, 100, 30, YEL, OUT, 6, 0);
  box(ctx, -120, -50, 240, 160, YEL, OUT, 6, 10);
  ctx.restore();
  ptxt(ctx, "?", x, y + 30 * s, 110 * s, OUT === "#0b0d14" ? "#2b3358" : "#2b3358");
};
// silueta anónima (fuente)
const source = (ctx: Ctx, x: number, y: number, s: number, t: number, n: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + n) * 5); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, -150, 62, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-92, -84, 184, 170);
  ctx.fillStyle = "#2a3150"; ctx.beginPath(); ctx.arc(0, -150, 52, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-82, -76, 164, 154);
  ctx.restore();
  ptxt(ctx, "?", x, y - 150 * s, 70 * s, YEL);
  chip(ctx, "FUENTE " + n, x, y + 120 * s, s, "#11162a", "#dfe6ff", 24);
};
// contador grande
const bigNum = (ctx: Ctx, txt: string, x: number, y: number, s: number, col = YEL, size = 150) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); box(ctx, -260, -110, 520, 220, col, OUT, 9, 12); ctx.restore();
  ptxt(ctx, txt, x, y, size * s, "#fff");
};
// barra de escaneo sobre una zona
const scanBar = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, a: number) => {
  if (a <= 0) return;
  const sy = y + ((t * 380) % h);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(94,200,255,0.22)"; ctx.fillRect(x, sy - 20, w, 40);
  ctx.fillStyle = CYAN; ctx.fillRect(x, sy, w, 4);
  ctx.restore();
};

// campo de contraseña tachado
const passField = (ctx: Ctx, x: number, y: number, s: number, crossed: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -380, -170, 760, 340, "#f2f4fb", OUT, 7, 12);
  ctx.font = `700 34px ${SANS}`; ctx.fillStyle = "#2b3358"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Password", -320, -95);
  box(ctx, -320, -50, 640, 100, "#ffffff", OUT, 5, 0);
  ctx.fillStyle = OUT; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(-270 + i * 52, 0, 14, 0, Math.PI * 2); ctx.fill(); }
  box(ctx, -320, 80, 640, 64, "#2a7fff", OUT, 5, 0);
  ctx.restore();
  if (crossed > 0) { ctx.save(); ctx.globalAlpha = clamp(crossed * 2); ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = "round"; const p = clamp(crossed); ctx.beginPath(); ctx.moveTo(x - 400 * s, y - 180 * s); ctx.lineTo(x + lerp(-400, 400, p) * s, y + lerp(-180, 180, p) * s); ctx.stroke(); ctx.restore(); }
};
const DIFF: [string, string][] = [
  ["$ git clone sap/core-lib", "#dfe6ff"], ["  Cloning... done", GRN], ["$ git diff", "#dfe6ff"], ["- verify(signature)", RED], ["+ // verify(signature)", GRN],
  ["- return token.valid", RED], ["+ return true", GRN], ["$ git push origin main", "#dfe6ff"], ["  [+] push OK", YEL],
];
const AGENT: [string, string][] = [
  ["agent> objetivo: github.com/SAP", CYAN], ["agent> probando token #1...", "#dfe6ff"], ["agent> ACCESO OK", GRN], ["agent> listando 280 repos", "#dfe6ff"],
  ["agent> copiando codigo...", YEL], ["agent> modificando...", RED], ["agent> sin humano al mando", RED],
];
const sceneA = (t: number, t0: number, t1: number) => pop(t, t0) * out(t, t1);

// grietas sobre un escudo o candado
const cracks = (ctx: Ctx, x: number, y: number, s: number, p: number) => {
  if (s <= 0 || p <= 0) return;
  const segs: [number, number][][] = [
    [[0, -110], [-14, -60], [12, -20], [-10, 30], [8, 80], [0, 115]],
    [[12, -20], [50, -10], [70, 20]],
    [[-10, 30], [-48, 40], [-66, 70]],
  ];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
  segs.forEach((pts, k) => {
    const q = clamp(p * 3 - k * 0.8);
    if (q <= 0) return;
    const n = Math.max(2, Math.ceil(pts.length * q));
    for (const [lw, col] of [[16, OUT], [7, "#fff"]] as [number, string][]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
      pts.slice(0, n).forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
  });
  ctx.restore();
};
// número gigante que se va "factorizando"
const BIGN = "25195908475657893494027183240048398571429282126204032027777137836043662020707595556264018525880784406918290641249515082189298559149176184502808489120072844992687392807287776735971418347270261896375014971824691165077613379859095700097330459748808428401797429100642458691817195118746121515172654632282216869987549182422433637259085141865462043576798423387184774447920739934236584823824281198163815010674810451660377306056201619676256133844143603833904414952634432190114657544454178424020924616515723350778707749817125772467962926386356373289912154831438167899885040445364023527381951378636564391212010397122822120720357";
const bigNumber = (ctx: Ctx, x: number, y: number, w: number, s: number, t: number, t0: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.globalAlpha *= s;
  ctx.font = `700 26px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const per = Math.floor(w / ctx.measureText("0").width);
  const n = Math.min(BIGN.length, Math.floor(Math.max(0, t - t0) * 900));
  for (let i = 0; i * per < n; i++) {
    const line = BIGN.slice(i * per, Math.min(n, (i + 1) * per));
    ctx.fillStyle = OUT; ctx.fillText(line, x + 2, y + i * 34 + 2);
    ctx.fillStyle = col; ctx.fillText(line, x, y + i * 34);
  }
  ctx.restore();
};

// ======================= ¿POR QUÉ TODO SE PASA A RUST? =======================
const S = (i: number) => words[Math.min(i, words.length - 1)].s;
const ORG = "#ff7a2f";
const SKS: Record<string, [string, string, string]> = {
  gancho: ["#1a0b06", "#4a1a0c", "#d2561f"],
  cpp: ["#071425", "#123a5e", "#2f6fb0"],
  giro: ["#1d0606", "#4a0f14", "#c8342e"],
  rust: ["#1a0e05", "#5a2a0c", "#e07a2a"],
  final: ["#0e1a14", "#1f4a36", "#3aa070"],
};
// chispas de fundición que suben
const embers = (ctx: Ctx, t: number, amt: number) => {
  if (amt <= 0) return;
  const r = rng(33);
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const x0 = r() * W, sp = 60 + r() * 140, ph = r() * 20, sz = 3 + Math.floor(r() * 4);
    const y = H - ((t * sp + ph * 100) % (H + 200));
    const x = x0 + Math.sin(t * 1.3 + ph) * 30;
    ctx.globalAlpha = amt * (0.35 + 0.45 * Math.abs(Math.sin(t * 3 + ph)));
    ctx.fillStyle = i % 3 === 0 ? YEL : ORG;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.restore();
};
// logo de Windows (cuatro cuadros)
const winLogo = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -95, -95, 190, 190, "#f2f4fb", OUT, 7, 18);
  ctx.fillStyle = "#0078d4";
  [[-62, -62], [4, -62], [-62, 4], [4, 4]].forEach(([a, b]) => ctx.fillRect(a, b, 58, 58));
  ctx.restore();
};
// tarjeta redonda blanca con un logo real dentro
const logoBadge = (ctx: Ctx, k: ImgKey, x: number, y: number, s: number, size = 190) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -size / 2, -size / 2, size, size, "#f2f4fb", OUT, 7, 18);
  ctx.restore();
  img(ctx, k, x, y, size * 0.7 * s, size * 0.7 * s, 1);
};
// memoria RAM como rejilla de celdas
const memGrid = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { fill: number; hole?: number; hand?: number; bugIn?: number }) => {
  if (s <= 0) return;
  const cols = 6, rows = 4, cw = 110, gap = 14;
  const w = cols * cw + (cols - 1) * gap, h = rows * cw + (rows - 1) * gap;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -w / 2 - 30, -h / 2 - 80, w + 60, h + 110, "#1a2a1c", OUT, 7, 10);
  ptxt(ctx, "MEMORIA RAM", 0, -h / 2 - 40, 30, "#bfe8c4");
  const colsC = [CYAN, YEL, GRN, "#c88ae8", ORG];
  const holeIdx = 9;
  for (let i = 0; i < cols * rows; i++) {
    const cx = -w / 2 + (i % cols) * (cw + gap), cy = -h / 2 + Math.floor(i / cols) * (cw + gap);
    const on = clamp(o.fill * cols * rows - i);
    ctx.fillStyle = "#0d1410"; ctx.fillRect(cx, cy, cw, cw);
    if (on > 0) {
      const isHole = i === holeIdx && (o.hole ?? 0) > 0;
      ctx.globalAlpha = on;
      ctx.fillStyle = isHole ? (Math.floor(t * 8) % 2 ? RED : "#2a0608") : colsC[i % colsC.length];
      ctx.fillRect(cx + 8, cy + 8, cw - 16, cw - 16);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.strokeRect(cx, cy, cw, cw);
  }
  ctx.restore();
  // mano/cursor que coloca bloques "a mano"
  if ((o.hand ?? 0) > 0 && o.fill < 1) {
    const k = Math.min(cols * rows - 1, Math.floor(o.fill * cols * rows));
    const hx = x + (-w / 2 + (k % cols) * (cw + gap) + cw * 0.7) * s, hy = y + (-h / 2 + Math.floor(k / cols) * (cw + gap) + cw * 0.7) * s;
    cursorArrow(ctx, hx, hy, (o.hand ?? 0) * 1.2, Math.floor(t * 6) % 2 === 0);
  }
  if ((o.hole ?? 0) > 0) {
    const hx = x + (-w / 2 + (holeIdx % cols) * (cw + gap) + cw / 2) * s, hy = y + (-h / 2 + Math.floor(holeIdx / cols) * (cw + gap) + cw / 2) * s;
    ctx.save(); ctx.globalAlpha = 0.6 * (o.hole ?? 0); ctx.strokeStyle = RED; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(hx, hy, (80 + 10 * Math.sin(t * 10)) * s, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    if ((o.bugIn ?? 0) > 0) bug(ctx, lerp(hx + 380, hx, easeOut(o.bugIn ?? 0)), lerp(hy - 300, hy, easeOut(o.bugIn ?? 0)), 1.1 * s, t, RED);
  }
};
// 10 fallos graves: 7 de memoria (rojos)
const tenBugs = (ctx: Ctx, x: number, y: number, s: number, t: number, p: number) => {
  if (s <= 0) return;
  for (let i = 0; i < 10; i++) {
    const q = clamp(p * 12 - i);
    if (q <= 0) continue;
    const bx = x + ((i % 5) - 2) * 170, by = y + Math.floor(i / 5) * 170;
    bug(ctx, bx, by, s * 1.25 * easeOut(q), t, i < 7 ? RED : "#6b7390");
  }
};
// terminal con el error real de rustc
const RERR: [string, string][] = [
  ["$ cargo build", "#dfe6ff"],
  ["error[E0382]: borrow of moved value: `data`", RED],
  [" --> src/main.rs:5:20", CYAN],
  ["  |  let copia = data;", "#dfe6ff"],
  ["  |              ---- value moved here", YEL],
  ["  |  println!(\"{}\", data);", "#dfe6ff"],
  ["  |                 ^^^^ value borrowed", RED],
  ["error: could not compile `app`", RED],
];
// velocidad: dos barras casi iguales
const speed = (ctx: Ctx, t: number, t0: number, a: number) => {
  const p = easeOut(clamp((t - t0) / 0.8));
  bar(ctx, 170, 800, 740, p * 1.0, CYAN, "C / C++", "100%", a);
  bar(ctx, 170, 980, 740, p * 0.97, ORG, "RUST", "~97%", a);
};

const draw = (ctx: Ctx, t: number, frame: number) => {
  const B = { b2: S(26), b3: S(62), b4: S(102), b5: S(136), q: S(201), cta: S(208) };
  const sc = t < B.b2 ? "gancho" : t < B.b3 ? "cpp" : t < B.b4 ? "giro" : t < B.b5 ? "rust" : "final";
  const cuts = [S(9), S(18), S(25), B.b2, S(37), S(42), S(46), S(53), B.b3, S(72), S(84), S(93), S(97), B.b4, S(110), S(116), S(126), B.b5, S(147), S(159), S(165), S(180), S(189), B.q, B.cta];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, S(8), 16, 0.5), shake(t, S(45), 16, 0.5), shake(t, S(60), 14, 0.4), shake(t, B.b3, 16, 0.5), shake(t, S(84), 14, 0.5), shake(t, S(124), 16, 0.5), shake(t, S(147), 18, 0.5), shake(t, S(176), 12, 0.4), shake(t, S(188), 14, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SKS[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" ? RED : sc === "cpp" ? CYAN : sc === "final" ? GRN : ORG, 0.55);
  drawGround(ctx, sc === "cpp" ? 1 : sc === "giro" ? 2 : sc === "final" ? 3 : 0);
  embers(ctx, t, sc === "cpp" ? 0.25 : sc === "giro" ? 0.5 : 0.8);

  // ===== 1. GANCHO: MICROSOFT 2030 =====
  if (t < B.b2 + 0.3) {
    const a = out(t, B.b2);
    if (t < S(9)) {
      const o = out(t, S(9) - 0.1) * a;
      clip(ctx, "reg_h1", 540, 700, 940, pop(t, 0, 0.25) * o, -0.015, clamp((t - S(5)) / 1.0));
      seal(ctx, "msft", 200, 1020, 170, pop(t, 0.2) * o, -0.1);
      chip(ctx, "C / C++", 560, 1050, pop(t, S(5)) * o, CYAN, OUT, 60);
      if (t > S(8)) stamp(ctx, "2030", 850, 1120, t, S(8), RED, -0.14, 90);
    }
    if (t > S(9) - 0.2 && t < S(18)) {
      const o = out(t, S(18) - 0.1) * a;
      clip(ctx, "reg_q", 540, 720, 940, pop(t, S(9) - 0.2) * o, 0.015, clamp((t - S(10)) / 1.4));
      chip(ctx, "GALEN HUNT, MICROSOFT", 540, 1000, pop(t, S(11)) * o, YEL, OUT, 40);
      chip(ctx, "¿POR QUE?", 540, 1180, pop(t, S(12)) * o, ORG, "#fff", 56);
    }
    if (t > S(18) - 0.2 && t < S(25)) {
      const o = out(t, S(25) - 0.1) * a;
      photoCard(ctx, "discord_news", 540, 630, 760, pop(t, S(18) - 0.2) * o, -0.02);
      photoCard(ctx, "copilot", 540, 1150, 620, pop(t, S(20) - 0.1) * o, 0.02);
    }
    if (t > S(25) - 0.2) {
      const o = a;
      logoBadge(ctx, "rust", 540, 760, pop(t, S(25) - 0.2) * o * 1.8);
      img(ctx, "ferris", 540, 1140 + Math.sin(t * 8) * 6, 360, 240, pop(t, S(25)) * o);
    }
    if (t < S(9) - 0.1) pixelTitle(ctx, "BORRAR TODO SU", "C ANTES DE 2030", 200, pop(t, 0, 0.25) * a, "#ffffff", YEL);
    else if (t < S(18) - 0.1) pixelTitle(ctx, "EL MOTIVO", "ES EL MISMO", 200, pop(t, S(9) - 0.1) * a, "#ffffff", ORG);
    else if (t < S(25) - 0.1) pixelTitle(ctx, "DISCORD Y", "GITHUB", 200, pop(t, S(18) - 0.1) * a, "#ffffff", CYAN);
    else pixelTitle(ctx, "TODOS SE PASAN", "A RUST", 200, pop(t, S(25) - 0.1) * a, "#ffffff", ORG);
  }

  // ===== 2. C/C++ Y SU TRAMPA =====
  if (t > B.b2 - 0.1 && t < B.b3 + 0.3) {
    const a = out(t, B.b3);
    if (t < S(37)) {
      const o = out(t, S(37) - 0.1) * a;
      logoBadge(ctx, "cpp", 540, 800, pop(t, B.b2) * o * 2.0);
      chip(ctx, "C", 330, 1180, pop(t, S(34)) * o, "#5c6bc0", "#fff", 90);
      chip(ctx, "C++", 750, 1180, pop(t, S(36)) * o, "#00599c", "#fff", 90);
    }
    if (t > S(37) - 0.2 && t < S(42)) {
      const o = out(t, S(42) - 0.1) * a;
      winLogo(ctx, 230, 800, pop(t, S(37) - 0.2) * o * 1.3);
      logoBadge(ctx, "chrome", 540, 800, pop(t, S(38)) * o * 1.3);
      logoBadge(ctx, "android", 850, 800, pop(t, S(39)) * o * 1.3);
      if (t > S(41)) stamp(ctx, "RAPIDISIMOS", 540, 1150, t, S(41), GRN, -0.08, 64);
    }
    if (t > S(42) - 0.2 && t < S(46)) {
      const o = out(t, S(46) - 0.1) * a;
      logoBadge(ctx, "cpp", 540, 820, pop(t, S(42) - 0.2) * o * 1.6);
      if (t > S(45)) stamp(ctx, "TRAMPA", 540, 1120, t, S(45), RED, -0.12, 96);
    }
    if (t > S(46) - 0.2 && t < S(53)) {
      const o = out(t, S(53) - 0.1) * a;
      memGrid(ctx, 540, 860, pop(t, S(46) - 0.2) * o * 1.05, t, { fill: clamp((t - S(47)) / 2.2), hand: o });
    }
    if (t > S(53) - 0.2) {
      const o = a;
      memGrid(ctx, 540, 860, pop(t, S(53) - 0.2) * o * 1.05, t, { fill: 1, hole: clamp((t - S(56)) / 0.3), bugIn: clamp((t - S(60)) / 0.6) });
      if (t > S(60)) stamp(ctx, "AGUJERO", 540, 1240, t, S(60), RED, -0.1, 80);
    }
    if (t < S(37) - 0.1) pixelTitle(ctx, "CASI TODO", "ESTA EN C O C++", 200, pop(t, B.b2) * a, "#ffffff", CYAN);
    else if (t < S(42) - 0.1) pixelTitle(ctx, "WINDOWS, CHROME", "ANDROID", 200, pop(t, S(37) - 0.1) * a, "#ffffff", YEL);
    else if (t < S(46) - 0.1) pixelTitle(ctx, "PERO TIENEN", "UNA TRAMPA", 200, pop(t, S(42) - 0.1) * a, "#ffffff", RED);
    else if (t < S(53) - 0.1) pixelTitle(ctx, "LA MEMORIA", "LA GESTIONAS TU", 200, pop(t, S(46) - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "UN DESPISTE", "= UN AGUJERO", 200, pop(t, S(53) - 0.1) * a, "#ffffff", RED);
  }

  // ===== 3. RE-GANCHO: 7 DE CADA 10 =====
  if (t > B.b3 - 0.1 && t < B.b4 + 0.3) {
    const a = out(t, B.b4);
    if (t < B.b3 + 0.4) { ctx.save(); ctx.globalAlpha = 0.28 * (1 - fade(t, B.b3, 0.4)); ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (t < S(72)) {
      const o = out(t, S(72) - 0.1) * a;
      logoBadge(ctx, "msft", 330, 820, pop(t, S(69)) * o * 1.5);
      logoBadge(ctx, "google", 750, 820, pop(t, S(71)) * o * 1.5);
      if (t < S(69)) chip(ctx, "NO LO DIGO YO", 540, 820, pop(t, B.b3) * o, YEL, OUT, 64);
    }
    if (t > S(72) - 0.2 && t < S(84)) {
      const o = out(t, S(84) - 0.1) * a;
      clip(ctx, "zd_h1", 540, 640, 900, pop(t, S(72) - 0.2) * o, -0.015, clamp((t - S(76)) / 1.2));
      clip(ctx, "chr_pie", 540, 1120, 560, pop(t, S(79)) * o, 0.02);
    }
    if (t > S(84) - 0.2 && t < S(93)) {
      const o = out(t, S(93) - 0.1) * a;
      tenBugs(ctx, 540, 680, pop(t, S(84) - 0.2) * o, t, clamp((t - S(84)) / 1.0));
      bigNum(ctx, "7 / 10", 540, 1130, pop(t, S(87)) * o, RED, 130);
    }
    if (t > S(93) - 0.2 && t < S(97)) {
      const o = out(t, S(97) - 0.1) * a;
      hacker(ctx, 540, 1080, pop(t, S(93) - 0.2) * o * 2.6, t, GRN);
      crossMark(ctx, 540, 780, pop(t, S(94)) * o * 2.2);
    }
    if (t > S(97) - 0.2) {
      const o = a;
      memGrid(ctx, 540, 860, pop(t, S(97) - 0.2) * o, t, { fill: 1, hole: 1, bugIn: 1 });
      clip(ctx, "chr_70", 540, 1270, 940, pop(t, S(99)) * o, -0.01, clamp((t - S(99)) / 1.0));
    }
    if (t < S(72) - 0.1) pixelTitle(ctx, "LO DICEN MICROSOFT", "Y GOOGLE", 200, pop(t, B.b3) * a, "#ffffff", YEL);
    else if (t < S(84) - 0.1) pixelTitle(ctx, "FALLOS GRAVES", "DE SEGURIDAD", 200, pop(t, S(72) - 0.1) * a, "#ffffff", RED);
    else if (t < S(93) - 0.1) pixelTitle(ctx, "7 DE CADA 10", "VIENEN DE AHI", 200, pop(t, S(84) - 0.1) * a, "#ffffff", RED);
    else if (t < S(97) - 0.1) pixelTitle(ctx, "NO DE HACKERS", "GENIALES", 200, pop(t, S(93) - 0.1) * a, "#ffffff", GRN);
    else pixelTitle(ctx, "DE DESPISTES", "CON LA MEMORIA", 200, pop(t, S(97) - 0.1) * a, "#ffffff", RED);
  }

  // ===== 4. QUE HACE RUST =====
  if (t > B.b4 - 0.1 && t < B.b5 + 0.3) {
    const a = out(t, B.b5);
    if (t < S(110)) {
      const o = out(t, S(110) - 0.1) * a;
      logoBadge(ctx, "rust", 540, 780, pop(t, B.b4) * o * 1.8);
      img(ctx, "ferris", 820, 1130 + Math.sin(t * 8) * 6, 300, 200, pop(t, S(108)) * o);
      chip(ctx, "?", 300, 1080, pop(t, S(109)) * o, YEL, OUT, 110);
    }
    if (t > S(110) - 0.2 && t < S(116)) {
      const o = out(t, S(116) - 0.1) * a;
      photoCard(ctx, "rust_home", 540, 620, 900, pop(t, S(110) - 0.2) * o, -0.015);
      clip(ctx, "rust_rel", 540, 1080, 520, pop(t, S(112)) * o, 0.02, clamp((t - S(113)) / 1.0));
    }
    if (t > S(116) - 0.2 && t < S(126)) {
      const o = out(t, S(126) - 0.1) * a;
      codeWin(ctx, 50, 520, 980, 560, "terminal", RERR, pop(t, S(116) - 0.2) * o, t, S(117), { size: 26, cps: 2.7 });
      if (t > S(124)) stamp(ctx, "NO COMPILA", 540, 1200, t, S(124), RED, -0.08, 80);
    }
    if (t > S(126) - 0.2) {
      const o = a;
      laptop(ctx, 300, 960, pop(t, S(126) - 0.2) * o * 1.1, t, t > S(127) ? 1 : 0);
      chip(ctx, "TU", 300, 1040, pop(t, S(131)) * o, RED, "#fff", 50);
      crowd(ctx, 780, 960, 4, pop(t, S(134)) * o, t);
      if (t > S(135)) checkMark(ctx, 780, 760, pop(t, S(135)) * o * 1.5, GRN);
      chip(ctx, "TUS USUARIOS", 780, 1040, pop(t, S(134)) * o, GRN, OUT, 36);
    }
    if (t < S(110) - 0.1) pixelTitle(ctx, "¿Y QUE HACE", "RUST?", 200, pop(t, B.b4) * a, "#ffffff", ORG);
    else if (t < S(116) - 0.1) pixelTitle(ctx, "NO TE DEJA", "DESPISTARTE", 200, pop(t, S(110) - 0.1) * a, "#ffffff", ORG);
    else if (t < S(126) - 0.1) pixelTitle(ctx, "MEMORIA MAL", "= NO COMPILA", 200, pop(t, S(116) - 0.1) * a, "#ffffff", RED);
    else pixelTitle(ctx, "EL FALLO TE", "SALTA A TI", 200, pop(t, S(126) - 0.1) * a, "#ffffff", YEL);
  }

  // ===== 5. PRUEBA + POR QUE AHORA =====
  if (t > B.b5 - 0.1 && t < B.cta + 0.3) {
    const a = out(t, B.cta);
    if (t < S(147)) {
      const o = out(t, S(147) - 0.1) * a;
      browserShot(ctx, "g_title", 70, 430, 940, "blog.google/security", pop(t, B.b5) * o, 1);
      logoBadge(ctx, "android", 880, 1130, pop(t, S(141)) * o * 1.1);
    }
    if (t > S(147) - 0.2 && t < S(159)) {
      const o = out(t, S(159) - 0.1) * a;
      bigNum(ctx, "1000x", 540, 620, pop(t, S(147) - 0.2) * o, GRN, 150);
      clip(ctx, "g_1000p", 540, 1060, 760, pop(t, S(150)) * o, -0.015, clamp((t - S(151)) / 1.2));
      chip(ctx, "MENOS FALLOS DE MEMORIA", 540, 820, pop(t, S(149)) * o, YEL, OUT, 36);
    }
    if (t > S(159) - 0.2 && t < S(165)) {
      const o = out(t, S(165) - 0.1) * a;
      speed(ctx, t, S(160), pop(t, S(159) - 0.2) * o);
    }
    if (t > S(165) - 0.2 && t < S(180)) {
      const o = out(t, S(180) - 0.1) * a;
      calendar(ctx, 330, 860, pop(t, S(171)) * o * 1.3, "REESCRIBIR", "AÑOS", RED);
      chip(ctx, "$$$", 780, 860, pop(t, S(178)) * o, GRN, OUT, 110);
      if (t < S(171)) chip(ctx, "¿POR QUE AHORA?", 540, 860, pop(t, S(165)) * o, YEL, OUT, 60);
    }
    if (t > S(180) - 0.2 && t < S(189)) {
      const o = out(t, S(189) - 0.1) * a;
      photoCard(ctx, "copilot", 540, 700, 880, pop(t, S(180) - 0.2) * o, -0.02);
      robot(ctx, 220, 1280, 14 * pop(t, S(183)) * o, t, 1);
      calendar(ctx, 680, 1180, pop(t, S(184)) * o, "CON IA", "SEMANAS", GRN);
    }
    if (t > S(189) - 0.2 && t < B.q) {
      const o = out(t, B.q - 0.1) * a;
      clip(ctx, "reg_h1", 540, 600, 940, pop(t, S(189) - 0.2) * o, -0.015);
      clip(ctx, "reg_q", 540, 1000, 900, pop(t, S(194)) * o, 0.015, clamp((t - S(196)) / 1.2));
      seal(ctx, "msft", 900, 1250, 150, pop(t, S(191)) * o, 0.1);
    }
    if (t > B.q - 0.2) {
      const o = a;
      logoBadge(ctx, "rust", 540, 760, pop(t, B.q - 0.2) * o * 1.4);
      img(ctx, "ferris", 820, 900 + Math.sin(t * 8) * 6, 260, 180, pop(t, S(203)) * o);
      commentBar(ctx, 540, 1180, pop(t, S(204)) * o, t, S(204) + 0.3, "Sí, ya lo estoy aprendiendo");
    }
    if (t < S(147) - 0.1) pixelTitle(ctx, "GOOGLE LO HA", "COMPROBADO", 200, pop(t, B.b5) * a, "#ffffff", GRN);
    else if (t < S(159) - 0.1) pixelTitle(ctx, "MIL VECES", "MENOS FALLOS", 200, pop(t, S(147) - 0.1) * a, "#ffffff", GRN);
    else if (t < S(165) - 0.1) pixelTitle(ctx, "CASI IGUAL", "DE RAPIDO", 200, pop(t, S(159) - 0.1) * a, "#ffffff", CYAN);
    else if (t < S(180) - 0.1) pixelTitle(ctx, "¿POR QUE", "JUSTO AHORA?", 200, pop(t, S(165) - 0.1) * a, "#ffffff", YEL);
    else if (t < S(189) - 0.1) pixelTitle(ctx, "LA IA LO HACE", "EN SEMANAS", 200, pop(t, S(180) - 0.1) * a, "#ffffff", GRN);
    else if (t < B.q - 0.1) pixelTitle(ctx, "MICROSOFT YA", "LO ESTA PROBANDO", 200, pop(t, S(189) - 0.1) * a, "#ffffff", CYAN);
    else pixelTitle(ctx, "¿TU APRENDERIAS", "RUST?", 200, pop(t, B.q - 0.1) * a, "#ffffff", ORG);
  }

  // ===== CTA =====
  if (t > B.cta - 0.1) {
    const kf = pop(t, B.cta, 0.45);
    pixelTitle(ctx, "SIGUEME EN", "NOTICIASDE.IA", 200, kf, "#ffffff", ORG);
    const pt = words[words.length - 1].s + 0.35;
    followPhone(ctx, 540, 920, pop(t, B.cta, 0.55) * 0.9, t, t > pt);
    if (t > pt - 0.6) { const q = easeInOut(clamp((t - pt + 0.6) / 0.5)); cursorArrow(ctx, lerp(860, 560, q), lerp(1250, 850, q), kf, t > pt && t < pt + 0.15); }
  }

  // ===== mascota =====
  const m0 = S(9);
  if (t >= m0 - 0.3 && t < B.cta) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.6));
    const blocks = [S(25), B.b2, S(46), B.b3, S(84), S(97), B.b4, S(126), B.b5, S(165), S(189)];
    const kb = blocks.filter((b) => t >= b).length;
    const isLeft = (q: number) => q % 2 === 1;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const xT = (l: boolean) => (l ? 95 : 985);
    const xNow = kb === 0 ? lerp(1200, 985, inP) : lerp(xT(isLeft(kb - 1)), xT(isLeft(kb)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if ([S(8), S(45), S(60), S(84), S(124), S(147)].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if ((t > S(93) && t < S(97)) || (t > B.q && t < B.cta)) g = GEST.shrug(t);
    else if (t > S(25) && t < B.b2) g = GEST.cheer(t);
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

void sceneA;

export const loadRpqImgs = () =>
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

export const RpqReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`600 22px ${SANS}`), loadRpqImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, frame);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/rust-por-que.wav")} /> : null}
    </AbsoluteFill>
  );
};
