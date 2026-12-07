import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, curvyArrow } from "../kit/thumb";
import { loadMacImgs, macImg, laptop, macRR } from "./Mac16Reel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1080, PAL.dusk.burst);
  floorShadow(ctx, 330, 1470, 300);
  floorShadow(ctx, 800, 1470, 260);
  // Mac grande delante, PC detrás más pequeño
  laptop(ctx, 790, 1300, 1.05, { mac: false, pct: 44, col: "#ff4d5e" });
  laptop(ctx, 330, 1380, 1.3, { mac: true, pct: 100, col: "#7ee04a" });
  // foto real del chip M1 en tarjeta inclinada
  ctx.save(); ctx.translate(800, 860); ctx.rotate(0.08);
  ctx.fillStyle = "#0b0d14"; macRR(ctx, -170, -200, 340, 400, 20); ctx.fill();
  macImg(ctx, "m1", 0, 0, 310, 370);
  ctx.restore();
  const big = (s: string, x: number, y: number, col: string) => {
    ctx.save(); ctx.font = "900 92px Montserrat"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.strokeStyle = "#0b0d14"; ctx.lineWidth = 18; ctx.strokeText(s, x, y);
    ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore();
  };
  big("16 GB", 330, 1530, "#7ee04a");
  big("32 GB", 800, 1450, "#ff9aa5");
  thumbMascot(ctx, { x: 870, y: 1890, s: 0.4, talk: 1, look: [-0.6, -0.4], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1300, 30); sparkle(ctx, 980, 1240, 24); sparkle(ctx, 600, 760, 20);
  sticker(ctx, 540, 320, "PERO TIENE TRAMPA", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "16 GB DE MAC", size: 104, rot: -0.03 },
    { s: "HUMILLAN A 32", size: 120, color: "#9ff7f8", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 450);
  void curvyArrow;
  thumbFinish(ctx);
};

export const Mac16Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("900 60px Inter"), document.fonts.load("700 30px JetBrains Mono"), loadMacImgs()]).then(() => {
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
