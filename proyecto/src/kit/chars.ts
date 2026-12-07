import { C, Ctx, circle, glow, rr } from "./core";

// Ángulos en radianes, 0 = hacia abajo, positivo = hacia delante (derecha si dir=1)
export type Limb = [number, number];
export type Pose = {
  lean?: number;
  headTilt?: number;
  armB?: Limb; // brazo de atrás
  armF?: Limb; // brazo de delante
  legB?: Limb;
  legF?: Limb;
};
export type Face = "happy" | "neutral" | "worried" | "evil" | "shock" | "none";
export type Outfit = { kind: "none" | "hoodie" | "scarf" | "shirt" | "cap"; color?: string };

export type Figure = {
  x: number;
  y: number; // cadera
  s?: number;
  dir?: 1 | -1;
  pose?: Pose;
  face?: Face;
  outfit?: Outfit;
  rim?: string;
  robot?: boolean;
  visor?: number; // brillo del visor del robot 0..1
  blink?: boolean;
  alpha?: number;
};

const D = { torso: 150, upper: 78, fore: 72, thigh: 88, shin: 86, head: 58, lw: 21 };

const pt = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];

const limb = (ctx: Ctx, x: number, y: number, l: Limb, l1: number, l2: number) => {
  const [x1, y1] = pt(x, y, l[0], l1);
  const [x2, y2] = pt(x1, y1, l[0] + l[1], l2);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  return [x2, y2] as [number, number];
};

export const POSES = {
  stand: { lean: 0, armB: [-0.15, 0.1], armF: [0.15, -0.1], legB: [-0.12, 0.05], legF: [0.12, -0.05] } as Pose,
  wave: (t: number): Pose => ({ lean: 0, armB: [-0.15, 0.1], armF: [2.6 + Math.sin(t * 8) * 0.25, 0.5], legB: [-0.12, 0.05], legF: [0.12, -0.05] }),
  sit: { lean: 0.05, armB: [0.6, 0.9], armF: [0.75, 0.8], legB: [1.45, -1.5], legF: [1.55, -1.55] } as Pose,
  type: (t: number): Pose => ({
    lean: 0.18,
    armB: [0.9 + Math.sin(t * 22) * 0.06, 0.55],
    armF: [1.0 + Math.cos(t * 19) * 0.06, 0.5],
    legB: [1.45, -1.5],
    legF: [1.55, -1.55],
  }),
  run: (t: number, speed = 9): Pose => {
    const s = Math.sin(t * speed);
    return { lean: 0.25, armB: [-0.9 * s, 1.2], armF: [0.9 * s, 1.2], legB: [0.8 * s, -0.2 - 0.9 * Math.max(0, s)], legF: [-0.8 * s, -0.2 - 0.9 * Math.max(0, -s)] };
  },
  cheer: (t: number): Pose => ({ lean: -0.05, armB: [-2.6 + Math.sin(t * 9) * 0.15, -0.3], armF: [2.6 - Math.sin(t * 9) * 0.15, 0.3], legB: [-0.18, 0], legF: [0.18, 0] }),
  point: { lean: 0.05, armB: [-0.15, 0.15], armF: [1.6, 0], legB: [-0.12, 0.05], legF: [0.12, -0.05] } as Pose,
  shock: { lean: -0.12, armB: [-2.2, -0.6], armF: [2.2, 0.6], legB: [-0.25, 0.05], legF: [0.25, -0.05] } as Pose,
  inspect: (t: number): Pose => ({ lean: 0.2, armB: [-0.2, 0.2], armF: [1.25 + Math.sin(t * 2) * 0.08, 0.45], legB: [-0.18, 0.08], legF: [0.2, -0.05] }),
  pull: (p: number): Pose => ({ lean: 0, armB: [2.9 - p * 1.6, 0], armF: [2.9 - p * 1.6, 0], legB: [-0.12, 0.05], legF: [0.12, -0.05] }),
};

