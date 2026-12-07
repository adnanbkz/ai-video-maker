// Reel "Cómo practicar ingeniería inversa sin IA" (2026-11-12). Inspirado en el reel DfEmqUTOt-v de @remonbiz.
// Mundo 2D pixel Gotham de noche, contado como VIDEOJUEGO por niveles: estático, dinámico, empaquetado y jefe final (malware).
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

import WORDS from "../words_inv.json";
type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const S = (i: number) => words[i].s;
export const END = words[words.length - 1].e + 2.2;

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

// ---------- tiempos (índice de palabra en words_inv.json) ----------
const T = () => ({
  sinia: S(4), ultimo: S(12), miedo: S(15),
  b2: S(16), abrir: S(19), codigo: S(25), entender: S(27), empieza: S(30), legal: S(33), crackmes: S(35), retos: S(37), romper: S(40),
  nivel1: S(41), estatico: S(44), ghidra: S(45), nsa: S(51), ida: S(53), convierten: S(55), ensamblador: S(59), traducen: S(62), cc: S(65),
  b3: S(66), marcha: S(72), nivel2: S(75), dinamico: S(78), x64: S(79), windows: S(81), gdb: S(83), linux: S(85), paran: S(86), instruccion: S(91), memoria: S(99),
  b4: S(100), empaquetado: S(105), leas: S(110), die: S(111), protegido: S(118), hxd: S(121), cambias: S(124), byte: S(126),
  b5: S(129), malware: S(133), maquina: S(140), aislada: S(142), muestras: S(143), bazaar: S(147), zoo: S(149),
  procmon: S(150), archivo: S(153), registro: S(154), proceso: S(156), wireshark: S(159), red: S(164),
  vol: S(165) + 0.1, ram: S(170), esconder: S(176), cual: S(178), comentarios: S(186), sigueme: S(187),
});
type TT = ReturnType<typeof T>;

