// Vídeo: "¿Cuál fue el primer virus peligroso de la historia?" (2026-11-27). ~60 s.
// Inspirado en la referencia DfkM5D1IsOc (RickTheEngineer, gusanos): escritorio retro con una ventana "Paint" grande
// que cambia de dibujo con cada frase, un Bloc de notas que se escribe solo, una ventana pequeña (contador/calendario)
// y una cabecera por capítulo con el año. Aquí con aspecto Windows XP (colinas verdes y cielo dibujados, ventanas azules).
// Cronología: Creeper 1971 → Elk Cloner 1982 → Brain 1986 → Jerusalem 1987 (respuesta).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../primervirus.timing.json";
import envJson from "../primervirus.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.0;
const MIX = "mix/primervirus.wav";
const IMG = (f: string) => `primervirus/${f}`;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  no: A("no", 0),
  y1971: A("1971"),
  creeper: A("creeper", 0),
  arpanet: A("arpanet"),
  im: A("i'm|im"),
  catch_: A("catch"),
  broma1: A("una", 0),
  y1982: A("1982"),
  chaval: A("chaval"),
  quince: A("15|quince"),
  elk: A("elk"),
  apple: A("apple"),
  cada: A("cada"),
  cincuenta: A("50|cincuenta"),
  poema: A("poema"),
  otra: A("otra"),
  pero: A("pero"),
  y1986: A("1986"),
  pakistan: A("pakistan"),
  hermanos: A("hermanos"),
  brain: A("brain"),
  pc: A("pc"),
  dentro: A("dentro", 0),
  nombre: A("nombre"),
  direccion: A("direccion"),
  telefono: A("telefono"),
  aun: A("aun"),
  entonces: A("entonces"),
  destrozaba: A("destrozaba"),
  y1987: A("1987"),
  universidad: A("universidad"),
  aparece: A("aparece"),
  esconde: A("esconde"),
  espera1: A("espera", 0),
  viernes: A("viernes", 0),
  cualquier: A("cualquier"),
  borra: A("borra"),
  llamaron: A("llamaron"),
  y1988: A("1988"),
  provoco: A("provoco"),
  epidemia: A("epidemia"),
  mundo: A("mundo"),
  empresas: A("empresas"),
  gobiernos: A("gobiernos"),
  universidades: A("universidades"),
  desde: A("desde"),
  broma3: A("broma", -1),
  tu: A("tu"),
  viernes2: A("viernes", 1),
  sigueme: A("sigueme"),
};
const CUTS = [T.y1971 - 0.1, T.y1982 - 0.1, T.pero - 0.08, T.entonces - 0.1, T.viernes - 0.1, T.sigueme - 0.15];

// ---------- paleta XP ----------
const XPBLUE = "#0A5BD8";
const XPBEIGE = "#ECE9D8";
const RED = "#E3242B";
const GREEN = "#2DAA3A";
const YEL = "#FFD84A";
const INK = "#111";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mixC = (a: string, b: string, p: number) => {
  const A_ = hex(a);
  const B_ = hex(b);
  return "#" + A_.map((v, i) => Math.round(v + (B_[i] - v) * clamp01(p)).toString(16).padStart(2, "0")).join("");
};

