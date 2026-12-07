import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel de la RAM: módulo de RAM enorme y un billete fantasma (a trazos) que "lo paga".
const INK = "#12081a";

const ramStick = (ctx: Ctx, x: number, y: number, w: number, rot: number) => {
  const h = w * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, w * 0.8, "rgba(20,211,214,0.55)");
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "#2c3a4a");
  g.addColorStop(1, "#0f161f");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const cx = -w / 2 + 40 + i * ((w - 80) / 8);
    const cg = ctx.createLinearGradient(cx, -h / 2, cx, h / 4);
    cg.addColorStop(0, "#4a5566");
    cg.addColorStop(1, "#1d232c");
    ctx.fillStyle = cg;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cx + 6, -h / 2 + 26, (w - 80) / 8 - 14, h * 0.5, 6);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#e8b44a";
  ctx.fillRect(-w / 2 + 14, h / 2 - 46, w - 28, 34);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i < 60; i++) ctx.fillRect(-w / 2 + 20 + i * ((w - 40) / 60), h / 2 - 46, 3, 34);
  ctx.fillStyle = INK;
  ctx.fillRect(-20, h / 2 - 50, 20, 44);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(-w / 2 + 20, -h / 2 + 12, w - 40, 10);
  ctx.restore();
};

const ghostBill = (ctx: Ctx, x: number, y: number, w: number, rot: number) => {
  const h = w * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(180,255,200,0.18)";
  ctx.strokeStyle = "#e9fff0";
  ctx.lineWidth = 12;
  ctx.setLineDash([30, 20]);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 20);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, h * 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#e9fff0";
  ctx.font = "900 110px Montserrat";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", 0, 6);
  ctx.font = "900 54px Montserrat";
  ctx.fillText("$", -w / 2 + 50, -h / 2 + 50);
  ctx.fillText("$", w / 2 - 50, h / 2 - 50);
  ctx.restore();
};

export const drawRamThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 560, 1180, PAL.dusk.burst);
  floorShadow(ctx, 560, 1490, 560);
  ghostBill(ctx, 760, 960, 420, 0.16);
  ramStick(ctx, 520, 1260, 860, -0.12);
  curvyArrow(ctx, [820, 1100], [700, 1180], [900, 1190]);
  sticker(ctx, 230, 1060, "x4", { size: 110, bg: "#e23b4a", rot: -0.12 });
  thumbMascot(ctx, { x: 870, y: 1800, s: 0.42, talk: 1, look: [-0.7, -0.6], armR: 1.3, armL: 0.2 });
  starBurst(ctx, 210, 1600, 115, "NO EXISTE", { rot: -0.1 });
  sparkle(ctx, 990, 760, 30);
  sparkle(ctx, 90, 1350, 26);
  sparkle(ctx, 420, 900, 22);
  sticker(ctx, 540, 330, "PRECIO DE LA RAM", { size: 54, bg: "#1084D0", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "PAGADA CON", size: 118, rot: -0.03 },
      { s: "DINERO FANTASMA", size: 112, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
    ],
    480,
  );
  thumbFinish(ctx);
};

export const RamThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawRamThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
