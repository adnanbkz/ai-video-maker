import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { exeBox, bug, hacker, img, loadImgs, box } from "./InversaReel";

const card = (ctx: Ctx, k: Parameters<typeof img>[1], x: number, y: number, s: number, rot: number, bg = "#ffffff") => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  box(ctx, -s / 2, -s / 2, s, s, bg, "#12081a", 10, 14);
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-x, -y);
  img(ctx, k, x, y, s * 0.8, s * 0.8);
  ctx.restore();
};

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 600, 1120, PAL.alerta.burst);
  floorShadow(ctx, 640, 1508, 260);
  exeBox(ctx, 620, 1170, 1.25, 0.6, { open: 1 });
  bug(ctx, 640, 1010, 0.9, 0.3, 14);
  card(ctx, "ghidra", 920, 820, 200, 0.1);
  card(ctx, "x64", 165, 1030, 170, -0.08);
  card(ctx, "die", 955, 1300, 180, -0.07);
  card(ctx, "vol", 940, 1060, 160, 0.06, "#111111");
  hacker(ctx, 300, 0.3, 1.1, { y: 1505 });
  thumbMascot(ctx, { x: 560, y: 1700, s: 0.4, talk: 1, look: [0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1350, 30); sparkle(ctx, 980, 1500, 24); sparkle(ctx, 430, 980, 20);
  sticker(ctx, 540, 330, "SIN IA", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "INGENIERÍA", size: 124, rot: -0.03 },
    { s: "INVERSA", size: 150, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 400);
  starBurst(ctx, 190, 800, 105, "GRATIS", { rot: -0.14 });
  thumbFinish(ctx);
};

export const InversaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), loadImgs()]).then(() => {
      const ctx = ref.current!.getContext("2d")!;
      drawThumb(ctx);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
