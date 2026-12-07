// Piezas comunes de la serie GitHub Universe 2026 (3 reels, 2026-10-30). Mismo formato que BuscaReel: mascota
// presentadora abajo, 1–3 palabras arriba, ilustración + capturas reales de github.blog en el centro.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";

export const CREAM = "#FFF8EC";
export const GH_GREEN = "#3FB950";
export const GH_PURPLE = "#A371F7";
export const GH_DARK = "#0D1117";
export const ref = (f: string) => staticFile(`refs/gh/${f}`);
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// A("palabra|alternativa", n, fb): inicio de la n-ésima vez que se dice (n < 0 cuenta desde el final).
export const makeAt = (timing: Timing) => (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

// ---------- fondo: atardecer violeta (GitHub) → ámbar, rejilla, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

export const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #0c0f2e 0%, #1d1a52 30%, #3a2470 56%, #7a3a6c 80%, #d6844e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${GH_PURPLE}22 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.38) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.12 }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={i} x1={540 + (i - 6) * 40} y1={1100} x2={540 + (i - 6) * 260} y2={1920} stroke={K.tealSoft} strokeWidth={2} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => {
          const y = 1100 + Math.pow((i + ((t * 0.4) % 1)) / 8, 2) * 820;
          return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={K.tealSoft} strokeWidth={2} />;
        })}
      </svg>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 20,
            top: b.y - b.r - ((t * 10 + b.ph * 40) % 200),
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: i % 3 ? "radial-gradient(circle, rgba(255,210,150,0.3), transparent 70%)" : `radial-gradient(circle, ${K.teal}44, transparent 70%)`,
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + b.ph),
            filter: "blur(2px)",
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota presentadora abajo ----------
export type G = keyof typeof GEST;
export const makePresenter = (timing: Timing, ENV: number[], GT: { at: number; g: G }[]) => {
  const talkAt = (t: number) => {
    if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
    const w = timing.words.find((x) => t >= x.start && t <= x.end);
    return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
  };
  const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
  const Presenter: React.FC = () => {
    const cv = useRef<HTMLCanvasElement>(null);
    const { t } = useT();
    const sp = useSp();
    const p = sp(0.05, 160, 13);
    const s = 0.6;
    const W = Math.ceil(900 * s);
    const H = Math.ceil(1150 * s);
    useLayoutEffect(() => {
      const c = cv.current?.getContext("2d");
      if (!c) return;
      c.clearRect(0, 0, W, H);
      mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
    });
    return (
      <>
        <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
        <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
      </>
    );
  };
  return Presenter;
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
export const makeTopWords = (timing: Timing, keys: string[], keepCaps: RegExp) => {
  const KEY = new Set(keys.map(norm));
  const chunks = (() => {
    const out: { w: string; start: number; end: number }[][] = [];
    let cur: { w: string; start: number; end: number }[] = [];
    timing.words.forEach((w) => {
      const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
      const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !keepCaps.test(w.w);
      if (cur.length && (gap > 0.14 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
        out.push(cur);
        cur = [];
      }
      cur.push(w);
      if (/[.?!,:;…"]$/.test(w.w)) {
        out.push(cur);
        cur = [];
      }
    });
    if (cur.length) out.push(cur);
    return out;
  })();
  const TopWords: React.FC = () => {
    const { t } = useT();
    const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
    if (i < 0) return null;
    const c = chunks[i];
    const o = ease(t, c[0].start - 0.08, 0.12);
    return (
      <Abs style={{ top: 300, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.startsWith("noticiasde.ia") ? "noticiasde.ia" : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
          return (
            <span
              key={k}
              style={{
                fontFamily: SANS,
                fontWeight: said ? 800 : 600,
                fontSize: 60,
                letterSpacing: -1,
                color: said ? CREAM : "rgba(255,248,236,0.4)",
                padding: key ? "0 12px" : 0,
                borderRadius: 10,
                background: key && said ? "rgba(20,211,214,0.2)" : "transparent",
                boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
                textShadow: said ? "0 0 30px rgba(120,200,255,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
                whiteSpace: "nowrap",
              }}
            >
              {txt}
            </span>
          );
        })}
      </Abs>
    );
  };
  return TopWords;
};

// ---------- piezas ----------
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};
export const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean }> = ({ at, x, y, children, color = CREAM, dark }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#0b1033" : color, background: dark ? CREAM : "rgba(10,14,40,0.78)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
export const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, x, y, children, color = K.red, size = 70 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 400, width: 800, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(10,5,30,0.55)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};

