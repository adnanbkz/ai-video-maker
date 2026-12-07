// Vídeo: la IA que huele sin nariz (Principal Odor Map de Google / Osmo, Science 2023). 2026-11-04.
// Junta las referencias De-5BFRxkZM y DfF6HpaRgjW. Voz Emilio (ElevenLabs).
// FORMATO NUEVO (pedido por Adnan): la mascota explica desde los LATERALES y cambia de lado en cada bloque;
// el centro queda libre para escenas que no paran de moverse (cámara que deriva, barridos laterales, fotos reales con muelle).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../huele.timing.json";
import envJson from "../huele.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const INK = "#18222F";
const GOLD = "#FFC24B";
const RED = "#FF5A5F";
const GREEN = "#5EE07A";
const COFFEE = "#C9874B";
const SMOKE = "#B7B3D6";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/huele/${f}`);

export const T = {
  ia0: A("inteligencia"),
  describe: A("describe"),
  expertos: A("expertos"),
  nariz0: A("nariz", 0),
  investigadores: A("investigadores"),
  google: A("google"),
  pusieron: A("pusieron"),
  prueba: A("prueba"),
  catadores: A("catadores"),
  m400: A("400|cuatrocientas", 0),
  olido: A("olido"),
  mitad: A("mitad"),
  iaMitad: A("ia", 0),
  mejor2: A("mejor", 1),
  tipico: A("tipico"),
  pero: A("pero"),
  nariz1: A("nariz", 1),
  pues: A("pues"),
  cafe0: A("cafe", 0),
  formas0: A("formas", 0),
  respirar: A("respirar"),
  diminutas: A("diminutas"),
  nariz2: A("nariz", 2),
  s400: A("400|cuatrocientos", 1),
  sensores0: A("sensores", 0),
  encaja: A("encaja"),
  otros: A("otros"),
  llave: A("llave"),
  cerebro: A("cerebro"),
  encendido: A("encendido"),
  dibujo: A("dibujo"),
  cafe1: A("cafe", 1),
  huevo: A("huevo"),
  vale: A("vale"),
  maquina: A("maquina"),
  m5000: A("5.000|cinco"),
  perfumistas: A("perfumistas"),
  afrutada: A("afrutada"),
  mentolada: A("mentolada"),
  ahumada: A("ahumada"),
  aprendio: A("aprendio"),
  formas1: A("formas", 1),
  necesita: A("necesita|necesitan"),
  forma: A("forma"),
  con: A("con", 1),
  sensor: A("sensor"),
  barato: A("barato"),
  distingue: A("distingue"),
  cafe2: A("cafe", 2),
  vela: A("vela"),
  darias: A("darias"),
  sigueme: A("sigueme"),
};

// ---------- fondo: atardecer morado → ámbar, bokeh, humo que sube, grano ----------
const BOKEH = Array.from({ length: 24 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 14 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  // el tono cambia suave por bloques: violeta → rosa → verde azulado → ámbar
  const warm = 0.5 + 0.5 * Math.sin(t * 0.12);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1a1140 0%, #2d1b5c 30%, #4a2a6e 55%, #8a3f62 80%, #e08a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 200, top: 260 + Math.cos(t * 0.3) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}26 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 650 + Math.cos(t * 0.25) * 240, top: 900 + Math.sin(t * 0.4) * 140, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,120,170,${0.16 + 0.1 * warm}) 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 360 - 600, top: 1450 - 600, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.4) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {/* volutas de aroma que suben desenfocadas */}
      <svg width={1080} height={1920} style={{ position: "absolute", filter: "blur(30px)", opacity: 0.16 }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const x0 = 120 + i * 170;
          const y0 = 1900 - ((t * 60 + i * 300) % 2300);
          return (
            <path
              key={i}
              d={`M ${x0} ${y0 + 600} C ${x0 + 120 * Math.sin(t + i)} ${y0 + 400}, ${x0 - 140} ${y0 + 200}, ${x0 + 60 * Math.cos(t * 0.8 + i)} ${y0}`}
              stroke={i % 2 ? "#ffd1a8" : "#9ff7f2"}
              strokeWidth={40}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 24,
            top: b.y - b.r - ((t * 14 + b.ph * 40) % 260),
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

// ---------- MASCOTA EN LOS LATERALES: cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: -1, side: "R" },
  { at: T.investigadores - 0.15, side: "L" },
  { at: T.pero - 0.15, side: "R" },
  { at: T.respirar - 0.15, side: "L" },
  { at: T.cerebro - 0.15, side: "R" },
  { at: T.vale - 0.15, side: "L" },
  { at: T.aprendio - 0.15, side: "R" },
  { at: T.con - 0.15, side: "L" },
  { at: T.sigueme - 0.3, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.expertos, g: "cheer" },
  { at: T.nariz0, g: "shrug" },
  { at: T.investigadores, g: "point" },
  { at: T.m400, g: "explain" },
  { at: T.mitad, g: "cheer" },
  { at: T.pero, g: "shrug" },
  { at: T.pues, g: "point" },
  { at: T.respirar, g: "explain" },
  { at: T.encaja, g: "point" },
  { at: T.cerebro, g: "explain" },
  { at: T.huevo, g: "shrug" },
  { at: T.vale, g: "point" },
  { at: T.afrutada, g: "explain" },
  { at: T.aprendio, g: "cheer" },
  { at: T.necesita, g: "explain" },
  { at: T.con, g: "point" },
  { at: T.distingue, g: "cheer" },
  { at: T.darias, g: "shrug" },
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
    // sale por su lado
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
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [dir * 0.6, -0.25], dir, ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: x - 180, top: base - 36, width: 360, height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas
        ref={cv}
        width={W}
        height={H}
        style={{ position: "absolute", left: x - W / 2, top: base - H + 10 + bob, transform: `rotate(${lean + tilt}deg)`, transformOrigin: "50% 95%" }}
      />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["olores", "expertos", "nariz", "google", "400", "mitad", "ia", "formas", "cafe", "sensores", "llave", "cerebro", "huevo", "maquina", "5.000", "afrutada", "mentolada", "ahumada", "forma", "sensor", "vela", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Google)/.test(w.w);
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
              color: key && said ? INK : said ? CREAM : "rgba(255,248,236,0.4)",
              padding: key ? "0 14px" : 0,
              borderRadius: 14,
              background: key && said ? K.teal : "transparent",
              boxShadow: key && said ? `0 0 40px ${K.teal}88` : "none",
              textShadow: said && !key ? "0 0 30px rgba(255,180,120,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- montaje: barridos laterales en la dirección del cambio de lado ----------
const Seg: React.FC<{ from: number; to: number; dir?: 1 | -1; children: React.ReactNode }> = ({ from, to, dir = 1, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = from <= 0 ? 1 : ease(t, from - 0.05, 0.38, Easing.out(Easing.cubic));
  const pout = ease(t, to, 0.28, Easing.in(Easing.cubic));
  const x = (1 - pin) * 900 * dir - pout * 900 * dir;
  const blur = (1 - pin) * 22 + pout * 22;
  // deriva de cámara continua: nada se queda quieto
  const life = t - from;
  const drift = `translate(${Math.sin(life * 0.7) * 10}px, ${Math.cos(life * 0.55) * 8}px) rotate(${Math.sin(life * 0.4) * 0.8}deg) scale(${1 + 0.02 * clamp01(life / 5)})`;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, pin * 1.4) * (1 - pout), transform: `translateX(${x}px) ${drift}`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// foto real en tarjeta: muelle, inclinación, flota, Ken Burns dentro
const Photo: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; rot?: number; from?: [number, number]; kb?: number; radius?: number; border?: number; glow?: string; style?: React.CSSProperties }> = ({
  src,
  x,
  y,
  w,
  h,
  at,
  rot = 0,
  from = [0, 160],
  kb = 0.12,
  radius = 28,
  border = 10,
  glow,
  style,
}) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 150, 13);
  if (t < at - 0.02) return null;
  const life = Math.max(0, t - at);
  const fl = Math.sin(life * 1.8 + x * 0.01) * 8;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `translate(${(1 - p) * from[0]}px, ${(1 - p) * from[1] + fl}px) rotate(${rot * p + (1 - p) * rot * 3 + Math.sin(life * 1.2) * 1.2}deg) scale(${0.5 + 0.5 * p})`,
        opacity: clamp01(p * 2.5),
        borderRadius: radius,
        border: `${border}px solid ${CREAM}`,
        overflow: "hidden",
        boxShadow: `0 40px 90px rgba(10,5,30,0.6)${glow ? `, 0 0 70px ${glow}` : ""}`,
        background: "#222",
        ...style,
      }}
    >
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + kb * clamp01(life / 6)}) translateX(${-life * 3}px)` }} />
    </div>
  );
};

