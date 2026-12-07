// Reel "Claude Code ya tiene mods" (2026-11-27), voz de Adnan. Mundo pixel art propio:
// el mundo se dibuja en un lienzo de 180x320 celdas (1 celda = 6 px) y se escala sin suavizado;
// la mascota se pixela dibujándola pequeña y umbralizando el alfa. Textos en Silkscreen a resolución completa.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import WORDS from "./words.json";

type Word = { w: string; s: number; e: number };
const RAW = WORDS as Word[];
const words: Word[] = (() => {
  const i = RAW.findIndex((w, k) => k > RAW.length - 6 && w.w.toLowerCase() === "noticias");
  return i < 0 ? RAW : [...RAW.slice(0, i), { w: "noticiasde.ia", s: RAW[i].s, e: RAW[RAW.length - 1].e }];
})();
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]/g, "");
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w).replace(/\.$/, "")) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 1.7;

const PX = 6, GW = 180, GH = 320, GROUND = 228;
const OUT = "#0b0d14";
const YEL = "#FFD23F", RED = "#ff4757", GRN = "#4ade80", TEAL = "#14D3D6", CL = "#D97757", PINK = "#ff6bcb", BLUE = "#5ec8ff";
const PIX = "Silkscreen", SANS = "Montserrat";

// ---------------- tiempos ----------------
const T = {
  mods: A("mods"), video: A("como"), enchufas: A("le"), cambia: A("cambia"), salieron: A("salieron"), casi: A("casi"),
  tres: A("hay"), uno: A("primero"), facil: A("facil"), limite: A("tu"), dos: A("segundo"), panel: A("panel"), sin1: A("sin"),
  tresB: A("tercero"), desde: A("desde"), cambias: A("cambias"), saber: A("pregunta"), no: A("no"), describes: A("se", 2),
  construye: A("construye"), pero: A("pero"), mod: A("mod"), sandbox: A("sin", 2), ve: A("ve"), instala: A("instala"),
  leido: A("leido"), mandaselo: A("mandaselo"), miercoles: A("miercoles"), sigueme: A("sigueme"), nia: A("noticiasde.ia"),
};
// bloques: la mascota cambia de lado y el fondo de paleta
const BLOCKS = [0, T.tres - 0.1, T.tresB - 0.1, T.pero - 0.1, T.mandaselo - 0.1];
const CUTS = [T.video, T.enchufas, T.salieron, T.casi, T.tres, T.uno, T.dos, T.tresB, T.saber, T.describes, T.pero, T.mod, T.ve, T.instala, T.mandaselo, T.sigueme].map((c) => c - 0.08);

// ---------------- imágenes ----------------
const IMG_FILES = { claude: "logos/ca/claude_c.svg" };
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};

// ---------------- lienzos auxiliares ----------------
let LOW: HTMLCanvasElement | null = null;
let MAS: HTMLCanvasElement | null = null;
const getLow = () => {
  if (!LOW) { LOW = document.createElement("canvas"); LOW.width = GW; LOW.height = GH; }
  return LOW;
};
let TMP: HTMLCanvasElement | null = null;
// dibuja fn a tamaño normal y lo pega escalado x k (vecino más próximo): (x0,y0) del dibujo cae en (ox,oy)
const big = (k: number, x0: number, y0: number, ox: number, oy: number, fn: () => void) => {
  if (!TMP) { TMP = document.createElement("canvas"); TMP.width = GW; TMP.height = GH; }
  const tc = TMP.getContext("2d")!;
  tc.clearRect(0, 0, GW, GH); tc.imageSmoothingEnabled = false;
  const keep = g; g = tc; XF = { x0, y0, ox, oy, k };
  fn();
  g = keep; XF = null;
  g.imageSmoothingEnabled = false;
  g.drawImage(TMP, 0, 0, GW, GH, ox - x0 * k, oy - y0 * k, GW * k, GH * k);
};
const getMas = () => {
  if (!MAS) { MAS = document.createElement("canvas"); MAS.width = 110; MAS.height = 90; }
  return MAS;
};

// ---------------- textos a resolución completa (cola) ----------------
type Lbl = { s: string; x: number; y: number; size: number; col: string; a: number; font: string; align: CanvasTextAlign; stroke: boolean };
let LBL: Lbl[] = [];
let XF: { x0: number; y0: number; ox: number; oy: number; k: number } | null = null;
const L = (s: string, gx: number, gy: number, size: number, col = "#fff", a = 1, o: Partial<Lbl> = {}) => {
  if (XF) { gx = XF.ox + (gx - XF.x0) * XF.k; gy = XF.oy + (gy - XF.y0) * XF.k; size *= XF.k; }
  LBL.push({ s, x: gx * PX, y: gy * PX, size, col, a, font: PIX, align: "center", stroke: true, ...o });
};

// ---------------- primitivas pixel (unidades de celda) ----------------
let g: Ctx;
const R = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
const blk = (x: number, y: number, w: number, h: number, c: string, sh = 2) => {
  x = Math.round(x); y = Math.round(y);
  if (sh) R(x + sh, y + sh, w, h, "rgba(0,0,0,0.35)");
  R(x - 1, y - 1, w + 2, h + 2, OUT);
  R(x, y, w, h, c);
  R(x, y, w, 1, shade(c, 0.35));
  R(x, y + h - 1, w, 1, shade(c, -0.35));
};
const disc = (cx: number, cy: number, r: number, c: string, r0 = -1) => {
  g.fillStyle = c;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d <= r + 0.3 && d > r0) g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
  }
};
const drop = (t: number, t0: number, h = 60, d = 0.4) => {
  // caída con rebote (en celdas): devuelve desplazamiento vertical
  const p = clamp((t - t0) / d);
  if (p >= 1) return 0;
  const e = 1 - Math.pow(1 - p, 3);
  return Math.round(-h * (1 - e) + Math.sin(p * Math.PI) * 3 * (1 - p));
};
const vis = (t: number, a: number, b: number) => t >= a && t < b;

