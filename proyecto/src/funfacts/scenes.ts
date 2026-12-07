import { C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, glow, lerp, pop, prog, rays, rng, rr, shake, text, title, vGrad } from "../kit/core";
import { POSES, blinkAt, figure } from "../kit/chars";
import { building, ground, phone, pill, skyDusk } from "../kit/props";
import { GEST, mascot } from "../kit/mascota";
import { Timing } from "../kit/timing";
import timing from "../funfacts.timing.json";
import env from "../funfacts.env.json";

export type Scene = { name: string; from: number; draw: (ctx: Ctx, t: number, lt: number) => void };

const T = timing as unknown as Timing;
const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");
// A("palabra", desde) = inicio de la primera vez que se dice "palabra" a partir del segundo `desde`
export const A = (word: string, after = 0) => {
  const p = norm(word);
  const w = T.words.find((x) => norm(x.w) === p && x.start >= after - 0.01);
  if (!w) throw new Error(`Palabra no encontrada: ${word} desde ${after}`);
  return w.start;
};

const TEAL = "#7fe6da";
const TEAL_GLOW = "rgba(127,230,218,0.9)";
const RED = "#e0414e";
const RED_GLOW = "rgba(230,70,80,0.9)";
const GREEN = "#7dff9a";
const ENV = env as number[];
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type Gest = keyof typeof GEST;

const guide = (
  ctx: Ctx,
  t: number,
  x: number,
  y: number,
  s: number,
  gest: Gest | { armR: number; armL: number } = "explain",
  o: { dir?: 1 | -1; look?: [number, number]; enter?: number; alpha?: number; aura?: number } = {},
) => {
  const g = typeof gest === "string" ? GEST[gest](t) : gest;
  const e = o.enter !== undefined ? pop(prog(t, o.enter, 0.45)) : 1;
  if (e <= 0) return;
  return mascot(ctx, { x, y: y + (1 - e) * 60, s: s * (0.7 + 0.3 * e), t, talk: talkAt(t), blink: blinkAt(t, 4), look: o.look, dir: o.dir, aura: o.aura, alpha: (o.alpha ?? 1) * clamp(e * 1.5), ...g });
};

// ---------- fondos ----------
const room = (ctx: Ctx, a = "#3d2f4a", b = "#100b15", light: [number, number, string] = [540, 760, "rgba(244,178,107,0.22)"]) => {
  const g = ctx.createRadialGradient(540, 820, 80, 540, 900, 1250);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(-200, -200, W + 400, H + 400);
  glow(ctx, light[0], light[1], 760, light[2]);
};
const floor = (ctx: Ctx, y = 1400, color = "#1b1422") => ground(ctx, y, color);

// Insignia del número de dato (#1 … #5), arriba a la derecha bajo la zona de Instagram
const badge = (ctx: Ctx, t: number, t0: number, n: number) => {
  const p = pop(prog(t, t0, 0.4));
  if (p <= 0) return;
  ctx.save();
  ctx.translate(910, 300);
  ctx.scale(p, p);
  ctx.rotate(0.08);
  ctx.fillStyle = "rgba(150,25,35,0.95)";
  circle(ctx, 0, 0, 74);
  ctx.fill();
  ctx.strokeStyle = C.warm;
  ctx.lineWidth = 5;
  ctx.stroke();
  text(ctx, `#${n}`, 0, 4, { size: 64, weight: 900, color: C.cream });
  ctx.restore();
};

// Año grande en una etiqueta
const yearTag = (ctx: Ctx, t: number, t0: number, s: string, x: number, y: number, color = C.warm) => {
  const p = pop(prog(t, t0, 0.45));
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p, p);
  ctx.rotate(-0.05);
  text(ctx, s, 0, 0, { size: 150, weight: 900, color, glowColor: "rgba(244,178,107,0.8)", glowBlur: 30, stroke: C.ink, strokeWidth: 18, spacing: 0.03 });
  ctx.restore();
};

// ---------- props propios ----------
// Monitor CRT de los 60 con texto verde
const crt = (ctx: Ctx, x: number, y: number, s: number, screen: (c: Ctx, w: number, h: number) => void) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#d9cdb4";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  rr(ctx, -260, -220, 520, 420, 40);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#c2b597";
  rr(ctx, -150, 200, 300, 60, 14);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  rr(ctx, -215, -180, 430, 320, 30);
  ctx.clip();
  ctx.fillStyle = "#07170d";
  ctx.fillRect(-215, -180, 430, 320);
  ctx.translate(-215, -180);
  screen(ctx, 430, 320);
  // líneas de barrido
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let i = 0; i < 320; i += 6) ctx.fillRect(0, i, 430, 2);
  ctx.restore();
  glow(ctx, 0, -20, 300, "rgba(125,255,154,0.18)");
  // borde de luz cálida
  ctx.strokeStyle = "rgba(255,217,160,0.6)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-230, -232);
  ctx.lineTo(200, -232);
  ctx.stroke();
  ctx.restore();
};

const greenLines = (c: Ctx, lines: [string, number][], t: number) => {
  lines.forEach(([s, t0], i) => {
    const n = Math.floor(clamp((t - t0) / (s.length * 0.035)) * s.length);
    if (n <= 0) return;
    const cursor = n < s.length || Math.floor(t * 3) % 2 === 0 ? "▌" : "";
    text(c, s.slice(0, n) + (i === lines.length - 1 || n < s.length ? cursor : ""), 26, 50 + i * 62, {
      size: 32,
      weight: 700,
      align: "left",
      color: GREEN,
      glowColor: "rgba(125,255,154,0.8)",
      glowBlur: 12,
    });
  });
};

// Puerta (para que el creador salga de la sala)
const door = (ctx: Ctx, x: number, y: number, open: number) => {
  ctx.fillStyle = "#120c16";
  ctx.fillRect(x, y - 520, 260, 520);
  ctx.fillStyle = "rgba(255,210,150,0.35)";
  ctx.fillRect(x + 10, y - 510, 240 * open, 510);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#4a3352";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  ctx.beginPath();
  const w = 260 * (1 - open * 0.75);
  ctx.moveTo(0, 0);
  ctx.lineTo(w, -open * 40);
  ctx.lineTo(w, -520 - open * 40);
  ctx.lineTo(0, -520);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  circle(ctx, w - 30, -260, 12);
  ctx.fillStyle = C.warm;
  ctx.fill();
  ctx.restore();
};

