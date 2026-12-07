// Reel "¿Batman es una clase o un objeto?" (2026-11-08). Estilo de la referencia Dej1vdLxXoo (pixel art, título
// arriba, código debajo, escena abajo) llevado a Gotham. Pista visual sin subtítulos ni SFX: eso se monta en Edits.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H, clamp, lerp, easeOut, rng, rr, glow, shake } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { BATMAN, ROBIN, BATGIRL, JOKER, drawSprite, Sprite } from "./sprites";
import WORDS from "../words.json";

type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

// A("palabra", n) = inicio de la n-ésima vez que se dice (admite "a|b")
export const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 2.2;

const GROUND = 1400;
const PX = 12;
const YEL = "#FFD23F";
const MONO = "JetBrains Mono";
const PIX = "Silkscreen";

const pop = (t: number, t0: number, d = 0.45) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.3) => clamp((t - t0) / d);

// ---------- tiempos anclados a la voz ----------
const T = () => ({
  b2: A("empecemos"),
  plano: A("plano", 1),
  nombre: A("nombre"),
  vida: A("vida", 1),
  gadget: A("gadget"),
  luchar: A("luchar"),
  patrulla: A("patrulla"),
  b3: A("para", 1),
  nw: A("new"),
  paren: A("parentesis"),
  batmanVal: A("batman", 2),
  cien: A("cien", 1),
  batarang: A("batarang"),
  robin: A("robin", 1),
  batgirl: A("batgirl", 1),
  b4: A("pregunta"),
  joker: A("joker"),
  sesenta: A("sesenta|60"),
  siguen: A("siguen"),
  vuele: A("vuele"),
  error: A("error"),
  si: A("si", 1),
  b5: A("asi"),
  objetoFin: A("objeto", 3),
  claseFin: A("clase", 4),
  calle: A("calle", 2),
  concepto: A("concepto"),
  sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;

// ---------- fondo: Gotham de noche, cambia por bloque ----------
export const SKIES: [string, string, string][] = [
  ["#141a3a", "#3a2a66", "#7a4a8c"], // azotea, batseñal (bloques 1–2)
  ["#10213a", "#2a3f6e", "#c27a3a"], // calle con farolas ámbar (bloque 3)
  ["#0e1a1c", "#1f3a33", "#5a8c4a"], // callejón del Joker, verde (bloque 4)
  ["#151b3d", "#3b3a7a", "#e0905a"], // amanecer en la azotea (bloque 5)
];
const buildings = (() => {
  const r = rng(7);
  const far: { x: number; w: number; h: number }[] = [];
  const near: { x: number; w: number; h: number; win: boolean[] }[] = [];
  for (let x = -40; x < W + 80; ) {
    const w = 60 + r() * 90;
    far.push({ x, w, h: 260 + r() * 330 });
    x += w + 6;
  }
  for (let x = -60; x < W + 80; ) {
    const w = 110 + r() * 120;
    const win: boolean[] = [];
    for (let i = 0; i < 80; i++) win.push(r() < 0.42);
    near.push({ x, w, h: 180 + r() * 260, win });
    x += w + 14;
  }
  return { far, near };
})();

export const MOON = { x: 860, y: 980 };
export const drawSky = (ctx: Ctx, pal: [string, string, string], t: number, signal: number, alpha: number) => {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, pal[0]);
  g.addColorStop(0.62, pal[1]);
  g.addColorStop(1, pal[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // estrellas pixel
  const r = rng(3);
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * 900, tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * tw})`;
    ctx.fillRect(Math.round(x / 6) * 6, Math.round(y / 6) * 6, 6, 6);
  }
  // luna pixel
  const mx = MOON.x, my = MOON.y;
  ctx.fillStyle = "rgba(255,240,200,0.15)";
  ctx.beginPath(); ctx.arc(mx, my, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f6ecc8";
  for (let yy = -66; yy <= 66; yy += 12)
    for (let xx = -66; xx <= 66; xx += 12) if (xx * xx + yy * yy < 66 * 66) ctx.fillRect(mx + xx, my + yy, 12, 12);
  ctx.fillStyle = "#e2d4a8";
  [[-24, -12], [12, 24], [24, -36]].forEach(([a, b]) => ctx.fillRect(mx + a, my + b, 24, 12));
  // batseñal en las nubes
  if (signal > 0) {
    const sx = 300 + Math.sin(t * 0.6) * 30, sy = 1000;
    ctx.save();
    ctx.globalAlpha *= signal;
    const beam = ctx.createLinearGradient(160, GROUND, sx, sy);
    beam.addColorStop(0, "rgba(255,236,160,0.0)");
    beam.addColorStop(1, "rgba(255,236,160,0.22)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(150, GROUND); ctx.lineTo(sx - 95, sy + 10); ctx.lineTo(sx + 95, sy - 10); ctx.lineTo(190, GROUND); ctx.fill();
    ctx.fillStyle = "rgba(255,236,160,0.55)";
    ctx.beginPath(); ctx.ellipse(sx, sy, 110, 62, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(20,22,34,0.9)";
    batShape(ctx, sx, sy, 0.9);
    ctx.restore();
  }
  // edificios lejanos y cercanos (pixel, con ventanas ámbar)
  const drift = Math.sin(t * 0.25) * 8;
  for (const b of buildings.far) {
    ctx.fillStyle = "rgba(14,16,34,0.55)";
    ctx.fillRect(Math.round(b.x + drift * 0.5), GROUND - b.h - 140, b.w, b.h + 140);
  }
  for (const b of buildings.near) {
    const x = Math.round(b.x + drift);
    const top = GROUND - b.h;
    ctx.fillStyle = "#0d1020";
    ctx.fillRect(x, top, b.w, b.h);
    let i = 0;
    for (let yy = top + 24; yy < GROUND - 30; yy += 34)
      for (let xx = x + 14; xx < x + b.w - 20; xx += 30) {
        if (b.win[i++ % b.win.length]) {
          const fl = 0.7 + 0.3 * Math.sin(t * 1.3 + i);
          ctx.fillStyle = `rgba(255,190,90,${0.55 * fl})`;
          ctx.fillRect(xx, yy, 14, 18);
        }
      }
  }
  ctx.restore();
};

export const batShape = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(8, -26); ctx.lineTo(12, -12);
  ctx.quadraticCurveTo(40, -30, 80, -8);
  ctx.quadraticCurveTo(60, 0, 58, 18);
  ctx.quadraticCurveTo(44, 6, 30, 20);
  ctx.quadraticCurveTo(16, 8, 0, 30);
  ctx.quadraticCurveTo(-16, 8, -30, 20);
  ctx.quadraticCurveTo(-44, 6, -58, 18);
  ctx.quadraticCurveTo(-60, 0, -80, -8);
  ctx.quadraticCurveTo(-40, -30, -12, -12);
  ctx.lineTo(-8, -26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

export const drawGround = (ctx: Ctx, block: number) => {
  // azotea / acera de ladrillo pixel
  const tops = ["#3a3f55", "#4a4a52", "#2f3a33", "#3a3f55"];
  ctx.fillStyle = tops[block];
  ctx.fillRect(0, GROUND, W, 26);
  ctx.fillStyle = "#1b1e2a";
  ctx.fillRect(0, GROUND + 26, W, H - GROUND);
  const r = rng(11);
  for (let y = GROUND + 34; y < H; y += 30)
    for (let x = ((y / 30) % 2) * 30 - 30; x < W; x += 60) {
      ctx.fillStyle = r() < 0.5 ? "#232737" : "#20232f";
      ctx.fillRect(x + 3, y, 54, 26);
    }
  // degradado oscuro abajo para los subtítulos de Edits
  const g = ctx.createLinearGradient(0, GROUND + 40, 0, H);
  g.addColorStop(0, "rgba(10,10,20,0)");
  g.addColorStop(1, "rgba(10,10,20,0.6)");
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND + 40, W, H - GROUND);
};

export const rain = (ctx: Ctx, t: number, amt: number) => {
  if (amt <= 0) return;
  const r = rng(21);
  ctx.save();
  ctx.fillStyle = `rgba(180,200,255,${0.22 * amt})`;
  for (let i = 0; i < 90; i++) {
    const x0 = r() * (W + 200);
    const sp = 900 + r() * 500;
    const y = ((r() * H + t * sp) % (GROUND + 80)) - 60;
    const x = x0 - (y * 0.12);
    ctx.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, 4, 22);
  }
  ctx.restore();
};

// ---------- título pixel (2 líneas) ----------
export const pixelTitle = (ctx: Ctx, l1: string, l2: string, y: number, s: number, c1 = "#ffffff", c2 = YEL) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(W / 2, y + 60);
  ctx.scale(s, s);
  ctx.translate(-W / 2, -(y + 60));
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const line = (txt: string, yy: number, size: number, col: string) => {
    let sz = size;
    ctx.font = `700 ${sz}px ${PIX}`;
    while (ctx.measureText(txt).width > 960 && sz > 40) { sz -= 4; ctx.font = `700 ${sz}px ${PIX}`; }
    ctx.lineJoin = "miter";
    ctx.fillStyle = "#0b0d14";
    ctx.fillText(txt, W / 2 + 7, yy + 7);
    ctx.strokeStyle = "#0b0d14";
    ctx.lineWidth = 14;
    ctx.strokeText(txt, W / 2, yy);
    ctx.fillStyle = col;
    ctx.fillText(txt, W / 2, yy);
  };
  line(l1, y + 70, 84, c1);
  line(l2, y + 160, 84, c2);
  ctx.restore();
};

// ---------- tarjeta de código ----------
const KW = new Set(["class", "int", "void", "new", "String"]);
export const codeLine = (ctx: Ctx, s: string, x: number, y: number, size: number, chars = 9999) => {
  ctx.font = `500 ${size}px ${MONO}`;
  const cw = ctx.measureText("M").width;
  let i = 0;
  const shown = s.slice(0, chars);
  const tokens = shown.match(/\/\/.*$|"[^"]*"?|[A-Za-z_]+|\d+|\s+|./g) ?? [];
  let col = 0;
  for (const tk of tokens) {
    let c = "#e6ebff";
    if (tk.startsWith("//")) c = "#8a95b8";
    else if (tk.startsWith('"')) c = "#a6e36b";
    else if (KW.has(tk)) c = "#ff8a3d";
    else if (tk === "SuperHeroe") c = "#5ec8ff";
    else if (/^\d+$/.test(tk)) c = YEL;
    else if (/^(batman|robin|batgirl)$/.test(tk)) c = "#ffffff";
    if (tk.startsWith("//") && tk.includes("error")) c = "#ff5a5a";
    ctx.fillStyle = c;
    ctx.fillText(tk, x + col * cw, y);
    col += tk.length;
    i++;
  }
  return cw;
};

type Code = { lines: string[]; typed?: number[]; hl?: number; hlColor?: string };
const codeCard = (ctx: Ctx, code: Code, t: number, y: number, appear: number) => {
  if (appear <= 0) return;
  const size = 29;
  const lh = 44;
  const h = code.lines.length * lh + 36;
  ctx.save();
  ctx.globalAlpha = appear;
  ctx.translate(0, (1 - appear) * 30);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, 58, y + 10, 972, h, 10); ctx.fill();
  ctx.fillStyle = "#0d1222";
  rr(ctx, 50, y, 980, h, 10); ctx.fill();
  ctx.strokeStyle = "#2c3657";
  ctx.lineWidth = 5;
  rr(ctx, 50, y, 980, h, 10); ctx.stroke();
  ctx.textBaseline = "middle";
  code.lines.forEach((ln, i) => {
    const ly = y + 18 + lh * i + lh / 2;
    if (code.hl === i) {
      ctx.fillStyle = code.hlColor ?? "rgba(255,210,63,0.18)";
      ctx.fillRect(56, ly - lh / 2 + 2, 968, lh - 4);
      ctx.fillStyle = code.hlColor ? "#ff5a5a" : YEL;
      ctx.fillRect(56, ly - lh / 2 + 2, 7, lh - 4);
    }
    const typed = code.typed?.[i];
    const cw = codeLine(ctx, ln, 80, ly, size, typed ?? 9999);
    if (typed !== undefined && typed < ln.length && typed >= 0 && Math.floor(t * 3) % 2 === 0) {
      ctx.fillStyle = "#e6ebff";
      ctx.fillRect(80 + typed * cw, ly - 16, 14, 32);
    }
  });
  ctx.restore();
  return h;
};

// ---------- piezas de la escena ----------
export const chip = (ctx: Ctx, txt: string, x: number, y: number, s: number, bg = "#11162a", fg = "#ffffff", size = 26) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.font = `700 ${size}px ${PIX}`;
  const w = ctx.measureText(txt).width + 30;
  const h = size + 20;
  ctx.fillStyle = "#0b0d14";
  ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = "#0b0d14";
  ctx.lineWidth = 4;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(txt, 0, 2);
  ctx.restore();
};

export const blueprint = (ctx: Ctx, x: number, y: number, s: number, t: number, crossed: number) => {
  if (s <= 0) return;
  const w = 190, h = 250;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#0b0d14";
  ctx.fillRect(-w / 2 - 6, -h - 6, w + 12, h + 12);
  ctx.fillStyle = "#1f5fb8";
  ctx.fillRect(-w / 2, -h, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  for (let gx = -w / 2 + 19; gx < w / 2; gx += 19) { ctx.beginPath(); ctx.moveTo(gx, -h); ctx.lineTo(gx, 0); ctx.stroke(); }
  for (let gy = -h + 19; gy < 0; gy += 19) { ctx.beginPath(); ctx.moveTo(-w / 2, gy); ctx.lineTo(w / 2, gy); ctx.stroke(); }
  // silueta de héroe en líneas blancas
  ctx.globalAlpha = 0.9;
  drawSprite(ctx, BATMAN, 0, -18, 8.5, { tint: "rgba(220,240,255,0.55)" });
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "#dff0ff";
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(-w / 2 + 10, -h + 10, w - 20, h - 20);
  ctx.setLineDash([]);
  if (crossed > 0) {
    ctx.strokeStyle = "#e8333d";
    ctx.lineWidth = 16;
    ctx.lineCap = "square";
    const k = crossed;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -h + 10); ctx.lineTo(lerp(-w / 2 + 10, w / 2 - 10, k), lerp(-h + 10, -10, k)); ctx.stroke();
    if (k > 0.5) {
      const k2 = (k - 0.5) * 2;
      ctx.beginPath(); ctx.moveTo(w / 2 - 10, -h + 10); ctx.lineTo(lerp(w / 2 - 10, -w / 2 + 10, k2), lerp(-h + 10, -10, k2)); ctx.stroke();
    }
  }
  ctx.restore();
  chip(ctx, "class SuperHeroe", x, y + 24 * s, s * 0.8, "#11162a", "#5ec8ff", 22);
};

export const hpBar = (ctx: Ctx, x: number, y: number, hp: number, s: number, flash: number) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const w = 130;
  ctx.fillStyle = "#0b0d14";
  ctx.fillRect(-w / 2 - 4, -14, w + 8, 28);
  ctx.fillStyle = "#3a1d24";
  ctx.fillRect(-w / 2, -10, w, 20);
  ctx.fillStyle = hp > 70 ? "#47d16a" : "#f2a43a";
  ctx.fillRect(-w / 2, -10, (w * hp) / 100, 20);
  if (flash > 0) { ctx.fillStyle = `rgba(255,60,60,${flash})`; ctx.fillRect(-w / 2, -10, w, 20); }
  ctx.font = `700 22px ${PIX}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0b0d14";
  ctx.fillText(`vida ${Math.round(hp)}`, 2, 2);
  ctx.fillStyle = "#fff";
  ctx.fillText(`vida ${Math.round(hp)}`, 0, 0);
  ctx.restore();
};

const hero = (
  ctx: Ctx,
  sp: Sprite,
  name: string,
  x: number,
  t: number,
  t0: number,
  o: { hp?: number; hpShow?: number; flash?: number; jump?: number; gadget?: string; gadgetShow?: number; flip?: boolean; dx?: number },
) => {
  const s = pop(t, t0, 0.5);
  if (s <= 0) return;
  const breathe = Math.sin(t * 2.4 + x) * 2;
  const y = GROUND - (o.jump ?? 0);
  ctx.save();
  // humo pixel al aparecer
  const p = clamp((t - t0) / 0.6);
  if (p < 1) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rr2 = 40 + p * 120;
      ctx.fillStyle = `rgba(230,230,255,${0.6 * (1 - p)})`;
      ctx.fillRect(x + Math.cos(a) * rr2 - 10, GROUND - 110 + Math.sin(a) * rr2 * 0.7 - 10, 20, 20);
    }
  }
  ctx.translate(x + (o.dx ?? 0), y);
  ctx.scale(s, s);
  ctx.translate(-x - (o.dx ?? 0), -y);
  drawSprite(ctx, sp, x + (o.dx ?? 0), y + breathe * 0, PX, { flip: o.flip });
  ctx.restore();
  const top = GROUND - 22 * PX - (o.jump ?? 0);
  chip(ctx, name, x + (o.dx ?? 0), top - 34, s * 0.82, "#11162a", "#ffffff", 22);
  if (o.hpShow) hpBar(ctx, x + (o.dx ?? 0), top - 82, o.hp ?? 100, o.hpShow, o.flash ?? 0);
  if (o.gadget && o.gadgetShow) chip(ctx, o.gadget, x + (o.dx ?? 0), GROUND + 50, o.gadgetShow * 0.75, "#2a2140", YEL, 22);
};

