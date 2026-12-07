import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import { W, H, glow } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { BATMAN, drawSprite } from "./sprites";
import { drawSky, drawGround, pixelTitle, blueprint, chip, SKIES } from "./BatmanReel";

export const BatmanThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("f"));
  useEffect(() => {
    document.fonts.load("700 80px Silkscreen").then(() => {
      const ctx = ref.current!.getContext("2d")!;
      drawSky(ctx, SKIES[0], 1.2, 1, 1);
      drawGround(ctx, 0);
      // rayos de cómic desde Batman
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? "rgba(255,210,63,0.16)" : "rgba(255,120,60,0.10)";
        ctx.beginPath(); ctx.moveTo(640, 1150);
        ctx.lineTo(640 + Math.cos(a) * 1400, 1150 + Math.sin(a) * 1400);
        ctx.lineTo(640 + Math.cos(a + 0.17) * 1400, 1150 + Math.sin(a + 0.17) * 1400); ctx.fill();
      }
      ctx.restore();
      glow(ctx, 640, 1150, 520, "rgba(255,200,90,0.5)", 0.8);
      blueprint(ctx, 230, 1400, 1.25, 0, 0);
      drawSprite(ctx, BATMAN, 660, 1420, 22);
      chip(ctx, "OBJETO", 660, 860, 1.4, "#ff8a3d", "#0b0d14", 30);
      chip(ctx, "CLASE", 230, 1020, 1.4, "#11162a", "#5ec8ff", 30);
      pixelTitle(ctx, "¿BATMAN ES", "CLASE U OBJETO?", 330, 1.12);
      mascot(ctx, { x: 930, y: 1460, s: 0.36, t: 0.4, talk: 0.9, dir: -1, aura: 0.6, ...GEST.cheer(0.4) });
      ctx.font = "700 40px Silkscreen"; ctx.textAlign = "center"; ctx.fillStyle = "#fff";
      ctx.fillText("JAVA EN 50 S", W / 2, 1640);
      ctx.font = "700 30px Silkscreen"; ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillText("noticiasde.ia", W / 2, 1720);
      continueRender(h);
    });
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
