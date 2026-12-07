import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "así abrieron Doom sin su código" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = staticFile(src);
  });

// monitor CRT retro verde con Doom en pantalla y unos y ceros saliendo de una grieta
const crt = (ctx: Ctx, cx: number, cy: number, w: number, game: HTMLImageElement, rot: number) => {
  const h = w * 0.74;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.lineJoin = "round";
  // cuerpo
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, "#8fc0aa");
  g.addColorStop(0.45, "#5b8a78");
  g.addColorStop(1, "#33584b");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.08);
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // pantalla
  const sw = w * 0.8;
  const sh = h * 0.72;
  const sx = -sw / 2;
  const sy = -h / 2 + h * 0.07;
  ctx.fillStyle = "#22332d";
  ctx.beginPath();
  ctx.roundRect(sx - 18, sy - 18, sw + 36, sh + 36, 50);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 40);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(game, sx, sy, sw, sh);
  ctx.imageSmoothingEnabled = true;
  // grieta brillante en ámbar con binario
  ctx.fillStyle = "rgba(243,168,92,0.95)";
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.46, sy);
  ctx.lineTo(sx + sw * 0.58, sy + sh * 0.3);
  ctx.lineTo(sx + sw * 0.5, sy + sh * 0.55);
  ctx.lineTo(sx + sw * 0.6, sy + sh);
  ctx.lineTo(sx + sw * 0.4, sy + sh);
  ctx.lineTo(sx + sw * 0.34, sy + sh * 0.6);
  ctx.lineTo(sx + sw * 0.42, sy + sh * 0.3);
  ctx.closePath();
  ctx.shadowColor = "#ffcf8f";
  ctx.shadowBlur = 40;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#3b1d08";
  ctx.font = "900 34px Montserrat";
  ctx.textAlign = "center";
  ["1", "0", "1", "1", "0", "0", "1"].forEach((b, i) => ctx.fillText(b, sx + sw * (0.47 + Math.sin(i) * 0.03), sy + 60 + i * 54));
  // líneas de barrido
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  for (let y = sy; y < sy + sh; y += 6) ctx.fillRect(sx, y, sw, 2);
  ctx.restore();
  // led
  glow(ctx, w * 0.36, h * 0.4, 50, "rgba(255,70,60,0.8)");
  ctx.fillStyle = "#ff4d3f";
  ctx.beginPath();
  ctx.arc(w * 0.36, h * 0.4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawDoomThumb = (ctx: Ctx, game: HTMLImageElement, imp: HTMLImageElement) => {
  thumbBg(ctx, PAL.alerta, 1480);
  burst(ctx, 540, 1080, PAL.alerta.burst);
  glow(ctx, 540, 1080, 560, "rgba(255,190,120,0.4)");
  floorShadow(ctx, 520, 1480, 330);
  crt(ctx, 500, 1130, 700, game, -0.05);
  // el imp asomando por la derecha
  ctx.save();
  ctx.shadowColor = "rgba(255,80,60,0.8)";
  ctx.shadowBlur = 40;
  ctx.drawImage(imp, 690, 980, 400, 418);
  ctx.restore();
  thumbMascot(ctx, { x: 180, y: 1700, s: 0.4, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 900, 1600, 110, "1993", { rot: 0.14 });
  sparkle(ctx, 120, 880, 30);
  sparkle(ctx, 980, 900, 26);
  sparkle(ctx, 640, 1560, 22);
  sticker(ctx, 540, 330, "INGENIERÍA INVERSA", { size: 48, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "ABRIERON DOOM", size: 128, rot: -0.03 },
      { s: "SIN SU CÓDIGO", size: 134, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const DoomThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load("refs/doom/gameplay.png"), load("refs/doom/imp_t.png")]).then(([, , game, imp]) => {
      drawDoomThumb(ref.current!.getContext("2d")!, game, imp);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} />
    </AbsoluteFill>
  );
};
