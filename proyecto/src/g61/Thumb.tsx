import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/800.css";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura: tarjeta verde de OpenAI con "GPT 6.1" tachado y sello CANCELADA.
const INK = "#12081a";
const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const G61Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), load(staticFile("g61/openai_blanco.png"))]).then(([, , logo]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.alerta, 1520);
      burst(ctx, 600, 1180, PAL.alerta.burst);
      floorShadow(ctx, 640, 1580, 760);
      // tarjeta de OpenAI
      ctx.save();
      ctx.translate(620, 1200);
      ctx.rotate(0.05);
      const w = 640, hh = 560;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -hh / 2 + 20, w, hh, 50); ctx.fill();
      const g = ctx.createLinearGradient(0, -hh / 2, 0, hh / 2);
      g.addColorStop(0, "#19c79a"); g.addColorStop(1, "#0b7a5e");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-w / 2, -hh / 2, w, hh, 50); ctx.fill();
      ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke();
      ctx.drawImage(logo as HTMLImageElement, -110, -230, 220, 220);
      ctx.font = "900 128px Montserrat";
      ctx.textAlign = "center";
      ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText("GPT 6.1", 0, 150);
      ctx.fillStyle = "#fff"; ctx.fillText("GPT 6.1", 0, 150);
      // tachón rojo
      ctx.lineCap = "round";
      ctx.lineWidth = 26; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-270, 120); ctx.lineTo(270, 88); ctx.stroke();
      ctx.lineWidth = 15; ctx.strokeStyle = "#e23b4a";
      ctx.beginPath(); ctx.moveTo(-270, 120); ctx.lineTo(270, 88); ctx.stroke();
      ctx.restore();
      thumbMascot(ctx, { x: 180, y: 1830, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 990, 1000, 30);
      sparkle(ctx, 140, 1000, 26);
      sticker(ctx, 540, 330, "NUNCA SALIÓ", { size: 64, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "LA IA QUE", size: 140, rot: -0.03 },
          { s: "CANCELARON", size: 130, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
        ],
        500,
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
