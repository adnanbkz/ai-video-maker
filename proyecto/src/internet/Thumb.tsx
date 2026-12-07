import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { LOGO } from "../internet_logos";

// Miniatura colorida del reel "¿Qué hay detrás de todo internet?" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

const phone = (ctx: Ctx, cx: number, cy: number) => {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12);
  ctx.beginPath();
  ctx.roundRect(-150, -270, 300, 540, 50);
  ctx.fillStyle = "#1b2238";
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-126, -240, 252, 480, 32);
  const g = ctx.createLinearGradient(0, -240, 0, 240);
  g.addColorStop(0, "#0d3b38");
  g.addColorStop(1, "#0a1d2c");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = "#075E54";
  ctx.fillRect(-126, -240, 252, 60);
  // burbuja verde
  ctx.beginPath();
  ctx.roundRect(-100, 40, 210, 90, [34, 34, 8, 34]);
  ctx.fillStyle = "#25D366";
  ctx.shadowColor = "#25D366";
  ctx.shadowBlur = 40;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#06301a";
  ctx.font = "900 34px Montserrat";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("¡HOLA!", 5, 86);
  ctx.restore();
};

const rack = (ctx: Ctx, cx: number, cy: number) => {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.06);
  ctx.beginPath();
  ctx.roundRect(-170, -300, 340, 600, 30);
  const g = ctx.createLinearGradient(-170, 0, 170, 0);
  g.addColorStop(0, "#2a3c8f");
  g.addColorStop(0.5, "#4f6fe0");
  g.addColorStop(1, "#22307a");
  ctx.fillStyle = g;
  ctx.shadowColor = "#5fe3ff";
  ctx.shadowBlur = 60;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const y = -250 + i * 76;
    ctx.beginPath();
    ctx.roundRect(-130, y, 260, 56, 10);
    ctx.fillStyle = "#121a44";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(-95 + k * 32, y + 28, 9, 0, Math.PI * 2);
      ctx.fillStyle = (i + k) % 3 === 0 ? "#ffd23f" : "#5fe3ff";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
};

const logoTile = (ctx: Ctx, id: keyof typeof LOGO, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.24);
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 20;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const k = (s * 0.62) / 24;
  ctx.translate(-12 * k, -12 * k);
  ctx.scale(k, k);
  ctx.fillStyle = LOGO[id].hex;
  ctx.fill(new Path2D(LOGO[id].d));
  ctx.restore();
};

export const drawInternetThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 700, 1110, PAL.dusk.burst);
  glow(ctx, 760, 1080, 520, "rgba(120,220,255,0.35)");
  floorShadow(ctx, 790, 1440, 260);
  floorShadow(ctx, 300, 1420, 190);
  rack(ctx, 790, 1110);
  phone(ctx, 300, 1130);
  curvyArrow(ctx, [380, 880], [640, 860], [500, 720]);
  logoTile(ctx, "redis", 980, 880, 110, 0.15);
  logoTile(ctx, "docker", 990, 1290, 110, -0.12);
  logoTile(ctx, "postgresql", 610, 1360, 100, 0.1);
  thumbMascot(ctx, { x: 190, y: 1690, s: 0.36, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 900, 1590, 110, "10 PASOS", { rot: 0.14 });
  sparkle(ctx, 110, 830, 30);
  sparkle(ctx, 1000, 1060, 24);
  sparkle(ctx, 560, 780, 22);
  sticker(ctx, 540, 330, "TU WHATSAPP POR DENTRO", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿QUÉ HAY DETRÁS", size: 112, rot: -0.03 },
      { s: "DE INTERNET?", size: 150, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const InternetThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawInternetThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
