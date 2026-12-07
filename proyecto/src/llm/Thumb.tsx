import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "cómo se fabrica un ChatGPT" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// una capa isométrica (rombo) con neuronas que brillan
const layer = (ctx: Ctx, cx: number, cy: number, w: number, hot: number) => {
  const h = w * 0.5;
  ctx.save();
  ctx.lineJoin = "round";
  // grosor de la placa
  ctx.beginPath();
  ctx.moveTo(cx - w, cy);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx + w, cy);
  ctx.lineTo(cx + w, cy + 22);
  ctx.lineTo(cx, cy + h + 22);
  ctx.lineTo(cx - w, cy + 22);
  ctx.closePath();
  ctx.fillStyle = "#1d2c7a";
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // cara de arriba
  ctx.beginPath();
  ctx.moveTo(cx, cy - h);
  ctx.lineTo(cx + w, cy);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w, cy);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - w, cy - h, cx + w, cy + h);
  g.addColorStop(0, "#9cc6ff");
  g.addColorStop(1, "#3d63e6");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.stroke();
  // neuronas
  const n = 6;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const u = (i + 0.5) / n - 0.5;
      const v = (j + 0.5) / n - 0.5;
      const x = cx + (u - v) * w * 0.86;
      const y = cy + (u + v) * h * 0.86;
      const on = ((i * 7 + j * 3 + hot) % 5) < 2;
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#e8fbff" : "rgba(20,40,120,0.55)";
      if (on) {
        ctx.shadowColor = "#9ff3ff";
        ctx.shadowBlur = 20;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  ctx.restore();
};

export const drawLLMThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.ia, 1480);
  burst(ctx, 600, 1120, PAL.ia.burst);
  glow(ctx, 620, 1100, 560, "rgba(160,220,255,0.4)");
  floorShadow(ctx, 640, 1450, 300);
  for (let k = 0; k < 7; k++) layer(ctx, 640, 1330 - k * 72, 300, k);
  // bocadillo de chat saliendo de la pila
  ctx.save();
  ctx.translate(800, 860);
  ctx.rotate(0.08);
  ctx.beginPath();
  ctx.roundRect(-150, -80, 300, 150, 40);
  ctx.moveTo(-90, 70);
  ctx.lineTo(-130, 120);
  ctx.lineTo(-40, 70);
  ctx.fillStyle = "#fff8ec";
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#3d63e6";
  ctx.font = "800 70px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("</>", 0, -4);
  ctx.restore();
  thumbMascot(ctx, { x: 200, y: 1660, s: 0.42, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 900, 1570, 115, "6 PASOS", { rot: 0.14 });
  sparkle(ctx, 110, 860, 30);
  sparkle(ctx, 990, 1040, 26);
  sparkle(ctx, 470, 800, 22);
  sticker(ctx, 540, 330, "NADIE LO PROGRAMÓ", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "ASÍ SE HACE", size: 140, rot: -0.03 },
      { s: "UN CHATGPT", size: 165, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const LLMThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawLLMThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
