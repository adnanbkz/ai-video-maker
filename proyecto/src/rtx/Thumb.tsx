import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

const draw = (ctx: Ctx, pc: HTMLImageElement, nv: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 520, 1130, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 520, 1420, 460);
  // foto oficial del ASUS ProArt GR1X, recortada, grande y con brillo verde
  ctx.save();
  ctx.translate(500, 1120); ctx.rotate(-0.08);
  ctx.shadowColor = "rgba(118,185,0,0.95)"; ctx.shadowBlur = 90;
  const w = 900, h = (pc.naturalHeight / pc.naturalWidth) * w;
  ctx.drawImage(pc, -w / 2, -h / 2, w, h);
  ctx.restore();
  // logo NVIDIA real en tarjeta negra
  ctx.save(); ctx.translate(540, 760); ctx.rotate(0.04);
  ctx.fillStyle = "#0b0e14"; ctx.strokeStyle = "#76B900"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(-230, -75, 460, 150, 24); ctx.fill(); ctx.stroke();
  ctx.filter = "invert(1) brightness(2)";
  const lh = 80, lw = (nv.naturalWidth / nv.naturalHeight) * lh;
  ctx.drawImage(nv, -lw / 2, -lh / 2, lw, lh);
  ctx.filter = "none";
  ctx.restore();
  thumbMascot(ctx, { x: 880, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1250, 30); sparkle(ctx, 960, 940, 26); sparkle(ctx, 300, 880, 20);
  starBurst(ctx, 210, 1530, 120, "15 cm", { bg: "#FFD84A", fg: "#0b0e14", rot: -0.18 });
  sticker(ctx, 540, 300, "RTX SPARK", { size: 60, bg: "#76B900", fg: "#0b1205", rot: -0.04 });
  headline(ctx, [
    { s: "SUPERORDENADOR", size: 108, rot: -0.03 },
    { s: "DE IA EN CAJITA", size: 112, color: "#d8ff9a", glow: "rgba(118,185,0,1)", rot: -0.03 },
  ], 440);
  thumbFinish(ctx);
};

export const RtxThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("rtx/asus_product.png"), load("rtx/nvidia_full.png")]).then(([, pc, nv]) => {
      draw(ref.current!.getContext("2d")!, pc, nv);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
