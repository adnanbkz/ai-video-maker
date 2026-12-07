import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura "Todo se pasa a Rust": logo de Rust grande con Ferris, y Discord/GitHub/Bun entrando con flechas.
const INK = "#1a0a06";
const load = (n: string) =>
  new Promise<HTMLImageElement>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = staticFile(`refs/rust/${n}`);
  });
const PAL_RUST = { top: "#2a0c05", mid: "#8a2a0a", low: "#ff8a2a", burst: "255,170,90" };

const tile = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(im, -s * 0.32, -s * 0.32, s * 0.64, s * 0.64);
  ctx.restore();
};

export const drawRustThumb = (ctx: Ctx, im: Record<string, HTMLImageElement>) => {
  thumbBg(ctx, PAL_RUST, 1500);
  burst(ctx, 560, 1170, PAL_RUST.burst);
  glow(ctx, 560, 1170, 560, "rgba(255,150,60,0.45)");
  floorShadow(ctx, 560, 1520, 520);
  // disco con el logo de Rust
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#FFF4E2";
  ctx.beginPath();
  ctx.arc(560, 1150, 300, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(im.rust, 560 - 230, 1150 - 230, 460, 460);
  ctx.restore();
  // Ferris delante
  ctx.drawImage(im.ferris, 470, 1290, 380, 380 * (307 / 460));
  tile(ctx, im.discord, 180, 900, 210, -0.18);
  tile(ctx, im.github, 930, 860, 190, 0.16);
  tile(ctx, im.bun, 920, 1360, 180, 0.12);
  curvyArrow(ctx, [250, 1030], [330, 1120], [230, 1110]);
  curvyArrow(ctx, [860, 980], [800, 1060], [890, 1060]);
  sticker(ctx, 540, 320, "1 MILLÓN DE LÍNEAS EN 11 DÍAS", { size: 46, bg: "#D92B1F", rot: -0.04 });
  thumbMascot(ctx, { x: 160, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 900, 1700, 110, "IA", { rot: 0.12 });
  sparkle(ctx, 1000, 1120, 30);
  sparkle(ctx, 90, 1250, 26);
  sparkle(ctx, 720, 800, 22);
  headline(
    ctx,
    [
      { s: "TODO SE PASA", size: 120, rot: -0.03 },
      { s: "A RUST", size: 170, color: "#ff8a3d", glow: "rgba(255,120,40,1)", rot: -0.03 },
    ],
    420,
  );
  thumbFinish(ctx);
};

export const RustThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load("rust.svg"),
      load("ferris.png"),
      load("discord.svg"),
      load("github.svg"),
      load("bun-logo.svg"),
    ]).then(([, , rust, ferris, discord, github, bun]) => {
      drawRustThumb(ref.current!.getContext("2d")!, { rust, ferris, discord, github, bun });
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
