import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow, rr, text } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel de la PS5 (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// PS5 de pie, vista frontal: núcleo negro y dos alas blancas que se abren arriba
const ps5 = (ctx: Ctx, x: number, y: number, h: number, rot = -0.07) => {
  const w = h * 0.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineJoin = "round";
  // halo azul
  glow(ctx, 0, -h * 0.5, h * 0.55, "rgba(70,140,255,0.55)");
  // núcleo negro
  const core = ctx.createLinearGradient(-w * 0.16, 0, w * 0.16, 0);
  core.addColorStop(0, "#07080d");
  core.addColorStop(0.5, "#2a2d38");
  core.addColorStop(1, "#07080d");
  ctx.fillStyle = core;
  rr(ctx, -w * 0.16, -h * 0.97, w * 0.32, h * 0.95, 18);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // ranuras de ventilación
  ctx.fillStyle = "rgba(120,130,160,0.35)";
  for (let i = 0; i < 9; i++) rr(ctx, -w * 0.09, -h * 0.9 + i * 16, w * 0.18, 6, 3), ctx.fill();
  // botón y lector
  ctx.fillStyle = "#3a3f4f";
  rr(ctx, -w * 0.1, -h * 0.42, w * 0.2, 10, 5);
  ctx.fill();
  // alas
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const inner = w * 0.13;
    ctx.beginPath();
    ctx.moveTo(inner, -h * 0.99);
    ctx.bezierCurveTo(w * 0.4, -h * 1.0, w * 0.66, -h * 1.03, w * 0.68, -h * 0.95);
    ctx.bezierCurveTo(w * 0.5, -h * 0.7, w * 0.3, -h * 0.45, w * 0.31, -h * 0.08);
    ctx.quadraticCurveTo(w * 0.31, 0, w * 0.25, 0);
    ctx.lineTo(inner, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(inner, 0, w * 0.55, 0);
    g.addColorStop(0, side < 0 ? "#cfd5e3" : "#ffffff");
    g.addColorStop(0.55, side < 0 ? "#eef1f8" : "#f6f8fc");
    g.addColorStop(1, side < 0 ? "#aab2c6" : "#d6dbe6");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // brillo del borde
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.58, -h * 0.93);
    ctx.bezierCurveTo(w * 0.42, -h * 0.7, w * 0.26, -h * 0.45, w * 0.26, -h * 0.12);
    ctx.stroke();
    // luz azul entre ala y núcleo
    ctx.save();
    ctx.shadowColor = "#4f9dff";
    ctx.shadowBlur = 24;
    ctx.strokeStyle = "#8cc4ff";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(inner + 2, -h * 0.94);
    ctx.lineTo(inner + 2, -h * 0.04);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  // peana
  ctx.fillStyle = "#14161e";
  ctx.beginPath();
  ctx.ellipse(0, 4, w * 0.3, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

const GAMES = [
  { t: "GTA V", a: "#ff9a3d", b: "#1aa59b" },
  { t: "SPIDER-MAN", a: "#e8283a", b: "#2b4fc7" },
  { t: "SILENT HILL", a: "#9aa1a8", b: "#2a2e33" },
];

// Monitor de PC con los juegos arrancando
const monitor = (ctx: Ctx, cx: number, cy: number, w: number, rot = 0.05) => {
  const h = w * 0.62;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  glow(ctx, 0, 0, w * 0.9, "rgba(120,200,255,0.45)");
  // pie
  ctx.fillStyle = "#1c1f2a";
  ctx.beginPath();
  ctx.moveTo(-w * 0.07, h / 2);
  ctx.lineTo(w * 0.07, h / 2);
  ctx.lineTo(w * 0.1, h / 2 + 110);
  ctx.lineTo(-w * 0.1, h / 2 + 110);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  rr(ctx, -w * 0.26, h / 2 + 100, w * 0.52, 26, 13);
  ctx.fill();
  ctx.stroke();
  // marco
  ctx.fillStyle = "#171a24";
  rr(ctx, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 26);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.stroke();
  // pantalla
  const sc = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  sc.addColorStop(0, "#1b3d7a");
  sc.addColorStop(1, "#0b1530");
  ctx.fillStyle = sc;
  rr(ctx, -w / 2, -h / 2, w, h, 10);
  ctx.fill();
  // carátulas
  const cw = w * 0.27;
  const ch = cw * 1.32;
  GAMES.forEach((g, i) => {
    const x = -w * 0.33 + i * w * 0.33;
    const y = 8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i - 1) * 0.05);
    const gg = ctx.createLinearGradient(0, -ch / 2, 0, ch / 2);
    gg.addColorStop(0, g.a);
    gg.addColorStop(1, g.b);
    ctx.fillStyle = gg;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 10);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = "#2563eb";
    rr(ctx, -cw / 2, -ch / 2, cw, ch * 0.13, 8);
    ctx.fill();
    text(ctx, "PS5", -cw / 2 + 30, -ch / 2 + ch * 0.065, { size: 20, weight: 900, color: "#fff" });
    text(ctx, g.t, 0, ch * 0.2, { size: 30, weight: 900, color: "#fff", maxWidth: cw - 16, stroke: INK, strokeWidth: 6 });
    ctx.restore();
  });
  // barra "jugando"
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  rr(ctx, -w * 0.4, h / 2 - 40, w * 0.8, 14, 7);
  ctx.fill();
  ctx.fillStyle = "#46e38a";
  rr(ctx, -w * 0.4, h / 2 - 40, w * 0.62, 14, 7);
  ctx.fill();
  // reflejo
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(-w * 0.05, -h / 2);
  ctx.lineTo(-w * 0.35, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

export const drawPS5Thumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 560, 1080, PAL.dusk.burst);
  floorShadow(ctx, 270, 1452, 190);
  floorShadow(ctx, 735, 1452, 250);
  monitor(ctx, 735, 1095, 500);
  ps5(ctx, 265, 1450, 600, -0.06);
  curvyArrow(ctx, [330, 860], [560, 950], [430, 790]);
  starBurst(ctx, 905, 850, 120, "GRATIS", { rot: 0.16 });
  thumbMascot(ctx, { x: 560, y: 1640, s: 0.44, talk: 1, look: [0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 900, 34);
  sparkle(ctx, 980, 1250, 26);
  sparkle(ctx, 460, 1220, 20);
  sticker(ctx, 540, 330, "CÓDIGO ABIERTO", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "LA PS5", size: 150, rot: -0.03 },
      { s: "EN TU PC", size: 186, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const PS5ColorThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawPS5Thumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