// ---------------- fondo ----------------
const PALS: { sky: [string, string]; city: string; win: string; tile: [string, string]; star: string }[] = [
  { sky: ["#140f33", "#3a2a7a"], city: "#2a2160", win: "#ffd166", tile: ["#2c2356", "#3a2f6e"], star: "#ffffff" },
  { sky: ["#071f2c", "#13607a"], city: "#0c3a4e", win: "#7df9ff", tile: ["#0f3544", "#164a5c"], star: "#b8fbff" },
  { sky: ["#2a0d3a", "#c2457a"], city: "#4a1850", win: "#ffb36b", tile: ["#3a1446", "#4e1c5c"], star: "#ffe0f0" },
  { sky: ["#200610", "#7a1424"], city: "#3a0c18", win: "#ff8a8a", tile: ["#330a14", "#45101c"], star: "#ffc0c0" },
  { sky: ["#24164a", "#d0743c"], city: "#3a2258", win: "#ffd166", tile: ["#2e1d52", "#3d2868"], star: "#fff2d0" },
];
const drawBg = (t: number, bi: number, frame: number) => {
  const p = PALS[bi];
  const bands = 14;
  for (let i = 0; i < bands; i++) {
    const k = i / (bands - 1);
    const a = parseInt(p.sky[0].slice(1), 16), b = parseInt(p.sky[1].slice(1), 16);
    const m = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, k));
    R(0, Math.floor((i * GROUND) / bands), GW, Math.ceil(GROUND / bands) + 1, `rgb(${m(16)},${m(8)},${m(0)})`);
  }
  const r = rng(7 + bi);
  for (let i = 0; i < 60; i++) {
    const x = r() * GW, y = r() * 150, tw = Math.sin(t * 3 + i * 1.7) > 0.6 ? 1 : 0;
    R(x, y, 1, 1, p.star);
    if (tw) { R(x - 1, y, 3, 1, p.star); R(x, y - 1, 1, 3, p.star); }
  }
  // sol / luna pixel
  if (bi === 2 || bi === 4) disc(140, 150, 16, bi === 2 ? "#ffcf6b" : "#ffb347");
  else disc(146, 48, 7, "#f4f1de");
  // nubes que se mueven
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 61 + t * (4 + i)) % (GW + 60)) - 30, cy = 70 + i * 22;
    g.globalAlpha = 0.25;
    R(cx, cy, 22, 3, "#ffffff"); R(cx + 4, cy - 2, 12, 2, "#ffffff");
    g.globalAlpha = 1;
  }
  // ciudad en dos capas (parallax)
  for (let layer = 0; layer < 2; layer++) {
    const rr = rng(31 + layer * 13);
    let x = -((t * (layer ? 3 : 1.5)) % 40) - 10;
    while (x < GW + 20) {
      const w = 10 + Math.floor(rr() * 14), h = (layer ? 26 : 40) + Math.floor(rr() * (layer ? 30 : 50));
      const col = layer ? shade(p.city, -0.25) : p.city;
      R(x, GROUND - h, w, h, col);
      if (layer) for (let wy = GROUND - h + 3; wy < GROUND - 3; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 3) {
        if (((wx * 7 + wy * 13 + Math.floor(t * 0.7)) % 5) === 0) R(wx, wy, 1, 2, p.win);
      }
      x += w + 1;
    }
  }
  // suelo de baldosas
  R(0, GROUND, GW, GH - GROUND, p.tile[0]);
  R(0, GROUND, GW, 2, shade(p.tile[1], 0.3));
  for (let y = GROUND + 2; y < GH; y += 8) for (let x = 0; x < GW; x += 8) {
    if (((x / 8 + y / 8 + Math.floor(frame / 30)) % 2) === 0) R(x, y, 8, 8, p.tile[1]);
  }
};

