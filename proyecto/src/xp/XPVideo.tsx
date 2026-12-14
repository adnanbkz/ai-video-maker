import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, grain as _g } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { W, H, P, clamp, ease, txt, measure } from "./lib";
import { SCENES, Beat } from "./scenes";
import timingJson from "./xp.timing.json";

type Word = { w: string; line: number; start: number; end: number };
export const TIMING = timingJson as { duration: number; words: Word[] };
export const DURATION = TIMING.duration;
void _g;

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");

// inicio de cada párrafo (= escena)
const LINES = (() => {
  const m: { start: number; end: number; words: Word[] }[] = [];
  TIMING.words.forEach((w) => {
    if (!m[w.line]) m[w.line] = { start: w.start, end: w.end, words: [] };
    m[w.line].words.push(w);
    m[w.line].end = w.end;
  });
  return m;
})();
const sceneStart = (i: number) => (i === 0 ? 0 : LINES[i].start - 0.25);
const sceneEnd = (i: number) => (i + 1 < LINES.length ? sceneStart(i + 1) : TIMING.duration);

/** b("palabra", n): segundos (relativos a la escena) en que empieza la n-ésima palabra que empieza por ese texto. */
const makeBeat = (i: number): Beat => (word: string, nth = 1) => {
  const p = norm(word);
  let n = 0;
  for (const w of LINES[i].words) if (norm(w.w).startsWith(p) && ++n === nth) return w.start - sceneStart(i);
  throw new Error(`escena ${i}: palabra no encontrada "${word}" #${nth}`);
};

// ---------- subtítulos: 1-3 palabras, blanco con borde negro, palabra activa en amarillo ----------
const chunks = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push(cur);
    cur = [];
  };
  TIMING.words.forEach((w, i) => {
    const prev = TIMING.words[i - 1];
    if (prev && prev.line !== w.line) flush();
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 22 || cur.length >= 3)) flush();
    cur.push(w);
    if (/[.?!:,;]$/.test(w.w)) flush();
  });
  flush();
  return out;
})();

const captions = (ctx: Ctx, t: number) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.5) - 0.04);
  if (i < 0) return;
  const c = chunks[i];
  const end = c[c.length - 1].end;
  if (t > end + 0.5) return;
  const size = 58;
  const words = c.map((w) => w.w.replace(/[",;:]/g, "").replace(/\.$/, ""));
  const gap = size * 0.3;
  const widths = words.map((w) => measure(ctx, w, size, 900));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let x = W / 2 - total / 2;
  words.forEach((w, k) => {
    const active = t >= c[k].start && t < (c[k + 1]?.start ?? end + 0.5);
    txt(ctx, w, x + widths[k] / 2, 975, size, { color: active ? "#FFD23F" : P.white, weight: 900, stroke: "#000", sw: 12 });
    x += widths[k] + gap;
  });
};

// ---------- mascota en la esquina (sale explicando; no en los primeros fotogramas) ----------
const speaking = (t: number) => TIMING.words.some((w) => t >= w.start && t <= w.end + 0.05);
const drawMascot = (ctx: Ctx, t: number, i: number) => {
  const m = SCENES[i].mascot;
  if (!m) return;
  const st = sceneStart(i);
  const en = sceneEnd(i);
  const a = Math.min(clamp((t - st - 0.2) / 0.35), clamp((en - t) / 0.3));
  if (a <= 0) return;
  const left = m === "left";
  const g = (SCENES[i].gesture ?? "explain") as keyof typeof GEST;
  const slide = (1 - ease(a)) * 220;
  mascot(ctx, {
    x: left ? 150 - slide : W - 150 + slide,
    y: 915,
    s: 0.3,
    t,
    dir: left ? 1 : -1,
    talk: speaking(t) ? 0.5 + 0.5 * Math.sin(t * 19) : 0,
    alpha: 1,
    bob: true,
    ...GEST[g](t),
  });
};

// ---------- post ----------
const vignette = (ctx: Ctx) => {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(10,8,14,0.32)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
};

const pool: HTMLCanvasElement[] = [];
const layer = (k: number) => {
  if (!pool[k]) {
    pool[k] = document.createElement("canvas");
    pool[k].width = W;
    pool[k].height = H;
  }
  const c = pool[k];
  const x = c.getContext("2d")!;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, W, H);
  return { c, x };
};

const drawScene = (ctx: Ctx, i: number, t: number) => {
  ctx.save();
  const st = sceneStart(i);
  SCENES[i].draw(ctx, { t, lt: t - st, dur: sceneEnd(i) - st, b: makeBeat(i) });
  ctx.restore();
};

const TRANS = 0.4;

export const XPVideo: React.FC<{ audio?: string | null; still?: number }> = ({ audio, still }) => {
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
    const t = still ?? frame / fps;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = P.wall;
    ctx.fillRect(0, 0, W, H);
    let i = 0;
    for (let k = 0; k < SCENES.length; k++) if (t >= sceneStart(k)) i = k;
    const since = t - sceneStart(i);
    if (i > 0 && since < TRANS) {
      // fundido corto entre escenas (sin barridos de PowerPoint)
      const p = ease(since / TRANS);
      const A = layer(0);
      drawScene(A.x, i - 1, t);
      const B = layer(1);
      drawScene(B.x, i, t);
      ctx.drawImage(A.c, 0, 0);
      ctx.globalAlpha = p;
      ctx.drawImage(B.c, 0, 0);
      ctx.globalAlpha = 1;
    } else drawScene(ctx, i, t);
    drawMascot(ctx, t, i);
    vignette(ctx);
    captions(ctx, t);
    const k = Math.min(clamp(t / 0.3), clamp((TIMING.duration - t) / 0.6));
    if (k < 1) {
      ctx.fillStyle = `rgba(0,0,0,${1 - k})`;
      ctx.fillRect(0, 0, W, H);
    }
  }, [frame, fps, ready, still]);

  return (
    <AbsoluteFill style={{ backgroundColor: P.wall }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};

export const sceneStarts = SCENES.map((_, i) => sceneStart(i));
