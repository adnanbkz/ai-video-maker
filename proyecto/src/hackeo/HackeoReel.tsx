// Vídeo: "Hackers dicen que tienen los datos de JPMorgan y Visa" (2026-11-18). ~42 s, voz Marcos The Agent.
// Hook trampa (web de extorsión con cuenta atrás) → giro: lo que dicen Visa y JPMorgan.
// Mundo visual: "dark web": panel de filtraciones con cuenta atrás arriba (bloques 1–3), pantalla de detalle que cambia
// con cada frase (capturas reales de TechRadar y Al Jazeera, fotos reales de Chase, JPMorgan, Visa) y, en el giro,
// tarjetas grandes centradas. Fondos: rojo alarma → verde terminal → violeta → azul Visa → azul Chase → ámbar.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../hackeo.timing.json";
import envJson from "../hackeo.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const END = timing.duration;
export const DURATION = END + 3.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`hackeo/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const TERM = "#39FF8E";
const GOLD = "#F2B33D";
const VISA = "#1434CB";
const CHASE = "#117ACA";

export const T = {
  hackers0: A("hackers", 0),
  datos: A("datos"),
  jp0: A("jp", 0),
  visa0: A("visa", 0),
  se: A("se", 0),
  n0n: A("n0n"),
  h48: A("48"),
  pagar: A("pagar"),
  publican: A("publican"),
  dark: A("dark"),
  justo: A("justo"),
  lunes0: A("lunes", 0),
  miles: A("miles"),
  chase: A("chase"),
  entrar: A("entrar"),
  banco: A("banco"),
  pero: A("pero"),
  raro: A("raro"),
  hackers1: A("hackers", 1),
  ensenado: A("ensenado"),
  archivo: A("archivo"),
  entonces: A("entonces"),
  robado: A("robado"),
  segun0: A("segun", 0),
  proveedor: A("proveedor"),
  externo: A("externo"),
  sistemas: A("sistemas"),
  tocaron: A("tocaron"),
  rastro: A("rastro"),
  numeros: A("numeros"),
  tarjeta: A("tarjeta"),
  segun1: A("segun", 1),
  jp1: A("jp", 1),
  lunes1: A("lunes", 1),
  fallo: A("fallo"),
  software: A("software"),
  ataque1: A("ataque", 1),
  dinero: A("dinero"),
  ahi: A("ahi"),
  asi: A("asi"),
  momento: A("momento"),
  hackers2: A("hackers", 2),
  algo: A("algo"),
  tu: A("tu", 1),
  crees: A("crees"),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.se - 0.15, T.pero - 0.15, T.entonces - 0.15, T.segun1 - 0.3, END - 0.05];


const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#7d1020", b: "#3d0810", c: "#140306", glow: "rgba(255,60,60,0.35)", warm: "rgba(57,255,142,0.10)" }, // alarma
  { a: "#0f4a32", b: "#08281c", c: "#03110b", glow: "rgba(57,255,142,0.22)", warm: "rgba(229,36,59,0.18)" }, // terminal
  { a: "#4a1f6e", b: "#26103d", c: "#0f0619", glow: "rgba(190,120,255,0.28)", warm: "rgba(229,36,59,0.18)" }, // violeta
  { a: "#1d3aa8", b: "#0f1f60", c: "#060c28", glow: "rgba(110,150,255,0.30)", warm: "rgba(242,179,61,0.20)" }, // Visa
  { a: "#0f5e94", b: "#08355a", c: "#031627", glow: "rgba(90,200,255,0.28)", warm: "rgba(20,211,214,0.20)" }, // Chase
  { a: "#7a5222", b: "#3f2a12", c: "#1c1208", glow: "rgba(255,200,120,0.30)", warm: "rgba(20,211,214,0.18)" }, // cierre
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
const HEX = "0123456789ABCDEF";
const Background: React.FC = () => {
  const { t, frame } = useT();
  const BC = [CUTS[0], CUTS[1], CUTS[2], CUTS[3], T.asi - 0.15];
  const bi = BC.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, BC[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b1018" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {/* columnas de código hexadecimal desenfocadas que caen: profundidad */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = rnd(i) * 1080;
        const sp = 40 + rnd(i + 3) * 80;
        const y = ((t * sp + rnd(i + 9) * 2200) % 2400) - 400;
        const blur = 2 + (i % 4) * 2.5;
        const chars = Array.from({ length: 12 }).map((__, k) => HEX[Math.floor(rnd(i * 31 + k + Math.floor(t * 6)) * 16)]);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 800, fontSize: 30 + (i % 3) * 14, lineHeight: 1.1, color: "rgba(255,255,255,0.16)", filter: `blur(${blur}px)`, width: 40, wordBreak: "break-all" }}>
            {chars.join("")}
          </div>
        );
      })}
      {Array.from({ length: 7 }).map((_, i) => {
        const w = 140 + rnd(i + 50) * 160;
        const y = ((rnd(i + 40) * 2100 - t * 16 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        return <div key={`p${i}`} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 80, top: y, width: w, height: w * 0.62, borderRadius: 14, background: "linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04))", border: "5px solid rgba(255,255,255,0.08)", filter: `blur(${9 + (i % 4) * 3}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 8}deg)` }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t >= until) return null;
  const p = sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
  const tr = from === "up" ? `translateY(${(1 - p) * 160}px)` : from === "left" ? `translateX(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)` : from === "right" ? `translateX(${(1 - p) * 260}px) rotate(${(1 - p) * 6}deg)` : `scale(${0.6 + 0.4 * p})`;
  return <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>{children}</Abs>;
};
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; onion?: boolean }> = ({ title, w, h, children, accent = VISA, dark, bodyBg, onion }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: dark ? "#111725" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", background: dark ? "#1a2233" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      {onion ? (
        <svg width="30" height="30" viewBox="0 0 30 30" style={{ marginLeft: 6 }}>
          <circle cx="15" cy="17" r="11" fill="none" stroke="#B57BFF" strokeWidth="3" />
          <circle cx="15" cy="17" r="6" fill="none" stroke="#B57BFF" strokeWidth="3" />
          <path d="M15 6 q3 -4 6 -3" stroke="#B57BFF" strokeWidth="3" fill="none" />
        </svg>
      ) : null}
      <div style={{ flex: 1, fontFamily: onion ? MONO : SANS, fontWeight: 800, fontSize: onion ? 24 : 28, color: dark ? "#fff" : INK, whiteSpace: "nowrap", overflow: "hidden", marginLeft: 4 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.92)", ...style }}>
      {text}
    </div>
  );
};
const Plate: React.FC<{ src: string; w: number; h: number; pad?: number; style?: React.CSSProperties }> = ({ src, w, h, pad = 18, style }) => (
  <div style={{ width: w, height: h, borderRadius: 22, background: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={img(src)} style={{ width: w - pad * 2, height: h - pad * 2, objectFit: "contain" }} />
  </div>
);
const Photo: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; dark?: number }> = ({ src, w, h, from, dur, z0 = 1.05, z1 = 1.18, ox = "50% 50%", dark = 0 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0 }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(6,8,14,${dark})` }} /> : null}
    </div>
  );
};
const Shot: React.FC<{ src: string; w: number; h: number; y0?: number; y1?: number; from: number; dur: number; sw?: number; x0?: number }> = ({ src, w, h, y0 = 0, y1 = 0, from, dur, sw, x0 = 0 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.cubic));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0, background: "#fff" }}>
      <Img src={img(`shots/${src}`)} style={{ position: "absolute", left: -x0, top: -(y0 + (y1 - y0) * p), width: sw ?? w }} />
    </div>
  );
};
const Check: React.FC<{ s: number; at: number; ok?: boolean; style?: React.CSSProperties }> = ({ s, at, ok = true, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2.5)));
  return (
    <div style={{ width: s, height: s, borderRadius: s, background: ok ? GREEN : RED, border: "6px solid #fff", transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.4)", ...style }}>
      <svg width={s * 0.55} height={s * 0.55} viewBox="0 0 20 20">
        {ok ? <path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
      </svg>
    </div>
  );
};
const Lock: React.FC<{ s: number; c?: string }> = ({ s, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <rect x="4" y="10" width="16" height="12" rx="3" fill={c} />
    <path d="M8 10 V7 a4 4 0 0 1 8 0 V10" stroke={c} strokeWidth="2.6" fill="none" />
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
  { at: T.asi - 0.15, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.se, g: "explain" },
  { at: T.h48, g: "shrug" },
  { at: T.dark, g: "point" },
  { at: T.chase, g: "shrug" },
  { at: T.pero, g: "point" },
  { at: T.ensenado, g: "shrug" },
  { at: T.entonces, g: "shrug" },
  { at: T.segun0, g: "explain" },
  { at: T.sistemas, g: "point" },
  { at: T.segun1, g: "explain" },
  { at: T.dinero, g: "cheer" },
  { at: T.asi, g: "shrug" },
  { at: T.tu, g: "point" },
  { at: END, g: "wave" },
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
  const hops = [T.datos, T.archivo, T.tocaron, T.dinero];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001 || t > END - 0.1) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- zonas ----------
const DW = 690;
const DH = 600;
const DTOP = 625;
const IW = DW;
const IH = DH - 66;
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
const Detail: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right"; onion?: boolean }> = ({ from, to, title, children, accent, dark, bodyBg, enter, onion }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Card title={title} w={DW} h={DH} accent={accent} dark={dark} bodyBg={bodyBg} onion={onion}>
        {children}
      </Card>
    </Pop>
  );
};
// tarjeta grande centrada (bloques 4 y 5)
const BW = 730;
const BH = 820;
const Big: React.FC<{ from: number; to: number; children: React.ReactNode; enter?: "zoom" | "up" | "left" | "right" }> = ({ from, to, children, enter }) => {
  const { t } = useT();
  return (
    <Pop at={from} until={to} x={sideAt(t) === "R" ? 60 : 290} y={290} from={enter}>
      <div style={{ width: BW, height: BH, borderRadius: 36, overflow: "hidden", position: "relative", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", background: "#fff" }}>{children}</div>
    </Pop>
  );
};

// ---------- panel de filtraciones con cuenta atrás ----------
const fmtClock = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
};
const Victim: React.FC<{ logo: string; name: string; at: number; big: boolean; t: number; lw: number }> = ({ logo, name, at, big, t, lw }) => {
  const p = ease(t, at, 0.35, Easing.out(Easing.back(1.6)));
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(t * 5));
  const h = big ? 170 : 92;
  return (
    <div style={{ height: h, borderRadius: big ? 26 : 18, background: "rgba(229,36,59,0.16)", border: `3px solid rgba(229,36,59,${0.5 + 0.4 * blink})`, display: "flex", alignItems: "center", gap: big ? 26 : 16, padding: big ? "0 24px" : "0 14px", transform: `translateX(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }}>
      <Plate src={logo} w={big ? lw : lw * 0.55} h={big ? 120 : 64} pad={big ? 16 : 9} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: big ? 38 : 26, color: "#fff", whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: big ? 26 : 19, color: "#ffb3bd", whiteSpace: "nowrap" }}>datos de clientes</div>
      </div>
      {big ? <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: RED, opacity: blink, whiteSpace: "nowrap" }}>PUBLICAR</div> : <div style={{ width: 16, height: 16, borderRadius: 8, background: RED, opacity: blink, boxShadow: `0 0 12px ${RED}` }} />}
    </div>
  );
};
const LeakBoard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS[2] - 0.05) return null;
  const m = sp(CUTS[0], 160, 18);
  const big = m < 0.5;
  const out = ease(t, CUTS[2] - 0.3, 0.25, Easing.in(Easing.cubic));
  const top = 300 + (270 - 300) * m;
  const h = big ? 690 : 330;
  // cuenta atrás de 48 h que corre (acelerada) desde el fotograma 0
  const secs = 48 * 3600 - t * 37;
  const nofiles = t >= T.ensenado;
  return (
    <Abs style={{ left: 60, top, width: 960, opacity: (1 - out) * (big ? 1 - clamp01((m - 0.4) * 10) : clamp01((m - 0.5) * 10)), transform: `translateY(${-out * 300}px)` }}>
      <Card title="n0n4…xq7.onion/leaks" w={960} h={h} accent={RED} dark onion bodyBg="#0c0f16">
        <div style={{ position: "absolute", left: 24, right: 24, top: big ? 22 : 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: big ? 34 : 24, color: TERM, letterSpacing: 2 }}>n0n · LEAKS</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Lock s={big ? 34 : 24} c={RED} />
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: big ? 60 : 38, color: RED, textShadow: "0 0 24px rgba(229,36,59,0.6)" }}>{fmtClock(secs)}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: big ? 110 : 66, display: "flex", flexDirection: big ? "column" : "row", gap: big ? 26 : 12 }}>
          <div style={{ flex: 1 }}>
            <Victim logo="jpmc_logo.png" name="JPMorgan Chase" at={0.05} big={big} t={t} lw={big ? 300 : 300} />
          </div>
          <div style={{ flex: 1 }}>
            <Victim logo="visa_logo.png" name="Visa" at={0.3} big={big} t={t} lw={big ? 200 : 190} />
          </div>
        </div>
        {big ? (
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 34, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.6)", textAlign: "center" }}>
            pagad o lo publicamos todo
          </div>
        ) : (
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 16, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 24 }}>
            <span style={{ color: "rgba(255,255,255,0.6)" }}>muestras publicadas:</span>
            <span style={{ color: nofiles ? GOLD : "rgba(255,255,255,0.6)", transform: `scale(${nofiles ? 1 + 0.15 * Math.abs(Math.sin(t * 6)) : 1})` }}>0 archivos</span>
          </div>
        )}
      </Card>
    </Abs>
  );
};

// ---------- BLOQUE 2 ----------
const N0nScene: React.FC = () => {
  const { t } = useT();
  const txt = "> grupo: n0n";
  const txt2 = "> activo desde sept. 2026";
  return (
    <Detail from={CUTS[0] + 0.1} to={T.h48 - 0.12} title="Quiénes son" accent={TERM} dark>
      <Photo src="anon.jpg" w={IW} h={IH} from={CUTS[0]} dur={2.6} z0={1.05} z1={1.22} ox="50% 35%" dark={0.25} />
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, borderRadius: 18, background: "rgba(5,10,8,0.86)", padding: "18px 22px", fontFamily: MONO, fontWeight: 800 }}>
        <div style={{ fontSize: 44, color: TERM }}>{txt.slice(0, Math.floor(Math.max(0, t - T.n0n + 0.1) * 30))}</div>
        <div style={{ fontSize: 28, color: "rgba(57,255,142,0.75)", marginTop: 6 }}>{txt2.slice(0, Math.floor(Math.max(0, t - T.n0n - 0.4) * 40))}</div>
      </div>
    </Detail>
  );
};
const ClockScene: React.FC = () => {
  const { t } = useT();
  const secs = 48 * 3600 - Math.max(0, t - T.h48) * 1;
  const ring = clamp01((t - T.h48) / 2.4);
  return (
    <Detail from={T.h48 - 0.12} to={T.publican - 0.15} title="Mensaje de los atacantes" accent={RED} dark bodyBg="#120a0d">
      <svg width={360} height={360} style={{ position: "absolute", left: (IW - 360) / 2, top: 30 }}>
        <circle cx="180" cy="180" r="160" stroke="rgba(255,255,255,0.1)" strokeWidth="22" fill="none" />
        <circle cx="180" cy="180" r="160" stroke={RED} strokeWidth="22" fill="none" strokeDasharray={`${2 * Math.PI * 160}`} strokeDashoffset={`${2 * Math.PI * 160 * ring}`} transform="rotate(-90 180 180)" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: "#fff" }}>{fmtClock(secs)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.pagar} text="PAGAD" size={84} rot={-6} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const DarkWebScene: React.FC = () => {
  const { t } = useT();
  const rows = [0.62, 0.48, 0.7, 0.55, 0.4];
  const prog = clamp01((t - T.publican) / 1.6);
  return (
    <Detail from={T.publican - 0.15} to={T.justo - 0.12} title="n0n4…xq7.onion/files" accent="#B57BFF" dark onion bodyBg="#0c0f16" enter="right">
      {rows.map((w, i) => {
        const at = T.publican + i * 0.12;
        const p = ease(t, at, 0.3);
        return (
          <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 30 + i * 74, height: 58, borderRadius: 12, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 16, padding: "0 16px", opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
            <Lock s={30} c={i % 2 ? "#B57BFF" : RED} />
            <div style={{ width: `${w * 100}%`, height: 20, borderRadius: 6, background: "rgba(255,255,255,0.22)" }} />
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.5)" }}>.zip</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 30, right: 30, top: 420, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#fff" }}>
        publicando… <span style={{ color: RED }}>{Math.round(prog * 100)}%</span>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 470, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", background: `linear-gradient(90deg, #B57BFF, ${RED})` }} />
      </div>
    </Detail>
  );
};
const AJScene: React.FC = () => (
  <Detail from={T.justo - 0.12} to={T.entrar - 0.15} title="aljazeera.com · lunes 16 nov" accent="#FA9000" enter="left">
    <Shot src="aljazeera_bank.png" w={IW} h={IH} y0={40} y1={200} from={T.justo} dur={2.4} sw={IW} />
  </Detail>
);
const ChaseScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.entrar - 0.05, 220, 14);
  return (
    <Detail from={T.entrar - 0.15} to={CUTS[1]} title="Tu app del banco" accent={CHASE} dark>
      <Photo src="chase_branch.jpg" w={IW} h={IH} from={T.entrar} dur={1.6} z0={1.05} z1={1.18} dark={0.45} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 150, borderRadius: 28, background: "rgba(250,250,252,0.97)", padding: "28px 30px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `translateY(${(1 - p) * 300}px)`, opacity: clamp01(p * 2) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Img src={img("fav_chase.com.png")} style={{ width: 70, height: 70, borderRadius: 16 }} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: INK }}>Iniciar sesión</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: RED, marginTop: 20 }}>No podemos acceder a tu cuenta</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 25, color: "#5b6476", marginTop: 8 }}>Inténtalo de nuevo más tarde</div>
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 3: re-gancho ----------
const NoProofScene: React.FC = () => {
  const { t } = useT();
  const look = Math.sin(t * 3) * 120;
  return (
    <Detail from={CUTS[1] + 0.1} to={CUTS[2]} title="Pruebas publicadas" accent={GOLD} bodyBg="#F4F6FA">
      {/* carpeta vacía */}
      <svg width={300} height={240} viewBox="0 0 300 240" style={{ position: "absolute", left: (IW - 300) / 2, top: 50 }}>
        <path d="M10 40 h100 l25 25 h155 v165 h-280z" fill="#F2B33D" stroke="#7a5222" strokeWidth="8" strokeLinejoin="round" />
        <path d="M10 85 h280 v145 h-280z" fill="#FFD27A" stroke="#7a5222" strokeWidth="8" strokeLinejoin="round" />
      </svg>
      {/* lupa que busca */}
      <svg width={150} height={150} viewBox="0 0 100 100" style={{ position: "absolute", left: IW / 2 - 75 + look, top: 120 + Math.cos(t * 2.4) * 20, opacity: clamp01((t - T.hackers1) * 3) }}>
        <circle cx="40" cy="40" r="26" fill="rgba(180,220,255,0.35)" stroke={INK} strokeWidth="9" />
        <path d="M60 60 L88 88" stroke={INK} strokeWidth="12" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: INK, opacity: clamp01((t - T.ensenado) * 4) }}>0 archivos</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.archivo + 0.1} text="SIN PRUEBAS" size={54} rot={-5} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 4: lo que dice Visa ----------
const RobScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.robado - 0.1, 220, 14);
  return (
    <Big from={CUTS[2] + 0.08} to={T.segun0 - 0.1} enter="up">
      <Photo src="visa_card.jpg" w={BW} h={BH} from={CUTS[2]} dur={2} z0={1.05} z1={1.2} ox="70% 50%" dark={0.35} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 300, borderRadius: 30, background: "rgba(255,255,255,0.96)", padding: "34px 30px", textAlign: "center", transform: `scale(${q})`, opacity: clamp01(q * 2), boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, lineHeight: 1.1 }}>
          ¿Te han <span style={{ color: RED }}>robado</span>?
        </div>
      </div>
    </Big>
  );
};
const TRScene: React.FC = () => (
  <Big from={T.segun0 - 0.1} to={T.proveedor - 0.15} enter="right">
    <Shot src="techradar.png" w={BW} h={BH} y0={180} y1={300} from={T.segun0} dur={1.6} sw={BW} />
  </Big>
);
const VendorScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pv = sp(T.proveedor - 0.05, 220, 14);
  const flow = (t * 1.4) % 1;
  return (
    <Big from={T.proveedor - 0.15} to={T.numeros - 0.2}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F4F6FA, #E6EBF5)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#5b6476" }}>Según Visa</div>
      {/* Visa */}
      <div style={{ position: "absolute", left: 60, top: 140, width: 610, height: 250, borderRadius: 30, background: "#fff", border: `5px solid ${t >= T.sistemas ? GREEN : "#dfe4ee"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(0,0,0,0.12)" }}>
        <Img src={img("visa_logo.png")} style={{ width: 360, height: 120, objectFit: "contain" }} />
        <Check s={92} at={T.sistemas + 0.1} style={{ position: "absolute", right: -26, top: -26 }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 405, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: GREEN, opacity: clamp01((t - T.sistemas) * 4) }}>sus sistemas: intactos</div>
      {/* conexión */}
      <div style={{ position: "absolute", left: BW / 2 - 4, top: 460, width: 8, height: 80, background: "repeating-linear-gradient(180deg, #9aa6bd 0 12px, transparent 12px 22px)", opacity: pv }} />
      <div style={{ position: "absolute", left: BW / 2 - 9, top: 460 + flow * 70, width: 18, height: 18, borderRadius: 9, background: RED, opacity: pv }} />
      {/* proveedor externo */}
      <div style={{ position: "absolute", left: 110, top: 550, width: 510, height: 200, borderRadius: 30, background: "#fff", border: `5px solid ${RED}`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", transform: `scale(${pv})`, opacity: clamp01(pv * 2), boxShadow: "0 14px 30px rgba(0,0,0,0.14)" }}>
        <svg width="110" height="110" viewBox="0 0 60 60">
          <rect x="8" y="6" width="44" height="14" rx="4" fill="#3a4458" />
          <rect x="8" y="23" width="44" height="14" rx="4" fill="#3a4458" />
          <rect x="8" y="40" width="44" height="14" rx="4" fill="#3a4458" />
          {[13, 30, 47].map((y) => (
            <circle key={y} cx="44" cy={y} r="3" fill={RED} />
          ))}
        </svg>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, lineHeight: 1.05 }}>Proveedor</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: RED, lineHeight: 1.05 }}>externo</div>
        </div>
      </div>
    </Big>
  );
};
const CardNumScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.numeros - 0.15, 200, 14);
  const tilt = Math.sin(t * 1.6) * 6;
  return (
    <Big from={T.numeros - 0.2} to={CUTS[3]} enter="zoom">
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #10206e, #060c33)" }} />
      <div style={{ position: "absolute", left: 85, top: 170, width: 560, height: 350, borderRadius: 34, background: "linear-gradient(135deg, #2741d8, #1434CB 50%, #0b1f86)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: `perspective(1200px) rotateY(${tilt}deg) rotateX(${4 - tilt * 0.3}deg) scale(${p})`, opacity: clamp01(p * 2) }}>
        <div style={{ position: "absolute", left: 40, top: 70, width: 90, height: 70, borderRadius: 12, background: "linear-gradient(135deg, #f5d27a, #c99a35)" }} />
        <div style={{ position: "absolute", left: 40, top: 180, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 3 }}>4•••  ••••  ••••  ••••</div>
        <div style={{ position: "absolute", right: 36, bottom: 30, width: 170, height: 58, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={img("visa_logo.png")} style={{ width: 140, height: 46, objectFit: "contain" }} />
        </div>
      </div>
      <Check s={110} at={T.tarjeta} style={{ position: "absolute", left: BW / 2 - 55, top: 560 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#fff", opacity: clamp01((t - T.tarjeta) * 4) }}>sin rastro de robo</div>
    </Big>
  );
};

// ---------- BLOQUE 5: lo que dice JPMorgan ----------
const JPMScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.jp1 - 0.1, 220, 14);
  return (
    <Big from={CUTS[3] + 0.1} to={T.fallo - 0.15} enter="right">
      <Photo src="jpm_tower.jpg" w={BW} h={BH} from={CUTS[3]} dur={3} z0={1.05} z1={1.2} ox="50% 30%" dark={0.2} />
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#fff", textShadow: "0 4px 16px rgba(0,0,0,0.8)" }}>Según</div>
        <Plate src="jpmc_logo.png" w={620} h={120} pad={22} />
      </div>
    </Big>
  );
};
const BugScene: React.FC = () => {
  const { t } = useT();
  const code = ["lunes 16 nov · banca online", "> estado: lenta / caída", "> causa: fallo de software", "> ciberataque: sin pruebas"];
  return (
    <Big from={T.fallo - 0.15} to={T.dinero - 0.15}>
      <div style={{ position: "absolute", inset: 0, background: "#0d1018" }} />
      {code.map((l, i) => {
        const at = T.fallo - 0.15 + i * 0.2;
        if (t < at) return null;
        const hi = i === 2;
        return (
          <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 60 + i * 86, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: hi ? "#fff" : "#9fb3d1", background: hi ? "rgba(17,122,202,0.6)" : "transparent", borderRadius: 10, padding: "8px 14px", whiteSpace: "nowrap" }}>
            {l.slice(0, Math.floor((t - at) * 75))}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.ataque1} text="NO ES UN ATAQUE" size={56} rot={-5} color={CHASE} style={{ position: "relative" }} />
      </div>
    </Big>
  );
};
const MoneyScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.dinero - 0.1, 220, 14);
  const n = 2480;
  return (
    <Big from={T.dinero - 0.15} to={T.asi - 0.15} enter="up">
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0f5e94, #08355a)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 150, borderRadius: 34, background: "#fff", padding: "40px 36px", boxShadow: "0 20px 50px rgba(0,0,0,0.4)", transform: `scale(${p})`, opacity: clamp01(p * 2) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Img src={img("fav_chase.com.png")} style={{ width: 76, height: 76, borderRadius: 18 }} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>Cuenta corriente</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: "#5b6476", marginTop: 36 }}>Saldo disponible</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, color: INK, letterSpacing: -2 }}>{Math.round(n).toLocaleString("es-ES")},00 $</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20 }}>
          <Check s={56} at={T.ahi - 0.1} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: GREEN, opacity: clamp01((t - T.ahi + 0.1) * 4) }}>Todo en su sitio</div>
        </div>
      </div>
    </Big>
  );
};
// solo hay hackers diciendo que tienen algo
const ClaimScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const b = sp(T.hackers2 - 0.1, 220, 14);
  return (
    <Big from={T.asi - 0.15} to={T.tu - 0.15}>
      <Photo src="anon.jpg" w={BW} h={BH} from={T.asi} dur={3} z0={1.08} z1={1.22} ox="50% 30%" dark={0.3} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 70, borderRadius: 30, background: "#fff", padding: "26px 30px", transform: `scale(${b})`, transformOrigin: "50% 100%", opacity: clamp01(b * 2), boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK, textAlign: "center" }}>«Tenemos vuestros datos»</div>
        <div style={{ position: "absolute", left: "48%", bottom: -26, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: "30px solid #fff" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.algo} text="SIN PRUEBAS" size={64} rot={-6} style={{ position: "relative" }} />
      </div>
    </Big>
  );
};
const PollScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Big from={T.tu - 0.15} to={END - 0.1} enter="up">
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #3a2a6e, #7a3f8f 55%, #c4643a)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, borderRadius: 34, background: "#fff", padding: "40px 34px", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, textAlign: "center", lineHeight: 1.1 }}>¿Te lo crees?</div>
        {["Sí, han entrado", "No, es un farol"].map((o, i) => {
          const p = sp(T.crees - 0.1 + i * 0.15, 240, 14);
          return (
            <div key={o} style={{ marginTop: 26, height: 96, borderRadius: 24, border: "4px solid #e1e5ee", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: i === 0 ? RED : CHASE, transform: `scale(${p})`, opacity: clamp01(p * 2) }}>
              {o}
            </div>
          );
        })}
      </div>
    </Big>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["hackers", "datos", "jp", "morgan", "visa", "n0n", "48", "horas", "pagar", "dark", "web", "lunes", "chase", "raro", "archivo", "robado", "proveedor", "externo", "tocaron", "tarjeta", "software", "ataque", "dinero", "algo", "crees"].map(norm));
const chunks = (() => {
  const out: (typeof timing.words)[] = [];
  let cur: typeof timing.words = [];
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
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  const hook = t < CUTS[0];
  const big = t >= CUTS[2];
  const left = hook ? 300 : big ? (sideAt(t) === "R" ? 40 : 300) : dx;
  const width = hook || big ? 740 : DW;
  const top = hook ? 1120 : big ? 1170 : 1262;
  return (
    <Abs style={{ top, left, width, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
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
  if (t < END - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0 }}>
      <FollowPhone tIn={END - 0.1} tTap={END + 1.3} top={420} />
    </Abs>
  );
};

export const HackeoReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.datos, T.pagar, T.raro, T.archivo, T.ataque1].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b1018", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <LeakBoard />
        <N0nScene />
        <ClockScene />
        <DarkWebScene />
        <AJScene />
        <ChaseScene />
        <NoProofScene />
        <RobScene />
        <TRScene />
        <VendorScene />
        <CardNumScene />
        <JPMScene />
        <BugScene />
        <MoneyScene />
        <ClaimScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/hackeo.wav")} />
    </AbsoluteFill>
  );
};
