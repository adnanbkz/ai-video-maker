import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { loadCaImgs, logoCard, appIcon } from "./ClaudeAppsReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  floorShadow(ctx, 540, 1450, 380);
  // abanico de apps hechas por cada uno
  const pos: [number, number, number, number][] = [[250, 1000, 0, -0.12], [470, 930, 1, -0.04], [690, 960, 2, 0.06], [300, 1210, 3, 0.08], [560, 1180, 5, -0.06]];
  pos.forEach(([x, y, i, r]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); appIcon(ctx, 0, 0, 1.45, i, false); ctx.restore(); });
  logoCard(ctx, "claude", 175, 1530, 1.0, 200, "#1b1a17");
  thumbMascot(ctx, { x: 870, y: 1740, s: 0.42, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1300, 30); sparkle(ctx, 980, 860, 24); sparkle(ctx, 420, 760, 20);
  sticker(ctx, 540, 320, "CLAUDE: INSTALAR COMO APP", { size: 46, bg: "#D97757", rot: -0.04 });
  headline(ctx, [
    { s: "¿QUÉ APP", size: 140, rot: -0.03 },
    { s: "ME HAGO?", size: 150, color: "#bdfcff", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 430);
  thumbFinish(ctx);
};

export const ClaudeAppsThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadCaImgs()]).then(() => {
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
