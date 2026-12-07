import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura "GTA 6 en una Xbox One": portada de GTA VI en tarjeta inclinada, flecha hacia la Xbox One grande con una nube.
const INK = "#1a0a1e";
const load = (n: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`refs/gta6/${n}`);
  });
const PAL_VICE = { top: "#2a0f45", mid: "#c2367a", low: "#ff9a5b", burst: "255,170,210" };

const cloud = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(-60, 10, 50, 0, Math.PI * 2);
  ctx.arc(0, -20, 70, 0, Math.PI * 2);
  ctx.arc(70, 5, 55, 0, Math.PI * 2);
  ctx.rect(-60, 10, 130, 50);
  ctx.fillStyle = "#EAFBFF";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 30;
  ctx.fill();
  ctx.restore();
};

export const drawGta6Thumb = (ctx: Ctx, im: Record<string, HTMLImageElement>) => {
  thumbBg(ctx, PAL_VICE, 1500);
  burst(ctx, 600, 1250, PAL_VICE.burst);
  glow(ctx, 600, 1250, 560, "rgba(80,255,140,0.35)");
  floorShadow(ctx, 640, 1500, 480);
  // Xbox One grande
  ctx.drawImage(im.xbox, 290, 1080, 760, 760 * (840 / 1280));
  // portada de GTA VI inclinada
  ctx.save();
  ctx.translate(250, 930);
  ctx.rotate(-0.12);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = "#fff";
  ctx.fillRect(-170, -215, 340, 430);
  ctx.shadowColor = "transparent";
  ctx.drawImage(im.cover, -158, -203, 316, 406);
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.strokeRect(-170, -215, 340, 430);
  ctx.restore();
  cloud(ctx, 830, 860, 1.3);
  curvyArrow(ctx, [430, 980], [640, 1120], [580, 990]);
  sticker(ctx, 540, 300, "CONSOLA DE 2013", { size: 50, bg: "#D92B4A", rot: -0.04 });
  thumbMascot(ctx, { x: 150, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1720, 110, "NUBE", { rot: 0.12 });
  sparkle(ctx, 1000, 1080, 30);
  sparkle(ctx, 90, 1200, 26);
  headline(
    ctx,
    [
      { s: "GTA 6 EN", size: 140, rot: -0.03 },
      { s: "XBOX ONE", size: 160, color: "#5BFF7A", glow: "rgba(60,255,120,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const Gta6Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load("xbox_one.png"), load("gta6_cover.png")]).then(([, , xbox, cover]) => {
      drawGta6Thumb(ref.current!.getContext("2d")!, { xbox, cover });
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
