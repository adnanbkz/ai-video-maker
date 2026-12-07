import {
  C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, glow, layer, lerp, pop, prog, rays, rng, rr, shake, text, title, vGrad,
} from "../kit/core";
import { POSES, blinkAt, figure } from "../kit/chars";
import { building, calendarPage, ground, phone, pill, skyDusk } from "../kit/props";
import { GEST, mascot } from "../kit/mascota";
import { Timing } from "../kit/timing";
import timing from "../waymo.timing.json";
import env from "../waymo.env.json";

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
const ENV = env as number[];
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type Gest = keyof typeof GEST;

// Logos que mandó Adnan (public/logos/*_s.png), precargados en WaymoReel/Thumb
export const LOGOS: Record<string, HTMLImageElement | undefined> = {};
export const LOGO_FILES = { waymo: "logos/waymo_s.png", uber: "logos/uber_s.png", weride: "logos/weride_s.png" };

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

// Cúpula estilo Gran Vía (edificio con cúpula y estatua) en silueta
const dome = (c: Ctx, x: number, y: number, s: number, color: string) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = color;
  c.fillRect(-120, -520, 240, 520);
  c.fillRect(-140, -560, 280, 50);
  c.beginPath();
  c.moveTo(-110, -560);
  c.quadraticCurveTo(-110, -740, 0, -760);
  c.quadraticCurveTo(110, -740, 110, -560);
  c.fill();
  c.fillRect(-14, -820, 28, 70);
  circle(c, 0, -840, 26);
  c.fill();
  c.fillStyle = "rgba(255,200,130,0.55)";
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) c.fillRect(-95 + i * 55, -480 + j * 75, 26, 44);
  c.restore();
};

const madrid = (ctx: Ctx, t: number, dark = 0.25, seed = 3, blur = 7, domeX = 760) =>
  layer(ctx, blur, (c) => {
    skyDusk(c, dark);
    rays(c, 540, 900, t, 1300, 14, 0.06);
    glow(c, 540, 900, 300, "rgba(255,236,200,0.6)");
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
      const bw = 110 + r() * 90;
      const bh = 340 + r() * 300;
      building(c, i * 125 - 30, 1300 - bh, bw, bh + 600, { color: "#3a2d50", cols: 2, rows: 8, seed: i + seed * 10 });
    }
    dome(c, domeX, 1300, 0.85, "#33284a");
  });
const floor = (ctx: Ctx, y = 1400, color = "#1b1422") => ground(ctx, y, color);

// Asfalto con línea discontinua
const road = (ctx: Ctx, y: number, t: number, speed = 0) => {
  ctx.fillStyle = "#1c1621";
  ctx.fillRect(-200, y, W + 400, H - y + 200);
  ctx.fillStyle = "rgba(255,230,190,0.08)";
  ctx.fillRect(-200, y, W + 400, 8);
  ctx.fillStyle = "rgba(255,241,214,0.35)";
  const off = (t * speed) % 160;
  for (let x = -200 - off; x < W + 200; x += 160) ctx.fillRect(x, y + 130, 80, 12);
};

