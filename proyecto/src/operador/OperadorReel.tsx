// Vídeo: estado de operador en Google Play (2026-11-05). Fuente: support.google.com/googleplay/android-developer/answer/17594752
// Voz Emilio (ElevenLabs). Formato laterales (plantilla src/huele/): la mascota explica desde los lados y cambia en cada bloque.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../operador.timing.json";
import envJson from "../operador.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
// cola extra al final para dejar leer "Comenta OPERADOR" con el móvil de seguir
export const DURATION = timing.duration + 1.8;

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
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/operador/${f}`);

export const T = {
  perder: A("perder"),
  google1: A("google", 1),
  desarrolladores: A("desarrolladores"),
  estado: A("estado"),
  operador0: A("operador", 0),
  igual: A("igual"),
  publiques: A("publiques"),
  app0: A("app"),
  cien: A("100|cien"),
  pero: A("pero"),
  narices: A("narices"),
  ganas0: A("ganas", 0),
  dinero: A("dinero"),
  anuncios: A("anuncios"),
  compras: A("compras"),
  suscripciones: A("suscripciones"),
  eres0: A("eres", 0),
  hobby: A("hobby"),
  nada0: A("nada", 0),
  noOp: A("operador", 2),
  cambia: A("cambia"),
  operador3: A("operador", 3),
  usuarios: A("usuarios"),
  derechos: A("derechos"),
  avisa: A("avisa"),
  contigo: A("contigo"),
  ojo: A("ojo"),
  personal: A("personal"),
  telefono: A("telefono"),
  direccion: A("direccion"),
  dices: A("dices"),
  esconderlos: A("esconderlos"),
  mientes: A("mientes"),
  cerrarte: A("cerrarte"),
  haces1: A("haces", 1),
  uno: A("1|uno"),
  febrero: A("febrero"),
  y2027: A("2027"),
  bloquear: A("bloquear"),
  actualizaciones: A("actualizaciones"),
  quitar: A("quitar"),
  mundo: A("mundo"),
  entra: A("entra"),
  console: A("console"),
  informacion: A("informacion"),
  declaralo: A("declaralo"),
  comenta: A("comenta"),
  mando: A("mando"),
  detalles: A("detalles"),
  paso: A("paso"),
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
      {/* volutas desenfocadas que suben */}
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
  { at: T.google1 - 0.15, side: "L" },
  { at: T.pero - 0.15, side: "R" },
  { at: T.ganas0 - 0.3, side: "L" },
  { at: T.cambia - 0.35, side: "R" },
  { at: T.ojo - 0.5, side: "L" },
  { at: T.dices - 0.3, side: "R" },
  { at: T.haces1 - 0.35, side: "L" },
  { at: T.entra - 0.2, side: "R" },
  { at: T.comenta - 0.2, side: "L" },
  { at: T.sigueme - 0.3, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.perder, g: "shrug" },
  { at: T.google1, g: "explain" },
  { at: T.estado, g: "point" },
  { at: T.cien, g: "cheer" },
  { at: T.pero, g: "shrug" },
  { at: T.ganas0, g: "explain" },
  { at: T.dinero, g: "point" },
  { at: T.hobby, g: "explain" },
  { at: T.cambia, g: "shrug" },
  { at: T.derechos, g: "point" },
  { at: T.avisa, g: "explain" },
  { at: T.ojo, g: "point" },
  { at: T.telefono, g: "shrug" },
  { at: T.dices, g: "explain" },
  { at: T.mientes, g: "shrug" },
  { at: T.haces1, g: "explain" },
  { at: T.uno, g: "point" },
  { at: T.quitar, g: "shrug" },
  { at: T.entra, g: "point" },
  { at: T.declaralo, g: "cheer" },
  { at: T.comenta, g: "point" },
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
  ["google", "play", "operador", "dinero", "hobby", "derechos", "telefono", "direccion", "cuenta", "mientes", "1", "febrero", "2027", "actualizaciones", "mundo", "console", "operador?", "comenta"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Google|Play|Console)/.test(w.w);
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


// ================= PIEZAS =================
const APPC = ["#FF7A59", "#4F8BFF", "#5EE07A", "#FFC24B", "#B56BFF", "#14D3D6", "#FF5A8A", "#7AD3FF"];
const AppIcon: React.FC<{ i: number; size?: number }> = ({ i, size = 110 }) => {
  const c = APPC[i % APPC.length];
  const g = i % 4;
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.26, background: `linear-gradient(150deg, ${c}, ${c}aa 60%, #2a1d4a)`, border: `${Math.max(3, size * 0.04)}px solid ${CREAM}`, boxShadow: `0 ${size * 0.12}px ${size * 0.3}px rgba(10,5,30,0.5)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 50 50">
        {g === 0 ? <circle cx={25} cy={25} r={16} fill={CREAM} /> : null}
        {g === 1 ? <rect x={9} y={9} width={32} height={32} rx={8} fill={CREAM} /> : null}
        {g === 2 ? <polygon points="25,6 45,42 5,42" fill={CREAM} /> : null}
        {g === 3 ? <path d="M25 44 L8 26 A10 10 0 0 1 25 12 A10 10 0 0 1 42 26 Z" fill={CREAM} /> : null}
      </svg>
    </div>
  );
};
const PlayIcon: React.FC<{ size?: number }> = ({ size = 160 }) => <Img src={ref("gplay_icon.svg")} style={{ width: size, height: size * 1.1, filter: "drop-shadow(0 14px 30px rgba(0,0,0,0.45))" }} />;

