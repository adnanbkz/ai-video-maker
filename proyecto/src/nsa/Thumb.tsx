import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { sparks } from "../github/GithubReel";
import { nsaHQ, hacker, nsaImg, nsaPhoto, loadNsaImgs } from "./NsaReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 600, 1100, PAL.alerta.burst);
  floorShadow(ctx, 600, 1400, 320);
  nsaPhoto(ctx, "hq", 560, 960, 640, 1, -0.05);
  nsaImg(ctx, "seal", 860, 820, 230, 230);
  sparks(ctx, 420, 900, 0.4, 1, 2); sparks(ctx, 700, 1020, 0.7, 1, 5);
  hacker(ctx, 190, 1400, 1.2, 0.3, "#e8333d");
  thumbMascot(ctx, { x: 860, y: 1730, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 1300, 24); sparkle(ctx, 450, 760, 20);
  sticker(ctx, 540, 320, "SU RED SECRETA, CAÍDA", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "LA NSA", size: 120, rot: -0.03 },
    { s: "SIN RED", size: 130, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 420);
  thumbFinish(ctx);
};
export { nsaHQ };

export const NsaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), loadNsaImgs()]).then(() => {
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
