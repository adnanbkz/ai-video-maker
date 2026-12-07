import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/800.css";
import { Ctx } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida: foto real del pliegue (antes / después) en una tarjeta inclinada.
const INK = "#12081a";
const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

const photoCard = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 16, -h / 2 + 18, w, h, 40);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.clip();
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.stroke();
  // flecha al pliegue
  ctx.strokeStyle = "#e23b4a";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(w * 0.27, -h * 0.02, 120, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

export const DuoThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load(staticFile("duo10k/crease.png"))]).then(([, , cr]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.dusk, 1520);
      burst(ctx, 560, 1180, PAL.dusk.burst);
      floorShadow(ctx, 600, 1560, 760);
      photoCard(ctx, cr as HTMLImageElement, 560, 1250, 900, 502, -0.05);
      thumbMascot(ctx, { x: 175, y: 1830, s: 0.4, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 990, 1180, 30);
      sparkle(ctx, 130, 980, 26);
      sticker(ctx, 540, 330, "IPHONE DUO", { size: 64, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "10.000", size: 170, rot: -0.03 },
          { s: "PLIEGUES", size: 140, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
        ],
        500,
      );
      thumbFinish(ctx);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
