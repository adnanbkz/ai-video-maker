// Vídeo: API vs SDK (recreación de la referencia DfXOuMOMAu9 con otro ejemplo). 2026-11-05.
// Ejemplo nuevo: meter un chat de IA de OpenAI en tu app + metáfora del autoservicio de hamburguesas + SDK de Apple para iPhone.
// ESTILO NUEVO "NEÓN" (pedido por Adnan): noche synthwave índigo→magenta, suelo de rejilla que avanza, tubos de neón que
// se encienden parpadeando, todo con brillo. Formato "mascota en los laterales" (cambia de lado en cada bloque). Voz Emilio.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../apisdk.timing.json";
import envJson from "../apisdk.env.json";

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
const ref = (f: string) => staticFile(`refs/apisdk/${f}`);

export const T = {
  api0: A("api", 0),
  sdk0: A("sdk", 0),
  parecido: A("parecido"),
  mismo: A("mismo"),
  confunde: A("confunde"),
  imagina: A("imagina"),
  app0: A("app", 0),
  chat: A("chat"),
  inteligencia_ok: A("inteligencia"),
  crear0: A("crear", 0),
  chatgpt: A("chatgpt"),
  millones: A("millones"),
  openai0: A("openai", 0),
  vale: A("vale"),
  como0: A("como", 0),
  cerebro: A("cerebro"),
  ahi: A("ahi"),
  api1: A("api", 1),
  interfaz: A("interfaz"),
  programacion: A("programacion"),
  aplicaciones: A("aplicaciones"),
  es0: A("es", 0),
  autoservicio: A("autoservicio"),
  hamburgueseria: A("hamburgueseria"),
  pides: A("pides"),
  altavoz: A("altavoz"),
  cartel: A("cartel"),
  bolsa: A("bolsa"),
  ventanilla: A("ventanilla"),
  cocina: A("cocina"),
  nunca: A("nunca"),
  tu2: A("tu", 2),
  manda: A("manda"),
  direccion: A("direccion"),
  algo: A("algo"),
  resumeme: A("resumeme"),
  servidores: A("servidores"),
  procesan: A("procesan"),
  devuelven0: A("devuelven", 0),
  json: A("json"),
  pero2: A("pero", 2),
  problema: A("problema"),
  mano: A("mano"),
  rollo: A("rollo"),
  peticion0: A("peticion", 0),
  clave: A("clave"),
  datos: A("datos"),
  errores: A("errores"),
  reintentas: A("reintentas"),
  red: A("red"),
  decenas: A("decenas"),
  hola: A("hola"),
  entonces: A("entonces"),
  sdk1: A("sdk", 1),
  kit: A("kit"),
  caja0: A("caja", 0),
  librerias: A("librerias"),
  documentacion: A("documentacion"),
  ejemplos: A("ejemplos"),
  con2: A("con", 2),
  sdk2: A("sdk", 2),
  lineas1: A("lineas", 1),
  sola: A("sola"),
  el_monta: A("sdk", 3),
  monta: A("monta"),
  llama: A("llama"),
  api2: A("api", 2),
  alla: A("alla"),
  sdk4: A("sdk", 4),
  apple: A("apple"),
  iphone: A("iphone"),
  crear1: A("crear", 1),
  probar: A("probar"),
  arreglar: A("arreglar"),
  apps: A("apps"),
  asi: A("asi"),
  api3: A("api", 3),
  contrato0: A("contrato", 0),
  pedir: A("pedir"),
  devuelven1: A("devuelven", 1),
  sdk5: A("sdk", 5),
  caja1: A("caja", 1),
  contrato1: A("contrato", 1),
  rapido: A("rapido"),
  puedes1: A("puedes", 1),
  sin: A("sin"),
  pero3: A("pero", 3),
  sdk7: A("sdk", 7),
  trabajando: A("trabajando"),
  debajo: A("debajo"),
  tu_final: A("tu", -1),
  pelo: A("pelo"),
  sdk8: A("sdk", 8),
  sigueme: A("sigueme"),
};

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
// cortes de bloque/escena
const CUT = {
  s2: T.imagina - 0.2,
  s3: T.vale - 0.2,
  s4: T.es0 - 0.2,
  s5: T.tu2 - 0.2,
  s6: T.pero2 - 0.2,
  s7: T.entonces - 0.2,
  s8: T.con2 - 0.2,
  s9: T.sdk4 - 0.45,
  s10: T.asi - 0.2,
  s11: T.puedes1 - 0.2,
  s12: T.tu_final - 0.2,
};
const SIDES: { at: number; side: Side }[] = [
  { at: -1, side: "R" },
  { at: CUT.s2, side: "L" },
  { at: CUT.s4, side: "R" },
  { at: CUT.s6, side: "L" },
  { at: CUT.s7, side: "R" },
  { at: CUT.s9, side: "L" },
  { at: CUT.s10, side: "R" },
  { at: CUT.s12, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.mismo, g: "shrug" },
  { at: T.imagina, g: "point" },
  { at: T.millones, g: "shrug" },
  { at: T.openai0, g: "cheer" },
  { at: T.como0, g: "shrug" },
  { at: T.api1, g: "point" },
  { at: T.autoservicio, g: "explain" },
  { at: T.bolsa, g: "point" },
  { at: T.cocina, g: "shrug" },
  { at: T.manda, g: "point" },
  { at: T.procesan, g: "explain" },
  { at: T.problema, g: "shrug" },
  { at: T.peticion0, g: "explain" },
  { at: T.decenas, g: "shrug" },
  { at: T.entonces, g: "point" },
  { at: T.caja0, g: "cheer" },
  { at: T.con2, g: "explain" },
  { at: T.sola, g: "cheer" },
  { at: T.sdk4, g: "point" },
  { at: T.asi, g: "explain" },
  { at: T.sdk5, g: "point" },
  { at: T.puedes1, g: "explain" },
  { at: T.debajo, g: "cheer" },
  { at: T.tu_final, g: "shrug" },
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
  ["api", "sdk", "app", "chatgpt", "millones", "openai", "cerebro", "autoservicio", "altavoz", "cartel", "bolsa", "cocina", "internet", "json", "problema", "rollo", "clave", "errores", "hola", "caja", "una", "apple", "iphone", "contrato", "debajo", "pelo", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(API|SDK|OpenAI|ChatGPT|JSON|Apple|IA)/.test(w.w);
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

// 1. Gancho: dos letreros de neón que se parecen… pero no son lo mismo
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const swap = ease(t, T.confunde - 0.1, 0.6, Easing.inOut(Easing.cubic));
  const close = ease(t, T.parecido - 0.1, 0.5, Easing.out(Easing.back(1.4))) * (1 - ease(t, T.mismo - 0.1, 0.4));
  const ax = 540 - 230 + close * 120;
  const bx = 540 + 230 - close * 120;
  const neq = sp(T.mismo - 0.05, 260, 12);
  const arc = Math.sin(swap * Math.PI) * 180;
  const A_X = ax + (bx - ax) * swap;
  const B_X = bx + (ax - bx) * swap;
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: A_X, top: 760 - arc, transform: "translate(-50%, -50%) rotate(-4deg)" }}>
        <Frame w={360} h={250} color={CY} at={T.api0} r={36}>
          <NeonText at={T.api0 + 0.05} color={CY} size={150} style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center" }}>
            API
          </NeonText>
        </Frame>
      </div>
      <div style={{ position: "absolute", left: B_X, top: 760 + arc, transform: "translate(-50%, -50%) rotate(4deg)" }}>
        {t >= T.sdk0 - 0.05 ? (
          <Frame w={360} h={250} color={MG} at={T.sdk0} r={36}>
            <NeonText at={T.sdk0 + 0.05} color={MG} size={150} style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center" }}>
              SDK
            </NeonText>
          </Frame>
        ) : null}
      </div>
      {t > T.mismo - 0.05 && t < T.confunde - 0.1 ? (
        <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%, -50%) scale(${neq})` }}>
          <NeonText at={T.mismo} color={AM} size={190}>
            ≠
          </NeonText>
        </div>
      ) : null}
      {[0, 1, 2, 3, 4].map((k) =>
        t > T.confunde + k * 0.08 ? (
          <Pop key={k} at={T.confunde + k * 0.08} x={200 + k * 170} y={1040 + (k % 2) * 60} rot={(k % 2 ? 1 : -1) * 14}>
            <Icon d={IC.question} size={110} color={[CY, MG, AM, VI, LI][k]} at={T.confunde + k * 0.08} />
          </Pop>
        ) : null,
      )}
    </Abs>
  );
};

// 2. Quieres un chat con IA en tu app → no vas a crear tu ChatGPT (millones) → usas el de OpenAI
const AppScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const shift = ease(t, T.crear0 - 0.2, 0.5, Easing.inOut(Easing.cubic)) * (1 - ease(t, T.openai0 - 0.25, 0.5, Easing.inOut(Easing.cubic)));
  const build = ease(t, T.crear0, 1.4);
  const xp = sp(T.millones + 0.25, 240, 11);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 640 - shift * 250, top: 780, transform: `translate(-50%, -50%) rotate(${4 - shift * 6}deg) scale(${1 - shift * 0.25})` }}>
        <Phone at={T.app0 - 0.15}>
          <div style={{ position: "absolute", inset: "70px 22px 30px", display: "flex", flexDirection: "column", gap: 14 }}>
            <Bubble at={T.chat - 0.1} mine w={190} color={MG}>
              <Bars n={2} color={WH} w={120} />
            </Bubble>
            <Bubble at={T.chat + 0.35} w={210} color={CY}>
              <Dots color={CY} />
            </Bubble>
            <Bubble at={T.inteligencia_ok} w={220} color={CY}>
              <Icon d={IC.bolt} size={44} color={AM} at={T.inteligencia_ok} />
              <Bars n={2} color={WH} w={110} />
            </Bubble>
          </div>
        </Phone>
      </div>
      {/* torre de servidores que se apila sola: crear tu propio ChatGPT */}
      {t > T.crear0 - 0.1 && t < T.openai0 + 0.4 ? (
        <div style={{ position: "absolute", left: 820, top: 1010, transform: `translateX(-50%) scale(${1 - ease(t, T.openai0 - 0.2, 0.5)})`, transformOrigin: "50% 100%" }}>
          {Array.from({ length: 6 }).map((_, k) => {
            const on = build * 6 > k;
            const p = clamp01(build * 6 - k);
            return (
              <div key={k} style={{ position: "absolute", left: -120, top: -(k + 1) * 92, width: 240, height: 80, borderRadius: 14, border: `5px solid ${on ? VI : "transparent"}`, boxShadow: on ? glowBox(VI, 0.6) : "none", background: "rgba(30,10,70,0.7)", transform: `translateY(${(1 - p) * -200}px)`, opacity: p, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", boxSizing: "border-box" }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: Math.sin(t * 6 + k) > 0 ? LI : AM, boxShadow: `0 0 10px ${LI}` }} />
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: VI, opacity: 0.8 }} />
              </div>
            );
          })}
          {t > T.millones - 0.1 ? (
            <>
              {Array.from({ length: 9 }).map((_, k) => {
                const u = t - T.millones - k * 0.07;
                if (u < 0) return null;
                return (
                  <div key={k} style={{ position: "absolute", left: -200 + rnd(k + 3) * 400, top: -640 + u * 520 + rnd(k) * 60, fontFamily: SANS, fontWeight: 900, fontSize: 70, color: WH, textShadow: glowTxt(LI, 0.6), opacity: clamp01(1.6 - u), transform: `rotate(${(rnd(k + 9) - 0.5) * 60}deg)` }}>
                    $
                  </div>
                );
              })}
              <div style={{ position: "absolute", left: -170, top: -500, transform: `scale(${xp})` }}>
                <Icon d={IC.cross} size={340} color={RD} at={T.millones + 0.25} sw={9} />
              </div>
            </>
          ) : null}
        </div>
      ) : null}
      {t > T.openai0 - 0.1 ? (
        <Pop at={T.openai0 - 0.05} x={420} y={1080} rot={-6}>
          <Logo src={ref("openai_blanco.png")} size={230} color={LI} at={T.openai0} />
        </Pop>
      ) : null}
      {t > T.openai0 + 0.1 ? <Wire from={[500, 1010]} to={[630, 1000]} at={T.openai0 + 0.2} color={LI} bend={-60} dash /> : null}
    </Abs>
  );
};

// 3. ¿Cómo habla tu app con ese cerebro? → la API (A·P·I)
const AskScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.como0, 220, 10);
  const door = sp(T.api1 - 0.05, 200, 12);
  const words = [
    { at: T.interfaz, l: "A", c: CY },
    { at: T.programacion, l: "P", c: MG },
    { at: T.aplicaciones, l: "I", c: AM },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      <Pop at={T.vale - 0.1} x={320} y={720} rot={-5}>
        <Phone w={200} h={370} at={T.vale - 0.1}>
          <div style={{ position: "absolute", left: 30, top: 90 }}>
            <Bars n={5} color={CY} w={140} />
          </div>
        </Phone>
      </Pop>
      <Pop at={T.vale + 0.1} x={780} y={700} rot={5}>
        <Logo src={ref("openai_blanco.png")} size={240} color={LI} at={T.vale + 0.1} />
      </Pop>
      <Wire from={[430, 720]} to={[650, 700]} at={T.como0 - 0.1} color={t > T.api1 ? CY : MG} bend={-80} dash={t < T.api1} />
      {t < T.api1 - 0.1 ? (
        <div style={{ position: "absolute", left: 540, top: 600, transform: `translate(-50%, -50%) scale(${q}) rotate(${Math.sin(t * 5) * 8}deg)` }}>
          <Icon d={IC.question} size={150} color={AM} at={T.como0} sw={8} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: 540, top: 640, transform: `translate(-50%, -50%) scale(${door})` }}>
          <Frame w={150} h={200} color={CY} at={T.api1} r={26}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 46 }}>
              <Icon d={IC.plug} size={110} color={CY} at={T.api1 + 0.1} style={{ marginLeft: 14 }} />
            </div>
          </Frame>
        </div>
      )}
      {/* A · P · I */}
      {t > T.api1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", gap: 40 }}>
          {words.map((w, k) => (
            <div key={k} style={{ transform: `scale(${sp(T.api1 + k * 0.1, 240, 12)}) translateY(${t > w.at ? -14 : 0}px)` }}>
              <Frame w={150} h={170} color={t > w.at ? w.c : "#6b5a9a"} at={T.api1 + k * 0.1} r={30}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 28, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 110, lineHeight: 1, color: WH, textShadow: t > w.at ? glowTxt(w.c, 0.7) : "none" }}>{w.l}</div>
              </Frame>
            </div>
          ))}
        </div>
      ) : null}
    </Abs>
  );
};

// 4. Autoservicio de hamburguesas: altavoz, cartel, bolsa por la ventanilla, cocina que no ves
const DriveScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const photoOut = ease(t, T.pides - 0.2, 0.4, Easing.in(Easing.cubic));
  const bag = ease(t, T.bolsa - 0.15, 0.7, Easing.out(Easing.back(1.3)));
  const wall = sp(T.cocina - 0.1, 200, 13);
  const BX = 460;
  return (
    <Abs style={{ inset: 0 }}>
      {/* foto real del autoservicio de noche, en tarjeta neón, se va al pedir */}
      {t < T.pides + 0.3 ? (
        <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%, -50%) translateX(${photoOut * -900}px) rotate(${-4 + Math.sin(t) * 1.5}deg) scale(${sp(T.autoservicio - 0.25, 200, 13)})` }}>
          <Frame w={640} h={480} color={MG} at={T.autoservicio - 0.2} r={30}>
            <Img src={ref("drive1.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.06 * ease(t, T.autoservicio, 3)})` }} />
            <AbsoluteFill style={{ background: `linear-gradient(180deg, ${VI}33, ${MG}44)`, mixBlendMode: "screen" }} />
          </Frame>
          <div style={{ position: "absolute", right: -40, top: -70 }}>
            <Icon d={IC.burger} size={150} color={AM} at={T.hamburgueseria} />
          </div>
        </div>
      ) : null}
      {/* el local de neón */}
      {t > T.pides - 0.3 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${sp(T.pides - 0.3, 160, 14) * 0.15 + 0.85})`, opacity: clamp01((t - T.pides + 0.3) * 4) }}>
          {/* letrero del tejado */}
          <div style={{ position: "absolute", left: BX - 20, top: 430, transform: "translateX(-50%)" }}>
            <Frame w={360} h={120} color={AM} at={T.pides - 0.2} r={60}>
              <div style={{ position: "absolute", left: 30, top: 8 }}>
                <Icon d={IC.burger} size={96} color={AM} at={T.pides - 0.1} />
              </div>
              <div style={{ position: "absolute", left: 140, top: 22, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: WH, textShadow: glowTxt(AM, 0.6) }}>24H</div>
            </Frame>
          </div>
          {/* edificio con ventanilla */}
          <div style={{ position: "absolute", left: BX - 260, top: 570, width: 520, height: 520, borderRadius: 26, border: `6px solid ${MG}`, boxShadow: glowBox(MG, 0.7), background: "rgba(40,8,70,0.6)" }}>
            {/* ventanilla */}
            <div style={{ position: "absolute", left: 300, top: 190, width: 170, height: 170, borderRadius: 18, border: `5px solid ${CY}`, boxShadow: glowBox(CY, 0.6), background: `${CY}18` }} />
            {/* pared de la cocina: no se ve */}
            <div style={{ position: "absolute", left: 30, top: 60, width: 230, height: 300, borderRadius: 16, border: `4px dashed ${t > T.cocina ? RD : "#7c5fb0"}`, background: t > T.cocina ? `${RD}14` : "transparent", overflow: "hidden" }}>
              {t > T.cocina - 0.1 ? (
                <div style={{ position: "absolute", left: 40, top: 70, transform: `scale(${wall})` }}>
                  <Icon d={t > T.nunca ? IC.lock : IC.question} size={150} color={RD} at={t > T.nunca ? T.nunca : T.cocina} />
                </div>
              ) : null}
            </div>
          </div>
          {/* bolsa que sale por la ventanilla */}
          {t > T.bolsa - 0.2 ? (
            <div style={{ position: "absolute", left: BX + 125 + bag * 200, top: 790 - Math.sin(bag * Math.PI) * 60, transform: `rotate(${bag * 12}deg)` }}>
              <Icon d={IC.bag} size={150} color={AM} at={T.bolsa - 0.15} fill={`${AM}`} />
            </div>
          ) : null}
          {/* cartel (menú): lo que puedes pedir = API */}
          <div style={{ position: "absolute", left: BX + 300, top: 470 }}>
            <Frame w={210} h={300} color={LI} at={T.altavoz + 0.3} r={20}>
              <div style={{ position: "absolute", left: 26, top: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                {[IC.burger, IC.bag, IC.bolt].map((d, k) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, opacity: t > T.cartel - 0.2 + k * 0.08 ? 1 : 0.35 }}>
                    <Icon d={d} size={60} color={[AM, MG, CY][k]} at={T.altavoz + 0.4 + k * 0.1} sw={7} />
                    <div style={{ width: 70, height: 10, borderRadius: 5, background: LI, boxShadow: `0 0 8px ${LI}` }} />
                  </div>
                ))}
              </div>
            </Frame>
            {t > T.cartel ? (
              <div style={{ position: "absolute", left: 40, top: -78, transform: `scale(${sp(T.cartel, 280, 11)}) rotate(-6deg)` }}>
                <Frame w={140} h={70} color={CY} at={T.cartel} r={35}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: WH, textShadow: glowTxt(CY, 0.6) }}>API</div>
                </Frame>
              </div>
            ) : null}
          </div>
          {/* altavoz con ondas */}
          <div style={{ position: "absolute", left: BX + 330, top: 830 }}>
            <Icon d={IC.speaker} size={200} color={CY} at={T.altavoz - 0.2} />
            {t > T.altavoz
              ? [0, 1, 2].map((k) => {
                  const u = ((t - T.altavoz) * 1.4 + k / 3) % 1;
                  return <div key={k} style={{ position: "absolute", left: 100 - 40 - u * 90, top: 40 - u * 90, width: 80 + u * 180, height: 80 + u * 180, borderRadius: "50%", border: `4px solid ${CY}`, opacity: (1 - u) * 0.8, boxShadow: `0 0 12px ${CY}` }} />;
                })
              : null}
          </div>
        </div>
      ) : null}
    </Abs>
  );
};

// 5. Tu app manda un mensaje a una dirección exacta → servidores de OpenAI → JSON
const RequestScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const P: [number, number] = [300, 1010];
  const S: [number, number] = [790, 600];
  const proc = t > T.procesan && t < T.devuelven0 + 0.2;
  const js = sp(T.json - 0.05, 220, 11);
  return (
    <Abs style={{ inset: 0 }}>
      <Pop at={T.tu2 - 0.1} x={P[0]} y={P[1]} rot={-6}>
        <Phone w={220} h={400} at={T.tu2 - 0.1}>
          <div style={{ position: "absolute", left: 24, top: 80, display: "flex", flexDirection: "column", gap: 10 }}>
            {t > T.resumeme - 0.1 ? (
              <div style={{ width: 172, minHeight: 90, borderRadius: 18, border: `4px solid ${MG}`, boxShadow: glowBox(MG, 0.5), background: `${MG}22`, padding: 12, boxSizing: "border-box", transform: `scale(${sp(T.resumeme - 0.1, 260, 13)})` }}>
                <Icon d={IC.doc} size={60} color={WH} at={T.resumeme} sw={7} />
              </div>
            ) : null}
            {t > T.json - 0.3 ? (
              <div style={{ alignSelf: "flex-end", width: 150, height: 80, borderRadius: 18, border: `4px solid ${LI}`, boxShadow: glowBox(LI, 0.5), background: `${LI}22`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp(T.json - 0.3, 260, 13)})` }}>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: WH, textShadow: glowTxt(LI, 0.5) }}>{"{ }"}</span>
              </div>
            ) : null}
          </div>
        </Phone>
      </Pop>
      <Pop at={T.manda} x={540} y={760} float={4}>
        <div style={{ transform: `rotate(${t * 30}deg)` }}>
          <Icon d={IC.globe} size={210} color={VI} at={T.manda} />
        </div>
      </Pop>
      <Pop at={T.servidores - 0.1} x={S[0]} y={S[1]} rot={4}>
        <div style={{ position: "relative" }}>
          <Icon d={IC.server} size={260} color={proc && Math.floor(t * 10) % 2 ? AM : LI} at={T.servidores - 0.1} />
          <div style={{ position: "absolute", left: 80, top: -80 }}>
            <Logo src={ref("openai_blanco.png")} size={110} color={LI} at={T.servidores} pad={0.18} />
          </div>
        </div>
      </Pop>
      <Wire from={P} to={S} at={T.manda} color={CY} bend={-120} dash />
      <Packet from={[P[0] + 60, P[1] - 120]} to={S} at={T.manda + 0.1} dur={1.1} color={MG} bend={-140} />
      <Packet from={[P[0] + 60, P[1] - 120]} to={S} at={T.resumeme + 0.2} dur={1.0} color={MG} bend={-140} />
      <Packet from={S} to={[P[0] + 60, P[1] - 60]} at={T.devuelven0 - 0.1} dur={1.0} color={LI} bend={-40} />
      {/* dirección exacta */}
      {t > T.direccion - 0.1 && t < T.servidores ? (
        <Pop at={T.direccion - 0.1} x={560} y={520} rot={-3}>
          <Frame w={500} h={86} color={CY} at={T.direccion} r={43}>
            <div style={{ position: "absolute", left: 30, top: 18, fontFamily: MONO, fontWeight: 800, fontSize: 38, color: WH, textShadow: glowTxt(CY, 0.5) }}>api.openai.com</div>
          </Frame>
        </Pop>
      ) : null}
      {t > T.json - 0.05 ? (
        <div style={{ position: "absolute", left: 640, top: 1050, transform: `translate(-50%, -50%) scale(${js}) rotate(-4deg)` }}>
          <NeonText at={T.json} color={LI} size={180} font={MONO} weight={800}>
            {"{ }"}
          </NeonText>
        </div>
      ) : null}
    </Abs>
  );
};

