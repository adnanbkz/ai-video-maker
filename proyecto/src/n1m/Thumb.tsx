import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, starBurst, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: 6 noticias en fichas; la 4ª (Claude Code · Code Mode) enorme y en rojo. Mascota señalando.
const INK = "#12081a";

const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

// logo SVG (negro) teñido de un color
const tint = (im: HTMLImageElement, size: number, color: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d")!;
  x.drawImage(im, 0, 0, size, size);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, size, size);
  return c;
};

const tile = (ctx: Ctx, x: number, y: number, s: number, rot: number, bg: string, logo: HTMLCanvasElement | null, num: string, txt?: string, numColor = "#fff") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-s / 2 + 14, -s / 2 + 16, s, s, s * 0.16);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.16);
  ctx.fill();
  ctx.lineWidth = Math.max(10, s * 0.035);
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (logo) ctx.drawImage(logo, -s * 0.3, -s * 0.3, s * 0.6, s * 0.6);
  if (txt) {
    ctx.font = `900 ${s * 0.2}px Montserrat`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#14D3D6";
    ctx.fillText(txt, 0, 0);
  }
  ctx.font = `900 ${s * 0.2}px Montserrat`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.lineWidth = s * 0.03;
  ctx.strokeStyle = INK;
  ctx.strokeText(num, -s / 2 + s * 0.07, -s / 2 + s * 0.05);
  ctx.fillStyle = numColor;
  ctx.fillText(num, -s / 2 + s * 0.07, -s / 2 + s * 0.05);
  ctx.restore();
};

export const N1mThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load(staticFile("n1m/openai.svg")),
      load(staticFile("n1m/googlegemini.svg")),
      load(staticFile("n1m/apple.svg")),
      load(staticFile("n1m/claude.svg")),
      load(staticFile("n1m/meta.svg")),
    ]).then(([, , oa, ge, ap, cl, me]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.dusk, 1520);
      burst(ctx, 600, 1180, PAL.dusk.burst);
      floorShadow(ctx, 600, 1560, 820);
      tile(ctx, 180, 900, 230, -0.14, "#ffffff", tint(oa as HTMLImageElement, 300, INK), "1", undefined, "#2FD07A");
      tile(ctx, 900, 880, 220, 0.12, "#1a73e8", tint(ge as HTMLImageElement, 300, "#fff"), "2");
      tile(ctx, 160, 1250, 200, 0.1, "#e9ecf2", tint(ap as HTMLImageElement, 300, INK), "3", undefined, "#1a73e8");
      tile(ctx, 930, 1230, 200, -0.1, "#0b1a22", null, "5", "M3");
      tile(ctx, 900, 1530, 180, 0.08, "#0866ff", tint(me as HTMLImageElement, 300, "#fff"), "6");
      tile(ctx, 560, 1130, 480, -0.05, "#D97757", tint(cl as HTMLImageElement, 400, "#fff"), "4", undefined, "#ffd23f");
      thumbMascot(ctx, { x: 230, y: 1850, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 1000, 1080, 30);
      sparkle(ctx, 90, 1080, 26);
      starBurst(ctx, 760, 1420, 120, "CODE MODE", { bg: "#e23b4a", rot: 0.12 });
      sticker(ctx, 540, 330, "LA 4ª ES UNA LOCURA", { size: 58, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "NOTICIAS DE IA", size: 104, rot: -0.03 },
          { s: "EN 1 MINUTO", size: 140, color: "#7ff3f0", glow: "rgba(20,211,214,1)", rot: -0.03 },
        ],
        520,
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
