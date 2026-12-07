// Reel "Si la IA ya programa, ¿por qué se cayó Microsoft?" (2026-11-15). Inspirado en DfuxMNXJTIC (@arjay_the_dev).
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
import { drawSky, drawGround, pixelTitle, chip } from "../batman/BatmanReel";
import { box, robot, sparks } from "../github/GithubReel";
import WORDS from "../ms_words.json";

type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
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
  outlook: "logos/ms/outlook.svg", teams: "logos/ms/teams.png", copilot: "logos/ms/copilot.png", microsoft: "logos/ms/microsoft.svg",
  nadella: "logos/ms/nadella.jpg", nbc: "logos/ms/nbc_head.png", wiki: "logos/ms/wiki_top.png",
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

// logo de Microsoft en 4 cuadrados pixel
const msLogo = (ctx: Ctx, x: number, y: number, s: number, dead = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ["#f25022", "#7fba00", "#00a4ef", "#ffb900"].forEach((c, i) => {
    const xx = (i % 2) * 52 - 50, yy = Math.floor(i / 2) * 52 - 50;
    ctx.fillStyle = OUT; ctx.fillRect(xx - 4, yy - 4, 52, 52); ctx.fillStyle = dead > rng(i + 3)() ? "#3a3a44" : c; ctx.fillRect(xx, yy, 44, 44);
  });
  ctx.restore();
};

// sede de Microsoft (edificio con racks)
const msTower = (ctx: Ctx, cx: number, t: number, s: number, o: { alert?: number; dark?: number; hit?: number; smoke?: number } = {}) => {
  if (s <= 0) return;
  const w = 440, h = 600;
  ctx.save();
  ctx.translate(cx + (o.hit ?? 0) * 9 * Math.sin(t * 70), GROUND); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-8, -h - 100, 16, 100);
  ctx.fillStyle = Math.floor(t * 2) % 2 ? RED : "#5a1a1f"; ctx.fillRect(-16, -h - 118, 32, 24);
  box(ctx, -w / 2, -h, w, h, "#1b2140", OUT, 8, 0);
  ctx.fillStyle = "#252d55"; ctx.fillRect(-w / 2, -h, 46, h);
  const r = rng(11);
  for (let yy = -h + 150; yy < -130; yy += 46)
    for (let xx = -w / 2 + 64; xx < w / 2 - 40; xx += 56) {
      const ph = r();
      const dead = (o.dark ?? 0) > ph;
      const on = Math.sin(t * (4 + ph * 9) + ph * 20) > -0.2;
      ctx.fillStyle = "#0f1428"; ctx.fillRect(xx, yy, 40, 30);
      ctx.fillStyle = dead ? "#2a0f14" : on ? GRN : "#173322"; ctx.fillRect(xx + 6, yy + 11, 10, 8);
      ctx.fillStyle = dead ? "#2a0f14" : on ? CYAN : "#123"; ctx.fillRect(xx + 22, yy + 11, 12, 8);
    }
  ctx.fillStyle = OUT; ctx.fillRect(-w / 2 - 20, -h + 8, w + 40, 108);
  ctx.fillStyle = "#f2f4fb"; ctx.fillRect(-w / 2 - 12, -h + 16, w + 24, 92);
  msLogo(ctx, -150, -h + 62, 0.62, (o.dark ?? 0) * 0.8);
  ctx.font = `700 40px ${PIX}`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = OUT;
  ctx.fillText("MICROSOFT", -100, -h + 64);
  ctx.fillStyle = OUT; ctx.fillRect(-56, -120, 112, 120);
  ctx.fillStyle = "#3c4a8a"; ctx.fillRect(-48, -112, 96, 112);
  if ((o.alert ?? 0) > 0) {
    ctx.fillStyle = `rgba(232,51,61,${0.25 * (o.alert ?? 0) * (0.6 + 0.4 * Math.sin(t * 12))})`;
    ctx.fillRect(-w / 2 - 30, -h - 30, w + 60, h + 30);
  }
  ctx.restore();
  if ((o.smoke ?? 0) > 0) {
    ctx.save(); ctx.globalAlpha = 0.35 * (o.smoke ?? 0);
    for (let i = 0; i < 8; i++) { const p = (t * 0.5 + i / 8) % 1; ctx.fillStyle = "#3a3a48"; const rr = 30 + p * 60; ctx.fillRect(cx + 20 + Math.sin(i * 3 + t) * 40 - rr / 2, GROUND - h * s - 40 - p * 300, rr, rr); }
    ctx.restore();
  }
};

