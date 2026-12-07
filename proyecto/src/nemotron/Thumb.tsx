import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

const draw = (ctx: Ctx, pd: HTMLImageElement, nv: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 470, 1150, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 470, 1520, 420);
  // pendrive real, grande, inclinado, con marco blanco y contorno oscuro
  ctx.save();
  ctx.translate(470, 1130); ctx.rotate(-0.16);
  const w = 430, h = 680;
  ctx.shadowColor = "rgba(118,185,0,0.9)"; ctx.shadowBlur = 80;
  ctx.fillStyle = "#0b0e14"; ctx.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fff"; ctx.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16);
  const r = Math.max(w / pd.naturalWidth, h / pd.naturalHeight);
  const sw = w / r, sh = h / r;
  ctx.drawImage(pd, (pd.naturalWidth - sw) / 2, (pd.naturalHeight - sh) / 2, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
  // logo NVIDIA real en tarjeta negra inclinada
  ctx.save(); ctx.translate(560, 820); ctx.rotate(0.05);
  ctx.fillStyle = "#0b0e14"; ctx.strokeStyle = "#76B900"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 24); ctx.fill(); ctx.stroke();
  ctx.filter = "invert(1) brightness(2)";
  const lh = 80, lw = (nv.naturalWidth / nv.naturalHeight) * lh;
  ctx.drawImage(nv, -lw / 2, -lh / 2, lw, lh);
  ctx.filter = "none";
  ctx.restore();
  thumbMascot(ctx, { x: 880, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1250, 30); sparkle(ctx, 960, 900, 26); sparkle(ctx, 300, 760, 20);
  starBurst(ctx, 200, 1500, 120, "GRATIS", { bg: "#76B900", fg: "#0b1205", rot: -0.18 });
  sticker(ctx, 540, 300, "NEMOTRON 3.5 BOLT", { size: 52, bg: "#76B900", fg: "#0b1205", rot: -0.04 });
  headline(ctx, [
    { s: "IA EN UN", size: 150, rot: -0.03 },
    { s: "PENDRIVE", size: 165, color: "#d8ff9a", glow: "rgba(118,185,0,1)", rot: -0.03 },
  ], 440);
  thumbFinish(ctx);
};

export const NemotronThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("nemotron/pd_8gb_hp_pendrive.jpg"), load("nemotron/nvidia_full.png")]).then(([, pd, nv]) => {
      draw(ref.current!.getContext("2d")!, pd, nv);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