const desk = (ctx: Ctx, x: number, y: number, w: number) => {
  ctx.fillStyle = "#5a3d32";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  rr(ctx, x - w / 2, y, w, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 40, y + 40);
  ctx.lineTo(x - w / 2 + 40, y + 260);
  ctx.moveTo(x + w / 2 - 40, y + 40);
  ctx.lineTo(x + w / 2 - 40, y + 260);
  ctx.stroke();
};

// Corazón (la secretaria y el chatbot)
const heart = (ctx: Ctx, x: number, y: number, s: number, color = "#ff7a8a") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(-60, -10, -40, -60, 0, -30);
  ctx.bezierCurveTo(40, -60, 60, -10, 0, 30);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

// Tablero de ajedrez en perspectiva plana (vista superior inclinada)
const board = (ctx: Ctx, x: number, y: number, size: number, light = "#e9d6b4", dark = "#7b5a48") => {
  const q = size / 8;
  ctx.fillStyle = C.ink;
  rr(ctx, x - size / 2 - 18, y - size / 2 - 18, size + 36, size + 36, 18);
  ctx.fill();
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      ctx.fillStyle = (i + j) % 2 ? dark : light;
      ctx.fillRect(x - size / 2 + i * q, y - size / 2 + j * q, q + 0.5, q + 0.5);
    }
};
// Pieza simple: "k" rey, "r" torre, "b" alfil, "p" peón
const piece = (ctx: Ctx, x: number, y: number, s: number, kind: "k" | "r" | "b" | "p", white: boolean) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = white ? "#fff4e0" : "#1d1622";
  ctx.strokeStyle = white ? C.ink : "#c9b9a0";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-26, 34);
  ctx.lineTo(26, 34);
  ctx.lineTo(18, 20);
  ctx.lineTo(-18, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  if (kind === "r") {
    ctx.rect(-16, -18, 32, 38);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -18);
    ctx.lineTo(-20, -32);
    ctx.lineTo(-10, -32);
    ctx.lineTo(-10, -24);
    ctx.lineTo(-4, -24);
    ctx.lineTo(-4, -32);
    ctx.lineTo(4, -32);
    ctx.lineTo(4, -24);
    ctx.lineTo(10, -24);
    ctx.lineTo(10, -32);
    ctx.lineTo(20, -32);
    ctx.lineTo(20, -18);
    ctx.closePath();
  } else if (kind === "b") {
    ctx.moveTo(-14, 20);
    ctx.quadraticCurveTo(-24, -10, 0, -36);
    ctx.quadraticCurveTo(24, -10, 14, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    circle(ctx, 0, -42, 7);
  } else if (kind === "k") {
    ctx.moveTo(-16, 20);
    ctx.lineTo(-20, -16);
    ctx.lineTo(20, -16);
    ctx.lineTo(16, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-4, -42, 8, 26);
    ctx.rect(-12, -34, 24, 8);
  } else {
    ctx.moveTo(-14, 20);
    ctx.lineTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(14, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    circle(ctx, 0, -16, 13);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

// Consola Atari 2600 (frontal de madera)
const atari = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  ctx.fillStyle = "#1a1418";
  ctx.beginPath();
  ctx.moveTo(-300, 0);
  ctx.lineTo(-260, -120);
  ctx.lineTo(260, -120);
  ctx.lineTo(300, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // franja de madera
  const g = ctx.createLinearGradient(-300, 0, 300, 0);
  g.addColorStop(0, "#7a4a2a");
  g.addColorStop(0.5, "#9a6236");
  g.addColorStop(1, "#6e4024");
  ctx.fillStyle = g;
  rr(ctx, -300, 0, 600, 90, 10);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(40,20,10,0.35)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-290, 15 + i * 13);
    ctx.bezierCurveTo(-100, 10 + i * 13, 100, 22 + i * 13, 290, 14 + i * 13);
    ctx.stroke();
  }
  // interruptores
  ctx.fillStyle = "#cfc6b8";
  for (let i = 0; i < 4; i++) {
    rr(ctx, -200 + i * 70 + (i > 1 ? 180 : 0), -95, 34, 50, 6);
    ctx.fill();
  }
  // ranura del cartucho
  ctx.fillStyle = "#0a0709";
  rr(ctx, -70, -112, 140, 30, 6);
  ctx.fill();
  text(ctx, "ATARI", 0, 46, { size: 34, weight: 900, color: "#f3e3c8", spacing: 0.3 });
  ctx.restore();
};

// Bocadillo de chat
const bubble = (ctx: Ctx, x: number, y: number, s: string, p: number, o: { bg?: string; fg?: string; size?: number; tail?: 1 | -1 } = {}) => {
  if (p <= 0) return;
  const size = o.size ?? 46;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop(p), pop(p));
  ctx.font = `800 ${size}px Montserrat`;
  const w = ctx.measureText(s).width + size * 1.2;
  const h = size * 1.9;
  ctx.fillStyle = o.bg ?? "#f6efe6";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2.4);
  ctx.fill();
  ctx.stroke();
  const tl = o.tail ?? -1;
  ctx.beginPath();
  ctx.moveTo(tl * (w / 2 - 40), h / 2 - 4);
  ctx.lineTo(tl * (w / 2 - 10), h / 2 + 30);
  ctx.lineTo(tl * (w / 2 - 80), h / 2 - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = o.bg ?? "#f6efe6";
  ctx.fillRect(tl * (w / 2 - 60) - 25, h / 2 - 12, 50, 10);
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop(p), pop(p));
  text(ctx, s, 0, 3, { size, color: o.fg ?? C.ink, weight: 800 });
  ctx.restore();
};

// Logo-icono de chatbot (nudo simple turquesa → genérico, no marca)
const chatIcon = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#10a37f";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  rr(ctx, -110, -90, 220, 170, 50);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-50, 75);
  ctx.lineTo(-80, 120);
  ctx.lineTo(-10, 78);
  ctx.closePath();
  ctx.fillStyle = "#10a37f";
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#fff";
    circle(ctx, -50 + i * 50, -5 + Math.sin(t * 8 + i) * 6, 14);
    ctx.fill();
  }
  ctx.restore();
};

// Moneda
const coin = (ctx: Ctx, x: number, y: number, r: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.max(0.15, Math.abs(Math.cos(rot))), 1);
  ctx.fillStyle = "#f2c14e";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  circle(ctx, 0, 0, r);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#b8862a";
  ctx.lineWidth = 5;
  circle(ctx, 0, 0, r * 0.72);
  ctx.stroke();
  text(ctx, "$", 0, 3, { size: r * 1.1, weight: 900, color: "#8a5e14" });
  ctx.restore();
};

