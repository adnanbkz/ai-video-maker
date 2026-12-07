import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { loadCeImgs, CE_IMGS, gameWin } from "./CheatReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1120, PAL.dusk.burst);
  floorShadow(ctx, 540, 1460, 380);
  gameWin(ctx, 120, 860, 840, 520, 1, 3, "999", 1, { gold: 1, title: "partida.exe" });
  const im = CE_IMGS.ce;
  if (im) { ctx.save(); ctx.translate(560, 1100); ctx.rotate(-0.12); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30; ctx.drawImage(im, -120, -120, 240, 240); ctx.restore(); }
  thumbMascot(ctx, { x: 900, y: 1760, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 820, 24); sparkle(ctx, 480, 780, 20);
  sticker(ctx, 540, 320, "CHEAT ENGINE", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "DE TRAMPOSO", size: 120, rot: -0.03 },
    { s: "A HACKER", size: 170, color: "#ffe08a", glow: "rgba(255,180,40,1)", rot: -0.03 },
  ], 450);
  thumbFinish(ctx);
};

export const CheatThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadCeImgs()]).then(() => {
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