const Label: React.FC<{ children: React.ReactNode; color?: string; fg?: string; size?: number }> = ({ children, color = K.teal, fg = INK, size = 46 }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color: fg, background: color, padding: `${size * 0.15}px ${size * 0.45}px`, borderRadius: size * 0.35, border: `5px solid ${INK}`, boxShadow: `0 10px 0 ${INK}, 0 0 40px ${color}88`, whiteSpace: "nowrap", letterSpacing: -0.5 }}>{children}</div>
);

// interruptor operador / no operador
const Toggle: React.FC<{ on: number; w?: number }> = ({ on, w = 150 }) => {
  const h = w * 0.55;
  return (
    <div style={{ width: w, height: h, borderRadius: h / 2, background: on > 0.5 ? K.teal : "rgba(255,248,236,0.25)", border: `5px solid ${INK}`, position: "relative", boxShadow: on > 0.5 ? `0 0 30px ${K.teal}` : "none" }}>
      <div style={{ position: "absolute", top: 4, left: 4 + on * (w - h), width: h - 18, height: h - 18, borderRadius: "50%", background: CREAM, border: `4px solid ${INK}` }} />
    </div>
  );
};

const Coin: React.FC<{ size?: number; sym?: string; crossed?: boolean }> = ({ size = 110, sym = "€", crossed }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFE29A, ${GOLD} 55%, #C98A1A)`, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.55, color: INK, boxShadow: "0 0 34px rgba(255,194,75,0.7)", position: "relative" }}>
    {sym}
    {crossed ? <div style={{ position: "absolute", width: size * 1.2, height: 12, background: RED, border: `3px solid ${INK}`, borderRadius: 6, transform: "rotate(-40deg)" }} /> : null}
  </div>
);

const Shield: React.FC<{ size?: number; ok?: boolean }> = ({ size = 220, ok = true }) => {
  const c = ok ? GREEN : RED;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{ overflow: "visible", filter: `drop-shadow(0 0 26px ${c})` }}>
      <path d="M50 4 L92 20 L92 56 C92 82 72 102 50 111 C28 102 8 82 8 56 L8 20 Z" fill={`${c}33`} stroke={c} strokeWidth={7} strokeLinejoin="round" />
      <path d="M50 4 L92 20 L92 56 C92 82 72 102 50 111 C28 102 8 82 8 56 L8 20 Z" fill="none" stroke={INK} strokeWidth={2} />
      {ok ? <path d="M30 58 L45 73 L72 40" fill="none" stroke={CREAM} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M33 40 L67 76 M67 40 L33 76" stroke={CREAM} strokeWidth={11} strokeLinecap="round" />}
    </svg>
  );
};

const Person: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = "#7AD3FF" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={32} r={20} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M14 96 C14 66 30 56 50 56 C70 56 86 66 86 96 Z" fill={color} stroke={INK} strokeWidth={5} />
  </svg>
);

const Lock: React.FC<{ size?: number; color?: string }> = ({ size = 160, color = RED }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{ overflow: "visible", filter: `drop-shadow(0 0 24px ${color})` }}>
    <path d="M26 54 L26 36 A24 24 0 0 1 74 36 L74 54" fill="none" stroke={CREAM} strokeWidth={12} />
    <rect x={10} y={52} width={80} height={62} rx={14} fill={color} stroke={INK} strokeWidth={6} />
    <circle cx={50} cy={78} r={9} fill={INK} />
    <rect x={46} y={80} width={8} height={18} rx={3} fill={INK} />
  </svg>
);

const Globe: React.FC<{ r: number; t: number }> = ({ r, t }) => (
  <svg width={r * 2} height={r * 2} style={{ overflow: "visible", filter: `drop-shadow(0 0 40px ${K.teal}66)` }}>
    <defs>
      <radialGradient id="gl" cx="35%" cy="30%">
        <stop offset="0%" stopColor="#3fd9e0" />
        <stop offset="60%" stopColor="#127a9a" />
        <stop offset="100%" stopColor="#0b2f52" />
      </radialGradient>
    </defs>
    <circle cx={r} cy={r} r={r - 4} fill="url(#gl)" stroke={CREAM} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((k) => {
      const ph = ((t * 0.25 + k / 5) % 1) * Math.PI;
      const rx = Math.abs(Math.cos(ph)) * (r - 6);
      return <ellipse key={k} cx={r} cy={r} rx={rx} ry={r - 6} fill="none" stroke="rgba(255,248,236,0.35)" strokeWidth={3} />;
    })}
    {[-0.5, 0, 0.5].map((k) => (
      <ellipse key={k} cx={r} cy={r + k * r} rx={(r - 6) * Math.sqrt(1 - k * k)} ry={6} fill="none" stroke="rgba(255,248,236,0.35)" strokeWidth={3} />
    ))}
  </svg>
);

