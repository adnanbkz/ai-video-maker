import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { C, Ctx, H, W, clamp, easeOut, grain, layer, pop, prog, releaseLayer, renderToLayer, resetPool, rr, text, vignette, measure } from "./core";
import { Timing, captionChunks } from "./timing";

export type ReelScene = { name: string; from: number; draw: (ctx: Ctx, t: number, lt: number) => void };

const TRANS = 0.32; // duración de la transición entre escenas (s)

const drawScene = (ctx: Ctx, s: ReelScene, t: number) => {
  ctx.save();
  s.draw(ctx, t, t - s.from);
  ctx.restore();
};

// Subtítulos tipo karaoke: frase corta, palabra actual en ámbar
const captions = (ctx: Ctx, timing: Timing, t: number) => {
  const chunks = captionChunks(timing);
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return;
  const c = chunks[i];
  const end = c[c.length - 1].end;
  if (t > end + 0.6) return;
  const size = 66;
  const words = c.map((w) => w.w.replace(/[",]/g, ""));
  const gap = size * 0.3;
  const widths = words.map((w) => measure(ctx, w, size, 900));
  let total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const scale = Math.min(1, 940 / total);
  const p = pop(prog(t, c[0].start - 0.05, 0.25));
  const y = 1470;
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(scale * (0.85 + 0.15 * p), scale * (0.85 + 0.15 * p));
  // fondo suave para legibilidad
  ctx.fillStyle = "rgba(10,6,14,0.55)";
  rr(ctx, -total / 2 - 30, -size * 0.78, total + 60, size * 1.56, size * 0.4);
  ctx.fill();
  let x = -total / 2;
  words.forEach((w, k) => {
    const active = t >= c[k].start && t < (c[k + 1]?.start ?? end + 0.6);
    const said = t >= c[k].start;
    text(ctx, w, x + widths[k] / 2, 2, {
      size,
      weight: 900,
      color: active ? C.warm : said ? C.cream : "rgba(255,241,214,0.55)",
      glowColor: active ? "rgba(244,178,107,0.7)" : undefined,
      glowBlur: 18,
    });
    x += widths[k] + gap;
  });
  ctx.restore();
};

export const CanvasReel: React.FC<{ scenes: ReelScene[]; timing: Timing; audio: string }> = ({ scenes, timing, audio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes"));
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    Promise.all(["600", "700", "800", "900"].map((w) => document.fonts.load(`${w} 60px Montserrat`)))
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);

  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    const t = frame / fps;
    resetPool();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = C.night;
    ctx.fillRect(0, 0, W, H);

    let idx = 0;
    for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].from) idx = i;
    const cur = scenes[idx];
    const prev = scenes[idx - 1];
    const sinceCut = t - cur.from;
    if (prev && sinceCut < TRANS) {
      // transición: la escena anterior se aleja y se funde, la nueva entra con zoom
      const p = easeOut(sinceCut / TRANS);
      const a = renderToLayer((c) => drawScene(c, prev, t));
      const b = renderToLayer((c) => drawScene(c, cur, t));
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(1 + p * 0.12, 1 + p * 0.12);
      ctx.translate(-W / 2, -H / 2);
      ctx.filter = `blur(${(p * 10).toFixed(1)}px)`;
      ctx.drawImage(a, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(W / 2, H / 2);
      const z = 1.1 - 0.1 * p;
      ctx.scale(z, z);
      ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(b, 0, 0);
      ctx.restore();
      releaseLayer();
      releaseLayer();
      // destello cálido
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(255,210,160,${0.18 * Math.sin(p * Math.PI)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else {
      drawScene(ctx, cur, t);
    }

    captions(ctx, timing, t);
    // marca
    text(ctx, "noticiasde.ia", 80, 268, { size: 30, align: "left", color: "rgba(255,241,214,0.8)", spacing: 0.06, weight: 800 });
    vignette(ctx, 0.7);
    grain(ctx, frame, 0.05);
    // fundido de entrada/salida
    const fadeIn = clamp(t / 0.25);
    const fadeOut = clamp((timing.duration + 0.4 - t) / 0.5);
    const k = Math.min(fadeIn, fadeOut);
    if (k < 1) {
      ctx.fillStyle = `rgba(0,0,0,${1 - k})`;
      ctx.fillRect(0, 0, W, H);
    }
  }, [frame, fps, ready, scenes, timing]);

  return (
    <AbsoluteFill style={{ backgroundColor: C.night }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