// molécula de bolas y palos: la forma es la "llave"
type MolK = "tri" | "sq" | "hex" | "dia";
const VERTS: Record<MolK, [number, number][]> = {
  tri: [[0, -1], [0.87, 0.5], [-0.87, 0.5]],
  sq: [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]],
  hex: Array.from({ length: 6 }).map((_, i) => [Math.cos((i / 6) * Math.PI * 2 - Math.PI / 2), Math.sin((i / 6) * Math.PI * 2 - Math.PI / 2)] as [number, number]),
  dia: [[0, -1.05], [0.7, 0], [0, 1.05], [-0.7, 0]],
};
const MOLC: Record<MolK, string> = { tri: GOLD, sq: RED, hex: K.teal, dia: GREEN };
const Mol: React.FC<{ k: MolK; size?: number; color?: string; spin?: number; glow?: number }> = ({ k, size = 90, color, spin = 0, glow = 0.6 }) => {
  const c = color ?? MOLC[k];
  const v = VERTS[k];
  const r = size / 2;
  const pts = v.map(([a, b]) => [r + a * r * 0.78, r + b * r * 0.78]);
  return (
    <svg width={size} height={size} style={{ overflow: "visible", transform: `rotate(${spin}deg)`, filter: `drop-shadow(0 0 ${14 * glow}px ${c})` }}>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={`${c}33`} stroke={c} strokeWidth={size * 0.07} strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={size * 0.13} fill={i === 0 ? CREAM : c} stroke={INK} strokeWidth={size * 0.035} />
      ))}
    </svg>
  );
};

// receptor del olfato: copa con el hueco de una forma
const Receptor: React.FC<{ k: MolK; w?: number; lit?: number; bad?: number }> = ({ k, w = 110, lit = 0, bad = 0 }) => {
  const h = w * 1.25;
  const v = VERTS[k];
  const r = w * 0.32;
  const cx = w / 2;
  const cy = w * 0.36;
  const pts = v.map(([a, b]) => [cx + a * r, cy + b * r]);
  const col = bad > 0 ? RED : lit > 0 ? GOLD : "rgba(255,248,236,0.75)";
  return (
    <svg width={w} height={h} style={{ overflow: "visible", filter: lit > 0 ? `drop-shadow(0 0 ${30 * lit}px ${GOLD})` : bad > 0 ? `drop-shadow(0 0 ${24 * bad}px ${RED})` : undefined }}>
      <path d={`M ${w * 0.08} ${h * 0.12} L ${w * 0.08} ${h * 0.95} L ${w * 0.92} ${h * 0.95} L ${w * 0.92} ${h * 0.12}`} fill={lit > 0 ? `rgba(255,194,75,${0.3 * lit})` : "rgba(255,248,236,0.06)"} stroke={col} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={col} strokeWidth={5} strokeDasharray="10 7" />
      <line x1={w * 0.5} y1={h * 0.95} x2={w * 0.5} y2={h * 1.2} stroke={col} strokeWidth={5} />
    </svg>
  );
};

