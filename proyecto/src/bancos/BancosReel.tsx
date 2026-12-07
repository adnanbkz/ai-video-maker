// Vídeo: los bancos echan a los agentes de IA de tu cuenta (2026-11-14). ~67 s, voz Emilio.
// Mundo visual: "bóveda bancaria / app del banco": tarjetas blancas tipo app, monitor de accesos arriba que evoluciona,
// pantalla de detalle que cambia con cada frase, capturas reales (Wells Fargo, Chase, Muse, CFPB, artículo) y logos reales.
// Fondo distinto en cada bloque: acero (gancho), azul noche (agentes), rojo (Wells Fargo), ámbar (juez), verde/oro (dinero).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../bancos.timing.json";
import envJson from "../bancos.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.2;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`bancos/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const BLUE = "#1F6FEB";
const TEAL = "#14D3D6";

export const T = {
  cuenta: A("cuenta"),
  hablo: A("hablo"),
  muse: A("muse"),
  meta: A("meta"),
  entran: A("entran"),
  usuario: A("usuario"),
  contrasena0: A("contrasena", 0),
  miran: A("miran"),
  saldo: A("saldo"),
  mover: A("mover"),
  charles: A("charles"),
  bloquea: A("bloquea"),
  decenas: A("decenas"),
  y_miedo: A("¿y|y", 2),
  miedo: A("miedo"),
  pero0: A("pero", 0),
  fuerte: A("fuerte"),
  desde: A("desde"),
  n24: A("24|veinticuatro"),
  wells: A("wells"),
  si: A("si"),
  agente1: A("agente", 0),
  contrasena1: A("contrasena", 1),
  querias: A("querias"),
  culpa: A("culpa"),
  jpm: A("jpmorgan"),
  bank: A("bank"),
  avisan: A("avisan"),
  y_puerta: A("y", 4),
  puerta: A("puerta"),
  habia: A("habia"),
  norma: A("norma"),
  estados: A("estados"),
  api: A("api"),
  juez: A("juez"),
  frenado: A("frenado"),
  asi: A("asi"),
  camino: A("camino"),
  los2: A("los", 3),
  seguridad: A("seguridad"),
  dar: A("dar"),
  riesgo: A("riesgo"),
  pero1: A("pero", 1),
  analista: A("analista"),
  jim: A("jim"),
  sospecha: A("sospecha"),
  un3: A("un", -1),
  sacar: A("sacar"),
  dinero1: A("dinero", 1),
  llevarlo: A("llevarlo"),
  intereses: A("intereses"),
  protegen: A("protegen"),
  ti: A("ti"),
  negocio: A("negocio"),
  leo: A("leo"),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.hablo - 0.15, T.pero0 - 0.15, T.y_puerta - 0.15, T.los2 - 0.15, T.sigueme - 0.15];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#4b6070", b: "#22303d", c: "#0e1620", glow: "rgba(150,220,255,0.25)", warm: "rgba(255,190,110,0.22)" }, // acero
  { a: "#23407a", b: "#13234a", c: "#080f24", glow: "rgba(90,160,255,0.30)", warm: "rgba(20,211,214,0.20)" }, // noche
  { a: "#8a1d2a", b: "#4d0f1a", c: "#22060c", glow: "rgba(255,90,90,0.30)", warm: "rgba(255,205,60,0.22)" }, // rojo
  { a: "#7a5222", b: "#3f2a12", c: "#1c1208", glow: "rgba(255,200,120,0.30)", warm: "rgba(255,240,200,0.18)" }, // ámbar
  { a: "#1d6b4c", b: "#0f3b2b", c: "#061a13", glow: "rgba(120,255,190,0.25)", warm: "rgba(242,179,61,0.30)" }, // verde/oro
  { a: "#2b3a6e", b: "#161f40", c: "#0a0f22", glow: "rgba(20,211,214,0.30)", warm: "rgba(242,179,61,0.22)" }, // cierre
];
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse at 50% 30%, ${g.a} 0%, ${g.b} 45%, ${g.c} 100%)` }}>
      <div style={{ position: "absolute", left: -200 + Math.sin(t * 0.5 + i) * 200, top: 150 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: Math.cos(t * 0.3) * 140, top: 1050, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${g.warm} 0%, transparent 62%)` }} />
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b1018" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {/* monedas, candados y tarjetas desenfocadas flotando: profundidad */}
      {Array.from({ length: 12 }).map((_, i) => {
        const w = 70 + rnd(i) * 150;
        const kind = i % 3;
        const y = ((rnd(i + 40) * 2100 - t * 22 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 80 + Math.sin(t * 0.3 + i) * 30,
              top: y,
              width: w,
              height: kind === 2 ? w * 0.63 : w,
              borderRadius: kind === 0 ? "50%" : kind === 1 ? 18 : 14,
              background: kind === 0 ? "radial-gradient(circle at 35% 30%, #ffe39a, #c98a1a)" : kind === 1 ? "rgba(255,255,255,0.16)" : "linear-gradient(135deg, rgba(255,255,255,0.22), rgba(120,170,255,0.12))",
              border: kind === 1 ? "6px solid rgba(255,255,255,0.14)" : "none",
              filter: `blur(${7 + (i % 4) * 3}px)`,
              opacity: 0.55,
              transform: `rotate(${Math.sin(t * 0.4 + i) * 20}deg)`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; instant?: boolean; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", instant, from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.2) return null;
  const p = instant ? 1 : sp(at, 230, 16);
  const out = ease(t, until, 0.18, Easing.in(Easing.cubic));
  const tr =
    from === "up"
      ? `translateY(${(1 - p) * 160}px)`
      : from === "left"
        ? `translateX(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)`
        : from === "right"
          ? `translateX(${(1 - p) * 260}px) rotate(${(1 - p) * 6}deg)`
          : `scale(${0.6 + 0.4 * p})`;
  return (
    <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>
      {children}
    </Abs>
  );
};
// tarjeta tipo app de banco
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; style?: React.CSSProperties; bodyBg?: string }> = ({ title, w, h, children, accent = BLUE, dark, style, bodyBg }) => (
  <div style={{ width: w, height: h, borderRadius: 34, background: dark ? "#111725" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 70, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", background: dark ? "#1a2233" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <Lock s={30} color={accent} />
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: dark ? "#fff" : INK, whiteSpace: "nowrap", overflow: "hidden" }}>{title}</div>
      <div style={{ display: "flex", gap: 8 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: dark ? "#3a455c" : "#c9d0dc" }} />
        ))}
      </div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Lock: React.FC<{ s: number; color?: string; open?: number }> = ({ s, color = INK, open = 0 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <path d={`M12 18 V12 a8 8 0 0 1 16 0 V${18 - open * 6}`} fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round" transform={open ? `translate(${open * 8} ${-open * 3})` : undefined} />
    <rect x="7" y="17" width="26" height="20" rx="5" fill={color} />
    <circle cx="20" cy="26" r="3" fill="#fff" />
  </svg>
);
// agente de IA: cabeza de robot propia (sin emojis)
const Robot: React.FC<{ s: number; t: number; mood?: "ok" | "sad" | "evil"; color?: string }> = ({ s, t, mood = "ok", color = "#8B7CFF" }) => {
  const blink = Math.sin(t * 2.3) > 0.97 ? 0.15 : 1;
  return (
    <svg width={s} height={s * 1.05} viewBox="0 0 200 210">
      <line x1="100" y1="34" x2="100" y2="8" stroke={INK} strokeWidth="8" />
      <circle cx="100" cy="10" r="11" fill={mood === "evil" ? RED : TEAL} stroke={INK} strokeWidth="6" />
      <rect x="22" y="34" width="156" height="128" rx="40" fill={color} stroke={INK} strokeWidth="9" />
      <rect x="44" y="62" width="112" height="70" rx="26" fill="#0f1524" />
      <ellipse cx="78" cy="96" rx="13" ry={14 * blink} fill={mood === "evil" ? RED : TEAL} />
      <ellipse cx="122" cy="96" rx="13" ry={14 * blink} fill={mood === "evil" ? RED : TEAL} />
      {mood === "sad" ? <path d="M84 124 q16 -10 32 0" stroke={TEAL} strokeWidth="5" fill="none" strokeLinecap="round" /> : <path d="M84 118 q16 10 32 0" stroke={mood === "evil" ? RED : TEAL} strokeWidth="5" fill="none" strokeLinecap="round" />}
      <rect x="8" y="78" width="16" height="40" rx="8" fill={INK} />
      <rect x="176" y="78" width="16" height="40" rx="8" fill={INK} />
      <rect x="62" y="166" width="76" height="36" rx="14" fill={color} stroke={INK} strokeWidth="8" />
      <text x="100" y="193" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="24" fill={INK}>IA</text>
    </svg>
  );
};
// puerta de bóveda
const Vault: React.FC<{ s: number; spin: number; close?: number }> = ({ s, spin, close = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 300 300">
    <defs>
      <radialGradient id="vg" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#e7edf3" />
        <stop offset="55%" stopColor="#9aa7b4" />
        <stop offset="100%" stopColor="#5b6774" />
      </radialGradient>
    </defs>
    <circle cx="150" cy="150" r="142" fill="#2a3440" />
    <g transform={`translate(12 0) scale(${0.3 + 0.7 * close} 1) translate(-12 0)`}>
      <circle cx="150" cy="150" r="128" fill="url(#vg)" stroke={INK} strokeWidth="8" />
      <circle cx="150" cy="150" r="96" fill="none" stroke="#6d7a87" strokeWidth="6" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <circle key={i} cx={150 + Math.cos(a) * 112} cy={150 + Math.sin(a) * 112} r="7" fill="#46525e" />;
      })}
      <g transform={`rotate(${spin} 150 150)`}>
        {[0, 60, 120].map((r) => (
          <rect key={r} x="144" y="70" width="12" height="160" rx="6" fill={INK} transform={`rotate(${r} 150 150)`} />
        ))}
        <circle cx="150" cy="150" r="30" fill={GOLD} stroke={INK} strokeWidth="7" />
      </g>
    </g>
  </svg>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.88)", ...style }}>
      {text}
    </div>
  );
};
const Tile: React.FC<{ src: string; s: number; style?: React.CSSProperties; pad?: number; bg?: string }> = ({ src, s, style, pad = 0, bg = "#fff" }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.22, overflow: "hidden", background: bg, boxShadow: "0 14px 34px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={img(src)} style={{ width: s - pad * 2, height: s - pad * 2, objectFit: "contain" }} />
  </div>
);
const Shot: React.FC<{ src: string; w: number; h: number; y0?: number; y1?: number; from: number; dur: number; zoom?: number; style?: React.CSSProperties }> = ({ src, w, h, y0 = 0, y1 = 0, from, dur, zoom = 1, style }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.cubic));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", ...style }}>
      <Img src={img(src)} style={{ position: "absolute", left: 0, top: -(y0 + (y1 - y0) * p), width: w * zoom, transformOrigin: "0 0" }} />
    </div>
  );
};
const Phone: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div style={{ width: w, height: h, borderRadius: 54, background: "#0c0f16", padding: 14, boxSizing: "border-box", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", position: "relative", background: "#fff" }}>
      {children}
      <div style={{ position: "absolute", top: 12, left: "50%", marginLeft: -60, width: 120, height: 32, borderRadius: 16, background: "#0c0f16" }} />
    </div>
  </div>
);
const Coin: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 60 60">
    <circle cx="30" cy="30" r="27" fill="#E7A92C" stroke={INK} strokeWidth="4" />
    <circle cx="30" cy="30" r="19" fill="#FFD36A" />
    <text x="30" y="40" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="28" fill="#9a6400">$</text>
  </svg>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.protegen - 0.5, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.hablo, g: "explain" },
  { at: T.usuario, g: "point" },
  { at: T.mover, g: "shrug" },
  { at: T.charles, g: "explain" },
  { at: T.miedo, g: "shrug" },
  { at: T.pero0, g: "point" },
  { at: T.culpa, g: "shrug" },
  { at: T.jpm, g: "explain" },
  { at: T.puerta, g: "shrug" },
  { at: T.norma, g: "explain" },
  { at: T.juez, g: "point" },
  { at: T.camino, g: "shrug" },
  { at: T.seguridad, g: "explain" },
  { at: T.pero1, g: "point" },
  { at: T.sacar, g: "explain" },
  { at: T.protegen, g: "shrug" },
  { at: T.leo, g: "point" },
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
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 105 : 105;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.cuenta, T.pero0, T.culpa, T.frenado, T.intereses];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- zonas ----------
const DW = 690;
const DH = 640;
const DTOP = 700;
const useDetailX = () => {
  const { t } = useT();
  let x = 380;
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const target = s.side === "L" ? 380 : 10;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};
const Detail: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right" }> = ({ from, to, title, children, accent, dark, bodyBg, enter }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Card title={title} w={DW} h={DH} accent={accent} dark={dark} bodyBg={bodyBg}>
        {children}
      </Card>
    </Pop>
  );
};
const IW = DW;
const IH = DH - 70;

