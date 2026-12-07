import {
  C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, glow, layer, lerp, measure, pop, prog, rays, rng, rr, shake, text, title, vGrad,
} from "../kit/core";
import { POSES, blinkAt, figure } from "../kit/chars";
import { building, calendarPage, check, envelope, ground, padlock, phone, pill, skyDusk } from "../kit/props";
import { GEST, mascot } from "../kit/mascota";
import { Timing } from "../kit/timing";
import timing from "../es-alert.timing.json";
import env from "../es-alert.env.json";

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
const ALERT_BG = "#d63c4a";
const ENV = env as number[];
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type Gest = keyof typeof GEST;

// La mascota explicando: boca con la voz, parpadeo, gesto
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
const city = (ctx: Ctx, t: number, dark = 0.25, seed = 3, blur = 7) =>
  layer(ctx, blur, (c) => {
    skyDusk(c, dark);
    rays(c, 540, 900, t, 1300, 14, 0.06);
    glow(c, 540, 900, 300, "rgba(255,236,200,0.6)");
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
      const bw = 110 + r() * 90;
      const bh = 360 + r() * 380;
      building(c, i * 125 - 30, 1300 - bh, bw, bh + 600, { color: "#3a2d50", cols: 2, rows: 8, seed: i + seed * 10 });
    }
  });
const floor = (ctx: Ctx, y = 1400, color = "#1b1422") => ground(ctx, y, color);

// ---------- props propios del vídeo ----------
// Torre de telefonía (celosía) con paneles y luz roja. (x, y) = base
const tower = (ctx: Ctx, x: number, y: number, s: number, t: number, hot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const lattice = (dx: number, col: string, lw: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-90 + dx, 0 + dx);
    ctx.lineTo(-18 + dx, -400 + dx);
    ctx.moveTo(90 + dx, 0 + dx);
    ctx.lineTo(18 + dx, -400 + dx);
    for (let i = 0; i < 6; i++) {
      const y0 = -i * 66;
      const y1 = -(i + 1) * 66;
      const w0 = 90 - 72 * (i / 6);
      const w1 = 90 - 72 * ((i + 1) / 6);
      ctx.moveTo(-w0 + dx, y0 + dx);
      ctx.lineTo(w1 + dx, y1 + dx);
      ctx.moveTo(w0 + dx, y0 + dx);
      ctx.lineTo(-w1 + dx, y1 + dx);
      ctx.moveTo(-w1 + dx, y1 + dx);
      ctx.lineTo(w1 + dx, y1 + dx);
    }
    ctx.stroke();
  };
  lattice(-4, "rgba(255,217,160,0.55)", 8);
  lattice(0, C.ink, 9);
  // paneles de antena
  for (const sx of [-1, 1]) {
    ctx.fillStyle = C.ink;
    rr(ctx, sx * 34 - 14, -400, 28, 96, 8);
    ctx.fill();
    ctx.fillStyle = hot > 0 ? `rgba(255,${Math.round(240 - 150 * hot)},${Math.round(225 - 150 * hot)},1)` : "#e9e0d0";
    rr(ctx, sx * 34 - 10, -396, 20, 88, 6);
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -400);
  ctx.lineTo(0, -470);
  ctx.stroke();
  const blink = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.fillStyle = `rgba(255,80,80,${0.55 + 0.45 * blink})`;
  circle(ctx, 0, -478, 12);
  ctx.fill();
  ctx.restore();
  glow(ctx, x, y - 478 * s, 60 * s, "rgba(255,90,90,0.9)", 0.4 + 0.6 * blink);
  if (hot > 0) glow(ctx, x, y - 360 * s, 260 * s, "rgba(230,70,80,0.7)", hot);
};
const towerTop = (x: number, y: number, s: number): [number, number] => [x, y - 360 * s];

// Ondas que salen de un punto. arcs: lista de [desde, hasta] en radianes
const waves = (
  ctx: Ctx,
  x: number,
  y: number,
  t: number,
  o: { n?: number; maxR?: number; speed?: number; color?: string; lw?: number; arcs?: [number, number][]; alpha?: number; r0?: number } = {},
) => {
  const n = o.n ?? 4;
  const maxR = o.maxR ?? 500;
  const sp = o.speed ?? 0.9;
  const al = o.alpha ?? 1;
  if (al <= 0) return;
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const ph = (((t * sp + i / n) % 1) + 1) % 1;
    const r = (o.r0 ?? 30) + ph * maxR;
    const a = Math.sin(ph * Math.PI) * al;
    ctx.strokeStyle = `rgba(${o.color ?? "127,230,218"},${a.toFixed(3)})`;
    ctx.lineWidth = (o.lw ?? 12) * (1 - ph * 0.5);
    for (const [a0, a1] of o.arcs ?? [[0, Math.PI * 2]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, a0, a1);
      ctx.stroke();
    }
  }
  ctx.restore();
};
const SIDES: [number, number][] = [
  [-0.7, 0.7],
  [Math.PI - 0.7, Math.PI + 0.7],
];

// Triángulo de aviso
const warn = (ctx: Ctx, x: number, y: number, s: number, fill = "#f2c14e", ink = C.ink) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.lineTo(56, 44);
  ctx.lineTo(-56, 44);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 9;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  rr(ctx, -6, -22, 12, 40, 6);
  ctx.fill();
  circle(ctx, 0, 30, 7);
  ctx.fill();
  ctx.restore();
};

// Móvil pequeño (icono). alert 0..1 = pantalla roja de alerta
const miniPhone = (ctx: Ctx, x: number, y: number, s: number, t: number, alert = 0, o: { rot?: number; plane?: boolean; dim?: boolean; buzz?: boolean } = {}) => {
  const bz = o.buzz && alert > 0.5 ? Math.sin(t * 70) * 4 : 0;
  if (alert > 0.3) glow(ctx, x, y, 150 * s, "rgba(230,70,80,0.75)", alert);
  ctx.save();
  ctx.translate(x + bz, y);
  ctx.rotate(o.rot ?? 0);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  rr(ctx, -46, -84, 100, 180, 18);
  ctx.fill();
  ctx.fillStyle = C.ink;
  rr(ctx, -50, -90, 100, 180, 18);
  ctx.fill();
  ctx.fillStyle = o.dim ? "#232033" : "#3b4a72";
  rr(ctx, -42, -80, 84, 160, 12);
  ctx.fill();
  if (!o.dim) {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    rr(ctx, -34, -66, 68, 14, 7);
    ctx.fill();
    rr(ctx, -34, -44, 50, 14, 7);
    ctx.fill();
  }
  if (alert > 0) {
    ctx.globalAlpha = clamp(alert);
    ctx.fillStyle = ALERT_BG;
    rr(ctx, -42, -80, 84, 160, 12);
    ctx.fill();
    warn(ctx, 0, -6, 0.5, C.cream, ALERT_BG);
    ctx.globalAlpha = 1;
  }
  if (o.plane) {
    ctx.fillStyle = "#f2a33a";
    circle(ctx, 0, 40, 26);
    ctx.fill();
    plane(ctx, 0, 40, 0.3, C.ink);
  }
  ctx.restore();
};

// Avión (icono de modo avión)
const plane = (ctx: Ctx, x: number, y: number, s: number, color = C.cream) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.quadraticCurveTo(12, -70, 12, -40);
  ctx.lineTo(12, -15);
  ctx.lineTo(78, 20);
  ctx.lineTo(78, 38);
  ctx.lineTo(12, 18);
  ctx.lineTo(10, 55);
  ctx.lineTo(30, 70);
  ctx.lineTo(30, 82);
  ctx.lineTo(0, 74);
  ctx.lineTo(-30, 82);
  ctx.lineTo(-30, 70);
  ctx.lineTo(-10, 55);
  ctx.lineTo(-12, 18);
  ctx.lineTo(-78, 38);
  ctx.lineTo(-78, 20);
  ctx.lineTo(-12, -15);
  ctx.lineTo(-12, -40);
  ctx.quadraticCurveTo(-12, -70, 0, -80);
  ctx.fill();
  ctx.restore();
};

// Símbolo wifi
const wifi = (ctx: Ctx, x: number, y: number, s: number, color = C.cream, p = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = 16;
  circle(ctx, 0, 0, 13);
  ctx.fill();
  for (let i = 1; i <= 3; i++) {
    if (p < i / 3 - 0.01) continue;
    ctx.beginPath();
    ctx.arc(0, 0, i * 38, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.stroke();
  }
  ctx.restore();
};

// Barras de cobertura
const bars = (ctx: Ctx, x: number, y: number, s: number, n: number, color = C.cream) => {
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < n ? color : "rgba(255,241,214,0.2)";
    rr(ctx, x + i * 34 * s, y - (i + 1) * 26 * s, 24 * s, (i + 1) * 26 * s, 6 * s);
    ctx.fill();
  }
};

// Tarjeta SIM
const sim = (ctx: Ctx, x: number, y: number, s: number, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-80, -110);
  ctx.lineTo(40, -110);
  ctx.lineTo(80, -70);
  ctx.lineTo(80, 110);
  ctx.lineTo(-80, 110);
  ctx.closePath();
  ctx.fillStyle = "#e9e3f2";
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  ctx.fillStyle = "#e7b54a";
  rr(ctx, -45, -30, 90, 80, 12);
  ctx.fill();
  ctx.strokeStyle = "#9b7424";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-45, 10);
  ctx.lineTo(45, 10);
  ctx.moveTo(0, -30);
  ctx.lineTo(0, 50);
  ctx.stroke();
  ctx.restore();
};

