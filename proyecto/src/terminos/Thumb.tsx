import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, starBurst } from "../kit/thumb";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile(src); });

const draw = (ctx: Ctx, tk: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 480, 1150, PAL.dusk.burst, 26, 0.18);
  floorShadow(ctx, 480, 1560, 420);
  // captura real del tokenizador: "Increíblemente" = 4 tokens
  ctx.save(); ctx.translate(470, 1120); ctx.rotate(-0.07);
  const w = 680, h = 420;
  ctx.shadowColor = "rgba(255,200,80,0.9)"; ctx.shadowBlur = 70;
  ctx.fillStyle = "#0b0e14"; ctx.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32);
  ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16);
  // recorte: zona derecha (contador + palabra coloreada)
  const sx = 1110, sy = 196, sw = 450, sh = 278;
  ctx.drawImage(tk, sx, sy, sw, sh, -w / 2, -h / 2, w, h);

  ctx.restore();
  sticker(ctx, 250, 820, "TOKENS", { size: 58, bg: "#14D3D6", fg: "#0b0e14", rot: -0.12 });
  sticker(ctx, 760, 790, "PARÁMETROS", { size: 54, bg: "#FFD84A", fg: "#0b0e14", rot: 0.08 });
  sticker(ctx, 230, 1450, "FINE-TUNING", { size: 50, bg: "#76B900", fg: "#0b1205", rot: 0.06 });
  starBurst(ctx, 820, 1420, 130, "???", { bg: "#FF4D5E", fg: "#fff", rot: 0.14 });
  thumbMascot(ctx, { x: 860, y: 1780, s: 0.42, talk: 1, look: [-0.6, -0.7], armR: 1.0, armL: 0.6 });
  sparkle(ctx, 140, 1250, 30); sparkle(ctx, 960, 980, 26); sparkle(ctx, 520, 760, 20);
  headline(ctx, [
    { s: "6 PALABRAS", size: 150, rot: -0.03 },
    { s: "DE IA", size: 170, color: "#ffd9a0", glow: "rgba(255,170,60,1)", rot: -0.03 },
  ], 250);
  thumbFinish(ctx);
};

export const TerminosThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("terminos/tokens_incre.png")]).then(([, tk]) => {
      draw(ref.current!.getContext("2d")!, tk);
      continueRender(h);
    });
  }, [h]);
  return (<AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>);
};
