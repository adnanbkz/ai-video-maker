import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Impeccable" (estilo de miniaturas, ver CLAUDE.md): antes → después real del README.
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const shotCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number, border = "#fff") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = border;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 34);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.clip();
  const sc = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, -img.width * sc / 2, -h / 2, img.width * sc, img.height * sc);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

export const drawImpeccableThumb = (ctx: Ctx, before: HTMLImageElement, after: HTMLImageElement, logo: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 640, 1150, PAL.dusk.burst);
  floorShadow(ctx, 600, 1460, 420);
  glow(ctx, 650, 1150, 460, "rgba(255,200,60,0.55)");
  // ANTES (pequeña, apagada) → DESPUÉS (grande)
  shotCard(ctx, before, 250, 930, 380, 300, -0.12);
  sticker(ctx, 250, 760, "ANTES", { size: 44, bg: "#6b6f80", rot: -0.12 });
  shotCard(ctx, after, 620, 1210, 700, 440, 0.05);
  sticker(ctx, 720, 985, "DESPUÉS", { size: 50, bg: "#ffb900", fg: INK, rot: 0.05 });
  curvyArrow(ctx, [190, 1110], [300, 1250], [150, 1230]);
  // logo
  ctx.save();
  ctx.translate(900, 820);
  ctx.rotate(0.14);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.roundRect(-110, -110, 220, 220, 50);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(logo, -75, -75, 150, 150);
  ctx.restore();
  thumbMascot(ctx, { x: 200, y: 1760, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1560, 120, "GRATIS", { rot: 0.12 });
  sparkle(ctx, 990, 1050, 30);
  sparkle(ctx, 90, 1250, 26);
  sparkle(ctx, 700, 880, 22);
  sticker(ctx, 540, 330, "SKILL PARA TU IA", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU WEB, SIN", size: 130, rot: -0.03 },
      { s: "PINTA DE IA", size: 170, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const ImpeccableThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/impeccable/readme-without.png")),
      loadImg(staticFile("refs/impeccable/readme-with.png")),
      loadImg(staticFile("refs/impeccable/logo_color.svg")),
    ]).then(([, , b, a, l]) => {
      drawImpeccableThumb(ref.current!.getContext("2d")!, b as HTMLImageElement, a as HTMLImageElement, l as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