// Nube "Internet"
const cloud = (ctx: Ctx, x: number, y: number, s: number, color = "#dcd3f0") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(-70, 20, 55, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(-15, -35, 65, Math.PI, Math.PI * 1.85);
  ctx.arc(60, 0, 60, Math.PI * 1.3, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

// Aspa roja que se dibuja (p 0..1)
const cross = (ctx: Ctx, x: number, y: number, s: number, p: number, color = RED, lw = 22) => {
  if (p <= 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.shadowColor = RED_GLOW;
  ctx.shadowBlur = 20;
  const a = clamp(p * 2);
  const b = clamp(p * 2 - 1);
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x - s + 2 * s * a, y - s + 2 * s * a);
  if (b > 0) {
    ctx.moveTo(x + s, y - s);
    ctx.lineTo(x + s - 2 * s * b, y - s + 2 * s * b);
  }
  ctx.stroke();
  ctx.restore();
};

// Sello que cae con golpe
const stampLabel = (ctx: Ctx, label: string, x: number, y: number, t: number, t0: number, color = RED, rot = -0.12, size = 92) => {
  const p = prog(t, t0, 0.22);
  if (p <= 0) return;
  const k = 1 + (1 - easeOut(p)) * 1.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.globalAlpha = clamp(p * 2);
  const w = measure(ctx, label, size, 900, 0.06) + 70;
  const h = size * 1.5;
  ctx.fillStyle = "rgba(20,8,12,0.55)";
  rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 12;
  rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.stroke();
  text(ctx, label, 0, 4, { size, weight: 900, color, spacing: 0.06, glowColor: color === RED ? RED_GLOW : undefined, glowBlur: 16 });
  ctx.restore();
};

// Partir texto en líneas
const wrap = (ctx: Ctx, s: string, maxW: number, size: number, weight = 600) => {
  const out: string[] = [];
  let cur = "";
  for (const w of s.split(" ")) {
    const nx = cur ? cur + " " + w : w;
    if (measure(ctx, nx, size, weight) > maxW && cur) {
      out.push(cur);
      cur = w;
    } else cur = nx;
  }
  if (cur) out.push(cur);
  return out;
};

// Pantalla de bloqueo con la notificación real de alerta (recreada)
const alertLock = (c: Ctx, w: number, h: number, t: number, t0: number, body: string, hora: string, opts: { red?: boolean } = {}) => {
  c.fillStyle = vGrad(c, 0, h, [
    [0, "#3b3f78"],
    [0.45, "#a37fb7"],
    [0.75, "#e98c6a"],
    [1, "#c2343a"],
  ]);
  c.fillRect(0, 0, w, h);
  text(c, hora, w / 2, h * 0.12, { size: w * 0.2, weight: 700, color: "rgba(255,255,255,0.92)" });
  const p = pop(prog(t, t0, 0.45));
  if (p <= 0) return;
  const cw = w * 0.9;
  const size = w * 0.052;
  const lines = wrap(c, body, cw - w * 0.24, size, 600);
  const ch = w * 0.2 + lines.length * size * 1.3 + w * 0.06;
  c.save();
  c.translate(w / 2, h * 0.24 + ch / 2);
  c.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p);
  c.globalAlpha = clamp(p * 1.5);
  c.fillStyle = opts.red ? "rgba(255,236,236,0.95)" : "rgba(246,240,250,0.94)";
  rr(c, -cw / 2, -ch / 2, cw, ch, w * 0.06);
  c.fill();
  warn(c, -cw / 2 + w * 0.1, -ch / 2 + ch * 0.5, w / 900, "#f7d22e", "#5a4400");
  text(c, "Alerta de Protección Civil", -cw / 2 + w * 0.2, -ch / 2 + w * 0.09, { size: size * 1.12, weight: 900, color: "#1d1622", align: "left", maxWidth: cw * 0.62 });
  text(c, "ahora", cw / 2 - w * 0.05, -ch / 2 + w * 0.09, { size: size * 0.9, weight: 600, color: "#6b6275", align: "right" });
  lines.forEach((l, i) => text(c, l, -cw / 2 + w * 0.2, -ch / 2 + w * 0.17 + i * size * 1.3 + size * 0.6, { size, weight: 600, color: "#2a2230", align: "left" }));
  c.restore();
};

// Estrella de 5 puntas
const star = (ctx: Ctx, x: number, y: number, r: number, color = "#f2c14e") => {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr2 = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
};

// Caracol con caparazón rojigualdo
const snail = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const st = Math.sin(t * 4) * 6;
  ctx.fillStyle = "#c9b6d8";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-150, 40);
  ctx.quadraticCurveTo(-160, 0, -110, 0);
  ctx.lineTo(120 + st, 0);
  ctx.quadraticCurveTo(170 + st, -10, 160 + st, -90);
  ctx.quadraticCurveTo(150 + st, -130, 120 + st, -110);
  ctx.quadraticCurveTo(110 + st, -60, 90 + st, 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // antenas
  ctx.beginPath();
  ctx.moveTo(140 + st, -110);
  ctx.lineTo(130 + st, -170);
  ctx.moveTo(155 + st, -105);
  ctx.lineTo(175 + st, -160);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  circle(ctx, 130 + st, -172, 9);
  ctx.fill();
  circle(ctx, 176 + st, -162, 9);
  ctx.fill();
  // ojito
  circle(ctx, 140 + st, -80, 6);
  ctx.fill();
  // caparazón
  ctx.fillStyle = "#c8343f";
  circle(ctx, -10, -80, 105);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  circle(ctx, -10, -80, 101);
  ctx.clip();
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-120, -125, 230, 90);
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < 60; i++) {
    const a = i * 0.25;
    const r = 8 + i * 1.4;
    ctx.lineTo(-10 + Math.cos(a) * r, -80 + Math.sin(a) * r);
  }
  ctx.stroke();
  ctx.restore();
};

// Teléfono antiguo de los 90
const brick = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -95, -235, 200, 490, 50);
  ctx.fill();
  ctx.fillStyle = "#2f3a4d";
  rr(ctx, -100, -240, 200, 490, 50);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = "#3d4a62";
  rr(ctx, -40, -330, 30, 100, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#9fc29a";
  rr(ctx, -70, -170, 140, 120, 12);
  ctx.fill();
  ctx.strokeStyle = "#1c2a1c";
  ctx.lineWidth = 6;
  ctx.stroke();
  text(ctx, "GSM", 0, -128, { size: 40, weight: 900, color: "#1c2a1c" });
  ctx.fillStyle = "#1c2a1c";
  for (let i = 0; i < 4; i++) {
    rr(ctx, -55 + i * 12, -78 - i * 6, 8, 10 + i * 6, 2);
    ctx.fill();
  }
  for (let r = 0; r < 4; r++)
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = "#d9d2e6";
      rr(ctx, -65 + k * 47, -10 + r * 52, 38, 34, 10);
      ctx.fill();
    }
  ctx.restore();
};

// Icono de "112"
const badge112 = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#f2f0f5";
  rr(ctx, -110, -80, 220, 160, 30);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fillStyle = "#2a5fb0";
  rr(ctx, -110, -80, 220, 50, 30);
  ctx.fill();
  ctx.fillRect(-110, -50, 220, 20);
  text(ctx, "EMERGENCIAS", 0, -55, { size: 22, weight: 900, color: "#fff", spacing: 0.05 });
  text(ctx, "112", 0, 28, { size: 78, weight: 900, color: "#c8343f" });
  ctx.restore();
};

// Caja de operadora
const opBox = (ctx: Ctx, x: number, y: number, s: number, label: string, color: string, lit: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (lit > 0) glow(ctx, 0, 0, 160, "rgba(127,230,218,0.6)", lit);
  ctx.fillStyle = color;
  rr(ctx, -90, -60, 180, 120, 22);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.stroke();
  // servidor: líneas y leds
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    rr(ctx, -70, -42 + i * 30, 140, 20, 6);
    ctx.fill();
    ctx.fillStyle = lit > 0.5 && Math.sin(i * 3 + lit * 40) > 0 ? TEAL : "#f2c14e";
    circle(ctx, 55, -32 + i * 30, 5);
    ctx.fill();
  }
  ctx.restore();
  text(ctx, label, x, y + 95 * s, { size: 30 * s, weight: 900, color: C.cream });
};

// Línea punteada animada (flujo de datos)
const flow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, p: number, t: number, color = TEAL, lw = 10) => {
  if (p <= 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.setLineDash([2, 26]);
  ctx.lineDashOffset = -t * 120;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p));
  ctx.stroke();
  ctx.restore();
};

// Interruptor tipo iOS
const toggle = (ctx: Ctx, x: number, y: number, s: number, on: number, onColor = "#f2a33a") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = on > 0.5 ? onColor : "#5b5368";
  rr(ctx, -80, -46, 160, 92, 46);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  circle(ctx, lerp(-34, 34, easeInOut(on)), 0, 38);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

// Campana tachada (modo silencio)
const bellOff = (ctx: Ctx, x: number, y: number, s: number, broken: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = C.cream;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-70, 50);
  ctx.quadraticCurveTo(-55, 30, -55, -10);
  ctx.quadraticCurveTo(-55, -80, 0, -80);
  ctx.quadraticCurveTo(55, -80, 55, -10);
  ctx.quadraticCurveTo(55, 30, 70, 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  circle(ctx, 0, 70, 16);
  ctx.fill();
  ctx.stroke();
  // raya de silencio que se rompe
  ctx.strokeStyle = RED;
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  const off = broken * 40;
  ctx.beginPath();
  ctx.moveTo(-90 - off, -100 - off);
  ctx.lineTo(-8 - off, -8 - off);
  ctx.moveTo(8 + off, 8 + off);
  ctx.lineTo(90 + off, 100 + off);
  ctx.globalAlpha = 1 - broken * 0.7;
  ctx.stroke();
  ctx.restore();
};