// chip de IA
const Chip: React.FC<{ size?: number; pulse?: number }> = ({ size = 260, pulse = 0 }) => {
  const { t } = useT();
  const g = 0.6 + 0.4 * Math.sin(t * 4) + pulse;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${30 * g}px ${K.teal})` }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <g key={i} stroke={K.teal} strokeWidth={6} strokeLinecap="round">
          <line x1={50 + i * 25} y1={10} x2={50 + i * 25} y2={34} />
          <line x1={50 + i * 25} y1={166} x2={50 + i * 25} y2={190} />
          <line x1={10} y1={50 + i * 25} x2={34} y2={50 + i * 25} />
          <line x1={166} y1={50 + i * 25} x2={190} y2={50 + i * 25} />
        </g>
      ))}
      <rect x={34} y={34} width={132} height={132} rx={22} fill="#0f1a2b" stroke={K.teal} strokeWidth={7} />
      <rect x={52} y={52} width={96} height={96} rx={14} fill={`${K.teal}22`} stroke={`${K.teal}88`} strokeWidth={3} />
      <text x={100} y={118} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill={CREAM}>
        IA
      </text>
    </svg>
  );
};

const Stamp: React.FC<{ at: number; x: number; y: number; size?: number }> = ({ at, x, y, size = 260 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 12);
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${2.2 - 1.2 * p}) rotate(-12deg)`, opacity: clamp01(p * 3), filter: `drop-shadow(0 0 30px ${RED})` }}>
      <circle cx={size / 2} cy={size / 2} r={size * 0.42} fill="none" stroke={RED} strokeWidth={size * 0.07} />
      <line x1={size * 0.2} y1={size * 0.8} x2={size * 0.8} y2={size * 0.2} stroke={RED} strokeWidth={size * 0.07} strokeLinecap="round" />
    </svg>
  );
};

const Check: React.FC<{ size?: number; color?: string }> = ({ size = 90, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 16px ${color})` }}>
    <circle cx={50} cy={50} r={46} fill={color} stroke={INK} strokeWidth={6} />
    <path d="M 27 52 L 44 68 L 74 34" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Pop: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; rot?: number; stiff?: number }> = ({ at, x, y, children, rot = 0, stiff = 220 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02) return null;
  const p = sp(at, stiff, 12);
  const life = t - at;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${p}) rotate(${rot + Math.sin(life * 2) * 3}deg) translateY(${Math.sin(life * 2.2) * 6}px)`, opacity: clamp01(p * 3) }}>{children}</div>
  );
};

// olor dibujado: volutas que suben de un punto
const Aroma: React.FC<{ x: number; y: number; color?: string; from?: number; n?: number; h?: number }> = ({ x, y, color = CREAM, from = 0, n = 3, h = 260 }) => {
  const { t } = useT();
  if (t < from) return null;
  return (
    <svg width={400} height={h + 60} style={{ position: "absolute", left: x - 200, top: y - h - 30, overflow: "visible" }}>
      {Array.from({ length: n }).map((_, i) => {
        const q = ((t - from) * 0.7 + i / n) % 1;
        const yy = h + 20 - q * h;
        const xx = 200 + (i - (n - 1) / 2) * 50;
        const wob = Math.sin((t - from) * 3 + i) * 22;
        return (
          <path
            key={i}
            d={`M ${xx} ${yy + 80} C ${xx + wob} ${yy + 50}, ${xx - wob} ${yy + 30}, ${xx + wob * 0.5} ${yy}`}
            stroke={color}
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            opacity={Math.sin(q * Math.PI) * 0.9}
          />
        );
      })}
    </svg>
  );
};

// ================= ESCENAS =================

