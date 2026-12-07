import {
  C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, glow, layer, lerp, measure, pop, prog, rays, rng, rr, shake, text, title, vGrad,
} from "../kit/core";
import { POSES, blinkAt, figure } from "../kit/chars";
import { building, calendarPage, check, codeLines, ground, laptop, padlock, phone, pill, skyDusk } from "../kit/props";
import { GEST, mascot } from "../kit/mascota";
import { Timing } from "../kit/timing";
import timing from "../chatgpt.timing.json";
import env from "../chatgpt.env.json";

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
const RED_GLOW = "rgba(230,70,80,0.9)";
const ENV = env as number[];
const talkAt = (t: number) => {
  const i = Math.floor(t * 30);
  return ENV[i] ?? 0;
};
type Gest = keyof typeof GEST;
// La mascota explicando: boca con la voz, parpadeo, gesto
const guide = (
  ctx: Ctx,
  t: number,
  x: number,
  y: number,
  s: number,
  gest: Gest | { armR: number; armL: number } = "explain",
  o: { dir?: 1 | -1; look?: [number, number]; enter?: number; alpha?: number } = {},
) => {
  const g = typeof gest === "string" ? GEST[gest](t) : gest;
  const e = o.enter !== undefined ? pop(prog(t, o.enter, 0.45)) : 1;
  if (e <= 0) return;
  return mascot(ctx, { x, y: y + (1 - e) * 60, s: s * (0.7 + 0.3 * e), t, talk: talkAt(t), blink: blinkAt(t, 4), look: o.look, dir: o.dir, alpha: (o.alpha ?? 1) * clamp(e * 1.5), ...g });
};

// ---------- fondos ----------
const room = (ctx: Ctx, t: number, a = "#4a3530", b = "#140c0d", light: [number, number, string] = [540, 760, "rgba(244,178,107,0.25)"]) => {
  const g = ctx.createRadialGradient(540, 820, 80, 540, 900, 1250);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(-150, -150, W + 300, H + 300);
  glow(ctx, light[0], light[1], 760, light[2]);
};
const city = (ctx: Ctx, t: number, dark = 0.25, seed = 3) =>
  layer(ctx, 7, (c) => {
    skyDusk(c, dark);
    rays(c, 540, 900, t, 1300, 14, 0.07);
    glow(c, 540, 900, 300, "rgba(255,236,200,0.7)");
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
      const bw = 110 + r() * 90;
      const bh = 360 + r() * 380;
      building(c, i * 125 - 30, 1300 - bh, bw, bh + 600, { color: "#3a2d50", cols: 2, rows: 8, seed: i + seed * 10 });
    }
  });
const floor = (ctx: Ctx, y = 1400, color = "#1b1422") => ground(ctx, y, color);

// ---------- props propios del vídeo ----------
// Ventana de chat (genérica, sin logos de marca)
const chatWindow = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, lines: { me: boolean; text: string; at: number }[], titleTxt = "ChatGPT") => {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, x - w / 2 + 12, y - h / 2 + 16, w, h, 34);
  ctx.fill();
  ctx.fillStyle = "#211a2c";
  rr(ctx, x - w / 2, y - h / 2, w, h, 34);
  ctx.fill();
  ctx.strokeStyle = "rgba(127,230,218,0.6)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#2c2340";
  rr(ctx, x - w / 2, y - h / 2, w, 86, 34);
  ctx.fill();
  ctx.fillRect(x - w / 2, y - h / 2 + 50, w, 36);
  ["#e86a5a", "#f2c14e", "#7fe6a0"].forEach((c, i) => {
    ctx.fillStyle = c;
    circle(ctx, x - w / 2 + 40 + i * 34, y - h / 2 + 43, 10);
    ctx.fill();
  });
  text(ctx, titleTxt, x, y - h / 2 + 45, { size: 34, color: C.cream, weight: 800 });
  let cy = y - h / 2 + 130;
  lines.forEach((l) => {
    const a = clamp(prog(t, l.at, 0.25));
    if (a <= 0) return;
    const n = l.me ? l.text.length : Math.floor(l.text.length * clamp((t - l.at) / Math.max(0.4, l.text.length * 0.035)));
    const s = l.text.slice(0, n);
    const tw = Math.min(w - 120, measure(ctx, l.text, 32, 700) + 50);
    const bx = l.me ? x + w / 2 - 40 - tw : x - w / 2 + 40;
    ctx.globalAlpha = a;
    ctx.fillStyle = l.me ? "#4a3d6e" : "#14b8bd";
    rr(ctx, bx, cy, tw, 66, 28);
    ctx.fill();
    ctx.globalAlpha = 1;
    text(ctx, s, bx + 25, cy + 35, { size: 32, align: "left", color: l.me ? C.cream : "#06272a", weight: 700, alpha: a });
    cy += 86;
  });
  ctx.restore();
};

// Hoja de artículo científico
const paper = (ctx: Ctx, x: number, y: number, s: number, rot: number, t: number, glowA = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  if (glowA > 0) glow(ctx, 0, 0, 520, "rgba(255,220,160,0.8)", glowA);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -250, -330, 520, 680, 18);
  ctx.fill();
  ctx.fillStyle = "#f6efe3";
  rr(ctx, -260, -340, 520, 680, 18);
  ctx.fill();
  text(ctx, "Attention Is", 0, -250, { size: 48, color: C.ink, weight: 900 });
  text(ctx, "All You Need", 0, -192, { size: 48, color: C.ink, weight: 900 });
  text(ctx, "Google · 2017", 0, -130, { size: 28, color: "#6b5a7a", weight: 700 });
  ctx.fillStyle = "#cfc4b4";
  for (let i = 0; i < 9; i++) {
    const w = i % 4 === 3 ? 260 : 420;
    rr(ctx, -210, -70 + i * 34, w, 14, 7);
    ctx.fill();
  }
  // mini diagrama de bloques
  ctx.strokeStyle = "#8a7d99";
  ctx.lineWidth = 4;
  for (let i = 0; i < 2; i++) {
    rr(ctx, -150 + i * 170, 240, 130, 60, 12);
    ctx.stroke();
  }
  ctx.restore();
};

// Pieza de puzle
const puzzle = (ctx: Ctx, x: number, y: number, s: number, rot: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-100, -100);
  ctx.lineTo(-25, -100);
  ctx.arc(0, -110, 30, Math.PI * 0.8, Math.PI * 2.2);
  ctx.lineTo(100, -100);
  ctx.lineTo(100, -25);
  ctx.arc(110, 0, 30, Math.PI * 1.3, Math.PI * 2.7);
  ctx.lineTo(100, 100);
  ctx.lineTo(-100, 100);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 40;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.restore();
};