// Tarjeta de dato personal (número, nombre, GPS)
const dataCard = (ctx: Ctx, x: number, y: number, s: number, label: string, kind: "num" | "name" | "gps", a: number) => {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * (0.7 + 0.3 * a), s * (0.7 + 0.3 * a));
  ctx.globalAlpha = clamp(a * 1.5);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -140, -100, 290, 210, 26);
  ctx.fill();
  ctx.fillStyle = "#2c2340";
  rr(ctx, -150, -110, 290, 210, 26);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,178,107,0.7)";
  ctx.lineWidth = 5;
  ctx.stroke();
  if (kind === "num") text(ctx, "6XX XX XX XX", -5, -30, { size: 34, weight: 900, color: C.cream });
  if (kind === "name") {
    ctx.fillStyle = C.lavender;
    circle(ctx, -5, -45, 28);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-5, 10, 46, Math.PI, 0);
    ctx.fill();
  }
  if (kind === "gps") {
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(-5, -50, 34, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(-5, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2c2340";
    circle(ctx, -5, -50, 13);
    ctx.fill();
  }
  text(ctx, label, -5, 55, { size: 32, weight: 900, color: C.warm, spacing: 0.05 });
  ctx.restore();
};

// Botón rojo grande
const bigButton = (ctx: Ctx, x: number, y: number, s: number, press: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#2a2232";
  rr(ctx, -200, -40, 400, 120, 30);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  ctx.stroke();
  const d = press * 22;
  ctx.fillStyle = "#7a1620";
  ctx.beginPath();
  ctx.ellipse(0, 10, 140, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.ellipse(0, -20 + d, 140, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(-40, -38 + d, 50, 14, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// Lluvia
const rain = (ctx: Ctx, t: number, n = 90, alpha = 0.5) => {
  const r = rng(77);
  ctx.save();
  ctx.strokeStyle = `rgba(190,200,255,${alpha})`;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x0 = r() * (W + 300);
    const sp = 1400 + r() * 700;
    const y = ((r() * H + t * sp) % (H + 200)) - 100;
    const x = x0 - (y / H) * 260;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 14, y + 46);
    ctx.stroke();
  }
  ctx.restore();
};

// Casa sencilla
const house = (ctx: Ctx, x: number, y: number, w: number, h: number, lit: number, seed = 1) => {
  ctx.fillStyle = "#2e2440";
  ctx.fillRect(x, y - h, w, h);
  ctx.beginPath();
  ctx.moveTo(x - 16, y - h);
  ctx.lineTo(x + w / 2, y - h - w * 0.45);
  ctx.lineTo(x + w + 16, y - h);
  ctx.closePath();
  ctx.fillStyle = "#3a2d50";
  ctx.fill();
  const r = rng(seed);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < Math.floor(h / 110); j++) {
      const on = r() < 0.7 ? lit : 0;
      ctx.fillStyle = on > 0 ? `rgba(244,178,107,${0.5 + 0.5 * on})` : "#1b1426";
      ctx.fillRect(x + 22 + i * (w / 2 - 6), y - h + 30 + j * 110, w / 2 - 44, 60);
    }
};

// Agua que sube
const water = (ctx: Ctx, level: number, t: number, alpha = 0.85) => {
  if (level <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = vGrad(ctx, H - level, H, [
    [0, "#6a7fb8"],
    [1, "#1c2648"],
  ]);
  ctx.beginPath();
  ctx.moveTo(-100, H + 100);
  for (let x = -100; x <= W + 100; x += 20) ctx.lineTo(x, H - level + Math.sin(x * 0.02 + t * 3) * 14 + Math.sin(x * 0.05 - t * 5) * 6);
  ctx.lineTo(W + 100, H + 100);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(220,230,255,0.6)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let x = -100; x <= W + 100; x += 20) ctx.lineTo(x, H - level + Math.sin(x * 0.02 + t * 3) * 14 + Math.sin(x * 0.05 - t * 5) * 6);
  ctx.stroke();
  ctx.restore();
};

// Bocadillo de comentario
const comment = (ctx: Ctx, x: number, y: number, s: string, a: number, color = "#2c2340") => {
  if (a <= 0) return;
  const w = measure(ctx, s, 40, 800) + 120;
  ctx.save();
  ctx.globalAlpha = clamp(a * 1.5);
  ctx.translate(x, y + (1 - a) * 40);
  ctx.fillStyle = color;
  rr(ctx, -w / 2, -45, w, 90, 45);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,178,107,0.6)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = C.lavender;
  circle(ctx, -w / 2 + 48, 0, 26);
  ctx.fill();
  ctx.restore();
  text(ctx, s, x + 30, y + (1 - a) * 40 + 2, { size: 40, weight: 800, color: C.cream, alpha: clamp(a * 1.5) });
};

// ================= ESCENAS =================

// 1. Gancho: el móvil pita y el chico salta del sofá
const sHook = (ctx: Ctx, t: number, lt: number) => {
  const tBeep = A("harto") - 0.3;
  const sh = shake(t, tBeep, 18, 0.7);
  const sh2 = shake(t, A("pitidos"), 12, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.02, x: sh.x + sh2.x, y: sh.y + sh2.y });
  room(ctx, "#3a2b46", "#0d0912", [700, 900, "rgba(244,178,107,0.2)"]);
  // ventana con la ciudad de noche (desenfocada)
  layer(ctx, 8, (c) => {
    c.fillStyle = "#231a33";
    rr(c, 120, 520, 520, 520, 20);
    c.fill();
    c.save();
    rr(c, 140, 540, 480, 480, 14);
    c.clip();
    skyDusk(c, 0.55);
    for (let i = 0; i < 5; i++) building(c, 140 + i * 100, 820 - i * 30, 90, 400, { color: "#2c2140", cols: 2, rows: 6, seed: i + 40 });
    c.restore();
    // lámpara
    c.strokeStyle = C.ink;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(900, 1300);
    c.lineTo(900, 760);
    c.stroke();
    c.fillStyle = "#f2c88a";
    c.beginPath();
    c.moveTo(830, 760);
    c.lineTo(970, 760);
    c.lineTo(940, 680);
    c.lineTo(860, 680);
    c.closePath();
    c.fill();
    glow(c, 900, 760, 300, "rgba(255,200,130,0.6)");
  });
  floor(ctx, 1330, "#1a1220");
  // sofá
  ctx.fillStyle = "#5a3448";
  rr(ctx, 120, 1060, 640, 200, 40);
  ctx.fill();
  ctx.fillStyle = "#6c4058";
  rr(ctx, 160, 1150, 560, 120, 30);
  ctx.fill();
  rr(ctx, 90, 1110, 90, 200, 30);
  ctx.fill();
  rr(ctx, 700, 1110, 90, 200, 30);
  ctx.fill();
  // mesita y móvil
  ctx.fillStyle = "#2a1f2e";
  rr(ctx, 760, 1210, 240, 30, 10);
  ctx.fill();
  ctx.fillRect(780, 1240, 18, 90);
  ctx.fillRect(962, 1240, 18, 90);
  const al = t >= tBeep ? 1 : 0;
  if (al) {
    waves(ctx, 880, 1160, t, { n: 4, maxR: 420, speed: 1.6, color: "230,70,80", lw: 14, arcs: [[-Math.PI * 0.95, -Math.PI * 0.05]] });
    rays(ctx, 880, 1160, t, 900, 12, 0.08, "255,120,120");
  }
  miniPhone(ctx, 880, 1180, 0.75, t, al, { rot: -Math.PI / 2 + 0.1, buzz: true });
  // persona: tumbada tranquila -> salto del susto
  const j = pop(prog(t, tBeep + 0.05, 0.4));
  const jumpY = -Math.sin(clamp((t - tBeep) / 0.6) * Math.PI) * 120;
  figure(ctx, {
    x: 420,
    y: 1130 + (t > tBeep ? jumpY : 0),
    s: 1,
    dir: 1,
    pose: t > tBeep ? { ...POSES.shock, lean: -0.12 * j } : POSES.sit,
    face: t > tBeep ? "shock" : "happy",
    outfit: { kind: "hoodie", color: "#3a5f93" },
    blink: t < tBeep && blinkAt(t, 2),
  });
  ctx.restore();
  if (t > tBeep) {
    const k = pop(prog(t, tBeep, 0.35));
    ctx.save();
    ctx.translate(800, 860);
    ctx.rotate(-0.12);
    ctx.scale(k, k);
    text(ctx, "¡PIIIII!", 0, 0, { size: 110, weight: 900, color: "#ffe0e0", glowColor: RED_GLOW, glowBlur: 30, stroke: C.ink, strokeWidth: 14 });
    ctx.restore();
  }
  dust(ctx, t, 1, 20);
  title(ctx, "¿HARTO DE", W / 2, 400, t, A("harto") - 0.1, { size: 88 });
  title(ctx, "ESTOS PITIDOS?", W / 2, 510, t, A("pitidos") - 0.1, { size: 96, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 2. La mascota: ¿cómo funcionan?
const sAsk = (ctx: Ctx, t: number, lt: number) => {
  ctx.save();
  camera(ctx, { zoom: 1.0 + lt * 0.02 });
  city(ctx, t, 0.35, 5);
  floor(ctx, 1380, "#1d1526");
  rays(ctx, 540, 820, t, 1200, 14, 0.08, "190,255,245");
  const r = rng(9);
  for (let i = 0; i < 6; i++) {
    const a = pop(prog(t, A("saber") - 0.2 + i * 0.12, 0.4));
    const x = 150 + r() * 780;
    const y = 640 + r() * 420;
    text(ctx, "?", x, y + Math.sin(t * 3 + i) * 12, { size: 90 + r() * 60, weight: 900, color: TEAL, glowColor: TEAL_GLOW, alpha: clamp(a) * 0.8 });
  }
  // antenas al fondo con ondas
  tower(ctx, 180, 1380, 0.55, t);
  tower(ctx, 900, 1380, 0.45, t + 1);
  guide(ctx, t, 540, 1390, 0.62, "explain", { enter: A("te", 5) - 0.25, look: [0, 0.1] });
  ctx.restore();
  dust(ctx, t, 3, 25, "190,255,245");
  title(ctx, "¿CÓMO", W / 2, 400, t, A("como", 5) - 0.1, { size: 100 });
  title(ctx, "FUNCIONAN?", W / 2, 515, t, A("funcionan") - 0.1, { size: 110, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 3. Se llama ES-Alert (alerta real recreada: Madrid, 3/9/2023)
const sName = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("esalert") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.02 });
  room(ctx, "#3a2a44", "#0e0a13", [540, 900, "rgba(230,90,90,0.25)"]);
  rays(ctx, 430, 900, t, 1200, 16, 0.07, "255,170,150");
  const p = pop(prog(t, lt > 0 ? A("llama") - 0.3 : 0, 0.5));
  ctx.save();
  ctx.translate(430, 960);
  ctx.rotate(-0.04);
  ctx.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  phone(ctx, 0, 0, 1.45, (c, w, h) =>
    alertLock(
      c,
      w,
      h,
      t,
      t0,
      "Agencia de Seguridad y Emergencias Madrid 112. Por riesgo extremo de tormentas, estamos en nivel 1 del Plan de Inundaciones. No uses el vehículo si no es imprescindible.",
      "14:25",
    ),
  );
  ctx.restore();
  pill(ctx, 870, 700, "MADRID · 3/9/2023", prog(t, t0 + 0.4, 0.3), 30);
  guide(ctx, t, 880, 1390, 0.42, "point", { dir: -1, look: [-0.6, -0.2], enter: A("sistema") - 0.3 });
  ctx.restore();
  dust(ctx, t, 4, 20);
  title(ctx, "ES-ALERT", W / 2, 390, t, t0, { size: 130, color: "#ffe2e2", glowColor: RED_GLOW, spacing: 0.1 });
  title(ctx, "PROTECCIÓN CIVIL", W / 2, 510, t, A("proteccion") - 0.1, { size: 64 });
};

// 4. Europa lo obliga desde 2022; España, desde 2023
const sEurope = (ctx: Ctx, t: number, lt: number) => {
  const tEU = A("europa") - 0.1;
  const tES = A("espana") - 0.15;
  const t23 = A("2023") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.015 });
  city(ctx, t, 0.3, 8);
  floor(ctx, 1380, "#1d1526");
  // bandera europea
  const eu = pop(prog(t, tEU, 0.5));
  const moveL = easeInOut(prog(t, tES - 0.2, 0.6));
  const ex = lerp(540, 300, moveL);
  const es = lerp(1, 0.68, moveL);
  if (eu > 0) {
    ctx.save();
    ctx.translate(ex, 840);
    ctx.scale(eu * es, eu * es);
    glow(ctx, 0, 0, 380, "rgba(80,120,255,0.5)");
    ctx.fillStyle = "#1f3f9a";
    circle(ctx, 0, 0, 230);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 12;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.3;
      const sp = pop(prog(t, tEU + 0.1 + i * 0.04, 0.3));
      star(ctx, Math.cos(a) * 150, Math.sin(a) * 150, 26 * sp);
    }
    ctx.restore();
    calendarPage(ctx, ex + 150 * es, 1090, 0.75 * es * pop(prog(t, A("2022") - 0.15, 0.4)), "UE", "2022", 0.08);
  }
  // España llega más tarde... como siempre
  if (t > tES - 0.3) {
    const sx = lerp(1250, 760, easeOut(prog(t, tES - 0.3, 1.6)));
    snail(ctx, sx, 1340, 0.85, t);
    const fl = pop(prog(t, tES, 0.4));
    pill(ctx, sx, 1060, "ESPAÑA", fl, 40, "rgba(160,30,40,0.9)");
    calendarPage(ctx, 760, 770, 0.8 * pop(prog(t, t23, 0.4)), "ESPAÑA", "2023", -0.08);
  }
  ctx.restore();
  dust(ctx, t, 5, 20);
  title(ctx, "OBLIGATORIO", W / 2, 390, t, tEU, { size: 92, out: tES });
  title(ctx, "EN TODA LA UE", W / 2, 500, t, A("todos") - 0.1, { size: 74, out: tES });
  title(ctx, "ESPAÑA...", W / 2, 390, t, tES + 0.1, { size: 96 });
  title(ctx, "COMO SIEMPRE", W / 2, 500, t, A("siempre") - 0.1, { size: 74, color: "#ffe9c2" });
};