// 6. El problema: hacerlo a mano. Editor que no para de crecer + checklist de dolores
const PAINS: { k: keyof typeof IC; at: () => number; c: string }[] = [
  { k: "envelope", at: () => T.peticion0, c: CY },
  { k: "key", at: () => T.clave, c: AM },
  { k: "grid", at: () => T.datos, c: VI },
  { k: "warning", at: () => T.errores, c: RD },
  { k: "refresh", at: () => T.reintentas, c: LI },
  { k: "wifi", at: () => T.red - 0.1, c: MG },
];
const ProblemScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const lines = Math.floor(clamp01((t - T.mano) / (T.hola - T.mano)) * 40 + (t > T.decenas ? (t - T.decenas) * 30 : 0));
  const scroll = t > T.decenas ? (t - T.decenas) * 420 : 0;
  return (
    <Abs style={{ inset: 0 }}>
      <Pop at={T.pero2 - 0.1} x={640} y={760} rot={2} float={4}>
        <Frame w={560} h={640} color={CY} at={T.pero2} r={28} bg="rgba(10,6,36,0.85)">
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 52, borderBottom: `3px solid ${CY}66`, display: "flex", gap: 12, alignItems: "center", paddingLeft: 22 }}>
            {[RD, AM, LI].map((c) => (
              <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c, boxShadow: `0 0 10px ${c}` }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: 24, top: 70 - scroll % 2000, display: "flex", flexDirection: "column", gap: 13 }}>
            {Array.from({ length: Math.max(1, lines) + 40 }).map((_, k) =>
              k < lines + (t > T.decenas ? 60 : 0) ? (
                <div key={k} style={{ display: "flex", gap: 10, alignItems: "center", opacity: k < lines ? 1 : 0.9 }}>
                  <span style={{ fontFamily: MONO, fontSize: 20, color: "#8f7cc8", width: 30 }}>{k + 1}</span>
                  <div style={{ marginLeft: (k % 4) * 22, width: 60 + rnd(k) * 260, height: 11, borderRadius: 6, background: [CY, MG, AM, VI, LI][k % 5], boxShadow: `0 0 8px ${[CY, MG, AM, VI, LI][k % 5]}`, opacity: 0.85 }} />
                </div>
              ) : null,
            )}
          </div>
        </Frame>
      </Pop>
      {/* contador de líneas */}
      {t > T.decenas - 0.1 ? (
        <div style={{ position: "absolute", left: 640, top: 390, transform: `translate(-50%, 0) scale(${sp(T.decenas - 0.1, 260, 12)})` }}>
          <Frame w={260} h={100} color={RD} at={T.decenas} r={50}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 12, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: WH, textShadow: glowTxt(RD, 0.6) }}>{Math.min(99, 12 + lines)}+</div>
          </Frame>
        </div>
      ) : null}
      {/* lista de dolores, columna izquierda (la mascota está a la izquierda: van arriba a la izquierda y bajan en diagonal) */}
      {PAINS.map((p, k) => {
        const at = p.at();
        if (t < at - 0.1) return null;
        return (
          <Pop key={p.k} at={at - 0.1} x={k % 2 ? 300 : 180} y={470 + k * 82} rot={(k % 2 ? 1 : -1) * 6} float={4}>
            <div style={{ width: 120, height: 120, borderRadius: 30, border: `5px solid ${p.c}`, boxShadow: glowBox(p.c, 0.5), background: "rgba(20,6,50,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={IC[p.k]} size={86} color={p.c} at={at - 0.05} sw={7} />
            </div>
          </Pop>
        );
      })}
      {t > T.hola - 0.1 ? (
        <Pop at={T.hola - 0.1} x={780} y={1130} rot={6}>
          <Frame w={170} h={80} color={MG} at={T.hola} r={40}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 12, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: WH, textShadow: glowTxt(MG, 0.6) }}>hola</div>
          </Frame>
        </Pop>
      ) : null}
    </Abs>
  );
};

