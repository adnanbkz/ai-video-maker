// Reel: "La IA no sale rentable y ya hay consecuencias" (2026-11-23). ~28 s, voz Marcos The Agent (multilingual_v2 cañero).
// Fuentes: The Wall Street Journal vía Reuters/Euronews/The Next Web (OpenAI T3 2026, cifras internas NO auditadas),
// Rhodium Group "Examining China's AI Financing" (sept. 2026), SCMP (Tencent FCF negativo por primera vez).
// Mundo visual: "parqué de bolsa en rojo": tickers, velas, gráficas que se hunden, informes financieros reales.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../ianr.timing.json";
import envJson from "../ianr.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const END = timing.duration;
export const DURATION = END + 3.2;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`ianr/${f}`);

const INK = "#0B1220";
const RED = "#FF3B4E";
const GRN = "#22C55E";
const GOLD = "#FFC94A";
const TEAL = "#14D3D6";
const CN = "#E8323C";

export const T = {
  rentable: A("rentable"),
  consecuencias0: A("consecuencias", 0),
  openai0: A("openai", 0),
  facturo: A("facturo"),
  diezmil: A("10000|10.000"),
  trimestre: A("trimestre"),
  cincuenta: A("50%|50"),
  suena: A("suena"),
  pero: A("pero"),
  perdio: A("perdio"),
  diez9: A("10900|10.900"),
  pierde: A("pierde"),
  ingresa: A("ingresa"),
  ojo: A("ojo"),
  openai1: A("openai", 1),
  china: A("china"),
  tencent0: A("tencent", 0),
  alibaba: A("alibaba"),
  baidu: A("baidu"),
  queman: A("queman"),
  gastan: A("gastan"),
  dinero0: A("dinero", 0),
  generan: A("generan"),
  tencent1: A("tencent", 1),
  primera: A("primera"),
  historia: A("historia"),
  consecuencias1: A("consecuencias", 1),
  margenes: A("margenes"),
  hundidos: A("hundidos"),
  menos: A("menos"),
  accionistas: A("accionistas"),
  burbuja: A("burbuja"),
  apuesta: A("apuesta"),
  leo: A("leo"),
  sigueme: A("sigueme"),
};
// cortes de bloque (gancho | OpenAI | no es solo OpenAI → China | consecuencias | encuesta)
const CUTS = [T.openai0 - 0.12, T.ojo - 0.1, T.consecuencias1 - 0.12, T.burbuja - 0.12, END - 0.05];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#7a1424", b: "#3a0912", c: "#120206", glow: "rgba(255,59,78,0.32)", warm: "rgba(255,201,74,0.14)" }, // alarma
  { a: "#0f4a3a", b: "#082a22", c: "#02100c", glow: "rgba(34,197,94,0.26)", warm: "rgba(255,59,78,0.16)" }, // parqué verde→rojo
  { a: "#7d1a1a", b: "#3d0b10", c: "#140306", glow: "rgba(232,50,60,0.30)", warm: "rgba(255,201,74,0.22)" }, // China
  { a: "#2b1f6e", b: "#160f3e", c: "#060418", glow: "rgba(181,123,255,0.28)", warm: "rgba(255,59,78,0.16)" }, // consecuencias
  { a: "#0d4f5e", b: "#082d38", c: "#021015", glow: "rgba(20,211,214,0.28)", warm: "rgba(255,201,74,0.18)" }, // encuesta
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
// velas japonesas desenfocadas que desfilan por el fondo
const Candles: React.FC<{ y: number; blur: number; op: number; sp: number; seed: number }> = ({ y, blur, op, sp, seed }) => {
  const { t } = useT();
  const n = 26;
  const off = (t * sp) % 80;
  let lvl = 0;
  return (
    <div style={{ position: "absolute", left: -off, top: y, width: 2200, height: 300, filter: `blur(${blur}px)`, opacity: op }}>
      {Array.from({ length: n }).map((_, i) => {
        const d = (rnd(i + seed) - 0.58) * 60;
        const up = d > 0;
        const top = 150 - lvl - Math.max(0, d);
        lvl += d * 0.6;
        const h = Math.abs(d) + 14;
        return (
          <div key={i} style={{ position: "absolute", left: i * 80 + 20, top: top - 10, width: 6, height: h + 40, background: up ? GRN : RED, marginLeft: 17 }}>
            <div style={{ position: "absolute", left: -17, top: 18, width: 40, height: h, background: up ? GRN : RED, borderRadius: 4 }} />
          </div>
        );
      })}
    </div>
  );
};
const Background: React.FC = () => {
  const { t, frame } = useT();
  const BC = CUTS.slice(0, 4);
  const bi = BC.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, BC[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#060208" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      <Candles y={60} blur={10} op={0.16} sp={40} seed={3} />
      <Candles y={1450} blur={7} op={0.2} sp={70} seed={11} />
      {/* números de bolsa flotando */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = rnd(i) * 1000;
        const sp = 25 + rnd(i + 3) * 45;
        const y = 2000 - ((t * sp + rnd(i + 9) * 2200) % 2300);
        const neg = rnd(i + 7) > 0.3;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 800, fontSize: 30 + rnd(i + 2) * 30, color: neg ? RED : GRN, opacity: 0.16, filter: `blur(${(i % 4) * 1.6}px)` }}>
            {neg ? "▼" : "▲"} {(rnd(i + 5) * 9.9).toFixed(1)}%
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- glitch en los cortes ----------
const GLITCH = [CUTS[0], CUTS[1], CUTS[2], CUTS[3], T.perdio, T.gastan];
const glitchAmt = (t: number) => GLITCH.reduce((a, c) => (t > c - 0.04 && t < c + 0.24 ? Math.max(a, 1 - (t - c + 0.04) / 0.28) : a), 0);
const GlitchBars: React.FC = () => {
  const { t, frame } = useT();
  const g = glitchAmt(t);
  if (g <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const r = rnd(i * 13 + frame);
        const y = rnd(i * 7 + frame * 3) * 1920;
        const h = 8 + r * 60;
        return <div key={i} style={{ position: "absolute", left: (rnd(i + frame) - 0.5) * 120 * g, top: y, width: 1080, height: h, background: i % 2 ? `rgba(34,197,94,${0.26 * g})` : `rgba(255,59,78,${0.3 * g})`, mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" | "down" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t >= until) return null;
  const p = sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
  const tr =
    from === "up" ? `translateY(${(1 - p) * 160}px)` : from === "down" ? `translateY(${(1 - p) * -160}px)` : from === "left" ? `translateX(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)` : from === "right" ? `translateX(${(1 - p) * 260}px) rotate(${(1 - p) * 6}deg)` : `scale(${0.6 + 0.4 * p})`;
  return <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>{children}</Abs>;
};
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; icon?: React.ReactNode }> = ({ title, w, h, children, accent = RED, dark, bodyBg, icon }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: dark ? "#0c1119" : "#fff", boxShadow: `0 30px 80px rgba(0,0,0,0.55)`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 62, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: dark ? "#141b26" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      {icon}
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 27, color: dark ? "#eaf2ff" : INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginLeft: 4 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.94)", ...style }}>
      {text}
    </div>
  );
};
const Photo: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; dark?: number; style?: React.CSSProperties; pos?: string; fit?: "cover" | "contain" }> = ({ src, w, h, from, dur, z0 = 1.05, z1 = 1.18, ox = "50% 50%", dark = 0, style, pos = "50% 50%", fit = "cover" }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0, ...style }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,12,${dark})` }} /> : null}
    </div>
  );
};
const Chip: React.FC<{ at: number; text: string; bg?: string; fg?: string; size?: number; style?: React.CSSProperties }> = ({ at, text, bg = "#fff", fg = INK, size = 40, style }) => {
  const { t } = useT();
  if (t < at - 0.02) return null;
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2.2)));
  return (
    <div style={{ position: "absolute", transform: `scale(${p})`, fontFamily: SANS, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: "8px 22px", borderRadius: 16, boxShadow: "0 12px 28px rgba(0,0,0,0.4)", whiteSpace: "nowrap", ...style }}>
      {text}
    </div>
  );
};
const Logo: React.FC<{ src: string; w: number; h: number; c?: string; style?: React.CSSProperties }> = ({ src, w, h, c, style }) =>
  c ? (
    <div style={{ width: w, height: h, backgroundColor: c, WebkitMaskImage: `url(${img(src)})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", ...style }} />
  ) : (
    <Img src={img(src)} style={{ width: w, height: h, objectFit: "contain", ...style }} />
  );