// ---------- fondo: colinas verdes y cielo (estilo escritorio XP, dibujo propio) ----------
// día → tarde (re-gancho) → noche (pregunta) → rojo alarma (viernes 13) → día (final)
type Sky = { top: string; bot: string; hill: string; hill2: string };
const SKY: { at: number; s: Sky }[] = [
  { at: 0, s: { top: "#1F6FE0", bot: "#9FD3FF", hill: "#4DB238", hill2: "#2E8C22" } },
  { at: CUTS[2], s: { top: "#3B5BC9", bot: "#FFC58A", hill: "#5AA83A", hill2: "#2F7A25" } },
  { at: CUTS[3], s: { top: "#101C4A", bot: "#4A5D9C", hill: "#2C6B3A", hill2: "#1B4A27" } },
  { at: CUTS[4], s: { top: "#5A0710", bot: "#E0463C", hill: "#7A2A1E", hill2: "#4F1610" } },
  { at: T.desde - 0.2, s: { top: "#1F6FE0", bot: "#9FD3FF", hill: "#4DB238", hill2: "#2E8C22" } },
];
const skyAt = (t: number): Sky => {
  let out = SKY[0].s;
  SKY.forEach((k, i) => {
    if (i === 0) return;
    const p = ease(t, k.at - 0.1, 0.5, Easing.inOut(Easing.cubic));
    if (p > 0) out = { top: mixC(out.top, k.s.top, p), bot: mixC(out.bot, k.s.bot, p), hill: mixC(out.hill, k.s.hill, p), hill2: mixC(out.hill2, k.s.hill2, p) };
  });
  return out;
};
const Desktop: React.FC = () => {
  const { t, frame } = useT();
  const s = skyAt(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${s.top} 0%, ${s.bot} 62%)` }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const w = 260 + rnd(i) * 320;
        const x = ((rnd(i + 9) * 1500 + t * (14 + i * 4)) % 1600) - 300;
        return <div key={i} style={{ position: "absolute", left: x, top: 120 + rnd(i + 3) * 700, width: w, height: w * 0.34, borderRadius: "50%", background: "rgba(255,255,255,0.5)", filter: "blur(22px)" }} />;
      })}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="h1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.hill} />
            <stop offset="1" stopColor={s.hill2} />
          </linearGradient>
          <linearGradient id="h2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.hill2} />
            <stop offset="1" stopColor="#0e2a10" />
          </linearGradient>
        </defs>
        <path d={`M-40 ${1290 + Math.sin(t * 0.4) * 8} Q 300 1080 620 1230 T 1140 1180 L 1140 1960 L -40 1960Z`} fill="url(#h2)" opacity={0.85} style={{ filter: "blur(3px)" }} />
        <path d={`M-60 1420 Q 380 1170 760 1360 Q 960 1450 1160 1330 L 1160 1960 L -60 1960Z`} fill="url(#h1)" />
      </svg>
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.12, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- ventana XP ----------
const XPBtn: React.FC<{ c: string; red?: boolean }> = ({ c, red }) => (
  <div
    style={{
      width: 38,
      height: 36,
      borderRadius: 6,
      border: "2px solid #fff",
      background: red ? "linear-gradient(180deg, #E8775C, #C9341B 60%, #B02A13)" : "linear-gradient(180deg, #6FA0F5, #2D6BE0 60%, #1E54C4)",
      color: "#fff",
      fontFamily: SANS,
      fontWeight: 900,
      fontSize: 24,
      lineHeight: "32px",
      textAlign: "center",
      boxSizing: "border-box",
    }}
  >
    {c}
  </div>
);
const Win: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; menu?: string[]; bodyBg?: string; style?: React.CSSProperties; icon?: string }> = ({
  title,
  w,
  h,
  children,
  menu,
  bodyBg = XPBEIGE,
  style,
  icon = YEL,
}) => (
  <div style={{ width: w, height: h, background: XPBLUE, borderRadius: "16px 16px 4px 4px", padding: "0 6px 6px", boxShadow: "0 24px 60px rgba(0,0,0,0.45), 4px 4px 0 rgba(0,0,0,0.25)", display: "flex", flexDirection: "column", boxSizing: "border-box", ...style }}>
    <div style={{ height: 54, margin: "0 -6px", borderRadius: "16px 16px 0 0", background: "linear-gradient(180deg, #3D95FF 0%, #0A5BD8 18%, #0A54D0 70%, #0842A8 100%)", display: "flex", alignItems: "center", padding: "0 10px 0 14px", gap: 10, flexShrink: 0 }}>
      <div style={{ width: 24, height: 24, borderRadius: 4, background: icon, border: "2px solid rgba(0,0,0,0.5)" }} />
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textShadow: "1px 1px 1px #002a80" }}>{title}</div>
      <XPBtn c="_" />
      <XPBtn c="□" />
      <XPBtn c="×" red />
    </div>
    {menu ? (
      <div style={{ background: XPBEIGE, display: "flex", gap: 22, padding: "4px 12px", fontFamily: SANS, fontWeight: 500, fontSize: 21, color: "#222", borderBottom: "1px solid #b8b4a2", flexShrink: 0 }}>
        {menu.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    ) : null}
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg, border: bodyBg === XPBEIGE ? "none" : "2px solid #7f9db9" }}>{children}</div>
  </div>
);
const PAINT_MENU = ["Archivo", "Edición", "Ver", "Imagen", "Colores", "Ayuda"];
const NOTE_MENU = ["Archivo", "Edición", "Formato", "Ver", "Ayuda"];

const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string }> = ({ at, until = 999, x, y, children, origin = "50% 50%" }) => {
  const { t } = useT();
  const sp = useSp();
  // entrada opaca (sin transparencias que dejen ver lo de detrás) y salida en corte seco
  if (t < at || t >= until) return null;
  const p = sp(at, 260, 18);
  return (
    <Abs style={{ left: x, top: y, transform: `scale(${0.82 + 0.18 * p})`, transformOrigin: origin }}>
      {children}
    </Abs>
  );
};
const In2: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; from?: "pop" | "up" | "left" | "right"; style?: React.CSSProperties }> = ({ at, until = 999, x, y, children, from = "pop", style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at || t >= until) return null;
  const p = sp(at, 220, 14);
  const out = 0;
  const tr = from === "pop" ? `scale(${0.3 + 0.7 * p})` : from === "up" ? `translateY(${(1 - p) * 160}px)` : from === "left" ? `translateX(${(1 - p) * -260}px)` : `translateX(${(1 - p) * 260}px)`;
  return <div style={{ position: "absolute", left: x, top: y, transform: tr, opacity: clamp01(p * 6) * (1 - out), ...style }}>{children}</div>;
};
const Badge: React.FC<{ at: number; until?: number; children: React.ReactNode; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, until = 999, children, color = RED, size = 46, rot = -6, style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at || t > until) return null;
  const p = sp(at, 280, 13);
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: clamp01(p * 3), fontFamily: SANS, fontWeight: 900, fontSize: size, color: "#fff", background: color, border: "5px solid #fff", outline: "4px solid #000", padding: "4px 20px", boxShadow: "6px 6px 0 rgba(0,0,0,0.6)", whiteSpace: "nowrap", letterSpacing: 1, ...style }}>
      {children}
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; click?: number; hour?: boolean }> = ({ x, y, click = 0, hour }) =>
  hour ? (
    <svg width={44} height={60} viewBox="0 0 22 30" style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(2px 2px 0 rgba(0,0,0,0.4))" }}>
      <path d="M3 2 H19 V5 Q19 11 13 15 Q19 19 19 25 V28 H3 V25 Q3 19 9 15 Q3 11 3 5Z" fill="#fff" stroke="#000" strokeWidth={1.6} />
      <path d="M6 25 Q11 19 16 25Z" fill="#c99a2e" />
    </svg>
  ) : (
    <svg width={40} height={56} viewBox="0 0 20 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - click * 0.15})`, filter: "drop-shadow(2px 2px 0 rgba(0,0,0,0.4))" }}>
      <path d="M1 1 L1 22 L6 17 L10 26 L13 25 L9 16 L16 16Z" fill="#fff" stroke="#000" strokeWidth={1.6} />
    </svg>
  );
const typedS = (s: string, t: number, t0: number, cps = 22) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - t0) * cps))));
const Caret: React.FC = () => {
  const { t } = useT();
  return <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span>;
};
const Photo: React.FC<{ src: string; w: number; h: number; fit?: "cover" | "contain"; pos?: string; zoom?: [number, number, number]; style?: React.CSSProperties }> = ({ src, w, h, fit = "cover", pos = "50% 50%", zoom, style }) => {
  const { t } = useT();
  const z = zoom ? 1 + (zoom[1] - 1) * ease(t, zoom[0], zoom[2], Easing.inOut(Easing.cubic)) : 1 + Math.sin(t * 0.6) * 0.015;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", ...style }}>
      <Img src={staticFile(IMG(src))} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos }} />
    </div>
  );
};

