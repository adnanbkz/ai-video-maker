// Reel "La ALU con superhéroes" (2026-11-09), misma serie que Java con Batman. Mismo mundo Gotham 2D que el
// reel de clases (sprites, cielo, títulos pixel, mascota), estilo "firewall": la pantalla cambia cada pocos segundos.
// Pista visual sin subtítulos ni SFX: eso se monta en Edits.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, glow, shake } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { BATMAN, ROBIN, BATGIRL, JOKER, drawSprite, Sprite } from "../batman/sprites";
import { SUPERMAN } from "../heap/sprites2";
import { FLASH } from "./sprites3";
import { MOON, drawSky, drawGround, pixelTitle, chip, SKIES, hpBar, questionBlock, batShape, rain } from "../batman/BatmanReel";
import WORDS from "../words.json";

type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 2.2;

const GROUND = 1400;
const YEL = "#FFD23F";
const OUT = "#0b0d14";
const MONO = "JetBrains Mono";
const PIX = "Silkscreen";
const LX = 365; // pila (izquierda) en pantalla partida
const RX = 800; // edificio de Batman (derecha)

const pop = (t: number, t0: number, d = 0.45) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.3) => clamp((t - t0) / d);

// ---------- tiempos anclados a lo que dice Adnan ----------
const T = () => ({
  miles: A("miles", 1), sumar1: A("sumar", 1), entonces: A("entonces"), multiplica: A("multiplica"),
  b2: A("para", 1), cpu: A("cpu"), batcueva: A("batcueva"),
  batman: A("batman", 1), control: A("control"), lee: A("lee"), instruccion: A("instruccion"), orden1: A("orden", 1),
  registros: A("registros"), cinturon: A("cinturon"), cajitas: A("cajitas"), numeros1: A("numeros", 1),
  alu: A("alu"), aritm: A("aritmetico"), flash1: A("flash", 1), cuentas2: A("cuentas", 2),
  recibe: A("recibe"), tres: A("tres"), numA: A("numero", 1), numB: A("numero", 2), orden2: A("orden", 2),
  suma1: A("suma", 1), resta1: A("resta", 1), and1: A("and", 1), or1: A("or", 1),
  devuelve: A("devuelve"), resultado: A("resultado"), importante: A("importante"), banderitas: A("banderitas"),
  cero1: A("cero", 1), negativo1: A("negativo", 1), desbordado: A("desbordado"), quedate: A("quedate"), vuelven: A("vuelven"),
  b3: A("pero", 1), dentro: A("dentro"), matematicas: A("matematicas"), puertas: A("puertas"),
  interruptores: A("interruptores"), sino: A("si", 1),
  puerta: A("puerta"), and2: A("and", 2), entradas: A("entradas"), xor1: A("xor", 1), distintas: A("distintas"),
  junta: A("junta"), xor2: A("xor", 2), and3: A("and", 3), bits1: A("bits", 1),
  cifra: A("cifra"), llevas: A("llevas"), encadena: A("encadena"), n64: A("64"), siguiente: A("siguiente"),
  gigantes: A("gigantes"), nanosegundo: A("nanosegundo"),
  b4: A("vale"), restar1: A("restar", 1), multiplicar1: A("multiplicar", 1), if1: A("if", 1),
  circuito: A("circuito"), siete: A("7", 1), resuelve: A("resuelve"),
  b5: A("hace", 3), trampas: A("trampas"), restar2: A("restar", 2), vuelta: A("vuelta"), invierte: A("invierte"),
  suma2: A("suma", 2), losuma: A("suma", 3), siete2: A("7", 2), cuatro: A("4"), complemento: A("complemento"),
  multiplicar2: A("multiplicar", 2), desplaza: A("desplaza"), mover: A("mover"), izquierda: A("izquierda"),
  por2: A("multiplicar", 3), gratis: A("gratis"),
  if2: A("if", 2), resta2: A("resta", 2), banderas2: A("banderas", 2), cero2: A("cero", 2), iguales: A("iguales"),
  negativo2: A("negativo", 2), menor: A("menor"),
  video: A("video"), juego: A("juego"), chatgpt: A("chatgpt"), millones2: A("millones", 2), sies: A("sies"),
  concepto: A("pieza"), comentarios: A("comentarios"), sigueme: A("sigueme"),
});
type TT = ReturnType<typeof T>;

// ================= piezas nuevas (ALU) =================
const RED = "#e8333d";
const CYAN = "#5ec8ff";
const GRN = "#47d16a";

// rayo en zigzag
const bolt = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, t: number, a = 1, w = 10, seed = 1) => {
  if (a <= 0) return;
  const r = rng(seed + Math.floor(t * 20));
  const n = 9;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const j = i === 0 || i === n ? 0 : (r() - 0.5) * 50;
    const dx = y1 - y0, dy = x0 - x1, L = Math.hypot(dx, dy) || 1;
    pts.push([lerp(x0, x1, k) + (dx / L) * j, lerp(y0, y1, k) + (dy / L) * j]);
  }
  ctx.save();
  ctx.globalAlpha = a;
  ctx.lineJoin = "miter";
  for (const [lw, col] of [[w + 14, "rgba(255,210,63,0.25)"], [w + 6, OUT], [w, YEL], [w * 0.35, "#fffbe0"]] as [number, string][]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  ctx.restore();
};

// Flash con estelas de velocidad
const flashAt = (ctx: Ctx, x: number, feet: number, px: number, t: number, o: { run?: number; s?: number; flip?: boolean; alpha?: number } = {}) => {
  const s = o.s ?? 1;
  if (s <= 0) return;
  const run = o.run ?? 0;
  if (run > 0) {
    ctx.save();
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = 0.18 * run * (1 - i / 5);
      drawSprite(ctx, FLASH, x - (o.flip ? -1 : 1) * i * 40 * run, feet, px * s, { flip: o.flip, outline: false });
    }
    ctx.restore();
    ctx.fillStyle = `rgba(255,210,63,${0.7 * run})`;
    for (let i = 0; i < 6; i++) {
      const yy = feet - 40 - i * 34 * s * (px / 10);
      const len = 80 + ((i * 53 + Math.floor(t * 12) * 17) % 120);
      ctx.fillRect(o.flip ? x + 60 : x - 60 - len, yy, len, 6);
    }
  }
  heroAt(ctx, FLASH, x, feet, px, { s, flip: o.flip, alpha: o.alpha });
};

// bloque de bits (fichas que giran)
const bits = (ctx: Ctx, b: string, cx: number, cy: number, size: number, o: { flipAt?: (i: number) => number; hl?: (i: number) => number; col?: string; s?: number; alpha?: number; prev?: string } = {}) => {
  const s = o.s ?? 1;
  if (s <= 0) return;
  const n = b.length, gap = size * 0.18, w = n * size + (n - 1) * gap;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.translate(cx, cy); ctx.scale(s, s);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + i * (size + gap);
    const fp = o.flipAt ? o.flipAt(i) : 1; // 0..1 giro
    const sy = Math.abs(Math.cos(fp * Math.PI));
    const ch = fp < 0.5 && o.prev ? o.prev[i] : b[i];
    const on = ch === "1";
    const hl = o.hl ? o.hl(i) : 0;
    ctx.save();
    ctx.translate(x + size / 2, 0); ctx.scale(1, Math.max(0.04, sy));
    ctx.fillStyle = OUT; ctx.fillRect(-size / 2 - 5, -size / 2 - 5, size + 10, size + 10);
    ctx.fillStyle = on ? (o.col ?? YEL) : "#26304d";
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(-size / 2, -size / 2, size, 6);
    if (hl > 0) { ctx.strokeStyle = `rgba(255,255,255,${hl})`; ctx.lineWidth = 6; ctx.strokeRect(-size / 2 - 9, -size / 2 - 9, size + 18, size + 18); }
    ctx.font = `700 ${Math.round(size * 0.62)}px ${PIX}`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = on ? OUT : "#8fa0d0";
    ctx.fillText(ch, 0, 3);
    ctx.restore();
  }
  ctx.restore();
};

// texto pixel suelto con sombra
const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center") => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${PIX}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(s, x + 5, y + 5);
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(6, size * 0.14); ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
};

// símbolo de la ALU (la "V" de los esquemas)
const aluV = (ctx: Ctx, cx: number, cy: number, s: number, t: number, glowA = 0) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  const poly = (d: number) => {
    ctx.beginPath();
    ctx.moveTo(-230 - d, -140 - d); ctx.lineTo(-40, -140 - d); ctx.lineTo(0, -90 + d * 0.5); ctx.lineTo(40, -140 - d);
    ctx.lineTo(230 + d, -140 - d); ctx.lineTo(110 + d * 0.6, 140 + d); ctx.lineTo(-110 - d * 0.6, 140 + d); ctx.closePath();
  };
  if (glowA > 0) { ctx.fillStyle = `rgba(255,210,63,${0.25 * glowA})`; poly(26); ctx.fill(); }
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.save(); ctx.translate(10, 10); poly(8); ctx.fill(); ctx.restore();
  ctx.fillStyle = OUT; poly(8); ctx.fill();
  const g = ctx.createLinearGradient(0, -140, 0, 140);
  g.addColorStop(0, "#c8242c"); g.addColorStop(1, "#7e1218");
  ctx.fillStyle = g; poly(0); ctx.fill();
  // rayo en el centro
  ctx.fillStyle = OUT;
  ctx.beginPath(); ctx.moveTo(14, -60); ctx.lineTo(-38, 22); ctx.lineTo(-2, 22); ctx.lineTo(-18, 92); ctx.lineTo(42, 0); ctx.lineTo(6, 0); ctx.lineTo(26, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = YEL;
  ctx.beginPath(); ctx.moveTo(14, -52); ctx.lineTo(-30, 16); ctx.lineTo(4, 16); ctx.lineTo(-10, 78); ctx.lineTo(34, 6); ctx.lineTo(0, 6); ctx.lineTo(20, -52); ctx.closePath(); ctx.fill();
  ctx.font = `700 40px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe9a8"; ctx.fillText("ALU", 0, 116);
  ctx.restore();
};

// banderita (Z, N, C, V)
const flag = (ctx: Ctx, x: number, yb: number, letter: string, raise: number, col: string, wave = 0, t = 0) => {
  if (raise <= 0) return;
  ctx.save();
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, yb - 190, 12, 190);
  ctx.fillStyle = "#cfd6ea"; ctx.fillRect(x - 3, yb - 188, 6, 186);
  const fy = yb - 50 - 130 * easeOut(raise);
  const wv = Math.sin(t * 9) * 6 * wave;
  ctx.fillStyle = OUT;
  ctx.beginPath(); ctx.moveTo(x, fy - 6); ctx.lineTo(x + 96, fy - 6 + wv); ctx.lineTo(x + 80, fy + 30); ctx.lineTo(x + 96, fy + 66 - wv); ctx.lineTo(x, fy + 66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x + 4, fy); ctx.lineTo(x + 84, fy + wv); ctx.lineTo(x + 70, fy + 30); ctx.lineTo(x + 84, fy + 60 - wv); ctx.lineTo(x + 4, fy + 60); ctx.closePath(); ctx.fill();
  ctx.font = `700 34px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(letter, x + 36, fy + 32);
  ctx.restore();
};

