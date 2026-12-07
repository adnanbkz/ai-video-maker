import {
  C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, glow, layer, lerp, measure, pop, prog, rays, rng, rr, shake, text, title, vGrad,
} from "../kit/core";
import { POSES, blinkAt, figure } from "../kit/chars";
import { building, check, ground, laptop, phone, pill, skyDusk } from "../kit/props";
import { GEST, mascot } from "../kit/mascota";
import { Timing } from "../kit/timing";
import timing from "../youtube.timing.json";
import env from "../youtube.env.json";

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
const YT = "#e8202a";
const ORANGE = "#e8743a";
const PAPER = "#fff7ea";
const INKT = "#2a1f2e";
const MUTED = "#8a7b86";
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
  o: { dir?: 1 | -1; look?: [number, number]; enter?: number; alpha?: number; aura?: number; talk?: boolean } = {},
) => {
  const g = typeof gest === "string" ? GEST[gest](t) : gest;
  const e = o.enter !== undefined ? pop(prog(t, o.enter, 0.45)) : 1;
  if (e <= 0) return;
  return mascot(ctx, {
    x, y: y + (1 - e) * 60, s: s * (0.7 + 0.3 * e), t, talk: o.talk === false ? 0 : talkAt(t), blink: blinkAt(t, 4),
    look: o.look, dir: o.dir, alpha: (o.alpha ?? 1) * clamp(e * 1.5), aura: o.aura, ...g,
  });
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
export const city = (ctx: Ctx, t: number, dark = 0.25, seed = 3) =>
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
// Estudio: pared morada con ventanas ámbar desenfocadas y suelo (escenas de tarjetas)
const studio = (ctx: Ctx, t: number, seed = 1, tint = "rgba(244,178,107,0.22)") => {
  layer(ctx, 9, (c) => {
    room(c, t, "#4a3656", "#140c18", [540, 820, tint]);
    const r = rng(seed);
    for (let i = 0; i < 7; i++) {
      const x = r() * W;
      const y = 300 + r() * 900;
      const s = 50 + r() * 70;
      c.fillStyle = `rgba(255,${190 + r() * 40},120,${0.18 + r() * 0.2})`;
      rr(c, x, y, s, s * 1.4, 8);
      c.fill();
    }
  });
  ground(ctx, 1400, "#1b1422");
};

// ---------- piezas de interfaz ----------
// Tarjeta "papel" con sombra y brillo cálido que entra con pop
const card = (ctx: Ctx, cx: number, cy: number, w: number, h: number, p: number, draw?: (c: Ctx, w: number, h: number) => void, o: { rot?: number; bg?: string; glow?: string } = {}) => {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(o.rot ?? 0);
  const k = 0.6 + 0.4 * p;
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 2);
  ctx.shadowColor = o.glow ?? "rgba(244,178,107,0.45)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = o.bg ?? PAPER;
  rr(ctx, -w / 2, -h / 2, w, h, 28);
  ctx.fill();
  ctx.shadowColor = "transparent";
  if (draw) {
    ctx.save();
    rr(ctx, -w / 2, -h / 2, w, h, 28);
    ctx.clip();
    ctx.translate(-w / 2, -h / 2);
    draw(ctx, w, h);
    ctx.restore();
  }
  ctx.restore();
};

const lt = (c: Ctx, s: string, x: number, y: number, size: number, o: { color?: string; weight?: number; align?: CanvasTextAlign; alpha?: number; spacing?: number } = {}) =>
  text(c, s, x, y, { size, color: o.color ?? INKT, weight: o.weight ?? 700, align: o.align ?? "left", alpha: o.alpha, spacing: o.spacing });

// Número en círculo naranja + rótulo de la sección (arriba)
const badge = (ctx: Ctx, n: string, label: string, t: number, t0: number) => {
  const p = pop(prog(t, t0, 0.45));
  if (p <= 0) return;
  const size = 80;
  const wl = measure(ctx, label, size, 900, 0.06);
  const total = 110 + 30 + wl;
  const x0 = W / 2 - total / 2;
  ctx.save();
  ctx.translate(W / 2, 410);
  ctx.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p);
  ctx.translate(-W / 2, -410);
  ctx.globalAlpha = clamp(p * 2);
  ctx.shadowColor = "rgba(232,116,58,0.8)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = ORANGE;
  circle(ctx, x0 + 55, 410, 55);
  ctx.fill();
  ctx.shadowColor = "transparent";
  text(ctx, n, x0 + 55, 414, { size: 70, color: "#fff", weight: 900 });
  text(ctx, label, x0 + 140, 412, { size, align: "left", weight: 900, spacing: 0.06, color: C.cream, glowColor: "rgba(244,178,107,0.9)", glowBlur: 30 });
  ctx.restore();
};

