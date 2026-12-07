import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "ingeniero de IA: la torre de 6 pisos" (estilo de miniaturas, ver CLAUDE.md)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const slab = (ctx: Ctx, x: number, y: number, w: number, h: number, d: number, c1: string, c2: string, side: string, label: string) => {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  // arriba
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + d, y - d);
  ctx.lineTo(x + w + d, y - d);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fillStyle = c1;
  ctx.fill();
  ctx.stroke();
  // lado
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + d, y - d);
  ctx.lineTo(x + w + d, y + h - d);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = side;
  ctx.fill();
  ctx.stroke();
  // frente
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.font = "900 44px Montserrat";
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.fillText(label, x + w / 2, y + h / 2 + 16);
  ctx.restore();
};

const card = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(img, -s * 0.36, -s * 0.36, s * 0.72, s * 0.72);
  ctx.restore();
};

export const drawIngenieroThumb = (ctx: Ctx, py: HTMLImageElement, pt: HTMLImageElement, dk: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 520, 1060, PAL.dusk.burst);
  floorShadow(ctx, 520, 1580, 330);
  const x = 250;
  const w = 470;
  const h = 92;
  const d = 50;
  const labels = ["PYTHON", "SOFTWARE", "ML", "DEEP LEARNING", "LLMs"];
  labels.forEach((l, i) => slab(ctx, x, 1480 - i * 104 - h, w, h, d, "#fff3dc", "#e6d2ae", "#b69c76", l));
  // el sexto piso: hueco con interrogación brillante
  const yq = 1480 - 5 * 104 - h - 60;
  glow(ctx, x + w / 2 + 20, yq + 40, 260, "rgba(255,90,95,0.6)");
  ctx.save();
  ctx.setLineDash([22, 16]);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#ffe2c0";
  ctx.strokeRect(x, yq, w, h);
  ctx.restore();
  ctx.save();
  ctx.font = "900 190px Montserrat";
  ctx.textAlign = "center";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.strokeText("?", x + w / 2, yq + 80);
  ctx.fillStyle = "#ff4b55";
  ctx.fillText("?", x + w / 2, yq + 80);
  ctx.restore();
  card(ctx, py, 150, 960, 190, -0.15);
  card(ctx, pt, 900, 900, 170, 0.14);
  card(ctx, dk, 880, 1130, 150, -0.08);
  thumbMascot(ctx, { x: 860, y: 1700, s: 0.4, talk: 1, look: [-0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 170, 1600, 100, "6 PISOS", { rot: -0.12 });
  sparkle(ctx, 1000, 760, 30);
  sparkle(ctx, 90, 1250, 26);
  sparkle(ctx, 720, 720, 22);
  sticker(ctx, 540, 330, "EL PISO QUE TE SALTAS", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "INGENIERO", size: 150, rot: -0.03 },
      { s: "DE IA", size: 200, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const IngenieroThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/ingeniero/python.svg")),
      loadImg(staticFile("refs/ingeniero/pytorch.svg")),
      loadImg(staticFile("refs/ingeniero/docker.svg")),
    ]).then(([, , py, pt, dk]) => {
      drawIngenieroThumb(ref.current!.getContext("2d")!, py, pt, dk);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
