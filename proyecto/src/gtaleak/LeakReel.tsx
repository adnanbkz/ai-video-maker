// Vídeo: "El GTA 6 se ha filtrado entero" (2026-11-20). ~42 s, voz Marcos The Agent.
// Ref: TikTok @jthefrog0 (19-11-2026). Datos: Kotaku, VGC y VGTimes (build Xbox 1.0.2.1, 209 GB, falta el ejecutable,
// meme coin $CYBERLEEK: 30 M en octubre, ahora 15 M + cuenta atrás; sin emulador de Xbox Series; copias con malware).
// Mundo visual: "terminal hacker": cliente de torrent con la descarga atascada al 99,9 % arriba, pantallas de detalle
// que cambian con cada frase (post de Cyberleek, árbol de carpetas real del torrent, error de arranque, gráfico de la
// moneda, antivirus), glitch RGB en cada cambio de bloque, scanlines y lluvia de código. Fondos verde → rojo → violeta
// → azul Xbox → rojo virus.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../gtaleak.timing.json";
import envJson from "../gtaleak.env.json";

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
const img = (f: string) => staticFile(`leak/${f}`);

const INK = "#0B1110";
const RED = "#FF3B4E";
const TERM = "#39FF8E";
const TERM2 = "#1FCB6E";
const GOLD = "#FFC94D";
const XBOX = "#107C10";
const PURP = "#B57BFF";