// 5. No es un SMS
const sNoSMS = (ctx: Ctx, t: number, lt: number) => {
  const tNo = A("sms") - 0.05;
  const sh = shake(t, tNo + 0.2, 16, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.0 + lt * 0.03, x: sh.x, y: sh.y });
  room(ctx, "#2c3046", "#0b0a12", [540, 900, "rgba(127,230,218,0.18)"]);
  const p = pop(prog(t, t - lt + 0.1, 0.5));
  ctx.save();
  ctx.translate(540, 900);
  ctx.scale(p, p);
  // burbuja SMS
  ctx.fillStyle = "#4cc66a";
  rr(ctx, -300, -190, 600, 340, 90);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-160, 140);
  ctx.lineTo(-230, 250);
  ctx.lineTo(-60, 148);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 14;
  rr(ctx, -300, -190, 600, 340, 90);
  ctx.stroke();
  text(ctx, "SMS", 0, -20, { size: 170, weight: 900, color: "#fff" });
  ctx.restore();
  cross(ctx, 540, 880, 260, prog(t, tNo, 0.35), RED, 34);
  ctx.restore();
  dust(ctx, t, 6, 20);
  stampLabel(ctx, "NO ES UN SMS", W / 2, 460, t, tNo + 0.15);
};

// 6. Un SMS va de uno en uno -> atasco
const sJam = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("uno") - 0.2;
  const tMil = A("millones") - 0.15;
  const tJam = A("atascaria") - 0.1;
  const sh = shake(t, tJam, 14, 0.6);
  ctx.save();
  const zoomOut = easeInOut(prog(t, tMil, 0.8));
  camera(ctx, { zoom: 1.03 - zoomOut * 0.05 + lt * 0.01, x: sh.x, y: sh.y });
  city(ctx, t, 0.45, 11, 9);
  floor(ctx, 1400, "#1d1526");
  const jam = prog(t, tJam, 0.6);
  tower(ctx, 200, 1380, 0.75, t, jam);
  const [tx, ty] = towerTop(200, 1380, 0.75);
  // rejilla de móviles: primero 12, luego muchísimos
  const cols = Math.round(lerp(4, 9, zoomOut));
  const rows = Math.round(lerp(3, 8, zoomOut));
  const sz = lerp(0.62, 0.3, zoomOut);
  const gx0 = 420;
  const gx1 = 1000;
  const gy0 = 640;
  const gy1 = 1300;
  const per = 0.5; // un envío cada medio segundo
  const sent = Math.floor(Math.max(0, t - t0) / per);
  let k = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = cols === 1 ? gx0 : lerp(gx0, gx1, c / (cols - 1));
      const y = lerp(gy0, gy1, r / Math.max(1, rows - 1));
      const got = k < sent;
      miniPhone(ctx, x, y, sz, t, got ? 0.85 : 0, { dim: !got });
      k++;
    }
  // el sobre que viaja ahora
  if (t > t0) {
    const i = sent;
    const u = ((t - t0) % per) / per;
    const c = i % cols;
    const r = Math.floor(i / cols) % rows;
    const x = lerp(gx0, gx1, c / Math.max(1, cols - 1));
    const y = lerp(gy0, gy1, r / Math.max(1, rows - 1));
    envelope(ctx, lerp(tx, x, easeInOut(u)), lerp(ty, y, easeInOut(u)) - Math.sin(u * Math.PI) * 120, 0.32);
  }
  // pila de sobres atascados en la antena
  if (t > tMil) {
    const n = Math.floor(clamp((t - tMil) / 1.6) * 16);
    for (let i = 0; i < n; i++) envelope(ctx, tx - 60 + ((i * 37) % 120), ty - 40 - i * 26, 0.3, ((i % 3) - 1) * 0.2);
  }
  ctx.restore();
  dust(ctx, t, 7, 15);
  title(ctx, "DE UNO EN UNO", W / 2, 400, t, t0, { size: 88, out: tMil - 0.1 });
  title(ctx, "MILLONES A LA VEZ", W / 2, 400, t, tMil, { size: 80, out: tJam - 0.2 });
  if (t > tJam) stampLabel(ctx, "RED ATASCADA", W / 2, 420, t, tJam, RED, -0.08, 86);
};

// 7. Cell broadcast: una antena, todos los móviles
const sCell = (ctx: Ctx, t: number, lt: number) => {
  const tC = A("cell") - 0.1;
  const sh = shake(t, tC, 10, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.06 - lt * 0.012, x: sh.x, y: sh.y });
  city(ctx, t, 0.4, 13);
  floor(ctx, 1400, "#1d1526");
  const on = clamp(prog(t, tC, 0.3));
  const [tx, ty] = towerTop(540, 1400, 1.05);
  if (on > 0) {
    glow(ctx, tx, ty, 700, "rgba(127,230,218,0.35)", on);
    waves(ctx, tx, ty, t, { n: 6, maxR: 700, speed: 0.7, lw: 14, alpha: on });
  }
  tower(ctx, 540, 1400, 1.05, t);
  // móviles alrededor que se encienden a la vez
  const r = rng(21);
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI + (i / 9) * Math.PI;
    const d = 330 + r() * 120;
    const x = tx + Math.cos(a) * d * 1.2;
    const y = ty + Math.sin(a) * d * 0.7 + 260;
    miniPhone(ctx, x, y, 0.5, t, on > 0 ? clamp((t - tC - 0.3) / 0.2) : 0, { rot: (r() - 0.5) * 0.4 });
  }
  ctx.restore();
  dust(ctx, t, 8, 25, "190,255,245");
  title(ctx, "CELL", W / 2, 390, t, tC, { size: 120, color: "#e8fffb", glowColor: TEAL_GLOW, spacing: 0.12 });
  title(ctx, "BROADCAST", W / 2, 505, t, tC + 0.25, { size: 104, color: "#e8fffb", glowColor: TEAL_GLOW, spacing: 0.08 });
};