const comment = (ctx: Ctx, txt: string, s: number) => {
  if (s <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(s);
  ctx.font = `500 28px ${MONO}`;
  const w = ctx.measureText(txt).width + 50;
  const x = W / 2 - w / 2, y = GROUND + 235;
  ctx.fillStyle = "rgba(8,10,20,0.85)";
  ctx.fillRect(x, y, w, 56);
  ctx.strokeStyle = "#47d16a";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, 56);
  ctx.fillStyle = "#9fe6b0";
  ctx.textBaseline = "middle";
  ctx.fillText(txt, x + 25, y + 30);
  ctx.restore();
};

export const questionBlock = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  const b = Math.sin(t * 5) * 6;
  ctx.save();
  ctx.translate(x, y + b);
  ctx.scale(s, s);
  ctx.fillStyle = "#0b0d14"; ctx.fillRect(-38, -38, 76, 76);
  ctx.fillStyle = YEL; ctx.fillRect(-32, -32, 64, 64);
  ctx.fillStyle = "#c98a12"; ctx.fillRect(-32, 22, 64, 10); ctx.fillRect(22, -32, 10, 64);
  ctx.font = `700 50px ${PIX}`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#0b0d14";
  ctx.fillText("?", 2, 2);
  ctx.restore();
};

const errorConsole = (ctx: Ctx, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(W / 2, 865);
  ctx.scale(s, s);
  const w = 760, h = 110;
  ctx.fillStyle = "#0b0d14"; ctx.fillRect(-w / 2 + 8, -h / 2 + 8, w, h);
  ctx.fillStyle = "#1a0b10"; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = "#ff4a4a"; ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.font = `700 22px ${PIX}`; ctx.fillStyle = "#ff8a8a"; ctx.textBaseline = "middle";
  ctx.fillText("javac", -w / 2 + 22, -h / 2 + 24);
  ctx.font = `700 34px ${MONO}`; ctx.fillStyle = "#ff5a5a";
  ctx.textAlign = "center";
  ctx.fillText("error: cannot find symbol", 0, 16);
  ctx.restore();
};

