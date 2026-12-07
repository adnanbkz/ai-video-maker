// Reel "Un Mac con 16 GB humilla a un PC con 32" (memoria unificada + contra: RAM soldada), 2026-11-23.
// Formato copiado de @speedy_devv (DfzVd7dMpGl): subtítulo arriba con palabra clave enmarcada, escena en medio
// (placa base como ciudad isométrica, mensajeros por la carretera, chip con la RAM pegada, mesa compartida) y la
// mascota abajo explicando. Canvas 2D.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import WORDS from "./mac16_words.json";
import ENVJ from "./mac16.env.json";

type Word = { w: string; s: number; e: number };
const RAW = WORDS as Word[];
const words: Word[] = (() => {
  const i = RAW.findIndex((w, k) => k > RAW.length - 6 && w.w.toLowerCase() === "noticias");
  return i < 0 ? RAW : [...RAW.slice(0, i), { w: "noticiasde.ia", s: RAW[i].s, e: RAW[RAW.length - 1].e }];
})();
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 2.2;

const SANS = "Inter";
const MONO = "JetBrains Mono";
const TEAL = "#14D3D6";
const PURP = "#a46bff";
const GREEN = "#7ee04a";
const GOLD = "#f0c24a";
const RED = "#ff4d5e";
const INK = "#0a0d18";

const T = () => ({
  como: A("como"), mira: A("mira"), normal: A("normal"), imagina: A("imagina"), empresa: A("empresa"),
  proc1: A("procesador"), cerebro: A("cerebro"), edificio: A("edificio"), graf1: A("grafica"), ojos: A("ojos"),
  archivo1: A("archivo"), ram2: A("ram", 2), central: A("central"), distinto: A("distinto"),
  para: A("para"), documento1: A("documento"), fotocopias: A("fotocopias"), mensajeros1: A("mensajeros"),
  carretera: A("carretera"), estrecha: A("estrecha"), lento: A("lento"), energia: A("energia"),
  pero1: A("pero"), apple: A("apple"), roto: A("roto"), todo: A("todo"), soc: A("soc"), system: A("system"),
  proc2: A("procesador", 2), graf2: A("grafica", 2), solo: A("solo"), ram3: A("ram", 3), soldada1: A("soldada"),
  milimetros: A("milimetros"), gana: A("gana"), ahora: A("ahora"), mesa: A("mesa"), proc3: A("procesador", 3),
  deja: A("deja"), graf3: A("grafica", 3), lee: A("lee"), instante: A("instante"), cero1: A("cero"), cero2: A("cero", 2),
  por: A("por", 2), edicion: A("edicion"), modelos: A("modelos"), menos: A("menos"), pero2: A("pero", 2),
  trampa: A("trampa"), esa: A("esa"), soldada2: A("soldada", 2), no: A("no"), abrir: A("abrir"), ampliarla: A("ampliarla"),
  gigas: A("gigas"), siempre: A("siempre"), mac3: A("mac", 3), leo: A("leo"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;

const pop = (t: number, t0: number, d = 0.4) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.16 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.3) => clamp((t - t0) / d);
const out = (t: number, b: number, d = 0.25) => 1 - clamp((t - (b - d)) / d);
const win = (t: number, a: number, b: number) => (t < a - 0.05 || t > b + 0.05 ? 0 : Math.min(fade(t, a - 0.05, 0.3), out(t, b + 0.05)));

// ---------- imágenes ----------
const IMG_FILES = { m1: "mac16/m1.jpg", apple: "mac16/apple.svg", intel: "mac16/intel.svg", nvidia: "mac16/nvidia.svg", masc: "mascota/mascota_transparente.png" };
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};
const img = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, h: number, a = 1) => {
  const im = IMGS[k];
  if (!im || a <= 0 || w <= 0) return;
  const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
  const r = Math.min(w / iw, h / ih);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.drawImage(im, cx - (iw * r) / 2, cy - (ih * r) / 2, iw * r, ih * r);
  ctx.restore();
};
// logo SVG monocromo tintado
const tintCache: Record<string, HTMLCanvasElement> = {};
const logo = (ctx: Ctx, k: ImgKey, cx: number, cy: number, size: number, col: string, a = 1) => {
  const im = IMGS[k];
  if (!im || size <= 0 || a <= 0) return;
  const key = k + col;
  if (!tintCache[key]) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    g.drawImage(im, 0, 0, 256, 256); g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, 256, 256);
    tintCache[key] = c;
  }
  ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(tintCache[key], cx - size / 2, cy - size / 2, size, size); ctx.restore();
};

// ---------- texto ----------
const txt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = SANS, weight = 800) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore();
};
const tag = (ctx: Ctx, l1: string, l2: string, x: number, y: number, a: number, col = "#cfd6ee") => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y - 14); ctx.lineTo(x - 4, y + (l2 ? 50 : 16)); ctx.stroke();
  txt(ctx, l1, x + 10, y, 32, "#fff", 1, "left", MONO, 700);
  if (l2) txt(ctx, l2, x + 10, y + 36, 26, col, 1, "left", MONO, 500);
  ctx.restore();
};
const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
const stamp = (ctx: Ctx, s: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.12, size = 70) => {
  const p = clamp((t - t0) / 0.22);
  if (p <= 0) return;
  const k = lerp(2.2, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 1.6);
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(s).width + 50;
  ctx.fillStyle = "rgba(10,13,24,0.7)"; ctx.fillRect(-w / 2, -size * 0.75, w, size * 1.5);
  ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.strokeRect(-w / 2, -size * 0.75, w, size * 1.5);
  ctx.fillStyle = col; ctx.fillText(s, 0, 4);
  ctx.restore();
};

// ---------- portátiles ----------
const laptop = (ctx: Ctx, cx: number, cy: number, s: number, o: { mac: boolean; pct?: number; col?: string; screen?: (c: Ctx, w: number, h: number) => void }) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const sw = 380, sh = 240;
  // pantalla
  ctx.fillStyle = o.mac ? "#c9ced8" : "#2a2e38"; rr(ctx, -sw / 2 - 12, -sh - 12, sw + 24, sh + 18, 18); ctx.fill();
  ctx.fillStyle = "#06080f"; rr(ctx, -sw / 2, -sh, sw, sh, 8); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(-sw / 2, -sh, sw, sh); ctx.clip(); ctx.translate(-sw / 2, -sh);
  if (o.screen) o.screen(ctx, sw, sh);
  else if (o.pct !== undefined) {
    const g = ctx.createLinearGradient(0, 0, 0, sh); g.addColorStop(0, "#151a2c"); g.addColorStop(1, "#0b0e19");
    ctx.fillStyle = g; ctx.fillRect(0, 0, sw, sh);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(22, 26 + i * 18, 120 - i * 18, 8); }
    txt(ctx, `${Math.round(o.pct)}%`, sw / 2, sh / 2 + 6, 92, o.col ?? "#fff", 1, "center", SANS, 900);
    ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.fillRect(40, sh - 40, sw - 80, 12);
    ctx.fillStyle = o.col ?? "#fff"; ctx.fillRect(40, sh - 40, ((sw - 80) * o.pct) / 100, 12);
  }
  ctx.restore();
  // base
  ctx.fillStyle = o.mac ? "#dfe3ea" : "#343946";
  ctx.beginPath(); ctx.moveTo(-sw / 2 - 40, 6); ctx.lineTo(sw / 2 + 40, 6); ctx.lineTo(sw / 2 + 20, 30); ctx.lineTo(-sw / 2 - 20, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.mac ? "#aeb4c0" : "#1d2029"; ctx.fillRect(-50, 6, 100, 7);
  ctx.restore();
};

