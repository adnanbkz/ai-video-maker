import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: pieza real con etiqueta de SpaceX mordida por tortugas (Conibio/Excélsior) + tortuga + Elon, mascota señalando.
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

const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const TortugasThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load(staticFile("tortugas/mordida.jpg")),
      load(staticFile("tortugas/tortuga2.jpg")),
      load(staticFile("tortugas/elon.jpg")),
    ]).then(([, , a, b, c]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.alerta, 1520);
      burst(ctx, 560, 1180, PAL.alerta.burst);
      floorShadow(ctx, 560, 1560, 820);
      photo(ctx, a as HTMLImageElement, 580, 1190, 740, 540, -0.05);
      photo(ctx, b as HTMLImageElement, 240, 960, 360, 280, -0.12);
      photo(ctx, c as HTMLImageElement, 860, 1430, 300, 330, 0.1);
      thumbMascot(ctx, { x: 190, y: 1840, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 990, 1100, 30);
      sparkle(ctx, 110, 1250, 26);
      sticker(ctx, 540, 330, "SPACEX", { size: 62, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "MORDIDO POR", size: 112, rot: -0.03 },
          { s: "TORTUGAS", size: 170, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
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
