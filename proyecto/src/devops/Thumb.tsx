import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "devops-exercises" (estilo de miniaturas, ver CLAUDE.md)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const card = (ctx: Ctx, x: number, y: number, s: number, rot: number, img: HTMLImageElement, pad = 0.16) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const m = s * (1 - pad * 2);
  const k = Math.min(m / img.width, m / img.height);
  ctx.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
  ctx.restore();
};

export const drawDevopsThumb = (ctx: Ctx, banner: HTMLImageElement, devops: HTMLImageElement, icons: HTMLImageElement[]) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  floorShadow(ctx, 540, 1430, 380);
  glow(ctx, 540, 1080, 440, "rgba(255,220,90,0.5)");
  // banner real del repo en tarjeta inclinada
  ctx.save();
  ctx.translate(540, 1110);
  ctx.rotate(-0.05);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.roundRect(-380, -100, 760, 200, 34);
  ctx.fill();
  ctx.shadowColor = "transparent";
  const k = 720 / banner.width;
  ctx.drawImage(banner, -360, (-banner.height * k) / 2, 720, banner.height * k);
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  // símbolo DevOps grande encima
  ctx.save();
  const dk = 420 / devops.width;
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 30;
  ctx.drawImage(devops, 540 - 210, 830 - (devops.height * dk) / 2, 420, devops.height * dk);
  ctx.restore();
  const pos: [number, number, number][] = [
    [150, 880, -0.16],
    [940, 900, 0.14],
    [140, 1400, 0.12],
    [950, 1390, -0.12],
  ];
  icons.forEach((img, i) => card(ctx, pos[i][0], pos[i][1], 170, pos[i][2], img, i === 1 ? 0.08 : 0.16));
  thumbMascot(ctx, { x: 540, y: 1730, s: 0.42, talk: 1, look: [0, -0.7], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 860, 1600, 115, "GRATIS", { rot: 0.12 });
  sparkle(ctx, 990, 690, 30);
  sparkle(ctx, 80, 1150, 26);
  sparkle(ctx, 660, 1290, 22);
  sticker(ctx, 540, 330, "+2.600 PREGUNTAS", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "APRUEBA", size: 160, rot: -0.03 },
      { s: "DEVOPS", size: 200, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    410,
  );
  thumbFinish(ctx);
};

export const DevopsThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/devops/devops_exercises.png")),
      loadImg(staticFile("refs/devops/devops.png")),
      ...["w/tux.png", "w/docker.png", "w/k8s.png", "w/python.png"].map((f) => loadImg(staticFile(`refs/devops/${f}`))),
    ]).then(([, , banner, devops, ...icons]) => {
      drawDevopsThumb(ref.current!.getContext("2d")!, banner as HTMLImageElement, devops as HTMLImageElement, icons as HTMLImageElement[]);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