// Fila de palabras de la frase del ejemplo
const SENT = ["EL", "PERRO", "NO", "CRUZÓ", "LA", "CALLE", "PORQUE", "ESTABA", "CANSADO"];
const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8]];
const wordBoxes = (ctx: Ctx, cy: number, size = 62) => {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  const widest = Math.max(...ROWS.map((row) => row.reduce((a, i) => a + measure(ctx, SENT[i], size, 900) + 50, 0) + 26 * (row.length - 1)));
  if (widest > 900) size = (size * 900) / widest;
  ROWS.forEach((row, ri) => {
    const ws = row.map((i) => measure(ctx, SENT[i], size, 900) + 50);
    const gap = 26;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
    let x = W / 2 - total / 2;
    row.forEach((i, k) => {
      out[i] = { x: x + ws[k] / 2, y: cy + ri * 150, w: ws[k], h: size * 1.6, size } as any;
      x += ws[k] + gap;
    });
  });
  return out;
};
const drawWord = (ctx: Ctx, b: { x: number; y: number; w: number; h: number }, s: string, lit: number, color = C.cream, size = 62, alpha = 1) => {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = lit > 0 ? `rgba(40,30,58,${0.75 + 0.2 * lit})` : "rgba(30,22,40,0.75)";
  rr(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 22);
  ctx.fill();
  ctx.strokeStyle = lit > 0 ? `rgba(127,230,218,${0.3 + 0.7 * lit})` : "rgba(169,155,208,0.35)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  text(ctx, s, b.x, b.y + 3, { size, weight: 900, color, alpha, glowColor: lit > 0.5 ? TEAL_GLOW : undefined, glowBlur: 20 * lit });
};
const arc = (ctx: Ctx, a: { x: number; y: number }, b: { x: number; y: number }, p: number, color: string, lw: number, bend = 120) => {
  if (p <= 0) return;
  const mx = (a.x + b.x) / 2;
  const my = Math.min(a.y, b.y) - bend - Math.abs(a.x - b.x) * 0.15;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.beginPath();
  const N = 30;
  for (let i = 0; i <= N * p; i++) {
    const u = i / N;
    const x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mx + u * u * b.x;
    const y = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * my + u * u * b.y;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
};

// Esfera de "tamaño del modelo"
const orb = (ctx: Ctx, x: number, y: number, r: number, label: string, sub: string, color = TEAL, t = 0) => {
  if (r <= 1) return;
  glow(ctx, x, y, r * 1.8, "rgba(127,230,218,0.5)", 0.8);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "#c9fff7");
  g.addColorStop(0.5, color);
  g.addColorStop(1, "#0b7f8a");
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = Math.max(4, r * 0.04);
  ctx.stroke();
  // red neuronal dentro
  ctx.save();
  circle(ctx, x, y, r * 0.92);
  ctx.clip();
  ctx.strokeStyle = "rgba(10,60,70,0.35)";
  ctx.lineWidth = Math.max(1.5, r * 0.012);
  const rr2 = rng(Math.round(r) + 3);
  const pts = Array.from({ length: 14 }, () => [x + (rr2() - 0.5) * r * 1.6, y + (rr2() - 0.5) * r * 1.6]);
  pts.forEach((p, i) => pts.slice(i + 1, i + 4).forEach((q) => {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(q[0], q[1]);
    ctx.stroke();
  }));
  ctx.restore();
  if (r > 60) {
    text(ctx, label, x, y - (sub ? r * 0.12 : 0), { size: Math.min(110, r * 0.42), weight: 900, color: "#06272a" });
    if (sub) text(ctx, sub, x, y + r * 0.28, { size: Math.min(44, r * 0.17), weight: 800, color: "#0a3b40" });
  } else {
    text(ctx, label, x, y - r - 40, { size: 40, weight: 900, color: C.cream });
  }
};

