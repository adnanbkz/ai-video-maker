import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "¿Cloudflare ha matado a MCP?" (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// lápida "RIP MCP" con volumen
const tomb = (ctx: Ctx, mcp: HTMLImageElement, x: number, y: number, w: number, h: number) => {
  ctx.save();
  glow(ctx, x, y, w * 1.1, "rgba(200,180,255,0.4)");
  const p = new Path2D();
  p.moveTo(x - w / 2, y + h / 2);
  p.lineTo(x - w / 2, y - h / 2 + w / 2);
  p.arc(x, y - h / 2 + w / 2, w / 2, Math.PI, 0);
  p.lineTo(x + w / 2, y + h / 2);
  p.closePath();
  const g = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  g.addColorStop(0, "#f6f4ff");
  g.addColorStop(1, "#a9a5c8");
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke(p);
  // grieta
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - h / 2 + 10);
  ctx.lineTo(x - 10, y - h / 2 + 110);
  ctx.lineTo(x + 40, y - h / 2 + 190);
  ctx.lineTo(x + 5, y - h / 2 + 260);
  ctx.stroke();
  ctx.font = "900 120px Montserrat";
  ctx.textAlign = "center";
  ctx.fillStyle = "#5d5a78";
  ctx.fillText("RIP", x, y - h / 2 + 240);
  ctx.drawImage(mcp, x - 85, y - 40, 170, 170);
  ctx.restore();
};

export const drawCodeModeThumb = (ctx: Ctx, mcp: HTMLImageElement, cloud: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 560, 1100, PAL.dusk.burst);
  floorShadow(ctx, 560, 1480, 300);
  tomb(ctx, mcp, 560, 1180, 440, 560);
  ctx.save();
  ctx.translate(700, 880);
  ctx.rotate(0.12);
  ctx.shadowColor = "rgba(243,128,32,0.8)";
  ctx.shadowBlur = 60;
  ctx.drawImage(cloud, -230, -230, 460, 460);
  ctx.restore();
  thumbMascot(ctx, { x: 180, y: 1680, s: 0.42, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1560, 110, "CODE MODE", { rot: 0.14 });
  sparkle(ctx, 120, 880, 30);
  sparkle(ctx, 990, 1120, 26);
  sparkle(ctx, 330, 860, 22);
  sticker(ctx, 540, 330, "CLOUDFLARE", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿MCP HA", size: 170, rot: -0.03 },
      { s: "MUERTO?", size: 200, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const CodeModeThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/codemode/mcp.png")), loadImg(staticFile("refs/codemode/cloudflare_nube.png"))]).then(([, , mcp, cloud]) => {
      drawCodeModeThumb(ref.current!.getContext("2d")!, mcp, cloud);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
