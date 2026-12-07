import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "la IA que huele" (estilo de miniaturas, ver CLAUDE.md)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const photoCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fff8ec";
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
  const s = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s);
  ctx.restore();
  ctx.restore();
};

const chip = (ctx: Ctx, x: number, y: number, size: number) => {
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 200, size / 200);
  ctx.lineCap = "round";
  ctx.strokeStyle = "#14D3D6";
  ctx.lineWidth = 9;
  for (let i = 0; i < 5; i++) {
    const p = 50 + i * 25;
    [[p, 6, p, 34], [p, 166, p, 194], [6, p, 34, p], [166, p, 194, p]].forEach(([a, b, c, d]) => {
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.lineTo(c, d);
      ctx.stroke();
    });
  }
  ctx.shadowColor = "#14D3D6";
  ctx.shadowBlur = 50;
  ctx.fillStyle = "#0f1a2b";
  ctx.beginPath();
  ctx.roundRect(30, 30, 140, 140, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#14D3D6";
  ctx.stroke();
  ctx.fillStyle = "#fff8ec";
  ctx.font = "900 66px Montserrat";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("IA", 100, 104);
  ctx.restore();
};

const aroma = (ctx: Ctx, x: number, y: number, color: string) => {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const xx = x + (i - 1) * 60;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 26;
    const draw = () => {
      ctx.beginPath();
      ctx.moveTo(xx, y);
      ctx.bezierCurveTo(xx + 40, y - 60, xx - 40, y - 120, xx + 10, y - 190);
      ctx.stroke();
    };
    draw();
    ctx.strokeStyle = color;
    ctx.lineWidth = 14;
    draw();
  }
  ctx.restore();
};

export const drawHueleThumb = (ctx: Ctx, cafe: HTMLImageElement, nariz: HTMLImageElement, fresa: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 560, 1080, PAL.dusk.burst);
  floorShadow(ctx, 560, 1440, 380);
  glow(ctx, 560, 1080, 420, "rgba(40,230,220,0.45)");
  photoCard(ctx, cafe, 290, 1120, 330, 290, -0.12);
  photoCard(ctx, fresa, 880, 1180, 260, 230, 0.13);
  aroma(ctx, 300, 940, "#ffd9b0");
  curvyArrow(ctx, [380, 880], [500, 1000], [380, 960], "#ffd23f", 18);
  chip(ctx, 600, 1060, 340);
  // nariz tachada
  photoCard(ctx, nariz, 870, 900, 180, 180, 0.1);
  ctx.save();
  ctx.translate(870, 900);
  ctx.rotate(0.1);
  ctx.strokeStyle = "#e23b4a";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-84, 84);
  ctx.lineTo(84, -84);
  ctx.stroke();
  ctx.restore();
  thumbMascot(ctx, { x: 540, y: 1720, s: 0.42, talk: 1, look: [0, -0.7], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 880, 1560, 110, "53 %", { rot: 0.12 });
  sparkle(ctx, 980, 640, 30);
  sparkle(ctx, 90, 1350, 26);
  sparkle(ctx, 700, 870, 22);
  sticker(ctx, 540, 330, "SIN NARIZ", { size: 56, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "UNA IA QUE", size: 140, rot: -0.03 },
      { s: "HUELE", size: 230, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const HueleThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/huele/cafe.jpg")),
      loadImg(staticFile("refs/huele/nariz.jpg")),
      loadImg(staticFile("refs/huele/fresa.jpg")),
    ]).then(([, , cafe, nariz, fresa]) => {
      drawHueleThumb(ref.current!.getContext("2d")!, cafe as HTMLImageElement, nariz as HTMLImageElement, fresa as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