// ---------- isométrico ----------
type V = { x: number; y: number };
const ISO = (ox: number, oy: number, k: number) => (x: number, y: number, z = 0): V => ({ x: ox + (x - y) * 0.866 * k, y: oy + (x + y) * 0.5 * k - z * k });
const poly = (ctx: Ctx, pts: V[], fill: string, stroke?: string) => {
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
};
const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
};
// edificio: base (x,y) tamaño (w,d) altura h, con ventanas
const building = (ctx: Ctx, P: ReturnType<typeof ISO>, x: number, y: number, w: number, d: number, h: number, col: string, t: number, lit = 0.6) => {
  if (h <= 0.01) return;
  const a = P(x, y + d, 0), b = P(x + w, y + d, 0), c = P(x + w, y, 0);
  const at = P(x, y + d, h), bt = P(x + w, y + d, h), ct = P(x + w, y, h), dt = P(x, y, h);
  poly(ctx, [a, b, bt, at], shade(col, 0.55));
  poly(ctx, [b, c, ct, bt], shade(col, 0.8));
  poly(ctx, [dt, ct, bt, at], shade(col, 1.15), "rgba(255,255,255,0.25)");
  // ventanas en las dos caras
  const r = rng(Math.floor(x * 13 + y * 7));
  const rows = Math.max(1, Math.floor(h / 0.35)), colsF = Math.max(1, Math.floor(w / 0.3)), colsR = Math.max(1, Math.floor(d / 0.3));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < colsF; j++) {
      const on = r() < lit + 0.15 * Math.sin(t * 2 + i + j);
      const p = P(x + (j + 0.25) * (w / colsF), y + d, (i + 0.3) * (h / rows));
      ctx.fillStyle = on ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.35)";
      ctx.fillRect(p.x, p.y - 4, Math.max(3, (w / colsF) * 0.35 * 18), 6);
    }
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < colsR; j++) {
      const on = r() < lit;
      const p = P(x + w, y + d - (j + 0.75) * (d / colsR), (i + 0.3) * (h / rows));
      ctx.fillStyle = on ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.3)";
      ctx.fillRect(p.x, p.y - 4, Math.max(3, (d / colsR) * 0.35 * 18), 6);
    }
};
const board = (ctx: Ctx, P: ReturnType<typeof ISO>, n: number, a: number, t: number) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  poly(ctx, [P(0, 0, -0.25), P(n, 0, -0.25), P(n, n, -0.25), P(0, n, -0.25)], "#0a1540");
  poly(ctx, [P(0, 0), P(n, 0), P(n, n), P(0, n)], "#1b3a9a", "rgba(120,170,255,0.5)");
  // pistas
  const r = rng(5);
  ctx.strokeStyle = "rgba(140,190,255,0.28)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x0 = r() * n, y0 = r() * n, l = 0.5 + r() * 2;
    const p0 = P(x0, y0), p1 = P(Math.min(n, x0 + l), y0), p2 = P(Math.min(n, x0 + l), Math.min(n, y0 + l * 0.6));
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
  // componentes pequeños
  for (let i = 0; i < 30; i++) {
    const x0 = r() * (n - 0.3), y0 = r() * (n - 0.3);
    const tw = Math.sin(t * 3 + i) > 0.6;
    poly(ctx, [P(x0, y0, 0.02), P(x0 + 0.18, y0, 0.02), P(x0 + 0.18, y0 + 0.12, 0.02), P(x0, y0 + 0.12, 0.02)], tw ? "#c9d6ff" : "#2c4cb0");
  }
  ctx.restore();
};
const van = (ctx: Ctx, p: V, s: number, col = "#f2f2f2") => {
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(0, 10, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; rr(ctx, -22, -22, 34, 26, 5); ctx.fill(); rr(ctx, 10, -14, 14, 18, 4); ctx.fill();
  ctx.fillStyle = "#5ec8ff"; ctx.fillRect(14, -11, 7, 7);
  ctx.fillStyle = "#11131a"; ctx.beginPath(); ctx.arc(-12, 6, 5, 0, 7); ctx.arc(14, 6, 5, 0, 7); ctx.fill();
  ctx.restore();
};
const doc = (ctx: Ctx, x: number, y: number, s: number, rot = 0, col = "#f6f1e3", lines = "#9aa3b8") => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(-42, -52, 90, 112);
  ctx.fillStyle = col; ctx.fillRect(-48, -60, 90, 112);
  ctx.fillStyle = lines; for (let i = 0; i < 7; i++) ctx.fillRect(-38, -46 + i * 13, i % 3 === 2 ? 44 : 68, 5);
  ctx.restore();
};

