import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, curvyArrow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

// recorta un móvil de docs/before-after.png (ANTES x 120-943, DESPUÉS x 1057-1880, y 177-2023) en una tarjeta inclinada
const phone = (ctx: Ctx, img: HTMLImageElement, sx: number, cx: number, cy: number, rot: number, glowCol: string) => {
  const sw = 823, sh = 1846, w = 400, h = (sh / sw) * w;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.shadowColor = glowCol; ctx.shadowBlur = 90;
  ctx.fillStyle = "#0b0e14"; ctx.beginPath(); ctx.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 56); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 44); ctx.clip();
  ctx.drawImage(img, sx, 177, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
};

const draw = (ctx: Ctx, ba: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1200, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 540, 1770, 520);
  phone(ctx, ba, 120, 300, 1230, -0.09, "rgba(168,85,247,1)");
  phone(ctx, ba, 1057, 790, 1250, 0.07, "rgba(226,134,42,1)");
  curvyArrow(ctx, [380, 880], [700, 860], [540, 760], "#ffd23f", 22);
  // X roja sobre el ANTES
  ctx.save(); ctx.translate(300, 1230); ctx.strokeStyle = "#FF3B4E"; ctx.lineWidth = 30; ctx.lineCap = "round";
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(120, 120); ctx.moveTo(120, -120); ctx.lineTo(-120, 120); ctx.stroke(); ctx.restore();
  thumbMascot(ctx, { x: 900, y: 1800, s: 0.4, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1650, 30); sparkle(ctx, 980, 900, 26); sparkle(ctx, 110, 820, 20);
  starBurst(ctx, 200, 1700, 120, "GRATIS", { bg: "#3DDC84", fg: "#0b2a14", rot: -0.18 });
  sticker(ctx, 540, 300, "UNSLOP-ANYTHING", { size: 54, bg: "#E2862A", fg: "#fff", rot: -0.04 });
  headline(ctx, [
    { s: "TU APP TIENE", size: 130, rot: -0.03 },
    { s: "CARA DE IA", size: 170, color: "#e5c2ff", glow: "rgba(168,85,247,1)", rot: -0.03 },
  ], 430);
  thumbFinish(ctx);
};

export const UnslopThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("unslop/before-after.png")]).then(([, ba]) => {
      draw(ref.current!.getContext("2d")!, ba);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