// ---------- props propios del vídeo ----------
type CarOpts = {
  dir?: 1 | -1;
  color?: string;
  driver?: "none" | "person" | "empty";
  driverFace?: "happy" | "neutral" | "worried" | "shock";
  hands?: number; // 0 = manos en el volante, 1 = manos levantadas
  passengers?: number; // 0..1 aparecen en la ventanilla de atrás
  lidar?: number; // 0..1 brillo del sensor del techo
  taxi?: boolean; // taxi de Madrid: franja roja y luz verde
  wheelRot?: number;
  alpha?: number;
};
// Coche eléctrico tipo SUV visto de lado. (x, y) = centro sobre el suelo. s=1 → 580 px de largo
const car = (ctx: Ctx, x: number, y: number, s: number, t: number, o: CarOpts = {}) => {
  const dir = o.dir ?? 1;
  const body = o.color ?? "#f1ece4";
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.translate(x, y);
  ctx.scale(s * dir, s);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // sombra
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, -4, 300, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // cabina
  const cabin = () => {
    ctx.beginPath();
    ctx.moveTo(-250, -190);
    ctx.lineTo(-205, -300);
    ctx.quadraticCurveTo(-195, -318, -170, -318);
    ctx.lineTo(80, -318);
    ctx.quadraticCurveTo(110, -318, 130, -300);
    ctx.lineTo(215, -200);
    ctx.closePath();
  };
  ctx.fillStyle = body;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  cabin();
  ctx.fill();
  ctx.stroke();
  // carrocería
  ctx.beginPath();
  ctx.moveTo(-290, -80);
  ctx.lineTo(-290, -170);
  ctx.quadraticCurveTo(-288, -200, -250, -205);
  ctx.lineTo(200, -210);
  ctx.quadraticCurveTo(280, -200, 296, -150);
  ctx.lineTo(300, -80);
  ctx.quadraticCurveTo(300, -60, 280, -60);
  ctx.lineTo(-270, -60);
  ctx.quadraticCurveTo(-290, -60, -290, -80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // borde de luz cálida arriba
  ctx.strokeStyle = "rgba(255,217,160,0.55)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-180, -330);
  ctx.lineTo(80, -330);
  ctx.stroke();
  if (o.taxi) {
    // franja roja diagonal de los taxis de Madrid
    ctx.save();
    ctx.beginPath();
    ctx.rect(-290, -210, 590, 150);
    ctx.clip();
    ctx.fillStyle = "#c8343f";
    ctx.beginPath();
    ctx.moveTo(-60, -210);
    ctx.lineTo(-10, -210);
    ctx.lineTo(-70, -60);
    ctx.lineTo(-120, -60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // ventanillas
  const glass = "#2a3346";
  ctx.fillStyle = glass;
  ctx.beginPath(); // trasera
  ctx.moveTo(-222, -205);
  ctx.lineTo(-188, -292);
  ctx.lineTo(-60, -292);
  ctx.lineTo(-60, -205);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); // delantera
  ctx.moveTo(-38, -205);
  ctx.lineTo(-38, -292);
  ctx.lineTo(72, -292);
  ctx.quadraticCurveTo(92, -292, 106, -278);
  ctx.lineTo(180, -205);
  ctx.closePath();
  ctx.fill();
  // ocupantes (recortados por la ventanilla)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-222, -205);
  ctx.lineTo(-188, -292);
  ctx.lineTo(-60, -292);
  ctx.lineTo(-60, -205);
  ctx.moveTo(-38, -205);
  ctx.lineTo(-38, -292);
  ctx.lineTo(72, -292);
  ctx.lineTo(180, -205);
  ctx.closePath();
  ctx.clip();
  // volante
  ctx.strokeStyle = "#0b0d14";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(70, -232, 12, 34, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  if (o.driver === "person") {
    const hp = o.hands ?? 0;
    ctx.fillStyle = C.ink;
    circle(ctx, 18, -262, 26);
    ctx.fill();
    ctx.fillRect(-4, -240, 44, 60);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(30, -228);
    ctx.lineTo(lerp(66, 50, hp), lerp(-226, -262, hp));
    ctx.stroke();
    ctx.fillStyle = C.cream;
    circle(ctx, 30, -268, 4);
    ctx.fill();
  }
  const pas = o.passengers ?? 0;
  if (pas > 0) {
    ctx.fillStyle = C.ink;
    for (const [px, d] of [
      [-160, 0],
      [-100, 0.15],
    ] as [number, number][]) {
      const k = pop(clamp((pas - d) / 0.85));
      if (k <= 0) continue;
      circle(ctx, px, -255 + (1 - k) * 60, 24);
      ctx.fill();
      ctx.fillRect(px - 20, -236 + (1 - k) * 60, 40, 40);
    }
  }
  ctx.restore();
  // reflejo en el cristal
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -215);
  ctx.lineTo(60, -280);
  ctx.moveTo(-170, -215);
  ctx.lineTo(-140, -270);
  ctx.stroke();
  // pilar y manilla
  ctx.fillStyle = body;
  ctx.fillRect(-60, -296, 22, 92);
  ctx.fillStyle = "#b9b1a6";
  rr(ctx, -150, -175, 40, 10, 5);
  ctx.fill();
  rr(ctx, 30, -175, 40, 10, 5);
  ctx.fill();
  // luces
  ctx.fillStyle = "#fff6d8";
  rr(ctx, 270, -175, 26, 20, 8);
  ctx.fill();
  glow(ctx, 300, -165, 70, "rgba(255,240,200,0.8)");
  ctx.fillStyle = "#e0414e";
  rr(ctx, -292, -175, 16, 26, 6);
  ctx.fill();
  // sensores: cúpula LiDAR en el techo y cámaras laterales
  const ld = o.lidar ?? 0.5;
  if (!o.taxi) {
    ctx.fillStyle = C.ink;
    rr(ctx, -110, -340, 90, 24, 8);
    ctx.fill();
    ctx.fillStyle = "#23293a";
    rr(ctx, -95, -386, 60, 50, 14);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = `rgba(127,230,218,${0.4 + 0.6 * ld})`;
    rr(ctx, -90, -368, 50, 12, 6);
    ctx.fill();
    if (ld > 0.1) glow(ctx, -65, -362, 80, TEAL_GLOW, ld * 0.7);
    ctx.fillStyle = "#23293a";
    rr(ctx, 120, -228, 30, 22, 6);
    ctx.fill();
  } else {
    // luz verde de libre
    ctx.fillStyle = C.ink;
    rr(ctx, -20, -342, 60, 26, 8);
    ctx.fill();
    ctx.fillStyle = "#4fe07a";
    circle(ctx, 10, -330, 9);
    ctx.fill();
    glow(ctx, 10, -330, 50, "rgba(80,230,120,0.9)", 0.8);
  }
  // ruedas
  const wr = o.wheelRot ?? 0;
  for (const wx of [-175, 180]) {
    ctx.fillStyle = C.ink;
    circle(ctx, wx, -60, 64);
    ctx.fill();
    ctx.fillStyle = "#4a4552";
    circle(ctx, wx, -60, 36);
    ctx.fill();
    ctx.strokeStyle = "#8d8696";
    ctx.lineWidth = 7;
    for (let k = 0; k < 5; k++) {
      const a = wr + (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(wx, -60);
      ctx.lineTo(wx + Math.cos(a) * 32, -60 + Math.sin(a) * 32);
      ctx.stroke();
    }
  }
  ctx.restore();
};
// Posición (lienzo) de la cúpula LiDAR y del morro
const lidarPos = (x: number, y: number, s: number, dir = 1): [number, number] => [x - 65 * s * dir, y - 372 * s];
const nosePos = (x: number, y: number, s: number, dir = 1): [number, number] => [x + 300 * s * dir, y - 160 * s];

// Ambulancia (furgón) de lado
const ambulance = (ctx: Ctx, x: number, y: number, s: number, t: number, wr: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, -4, 300, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4efe6";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-280, -60);
  ctx.lineTo(-280, -380);
  ctx.lineTo(150, -380);
  ctx.lineTo(240, -250);
  ctx.lineTo(290, -230);
  ctx.lineTo(290, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-274, -200, 558, 34);
  ctx.fillStyle = "#c8343f";
  ctx.fillRect(-274, -166, 558, 20);
  ctx.fillStyle = "#2a3346";
  ctx.beginPath();
  ctx.moveTo(160, -360);
  ctx.lineTo(225, -262);
  ctx.lineTo(160, -262);
  ctx.closePath();
  ctx.fill();
  // cruz
  ctx.fillStyle = "#c8343f";
  ctx.fillRect(-90, -330, 30, 90);
  ctx.fillRect(-120, -300, 90, 30);
  // luces azules
  const on = Math.sin(t * 18) > 0;
  ctx.fillStyle = on ? "#5aa8ff" : "#2c4a8a";
  rr(ctx, -40, -410, 70, 30, 8);
  ctx.fill();
  ctx.fillStyle = !on ? "#5aa8ff" : "#2c4a8a";
  rr(ctx, 60, -410, 70, 30, 8);
  ctx.fill();
  glow(ctx, on ? -5 : 95, -400, 160, "rgba(90,160,255,0.95)", 1);
  for (const wx of [-170, 170]) {
    ctx.fillStyle = C.ink;
    circle(ctx, wx, -60, 62);
    ctx.fill();
    ctx.fillStyle = "#4a4552";
    circle(ctx, wx, -60, 34);
    ctx.fill();
    ctx.strokeStyle = "#8d8696";
    ctx.lineWidth = 7;
    for (let k = 0; k < 5; k++) {
      const a = wr + (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(wx, -60);
      ctx.lineTo(wx + Math.cos(a) * 30, -60 + Math.sin(a) * 30);
      ctx.stroke();
    }
  }
  ctx.restore();
};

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

// Barrido LiDAR: rayos que giran desde la cúpula y puntos donde chocan
const lidarSweep = (ctx: Ctx, x: number, y: number, t: number, a: number, len = 620) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const n = 28;
  for (let i = 0; i < n; i++) {
    const ang = Math.PI + (i / (n - 1)) * Math.PI; // semicírculo superior... y hacia los lados
    const sweep = 0.5 + 0.5 * Math.sin(t * 5 - i * 0.5);
    const l = len * (0.55 + 0.45 * ((i * 37) % 11) / 11);
    const ex = x + Math.cos(ang) * l;
    const ey = y + Math.sin(ang) * l * 0.55 + l * 0.35;
    ctx.strokeStyle = `rgba(127,230,218,${(0.12 + 0.35 * sweep) * a})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = `rgba(190,255,245,${(0.4 + 0.6 * sweep) * a})`;
    circle(ctx, ex, ey, 6);
    ctx.fill();
  }
  ctx.restore();
};

// Cono de visión de la cámara
const camCone = (ctx: Ctx, x: number, y: number, dir: number, a: number, len = 520, color = "244,178,107") => {
  if (a <= 0) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, len);
  g.addColorStop(0, `rgba(${color},${0.45 * a})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dir * len, y - len * 0.42);
  ctx.lineTo(x + dir * len, y + len * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// Semáforo
const trafficLight = (ctx: Ctx, x: number, y: number, s: number, state: "red" | "amber" | "green") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -420);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  rr(ctx, -45, -600, 90, 220, 20);
  ctx.fill();
  const cols = { red: "#ff4d5a", amber: "#ffb340", green: "#4fe07a" };
  (["red", "amber", "green"] as const).forEach((k, i) => {
    const on = k === state;
    ctx.fillStyle = on ? cols[k] : "#2b2430";
    circle(ctx, 0, -562 + i * 70, 26);
    ctx.fill();
    if (on) glow(ctx, 0, -562 + i * 70, 90, cols[k], 0.9);
  });
  ctx.restore();
};

// Tarjeta blanca con un logo dentro
const logoCard = (ctx: Ctx, key: keyof typeof LOGO_FILES, x: number, y: number, w: number, h: number, a: number, rot = 0) => {
  if (a <= 0) return;
  const k = pop(clamp(a));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.globalAlpha = clamp(a * 1.5);
  glow(ctx, 0, 0, w * 0.8, "rgba(255,230,190,0.35)");
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -w / 2 + 10, -h / 2 + 14, w, h, 30);
  ctx.fill();
  ctx.fillStyle = "#fbf7f0";
  rr(ctx, -w / 2, -h / 2, w, h, 30);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,178,107,0.8)";
  ctx.lineWidth = 4;
  ctx.stroke();
  const img = LOGOS[key];
  if (img) {
    const pad = 0.16;
    const sc = Math.min((w * (1 - pad * 2)) / img.width, (h * (1 - pad * 2)) / img.height);
    ctx.drawImage(img, (-img.width * sc) / 2, (-img.height * sc) / 2, img.width * sc, img.height * sc);
  }
  ctx.restore();
};

// Chip de IA
const chip = (ctx: Ctx, x: number, y: number, s: number, t: number, a = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  glow(ctx, 0, 0, 260, TEAL_GLOW, 0.5 * a + 0.2 * Math.sin(t * 4) * a);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  for (let i = -2; i <= 2; i++) {
    for (const [dx, dy] of [
      [i * 40, -130],
      [i * 40, 130],
      [-130, i * 40],
      [130, i * 40],
    ]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.75, dy * 0.75);
      ctx.lineTo(dx, dy);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#1d2a33";
  rr(ctx, -105, -105, 210, 210, 26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#123b3d";
  rr(ctx, -75, -75, 150, 150, 18);
  ctx.fill();
  text(ctx, "IA", 0, 4, { size: 86, weight: 900, color: TEAL, glowColor: TEAL_GLOW, glowBlur: 24 });
  ctx.restore();
};

// Flujo de puntos entre dos puntos
const flow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, p: number, t: number, color = TEAL, lw = 8) => {
  if (p <= 0) return;
  const xe = lerp(x0, x1, p);
  const ye = lerp(y0, y1, p);
  ctx.save();
  ctx.strokeStyle = "rgba(127,230,218,0.35)";
  ctx.lineWidth = lw;
  ctx.setLineDash([2, 22]);
  ctx.lineDashOffset = -t * 120;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(xe, ye);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = color;
  circle(ctx, xe, ye, lw);
  ctx.fill();
};

// Botón de decisión
const decision = (ctx: Ctx, x: number, y: number, label: string, color: string, a: number, lit: number) => {
  if (a <= 0) return;
  const k = pop(clamp(a));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k * (1 + 0.08 * lit), k * (1 + 0.08 * lit));
  if (lit > 0) glow(ctx, 0, 0, 220, color, lit * 0.8);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -140 + 6, -55 + 10, 280, 110, 55);
  ctx.fill();
  ctx.fillStyle = lit > 0.5 ? color : "#2b2138";
  rr(ctx, -140, -55, 280, 110, 55);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x, y + 3, { size: 46 * k, weight: 900, color: lit > 0.5 ? C.ink : C.cream, alpha: clamp(a * 1.5) });
};