const Flag: React.FC<{ f: string; w?: number }> = ({ f, w = 150 }) => (
  <div style={{ width: w, height: w * 0.62, borderRadius: 12, overflow: "hidden", border: `5px solid ${CREAM}`, boxShadow: "0 14px 30px rgba(0,0,0,0.5)" }}>
    <Img src={ref(f)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);

// barras grises = texto de interfaz (sin letra real)
const Bars: React.FC<{ n?: number; w?: number; c?: string }> = ({ n = 2, w = 260, c = "rgba(24,34,47,0.18)" }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ width: w * (i === n - 1 ? 0.6 : 1), height: 16, borderRadius: 8, background: c }} />
    ))}
  </div>
);

// ================= ESCENAS =================
// cx = centro del contenido, lejos del lado de la mascota
const CXL = 620; // mascota a la izquierda
const CXR = 460; // mascota a la derecha

// 1. Gancho: tus apps de Google Play se caen del móvil
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ph = sp(0.05, 160, 14);
  const cx = CXR;
  const red = ease(t, T.perder, 0.5);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: cx - 240, top: 420, width: 480, height: 900, borderRadius: 70, background: "#0D0F14", border: "14px solid #2b2f3a", boxShadow: `0 60px 140px rgba(0,0,0,0.6), 0 0 ${80 * red}px ${RED}`, transform: `translateY(${(1 - ph) * 600}px) rotate(${-4 + Math.sin(t * 1.5) * 1.5}deg)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #2a1d5c, #4a2a6e)` }} />
        <div style={{ position: "absolute", inset: 0, background: RED, opacity: red * 0.25 }} />
        {Array.from({ length: 12 }).map((_, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x0 = 40 + col * 130;
          const y0 = 150 + row * 150;
          const drop = T.perder + 0.12 + rnd(i + 2) * 1.1;
          const f = clamp01((t - drop) / 0.9);
          const p = sp(0.3 + i * 0.05, 200, 13);
          return (
            <div key={i} style={{ position: "absolute", left: x0, top: y0 + f * f * 900, transform: `scale(${p}) rotate(${f * (rnd(i) - 0.5) * 220}deg)`, opacity: 1 - f * 0.6 }}>
              <AppIcon i={i} size={100} />
            </div>
          );
        })}
      </div>
      <Pop at={0.35} x={cx + 170} y={430} rot={10}>
        <PlayIcon size={170} />
      </Pop>
      {t > T.perder + 0.6 ? <Stamp at={T.perder + 0.6} x={cx} y={860} size={340} /> : null}
    </Abs>
  );
};

