// Vídeo: Scroll-driven animations en CSS (animation-timeline: scroll() / view()), ya en todos los navegadores. 2026-11-06.
// Estilo NEÓN synthwave (copiado de src/apisdk/), mascota en los laterales, demos REALES grabadas fotograma a fotograma
// de scroll-driven-animations.style (Playwright, scroll programático) en public/refs/scroll/<demo>/NNN.jpg. Voz Emilio.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../scroll.timing.json";
import envJson from "../scroll.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
export const TAIL = 1.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  scroll0: A("scroll", 0),
  js: A("javascript"),
  como: A("como"),
  hasta: A("hasta"),
  librerias: A("librerias"),
  pesadas: A("pesadas"),
  escuchando: A("escuchando"),
  dedo: A("dedo"),
  pero0: A("pero", 0),
  ya: A("ya"),
  chrome: A("chrome"),
  safari: A("safari"),
  fin: A("fin"),
  firefox: A("firefox"),
  que: A("que"),
  detras: A("detras"),
  animacion: A("animacion"),
  css: A("css"),
  sin: A("sin"),
  reloj0: A("reloj", 0),
  porque: A("porque"),
  reloj1: A("reloj", 1),
  scroll1: A("scroll", 1),
  llama: A("llama"),
  animation: A("animation"),
  timeline: A("timeline"),
  scroll2: A("scroll", 2),
  pagina: A("pagina"),
  view: A("view"),
  entra: A("entra"),
  pantalla: A("pantalla"),
  guardalo: A("guardalo"),
  sigueme: A("sigueme"),
};

// paleta neón
const CY = "#2EF2FF"; // cian
const MG = "#FF3DCB"; // magenta
const VI = "#9B5CFF"; // violeta
const AM = "#FFB547"; // ámbar
const LI = "#7CFF6B"; // verde lima
const RD = "#FF4D6D"; // rojo
const WH = "#FFF6FE";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/scroll/${f}`);


// ---------- utilidades neón ----------
// encendido de tubo: parpadea unos fotogramas y se queda fijo, con un leve zumbido
const flick = (t: number, at: number) => {
  const u = t - at;
  if (u < 0) return 0;
  if (u > 0.42) return 0.94 + 0.06 * Math.sin(t * 37 + at * 9);
  const pat = [0.9, 0, 0.6, 0.1, 1, 0.2, 1, 1, 0.5, 1, 1, 1, 1];
  return pat[Math.min(pat.length - 1, Math.floor(u * 30))];
};
const glowTxt = (c: string, k = 1) =>
  `0 0 ${4 * k}px ${WH}, 0 0 ${10 * k}px ${c}, 0 0 ${24 * k}px ${c}, 0 0 ${50 * k}px ${c}, 0 0 ${90 * k}px ${c}`;
const glowBox = (c: string, k = 1) => `0 0 ${8 * k}px ${c}, 0 0 ${26 * k}px ${c}, 0 0 ${60 * k}px ${c}88, inset 0 0 ${18 * k}px ${c}88`;

const NeonText: React.FC<{ children: React.ReactNode; at: number; color: string; size: number; x?: number; y?: number; style?: React.CSSProperties; font?: string; weight?: number }> = ({
  children,
  at,
  color,
  size,
  x,
  y,
  style,
  font = SANS,
  weight = 900,
}) => {
  const { t } = useT();
  const f = flick(t, at);
  if (t < at) return null;
  return (
    <div
      style={{
        position: x === undefined ? "relative" : "absolute",
        left: x,
        top: y,
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1,
        color: f > 0.3 ? WH : `${color}55`,
        textShadow: f > 0.3 ? glowTxt(color, 0.6 + 0.6 * f) : "none",
        WebkitTextStroke: `2px ${color}`,
        opacity: 0.35 + 0.65 * f,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// icono de tubos de neón (viewBox 100×100); se dibuja trazo a trazo y se enciende
const Icon: React.FC<{ d: string[]; size: number; color: string; at: number; draw?: number; sw?: number; style?: React.CSSProperties; fill?: string }> = ({
  d,
  size,
  color,
  at,
  draw = 0.45,
  sw = 6,
  style,
  fill,
}) => {
  const { t } = useT();
  if (t < at - 0.02) return null;
  const p = ease(t, at, draw, Easing.out(Easing.cubic));
  const f = flick(t, at + draw * 0.6) * 0.6 + 0.4;
  return (
    <svg width={size} height={size} viewBox="-6 -6 112 112" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${5}px ${color}) drop-shadow(0 0 ${16 * f}px ${color})`, ...style }}>
      {d.map((path, i) => (
        <g key={i}>
          {fill ? <path d={path} fill={fill} opacity={p * 0.5} stroke="none" /> : null}
          <path d={path} pathLength={1} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - p} opacity={f} />
          <path d={path} pathLength={1} fill="none" stroke={WH} strokeWidth={sw * 0.35} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.85 * f} />
        </g>
      ))}
    </svg>
  );
};
const CIRC = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const IC = {
  envelope: ["M14 28 H86 V74 H14 Z", "M14 28 L50 56 L86 28"],
  key: [CIRC(30, 50, 15), "M45 50 H88", "M76 50 V64", "M86 50 V61"],
  grid: ["M16 22 H84 V80 H16 Z", "M16 41 H84", "M16 60 H84", "M39 22 V80", "M62 22 V80"],
  warning: ["M50 12 L90 84 H10 Z", "M50 38 V60", "M50 71 V72"],
  refresh: ["M80 42 A31 31 0 1 0 82 60", "M82 20 V42 H60"],
  wifi: ["M14 44 Q50 14 86 44", "M28 58 Q50 40 72 58", "M50 76 V77", "M18 88 L84 18"],
  burger: ["M18 46 Q50 6 82 46 Z", "M14 56 H86", "M16 66 Q34 74 50 66 Q66 58 84 66", "M20 74 H80 Q80 88 66 88 H34 Q20 88 20 74"],
  bag: ["M22 36 H78 L84 90 H16 Z", "M36 36 V28 Q50 8 64 28 V36"],
  speaker: ["M36 10 H64 V56 H36 Z", "M44 22 H56", "M44 32 H56", "M44 42 H56", "M50 56 V94", "M34 94 H66"],
  lock: ["M26 48 H74 V88 H26 Z", "M35 48 V34 Q50 10 65 34 V48", "M50 62 V72"],
  hammer: ["M22 22 H66 Q78 22 80 34 H22 Z", "M44 34 V90"],
  play: ["M34 20 L78 50 L34 80 Z"],
  bug: [
    "M34 58 a16 22 0 1 0 32 0 a16 22 0 1 0 -32 0",
    "M40 36 Q50 24 60 36",
    "M34 48 L18 40",
    "M34 60 L16 60",
    "M35 72 L20 82",
    "M66 48 L82 40",
    "M66 60 L84 60",
    "M65 72 L80 82",
  ],
  doc: ["M26 12 H62 L78 28 V90 H26 Z", "M62 12 V28 H78", "M36 46 H68", "M36 58 H68", "M36 70 H58"],
  globe: [CIRC(50, 50, 36), "M14 50 H86", "M50 14 Q24 50 50 86", "M50 14 Q76 50 50 86", "M22 30 H78", "M22 70 H78"],
  server: ["M22 14 H78 V36 H22 Z", "M22 42 H78 V64 H22 Z", "M22 70 H78 V92 H22 Z", "M32 25 H33", "M32 53 H33", "M32 81 H33", "M50 25 H68", "M50 53 H68", "M50 81 H68"],
  check: ["M18 52 L40 74 L84 26"],
  cross: ["M22 22 L78 78", "M78 22 L22 78"],
  book: ["M14 24 Q32 16 50 26 Q68 16 86 24 V82 Q68 74 50 84 Q32 74 14 82 Z", "M50 26 V84"],
  code: ["M34 26 L12 50 L34 74", "M66 26 L88 50 L66 74", "M56 18 L44 82"],
  question: ["M32 34 Q32 14 50 14 Q70 14 70 32 Q70 46 50 52 V64", "M50 80 V81"],
  bolt: ["M58 8 L24 56 H48 L40 92 L76 42 H52 Z"],
  plug: ["M30 40 H70 V60 Q70 78 50 78 Q30 78 30 60 Z", "M40 40 V20", "M60 40 V20", "M50 78 V96"],
};

