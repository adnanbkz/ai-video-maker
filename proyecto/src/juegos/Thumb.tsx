import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: las 4 capturas reales de los juegos en tarjetas inclinadas.
const INK = "#12081a";

const plate = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 14, -h / 2 + 16, w, h, 36);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#dfe4ef");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 36);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const r = Math.min((w - 70) / im.width, (h - 60) / im.height);
  ctx.drawImage(im, (-im.width * r) / 2, (-im.height * r) / 2, im.width * r, im.height * r);
  ctx.restore();
};

const photo = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 16, -h / 2 + 18, w, h, 36);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 36);
  ctx.save();
  ctx.clip();
  const r = Math.max(w / im.width, h / im.height);
  ctx.drawImage(im, (-im.width * r) / 2, (-im.height * r) / 2 + h * 0.08, im.width * r, im.height * r);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

const padlock = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  glow(ctx, x, y, s * 1.7, "rgba(255,60,60,0.85)");
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.lineWidth = 34;
  ctx.arc(x, y - s * 0.35, s * 0.48, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 18;
  ctx.strokeStyle = "#c9ced9";
  ctx.beginPath();
  ctx.arc(x, y - s * 0.35, s * 0.48, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  const g = ctx.createLinearGradient(x, y - s * 0.4, x, y + s * 0.7);
  g.addColorStop(0, "#ff5a5a");
  g.addColorStop(1, "#b3121f");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x - s * 0.75, y - s * 0.4, s * 1.5, s * 1.1, 34);
  ctx.fill();
  ctx.stroke();
  ctx.font = "900 92px Montserrat";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.fillText("EXE", x, y + s * 0.33);
  ctx.restore();
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const JuegosThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load(staticFile("juegos/froggy.png")),
      load(staticFile("juegos/elevator_run.png")),
      load(staticFile("juegos/bandit.png")),
      load(staticFile("juegos/sqlmurder.png")),
    ]).then(([, , a, b, c, d]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.ia, 1520);
      burst(ctx, 560, 1200, PAL.ia.burst);
      floorShadow(ctx, 560, 1600, 900);
      photo(ctx, c as HTMLImageElement, 330, 1020, 500, 350, -0.08);
      photo(ctx, d as HTMLImageElement, 800, 1060, 500, 350, 0.07);
      photo(ctx, b as HTMLImageElement, 760, 1420, 520, 360, -0.05);
      photo(ctx, a as HTMLImageElement, 330, 1400, 520, 360, 0.06);
      thumbMascot(ctx, { x: 900, y: 1860, s: 0.4, talk: 1, look: [-0.7, -0.6], armR: 1.3, armL: 0.2 });
      sparkle(ctx, 990, 900, 30);
      sparkle(ctx, 90, 1220, 26);
      sticker(ctx, 540, 330, "GRATIS", { size: 66, bg: "#1FA34A", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "4 JUEGOS", size: 160, rot: -0.03 },
          { s: "PARA PROGRAMAR", size: 104, color: "#35E5E4", glow: "rgba(20,211,214,1)", rot: -0.03 },
        ],
        540,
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
