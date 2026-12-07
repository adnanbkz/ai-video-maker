import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel OSI: pila de 7 capas isométricas, la foto del mono encima y flecha a Tokio.
const INK = "#12081a";
const COLS = ["#ff5d73", "#ff9f43", "#ffd23f", "#3ddc97", "#29c7e0", "#5b8cff", "#a46bff"];

const shade = (hex: string, k: number) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const r = c.map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
  return `rgb(${r.join(",")})`;
};

const slab = (ctx: Ctx, cx: number, cy: number, w: number, h: number, th: number, col: string, n: number) => {
  const top = [
    [cx, cy - h / 2],
    [cx + w / 2, cy],
    [cx, cy + h / 2],
    [cx - w / 2, cy],
  ];
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.fillStyle = shade(col, -0.35);
  ctx.beginPath();
  ctx.moveTo(top[3][0], top[3][1]);
  ctx.lineTo(top[2][0], top[2][1]);
  ctx.lineTo(top[2][0], top[2][1] + th);
  ctx.lineTo(top[3][0], top[3][1] + th);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = shade(col, -0.5);
  ctx.beginPath();
  ctx.moveTo(top[2][0], top[2][1]);
  ctx.lineTo(top[1][0], top[1][1]);
  ctx.lineTo(top[1][0], top[1][1] + th);
  ctx.lineTo(top[2][0], top[2][1] + th);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const g = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
  g.addColorStop(0, shade(col, 0.25));
  g.addColorStop(1, col);
  ctx.fillStyle = g;
  ctx.beginPath();
  top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "900 38px Montserrat";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 8;
  ctx.strokeText(String(n), cx - w / 4, cy + h / 4 + th / 2 + 2);
  ctx.fillText(String(n), cx - w / 4, cy + h / 4 + th / 2 + 2);
  ctx.restore();
};

const photoCard = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, s * 0.9, "rgba(120,220,255,0.6)");
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(-s / 2 - 18, -s / 2 - 18, s + 36, s + 36, 22);
  ctx.fill();
  ctx.stroke();
  ctx.drawImage(img, -s / 2, -s / 2, s, s);
  ctx.restore();
};

const pin = (ctx: Ctx, x: number, y: number) => {
  ctx.save();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#ff3b4f";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 90, y - 110, x - 70, y - 200, x, y - 200);
  ctx.bezierCurveTo(x + 70, y - 200, x + 90, y - 110, x, y);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(x, y - 130, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

export const drawOsiThumb = (ctx: Ctx, img: HTMLImageElement) => {
  thumbBg(ctx, PAL.ia, 1550);
  burst(ctx, 540, 1180, PAL.ia.burst);
  floorShadow(ctx, 545, 1650, 520);
  for (let i = 0; i < 7; i++) slab(ctx, 545, 1580 - i * 76, 560, 290, 44, COLS[i], i + 1);
  photoCard(ctx, img, 520, 950, 300, -0.07);
  pin(ctx, 940, 1110);
  sticker(ctx, 935, 1160, "TOKIO", { size: 46, bg: "#e23b4a", rot: 0.06 });
  curvyArrow(ctx, [710, 870], [905, 900], [840, 750]);
  thumbMascot(ctx, { x: 125, y: 1850, s: 0.33, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 945, 1450, 95, "1 s", { rot: 0.12 });
  sparkle(ctx, 990, 760, 30);
  sparkle(ctx, 90, 1120, 26);
  sparkle(ctx, 300, 760, 22);
  sticker(ctx, 540, 330, "MODELO OSI", { size: 56, bg: "#1084D0", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU FOTO VIAJA", size: 116, rot: -0.03 },
      { s: "POR 7 CAPAS", size: 136, color: "#7ff3ee", glow: "rgba(40,220,230,1)", rot: -0.03 },
    ],
    470,
  );
  thumbFinish(ctx);
};

export const OsiThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    const img = new Image();
    img.src = staticFile("osi/foto.png");
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), img.decode()]).then(() => {
      drawOsiThumb(ref.current!.getContext("2d")!, img);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