// ---------------- sprites ----------------
const cartridge = (x: number, y: number, col: string, label = "MOD", glowK = 0) => {
  // x,y = esquina superior izquierda; 16x18
  if (glowK > 0) { g.globalAlpha = 0.35 * glowK; disc(x + 8, y + 9, 15, col); g.globalAlpha = 1; }
  blk(x, y, 16, 18, "#9aa0b8");
  for (let i = 0; i < 4; i++) R(x + 2 + i * 3, y + 1, 2, 3, "#6c7290");
  blk(x + 2, y + 6, 12, 9, col, 0);
  R(x + 4, y + 18, 8, 2, "#c9a227");
  L(label, x + 8, y + 10.6, label.length > 3 ? 20 : 26, OUT, 1, { stroke: false });
};
const cabinet = (cx: number, t: number, on: number) => {
  const x = cx - 24, y = GROUND - 84;
  blk(x, y, 48, 84, "#3b3f9f");
  R(x + 2, y + 2, 44, 10, OUT); // marquesina
  R(x + 3, y + 3, 42, 8, on > 0.5 ? CL : "#5a3d38");
  L("CLAUDE CODE", cx, y + 7.4, 26, on > 0.5 ? "#fff" : "#c8a89c", 1, { stroke: false });
  blk(x + 6, y + 16, 36, 28, "#0d1020", 0);
  const im = IMGS.claude;
  if (im) g.drawImage(im, cx - 7, y + 19, 14, 14);
  if (Math.sin(t * 8) > 0) R(x + 10, y + 38, 4, 2, GRN);
  L(">_", x + 13, y + 39, 22, GRN, 1, { stroke: false, align: "left" });
  if (on > 0) { g.globalAlpha = 0.5 * on; R(x + 6, y + 16, 36, 28, TEAL); g.globalAlpha = 1; }
  // panel de control
  R(x - 3, y + 48, 54, 10, "#2c2f7a"); R(x - 3, y + 48, 54, 1, "#6a70d0");
  R(x + 8, y + 44, 2, 6, "#ccc"); disc(x + 9, y + 44, 2, RED);
  disc(x + 30, y + 52, 2, Math.sin(t * 6) > 0 ? YEL : "#8a6d10"); disc(x + 38, y + 52, 2, Math.sin(t * 6 + 2) > 0 ? GRN : "#1f6a3a");
  R(x + 18, y + 64, 12, 12, "#2a2d70"); R(x + 22, y + 68, 4, 6, OUT);
};
const dev = (x: number, y: number, shirt: string, hair: string, t: number, k = 0, q = false) => {
  // x centro, y pies; 10x20
  const b = Math.round(Math.sin(t * 5 + k) * 0.6);
  y += b;
  R(x - 4, y - 6, 3, 6, "#2b2d42"); R(x + 1, y - 6, 3, 6, "#2b2d42");
  blk(x - 5, y - 13, 10, 8, shirt, 0);
  blk(x - 4, y - 21, 8, 8, "#f1c8a0", 0);
  R(x - 4, y - 21, 8, 3, hair); R(x - 4, y - 19, 1, 3, hair);
  R(x - 2, y - 16, 1, 1, OUT); R(x + 2, y - 16, 1, 1, OUT);
  if (q) { L("?", x + 0.5, y - 26, 34, YEL); }
};
const robo = (x: number, y: number, big: boolean, col: string, t: number) => {
  const w = big ? 26 : 14, h = big ? 30 : 16;
  const bx = x - w / 2, by = y - h;
  R(x, by - 5, 1, 5, "#ccc"); disc(x, by - 6, 1, Math.sin(t * 7) > 0 ? RED : YEL);
  blk(bx, by, w, h, col);
  R(bx + 2, by + 3, w - 4, big ? 7 : 4, OUT);
  R(bx + 4, by + 4, 2, big ? 4 : 2, TEAL); R(bx + w - 6, by + 4, 2, big ? 4 : 2, TEAL);
};
const crate = (x: number, y: number, s: number, col = "#c8894a") => {
  blk(x - s / 2, y - s, s, s, col, 1);
  R(x - s / 2 + 1, y - s / 2, s - 2, 1, shade(col, -0.3));
};
const battery = (x: number, y: number, w: number, frac: number, col: string) => {
  blk(x, y, w, 10, "#141828", 0);
  R(x + w + 1, y + 3, 2, 4, "#888");
  R(x + 1, y + 1, Math.max(0, (w - 2) * frac), 8, col);
};
const calendar = (x: number, y: number, month: string, day: string) => {
  blk(x, y, 30, 32, "#f7f3e8");
  R(x, y, 30, 9, RED);
  R(x + 6, y - 2, 2, 4, "#555"); R(x + 22, y - 2, 2, 4, "#555");
  L(month, x + 15, y + 4.8, 26, "#fff", 1, { stroke: false });
  L(day, x + 15, y + 21, 66, OUT, 1, { stroke: false });
};
const win = (x: number, y: number, w: number, h: number, bar: string, body = "#10142a") => {
  blk(x, y, w, h, body);
  R(x, y, w, 6, bar);
  disc(x + 3, y + 3, 1, RED); disc(x + 7, y + 3, 1, YEL); disc(x + 11, y + 3, 1, GRN);
};
const gear = (cx: number, cy: number, r: number, a: number, col: string) => {
  disc(cx, cy, r, col);
  for (let i = 0; i < 8; i++) {
    const an = a + (i * Math.PI) / 4;
    R(cx + Math.cos(an) * (r + 1) - 1, cy + Math.sin(an) * (r + 1) - 1, 3, 3, col);
  }
  disc(cx, cy, Math.max(1, r / 3), OUT);
};
const warnTri = (cx: number, by: number, s: number) => {
  for (let i = 0; i <= s; i++) { R(cx - i / 1.4 - 1, by - s + i, (i / 1.4) * 2 + 2, 1, OUT); }
  for (let i = 3; i <= s - 2; i++) { R(cx - (i - 3) / 1.4, by - s + i, ((i - 3) / 1.4) * 2, 1, YEL); }
  R(cx - 1, by - s + 10, 3, s - 20, OUT); R(cx - 1, by - 6, 3, 3, OUT);
};
const keyIcon = (x: number, y: number, col = YEL) => {
  disc(x, y, 5, col); disc(x, y, 2, OUT);
  R(x + 4, y - 1, 14, 3, col); R(x + 14, y + 2, 2, 3, col); R(x + 10, y + 2, 2, 2, col);
};
const fileIcon = (x: number, y: number, col = "#e8ecff") => {
  blk(x, y, 14, 18, col, 1);
  R(x + 9, y, 5, 5, shade(col, -0.3));
  for (let i = 0; i < 4; i++) R(x + 2, y + 7 + i * 3, 9 - (i % 2) * 3, 1, "#7a82a8");
};
const eye = (cx: number, cy: number, t: number) => {
  for (let y = -7; y <= 7; y++) { const w = Math.round(18 * Math.sqrt(1 - (y * y) / 49)); R(cx - w, cy + y, w * 2, 1, "#f7f3e8"); }
  disc(cx + Math.round(Math.sin(t * 2) * 5), cy, 5, RED); disc(cx + Math.round(Math.sin(t * 2) * 5), cy, 2, OUT);
};
const xMark = (cx: number, cy: number, r: number, col = RED) => {
  for (let i = -r; i <= r; i++) { R(cx + i - 1, cy + i - 1, 3, 3, col); R(cx + i - 1, cy - i - 1, 3, 3, col); }
};
const check = (cx: number, cy: number, col = GRN) => {
  for (let i = 0; i < 5; i++) R(cx - 8 + i, cy + i - 1, 3, 3, col);
  for (let i = 0; i < 10; i++) R(cx - 3 + i, cy + 3 - i, 3, 3, col);
};
const plane = (x: number, y: number) => {
  for (let i = 0; i < 12; i++) R(x + i, y - Math.floor(i / 2), 1, Math.floor(i / 2) * 2 + 1, i % 3 === 0 ? "#cfd6ff" : "#ffffff");
  R(x + 4, y + 2, 6, 2, "#9aa6e8");
};

