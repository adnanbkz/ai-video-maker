import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";

const load = (f: string) => new Promise<HTMLImageElement>((res) => { const i = new Image(); i.onload = () => res(i); i.src = staticFile(`ramb/${f}`); });

const card = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 26); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.clip();
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight);
  ctx.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
  ctx.restore(); ctx.restore();
};

export const RamThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("crucial.jpg")]).then(([, ram]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.dusk, 1500);
      burst(ctx, 540, 1100, PAL.dusk.burst);
      floorShadow(ctx, 540, 1480, 380);
      card(ctx, ram, 520, 1080, 860, 484, -0.05);
      sticker(ctx, 300, 820, "549 $", { size: 84, bg: "#e23b4a", rot: -0.1 });
      sticker(ctx, 760, 1360, "¿−50 % EN 2028?", { size: 64, bg: "#1aa36b", rot: 0.06 });
      thumbMascot(ctx, { x: 880, y: 1770, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
      sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 700, 24); sparkle(ctx, 200, 1600, 20);
      headline(ctx, [
        { s: "LA RAM", size: 130, rot: -0.03 },
        { s: "VA A BAJAR", size: 136, color: "#ffd23f", glow: "rgba(255,190,60,1)", rot: -0.03 },
      ], 330);
      thumbFinish(ctx);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
