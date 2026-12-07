import { C, Ctx, W, H, glow, layer, rng, rr, text, vGrad } from "./core";
import { building } from "./props";
import { mascot, Mascot } from "./mascota";

// ---------- Miniaturas coloridas (Adnan, 2026-10-27) ----------
// Vuelta al look de los primeros reels (atardecer morado/ámbar, rayos, ciudad cálida, títulos con brillo),
// pero más gráfico: objeto protagonista grande con volumen, rayos de cómic, pegatinas y la mascota reaccionando.
// Uso: ver src/ps5/Thumb.tsx. Orden: thumbBg → burst → (objeto protagonista) → mascota → títulos → pegatinas → thumbFinish.

export type ThumbPalette = { top: string; mid: string; low: string; burst: string };
export const PAL: Record<string, ThumbPalette> = {
  dusk: { top: "#1d0f33", mid: "#5b2a7a", low: "#f08a4b", burst: "255,190,120" }, // por defecto
  alerta: { top: "#2a0710", mid: "#7a1730", low: "#ff7a3d", burst: "255,140,110" }, // peligro / hackeos
  ia: { top: "#071a2e", mid: "#3a2a85", low: "#1fd3c9", burst: "140,255,240" }, // IA / ciencia
};

// Cielo degradado + ciudad desenfocada con ventanas ámbar
export const thumbBg = (ctx: Ctx, p: ThumbPalette = PAL.dusk, horizon = 1500) => {
  ctx.fillStyle = vGrad(ctx, 0, H, [
    [0, p.top],
    [0.42, p.mid],
    [0.74, p.low],
    [1, "#1a0d1f"],
  ]);
  ctx.fillRect(0, 0, W, H);
  // sol grande detrás de todo
  glow(ctx, W / 2, horizon - 260, 900, `rgba(${p.burst},0.55)`);
  layer(ctx, 7, (c) => {
    const r = rng(11);
    let x = -40;
    while (x < W + 40) {
      const w = 110 + r() * 120;
      const h = 260 + r() * 420;
      building(c, x, horizon - h, w, h + 400, { color: "#2a1838", cols: 3, rows: 12, seed: Math.floor(r() * 99) });
      x += w + 6;
    }
  });
  ctx.fillStyle = vGrad(ctx, horizon - 40, H, [
    [0, "rgba(26,13,31,0)"],
    [0.25, "rgba(26,13,31,0.85)"],
    [1, "#120914"],
  ]);
  ctx.fillRect(0, horizon - 40, W, H);
};

