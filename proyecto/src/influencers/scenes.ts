import {
  C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, glow, layer, lerp, measure, pop, prog, rays, rng, rr, shake, text, title, vGrad,
} from "../kit/core";
import { POSES, Pose, blinkAt, figure, Face } from "../kit/chars";
import { building, check, ground, magnifier, phone, pill, skyDusk, tv } from "../kit/props";
import { GEST, mascot } from "../kit/mascota";
import { Timing } from "../kit/timing";
import timing from "../influencers.timing.json";
import env from "../influencers.env.json";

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
const PINK = "#f08fa0";
const PINK_GLOW = "rgba(240,143,160,0.9)";
const GREEN = "#7fe6a0";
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
  o: { dir?: 1 | -1; look?: [number, number]; enter?: number; alpha?: number } = {},
) => {
  const g = typeof gest === "string" ? GEST[gest](t) : gest;
  const e = o.enter !== undefined ? pop(prog(t, o.enter, 0.45)) : 1;
  if (e <= 0) return;
  return mascot(ctx, { x, y: y + (1 - e) * 60, s: s * (0.7 + 0.3 * e), t, talk: talkAt(t), blink: blinkAt(t, 4), look: o.look, dir: o.dir, alpha: (o.alpha ?? 1) * clamp(e * 1.5), ...g });
};

// ---------- capturas de referencia de Adnan (public/refs/, se cargan en InfluencersReel) ----------
export const IMG: Record<string, HTMLImageElement> = {};
export const REFS = ["ugc1", "ugc2", "exposing", "aitana_video", "aitana_perfil"];
// Dibuja la captura cubriendo w×h (recorte centrado; fy = foco vertical 0..1)
const photo = (c: Ctx, key: string, w: number, h: number, o: { fy?: number; alpha?: number } = {}) => {
  const im = IMG[key];
  if (!im) return;
  const k = Math.max(w / im.width, h / im.height);
  const dw = im.width * k;
  const dh = im.height * k;
  c.save();
  c.globalAlpha = o.alpha ?? 1;
  c.drawImage(im, (w - dw) / 2, (h - dh) * (o.fy ?? 0.5), dw, dh);
  c.restore();
};
const shot = (key: string, fy?: number) => (c: Ctx, w: number, h: number) => photo(c, key, w, h, { fy });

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

// ---------- personajes propios ----------
// Posición de la cabeza de figure() (misma geometría que chars.ts)
const headOf = (x: number, y: number, s: number, dir: number, p: Pose) => {
  const lean = p.lean ?? 0;
  const tilt = p.headTilt ?? 0;
  const sx = 150 * Math.sin(lean);
  const sy = -150 * Math.cos(lean);
  return [x + (sx + 52.2 * Math.sin(lean + tilt)) * s * dir, y + (sy - 52.2 * Math.cos(lean + tilt)) * s] as [number, number];
};

type Creator = {
  x: number;
  y: number;
  s?: number;
  dir?: 1 | -1;
  pose?: Pose;
  face?: Face;
  hair?: string; // color del pelo largo (null = sin pelo largo)
  short?: boolean;
  band?: string; // diadema
  top?: string; // ropa
  bottle?: number; // 0..1 enseña el bote de crema
  t: number;
  seed?: number;
  alpha?: number;
};
// Creadora/or UGC: figura de palo con pelo, diadema y ropa plana de color
const creator = (ctx: Ctx, c: Creator) => {
  const s = c.s ?? 1;
  const dir = c.dir ?? 1;
  const pose = { ...POSES.stand, ...(c.pose ?? {}) };
  const [hx, hy] = headOf(c.x, c.y, s, dir, pose);
  ctx.save();
  ctx.globalAlpha = c.alpha ?? 1;
  if (c.hair && !c.short) {
    // melena detrás de la cabeza
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.arc(hx, hy, 76 * s, Math.PI, Math.PI * 2);
    ctx.lineTo(hx + 84 * s, hy + 150 * s);
    ctx.quadraticCurveTo(hx, hy + 175 * s, hx - 84 * s, hy + 150 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,217,160,0.35)";
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.arc(hx - 4 * s, hy - 4 * s, 70 * s, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();
  }
  // cuerpo con ropa (albornoz / camiseta) como forma plana
  {
    const lean = pose.lean ?? 0;
    const shx = c.x + 150 * Math.sin(lean) * s * dir;
    const shy = c.y - 150 * Math.cos(lean) * s;
    ctx.fillStyle = c.top ?? "#b59ae0";
    ctx.beginPath();
    ctx.moveTo(shx - 62 * s, shy + 4 * s);
    ctx.quadraticCurveTo(shx, shy - 14 * s, shx + 62 * s, shy + 4 * s);
    ctx.lineTo(c.x + 52 * s, c.y + 30 * s);
    ctx.lineTo(c.x - 52 * s, c.y + 30 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,217,160,0.45)";
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(shx - 60 * s, shy + 8 * s);
    ctx.lineTo(c.x - 50 * s, c.y + 26 * s);
    ctx.stroke();
  }
  ctx.restore();
  const out = figure(ctx, { x: c.x, y: c.y, s, dir, pose, face: c.face ?? "happy", outfit: { kind: "shirt", color: c.top ?? "#b59ae0" }, blink: blinkAt(c.t, c.seed ?? 1), alpha: c.alpha });
  ctx.save();
  ctx.globalAlpha = c.alpha ?? 1;
  if (c.hair && c.short) {
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.arc(hx, hy - 4 * s, 62 * s, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
  }
  if (c.band) {
    ctx.strokeStyle = c.band;
    ctx.lineWidth = 20 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(hx, hy + 4 * s, 58 * s, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  if ((c.bottle ?? 0) > 0) {
    const [bx, by] = out.handF;
    ctx.translate(bx, by - 30 * s);
    ctx.scale(s * (c.bottle ?? 1), s * (c.bottle ?? 1));
    ctx.fillStyle = "#fbf6ee";
    rr(ctx, -24, -60, 48, 100, 12);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#e3b64f";
    rr(ctx, -20, -84, 40, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fbf6ee";
    ctx.fillRect(-5, -104, 10, 22);
    ctx.fillRect(-5, -104, 26, 8);
    ctx.fillStyle = "#e3b64f";
    circle(ctx, 0, -6, 9);
    ctx.fill();
  }
  ctx.restore();
  return { ...out, head: [hx, hy] as [number, number] };
};

// Fondo de baño con luz de ventana (dentro del móvil)
const bathroom = (c: Ctx, w: number, h: number, t: number, a = 1) => {
  c.save();
  c.globalAlpha = a;
  c.fillStyle = vGrad(c, 0, h, [
    [0, "#e9e2ef"],
    [1, "#c9bed6"],
  ]);
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(120,100,140,0.18)";
  c.lineWidth = 2;
  for (let y = 0; y < h; y += 46) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  for (let x = 0; x < w; x += 46) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    c.stroke();
  }
  // ventana
  c.fillStyle = "rgba(255,250,235,0.9)";
  rr(c, w * 0.62, h * 0.08, w * 0.3, h * 0.26, 10);
  c.fill();
  glow(c, w * 0.77, h * 0.2, w * 0.7, "rgba(255,240,210,0.6)", 0.8 + 0.1 * Math.sin(t));
  c.restore();
};
const kitchen = (c: Ctx, w: number, h: number) => {
  c.fillStyle = vGrad(c, 0, h, [
    [0, "#f3dcc0"],
    [1, "#d9b48e"],
  ]);
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#8c5a3c";
  c.fillRect(0, h * 0.72, w, h * 0.06);
  c.fillStyle = "#b07a55";
  c.fillRect(0, h * 0.78, w, h);
  c.fillStyle = "rgba(255,255,255,0.6)";
  rr(c, w * 0.1, h * 0.12, w * 0.32, h * 0.2, 8);
  c.fill();
};
const car = (c: Ctx, w: number, h: number) => {
  c.fillStyle = vGrad(c, 0, h, [
    [0, "#9fc4e8"],
    [1, "#5f7fa8"],
  ]);
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#2c2433";
  c.beginPath();
  c.moveTo(0, h * 0.05);
  c.quadraticCurveTo(w * 0.5, -h * 0.05, w, h * 0.05);
  c.lineTo(w, h * 0.18);
  c.quadraticCurveTo(w * 0.5, h * 0.1, 0, h * 0.18);
  c.fill();
  c.fillStyle = "#3d3346";
  c.fillRect(0, h * 0.7, w, h);
  c.fillStyle = "#5a4a5c";
  rr(c, w * 0.6, h * 0.35, w * 0.5, h * 0.55, 30);
  c.fill();
};
const sofa = (c: Ctx, w: number, h: number) => {
  c.fillStyle = vGrad(c, 0, h, [
    [0, "#d8c8e8"],
    [1, "#a891c4"],
  ]);
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#6b4f86";
  rr(c, -20, h * 0.5, w + 40, h * 0.3, 30);
  c.fill();
  c.fillStyle = "#56406e";
  c.fillRect(0, h * 0.78, w, h);
};

const heart = (c: Ctx, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
  c.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  c.fill();
};

// Móvil con un Reel tipo UGC dentro (interfaz genérica)
const reel = (
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  t: number,
  scene: (c: Ctx, w: number, h: number) => void,
  o: { user?: string; likes?: string; tag?: number; glowColor?: string } = {},
) => {
  if (o.glowColor) glow(ctx, x, y, 420 * s, o.glowColor, 0.8);
  phone(ctx, x, y, s, (c, w, h) => {
    scene(c, w, h);
    // degradado inferior para la interfaz
    c.fillStyle = vGrad(c, h * 0.6, h, [
      [0, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,0.55)"],
    ]);
    c.fillRect(0, h * 0.6, w, h * 0.4);
    const k = w / 272;
    heart(c, w - 30 * k, h * 0.6, 14 * k, "#fff");
    text(c, o.likes ?? "24,1K", w - 30 * k, h * 0.6 + 28 * k, { size: 13 * k, color: "#fff", weight: 800 });
    c.fillStyle = "#fff";
    circle(c, w - 30 * k, h * 0.7, 12 * k);
    c.fill();
    text(c, "1.203", w - 30 * k, h * 0.7 + 26 * k, { size: 13 * k, color: "#fff", weight: 800 });
    circle(c, 26 * k, h - 52 * k, 12 * k);
    c.fillStyle = "#e9a0b4";
    c.fill();
    text(c, o.user ?? "@lauraskincare", 46 * k, h - 52 * k, { size: 15 * k, align: "left", color: "#fff", weight: 800 });
    c.fillStyle = "rgba(255,255,255,0.7)";
    rr(c, 18 * k, h - 30 * k, w * 0.55, 8 * k, 4 * k);
    c.fill();
    if ((o.tag ?? 0) > 0) {
      // la etiqueta "IA" diminuta
      c.save();
      c.globalAlpha = o.tag ?? 1;
      c.fillStyle = "rgba(0,0,0,0.35)";
      rr(c, 18 * k, h - 76 * k - 22 * k, 48 * k, 18 * k, 5 * k);
      c.fill();
      text(c, "Info IA", 42 * k, h - 89 * k, { size: 9 * k, color: "rgba(255,255,255,0.8)", weight: 700 });
      c.restore();
    }
  });
};

// Rodajas desplazadas sobre lo ya dibujado (efecto glitch)
const glitch = (ctx: Ctx, t: number, amount: number, y0 = 0, y1 = H) => {
  if (amount <= 0.01) return;
  const r = rng(Math.floor(t * 24) + 7);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 10; i++) {
    const y = y0 + r() * (y1 - y0);
    const h = 8 + r() * 60 * amount;
    const dx = (r() - 0.5) * 120 * amount;
    ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
  }
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) {
    const y = y0 + r() * (y1 - y0);
    ctx.fillStyle = i % 2 ? `rgba(255,40,80,${0.18 * amount})` : `rgba(40,255,230,${0.18 * amount})`;
    ctx.fillRect(0, y, W, 6 + r() * 30 * amount);
  }
  ctx.restore();
};

// Disolución en píxeles: cuadros que tapan la zona y salen volando
const dissolve = (ctx: Ctx, x: number, y: number, w: number, h: number, p: number, bg: string, seed = 1, cell = 26) => {
  if (p <= 0) return;
  const r = rng(seed);
  ctx.save();
  for (let j = 0; j < h; j += cell)
    for (let i = 0; i < w; i += cell) {
      const th = r() * 0.8 + (j / h) * 0.2;
      if (p < th) continue;
      const q = clamp((p - th) / 0.25);
      ctx.fillStyle = bg;
      ctx.fillRect(x + i, y + j, cell + 1, cell + 1);
      if (q < 1) {
        ctx.fillStyle = `rgba(127,230,218,${(1 - q) * 0.9})`;
        ctx.fillRect(x + i + (r() - 0.5) * 40 * q, y + j - q * 120, cell * (1 - q * 0.5), cell * (1 - q * 0.5));
      }
    }
  ctx.restore();
};

const xMark = (ctx: Ctx, x: number, y: number, s: number, p: number, color = "#ff5a66") => {
  if (p <= 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 16 * s;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  const a = clamp(p * 2);
  const b = clamp(p * 2 - 1);
  ctx.beginPath();
  ctx.moveTo(x - 50 * s, y - 50 * s);
  ctx.lineTo(x - 50 * s + 100 * s * a, y - 50 * s + 100 * s * a);
  if (b > 0) {
    ctx.moveTo(x + 50 * s, y - 50 * s);
    ctx.lineTo(x + 50 * s - 100 * s * b, y - 50 * s + 100 * s * b);
  }
  ctx.stroke();
  ctx.restore();
};

const stamp = (ctx: Ctx, x: number, y: number, label: string, t: number, t0: number, color = "#ff5a66", rot = -0.12, size = 64) => {
  const p = prog(t, t0, 0.25);
  if (p <= 0) return;
  const k = 1 + 0.8 * (1 - easeOut(p));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.globalAlpha = clamp(p * 2);
  const w = measure(ctx, label, size, 900, 0.06) + size * 1.1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  rr(ctx, -w / 2, -size * 0.85, w, size * 1.7, 18);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  text(ctx, label, 0, 4, { size, weight: 900, color, spacing: 0.06, alpha: clamp(p * 2) });
  ctx.restore();
};

const waveform = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, perfect = 0, color = C.cream) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  const n = 15;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const natural = 0.3 + 0.7 * Math.abs(Math.sin(t * 7 + i * 1.9) * Math.cos(t * 3.1 + i * 0.7));
    const smooth = 0.25 + 0.75 * Math.pow(Math.sin(u * Math.PI), 2);
    const a = lerp(natural, smooth, perfect) * h * 0.5;
    const xx = x - w / 2 + u * w;
    ctx.beginPath();
    ctx.moveTo(xx, y - a);
    ctx.lineTo(xx, y + a);
    ctx.stroke();
  }
  ctx.restore();
};

