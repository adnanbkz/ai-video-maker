import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { robot, sparks } from "../github/GithubReel";
import { sigImg, loadSigImgs, lock } from "./SignalReel";
import { box } from "../github/GithubReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 560, 1060, PAL.alerta.burst);
  floorShadow(ctx, 560, 1440, 360);
  // móvil grande con Signal
  ctx.save(); ctx.translate(600, 1080); ctx.rotate(0.06);
  box(ctx, -210, -360, 420, 720, "#11162a", "#0b0d14", 12, 16);
  ctx.fillStyle = "#f2f4fb"; ctx.fillRect(-185, -330, 370, 660);
  ctx.fillStyle = "#3A76F0"; ctx.fillRect(-185, -330, 370, 80);
  [[-1, -190, 230], [1, -110, 200], [-1, -30, 260], [1, 50, 170], [-1, 130, 220]].forEach(([s, y, w]) => { const x = s < 0 ? -160 : 160 - w; ctx.fillStyle = s < 0 ? "#dfe6ff" : "#3A76F0"; ctx.fillRect(x, y - 28, w, 56); ctx.strokeStyle = "#0b0d14"; ctx.lineWidth = 5; ctx.strokeRect(x, y - 28, w, 56); });
  ctx.restore();
  sigImg(ctx, "signal", 600, 1000, 300, 300);
  lock(ctx, 760, 1330, 0.9, "#47d16a");
  robot(ctx, 240, 1460, 16, 0.3, 1);
  sigImg(ctx, "g", 240, 1460 - 245, 110, 110);
  sparks(ctx, 600, 1000, 0.4, 1, 2);
  thumbMascot(ctx, { x: 900, y: 1740, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1300, 30); sparkle(ctx, 980, 1240, 24); sparkle(ctx, 380, 760, 20);
  sticker(ctx, 540, 320, "4 SEMANAS VS AÑOS", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "UNA IA DENTRO", size: 104, rot: -0.03 },
    { s: "DE SIGNAL", size: 150, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 420);
  thumbFinish(ctx);
};

export const SignalThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadSigImgs()]).then(() => {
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