// Máquina expendedora / tienda de oficina
const vending = (ctx: Ctx, x: number, y: number, s: number, t: number, sad = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.fillStyle = "#c8343f";
  rr(ctx, -200, -720, 400, 720, 26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#1c2433";
  rr(ctx, -165, -660, 240, 460, 14);
  ctx.fill();
  ctx.stroke();
  const r = rng(4);
  const cols = ["#f4b26b", "#7fe6da", "#fff1d6", "#a99bd0", "#e8893a", "#9be37a"];
  for (let j = 0; j < 4; j++) {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(-160, -560 + j * 110, 230, 6);
    for (let i = 0; i < 3; i++) {
      const gone = r() < sad;
      if (gone) continue;
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      // cubos metálicos en la balda de arriba
      if (j === 0) ctx.fillStyle = "#9aa3ad";
      rr(ctx, -150 + i * 75, -630 + j * 110, 55, 66, 8);
      ctx.fill();
    }
  }
  glow(ctx, -45, -430, 200, "rgba(170,220,255,0.18)");
  // panel
  ctx.fillStyle = "#2a1d24";
  rr(ctx, 100, -660, 75, 300, 10);
  ctx.fill();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = "#e9e3dc";
    circle(ctx, 120 + (i % 2) * 34, -630 + Math.floor(i / 2) * 45, 10);
    ctx.fill();
  }
  ctx.fillStyle = "#0e0a10";
  rr(ctx, -165, -160, 240, 90, 10);
  ctx.fill();
  ctx.restore();
};

// Gráfico de beneficios que se desploma
const lossChart = (ctx: Ctx, x: number, y: number, w: number, h: number, p: number) => {
  ctx.save();
  ctx.fillStyle = "rgba(20,14,26,0.88)";
  ctx.strokeStyle = "rgba(244,178,107,0.6)";
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.stroke();
  const pts = [0.35, 0.4, 0.3, 0.38, 0.62, 0.55, 0.78, 0.92];
  const n = Math.max(2, Math.floor(1 + p * (pts.length - 1)));
  ctx.strokeStyle = RED;
  ctx.lineWidth = 10;
  ctx.lineJoin = "round";
  ctx.shadowColor = RED_GLOW;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const px = x + 40 + (i / (pts.length - 1)) * (w - 80);
    const py = y + 40 + pts[i] * (h - 80);
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  text(ctx, "BENEFICIOS", x + w / 2, y + 36, { size: 28, color: "rgba(255,241,214,0.8)", spacing: 0.1 });
};

// Icono de guardar (marcador)
const bookmark = (ctx: Ctx, x: number, y: number, s: number, fill: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-60, -80);
  ctx.lineTo(60, -80);
  ctx.lineTo(60, 90);
  ctx.lineTo(0, 45);
  ctx.lineTo(-60, 90);
  ctx.closePath();
  ctx.fillStyle = fill > 0.5 ? C.cream : "rgba(0,0,0,0)";
  ctx.fill();
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
};

// Figura con americana azul marino y corbata roja (la promesa de la IA)
const suitFigure = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  const f = figure(ctx, { x, y, s, dir: 1, pose: POSES.wave(t), face: "happy", outfit: { kind: "shirt", color: "#22305a" }, blink: blinkAt(t, 9) });
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // corbata roja
  ctx.fillStyle = "#d32f3c";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -142);
  ctx.lineTo(8, -142);
  ctx.lineTo(12, -70);
  ctx.lineTo(0, -52);
  ctx.lineTo(-12, -70);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  return f;
};

// ================= ESCENAS =================

// 0. Gancho: "5 datos que parecen mentira"
const sHook = (ctx: Ctx, t: number, lt: number) => {
  const tCinco = A("cinco");
  const tMentira = A("mentira");
  const tUltimo = A("ultimo");
  const sh = shake(t, tMentira, 10, 0.4);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012, x: sh.x, y: sh.y });
  room(ctx, "#4a3560", "#120c18", [540, 900, "rgba(127,230,218,0.2)"]);
  rays(ctx, 540, 900, t, 1400, 16, 0.08, "190,255,245");
  floor(ctx, 1400, "#1d1526");
  // número 5 gigante
  const p = pop(prog(t, tCinco - 0.05, 0.5));
  ctx.save();
  ctx.translate(540, 860);
  ctx.scale(p, p);
  ctx.rotate(Math.sin(t * 2) * 0.03);
  text(ctx, "5", 0, 0, { size: 520, weight: 900, color: TEAL, glowColor: TEAL_GLOW, glowBlur: 60, stroke: C.ink, strokeWidth: 30 });
  ctx.restore();
  // tarjetas "?" alrededor
  const cards: [number, number, number][] = [
    [190, 700, -0.2],
    [890, 690, 0.18],
    [170, 1080, 0.14],
    [910, 1090, -0.16],
  ];
  cards.forEach(([x, y, r], i) => {
    const k = pop(prog(t, tCinco + 0.3 + i * 0.12, 0.4));
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2 + i) * 10);
    ctx.rotate(r);
    ctx.scale(k, k);
    ctx.fillStyle = "#2b2138";
    ctx.strokeStyle = C.warm;
    ctx.lineWidth = 6;
    rr(ctx, -80, -100, 160, 200, 20);
    ctx.fill();
    ctx.stroke();
    text(ctx, "?", 0, 6, { size: 110, weight: 900, color: C.warm, glowColor: "rgba(244,178,107,0.8)" });
    ctx.restore();
  });
  guide(ctx, t, 540, 1400, 0.4, t < tUltimo ? "point" : "shrug", { look: [0, -0.4] });
  ctx.restore();
  dust(ctx, t, 1, 26, "190,255,245");
  title(ctx, "DATOS DE LA IA", W / 2, 400, t, A("datos") - 0.1, { size: 92 });
  title(ctx, "QUE PARECEN MENTIRA", W / 2, 505, t, tMentira - 0.25, { size: 70, color: "#e8fffb", glowColor: TEAL_GLOW });
  pill(ctx, 540, 1250, "EL ÚLTIMO ES EL MÁS RARO", pop(prog(t, tUltimo - 0.1, 0.4)), 40, "rgba(150,25,35,0.95)");
};