const bubble = (ctx: Ctx, x: number, y: number, s: string, p: number, size = 40, bg = "#fff4e2", fg = C.ink, tail: 1 | -1 = -1) => {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p, p);
  const w = measure(ctx, s, size, 900) + size * 1.2;
  const h = size * 1.9;
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  rr(ctx, -w / 2 + 8, -h / 2 + 10, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = bg;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tail * w * 0.2, h / 2 - 4);
  ctx.lineTo(tail * w * 0.3, h / 2 + 34);
  ctx.lineTo(tail * w * 0.05, h / 2 - 4);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p, p);
  text(ctx, s, 0, 3, { size, weight: 900, color: fg });
  ctx.restore();
};

const coin = (ctx: Ctx, x: number, y: number, r: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.abs(Math.cos(rot)) * 0.8 + 0.2, 1);
  ctx.fillStyle = "#f2c14e";
  circle(ctx, 0, 0, r);
  ctx.fill();
  ctx.strokeStyle = "#b8862a";
  ctx.lineWidth = r * 0.15;
  circle(ctx, 0, 0, r * 0.72);
  ctx.stroke();
  ctx.restore();
  text(ctx, "€", x, y + 2, { size: r * 1.1, weight: 900, color: "#8a5f14" });
};

// Retrato UGC dentro de un móvil (la "chica de la crema")
const skinGirl = (t: number, talk = 1, bottle = 1, face: Face = "happy") => (c: Ctx, w: number, h: number) => {
  bathroom(c, w, h, t);
  const k = w / 272;
  creator(c, {
    x: w * 0.5,
    y: h * 0.86,
    s: 1.05 * k,
    pose: { lean: Math.sin(t * 2) * 0.03, headTilt: Math.sin(t * 3) * 0.06 * talk, armB: [-0.2, 0.2], armF: [2.2 + Math.sin(t * 3.4) * 0.12 * talk, 0.9] },
    hair: "#2a1a20",
    band: "#c7a6ea",
    top: "#c7a6ea",
    bottle,
    face,
    t,
  });
};

// Fila de "actores" para elegir (caras de palo con pelos distintos)
const ACTORS = [
  { hair: "#2a1a20", band: "#c7a6ea", top: "#c7a6ea" },
  { hair: "#c98a3a", short: true, top: "#5a8fd6" },
  { hair: PINK, top: "#3a5fb0" },
  { hair: "#1a1215", short: true, top: "#d4553a" },
  { hair: "#e8d08a", top: "#7fe6a0" },
  { hair: "#5a3a2a", short: true, top: "#f2c14e" },
  { hair: "#8a4a2a", top: "#e86a8a" },
  { hair: "#3a2a1a", short: true, top: "#a99bd0" },
  { hair: "#d0c8c0", top: "#4a9a8a" },
];

// ================= ESCENAS =================

// 1. Gancho: la chica de la crema... puede que no exista
const sHook = (ctx: Ctx, t: number, lt: number) => {
  const tChicos = A("chicos") - 0.1;
  const tPuede = A("puede") - 0.1;
  const tEx = A("exista") - 0.05;
  ctx.save();
  const sh = shake(t, tEx, 14, 0.5);
  camera(ctx, { zoom: 1.0 + lt * 0.015 + 0.06 * easeOut(prog(t, tPuede, 1)), x: sh.x, y: sh.y });
  room(ctx, t, "#3d2f4a", "#0d0911", [540, 900, "rgba(199,166,234,0.35)"]);
  dust(ctx, t, 1, 20);
  const fade = 1 - 0.55 * easeOut(prog(t, tEx + 0.3, 0.6));
  ctx.save();
  ctx.globalAlpha = fade;
  reel(ctx, 540, 930, 1.55, t, shot("ugc1", 0.4), { likes: "48,2K", user: "@ugc.creator" });
  ctx.restore();
  if (t > tEx) dissolve(ctx, 540 - 211, 930 - 451, 422, 902, prog(t, tEx + 0.2, 1.2), "#0d0911", 5, 30);
  bubble(ctx, 690, 560, "¡CHICOS, TENÉIS QUE PROBAR ESTO!", pop(prog(t, tChicos, 0.4)) * (1 - prog(t, tPuede, 0.25)), 32);
  ctx.restore();
  glitch(ctx, t, (t > tPuede - 0.1 && t < tEx ? 0.25 : 0) + (1 - prog(t, tEx, 0.7)) * (t > tEx ? 1 : 0), 400, 1500);
  title(ctx, "ESTA CHICA...", W / 2, 400, t, 0.9, { size: 92, out: tPuede });
  title(ctx, "¿Y SI NO EXISTE?", W / 2, 400, t, tPuede + 0.05, { size: 92, color: "#ffe2e2", glowColor: RED_GLOW });
  guide(ctx, t, 930, 1420, 0.3, t > tEx ? "shrug" : "point", { dir: -1, enter: 0.4, look: [-1, -0.6] });
};

