import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida: puerta de bóveda cerrándose y un robot de IA saliendo despedido; logos reales de bancos.
const INK = "#12081a";

const vault = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.save();
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#2a3440";
  ctx.beginPath();
  ctx.arc(x, y, r * 1.1, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 10, x, y, r);
  g.addColorStop(0, "#f2f6fa");
  g.addColorStop(0.55, "#9aa7b4");
  g.addColorStop(1, "#56616d");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#6d7a87";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.75, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = "#46525e";
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.87, y + Math.sin(a) * r * 0.87, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const a = 0.3 + (k * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6);
    ctx.lineTo(x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6);
    ctx.stroke();
  }
  ctx.fillStyle = "#F2B33D";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

const robot = (ctx: Ctx, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  glow(ctx, 0, 0, 220, "rgba(140,120,255,0.7)");
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(0, -110);
  ctx.lineTo(0, -150);
  ctx.stroke();
  ctx.fillStyle = "#ff3b4e";
  ctx.beginPath();
  ctx.arc(0, -160, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -110, 0, 100);
  g.addColorStop(0, "#a89bff");
  g.addColorStop(1, "#6b55f0");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-140, -110, 280, 220, 60);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0f1524";
  ctx.beginPath();
  ctx.roundRect(-100, -66, 200, 126, 40);
  ctx.fill();
  // ojos tristes (X)
  ctx.strokeStyle = "#14D3D6";
  ctx.lineWidth = 12;
  for (const ex of [-45, 45]) {
    ctx.beginPath();
    ctx.moveTo(ex - 18, -22);
    ctx.lineTo(ex + 18, 12);
    ctx.moveTo(ex + 18, -22);
    ctx.lineTo(ex - 18, 12);
    ctx.stroke();
  }
  ctx.fillStyle = "#8b7cff";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-60, 118, 120, 66, 20);
  ctx.fill();
  ctx.stroke();
  ctx.font = "900 46px Montserrat";
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.fillText("IA", 0, 168);
  ctx.restore();
};

const logoCard = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-s / 2 + 10, -s / 2 + 14, s, s, s * 0.22);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.clip();
  ctx.fillStyle = "#fff";
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.drawImage(im, -s / 2, -s / 2, s, s);
  ctx.restore();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.stroke();
  ctx.restore();
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.src = src;
  });

export const drawBancosThumb = (ctx: Ctx, L: HTMLImageElement[]) => {
  thumbBg(ctx, PAL.alerta, 1500);
  burst(ctx, 560, 1180, PAL.alerta.burst);
  floorShadow(ctx, 470, 1500, 520);
  vault(ctx, 450, 1200, 290);
  robot(ctx, 850, 1000, 0.9, 0.45);
  curvyArrow(ctx, [600, 1090], [760, 900], [640, 920]);
  sticker(ctx, 670, 1690, "ACCESO DENEGADO", { size: 48, bg: "#e23b4a", rot: -0.05 });
  logoCard(ctx, L[0], 150, 920, 150, -0.15);
  logoCard(ctx, L[1], 930, 1300, 140, 0.12);
  logoCard(ctx, L[2], 960, 1500, 120, -0.1);
  thumbMascot(ctx, { x: 190, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
  sparkle(ctx, 990, 1100, 30);
  sparkle(ctx, 90, 1330, 26);
  sparkle(ctx, 720, 820, 22);
  sticker(ctx, 540, 330, "AGENTES DE IA", { size: 54, bg: "#1F6FEB", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "TU BANCO", size: 130, rot: -0.03 },
      { s: "ECHA A LA IA", size: 136, color: "#ffd1c4", glow: "rgba(255,80,80,1)", rot: -0.03 },
    ],
    480,
  );
  thumbFinish(ctx);
};

export const BancosThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      load(staticFile("bancos/fav_wellsfargo.com.png")),
      load(staticFile("bancos/fav_chase.com.png")),
      load(staticFile("bancos/fav_schwab.com.png")),
    ]).then(([, , a, b, c]) => {
      drawBancosThumb(ref.current!.getContext("2d")!, [a as HTMLImageElement, b as HTMLImageElement, c as HTMLImageElement]);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
