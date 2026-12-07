import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow, rr } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel del iPhone plegable (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// iPhone plegable abierto, inclinado: dos mitades con pantalla, pliegue central con grietas
const foldPhone = (ctx: Ctx, cx: number, cy: number, w: number, rot = -0.08) => {
  const h = w * 0.86;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  glow(ctx, 0, 0, w * 0.85, "rgba(120,170,255,0.5)");
  // cuerpo titanio
  const body = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  body.addColorStop(0, "#e9edf5");
  body.addColorStop(0.5, "#9aa6bd");
  body.addColorStop(1, "#d7dde9");
  ctx.fillStyle = body;
  rr(ctx, -w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 54);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // pantalla
  const sc = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  sc.addColorStop(0, "#3b2a8f");
  sc.addColorStop(0.55, "#1f5fc9");
  sc.addColorStop(1, "#14b5c9");
  ctx.fillStyle = sc;
  rr(ctx, -w / 2, -h / 2, w, h, 40);
  ctx.fill();
  // iconos de apps
  const cols = ["#ff6b6b", "#ffd23f", "#46e38a", "#ff9a3d", "#b07cff", "#ffffff", "#ff5fa2", "#5fd3ff"];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      const x = -w / 2 + 34 + c * ((w - 68) / 6) + 6;
      const y = -h / 2 + 50 + r * 104;
      ctx.fillStyle = cols[(r * 6 + c) % cols.length];
      rr(ctx, x, y, 62, 62, 16);
      ctx.fill();
    }
  // pliegue con sombra
  const cr = ctx.createLinearGradient(-40, 0, 40, 0);
  cr.addColorStop(0, "rgba(0,0,0,0)");
  cr.addColorStop(0.5, "rgba(0,0,0,0.45)");
  cr.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = cr;
  ctx.fillRect(-40, -h / 2, 80, h);
  // grieta roja en zigzag
  ctx.save();
  ctx.shadowColor = "#ff3b2f";
  ctx.shadowBlur = 26;
  ctx.strokeStyle = "#ff5a3c";
  ctx.lineWidth = 9;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const y = -h / 2 + 10 + (i * (h - 20)) / 12;
    const x = (i % 2 ? 1 : -1) * 16;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  // reflejo
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(-w * 0.1, -h / 2);
  ctx.lineTo(-w * 0.38, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// Lupa con el corte de las capas dobladas en U (rojas y azules)
const loupe = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  // mango
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 46;
  ctx.beginPath();
  ctx.moveTo(x + r * 0.7, y + r * 0.7);
  ctx.lineTo(x + r * 1.25, y + r * 1.25);
  ctx.stroke();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 30;
  ctx.stroke();
  // cristal
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#0b1424";
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 9; i++) {
    const rad = r * 0.18 + i * r * 0.075;
    ctx.strokeStyle = i % 2 ? "#ff5a3c" : "#9fc3ff";
    ctx.lineWidth = r * 0.05;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.15, rad, 0, Math.PI);
    ctx.lineTo(x - rad, y - r * 1.2);
    ctx.moveTo(x + rad, y - r * 0.15);
    ctx.lineTo(x + rad, y - r * 1.2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.45, r * 0.5, r * 0.22, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 22;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#ffd23f";
  ctx.stroke();
  ctx.restore();
};

export const drawIPhoneDuoThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 540, 1080, PAL.dusk.burst);
  floorShadow(ctx, 520, 1430, 330);
  foldPhone(ctx, 480, 1110, 640, -0.07);
  loupe(ctx, 830, 960, 150);
  starBurst(ctx, 180, 880, 112, "NUEVO", { rot: -0.14 });
  thumbMascot(ctx, { x: 560, y: 1650, s: 0.42, talk: 1, look: [0.6, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 110, 1250, 30);
  sparkle(ctx, 990, 1260, 26);
  sparkle(ctx, 640, 860, 20);
  sticker(ctx, 540, 330, "IPHONE PLEGABLE", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "PEGAMENTO", size: 140, rot: -0.03 },
      { s: "QUE SE MUEVE", size: 132, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const IPhoneDuoThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawIPhoneDuoThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