// 2. No son filtros: no existe. Ni ella, ni su cuarto, ni su voz
const sNoFilter = (ctx: Ctx, t: number, lt: number) => {
  const tFil = A("filtros") - 0.1;
  const tEx = A("no", 12.9) - 0.05;
  const tElla = A("ella") - 0.05;
  const tCuarto = A("cuarto") - 0.05;
  const tVoz = A("voz") - 0.05;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.012 });
  room(ctx, t, "#2f2640", "#0b0810", [540, 860, "rgba(169,155,208,0.3)"]);
  if (t < tEx) {
    // icono de filtros (tres círculos) tachado
    const p = pop(prog(t, A("y", 9.5) - 0.1, 0.4));
    ctx.save();
    ctx.translate(540, 900);
    ctx.scale(p, p);
    ctx.globalCompositeOperation = "lighter";
    [["rgba(240,143,160,0.55)", -70, -40], ["rgba(127,230,218,0.55)", 70, -40], ["rgba(242,193,78,0.55)", 0, 70]].forEach(([c, dx, dy]) => {
      ctx.fillStyle = c as string;
      circle(ctx, dx as number, dy as number, 130);
      ctx.fill();
    });
    ctx.restore();
    xMark(ctx, 540, 900, 2.6, prog(t, tFil + 0.1, 0.4));
  } else {
    // el Reel y sus partes desaparecen una a una
    const e = pop(prog(t, tEx, 0.4));
    ctx.save();
    ctx.translate(540, 860);
    ctx.scale(e, e);
    ctx.translate(-540, -860);
    phone(ctx, 540, 860, 1.3, (c, w, h) => {
      c.fillStyle = "#0b0810";
      c.fillRect(0, 0, w, h);
      // rejilla vacía
      c.strokeStyle = "rgba(127,230,218,0.25)";
      c.lineWidth = 2;
      for (let y = 0; y < h; y += 40) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      for (let x = 0; x < w; x += 40) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      const k = w / 272;
      const roomA = 1 - prog(t, tCuarto, 0.5);
      if (roomA > 0) photo(c, "ugc1", w, h, { fy: 0.4, alpha: roomA });
      if (t > tElla) dissolve(c, w * 0.15, h * 0.2, w * 0.7, h * 0.8, prog(t, tElla, 0.6), "#0b0810", 3, 18);
      const vA = 1 - prog(t, tVoz + 0.2, 0.5);
      if (vA > 0) {
        c.save();
        c.globalAlpha = vA;
        waveform(c, w / 2, h * 0.2, w * 0.6, 70 * k, t, 0, "#3a2f4c");
        c.restore();
      }
    });
    ctx.restore();
    const items: [string, number][] = [
      ["ELLA", tElla],
      ["SU CUARTO", tCuarto],
      ["SU VOZ", tVoz],
    ];
    items.forEach(([s, t0], i) => {
      const a = clamp(prog(t, t0, 0.25));
      if (a <= 0) return;
      const x = 200 + i * 340;
      pill(ctx, x, 1330, "✗ " + s, a, 40, "rgba(60,14,22,0.9)", "#ffe2e2");
    });
  }
  ctx.restore();
  title(ctx, "NO SON FILTROS", W / 2, 420, t, A("y", 9.5), { size: 90, out: tEx - 0.1 });
  title(ctx, "NO EXISTE", W / 2, 420, t, tEx, { size: 120, color: "#ffe2e2", glowColor: RED_GLOW });
  pill(ctx, 540, 530, "LITERALMENTE", clamp(prog(t, A("literalmente") - 0.05, 0.25)), 38);
};

// 3. Me quedé loco
const sShock = (ctx: Ctx, t: number, lt: number) => {
  const tInv = A("investigar") - 0.1;
  const tLoco = A("quede") - 0.1;
  ctx.save();
  const sh = shake(t, tLoco, 12, 0.5);
  camera(ctx, { zoom: 1.0 + lt * 0.03, x: sh.x, y: sh.y });
  room(ctx, t, "#2c4a50", "#0b1114", [540, 900, "rgba(127,230,218,0.25)"]);
  if (t > tLoco) rays(ctx, 540, 900, t, 1400, 16, 0.12, "190,255,245");
  floor(ctx, 1330, "#122024");
  // lupa investigando
  const mp = easeOut(prog(t, tInv, 0.4));
  if (mp > 0 && t < tLoco + 0.2) magnifier(ctx, 300 + Math.sin(t * 5) * 40, 1000 - (1 - mp) * 300, 1.1, -0.5 + Math.sin(t * 4) * 0.2);
  const g = t > tLoco ? "cheer" : "shrug";
  guide(ctx, t, 540, 1330, 0.62, g, { look: t > tLoco ? [Math.sin(t * 12) * 0.8, -0.5] : [-0.6, 0.2] });
  if (t > tLoco) {
    for (let k = 0; k < 3; k++) {
      const a = pop(prog(t, tLoco + k * 0.12, 0.35));
      const x = [230, 540, 850][k];
      const y = [700, 600, 700][k] + Math.sin(t * 6 + k) * 10;
      if (a > 0) text(ctx, "!", x, y, { size: 160 * a, weight: 900, color: k === 1 ? "#e8fffb" : C.warm, glowColor: k === 1 ? TEAL_GLOW : "rgba(244,178,107,0.8)" });
    }
  }
  ctx.restore();
  title(ctx, "OS JURO...", W / 2, 420, t, A("juro") - 0.1, { size: 92, out: tLoco });
  title(ctx, "ME QUEDÉ LOCO", W / 2, 420, t, tLoco, { size: 100, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 4. Se llaman creadores UGC de IA
const sUGC = (ctx: Ctx, t: number, lt: number) => {
  const tU = A("ugc") - 0.1;
  const tIA = A("ia", 20.8) - 0.1;
  const tU2 = A("ugc", 21.5) - 0.1;
  const tDesc = A("descripcion") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.012 });
  room(ctx, t, "#3b3150", "#0f0b16", [540, 800, "rgba(169,155,208,0.3)"]);
  // letras U G C
  const expand = easeInOut(prog(t, tU2, 0.6));
  "UGC".split("").forEach((ch, i) => {
    const p = pop(prog(t, tU + i * 0.12, 0.4));
    if (p <= 0) return;
    const x = lerp(540 + (i - 1) * 200, 540 + (i - 1) * 300, expand);
    const y = lerp(800, 700, expand);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p * (1 - 0.35 * expand), p * (1 - 0.35 * expand));
    text(ctx, ch, 0, 0, { size: 260, weight: 900, color: C.cream, glowColor: "rgba(244,178,107,0.8)", glowBlur: 40 });
    ctx.restore();
    if (expand > 0) {
      const sub = ["USER", "GENERATED", "CONTENT"][i];
      text(ctx, sub, x, y + 120, { size: 40, weight: 900, color: C.warm, alpha: expand, spacing: 0.08 });
    }
  });
  pill(ctx, 540, 1000, "DE IA", clamp(prog(t, tIA, 0.25)) * (1 - expand), 64, "rgba(20,60,62,0.92)", "#e8fffb");
  if (expand > 0) text(ctx, "= CONTENIDO GENERADO POR USUARIOS", 540, 960, { size: 40, weight: 800, color: C.cream, alpha: expand, maxWidth: 940 });
  // hashtags que flotan
  ["#ugc", "#ugccreator", "#ad", "#review"].forEach((h, i) => {
    const a = clamp(prog(t, tDesc + i * 0.15, 0.3));
    if (a <= 0) return;
    const x = [230, 760, 330, 820][i];
    const y = [1110, 1080, 1230, 1220][i] - (t - tDesc) * 20;
    pill(ctx, x, y, h, a * 0.95, 36, "rgba(40,30,58,0.9)", "#e8fffb");
  });
  ctx.restore();
  title(ctx, "SE LLAMAN", W / 2, 420, t, A("llaman") - 0.2, { size: 80, out: tU2 - 0.1 });
  title(ctx, "CREADORES UGC", W / 2, 420, t, tU2, { size: 90 });
  guide(ctx, t, 900, 1420, 0.3, "explain", { dir: -1, look: [-1, -0.6] });
};

// 5. Vídeos caseros de gente normal
const sHome = (ctx: Ctx, t: number, lt: number) => {
  const tV = A("videos") - 0.15;
  const tGente = A("gente") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.012 });
  room(ctx, t, "#4a3530", "#140c0d");
  dust(ctx, t, 5, 18);
  const vids: [(c: Ctx, w: number, h: number) => void, string][] = [
    [shot("exposing", 0.3), "@fitness.guy"],
    [shot("ugc1", 0.4), "@ugc.creator"],
    [shot("ugc2", 0.4), "@ugc.creator"],
  ];
  vids.forEach(([fn, u], i) => {
    const p = pop(prog(t, tV + i * 0.2, 0.45));
    if (p <= 0) return;
    const x = [210, 540, 870][i];
    const y = 880 + (i === 1 ? -30 : 30);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i - 1) * 0.06);
    ctx.scale(p, p);
    ctx.translate(-x, -y);
    reel(ctx, x, y, 0.95, t, fn, { user: u, likes: ["8,3K", "48,2K", "12K"][i] });
    ctx.restore();
  });
  ctx.restore();
  title(ctx, "VÍDEOS CASEROS", W / 2, 400, t, tV, { size: 90 });
  pill(ctx, 540, 1340, "GENTE NORMAL", clamp(prog(t, tGente, 0.25)), 46);
};