// caja de herramientas de neón
const Toolbox: React.FC<{ at: number; open: number; size?: number; color?: string }> = ({ at, open, size = 1, color = MG }) => {
  const { t } = useT();
  const f = flick(t, at);
  const c = f > 0.3 ? color : color + "44";
  return (
    <div style={{ position: "relative", width: 420 * size, height: 300 * size }}>
      {/* asa */}
      <div style={{ position: "absolute", left: 140 * size, top: -50 * size, width: 140 * size, height: 70 * size, borderRadius: `${30 * size}px ${30 * size}px 0 0`, border: `${6 * size}px solid ${c}`, borderBottom: "none", boxShadow: f > 0.3 ? glowBox(color, 0.5) : "none" }} />
      {/* tapa */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 420 * size, height: 80 * size, borderRadius: 20 * size, border: `${6 * size}px solid ${c}`, boxShadow: f > 0.3 ? glowBox(color, 0.6) : "none", background: "rgba(40,8,70,0.85)", transform: `rotate(${-open * 28}deg) translateY(${-open * 40 * size}px)`, transformOrigin: "0% 100%" }} />
      {/* cuerpo */}
      <div style={{ position: "absolute", left: 0, top: 84 * size, width: 420 * size, height: 216 * size, borderRadius: 24 * size, border: `${6 * size}px solid ${c}`, boxShadow: f > 0.3 ? glowBox(color, 0.7) : "none", background: "rgba(40,8,70,0.85)" }}>
        <div style={{ position: "absolute", left: 175 * size, top: 30 * size, width: 70 * size, height: 34 * size, borderRadius: 8 * size, border: `${5 * size}px solid ${AM}`, boxShadow: glowBox(AM, 0.4) }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 30 * size, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70 * size, color: WH, textShadow: f > 0.3 ? glowTxt(color, 0.6) : "none" }}>SDK</div>
      </div>
    </div>
  );
};