// lámpara 0/1
const lamp = (ctx: Ctx, x: number, y: number, on: number, r = 26) => {
  ctx.save();
  if (on > 0.5) glow(ctx, x, y, r * 3, "rgba(255,210,63,0.6)", 1);
  ctx.fillStyle = OUT; ctx.fillRect(x - r - 5, y - r - 5, 2 * r + 10, 2 * r + 10);
  ctx.fillStyle = on > 0.5 ? YEL : "#2a3352"; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.font = `700 ${Math.round(r * 1.1)}px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = on > 0.5 ? OUT : "#8fa0d0"; ctx.fillText(on > 0.5 ? "1" : "0", x, y + 2);
  ctx.restore();
};

// puerta lógica: caja con dos entradas y una salida
const gate = (ctx: Ctx, kind: string, cx: number, cy: number, s: number, a: number, b: number, col: string) => {
  if (s <= 0) return;
  const out = kind === "AND" ? (a && b ? 1 : 0) : a !== b ? 1 : 0;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  // cables
  ctx.fillStyle = OUT;
  ctx.fillRect(-250, -62, 140, 16); ctx.fillRect(-250, 46, 140, 16); ctx.fillRect(110, -8, 140, 16);
  ctx.fillStyle = a ? YEL : "#3a4466"; ctx.fillRect(-246, -58, 136, 8);
  ctx.fillStyle = b ? YEL : "#3a4466"; ctx.fillRect(-246, 50, 136, 8);
  ctx.fillStyle = out ? YEL : "#3a4466"; ctx.fillRect(110, -4, 136, 8);
  // cuerpo
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(-110 + 10, -110 + 10, 220, 220);
  ctx.fillStyle = OUT; ctx.fillRect(-116, -116, 232, 232);
  ctx.fillStyle = col; ctx.fillRect(-110, -110, 220, 220);
  ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(-110, -110, 220, 14);
  ctx.font = `700 54px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(kind, 0, 4);
  ctx.restore();
  lamp(ctx, cx - 280 * s, cy - 54 * s, a, 28 * s);
  lamp(ctx, cx - 280 * s, cy + 54 * s, b, 28 * s);
  lamp(ctx, cx + 280 * s, cy, out, 34 * s);
};

// cinturón con cajitas (registros)
const belt = (ctx: Ctx, cx: number, cy: number, s: number, vals: string[], t: number, hl = -1, popT: (i: number) => number = () => 1) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-470, -36, 940, 72);
  ctx.fillStyle = "#b8901f"; ctx.fillRect(-466, -30, 932, 60);
  ctx.fillStyle = "#e9c240"; ctx.fillRect(-466, -30, 932, 10);
  // hebilla
  ctx.fillStyle = OUT; ctx.fillRect(-56, -56, 112, 112);
  ctx.fillStyle = YEL; ctx.fillRect(-48, -48, 96, 96);
  ctx.fillStyle = OUT; batShape(ctx, 0, 0, 0.42);
  ctx.restore();
  vals.forEach((v, i) => {
    const k = popT(i);
    if (k <= 0) return;
    const x = cx + (i < 2 ? -400 + i * 170 : 230 + (i - 2) * 170) * s;
    ctx.save();
    ctx.translate(x, cy + 6 * s); ctx.scale(s * k, s * k);
    const up = hl === i ? -24 - 6 * Math.sin(t * 8) : 0;
    ctx.translate(0, up);
    ctx.fillStyle = OUT; ctx.fillRect(-70, -80, 140, 150);
    ctx.fillStyle = hl === i ? "#ffe27a" : "#e0b34a"; ctx.fillRect(-64, -74, 128, 138);
    ctx.fillStyle = "#8a6420"; ctx.fillRect(-64, -74, 128, 30);
    ctx.font = `700 22px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff3c4"; ctx.fillText(`R${i + 1}`, 0, -58);
    ctx.font = `700 52px ${PIX}`; ctx.fillStyle = OUT; ctx.fillText(v, 0, 10);
    ctx.restore();
  });
};

// chip de CPU con patitas
const cpuChip = (ctx: Ctx, cx: number, cy: number, size: number, t: number, s = 1, core = 0) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  const h = size / 2;
  ctx.fillStyle = "#9aa3b8";
  for (let i = 0; i < 8; i++) {
    const p = -h + 40 + i * ((size - 80) / 7);
    ctx.fillRect(p - 10, -h - 46, 20, 46); ctx.fillRect(p - 10, h, 20, 46);
    ctx.fillRect(-h - 46, p - 10, 46, 20); ctx.fillRect(h, p - 10, 46, 20);
  }
  ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(-h + 14, -h + 14, size, size);
  ctx.fillStyle = OUT; ctx.fillRect(-h - 6, -h - 6, size + 12, size + 12);
  ctx.fillStyle = "#1c2236"; ctx.fillRect(-h, -h, size, size);
  ctx.fillStyle = "#2a3150"; ctx.fillRect(-h + 30, -h + 30, size - 60, size - 60);
  // pistas que se encienden
  const r = rng(3);
  for (let i = 0; i < 14; i++) {
    const y = -h + 50 + r() * (size - 100), x0 = -h + 40, len = 60 + r() * (size - 160);
    const on = (Math.sin(t * 6 + i * 1.7) + 1) / 2;
    ctx.fillStyle = `rgba(94,200,255,${0.15 + 0.5 * on})`;
    ctx.fillRect(x0 + r() * 40, y, len, 5);
  }
  if (core > 0) {
    ctx.fillStyle = `rgba(232,51,61,${core})`; ctx.fillRect(-70, -70, 140, 140);
    ctx.fillStyle = `rgba(255,210,63,${core})`; ctx.font = `700 40px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("ALU", 0, 4);
  }
  ctx.restore();
};

// calculadora que solo tiene "+"
const calc = (ctx: Ctx, cx: number, cy: number, s: number, t: number, press: number, mult: number) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(-170, -230, 360, 480);
  ctx.fillStyle = OUT; ctx.fillRect(-186, -246, 372, 492);
  ctx.fillStyle = "#3a4466"; ctx.fillRect(-180, -240, 360, 480);
  ctx.fillStyle = "#9fe08a"; ctx.fillRect(-150, -210, 300, 110);
  ctx.font = `700 64px ${PIX}`; ctx.textAlign = "right"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#1d3a14";
  ctx.fillText(String(1 + Math.floor(t * 37) % 9) + "+" + String(Math.floor(t * 23) % 9), 130, -152);
  // teclas apagadas
  for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = OUT; ctx.fillRect(-150 + c * 102, -70 + r2 * 96, 92, 84);
    ctx.fillStyle = "#262d45"; ctx.fillRect(-146 + c * 102, -66 + r2 * 96, 84, 76);
  }
  // la única tecla: "+"
  const d = press * 8;
  ctx.fillStyle = OUT; ctx.fillRect(-48, -70 + 96 + d, 92, 84);
  ctx.fillStyle = YEL; ctx.fillRect(-44, -66 + 96 + d, 84, 76);
  ctx.font = `700 64px ${PIX}`; ctx.textAlign = "center"; ctx.fillStyle = OUT; ctx.fillText("+", -2, -28 + 96 + d + 4);
  // "×" que parpadea en una tecla apagada
  if (mult > 0) {
    ctx.globalAlpha = mult * (0.5 + 0.5 * Math.abs(Math.sin(t * 6)));
    ctx.fillStyle = RED; ctx.fillText("×", 55, -28 + 192 + 4);
  }
  ctx.restore();
};

// iconos para el cierre
const playIcon = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-110, -78, 220, 156);
  ctx.fillStyle = RED; ctx.fillRect(-102, -70, 204, 140);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(44, 0); ctx.lineTo(-30, 40); ctx.closePath(); ctx.fill();
  ctx.restore();
};
const padIcon = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-120, -60, 240, 120); ctx.fillRect(-130, -20, 40, 90); ctx.fillRect(90, -20, 40, 90);
  ctx.fillStyle = "#7a5bd6"; ctx.fillRect(-112, -52, 224, 104); ctx.fillRect(-122, -12, 26, 74); ctx.fillRect(96, -12, 26, 74);
  ctx.fillStyle = OUT; ctx.fillRect(-82, -10, 60, 20); ctx.fillRect(-62, -30, 20, 60);
  ctx.fillStyle = YEL; ctx.fillRect(40, -24, 22, 22); ctx.fillStyle = GRN; ctx.fillRect(68, 2, 22, 22);
  ctx.restore();
};
const chatIcon = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-120, -80, 240, 150); ctx.fillRect(-80, 60, 50, 40);
  ctx.fillStyle = "#10a37f"; ctx.fillRect(-112, -72, 224, 134); ctx.fillRect(-72, 56, 34, 34);
  ctx.fillStyle = "#fff"; for (let i = 0; i < 3; i++) ctx.fillRect(-60 + i * 48, -16, 26, 26);
  ctx.restore();
};