// 2. Google Play pide a TODOS los desarrolladores: estado de operador. Da igual dónde, una app o cien
const Ask: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXL;
  const phB = ease(t, T.igual - 0.1, 0.35);
  const logo = sp(T.google1 - 0.05, 170, 13);
  const form = sp(T.estado - 0.1, 180, 13);
  const opOn = t > T.operador0 + 0.2 ? 1 : 0;
  return (
    <Abs style={{ inset: 0 }}>
      {/* fase A: logo + desarrolladores + formulario */}
      <Abs style={{ inset: 0, opacity: 1 - phB, transform: `translateY(${-phB * 120}px)` }}>
        <div style={{ position: "absolute", left: cx - 300, top: 400, width: 600, transform: `scale(${logo})`, opacity: clamp01(logo * 2) }}>
          <Img src={ref("gplay_logo.png")} style={{ width: "100%", filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.5)) brightness(1.6)" }} />
        </div>
        <Photo src={ref("programador.jpg")} x={cx} y={740} w={540} h={390} at={T.desarrolladores - 0.15} rot={-4} from={[400, 0]} glow={`${K.teal}55`} />
        {t > T.estado - 0.15 ? (
          <div style={{ position: "absolute", left: cx - 250, top: 960, width: 500, padding: "26px 30px", borderRadius: 30, background: CREAM, border: `6px solid ${INK}`, boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 60px ${K.teal}55`, transform: `scale(${form}) rotate(3deg)`, opacity: clamp01(form * 2), display: "flex", flexDirection: "column", gap: 22 }}>
            {["Operador", "No operador"].map((s, k) => (
              <div key={s} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK }}>{s}</div>
                <Toggle on={k === 0 ? opOn * clamp01(Math.sin(t * 3) * 2) : (1 - opOn) * 0} w={120} />
              </div>
            ))}
          </div>
        ) : null}
      </Abs>
      {/* fase B: el mundo entero, una app o cien */}
      {phB > 0 ? (
        <Abs style={{ inset: 0, opacity: phB }}>
          <div style={{ position: "absolute", left: cx - 250, top: 480, transform: `scale(${0.6 + 0.4 * phB})` }}>
            <Globe r={250} t={t} />
          </div>
          <Pop at={T.igual + 0.1} x={cx - 160} y={560} rot={-8}>
            <Flag f="eu.svg" />
          </Pop>
          <Pop at={T.igual + 0.3} x={cx + 170} y={520} rot={7}>
            <Flag f="uk.svg" />
          </Pop>
          {[0, 1, 2, 3, 4].map((k) => (
            <Pop key={k} at={T.publiques + k * 0.08} x={cx + Math.cos(k * 1.3 + 1) * 190} y={730 + Math.sin(k * 1.3 + 1) * 160}>
              <div style={{ width: 34, height: 34, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: GOLD, border: `5px solid ${INK}` }} />
            </Pop>
          ))}
          <Pop at={T.app0 - 0.1} x={cx} y={1140}>
            <AppIcon i={1} size={130} />
          </Pop>
          {Array.from({ length: 22 }).map((_, k) => {
            const a = (k / 22) * Math.PI * 2;
            const rr = 170 + (k % 3) * 70;
            return (
              <Pop key={k} at={T.cien + k * 0.025} x={cx + Math.cos(a) * rr * 1.15} y={1120 + Math.sin(a) * rr * 0.55}>
                <AppIcon i={k + 2} size={64} />
              </Pop>
            );
          })}
        </Abs>
      ) : null}
    </Abs>
  );
};

// 3. ¿Qué narices es un operador?
const What: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.pero, 200, 11);
  const cx = CXR;
  return (
    <Abs style={{ inset: 0 }}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: "absolute", left: cx - 300 + k * 230, top: 520 + (k % 2) * 160, fontFamily: SANS, fontWeight: 900, fontSize: k === 1 ? 420 : 200, color: k === 1 ? GOLD : CREAM, opacity: (k === 1 ? 1 : 0.5) * clamp01(p * 2), transform: `scale(${p}) rotate(${Math.sin(t * 3 + k) * 10}deg)`, textShadow: k === 1 ? "0 0 60px rgba(255,190,80,0.7), 0 14px 0 #3b1d10" : "none", lineHeight: 1 }}>
          ?
        </div>
      ))}
      <Pop at={T.narices + 0.2} x={cx} y={1170}>
        <Label color={K.teal} size={60}>OPERADOR</Label>
      </Pop>
    </Abs>
  );
};

// 4. La diferencia: ganas dinero = operador; hobby sin ganar nada = no operador
const Diff: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXL;
  const top = sp(T.ganas0 - 0.1, 170, 14);
  const bot = sp(T.hobby - 0.15, 170, 14);
  const opWin = t > T.eres0 ? 1 : 0;
  const noWin = t > T.noOp - 0.1 ? 1 : 0;
  const chips: [number, React.ReactNode][] = [
    [T.anuncios, <div key="ad" style={{ width: 96, height: 96, borderRadius: 22, background: "#4F8BFF", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM }}>AD</div>],
    [T.compras, (
      <svg key="cart" width={96} height={96} viewBox="0 0 100 100">
        <rect width={100} height={100} rx={22} fill={GREEN} stroke={INK} strokeWidth={5} />
        <path d="M18 26 L30 26 L40 64 L76 64 L84 36 L34 36" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={44} cy={78} r={7} fill={INK} />
        <circle cx={72} cy={78} r={7} fill={INK} />
      </svg>
    )],
    [T.suscripciones, (
      <svg key="sub" width={96} height={96} viewBox="0 0 100 100">
        <rect width={100} height={100} rx={22} fill="#B56BFF" stroke={INK} strokeWidth={5} />
        <path d="M30 50 A20 20 0 0 1 66 38 M70 50 A20 20 0 0 1 34 62" fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" />
        <path d="M60 28 L68 39 L56 42 M40 72 L32 61 L44 58" fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )],
  ];
  return (
    <Abs style={{ inset: 0 }}>
      {/* tarjeta OPERADOR */}
      <div style={{ position: "absolute", left: cx - 270, top: 410, width: 540, height: 420, borderRadius: 40, background: "rgba(20,211,214,0.14)", border: `6px solid ${opWin ? K.teal : "rgba(255,248,236,0.4)"}`, boxShadow: opWin ? `0 0 70px ${K.teal}88` : "0 30px 70px rgba(0,0,0,0.4)", transform: `scale(${top}) rotate(-2deg)`, opacity: clamp01(top * 2) }}>
        <div style={{ position: "absolute", left: 30, top: 34 }}>
          <Coin size={130} />
        </div>
        <div style={{ position: "absolute", left: 190, top: 50, display: "flex", gap: 14 }}>
          {chips.map(([at, el], k) => {
            const p = sp(at - 0.1, 220, 12);
            return (
              <div key={k} style={{ transform: `scale(${t > at - 0.12 ? p : 0}) translateY(${Math.sin(t * 2 + k) * 5}px)` }}>
                {el}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center", transform: `scale(${sp(T.eres0 - 0.1, 240, 11)})` }}>
          <Label color={K.teal} size={58}>OPERADOR</Label>
        </div>
      </div>
      {/* tarjeta NO OPERADOR */}
      {t > T.hobby - 0.2 ? (
        <div style={{ position: "absolute", left: cx - 230, top: 890, width: 460, height: 360, borderRadius: 40, background: "rgba(255,248,236,0.1)", border: `6px solid ${noWin ? GOLD : "rgba(255,248,236,0.4)"}`, boxShadow: noWin ? "0 0 70px rgba(255,194,75,0.6)" : "0 30px 70px rgba(0,0,0,0.4)", transform: `scale(${bot}) rotate(2deg)`, opacity: clamp01(bot * 2) }}>
          <svg width={150} height={110} viewBox="0 0 150 110" style={{ position: "absolute", left: 40, top: 40 }}>
            <rect x={6} y={20} width={138} height={74} rx={37} fill="#B56BFF" stroke={INK} strokeWidth={6} />
            <path d="M40 45 L40 69 M28 57 L52 57" stroke={CREAM} strokeWidth={9} strokeLinecap="round" />
            <circle cx={100} cy={50} r={8} fill={CREAM} />
            <circle cx={116} cy={64} r={8} fill={CREAM} />
          </svg>
          <div style={{ position: "absolute", right: 50, top: 40, transform: `scale(${sp(T.nada0 - 0.1, 220, 12)})` }}>
            <Coin size={110} crossed />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 36, display: "flex", justifyContent: "center", transform: `scale(${sp(T.noOp - 0.25, 240, 11)})` }}>
            <Label color={GOLD} size={50}>NO OPERADOR</Label>
          </div>
        </div>
      ) : null}
    </Abs>
  );
};

// 5. ¿Qué cambia? Operador: tus usuarios tienen derechos de consumidor. No operador: Google les avisa de que no
const Rights: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXR;
  const a = sp(T.cambia - 0.1, 170, 13);
  const b = sp(T.avisa - 0.2, 170, 13);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: cx - 260, top: 420, width: 520, height: 400, borderRadius: 40, background: "rgba(94,224,122,0.12)", border: `6px solid ${GREEN}`, transform: `scale(${a}) rotate(-2deg)`, opacity: clamp01(a * 2), boxShadow: `0 0 60px ${GREEN}55` }}>
        <div style={{ position: "absolute", left: 30, top: 24 }}>
          <Label color={K.teal} size={36}>OPERADOR</Label>
        </div>
        <div style={{ position: "absolute", left: 40, top: 150, display: "flex", gap: 6 }}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ transform: `scale(${sp(T.usuarios - 0.1 + k * 0.08, 220, 12)})` }}>
              <Person size={100} color={["#7AD3FF", "#FF9FB2", "#FFC24B"][k]} />
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 30, top: 110, transform: `scale(${sp(T.derechos - 0.1, 200, 11)})` }}>
          <Shield size={190} ok />
        </div>
      </div>
      {t > T.avisa - 0.25 ? (
        <div style={{ position: "absolute", left: cx - 230, top: 880, width: 460, height: 380, borderRadius: 40, background: "rgba(255,90,95,0.12)", border: `6px solid ${RED}`, transform: `scale(${b}) rotate(2deg)`, opacity: clamp01(b * 2), boxShadow: `0 0 60px ${RED}55` }}>
          <div style={{ position: "absolute", left: 30, top: 24 }}>
            <Label color={GOLD} size={34}>NO OPERADOR</Label>
          </div>
          {/* aviso de Google Play */}
          <div style={{ position: "absolute", left: 30, top: 130, width: 250, height: 200, borderRadius: 24, background: CREAM, border: `5px solid ${INK}`, padding: 20, boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
              <PlayIcon size={46} />
              <svg width={50} height={46} viewBox="0 0 50 46">
                <path d="M25 3 L48 43 L2 43 Z" fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                <path d="M25 16 L25 30" stroke={INK} strokeWidth={5} strokeLinecap="round" />
                <circle cx={25} cy={37} r={3} fill={INK} />
              </svg>
            </div>
            <Bars n={3} w={200} />
          </div>
          <div style={{ position: "absolute", right: 24, top: 120, transform: `scale(${sp(T.contigo - 0.1, 200, 11)})` }}>
            <Shield size={150} ok={false} />
          </div>
        </div>
      ) : null}
    </Abs>
  );
};

// 6. Ojo: operador con cuenta personal -> tu teléfono y tu dirección, públicos en Google Play
const Public: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXL;
  const p = sp(T.ojo - 0.3, 160, 14);
  const row = (at: number) => sp(at - 0.1, 200, 13);
  const glow = (at: number) => (t > at ? 0.6 + 0.4 * Math.sin(t * 8) : 0);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: cx - 270, top: 400, width: 540, height: 860, borderRadius: 60, background: "#0D0F14", border: "14px solid #2b2f3a", boxShadow: "0 50px 120px rgba(0,0,0,0.6)", transform: `translateY(${(1 - p) * 500}px) rotate(${2 + Math.sin(t) * 1}deg)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "#F6F7FB", padding: 34, boxSizing: "border-box" }}>
          <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
            <AppIcon i={5} size={120} />
            <div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK }}>Tu app</div>
              <Bars n={1} w={180} />
            </div>
          </div>
          <div style={{ marginTop: 26, height: 70, borderRadius: 20, background: "#01875F", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#fff" }}>Instalar</div>
          <div style={{ marginTop: 30 }}>
            <Bars n={3} w={420} />
          </div>
          {t > T.personal - 0.15 ? (
            <div style={{ marginTop: 30, display: "inline-block", transform: `scale(${row(T.personal)})` }}>
              <Label color={GOLD} size={30}>Cuenta personal</Label>
            </div>
          ) : null}
          {[
            [T.telefono, "+34 6•• ••• •••", "M20 10 C20 6 24 4 28 6 L34 14 C36 18 34 20 31 22 C34 30 40 36 48 39 C50 36 52 34 56 36 L64 42 C66 46 64 50 60 50 C36 50 20 34 20 10 Z"],
            [T.direccion, "C/ ••••••, 12", "M40 6 C26 6 16 16 16 30 C16 46 40 66 40 66 C40 66 64 46 64 30 C64 16 54 6 40 6 Z M40 22 A8 8 0 1 0 40.1 22"],
          ].map(([at, txt, d], k) => (
            <div key={k} style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 18, padding: "16px 20px", borderRadius: 20, background: "#fff", border: `4px solid ${RED}`, boxShadow: `0 0 ${40 * glow(at as number)}px ${RED}`, transform: `scale(${t > (at as number) - 0.12 ? row(at as number) : 0})` }}>
              <svg width={56} height={56} viewBox="0 0 80 72">
                <path d={d as string} fill={RED} stroke={INK} strokeWidth={3} />
              </svg>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>{txt}</div>
            </div>
          ))}
        </div>
      </div>
      <Pop at={T.ojo} x={cx + 230} y={420} rot={12}>
        <svg width={150} height={100} viewBox="0 0 150 100" style={{ filter: `drop-shadow(0 0 20px ${GOLD})` }}>
          <path d="M5 50 C35 5 115 5 145 50 C115 95 35 95 5 50 Z" fill={CREAM} stroke={INK} strokeWidth={6} />
          <circle cx={75} cy={50} r={26} fill={K.teal} stroke={INK} strokeWidth={6} />
          <circle cx={75} cy={50} r={11} fill={INK} />
        </svg>
      </Pop>
    </Abs>
  );
};