// ---------- iconos dibujados ----------
const VirusBug: React.FC<{ s: number; color?: string }> = ({ s, color = RED }) => {
  const { t } = useT();
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ transform: `rotate(${t * 40}deg)`, filter: `drop-shadow(0 0 ${s * 0.12}px ${color})` }}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <g key={i}>
            <line x1={50 + Math.cos(a) * 30} y1={50 + Math.sin(a) * 30} x2={50 + Math.cos(a) * 44} y2={50 + Math.sin(a) * 44} stroke={INK} strokeWidth={5} />
            <circle cx={50 + Math.cos(a) * 45} cy={50 + Math.sin(a) * 45} r={5} fill={color} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      <circle cx={50} cy={50} r={31} fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={40} cy={44} r={6} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={60} cy={44} r={6} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={41} cy={45} r={2.5} fill={INK} />
      <circle cx={61} cy={45} r={2.5} fill={INK} />
      <path d="M38 62 Q50 54 62 62" stroke={INK} strokeWidth={4} fill="none" />
    </svg>
  );
};
const RetroPC: React.FC<{ s: number; screen?: string; crack?: number; children?: React.ReactNode }> = ({ s, screen = "#0b3", crack = 0, children }) => (
  <div style={{ width: s, height: s * 0.95, position: "relative" }}>
    <svg width={s} height={s * 0.95} viewBox="0 0 100 95" style={{ position: "absolute", inset: 0 }}>
      <rect x={10} y={4} width={80} height={62} rx={6} fill="#E8DFC4" stroke={INK} strokeWidth={3.5} />
      <rect x={18} y={11} width={64} height={46} rx={3} fill={screen} stroke={INK} strokeWidth={3} />
      <rect x={30} y={66} width={40} height={8} fill="#D6CCAE" stroke={INK} strokeWidth={3} />
      <rect x={4} y={74} width={92} height={18} rx={3} fill="#E8DFC4" stroke={INK} strokeWidth={3.5} />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={12 + i * 8.6} y={79} width={6} height={4} fill="#b9ae8e" />
      ))}
    </svg>
    <div style={{ position: "absolute", left: s * 0.18, top: s * 0.11, width: s * 0.64, height: s * 0.46, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    {crack > 0 ? (
      <svg width={s} height={s * 0.95} viewBox="0 0 100 95" style={{ position: "absolute", inset: 0 }}>
        <path d="M30 14 L44 30 L38 36 L56 48 L50 54 M44 30 L62 22 M56 48 L72 40" stroke="#fff" strokeWidth={2.2} fill="none" opacity={crack} />
      </svg>
    ) : null}
  </div>
);
const Teletype: React.FC<{ s: number; lit?: boolean; label?: string }> = ({ s, lit, label }) => (
  <div style={{ width: s, textAlign: "center" }}>
    <svg width={s} height={s * 0.8} viewBox="0 0 100 80" style={{ filter: lit ? "drop-shadow(0 0 14px #45ff6a)" : undefined }}>
      <rect x={6} y={24} width={88} height={44} rx={6} fill="#D9D3BF" stroke={INK} strokeWidth={4} />
      <rect x={18} y={8} width={64} height={22} rx={3} fill="#f6f2e4" stroke={INK} strokeWidth={4} />
      <rect x={16} y={40} width={68} height={16} fill="#8b8574" stroke={INK} strokeWidth={3} />
      <circle cx={84} cy={32} r={4} fill={lit ? "#45ff6a" : "#355"} stroke={INK} strokeWidth={2} />
      <rect x={10} y={68} width={80} height={8} fill="#8b8574" stroke={INK} strokeWidth={3} />
    </svg>
    {label ? <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: s * 0.15, color: "#1d3d8f" }}>{label}</div> : null}
  </div>
);
const Creeper: React.FC<{ s: number }> = ({ s }) => {
  const { t } = useT();
  const d = `M6 44 Q 22 ${30 + Math.sin(t * 9) * 8} 38 44 T 70 44`;
  return (
    <svg width={s} height={s * 0.6} viewBox="0 0 100 60" style={{ filter: "drop-shadow(0 0 8px #45ff6a)" }}>
      <path d={d} stroke="#1c8f2a" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#3ee05a" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={78} cy={40} r={15} fill="#3ee05a" stroke={INK} strokeWidth={4} />
      <circle cx={74} cy={36} r={3} fill={INK} />
      <circle cx={84} cy={36} r={3} fill={INK} />
      <path d="M72 46 Q79 51 86 46" stroke={INK} strokeWidth={3} fill="none" />
      <path d="M30 40 Q26 26 36 22 Q40 34 30 40Z" fill="#3ee05a" stroke={INK} strokeWidth={2.5} />
    </svg>
  );
};
const Person: React.FC<{ s: number; shirt?: string; hair?: string; skin?: string }> = ({ s, shirt = "#2f6fe0", hair = "#2a1a0c", skin = "#d9a77a" }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M18 98 Q20 60 50 56 Q80 60 82 98Z" fill={shirt} stroke={INK} strokeWidth={4} />
    <circle cx={50} cy={34} r={20} fill={skin} stroke={INK} strokeWidth={4} />
    <path d="M30 30 Q32 10 50 11 Q70 11 70 30 Q60 21 50 23 Q40 21 30 30Z" fill={hair} stroke={INK} strokeWidth={3} />
    <circle cx={43} cy={36} r={2.4} fill={INK} />
    <circle cx={57} cy={36} r={2.4} fill={INK} />
    <path d="M43 44 Q50 49 57 44" stroke={INK} strokeWidth={3} fill="none" />
  </svg>
);
const Floppy: React.FC<{ s: number; label?: string; infected?: number; color?: string }> = ({ s, label, infected = 0, color = "#2b2f3a" }) => (
  <div style={{ width: s, height: s, position: "relative", filter: infected > 0 ? `drop-shadow(0 0 ${14 * infected}px rgba(255,40,40,0.95))` : "drop-shadow(3px 3px 0 rgba(0,0,0,0.4))" }}>
    <svg width={s} height={s} viewBox="0 0 100 100">
      <rect x={4} y={4} width={92} height={92} rx={4} fill={color} stroke={INK} strokeWidth={4} />
      <circle cx={50} cy={50} r={13} fill="#c9c9c9" stroke={INK} strokeWidth={3} />
      <circle cx={50} cy={50} r={5} fill={color} />
      <rect x={44} y={66} width={12} height={24} rx={6} fill="#c9c9c9" stroke={INK} strokeWidth={3} />
      <rect x={14} y={10} width={58} height={22} fill="#f5f1e2" stroke={INK} strokeWidth={2} />
    </svg>
    {label ? <div style={{ position: "absolute", left: s * 0.15, top: s * 0.13, width: s * 0.56, fontFamily: MONO, fontWeight: 800, fontSize: s * 0.12, color: infected > 0.5 ? RED : "#123", textAlign: "center", whiteSpace: "nowrap" }}>{label}</div> : null}
  </div>
);
const ExeIcon: React.FC<{ s: number; name: string; infected?: boolean; gone?: number }> = ({ s, name, infected, gone = 0 }) => (
  <div style={{ width: s * 1.5, textAlign: "center", opacity: 1 - gone, transform: `scale(${1 - gone * 0.6}) rotate(${gone * 40}deg)` }}>
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: infected ? "drop-shadow(0 0 10px rgba(255,40,40,0.9))" : "drop-shadow(2px 2px 0 rgba(0,0,0,0.35))" }}>
      <rect x={10} y={14} width={80} height={72} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
      <rect x={10} y={14} width={80} height={18} rx={6} fill="#2D6BE0" stroke={INK} strokeWidth={4} />
      <rect x={22} y={44} width={56} height={6} fill="#9bb" />
      <rect x={22} y={58} width={40} height={6} fill="#9bb" />
      {infected ? <circle cx={74} cy={70} r={12} fill={RED} stroke={INK} strokeWidth={3} /> : null}
    </svg>
    <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 700, fontSize: s * 0.2, color: "#fff", background: infected ? RED : "transparent", padding: "0 6px", textShadow: infected ? "none" : "1px 1px 2px #000", whiteSpace: "nowrap" }}>{name}</div>
  </div>
);
const Building: React.FC<{ s: number; kind: "corp" | "gov" | "uni"; infected?: number }> = ({ s, kind, infected = 0 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: infected > 0 ? `drop-shadow(0 0 ${18 * infected}px rgba(255,40,40,0.9))` : "drop-shadow(3px 3px 0 rgba(0,0,0,0.35))" }}>
    {kind === "corp" ? (
      <>
        <rect x={24} y={10} width={52} height={84} fill={infected > 0.5 ? "#f3b0b0" : "#9cc3f0"} stroke={INK} strokeWidth={4} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={32 + (i % 3) * 13} y={18 + Math.floor(i / 3) * 18} width={8} height={10} fill={infected > 0.5 ? RED : "#fff"} />
        ))}
      </>
    ) : kind === "gov" ? (
      <>
        <path d="M8 36 L50 10 L92 36Z" fill="#eee" stroke={INK} strokeWidth={4} />
        {[16, 34, 52, 70].map((x) => (
          <rect key={x} x={x} y={40} width={12} height={44} fill={infected > 0.5 ? "#f3b0b0" : "#eee"} stroke={INK} strokeWidth={3} />
        ))}
        <rect x={6} y={84} width={88} height={10} fill="#ccc" stroke={INK} strokeWidth={4} />
      </>
    ) : (
      <>
        <rect x={12} y={44} width={76} height={50} fill={infected > 0.5 ? "#f3b0b0" : "#e9d3a8"} stroke={INK} strokeWidth={4} />
        <path d="M30 44 Q50 10 70 44Z" fill="#c99a2e" stroke={INK} strokeWidth={4} />
        <rect x={42} y={66} width={16} height={28} fill="#6b4a22" stroke={INK} strokeWidth={3} />
        {[20, 68].map((x) => (
          <rect key={x} x={x} y={56} width={12} height={12} fill={infected > 0.5 ? RED : "#fff"} stroke={INK} strokeWidth={2} />
        ))}
      </>
    )}
  </svg>
);

