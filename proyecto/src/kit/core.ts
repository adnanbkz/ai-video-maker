// Kit de dibujo Canvas 2D para noticiasde.ia.
// Estilo: ilustración plana, figuras de palo negras con borde cálido,
// luz cálida de atardecer, desenfoque de profundidad, viñeta y grano.

export type Ctx = CanvasRenderingContext2D;

export const W = 1080;
export const H = 1920;
export const FONT = "Montserrat";

export const C = {
  ink: "#0e0b12",
  night: "#1a1424",
  plum: "#2b2138",
  plumLight: "#3d3050",
  dusk: "#6b5a8c",
  lavender: "#a99bd0",
  warm: "#f4b26b",
  warmLight: "#ffd9a0",
  cream: "#fff1d6",
  amber: "#e8893a",
  red: "#c8343f",
  redDark: "#8c1f2a",
  teal: "#7fe6da",
  tvBlue: "#3b5f93",
  white: "#ffffff",
};

// ---------- tiempo y easing ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
export const easeInOut = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
// "pop" con rebote suave: 0 -> 1 con overshoot
export const pop = (t: number) => {
  t = clamp(t);
  const c1 = 1.70158 * 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
// progreso 0..1 entre t0 y t0+dur
export const prog = (t: number, t0: number, dur: number) => clamp((t - t0) / dur);

// aleatorio determinista
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------- capas offscreen (para desenfoque de profundidad) ----------
const pool: HTMLCanvasElement[] = [];
let poolIdx = 0;
export const resetPool = () => {
  poolIdx = 0;
};
const getLayer = () => {
  if (!pool[poolIdx]) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    pool[poolIdx] = c;
  }
  const c = pool[poolIdx++];
  const x = c.getContext("2d")!;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, W, H);
  return { canvas: c, ctx: x };
};
export const releaseLayer = () => {
  poolIdx = Math.max(0, poolIdx - 1);
};

// Dibuja fn en una capa y la compone con desenfoque (px) y opacidad.
export const layer = (ctx: Ctx, blur: number, fn: (c: Ctx) => void, alpha = 1) => {
  const L = getLayer();
  fn(L.ctx);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  if (blur > 0.3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  ctx.drawImage(L.canvas, 0, 0);
  ctx.restore();
  releaseLayer();
};

// Renderiza fn a una capa y la devuelve (para transiciones). Llamar releaseLayer después.
export const renderToLayer = (fn: (c: Ctx) => void) => {
  const L = getLayer();
  fn(L.ctx);
  return L.canvas;
};

// ---------- cámara ----------
export const camera = (
  ctx: Ctx,
  opts: { zoom?: number; x?: number; y?: number; rot?: number; cx?: number; cy?: number },
) => {
  const { zoom = 1, x = 0, y = 0, rot = 0, cx = W / 2, cy = H / 2 } = opts;
  ctx.translate(cx + x, cy + y);
  ctx.rotate(rot);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);
};

export const shake = (t: number, t0: number, amount: number, dur = 0.5) => {
  const p = (t - t0) / dur;
  if (p < 0 || p > 1) return { x: 0, y: 0 };
  const k = amount * Math.pow(1 - p, 2);
  return { x: Math.sin(t * 91) * k, y: Math.cos(t * 77) * k };
};

// ---------- formas ----------
export const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

export const circle = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
};

export const glow = (ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
};