const Arrow: React.FC<{ up?: boolean; s: number; c: string }> = ({ up, s, c }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ transform: up ? "none" : "rotate(180deg)" }}>
    <path d="M10 2 L18 11 H13 V18 H7 V11 H2Z" fill={c} />
  </svg>
);
const money = (v: number) => Math.round(v).toLocaleString("es-ES");
const Counter: React.FC<{ from: number; dur: number; to: number; pre?: string; post?: string; size: number; color: string; style?: React.CSSProperties }> = ({ from, dur, to, pre = "", post = "", size, color, style }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.out(Easing.cubic));
  return (
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -2, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", ...style }}>
      {pre}
      {money(to * p)}
      {post}
    </div>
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
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.consecuencias0, g: "shrug" },
  { at: T.openai0, g: "explain" },
  { at: T.cincuenta, g: "cheer" },
  { at: T.pero, g: "shrug" },
  { at: T.pierde, g: "point" },
  { at: T.ojo, g: "explain" },
  { at: T.queman, g: "point" },
  { at: T.gastan, g: "shrug" },
  { at: T.tencent1, g: "point" },
  { at: T.consecuencias1, g: "explain" },
  { at: T.menos, g: "point" },
  { at: T.burbuja, g: "explain" },
  { at: T.leo, g: "point" },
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
  const hops = [T.consecuencias0, T.perdio, T.gastan, T.primera, T.hundidos];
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
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,4,8,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- tarjeta grande ----------
const BW = 730;
const BH = 820;
const BIH = BH - 62;
const Big: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right" | "down"; icon?: React.ReactNode }> = ({ from, to, title, children, accent, dark, bodyBg, enter, icon }) => {
  const { t } = useT();
  return (
    <Pop at={from} until={to} x={sideAt(t) === "R" ? 60 : 290} y={290} from={enter}>
      <Card title={title} w={BW} h={BH} accent={accent} dark={dark} bodyBg={bodyBg} icon={icon}>
        {children}
      </Card>
    </Pop>
  );
};
const Note: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 24, bottom: 18, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.85)", background: "rgba(0,0,0,0.55)", padding: "6px 14px", borderRadius: 10 }}>{text}</div>
);

