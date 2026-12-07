import { Ctx, W, glow, rays, dust, text, rr, pop } from "../kit/core";
import { mascot } from "../kit/mascota";
import { phone } from "../kit/props";
import { IMG } from "./scenes";

// Miniatura del Short (fotograma fijo)
const photo = (c: Ctx, key: string, w: number, h: number, fy = 0.4) => {
  const im = IMG[key];
  if (!im) return;
  const k = Math.max(w / im.width, h / im.height);
  c.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) * fy, im.width * k, im.height * k);
};

export const drawThumb = (ctx: Ctx, t: number) => {
  const g = ctx.createRadialGradient(540, 980, 80, 540, 980, 1300);
  g.addColorStop(0, "#5a3a6e");
  g.addColorStop(1, "#0d0911");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 1920);
  rays(ctx, 540, 1000, 0.6, 1500, 16, 0.12, "255,200,220");
  glow(ctx, 540, 1000, 700, "rgba(240,120,160,0.45)");
  // móvil con la captura, la mitad derecha deshaciéndose en píxeles
  ctx.save();
  ctx.translate(540, 1030);
  ctx.rotate(-0.05);
  phone(ctx, 0, 0, 1.75, (c, w, h) => {
    photo(c, "ugc1", w, h);
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const cell = 30;
    for (let y = 0; y < h; y += cell)
      for (let x = w * 0.5; x < w; x += cell) {
        const p = (x - w * 0.5) / (w * 0.5);
        if (r() < p * 1.1) {
          c.fillStyle = r() < 0.5 ? "#0d0911" : `rgba(127,230,218,${0.5 + r() * 0.5})`;
          c.fillRect(x, y, cell + 1, cell + 1);
        }
      }
    // franjas glitch
    c.globalCompositeOperation = "lighter";
    [[0.3, "rgba(255,40,90,0.35)"], [0.55, "rgba(40,255,230,0.3)"], [0.72, "rgba(255,40,90,0.3)"]].forEach(([yy, col]) => {
      c.fillStyle = col as string;
      c.fillRect(0, h * (yy as number), w, 18);
    });
  });
  ctx.restore();
  // fragmentos que salen volando
  let s2 = 3;
  const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const x = 800 + r2() * 260;
    const y = 600 + r2() * 900;
    const sz = 14 + r2() * 26;
    ctx.fillStyle = r2() < 0.5 ? "rgba(127,230,218,0.9)" : "rgba(255,90,140,0.8)";
    ctx.fillRect(x, y, sz, sz);
  }
  dust(ctx, t, 3, 30, "255,210,230");
  // título
  text(ctx, "ESTA CHICA", W / 2, 230, { size: 120, weight: 900, color: "#fff1d6", glowColor: "rgba(244,178,107,0.9)", glowBlur: 30, spacing: 0.04, stroke: "#0d0911", strokeWidth: 16 });
  text(ctx, "NO EXISTE", W / 2, 370, { size: 150, weight: 900, color: "#ffe2e2", glowColor: "rgba(230,70,80,1)", glowBlur: 40, spacing: 0.04, stroke: "#0d0911", strokeWidth: 18 });
  // sello IA
  ctx.save();
  ctx.translate(250, 600);
  ctx.rotate(-0.2);
  ctx.fillStyle = "#d63c4a";
  rr(ctx, -150, -70, 300, 140, 30);
  ctx.fill();
  ctx.strokeStyle = "#fff1d6";
  ctx.lineWidth = 8;
  ctx.stroke();
  text(ctx, "100% IA", 0, 4, { size: 70, weight: 900, color: "#fff" });
  ctx.restore();
  // mascota sorprendida
  mascot(ctx, { x: 870, y: 1820, s: 0.48, t: 0.3, talk: 1, armR: 0.05, armL: 1.25, look: [-0.8, -0.6], aura: 0.9 });
  // franja inferior
  ctx.save();
  ctx.fillStyle = "rgba(13,9,17,0.85)";
  rr(ctx, 40, 1600, 640, 150, 40);
  ctx.fill();
  ctx.restore();
  text(ctx, "INFLUENCERS", 360, 1648, { size: 62, weight: 900, color: "#fff1d6", spacing: 0.06 });
  text(ctx, "DE IA", 360, 1712, { size: 56, weight: 900, color: "#7fe6da", glowColor: "rgba(127,230,218,0.9)", spacing: 0.1 });
  text(ctx, "noticiasde.ia", 80, 1850, { size: 40, align: "left", color: "rgba(255,241,214,0.85)", weight: 800, spacing: 0.06 });
};