// Captura real en una tarjeta con borde, sombra y entrada con muelle
export const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; fit?: "cover" | "contain"; bg?: string; radius?: number; glow?: string; pos?: string; zoom?: number }> = ({
  at,
  src,
  x,
  y,
  w,
  h,
  rot = 0,
  fit = "cover",
  bg = "#fff",
  radius = 26,
  glow,
  pos = "center",
  zoom = 1,
}) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 14);
  if (t < at - 0.05) return null;
  const drift = zoom * (1 + 0.03 * clamp01((t - at) / 4));
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: radius,
        overflow: "hidden",
        background: bg,
        border: "6px solid #fff",
        boxShadow: `0 40px 80px rgba(0,0,0,0.55)${glow ? `, 0 0 60px ${glow}` : ""}`,
        transform: `translateY(${(1 - p) * 220}px) rotate(${rot * p}deg) scale(${0.75 + 0.25 * p})`,
        opacity: clamp01(p * 2.2),
      }}
    >
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${drift})`, transformOrigin: pos }} />
    </div>
  );
};

// Icono de marca (simple-icons) dentro de una baldosa
export const Logo: React.FC<{ src: string; size: number; bg?: string; pad?: number; style?: React.CSSProperties; invert?: boolean }> = ({ src, size, bg = CREAM, pad = 0.18, style, invert }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 50px rgba(0,0,0,0.5)", ...style }}>
    <Img src={src} style={{ width: size * (1 - pad * 2), height: size * (1 - pad * 2), filter: invert ? "invert(1)" : undefined }} />
  </div>
);

// Engranaje
export const Gear: React.FC<{ x: number; y: number; r: number; t: number; color?: string; spin?: number }> = ({ x, y, r, t, color = K.amber, spin = 1 }) => {
  const teeth = 10;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const rr = i % 2 ? r * 0.82 : r;
    pts.push(`${Math.cos(a - 0.12) * rr},${Math.sin(a - 0.12) * rr}`, `${Math.cos(a + 0.12) * rr},${Math.sin(a + 0.12) * rr}`);
  }
  return (
    <svg width={r * 2.4} height={r * 2.4} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, overflow: "visible" }}>
      <g transform={`translate(${r * 1.2} ${r * 1.2}) rotate(${t * 40 * spin})`} style={{ filter: `drop-shadow(0 0 20px ${color}88)` }}>
        <polygon points={pts.join(" ")} fill={color} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
        <circle r={r * 0.34} fill="#1b2050" stroke="#18222F" strokeWidth={6} />
      </g>
    </svg>
  );
};

// Agente de IA: orbe turquesa con chispa de Copilot que flota
export const Agent: React.FC<{ x: number; y: number; r?: number; t: number; color?: string }> = ({ x, y, r = 50, t, color = K.teal }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r + Math.sin(t * 3 + x) * 8, width: r * 2, height: r * 2 }}>
    <div style={{ position: "absolute", inset: -r * 0.5, borderRadius: "50%", background: `radial-gradient(circle, ${color}66, transparent 65%)` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #e8ffff, ${color} 45%, #0a6b78)`, border: "5px solid #18222F", boxShadow: `0 0 40px ${color}` }} />
    <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={{ position: "absolute", inset: 0 }}>
      <g transform={`rotate(${t * 60})`}>
        <path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" fill="#fff" />
      </g>
    </svg>
  </div>
);

// Tarjeta estilo GitHub (issue / PR) en modo oscuro
export const GhCard: React.FC<{ x: number; y: number; w: number; h: number; p: number; kind: "issue" | "pr"; title: string; children?: React.ReactNode }> = ({ x, y, w, h, p, kind, title, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 28, background: GH_DARK, border: "3px solid #30363d", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `translateY(${(1 - p) * 260}px) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 2), overflow: "hidden" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "26px 30px", borderBottom: "2px solid #30363d" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: kind === "issue" ? "#238636" : "#8957e5", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 26, borderRadius: 30, padding: "8px 20px" }}>
        <svg width={26} height={26} viewBox="0 0 16 16">
          {kind === "issue" ? (
            <>
              <circle cx={8} cy={8} r={6.2} stroke="#fff" strokeWidth={1.6} fill="none" />
              <circle cx={8} cy={8} r={1.6} fill="#fff" />
            </>
          ) : (
            <path d="M4 3 L4 13 M4 13 m-1.6 0 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 M12 13 L12 6 Q12 4 10 4 L7 4 M8.5 2.5 L7 4 L8.5 5.5" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          )}
        </svg>
        {kind === "issue" ? "Open" : "PR"}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#e6edf3", whiteSpace: "nowrap" }}>{title}</div>
    </div>
    {children}
  </div>
);

// Líneas de código (diff o código normal)
export const CodeLines: React.FC<{ lines: { w: number; c?: string; ind?: number }[]; top?: number; left?: number; size?: number }> = ({ lines, top = 30, left = 30, size = 16 }) => (
  <div style={{ position: "absolute", left, right: 30, top }}>
    {lines.map((l, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, height: size * 2.2, background: l.c === "+" ? "rgba(46,160,67,0.18)" : l.c === "-" ? "rgba(248,81,73,0.18)" : "transparent", borderRadius: 6, paddingLeft: 10 }}>
        <div style={{ fontFamily: MONO, fontSize: size * 1.3, color: l.c === "+" ? GH_GREEN : l.c === "-" ? "#f85149" : "#6e7681", width: size * 1.2 }}>{l.c ?? ""}</div>
        <div style={{ marginLeft: (l.ind ?? 0) * size * 2, height: size, width: `${l.w}%`, borderRadius: size / 2, background: l.c === "+" ? "#3fb95088" : l.c === "-" ? "#f8514988" : i % 3 === 0 ? "#d2a8ff88" : "#79c0ff77" }} />
      </div>
    ))}
  </div>
);

// Bocadillo de comentario con avatar de Copilot
export const Comment: React.FC<{ at: number; x: number; y: number; w: number; t: number; lines?: number; faded?: number }> = ({ at, x, y, w, t, lines = 2, faded = 0 }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", gap: 16, alignItems: "flex-start", opacity: clamp01(p * 2) * (1 - faded * 0.6), transform: `translateX(${(1 - p) * 120}px) scale(${0.8 + 0.2 * p})`, filter: faded ? `grayscale(${faded})` : undefined }}>
      <div style={{ flex: "none", width: 64, height: 64, borderRadius: 32, background: "#161b22", border: `3px solid ${K.teal}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={ref("githubcopilot.svg")} style={{ width: 38, height: 38, filter: "invert(1)" }} />
      </div>
      <div style={{ flex: 1, background: "#161b22", border: "3px solid #30363d", borderRadius: 18, padding: "18px 22px", boxShadow: "0 20px 40px rgba(0,0,0,0.45)" }}>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} style={{ height: 14, width: `${[92, 70, 80][i % 3]}%`, borderRadius: 7, background: "#8b949e", marginBottom: i < lines - 1 ? 14 : 0 }} />
        ))}
      </div>
    </div>
  );
};