// Comentario tipo Instagram
const comment = (ctx: Ctx, x: number, y: number, s: string, a: number, color = "#2c2340") => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(a * 1.5);
  ctx.font = "800 40px Montserrat";
  const w = ctx.measureText(s).width + 110;
  ctx.translate(0, (1 - a) * 40);
  ctx.fillStyle = color;
  rr(ctx, x - w / 2, y - 45, w, 90, 45);
  ctx.fill();
  ctx.fillStyle = "#7fe6da";
  circle(ctx, x - w / 2 + 45, y, 22);
  ctx.fill();
  ctx.restore();
  text(ctx, s, x + 30, y + (1 - a) * 40 + 2, { size: 40, weight: 800, color: C.cream, alpha: clamp(a * 1.5) });
};

// Icono de micrófono
const micIcon = (ctx: Ctx, x: number, y: number, s: number, lit: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (lit > 0) glow(ctx, 0, 0, 160, TEAL_GLOW, lit * 0.8);
  ctx.fillStyle = "#1d2a33";
  circle(ctx, 0, 0, 78);
  ctx.fill();
  ctx.strokeStyle = lit > 0.5 ? TEAL : C.cream;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = lit > 0.5 ? TEAL : C.cream;
  rr(ctx, -18, -48, 36, 62, 18);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.moveTo(0, 32);
  ctx.lineTo(0, 48);
  ctx.moveTo(-18, 48);
  ctx.lineTo(18, 48);
  ctx.stroke();
  ctx.restore();
};