// 1. Gancho: el órgano de perfumista, una IA que huele… sin nariz
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pc = sp(T.describe - 0.2, 160, 12);
  return (
    <Abs style={{ inset: 0 }}>
      <Photo src={ref("organo.jpg")} x={470} y={720} w={760} h={560} at={0.05} rot={-4} from={[-500, 0]} kb={0.25} />
      <Photo src={ref("perfumes.jpg")} x={300} y={1080} w={360} h={360} at={T.expertos - 0.1} rot={-9} from={[-300, 300]} glow="rgba(255,200,120,0.4)" />
      {/* el chip "huele": las volutas entran en él */}
      <div style={{ position: "absolute", left: 640 - 130, top: 960 - 130, transform: `scale(${pc}) rotate(${(1 - pc) * 90}deg)` }}>
        <Chip size={260} />
      </div>
      <Aroma x={560} y={940} color="#ffd9b0" from={T.describe} n={4} h={300} />
      <Sparks at={T.describe} x={640} y={960} color={K.teal} />
      <Pop at={T.nariz0 - 0.1} x={800} y={640}>
        <div style={{ width: 230, height: 230, borderRadius: "50%", overflow: "hidden", border: `9px solid ${CREAM}`, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
          <Img src={ref("nariz.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </Pop>
      <Stamp at={T.nariz0 + 0.15} x={800} y={640} size={270} />
    </Abs>
  );
};

// 2. Retraso #1: Google la enfrenta a catadores, 400 moléculas, 53 %
const Person: React.FC<{ c?: string; sniff?: number }> = ({ c = "#2a1d4a", sniff = 0 }) => (
  <svg width={110} height={170} viewBox="0 0 110 170" style={{ overflow: "visible" }}>
    <circle cx={55} cy={45} r={32} fill={c} stroke="#ffcf9c" strokeWidth={4} />
    <path d="M 10 170 Q 10 92 55 88 Q 100 92 100 170 Z" fill={c} stroke="#ffcf9c" strokeWidth={4} />
    <path d={`M 82 40 q 14 -12 6 -26`} stroke={CREAM} strokeWidth={4} fill="none" opacity={sniff} strokeLinecap="round" />
    <path d={`M 92 52 q 16 -10 12 -26`} stroke={CREAM} strokeWidth={4} fill="none" opacity={sniff * 0.7} strokeLinecap="round" />
  </svg>
);
const Test: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const grid = t > T.m400 - 0.1;
  const showVs = !grid || t < T.m400 + 0.4;
  const vsOut = ease(t, T.m400 - 0.1, 0.4);
  const gIn = sp(T.m400 - 0.1, 160, 14);
  const won = ease(t, T.mitad - 0.1, 1.2, Easing.inOut(Easing.cubic));
  const num = Math.round(53 * won);
  return (
    <Abs style={{ inset: 0 }}>
      {/* Google arriba */}
      <Abs style={{ inset: 0, opacity: 1 - ease(t, T.m400 - 0.2, 0.3), transform: `translateY(${-ease(t, T.m400 - 0.2, 0.3) * 200}px)` }}>
      <Photo src={ref("googleplex.jpg")} x={700} y={560} w={520} h={330} at={T.investigadores - 0.05} rot={4} from={[500, 0]} kb={0.2} />
        <Pop at={T.google - 0.1} x={640} y={420} rot={-4}>
        <div style={{ background: CREAM, borderRadius: 34, padding: "22px 40px", border: `6px solid ${INK}`, boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
        <Img src={ref("google_logo.png")} style={{ height: 96, display: "block" }} />
        </div>
      </Pop>
      </Abs>
      {showVs ? (
        <Abs style={{ inset: 0, opacity: 1 - vsOut, transform: `scale(${1 - 0.3 * vsOut})` }}>
          {/* catadores a la derecha (la mascota está a la izquierda) */}
          {[0, 1, 2].map((i) => (
            <Pop key={i} at={T.catadores - 0.1 + i * 0.12} x={680 + i * 140} y={1010 + (i % 2) * 30}>
              <div style={{ transform: "scale(1.3)" }}><Person c={["#3b2466", "#55306f", "#2d2a5e"][i]} sniff={0.5 + 0.5 * Math.sin(t * 6 + i)} /></div>
            </Pop>
          ))}
          <Pop at={T.catadores - 0.2} x={820} y={1150}>
            <div style={{ width: 440, height: 16, borderRadius: 8, background: "linear-gradient(90deg, #ffcf9c, #ff9a7a)", boxShadow: "0 0 30px rgba(255,180,120,0.6)" }} />
          </Pop>
          <Pop at={T.pusieron} x={530} y={1010}>
            <Chip size={280} />
          </Pop>
          <Pop at={T.prueba} x={600} y={860}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: GOLD, textShadow: "0 0 30px rgba(255,190,80,0.8), 0 6px 0 #3b1d10" }}>VS</div>
          </Pop>
        </Abs>
      ) : null}
      {grid ? (
        <Abs style={{ left: 670 - 300, top: 510, width: 600, height: 600, transform: `scale(${(0.6 + 0.4 * gIn) * 1.1}) rotate(${(1 - gIn) * -10}deg)`, opacity: clamp01(gIn * 2) }}>
          {Array.from({ length: 400 }).map((_, k) => {
            const r = Math.floor(k / 20);
            const c = k % 20;
            const appear = ease(t, T.m400 + (r + c) * 0.025, 0.25);
            const isWin = k < 212;
            const lit = isWin ? clamp01(won * 400 / 212 - k / 212 * 1.0 + 0.0) : 0;
            const on = isWin && won * 212 > k;
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: c * 30,
                  top: r * 30,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  background: on ? K.teal : "rgba(255,248,236,0.28)",
                  boxShadow: on ? `0 0 14px ${K.teal}` : "none",
                  transform: `scale(${appear * (on ? 1.15 : 1)})`,
                  opacity: lit >= 0 ? 1 : 1,
                }}
              />
            );
          })}
        </Abs>
      ) : null}
      {t > T.mitad - 0.1 ? (
        <Pop at={T.mitad - 0.1} x={670} y={1240}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: CREAM, letterSpacing: -4, textShadow: `0 0 40px ${K.teal}, 0 8px 0 ${INK}` }}>{num}%</div>
          </div>
        </Pop>
      ) : null}
      {t > T.mejor2 - 0.1 ? (
        <Pop at={T.mejor2 - 0.1} x={930} y={1230} rot={8}>
          <Chip size={150} pulse={0.5} />
        </Pop>
      ) : null}
      <Burst at={T.mitad} x={670} y={810} color={K.teal} r={500} />
    </Abs>
  );
};

