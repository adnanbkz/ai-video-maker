import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura "Fable 5.2 ya es real": el aparato terminado grande y los otros dos en tarjetas, saliendo de una placa.
const INK = "#12081a";
const load = (n: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`refs/fable/${n}`);
  });

const card = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number, border = 14) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2 - border, -h / 2 - border, w + border * 2, h + border * 2, 30);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 20);
  ctx.clip();
  const s = Math.max(w / im.width, h / im.height);
  ctx.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s);
  ctx.restore();
  ctx.restore();
};

export const drawFableThumb = (ctx: Ctx, im: Record<string, HTMLImageElement>) => {
  thumbBg(ctx, PAL.ia, 1500);
  burst(ctx, 600, 1180, PAL.ia.burst);
  glow(ctx, 600, 1180, 520, "rgba(100,255,220,0.35)");
  floorShadow(ctx, 600, 1500, 560);
  card(ctx, im.layout, 250, 1060, 330, 300, -0.16);
  card(ctx, im.finished, 620, 1250, 600, 400, 0.04);
  card(ctx, im.pet, 870, 920, 300, 210, 0.14);
  curvyArrow(ctx, [300, 1240], [390, 1360], [250, 1340]);
  sticker(ctx, 830, 1520, "0 CAMBIOS", { size: 56, bg: "#2fa86b", rot: -0.08 });
  thumbMascot(ctx, { x: 170, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1690, 105, "REAL", { rot: 0.12 });
  sparkle(ctx, 1000, 1120, 30);
  sparkle(ctx, 90, 880, 26);
  sparkle(ctx, 720, 860, 22);
  sticker(ctx, 540, 330, "CLAUDE FABLE 5.2", { size: 54, bg: "#649C88", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "LA IA YA", size: 124, rot: -0.03 },
      { s: "FABRICA COSAS", size: 118, color: "#7ff3f0", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    490,
  );
  thumbFinish(ctx);
};

export const FableThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load("finished.jpg"),
      load("pet.jpg"),
      load("layout.jpg"),
    ]).then(([, , finished, pet, layout]) => {
      drawFableThumb(ref.current!.getContext("2d")!, { finished, pet, layout });
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
