import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "la firma invisible de ChatGPT" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";
const TEAL = "#35E5E4";

const load = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// Hoja de chat inclinada con palabras "firmadas" brillando en turquesa
const chatSheet = (ctx: Ctx, x: number, y: number, logo: HTMLImageElement) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.07);
  const W = 640;
  const H = 520;
  glow(ctx, 0, 0, 520, "rgba(40,230,220,0.45)");
  ctx.fillStyle = "#FBFAF7";
  ctx.beginPath();
  ctx.roundRect(-W / 2, -H / 2, W, H, 40);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // cabecera
  ctx.fillStyle = "#EFECE6";
  ctx.beginPath();
  ctx.roundRect(-W / 2 + 7, -H / 2 + 7, W - 14, 100, [34, 34, 0, 0]);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-W / 2 + 70, -H / 2 + 57, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(logo, -W / 2 + 46, -H / 2 + 33, 48, 48);
  ctx.font = "900 44px Montserrat";
  ctx.fillText("ChatGPT", -W / 2 + 120, -H / 2 + 72);
  // líneas de texto como barras; algunas palabras brillan
  const rows = [
    [90, 140, 70, 160, 80],
    [120, 70, 150, 110, 60],
    [80, 160, 90, 130, 70],
    [140, 90, 120, 60, 100],
  ];
  const lit = new Set(["0-3", "1-2", "2-1", "3-0", "3-4"]);
  rows.forEach((r, i) => {
    let cx = -W / 2 + 40;
    r.forEach((w, j) => {
      const on = lit.has(`${i}-${j}`);
      if (on) {
        ctx.save();
        ctx.shadowColor = TEAL;
        ctx.shadowBlur = 30;
        ctx.fillStyle = TEAL;
        ctx.beginPath();
        ctx.roundRect(cx - 6, -H / 2 + 140 + i * 88 - 6, w + 12, 46, 12);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = on ? "#0d2a33" : "#b9b3c4";
      ctx.beginPath();
      ctx.roundRect(cx, -H / 2 + 146 + i * 88, w, 34, 10);
      ctx.fill();
      cx += w + 18;
    });
  });
  ctx.restore();
};

const lupa = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 64;
  ctx.beginPath();
  ctx.moveTo(r * 0.7, r * 0.7);
  ctx.lineTo(r * 1.7, r * 1.7);
  ctx.stroke();
  ctx.strokeStyle = "#B5763C";
  ctx.lineWidth = 40;
  ctx.stroke();
  ctx.fillStyle = "rgba(180,245,255,0.28)";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 26;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.strokeStyle = TEAL;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();
};

const euFlag = (ctx: Ctx, x: number, y: number, w: number) => {
  const h = (w * 2) / 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.12);
  ctx.fillStyle = "#1F3FA8";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 12);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#FFCC00";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const cx = Math.cos(a) * h * 0.31;
    const cy = Math.sin(a) * h * 0.31;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? w * 0.016 : w * 0.04;
      const b = -Math.PI / 2 + (k * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(b) * rr, cy + Math.sin(b) * rr);
    }
    ctx.fill();
  }
  ctx.restore();
};

export const drawFirmaThumb = (ctx: Ctx, logo: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 540, 1080, PAL.dusk.burst);
  floorShadow(ctx, 540, 1420, 330);
  chatSheet(ctx, 500, 1090, logo);
  lupa(ctx, 700, 1150, 150);
  euFlag(ctx, 900, 860, 230);
  thumbMascot(ctx, { x: 230, y: 1720, s: 0.42, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.25 });
  starBurst(ctx, 880, 1560, 110, "95 %", { rot: 0.1 });
  sparkle(ctx, 1000, 700, 30);
  sparkle(ctx, 110, 900, 26);
  sparkle(ctx, 780, 1320, 22);
  sticker(ctx, 540, 330, "SOLO EN EUROPA", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "CHATGPT", size: 170, rot: -0.03 },
      { s: "TE FIRMA", size: 200, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const FirmaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load(staticFile("refs/firma/openai_blanco.png"))]).then(([, , logo]) => {
      drawFirmaThumb(ref.current!.getContext("2d")!, logo);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
