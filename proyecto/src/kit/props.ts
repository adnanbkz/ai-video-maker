import { C, Ctx, W, H, circle, clamp, glow, rng, rr, text, vGrad } from "./core";

// ---------- escenarios ----------
export const skyDusk = (ctx: Ctx, dark = 0) => {
  ctx.fillStyle = vGrad(ctx, 0, H, [
    [0, mix("#4a3d6e", "#07050b", dark)],
    [0.45, mix("#8a76b3", "#120a12", dark)],
    [0.7, mix("#e9a77a", "#3a1408", dark)],
    [1, mix("#2b2138", "#050307", dark)],
  ]);
  ctx.fillRect(0, 0, W, H);
};

export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  t = clamp(t);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r},${g},${bl})`;
};

export type WinState = (i: number, j: number) => { on: number; color?: string };

// Edificio con ventanas cálidas
export const building = (
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { color?: string; cols?: number; rows?: number; win?: WinState; seed?: number; edge?: string } = {},
) => {
  const cols = o.cols ?? 3;
  const rows = o.rows ?? 6;
  ctx.fillStyle = o.color ?? C.plum;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = o.edge ?? "rgba(255,210,160,0.08)";
  ctx.fillRect(x, y, w, 6);
  const mx = w * 0.14;
  const gw = (w - mx * 2) / cols;
  const gh = Math.min(gw * 1.3, (h - 60) / rows);
  const r = rng(o.seed ?? 3);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const wx = x + mx + i * gw + gw * 0.18;
      const wy = y + 50 + j * gh;
      const ww = gw * 0.64;
      const wh = gh * 0.68;
      if (wy + wh > y + h - 20) continue;
      const st = o.win ? o.win(i, j) : { on: r() > 0.35 ? 1 : 0 };
      ctx.fillStyle = "#1b1424";
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      ctx.fillStyle = mix("#2a2033", st.color ?? "#f2b46e", st.on);
      ctx.fillRect(wx, wy, ww, wh);
      if (st.on > 0.05) {
        ctx.fillStyle = `rgba(255,236,200,${0.35 * st.on})`;
        ctx.fillRect(wx, wy, ww, wh * 0.35);
      }
      ctx.fillStyle = "#1b1424";
      ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      ctx.fillRect(wx, wy + wh * 0.45 - 2, ww, 4);
    }
};

export const streetLamp = (ctx: Ctx, x: number, y: number, h: number, on = 1) => {
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.quadraticCurveTo(x, y - h - 40, x + 50, y - h - 40);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  rr(ctx, x + 40, y - h - 46, 40, 16, 6);
  ctx.fill();
  if (on > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createLinearGradient(0, y - h - 30, 0, y);
    g.addColorStop(0, `rgba(255,220,160,${0.22 * on})`);
    g.addColorStop(1, "rgba(255,220,160,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + 50, y - h - 34);
    ctx.lineTo(x + 50 - 150, y);
    ctx.lineTo(x + 50 + 150, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, x + 60, y - h - 34, 70, "rgba(255,220,160,0.9)", on);
  }
};

export const tree = (ctx: Ctx, x: number, y: number, s = 1) => {
  ctx.fillStyle = C.ink;
  ctx.fillRect(x - 8 * s, y - 220 * s, 16 * s, 220 * s);
  for (const [dx, dy, r] of [
    [0, -300, 90],
    [-70, -250, 70],
    [70, -250, 70],
    [-30, -360, 60],
    [40, -350, 65],
  ]) {
    circle(ctx, x + dx * s, y + dy * s, r * s);
    ctx.fill();
  }
};

export const ground = (ctx: Ctx, y: number, color = "#241b2c") => {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, W, H - y);
  ctx.strokeStyle = "rgba(255,210,170,0.06)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const yy = y + 30 + i * i * 9;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.stroke();
  }
};

// Toldo a rayas de cafetería
export const awning = (ctx: Ctx, x: number, y: number, w: number, h: number, stripes = 10) => {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? "#d9cfc4" : "#8c3440";
    ctx.fillRect(x + i * sw, y, sw, h);
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2, y + h, sw / 2, 0, Math.PI);
    ctx.fill();
  }
};

// ---------- objetos ----------
export const tv = (ctx: Ctx, x: number, y: number, w: number, h: number, screen: (c: Ctx) => void) => {
  ctx.fillStyle = "#120d14";
  rr(ctx, x - 22, y - 22, w + 44, h + 44, 26);
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = vGrad(ctx, y, y + h, [
    [0, "#4a6fa5"],
    [1, "#2c4a78"],
  ]);
  ctx.fillRect(x, y, w, h);
  ctx.translate(x, y);
  screen(ctx);
  ctx.restore();
  // reflejo
  ctx.save();
  rr(ctx, x, y, w, h, 8);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "rgba(255,255,255,0.07)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
};

export const lowerThird = (ctx: Ctx, x: number, y: number, w: number, label: string, p: number, size = 44) => {
  const ww = w * clamp(p);
  if (ww <= 1) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, ww, 100);
  ctx.clip();
  ctx.fillStyle = "#e9e3dc";
  ctx.fillRect(x, y, 34, 100);
  ctx.fillStyle = vGrad(ctx, y, y + 100, [
    [0, "#c63a46"],
    [1, "#9e2531"],
  ]);
  ctx.fillRect(x + 34, y, w - 34, 100);
  text(ctx, label, x + 62, y + 52, { size, align: "left", color: "#f6efe8", spacing: 0.01, maxWidth: w - 90 });
  ctx.restore();
};

export const laptop = (ctx: Ctx, x: number, y: number, s: number, screen: (c: Ctx, w: number, h: number) => void, glowColor = "rgba(255,200,140,0.5)") => {
  const w = 360 * s;
  const h = 230 * s;
  ctx.save();
  ctx.fillStyle = "#17111c";
  rr(ctx, x - w / 2, y - h, w, h, 14 * s);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,210,170,0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  rr(ctx, x - w / 2 + 12 * s, y - h + 12 * s, w - 24 * s, h - 24 * s, 6 * s);
  ctx.clip();
  ctx.translate(x - w / 2 + 12 * s, y - h + 12 * s);
  screen(ctx, w - 24 * s, h - 24 * s);
  ctx.restore();
  ctx.fillStyle = "#231a2b";
  rr(ctx, x - w * 0.62, y - 4 * s, w * 1.24, 20 * s, 8 * s);
  ctx.fill();
  ctx.restore();
  glow(ctx, x, y - h / 2, w * 0.9, glowColor, 0.6);
};

export const serverRack = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, alarm = 0) => {
  ctx.fillStyle = "#1a1320";
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  const n = 7;
  const r = rng(9);
  for (let i = 0; i < n; i++) {
    const yy = y + 24 + i * ((h - 48) / n);
    ctx.fillStyle = "#2a2133";
    rr(ctx, x + 18, yy, w - 36, (h - 48) / n - 14, 6);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      const on = Math.sin(t * (4 + r() * 6) + r() * 9) > 0;
      const col = alarm > 0.5 ? (on ? "#ff4d5a" : "#4a1c22") : on ? "#9bf0b0" : "#2d4a35";
      ctx.fillStyle = col;
      circle(ctx, x + 40 + k * 26, yy + ((h - 48) / n - 14) / 2, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#130e17";
    rr(ctx, x + w - 140, yy + 14, 100, 12, 4);
    ctx.fill();
  }
};

export const padlock = (ctx: Ctx, x: number, y: number, s: number, open: number, color = C.warm) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = "#d9d2cc";
  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  ctx.beginPath();
  const lift = open * 50;
  ctx.save();
  ctx.translate(0, -lift);
  if (open > 0) {
    ctx.translate(-55, 0);
    ctx.rotate(-open * 0.5);
    ctx.translate(55, 0);
  }
  ctx.moveTo(-55, -10);
  ctx.lineTo(-55, -60);
  ctx.arc(0, -60, 55, Math.PI, 0);
  ctx.lineTo(55, -10 - (open > 0 ? 0 : 0));
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = color;
  rr(ctx, -90, -20, 180, 150, 26);
  ctx.fill();
  ctx.fillStyle = C.ink;
  circle(ctx, 0, 40, 20);
  ctx.fill();
  ctx.fillRect(-8, 40, 16, 45);
  ctx.restore();
};

export const key = (ctx: Ctx, x: number, y: number, s: number, rot: number, color = C.warm) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 16;
  circle(ctx, -40, 0, 30);
  ctx.stroke();
  ctx.fillRect(-12, -8, 90, 16);
  ctx.fillRect(50, 4, 12, 22);
  ctx.fillRect(70, 4, 12, 16);
  ctx.restore();
};

export const bug = (ctx: Ctx, x: number, y: number, s: number, t: number, color = C.red, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    const w = Math.sin(t * 25 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(-10, i * 18);
    ctx.lineTo(-52, i * 24 + w);
    ctx.moveTo(10, i * 18);
    ctx.lineTo(52, i * 24 - w);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-8, -40);
  ctx.lineTo(-22, -66);
  ctx.moveTo(8, -40);
  ctx.lineTo(22, -66);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  circle(ctx, 0, -32, 18);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 10, 30, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 50);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  circle(ctx, -12, 0, 6);
  circle(ctx, 14, 22, 5);
  ctx.fill();
  ctx.restore();
};

export const calendarPage = (ctx: Ctx, x: number, y: number, s: number, top: string, big: string, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -150, -160, 310, 340, 26);
  ctx.fill();
  ctx.fillStyle = "#f3ebe0";
  rr(ctx, -160, -170, 320, 340, 26);
  ctx.fill();
  ctx.save();
  rr(ctx, -160, -170, 320, 340, 26);
  ctx.clip();
  ctx.fillStyle = C.red;
  ctx.fillRect(-160, -170, 320, 90);
  ctx.restore();
  text(ctx, top, 0, -124, { size: 46, color: "#fff4ea", spacing: 0.12 });
  text(ctx, big, 0, 40, { size: big.length > 2 ? 110 : 150, color: C.ink, weight: 900 });
  ctx.fillStyle = "#3a2d33";
  for (const dx of [-90, 90]) {
    rr(ctx, dx - 9, -195, 18, 50, 9);
    ctx.fill();
  }
  ctx.restore();
};

export const envelope = (ctx: Ctx, x: number, y: number, s: number, rot = 0, open = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = "#efe4d4";
  rr(ctx, -130, -85, 260, 170, 14);
  ctx.fill();
  ctx.strokeStyle = "#c9b9a4";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-126, -80);
  ctx.lineTo(0, 15 - open * 150);
  ctx.lineTo(126, -80);
  ctx.stroke();
  ctx.fillStyle = C.red;
  circle(ctx, 0, 10 - open * 140, 22);
  ctx.fill();
  ctx.restore();
};

export const phpLogo = (ctx: Ctx, x: number, y: number, s: number, crack = 0, patch = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#7b7fb5";
  ctx.beginPath();
  ctx.ellipse(0, 0, 200, 106, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4f5285";
  ctx.lineWidth = 10;
  ctx.stroke();
  text(ctx, "php", 0, -6, { size: 150, color: "#1d1b2e", weight: 900, spacing: -0.02 });
  if (crack > 0) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 9;
    ctx.lineJoin = "miter";
    const pts = [
      [-30, -110],
      [-5, -60],
      [-40, -20],
      [10, 20],
      [-20, 60],
      [15, 110],
    ];
    const n = Math.max(1, Math.floor(crack * pts.length));
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  if (patch > 0) {
    ctx.save();
    ctx.rotate(-0.5);
    const sc = 1 + (1 - patch) * 1.5;
    ctx.scale(sc, sc);
    ctx.globalAlpha = clamp(patch * 2);
    ctx.fillStyle = "#f1c79a";
    rr(ctx, -150, -42, 300, 84, 40);
    ctx.fill();
    ctx.fillStyle = "#e3ad78";
    rr(ctx, -50, -36, 100, 72, 14);
    ctx.fill();
    ctx.fillStyle = "rgba(120,70,40,0.35)";
    for (const dx of [-110, -80, 80, 110])
      for (const dy of [-16, 16]) {
        circle(ctx, dx, dy, 4);
        ctx.fill();
      }
    ctx.restore();
  }
  ctx.restore();
};

// Icono de ventana de navegador (una "web")
export const webCard = (ctx: Ctx, x: number, y: number, w: number, h: number, on: number, accent = "#a99bd0") => {
  ctx.save();
  ctx.fillStyle = mix("#2a2133", "#3a2f4c", on);
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = mix("#1c1524", accent, on);
  rr(ctx, x, y, w, h * 0.2, 14);
  ctx.fill();
  ctx.fillRect(x, y + h * 0.1, w, h * 0.1);
  ctx.fillStyle = mix("#3a2f4c", "#f3ebe0", on * 0.9);
  for (let i = 0; i < 3; i++) {
    rr(ctx, x + w * 0.12, y + h * (0.34 + i * 0.18), w * (0.76 - i * 0.18), h * 0.08, 6);
    ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    circle(ctx, x + 16 + i * 16, y + h * 0.1, 4);
    ctx.fill();
  }
  ctx.restore();
  if (on > 0.5) glow(ctx, x + w / 2, y + h / 2, w * 0.9, "rgba(169,155,208,0.35)", on);
};

export const check = (ctx: Ctx, x: number, y: number, s: number, p: number, color = C.cream, lw = 14) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const pts: [number, number][] = [
    [-0.5, 0],
    [-0.15, 0.35],
    [0.55, -0.4],
  ];
  const len1 = 0.5;
  ctx.beginPath();
  ctx.moveTo(x + pts[0][0] * s, y + pts[0][1] * s);
  if (p < len1) {
    const q = p / len1;
    ctx.lineTo(x + (pts[0][0] + (pts[1][0] - pts[0][0]) * q) * s, y + (pts[0][1] + (pts[1][1] - pts[0][1]) * q) * s);
  } else {
    const q = (p - len1) / (1 - len1);
    ctx.lineTo(x + pts[1][0] * s, y + pts[1][1] * s);
    ctx.lineTo(x + (pts[1][0] + (pts[2][0] - pts[1][0]) * q) * s, y + (pts[1][1] + (pts[2][1] - pts[1][1]) * q) * s);
  }
  ctx.stroke();
  ctx.restore();
};

export const magnifier = (ctx: Ctx, x: number, y: number, s: number, rot = -0.6) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -90);
  ctx.stroke();
  ctx.lineWidth = 14;
  circle(ctx, 0, -150, 62);
  ctx.fillStyle = "rgba(127,230,218,0.18)";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

export const codeLines = (ctx: Ctx, x: number, y: number, w: number, lines: number, t: number, seed = 5, color = "rgba(255,230,200,0.5)") => {
  const r = rng(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < lines; i++) {
    const indent = Math.floor(r() * 3) * 30;
    const len = 0.25 + r() * 0.6;
    rr(ctx, x + indent, y + i * 34, (w - indent) * len, 14, 7);
    ctx.fill();
    if (r() > 0.6) {
      ctx.fillStyle = "rgba(244,178,107,0.7)";
      rr(ctx, x + indent + (w - indent) * len + 14, y + i * 34, 60, 14, 7);
      ctx.fill();
      ctx.fillStyle = color;
    }
  }
  ctx.restore();
};

export const progressBar = (ctx: Ctx, x: number, y: number, w: number, h: number, p: number) => {
  ctx.fillStyle = "#2a2133";
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (p > 0.01) {
    ctx.fillStyle = vGrad(ctx, y, y + h, [
      [0, "#ffd08a"],
      [1, "#e8893a"],
    ]);
    rr(ctx, x, y, Math.max(h, w * clamp(p)), h, h / 2);
    ctx.fill();
  }
};

export const pill = (ctx: Ctx, x: number, y: number, label: string, a: number, size = 44, bg = "rgba(20,14,26,0.85)", fg = C.cream) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(a);
  ctx.font = `800 ${size}px Montserrat`;
  const w = ctx.measureText(label).width + size * 1.4;
  const h = size * 1.7;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,178,107,0.7)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x, y + 2, { size, color: fg, alpha: clamp(a) });
};

export const flag = (ctx: Ctx, x: number, y: number, t: number) => {
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 300);
  ctx.stroke();
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = (i + j) % 2 ? C.cream : C.ink;
      const wv = Math.sin(t * 6 + i * 0.8) * 6;
      ctx.fillRect(x + 6 + i * 40, y - 300 + j * 36 + wv, 40, 36);
    }
};

export const phone = (ctx: Ctx, x: number, y: number, s: number, screen: (c: Ctx, w: number, h: number) => void) => {
  const w = 300 * s;
  const h = 600 * s;
  ctx.save();
  ctx.fillStyle = "#120d16";
  rr(ctx, x - w / 2, y - h / 2, w, h, 44 * s);
  ctx.fill();
  ctx.save();
  rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, h - 28 * s, 32 * s);
  ctx.clip();
  ctx.translate(x - w / 2 + 14 * s, y - h / 2 + 14 * s);
  screen(ctx, w - 28 * s, h - 28 * s);
  ctx.restore();
  ctx.restore();
};
