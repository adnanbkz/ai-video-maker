import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "detector de deepfakes por el pulso" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// foto de la cara en tarjeta inclinada, con zonas de piel marcadas y tinte rojo
const faceCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, rot: number) => {
  const h = w * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, w * 1.1, "rgba(255,70,100,0.55)");
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 34);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 24);
  ctx.clip();
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.fillStyle = "rgba(255,40,70,0.18)";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
  const k = w / 600;
  for (const [px, py] of [
    [310, 240],
    [215, 470],
    [405, 470],
  ]) {
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#ffb547";
    ctx.shadowColor = "#ffb547";
    ctx.shadowBlur = 20;
    ctx.strokeRect(-w / 2 + (px - 42) * k, -h / 2 + (py - 42) * k, 84 * k, 84 * k);
  }
  ctx.restore();
};

const heart = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  glow(ctx, x, y, 260 * s, "rgba(255,60,90,0.7)");
  ctx.translate(x, y);
  ctx.scale(s * 2.2, s * 2.2);
  const p = new Path2D("M0 45 C-55 10 -60 -30 -32 -44 C-16 -52 -4 -42 0 -30 C4 -42 16 -52 32 -44 C60 -30 55 10 0 45 Z");
  const g = ctx.createLinearGradient(0, -50, 0, 45);
  g.addColorStop(0, "#ff7b93");
  g.addColorStop(1, "#d81b45");
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.stroke(p);
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#ffc2cf";
  ctx.stroke(new Path2D("M-30 -30 Q-40 -16 -34 -4"));
  ctx.restore();
};

// línea de pulso
const pulseLine = (ctx: Ctx, x0: number, y: number, w: number) => {
  ctx.save();
  ctx.lineWidth = 26;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const pts: [number, number][] = [
    [0, 0],
    [0.3, 0],
    [0.38, -110],
    [0.46, 90],
    [0.53, -40],
    [0.58, 0],
    [1, 0],
  ];
  const draw = () => {
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(x0 + a * w, y + b) : ctx.moveTo(x0 + a * w, y + b)));
    ctx.stroke();
  };
  draw();
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#ffd23f";
  ctx.shadowColor = "#ffd23f";
  ctx.shadowBlur = 24;
  draw();
  ctx.restore();
};

export const drawPulsoThumb = (ctx: Ctx, fake: HTMLImageElement) => {
  thumbBg(ctx, PAL.alerta, 1480);
  burst(ctx, 640, 1100, PAL.alerta.burst);
  floorShadow(ctx, 640, 1500, 300);
  faceCard(ctx, fake, 690, 1120, 470, 0.06);
  pulseLine(ctx, 330, 1420, 680);
  heart(ctx, 250, 1060, 1.1);
  curvyArrow(ctx, [330, 960], [470, 900], [380, 860]);
  thumbMascot(ctx, { x: 200, y: 1760, s: 0.46, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 900, 1620, 105, "96%", { rot: 0.14 });
  sparkle(ctx, 110, 820, 30);
  sparkle(ctx, 1000, 820, 26);
  sparkle(ctx, 520, 1560, 22);
  sticker(ctx, 540, 330, "DEEPFAKES", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU PULSO", size: 170, rot: -0.03 },
      { s: "TE DELATA", size: 160, color: "#ffd0da", glow: "rgba(255,60,90,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const PulsoThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/pulso/fake_face.jpg"))]).then(([, , fake]) => {
      drawPulsoThumb(ref.current!.getContext("2d")!, fake);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