// Logo de YouTube (rectángulo rojo redondeado con el triángulo)
export const ytLogo = (ctx: Ctx, x: number, y: number, s: number, dark = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.shadowColor = "rgba(232,32,42,0.6)";
  ctx.shadowBlur = 60;
  ctx.fillStyle = dark ? `rgb(${232 - 90 * dark},${32 - 10 * dark},${42 - 10 * dark})` : YT;
  ctx.beginPath();
  // forma "squircle" del logo
  ctx.moveTo(-200, -140);
  ctx.bezierCurveTo(-110, -150, 110, -150, 200, -140);
  ctx.bezierCurveTo(250, -134, 262, -90, 266, 0);
  ctx.bezierCurveTo(262, 90, 250, 134, 200, 140);
  ctx.bezierCurveTo(110, 150, -110, 150, -200, 140);
  ctx.bezierCurveTo(-250, 134, -262, 90, -266, 0);
  ctx.bezierCurveTo(-262, -90, -250, -134, -200, -140);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(-58, -82);
  ctx.lineTo(96, 0);
  ctx.lineTo(-58, 82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// Mini mascota en un recuadro (icono de cada skill)
const skillTile = (ctx: Ctx, x: number, y: number, label: string, p: number, t: number, seed = 0) => {
  card(ctx, x, y, 210, 150, p, (c, w, h) => {
    mascot(c, { x: w / 2, y: 92, s: 0.085, t: t + seed, talk: 0, blink: blinkAt(t, seed), aura: 0, ...GEST.idle(t + seed) });
    lt(c, label, w / 2, 122, 22, { align: "center", weight: 700, color: "#5a4a58" });
  });
};

const SKILLS = ["/yt-script", "/yt-package", "/yt-edit", "/yt-comment", "/yt-plan", "/yt-viral", "/yt-retention", "/yt-shorts", "/yt-seo", "/yt-chapters", "/yt-audit"];

// ---------- escenas ----------

// 0. Gancho: "Claude acaba de cargarse YouTube. Bueno, casi."
const sHook = (ctx: Ctx, t: number, lt0: number) => {
  const tCut = A("cargarse") + 0.15;
  const tYT = A("youtube");
  const tCasi = A("casi");
  const sh = shake(t, tYT, 26, 0.5);
  ctx.save();
  camera(ctx, { zoom: 1.04 + lt0 * 0.012, x: sh.x, y: sh.y });
  city(ctx, t, 0.2, 4);
  ground(ctx, 1400, "#1d1526");
  const fallen = prog(t, tCasi, 0.6);
  const hit = prog(t, tYT, 0.25);
  // el logo tiembla al recibir el tajo y luego se recupera con un rebote
  const lp = pop(prog(t, 0.05, 0.5));
  const recover = pop(prog(t, tCasi + 0.1, 0.5));
  const sc = lp * (1 - 0.08 * hit + 0.08 * recover * hit);
  ytLogo(ctx, 560, 860, 1.25 * sc, hit * (1 - recover));
  // tajo naranja que cruza el logo
  const slash = easeOut(prog(t, tCut, 0.3));
  if (slash > 0) {
    ctx.save();
    ctx.translate(560, 860 + fallen * fallen * 900);
    ctx.rotate(-0.42 + fallen * 1.2);
    ctx.strokeStyle = ORANGE;
    ctx.lineCap = "round";
    ctx.lineWidth = 46;
    ctx.shadowColor = "rgba(232,116,58,0.8)";
    ctx.shadowBlur = 30;
    ctx.globalAlpha = 1 - fallen * 0.8;
    ctx.beginPath();
    ctx.moveTo(-430, 0);
    ctx.lineTo(-430 + 860 * slash, 0);
    ctx.stroke();
    ctx.restore();
  }
  if (hit > 0 && hit < 1) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(255,200,150,${0.35 * (1 - hit)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // la mascota da el golpe de kárate y luego se encoge de hombros
  const swing = prog(t, tCut - 0.15, 0.3);
  const g = t < tCasi ? { armR: lerp(-0.6, 1.1, easeOut(swing)), armL: -0.1 } : GEST.shrug(t);
  guide(ctx, t, 230, 1420, 0.5, g, { look: t < tCasi ? [0.8, -0.2] : [0, 0.1], enter: 0 });
  ctx.restore();
  dust(ctx, t, 3, 30);
  title(ctx, "CLAUDE SE HA", W / 2, 360, t, 0.1, { size: 92 });
  title(ctx, "CARGADO YOUTUBE", W / 2, 470, t, A("cargarse"), { size: 92, color: "#ffd8d0", glowColor: RED_GLOW });
  pill(ctx, 800, 1190, "…CASI", pop(prog(t, tCasi, 0.4)), 54, "rgba(20,14,26,0.9)", C.warm);
};

// 1. Qué es: el repo en el portátil + checks
const sRepo = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("esto");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.012 });
  studio(ctx, t, 2);
  const lp = pop(prog(t, t0, 0.5));
  ctx.save();
  ctx.translate(540, 1010);
  ctx.scale(0.7 + 0.3 * lp, 0.7 + 0.3 * lp);
  ctx.globalAlpha = clamp(lp * 2);
  laptop(ctx, 0, 0, 2.3, (c, w, h) => {
    c.fillStyle = "#f6f2ee";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1f1a24";
    c.fillRect(0, 0, w, 50);
    circle(c, 30, 25, 12);
    c.fillStyle = "#fff";
    c.fill();
    lt(c, "github.com", 52, 26, 18, { color: "#d8d0d8", weight: 600 });
    lt(c, "Jakeschincariol / ", 28, 92, 26, { color: "#5b7fb8", weight: 600 });
    lt(c, "youtube-agent-skill", 28 + measure(c, "Jakeschincariol / ", 26, 600), 92, 26, { color: "#2b5eaa", weight: 800 });
    // chips: MIT y estrellas
    c.fillStyle = "#e6f3e6";
    rr(c, 28, 120, 92, 36, 18);
    c.fill();
    lt(c, "MIT", 74, 139, 20, { align: "center", color: "#2e7d3a", weight: 800 });
    c.fillStyle = "#efe8f2";
    rr(c, 132, 120, 150, 36, 18);
    c.fill();
    lt(c, "★ 1,6 mil", 207, 139, 20, { align: "center", color: "#6a5a70", weight: 800 });
    c.fillStyle = "#e3dbe0";
    c.fillRect(28, 176, w - 56, 2);
    lt(c, "The YouTube agent skill", 28, 216, 34, { weight: 800 });
    const r = rng(9);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = "#d9d0d6";
      rr(c, 28, 256 + i * 30, (w - 56) * (0.55 + r() * 0.4), 12, 6);
      c.fill();
    }
  });
  ctx.restore();
  // checks
  const items: [string, number][] = [
    ["GRATIS", A("gratis")],
    ["CÓDIGO ABIERTO", A("codigo")],
    ["SIN REGISTRO", A("registro")],
    ["SIN CLAVES", A("claves")],
  ];
  items.forEach(([s, t1], i) => {
    const p = pop(prog(t, t1 - 0.05, 0.35));
    if (p <= 0) return;
    const x = i % 2 ? 580 : 110;
    const y = 1140 + Math.floor(i / 2) * 100;
    ctx.save();
    ctx.globalAlpha = clamp(p * 2);
    ctx.translate(x, y);
    ctx.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p);
    ctx.fillStyle = "rgba(20,14,26,0.82)";
    rr(ctx, 0, -40, 400, 80, 40);
    ctx.fill();
    check(ctx, 42, 0, 40, clamp(prog(t, t1, 0.3)), "#7fe6a0", 9);
    text(ctx, s, 80, 2, { size: 36, align: "left", weight: 900, color: C.cream, spacing: 0.03, maxWidth: 300 });
    ctx.restore();
  });
  ctx.restore();
  title(ctx, "YOUTUBE AGENT SKILL", W / 2, 410, t, A("youtube", 3) - 0.1, { size: 84 });
};

