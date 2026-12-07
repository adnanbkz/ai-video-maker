import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "cuanto más hablas con ChatGPT, más tonto se vuelve" (2026-11-02)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// tarjeta blanca con el logo real de ChatGPT, inclinada, con espirales de mareo
const logoCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  glow(ctx, x, y, s * 1.1, "rgba(255,200,140,0.5)");
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(img, -s * 0.36, -s * 0.36, s * 0.72, s * 0.72);
  ctx.restore();
  // espirales de mareo
  for (const [cx, cy, r] of [
    [x - s * 0.55, y - s * 0.62, 46],
    [x + s * 0.5, y - s * 0.7, 38],
  ] as const) {
    ctx.save();
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.1) {
      const rr = (r * a) / (Math.PI * 5);
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#ffd23f";
    ctx.stroke();
    ctx.restore();
  }
};

// medidor de inteligencia casi vacío
const meter = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  ctx.save();
  glow(ctx, x + w / 2, y + h * 0.85, w * 1.4, "rgba(255,60,80,0.6)");
  ctx.fillStyle = "rgba(30,10,50,0.9)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 40);
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#fff8ec";
  ctx.stroke();
  const fh = h * 0.18;
  const g = ctx.createLinearGradient(0, y + h - fh, 0, y + h);
  g.addColorStop(0, "#ff6b7a");
  g.addColorStop(1, "#d61f3c");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x + 18, y + h - fh - 18, w - 36, fh, 24);
  ctx.fill();
  ctx.font = "900 64px Montserrat";
  ctx.textAlign = "center";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.strokeText("IQ", x + w / 2, y - 26);
  ctx.fillStyle = "#ff5c6c";
  ctx.fillText("IQ", x + w / 2, y - 26);
  ctx.restore();
};

export const drawTontoThumb = (ctx: Ctx, logo: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 470, 1120, PAL.dusk.burst);
  floorShadow(ctx, 450, 1470, 280);
  logoCard(ctx, logo, 440, 1150, 470, -0.08);
  meter(ctx, 810, 830, 160, 440);
  thumbMascot(ctx, { x: 820, y: 1760, s: 0.44, talk: 1, look: [-0.8, -0.6], armR: 1.25, armL: 0.15 });
  starBurst(ctx, 200, 1600, 110, "-39%", { rot: -0.12 });
  sparkle(ctx, 110, 880, 30);
  sparkle(ctx, 1000, 820, 26);
  sparkle(ctx, 640, 1460, 22);
  sticker(ctx, 540, 330, "ESTÁ MEDIDO", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "CHATGPT", size: 170, rot: -0.03 },
      { s: "SE ATONTA", size: 160, color: "#ff5c6c", glow: "rgba(255,60,80,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const TontoThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/tonto/openai.png"))]).then(([, , logo]) => {
      drawTontoThumb(ref.current!.getContext("2d")!, logo);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
