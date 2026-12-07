import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, floorShadow, headline, sparkle, sticker, starBurst, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: portada de GTA 6 inclinada + caja verde gigante con el 99 de Metacritic.
const INK = "#12081a";
const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const GmThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load(staticFile("gm/gta6_cover.png"))]).then(([, , cover]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.dusk, 1520);
      burst(ctx, 700, 1150, PAL.dusk.burst);
      floorShadow(ctx, 600, 1600, 820);
      // portada de GTA 6
      const im = cover as HTMLImageElement;
      ctx.save();
      ctx.translate(400, 1160);
      ctx.rotate(-0.08);
      const cw = 460, ch = (im.height / im.width) * 460;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath(); ctx.roundRect(-cw / 2 + 18, -ch / 2 + 22, cw, ch, 30); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 30); ctx.clip();
      ctx.drawImage(im, -cw / 2, -ch / 2, cw, ch);
      ctx.restore();
      ctx.lineWidth = 14; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 30); ctx.stroke();
      ctx.restore();
      // caja de nota 99
      ctx.save();
      ctx.translate(760, 1240);
      ctx.rotate(0.07);
      const s = 380;
      ctx.shadowColor = "rgba(0,206,122,0.9)"; ctx.shadowBlur = 80;
      ctx.fillStyle = "#00CE7A";
      ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 60); ctx.fill();
      ctx.shadowBlur = 0;
      const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
      g.addColorStop(0, "#35f0a0"); g.addColorStop(1, "#00a862");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 60); ctx.fill();
      ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke();
      ctx.font = "900 240px Montserrat";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText("99", 0, 14);
      ctx.fillStyle = "#fff"; ctx.fillText("99", 0, 14);
      ctx.restore();
      starBurst(ctx, 930, 960, 110, "#1", { bg: "#ffd23f", rot: 0.15 });
      thumbMascot(ctx, { x: 170, y: 1840, s: 0.4, talk: 1, look: [0.8, -0.5], armR: 0.3, armL: 1.4 });
      sparkle(ctx, 990, 1500, 30);
      sparkle(ctx, 120, 980, 26);
      sticker(ctx, 540, 330, "METACRITIC", { size: 64, bg: "#00a862", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "GTA 6", size: 170, rot: -0.03 },
          { s: "HACE HISTORIA", size: 116, color: "#9ff5d0", glow: "rgba(0,206,122,1)", rot: -0.03 },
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