// 7. ¿Para qué sirve el SDK? Kit = caja de herramientas: librerías, documentación, ejemplos
const SdkScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const drop = sp(T.kit - 0.1, 170, 11);
  const open = ease(t, T.caja0 + 0.2, 0.5, Easing.out(Easing.back(2)));
  const items = [
    { at: T.librerias, x: 340, y: 640, el: <Logo src={ref("python.png")} size={140} color={AM} at={T.librerias} /> },
    { at: T.librerias + 0.25, x: 540, y: 560, el: <Logo src={ref("javascript.svg")} size={140} color={AM} at={T.librerias + 0.25} pad={0.16} /> },
    { at: T.documentacion - 0.1, x: 760, y: 620, el: <Icon d={IC.doc} size={170} color={CY} at={T.documentacion - 0.1} /> },
    { at: T.ejemplos - 0.1, x: 840, y: 800, el: <Icon d={IC.code} size={150} color={LI} at={T.ejemplos - 0.1} /> },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      {t < T.kit ? (
        <div style={{ position: "absolute", left: 500, top: 720, transform: `translate(-50%, -50%) scale(${sp(T.sdk1 - 0.1, 240, 11)})` }}>
          <NeonText at={T.sdk1 - 0.05} color={MG} size={210}>
            SDK?
          </NeonText>
        </div>
      ) : null}
      {t > T.kit - 0.1 ? (
        <div style={{ position: "absolute", left: 560 - 210, top: 820 + (1 - drop) * -900, transform: `rotate(${(1 - drop) * 12}deg)` }}>
          <Toolbox at={T.kit - 0.05} open={open} />
        </div>
      ) : null}
      {items.map((it, k) =>
        t > it.at - 0.05 ? (
          <div key={k} style={{ position: "absolute", left: 560 + (it.x - 560) * sp(it.at, 170, 12), top: 900 + (it.y - 900) * sp(it.at, 170, 12), transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * sp(it.at, 170, 12)}) rotate(${Math.sin(t * 1.4 + k) * 6}deg)` }}>
            {it.el}
          </div>
        ) : null,
      )}
    </Abs>
  );
};

// 8. Con el SDK: decenas de líneas → una sola llamada; el SDK llama a la API por ti
const CALL = "client.responses.create()";
const OneLineScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const squash = ease(t, T.lineas1 - 0.2, 0.9, Easing.inOut(Easing.cubic));
  const callP = sp(T.sola - 0.1, 220, 12);
  const flow = t > T.monta - 0.3;
  const flowIn = ease(t, T.monta - 0.3, 0.5, Easing.inOut(Easing.cubic));
  const big = sp(T.alla - 0.2, 220, 10);
  return (
    <Abs style={{ inset: 0 }}>
      <div style={{ position: "absolute", left: 360, top: 470, transform: `translateY(${-flowIn * 40}px) scale(${1 - flowIn * 0.3})`, transformOrigin: "0 0" }}>
        <Logo src={ref("openai_blanco.png")} size={120} color={LI} at={T.sdk2} pad={0.18} />
      </div>
      {/* bloque de código que se aplasta en una línea */}
      <div style={{ position: "absolute", left: 520, top: 790, transform: `translate(-50%, -50%) translateY(${-flowIn * 200}px)` }}>
        {squash < 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 * (1 - squash), transform: `scaleY(${1 - squash * 0.95})`, opacity: 1 - squash * 0.8 }}>
            {Array.from({ length: 16 }).map((_, k) => (
              <div key={k} style={{ marginLeft: (k % 4) * 24, width: 120 + rnd(k + 40) * 360, height: 12, borderRadius: 6, background: [CY, MG, AM, VI][k % 4], boxShadow: `0 0 8px ${[CY, MG, AM, VI][k % 4]}`, opacity: 0.8 }} />
            ))}
          </div>
        ) : null}
        {t > T.sola - 0.1 ? (
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${callP})` }}>
            <Frame w={620} h={100} color={LI} at={T.sola - 0.05} r={22} bg="rgba(10,6,36,0.9)">
              <div style={{ position: "absolute", left: 26, top: 26, fontFamily: MONO, fontWeight: 800, fontSize: 38, color: WH, textShadow: glowTxt(LI, 0.45), whiteSpace: "nowrap" }}>{CALL}</div>
            </Frame>
          </div>
        ) : null}
      </div>
      {/* el SDK monta la petición y llama a la API por ti */}
      {flow ? (
        <>
          <div style={{ position: "absolute", left: 300, top: 940, transform: `scale(${sp(T.monta - 0.3, 200, 12) * 0.6})`, transformOrigin: "0 0" }}>
            <Toolbox at={T.monta - 0.3} open={0.4} />
          </div>
          <div style={{ position: "absolute", left: 680, top: 900, transform: `scale(${sp(T.llama - 0.2, 200, 12)})` }}>
            <Frame w={200} h={200} color={CY} at={T.llama - 0.2} r={36}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 20, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 58, color: WH, textShadow: glowTxt(CY, 0.6) }}>API</div>
              <div style={{ position: "absolute", left: 50, top: 82 }}>
                <Icon d={IC.plug} size={100} color={CY} at={T.llama} />
              </div>
            </Frame>
          </div>
          <Wire from={[560, 1030]} to={[680, 1000]} at={T.llama - 0.2} color={MG} bend={-50} />
          <Packet from={[560, 1030]} to={[700, 1000]} at={T.api2 - 0.2} dur={0.6} color={MG} bend={-50} />
          <Packet from={[560, 1030]} to={[700, 1000]} at={T.api2 + 0.5} dur={0.6} color={MG} bend={-50} />
        </>
      ) : null}
      {t > T.alla - 0.25 ? (
        <div style={{ position: "absolute", left: 540, top: 1120, transform: `translate(-50%, -50%) scale(${big})` }}>
          <Icon d={IC.bolt} size={160} color={AM} at={T.alla - 0.2} fill={AM} />
        </div>
      ) : null}
    </Abs>
  );
};

