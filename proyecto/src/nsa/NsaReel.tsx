// Reel "Se cae la red secreta de la NSA" (2026-11-17), 30 s, Gotham 2D pixel. Base: src/ms/MsReel.tsx.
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
import WORDS from "../nsa_words.json";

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
  seal: "logos/nsa/seal.png", hq: "logos/nsa/hq.jpg", cn: "logos/nsa/cn.png", ru: "logos/nsa/ru.png",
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
const KEYS = new Set(["nsa", "net", "red", "secreta", "ciberataque", "china", "rusia", "raro", "escalonaron", "todos", "tumbo", "protegidas", "mantenimiento", "parche", "critico", "crees", "noticiasdeia"]);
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
  mundo1: A("mundo", 1), red1: A("red", 1),
  b2: A("este") - 0.1, nsa1: A("nsa", 1), red2: A("red", 2), interna: A("interna"), ciber: A("ciberataque"), china: A("china"), rusia: A("rusia"),
  b3: A("pero") - 0.1, raro: A("raro"), sede: A("sede"), escalonaron: A("escalonaron"), empleados: A("empleados"), conectaran: A("conectaran"), todos: A("todos"), vez: A("vez"),
  b4: A("entonces") - 0.1, tumbo: A("tumbo"), protegidas: A("protegidas"),
  b5: A("segun") - 0.1, mant: A("mantenimiento"), parche: A("parche"), critico: A("critico"), funcionando: A("funcionando"),
  tu: A("tu") - 0.05, crees: A("crees"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SK: Record<string, [string, string, string]> = {
  caida: ["#0c0a1d", "#1f1a4a", "#6a2ea8"],
  red: ["#1d0606", "#4a0f14", "#c8342e"],
  sede: ["#0b1a2e", "#1a3d5e", "#c89a4a"],
  pregunta: ["#120f2e", "#2a2a66", "#7a5ac8"],
  final: ["#0e1a14", "#1f4a36", "#3aa070"],
};

// sede de la NSA en pixel (cubo de cristal negro con techo blanco, como la foto real)
const nsaHQ = (ctx: Ctx, cx: number, t: number, s: number, o: { dark?: number; alert?: number; hit?: number } = {}) => {
  if (s <= 0) return;
  const w = 520, h = 420;
  ctx.save();
  ctx.translate(cx + (o.hit ?? 0) * 8 * Math.sin(t * 70), GROUND); ctx.scale(s, s);
  // techo blanco
  box(ctx, -w / 2 + 40, -h - 70, w - 80, 80, "#e9edf5", OUT, 7, 0);
  box(ctx, -60, -h - 120, 120, 56, "#d4dae8", OUT, 6, 0);
  // cubo de cristal
  box(ctx, -w / 2, -h, w, h, "#0d1220", OUT, 8, 0);
  const r = rng(31);
  for (let yy = -h + 18; yy < -20; yy += 34)
    for (let xx = -w / 2 + 14; xx < w / 2 - 20; xx += 40) {
      const ph = r();
      const dead = (o.dark ?? 0) > ph;
      const on = Math.sin(t * (2 + ph * 5) + ph * 30) > 0.2;
      ctx.fillStyle = dead ? "#120a10" : on ? "#3a5a9a" : "#1a2440";
      ctx.fillRect(xx, yy, 30, 22);
      if (!dead && ph > 0.8) { ctx.fillStyle = "rgba(255,210,63,0.6)"; ctx.fillRect(xx + 4, yy + 4, 10, 8); }
    }
  // reflejo diagonal
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = "#fff";
  ctx.beginPath(); const sx = ((t * 120) % (w * 2)) - w; ctx.moveTo(sx - w / 2, -h); ctx.lineTo(sx - w / 2 + 80, -h); ctx.lineTo(sx - w / 2 - 120, 0); ctx.lineTo(sx - w / 2 - 200, 0); ctx.fill(); ctx.restore();
  if ((o.alert ?? 0) > 0) {
    ctx.fillStyle = `rgba(232,51,61,${0.28 * (o.alert ?? 0) * (0.6 + 0.4 * Math.sin(t * 12))})`;
    ctx.fillRect(-w / 2 - 30, -h - 140, w + 60, h + 140);
  }
  ctx.restore();
  img(ctx, "seal", cx, GROUND - (h + 34) * s, 64 * s, 64 * s);
};

// antena / torre de red con ondas
const netWaves = (ctx: Ctx, x: number, y: number, s: number, t: number, dead: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 10; ctx.lineCap = "square";
  for (let i = 0; i < 3; i++) {
    const p = (t * 1.4 + i / 3) % 1;
    ctx.strokeStyle = dead > 0.5 ? `rgba(232,51,61,${(1 - p) * 0.6})` : `rgba(94,200,255,${(1 - p) * 0.9})`;
    if (dead > 0.5 && Math.floor(t * 6) % 2) continue;
    ctx.beginPath(); ctx.arc(0, 0, 40 + p * 140, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
  }
  ctx.restore();
};

// ventana "NSANET" clasificada
const nsanetWin = (ctx: Ctx, t: number, tt: TT, s: number) => {
  if (!win(ctx, 110, 470, 860, 620, "NSANET  //  TOP SECRET", s, { bg: "#0f1428", bar: "#7a1a1f" })) return;
  ctx.save(); ctx.translate(540, 780); ctx.scale(s, s); ctx.translate(-540, -780);
  ctx.fillStyle = "#e8333d"; ctx.fillRect(110, 516, 860, 34);
  ptxt(ctx, "CLASIFICADO", 540, 534, 22, "#fff", 1);
  const rows: [string, number][] = [["> correo interno", tt.nsa1 + 0.1], ["> archivos", tt.nsa1 + 0.25], ["> chat seguro", tt.nsa1 + 0.4], ["> analisis", tt.nsa1 + 0.55]];
  const lost = clamp((t - tt.red2) / 0.6);
  rows.forEach(([k, t0], i) => {
    const a = clamp((t - t0) / 0.2);
    mono(ctx, k, 160, 610 + i * 80, 34, "#dfe6ff", a);
    const dead = clamp((lost * 4 - i) );
    mono(ctx, dead > 0.5 ? "OFFLINE" : "OK", 900, 610 + i * 80, 34, dead > 0.5 ? RED : GRN, a, "right");
  });
  if (t > tt.interna - 0.1) {
    const pb = clamp((t - tt.interna + 0.1) / 0.3);
    ctx.save(); ctx.globalAlpha = pb;
    ctx.fillStyle = "rgba(232,51,61,0.18)"; ctx.fillRect(130, 930, 820, 120);
    ctx.restore();
    ptxt(ctx, "CONEXION PERDIDA", 540, 990, 44 * (0.9 + 0.1 * pb), RED, pb);
  }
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

// muñequito empleado con tarjeta
const worker = (ctx: Ctx, x: number, y: number, s: number, t: number, col: string, walk: number) => {
  if (s <= 0) return;
  const leg = Math.sin(t * 12 + x) * 8 * walk;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-14 + leg * 0.5, -40, 10, 40); ctx.fillRect(4 - leg * 0.5, -40, 10, 40);
  ctx.fillRect(-24, -100, 48, 64); ctx.fillStyle = col; ctx.fillRect(-18, -94, 36, 52);
  ctx.fillStyle = OUT; ctx.fillRect(-20, -138, 40, 40); ctx.fillStyle = "#d9a07a"; ctx.fillRect(-14, -132, 28, 28);
  ctx.fillStyle = "#fff"; ctx.fillRect(-6, -80, 14, 18);
  ctx.restore();
};

// reloj pixel con hora
const clockCard = (ctx: Ctx, x: number, y: number, s: number, label: string, active: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -110, -60, 220, 120, active > 0.5 ? YEL : "#141a33", OUT, 6, 8);
  ctx.restore();
  ptxt(ctx, label, x, y + 2, 46 * s, active > 0.5 ? OUT : "#dfe6ff", 1);
};

// barra de parche estilo actualización
const patchWin = (ctx: Ctx, t: number, tt: TT, s: number) => {
  if (!win(ctx, 130, 500, 820, 470, "mantenimiento.exe", s, { bg: "#f2f4fb", bar: "#2b3358" })) return;
  ctx.save(); ctx.translate(540, 735); ctx.scale(s, s); ctx.translate(-540, -735);
  const p = clamp((t - tt.mant) / 2.6);
  mono(ctx, "Instalando parche 1 de 1", 180, 600, 32, OUT, 1);
  mono(ctx, "No apagues el equipo", 180, 650, 26, "#5a6380", 1);
  ctx.fillStyle = OUT; ctx.fillRect(174, 714, 732, 64);
  ctx.fillStyle = "#d4dae8"; ctx.fillRect(180, 720, 720, 52);
  const blocks = Math.floor(p * 18);
  for (let i = 0; i < blocks; i++) { ctx.fillStyle = "#2a7fff"; ctx.fillRect(186 + i * 39.6, 726, 34, 40); }
  mono(ctx, `${Math.round(p * 100)}%`, 540, 840, 40, OUT, 1, "center");
  // engranaje
  ctx.save(); ctx.translate(840, 620); ctx.rotate(t * 3);
  ctx.fillStyle = OUT; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-10, -52, 20, 22); }
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#9aa3b8"; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
};

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.b2 ? "caida" : t < tt.b3 ? "red" : t < tt.b4 ? "sede" : t < tt.b5 ? "pregunta" : "final";
  const cuts = [tt.b2, tt.ciber - 0.15, tt.b3, tt.conectaran - 0.2, tt.b4, tt.b5, tt.critico - 0.1, tt.tu];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, tt.red1, 14, 0.5), shake(t, tt.interna, 12, 0.4), shake(t, tt.b3, 14, 0.5), shake(t, tt.todos, 12, 0.4), shake(t, tt.tumbo, 14, 0.5), shake(t, tt.parche, 12, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, 0, 1);
  drawGround(ctx, sc === "red" ? 1 : sc === "sede" ? 2 : sc === "pregunta" ? 3 : 0);

  // ===== 1. GANCHO: la agencia que espía a medio mundo, sin red =====
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    // foto real de la sede desde el fotograma 0
    const s = a * (0.94 + 0.06 * easeOut(clamp(t / 0.35)));
    const zoom = 1 + t * 0.03;
    photoCard(ctx, "hq", 540, 720 - (1 - easeOut(clamp(t / 0.3))) * 60, 900 * zoom, s, -0.02);
    img(ctx, "seal", 850, 470, 170, 170, pop(t, 0.05) * a);
    // "espía a medio mundo": líneas que salen de la sede
    const lines = clamp((t - 0.6) / 0.6) * (1 - clamp((t - tt.red1) / 0.3));
    if (lines > 0) {
      ctx.save(); ctx.globalAlpha = a * lines; ctx.strokeStyle = CYAN; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 120;
      for (let i = 0; i < 7; i++) { const ang = -Math.PI * 0.95 + i * 0.3; ctx.beginPath(); ctx.moveTo(540, 760); ctx.lineTo(540 + Math.cos(ang) * 600, 760 + Math.sin(ang) * 420); ctx.stroke(); }
      ctx.restore();
    }
    // la red se apaga
    if (t > tt.red1 - 0.05) {
      const p = clamp((t - tt.red1 + 0.05) / 0.25);
      ctx.save(); ctx.globalAlpha = 0.45 * p * a; ctx.fillStyle = "#05070c"; ctx.fillRect(90, 420, 900, 700); ctx.restore();
      stamp(ctx, "OFFLINE", 540, 1180, t, tt.red1, RED, -0.08, 84);
    }
    pixelTitle(ctx, "LA NSA", "SIN RED", 200, pop(t, 0, 0.3) * a, "#ffffff", RED);
  }

  // ===== 2. Retraso #1: NSA Net caída, ¿China o Rusia? =====
  if (t > tt.b2 - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    const winOut = out(t, tt.ciber - 0.1);
    if (t < tt.ciber + 0.1) {
      nsanetWin(ctx, t, tt, pop(t, tt.b2) * a * winOut);
      netWaves(ctx, 540, 1300, pop(t, tt.b2 + 0.2) * a * winOut, t, clamp((t - tt.red2) / 0.4));
    }
    if (t > tt.ciber - 0.2) {
      const sh = pop(t, tt.ciber - 0.2) * a;
      hacker(ctx, 300, 1180, sh * 1.35, t, RED);
      hacker(ctx, 780, 1180, pop(t, tt.ciber) * a * 1.35, t + 1, YEL);
      // banderas reales
      const sc1 = pop(t, tt.china - 0.1) * a, sc2 = pop(t, tt.rusia - 0.1) * a;
      photoCard(ctx, "cn", 300, 640, 300, sc1, -0.05);
      photoCard(ctx, "ru", 780, 640, 300, sc2, 0.05);
      chip(ctx, "CHINA", 300, 810, sc1 * 0.9, OUT, "#fff", 30);
      chip(ctx, "RUSIA", 780, 810, sc2 * 0.9, OUT, "#fff", 30);
      // signos de pregunta
      if (sh > 0) for (let i = 0; i < 3; i++) ptxt(ctx, "?", 540 + (i - 1) * 70, 720 + Math.sin(t * 5 + i) * 18, 90 * sh, YEL, 1);
    }
    if (t < tt.ciber - 0.15) pixelTitle(ctx, "NSA NET", "CAIDA", 200, pop(t, tt.b2) * a * winOut, "#ffffff", RED);
    else pixelTitle(ctx, "¿CIBER", "ATAQUE?", 200, pop(t, tt.ciber - 0.15) * a, "#ffffff", YEL);
  }

  // ===== 3. Re-gancho: entrada escalonada para no conectarse todos a la vez =====
  if (t > tt.b3 - 0.1 && t < tt.b4 + 0.3) {
    const a = out(t, tt.b4);
    const partA = out(t, tt.conectaran - 0.2);
    if (t < tt.conectaran) {
      const sa = pop(t, tt.b3) * a * partA;
      nsaHQ(ctx, 540, t, 0.95 * sa, {});
      chip(ctx, "FORT MEADE", 540, GROUND - 600 * sa - 10, sa * 0.85, OUT, YEL, 28);
      // turnos: relojes y grupos de empleados entrando por tandas
      const turns = ["8:00", "9:00", "10:00"];
      turns.forEach((lab, i) => {
        const t0 = tt.escalonaron + i * 0.45;
        const act = t > t0 + 0.2 && t < t0 + 0.65 ? 1 : 0;
        clockCard(ctx, 230 + i * 310, 520, pop(t, t0 - 0.1) * partA * a, lab, act);
      });
      // grupos que caminan hacia la puerta en tandas
      for (let g = 0; g < 3; g++) {
        const t0 = tt.escalonaron + g * 0.45 + 0.1;
        const p = clamp((t - t0) / 1.4);
        if (p <= 0 || p >= 1) continue;
        for (let k = 0; k < 3; k++) {
          const x = lerp(120 - k * 50, 500, easeInOut(p));
          worker(ctx, x, GROUND + 60, 0.9 * sa * (1 - clamp((p - 0.85) / 0.15)), t + k, ["#e8333d", "#5ec8ff", "#47d16a"][g], 1);
        }
      }
      if (t > tt.escalonaron) stamp(ctx, "CODE GRAY", 540, 1260, t, tt.empleados - 0.1, "#cfd6ea", -0.06, 56);
    }
    // todos a la vez: logins que saturan un servidor
    if (t > tt.conectaran - 0.3) {
      const sb = pop(t, tt.conectaran - 0.3) * a;
      const over = clamp((t - tt.todos) / 0.6);
      server(ctx, 540, 820, sb * 1.6, t, { dead: over > 0.9 ? 1 : 0 });
      const n = 40;
      for (let i = 0; i < n; i++) {
        if (i / n > 0.15 + over) continue;
        const p = (t * (0.7 + over * 1.4) + i / n) % 1;
        const side = i % 2 ? 1 : -1;
        const x = 540 + side * lerp(480, 120, p), y = 820 + Math.sin(i * 2.1) * 260 * (1 - p);
        ctx.save(); ctx.globalAlpha = sb; ctx.fillStyle = OUT; ctx.fillRect(x - 16, y - 16, 32, 32); ctx.fillStyle = i % 3 ? CYAN : YEL; ctx.fillRect(x - 12, y - 12, 24, 24); ctx.restore();
      }
      bar(ctx, 220, 1160, 640, 0.25 + over * 0.75, over > 0.7 ? RED : over > 0.4 ? "#f2a43a" : GRN, "LOGINS A LA VEZ", over > 0.95 ? "100%" : "", sb);
    }
    if (t < tt.escalonaron - 0.1) pixelTitle(ctx, "LO", "RARO", 200, pop(t, tt.b3) * a, "#ffffff", YEL);
    else if (t < tt.conectaran - 0.2) pixelTitle(ctx, "ENTRADA", "POR TURNOS", 200, pop(t, tt.escalonaron - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "TODOS", "A LA VEZ", 200, pop(t, tt.conectaran - 0.2) * a, "#ffffff", RED);
  }

  // ===== 4. Retraso #2: ¿qué tumbó una de las redes más protegidas? =====
  if (t > tt.b4 - 0.1 && t < tt.b5 + 0.3) {
    const a = out(t, tt.b5);
    const sl = pop(t, tt.b4) * a;
    // capas de protección alrededor del candado
    for (let i = 0; i < 4; i++) {
      const si = pop(t, tt.protegidas - 0.3 + i * 0.12) * a;
      if (si <= 0) continue;
      ctx.save(); ctx.translate(540, 800); ctx.scale(si, si); ctx.rotate(t * (i % 2 ? -0.4 : 0.4));
      ctx.strokeStyle = OUT; ctx.lineWidth = 22; ctx.setLineDash([60, 30]);
      ctx.beginPath(); ctx.arc(0, 0, 200 + i * 55, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = [CYAN, GRN, YEL, "#c58bff"][i]; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(0, 0, 200 + i * 55, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    lock(ctx, 540, 820 + (t > tt.tumbo && t < tt.tumbo + 0.5 ? Math.sin(t * 60) * 8 : 0), sl * 1.5, t > tt.tumbo ? RED : YEL);
    img(ctx, "seal", 540, 840, 110 * sl, 110 * sl);
    if (t > tt.tumbo) sparks(ctx, 540, 760, t, fade(t, tt.tumbo) * a, 4);
    ptxt(ctx, "?", 540, 1270, 120 * pop(t, tt.tumbo) * a, YEL, 1);
    if (t < tt.protegidas - 0.3) pixelTitle(ctx, "¿QUE LA", "TUMBO?", 200, pop(t, tt.b4) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "SUPER", "PROTEGIDA", 200, pop(t, tt.protegidas - 0.3) * a, "#ffffff", CYAN);
  }

  // ===== 5. Respuesta: mantenimiento rutinario, un parche =====
  if (t > tt.b5 - 0.1 && t < tt.tu + 0.3) {
    const a = out(t, tt.tu);
    const pOut = out(t, tt.critico - 0.1);
    if (t < tt.critico) {
      const sp = pop(t, tt.b5) * a * pOut;
      img(ctx, "seal", 540, 1230, 200 * sp, 200 * sp);
      chip(ctx, "COMUNICADO OFICIAL", 540, 1370, sp * 0.8, OUT, "#fff", 24);
      patchWin(ctx, t, tt, pop(t, tt.mant - 0.2) * a * pOut);
      if (t > tt.parche) stamp(ctx, "UN PARCHE", 540, 470, t, tt.parche, YEL, -0.08, 66);
    }
    if (t > tt.critico - 0.2) {
      const sc = pop(t, tt.critico - 0.2) * a;
      nsaHQ(ctx, 540, t, 0.85 * sc, {});
      checkMark(ctx, 540, 640, pop(t, tt.funcionando) * a * 1.6);
      chip(ctx, "SIN PRUEBAS DE HACKEO", 540, 780, pop(t, tt.funcionando + 0.3) * a * 0.9, OUT, YEL, 26);
    }
    if (t < tt.parche - 0.05) pixelTitle(ctx, "SEGUN", "LA NSA", 200, pop(t, tt.b5) * a, "#ffffff", CYAN);
    else if (t < tt.critico - 0.2) pixelTitle(ctx, "UN", "PARCHE", 200, pop(t, tt.parche - 0.05) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "LO CRITICO", "FUNCIONA", 200, pop(t, tt.critico - 0.2) * a, "#ffffff", GRN);
  }

  // ===== 6. CTA =====
  if (t > tt.tu - 0.1) {
    const s13 = pop(t, tt.tu);
    ctx.save(); ctx.translate(540, 760); ctx.scale(s13, s13);
    box(ctx, -380, -170, 760, 340, "#f2f4fb", OUT, 8, 12);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-120, 176); ctx.lineTo(-190, 270); ctx.lineTo(-40, 176); ctx.fill();
    ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.moveTo(-112, 168); ctx.lineTo(-176, 248); ctx.lineTo(-52, 168); ctx.fill();
    ctx.restore();
    img(ctx, "seal", 300, 760, 220 * s13, 220 * s13);
    ptxt(ctx, "¿TE LO", 650, 700, 60 * s13, "#2b3358");
    ptxt(ctx, "CREES?", 650, 790, 72 * s13, RED);
    chip(ctx, "COMENTA", 540, 980, pop(t, tt.crees), YEL, OUT, 30);
    if (t > tt.sigueme - 0.1) chip(ctx, "SIGUEME  @noticiasde.ia", 450, 1170, pop(t, tt.sigueme), YEL, OUT, 34);
    pixelTitle(ctx, "¿Y TU", "QUE CREES?", 200, s13, "#ffffff", YEL);
  }

  // ===== mascota: entra con el gancho ya en pantalla y cambia de lado en cada bloque =====
  if (t >= tt.mundo1 - 0.3) {
    const inP = easeOut(clamp((t - tt.mundo1 + 0.3) / 0.5));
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
    else if (t > tt.b4 && t < tt.b5) g = GEST.shrug(t);
    else if ([tt.red1, tt.interna, tt.raro, tt.todos, tt.parche, tt.funcionando].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    const big = t > tt.tu ? easeOut(fade(t, tt.tu, 0.5)) : 0;
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow - big * 60, y: GROUND + 8, s: 0.2 + big * 0.07, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.9 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.3 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadNsaImgs = () =>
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
export { IMGS as NSA_IMGS, img as nsaImg, photoCard as nsaPhoto, nsaHQ, hacker };

export const NsaReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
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
      loadNsaImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/nsa.wav")} /> : null}
    </AbsoluteFill>
  );
};
