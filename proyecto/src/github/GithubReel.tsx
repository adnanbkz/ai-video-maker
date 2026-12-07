// Reel "La IA está rompiendo GitHub" (2026-11-12). Inspirado en DdrPuvUxDHA (@arjay_the_dev). Mundo 2D pixel Gotham (kit del reel pentest).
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
import { drawSprite, Sprite } from "../batman/sprites";
import { drawSky, drawGround, pixelTitle, chip, batShape } from "../batman/BatmanReel";
import WORDS from "../words.json";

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
// ventana de vida de un elemento: entra en a, sale en b
const life = (t: number, a: number, b: number, d = 0.35) => (t < a || t > b + d ? 0 : t > b ? pop(-(t - b - d), 0, d) || 1 - (t - b) / d : pop(t, a, d));
const out = (t: number, b: number, d = 0.22) => 1 - clamp((t - (b - d)) / d);

// ---------- tiempos ----------

// ---------- imágenes reales ----------
const IMG_FILES = {
  github: "logos/gh/github.svg", githubDark: "logos/gh/github-dark.svg", git: "logos/gh/git.svg", copilot: "logos/gh/githubcopilot.svg",
  claude: "logos/gh/claude.svg", openai: "logos/gh/openai.svg", gemini: "logos/gh/googlegemini.svg",
  incidentes: "logos/gh/incidentes.png", uptime: "logos/gh/uptime_pr.png",
};
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};

// dibuja una imagen encajada en una caja (cx, cy, w, h) con escala s
export const img = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, h: number, s = 1, a = 1) => {
  const im = IMGS[k];
  if (!im || s <= 0 || a <= 0) return;
  const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
  const r = Math.min(w / iw, h / ih);
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.drawImage(im, (-iw * r) / 2, (-ih * r) / 2, iw * r, ih * r);
  ctx.restore();
};

// ---------- piezas pixel ----------
export const box = (ctx: Ctx, x: number, y: number, w: number, h: number, bg: string, border = OUT, bw = 6, shadow = 10) => {
  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(x + shadow, y + shadow, w, h);
  ctx.fillStyle = border; ctx.fillRect(x - bw, y - bw, w + bw * 2, h + bw * 2);
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
};
const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = PIX) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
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

// carta de objeto (estilo "¡has conseguido…!"): logo real dentro de un marco pixel con brillo de rareza
const itemCard = (ctx: Ctx, k: ImgKey, name: string, cx: number, cy: number, s: number, t: number, o: { w?: number; h?: number; bg?: string; rare?: string; tag?: string } = {}) => {
  if (s <= 0) return;
  const w = o.w ?? 420, h = o.h ?? 330, rare = o.rare ?? YEL;
  const bob = Math.sin(t * 2.2 + cx * 0.01) * 6;
  ctx.save();
  ctx.translate(cx, cy + bob); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.3 + cy) * 0.012);
  // rayos de rareza
  ctx.save();
  ctx.rotate(t * 0.4);
  ctx.fillStyle = rare; ctx.globalAlpha = 0.13;
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -w * 0.95); ctx.lineTo(40, -w * 0.95); ctx.fill(); }
  ctx.restore();
  box(ctx, -w / 2, -h / 2, w, h, o.bg ?? "#141a33", OUT, 8, 14);
  ctx.strokeStyle = rare; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
  // esquinas pixel
  ctx.fillStyle = rare;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(sx * (w / 2 - 22) - 8, sy * (h / 2 - 22) - 8, 16, 16);
  img(ctx, k, 0, -18, w - 80, h - 120);
  ctx.restore();
  chip(ctx, name, cx, cy + bob + (h / 2) * s + 6, s * 0.95, OUT, rare, 30);
  if (o.tag) chip(ctx, o.tag, cx + (w / 2 - 30) * s, cy + bob - (h / 2) * s, s * 0.7, rare, OUT, 22);
};

// ventana de navegador / terminal pixel
const win = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, s: number, o: { bg?: string; bar?: string; dark?: boolean } = {}) => {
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

// torre de la empresa (objetivo)
export const tower = (ctx: Ctx, cx: number, t: number, s: number, o: { hp?: number; alert?: number; hit?: number; open?: number; owned?: number; y?: number } = {}) => {
  if (s <= 0) return;
  const w = 300, h = 600, gy = o.y ?? GROUND;
  ctx.save();
  ctx.translate(cx, gy); ctx.scale(s, s);
  const sh = (o.hit ?? 0) * 10 * Math.sin(t * 60);
  ctx.translate(sh, 0);
  // antena
  ctx.fillStyle = OUT; ctx.fillRect(-8, -h - 110, 16, 110);
  ctx.fillStyle = Math.floor(t * 2) % 2 ? RED : "#5a1a1f"; ctx.fillRect(-14, -h - 126, 28, 22);
  box(ctx, -w / 2, -h, w, h, "#1d2546", OUT, 8, 0);
  ctx.fillStyle = "#283263"; ctx.fillRect(-w / 2, -h, 40, h);
  // ventanas
  const r = rng(5);
  for (let yy = -h + 90; yy < -60; yy += 54)
    for (let xx = -w / 2 + 34; xx < w / 2 - 40; xx += 52) {
      const lit = r() < 0.6;
      const owned = (o.owned ?? 0) > r();
      ctx.fillStyle = owned ? `rgba(232,51,61,${0.85})` : lit ? "rgba(255,200,100,0.85)" : "#121834";
      ctx.fillRect(xx, yy, 30, 34);
    }
  // letrero
  ctx.fillStyle = OUT; ctx.fillRect(-w / 2 - 20, -h + 10, w + 40, 64);
  ctx.fillStyle = "#2a3a7a"; ctx.fillRect(-w / 2 - 14, -h + 16, w + 28, 52);
  ctx.font = `700 34px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
  ctx.fillText("EMPRESA S.A.", 0, -h + 43);
  // puerta
  ctx.fillStyle = OUT; ctx.fillRect(-46, -110, 92, 110);
  ctx.fillStyle = (o.open ?? 0) > 0.5 ? "#ffd27a" : "#3c4a8a"; ctx.fillRect(-38, -102, 76, 102);
  // alerta roja
  if ((o.alert ?? 0) > 0) {
    ctx.fillStyle = `rgba(232,51,61,${0.18 * (o.alert ?? 0) * (0.6 + 0.4 * Math.sin(t * 10))})`;
    ctx.fillRect(-w / 2 - 30, -h - 30, w + 60, h + 30);
  }
  ctx.restore();
  // barra de defensas
  if (o.hp !== undefined) {
    const bw = 340, bx = cx - bw / 2, by = gy - (h + 175) * s;
    ctx.save();
    ctx.fillStyle = OUT; ctx.fillRect(bx - 6, by - 6, bw + 12, 40);
    ctx.fillStyle = "#3a1d24"; ctx.fillRect(bx, by, bw, 28);
    const hp = clamp(o.hp / 100);
    ctx.fillStyle = hp > 0.6 ? GRN : hp > 0.3 ? "#f2a43a" : RED; ctx.fillRect(bx, by, bw * hp, 28);
    ctx.font = `700 20px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
    ctx.fillText(`DEFENSAS ${Math.round(o.hp)}%`, cx, by + 15);
    ctx.restore();
  }
};