// 1. ELIZA, 1966
const sEliza = (ctx: Ctx, t: number, lt: number) => {
  const t66 = A("1966");
  const tChat = A("chatbots");
  const tRep = A("repetia");
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.01 });
  room(ctx, "#2f3a3a", "#0c100e", [540, 900, "rgba(125,255,154,0.16)"]);
  floor(ctx, 1420, "#141a16");
  crt(ctx, 540, 940, 1.35, (c, w, h) => {
    text(c, "ELIZA", w / 2, 40, { size: 30, weight: 900, color: GREEN, spacing: 0.3, alpha: 0.7 });
    greenLines(c, [
      ["> ME SIENTO TRISTE", tRep - 0.6],
      ["¿POR QUÉ TE SIENTES", tRep + 0.1],
      ["  TRISTE?", tRep + 0.7],
    ], t);
  });
  guide(ctx, t, 880, 1420, 0.32, "point", { dir: -1, look: [-0.6, -0.2], enter: A("nacio") });
  ctx.restore();
  dust(ctx, t, 3, 18, "160,255,180");
  badge(ctx, t, lt > 0 ? A("en") - 0.1 : 0, 1);
  yearTag(ctx, t, t66 - 0.1, "1966", W / 2, 420, GREEN);
  title(ctx, "UNO DE LOS PRIMEROS CHATBOTS", W / 2, 550, t, tChat - 0.2, { size: 50, color: "#dfffe6", glowColor: "rgba(125,255,154,0.8)" });
  pill(ctx, 540, 1330, "SOLO REPETÍA TUS FRASES", pop(prog(t, tRep - 0.15, 0.4)), 38);
};

// 1b. La secretaria pide intimidad
const sSecretary = (ctx: Ctx, t: number, lt: number) => {
  const tSale = A("saliera");
  const tSolas = A("solas");
  const out = easeInOut(prog(t, tSale - 0.1, 1.1));
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  room(ctx, "#3d2f4a", "#100b15", [420, 900, "rgba(244,178,107,0.2)"]);
  floor(ctx, 1420);
  door(ctx, 760, 1420, out);
  desk(ctx, 330, 1180, 460);
  crt(ctx, 380, 1060, 0.55, (c) =>
    greenLines(c, [["HOLA, ¿EN QUÉ PIENSAS?", A("aun")]], t),
  );
  // secretaria sentada
  figure(ctx, { x: 160, y: 1250, s: 0.95, dir: 1, pose: POSES.type(t), face: t > tSolas ? "happy" : "neutral", outfit: { kind: "scarf", color: "#e8893a" }, blink: blinkAt(t, 3) });
  // creador: se va hacia la puerta
  if (out < 1) {
    const cx = lerp(620, 900, out);
    figure(ctx, {
      x: cx,
      y: 1246,
      s: 1,
      dir: out > 0 ? 1 : -1,
      pose: out > 0 && out < 1 ? POSES.run(t, 7) : POSES.stand,
      face: out > 0 ? "shock" : "neutral",
      outfit: { kind: "shirt", color: "#cfc6b8" },
      alpha: 1 - clamp((out - 0.75) * 4),
      blink: blinkAt(t, 5),
    });
  }
  if (t > tSolas - 0.2) {
    [0, 1, 2].forEach((i) => {
      const k = prog(t, tSolas - 0.2 + i * 0.25, 1.2);
      if (k > 0 && k < 1) heart(ctx, 330 + i * 50, 950 - k * 260, 0.8 + i * 0.2);
    });
  }
  ctx.restore();
  dust(ctx, t, 4, 18);
  badge(ctx, t, 0, 1);
  title(ctx, "«SAL DE LA SALA»", W / 2, 420, t, tSale - 0.15, { size: 86 });
  title(ctx, "QUIERO HABLAR CON ELLA", W / 2, 530, t, A("hablar") - 0.1, { size: 54, color: "#ffd6dc", glowColor: "rgba(255,120,140,0.8)" });
};

// 2. Deep Blue vs Kasparov
const sDeepBlue = (ctx: Ctx, t: number, lt: number) => {
  const t97 = A("1997");
  const tDer = A("derroto");
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.012 });
  room(ctx, "#283553", "#0b0e18", [540, 860, "rgba(120,170,255,0.2)"]);
  floor(ctx, 1420, "#121624");
  // ordenador (armario azul) a la derecha
  ctx.save();
  ctx.translate(820, 1420);
  ctx.fillStyle = "#1f3f8a";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  rr(ctx, -150, -760, 300, 760, 20);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = Math.sin(t * 9 + i * 1.7) > 0 ? "#7fd0ff" : "#26457a";
    ctx.fillRect(-110 + (i % 2) * 120, -700 + Math.floor(i / 2) * 70, 100, 18);
  }
  text(ctx, "DEEP BLUE", 0, -260, { size: 40, weight: 900, color: "#dbe9ff", spacing: 0.06 });
  ctx.restore();
  glow(ctx, 820, 900, 400, "rgba(120,170,255,0.25)");
  // Kasparov a la izquierda
  figure(ctx, { x: 210, y: 1246, s: 1, dir: 1, pose: t > tDer ? { ...POSES.stand, armF: [2.6, 0.9], headTilt: 0.2 } : POSES.inspect(t), face: t > tDer ? "shock" : "neutral", outfit: { kind: "shirt", color: "#3a3a46" }, blink: blinkAt(t, 6) });
  // tablero en el centro
  board(ctx, 470, 1000, 300);
  piece(ctx, 470 - 37 * 2, 1000 - 37 * 2.5, 1, "k", false);
  piece(ctx, 470 + 37 * 1.5, 1000 + 37 * 2.5, 1, "k", true);
  piece(ctx, 470 - 37 * 0.5, 1000 + 37 * 0.5, 1, "r", true);
  ctx.restore();
  dust(ctx, t, 6, 18, "180,210,255");
  badge(ctx, t, lt > 0 ? t97 - 0.4 : 0, 2);
  yearTag(ctx, t, t97 - 0.1, "1997", W / 2, 420, "#a9c9ff");
  title(ctx, "MÁQUINA 1 · HUMANO 0", W / 2, 560, t, tDer - 0.1, { size: 58, color: "#dbe9ff", glowColor: "rgba(120,170,255,0.9)" });
};