const numES = (n: number) => Math.round(n).toLocaleString("es-ES").replace(/,/g, ".");

// ================= ESCENAS =================

// 1. Gancho: paras un taxi... y no hay nadie al volante
const sHook = (ctx: Ctx, t: number, lt: number) => {
  const tTaxi = A("taxi") - 0.2;
  const tNadie = A("nadie") - 0.1;
  const arrive = easeOut(prog(t, 0.5, 2.3));
  const cx = lerp(1500, 600, arrive);
  const zoomIn = easeInOut(prog(t, tNadie - 0.25, 0.7));
  const sh = shake(t, tNadie, 12, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 + zoomIn * 0.55, x: sh.x + (540 - 670) * zoomIn, y: sh.y + (980 - 1115) * zoomIn, cx: 670, cy: 1115 });
  madrid(ctx, t, 0.3, 3);
  road(ctx, 1360, t);
  // farola
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(990, 1360);
  ctx.lineTo(990, 820);
  ctx.lineTo(940, 800);
  ctx.stroke();
  glow(ctx, 940, 810, 200, "rgba(255,210,150,0.7)");
  // persona que para el taxi
  const hail = t > tTaxi;
  figure(ctx, {
    x: 170,
    y: 1186,
    s: 1,
    dir: 1,
    pose: hail ? { ...POSES.stand, armF: [2.7 + Math.sin(t * 7) * 0.12, 0.3] } : POSES.stand,
    face: t > tNadie ? "shock" : "happy",
    outfit: { kind: "scarf", color: "#e8893a" },
    blink: blinkAt(t, 2),
  });
  car(ctx, cx, 1365, 1.0, t, { driver: "empty", lidar: 0.6 + 0.4 * Math.sin(t * 4), wheelRot: -cx / 64 });
  ctx.restore();
  if (t > tNadie) {
    const k = pop(prog(t, tNadie + 0.15, 0.35));
    ctx.save();
    ctx.translate(780, 760);
    ctx.rotate(0.08);
    ctx.scale(k, k);
    text(ctx, "?", 0, 0, { size: 220, weight: 900, color: TEAL, glowColor: TEAL_GLOW, glowBlur: 30, stroke: C.ink, strokeWidth: 16 });
    ctx.restore();
  }
  dust(ctx, t, 1, 20);
  title(ctx, "PARAS UN TAXI", W / 2, 400, t, A("imagina") - 0.1, { size: 92, out: tNadie - 0.35 });
  title(ctx, "EN MADRID...", W / 2, 510, t, A("madrid") - 0.1, { size: 84, out: tNadie - 0.35 });
  title(ctx, "¡Y NO HAY NADIE", W / 2, 400, t, tNadie - 0.05, { size: 88 });
  title(ctx, "AL VOLANTE!", W / 2, 510, t, A("volante") - 0.1, { size: 104, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 2. Waymo ya rueda por Madrid
const sWaymo = (ctx: Ctx, t: number, lt: number) => {
  const tW = A("waymo") - 0.15;
  const tRodar = A("rodar") - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.0 + lt * 0.02 });
  madrid(ctx, t, 0.28, 7, 7, 300);
  road(ctx, 1380, t, 300);
  const cx = lerp(-400, 1500, ((lt * 0.16) % 1));
  car(ctx, 540 + Math.sin(lt * 0.8) * 30, 1385, 0.95, t, { driver: "empty", lidar: 0.8, wheelRot: t * 6 });
  lidarSweep(ctx, ...lidarPos(540 + Math.sin(lt * 0.8) * 30, 1385, 0.95), t, prog(t, tW, 0.6) * 0.8, 560);
  void cx;
  logoCard(ctx, "waymo", 540, 800, 420, 300, prog(t, tW, 0.45), -0.04);
  pill(ctx, 830, 960, "DE GOOGLE", prog(t, A("google") - 0.1, 0.3), 36, "rgba(30,60,120,0.92)");
  guide(ctx, t, 930, 1330, 0.28, "point", { dir: -1, look: [-0.6, -0.4], enter: A("taxis") - 0.3 });
  ctx.restore();
  dust(ctx, t, 2, 20);
  title(ctx, "YA NO ES", W / 2, 400, t, A("ya") - 0.05, { size: 88, out: tRodar - 0.2 });
  title(ctx, "CIENCIA FICCIÓN", W / 2, 510, t, A("ciencia") - 0.1, { size: 92, color: "#e8fffb", glowColor: TEAL_GLOW, out: tRodar - 0.2 });
  title(ctx, "YA RUEDA", W / 2, 400, t, tRodar, { size: 96 });
  title(ctx, "POR MADRID", W / 2, 510, t, A("madrid", 11) - 0.1, { size: 104, color: "#ffe9c2" });
};

