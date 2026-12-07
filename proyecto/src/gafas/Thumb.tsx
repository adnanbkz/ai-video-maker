import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

const draw = (ctx: Ctx, glasses: HTMLImageElement, logo: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1150, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 520, 1560, 460);
  // foto real de las Even G2 en tarjeta inclinada
  ctx.save(); ctx.translate(500, 1170); ctx.rotate(-0.05);
  ctx.shadowColor = "rgba(76,255,122,0.8)"; ctx.shadowBlur = 80;
  ctx.fillStyle = "#e9e5e4"; ctx.strokeStyle = "#0b0e14"; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.roundRect(-430, -250, 860, 500, 40); ctx.fill(); ctx.shadowBlur = 0;
  ctx.save(); ctx.clip();
  const gw = 1200, gh = (glasses.naturalHeight / glasses.naturalWidth) * gw;
  ctx.drawImage(glasses, -560, -gh / 2 + 10, gw, gh);
  ctx.restore();
  ctx.stroke();
  // HUD verde sobre el cristal
  ctx.strokeStyle = "#4CFF7A"; ctx.lineWidth = 6; ctx.shadowColor = "#4CFF7A"; ctx.shadowBlur = 30;
  ctx.strokeRect(-330, -60, 300, 120); ctx.shadowBlur = 0;
  ctx.fillStyle = "#4CFF7A"; ctx.font = "700 30px 'JetBrains Mono', monospace";
  ctx.fillText("> claude", -310, -12); ctx.fillText("  working…", -310, 30);
  ctx.restore();
  // logo de Claude
  ctx.save(); ctx.translate(820, 880); ctx.rotate(0.1);
  ctx.shadowColor = "rgba(217,119,87,0.95)"; ctx.shadowBlur = 70;
  ctx.fillStyle = "#F0EEE6"; ctx.strokeStyle = "#0b0e14"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.roundRect(-110, -110, 220, 220, 44); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
  ctx.drawImage(logo, -80, -80, 160, 160);
  ctx.restore();
  thumbMascot(ctx, { x: 880, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1450, 30); sparkle(ctx, 960, 700, 26); sparkle(ctx, 120, 840, 20);
  starBurst(ctx, 190, 1560, 120, "SIN CÁMARA", { bg: "#FFD84A", fg: "#1d0f33", rot: -0.18 });
  sticker(ctx, 540, 300, "EVEN G2 · TERMINAL MODE", { size: 50, bg: "#D97757", fg: "#fff", rot: -0.04 });
  headline(ctx, [
    { s: "CLAUDE", size: 170, rot: -0.03 },
    { s: "EN TUS GAFAS", size: 140, color: "#7FF3F0", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 430);
  thumbFinish(ctx);
};

export const GafasThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("gafas/hero_ring.png"), load("claudeoauth/claude_c.svg")]).then(([, g, l]) => {
      draw(ref.current!.getContext("2d")!, g, l);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