// ---------- FONDO NEÓN: noche synthwave índigo → magenta, nunca negro plano ----------
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const SKY = Array.from({ length: 26 }).map((_, i) => ({ x: i * 44 + rnd(i) * 30 - 30, w: 30 + rnd(i + 9) * 46, h: 60 + rnd(i + 21) * 240 }));
const ORBS = Array.from({ length: 14 }).map((_, i) => ({ x: rnd(i + 5) * 1080, y: 160 + rnd(i + 50) * 1000, r: 30 + rnd(i + 33) * 90, c: [CY, MG, VI, AM][i % 4], ph: rnd(i + 8) * 6, k: i % 3 }));
const HZ = 1230; // horizonte

const NeonBg: React.FC<{ hue: number }> = ({ hue }) => {
  const { t, frame } = useT();
  const gridShift = (t * 0.55) % 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", filter: `hue-rotate(${hue}deg)` }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #120838 0%, #1d0b52 28%, #3a0f6b 52%, #6a1670 70%, #2a0a4a 72%, #170630 100%)" }} />
      {/* halos de color que derivan */}
      <div style={{ position: "absolute", left: 540 - 760 + Math.sin(t * 0.3) * 160, top: 120 + Math.cos(t * 0.27) * 90, width: 1520, height: 1100, borderRadius: "50%", background: `radial-gradient(circle, ${VI}44 0%, transparent 62%)` }} />
      <div style={{ position: "absolute", left: 540 - 640 + Math.cos(t * 0.22) * 200, top: 700 + Math.sin(t * 0.35) * 100, width: 1280, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${MG}33 0%, transparent 60%)` }} />
      {/* sol retro con franjas, desenfocado detrás de todo */}
      <div
        style={{
          position: "absolute",
          left: 540 - 330,
          top: HZ - 520,
          width: 660,
          height: 660,
          borderRadius: "50%",
          background: `linear-gradient(180deg, ${AM} 0%, #ff6aa8 45%, ${MG} 75%)`,
          WebkitMaskImage: "repeating-linear-gradient(180deg, #000 0px, #000 46px, transparent 46px, transparent 60px)",
          maskImage: "linear-gradient(180deg, #000 0%, #000 48%, transparent 48%), repeating-linear-gradient(180deg, #000 0px, #000 30px, transparent 30px, transparent 46px)",
          opacity: 0.32,
          filter: "blur(5px)",
          boxShadow: `0 0 160px ${MG}`,
        }}
      />
      {/* ciudad neón en el horizonte */}
      <svg width={1080} height={400} style={{ position: "absolute", left: 0, top: HZ - 300, filter: "blur(2.5px)", opacity: 0.85 }}>
        {SKY.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={300 - b.h} width={b.w} height={b.h} fill="#1a0838" stroke={i % 3 ? MG : CY} strokeOpacity={0.55} strokeWidth={2} />
            {Array.from({ length: Math.floor(b.h / 34) }).map((_, k) =>
              rnd(i * 13 + k) > 0.45 ? <rect key={k} x={b.x + 7 + (k % 2) * (b.w / 2 - 6)} y={300 - b.h + 12 + k * 30} width={8} height={10} fill={rnd(i + k * 3) > 0.5 ? AM : CY} opacity={0.5 + 0.5 * Math.sin(t * 2 + i + k)} /> : null,
            )}
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: HZ - 6, height: 12, background: `linear-gradient(90deg, transparent, ${MG}, ${WH}, ${MG}, transparent)`, filter: "blur(3px)", opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: HZ - 90, height: 180, background: `radial-gradient(ellipse at center, ${MG}66, transparent 65%)` }} />
      {/* suelo de rejilla en perspectiva que avanza */}
      <svg width={1080} height={1920 - HZ} style={{ position: "absolute", left: 0, top: HZ, filter: `drop-shadow(0 0 6px ${MG})` }}>
        <defs>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={MG} stopOpacity={0.15} />
            <stop offset="0.5" stopColor={MG} stopOpacity={0.7} />
            <stop offset="1" stopColor={CY} stopOpacity={0.9} />
          </linearGradient>
        </defs>
        {Array.from({ length: 23 }).map((_, i) => {
          const xb = -1700 + i * 204;
          return <line key={i} x1={540 + (xb - 540) * 0.02} y1={0} x2={xb} y2={690} stroke="url(#fade)" strokeWidth={3} />;
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const z = (i + gridShift) / 12; // 0 = horizonte, 1 = cerca
          const y = Math.pow(z, 2.4) * 690;
          return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={z > 0.5 ? CY : MG} strokeOpacity={0.15 + 0.75 * z} strokeWidth={1 + 3 * z} />;
        })}
      </svg>
      {/* luces flotantes desenfocadas (bokeh de neón) */}
      {ORBS.map((o, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: o.x - o.r + Math.sin(t * 0.4 + o.ph) * 40,
            top: o.y - o.r + Math.cos(t * 0.3 + o.ph) * 30,
            width: o.r * 2,
            height: o.r * 2,
            borderRadius: o.k === 2 ? 18 : "50%",
            border: o.k ? `4px solid ${o.c}` : "none",
            background: o.k ? "transparent" : `radial-gradient(circle, ${o.c}55, transparent 70%)`,
            transform: `rotate(${t * 20 + i * 30}deg)`,
            filter: `blur(${o.k ? 7 : 3}px)`,
            opacity: 0.22 + 0.15 * Math.sin(t * 1.1 + o.ph),
          }}
        />
      ))}
      {/* líneas de escaneo + grano */}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 2px, transparent 2px, transparent 6px)", backgroundPosition: `0 ${(frame * 2) % 6}px` }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.12, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- MASCOTA EN LOS LATERALES (con halo neón) ----------
