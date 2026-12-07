import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura "Tu gráfica a medio gas": foto real de la RTX 4090 en tarjeta inclinada + candado abierto verde + velocímetro al 50 %.
const INK = "#140a1c";
const load = (n: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`refs/gpu/${n}`);
  });

const lock = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  // arco abierto
  ctx.save();
  ctx.translate(s * 0.25, -s * 0.18);
  ctx.rotate(-0.45);
  ctx.strokeStyle = INK;
  ctx.lineWidth = s * 0.2;
  ctx.beginPath();
  ctx.moveTo(-s * 0.28, 0);
  ctx.lineTo(-s * 0.28, -s * 0.22);
  ctx.arc(0, -s * 0.22, s * 0.28, Math.PI, 0);
  ctx.lineTo(s * 0.28, 0);
  ctx.stroke();
  ctx.strokeStyle = "#dfe5ea";
  ctx.lineWidth = s * 0.12;
  ctx.stroke();
  ctx.restore();
  // cuerpo
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "#A6E22E";
  ctx.beginPath();
  ctx.roundRect(-s * 0.45, 0, s * 0.9, s * 0.75, s * 0.14);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, s * 0.3, s * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-s * 0.04, s * 0.32, s * 0.08, s * 0.2);
  ctx.restore();
};

const gauge = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#FFF6E0";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineCap = "round";
  ctx.lineWidth = r * 0.16;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.beginPath();
  ctx.arc(0, r * 0.1, r * 0.68, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();
  ctx.strokeStyle = "#F2B33D";
  ctx.beginPath();
  ctx.arc(0, r * 0.1, r * 0.68, Math.PI * 0.8, Math.PI * 1.5);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 0.09;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.1);
  ctx.lineTo(0, -r * 0.5);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, r * 0.1, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `900 ${r * 0.42}px Montserrat`;
  ctx.textAlign = "center";
  ctx.fillText("50%", 0, r * 0.72);
  ctx.restore();
};

export const drawGpuThumb = (ctx: Ctx, im: Record<string, HTMLImageElement>) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1180, "190,240,120");
  glow(ctx, 540, 1180, 600, "rgba(166,226,46,0.35)");
  floorShadow(ctx, 540, 1560, 560);
  // foto real de la RTX 4090 en una tarjeta inclinada
  ctx.save();
  ctx.translate(540, 1170);
  ctx.rotate(-0.06);
  const w = 900;
  const h = (w * 630) / 1200;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 30);
  ctx.clip();
  ctx.drawImage(im.card, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.restore();
  gauge(ctx, 180, 1420, 135);
  lock(ctx, 860, 1430, 230);
  sticker(ctx, 540, 860, "Y ES A PROPÓSITO", { size: 54, bg: "#D92B1F", rot: -0.04 });
  thumbMascot(ctx, { x: 540, y: 1745, s: 0.44, talk: 1, look: [0.2, -0.7], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 930, 1690, 95, "x2", { rot: 0.12 });
  sparkle(ctx, 1000, 1050, 30);
  sparkle(ctx, 80, 1250, 26);
  sparkle(ctx, 760, 920, 22);
  headline(
    ctx,
    [
      { s: "TU GRÁFICA", size: 130, rot: -0.03 },
      { s: "A MEDIO GAS", size: 150, color: "#A6E22E", glow: "rgba(140,220,40,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const GpuThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load("og-4090.jpg")]).then(([, , card]) => {
      drawGpuThumb(ref.current!.getContext("2d")!, { card });
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
