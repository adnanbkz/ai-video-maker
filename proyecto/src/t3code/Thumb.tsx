import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { loadT3Imgs, T3_IMGS } from "./T3Reel";

const card = (ctx: Ctx, im: HTMLImageElement | undefined, cx: number, cy: number, w: number, rot: number, crop?: [number, number, number, number]) => {
  if (!im) return;
  const [sx, sy, sw, sh] = crop ?? [0, 0, im.naturalWidth, im.naturalHeight];
  const h = (w * sh) / sw;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#18222F"; ctx.fillRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24); ctx.shadowBlur = 0;
  ctx.drawImage(im, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
};

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 540, 1120, PAL.alerta.burst);
  floorShadow(ctx, 540, 1480, 400);
  const site = T3_IMGS.site;
  if (site) card(ctx, site, 500, 1110, 820, -0.05, [0, 0, site.naturalWidth, site.naturalWidth * 0.62]);
  const t3 = T3_IMGS.t3;
  if (t3) { ctx.save(); ctx.translate(250, 860); ctx.rotate(-0.12); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30; ctx.drawImage(t3, -120, -120, 240, 240); ctx.restore(); }
  // ojo rojo de rastreo sobre la web
  ctx.save(); ctx.translate(560, 1160); ctx.lineWidth = 16; ctx.strokeStyle = "#18222F"; ctx.fillStyle = "rgba(226,59,74,0.9)";
  ctx.beginPath(); ctx.ellipse(0, 0, 170, 95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fillStyle = "#18222F"; ctx.fill();
  ctx.restore();
  thumbMascot(ctx, { x: 900, y: 1760, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 820, 24); sparkle(ctx, 480, 760, 20);
  sticker(ctx, 540, 320, "T3 CODE", { size: 56, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "TE ESTABA", size: 130, rot: -0.03 },
    { s: "RASTREANDO", size: 150, color: "#ff6b6b", glow: "rgba(255,60,60,1)", rot: -0.03 },
  ], 450);
  thumbFinish(ctx);
};

export const T3Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadT3Imgs()]).then(() => {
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
