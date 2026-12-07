import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, glow } from "../kit/core";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";

// Miniatura colorida del reel "roadmap.sh" (estilo de miniaturas, ver CLAUDE.md)
const INK = "#12081a";
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

const card = (ctx: Ctx, x: number, y: number, s: number, rot: number, fill: string, draw: () => void) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.stroke();
  draw();
  ctx.restore();
};

export const drawRoadmapThumb = (ctx: Ctx, logo: HTMLImageElement, shot: HTMLImageElement, icons: HTMLImageElement[]) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  floorShadow(ctx, 540, 1430, 380);
  glow(ctx, 540, 1100, 420, "rgba(255,220,90,0.5)");
  // captura real del mapa (tarjeta inclinada)
  ctx.save();
  ctx.translate(560, 1110);
  ctx.rotate(0.06);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(-330, -280, 660, 560, 40);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.clip();
  const sw = shot.width * 0.62, sh = shot.height * 0.62;
  ctx.drawImage(shot, 0, 0, shot.width, shot.height, -330 - 150, -280 + 10, sw * 0.9, sh * 0.9);
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  // logo roadmap.sh
  card(ctx, 250, 880, 250, -0.14, "#fffaf0", () => ctx.drawImage(logo, -85, -85, 170, 170));
  // caminos alrededor
  const pos: [number, number, number][] = [
    [930, 840, 0.16],
    [130, 1420, 0.12],
    [960, 1420, -0.14],
  ];
  icons.forEach((img, i) => card(ctx, pos[i][0], pos[i][1], 160, pos[i][2], "#fffaf0", () => ctx.drawImage(img, -56, -56, 112, 112)));
  thumbMascot(ctx, { x: 540, y: 1720, s: 0.42, talk: 1, look: [0, -0.7], armR: 0.2, armL: 1.3 });
  starBurst(ctx, 870, 1610, 110, "GRATIS", { rot: 0.12 });
  sparkle(ctx, 980, 680, 30);
  sparkle(ctx, 80, 1150, 26);
  sparkle(ctx, 640, 1300, 22);
  sticker(ctx, 540, 330, "SEGÚN TU NICHO", { size: 50, bg: "#e23b4a", rot: -0.04 });
  headline(
    ctx,
    [
      { s: "LA MEJOR", size: 150, rot: -0.03 },
      { s: "GUÍA DEV", size: 190, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
    ],
    400,
  );
  thumbFinish(ctx);
};

export const RoadmapThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
      loadImg(staticFile("refs/roadmap/roadmapdotsh_c.svg")),
      loadImg(staticFile("refs/roadmap/c_frontend_top.png")),
      ...["python_c", "javascript_c", "github_c"].map((f) => loadImg(staticFile(`refs/roadmap/${f}.svg`))),
    ]).then(([, , logo, shot, ...icons]) => {
      drawRoadmapThumb(ref.current!.getContext("2d")!, logo as HTMLImageElement, shot as HTMLImageElement, icons as HTMLImageElement[]);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