// ---------- GANCHO: la bóveda echa al agente de IA ----------
const HookCard: React.FC = () => {
  const { t } = useT();
  const kick = ease(t, 1.45, 0.5, Easing.in(Easing.cubic));
  const close = ease(t, 1.3, 0.35, Easing.out(Easing.back(1.4)));
  const rx = 520 + kick * 700;
  const rr = kick * 70;
  return (
    <Pop at={0} until={CUTS[0]} x={60} y={300} instant>
      <Card title="Tu banco — acceso" w={960} h={840} accent={RED}>
        <div style={{ position: "absolute", left: 60, top: 120, transform: `scale(${1 + Math.sin(t * 2) * 0.01})` }}>
          <Vault s={440} spin={t * 40 + close * 180} close={0.15 + 0.85 * close} />
        </div>
        <div style={{ position: "absolute", left: rx, top: 210 - Math.sin(kick * Math.PI) * 120, transform: `rotate(${rr}deg)` }}>
          <Robot s={300} t={t} mood={kick > 0 ? "sad" : "ok"} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center" }}>
          <Stamp at={1.55} text="ACCESO DENEGADO" size={66} rot={-6} style={{ position: "relative" }} />
        </div>
      </Card>
    </Pop>
  );
};

// ---------- monitor de accesos (arriba, evoluciona por bloques) ----------
type Row = { at: number; logo: string; txt: string; st: string; c: string; bg?: string };
const ROWS: Row[] = [
  { at: T.hablo + 0.3, logo: "meta_logo", txt: "Muse · Meta", st: "AGENTE", c: "#7B61FF" },
  { at: T.entran + 0.2, logo: "fav_schwab.com.png", txt: "Login con tu clave", st: "SOSPECHA", c: GOLD },
  { at: T.mover, logo: "fav_chase.com.png", txt: "Mover dinero", st: "BLOQUEADO", c: RED },
  { at: T.bloquea, logo: "fav_schwab.com.png", txt: "Agentes externos", st: "BLOQUEADO", c: RED },
  { at: T.n24, logo: "fav_wellsfargo.com.png", txt: "Condiciones 24 nov", st: "NUEVO", c: GOLD },
  { at: T.culpa, logo: "fav_wellsfargo.com.png", txt: "Daños del agente", st: "TÚ PAGAS", c: RED },
  { at: T.jpm + 0.2, logo: "fav_chase.com.png", txt: "JPMorgan", st: "AVISO", c: GOLD },
  { at: T.bank + 0.3, logo: "fav_bankofamerica.com.png", txt: "Bank of America", st: "AVISO", c: GOLD },
  { at: T.api, logo: "cfpb", txt: "API obligatoria", st: "NORMA", c: BLUE },
  { at: T.frenado, logo: "juez", txt: "Juez federal", st: "FRENADA", c: RED },
  { at: T.seguridad, logo: "lock", txt: "Motivo oficial", st: "SEGURIDAD", c: GREEN },
  { at: T.sospecha, logo: "coin", txt: "Otra sospecha", st: "INTERESES", c: GOLD },
];
const RowIcon: React.FC<{ k: string }> = ({ k }) => {
  if (k === "meta_logo") return <div style={{ width: 64, height: 64, borderRadius: 14, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={img("Meta_Platforms_Inc._logo.svg")} style={{ width: 56, height: 30, objectFit: "contain", objectPosition: "0 50%" }} /></div>;
  if (k === "cfpb") return <div style={{ width: 64, height: 64, borderRadius: 14, background: "#20aa3f", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>1033</div>;
  if (k === "juez") return <div style={{ width: 64, height: 64, borderRadius: 14, background: "#6b4420", display: "flex", alignItems: "center", justifyContent: "center" }}><Gavel s={50} a={0} /></div>;
  if (k === "lock") return <div style={{ width: 64, height: 64, borderRadius: 14, background: "#e8f7ef", display: "flex", alignItems: "center", justifyContent: "center" }}><Lock s={40} color={GREEN} /></div>;
  if (k === "coin") return <div style={{ width: 64, height: 64, borderRadius: 14, background: "#fff4d6", display: "flex", alignItems: "center", justifyContent: "center" }}><Coin s={46} /></div>;
  return <Img src={img(k)} style={{ width: 64, height: 64, borderRadius: 14, objectFit: "cover" }} />;
};
const Monitor: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS[0] - 0.05 || t > T.protegen - 0.3) return null;
  const pin = sp(CUTS[0], 200, 16);
  const out = ease(t, T.protegen - 0.3, 0.25, Easing.in(Easing.cubic));
  const shown = ROWS.filter((r) => t >= r.at - 0.05);
  const last = shown.slice(-3);
  const b = blockAt(t);
  const head = ["", "Monitor de accesos", "Avisos legales", "Puerta oficial", "¿Por qué?", ""][b];
  const accent = [RED, BLUE, RED, GOLD, GREEN, TEAL][b];
  return (
    <Abs style={{ left: 60, top: 270, transform: `translateY(${(1 - pin) * -420}px)`, opacity: 1 - out }}>
      <Card title={head} w={960} h={400} accent={accent} dark>
        <div style={{ position: "absolute", right: 26, top: -56, fontFamily: SANS, fontWeight: 800, fontSize: 22, color: "rgba(255,255,255,0.55)" }}>noticiasde.ia</div>
        {last.map((r, i) => {
          const p = sp(r.at, 260, 18);
          const isNew = r === shown[shown.length - 1];
          return (
            <div key={r.at} style={{ position: "absolute", left: 22, right: 22, top: 16 + i * 104, height: 92, borderRadius: 20, background: isNew ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", gap: 20, padding: "0 18px", transform: `translateX(${(1 - p) * 300}px)`, opacity: clamp01(p * 2) }}>
              <RowIcon k={r.logo} />
              <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "#fff", whiteSpace: "nowrap" }}>{r.txt}</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: r.c, border: `3px solid ${r.c}`, borderRadius: 12, padding: "4px 14px", whiteSpace: "nowrap" }}>{r.st}</div>
            </div>
          );
        })}
      </Card>
    </Abs>
  );
};

