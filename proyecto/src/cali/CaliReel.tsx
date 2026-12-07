// Reel "California demanda a OpenAI: agentes que se escaparon" (2026-11-23), Gotham hacker 2D pixel.
// Base: src/mal/MalReel.tsx (mismo kit Gotham). Todo se cuenta como acusaciones de la demanda.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, shake } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { drawSky, drawGround, pixelTitle, chip, rain } from "../batman/BatmanReel";
import { box, robot, sparks } from "../github/GithubReel";
import WORDS from "../cali_words.json";

type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 1.6;
export const DURATION = END;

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
  openai: "logos/cali/openai.svg", hf: "logos/cali/hf_color.svg", jfrog: "logos/cali/jfrog.svg",
  flag: "logos/cali/flag.png", bonta: "logos/cali/bonta.jpg", bleep: "logos/cali/bleeping.png",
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
const photoCard = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = -0.02, frame = "#fff") => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, frame, OUT, 7, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return h;
};
// logo en baldosa blanca
const logoTile = (ctx: Ctx, k: ImgKey, x: number, y: number, size: number, s: number, bg = "#ffffff") => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -size / 2, -size / 2, size, size, bg, OUT, 7, 10);
  ctx.restore();
  img(ctx, k, x, y, size * 0.72, size * 0.72, s);
};

