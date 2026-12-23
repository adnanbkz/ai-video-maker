// Kit horizontal (1920x1080) para el vídeo de YouTube "Extreme Programming + agentes".
// Estilo stickman: figuras de palo negras (kit/chars) en una oficina plana con profundidad y luz de día.
// Paleta clara y limpia: nada de degradados morados, glow neón ni naranja sobre negro (reglas 2026-12-07).
import { Ctx, circle, clamp, easeInOut, easeOut, lerp, prog, rng, rr } from "../../kit/core";
import { figure, Figure, POSES, blinkAt } from "../../kit/chars";

export const W = 1920;
export const H = 1080;
export const FONT = "Montserrat";

export const P = {
  ink: "#16131c",
  wall: "#ece5d6",
  wallDark: "#ddd3bf",
  floor: "#c7b08f",
  floorDark: "#b39a77",
  wood: "#9c6b43",
  woodDark: "#7a5232",
  teal: "#2f8f88",
  tealLight: "#7fd0c4",
  sky: "#a9d4ef",
  skyLow: "#d9ecf3",
  city: "#8fb1c7",
  paper: "#fbf8f0",
  red: "#d9483f",
  redSoft: "#f3c7bf",
  green: "#3aa565",
  greenSoft: "#c6ead2",
  blue: "#3e6fb3",
  yellow: "#f1c34b",
  grey: "#8d8a94",
  screen: "#1f2a33",
  white: "#ffffff",
};

export { clamp, lerp, prog, easeOut, easeInOut, rr, circle, rng };

export const ease = (t: number) => easeInOut(clamp(t));
// aparición suave (sin rebote): 0..1
export const appear = (lt: number, t0: number, d = 0.45) => easeOut(clamp((lt - t0) / d));

// ---------- texto ----------
export const font = (ctx: Ctx, size: number, weight = 800) => {
  ctx.font = `${weight} ${size}px ${FONT}`;
};
export const txt = (
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  size: number,
  o: { color?: string; weight?: number; align?: CanvasTextAlign; alpha?: number; stroke?: string; sw?: number; max?: number } = {},
) => {
  ctx.save();
  let sz = size;
  font(ctx, sz, o.weight ?? 800);
  if (o.max) {
    const w = ctx.measureText(s).width;
    if (w > o.max) {
      sz = (sz * o.max) / w;
      font(ctx, sz, o.weight ?? 800);
    }
  }
  ctx.textAlign = o.align ?? "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha *= o.alpha ?? 1;
  if (o.stroke) {
    ctx.lineJoin = "round";
    ctx.lineWidth = o.sw ?? sz * 0.16;
    ctx.strokeStyle = o.stroke;
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = o.color ?? P.ink;
  ctx.fillText(s, x, y);
  ctx.restore();
};
export const measure = (ctx: Ctx, s: string, size: number, weight = 800) => {
  ctx.save();
  font(ctx, size, weight);
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
};

// ---------- cámara ----------
// Empuje lento continuo (la cámara respira); zoom fuerte solo cuando se enseña un dato.
export const cam = (ctx: Ctx, lt: number, dur: number, o: { z0?: number; z1?: number; cx?: number; cy?: number; dx?: number; dy?: number } = {}) => {
  const k = ease(lt / Math.max(dur, 1));
  const z = lerp(o.z0 ?? 1.0, o.z1 ?? 1.05, k);
  const cx = o.cx ?? W / 2;
  const cy = o.cy ?? H / 2;
  ctx.translate(W / 2 + (o.dx ?? 0) * k, H / 2 + (o.dy ?? 0) * k);
  ctx.scale(z, z);
  ctx.translate(-cx, -cy);
};

// ---------- set: oficina ----------
const skyline = (ctx: Ctx, x: number, y: number, w: number, h: number, seed = 3) => {
  const r = rng(seed);
  let bx = x;
  while (bx < x + w) {
    const bw = 30 + r() * 60;
    const bh = h * (0.25 + r() * 0.6);
    ctx.fillStyle = r() > 0.5 ? P.city : "#9dbdd1";
    ctx.fillRect(bx, y + h - bh, bw, bh);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let wy = y + h - bh + 10; wy < y + h - 8; wy += 16) for (let wx = bx + 6; wx < bx + bw - 8; wx += 14) ctx.fillRect(wx, wy, 6, 8);
    bx += bw + 4;
  }
};