const crown = (ctx: Ctx, x: number, y: number, s: number, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-90, 50);
  ctx.lineTo(-100, -40);
  ctx.lineTo(-50, 0);
  ctx.lineTo(0, -60);
  ctx.lineTo(50, 0);
  ctx.lineTo(100, -40);
  ctx.lineTo(90, 50);
  ctx.closePath();
  ctx.fillStyle = "#f2c14e";
  ctx.shadowColor = "rgba(255,210,120,0.9)";
  ctx.shadowBlur = 30;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.lineJoin = "round";
  ctx.stroke();
  [[-100, -40], [0, -60], [100, -40]].forEach(([px, py]) => {
    ctx.fillStyle = C.red;
    circle(ctx, px, py, 13);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
};

// Burbuja de chat "personaje" (IA genérica)
const aiBubble = (ctx: Ctx, x: number, y: number, s: number, color: string, label: string, t: number, seed = 0) => {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.5 + seed) * 8);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  rr(ctx, -110, -85, 220, 170, 60);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-40, 80);
  ctx.lineTo(-70, 130);
  ctx.lineTo(0, 82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  rr(ctx, -110, -85, 220, 170, 60);
  ctx.stroke();
  // ojitos
  const bl = blinkAt(t, seed + 2);
  ctx.fillStyle = C.ink;
  for (const ex of [-38, 38]) {
    if (bl) ctx.fillRect(ex - 14, -12, 28, 6);
    else {
      circle(ctx, ex, -10, 13);
      ctx.fill();
    }
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 16, 26, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
  ctx.restore();
  if (label) text(ctx, label, x, y + 130 * s + 30, { size: 34, weight: 900, color: C.cream, glowColor: "rgba(0,0,0,0.6)" });
};

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ================= ESCENAS =================

// 1. Gancho: ChatGPT sale "de la nada"
const sHook = (ctx: Ctx, t: number, lt: number) => {
  const tPop = A("chatgpt") + 0.05;
  ctx.save();
  const sh = shake(t, tPop, 14, 0.5);
  camera(ctx, { zoom: 1.02 + lt * 0.02, x: sh.x, y: sh.y });
  ctx.fillStyle = vGrad(ctx, 0, H, [
    [0, "#140f1c"],
    [1, "#07050a"],
  ]);
  ctx.fillRect(-100, -100, W + 200, H + 200);
  const p = pop(prog(t, tPop, 0.5));
  // explosión de luz
  const f = prog(t, tPop, 0.6);
  if (f > 0) {
    rays(ctx, 540, 900, t, 1500, 18, 0.16 * (1 - f * 0.5), "200,255,245");
    glow(ctx, 540, 900, 700 * easeOut(f), "rgba(127,230,218,0.8)", 1 - f * 0.6);
  }
  // nada: un punto que late
  if (t < tPop) {
    const k = 0.5 + 0.5 * Math.sin(t * 10);
    glow(ctx, 540, 900, 120, "rgba(127,230,218,0.7)", 0.4 + 0.4 * k);
    circle(ctx, 540, 900, 10 + 4 * k);
    ctx.fillStyle = TEAL;
    ctx.fill();
  }
  if (p > 0) {
    ctx.save();
    ctx.translate(540, 900);
    ctx.scale(p, p);
    ctx.rotate((1 - p) * 0.3);
    chatWindow(ctx, 0, 0, 760, 520, t, [
      { me: true, text: "Hola, ¿quién eres?", at: tPop + 0.2 },
      { me: false, text: "¡Soy ChatGPT! ¿En qué te ayudo?", at: tPop + 0.6 },
    ]);
    ctx.restore();
  }
  ctx.restore();
  dust(ctx, t, 1, 25, "190,255,245");
  title(ctx, "¿SALIÓ DE", W / 2, 420, t, A("salio") - 0.05, { size: 92 });
  title(ctx, "LA NADA?", W / 2, 530, t, A("nada") - 0.1, { size: 116, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 2. Siete años cocinándose
const sCook = (ctx: Ctx, t: number, lt: number) => {
  const t7 = A("siete") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.012 });
  room(ctx, t, "#523a32", "#160d0e");
  layer(ctx, 9, (c) => {
    // azulejos de cocina
    c.strokeStyle = "rgba(255,220,180,0.08)";
    c.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.moveTo(0, 300 + i * 80);
      c.lineTo(W, 300 + i * 80);
      c.stroke();
    }
    c.fillStyle = "#2a1d22";
    rr(c, 640, 380, 330, 240, 20);
    c.fill();
    glow(c, 800, 500, 260, "rgba(255,200,140,0.35)");
  });
  // fogón y olla
  ctx.fillStyle = "#2a1c22";
  rr(ctx, 120, 1180, 840, 60, 12);
  ctx.fill();
  ctx.fillStyle = "#1a1116";
  ctx.fillRect(140, 1240, 800, 300);
  const fl = 0.7 + 0.3 * Math.sin(t * 18);
  glow(ctx, 640, 1170, 200, "rgba(255,140,60,0.8)", fl);
  for (let i = 0; i < 5; i++) {
    const fx = 560 + i * 40;
    ctx.fillStyle = i % 2 ? "#ffb347" : "#ff7a3a";
    ctx.beginPath();
    ctx.ellipse(fx, 1168, 14, 26 + Math.sin(t * 20 + i) * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#3b3346";
  rr(ctx, 450, 900, 380, 260, 40);
  ctx.fill();
  ctx.fillStyle = "#4d445a";
  rr(ctx, 430, 880, 420, 50, 22);
  ctx.fill();
  ctx.fillStyle = C.ink;
  rr(ctx, 380, 940, 70, 24, 10);
  ctx.fill();
  rr(ctx, 830, 940, 70, 24, 10);
  ctx.fill();
  // vapor que forma burbujas de chat
  const r = rng(9);
  for (let k = 0; k < 7; k++) {
    const ph = (t * 0.35 + k / 7) % 1;
    const x = 640 + Math.sin(ph * 6 + k) * 70 + (r() - 0.5) * 120;
    const y = 860 - ph * 420;
    const a = Math.sin(ph * Math.PI) * 0.6;
    ctx.fillStyle = `rgba(255,245,230,${a.toFixed(3)})`;
    circle(ctx, x, y, 22 + ph * 40);
    ctx.fill();
  }
  // bocadillo con "7 AÑOS"
  const bp = pop(prog(t, t7, 0.5));
  if (bp > 0) {
    ctx.save();
    ctx.translate(640, 640);
    ctx.scale(bp, bp);
    ctx.fillStyle = "#fff4e2";
    rr(ctx, -200, -95, 400, 190, 70);
    ctx.fill();
    text(ctx, "7 AÑOS", 0, 4, { size: 92, weight: 900, color: C.ink });
    ctx.restore();
  }
  // mascota cocinera removiendo
  const m = guide(ctx, t, 230, 1170, 0.36, { armR: 1.9 + Math.sin(t * 6) * 0.25, armL: -0.1 }, { enter: t - lt, look: [1, 0.3] });
  if (m) {
    // gorro de chef
    const [hx, hy] = m.head;
    ctx.fillStyle = "#fffaf0";
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    rr(ctx, hx - 50, hy - 165, 100, 60, 10);
    ctx.fill();
    ctx.stroke();
    for (const dx of [-38, 0, 38]) {
      circle(ctx, hx + dx, hy - 180, 36);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillRect(hx - 46, hy - 172, 92, 60);
  }
  ctx.restore();
  dust(ctx, t, 2, 22);
  title(ctx, "¿Y SI TE DIGO...?", W / 2, 420, t, A("si") - 0.1, { size: 84, out: t7 });
  title(ctx, "LLEVABA COCINÁNDOSE", W / 2, 420, t, t7 + 0.1, { size: 70 });
};

// 3. 2015: nace OpenAI
const s2015 = (ctx: Ctx, t: number, lt: number) => {
  const tSam = A("sam") - 0.05;
  const tFund = A("fundan") - 0.1;
  const tSin = A("sin") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  city(ctx, t, 0.3, 4);
  floor(ctx, 1330, "#21182a");
  // calendario que cae
  const cp = easeOut(prog(t, A("2015") - 0.2, 0.45));
  if (t < tSam + 0.3) calendarPage(ctx, 540, lerp(-200, 820, cp), 1.2, "AÑO", "2015", (1 - cp) * 0.4);
  else {
    // mesa con fundadores
    const sp = easeOut(prog(t, tSam - 0.1, 0.4));
    ctx.save();
    ctx.globalAlpha = sp;
    ctx.fillStyle = "#4a3346";
    rr(ctx, 210, 1110, 660, 34, 14);
    ctx.fill();
    ctx.fillStyle = "#2f2232";
    ctx.fillRect(250, 1144, 22, 190);
    ctx.fillRect(808, 1144, 22, 190);
    laptop(ctx, 540, 1112, 0.8, (c, w, h) => {
      c.fillStyle = "#14303a";
      c.fillRect(0, 0, w, h);
      codeLines(c, 12, 14, w - 24, 4, t, 3, "rgba(127,230,218,0.7)");
    }, "rgba(127,230,218,0.45)");
    ctx.restore();
    const people: [number, 1 | -1, string, number][] = [
      [250, 1, "#3a5f93", tSam],
      [420, 1, "#d4553a", A("elon") - 0.05],
      [670, -1, "#f2c14e", A("otros") - 0.05],
      [830, -1, "#5a2a3a", A("otros") + 0.1],
    ];
    people.forEach(([x, d, col, t0], i) => {
      const a = pop(prog(t, t0, 0.4));
      if (a <= 0) return;
      figure(ctx, {
        x,
        y: 1160 + (1 - a) * 40,
        s: 0.75,
        dir: d,
        pose: t > tFund ? POSES.cheer(t + i) : POSES.stand,
        face: "happy",
        outfit: { kind: i === 2 ? "cap" : i === 1 ? "scarf" : "shirt", color: col },
        blink: blinkAt(t, i),
        alpha: clamp(a),
      });
    });
    pill(ctx, 250, 700, "SAM ALTMAN", clamp(prog(t, tSam, 0.25)), 34);
    pill(ctx, 480, 610, "ELON MUSK", clamp(prog(t, A("elon") - 0.05, 0.25)), 34);
    pill(ctx, 760, 700, "Y OTROS", clamp(prog(t, A("otros") - 0.05, 0.25)), 34);
  }
  ctx.restore();
  // cartel OpenAI
  const op = pop(prog(t, A("openai") - 0.1, 0.45));
  if (op > 0) {
    ctx.save();
    ctx.translate(540, 470);
    ctx.scale(op, op);
    text(ctx, "OPENAI", 0, 0, { size: 128, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW, glowBlur: 40, spacing: 0.06 });
    ctx.restore();
  }
  title(ctx, "2015", W / 2, 470, t, A("2015") - 0.1, { size: 120, out: A("openai") - 0.2 });
  pill(ctx, 540, 590, "SIN ÁNIMO DE LUCRO", clamp(prog(t, tSin, 0.3)), 40, "rgba(20,60,62,0.9)", "#e8fffb");
  dust(ctx, t, 3, 22);
};

// 4. 2017: Google publica el Transformer
const s2017 = (ctx: Ctx, t: number, lt: number) => {
  const tG = A("google") - 0.1;
  const tTr = A("transformer") - 0.1;
  const tPz = A("pieza") - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.014 });
  room(ctx, t, "#3b3150", "#0f0b16", [540, 800, "rgba(169,155,208,0.3)"]);
  const pp = easeOut(prog(t, tG, 0.5));
  const toPz = easeInOut(prog(t, tPz, 0.5));
  if (toPz < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - toPz;
    paper(ctx, 540, lerp(1500, 880, pp), 1.05 - toPz * 0.4, (1 - pp) * 0.25 - 0.04, t, prog(t, tTr, 0.5));
    ctx.restore();
  }
  if (toPz > 0) {
    // la pieza encaja en un hueco del puzle
    const r = rng(2);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        if (i === 1 && j === 1) continue;
        puzzle(ctx, 300 + i * 240, 640 + j * 240, 1.1, 0, `rgba(${80 + r() * 40},${70 + r() * 30},${110 + r() * 40},${toPz})`);
      }
    const fit = easeOut(prog(t, tPz + 0.5, 0.5));
    const sh = shake(t, tPz + 1.0, 10, 0.4);
    puzzle(ctx, 540 + sh.x + (1 - fit) * 220, 880 + sh.y - (1 - fit) * 420, 1.1, (1 - fit) * 0.6, TEAL);
    text(ctx, "TRANSFORMER", 540, 880 + (1 - fit) * -420, { size: 40, weight: 900, color: "#06272a", alpha: fit });
    if (fit >= 1) glow(ctx, 540, 880, 600, "rgba(127,230,218,0.6)", 1 - prog(t, tPz + 1.0, 1.0) * 0.6);
  }
  ctx.restore();
  dust(ctx, t, 4, 20, "220,210,255");
  title(ctx, "2017", W / 2, 420, t, A("2017") - 0.1, { size: 120, out: tTr - 0.1 });
  title(ctx, "EL TRANSFORMER", W / 2, 420, t, tTr, { size: 96, color: "#e8fffb", glowColor: TEAL_GLOW, out: tPz });
  title(ctx, "LO CAMBIÓ TODO", W / 2, 420, t, A("cambio") - 0.1, { size: 92 });
  guide(ctx, t, 900, 1400, 0.38, t > tPz ? "cheer" : "point", { dir: -1, enter: tG + 0.2, look: [-1, -0.5] });
};

// 5. ¿Y qué es esto del Transformer?
const sWhat = (ctx: Ctx, t: number, lt: number) => {
  ctx.save();
  camera(ctx, { zoom: 1.0 + lt * 0.03 });
  room(ctx, t, "#2c4a50", "#0b1114", [540, 900, "rgba(127,230,218,0.25)"]);
  rays(ctx, 540, 900, t, 1300, 14, 0.06, "190,255,245");
  floor(ctx, 1330, "#122024");
  guide(ctx, t, 540, 1330, 0.62, "shrug", { look: [0, -0.6] });
  // signos de interrogación
  for (let k = 0; k < 3; k++) {
    const a = pop(prog(t, k * 0.25, 0.4));
    const x = [300, 540, 790][k];
    const y = [720, 600, 700][k] + Math.sin(t * 3 + k) * 12;
    if (a > 0) text(ctx, "?", x, y, { size: 150 * a, weight: 900, color: k === 1 ? "#e8fffb" : C.warm, glowColor: k === 1 ? TEAL_GLOW : "rgba(244,178,107,0.8)" });
  }
  ctx.restore();
  title(ctx, "¿QUÉ ES EL", W / 2, 400, t, A("esto") - 0.3, { size: 84 });
  title(ctx, "TRANSFORMER?", W / 2, 500, t, A("transformer", 18) - 0.1, { size: 100, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 6. Antes: palabra por palabra (y se olvidaban del principio)
const sBefore = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("palabra") - 0.1;
  const tFor = A("olvidado") - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.01 });
  room(ctx, t, "#3a2c3e", "#100a12");
  const bx = wordBoxes(ctx, 640);
  // lectura secuencial: un foco avanza palabra a palabra
  const speed = 0.36;
  const cur = Math.floor((t - t0) / speed);
  SENT.forEach((s, i) => {
    const seen = i <= cur;
    const isCur = i === cur || (cur >= SENT.length && i === SENT.length - 1);
    // al final, las primeras palabras se "olvidan"
    const forget = clamp((t - tFor - (SENT.length - 1 - i) * 0.08) / 0.4) * (i < 6 ? 1 : 0);
    const lit = isCur ? 1 : 0;
    const alpha = seen ? 1 - forget * 0.85 : 0.35;
    drawWord(ctx, bx[i], forget > 0.6 ? "???" : s, lit, isCur ? C.warm : C.cream, (bx[i] as any).size, alpha);
  });
  // lupa
  const i = Math.min(SENT.length - 1, Math.max(0, cur));
  if (t > t0 - 0.2) {
    const b = bx[i];
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(b.x + 55, b.y + 70);
    ctx.lineTo(b.x + 110, b.y + 150);
    ctx.stroke();
    ctx.strokeStyle = C.warm;
    ctx.lineWidth = 10;
    circle(ctx, b.x, b.y, 80);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  title(ctx, "ANTES:", W / 2, 400, t, A("antano") - 0.05, { size: 72 });
  title(ctx, "PALABRA A PALABRA", W / 2, 490, t, t0, { size: 80, out: tFor });
  title(ctx, "...Y SE OLVIDABAN", W / 2, 490, t, tFor + 0.15, { size: 80, color: "#ffe2e2", glowColor: RED_GLOW });
  guide(ctx, t, 860, 1400, 0.38, "idle", { dir: -1, look: [-0.6, -0.4] });
};

// 7. El Transformer: la frase entera de golpe + atención
const sAttn = (ctx: Ctx, t: number, lt: number) => {
  const tGolpe = A("golpe") - 0.2;
  const tMira = A("mira") - 0.1;
  const tImp = A("importan") - 0.1;
  ctx.save();
  const sh = shake(t, tGolpe, 10, 0.4);
  camera(ctx, { zoom: 1.02 + lt * 0.012, x: sh.x, y: sh.y });
  room(ctx, t, "#23434a", "#081013", [540, 800, "rgba(127,230,218,0.3)"]);
  const bx = wordBoxes(ctx, 640);
  const on = easeOut(prog(t, tGolpe, 0.25));
  // arcos de atención: cada palabra mira a todas
  const ap = prog(t, tMira, 1.2);
  if (ap > 0) {
    for (let i = 0; i < SENT.length; i++)
      for (let j = i + 1; j < SENT.length; j++) {
        const imp = (i === 1 && j === 8) || (i === 3 && j === 5) ? 1 : 0;
        const strong = t > tImp ? imp : 0;
        const a = 0.18 + 0.1 * Math.sin(t * 3 + i * 1.7 + j);
        arc(ctx, bx[i], bx[j], clamp(ap * 1.5 - (i + j) * 0.03), strong ? "rgba(127,230,218,0.95)" : `rgba(255,220,170,${a.toFixed(2)})`, strong ? 10 : 4, 40 + Math.abs(i - j) * 8);
      }
  }
  SENT.forEach((s, i) => drawWord(ctx, bx[i], s, on, C.cream, (bx[i] as any).size, 0.35 + 0.65 * on));
  if (on > 0) glow(ctx, 540, 790, 700, "rgba(127,230,218,0.35)", on * (1 - prog(t, tGolpe, 1.2) * 0.7));
  ctx.restore();
  title(ctx, "LA FRASE ENTERA", W / 2, 420, t, A("transformer", 24) - 0.05, { size: 84, out: tMira - 0.1 });
  title(ctx, "TODAS SE MIRAN", W / 2, 420, t, tMira, { size: 84, out: tImp });
  title(ctx, "ATENCIÓN", W / 2, 420, t, tImp, { size: 120, color: "#e8fffb", glowColor: TEAL_GLOW });
  guide(ctx, t, 200, 1400, 0.38, "explain", { look: [1, -0.4] });
};

// 8. Ejemplo: ¿quién está cansado?
const sDog = (ctx: Ctx, t: number, lt: number) => {
  const tC = A("cansado", 36) - 0.1;
  const tP = A("perro", 37) - 0.1;
  const tCalle = A("calle", 37.8) - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.01 });
  room(ctx, t, "#3a2c3e", "#100a12");
  const bx = wordBoxes(ctx, 560, 58);
  // cada palabra se ilumina cuando la dice la voz
  const said = (i: number) => t >= A(SENT[i], 33) - 0.05;
  SENT.forEach((s, i) => {
    const hi = (i === 1 && t > tP) || (i === 8 && t > tC) ? 1 : 0;
    const dim = t > tC && !(i === 1 || i === 8 || i === 5) ? 0.5 : 1;
    drawWord(ctx, bx[i], s, hi, hi ? "#e8fffb" : C.cream, (bx[i] as any).size, (said(i) ? 1 : 0.35) * dim);
  });
  // flecha de atención cansado -> perro
  const ap = easeOut(prog(t, tC + 0.2, 0.6));
  arc(ctx, bx[8], bx[1], ap, "rgba(127,230,218,0.95)", 12, 200);
  if (ap >= 1) glow(ctx, bx[1].x, bx[1].y, 160, "rgba(127,230,218,0.7)");
  // calle tachada
  const xp = easeOut(prog(t, tCalle, 0.3));
  if (xp > 0) {
    const b = bx[5];
    ctx.strokeStyle = "#ff5a66";
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x - b.w / 2 + 10, b.y - 30);
    ctx.lineTo(b.x - b.w / 2 + 10 + (b.w - 20) * xp, b.y + 30);
    ctx.stroke();
  }
  // perrito cansado
  const dx = 400;
  const dy = 1180;
  const breathe = Math.sin(t * 2.5) * 4;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 20;
  ctx.lineCap = "round";
  for (const lx of [-90, -40, 60, 110]) {
    ctx.beginPath();
    ctx.moveTo(dx + lx, dy + 30);
    ctx.lineTo(dx + lx + 30, dy + 62);
    ctx.stroke();
  }
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.ellipse(dx, dy + breathe * 0.3, 150, 60 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, dx + 150, dy - 20, 58);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(dx + 120, dy - 70, 20, 44, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 18;
  ctx.strokeStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(dx - 140, dy - 20);
  ctx.quadraticCurveTo(dx - 220, dy - 60 + Math.sin(t * 3) * 10, dx - 200, dy - 110);
  ctx.stroke();
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(dx + 140, dy - 26, 14, Math.PI * 0.1, Math.PI * 0.9);
  ctx.moveTo(dx + 178, dy - 26);
  ctx.arc(dx + 170, dy - 26, 9, Math.PI * 0.1, Math.PI * 0.9);
  ctx.stroke();
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.6 + k / 3) % 1;
    text(ctx, "z", dx + 230 + ph * 60, dy - 100 - ph * 120, { size: 40 + k * 10, color: C.cream, alpha: Math.sin(ph * Math.PI), weight: 900 });
  }
  ctx.restore();
  title(ctx, "EJEMPLO", W / 2, 400, t, A("frase", 32) - 0.2, { size: 80, out: tC });
  title(ctx, "¿QUIÉN ESTÁ CANSADO?", W / 2, 400, t, tC + 0.15, { size: 74 });
  guide(ctx, t, 900, 1400, 0.38, t > tC ? "point" : "idle", { dir: -1, look: [-1, -0.2] });
};

