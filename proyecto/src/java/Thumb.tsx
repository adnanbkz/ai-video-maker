import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/800.css";
import { Ctx } from "../kit/core";
import { PAL, burst, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida: la taza de Java enorme y una ventana de código con "public static void main" tachado en rojo.
const INK = "#12081a";
const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

const codeCard = (ctx: Ctx, x: number, y: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 16, -h / 2 + 18, w, h, 40);
  ctx.fill();
  ctx.fillStyle = "#171c2a";
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(-w / 2 + 50 + i * 40, -h / 2 + 46, 13, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.font = "800 54px 'JetBrains Mono'";
  ctx.textAlign = "left";
  const lx = -w / 2 + 50;
  ctx.fillStyle = "#FF7AB6";
  ctx.fillText("public static", lx, -h / 2 + 160);
  ctx.fillText("void ", lx, -h / 2 + 240);
  ctx.fillStyle = "#FFD479";
  ctx.fillText("main", lx + 165, -h / 2 + 240);
  ctx.fillStyle = "#7FD3FF";
  ctx.fillText("(String[] args)", lx, -h / 2 + 320);
  // tachón rojo
  ctx.strokeStyle = "#e23b4a";
  ctx.lineCap = "round";
  ctx.lineWidth = 26;
  ctx.shadowColor = "rgba(255,40,60,0.9)";
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.moveTo(lx - 20, -h / 2 + 130);
  ctx.lineTo(w / 2 - 40, -h / 2 + 310);
  ctx.stroke();
  ctx.restore();
};

export const JavaThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px 'JetBrains Mono'"), load(staticFile("java/java.svg"))]).then(([, , java]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, PAL.dusk, 1520);
      burst(ctx, 560, 1180, PAL.dusk.burst);
      floorShadow(ctx, 600, 1560, 760);
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 40;
      ctx.drawImage(java as HTMLImageElement, 600, 860, 400, 400);
      ctx.restore();
      codeCard(ctx, 520, 1330, 840, 400, -0.05);
      thumbMascot(ctx, { x: 175, y: 1830, s: 0.4, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(ctx, 990, 1180, 30);
      sparkle(ctx, 130, 980, 26);
      sticker(ctx, 540, 330, "JAVA 25", { size: 64, bg: "#e23b4a", rot: -0.04 });
      headline(
        ctx,
        [
          { s: "ADIÓS A", size: 140, rot: -0.03 },
          { s: "ESTA LÍNEA", size: 128, color: "#7ff3f0", glow: "rgba(20,211,214,1)", rot: -0.03 },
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
