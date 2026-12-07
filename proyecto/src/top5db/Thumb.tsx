import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura top 5 DB-Engines: los cinco logos reales en tarjetas inclinadas, uno es el intruso (sin destripar cuál).
const INK = "#12081a";
const load = (n: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`top5db/${n}`);
  });

const tile = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, s: number, rot: number, n: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const k = s * 0.66;
  ctx.drawImage(im, -k / 2, -k / 2 + 8, k, k);
  // número del puesto
  ctx.fillStyle = "#ffcc33";
  ctx.beginPath();
  ctx.arc(-s / 2 + 10, -s / 2 + 10, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "900 54px Montserrat";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(n), -s / 2 + 10, -s / 2 + 14);
  ctx.restore();
};

export const Top5DBThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    const files = ["oracle-original.svg", "mysql-original.svg", "microsoftsqlserver-original.svg", "postgresql-original.svg", "mongodb-original.svg"];
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), ...files.map(load)]).then(([, , ...ims]) => {
      const ctx = ref.current!.getContext("2d")! as Ctx;
      thumbBg(ctx, PAL.dusk, 1500);
      burst(ctx, 540, 1200, PAL.dusk.burst);
      glow(ctx, 540, 1200, 560, "rgba(100,255,220,0.25)");
      floorShadow(ctx, 560, 1560, 700);
      const pos: [number, number, number][] = [
        [220, 1010, -0.12],
        [540, 950, 0.04],
        [860, 1020, 0.12],
        [370, 1330, 0.08],
        [720, 1340, -0.07],
      ];
      ims.forEach((im, i) => tile(ctx, im as HTMLImageElement, pos[i][0], pos[i][1], 270, pos[i][2], i + 1));
      thumbMascot(ctx, { x: 150, y: 1820, s: 0.4, talk: 1, look: [0.7, -0.6], armR: 1.3, armL: 1.3 });
      starBurst(ctx, 900, 1660, 110, "1 DE 5", { rot: 0.12 });
      sparkle(ctx, 1000, 820, 30);
      sparkle(ctx, 80, 1200, 26);
      sticker(ctx, 540, 330, "TOP 5 BASES DE DATOS", { size: 50, bg: "#c8161d", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "SOLO UNA", size: 130, rot: -0.03 },
          { s: "ES DIFERENTE", size: 118, color: "#7ff3f0", glow: "rgba(40,230,220,1)", rot: -0.03 },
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