// 9. Todo a la vez: entrenar con muchísimo texto
const sTrain = (ctx: Ctx, t: number, lt: number) => {
  const tEnt = A("entrenar") - 0.1;
  const tCant = A("cantidades") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.014 });
  room(ctx, t, "#2a2440", "#0b0912", [540, 800, "rgba(127,230,218,0.25)"]);
  // red (cerebro) en el centro
  const grow = 1 + 0.25 * easeOut(prog(t, tCant, 2));
  orb(ctx, 540, 820, 170 * grow, "IA", "", TEAL, t);
  // páginas de texto llegando a la vez desde todos lados
  const n = t > tCant ? 46 : t > tEnt ? 22 : 10;
  const r = rng(13);
  for (let k = 0; k < n; k++) {
    const ang = r() * Math.PI * 2;
    const sp = 0.5 + r() * 0.5;
    const ph = (t * sp + r()) % 1;
    const d = lerp(900, 120, easeInOut(ph));
    const x = 540 + Math.cos(ang) * d;
    const y = 820 + Math.sin(ang) * d * 0.38;
    const a = Math.sin(ph * Math.PI);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(ang + ph * 2);
    ctx.fillStyle = "#f3ebe0";
    rr(ctx, -34, -44, 68, 88, 8);
    ctx.fill();
    ctx.fillStyle = "#b9ad9c";
    for (let l = 0; l < 4; l++) ctx.fillRect(-22, -28 + l * 16, l === 3 ? 26 : 44, 6);
    ctx.restore();
  }
  ctx.restore();
  title(ctx, "TODO A LA VEZ", W / 2, 420, t, A("todo", 39) - 0.1, { size: 92, out: tCant });
  title(ctx, "TEXTO A LO BESTIA", W / 2, 420, t, tCant + 0.15, { size: 84 });
  guide(ctx, t, 880, 1400, 0.36, "cheer", { dir: -1, look: [-1, -0.6] });
};