// 9. El SDK de Apple para iPhone: crear, probar, arreglar apps enteras
const AppleScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const apps = clamp01((t - T.apps + 0.2) * 2.5);
  const tools = [
    { at: T.crear1, d: IC.hammer, c: AM, x: 820, y: 520 },
    { at: T.probar, d: IC.play, c: LI, x: 880, y: 760 },
    { at: T.arreglar, d: IC.bug, c: RD, x: 820, y: 1000 },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      <Pop at={T.sdk4 - 0.3} x={560} y={780} rot={-4} float={6}>
        <Phone w={330} h={640} at={T.sdk4 - 0.3}>
          <Img src={ref("apple_white.svg")} style={{ position: "absolute", left: 105, top: 100 - apps * 40, width: 120, height: 150, objectFit: "contain", opacity: 1 - apps * 0.7, filter: `drop-shadow(0 0 14px ${WH}) drop-shadow(0 0 30px ${CY})`, transform: `scale(${sp(T.apple - 0.1, 220, 11)})` }} />
          <div style={{ position: "absolute", left: 34, top: 280, display: "grid", gridTemplateColumns: "repeat(3, 70px)", gap: 26 }}>
            {Array.from({ length: 9 }).map((_, k) => {
              const c = [CY, MG, AM, LI, VI][k % 5];
              const p = clamp01(apps * 9 - k);
              return <div key={k} style={{ width: 70, height: 70, borderRadius: 18, border: `4px solid ${c}`, boxShadow: glowBox(c, 0.4), background: `${c}22`, transform: `scale(${p})` }} />;
            })}
          </div>
        </Phone>
      </Pop>
      {tools.map((tl, k) =>
        t > tl.at - 0.15 ? (
          <Pop key={k} at={tl.at - 0.15} x={tl.x} y={tl.y} rot={(k % 2 ? 1 : -1) * 8}>
            <div style={{ width: 170, height: 170, borderRadius: 40, border: `6px solid ${tl.c}`, boxShadow: glowBox(tl.c, 0.6), background: "rgba(20,6,50,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={tl.d} size={120} color={tl.c} at={tl.at - 0.1} />
            </div>
          </Pop>
        ) : null,
      )}
    </Abs>
  );
};

// 10. Respuesta: API = contrato (qué pides / qué te devuelven); SDK = caja de herramientas para usarlo más rápido
const AnswerScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const grab = ease(t, T.contrato1 - 0.2, 0.6, Easing.inOut(Easing.cubic));
  const zoom = t > T.rapido ? (t - T.rapido) * 2 : 0;
  return (
    <Abs style={{ inset: 0 }}>
      {/* contrato */}
      <div style={{ position: "absolute", left: 420 + grab * 160, top: 700 - grab * 40, transform: `translate(-50%, -50%) scale(${sp(T.api3 - 0.2, 200, 12) * (1 - grab * 0.45)}) rotate(${-5 + grab * 15}deg)` }}>
        <Frame w={330} h={430} color={CY} at={T.api3 - 0.15} r={24}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: WH, textShadow: glowTxt(CY, 0.6) }}>API</div>
          <div style={{ position: "absolute", left: 40, top: 120 }}>
            <Bars n={5} color={CY} w={240} />
          </div>
          <svg width={330} height={430} style={{ position: "absolute", left: 0, top: 0, filter: `drop-shadow(0 0 6px ${MG})` }}>
            <path d="M60 370 q20 -40 40 0 t40 0 t40 -10 t40 5" pathLength={1} fill="none" stroke={MG} strokeWidth={6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(t, T.contrato0, 0.6)} />
          </svg>
        </Frame>
      </div>
      {/* qué puedes pedir → / ← qué te devuelven */}
      {t > T.pedir - 0.1 && t < T.sdk5 ? (
        <>
          <Pop at={T.pedir - 0.1} x={780} y={560}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Icon d={["M80 50 H14", "M36 28 L14 50 L36 72"]} size={110} color={MG} at={T.pedir - 0.1} />
              <Icon d={IC.envelope} size={90} color={MG} at={T.pedir} />
            </div>
          </Pop>
          {t > T.devuelven1 - 0.1 ? (
            <Pop at={T.devuelven1 - 0.1} x={780} y={820}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 70, color: WH, textShadow: glowTxt(LI, 0.5) }}>{"{ }"}</span>
                <Icon d={["M20 50 H86", "M64 28 L86 50 L64 72"]} size={110} color={LI} at={T.devuelven1 - 0.1} />
              </div>
            </Pop>
          ) : null}
        </>
      ) : null}
      {/* SDK = caja de herramientas que agarra el contrato y acelera */}
      {t > T.sdk5 - 0.2 ? (
        <div style={{ position: "absolute", left: 360 + zoom * 30, top: 940, transform: `scale(${sp(T.sdk5 - 0.2, 200, 12) * 0.8})`, transformOrigin: "0 0" }}>
          <Toolbox at={T.sdk5 - 0.15} open={ease(t, T.caja1, 0.4) * (1 - grab * 0.8)} />
        </div>
      ) : null}
      {t > T.rapido - 0.1
        ? Array.from({ length: 7 }).map((_, k) => {
            const u = ((t - T.rapido) * 2.5 + k / 7) % 1;
            return <div key={k} style={{ position: "absolute", left: 240 - u * 200, top: 960 + k * 30, width: 160, height: 6, borderRadius: 3, background: [MG, CY, AM][k % 3], boxShadow: `0 0 10px ${[MG, CY, AM][k % 3]}`, opacity: 1 - u }} />;
          })
        : null}
    </Abs>
  );
};