export const T = {
  gta: A("gta"),
  g209: A("209"),
  lo: A("lo", 0),
  torrent: A("torrent"),
  cyber: A("cyberleek"),
  grupo: A("grupo"),
  meses: A("meses"),
  es: A("es", 0),
  xbox0: A("xbox", 0),
  mapas: A("mapas"),
  coches: A("coches"),
  armas: A("armas"),
  misiones: A("misiones"),
  todo: A("todo"),
  pero: A("pero"),
  jugar: A("jugar"),
  porque: A("porque"),
  solo: A("solo"),
  archivo: A("archivo"),
  ejecutable: A("ejecutable"),
  arranca: A("arranca"),
  y0: A("y", 0),
  gratis: A("gratis"),
  que0: A("que", 4),
  compre: A("compre"),
  cripto: A("criptomoneda"),
  octubre: A("octubre"),
  m30: A("30"),
  nollego: A("llego"),
  ahora: A("ahora"),
  m15: A("15"),
  cuenta: A("cuenta"),
  y1: A("y", 1),
  emulador: A("emulador"),
  xbox1: A("xbox", 1),
  funcione: A("funcione"),
  asi: A("asi", 1),
  descargues: A("descargues"),
  copias: A("copias"),
  virus: A("virus"),
  tu: A("tu"),
  crees: A("crees"),
  soltar1: A("soltar", 1),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.lo - 0.15, T.pero - 0.15, T.que0 - 0.15, T.ahora - 0.15, END - 0.05];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#0f5a36", b: "#07301d", c: "#02110a", glow: "rgba(57,255,142,0.28)", warm: "rgba(255,201,77,0.12)" }, // terminal
  { a: "#0d4d4a", b: "#062b2a", c: "#021211", glow: "rgba(57,255,142,0.22)", warm: "rgba(181,123,255,0.16)" }, // teal
  { a: "#6e1424", b: "#3a0a13", c: "#140306", glow: "rgba(255,59,78,0.32)", warm: "rgba(57,255,142,0.12)" }, // rojo
  { a: "#45206e", b: "#24103d", c: "#0d0619", glow: "rgba(181,123,255,0.30)", warm: "rgba(255,201,77,0.18)" }, // cripto
  { a: "#145c1c", b: "#0a3310", c: "#031206", glow: "rgba(120,220,120,0.26)", warm: "rgba(255,201,77,0.16)" }, // xbox
  { a: "#6a1020", b: "#360810", c: "#120205", glow: "rgba(255,59,78,0.30)", warm: "rgba(57,255,142,0.14)" }, // virus
];
const BC = [CUTS[0], CUTS[1], CUTS[2], CUTS[3], T.asi - 0.15];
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
const CODE = "01アイウエオ#$%&*<>/{}[]=+GTA6";
const Background: React.FC = () => {
  const { t, frame } = useT();
  const bi = BC.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, BC[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#06100b" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {/* lluvia de código desenfocada: profundidad */}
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
const GLITCH = [...CUTS.slice(0, 4), T.asi - 0.15, T.g209, T.nollego, T.virus];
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
  { at: T.asi - 0.15, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.lo, g: "explain" },
  { at: T.es, g: "point" },
  { at: T.todo, g: "cheer" },
  { at: T.pero, g: "shrug" },
  { at: T.porque, g: "explain" },
  { at: T.ejecutable, g: "point" },
  { at: T.gratis, g: "shrug" },
  { at: T.que0, g: "explain" },
  { at: T.cripto, g: "point" },
  { at: T.nollego - 0.2, g: "shrug" },
  { at: T.ahora, g: "explain" },
  { at: T.emulador, g: "point" },
  { at: T.asi, g: "explain" },
  { at: T.virus, g: "shrug" },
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
  const hops = [T.g209, T.todo, T.archivo, T.nollego, T.virus];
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

// ---------- cliente de torrent (bloques 1–3): grande en el gancho, tira arriba después ----------
const TOTAL = 208.5;
const TorrentBoard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS[2] - 0.05) return null;
  const m = sp(CUTS[0], 160, 18);
  const big = m < 0.5;
  const out = ease(t, CUTS[2] - 0.3, 0.25, Easing.in(Easing.cubic));
  const top = 300 + (270 - 300) * m;
  const h = big ? 760 : 330;
  // la descarga sube rápido y se atasca en 99,9 %
  const prog = t < T.g209 ? 0.999 * Easing.out(Easing.quad)(clamp01(t / T.g209)) : 0.999;
  const got = TOTAL * prog;
  const pctTxt = prog >= 0.999 ? "99.9%" : `${(prog * 100).toFixed(1)}%`;
  const hit = t >= T.g209 ? 1 + 0.12 * Math.max(0, 1 - (t - T.g209) / 0.4) : 1;
  const lockExe = t >= T.ejecutable;
  const g = glitchAmt(t);
  return (
    <Abs style={{ left: 60, top, width: 960, opacity: (1 - out) * (big ? 1 - clamp01((m - 0.4) * 10) : clamp01((m - 0.5) * 10)), transform: `translateY(${-out * 300}px) translateX(${g * 14}px)` }}>
      <Card title="GTA6.Xbox.v1.0.2.1-CYBERLEEK" w={960} h={h} accent={TERM} dark term bodyBg="#08110d">
        {big ? (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420, overflow: "hidden" }}>
              <Photo src="vc_poster.jpg" w={960} h={420} from={0} dur={4.6} z0={1.04} z1={1.2} ox="50% 30%" />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,17,13,0) 50%, rgba(8,17,13,1) 100%)" }} />
              {/* separación RGB del glitch sobre la portada */}
              {g > 0 ? <Img src={img("vc_poster.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `translateX(${g * 30}px) scale(1.1)`, opacity: 0.45 * g, mixBlendMode: "screen", filter: "hue-rotate(120deg)" }} /> : null}
              <Img src={img("logo_xbox.png")} style={{ position: "absolute", right: 26, top: 22, width: 92, height: 92, borderRadius: 18, background: "#fff", padding: 8 }} />
            </div>
            <div style={{ position: "absolute", left: 30, right: 30, top: 440, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: TERM }}>
                <Typed text="> descargando build completa" at={0.05} cps={45} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 30, right: 30, top: 510, height: 30, borderRadius: 8, background: "rgba(57,255,142,0.12)", overflow: "hidden" }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", background: `repeating-linear-gradient(90deg, ${TERM} 0 18px, ${TERM2} 18px 26px)` }} />
            </div>
            <div style={{ position: "absolute", left: 30, right: 30, top: 570, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 92 * hit, color: t >= T.g209 ? GOLD : "#e8fff2", textShadow: t >= T.g209 ? "0 0 30px rgba(255,201,77,0.6)" : "none" }}>{got.toFixed(2)} GiB</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: TERM }}>{pctTxt}</div>
            </div>
          </>
        ) : (
          <>
            <div style={{ position: "absolute", left: 24, right: 24, top: 18, display: "flex", alignItems: "center", gap: 18 }}>
              <Img src={img("logo_xbox.png")} style={{ width: 62, height: 62, borderRadius: 12, background: "#fff", padding: 5 }} />
              <div style={{ flex: 1, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#e8fff2" }}>208.50 GiB · torrent</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: TERM }}>{pctTxt}</div>
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, top: 104, height: 24, borderRadius: 8, background: "rgba(57,255,142,0.12)", overflow: "hidden" }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", background: `repeating-linear-gradient(90deg, ${TERM} 0 18px, ${TERM2} 18px 26px)` }} />
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, top: 150, display: "flex", alignItems: "center", gap: 14, height: 80, borderRadius: 14, padding: "0 18px", background: lockExe ? "rgba(255,59,78,0.16)" : "rgba(255,255,255,0.05)", border: `3px solid ${lockExe ? RED : "rgba(255,255,255,0.08)"}` }}>
              <FileIco s={40} c={lockExe ? RED : "#cfe"} />
              <div style={{ flex: 1, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: lockExe ? "#ffd0d5" : "rgba(232,255,242,0.75)" }}>GTA6.exe</div>
              {lockExe ? <Lock s={40} c={RED} /> : <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "rgba(232,255,242,0.5)" }}>esperando…</div>}
            </div>
          </>
        )}
      </Card>
    </Abs>
  );
};