// 7. ¿Y si mientes para esconderlos? Google puede cerrarte la cuenta
const Lie: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXR;
  const p = sp(T.dices - 0.15, 170, 13);
  const close = ease(t, T.cerrarte - 0.1, 0.5);
  const lk = sp(T.cerrarte, 260, 10);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: cx - 250, top: 440, width: 500, padding: "30px 32px", borderRadius: 34, background: CREAM, border: `6px solid ${INK}`, transform: `scale(${p}) rotate(-3deg)`, opacity: clamp01(p * 2) * (1 - close * 0.8), display: "flex", flexDirection: "column", gap: 24, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
        {["Operador", "No operador"].map((s, k) => (
          <div key={s} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK }}>{s}</div>
            <Toggle on={k === 1 ? clamp01((t - T.dices - 0.3) / 0.25) : 0} w={120} />
          </div>
        ))}
      </div>
      {/* esconde el teléfono y la dirección detrás de un antifaz */}
      <Pop at={T.esconderlos - 0.1} x={cx + 200} y={460} rot={-10}>
        <svg width={170} height={90} viewBox="0 0 170 90">
          <path d="M8 30 C40 8 70 20 85 32 C100 20 130 8 162 30 C160 70 120 84 96 62 L85 52 L74 62 C50 84 10 70 8 30 Z" fill={INK} stroke={CREAM} strokeWidth={5} />
          <ellipse cx={50} cy={42} rx={18} ry={11} fill={CREAM} />
          <ellipse cx={120} cy={42} rx={18} ry={11} fill={CREAM} />
        </svg>
      </Pop>
      {t > T.mientes ? <Stamp at={T.mientes} x={cx + 30} y={560} size={330} /> : null}
      {/* cuenta cerrada */}
      {t > T.cerrarte - 0.2 ? (
        <div style={{ position: "absolute", left: cx - 220, top: 780, width: 440, height: 420, borderRadius: 40, background: "rgba(255,90,95,0.15)", border: `6px solid ${RED}`, transform: `scale(${sp(T.cerrarte - 0.2, 200, 13)})`, boxShadow: `0 0 70px ${RED}66` }}>
          <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 110, height: 110, borderRadius: "50%", background: "#4F8BFF", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Person size={80} color={CREAM} />
            </div>
            <PlayIcon size={90} />
          </div>
          <div style={{ position: "absolute", left: 140, top: 180, transform: `translateY(${(1 - lk) * -300}px) scale(${0.6 + 0.4 * lk})` }}>
            <Lock size={160} />
          </div>
        </div>
      ) : null}
    </Abs>
  );
};

