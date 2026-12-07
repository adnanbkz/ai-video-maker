import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";
import { box } from "../github/GithubReel";
import { loadPrImgs, PR_IMGS } from "./ProgramarReel";

const face = (ctx: Ctx, k: "torvalds" | "carmack" | "thompson", x: number, y: number, size: number, rot: number) => {
  const im = PR_IMGS[k];
  if (!im) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  box(ctx, -size / 2, -size / 2, size, size, "#fff", "#0b0d14", 12, 16);
  ctx.drawImage(im, -size / 2, -size / 2, size, size);
  ctx.restore();
};

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1120, PAL.dusk.burst);
  floorShadow(ctx, 540, 1460, 380);
  face(ctx, "carmack", 250, 1130, 360, -0.08);
  face(ctx, "thompson", 830, 1130, 360, 0.08);
  face(ctx, "torvalds", 540, 1050, 440, 0);
  // código tachado
  ctx.save(); ctx.translate(540, 1420); ctx.rotate(-0.04);
  box(ctx, -330, -70, 660, 140, "#FFD23F", "#0b0d14", 10, 14);
  ctx.font = "700 76px Silkscreen"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#0b0d14"; ctx.fillText("</CODIGO>", 0, 4);
  ctx.strokeStyle = "#e23b4a"; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-300, 10); ctx.lineTo(300, -6); ctx.stroke();
  ctx.restore();
  thumbMascot(ctx, { x: 900, y: 1760, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1350, 30); sparkle(ctx, 980, 860, 24); sparkle(ctx, 400, 760, 20);
  sticker(ctx, 540, 320, "LO CONFIRMAN LOS SENIORS", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "NO ES EL", size: 130, rot: -0.03 },
    { s: "CÓDIGO", size: 170, color: "#ffe08a", glow: "rgba(255,180,40,1)", rot: -0.03 },
  ], 450);
  thumbFinish(ctx);
};

export const ProgramarThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), document.fonts.load("700 30px JetBrains Mono"), loadPrImgs()]).then(() => {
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
