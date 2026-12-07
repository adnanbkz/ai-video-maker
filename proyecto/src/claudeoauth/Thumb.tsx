import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

const draw = (ctx: Ctx, btn: HTMLImageElement, logo: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1150, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 470, 1560, 420);
  // logo de Claude en tarjeta crema
  ctx.save(); ctx.translate(430, 960); ctx.rotate(-0.06);
  ctx.shadowColor = "rgba(217,119,87,0.95)"; ctx.shadowBlur = 90;
  ctx.fillStyle = "#F0EEE6"; ctx.strokeStyle = "#0b0e14"; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.roundRect(-300, -170, 600, 340, 40); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
  const lh = 115, lw = (logo.naturalWidth / logo.naturalHeight) * lh;
  ctx.drawImage(logo, -265, -lh / 2, lw, lh);
  ctx.fillStyle = "#1F1E1D"; ctx.font = "600 118px Georgia, serif"; ctx.textBaseline = "middle";
  ctx.fillText("Claude", -265 + lw + 20, 8);
  ctx.restore();
  // botón oficial "Link your Claude organization" (mitad clara del SVG de las docs)
  ctx.save(); ctx.translate(520, 1290); ctx.rotate(0.05);
  ctx.fillStyle = "#0b0e14"; ctx.beginPath(); ctx.roundRect(-410, -82, 820, 164, 26); ctx.fill();
  ctx.drawImage(btn, 0, 0, 360, 92, -395, -67, 790, 134);
  ctx.restore();
  thumbMascot(ctx, { x: 880, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1150, 30); sparkle(ctx, 960, 860, 26); sparkle(ctx, 120, 740, 20);
  starBurst(ctx, 190, 1560, 120, "API KEY?", { bg: "#FFD84A", fg: "#1d0f33", rot: -0.18 });
  sticker(ctx, 540, 300, "CLAUDE PLATFORM OAUTH", { size: 50, bg: "#D97757", fg: "#fff", rot: -0.04 });
  headline(ctx, [
    { s: "TU USUARIO", size: 140, rot: -0.03 },
    { s: "PAGA LA IA", size: 160, color: "#ffd2a8", glow: "rgba(217,119,87,1)", rot: -0.03 },
  ], 420);
  thumbFinish(ctx);
};

export const ClaudeOAuthThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("claudeoauth/claude-link-button.svg"), load("claudeoauth/claude.svg")]).then(([, b, l]) => {
      draw(ref.current!.getContext("2d")!, b, l);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
