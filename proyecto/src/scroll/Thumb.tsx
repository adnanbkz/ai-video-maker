import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "scroll-driven CSS" (estilo obligatorio de CLAUDE.md, con toque neón)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// navegador con volumen y una demo real dentro
const browser = (ctx: Ctx, x: number, y: number, w: number, h: number, rot: number, img: HTMLImageElement, neon: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#1a0a3a";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 14, -h / 2 + 80, w - 28, h - 94, 22);
  ctx.clip();
  const iw = w * 1.35;
  const ih = (img.height / img.width) * iw;
  ctx.drawImage(img, -iw / 2, -h / 2 + 80 + (h - 94) / 2 - ih / 2, iw, ih);
  ctx.restore();
  ["#ff4d6d", "#ffb547", "#7cff6b"].forEach((c, k) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(-w / 2 + 50 + k * 40, -h / 2 + 42, 13, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.stroke();
  ctx.shadowColor = neon;
  ctx.shadowBlur = 40;
  ctx.lineWidth = 7;
  ctx.strokeStyle = neon;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 30);
  ctx.stroke();
  // barra de scroll
  ctx.shadowColor = "#ff3dcb";
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(w / 2 - 40, -h / 2 + 140, 18, 120, 9);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
};
const logo = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#fff8ec";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.26);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(img, -s * 0.36, -s * 0.36, s * 0.72, s * 0.72);
  ctx.restore();
};

export const drawScrollThumb = (ctx: Ctx, demo: HTMLImageElement, logos: HTMLImageElement[]) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1060, PAL.dusk.burst);
  floorShadow(ctx, 540, 1400, 420);
  glow(ctx, 540, 1060, 460, "rgba(255,61,203,0.45)");
  browser(ctx, 560, 1040, 860, 600, -0.05, demo, "#2EF2FF");
  curvyArrow(ctx, [930, 820], [960, 1260], [1060, 1040], "#ffd23f", 20);
  logos.forEach((l, k) => logo(ctx, l, 180 + k * 150, 1440 - (k === 1 ? 30 : 0), 140, (k - 1) * 0.12));
  thumbMascot(ctx, { x: 860, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.6], armR: 1.3, armL: 0.2 });
  starBurst(ctx, 850, 760, 110, "0 JS", { rot: 0.12 });
  sparkle(ctx, 980, 640, 30);
  sparkle(ctx, 90, 1250, 26);
  sparkle(ctx, 130, 760, 22);
  sticker(ctx, 540, 330, "SIN JAVASCRIPT", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "SOLO CSS", size: 170, rot: -0.03 },
      { s: "¡Y SE MUEVE!", size: 150, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const ScrollThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/scroll/cover-flow/070.jpg")),
      loadImg(staticFile("refs/scroll/logos/chrome.png")),
      loadImg(staticFile("refs/scroll/logos/safari.png")),
      loadImg(staticFile("refs/scroll/logos/firefox.png")),
    ]).then(([, , d, a, b, c]) => {
      drawScrollThumb(ref.current!.getContext("2d")!, d as HTMLImageElement, [a, b, c] as HTMLImageElement[]);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
