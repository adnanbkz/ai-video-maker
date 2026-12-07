import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { burst, curvyArrow, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura "¿Por qué todo se pasa a Rust?" (secuela de la miniatura de Rust: mismo mundo naranja)
const INK = "#1a0a06";
const load = (n: string) => new Promise<HTMLImageElement>((res) => { const i = new Image(); i.onload = () => res(i); i.src = staticFile(`rpq/${n}`); });
const PAL = { top: "#2a0c05", mid: "#8a2a0a", low: "#ff8a2a", burst: "255,170,90" };
const tile = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, s: number, rot: number, cross = false) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22); ctx.fill();
  ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.drawImage(im, -s * 0.32, -s * 0.32, s * 0.64, s * 0.64);
  if (cross) {
    ctx.lineCap = "round";
    for (const [c, w] of [[INK, 46], ["#E5322B", 28]] as [string, number][]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
      ctx.moveTo(-s * 0.42, -s * 0.42); ctx.lineTo(s * 0.42, s * 0.42); ctx.moveTo(s * 0.42, -s * 0.42); ctx.lineTo(-s * 0.42, s * 0.42); ctx.stroke();
    }
  }
  ctx.restore();
};
export const RpqThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load("rust.svg"), load("ferris.png"), load("cplusplus.svg"), load("msft.png")]).then(([, , rust, ferris, cpp, msft]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL, 1500);
      burst(ctx, 560, 1170, PAL.burst);
      glow(ctx, 560, 1170, 560, "rgba(255,150,60,0.45)");
      floorShadow(ctx, 560, 1520, 520);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
      ctx.fillStyle = "#FFF4E2"; ctx.beginPath(); ctx.arc(600, 1150, 290, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = "transparent"; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke();
      ctx.drawImage(rust, 600 - 220, 1150 - 220, 440, 440); ctx.restore();
      ctx.drawImage(ferris, 520, 1290, 380, 380 * (ferris.naturalHeight / ferris.naturalWidth));
      tile(ctx, cpp, 190, 900, 220, -0.16, true);
      tile(ctx, msft, 940, 840, 170, 0.14);
      curvyArrow(ctx, [250, 1040], [330, 1140], [220, 1130]);
      sticker(ctx, 540, 330, "7 DE CADA 10 FALLOS GRAVES", { size: 48, bg: "#D92B1F", rot: -0.04 });
      thumbMascot(ctx, { x: 160, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 1000, 1120, 30); sparkle(ctx, 90, 1300, 26); sparkle(ctx, 760, 800, 22);
      headline(ctx, [
        { s: "¿POR QUÉ TODO", size: 112, rot: -0.03 },
        { s: "A RUST?", size: 170, color: "#ff8a3d", glow: "rgba(255,120,40,1)", rot: -0.03 },
      ], 420);
      thumbFinish(ctx);
      continueRender(h);
    });
  }, [h]);
  return (<AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>);
};