// 3. Re-gancho: ¿cómo huele sin nariz? Tú no hueles el café: hueles FORMAS
const ReHook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.pero - 0.1, 200, 10);
  const qOut = ease(t, T.pues - 0.1, 0.3);
  const toShapes = ease(t, T.formas0 - 0.15, 0.5);
  return (
    <Abs style={{ inset: 0 }}>
      {qOut < 1 ? (
        <Abs style={{ left: 360, top: 600, opacity: 1 - qOut, transform: `scale(${q * (1 - qOut * 0.5)}) rotate(${Math.sin(t * 5) * 6}deg)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 420, color: GOLD, lineHeight: 1, textShadow: `0 0 60px rgba(255,190,80,0.7), 0 14px 0 #3b1d10` }}>?</div>
        </Abs>
      ) : null}
      {qOut < 1 ? (
        <Pop at={T.nariz1 - 0.1} x={300} y={1000}>
          <div style={{ width: 200, height: 200, borderRadius: "50%", overflow: "hidden", border: `8px solid ${CREAM}`, opacity: 1 - qOut }}>
            <Img src={ref("nariz.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </Pop>
      ) : null}
      {t > T.pues - 0.1 ? (
        <>
          <Photo src={ref("cafe.jpg")} x={470} y={1010} w={620} h={440} at={T.cafe0 - 0.25} rot={3} from={[0, 500]} kb={0.2} glow="rgba(255,190,120,0.35)" />
          {/* el vapor del café se convierte en formas */}
          {Array.from({ length: 12 }).map((_, i) => {
            const life = t - (T.cafe0 + i * 0.06);
            if (life < 0) return null;
            const yy = 820 - ((life * 140 + i * 40) % 520);
            const xx = 300 + (i % 6) * 70 + Math.sin(life * 2 + i) * 30;
            const k = (["tri", "sq", "hex", "dia"] as MolK[])[i % 4];
            const o = Math.sin(clamp01((820 - yy) / 520) * Math.PI);
            return (
              <div key={i} style={{ position: "absolute", left: xx - 40, top: yy - 40, opacity: o }}>
                <div style={{ position: "absolute", width: 80, height: 80, borderRadius: 40, background: "rgba(255,240,220,0.5)", filter: "blur(12px)", opacity: 1 - toShapes }} />
                <div style={{ transform: `scale(${toShapes})` }}>
                  <Mol k={k} size={80} spin={life * 60} />
                </div>
              </div>
            );
          })}
        </>
      ) : null}
      <Burst at={T.formas0} x={470} y={600} color={GOLD} r={520} />
    </Abs>
  );
};

// 4. Dentro de la nariz: 400 tipos de sensores, cada molécula encaja como una llave
const ROW: MolK[] = ["tri", "sq", "hex", "dia", "tri", "hex", "sq", "dia", "hex", "tri", "dia", "sq"];
const Nose: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const dive = ease(t, T.respirar - 0.1, 1.0, Easing.inOut(Easing.cubic));
  const rowIn = sp(T.diminutas, 140, 15);
  const scroll = t > T.s400 && t < T.encaja - 0.3 ? (t - T.s400) * 300 : 0;
  // molécula buena (triángulo) entra en su receptor; la mala (cuadrado) rebota
  const goodP = ease(t, T.encaja - 0.1, 0.7, Easing.inOut(Easing.cubic));
  const badP = ease(t, T.otros - 0.15, 0.5, Easing.inOut(Easing.cubic));
  const badBack = ease(t, T.otros + 0.35, 0.4, Easing.out(Easing.cubic));
  const fitLit = t > T.encaja + 0.6 ? 1 : 0;
  const rowY = 980;
  return (
    <Abs style={{ inset: 0 }}>
      {/* zoom dentro de la nariz */}
      {dive < 1 ? (
        <div style={{ position: "absolute", left: 640 - 210, top: 740 - 210, width: 420, height: 420, borderRadius: "50%", overflow: "hidden", border: `10px solid ${CREAM}`, transform: `scale(${1 + dive * 5})`, opacity: 1 - dive, boxShadow: "0 40px 90px rgba(0,0,0,0.5)" }}>
          <Img src={ref("nariz.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ) : null}
      {/* cavidad: techo rosado */}
      <div style={{ position: "absolute", left: -40, right: -40, top: rowY - 360, height: 300, opacity: dive, background: "radial-gradient(ellipse at 50% 0%, rgba(255,130,150,0.45), transparent 70%)", filter: "blur(10px)" }} />
      <Abs style={{ left: 0, top: rowY - 70, width: 1080, height: 240, overflow: "hidden", opacity: clamp01(rowIn * 2) }}>
        <Abs style={{ left: 330 - (scroll % (12 * 150)) - 355, top: 0, display: "flex", gap: 20, transform: `translateY(${(1 - rowIn) * 120}px)` }}>
          {Array.from({ length: 36 }).map((_, i) => {
            const k = ROW[i % 12];
            const isGood = i === 2 && scroll === 0; // hex → no; usamos la del índice 4 abajo
            const lit = i === 4 && fitLit && scroll === 0 ? 1 : 0;
            return <Receptor key={i} k={i === 4 ? "tri" : k} w={130} lit={lit || (isGood ? 0 : 0)} bad={i === 5 && badP > 0.95 && badBack < 0.6 && scroll === 0 ? 1 : 0} />;
          })}
        </Abs>
      </Abs>
      {/* moléculas que flotan hacia arriba */}
      {t < T.encaja - 0.2
        ? Array.from({ length: 9 }).map((_, i) => {
            const life = t - T.respirar - i * 0.15;
            if (life < 0) return null;
            const yy = 1450 - ((life * 170) % 600);
            const xx = 380 + (i % 5) * 140 + Math.sin(life * 2.5 + i) * 30;
            return (
              <div key={i} style={{ position: "absolute", left: xx - 35, top: yy - 35, opacity: 0.9 }}>
                <Mol k={ROW[i]} size={70} spin={life * 80} />
              </div>
            );
          })
        : null}
      {/* la llave buena */}
      {t > T.encaja - 0.25 ? (
        <div style={{ position: "absolute", left: -25 + 4 * 150 + 65 - 38, top: 1380 - goodP * (1380 - (rowY - 70 + 40)) - 38 }}>
          <Mol k="tri" size={76} spin={(1 - goodP) * 240} glow={fitLit ? 1.4 : 0.6} />
        </div>
      ) : null}
      {t > T.otros - 0.2 ? (
        <div style={{ position: "absolute", left: -25 + 5 * 150 + 65 - 36 + badBack * 160, top: 1380 - badP * (1380 - (rowY - 70 + 140)) + badBack * 260 - 36, opacity: 1 - badBack * 0.6 }}>
          <Mol k="sq" size={72} spin={badBack * 200} />
        </div>
      ) : null}
      {fitLit ? <Burst at={T.encaja + 0.6} x={-25 + 4 * 150 + 65} y={rowY} color={GOLD} r={300} /> : null}
      {t > T.otros + 0.3 ? (
        <Pop at={T.otros + 0.3} x={-25 + 5 * 150 + 65} y={rowY - 150}>
          <svg width={70} height={70}>
            <path d="M 12 12 L 58 58 M 58 12 L 12 58" stroke={RED} strokeWidth={13} strokeLinecap="round" />
          </svg>
        </Pop>
      ) : null}
      {/* "como una llave" */}
      <Pop at={T.llave - 0.1} x={640} y={640} rot={-10}>
        <svg width={360} height={166} viewBox="0 0 260 120" style={{ filter: `drop-shadow(0 0 20px ${GOLD})` }}>
          <circle cx={52} cy={60} r={40} fill="none" stroke={GOLD} strokeWidth={16} />
          <path d="M 92 60 L 240 60 M 200 60 L 200 92 M 228 60 L 228 84" stroke={GOLD} strokeWidth={16} strokeLinecap="round" />
        </svg>
      </Pop>
    </Abs>
  );
};

// 5. Cerebro: patrón de sensores encendidos = café / huevo podrido
const PAT_CAFE = [1, 0, 1, 1, 0, 0, 1, 0];
const PAT_HUEVO = [0, 1, 0, 0, 1, 1, 0, 1];
const Bits: React.FC<{ pat: number[]; at: number; color: string }> = ({ pat, at, color }) => {
  const { t } = useT();
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {pat.map((b, i) => {
        const on = b && t > at + i * 0.05;
        return <div key={i} style={{ width: 52, height: 52, borderRadius: 12, border: `5px solid ${on ? color : "rgba(255,248,236,0.4)"}`, background: on ? color : "rgba(255,248,236,0.06)", boxShadow: on ? `0 0 26px ${color}` : "none" }} />;
      })}
    </div>
  );
};
const Brain: React.FC<{ glow: number }> = ({ glow }) => {
  const { t } = useT();
  return (
    <svg width={380} height={290} viewBox="0 0 380 290" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${20 + 30 * glow}px rgba(255,140,190,0.8))` }}>
      <path
        d="M 190 40 C 150 0, 80 10, 75 60 C 25 65, 10 120, 40 150 C 10 190, 50 245, 100 235 C 120 275, 180 280, 190 245 C 200 280, 260 275, 280 235 C 330 245, 370 190, 340 150 C 370 120, 355 65, 305 60 C 300 10, 230 0, 190 40 Z"
        fill="#ff9cc2"
        stroke={INK}
        strokeWidth={9}
      />
      <path d="M 190 40 L 190 245 M 90 110 C 130 100, 140 140, 120 160 M 290 110 C 250 100, 240 140, 260 160 M 70 190 C 110 180, 130 200, 150 215 M 310 190 C 270 180, 250 200, 230 215" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2 + t * 2;
        return <circle key={i} cx={190 + Math.cos(a) * 130} cy={140 + Math.sin(a) * 90} r={7} fill={CREAM} opacity={glow * (0.5 + 0.5 * Math.sin(t * 8 + i))} />;
      })}
    </svg>
  );
};
const BrainScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const b = sp(T.cerebro - 0.15, 170, 12);
  const glow = clamp01((t - T.encendido) * 2);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 420 - 190, top: 430, transform: `scale(${b * 1.05}) rotate(${Math.sin(t * 1.5) * 3}deg)` }}>
        <Brain glow={glow} />
      </div>
      {/* señales que suben de los sensores al cerebro */}
      {t > T.encendido - 0.3
        ? Array.from({ length: 6 }).map((_, i) => {
            const q = ((t - T.encendido) * 1.2 + i / 6) % 1;
            return <div key={i} style={{ position: "absolute", left: 400 + i * 60 - 8, top: 800 - q * 120, width: 16, height: 16, borderRadius: 8, background: GOLD, boxShadow: `0 0 18px ${GOLD}`, opacity: Math.sin(q * Math.PI) }} />;
          })
        : null}
      <Pop at={T.cerebro + 0.1} x={560} y={830}>
        <Bits pat={PAT_CAFE} at={T.encendido - 0.2} color={GOLD} />
      </Pop>
      <Photo src={ref("cafe.jpg")} x={175} y={830} w={230} h={180} at={T.cafe1 - 0.15} rot={-7} from={[-400, 0]} glow="rgba(255,190,120,0.5)" />
      <Pop at={T.huevo - 0.15} x={560} y={990}>
        <Bits pat={PAT_HUEVO} at={T.huevo - 0.1} color={GREEN} />
      </Pop>
      <Photo src={ref("huevo.png")} x={175} y={1010} w={230} h={180} at={T.huevo - 0.1} rot={6} from={[-400, 100]} glow="rgba(120,255,140,0.4)" />
      {t > T.huevo + 0.2 ? (
        <Pop at={T.huevo + 0.2} x={175} y={1150}>
          <svg width={90} height={90} viewBox="0 0 90 90">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${20 + i * 22} 80 q 14 -20 0 -40 q -14 -20 0 -36`} stroke={GREEN} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} />
            ))}
          </svg>
        </Pop>
      ) : null}
    </Abs>
  );
};