// 2b. El fallo: jugada al azar
const sGlitch = (ctx: Ctx, t: number, lt: number) => {
  const tFallo = A("fallo");
  const tAzar = A("azar");
  const tSegun = A("segun");
  const tDesc = A("descolocar");
  const sh = shake(t, tFallo, 14, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.05 + lt * 0.012, x: sh.x, y: sh.y });
  room(ctx, "#283553", "#0b0e18", [540, 860, "rgba(120,170,255,0.2)"]);
  board(ctx, 540, 960, 560);
  const q = 70;
  piece(ctx, 540 - q * 1.5, 960 + q * 2.5, 1.6, "k", true);
  piece(ctx, 540 + q * 2.5, 960 - q * 2.5, 1.6, "k", false);
  // la torre negra salta a una casilla al azar
  const jump = easeInOut(prog(t, tAzar - 0.2, 0.6));
  const rx = lerp(540 - q * 2.5, 540 + q * 0.5, jump);
  const ry = lerp(960 - q * 0.5, 960 + q * 1.5, jump) - Math.sin(jump * Math.PI) * 120;
  piece(ctx, rx, ry, 1.6, "r", false);
  if (t > tFallo - 0.1 && t < tFallo + 1.4) {
    // glitch: bandas desplazadas
    const r = rng(Math.floor(t * 20));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "rgba(255,40,80,0.18)" : "rgba(60,200,255,0.18)";
      ctx.fillRect(0, 600 + r() * 760, W, 10 + r() * 30);
    }
    ctx.restore();
  }
  // dado: "al azar"
  const dp = pop(prog(t, tAzar - 0.1, 0.4));
  if (dp > 0) {
    ctx.save();
    ctx.translate(790, 1300);
    ctx.rotate(t * 3);
    ctx.scale(dp, dp);
    ctx.fillStyle = C.cream;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    rr(ctx, -60, -60, 120, 120, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.ink;
    [[-28, -28], [28, 28], [0, 0], [28, -28], [-28, 28]].forEach(([a, b]) => {
      circle(ctx, a, b, 11);
      ctx.fill();
    });
    ctx.restore();
  }
  // Kasparov desconcertado (abajo a la izquierda)
  if (t > tSegun - 0.3) {
    figure(ctx, { x: 200, y: 1400, s: 0.9, dir: 1, pose: { ...POSES.stand, armF: [2.9, 1.2], headTilt: 0.25 }, face: "worried", outfit: { kind: "shirt", color: "#3a3a46" }, blink: blinkAt(t, 6) });
    [0, 1, 2].forEach((i) => {
      const k = pop(prog(t, tDesc - 0.2 + i * 0.15, 0.4));
      if (k > 0) text(ctx, "?", 120 + i * 80, 1080 - i * 30 + Math.sin(t * 3 + i) * 8, { size: 90 * k, weight: 900, color: C.warm, stroke: C.ink, strokeWidth: 10 });
    });
  }
  guide(ctx, t, 960, 1390, 0.22, "shrug", { dir: -1, enter: tSegun - 0.1 });
  ctx.restore();
  badge(ctx, t, 0, 2);
  title(ctx, "UN BUG", W / 2, 420, t, tFallo - 0.1, { size: 110, color: "#ffd0d4", glowColor: RED_GLOW, out: tSegun - 0.3 });
  title(ctx, "JUGADA AL AZAR", W / 2, 540, t, tAzar - 0.15, { size: 64, out: tSegun - 0.3 });
  title(ctx, "¿Y SI FUE GENIAL?", W / 2, 470, t, tSegun - 0.1, { size: 84 });
};

// 3. Atari 1979 vs ChatGPT
const sAtari = (ctx: Ctx, t: number, lt: number) => {
  const t25 = A("2025");
  const tAt = A("atari");
  const tFacil = A("facil");
  const tPerd = A("perdio");
  const tConf = A("confundia");
  const sh = shake(t, tPerd, 16, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012, x: sh.x, y: sh.y });
  room(ctx, "#4a3346", "#120b12", [540, 900, "rgba(244,178,107,0.22)"]);
  floor(ctx, 1430, "#1f1520");
  // tele vieja con tablero pixelado
  ctx.save();
  ctx.translate(470, 920);
  ctx.fillStyle = "#3b2a22";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  rr(ctx, -330, -240, 660, 470, 40);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  rr(ctx, -290, -205, 480, 400, 50);
  ctx.clip();
  ctx.fillStyle = "#1a2a6a";
  ctx.fillRect(-290, -205, 480, 400);
  const q = 40;
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      ctx.fillStyle = (i + j) % 2 ? "#c74d2a" : "#d8a85a";
      ctx.fillRect(-210 + i * q, -165 + j * q, q, q);
    }
  // piezas pixeladas
  ctx.fillStyle = "#101010";
  ctx.fillRect(-210 + 3 * q + 10, -165 + 0 * q + 6, 20, 28);
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(-210 + 4 * q + 10, -165 + 7 * q + 6, 20, 28);
  ctx.fillRect(-210 + 2 * q + 10, -165 + 5 * q + 6, 20, 28);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  for (let i = -205; i < 200; i += 6) ctx.fillRect(-290, i, 480, 2);
  ctx.restore();
  ctx.fillStyle = "#c8b08a";
  circle(ctx, 255, -100, 26);
  ctx.fill();
  circle(ctx, 255, 0, 26);
  ctx.fill();
  ctx.restore();
  atari(ctx, 540, 1300, 0.85);
  // ChatGPT (icono genérico) a la derecha, que se encoge al perder
  const lose = easeOut(prog(t, tPerd, 0.5));
  chatIcon(ctx, 900, 760 + lose * 40, 0.55 - lose * 0.08, t);
  if (t > tPerd) {
    ctx.save();
    ctx.translate(900, 760);
    ctx.scale(0.75, 0.75);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    const k = prog(t, tPerd, 0.25);
    ctx.beginPath();
    ctx.moveTo(-90, -80);
    ctx.lineTo(-90 + 180 * k, -80 + 170 * k);
    ctx.stroke();
    ctx.restore();
  }
  pill(ctx, 540, 560, "NIVEL: EL MÁS FÁCIL", pop(prog(t, tFacil - 0.4, 0.4)) * (1 - prog(t, tPerd - 0.15, 0.15)), 38);
  // confusión torre/alfil
  if (t > tConf - 0.2) {
    const k = pop(prog(t, tConf - 0.2, 0.4));
    ctx.save();
    ctx.translate(540, 1050);
    ctx.scale(k, k);
    ctx.fillStyle = "rgba(20,14,26,0.9)";
    rr(ctx, -260, -100, 520, 200, 30);
    ctx.fill();
    piece(ctx, -140, 10, 2, "r", true);
    text(ctx, "=", 0, 0, { size: 110, weight: 900, color: C.warm });
    piece(ctx, 140, 10, 2, "b", true);
    text(ctx, "?", 220, -70, { size: 80, weight: 900, color: RED, stroke: C.ink, strokeWidth: 8 });
    ctx.restore();
  }
  guide(ctx, t, 170, 1440, 0.3, t > tPerd ? "shrug" : "point", { dir: 1, look: [0.6, -0.3] });
  ctx.restore();
  dust(ctx, t, 8, 18);
  badge(ctx, t, lt > 0 ? t25 - 0.4 : 0, 3);
  title(ctx, "CHATGPT vs ATARI 1979", W / 2, 420, t, tAt - 0.3, { size: 66, out: tPerd - 0.2 });
  if (t > tPerd - 0.05) {
    const k = pop(prog(t, tPerd - 0.05, 0.35));
    ctx.save();
    ctx.translate(540, 450);
    ctx.rotate(-0.06);
    ctx.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k);
    ctx.globalAlpha = clamp(k * 2);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 10;
    rr(ctx, -320, -70, 640, 140, 18);
    ctx.stroke();
    text(ctx, "Y PERDIÓ", 0, 4, { size: 96, weight: 900, color: RED, glowColor: RED_GLOW, spacing: 0.08 });
    ctx.restore();
  }
};

