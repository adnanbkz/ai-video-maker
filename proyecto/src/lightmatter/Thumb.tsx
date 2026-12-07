import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Lightmatter: chips que hablan con luz" (estilo de miniaturas, ver CLAUDE.md).
const INK = "#12081a";

const chip = (ctx: Ctx, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = "#ffb900";
  ctx.lineCap = "round";
  ctx.lineWidth = s * 0.04;
  for (let i = 0; i < 7; i++) {
    const o = -s / 2 + ((i + 0.5) * s) / 7;
    for (const [x1, y1, x2, y2] of [
      [o, -s / 2 - s * 0.1, o, -s / 2],
      [o, s / 2, o, s / 2 + s * 0.1],
      [-s / 2 - s * 0.1, o, -s / 2, o],
      [s / 2, o, s / 2 + s * 0.1, o],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }
  ctx.shadowColor = "rgba(20,211,214,0.9)";
  ctx.shadowBlur = 70;
  const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
  g.addColorStop(0, "#4a5576");
  g.addColorStop(1, "#141a2a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.09);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const g2 = ctx.createLinearGradient(-s / 3, -s / 3, s / 3, s / 3);
  g2.addColorStop(0, "#6b77a0");
  g2.addColorStop(1, "#2a3350");
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.roundRect(-s * 0.34, -s * 0.34, s * 0.68, s * 0.68, s * 0.05);
  ctx.fill();
  ctx.fillStyle = "#fff8ec";
  ctx.font = `900 ${s * 0.2}px Montserrat`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GPU", 0, 4);
  ctx.restore();
};

const beam = (ctx: Ctx, pts: [number, number][], color: string, w: number) => {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [lw, c, a, blur] of [
    [w * 3, color, 0.35, 40],
    [w, color, 1, 30],
    [w * 0.35, "#ffffff", 1, 0],
  ] as [number, string, number, number][]) {
    ctx.globalAlpha = a;
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
    ctx.stroke();
  }
  ctx.restore();
};

export const drawLightmatterThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.ia, 1500);
  burst(ctx, 560, 1130, PAL.ia.burst);
  floorShadow(ctx, 560, 1480, 480);
  glow(ctx, 560, 1130, 520, "rgba(60,255,240,0.5)");
  // rayos de luz de colores entre chips
  const cols = ["#14D3D6", "#b38bff", "#ff5ad1", "#ffe04a", "#5ee07a"];
  cols.forEach((c, i) => beam(ctx, [[-40, 900 + i * 70], [250, 820 + i * 60], [350, 1250 - i * 40], [560, 1140]], c, 16));
  cols.forEach((c, i) => beam(ctx, [[560, 1140], [780, 1000 + i * 50], [880, 1300 - i * 60], [1120, 1000 + i * 80]], c, 16));
  chip(ctx, 560, 1140, 400, 0.08);
  // cobre tachado
  ctx.save();
  ctx.translate(250, 1460);
  ctx.rotate(-0.12);
  const cg = ctx.createLinearGradient(0, -40, 0, 40);
  cg.addColorStop(0, "#ffd0a0");
  cg.addColorStop(0.4, "#d9814a");
  cg.addColorStop(1, "#7a3a18");
  ctx.fillStyle = cg;
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-170, -45, 340, 90, 45);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#ff3b3b";
  ctx.lineWidth = 30;
  ctx.lineCap = "round";
  ctx.shadowColor = "#ff3b3b";
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.moveTo(-110, -110);
  ctx.lineTo(110, 110);
  ctx.moveTo(110, -110);
  ctx.lineTo(-110, 110);
  ctx.stroke();
  ctx.restore();
  sticker(ctx, 250, 1360, "ADIÓS COBRE", { size: 46, bg: "#e23b4a", rot: -0.12 });
  thumbMascot(ctx, { x: 880, y: 1790, s: 0.42, talk: 1, look: [-0.7, -0.6], armR: 1.3, armL: 0.2 });
  starBurst(ctx, 870, 880, 115, "4.400 M$", { rot: 0.12 });
  sparkle(ctx, 990, 1120, 30);
  sparkle(ctx, 90, 1080, 26);
  sparkle(ctx, 700, 860, 22);
  headline(
    ctx,
    [
      { s: "CHIPS QUE", size: 130, rot: -0.03 },
      { s: "HABLAN CON LUZ", size: 132, color: "#7ff6f0", glow: "rgba(20,211,214,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const LightmatterThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawLightmatterThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