// carta de app (logo real) que se "desconecta"
const appCard = (ctx: Ctx, k: ImgKey, name: string, cx: number, cy: number, s: number, t: number, dead: number) => {
  if (s <= 0) return;
  const w = 270, h = 270;
  const bob = Math.sin(t * 2.4 + cx * 0.01) * 6;
  ctx.save(); ctx.translate(cx + (dead > 0 && dead < 0.4 ? Math.sin(t * 80) * 6 : 0), cy + bob); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "#141a33", OUT, 8, 12);
  ctx.strokeStyle = dead > 0.3 ? RED : CYAN; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
  ctx.restore();
  img(ctx, k, cx, cy + bob - 10, 170 * s, 170 * s, 1, 1 - 0.55 * clamp(dead * 2));
  chip(ctx, name, cx, cy + bob + (h / 2) * s + 8, s * 0.85, OUT, dead > 0.3 ? RED : "#fff", 28);
  if (dead > 0.3) crossMark(ctx, cx + 100 * s, cy + bob - 100 * s, pop(dead, 0.3, 0.3) * s);
};

// notificación de error estilo nativo
const notif = (ctx: Ctx, x: number, y: number, s: number, k: ImgKey, msg: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -190, -48, 380, 96, "#f2f4fb", OUT, 5, 8);
  ctx.restore();
  img(ctx, k, x - 140 * s, y, 56 * s, 56 * s);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `700 22px ${SANS}`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = OUT;
  ctx.fillText(msg, -95, -12);
  ctx.font = `700 18px ${SANS}`; ctx.fillStyle = RED; ctx.fillText("Sin conexión", -95, 16);
  ctx.restore();
};

// globo pixel con focos rojos
const globe = (ctx: Ctx, x: number, y: number, s: number, t: number, red: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1f4f8a"; ctx.beginPath(); ctx.arc(0, 0, 200, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 200, 0, Math.PI * 2); ctx.clip();
  const off = (t * 40) % 400;
  const land: [number, number, number, number][] = [[-170, -110, 120, 90], [-130, -20, 70, 130], [-10, -140, 90, 60], [10, -60, 110, 70], [30, 20, 70, 110], [120, -110, 120, 100], [150, 60, 80, 60]];
  for (const dx of [0, -400]) for (const [lx, ly, lw, lh] of land) { ctx.fillStyle = "#3fae6a"; ctx.fillRect(lx + off + dx, ly, lw, lh); ctx.fillStyle = "#2f8a52"; ctx.fillRect(lx + off + dx, ly + lh - 14, lw, 14); }
  ctx.restore();
  const r = rng(21);
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 170;
    if (red <= i / 22) continue;
    const ph = 0.6 + 0.4 * Math.sin(t * 8 + i);
    ctx.fillStyle = OUT; ctx.fillRect(Math.cos(a) * d - 14, Math.sin(a) * d - 14, 28, 28);
    ctx.fillStyle = `rgba(232,51,61,${ph})`; ctx.fillRect(Math.cos(a) * d - 10, Math.sin(a) * d - 10, 20, 20);
  }
  ctx.restore();
};

// hospital pixel con folios volando
const hospital = (ctx: Ctx, x: number, s: number, t: number, paper: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, GROUND); ctx.scale(s, s);
  box(ctx, -230, -460, 460, 460, "#e9edf5", OUT, 8, 0);
  ctx.fillStyle = "#c9d1e3"; ctx.fillRect(-230, -460, 40, 460);
  ctx.fillStyle = RED; ctx.fillRect(-30, -420, 60, 150); ctx.fillRect(-75, -375, 150, 60);
  const r = rng(4);
  for (let yy = -240; yy < -120; yy += 60) for (let xx = -180; xx < 180; xx += 70) { ctx.fillStyle = r() < 0.5 ? "#3a4560" : "#8fb6e0"; ctx.fillRect(xx, yy, 44, 40); }
  ctx.fillStyle = OUT; ctx.fillRect(-50, -100, 100, 100); ctx.fillStyle = "#8fb6e0"; ctx.fillRect(-42, -92, 84, 92);
  ctx.restore();
  if (paper > 0) {
    for (let i = 0; i < 10; i++) {
      const p = (t * 0.55 + i / 10) % 1;
      const px = x + Math.sin(i * 2.3 + t * 2) * 220 + (i % 2 ? 1 : -1) * p * 120;
      const py = GROUND - 520 * s - p * 360;
      ctx.save(); ctx.globalAlpha = paper * (1 - p); ctx.translate(px, py); ctx.rotate(Math.sin(t * 3 + i) * 0.5);
      ctx.fillStyle = OUT; ctx.fillRect(-30, -38, 60, 76); ctx.fillStyle = "#fffbe8"; ctx.fillRect(-26, -34, 52, 68);
      ctx.fillStyle = "#9aa3b8"; for (let l = 0; l < 4; l++) ctx.fillRect(-18, -22 + l * 14, 36, 5);
      ctx.restore();
    }
  }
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
const KEYS = new Set(["ia", "microsoft", "outlook", "teams", "copilot", "100000", "hospitales", "papel", "30", "codigo", "configuracion", "servidores", "sistema", "sistemas",
  "programa", "miles", "millones", "todos", "saturo", "responder", "deshacerlo", "resuelto", "todavia", "noticiasdeia", "mundo"]);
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