// ---------- chip SoC dibujado ----------
const socChip = (ctx: Ctx, cx: number, cy: number, s: number, t: number, o: { cpu: number; gpu: number; ram: number; glow: number }) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  // sustrato
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#1f5a33"; rr(ctx, -300, -300, 600, 600, 20); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(170,255,190,0.35)"; ctx.lineWidth = 3; rr(ctx, -300, -300, 600, 600, 20); ctx.stroke();
  for (let i = 0; i < 14; i++) { ctx.fillStyle = "#c9a74a"; ctx.fillRect(-280 + i * 40, 270, 18, 14); ctx.fillRect(-280 + i * 40, -284, 18, 14); }
  // RAM arriba (dos módulos dorados)
  if (o.ram > 0) {
    ctx.save(); ctx.globalAlpha *= o.ram;
    [-140, 140].forEach((x) => {
      ctx.fillStyle = "#1a1d26"; rr(ctx, x - 120, -270, 240, 150, 10); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 4; rr(ctx, x - 120, -270, 240, 150, 10); ctx.stroke();
      txt(ctx, "LPDDR5X", x, -200, 26, GOLD, 1, "center", MONO, 700);
    });
    ctx.restore();
  }
  // die
  ctx.fillStyle = "#0c0f18"; rr(ctx, -230, -90, 460, 360, 14); ctx.fill();
  const cpuG = ctx.createLinearGradient(-220, 0, 0, 0); cpuG.addColorStop(0, "#5b2fb0"); cpuG.addColorStop(1, "#8a55ef");
  ctx.globalAlpha = 0.35 + 0.65 * o.cpu; ctx.fillStyle = cpuG; rr(ctx, -215, -60, 210, 315, 8); ctx.fill();
  const gpuG = ctx.createLinearGradient(5, 0, 215, 0); gpuG.addColorStop(0, "#3f9a2a"); gpuG.addColorStop(1, "#7ee04a");
  ctx.globalAlpha = 0.35 + 0.65 * o.gpu; ctx.fillStyle = gpuG; rr(ctx, 5, -60, 210, 315, 8); ctx.fill();
  ctx.globalAlpha = 1;
  // núcleos
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) ctx.fillRect(-200 + j * 95, -40 + i * 58, 80, 46);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) ctx.fillRect(20 + j * 48, -40 + i * 48, 38, 38);
  logo(ctx, "apple", -150, -76, 0, "#fff");
  txt(ctx, "CPU", -110, 236, 26, "#fff", 0.4 + 0.6 * o.cpu, "center", MONO, 700);
  txt(ctx, "GPU", 110, 236, 26, "#fff", 0.4 + 0.6 * o.gpu, "center", MONO, 700);
  if (o.glow > 0) { ctx.strokeStyle = `rgba(20,211,214,${o.glow})`; ctx.lineWidth = 8; rr(ctx, -238, -98, 476, 376, 18); ctx.stroke(); }
  ctx.restore();
};

// ---------- monitores de la mesa ----------
const monitor = (ctx: Ctx, x: number, y: number, s: number, col: string, label: string, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#11141f"; rr(ctx, -95, -80, 190, 140, 12); ctx.fill();
  const g = ctx.createLinearGradient(0, -70, 0, 50); g.addColorStop(0, shade(col, 1.1)); g.addColorStop(1, shade(col, 0.6));
  ctx.fillStyle = g; rr(ctx, -84, -69, 168, 118, 6); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) ctx.fillRect(-72 + j * 30, -58 + i * 26, 22, 18 * (0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i + j))));
  ctx.fillStyle = "#2a2f3d"; ctx.fillRect(-10, 60, 20, 30); ctx.fillRect(-45, 88, 90, 10);
  txt(ctx, label, 0, 125, 30, "#fff", 1, "center", MONO, 700);
  ctx.restore();
};

// ---------- fondo ----------
const BG: [number, string, string][] = [];
const background = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const red = Math.min(win(t, tt.pero2, tt.mac3 - 0.1), 1);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, red > 0 ? `rgb(${20 + 28 * red},${16 - 4 * red},${34 - 10 * red})` : "#0f1428");
  g.addColorStop(1, "#070912");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // brillos desenfocados que derivan
  const blobs: [number, number, number, string][] = [
    [300 + Math.sin(t * 0.4) * 120, 760 + Math.cos(t * 0.3) * 80, 520, red > 0.5 ? "255,60,80" : "120,90,255"],
    [820 + Math.cos(t * 0.35) * 100, 1050 + Math.sin(t * 0.5) * 90, 480, red > 0.5 ? "255,120,60" : "20,211,214"],
    [540, 1650, 520, "20,211,214"],
  ];
  blobs.forEach(([x, y, r, c], i) => {
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${c},${i === 2 ? 0.1 : 0.16})`); gr.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  });
  // rejilla de puntos muy suave
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let y = 0; y < H; y += 48) for (let x = ((y / 48) % 2) * 24; x < W; x += 48) ctx.fillRect(x, y + ((t * 12) % 48), 2, 2);
  void frame;
};

// ---------- subtítulos (formato de la referencia: 2-3 palabras arriba, clave enmarcada) ----------
const KEYS = new Set(["mac", "16", "gb", "ram", "humilla", "32", "pc", "procesador", "cerebro", "grafica", "ojos", "fotocopias", "mensajeros", "estrecha", "lento", "energia", "apple", "todo", "soc", "chip", "soldada", "milimetros", "mesa", "instante", "cero", "video", "ia", "trampa", "ampliarla", "siempre", "comentarios", "sigueme", "documento", "archivo", "central", "copias"]);
type Chunk = { ws: Word[]; s: number; e: number };
const chunks: Chunk[] = (() => {
  const res: Chunk[] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.,?!]$/.test(w.w) || cur.length >= 3 || (words[i + 1] && words[i + 1].s - w.e > 0.25);
    if (end) { res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; }
  });
  if (cur.length) res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e });
  return res;
})();
const captions = (ctx: Ctx, t: number) => {
  const i = chunks.findIndex((c, k) => t >= c.s - 0.04 && t < (chunks[k + 1]?.s ?? c.e + 0.6) - 0.04);
  if (i < 0) return;
  const c = chunks[i];
  const y = 330;
  ctx.save();
  ctx.font = `800 62px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:;]$/, ""));
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 20;
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 960 / total);
  const s = (0.92 + 0.08 * easeOut(clamp((t - c.s) / 0.12))) * fit;
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  let x = W / 2 - total / 2;
  parts.forEach((p, k) => {
    const wd = c.ws[k];
    const said = t >= wd.s - 0.03;
    const key = KEYS.has(norm(p));
    if (key && said) {
      const bp = easeOut(clamp((t - wd.s) / 0.15));
      ctx.save(); ctx.globalAlpha = bp;
      ctx.fillStyle = "rgba(20,211,214,0.12)"; ctx.fillRect(x - 10, y - 40, ws[k] + 20, 80);
      ctx.strokeStyle = TEAL; ctx.lineWidth = 3; ctx.strokeRect(x - 10, y - 40, ws[k] + 20, 80);
      ctx.fillStyle = "#fff"; [[x - 10, y - 40], [x + ws[k] + 10, y + 40]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 6, 0, 7); ctx.fill(); });
      ctx.restore();
    }
    ctx.textAlign = "left";
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 12;
    ctx.fillStyle = said ? "#ffffff" : "rgba(255,255,255,0.45)";
    ctx.fillText(p, x, y);
    ctx.shadowBlur = 0;
    x += ws[k] + sp;
  });
  ctx.restore();
};