// 8. ¿Y si no haces nada? Hasta el 1 de febrero de 2027. Si no: actualizaciones bloqueadas y apps retiradas en todo el mundo
const Deadline: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXL;
  const phB = ease(t, T.bloquear - 0.25, 0.35);
  const cal = sp(T.haces1 - 0.1, 170, 13);
  // páginas que pasan rápido hasta caer en el 1 de febrero
  const flips = Math.min(8, Math.floor(Math.max(0, t - (T.haces1 + 0.2)) / 0.12));
  const landed = t > T.uno - 0.05;
  const day = landed ? "1" : String(((flips * 7) % 28) + 2);
  const mon = t > T.febrero - 0.05 || landed ? "FEB" : ["NOV", "DIC", "ENE"][flips % 3];
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ inset: 0, opacity: 1 - phB, transform: `translateX(${-phB * 300}px)` }}>
        <div style={{ position: "absolute", left: cx - 220, top: 430, width: 440, height: 500, borderRadius: 40, background: CREAM, border: `7px solid ${INK}`, overflow: "hidden", transform: `scale(${cal}) rotate(${-3 + (landed ? Math.sin((t - T.uno) * 20) * Math.max(0, 1 - (t - T.uno) * 3) * 6 : 0)}deg)`, boxShadow: landed ? `0 0 80px ${RED}88` : "0 40px 80px rgba(0,0,0,0.5)" }}>
          <div style={{ height: 130, background: RED, borderBottom: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 80, color: CREAM, letterSpacing: 4 }}>{mon}</div>
          <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 250, color: INK, lineHeight: 1.25 }}>{day}</div>
        </div>
        <Pop at={T.y2027 - 0.05} x={cx} y={1030}>
          <Label color={GOLD} size={84}>2027</Label>
        </Pop>
      </Abs>
      {phB > 0 ? (
        <Abs style={{ inset: 0, opacity: phB }}>
          {/* botón Actualizar bloqueado */}
          <div style={{ position: "absolute", left: cx - 230, top: 420, width: 460, height: 130, borderRadius: 30, background: "#01875F", border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", transform: `scale(${sp(T.bloquear - 0.2, 200, 13)})`, filter: t > T.actualizaciones ? "grayscale(0.9)" : undefined }}>
            Actualizar
          </div>
          <Pop at={T.actualizaciones} x={cx + 220} y={430}>
            <Lock size={110} />
          </Pop>
          {/* el mundo: tus apps salen volando */}
          <div style={{ position: "absolute", left: cx - 230, top: 660 }}>
            <Globe r={230} t={t} />
          </div>
          {Array.from({ length: 9 }).map((_, k) => {
            const a = (k / 9) * Math.PI * 2 + 0.3;
            const go = clamp01((t - T.quitar - k * 0.06) / 0.7);
            const x = cx + Math.cos(a) * (150 + go * 520);
            const y = 890 + Math.sin(a) * (120 + go * 520);
            return (
              <div key={k} style={{ position: "absolute", left: x - 40, top: y - 40, opacity: 1 - go, transform: `scale(${sp(T.bloquear + 0.1 + k * 0.04, 220, 12)}) rotate(${go * 200}deg)` }}>
                <AppIcon i={k} size={80} />
              </div>
            );
          })}
          {t > T.mundo ? <Stamp at={T.mundo} x={cx} y={890} size={360} /> : null}
        </Abs>
      ) : null}
    </Abs>
  );
};

