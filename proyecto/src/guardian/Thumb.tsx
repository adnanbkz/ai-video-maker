import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "una sola skill puede hackearte" (SkillSpector guardián, 2026-11-03)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const card = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  glow(ctx, x, y, s * 1.1, "rgba(255,200,140,0.45)");
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(img, -s * 0.34, -s * 0.34, s * 0.68, s * 0.68);
  ctx.restore();
};

// archivo SKILL.md rojo con calavera
const badFile = (ctx: Ctx, x: number, y: number, w: number, rot: number) => {
  const h = w * 1.25;
  ctx.save();
  glow(ctx, x, y, w * 1.3, "rgba(255,60,80,0.75)");
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "#ff4d5e";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 30);
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // calavera
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(0, -h * 0.08, w * 0.3, Math.PI, 0);
  ctx.lineTo(w * 0.3, h * 0.02);
  ctx.quadraticCurveTo(w * 0.3, h * 0.12, w * 0.18, h * 0.14);
  ctx.lineTo(w * 0.18, h * 0.22);
  ctx.lineTo(-w * 0.18, h * 0.22);
  ctx.lineTo(-w * 0.18, h * 0.14);
  ctx.quadraticCurveTo(-w * 0.3, h * 0.12, -w * 0.3, h * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ff4d5e";
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(sx * w * 0.12, -h * 0.04, w * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = `900 ${w * 0.13}px Montserrat`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.fillText("SKILL.md", 0, h * 0.4);
  ctx.restore();
};

export const drawGuardianThumb = (ctx: Ctx, claude: HTMLImageElement, nvidia: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 540, 1120, PAL.dusk.burst);
  floorShadow(ctx, 420, 1470, 300);
  card(ctx, claude, 320, 1080, 360, -0.1);
  badFile(ctx, 760, 1110, 320, 0.1);
  card(ctx, nvidia, 300, 1440, 200, 0.08);
  thumbMascot(ctx, { x: 830, y: 1780, s: 0.42, talk: 1, look: [-0.8, -0.6], armR: 1.25, armL: 0.15 });
  starBurst(ctx, 170, 845, 105, "1 de 4", { rot: -0.12 });
  sparkle(ctx, 1000, 820, 28);
  sparkle(ctx, 560, 1420, 22);
  sparkle(ctx, 100, 1250, 24);
  sticker(ctx, 540, 330, "CLAUDE CODE", { size: 50, bg: "#d97757", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "UNA SKILL", size: 160, rot: -0.03 },
      { s: "TE HACKEA", size: 160, color: "#ff5c6c", glow: "rgba(255,60,80,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const GuardianThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/guardian/claude.png")),
      loadImg(staticFile("refs/guardian/nvidia.png")),
    ]).then(([, , c, n]) => {
      drawGuardianThumb(ref.current!.getContext("2d")!, c, n);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