// 4. "Por favor" y "gracias" cuestan millones
const sPlease = (ctx: Ctx, t: number, lt: number) => {
  const tPor = A("por");
  const tGr = A("gracias");
  const tCuesta = A("cuesta");
  const tDec = A("decenas");
  const tBien = A("bien");
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  room(ctx, "#3b3a2a", "#100f0a", [540, 900, "rgba(242,193,78,0.22)"]);
  rays(ctx, 540, 1000, t, 1400, 14, 0.07, "255,220,140");
  floor(ctx, 1420, "#1c1a12");
  bubble(ctx, 340, 760, "Por favor", prog(t, tPor - 0.1, 0.3), { tail: 1 });
  bubble(ctx, 720, 900, "¡Gracias!", prog(t, tGr - 0.1, 0.3), { tail: -1, bg: "#d9f3f1" });
  // monedas que caen
  if (t > tCuesta - 0.2) {
    const r = rng(9);
    for (let i = 0; i < 22; i++) {
      const t0 = tCuesta - 0.2 + r() * 2.5;
      const x = 120 + r() * 840;
      const k = (t - t0) / 1.6;
      if (k < 0) continue;
      const y = Math.min(1390, 650 + k * k * 900);
      coin(ctx, x, y, 36 + r() * 14, t * 6 + i);
    }
  }
  // contador
  const cp = pop(prog(t, tDec - 0.15, 0.45));
  if (cp > 0) {
    ctx.save();
    ctx.translate(540, 1130);
    ctx.scale(cp, cp);
    ctx.fillStyle = "rgba(20,14,10,0.92)";
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 6;
    rr(ctx, -380, -90, 760, 180, 30);
    ctx.fill();
    ctx.stroke();
    text(ctx, "DECENAS DE MILLONES $", 0, 4, { size: 62, weight: 900, color: "#f2c14e", glowColor: "rgba(242,193,78,0.8)", maxWidth: 700 });
    ctx.restore();
  }
  // cita de Sam Altman
  const qp = pop(prog(t, tBien - 0.15, 0.4));
  if (qp > 0) {
    ctx.save();
    ctx.translate(540, 1320);
    ctx.rotate(-0.03);
    ctx.scale(qp, qp);
    ctx.fillStyle = C.cream;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    rr(ctx, -330, -60, 660, 120, 26);
    ctx.fill();
    ctx.stroke();
    text(ctx, "«BIEN GASTADOS»", 0, -6, { size: 50, weight: 900, color: C.ink });
    text(ctx, "— SAM ALTMAN, OPENAI", 0, 36, { size: 22, weight: 700, color: "#5a4a50" });
    ctx.restore();
  }
  guide(ctx, t, 950, 1400, 0.24, t > tBien ? "cheer" : "explain", { dir: -1, enter: tPor + 0.2 });
  ctx.restore();
  dust(ctx, t, 10, 22, "255,220,140");
  badge(ctx, t, lt > 0 ? A("decirle") - 0.1 : 0, 4);
  title(ctx, "SER EDUCADO", W / 2, 420, t, A("decirle") - 0.1, { size: 96 });
  title(ctx, "CUESTA DINERO", W / 2, 530, t, tCuesta - 0.1, { size: 76, color: "#ffe6a8", glowColor: "rgba(242,193,78,0.9)" });
};

// 5. La IA que llevó una tienda
const sShop = (ctx: Ctx, t: number, lt: number) => {
  const tAnt = A("anthropic");
  const tTienda = A("tienda");
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  room(ctx, "#3d2f4a", "#100b15", [540, 860, "rgba(244,178,107,0.24)"]);
  // ventana de oficina con ciudad desenfocada
  ctx.save();
  rr(ctx, 80, 560, 920, 560, 20);
  ctx.clip();
  skyDusk(ctx, 0.2);
  const r = rng(5);
  for (let i = 0; i < 8; i++) {
    const bh = 200 + r() * 260;
    building(ctx, 80 + i * 120, 1120 - bh, 100, bh + 50, { color: "#3a2d50", cols: 2, rows: 6, seed: i + 7 });
  }
  ctx.restore();
  ctx.strokeStyle = "#120c16";
  ctx.lineWidth = 18;
  rr(ctx, 80, 560, 920, 560, 20);
  ctx.stroke();
  floor(ctx, 1420);
  vending(ctx, 360, 1420, 1.0, t, 0);
  // cartel
  const sp = pop(prog(t, tTienda - 0.2, 0.4));
  if (sp > 0) {
    ctx.save();
    ctx.translate(360, 640);
    ctx.scale(sp, sp);
    ctx.rotate(-0.04);
    ctx.fillStyle = C.cream;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    rr(ctx, -200, -50, 400, 100, 20);
    ctx.fill();
    ctx.stroke();
    text(ctx, "TIENDA IA", 0, 4, { size: 54, weight: 900, color: C.ink, spacing: 0.08 });
    ctx.restore();
  }
  guide(ctx, t, 780, 1420, 0.38, "explain", { dir: -1, look: [-0.6, -0.1] });
  ctx.restore();
  dust(ctx, t, 12, 22);
  badge(ctx, t, lt > 0 ? A("raro", A("gastados")) - 0.3 : 0, 5);
  title(ctx, "EL MÁS RARO", W / 2, 420, t, A("raro", A("gastados")) - 0.2, { size: 96, color: "#ffd0d4", glowColor: RED_GLOW });
  title(ctx, "UNA IA LLEVA UNA TIENDA", W / 2, 530, t, tAnt - 0.1, { size: 56 });
};