// ---------- imágenes reales ----------
const IMG_FILES = {
  ghidra: "logos/inv/ghidra.png", ida: "logos/inv/ida.png", x64: "logos/inv/x64dbg.png", gnu: "logos/inv/si_gnu.svg",
  die: "logos/inv/die.png", dieShot: "logos/inv/die_shot.png", vbox: "logos/inv/si_virtualbox.svg", wire: "logos/inv/si_wireshark.svg",
  vol: "logos/inv/vol.png", volShot: "logos/inv/vol_shot.png", crackmes: "logos/inv/crackmes.png", bazaar: "logos/inv/bazaar.png",
  zoo: "logos/inv/thezoo.png", procmon: "logos/inv/procmon.png", linux: "logos/inv/si_linux.svg",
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
export const hacker = (ctx: Ctx, x: number, t: number, s: number, o: { jump?: number; y?: number; crown?: number; flip?: boolean } = {}) => {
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
  chip(ctx, "reverser", x, y - 22 * 11 * s - 36, s * 0.75, "#11162a", GRN, 22);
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
// sello
const stamp = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.18) => {
  const p = clamp((t - t0) / 0.25);
  if (p <= 0) return;
  const s = lerp(2.4, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 1.5);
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

// ---------- inventario ----------
const INV: { k: ImgKey; at: keyof TT }[] = [
  { k: "ghidra", at: "ghidra" }, { k: "ida", at: "ida" }, { k: "x64", at: "x64" }, { k: "gnu", at: "gdb" },
  { k: "die", at: "die" }, { k: "vbox", at: "maquina" }, { k: "wire", at: "wireshark" }, { k: "vol", at: "vol" },
];
const inventory = (ctx: Ctx, t: number, tt: TT, a: number) => {
  if (a <= 0) return;
  const n = INV.length, sz = 76, gap = 12, w = n * sz + (n - 1) * gap, x0 = W / 2 - w / 2, y = GROUND + 46;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (sz + gap);
    ctx.fillStyle = OUT; ctx.fillRect(x - 3, y - 3, sz + 6, sz + 6);
    ctx.fillStyle = "#232a45"; ctx.fillRect(x, y, sz, sz);
    const it = INV[i];
    const t0 = tt[it.at] + 0.5;
    const s = pop(t, t0, 0.35);
    if (s > 0) {
      ctx.fillStyle = "#e9ecf7"; ctx.fillRect(x + 3, y + 3, sz - 6, sz - 6);
      img(ctx, it.k, x + sz / 2, y + sz / 2, sz - 14, sz - 14, s);
      const fl = 1 - clamp((t - t0) / 0.5);
      if (fl > 0) { ctx.fillStyle = `rgba(255,210,63,${fl * 0.8})`; ctx.fillRect(x - 3, y - 3, sz + 6, sz + 6); }
    }
  }
  ctx.restore();
};

// ---------- subtítulos (2–3 palabras, estilo TikTok sobrio) ----------
const KEYS = new Set(["ia", "miedo", "crackmesone", "ghidra", "nsa", "ida", "free", "c", "x64dbg", "gdb", "detectiteasy", "hxd", "malware",
  "malwarebazaar", "thezoo", "procmon", "wireshark", "volatility", "ram", "legal", "estatico", "dinamico", "empaquetado", "aislada", "noticiasdeia"]);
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

// ---------- piezas propias ----------
// caja negra "programa.exe"
export const exeBox = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { open?: number; wrap?: number; label?: string } = {}) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4) * 6); ctx.scale(s, s);
  glow(ctx, 0, 0, 260, "rgba(94,200,255,0.35)", 0.8);
  box(ctx, -170, -150, 340, 300, "#111733", OUT, 10, 14);
  ctx.fillStyle = "#1b2550"; ctx.fillRect(-170, -150, 340, 54);
  ctx.font = `700 30px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#dfe6ff";
  ctx.fillText(o.label ?? "programa.exe", 0, -122);
  const op = o.open ?? 0;
  if (op < 0.5) {
    ctx.font = `700 150px ${PIX}`; ctx.fillStyle = YEL; ctx.fillText("?", 0, 40 + Math.sin(t * 4) * 4);
  } else {
    // engranajes dentro
    for (let i = 0; i < 2; i++) gear(ctx, i ? 60 : -50, i ? 60 : 10, i ? 50 : 70, t * (i ? -2 : 1.6), i ? CYAN : YEL);
  }
  const wp = clamp(o.wrap ?? 0);
  if (wp > 0) {
    // papel de envolver + cadenas
    ctx.globalAlpha = wp;
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-180, -160, 360, 320);
    ctx.fillStyle = "#6c4420"; for (let i = 0; i < 6; i++) ctx.fillRect(-180, -160 + i * 56, 360, 10);
    ctx.strokeStyle = "#c9d0dd"; ctx.lineWidth = 16; ctx.setLineDash([26, 12]);
    ctx.beginPath(); ctx.moveTo(-190, -170); ctx.lineTo(190, 170); ctx.moveTo(190, -170); ctx.lineTo(-190, 170); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
};
const gear = (ctx: Ctx, x: number, y: number, r: number, a: number, col: string) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = OUT;
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-r * 0.22, -r * 1.25, r * 0.44, r * 0.5); }
  ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col;
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.4); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
// panel de código (asm / C / hex) con líneas que se escriben
const codePanel = (ctx: Ctx, x: number, y: number, w: number, lines: [string, string][], t: number, t0: number, s: number, title: string, o: { hl?: number; size?: number; speed?: number } = {}) => {
  if (s <= 0) return;
  const size = o.size ?? 30, lh = size * 1.45, h = 70 + lines.length * lh;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  box(ctx, x, y, w, h, "#0c1122", OUT, 6, 12);
  ctx.fillStyle = "#2b3358"; ctx.fillRect(x, y, w, 44);
  ctx.font = `700 22px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(title, x + 18, y + 23);
  lines.forEach(([txt, col], i) => {
    const ly = y + 70 + i * lh;
    if (o.hl === i) { ctx.fillStyle = "rgba(232,51,61,0.35)"; ctx.fillRect(x + 4, ly - lh / 2, w - 8, lh); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + 22, ly, 9, 0, Math.PI * 2); ctx.fill(); }
    const n = Math.floor((t - t0 - i * 0.12) * (o.speed ?? 40));
    if (n <= 0) return;
    ctx.font = `700 ${size}px ${MONO}`; ctx.fillStyle = col; ctx.textAlign = "left";
    ctx.fillText(txt.slice(0, n), x + 42, ly);
  });
  ctx.restore();
};
// bicho de malware (sprite propio)
const BUG: Sprite = {
  pal: { k: OUT, r: "#e8333d", R: "#9c1c25", w: "#ffffff", y: "#FFD23F" },
  rows: [
    "..k......k..",
    "...k....k...",
    "..kkkkkkkk..",
    ".krrrrrrrrk.",
    "krrwwrrwwrrk",
    "krrwkrrwkrrk",
    "krrrrrrrrrrk",
    "kRrrryyrrrRk",
    "kRrrrrrrrrRk",
    ".kRRrrrrRRk.",
    "k.kkkkkkkk.k",
    ".k.k....k.k.",
  ],
};
export const bug = (ctx: Ctx, x: number, y: number, s: number, t: number, px = 14) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, -px * 6, px * 12, "rgba(232,51,61,0.6)", 0.7 + 0.3 * Math.sin(t * 7));
  drawSprite(ctx, BUG, 0, Math.sin(t * 9) * 4, px, {});
  ctx.restore();
};
// módulo de RAM pixel
const ram = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -360, -90, 720, 180, "#1f7a4a", OUT, 8, 10);
  for (let i = 0; i < 8; i++) { box(ctx, -330 + i * 84, -60, 64, 90, "#141821", OUT, 4, 0); ctx.fillStyle = "#3a4256"; ctx.fillRect(-322 + i * 84, -52, 20, 6); }
  ctx.fillStyle = YEL; for (let i = 0; i < 34; i++) ctx.fillRect(-340 + i * 20.5, 70, 12, 20);
  ctx.fillStyle = OUT; ctx.fillRect(-20, 66, 26, 26);
  ctx.restore();
};
// fila tipo Procmon
const pmRow = (ctx: Ctx, x: number, y: number, w: number, s: number, op: string, path: string, col: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x + w / 2, y); ctx.scale(s, s); ctx.translate(-(x + w / 2), -y);
  box(ctx, x, y - 34, w, 68, "#f2f4fb", OUT, 5, 6);
  ctx.fillStyle = col; ctx.fillRect(x, y - 34, 14, 68);
  ctx.font = `700 26px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#2b3358"; ctx.fillText(op, x + 30, y);
  ctx.fillStyle = "#5a6488"; ctx.fillText(path, x + 300, y);
  ctx.restore();
};

// ---------- fondos por bloque ----------
const SK: Record<string, [string, string, string]> = {
  noche: ["#141a3a", "#3a2a66", "#7a4a8c"],
  abrir: ["#0d1a33", "#1d3f6e", "#3a7ab0"],
  lab: ["#0e1a1c", "#1f3a33", "#3f7a4a"],
  n1: ["#1a0f2e", "#3a1f5a", "#8a3a9c"],
  n2: ["#0b2229", "#16505a", "#2aa3a0"],
  pack: ["#2a1a0d", "#5a3a1a", "#c2843a"],
  jefe: ["#1d0606", "#4a0f0f", "#e0602a"],
  final: ["#151b3d", "#3b3a7a", "#e0905a"],
};

const ASM: [string, string][] = [["mov  eax, [clave]", CYAN], ["cmp  eax, 1337", CYAN], ["jne  0x401A2C", RED], ["call acceso_ok", GRN]];
const CC: [string, string][] = [["if (clave == 1337)", "#ffffff"], ["  acceso_ok();", GRN], ["else", "#ffffff"], ["  error();", RED]];

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc =
    t < tt.b2 ? "noche" : t < tt.empieza ? "abrir" : t < tt.nivel1 ? "lab" : t < tt.b3 ? "n1" : t < tt.b4 ? "n2" : t < tt.b5 ? "pack" : t < tt.cual ? "jefe" : "final";
  const cuts = [tt.b2, tt.empieza, tt.nivel1, tt.convierten, tt.b3, tt.x64, tt.b4, tt.die, tt.hxd, tt.b5, tt.muestras, tt.procmon, tt.wireshark, tt.vol, tt.cual];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, tt.b3, 14, 0.5), shake(t, tt.b5, 18, 0.6), shake(t, tt.miedo, 10, 0.4), shake(t, tt.esconder + 0.3, 12, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, 0, 1);
  drawGround(ctx, sc === "lab" || sc === "n2" ? 2 : sc === "pack" || sc === "jefe" ? 1 : 0);

  // 0. Gancho: el programa misterioso, sin IA, el último nivel da miedo
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    exeBox(ctx, 560, 900, pop(t, 0, 0.35) * a, t);
    // bits que salen de la caja
    const r = rng(3 + Math.floor(t * 8));
    ctx.save(); ctx.globalAlpha = a; ctx.font = `700 34px ${MONO}`;
    for (let i = 0; i < 12; i++) {
      const p = (t * 0.7 + i / 12) % 1, ang = (i / 12) * Math.PI * 2;
      ctx.fillStyle = i % 3 ? GRN : CYAN;
      ctx.fillText(r() < 0.5 ? "1" : "0", 560 + Math.cos(ang) * (200 + p * 260), 900 + Math.sin(ang) * (180 + p * 200));
    }
    ctx.restore();
    const s1 = pop(t, tt.sinia) * a;
    if (s1 > 0) {
      ctx.save(); ctx.translate(230, 640); ctx.scale(s1, s1); ctx.rotate(-0.08);
      box(ctx, -130, -64, 260, 128, "#f2f4fb", OUT, 8, 10);
      ctx.font = `700 84px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#2b3358"; ctx.fillText("IA", 0, 6);
      ctx.strokeStyle = RED; ctx.lineWidth = 18; const k = easeOut(fade(t, tt.sinia + 0.15, 0.25));
      ctx.beginPath(); ctx.moveTo(-105, -45); ctx.lineTo(lerp(-105, 105, k), lerp(-45, 45, k)); ctx.stroke();
      ctx.restore();
    }
    const s2 = pop(t, tt.ultimo) * a;
    if (s2 > 0) {
      bug(ctx, 890, 760, s2 * 0.85, t, 12);
      chip(ctx, "ULTIMO NIVEL", 890, 800, s2 * 0.8, OUT, RED, 24);
    }
    pixelTitle(ctx, "INGENIERIA", "INVERSA SIN IA", 250, pop(t, 0.05, 0.4) * a, "#ffffff", YEL);
  }

  // 1. Abrir un programa sin su código
  if (t > tt.b2 - 0.1 && t < tt.empieza + 0.3) {
    const a = out(t, tt.empieza);
    exeBox(ctx, 540, 880, pop(t, tt.b2) * a, t, { open: t > tt.abrir + 0.3 ? 1 : 0 });
    const sc2 = pop(t, tt.codigo) * a;
    if (sc2 > 0) {
      ctx.save(); ctx.translate(250, 640); ctx.scale(sc2, sc2); ctx.rotate(-0.06);
      box(ctx, -150, -60, 300, 120, "#f6efdc", OUT, 6, 8);
      ctx.font = `700 34px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#2b3358"; ctx.fillText("main.c", 0, 2);
      ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-120, -40); ctx.lineTo(120, 40); ctx.stroke();
      ctx.restore();
    }
    // lupa
    const sl = pop(t, tt.entender) * a;
    if (sl > 0) {
      ctx.save(); ctx.translate(780 + Math.sin(t * 2) * 30, 820 + Math.cos(t * 2.5) * 20); ctx.scale(sl, sl);
      ctx.strokeStyle = OUT; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(94,200,255,0.25)"; ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = OUT; ctx.save(); ctx.rotate(0.8); ctx.fillRect(84, -20, 130, 40); ctx.fillStyle = "#8a5a2b"; ctx.fillRect(94, -12, 110, 24); ctx.restore();
      ctx.restore();
    }
    pixelTitle(ctx, "ABRIR SIN", "EL CODIGO", 250, pop(t, tt.b2) * a, "#ffffff", CYAN);
  }

  // 2. Practica legal: crackmes.one
  if (t > tt.empieza - 0.1 && t < tt.nivel1 + 0.3) {
    const a = out(t, tt.nivel1);
    const s = pop(t, tt.crackmes - 0.25) * a;
    if (win(ctx, 110, 620, 860, 470, "crackmes.one", s, { bar: "#1d2a1d" })) {
      ctx.save(); ctx.translate(540, 855); ctx.scale(s, s); ctx.translate(-540, -855);
      img(ctx, "crackmes", 540, 880, 856, 420);
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = a; stamp(ctx, "LEGAL", 800, 1180, t, tt.legal, GRN, -0.12); ctx.restore();
    // retos: candados que se abren
    [0, 1, 2].forEach((i) => lock(ctx, 230 + i * 150, 1230, pop(t, tt.retos + i * 0.15) * a * 0.55, t > tt.romper + i * 0.15 ? 1 : 0, [YEL, CYAN, GRN][i]));
    pixelTitle(ctx, "PRACTICA", "LEGAL", 250, pop(t, tt.empieza) * a, "#ffffff", GRN);
  }

  // 3. Nivel 1: análisis estático — Ghidra / IDA Free
  if (t > tt.nivel1 - 0.1 && t < tt.convierten + 0.3) {
    const a = out(t, tt.convierten);
    itemCard(ctx, "ghidra", "Ghidra", 330, 820, pop(t, tt.ghidra) * a * 0.85, t, { bg: "#e9ecf7", rare: RED, tag: "GRATIS" });
    if (t > tt.nsa) chip(ctx, "creado por la NSA", 330, 1080, pop(t, tt.nsa) * a * 0.85, "#11162a", YEL, 26);
    itemCard(ctx, "ida", "IDA Free", 770, 900, pop(t, tt.ida) * a * 0.62, t, { bg: "#e9ecf7", rare: CYAN });
    pixelTitle(ctx, "NIVEL 1", "ESTATICO", 250, pop(t, tt.nivel1) * a, YEL, "#ffffff");
  }

  // 4. Ensamblador → código C
  if (t > tt.convierten - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    codePanel(ctx, 120, 560, 840, ASM, t, tt.ensamblador, pop(t, tt.convierten) * a, "ENSAMBLADOR");
    const k = easeOut(fade(t, tt.traducen, 0.4)) * a;
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ptxt(ctx, "▼", 540, 905, 60, YEL); ctx.restore(); }
    codePanel(ctx, 120, 960, 840, CC, t, tt.traducen + 0.2, pop(t, tt.traducen) * a, "CODIGO C");
    pixelTitle(ctx, "BINARIO", "A CODIGO C", 250, pop(t, tt.convierten) * a, "#ffffff", CYAN);
  }

  // 5. Re-gancho: verlo en marcha — Nivel 2 dinámico
  if (t > tt.b3 - 0.1 && t < tt.x64 + 0.3) {
    const a = out(t, tt.x64);
    exeBox(ctx, 540, 880, pop(t, tt.b3) * a, t, { open: 1, label: "EN MARCHA" });
    const pp = pop(t, tt.marcha) * a;
    if (pp > 0) {
      ctx.save(); ctx.translate(540, 1150); ctx.scale(pp, pp);
      box(ctx, -300, -24, 600, 48, "#141a33", OUT, 6, 6);
      ctx.fillStyle = GRN; ctx.fillRect(-296, -20, 592 * ((t * 0.6) % 1), 40);
      ctx.restore();
      ctx.save(); ctx.translate(200, 700); ctx.scale(pp, pp);
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-50, -66); ctx.lineTo(70, 0); ctx.lineTo(-50, 66); ctx.fill();
      ctx.fillStyle = GRN; ctx.beginPath(); ctx.moveTo(-38, -46); ctx.lineTo(48, 0); ctx.lineTo(-38, 46); ctx.fill();
      ctx.restore();
    }
    pixelTitle(ctx, t < tt.nivel2 ? "LEER" : "NIVEL 2", t < tt.nivel2 ? "NO BASTA" : "DINAMICO", 250, pop(t, t < tt.nivel2 ? tt.b3 : tt.nivel2) * a, t < tt.nivel2 ? "#ffffff" : YEL, t < tt.nivel2 ? RED : "#ffffff");
  }

  // 6. x64dbg / GDB: breakpoint, registros, memoria
  if (t > tt.x64 - 0.1 && t < tt.b4 + 0.3) {
    const a = out(t, tt.b4);
    const sx = pop(t, tt.x64) * a, sg = pop(t, tt.gdb) * a;
    itemCard(ctx, "x64", "x64dbg", 260, 690, sx * 0.5, t, { bg: "#e9ecf7", rare: CYAN });
    winLogo(ctx, 430, 610, pop(t, tt.windows) * a * 0.45);
    itemCard(ctx, "gnu", "GDB", 820, 690, sg * 0.5, t, { bg: "#e9ecf7", rare: YEL });
    img(ctx, "linux", 990, 600, 80, 80, pop(t, tt.linux) * a);
    const sp = pop(t, tt.paran - 0.3) * a;
    const hl = t > tt.instruccion ? 2 : -1;
    codePanel(ctx, 100, 900, 540, ASM, t, tt.paran - 0.3, sp, "DEPURADOR", { hl, size: 26 });
    // registros / memoria
    const sm = pop(t, tt.instruccion + 0.3) * a;
    if (sm > 0) {
      const regs: [string, string][] = [["RAX 0539", GRN], ["RBX 7FF6", CYAN], ["RIP 401A", YEL]];
      codePanel(ctx, 670, 900, 310, regs, t, tt.instruccion + 0.3, sm, "REG", { size: 26 });
    }
    const sme = pop(t, tt.memoria) * a;
    if (sme > 0) {
      const mem: [string, string][] = [["4D 5A 90 00 03 00", "#ffffff"], ["31 33 33 37 00 00", RED]];
      codePanel(ctx, 220, 1160, 640, mem, t, tt.memoria, sme, "MEMORIA", { size: 28, speed: 80 });
    }
    pixelTitle(ctx, "PAUSA EN", "CADA PASO", 250, pop(t, tt.x64) * a, "#ffffff", CYAN);
  }

  // 7. ¿Empaquetado? caja envuelta y encadenada
  if (t > tt.b4 - 0.1 && t < tt.die + 0.3) {
    const a = out(t, tt.die);
    exeBox(ctx, 540, 880, pop(t, tt.b4) * a, t, { wrap: easeOut(fade(t, tt.empaquetado - 0.2, 0.5)) });
    if (t > tt.leas) {
      const sq = pop(t, tt.leas) * a;
      ptxt(ctx, "???", 540, 1150, 64, RED, sq);
    }
    pixelTitle(ctx, "¿Y SI VIENE", "EMPAQUETADO?", 250, pop(t, tt.b4) * a, "#ffffff", YEL);
  }

  // 8. Detect It Easy
  if (t > tt.die - 0.1 && t < tt.hxd + 0.3) {
    const a = out(t, tt.hxd);
    const s = pop(t, tt.die) * a;
    if (win(ctx, 90, 640, 900, 600, "Detect It Easy", s)) {
      ctx.save(); ctx.translate(540, 940); ctx.scale(s, s); ctx.translate(-540, -940);
      img(ctx, "dieShot", 540, 965, 896, 550);
      ctx.restore();
    }
    img(ctx, "die", 540, 548, 150, 150, pop(t, tt.die + 0.3) * a);
    if (t > tt.protegido) chip(ctx, "PACKER DETECTADO", 540, 1290, pop(t, tt.protegido) * a, RED, "#ffffff", 30);
    pixelTitle(ctx, "DETECT IT", "EASY", 250, pop(t, tt.die) * a, "#ffffff", YEL);
  }

  // 9. HxD: cambias un byte (74 → EB: el salto ya no comprueba nada)
  if (t > tt.hxd - 0.1 && t < tt.b5 + 0.3) {
    const a = out(t, tt.b5);
    const s = pop(t, tt.hxd) * a;
    if (s > 0) {
      ctx.save(); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-540, -900);
      box(ctx, 90, 600, 900, 600, "#f2f4fb", OUT, 6, 12);
      ctx.fillStyle = "#2b3358"; ctx.fillRect(90, 600, 900, 46);
      ctx.font = `700 22px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("HxD - programa.exe", 110, 624);
      const r = rng(77);
      ctx.font = `700 32px ${MONO}`;
      for (let row = 0; row < 9; row++) {
        ctx.fillStyle = "#8a93b5"; ctx.fillText((0x401a00 + row * 16).toString(16).toUpperCase().slice(-4), 115, 690 + row * 56);
        for (let c = 0; c < 8; c++) {
          let hx = Math.floor(r() * 256).toString(16).toUpperCase().padStart(2, "0");
          const tgt = row === 4 && c === 3;
          if (tgt) hx = t > tt.byte ? "EB" : "74";
          const x = 245 + c * 92, y = 690 + row * 56;
          if (tgt && t > tt.cambias) { ctx.fillStyle = t > tt.byte ? GRN : YEL; ctx.fillRect(x - 8, y - 24, 66, 48); }
          ctx.fillStyle = tgt && t > tt.cambias ? OUT : "#2b3358"; ctx.fillText(hx, x, y);
        }
      }
      ctx.restore();
      if (t > tt.byte) chip(ctx, "74 → EB", 540, 1260, pop(t, tt.byte) * a, GRN, OUT, 34);
    }
    pixelTitle(ctx, "HXD", "BYTE A BYTE", 250, pop(t, tt.hxd) * a, "#ffffff", CYAN);
  }

  // 10. JEFE FINAL: malware dentro de una máquina virtual aislada
  if (t > tt.b5 - 0.1 && t < tt.muestras + 0.3) {
    const a = out(t, tt.muestras);
    const s = pop(t, tt.maquina - 0.2) * a;
    if (win(ctx, 170, 650, 740, 560, "VirtualBox", s, { bg: "#141a33", bar: "#1d3f6e" })) {
      ctx.save(); ctx.translate(540, 930); ctx.scale(s, s); ctx.translate(-540, -930);
      img(ctx, "vbox", 860, 625, 40, 40);
      ctx.restore();
    }
    bug(ctx, 540, 1130, pop(t, tt.malware) * a * (1 + 0.05 * Math.sin(t * 6)), t, 26);
    if (t > tt.aislada) {
      // barrotes de jaula
      const k = easeOut(fade(t, tt.aislada, 0.35));
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = OUT;
      for (let i = 0; i < 9; i++) ctx.fillRect(220 + i * 80, 700, 18, 490 * k);
      ctx.fillStyle = "#9aa6b8"; for (let i = 0; i < 9; i++) ctx.fillRect(224 + i * 80, 700, 10, 490 * k);
      ctx.restore();
      chip(ctx, "SIN RED", 540, 1250, pop(t, tt.aislada + 0.2) * a, RED, "#ffffff", 30);
    }
    pixelTitle(ctx, "JEFE FINAL", "MALWARE REAL", 250, pop(t, tt.b5) * a, "#ffffff", RED);
  }

  // 11. Muestras: MalwareBazaar / theZoo
  if (t > tt.muestras - 0.1 && t < tt.procmon + 0.3) {
    const a = out(t, tt.procmon);
    const sb = pop(t, tt.bazaar - 0.2) * a;
    if (sb > 0) {
      ctx.save(); ctx.translate(540, 650); ctx.scale(sb, sb); ctx.rotate(-0.03);
      box(ctx, -330, -85, 660, 170, "#5f6368", OUT, 8, 10);
      ctx.restore();
      img(ctx, "bazaar", 540, 650, 620, 150, sb);
    }
    const sz = pop(t, tt.zoo - 0.1) * a;
    if (win(ctx, 140, 830, 800, 470, "github.com/ytisf/theZoo", sz)) {
      ctx.save(); ctx.translate(540, 1065); ctx.scale(sz, sz); ctx.translate(-540, -1065);
      img(ctx, "zoo", 540, 1090, 796, 420);
      ctx.restore();
    }
    pixelTitle(ctx, "MUESTRAS", "DE VERDAD", 250, pop(t, tt.muestras) * a, "#ffffff", RED);
  }

  // 12. Procmon: archivos, registro, procesos
  if (t > tt.procmon - 0.1 && t < tt.wireshark + 0.3) {
    const a = out(t, tt.wireshark);
    const sp = pop(t, tt.procmon) * a;
    if (sp > 0) {
      ctx.save(); ctx.translate(540, 640); ctx.scale(sp, sp);
      box(ctx, -330, -75, 660, 150, "#ffffff", OUT, 8, 10);
      ctx.restore();
      img(ctx, "procmon", 540, 640, 630, 125, sp);
    }
    pmRow(ctx, 110, 820, 860, pop(t, tt.archivo) * a, "CreateFile", "C:\\Users\\a.dll", CYAN);
    pmRow(ctx, 110, 920, 860, pop(t, tt.registro) * a, "RegSetValue", "HKCU\\...\\Run", YEL);
    pmRow(ctx, 110, 1020, 860, pop(t, tt.proceso) * a, "Process Create", "cmd.exe", RED);
    bug(ctx, 540, 1250, pop(t, tt.procmon + 0.2) * a * 0.7, t, 12);
    pixelTitle(ctx, "PROCMON", "LO VIGILA", 250, sp > 0 ? pop(t, tt.procmon) * a : 0, "#ffffff", YEL);
  }

  // 13. Wireshark: tráfico de red
  if (t > tt.wireshark - 0.1 && t < tt.vol + 0.3) {
    const a = out(t, tt.vol);
    itemCard(ctx, "wire", "Wireshark", 540, 690, pop(t, tt.wireshark) * a * 0.55, t, { bg: "#e9ecf7", rare: CYAN });
    bug(ctx, 220, 1180, pop(t, tt.wireshark + 0.2) * a * 0.75, t, 14);
    // servidor remoto
    const ss = pop(t, tt.wireshark + 0.3) * a;
    if (ss > 0) {
      ctx.save(); ctx.translate(860, 1080); ctx.scale(ss, ss);
      for (let i = 0; i < 3; i++) { box(ctx, -90, -150 + i * 80, 180, 66, "#2b3358", OUT, 5, 6); ctx.fillStyle = GRN; ctx.fillRect(50, -125 + i * 80, 14, 14); }
      ctx.restore();
      chip(ctx, "185.x.x.x", 860, 1180, ss * 0.75, OUT, RED, 22);
      // paquetes viajando
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.8 + i / 5) % 1;
        const x = lerp(300, 760, p), y = lerp(1080, 1000, p) - Math.sin(p * Math.PI) * 120;
        ctx.save(); ctx.globalAlpha = a; box(ctx, x - 22, y - 16, 44, 32, i % 2 ? RED : YEL, OUT, 4, 4); ctx.restore();
      }
    }
    pixelTitle(ctx, "WIRESHARK", "SU TRAFICO", 250, pop(t, tt.wireshark) * a, "#ffffff", CYAN);
  }

  // 14. Volatility: la RAM no miente
  if (t > tt.vol - 0.1 && t < tt.cual + 0.3) {
    const a = out(t, tt.cual);
    const sv = pop(t, tt.vol) * a;
    if (sv > 0) {
      ctx.save(); ctx.translate(540, 660); ctx.scale(sv, sv);
      box(ctx, -170, -120, 340, 240, "#0c0c10", OUT, 8, 10);
      ctx.restore();
      img(ctx, "vol", 540, 660, 300, 220, sv);
    }
    ram(ctx, 540, 1000, pop(t, tt.ram) * a, t);
    // el bicho intenta esconderse en un chip y lo pillan
    const hide = easeInOut(fade(t, tt.ram + 0.6, 0.8));
    const found = t > tt.esconder + 0.2;
    bug(ctx, lerp(540, 330 + 84 * 2, hide), 1000 + 40, pop(t, tt.ram + 0.2) * a * lerp(0.6, 0.28, hide), t, 12);
    if (found) {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = RED; ctx.lineWidth = 10;
      const r = 70 + 8 * Math.sin(t * 10); ctx.beginPath(); ctx.arc(498, 1000, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = a; stamp(ctx, "PILLADO", 700, 1210, t, tt.esconder + 0.2, RED, -0.1); ctx.restore();
    }
    pixelTitle(ctx, "VOLATILITY", "LEE LA RAM", 250, sv, "#ffffff", GRN);
  }

  // 15. ¿Cuál vas a probar? + sígueme
  if (t > tt.cual - 0.1) {
    const s2 = pop(t, tt.cual);
    const ks: ImgKey[] = ["ghidra", "ida", "x64", "gnu", "die", "vbox", "wire", "vol"];
    ks.forEach((k, i) => {
      const x = 220 + (i % 4) * 213, y = 720 + Math.floor(i / 4) * 210;
      const ss = pop(t, tt.cual + i * 0.05) * (1 + 0.04 * Math.sin(t * 4 + i));
      if (ss <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(ss, ss);
      box(ctx, -85, -80, 170, 160, "#e9ecf7", OUT, 5, 6);
      ctx.restore();
      img(ctx, k, x, y, 140, 130, ss);
    });
    pixelTitle(ctx, "¿CUAL VAS", "A PROBAR?", 250, s2, "#ffffff", YEL);
    if (t > tt.sigueme - 0.1) chip(ctx, "SIGUEME  @noticiasde.ia", 540, 1250, pop(t, tt.sigueme), YEL, OUT, 34);
  }

  // ===== personajes =====
  const hackerOn = t > 0.25 && !(t > tt.empieza - 0.3 && t < tt.nivel1) && !(t > tt.x64 - 0.3 && t < tt.b4) && !(t > tt.b5 - 0.3 && t < tt.muestras) && !(t > tt.wireshark - 0.3 && t < tt.vol) && !(t > tt.cual - 0.3);
  if (hackerOn) hacker(ctx, 115, t, 0.8 * pop(t, 0.25), {});
  if (t >= tt.b2 - 0.2) {
    const inP = easeOut(clamp((t - tt.b2 + 0.2) / 0.5));
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (t >= tt.cual) g = GEST.cheer(t);
    else if ([tt.legal, tt.b3, tt.b5, tt.byte, tt.esconder].some((x) => t >= x && t < x + 1.1)) g = GEST.point(t);
    const big = t > tt.cual ? easeOut(fade(t, tt.cual, 0.5)) : 0;
    mascot(ctx, { x: lerp(1200, 985, inP) - big * 40, y: GROUND + 8, s: 0.2 + big * 0.06, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: -1, aura: 0.35, ...g, viento: 0.9 });
  }
  inventory(ctx, t, tt, fade(t, tt.ghidra, 0.4));

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText("noticiasde.ia", 1022, 494);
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

export const InversaReel: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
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
      {withAudio ? <Audio src={staticFile("mix/inversa.wav")} /> : null}
    </AbsoluteFill>
  );
};