// 6. Funcionan mejor que un anuncio de tele: parecen de verdad
const sVsTV = (ctx: Ctx, t: number, lt: number) => {
  const tTele = A("tele") - 0.1;
  const tVer = A("parecen") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  room(ctx, t, "#3a2c3e", "#100a12");
  floor(ctx, 1330, "#1d1420");
  // tele con anuncio de estudio (brillante, falso)
  const dim = easeOut(prog(t, tTele + 0.4, 0.5));
  ctx.save();
  ctx.globalAlpha = 1 - dim * 0.55;
  tv(ctx, 70, 700, 460, 320, (c) => {
    rays(c, 230, 160, t, 400, 10, 0.2);
    text(c, "¡OFERTA!", 230, 110, { size: 64, weight: 900, color: "#f2c14e", glowColor: "rgba(255,210,120,0.8)" });
    c.fillStyle = "#fbf6ee";
    rr(c, 205, 160, 50, 110, 12);
    c.fill();
    text(c, "★ ★ ★ ★ ★", 230, 290, { size: 26, color: "#fff4e2" });
  });
  ctx.fillStyle = "#120d14";
  ctx.fillRect(280, 1042, 40, 120);
  ctx.restore();
  xMark(ctx, 300, 860, 1.6, prog(t, tTele + 0.3, 0.35));
  // móvil casero
  const win = easeOut(prog(t, A("mejor") - 0.1, 0.5));
  reel(ctx, 780, 880, 1.0 + 0.08 * win, t, skinGirl(t, 1), { glowColor: win > 0 ? "rgba(127,230,160,0.5)" : undefined });
  if (win > 0) {
    // flecha arriba
    ctx.save();
    ctx.globalAlpha = win;
    ctx.fillStyle = GREEN;
    ctx.shadowColor = GREEN;
    ctx.shadowBlur = 25;
    ctx.beginPath();
    const ay = 500 - Math.sin(t * 5) * 10;
    ctx.moveTo(780, ay - 60);
    ctx.lineTo(840, ay + 10);
    ctx.lineTo(805, ay + 10);
    ctx.lineTo(805, ay + 70);
    ctx.lineTo(755, ay + 70);
    ctx.lineTo(755, ay + 10);
    ctx.lineTo(720, ay + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  stamp(ctx, 540, 1230, "PARECEN DE VERDAD", t, tVer, GREEN, -0.06, 56);
  ctx.restore();
  title(ctx, "FUNCIONAN MEJOR", W / 2, 400, t, A("funcionan") - 0.1, { size: 84, out: tTele });
  title(ctx, "QUE LA TELE", W / 2, 400, t, tTele + 0.05, { size: 92 });
};

// 7. Ahora las marcas los fabrican con IA
const sFactory = (ctx: Ctx, t: number, lt: number) => {
  const tFab = A("fabrican") - 0.1;
  const tIA = A("inteligencia") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.012 });
  room(ctx, t, "#23434a", "#081013", [540, 760, "rgba(127,230,218,0.3)"]);
  // cinta transportadora
  const by = 1180;
  ctx.fillStyle = "#1a2a30";
  rr(ctx, -40, by, W + 80, 60, 30);
  ctx.fill();
  ctx.fillStyle = "#2d454c";
  for (let i = 0; i < 14; i++) {
    const x = ((i * 90 + t * 160) % (W + 120)) - 60;
    circle(ctx, x, by + 30, 18);
    ctx.fill();
  }
  // máquina "IA"
  const mx = 540;
  ctx.fillStyle = "#0f2a2e";
  rr(ctx, mx - 170, 560, 340, 330, 30);
  ctx.fill();
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 6;
  ctx.stroke();
  text(ctx, "IA", mx, 700, { size: 120, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW });
  const beat = (t * 1.25) % 1;
  // prensa que baja
  const press = Math.pow(Math.sin(beat * Math.PI), 6);
  ctx.fillStyle = "#3a5a60";
  ctx.fillRect(mx - 20, 890, 40, 40 + press * 80);
  rr(ctx, mx - 110, 930 + press * 80, 220, 30, 10);
  ctx.fill();
  if (t > tFab) glow(ctx, mx, 1000, 260, "rgba(127,230,218,0.7)", press);
  // móviles iguales saliendo
  for (let i = 0; i < 7; i++) {
    const x = ((i * 170 + t * 160) % (W + 340)) - 170;
    const made = x > mx;
    const a = t > tFab ? 1 : 0.0;
    if (!made || a <= 0) {
      // en blanco antes de la máquina
      if (x < mx - 60) {
        ctx.fillStyle = "#120d16";
        rr(ctx, x - 45, by - 170, 90, 170, 14);
        ctx.fill();
        ctx.fillStyle = "#26323a";
        rr(ctx, x - 37, by - 162, 74, 154, 10);
        ctx.fill();
      }
      continue;
    }
    ctx.save();
    ctx.translate(x, by - 90);
    ctx.scale(0.3, 0.3);
    reel(ctx, 0, 0, 1, t, skinGirl(t + i * 0.3, 1), { likes: "48,2K" });
    ctx.restore();
  }
  ctx.restore();
  title(ctx, "LAS MARCAS", W / 2, 400, t, A("marcas") - 0.1, { size: 90, out: tFab });
  title(ctx, "LOS FABRICAN", W / 2, 400, t, tFab, { size: 92, out: tIA + 0.3 });
  title(ctx, "CON IA", W / 2, 400, t, tIA + 0.65, { size: 120, color: "#e8fffb", glowColor: TEAL_GLOW });
  guide(ctx, t, 170, 1440, 0.26, "point", { look: [1, -0.4], enter: A("pues") });
};

// 8. ¿Cómo? Plataformas como Arcads o HeyGen
const sHow = (ctx: Ctx, t: number, lt: number) => {
  const tPl = A("plataformas") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.02 });
  room(ctx, t, "#2b2138", "#09060c", [540, 900, "rgba(127,230,218,0.25)"]);
  floor(ctx, 1380, "#140f1c");
  const apps: [string, number, string][] = [
    ["ARCADS", A("arcads") - 0.1, "#f2c14e"],
    ["HEYGEN", A("heygen") - 0.1, TEAL],
  ];
  apps.forEach(([s, t0, col], i) => {
    const p = pop(prog(t, t0, 0.45));
    if (p <= 0) return;
    const x = 300 + i * 480;
    const y = 820 + Math.sin(t * 2 + i) * 10;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p, p);
    glow(ctx, 0, 0, 300, col === TEAL ? "rgba(127,230,218,0.5)" : "rgba(242,193,78,0.5)");
    ctx.fillStyle = "#1e1729";
    rr(ctx, -180, -180, 360, 360, 70);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 8;
    ctx.stroke();
    // icono genérico: cara + botón play
    ctx.fillStyle = col;
    circle(ctx, 0, -40, 60);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-90, 110);
    ctx.quadraticCurveTo(0, 20, 90, 110);
    ctx.fill();
    ctx.fillStyle = "#1e1729";
    ctx.beginPath();
    ctx.moveTo(-14, -66);
    ctx.lineTo(26, -40);
    ctx.lineTo(-14, -14);
    ctx.fill();
    ctx.restore();
    text(ctx, s, x, y + 240 * p, { size: 62 * p, weight: 900, color: C.cream, glowColor: "rgba(0,0,0,0.5)", spacing: 0.06 });
  });
  guide(ctx, t, 540, 1380, 0.34, t < tPl ? "shrug" : "explain", { look: [0, -0.6] });
  ctx.restore();
  title(ctx, "¿CÓMO?", W / 2, 420, t, A("como", 35) - 0.1, { size: 130, out: tPl });
  title(ctx, "PLATAFORMAS", W / 2, 420, t, tPl + 0.05, { size: 92 });
};