// ---------------- mascota pixel ----------------
const pixMascot = (x: number, yFeet: number, t: number, talk: number, dir: 1 | -1, gst: { armR?: number; armL?: number }, scale = 0.068) => {
  const mc = getMas();
  const m = mc.getContext("2d")!;
  m.clearRect(0, 0, mc.width, mc.height);
  m.imageSmoothingEnabled = true;
  mascot(m, { x: 55, y: 84, s: scale, t, talk, dir, ...gst, viento: 0.9, aura: 0 });
  const id = m.getImageData(0, 0, mc.width, mc.height);
  const d = id.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  m.putImageData(id, 0, 0);
  g.drawImage(mc, Math.round(x - 55), Math.round(yFeet - 84));
};

// ---------------- títulos ----------------
const title = (ctx: Ctx, l1: string, l2: string, t: number, t0: number, c2 = YEL) => {
  const k = clamp((t - t0) / 0.18);
  if (k <= 0) return;
  const step = Math.round((1 - k) * 4) * 10; // entra a saltos, como en un juego
  const line = (s: string, y: number, size: number, col: string) => {
    if (!s) return;
    ctx.font = `700 ${size}px ${PIX}`;
    const w = ctx.measureText(s).width;
    const f = Math.min(1, 980 / w);
    ctx.save(); ctx.translate(540, y - step); ctx.scale(f, f);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = OUT; ctx.fillText(s, 7, 7);
    ctx.lineJoin = "miter"; ctx.strokeStyle = OUT; ctx.lineWidth = size * 0.16; ctx.strokeText(s, 0, 0);
    ctx.fillStyle = col; ctx.fillText(s, 0, 0);
    ctx.restore();
  };
  line(l1, 360, 60, "#ffffff");
  line(l2, 450, 84, c2);
};

