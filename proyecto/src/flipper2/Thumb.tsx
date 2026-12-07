// Miniaturas coloridas de los reels "¿Para qué sirve?" del Flipper Zero (parte 1) y del Flipper One (parte 2), 2026-11-08.
import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
const shotCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.clip();
  const sc = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, (-img.width * sc) / 2, (-img.height * sc) / 2, img.width * sc, img.height * sc);
  ctx.restore();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};
const cutout = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 30;
  const h = (img.height / img.width) * w;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
};

const draw = (ctx: Ctx, which: "zero" | "one", img: HTMLImageElement) => {
  thumbBg(ctx, which === "zero" ? PAL.dusk : PAL.ia, 1500);
  burst(ctx, 560, 1150, (which === "zero" ? PAL.dusk : PAL.ia).burst);
  floorShadow(ctx, 560, 1480, 460);
  glow(ctx, 560, 1150, 480, "rgba(255,140,60,0.55)");
  if (which === "zero") shotCard(ctx, img, 580, 1150, 820, 510, -0.07);
  else cutout(ctx, img, 600, 1150, 900, 0.06);
  sticker(ctx, which === "zero" ? 760 : 780, 880, which === "zero" ? "FLIPPER ZERO" : "FLIPPER ONE", { size: 54, bg: "#ff8a3d", fg: INK, rot: 0.08 });
  thumbMascot(ctx, { x: 200, y: 1770, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 880, 1580, 130, which === "zero" ? "5 RADIOS" : "5 USOS", { rot: 0.12 });
  sparkle(ctx, 990, 1050, 30);
  sparkle(ctx, 90, 1250, 26);
  sparkle(ctx, 300, 880, 22);
  sticker(ctx, 540, 330, which === "zero" ? "PARTE 1" : "PARTE 2", { size: 54, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿PARA QUÉ", size: 140, rot: -0.03 },
      { s: "SIRVE?", size: 200, color: "#7FF3F0", glow: "rgba(20,211,214,1)", rot: -0.03 },
    ],
    420,
  );
  thumbFinish(ctx);
};

const make = (which: "zero" | "one", src: string): React.FC => () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile(src))]).then(([, , im]) => {
      draw(ref.current!.getContext("2d")!, which, im as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
export const ZeroUsosThumb = make("zero", "refs/flipper2/z_wiki.jpg");
export const OneUsosThumb = make("one", "refs/flipper/one_front.png");