export const face = (ctx: Ctx, x: number, y: number, r: number, f: Face, dir: number, blink = false) => {
  if (f === "none") return;
  const fx = x + dir * r * 0.28;
  ctx.save();
  ctx.strokeStyle = C.cream;
  ctx.fillStyle = C.cream;
  ctx.lineCap = "round";
  ctx.lineWidth = r * 0.11;
  const ex = r * 0.3;
  const ey = y - r * 0.12;
  const eyes = (fn: (cx: number) => void) => [fx - ex, fx + ex].forEach(fn);
  if (f === "happy" || blink) {
    eyes((cx) => {
      ctx.beginPath();
      ctx.arc(cx, ey + r * 0.06, r * 0.13, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });
  } else if (f === "shock") {
    eyes((cx) => {
      ctx.beginPath();
      ctx.arc(cx, ey, r * 0.12, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else {
    eyes((cx) => {
      circle(ctx, cx, ey, r * 0.075);
      ctx.fill();
    });
  }
  if (f === "evil") {
    ctx.beginPath();
    ctx.moveTo(fx - ex - r * 0.16, ey - r * 0.26);
    ctx.lineTo(fx - ex + r * 0.14, ey - r * 0.14);
    ctx.moveTo(fx + ex + r * 0.16, ey - r * 0.26);
    ctx.lineTo(fx + ex - r * 0.14, ey - r * 0.14);
    ctx.stroke();
  }
  if (f === "worried") {
    ctx.beginPath();
    ctx.moveTo(fx - ex - r * 0.14, ey - r * 0.16);
    ctx.lineTo(fx - ex + r * 0.12, ey - r * 0.27);
    ctx.moveTo(fx + ex + r * 0.14, ey - r * 0.16);
    ctx.lineTo(fx + ex - r * 0.12, ey - r * 0.27);
    ctx.stroke();
  }
  const my = y + r * 0.3;
  ctx.beginPath();
  if (f === "happy") ctx.arc(fx, my - r * 0.14, r * 0.26, Math.PI * 0.18, Math.PI * 0.82);
  else if (f === "evil") ctx.arc(fx, my - r * 0.2, r * 0.32, Math.PI * 0.15, Math.PI * 0.85);
  else if (f === "worried") ctx.arc(fx, my + r * 0.12, r * 0.2, Math.PI * 1.2, Math.PI * 1.8);
  else if (f === "shock") ctx.arc(fx, my + r * 0.02, r * 0.1, 0, Math.PI * 2);
  else {
    ctx.moveTo(fx - r * 0.14, my);
    ctx.lineTo(fx + r * 0.14, my);
  }
  ctx.stroke();
  ctx.restore();
};

// Figura de palo completa. Devuelve posiciones útiles (manos, cabeza).
export const figure = (ctx: Ctx, f: Figure) => {
  const s = f.s ?? 1;
  const dir = f.dir ?? 1;
  const p = { ...POSES.stand, ...(f.pose ?? {}) };
  const rim = f.rim ?? C.warmLight;
  const out = { handF: [0, 0] as [number, number], handB: [0, 0] as [number, number], head: [0, 0] as [number, number] };
  ctx.save();
  ctx.globalAlpha = f.alpha ?? 1;
  ctx.translate(f.x, f.y);
  ctx.scale(s * dir, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const lean = p.lean ?? 0;
  const [sx, sy] = pt(0, 0, Math.PI - lean, D.torso);
  const neck = pt(sx, sy, Math.PI - lean - (p.headTilt ?? 0), D.head * 0.9);
  const hx = neck[0];
  const hy = neck[1];

  const pass = (rimPass: boolean) => {
    ctx.save();
    if (rimPass) ctx.translate(-5, -5);
    ctx.strokeStyle = rimPass ? rim : C.ink;
    ctx.fillStyle = rimPass ? rim : C.ink;
    ctx.lineWidth = D.lw;
    // atrás
    limb(ctx, sx, sy, p.armB!, D.upper, D.fore);
    limb(ctx, 0, 0, p.legB!, D.thigh, D.shin);
    // ropa (cuerpo)
    if (!rimPass && f.outfit && f.outfit.kind !== "none" && f.outfit.kind !== "cap") {
      ctx.save();
      ctx.fillStyle = f.outfit.color ?? C.red;
      ctx.beginPath();
      const w0 = f.outfit.kind === "hoodie" ? 44 : 34;
      ctx.moveTo(sx - w0 * 0.9, sy + 4);
      ctx.lineTo(sx + w0 * 0.9, sy + 4);
      ctx.lineTo(w0 * 0.7, 6);
      ctx.lineTo(-w0 * 0.7, 6);
      ctx.closePath();
      ctx.fill();
      if (f.outfit.kind === "hoodie") {
        // capucha detrás de la cabeza
        circle(ctx, hx - 6, hy + 4, D.head * 1.18);
        ctx.fill();
      }
      if (f.outfit.kind === "scarf") {
        rr(ctx, sx - 34, sy - 14, 68, 30, 14);
        ctx.fill();
        rr(ctx, sx - 30, sy, 22, 80, 10);
        ctx.fill();
      }
      ctx.restore();
    }
    // torso
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    // delante
    limb(ctx, 0, 0, p.legF!, D.thigh, D.shin);
    // cabeza
    if (f.robot) {
      rr(ctx, hx - D.head, hy - D.head * 0.9, D.head * 2, D.head * 1.8, D.head * 0.55);
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(hx, hy - D.head * 0.9);
      ctx.lineTo(hx, hy - D.head * 1.35);
      ctx.stroke();
      circle(ctx, hx, hy - D.head * 1.4, 11);
      ctx.fill();
    } else {
      circle(ctx, hx, hy, D.head);
      ctx.fill();
    }
    ctx.lineWidth = D.lw;
    const hf = limb(ctx, sx, sy, p.armF!, D.upper, D.fore);
    if (!rimPass) out.handF = hf;
    ctx.restore();
  };
  pass(true);
  pass(false);
  if (f.outfit?.kind === "cap") {
    ctx.fillStyle = f.outfit.color ?? C.warm;
    ctx.beginPath();
    ctx.arc(hx, hy - 6, D.head * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    rr(ctx, hx + 10, hy - 16, D.head * 1.1, 14, 7);
    ctx.fill();
  }
  if (f.outfit?.kind === "hoodie") {
    // borde de la capucha sobre la cabeza
    ctx.save();
    ctx.strokeStyle = f.outfit.color ?? C.plum;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(hx, hy, D.head + 6, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    ctx.restore();
  }
  if (f.robot) {
    const v = f.visor ?? 1;
    ctx.save();
    ctx.fillStyle = C.teal;
    ctx.shadowColor = C.teal;
    ctx.shadowBlur = 30 * v;
    ctx.globalAlpha = 0.6 + 0.4 * v;
    rr(ctx, hx - D.head * 0.72, hy - D.head * 0.38, D.head * 1.6, D.head * 0.62, D.head * 0.3);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (const ex of [-0.22, 0.42]) {
      ctx.beginPath();
      if (f.blink) {
        ctx.moveTo(hx + D.head * ex - 9, hy - D.head * 0.07);
        ctx.lineTo(hx + D.head * ex + 9, hy - D.head * 0.07);
      } else ctx.arc(hx + D.head * ex, hy - D.head * 0.02, 10, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.restore();
    // bombilla de la antena
    glow(ctx, f.x + (hx * s) * dir, f.y + (hy - D.head * 1.4) * s, 50 * s, "rgba(127,230,218,0.8)", v);
  } else {
    face(ctx, hx, hy, D.head, f.face ?? "happy", 1, f.blink);
  }
  ctx.restore();
  // posiciones en coordenadas del lienzo
  const tr = (q: [number, number]): [number, number] => [f.x + q[0] * s * dir, f.y + q[1] * s];
  out.handF = tr(out.handF);
  out.head = tr([hx, hy]);
  return out;
};

export const blinkAt = (t: number, seed = 0) => {
  const period = 3.1 + (seed % 3) * 0.7;
  return ((t + seed * 0.37) % period) < 0.12;
};