// 2. "No es una herramienta, son once"
const sEleven = (ctx: Ctx, t: number, lt0: number) => {
  const tOne = A("lo", 8) + 0.1;
  const tOnce = A("once");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.015, ...shake(t, tOnce, 18, 0.45) });
  studio(ctx, t, 3, "rgba(127,230,218,0.18)");
  const burst = easeOut(prog(t, tOnce - 0.05, 0.5));
  // posiciones de la cuadrícula 3-3-3-2
  const pos = SKILLS.map((_, i) => {
    const row = Math.floor(i / 3);
    const inRow = row < 3 ? 3 : 2;
    const col = i % 3;
    return [540 + (col - (inRow - 1) / 2) * 240, 650 + row * 175] as [number, number];
  });
  SKILLS.forEach((s, i) => {
    if (i === 0) {
      const p = pop(prog(t, tOne - 0.1, 0.4));
      const [gx, gy] = pos[0];
      skillTile(ctx, lerp(540, gx, burst), lerp(860, gy, burst), s, p * (1.4 - 0.4 * burst), t, 0);
    } else {
      const p = pop(prog(t, tOnce - 0.05 + i * 0.035, 0.4));
      if (p <= 0) return;
      const [gx, gy] = pos[i];
      skillTile(ctx, lerp(540, gx, easeOut(p)), lerp(860, gy, easeOut(p)), s, p, t, i);
    }
  });
  ctx.restore();
  dust(ctx, t, 5, 26, "190,255,245");
  title(ctx, "NO ES UNA HERRAMIENTA", W / 2, 410, t, A("herramienta") - 0.4, { size: 70, out: tOnce - 0.05 });
  title(ctx, "SON 11", W / 2, 410, t, tOnce, { size: 130, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// mascota pequeña asomando junto a la tarjeta
const peek = (ctx: Ctx, t: number, x: number, y: number, look: [number, number] = [-0.6, -0.3], gest: Gest = "point", enter?: number) =>
  guide(ctx, t, x, y, 0.3, gest, { dir: -1, look, aura: 0.35, enter });

// 3. Guion: 21 fórmulas + nota del gancho
const HOOKS = ["El Dato", "El Resultado Ajeno", "El Error", "El Giro", "La Revelación", "El Superlativo", "El Reloj", "Lo He Probado", "La Pregunta", "Antes y Después", "El Desmontaje", "El Combo", "El Aviso", "La Lista", "La Prueba", "El Secreto", "Lo Imposible", "La Comparación", "El Origen", "La Fecha Límite", "Te Hablo a Ti"];
const sScript = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("una", 10.7);
  const tF = A("veintiun");
  const tN = A("nota");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.012 });
  studio(ctx, t, 4);
  // lista de fórmulas que se desplaza hasta la 21
  const scroll = easeInOut(prog(t, tF, 1.3));
  const up = easeInOut(prog(t, tN - 0.3, 0.4));
  card(ctx, 540, lerp(840, 680, up), 880, 380, pop(prog(t, t0, 0.45)), (c, w, h) => {
    lt(c, "21 FÓRMULAS DE GANCHO", 36, 40, 22, { color: MUTED, weight: 800, spacing: 0.08 });
    const off = scroll * (21 - 5) * 58;
    c.save();
    c.beginPath();
    c.rect(0, 70, w, h - 70);
    c.clip();
    HOOKS.forEach((s, i) => {
      const y = 108 + i * 58 - off;
      if (y < 40 || y > h + 30) return;
      lt(c, String(i + 1).padStart(2, "0"), 36, y, 24, { color: "#b9a9b2", weight: 700 });
      lt(c, s, 96, y, 34, { weight: 800, color: i === 8 && scroll > 0.99 ? ORANGE : INKT });
    });
    c.restore();
  });
  // panel de nota
  const rows: [string, number][] = [["CONCRECIÓN", 90], ["A QUIÉN HABLA", 100], ["LO QUE SE JUEGA", 88], ["CURIOSIDAD", 58], ["BREVEDAD", 93]];
  const pn = pop(prog(t, tN - 0.2, 0.45));
  card(ctx, 540, 1080, 880, 330, pn, (c, w, h) => {
    lt(c, "NOTA DEL GANCHO", 36, 40, 22, { color: MUTED, weight: 800, spacing: 0.08 });
    rows.forEach(([s, v], i) => {
      const y = 92 + i * 50;
      const f = easeOut(prog(t, tN + i * 0.08, 0.6));
      lt(c, s, 36, y, 22, { color: "#6a5a66", weight: 800 });
      c.fillStyle = "#efe4dc";
      rr(c, 300, y - 10, 460, 20, 10);
      c.fill();
      c.fillStyle = ORANGE;
      rr(c, 300, y - 10, Math.max(20, 460 * (v / 100) * f), 20, 10);
      c.fill();
      lt(c, String(Math.round(v * f)), w - 36, y, 26, { align: "right", weight: 900 });
    });
  });
  // sello con la nota media
  const ps = pop(prog(t, A("grabes") - 0.1, 0.35));
  if (ps > 0) {
    ctx.save();
    ctx.translate(840, 920);
    ctx.rotate(-0.16);
    ctx.scale(1.8 - 0.8 * ps, 1.8 - 0.8 * ps);
    ctx.globalAlpha = clamp(ps * 2);
    ctx.fillStyle = "#fff";
    rr(ctx, -150, -46, 300, 92, 18);
    ctx.fill();
    ctx.strokeStyle = "#2e9b55";
    ctx.lineWidth = 7;
    ctx.stroke();
    text(ctx, "86 / 100", 0, 3, { size: 50, weight: 900, color: "#2e9b55" });
    ctx.restore();
  }
  peek(ctx, t, 150, 1400, [0.6, -0.5], "point", t0);
  ctx.restore();
  badge(ctx, "1", "GUION", t, t0 - 0.1);
};

