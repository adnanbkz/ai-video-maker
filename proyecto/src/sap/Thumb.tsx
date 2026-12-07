import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { loadSapImgs, SAP_IMGS } from "./SapReel";

const card = (ctx: Ctx, im: HTMLImageElement | undefined, x: number, y: number, w: number, rot: number) => {
  if (!im) return;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#0b0d14"; ctx.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28);
  ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
};

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 540, 1150, PAL.alerta.burst);
  floorShadow(ctx, 540, 1480, 380);
  card(ctx, SAP_IMGS.hq, 470, 1130, 780, -0.05);
  const s = SAP_IMGS.logo;
  if (s) { ctx.save(); ctx.translate(790, 900); ctx.rotate(0.1); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30; ctx.fillStyle = "#fff"; ctx.fillRect(-170, -100, 340, 200); ctx.drawImage(s, -150, -74, 300, 148); ctx.restore(); }
  thumbMascot(ctx, { x: 880, y: 1770, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 760, 24); sparkle(ctx, 200, 860, 20);
  sticker(ctx, 540, 320, "CÓDIGO MODIFICADO", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "HAN HACKEADO", size: 104, rot: -0.03 },
    { s: "A SAP", size: 132, color: "#ff5a5a", glow: "rgba(255,60,60,1)", rot: -0.03 },
  ], 450);
  thumbFinish(ctx);
};

export const SapThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadSapImgs()]).then(() => {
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
