import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { fortress, robot, commitCube, sparks, agentCard, loadImgs } from "./GithubReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 600, 1100, PAL.alerta.burst);
  floorShadow(ctx, 640, 1408, 300);
  ctx.save(); ctx.translate(0, 0);
  fortress(ctx, 640, 0.5, 1.05, { alert: 1, dark: 0.45, load: 0.8 });
  ctx.restore();
  sparks(ctx, 520, 900, 0.4, 1, 2); sparks(ctx, 780, 1000, 0.7, 1, 5);
  const r = [[120, 980, 8], [250, 860, 6], [930, 900, 7], [880, 1120, 6], [180, 1180, 7], [990, 1300, 6], [80, 1350, 5]];
  r.forEach(([x, y, p], i) => robot(ctx, x, y, p, i * 0.3, 1));
  [[330, 1000], [400, 1120], [300, 1250], [820, 1250], [760, 1030], [950, 1000]].forEach(([x, y], i) => commitCube(ctx, x, y, 1.1, i % 2 ? "#47d16a" : "#5ec8ff"));
  agentCard(ctx, "claude", 160, 760, 0.95, 0);
  agentCard(ctx, "copilot", 930, 740, 0.95, 1);
  thumbMascot(ctx, { x: 560, y: 1730, s: 0.4, talk: 1, look: [0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 1500, 24); sparkle(ctx, 450, 820, 20);
  sticker(ctx, 540, 320, "30X MÁS CARGA", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "LA IA ESTÁ", size: 118, rot: -0.03 },
    { s: "ROMPIENDO GITHUB", size: 104, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 400);
  thumbFinish(ctx);
};

export const GithubThumb: React.FC = () => {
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