// 10. La T de GPT
const sGPT = (ctx: Ctx, t: number, lt: number) => {
  const tT = A("t") - 0.1;
  const tTr = A("transformer", 44.5) - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  room(ctx, t, "#2b2138", "#09060c", [540, 800, "rgba(244,178,107,0.25)"]);
  const L = ["G", "P", "T"];
  const words = ["GENERATIVE", "PRE-TRAINED", "TRANSFORMER"];
  L.forEach((ch, i) => {
    const x = 300 + i * 240;
    const isT = i === 2;
    const big = isT ? 1 + 0.25 * pop(prog(t, tT + 0.1, 0.4)) : 1;
    const a = pop(prog(t, tT - 0.3 + i * 0.08, 0.4));
    ctx.save();
    ctx.translate(x, 780);
    ctx.scale(a * big, a * big);
    text(ctx, ch, 0, 0, { size: 260, weight: 900, color: isT && t > tT ? "#e8fffb" : C.cream, glowColor: isT && t > tT ? TEAL_GLOW : "rgba(244,178,107,0.6)", glowBlur: 40 });
    ctx.restore();
    const wa = clamp(prog(t, A("significa") - 0.1 + i * 0.15, 0.3));
    text(ctx, words[i], W / 2, 980 + i * 72, {
      size: isT ? 66 : 50,
      weight: 900,
      spacing: 0.08,
      color: isT ? "#e8fffb" : "rgba(255,241,214,0.7)",
      glowColor: isT && t > tTr ? TEAL_GLOW : undefined,
      alpha: wa,
    });
  });
  ctx.restore();
  title(ctx, "LA “T” DE GPT", W / 2, 420, t, A("la", 43) - 0.05, { size: 92 });
  guide(ctx, t, 960, 1420, 0.34, "point", { dir: -1, look: [-1, -1] });
};

