import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "MCP vs API" (estilo de miniaturas, ver CLAUDE.md)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const card = (ctx: Ctx, x: number, y: number, s: number, rot: number, fill: string, draw: () => void) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  draw();
  ctx.restore();
};

export const drawMcpThumb = (ctx: Ctx, mcp: HTMLImageElement, logos: HTMLImageElement[]) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  floorShadow(ctx, 300, 1380, 260);
  floorShadow(ctx, 790, 1380, 260);
  glow(ctx, 300, 1120, 320, "rgba(40,230,220,0.55)");
  glow(ctx, 790, 1120, 320, "rgba(255,190,70,0.5)");
  // MCP (izquierda) y API (derecha)
  card(ctx, 300, 1120, 330, -0.1, "#fffaf0", () => ctx.drawImage(mcp, -115, -115, 230, 230));
  card(ctx, 790, 1120, 330, 0.1, "#ffc24b", () => {
    ctx.fillStyle = INK;
    ctx.fillRect(-50, -120, 22, 54);
    ctx.fillRect(28, -120, 22, 54);
    ctx.beginPath();
    ctx.moveTo(-80, -70);
    ctx.lineTo(80, -70);
    ctx.lineTo(80, -50);
    ctx.quadraticCurveTo(0, 30, -80, -50);
    ctx.closePath();
    ctx.fill();
    ctx.font = "900 120px Montserrat";
    ctx.textAlign = "center";
    ctx.fillText("API", 0, 110);
  });
  curvyArrow(ctx, [430, 900], [660, 900], [545, 780]);
  // logos de servicios alrededor
  const pos: [number, number, number][] = [
    [120, 860, -0.2],
    [960, 860, 0.18],
    [110, 1420, 0.12],
    [970, 1420, -0.15],
  ];
  logos.forEach((img, i) => card(ctx, pos[i][0], pos[i][1], 150, pos[i][2], "#fffaf0", () => ctx.drawImage(img, -52, -52, 104, 104)));
  thumbMascot(ctx, { x: 540, y: 1720, s: 0.42, talk: 1, look: [0, -0.7], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 880, 1620, 100, "¿CUÁL?", { rot: 0.12 });
  sparkle(ctx, 980, 700, 30);
  sparkle(ctx, 80, 1180, 26);
  sparkle(ctx, 560, 1280, 22);
  sticker(ctx, 540, 330, "LO QUE NADIE TE EXPLICA", { size: 44, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "¿MCP O", size: 170, rot: -0.03 },
      { s: "API?", size: 230, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const McpThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/mcp/mcp.svg")),
      ...["slack", "gmail", "notion", "jira"].map((f) => loadImg(staticFile(`refs/mcp/${f}.svg`))),
    ]).then(([, , mcp, ...logos]) => {
      drawMcpThumb(ref.current!.getContext("2d")!, mcp as HTMLImageElement, logos as HTMLImageElement[]);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
