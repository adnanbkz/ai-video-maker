import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow, rr, text } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel de los 4 repos de ciberseguridad (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";
const CARDS = [
  { img: "Claude-BugHunter.jpg", name: "Claude-BugHunter", acc: "#FF5C6C" },
  { img: "numasec.jpg", name: "numasec", acc: "#3DDC84" },
  { img: "pentest-ai.jpg", name: "pentest-ai", acc: "#FFB547" },
  { img: "AiSOC.jpg", name: "AiSOC", acc: "#2F7BFF" },
];

// escudo grande con candado
const shield = (ctx: Ctx, x: number, y: number, h: number) => {
  const w = h * 0.82;
  ctx.save();
  ctx.translate(x, y);
  glow(ctx, 0, -h * 0.5, h * 0.75, "rgba(20,211,214,0.55)");
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.bezierCurveTo(w * 0.25, -h * 0.9, w * 0.42, -h * 0.88, w * 0.5, -h * 0.86);
    ctx.bezierCurveTo(w * 0.52, -h * 0.4, w * 0.4, -h * 0.15, 0, 0);
    ctx.bezierCurveTo(-w * 0.4, -h * 0.15, -w * 0.52, -h * 0.4, -w * 0.5, -h * 0.86);
    ctx.bezierCurveTo(-w * 0.42, -h * 0.88, -w * 0.25, -h * 0.9, 0, -h);
    ctx.closePath();
  };
  path();
  const g = ctx.createLinearGradient(-w / 2, -h, w / 2, 0);
  g.addColorStop(0, "#5ff3ee");
  g.addColorStop(0.5, "#14b8c8");
  g.addColorStop(1, "#0a6f8f");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // mitad en sombra
  ctx.save();
  path();
  ctx.clip();
  ctx.fillStyle = "rgba(0,40,70,0.25)";
  ctx.fillRect(0, -h, w, h);
  ctx.restore();
  // brillo del borde
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, -h * 0.8);
  ctx.bezierCurveTo(-w * 0.42, -h * 0.45, -w * 0.3, -h * 0.25, -w * 0.12, -h * 0.12);
  ctx.stroke();
  // candado
  const ly = -h * 0.42;
  ctx.lineWidth = 22;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(0, ly - 40, 62, Math.PI, 0);
  ctx.lineTo(62, ly);
  ctx.moveTo(-62, ly - 40);
  ctx.lineTo(-62, ly);
  ctx.stroke();
  ctx.strokeStyle = "#e9eef6";
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.fillStyle = "#FFD23F";
  rr(ctx, -100, ly - 10, 200, 160, 26);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, ly + 55, 22, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, -9, ly + 60, 18, 50, 8);
  ctx.fill();
  ctx.restore();
};

// tarjeta de GitHub inclinada con la captura real del README
const card = (ctx: Ctx, im: HTMLImageElement, c: (typeof CARDS)[number], x: number, y: number, w: number, rot: number) => {
  const h = w * 0.62;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -w / 2 + 14, -h / 2 + 18, w, h, 22);
  ctx.fill();
  ctx.save();
  rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.clip();
  ctx.fillStyle = "#fff";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const sw = im.width;
  const sh = sw * ((h - 56) / w);
  ctx.drawImage(im, 0, 0, sw, sh, -w / 2, -h / 2 + 56, w, h - 56);
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(-w / 2, -h / 2, w, 56);
  ctx.restore();
  text(ctx, c.name, 0, -h / 2 + 29, { size: 30, weight: 900, color: "#fff", maxWidth: w - 30 });
  rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = c.acc;
  rr(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 17);
  ctx.stroke();
  ctx.restore();
};

export const drawCyberThumb = (ctx: Ctx, ims: HTMLImageElement[]) => {
  thumbBg(ctx, PAL.alerta, 1480);
  burst(ctx, 540, 1120, PAL.alerta.burst);
  floorShadow(ctx, 540, 1470, 260);
  // cuatro tarjetas alrededor del escudo
  card(ctx, ims[0], CARDS[0], 255, 960, 400, -0.12);
  card(ctx, ims[1], CARDS[1], 830, 940, 400, 0.11);
  card(ctx, ims[2], CARDS[2], 225, 1270, 380, 0.08);
  card(ctx, ims[3], CARDS[3], 860, 1260, 380, -0.09);
  shield(ctx, 540, 1460, 560);
  starBurst(ctx, 150, 770, 110, "GRATIS", { rot: -0.16 });
  thumbMascot(ctx, { x: 170, y: 1680, s: 0.36, talk: 1, look: [0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 980, 790, 34);
  sparkle(ctx, 990, 1500, 26);
  sparkle(ctx, 560, 820, 22);
  sticker(ctx, 540, 330, "CÓDIGO ABIERTO", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "4 IAs", size: 150, rot: -0.03 },
      { s: "HACKER", size: 196, color: "#ffe3dc", glow: "rgba(255,70,70,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const CyberThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    const load = (f: string) =>
      new Promise<HTMLImageElement>((res) => {
        const im = new Image();
        im.onload = () => res(im);
        im.src = staticFile(`refs/cyber/${f}`);
      });
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), ...CARDS.map((c) => load(c.img))]).then((r) => {
      drawCyberThumb(ref.current!.getContext("2d")!, r.slice(2) as HTMLImageElement[]);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