// 8. Tecnología de los 90 que sigue en 4G y 5G
const sHistory = (ctx: Ctx, t: number, lt: number) => {
  const tG = A("gsm") - 0.15;
  const t90 = A("90") - 0.15;
  const t4 = A("4g") - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.015 });
  room(ctx, "#2f3b3a", "#0a0d10", [540, 820, "rgba(150,220,160,0.18)"]);
  const bp = pop(prog(t, t - lt + 0.1, 0.5));
  const moveUp = easeInOut(prog(t, t4 - 0.3, 0.6));
  ctx.save();
  ctx.translate(540, lerp(950, 820, moveUp));
  ctx.rotate(Math.sin(t * 1.5) * 0.04);
  ctx.scale(bp * lerp(1, 0.75, moveUp), bp * lerp(1, 0.75, moveUp));
  brick(ctx, 0, 0, 1, t);
  ctx.restore();
  pill(ctx, 540, lerp(1330, 1120, moveUp), "FINALES DE LOS 90", prog(t, t90, 0.3), 40, "rgba(30,40,30,0.9)");
  const gens = ["2G", "3G", "4G", "5G"];
  gens.forEach((g, i) => {
    const ti = i < 2 ? t4 - 0.4 + i * 0.15 : i === 2 ? t4 : A("5g") - 0.1;
    const a = pop(prog(t, ti, 0.4));
    if (a <= 0) return;
    const x = 210 + i * 220;
    const hot = i >= 2;
    ctx.save();
    ctx.translate(x, 1290);
    ctx.scale(a, a);
    if (hot) glow(ctx, 0, 0, 160, "rgba(127,230,218,0.5)");
    ctx.fillStyle = hot ? "#14b8bd" : "#3a3150";
    rr(ctx, -85, -70, 170, 140, 30);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 9;
    ctx.stroke();
    text(ctx, g, 0, 4, { size: 72, weight: 900, color: hot ? "#06272a" : C.cream });
    ctx.restore();
  });
  ctx.restore();
  dust(ctx, t, 9, 15);
  title(ctx, "TECNOLOGÍA GSM", W / 2, 400, t, tG, { size: 84, out: t4 - 0.2 });
  title(ctx, "SIGUE EN 4G Y 5G", W / 2, 400, t, t4, { size: 84, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 9. Cómo funciona: zona en el mapa -> operadoras -> antenas
const MAP_TOWERS: [number, number][] = [
  [260, 1060], [420, 980], [560, 1120], [700, 1010], [820, 1150], [380, 1230], [640, 1270], [900, 1290], [190, 1290], [500, 860], [780, 860],
];
const ZONE: [number, number][] = [
  [330, 930], [560, 880], [760, 960], [760, 1170], [600, 1310], [350, 1270], [290, 1100],
];
const inZone = (x: number, y: number) => {
  let ins = false;
  for (let i = 0, j = ZONE.length - 1; i < ZONE.length; j = i++) {
    const [xi, yi] = ZONE[i];
    const [xj, yj] = ZONE[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
};
const sMap = (ctx: Ctx, t: number, lt: number) => {
  const tDraw = A("dibuja") - 0.1;
  const tOp = A("operadoras") - 0.3;
  const tAnt = A("antenas", 48) - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.01 });
  room(ctx, "#2b2a40", "#0b0a12", [540, 1000, "rgba(127,230,218,0.15)"]);
  // mapa
  ctx.save();
  ctx.translate(540, 1080);
  ctx.rotate(-0.03);
  ctx.translate(-540, -1080);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, 110, 790, 880, 600, 30);
  ctx.fill();
  ctx.fillStyle = "#3e5b5a";
  rr(ctx, 100, 780, 880, 600, 30);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  ctx.stroke();
  // ríos y carreteras
  ctx.strokeStyle = "rgba(255,241,214,0.25)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(100, 1000);
  ctx.bezierCurveTo(400, 900, 600, 1250, 980, 1100);
  ctx.moveTo(350, 780);
  ctx.bezierCurveTo(420, 1000, 300, 1200, 420, 1380);
  ctx.stroke();
  ctx.strokeStyle = "rgba(120,170,230,0.5)";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(980, 880);
  ctx.bezierCurveTo(700, 960, 760, 1200, 560, 1380);
  ctx.stroke();
  // zona dibujada
  const dp = prog(t, tDraw, 1.0);
  if (dp > 0) {
    const n = ZONE.length;
    ctx.save();
    if (dp >= 1) {
      ctx.fillStyle = `rgba(224,65,78,${0.22 + 0.06 * Math.sin(t * 5)})`;
      ctx.beginPath();
      ZONE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = RED;
    ctx.lineWidth = 12;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = RED_GLOW;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    const segs = dp * n;
    let lastP: [number, number] = ZONE[0];
    ctx.moveTo(ZONE[0][0], ZONE[0][1]);
    for (let i = 0; i < Math.ceil(segs); i++) {
      const a = ZONE[i % n];
      const b = ZONE[(i + 1) % n];
      const u = Math.min(1, segs - i);
      lastP = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
      ctx.lineTo(lastP[0], lastP[1]);
    }
    ctx.stroke();
    ctx.restore();
    // lápiz
    if (dp < 1) {
      ctx.save();
      ctx.translate(lastP[0], lastP[1]);
      ctx.rotate(0.6);
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(-12, -150, 24, 130);
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      ctx.moveTo(-12, -20);
      ctx.lineTo(12, -20);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  // antenas en el mapa
  MAP_TOWERS.forEach(([x, y], i) => {
    const inside = inZone(x, y);
    const lit = inside ? clamp(prog(t, tAnt + i * 0.05, 0.3)) : 0;
    if (lit > 0) waves(ctx, x, y - 60, t + i * 0.3, { n: 2, maxR: 90, speed: 1.2, lw: 6, color: "255,120,120", alpha: lit });
    tower(ctx, x, y, 0.17, t + i, lit);
  });
  ctx.restore();
  // cadena: 112 -> operadoras
  const b = pop(prog(t, lt > 0 ? A("centro") - 0.2 : 0, 0.45));
  if (b > 0) badge112(ctx, 230, 640, 0.9 * b);
  const ops: [string, string][] = [
    ["OPERADORA", "#5a4b8a"],
    ["OPERADORA", "#8a4b5a"],
    ["OPERADORA", "#4b7a8a"],
  ];
  ops.forEach(([l, c], i) => {
    const a = pop(prog(t, tOp + i * 0.12, 0.4));
    if (a <= 0) return;
    opBox(ctx, 510 + i * 200, 620, 0.68 * a, l, c, clamp(prog(t, tOp + 0.3, 0.3)));
  });
  flow(ctx, 340, 640, 430, 640, prog(t, tOp - 0.2, 0.3), t);
  flow(ctx, 710, 690, 600, 900, prog(t, tAnt - 0.2, 0.4), t, RED);
  ctx.restore();
  title(ctx, "1. LA ZONA", W / 2, 400, t, tDraw - 0.2, { size: 80, out: tOp });
  title(ctx, "2. LAS OPERADORAS", W / 2, 400, t, tOp, { size: 76, out: tAnt });
  title(ctx, "3. LAS ANTENAS", W / 2, 400, t, tAnt, { size: 80, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 10. Cada antena lo emite a la vez a todos: como una radio
const sBroadcast = (ctx: Ctx, t: number, lt: number) => {
  const tE = A("emite") - 0.1;
  const tV = A("vez", 52) - 0.05;
  const tR = A("emisora") - 0.2;
  const sh = shake(t, tV, 12, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt * 0.01, x: sh.x, y: sh.y });
  city(ctx, t, 0.5, 15);
  floor(ctx, 1400, "#1d1526");
  const on = clamp(prog(t, tE, 0.3));
  const [tx, ty] = towerTop(540, 1400, 0.95);
  waves(ctx, tx, ty, t, { n: 6, maxR: 760, speed: 0.75, lw: 14, color: "255,110,110", alpha: on });
  tower(ctx, 540, 1400, 0.95, t, on * 0.6);
  // muchos móviles: todos a la vez
  const r = rng(31);
  for (let i = 0; i < 16; i++) {
    const x = 90 + r() * 900;
    const y = 640 + r() * 650;
    if (Math.abs(x - 540) < 150 && y > 900) continue;
    const a = clamp((t - tV) / 0.15);
    miniPhone(ctx, x, y, 0.42 + r() * 0.12, t, a, { rot: (r() - 0.5) * 0.5, buzz: true });
  }
  // radio
  const rp = pop(prog(t, tR, 0.45));
  if (rp > 0) {
    ctx.save();
    ctx.translate(820, 640);
    ctx.scale(rp, rp);
    ctx.rotate(0.08);
    ctx.fillStyle = "#c86a3a";
    rr(ctx, -150, -90, 300, 180, 30);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = "#3a2228";
    circle(ctx, -60, 10, 55);
    ctx.fill();
    ctx.fillStyle = C.cream;
    rr(ctx, 30, -40, 90, 34, 8);
    ctx.fill();
    circle(ctx, 75, 40, 22);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(100, -90);
    ctx.lineTo(160, -200);
    ctx.stroke();
    ctx.restore();
    waves(ctx, 820 + 160 * rp, 440, t, { n: 3, maxR: 120, speed: 1.4, lw: 8, color: "255,217,160", arcs: [[-Math.PI * 0.9, -Math.PI * 0.1]] });
  }
  ctx.restore();
  dust(ctx, t, 10, 20);
  title(ctx, "A TODOS A LA VEZ", W / 2, 400, t, A("todos", 53) - 0.1, { size: 82, out: tR - 0.05 });
  title(ctx, "COMO UNA RADIO", W / 2, 400, t, tR, { size: 88, color: "#ffe9c2" });
};

// 11. Canales de control: la autopista que nunca se atasca
const sControl = (ctx: Ctx, t: number, lt: number) => {
  const tCh = A("canales") - 0.15;
  const tSeg = A("segundos") - 0.2;
  const tSat = A("saturada") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.012 });
  room(ctx, "#262a3c", "#09080f", [540, 1000, "rgba(127,230,218,0.16)"]);
  // tubo de datos (atascado)
  const y1 = 760;
  const y2 = 1060;
  const pipe = (y: number, h: number, col: string, label: string, lit: number) => {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    rr(ctx, 70, y - h / 2 + 10, 940, h, h / 2);
    ctx.fill();
    ctx.fillStyle = col;
    rr(ctx, 60, y - h / 2, 940, h, h / 2);
    ctx.fill();
    ctx.strokeStyle = lit > 0 ? `rgba(127,230,218,${0.4 + 0.6 * lit})` : C.ink;
    ctx.lineWidth = 8;
    ctx.stroke();
    text(ctx, label, 80, y - h / 2 - 34, { size: 36, weight: 900, color: lit > 0 ? TEAL : C.lavender, align: "left", spacing: 0.06 });
  };
  const sat = clamp(prog(t, tSat, 0.3));
  pipe(y1, 180, sat > 0 ? `rgb(${Math.round(42 + 80 * sat)},34,52)` : "#2a2234", "DATOS · LLAMADAS · INTERNET", 0);
  // tráfico atascado
  const r = rng(41);
  ctx.save();
  rr(ctx, 60, y1 - 90, 940, 180, 90);
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const x = 90 + ((i * 38 + r() * 20 + t * 8) % 960);
    const y = y1 - 55 + (i % 3) * 52;
    ctx.fillStyle = ["#e86a5a", "#f2c14e", "#a99bd0", "#7fb0e6"][i % 4];
    rr(ctx, x, y - 20, 60, 40, 10);
    ctx.fill();
  }
  ctx.restore();
  if (sat > 0) text(ctx, "SATURADA", 540, y1, { size: 80, weight: 900, color: "#ffe2e2", glowColor: RED_GLOW, alpha: sat, stroke: C.ink });
  // canal de control
  const cl = clamp(prog(t, tCh, 0.4));
  pipe(y2, 120, "#123b42", "CANAL DE CONTROL", cl);
  if (cl > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(127,230,218,${0.18 * cl})`;
    rr(ctx, 60, y2 - 60, 940, 120, 60);
    ctx.fill();
    ctx.restore();
  }
  // la alerta pasando como un rayo (en bucle)
  if (t > tCh + 0.3) {
    const u = ((t - tCh - 0.3) / 1.1) % 1;
    const x = lerp(40, 1060, easeInOut(u));
    for (let k = 1; k < 6; k++) glow(ctx, x - k * 40, y2, 50, "rgba(127,230,218,0.5)", 1 - k / 6);
    warn(ctx, x, y2, 0.75);
  }
  // escucha siempre: oreja/onda en el móvil
  const lp = pop(prog(t, A("escucha") - 0.2, 0.4));
  if (lp > 0) {
    miniPhone(ctx, 880, 1290, 0.8 * lp, t, t > tSeg ? 1 : 0, { buzz: true });
    waves(ctx, 880, 1290, t, { n: 3, maxR: 140, speed: 1.2, lw: 7, color: "127,230,218", arcs: [[-Math.PI * 0.8, -Math.PI * 0.2]], alpha: lp });
  }
  // cronómetro
  const cp = pop(prog(t, tSeg, 0.4));
  if (cp > 0) {
    ctx.save();
    ctx.translate(210, 1290);
    ctx.scale(cp * 0.8, cp * 0.8);
    ctx.fillStyle = C.cream;
    circle(ctx, 0, 0, 90);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillRect(-14, -120, 28, 30);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const a = (t - tSeg) * 5;
    ctx.lineTo(Math.sin(a) * 70, -Math.cos(a) * 70);
    ctx.stroke();
    ctx.restore();
    text(ctx, "2 SEGUNDOS", 330, 1290, { size: 50, weight: 900, color: C.warm, alpha: clamp(cp), align: "left" });
  }
  ctx.restore();
  title(ctx, "CANALES DE CONTROL", W / 2, 400, t, tCh, { size: 76, color: "#e8fffb", glowColor: TEAL_GLOW, out: tSeg - 0.1 });
  title(ctx, "LLEGA EN SEGUNDOS", W / 2, 400, t, tSeg, { size: 80 });
};

// 12. El código 4370: nivel máximo
const sCode = (ctx: Ctx, t: number, lt: number) => {
  const tCod = A("codigo") - 0.2;
  const tMax = A("nivel") - 0.1;
  const tNum = A("4370") - 0.1;
  const tPri = A("prioridad") - 0.2;
  const sh = shake(t, tNum + 0.6, 14, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.015, x: sh.x, y: sh.y });
  room(ctx, "#3a2236", "#0d0810", [540, 860, "rgba(230,90,90,0.22)"]);
  rays(ctx, 540, 860, t, 1300, 16, 0.07, "255,150,140");
  // contador tipo tragaperras
  const target = "4370";
  const lock = (i: number) => tNum + 0.15 + i * 0.15;
  const r = rng(Math.floor(t * 20));
  const vis = clamp(prog(t, t - lt + 0.1, 0.3));
  if (vis > 0) {
    for (let i = 0; i < 4; i++) {
      const x = 540 + (i - 1.5) * 200;
      const locked = t > lock(i);
      const d = locked ? target[i] : String(Math.floor(r() * 10));
      ctx.save();
      ctx.globalAlpha = vis;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      rr(ctx, x - 82, 720, 172, 250, 26);
      ctx.fill();
      ctx.fillStyle = locked ? "#2a1220" : "#22192e";
      rr(ctx, x - 90, 710, 172, 250, 26);
      ctx.fill();
      ctx.strokeStyle = locked ? RED : "rgba(169,155,208,0.5)";
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
      const kp = locked ? pop(prog(t, lock(i), 0.3)) : 1;
      ctx.save();
      ctx.translate(x - 4, 840);
      ctx.scale(kp, kp);
      text(ctx, d, 0, 0, { size: 190, weight: 900, color: locked ? "#ffe2e2" : "rgba(255,241,214,0.6)", glowColor: locked ? RED_GLOW : undefined, glowBlur: 30, alpha: vis });
      ctx.restore();
    }
  }
  pill(ctx, 540, 1050, "NIVEL 1 · ALERTA EXTREMA", prog(t, tMax, 0.3), 42, "rgba(150,25,35,0.92)");
  // corona de prioridad
  const pp = pop(prog(t, tPri, 0.4));
  if (pp > 0) {
    miniPhone(ctx, 540, 1250, 0.9 * pp, t, 1, { buzz: true });
    ctx.save();
    ctx.translate(540, 1110);
    ctx.scale(pp * 0.7, pp * 0.7);
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(-90, 50);
    ctx.lineTo(-100, -40);
    ctx.lineTo(-50, 0);
    ctx.lineTo(0, -60);
    ctx.lineTo(50, 0);
    ctx.lineTo(100, -40);
    ctx.lineTo(90, 50);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
  }
  guide(ctx, t, 860, 1400, 0.36, "point", { dir: -1, look: [-0.5, -0.4], enter: tCod });
  ctx.restore();
  dust(ctx, t, 12, 20);
  title(ctx, "CADA AVISO", W / 2, 400, t, A("cada", 67) - 0.1, { size: 84, out: tMax });
  title(ctx, "LLEVA UN CÓDIGO", W / 2, 505, t, tCod, { size: 70, out: tMax });
  title(ctx, "EL MÁXIMO", W / 2, 420, t, tMax + 0.1, { size: 96, color: "#ffe2e2", glowColor: RED_GLOW, out: tPri });
  title(ctx, "PRIORIDAD ABSOLUTA", W / 2, 420, t, tPri, { size: 80, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 13. Se salta el silencio y no se puede desactivar
const sSilent = (ctx: Ctx, t: number, lt: number) => {
  const tSil = A("silencio") - 0.15;
  const tDes = A("desactivar") - 0.2;
  const tPit = A("pitido") - 0.15;
  const sh = shake(t, tPit, 12, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.02, x: sh.x, y: sh.y });
  room(ctx, "#3a2236", "#0d0810", [540, 900, "rgba(230,90,90,0.25)"]);
  const [px, py] = [540, 960];
  waves(ctx, px, py, t, { n: 5, maxR: 560, speed: 1.3, lw: 14, color: "230,70,80", alpha: clamp(prog(t, tPit, 0.2)) });
  ctx.save();
  ctx.translate(px + (t > tPit ? Math.sin(t * 60) * 5 : 0), py);
  phone(ctx, 0, 0, 1.15, (c, w, h) => {
    c.fillStyle = ALERT_BG;
    c.fillRect(0, 0, w, h);
    const k = 0.5 + 0.5 * Math.sin(t * 8);
    glow(c, w / 2, h * 0.4, w, "rgba(255,200,200,0.5)", k);
    warn(c, w / 2, h * 0.3, 1.5, C.cream, ALERT_BG);
    text(c, "ALERTA", w / 2, h * 0.52, { size: w * 0.16, weight: 900, color: C.cream });
    text(c, "EXTREMA", w / 2, h * 0.6, { size: w * 0.12, weight: 900, color: C.cream });
    c.fillStyle = "rgba(255,255,255,0.9)";
    rr(c, w * 0.15, h * 0.78, w * 0.7, h * 0.09, h * 0.045);
    c.fill();
    text(c, "Aceptar", w / 2, h * 0.825, { size: w * 0.08, weight: 800, color: ALERT_BG });
  });
  ctx.restore();
  // campana de silencio que se rompe
  const bp = pop(prog(t, tSil - 0.3, 0.4));
  if (bp > 0) {
    ctx.save();
    ctx.translate(210, 760);
    ctx.scale(bp * 0.9, bp * 0.9);
    bellOff(ctx, 0, 0, 1, easeOut(prog(t, tSil + 0.3, 0.4)));
    ctx.restore();
    text(ctx, "SILENCIO", 210, 920, { size: 40, weight: 900, color: C.cream, alpha: clamp(bp) });
  }
  // interruptor bloqueado
  const dp = pop(prog(t, tDes, 0.4));
  if (dp > 0) {
    ctx.save();
    ctx.translate(870, 1180);
    ctx.scale(dp, dp);
    toggle(ctx, 0, 0, 1, 1, "#4cc66a");
    padlock(ctx, 0, -130, 0.55, 0, C.warm);
    ctx.restore();
    text(ctx, "NO SE PUEDE", 870, 1300, { size: 36, weight: 900, color: C.cream, alpha: clamp(dp) });
    text(ctx, "DESACTIVAR", 870, 1345, { size: 36, weight: 900, color: C.cream, alpha: clamp(dp) });
  }
  ctx.restore();
  dust(ctx, t, 13, 15);
  title(ctx, "SU PROPIO PITIDO", W / 2, 400, t, tPit - 0.4, { size: 80, out: tSil - 0.1 });
  title(ctx, "SE SALTA EL SILENCIO", W / 2, 400, t, tSil, { size: 74, out: tDes - 0.05 });
  title(ctx, "NO SE DESACTIVA", W / 2, 400, t, tDes, { size: 82, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 14. ¿Por qué no pidieron permiso? No saben quién eres
const sPermiso = (ctx: Ctx, t: number, lt: number) => {
  const tNada = A("nada", 83) - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  city(ctx, t, 0.35, 17);
  floor(ctx, 1400, "#1d1526");
  const cards: [string, "num" | "name" | "gps", string, number][] = [
    ["TU NÚMERO", "num", "numero", 0],
    ["TU NOMBRE", "name", "nombre", 1],
    ["TU GPS", "gps", "gps", 2],
  ];
  cards.forEach(([l, k, w, i]) => {
    const tw = A(w, 84) - 0.15;
    const x = 200 + i * 340;
    const y = 800 + (i === 1 ? -40 : 0);
    dataCard(ctx, x, y, 0.95, l, k, pop(prog(t, tw - 0.5, 0.4)));
    cross(ctx, x - 5, y - 40, 70, prog(t, tw + 0.1, 0.3), RED, 18);
  });
  guide(ctx, t, 540, 1390, 0.44, t < tNada ? "shrug" : "explain", { enter: lt > 0 ? A("permiso") - 0.8 : 0, look: [0, -0.3] });
  ctx.restore();
  dust(ctx, t, 14, 20);
  title(ctx, "¿SIN PERMISO?", W / 2, 400, t, A("permiso") - 0.4, { size: 96, out: tNada });
  title(ctx, "NO SABE QUIÉN ERES", W / 2, 400, t, tNada, { size: 80, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 15. Solo sabe qué antenas cubren la zona; llega hasta sin SIM
const sSim = (ctx: Ctx, t: number, lt: number) => {
  const tSin = A("sin", 90) - 0.2;
  const tSolo = A("solo", 87) - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.015 });
  city(ctx, t, 0.4, 19);
  floor(ctx, 1400, "#1d1526");
  // antenas en fila que se encienden
  const split = easeInOut(prog(t, A("muchos") - 0.3, 0.6));
  for (let i = 0; i < 3; i++) {
    const x = lerp(230 + i * 310, 160 + i * 110, split);
    const s = lerp(0.6, 0.38, split);
    const on = clamp(prog(t, tSolo + 0.4 + i * 0.12, 0.3));
    const [tx, ty] = towerTop(x, 1380, s);
    waves(ctx, tx, ty, t + i * 0.4, { n: 3, maxR: 220, speed: 1, lw: 9, alpha: on });
    tower(ctx, x, 1380, s, t + i);
  }
  // SIM tachada pero el móvil recibe la alerta
  const sp = pop(prog(t, tSin - 0.4, 0.4));
  if (sp > 0) {
    sim(ctx, 610, 820, 0.95 * sp, -0.15);
    cross(ctx, 610, 820, 120, prog(t, tSin + 0.2, 0.3), RED, 22);
    const ok = clamp(prog(t, A("sim", 91) + 0.1, 0.3));
    miniPhone(ctx, 860, 1080, 1.1 * sp, t, ok, { buzz: true });
    if (ok > 0) {
      ctx.fillStyle = "#4cc66a";
      circle(ctx, 950, 950, 50 * ok);
      ctx.fill();
      check(ctx, 950, 952, 60, ok, "#fff", 12);
    }
  }
  ctx.restore();
  dust(ctx, t, 15, 20);
  title(ctx, "SOLO VE ANTENAS", W / 2, 400, t, tSolo, { size: 84, out: tSin - 0.3 });
  title(ctx, "¡HASTA SIN SIM!", W / 2, 400, t, tSin, { size: 92, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 16. ¿Y en modo avión? MITO
const sPlane = (ctx: Ctx, t: number, lt: number) => {
  const tAv = A("avion", 94) - 0.2;
  const tMito = A("mito") - 0.1;
  const tLl = A("llega", 97) - 0.15;
  const tAp = A("apaga") - 0.15;
  const sh = shake(t, tMito, 18, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.015, x: sh.x, y: sh.y });
  room(ctx, "#2c2a46", "#0a0912", [540, 900, "rgba(242,163,58,0.2)"]);
  // antena a la izquierda
  tower(ctx, 190, 1400, 0.8, t);
  const [tx, ty] = towerTop(190, 1400, 0.8);
  waves(ctx, tx, ty, t, { n: 5, maxR: 560, speed: 0.9, lw: 12, arcs: [[-0.9, 0.9]] });
  // móvil grande con modo avión
  const on = clamp(prog(t, tAv, 0.3));
  ctx.save();
  ctx.translate(700, 960);
  phone(ctx, 0, 0, 1.05, (c, w, h) => {
    c.fillStyle = "#1e1b2c";
    c.fillRect(0, 0, w, h);
    text(c, "Ajustes", w * 0.1, h * 0.08, { size: w * 0.09, weight: 900, color: C.cream, align: "left" });
    const rowY = h * 0.22;
    c.fillStyle = "#2c2840";
    rr(c, w * 0.05, rowY - h * 0.05, w * 0.9, h * 0.1, 18);
    c.fill();
    c.fillStyle = "#f2a33a";
    rr(c, w * 0.09, rowY - h * 0.032, h * 0.064, h * 0.064, 10);
    c.fill();
    plane(c, w * 0.09 + h * 0.032, rowY, w * 0.0018, "#fff");
    text(c, "Modo avión", w * 0.3, rowY, { size: w * 0.07, weight: 700, color: C.cream, align: "left" });
    toggle(c, w * 0.8, rowY, w * 0.0011, on, "#4cc66a");
    // barras: se apagan
    for (let i = 0; i < 3; i++) {
      c.fillStyle = "#2c2840";
      rr(c, w * 0.05, h * (0.36 + i * 0.12), w * 0.9, h * 0.1, 18);
      c.fill();
    }
    text(c, on > 0.5 ? "Sin servicio" : "Movistar", w * 0.12, h * 0.41, { size: w * 0.06, weight: 700, color: on > 0.5 ? "#b08a9a" : C.cream, align: "left" });
    bars(c, w * 0.62, h * 0.43, w * 0.0022, on > 0.5 ? 0 : 4);
  });
  ctx.restore();
  // escudo: las ondas rebotan
  const blk = clamp(prog(t, tLl, 0.3));
  if (blk > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(242,163,58,${0.8 * blk})`;
    ctx.lineWidth = 14;
    ctx.setLineDash([30, 20]);
    ctx.lineDashOffset = -t * 60;
    ctx.beginPath();
    ctx.ellipse(700, 960, 300, 410, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    cross(ctx, 420, 900, 60, prog(t, tLl, 0.3), RED, 18);
  }
  const ap = pop(prog(t, tAp, 0.4));
  if (ap > 0) pill(ctx, 540, 1345, "RADIO APAGADA = SIN ALERTA", ap, 38, "rgba(120,60,10,0.92)");
  ctx.restore();
  dust(ctx, t, 16, 15);
  title(ctx, "¿Y EN MODO AVIÓN?", W / 2, 400, t, A("y", 93.5) - 0.05, { size: 84, out: tMito - 0.05 });
  if (t > tMito) stampLabel(ctx, "MITO", W / 2, 440, t, tMito, RED, -0.1, 130);
};

// 17. Ni con wifi: el wifi va a internet, no a la antena
const sWifi = (ctx: Ctx, t: number, lt: number) => {
  const tW = A("wifi") - 0.15;
  const tI = A("internet") - 0.15;
  const tA = A("antena", 105) - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.015 });
  room(ctx, "#283244", "#090b12", [540, 950, "rgba(127,200,230,0.18)"]);
  // móvil en el centro, en modo avión
  miniPhone(ctx, 540, 1060, 1.5, t, 0, { plane: true });
  // router + wifi
  const rp = pop(prog(t, tW - 0.2, 0.4));
  if (rp > 0) {
    ctx.save();
    ctx.translate(230, 900);
    ctx.scale(rp, rp);
    ctx.fillStyle = "#2a2234";
    rr(ctx, -110, -40, 220, 80, 20);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(-70, -40);
    ctx.lineTo(-90, -120);
    ctx.moveTo(70, -40);
    ctx.lineTo(90, -120);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = Math.sin(t * 8 + i) > 0 ? TEAL : "#2f5a5c";
      circle(ctx, -60 + i * 40, 0, 8);
      ctx.fill();
    }
    ctx.restore();
    wifi(ctx, 230, 780, rp * 1.0, TEAL, 0.34 + 0.66 * ((t * 1.5) % 1));
    flow(ctx, 310, 920, 460, 1010, rp, t, TEAL, 8);
  }
  // nube internet
  const ip = pop(prog(t, tI, 0.4));
  if (ip > 0) {
    cloud(ctx, 260, 640, ip);
    text(ctx, "INTERNET", 260, 650, { size: 40, weight: 900, color: C.ink, alpha: clamp(ip) });
    flow(ctx, 230, 740, 260, 700, ip, t, TEAL, 8);
  }
  // antena a la derecha, con la alerta que no puede entrar
  const ap = pop(prog(t, tA - 0.3, 0.4));
  if (ap > 0) {
    tower(ctx, 880, 1400, 0.7 * ap, t, 0.6);
    const [tx, ty] = towerTop(880, 1400, 0.7);
    waves(ctx, tx, ty, t, { n: 3, maxR: 260, speed: 1, lw: 10, color: "230,70,80", arcs: [[Math.PI - 0.8, Math.PI + 0.8]] });
    flow(ctx, tx - 40, ty + 40, 640, 1020, ap, t, RED, 10);
    cross(ctx, 720, 1010, 46, prog(t, tA + 0.2, 0.3), RED, 16);
    warn(ctx, tx, ty - 150, 0.7 * ap);
  }
  ctx.restore();
  dust(ctx, t, 17, 15);
  title(ctx, "NI CON WIFI", W / 2, 400, t, A("ni", 101) - 0.1, { size: 96, out: tI - 0.1 });
  title(ctx, "WIFI = INTERNET", W / 2, 400, t, tI, { size: 86, color: "#e8fffb", glowColor: TEAL_GLOW, out: tA - 0.05 });
  title(ctx, "ALERTA = ANTENA", W / 2, 400, t, tA, { size: 86, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 18. Si a alguien le sonó...
const sSono = (ctx: Ctx, t: number, lt: number) => {
  const tCob = A("cobertura") - 0.2;
  const tQ = A("quito") - 0.2;
  const tRep = A("repitiendo") - 0.4;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  room(ctx, "#2f2a44", "#0b0a12");
  const intro = 1 - clamp(prog(t, tCob - 0.2, 0.3));
  if (intro > 0) {
    ctx.save();
    ctx.globalAlpha = intro;
    waves(ctx, 540, 980, t, { n: 4, maxR: 360, speed: 1.4, lw: 12, color: "230,70,80" });
    miniPhone(ctx, 540, 980, 1.6, t, 1, { buzz: true });
    text(ctx, "?", 760, 800, { size: 160, weight: 900, color: C.warm, glowColor: "rgba(244,178,107,0.8)" });
    ctx.restore();
  }
  // panel izquierdo: cobertura
  const lp = pop(prog(t, tCob, 0.4));
  const panel = (x: number, a: number, col: string) => {
    ctx.save();
    ctx.globalAlpha = clamp(a * 1.5);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    rr(ctx, x - 215, 640, 440, 700, 40);
    ctx.fill();
    ctx.fillStyle = col;
    rr(ctx, x - 225, 630, 440, 700, 40);
    ctx.fill();
    ctx.strokeStyle = "rgba(244,178,107,0.6)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  };
  if (lp > 0) {
    panel(275, lp, "#22263a");
    bars(ctx, 175, 900, 2.2 * lp, Math.min(4, Math.floor((t - tCob) * 6)), TEAL);
    miniPhone(ctx, 270, 1100, 0.95 * lp, t, clamp(prog(t, tCob + 0.6, 0.2)), { buzz: true });
    text(ctx, "TENÍA", 270, 1250, { size: 44, weight: 900, color: C.cream, alpha: clamp(lp) });
    text(ctx, "COBERTURA", 270, 1300, { size: 44, weight: 900, color: TEAL, alpha: clamp(lp) });
  }
  const rp = pop(prog(t, tQ, 0.4));
  if (rp > 0) {
    panel(805, rp, "#2e2238");
    toggle(ctx, 800, 760, 1.1 * rp, 1 - easeInOut(prog(t, tQ + 0.6, 0.4)), "#f2a33a");
    plane(ctx, 800, 870, 0.55 * rp, "#f2a33a");
    // flecha de repetición
    const rr2 = clamp(prog(t, tRep, 0.3));
    if (rr2 > 0) {
      ctx.save();
      ctx.translate(800, 1080);
      ctx.rotate(t * 3);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 16;
      ctx.lineCap = "round";
      ctx.globalAlpha = rr2;
      ctx.beginPath();
      ctx.arc(0, 0, 80, 0.3, Math.PI * 1.7);
      ctx.stroke();
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.moveTo(80 * Math.cos(Math.PI * 1.7) - 26, 80 * Math.sin(Math.PI * 1.7) - 10);
      ctx.lineTo(80 * Math.cos(Math.PI * 1.7) + 30, 80 * Math.sin(Math.PI * 1.7) - 18);
      ctx.lineTo(80 * Math.cos(Math.PI * 1.7) + 6, 80 * Math.sin(Math.PI * 1.7) + 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      warn(ctx, 800, 1080, 0.55 * rr2);
    }
    text(ctx, "QUITÓ EL", 800, 1250, { size: 44, weight: 900, color: C.cream, alpha: clamp(rp) });
    text(ctx, "MODO AVIÓN", 800, 1300, { size: 44, weight: 900, color: "#f2a33a", alpha: clamp(rp) });
  }
  ctx.restore();
  text(ctx, "O", W / 2, 990, { size: 90, weight: 900, color: C.warm, glowColor: "rgba(244,178,107,0.8)", alpha: clamp(prog(t, A("o", 109) - 0.1, 0.2)) });
  dust(ctx, t, 18, 15);
  title(ctx, "¿A TI TE SONÓ?", W / 2, 400, t, lt > 0 ? A("alguien") - 0.3 : 0, { size: 90, out: tRep - 0.05 });
  title(ctx, "LA ALERTA SE REPITE", W / 2, 400, t, tRep, { size: 76, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 19. Pero tiene un límite: depende de las personas
const sLimit = (ctx: Ctx, t: number, lt: number) => {
  const tDep = A("depende") - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.03 });
  room(ctx, "#3a2a36", "#0d0a0e", [540, 1000, "rgba(230,90,90,0.25)"]);
  bigButton(ctx, 540, 1180, 1.3, 0);
  // mano/figura dudando sobre el botón
  const hover = Math.sin(t * 3) * 20;
  figure(ctx, { x: 300, y: 1050, s: 1.1, dir: 1, pose: { ...POSES.inspect(t), armF: [1.9 + hover * 0.004, 0.6] }, face: "worried", outfit: { kind: "shirt", color: "#4a6a8a" }, blink: blinkAt(t, 9) });
  // reloj que avanza
  const cp = pop(prog(t, tDep, 0.4));
  if (cp > 0) {
    ctx.save();
    ctx.translate(820, 760);
    ctx.scale(cp, cp);
    ctx.fillStyle = C.cream;
    circle(ctx, 0, 0, 110);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.lineCap = "round";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(t * 6) * 80, -Math.cos(t * 6) * 80);
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(t * 0.5) * 50, -Math.cos(t * 0.5) * 50);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  dust(ctx, t, 19, 15);
  title(ctx, "UN LÍMITE", W / 2, 400, t, A("limite") - 0.3, { size: 100, out: tDep - 0.05 });
  title(ctx, "ALGUIEN TIENE", W / 2, 400, t, tDep, { size: 86 });
  title(ctx, "QUE PULSARLO", W / 2, 505, t, tDep + 0.3, { size: 86, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 20. DANA de Valencia: 20:11, con el agua dentro
const sDana = (ctx: Ctx, t: number, lt: number) => {
  const tH = A("ocho") - 0.15;
  const tAg = A("agua") - 0.2;
  const sh = shake(t, tH + 0.1, 12, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012, x: sh.x, y: sh.y });
  layer(ctx, 5, (c) => {
    skyDusk(c, 0.82);
    for (let i = 0; i < 6; i++) house(c, -20 + i * 190, 1400, 160, 300 + ((i * 97) % 200), 0.6, i + 3);
  });
  rain(ctx, t, 110, 0.45);
  // agua que sube
  const lvl = lerp(330, 760, easeInOut(prog(t, lt > 0 ? A("dana") - 0.2 : 0, 4.5)));
  water(ctx, lvl, t);
  // móvil con el aviso real (texto del 29/10/2024)
  const pp = pop(prog(t, tH - 0.2, 0.45));
  if (pp > 0) {
    ctx.save();
    ctx.translate(540, 900);
    ctx.scale(0.62 * pp, 0.62 * pp);
    ctx.rotate(0.03);
    phone(ctx, 0, 0, 1.6, (c, w, h) =>
      alertLock(
        c,
        w,
        h,
        t,
        tH,
        "Por las fuertes lluvias y como medida preventiva se debe evitar cualquier tipo de desplazamiento en la provincia de Valencia.",
        "20:11",
        { red: true },
      ),
    );
    ctx.restore();
  }
  ctx.restore();
  pill(ctx, W / 2, 1300, "29 OCT 2024", prog(t, tH + 0.3, 0.3), 40, "rgba(30,38,72,0.92)");
  dust(ctx, t, 20, 10, "200,210,255");
  title(ctx, "DANA DE VALENCIA", W / 2, 400, t, A("dana") - 0.15, { size: 84, out: tH - 0.1 });
  title(ctx, "20:11", W / 2, 420, t, tH, { size: 150, color: "#ffe2e2", glowColor: RED_GLOW, out: tAg - 0.05 });
  title(ctx, "CON EL AGUA DENTRO", W / 2, 400, t, tAg, { size: 78, color: "#dfe6ff", glowColor: "rgba(120,150,255,0.9)" });
};

// 21. Qué hacer
const sAdvice = (ctx: Ctx, t: number, lt: number) => {
  const t1 = A("pongas") - 0.6;
  const t2 = A("actualizado") - 0.4;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  city(ctx, t, 0.2, 23);
  floor(ctx, 1400, "#1d1526");
  const items: [string, string, number][] = [
    ["SIN MODO AVIÓN", "si hay emergencia", t1],
    ["MÓVIL ACTUALIZADO", "Android 11+ · iOS 15.6+", t2],
  ];
  items.forEach(([a, b, t0], i) => {
    const p = pop(prog(t, t0, 0.45));
    if (p <= 0) return;
    const y = 760 + i * 240;
    ctx.save();
    ctx.translate(560, y);
    ctx.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p);
    ctx.globalAlpha = clamp(p * 1.5);
    ctx.fillStyle = "rgba(20,14,26,0.85)";
    rr(ctx, -440, -90, 880, 180, 40);
    ctx.fill();
    ctx.strokeStyle = "rgba(244,178,107,0.7)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#4cc66a";
    circle(ctx, -350, 0, 56);
    ctx.fill();
    ctx.restore();
    check(ctx, 210, y + 2, 64, clamp(prog(t, t0 + 0.2, 0.35)), "#fff", 14);
    text(ctx, a, 300, y - 22, { size: 54, weight: 900, color: C.cream, align: "left", alpha: clamp(p * 1.5), maxWidth: 660 });
    text(ctx, b, 300, y + 40, { size: 36, weight: 700, color: C.warm, align: "left", alpha: clamp(p * 1.5) });
  });
  guide(ctx, t, 540, 1400, 0.42, "point", { enter: lt > 0 ? A("asi", 120) - 0.2 : 0, look: [0, -0.4] });
  ctx.restore();
  dust(ctx, t, 21, 20);
  title(ctx, "SI SE ACERCA", W / 2, 400, t, A("acerca") - 0.2, { size: 86 });
  title(ctx, "UNA EMERGENCIA", W / 2, 505, t, A("emergencia", 122) - 0.2, { size: 74, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 22. ¿A ti te ha sonado?
const sQuestion = (ctx: Ctx, t: number, lt: number) => {
  const tC = A("cuentamelo") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.04 - lt * 0.01 });
  city(ctx, t, 0.3, 25);
  floor(ctx, 1400, "#1d1526");
  rays(ctx, 540, 800, t, 1200, 14, 0.08, "190,255,245");
  const cs: [string, number, number, number][] = [
    ["¡A las 3 de la mañana!", 340, 680, tC - 0.4],
    ["Casi me da algo", 720, 820, tC],
    ["En pleno examen...", 330, 960, tC + 0.4],
    ["¡A mí en el cine!", 740, 1100, tC + 0.8],
  ];
  cs.forEach(([s, x, y, t0], i) => comment(ctx, x, y + Math.sin(t * 2 + i) * 6, s, pop(prog(t, t0, 0.4))));
  guide(ctx, t, 540, 1400, 0.42, "cheer", { enter: lt > 0 ? A("a", 126) - 0.1 : 0, look: [0, -0.3] });
  ctx.restore();
  dust(ctx, t, 22, 20, "190,255,245");
  title(ctx, "¿A TI TE HA", W / 2, 400, t, A("a", 126) - 0.1, { size: 92 });
  title(ctx, "SONADO?", W / 2, 510, t, A("sonado") - 0.1, { size: 110, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 23. Sígueme (la mascota es la foto de perfil)
const sCTA = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("sigueme") - 0.1;
  const tTap = A("entender") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt * 0.01 });
  city(ctx, t, 0.15, 12);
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
      // foto de perfil: la mascota sobre su fondo pastel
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
  ask: A("te", 5) - 0.3,
  name: A("se", 7) - 0.3,
  europe: A("europa") - 0.35,
  nosms: A("lo", 19) - 0.35,
  jam: A("un", 22.3) - 0.2,
  cell: A("esalert", 30) - 0.35,
  history: A("una", 34) - 0.2,
  map: A("entonces") - 0.3,
  broadcast: A("y", 50.5) - 0.2,
  control: A("ademas") - 0.3,
  code: A("cada", 67.5) - 0.3,
  silent: A("suena", 75.5) - 0.2,
  permiso: A("y", 80) - 0.25,
  sim: A("solo", 87) - 0.25,
  plane: A("y", 93.5) - 0.3,
  wifi: A("ni", 101) - 0.35,
  sono: A("si", 107) - 0.3,
  limit: A("pero", 112) - 0.15,
  dana: A("en", 114.5) - 0.2,
  advice: A("asi", 120) - 0.3,
  question: A("a", 126) - 0.3,
  cta: A("sigueme") - 0.3,
};

export const SCENES: Scene[] = [
  { name: "hook", from: 0, draw: sHook },
  { name: "ask", from: CUTS.ask, draw: sAsk },
  { name: "name", from: CUTS.name, draw: sName },
  { name: "europe", from: CUTS.europe, draw: sEurope },
  { name: "nosms", from: CUTS.nosms, draw: sNoSMS },
  { name: "jam", from: CUTS.jam, draw: sJam },
  { name: "cell", from: CUTS.cell, draw: sCell },
  { name: "history", from: CUTS.history, draw: sHistory },
  { name: "map", from: CUTS.map, draw: sMap },
  { name: "broadcast", from: CUTS.broadcast, draw: sBroadcast },
  { name: "control", from: CUTS.control, draw: sControl },
  { name: "code", from: CUTS.code, draw: sCode },
  { name: "silent", from: CUTS.silent, draw: sSilent },
  { name: "permiso", from: CUTS.permiso, draw: sPermiso },
  { name: "sim", from: CUTS.sim, draw: sSim },
  { name: "plane", from: CUTS.plane, draw: sPlane },
  { name: "wifi", from: CUTS.wifi, draw: sWifi },
  { name: "sono", from: CUTS.sono, draw: sSono },
  { name: "limit", from: CUTS.limit, draw: sLimit },
  { name: "dana", from: CUTS.dana, draw: sDana },
  { name: "advice", from: CUTS.advice, draw: sAdvice },
  { name: "question", from: CUTS.question, draw: sQuestion },
  { name: "cta", from: CUTS.cta, draw: sCTA },
];

// ---------- Miniatura (portada del Reel) ----------
// Lo importante va dentro del recorte 4:5 del perfil (y ≈ 285–1635)
export const drawThumb = (ctx: Ctx, t = 0.6) => {
  room(ctx, "#4a2236", "#0b070c", [540, 900, "rgba(230,70,80,0.35)"]);
  rays(ctx, 520, 1000, t, 1500, 18, 0.12, "255,140,130");
  const [px, py] = [470, 1060];
  waves(ctx, px, py, t, { n: 5, maxR: 640, speed: 1, lw: 18, color: "230,70,80" });
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.08);
  phone(ctx, 0, 0, 1.3, (c, w, h) => {
    c.fillStyle = ALERT_BG;
    c.fillRect(0, 0, w, h);
    glow(c, w / 2, h * 0.4, w, "rgba(255,200,200,0.6)");
    warn(c, w / 2, h * 0.32, 1.7, C.cream, ALERT_BG);
    text(c, "ALERTA", w / 2, h * 0.55, { size: w * 0.17, weight: 900, color: C.cream });
    text(c, "EXTREMA", w / 2, h * 0.64, { size: w * 0.12, weight: 900, color: C.cream });
    c.fillStyle = "rgba(255,255,255,0.9)";
    rr(c, w * 0.15, h * 0.8, w * 0.7, h * 0.08, h * 0.04);
    c.fill();
    text(c, "Aceptar", w / 2, h * 0.84, { size: w * 0.08, weight: 800, color: ALERT_BG });
  });
  ctx.restore();
  // "¡PIIII!"
  ctx.save();
  ctx.translate(250, 700);
  ctx.rotate(-0.18);
  text(ctx, "¡PIIII!", 0, 0, { size: 120, weight: 900, color: "#ffe0e0", glowColor: RED_GLOW, glowBlur: 30, stroke: C.ink, strokeWidth: 16 });
  ctx.restore();
  // modo avión: ¿mito?
  ctx.save();
  ctx.translate(850, 760);
  ctx.rotate(0.1);
  ctx.fillStyle = "#f2a33a";
  circle(ctx, 0, 0, 110);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.stroke();
  plane(ctx, 0, 0, 1.05, C.ink);
  ctx.restore();
  stampLabel(ctx, "¿MITO?", 850, 940, 10, 0, "#ffd9d9", 0.1, 70);
  mascot(ctx, { x: 820, y: 1560, s: 0.48, t, talk: 0.5, blink: false, look: [-0.6, -0.3], dir: -1, ...GEST.point(t) });
  vignetteLite(ctx);
  // titulares
  const big = (s: string, y: number, size: number, color: string, g: string) =>
    text(ctx, s, W / 2, y, { size, weight: 900, color, glowColor: g, glowBlur: 36, spacing: 0.04, stroke: C.ink, strokeWidth: size * 0.14, maxWidth: 1000 });
  big("¿POR QUÉ PITA", 400, 104, C.cream, "rgba(244,178,107,0.9)");
  big("TU MÓVIL?", 520, 130, "#ffe2e2", RED_GLOW);
  pill(ctx, W / 2, 1720, "ES-ALERT · CÓMO FUNCIONA", 1, 46, "rgba(150,25,35,0.95)");
  text(ctx, "noticiasde.ia", W / 2, 1810, { size: 40, weight: 800, color: "rgba(255,241,214,0.85)", spacing: 0.06 });
};
const vignetteLite = (ctx: Ctx) => {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(5,2,8,0.6)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
};
