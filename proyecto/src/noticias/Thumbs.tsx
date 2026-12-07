import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, ThumbPalette, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, Line } from "../kit/thumb";

const load = (f: string) => new Promise<HTMLImageElement>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(i); i.src = staticFile("noticias/" + f); });
const card = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, rot: number, maxH = 900) => {
  let h = (w * im.naturalHeight) / im.naturalWidth; let sh = im.naturalHeight;
  if (h > maxH) { sh = (im.naturalHeight * maxH) / h; h = maxH; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40;
  ctx.fillStyle = "#0b0d14"; ctx.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28);
  ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
  ctx.drawImage(im, 0, 0, im.naturalWidth, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
};
type T = { pal: ThumbPalette; main: string; side?: string; sideW?: number; tag: string; tagBg: string; lines: Line[] };
const DEF: Record<string, T> = {
  artex: { pal: PAL.alerta, main: "p_hacker.png", side: "fbi_seal.png", sideW: 300, tag: "ALERTA DEL FBI", tagBg: "#e23b4a",
    lines: [{ s: "UNA IA QUE", size: 112, rot: -0.03 }, { s: "HACKEA SOLA", size: 136, color: "#ff5a5a", glow: "rgba(255,60,60,1)", rot: -0.03 }] },
  meta: { pal: PAL.dusk, main: "p_meta.png", side: "logo_instagram.svg", sideW: 260, tag: "NADIE TE ESCUCHA", tagBg: "#e23b4a",
    lines: [{ s: "LA IA BORRA", size: 124, rot: -0.03 }, { s: "TUS POSTS", size: 140, color: "#ffd23f", glow: "rgba(255,200,60,1)", rot: -0.03 }] },
  china: { pal: PAL.ia, main: "p_lab.png", side: "iss.jpg", sideW: 380, tag: "PRIMERA VEZ", tagBg: "#14a3c6",
    lines: [{ s: "CHINA ENTRENA", size: 108, rot: -0.03 }, { s: "IA EN EL ESPACIO", size: 112, color: "#5ef0ff", glow: "rgba(80,230,255,1)", rot: -0.03 }] },
  ms: { pal: PAL.alerta, main: "p_brad.png", side: "ms_status_crop.png", sideW: 380, tag: "PRESIDENTE DE MICROSOFT", tagBg: "#3a76f0",
    lines: [{ s: "VIENEN", size: 120, rot: -0.03 }, { s: "MÁS CAÍDAS", size: 140, color: "#ff5a5a", glow: "rgba(255,60,60,1)", rot: -0.03 }] },
};
const make = (key: string): React.FC => () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    const d = DEF[key];
    Promise.all([document.fonts.load("900 100px Montserrat"), load(d.main), d.side ? load(d.side) : Promise.resolve(undefined)]).then(([, main, side]) => {
      const ctx = ref.current!.getContext("2d")!;
      thumbBg(ctx, d.pal, 1500);
      burst(ctx, 540, 1150, d.pal.burst);
      floorShadow(ctx, 540, 1480, 380);
      card(ctx, main, 470, 1120, 800, -0.04, 620);
      if (side) {
        if (d.side!.endsWith(".svg")) { ctx.save(); ctx.translate(840, 860); ctx.rotate(0.12); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30; ctx.drawImage(side, -130, -130, 260, 260); ctx.restore(); }
        else card(ctx, side as HTMLImageElement, 830, 860, d.sideW!, 0.1, 320);
      }
      thumbMascot(ctx, { x: 880, y: 1770, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
      sparkle(ctx, 120, 1450, 30); sparkle(ctx, 980, 700, 24); sparkle(ctx, 160, 820, 20);
      sticker(ctx, 540, 320, d.tag, { size: 52, bg: d.tagBg, rot: -0.04 });
      headline(ctx, d.lines, 450);
      thumbFinish(ctx);
      continueRender(h);
    });
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
export const ArtexThumb = make("artex");
export const MetaThumb = make("meta");
export const ChinaThumb = make("china");
export const MsThumb = make("ms");