// Bicho (error)
export const Bug: React.FC<{ x: number; y: number; s?: number; t: number; color?: string }> = ({ x, y, s = 1, t, color = K.red }) => (
  <svg width={140 * s} height={140 * s} viewBox="-70 -70 140 140" style={{ position: "absolute", left: x - 70 * s, top: y - 70 * s, overflow: "visible" }}>
    <g transform={`rotate(${Math.sin(t * 8) * 6})`} style={{ filter: `drop-shadow(0 0 16px ${color})` }}>
      {[-1, 1].map((d) => [-22, 0, 22].map((yy, i) => <path key={`${d}${i}`} d={`M${d * 22} ${yy} L${d * 52} ${yy - 14 + i * 10}`} stroke="#18222F" strokeWidth={8} strokeLinecap="round" />))}
      <ellipse rx={30} ry={40} fill={color} stroke="#18222F" strokeWidth={6} />
      <circle cy={-44} r={18} fill="#18222F" />
      <path d="M0 -26 L0 36" stroke="#18222F" strokeWidth={4} />
      <circle cx={-12} cy={-6} r={6} fill="#18222F" />
      <circle cx={12} cy={14} r={6} fill="#18222F" />
    </g>
  </svg>
);

// Check o X grandes
export const Mark: React.FC<{ x: number; y: number; p: number; ok: boolean; r?: number }> = ({ x, y, p, ok, r = 62 }) =>
  p <= 0 ? null : (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y}) scale(${p})`}>
        <circle r={r} fill={ok ? GH_GREEN : K.red} stroke="#18222F" strokeWidth={6} />
        {ok ? (
          <path d={`M${-r * 0.42} 0 L${-r * 0.1} ${r * 0.32} L${r * 0.45} ${-r * 0.32}`} stroke={CREAM} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d={`M${-r * 0.4} ${-r * 0.4} L${r * 0.4} ${r * 0.4} M${r * 0.4} ${-r * 0.4} L${-r * 0.4} ${r * 0.4}`} stroke={CREAM} strokeWidth={r * 0.22} strokeLinecap="round" />
        )}
      </g>
    </svg>
  );

// Flecha curva animada de a → b
export const Arrow: React.FC<{ ax: number; ay: number; bx: number; by: number; p: number; color?: string; bend?: number }> = ({ ax, ay, bx, by, p, color = K.teal, bend = -120 }) => {
  if (p <= 0) return null;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2 + bend;
  const len = 2000;
  const ang = Math.atan2(by - my, bx - mx) * (180 / Math.PI);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M${ax} ${ay} Q${mx} ${my} ${bx} ${by}`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      {p > 0.95 ? <path d="M-26 -20 L4 0 L-26 20" transform={`translate(${bx} ${by}) rotate(${ang})`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
};

// ---------- montaje de escenas con transición zoom + desenfoque ----------
export type Sc = { C: React.FC; from: number };
const TR = 0.3;
export const Layer: React.FC<{ s: Sc; next?: Sc; dur: number }> = ({ s, next, dur }) => {
  const { t } = useT();
  const end = next ? next.from : dur + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.025 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const Frame: React.FC<{ scenes: Sc[]; dur: number; TopWords: React.FC; Presenter: React.FC; audio?: React.ReactNode }> = ({ scenes, dur, TopWords, Presenter, audio }) => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((dur + 0.45 - t) / 0.45));
  const flash = scenes.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#0c0f2e" }}>
      <DuskBg />
      {scenes.map((s, i) => (
        <Layer key={i} s={s} next={scenes[i + 1]} dur={dur} />
      ))}
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1675, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(5,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(190,160,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {audio}
    </AbsoluteFill>
  );
};