// ---------- tiempos ----------
const T = () => ({
  ia1: A("ia", 1), programar: A("programar"), porque1: A("porque", 1), ms1: A("microsoft", 1), semana: A("semana"),
  b2: A("outlook", 1) - 0.1, teams: A("teams"), copilot: A("copilot"), dejaron1: A("dejaron", 1), mundo: A("mundo"), avisos: A("100000"), hora: A("hora"),
  hosp: A("hospitales"), papel: A("papel"), empresa: A("empresa"), ia2: A("ia", 2), escribe: A("escribe"), treinta: A("30"), codigo1: A("codigo", 1),
  b3: A("pero"), fallo: A("fallo"), codigo2: A("codigo", 2), cambio1: A("cambio", 1), config: A("configuracion"), servidores1: A("servidores", 1),
  b4: A("y", 3) - 0.1, pequeno: A("pequeno"), tumba: A("tumba"), porque2: A("porque", 2), programa: A("programa"), sistema: A("sistema"),
  miles: A("miles"), millones: A("millones"), cambio3: A("cambio", 3), todos: A("todos"), proceso: A("proceso"), conexiones: A("conexiones"),
  saturo: A("saturo"), dejaron2: A("dejaron", 2), responder: A("responder"), ms2: A("microsoft", 2), deshacer: A("deshacerlo"),
  b5: A("escribir") - 0.1, resuelto2: A("resuelto", 2), disenar: A("disenar"), todavia: A("todavia"), tu: A("tu") - 0.05, resolvera: A("resolvera"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;

const SK: Record<string, [string, string, string]> = {
  caida: ["#1d0a14", "#4a1424", "#a8342e"],
  apps: ["#120f2e", "#2a2a66", "#5a5ac8"],
  giro: ["#0e1a14", "#1f4a36", "#3aa070"],
  sistema: ["#0b1a2e", "#164060", "#2a90a8"],
  satura: ["#1d0606", "#4a0f0f", "#e0602a"],
  final: ["#151b3d", "#3b3a7a", "#e0905a"],
};

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.b2 ? "caida" : t < tt.b3 ? "apps" : t < tt.b4 ? "giro" : t < tt.proceso - 0.2 ? "sistema" : t < tt.b5 ? "satura" : "final";
  const cuts = [tt.b2, tt.b3, tt.b4, tt.proceso - 0.2, tt.b5, tt.tu];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, 0.05, 10, 0.4), shake(t, tt.ms1, 14, 0.5), shake(t, tt.avisos, 10, 0.4), shake(t, tt.b3, 16, 0.5), shake(t, tt.config, 12, 0.4),
    shake(t, tt.tumba, 14, 0.5), shake(t, tt.saturo, 16, 0.6), shake(t, tt.dejaron2, 12, 0.5), shake(t, tt.todavia, 12, 0.5)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, 0, 1);
  drawGround(ctx, sc === "sistema" ? 2 : sc === "giro" ? 1 : sc === "apps" ? 3 : 0);

  // ===== 1. GANCHO: si la IA programa, ¿por qué se cayó Microsoft? =====
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    const dark = t < tt.porque1 ? 0 : clamp((t - tt.porque1) / 1.4) * 0.85 * (Math.floor(t * 7) % 3 === 0 ? 1 : 0.85);
    msTower(ctx, 470, t, 0.62 * a, { alert: fade(t, tt.porque1), dark, hit: t > tt.ms1 && t < tt.ms1 + 0.5 ? 1 : 0, smoke: fade(t, tt.ms1) * a });
    sparks(ctx, 360, GROUND - 330, t, fade(t, tt.ms1) * a, 2);
    sparks(ctx, 590, GROUND - 260, t + 0.3, fade(t, tt.ms1 + 0.3) * a, 3);
    // titular real de NBC desde el fotograma 0
    const s = a * (0.94 + 0.06 * easeOut(clamp(t / 0.35)));
    photoCard(ctx, "nbc", 540, 600 - (1 - easeOut(clamp(t / 0.3))) * 60, 900, s, -0.02);
    // robot programando (la IA "ya programa") hasta el "por qué"
    if (t < tt.porque1 + 0.3) {
      const sr = pop(t, tt.ia1 - 0.1) * out(t, tt.porque1 + 0.3);
      robot(ctx, 880, GROUND - 40, 14 * sr, t, sr > 0 ? 1 : 0);
      if (sr > 0) chip(ctx, "IA: CODIGO OK", 880, GROUND - 260, sr * 0.9, GRN, OUT, 24);
    }
    if (t < tt.porque1) pixelTitle(ctx, "¿LA IA YA", "PROGRAMA?", 200, pop(t, 0, 0.3) * out(t, tt.porque1), "#ffffff", GRN);
    else pixelTitle(ctx, "¿Y POR QUE", "SE CAYO?", 200, pop(t, tt.porque1) * a, "#ffffff", RED);
  }

  // ===== 2. Retraso #1: apps caídas, avisos, hospitales, 30 % =====
  if (t > tt.b2 - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    const appsOut = out(t, tt.mundo - 0.05);
    const ks: [ImgKey, string, number][] = [["outlook", "OUTLOOK", tt.b2 + 0.1], ["teams", "TEAMS", tt.teams], ["copilot", "COPILOT", tt.copilot]];
    ks.forEach(([k, n, t0], i) => {
      const dead = clamp((t - tt.dejaron1 - i * 0.15) / 0.6);
      appCard(ctx, k, n, 220 + i * 320, 720, pop(t, t0) * a * appsOut, t, dead);
    });
    // medio mundo + avisos
    const worldOut = out(t, tt.hosp - 0.05);
    if (t > tt.mundo - 0.2 && t < tt.hosp + 0.2) {
      const sg = pop(t, tt.mundo - 0.2) * a * worldOut;
      globe(ctx, 540, 820, sg * 1.05, t, clamp((t - tt.mundo) / 0.9));
      if (t > tt.avisos - 0.2) {
        const p = clamp((t - tt.avisos + 0.2) / 0.8);
        const n = Math.round(lerp(1200, 100000, easeOut(p)));
        chip(ctx, `${n.toLocaleString("es-ES")} AVISOS`, 540, 520, pop(t, tt.avisos - 0.2) * worldOut * a * 1.2, RED, "#fff", 40);
        chip(ctx, "EN 1 HORA", 540, 600, pop(t, tt.hora - 0.1) * worldOut * a, OUT, YEL, 28);
        // notificaciones que se apilan
        const msgs: [ImgKey, string][] = [["outlook", "Outlook"], ["teams", "Teams"], ["outlook", "Correo"], ["copilot", "Copilot"], ["teams", "Reunión"]];
        msgs.forEach(([k, m], i) => {
          const t0 = tt.avisos + i * 0.22;
          const x = i % 2 ? 790 : 290, y = 1000 + Math.floor(i / 2) * 115 - (i === 4 ? 0 : 0);
          notif(ctx, i === 4 ? 600 : x, i === 4 ? 1230 : y, pop(t, t0) * worldOut * a * 0.9, k, m);
        });
      }
    }
    // hospitales al papel
    if (t > tt.hosp - 0.2 && t < tt.empresa + 0.2) {
      const sh = pop(t, tt.hosp - 0.2) * a * out(t, tt.empresa);
      hospital(ctx, 470, 0.95 * sh, t, fade(t, tt.papel - 0.3) * sh);
      if (sh > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, sh); stamp(ctx, "AL PAPEL", 540, 620, t, tt.papel, YEL, -0.1, 64); ctx.restore(); }
    }
    // la empresa que dice que la IA escribe hasta un 30 %
    if (t > tt.empresa - 0.2) {
      const se = pop(t, tt.empresa - 0.2) * a;
      photoCard(ctx, "nadella", 330, 760, 360, se, -0.04);
      chip(ctx, "SATYA NADELLA", 330, 1010, se * 0.85, OUT, "#fff", 26);
      chip(ctx, "CEO MICROSOFT", 330, 1066, se * 0.7, YEL, OUT, 22);
      // bocadillo con el 30 %
      const sb = pop(t, tt.ia2 - 0.1) * a;
      if (sb > 0) {
        ctx.save(); ctx.translate(770, 700); ctx.scale(sb, sb);
        box(ctx, -210, -170, 420, 340, "#f2f4fb", OUT, 8, 10);
        ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-210, 40); ctx.lineTo(-280, 90); ctx.lineTo(-210, 100); ctx.fill();
        ctx.restore();
        robot(ctx, 770, 640, 9 * sb, t, sb > 0 ? 1 : 0);
        const pct = Math.round(lerp(0, 30, easeOut(clamp((t - tt.treinta + 0.2) / 0.6))));
        if (t > tt.treinta - 0.2) ptxt(ctx, `HASTA ${pct}%`, 770, 750, 54 * sb, RED);
        ptxt(ctx, "DEL CODIGO ES IA", 770, 815, 26 * sb, OUT === OUT ? "#2b3358" : "#fff", 1);
        bar(ctx, 600, 1110, 340, clamp((t - tt.treinta) / 0.6) * 0.3, CYAN, "CODIGO", "", sb);
      }
    }
    if (t < tt.mundo - 0.05) pixelTitle(ctx, "TODO", "CAIDO", 200, pop(t, tt.b2) * a * appsOut, "#ffffff", RED);
    else if (t < tt.hosp - 0.05) pixelTitle(ctx, "MEDIO", "MUNDO", 200, pop(t, tt.mundo - 0.05) * a, "#ffffff", RED);
    else if (t < tt.empresa - 0.2) pixelTitle(ctx, "HOSPITALES", "SIN CORREO", 200, pop(t, tt.hosp - 0.05) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "Y LA IA", "PROGRAMA", 200, pop(t, tt.empresa - 0.2) * a, "#ffffff", CYAN);
  }

  // ===== 3. Re-gancho: no fue el código, fue la configuración =====
  if (t > tt.b3 - 0.1 && t < tt.b4 + 0.3) {
    const a = out(t, tt.b4);
    const codeOut = out(t, tt.cambio1 - 0.05);
    // ventana de código con todo en verde
    const sc1 = pop(t, tt.fallo - 0.3) * a * codeOut;
    if (win(ctx, 120, 520, 840, 560, "outlook/main.ts", sc1, { bg: "#0f1428" })) {
      ctx.save(); ctx.translate(540, 800); ctx.scale(sc1, sc1); ctx.translate(-540, -800);
      const lines = ["function enviarCorreo(msg) {", "  const conn = abrirConexion();", "  conn.cifrar(msg);", "  return conn.enviar();", "}", "", "tests: 4.812 / 4.812 OK"];
      lines.forEach((l, i) => mono(ctx, l, 160, 610 + i * 62, 30, i === 6 ? GRN : "#dfe6ff", clamp((t - tt.fallo + 0.3 - i * 0.08) / 0.2)));
      ctx.restore();
      checkMark(ctx, 870, 980, pop(t, tt.codigo2 - 0.1) * codeOut * a * 1.3);
    }
    // archivo de configuración con una línea cambiada
    if (t > tt.cambio1 - 0.2) {
      const sc2 = pop(t, tt.cambio1 - 0.2) * a;
      if (win(ctx, 120, 540, 840, 520, "servidores.config", sc2, { bg: "#141a33", bar: "#5a2a2a" })) {
        ctx.save(); ctx.translate(540, 800); ctx.scale(sc2, sc2); ctx.translate(-540, -800);
        const ch = clamp((t - tt.config - 0.1) / 0.3);
        const rows: [string, string][] = [["region:", "global"], ["tls_handshake:", "on"], ["max_conexiones:", ch > 0.5 ? "????" : "50000"], ["reintentos:", "3"], ["timeout_ms:", "800"]];
        rows.forEach(([k, v], i) => {
          const hl = i === 2 && ch > 0;
          if (hl) { ctx.fillStyle = `rgba(232,51,61,${0.35 + 0.2 * Math.sin(t * 10)})`; ctx.fillRect(140, 620 + i * 74 - 30, 800, 60); }
          mono(ctx, k, 170, 620 + i * 74, 34, "#8fa0d0");
          mono(ctx, v, 600, 620 + i * 74, 34, hl ? YEL : "#dfe6ff");
        });
        ctx.restore();
      }
      if (t > tt.config) { ctx.save(); ctx.globalAlpha = a; stamp(ctx, "1 LINEA", 760, 1130, t, tt.config + 0.15, RED, -0.12, 60); ctx.restore(); }
    }
    if (t < tt.cambio1 - 0.2) pixelTitle(ctx, "NO FUE", "EL CODIGO", 200, pop(t, tt.b3) * a * out(t, tt.cambio1 - 0.2), "#ffffff", GRN);
    else pixelTitle(ctx, "FUE LA", "CONFIGURACION", 200, pop(t, tt.cambio1 - 0.2) * a, "#ffffff", RED);
  }

  // ===== 4. Retraso #2: programa vs sistema, miles de servidores =====
  if (t > tt.b4 - 0.1 && t < tt.proceso + 0.1) {
    const a = out(t, tt.proceso - 0.2);
    // ¿cómo un cambio tan pequeño tumba todo? -> tornillo diminuto contra torre gigante
    const q = out(t, tt.porque2);
    if (t < tt.porque2 + 0.3) {
      const s1 = pop(t, tt.b4) * a * q;
      msTower(ctx, 600, t, 0.62 * s1, { hit: t > tt.tumba ? 1 : 0, alert: fade(t, tt.tumba), dark: clamp((t - tt.tumba) / 0.8) });
      // la línea de config cae como una pieza pequeña
      const p = clamp((t - tt.pequeno + 0.1) / 0.5);
      const y = lerp(470, GROUND - 640 * 0.62, easeInOut(p));
      if (s1 > 0) {
        ctx.save(); ctx.translate(600, y); ctx.scale(s1 * 0.8, s1 * 0.8);
        box(ctx, -110, -26, 220, 52, YEL, OUT, 5, 6);
        ctx.restore();
        mono(ctx, "1 linea", 600, y + 2, 28 * s1, OUT, 1, "center");
      }
      if (t > tt.tumba) sparks(ctx, 600, GROUND - 400, t, fade(t, tt.tumba) * s1, 5);
    }
    // programa vs sistema
    if (t > tt.porque2 - 0.1 && t < tt.miles + 0.2) {
      const sp = pop(t, tt.porque2) * a * out(t, tt.miles);
      // programa: una sola caja
      ctx.save(); ctx.translate(270, 820); ctx.scale(sp, sp);
      box(ctx, -150, -120, 300, 240, "#f2f4fb", OUT, 6, 10);
      ctx.restore();
      img(ctx, "outlook", 270, 800, 150 * sp, 150 * sp);
      chip(ctx, "PROGRAMA", 270, 980, sp * 0.9, OUT, "#fff", 28);
      if (t > tt.programa + 0.2) crossMark(ctx, 380, 700, pop(t, tt.programa + 0.2) * sp);
      // sistema: red de cajas conectadas
      const ss = pop(t, tt.sistema - 0.15) * a * out(t, tt.miles);
      if (ss > 0) {
        const nodes: [number, number][] = [[810, 640], [690, 760], [930, 760], [740, 900], [880, 900], [810, 1020]];
        ctx.save(); ctx.globalAlpha = ss; ctx.strokeStyle = CYAN; ctx.lineWidth = 6; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 80;
        for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if ((i + j) % 2) { ctx.beginPath(); ctx.moveTo(...nodes[i]); ctx.lineTo(...nodes[j]); ctx.stroke(); }
        ctx.restore();
        nodes.forEach(([x, y], i) => server(ctx, x, y, ss * 0.42, t + i));
        chip(ctx, "SISTEMA", 810, 1120, ss * 0.9, CYAN, OUT, 28);
      }
    }
    // miles de servidores y millones de personas
    if (t > tt.miles - 0.1) {
      const sm = fade(t, tt.miles - 0.1, 0.35) * a;
      const cols = 6, rows = 3;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const x = 140 + c * 160, y = 620 + r * 210;
        const pulse = t > tt.cambio3 ? clamp(1 - Math.abs(t - tt.cambio3 - 0.25 - (c + r) * 0.09) / 0.25) : 0;
        server(ctx, x, y, pop(t, tt.miles + i * 0.025) * sm * 0.75, t + i, { pulse });
      }
      chip(ctx, "x 1.000", 540, 520, pop(t, tt.miles + 0.3) * sm * out(t, tt.cambio3 - 0.1), YEL, OUT, 34);
      // gente
      if (t > tt.millones - 0.2) {
        const sp2 = fade(t, tt.millones - 0.2, 0.4) * sm;
        ctx.save(); ctx.globalAlpha = sp2;
        const r = rng(9);
        for (let i = 0; i < 70; i++) {
          const x = 240 + r() * 810, y = 1290 + r() * 90;
          person(ctx, x, y + Math.sin(t * 6 + i) * 3, 5, ["#e8333d", "#5ec8ff", "#ffd23f", "#47d16a", "#c58bff"][i % 5]);
        }
        // flechas de peticiones hacia los servidores
        ctx.strokeStyle = YEL; ctx.lineWidth = 5;
        for (let i = 0; i < 12; i++) {
          const p = (t * 1.2 + i / 12) % 1;
          const x = 260 + ((i * 71) % 760);
          ctx.fillStyle = YEL; ctx.fillRect(x, lerp(1260, 1080, p), 10, 18);
        }
        ctx.restore();
        chip(ctx, "MILLONES A LA VEZ", 540, 1220, pop(t, tt.millones + 0.3) * sm, OUT, YEL, 26);
      }
      if (t > tt.cambio3 - 0.1) chip(ctx, "EL CAMBIO LLEGA A TODOS", 540, 500, pop(t, tt.cambio3 - 0.1) * a, YEL, OUT, 28);
    }
    if (t < tt.porque2 - 0.1) pixelTitle(ctx, "¿UN CAMBIO", "TAN PEQUENO?", 200, pop(t, tt.b4) * a, "#ffffff", YEL);
    else if (t < tt.miles - 0.1) pixelTitle(ctx, "NO ES UN", "PROGRAMA", 200, pop(t, tt.porque2 - 0.1) * a, "#ffffff", CYAN);
    else pixelTitle(ctx, "MILES DE", "SERVIDORES", 200, pop(t, tt.miles - 0.1) * a, "#ffffff", CYAN);
  }

  // ===== 4b. Conexiones seguras saturadas, servidores caen, deshacer =====
  if (t > tt.proceso - 0.3 && t < tt.b5 + 0.3) {
    const a = out(t, tt.b5);
    const wikiOn = t > tt.ms2 - 0.2;
    const lockOut = out(t, tt.dejaron2 - 0.05);
    // candado con cola de conexiones que revienta
    if (t < tt.dejaron2 + 0.2) {
      const sl = pop(t, tt.proceso - 0.2) * a * lockOut;
      const over = clamp((t - tt.conexiones) / (tt.saturo - tt.conexiones + 0.3));
      lock(ctx, 540, 760 + (t > tt.saturo ? Math.sin(t * 60) * 6 : 0), sl * 1.25, t > tt.saturo ? RED : YEL);
      // conexiones que llegan
      for (let i = 0; i < 26; i++) {
        const p = (t * (0.8 + over * 1.6) + i / 26) % 1;
        if (i / 26 > 0.25 + over) continue;
        const side = i % 2 ? 1 : -1;
        const x = 540 + side * lerp(520, 150, p), y = 760 + Math.sin(i * 1.7) * 160 * (1 - p);
        ctx.save(); ctx.globalAlpha = sl; ctx.fillStyle = OUT; ctx.fillRect(x - 14, y - 14, 28, 28); ctx.fillStyle = i % 3 ? CYAN : YEL; ctx.fillRect(x - 10, y - 10, 20, 20); ctx.restore();
      }
      bar(ctx, 220, 1080, 640, 0.2 + over * 0.8, over > 0.7 ? RED : over > 0.4 ? "#f2a43a" : GRN, "CONEXIONES SEGURAS", over > 0.95 ? "100%" : "", sl);
      if (t > tt.saturo) { ctx.save(); ctx.globalAlpha = sl > 0 ? Math.min(1, sl) : 0; stamp(ctx, "SATURADO", 540, 560, t, tt.saturo, RED, -0.1, 70); ctx.restore(); }
    }
    // los servidores dejan de responder
    if (t > tt.dejaron2 - 0.2) {
      const sd = fade(t, tt.dejaron2 - 0.2, 0.3) * a;
      const undo = clamp((t - tt.deshacer) / 0.8);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
        const i = r * 5 + c;
        const dead = clamp((t - tt.dejaron2 - i * 0.06) / 0.4) * (1 - clamp((undo - i * 0.05) * 2));
        server(ctx, 150 + c * 195, 640 + r * 230, sd * 0.78 * (wikiOn ? 0.0 + 1 : 1), t + i, { dead: dead > 0.95 ? 1 : dead, ok: undo > 0.6 ? pop(t, tt.deshacer + 0.5 + i * 0.04) : 0 });
      }
      if (t > tt.responder - 0.2 && t < tt.ms2) chip(ctx, "ERROR 503", 540, 1130, pop(t, tt.responder - 0.2) * a * out(t, tt.ms2), RED, "#fff", 34);
      // deshacer (Ctrl+Z) + captura real de Wikipedia
      if (wikiOn) {
        const sw = pop(t, tt.ms2 - 0.2) * a;
        photoCard(ctx, "wiki", 600, 1100, 760, sw * 0.98, 0.015);
        const su = pop(t, tt.deshacer - 0.15) * a;
        if (su > 0) {
          ctx.save(); ctx.translate(540, 520); ctx.scale(su, su);
          box(ctx, -200, -50, 400, 100, YEL, OUT, 6, 8);
          ctx.restore();
          ptxt(ctx, "CTRL + Z", 540, 522, 46 * su, OUT === OUT ? "#ffffff" : "#000");
        }
      }
    }
    if (t < tt.dejaron2 - 0.05) pixelTitle(ctx, "CONEXIONES", "SATURADAS", 200, pop(t, tt.proceso - 0.2) * a * lockOut, "#ffffff", RED);
    else if (t < tt.ms2 - 0.1) pixelTitle(ctx, "SERVIDORES", "KO", 200, pop(t, tt.dejaron2 - 0.05) * a, "#ffffff", RED);
    else pixelTitle(ctx, "MARCHA", "ATRAS", 200, pop(t, tt.ms2 - 0.1) * a, "#ffffff", YEL);
  }

  // ===== 5. Respuesta: código resuelto, sistemas no =====
  if (t > tt.b5 - 0.1 && t < tt.tu + 0.3) {
    const a = out(t, tt.tu);
    // tarjeta código
    const s1 = pop(t, tt.b5) * a;
    if (s1 > 0) {
      ctx.save(); ctx.translate(290, 820); ctx.scale(s1, s1); ctx.rotate(-0.03);
      box(ctx, -200, -250, 400, 500, "#141a33", OUT, 8, 12);
      ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.strokeRect(-190, -240, 380, 480);
      ctx.restore();
      robot(ctx, 290, 860, 13 * s1, t, 1);
      ptxt(ctx, "ESCRIBIR", 290, 640, 34 * s1, "#fff");
      ptxt(ctx, "CODIGO", 290, 690, 34 * s1, GRN);
      checkMark(ctx, 290, 980, pop(t, tt.resuelto2 - 0.1) * a * 1.3);
    }
    // tarjeta sistemas
    const s2 = pop(t, tt.disenar - 0.1) * a;
    if (s2 > 0) {
      ctx.save(); ctx.translate(790, 820); ctx.scale(s2, s2); ctx.rotate(0.03);
      box(ctx, -200, -250, 400, 500, "#141a33", OUT, 8, 12);
      ctx.strokeStyle = t > tt.todavia ? RED : CYAN; ctx.lineWidth = 6; ctx.strokeRect(-190, -240, 380, 480);
      ctx.restore();
      const nodes: [number, number][] = [[790, 760], [700, 860], [880, 860], [790, 950]];
      ctx.save(); ctx.globalAlpha = s2; ctx.strokeStyle = CYAN; ctx.lineWidth = 5;
      [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]].forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(...nodes[i]); ctx.lineTo(...nodes[j]); ctx.stroke(); });
      ctx.restore();
      nodes.forEach(([x, y], i) => server(ctx, x, y, 0.36 * s2, t + i));
      ptxt(ctx, "DISENAR", 790, 640, 34 * s2, "#fff");
      ptxt(ctx, "SISTEMAS", 790, 690, 34 * s2, CYAN);
      if (t > tt.todavia) { ctx.save(); ctx.globalAlpha = Math.min(1, a); stamp(ctx, "TODAVIA NO", 790, 1000, t, tt.todavia, RED, -0.12, 48); ctx.restore(); }
    }
    pixelTitle(ctx, "CODIGO SI", "SISTEMAS NO", 200, pop(t, tt.b5) * a, "#ffffff", YEL);
  }

  // ===== 6. CTA =====
  if (t > tt.tu - 0.1) {
    const s13 = pop(t, tt.tu);
    ctx.save(); ctx.translate(540, 760); ctx.scale(s13, s13);
    box(ctx, -380, -170, 760, 340, "#f2f4fb", OUT, 8, 12);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-120, 176); ctx.lineTo(-190, 270); ctx.lineTo(-40, 176); ctx.fill();
    ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.moveTo(-112, 168); ctx.lineTo(-176, 248); ctx.lineTo(-52, 168); ctx.fill();
    ctx.restore();
    msLogo(ctx, 300, 700, s13 * 0.9);
    robot(ctx, 300, 900, 8 * s13, t, s13 > 0 ? 1 : 0);
    ptxt(ctx, "¿LO", 650, 660, 60 * s13, "#2b3358");
    ptxt(ctx, "RESOLVERA", 650, 740, 52 * s13, "#2b3358");
    ptxt(ctx, "LA IA?", 650, 820, 60 * s13, RED);
    chip(ctx, "COMENTA", 540, 980, pop(t, tt.resolvera), YEL, OUT, 30);
    if (t > tt.sigueme - 0.1) chip(ctx, "SIGUEME  @noticiasde.ia", 540, 1180, pop(t, tt.sigueme), YEL, OUT, 34);
    pixelTitle(ctx, "¿Y TU", "QUE CREES?", 200, s13, "#ffffff", YEL);
  }

  // ===== personajes en el suelo =====
  // robot "IA" en el suelo del lado contrario a la mascota (bloques 2 y 3)
  // mascota: entra con el gancho ya en pantalla y cambia de lado en cada bloque
  if (t >= tt.semana - 0.3) {
    const inP = easeOut(clamp((t - tt.semana + 0.3) / 0.5));
    const blocks = [tt.b2, tt.b3, tt.b4, tt.b5, tt.tu];
    const k = blocks.filter((b) => t >= b).length; // 0..5
    const leftSide = k === 1 || k === 3; // retraso 1 y retraso 2 a la izquierda
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const prevLeft = k - 1 === 1 || k - 1 === 3;
    const xTarget = (l: boolean) => (l ? 95 : 985);
    const xNow = k === 0 ? lerp(1200, 985, inP) : lerp(xTarget(prevLeft), xTarget(leftSide), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (t >= tt.tu) g = GEST.cheer(t);
    else if (t > tt.tumba - 0.2 && t < tt.porque2) g = GEST.shrug(t);
    else if ([tt.semana, tt.dejaron1, tt.treinta, tt.b3, tt.config, tt.saturo, tt.deshacer, tt.todavia].some((x) => t >= x && t < x + 1.1)) g = GEST.point(t);
    const big = t > tt.tu ? easeOut(fade(t, tt.tu, 0.5)) : 0;
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow - big * 60, y: GROUND + 8, s: 0.2 + big * 0.07, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.9 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText("noticiasde.ia", 1022, 470);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadMsImgs = () =>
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
export { IMGS as MS_IMGS, img as msImg, photoCard as msPhoto, msLogo, msTower, appCard };

export const MsReel: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`),
      document.fonts.load(`500 30px ${MONO}`),
      document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`),
      document.fonts.load(`700 22px ${SANS}`),
      loadMsImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/ms.wav")} /> : null}
    </AbsoluteFill>
  );
};