// 9. Escribes el guion, eliges un actor, y en minutos... con gestos y pausas
const sSteps = (ctx: Ctx, t: number, lt: number) => {
  const tG = A("escribes") - 0.1;
  const tAct = A("eliges") - 0.1;
  const tMin = A("minutos") - 0.2;
  const tGes = A("gestos") - 0.1;
  const tPau = A("pausas") - 0.1;
  const tTodo = A("todo") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.008 });
  room(ctx, t, "#3b3150", "#0f0b16", [540, 800, "rgba(169,155,208,0.3)"]);
  // indicador de pasos
  [["1", "GUION", tG], ["2", "ACTOR", tAct], ["3", "VÍDEO", tMin]].forEach(([n, s, t0], i) => {
    const on = t >= (t0 as number);
    const x = 250 + i * 290;
    ctx.fillStyle = on ? "#14b8bd" : "rgba(60,50,80,0.8)";
    circle(ctx, x, 560, 40);
    ctx.fill();
    text(ctx, n as string, x, 562, { size: 44, weight: 900, color: on ? "#06272a" : "#a99bd0" });
    text(ctx, s as string, x, 625, { size: 30, weight: 900, color: on ? C.cream : "#6b5a8c", spacing: 0.08 });
    if (i < 2) {
      ctx.fillStyle = t >= [tAct, tMin][i] ? "#14b8bd" : "rgba(60,50,80,0.8)";
      ctx.fillRect(x + 50, 556, 190, 8);
    }
  });
  if (t < tAct) {
    // documento escribiéndose
    const p = pop(prog(t, tG, 0.4));
    ctx.save();
    ctx.translate(540, 980);
    ctx.scale(p, p);
    ctx.fillStyle = "#f6efe3";
    rr(ctx, -260, -260, 520, 520, 24);
    ctx.fill();
    text(ctx, "GUION", 0, -200, { size: 44, weight: 900, color: C.ink, spacing: 0.1 });
    const lines = ["«¡Chicos! Tenéis que", "probar esta crema,", "la uso todos los días»"];
    const typed = Math.floor((t - tG) * 26);
    let n = 0;
    lines.forEach((l, i) => {
      const s = l.slice(0, Math.max(0, typed - n));
      n += l.length;
      text(ctx, s, -220, -110 + i * 70, { size: 36, weight: 700, color: "#3a2d33", align: "left" });
    });
    ctx.fillStyle = "#cfc4b4";
    for (let i = 0; i < 3; i++) {
      rr(ctx, -220, 110 + i * 40, i === 2 ? 240 : 420, 14, 7);
      ctx.fill();
    }
    ctx.restore();
  } else if (t < tMin) {
    // rejilla de actores
    const sel = 2;
    ACTORS.forEach((a, i) => {
      const p = pop(prog(t, tAct + i * 0.05, 0.35));
      if (p <= 0) return;
      const x = 270 + (i % 3) * 270;
      const y = 800 + Math.floor(i / 3) * 230;
      const chosen = t > A("actor") + 0.1 && i === sel;
      const fadeOthers = t > A("actor") + 0.1 && i !== sel ? 0.45 : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(p, p);
      ctx.globalAlpha = fadeOthers;
      ctx.fillStyle = chosen ? "#14b8bd" : "#2c2340";
      rr(ctx, -110, -100, 220, 200, 30);
      ctx.fill();
      ctx.save();
      rr(ctx, -110, -100, 220, 200, 30);
      ctx.clip();
      creator(ctx, { x: 0, y: 210, s: 0.85, ...a, t, seed: i });
      ctx.restore();
      ctx.restore();
      if (chosen) check(ctx, x + 85, y - 80, 50, clamp(prog(t, A("actor") + 0.1, 0.3)), "#e8fffb", 10);
    });
    pill(ctx, 540, 1290, "ENTRE CIENTOS", clamp(prog(t, A("cientos") - 0.1, 0.25)), 42, "rgba(20,60,62,0.92)", "#e8fffb");
  } else {
    // el vídeo terminado: la actriz elegida hablando, con gestos y pausas
    const p = pop(prog(t, tMin, 0.45));
    const gest = t > tGes ? Math.sin(t * 5) * 0.5 : 0;
    const paused = t > tPau && t < tPau + 0.6;
    ctx.save();
    ctx.translate(540, 950);
    ctx.scale(p, p);
    ctx.translate(-540, -950);
    reel(ctx, 540, 950, 1.15, t, (c, w, h) => {
      sofa(c, w, h);
      const k = w / 272;
      creator(c, {
        x: w * 0.5,
        y: h * 0.86,
        s: 1.05 * k,
        pose: { headTilt: paused ? 0.12 : Math.sin(t * 3) * 0.05, armB: [-0.3 - gest * 0.6, 0.6 + gest], armF: [1.2 + gest, 1.0 - gest * 0.5] },
        hair: PINK,
        top: "#3a5fb0",
        face: paused ? "neutral" : "happy",
        t,
        seed: 6,
      });
    }, { user: "@tumarca", likes: "3,1K" });
    ctx.restore();
    // reloj "minutos"
    const cp = pop(prog(t, tMin + 0.1, 0.4));
    if (cp > 0) {
      ctx.save();
      ctx.translate(200, 820);
      ctx.scale(cp, cp);
      ctx.fillStyle = "#fff4e2";
      circle(ctx, 0, 0, 80);
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(t * 6) * 55, -Math.cos(t * 6) * 55);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -38);
      ctx.stroke();
      ctx.restore();
      text(ctx, "MINUTOS", 200, 935, { size: 34, weight: 900, color: C.cream, alpha: cp, spacing: 0.08 });
    }
    pill(ctx, 860, 760, "GESTOS", clamp(prog(t, tGes, 0.25)), 38);
    pill(ctx, 860, 880, "PAUSAS", clamp(prog(t, tPau, 0.25)), 38);
    pill(ctx, 860, 1000, "TODO ✓", clamp(prog(t, tTodo, 0.25)), 38, "rgba(20,60,62,0.92)", "#e8fffb");
  }
  ctx.restore();
  title(ctx, "ESCRIBES EL GUION", W / 2, 400, t, tG, { size: 80, out: tAct });
  title(ctx, "ELIGES UN ACTOR", W / 2, 400, t, tAct + 0.05, { size: 84, out: tMin });
  title(ctx, "Y EN MINUTOS...", W / 2, 400, t, tMin + 0.05, { size: 88 });
};

// 10. El precio: cientos de euros vs once dólares
const sPrice = (ctx: Ctx, t: number, lt: number) => {
  const tReal = A("creador", 48.5) - 0.1;
  const tCien = A("cuantos") - 0.1;
  const tIA = A("ia", 54.3) - 0.1;
  const tOnce = A("once") - 0.1;
  const tOnce2 = A("once", 57) - 0.1;
  ctx.save();
  const sh = shake(t, tOnce2, 16, 0.5);
  camera(ctx, { zoom: 1.02 + lt * 0.012, x: sh.x, y: sh.y });
  room(ctx, t, "#4a3530", "#140c0d", [540, 800, "rgba(244,178,107,0.3)"]);
  floor(ctx, 1330, "#1d1420");
  // balanza
  const tilt = t < tOnce ? -0.18 * easeOut(prog(t, tCien, 0.6)) : lerp(-0.18, -0.32, easeOut(prog(t, tOnce, 0.5)));
  const bx = 540;
  const byy = 760;
  ctx.fillStyle = C.ink;
  ctx.fillRect(bx - 12, byy, 24, 560);
  rr(ctx, bx - 120, 1300, 240, 34, 14);
  ctx.fill();
  ctx.save();
  ctx.translate(bx, byy);
  ctx.rotate(tilt);
  ctx.fillRect(-300, -10, 600, 20);
  ctx.restore();
  const end = (side: number): [number, number] => [bx + Math.cos(tilt) * 300 * side, byy + Math.sin(tilt) * 300 * side];
  const [lx, ly] = end(-1);
  const [rx, ry] = end(1);
  for (const [x, y] of [[lx, ly], [rx, ry]]) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 110, y + 200);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 110, y + 200);
    ctx.stroke();
    ctx.fillStyle = "#3a2d33";
    rr(ctx, x - 140, y + 200, 280, 26, 13);
    ctx.fill();
  }
  // creador de verdad con cámara (izquierda)
  const rp = pop(prog(t, tReal, 0.45));
  if (rp > 0) {
    creator(ctx, { x: lx, y: ly + 200 - 175 * 0.75, s: 0.75 * rp, pose: POSES.wave(t), hair: "#5a3a2a", short: true, top: "#d4553a", t, seed: 4 });
    pill(ctx, lx, ly - 250, "CREADOR REAL", clamp(rp), 32);
  }
  const cp = pop(prog(t, tCien, 0.4));
  if (cp > 0) {
    ctx.save();
    ctx.translate(lx, ly + 300);
    ctx.scale(cp, cp);
    text(ctx, "CIENTOS DE €", 0, 0, { size: 44, weight: 900, color: "#ffe2e2", glowColor: RED_GLOW });
    ctx.restore();
  }
  // móvil IA (derecha)
  const ip = pop(prog(t, tIA, 0.45));
  if (ip > 0) {
    ctx.save();
    ctx.translate(rx, ry + 90);
    ctx.scale(0.5 * ip, 0.5 * ip);
    reel(ctx, 0, 0, 1, t, skinGirl(t, 1), { glowColor: "rgba(127,230,218,0.5)" });
    ctx.restore();
    pill(ctx, rx, ry - 250, "CON IA", clamp(ip), 32, "rgba(20,60,62,0.92)", "#e8fffb");
  }
  const op = pop(prog(t, tOnce, 0.4));
  if (op > 0) {
    const big = t > tOnce2 ? 1 + 0.5 * easeOut(prog(t, tOnce2, 0.3)) : 1;
    ctx.save();
    ctx.translate(lerp(rx, 540, t > tOnce2 ? easeOut(prog(t, tOnce2, 0.3)) : 0), lerp(ry + 300, 1080, t > tOnce2 ? easeOut(prog(t, tOnce2, 0.3)) : 0));
    ctx.scale(op * big, op * big);
    if (t > tOnce2) glow(ctx, 0, 0, 300, "rgba(127,230,218,0.6)");
    text(ctx, "11 $", 0, 0, { size: 90, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW });
    ctx.restore();
  }
  ctx.restore();
  title(ctx, "¿Y EL PRECIO?", W / 2, 400, t, A("precio") - 0.2, { size: 96 });
};