// ---------- layout ----------
const PX = 40;
const PY = 360;
const PW = 1000;
const PH = 600;
const IW = PW - 16;
const IH = PH - 54 - 36 - 10;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
  { at: CUTS[4], side: "R" },
  { at: T.desde - 0.3, side: "L" },
];
const BW = 640;
const useBottomX = () => {
  const { t } = useT();
  let x = 400;
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const target = s.side === "L" ? 400 : 40;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ---------- cabecera de capítulo ----------
const CHAPTERS: { at: number; until: number; year: string; name: string; sub: string; color?: string }[] = [
  { at: 0, until: CUTS[0], year: "¿?", name: "EL PRIMER VIRUS PELIGROSO", sub: "¿cuál fue?", color: RED },
  { at: CUTS[0], until: CUTS[1], year: "1971", name: "CREEPER", sub: "ARPANET" },
  { at: CUTS[1], until: T.y1986 - 0.1, year: "1982", name: "ELK CLONER", sub: "Apple II" },
  { at: T.y1986 - 0.1, until: CUTS[3], year: "1986", name: "BRAIN", sub: "Lahore, Pakistán" },
  { at: CUTS[3], until: T.y1987 - 0.1, year: "¿?", name: "EL QUE DESTROZABA", sub: "¿cuál fue?", color: "#5a5a5a" },
  { at: T.y1987 - 0.1, until: T.llamaron, year: "1987", name: "¿ ? ? ?", sub: "Universidad Hebrea de Jerusalén", color: "#5a5a5a" },
  { at: T.llamaron, until: T.sigueme - 0.2, year: "1987", name: "JERUSALEM", sub: "borra programas en viernes 13", color: RED },
];
const chapterAt = (t: number) => CHAPTERS.find((x) => t >= x.at - 0.02 && t < x.until);
const Chapter: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const c = chapterAt(t);
  if (!c) return null;
  const p = sp(c.at, 260, 15);
  return (
    <Abs style={{ left: PX, top: 228, width: PW, height: 112, transform: `translateY(${(1 - p) * -40}px) scale(${0.9 + 0.1 * p})`, opacity: clamp01(p * 8) }}>
      <div style={{ display: "flex", alignItems: "stretch", height: "100%", background: "#fff", border: "4px solid #0842A8", borderRadius: 10, boxShadow: "0 16px 40px rgba(0,0,0,0.35)", overflow: "hidden" }}>
        <div style={{ width: 210, background: c.color ?? "#0842A8", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 64, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: -1 }}>{c.year}</div>
        <div style={{ flex: 1, padding: "8px 24px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 900, fontSize: c.name.length > 16 ? 44 : 58, color: INK, letterSpacing: 1, lineHeight: 1, whiteSpace: "nowrap" }}>{c.name}</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "#555", marginTop: 6 }}>{c.sub}</div>
        </div>
      </div>
    </Abs>
  );
};

// ---------- barra de tareas XP (arriba; el reloj marca el año) ----------
const Taskbar: React.FC = () => {
  const { t } = useT();
  const c = chapterAt(t) ?? CHAPTERS[CHAPTERS.length - 1];
  const tabs: [string, number][] = [
    ["creeper.bmp", T.y1971],
    ["elk.bmp", T.y1982],
    ["brain.bmp", T.y1986],
    ["virus.bmp", T.y1987],
  ];
  const vis = tabs.filter(([, at]) => t > at).slice(-2);
  return (
    <Abs style={{ left: 0, right: 0, top: 0, height: 74, background: "linear-gradient(180deg, #3C81F3 0%, #245EDC 30%, #1F51C4 85%, #1941A5 100%)", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 6px 20px rgba(0,0,0,0.35)" }}>
      <div style={{ height: 74, padding: "0 30px 0 18px", background: "linear-gradient(180deg, #3FA63F, #2B8C2B 60%, #1F7A1F)", borderRadius: "0 22px 22px 0", display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 900, fontStyle: "italic", fontSize: 34, color: "#fff", textShadow: "1px 1px 2px #000" }}>
        <div style={{ width: 30, height: 30, background: `conic-gradient(${RED} 0 25%, #3ED33E 0 50%, #2D9BF0 0 75%, ${YEL} 0)`, borderRadius: 4, transform: "skew(-6deg)" }} />
        inicio
      </div>
      {vis.map(([n]) => (
        <div key={n} style={{ height: 50, width: 200, background: "#3C81F3", border: "2px solid #1941A5", borderRadius: 6, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#fff", display: "flex", alignItems: "center", paddingLeft: 12 }}>
          {n}
        </div>
      ))}
      <div style={{ marginLeft: "auto", height: 74, padding: "0 22px", background: "linear-gradient(180deg, #19A0EC, #0E86D6)", borderLeft: "2px solid #0a5fa0", display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#fff" }}>
        <span>noticiasde.ia</span>
        <span style={{ fontWeight: 900, fontSize: 30 }}>{c.year}</span>
      </div>
    </Abs>
  );
};

// ---------- ventanas de abajo ----------
const Small: React.FC<{ from: number; to: number; title: string; children: React.ReactNode }> = ({ from, to, title, children }) => {
  const x = useBottomX();
  return (
    <Pop at={from} until={to} x={x} y={1215}>
      <Win title={title} w={BW} h={170}>
        {children}
      </Win>
    </Pop>
  );
};
const NOTES: { at: number; until: number; file: string; text: string }[] = [
  { at: T.creeper, until: CUTS[1], file: "creeper.txt", text: "Salta de ordenador en ordenador. No rompe nada." },
  { at: T.chaval, until: T.cada - 0.05, file: "elk.txt", text: "Se copia de disquete en disquete." },
  { at: T.hermanos, until: T.aun - 0.05, file: "brain.txt", text: "Se mete en el arranque del disquete." },
  { at: T.aparece, until: T.espera1 - 0.05, file: "virus.txt", text: "Se esconde dentro de los programas..." },
  { at: T.epidemia, until: T.sigueme - 0.2, file: "jerusalem.txt", text: "Viernes 13 = programas borrados." },
];
const Notepad: React.FC = () => {
  const { t } = useT();
  const x = useBottomX();
  const n = NOTES.find((k) => t >= k.at - 0.02 && t < k.until);
  if (!n) return null;
  return (
    <Pop at={n.at} until={n.until} x={x} y={995}>
      <Win title={`${n.file} - Bloc de notas`} w={BW} h={200} menu={NOTE_MENU} bodyBg="#fff" icon="#9fd3ff">
        <div style={{ padding: "10px 16px", fontFamily: MONO, fontWeight: 700, fontSize: 31, color: INK, lineHeight: 1.25 }}>
          {typedS(n.text, t, n.at + 0.1, 30)}
          <Caret />
        </div>
      </Win>
    </Pop>
  );
};

// ---------- ventana Paint principal ----------
const Paint: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; bg?: string }> = ({ from, to, title, children, bg = "#fff" }) => (
  <Pop at={from} until={to} x={PX} y={PY}>
    <Win title={`${title} - Paint`} w={PW} h={PH} menu={PAINT_MENU} bodyBg={bg}>
      {children}
    </Win>
  </Pop>
);

// GANCHO
const ErrDialog: React.FC<{ msg: string }> = ({ msg }) => (
  <Win title="virus.exe - Error" w={560} h={200} icon={RED}>
    <div style={{ display: "flex", gap: 22, padding: "22px 22px", alignItems: "center" }}>
      <svg width={70} height={70} viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={18} fill={RED} stroke="#7a0c0c" strokeWidth={2} />
        <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: INK }}>{msg}</div>
    </div>
  </Win>
);
// navegador XP (Internet Explorer) con una captura real de la web; se desplaza/zoom hacia la zona que importa
const IE: React.FC<{ from: number; to: number; site: string; url: string; src: string; y0: number; y1?: number; z0?: number; z1?: number; ox?: number; children?: React.ReactNode }> = ({ from, to, site, url, src, y0, y1, z0 = 1, z1, ox = 50, children }) => {
  const { t } = useT();
  const p = ease(t, from + 0.25, Math.max(0.6, to - from - 0.4), Easing.inOut(Easing.cubic));
  const y = y0 + ((y1 ?? y0) - y0) * p;
  const z = z0 + ((z1 ?? z0) - z0) * p;
  const k = IW / 2000; // capturas a 2000 px de ancho
  return (
    <Pop at={from} until={to} x={PX} y={PY}>
      <Win title={`${site} - Microsoft Internet Explorer`} w={PW} h={PH} bodyBg="#fff" icon="#2D9BF0">
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 44, background: XPBEIGE, borderBottom: "1px solid #b8b4a2", display: "flex", alignItems: "center", gap: 10, padding: "0 10px", zIndex: 2 }}>
          <span style={{ fontFamily: SANS, fontSize: 20, color: "#555" }}>Dirección</span>
          <div style={{ flex: 1, height: 30, background: "#fff", border: "1px solid #7f9db9", fontFamily: SANS, fontSize: 20, lineHeight: "30px", paddingLeft: 8, color: "#111", whiteSpace: "nowrap", overflow: "hidden" }}>{url}</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#fff", background: "linear-gradient(180deg,#3FA63F,#1F7A1F)", padding: "2px 10px", borderRadius: 4 }}>Ir</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 44, bottom: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: IW, transform: `scale(${z}) translateY(${-y * k}px)`, transformOrigin: `${ox}% 0%` }}>
            <Img src={staticFile(IMG(src))} style={{ width: IW, display: "block" }} />
          </div>
          {children}
        </div>
      </Win>
    </Pop>
  );
};
const Tint: React.FC<{ c: string; o?: number }> = ({ c, o = 0.3 }) => <AbsoluteFill style={{ background: c, opacity: o, mixBlendMode: "multiply" }} />;
const Crack: React.FC<{ p: number }> = ({ p }) =>
  p > 0 ? (
    <svg width={IW} height={IH} viewBox="0 0 100 60" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
      <path d="M30 8 L42 22 L37 27 L52 36 L47 42 M42 22 L58 15 M52 36 L66 31 L74 40" stroke="#fff" strokeWidth={0.6} fill="none" opacity={p} />
    </svg>
  ) : null;

// GANCHO: un IBM PC real que se vuelve rojo y escupe errores
const Hook: React.FC = () => {
  const { t } = useT();
  if (t > CUTS[0] + 0.25) return null;
  const errs = Array.from({ length: 8 }).map((_, i) => ({ at: 0.15 + i * 0.27, x: 60 + (i % 4) * 110, y: 430 + i * 58 }));
  const g = Math.sin(t * 40) > 0.6 ? 1 : 0;
  return (
    <>
      <Pop at={0} until={T.no - 0.05} x={PX} y={PY}>
        <Win title="virus.exe" w={PW} h={PH} bodyBg="#000">
          <Photo src="ibmpc.jpg" w={IW} h={IH + 36} pos="50% 30%" zoom={[0, 1.25, 2.5]} />
          <Tint c="#ff2020" o={0.55 + 0.2 * g} />
          <AbsoluteFill style={{ background: `repeating-linear-gradient(180deg, rgba(0,0,0,0.25) 0 3px, transparent 3px 7px)`, transform: `translateX(${g * 14}px)` }} />
        </Win>
      </Pop>
      {errs.map((e, i) => (
        <Pop key={i} at={e.at} until={T.no - 0.05} x={e.x} y={e.y}>
          <ErrDialog msg={["Archivo dañado", "El programa no responde", "Disco ilegible", "Acceso denegado"][i % 4]} />
        </Pop>
      ))}
      <Paint from={T.no - 0.05} to={CUTS[0]} title="historia_virus.bmp">
        <div style={{ position: "absolute", left: 60, right: 60, top: 282, height: 8, background: "#0842A8", borderRadius: 4 }} />
        {[0, 1, 2, 3].map((i) => (
          <In2 key={i} at={T.no + 0.1 + i * 0.25} x={30 + i * 238 + 105 - 13} y={273}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: "#0842A8", border: "4px solid #fff", boxShadow: "0 0 0 3px #0842A8" }} />
          </In2>
        ))}
        {["1971", "1982", "1986", "1987"].map((y, i) => (
          <In2 key={y} at={T.no + 0.1 + i * 0.25} x={30 + i * 238} y={90} from="up">
            <div style={{ width: 210, textAlign: "center", position: "relative" }}>
              <div style={{ width: 160, height: 160, margin: "0 auto", border: "5px solid #000", background: "#f2f2f2", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: "#0842A8" }}>?</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, marginTop: 64, color: INK }}>{y}</div>
            </div>
          </In2>
        ))}
      </Paint>
    </>
  );
};

