import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "cómo busca la IA en internet" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// caja de cristal con cerebro dentro
const brainBox = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  ctx.save();
  glow(ctx, x, y, w * 0.9, "rgba(255,140,180,0.45)");
  const g = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  g.addColorStop(0, "rgba(190,240,255,0.45)");
  g.addColorStop(1, "rgba(70,110,190,0.35)");
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 40);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(220,250,255,0.9)";
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 30, y - h / 2 + 26, w * 0.35, 14, 7);
  ctx.fill();
  // cerebro
  const k = (w * 0.7) / 200;
  ctx.translate(x - 100 * k, y - 75 * k);
  ctx.scale(k, k);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const b = new Path2D("M100 18 C70 4 34 14 30 44 C8 52 8 92 28 102 C26 128 56 146 80 136 C90 148 110 148 120 136 C144 146 174 128 172 102 C192 92 192 52 170 44 C166 14 130 4 100 18 Z");
  const bg = ctx.createLinearGradient(0, 0, 0, 150);
  bg.addColorStop(0, "#ffd0de");
  bg.addColorStop(1, "#ff8fb1");
  ctx.fillStyle = bg;
  ctx.fill(b);
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke(b);
  ctx.lineWidth = 6;
  ctx.stroke(new Path2D("M100 20 L100 138"));
  ctx.strokeStyle = "#d9668a";
  ctx.stroke(new Path2D("M44 58 Q62 48 72 62 Q84 76 66 86 M40 96 Q58 90 70 104 M130 58 Q146 46 160 62 M126 84 Q142 74 160 92 Q148 108 136 104 M78 30 Q88 44 76 52 M120 30 Q112 46 126 52"));
  ctx.restore();
};

// la notita amarilla
const note = (ctx: Ctx, x: number, y: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;
  const g = ctx.createLinearGradient(0, -110, 0, 110);
  g.addColorStop(0, "#fff6b8");
  g.addColorStop(1, "#ffd84d");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-190, -110, 380, 220, 14);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.font = "900 50px Montserrat";
  ctx.fillStyle = "#7a3fd0";
  ctx.fillText("buscar(", -160, -30);
  ctx.font = "800 38px Montserrat";
  ctx.fillStyle = "#c2410c";
  ctx.fillText('"tiempo..."', -130, 30);
  ctx.font = "900 50px Montserrat";
  ctx.fillStyle = "#7a3fd0";
  ctx.fillText(")", -160, 86);
  ctx.restore();
};

// la Tierra (foto real) con prohibido rojo
const globe = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, r: number) => {
  ctx.save();
  glow(ctx, x, y, r * 1.8, "rgba(80,200,255,0.5)");
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();
  ctx.drawImage(img, x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08);
  ctx.restore();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 34;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(x, y, r + 10, 0, Math.PI * 2);
  ctx.moveTo(x - r * 0.72, y + r * 0.72);
  ctx.lineTo(x + r * 0.72, y - r * 0.72);
  ctx.stroke();
  ctx.lineWidth = 22;
  ctx.strokeStyle = "#ff3b4e";
  ctx.stroke();
  ctx.restore();
};

export const drawBuscaThumb = (ctx: Ctx, earth: HTMLImageElement) => {
  thumbBg(ctx, PAL.ia, 1480);
  burst(ctx, 560, 1080, PAL.ia.burst);
  floorShadow(ctx, 470, 1470, 260);
  brainBox(ctx, 440, 1180, 480, 470);
  globe(ctx, earth, 850, 880, 150);
  note(ctx, 760, 1300, 0.1);
  curvyArrow(ctx, [560, 1010], [760, 920], [640, 900]);
  thumbMascot(ctx, { x: 190, y: 1660, s: 0.4, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 920, 1590, 105, "TRUCO", { rot: 0.14 });
  sparkle(ctx, 110, 860, 30);
  sparkle(ctx, 1000, 1120, 26);
  sparkle(ctx, 640, 760, 22);
  sticker(ctx, 540, 330, "NO PUEDE ENTRAR", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "ASÍ BUSCA", size: 160, rot: -0.03 },
      { s: "LA IA", size: 200, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const BuscaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/busca/tierra.jpg"))]).then(([, , earth]) => {
      drawBuscaThumb(ref.current!.getContext("2d")!, earth);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
