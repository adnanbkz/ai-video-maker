import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Cómo usar ElevenLabs": captura real de Texto a voz + logo + onda de voz.
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const card = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, rot: number) => {
  const h = (w * img.height) / img.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 30);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.clip();
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

export const drawElevenThumb = (ctx: Ctx, tts: HTMLImageElement, logo: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 600, 1180, PAL.dusk.burst);
  floorShadow(ctx, 600, 1500, 440);
  glow(ctx, 620, 1150, 480, "rgba(255,200,60,0.5)");
  card(ctx, tts, 600, 1060, 860, -0.06);
  // onda de voz grande con volumen
  ctx.save();
  ctx.translate(620, 1360);
  ctx.rotate(-0.04);
  const n = 17;
  for (let i = 0; i < n; i++) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(i * 0.9 + 0.4)) * (1 - Math.abs(i - n / 2) / n);
    const h = 40 + a * 300;
    const x = (i - (n - 1) / 2) * 44;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.roundRect(x - 17, -h / 2 - 6, 34, h + 12, 17);
    ctx.fill();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, "#7ff6f2");
    g.addColorStop(1, "#0bb6c4");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x - 11, -h / 2, 22, h, 11);
    ctx.fill();
  }
  ctx.restore();
  // logo en pastilla
  ctx.save();
  ctx.translate(560, 800);
  ctx.rotate(0.05);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.roundRect(-300, -70, 600, 140, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const lw = 480;
  ctx.drawImage(logo, -lw / 2, (-lw * logo.height) / logo.width / 2, lw, (lw * logo.height) / logo.width);
  ctx.restore();
  thumbMascot(ctx, { x: 190, y: 1770, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 880, 1600, 125, "GRATIS", { rot: 0.12 });
  sparkle(ctx, 990, 1010, 30);
  sparkle(ctx, 80, 1180, 26);
  sparkle(ctx, 760, 690, 22);
  sticker(ctx, 540, 330, "TUTORIAL EN 1 MIN", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU VOZ CON", size: 135, rot: -0.03 },
      { s: "IA GRATIS", size: 175, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const ElevenThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/elevenlabs/tts.png")),
      loadImg(staticFile("refs/elevenlabs/logo_dark.png")),
    ]).then(([, , a, l]) => {
      drawElevenThumb(ref.current!.getContext("2d")!, a as HTMLImageElement, l as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