// 9. Play Console > Información de la cuenta > decláralo
const Console: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXR;
  const p = sp(T.entra - 0.15, 170, 14);
  const sel = t > T.informacion - 0.1;
  const cur = ease(t, T.informacion - 0.5, 0.45);
  const on = clamp01((t - T.declaralo) / 0.25);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: cx - 300, top: 430, width: 600, height: 760, borderRadius: 30, background: "#F6F7FB", border: `7px solid ${INK}`, overflow: "hidden", transform: `scale(${p}) rotate(-2deg) perspective(1200px) rotateY(${(1 - p) * 30}deg)`, boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 60px ${K.teal}44` }}>
        <div style={{ height: 96, background: "#fff", borderBottom: "3px solid #dde", display: "flex", alignItems: "center", gap: 16, padding: "0 26px" }}>
          <PlayIcon size={52} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: INK }}>Play Console</div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ width: 220, padding: 20, display: "flex", flexDirection: "column", gap: 22, borderRight: "3px solid #dde", height: 664, boxSizing: "border-box" }}>
            {[0, 1, 2, 3, 4].map((k) => (
              <div key={k} style={{ height: 22, borderRadius: 11, background: k === 3 && sel ? K.teal : "rgba(24,34,47,0.16)", width: k === 3 ? 170 : 120 + (k % 2) * 40, boxShadow: k === 3 && sel ? `0 0 20px ${K.teal}` : "none" }} />
            ))}
          </div>
          <div style={{ flex: 1, padding: 26 }}>
            {sel ? (
              <div style={{ transform: `scale(${sp(T.informacion, 200, 13)})`, transformOrigin: "top left" }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK, lineHeight: 1.15 }}>Información de la cuenta</div>
                <div style={{ marginTop: 20 }}>
                  <Bars n={2} w={300} />
                </div>
                <div style={{ marginTop: 34, padding: 20, borderRadius: 20, background: "#fff", border: `4px solid ${on > 0.5 ? K.teal : "#dde"}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK }}>Operador</div>
                  <Toggle on={on} w={100} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {/* cursor */}
      <div style={{ position: "absolute", left: cx - 120 + (1 - cur) * 260, top: 640 + (1 - cur) * 300 + (t > T.declaralo ? 200 : 0), transition: "none" }}>
        <svg width={70} height={80} viewBox="0 0 70 80" style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}>
          <path d="M6 4 L6 64 L22 50 L34 76 L46 70 L34 46 L56 46 Z" fill={CREAM} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </svg>
      </div>
      {t > T.declaralo + 0.25 ? (
        <Pop at={T.declaralo + 0.25} x={cx + 250} y={1060}>
          <Check size={130} />
        </Pop>
      ) : null}
    </Abs>
  );
};