// 1971 · Creeper
const CreeperScene: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <IE from={CUTS[0]} to={T.creeper + 0.3} site="El País" url="https://elpais.com/tecnologia/2021-05-20/atrapame-si-puedes-el-inocente-primer-virus..." src="elpais_creeper.png" y0={300} y1={420} z0={1.2} z1={1.6} ox={25} />
      <Paint from={T.creeper + 0.3} to={T.arpanet - 0.05} title="teletipo_1971.bmp">
        <Photo src="teletipo.jpg" w={IW} h={IH} pos="50% 40%" zoom={[T.creeper, 1.15, 2]} />
        <In2 at={T.creeper + 0.4} x={40} y={300} from="left">
          <div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 56, color: "#3ee05a", background: "#000", padding: "4px 18px", border: "4px solid #3ee05a" }}>CREEPER</div>
        </In2>
      </Paint>
      <Paint from={T.arpanet - 0.05} to={T.im - 0.05} title="arpanet.bmp">
        <Photo src="arpanet.png" w={IW} h={IH} pos="45% 45%" zoom={[T.arpanet, 1.25, 1.4]} />
        <In2 at={T.arpanet + 0.15} x={300} y={190}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#fff", background: "#0842A8", padding: "6px 26px", border: "5px solid #000", boxShadow: "6px 6px 0 #000" }}>ARPANET</div>
        </In2>
      </Paint>
      <Paint from={T.im - 0.05} to={CUTS[1]} title="creeper.bmp" bg="#000">
        <Photo src="creeper_msg.png" w={IW} h={IH} fit="contain" pos="50% 50%" zoom={[T.im, 1.1, 1.4]} />
        <Badge at={T.broma1} rot={-8} color={GREEN} size={64} style={{ left: 560, top: 330 }}>
          BROMA
        </Badge>
      </Paint>
      <Small from={T.y1971 + 0.3} to={CUTS[1]} title="daños.txt">
        <Damage n={0} />
      </Small>
    </>
  );
};
const Damage: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "12px 22px" }}>
    <svg width={70} height={70} viewBox="0 0 40 40">
      <circle cx={20} cy={20} r={18} fill={GREEN} />
      <path d="M10 21 L17 28 L30 13" stroke="#fff" strokeWidth={5} fill="none" />
    </svg>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>
      Archivos destruidos: <span style={{ fontFamily: MONO, color: GREEN, fontSize: 56 }}>{n}</span>
    </div>
  </div>
);