// 6. ¿Y la máquina? 5.000 moléculas descritas por perfumistas
const Machine: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const c = sp(T.maquina - 0.15, 200, 11);
  const count = Math.round(5000 * ease(t, T.m5000 - 0.1, 1.4, Easing.out(Easing.cubic)));
  const CARDS = [
    { src: "fresa.jpg", at: T.afrutada, x: 300, y: 1130, rot: -8, col: RED },
    { src: "menta.jpg", at: T.mentolada, x: 600, y: 1210, rot: 4, col: GREEN },
    { src: "humo.jpg", at: T.ahumada, x: 880, y: 1110, rot: 9, col: SMOKE },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 640 - 150, top: 640 - 150, transform: `scale(${c}) rotate(${(1 - c) * -120}deg)` }}>
        <Chip size={300} pulse={t > T.m5000 ? 0.6 : 0} />
      </div>
      <Sparks at={T.maquina} x={640} y={640} color={K.teal} n={18} />
      {/* lluvia de moléculas que entran en el chip */}
      {t > T.m5000 - 0.2
        ? Array.from({ length: 26 }).map((_, i) => {
            const life = t - T.m5000 - i * 0.07;
            if (life < 0) return null;
            const q = (life * 0.9) % 1;
            const a = rnd(i) * Math.PI * 2;
            const R = 620 * (1 - q);
            const k = (["tri", "sq", "hex", "dia"] as MolK[])[i % 4];
            return (
              <div key={i} style={{ position: "absolute", left: 640 + Math.cos(a) * R - 26, top: 640 + Math.sin(a) * R * 0.8 - 26, opacity: Math.sin(q * Math.PI), transform: `scale(${0.5 + 0.6 * (1 - q)})` }}>
                <Mol k={k} size={52} spin={life * 200} />
              </div>
            );
          })
        : null}
      {t > T.m5000 - 0.1 ? (
        <Pop at={T.m5000 - 0.1} x={640} y={890}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: CREAM, letterSpacing: -3, textShadow: `0 0 40px ${K.teal}, 0 8px 0 ${INK}` }}>{count >= 1000 ? `${Math.floor(count / 1000)}.${String(count % 1000).padStart(3, "0")}` : count}</div>
        </Pop>
      ) : null}
      <Photo src={ref("organo_grasse.jpg")} x={900} y={560} w={230} h={290} at={T.perfumistas - 0.15} rot={8} from={[300, -200]} />
      {CARDS.map((cd, i) => (
        <React.Fragment key={i}>
          <Photo src={ref(cd.src)} x={cd.x} y={cd.y} w={260} h={230} at={cd.at - 0.12} rot={cd.rot} from={[0, 500]} glow={`${cd.col}88`} />
          <Burst at={cd.at} x={cd.x} y={cd.y} color={cd.col} r={220} />
        </React.Fragment>
      ))}
    </Abs>
  );
};

