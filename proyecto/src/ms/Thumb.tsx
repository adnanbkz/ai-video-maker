import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { robot, sparks } from "../github/GithubReel";
import { msTower, appCard, loadMsImgs } from "./MsReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 600, 1100, PAL.alerta.burst);
  floorShadow(ctx, 640, 1408, 300);
  msTower(ctx, 640, 0.5, 1.05, { alert: 1, dark: 0.5, smoke: 1 });
  sparks(ctx, 520, 900, 0.4, 1, 2); sparks(ctx, 780, 1000, 0.7, 1, 5);
  appCard(ctx, "outlook", "OUTLOOK", 175, 860, 0.85, 0, 1);
  appCard(ctx, "teams", "TEAMS", 925, 1180, 0.85, 0.2, 1);
  robot(ctx, 170, 1330, 11, 0.3, 1);
  thumbMascot(ctx, { x: 560, y: 1730, s: 0.4, talk: 1, look: [0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 1500, 24); sparkle(ctx, 450, 760, 20);
  sticker(ctx, 540, 320, "OUTLOOK Y TEAMS CAÍDOS", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "¿LA IA PROGRAMA?", size: 104, rot: -0.03 },
    { s: "MICROSOFT CAE", size: 112, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 400);
  thumbFinish(ctx);
};

export const MsThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), loadMsImgs()]).then(() => {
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
