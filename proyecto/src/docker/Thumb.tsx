import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow } from "../kit/thumb";

const load = (f: string) => new Promise<HTMLImageElement>((res) => { const i = new Image(); i.onload = () => res(i); i.src = staticFile(`docker/${f}`); });

const card = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, rot: number) => {
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#3a3f4d"; ctx.beginPath(); ctx.roundRect(-w / 2 - 10, -h / 2 - 50, w + 20, h + 60, 22); ctx.fill();
  ctx.shadowBlur = 0;
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-w / 2 + 22 + i * 30, -h / 2 - 25, 9, 0, 7); ctx.fill(); });
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
};

export const DockerThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), load("thumb_claude.png"), load("docker.svg")]).then(([, cl, dk]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.dusk, 1500);
      burst(ctx, 540, 1100, PAL.dusk.burst);
      floorShadow(ctx, 540, 1480, 380);
      card(ctx, cl, 500, 1060, 900, -0.04);
      ctx.save(); ctx.translate(700, 820); ctx.rotate(0.08); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30;
      ctx.fillStyle = "#1D63ED"; ctx.beginPath(); ctx.roundRect(-150, -110, 300, 220, 40); ctx.fill(); ctx.shadowBlur = 0;
      const off = document.createElement("canvas"); off.width = 220; off.height = 220; const o = off.getContext("2d")!;
      o.drawImage(dk, 0, 0, 220, 220); o.globalCompositeOperation = "source-in"; o.fillStyle = "#fff"; o.fillRect(0, 0, 220, 220);
      ctx.drawImage(off, -110, -110, 220, 220); ctx.restore();
      thumbMascot(ctx, { x: 860, y: 1770, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
      sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 700, 24); sparkle(ctx, 200, 820, 20);
      sticker(ctx, 540, 300, "NO SON PARA TI", { size: 56, bg: "#e23b4a", rot: -0.04 });
      headline(ctx, [
        { s: "DOCKER AHORA", size: 104, rot: -0.03 },
        { s: "HACE VMs", size: 150, color: "#ffd23f", glow: "rgba(255,190,60,1)", rot: -0.03 },
      ], 430);
      thumbFinish(ctx);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
