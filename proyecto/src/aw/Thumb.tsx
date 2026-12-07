import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

const draw = (ctx: Ctx, hero: HTMLImageElement, icon: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 520, 1130, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 520, 1540, 460);
  // foto real (MacRumors) del reloj con Claude, recortada al reloj de la derecha
  ctx.save();
  ctx.translate(500, 1140); ctx.rotate(-0.1);
  const w = 620, h = 700;
  ctx.shadowColor = "rgba(217,119,87,0.95)"; ctx.shadowBlur = 90;
  ctx.fillStyle = "#0b0e14"; ctx.beginPath(); ctx.roundRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 40); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 34); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.clip();
  // reloj derecho del hero 1600x900: centro ~ (1080, 450)
  const sw = 620 * 1.05, sh = 700 * 1.05;
  ctx.drawImage(hero, 1095 - sw / 2, 450 - sh / 2, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
  // icono de Claude real
  ctx.save(); ctx.translate(850, 900); ctx.rotate(0.12);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#0b0e14"; ctx.beginPath(); ctx.roundRect(-130, -130, 260, 260, 60); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.roundRect(-118, -118, 236, 236, 52); ctx.clip();
  ctx.drawImage(icon, 12, 12, icon.naturalWidth - 24, icon.naturalHeight - 24, -118, -118, 236, 236);
  ctx.restore();
  thumbMascot(ctx, { x: 890, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1250, 30); sparkle(ctx, 960, 1050, 26); sparkle(ctx, 250, 760, 20);
  starBurst(ctx, 190, 1520, 120, "GRATIS", { bg: "#3DDC84", fg: "#06140c", rot: -0.18 });
  sticker(ctx, 540, 300, "APP OFICIAL", { size: 56, bg: "#D97757", fg: "#fff", rot: -0.04 });
  headline(ctx, [
    { s: "CLAUDE EN", size: 150, rot: -0.03 },
    { s: "TU RELOJ", size: 170, color: "#ffc4ad", glow: "rgba(217,119,87,1)", rot: -0.03 },
  ], 440);
  thumbFinish(ctx);
};

export const AppleWatchThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("aw/mr_hero.jpg"), load("aw/claude_icon.png")]).then(([, a, b]) => {
      draw(ref.current!.getContext("2d")!, a, b);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