// Línea temporal compartida por 2018 / 2019 / 2020
const timeline = (ctx: Ctx, t: number, active: number) => {
  const ys = 1280;
  ctx.strokeStyle = "rgba(255,241,214,0.35)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(140, ys);
  ctx.lineTo(940, ys);
  ctx.stroke();
  ["2018", "2019", "2020", "2022"].forEach((y, i) => {
    const x = 200 + i * 227;
    const on = i <= active;
    circle(ctx, x, ys, on ? 18 : 12);
    ctx.fillStyle = on ? (i === active ? TEAL : C.warm) : "#5a4a6e";
    ctx.fill();
    text(ctx, y, x, ys + 52, { size: 34, weight: 800, color: on ? C.cream : "rgba(255,241,214,0.4)" });
  });
};

// 11a. 2018: GPT-1
const s2018 = (ctx: Ctx, t: number, lt: number) => {
  const tG = A("2018") - 0.1;
  const tAp = A("apenas") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  room(ctx, t, "#2b2138", "#09060c");
  orb(ctx, 540, 640, 90 * pop(prog(t, tG, 0.5)), "GPT-1", "", TEAL, t);
  const ap = pop(prog(t, tAp - 0.2, 0.4));
  if (ap > 0) {
    ctx.save();
    ctx.translate(540, 980);
    ctx.scale(ap, ap);
    ctx.fillStyle = "rgba(20,14,26,0.9)";
    rr(ctx, -400, -70, 800, 140, 40);
    ctx.fill();
    const full = "El gato se sentó en el...";
    const n = Math.floor(full.length * clamp((t - tAp) / 1.3));
    text(ctx, full.slice(0, n) + (Math.sin(t * 10) > 0 ? "|" : ""), -360, 2, { size: 44, align: "left", weight: 700, color: C.cream });
    ctx.restore();
  }
  timeline(ctx, t, 0);
  ctx.restore();
  title(ctx, "2018", W / 2, 420, t, A("2018") - 0.1, { size: 110 });
  guide(ctx, t, 900, 1230, 0.3, "idle", { dir: -1, look: [-1, -0.6] });
};

// 11b. 2019: GPT-2, demasiado bueno para publicarlo entero
const s2019 = (ctx: Ctx, t: number, lt: number) => {
  const tG = A("gpt2") - 0.1;
  const tNo = A("no", 54) - 0.1;
  const tMiedo = A("miedo") - 0.1;
  ctx.save();
  const sh = shake(t, tNo + 0.25, 10, 0.4);
  camera(ctx, { zoom: 1.03 + lt * 0.012, x: sh.x, y: sh.y });
  room(ctx, t, "#3a2830", "#0e080a");
  // documento escribiéndose
  const dp = pop(prog(t, tG, 0.45));
  if (dp > 0) {
    ctx.save();
    ctx.translate(540, 820);
    ctx.scale(dp, dp);
    ctx.fillStyle = "#f6efe3";
    rr(ctx, -260, -300, 520, 600, 20);
    ctx.fill();
    const lines = Math.floor(clamp((t - tG) / 2.4) * 12);
    ctx.fillStyle = "#b9ad9c";
    for (let i = 0; i < lines; i++) {
      rr(ctx, -210, -240 + i * 42, i % 4 === 3 ? 240 : 420, 16, 8);
      ctx.fill();
    }
    ctx.restore();
  }
  // candado y sello
  const lp = pop(prog(t, tNo, 0.4));
  if (lp > 0) {
    ctx.fillStyle = `rgba(10,6,14,${0.45 * clamp(lp)})`;
    ctx.fillRect(0, 0, W, H);
    padlock(ctx, 540, 800, 0.9 * lp, 0, "#ff5a66");
    glow(ctx, 540, 800, 400, "rgba(255,80,90,0.4)", lp);
  }
  const sp = pop(prog(t, tMiedo, 0.35));
  if (sp > 0) {
    ctx.save();
    ctx.translate(470, 1110);
    ctx.rotate(-0.08);
    ctx.scale(1.6 - 0.6 * sp, 1.6 - 0.6 * sp);
    ctx.globalAlpha = clamp(sp);
    ctx.strokeStyle = "#ff5a66";
    ctx.lineWidth = 10;
    rr(ctx, -300, -62, 600, 124, 18);
    ctx.stroke();
    text(ctx, "¿Y SI SE USA MAL?", 0, 4, { size: 50, weight: 900, color: "#ff8b8b" });
    ctx.restore();
  }
  timeline(ctx, t, 1);
  ctx.restore();
  title(ctx, "2019 · GPT-2", W / 2, 420, t, A("2019") - 0.1, { size: 96, out: tNo });
  title(ctx, "NO LO PUBLICARON", W / 2, 420, t, tNo + 0.15, { size: 84, color: "#ffe2e2", glowColor: RED_GLOW });
  guide(ctx, t, 900, 1230, 0.3, t > tNo ? "shrug" : "idle", { dir: -1, look: [-1, -0.3] });
};

