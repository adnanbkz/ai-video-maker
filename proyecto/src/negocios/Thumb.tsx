import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura "Negocios en ChatGPT": ficha real de la tienda y el móvil con su chat, inclinados, con la mascota.
const load = (f: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = staticFile(`refs/negocios/${f}`);
  });

const card = (ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, rot: number, glowC: string) => {
  const h = (w * img.height) / img.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = glowC;
  ctx.shadowBlur = 70;
  ctx.fillStyle = "#12081a";
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 40);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 30);
  ctx.clip();
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.restore();
};

export const NegociosThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load("ficha.png"), load("movil.png")]).then(([, , ficha, movil]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.ia, 1500);
      burst(ctx, 560, 1180, PAL.ia.burst);
      floorShadow(ctx, 600, 1560, 560);
      card(ctx, movil, 770, 1190, 380, 0.1, "rgba(80,170,255,0.9)");
      card(ctx, ficha, 400, 1150, 360, -0.09, "rgba(140,255,240,0.9)");
      curvyArrow(ctx, [520, 1500], [680, 1420], [600, 1560]);
      thumbMascot(ctx, { x: 170, y: 1800, s: 0.4, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      starBurst(ctx, 900, 1660, 110, "IA", { rot: 0.12 });
      sparkle(ctx, 990, 900, 30);
      sparkle(ctx, 90, 1000, 26);
      sticker(ctx, 540, 330, "¿ADIÓS A LOS ANUNCIOS?", { size: 52, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "LAS TIENDAS", size: 120, rot: -0.03 },
          { s: "DENTRO DE CHATGPT", size: 104, color: "#8ffcf2", glow: "rgba(20,211,214,1)", rot: -0.03 },
        ],
        480,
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