// ================= escenas =================
type Scene = { t0: number; draw: (ctx: Ctx, t: number) => void; title: (t: number) => [string, string, number]; code?: (t: number) => [string, number] | null; kind?: number };

const scenes = (tt: TT): Scene[] => {
  const S: Scene[] = [];
  const ty = (t: number, t0: number, s: string, d = 0.8) => Math.floor(clamp((t - t0) / d) * s.length);

  // 0. GANCHO: miles de millones de cuentas... y solo sabe sumar
  S.push({
    t0: 0,
    title: (t) => (t < tt.entonces ? ["SOLO SABE", "SUMAR", -1] : ["¿ENTONCES CÓMO", "MULTIPLICA?", tt.entonces]),
    draw: (ctx, t) => {
      raysBg(ctx, t, "#2a1240", "#3a1a5a", 540, 980);
      const swap = easeInOut(fade(t, tt.sumar1 - 0.6, 0.4));
      cpuChip(ctx, 540, 1000, 560, t, (1 + 0.02 * Math.sin(t * 3)) * (1 - swap));
      // contador disparado
      const n = Math.floor(lerp(1200000000, 4800000000, clamp(t / 4))) + Math.floor(t * 9999991) % 1000000;
      chip(ctx, n.toLocaleString("es-ES") + " /s", 540, 680, 1, RED, "#fff", 30);
      // calculadora solo con "+"
      const cs = pop(t, tt.sumar1 - 0.5, 0.45);
      const press = t > tt.sumar1 ? Math.abs(Math.sin((t - tt.sumar1) * 10)) : 0;
      calc(ctx, 540, 1010, cs * 0.82, t, press, fade(t, tt.multiplica - 0.1, 0.2));
      if (t > tt.multiplica) questionBlock(ctx, 800, 770, pop(t, tt.multiplica, 0.35) * 1.1, t);
      // cuentas que salen volando
      const r = rng(4);
      for (let i = 0; i < 10; i++) {
        const k = ((t * 0.6 + r()) % 1);
        ptxt(ctx, ["+1", "+7", "+3", "+9"][i % 4], i % 2 ? 110 + r() * 90 : 880 + r() * 90, 1380 - k * 600, 34, i % 2 ? YEL : "#fff", (1 - k) * 0.8);
      }
    },
  });

  // 1. entra conmigo en la CPU (zoom al chip)
  S.push({
    t0: tt.b2, kind: 3,
    title: (t) => ["ENTRA CONMIGO", "EN LA CPU", tt.b2],
    draw: (ctx, t) => {
      const z = lerp(0.8, 2.6, easeInOut(clamp((t - tt.cpu) / 1.2)));
      ctx.fillStyle = "#0e1328"; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1010); ctx.scale(z, z); ctx.translate(-540, -1010);
      cpuChip(ctx, 540, 1010, 420, t, 1, fade(t, tt.cpu, 0.4));
      ctx.restore();
      ctx.fillStyle = `rgba(5,7,15,${clamp((t - tt.cpu - 0.8) / 0.4)})`; ctx.fillRect(0, 0, W, H);
    },
  });

  // 2. la CPU es la Batcueva
  S.push({
    t0: tt.batcueva - 0.2, kind: 1,
    title: () => ["CPU =", "BATCUEVA", tt.batcueva - 0.2],
    draw: (ctx, t) => {
      caveBg(ctx, t, 0);
      cpuChip(ctx, 540, 1060, 260, t, pop(t, tt.batcueva, 0.5) * 0.9);
      heroAt(ctx, BATMAN, 260, GROUND, 10, { s: pop(t, tt.batcueva + 0.3) });
      flashAt(ctx, 820, GROUND, 10, t, { s: pop(t, tt.batcueva + 0.5), flip: true });
    },
  });

  // 3. Batman = unidad de control: lee la instrucción y da la orden
  S.push({
    t0: tt.batman - 0.1, kind: 0,
    title: (t) => (t < tt.lee ? ["BATMAN =", "UNIDAD DE CONTROL", tt.batman] : ["LEE Y", "DA LA ORDEN", tt.lee]),
    code: (t) => (t > tt.instruccion ? ["ADD R1, R2", ty(t, tt.instruccion, "ADD R1, R2", 0.5)] : null),
    draw: (ctx, t) => {
      caveBg(ctx, t, 1);
      heroAt(ctx, BATMAN, 380, GROUND, 14, { s: pop(t, tt.batman) });
      // tarjeta de instrucción en la mano
      const cs = pop(t, tt.instruccion - 0.1);
      if (cs > 0) {
        ctx.save(); ctx.translate(560, 1060); ctx.scale(cs, cs); ctx.rotate(-0.08);
        ctx.fillStyle = OUT; ctx.fillRect(-110, -70, 220, 140);
        ctx.fillStyle = "#f4f2ea"; ctx.fillRect(-102, -62, 204, 124);
        ctx.font = `700 40px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#c8242c"; ctx.fillText("ADD", 0, -16);
        ctx.font = `500 26px ${MONO}`; ctx.fillStyle = OUT; ctx.fillText("R1, R2", 0, 28);
        ctx.restore();
      }
      // grita la orden
      if (t > tt.orden1 - 0.1) {
        pow(ctx, "¡SUMA!", 760, 820, pop(t, tt.orden1 - 0.1, 0.3) * 0.9, YEL);
        bolt(ctx, 600, 980, 880, 1150, t, fade(t, tt.orden1, 0.2), 8, 5);
      }
    },
  });

  // 4. registros = su cinturón
  S.push({
    t0: tt.registros - 0.1, kind: 2,
    title: (t) => (t < tt.cajitas ? ["REGISTROS =", "SU CINTURÓN", tt.registros] : ["CAJITAS", "CON NÚMEROS", tt.cajitas]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 3);
      const z = lerp(1.25, 0.95, easeOut(fade(t, tt.registros, 0.8)));
      belt(ctx, 540, 1060, z * 0.95, ["7", "3", "0", "1"], t, t > tt.numeros1 ? Math.floor((t - tt.numeros1) * 2.5) % 4 : -1, (i) => pop(t, tt.cajitas - 0.2 + i * 0.15));
    },
  });

  // 5. la ALU es Flash
  S.push({
    t0: tt.alu - 0.15, kind: 3,
    title: (t) => (t < tt.flash1 ? ["ALU =", "ARITMÉTICO-LÓGICA", tt.alu] : ["ALU =", "FLASH", tt.flash1]),
    draw: (ctx, t) => {
      raysBg(ctx, t, "#7e1218", "#a51c24", 540, 1050);
      aluV(ctx, 540, 960, pop(t, tt.alu, 0.5) * (1 - easeInOut(fade(t, tt.flash1, 0.4)) * 0.35), t, fade(t, tt.flash1, 0.3));
      const fp = fade(t, tt.flash1 - 0.2, 0.35);
      if (fp > 0) {
        const x = lerp(-120, 540, easeOut(fp));
        flashAt(ctx, x, GROUND, 13, t, { run: 1 - fp + 0.2 });
        bolt(ctx, 540, 640, 540, 820, t, fp * (t < tt.flash1 + 0.6 ? 1 : 0), 12, 9);
      }
      chip(ctx, "HACE LAS CUENTAS", 540, 1310, pop(t, tt.cuentas2 - 0.2), YEL, OUT, 28);
    },
  });

  // 6. recibe tres cosas: A, B y una orden
  S.push({
    t0: tt.recibe - 0.1, kind: 0,
    title: (t) => (t < tt.orden2 ? ["RECIBE", "3 COSAS", tt.recibe] : ["A · B", "Y UNA ORDEN", tt.orden2]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 1);
      aluV(ctx, 540, 1060, 0.95, t, 0.3);
      const ea = easeOut(fade(t, tt.numA, 0.4)), eb = easeOut(fade(t, tt.numB, 0.4));
      if (ea > 0) { bits(ctx, "0111", 330, lerp(640, 820, ea), 60); ptxt(ctx, "A = 7", 330, lerp(640, 820, ea) - 70, 34, YEL); }
      if (eb > 0) { bits(ctx, "0011", 750, lerp(640, 820, eb), 60); ptxt(ctx, "B = 3", 750, lerp(640, 820, eb) - 70, 34, CYAN); }
      // la orden entra por un lado y va cambiando
      const ops = [["SUMA", tt.suma1], ["RESTA", tt.resta1], ["AND", tt.and1], ["OR", tt.or1]] as [string, number][];
      let op = "";
      for (const [o, ot] of ops) if (t >= ot - 0.05) op = o;
      if (t > tt.orden2 - 0.2) {
        const ox = lerp(-80, 200, easeOut(fade(t, tt.orden2 - 0.2, 0.35)));
        chip(ctx, op || "ORDEN", ox, 1060, 1, RED, "#fff", 30);
        bolt(ctx, ox + 80, 1060, 330, 1060, t, op ? 0.8 : 0, 6, 3);
      }
      flashAt(ctx, 540, GROUND, 7, t, { s: 1 });
    },
  });

  // 7. devuelve dos: resultado y banderitas
  S.push({
    t0: tt.devuelve - 0.1, kind: 1,
    title: (t) => (t < tt.importante ? ["DEVUELVE", "2 COSAS", tt.devuelve] : ["RESULTADO", "+ BANDERITAS", tt.importante]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 0);
      aluV(ctx, 540, 840, 0.75, t, 0.4);
      const rp = easeOut(fade(t, tt.resultado - 0.1, 0.45));
      if (rp > 0) { bits(ctx, "1010", 340, lerp(900, 1110, rp), 62, { col: GRN }); ptxt(ctx, "= 10", 340, lerp(900, 1110, rp) + 80, 32, GRN); }
      const fp = fade(t, tt.banderitas - 0.1, 0.5);
      flag(ctx, 640, 1330, "Z", fp, "#f4f2ea", 1, t);
      flag(ctx, 770, 1330, "N", fade(t, tt.banderitas + 0.1, 0.5), CYAN, 1, t);
      flag(ctx, 900, 1330, "V", fade(t, tt.banderitas + 0.3, 0.5), RED, 1, t);
      if (t > tt.importante && t < tt.banderitas) pow(ctx, "¡OJO!", 760, 1100, pop(t, tt.importante, 0.3) * 0.75, YEL);
    },
  });

  // 8. ¿cero? ¿negativo? ¿desbordado? quédate con esas banderas
  S.push({
    t0: tt.cero1 - 0.45, kind: 2,
    title: (t) => (t < tt.negativo1 ? ["¿HA DADO", "CERO?", tt.cero1 - 0.4] : t < tt.desbordado - 0.1 ? ["¿ES", "NEGATIVO?", tt.negativo1] : t < tt.quedate ? ["¿SE HA", "DESBORDADO?", tt.desbordado - 0.1] : ["QUÉDATE CON", "LAS BANDERAS", tt.quedate]),
    draw: (ctx, t) => {
      gothamBg(ctx, t, SKIES[0], 0.6, 0, W, 0);
      const hl = (q: number, n: number) => (t >= q && t < n ? 1 : 0);
      const xs = [200, 460, 720];
      const L = [["Z", "#f4f2ea", tt.cero1 - 0.4, tt.negativo1, "CERO"], ["N", CYAN, tt.negativo1, tt.desbordado - 0.1, "NEGATIVO"], ["V", RED, tt.desbordado - 0.1, tt.quedate, "DESBORDE"]] as [string, string, number, number, string][];
      L.forEach(([l, c, a, b, name], i) => {
        const on = hl(a, b);
        ctx.save();
        const sc = 1.7 + 0.3 * on;
        ctx.translate(xs[i], GROUND); ctx.scale(sc, sc); ctx.translate(-xs[i], -GROUND);
        flag(ctx, xs[i] - 40, GROUND, l, t > a - 0.1 ? 1 : 0.35, c, 1 + on, t + i);
        ctx.restore();
        if (t > a) chip(ctx, name, xs[i] + 20, 960, (on || t > tt.quedate ? 1 : 0.75) * pop(t, a), on ? c : "#11162a", on ? OUT : "#fff", 22);
      });
      if (t > tt.quedate) {
        const g = 0.5 + 0.5 * Math.abs(Math.sin(t * 5));
        glow(ctx, 540, 1200, 420, `rgba(255,210,63,${0.25 * g})`, 1);
        chip(ctx, "LUEGO VUELVEN", 540, 760, pop(t, tt.vuelven - 0.2), YEL, OUT, 30);
      }
    },
  });

  // 9. RE-GANCHO: Flash no sabe matemáticas
  S.push({
    t0: tt.b3, kind: 3,
    title: (t) => (t < tt.dentro ? ["PERO AQUÍ VIENE", "LO BONITO", tt.b3] : ["FLASH NO SABE", "MATEMÁTICAS", tt.dentro]),
    draw: (ctx, t) => {
      const sh = shake(t, tt.matematicas, 18, 0.5);
      ctx.save(); ctx.translate(sh.x, sh.y);
      raysBg(ctx, t, "#1b2a6a", "#24388a", 540, 1050);
      flashAt(ctx, 540, GROUND, 16, t, { s: pop(t, tt.b3, 0.4) });
      // fórmulas que le rebotan
      const r = rng(11);
      const f = ["∫", "π", "x²", "√", "Σ", "÷"];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 0.8;
        const rr2 = 330 + 20 * Math.sin(t * 3 + i);
        ptxt(ctx, f[i], 540 + Math.cos(a) * rr2, 1040 + Math.sin(a) * rr2 * 0.6, 60, i % 2 ? CYAN : "#fff", fade(t, tt.dentro, 0.4) * (0.6 + 0.4 * r()));
      }
      redX(ctx, 540, 1040, 330, fade(t, tt.matematicas, 0.4));
      ctx.restore();
    },
  });

  // 10. solo puertas lógicas: interruptores que dicen sí o no
  S.push({
    t0: tt.puertas - 0.5, kind: 0,
    title: (t) => (t < tt.interruptores ? ["SOLO TIENE", "PUERTAS LÓGICAS", tt.puertas - 0.4] : ["INTERRUPTORES", "SÍ O NO", tt.interruptores]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 1);
      // panel de interruptores
      for (let i = 0; i < 8; i++) {
        const x = 270 + (i % 4) * 190, y = 860 + Math.floor(i / 4) * 300;
        const k = pop(t, tt.puertas + i * 0.08, 0.35);
        if (k <= 0) continue;
        const on = Math.sin(t * 3 + i * 1.9) > 0;
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        ctx.fillStyle = OUT; ctx.fillRect(-70, -100, 140, 200);
        ctx.fillStyle = "#2a3150"; ctx.fillRect(-62, -92, 124, 184);
        ctx.fillStyle = OUT; ctx.fillRect(-22, on ? -70 : 10, 44, 60);
        ctx.fillStyle = on ? YEL : "#56607e"; ctx.fillRect(-16, on ? -64 : 16, 32, 48);
        ctx.restore();
        lamp(ctx, x, y + 140, on ? 1 : 0, 20 * k);
      }
      if (t > tt.sino) {
        chip(ctx, "SÍ = 1", 330, 680, pop(t, tt.sino), YEL, OUT, 28);
        chip(ctx, "NO = 0", 750, 680, pop(t, tt.sino + 0.2), "#11162a", "#fff", 28);
      }
    },
  });

  // 11. AND: 1 solo si las dos son 1
  S.push({
    t0: tt.puerta - 0.1, kind: 1,
    title: () => ["AND", "1 SI LAS DOS SON 1", tt.puerta],
    draw: (ctx, t) => {
      caveBg(ctx, t, 0);
      const k = Math.floor(Math.max(0, t - tt.and2) / 0.7);
      const seq = [[0, 0], [1, 0], [0, 1], [1, 1]];
      const [a, b] = t < tt.entradas ? seq[Math.min(k, 3) % 4] : [1, 1];
      gate(ctx, "AND", 540, 1040, pop(t, tt.puerta, 0.4) * 1.05, a, b, CYAN);
      if (t > tt.entradas) burst(ctx, 540 + 300, 1040, (t - tt.entradas - 0.3) / 0.6, 16, [YEL, "#fff"], 21, 180, 14);
      flashAt(ctx, 540, GROUND, 6, t, { s: 1 });
    },
  });

  // 12. XOR: 1 solo si son distintas
  S.push({
    t0: tt.xor1 - 0.25, kind: 2,
    title: () => ["XOR", "1 SI SON DISTINTAS", tt.xor1 - 0.2],
    draw: (ctx, t) => {
      caveBg(ctx, t, 3);
      const k = Math.floor(Math.max(0, t - tt.xor1) / 0.6);
      const seq = [[1, 1], [0, 1], [1, 0], [0, 0], [1, 0]];
      const [a, b] = seq[Math.min(k, 4)];
      gate(ctx, "XOR", 540, 1040, pop(t, tt.xor1 - 0.2, 0.4) * 1.05, a, b, "#b57bff");
      if (t > tt.distintas) chip(ctx, "1 ≠ 0 → 1", 540, 1300, pop(t, tt.distintas), YEL, OUT, 30);
    },
  });

  // 13. XOR + AND = sumar dos bits (medio sumador)
  S.push({
    t0: tt.junta - 0.1, kind: 0,
    title: (t) => (t < tt.bits1 ? ["XOR + AND", "=", tt.junta] : t < tt.cifra - 0.3 ? ["XOR + AND", "= SUMAR 2 BITS", tt.bits1] : t < tt.llevas - 0.6 ? ["XOR", "= LA CIFRA", tt.cifra - 0.3] : ["AND", "= LO QUE TE LLEVAS", tt.llevas - 0.6]),
    code: (t) => (t > tt.bits1 ? ["1 + 1 = 10", ty(t, tt.bits1, "1 + 1 = 10", 0.6)] : null),
    draw: (ctx, t) => {
      blueprintBg(ctx, t);
      const s1 = pop(t, tt.xor2 - 0.1, 0.4) * 0.82, s2 = pop(t, tt.and3 - 0.1, 0.4) * 0.82;
      const hx = t > tt.cifra - 0.3 && t < tt.llevas - 0.6 ? 1 : 0;
      const ha = t > tt.llevas - 0.6 ? 1 : 0;
      ctx.save(); if (hx) { ctx.translate(560, 850); ctx.scale(1.08, 1.08); ctx.translate(-560, -850); }
      gate(ctx, "XOR", 560, 850, s1, 1, 1, "#b57bff"); ctx.restore();
      ctx.save(); if (ha) { ctx.translate(560, 1200); ctx.scale(1.08, 1.08); ctx.translate(-560, -1200); }
      gate(ctx, "AND", 560, 1200, s2, 1, 1, CYAN); ctx.restore();
      if (t > tt.bits1) {
        ptxt(ctx, "1 + 1", 200, 1025, 46, "#fff", fade(t, tt.bits1, 0.3));
        if (hx || t > tt.llevas) chip(ctx, "CIFRA 0", 870, 715, pop(t, tt.cifra - 0.3), "#b57bff", OUT, 24);
        if (ha) chip(ctx, "ME LLEVO 1", 850, 1050, pop(t, tt.llevas - 0.6), YEL, OUT, 24);
      }
      if (ha) bolt(ctx, 800, 1170, 850, 1080, t, 0.9, 7, 13);
    },
  });

  // 14. 64 sumadores en cadena, fracción de nanosegundo
  S.push({
    t0: tt.encadena - 0.1, kind: 3,
    title: (t) => (t < tt.gigantes ? ["64 SUMADORES", "EN CADENA", tt.encadena] : ["NÚMEROS GIGANTES", "EN < 1 NANOSEGUNDO", tt.gigantes]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 1);
      // fila de sumadores que se pierde a lo lejos
      const n = 10;
      for (let i = 0; i < n; i++) {
        const x = 960 - i * 92, s = 0.5 + 0.05 * (n - i) / n;
        const k = pop(t, tt.encadena + i * 0.08, 0.3);
        if (k <= 0) continue;
        ctx.save(); ctx.translate(x, 1010); ctx.scale(k * s, k * s);
        ctx.fillStyle = OUT; ctx.fillRect(-80, -110, 160, 220);
        ctx.fillStyle = i % 2 ? "#3a4a8a" : "#4a5aa0"; ctx.fillRect(-72, -102, 144, 204);
        ctx.font = `700 64px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = YEL; ctx.fillText("+", 0, 4);
        ctx.restore();
      }
      ptxt(ctx, "×64", 160, 820, 60, YEL, fade(t, tt.n64, 0.3));
      // el acarreo recorre la cadena como un rayo
      if (t > tt.siguiente - 0.6) {
        const p = ((t - tt.siguiente + 0.6) * 0.9) % 1;
        const bx = lerp(980, 260, p);
        bolt(ctx, Math.min(1000, bx + 160), 900, bx, 900, t, 1, 8, 17);
        flashAt(ctx, bx, GROUND, 9, t, { run: 1, flip: true });
      }
      if (t > tt.nanosegundo - 0.2) {
        chip(ctx, "0,000000001 s", 640, 760, pop(t, tt.nanosegundo - 0.2), RED, "#fff", 30);
      }
    },
  });

  // 15. Pregunta 2: restar, multiplicar, un if...
  S.push({
    t0: tt.b4, kind: 1,
    title: (t) => (t < tt.restar1 ? ["SUMAR", "YA SABE", tt.b4] : ["¿Y RESTAR?", "¿MULTIPLICAR? ¿IF?", tt.restar1]),
    draw: (ctx, t) => {
      gothamBg(ctx, t, SKIES[1], 0, 0, W, 1);
      flashAt(ctx, 540, GROUND, 14, t, {});
      chip(ctx, "+  ✓", 540, 760, pop(t, tt.b4 + 0.2) * (t < tt.restar1 ? 1 : 0), GRN, OUT, 40);
      const drops = [["-", tt.restar1, 300], ["×", tt.multiplicar1, 540], ["IF", tt.if1, 780]] as [string, number, number][];
      drops.forEach(([s, at, x], i) => {
        const p = clamp((t - at + 0.1) / 0.45);
        if (p <= 0) return;
        const y = lerp(620, 960 + (i === 1 ? -60 : 0), easeOut(p));
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3 + i) * 0.08);
        ctx.fillStyle = OUT; ctx.fillRect(-80, -70, 160, 140);
        ctx.fillStyle = [RED, "#b57bff", CYAN][i]; ctx.fillRect(-72, -62, 144, 124);
        ctx.font = `700 ${s.length > 1 ? 54 : 84}px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = OUT; ctx.fillText(s, 0, 6);
        ctx.restore();
      });
      if (t > tt.if1 + 0.3) questionBlock(ctx, 540, 1080, pop(t, tt.if1 + 0.3, 0.35) * 0.7, t);
    },
  });

  // 16. no tiene un circuito mágico para cada cosa
  S.push({
    t0: tt.circuito - 0.6, kind: 2,
    title: () => ["SIN CIRCUITO", "MÁGICO", tt.circuito - 0.5],
    draw: (ctx, t) => {
      caveBg(ctx, t, 2);
      const k = pop(t, tt.circuito - 0.5, 0.45);
      cpuChip(ctx, 540, 1040, 340, t, k);
      // destellos "mágicos"
      const r = rng(8);
      for (let i = 0; i < 10; i++) {
        const a = r() * Math.PI * 2, d = 230 + r() * 80;
        ptxt(ctx, "✦", 540 + Math.cos(a + t) * d, 1040 + Math.sin(a + t) * d, 40, i % 2 ? "#ffd2f5" : YEL, k * (0.5 + 0.5 * Math.sin(t * 6 + i)));
      }
      redX(ctx, 540, 1040, 240, fade(t, tt.circuito + 0.4, 0.4));
    },
  });

  // 17. 7 - 3: ¿cómo lo resuelve alguien que solo sabe sumar?
  S.push({
    t0: tt.siete - 0.15, kind: 0,
    title: (t) => (t < tt.resuelve ? ["7 - 3", "", tt.siete - 0.1] : ["¿SOLO", "SABIENDO SUMAR?", tt.resuelve]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 0);
      // pizarra
      ctx.fillStyle = OUT; ctx.fillRect(150, 650, 780, 440);
      ctx.fillStyle = "#1f3a2a"; ctx.fillRect(164, 664, 752, 412);
      ctx.fillStyle = "#8a5a2a"; ctx.fillRect(150, 1090, 780, 26);
      ptxt(ctx, "7 - 3 = ?", 540, 800, 92, "#f4f2ea", fade(t, tt.siete, 0.3));
      bits(ctx, "0111", 380, 960, 52, { s: fade(t, tt.siete + 0.6, 0.3), col: YEL });
      bits(ctx, "0011", 700, 960, 52, { s: fade(t, tt.siete + 0.8, 0.3), col: CYAN });
      flashAt(ctx, 540, GROUND, 9, t, {});
      if (t > tt.resuelve) {
        // Flash se rasca la cabeza: signos de interrogación
        for (let i = 0; i < 3; i++) ptxt(ctx, "?", 600 + i * 50, 1130 - ((t * 60 + i * 40) % 80), 46, YEL, 0.9);
      }
    },
  });

  // 18. RESPUESTA: hace trampas
  S.push({
    t0: tt.b5 - 0.05, kind: 3,
    title: () => ["HACE", "TRAMPAS", tt.b5],
    draw: (ctx, t) => {
      const sh = shake(t, tt.trampas, 16, 0.4);
      ctx.save(); ctx.translate(sh.x, sh.y);
      raysBg(ctx, t, "#ffb02e", "#ff8a1f", 540, 1050);
      flashAt(ctx, 540, GROUND, 16, t, { s: pop(t, tt.b5, 0.35) });
      pow(ctx, "¡JE!", 540, 840, pop(t, tt.trampas, 0.3), YEL);
      ctx.restore();
    },
  });

  // 19. restar = darle la vuelta al 3 y sumar (complemento a 2)
  S.push({
    t0: tt.restar2 - 0.2, kind: 0,
    title: (t) => (t < tt.invierte ? ["PARA RESTAR:", "DALE LA VUELTA AL 3", tt.restar2 - 0.2] : t < tt.suma2 ? ["INVIERTE", "SUS BITS", tt.invierte] : t < tt.losuma ? ["SÚMALE", "1", tt.suma2] : t < tt.complemento ? ["7 + (-3)", "= 4", tt.losuma] : ["COMPLEMENTO", "A 2", tt.complemento]),
    code: (t) => (t > tt.siete2 - 0.2 ? ["0111 + 1101 = 0100", ty(t, tt.siete2 - 0.2, "0111 + 1101 = 0100", 1.6)] : null),
    draw: (ctx, t) => {
      blueprintBg(ctx, t);
      // el 3 que se da la vuelta
      const f = (i: number) => clamp((t - tt.invierte - i * 0.12) / 0.3);
      const after1 = t > tt.suma2 + 0.3;
      const three = after1 ? "1101" : "1100";
      const prev = after1 ? "1100" : "0011";
      const flipF = after1 ? (i: number) => (i === 3 ? clamp((t - tt.suma2 - 0.3) / 0.3) : 1) : f;
      ptxt(ctx, "3", 180, 760, 64, CYAN, fade(t, tt.restar2, 0.3));
      bits(ctx, three, 560, 760, 86, { prev, flipAt: flipF, col: CYAN });
      if (t > tt.suma2) chip(ctx, "+1", 900, 760, pop(t, tt.suma2), YEL, OUT, 34);
      if (after1) ptxt(ctx, "= -3", 560, 860, 40, CYAN, fade(t, tt.suma2 + 0.4, 0.3));
      // la suma
      if (t > tt.losuma - 0.1) {
        const a = fade(t, tt.losuma - 0.1, 0.3);
        ptxt(ctx, "7", 200, 970, 64, YEL, a);
        bits(ctx, "0111", 560, 970, 70, { alpha: a, col: YEL });
        ptxt(ctx, "+", 200, 1070, 64, "#fff", a);
        bits(ctx, "1101", 560, 1070, 70, { alpha: a, col: CYAN });
        ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(330, 1125, 470, 8);
      }
      if (t > tt.cuatro - 0.3) {
        const a = fade(t, tt.cuatro - 0.3, 0.3);
        bits(ctx, "0100", 560, 1185, 70, { alpha: a, col: GRN });
        ptxt(ctx, "= 4", 210, 1185, 56, GRN, a);
        // el bit sobrante sale volando
        const p = clamp((t - tt.cuatro + 0.3) / 1.2);
        ptxt(ctx, "1", lerp(380, 200, p), lerp(1185, 860, p), 56, RED, 1 - p);
      }
    },
  });

  // 20. multiplicar = sumar y desplazar
  S.push({
    t0: tt.multiplicar2 - 0.15, kind: 1,
    title: (t) => (t < tt.mover ? ["MULTIPLICAR =", "SUMAR Y DESPLAZAR", tt.multiplicar2 - 0.1] : t < tt.gratis ? ["BITS A LA IZQUIERDA", "= ×2", tt.mover] : ["×2", "GRATIS", tt.gratis]),
    draw: (ctx, t) => {
      caveBg(ctx, t, 3);
      const p = easeInOut(clamp((t - tt.izquierda) / 0.6));
      // 0011 se desliza una casilla a la izquierda
      const size = 90, gap = size * 0.18, step = size + gap;
      ctx.save();
      ctx.beginPath(); ctx.rect(540 - 2 * step - 20, 900, 4 * step + 30, 160); ctx.clip();
      bits(ctx, "0011" + "0", 540 + step / 2 - p * step, 980, size, { col: CYAN });
      ctx.restore();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.strokeRect(540 - 2 * step - 20, 920, 4 * step + 22, 120);
      ptxt(ctx, p < 0.5 ? "= 3" : "= 6", 540, 1130, 56, p < 0.5 ? CYAN : GRN);
      if (t > tt.mover) {
        const ax = lerp(820, 300, (t * 0.8) % 1);
        ptxt(ctx, "◀", ax, 860, 50, YEL, 0.9);
      }
      if (t > tt.gratis) chip(ctx, "GRATIS", 540, 1280, pop(t, tt.gratis, 0.3), GRN, OUT, 36);
      flashAt(ctx, 900, GROUND, 7, t, { flip: true, run: t > tt.izquierda && t < tt.izquierda + 0.8 ? 1 : 0 });
    },
  });

  // 21. if = restar y mirar las banderas
  S.push({
    t0: tt.if2 - 0.4, kind: 2,
    title: (t) => (t < tt.banderas2 ? ["IF =", "RESTA Y MIRA", tt.if2 - 0.4] : t < tt.negativo2 ? ["¿CERO?", "SON IGUALES", tt.cero2 - 0.2] : ["¿NEGATIVO?", "EL PRIMERO ES MENOR", tt.negativo2]),
    code: (t) => (t < tt.negativo2 ? ["if (a == b)", ty(t, tt.if2, "if (a == b)", 0.6)] : ["if (a < b)", ty(t, tt.negativo2, "if (a < b)", 0.5)]),
    draw: (ctx, t) => {
      gothamBg(ctx, t, SKIES[2], 0.4, 0, W, 2);
      const second = t >= tt.negativo2;
      const [a, b, r] = second ? ["3", "7", "-4"] : ["5", "5", "0"];
      ptxt(ctx, `${a} - ${b} = ${r}`, 540, 760, 84, "#fff", fade(t, tt.resta2, 0.3));
      const z = t > tt.cero2 - 0.2 && !second ? 1 : 0;
      const n = second ? 1 : 0;
      for (const [fx, L, on, c] of [[360, "Z", z, "#f4f2ea"], [600, "N", n, CYAN]] as [number, string, number, string][]) {
        ctx.save(); ctx.translate(fx, 1300); ctx.scale(1.5, 1.5); ctx.translate(-fx, -1300);
        flag(ctx, fx, 1300, L, on ? 1 : 0.35, c, on, t); ctx.restore();
      }
      if (z) chip(ctx, "IGUALES", 420, 880, pop(t, tt.iguales - 0.2), GRN, OUT, 30);
      if (n) chip(ctx, "MENOR", 660, 880, pop(t, tt.menor - 0.3), CYAN, OUT, 30);
      heroAt(ctx, BATMAN, 860, GROUND, 9, { s: 1 });
    },
  });

  // 22. todo son sumas y síes y noes
  S.push({
    t0: tt.video - 0.15, kind: 3,
    title: (t) => (t < tt.millones2 - 0.4 ? ["CADA VÍDEO, JUEGO", "Y RESPUESTA", tt.video] : ["MILES DE MILLONES", "DE SUMAS Y SÍES Y NOES", tt.millones2 - 0.4]),
    draw: (ctx, t) => {
      ctx.fillStyle = "#0b1022"; ctx.fillRect(0, 0, W, H);
      // lluvia de bits y "+"
      const r = rng(23);
      for (let i = 0; i < 70; i++) {
        const x = r() * W, sp = 200 + r() * 300, ph = r() * 3000;
        const y = ((t * sp + ph) % 1700) - 100;
        ctx.font = `700 ${28 + Math.floor(r() * 20)}px ${PIX}`; ctx.textAlign = "center";
        ctx.fillStyle = i % 3 === 0 ? `rgba(255,210,63,0.6)` : `rgba(94,200,255,0.35)`;
        ctx.fillText(["+", "1", "0"][i % 3], x, y);
      }
      playIcon(ctx, 270, 900, pop(t, tt.video));
      padIcon(ctx, 810, 900, pop(t, tt.juego));
      chatIcon(ctx, 540, 1150, pop(t, tt.chatgpt - 0.2));
      flashAt(ctx, lerp(420, 1180, ((t - tt.video) * 0.45) % 1), GROUND, 8, t, { run: 1 });
    },
  });

  // 23. CTA
  S.push({
    t0: tt.concepto - 0.3, kind: 2,
    title: (t) => (t < tt.sigueme ? ["¿QUÉ PIEZA", "QUIERES AHORA?", tt.concepto - 0.3] : ["SÍGUEME EN", "NOTICIASDE.IA", tt.sigueme]),
    draw: (ctx, t) => {
      gothamBg(ctx, t, SKIES[3], 1, 0, W, 3);
      const out = easeInOut(fade(t, tt.sigueme - 0.1, 0.5));
      heroAt(ctx, BATMAN, lerp(330, 200, out), GROUND - Math.abs(Math.sin(t * 4)) * 18, 11, { s: pop(t, tt.concepto) });
      flashAt(ctx, lerp(540, 880, out), GROUND - Math.abs(Math.sin(t * 4 + 1)) * 18, 11, t, { s: pop(t, tt.concepto + 0.2) });
      heroAt(ctx, SUPERMAN, lerp(750, 1250, out), GROUND - Math.abs(Math.sin(t * 4 + 2)) * 18, 11, { s: pop(t, tt.concepto + 0.4) });
      const cs = pop(t, tt.comentarios - 0.2, 0.35) * (1 - out);
      if (cs > 0) {
        ctx.save(); ctx.translate(540, 960); ctx.scale(cs, cs);
        ctx.fillStyle = OUT; ctx.fillRect(-170, -70, 340, 130); ctx.fillRect(-60, 56, 50, 40);
        ctx.fillStyle = "#fff"; ctx.fillRect(-162, -62, 324, 114); ctx.fillRect(-52, 50, 34, 36);
        ctx.fillStyle = OUT; for (let i = 0; i < 3; i++) ctx.fillRect(-60 + i * 50, -14, 26, 26);
        ctx.restore();
      }
      chip(ctx, "@noticiasde.ia", 540, 900, pop(t, tt.sigueme + 0.2), YEL, OUT, 34);
    },
  });
  return S;
};

// ================= piezas =================
const burst = (ctx: Ctx, x: number, y: number, p: number, n: number, cols: string[], seed: number, rad = 260, size = 18) => {
  if (p <= 0 || p >= 1) return;
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = (0.3 + r() * 0.7) * rad * easeOut(p);
    const sz = size * (0.5 + r()) * (1 - p * 0.7);
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(x + Math.cos(a) * d - sz / 2, y + Math.sin(a) * d - sz / 2 + p * p * 120, sz, sz);
  }
  ctx.restore();
};

// caja de misión (frame de método)
const crate = (
  ctx: Ctx, x: number, yb: number, w: number, h: number, label: string,
  o: { tint?: string; alpha?: number; s?: number; rot?: number; tab?: boolean; check?: number; size?: number } = {},
) => {
  const s = o.s ?? 1;
  if (s <= 0) return;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.translate(x, yb);
  ctx.rotate(o.rot ?? 0);
  ctx.scale(s, s);
  const x0 = -w / 2, y0 = -h;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(x0 + 10, y0 + 10, w, h);
  ctx.fillStyle = OUT;
  ctx.fillRect(x0 - 6, y0 - 6, w + 12, h + 12);
  ctx.fillStyle = o.tint ?? "#c98a3a";
  ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  for (let k = 1; k < Math.max(2, Math.round(h / 60)); k++) ctx.fillRect(x0, y0 + (h * k) / Math.max(2, Math.round(h / 60)) - 3, w, 6);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(x0, y0, w, 8);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(x0, y0, 14, h);
  ctx.fillRect(-x0 - 14, y0, 14, h);
  if (label) {
    const size = o.size ?? 24;
    ctx.font = `700 ${size}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (o.tab) {
      const tw = ctx.measureText(label).width + 28;
      ctx.fillStyle = OUT;
      ctx.fillRect(x0 + 10, y0 - size - 22, tw + 8, size + 20);
      ctx.fillStyle = "#11162a";
      ctx.fillRect(x0 + 14, y0 - size - 18, tw, size + 12);
      ctx.fillStyle = "#ff8a3d";
      ctx.textAlign = "left";
      ctx.fillText(label, x0 + 28, y0 - size / 2 - 11);
    } else {
      ctx.fillStyle = "rgba(11,13,20,0.82)";
      const tw = ctx.measureText(label).width + 26;
      ctx.fillRect(-tw / 2, y0 + h / 2 - size / 2 - 10, tw, size + 20);
      ctx.fillStyle = "#ffe2b0";
      ctx.fillText(label, 0, y0 + h / 2 + 1);
    }
  }
  if (o.check && o.check > 0) {
    ctx.save();
    ctx.translate(w / 2 - 6, y0 + 6);
    ctx.scale(o.check, o.check);
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#47d16a"; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.lineCap = "square";
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-3, 10); ctx.lineTo(13, -10); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
};

// nota adhesiva con una dirección
const note = (ctx: Ctx, txt: string, x: number, y: number, s: number, rot = -0.06, glowA = 0) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  if (glowA > 0) glow(ctx, 0, 0, 90, "rgba(255,226,120,0.8)", glowA);
  ctx.fillStyle = OUT; ctx.fillRect(-58, -30, 116, 64);
  ctx.fillStyle = "#ffe066"; ctx.fillRect(-54, -26, 108, 56);
  ctx.fillStyle = "#f2c230"; ctx.fillRect(-54, 22, 108, 8);
  ctx.font = `700 30px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#1a1408"; ctx.fillText(txt, 0, 1);
  ctx.restore();
};

// hueco de variable dentro de una caja: nombre a la izquierda, contenido a la derecha
const slot = (ctx: Ctx, cx: number, cy: number, w: number, name: string, s: number, hl = 0) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const h = 74;
  ctx.fillStyle = OUT; ctx.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
  ctx.fillStyle = hl > 0 ? `rgba(60,48,10,1)` : "#1a1f33"; ctx.fillRect(-w / 2, -h / 2, w, h);
  if (hl > 0) { ctx.strokeStyle = `rgba(255,210,63,${hl})`; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); }
  ctx.fillStyle = "#2a3150"; ctx.fillRect(w / 2 - 128, -h / 2 + 8, 120, h - 16);
  ctx.font = `700 24px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff"; ctx.fillText(name, -w / 2 + 16, 1);
  ctx.restore();
};
const slotVal = (cx: number, w: number) => cx + w / 2 - 68; // centro del hueco de valor

