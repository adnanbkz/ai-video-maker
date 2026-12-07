import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { sparks, box } from "../github/GithubReel";
import { owImg, loadOwImgs, bill, logoCard } from "./OpenWorksReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  floorShadow(ctx, 540, 1450, 380);
  // fajo de billetes + cifra
  for (let i = 0; i < 7; i++) bill(ctx, 300 + i * 80, 1380 - i * 22, 1.6, -0.15 + i * 0.05);
  ctx.save(); ctx.translate(540, 1080); ctx.rotate(-0.04);
  box(ctx, -390, -150, 780, 300, "#FFD23F", "#0b0d14", 12, 18);
  ctx.font = "700 150px Silkscreen"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#0b0d14"; ctx.fillText("8.000 $", 8, -12); ctx.fillStyle = "#fff"; ctx.lineWidth = 12; ctx.strokeStyle = "#0b0d14"; ctx.strokeText("8.000 $", 0, -20); ctx.fillText("8.000 $", 0, -20);
  ctx.font = "900 54px Montserrat"; ctx.fillStyle = "#2b3358"; ctx.fillText("AL MES, COMO MÁXIMO", 0, 95);
  ctx.restore();
  logoCard(ctx, "openai", 175, 1530, 1.0, 200);
  void sparks;
  thumbMascot(ctx, { x: 890, y: 1740, s: 0.42, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1300, 30); sparkle(ctx, 980, 900, 24); sparkle(ctx, 420, 760, 20);
  sticker(ctx, 540, 320, "POR SABER IA", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "OPENAI", size: 120, rot: -0.03 },
    { s: "TE PAGA", size: 160, color: "#bdfcff", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 430);
  void owImg;
  thumbFinish(ctx);
};

export const OpenWorksThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadOwImgs()]).then(() => {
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
