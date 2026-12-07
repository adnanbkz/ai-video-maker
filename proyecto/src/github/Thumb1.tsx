import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del Reel 1 de la serie GitHub Universe 2026 (portada de Adnan:
// "GITHUB YA TIENE AUTOMATIZACIONES QUE APRENDEN SOLAS")
const INK = "#12081a";

export const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// engranaje grande con volumen
export const bigGear = (ctx: Ctx, x: number, y: number, r: number, c1: string, c2: string, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const teeth = 10;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const rr = i % 2 ? r * 0.8 : r;
    ctx.lineTo(Math.cos(a - 0.13) * rr, Math.sin(a - 0.13) * rr);
    ctx.lineTo(Math.cos(a + 0.13) * rr, Math.sin(a + 0.13) * rr);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

// insignia redonda con el logo
export const logoBadge = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, r: number, bg = "#fff8ec") => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(img, x - r * 0.68, y - r * 0.68, r * 1.36, r * 1.36);
  ctx.restore();
};

export const mark = (ctx: Ctx, x: number, y: number, r: number, ok: boolean) => {
  ctx.save();
  glow(ctx, x, y, r * 2.2, ok ? "rgba(63,185,80,0.6)" : "rgba(255,60,80,0.6)");
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = ok ? "#3FB950" : "#ff3b4e";
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = r * 0.24;
  ctx.strokeStyle = "#fff8ec";
  ctx.beginPath();
  if (ok) {
    ctx.moveTo(x - r * 0.42, y);
    ctx.lineTo(x - r * 0.1, y + r * 0.32);
    ctx.lineTo(x + r * 0.45, y - r * 0.32);
  } else {
    ctx.moveTo(x - r * 0.4, y - r * 0.4);
    ctx.lineTo(x + r * 0.4, y + r * 0.4);
    ctx.moveTo(x + r * 0.4, y - r * 0.4);
    ctx.lineTo(x - r * 0.4, y + r * 0.4);
  }
  ctx.stroke();
  ctx.restore();
};

export const drawGH1Thumb = (ctx: Ctx, gh: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 600, 1130, PAL.dusk.burst);
  floorShadow(ctx, 640, 1470, 300);
  glow(ctx, 640, 1150, 420, "rgba(20,211,214,0.45)");
  bigGear(ctx, 820, 930, 120, "#ffd27a", "#e88a2a", 0.3);
  bigGear(ctx, 640, 1170, 260, "#7ff3f0", "#0bb5c0");
  logoBadge(ctx, gh, 640, 1170, 120);
  mark(ctx, 330, 920, 85, false);
  mark(ctx, 900, 1380, 95, true);
  curvyArrow(ctx, [380, 1020], [820, 1330], [380, 1380]);
  thumbMascot(ctx, { x: 180, y: 1660, s: 0.4, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 930, 1600, 100, "NUEVO", { rot: 0.14 });
  sparkle(ctx, 110, 1180, 30);
  sparkle(ctx, 1000, 1060, 26);
  sparkle(ctx, 560, 820, 22);
  sticker(ctx, 540, 320, "GITHUB YA TIENE", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "AUTOMATIZACIONES", size: 104, rot: -0.03 },
      { s: "QUE APRENDEN", size: 128, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      { s: "SOLAS", size: 150, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    390,
  );
  thumbFinish(ctx);
};

export const GH1Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/gh/github.svg"))]).then(([, , gh]) => {
      drawGH1Thumb(ref.current!.getContext("2d")!, gh);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
