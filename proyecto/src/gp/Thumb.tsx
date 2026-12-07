import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, floorShadow, headline, sparkle, sticker, starBurst, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: portada de GTA 6 que se "abre" en capas del motor (rayos X) + logo RAGE.
const INK = "#12081a";
const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const GpThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load(staticFile("gp/gta6_cover.png")), load(staticFile("gp/rage_logo.png"))]).then(([, , cover, rage]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.ia, 1520);
      burst(ctx, 620, 1180, PAL.ia.burst);
      floorShadow(ctx, 600, 1620, 860);
      // capas del motor detrás de la portada (pila isométrica)
      const cols = ["#F7A21B", "#14D3D6", "#2BE38A", "#FFC23D", "#FF4FA3"];
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(690, 1480 - i * 95);
        ctx.transform(1, 0, -0.5, 0.42, 0, 0);
        ctx.fillStyle = cols[i];
        ctx.strokeStyle = INK; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.roundRect(-230, -230, 460, 460, 40); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // portada inclinada
      const im = cover as HTMLImageElement;
      ctx.save();
      ctx.translate(330, 1180);
      ctx.rotate(-0.09);
      const cw = 440, ch = (im.height / im.width) * 440;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath(); ctx.roundRect(-cw / 2 + 18, -ch / 2 + 22, cw, ch, 30); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 30); ctx.clip();
      ctx.drawImage(im, -cw / 2, -ch / 2, cw, ch);
      // mitad derecha en rayos X (malla turquesa)
      ctx.fillStyle = "rgba(10,40,60,0.72)";
      ctx.fillRect(0, -ch / 2, cw / 2, ch);
      ctx.strokeStyle = "rgba(20,211,214,0.9)"; ctx.lineWidth = 3;
      for (let x = 0; x <= cw / 2; x += 36) { ctx.beginPath(); ctx.moveTo(x, -ch / 2); ctx.lineTo(x, ch / 2); ctx.stroke(); }
      for (let y = -ch / 2; y <= ch / 2; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw / 2, y); ctx.stroke(); }
      ctx.fillStyle = "#fff"; ctx.fillRect(-4, -ch / 2, 8, ch);
      ctx.restore();
      ctx.lineWidth = 14; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 30); ctx.stroke();
      ctx.restore();
      // logo RAGE en tarjeta oscura
      const rg = rage as HTMLImageElement;
      ctx.save();
      ctx.translate(800, 1000);
      ctx.rotate(0.08);
      ctx.fillStyle = "#141824"; ctx.strokeStyle = INK; ctx.lineWidth = 14;
      ctx.shadowColor = "rgba(247,162,27,0.8)"; ctx.shadowBlur = 60;
      ctx.beginPath(); ctx.roundRect(-210, -110, 420, 220, 34); ctx.fill();
      ctx.shadowBlur = 0; ctx.stroke();
      const rw = 360, rh = (rg.height / rg.width) * rw;
      ctx.drawImage(rg, -rw / 2, -rh / 2, rw, rh);
      ctx.restore();
      starBurst(ctx, 900, 1330, 105, "C++", { bg: "#ffd23f", rot: 0.12 });
      thumbMascot(ctx, { x: 160, y: 1840, s: 0.4, talk: 1, look: [0.8, -0.5], armR: 0.3, armL: 1.4 });
      sparkle(ctx, 990, 1560, 30);
      sparkle(ctx, 110, 900, 26);
      sticker(ctx, 540, 330, "CÓMO FUNCIONA", { size: 62, bg: "#e5243b", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "GTA 6", size: 170, rot: -0.03 },
          { s: "POR DENTRO", size: 130, color: "#9ff5f5", glow: "rgba(20,211,214,1)", rot: -0.03 },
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
