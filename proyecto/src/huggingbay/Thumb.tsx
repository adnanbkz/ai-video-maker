import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "The Hugging Bay": cartel pirata del Pirate Bay → cara de Hugging Face con parche.
const INK = "#12081a";
const load = (f: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`refs/huggingbay/${f}`);
  });

const card = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  const g = ctx.createRadialGradient(0, -h * 0.1, 20, 0, 0, w * 0.75);
  g.addColorStop(0, "#fbf1d6");
  g.addColorStop(0.6, "#f3e3bf");
  g.addColorStop(1, "#d6b880");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 22);
  ctx.fill();
  ctx.stroke();
  const iw = w * 0.82;
  const ih = (img.height / img.width) * iw;
  ctx.drawImage(img, -iw / 2, -h / 2 + (h - ih) / 2, iw, ih);
  ctx.restore();
};

export const drawHuggingBayThumb = (ctx: Ctx, tpb: HTMLImageElement, hf: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 600, 1150, PAL.dusk.burst);
  floorShadow(ctx, 600, 1490, 560);
  card(ctx, tpb, 330, 1100, 440, 500, -0.12);
  // cara de Hugging Face con pañuelo y parche
  const x = 720;
  const y = 1150;
  const s = 520;
  glow(ctx, x, y, 380, "rgba(255,210,80,0.75)");
  ctx.drawImage(hf, x - s / 2, y - s / 2, s, s);
  ctx.save();
  ctx.translate(x - s / 2, y - s / 2);
  ctx.scale(s / 520, s / 520);
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(70, 150);
  ctx.quadraticCurveTo(260, 90, 470, 230);
  ctx.stroke();
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.ellipse(330, 192, 62, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#E8323F";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(90, 140);
  ctx.quadraticCurveTo(260, -20, 440, 150);
  ctx.quadraticCurveTo(260, 100, 90, 140);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  [0, 1, 2, 3].forEach((i) => {
    ctx.beginPath();
    ctx.arc(170 + i * 60, 90 - Math.abs(i - 1.5) * 12, 10, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  curvyArrow(ctx, [300, 820], [560, 860], [400, 720]);
  thumbMascot(ctx, { x: 180, y: 1790, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1620, 120, "GRATIS", { rot: 0.12 });
  sparkle(ctx, 990, 1000, 30);
  sparkle(ctx, 90, 1350, 26);
  sparkle(ctx, 640, 820, 22);
  sticker(ctx, 540, 330, "THE HUGGING BAY", { size: 54, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "EL PIRATE BAY", size: 118, rot: -0.03 },
      { s: "DE LA IA", size: 150, color: "#7FF3F0", glow: "rgba(20,211,214,1)", rot: -0.03 },
    ],
    470,
  );
  thumbFinish(ctx);
};

export const HuggingBayThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load("tpb.png"), load("hf.png")]).then(([, , tpb, hf]) => {
      drawHuggingBayThumb(ref.current!.getContext("2d")!, tpb as HTMLImageElement, hf as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