// 3. De momento con conductor de seguridad; pasajeros en 2027
const sSafety = (ctx: Ctx, t: number, lt: number) => {
  const tP = A("persona") - 0.2;
  const tPlan = A("plan") - 0.2;
  const tPas = A("pasajeros") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.02 });
  madrid(ctx, t, 0.35, 11, 9, 820);
  road(ctx, 1400, t, 180);
  car(ctx, 520, 1420, 1.45, t, {
    driver: "person",
    hands: 0.5 + 0.5 * Math.sin(t * 2),
    passengers: prog(t, tPas, 0.8),
    lidar: 0.7,
    wheelRot: t * 4,
  });
  pill(ctx, 540, 760, "CONDUCTOR DE SEGURIDAD", prog(t, tP, 0.35) * (1 - prog(t, tPlan, 0.25)), 40, "rgba(150,90,30,0.92)");
  calendarPage(ctx, 840, 820, 0.8 * pop(prog(t, A("2027") - 0.2, 0.45)), "PASAJEROS", "2027", 0.07);
  ctx.restore();
  dust(ctx, t, 3, 20);
  title(ctx, "DE MOMENTO,", W / 2, 400, t, A("de", 12) - 0.05, { size: 88, out: tPlan - 0.1 });
  title(ctx, "CON CONDUCTOR", W / 2, 510, t, tP, { size: 84, out: tPlan - 0.1 });
  title(ctx, "EL PLAN:", W / 2, 400, t, tPlan, { size: 84 });
  title(ctx, "LLEVAR PASAJEROS", W / 2, 510, t, A("llevar") - 0.1, { size: 82, color: "#ffe9c2" });
};

// 4. ¿Cómo ve la calle? Láser, cámaras y radar
const sSensors = (ctx: Ctx, t: number, lt: number) => {
  const tL = A("laser") - 0.15;
  const tC = A("camaras") - 0.15;
  const tR = A("radar") - 0.15;
  const [cx, cy, cs] = [470, 1330, 1.05];
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  room(ctx, "#2f2840", "#0c0912", [520, 950, "rgba(127,230,218,0.15)"]);
  layer(ctx, 6, (c) => {
    for (let i = 0; i < 7; i++) building(c, i * 160 - 40, 760 + (i % 3) * 60, 140, 700, { color: "#2a2238", cols: 2, rows: 7, seed: i + 70 });
  });
  road(ctx, 1330, t);
  trafficLight(ctx, 960, 1330, 0.9, t < tC + 1.2 ? "red" : "green");
  figure(ctx, { x: 95, y: 1160, s: 0.95, dir: 1, pose: POSES.stand, face: "neutral", outfit: { kind: "hoodie", color: "#3a5f93" }, blink: blinkAt(t, 5) });
  // radar: ondas desde el parachoques
  const nr = nosePos(cx, cy, cs);
  waves(ctx, nr[0], nr[1] + 40, t, { n: 4, maxR: 420, speed: 1.1, color: "200,170,255", lw: 10, arcs: [[-0.6, 0.6]], alpha: prog(t, tR, 0.4) });
  // cámaras: cono hacia delante
  camCone(ctx, cx + 135 * cs, cy - 218 * cs, 1, prog(t, tC, 0.4), 560);
  car(ctx, cx, cy, cs, t, { driver: "empty", lidar: 0.4 + 0.6 * prog(t, tL, 0.3) });
  lidarSweep(ctx, ...lidarPos(cx, cy, cs), t, prog(t, tL, 0.4), 640);
  // etiquetas
  const row = (y: number, a: string, b: string, t0: number, col: string) => {
    const p = pop(prog(t, t0, 0.4));
    if (p <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(p * 1.5);
    ctx.fillStyle = "rgba(20,14,26,0.85)";
    rr(ctx, 110 + (1 - p) * -80, y - 52, 860, 104, 52);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
    text(ctx, a, 160, y + 2, { size: 48, weight: 900, color: col, align: "left", alpha: clamp(p * 1.5) });
    text(ctx, b, 930, y + 2, { size: 34, weight: 700, color: C.cream, align: "right", alpha: clamp(p * 1.5) });
  };
  row(660, "LÁSER", "mide distancias", tL, TEAL);
  row(780, "CÁMARAS", "semáforos y señales", tC, C.warm);
  row(900, "RADAR", "velocidad", tR, "#c8aaff");
  ctx.restore();
  dust(ctx, t, 4, 20, "190,255,245");
  title(ctx, "¿CÓMO VE", W / 2, 400, t, A("como", 20) - 0.1, { size: 96 });
  title(ctx, "LA CALLE?", W / 2, 510, t, A("calle") - 0.15, { size: 104, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 5. Hasta oye las sirenas
const sSiren = (ctx: Ctx, t: number, lt: number) => {
  const tM = A("microfonos") - 0.2;
  const tS = A("sirena") - 0.3;
  const amb = easeOut(prog(t, tS - 0.4, 1.6));
  const ax = lerp(-500, 240, amb);
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt * 0.02 });
  madrid(ctx, t, 0.45, 13, 8, 540);
  road(ctx, 1380, t);
  // la ambulancia tiñe la escena de azul
  if (amb > 0) glow(ctx, ax, 1000, 700, "rgba(70,130,255,0.5)", (0.5 + 0.5 * Math.sin(t * 18)) * clamp(amb * 2));
  const yield_ = easeInOut(prog(t, tS + 0.6, 0.9));
  car(ctx, 800 + yield_ * 120, 1390 + yield_ * 40, 0.8, t, { driver: "empty", lidar: 0.8, dir: -1 });
  ambulance(ctx, ax, 1390, 0.8, t, -ax / 60);
  if (amb > 0) waves(ctx, ax + 30, 1060, t, { n: 4, maxR: 520, speed: 1.4, color: "120,170,255", lw: 12, arcs: [[-0.7, 0.7]], alpha: clamp(amb * 2) });
  micIcon(ctx, 820, 880, pop(prog(t, tM, 0.4)), clamp((t - tS) * 3));
  ctx.restore();
  dust(ctx, t, 5, 20);
  title(ctx, "HASTA OYE", W / 2, 400, t, A("hasta") - 0.1, { size: 96 });
  title(ctx, "LAS SIRENAS", W / 2, 510, t, tS, { size: 100, color: "#dfe9ff", glowColor: "rgba(90,150,255,0.9)" });
};

// 6. La IA junta todo y decide: frenar, girar o esperar
const sBrain = (ctx: Ctx, t: number, lt: number) => {
  const tJ = A("junta") - 0.2;
  const tD = A("decide") - 0.15;
  const [chx, chy] = [540, 900];
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.02 });
  room(ctx, "#22303a", "#090c10", [540, 900, "rgba(127,230,218,0.25)"]);
  rays(ctx, chx, chy, t, 1200, 16, 0.07, "160,255,240");
  const ins: [string, number, number, string][] = [
    ["LÁSER", 230, 660, TEAL],
    ["CÁMARAS", 840, 660, C.warm],
    ["RADAR", 230, 1130, "#c8aaff"],
    ["MICRÓFONO", 820, 1130, "#9fc3ff"],
  ];
  ins.forEach(([l, x, y, col], i) => {
    const a = prog(t, A("inteligencia") - 0.1 + i * 0.15, 0.3);
    pill(ctx, x, y, l, a, 32, "rgba(20,14,26,0.9)", col);
    flow(ctx, x, y, chx, chy, easeInOut(prog(t, tJ + i * 0.1, 0.8)), t);
  });
  chip(ctx, chx, chy, pop(prog(t, A("inteligencia") - 0.2, 0.5)), t);
  const opts: [string, string, number][] = [
    ["FRENAR", "#ff5a66", A("frenar") - 0.1],
    ["GIRAR", "#ffb340", A("girar") - 0.1],
    ["ESPERAR", TEAL, A("esperar") - 0.1],
  ];
  opts.forEach(([l, col, t0], i) => {
    const lit = clamp((t - t0) * 6) * (1 - clamp((t - (opts[i + 1]?.[2] ?? 99)) * 4)) + (i === 2 ? 0 : 0);
    decision(ctx, 220 + i * 320, 1290, l, col, prog(t, tD + i * 0.12, 0.35), lit);
  });
  ctx.restore();
  dust(ctx, t, 6, 25, "190,255,245");
  title(ctx, "LA IA LO JUNTA", W / 2, 400, t, A("inteligencia") - 0.1, { size: 86, color: "#e8fffb", glowColor: TEAL_GLOW });
  title(ctx, "Y DECIDE AL INSTANTE", W / 2, 505, t, tD, { size: 70 });
};