// ---------- escenas ----------
let lastCut = -9;
const draw = (ctx: Ctx, t: number, tt: TT, frame: number, env: number[]) => {
  background(ctx, t, tt, frame);
  const cuts = [0, tt.como, tt.imagina, tt.para, tt.pero1, tt.soc, tt.ram3, tt.gana, tt.por, tt.pero2, tt.esa, tt.no, tt.gigas, tt.mac3, tt.sigueme];
  lastCut = Math.max(...cuts.filter((c) => c <= t));
  // sacudida en golpes
  const hits = [A("humilla"), tt.roto, tt.cero1, tt.cero2, tt.trampa, tt.soldada2, tt.siempre];
  let sx = 0, sy = 0;
  hits.forEach((h) => { const p = t - h; if (p > 0 && p < 0.35) { const k = (1 - p / 0.35) * 14; sx += Math.sin(p * 90) * k; sy += Math.cos(p * 70) * k; } });
  ctx.save(); ctx.translate(sx, sy);
  const breathe = 1.1 + Math.sin(t * 0.9) * 0.008;
  ctx.translate(540, 860); ctx.scale(breathe, breathe); ctx.translate(-540, -860);

  // ===== 1. Gancho: carrera Mac vs PC =====
  {
    const a = win(t, 0, tt.como);
    if (a > 0) {
      const hum = A("humilla");
      const pm = 100 * easeOut(clamp(t / (hum + 0.25)));
      const pp = 44 * easeOut(clamp(t / (hum + 0.6)));
      const s1 = pop(t, 0, 0.3) * a, s2 = pop(t, A("pc") - 0.6, 0.3) * a;
      laptop(ctx, 290, 900, s1 * 1.05, { mac: true, pct: pm, col: pm >= 99.5 ? GREEN : "#fff" });
      laptop(ctx, 800, 900, s2 * 1.05, { mac: false, pct: pp, col: RED });
      logo(ctx, "apple", 290, 560, 110 * pop(t, 0.1), "#e9ecf2", a);
      logo(ctx, "intel", 800, 560, 130 * pop(t, A("pc") - 0.4), "#5ec8ff", a);
      txt(ctx, "16 GB", 290, 1040, 74, "#fff", pop(t, A("16")) * a, "center", SANS, 900);
      txt(ctx, "32 GB", 800, 1040, 74, "#fff", pop(t, A("32")) * a, "center", SANS, 900);
      if (t > hum) stamp(ctx, "HUMILLADO", 800, 740, t, hum + 0.2, RED, -0.14, 54);
    }
  }

  // ===== 2. ¿Cómo? El PC por dentro =====
  {
    const a = win(t, tt.como, tt.imagina);
    if (a > 0) {
      const open = easeInOut(clamp((t - tt.mira) / 0.6));
      const z = lerp(1, 1.35, easeInOut(clamp((t - tt.normal) / 0.8)));
      ctx.save(); ctx.translate(540, 860); ctx.scale(z, z); ctx.translate(-540, -860);
      // portátil desde abajo: tapa que se levanta y deja ver la placa
      const s = pop(t, tt.como - 0.1) * a;
      ctx.save(); ctx.translate(540, 860); ctx.scale(s, s);
      ctx.fillStyle = "#2b2f3a"; rr(ctx, -380, -250, 760, 500, 34); ctx.fill();
      // placa
      ctx.fillStyle = "#1b3a9a"; rr(ctx, -340, -210, 680, 420, 16); ctx.fill();
      ctx.fillStyle = "#3b2f6a"; rr(ctx, -120, -120, 150, 150, 8); ctx.fill(); txt(ctx, "CPU", -45, -45, 30, "#fff", 1, "center", MONO, 700);
      ctx.fillStyle = "#2f6a2b"; rr(ctx, 80, -150, 190, 150, 8); ctx.fill(); txt(ctx, "GPU", 175, -75, 30, "#fff", 1, "center", MONO, 700);
      ctx.fillStyle = "#6a5a2b"; rr(ctx, -300, 70, 300, 50, 6); ctx.fill(); rr(ctx, -300, 135, 300, 50, 6); ctx.fill();
      txt(ctx, "RAM", -150, 128, 28, "#fff", 1, "center", MONO, 700);
      ctx.beginPath(); ctx.arc(-260, -130, 60, 0, 7); ctx.arc(250, 130, 60, 0, 7); ctx.fillStyle = "#11131a"; ctx.fill();
      // tapa encima que se va
      ctx.save(); ctx.translate(0, -open * 700); ctx.globalAlpha *= 1 - open * 0.9;
      ctx.fillStyle = "#3a3f4c"; rr(ctx, -380, -250, 760, 500, 34); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 9; i++) ctx.fillRect(-300 + i * 70, -200, 30, 120);
      txt(ctx, "GAMING PC", 0, 60, 50, "rgba(255,255,255,0.5)", 1, "center", SANS, 900);
      ctx.restore();
      ctx.restore();
      ctx.restore();
      if (t > tt.normal) tag(ctx, "PC NORMAL", "piezas separadas", 100, 1195, fade(t, tt.normal) * a);
    }
  }

  // ===== 3-4. Ciudad: la empresa enorme + mensajeros =====
  {
    const a = win(t, tt.imagina, tt.pero1 + 0.5);
    if (a > 0) {
      // cámara: se acerca a cada edificio cuando se nombra
      const foci: [number, number, number, number][] = [
        [tt.imagina, 3, 3, 1], [tt.proc1, 1.6, 1.4, 1.35], [tt.graf1, 4.3, 1.5, 1.35], [tt.ram2, 2.6, 3.6, 1.1], [tt.para, 3, 3, 1.05],
      ];
      let fx = 3, fy = 3, fz = 1;
      foci.forEach(([t0, x, y, z], i) => {
        if (t >= t0 - 0.2) { const p = easeInOut(clamp((t - t0 + 0.2) / 0.6)); const prev = foci[Math.max(0, i - 1)]; fx = lerp(i ? prev[1] : x, x, p); fy = lerp(i ? prev[2] : y, y, p); fz = lerp(i ? prev[3] : z, z, p); }
      });
      // derrumbe/fusión al final
      const merge = easeInOut(clamp((t - tt.roto) / 0.7));
      const k = 95 * fz;
      const P0 = ISO(540, 900, k);
      const c = P0(fx, fy);
      const P = ISO(540 + (540 - c.x), 900 + (900 - c.y), k);
      const s = pop(t, tt.imagina - 0.1, 0.5);
      ctx.save(); ctx.globalAlpha *= a * (1 - merge * 0.85);
      ctx.translate(540, 860); ctx.scale(s, s); ctx.translate(-540, -860);
      board(ctx, P, 6, 1, t);
      const mv = (x: number, y: number) => [lerp(x, 2.6, merge), lerp(y, 2.6, merge)];
      // carretera estrecha (PCIe) de la RAM a la GPU y al CPU
      const road = clamp((t - tt.mensajeros1 + 0.4) / 0.5);
      if (road > 0) {
        ctx.save(); ctx.globalAlpha *= road;
        const pts = [P(2.8, 4.2, 0.01), P(2.8, 2.6, 0.01), P(4.6, 2.6, 0.01)];
        ctx.strokeStyle = "#0c1020"; ctx.lineWidth = 30; ctx.lineJoin = "round";
        ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        ctx.strokeStyle = t > tt.carretera ? "#ffb347" : "rgba(255,255,255,0.6)"; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
        ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      }
      // edificios (orden de pintado: fondo -> frente)
      const hP = 2.6 * easeOut(clamp((t - tt.proc1 + 0.1) / 0.6));
      const hG = 1.6 * easeOut(clamp((t - tt.graf1 + 0.1) / 0.6));
      const hV = 0.8 * easeOut(clamp((t - tt.archivo1 + 0.1) / 0.5));
      const hR = 0.9 * easeOut(clamp((t - tt.ram2 + 0.1) / 0.6));
      const mP = mv(1, 0.8), mG = mv(4, 1), mV = mv(4.9, 1.9), mR = mv(1.9, 4.3);
      building(ctx, P, mP[0], mP[1], 1.2, 1.2, hP * (1 - merge * 0.6), PURP, t);
      building(ctx, P, mG[0], mG[1], 1.3, 1.1, hG * (1 - merge * 0.6), "#59b83a", t, 0.5);
      building(ctx, P, mV[0], mV[1], 0.6, 0.5, hV * (1 - merge * 0.6), "#3d8a2a", t, 0.4);
      building(ctx, P, mR[0], mR[1], 2.0, 0.9, hR * (1 - merge * 0.6), "#c99a2e", t, 0.5);
      // vans por la carretera
      if (t > tt.mensajeros1 - 0.2 && t < tt.pero1 + 0.3) {
        for (let i = 0; i < 5; i++) {
          const u = ((t - tt.mensajeros1) * 0.22 + i / 5) % 1;
          const seg = u < 0.47 ? P(2.8, lerp(4.2, 2.6, u / 0.47), 0.05) : P(lerp(2.8, 4.6, (u - 0.47) / 0.53), 2.6, 0.05);
          van(ctx, seg, 0.9 * pop(t, tt.mensajeros1 - 0.2 + i * 0.08) * fz, i % 2 ? "#ffffff" : "#ffd57a");
        }
      }
      ctx.restore();
      // etiquetas (fuera del zoom)
      const L = (bx: number, by: number, bz: number) => P(bx, by, bz);
      if (t > tt.proc1 && t < tt.graf1) tag(ctx, "PROCESADOR", "el cerebro", 100, 1195, fade(t, tt.proc1) * a * out(t, tt.graf1), PURP);
      if (t > tt.graf1 && t < tt.ram2) tag(ctx, "GRÁFICA", t > tt.archivo1 ? "+ su propia VRAM" : "los ojos", 100, 1195, fade(t, tt.graf1) * a * out(t, tt.ram2), GREEN);
      if (t > tt.ram2 && t < tt.para) tag(ctx, "RAM · 32 GB", "el archivo central", 100, 1195, fade(t, tt.ram2) * a * out(t, tt.para), GOLD);
      void L;
      // fotocopias
      if (t > tt.fotocopias - 0.2 && t < tt.pero1) {
        const b = win(t, tt.fotocopias - 0.2, tt.pero1);
        doc(ctx, 170, 620, pop(t, tt.documento1 - 0.2) * b, -0.08);
        for (let i = 0; i < 3; i++) doc(ctx, 200 + i * 30, 640 + i * 24, pop(t, tt.fotocopias + i * 0.15) * b, -0.08 + i * 0.07, "#e9e4d4");
        txt(ctx, "COPIA", 250, 780, 30, "#ffd57a", fade(t, tt.fotocopias + 0.4) * b, "center", MONO, 700);
      }
      if (t > tt.carretera) tag(ctx, "PCIe", "la carretera estrecha", 600, 1190, fade(t, tt.carretera) * win(t, tt.carretera, tt.pero1), "#ffb347");
      // lento + energía
      if (t > tt.lento - 0.1 && t < tt.pero1 + 0.1) {
        const b = win(t, tt.lento - 0.1, tt.pero1);
        const s1 = pop(t, tt.lento - 0.1) * b;
        ctx.save(); ctx.translate(860, 620); ctx.scale(s1, s1);
        ctx.fillStyle = "#e9ecf2"; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.fillStyle = "#11131a"; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fill();
        ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(t * 2) * 44, -Math.cos(t * 2) * 44); ctx.stroke();
        ctx.fillStyle = "#e9ecf2"; ctx.fillRect(-12, -92, 24, 18);
        ctx.restore();
        const s2 = pop(t, tt.energia - 0.1) * b;
        ctx.save(); ctx.translate(860, 800); ctx.scale(s2, s2);
        ctx.strokeStyle = "#e9ecf2"; ctx.lineWidth = 6; rr(ctx, -60, -30, 110, 60, 8); ctx.stroke(); ctx.fillStyle = "#e9ecf2"; ctx.fillRect(52, -12, 10, 24);
        const lvl = 1 - clamp((t - tt.energia) / 1.2) * 0.8;
        ctx.fillStyle = lvl < 0.4 ? RED : GOLD; ctx.fillRect(-52, -22, 94 * lvl, 44);
        ctx.restore();
      }
    }
  }

  // ===== Apple lo rompe todo =====
  {
    const a = win(t, tt.pero1 + 0.2, tt.soc);
    if (a > 0) {
      const p = easeOut(clamp((t - tt.roto) / 0.5));
      // ondas de choque
      for (let i = 0; i < 3; i++) {
        const q = clamp((t - tt.roto - i * 0.12) / 0.8);
        if (q > 0 && q < 1) { ctx.strokeStyle = `rgba(20,211,214,${(1 - q) * 0.7})`; ctx.lineWidth = 10 * (1 - q); ctx.beginPath(); ctx.arc(540, 860, 80 + q * 520, 0, 7); ctx.stroke(); }
      }
      logo(ctx, "apple", 540, 840, 300 * pop(t, tt.apple - 0.1) * a, "#f2f4f8", a);
      if (t > tt.roto) txt(ctx, "TODO JUNTO", 540, 1110, 64, TEAL, p * a, "center", "Montserrat", 900);
    }
  }

  // ===== 3. SoC =====
  {
    const a = win(t, tt.soc - 0.1, tt.ram3);
    if (a > 0) {
      const s = pop(t, tt.soc - 0.15, 0.45) * a * 0.92;
      socChip(ctx, 540, 820, s, t, { cpu: fade(t, tt.proc2), gpu: fade(t, tt.graf2), ram: 0, glow: fade(t, tt.solo) * (0.6 + 0.4 * Math.sin(t * 6)) });
      txt(ctx, "SoC", 540, 1170, 70, "#fff", pop(t, tt.soc) * a, "center", "Montserrat", 900);
      txt(ctx, "System on a Chip", 540, 1235, 34, TEAL, fade(t, tt.system) * a, "center", MONO, 700);
      if (t > tt.solo) tag(ctx, "1 SOLO CHIP", "CPU + GPU juntos", 100, 480, fade(t, tt.solo) * a, TEAL);
    }
  }

  // ===== RAM soldada a milímetros (foto real del M1) =====
  {
    const a = win(t, tt.ram3 - 0.1, tt.gana);
    if (a > 0) {
      const s = pop(t, tt.ram3 - 0.15, 0.45) * a;
      const z = lerp(1, 1.25, easeInOut(clamp((t - tt.milimetros) / 0.8)));
      ctx.save(); ctx.translate(540, 840); ctx.scale(s * z, s * z);
      ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 50;
      img(ctx, "m1", 0, 0, 560, 668);
      ctx.shadowBlur = 0;
      // marco dorado en la RAM
      const g = fade(t, tt.ram3 + 0.1);
      ctx.strokeStyle = `rgba(240,194,74,${g})`; ctx.lineWidth = 6;
      rr(ctx, 105, -318, 168, 316, 10); ctx.stroke(); rr(ctx, 105, 8, 168, 316, 10); ctx.stroke();
      // regla de milímetros
      if (t > tt.milimetros - 0.1) {
        const q = easeOut(clamp((t - tt.milimetros + 0.1) / 0.4));
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(95, -150); ctx.lineTo(95 - 0, -150); ctx.moveTo(84, -170); ctx.lineTo(84, -130); ctx.moveTo(108, -170); ctx.lineTo(108, -130); ctx.stroke();
        ctx.save(); ctx.globalAlpha *= q; txt(ctx, "~2 mm", 96, -210, 34, "#fff", 1, "center", MONO, 700); ctx.restore();
      }
      ctx.restore();
      tag(ctx, "Apple M1", "chip + RAM, mismo paquete", 100, 1195, fade(t, tt.ram3) * a, GOLD);
      if (t > tt.soldada1) stamp(ctx, "SOLDADA", 300, 560, t, tt.soldada1, GOLD, -0.1, 50);
    }
  }

  // ===== 4. La mesa compartida =====
  {
    const a = win(t, tt.gana - 0.1, tt.por);
    if (a > 0) {
      const s = pop(t, tt.ahora - 0.2, 0.5) * a;
      // mesa
      ctx.save(); ctx.translate(540, 860); ctx.scale(s, s);
      const gl = ctx.createRadialGradient(0, 0, 40, 0, 0, 330);
      gl.addColorStop(0, "rgba(240,194,74,0.35)"); gl.addColorStop(1, "rgba(240,194,74,0)");
      ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(0, 0, 420, 230, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#4a3a18"; ctx.beginPath(); ctx.ellipse(0, 26, 300, 120, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#2a2414"; ctx.beginPath(); ctx.ellipse(0, 0, 300, 120, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = "rgba(240,194,74,0.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 250, 96, 0, 0, 7); ctx.stroke();
      ctx.restore();
      txt(ctx, "MEMORIA UNIFICADA · 16 GB", 540, 650, 30, GOLD, fade(t, tt.mesa) * a, "center", MONO, 700);
      monitor(ctx, 220, 1060, 1.3 * pop(t, tt.proc3 - 0.2) * a, PURP, "CPU", t);
      monitor(ctx, 860, 1060, 1.3 * pop(t, tt.graf3 - 0.2) * a, "#59b83a", "GPU", t);
      // documento: del CPU a la mesa
      if (t > tt.deja - 0.2) {
        const m = easeInOut(clamp((t - tt.deja + 0.2) / 0.5));
        doc(ctx, lerp(260, 520, m), lerp(1000, 840, m), 0.9 * a, lerp(-0.3, 0, m));
      }
      // la GPU lo lee: rayo verde
      if (t > tt.lee - 0.1) {
        const q = fade(t, tt.lee - 0.1, 0.25) * a;
        ctx.save(); ctx.globalAlpha *= q * (0.6 + 0.4 * Math.sin(t * 20));
        ctx.strokeStyle = GREEN; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(810, 1000); ctx.lineTo(560, 850); ctx.stroke();
        ctx.restore();
      }
      if (t > tt.cero1) {
        // copia fantasma tachada
        ctx.save(); ctx.globalAlpha *= 0.5 * a; ctx.setLineDash([10, 8]); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(640, 780, 90, 112); ctx.restore();
        stamp(ctx, "0 COPIAS", 540, 545, t, tt.cero1, GREEN, -0.06, 46);
      }
      if (t > tt.cero2) {
        van(ctx, { x: 540, y: 1170 }, 2.2 * pop(t, tt.cero2) * a);
        ctx.save(); ctx.globalAlpha *= a * fade(t, tt.cero2 + 0.1); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(470, 1100); ctx.lineTo(610, 1230); ctx.moveTo(610, 1100); ctx.lineTo(470, 1230); ctx.stroke(); ctx.restore();
      }
    }
  }

  // ===== 5. Por eso: vídeo e IA con menos RAM =====
  {
    const a = win(t, tt.por - 0.1, tt.pero2);
    if (a > 0) {
      const s = pop(t, tt.por - 0.15, 0.45) * a;
      const mode = t > tt.modelos - 0.1 ? 1 : 0;
      laptop(ctx, 540, 1060, s * 1.55, {
        mac: true,
        screen: (c, w, h) => {
          c.fillStyle = "#14161f"; c.fillRect(0, 0, w, h);
          if (!mode) {
            // timeline de edición
            const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#2b4c7e"); g.addColorStop(1, "#7a3f8f");
            c.fillStyle = g; c.fillRect(20, 16, w - 40, 110);
            ["#5ec8ff", "#a46bff", "#7ee04a", "#f0c24a"].forEach((col, i) => { for (let j = 0; j < 6; j++) { c.fillStyle = col; c.fillRect(20 + j * 58 + (i % 2) * 20, 140 + i * 22, 46, 16); } });
            const ph = 20 + (((t - tt.por) * 120) % (w - 40)); c.fillStyle = RED; c.fillRect(ph, 136, 3, 100);
          } else {
            // modelo de IA local
            c.fillStyle = "#1c2030"; c.fillRect(16, 16, w - 32, h - 32);
            const n = Math.floor(clamp((t - tt.modelos) / 1.5) * 9);
            for (let i = 0; i < n; i++) { c.fillStyle = i % 3 === 0 ? TEAL : "rgba(255,255,255,0.5)"; c.fillRect(32, 34 + i * 20, 60 + ((i * 37) % 220), 9); }
            c.fillStyle = "#fff"; c.font = `700 18px ${MONO}`; c.fillText("modelo local · 14B", 32, h - 30);
          }
        },
      });
      txt(ctx, mode ? "IA EN LOCAL" : "EDICIÓN DE VÍDEO", 540, 520, 54, mode ? TEAL : "#fff", pop(t, mode ? tt.modelos - 0.1 : tt.edicion - 0.1) * a, "center", "Montserrat", 900);
      if (t > tt.menos - 0.1) {
        const q = pop(t, tt.menos - 0.1) * a;
        txt(ctx, "16 GB", 300, 1200, 56, GREEN, q, "center", SANS, 900);
        txt(ctx, "<", 540, 1200, 56, "#fff", q, "center", SANS, 900);
        txt(ctx, "32 GB", 780, 1200, 56, "rgba(255,255,255,0.55)", q, "center", SANS, 900);
      }
    }
  }

  // ===== Contra: la trampa =====
  {
    const a = win(t, tt.pero2 - 0.1, tt.esa);
    if (a > 0) {
      const s = pop(t, tt.trampa - 0.2, 0.4) * a;
      ctx.save(); ctx.translate(540, 840); ctx.scale(s, s);
      ctx.fillStyle = "#ffcc00"; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(220, 170); ctx.lineTo(-220, 170); ctx.closePath(); ctx.fill(); ctx.stroke();
      txt(ctx, "!", 0, 40, 220, INK, 1, "center", "Montserrat", 900);
      ctx.restore();
      if (t < tt.trampa - 0.1) txt(ctx, "PERO OJO", 540, 840, 90, "#fff", pop(t, tt.pero2) * a, "center", "Montserrat", 900);
    }
  }
  {
    const a = win(t, tt.esa - 0.1, tt.no);
    if (a > 0) {
      const s = pop(t, tt.esa - 0.15, 0.4) * a;
      ctx.save(); ctx.translate(540, 800); ctx.scale(s * 1.0, s * 1.0);
      img(ctx, "m1", 0, 0, 560, 668);
      const g = 0.5 + 0.5 * Math.sin(t * 9);
      ctx.fillStyle = `rgba(255,77,94,${0.25 * g})`; rr(ctx, 105, -318, 168, 316, 10); ctx.fill(); rr(ctx, 105, 8, 168, 316, 10); ctx.fill();
      ctx.strokeStyle = RED; ctx.lineWidth = 6; rr(ctx, 105, -318, 168, 316, 10); ctx.stroke(); rr(ctx, 105, 8, 168, 316, 10); ctx.stroke();
      ctx.restore();
      if (t > tt.soldada2) stamp(ctx, "SOLDADA", 540, 1210, t, tt.soldada2, RED, -0.06, 60);
    }
  }
  {
    const a = win(t, tt.no - 0.1, tt.gigas);
    if (a > 0) {
      // Mac por debajo con tornillos, destornillador que no entra, RAM extra rebotando
      const s = pop(t, tt.no - 0.15, 0.4) * a;
      ctx.save(); ctx.translate(540, 820); ctx.scale(s, s);
      ctx.fillStyle = "#c9ced8"; rr(ctx, -380, -240, 760, 480, 40); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 4; rr(ctx, -360, -220, 720, 440, 32); ctx.stroke();
      [[-330, -190], [330, -190], [-330, 190], [330, 190], [0, -205], [0, 205]].forEach(([x, y]) => { ctx.fillStyle = "#8d94a3"; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); });
      ctx.fillStyle = "#555c6a"; ctx.beginPath(); ctx.ellipse(0, 0, 90, 90, 0, 0, 7); ctx.fill();
      logo(ctx, "apple", 0, -6, 120, "#aeb4c0");
      ctx.restore();
      // destornillador
      const sd = easeInOut(clamp((t - tt.abrir + 0.1) / 0.5));
      const wig = t > tt.abrir + 0.4 ? Math.sin(t * 40) * 6 : 0;
      ctx.save(); ctx.translate(lerp(980, 220, sd) + wig, lerp(600, 640, sd)); ctx.rotate(-0.6); ctx.globalAlpha *= a * fade(t, tt.abrir - 0.1);
      ctx.fillStyle = "#e8333d"; rr(ctx, 30, -22, 170, 44, 18); ctx.fill(); ctx.fillStyle = "#c7ccd6"; ctx.fillRect(-90, -7, 125, 14);
      ctx.restore();
      if (t > tt.abrir + 0.45) {
        const q = pop(t, tt.abrir + 0.45) * a;
        ctx.save(); ctx.translate(540, 820); ctx.scale(q, q);
        ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-38, -38); ctx.lineTo(38, 38); ctx.moveTo(38, -38); ctx.lineTo(-38, 38); ctx.stroke();
        ctx.restore();
      }
      if (t > tt.ampliarla - 0.2) {
        // módulo de RAM "+16 GB" que rebota
        const q = clamp((t - tt.ampliarla + 0.2) / 0.9);
        const x = lerp(1000, 760, Math.min(1, q * 2)) + (q > 0.5 ? (q - 0.5) * 500 : 0);
        const y = 1190 - Math.sin(Math.min(1, q * 2) * Math.PI) * 60 - (q > 0.5 ? Math.sin((q - 0.5) * 2 * Math.PI) * 120 : 0);
        ctx.save(); ctx.translate(x, y); ctx.rotate(q > 0.5 ? (q - 0.5) * 3 : 0); ctx.globalAlpha *= a;
        ctx.fillStyle = "#2f6a2b"; rr(ctx, -150, -40, 300, 80, 6); ctx.fill();
        for (let i = 0; i < 6; i++) { ctx.fillStyle = "#14161f"; ctx.fillRect(-135 + i * 46, -28, 36, 44); }
        ctx.fillStyle = GOLD; for (let i = 0; i < 24; i++) ctx.fillRect(-144 + i * 12, 30, 7, 10);
        ctx.restore();
        txt(ctx, "+16 GB", x, y - 80, 44, "#fff", a * fade(t, tt.ampliarla - 0.2), "center", SANS, 900);
      }
    }
  }
  {
    const a = win(t, tt.gigas - 0.1, tt.mac3);
    if (a > 0) {
      const s = pop(t, tt.gigas - 0.15, 0.4) * a;
      txt(ctx, "16 GB", 540, 760, 220 * s, "#fff", a, "center", "Montserrat", 900);
      // candado
      const q = pop(t, tt.siempre - 0.3) * a;
      ctx.save(); ctx.translate(540, 1020); ctx.scale(q, q);
      ctx.strokeStyle = "#e9ecf2"; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, -40, 60, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = GOLD; rr(ctx, -95, -40, 190, 140, 18); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 20, 18, 0, 7); ctx.fill(); ctx.fillRect(-7, 20, 14, 40);
      ctx.restore();
      if (t > tt.siempre) stamp(ctx, "PARA SIEMPRE", 540, 600, t, tt.siempre, RED, -0.1, 58);
      tag(ctx, "Elige bien al comprar", "no hay vuelta atrás", 100, 1195, fade(t, tt.gigas + 0.3) * a, RED);
    }
  }

  // ===== CTA: ¿Mac o PC? =====
  {
    const a = win(t, tt.mac3 - 0.1, tt.sigueme);
    if (a > 0) {
      laptop(ctx, 270, 930, 0.85 * pop(t, tt.mac3 - 0.1) * a, { mac: true, pct: 16, col: "#fff", screen: (c, w, h) => { c.fillStyle = "#1a1f33"; c.fillRect(0, 0, w, h); logo(c, "apple", w / 2, h / 2, 120, "#fff"); } });
      laptop(ctx, 810, 930, 0.85 * pop(t, A("pc", 3) - 0.1) * a, { mac: false, screen: (c, w, h) => { c.fillStyle = "#101826"; c.fillRect(0, 0, w, h); logo(c, "intel", w / 2, h / 2, 140, "#5ec8ff"); } });
      txt(ctx, "VS", 540, 820, 80, TEAL, pop(t, A("pc", 3)) * a, "center", "Montserrat", 900);
      // bocadillo de comentario
      const q = pop(t, tt.leo - 0.2) * a;
      ctx.save(); ctx.translate(540, 1160); ctx.scale(q, q);
      ctx.fillStyle = "#fff"; rr(ctx, -260, -60, 520, 110, 30); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-40, 48); ctx.lineTo(-70, 92); ctx.lineTo(10, 48); ctx.fill();
      txt(ctx, "¿Mac o PC? 👉 comentarios".replace("👉 ", ""), 0, -4, 38, INK, 1, "center", SANS, 800);
      ctx.restore();
    }
  }

  // ===== Sígueme: móvil con el perfil =====
  {
    const a = fade(t, tt.sigueme - 0.1, 0.3);
    if (a > 0) {
      const s = pop(t, tt.sigueme - 0.15, 0.5);
      ctx.save(); ctx.translate(540, 860); ctx.scale(s, s); ctx.translate(-540, -860);
      ctx.fillStyle = "#22262F"; rr(ctx, 260, 470, 560, 820, 70); ctx.fill();
      ctx.fillStyle = "#0D0F14"; rr(ctx, 276, 486, 528, 788, 58); ctx.fill();
      // avatar
      ctx.save(); ctx.beginPath(); ctx.arc(390, 640, 78, 0, 7); ctx.closePath();
      const ag = ctx.createRadialGradient(370, 610, 10, 390, 640, 80); ag.addColorStop(0, "#FFF4D8"); ag.addColorStop(1, "#FFD9B8");
      ctx.fillStyle = ag; ctx.fill(); ctx.clip(); img(ctx, "masc", 390, 660, 165, 165); ctx.restore();
      ctx.strokeStyle = TEAL; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(390, 640, 86, 0, 7); ctx.stroke();
      txt(ctx, "Reels", 560, 620, 30, "#fff", 1, "center", SANS, 900); txt(ctx, "IA", 560, 656, 24, "#9aa3b8", 1, "center", SANS, 700);
      txt(ctx, "Noticias", 700, 620, 30, "#fff", 1, "center", SANS, 900); txt(ctx, "a diario", 700, 656, 24, "#9aa3b8", 1, "center", SANS, 700);
      txt(ctx, "noticiasde.ia", 312, 780, 40, "#fff", 1, "left", SANS, 900);
      txt(ctx, "Noticias de IA y tecnología,", 312, 830, 26, "#9aa3b8", 1, "left", SANS, 700);
      txt(ctx, "explicadas en un minuto.", 312, 866, 26, "#9aa3b8", 1, "left", SANS, 700);
      const tap = A("noticiasdeia") + 0.2;
      const following = t >= tap;
      ctx.fillStyle = following ? "rgba(255,255,255,0.14)" : "#0095F6"; rr(ctx, 312, 920, 456, 88, 20); ctx.fill();
      txt(ctx, following ? "Siguiendo" : "Seguir", 540, 964, 36, "#fff", 1, "center", SANS, 800);
      // dedo que pulsa
      const fp = easeInOut(clamp((t - tap + 0.5) / 0.5));
      ctx.save(); ctx.globalAlpha *= clamp((t - tap + 0.5) / 0.2) * (1 - clamp((t - tap - 0.5) / 0.3));
      ctx.fillStyle = "#ffe0c2"; ctx.beginPath(); ctx.ellipse(lerp(700, 560, fp), lerp(1160, 985, fp), 34, 46, -0.3, 0, 7); ctx.fill(); ctx.restore();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = "#1c2030"; ctx.fillRect(312 + (i % 3) * 156, 1040 + Math.floor(i / 3) * 110, 148, 102); }
      ctx.restore();
    }
  }

  ctx.restore(); // sacudida

  // ===== mascota abajo, en el centro (como el presentador de la referencia) =====
  {
    const inP = easeOut(clamp((t - 0.5) / 0.45));
    const k = Math.round(env.length * (t / (END + 0.0001)));
    const amp = env[Math.max(0, Math.min(env.length - 1, Math.floor(t * 30)))] ?? 0;
    void k;
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (t >= tt.mac3) g = GEST.shrug(t);
    else if (t > tt.pero2 && t < tt.gigas) g = GEST.point(t);
    else if (t > tt.como - 0.1 && t < tt.mira) g = GEST.shrug(t);
    else if (t > tt.gana - 0.1 && t < tt.ahora) g = GEST.shrug(t);
    else if ([A("humilla"), tt.roto, tt.cero1, tt.cero2].some((x) => t >= x && t < x + 0.9)) g = GEST.cheer(t);
    else if ([tt.proc1, tt.graf1, tt.ram2, tt.soc, tt.milimetros, tt.lee].some((x) => t >= x && t < x + 0.9)) g = GEST.point(t);
    const x = 540 + Math.sin(t * 0.7) * 14 + (1 - inP) * 620;
    mascot(ctx, { x, y: 1712, s: 0.4, t, talk: active ? 0.25 + amp * 1.1 : 0, dir: 1, aura: 0.3, ...g, viento: 0.8 });
  }

  // marca
  txt(ctx, "noticiasde.ia", 540, 1770, 24, "rgba(255,255,255,0.7)", 1, "center", SANS, 800);

  // destello en cortes
  const fl = 1 - clamp((t - lastCut) / 0.22);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.18 * fl})`; ctx.fillRect(0, 0, W, H); }
  // viñeta + grano
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadMacImgs = () =>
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
export { IMGS as MAC_IMGS, img as macImg, logo as macLogo, socChip, laptop, rr as macRR, stamp as macStamp };

export const Mac16Reel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  const env: number[] = (Array.isArray(ENVJ) ? ENVJ : ((ENVJ as any).env ?? (ENVJ as any).frames ?? [])) as number[];
  useEffect(() => {
    Promise.all([
      document.fonts.load(`800 62px ${SANS}`), document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`700 30px ${SANS}`),
      document.fonts.load(`700 30px ${MONO}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`900 60px Montserrat`),
      loadMacImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, T(), frame, env);
  }, [frame, fps, ready, env]);
  return (
    <AbsoluteFill style={{ background: "#0f1428" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/mac16.wav")} /> : null}
    </AbsoluteFill>
  );
};
