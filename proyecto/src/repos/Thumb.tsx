import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, starBurst, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: un escudo turquesa grande y tres tarjetas de repos (avatares reales de OpenAI, Anthropic y NVIDIA) con su estrella.
const INK = "#12081a";

const card = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, rot: number, stars: string) => {
  const h = w * 1.18;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 14, -h / 2 + 16, w, h, 36);
  ctx.fill();
  ctx.fillStyle = "#161b22";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 36);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const s = w - 70;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-s / 2, -h / 2 + 35, s, s, 30);
  ctx.clip();
  ctx.drawImage(im, -s / 2, -h / 2 + 35, s, s);
  ctx.restore();
  ctx.font = "900 46px Montserrat";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd23f";
  ctx.fillText(`★ ${stars}`, 0, h / 2 - 34);
  ctx.restore();
};
const shield = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  glow(ctx, x, y, r * 1.8, "rgba(40,230,220,0.8)");
  ctx.lineJoin = "round";
  ctx.lineWidth = 20;
  ctx.strokeStyle = INK;
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, "#5ff5ee");
  g.addColorStop(1, "#0aa9b8");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.55, y - r * 0.75, x + r * 0.95, y - r * 0.78);
  ctx.quadraticCurveTo(x + r * 1.0, y + r * 0.5, x, y + r * 1.1);
  ctx.quadraticCurveTo(x - r * 1.0, y + r * 0.5, x - r * 0.95, y - r * 0.78);
  ctx.quadraticCurveTo(x - r * 0.55, y - r * 0.75, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // check
  ctx.lineWidth = 34;
  ctx.strokeStyle = "#fff";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.4, y + r * 0.05);
  ctx.lineTo(x - r * 0.08, y + r * 0.38);
  ctx.lineTo(x + r * 0.45, y - r * 0.28);
  ctx.stroke();
  ctx.restore();
};
const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const ReposThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load(staticFile("repos12/av/openai.png")),
      load(staticFile("repos12/av/anthropics.png")),
      load(staticFile("repos12/av/NVIDIA.png")),
    ]).then(([, , a, b, c]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.ia, 1520);
      burst(ctx, 600, 1180, PAL.ia.burst);
      floorShadow(ctx, 600, 1560, 860);
      shield(ctx, 600, 1110, 190);
      card(ctx, a as HTMLImageElement, 300, 1380, 270, -0.16, "13,9k");
      card(ctx, b as HTMLImageElement, 600, 1440, 270, 0.0, "7k");
      card(ctx, c as HTMLImageElement, 890, 1370, 270, 0.15, "26,5k");
      thumbMascot(ctx, { x: 150, y: 1830, s: 0.38, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 990, 1000, 30);
      sparkle(ctx, 140, 960, 26);
      sticker(ctx, 540, 330, "GRATIS EN GITHUB", { size: 56, bg: "#e23b4a", rot: -0.04 });
      starBurst(ctx, 910, 880, 110, "12", { bg: "#ffd23f", fg: INK });
      headline(
        ctx,
        [
          { s: "12 REPOS", size: 150, rot: -0.03 },
          { s: "BLINDAN TU IA", size: 118, color: "#7ff7ef", glow: "rgba(40,230,220,1)", rot: -0.03 },
        ],
        420,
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
