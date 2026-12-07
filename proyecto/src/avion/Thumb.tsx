import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "para qué sirve el modo avión" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// avión de pasajeros grande, de lado, apuntando a la derecha
const plane = (ctx: Ctx, cx: number, cy: number, w: number, rot: number) => {
  const k = w / 400;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.translate(-215, -100);
  ctx.lineJoin = "round";
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  const path = (d: string, fill: string | CanvasGradient) => {
    const p = new Path2D(d);
    ctx.fillStyle = fill;
    ctx.fill(p);
    ctx.stroke(p);
  };
  path("M60 70 L30 6 L66 6 L118 72 Z", "#8f9ad6");
  const g = ctx.createLinearGradient(0, 70, 0, 124);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.6, "#c3cbef");
  g.addColorStop(1, "#7c86c4");
  path("M40 100 Q40 74 80 72 L330 68 Q388 72 396 98 Q388 120 330 124 L80 124 Q40 122 40 100 Z", g);
  path("M352 80 Q374 82 384 96 L356 96 Z", "#2a3566");
  ctx.fillStyle = "#2a3566";
  for (let i = 0; i < 13; i++) {
    ctx.beginPath();
    ctx.roundRect(112 + i * 17, 85, 9, 12, 3);
    ctx.fill();
  }
  path("M168 106 L250 106 L182 178 L148 178 Z", "#a8b1e6");
  ctx.fillStyle = "#ff4d6d";
  ctx.beginPath();
  ctx.arc(176, 176, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// antena de móvil con ondas rojas
const tower = (ctx: Ctx, x: number, y: number, h: number) => {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = 30;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x - 70, y);
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + 70, y);
  ctx.moveTo(x - 40, y - h * 0.45);
  ctx.lineTo(x + 40, y - h * 0.45);
  ctx.stroke();
  ctx.lineWidth = 16;
  ctx.strokeStyle = "#d7defa";
  ctx.stroke();
  glow(ctx, x, y - h - 20, 200, "rgba(255,70,90,0.6)");
  ctx.fillStyle = "#ff4d5e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  for (const dx of [-34, 14]) {
    ctx.beginPath();
    ctx.roundRect(x + dx, y - h - 60, 22, 70, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#ff4d5e";
  for (let r = 1; r <= 3; r++) {
    ctx.beginPath();
    ctx.arc(x, y - h - 30, 50 + r * 40, -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.globalAlpha = 1 - r * 0.25;
    ctx.stroke();
  }
  ctx.restore();
};

// botón naranja del modo avión
const planeBtn = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  glow(ctx, x, y, r * 2.4, "rgba(255,181,71,0.7)");
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#ffb547";
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.translate(x - r * 0.6, y - r * 0.6);
  ctx.scale((r * 1.2) / 100, (r * 1.2) / 100);
  ctx.fillStyle = "#fff8ec";
  ctx.fill(new Path2D("M50 8 Q56 8 56 20 L56 40 L90 60 L90 68 L56 58 L56 80 L66 88 L66 94 L50 89 L34 94 L34 88 L44 80 L44 58 L10 68 L10 60 L44 40 L44 20 Q44 8 50 8 Z"));
  ctx.restore();
};

export const drawAvionThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.ia, 1480);
  burst(ctx, 620, 1050, PAL.ia.burst);
  glow(ctx, 640, 980, 520, "rgba(160,220,255,0.35)");
  floorShadow(ctx, 760, 1470, 220);
  tower(ctx, 760, 1450, 360);
  plane(ctx, 560, 930, 760, -0.14);
  planeBtn(ctx, 930, 760, 78);
  curvyArrow(ctx, [380, 1040], [640, 1230], [380, 1200]);
  thumbMascot(ctx, { x: 210, y: 1660, s: 0.42, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 920, 1580, 110, "1991", { rot: 0.14 });
  sparkle(ctx, 110, 860, 30);
  sparkle(ctx, 1000, 1080, 26);
  sparkle(ctx, 470, 760, 22);
  sticker(ctx, 540, 330, "NO PROTEGE AL AVIÓN", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "MODO AVIÓN", size: 150, rot: -0.03 },
      { s: "¿PARA QUÉ?", size: 170, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const AvionThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawAvionThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