// 1982 · Elk Cloner
const ElkScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const boots = Math.min(50, Math.max(1, Math.floor(1 + ((t - T.cincuenta) / Math.max(0.3, T.poema - 0.2 - T.cincuenta)) * 49)));
  return (
    <>
      <IE from={CUTS[1]} to={T.apple - 0.05} site="Elk Cloner - Wikipedia" url="https://es.wikipedia.org/wiki/Elk_Cloner" src="wiki_elk.png" y0={380} y1={560} z0={1.5} z1={1.9} ox={0}>
        {t > T.quince ? <div style={{ position: "absolute", left: 20, top: 150, width: 940, height: 120, border: `6px solid ${RED}`, boxShadow: `0 0 26px ${RED}`, transform: `scale(${0.9 + 0.1 * sp(T.quince, 300, 14)})` }} /> : null}
        <Badge at={T.quince} rot={6} color="#0842A8" size={64} style={{ left: 560, top: 330 }}>
          15 AÑOS
        </Badge>
      </IE>
      <Paint from={T.apple - 0.05} to={T.poema - 0.05} title="apple_ii.bmp">
        <Photo src="apple2.jpg" w={IW} h={IH} fit="contain" zoom={[T.apple, 1.08, 2]} />
        <In2 at={T.cada} x={-20} y={240} from="left">
          <Photo src="floppy.jpg" w={420} h={210} fit="cover" style={{ border: "4px solid #000", boxShadow: t > T.cada + 0.4 ? "0 0 30px rgba(255,40,40,0.9)" : "4px 4px 0 #000" }} />
        </In2>
      </Paint>
      <Paint from={T.poema - 0.05} to={CUTS[2]} title="elk_cloner.bmp" bg="#000">
        <Photo src="elkpoem.png" w={IW} h={IH} pos="20% 20%" zoom={[T.poema, 1.15, 1.2]} />
        <Badge at={T.otra} rot={-8} color={GREEN} size={60} style={{ left: 470, top: 330 }}>
          OTRA BROMA
        </Badge>
      </Paint>
      <Small from={T.cada} to={CUTS[2]} title="arranques.exe">
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "8px 22px" }}>
          <div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 76, color: boots >= 50 ? RED : "#0842A8", width: 130 }}>{boots}</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: INK }}>
            arranques
            <div style={{ width: 380, height: 24, border: "2px solid #7f9db9", background: "#fff", marginTop: 8 }}>
              <div style={{ width: `${(boots / 50) * 100}%`, height: "100%", background: "repeating-linear-gradient(90deg, #2DAA3A 0 18px, transparent 18px 22px)" }} />
            </div>
          </div>
        </div>
      </Small>
    </>
  );
};