// 5b. Pierde dinero, se inventa a alguien, promete ir en traje
const sShop2 = (ctx: Ctx, t: number, lt: number) => {
  const tPer = A("perdio", A("tienda"));
  const tInv = A("invento");
  const tProm = A("prometio");
  const tAm = A("americana");
  const tCorb = A("corbata");
  const sh = shake(t, tAm, 8, 0.4);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.014, x: sh.x, y: sh.y });
  room(ctx, "#3d2f4a", "#100b15", [540, 860, "rgba(244,178,107,0.24)"]);
  floor(ctx, 1420);
  vending(ctx, 210, 1420, 0.72, t, clamp((t - tPer) / 2) * 0.6);
  const before = t < tProm - 0.2;
  if (before) {
    lossChart(ctx, 420, 600, 560, 380, easeOut(prog(t, tPer - 0.1, 1.2)));
    // persona inventada: silueta punteada
    const ip = pop(prog(t, tInv - 0.1, 0.4));
    if (ip > 0) {
      ctx.save();
      ctx.globalAlpha = 0.85 * clamp(ip);
      ctx.setLineDash([18, 14]);
      ctx.strokeStyle = C.lavender;
      ctx.lineWidth = 10;
      circle(ctx, 720, 1080, 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(720, 1140);
      ctx.lineTo(720, 1300);
      ctx.moveTo(720, 1300);
      ctx.lineTo(670, 1410);
      ctx.moveTo(720, 1300);
      ctx.lineTo(770, 1410);
      ctx.moveTo(720, 1180);
      ctx.lineTo(650, 1260);
      ctx.moveTo(720, 1180);
      ctx.lineTo(790, 1260);
      ctx.stroke();
      ctx.restore();
      text(ctx, "?", 720, 1080, { size: 90, weight: 900, color: C.lavender, alpha: clamp(ip) });
      pill(ctx, 720, 1000 - 0, "NO EXISTE", ip, 30, "rgba(60,40,90,0.95)");
    }
  } else {
    // globo de pensamiento con la figura trajeada
    const bp = pop(prog(t, tProm - 0.2, 0.5));
    ctx.save();
    ctx.translate(680, 1010);
    ctx.scale(bp * 0.9, bp * 0.9);
    ctx.fillStyle = "rgba(255,241,214,0.95)";
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 330, 330, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 322, 322, 0, 0, Math.PI * 2);
    ctx.clip();
    glow(ctx, 0, 0, 300, "rgba(244,178,107,0.5)");
    suitFigure(ctx, 0, 60, 1.05, t);
    // caja de pedido
    ctx.fillStyle = "#c08a55";
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 7;
    rr(ctx, 110, 120, 120, 90, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    [[420, 1260, 34], [480, 1190, 24]].forEach(([x, y, r]) => {
      ctx.fillStyle = "rgba(255,241,214,0.95)";
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 6;
      circle(ctx, x, y, r * bp);
      ctx.fill();
      ctx.stroke();
    });
    pill(ctx, 320, 620, "AMERICANA AZUL", pop(prog(t, tAm - 0.1, 0.4)), 30, "rgba(34,48,90,0.95)");
    pill(ctx, 780, 620, "CORBATA ROJA", pop(prog(t, tCorb - 0.1, 0.4)), 30, "rgba(170,30,40,0.95)");
  }
  guide(ctx, t, 950, 1400, 0.22, before ? "shrug" : "cheer", { dir: -1, aura: 0.4 });
  ctx.restore();
  dust(ctx, t, 13, 18);
  badge(ctx, t, 0, 5);
  title(ctx, "PERDIÓ DINERO", W / 2, 420, t, tPer - 0.1, { size: 92, color: "#ffd0d4", glowColor: RED_GLOW, out: tInv - 0.25 });
  title(ctx, "SE INVENTÓ A ALGUIEN", W / 2, 420, t, tInv - 0.1, { size: 70, out: tProm - 0.3 });
  title(ctx, "«LO LLEVO YO", W / 2, 400, t, tProm - 0.1, { size: 84 });
  title(ctx, "EN PERSONA»", W / 2, 500, t, A("persona", tProm) - 0.1, { size: 84 });
};