// 11. 50 versiones en una tarde: la cocina, el coche... y la que más vende
const sVersions = (ctx: Ctx, t: number, lt: number) => {
  const t50 = A("cincuenta") - 0.1;
  const tChica = A("chica", 62) - 0.15;
  const tCoche = A("coche") - 0.1;
  const tVende = A("vende") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.01 });
  room(ctx, t, "#2b2138", "#09060c", [540, 900, "rgba(244,178,107,0.3)"]);
  if (t < tChica) {
    // rejilla que se multiplica hasta 50
    const n = Math.min(50, Math.floor(1 + 49 * easeInOut(prog(t, t50, 1.6))));
    const tStart = A("y", 58.3);
    const cols = 10;
    for (let i = 0; i < n; i++) {
      const x = 105 + (i % cols) * 97;
      const y = 640 + Math.floor(i / cols) * 150;
      const p = pop(prog(t, i === 0 ? tStart : t50 + (i / 50) * 1.6, 0.3));
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.22 * p, 0.22 * p);
      const scenes = [skinGirl(t + i, 1, 1), (c: Ctx, w: number, h: number) => kitchen(c, w, h), (c: Ctx, w: number, h: number) => car(c, w, h), (c: Ctx, w: number, h: number) => sofa(c, w, h)];
      phone(ctx, 0, 0, 1, (c, w, h) => {
        scenes[i % 4](c, w, h);
        if (i % 4) creator(c, { x: w * 0.5, y: h * 0.88, s: w / 272, hair: ACTORS[i % 9].hair, short: (ACTORS[i % 9] as any).short, top: ACTORS[i % 9].top, t, seed: i });
      });
      ctx.restore();
    }
    const cp = pop(prog(t, t50, 0.4));
    if (cp > 0) {
      ctx.save();
      ctx.translate(540, 1300);
      ctx.scale(cp, cp);
      text(ctx, `×${n}`, 0, 0, { size: 120, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW });
      ctx.restore();
    }
  } else {
    const items: [(c: Ctx, w: number, h: number) => void, string, number][] = [
      [(c, w, h) => {
        kitchen(c, w, h);
        creator(c, { x: w * 0.5, y: h * 0.86, s: 1.0 * (w / 272), pose: { armF: [2.0 + Math.sin(t * 4) * 0.15, 0.8] }, hair: "#2a1a20", band: "#c7a6ea", top: "#c7a6ea", bottle: 1, t });
      }, "COCINA", tChica],
      [(c, w, h) => {
        car(c, w, h);
        creator(c, { x: w * 0.42, y: h * 0.95, s: 1.0 * (w / 272), pose: { armF: [2.0 + Math.sin(t * 4) * 0.15, 0.8] }, hair: "#1a1215", short: true, top: "#d4553a", bottle: 1, t, seed: 3 });
      }, "COCHE", tCoche],
      [(c, w, h) => {
        sofa(c, w, h);
        creator(c, { x: w * 0.5, y: h * 0.86, s: 1.0 * (w / 272), pose: { armF: [2.0 + Math.sin(t * 4) * 0.15, 0.8] }, hair: "#e8d08a", top: "#7fe6a0", bottle: 1, t, seed: 5 });
      }, "SOFÁ", A("quedas") - 0.2],
    ];
    const win = 1;
    const wp = easeOut(prog(t, tVende, 0.5));
    items.forEach(([fn, label, t0], i) => {
      const p = pop(prog(t, t0, 0.45));
      if (p <= 0) return;
      const x = [210, 540, 870][i];
      const y = 900;
      const isWin = i === win;
      const s = 0.95 * p * (isWin ? 1 + 0.15 * wp : 1 - 0.1 * wp);
      ctx.save();
      ctx.globalAlpha = isWin ? 1 : 1 - 0.5 * wp;
      ctx.translate(x, y);
      ctx.scale(s / 0.95, s / 0.95);
      ctx.translate(-x, -y);
      reel(ctx, x, y, 0.95, t, fn, { user: ["@ana.home", "@dani.drive", "@lu.relax"][i], likes: ["2K", "91K", "4K"][i], glowColor: isWin && wp > 0 ? "rgba(127,230,160,0.55)" : undefined });
      ctx.restore();
      pill(ctx, x, 1250, label, clamp(p) * (isWin ? 1 : 1 - 0.5 * wp), 36);
    });
    if (wp > 0) {
      stamp(ctx, 540, 560, "LA QUE MÁS VENDE", t, tVende + 0.1, GREEN, -0.05, 54);
    }
  }
  ctx.restore();
  title(ctx, "LO MÁS FUERTE", W / 2, 400, t, A("y", 58.3), { size: 92, out: t50 - 0.1 });
  title(ctx, "50 VERSIONES", W / 2, 400, t, t50, { size: 100, out: A("tarde") - 0.1 });
  title(ctx, "EN UNA TARDE", W / 2, 400, t, A("tarde") - 0.05, { size: 96, out: tVende });
};

// 12. Aitana López: la influencer que no existe (The Clueless)
const sAitana = (ctx: Ctx, t: number, lt: number) => {
  const tEsp = A("espana") - 0.1;
  const tClu = A("clueless") - 0.2;
  const tAit = A("aitana") - 0.1;
  const tEx = A("existe", 73) - 0.1;
  const tMiles = A("miles") - 0.1;
  const tVer = A("podemos") - 0.1;
  const t400 = A("cuatrocientos") - 0.1;
  ctx.save();
  const zoomIn = easeInOut(prog(t, tVer, 0.8));
  camera(ctx, { zoom: 1.02 + lt * 0.006 + zoomIn * 0.5, cx: lerp(W / 2, 512, zoomIn), cy: lerp(H / 2, 700, zoomIn), y: zoomIn * 200 });
  room(ctx, t, "#4a2f3e", "#12090e", [540, 800, "rgba(240,143,160,0.3)"]);
  dust(ctx, t, 12, 18, "255,200,210");
  // perfil de Instagram dibujado
  const p = pop(prog(t, tAit, 0.5));
  if (p > 0) {
    ctx.save();
    ctx.translate(540, 980);
    ctx.scale(p, p);
    ctx.translate(-540, -980);
    phone(ctx, 540, 980, 1.55, (c, w, h) => {
      if (IMG.aitana_perfil) {
        photo(c, t < tVer ? "aitana_video" : "aitana_perfil", w, h, { fy: 0 });
        if (t > t400) {
          // resalta los 403K seguidores de la captura
          const kk = w / 1206;
          c.strokeStyle = "#ff5a8a";
          c.lineWidth = 6;
          c.shadowColor = PINK_GLOW;
          c.shadowBlur = 20;
          rr(c, 565 * kk, 470 * kk, 200 * kk, 140 * kk, 20);
          c.stroke();
        }
        return;
      }
      c.fillStyle = "#120d16";
      c.fillRect(0, 0, w, h);
      text(c, "fit_aitana ✓", 30, 50, { size: 30, align: "left", color: "#fff", weight: 900 });
      // avatar dibujado
      c.save();
      c.fillStyle = vGrad(c, 90, 250, [
        [0, "#f2c14e"],
        [1, "#e8436a"],
      ]);
      circle(c, 100, 170, 78);
      c.fill();
      circle(c, 100, 170, 70);
      c.fillStyle = "#f3d9c8";
      c.fill();
      c.clip();
      creator(c, { x: 100, y: 320, s: 0.9, hair: PINK, top: "#3a5fb0", t, seed: 8 });
      c.restore();
      const fol = t < t400 ? 0 : 403 * easeOut(prog(t, t400, 0.9));
      [["387", "posts"], [t < t400 ? "···" : `${Math.round(fol)}K`, "followers"], ["497", "following"]].forEach(([n, l], i) => {
        const x = 225 + i * 88;
        const hl = i === 1 && t > t400;
        text(c, n, x, 150, { size: hl ? 34 : 28, color: hl ? "#ffd1da" : "#fff", weight: 900, glowColor: hl ? PINK_GLOW : undefined });
        text(c, l, x, 185, { size: 16, color: "#d9d0e0", weight: 600 });
      });
      text(c, "Aitana Lopez", 30, 275, { size: 24, align: "left", color: "#fff", weight: 800 });
      text(c, "AI-generated profile", 30, 308, { size: 20, align: "left", color: "#a99bd0", weight: 700 });
      text(c, "Virtual fitness & lifestyle", 30, 338, { size: 20, align: "left", color: "#fff", weight: 600 });
      text(c, "Powered by @theclueless.ai", 30, 368, { size: 20, align: "left", color: "#9ec5ff", weight: 600 });
      c.fillStyle = "#4a5cff";
      rr(c, 26, 395, 130, 44, 12);
      c.fill();
      text(c, "Follow", 91, 418, { size: 20, color: "#fff", weight: 800 });
      c.fillStyle = "#2a2433";
      rr(c, 166, 395, 130, 44, 12);
      c.fill();
      text(c, "Message", 231, 418, { size: 20, color: "#fff", weight: 800 });
      // cuadrícula de fotos rosas
      for (let i = 0; i < 6; i++) {
        const gx = (i % 3) * (w / 3);
        const gy = 460 + Math.floor(i / 3) * 150;
        c.save();
        c.beginPath();
        c.rect(gx + 2, gy + 2, w / 3 - 4, 146);
        c.clip();
        c.fillStyle = ["#c9b8c8", "#3a2a3a", "#7a3040", "#b0a0b8", "#2a1a2a", "#8a4a5a"][i];
        c.fillRect(gx, gy, w / 3, 150);
        creator(c, { x: gx + w / 6, y: gy + 230, s: 0.7, hair: PINK, top: ["#3a5fb0", "#f2f2f2", "#d04060"][i % 3], t: t + i, seed: i });
        c.restore();
      }
    });
    ctx.restore();
  }
  if (t < tVer) stamp(ctx, 800, 1180, "NO EXISTE", t, tEx, "#ff5a66", 0.12, 56);
  // monedas cayendo
  if (t > tMiles && t < tVer + 0.3) {
    const r = rng(4);
    for (let i = 0; i < 14; i++) {
      const ph = ((t - tMiles) * 0.9 + r()) % 1.2;
      const x = 120 + r() * 840;
      const y = 300 + ph * 1300;
      coin(ctx, x, y, 34, t * 5 + i);
    }
    pill(ctx, 540, 1330, "MILES DE € AL MES", clamp(prog(t, tMiles, 0.3)) * (1 - prog(t, tVer, 0.3)), 48, "rgba(60,40,10,0.92)", "#ffe6a0");
  }
  ctx.restore();
  title(ctx, "NO ES ALGO RARO", W / 2, 400, t, A("y", 68) - 0.05, { size: 88, out: tEsp - 0.35 });
  title(ctx, "EN ESPAÑA", W / 2, 400, t, tEsp, { size: 96, out: tAit - 0.1 });
  pill(ctx, 540, 520, "AGENCIA THE CLUELESS", clamp(prog(t, tClu, 0.25)) * (1 - prog(t, tAit - 0.1, 0.25)), 40);
  title(ctx, "AITANA LÓPEZ", W / 2, 400, t, tAit, { size: 96, color: "#ffe6ec", glowColor: PINK_GLOW, out: tVer });
  title(ctx, "400.000 SEGUIDORES", W / 2, 400, t, t400, { size: 80, color: "#ffe6ec", glowColor: PINK_GLOW });
};