// ---------------- subtítulos ----------------
const KEYS = new Set(["mods", "mod", "claude", "code", "videojuego", "pieza", "octubre", "nadie", "tres", "desvio", "barato", "limite", "panel", "subagente", "tema", "minecraft", "primero", "segundo", "tercero", "colores", "no", "construye", "ojo", "sandbox", "permisos", "archivos", "claves", "leido", "miercoles", "sigueme", "noticiasde.ia", "13", "1"]);
const chunks = (() => {
  const out: { ws: Word[]; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  for (const w of words) {
    cur.push(w);
    const len = cur.reduce((a, b) => a + b.w.length, 0);
    if (/[.,:?¿!]$/.test(w.w) || cur.length >= 3 || len > 13) push();
  }
  push();
  return out;
})();
const captions = (ctx: Ctx, t: number) => {
  const i = chunks.findIndex((c, k) => t >= c.s - 0.05 && t < (chunks[k + 1]?.s ?? c.e + 0.6) - 0.05 && t < c.e + 0.6);
  if (i < 0) return;
  const c = chunks[i];
  const y = 1475;
  ctx.save();
  ctx.font = `900 66px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18;
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 960 / total);
  let x = W / 2 - total / 2;
  const s = (0.9 + 0.1 * easeOut(clamp((t - c.s) / 0.12))) * fit;
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  parts.forEach((p, k) => {
    const key = KEYS.has(norm(p).replace(/[¿?]/g, ""));
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = 15; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = key ? YEL : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[k] + sp;
  });
  ctx.restore();
};

// ======================= ESCENAS (mundo en celdas) =======================
const world = (t: number, frame: number, bi: number) => {
  // ---- 1. gancho: cartucho que entra en la recreativa ----
  if (t < T.video - 0.08) {
    const k = clamp((t + 0.35) / (T.mods + 0.25));
    const cy = lerp(20, GROUND - 84 - 10, easeInOut(k));
    const on = t > T.mods + 0.2 ? 1 : 0;
    cartridge(82, cy, TEAL, "MOD", on ? 0 : 0.6);
    cabinet(90, t, on);
    if (on) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, rr = 10 + (t - T.mods - 0.2) * 70; R(90 + Math.cos(a) * rr, GROUND - 90 + Math.sin(a) * rr * 0.6, 2, 2, i % 2 ? YEL : TEAL); }
  }
  // ---- 2. como un videojuego: mando + HUD ----
  else if (t < T.enchufas - 0.08) {
    const dy = drop(t, T.video, 50);
    const x = 40, y = 150 + dy;
    blk(x, y, 100, 40, "#d9dbe8");
    R(x + 12, y + 16, 18, 6, OUT); R(x + 18, y + 10, 6, 18, OUT);
    disc(x + 78, y + 14, 5, Math.sin(t * 9) > 0 ? RED : "#7a1a22"); disc(x + 88, y + 26, 5, Math.sin(t * 9 + 1.5) > 0 ? GRN : "#1a5a32");
    R(x + 42, y + 26, 7, 3, "#777"); R(x + 52, y + 26, 7, 3, "#777");
    cartridge(82, y - 26 + drop(t, T.video + 0.25, 30), PINK, "MOD");
    // HUD
    for (let i = 0; i < 3; i++) { R(12 + i * 9, 96, 7, 6, RED); R(13 + i * 9, 95, 2, 1, RED); R(16 + i * 9, 95, 2, 1, RED); }
    L("P1", 12, 108, 24, YEL, 1, { align: "left" });
    L("SCORE 2026", 168, 99, 24, "#fff", 1, { align: "right" });
  }
  // ---- 3. una pieza que cambia cómo funciona ----
  else if (t < T.salieron - 0.08) {
    const changed = t > T.cambia;
    blk(70, 120, 76, 96, changed ? "#1d5f6e" : "#4a4f66");
    R(74, 124, 68, 50, "#0d1020");
    gear(92, 148, 8, t * (changed ? 6 : 1), changed ? TEAL : "#8a8fa8");
    gear(118, 156, 11, -t * (changed ? 5 : 0.8), changed ? YEL : "#6f748c");
    for (let i = 0; i < 5; i++) R(78 + i * 13, 182, 9, 4, changed ? (i % 2 ? GRN : TEAL) : "#333a52");
    // hueco y pieza
    R(68, 186, 4, 16, OUT);
    const k = easeOut(clamp((t - T.enchufas - 0.2) / 0.6));
    const px = Math.round(lerp(10, 52, k));
    blk(px, 184, 18, 20, YEL);
    R(px + 18, 190, 4, 8, YEL);
    if (changed) { const f = 1 - clamp((t - T.cambia) / 0.4); g.globalAlpha = f; R(70, 120, 76, 96, "#ffffff"); g.globalAlpha = 1; }
  }
  // ---- 4. 1 de octubre ----
  else if (t < T.casi - 0.08) {
    big(2, 90, 140, 90, 140, () => {
      calendar(75, 120 + drop(t, T.salieron, 35), "OCT", "1");
      L("2026", 90, 160 + drop(t, T.salieron + 0.2, 20), 30, YEL);
    });
    for (let i = 0; i < 6; i++) { const a = t * 2 + i; R(60 + ((i * 23) % 60), 196 - ((t * 20 + i * 9) % 40), 2, 2, i % 2 ? YEL : PINK); void a; }
  }
  // ---- 5. casi nadie los usa ----
  else if (t < T.tres - 0.1) {
    const cols = ["#e85d75", "#5b8def", "#f0a04b", "#6ccf8e", "#b07cf0", "#4fc3d0", "#e0d050"];
    big(2, 90, GROUND, 78, GROUND, () => {
      for (let i = 0; i < 5; i++) {
        const x = 68 + i * 11, show = t > T.casi + i * 0.06;
        if (!show) continue;
        const lucky = i === 2;
        dev(x, GROUND + drop(t, T.casi + i * 0.06, 15, 0.3), cols[i], i % 2 ? "#3b2a1a" : "#1a1a2a", t, i, !lucky && t > T.casi + 0.5);
        if (lucky) { cartridge(x - 8, GROUND - 44, TEAL, "MOD", 1); }
      }
    });
  }
  // ---- 6. tres mods ----
  else if (t < T.uno - 0.08) {
    const cs = [TEAL, PINK, YEL];
    big(2, 90, 198, 104, GROUND - 4, () => {
      for (let i = 0; i < 3; i++) {
        const t0 = T.tres + i * 0.22;
        if (t < t0) continue;
        const x = 64 + i * 19;
        blk(x - 1, 190, 18, 6, "#a26a2a", 1);
        cartridge(x, 170 + drop(t, t0, 40), cs[i], String(i + 1), t > T.tres + 0.9 ? 0.7 : 0);
      }
    });
  }
  // ---- 7. mod 1: el desvío ----
  else if (t < T.dos - 0.08) {
    // carretera que se bifurca
    R(104, 92, 12, 70, "#3b3550");
    for (let y = 95; y < 160; y += 8) R(109, y, 2, 4, "#d8d0ff");
    for (let i = 0; i < 40; i++) { R(104 - i * 1.1, 160 + i * 0.9, 12, 3, "#3b3550"); R(104 + i * 0.9, 160 + i * 0.9, 12, 3, "#3b3550"); }
    // señal del desvío
    R(126, 140, 2, 22, "#888"); blk(118, 130, 26, 12, GRN); L("MOD 1", 131, 136, 24, "#fff");
    robo(66, GROUND, false, "#6ccf8e", t);
    robo(150, GROUND, true, "#e0855a", t);
    L("$", 66, GROUND - 23, 30, GRN);
    L("$$$", 150, GROUND - 42, 30, YEL);
    // cajas por la carretera
    if (t > T.facil - 0.3) {
      for (let i = 0; i < 4; i++) {
        const p = (t - T.facil + 0.3 - i * 0.55) / 1.4;
        if (p < 0 || p > 1) continue;
        const easy = i !== 2;
        const yy = lerp(94, 190, p);
        const xx = yy < 160 ? 110 : easy ? 110 - (yy - 160) * 1.25 : 110 + (yy - 160) * 1.25;
        crate(xx, yy, easy ? 7 : 11, easy ? "#c8894a" : "#8a5a2a");
        if (p < 0.6) L(easy ? "FÁCIL" : "DIFÍCIL", xx, yy - (easy ? 11 : 15), 28, easy ? GRN : YEL);
      }
    }
    // límite que dura más
    if (t > T.limite - 0.15) {
      const f = lerp(0.3, 1, easeOut(clamp((t - T.limite) / 0.9)));
      battery(10, 98, 56, f, f > 0.9 ? GRN : YEL);
      L("TU LÍMITE", 38, 116, 28, "#fff");
    }
  }
  // ---- 8. mod 2: panel en directo ----
  else if (t < T.tresB - 0.1) {
    const dy = drop(t, T.dos, 60);
    win(48, 104 + dy, 126, 100, "#2b3358");
    L("Claude Code", 66, 107 + dy, 20, "#aab3d6", 1, { align: "left", stroke: false });
    // código que corre
    const r = rng(5);
    for (let i = 0; i < 11; i++) {
      const w = 10 + Math.floor(r() * 34);
      const show = (t - T.dos) * 7 > i;
      if (show) R(52, 114 + dy + i * 7, w, 2, [TEAL, PINK, YEL, "#9aa6e8"][i % 4]);
    }
    // panel lateral
    if (t > T.panel - 0.1) {
      const px = 104;
      R(px, 110 + dy, 66, 90, "#1a2040"); R(px, 110 + dy, 1, 90, TEAL);
      L("AGENTES", px + 33, 116 + dy, 24, TEAL, 1, { stroke: false });
      const names = ["1", "2", "3"];
      names.forEach((n, i) => {
        const y = 128 + dy + i * 22;
        const st = (t - T.panel) * (0.5 + i * 0.25);
        disc(px + 6, y + 2, 2, [GRN, YEL, BLUE][i]);
        L(`AGENTE ${n}`, px + 12, y + 2.5, 22, "#fff", 1, { align: "left", stroke: false });
        R(px + 6, y + 8, 56, 4, "#0b0d14");
        const f = i === 1 ? Math.min(1, st) : (st % 1);
        R(px + 6, y + 8, 56 * f, 4, [GRN, YEL, BLUE][i]);
        if (i === 1 && st >= 1) check(px + 54, y + 1);
      });
    }
    if (t > T.sin1 - 0.1) {
      blk(4, 92, 42, 16, "#f7f3e8");
      L("¿QUÉ HACES?", 25, 100.5, 20, OUT, 1, { stroke: false });
      if (t > T.sin1 + 0.15) xMark(25, 100, 9);
    }
  }
  // ---- 9. mod 3: tu propio tema ----
  else if (t < T.saber - 0.08) {
    const themes = [
      { bar: "#2b3358", body: "#10142a", acc: CL },
      { bar: "#b0306a", body: "#2a0d24", acc: PINK },
      { bar: "#1f7a5a", body: "#0b2a20", acc: GRN },
      { bar: "#d09a20", body: "#2a2008", acc: YEL },
      { bar: "#2a6ad0", body: "#081a3a", acc: BLUE },
    ];
    const ti = t < T.tresB + 0.6 ? 0 : 1 + (Math.floor((t - T.tresB - 0.6) / 0.55) % 4);
    const th = themes[ti];
    const dy = drop(t, T.tresB, 60);
    win(8, 122 + dy, 124, 96, th.bar, th.body);
    R(10, 130 + dy, 26, 86, shade(th.body, 0.15));
    for (let i = 0; i < 5; i++) R(13, 136 + dy + i * 10, 20, 4, i === 0 ? th.acc : shade(th.body, 0.35));
    blk(46, 140 + dy, 60, 12, shade(th.body, 0.25), 0);
    blk(70, 160 + dy, 56, 12, th.acc, 0);
    blk(46, 180 + dy, 50, 12, shade(th.body, 0.25), 0);
    const im = IMGS.claude;
    if (im) g.drawImage(im, 112, 124 + dy, 4, 4);
    if (t > T.desde - 0.1) calendar(96, 90 + drop(t, T.desde, 50), "NOV", "13");
    if (t > T.cambias - 0.1) {
      const cs = [CL, PINK, GRN, YEL, BLUE];
      cs.forEach((c, i) => { if (t > T.cambias + i * 0.1) blk(40 + i * 14, 206 + dy, 10, 8, c, 0); });
    }
  }
  // ---- 10. ¿hay que programar? NO ----
  else if (t < T.describes - 0.08) {
    blk(14, 170, 110, 34, "#c9ccd8");
    for (let r0 = 0; r0 < 3; r0++) for (let c = 0; c < 10; c++) R(18 + c * 10.4, 174 + r0 * 9, 8, 6, (t * 6 + c + r0 * 3) % 7 < 1 ? YEL : "#f2f3f8");
    if (t < T.no) L("?", 70, 140 + drop(t, T.saber, 40) , 140, YEL);
    else {
      const sh = drop(t, T.no, 30, 0.25);
      blk(30, 112 + sh, 80, 40, RED);
      L("NO", 70, 133 + sh, 120, "#fff");
    }
  }
  // ---- 11. se lo describes y te lo construye ----
  else if (t < T.pero - 0.1) {
    const msg = "Hazme un mod con un panel";
    const n = Math.max(0, Math.floor((t - T.describes - 0.1) * 26));
    blk(10, 92, 118, 20, "#f7f3e8");
    R(118, 112, 6, 4, "#f7f3e8");
    L(msg.slice(0, n) + (Math.sin(t * 12) > 0 ? "_" : ""), 14, 102.5, 32, OUT, 1, { align: "left", stroke: false, font: SANS });
    // taller: yunque, martillo, chispas (a doble tamaño)
    big(2, 71, GROUND, 70, GROUND, () => {
    blk(36, 196, 56, 10, "#555b70"); R(48, 206, 32, 22, "#3a3f50");
    if (t > T.construye - 0.15) {
      const k = clamp((t - T.construye + 0.15) / 0.3);
      cartridge(56, 178 - Math.round((1 - k) * 0), TEAL, "MOD", t > T.construye + 0.3 ? 1 : 0);
      if (t > T.construye + 0.35) L("¡LISTO!", 64, 170, 16, GRN);
    }
    const hk = Math.abs(Math.sin(t * 9));
    R(94 - hk * 6, 180 + hk * 8, 4, 16, "#8a5a2a");
    blk(86 - hk * 6, 172 + hk * 8, 20, 9, "#9aa0b8", 0);
    if (hk > 0.9) for (let i = 0; i < 8; i++) R(64 + Math.cos(i) * (8 + i * 2), 190 - Math.abs(Math.sin(i * 3)) * 14, 2, 2, i % 2 ? YEL : "#ffffff");
    });
  }
  // ---- 12. pero ojo ----
  else if (t < T.mod - 0.08) {
    const fl = Math.sin(t * 14) > 0;
    warnTri(110, 210 + drop(t, T.pero, 60), 70);
    if (fl) { g.globalAlpha = 0.18; R(0, 0, GW, GROUND, RED); g.globalAlpha = 1; }
  }
  // ---- 13. corre con tus permisos y sin sandbox ----
  else if (t < T.ve - 0.08) {
    big(2, 91, 104, 110, 92, () => {
      cartridge(83, 104 + drop(t, T.mod, 25), RED, "MOD", 0.7);
      if (t > T.mod + 0.4) { blk(63, 128, 56, 10, "#1a1020", 1); L("PERMISOS: TODOS", 91, 133.3, 18, RED, 1, { stroke: false }); }
    });
    if (t > T.sandbox - 0.1) {
      const dy = drop(t, T.sandbox, 40);
      blk(70, 176 + dy, 70, 20, "#8a5a2a");
      R(72, 178 + dy, 66, 8, "#e8c872");
      for (let i = 0; i < 12; i++) R(74 + i * 5, 179 + dy + (i % 2), 2, 1, "#c9a24a");
      blk(124, 166 + dy, 8, 10, BLUE, 0);
      L("SANDBOX", 105, 207 + dy, 28, "#fff");
      if (t > T.sandbox + 0.2) xMark(105, 182 + dy, 16);
    }
  }
  // ---- 14. ve tus archivos y tus claves ----
  else if (t < T.instala - 0.08) {
    big(2, 100, 108, 110, 104, () => eye(100, 108 + drop(t, T.ve, 20), t));
    big(2, 96, 150, 116, 146, () => {
      [0, 1, 2].forEach((i) => {
        const t0 = T.ve + 0.15 + i * 0.25;
        if (t < t0) return;
        if (i < 2) fileIcon(64 + i * 18, 150 + drop(t, t0, 20));
        else keyIcon(108, 160 + drop(t, t0, 20));
      });
      if (t > T.ve + 0.5) L("ARCHIVOS", 73, 176, 15, "#fff");
      if (t > T.ve + 0.7) L("CLAVES", 116, 176, 15, YEL);
    });
  }
  // ---- 15. instala solo los que hayas leído ----
  else if (t < T.mandaselo - 0.1) {
    win(48, 104, 120, 100, "#2b3358");
    const r = rng(11);
    for (let i = 0; i < 12; i++) R(54, 114 + i * 7, 10 + Math.floor(r() * 60), 2, [TEAL, PINK, YEL, "#9aa6e8"][i % 4]);
    const k = (t - T.instala) * 1.2;
    const mx = 80 + Math.sin(k * 2.5) * 30, my = 130 + ((k * 30) % 60);
    disc(mx, my, 12, "#ffffff", 9);
    g.globalAlpha = 0.25; disc(mx, my, 9, BLUE); g.globalAlpha = 1;
    R(mx + 8, my + 8, 3, 3, "#ffffff"); R(mx + 10, my + 10, 3, 3, "#ffffff"); R(mx + 12, my + 12, 4, 4, "#8a5a2a"); R(mx + 15, my + 15, 4, 4, "#8a5a2a");
    if (t > T.leido) { blk(122, 174, 34, 26, "#123a24"); check(140, 186); }
  }
  // ---- 16. mándaselo a quien se queda sin límite el miércoles ----
  else if (t < T.sigueme - 0.1) {
    const days = ["L", "M", "X", "J", "V", "S", "D"];
    days.forEach((d, i) => {
      const x = 6 + i * 19, hot = i === 2 && t > T.miercoles - 0.2;
      blk(x, 116 + drop(t, T.mandaselo + i * 0.05, 30), 17, 22, hot ? RED : "#2b3358");
      L(d, x + 8.5, 127.5 + drop(t, T.mandaselo + i * 0.05, 30), 38, "#fff", 1, { stroke: false });
    });
    if (t > T.mandaselo + 0.6) {
      const blink = Math.sin(t * 10) > 0;
      big(2, 44, 150, 50, 158, () => { battery(30, 146, 28, 0.04, RED); if (blink) L("0%", 62, 151, 20, RED, 1, { align: "left" }); });
    }
    const pk = clamp((t - T.mandaselo - 0.2) / 1.6);
    if (pk > 0 && pk < 1) big(2, 60, 200, 20 + pk * 100, 212 - Math.sin(pk * Math.PI) * 30, () => plane(60, 200));
  }
  void frame; void bi;
};

// teléfono final con la mascota de avatar
const followPhone = (t: number) => {
  const x = 56, y = 92 + drop(t, T.sigueme - 0.1, 90, 0.45);
  blk(x, y, 68, 124, "#111522");
  R(x + 26, y + 2, 16, 3, "#000");
  R(x + 4, y + 7, 60, 112, "#1b2033");
  disc(x + 16, y + 20, 9, "#cfeef0");
  pixMascotAvatar(x + 16, y + 20, t);
  L("noticiasde.ia", x + 29, y + 16, 26, "#fff", 1, { align: "left", stroke: false, font: SANS });
  L("Noticias de IA", x + 29, y + 23, 18, "#aab3d6", 1, { align: "left", stroke: false, font: SANS });
  const followed = t > T.nia + 0.35;
  const by = t > T.nia + 0.3 && t < T.nia + 0.45 ? 1 : 0;
  blk(x + 10, y + 36 + by, 48, 12, followed ? "#2b3358" : "#3A76F0", 0);
  L(followed ? "Siguiendo" : "Seguir", x + 34, y + 42.5 + by, 30, "#fff", 1, { stroke: false, font: SANS });
  const cs = [TEAL, PINK, YEL, GRN, BLUE, CL];
  for (let i = 0; i < 6; i++) R(x + 7 + (i % 3) * 19, y + 56 + Math.floor(i / 3) * 30, 16, 26, cs[i]);
  // cursor
  if (t > T.nia - 0.4 && t < T.nia + 1.2) {
    const k = easeInOut(clamp((t - T.nia + 0.4) / 0.5));
    const cx = lerp(150, x + 40, k), cy = lerp(250, y + 44, k);
    for (let i = 0; i < 8; i++) R(cx, cy + i, i + 1, 1, "#ffffff");
    R(cx + 2, cy + 8, 2, 4, "#ffffff");
  }
};
const pixMascotAvatar = (cx: number, cy: number, t: number) => {
  const mc = getMas();
  const m = mc.getContext("2d")!;
  m.clearRect(0, 0, mc.width, mc.height);
  mascot(m, { x: 55, y: 84, s: 0.11, t, talk: 0, dir: 1, ...GEST.idle(t), capa: false, aura: 0 });
  const id = m.getImageData(0, 0, mc.width, mc.height);
  const d = id.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  m.putImageData(id, 0, 0);
  // recorte: la cara ocupa la parte superior del dibujo
  g.save(); g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.clip();
  g.drawImage(mc, 0, 0, 110, 90, Math.round(cx - 55 * 0.55), Math.round(cy - 50 * 0.55), 110 * 0.55, 90 * 0.55);
  g.restore();
};

// ======================= DRAW =======================
const draw = (ctx: Ctx, t: number, frame: number) => {
  LBL = [];
  const low = getLow();
  g = low.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  const bi = BLOCKS.filter((b) => t >= b).length - 1;
  drawBg(t, bi, frame);
  if (t < T.sigueme - 0.1) world(t, frame, bi);
  else followPhone(t);

  // mascota pixel (entra con el gancho ya en pantalla)
  const m0 = 1.3;
  if (t > m0) {
    const sides = [158, 24, 158, 24, 158];
    const xEnd = t >= T.sigueme - 0.1 ? 156 : sides[bi];
    const prev = bi === 0 ? 210 : sides[bi - 1];
    const sw = easeInOut(clamp((t - Math.max(m0, BLOCKS[bi])) / 0.5));
    let xNow = lerp(prev, sides[bi], sw);
    if (t >= T.sigueme - 0.1) xNow = lerp(sides[4], xEnd, easeInOut(clamp((t - T.sigueme + 0.1) / 0.4)));
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let gs = GEST.explain(t);
    if (t >= T.sigueme) gs = GEST.wave(t);
    else if (t > T.pero && t < T.mod) gs = GEST.shrug(t);
    else if ((t > T.no && t < T.describes) || (t > T.construye && t < T.pero) || (t > T.mods + 0.2 && t < T.video)) gs = GEST.cheer(t);
    else if ([T.uno, T.dos, T.tresB, T.sandbox, T.leido].some((x) => t >= x && t < x + 0.9)) gs = GEST.point(t);
    const dir: 1 | -1 = xNow < 90 ? 1 : -1;
    pixMascot(xNow, GROUND + 4, t, active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, gs);
  }

  // transición pixel: celdas que se apagan tras cada corte
  const lastCut = Math.max(-9, ...CUTS.filter((c) => c <= t));
  const tk = (t - lastCut) / 0.22;
  if (tk >= 0 && tk < 1) {
    const r = rng(Math.floor(lastCut * 100));
    g.fillStyle = OUT;
    for (let y = 0; y < GH; y += 10) for (let x = 0; x < GW; x += 10) if (r() > tk) g.fillRect(x, y, 10, 10);
  }

  // ---- escalado a pantalla con cámara que respira y sacudidas ----
  const hits = [T.mods + 0.2, T.no, T.pero, T.sandbox + 0.2, T.miercoles];
  let sx = 0, sy = 0;
  for (const h of hits) { const k = clamp((t - h) / 0.35); if (k > 0 && k < 1) { sx += Math.sin(t * 90) * 14 * (1 - k); sy += Math.cos(t * 77) * 10 * (1 - k); } }
  const z = 1.02 + 0.015 * Math.sin(t * 0.8);
  ctx.save();
  ctx.fillStyle = OUT; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2 + Math.round(sx / PX) * PX, H / 2 + Math.round(sy / PX) * PX);
  ctx.scale(z, z);
  ctx.translate(-W / 2, -H / 2);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(low, 0, 0, GW, GH, 0, 0, W, H);
  // etiquetas en resolución completa
  for (const l of LBL) {
    if (l.a <= 0) continue;
    ctx.save(); ctx.globalAlpha = l.a;
    ctx.font = `${l.font === SANS ? 800 : 700} ${l.size}px ${l.font}`; ctx.textAlign = l.align; ctx.textBaseline = "middle";
    if (l.stroke) { ctx.lineJoin = "miter"; ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(5, l.size * 0.22); ctx.strokeText(l.s, l.x, l.y); }
    ctx.fillStyle = l.col; ctx.fillText(l.s, l.x, l.y);
    ctx.restore();
  }
  // títulos por escena
  const TT: [number, string, string, string?][] = [
    [0, "CLAUDE CODE", "YA TIENE MODS", TEAL],
    [T.video - 0.08, "COMO EN", "MINECRAFT", PINK],
    [T.enchufas - 0.08, "UNA PIEZA", "CAMBIA TODO", YEL],
    [T.salieron - 0.08, "SALIERON EL", "1 DE OCTUBRE", YEL],
    [T.casi - 0.08, "Y CASI NADIE", "LOS USA", RED],
    [T.tres - 0.1, "TRES MODS", "QUE TE CAMBIAN", TEAL],
    [T.uno - 0.08, "MOD 1", "EL DESVÍO", GRN],
    [T.dos - 0.08, "MOD 2", "PANEL EN DIRECTO", BLUE],
    [T.tresB - 0.1, "MOD 3", "TU PROPIO TEMA", PINK],
    [T.saber - 0.08, "¿HAY QUE", "PROGRAMAR?", YEL],
    [T.describes - 0.08, "SE LO PIDES", "A CLAUDE", CL],
    [T.pero - 0.1, "PERO", "OJO", RED],
    [T.mod - 0.08, "CORRE CON", "TUS PERMISOS", RED],
    [T.ve - 0.08, "VE TUS", "ARCHIVOS", RED],
    [T.instala - 0.08, "INSTALA SOLO", "LO QUE LEAS", GRN],
    [T.mandaselo - 0.1, "MÁNDASELO A", "QUIEN LO NECESITE", YEL],
    [T.sigueme - 0.1, "SÍGUEME EN", "NOTICIASDE.IA", TEAL],
  ];
  let cur = TT[0];
  for (const x of TT) if (t >= x[0]) cur = x;
  title(ctx, cur[1], cur[2], t, cur[0] === 0 ? -1 : cur[0], cur[3]);
  ctx.restore();

  // marca
  ctx.save(); ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690); ctx.restore();
  // scanlines + viñeta suaves (look de pantalla retro)
  ctx.fillStyle = "rgba(0,0,0,0.07)";
  for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  captions(ctx, t);
};

const loadImgs = () =>
  Promise.all(
    (Object.keys(IMG_FILES) as ImgKey[]).map(
      (k) => new Promise<void>((res) => {
        const im = new Image();
        im.onload = () => { IMGS[k] = im; res(); };
        im.onerror = () => { console.warn("no carga", k); res(); };
        im.src = staticFile(IMG_FILES[k]);
      }),
    ),
  );

export const ModsReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), loadImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    draw(ctx, frame / fps, frame);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: OUT }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/mods.wav")} /> : null}
    </AbsoluteFill>
  );
};
