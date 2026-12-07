import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "ChatGPT no recuerda nada" (ventana de contexto): el móvil 3D del vídeo con el
// chat que se ha olvidado del nombre, cerebro 3D y titular pegatina.
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const card = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.clip();
  const sc = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, -(img.width * sc) / 2, -(img.height * sc) / 2, img.width * sc, img.height * sc);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
};

export const drawVentanaThumb = (ctx: Ctx, phone: HTMLImageElement, brain: HTMLImageElement) => {
  thumbBg(ctx, PAL.ia, 1500);
  burst(ctx, 560, 1180, PAL.ia.burst);
  floorShadow(ctx, 600, 1600, 460);
  glow(ctx, 600, 1180, 480, "rgba(20,211,214,0.55)");
  card(ctx, phone, 620, 1190, 560, 820, 0.06);
  ctx.save();
  ctx.translate(240, 880);
  ctx.rotate(-0.15);
  const bw = 340;
  const bh = (brain.height / brain.width) * bw;
  ctx.drawImage(brain, -bw / 2, -bh / 2, bw, bh);
  ctx.restore();
  sticker(ctx, 250, 1050, "SIN MEMORIA", { size: 46, bg: "#e23b4a", rot: -0.1 });
  thumbMascot(ctx, { x: 200, y: 1790, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 910, 1590, 125, "×4", { rot: 0.12 });
  sparkle(ctx, 990, 1000, 30);
  sparkle(ctx, 90, 1300, 26);
  sparkle(ctx, 880, 760, 22);
  headline(
    ctx,
    [
      { s: "CHATGPT", size: 150, rot: -0.03 },
      { s: "NO TE RECUERDA", size: 118, color: "#8ff6f4", glow: "rgba(20,211,214,1)", rot: -0.03 },
    ],
    420,
  );
  thumbFinish(ctx);
};

export const VentanaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/ventana/thumb_phone.png")),
      loadImg(staticFile("refs/ventana/thumb_brain.png")),
    ]).then(([, , p, b]) => {
      drawVentanaThumb(ref.current!.getContext("2d")!, p as HTMLImageElement, b as HTMLImageElement);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
