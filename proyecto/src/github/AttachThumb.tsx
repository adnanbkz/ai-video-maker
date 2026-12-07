// Miniatura colorida del reel GitHub CLI --attach (2026-11-03)
import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/800.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { loadImg, logoBadge } from "./Thumb1";

const INK = "#12081a";

const draw = (ctx: Ctx, gh: HTMLImageElement, shot: HTMLImageElement) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 600, 1150, PAL.dusk.burst);
  floorShadow(ctx, 600, 1560, 380);
  // terminal grande
  ctx.save();
  ctx.translate(540, 1300);
  ctx.rotate(-0.05);
  glow(ctx, 0, 0, 520, "rgba(20,211,214,0.55)");
  ctx.beginPath();
  ctx.roundRect(-420, -200, 840, 400, 40);
  ctx.fillStyle = "#0D1117";
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(-370 + i * 46, -150, 15, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
  ctx.font = "800 64px 'JetBrains Mono'";
  ctx.fillStyle = "#3FB950";
  ctx.fillText("$", -370, 30);
  ctx.fillStyle = "#e6edf3";
  ctx.fillText("gh", -310, 30);
  ctx.shadowColor = "#14D3D6";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#14D3D6";
  ctx.font = "800 104px 'JetBrains Mono'";
  ctx.fillText("--attach", -370, 150);
  ctx.restore();
  // captura real volando hacia la terminal
  ctx.save();
  ctx.translate(820, 960);
  ctx.rotate(0.12);
  glow(ctx, 0, 0, 300, "rgba(255,200,120,0.6)");
  ctx.beginPath();
  ctx.roundRect(-210, -112, 420, 224, 20);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.drawImage(shot, -210, -112, 420, 224);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  curvyArrow(ctx, [690, 1060], [470, 1110], [560, 1000]);
  logoBadge(ctx, gh, 180, 980, 110);
  thumbMascot(ctx, { x: 880, y: 1800, s: 0.47, talk: 1, look: [-0.8, -0.6], armR: 1.25, armL: 0.15 });
  starBurst(ctx, 170, 1600, 100, "NUEVO", { rot: -0.14 });
  sparkle(ctx, 120, 1150, 30);
  sparkle(ctx, 1000, 1080, 26);
  sparkle(ctx, 620, 720, 22);
  sticker(ctx, 540, 300, "GITHUB CLI", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "FOTOS Y VÍDEOS", size: 116, rot: -0.03 },
      { s: "DESDE LA", size: 130, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      { s: "TERMINAL", size: 150, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    390,
  );
  thumbFinish(ctx);
};

export const AttachThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      document.fonts.load("800 60px 'JetBrains Mono'"),
      loadImg(staticFile("refs/gh/github.svg")),
      loadImg(staticFile("refs/gh/attach/changelog-terminal.png")),
    ]).then(([, , , gh, shot]) => {
      draw(ref.current!.getContext("2d")!, gh, shot);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
