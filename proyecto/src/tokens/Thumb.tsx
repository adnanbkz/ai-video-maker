import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Tokenmaxxing" (2026-11-03): montaña de tokens ardiendo + logo real de Meta
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const coin = (ctx: Ctx, x: number, y: number, r: number, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, "#FFF0B8");
  g.addColorStop(0.45, "#FFC23F");
  g.addColorStop(1, "#D98010");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = r * 0.12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.font = `900 ${r * 1.05}px Montserrat`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  ctx.fillText("T", 0, r * 0.06);
  ctx.restore();
};

const flame = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const layer = (path: () => void, fill: string, stroke?: boolean) => {
    ctx.beginPath();
    path();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 10;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  };
  layer(() => {
    ctx.moveTo(0, -240);
    ctx.bezierCurveTo(40, -170, 95, -120, 80, -50);
    ctx.bezierCurveTo(70, 0, 30, 10, 0, 10);
    ctx.bezierCurveTo(-30, 10, -70, 0, -80, -50);
    ctx.bezierCurveTo(-92, -110, -40, -140, -20, -200);
    ctx.bezierCurveTo(-10, -160, 10, -150, 0, -240);
  }, "#FF5A36", true);
  layer(() => {
    ctx.moveTo(0, -160);
    ctx.bezierCurveTo(25, -120, 55, -90, 45, -40);
    ctx.bezierCurveTo(38, -5, 20, 2, 0, 2);
    ctx.bezierCurveTo(-20, 2, -45, -5, -48, -40);
    ctx.bezierCurveTo(-52, -80, -15, -95, 0, -160);
  }, "#FFB43A");
  layer(() => {
    ctx.moveTo(0, -90);
    ctx.bezierCurveTo(14, -70, 28, -50, 22, -25);
    ctx.bezierCurveTo(18, -8, 8, -4, 0, -4);
    ctx.bezierCurveTo(-10, -4, -22, -10, -22, -28);
    ctx.bezierCurveTo(-22, -50, -6, -60, 0, -90);
  }, "#FFF3B0");
  ctx.restore();
};

const logoCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, rot: number) => {
  const h = w * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const iw = w * 0.8;
  const ih = (iw * img.height) / img.width;
  ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
  ctx.restore();
};

export const drawTokensThumb = (ctx: Ctx, meta: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 430, 1180, PAL.dusk.burst);
  floorShadow(ctx, 430, 1480, 330);
  glow(ctx, 430, 1250, 520, "rgba(255,120,60,0.55)");
  // llamas detrás
  flame(ctx, 430, 1230, 2.1);
  flame(ctx, 260, 1300, 1.2);
  flame(ctx, 600, 1300, 1.3);
  // montaña de tokens
  const rows = [6, 5, 4, 3, 2];
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) coin(ctx, 430 + (i - (n - 1) / 2) * 110, 1440 - r * 85, 66, (i + r) * 0.2 - 0.3);
  });
  coin(ctx, 170, 960, 54, -0.4);
  coin(ctx, 690, 900, 44, 0.3);
  logoCard(ctx, meta, 800, 1010, 360, 0.1);
  thumbMascot(ctx, { x: 765, y: 1790, s: 0.5, talk: 1, look: [-0.8, -0.6], armR: 1.25, armL: 0.15 });
  starBurst(ctx, 190, 1640, 140, "60 BILLONES", { rot: -0.12 });
  sparkle(ctx, 110, 860, 30);
  sparkle(ctx, 990, 820, 26);
  sparkle(ctx, 650, 1500, 22);
  sticker(ctx, 540, 330, "¿MÁS IA = MÁS TRABAJO?", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "QUEMANDO", size: 150, rot: -0.03 },
      { s: "TOKENS", size: 190, color: "#FFB43A", glow: "rgba(255,160,40,1)", rot: -0.03 },
    ],
    420,
  );
  thumbFinish(ctx);
};

export const TokensThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/tokens/meta_logo.png"))]).then(([, , meta]) => {
      drawTokensThumb(ref.current!.getContext("2d")!, meta);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