// 7. Aprendió con 30 millones de km reales... y miles de millones simulados
const sTrain = (ctx: Ctx, t: number, lt: number) => {
  const t30 = A("treinta") - 0.15;
  const tMiles = A("miles") - 0.2;
  const sim = easeInOut(prog(t, tMiles, 0.6));
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  room(ctx, "#33283f", "#0d0912");
  // mapa de carreteras con el coche dando vueltas
  ctx.save();
  ctx.globalAlpha = 1 - sim * 0.85;
  ctx.strokeStyle = "rgba(255,230,190,0.25)";
  ctx.lineWidth = 16;
  const r = rng(4);
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-50, 620 + i * 130 + r() * 40);
    ctx.bezierCurveTo(300, 560 + i * 140, 700, 760 + i * 90, 1130, 640 + i * 120);
    ctx.stroke();
  }
  ctx.restore();
  // rejilla de simulación
  if (sim > 0) {
    ctx.save();
    ctx.globalAlpha = sim;
    ctx.strokeStyle = "rgba(127,230,218,0.45)";
    ctx.lineWidth = 3;
    const hor = 960;
    for (let i = 0; i < 14; i++) {
      const y = hor + Math.pow(i / 13, 2) * 900;
      ctx.beginPath();
      ctx.moveTo(-100, y);
      ctx.lineTo(W + 100, y);
      ctx.stroke();
    }
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(540 + i * 30, hor);
      ctx.lineTo(540 + i * 260, H);
      ctx.stroke();
    }
    // muchos coches fantasma
    const rr2 = rng(9);
    for (let i = 0; i < 18; i++) {
      const lane = rr2();
      const sp = 0.2 + rr2() * 0.5;
      const ph = 0.25 + 0.75 * ((rr2() + t * sp) % 1);
      const y = hor + Math.pow(ph, 2) * 900;
      const x = 540 + (lane - 0.5) * 2 * (60 + Math.pow(ph, 2) * 600);
      car(ctx, x, y, 0.08 + ph * 0.35, t, { alpha: 0.75 * sim, color: "#7fe6da", lidar: 1, driver: "empty" });
    }
    ctx.restore();
  }
  // contador
  const n = 30_000_000 * easeOut(prog(t, t30, 1.6));
  const cA = clamp(prog(t, t30 - 0.2, 0.3));
  ctx.save();
  ctx.globalAlpha = cA;
  ctx.fillStyle = "rgba(20,14,26,0.85)";
  rr(ctx, 110, 640, 860, 250, 40);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,178,107,0.7)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  text(ctx, numES(n), W / 2, 735, { size: 120, weight: 900, color: C.cream, glowColor: "rgba(244,178,107,0.8)", glowBlur: 26, alpha: cA });
  text(ctx, "KM REALES", W / 2, 835, { size: 48, weight: 800, color: C.warm, alpha: cA, spacing: 0.1 });
  const sA = pop(prog(t, tMiles + 0.1, 0.45));
  if (sA > 0) {
    ctx.save();
    ctx.translate(W / 2, 1000);
    ctx.fillStyle = "rgba(12,30,34,0.85)";
    rr(ctx, -470, -62, 940, 124, 62);
    ctx.fill();
    ctx.scale(sA, sA);
    text(ctx, "+ MILES DE MILLONES", 0, 0, { size: 74, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW, glowBlur: 30, stroke: C.ink, strokeWidth: 10 });
    ctx.restore();
    pill(ctx, W / 2, 1140, "EN SIMULACIÓN", prog(t, A("simulacion") - 0.15, 0.3), 44, "rgba(15,60,62,0.92)", TEAL);
  }
  if (sim < 1) car(ctx, lerp(-300, 1400, ((lt * 0.22) % 1)), 1380, 0.55, t, { driver: "empty", lidar: 0.8, wheelRot: t * 8, alpha: 1 - sim });
  ctx.restore();
  dust(ctx, t, 7, 20, "190,255,245");
  title(ctx, "PARA APRENDER", W / 2, 400, t, A("para", 41) - 0.05, { size: 92 });
  title(ctx, "RECORRIÓ...", W / 2, 510, t, A("recorrio") - 0.1, { size: 84, color: "#ffe9c2" });
};