// hacker de sudadera (sprite propio)
const HACKER: Sprite = {
  pal: { k: OUT, h: "#26303f", H: "#1a212d", s: "#d9a07a", e: "#47d16a", g: "#3b4658", l: "#9aa6b8", L: "#5ec8ff", p: "#2c3346", b: "#151a24" },
  rows: [
    "............",
    "...hhhhhh...",
    "..hhhhhhhh..",
    ".hhHHHHHHhh.",
    ".hHkkkkkkHh.",
    ".hHkekkekHh.",
    ".hHkkkkkkHh.",
    ".hhHkkkkHhh.",
    "hhhhhhhhhhhh",
    "hhhhhhhhhhhh",
    "hhgllllllghh",
    "hhgLLLLLLghh",
    "hsgLLLLLLgsh",
    "h.gggggggg.h",
    "...hhhhhh...",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "..bbbb.bbbb.",
    "..bbbb.bbbb.",
  ],
};
export const hacker = (ctx: Ctx, x: number, t: number, s: number, o: { jump?: number; y?: number; crown?: number; flip?: boolean; label?: string } = {}) => {
  if (s <= 0) return;
  const y = (o.y ?? GROUND) - (o.jump ?? 0);
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  // brillo de la pantalla del portátil en la cara
  glow(ctx, x, y - 130, 90, "rgba(94,200,255,0.5)", 0.6 + 0.2 * Math.sin(t * 8));
  drawSprite(ctx, HACKER, x, y, 11, { flip: o.flip });
  // ojos que parpadean (verde)
  if (Math.floor(t * 1.7) % 6 === 0) { ctx.fillStyle = OUT; ctx.fillRect(x - 33, y - 22 * 11 + 5 * 11, 66, 11); }
  if ((o.crown ?? 0) > 0) {
    const cy = y - 22 * 11 - 10 - (1 - easeOut(o.crown ?? 0)) * 60;
    ctx.globalAlpha = clamp(o.crown ?? 0);
    ctx.fillStyle = OUT; ctx.fillRect(x - 46, cy - 40, 92, 44);
    ctx.fillStyle = YEL;
    ctx.beginPath(); ctx.moveTo(x - 40, cy); ctx.lineTo(x - 40, cy - 34); ctx.lineTo(x - 20, cy - 16); ctx.lineTo(x, cy - 40); ctx.lineTo(x + 20, cy - 16); ctx.lineTo(x + 40, cy - 34); ctx.lineTo(x + 40, cy); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  chip(ctx, o.label ?? "programador", x, y - 22 * 11 * s - 36, s * 0.75, "#11162a", GRN, 22);
};

// candado pixel
const lock = (ctx: Ctx, x: number, y: number, s: number, open: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.arc(0, -40 - open * 40, 50, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(0, -40 - open * 40, 50, Math.PI, 0); ctx.stroke();
  box(ctx, -80, -40, 160, 130, col, OUT, 8, 8);
  ctx.fillStyle = OUT; ctx.fillRect(-12, 0, 24, 50);
  ctx.restore();
};

// logo de Windows (4 cuadrados)
const winLogo = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.transform(1, -0.08, 0, 1, 0, 0);
  ["#f25022", "#7fba00", "#00a4ef", "#ffb900"].forEach((c, i) => {
    const xx = (i % 2) * 64 - 62, yy = Math.floor(i / 2) * 64 - 62;
    ctx.fillStyle = OUT; ctx.fillRect(xx - 4, yy - 4, 64, 64); ctx.fillStyle = c; ctx.fillRect(xx, yy, 56, 56);
  });
  ctx.restore();
};

// ordenador pixel
const pc = (ctx: Ctx, x: number, y: number, s: number, label: string, owned: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -80, -120, 160, 110, owned > 0.5 ? "#3a0f16" : "#0f2236", OUT, 6, 6);
  ctx.fillStyle = owned > 0.5 ? RED : CYAN; ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 6 + x);
  ctx.fillRect(-60, -100, 120 * (owned > 0.5 ? 1 : 0.5), 10); ctx.fillRect(-60, -80, 80, 10); ctx.fillRect(-60, -60, 100, 10);
  ctx.globalAlpha = 1;
  ctx.fillStyle = OUT; ctx.fillRect(-14, -10, 28, 30); ctx.fillRect(-60, 18, 120, 14);
  ctx.restore();
  chip(ctx, label, x, y + 60 * s, s * 0.75, OUT, owned > 0.5 ? RED : "#cfd6ea", 22);
};

// galleta pixel (cookie de sesión)
const cookie = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d89a52"; ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3418"; [[-16, -14], [14, -6], [-4, 16], [20, 18], [-22, 10]].forEach(([a, b]) => ctx.fillRect(a - 6, b - 6, 12, 12));
  ctx.restore();
};