// edificio de Gotham con placa de dirección
const building = (ctx: Ctx, cx: number, w: number, top: number, addr: string, plate: number, t: number, seed: number, hl = 0) => {
  const r = rng(seed);
  ctx.save();
  ctx.fillStyle = OUT; ctx.fillRect(cx - w / 2 - 6, top - 6, w + 12, GROUND - top + 6);
  ctx.fillStyle = "#1b2038"; ctx.fillRect(cx - w / 2, top, w, GROUND - top);
  ctx.fillStyle = "#262c4a"; ctx.fillRect(cx - w / 2, top, w, 16);
  ctx.fillStyle = "#12162a"; ctx.fillRect(cx + w / 2 - 22, top + 16, 22, GROUND - top - 16);
  for (let yy = top + 110; yy < GROUND - 30; yy += 46)
    for (let xx = cx - w / 2 + 22; xx < cx + w / 2 - 40; xx += 38) {
      const on = r() < 0.5;
      if (!on) continue;
      const fl = 0.7 + 0.3 * Math.sin(t * 1.4 + xx + yy);
      ctx.fillStyle = `rgba(255,190,90,${0.6 * fl})`;
      ctx.fillRect(xx, yy, 18, 24);
    }
  ctx.restore();
  if (addr && plate > 0) {
    if (hl > 0) glow(ctx, cx, top + 55, 110, "rgba(255,210,63,0.9)", hl);
    chip(ctx, addr, cx, top + 55, plate * (1 + hl * 0.15), hl > 0 ? YEL : "#11162a", hl > 0 ? OUT : YEL, 26);
  }
};

