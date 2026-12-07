// Vídeo: "Ya nadie programa, solo pulsan Enter" (2026-11-20). ~49 s, voz Marcos The Agent.
// Ref: reel IG DeZgXqflYly. Datos: post de voxium (@v0xium) en X, 20-09-2026 (Times of India: 7,9 M de vistas; Business
// Insider; TechTimes) + "whiteboard defense" de Mitchell Hashimoto (X, 16-09-2026).
// Mundo visual: "terminal de oficina": tecla Enter real (foto de Futurism) que se pulsa sin parar y un contador de
// pulsaciones arriba; pantallas de detalle que cambian con cada frase (post de X, terminal de Claude Code que lo genera
// todo, reloj de 12 h, escalera L1–L7, PR sin revisar, procesos "top" con el cerebro al 3 %, ficha de Hashimoto, su post,
// pizarra con las preguntas, botón de publicar bloqueado). Glitch RGB en cada cambio de bloque, scanlines, lluvia de código.
// Fondos verde → teal → rojo → violeta → pizarra azul → verde final.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../enter.timing.json";
import envJson from "../enter.env.json";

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
const img = (f: string) => staticFile(`enter/${f}`);

const INK = "#0B1110";
const RED = "#FF3B4E";
const TERM = "#39FF8E";
const TERM2 = "#1FCB6E";
const GOLD = "#FFC94D";
const CLAY = "#D97757"; // naranja Claude
const PURP = "#B57BFF";
const BLUE = "#5AA9FF";

