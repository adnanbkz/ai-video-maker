import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura VisuAlgo + CS Vis Tool: capturas reales de las dos webs en tarjetas inclinadas.
const INK = "#12081a";
const load = (n: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`visualgo/${n}`);
  });

const card = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number, border = 14) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2 - border, -h / 2 - border, w + border * 2, h + border * 2, 30);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 20);
  ctx.clip();
  const s = Math.max(w / im.width, h / im.height);
  ctx.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s);
  ctx.restore();
  ctx.restore();
};

export const drawVisualgoThumb = (ctx: Ctx, im: Record<string, HTMLImageElement>) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 560, 1180, PAL.dusk.burst);
  glow(ctx, 560, 1180, 520, "rgba(100,255,220,0.3)");
  floorShadow(ctx, 600, 1520, 600);
  card(ctx, im.bst, 300, 1000, 470, 300, -0.12);
  card(ctx, im.sort, 640, 1260, 640, 400, 0.05);
  curvyArrow(ctx, [330, 1170], [420, 1330], [260, 1300]);
  sticker(ctx, 820, 1530, "GRATIS", { size: 64, bg: "#2fa86b", rot: -0.08 });
  thumbMascot(ctx, { x: 170, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1700, 100, "2 WEBS", { rot: 0.12 });
  sparkle(ctx, 1000, 1080, 30);
  sparkle(ctx, 90, 860, 26);
  sticker(ctx, 540, 330, "ESTRUCTURAS DE DATOS", { size: 50, bg: "#649C88", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "ALGORITMOS", size: 120, rot: -0.03 },
      { s: "ANIMADOS", size: 140, color: "#7ff3f0", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    490,
  );
  thumbFinish(ctx);
};

export const VisualgoThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load("thumb_sort.png"),
      load("thumb_bst.png"),
    ]).then(([, , sort, bst]) => {
      drawVisualgoThumb(ref.current!.getContext("2d")!, { sort, bst });
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