// router pixel
const router = (ctx: Ctx, x: number, y: number, s: number, t: number, evil: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 1; i <= 3; i++) {
    const p = (t * 1.2 + i / 3) % 1;
    ctx.strokeStyle = evil > 0.5 ? `rgba(232,51,61,${1 - p})` : `rgba(94,200,255,${1 - p})`;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -40, 60 + p * 160, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
  }
  ctx.fillStyle = OUT; ctx.fillRect(-64, -60, 12, 70); ctx.fillRect(52, -60, 12, 70);
  box(ctx, -110, 0, 220, 70, evil > 0.5 ? "#4a1218" : "#2b3358", OUT, 6, 6);
  [GRN, GRN, YEL].forEach((c, i) => { ctx.fillStyle = Math.floor(t * 6 + i) % 2 ? c : "#222"; ctx.fillRect(-70 + i * 40, 28, 18, 14); });
  if (evil > 0) {
    ctx.globalAlpha = clamp(evil);
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-130, -50); ctx.lineTo(-80, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(130, -50); ctx.lineTo(80, 0); ctx.fill();
  }
  ctx.restore();
};

// sello
const stamp = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.18) => {
  const p = clamp((t - t0) / 0.25);
  if (p <= 0) return;
  const s = lerp(2.4, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 1.5);
  ctx.font = `700 76px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 60;
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -60, w, 120);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
  ctx.restore();
};

// texto "¡POW!" de cómic pixel
const pow = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = YEL) => {
  const p = (t - t0) / 0.7;
  if (p < 0 || p > 1) return;
  const s = pop(t, t0, 0.25) * (1 - Math.max(0, p - 0.7) / 0.3);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.12);
  ctx.fillStyle = OUT;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 90 : 150; ctx.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.8); }
  ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 76 : 132; ctx.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.8); }
  ctx.fill();
  ptxt(ctx, txt, 0, 4, 54, "#fff");
  ctx.restore();
};

// ---------- subtítulos (2–3 palabras, estilo TikTok sobrio) ----------
const KEYS = new Set(["ia", "github", "commit", "commits", "treinta", "veinte", "millones", "servidores", "copias", "atasco", "lento", "instante", "agentes", "agente", "copiado", "repositorio",
  "linpeas", "winpeas", "bloodhound", "impacket", "john", "ripper", "hashcat", "permiso", "tryhackme", "hack", "box", "miedo", "administrador", "phishing", "wifi", "larga"]);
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
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  let x = W / 2 - total / 2;
  const s = 0.9 + 0.1 * easeOut(clamp((t - c.s) / 0.12));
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

// ---------- piezas propias de este reel ----------
const ROBOT: Sprite = {
  pal: { k: OUT, m: "#9fb0d6", M: "#6d7ea8", e: "#5ec8ff", a: "#ffd23f", r: "#e8333d" },
  rows: [
    "....aa....",
    ".....k....",
    ".mmmmmmmm.",
    "mMMMMMMMMm",
    "mMeeMMeeMm",
    "mMeeMMeeMm",
    "mMMMMMMMMm",
    "mMMkkkkMMm",
    ".mmmmmmmm.",
    "..mMMMMm..",
    ".mMMrrMMm.",
    ".mMMMMMMm.",
    "..mm..mm..",
  ],
};
export const robot = (ctx: Ctx, x: number, y: number, px: number, t: number, a = 1) => {
  if (px <= 0 || a <= 0) return;
  const bob = Math.sin(t * 9 + x * 0.05) * px * 0.6;
  drawSprite(ctx, ROBOT, x, y + bob, px, { alpha: a });
};

// cubito de commit
export const commitCube = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-26, -26, 52, 52);
  ctx.fillStyle = col; ctx.fillRect(-20, -20, 40, 40);
  ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(-20, -20, 40, 8);
  ctx.fillStyle = OUT; ctx.fillRect(-4, -10, 8, 20); ctx.fillRect(-10, -4, 20, 8);
  ctx.restore();
};

// edificio de GitHub (centro de datos con el logo real)
export const fortress = (ctx: Ctx, cx: number, t: number, s: number, o: { alert?: number; dark?: number; hit?: number; load?: number; label?: boolean } = {}) => {
  if (s <= 0) return;
  const w = 420, h = 560;
  ctx.save();
  ctx.translate(cx + (o.hit ?? 0) * 9 * Math.sin(t * 70), GROUND); ctx.scale(s, s);
  // antena
  ctx.fillStyle = OUT; ctx.fillRect(-8, -h - 100, 16, 100);
  ctx.fillStyle = Math.floor(t * 2) % 2 ? RED : "#5a1a1f"; ctx.fillRect(-16, -h - 118, 32, 24);
  box(ctx, -w / 2, -h, w, h, "#1b2140", OUT, 8, 0);
  ctx.fillStyle = "#252d55"; ctx.fillRect(-w / 2, -h, 46, h);
  // racks con luces
  const r = rng(8);
  for (let yy = -h + 150; yy < -130; yy += 46)
    for (let xx = -w / 2 + 64; xx < w / 2 - 40; xx += 56) {
      const ph = r();
      const dead = (o.dark ?? 0) > ph;
      const on = Math.sin(t * (4 + ph * 9) + ph * 20) > -0.2;
      ctx.fillStyle = "#0f1428"; ctx.fillRect(xx, yy, 40, 30);
      ctx.fillStyle = dead ? "#2a0f14" : on ? (r() < (o.load ?? 0) ? RED : GRN) : "#173322";
      ctx.fillRect(xx + 6, yy + 11, 10, 8);
      ctx.fillStyle = dead ? "#2a0f14" : on ? CYAN : "#123";
      ctx.fillRect(xx + 22, yy + 11, 12, 8);
    }
  // letrero con el logo
  ctx.fillStyle = OUT; ctx.fillRect(-w / 2 - 20, -h + 8, w + 40, 108);
  ctx.fillStyle = "#f2f4fb"; ctx.fillRect(-w / 2 - 12, -h + 16, w + 24, 92);
  img(ctx, "githubDark", -110, -h + 62, 76, 76);
  ctx.font = `700 46px ${PIX}`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = OUT;
  ctx.fillText("GITHUB", -60, -h + 64);
  // puerta
  ctx.fillStyle = OUT; ctx.fillRect(-56, -120, 112, 120);
  ctx.fillStyle = "#3c4a8a"; ctx.fillRect(-48, -112, 96, 112);
  if ((o.alert ?? 0) > 0) {
    ctx.fillStyle = `rgba(232,51,61,${0.25 * (o.alert ?? 0) * (0.6 + 0.4 * Math.sin(t * 12))})`;
    ctx.fillRect(-w / 2 - 30, -h - 30, w + 60, h + 30);
  }
  ctx.restore();
};

// chispas
export const sparks = (ctx: Ctx, x: number, y: number, t: number, a: number, seed = 1) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 14; i++) {
    const r = rng(seed * 31 + i + Math.floor(t * 6) * 100);
    const p = (t * 3 + r()) % 1;
    const ang = -Math.PI / 2 + (r() - 0.5) * 2.4;
    const d = p * (90 + r() * 120);
    ctx.fillStyle = r() < 0.5 ? YEL : "#ff9a3c";
    ctx.fillRect(x + Math.cos(ang) * d, y + Math.sin(ang) * d + p * p * 80, 10, 10);
  }
  ctx.restore();
};

// servidor (réplica)
const server = (ctx: Ctx, x: number, y: number, s: number, label: string, t: number, o: { dead?: number; sync?: number; ok?: number; repo?: number; busy?: number } = {}) => {
  if (s <= 0) return;
  const dead = o.dead ?? 0;
  ctx.save(); ctx.translate(x + (dead > 0 && dead < 0.4 ? Math.sin(t * 80) * 8 : 0), y); ctx.scale(s, s);
  box(ctx, -95, -150, 190, 300, dead > 0.3 ? "#2a1418" : "#20284c", OUT, 6, 10);
  for (let i = 0; i < 4; i++) {
    const yy = -125 + i * 62;
    ctx.fillStyle = "#11162c"; ctx.fillRect(-75, yy, 150, 46);
    const blink = Math.sin(t * (7 + i * 3) + x) > 0;
    ctx.fillStyle = dead > 0.3 ? "#3a1a1f" : (o.busy ?? 0) > 0.5 && blink ? "#ff9a3c" : blink ? GRN : "#1f4a2c";
    ctx.fillRect(-60, yy + 18, 14, 12);
    ctx.fillStyle = dead > 0.3 ? "#2a1418" : CYAN; ctx.fillRect(-36, yy + 20, 70, 8);
  }
  // copia del repo dentro
  const rp = o.repo ?? 0;
  if (rp > 0 && dead < 0.3) {
    ctx.save(); ctx.scale(rp, rp);
    box(ctx, -52, -42, 104, 84, "#f2f4fb", OUT, 5, 6);
    img(ctx, "githubDark", 0, 0, 56, 56);
    ctx.restore();
  }
  ctx.restore();
  chip(ctx, label, x, y + 185 * s, s * 0.8, OUT, dead > 0.3 ? RED : "#cfd6ea", 24);
  if (dead > 0.3) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp((dead - 0.3) * 3);
    ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = "square";
    ctx.beginPath(); ctx.moveTo(-70, -110); ctx.lineTo(70, 110); ctx.moveTo(70, -110); ctx.lineTo(-70, 110); ctx.stroke();
    ctx.restore();
    sparks(ctx, x, y - 140 * s, t, clamp(1.4 - dead), 7);
  }
  const ok = o.ok ?? 0;
  if (ok > 0 && dead < 0.3) {
    ctx.save(); ctx.translate(x + 70 * s, y - 150 * s); ctx.scale(ok * s, ok * s);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-3, 12); ctx.lineTo(16, -12); ctx.stroke();
    ctx.restore();
  }
};

// tarjeta con imagen real (captura)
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

// tarjeta de agente con logo real
export const agentCard = (ctx: Ctx, k: ImgKey, cx: number, cy: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(cx, cy + Math.sin(t * 3 + cx) * 6); ctx.scale(s, s);
  box(ctx, -95, -95, 190, 190, "#141a33", OUT, 6, 10);
  ctx.strokeStyle = CYAN; ctx.lineWidth = 4; ctx.strokeRect(-85, -85, 170, 170);
  ctx.restore();
  img(ctx, k, cx, cy + Math.sin(t * 3 + cx) * 6, 120 * s, 120 * s);
};

// barra horizontal pixel
const bar = (ctx: Ctx, x: number, y: number, w: number, p: number, col: string, label: string, val: string, a: number) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ptxt(ctx, label, x, y - 40, 30, "#dfe6ff", 1, "left");
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 6, w + 12, 56);
  ctx.fillStyle = "#1a1f38"; ctx.fillRect(x, y, w, 44);
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(p), 44);
  ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x, y, w * clamp(p), 8);
  ptxt(ctx, val, x + w, y - 40, 40, col, 1, "right");
  ctx.restore();
};

// ---------- tiempos ----------
const T = () => ({
  cay: A("cayendose"), otra1: A("otra", 1), no1: A("no", 1), culpa: A("culpa"), progs: A("programadores"),
  b2: A("es", 2), nacio: A("nacio"), epoca: A("epoca"), antes: A("antes"), commit: A("commit"),
  escribes: A("escribes"), revisas: A("revisas"), subes: A("subes"), ritmo: A("ritmo"), todo: A("todo"),
  b3: A("pero", 1), agente: A("agente"), ia: A("ia", 1), veinte: A("veinte"), treinta1: A("treinta", 1), millones: A("millones"),
  jefe: A("jefe"), admitido: A("admitido"), treinta2: A("treinta", 2), carga: A("carga"),
  b4: A("por", 1) - 0.6, servidores: A("servidores"), ya: A("ya"), porque: A("porque"), repositorio: A("repositorio"),
  copiado: A("copiado"), maquinas: A("maquinas"), rompe: A("rompe"),
  b5: A("vez", 2) - 0.25, sube: A("sube"), todas: A("todas"), acuerdo: A("acuerdo"), instante: A("instante"),
  mas: A("copias", 2) - 0.25, seguro: A("seguro"), escribir: A("escribir"), lento: A("lento"), justo: A("justo"), agentes2: A("agentes", 2), nunca: A("nunca"),
  atasco: A("atasco") - 0.15, tu: A("tu"), notado: A("notado"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;

const SK: Record<string, [string, string, string]> = {
  noche: ["#1d0a14", "#4a1424", "#a8342e"],
  epoca: ["#1f1a2e", "#5a4a5a", "#c9925a"],
  agentes: ["#140c2e", "#3a1a5a", "#d0466a"],
  replicas: ["#0b1a2e", "#164060", "#2a90a8"],
  push: ["#141a3a", "#3a2a66", "#7a4a8c"],
  atasco: ["#1d0606", "#4a0f0f", "#e0602a"],
  final: ["#151b3d", "#3b3a7a", "#e0905a"],
};

const flyTo = (p: number, x0: number, y0: number, x1: number, y1: number, arc = 220) => {
  const e = easeInOut(clamp(p));
  return [lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(e * Math.PI) * arc] as [number, number];
};

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.b2 ? "noche" : t < tt.b3 ? "epoca" : t < tt.b4 ? "agentes" : t < tt.b5 ? "replicas" : t < tt.atasco ? "push" : t < tt.tu ? "atasco" : "final";
  const cuts = [tt.b2, tt.b3, tt.b4, tt.b5, tt.atasco, tt.tu];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, 0.05, 10, 0.4), shake(t, tt.cay, 12, 0.4), shake(t, tt.b3, 16, 0.5), shake(t, tt.millones, 12, 0.5), shake(t, tt.treinta2, 10, 0.4), shake(t, tt.rompe, 14, 0.5), shake(t, tt.atasco, 20, 0.7), shake(t, tt.lento, 8, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, 0, 1);
  drawGround(ctx, sc === "replicas" ? 2 : sc === "epoca" ? 1 : 0);

  // ===== 1. GANCHO: GitHub se cae =====
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    const cardOut = out(t, tt.no1 + 0.1);
    const dark = t < 0.6 ? 0 : clamp((t - 0.6) / 1.4) * 0.8 * (Math.floor(t * 7) % 3 === 0 ? 1 : 0.85);
    fortress(ctx, 540, t, 0.62 * a * cardOut, { alert: fade(t, 0.3), dark, hit: t > tt.cay && t < tt.cay + 0.4 ? 1 : 0 });
    sparks(ctx, 430, GROUND - 330, t, fade(t, tt.cay) * a, 2);
    sparks(ctx, 660, GROUND - 260, t + 0.3, fade(t, tt.cay + 0.3) * a, 3);
    // humo
    if (t > tt.cay) {
      ctx.save(); ctx.globalAlpha = 0.35 * a;
      for (let i = 0; i < 8; i++) { const p = (t * 0.5 + i / 8) % 1; ctx.fillStyle = "#3a3a48"; const r = 30 + p * 60; ctx.fillRect(560 + Math.sin(i * 3 + t) * 40 - r / 2, GROUND - 400 - p * 300, r, r); }
      ctx.restore();
    }
    // captura real del historial de incidentes
    const sIn = t < 0.02 ? 1 : 1;
    const s = sIn * cardOut * (0.94 + 0.06 * easeOut(clamp(t / 0.35)));
    photoCard(ctx, "incidentes", 540, 690 - (1 - easeOut(clamp(t / 0.3))) * 60, 760, s, -0.025);
    // contador de incidentes
    if (t > tt.otra1 - 0.25) {
      const p = clamp((t - tt.otra1 + 0.25) / 0.7);
      chip(ctx, `${Math.round(lerp(3, 17, easeOut(p)))} INCIDENTES`, 250, 1030, pop(t, tt.otra1 - 0.25) * cardOut * 1.05, RED, "#fff", 34);
      chip(ctx, "EN NOVIEMBRE", 250, 1100, pop(t, tt.otra1) * cardOut * 0.8, OUT, YEL, 26);
    }
    pixelTitle(ctx, "GITHUB", "SE CAE", 200, pop(t, 0, 0.3) * cardOut, "#ffffff", RED);
    // no es culpa de los programadores
    if (t > tt.no1 - 0.1) {
      const s2 = pop(t, tt.no1) * a;
      hacker(ctx, 540, t, 1.25 * s2, { y: GROUND - 520, label: "programador" });
      if (t < tt.b2) stamp(ctx, "INOCENTE", 540, 1140, t, tt.progs - 0.1, GRN, -0.1);
      pixelTitle(ctx, "NO ES SU", "CULPA", 200, s2, "#ffffff", GRN);
    }
  }

  // ===== 2. Otra época: 1 commit al día =====
  if (t > tt.b2 - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    fortress(ctx, 690, t, 0.55 * pop(t, tt.b2) * a * (1 + 0.06 * pop(t, tt.todo, 0.4) * (t < tt.todo + 0.5 ? 1 : 0)), {});
    // calendario 2008
    const calOut = out(t, tt.antes + 0.1);
    const cs = pop(t, tt.nacio - 0.2) * a * calOut;
    if (cs > 0) {
      ctx.save(); ctx.translate(540, 700); ctx.scale(cs, cs); ctx.rotate(-0.03);
      box(ctx, -230, -230, 460, 440, "#f6efdc", OUT, 8, 12);
      ctx.fillStyle = RED; ctx.fillRect(-230, -230, 460, 110);
      ptxt(ctx, "ABRIL", 0, -175, 48, "#fff");
      ptxt(ctx, "2008", 0, 20, 150, "#2b3358");
      ctx.fillStyle = "#c9bfa3"; for (let i = 0; i < 6; i++) ctx.fillRect(-190 + i * 66, 140, 40, 30);
      ctx.restore();
      chip(ctx, "NACE GITHUB", 540, 980, cs * 0.9, OUT, YEL, 30);
    }
    // flujo: escribes > revisas > subes
    if (t > tt.antes - 0.1) {
      const steps: [string, number][] = [["ESCRIBES", tt.escribes], ["REVISAS", tt.revisas], ["SUBES", tt.subes]];
      steps.forEach(([l, t0], i) => {
        const x = 220 + i * 320, y = 760;
        const s3 = pop(t, tt.antes + i * 0.12) * a;
        const on = t > t0;
        if (s3 <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(s3 * (on && t < t0 + 0.3 ? 1.1 : 1), s3);
        box(ctx, -135, -70, 270, 140, on ? "#1f4a2c" : "#1a1f38", OUT, 6, 10);
        ctx.restore();
        ptxt(ctx, l, x, y, 36, on ? GRN : "#8a93b8", s3);
        if (i < 2) ptxt(ctx, ">", x + 160, y, 44, YEL, s3);
      });
      // contador 1 commit / día
      const cs2 = pop(t, tt.commit) * a;
      if (cs2 > 0) {
        ctx.save(); ctx.translate(540, 560); ctx.scale(cs2, cs2);
        ptxt(ctx, "1 COMMIT", 0, 0, 92, YEL);
        ptxt(ctx, "AL DIA", 0, 96, 54, "#fff");
        ctx.restore();
      }
      // el commit viaja del programador al edificio al "subes"
      if (t > tt.escribes) {
        const p = clamp((t - tt.subes) / 0.9);
        const [x, y] = t < tt.subes ? [215, GROUND - 330] : flyTo(p, 215, GROUND - 330, 690, GROUND - 90, 260);
        if (p < 1) commitCube(ctx, x, y + (t < tt.subes ? Math.sin(t * 6) * 8 : 0), pop(t, tt.escribes) * a * 1.2);
        if (p >= 1) { const ok = pop(t, tt.subes + 0.9); chip(ctx, "OK", 690, GROUND - 400, ok * a, GRN, OUT, 40); }
      }
      // pulso lento (ritmo)
      if (t > tt.ritmo - 0.2) {
        const s4 = pop(t, tt.ritmo - 0.2) * a;
        ctx.save(); ctx.globalAlpha = s4;
        ctx.strokeStyle = GRN; ctx.lineWidth = 8; ctx.beginPath();
        for (let x = 120; x <= 960; x += 6) {
          const ph = ((x - 120) / 840 + t * 0.25) % 1;
          const y = 920 + (ph > 0.48 && ph < 0.52 ? -60 * Math.sin((ph - 0.48) / 0.04 * Math.PI) : 0);
          x === 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.restore();
      }
    }
    pixelTitle(ctx, "OTRA", "EPOCA", 200, pop(t, tt.b2) * a, "#ffffff", YEL);
  }

  // ===== 3. Re-gancho: agentes de IA =====
  if (t > tt.b3 - 0.1 && t < tt.b4 + 0.3) {
    const a = out(t, tt.b4);
    const load = clamp((t - tt.veinte) / 6);
    fortress(ctx, 690, t, 0.55 * a, { alert: fade(t, tt.millones), load, hit: t > tt.millones && t < tt.jefe ? 0.6 : t > tt.treinta2 ? 0.8 : 0 });
    sparks(ctx, 600, GROUND - 300, t, fade(t, tt.millones) * a, 4);
    // tarjetas de agentes (logos reales)
    const cardsOut = out(t, tt.millones - 0.05);
    const ks: ImgKey[] = ["copilot", "claude", "openai", "gemini"];
    ks.forEach((k, i) => agentCard(ctx, k, 180 + i * 240, 560, pop(t, tt.agente + i * 0.12) * a * cardsOut * 0.95, t));
    // contador de commits del día
    if (t > tt.veinte - 0.3 && t < tt.millones + 0.3) {
      const n = t < tt.veinte ? 1 : t < tt.treinta1 ? Math.round(lerp(1, 20, easeOut(clamp((t - tt.veinte) / 0.4)))) : Math.round(lerp(20, 30, easeOut(clamp((t - tt.treinta1) / 0.4))));
      const s5 = pop(t, tt.veinte - 0.3) * a * cardsOut;
      ctx.save(); ctx.translate(540, 850); ctx.scale(s5, s5);
      box(ctx, -300, -95, 600, 190, "#0b0f18", OUT, 6, 10);
      ptxt(ctx, "COMMITS HOY", 0, -50, 30, "#8fa0d0");
      ptxt(ctx, String(n), 0, 30, 100, n > 10 ? RED : GRN);
      ctx.restore();
    }
    // lluvia de commits hacia GitHub
    if (t > tt.veinte) {
      const n = t < tt.millones ? 6 : 22;
      for (let i = 0; i < n; i++) {
        const p = (t * (0.7 + (i % 5) * 0.12) + i / n) % 1;
        const x0 = i % 2 ? 100 + (i * 97) % 300 : 980 - (i * 53) % 200;
        const [x, y] = flyTo(p, x0, 300 + (i * 61) % 400, 690, GROUND - 200, 80);
        commitCube(ctx, x, y, 0.55 * a * (1 - p * 0.4), i % 4 ? GRN : CYAN);
      }
    }
    // enjambre de agentes
    if (t > tt.millones - 0.1) {
      const s6 = fade(t, tt.millones - 0.1, 0.5) * a * out(t, tt.jefe - 0.1);
      for (let i = 0; i < 40; i++) {
        const r = rng(i + 40);
        const x = (r() * 1300 + t * (60 + r() * 120) * (i % 2 ? 1 : -1)) % 1300 - 110;
        const y = 470 + r() * 520;
        robot(ctx, x < -110 ? x + 1300 : x, y, 4 + r() * 3, t, s6);
      }
    }
    // ventana del CTO: 10x -> 30x
    if (t > tt.jefe - 0.2) {
      const s7 = pop(t, tt.jefe - 0.2) * a;
      if (win(ctx, 110, 500, 860, 470, "github.blog  ·  CTO", s7, { bg: "#141a33", bar: "#2b3358" })) {
        ctx.save(); ctx.translate(540, 735); ctx.scale(s7, s7); ctx.translate(-540, -735);
        bar(ctx, 170, 650, 740, (10 / 30) * easeOut(fade(t, tt.jefe + 0.2, 0.6)), "#f2a43a", "PLAN OCT 2025", "10X", 1);
        bar(ctx, 170, 830, 740, easeOut(fade(t, tt.treinta2, 0.7)), RED, "FEB 2026", "30X", fade(t, tt.admitido, 0.3));
        ctx.restore();
      }
    }
    if (t < tt.jefe - 0.2) pixelTitle(ctx, "+ AGENTES", "DE IA", 200, pop(t, tt.b3) * a * out(t, tt.jefe - 0.2), "#ffffff", CYAN);
    else pixelTitle(ctx, "30 VECES", "MAS CARGA", 200, pop(t, tt.jefe - 0.2) * a, "#ffffff", RED);
  }

  // ===== 4. ¿Más servidores? Réplicas =====
  if (t > tt.b4 - 0.1 && t < tt.b5 + 0.3) {
    const a = out(t, tt.b5);
    const q = out(t, tt.porque);
    // pregunta: bloque ? + pila de servidores
    const sq = pop(t, tt.b4) * a * q;
    if (sq > 0) {
      ctx.save(); ctx.translate(540, 640 + Math.sin(t * 5) * 8); ctx.scale(sq * (1 + 0.06 * Math.sin(t * 9)), sq);
      box(ctx, -90, -90, 180, 180, YEL, OUT, 8, 10);
      ctx.fillStyle = "#c98a12"; ctx.fillRect(-90, 66, 180, 24); ctx.fillRect(66, -90, 24, 180);
      ptxt(ctx, "?", 4, 6, 130, OUT);
      ctx.restore();
      [0, 1, 2, 3].forEach((i) => server(ctx, 210 + i * 220, 1060, pop(t, tt.servidores + i * 0.1) * a * q * 0.75, `S${i + 1}`, t));
    }
    // réplicas del repo
    if (t > tt.porque - 0.1) {
      const s8 = pop(t, tt.porque) * a;
      // repo original
      ctx.save(); ctx.translate(540, 560); ctx.scale(s8, s8);
      box(ctx, -110, -80, 220, 160, "#f2f4fb", OUT, 6, 10);
      ctx.restore();
      img(ctx, "githubDark", 540, 545, 90 * s8, 90 * s8);
      chip(ctx, "TU REPO", 540, 665, s8 * 0.8, OUT, YEL, 26);
      const xs = [220, 540, 860];
      xs.forEach((x, i) => {
        const t0 = tt.copiado + i * 0.25;
        const p = clamp((t - t0) / 0.6);
        if (p > 0 && p < 1) { const [fx, fy] = flyTo(p, 540, 600, x, 960, 60); ctx.save(); ctx.translate(fx, fy); ctx.scale(0.45, 0.45); box(ctx, -110, -80, 220, 160, "#f2f4fb", OUT, 6, 6); ctx.restore(); }
        const dead = i === 1 ? clamp((t - tt.rompe) / 0.8) : 0;
        server(ctx, x, 1010, pop(t, tt.maquinas - 0.4 + i * 0.1) * a * 0.82, `COPIA ${i + 1}`, t, { repo: p >= 1 ? pop(t, t0 + 0.6) : 0, dead, ok: i !== 1 && t > tt.rompe + 0.3 ? pop(t, tt.rompe + 0.3 + i * 0.1) : 0 });
      });
    }
    if (t < tt.porque - 0.1) pixelTitle(ctx, "¿MAS", "SERVIDORES?", 200, pop(t, tt.b4) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "COPIAS EN", "VARIAS MAQUINAS", 200, pop(t, tt.porque) * a, "#ffffff", CYAN);
  }

  // ===== 5. Cada push: todas las copias de acuerdo =====
  if (t > tt.b5 - 0.1 && t < tt.atasco + 0.3) {
    const a = out(t, tt.atasco);
    const more = easeOut(fade(t, tt.mas, 0.6));
    // réplicas: 3 -> 6
    const pos: [number, number][] = [[220, 1040], [540, 1040], [860, 1040], [220, 760], [540, 760], [860, 760]];
    const n = 3 + Math.round(3 * more);
    const synced = (i: number) => t > tt.todas + 0.15 * i + 0.5;
    const pushT = tt.sube;
    // commit que llega y se reparte
    if (t > pushT - 0.2 && t < tt.mas) {
      const p = clamp((t - pushT) / 0.6);
      const [cx, cy] = flyTo(p, 120, 420, 540, 560, 80);
      commitCube(ctx, cx, cy, pop(t, pushT - 0.2) * a * 1.4, YEL);
      if (t > tt.todas) {
        for (let i = 0; i < 3; i++) {
          const q = clamp((t - tt.todas - i * 0.15) / 0.5);
          const [x, y] = pos[i];
          ctx.save(); ctx.globalAlpha = a * 0.9; ctx.strokeStyle = YEL; ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 120;
          ctx.beginPath(); ctx.moveTo(540, 600); ctx.lineTo(lerp(540, x, q), lerp(600, y - 160, q)); ctx.stroke(); ctx.restore();
          if (q > 0 && q < 1) commitCube(ctx, lerp(540, x, q), lerp(600, y - 160, q), 0.7 * a, YEL);
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const [x, y] = pos[i];
      const sA = i < 3 ? pop(t, tt.b5 + i * 0.1) : pop(t, tt.mas + (i - 3) * 0.12);
      const slow = t > tt.escribir;
      server(ctx, x, y + (more > 0 && i < 3 ? 40 * more : 0), sA * a * lerp(0.82, 0.62, more), `COPIA ${i + 1}`, t, {
        repo: 1, ok: !slow && (i < 3 ? (synced(i) ? pop(t, tt.todas + 0.15 * i + 0.5) : 0) : pop(t, tt.seguro)), busy: slow ? 1 : 0,
      });
    }
    // reloj "al instante"
    if (t > tt.instante - 0.2 && t < tt.mas) {
      const s9 = pop(t, tt.instante - 0.2) * a * out(t, tt.mas);
      chip(ctx, "0,001 s", 820, 560, s9, YEL, OUT, 40);
    }
    // escudo "más seguro"
    if (t > tt.seguro - 0.2 && t < tt.escribir + 0.2) {
      const s10 = pop(t, tt.seguro - 0.2) * a * out(t, tt.escribir + 0.2);
      chip(ctx, "+ SEGURO", 540, 560, s10 * 1.1, GRN, OUT, 44);
    }
    // escribir: barra de progreso que se atasca
    if (t > tt.escribir - 0.1) {
      const s11 = pop(t, tt.escribir - 0.1) * a;
      const prog = clamp(Math.sqrt(Math.max(0, t - tt.escribir)) * 0.18);
      ctx.save(); ctx.translate(540, 520); ctx.scale(s11, s11); ctx.translate(-540, -520);
      bar(ctx, 160, 520, 760, prog, t > tt.lento ? RED : YEL, "GUARDANDO...", "", 1);
      ctx.restore();
      if (t > tt.lento) chip(ctx, "LENTO", 860, 605, pop(t, tt.lento) * a, RED, "#fff", 36);
    }
    // los agentes vuelven a empujar commits
    if (t > tt.agentes2 - 0.3) {
      const s12 = fade(t, tt.agentes2 - 0.3, 0.4) * a;
      for (let i = 0; i < 8; i++) {
        const p = (t * 0.6 + i / 8) % 1;
        const x = lerp(-60, 480, p), y = 1280 + (i % 2) * 40;
        commitCube(ctx, x, y - 20, 0.6 * s12, i % 3 ? GRN : CYAN);
      }
      for (let i = 0; i < 5; i++) robot(ctx, 60 + i * 80 + Math.sin(t * 3 + i) * 10, 1390, 5, t, s12);
    }
    if (t < tt.mas) pixelTitle(ctx, "CADA PUSH", "SE COPIA", 200, pop(t, tt.b5) * a * out(t, tt.mas), "#ffffff", YEL);
    else pixelTitle(ctx, "MAS COPIAS", "MAS LENTO", 200, pop(t, tt.mas) * a, "#ffffff", RED);
  }

  // ===== 6. Atasco =====
  if (t > tt.atasco - 0.1 && t < tt.tu + 0.3) {
    const a = out(t, tt.tu);
    fortress(ctx, 540, t, 0.6 * pop(t, tt.atasco) * a, { alert: 1, load: 1, hit: 0.7 });
    // cola enorme de commits
    for (let i = 0; i < 60; i++) {
      const r = rng(i + 7);
      const x = 60 + (i % 12) * 88 + r() * 20, y = 560 + Math.floor(i / 12) * 80 + r() * 20;
      commitCube(ctx, x + Math.sin(t * 20 + i) * 3, y, pop(t, tt.atasco + i * 0.008) * a * 0.8, r() < 0.3 ? RED : r() < 0.6 ? GRN : CYAN);
    }
    const on = Math.floor(t * 8) % 2;
    ctx.save(); ctx.globalAlpha = a * 0.18; ctx.fillStyle = on ? RED : "#2a62ff"; ctx.fillRect(0, 0, W, GROUND); ctx.restore();
    stamp(ctx, "ATASCO", 540, 760, t, tt.atasco + 0.25, RED, -0.12);
    pixelTitle(ctx, "UN ATASCO", "PERFECTO", 200, pop(t, tt.atasco) * a, "#ffffff", RED);
  }

  // ===== 7. CTA =====
  if (t > tt.tu - 0.1) {
    const s13 = pop(t, tt.tu);
    // bocadillo de comentario
    ctx.save(); ctx.translate(540, 720); ctx.scale(s13, s13);
    box(ctx, -360, -150, 720, 300, "#f2f4fb", OUT, 8, 12);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-120, 156); ctx.lineTo(-190, 250); ctx.lineTo(-40, 156); ctx.fill();
    ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.moveTo(-112, 148); ctx.lineTo(-176, 228); ctx.lineTo(-52, 148); ctx.fill();
    ctx.restore();
    photoCard(ctx, "uptime", 540, 690, 640, s13 * 0.98, 0);
    chip(ctx, "COMENTA", 540, 830, pop(t, tt.notado) * 1, YEL, OUT, 30);
    if (t > tt.sigueme - 0.1) chip(ctx, "SIGUEME  @noticiasde.ia", 540, 1180, pop(t, tt.sigueme), YEL, OUT, 34);
    pixelTitle(ctx, "¿TU LO HAS", "NOTADO?", 200, s13, "#ffffff", YEL);
  }

  // ===== personajes en el suelo =====
  const progOn = t > tt.b2 - 0.2 && t < tt.b5 + 0.2 || t > tt.b5 + 0.2 && t < tt.atasco;
  if (progOn && t > tt.b2) hacker(ctx, 115, t, 0.75 * pop(t, tt.b2), { label: "programador" });
  if (t > tt.b3 && t < tt.b4) { robot(ctx, 245, GROUND, 9, t, pop(t, tt.agente)); }
  // mascota a la derecha (entra después del gancho)
  if (t >= tt.no1 - 0.2) {
    const inP = easeOut(clamp((t - tt.no1 + 0.2) / 0.5));
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (t >= tt.tu) g = GEST.cheer(t);
    else if (t > tt.ya - 0.4 && t < tt.porque) g = GEST.shrug(t);
    else if ([tt.progs, tt.commit, tt.b3, tt.treinta2, tt.rompe, tt.lento, tt.atasco].some((x) => t >= x && t < x + 1.1)) g = GEST.point(t);
    const big = t > tt.tu ? easeOut(fade(t, tt.tu, 0.5)) : 0;
    mascot(ctx, { x: lerp(1200, 985, inP) - big * 60, y: GROUND + 8, s: 0.2 + big * 0.07, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: -1, aura: 0.35, ...g, viento: 0.9 });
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

export const loadImgs = () =>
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

export const GithubReel: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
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
      loadImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/github.wav")} /> : null}
    </AbsoluteFill>
  );
};