// 4. Título + miniatura como una pareja
const sPackage = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("otra", 15.4);
  const tP = A("pareja");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.012 });
  studio(ctx, t, 5);
  const pc = pop(prog(t, t0, 0.45));
  const join = easeInOut(prog(t, A("como", 16.9) - 0.1, 0.5));
  // miniatura y título separados que se juntan en una sola tarjeta
  const gap = lerp(90, 0, join);
  card(ctx, 540, 760 - gap, 780, 420, pc, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#c2410c");
    g.addColorStop(1, "#f08a4b");
    c.fillStyle = g;
    rr(c, 24, 24, w - 48, h - 48, 20);
    c.fill();
    text(c, "¿MERECE", 60, 120, { size: 86, align: "left", weight: 900, color: "#fff" });
    text(c, "LA PENA?", 60, 210, { size: 86, align: "left", weight: 900, color: "#fff" });
    mascot(c, { x: 610, y: 370, s: 0.28, t, talk: 0, blink: blinkAt(t, 1), aura: 0, ...GEST.shrug(t) });
    c.fillStyle = "rgba(0,0,0,0.75)";
    rr(c, w - 130, h - 80, 86, 36, 8);
    c.fill();
    lt(c, "12:04", w - 87, h - 61, 20, { color: "#fff", align: "center", weight: 800 });
  });
  card(ctx, 540, 1065 + gap, 780, 170, pop(prog(t, t0 + 0.35, 0.45)), (c, w) => {
    lt(c, "11 skills gratis de Claude", 36, 52, 36, { weight: 800 });
    lt(c, "para YouTube, probados", 36, 98, 36, { weight: 800 });
    lt(c, "título · 41 caracteres", 36, 142, 20, { color: MUTED, weight: 600 });
  });
  // corchete "una pareja"
  const pb = easeOut(prog(t, tP - 0.25, 0.4));
  if (pb > 0) {
    ctx.save();
    ctx.strokeStyle = C.warm;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(244,178,107,0.8)";
    ctx.shadowBlur = 16;
    const y0 = 560;
    const y1 = lerp(560, 1150, pb);
    ctx.beginPath();
    ctx.moveTo(950, y0);
    ctx.lineTo(985, y0);
    ctx.lineTo(985, y1);
    if (pb > 0.98) ctx.lineTo(950, y1);
    ctx.stroke();
    ctx.restore();
  }
  pill(ctx, 760, 1255, "UNA SOLA PAREJA", pop(prog(t, tP - 0.05, 0.4)), 34, "rgba(20,14,26,0.9)", C.warm);
  peek(ctx, t, 150, 1400, [0.6, -0.4], "explain");
  ctx.restore();
  badge(ctx, "2", "TÍTULO + MINI", t, t0 - 0.1);
};

