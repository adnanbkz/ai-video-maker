import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, starBurst, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";

const load = (f: string) => new Promise<HTMLImageElement>((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = staticFile("primervirus/" + f); });

const card = (ctx: Ctx, img: HTMLImageElement, cx: number, cy: number, w: number, h: number, rot: number, tint?: string) => {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fff"; ctx.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32);
  ctx.shadowColor = "transparent";
  const s = Math.max(w / img.width, h / img.height);
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  ctx.drawImage(img, -img.width * s / 2, -img.height * s * 0.42, img.width * s, img.height * s);
  if (tint) { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = tint; ctx.fillRect(-w / 2, -h / 2, w, h); }
  ctx.restore();
};
// ventana de error estilo XP
const errWin = (ctx: Ctx, x: number, y: number, msg: string, rot: number) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#ECE9D8"; ctx.fillRect(-230, -70, 460, 150);
  ctx.shadowColor = "transparent";
  const g = ctx.createLinearGradient(0, -70, 0, -26); g.addColorStop(0, "#3D95FF"); g.addColorStop(1, "#0842A8");
  ctx.fillStyle = g; ctx.fillRect(-230, -70, 460, 44);
  ctx.fillStyle = "#fff"; ctx.font = "800 24px Montserrat"; ctx.textBaseline = "middle"; ctx.fillText("virus.exe - Error", -215, -48);
  ctx.fillStyle = "#D93A2B"; ctx.fillRect(184, -64, 34, 32);
  ctx.beginPath(); ctx.arc(-170, 26, 34, 0, Math.PI * 2); ctx.fillStyle = "#D93A2B"; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-184, 12); ctx.lineTo(-156, 40); ctx.moveTo(-156, 12); ctx.lineTo(-184, 40); ctx.stroke();
  ctx.fillStyle = "#111"; ctx.font = "800 32px Montserrat"; ctx.fillText(msg, -115, 26);
  ctx.restore();
};

const drawThumb = (ctx: Ctx, pc: HTMLImageElement) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 540, 1200, PAL.alerta.burst);
  floorShadow(ctx, 540, 1560, 440);
  card(ctx, pc, 540, 1200, 820, 600, -0.04, "rgba(255,120,120,1)");
  errWin(ctx, 320, 1000, "Disco ilegible", -0.07);
  errWin(ctx, 700, 1390, "Programa borrado", 0.05);
  starBurst(ctx, 870, 1640, 120, "1987", { rot: 0.15 });
  thumbMascot(ctx, { x: 190, y: 1720, s: 0.4, talk: 1, look: [0.6, -0.8], armR: 1.2, armL: 0.2 });
  sparkle(ctx, 1000, 900, 28); sparkle(ctx, 120, 1180, 24);
  sticker(ctx, 540, 300, "VIERNES 13", { size: 56, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "EL PRIMER", size: 120, rot: -0.03 },
    { s: "VIRUS", size: 170, color: "#ffd23f", glow: "rgba(255,120,60,1)", rot: -0.03 },
    { s: "PELIGROSO", size: 130, rot: -0.03 },
  ], 430);
  thumbFinish(ctx);
};

export const PrimerVirusThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), document.fonts.load("800 30px Montserrat"), load("ibmpc.jpg")]).then(([, , pc]) => {
      drawThumb(ref.current!.getContext("2d")!, pc);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