// 8. ¿Es seguro? 68 % menos accidentes (IIHS, 4 ciudades de EE. UU.)
const sStats = (ctx: Ctx, t: number, lt: number) => {
  const tCity = A("cuatro") - 0.2;
  const tBars = A("dice") - 0.2;
  const t68 = A("68") - 0.15;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.012 });
  room(ctx, "#352a42", "#0d0912");
  const cities = ["SAN FRANCISCO", "PHOENIX", "LOS ÁNGELES", "AUSTIN"];
  cities.forEach((c, i) => pill(ctx, i % 2 ? 760 : 320, 560 + Math.floor(i / 2) * 85, c, prog(t, tCity + i * 0.15, 0.3), 32));
  // barras
  const base = 1230;
  const maxH = 420;
  const g = easeOut(prog(t, tBars, 0.9));
  const bar = (x: number, v: number, label: string, col: string, glowC: string) => {
    const h = maxH * (v / 4.06) * g;
    if (g <= 0) return;
    glow(ctx, x, base - h / 2, 200, glowC, 0.4 * g);
    ctx.fillStyle = col;
    rr(ctx, x - 110, base - h, 220, h, 22);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    ctx.stroke();
    text(ctx, v.toFixed(2).replace(".", ","), x, base - h - 50, { size: 58, weight: 900, color: C.cream, alpha: g });
    text(ctx, label, x, base + 50, { size: 44, weight: 900, color: col, alpha: g });
  };
  bar(330, 4.06, "HUMANOS", "#e0414e", "rgba(230,70,80,0.8)");
  bar(750, 1.28, "WAYMO", TEAL, TEAL_GLOW);
  text(ctx, "accidentes por millón de millas · IIHS", W / 2, 1335, { size: 28, weight: 700, color: "#bfb1cf", alpha: g });
  guide(ctx, t, 540, 1330, 0.4, "shrug", { look: [0, -0.3], alpha: 1 - prog(t, tBars - 0.3, 0.3) });
  // sello -68%
  const k = pop(prog(t, t68, 0.35));
  if (k > 0) {
    ctx.save();
    ctx.translate(760, 930);
    ctx.rotate(-0.1);
    ctx.scale(k, k);
    text(ctx, "−68%", 0, 0, { size: 150, weight: 900, color: "#e8fffb", glowColor: TEAL_GLOW, glowBlur: 34, stroke: C.ink, strokeWidth: 18 });
    ctx.restore();
  }
  ctx.restore();
  dust(ctx, t, 8, 20);
  title(ctx, "¿Y ES SEGURO?", W / 2, 420, t, A("y", 47.5) - 0.05, { size: 100 });
};

// 9. No viene solo: Uber y WeRide
const sRivals = (ctx: Ctx, t: number, lt: number) => {
  const tU = A("uber") - 0.15;
  const tWR = A("weride") - 0.1;
  const shift = easeInOut(prog(t, tU - 0.4, 0.5));
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.015 });
  madrid(ctx, t, 0.3, 17, 8, 900);
  road(ctx, 1400, t, 120);
  logoCard(ctx, "waymo", 540, lerp(820, 700, shift), lerp(400, 300, shift), lerp(290, 210, shift), 1, -0.03);
  logoCard(ctx, "uber", 300, 960, 340, 150, prog(t, tU, 0.4), 0.04);
  logoCard(ctx, "weride", 780, 960, 380, 150, prog(t, tWR, 0.4), -0.04);
  // tres coches en fila
  const lane = (i: number, t0: number) => {
    const p = easeOut(prog(t, t0, 1.2));
    return lerp(1500 + i * 300, 210 + i * 330, p);
  };
  car(ctx, lane(0, A("no", 57.5) - 0.2), 1405, 0.5, t, { driver: "empty", lidar: 0.9, wheelRot: t * 8 });
  car(ctx, lane(1, tU), 1405, 0.5, t, { driver: "empty", lidar: 0.9, color: "#e9e9ef", wheelRot: t * 8 });
  car(ctx, lane(2, tWR), 1405, 0.5, t, { driver: "empty", lidar: 0.9, color: "#e6f2f2", wheelRot: t * 8 });
  ctx.restore();
  dust(ctx, t, 9, 20);
  title(ctx, "NO VIENE SOLO", W / 2, 400, t, A("no", 57.5) - 0.1, { size: 96 });
  title(ctx, "ROBOTAXIS EN MADRID", W / 2, 1130, t, A("robotaxis") - 0.15, { size: 66, color: "#ffe9c2" });
};