type G = keyof typeof GEST;
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type Side = "L" | "R";
const CUT = {
  s2: T.como - 0.08,
  s3: T.pero0 - 0.2,
  s4: T.que - 0.3,
  s5: T.porque - 0.2,
  s6: T.llama - 0.3,
  s7: T.scroll2 - 0.25,
  s8: T.view - 0.2,
  s9: T.guardalo - 0.15,
};
const SIDES: { at: number; side: Side }[] = [
  { at: -1, side: "R" },
  { at: CUT.s2, side: "L" },
  { at: CUT.s3, side: "R" },
  { at: CUT.s4, side: "L" },
  { at: CUT.s5, side: "R" },
  { at: CUT.s6, side: "L" },
  { at: CUT.s7, side: "R" },
  { at: CUT.s8, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.js, g: "cheer" },
  { at: T.como, g: "shrug" },
  { at: T.librerias, g: "explain" },
  { at: T.escuchando, g: "point" },
  { at: T.pero0, g: "point" },
  { at: T.chrome, g: "explain" },
  { at: T.firefox, g: "cheer" },
  { at: T.que, g: "shrug" },
  { at: T.animacion, g: "explain" },
  { at: T.sin, g: "shrug" },
  { at: T.porque, g: "point" },
  { at: T.llama, g: "explain" },
  { at: T.scroll2, g: "point" },
  { at: T.view, g: "point" },
  { at: T.guardalo, g: "cheer" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const s = 0.56;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const i = SIDES.reduce((a, x, k) => (t >= x.at ? k : a), 0);
  const cur = SIDES[i];
  const prev = SIDES[Math.max(0, i - 1)];
  const u = t - cur.at;
  const X = (sd: Side) => (sd === "L" ? 185 : 895);
  const OFF = (sd: Side) => (sd === "L" ? -420 : 420);
  let side: Side = cur.side;
  let x = X(side);
  let tilt = 0;
  if (i > 0 && u < 0.18) {
    side = prev.side;
    const q = ease(t, cur.at, 0.18, Easing.in(Easing.cubic));
    x = X(side) + OFF(side) * q;
    tilt = (side === "L" ? -1 : 1) * 25 * q;
  } else if (i > 0 && u < 0.7) {
    const q = ease(t, cur.at + 0.18, 0.5, Easing.out(Easing.back(1.6)));
    x = X(side) + OFF(side) * (1 - q);
    tilt = (side === "L" ? 1 : -1) * 18 * (1 - q);
  } else if (i === 0) {
    const q = ease(t, 0.05, 0.6, Easing.out(Easing.back(1.6)));
    x = X(side) + OFF(side) * (1 - q);
  }
  const lean = (side === "L" ? 1 : -1) * (4 + Math.sin(t * 1.6) * 2);
  const base = 1590;
  const bob = Math.sin(t * 3.2) * 6;
  const dir: 1 | -1 = side === "L" ? 1 : -1;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.4, look: [dir * 0.6, -0.25], dir, ...GEST[gestAt(t)](t) });
  });
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  return (
    <>
      {/* foco de neón en el suelo */}
      <div style={{ position: "absolute", left: x - 230, top: base - 60, width: 460, height: 100, borderRadius: "50%", border: `5px solid ${side === "L" ? CY : MG}`, boxShadow: glowBox(side === "L" ? CY : MG, 0.8), opacity: 0.55 + 0.2 * pulse, transform: "scaleY(0.5)" }} />
      <canvas
        ref={cv}
        width={W}
        height={H}
        style={{
          position: "absolute",
          left: x - W / 2,
          top: base - H + 10 + bob,
          transform: `rotate(${lean + tilt}deg)`,
          transformOrigin: "50% 95%",
          filter: `drop-shadow(0 0 10px ${CY}aa) drop-shadow(0 0 28px ${side === "L" ? CY : MG}66)`,
        }}
      />
    </>
  );
};
// ---------- subtítulo arriba: 1–3 palabras, la clave en caja de neón ----------
const KEY = new Set(
  ["scroll", "javascript", "librerias", "chrome", "safari", "firefox", "css", "reloj", "animation", "timeline", "view", "pagina", "pantalla", "guardalo", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(JavaScript|Chrome|Safari|Firefox|CSS|Animation|Timeline|Noticias|IA|Scroll)/.test(w.w);
    if (cur.length && (gap > 0.14 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const TopWords: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const p = sp(c[0].start - 0.08, 300, 16);
  const kc = i % 2 ? MG : CY;
  return (
    <Abs style={{ top: 262, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: clamp01(p * 2), transform: `scale(${0.85 + 0.15 * p})` }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 900 : 600,
              fontSize: 62,
              letterSpacing: -1,
              color: said ? WH : "rgba(255,246,254,0.4)",
              padding: key ? "0 16px" : 0,
              borderRadius: 16,
              border: key && said ? `4px solid ${kc}` : "4px solid transparent",
              boxShadow: key && said ? glowBox(kc, 0.7) : "none",
              background: key && said ? `${kc}22` : "transparent",
              textShadow: said ? (key ? glowTxt(kc, 0.5) : "0 0 18px rgba(255,120,220,0.55), 0 4px 18px rgba(0,0,0,0.6)") : "none",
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

// ---------- montaje: barrido lateral con desenfoque + deriva de cámara ----------
const Seg: React.FC<{ from: number; to: number; dir?: 1 | -1; children: React.ReactNode }> = ({ from, to, dir = 1, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = from <= 0 ? 1 : ease(t, from - 0.05, 0.38, Easing.out(Easing.cubic));
  const pout = ease(t, to, 0.28, Easing.in(Easing.cubic));
  const x = (1 - pin) * 900 * dir - pout * 900 * dir;
  const blur = (1 - pin) * 22 + pout * 22;
  const life = t - from;
  const drift = `translate(${Math.sin(life * 0.7) * 10}px, ${Math.cos(life * 0.55) * 8}px) rotate(${Math.sin(life * 0.4) * 0.8}deg) scale(${1 + 0.025 * clamp01(life / 5)})`;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, pin * 1.4) * (1 - pout), transform: `translateX(${x}px) skewX(${(1 - pin) * -8 * dir + pout * 8 * dir}deg) ${drift}`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// aparece con muelle y flota
const Pop: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; rot?: number; stiff?: number; float?: number; out?: number }> = ({ at, x, y, children, rot = 0, stiff = 220, float = 8, out }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02) return null;
  const p = sp(at, stiff, 13);
  const o = out !== undefined ? ease(t, out, 0.25, Easing.in(Easing.cubic)) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) translateY(${Math.sin(t * 2 + x * 0.01) * float}px) scale(${p * (1 - o)}) rotate(${rot + (1 - p) * -18 + Math.sin(t * 1.3 + y) * 2}deg)`,
        opacity: clamp01(p * 3) * (1 - o),
      }}
    >
      {children}
    </div>
  );
};

// marco de neón (tubo rectangular)
const Frame: React.FC<{ w: number; h: number; color: string; at: number; r?: number; children?: React.ReactNode; bg?: string; style?: React.CSSProperties }> = ({ w, h, color, at, r = 40, children, bg = "rgba(24,8,60,0.55)", style }) => {
  const { t } = useT();
  const f = flick(t, at);
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: r, border: `6px solid ${f > 0.3 ? color : color + "44"}`, boxShadow: f > 0.3 ? glowBox(color, 0.6 + 0.5 * f) : "none", background: bg, overflow: "hidden", ...style }}>
      {children}
    </div>
  );
};

// paquete de luz que viaja por una curva
const Packet: React.FC<{ from: [number, number]; to: [number, number]; at: number; dur?: number; color: string; bend?: number; size?: number }> = ({ from, to, at, dur = 0.8, color, bend = -160, size = 34 }) => {
  const { t } = useT();
  const u = (t - at) / dur;
  if (u < 0 || u > 1.15) return null;
  const q = clamp01(u);
  const e = Easing.inOut(Easing.cubic)(q);
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2 + bend;
  const x = (1 - e) * (1 - e) * from[0] + 2 * (1 - e) * e * mx + e * e * to[0];
  const y = (1 - e) * (1 - e) * from[1] + 2 * (1 - e) * e * my + e * e * to[1];
  return (
    <>
      {[0.06, 0.12, 0.18].map((lag, k) => {
        const e2 = Easing.inOut(Easing.cubic)(clamp01(q - lag));
        const x2 = (1 - e2) * (1 - e2) * from[0] + 2 * (1 - e2) * e2 * mx + e2 * e2 * to[0];
        const y2 = (1 - e2) * (1 - e2) * from[1] + 2 * (1 - e2) * e2 * my + e2 * e2 * to[1];
        return <div key={k} style={{ position: "absolute", left: x2 - size / 2, top: y2 - size / 2, width: size, height: size, borderRadius: "50%", background: color, opacity: 0.35 - k * 0.1, filter: "blur(6px)" }} />;
      })}
      <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: WH, boxShadow: glowBox(color, 1.2), opacity: u > 1 ? 1 - (u - 1) / 0.15 : 1 }} />
    </>
  );
};

// cable de neón (curva) que se dibuja
const Wire: React.FC<{ from: [number, number]; to: [number, number]; at: number; color: string; bend?: number; dash?: boolean; w?: number }> = ({ from, to, at, color, bend = -160, dash, w = 6 }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.5);
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2 + bend;
  const d = `M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 0 8px ${color})` }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? "0.02 0.025" : `${p} 1`} strokeDashoffset={dash ? -t * 0.15 : 0} opacity={dash ? p : 1} />
    </svg>
  );
};

// móvil de neón
const Phone: React.FC<{ w?: number; h?: number; color?: string; at: number; children?: React.ReactNode }> = ({ w = 300, h = 560, color = CY, at, children }) => (
  <Frame w={w} h={h} color={color} at={at} r={56} bg="rgba(16,6,44,0.75)">
    <div style={{ position: "absolute", left: w / 2 - 50, top: 14, width: 100, height: 22, borderRadius: 12, background: color, opacity: 0.6, boxShadow: `0 0 12px ${color}` }} />
    {children}
  </Frame>
);

const Bubble: React.FC<{ at: number; mine?: boolean; w: number; children?: React.ReactNode; color: string }> = ({ at, mine, w, children, color }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <div style={{ alignSelf: mine ? "flex-end" : "flex-start", width: w, minHeight: 56, borderRadius: 24, border: `4px solid ${color}`, boxShadow: glowBox(color, 0.5), background: `${color}22`, transform: `scale(${p})`, transformOrigin: mine ? "100% 100%" : "0 100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: 10, boxSizing: "border-box" }}>
      {children}
    </div>
  );
};
const Dots: React.FC<{ color: string }> = ({ color }) => {
  const { t } = useT();
  return (
    <>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: WH, boxShadow: `0 0 10px ${color}`, transform: `translateY(${Math.sin(t * 8 - k) * 5}px)` }} />
      ))}
    </>
  );
};
const Bars: React.FC<{ n: number; color: string; w?: number }> = ({ n, color, w = 180 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    {Array.from({ length: n }).map((_, k) => (
      <div key={k} style={{ width: w * (0.55 + 0.45 * rnd(k + n * 7)), height: 9, borderRadius: 5, background: color, boxShadow: `0 0 8px ${color}`, opacity: 0.85 }} />
    ))}
  </div>
);

// logo real en placa de neón
const Logo: React.FC<{ src: string; size: number; color: string; at: number; pad?: number }> = ({ src, size, color, at, pad = 0.2 }) => (
  <Frame w={size} h={size} color={color} at={at} r={size * 0.26} bg="rgba(20,6,50,0.8)">
    <Img src={src} style={{ position: "absolute", left: size * pad, top: size * pad, width: size * (1 - 2 * pad), height: size * (1 - 2 * pad), objectFit: "contain", filter: `drop-shadow(0 0 10px ${color})` }} />
  </Frame>
);

// ======================= ESCENAS =======================

// ---------- piezas propias de este vídeo ----------
const NFR = 120;
const frameSrc = (name: string, p: number) => ref(`${name}/${String(1 + Math.round(clamp01(p) * (NFR - 1))).padStart(3, "0")}.jpg`);
// progreso de "scroll" suave entre dos tiempos (ida y, opcional, vuelta)
const scrollP = (t: number, a: number, b: number) => Easing.inOut(Easing.cubic)(clamp01((t - a) / (b - a)));

// ventana de navegador de neón con una demo real dentro y su barra de scroll
const Demo: React.FC<{ name: string; p: number; w: number; h: number; color: string; at: number; imgW: number; dx?: number; dy?: number; bar?: boolean; finger?: boolean }> = ({
  name,
  p,
  w,
  h,
  color,
  at,
  imgW,
  dx = 0,
  dy = 0,
  bar = true,
  finger = true,
}) => {
  const { t } = useT();
  const TOP = 56;
  const vh = h - TOP - 12;
  const thumbH = vh * 0.22;
  return (
    <Frame w={w} h={h} color={color} at={at} r={34} bg="rgba(14,4,40,0.92)">
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: TOP, display: "flex", alignItems: "center", gap: 10, paddingLeft: 22, borderBottom: `3px solid ${color}88`, background: `${color}18` }}>
        {[RD, AM, LI].map((c, k) => (
          <div key={k} style={{ width: 16, height: 16, borderRadius: 8, background: c, boxShadow: `0 0 8px ${c}` }} />
        ))}
        <div style={{ marginLeft: 14, height: 30, padding: "0 16px", borderRadius: 15, border: `2px solid ${color}99`, display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 18, color: WH, opacity: 0.85, whiteSpace: "nowrap" }}>
          scroll-driven-animations.style
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: TOP, bottom: 0, overflow: "hidden", background: "#111" }}>
        <Img src={frameSrc(name, p)} style={{ position: "absolute", left: dx, top: dy, width: imgW }} />
      </div>
      {bar ? (
        <>
          <div style={{ position: "absolute", right: 10, top: TOP + 6, width: 10, height: vh, borderRadius: 5, background: `${color}33` }} />
          <div style={{ position: "absolute", right: 8, top: TOP + 6 + p * (vh - thumbH), width: 14, height: thumbH, borderRadius: 7, background: WH, boxShadow: glowBox(color, 0.6) }} />
        </>
      ) : null}
      {finger && t > at + 0.1 ? (
        // dedo: punto de luz que desliza hacia arriba en bucle
        (() => {
          const u = ((t - at) * 0.9) % 1;
          const y = TOP + vh * (0.8 - 0.5 * Easing.inOut(Easing.quad)(clamp01(u / 0.7)));
          const o = u < 0.7 ? Math.min(1, u * 8) : 1 - (u - 0.7) / 0.3;
          return <div style={{ position: "absolute", left: w * 0.62 - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, border: `4px solid ${WH}`, background: `${WH}44`, boxShadow: glowBox(MG, 0.7), opacity: o * 0.9 }} />;
        })()
      ) : null}
    </Frame>
  );
};

// reloj de neón con agujas
const Clock: React.FC<{ size: number; color: string; at: number; spin: number }> = ({ size, color, at, spin }) => {
  const { t } = useT();
  if (t < at) return null;
  const f = flick(t, at);
  return (
    <svg width={size} height={size} viewBox="-6 -6 112 112" style={{ overflow: "visible", filter: `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 ${18 * f}px ${color})`, opacity: 0.4 + 0.6 * f }}>
      <circle cx={50} cy={50} r={44} fill="rgba(20,6,50,0.6)" stroke={color} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, k) => (
        <line key={k} x1={50 + Math.sin((k * Math.PI) / 6) * 36} y1={50 - Math.cos((k * Math.PI) / 6) * 36} x2={50 + Math.sin((k * Math.PI) / 6) * 40} y2={50 - Math.cos((k * Math.PI) / 6) * 40} stroke={WH} strokeWidth={3} strokeLinecap="round" />
      ))}
      <line x1={50} y1={50} x2={50 + Math.sin(spin) * 32} y2={50 - Math.cos(spin) * 32} stroke={WH} strokeWidth={5} strokeLinecap="round" />
      <line x1={50} y1={50} x2={50 + Math.sin(spin / 12) * 20} y2={50 - Math.cos(spin / 12) * 20} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <circle cx={50} cy={50} r={5} fill={WH} />
    </svg>
  );
};

// línea de código que se escribe sola (resaltado neón)
const CodeLine: React.FC<{ parts: [string, string][]; at: number; cps?: number; size?: number }> = ({ parts, at, cps = 26, size = 40 }) => {
  const { t } = useT();
  const n = Math.floor(Math.max(0, t - at) * cps);
  let left = n;
  const caret = t > at - 0.2 && Math.floor(t * 3) % 2 === 0;
  return (
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.45, whiteSpace: "pre", minHeight: size * 1.45 }}>
      {parts.map(([txt, c], k) => {
        const s = txt.slice(0, Math.max(0, left));
        left -= txt.length;
        return (
          <span key={k} style={{ color: c, textShadow: `0 0 10px ${c}aa` }}>
            {s}
          </span>
        );
      })}
      {n < parts.reduce((a, p) => a + p[0].length, 0) && t > at - 0.2 ? <span style={{ color: WH, opacity: caret ? 1 : 0 }}>▍</span> : null}
    </div>
  );
};

const IC2 = {
  bookmark: ["M28 10 H72 V92 L50 72 L28 92 Z"],
  box: ["M14 30 L50 12 L86 30 V72 L50 90 L14 72 Z", "M14 30 L50 48 L86 30", "M50 48 V90"],
};

// ======================= ESCENAS =======================

// 1. Gancho: una web real que se mueve al hacer scroll… y "0 JavaScript"
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = scrollP(t, 0.1, CUT.s2 + 0.1);
  const z = sp(T.js - 0.05, 200, 13);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 470, top: 700, transform: `translate(-50%, -50%) perspective(1600px) rotateY(${-10 + Math.sin(t * 0.8) * 4}deg) rotate(-2deg) scale(${0.92 + 0.08 * sp(-0.3, 160, 14)})` }}>
        <Demo name="cover-flow" p={p} w={860} h={560} color={CY} at={-0.6} imgW={1150} dx={-145} dy={-180} />
      </div>
      {t > T.js - 0.05 ? (
        <div style={{ position: "absolute", left: 330, top: 1130, transform: `translate(-50%, -50%) scale(${z}) rotate(${-8 + (1 - z) * -30}deg)` }}>
          <div style={{ position: "relative" }}>
            <Logo src={ref("logos/js.png")} size={220} color={AM} at={T.js} pad={0.16} />
            <div style={{ position: "absolute", left: -30, top: -30 }}>
              <Icon d={IC.cross} size={280} color={RD} at={T.js + 0.25} sw={9} />
            </div>
          </div>
        </div>
      ) : null}
    </Abs>
  );
};

// 2. ¿Cómo? Antes: librerías pesadas + escuchar cada movimiento del dedo
const OldWay: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.como - 0.05, 240, 12) * (1 - ease(t, T.hasta - 0.15, 0.3));
  const boxes = [
    { x: 585, y: 640, at: T.librerias - 0.05 },
    { x: 735, y: 640, at: T.librerias + 0.15 },
    { x: 660, y: 505, at: T.pesadas - 0.05 },
  ];
  const lastLand = T.pesadas + 0.2;
  const squash = t > lastLand && t < lastLand + 0.35 ? Math.sin(((t - lastLand) / 0.35) * Math.PI) * 0.06 : 0;
  const listening = t > T.escuchando - 0.1;
  return (
    <Abs style={{ inset: 0 }}>
      {q > 0.01 ? (
        <div style={{ position: "absolute", left: 640, top: 640, transform: `translate(-50%, -50%) scale(${q}) rotate(${Math.sin(t * 5) * 8}deg)` }}>
          <Icon d={IC.question} size={300} color={AM} at={T.como} sw={8} />
        </div>
      ) : null}
      {t > T.hasta - 0.2 ? (
        <div style={{ position: "absolute", left: 660, top: 960, transform: `translate(-50%, -50%) scale(${sp(T.hasta - 0.2, 220, 13) * (1 - squash)}, ${sp(T.hasta - 0.2, 220, 13) * (1 + squash * 0.3)})`, transformOrigin: "50% 100%" }}>
          <Phone w={300} h={500} at={T.hasta - 0.2} color={CY}>
            <div style={{ position: "absolute", inset: "70px 26px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
              {[0, 1, 2, 3, 4].map((k) => {
                const y = listening ? ((t - T.escuchando) * 260 + k * 84) % 420 : k * 84;
                return <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 380 - y, height: 60, borderRadius: 14, border: `3px solid ${k % 2 ? MG : CY}`, opacity: 0.6 }} />;
              })}
              {listening ? (
                (() => {
                  const u = ((t - T.escuchando) * 1.6) % 1;
                  return <div style={{ position: "absolute", left: 150, top: 330 - u * 230, width: 64, height: 64, borderRadius: 32, border: `4px solid ${WH}`, background: `${WH}44`, boxShadow: glowBox(MG, 0.7), opacity: u < 0.85 ? 1 : (1 - u) / 0.15 }} />;
                })()
              ) : null}
            </div>
          </Phone>
        </div>
      ) : null}
      {boxes.map((b, k) => {
        if (t < b.at) return null;
        const fall = ease(t, b.at, 0.35, Easing.in(Easing.quad));
        const y = b.y - (1 - fall) * 700;
        return (
          <div key={k} style={{ position: "absolute", left: b.x, top: y, transform: `translate(-50%, -50%) rotate(${(k - 1) * 5}deg)` }}>
            <Frame w={130} h={130} color={AM} at={b.at} r={22} bg="rgba(40,14,10,0.85)">
              <Img src={ref("logos/js.png")} style={{ position: "absolute", left: 22, top: 22, width: 86, height: 86 }} />
            </Frame>
          </div>
        );
      })}
      {/* cada movimiento del dedo dispara un evento: ráfaga de paquetes hacia el aviso */}
      {listening
        ? Array.from({ length: 14 }).map((_, k) => <Packet key={k} from={[660, 900]} to={[900, 560]} at={T.escuchando + k * 0.12} dur={0.5} color={k % 2 ? MG : AM} bend={-60} size={24} />)
        : null}
      {t > T.dedo - 0.3 ? (
        <Pop at={T.dedo - 0.3} x={910} y={540} rot={Math.sin(t * 30) * 4}>
          <Icon d={IC.warning} size={180} color={RD} at={T.dedo - 0.3} sw={8} />
        </Pop>
      ) : null}
    </Abs>
  );
};

// 3. Re-gancho: Chrome, Safari… y por fin Firefox
const Browsers: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const demoOut = ease(t, T.chrome - 0.25, 0.4, Easing.inOut(Easing.cubic));
  const L = [
    { k: "chrome", x: 270, y: 620, at: T.chrome - 0.1, c: LI },
    { k: "safari", x: 630, y: 620, at: T.safari - 0.1, c: CY },
    { k: "firefox", x: 450, y: 980, at: T.firefox - 0.1, c: AM },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 450, top: 780, transform: `translate(-50%, -50%) scale(${1 - 0.45 * demoOut}) rotate(${-3 + demoOut * 6}deg)`, opacity: 1 - 0.8 * demoOut, filter: demoOut > 0.05 ? `blur(${demoOut * 6}px)` : undefined }}>
        <Demo name="carousel-with-markers" p={scrollP(t, CUT.s3, T.chrome)} w={620} h={680} color={MG} at={CUT.s3} imgW={620} dx={0} dy={-10} />
      </div>
      {L.map((b, k) => {
        if (t < b.at) return null;
        const big = k === 2 ? 1.25 : 1;
        const p = sp(b.at, 220, 11);
        return (
          <div key={k} style={{ position: "absolute", left: b.x, top: b.y, transform: `translate(-50%, -50%) scale(${p * big}) rotate(${(k - 1) * 5 + (1 - p) * 30}deg) translateY(${Math.sin(t * 2 + k) * 8}px)` }}>
            <Logo src={ref(`logos/${b.k}.png`)} size={250} color={b.c} at={b.at} pad={0.14} />
            {t > b.at + 0.3 ? (
              <div style={{ position: "absolute", right: -40, bottom: -40, transform: `scale(${sp(b.at + 0.3, 260, 12)})` }}>
                <Icon d={IC.check} size={110} color={LI} at={b.at + 0.3} sw={10} />
              </div>
            ) : null}
          </div>
        );
      })}
      {t > T.firefox ? (
        <div style={{ position: "absolute", left: 450, top: 980, width: 0, height: 0 }}>
          {Array.from({ length: 14 }).map((_, k) => {
            const a = (k / 14) * Math.PI * 2;
            const u = ease(t, T.firefox, 0.6, Easing.out(Easing.cubic));
            return <div key={k} style={{ position: "absolute", left: Math.cos(a) * (180 + u * 140) - 4, top: Math.sin(a) * (180 + u * 140) - 22, width: 8, height: 44, borderRadius: 4, background: [AM, MG, CY][k % 3], boxShadow: `0 0 12px ${[AM, MG, CY][k % 3]}`, transform: `rotate(${(a * 180) / Math.PI + 90}deg)`, opacity: 1 - ease(t, T.firefox + 0.4, 0.5) }} />;
          })}
        </div>
      ) : null}
    </Abs>
  );
};

// 4. ¿Qué hay detrás? Una animación normal de CSS… pero sin reloj
const CODE1: [string, string][][] = [
  [["@keyframes", MG], [" girar {", WH]],
  [["  to", CY], [" { rotate: ", WH], ["1turn", AM], ["; }", WH]],
  [["}", WH]],
  [[".caja", LI], [" {", WH]],
  [["  animation", CY], [": girar ", WH], ["2s", AM], [";", WH]],
  [["}", WH]],
];
const CssScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const flip = ease(t, T.detras - 0.1, 0.55, Easing.inOut(Easing.cubic));
  const crossed = t > T.sin - 0.05;
  const lineStart = (k: number) => T.animacion - 0.1 + k * 0.32;
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 640, top: 680, transform: `translate(-50%, -50%) perspective(1800px) rotateY(${flip * 180}deg)`, transformStyle: "preserve-3d" }}>
        <div style={{ backfaceVisibility: "hidden" }}>
          <Demo name="parallax-carousel" p={scrollP(t, CUT.s4, T.detras + 0.3)} w={680} h={480} color={CY} at={CUT.s4 - 0.5} imgW={700} dx={-10} dy={-30} finger={false} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}>
          <Frame w={680} h={480} color={MG} at={T.detras + 0.2} r={34} bg="rgba(16,4,40,0.94)">
            <div style={{ position: "absolute", left: 36, top: 40 }}>
              {CODE1.map((ln, k) => (
                <CodeLine key={k} parts={ln} at={lineStart(k)} cps={40} size={38} />
              ))}
            </div>
          </Frame>
        </div>
      </div>
      {/* la caja que gira con el reloj */}
      {t > T.animacion + 1.2 ? (
        <Pop at={T.animacion + 1.2} x={500} y={1110} float={4}>
          <div style={{ width: 130, height: 130, borderRadius: 24, border: `6px solid ${LI}`, boxShadow: glowBox(LI, 0.7), transform: `rotate(${crossed ? (T.sin - T.animacion) * 180 : (t - T.animacion) * 180}deg)` }} />
        </Pop>
      ) : null}
      {t > T.css - 0.2 ? (
        <Pop at={T.css - 0.2} x={800} y={1080} float={5}>
          <div style={{ position: "relative" }}>
            <Clock size={210} color={CY} at={T.css - 0.2} spin={crossed ? (T.sin - T.css) * 6 : (t - T.css) * 6} />
            {crossed ? (
              <div style={{ position: "absolute", left: -20, top: -20 }}>
                <Icon d={IC.cross} size={250} color={RD} at={T.sin - 0.05} sw={10} draw={0.25} />
              </div>
            ) : null}
          </div>
        </Pop>
      ) : null}
    </Abs>
  );
};

// 5. El reloj ahora es tu scroll: el reloj se convierte en barra de scroll y mueve la demo
const ClockToScroll: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const m = ease(t, T.reloj1 + 0.15, 0.5, Easing.inOut(Easing.cubic)); // reloj → barra
  const trackTop = 470;
  const trackH = 640;
  const p = 0.5 - 0.5 * Math.cos(clamp01((t - (T.reloj1 + 0.6)) / 1.4) * Math.PI * 1.5);
  const thumbH = 150;
  const cx = 820;
  const clockY = 640;
  const thumbY = trackTop + p * (trackH - thumbH) + thumbH / 2;
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 400, top: 790, transform: `translate(-50%, -50%) scale(${sp(CUT.s5, 200, 14)}) rotate(-2deg)` }}>
        <Demo name="cover-flow" p={0.15 + 0.7 * p} w={560} h={700} color={MG} at={CUT.s5} imgW={1000} dx={-220} dy={-40} bar={false} finger={false} />
      </div>
      {/* carril */}
      <div style={{ position: "absolute", left: cx - 12, top: trackTop, width: 24, height: trackH * m, borderRadius: 12, border: `4px solid ${CY}`, boxShadow: glowBox(CY, 0.5), opacity: m }} />
      {/* reloj que se estira hasta ser el "pulgar" de la barra */}
      {m < 0.98 ? (
        <div style={{ position: "absolute", left: cx, top: clockY + (thumbY - clockY) * m, transform: `translate(-50%, -50%) scale(${(1 - 0.75 * m) * sp(CUT.s5 + 0.1, 220, 12)})`, opacity: 1 - m }}>
          <Clock size={200} color={CY} at={CUT.s5} spin={t * 6} />
        </div>
      ) : null}
      {m > 0.02 ? (
        <div style={{ position: "absolute", left: cx - 24, top: thumbY - (thumbH * m) / 2, width: 48, height: thumbH * m, borderRadius: 24, background: WH, boxShadow: glowBox(MG, 0.9), opacity: m }} />
      ) : null}
      {/* flecha de unión barra → demo */}
      {m > 0.9 ? <Wire from={[cx - 40, thumbY]} to={[690, thumbY]} at={T.reloj1 + 0.6} color={MG} bend={0} dash /> : null}
    </Abs>
  );
};

// 6. Se llama animation-timeline
const NameScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 610, top: 720, transform: `translate(-50%, -50%) scale(${sp(CUT.s6, 200, 13)}) rotate(-3deg)` }}>
        <Frame w={760} h={330} color={CY} at={CUT.s6} r={36} bg="rgba(10,4,40,0.92)">
          <div style={{ position: "absolute", left: 40, top: 54 }}>
            <CodeLine parts={[[".caja {", WH]]} at={CUT.s6 + 0.05} cps={40} size={40} />
            <CodeLine parts={[["  animation-timeline", CY], [":", WH]]} at={T.animation - 0.1} cps={22} size={52} />
            <CodeLine parts={[["}", WH]]} at={T.timeline + 0.45} cps={40} size={40} />
          </div>
        </Frame>
      </div>
      {t > T.timeline + 0.2 ? (
        <Pop at={T.timeline + 0.2} x={830} y={1040} rot={8}>
          <Icon d={IC.bolt} size={170} color={AM} at={T.timeline + 0.2} />
        </Pop>
      ) : null}
    </Abs>
  );
};

// 7. scroll(): toda la página
const ScrollFn: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = scrollP(t, CUT.s7, CUT.s8 + 0.1);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 440, top: 760, transform: `translate(-50%, -50%) scale(${sp(CUT.s7, 200, 14)}) rotate(2deg)` }}>
        <div style={{ position: "relative" }}>
          <Demo name="cover-to-fixed-header" p={p} w={560} h={680} color={CY} at={CUT.s7} imgW={600} dx={-20} dy={0} />
          {/* barra de progreso de lectura (el ejemplo típico de scroll()) */}
          <div style={{ position: "absolute", left: 6, top: 54, width: (560 - 12) * p, height: 12, background: `linear-gradient(90deg, ${MG}, ${AM})`, boxShadow: glowBox(MG, 0.5), borderRadius: 6 }} />
        </div>
      </div>
      <Pop at={T.scroll2 - 0.05} x={440} y={1205} float={4}>
        <Frame w={380} h={120} color={MG} at={T.scroll2 - 0.05} r={60}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: WH, textShadow: glowTxt(MG, 0.6) }}>scroll()</div>
        </Frame>
      </Pop>
    </Abs>
  );
};

// 8. view(): cuando algo entra en pantalla
const ViewFn: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = scrollP(t, CUT.s8, CUT.s9 + 0.1);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 640, top: 760, transform: `translate(-50%, -50%) scale(${sp(CUT.s8, 200, 14)}) rotate(-2deg)` }}>
        <Demo name="reverse-scroll" p={p} w={560} h={680} color={LI} at={CUT.s8} imgW={580} dx={-10} dy={-20} />
      </div>
      <Pop at={T.view - 0.05} x={640} y={1205} float={4}>
        <Frame w={320} h={120} color={LI} at={T.view - 0.05} r={60}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: WH, textShadow: glowTxt(LI, 0.6) }}>view()</div>
        </Frame>
      </Pop>
      {t > T.entra - 0.1 ? (
        <Pop at={T.entra - 0.1} x={930} y={560} rot={-8}>
          <Icon d={["M18 30 Q50 6 82 30 Q50 54 18 30 Z", CIRC(50, 30, 9)]} size={150} color={CY} at={T.entra - 0.1} />
        </Pop>
      ) : null}
    </Abs>
  );
};

// 9. Guárdalo + Sígueme
const Outro: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const out = ease(t, T.sigueme - 0.3, 0.3);
  const minis = ["cover-flow", "carousel-with-markers", "horizontal-section", "image-reveal"];
  return (
    <Abs style={{ inset: 0, opacity: 1 - out }}>
      {minis.map((n, k) => {
        const a = (k / minis.length) * Math.PI * 2 + t * 0.9;
        const at = CUT.s9 + k * 0.08;
        return (
          <div key={k} style={{ position: "absolute", left: 640 + Math.cos(a) * 270, top: 740 + Math.sin(a) * 210, transform: `translate(-50%, -50%) scale(${sp(at, 220, 13) * 0.45})` }}>
            <Demo name={n} p={0.5 + 0.5 * Math.sin(t * 1.5 + k)} w={420} h={420} color={[CY, MG, AM, LI][k]} at={at} imgW={n === "cover-flow" ? 560 : 440} dx={n === "cover-flow" ? -70 : -10} dy={n === "cover-flow" ? -40 : -10} bar={false} finger={false} />
          </div>
        );
      })}
      <Pop at={T.guardalo - 0.05} x={640} y={740} float={10}>
        <Icon d={IC2.bookmark} size={260} color={AM} at={T.guardalo - 0.05} fill={AM} sw={8} />
      </Pop>
    </Abs>
  );
};
const FollowEnd: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.25) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(120px)", transformOrigin: "50% 22%", filter: `drop-shadow(0 0 30px ${MG}88)` }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.8} top={560} />
    </Abs>
  );
};

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={CUT.s2} dir={1}>
      <Hook />
    </Seg>
    <Seg from={CUT.s2 + 0.05} to={CUT.s3} dir={-1}>
      <OldWay />
    </Seg>
    <Seg from={CUT.s3 + 0.05} to={CUT.s4} dir={1}>
      <Browsers />
    </Seg>
    <Seg from={CUT.s4 + 0.05} to={CUT.s5} dir={-1}>
      <CssScene />
    </Seg>
    <Seg from={CUT.s5 + 0.05} to={CUT.s6} dir={1}>
      <ClockToScroll />
    </Seg>
    <Seg from={CUT.s6 + 0.05} to={CUT.s7} dir={-1}>
      <NameScene />
    </Seg>
    <Seg from={CUT.s7 + 0.05} to={CUT.s8} dir={1}>
      <ScrollFn />
    </Seg>
    <Seg from={CUT.s8 + 0.05} to={CUT.s9} dir={-1}>
      <ViewFn />
    </Seg>
    <Seg from={CUT.s9 + 0.05} to={DURATION + 5} dir={1}>
      <Outro />
      <FollowEnd />
    </Seg>
  </>
);

// el tono del neón cambia por bloque
const HUES: { at: number; h: number }[] = [
  { at: 0, h: 0 },
  { at: CUT.s3, h: -25 },
  { at: CUT.s4, h: 25 },
  { at: CUT.s6, h: -45 },
  { at: CUT.s9, h: 0 },
];
const hueAt = (t: number) => {
  let h = 0;
  for (let i = 0; i < HUES.length; i++) {
    if (t >= HUES[i].at) {
      const prev = i > 0 ? HUES[i - 1].h : HUES[i].h;
      h = prev + (HUES[i].h - prev) * ease(t, HUES[i].at, 0.8, Easing.inOut(Easing.cubic));
    }
  }
  return h;
};

export const ScrollReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + TAIL - t) / 0.45));
  const cuts = Object.values(CUT);
  const flashes = [...cuts, T.js, T.firefox, T.sin, T.timeline, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const shakeAt = [T.pesadas + 0.2, T.firefox, T.sin].find((s) => t > s && t < s + 0.45);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.45) * 16 : 0;
  return (
    <AbsoluteFill style={{ background: "#1d0b52" }}>
      <NeonBg hue={hueAt(t)} />
      <AbsoluteFill style={{ transform: sh ? `translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : undefined }}>
        <Scenes />
      </AbsoluteFill>
      <TopWords />
      <SideMascot />
      <Abs style={{ top: 1640, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}, 0 0 30px ${MG}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: WH, letterSpacing: 1, textShadow: `0 0 12px ${MG}` }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,4,40,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,120,230,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/scroll-driven.wav")} />}
    </AbsoluteFill>
  );
};