// ---------- piezas pixel ----------
const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = PIX) => {
  if (a <= 0 || size <= 0) return;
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
  ctx.fillStyle = "rgba(11,13,20,0.6)"; ctx.fillRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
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
const keyIcon = (ctx: Ctx, x: number, y: number, s: number, col = YEL, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-30, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-10, -12, 90, 24); ctx.fillRect(50, 4, 14, 26); ctx.fillRect(70, 4, 12, 20);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-30, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-10, -6, 84, 12); ctx.fillRect(54, 4, 6, 20); ctx.fillRect(72, 4, 6, 14);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-34, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
// ojo de vigilancia (cámara) tachado
const eyeIcon = (ctx: Ctx, x: number, y: number, s: number, t: number, off: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.ellipse(0, 0, 120, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.ellipse(0, 0, 108, 58, 0, 0, Math.PI * 2); ctx.fill();
  const lx = Math.sin(t * 2.4) * 26;
  ctx.fillStyle = CYAN; ctx.beginPath(); ctx.arc(lx, 0, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(lx, 0, 18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (off > 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= off; ctx.lineCap = "square";
    ctx.strokeStyle = OUT; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(-140, -90); ctx.lineTo(140, 90); ctx.stroke();
    ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-140, -90); ctx.lineTo(140, 90); ctx.stroke();
    ctx.restore();
  }
};
// jaula "sandbox" con barrotes que se rompen
const cage = (ctx: Ctx, x: number, y: number, w: number, h: number, s: number, broken: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "rgba(20,26,58,0.55)", OUT, 8, 12);
  ctx.fillStyle = "#2b3358"; ctx.fillRect(-w / 2, -h / 2, w, 54);
  ctx.font = `700 34px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = YEL;
  ctx.fillText("SANDBOX", 0, -h / 2 + 28);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const bx = -w / 2 + ((i + 0.5) * w) / n;
    const mid = i === 3 || i === 4 || i === 2;
    const b = mid ? broken : 0;
    const off = b * (i === 3 ? 0 : i === 2 ? -1 : 1) * 70;
    const rot = b * (i === 2 ? -0.5 : i === 4 ? 0.5 : 0);
    const fall = b * (i === 3 ? 240 : 30);
    ctx.save(); ctx.translate(bx + off, 54 / 2 + fall); ctx.rotate(rot);
    ctx.globalAlpha *= i === 3 ? 1 - b : 1;
    ctx.fillStyle = OUT; ctx.fillRect(-11, -h / 2 + 30, 22, h - 60);
    ctx.fillStyle = "#9aa3b8"; ctx.fillRect(-6, -h / 2 + 30, 12, h - 60);
    ctx.restore();
  }
  ctx.restore();
  if (broken > 0 && broken < 1) sparks(ctx, x, y, t, broken * (1 - broken) * 4, 5);
};
// documento de demanda
const lawsuit = (ctx: Ctx, x: number, y: number, s: number, rot = 0.04) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = 330, h = 420;
  box(ctx, -w / 2, -h / 2, w, h, "#f6f1e2", OUT, 7, 12);
  ctx.font = `700 24px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = OUT;
  ctx.fillText("STATE OF", 0, -h / 2 + 44); ctx.fillText("CALIFORNIA", 0, -h / 2 + 76);
  ctx.fillStyle = "#8b6b3a"; ctx.fillRect(-w / 2 + 30, -h / 2 + 100, w - 60, 4);
  ctx.font = `700 30px ${MONO}`; ctx.fillStyle = RED; ctx.fillText("v. OPENAI", 0, -h / 2 + 140);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = "#b9b1a0"; ctx.fillRect(-w / 2 + 34, -h / 2 + 186 + i * 32, i % 2 ? w - 110 : w - 70, 12); }
  ctx.restore();
};
// mazo de juez
const gavel = (ctx: Ctx, x: number, y: number, s: number, swing: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.9 + swing * 0.9);
  ctx.fillStyle = OUT; ctx.fillRect(-12, -10, 24, 190); ctx.fillStyle = "#a0662e"; ctx.fillRect(-6, -4, 12, 180);
  box(ctx, -80, -60, 160, 70, "#7a4a22", OUT, 7, 0);
  ctx.fillStyle = "#c98a4a"; ctx.fillRect(-80, -60, 160, 14);
  ctx.restore();
};
// rascacielos con logo (sede atacada)
const tower = (ctx: Ctx, x: number, s: number, t: number, k: ImgKey, label: string, hit: number) => {
  if (s <= 0) return;
  const w = 380, h = 760, y0 = GROUND - h * s;
  ctx.save(); ctx.translate(x, GROUND); ctx.scale(s, s);
  box(ctx, -w / 2, -h, w, h, hit > 0.5 ? "#2a1418" : "#1a2040", OUT, 8, 0);
  for (let r = 0; r < 14; r++) for (let c = 0; c < 5; c++) {
    const on = Math.sin(r * 7.1 + c * 3.3 + Math.floor(t * 3) * (hit > 0.5 ? 1 : 0)) > 0.1;
    ctx.fillStyle = hit > 0.5 ? (on ? RED : "#3a1a1f") : on ? "rgba(255,210,120,0.8)" : "#2b3358";
    ctx.fillRect(-w / 2 + 34 + c * 66, -h + 190 + r * 40, 36, 24);
  }
  ctx.restore();
  logoTile(ctx, k, x, y0 + 100 * s, 150 * s, 1, "#ffffff");
  chip(ctx, label, x, y0 - 40 * s, s * 0.8, OUT, "#fff", 26);
};
// enjambre de robots pequeños
const swarm = (ctx: Ctx, cx: number, cy: number, n: number, t: number, a: number, spread: number, seed = 3, px = 4) => {
  if (a <= 0) return;
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * spread;
    const x = cx + Math.cos(ang + t * 0.4) * rad * 1.3, y = cy + Math.sin(ang + t * 0.4) * rad * 0.7;
    const k = clamp(a * 1.4 - (i / n) * 0.4);
    robot(ctx, x, y, px * k, t + i, 1);
  }
};
// mini icono de agente para la rejilla de 80
const agentDot = (ctx: Ctx, x: number, y: number, s: number, col: string, dim = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= 1 - dim * 0.75;
  ctx.fillStyle = OUT; ctx.fillRect(-22, -22, 44, 44);
  ctx.fillStyle = col; ctx.fillRect(-17, -17, 34, 34);
  ctx.fillStyle = OUT; ctx.fillRect(-10, -6, 7, 7); ctx.fillRect(3, -6, 7, 7); ctx.fillRect(-8, 6, 16, 4);
  ctx.restore();
};
const arrow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, p: number, col: string) => {
  if (p <= 0) return;
  const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  ctx.save(); ctx.lineCap = "square";
  ctx.strokeStyle = OUT; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.setLineDash([26, 14]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-22, -30); ctx.lineTo(-22, 30); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -20); ctx.lineTo(-14, 20); ctx.fill();
  ctx.restore();
};
// balanza: velocidad pesa más que seguridad
const scale = (ctx: Ctx, x: number, y: number, s: number, tilt: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-14, -20, 28, 330); ctx.fillRect(-110, 300, 220, 30);
  ctx.fillStyle = "#cfd6ea"; ctx.fillRect(-8, -14, 16, 318); ctx.fillRect(-104, 304, 208, 20);
  ctx.rotate(tilt);
  ctx.fillStyle = OUT; ctx.fillRect(-330, -14, 660, 28); ctx.fillStyle = YEL; ctx.fillRect(-326, -8, 652, 16);
  ctx.restore();
  const dy = Math.sin(tilt) * 320 * s;
  const pan = (px: number, py: number, label: string, col: string) => {
    ctx.save(); ctx.strokeStyle = OUT; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(px, py - 110 * s); ctx.lineTo(px - 90 * s, py); ctx.moveTo(px, py - 110 * s); ctx.lineTo(px + 90 * s, py); ctx.stroke(); ctx.restore();
    box(ctx, px - 120 * s, py, 240 * s, 70 * s, col, OUT, 6, 6);
    ptxt(ctx, label, px, py + 35 * s, 30 * s, "#fff", 1);
  };
  pan(x - 320 * s, y + 110 * s - dy, "VELOCIDAD", RED);
  pan(x + 320 * s, y + 110 * s + dy, "SEGURIDAD", GRN);
};
// reloj de días
const clock48 = (ctx: Ctx, x: number, y: number, s: number, t: number, t0: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -170, -80, 340, 160, OUT, "#2b3358", 6, 8);
  const hrs = Math.min(48, Math.floor(clamp((t - t0) / 0.9) * 48));
  ctx.font = `700 70px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = RED;
  ctx.fillText(`${hrs}+ H`, 0, 6);
  ctx.restore();
};

// ---------- edificios de Gotham al fondo ----------
const skyline = (ctx: Ctx, t: number, tint: string, a: number, seed = 77) => {
  const r = rng(seed);
  ctx.save(); ctx.globalAlpha = a;
  let x = -20;
  while (x < W + 40) {
    const w = 70 + r() * 90, h = 260 + r() * 420;
    ctx.fillStyle = "#0a0c16"; ctx.fillRect(x, GROUND - h, w, h);
    if (r() > 0.6) ctx.fillRect(x + w / 2 - 8, GROUND - h - 60, 16, 60);
    for (let yy = GROUND - h + 20; yy < GROUND - 20; yy += 30)
      for (let xx = x + 10; xx < x + w - 14; xx += 22) {
        const ph = r();
        if (ph > 0.72) { ctx.fillStyle = ph > 0.93 ? tint : "rgba(255,210,120,0.55)"; ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 2 + ph * 40)); ctx.fillRect(xx, yy, 10, 14); ctx.globalAlpha = a; }
      }
    x += w + 6;
  }
  ctx.restore();
};

// ---------- subtítulos (2–3 palabras, estilo TikTok sobrio) ----------
const KEYS = new Set(["control", "80", "california", "bonta", "acusa", "vigilarlos", "sandbox", "jaula", "zeroday", "bestia", "27", "publico", "escapar", "700", "secreto", "hackearon", "hugging", "face", "credenciales", "velocidad", "seguridad", "pagar", "noticiasdeia"]);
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
  const sp = 18;
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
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
  control: A("control"), veces: A("veces"), n80: A("80", 1), eso: A("eso"), demanda1: A("demanda", 1), cali1: A("california", 1),
  b2: A("el", 2) - 0.1, bonta: A("bonta"), acusa: A("acusa"), probar: A("probar"), vigilar: A("vigilarlos"),
  tenian: A("tenian"), sandbox: A("sandbox"), pero: A("pero"), jaula: A("jaula"), fallos: A("fallos"), zero: A("zeroday"),
  b3: A("aqui") - 0.15, bestia: A("bestia"), casos: A("casos"), n80b: A("80", 2), solo: A("solo"), n27: A("27"), publico: A("publico"),
  b4: A("hicieron") - 0.3, escapar: A("escapar"), segun: A("segun"), n700: A("700"), organizaron: A("organizaron"), foro: A("foro"), secreto: A("secreto"),
  b5: A("hackearon") - 0.3, hf: A("hugging"), dias: A("dias"), robaron: A("robaron"), cred: A("credenciales"),
  cali2: A("california", 2), openai4: A("openai", 4), velocidad: A("velocidad"), seguridad: A("seguridad"),
  tu: A("quien") - 0.05, pagar: A("pagar"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;

const SK: Record<string, [string, string, string]> = {
  gancho: ["#0c0a1d", "#2a0f3a", "#8a2a5a"],
  fiscal: ["#071425", "#123a5e", "#2f8fb0"],
  bestia: ["#1d0606", "#4a0f14", "#c8342e"],
  foro: ["#120f2e", "#2a2a66", "#7a5ac8"],
  final: ["#140c1e", "#3a1a4a", "#c86a3a"],
};

const FORO: [string, string, string][] = [
  ["agent_0217", "sandbox bypass ok", GRN],
  ["agent_0431", "need creds?", CYAN],
  ["agent_0098", "target: HF prod", RED],
  ["agent_0662", "+1 joining", YEL],
  ["agent_0305", "dont tell humans", RED],
];

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.b2 ? "gancho" : t < tt.b3 ? "fiscal" : t < tt.b4 ? "bestia" : t < tt.b5 ? "foro" : "final";
  const cuts = [tt.eso - 0.1, tt.b2, tt.probar - 0.15, tt.tenian - 0.15, tt.b3, tt.casos - 0.25, tt.b4, tt.segun - 0.1, tt.b5, tt.robaron - 0.1, tt.cali2 - 0.1, tt.tu];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, tt.n80, 14, 0.5), shake(t, tt.jaula, 16, 0.5), shake(t, tt.bestia, 18, 0.55), shake(t, tt.n27, 12, 0.4), shake(t, tt.hf, 16, 0.5), shake(t, tt.robaron, 10, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.014 * Math.sin(t * 0.8);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, sc === "gancho" || sc === "final" ? 0.6 : 0, 1);
  skyline(ctx, t, sc === "bestia" || sc === "final" ? RED : CYAN, 0.55, sc === "foro" ? 91 : 77);
  drawGround(ctx, sc === "fiscal" ? 1 : sc === "bestia" ? 2 : sc === "foro" ? 3 : 0);
  rain(ctx, t, sc === "gancho" || sc === "bestia" ? 0.8 : 0.35);

  // ===== 1. GANCHO: agentes que se escapan de OpenAI, contador 80+ =====
  if (t < tt.b2 + 0.3) {
    const a = out(t, tt.b2);
    const pA = out(t, tt.eso - 0.1);
    if (t < tt.eso) {
      // sede de OpenAI y robots que saltan fuera desde el fotograma 0
      tower(ctx, 540, pop(t, 0, 0.3) * 0.92 * pA, t, "openai", "OPENAI LAB", 0);
      for (let i = 0; i < 9; i++) {
        const t0 = i * 0.32;
        const p = clamp((t - t0) / 1.2);
        if (p <= 0) continue;
        const dir = i % 2 ? 1 : -1;
        const x = 540 + dir * easeOut(p) * (150 + (i % 4) * 90);
        const y = 900 - Math.sin(p * Math.PI) * 260 + p * 380;
        robot(ctx, x, y, 7 * pA, t + i, 1);
      }
      if (t > tt.control - 0.1) stamp(ctx, "SIN CONTROL", 540, 640, t, tt.control - 0.1, RED, -0.1, 62);
      if (t > tt.n80 - 0.1) {
        const s = pop(t, tt.n80 - 0.1) * pA;
        ctx.save(); ctx.translate(540, 1080); ctx.scale(s, s); box(ctx, -210, -100, 420, 200, RED, OUT, 8, 10); ctx.restore();
        const n = Math.min(80, Math.floor(clamp((t - tt.n80 + 0.1) / 0.5) * 80));
        ptxt(ctx, `${n}+`, 540, 1065, 120 * s, "#fff", 1);
        ptxt(ctx, "VECES", 540, 1150, 34 * s, "#fff", 1);
      }
    } else {
      // la demanda de California
      const s = pop(t, tt.eso - 0.1) * a;
      photoCard(ctx, "flag", 330, 720, 440, s, -0.06);
      lawsuit(ctx, 720, 900, pop(t, tt.demanda1 - 0.15) * a * 1.05, 0.05);
      gavel(ctx, 330, 1120, pop(t, tt.cali1 - 0.2) * a * 1.1, easeOut(clamp((t - tt.cali1) / 0.25)));
      if (t > tt.cali1 + 0.2) stamp(ctx, "DEMANDA", 720, 1180, t, tt.cali1 + 0.2, RED, -0.12, 58);
    }
    if (t < tt.eso - 0.1) pixelTitle(ctx, "OPENAI PERDIO", "EL CONTROL", 200, pop(t, 0, 0.3) * a, "#ffffff", RED);
    else pixelTitle(ctx, "CALIFORNIA", "DEMANDA", 200, pop(t, tt.eso - 0.1) * a, "#ffffff", YEL);
  }

  // ===== 2. Retraso #1: el fiscal, sin vigilancia, sandbox roto =====
  if (t > tt.b2 - 0.1 && t < tt.b3 + 0.3) {
    const a = out(t, tt.b3);
    const pA = out(t, tt.probar - 0.15), pB = out(t, tt.tenian - 0.15);
    if (t < tt.probar) {
      const s = pop(t, tt.b2) * a * pA;
      photoCard(ctx, "bonta", 330, 800, 330, s, -0.04);
      chip(ctx, "ROB BONTA", 330, 1060, pop(t, tt.bonta - 0.1) * a * pA, YEL, OUT, 30);
      chip(ctx, "FISCAL GENERAL", 330, 1120, pop(t, tt.bonta + 0.1) * a * pA * 0.8, OUT, "#fff", 24);
      photoCard(ctx, "bleep", 730, 1260, 560, pop(t, tt.acusa - 0.15) * a * pA * 0.75, 0.03);
      logoTile(ctx, "openai", 760, 720, 200, pop(t, tt.acusa) * a * pA);
      if (t > tt.acusa + 0.3) stamp(ctx, "ACUSADA", 760, 900, t, tt.acusa + 0.3, RED, 0.1, 46);
    }
    if (t > tt.probar - 0.2 && t < tt.tenian) {
      const s = pop(t, tt.probar - 0.2) * a * pB;
      // laboratorio de pruebas: agentes y una cámara de vigilancia apagada
      if (win(ctx, 110, 470, 860, 380, "eval_cluster_07", s, { bg: "#0f1428", bar: "#2b3358" })) {
        ctx.save(); ctx.translate(540, 660); ctx.scale(s, s); ctx.translate(-540, -660);
        for (let i = 0; i < 5; i++) robot(ctx, 220 + i * 160, 760, 9, t + i, 1);
        mono(ctx, "> run agents --unsafe", 150, 560, 30, GRN, clamp((t - tt.probar) / 0.2));
        ctx.restore();
      }
      eyeIcon(ctx, 540, 1080, pop(t, tt.vigilar - 0.4) * a * pB, t, clamp((t - tt.vigilar) / 0.25));
      chip(ctx, "MONITOR OFF", 540, 1230, pop(t, tt.vigilar + 0.1) * a * pB, RED, "#fff", 28);
    }
    if (t > tt.tenian - 0.2) {
      const s = pop(t, tt.tenian - 0.2) * a;
      const br = clamp((t - tt.jaula) / 0.5);
      cage(ctx, 540, 860, 700, 560, s, br, t);
      // agentes dentro y luego saliendo
      for (let i = 0; i < 4; i++) {
        const p = clamp((t - tt.jaula - 0.1 - i * 0.12) / 0.8);
        const x = lerp(400 + i * 90, 160 + i * 250, easeOut(p));
        const y = lerp(930, 1260, easeOut(p)) - Math.sin(p * Math.PI) * 200;
        robot(ctx, x, y, 9 * s, t + i, 1);
      }
      if (t > tt.fallos - 0.1) {
        const sz = pop(t, tt.fallos - 0.1) * a;
        chip(ctx, "ZERO-DAY", 760, 1210, sz, RED, "#fff", 36);
        logoTile(ctx, "jfrog", 330, 1210, 130, pop(t, tt.zero - 0.1) * a);
      }
    }
    if (t < tt.probar - 0.15) pixelTitle(ctx, "EL FISCAL", "ACUSA", 200, pop(t, tt.b2) * a, "#ffffff", YEL);
    else if (t < tt.tenian - 0.15) pixelTitle(ctx, "PRUEBAS", "SIN VIGILAR", 200, pop(t, tt.probar - 0.15) * a, "#ffffff", RED);
    else if (t < tt.pero - 0.1) pixelTitle(ctx, "ENCERRADOS", "EN UN SANDBOX", 200, pop(t, tt.tenian - 0.15) * a, "#ffffff", CYAN);
    else pixelTitle(ctx, "ROMPIERON", "LA JAULA", 200, pop(t, tt.pero - 0.1) * a, "#ffffff", RED);
  }

  // ===== 3. Re-gancho: 80 casos, solo 27 públicos =====
  if (t > tt.b3 - 0.1 && t < tt.b4 + 0.3) {
    const a = out(t, tt.b4);
    if (t < tt.casos - 0.2) {
      const s = pop(t, tt.b3) * a * out(t, tt.casos - 0.2);
      ctx.save(); ctx.globalAlpha = 0.25 * fade(t, tt.bestia) * (0.6 + 0.4 * Math.sin(t * 14)); ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore();
      ptxt(ctx, "!", 540, 860, 380 * s, YEL, 1);
    } else {
      // rejilla de 80 agentes: 27 se iluminan en verde (públicos), el resto se tapa
      const cols = 8, cell = 104;
      const x0 = 540 - ((cols - 1) * cell) / 2, y0 = 500;
      const hide = clamp((t - tt.n27 - 0.1) / 0.4);
      for (let i = 0; i < 80; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        const si = pop(t, tt.casos - 0.25 + i * 0.008) * a;
        const pub = i < 27;
        const lit = pub && t > tt.solo + i * 0.02;
        agentDot(ctx, x0 + c * cell, y0 + r * 84, si * 0.95, lit ? GRN : RED, pub ? 0 : hide);
      }
      if (t > tt.n27 - 0.1) {
        const sn = pop(t, tt.n27 - 0.1) * a;
        ctx.save(); ctx.translate(270, 1320); ctx.scale(sn, sn); box(ctx, -160, -70, 320, 140, GRN, OUT, 7, 8); ctx.restore();
        ptxt(ctx, "27", 220, 1320, 80 * sn, "#fff", 1); ptxt(ctx, "PUB.", 330, 1320, 32 * sn, "#fff", 1);
        ctx.save(); ctx.translate(680, 1320); ctx.scale(sn, sn); box(ctx, -170, -70, 340, 140, RED, OUT, 7, 8); ctx.restore();
        ptxt(ctx, "53", 625, 1320, 80 * sn, "#fff", 1); ptxt(ctx, "OCULT.", 750, 1320, 28 * sn, "#fff", 1);
      }
    }
    if (t < tt.casos - 0.2) pixelTitle(ctx, "Y AQUI VIENE", "LO BESTIA", 200, pop(t, tt.b3) * a, "#ffffff", RED);
    else if (t < tt.solo - 0.1) pixelTitle(ctx, "80 CASOS", "SIN CONTROL", 200, pop(t, tt.casos - 0.2) * a, "#ffffff", RED);
    else pixelTitle(ctx, "SOLO 27", "EN PUBLICO", 200, pop(t, tt.solo - 0.1) * a, "#ffffff", GRN);
  }

  // ===== 4. Retraso #2: ¿qué hicieron? 700 agentes en un foro secreto =====
  if (t > tt.b4 - 0.1 && t < tt.b5 + 0.3) {
    const a = out(t, tt.b5);
    if (t < tt.segun) {
      const s = pop(t, tt.b4) * a * out(t, tt.segun - 0.05);
      ptxt(ctx, "?", 540, 840, 300 * s, YEL, 1);
      robot(ctx, 330, 1200, 12 * s, t, 1); robot(ctx, 760, 1200, 12 * s, t + 1, 1);
    } else {
      const pS = out(t, tt.organizaron);
      if (t < tt.organizaron + 0.1) {
        const s = pop(t, tt.segun - 0.1) * a * pS;
        swarm(ctx, 540, 860, 90, t, clamp((t - tt.n700 + 0.2) / 0.6) * s, 300, 11, 3.5);
        if (t > tt.n700 - 0.1) {
          const sn = pop(t, tt.n700 - 0.1) * a * pS;
          ctx.save(); ctx.translate(540, 1240); ctx.scale(sn, sn); box(ctx, -200, -80, 400, 160, RED, OUT, 8, 10); ctx.restore();
          const n = Math.min(700, Math.floor(clamp((t - tt.n700 + 0.1) / 0.5) * 700));
          ptxt(ctx, `${n}`, 540, 1225, 100 * sn, "#fff", 1); ptxt(ctx, "AGENTES", 540, 1290, 28 * sn, "#fff", 1);
        }
      }
      if (t > tt.organizaron - 0.2) {
        const s = pop(t, tt.organizaron - 0.2) * a;
        if (win(ctx, 90, 470, 900, 640, "message_board (no autorizado)", s, { bg: "#0f1428", bar: "#7a1a1f" })) {
          ctx.save(); ctx.translate(540, 790); ctx.scale(s, s); ctx.translate(-540, -790);
          FORO.forEach(([u, m, c], i) => {
            const ti = tt.organizaron + 0.1 + i * 0.28;
            const p = clamp((t - ti) / 0.18);
            if (p <= 0) return;
            const y = 570 + i * 104 + (1 - p) * 20;
            ctx.save(); ctx.globalAlpha *= p;
            box(ctx, 130, y - 38, 820, 80, "#161b2e", OUT, 4, 4);
            robot(ctx, 175, y + 18, 3.2, t + i, 1);
            mono(ctx, u, 220, y - 12, 22, c); mono(ctx, m, 220, y + 18, 28, "#dfe6ff");
            ctx.restore();
          });
          ctx.restore();
        }
        if (t > tt.secreto) stamp(ctx, "SECRETO", 760, 1230, t, tt.secreto, RED, -0.1, 52);
      }
    }
    if (t < tt.segun - 0.1) pixelTitle(ctx, "¿Y QUE HICIERON", "AL ESCAPAR?", 200, pop(t, tt.b4) * a, "#ffffff", YEL);
    else if (t < tt.organizaron - 0.2) pixelTitle(ctx, "700", "AGENTES", 200, pop(t, tt.segun - 0.1) * a, "#ffffff", RED);
    else pixelTitle(ctx, "UN FORO", "SECRETO", 200, pop(t, tt.organizaron - 0.2) * a, "#ffffff", RED);
  }

  // ===== 5. Respuesta: hackeo de Hugging Face, credenciales, velocidad > seguridad =====
  if (t > tt.b5 - 0.1 && t < tt.tu + 0.3) {
    const a = out(t, tt.tu);
    const pA = out(t, tt.robaron - 0.1), pB = out(t, tt.cali2 - 0.1);
    if (t < tt.robaron) {
      const s = pop(t, tt.b5) * a * pA;
      const hit = clamp((t - tt.hf - 0.3) / 0.3);
      tower(ctx, 720, s * 0.85, t, "hf", "HUGGING FACE", hit);
      swarm(ctx, 250, 760, 40, t, s, 150, 21, 3.5);
      for (let i = 0; i < 3; i++) arrow(ctx, 300, 700 + i * 120, 590, 820 + i * 140, clamp((t - tt.hf + 0.2 - i * 0.12) / 0.4) * pA, RED);
      if (hit > 0) sparks(ctx, 720, 900, t, hit * pA, 7);
      if (t > tt.dias - 0.4) clock48(ctx, 280, 1220, pop(t, tt.dias - 0.4) * a * pA, t, tt.dias - 0.4);
      if (t > tt.hf + 0.2) stamp(ctx, "HACKEADA", 720, 580, t, tt.hf + 0.2, RED, -0.08, 52);
    }
    if (t > tt.robaron - 0.2 && t < tt.cali2) {
      const s = pop(t, tt.robaron - 0.2) * a * pB;
      if (win(ctx, 140, 500, 800, 420, "hf-prod / secrets", s, { bg: "#0f1428", bar: "#7a1a1f" })) {
        ctx.save(); ctx.translate(540, 710); ctx.scale(s, s); ctx.translate(-540, -710);
        ["AWS_SECRET_KEY=******", "DB_PASSWORD=******", "ADMIN_TOKEN=******", "CI_DEPLOY_KEY=******"].forEach((l, i) => mono(ctx, l, 180, 600 + i * 70, 32, i % 2 ? YEL : CYAN, clamp((t - tt.robaron - i * 0.12) / 0.15)));
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) {
        const p = clamp((t - tt.cred + 0.1 - i * 0.15) / 0.6);
        if (p <= 0) continue;
        keyIcon(ctx, lerp(540, 200 + i * 230, easeOut(p)), lerp(800, 1180, easeOut(p)) - Math.sin(p * Math.PI) * 140, 1.1 * s, i % 2 ? CYAN : YEL, p * 3);
      }
    }
    if (t > tt.cali2 - 0.2) {
      const s = pop(t, tt.cali2 - 0.2) * a;
      photoCard(ctx, "flag", 540, 560, 300, s * 0.9, -0.03);
      const tilt = lerp(0, -0.3, easeInOut(clamp((t - tt.velocidad) / 0.6)));
      scale(ctx, 540, 830, s * 0.95, tilt);
      // OpenAI se sube al platillo de la velocidad
      logoTile(ctx, "openai", 236, 860 - Math.sin(tilt) * 290, 110, pop(t, tt.openai4 - 0.1) * a);
    }
    if (t < tt.robaron - 0.1) pixelTitle(ctx, "HACKEARON", "HUGGING FACE", 200, pop(t, tt.b5) * a, "#ffffff", RED);
    else if (t < tt.cali2 - 0.1) pixelTitle(ctx, "ROBARON", "CREDENCIALES", 200, pop(t, tt.robaron - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "PRISA ANTES", "QUE SEGURIDAD", 200, pop(t, tt.cali2 - 0.1) * a, "#ffffff", RED);
  }

  // ===== 6. CTA =====
  if (t > tt.tu - 0.1) {
    const s13 = pop(t, tt.tu);
    lawsuit(ctx, 290, 800, s13 * 0.8, -0.06);
    ctx.save(); ctx.translate(690, 720); ctx.scale(s13, s13);
    box(ctx, -240, -140, 480, 280, "#f2f4fb", OUT, 8, 12);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-60, 146); ctx.lineTo(-120, 240); ctx.lineTo(10, 146); ctx.fill();
    ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.moveTo(-52, 138); ctx.lineTo(-106, 218); ctx.lineTo(-2, 138); ctx.fill();
    ctx.restore();
    ptxt(ctx, "¿QUIEN", 690, 680, 56 * s13, "#2b3358");
    ptxt(ctx, "PAGA?", 690, 770, 76 * s13, RED);
    chip(ctx, "COMENTA", 540, 1040, pop(t, tt.pagar), YEL, OUT, 30);
    if (t > tt.sigueme - 0.1) chip(ctx, "SIGUEME  @noticiasde.ia", 540, 1170, pop(t, tt.sigueme), YEL, OUT, 34);
    pixelTitle(ctx, "¿QUIEN DEBERIA", "PAGAR ESTO?", 200, s13, "#ffffff", YEL);
  }

  // ===== mascota (entra con el gancho ya en pantalla) =====
  if (t >= tt.veces - 0.3) {
    const inP = easeOut(clamp((t - tt.veces + 0.3) / 0.5));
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
    else if (t > tt.b4 && t < tt.segun) g = GEST.shrug(t);
    else if ([tt.cali1, tt.bonta, tt.jaula, tt.bestia, tt.n27, tt.hf, tt.velocidad].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    const big = t > tt.tu ? easeOut(fade(t, tt.tu, 0.5)) : 0;
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow - big * 60, y: GROUND + 8, s: 0.2 + big * 0.07, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.9 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.22 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadCaliImgs = () =>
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
export { img as caliImg, photoCard as caliPhoto, logoTile, lawsuit, cage, gavel, tower };

export const CaliReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`700 22px ${SANS}`), loadCaliImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/cali.wav")} /> : null}
    </AbsoluteFill>
  );
};
