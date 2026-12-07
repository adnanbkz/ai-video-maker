import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow, rr } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel del % de batería (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// Móvil grande con la batería al 37 % y un "?" encima
const phone = (ctx: Ctx, x: number, y: number, h: number, rot: number) => {
  const w = h * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, h * 0.7, "rgba(255,200,80,0.45)");
  const body = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  body.addColorStop(0, "#4a4f60");
  body.addColorStop(1, "#14161d");
  ctx.fillStyle = body;
  rr(ctx, -w / 2, -h / 2, w, h, 70);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const scr = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  scr.addColorStop(0, "#22113f");
  scr.addColorStop(1, "#7a2d4f");
  ctx.fillStyle = scr;
  rr(ctx, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 54);
  ctx.fill();
  // icono de batería
  const bw = w * 0.62;
  const bh = bw * 0.48;
  const by = -h * 0.2;
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#fff8ec";
  rr(ctx, -bw / 2, by - bh / 2, bw, bh, 22);
  ctx.stroke();
  ctx.fillStyle = "#fff8ec";
  rr(ctx, bw / 2 + 6, by - bh * 0.18, 16, bh * 0.36, 6);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = "#FFC24A";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#FFC24A";
  rr(ctx, -bw / 2 + 16, by - bh / 2 + 16, (bw - 32) * 0.37, bh - 32, 12);
  ctx.fill();
  ctx.restore();
  // 37%
  ctx.font = "900 150px Montserrat";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.strokeText("37%", 0, h * 0.12);
  ctx.save();
  ctx.shadowColor = "#FFC24A";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#fff8ec";
  ctx.fillText("37%", 0, h * 0.12);
  ctx.restore();
  // brillo
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 20, -h / 2 + 20);
  ctx.lineTo(w * 0.1, -h / 2 + 20);
  ctx.lineTo(-w / 2 + 20, h * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// Chip negro sobre un trozo de placa roja
const chip = (ctx: Ctx, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, 260 * s, "rgba(40,230,220,0.6)");
  ctx.fillStyle = "#d0322f";
  rr(ctx, -170 * s, -150 * s, 340 * s, 300 * s, 30 * s);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#e0a743";
  ctx.stroke();
  ctx.fillStyle = "#e0a743";
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(-150 * s + i * 56 * s, -126 * s, 16 * s, 16 * s);
    ctx.fillRect(-150 * s + i * 56 * s, 112 * s, 16 * s, 16 * s);
  }
  ctx.fillStyle = "#d8d0bc";
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(-112 * s, -70 * s + i * 32 * s, 24 * s, 14 * s);
    ctx.fillRect(88 * s, -70 * s + i * 32 * s, 24 * s, 14 * s);
  }
  const g = ctx.createLinearGradient(-90 * s, -90 * s, 90 * s, 90 * s);
  g.addColorStop(0, "#45444d");
  g.addColorStop(1, "#0d0c11");
  ctx.fillStyle = g;
  rr(ctx, -90 * s, -90 * s, 180 * s, 180 * s, 18 * s);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#14D3D6";
  ctx.stroke();
  // curva de descarga dentro
  ctx.strokeStyle = "#FF5A7A";
  ctx.lineWidth = 9 * s + 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const v = 3.62 + 0.3 * (1 - t) + 0.28 * Math.exp(-t / 0.04) - 0.62 * Math.pow(t, 12);
    const px = -60 * s + t * 120 * s;
    const py = -50 * s + ((4.3 - v) / 1.4) * 100 * s;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
};

export const drawBateriaThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 540, 1080, PAL.dusk.burst);
  floorShadow(ctx, 330, 1460, 220);
  phone(ctx, 330, 1110, 640, -0.08);
  floorShadow(ctx, 790, 1440, 190);
  chip(ctx, 790, 1240, 1.0, 0.12);
  curvyArrow(ctx, [720, 1080], [480, 900], [700, 900]);
  starBurst(ctx, 880, 900, 115, "¿?", { rot: 0.16 });
  thumbMascot(ctx, { x: 590, y: 1700, s: 0.42, talk: 1, look: [0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 110, 820, 34);
  sparkle(ctx, 990, 1300, 26);
  sparkle(ctx, 600, 1280, 20);
  sticker(ctx, 540, 330, "EL CHIP SECRETO", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU BATERÍA", size: 140, rot: -0.03 },
      { s: "TE MIENTE", size: 176, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const BateriaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawBateriaThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