// 10. Comenta OPERADOR y te mando los detalles paso a paso
const typedTxt = (s: string, t: number, t0: number, cps = 16) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
const CommentBox: React.FC<{ at: number; cx: number; y: number }> = ({ at, cx, y }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at - 0.1, 180, 13);
  const txt = typedTxt("OPERADOR", t, at + 0.1);
  return (
    <div style={{ position: "absolute", left: cx - 290, top: y, width: 580, transform: `scale(${p})`, opacity: clamp01(p * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 24px", borderRadius: 60, background: "rgba(20,22,30,0.92)", border: `5px solid ${K.teal}`, boxShadow: `0 0 50px ${K.teal}88` }}>
        <div style={{ width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(135deg, #FFC24B, #FF5A8A, #B56BFF)", flexShrink: 0 }} />
        <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM, letterSpacing: 1 }}>
          {txt}
          {txt.length < 8 ? <span style={{ opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: K.teal }}>|</span> : null}
        </div>
        <svg width={56} height={56} viewBox="0 0 50 50">
          <path d="M4 24 L46 4 L32 46 L24 28 Z" fill={K.teal} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};
const Cta: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = CXL;
  const fly = clamp01((t - T.mando) / 0.7);
  const doc = sp(T.detalles - 0.15, 190, 13);
  return (
    <Abs style={{ inset: 0 }}>
      <CommentBox at={T.comenta} cx={cx} y={430} />
      {/* el avión de papel lleva los detalles a tu DM */}
      {t > T.mando - 0.05 && fly < 1 ? (
        <svg width={110} height={110} viewBox="0 0 50 50" style={{ position: "absolute", left: cx + 200 - fly * 220, top: 540 + fly * 320, transform: `rotate(${100 + fly * 20}deg)`, filter: `drop-shadow(0 0 20px ${K.teal})` }}>
          <path d="M4 24 L46 4 L32 46 L24 28 Z" fill={CREAM} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </svg>
      ) : null}
      {t > T.detalles - 0.2 ? (
        <div style={{ position: "absolute", left: cx - 200, top: 780, width: 400, padding: 30, borderRadius: 34, background: CREAM, border: `6px solid ${INK}`, transform: `scale(${doc}) rotate(3deg)`, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", gap: 22 }}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${sp(T.paso + k * 0.15, 220, 12)})` }}>
              <div style={{ width: 62, height: 62, borderRadius: 18, background: K.teal, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: INK }}>{k + 1}</div>
              <Bars n={1} w={230} />
            </div>
          ))}
        </div>
      ) : null}
    </Abs>
  );
};

// 11. Cierre: móvil "Seguir" + pegatina "Comenta OPERADOR" que se queda
const Phone: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.sigueme - 0.25) return null;
  const p = sp(T.sigueme + 0.6, 200, 11);
  return (
    <>
      <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.78) translateX(150px)", transformOrigin: "50% 22%" }}>
        <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.8} top={600} />
      </Abs>
      <div style={{ position: "absolute", left: 0, right: 0, top: 215, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${p}) rotate(${-3 + Math.sin(t * 3) * 2}deg)`, opacity: clamp01(p * 2) }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>Comenta</div>
        <Label color={K.teal} size={76}>OPERADOR</Label>
      </div>
    </>
  );
};

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={T.google1 - 0.15} dir={1}>
      <Hook />
    </Seg>
    <Seg from={T.google1 - 0.1} to={T.pero - 0.15} dir={-1}>
      <Ask />
    </Seg>
    <Seg from={T.pero - 0.1} to={T.ganas0 - 0.3} dir={1}>
      <What />
    </Seg>
    <Seg from={T.ganas0 - 0.25} to={T.cambia - 0.35} dir={-1}>
      <Diff />
    </Seg>
    <Seg from={T.cambia - 0.3} to={T.ojo - 0.5} dir={1}>
      <Rights />
    </Seg>
    <Seg from={T.ojo - 0.45} to={T.dices - 0.3} dir={-1}>
      <Public />
    </Seg>
    <Seg from={T.dices - 0.25} to={T.haces1 - 0.35} dir={1}>
      <Lie />
    </Seg>
    <Seg from={T.haces1 - 0.3} to={T.entra - 0.2} dir={-1}>
      <Deadline />
    </Seg>
    <Seg from={T.entra - 0.15} to={T.comenta - 0.2} dir={1}>
      <Console />
    </Seg>
    <Seg from={T.comenta - 0.15} to={T.sigueme - 0.3} dir={-1}>
      <Cta />
    </Seg>
    <Seg from={T.sigueme - 0.25} to={DURATION + 5} dir={1}>
      <Phone />
    </Seg>
  </>
);

export const OperadorReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const cuts = [T.google1, T.pero, T.ganas0, T.cambia, T.ojo, T.dices, T.haces1, T.entra, T.comenta, T.sigueme];
  const flashes = [...cuts, T.perder, T.cien, T.hobby, T.derechos, T.telefono, T.mientes, T.uno, T.quitar, T.declaralo];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const shakeAt = [T.perder, T.ojo, T.mientes, T.cerrarte, T.quitar].find((s) => t > s && t < s + 0.45);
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/operador.wav")} />}
    </AbsoluteFill>
  );
};