// 5. Lista de cortes: silencios marcados al segundo
const LINES = ["Hoy te enseño a editar en cinco minutos.", "Es gratis,", "es de código abierto,", "y son once skills,", "cada una con un trabajo."];
const sEdit = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("otra", 18.2);
  const tM = A("marca");
  const tS = A("segundo");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.012 });
  studio(ctx, t, 6, "rgba(230,90,90,0.16)");
  card(ctx, 540, 860, 900, 660, pop(prog(t, t0, 0.45)), (c, w) => {
    lt(c, "TU TRANSCRIPCIÓN", 36, 40, 22, { color: MUTED, weight: 800, spacing: 0.08 });
    const times = ["0:00.0", "0:03.6", "0:05.8", "0:06.6", "0:07.8"];
    const dead = ["3,48 → 3,60", "5,25 → 5,62", "6,39 → 6,46", "7,54 → 7,64"];
    let y = 100;
    LINES.forEach((s, i) => {
      const a = clamp(prog(t, A("lee") + i * 0.12, 0.25));
      lt(c, times[i], 36, y, 20, { color: "#b9a9b2", weight: 700, alpha: a });
      lt(c, s, 150, y, 30, { weight: 700, alpha: a });
      y += 62;
      if (i < dead.length) {
        const p = easeOut(prog(t, tM + i * 0.3, 0.3));
        if (p > 0) {
          c.save();
          c.globalAlpha = p;
          c.fillStyle = "#fde3e1";
          rr(c, 30, y - 24, (w - 60) * p, 46, 12);
          c.fill();
          c.strokeStyle = "#e5847d";
          c.lineWidth = 2;
          c.stroke();
          lt(c, `✂  SILENCIO  ${dead[i]} s`, 50, y, 22, { color: "#c2392f", weight: 800 });
          c.restore();
        }
        y += 58 * easeOut(prog(t, tM + i * 0.3, 0.3));
      }
    });
  });
  pill(ctx, 540, 1250, "15 CORTES · 2,4 s FUERA", pop(prog(t, tS - 0.1, 0.4)), 40, "rgba(140,31,42,0.92)", "#fff");
  peek(ctx, t, 930, 1400, [-0.6, -0.4], "point");
  ctx.restore();
  badge(ctx, "3", "CORTES", t, t0 - 0.1);
};

// 6. Comentarios en cuatro montones + respuesta en tu tono
const sComments = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("otra", 21.5);
  const tC = A("comentarios");
  const tR = A("contesta");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.012 });
  studio(ctx, t, 7);
  const cols = ["Preguntas", "Correcciones", "Elogios", "Cebo"];
  const notes: [number, string][] = [[0, "¿Sirve para un canal nuevo?"], [2, "Me has salvado el finde"], [1, "Son 11, no 10"], [0, "¿Cuál instalo primero?"], [2, "La mejor explicación"], [3, "Primero!!"]];
  cols.forEach((s, i) => {
    const x = 160 + i * 253;
    card(ctx, x, 820, 230, 470, pop(prog(t, t0 + i * 0.06, 0.4)), (c, w, h) => {
      lt(c, s, w / 2, 40, 24, { align: "center", weight: 900 });
      const n = notes.filter(([k], j) => k === i && t > A("ordena") + j * 0.18 + 0.3).length;
      lt(c, String(n), w / 2, h - 40, 40, { align: "center", weight: 900, color: ORANGE });
    });
  });
  // notas que caen en su columna
  let count = [0, 0, 0, 0];
  notes.forEach(([k, s], j) => {
    const p = easeOut(prog(t, A("ordena") + j * 0.18, 0.4));
    const slot = count[k]++;
    if (p <= 0) return;
    const x = 160 + k * 253;
    const y = lerp(560, 690 + slot * 120, p);
    card(ctx, x, y, 200, 100, p, (c, w) => {
      lt(c, `@usuario${j + 1}`, 14, 22, 15, { color: MUTED, weight: 600 });
      const words = s.split(" ");
      const mid = Math.ceil(words.length / 2);
      lt(c, words.slice(0, mid).join(" "), 14, 50, 18, { weight: 700 });
      lt(c, words.slice(mid).join(" "), 14, 74, 18, { weight: 700 });
    }, { glow: "rgba(0,0,0,0.25)" });
  });
  // respuesta escrita "en tu voz"
  const pr = pop(prog(t, tR - 0.2, 0.4));
  const reply = "¡Sí! Funciona desde tu primer vídeo.";
  const n = Math.floor(clamp(prog(t, tR, 0.9)) * reply.length);
  card(ctx, 540, 1170, 880, 130, pr, (c, w) => {
    lt(c, "RESPUESTA · EN TU TONO", 30, 32, 18, { color: MUTED, weight: 800, spacing: 0.06 });
    lt(c, reply.slice(0, n) + (Math.floor(t * 4) % 2 ? "|" : ""), 30, 82, 34, { weight: 800 });
  }, { glow: "rgba(232,116,58,0.6)" });
  void tC;
  ctx.restore();
  badge(ctx, "4", "COMENTARIOS", t, t0 - 0.1);
};