export const windowView = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, night = 0) => {
  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, night ? "#1d2b45" : P.sky);
  g.addColorStop(1, night ? "#33476b" : P.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // nubes lentas
  if (!night) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 3; i++) {
      const cx = x + (((i * 330 + t * 12) % (w + 300)) - 150);
      const cy = y + 40 + i * 36;
      circle(ctx, cx, cy, 22);
      ctx.fill();
      circle(ctx, cx + 26, cy - 8, 28);
      ctx.fill();
      circle(ctx, cx + 56, cy, 20);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#f5efd9";
    circle(ctx, x + w * 0.78, y + h * 0.25, 22);
    ctx.fill();
  }
  skyline(ctx, x, y + h * 0.35, w, h * 0.65);
  if (night) {
    ctx.fillStyle = "rgba(20,30,55,0.45)";
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  // marco
  ctx.strokeStyle = P.white;
  ctx.lineWidth = 12;
  rr(ctx, x, y, w, h, 6);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
};

export const plant = (ctx: Ctx, x: number, y: number, s = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#3e7f5b";
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.rotate(-0.9 + i * 0.3);
    ctx.beginPath();
    ctx.ellipse(0, -60, 16, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#c86a4a";
  ctx.beginPath();
  ctx.moveTo(-36, -10);
  ctx.lineTo(36, -10);
  ctx.lineTo(26, 60);
  ctx.lineTo(-26, 60);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

export const shelf = (ctx: Ctx, x: number, y: number, w: number, seed = 5) => {
  const r = rng(seed);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x, y, w, 12);
  let bx = x + 10;
  while (bx < x + w - 30) {
    const bw = 16 + r() * 18;
    const bh = 50 + r() * 40;
    ctx.fillStyle = [P.teal, P.red, P.blue, P.yellow, "#6c8f6e"][Math.floor(r() * 5)];
    ctx.fillRect(bx, y - bh, bw, bh);
    bx += bw + 3;
  }
};

/** Oficina de fondo: pared, ventana, estantería, suelo. floorY = línea del suelo. */
export const office = (ctx: Ctx, t: number, o: { night?: number; floorY?: number; windowX?: number } = {}) => {
  const fy = o.floorY ?? 760;
  ctx.fillStyle = o.night ? "#c9c1b2" : P.wall;
  ctx.fillRect(-400, -400, W + 800, fy + 400);
  // zócalo
  ctx.fillStyle = P.wallDark;
  ctx.fillRect(-400, fy - 40, W + 800, 40);
  // ventana grande
  windowView(ctx, o.windowX ?? 1180, 110, 560, 380, t, o.night);
  shelf(ctx, 160, 330, 420);
  shelf(ctx, 160, 470, 360, 9);
  // suelo con tablas
  ctx.fillStyle = P.floor;
  ctx.fillRect(-400, fy, W + 800, H - fy + 400);
  ctx.strokeStyle = P.floorDark;
  ctx.lineWidth = 3;
  for (let i = -10; i < 30; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 120, fy);
    ctx.lineTo(i * 160 - 400, H + 200);
    ctx.stroke();
  }
  if (o.night) {
    ctx.fillStyle = "rgba(25,30,60,0.28)";
    ctx.fillRect(-400, -400, W + 800, H + 800);
  }
};

// ---------- mobiliario ----------
export const desk = (ctx: Ctx, x: number, y: number, w: number) => {
  // y = superficie de la mesa
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + 20, y + 18, 16, 760 - y + 60);
  ctx.fillRect(x + w - 36, y + 18, 16, 760 - y + 60);
  ctx.fillStyle = P.wood;
  rr(ctx, x, y, w, 24, 4);
  ctx.fill();
};

export const chair = (ctx: Ctx, x: number, y: number, s = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#3b3f4a";
  rr(ctx, -50, -10, 100, 22, 8);
  ctx.fill();
  rr(ctx, -56, -150, 22, 150, 8);
  ctx.fill();
  ctx.fillRect(-4, 10, 8, 70);
  ctx.fillRect(-40, 78, 80, 8);
  ctx.restore();
};