// 10. ¿Y el sector del taxi?
const sTaxi = (ctx: Ctx, t: number, lt: number) => {
  const tS = A("sector") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt * 0.02 });
  madrid(ctx, t, 0.4, 21, 9, 250);
  // robotaxi pasando al fondo (desenfocado)
  layer(ctx, 6, (c) => car(c, lerp(1400, -300, prog(t, A("creo") - 0.2, 2.4)), 1300, 0.45, t, { driver: "empty", lidar: 1, wheelRot: t * 8 }), 0.85);
  road(ctx, 1400, t);
  car(ctx, 540, 1420, 1.0, t, { taxi: true, driver: "none" });
  figure(ctx, {
    x: 180,
    y: 1246,
    s: 1.05,
    dir: 1,
    pose: { ...POSES.stand, armF: [0.5, 1.6], headTilt: 0.15 },
    face: t > tS ? "worried" : "neutral",
    outfit: { kind: "cap", color: "#2f4a7a" },
    blink: blinkAt(t, 6),
  });
  guide(ctx, t, 950, 1420, 0.24, "shrug", { dir: -1, look: [-0.6, 0], enter: A("creo") - 0.2 });
  ctx.restore();
  dust(ctx, t, 10, 20);
  title(ctx, "NO LE HARÁ GRACIA", W / 2, 400, t, A("gracia") - 0.25, { size: 84 });
  title(ctx, "AL SECTOR DEL TAXI", W / 2, 510, t, tS, { size: 80, color: "#ffe9c2" });
  pill(ctx, 540, 720, "SU NEGOCIO, EN RIESGO", prog(t, A("molestando") - 0.1, 0.3), 40, "rgba(150,25,35,0.95)");
};

// 11. ¿Te subirías?
const sQuestion = (ctx: Ctx, t: number, lt: number) => {
  const tC = A("comentarios") - 0.3;
  ctx.save();
  camera(ctx, { zoom: 1.04 - lt * 0.01 });
  madrid(ctx, t, 0.3, 25, 8, 760);
  floor(ctx, 1400, "#1d1526");
  rays(ctx, 540, 800, t, 1200, 14, 0.08, "190,255,245");
  const cs: [string, number, number, number][] = [
    ["¡Ni loco!", 330, 680, tC - 0.6],
    ["Yo sí, sin dudarlo", 680, 820, tC - 0.2],
    ["¿Y si se cuelga?", 360, 960, tC + 0.2],
    ["Mientras sea barato...", 640, 1100, tC + 0.6],
  ];
  cs.forEach(([s, x, y, t0], i) => comment(ctx, x, y + Math.sin(t * 2 + i) * 6, s, pop(prog(t, t0, 0.4))));
  guide(ctx, t, 540, 1400, 0.42, "cheer", { enter: lt > 0 ? A("tu") - 0.1 : 0, look: [0, -0.3] });
  ctx.restore();
  dust(ctx, t, 11, 20, "190,255,245");
  title(ctx, "¿TE SUBIRÍAS?", W / 2, 420, t, A("subirias") - 0.15, { size: 104, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 12. Sígueme (la mascota es la foto de perfil)
const sCTA = (ctx: Ctx, t: number, lt: number) => {
  const t0 = A("sigueme") - 0.1;
  const tTap = A("noticiasde.ia") + 0.3;
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt * 0.01 });
  madrid(ctx, t, 0.15, 12, 7, 820);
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
  waymo: A("y", 5) - 0.3,
  safety: A("de", 12) - 0.3,
  sensors: A("y", 20.5) - 0.3,
  siren: A("hasta") - 0.3,
  brain: A("una", 34.5) - 0.3,
  train: A("para", 41) - 0.3,
  stats: A("y", 47.5) - 0.3,
  rivals: A("pero", 57) - 0.3,
  taxi: A("y", 63.5) - 0.3,
  question: A("tu") - 0.3,
  cta: A("sigueme") - 0.3,
};

export const SCENES: Scene[] = [
  { name: "hook", from: 0, draw: sHook },
  { name: "waymo", from: CUTS.waymo, draw: sWaymo },
  { name: "safety", from: CUTS.safety, draw: sSafety },
  { name: "sensors", from: CUTS.sensors, draw: sSensors },
  { name: "siren", from: CUTS.siren, draw: sSiren },
  { name: "brain", from: CUTS.brain, draw: sBrain },
  { name: "train", from: CUTS.train, draw: sTrain },
  { name: "stats", from: CUTS.stats, draw: sStats },
  { name: "rivals", from: CUTS.rivals, draw: sRivals },
  { name: "taxi", from: CUTS.taxi, draw: sTaxi },
  { name: "question", from: CUTS.question, draw: sQuestion },
  { name: "cta", from: CUTS.cta, draw: sCTA },
];

// ---------- Miniatura (portada del Short/Reel, 1080×1920) ----------
// Lo importante va dentro del recorte 4:5 del perfil (y ≈ 285–1635)
export const drawThumb = (ctx: Ctx, t = 0.6) => {
  madrid(ctx, t, 0.3, 3, 8, 820);
  road(ctx, 1380, t);
  rays(ctx, 540, 1000, t, 1500, 18, 0.1, "190,255,245");
  const [cx, cy, cs] = [560, 1385, 1.25];
  lidarSweep(ctx, ...lidarPos(cx, cy, cs), 0.4, 1, 700);
  car(ctx, cx, cy, cs, t, { driver: "empty", lidar: 1 });
  // "?" sobre el asiento vacío
  ctx.save();
  ctx.translate(280, 870);
  ctx.rotate(0.08);
  text(ctx, "?", 0, 0, { size: 200, weight: 900, color: TEAL, glowColor: TEAL_GLOW, glowBlur: 30, stroke: C.ink, strokeWidth: 16 });
  ctx.restore();
  logoCard(ctx, "waymo", 830, 860, 270, 195, 1, 0.06);
  mascot(ctx, { x: 230, y: 1580, s: 0.36, t, talk: 0.5, blink: false, look: [0.6, -0.3], dir: 1, ...GEST.point(t) });
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(5,2,8,0.6)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const big = (s: string, y: number, size: number, color: string, gc: string) =>
    text(ctx, s, W / 2, y, { size, weight: 900, color, glowColor: gc, glowBlur: 36, spacing: 0.04, stroke: C.ink, strokeWidth: size * 0.14, maxWidth: 1000 });
  big("TAXIS SIN", 400, 120, C.cream, "rgba(244,178,107,0.9)");
  big("CONDUCTOR", 530, 130, "#e8fffb", TEAL_GLOW);
  pill(ctx, 540, 690, "EN MADRID", 1, 54, "rgba(150,25,35,0.95)");
  text(ctx, "noticiasde.ia", W / 2, 1810, { size: 40, weight: 800, color: "rgba(255,241,214,0.85)", spacing: 0.06 });
};