// haz de batseñal: de la variable (stack) al objeto (heap)
const beam = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, a: number, t: number, col = "255,226,120", reach = 1) => {
  if (a <= 0) return;
  const xe = lerp(x0, x1, reach), ye = lerp(y0, y1, reach);
  const ang = Math.atan2(ye - y0, xe - x0);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const w0 = 10, w1 = 46 + 6 * Math.sin(t * 6);
  ctx.save();
  ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x0, y0, xe, ye);
  g.addColorStop(0, `rgba(${col},0.85)`);
  g.addColorStop(1, `rgba(${col},0.35)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * w0, y0 + ny * w0);
  ctx.lineTo(xe + nx * w1, ye + ny * w1);
  ctx.lineTo(xe - nx * w1, ye - ny * w1);
  ctx.lineTo(x0 - nx * w0, y0 - ny * w0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(${col},0.9)`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  if (reach >= 1) {
    glow(ctx, x1, y1, 120, `rgba(${col},0.7)`, 0.8);
    ctx.fillStyle = `rgba(${col},0.35)`;
    ctx.beginPath(); ctx.ellipse(x1, y1, 95, 120, 0, 0, Math.PI * 2); ctx.fill();
  }
  // murciélago que viaja por el haz
  const k = (t * 0.9) % 1;
  ctx.fillStyle = `rgba(20,22,34,0.85)`;
  batShape(ctx, lerp(x0, xe, k), lerp(y0, ye, k), 0.32);
  ctx.restore();
};