// Rayos de cómic alternos desde el protagonista (más marcados que rays())
export const burst = (ctx: Ctx, x: number, y: number, color = "255,200,140", n = 22, alpha = 0.16, len = 1600) => {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y, 40, x, y, len);
  g.addColorStop(0, `rgba(${color},${alpha * 1.6})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, len, a, a + Math.PI / n);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  glow(ctx, x, y, 520, `rgba(${color},0.5)`);
};

// Sombra de suelo bajo un objeto
export const floorShadow = (ctx: Ctx, x: number, y: number, w: number) => {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, w);
  g.addColorStop(0, "rgba(8,3,12,0.75)");
  g.addColorStop(1, "rgba(8,3,12,0)");
  ctx.fillStyle = g;
  ctx.scale(1, 0.18);
  ctx.beginPath();
  ctx.arc(x, y / 0.18, w, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// Titular tipo pegatina: sombra sólida desplazada + contorno grueso + brillo
export type Line = { s: string; size: number; color?: string; glow?: string; rot?: number };
export const headline = (ctx: Ctx, lines: Line[], y0: number, gap = 0.95) => {
  let y = y0;
  for (const l of lines) {
    y += l.size * 0.5;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(l.rot ?? 0);
    const o = { size: l.size, weight: 900, spacing: 0.02, maxWidth: 990 };
    text(ctx, l.s, 8, 12, { ...o, color: "#12081a", stroke: "#12081a", strokeWidth: l.size * 0.2 });
    text(ctx, l.s, 0, 0, {
      ...o,
      color: l.color ?? C.cream,
      glowColor: l.glow ?? "rgba(255,170,90,0.95)",
      glowBlur: 34,
      stroke: "#12081a",
      strokeWidth: l.size * 0.16,
    });
    ctx.restore();
    y += l.size * 0.5 * gap + l.size * 0.05;
  }
  return y;
};

// Pegatina inclinada (etiqueta corta)
export const sticker = (ctx: Ctx, x: number, y: number, label: string, o: { size?: number; bg?: string; fg?: string; rot?: number } = {}) => {
  const size = o.size ?? 46;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.rot ?? -0.05);
  ctx.font = `900 ${size}px Montserrat`;
  const w = ctx.measureText(label).width + size * 1.3;
  const h = size * 1.75;
  ctx.fillStyle = "#12081a";
  rr(ctx, -w / 2 + 7, -h / 2 + 9, w, h, h * 0.32);
  ctx.fill();
  ctx.fillStyle = o.bg ?? "#e23b4a";
  rr(ctx, -w / 2, -h / 2, w, h, h * 0.32);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#12081a";
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  rr(ctx, -w / 2 + 10, -h / 2 + 8, w - 20, h * 0.3, h * 0.15);
  ctx.fill();
  text(ctx, label, 0, 3, { size, weight: 900, color: o.fg ?? "#fff" });
  ctx.restore();
};

// Estallido de cómic con texto ("¡GRATIS!")
export const starBurst = (ctx: Ctx, x: number, y: number, r: number, label: string, o: { bg?: string; fg?: string; rot?: number } = {}) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.rot ?? 0.12);
  const path = (k: number) => {
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i < n * 2; i++) {
      const rad = i % 2 ? r * 0.74 * k : r * k;
      const a = (i / (n * 2)) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
  };
  ctx.translate(7, 9);
  path(1);
  ctx.fillStyle = "#12081a";
  ctx.fill();
  ctx.translate(-7, -9);
  path(1);
  ctx.fillStyle = o.bg ?? "#ffd23f";
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#12081a";
  ctx.stroke();
  text(ctx, label, 0, 4, { size: r * 0.42, weight: 900, color: o.fg ?? "#12081a", maxWidth: r * 1.4 });
  ctx.restore();
};

// Destellos de 4 puntas
export const sparkle = (ctx: Ctx, x: number, y: number, s: number, color = "#fff6d8") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = color;
  ctx.shadowBlur = s * 0.8;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
};

// Flecha curva dibujada (de a a b, curvada hacia "bend")
export const curvyArrow = (ctx: Ctx, a: [number, number], b: [number, number], bend: [number, number], color = "#ffd23f", lw = 22) => {
  const ang = Math.atan2(b[1] - bend[1], b[0] - bend[0]);
  const head = lw * 2.4;
  const end: [number, number] = [b[0] - Math.cos(ang) * head * 0.6, b[1] - Math.sin(ang) * head * 0.6];
  const draw = (c: string, w: number, dx = 0, dy = 0) => {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.quadraticCurveTo(bend[0], bend[1], end[0], end[1]);
    ctx.stroke();
    ctx.translate(b[0], b[1]);
    ctx.rotate(ang);
    const k = (w - lw) / 2;
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(-head - k, -head * 0.65 - k);
    ctx.lineTo(-head - k, head * 0.65 + k);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  draw("#12081a", lw + 14, 6, 8);
  draw("#12081a", lw + 14);
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 30;
  draw(color, lw);
  ctx.restore();
};

// Mascota protagonista con sombra en el suelo
export const thumbMascot = (ctx: Ctx, m: Omit<Mascot, "t"> & { t?: number }) => {
  const s = m.s ?? 0.45;
  floorShadow(ctx, m.x, m.y + 6, 260 * s);
  mascot(ctx, { t: 0.6, blink: false, bob: false, aura: 0.9, ...m });
};

// Marca + viñeta + grano suave
export const thumbFinish = (ctx: Ctx) => {
  const g = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.32, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(10,3,14,0.55)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  text(ctx, "noticiasde.ia", W / 2, 1812, { size: 42, weight: 800, color: "rgba(255,241,214,0.92)", spacing: 0.06, glowColor: "rgba(255,170,90,0.6)", glowBlur: 16 });
};
