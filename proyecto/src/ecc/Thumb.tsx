import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { robot, box } from "../github/GithubReel";
import { loadImgs, pstar, img } from "./EccReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 560, 1080, PAL.dusk.burst);
  floorShadow(ctx, 560, 1420, 320);
  // pila de estrellas
  for (let i = 0; i < 60; i++) {
    const r = Math.sin(i * 12.9898) * 43758.5453; const f = r - Math.floor(r);
    const row = Math.floor(Math.sqrt(i * 2));
    pstar(ctx, 560 + (f - 0.5) * (520 - row * 40), 1400 - row * 40, 26, f < 0.2 ? "#ffe98a" : "#FFD23F");
  }
  // Claude en el centro
  ctx.save(); ctx.translate(560, 1000); ctx.rotate(-0.05);
  box(ctx, -150, -150, 300, 300, "#f4ece0", "#0b0d14", 10, 16);
  ctx.restore();
  img(ctx, "claude", 560, 1000, 210, 210);
  // equipo de robots alrededor
  [[170, 900, 10], [950, 880, 10], [140, 1220, 9], [980, 1200, 9], [330, 760, 7], [800, 760, 7]].forEach(([x, y, p], i) => robot(ctx, x, y, p, i * 0.4, 1));
  thumbMascot(ctx, { x: 860, y: 1760, s: 0.36, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 1500, 24); sparkle(ctx, 420, 820, 20);
  sticker(ctx, 540, 320, "300.000 ESTRELLAS GRATIS", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "CLAUDE ES", size: 120, rot: -0.03 },
    { s: "UN EQUIPO ENTERO", size: 100, color: "#9ff3f4", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 400);
  thumbFinish(ctx);
};

export const EccThumb: React.FC = () => {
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
