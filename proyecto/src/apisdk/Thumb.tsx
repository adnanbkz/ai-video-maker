import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "API vs SDK" (estilo de miniaturas de CLAUDE.md, con toque neón)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

// placa con volumen: relleno degradado, contorno oscuro grueso y tubo de neón
const plate = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number, c1: string, c2: string, neon: string, rot: number, draw: (ctx: Ctx) => void) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 22;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, r);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.shadowColor = neon;
  ctx.shadowBlur = 40;
  ctx.lineWidth = 7;
  ctx.strokeStyle = neon;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, r - 12);
  ctx.stroke();
  ctx.shadowBlur = 0;
  draw(ctx);
  ctx.restore();
};
const label = (ctx: Ctx, s: string, y: number, size: number, glowC: string) => {
  ctx.font = `900 ${size}px Montserrat`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 18;
  ctx.strokeStyle = INK;
  ctx.strokeText(s, 0, y);
  ctx.shadowColor = glowC;
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#fff8ec";
  ctx.fillText(s, 0, y);
  ctx.shadowBlur = 0;
};

export const drawApiSdkThumb = (ctx: Ctx, openai: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1080, PAL.dusk.burst);
  floorShadow(ctx, 300, 1400, 260);
  floorShadow(ctx, 800, 1420, 280);
  glow(ctx, 290, 1080, 360, "rgba(46,242,255,0.45)");
  glow(ctx, 800, 1100, 380, "rgba(255,61,203,0.45)");
  // API: letrero/enchufe cian con el logo de OpenAI
  plate(ctx, 290, 1090, 380, 380, 60, "#1fd3e0", "#0b6f9a", "#bffcff", -0.1, (c) => {
    label(c, "API", -60, 150, "#2EF2FF");
    c.save();
    c.beginPath();
    c.arc(0, 100, 62, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    c.drawImage(openai, -46, 54, 92, 92);
    c.restore();
  });
  // SDK: caja de herramientas magenta
  plate(ctx, 800, 1140, 420, 300, 46, "#ff5ad6", "#8a1a8c", "#ffd1f4", 0.09, (c) => {
    label(c, "SDK", 30, 140, "#FF3DCB");
    // asa
    c.lineWidth = 34;
    c.strokeStyle = INK;
    c.beginPath();
    c.moveTo(-80, -150);
    c.lineTo(-80, -210);
    c.lineTo(80, -210);
    c.lineTo(80, -150);
    c.stroke();
    c.lineWidth = 18;
    c.strokeStyle = "#ffb547";
    c.stroke();
  });
  curvyArrow(ctx, [430, 860], [690, 920], [560, 760], "#ffd23f", 20);
  thumbMascot(ctx, { x: 540, y: 1740, s: 0.42, talk: 1, look: [0, -0.7], armR: 1.3, armL: 0.2 });
  starBurst(ctx, 560, 1220, 100, "VS", { rot: 0.1 });
  sparkle(ctx, 980, 700, 30);
  sparkle(ctx, 90, 1350, 26);
  sparkle(ctx, 150, 820, 22);
  sticker(ctx, 540, 330, "NO SON LO MISMO", { size: 52, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "API Y SDK", size: 170, rot: -0.03 },
      { s: "¿QUÉ SON?", size: 190, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    420,
  );
  thumbFinish(ctx);
};

export const ApiSdkThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile("refs/apisdk/openai_blanco.png"))]).then(([, , oa]) => {
      drawApiSdkThumb(ref.current!.getContext("2d")!, oa as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