/** Monitor sobre la mesa; screen() dibuja dentro (coordenadas locales 0..w,0..h). */
export const monitor = (ctx: Ctx, x: number, y: number, w: number, h: number, screen?: (c: Ctx, w: number, h: number) => void) => {
  ctx.fillStyle = "#2d2a33";
  ctx.fillRect(x + w / 2 - 10, y + h, 20, 40);
  rr(ctx, x + w / 2 - 60, y + h + 36, 120, 12, 6);
  ctx.fill();
  rr(ctx, x - 12, y - 12, w + 24, h + 24, 12);
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 4);
  ctx.clip();
  ctx.fillStyle = P.screen;
  ctx.fillRect(x, y, w, h);
  if (screen) {
    ctx.translate(x, y);
    screen(ctx, w, h);
  }
  ctx.restore();
};

export const codeLines = (ctx: Ctx, w: number, h: number, t: number, seed = 1, n = 12, typed = 1) => {
  const r = rng(seed);
  const lh = h / (n + 2);
  const shown = Math.floor(n * typed);
  for (let i = 0; i < shown; i++) {
    let x = 18 + (r() > 0.6 ? 28 : 0);
    const segs = 1 + Math.floor(r() * 3);
    for (let s = 0; s < segs; s++) {
      const sw = 30 + r() * (w * 0.25);
      ctx.fillStyle = ["#7fd0c4", "#f1c34b", "#e9e3d6", "#9fb8ff"][Math.floor(r() * 4)];
      ctx.globalAlpha = 0.85;
      rr(ctx, x, lh * (i + 1), sw, lh * 0.45, 3);
      ctx.fill();
      x += sw + 10;
    }
  }
  ctx.globalAlpha = 1;
  if (shown < n && Math.floor(t * 3) % 2 === 0) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(18, lh * (shown + 1), 10, lh * 0.5);
  }
};

// ---------- personajes ----------
export type Pers = Omit<Figure, "rim"> & { t: number; seed?: number };
/** Persona (stickman) con luz de ventana en el borde. */
export const person = (ctx: Ctx, f: Pers) =>
  figure(ctx, { ...f, rim: "#fff3dc", blink: f.blink ?? blinkAt(f.t, f.seed ?? 0), face: f.face ?? "neutral" });
/** El agente: stickman robot con visor turquesa. */
export const agent = (ctx: Ctx, f: Pers) => figure(ctx, { ...f, robot: true, rim: "#d8fff8", blink: blinkAt(f.t, (f.seed ?? 0) + 3), visor: f.visor ?? 0.8 });
export { POSES };

/** Persona sentada tecleando delante de un monitor. */
export const typist = (ctx: Ctx, x: number, t: number, o: { robot?: boolean; dir?: 1 | -1; s?: number; face?: Figure["face"]; seed?: number; pose?: Figure["pose"] } = {}) => {
  const s = o.s ?? 0.62;
  chair(ctx, x - 40 * (o.dir ?? 1) * s, 690, s);
  const f = { x, y: 680, s, dir: o.dir ?? 1, t, seed: o.seed, face: o.face, pose: o.pose ?? POSES.type(t) } as Pers;
  return o.robot ? agent(ctx, f) : person(ctx, f);
};

// ---------- piezas gráficas ----------
export type TestRow = { name: string; state: "pass" | "fail" | "pending"; alpha?: number; dx?: number };
/** Lista de tests estilo terminal. */
export const testList = (ctx: Ctx, x: number, y: number, w: number, rows: TestRow[], size = 30) => {
  rows.forEach((r, i) => {
    const a = r.alpha ?? 1;
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    const yy = y + i * size * 1.6;
    const xx = x + (r.dx ?? 0);
    const col = r.state === "pass" ? P.green : r.state === "fail" ? P.red : P.grey;
    circle(ctx, xx + size * 0.5, yy, size * 0.36);
    ctx.fillStyle = col;
    ctx.fill();
    txt(ctx, r.state === "pass" ? "✓" : r.state === "fail" ? "✕" : "·", xx + size * 0.5, yy + 1, size * 0.5, { color: "#fff", weight: 900 });
    txt(ctx, r.name, xx + size * 1.25, yy, size * 0.78, { color: "#e9e3d6", align: "left", weight: 600, max: w - size * 1.6 });
    ctx.restore();
  });
};

