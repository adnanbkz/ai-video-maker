import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/800.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";

const load = (f: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(im);
    im.src = staticFile(`refs/linux/${f}`);
  });

const rrect = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};

const drawThumb = (ctx: Ctx, I: Record<string, HTMLImageElement>) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 560, 1130, PAL.alerta.burst);
  floorShadow(ctx, 480, 1500, 280);
  // terminal "root" detrás
  ctx.save(); ctx.translate(860, 1010); ctx.rotate(0.08);
  rrect(ctx, -170, -110, 340, 220, 26); ctx.fillStyle = "#0b0e18"; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = "#12081a"; ctx.stroke();
  ctx.font = "800 70px 'JetBrains Mono'"; ctx.fillStyle = "#ff3b4e"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("# root", 0, 10);
  ctx.restore();
  // tarjeta OpenAI
  ctx.save(); ctx.translate(200, 1000); ctx.rotate(-0.1);
  rrect(ctx, -120, -120, 240, 240, 40); ctx.fillStyle = "#000"; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = "#fff"; ctx.stroke();
  const o = I.openai; if (o.naturalWidth) ctx.drawImage(o, -85, -85, 170, 170 * (o.naturalHeight / o.naturalWidth));
  ctx.restore();
  // Tux grande protagonista
  const tx = I.tux;
  ctx.save(); ctx.shadowColor = "rgba(255,40,60,0.9)"; ctx.shadowBlur = 60;
  if (tx.naturalWidth) { const w = 520, h = w * (tx.naturalHeight / tx.naturalWidth); ctx.drawImage(tx, 480 - w / 2, 1480 - h, w, h); }
  ctx.restore();
  thumbMascot(ctx, { x: 870, y: 1730, s: 0.42, talk: 1, look: [-0.6, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 110, 1350, 30); sparkle(ctx, 980, 760, 24); sparkle(ctx, 420, 900, 20);
  sticker(ctx, 540, 330, "IA DE OPENAI", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "948 FORMAS", size: 130, rot: -0.03 },
    { s: "DE HACKEAR LINUX", size: 100, color: "#ffd9d9", glow: "rgba(255,70,70,1)", rot: -0.03 },
  ], 470);
  starBurst(ctx, 180, 1360, 100, "ROOT", { rot: -0.14 });
  thumbFinish(ctx);
};

export const LinuxThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("800 40px 'JetBrains Mono'"), load("tux.png"), load("openai_blanco.png")]).then(([, , tux, openai]) => {
      const ctx = ref.current!.getContext("2d")!;
      drawThumb(ctx, { tux, openai });
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
