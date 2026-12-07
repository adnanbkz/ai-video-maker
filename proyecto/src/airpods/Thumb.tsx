import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel de los AirPods (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// auricular gigante con volumen y contorno grueso
const earbud = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = "round";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  // tallo
  ctx.beginPath();
  ctx.moveTo(-90, 40);
  ctx.lineTo(-170, 380);
  ctx.quadraticCurveTo(-172, 420, -130, 424);
  ctx.lineTo(-90, 426);
  ctx.quadraticCurveTo(-58, 426, -50, 392);
  ctx.lineTo(20, 70);
  ctx.closePath();
  let g = ctx.createLinearGradient(-170, 0, 20, 0);
  g.addColorStop(0, "#cfcbd8");
  g.addColorStop(0.45, "#ffffff");
  g.addColorStop(1, "#b9b4c6");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.stroke();
  // almohadilla
  ctx.beginPath();
  ctx.ellipse(215, -20, 110, 135, 0, 0, Math.PI * 2);
  g = ctx.createRadialGradient(190, -60, 10, 215, -20, 150);
  g.addColorStop(0, "#fbfaff");
  g.addColorStop(1, "#a29db0");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.stroke();
  // cabeza
  ctx.beginPath();
  ctx.ellipse(0, -20, 215, 185, 0, 0, Math.PI * 2);
  g = ctx.createRadialGradient(-70, -100, 20, 0, -20, 260);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.6, "#ecebf2");
  g.addColorStop(1, "#aaa5b8");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.stroke();
  // rejilla del micro
  ctx.save();
  ctx.translate(-120, -170);
  ctx.rotate(-0.4);
  ctx.fillStyle = "#2f2a38";
  ctx.beginPath();
  ctx.roundRect(-50, -16, 100, 32, 16);
  ctx.fill();
  ctx.restore();
  // brillo
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, -20, 160, Math.PI * 1.08, Math.PI * 1.35);
  ctx.stroke();
  ctx.restore();
};

const wave = (ctx: Ctx, x0: number, x1: number, y: number, amp: number, lambda: number, color: string, flip = 1, lw = 18) => {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 4) {
    const yy = y - Math.sin(((x - x0) / lambda) * Math.PI * 2) * amp * flip;
    if (x === x0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw + 12;
  ctx.stroke();
  ctx.shadowColor = color;
  ctx.shadowBlur = 30;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
};

export const drawAirpodsThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 600, 1120, PAL.dusk.burst);
  // ruido entrando (oro) y antirruido (azul) que se cruzan delante del auricular
  wave(ctx, 20, 470, 1000, 70, 150, "#ffc24a");
  wave(ctx, 20, 470, 1160, 70, 150, "#3fa2ff", -1);
  glow(ctx, 640, 1080, 520, "rgba(255,240,220,0.35)");
  floorShadow(ctx, 640, 1460, 240);
  earbud(ctx, 660, 1060, 1.05);
  // a la derecha: silencio (línea plana)
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(900, 1250);
  ctx.lineTo(1050, 1250);
  ctx.stroke();
  ctx.strokeStyle = "#fff8ec";
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 24;
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.restore();
  thumbMascot(ctx, { x: 200, y: 1660, s: 0.42, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 900, 1570, 115, "0 RUIDO", { rot: 0.14 });
  sparkle(ctx, 110, 840, 30);
  sparkle(ctx, 990, 800, 26);
  sparkle(ctx, 560, 780, 22);
  sticker(ctx, 540, 330, "AIRPODS", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿DÓNDE VA", size: 150, rot: -0.03 },
      { s: "EL RUIDO?", size: 180, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const AirpodsThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawAirpodsThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
