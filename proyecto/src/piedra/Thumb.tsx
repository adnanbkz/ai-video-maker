import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "de piedra a procesador" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

const rock = (ctx: Ctx, x: number, y: number, w: number) => {
  const k = w / 300;
  ctx.save();
  ctx.translate(x - 150 * k, y - 117 * k);
  ctx.scale(k, k);
  const p = new Path2D("M30 150 C10 100 40 40 110 22 C170 6 250 20 282 80 C302 120 290 186 230 210 C170 232 80 228 46 196 C36 186 34 166 30 150 Z");
  const g = ctx.createRadialGradient(110, 70, 10, 150, 117, 200);
  g.addColorStop(0, "#d4cfdd");
  g.addColorStop(0.45, "#8a83a0");
  g.addColorStop(1, "#3a3350");
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.lineWidth = 12;
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.stroke(p);
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.stroke(new Path2D("M60 80 C110 100 170 70 250 96 M48 140 C120 150 180 120 270 150 M90 196 C140 176 200 190 240 176"));
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.beginPath();
  ctx.ellipse(100, 60, 40, 16, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const cpu = (ctx: Ctx, x: number, y: number, w: number) => {
  ctx.save();
  glow(ctx, x, y, w * 1.1, "rgba(40,230,220,0.55)");
  ctx.translate(x - w / 2, y - w / 2);
  const k = w / 300;
  ctx.scale(k, k);
  ctx.rotate(0.06);
  const pcb = ctx.createLinearGradient(0, 0, 0, 300);
  pcb.addColorStop(0, "#26995c");
  pcb.addColorStop(1, "#0f4a2c");
  ctx.fillStyle = pcb;
  ctx.beginPath();
  ctx.roundRect(10, 10, 280, 280, 22);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#F4C04E";
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(34 + i * 20, 20, 9, 18);
    ctx.fillRect(34 + i * 20, 262, 9, 18);
    ctx.fillRect(20, 34 + i * 20, 18, 9);
    ctx.fillRect(262, 34 + i * 20, 18, 9);
  }
  const ihs = ctx.createLinearGradient(55, 55, 245, 245);
  ihs.addColorStop(0, "#ffffff");
  ihs.addColorStop(0.45, "#bcc3d2");
  ihs.addColorStop(1, "#7d8496");
  ctx.fillStyle = ihs;
  ctx.beginPath();
  ctx.roundRect(55, 55, 190, 190, 18);
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(110, 64);
  ctx.lineTo(64, 110);
  ctx.fill();
  ctx.restore();
};

export const drawPiedraThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 760, 1060, PAL.dusk.burst);
  floorShadow(ctx, 330, 1430, 240);
  floorShadow(ctx, 790, 1300, 240);
  rock(ctx, 320, 1250, 470);
  cpu(ctx, 780, 1030, 400);
  curvyArrow(ctx, [380, 1050], [600, 900], [430, 880]);
  thumbMascot(ctx, { x: 800, y: 1700, s: 0.4, talk: 1, look: [-0.8, -0.6], armR: 1.25, armL: 0.15 });
  starBurst(ctx, 200, 1600, 100, "2.000 °C", { rot: -0.12 });
  sparkle(ctx, 1000, 820, 30);
  sparkle(ctx, 120, 940, 26);
  sparkle(ctx, 620, 1240, 22);
  sticker(ctx, 540, 330, "PASO A PASO", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "DE PIEDRA", size: 165, rot: -0.03 },
      { s: "A CHIP", size: 210, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const PiedraThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawPiedraThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