// 11c. 2020: GPT-3, 100 veces más grande... pero solo para programadores
const s2020 = (ctx: Ctx, t: number, lt: number) => {
  const tG = A("gpt3") - 0.1;
  const tCien = A("cien", 58) - 0.1;
  const tPero = A("pero", 60) - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.01 });
  room(ctx, t, "#23434a", "#081013", [540, 800, "rgba(127,230,218,0.3)"]);
  if (t < tPero) {
    const g = easeOut(prog(t, tCien, 0.9));
    orb(ctx, 220, 900, 50, "GPT-2", "");
    orb(ctx, 600, 820, lerp(70, 300, g) * pop(prog(t, tG, 0.4)), "GPT-3", g > 0.5 ? "×100" : "", TEAL, t);
  } else {
    // programador con sudadera ante el portátil
    const p = easeOut(prog(t, tPero, 0.4));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = "#2a1d2e";
    ctx.fillRect(300, 1060, 700, 30);
    figure(ctx, { x: 330, y: 1000, s: 1.0, dir: 1, pose: POSES.type(t), face: "neutral", outfit: { kind: "hoodie", color: "#3a5f93" }, blink: blinkAt(t, 3) });
    laptop(ctx, 640, 1062, 1.0, (c, w, h) => {
      c.fillStyle = "#0e1a20";
      c.fillRect(0, 0, w, h);
      codeLines(c, 14, 16, w - 28, 5, t, Math.floor(t * 5), "rgba(127,230,218,0.8)");
    }, "rgba(127,230,218,0.5)");
    ctx.restore();
    // código flotando
    const r = rng(5);
    for (let k = 0; k < 8; k++) {
      const ph = (t * 0.4 + r()) % 1;
      text(ctx, ["{ }", "</>", "API", "()", "=>", ";"][k % 6], 200 + r() * 700, 900 - ph * 400, { size: 44, weight: 800, color: TEAL, alpha: Math.sin(ph * Math.PI) * p });
    }
  }
  timeline(ctx, t, 2);
  ctx.restore();
  title(ctx, "2020 · GPT-3", W / 2, 420, t, A("2020") - 0.1, { size: 96, out: tCien });
  title(ctx, "100 VECES MÁS GRANDE", W / 2, 420, t, tCien + 0.15, { size: 76, out: tPero });
  title(ctx, "SOLO PROGRAMADORES", W / 2, 420, t, tPero + 0.2, { size: 76 });
  guide(ctx, t, 900, 1230, 0.3, t < tPero ? "cheer" : "idle", { dir: -1, look: [-1, -0.3] });
};

// 12. El truco final: aprender a conversar con personas puntuando
const sRLHF = (ctx: Ctx, t: number, lt: number) => {
  const tEns = A("ensenarle") - 0.1;
  const tPer = A("personas") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.012 });
  city(ctx, t, 0.35, 7);
  floor(ctx, 1360, "#21182a");
  guide(ctx, t, 540, 1150, 0.4, "explain", { look: [0, 0.3] });
  // respuestas que aparecen y se puntúan
  const ans = [
    { x: 250, y: 660, good: true },
    { x: 830, y: 620, good: false },
    { x: 280, y: 860, good: true },
    { x: 800, y: 840, good: true },
  ];
  ans.forEach((a, i) => {
    const p = pop(prog(t, tEns + i * 0.3, 0.4));
    if (p <= 0) return;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(p, p);
    ctx.fillStyle = "#14b8bd";
    rr(ctx, -150, -50, 300, 100, 40);
    ctx.fill();
    ctx.fillStyle = "rgba(6,39,42,0.6)";
    rr(ctx, -110, -18, 180, 14, 7);
    ctx.fill();
    rr(ctx, -110, 8, 120, 14, 7);
    ctx.fill();
    ctx.restore();
    const sc = prog(t, tPer + 0.3 + i * 0.25, 0.3);
    if (sc > 0) {
      const mx = a.x + 150;
      const my = a.y - 50;
      circle(ctx, mx, my, 40 * pop(sc));
      ctx.fillStyle = a.good ? "#3fbf7f" : C.red;
      ctx.fill();
      if (a.good) check(ctx, mx, my, 44, sc, "#fff", 8);
      else {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(mx - 14, my - 14);
        ctx.lineTo(mx + 14, my + 14);
        ctx.moveTo(mx + 14, my - 14);
        ctx.lineTo(mx - 14, my + 14);
        ctx.stroke();
      }
    }
  });
  // personas evaluando
  const pp = easeOut(prog(t, tPer - 0.1, 0.4));
  if (pp > 0)
    [[140, 1, "#d4553a"], [940, -1, "#f2c14e"]].forEach(([x, d, col], i) =>
      figure(ctx, { x: x as number, y: 1230 + (1 - pp) * 300, s: 0.7, dir: d as 1 | -1, pose: POSES.point, face: "happy", outfit: { kind: i ? "cap" : "scarf", color: col as string }, blink: blinkAt(t, 5 + i) }),
    );
  ctx.restore();
  title(ctx, "¿EL TRUCO FINAL?", W / 2, 420, t, A("cual") - 0.1, { size: 88, out: tEns });
  title(ctx, "APRENDER A CONVERSAR", W / 2, 420, t, tEns, { size: 74 });
};

// 13. 30 de noviembre de 2022: lo abren gratis
const sLaunch = (ctx: Ctx, t: number, lt: number) => {
  const tAb = A("abren") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.012 });
  city(ctx, t, 0.2, 9);
  if (t < tAb) {
    const cp = easeOut(prog(t, A("30") - 0.25, 0.45));
    calendarPage(ctx, 540, lerp(-200, 840, cp), 1.3, "NOV 2022", "30", (1 - cp) * 0.4);
  } else {
    const p = pop(prog(t, tAb, 0.45));
    ctx.save();
    ctx.translate(540, 860);
    ctx.scale(p * 0.95, p * 0.95);
    phone(ctx, 0, 0, 1.25, (c, w, h) => {
      c.fillStyle = "#1c1424";
      c.fillRect(0, 0, w, h);
      text(c, "ChatGPT", w / 2, 60, { size: 34, color: C.cream });
      const msgs = [
        { me: true, s: "¿Me explicas la IA?", at: tAb + 0.4 },
        { me: false, s: "¡Claro! Imagina...", at: tAb + 0.9 },
      ];
      msgs.forEach((m, i) => {
        const a = clamp(prog(t, m.at, 0.25));
        c.globalAlpha = a;
        c.fillStyle = m.me ? "#4a3d6e" : "#14b8bd";
        rr(c, m.me ? 60 : 20, 120 + i * 110, w - 80, 80, 30);
        c.fill();
        c.globalAlpha = 1;
        text(c, m.s, w / 2 + (m.me ? 20 : -20), 160 + i * 110, { size: 28, color: m.me ? C.cream : "#06272a", alpha: a, weight: 700 });
      });
    });
    ctx.restore();
    pill(ctx, 540, 1250, "GRATIS PARA TODOS", clamp(prog(t, A("gratis") - 0.1, 0.25)), 48, "rgba(20,60,62,0.92)", "#e8fffb");
  }
  ctx.restore();
  title(ctx, "30 NOV 2022", W / 2, 420, t, A("30") - 0.1, { size: 100 });
};