export const T = {
  enter0: A("enter", 0),
  lo: A("lo", 0),
  ingeniero: A("ingeniero"),
  x: A("x"),
  millones: A("millones"),
  acababa: A("acababa"),
  entrar: A("entrar"),
  alli: A("alli"),
  claude0: A("claude", 0),
  codigo0: A("codigo", 0),
  tests: A("tests"),
  tickets: A("tickets"),
  informes: A("informes"),
  jornadas: A("jornadas"),
  h12: A("12|doce"),
  enter1: A("enter", 1),
  pero: A("pero", 0),
  becario: A("becario"),
  senior: A("senior"),
  todos: A("todos"),
  hablar: A("hablar"),
  nadie1: A("nadie", 1),
  codigo1: A("codigo", 1),
  nadie2: A("nadie", 2),
  bugs: A("bugs"),
  frase: A("frase"),
  nadie3: A("nadie", 3),
  piensa: A("piensa"),
  entonces: A("entonces"),
  ayuda: A("ayuda"),
  vaciando: A("vaciando"),
  mitchell: A("mitchell"),
  cofundador: A("cofundador"),
  hashicorp: A("hashicorp"),
  prueba0: A("prueba", 0),
  llama: A("llama"),
  defensa: A("defensa"),
  cualquiera: A("cualquiera"),
  porque: A("por"),
  aquello: A("aquello"),
  donde: A("donde"),
  sistema: A("sistema"),
  nohace: A("no", 2),
  linea: A("linea"),
  pero2: A("pero", 1),
  defender: A("defender"),
  publiques: A("publiques"),
  tu: A("tu", 1),
  prueba1: A("prueba", 1),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.lo - 0.15, T.pero - 0.15, T.entonces - 0.15, T.cualquiera - 0.15, END - 0.05];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#0f5a36", b: "#07301d", c: "#02110a", glow: "rgba(57,255,142,0.28)", warm: "rgba(217,119,87,0.16)" }, // terminal
  { a: "#0d4d4a", b: "#062b2a", c: "#021211", glow: "rgba(57,255,142,0.22)", warm: "rgba(217,119,87,0.18)" }, // teal
  { a: "#6e1424", b: "#3a0a13", c: "#140306", glow: "rgba(255,59,78,0.32)", warm: "rgba(57,255,142,0.12)" }, // rojo
  { a: "#45206e", b: "#24103d", c: "#0d0619", glow: "rgba(181,123,255,0.30)", warm: "rgba(255,201,77,0.16)" }, // violeta
  { a: "#173a6e", b: "#0c1f3d", c: "#040a17", glow: "rgba(90,169,255,0.30)", warm: "rgba(255,201,77,0.14)" }, // pizarra
  { a: "#6a1020", b: "#360810", c: "#120205", glow: "rgba(255,59,78,0.30)", warm: "rgba(57,255,142,0.14)" }, // bloqueo
];
const BC = [CUTS[0], CUTS[1], CUTS[2], CUTS[3], T.pero2 - 0.15];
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
const CODE = "01⏎{}[]=+<>/$#claude&*ENTER";
const Background: React.FC = () => {
  const { t, frame } = useT();
  const bi = BC.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, BC[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#06100b" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = rnd(i) * 1080;
        const sp = 60 + rnd(i + 3) * 110;
        const y = ((t * sp + rnd(i + 9) * 2200) % 2400) - 500;
        const blur = 1.5 + (i % 4) * 2.5;
        const chars = Array.from({ length: 14 }).map((__, k) => CODE[Math.floor(rnd(i * 31 + k + Math.floor(t * 8)) * CODE.length)]);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 800, fontSize: 28 + (i % 3) * 14, lineHeight: 1.1, color: i % 5 === 0 ? "rgba(255,255,255,0.2)" : "rgba(57,255,142,0.22)", filter: `blur(${blur}px)`, width: 40, wordBreak: "break-all" }}>
            {chars.join("")}
          </div>
        );
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const w = 160 + rnd(i + 50) * 160;
        const y = ((rnd(i + 40) * 2100 - t * 18 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        return <div key={`p${i}`} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 80, top: y, width: w, height: w * 0.62, borderRadius: 14, background: "linear-gradient(135deg, rgba(57,255,142,0.14), rgba(255,255,255,0.03))", border: "4px solid rgba(57,255,142,0.10)", filter: `blur(${9 + (i % 4) * 3}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 8}deg)` }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- glitch en los cortes ----------
const GLITCH = [...CUTS.slice(0, 4), T.pero2 - 0.15, T.millones, T.piensa, T.publiques];
const glitchAmt = (t: number) => GLITCH.reduce((a, c) => (t > c - 0.04 && t < c + 0.24 ? Math.max(a, 1 - (t - c + 0.04) / 0.28) : a), 0);
const GlitchBars: React.FC = () => {
  const { t, frame } = useT();
  const g = glitchAmt(t);
  if (g <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const r = rnd(i * 13 + frame);
        const y = rnd(i * 7 + frame * 3) * 1920;
        const h = 8 + r * 70;
        return <div key={i} style={{ position: "absolute", left: (rnd(i + frame) - 0.5) * 120 * g, top: y, width: 1080, height: h, background: i % 2 ? `rgba(57,255,142,${0.35 * g})` : `rgba(255,59,200,${0.28 * g})`, mixBlendMode: "screen" }} />;
      })}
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
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; term?: boolean }> = ({ title, w, h, children, accent = TERM, dark, bodyBg, term }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: dark ? "#0d1512" : "#fff", boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 0 2px ${dark ? "rgba(57,255,142,0.18)" : "transparent"}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 62, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: dark ? "#14201b" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: term ? MONO : SANS, fontWeight: 800, fontSize: term ? 23 : 27, color: dark ? "#e8fff2" : INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginLeft: 4 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.93)", ...style }}>
      {text}
    </div>
  );
};
const Photo: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; dark?: number; style?: React.CSSProperties }> = ({ src, w, h, from, dur, z0 = 1.05, z1 = 1.18, ox = "50% 50%", dark = 0, style }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0, ...style }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,10,8,${dark})` }} /> : null}
    </div>
  );
};
const Shot: React.FC<{ src: string; w: number; h: number; y0?: number; y1?: number; from: number; dur: number; sw?: number }> = ({ src, w, h, y0 = 0, y1 = 0, from, dur, sw }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.cubic));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0, background: "#fff" }}>
      <Img src={img(src)} style={{ position: "absolute", left: 0, top: -(y0 + (y1 - y0) * p), width: sw ?? w }} />
    </div>
  );
};
const Lock: React.FC<{ s: number; c?: string }> = ({ s, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <rect x="4" y="10" width="16" height="12" rx="3" fill={c} />
    <path d="M8 10 V7 a4 4 0 0 1 8 0 V10" stroke={c} strokeWidth="2.6" fill="none" />
  </svg>
);
const FileIco: React.FC<{ s: number; c?: string; dir?: boolean }> = ({ s, c = "#cfe", dir }) =>
  dir ? (
    <svg width={s} height={s} viewBox="0 0 24 24">
      <path d="M2 6 a2 2 0 0 1 2-2 h5 l2 2 h9 a2 2 0 0 1 2 2 v10 a2 2 0 0 1 -2 2 H4 a2 2 0 0 1 -2-2Z" fill={GOLD} />
    </svg>
  ) : (
    <svg width={s} height={s} viewBox="0 0 24 24">
      <path d="M5 2 h9 l5 5 v15 H5Z" fill={c} />
      <path d="M14 2 v5 h5" fill="rgba(0,0,0,0.2)" />
    </svg>
  );
const Typed: React.FC<{ text: string; at: number; cps?: number; style?: React.CSSProperties; cursor?: boolean }> = ({ text, at, cps = 40, style, cursor = true }) => {
  const { t } = useT();
  const n = Math.floor(Math.max(0, t - at) * cps);
  const done = n >= text.length;
  return (
    <span style={style}>
      {text.slice(0, n)}
      {cursor && (!done || Math.floor(t * 3) % 2 === 0) ? <span style={{ opacity: 0.9 }}>▌</span> : null}
    </span>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.pero2 - 0.15, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.lo, g: "explain" },
  { at: T.millones, g: "cheer" },
  { at: T.alli, g: "explain" },
  { at: T.codigo0, g: "point" },
  { at: T.jornadas, g: "shrug" },
  { at: T.pero, g: "explain" },
  { at: T.todos, g: "point" },
  { at: T.nadie1, g: "shrug" },
  { at: T.frase, g: "explain" },
  { at: T.entonces, g: "explain" },
  { at: T.mitchell, g: "point" },
  { at: T.defensa, g: "cheer" },
  { at: T.cualquiera, g: "explain" },
  { at: T.donde, g: "point" },
  { at: T.nohace, g: "explain" },
  { at: T.publiques, g: "shrug" },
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
  const hops = [T.millones, T.enter1, T.piensa, T.defensa, T.publiques];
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
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,8,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- zonas ----------
const DW = 690;
const DH = 600;
const DTOP = 625;
const IW = DW;
const IH = DH - 62;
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
const Detail: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right"; term?: boolean }> = ({ from, to, title, children, accent, dark, bodyBg, enter, term }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Card title={title} w={DW} h={DH} accent={accent} dark={dark} bodyBg={bodyBg} term={term}>
        {children}
      </Card>
    </Pop>
  );
};
// tarjeta grande (bloques 4 y 5)
const BW = 730;
const BH = 820;
const BIH = BH - 62;
const Big: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right"; term?: boolean }> = ({ from, to, title, children, accent, dark, bodyBg, enter, term }) => {
  const { t } = useT();
  return (
    <Pop at={from} until={to} x={sideAt(t) === "R" ? 60 : 290} y={290} from={enter}>
      <Card title={title} w={BW} h={BH} accent={accent} dark={dark} bodyBg={bodyBg} term={term}>
        {children}
      </Card>
    </Pop>
  );
};

// ---------- iconos ----------
const SvgLogo: React.FC<{ f: string; s: number; c: string }> = ({ f, s, c }) => (
  <div style={{ width: s, height: s, backgroundColor: c, WebkitMaskImage: `url(${img(f)})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center" }} />
);
const Check: React.FC<{ s: number; c?: string; bg?: string }> = ({ s, c = INK, bg = TERM }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.25, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={s * 0.7} height={s * 0.7} viewBox="0 0 20 20"><path d="M3 10.5 L8 15 L17 5" stroke={c} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const Cross: React.FC<{ s: number; bg?: string }> = ({ s, bg = RED }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.25, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={s * 0.6} height={s * 0.6} viewBox="0 0 20 20"><path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" /></svg>
  </div>
);
const Verified: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 1.5 l2.6 2 3.2-.4 1.2 3 3 1.2-.4 3.2 2 2.6-2 2.6.4 3.2-3 1.2-1.2 3-3.2-.4-2.6 2-2.6-2-3.2.4-1.2-3-3-1.2.4-3.2-2-2.6 2-2.6-.4-3.2 3-1.2 1.2-3 3.2.4z" fill="#1D9BF0" /><path d="M7.5 12.2 l3 3 6-6.4" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Eye: React.FC<{ s: number; c: string }> = ({ s, c }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M2 12 C5 6 9 4.5 12 4.5 S19 6 22 12 C19 18 15 19.5 12 19.5 S5 18 2 12Z" stroke={c} strokeWidth="2.2" fill="none" /><circle cx="12" cy="12" r="3.6" fill={c} /></svg>
);
// tecla Enter dibujada (se hunde en cada pulsación)
const EnterKey: React.FC<{ s: number; down: number; color?: string }> = ({ s, down, color = "#f2f4f3" }) => (
  <div style={{ width: s * 1.5, height: s, position: "relative" }}>
    <div style={{ position: "absolute", inset: 0, top: s * 0.08, borderRadius: s * 0.16, background: "#7c8582" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: down * s * 0.08, height: s * 0.92, borderRadius: s * 0.16, background: `linear-gradient(180deg, #ffffff, ${color})`, border: `${s * 0.03}px solid #c9cfcc`, display: "flex", alignItems: "center", justifyContent: "center", gap: s * 0.08, boxShadow: down > 0.5 ? `0 0 ${s * 0.4}px rgba(57,255,142,0.7)` : "none" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: s * 0.26, color: "#2a302e" }}>Enter</div>
      <svg width={s * 0.3} height={s * 0.3} viewBox="0 0 24 24"><path d="M20 5 V13 H6 M10 9 L6 13 L10 17" stroke="#2a302e" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </div>
);
// pulsaciones de Enter: una cada ~0,42 s (más rápido según avanza)
const pressAt = (t: number) => {
  const per = t < CUTS[0] ? 0.42 : 0.3;
  const ph = (t % per) / per;
  return ph < 0.3 ? Math.sin((ph / 0.3) * Math.PI) : 0;
};
const pressCount = (t: number) => Math.floor(1 + t / 0.42 + Math.max(0, t - CUTS[0]) * 260);

