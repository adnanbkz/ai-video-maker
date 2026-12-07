import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/silkscreen/700.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniaturas coloridas de los dos vídeos de protocolos (estilo de miniaturas de 2026-10-27, ver CLAUDE.md)
const INK = "#12081a";
const PCOL: [string, string][] = [
  ["DNS", "#FFB547"],
  ["IP", "#FF5FA2"],
  ["TCP", "#3DF5A0"],
  ["TLS", "#5FB8FF"],
  ["HTTP", "#FFF1D6"],
];

const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, lw = 12) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.stroke();
};

// navegador grande con la barra "wikipedia.org" y un "?" gigante
const browser = (ctx: Ctx, cx: number, cy: number, w: number, h: number, rot: number) => {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.translate(-w / 2, -h / 2);
  glow(ctx, w / 2, h / 2, w * 0.8, "rgba(120,170,255,0.35)");
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#2d2a58");
  g.addColorStop(1, "#191636");
  rr(ctx, 0, 0, w, h, 40, g, 14);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(10, 10, w - 20, 80);
  ["#ff5c6c", "#ffb547", "#3ddc84"].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(54 + i * 46, 50, 15, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
  rr(ctx, 40, 120, w - 80, 100, 50, "#0c0b1c", 8);
  ctx.fillStyle = "#fff8ec";
  ctx.font = "800 58px Montserrat";
  ctx.textBaseline = "middle";
  ctx.fillText("wikipedia.org", 90, 172);
  ctx.fillStyle = "#14D3D6";
  ctx.fillRect(90 + ctx.measureText("wikipedia.org").width + 8, 142, 7, 60);
  ctx.restore();
};

const tag = (ctx: Ctx, x: number, y: number, label: string, color: string, rot: number, size = 64) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.font = `700 ${size}px Silkscreen`;
  const w = ctx.measureText(label).width + 60;
  const h = size * 1.45;
  glow(ctx, 0, 0, w, color + "99");
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 18);
  ctx.fill();
  rr(ctx, -w / 2, -h / 2, w, h, 18, color, 9);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 0, 4);
  ctx.restore();
};

const qmark = (ctx: Ctx, x: number, y: number, size: number) => {
  ctx.save();
  ctx.font = `700 ${size}px Silkscreen`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  glow(ctx, x, y, size, "rgba(255,181,71,0.7)");
  ctx.lineWidth = 26;
  ctx.strokeStyle = INK;
  ctx.strokeText("?", x, y);
  ctx.fillStyle = "#FFB547";
  ctx.fillText("?", x, y);
  ctx.restore();
};

export const drawProtocolosThumb = (ctx: Ctx, imgs: { eth: HTMLImageElement; world: HTMLImageElement }, v: "largo" | "corto") => {
  thumbBg(ctx, PAL.dusk, 1480);
  burst(ctx, 600, 1080, PAL.dusk.burst);
  floorShadow(ctx, 770, 1500, 240);
  // navegador arriba, mundo wifi abajo a la derecha, cable ethernet a la izquierda
  glow(ctx, 780, 1300, 380, "rgba(120,230,200,0.35)");
  ctx.drawImage(imgs.world, 580, 1120, 380, 380);
  browser(ctx, 540, 960, 860, 290, -0.05);
  qmark(ctx, 880, 1080, 260);
  ctx.save();
  ctx.translate(420, 1340);
  ctx.rotate(-0.3);
  ctx.drawImage(imgs.eth, -100, -100, 200, 200);
  ctx.restore();
  const pos: [number, number, number][] = [
    [190, 780, -0.12],
    [210, 1150, 0.08],
    [930, 790, 0.1],
    [560, 1560, -0.06],
    [880, 1600, 0.12],
  ];
  PCOL.forEach(([l, c], i) => tag(ctx, pos[i][0], pos[i][1], l, c, pos[i][2], 58));
  thumbMascot(ctx, { x: 210, y: 1680, s: 0.4, talk: 1, look: [0.8, -0.6], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 110, 980, 30);
  sparkle(ctx, 1010, 1100, 26);
  sparkle(ctx, 560, 760, 22);
  if (v === "largo") {
    starBurst(ctx, 990, 1330, 95, "2 MIN", { rot: 0.14 });
    sticker(ctx, 540, 330, "CADA VEZ QUE ABRES UNA WEB", { size: 42, bg: "#e23b4a", rot: -0.04 });
    headline(
      ctx,
      [
        { s: "5 PROTOCOLOS", size: 140, rot: -0.03 },
        { s: "DE INTERNET", size: 150, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      ],
      385,
    );
  } else {
    sticker(ctx, 540, 330, "5 PROTOCOLOS EN 1 CLIC", { size: 44, bg: "#e23b4a", rot: -0.04 });
    headline(
      ctx,
      [
        { s: "TU NAVEGADOR", size: 130, rot: -0.03 },
        { s: "NO SABE NADA", size: 145, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      ],
      385,
    );
  }
  thumbFinish(ctx);
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

export const ProtocolosThumb: React.FC<{ v: "largo" | "corto" }> = ({ v }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      document.fonts.load("700 60px Silkscreen"),
      load(staticFile("refs/protocolos/ethernet.png")),
      load(staticFile("refs/protocolos/mundo_wifi.png")),
    ]).then(([, , , eth, world]) => {
      drawProtocolosThumb(ref.current!.getContext("2d")!, { eth, world }, v);
      continueRender(h);
    });
  }, [h, v]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