// 7. Tu semana
const sWeek = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("y", 24.2);
  const tP = A("planifica");
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt0 * 0.015 });
  studio(ctx, t, 8);
  const days = ["L", "M", "X", "J", "V", "S", "D"];
  const blocks: Record<number, [string, string, number]> = { 1: ["VÍDEO\nANCLA", ORANGE, 260], 2: ["SHORT", "#f3c9a8", 110], 3: ["SHORT", "#f3c9a8", 110], 4: ["VÍDEO\nRÁPIDO", "#2a1f2e", 170], 5: ["SHORT", "#f3c9a8", 110] };
  card(ctx, 540, 860, 920, 560, pop(prog(t, t0, 0.45)), (c, w) => {
    lt(c, "TU SEMANA", 36, 40, 22, { color: MUTED, weight: 800, spacing: 0.08 });
    days.forEach((d, i) => {
      const x = 36 + i * 122;
      c.fillStyle = "#f4ece4";
      rr(c, x, 80, 110, 440, 16);
      c.fill();
      lt(c, d, x + 55, 112, 26, { align: "center", weight: 900, color: "#9a8a94" });
      const b = blocks[i];
      if (!b) return;
      const p = pop(prog(t, t0 + 0.25 + (i - 1) * 0.15, 0.4));
      if (p <= 0) return;
      c.save();
      c.globalAlpha = clamp(p * 2);
      c.fillStyle = b[1];
      rr(c, x + 8, 150, 94, b[2] * p, 12);
      c.fill();
      const dark = b[1] !== "#f3c9a8";
      b[0].split("\n").forEach((s, k) => lt(c, s, x + 55, 150 + b[2] / 2 - 12 + k * 26, 19, { align: "center", weight: 900, color: dark ? "#fff" : "#7a3f1e", alpha: clamp(p * 2 - 1) }));
      c.restore();
    });
  });
  pill(ctx, 540, 1230, "A TU MEDIDA: 1 ANCLA · 1 RÁPIDO · 3 SHORTS", pop(prog(t, A("semana") - 0.2, 0.4)), 30, "rgba(20,14,26,0.9)", C.warm);
  peek(ctx, t, 930, 1400, [-0.5, -0.4], "explain");
  ctx.restore();
  badge(ctx, "5", "TU SEMANA", t, t0);
};

// 8. Lo mejor: el motor viral
const sViral = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("pero");
  const tM = A("motor");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.02, ...shake(t, tM, 14, 0.4) });
  city(ctx, t, 0.15, 8);
  ground(ctx, 1400, "#1d1526");
  rays(ctx, 540, 860, t, 1300, 16, 0.1, "190,255,245");
  const pc = pop(prog(t, tM - 0.15, 0.5));
  card(ctx, 540, 900, 560, 620, pc, (c, w, h) => {
    mascot(c, { x: w / 2 - 10, y: 470, s: 0.52, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0, ...GEST.cheer(t) });
    // icono de gráfica de barras
    c.save();
    c.translate(w - 150, 70);
    c.fillStyle = "#fff";
    c.strokeStyle = INKT;
    c.lineWidth = 6;
    rr(c, 0, 0, 110, 90, 16);
    c.fill();
    c.stroke();
    [30, 50, 70].forEach((hh, i) => {
      c.fillStyle = ORANGE;
      c.fillRect(20 + i * 28, 75 - hh * easeOut(prog(t, tM + i * 0.1, 0.4)), 18, hh * easeOut(prog(t, tM + i * 0.1, 0.4)));
    });
    c.restore();
    lt(c, "/yt-viral", w / 2, h - 52, 40, { align: "center", weight: 800, color: "#5a4a58" });
  }, { glow: "rgba(127,230,218,0.6)" });
  ctx.restore();
  dust(ctx, t, 9, 34, "190,255,245");
  title(ctx, "LO MEJOR", W / 2, 330, t, t0, { size: 50, color: C.warm, glowColor: "rgba(244,178,107,0.9)" });
  title(ctx, "MOTOR VIRAL", W / 2, 430, t, tM - 0.05, { size: 110, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// 9. Ranking: vídeos que superan la media de su propio canal
const sRank = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("busca");
  const tUp = A("superen");
  const tG = A("gancho", 31);
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.01 });
  studio(ctx, t, 10, "rgba(127,230,218,0.16)");
  const rows: [string, string, number, string][] = [
    ["¿El mayor avance de la IA del año?", "canal de IA · 12 mil", 4.75, "LA PREGUNTA"],
    ["Este combo lo automatiza todo", "canal de IA · 8 mil", 4.25, "EL COMBO"],
    ["Lo que nadie te cuenta de GPT", "canal de IA · 30 mil", 2.87, "EL SECRETO"],
    ["Una web con IA en 10 minutos", "canal de IA · 5 mil", 2.85, "EL RELOJ"],
  ];
  rows.forEach(([ti, ch, mult, tag], i) => {
    const y = 640 + i * 165;
    card(ctx, 540, y, 920, 140, pop(prog(t, t0 + i * 0.12, 0.4)), (c, w) => {
      const f = easeOut(prog(t, tUp + i * 0.1, 1.2));
      const v = lerp(1, mult, f);
      lt(c, v.toFixed(2).replace(".", ",") + "×", 30, 58, 48, { weight: 900, color: f > 0.5 ? ORANGE : "#b9a9b2" });
      lt(c, "vs. media de su canal", 30, 104, 16, { color: MUTED, weight: 600 });
      lt(c, ti, 250, 52, 27, { weight: 800 });
      lt(c, ch, 250, 92, 20, { color: MUTED, weight: 600 });
      const pt = pop(prog(t, tG + i * 0.15, 0.35));
      if (pt > 0) {
        c.save();
        c.globalAlpha = clamp(pt * 2);
        const tw = measure(c, tag, 18, 900) + 30;
        c.fillStyle = INKT;
        rr(c, w - tw - 24, 76, tw, 38, 19);
        c.fill();
        lt(c, tag, w - tw / 2 - 24, 96, 18, { align: "center", color: "#fff", weight: 900 });
        c.restore();
      }
    });
  });
  peek(ctx, t, 930, 1400, [-0.5, -0.5], "point");
  ctx.restore();
  title(ctx, "GANAN A SU PROPIO CANAL", W / 2, 410, t, t0, { size: 66 });
};