// ---------- BLOQUE 2: agentes ----------
const MuseScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={CUTS[0] + 0.1} to={T.entran - 0.15} title="Agentes de IA" accent="#7B61FF" bodyBg="#EEF0FF">
      <div style={{ position: "absolute", left: 30, top: 34 }}>
        <Phone w={300} h={500}>
          <Shot src="shots/muse.png" w={272} h={472} from={T.muse} dur={1.5} y0={0} y1={240} zoom={1} />
        </Phone>
      </div>
      <div style={{ position: "absolute", left: 370, top: 70, transform: `translateY(${Math.sin(t * 2.4) * 10}px)` }}>
        <Robot s={300} t={t} />
      </div>
      {t > T.meta - 0.1 ? (
        <div style={{ position: "absolute", left: 380, top: 430, width: 300, height: 90, borderRadius: 22, background: "#fff", boxShadow: "0 12px 30px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * ease(t, T.meta - 0.1, 0.25, Easing.out(Easing.back(2)))})` }}>
          <Img src={img("Meta_Platforms_Inc._logo.svg")} style={{ width: 240, height: 60, objectFit: "contain" }} />
        </div>
      ) : null}
    </Detail>
  );
};
const LoginScene: React.FC = () => {
  const { t } = useT();
  const u = "tu.usuario@mail.com".slice(0, Math.max(0, Math.floor((t - T.usuario + 0.2) * 22)));
  const pw = "•".repeat(Math.max(0, Math.min(10, Math.floor((t - T.contrasena0 + 0.1) * 18))));
  const rx = 470 + Math.sin(t * 3) * 8;
  return (
    <Detail from={T.entran - 0.15} to={T.miran - 0.15} title="Iniciar sesión — banco" accent={BLUE} enter="right">
      <div style={{ position: "absolute", left: 40, top: 50, width: 400 }}>
        {[["Usuario", u, T.usuario], ["Contraseña", pw, T.contrasena0]].map(([l, v, at], i) => (
          <div key={i} style={{ marginBottom: 34 }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#5a6475", marginBottom: 10 }}>{l as string}</div>
            <div style={{ height: 80, borderRadius: 16, border: `4px solid ${t > (at as number) - 0.2 && t < (at as number) + 1 ? BLUE : "#d5dbe5"}`, display: "flex", alignItems: "center", padding: "0 20px", fontFamily: MONO, fontWeight: 700, fontSize: i ? 40 : 28, color: INK }}>
              {v as string}
              {t > (at as number) - 0.2 && t < (at as number) + 1 ? <span style={{ width: 4, height: 40, background: BLUE, marginLeft: 4, opacity: Math.floor(t * 3) % 2 }} /> : null}
            </div>
          </div>
        ))}
        <div style={{ height: 84, borderRadius: 42, background: BLUE, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t > T.contrasena0 + 0.6 ? 0.95 : 1})` }}>Entrar</div>
      </div>
      <div style={{ position: "absolute", left: rx, top: 150 }}>
        <Robot s={220} t={t} />
      </div>
    </Detail>
  );
};
const SaldoScene: React.FC = () => {
  const { t } = useT();
  const blocked = t > T.mover + 0.5;
  return (
    <Detail from={T.miran - 0.15} to={T.charles - 0.15} title="Mi cuenta" accent={GREEN} enter="up">
      <div style={{ position: "absolute", left: 40, right: 40, top: 40, height: 210, borderRadius: 28, background: "linear-gradient(135deg, #0f5f46, #17B26A)", padding: 30, boxSizing: "border-box", color: "#fff" }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, opacity: 0.8 }}>Saldo disponible</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 88, letterSpacing: -2 }}>{t > T.saldo ? "4.218,50 €" : "•••••"}</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 290, width: 400, height: 110, borderRadius: 55, background: blocked ? "#fde8eb" : INK, color: blocked ? RED : "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", border: blocked ? `4px solid ${RED}` : "none", transform: `scale(${t > T.mover && t < T.mover + 0.3 ? 0.93 : 1})` }}>
        {blocked ? "Bloqueado" : "Transferir"}
      </div>
      <div style={{ position: "absolute", left: 470, top: 250, transform: `translateX(${t > T.mover ? -40 : 0}px)` }}>
        <Robot s={190} t={t} mood={blocked ? "sad" : "evil"} />
      </div>
      {blocked ? (
        <div style={{ position: "absolute", left: 80, top: 440 }}>
          <Stamp at={T.mover + 0.5} text="NO AUTORIZADO" size={54} rot={-4} style={{ position: "relative" }} />
        </div>
      ) : null}
    </Detail>
  );
};
const SchwabScene: React.FC = () => {
  const { t } = useT();
  const weeks = 6;
  return (
    <Detail from={T.charles - 0.15} to={T.y_miedo - 0.15} title="Charles Schwab" accent="#00A0DF" enter="left">
      <div style={{ position: "absolute", left: 34, top: 34 }}>
        <Tile src="fav_schwab.com.png" s={170} />
      </div>
      <div style={{ position: "absolute", left: 230, top: 40, right: 30, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: INK, lineHeight: 1.1 }}>
        Agentes
        <br />
        bloqueados
        <div style={{ fontSize: 28, color: "#5a6475", fontWeight: 600 }}>cada semana</div>
      </div>
      {/* barras: decenas cada semana (sin cifra exacta) */}
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 140, height: 220, display: "flex", alignItems: "flex-end", gap: 22 }}>
        {Array.from({ length: weeks }).map((_, i) => {
          const h = 0.45 + rnd(i + 7) * 0.5;
          const p = ease(t, T.bloquea + i * 0.12, 0.4, Easing.out(Easing.back(1.6)));
          return <div key={i} style={{ flex: 1, height: 220 * h * p, borderRadius: "14px 14px 4px 4px", background: i === weeks - 1 ? RED : "#00A0DF" }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 60, color: RED, opacity: ease(t, T.decenas, 0.2), transform: `scale(${0.8 + 0.2 * ease(t, T.decenas, 0.25, Easing.out(Easing.back(2)))})` }}>
        DECENAS
      </div>
    </Detail>
  );
};
const MiedoScene: React.FC = () => {
  const { t } = useT();
  const sh = Math.sin(t * 40) * 6 * ease(t, T.miedo, 0.2);
  return (
    <Detail from={T.y_miedo - 0.15} to={CUTS[1]} title="¿Por qué?" accent={GOLD} dark enter="zoom">
      <div style={{ position: "absolute", left: 130, top: 40, transform: `translateX(${sh}px)` }}>
        <Vault s={380} spin={t * 30} close={1} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 100, color: GOLD }}>?</div>
    </Detail>
  );
};

// ---------- BLOQUE 3: Wells Fargo ----------
const Calendar: React.FC<{ s: number; flip: number }> = ({ s, flip }) => (
  <div style={{ width: s, height: s * 1.1, borderRadius: 26, background: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", overflow: "hidden", transform: `rotateX(${(1 - flip) * 70}deg)`, transformOrigin: "50% 0" }}>
    <div style={{ height: s * 0.3, background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: s * 0.16, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 4 }}>NOV</div>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s * 0.5, color: INK, textAlign: "center", lineHeight: `${s * 0.8}px` }}>24</div>
  </div>
);
const FuerteScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={CUTS[1] + 0.05} to={T.wells - 0.15} title="Nuevas condiciones" accent={RED} enter="up">
      <div style={{ position: "absolute", left: 60, top: 60, perspective: 800 }}>
        <Calendar s={300} flip={ease(t, T.n24 - 0.2, 0.4, Easing.out(Easing.back(1.5)))} />
      </div>
      <div style={{ position: "absolute", left: 400, top: 80, width: 270, height: 380, borderRadius: 18, background: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,0.3)", padding: 24, boxSizing: "border-box", transform: `rotate(${4 + Math.sin(t * 2) * 1}deg)` }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} style={{ height: 14, borderRadius: 7, background: i === 0 ? INK : "#d8dde6", width: `${i === 0 ? 70 : 60 + rnd(i) * 40}%`, marginBottom: 22 }} />
        ))}
      </div>
    </Detail>
  );
};
const WFScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.wells - 0.15} to={T.si - 0.15} title="Wells Fargo" accent={RED} enter="right">
      <div style={{ position: "absolute", left: 30, top: 30 }}>
        <Phone w={340} h={510}>
          <Shot src="shots/wf_update.png" w={312} h={482} from={T.wells} dur={1} y0={0} y1={60} />
        </Phone>
      </div>
      <div style={{ position: "absolute", left: 420, top: 70, transform: `scale(${0.6 + 0.4 * ease(t, T.wells, 0.3, Easing.out(Easing.back(2)))}) rotate(${Math.sin(t * 2) * 2}deg)` }}>
        <Tile src="fav_wellsfargo.com.png" s={240} />
      </div>
      <div style={{ position: "absolute", left: 420, top: 360, width: 260, height: 150, perspective: 600 }}>
        <Calendar s={130} flip={1} />
      </div>
    </Detail>
  );
};
const ClauseScene: React.FC = () => {
  const { t } = useT();
  const hl = ease(t, T.agente1, 0.8);
  return (
    <Detail from={T.si - 0.15} to={T.jpm - 0.2} title="Acuerdo de acceso online" accent={RED} bodyBg="#f7f7f9" enter="up">
      <div style={{ position: "absolute", left: 30, top: 24, width: 630, height: 380, borderRadius: 16, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.18)", background: "#fff" }}>
        <Shot src="shots/wf_ai_clause.png" w={630} h={380} from={T.si} dur={4} y0={0} y1={300} zoom={1} />
        <div style={{ position: "absolute", left: 0, top: 0, width: `${hl * 100}%`, height: 64, background: "rgba(255,212,0,0.35)" }} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 430, display: "flex", alignItems: "center", gap: 20 }}>
        <Robot s={120} t={t} mood="evil" />
        <div style={{ width: 70, height: 6, background: INK }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK }}>TÚ</div>
      </div>
      <div style={{ position: "absolute", left: 300, top: 445 }}>
        <Stamp at={T.culpa} text="CULPA TUYA" size={52} rot={-7} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const NotifScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const items: [string, string, string, number][] = [
    ["fav_chase.com.png", "JPMorgan Chase", "Compartir tu clave es inseguro", T.jpm],
    ["fav_bankofamerica.com.png", "Bank of America", "Si compartes tus credenciales, eres responsable", T.bank],
  ];
  return (
    <Detail from={T.jpm - 0.2} to={CUTS[2]} title="Avisos a clientes" accent={RED} bodyBg="#e9edf4" enter="left">
      {items.map(([logo, n, msg, at], i) => {
        const p = sp(at, 240, 17);
        return (
          <div key={n} style={{ position: "absolute", left: 26, right: 26, top: 30 + i * 260, height: 230, borderRadius: 30, background: "rgba(255,255,255,0.96)", boxShadow: "0 14px 34px rgba(0,0,0,0.18)", display: "flex", gap: 24, padding: 26, boxSizing: "border-box", transform: `translateY(${(1 - p) * -160}px)`, opacity: clamp01(p * 2) }}>
            <Tile src={logo} s={110} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>{n}</div>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, color: "#3d4656", marginTop: 8, lineHeight: 1.2 }}>{msg}</div>
            </div>
          </div>
        );
      })}
    </Detail>
  );
};

// ---------- BLOQUE 4: la puerta oficial y el juez ----------
const Door: React.FC<{ w: number; open: number; label: string; color: string; locked?: boolean }> = ({ w, open, label, color, locked }) => (
  <div style={{ width: w, height: w * 1.6, position: "relative", perspective: 900 }}>
    <div style={{ position: "absolute", inset: 0, background: "#1b1208", borderRadius: "16px 16px 0 0" }} />
    <div style={{ position: "absolute", inset: 0, background: color, borderRadius: "16px 16px 0 0", border: `7px solid ${INK}`, transform: `rotateY(${-open * 70}deg)`, transformOrigin: "0 50%", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: w * 0.2, color: "#fff" }}>{label}</div>
      <div style={{ position: "absolute", right: 22, top: "55%", width: 22, height: 22, borderRadius: 11, background: GOLD, border: `4px solid ${INK}` }} />
      {locked ? (
        <div style={{ position: "absolute", left: "50%", top: "58%", marginLeft: -36 }}>
          <Lock s={72} color={INK} />
        </div>
      ) : null}
    </div>
  </div>
);
const PuertaScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={CUTS[2] + 0.05} to={T.habia - 0.15} title="¿Puerta oficial?" accent={GOLD} bodyBg="#f6efe3" enter="up">
      <div style={{ position: "absolute", left: 90, top: 60 }}>
        <Door w={250} open={0} label="API" color="#2b6cb0" locked />
      </div>
      <div style={{ position: "absolute", left: 420, top: 140, transform: `translateX(${Math.sin(t * 2.5) * 14}px)` }}>
        <Robot s={220} t={t} mood="sad" />
      </div>
    </Detail>
  );
};
const NormaScene: React.FC = () => {
  const { t } = useT();
  const pipe = ease(t, T.api - 0.3, 0.6);
  return (
    <Detail from={T.habia - 0.15} to={T.juez - 0.2} title="Regla 1033 · EE. UU." accent="#20aa3f" enter="right">
      <div style={{ position: "absolute", left: 24, top: 20, width: 380, height: 540, borderRadius: 16, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}>
        <Shot src="shots/cfpb.png" w={380} h={540} from={T.norma} dur={3} y0={0} y1={500} zoom={0.885} />
      </div>
      {/* banco ↔ app por una tubería API */}
      <div style={{ position: "absolute", left: 430, top: 60, width: 260, height: 480 }}>
        <div style={{ position: "absolute", left: 60, top: 0 }}>
          <Tile src="fav_chase.com.png" s={130} />
        </div>
        <div style={{ position: "absolute", left: 113, top: 140, width: 24, height: 200 * pipe, background: "linear-gradient(#2b6cb0, #14D3D6)", borderRadius: 12 }} />
        {pipe > 0.95 ? <div style={{ position: "absolute", left: 60, top: 200, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#2b6cb0", background: "#fff", padding: "2px 16px", borderRadius: 12, border: "4px solid #2b6cb0" }}>API</div> : null}
        <div style={{ position: "absolute", left: 50, top: 350 }}>
          <Robot s={150} t={t} />
        </div>
      </div>
    </Detail>
  );
};
const Gavel: React.FC<{ s: number; a: number }> = ({ s, a }) => (
  <svg width={s} height={s} viewBox="0 0 200 200">
    <g transform={`rotate(${a} 150 160)`}>
      <rect x="85" y="70" width="110" height="18" rx="8" fill="#8a5a2b" stroke={INK} strokeWidth="6" transform="rotate(-40 140 80)" />
      <rect x="40" y="20" width="70" height="110" rx="14" fill="#a8703a" stroke={INK} strokeWidth="7" transform="rotate(-40 75 75)" />
    </g>
    <rect x="30" y="160" width="140" height="26" rx="10" fill="#6b4420" stroke={INK} strokeWidth="6" />
  </svg>
);
const JuezScene: React.FC = () => {
  const { t } = useT();
  const hit = T.frenado + 0.05;
  const a = t < hit ? -40 * ease(t, T.juez - 0.2, 0.5) : -40 + 40 * ease(t, hit - 0.1, 0.1);
  const sh = t > hit && t < hit + 0.3 ? Math.sin(t * 90) * 8 : 0;
  return (
    <Detail from={T.juez - 0.2} to={T.asi - 0.15} title="Tribunal federal" accent={RED} bodyBg="#3a2614" dark enter="zoom">
      <div style={{ position: "absolute", left: 30, top: 30, width: 400, transform: `translate(${sh}px, ${sh}px)` }}>
        <div style={{ borderRadius: 16, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.4)", background: "#fff" }}>
          <Img src={img("shots/art_juez.png")} style={{ width: 400 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 440, top: 120 }}>
        <Gavel s={250} a={a} />
      </div>
      <div style={{ position: "absolute", left: 230, top: 420 }}>
        <Stamp at={hit} text="FRENADA" size={70} rot={-6} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const CaminoScene: React.FC = () => {
  const { t } = useT();
  const cross = ease(t, T.camino, 0.35);
  return (
    <Detail from={T.asi - 0.15} to={CUTS[3]} title="Camino legal" accent={GOLD} bodyBg="#e9e2d2" enter="up">
      <svg width={IW} height={IH} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M 120 ${IH} C 200 380, 520 360, 560 120`} stroke="#b9ad93" strokeWidth="90" fill="none" strokeLinecap="round" />
        <path d={`M 120 ${IH} C 200 380, 520 360, 560 120`} stroke="#fff" strokeWidth="8" fill="none" strokeDasharray="30 30" strokeDashoffset={-t * 60} />
        <line x1="170" y1="120" x2="550" y2="460" stroke={RED} strokeWidth="26" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - cross)} />
        <line x1="550" y1="120" x2="170" y2="460" stroke={RED} strokeWidth="26" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - clamp01(cross * 2 - 1))} />
      </svg>
      <div style={{ position: "absolute", left: 40, top: 30 }}>
        <Robot s={150} t={t} mood="sad" />
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 5: ¿seguridad o negocio? ----------
const SeguridadScene: React.FC = () => {
  const { t } = useT();
  const risk = ease(t, T.riesgo - 0.6, 0.8);
  return (
    <Detail from={CUTS[3] + 0.05} to={T.pero1 - 0.15} title="Seguridad" accent={GREEN} enter="up">
      <svg width="260" height="300" viewBox="0 0 260 300" style={{ position: "absolute", left: 40, top: 40 }}>
        <path d="M130 10 L240 50 V140 C240 210 190 260 130 290 C70 260 20 210 20 140 V50 Z" fill={GREEN} stroke={INK} strokeWidth="9" />
        <path d="M80 150 L115 185 L185 110" stroke="#fff" strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* post-it con la contraseña que va hacia la IA */}
      {t > T.dar - 0.1 ? (
        <div style={{ position: "absolute", left: 330 + ease(t, T.dar, 0.8) * 120, top: 60, width: 190, height: 170, background: "#FFE066", boxShadow: "0 10px 20px rgba(0,0,0,0.25)", transform: `rotate(${-6 + ease(t, T.dar, 0.8) * 10}deg)`, padding: 18, boxSizing: "border-box", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: INK }}>
          clave:
          <br />
          ••••••
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 520, top: 230 }}>
        <Robot s={150} t={t} />
      </div>
      {/* medidor de riesgo */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 430, height: 46, borderRadius: 23, background: "#e4e8ef", overflow: "hidden" }}>
        <div style={{ width: `${12 + risk * 80}%`, height: "100%", borderRadius: 23, background: `linear-gradient(90deg, ${GREEN}, ${GOLD}, ${RED})` }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 490, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: risk > 0.6 ? RED : INK }}>Riesgo</div>
    </Detail>
  );
};
const BiancoScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.pero1 - 0.15} to={T.un3 - 0.15} title="Jim Bianco · analista" accent={GOLD} bodyBg="#fff8e8" enter="right">
      <div style={{ position: "absolute", left: 30, right: 30, top: 30, borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.18)", background: "#fff" }}>
        <Img src={img("shots/art_bianco.png")} style={{ width: "100%" }} />
        <div style={{ position: "absolute", left: 0, top: 168, height: 82, width: `${ease(t, T.sospecha, 0.9) * 100}%`, background: "rgba(255,212,0,0.38)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 120, color: GOLD }}>?</div>
    </Detail>
  );
};
const DineroScene: React.FC = () => {
  const { t } = useT();
  const go = ease(t, T.sacar, 2.2, Easing.inOut(Easing.cubic));
  return (
    <Detail from={T.un3 - 0.15} to={T.protegen - 0.3} title="Tu dinero parado" accent={GOLD} enter="left">
      {/* cuenta del banco: poco interés */}
      <div style={{ position: "absolute", left: 30, top: 40, width: 270, height: 260, borderRadius: 26, background: "#eef2f7", border: "4px solid #cfd6e2", padding: 20, boxSizing: "border-box", textAlign: "center" }}>
        <Tile src="fav_chase.com.png" s={90} style={{ margin: "0 auto" }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK, marginTop: 14 }}>Cuenta</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#8a94a6", marginTop: 6 }}>poco interés</div>
      </div>
      {/* destino: más intereses */}
      <div style={{ position: "absolute", left: 420, top: 40, width: 270, height: 260, borderRadius: 26, background: "#eafaf2", border: `4px solid ${GREEN}`, padding: 20, boxSizing: "border-box", textAlign: "center", transform: `scale(${1 + (t > T.intereses ? 0.05 * Math.sin((t - T.intereses) * 8) * Math.max(0, 1 - (t - T.intereses)) : 0)})` }}>
        <svg width="90" height="90" viewBox="0 0 90 90">
          <polyline points="8,72 32,50 50,60 82,18" fill="none" stroke={GREEN} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="62,18 82,18 82,38" fill="none" stroke={GREEN} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK, marginTop: 14 }}>Fondo</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: GREEN, marginTop: 6 }}>más interés</div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => {
        const p = clamp01(go * 1.6 - i * 0.12);
        const x = 160 + p * 400;
        const y = 352 - Math.sin(p * Math.PI) * 14;
        return (
          <div key={i} style={{ position: "absolute", left: x - 30, top: y - 30, opacity: p > 0 && p < 1 ? Math.min(1, p * 8, (1 - p) * 8) : 0, transform: `rotate(${p * 360}deg)` }}>
            <Coin s={60} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 270, top: 405, transform: `translateY(${Math.sin(t * 3) * 8}px)` }}>
        <Robot s={150} t={t} />
      </div>
    </Detail>
  );
};
// balanza final: ¿a ti o a su negocio?
const BalanzaScene: React.FC = () => {
  const { t } = useT();
  const tilt = (t < T.negocio ? -1 : 1) * 12 * ease(t, t < T.negocio ? T.ti : T.negocio, 0.4, Easing.out(Easing.back(2)));
  return (
    <Pop at={T.protegen - 0.3} until={T.leo - 0.15} x={60} y={300} from="up">
      <Card title="¿A quién protegen?" w={960} h={820} accent={GOLD}>
        <svg width="960" height="750" viewBox="0 0 960 750">
          <rect x="465" y="120" width="30" height="480" rx="10" fill={INK} />
          <rect x="330" y="600" width="300" height="40" rx="16" fill={INK} />
          <g transform={`rotate(${tilt} 480 140)`}>
            <rect x="160" y="128" width="640" height="24" rx="12" fill={INK} />
            <line x1="200" y1="150" x2="200" y2="330" stroke={INK} strokeWidth="6" />
            <line x1="760" y1="150" x2="760" y2="330" stroke={INK} strokeWidth="6" />
            <g transform={`rotate(${-tilt} 200 330)`}>
              <path d="M70 330 h260 a130 60 0 0 1 -260 0 z" fill="#dfe6f0" stroke={INK} strokeWidth="7" />
              <text x="200" y="378" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="44" fill={INK}>TÚ</text>
            </g>
            <g transform={`rotate(${-tilt} 760 330)`}>
              <path d="M630 330 h260 a130 60 0 0 1 -260 0 z" fill="#fff1cc" stroke={INK} strokeWidth="7" />
              <text x="760" y="378" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="40" fill="#9a6400">NEGOCIO</text>
            </g>
          </g>
          <circle cx="480" cy="140" r="26" fill={GOLD} stroke={INK} strokeWidth="7" />
        </svg>
      </Card>
    </Pop>
  );
};
// comentarios
const ComentScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cs = ["Seguridad, sin duda", "Es por el dinero", "Yo no le daría mi clave"];
  return (
    <Pop at={T.leo - 0.15} until={T.sigueme - 0.25} x={140} y={360} from="up">
      <div style={{ width: 800, height: 760, borderRadius: 40, background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.5)", padding: 34, boxSizing: "border-box" }}>
        <div style={{ width: 90, height: 10, borderRadius: 5, background: "#ccd2dc", margin: "0 auto 26px" }} />
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: INK, marginBottom: 30 }}>Comentarios</div>
        {cs.map((c, i) => {
          const p = sp(T.leo + i * 0.25, 230, 17);
          return (
            <div key={c} style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 34, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 60}px)` }}>
              <div style={{ width: 80, height: 80, borderRadius: 40, background: ["#ffb4a2", "#9ad0ff", "#b8f2c9"][i] }} />
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#6b7385" }}>{["@laura.dev", "@marcos_fin", "@sara.tech"][i]}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: INK }}>{c}</div>
              </div>
            </div>
          );
        })}
        <div style={{ height: 90, borderRadius: 45, border: "3px solid #d5dbe5", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: SANS, fontSize: 32, color: "#8a94a6" }}>
          Añade un comentario…{Math.floor(t * 2) % 2 ? "|" : ""}
        </div>
      </div>
    </Pop>
  );
};

// ---------- subtítulos estilo TikTok clásico (sin cajas) ----------
const KEY = new Set(["bancos", "inteligencia", "artificial", "muse", "meta", "contrasena", "dinero", "schwab", "decenas", "miedo", "fuerte", "24", "noviembre", "wells", "fargo", "culpa", "tuya", "jpmorgan", "api", "juez", "frenado", "legal", "seguridad", "riesgo", "bianco", "intereses", "negocio", "comentarios"].map(norm));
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
  const dx = useDetailX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const pop = 0.9 + 0.1 * ease(t, c[0].start - 0.08, 0.12);
  // gancho, balanza y comentarios ocupan el centro: subtítulos más abajo y centrados
  const wide = t < CUTS[0] || t > T.protegen - 0.3;
  const left = wide ? (sideAt(t) === "L" ? 300 : 40) : dx;
  const width = wide ? 740 : DW;
  const top = wide ? 1190 : 1372;
  return (
    <Abs style={{ top, left, width, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "").replace(/^\.ia$/i, "IA");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? "#FFD84D" : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #0a0d14", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(110px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={420} />
    </Abs>
  );
};

export const BancosReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [1.55, T.pero0, T.culpa, T.frenado + 0.05, T.intereses].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#0b1018", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookCard />
        <Monitor />
        <MuseScene />
        <LoginScene />
        <SaldoScene />
        <SchwabScene />
        <MiedoScene />
        <FuerteScene />
        <WFScene />
        <ClauseScene />
        <NotifScene />
        <PuertaScene />
        <NormaScene />
        <JuezScene />
        <CaminoScene />
        <SeguridadScene />
        <BiancoScene />
        <DineroScene />
        <BalanzaScene />
        <ComentScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/bancos.wav")} />
    </AbsoluteFill>
  );
};