// 7. La IA aprende qué formas huelen a qué: mapa de olores, no necesita nariz
const CLUSTERS = [
  { x: 330, y: 620, col: RED, k: "tri" as MolK },
  { x: 720, y: 560, col: GREEN, k: "dia" as MolK },
  { x: 560, y: 1040, col: SMOKE, k: "hex" as MolK },
];
const OdorMap: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const m = sp(T.aprendio - 0.1, 140, 14);
  const sort = ease(t, T.formas1 - 0.1, 1.4, Easing.inOut(Easing.cubic));
  const showMol = t > T.necesita - 0.15;
  const molP = sp(T.necesita - 0.15, 170, 13);
  const scan = ((t - T.forma) * 1.2) % 1;
  return (
    <Abs style={{ inset: 0 }}>
      {/* puntos que se ordenan por olor: el "mapa de olores" */}
      <Abs style={{ inset: 0, opacity: clamp01(m * 2) * (showMol ? 0.45 : 1) }}>
        {Array.from({ length: 60 }).map((_, i) => {
          const cl = CLUSTERS[i % 3];
          const x0 = 140 + rnd(i + 11) * 800;
          const y0 = 440 + rnd(i + 37) * 760;
          const a = rnd(i + 5) * Math.PI * 2;
          const rr = 30 + rnd(i + 9) * 110;
          const x1 = cl.x + Math.cos(a) * rr;
          const y1 = cl.y + Math.sin(a) * rr * 0.8;
          const x = x0 + (x1 - x0) * sort + Math.sin(t * 2 + i) * 5;
          const y = y0 + (y1 - y0) * sort + Math.cos(t * 1.7 + i) * 5;
          return <div key={i} style={{ position: "absolute", left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 11, background: sort > 0.5 ? cl.col : CREAM, opacity: 0.85, boxShadow: `0 0 ${12 * sort}px ${cl.col}`, transform: `scale(${m})` }} />;
        })}
        {CLUSTERS.map((cl, i) => (
          <div key={i} style={{ position: "absolute", left: cl.x - 45, top: cl.y - 45, opacity: sort, transform: `scale(${sort})` }}>
            <Mol k={cl.k} size={90} color={cl.col} spin={t * 30} />
          </div>
        ))}
      </Abs>
      {/* la molécula de la vainilla: le basta con ver su forma */}
      {showMol ? (
        <div style={{ position: "absolute", left: 560 - 260, top: 760 - 270, width: 520, height: 540, transform: `scale(${molP}) rotate(${Math.sin(t * 0.8) * 8}deg)`, opacity: clamp01(molP * 2) }}>
          <div style={{ position: "absolute", inset: -40, borderRadius: "50%", background: "radial-gradient(circle, rgba(10,8,30,0.85) 0%, rgba(10,8,30,0.6) 50%, transparent 72%)" }} />
          <Img src={ref("vainillina3d.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "screen" }} />
          {t > T.forma - 0.1 ? <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 8, background: K.teal, boxShadow: `0 0 30px ${K.teal}`, opacity: 0.85 }} /> : null}
        </div>
      ) : null}
      {showMol ? (
        <>
          <Pop at={T.necesita} x={220} y={480}>
            <div style={{ width: 170, height: 170, borderRadius: "50%", overflow: "hidden", border: `7px solid ${CREAM}` }}>
              <Img src={ref("nariz.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </Pop>
          <Stamp at={T.necesita + 0.25} x={220} y={480} size={200} />
        </>
      ) : null}
      {t > T.forma - 0.1 ? (
        <Pop at={T.forma - 0.1} x={880} y={1080}>
          <Check size={120} />
        </Pop>
      ) : null}
    </Abs>
  );
};

// 8. Un sensor de gases barato ya distingue tu café de una vela
const SensorScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const scr = sp(T.distingue - 0.4, 150, 14);
  const draw = ease(t, T.distingue - 0.3, 1.6, Easing.inOut(Easing.cubic));
  const pts = Array.from({ length: 61 }).map((_, i) => {
    const x = i * 8;
    const bump = i > 30 ? Math.min(1, (i - 30) / 6) : 0;
    const y = 120 - Math.sin(i * 0.5) * 10 - bump * 70 - (i > 30 ? Math.sin(i * 0.8) * 8 : 0);
    return [x, y];
  });
  const n = Math.max(2, Math.floor(draw * pts.length));
  const path = pts.slice(0, n).map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  return (
    <Abs style={{ inset: 0 }}>
      <Photo src={ref("sensor2.jpg")} x={640} y={630} w={400} h={480} at={T.sensor - 0.15} rot={6} from={[500, 0]} glow={`${K.teal}66`} />
      {t > T.barato - 0.1 ? (
        <Pop at={T.barato - 0.1} x={900} y={430} rot={14}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: GOLD, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: INK, boxShadow: "0 0 40px rgba(255,194,75,0.8)" }}>€</div>
        </Pop>
      ) : null}
      {/* pantalla con la lectura del sensor */}
      {t > T.distingue - 0.45 ? (
        <div style={{ position: "absolute", left: 640 - 280, top: 1010, width: 560, height: 300, borderRadius: 30, background: "rgba(12,14,30,0.88)", border: `5px solid ${K.teal}88`, boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 50px ${K.teal}33`, transform: `scale(${scr})`, opacity: clamp01(scr * 2) }}>
          <svg width={500} height={200} style={{ position: "absolute", left: 30, top: 60, overflow: "visible" }}>
            <path d={path} stroke={draw > 0.5 ? GOLD : COFFEE} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />
          </svg>
        </div>
      ) : null}
      <Photo src={ref("cafe.jpg")} x={400} y={930} w={220} h={180} at={T.cafe2 - 0.1} rot={-8} from={[-300, 0]} radius={22} border={8} />
      <Photo src={ref("vela.jpg")} x={800} y={900} w={180} h={220} at={T.vela - 0.1} rot={8} from={[300, 0]} radius={22} border={8} />
      {t > T.cafe2 + 0.25 ? (
        <Pop at={T.cafe2 + 0.25} x={490} y={860}>
          <Check size={80} />
        </Pop>
      ) : null}
      {t > T.vela + 0.25 ? (
        <Pop at={T.vela + 0.25} x={880} y={820}>
          <Check size={80} />
        </Pop>
      ) : null}
    </Abs>
  );
};

// 9. Cierre: ¿qué le darías a oler tú? + Sígueme
const Outro: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.darias - 0.25, 180, 12);
  const out = ease(t, T.sigueme - 0.3, 0.3);
  const IMGS = ["cafe.jpg", "fresa.jpg", "menta.jpg", "vela.jpg", "perfumes.jpg", "vainilla.jpg"];
  return (
    <Abs style={{ inset: 0, opacity: 1 - out }}>
      {IMGS.map((f, i) => {
        const a = (i / IMGS.length) * Math.PI * 2 + t * 0.9;
        return (
          <div key={f} style={{ position: "absolute", left: 540 + Math.cos(a) * 330 - 80, top: 780 + Math.sin(a) * 260 - 80, width: 160, height: 160, borderRadius: 30, overflow: "hidden", border: `7px solid ${CREAM}`, transform: `scale(${p}) rotate(${Math.sin(t + i) * 8}deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
            <Img src={ref(f)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 540 - 90, top: 680, transform: `scale(${p}) rotate(${Math.sin(t * 4) * 6}deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 220, color: GOLD, lineHeight: 1, textShadow: `0 0 50px rgba(255,190,80,0.7), 0 10px 0 #3b1d10` }}>?</div>
    </Abs>
  );
};
const Phone: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.25) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(120px)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.8} top={560} />
    </Abs>
  );
};

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={T.investigadores - 0.15} dir={1}>
      <Hook />
    </Seg>
    <Seg from={T.investigadores - 0.1} to={T.pero - 0.15} dir={-1}>
      <Test />
    </Seg>
    <Seg from={T.pero - 0.1} to={T.respirar - 0.15} dir={1}>
      <ReHook />
    </Seg>
    <Seg from={T.respirar - 0.1} to={T.cerebro - 0.15} dir={-1}>
      <Nose />
    </Seg>
    <Seg from={T.cerebro - 0.1} to={T.vale - 0.15} dir={1}>
      <BrainScene />
    </Seg>
    <Seg from={T.vale - 0.1} to={T.aprendio - 0.15} dir={-1}>
      <Machine />
    </Seg>
    <Seg from={T.aprendio - 0.1} to={T.con - 0.15} dir={1}>
      <OdorMap />
    </Seg>
    <Seg from={T.con - 0.1} to={T.darias - 0.3} dir={-1}>
      <SensorScene />
    </Seg>
    <Seg from={T.darias - 0.25} to={DURATION + 5} dir={1}>
      <Outro />
      <Phone />
    </Seg>
  </>
);

export const HueleReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const cuts = [T.investigadores, T.pero, T.respirar, T.cerebro, T.vale, T.aprendio, T.con, T.darias];
  const flashes = [...cuts, T.nariz0, T.mitad, T.formas0, T.encaja, T.m5000, T.forma, T.distingue, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const shakeAt = [T.pero, T.formas0, T.nariz0].find((s) => t > s && t < s + 0.45);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.45) * 16 : 0;
  return (
    <AbsoluteFill style={{ background: "#1b1240" }}>
      <DuskBg />
      <AbsoluteFill style={{ transform: sh ? `translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : undefined }}>
        <Scenes />
      </AbsoluteFill>
      <TopWords />
      <SideMascot />
      <Abs style={{ top: 1640, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/huele.wav")} />}
    </AbsoluteFill>
  );
};
