import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { W, dust, glow, rays, text, vignette } from "../kit/core";
import { ground } from "../kit/props";
import { mascot } from "../kit/mascota";
import { city, ytLogo } from "./scenes";

// Miniatura del Short (fotograma fijo, 1080×1920): logo de YouTube tachado + la mascota
export const YouTubeThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const ctx = ref.current!.getContext("2d")!;
      const t = 0.6;
      city(ctx, t, 0.2, 4);
      ground(ctx, 1480, "#1d1526");
      rays(ctx, 600, 1020, t, 1500, 16, 0.12, "255,210,190");
      glow(ctx, 600, 1020, 650, "rgba(232,32,42,0.35)");
      ytLogo(ctx, 600, 1020, 1.35, 0.35);
      // tajo naranja
      ctx.save();
      ctx.translate(600, 1020);
      ctx.rotate(-0.42);
      ctx.strokeStyle = "#e8743a";
      ctx.lineCap = "round";
      ctx.lineWidth = 54;
      ctx.shadowColor = "rgba(232,116,58,0.9)";
      ctx.shadowBlur = 36;
      ctx.beginPath();
      ctx.moveTo(-440, 0);
      ctx.lineTo(440, 0);
      ctx.stroke();
      ctx.restore();
      mascot(ctx, { x: 250, y: 1500, s: 0.5, t, talk: 0.7, look: [0.6, -0.3], armR: 1.1, armL: -0.1 });
      dust(ctx, t, 3, 30);
      text(ctx, "CLAUDE SE CARGA", W / 2, 470, { size: 104, weight: 900, color: "#fff1d6", glowColor: "rgba(244,178,107,0.9)", glowBlur: 30, spacing: 0.03, stroke: "#0d0911", strokeWidth: 16, maxWidth: 1000 });
      text(ctx, "YOUTUBE", W / 2, 620, { size: 170, weight: 900, color: "#ffe2e2", glowColor: "rgba(230,70,80,1)", glowBlur: 40, spacing: 0.04, stroke: "#0d0911", strokeWidth: 18 });
      ctx.save();
      ctx.translate(800, 1330);
      ctx.rotate(-0.06);
      ctx.fillStyle = "#e8743a";
      ctx.beginPath();
      ctx.roundRect(-260, -62, 520, 124, 62);
      ctx.fill();
      text(ctx, "11 SKILLS GRATIS", 0, 4, { size: 50, weight: 900, color: "#fff" });
      ctx.restore();
      vignette(ctx, 0.55);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