// 10. Cómo se usa: Claude Code + enlace + /yt-script
const sInstall = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("abres");
  const tP = A("pegas");
  const tE = A("escribes");
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt0 * 0.012 });
  studio(ctx, t, 11);
  card(ctx, 540, 860, 920, 620, pop(prog(t, t0, 0.45)), (c, w, h) => {
    c.fillStyle = "#efe6de";
    c.fillRect(0, 0, w, 64);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
      c.fillStyle = col;
      circle(c, 36 + i * 30, 32, 10);
      c.fill();
    });
    lt(c, "Claude Code · mi-canal", w / 2, 33, 22, { align: "center", color: "#7a6a74", weight: 700 });
    // línea con el enlace pegado
    const pp = prog(t, tP, 0.15);
    let y = 130;
    if (pp > 0) {
      lt(c, ">", 36, y, 28, { color: ORANGE, weight: 900 });
      lt(c, "github.com/Jakeschincariol/", 70, y, 26, { weight: 700, color: "#2b5eaa", alpha: pp });
      lt(c, "youtube-agent-skill", 70, y + 40, 26, { weight: 700, color: "#2b5eaa", alpha: pp });
      if (pp < 1) {
        c.fillStyle = `rgba(232,116,58,${0.25 * (1 - pp)})`;
        c.fillRect(0, y - 30, w, 100);
      }
      const ok = clamp(prog(t, tP + 0.45, 0.3));
      lt(c, "✓ Skills instaladas en el proyecto", 70, y + 90, 22, { color: "#2e9b55", weight: 800, alpha: ok });
    }
    // /yt-script tecleado
    y = 330;
    const cmd = "/yt-script";
    const n = Math.floor(clamp(prog(t, tE + 0.3, 0.8)) * cmd.length);
    if (t > tE) {
      lt(c, ">", 36, y, 28, { color: ORANGE, weight: 900 });
      lt(c, cmd.slice(0, n) + (Math.floor(t * 4) % 2 ? "▍" : ""), 70, y, 34, { weight: 900, color: INKT });
      const done = clamp(prog(t, tE + 1.3, 0.3));
      lt(c, "Escribiendo 5 ganchos para tu idea…", 70, y + 60, 22, { color: MUTED, weight: 700, alpha: done });
    }
    c.fillStyle = "#efe6de";
    c.fillRect(0, h - 56, w, 56);
    lt(c, "pega el enlace y escribe el comando", 36, h - 28, 18, { color: "#9a8a94", weight: 600 });
  });
  const steps: [string, number][] = [["1 ABRE CLAUDE CODE", t0], ["2 PEGA EL ENLACE", tP], ["3 ESCRIBE /yt-script", tE]];
  // solo se ve el paso actual
  const cur = steps.filter(([, tt]) => t >= tt - 0.05).length - 1;
  if (cur >= 0) pill(ctx, 540, 1235, steps[cur][0], pop(prog(t, steps[cur][1] - 0.05, 0.35)), 36, "rgba(20,14,26,0.9)", C.warm);
  ctx.restore();
  title(ctx, "ASÍ SE USA", W / 2, 410, t, t0, { size: 96 });
};

// 11. Ojo: no publica nada. Claude escribe, tú lo subes.
const sPublish = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("ojo");
  const tC = A("claude", 39);
  const tU = A("tu", 40);
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt0 * 0.012 });
  room(ctx, t, "#4b3448", "#130b12", [540, 820, "rgba(244,178,107,0.28)"]);
  ground(ctx, 1380, "#1b1422");
  // la mascota escribe en el portátil
  laptop(ctx, 330, 1250, 1.1, (c, w, h) => {
    c.fillStyle = "#f6f2ee";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const p = clamp(prog(t, tC + i * 0.12, 0.3));
      c.fillStyle = "#cfc4cc";
      rr(c, 18, 24 + i * 34, (w - 36) * (0.5 + 0.4 * ((i * 37) % 10) / 10) * p, 14, 7);
      c.fill();
    }
  });
  guide(ctx, t, 230, 1390, 0.36, t > tC ? { armR: 0.95 + Math.sin(t * 20) * 0.08, armL: 0.6 + Math.cos(t * 18) * 0.08 } : "idle", { look: [0.6, 0.3], aura: 0.4 });
  // el creador pulsa SUBIR
  const tap = t > tU + 0.35;
  const pose = t > tU ? POSES.point : POSES.stand;
  figure(ctx, { x: 820, y: 1210, s: 0.95, dir: -1, pose, face: tap ? "happy" : "neutral", outfit: { kind: "hoodie", color: "#3b5f93" }, blink: blinkAt(t, 2) });
  const pb = pop(prog(t, tU - 0.1, 0.4));
  if (pb > 0) {
    ctx.save();
    ctx.translate(640, 1000);
    const press = t > tU + 0.3 && t < tU + 0.45 ? 0.92 : 1;
    ctx.scale(pb * press, pb * press);
    ctx.fillStyle = tap ? "#2e9b55" : YT;
    ctx.shadowColor = tap ? "rgba(46,155,85,0.7)" : "rgba(232,32,42,0.7)";
    ctx.shadowBlur = 30;
    rr(ctx, -130, -50, 260, 100, 50);
    ctx.fill();
    ctx.shadowColor = "transparent";
    text(ctx, tap ? "SUBIDO ✓" : "SUBIR", 0, 3, { size: 40, weight: 900, color: "#fff" });
    ctx.restore();
  }
  pill(ctx, 330, 830, "CLAUDE ESCRIBE", pop(prog(t, tC - 0.05, 0.4)), 36, "rgba(20,14,26,0.9)", TEAL);
  pill(ctx, 800, 830, "TÚ SUBES", pop(prog(t, tU - 0.05, 0.4)), 36, "rgba(20,14,26,0.9)", C.warm);
  ctx.restore();
  dust(ctx, t, 11, 26);
  title(ctx, "OJO:", W / 2, 360, t, t0, { size: 70, color: "#ffd8d0", glowColor: RED_GLOW });
  title(ctx, "NO PUBLICA NADA", W / 2, 470, t, A("publica") - 0.1, { size: 92, color: "#ffd8d0", glowColor: RED_GLOW });
};