// héroe (sprite) con barra de vida y sacudida
const heroAt = (ctx: Ctx, sp: Sprite, x: number, feet: number, px: number, o: { hp?: number; hpS?: number; flash?: number; alpha?: number; flip?: boolean; tint?: string; s?: number } = {}) => {
  const s = o.s ?? 1;
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(s, s);
  ctx.translate(-x, -feet);
  drawSprite(ctx, sp, x, feet, px, { flip: o.flip, alpha: o.alpha });
  if (o.tint) drawSprite(ctx, sp, x, feet, px, { flip: o.flip, tint: o.tint, outline: false });
  ctx.restore();
  if (o.hpS) hpBar(ctx, x, feet - 22 * px * s - 30, o.hp ?? 100, o.hpS, o.flash ?? 0);
};

const pow = (ctx: Ctx, txt: string, x: number, y: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.12);
  ctx.fillStyle = OUT;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, rr2 = i % 2 ? 70 : 115;
    ctx.lineTo(Math.cos(a) * rr2 * 1.25, Math.sin(a) * rr2 * 0.85);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, rr2 = i % 2 ? 60 : 100;
    ctx.lineTo(Math.cos(a) * rr2 * 1.25, Math.sin(a) * rr2 * 0.85);
  }
  ctx.closePath(); ctx.fill();
  ctx.font = `700 52px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#d42a3a"; ctx.fillText(txt, 0, 2);
  ctx.restore();
};

const redX = (ctx: Ctx, x: number, y: number, r: number, k: number) => {
  if (k <= 0) return;
  ctx.save();
  ctx.strokeStyle = "#e8333d"; ctx.lineWidth = 16; ctx.lineCap = "square";
  ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(lerp(x - r, x + r, clamp(k * 2)), lerp(y - r, y + r, clamp(k * 2))); ctx.stroke();
  if (k > 0.5) { ctx.beginPath(); ctx.moveTo(x + r, y - r); ctx.lineTo(lerp(x + r, x - r, clamp(k * 2 - 1)), lerp(y - r, y + r, clamp(k * 2 - 1))); ctx.stroke(); }
  ctx.restore();
};

// ================= fondos =================
const CAVES: [string, string, string][] = [
  ["#05070f", "#111c33", "#1c2b4a"], // batcueva azul
  ["#040d0d", "#0d2b2e", "#16484a"], // batcomputadora verde
  ["#120306", "#350b12", "#64161f"], // alarma roja
  ["#0a0614", "#22163f", "#3a2766"], // morada
];
const caveBg = (ctx: Ctx, t: number, v: number, x0 = 0, x1 = W) => {
  const p = CAVES[v];
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, p[0]); g.addColorStop(0.6, p[1]); g.addColorStop(1, p[2]);
  ctx.fillStyle = g; ctx.fillRect(x0, 0, x1 - x0, H);
  if (v === 2) { ctx.fillStyle = `rgba(255,40,40,${0.08 + 0.08 * Math.sin(t * 8)})`; ctx.fillRect(x0, 0, x1 - x0, H); }
  // pantalla de la batcomputadora al fondo
  const sx = (x0 + x1) / 2;
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(sx - 230, 760, 460, 250);
  ctx.fillStyle = v === 1 ? "rgba(70,255,190,0.10)" : v === 2 ? "rgba(255,80,80,0.12)" : "rgba(94,200,255,0.10)";
  ctx.fillRect(sx - 220, 770, 440, 230);
  ctx.fillStyle = v === 1 ? "rgba(70,255,190,0.18)" : v === 2 ? "rgba(255,80,80,0.2)" : "rgba(94,200,255,0.16)";
  for (let i = 0; i < 6; i++) ctx.fillRect(sx - 200, 790 + i * 34, 120 + ((i * 97 + Math.floor(t * 3) * 31) % 260), 10);
  // estalactitas y paredes de roca pixel
  const r = rng(5 + v);
  ctx.fillStyle = "#03050a";
  for (let x = x0 - 20; x < x1 + 20; x += 36) {
    const h = 60 + r() * 200;
    for (let y = 0; y < h; y += 24) ctx.fillRect(x + (y / h) * 12, y, 36 - (y / h) * 26, 24);
  }
  for (let y = 0; y < GROUND; y += 30) {
    const wl = 30 + r() * 50, wr = 30 + r() * 50;
    ctx.fillRect(x0, y, wl, 30);
    ctx.fillRect(x1 - wr, y, wr, 30);
  }
  // murciélagos
  for (let i = 0; i < 5; i++) {
    const k = ((t * (0.12 + i * 0.03) + i * 0.27) % 1);
    const bx = lerp(x0 - 60, x1 + 60, i % 2 ? k : 1 - k);
    const by = 640 + i * 70 + Math.sin(t * 5 + i) * 18;
    ctx.fillStyle = "rgba(5,6,12,0.9)";
    batShape(ctx, bx, by, 0.32 + 0.06 * Math.sin(t * 20 + i));
  }
  // suelo de roca
  ctx.fillStyle = "#2a2f45"; ctx.fillRect(x0, GROUND, x1 - x0, 22);
  ctx.fillStyle = "#151827"; ctx.fillRect(x0, GROUND + 22, x1 - x0, H - GROUND);
  const r2 = rng(17);
  for (let y = GROUND + 30; y < H; y += 32)
    for (let x = x0 + ((y / 32) % 2) * 40 - 40; x < x1; x += 80) {
      ctx.fillStyle = r2() < 0.5 ? "#1c2031" : "#191c2b";
      ctx.fillRect(x + 4, y, 72, 28);
    }
  const gg = ctx.createLinearGradient(0, GROUND + 40, 0, H);
  gg.addColorStop(0, "rgba(10,10,20,0)"); gg.addColorStop(1, "rgba(10,10,20,0.6)");
  ctx.fillStyle = gg; ctx.fillRect(x0, GROUND + 40, x1 - x0, H - GROUND);
  ctx.restore();
};

const PURPLE: [string, string, string] = ["#1a1238", "#4a2a6e", "#b05a8c"];
const TEAL: [string, string, string] = ["#08202a", "#164a5a", "#3aa0a0"];
const gothamBg = (ctx: Ctx, t: number, pal: [string, string, string], signal: number, x0 = 0, x1 = W, block = 0) => {
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip();
  drawSky(ctx, pal, t, signal, 1);
  MOON.x = 860; MOON.y = 980;
  drawGround(ctx, block);
  ctx.restore();
};

const raysBg = (ctx: Ctx, t: number, c1: string, c2: string, cx = W / 2, cy = 1050) => {
  ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.fillStyle = c2;
  const n = 20, rot = t * 0.4;
  for (let i = 0; i < n; i += 2) {
    const a0 = rot + (i / n) * Math.PI * 2, a1 = rot + ((i + 1) / n) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * 2400, cy + Math.sin(a0) * 2400);
    ctx.lineTo(cx + Math.cos(a1) * 2400, cy + Math.sin(a1) * 2400);
    ctx.fill();
  }
  ctx.restore();
  // halftone
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let y = 0; y < GROUND; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < W; x += 28) ctx.fillRect(x, y, 8, 8);
  ctx.fillStyle = "#1b1e2a"; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(0, GROUND, W, 20);
};

const blueprintBg = (ctx: Ctx, t: number) => {
  ctx.fillStyle = "#14408c"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2;
  const off = (t * 20) % 40;
  for (let x = -40 + off; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = -40 + off; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = "#0e1a36"; ctx.fillRect(0, GROUND, W, H - GROUND);
};

const divider = (ctx: Ctx, t: number) => {
  ctx.save();
  ctx.fillStyle = OUT;
  ctx.beginPath();
  for (let y = 760; y <= GROUND + 520; y += 40) ctx.lineTo(540 + (((y / 40) | 0) % 2 ? 14 : -14) + 8, y);
  for (let y = GROUND + 520; y >= 760; y -= 40) ctx.lineTo(540 + (((y / 40) | 0) % 2 ? 14 : -14) - 8, y);
  ctx.fill();
  ctx.strokeStyle = YEL; ctx.lineWidth = 6;
  ctx.beginPath();
  for (let y = 760; y <= GROUND + 520; y += 40) ctx.lineTo(540 + (((y / 40) | 0) % 2 ? 14 : -14), y);
  ctx.stroke();
  ctx.restore();
};

// pantalla partida: stack (cueva) a la izquierda, heap (Gotham) a la derecha
const splitBg = (ctx: Ctx, t: number, cave: number, pal: [string, string, string], signal = 0) => {
  caveBg(ctx, t, cave, 0, 540);
  MOON.x = 990; MOON.y = 770;
  gothamBg(ctx, t, pal, signal, 540, W, 0);
  divider(ctx, t);
};

// pila con huecos de variables (pantalla partida, izquierda)
const STACK_W = 290;
const stackFrame = (ctx: Ctx, slots: { name: string; s: number; hl?: number }[], label = "patrullar()", s = 1, x = LX) => {
  const n = Math.max(1, slots.length);
  const h = 40 + n * 94;
  crate(ctx, x, 1380, STACK_W, h, label, { tab: true, s, size: 22 });
  const top = 1380 - h;
  const ys: number[] = [];
  slots.forEach((sl, i) => {
    const cy = top + 20 + 47 + i * 94;
    ys.push(cy);
    slot(ctx, x, cy, STACK_W - 36, sl.name, sl.s * s, sl.hl ?? 0);
  });
  return { top, ys, vx: slotVal(x, STACK_W - 36) };
};

// ================= escenas =================
let cache: { tt: TT; S: Scene[] } | null = null;
const getScenes = () => {
  if (!cache) { const tt = T(); cache = { tt, S: scenes(tt) }; }
  return cache;
};

const TR = 0.28;
const drawScene = (ctx: Ctx, sc: Scene, t: number, tr: number, incoming: boolean) => {
  // tr: 0..1 progreso de la transición
  ctx.save();
  const k = sc.kind ?? 0;
  const e = easeInOut(tr);
  if (k === 0) ctx.translate(incoming ? W * (1 - e) : -W * e, 0);
  else if (k === 1) ctx.translate(0, incoming ? -H * (1 - e) : H * e);
  else if (k === 2) ctx.translate(incoming ? -W * (1 - e) : W * e, 0);
  else {
    const z = incoming ? lerp(1.6, 1, e) : lerp(1, 0.7, e);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.globalAlpha = incoming ? e : 1;
  }
  sc.draw(ctx, t);
  ctx.restore();
};

const codeChip = (ctx: Ctx, s: string, chars: number, t: number, a: number) => {
  if (a <= 0 || !s) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `500 30px ${MONO}`;
  const cw = ctx.measureText("M").width;
  const w = Math.max(cw * s.length + 44, 200);
  const x = W / 2 - w / 2, y = 528;
  ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(x + 6, y + 6, w, 58);
  ctx.fillStyle = "#0d1222"; ctx.fillRect(x, y, w, 58);
  ctx.strokeStyle = "#2c3657"; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, 58);
  ctx.textBaseline = "middle";
  const shown = s.slice(0, chars);
  const tokens = shown.match(/\/\/.*$|"[^"]*"?|[A-Za-z_]+|\d+|\s+|./g) ?? [];
  let col = 0;
  for (const tk of tokens) {
    let c = "#e6ebff";
    if (tk.startsWith("//")) c = "#8a95b8";
    else if (tk.startsWith('"')) c = "#a6e36b";
    else if (["int", "void", "new"].includes(tk)) c = "#ff8a3d";
    else if (tk === "SuperHeroe" || tk === "StackOverflowError") c = "#5ec8ff";
    else if (/^\d+$/.test(tk)) c = YEL;
    ctx.fillStyle = c;
    ctx.fillText(tk, x + 22 + col * cw, y + 31);
    col += tk.length;
  }
  if (chars < s.length && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = "#e6ebff"; ctx.fillRect(x + 22 + chars * cw, y + 14, 14, 32); }
  ctx.restore();
};

const draw = (ctx: Ctx, t: number) => {
  const { tt, S } = getScenes();
  let i = 0;
  for (let k = 0; k < S.length; k++) if (t >= S[k].t0) i = k;
  const sc = S[i];
  const tr = i > 0 ? clamp((t - sc.t0) / TR) : 1;

  ctx.save();
  const z = 1.0 + 0.015 * Math.sin(t * 0.5);
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  if (tr < 1) drawScene(ctx, S[i - 1], t, tr, false);
  drawScene(ctx, sc, t, tr, true);
  ctx.restore();
  if (tr < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - tr)})`; ctx.fillRect(0, 0, W, H); }

  // título
  const [l1, l2, tc] = sc.title(t);
  const ts = tc < 0 ? 1 : pop(t, Math.max(tc, sc.t0 + 0.05), 0.4);
  // fondo oscuro detrás del título para que se lea en cualquier pantalla
  const tg = ctx.createLinearGradient(0, 180, 0, 640);
  tg.addColorStop(0, "rgba(5,6,14,0.55)"); tg.addColorStop(0.75, "rgba(5,6,14,0.35)"); tg.addColorStop(1, "rgba(5,6,14,0)");
  ctx.fillStyle = tg; ctx.fillRect(0, 180, W, 460);
  pixelTitle(ctx, l1, l2, 250, ts * 0.92);

  // chip de código
  const c = sc.code?.(t);
  if (c) codeChip(ctx, c[0], c[1], t, fade(t, sc.t0 + 0.05, 0.25));

  // mascota: entra en el bloque 2, cambia de lado en cada bloque, saluda en el "sígueme"
  if (t >= tt.b2 - 0.1) {
    const blocks = [tt.b2, tt.b3, tt.b4, tt.b5];
    let b = 0;
    for (let k = 0; k < 4; k++) if (t >= blocks[k]) b = k;
    const right = b % 2 === 0;
    const bt = blocks[b];
    const inP = easeOut(clamp((t - bt) / 0.5));
    const home = right ? 1000 : 80;
    const away = right ? 1220 : -140;
    let x = lerp(away, home, inP);
    let y = GROUND + 8, s = 0.2;
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    let alpha = 1;
    if (t >= tt.sigueme - 0.1) {
      const p = fade(t, tt.sigueme - 0.1, 0.2);
      if (p < 1) alpha = 1 - p;
      else { x = 540; s = 0.34 * pop(t, tt.sigueme + 0.1, 0.45); alpha = 1; }
      g = GEST.wave(t);
    } else if (t >= tt.concepto) g = GEST.cheer(t);
    else if ([tt.flash1, tt.banderitas, tt.matematicas, tt.bits1, tt.trampas, tt.cuatro, tt.gratis, tt.iguales].some((q) => t >= q && t < q + 1.1)) g = GEST.point(t);
    if (s > 0) mascot(ctx, { x, y, s, t, alpha, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: right && t < tt.sigueme - 0.1 ? -1 : 1, aura: 0.35, ...g, viento: 0.9 } as any);
  }

  // marca
  ctx.save();
  ctx.font = `700 24px ${PIX}`;
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText("noticiasde.ia", 1022, 500);
  ctx.restore();

  // viñeta
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
};