// ---------- BLOQUE 2 ----------
const PostScene: React.FC = () => {
  const lines = ["THE BUILD GOES OUT (1/2)", "", "CL holds the full", "November 2026 build", "of Grand Theft Auto VI.", "Going out by torrent. Now."];
  const { t } = useT();
  return (
    <Detail from={CUTS[0] + 0.1} to={T.grupo - 0.12} title="cyberleek · 19 nov 2026" accent={TERM} dark term bodyBg="#060d0a">
      <div style={{ position: "absolute", left: 28, right: 28, top: 26, fontFamily: MONO, fontWeight: 800 }}>
        {lines.map((l, i) => {
          const at = CUTS[0] + 0.15 + i * 0.22;
          if (t < at) return null;
          return (
            <div key={i} style={{ fontSize: i === 0 ? 34 : 31, color: i === 0 ? GOLD : i >= 3 && i <= 4 ? "#fff" : TERM, height: l ? 58 : 24, background: i === 3 && t > T.torrent ? "rgba(255,59,78,0.35)" : "transparent", display: "inline-block", whiteSpace: "nowrap" }}>
              <Typed text={l} at={at} cps={60} cursor={i === lines.length - 1} />
              <br />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 28, bottom: 26, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: RED, boxShadow: `0 0 14px ${RED}`, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 5)) }} />
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "rgba(232,255,242,0.6)" }}>seeders: {Math.floor(1200 + (t - CUTS[0]) * 830)}</div>
      </div>
    </Detail>
  );
};
const KotakuScene: React.FC = () => (
  <Detail from={T.grupo - 0.12} to={T.es - 0.12} title="kotaku.com · 19 nov" accent="#E4B700" enter="right">
    <Shot src="kotaku.png" w={IW} h={IH} y0={0} y1={40} from={T.grupo} dur={2.2} sw={IW} />
  </Detail>
);
const TREE: { n: string; s: string; d?: boolean; key?: "mapas" | "coches" | "armas" | "misiones"; ind?: number }[] = [
  { n: "levels.rpf", s: "70.92 GiB" },
  { n: "data", s: "56.82 GiB", d: true },
  { n: "maps", s: "13.27 GiB", d: true, key: "mapas", ind: 1 },
  { n: "vehicles", s: "1.79 GiB", d: true, key: "coches", ind: 1 },
  { n: "weapons", s: "2.01 GiB", d: true, key: "armas", ind: 1 },
  { n: "story000", s: "19.57 GiB", d: true, key: "misiones", ind: 1 },
  { n: "audio.rpf", s: "…" },
  { n: "movies.rpf", s: "…" },
];
const TreeScene: React.FC = () => {
  const { t } = useT();
  const keys = { mapas: T.mapas, coches: T.coches, armas: T.armas, misiones: T.misiones };
  const photos: [number, string, string][] = [
    [T.mapas, "vc_art.jpg", "50% 50%"],
    [T.coches, "vc_night.jpg", "50% 60%"],
    [T.armas, "vc_heist.jpg", "50% 40%"],
    [T.misiones, "vc_club.jpg", "50% 40%"],
  ];
  const ph = photos.reduce<[number, string, string] | null>((a, p) => (t >= p[0] - 0.1 ? p : a), null);
  return (
    <Detail from={T.es - 0.12} to={CUTS[1]} title="GTA6.Xbox.v1.0.2.1 / archivos" accent={XBOX} dark term bodyBg="#08110d" enter="left">
      <div style={{ position: "absolute", left: 18, right: 18, top: 14 }}>
        {TREE.map((r, i) => {
          const at = T.es + i * 0.08;
          const p = ease(t, at, 0.25);
          const on = r.key ? t >= keys[r.key] - 0.1 : false;
          return (
            <div key={i} style={{ height: 46, display: "flex", alignItems: "center", gap: 12, paddingLeft: 10 + (r.ind ?? 0) * 34, paddingRight: 12, borderRadius: 10, background: on ? "rgba(57,255,142,0.2)" : "transparent", border: on ? `2px solid ${TERM}` : "2px solid transparent", opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, background: on || t > T.todo ? TERM : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="18" height="18" viewBox="0 0 20 20"><path d="M3 10.5 L8 15 L17 5" stroke={INK} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <FileIco s={28} dir={r.d} />
              <div style={{ flex: 1, fontFamily: MONO, fontWeight: 800, fontSize: 26, color: on ? "#fff" : "rgba(232,255,242,0.8)" }}>{r.n}</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: on ? TERM : "rgba(232,255,242,0.5)" }}>{r.s}</div>
            </div>
          );
        })}
      </div>
      {ph ? (
        <div key={ph[1]} style={{ position: "absolute", right: 22, bottom: 22, width: 300, height: 170, borderRadius: 16, overflow: "hidden", border: `4px solid ${TERM}`, boxShadow: "0 12px 30px rgba(0,0,0,0.5)", transform: `scale(${0.7 + 0.3 * ease(t, ph[0] - 0.1, 0.22, Easing.out(Easing.back(2)))}) rotate(-3deg)` }}>
          <Photo src={ph[1]} w={300} h={170} from={ph[0]} dur={1.2} ox={ph[2]} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 30, bottom: 60 }}>
        <Stamp at={T.todo} text="TODO" color={XBOX} size={72} rot={-8} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 3 ----------
const LaunchScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const press = t >= T.jugar - 0.1;
  const err = sp(T.jugar + 0.15, 240, 14);
  return (
    <Detail from={CUTS[1] + 0.1} to={T.porque - 0.12} title="Grand Theft Auto VI" accent={XBOX} dark bodyBg="#0b0f0d" enter="right">
      <Photo src="vc_beach.jpg" w={IW} h={IH} from={CUTS[1]} dur={2.6} z0={1.05} z1={1.15} dark={0.35} />
      <div style={{ position: "absolute", left: 40, bottom: 40, display: "flex", alignItems: "center", gap: 18, padding: "18px 34px", borderRadius: 16, background: press ? "#0b5e0b" : XBOX, transform: `scale(${press ? 0.94 : 1})`, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
        <svg width="34" height="34" viewBox="0 0 20 20"><path d="M5 3 L17 10 L5 17Z" fill="#fff" /></svg>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>Jugar</div>
      </div>
      {t >= T.jugar + 0.1 ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 90, borderRadius: 18, background: "#f3f3f3", boxShadow: "0 24px 60px rgba(0,0,0,0.6)", transform: `scale(${0.7 + 0.3 * err})`, opacity: clamp01(err * 2), overflow: "hidden" }}>
          <div style={{ height: 50, background: "#fff", borderBottom: "1px solid #ddd", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#333" }}>GTA6 - Error</div>
          <div style={{ display: "flex", gap: 22, padding: "26px 24px", alignItems: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: RED, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="34" height="34" viewBox="0 0 20 20"><path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></svg>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#222", lineHeight: 1.25 }}>No se encuentra<br /><b style={{ fontFamily: MONO }}>GTA6.exe</b></div>
          </div>
        </div>
      ) : null}
    </Detail>
  );
};
const MissingScene: React.FC = () => {
  const { t } = useT();
  const N = 24;
  const MISS = 14;
  const pulse = t >= T.archivo ? 1 + 0.08 * Math.abs(Math.sin((t - T.archivo) * 7)) : 1;
  return (
    <Detail from={T.porque - 0.12} to={T.y0 - 0.12} title="build / 208.50 GiB" accent={RED} dark term bodyBg="#0a0f0d" enter="up">
      <div style={{ position: "absolute", left: 34, top: 30, display: "grid", gridTemplateColumns: "repeat(6, 92px)", gap: 14 }}>
        {Array.from({ length: N }).map((_, i) => {
          const at = T.porque + i * 0.03;
          const p = ease(t, at, 0.2);
          const miss = i === MISS;
          return (
            <div key={i} style={{ width: 92, height: 92, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, background: miss ? "rgba(255,59,78,0.12)" : "rgba(57,255,142,0.08)", border: miss ? `4px dashed ${RED}` : "2px solid rgba(57,255,142,0.25)", transform: miss ? `scale(${pulse})` : undefined }}>
              {miss ? (t >= T.ejecutable ? <Lock s={50} c={RED} /> : <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: RED }}>?</div>) : <FileIco s={48} dir={i % 5 === 0} c="#bfe" />}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 34, right: 34, bottom: 34, display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontWeight: 800, fontSize: 32 }}>
        <span style={{ color: TERM }}>23/24</span>
        <span style={{ color: "rgba(232,255,242,0.5)" }}>·</span>
        <span style={{ color: t >= T.ejecutable ? RED : "rgba(232,255,242,0.7)" }}>{t >= T.ejecutable ? "GTA6.exe ✕" : "falta 1"}</span>
      </div>
    </Detail>
  );
};
const VgtScene: React.FC = () => (
  <Detail from={T.y0 - 0.12} to={CUTS[2]} title="vgtimes.com" accent={RED} enter="left">
    <Shot src="vgtimes.png" w={IW} h={IH} y0={60} y1={140} from={T.y0} dur={1.4} sw={IW} />
  </Detail>
);

// ---------- BLOQUE 4: la moneda ----------
const Coin: React.FC<{ s: number; spin?: number }> = ({ s, spin = 0 }) => (
  <div style={{ width: s, height: s, borderRadius: s, background: `radial-gradient(circle at 35% 30%, #fff3b0, ${GOLD} 45%, #b07a10 100%)`, border: `${s * 0.05}px solid #7a5208`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scaleX(${Math.max(0.08, Math.abs(Math.cos(spin)))})`, boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: s * 0.42, color: "#5a3b05" }}>CL</div>
  </div>
);
const CoinScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const press = t >= T.compre && t < T.compre + 0.25;
  const coinP = sp(CUTS[2] + 0.1, 170, 12);
  return (
    <Big from={CUTS[2] + 0.05} to={T.octubre - 0.12} title="$CYBERLEEK · meme coin" accent={PURP} dark term bodyBg="#100a18">
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `scale(${coinP}) translateY(${Math.sin(t * 2.5) * 10}px)` }}>
        <Coin s={300} spin={(t - CUTS[2]) * 2.2} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 430, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#e9dcff" }}>
        <span>$CYBERLEEK</span>
        <span style={{ color: TERM }}>+{(4 + (t - CUTS[2]) * 3).toFixed(1)}%</span>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 530, height: 120, borderRadius: 20, background: press ? "#7b4fd0" : PURP, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press ? 0.93 : 1})`, boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", letterSpacing: 2 }}>COMPRAR</div>
      </div>
      {t >= T.cripto - 0.1 ? (
        <div style={{ position: "absolute", left: 50, right: 50, top: 680, display: "flex", justifyContent: "center", gap: 20 }}>
          {[0, 1, 2].map((i) => {
            const p = ease(t, T.cripto - 0.1 + i * 0.1, 0.25, Easing.out(Easing.back(2)));
            return <div key={i} style={{ transform: `scale(${p})` }}><Coin s={44} spin={t * 3 + i} /></div>;
          })}
        </div>
      ) : null}
    </Big>
  );
};
// gráfico de capitalización con línea objetivo
const Chart: React.FC<{ from: number; target: string; tgtY: number; crash?: number; color?: string; up: number }> = ({ from, target, tgtY, crash, color = TERM, up }) => {
  const { t } = useT();
  const W = BW - 80;
  const H = 440;
  const N = 40;
  const grow = clamp01((t - from) / up);
  const cr = crash !== undefined ? clamp01((t - crash) / 0.6) : 0;
  const pts = Array.from({ length: N + 1 }).map((_, i) => {
    const x = (i / N) * W;
    const k = i / N;
    let y = H - 40 - k * (H - tgtY - 70) - Math.sin(i * 1.7) * 14 - rnd(i) * 18;
    if (cr > 0 && k > 0.75) y += ((k - 0.75) / 0.25) * cr * (H - 80);
    return [x, Math.min(H - 10, y)];
  });
  const vis = Math.max(2, Math.floor(grow * N) + 1);
  const d = pts.slice(0, vis).map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const last = pts[vis - 1];
  const lineC = cr > 0.1 ? RED : color;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 40, top: 150 }}>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={0} x2={W} y1={40 + i * 110} y2={40 + i * 110} stroke="rgba(255,255,255,0.07)" strokeWidth={2} />)}
      <line x1={0} x2={W} y1={tgtY} y2={tgtY} stroke={GOLD} strokeWidth={4} strokeDasharray="16 12" />
      <text x={W - 6} y={tgtY - 14} textAnchor="end" fontFamily={MONO} fontWeight={800} fontSize={40} fill={GOLD}>{target}</text>
      <path d={`${d} L${last[0]},${H} L0,${H} Z`} fill={cr > 0.1 ? "rgba(255,59,78,0.15)" : "rgba(57,255,142,0.14)"} />
      <path d={d} stroke={lineC} strokeWidth={6} fill="none" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={11} fill={lineC} />
    </svg>
  );
};
const OctScene: React.FC = () => {
  const { t } = useT();
  return (
    <Big from={T.octubre - 0.12} to={CUTS[3]} title="$CYBERLEEK · octubre 2026" accent={PURP} dark term bodyBg="#100a18" enter="right">
      <div style={{ position: "absolute", left: 40, top: 40, fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#e9dcff" }}>capitalización</div>
      <div style={{ position: "absolute", left: 40, top: 86, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "rgba(233,220,255,0.55)" }}>meta para soltar el juego</div>
      <Chart from={T.octubre} up={T.nollego - T.octubre - 0.3} target="30 M$" tgtY={70} crash={T.nollego - 0.15} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.nollego} text="NO LLEGÓ" size={76} rot={-7} style={{ position: "relative" }} />
      </div>
      {t >= T.nollego ? null : <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: TERM }}>&gt; esperando…</div>}
    </Big>
  );
};