// 6. ¿Cuál te ha sorprendido más? + guárdalo
const sQuestion = (ctx: Ctx, t: number, lt: number) => {
  const tCual = A("cual");
  const tGuarda = A("guardalo");
  ctx.save();
  camera(ctx, { zoom: 1.04 - lt * 0.01 });
  room(ctx, "#4a3560", "#120c18", [540, 900, "rgba(127,230,218,0.2)"]);
  rays(ctx, 540, 900, t, 1300, 14, 0.07, "190,255,245");
  floor(ctx, 1400, "#1d1526");
  const items = ["ELIZA", "DEEP BLUE", "ATARI", "POR FAVOR", "LA TIENDA"];
  items.forEach((s, i) => {
    const k = pop(prog(t, tCual + i * 0.12, 0.4));
    const y = 690 + i * 105;
    if (k <= 0) return;
    ctx.save();
    ctx.translate(540, y);
    ctx.scale(k, k);
    ctx.fillStyle = "rgba(20,14,26,0.85)";
    ctx.strokeStyle = i === 4 ? RED : "rgba(244,178,107,0.6)";
    ctx.lineWidth = 4;
    rr(ctx, -300, -42, 600, 84, 42);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${i + 1}`, -250, 3, { size: 44, weight: 900, color: C.warm });
    text(ctx, s, 20, 3, { size: 42, weight: 800, color: C.cream });
    ctx.restore();
  });
  const bp = pop(prog(t, tGuarda - 0.1, 0.45));
  if (bp > 0) {
    ctx.save();
    ctx.translate(860, 1270);
    ctx.scale(bp, bp);
    ctx.rotate(Math.sin(t * 4) * 0.08);
    glow(ctx, 0, 0, 160, "rgba(244,178,107,0.5)");
    bookmark(ctx, 0, 0, 0.9, 1);
    ctx.restore();
  }
  guide(ctx, t, 270, 1460, 0.34, t > tGuarda ? "point" : "shrug", { enter: tCual - 0.1, look: [0.5, -0.2] });
  ctx.restore();
  dust(ctx, t, 14, 20, "190,255,245");
  title(ctx, "¿CUÁL TE HA", W / 2, 400, t, tCual - 0.1, { size: 92, color: "#e8fffb", glowColor: TEAL_GLOW });
  title(ctx, "SORPRENDIDO MÁS?", W / 2, 505, t, A("sorprendido") - 0.1, { size: 80, color: "#e8fffb", glowColor: TEAL_GLOW });
  pill(ctx, 520, 1290, "GUÁRDALO", bp, 44, "rgba(150,25,35,0.95)");
};

// 7. Sígueme (la mascota es la foto de perfil)
const sCTA = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("sigueme") - 0.1;
  const tTap = A("noticiasde.ia") + 0.3;
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt * 0.01 });
  room(ctx, "#4a3560", "#120c18", [540, 900, "rgba(127,230,218,0.2)"]);
  floor(ctx, 1380, "#21182a");
  rays(ctx, 540, 700, t, 1200, 14, 0.08, "190,255,245");
  const pp = pop(prog(t, t0 + 0.1, 0.5));
  if (pp > 0) {
    ctx.save();
    ctx.translate(300, 860);
    ctx.scale(pp * 0.72, pp * 0.72);
    phone(ctx, 0, 0, 1.25, (c, w, h) => {
      c.fillStyle = "#1c1424";
      c.fillRect(0, 0, w, h);
      c.save();
      circle(c, w / 2, 170, 95);
      c.clip();
      c.fillStyle = vGrad(c, 75, 265, [
        [0, "#fde7d6"],
        [1, "#d9f3f1"],
      ]);
      c.fillRect(w / 2 - 95, 75, 190, 190);
      mascot(c, { x: w / 2, y: 310, s: 0.27, t, talk: 0, blink: blinkAt(t, 7), aura: 0, bob: false, ...GEST.idle(t) });
      c.restore();
      c.strokeStyle = "#d63c4a";
      c.lineWidth = 6;
      circle(c, w / 2, 170, 98);
      c.stroke();
      text(c, "noticiasde.ia", w / 2, 320, { size: 38, color: C.cream });
      text(c, "La tecnología que te rodea", w / 2, 372, { size: 22, color: "#bfb1cf", weight: 600 });
      const followed = t > tTap + 0.15;
      c.fillStyle = followed ? "#3a2f4c" : "#d63c4a";
      rr(c, 50, 440, w - 100, 90, 45);
      c.fill();
      text(c, followed ? "SIGUIENDO ✓" : "SEGUIR", w / 2, 487, { size: 36, color: "#fff" });
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ["#3d3050", "#2a4a50", "#4a2a34"][i % 3];
        c.fillRect(20 + (i % 3) * ((w - 40) / 3), 570 + Math.floor(i / 3) * 110, (w - 40) / 3 - 8, 102);
      }
    });
    const ripple = prog(t, tTap + 0.1, 0.5);
    if (ripple > 0 && ripple < 1) {
      ctx.strokeStyle = `rgba(255,240,220,${1 - ripple})`;
      ctx.lineWidth = 6;
      circle(ctx, 0, 115, 30 + ripple * 120);
      ctx.stroke();
    }
    ctx.restore();
  }
  guide(ctx, t, 780, 1380, 0.46, "wave", { dir: -1, look: [-0.4, 0.2] });
  ctx.restore();
  dust(ctx, t, 16, 30, "190,255,245");
  title(ctx, "SÍGUEME", W / 2, 420, t, t0, { size: 110 });
  title(ctx, "noticiasde.ia", W / 2, 530, t, A("noticiasde.ia") - 0.05, { size: 70, color: "#e8fffb", glowColor: TEAL_GLOW, spacing: 0.04 });
};

export const CUTS = {
  eliza: A("en") - 0.3,
  secretary: A("aun") - 0.3,
  deepblue: A("en", A("solas")) - 0.3,
  glitch: A("pero", A("1997")) - 0.3,
  atari: A("en", A("descolocar")) - 0.3,
  please: A("decirle") - 0.3,
  shop: A("y", A("gastados")) - 0.3,
  shop2: A("perdio", A("tienda")) - 0.3,
  question: A("cual") - 0.3,
  cta: A("sigueme") - 0.3,
};

export const SCENES: Scene[] = [
  { name: "hook", from: 0, draw: sHook },
  { name: "eliza", from: CUTS.eliza, draw: sEliza },
  { name: "secretary", from: CUTS.secretary, draw: sSecretary },
  { name: "deepblue", from: CUTS.deepblue, draw: sDeepBlue },
  { name: "glitch", from: CUTS.glitch, draw: sGlitch },
  { name: "atari", from: CUTS.atari, draw: sAtari },
  { name: "please", from: CUTS.please, draw: sPlease },
  { name: "shop", from: CUTS.shop, draw: sShop },
  { name: "shop2", from: CUTS.shop2, draw: sShop2 },
  { name: "question", from: CUTS.question, draw: sQuestion },
  { name: "cta", from: CUTS.cta, draw: sCTA },
];

// ---------- Miniatura (1080×1920; lo importante dentro de y ≈ 285–1635) ----------
export const drawThumb = (ctx: Ctx, t = 0.6) => {
  room(ctx, "#4a3560", "#120c18", [540, 1000, "rgba(127,230,218,0.25)"]);
  rays(ctx, 540, 1000, t, 1500, 18, 0.1, "190,255,245");
  ground(ctx, 1450, "#1d1526");
  ctx.save();
  ctx.translate(540, 1060);
  ctx.rotate(-0.04);
  text(ctx, "5", 0, 0, { size: 560, weight: 900, color: TEAL, glowColor: TEAL_GLOW, glowBlur: 60, stroke: C.ink, strokeWidth: 30, alpha: 0.9 });
  ctx.restore();
  [[190, 900, -0.2], [890, 880, 0.18]].forEach(([x, y, r]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.fillStyle = "#2b2138";
    ctx.strokeStyle = C.warm;
    ctx.lineWidth = 6;
    rr(ctx, -80, -100, 160, 200, 20);
    ctx.fill();
    ctx.stroke();
    text(ctx, "?", 0, 6, { size: 110, weight: 900, color: C.warm, glowColor: "rgba(244,178,107,0.8)" });
    ctx.restore();
  });
  mascot(ctx, { x: 540, y: 1620, s: 0.42, t, talk: 0.6, blink: false, look: [0, -0.4], ...GEST.shrug(t) });
  const big = (s: string, y: number, size: number, color: string, gc: string) =>
    text(ctx, s, W / 2, y, { size, weight: 900, color, glowColor: gc, glowBlur: 36, spacing: 0.04, stroke: C.ink, strokeWidth: size * 0.14, maxWidth: 1000 });
  big("DATOS DE IA", 400, 120, C.cream, "rgba(244,178,107,0.9)");
  big("QUE PARECEN", 530, 104, "#e8fffb", TEAL_GLOW);
  big("MENTIRA", 650, 140, "#ffd0d4", RED_GLOW);
  text(ctx, "noticiasde.ia", W / 2, 1810, { size: 40, weight: 800, color: "rgba(255,241,214,0.85)", spacing: 0.06 });
};