// ===================== ESCENAS =====================

// gráfica que se hunde (gancho)
const crashPts = (n: number) =>
  Array.from({ length: n }).map((_, i) => {
    const x = i / (n - 1);
    const base = x < 0.55 ? 0.25 + x * 0.5 + Math.sin(i * 1.7) * 0.04 : 0.52 - (x - 0.55) * 1.9 + Math.sin(i * 2.3) * 0.03;
    return [x, base] as const;
  });
const CRASH = crashPts(40);

// 1. Gancho: pantalla de bolsa con Wall Street, gráfica que se desploma, rótulo "LA IA NO SALE RENTABLE"
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const end = CUTS[0];
  if (t >= end) return null;
  const out = ease(t, end - 0.18, 0.18, Easing.in(Easing.cubic));
  const draw = ease(t, 0, 1.7, Easing.inOut(Easing.quad));
  const bar = sp(0, 200, 18);
  const g = glitchAmt(t);
  const W2 = 960;
  const H2 = 560;
  const pts = CRASH.filter(([x]) => x <= draw);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x * W2} ${H2 - y * H2 * 0.9 - 30}`).join(" ");
  const last = pts[pts.length - 1];
  const pct = -Math.round(clamp01((draw - 0.55) / 0.45) * 109);
  return (
    <Abs style={{ left: 60, top: 300, width: 960, opacity: 1 - out, transform: `scale(${1 - out * 0.3}) translateX(${g * 16}px)`, transformOrigin: "50% 40%" }}>
      <div style={{ width: 960, height: 780, borderRadius: 28, overflow: "hidden", position: "relative", background: "#0a0d14", boxShadow: "0 30px 90px rgba(0,0,0,0.6)" }}>
        <Photo src="wallst.jpg" w={960} h={600} from={0} dur={3} z0={1.08} z1={1.25} dark={0.55} pos="70% 40%" />
        {/* rejilla */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: 40 + i * 95, width: 960, height: 2, background: "rgba(255,255,255,0.12)" }} />
        ))}
        <svg width={W2} height={600} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={path} stroke={draw > 0.55 ? RED : GRN} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${draw > 0.55 ? RED : GRN})` }} />
          {last ? <circle cx={last[0] * W2} cy={H2 - last[1] * H2 * 0.9 - 30} r={16} fill="#fff" /> : null}
        </svg>
        <div style={{ position: "absolute", right: 30, top: 30, padding: "8px 20px", borderRadius: 14, background: pct < 0 ? RED : GRN, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: "#fff", display: "flex", alignItems: "center", gap: 10 }}>
          <Arrow s={40} c="#fff" up={pct >= 0} />
          IA {pct < 0 ? `${pct}%` : "+12%"}
        </div>
        {/* rótulo de noticiero */}
        <div style={{ position: "absolute", left: 0, top: 600, width: 960, height: 180, background: "#fff", transform: `translateX(${(1 - bar) * -960}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, height: 64, padding: "0 26px", background: RED, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", letterSpacing: 1 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: "#fff", opacity: Math.floor(t * 3) % 2 ? 1 : 0.3 }} />
            ÚLTIMA HORA
          </div>
          <div style={{ position: "absolute", left: 28, top: 80, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: INK, whiteSpace: "nowrap" }}>La IA no sale rentable</div>
        </div>
      </div>
      {t >= T.consecuencias0 - 0.1 ? <Stamp at={T.consecuencias0 - 0.1} text="CONSECUENCIAS" size={64} rot={-8} style={{ left: 250, top: 420 }} /> : null}
    </Abs>
  );
};

// 2. OpenAI facturó 10.000 M en un trimestre (+50 %)
const IngresosScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS[0];
  const pP = sp(T.cincuenta - 0.1, 220, 12);
  return (
    <Big from={from} to={T.suena - 0.12} title="OpenAI · 3er trimestre 2026" accent={GRN} dark enter="up" icon={<Logo src="openai.svg" w={30} h={30} c="#fff" />}>
      <Photo src="altman.jpg" w={BW} h={BIH} from={from} dur={4.5} z0={1.05} z1={1.2} ox="50% 30%" pos="50% 25%" dark={0.25} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "linear-gradient(transparent, rgba(4,10,8,0.95) 40%)" }} />
      <div style={{ position: "absolute", left: 36, top: 30, padding: "12px 18px", borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
        <Logo src="openai.svg" w={56} h={56} c={INK} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK }}>OpenAI</div>
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 150, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#cfe9dc", letterSpacing: 1 }}>INGRESOS</div>
      <Counter from={T.diezmil - 0.1} dur={0.9} to={10000} post=" M$" size={104} color={GRN} style={{ position: "absolute", left: 36, bottom: 30, textShadow: "0 6px 0 rgba(0,0,0,0.5)" }} />
      {t >= T.cincuenta - 0.1 ? (
        <div style={{ position: "absolute", right: 30, top: 150, transform: `scale(${pP}) rotate(-6deg)`, padding: "10px 22px", borderRadius: 20, background: GRN, display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>
          <Arrow up s={56} c="#fff" />
          +50%
        </div>
      ) : null}
      {t >= T.trimestre - 0.1 ? <Chip at={T.trimestre - 0.1} text="en 3 meses" bg={INK} fg="#fff" size={34} style={{ right: 30, top: 300 }} /> : null}
    </Big>
  );
};

// 3. Pero perdió 10.900 M: barras ingresos vs pérdidas
const PerdidasScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.suena - 0.12;
  const gIn = ease(t, from + 0.1, 0.5);
  const gOut = ease(t, T.perdio - 0.05, 0.7, Easing.out(Easing.cubic));
  const maxH = 470;
  const h1 = (10000 / 10900) * maxH * gIn;
  const h2 = maxH * gOut;
  return (
    <Big from={from} to={T.pierde - 0.12} title="OpenAI · cuentas del trimestre" accent={RED} bodyBg="#f5f6f8" enter="right">
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Logo src="openai.svg" w={58} h={58} c={INK} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK }}>T3 2026</div>
      </div>
      {[
        { x: 110, h: h1, c: GRN, l: "INGRESOS", v: "10.000 M$", at: from + 0.1 },
        { x: 400, h: h2, c: RED, l: "PÉRDIDAS", v: "−10.900 M$", at: T.perdio },
      ].map((b) => (
        <div key={b.l}>
          <div style={{ position: "absolute", left: b.x, top: 640 - b.h, width: 220, height: b.h, background: b.c, borderRadius: "16px 16px 0 0", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }} />
          <div style={{ position: "absolute", left: b.x - 20, width: 260, top: 655, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK }}>{b.l}</div>
          {t >= b.at + 0.3 ? <div style={{ position: "absolute", left: b.x - 40, width: 300, top: 640 - b.h - 72, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 48, color: b.c, opacity: ease(t, b.at + 0.3, 0.2) }}>{b.v}</div> : null}
        </div>
      ))}
      <div style={{ position: "absolute", left: 40, right: 40, top: 640, height: 6, background: INK }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#5b6270", transform: `translateY(${(1 - sp(T.perdio, 200, 16)) * 60}px)` }}>Cifras internas no auditadas · The Wall Street Journal</div>
    </Big>
  );
};

// 4. Pierde más de lo que ingresa: titular real de The Next Web + margen -109 %
const TitularScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.pierde - 0.12;
  const mP = sp(T.ingresa - 0.15, 220, 12);
  return (
    <Big from={from} to={CUTS[1]} title="thenextweb.com" accent={RED} bodyBg="#e9ebef" enter="zoom">
      <div style={{ position: "absolute", left: 30, right: 30, top: 40, borderRadius: 18, overflow: "hidden", boxShadow: "0 14px 34px rgba(0,0,0,0.25)", background: "#fff", transform: `rotate(-2deg) scale(${1 + ease(t, from, 1.5) * 0.04})` }}>
        <Img src={img("tnw_head.png")} style={{ width: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${mP})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, letterSpacing: 1 }}>MARGEN OPERATIVO</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: RED, letterSpacing: -6, lineHeight: 1 }}>−109%</div>
      </div>
    </Big>
  );
};

// 5. Y ojo, no es solo OpenAI: OpenAI se aparta, entran tres huecos
const NoSoloScene: React.FC = () => {
  const { t } = useT();
  const from = CUTS[1];
  const to = T.china - 0.12;
  const mv = ease(t, T.ojo + 0.15, 0.5);
  return (
    <Big from={from} to={to} title="¿quién más?" accent={GOLD} dark enter="left">
      <div style={{ position: "absolute", left: 265 - mv * 200, top: 150, width: 200, height: 200, borderRadius: 40, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - mv * 0.35})`, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
        <Logo src="openai.svg" w={130} h={130} c={INK} />
      </div>
      {[0, 1, 2].map((i) => {
        const p = ease(t, T.ojo + 0.35 + i * 0.12, 0.3, Easing.out(Easing.back(2)));
        return (
          <div key={i} style={{ position: "absolute", left: 270 + (i - 0.5) * 170, top: 400 + (i % 2) * 60, width: 150, height: 150, borderRadius: 30, border: `6px dashed ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 90, color: GOLD, transform: `scale(${p})` }}>?</div>
        );
      })}
    </Big>
  );
};

// 6. China: Tencent, Alibaba y Baidu
const ChinaScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.china - 0.12;
  const logos = [
    { at: T.tencent0, src: "tencent.png", photo: "tencent_hq.jpg", w: 300, h: 60, c: undefined as string | undefined },
    { at: T.alibaba, src: "alibaba.svg", photo: "", w: 120, h: 120, c: "#FF6A00" },
    { at: T.baidu, src: "baidu_logo.svg", photo: "baidu.jpg", w: 120, h: 120, c: "#2932E1" },
  ];
  const curPhoto = t >= T.baidu ? "baidu.jpg" : "tencent_hq.jpg";
  return (
    <Big from={from} to={T.queman - 0.12} title="China · gigantes tecnológicos" accent={CN} dark enter="right">
      <Photo key={curPhoto} src={curPhoto} w={BW} h={BIH} from={t >= T.baidu ? T.baidu : from} dur={2.5} z0={1.05} z1={1.2} dark={0.35} />
      <div style={{ position: "absolute", left: 30, top: 24 }}>
        <svg width={120} height={80} viewBox="0 0 30 20"><rect width="30" height="20" fill="#DE2910" /><polygon points="5,2 6.2,5.6 10,5.6 7,7.8 8.1,11.4 5,9.2 1.9,11.4 3,7.8 0,5.6 3.8,5.6" fill="#FFDE00" /></svg>
      </div>
      {logos.map((l, i) => {
        if (t < l.at - 0.1) return null;
        const p = sp(l.at - 0.1, 220, 12);
        return (
          <div key={i} style={{ position: "absolute", left: 40, right: 40, top: 150 + i * 190, height: 160, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", gap: 24, padding: "0 30px", transform: `translateX(${(1 - p) * 500}px)`, opacity: clamp01(p * 2), boxShadow: "0 14px 30px rgba(0,0,0,0.45)" }}>
            <Logo src={l.src} w={l.w} h={l.h} c={l.c} />
            {i > 0 ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: l.c }}>{i === 1 ? "Alibaba" : "Baidu"}</div> : null}
          </div>
        );
      })}
    </Big>
  );
};

// 7. Queman miles de millones en IA: centro de datos + billetes ardiendo
const QuemanScene: React.FC = () => {
  const { t } = useT();
  const from = T.queman - 0.12;
  return (
    <Big from={from} to={T.gastan - 0.12} title="gasto en IA · centros de datos" accent={GOLD} dark enter="zoom">
      <Photo src="datacenter.jpg" w={BW} h={BIH} from={from} dur={1.8} z0={1.05} z1={1.25} dark={0.3} />
      {Array.from({ length: 14 }).map((_, i) => {
        const p = (t - from - rnd(i) * 0.6) / 1.4;
        if (p < 0) return null;
        const x = 60 + rnd(i + 4) * 560;
        const y = BIH - 60 - p * 600;
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.sin(t * 4 + i) * 30, top: y, width: 110, height: 52, borderRadius: 6, background: "linear-gradient(135deg,#7fbf7a,#3f7f45)", border: "3px solid #1e4a24", transform: `rotate(${(rnd(i + 2) - 0.5) * 80 + t * 40}deg)`, opacity: clamp01(1 - p), boxShadow: `0 0 30px rgba(255,140,40,${0.8 * (1 - p)})` }}>
            <div style={{ position: "absolute", inset: 8, border: "2px solid rgba(255,255,255,0.45)", borderRadius: 4, fontFamily: SANS, fontWeight: 900, fontSize: 22, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>$</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, background: "linear-gradient(transparent, rgba(255,90,20,0.55))" }} />
      <Chip at={T.queman + 0.1} text="MILES DE MILLONES" bg={GOLD} fg={INK} size={50} style={{ left: 60, top: 60 }} />
    </Big>
  );
};

// 8. Gastan más de lo que generan: flujo de caja libre combinado (Rhodium)
const CajaScene: React.FC = () => {
  const { t } = useT();
  const from = T.gastan - 0.12;
  const g1 = ease(t, from + 0.1, 0.5);
  const g2 = ease(t, T.dinero0 + 0.1, 0.5);
  return (
    <Big from={from} to={T.tencent1 - 0.12} title="Rhodium Group · flujo de caja libre" accent={CN} bodyBg="#f5f6f8" enter="up">
      <div style={{ position: "absolute", left: 20, right: 20, top: 16, height: 150, borderRadius: 14, overflow: "hidden", boxShadow: "0 8px 20px rgba(0,0,0,0.2)" }}>
        <Img src={img("rhg_head.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 180, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK }}>Alibaba + Tencent + Baidu</div>
      {/* eje cero */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 560, height: 6, background: INK }} />
      <div style={{ position: "absolute", left: 120, top: 560 - 230 * g1, width: 200, height: 230 * g1, background: GRN, borderRadius: "14px 14px 0 0" }} />
      <div style={{ position: "absolute", left: 70, width: 300, top: 560 - 230 * g1 - 60, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: GRN }}>+170.000 M¥</div>
      <div style={{ position: "absolute", left: 90, width: 260, top: 580, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK, marginTop: 50 }}>2025</div>
      <div style={{ position: "absolute", left: 410, top: 566, width: 200, height: 90 * g2, background: RED, borderRadius: "0 0 14px 14px" }} />
      {g2 > 0.5 ? <div style={{ position: "absolute", left: 380, width: 260, top: 470, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: RED }}>−16.000 M¥</div> : null}
      <div style={{ position: "absolute", left: 380, width: 260, top: 670, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK }}>1er semestre 2026</div>
      {t >= T.generan - 0.05 ? <Stamp at={T.generan - 0.05} text="EN NEGATIVO" size={44} rot={-8} style={{ left: 335, top: 345 }} /> : null}
    </Big>
  );
};

// 9. Tencent, por primera vez en su historia
const TencentScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.tencent1 - 0.12;
  const vP = sp(T.primera - 0.1, 220, 12);
  return (
    <Big from={from} to={CUTS[2]} title="Tencent · 2º trimestre 2026" accent={CN} dark enter="left">
      <Photo src="tencent_hq.jpg" w={BW} h={BIH} from={from} dur={2.2} z0={1.15} z1={1.35} ox="50% 20%" dark={0.4} />
      <div style={{ position: "absolute", left: 40, top: 40, padding: "16px 24px", borderRadius: 18, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
        <Logo src="tencent.png" w={320} h={62} />
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 240, padding: "22px 26px", borderRadius: 22, background: "rgba(10,14,22,0.88)", border: `4px solid ${RED}`, transform: `scale(${vP})`, transformOrigin: "0 50%" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#cfd6e4" }}>Flujo de caja libre</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 86, color: RED, letterSpacing: -3 }}>−13.800 M¥</div>
      </div>
      {t >= T.historia - 0.1 ? <Stamp at={T.historia - 0.1} text="1ª VEZ EN SU HISTORIA" size={50} rot={-6} style={{ left: 40, top: 540 }} /> : null}
    </Big>
  );
};

// 10. Consecuencias: márgenes hundidos
const MargenesScene: React.FC = () => {
  const { t } = useT();
  const from = CUTS[2];
  const d = ease(t, T.hundidos - 0.1, 0.6, Easing.in(Easing.quad));
  const W2 = BW - 80;
  const pts = Array.from({ length: 20 }).map((_, i) => {
    const x = i / 19;
    const y = 0.75 - x * 0.08 * (1 + d * 8) * (x > 0.5 ? 1.6 : 1) + Math.sin(i * 1.9) * 0.025;
    return [x * W2, 120 + (1 - y) * 520] as const;
  });
  return (
    <Big from={from} to={T.menos - 0.12} title="márgenes de beneficio" accent="#b57bff" dark enter="zoom">
      <svg width={BW} height={BIH} style={{ position: "absolute", left: 40, top: 0 }}>
        {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={0} x2={W2} y1={120 + i * 100} y2={120 + i * 100} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />)}
        <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ")} stroke={RED} strokeWidth={12} fill="none" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />
      </svg>
      <div style={{ position: "absolute", left: 40, top: 30, fontFamily: SANS, fontWeight: 900, fontSize: 58, color: "#fff" }}>MÁRGENES</div>
      {t >= T.hundidos - 0.05 ? (
        <div style={{ position: "absolute", left: 40, top: 120, display: "flex", alignItems: "center", gap: 8, padding: "6px 18px", borderRadius: 14, background: RED, transform: `scale(${ease(t, T.hundidos - 0.05, 0.22, Easing.out(Easing.back(2)))})` }}>
          <Arrow s={44} c="#fff" />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>HUNDIDOS</div>
        </div>
      ) : null}
    </Big>
  );
};

// 11. Menos dinero para los accionistas (recortan recompras de acciones)
const AccionistasScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.menos - 0.12;
  const p = sp(T.accionistas - 0.1, 200, 14);
  return (
    <Big from={from} to={CUTS[3]} title="bolsa · recompra de acciones" accent={GOLD} dark enter="right">
      <Photo src="wallst.jpg" w={BW} h={BIH} from={from} dur={1.5} z0={1.2} z1={1.35} pos="80% 40%" dark={0.4} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 70, padding: "22px 28px", borderRadius: 22, background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.45)", transform: `translateY(${(1 - p) * -200}px)`, opacity: clamp01(p * 2) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#5b6270" }}>Recompra de acciones</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 6 }}>
          <Arrow s={70} c={RED} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: RED }}>RECORTADA</div>
        </div>
      </div>
      <Chip at={T.accionistas + 0.2} text="menos para el accionista" bg={GOLD} fg={INK} size={38} style={{ left: 40, top: 360 }} />
    </Big>
  );
};

// 12. Encuesta: ¿burbuja o apuesta ganadora?
const PollScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS[3];
  const opts = [
    ["BURBUJA", T.burbuja, RED],
    ["APUESTA GANADORA", T.apuesta, GRN],
  ] as const;
  return (
    <Big from={from} to={END - 0.05} title="encuesta · ¿qué opinas?" accent={TEAL} bodyBg="#f4f7f8" enter="zoom">
      <div style={{ position: "absolute", left: 30, right: 30, top: 40, display: "flex", flexDirection: "column", gap: 26 }}>
        {opts.map(([l, at, c]) => {
          const p = sp(at - 0.1, 220, 13);
          return (
            <div key={l} style={{ height: 210, borderRadius: 26, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: l.length > 10 ? 58 : 84, color: "#fff", transform: `scale(${0.85 + 0.15 * p})`, opacity: 0.3 + 0.7 * clamp01(p), boxShadow: "0 14px 30px rgba(0,0,0,0.25)" }}>
              {l}
            </div>
          );
        })}
      </div>
      {t >= T.leo - 0.25 ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 560, height: 130, borderRadius: 26, background: "#fff", boxShadow: "0 12px 26px rgba(0,0,0,0.18)", display: "flex", alignItems: "center", gap: 22, padding: "0 30px", transform: `translateY(${(1 - sp(T.leo - 0.25, 220, 15)) * 120}px)` }}>
          <svg width={64} height={64} viewBox="0 0 24 24"><path d="M4 5 h16 a2 2 0 0 1 2 2 v9 a2 2 0 0 1 -2 2 H10 l-5 4 v-4 H4 a2 2 0 0 1 -2-2 V7 a2 2 0 0 1 2-2Z" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK }}>Te leo en comentarios</div>
        </div>
      ) : null}
    </Big>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["ia", "rentable", "consecuencias", "openai", "10000", "10.000", "50%", "brutal", "10900", "10.900", "perdio", "pierde", "ingresa", "ojo", "china", "tencent", "alibaba", "baidu", "queman", "mas", "historia", "margenes", "hundidos", "accionistas", "burbuja", "ganadora", "noticiasde.ia"].map(norm));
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
const fixWord = (w: string) => {
  const n = norm(w);
  if (n === "noticiasdeia") return "noticiasde.ia";
  if (n === "ia") return "IA";
  if (n === "50") return "50%";
  return w;
};
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  const hook = t < CUTS[0];
  const left = hook ? 300 : sideAt(t) === "R" ? 40 : 300;
  const top = hook ? 1140 : 1170;
  return (
    <Abs style={{ top, left, width: 740, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = fixWord(w.w).replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? GOLD : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #05070c", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < END - 0.05) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0 }}>
      <FollowPhone tIn={END} tTap={END + 1.3} top={420} />
    </Abs>
  );
};

export const IaNoRentableReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.consecuencias0, T.perdio, T.ingresa, T.generan, T.historia, T.hundidos].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const g = glitchAmt(t);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#060208", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}${g ? ` skewX(${(rnd(Math.floor(t * 30)) - 0.5) * 6 * g}deg)` : ""}` }}>
        <HookScene />
        <IngresosScene />
        <PerdidasScene />
        <TitularScene />
        <NoSoloScene />
        <ChinaScene />
        <QuemanScene />
        <CajaScene />
        <TencentScene />
        <MargenesScene />
        <AccionistasScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <GlitchBars />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,4,8,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/ianr.wav")} />
    </AbsoluteFill>
  );
};