// 1986 · Brain
const BrainScene: React.FC = () => {
  const { t } = useT();
  const z = 1 + 0.9 * ease(t, T.nombre - 0.4, 0.6, Easing.inOut(Easing.cubic));
  const pan = 35 + 30 * ease(t, T.direccion - 0.2, 0.5, Easing.inOut(Easing.cubic)) + 35 * ease(t, T.telefono - 0.3, 0.4, Easing.inOut(Easing.cubic));
  return (
    <>
      <IE from={CUTS[2]} to={T.pakistan - 0.05} site="TIME" url="https://time.com/archive/6713325/technology-you-must-be-punished" src="time_brain.png" y0={0} y1={200} z0={1.45} z1={1.7} ox={0} />
      <Paint from={T.pakistan - 0.05} to={T.hermanos - 0.05} title="lahore.bmp">
        <Photo src="lahore.jpg" w={IW} h={IH} pos="50% 60%" zoom={[T.pakistan, 1.15, 2.5]} />
        <In2 at={T.pakistan + 0.1} x={30} y={24}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#fff", background: "#01411C", padding: "4px 20px", border: "4px solid #fff" }}>Lahore, Pakistán</div>
        </In2>
      </Paint>
      <IE from={T.hermanos - 0.05} to={T.pc - 0.05} site="The Juggernaut" url="https://www.thejuggernaut.com/pakistan-brain-computer-virus" src="juggernaut_brain.png" y0={150} y1={560} z0={1.3} z1={1.3} ox={30}>
        <Badge at={T.brain} rot={-5} color={RED} size={64} style={{ left: 560, top: 360 }}>
          BRAIN
        </Badge>
      </IE>
      <Paint from={T.pc - 0.05} to={T.dentro - 0.05} title="ibm_pc.bmp">
        <Photo src="ibmpc.jpg" w={IW} h={IH} fit="contain" zoom={[T.pc, 1.1, 1]} />
        <Badge at={T.pc} rot={-6} color={RED} size={54} style={{ left: 330, top: 390 }}>
          1er VIRUS DE PC
        </Badge>
      </Paint>
      <Paint from={T.dentro - 0.05} to={CUTS[3]} title="brain_codigo.bmp" bg="#000">
        {/* captura real del sector de arranque de Brain: se baja por la columna de texto (nombres, dirección, teléfono) */}
        <div style={{ position: "absolute", left: 0, top: 0, width: IW, height: IH, transform: `scale(${z})`, transformOrigin: `100% ${pan}%` }}>
          <Img src={staticFile(IMG("brain.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "100% 50%" }} />
        </div>
        <Badge at={T.telefono} until={T.aun} rot={-8} color={RED} size={62} style={{ left: 30, top: 40 }}>
          ¡SU TELÉFONO!
        </Badge>
      </Paint>
      <Small from={T.aun} to={CUTS[3]} title="daños.txt">
        <Damage n={0} />
      </Small>
    </>
  );
};

// pregunta + 1987
const FILES = ["EDIT.EXE", "DBASE.EXE", "WP.EXE", "CALC.COM", "LOTUS.EXE", "PAINT.EXE", "GAME.COM", "NOTAS.EXE"];
const QuestionScene: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Paint from={CUTS[3]} to={T.y1987 - 0.1} title="pregunta.bmp" bg="#111">
        <Photo src="ibmpc.jpg" w={IW} h={IH} pos="50% 25%" zoom={[CUTS[3], 1.3, 2.5]} style={{ filter: "grayscale(0.6) brightness(0.6)" }} />
        <Tint c="#ff3030" o={0.35 * ease(t, T.destrozaba, 0.2)} />
        <Crack p={ease(t, T.destrozaba, 0.2)} />
        <In2 at={T.destrozaba - 0.2} x={590} y={70} from="right">
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {["FOTOS", "TRABAJO", "PROGRAMAS"].map((n, i) => {
              const p = ease(t, T.destrozaba + 0.2 + i * 0.15, 0.35);
              return (
                <div key={n} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 42, color: "#fff", background: p > 0.5 ? "#6a1010" : "#333", padding: "8px 20px", border: "3px solid #777", transform: `rotate(${(i - 1) * 3 + p * (i % 2 ? 16 : -12)}deg) translateY(${p * 26}px)`, textDecoration: p > 0.5 ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 6 }}>
                  {n}
                </div>
              );
            })}
          </div>
        </In2>
      </Paint>
      <Paint from={T.y1987 - 0.1} to={T.aparece - 0.05} title="universidad_hebrea.bmp">
        <Photo src="scopus.jpg" w={IW} h={IH} pos="40% 40%" zoom={[T.y1987, 1.15, 3]} />
        <In2 at={T.universidad} x={24} y={24}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff", background: "#0842A8", padding: "4px 18px", border: "4px solid #fff" }}>Universidad Hebrea · Jerusalén</div>
        </In2>
      </Paint>
      <Paint from={T.aparece - 0.05} to={CUTS[4]} title="C:\PROGRAMAS" bg="#3A6EA5">
        {FILES.map((f, i) => (
          <In2 key={f} at={T.aparece + i * 0.05} x={30 + (i % 4) * 240} y={40 + Math.floor(i / 4) * 230}>
            <ExeIcon s={130} name={f} infected={t > T.esconde + i * 0.16} />
          </In2>
        ))}
        {t > T.espera1 ? <Arrow x={470 + Math.sin(t * 2) * 30} y={200} hour /> : null}
      </Paint>
    </>
  );
};

// calendario que pasa días hasta el viernes 13
const DAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const Calendar: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.espera1 - 0.05 || t > T.cualquier + 0.2) return null;
  const p = clamp01((t - T.espera1) / Math.max(0.5, T.viernes - T.espera1));
  const n = Math.floor(Easing.in(Easing.quad)(p) * 26);
  const hit = t >= T.viernes;
  const day = hit ? "VIERNES" : DAYS[(n + 2) % 7];
  const num = hit ? 13 : ((n + 20) % 30) + 1;
  const s = hit ? sp(T.viernes, 300, 12) : 1;
  return (
    <Small from={T.espera1} to={T.cualquier} title="calendario.exe">
      <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "4px 22px", transform: `scale(${hit ? 1.6 - 0.6 * s : 1})`, transformOrigin: "30% 50%" }}>
        <div style={{ width: 96, height: 100, background: "#fff", border: `4px solid ${hit ? RED : "#333"}`, textAlign: "center" }}>
          <div style={{ background: hit ? RED : "#0842A8", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 16, padding: 2 }}>1988</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: hit ? RED : INK, lineHeight: "72px" }}>{num}</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: hit ? 64 : 50, color: hit ? RED : INK, textTransform: "capitalize" }}>{day}</div>
      </div>
    </Small>
  );
};

