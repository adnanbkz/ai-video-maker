import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Flipper One" (estilo de miniaturas, ver CLAUDE.md): antes → después real del README.
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const shotCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number, border = "#fff") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = border;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 34);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.clip();
  const sc = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, -img.width * sc / 2, -h / 2, img.width * sc, img.height * sc);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

export const drawFlipperThumb = (ctx: Ctx, one: HTMLImageElement, zero: HTMLImageElement) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 600, 1150, PAL.alerta.burst);
  floorShadow(ctx, 600, 1470, 460);
  glow(ctx, 620, 1150, 480, "rgba(255,140,60,0.6)");
  // Flipper Zero pequeño (tarjeta) → Flipper One grande recortado
  shotCard(ctx, zero, 250, 890, 380, 236, -0.14);
  sticker(ctx, 230, 745, "ZERO", { size: 44, bg: "#6b6f80", rot: -0.14 });
  ctx.save();
  ctx.translate(640, 1200);
  ctx.rotate(0.06);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 30;
  const w = 860;
  const h = (one.height / one.width) * w;
  ctx.drawImage(one, -w / 2, -h / 2, w, h);
  ctx.restore();
  sticker(ctx, 860, 930, "ONE", { size: 60, bg: "#ff8a3d", fg: INK, rot: 0.1 });
  curvyArrow(ctx, [210, 1050], [330, 1200], [170, 1190]);
  thumbMascot(ctx, { x: 190, y: 1770, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1580, 120, "x32.000", { rot: 0.12 });
  sparkle(ctx, 990, 1080, 30);
  sparkle(ctx, 90, 1300, 26);
  sparkle(ctx, 700, 900, 22);
  sticker(ctx, 540, 330, "NUEVO FLIPPER ONE", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿REVOLUCIÓN", size: 120, rot: -0.03 },
      { s: "O HYPE?", size: 190, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const FlipperThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/flipper/one_front.png")),
      loadImg(staticFile("refs/flipper/zero_photo.jpg")),
    ]).then(([, , o, z]) => {
      drawFlipperThumb(ref.current!.getContext("2d")!, o as HTMLImageElement, z as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
