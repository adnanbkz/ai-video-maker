import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida: tres sistemas (Outlook, vuelos, banco) cayendo como fichas de dominó bajo una señal de alerta.
const INK = "#12081a";

const domino = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number, pad = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 14, -h + 16, w, h, 36);
  ctx.fill();
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#d9deea");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h, w, h, 36);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const s = w - 50;
  ctx.drawImage(im, -s / 2 + pad, -h + 40 + pad, s - pad * 2, s - pad * 2);
  // franja roja de "caído"
  ctx.fillStyle = "#e23b4a";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 22, -h * 0.32, w - 44, 66, 16);
  ctx.fill();
  ctx.stroke();
  ctx.font = "900 44px Montserrat";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.fillText("CAÍDO", 0, -h * 0.32 + 48);
  ctx.restore();
};

const warning = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  glow(ctx, x, y, r * 1.6, "rgba(255,80,60,0.8)");
  ctx.lineJoin = "round";
  ctx.lineWidth = 18;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.95, y + r * 0.7);
  ctx.lineTo(x - r * 0.95, y + r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(x - 16, y - r * 0.45, 32, r * 0.7, 14);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y + r * 0.45, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const CaidasThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load(staticFile("caidas/logo_outlook.png")),
      load(staticFile("caidas/fav_faa.gov.png")),
      load(staticFile("caidas/fav_chase.com.png")),
    ]).then(([, , a, b, c]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.alerta, 1520);
      burst(ctx, 560, 1150, PAL.alerta.burst);
      floorShadow(ctx, 560, 1530, 820);
      domino(ctx, c as HTMLImageElement, 860, 1530, 250, 420, 0.08);
      domino(ctx, b as HTMLImageElement, 560, 1530, 250, 420, 0.42, 6);
      domino(ctx, a as HTMLImageElement, 270, 1540, 250, 420, 0.95);
      warning(ctx, 820, 960, 120);
      thumbMascot(ctx, { x: 170, y: 1820, s: 0.4, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 990, 1180, 30);
      sparkle(ctx, 120, 1000, 26);
      sticker(ctx, 540, 330, "EN 5 DÍAS", { size: 60, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "TODO SE", size: 140, rot: -0.03 },
          { s: "ESTÁ CAYENDO", size: 124, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
        ],
        500,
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
