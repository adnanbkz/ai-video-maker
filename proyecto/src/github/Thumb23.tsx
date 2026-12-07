import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { loadImg, logoBadge } from "./Thumb1";

// Miniaturas coloridas de los Reels 2 y 3 de la serie GitHub Universe 2026 (portadas de Adnan)
const INK = "#12081a";

// orbe de agente con chispa
const agentOrb = (ctx: Ctx, x: number, y: number, r: number, color: string) => {
  ctx.save();
  glow(ctx, x, y, r * 2.4, color + "aa");
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "#f0ffff");
  g.addColorStop(0.45, color);
  g.addColorStop(1, "#0a5560");
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  const k = r * 0.5;
  ctx.moveTo(x, y - k);
  ctx.lineTo(x + k * 0.22, y - k * 0.22);
  ctx.lineTo(x + k, y);
  ctx.lineTo(x + k * 0.22, y + k * 0.22);
  ctx.lineTo(x, y + k);
  ctx.lineTo(x - k * 0.22, y + k * 0.22);
  ctx.lineTo(x - k, y);
  ctx.lineTo(x - k * 0.22, y - k * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

const folder = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = "round";
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#e8a83a";
  ctx.beginPath();
  ctx.moveTo(-200, -130);
  ctx.lineTo(-70, -130);
  ctx.lineTo(-40, -95);
  ctx.lineTo(200, -95);
  ctx.lineTo(200, 140);
  ctx.lineTo(-200, 140);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -60, 0, 140);
  g.addColorStop(0, "#ffe08a");
  g.addColorStop(1, "#f2b84a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-200, -60, 400, 200, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

const brain = (ctx: Ctx, x: number, y: number, s: number, color: string) => {
  ctx.save();
  glow(ctx, x, y, 160 * s, color + "99");
  ctx.translate(x, y);
  ctx.scale(s, s);
  const b = new Path2D("M0 -60 C-32 -76 -68 -60 -66 -26 C-89 -13 -82 30 -59 36 C-59 66 -23 76 0 59 C23 76 59 66 59 36 C82 30 89 -13 66 -26 C68 -60 32 -76 0 -60 Z");
  ctx.fillStyle = color;
  ctx.fill(b);
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  ctx.stroke(b);
  ctx.lineWidth = 7;
  ctx.stroke(new Path2D("M0 -58 L0 58"));
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M-44 -28 Q-28 -40 -16 -24 Q-4 -8 -24 4 M-48 16 Q-32 8 -20 24 M24 -32 Q40 -44 52 -24 M20 8 Q36 -4 52 16"));
  ctx.restore();
};

export const drawGH2Thumb = (ctx: Ctx, cop: HTMLImageElement) => {
  thumbBg(ctx, PAL.ia, 1480);
  burst(ctx, 600, 1150, PAL.ia.burst);
  floorShadow(ctx, 620, 1470, 300);
  folder(ctx, 620, 1230, 1.15);
  logoBadge(ctx, cop, 620, 1270, 95, "#0D1117");
  const orbs: [number, number, string][] = [
    [330, 930, "#14D3D6"],
    [620, 900, "#A371F7"],
    [910, 930, "#3FB950"],
  ];
  orbs.forEach(([x, y, c]) => {
    ctx.save();
    ctx.setLineDash([22, 18]);
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(220,255,255,0.8)";
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.lineTo(620, 1130);
    ctx.stroke();
    ctx.restore();
    agentOrb(ctx, x, y, 80, c);
  });
  thumbMascot(ctx, { x: 180, y: 1660, s: 0.4, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 930, 1600, 100, "AGENTES", { rot: 0.14 });
  sparkle(ctx, 120, 1150, 30);
  sparkle(ctx, 1000, 1150, 26);
  sparkle(ctx, 470, 770, 22);
  sticker(ctx, 540, 320, "LA IA YA PUEDE", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "COORDINAR", size: 150, rot: -0.03 },
      { s: "TU PROYECTO", size: 130, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      { s: "ENTERO", size: 140, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    390,
  );
  thumbFinish(ctx);
};

export const drawGH3Thumb = (ctx: Ctx, cop: HTMLImageElement, short = false) => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 600, 1150, PAL.dusk.burst);
  floorShadow(ctx, 640, 1470, 300);
  brain(ctx, 250, 980, 1.05, "#7ee0b8");
  brain(ctx, 540, 930, 1.05, "#ffb37a");
  brain(ctx, 830, 980, 1.05, "#9db8ff");
  curvyArrow(ctx, [260, 1040], [560, 1180], [300, 1190]);
  curvyArrow(ctx, [830, 1040], [720, 1180], [860, 1190]);
  // botón Fusion
  ctx.save();
  glow(ctx, 640, 1270, 360, "rgba(163,113,247,0.7)");
  const g = ctx.createLinearGradient(380, 0, 900, 0);
  g.addColorStop(0, "#7ee0b8");
  g.addColorStop(0.35, "#9db8ff");
  g.addColorStop(0.7, "#A371F7");
  g.addColorStop(1, "#ffb37a");
  ctx.beginPath();
  ctx.roundRect(360, 1185, 560, 170, 85);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.drawImage(cop, 400, 1225, 90, 90);
  ctx.font = "900 92px Montserrat";
  ctx.fillStyle = INK;
  ctx.fillText("FUSION", 505, 1305);
  ctx.restore();
  thumbMascot(ctx, { x: 180, y: 1660, s: 0.4, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  starBurst(ctx, 930, 1600, 100, "NUEVO", { rot: 0.14 });
  sparkle(ctx, 120, 1150, 30);
  sparkle(ctx, 1000, 1110, 26);
  sparkle(ctx, 680, 740, 22);
  if (short) {
    sticker(ctx, 540, 300, "¿LA MEJOR IA PARA PROGRAMAR?", { size: 44, bg: "#e23b4a", rot: -0.04 });
    headline(
      ctx,
      [
        { s: "GITHUB", size: 160, rot: -0.03 },
        { s: "LO DECIDE", size: 140, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
        { s: "POR TI", size: 140, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      ],
      380,
    );
  } else {
    sticker(ctx, 540, 320, "COPILOT FUSION", { size: 46, bg: "#e23b4a", rot: -0.04 });
    headline(
      ctx,
      [
        { s: "¿EL FIN DE ELEGIR", size: 108, rot: -0.03 },
        { s: "MODELOS", size: 160, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
        { s: "DE IA?", size: 150, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      ],
      390,
    );
  }
  thumbFinish(ctx);
};

const make = (draw: (ctx: Ctx, cop: HTMLImageElement) => void, file: string): React.FC => () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadImg(staticFile(file))]).then(([, , img]) => {
      draw(ref.current!.getContext("2d")!, img);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
export const GH2Thumb = make(drawGH2Thumb, "refs/gh/copilot_white.svg");
export const GH3Thumb = make(drawGH3Thumb, "refs/gh/githubcopilot.svg");
export const GHFThumb = make((ctx, cop) => drawGH3Thumb(ctx, cop, true), "refs/gh/githubcopilot.svg");
