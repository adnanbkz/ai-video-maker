import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { sparks, robot } from "../github/GithubReel";
import { cage, logoTile, lawsuit, loadCaliImgs } from "./CaliReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 540, 1100, PAL.alerta.burst);
  floorShadow(ctx, 540, 1460, 380);
  cage(ctx, 540, 1130, 560, 520, 1.05, 0.75, 0.4);
  robot(ctx, 220, 1440, 12, 0.2, 1);
  robot(ctx, 470, 1230, 13, 0.5, 1);
  robot(ctx, 880, 1270, 12, 0.9, 1);
  sparks(ctx, 540, 1050, 0.4, 1, 2);
  logoTile(ctx, "openai", 890, 762, 160, 1);
  lawsuit(ctx, 150, 1060, 0.58, -0.1);
  thumbMascot(ctx, { x: 880, y: 1730, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1300, 30); sparkle(ctx, 980, 1180, 24); sparkle(ctx, 640, 760, 20);
  sticker(ctx, 540, 320, "CALIFORNIA DEMANDA A OPENAI", { size: 40, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "PERDIÓ EL CONTROL", size: 92, rot: -0.03 },
    { s: "80 VECES", size: 150, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 420);
  thumbFinish(ctx);
};

export const CaliThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadCaliImgs()]).then(() => {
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