// 13. Meta: objetivo + presupuesto → su IA hace el anuncio entero
const sMeta = (ctx: Ctx, t: number, lt: number) => {
  const tObj = A("objetivo") - 0.15;
  const tPre = A("presupuesto") - 0.15;
  const tIA = A("ia", 83.3) - 0.15;
  const tAd = A("anuncio", 84) - 0.15;
  ctx.save();
  const sh = shake(t, tIA, 8, 0.4);
  camera(ctx, { zoom: 1.02 + lt * 0.01, x: sh.x, y: sh.y });
  room(ctx, t, "#23384a", "#080c13", [540, 800, "rgba(120,170,255,0.3)"]);
  const into = easeInOut(prog(t, tIA - 0.2, 0.5));
  // tarjeta objetivo (diana)
  const op = pop(prog(t, tObj, 0.4));
  if (op > 0 && into < 1) {
    ctx.save();
    ctx.translate(lerp(260, 540, into), lerp(760, 1000, into));
    ctx.scale(op * (1 - into * 0.8), op * (1 - into * 0.8));
    ctx.fillStyle = "#1e1729";
    rr(ctx, -150, -150, 300, 300, 40);
    ctx.fill();
    ["#d63c4a", "#fff4e2", "#d63c4a"].forEach((c, i) => {
      ctx.fillStyle = c;
      circle(ctx, 0, -20, 80 - i * 26);
      ctx.fill();
    });
    text(ctx, "OBJETIVO", 0, 105, { size: 34, weight: 900, color: C.cream });
    ctx.restore();
  }
  const pp = pop(prog(t, tPre, 0.4));
  if (pp > 0 && into < 1) {
    ctx.save();
    ctx.translate(lerp(820, 540, into), lerp(760, 1000, into));
    ctx.scale(pp * (1 - into * 0.8), pp * (1 - into * 0.8));
    ctx.fillStyle = "#1e1729";
    rr(ctx, -150, -150, 300, 300, 40);
    ctx.fill();
    coin(ctx, -30, -10, 56, 0);
    coin(ctx, 40, -40, 46, 0.5);
    text(ctx, "PRESUPUESTO", 0, 105, { size: 30, weight: 900, color: C.cream });
    ctx.restore();
  }
  // caja IA
  const bp = pop(prog(t, tObj - 0.4, 0.4));
  const bounce = t > tIA ? Math.sin((t - tIA) * 18) * 12 * (1 - prog(t, tIA, 0.6)) : 0;
  ctx.save();
  ctx.translate(540, 1080 + bounce);
  ctx.scale(bp, bp);
  ctx.fillStyle = "#14303a";
  rr(ctx, -170, -110, 340, 220, 34);
  ctx.fill();
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 7;
  ctx.stroke();
  text(ctx, "IA", 0, 4, { size: 100, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW });
  ctx.restore();
  if (t > tIA) glow(ctx, 540, 1080, 400, "rgba(127,230,218,0.6)", 1 - prog(t, tIA, 1));
  // sale el anuncio terminado
  const ap = pop(prog(t, tAd, 0.5));
  if (ap > 0) {
    ctx.save();
    ctx.translate(540, lerp(1080, 720, easeOut(prog(t, tAd, 0.5))));
    ctx.scale(0.62 * ap, 0.62 * ap);
    reel(ctx, 0, 0, 1, t, skinGirl(t, 1), { user: "@tumarca", likes: "120K", glowColor: "rgba(127,230,218,0.5)" });
    ctx.restore();
    pill(ctx, 820, 640, "ENTERO ✓", clamp(prog(t, A("entero") - 0.1, 0.25)), 40, "rgba(20,60,62,0.92)", "#e8fffb");
  }
  ctx.restore();
  // marca escrita como texto, sin logotipo
  title(ctx, "META", W / 2, 420, t, A("meta") - 0.15, { size: 130, color: "#e6efff", glowColor: "rgba(120,170,255,0.9)", out: tObj - 0.3 });
  title(ctx, "SOLO UN OBJETIVO", W / 2, 420, t, tObj, { size: 80, out: tPre });
  title(ctx, "Y UN PRESUPUESTO", W / 2, 420, t, tPre, { size: 80, out: tIA });
  title(ctx, "SU IA HACE EL RESTO", W / 2, 420, t, tIA, { size: 80, color: "#e8fffb", glowColor: TEAL_GLOW });
  guide(ctx, t, 170, 1440, 0.26, "explain", { look: [1, -0.4] });
};

// 14. ¿Esto es legal?
const sLegal = (ctx: Ctx, t: number, lt: number) => {
  const tL = A("legal") - 0.1;
  ctx.save();
  const sh = shake(t, tL + 0.3, 12, 0.4);
  camera(ctx, { zoom: 1.0 + lt * 0.03, x: sh.x, y: sh.y });
  room(ctx, t, "#3a2c3e", "#100a12");
  floor(ctx, 1330, "#1d1420");
  // mazo de juez
  const hit = easeInOut(prog(t, tL, 0.3));
  ctx.save();
  ctx.translate(800, 1000);
  ctx.rotate(-0.9 + hit * 0.9);
  ctx.fillStyle = "#8a5a3a";
  ctx.fillRect(-12, -10, 24, 220);
  rr(ctx, -80, -60, 160, 70, 20);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#6a4430";
  rr(ctx, 700, 1210, 220, 40, 14);
  ctx.fill();
  if (t > tL + 0.3) glow(ctx, 800, 1210, 200, "rgba(244,178,107,0.6)", 1 - prog(t, tL + 0.3, 0.6));
  guide(ctx, t, 380, 1330, 0.55, "shrug", { look: [0.6, -0.4] });
  ctx.restore();
  title(ctx, "¿ESTO ES", W / 2, 400, t, A("esto", 88) - 0.1, { size: 92 });
  title(ctx, "LEGAL?", W / 2, 510, t, tL, { size: 130 });
};

// 15. Las normas: EE. UU., TikTok y Europa
const sLaws = (ctx: Ctx, t: number, lt: number) => {
  const rows: [string, string, number, string][] = [
    ["EE. UU.", "RESEÑAS FALSAS PROHIBIDAS", A("estados") - 0.15, "#ff5a66"],
    ["TIKTOK", "ETIQUETAR LA IA", A("tiktok") - 0.15, "#7fe6da"],
    ["EUROPA", "AVISAR DE LOS DEEPFAKES", A("europa") - 0.15, "#f2c14e"],
  ];
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.006 });
  room(ctx, t, "#2b2138", "#09060c", [540, 900, "rgba(169,155,208,0.25)"]);
  rows.forEach(([who, what, t0, col], i) => {
    const p = easeOut(prog(t, t0, 0.4));
    if (p <= 0) return;
    const y = 640 + i * 230;
    const x = lerp(1400, 560, p);
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(30,22,40,0.92)";
    rr(ctx, -420, -95, 840, 190, 34);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 5;
    ctx.stroke();
    // insignia
    ctx.save();
    ctx.translate(-320, 0);
    if (i === 0) {
      ctx.fillStyle = "#f3ebe0";
      rr(ctx, -60, -42, 120, 84, 8);
      ctx.fill();
      ctx.fillStyle = "#c8343f";
      for (let k = 0; k < 4; k++) ctx.fillRect(-60, -42 + k * 21, 120, 10);
      ctx.fillStyle = "#3b5f93";
      ctx.fillRect(-60, -42, 52, 42);
    } else if (i === 1) {
      ctx.fillStyle = "#1a1220";
      circle(ctx, 0, 0, 56);
      ctx.fill();
      text(ctx, "♪", 0, 2, { size: 70, weight: 900, color: "#fff" });
    } else {
      ctx.fillStyle = "#2c4aa8";
      circle(ctx, 0, 0, 56);
      ctx.fill();
      ctx.fillStyle = "#f2c14e";
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        circle(ctx, Math.cos(a) * 36, Math.sin(a) * 36, 6);
        ctx.fill();
      }
    }
    ctx.restore();
    text(ctx, who, -220, -38, { size: 38, weight: 900, color: col, align: "left", spacing: 0.08 });
    text(ctx, what, -220, 28, { size: 40, weight: 900, color: C.cream, align: "left", maxWidth: 600 });
    ctx.restore();
  });
  stamp(ctx, 820, 560, "PROHIBIDO", t, A("prohibiendo") - 0.1, "#ff5a66", 0.12, 40);
  ctx.restore();
  title(ctx, "LA LEY", W / 2, 400, t, A("bueno") - 0.2, { size: 100 });
};