// ---------- tablero "Enter" (bloques 1–3): grande en el gancho, tira arriba después ----------
const EnterBoard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS[2] - 0.05) return null;
  const m = sp(CUTS[0], 160, 18);
  const big = m < 0.5;
  const out = ease(t, CUTS[2] - 0.3, 0.25, Easing.in(Easing.cubic));
  const top = 290 + (270 - 290) * m;
  const h = big ? 780 : 300;
  const down = pressAt(t);
  const g = glitchAmt(t);
  const n = pressCount(t);
  const hitEnter = t >= T.enter0 ? 1 + 0.1 * Math.max(0, 1 - (t - T.enter0) / 0.4) : 1;
  return (
    <Abs style={{ left: 60, top, width: 960, opacity: (1 - out) * (big ? 1 - clamp01((m - 0.4) * 10) : clamp01((m - 0.5) * 10)), transform: `translateY(${-out * 300}px) translateX(${g * 14}px)` }}>
      <Card title="claude — ~/gran-empresa" w={960} h={h} accent={CLAY} dark term bodyBg="#08110d">
        {big ? (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 470, overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + down * 0.025})` }}>
                <Photo src="enterkey.jpg" w={960} h={470} from={0} dur={3.2} z0={1.05} z1={1.35} ox="45% 55%" />
              </div>
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,17,13,0) 55%, rgba(8,17,13,1) 100%)" }} />
              {g > 0 ? <Img src={img("enterkey.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `translateX(${g * 30}px) scale(1.2)`, opacity: 0.45 * g, mixBlendMode: "screen", filter: "hue-rotate(120deg)" }} /> : null}
            </div>
            <div style={{ position: "absolute", left: 34, right: 34, top: 490, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: TERM }}>
              <Typed text="> programar" at={0.05} cps={30} cursor={false} />
              {t > 0.75 ? <span style={{ color: RED }}>  ✕ desactivado</span> : null}
            </div>
            <div style={{ position: "absolute", left: 34, right: 34, top: 560, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ transform: `scale(${hitEnter})`, transformOrigin: "0 50%" }}>
                <EnterKey s={150} down={down} />
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "rgba(232,255,242,0.6)" }}>pulsaciones</div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 92, color: GOLD, textShadow: "0 0 30px rgba(255,201,77,0.5)" }}>{String(n).padStart(4, "0")}</div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div style={{ position: "absolute", left: 26, right: 26, top: 22, display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 70, height: 70, borderRadius: 16, background: "#F4EDE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <SvgLogo f="claude.svg" s={50} c={CLAY} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#e8fff2" }}>Claude Code</div>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: CLAY }}>✻ generando{".".repeat(1 + (Math.floor(t * 4) % 3))}</div>
              </div>
              <EnterKey s={82} down={down} />
            </div>
            <div style={{ position: "absolute", left: 26, right: 26, top: 128, height: 2, background: "rgba(57,255,142,0.15)" }} />
            <div style={{ position: "absolute", left: 26, right: 26, top: 150, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "rgba(232,255,242,0.65)" }}>Enter pulsado</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: GOLD }}>{n.toLocaleString("es-ES")}</div>
            </div>
            <div style={{ position: "absolute", left: 26, right: 26, top: 238, height: 18, borderRadius: 6, background: "rgba(57,255,142,0.12)", overflow: "hidden" }}>
              <div style={{ width: `${((t * 37) % 100)}%`, height: "100%", background: `repeating-linear-gradient(90deg, ${TERM} 0 18px, ${TERM2} 18px 26px)` }} />
            </div>
          </>
        )}
      </Card>
    </Abs>
  );
};

// ---------- BLOQUE 2 ----------
const POST = [
  "I am done with this shit. It is over.",
  "The state of engineering right now",
  "is horrible. […] everything is",
  "made by Claude Code.",
];
const fmtViews = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1).replace(".", ",")} M` : v >= 1e3 ? `${Math.floor(v / 1e3)} mil` : `${Math.floor(v)}`);
const XPost: React.FC<{ from: number; name: string; handle: string; avatar?: string; lines: string[]; hiFrom?: number; hi?: number[]; views?: { at: number; to: number; dur: number }; size?: number }> = ({ from, name, handle, avatar, lines, hiFrom, hi = [], views, size = 33 }) => {
  const { t } = useT();
  const v = views ? views.to * Easing.out(Easing.cubic)(clamp01((t - views.at) / views.dur)) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, padding: "26px 30px", background: "#000" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {avatar ? (
          <Img src={img(avatar)} style={{ width: 76, height: 76, borderRadius: 38, objectFit: "cover" }} />
        ) : (
          <div style={{ width: 76, height: 76, borderRadius: 38, background: "radial-gradient(circle at 35% 35%, #c58bff, #3a1d6b 60%, #120822)" }} />
        )}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#fff" }}>
            {name} <Verified s={30} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 26, color: "#71767b" }}>{handle}</div>
        </div>
        <SvgLogo f="x.svg" s={40} c="#fff" />
      </div>
      <div style={{ marginTop: 22 }}>
        {lines.map((l, i) => {
          const at = from + 0.1 + i * 0.12;
          const on = hiFrom !== undefined && hi.includes(i) && t >= hiFrom;
          return (
            <div key={i} style={{ fontFamily: SANS, fontWeight: 500, fontSize: size, lineHeight: 1.36, color: "#e7e9ea", opacity: ease(t, at, 0.2), whiteSpace: "nowrap" }}>
              <span style={{ background: on ? "rgba(29,155,240,0.55)" : "transparent", borderRadius: 6, padding: "0 4px" }}>{l}</span>
            </div>
          );
        })}
      </div>
      {views ? (
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 24, display: "flex", alignItems: "center", gap: 14, paddingTop: 16, borderTop: "1px solid #2f3336" }}>
          <Eye s={38} c={t >= views.at + views.dur ? GOLD : "#71767b"} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: t >= views.at + views.dur ? GOLD : "#e7e9ea" }}>{fmtViews(v)}</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: "#71767b" }}>visualizaciones</div>
        </div>
      ) : null}
    </div>
  );
};
const PostScene: React.FC = () => (
  <Detail from={CUTS[0] + 0.1} to={T.acababa - 0.12} title="x.com · 20 sep 2026" accent="#ffffff" dark term bodyBg="#000">
    <XPost from={CUTS[0] + 0.1} name="voxium" handle="@v0xium" lines={POST} hiFrom={T.millones} hi={[3]} views={{ at: T.ingeniero, to: 7.9e6, dur: T.millones + 0.5 - T.ingeniero }} />
  </Detail>
);
const BadgeScene: React.FC = () => {
  const { t } = useT();
  const sw = Math.sin((t - T.acababa) * 3) * 4;
  return (
    <Detail from={T.acababa - 0.12} to={T.alli - 0.12} title="RR. HH. · alta nueva" accent={GOLD} bodyBg="#e9edf0" enter="right">
      <div style={{ position: "absolute", left: 0, right: 0, top: -10, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 40, height: 140, background: `repeating-linear-gradient(180deg, ${CLAY} 0 14px, #b85a3d 14px 28px)` }} />
      </div>
      <div style={{ position: "absolute", left: 175, top: 110, width: 340, height: 400, borderRadius: 26, background: "#fff", boxShadow: "0 20px 40px rgba(0,0,0,0.25)", transform: `rotate(${sw}deg)`, transformOrigin: "50% -60px", overflow: "hidden" }}>
        <div style={{ height: 90, background: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: TERM }}>BIG·CORP</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 26 }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, background: "linear-gradient(180deg,#c9d2d8,#8e9aa3)" }} />
        </div>
        <div style={{ textAlign: "center", marginTop: 20, fontFamily: SANS, fontWeight: 900, fontSize: 38, color: INK }}>NUEVO</div>
        <div style={{ textAlign: "center", marginTop: 6, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#667" }}>ingeniero · día 15</div>
      </div>
    </Detail>
  );
};
const TASKS: { at: keyof typeof T; txt: string }[] = [
  { at: "codigo0", txt: "Escribiendo código" },
  { at: "tests", txt: "Generando tests" },
  { at: "tickets", txt: "Creando tickets" },
  { at: "informes", txt: "Redactando informes" },
];
const ClaudeTermScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.alli - 0.12} to={T.jornadas - 0.12} title="claude code" accent={CLAY} dark term bodyBg="#141210" enter="left">
      <div style={{ position: "absolute", left: 28, right: 28, top: 22, display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 14, border: `3px solid ${CLAY}` }}>
        <SvgLogo f="claude.svg" s={50} c={CLAY} />
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#f4ede4" }}>Claude Code</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "rgba(244,237,228,0.5)" }}>auto</div>
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, top: 128 }}>
        {TASKS.map((k, i) => {
          const at = T[k.at];
          if (t < at - 0.15) return null;
          const p = ease(t, at - 0.15, 0.22);
          const done = i < TASKS.length - 1 ? t >= T[TASKS[i + 1].at] - 0.15 : t >= T.informes + 0.5;
          return (
            <div key={i} style={{ height: 70, display: "flex", alignItems: "center", gap: 16, opacity: p, transform: `translateX(${(1 - p) * 50}px)` }}>
              {done ? <Check s={36} /> : <div style={{ width: 36, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: CLAY, transform: `rotate(${t * 200}deg)`, textAlign: "center" }}>✻</div>}
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: done ? "#f4ede4" : CLAY }}>{k.txt}{done ? "" : "…"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, bottom: 24, padding: "14px 18px", borderRadius: 12, background: "rgba(217,119,87,0.12)", fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#f4ede4", lineHeight: 1.45 }}>
        ¿Continuar?<br />
        <span style={{ color: TERM }}>❯ 1. Sí</span> <span style={{ color: "rgba(244,237,228,0.45)" }}>· pulsa Enter</span>
      </div>
    </Detail>
  );
};
const ClockScene: React.FC = () => {
  const { t } = useT();
  const k = clamp01((t - T.jornadas) / (T.enter1 - T.jornadas + 0.2));
  const hours = 9 + 12 * Easing.inOut(Easing.cubic)(k);
  const hA = (hours / 12) * 360;
  const mA = (hours % 1) * 360 + k * 360 * 11;
  const hh = Math.floor(hours);
  const mm = Math.floor((hours % 1) * 60);
  return (
    <Detail from={T.jornadas - 0.12} to={CUTS[1]} title="jornada.log" accent={GOLD} dark term bodyBg="#0b0f0d" enter="up">
      <div style={{ position: "absolute", left: 40, top: 60, width: 300, height: 300, borderRadius: 150, background: "#f4f1e8", border: "10px solid #2a302e", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 141, top: 10, width: 8, height: 26, borderRadius: 4, background: "#2a302e", transform: `rotate(${i * 30}deg)`, transformOrigin: "4px 130px" }} />
        ))}
        <div style={{ position: "absolute", left: 141, top: 60, width: 9, height: 90, borderRadius: 5, background: INK, transform: `rotate(${hA}deg)`, transformOrigin: "4.5px 90px" }} />
        <div style={{ position: "absolute", left: 143, top: 28, width: 5, height: 122, borderRadius: 3, background: RED, transform: `rotate(${mA}deg)`, transformOrigin: "2.5px 122px" }} />
        <div style={{ position: "absolute", left: 136, top: 136, width: 18, height: 18, borderRadius: 9, background: INK }} />
      </div>
      <div style={{ position: "absolute", right: 40, top: 80, textAlign: "right" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "rgba(232,255,242,0.6)" }}>09:00 →</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 72, color: "#fff" }}>{String(hh).padStart(2, "0")}:{String(mm).padStart(2, "0")}</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: GOLD, marginTop: 10, transform: `scale(${t >= T.h12 ? 1 + 0.12 * Math.max(0, 1 - (t - T.h12) / 0.4) : 1})`, transformOrigin: "100% 50%" }}>12 h</div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, display: "flex", alignItems: "center", gap: 22 }}>
        <EnterKey s={110} down={pressAt(t)} />
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: TERM }}>…y Enter.</div>
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 3 ----------
const LADDER = ["L1 · becario", "L2", "L3", "L4", "L5", "L6", "L7 · sénior"];
const LadderScene: React.FC = () => {
  const { t } = useT();
  const allOn = t >= T.todos - 0.1;
  return (
    <Detail from={CUTS[1] + 0.1} to={T.nadie1 - 0.12} title="organigrama · ingeniería" accent={RED} dark term bodyBg="#0d0a0b" enter="zoom">
      <div style={{ position: "absolute", left: 24, right: 24, top: 18 }}>
        {LADDER.map((l, i) => {
          const at = T.becario + (i / 6) * (T.senior - T.becario);
          const p = ease(t, at - 0.1, 0.2);
          const on = allOn || i === 0 || i === 6 ? t >= at : false;
          const talk = t >= T.hablar - 0.1;
          return (
            <div key={i} style={{ height: 70, display: "flex", alignItems: "center", gap: 14, opacity: 0.25 + 0.75 * p, borderRadius: 12, padding: "0 12px", marginBottom: 2, background: on ? "rgba(57,255,142,0.10)" : "transparent" }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: on ? TERM : "rgba(255,255,255,0.15)", flexShrink: 0 }} />
              <div style={{ width: 230, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: on ? "#fff" : "rgba(255,255,255,0.5)" }}>{l}</div>
              {talk && on ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 16px", borderRadius: 20, background: "#F4EDE4", transform: `scale(${ease(t, T.hablar - 0.1 + i * 0.04, 0.2, Easing.out(Easing.back(2)))})`, transformOrigin: "0 50%" }}>
                  <SvgLogo f="claude.svg" s={26} c={CLAY} />
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: INK }}>hazlo tú, Claude</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Detail>
  );
};
const PRScene: React.FC = () => {
  const { t } = useT();
  const bugs = t >= T.nadie2 ? Math.floor(14 + (t - T.nadie2) * 37) : 14;
  return (
    <Detail from={T.nadie1 - 0.12} to={T.frase - 0.12} title="github.com · pull request #4812" accent={RED} bodyBg="#ffffff" enter="right">
      <div style={{ position: "absolute", left: 28, right: 28, top: 24, display: "flex", alignItems: "center", gap: 14 }}>
        <SvgLogo f="github.svg" s={48} c={INK} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK }}>feat: todo (generado)</div>
      </div>
      <div style={{ position: "absolute", left: 28, top: 92, display: "flex", gap: 14, fontFamily: MONO, fontWeight: 800, fontSize: 28 }}>
        <span style={{ color: "#1a7f37" }}>+12.408</span>
        <span style={{ color: "#cf222e" }}>−3.112</span>
        <span style={{ color: "#667" }}>· 214 archivos</span>
      </div>
      {[
        ["Revisores", "0", T.nadie1],
        ["Archivos leídos", "0 / 214", T.codigo1],
        ["Bugs abiertos", String(bugs), T.nadie2],
      ].map(([k, v, at], i) => {
        const p = ease(t, (at as number) - 0.1, 0.22);
        return (
          <div key={i} style={{ position: "absolute", left: 28, right: 28, top: 140 + i * 100, height: 86, borderRadius: 16, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", background: "#f6f8fa", border: `3px solid ${i === 2 ? RED : "#d0d7de"}`, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
            <Cross s={44} />
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: INK }}>{k}</div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: RED }}>{v}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 28, bottom: 14, padding: "10px 24px", borderRadius: 12, background: "#1f883d", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff" }}>Merge ⏎</div>
    </Detail>
  );
};
const QuoteScene: React.FC = () => (
  <Detail from={T.frase - 0.12} to={CUTS[2]} title="x.com · @v0xium" accent="#ffffff" dark term bodyBg="#000" enter="up">
    <XPost from={T.frase} name="voxium" handle="@v0xium" lines={["Nobody is resolving bugs.", "In reality, nobody is", "thinking anymore.", "Everything is done by LLMs."]} hiFrom={T.nadie3 - 0.1} hi={[1, 2]} size={36} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center" }}>
      <Stamp at={T.piensa} text="YA NADIE PIENSA" size={62} rot={-7} style={{ position: "relative" }} />
    </div>
  </Detail>
);

// ---------- BLOQUE 4 ----------
const TopScene: React.FC = () => {
  const { t } = useT();
  const drain = clamp01((t - T.vaciando + 0.2) / 0.9);
  const brain = Math.round(41 - 38 * drain);
  const claude = 100 - brain - 2;
  const rows: [string, number, string][] = [
    ["claude", claude, CLAY],
    ["cabeza_humana", brain, t >= T.vaciando ? RED : TERM],
    ["slack", 2, "rgba(233,220,255,0.6)"],
  ];
  return (
    <Big from={CUTS[2] + 0.05} to={T.mitchell - 0.12} title="> top · ingeniero" accent={PURP} dark term bodyBg="#100a18">
      <div style={{ position: "absolute", left: 40, top: 36, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "rgba(233,220,255,0.6)" }}>PROCESO              CPU</div>
      {rows.map(([n, v, c], i) => (
        <div key={n} style={{ position: "absolute", left: 40, right: 40, top: 100 + i * 150, opacity: ease(t, CUTS[2] + 0.1 + i * 0.12, 0.25) }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 38, color: "#fff" }}>
            <span>{n}</span>
            <span style={{ color: c }}>{v}%</span>
          </div>
          <div style={{ marginTop: 14, height: 34, borderRadius: 8, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ width: `${v}%`, height: "100%", background: c }} />
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 40, right: 40, top: 560, display: "flex", gap: 20 }}>
        {[
          ["AYUDA", TERM, T.ayuda],
          ["VACÍA", RED, T.vaciando],
        ].map(([l, c, at]) => {
          const p = ease(t, (at as number) - 0.1, 0.22, Easing.out(Easing.back(2)));
          return (
            <div key={l as string} style={{ flex: 1, height: 130, borderRadius: 22, border: `5px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, background: "rgba(0,0,0,0.25)" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: c as string }}>{l as string}?</div>
            </div>
          );
        })}
      </div>
    </Big>
  );
};
const ProfileScene: React.FC = () => {
  const { t } = useT();
  const hc = ease(t, T.hashicorp - 0.1, 0.3, Easing.out(Easing.back(1.8)));
  const tst = ease(t, T.prueba0 - 0.1, 0.25, Easing.out(Easing.back(2)));
  return (
    <Big from={T.mitchell - 0.12} to={T.llama - 0.12} title="github.com/mitchellh" accent={PURP} dark bodyBg="#0d1117" enter="right">
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 360, height: 360, borderRadius: 180, overflow: "hidden", border: `8px solid ${PURP}`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
          <Photo src="hashimoto.png" w={344} h={344} from={T.mitchell} dur={3} z0={1.0} z1={1.12} ox="50% 40%" />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff" }}>Mitchell Hashimoto</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.55)" }}>@mitchellh</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 570, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 26px", borderRadius: 18, background: "#fff", transform: `scale(${hc})` }}>
          <SvgLogo f="hashicorp.svg" s={52} c="#000" />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 38, color: INK }}>HashiCorp</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#667" }}>cofundador</div>
        </div>
      </div>
      {t >= T.prueba0 - 0.1 ? (
        <div style={{ position: "absolute", right: 40, top: 60, padding: "10px 22px", borderRadius: 14, background: GOLD, transform: `rotate(8deg) scale(${tst})`, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: INK }}>1 prueba</div>
      ) : null}
    </Big>
  );
};
const MitchellPostScene: React.FC = () => (
  <Big from={T.llama - 0.12} to={CUTS[3]} title="x.com · 16 sep 2026" accent="#ffffff" dark term bodyBg="#000" enter="left">
    <XPost from={T.llama} name="Mitchell Hashimoto" handle="@mitchellh" avatar="hashimoto.png" lines={['The "whiteboard defense:"', "I should be able to pull you", "aside at any moment and ask", "you to explain any customer-", "facing system you've shipped."]} hiFrom={T.defensa - 0.1} hi={[0]} size={36} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
      <Stamp at={T.defensa + 0.2} text="DEFENSA DE LA PIZARRA" color={BLUE} size={46} rot={-5} style={{ position: "relative" }} />
    </div>
  </Big>
);

// ---------- BLOQUE 5 ----------
const Board: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, background: "#f7f8f6", boxShadow: "inset 0 0 0 14px #c9ced1, inset 0 0 60px rgba(0,0,0,0.06)" }}>{children}</div>
);
const Marker: React.FC<{ text: string; at: number; color?: string; size?: number; style?: React.CSSProperties }> = ({ text, at, color = "#1b4fd6", size = 46, style }) => (
  <div style={{ position: "absolute", fontFamily: SANS, fontWeight: 800, fontStyle: "italic", fontSize: size, color, letterSpacing: -0.5, ...style }}>
    <Typed text={text} at={at} cps={28} cursor={false} />
  </div>
);
const BoardScene: React.FC = () => {
  const { t } = useT();
  const fail = ease(t, T.donde + 0.1, 0.4);
  const boxes: [number, number, string][] = [
    [50, 330, "web"],
    [270, 330, "api"],
    [490, 330, "db"],
  ];
  return (
    <Big from={CUTS[3] + 0.05} to={T.nohace - 0.12} title="pizarra · sala 3" accent={BLUE} bodyBg="#f7f8f6" enter="zoom">
      <Board>
        <Marker text="¿Por qué esto" at={T.porque - 0.1} style={{ left: 50, top: 50 }} />
        <Marker text="y no aquello?" at={T.aquello - 0.3} style={{ left: 50, top: 115 }} />
        {boxes.map(([x, y, l], i) => {
          const p = ease(t, CUTS[3] + 0.2 + i * 0.15, 0.3);
          return (
            <div key={l} style={{ position: "absolute", left: x, top: y, width: 170, height: 110, borderRadius: 14, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 36, color: INK, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
              {l}
            </div>
          );
        })}
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: 220 + i * 220, top: 380, width: 50 * ease(t, CUTS[3] + 0.5 + i * 0.15, 0.3), height: 6, background: INK }} />
        ))}
        {fail > 0 ? (
          <svg width={260} height={190} style={{ position: "absolute", left: 445, top: 290 }}>
            <ellipse cx={130} cy={95} rx={120} ry={82} stroke={RED} strokeWidth={8} fill="none" strokeDasharray={640} strokeDashoffset={640 * (1 - fail)} />
          </svg>
        ) : null}
        <Marker text="¿Dónde falla?" at={T.donde - 0.1} color={RED} size={54} style={{ left: 50, top: 560 }} />
      </Board>
    </Big>
  );
};
const LinesScene: React.FC = () => {
  const { t } = useT();
  const blur = ease(t, T.nohace + 0.15, 0.35);
  return (
    <Big from={T.nohace - 0.12} to={T.pero2 - 0.15} title="api/handler.ts" accent={BLUE} dark term bodyBg="#0d1117" enter="right">
      <div style={{ position: "absolute", left: 30, right: 30, top: 30, filter: `blur(${blur * 7}px)`, opacity: 1 - blur * 0.5 }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <div key={i} style={{ height: 40, display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 40, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#57606a" }}>{i + 1}</span>
            <div style={{ height: 16, width: 120 + rnd(i) * 420, marginLeft: (i % 4) * 28, borderRadius: 8, background: [BLUE, PURP, TERM, GOLD][i % 4], opacity: 0.7 }} />
          </div>
        ))}
      </div>
      {blur > 0.3 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 560, display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            ["cada línea", false],
            ["cómo funciona", true],
          ].map(([l, ok], i) => {
            const p = ease(t, T.nohace + 0.4 + i * 0.3, 0.22, Easing.out(Easing.back(2)));
            return (
              <div key={l as string} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 20px", borderRadius: 16, background: "rgba(255,255,255,0.95)", transform: `scale(${p})`, transformOrigin: "0 50%" }}>
                {ok ? <Check s={46} bg="#1f883d" c="#fff" /> : <Cross s={46} />}
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>{l as string}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </Big>
  );
};
const DeployScene: React.FC = () => {
  const { t } = useT();
  const q = t >= T.defender - 0.1;
  const lock = t >= T.publiques - 0.1;
  const shake = lock && t < T.publiques + 0.4 ? Math.sin(t * 80) * 8 * (1 - (t - T.publiques) / 0.4) : 0;
  return (
    <Big from={T.pero2 - 0.15} to={T.tu - 0.12} title="deploy · producción" accent={RED} dark term bodyBg="#110809" enter="up">
      <div style={{ position: "absolute", left: 40, right: 40, top: 40, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#ffd7db" }}>
        <Typed text="> ¿sabes defenderlo?" at={T.pero2} cps={30} cursor={!q} />
      </div>
      {q ? (
        <div style={{ position: "absolute", left: 40, top: 110, display: "flex", alignItems: "center", gap: 16, transform: `scale(${ease(t, T.defender - 0.1, 0.22, Easing.out(Easing.back(2)))})`, transformOrigin: "0 50%" }}>
          <Cross s={50} />
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: RED }}>no</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 60, right: 60, top: 280, height: 170, borderRadius: 28, background: lock ? "#3a1015" : "#1f883d", border: lock ? `6px solid ${RED}` : "6px solid transparent", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, transform: `translateX(${shake}px)`, boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
        {lock ? <Lock s={70} c={RED} /> : null}
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: lock ? "#ff9aa5" : "#fff" }}>Publicar ⏎</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.publiques} text="NO LO PUBLIQUES" size={60} rot={-6} style={{ position: "relative" }} />
      </div>
    </Big>
  );
};
const PollScene: React.FC = () => {
  const sp = useSp();
  return (
    <Big from={T.tu - 0.12} to={END - 0.1} title="pizarra · tu turno" accent={TERM} bodyBg="#f7f8f6" enter="zoom">
      <Board>
        <Marker text="¿Pasarías" at={T.tu} size={64} style={{ left: 60, top: 70 }} />
        <Marker text="la prueba?" at={T.tu + 0.3} size={64} style={{ left: 60, top: 160 }} />
        <div style={{ position: "absolute", left: 50, right: 50, top: 360, display: "flex", gap: 24 }}>
          {["SÍ", "NO"].map((x, i) => {
            const p = sp(T.prueba1 + i * 0.12, 220, 13);
            return (
              <div key={x} style={{ flex: 1, height: 160, borderRadius: 24, background: i ? "rgba(255,59,78,0.92)" : "rgba(31,163,90,0.95)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "0 14px 34px rgba(0,0,0,0.25)" }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: "#fff" }}>{x}</div>
              </div>
            );
          })}
        </div>
      </Board>
    </Big>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["enter", "programa", "claude", "code", "12", "horas", "millones", "8", "becario", "senior", "todos", "nadie", "piensa", "ia", "mitchell", "hashimoto", "pizarra", "defensa", "falla", "defender", "publiques", "prueba"].map(norm));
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
  const top = hook ? 1140 : big ? 1170 : 1262;
  return (
    <Abs style={{ top, left, width, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? TERM : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #04100a", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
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

export const EnterReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.enter0, T.millones, T.enter1, T.piensa, T.defensa, T.publiques].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const g = glitchAmt(t);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#06100b", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}${g ? ` skewX(${(rnd(Math.floor(t * 30)) - 0.5) * 6 * g}deg)` : ""}` }}>
        <EnterBoard />
        <PostScene />
        <BadgeScene />
        <ClaudeTermScene />
        <ClockScene />
        <LadderScene />
        <PRScene />
        <QuoteScene />
        <TopScene />
        <ProfileScene />
        <MitchellPostScene />
        <BoardScene />
        <LinesScene />
        <DeployScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <GlitchBars />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 2px, transparent 2px 5px)", pointerEvents: "none", opacity: 0.6 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,10,6,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/enter.wav")} />
    </AbsoluteFill>
  );
};