// ---------- composición ----------
const draw = (ctx: Ctx, t: number, tt: TT) => {
  const block = t < tt.b2 ? 0 : t < tt.b3 ? 1 : t < tt.b4 ? 2 : t < tt.b5 ? 3 : 4;
  const skyIdx = [0, 0, 1, 2, 3][block];
  const blockStart = [0, tt.b2, tt.b3, tt.b4, tt.b5][block];
  const prevSky = [0, 0, 0, 1, 2][block];
  const mix = block === 0 ? 1 : fade(t, blockStart - 0.15, 0.4);

  // cámara que respira + sacudidas
  const sh1 = shake(t, tt.joker + 0.35, 22, 0.5);
  const sh2 = shake(t, tt.error, 16, 0.45);
  const sh3 = shake(t, tt.nw, 10, 0.35);
  ctx.save();
  const z = 1.0 + 0.012 * Math.sin(t * 0.5);
  ctx.translate(W / 2 + sh1.x + sh2.x + sh3.x, H / 2 + sh1.y + sh2.y + sh3.y);
  ctx.scale(z, z);
  ctx.translate(-W / 2, -H / 2);

  const sig = block <= 1 ? 1 : block === 4 ? 1 : 0;
  if (mix < 1) drawSky(ctx, SKIES[prevSky], t, prevSky === 0 ? 1 : 0, 1);
  drawSky(ctx, SKIES[skyIdx], t, sig, mix);
  rain(ctx, t, block === 3 ? 1 : block === 2 ? 0.5 : 0.25);
  drawGround(ctx, skyIdx);
  ctx.restore();

  ctx.save();
  ctx.translate(sh1.x + sh2.x, sh1.y + sh2.y);

  // --- títulos por bloque ---
  const titles: [string, string, number][] = [
    ["¿BATMAN ES", "CLASE U OBJETO?", 0],
    ["LA CLASE", "= EL PLANO", tt.b2],
    ["new", "CREA UN OBJETO", tt.b3],
    ["CADA OBJETO", "SUS PROPIOS DATOS", tt.b4],
    ["CLASE = PLANO", "OBJETO = HÉROE", tt.b5],
  ];
  let tl = titles[block];
  if (block === 3 && t >= tt.vuele) tl = ["SOLO HACE LO", "QUE DICE EL PLANO", tt.vuele];
  pixelTitle(ctx, tl[0], tl[1], 250, block === 0 ? 1 : pop(t, tl[2], 0.4), block === 2 ? YEL : "#ffffff", block === 2 ? "#ffffff" : YEL);

  // --- código por bloque ---
  const CLASS = [
    "class SuperHeroe {",
    "  String nombre;",
    "  int vida;",
    "  String gadget;",
    "  SuperHeroe(...) {...}",
    "  void luchar() {...}",
    "}",
  ];
  const codeY = 500;
  if (block <= 1) {
    let hl: number | undefined;
    if (block === 1) {
      if (t >= tt.luchar) hl = 5; else if (t >= tt.gadget) hl = 3; else if (t >= tt.vida) hl = 2; else if (t >= tt.nombre) hl = 1; else hl = 0;
      if (t >= tt.patrulla) hl = undefined;
    }
    codeCard(ctx, { lines: block === 0 ? ["class SuperHeroe { ... }", "", "SuperHeroe batman = ¿?"] : CLASS, hl }, t, codeY, 1);
  } else if (block === 2) {
    const L = [
      "SuperHeroe batman = new SuperHeroe(",
      '    "Batman", 100, "batarang");',
      'SuperHeroe robin = new SuperHeroe("Robin",...);',
      'SuperHeroe batgirl = new SuperHeroe(...);',
    ];
    const ty = (t0: number, n: number) => Math.floor(clamp((t - t0) / 0.9) * n);
    const typed = [ty(tt.b3 + 0.2, L[0].length), ty(tt.paren, L[1].length), ty(tt.robin, L[2].length), ty(tt.batgirl, L[3].length)];
    const hl = t >= tt.batgirl ? 3 : t >= tt.robin ? 2 : t >= tt.paren ? 1 : 0;
    codeCard(ctx, { lines: L, typed, hl }, t, codeY, fade(t, tt.b3, 0.25));
  } else if (block === 3) {
    const L = [
      "batman  = new SuperHeroe(...);",
      "robin   = new SuperHeroe(...);",
      "batgirl = new SuperHeroe(...);",
      "batman.vida -= 40;  // solo batman",
      "batman.volar();     // error",
    ];
    const ty = (t0: number, n: number) => (t < t0 ? -1 : Math.floor(clamp((t - t0) / 0.7) * n));
    const typed = [999, 999, 999, ty(tt.joker, L[3].length), ty(tt.vuele, L[4].length)];
    const lines = L.map((l, i) => (typed[i] < 0 ? "" : l));
    const hl = t >= tt.error ? 4 : t >= tt.vuele ? 4 : t >= tt.joker ? 3 : undefined;
    codeCard(ctx, { lines, typed: typed.map((x) => (x < 0 ? 0 : x)), hl, hlColor: t >= tt.error ? "rgba(255,70,70,0.2)" : undefined }, t, codeY, fade(t, tt.b4, 0.25));
  } else {
    const L = [
      "class SuperHeroe {...}  // plano",
      "",
      "batman  = new SuperHeroe(...); // objeto",
      "robin   = new SuperHeroe(...); // objeto",
      "batgirl = new SuperHeroe(...); // objeto",
    ];
    const hl = t >= tt.claseFin ? 0 : t >= tt.objetoFin ? 2 : undefined;
    codeCard(ctx, { lines: L, hl }, t, codeY, fade(t, tt.b5, 0.25));
  }

  // --- escena ---
  const heroX = [410, 615, 815];
  if (block === 0) {
    // gancho: Batman con bloque "?" y dos opciones flotando
    drawSprite(ctx, BATMAN, 540, GROUND, 14);
    questionBlock(ctx, 540, GROUND - 22 * 14 - 80, 1, t);
    const f = Math.sin(t * 3) * 6;
    chip(ctx, "¿class?", 230, 1180 + f, 1, "#11162a", "#5ec8ff", 30);
    chip(ctx, "¿objeto?", 850, 1180 - f, 1, "#11162a", YEL, 30);
  }
  if (block === 1) {
    // plano grande en el centro, chips de lo que tiene y lo que sabe hacer
    const s = pop(t, tt.b2, 0.5);
    blueprint(ctx, 540, GROUND - 10, s * 1.25, t, t >= tt.patrulla ? fade(t, tt.patrulla, 0.5) : 0);
    const ch: [string, number][] = [["nombre", tt.nombre], ["vida", tt.vida], ["gadget", tt.gadget], ["luchar()", tt.luchar]];
    ch.forEach(([txt, t0], i) => {
      const left = i % 2 === 0;
      chip(ctx, txt, left ? 220 : 860, 1130 + Math.floor(i / 2) * 120, pop(t, t0), i === 3 ? "#5a2a12" : "#11162a", i === 3 ? "#ffb070" : "#ffffff", 30);
    });
    if (t >= tt.patrulla) chip(ctx, "un plano no se mueve", 540, 1030, pop(t, tt.patrulla + 0.4), "#e8333d", "#ffffff", 26);
    comment(ctx, "// clase = plano", fade(t, tt.plano));
  }
  if (block >= 2) {
    // el plano se queda a la izquierda (sale en el bloque 4 para dejar sitio)
    const bpOut = block === 3 ? fade(t, tt.b4, 0.4) : 0;
    const bpIn = block === 4 ? pop(t, tt.b5, 0.5) : 1;
    const bpX = block === 2 ? lerp(540, 170, easeOut(fade(t, tt.b3, 0.5))) : 170 - bpOut * 300;
    const bpS = block === 2 ? lerp(1.25, 0.95, easeOut(fade(t, tt.b3, 0.5))) : 0.95;
    if (block !== 3 || bpOut < 1) blueprint(ctx, bpX, GROUND - 10, bpS * (block === 4 ? bpIn : 1), t, 0);
    // rayo de "new" del plano a Batman
    if (block === 2 && t >= tt.nw && t < tt.nw + 0.7) {
      const p = clamp((t - tt.nw) / 0.5);
      ctx.save();
      ctx.fillStyle = YEL;
      for (let i = 0; i < 8; i++) {
        const xx = lerp(260, heroX[0], (i / 8) * p);
        ctx.fillRect(xx, GROUND - 130 + Math.sin(i * 1.7) * 10, 18, 18);
      }
      ctx.restore();
    }
    // Batman
    const batT0 = block === 2 ? tt.nw + 0.35 : -10;
    const hit = block >= 3 ? clamp((t - tt.joker - 0.35) / 0.5) : 0;
    const hp = block === 3 ? lerp(100, 60, hit) : block === 4 ? 60 : 100;
    const flash = block === 3 && t > tt.joker + 0.35 && t < tt.joker + 0.9 ? 0.6 * Math.abs(Math.sin(t * 30)) : 0;
    let jump = 0;
    if (block === 3 && t >= tt.vuele && t < tt.vuele + 0.9) jump = Math.sin(clamp((t - tt.vuele) / 0.9) * Math.PI) * 90;
    const knock = block === 3 ? Math.sin(clamp((t - tt.joker - 0.35) / 0.4) * Math.PI) * 30 : 0;
    const showStats = block === 2 ? fade(t, tt.cien, 0.3) : 1;
    hero(ctx, BATMAN, "batman", heroX[0], t, batT0, { hp, hpShow: showStats, flash, jump, dx: knock, gadget: "batarang", gadgetShow: block === 2 ? fade(t, tt.batarang, 0.3) : 1 });
    if (block === 2 && t >= tt.nw + 0.5) chip(ctx, "OBJETO", heroX[0] + 90, GROUND - 22 * PX - 150, pop(t, tt.nw + 0.6), "#ff8a3d", "#0b0d14", 22);
    const robT0 = block === 2 ? tt.robin : -10;
    const bgT0 = block === 2 ? tt.batgirl : -10;
    hero(ctx, ROBIN, "robin", heroX[1], t, robT0, { hp: 100, hpShow: block === 2 ? fade(t, tt.robin + 0.3) : 1, gadget: "baston", gadgetShow: 1 });
    hero(ctx, BATGIRL, "batgirl", heroX[2], t, bgT0, { hp: 100, hpShow: block === 2 ? fade(t, tt.batgirl + 0.3) : 1, gadget: "gancho", gadgetShow: 1 });
    if (block === 3 && t >= tt.siguen) chip(ctx, "los otros: intactos", (heroX[1] + heroX[2]) / 2, 985, pop(t, tt.siguen), "#1d5a2c", "#bff5c8", 26);
    if (block === 3 && t >= tt.vuele && t < tt.error) questionBlock(ctx, heroX[0], GROUND - 22 * PX - 150 - jump, 0.8 * pop(t, tt.vuele), t);
    if (block === 3) errorConsole(ctx, t >= tt.error ? pop(t, tt.error, 0.35) : 0, t);
    // Joker entra por la derecha y golpea
    if (block === 3) {
      // el Joker cae de un salto por la izquierda (donde estaba el plano), golpea y se queda al lado
      const inP = clamp((t - tt.joker + 0.5) / 0.5);
      const punch = clamp((t - tt.joker - 0.1) / 0.25);
      const back = clamp((t - tt.joker - 0.6) / 0.4);
      const jxx = 250 + 15 * punch * (1 - back);
      const jy = (1 - easeOut(inP)) * 700;
      if (t > tt.joker - 0.5) {
        drawSprite(ctx, JOKER, jxx, GROUND - jy, PX);
        chip(ctx, "joker", jxx, GROUND - jy - 22 * PX - 34, 0.82, "#3a1650", "#9cff8a", 22);
        if (t > tt.joker + 0.3 && t < tt.joker + 0.75) {
          ctx.save();
          ctx.font = `700 64px ${PIX}`;
          ctx.textAlign = "center";
          ctx.fillStyle = "#0b0d14";
          ctx.fillText("¡POW!", heroX[0] - 40 + 5, GROUND - 330 + 5);
          ctx.fillStyle = YEL;
          ctx.fillText("¡POW!", heroX[0] - 40, GROUND - 330);
          ctx.restore();
        }
      }
    }
    comment(ctx, block === 2 ? "// new = crear un objeto" : block === 3 ? "// cada objeto, sus propios datos" : "// clase = plano · objeto = heroe", fade(t, blockStart + 0.3));
  }

  // --- mascota pequeña explicando (entra después del gancho) ---
  if (t >= tt.b2 - 0.2) {
    const inP = easeOut(clamp((t - tt.b2 + 0.2) / 0.5));
    const left = false;
    const mx = left ? lerp(-150, 110, easeOut(fade(t, tt.b4, 0.5))) : lerp(1200, 1000, inP);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (block === 4 && t >= tt.sigueme) g = GEST.wave(t);
    else if (block === 4 && t >= tt.concepto) g = GEST.cheer(t);
    else if ([tt.nw, tt.joker, tt.error, tt.patrulla].some((x) => t >= x && t < x + 1.2)) g = GEST.point(t);
    const outP = block === 3 ? 0 : 0;
    ctx.save();
    if (block === 4 && t < tt.b5 + 0.2) ctx.globalAlpha = clamp((t - tt.b5) / 0.2);
    mascot(ctx, { x: block === 4 ? lerp(1200, 1000, easeOut(fade(t, tt.b5, 0.5))) : mx, y: GROUND + 8 - outP, s: 0.2, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: left ? 1 : -1, aura: 0.35, ...g, viento: 0.9 });
    ctx.restore();
  }

  // marca
  ctx.save();
  ctx.font = `700 24px ${PIX}`;
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText("noticiasde.ia", 1022, 484);
  ctx.restore();

  // viñeta + grano
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v;
  ctx.fillRect(-40, -40, W + 80, H + 80);
  ctx.restore();
};

export const BatmanReel: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`),
      document.fonts.load(`500 30px ${MONO}`),
      document.fonts.load(`700 30px ${MONO}`),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, T());
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("voice/voz.wav")} /> : null}
    </AbsoluteFill>
  );
};