// 16. La etiqueta... ni la ves
const sLabel = (ctx: Ctx, t: number, lt: number) => {
  const tEt = A("etiqueta", 102) - 0.2;
  const tVes = A("ves") - 0.1;
  ctx.save();
  const zoom = easeInOut(prog(t, tEt, 0.8));
  // zoom hacia la esquina de la etiqueta
  const zz = 1.0 + lt * 0.01 + zoom * 1.6;
  camera(ctx, { zoom: zz, cx: 394, cy: 1226, x: (540 - 394) * zoom, y: (900 - 1226) * zoom });
  room(ctx, t, "#3d2f4a", "#0d0911", [540, 900, "rgba(199,166,234,0.35)"]);
  reel(ctx, 540, 920, 1.55, t, skinGirl(t, 1), { tag: 1 });
  ctx.restore();
  // lupa en primer plano
  const mp = easeOut(prog(t, tEt + 0.4, 0.5));
  if (mp > 0) {
    ctx.strokeStyle = "#ff5a66";
    ctx.lineWidth = 10;
    circle(ctx, 540, 900, 150 * pop(prog(t, tEt + 0.8, 0.4)));
    ctx.stroke();
    magnifier(ctx, lerp(1100, 709, mp), lerp(1500, 1148, mp), 2.0, -0.6);
  }
  title(ctx, "ESA ETIQUETA", W / 2, 400, t, A("problema") - 0.1, { size: 92, out: tVes });
  title(ctx, "¿NI LA VES?", W / 2, 400, t, tVes, { size: 110, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 17. Fíjate bien: la imagen, las manos, los dientes, la voz
const sSpot = (ctx: Ctx, t: number, lt: number) => {
  const tUso = A("uso") - 0.2;
  const checks: [string, number][] = [
    ["LA IMAGEN", A("imagen") - 0.1],
    ["LAS MANOS", A("manos") - 0.1],
    ["LOS DIENTES", A("dientes") - 0.1],
    ["VOZ PERFECTA", A("voz", 111) - 0.1],
  ];
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.008 });
  room(ctx, t, "#2c4a50", "#0b1114", [540, 900, "rgba(127,230,218,0.25)"]);
  // la chica de la crema, grande
  reel(ctx, 710, 930, 1.25, t, shot("ugc2", 0.5), { user: "@ugc.creator" });
  bubble(ctx, 700, 560, "¡LO USO TODOS LOS DÍAS!", pop(prog(t, tUso, 0.4)) * (1 - prog(t, A("fijate") - 0.1, 0.3)), 34);
  // zonas que delatan
  const hp = prog(t, checks[1][1], 0.4);
  if (hp > 0 && t < checks[2][1]) {
    ctx.strokeStyle = "#ff5a66";
    ctx.lineWidth = 8;
    circle(ctx, 815, 1085, 120 * pop(hp));
    ctx.stroke();
    text(ctx, "¿MANOS RARAS?", 760, 1250, { size: 40, weight: 900, color: "#ffe2e2", glowColor: RED_GLOW, alpha: clamp(hp * 2) });
  }
  const dp = prog(t, checks[2][1], 0.4);
  if (dp > 0 && t < checks[3][1]) {
    ctx.strokeStyle = "#ff5a66";
    ctx.lineWidth = 8;
    circle(ctx, 745, 835, 95 * pop(dp));
    ctx.stroke();
    text(ctx, "¿DIENTES PERFECTOS?", 700, 690, { size: 36, weight: 900, color: "#ffe2e2", glowColor: RED_GLOW, alpha: clamp(dp * 2) });
  }
  const vp = prog(t, checks[3][1], 0.4);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = clamp(vp * 2);
    ctx.fillStyle = "rgba(10,6,14,0.75)";
    rr(ctx, 480, 1200, 460, 120, 40);
    ctx.fill();
    waveform(ctx, 710, 1260, 380, 80, t, easeOut(vp), TEAL);
    ctx.restore();
  }
  // lista de comprobación
  checks.forEach(([s, t0], i) => {
    const a = clamp(prog(t, t0, 0.25));
    if (a <= 0) return;
    const y = 700 + i * 150;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(20,14,26,0.85)";
    rr(ctx, 40, y - 55, 310, 110, 30);
    ctx.fill();
    ctx.restore();
    check(ctx, 95, y, 50, clamp(prog(t, t0 + 0.1, 0.3)), "#7fe6da", 10);
    text(ctx, s, 140, y + 2, { size: 30, weight: 900, color: C.cream, align: "left", alpha: a, maxWidth: 200 });
  });
  ctx.restore();
  title(ctx, "LA PRÓXIMA VEZ...", W / 2, 400, t, A("proxima") - 0.1, { size: 84, out: A("fijate") - 0.1 });
  title(ctx, "FÍJATE BIEN", W / 2, 400, t, A("fijate") - 0.05, { size: 104, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 18. ¿Te importa que la persona no exista?
const sQuestion = (ctx: Ctx, t: number, lt: number) => {
  const tSi = A("si", 115.5) - 0.1;
  const tTe = A("importa") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.02 });
  room(ctx, t, "#3b2c3a", "#0e080d", [540, 800, "rgba(244,178,107,0.3)"]);
  floor(ctx, 1330, "#1d1420");
  // encuesta
  const pp = pop(prog(t, tTe + 0.3, 0.45));
  if (pp > 0) {
    ctx.save();
    ctx.translate(540, 760);
    ctx.scale(pp, pp);
    ctx.fillStyle = "rgba(30,22,40,0.95)";
    rr(ctx, -380, -170, 760, 340, 40);
    ctx.fill();
    ctx.strokeStyle = "rgba(244,178,107,0.6)";
    ctx.lineWidth = 4;
    ctx.stroke();
    [["SÍ, ME IMPORTA", "#d63c4a", 0.55], ["NO, ME DA IGUAL", "#14b8bd", 0.45]].forEach(([l, c, v], i) => {
      const y = -70 + i * 140;
      const fill = (v as number) * easeOut(prog(t, tTe + 0.7 + i * 0.1, 1.2));
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      rr(ctx, -330, y - 45, 660, 90, 45);
      ctx.fill();
      ctx.fillStyle = c as string;
      rr(ctx, -330, y - 45, Math.max(90, 660 * fill), 90, 45);
      ctx.fill();
      text(ctx, l as string, -290, y + 2, { size: 38, weight: 900, color: "#fff", align: "left" });
      text(ctx, "?", 290, y + 2, { size: 44, weight: 900, color: "#fff" });
    });
    ctx.restore();
  }
  guide(ctx, t, 540, 1330, 0.48, { armR: 1.8 + Math.sin(t * 2) * 0.05, armL: -0.15 }, { look: [0.3, -0.7] });
  ctx.restore();
  title(ctx, "Y AHORA DIME TÚ", W / 2, 400, t, A("dime") - 0.2, { size: 84, out: tSi });
  title(ctx, "SI TE CONVENCE...", W / 2, 400, t, tSi, { size: 84, out: tTe });
  title(ctx, "¿TE IMPORTA QUE", W / 2, 400, t, tTe, { size: 76 });
  title(ctx, "NO EXISTA?", W / 2, 1110, t, A("exista", 118) - 0.1, { size: 104, color: "#ffe2e2", glowColor: RED_GLOW });
};

// 19. Sígueme (avatar de la cuenta = la mascota)
const sCTA = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("sigueme") - 0.1;
  const tTap = A("perderte") - 0.1;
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
      // avatar: la mascota sobre fondo pastel
      c.save();
      circle(c, w / 2, 170, 95);
      c.fillStyle = vGrad(c, 75, 265, [
        [0, "#fde8d8"],
        [1, "#d6c8f0"],
      ]);
      c.fill();
      c.clip();
      mascot(c, { x: w / 2, y: 268, s: 0.21, t, talk: 0, blink: blinkAt(t, 2), aura: 0, armR: 0.9, armL: -0.15 });
      c.restore();
      c.strokeStyle = "#14d3d6";
      c.lineWidth = 6;
      circle(c, w / 2, 170, 95);
      c.stroke();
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
  { name: "nofilter", from: A("y", 9.5) - 0.35, draw: sNoFilter },
  { name: "shock", from: A("os") - 0.25, draw: sShock },
  { name: "ugc", from: A("se", 19) - 0.3, draw: sUGC },
  { name: "home", from: A("son", 24.5) - 0.25, draw: sHome },
  { name: "vstv", from: A("funcionan") - 0.3, draw: sVsTV },
  { name: "factory", from: A("pues") - 0.3, draw: sFactory },
  { name: "how", from: A("como", 35) - 0.3, draw: sHow },
  { name: "steps", from: A("escribes") - 0.35, draw: sSteps },
  { name: "price", from: A("y", 47.5) - 0.3, draw: sPrice },
  { name: "versions", from: A("y", 58.3) - 0.25, draw: sVersions },
  { name: "aitana", from: A("y", 68) - 0.3, draw: sAitana },
  { name: "meta", from: A("meta") - 0.35, draw: sMeta },
  { name: "legal", from: A("y", 87) - 0.3, draw: sLegal },
  { name: "laws", from: A("bueno") - 0.35, draw: sLaws },
  { name: "label", from: A("el", 101) - 0.3, draw: sLabel },
  { name: "spot", from: A("asi") - 0.3, draw: sSpot },
  { name: "question", from: A("y", 114.5) - 0.3, draw: sQuestion },
  { name: "cta", from: A("sigueme") - 0.3, draw: sCTA },
];