/** Etiqueta de build (verde/roja). */
export const buildBadge = (ctx: Ctx, x: number, y: number, green: number, s = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const col = green > 0.5 ? P.green : P.red;
  ctx.fillStyle = col;
  rr(ctx, -150, -42, 300, 84, 14);
  ctx.fill();
  txt(ctx, green > 0.5 ? "build OK" : "build rota", 0, 2, 40, { color: "#fff", weight: 900 });
  ctx.restore();
};

/** Recuadro del dato (la única caja con borde permitida). */
export const dato = (ctx: Ctx, x: number, y: number, big: string, small: string, a: number, col = P.red) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  const s = 0.94 + 0.06 * a;
  ctx.scale(s, s);
  ctx.fillStyle = P.paper;
  rr(ctx, -250, -120, 500, 240, 18);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 6;
  ctx.stroke();
  txt(ctx, big, 0, -26, 110, { color: col, weight: 900 });
  txt(ctx, small, 0, 70, 34, { color: P.ink, weight: 700, max: 450 });
  ctx.restore();
};

/** Hoja de papel. */
export const sheet = (ctx: Ctx, x: number, y: number, w: number, h: number, rot = 0, lines = 6, col = P.paper) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = "#cfc8b8";
  for (let i = 0; i < lines; i++) ctx.fillRect(-w / 2 + w * 0.12, -h / 2 + h * (0.18 + i * 0.12), w * (0.76 - (i % 3) * 0.12), h * 0.04);
  ctx.restore();
};

/** Libro de pie (portada). */
export const book = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, sub: string, col = P.teal, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "#e9e2d0";
  ctx.fillRect(-w / 2 + 8, -h / 2 + 8, w, h);
  ctx.fillStyle = col;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(-w / 2, -h / 2, w * 0.08, h);
  txt(ctx, title, 6, -h * 0.12, w * 0.36, { color: P.paper, weight: 900 });
  txt(ctx, sub, 6, h * 0.22, w * 0.11, { color: P.paper, weight: 700, max: w * 0.8 });
  ctx.restore();
};

/** Pósit. */
export const postit = (ctx: Ctx, x: number, y: number, s: number, col: string, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(-s / 2, s / 2 - s * 0.12, s, s * 0.12);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(-s * 0.3, -s * 0.15, s * 0.6, s * 0.06);
  ctx.fillRect(-s * 0.3, s * 0.02, s * 0.45, s * 0.06);
  ctx.restore();
};

/** Pizarra blanca de pared. */
export const whiteboard = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = "#cfd3d8";
  rr(ctx, x - 14, y - 14, w + 28, h + 28, 8);
  ctx.fill();
  ctx.fillStyle = "#fbfcfd";
  ctx.fillRect(x, y, w, h);
};

/** Bocadillo de diálogo. */
export const bubble = (ctx: Ctx, x: number, y: number, w: number, h: number, a: number, tailX = 0, tailDir = 1) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = P.paper;
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 5;
  rr(ctx, x - w / 2, y - h / 2, w, h, 26);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + tailX - 20, y + h / 2 - 3);
  ctx.lineTo(x + tailX + 30 * tailDir, y + h / 2 + 50);
  ctx.lineTo(x + tailX + 20, y + h / 2 - 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = P.paper;
  ctx.fillRect(x + tailX - 17, y + h / 2 - 8, 34, 8);
  ctx.restore();
};

/** Teclado. */
export const keyboard = (ctx: Ctx, x: number, y: number, w: number) => {
  ctx.fillStyle = "#3a3640";
  rr(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = "#5d5866";
  for (let i = 0; i < Math.floor(w / 22); i++) ctx.fillRect(x + 6 + i * 22, y + 6, 16, 14);
};

/** Fondo liso con trama sutil (para planos de concepto). */
export const plainBg = (ctx: Ctx, col: string, dot = "rgba(0,0,0,0.05)") => {
  ctx.fillStyle = col;
  ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.fillStyle = dot;
  for (let y = -200; y < H + 200; y += 48) for (let x = -200; x < W + 200; x += 48) {
    circle(ctx, x, y, 2.5);
    ctx.fill();
  }
};