// ---------- BLOQUE 5 ----------
const fmtCD = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
const NowScene: React.FC = () => {
  const { t } = useT();
  const cdOn = t >= T.cuenta - 0.1;
  const cp = ease(t, T.cuenta - 0.1, 0.3, Easing.out(Easing.back(1.8)));
  return (
    <Big from={CUTS[3] + 0.05} to={T.y1 - 0.12} title="$CYBERLEEK · ahora" accent={GOLD} dark term bodyBg="#100a18" enter="left">
      <div style={{ position: "absolute", left: 40, top: 40, fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#e9dcff" }}>nueva meta</div>
      <Chart from={CUTS[3]} up={1.4} target="15 M$" tgtY={150} />
      {cdOn ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 610, height: 110, borderRadius: 20, background: "rgba(255,59,78,0.14)", border: `4px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${cp})` }}>
          <Lock s={46} c={RED} />
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 58, color: "#fff", textShadow: "0 0 22px rgba(255,59,78,0.6)" }}>{fmtCD(3 * 86400 + 14 * 3600 + 22 * 60 + 9 - (t - T.cuenta) * 1)}</div>
        </div>
      ) : null}
    </Big>
  );
};
const EmuScene: React.FC = () => {
  const { t } = useT();
  const scan = clamp01((t - T.emulador) / 1.2);
  const fail = t >= T.funcione - 0.1;
  return (
    <Big from={T.y1 - 0.12} to={T.asi - 0.15} title="emulador_xbox_series.exe" accent={XBOX} dark term bodyBg="#07110a" enter="right">
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 230, height: 230, borderRadius: 40, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", filter: fail ? "grayscale(1)" : "none", opacity: fail ? 0.6 : 1, boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
          <Img src={img("logo_xbox.png")} style={{ width: 190, height: 190 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 360, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: TERM, lineHeight: 1.6 }}>
        <Typed text="> cargando build xbox…" at={T.y1} cps={40} cursor={false} />
        <br />
        {t >= T.emulador ? <Typed text={`> compatibilidad: ${Math.round(scan * 0)}%`} at={T.emulador + 0.2} cps={40} cursor={false} /> : null}
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 500, height: 26, borderRadius: 8, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div style={{ width: `${(fail ? 0.08 : scan * 0.35) * 100}%`, height: "100%", background: fail ? RED : TERM }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.funcione} text="NO EXISTE" size={70} rot={-6} style={{ position: "relative" }} />
      </div>
    </Big>
  );
};
const VirusScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const av = sp(T.copias + 0.1, 230, 13);
  const files = ["GTA6_FULL_PC.exe", "GTA6_crack_fix.zip", "GTA6_unlocker.exe"];
  return (
    <Big from={T.asi - 0.15} to={T.tu - 0.12} title="Descargas" accent={RED} bodyBg="#f6f7f9" enter="up">
      <div style={{ position: "absolute", left: 30, right: 30, top: 30 }}>
        {files.map((f, i) => {
          const p = ease(t, T.asi + i * 0.15, 0.25);
          return (
            <div key={i} style={{ height: 84, display: "flex", alignItems: "center", gap: 18, padding: "0 18px", marginBottom: 12, borderRadius: 14, background: "#fff", boxShadow: "0 4px 14px rgba(0,0,0,0.08)", opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
              <FileIco s={44} c={i === 0 ? "#9ab" : "#b9c4d0"} />
              <div style={{ flex: 1, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: INK }}>{f}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#889" }}>{["4,1 GB", "12 MB", "3 MB"][i]}</div>
            </div>
          );
        })}
      </div>
      {t >= T.copias + 0.1 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 360, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: "0 26px 60px rgba(0,0,0,0.45)", border: `4px solid ${RED}`, transform: `scale(${0.6 + 0.4 * av})`, opacity: clamp01(av * 2) }}>
          <div style={{ height: 70, background: RED, display: "flex", alignItems: "center", gap: 14, padding: "0 22px" }}>
            <svg width="40" height="40" viewBox="0 0 24 24"><path d="M12 2 L21 6 V12 C21 17 17 21 12 22 C7 21 3 17 3 12 V6Z" fill="#fff" /><path d="M12 7 V13 M12 16 V16.5" stroke={RED} strokeWidth="3" strokeLinecap="round" /></svg>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 32, color: "#fff" }}>Amenaza detectada</div>
          </div>
          <div style={{ padding: "24px 26px" }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: RED }}>Trojan:Win32/Stealer</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#556", marginTop: 8 }}>GTA6_FULL_PC.exe</div>
            <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
              <div style={{ flex: 1, height: 70, borderRadius: 14, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff" }}>Eliminar</div>
              <div style={{ flex: 1, height: 70, borderRadius: 14, background: "#eef0f4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#556" }}>Cuarentena</div>
            </div>
          </div>
        </div>
      ) : null}
    </Big>
  );
};
const PollScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Big from={T.tu - 0.12} to={END - 0.1} title="GTA6.exe · cuenta atrás" accent={TERM} dark term bodyBg="#08110d" enter="zoom">
      <Photo src="vc_poster.jpg" w={BW} h={BIH} from={T.tu} dur={2} z0={1.08} z1={1.2} dark={0.55} ox="50% 30%" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 200, height: 200, borderRadius: 100, background: "rgba(255,59,78,0.2)", border: `6px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>
          <Lock s={110} c={RED} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 420, display: "flex", gap: 24 }}>
        {["SÍ", "NO"].map((x, i) => {
          const p = sp(T.crees + i * 0.12, 220, 13);
          return (
            <div key={x} style={{ flex: 1, height: 140, borderRadius: 24, background: i ? "rgba(255,59,78,0.9)" : "rgba(31,203,110,0.95)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff" }}>{x}</div>
            </div>
          );
        })}
      </div>
    </Big>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["gta", "6", "209", "gigas", "torrent", "cyberleek", "xbox", "todo", "jugar", "archivo", "ejecutable", "gratis", "criptomoneda", "30", "millones", "llego", "15", "emulador", "descargues", "virus", "crees"].map(norm));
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

export const LeakReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.g209, T.todo, T.archivo, T.nollego, T.funcione, T.virus].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const g = glitchAmt(t);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#06100b", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}${g ? ` skewX(${(rnd(Math.floor(t * 30)) - 0.5) * 6 * g}deg)` : ""}` }}>
        <TorrentBoard />
        <PostScene />
        <KotakuScene />
        <TreeScene />
        <LaunchScene />
        <MissingScene />
        <VgtScene />
        <CoinScene />
        <OctScene />
        <NowScene />
        <EmuScene />
        <VirusScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <GlitchBars />
      {/* scanlines de monitor */}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 2px, transparent 2px 5px)", pointerEvents: "none", opacity: 0.6 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,10,6,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/gtaleak.wav")} />
    </AbsoluteFill>
  );
};