// respuesta
const ZONES = [
  [170, 120, 170, 90],
  [450, 100, 120, 60],
  [530, 170, 70, 40],
  [620, 120, 200, 100],
  [260, 280, 80, 80],
  [790, 320, 70, 40],
];
const AnswerScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const gone = (i: number) => ease(t, T.borra + i * 0.1, 0.3, Easing.in(Easing.cubic));
  const deleted = FILES.reduce((a, _, i) => a + (gone(i) > 0.9 ? 1 : 0), 0);
  return (
    <>
      <IE from={CUTS[4]} to={T.cualquier - 0.05} site="Graham Cluley" url="https://grahamcluley.com/friday-13th-virus/" src="cluley_jerusalem.png" y0={950} y1={1060} z0={1.5} z1={1.6} ox={0}>
        <Tint c="#ff2020" o={0.25} />
        <Badge at={T.viernes} rot={-6} color={RED} size={90} style={{ left: 40, top: 40 }}>
          VIERNES 13
        </Badge>
      </IE>
      <Paint from={T.cualquier - 0.05} to={T.llamaron - 0.05} title="C:\PROGRAMAS" bg="#3A6EA5">
        {FILES.map((f, i) => (
          <div key={f} style={{ position: "absolute", left: 30 + (i % 4) * 240, top: 40 + Math.floor(i / 4) * 230 }}>
            <ExeIcon s={130} name={f} infected gone={gone(i)} />
          </div>
        ))}
        {t < T.borra ? <Arrow x={120 + ((t - T.cualquier) / Math.max(0.3, T.borra - T.cualquier)) * 60} y={140} click={Math.sin(t * 20) > 0.6 ? 1 : 0} /> : null}
        <Badge at={T.borra} rot={-8} color={RED} size={80} style={{ left: 280, top: 190 }}>
          ¡BORRADO!
        </Badge>
      </Paint>
      <Small from={T.cualquier} to={T.y1988 - 0.05} title="Papelera de reciclaje">
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "8px 22px" }}>
          <svg width={80} height={80} viewBox="0 0 40 40">
            <path d="M8 10 H32 L29 37 H11Z" fill="#dfe8f2" stroke={INK} strokeWidth={2.5} />
            <rect x={6} y={6} width={28} height={5} fill="#9fb4c8" stroke={INK} strokeWidth={2} />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: INK }}>
            Programas borrados: <span style={{ fontFamily: MONO, color: RED, fontSize: 58 }}>{deleted}</span>
          </div>
        </div>
      </Small>
      <IE from={T.llamaron - 0.05} to={T.y1988 - 0.05} site="Panda Security" url="https://www.pandasecurity.com/mediacenter/malware/famous-virus-history-friday-13th" src="panda_jerusalem.png" y0={340} y1={390} z0={1.5} z1={1.6} ox={0}>
        <Badge at={T.llamaron + 0.4} rot={-5} color={RED} size={76} style={{ left: 380, top: 330 }}>
          JERUSALEM
        </Badge>
      </IE>
      <Paint from={T.y1988 - 0.05} to={T.empresas - 0.05} title="epidemia_1988.bmp" bg="#d7e8f8">
        <Photo src="worldmap.png" w={IW} h={IH} fit="contain" style={{ opacity: 0.75 }} />
        {Array.from({ length: 48 }).map((_, i) => {
          const at = T.provoco + rnd(i + 5) * Math.max(0.6, T.mundo - T.provoco + 0.3);
          if (t < at) return null;
          const z = ZONES[i % ZONES.length];
          return <div key={i} style={{ position: "absolute", left: z[0] + rnd(i) * z[2], top: z[1] + rnd(i + 50) * z[3], width: 26, height: 26, borderRadius: "50%", background: RED, border: "3px solid #600", transform: `scale(${sp(at, 260, 12)})`, boxShadow: "0 0 16px rgba(255,0,0,0.8)" }} />;
        })}
        <In2 at={T.y1988} x={24} y={18}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", background: RED, padding: "2px 20px", border: "4px solid #000" }}>1988</div>
        </In2>
        <Badge at={T.epidemia} rot={-5} color={RED} size={54} style={{ left: 320, top: 400 }}>
          1ª GRAN EPIDEMIA
        </Badge>
      </Paint>
      <IE from={T.empresas - 0.05} to={T.desde - 0.05} site="Securelist (Kaspersky)" url="https://securelist.com/once-upon-a-time/30090/" src="securelist_jerusalem.png" y0={1110} y1={1130} z0={1.9} z1={2.05} ox={0}>
        {(
          [
            ["Empresas", T.empresas],
            ["Gobiernos", T.gobiernos],
            ["Universidades", T.universidades],
          ] as const
        ).map(([n, at], i) => (
          <Badge key={n} at={at} rot={-4 + i * 4} color={RED} size={38} style={{ left: [20, 285, 580][i], top: 360 }}>
            {n}
          </Badge>
        ))}
      </IE>
      <Paint from={T.desde - 0.05} to={T.tu - 0.05} title="broma.bmp">
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: GREEN, border: `10px solid ${GREEN}`, padding: "0 40px", transform: "rotate(-6deg)" }}>BROMA</div>
            <svg width={760} height={300} viewBox="0 0 76 30" preserveAspectRatio="none" style={{ position: "absolute", left: -40, top: -20 }}>
              <path d={`M4 4 L${4 + 68 * ease(t, T.broma3 - 0.25, 0.25)} ${4 + 22 * ease(t, T.broma3 - 0.25, 0.25)}`} stroke={RED} strokeWidth={3} strokeLinecap="round" />
              <path d={`M72 4 L${72 - 68 * ease(t, T.broma3, 0.25)} ${4 + 22 * ease(t, T.broma3, 0.25)}`} stroke={RED} strokeWidth={3} strokeLinecap="round" />
            </svg>
          </div>
        </AbsoluteFill>
      </Paint>
      <Paint from={T.tu - 0.05} to={T.sigueme - 0.2} title="encender.bmp" bg="#0b2e78">
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b2e78, #2a62d6)" }} />
        <Photo src="ibmpc.jpg" w={IW} h={IH} pos="50% 30%" zoom={[T.tu, 1.15, 2]} />
        <Tint c="#ff2020" o={0.2} />
        <In2 at={T.viernes2 - 0.25} x={540} y={110} from="right">
          <Win title="Encender" w={410} h={250}>
            <div style={{ padding: 18, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: INK }}>¿Encender el equipo?</div>
            <div style={{ display: "flex", gap: 20, paddingLeft: 30 }}>
              {["Sí", "No"].map((b) => (
                <div key={b} style={{ width: 140, height: 54, borderRadius: 6, border: "2px solid #003c74", background: "linear-gradient(180deg, #fff, #ddd)", fontFamily: SANS, fontWeight: 700, fontSize: 28, textAlign: "center", lineHeight: "52px" }}>
                  {b}
                </div>
              ))}
            </div>
          </Win>
        </In2>
        {t > T.viernes2 ? <Arrow x={660 + Math.sin(t * 3) * 90} y={330} /> : null}
      </Paint>
    </>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0.6, g: "point" },
  { at: T.no, g: "shrug" },
  { at: T.y1971, g: "explain" },
  { at: T.im, g: "point" },
  { at: T.broma1, g: "cheer" },
  { at: T.y1982, g: "explain" },
  { at: T.cincuenta, g: "point" },
  { at: T.otra, g: "shrug" },
  { at: T.pero, g: "point" },
  { at: T.brain, g: "explain" },
  { at: T.telefono, g: "cheer" },
  { at: T.aun, g: "shrug" },
  { at: T.entonces, g: "explain" },
  { at: T.aparece, g: "point" },
  { at: T.espera1, g: "explain" },
  { at: T.viernes, g: "point" },
  { at: T.borra, g: "shrug" },
  { at: T.llamaron, g: "point" },
  { at: T.epidemia, g: "explain" },
  { at: T.desde, g: "shrug" },
  { at: T.tu, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  const pin = sp(cur.at + (idx === 0 ? 1.6 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout) * (1 - ease(t, T.sigueme - 0.2, 0.3));
  const R = cur.side === "R";
  const restX = R ? 1080 - 165 : 165;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1515 + Math.sin(t * 3.1) * 6;
  const hops = [T.broma1, T.telefono, T.viernes, T.borra];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (5 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 140, top: base - 34, width: 280, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,20,0,0.5), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos 1–3 palabras, estilo selección de Windows ----------
const KEY = new Set(
  ["peligroso", "primero", "creeper", "arpanet", "broma", "15", "quince", "elk", "cloner", "apple", "50", "cincuenta", "poema", "ojo", "pakistan", "brain", "pc", "telefono", "nada", "destrozaba", "espera", "viernes", "13", "borra", "jerusalem", "1988", "epidemia", "mundo", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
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
const Captions: React.FC = () => {
  const { t } = useT();
  const bx = useBottomX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  return (
    <Abs style={{ top: 1408, left: bx, width: BW, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 10, background: "#fff", border: "4px solid #000", boxShadow: "5px 5px 0 #000", padding: "6px 14px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1, color: !said ? "#999" : key ? "#fff" : "#000", background: said && key ? XPBLUE : "transparent", padding: "0 8px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.82)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={380} />
    </Abs>
  );
};

export const PrimerVirusReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(1, clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.pero, T.telefono, T.destrozaba, T.viernes, T.borra, T.llamaron + 0.4, T.epidemia].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 16 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  const redFlash = t > T.viernes && t < T.viernes + 0.5 ? 1 - (t - T.viernes) / 0.5 : 0;
  return (
    <AbsoluteFill style={{ background: "#1F6FE0", overflow: "hidden" }}>
      <Desktop />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Chapter />
        <Hook />
        <CreeperScene />
        <ElkScene />
        <BrainScene />
        <QuestionScene />
        <AnswerScene />
        <Calendar />
        <Notepad />
        <Outro />
      </AbsoluteFill>
      <Taskbar />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,10,30,0.4))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {redFlash > 0 ? <AbsoluteFill style={{ background: `rgba(255,0,0,${redFlash * 0.35})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile(MIX)} />}
    </AbsoluteFill>
  );
};
