import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "Firewall vs WAF": barrera de firewall abierta y un sobre con calavera que se cuela.
const INK = "#12081a";

const barrier = (ctx: Ctx, x: number, y: number) => {
  // caseta
  ctx.save();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  const g = ctx.createLinearGradient(x, y - 300, x + 220, y);
  g.addColorStop(0, "#d9dde6");
  g.addColorStop(1, "#8a90a0");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y - 330, 230, 330, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#6fd3ff";
  ctx.beginPath();
  ctx.roundRect(x + 40, y - 280, 150, 100, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3a3f4c";
  ctx.beginPath();
  ctx.roundRect(x - 20, y - 370, 270, 50, 10);
  ctx.fill();
  ctx.stroke();
  // semáforo verde
  ctx.fillStyle = "#1c1f26";
  ctx.beginPath();
  ctx.roundRect(x + 85, y - 500, 70, 130, 14);
  ctx.fill();
  ctx.stroke();
  glow(ctx, x + 120, y - 400, 90, "rgba(60,255,110,0.8)");
  ctx.fillStyle = "#3dff6e";
  ctx.beginPath();
  ctx.arc(x + 120, y - 400, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a1010";
  ctx.beginPath();
  ctx.arc(x + 120, y - 465, 22, 0, Math.PI * 2);
  ctx.fill();
  // brazo levantado a rayas
  ctx.translate(x + 10, y - 120);
  ctx.rotate(-1.15);
  ctx.fillStyle = "#ffd400";
  ctx.beginPath();
  ctx.rect(0, -24, 470, 48);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  for (let i = 0; i < 5; i++) ctx.fillRect(40 + i * 88, -20, 44, 40);
  ctx.restore();
};

const envelope = (ctx: Ctx, x: number, y: number, w: number, rot: number) => {
  const h = w * 0.66;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, w * 0.9, "rgba(255,50,50,0.7)");
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "#fff6d4");
  g.addColorStop(1, "#ffc98a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 8, -h / 2 + 8);
  ctx.lineTo(0, h * 0.1);
  ctx.lineTo(w / 2 - 8, -h / 2 + 8);
  ctx.stroke();
  // calavera
  ctx.translate(0, h * 0.22);
  ctx.fillStyle = "#ff3344";
  ctx.beginPath();
  ctx.arc(0, -10, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-22, -14, 15, 0, Math.PI * 2);
  ctx.arc(22, -14, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-20, 22, 10, 22);
  ctx.fillRect(-4, 22, 10, 22);
  ctx.fillRect(12, 22, 10, 22);
  ctx.restore();
};

export const drawFirewallThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 620, 1150, PAL.alerta.burst);
  floorShadow(ctx, 620, 1480, 520);
  barrier(ctx, 640, 1470);
  envelope(ctx, 470, 1080, 400, -0.14);
  curvyArrow(ctx, [180, 1250], [330, 1130], [170, 1120]);
  sticker(ctx, 880, 920, "443", { size: 64, bg: "#1084D0", rot: 0.1 });
  thumbMascot(ctx, { x: 180, y: 1790, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1600, 115, "WAF", { rot: 0.12 });
  sparkle(ctx, 990, 1100, 30);
  sparkle(ctx, 90, 1350, 26);
  sparkle(ctx, 740, 860, 22);
  sticker(ctx, 540, 330, "FIREWALL vs WAF", { size: 54, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU FIREWALL", size: 118, rot: -0.03 },
      { s: "LO DEJÓ PASAR", size: 128, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
    ],
    470,
  );
  thumbFinish(ctx);
};

export const FirewallThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawFirewallThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
