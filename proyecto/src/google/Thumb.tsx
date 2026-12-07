import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Google ha creado una IA tan buena que le ha costado 500.000 millones"
const INK = "#12081a";

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// chapa blanca con volumen y el logo dentro
const badge = (ctx: Ctx, img: HTMLImageElement | null, x: number, y: number, r: number, ring: string, drawInside?: (ctx: Ctx) => void) => {
  ctx.save();
  glow(ctx, x, y, r * 1.6, ring);
  ctx.beginPath();
  ctx.arc(x, y + r * 0.08, r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#dcdbe8");
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (img) ctx.drawImage(img, x - r * 0.62, y - r * 0.62, r * 1.24, r * 1.24);
  if (drawInside) drawInside(ctx);
  ctx.restore();
};

// estrella de 4 puntas tipo Gemini
const star4 = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  const p = new Path2D();
  p.moveTo(x, y - r);
  p.bezierCurveTo(x + r * 0.06, y - r * 0.4, x + r * 0.4, y - r * 0.06, x + r, y);
  p.bezierCurveTo(x + r * 0.4, y + r * 0.06, x + r * 0.06, y + r * 0.4, x, y + r);
  p.bezierCurveTo(x - r * 0.06, y + r * 0.4, x - r * 0.4, y + r * 0.06, x - r, y);
  p.bezierCurveTo(x - r * 0.4, y - r * 0.06, x - r * 0.06, y - r * 0.4, x, y - r);
  const g = ctx.createLinearGradient(x - r, y + r, x + r, y - r);
  g.addColorStop(0, "#1C7DFF");
  g.addColorStop(0.55, "#7C6BFF");
  g.addColorStop(1, "#F05AB4");
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.restore();
};

// flecha de bolsa que se desploma
const crash = (ctx: Ctx) => {
  ctx.save();
  const pts: [number, number][] = [
    [90, 1180],
    [230, 1080],
    [340, 1130],
    [470, 980],
    [600, 1040],
    [700, 940],
    [790, 1300],
    [900, 1420],
  ];
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineWidth = 64;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 40;
  ctx.strokeStyle = "#ff3b4e";
  ctx.shadowColor = "rgba(255,60,80,0.9)";
  ctx.shadowBlur = 40;
  ctx.stroke();
  ctx.shadowBlur = 0;
  // punta
  ctx.translate(900, 1420);
  ctx.rotate(Math.atan2(120, 110));
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(-40, -70);
  ctx.lineTo(-40, 70);
  ctx.closePath();
  ctx.fillStyle = "#ff3b4e";
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

export const drawGoogleThumb = (ctx: Ctx, g: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  crash(ctx);
  floorShadow(ctx, 300, 1360, 230);
  floorShadow(ctx, 780, 1240, 200);
  badge(ctx, g, 300, 1130, 210, "rgba(66,133,244,0.6)");
  badge(ctx, null, 790, 1010, 170, "rgba(157,139,255,0.7)", (c) => star4(c, 790, 1010, 120));
  curvyArrow(ctx, [470, 1010], [640, 930], [540, 880]);
  thumbMascot(ctx, { x: 600, y: 1740, s: 0.4, talk: 1, look: [-0.8, -0.6], armR: 1.25, armL: 0.15 });
  starBurst(ctx, 200, 1620, 110, "-13 %", { rot: -0.12 });
  sparkle(ctx, 1000, 800, 30);
  sparkle(ctx, 110, 900, 26);
  sparkle(ctx, 640, 1240, 22);
  sticker(ctx, 540, 330, "GOOGLE", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "SU IA LE CUESTA", size: 112, rot: -0.03 },
      { s: "500.000 M$", size: 180, color: "#ffd9dc", glow: "rgba(255,60,80,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const GoogleThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/google/g.svg"))]).then(([, , g]) => {
      drawGoogleThumb(ref.current!.getContext("2d")!, g);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