// 14. 1 millón en 5 días, 100 millones en 2 meses
const sUsers = (ctx: Ctx, t: number, lt: number) => {
  const t5 = A("cinco") - 0.15;
  const t2 = A("dos", 72) - 0.15;
  const tCien = A("cien", 73) - 0.1;
  ctx.save();
  const sh = shake(t, tCien, 16, 0.6);
  camera(ctx, { zoom: 1.03 + lt * 0.02, x: sh.x, y: sh.y });
  room(ctx, t, "#2b2138", "#09060c", [540, 900, "rgba(244,178,107,0.3)"]);
  if (t > tCien) rays(ctx, 540, 850, t, 1400, 18, 0.12);
  // gráfico que se dispara
  const gp = t < t2 ? 0.25 * easeOut(prog(t, t5, 1.0)) : 0.25 + 0.75 * easeInOut(prog(t, t2, 1.6));
  ctx.save();
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.shadowColor = TEAL;
  ctx.shadowBlur = 25;
  ctx.beginPath();
  const N = 60;
  for (let i = 0; i <= N * gp; i++) {
    const u = i / N;
    const x = 140 + u * 800;
    const y = 1260 - Math.pow(u, 3.2) * 640;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  // contador
  const val = t < t2 ? 1_000_000 * easeOut(prog(t, A("millon") - 0.4, 0.8)) : 1_000_000 + 99_000_000 * easeInOut(prog(t, tCien - 0.4, 0.8));
  if (t > t5) {
    const big = t > tCien ? 1 + 0.12 * (1 - prog(t, tCien, 0.4)) : 1;
    ctx.save();
    ctx.translate(540, 720);
    ctx.scale(big, big);
    text(ctx, fmt(val), 0, 0, { size: 120, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW, maxWidth: 960 });
    text(ctx, "USUARIOS", 0, 100, { size: 50, weight: 900, color: C.cream, spacing: 0.15 });
    ctx.restore();
  }
  ctx.restore();
  title(ctx, "EN 5 DÍAS", W / 2, 420, t, t5, { size: 96, out: t2 });
  title(ctx, "EN 2 MESES", W / 2, 420, t, t2 + 0.15, { size: 96 });
  guide(ctx, t, 880, 1400, 0.36, t > tCien ? "cheer" : "explain", { dir: -1, look: [-1, -0.6] });
};

// 15. El rey... con cada vez más competencia
const sKing = (ctx: Ctx, t: number, lt: number) => {
  const tRey = A("rey") - 0.1;
  const tComp = A("competencia") - 0.2;
  const tSec = A("sector") - 0.2;
  const tPrim = A("primero") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.01 });
  room(ctx, t, "#3b2c3a", "#0e080d", [540, 800, "rgba(244,178,107,0.3)"]);
  floor(ctx, 1330, "#1d1420");
  // trono
  ctx.fillStyle = "#6b2a3a";
  rr(ctx, 400, 760, 280, 420, 40);
  ctx.fill();
  ctx.fillStyle = "#8c3440";
  rr(ctx, 380, 1060, 320, 140, 30);
  ctx.fill();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = 8;
  rr(ctx, 400, 760, 280, 420, 40);
  ctx.stroke();
  // ChatGPT en el trono
  const kp = pop(prog(t, A("chatgpt", 75) - 0.1, 0.4));
  aiBubble(ctx, 540, 960, 0.95 * kp, "#14b8bd", "ChatGPT", t, 1);
  // corona: firme, luego tambaleándose y al final cae
  const cp = pop(prog(t, tRey, 0.4));
  if (cp > 0) {
    const wob = t > tComp ? Math.sin(t * 9) * 0.18 * clamp((t - tComp) / 0.6) : 0;
    const fall = easeOut(prog(t, tPrim, 0.6));
    crown(ctx, 540 + fall * 260, 820 - (1 - cp) * 100 + fall * 430, 0.8 * cp, wob + fall * 1.4);
  }
  // competidores (genéricos, sin marcas)
  const rivals: [number, number, string][] = [
    [170, 760, "#f2c14e"],
    [910, 760, "#d4553a"],
    [190, 1110, "#a99bd0"],
    [890, 1110, "#7fe6a0"],
  ];
  rivals.forEach(([x, y, col], i) => {
    const p = pop(prog(t, tComp + i * 0.18, 0.4));
    if (p > 0) aiBubble(ctx, x, y, 0.6 * p, col, "", t, i + 3);
  });
  // sectores
  if (t > tSec) {
    ["CÓDIGO", "IMAGEN", "VÍDEO"].forEach((s, i) => pill(ctx, 230 + i * 310, 620, s, clamp(prog(t, tSec + i * 0.12, 0.25)), 34));
  }
  ctx.restore();
  title(ctx, "EL REY DE LA IA", W / 2, 420, t, tRey, { size: 92, out: tComp });
  title(ctx, "MÁS COMPETENCIA", W / 2, 420, t, tComp + 0.1, { size: 84, out: tPrim });
  title(ctx, "¿YA NO ES EL Nº1?", W / 2, 420, t, tPrim + 0.15, { size: 84, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 16. Sígueme
const sCTA = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("sigueme") - 0.1;
  const tTap = A("aprender") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt * 0.01 });
  city(ctx, t, 0.15, 12);
  floor(ctx, 1380, "#21182a");
  rays(ctx, 540, 700, t, 1200, 14, 0.08, "190,255,245");
  // teléfono con el perfil
  const pp = pop(prog(t, t0 + 0.1, 0.5));
  if (pp > 0) {
    ctx.save();
    ctx.translate(300, 860);
    ctx.scale(pp * 0.72, pp * 0.72);
    phone(ctx, 0, 0, 1.25, (c, w, h) => {
      c.fillStyle = "#1c1424";
      c.fillRect(0, 0, w, h);
      c.fillStyle = vGrad(c, 0, h, [
        [0, "#14d3d6"],
        [1, "#0b6b78"],
      ]);
      circle(c, w / 2, 170, 95);
      c.fill();
      text(c, "IA", w / 2, 172, { size: 80, color: "#fff4e6", weight: 900 });
      text(c, "noticiasde.ia", w / 2, 320, { size: 38, color: C.cream });
      text(c, "Noticias de IA en 1 minuto", w / 2, 372, { size: 22, color: "#bfb1cf", weight: 600 });
      const followed = t > tTap + 0.15;
      c.fillStyle = followed ? "#3a2f4c" : "#d63c4a";
      rr(c, 50, 440, w - 100, 90, 45);
      c.fill();
      text(c, followed ? "SIGUIENDO ✓" : "SEGUIR", w / 2, 487, { size: 36, color: "#fff" });
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ["#3d3050", "#2a4a50", "#2f2440"][i % 3];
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

export const SCENES: Scene[] = [
  { name: "hook", from: 0, draw: sHook },
  { name: "cook", from: A("pero") - 0.15, draw: sCook },
  { name: "2015", from: A("2015") - 0.4, draw: s2015 },
  { name: "2017", from: A("2017") - 0.4, draw: s2017 },
  { name: "what", from: A("esto") - 1.0, draw: sWhat },
  { name: "before", from: A("antano") - 0.2, draw: sBefore },
  { name: "attn", from: A("transformer", 24.5) - 0.25, draw: sAttn },
  { name: "dog", from: A("frase", 32) - 0.45, draw: sDog },
  { name: "train", from: A("como", 38.5) - 0.3, draw: sTrain },
  { name: "gpt", from: A("la", 43) - 0.2, draw: sGPT },
  { name: "2018", from: A("2018") - 0.4, draw: s2018 },
  { name: "2019", from: A("2019") - 0.4, draw: s2019 },
  { name: "2020", from: A("2020") - 0.35, draw: s2020 },
  { name: "rlhf", from: A("cual") - 0.25, draw: sRLHF },
  { name: "launch", from: A("30") - 0.4, draw: sLaunch },
  { name: "users", from: A("cinco") - 0.25, draw: sUsers },
  { name: "king", from: A("chatgpt", 75) - 0.3, draw: sKing },
  { name: "cta", from: A("sigueme") - 0.3, draw: sCTA },
];
