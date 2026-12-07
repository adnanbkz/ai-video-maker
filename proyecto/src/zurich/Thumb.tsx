import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow, rr, text } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel de Zúrich (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

// chincheta gigante de mapa con la cruz suiza
const pin = (ctx: Ctx, x: number, y: number, h: number) => {
  const r = h * 0.36;
  const cy = y - h + r;
  glow(ctx, x, cy, h * 0.9, "rgba(255,90,90,0.5)");
  ctx.save();
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - r * 0.35, y - h * 0.3, x - r, cy + r * 0.55, x - r, cy);
  ctx.arc(x, cy, r, Math.PI, 0);
  ctx.bezierCurveTo(x + r, cy + r * 0.55, x + r * 0.35, y - h * 0.3, x, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(x - r, cy - r, x + r, y);
  g.addColorStop(0, "#ff6b6b");
  g.addColorStop(0.55, "#e2283c");
  g.addColorStop(1, "#9c1024");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // brillo
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(x, cy, r * 0.82, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  // cruz suiza
  const c = r * 0.62;
  ctx.fillStyle = "#fff";
  rr(ctx, x - c * 0.2, cy - c * 0.62, c * 0.4, c * 1.24, 6);
  ctx.fill();
  rr(ctx, x - c * 0.62, cy - c * 0.2, c * 1.24, c * 0.4, 6);
  ctx.fill();
  ctx.restore();
};

const tile = (ctx: Ctx, x: number, y: number, label: string, bg: string, fg: string, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.font = "900 46px Montserrat";
  const w = ctx.measureText(label).width + 60;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  rr(ctx, -w / 2 + 8, -38 + 10, w, 82, 22);
  ctx.fill();
  ctx.fillStyle = bg;
  rr(ctx, -w / 2, -38, w, 82, 22);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.stroke();
  text(ctx, label, 0, 3, { size: 46, weight: 900, color: fg });
  ctx.restore();
};

export const drawZurichThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 620, 1080, PAL.dusk.burst);
  floorShadow(ctx, 640, 1440, 200);
  const tiles: [string, string, string, number, number, number][] = [
    ["OpenAI", "#10151c", "#ffffff", 250, 900, -0.12],
    ["Google", "#ffffff", "#4285F4", 900, 930, 0.1],
    ["Anthropic", "#d97757", "#1a1410", 260, 1130, 0.08],
    ["Apple", "#eeeef2", "#111111", 905, 1150, -0.08],
    ["Meta", "#0866FF", "#ffffff", 860, 1340, 0.06],
    ["Microsoft", "#ffffff", "#5e5e5e", 320, 1285, -0.05],
  ];
  pin(ctx, 640, 1440, 560);
  tiles.forEach(([l, bg, fg, x, y, r]) => tile(ctx, x, y, l, bg, fg, r));
  curvyArrow(ctx, [370, 960], [520, 1030], [430, 920], "#ffd23f", 16);
  curvyArrow(ctx, [790, 980], [740, 1040], [790, 1010], "#ffd23f", 16);
  thumbMascot(ctx, { x: 175, y: 1620, s: 0.36, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 905, 1560, 115, "SUIZA #1", { rot: 0.14 });
  sparkle(ctx, 110, 820, 30);
  sparkle(ctx, 990, 780, 26);
  sparkle(ctx, 640, 760, 22);
  sticker(ctx, 540, 330, "¿POR QUÉ?", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TODA LA IA", size: 140, rot: -0.03 },
      { s: "A ZÚRICH", size: 186, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    385,
  );
  thumbFinish(ctx);
};

export const ZurichThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      drawZurichThumb(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
