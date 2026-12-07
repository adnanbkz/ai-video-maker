import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "estado de operador en Google Play" (estilo de miniaturas, ver CLAUDE.md)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const appTile = (ctx: Ctx, x: number, y: number, s: number, c: string, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.26);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#fff8ec";
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawOperadorThumb = (ctx: Ctx, play: HTMLImageElement) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 560, 1080, PAL.alerta.burst);
  floorShadow(ctx, 560, 1440, 380);
  glow(ctx, 560, 1060, 430, "rgba(255,200,120,0.45)");
  // apps que se caen
  appTile(ctx, 230, 1000, 150, "#4F8BFF", -0.3);
  appTile(ctx, 900, 930, 130, "#5EE07A", 0.35);
  appTile(ctx, 860, 1250, 120, "#B56BFF", -0.5);
  appTile(ctx, 210, 1290, 110, "#FFC24B", 0.6);
  // icono de Google Play grande con contorno
  const w = 420;
  const h = w * (play.height / play.width || 1.1);
  ctx.save();
  ctx.translate(560, 1060);
  ctx.rotate(-0.06);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#fff8ec";
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 50, -h / 2 - 50, w + 100, h + 100, 90);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(play, -w / 2 + 20, -h / 2, w, h);
  ctx.restore();
  // tachón rojo
  ctx.save();
  ctx.translate(560, 1060);
  ctx.strokeStyle = "#e23b4a";
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(226,59,74,0.9)";
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.arc(0, 0, 330, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-233, 233);
  ctx.lineTo(233, -233);
  ctx.stroke();
  ctx.restore();
  thumbMascot(ctx, { x: 540, y: 1720, s: 0.42, talk: 1, look: [0, -0.7], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 880, 1540, 120, "1 FEB", { rot: 0.12 });
  sparkle(ctx, 980, 660, 30);
  sparkle(ctx, 90, 1380, 26);
  sparkle(ctx, 760, 820, 22);
  sticker(ctx, 540, 330, "O PIERDES TUS APPS", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿ERES", size: 150, rot: -0.03 },
      { s: "OPERADOR?", size: 170, color: "#ffd9d9", glow: "rgba(255,80,90,1)", rot: -0.03 },
    ],
    410,
  );
  thumbFinish(ctx);
};

export const OperadorThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/operador/gplay_icon.svg"))]).then(([, , play]) => {
      drawOperadorThumb(ref.current!.getContext("2d")!, play as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
