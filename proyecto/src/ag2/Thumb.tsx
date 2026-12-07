import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

const INK = "#12081a";
const COLS = ["#3DDC97", "#4DA3FF", "#FFB547", "#B57BFF"];

// doble hélice gorda con volumen y un peldaño rojo (la letra que cambia)
const helix = (ctx: Ctx, cx: number, top: number, h: number, tilt: number) => {
  ctx.save();
  ctx.translate(cx, top);
  ctx.rotate(tilt);
  const n = 13;
  const amp = 170;
  const step = h / n;
  const items: { z: number; draw: () => void }[] = [];
  for (let i = 0; i < n; i++) {
    const a = i * 0.62;
    const y = i * step;
    const x1 = Math.cos(a) * amp;
    const x2 = -x1;
    const z1 = Math.sin(a);
    const bad = i === 6;
    const col = bad ? "#FF3B5C" : COLS[i % 4];
    items.push({
      z: 0,
      draw: () => {
        ctx.lineCap = "round";
        ctx.strokeStyle = INK;
        ctx.lineWidth = bad ? 52 : 34;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = bad ? 36 : 20;
        if (bad) {
          ctx.shadowColor = "#FF3B5C";
          ctx.shadowBlur = 60;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
    });
    [
      [x1, z1],
      [x2, -z1],
    ].forEach(([x, z]) =>
      items.push({
        z: z as number,
        draw: () => {
          const r = 38 + (z as number) * 10;
          const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 4, x, y, r);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(1, "#8fa6cf");
          ctx.fillStyle = g;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        },
      }),
    );
  }
  items.sort((a, b) => a.z - b.z).forEach((it) => it.draw());
  ctx.restore();
};

export const AG2Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.ia, 1520);
      burst(ctx, 600, 1180, PAL.ia.burst);
      floorShadow(ctx, 640, 1580, 700);
      helix(ctx, 660, 860, 720, 0.12);
      thumbMascot(ctx, { x: 230, y: 1850, s: 0.44, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 960, 980, 30);
      sparkle(ctx, 140, 1000, 24);
      sticker(ctx, 690, 1600, "AlphaGenome 2", { size: 58, bg: "#e23b4a", rot: -0.05 });
      headline(
        ctx,
        [
          { s: "UNA LETRA", size: 130, rot: -0.03 },
          { s: "DE TU ADN", size: 160, color: "#7ff3ea", glow: "rgba(20,211,214,1)", rot: -0.03 },
        ],
        470,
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
