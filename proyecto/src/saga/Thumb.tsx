import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, rr } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

const draw = (ctx: Ctx, img: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk);
  burst(ctx, 540, 1150);
  headline(ctx, [
    { s: "¿CLAUDE", size: 150 },
    { s: "SAGA 6?", size: 190, color: "#14D3D6" },
  ], 420);
  // tilted real screenshot card
  ctx.save();
  ctx.translate(560, 1130);
  ctx.rotate(-0.06);
  const w = 900, h = (900 * 691) / 1079;
  floorShadow(ctx, 0, h / 2 + 40, 480);
  ctx.fillStyle = "#fffaf0";
  rr(ctx, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 26);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#12081a";
  ctx.stroke();
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  sticker(ctx, 290, 830, "¿FALSO?", { size: 64, rot: -0.12 });
  sparkle(ctx, 960, 760, 40);
  sparkle(ctx, 120, 1300, 30);
  thumbMascot(ctx, { x: 850, y: 1730, s: 0.42, talk: 0.8, armR: -0.4, armL: 0.9, look: [-0.6, -0.4] });
  thumbFinish(ctx);
};

export const SagaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    const img = new Image();
    img.src = staticFile("saga/captura_viral.jpg");
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), new Promise((r) => (img.onload = r))]).then(() => {
      draw(ref.current!.getContext("2d")!, img);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
