import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { sparks, robot } from "../github/GithubReel";
import { bug, fileDoc, malImg, loadMalImgs } from "./MalReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 560, 1080, PAL.alerta.burst);
  floorShadow(ctx, 560, 1420, 340);
  fileDoc(ctx, 560, 1080, 1.6, "CLAUDE.md", "#d97757", 1, 0.2);
  malImg(ctx, "claude", 560, 800, 120, 120);
  bug(ctx, 760, 820, 1.7, 0.3);
  sparks(ctx, 760, 820, 0.4, 1, 2);
  robot(ctx, 230, 1440, 17, 0.3, 1);
  thumbMascot(ctx, { x: 880, y: 1730, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1300, 30); sparkle(ctx, 980, 1260, 24); sparkle(ctx, 380, 760, 20);
  sticker(ctx, 540, 320, "22 REPOS INFECTADOS", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "VIRUS PARA", size: 112, rot: -0.03 },
    { s: "TU IA", size: 150, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 420);
  thumbFinish(ctx);
};

export const MalThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadMalImgs()]).then(() => {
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