export const AluReel: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`)]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("voice/voz.wav")} /> : null}
    </AbsoluteFill>
  );
};

// ================= miniatura =================
const drawThumb = (ctx: Ctx) => {
  const t = 0.4;
  ctx.save(); ctx.translate(0, -300); ctx.scale(1, 1.4); raysBg(ctx, t, "#ffb02e", "#ff8a1f", 540, 1100); ctx.restore();
  ctx.save();
  ctx.fillStyle = OUT; ctx.fillRect(60, 690, 960, 780);
  ctx.beginPath(); ctx.rect(70, 700, 940, 760); ctx.clip();
  caveBg(ctx, t, 1, 70, 1010);
  ctx.restore();
  aluV(ctx, 420, 980, 1.0, t, 1);
  bits(ctx, "0111", 300, 770, 50, { col: YEL });
  bits(ctx, "1101", 560, 770, 50, { col: CYAN });
  flashAt(ctx, 800, 1440, 15, t, { run: 0.8 });
  bolt(ctx, 600, 1180, 760, 1300, t, 1, 10, 3);
  flag(ctx, 160, 1440, "Z", 1, "#f4f2ea", 1, t);
  calc(ctx, 0, 0, 0, t, 0, 0);
  ctx.fillStyle = "rgba(5,6,14,0.55)"; ctx.fillRect(0, 220, W, 400);
  pixelTitle(ctx, "LA ALU", "CON SUPERHÉROES", 280, 1.08);
  chip(ctx, "¿SOLO SABE SUMAR?", 540, 600, 1.05, RED, "#fff", 32);
  mascot(ctx, { x: 920, y: 1700, s: 0.34, t: 0.4, talk: 0.9, dir: -1, aura: 0.6, ...GEST.cheer(0.4), viento: 0.9 } as any);
  chip(ctx, "CÓMO PIENSA TU CPU", 400, 1560, 1.2, "#11162a", "#fff", 30);
  chip(ctx, "noticiasde.ia", 400, 1660, 1.1, YEL, OUT, 30);
};

export const AluThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`700 30px ${MONO}`), document.fonts.load(`500 30px ${MONO}`)]).then(() => {
      drawThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