// 11. Capas: puedes usar la API sin SDK… pero casi todo SDK tiene una API debajo
const LayersScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const apiP = sp(T.puedes1 - 0.1, 200, 13);
  const sdkDrop = sp(T.sdk7 - 0.15, 160, 11);
  const glowPulse = t > T.trabajando ? 0.5 + 0.5 * Math.sin((t - T.trabajando) * 9) : 0;
  return (
    <Abs style={{ inset: 0 }}>
      {/* app arriba */}
      <Pop at={T.puedes1 - 0.1} x={600} y={470} float={4}>
        <Phone w={150} h={250} at={T.puedes1 - 0.1}>
          <div style={{ position: "absolute", left: 22, top: 70 }}>
            <Bars n={4} color={CY} w={100} />
          </div>
        </Phone>
      </Pop>
      {/* capa API abajo */}
      <div style={{ position: "absolute", left: 600, top: 1000, transform: `translate(-50%, -50%) scale(${apiP}) perspective(900px) rotateX(${30}deg)` }}>
        <div style={{ width: 600, height: 150, borderRadius: 28, border: `7px solid ${CY}`, boxShadow: glowBox(CY, 0.8 + glowPulse * 1.2), background: `${CY}${glowPulse > 0.5 ? "33" : "1c"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: WH, textShadow: glowTxt(CY, 0.7 + glowPulse) }}>API</span>
        </div>
      </div>
      {/* conexión directa app → API (sin SDK) */}
      {t > T.sin - 0.2 && t < T.pero3 + 0.2 ? (
        <>
          <Wire from={[600, 600]} to={[600, 900]} at={T.sin - 0.2} color={LI} bend={0} />
          <Pop at={T.sin + 0.1} x={760} y={760}>
            <Icon d={IC.check} size={120} color={LI} at={T.sin + 0.1} sw={9} />
          </Pop>
        </>
      ) : null}
      {/* capa SDK que cae encima */}
      {t > T.sdk7 - 0.2 ? (
        <div style={{ position: "absolute", left: 600, top: 800 - (1 - sdkDrop) * 700, transform: `translate(-50%, -50%) perspective(900px) rotateX(30deg)`, opacity: clamp01(sdkDrop * 2) }}>
          <div style={{ width: 520, height: 140, borderRadius: 28, border: `7px solid ${MG}`, boxShadow: glowBox(MG, 0.8), background: `${MG}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: WH, textShadow: glowTxt(MG, 0.7) }}>SDK</span>
          </div>
        </div>
      ) : null}
      {t > T.sdk7 + 0.2 ? <Wire from={[600, 600]} to={[600, 740]} at={T.sdk7 + 0.2} color={MG} bend={0} /> : null}
      {/* flechas de energía hacia abajo: la API trabajando por debajo */}
      {t > T.trabajando - 0.1
        ? [0, 1, 2].map((k) => {
            const u = ((t - T.trabajando) * 1.6 + k / 3) % 1;
            return <div key={k} style={{ position: "absolute", left: 600 - 8, top: 830 + u * 120, width: 16, height: 30, borderRadius: 8, background: WH, boxShadow: glowBox(CY, 0.8), opacity: 1 - u }} />;
          })
        : null}
    </Abs>
  );
};