// 12. Pregunta: ¿Lo usarías en tu canal?
const sQuestion = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("como", 41);
  const tU = A("usarias");
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt0 * 0.015 });
  city(ctx, t, 0.3, 13);
  ground(ctx, 1400, "#1d1526");
  const pq = pop(prog(t, t0 + 0.1, 0.5));
  if (pq > 0) {
    ctx.save();
    ctx.translate(560, 880 + Math.sin(t * 2.4) * 14);
    ctx.rotate(Math.sin(t * 1.6) * 0.08);
    ctx.scale(pq, pq);
    text(ctx, "?", 0, 0, { size: 520, weight: 900, color: C.warm, glowColor: "rgba(244,178,107,0.9)", glowBlur: 60 });
    ctx.restore();
  }
  // mini logo de YouTube flotando
  ytLogo(ctx, 830, 700 + Math.sin(t * 2) * 10, 0.4 * pop(prog(t, tU - 0.1, 0.4)));
  guide(ctx, t, 260, 1400, 0.42, "shrug", { look: [0.5, -0.4] });
  ctx.restore();
  dust(ctx, t, 14, 30);
  title(ctx, "¿LO USARÍAS", W / 2, 360, t, t0, { size: 96 });
  title(ctx, "EN TU CANAL?", W / 2, 470, t, tU - 0.1, { size: 96, color: C.warm });
};

// 13. Comenta "YOUTUBE"
const sComment = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("comenta");
  const tY = A("youtube", 44);
  const tL = A("paso");
  ctx.save();
  camera(ctx, { zoom: 1.03 + lt0 * 0.015 });
  studio(ctx, t, 15);
  // burbujas de comentarios que suben
  const r = rng(21);
  for (let i = 0; i < 9; i++) {
    const st = tY + 0.2 + i * 0.12;
    const p = prog(t, st, 1.6);
    if (p <= 0 || p >= 1) continue;
    const x = 140 + r() * 800;
    const y = lerp(1300, 560, easeOut(p));
    ctx.save();
    ctx.globalAlpha = Math.sin(p * Math.PI);
    ctx.fillStyle = PAPER;
    rr(ctx, x - 100, y - 30, 200, 60, 30);
    ctx.fill();
    text(ctx, "YOUTUBE", x, y + 2, { size: 26, weight: 900, color: ORANGE });
    ctx.restore();
  }
  card(ctx, 540, 860, 760, 360, pop(prog(t, t0 - 0.05, 0.45)), (c, w) => {
    lt(c, "Comenta", w / 2, 80, 64, { align: "center", weight: 900 });
    const word = "YOUTUBE";
    const n = Math.floor(clamp(prog(t, tY, 0.35)) * word.length);
    c.fillStyle = ORANGE;
    rr(c, 70, 150, w - 140, 130, 65);
    c.fill();
    text(c, `“${word.slice(0, n)}”`, w / 2, 218, { size: 80, weight: 900, color: "#fff" });
  }, { rot: -0.03 });
  title(ctx, "y te paso el enlace", W / 2, 1150, t, tL - 0.1, { size: 54, color: C.warm, spacing: 0.02 });
  peek(ctx, t, 930, 1400, [-0.6, -0.5], "point");
  ctx.restore();
};

// 14. Sígueme: móvil con el perfil (avatar = mascota)
const sCTA = (ctx: Ctx, t: number, lt0: number) => {
  const t0 = A("sigueme") - 0.1;
  const tTap = A("noticiasde.ia") + 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt0 * 0.01 });
  city(ctx, t, 0.15, 12);
  ground(ctx, 1380, "#21182a");
  rays(ctx, 540, 700, t, 1200, 14, 0.08, "190,255,245");
  const pp = pop(prog(t, t0 - 0.1, 0.45));
  if (pp > 0) {
    ctx.save();
    ctx.translate(300, 860);
    ctx.scale(pp * 0.72, pp * 0.72);
    phone(ctx, 0, 0, 1.25, (c, w, h) => {
      c.fillStyle = "#1c1424";
      c.fillRect(0, 0, w, h);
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
  { name: "repo", from: A("esto") - 0.3, draw: sRepo },
  { name: "eleven", from: A("lo", 8) - 0.3, draw: sEleven },
  { name: "script", from: A("guion") - 0.4, draw: sScript },
  { name: "package", from: A("otra", 15.4) - 0.3, draw: sPackage },
  { name: "edit", from: A("otra", 18.2) - 0.3, draw: sEdit },
  { name: "comments", from: A("otra", 21.5) - 0.3, draw: sComments },
  { name: "week", from: A("y", 24.2) - 0.25, draw: sWeek },
  { name: "viral", from: A("pero") - 0.25, draw: sViral },
  { name: "rank", from: A("busca") - 0.25, draw: sRank },
  { name: "install", from: A("abres") - 0.3, draw: sInstall },
  { name: "publish", from: A("ojo") - 0.25, draw: sPublish },
  { name: "question", from: A("como", 41) - 0.3, draw: sQuestion },
  { name: "comment", from: A("comenta") - 0.25, draw: sComment },
  { name: "cta", from: A("y", 45.9) - 0.2, draw: sCTA },
];