export const vGrad = (ctx: Ctx, y0: number, y1: number, stops: [number, string][]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

// ---------- texto ----------
export type TextOpts = {
  size: number;
  color?: string;
  glowColor?: string;
  glowBlur?: number;
  align?: CanvasTextAlign;
  weight?: number;
  spacing?: number; // em
  alpha?: number;
  stroke?: string;
  strokeWidth?: number;
  maxWidth?: number;
};

export const setFont = (ctx: Ctx, size: number, weight = 800) => {
  ctx.font = `${weight} ${size}px ${FONT}`;
};

export const text = (ctx: Ctx, s: string, x: number, y: number, o: TextOpts) => {
  ctx.save();
  let size = o.size;
  setFont(ctx, size, o.weight ?? 800);
  // @ts-ignore letterSpacing existe en Chrome
  ctx.letterSpacing = `${(o.spacing ?? 0) * size}px`;
  if (o.maxWidth) {
    const w = ctx.measureText(s).width;
    if (w > o.maxWidth) {
      size = (size * o.maxWidth) / w;
      setFont(ctx, size, o.weight ?? 800);
      // @ts-ignore
      ctx.letterSpacing = `${(o.spacing ?? 0) * size}px`;
    }
  }
  ctx.textAlign = o.align ?? "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = o.alpha ?? 1;
  if (o.stroke) {
    ctx.lineJoin = "round";
    ctx.lineWidth = o.strokeWidth ?? size * 0.12;
    ctx.strokeStyle = o.stroke;
    ctx.strokeText(s, x, y);
  }
  if (o.glowColor) {
    ctx.shadowColor = o.glowColor;
    ctx.shadowBlur = o.glowBlur ?? size * 0.5;
  }
  ctx.fillStyle = o.color ?? C.cream;
  ctx.fillText(s, x, y);
  if (o.glowColor) ctx.fillText(s, x, y);
  ctx.restore();
};

export const measure = (ctx: Ctx, s: string, size: number, weight = 800, spacing = 0) => {
  ctx.save();
  setFont(ctx, size, weight);
  // @ts-ignore
  ctx.letterSpacing = `${spacing * size}px`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
};

// Título con brillo cálido que aparece con "pop" (estilo de las referencias)
export const title = (
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  t: number,
  t0: number,
  o: Partial<TextOpts> & { out?: number } = {},
) => {
  const p = pop(prog(t, t0, 0.45));
  const fadeOut = o.out !== undefined ? 1 - prog(t, o.out, 0.25) : 1;
  const a = clamp(prog(t, t0, 0.2)) * fadeOut;
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p);
  text(ctx, s, 0, 0, {
    size: 84,
    color: C.cream,
    glowColor: "rgba(244,178,107,0.9)",
    glowBlur: 34,
    spacing: 0.08,
    maxWidth: 940,
    ...o,
    alpha: a,
  });
  ctx.restore();
};

// ---------- post-proceso ----------
export const vignette = (ctx: Ctx, strength = 0.75) => {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(5,2,8,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
};

let grainTiles: HTMLCanvasElement[] = [];
export const grain = (ctx: Ctx, frame: number, amount = 0.06) => {
  if (!grainTiles.length) {
    const r = rng(42);
    for (let k = 0; k < 4; k++) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const x = c.getContext("2d")!;
      const img = x.createImageData(256, 256);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = r() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      x.putImageData(img, 0, 0);
      grainTiles.push(c);
    }
  }
  ctx.save();
  ctx.globalAlpha = amount;
  ctx.globalCompositeOperation = "overlay";
  const pat = ctx.createPattern(grainTiles[frame % 4], "repeat")!;
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
};

// Polvo flotante iluminado
export const dust = (ctx: Ctx, t: number, seed = 1, n = 40, color = "255,220,170") => {
  const r = rng(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const x0 = r() * W;
    const y0 = r() * H;
    const sp = 6 + r() * 18;
    const size = 1.5 + r() * 3.5;
    const ph = r() * 10;
    const x = (x0 + Math.sin(t * 0.4 + ph) * 30 + t * sp * 0.5) % W;
    const y = (y0 - t * sp + H * 4) % H;
    const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph));
    ctx.fillStyle = `rgba(${color},${a.toFixed(3)})`;
    circle(ctx, x, y, size);
    ctx.fill();
  }
  ctx.restore();
};

// Rayos de luz desde un punto
export const rays = (ctx: Ctx, x: number, y: number, t: number, len = 1400, n = 14, alpha = 0.12, color = "255,230,190") => {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + t * 0.05;
    const w = 0.05 + 0.03 * Math.sin(i * 3.1 + t);
    const g = ctx.createRadialGradient(x, y, 0, x, y, len);
    g.addColorStop(0, `rgba(${color},${alpha})`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, len, a - w, a + w);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
};