// 12. Pregunta final: ¿a pelo o SDK? + móvil "Seguir"
const Outro: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const out = ease(t, T.sigueme - 0.3, 0.3);
  const which = t > T.sdk8 - 0.1 ? 1 : t > T.pelo - 0.2 ? 0 : -1;
  return (
    <Abs style={{ inset: 0, opacity: 1 - out }}>
      {[
        { l: "A PELO", c: AM, x: 640, y: 600, at: T.tu_final },
        { l: "SDK", c: MG, x: 640, y: 860, at: T.tu_final + 0.25 },
      ].map((b, k) => (
        <div key={k} style={{ position: "absolute", left: b.x, top: b.y, transform: `translate(-50%, -50%) scale(${sp(b.at, 220, 12) * (which === k ? 1.12 : 0.95)}) rotate(${(k ? 1 : -1) * 4}deg)` }}>
          <Frame w={420} h={170} color={which === k ? b.c : b.c + "88"} at={b.at} r={85}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 42, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 80, color: WH, textShadow: glowTxt(b.c, which === k ? 0.9 : 0.3) }}>{b.l}</div>
          </Frame>
        </div>
      ))}
      <div style={{ position: "absolute", left: 640, top: 730, transform: `translate(-50%, -50%) rotate(${Math.sin(t * 4) * 8}deg)` }}>
        <Icon d={IC.question} size={110} color={CY} at={T.tu_final + 0.1} />
      </div>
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
      <AppScene />
    </Seg>
    <Seg from={CUT.s3 + 0.05} to={CUT.s4} dir={1}>
      <AskScene />
    </Seg>
    <Seg from={CUT.s4 + 0.05} to={CUT.s5} dir={-1}>
      <DriveScene />
    </Seg>
    <Seg from={CUT.s5 + 0.05} to={CUT.s6} dir={1}>
      <RequestScene />
    </Seg>
    <Seg from={CUT.s6 + 0.05} to={CUT.s7} dir={-1}>
      <ProblemScene />
    </Seg>
    <Seg from={CUT.s7 + 0.05} to={CUT.s8} dir={1}>
      <SdkScene />
    </Seg>
    <Seg from={CUT.s8 + 0.05} to={CUT.s9} dir={-1}>
      <OneLineScene />
    </Seg>
    <Seg from={CUT.s9 + 0.05} to={CUT.s10} dir={1}>
      <AppleScene />
    </Seg>
    <Seg from={CUT.s10 + 0.05} to={CUT.s11} dir={-1}>
      <AnswerScene />
    </Seg>
    <Seg from={CUT.s11 + 0.05} to={CUT.s12} dir={1}>
      <LayersScene />
    </Seg>
    <Seg from={CUT.s12 + 0.05} to={DURATION + 5} dir={-1}>
      <Outro />
      <FollowEnd />
    </Seg>
  </>
);

// el tono del neón cambia por bloque (innovación pedida): violeta → magenta → cian → ámbar
const HUES: { at: number; h: number }[] = [
  { at: 0, h: 0 },
  { at: CUT.s4, h: -25 },
  { at: CUT.s6, h: 25 },
  { at: CUT.s7, h: -45 },
  { at: CUT.s10, h: 0 },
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

export const ApiSdkReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + TAIL - t) / 0.45));
  const cuts = Object.values(CUT);
  const flashes = [...cuts, T.sdk0, T.mismo, T.millones, T.api1, T.cartel, T.json, T.problema, T.kit, T.sola, T.contrato0, T.debajo, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const shakeAt = [T.problema, T.millones + 0.25, T.kit + 0.2, T.sdk7 + 0.15].find((s) => t > s && t < s + 0.45);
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/apisdk.wav")} />}
    </AbsoluteFill>
  );
};
