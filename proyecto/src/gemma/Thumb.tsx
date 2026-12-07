import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });
const PLANE = new Path2D("M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z");

const draw = (ctx: Ctx, scr: HTMLImageElement, g: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 470, 1150, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 470, 1560, 420);
  // móvil real (pantalla de Google AI Edge Gallery), grande e inclinado
  ctx.save();
  ctx.translate(450, 1130); ctx.rotate(-0.12);
  const w = 440, h = w * (1260 / 586);
  ctx.shadowColor = "rgba(66,133,244,0.95)"; ctx.shadowBlur = 90;
  ctx.fillStyle = "#0b0e14"; ctx.beginPath(); ctx.roundRect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 60); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 44); ctx.clip();
  ctx.drawImage(scr, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.restore();
  // botón de modo avión encendido
  ctx.save(); ctx.translate(820, 980);
  ctx.shadowColor = "#4285F4"; ctx.shadowBlur = 70;
  ctx.fillStyle = "#4285F4"; ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 12; ctx.strokeStyle = "#fff"; ctx.stroke();
  ctx.scale(10, 10); ctx.translate(-12, -12); ctx.fillStyle = "#fff"; ctx.fill(PLANE);
  ctx.restore();
  // logo de Google real en tarjeta blanca
  ctx.save(); ctx.translate(540, 1390); ctx.rotate(0.05);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-210, -80, 420, 160, 30); ctx.fill();
  const lh = 100, lw = (g.naturalWidth / g.naturalHeight) * lh;
  ctx.drawImage(g, -lw / 2, -lh / 2, lw, lh);
  ctx.restore();
  thumbMascot(ctx, { x: 880, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 140, 1250, 30); sparkle(ctx, 960, 1100, 26); sparkle(ctx, 300, 760, 20);
  starBurst(ctx, 200, 1520, 120, "GRATIS", { bg: "#34A853", fg: "#fff", rot: -0.18 });
  headline(ctx, [
    { s: "IA SIN", size: 160, rot: -0.03 },
    { s: "INTERNET", size: 170, color: "#cfe0ff", glow: "rgba(66,133,244,1)", rot: -0.03 },
  ], 400);
  sticker(ctx, 540, 1880 - 120, "GEMMA 4 EN TU MÓVIL", { size: 50, bg: "#4285F4", fg: "#fff", rot: -0.03 });
  thumbFinish(ctx);
};

export const GemmaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("gemma/scr_s1.png"), load("gemma/google_wordmark.svg")]).then(([, scr, g]) => {
      draw(ref.current!.getContext("2d")!, scr, g);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
