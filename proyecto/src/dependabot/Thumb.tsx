import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Me han llegado 14 pull requests… y no los ha escrito nadie" (Dependabot)
const INK = "#12081a";

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// chapa redonda con volumen y una imagen recortada en círculo
const badge = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, r: number, ring: string, inner = 1) => {
  ctx.save();
  glow(ctx, x, y, r * 1.7, ring);
  ctx.beginPath();
  ctx.arc(x, y + r * 0.08, r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.save();
  ctx.clip();
  const s = r * 2 * inner;
  ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

// tarjeta de pull request (icono verde + barra)
const prCard = (ctx: Ctx, x: number, y: number, rot: number, w = 380) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 8, -50 + 12, w, 100, 22);
  ctx.fill();
  ctx.fillStyle = "#0d1117";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -50, w, 100, 22);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#3FB950";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 6, -44, w - 12, 88, 18);
  ctx.stroke();
  // icono PR
  ctx.strokeStyle = "#3FB950";
  ctx.lineWidth = 7;
  const ix = -w / 2 + 50;
  ctx.beginPath();
  ctx.moveTo(ix - 12, -24);
  ctx.lineTo(ix - 12, 24);
  ctx.moveTo(ix + 14, 24);
  ctx.lineTo(ix + 14, -8);
  ctx.quadraticCurveTo(ix + 14, -22, ix, -22);
  ctx.stroke();
  [[ix - 12, -24], [ix - 12, 24], [ix + 14, 24]].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.arc(a, b, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#0d1117";
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = "#c9d1d9";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 100, -18, w - 150, 16, 8);
  ctx.fill();
  ctx.fillStyle = "#6e7681";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 100, 10, (w - 150) * 0.6, 12, 6);
  ctx.fill();
  ctx.restore();
};

export const drawDependabotThumb = (ctx: Ctx, bot: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 540, 1120, PAL.dusk.burst);
  // lluvia de PRs
  prCard(ctx, 270, 900, -0.18);
  prCard(ctx, 820, 870, 0.14);
  prCard(ctx, 200, 1300, 0.1);
  prCard(ctx, 860, 1310, -0.12);
  floorShadow(ctx, 540, 1400, 240);
  badge(ctx, bot, 540, 1110, 230, "rgba(47,129,247,0.8)");
  thumbMascot(ctx, { x: 830, y: 1760, s: 0.4, talk: 1, look: [-0.8, -0.6], armR: 0.2, armL: 1.25 });
  curvyArrow(ctx, [760, 1500], [640, 1300], [760, 1380]);
  starBurst(ctx, 210, 1620, 120, "x14", { rot: -0.12 });
  sparkle(ctx, 1000, 760, 30);
  sparkle(ctx, 90, 1000, 26);
  sparkle(ctx, 700, 960, 22);
  sticker(ctx, 540, 330, "GITHUB", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "UN ROBOT ME", size: 120, rot: -0.03 },
      { s: "ESCRIBE CÓDIGO", size: 128, color: "#7ff3f3", glow: "rgba(20,211,214,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const DependabotThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/dependabot/dependabot.png"))]).then(([, , b]) => {
      drawDependabotThumb(ref.current!.getContext("2d")!, b);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
