import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, curvyArrow } from "../kit/thumb";

const OUT = "#0b0d14";
// cartucho pixel grande (celda = c px), esquina superior izquierda en x,y
const cart = (ctx: Ctx, x: number, y: number, c: number, col: string, label: string, rot = 0) => {
  ctx.save(); ctx.translate(x + 8 * c, y + 9 * c); ctx.rotate(rot); ctx.translate(-8 * c, -9 * c);
  const R = (a: number, b: number, w: number, h: number, f: string) => { ctx.fillStyle = f; ctx.fillRect(a * c, b * c, w * c, h * c); };
  R(1.5, 1.5, 16, 18, "rgba(0,0,0,0.4)");
  R(-1, -1, 18, 20, OUT); R(0, 0, 16, 18, "#9aa0b8"); R(0, 0, 16, 1, "#c8cde0"); R(0, 17, 16, 1, "#6c7290");
  for (let i = 0; i < 4; i++) R(2 + i * 3, 1, 2, 3, "#6c7290");
  R(1, 5, 14, 11, OUT); R(2, 6, 12, 9, col); R(2, 6, 12, 1, "rgba(255,255,255,0.35)");
  R(4, 18, 8, 2, "#c9a227");
  ctx.font = `700 ${c * 4.4}px Silkscreen`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(label, 8 * c, 10.8 * c);
  ctx.restore();
};

const drawThumb = (ctx: Ctx, logo: HTMLImageElement | null) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 520, 1080, PAL.dusk.burst);
  floorShadow(ctx, 520, 1470, 400);
  // tarjeta de Claude Code
  ctx.save(); ctx.translate(250, 1210); ctx.rotate(-0.06);
  ctx.fillStyle = OUT; ctx.fillRect(-170, -150, 340, 300); ctx.fillStyle = "#1b1a17"; ctx.fillRect(-160, -140, 320, 280);
  if (logo) ctx.drawImage(logo, -80, -110, 160, 160);
  ctx.font = "700 34px Silkscreen"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText("CLAUDE CODE", 0, 100);
  ctx.restore();
  cart(ctx, 470, 760, 26, "#14D3D6", "MOD", 0.08);
  cart(ctx, 830, 1230, 11, "#ff6bcb", "2", 0.15);
  cart(ctx, 70, 800, 10, "#FFD23F", "3", -0.2);
  curvyArrow(ctx, [600, 1290], [380, 1200], [520, 1330]);
  thumbMascot(ctx, { x: 860, y: 1760, s: 0.42, talk: 1, look: [-0.6, -0.6], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1330, 30); sparkle(ctx, 980, 880, 24); sparkle(ctx, 430, 720, 20);
  sticker(ctx, 540, 320, "CLAUDE CODE", { size: 50, bg: "#D97757", rot: -0.04 });
  headline(ctx, [
    { s: "YA TIENE", size: 140, rot: -0.03 },
    { s: "MODS", size: 190, color: "#bdfcff", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 440);
  thumbFinish(ctx);
};

export const ModsThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    const im = new Image();
    const ld = new Promise<HTMLImageElement | null>((res) => { im.onload = () => res(im); im.onerror = () => res(null); im.src = staticFile("logos/ca/claude_c.svg"); });
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("700 40px Silkscreen"), ld]).then(([, , logo]) => {
      const ctx = ref.current!.getContext("2d")!;
      drawThumb(ctx, logo);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
