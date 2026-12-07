// Vídeo: Jensen Huang dimite de Nvidia (2026-11-23). ~95 s, voz Marcos (multilingual_v2 cañero).
// Mundo visual: "expediente / sala de prensa financiera": tablero del caso arriba (línea de tiempo que se va encendiendo),
// pantalla de detalle que cambia con cada frase, fotos reales (Jensen, Rubio, Bonta, Capitolio, H100), sellos oficiales
// reales (SEC, Justicia, Comercio, California) y el gráfico de la acción que mandó Adnan.
// Fondo distinto en cada bloque: verde Nvidia (gancho), azul noche Singapur, rojo clasificado, ámbar judicial, morado final.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, typed } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../huang.timing.json";
import envJson from "../huang.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`huang/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#76B900"; // verde Nvidia
const GOLD = "#F2B33D";
const BLUE = "#1F6FEB";
const TEAL = "#14D3D6";
const SALMON = "#FCE3CF";

export const T = {
  dimitido: A("dimitido"),
  n33: A("33|treinta"),
  fuera: A("fuera"),
  n12: A("12|doce"),
  anuncia: A("anuncia"),
  sin0: A("sin", 0),
  deja: A("deja"),
  ceo: A("ceo"),
  presidente: A("presidente"),
  consejero: A("consejero"),
  efecto: A("efecto"),
  accion0: A("accion", 0),
  n4: A("4|cuatro"),
  pero: A("pero"),
  chaqueta: A("chaqueta"),
  pista: A("pista"),
  singapur: A("singapur"),
  mega0: A("megaspeed", 0),
  n2000: A("2.000|dos"),
  tecnologia: A("tecnologia"),
  ano0: A("ano", 0),
  y_jensen: A("y", 2),
  relacion0: A("relacion", 0),
  alice: A("alice"),
  parentesco: A("parentesco"),
  el_jura: A("jura") - 0.25,
  negocios: A("negocios"),
  y_aqui: A("aqui") - 0.2,
  bestia: A("bestia"),
  nyt: A("new"),
  memorando: A("memorando"),
  rubio: A("rubio"),
  segun: A("segun"),
  ella: A("ella"),
  inteligencia: A("inteligencia"),
  financial: A("financial"),
  romantica: A("romantica"),
  dos_dias: A("dos"),
  escribe: A("escribe"),
  fui: A("fui"),
  excusa: A("excusa"),
  y_aun: A("aun") - 0.15,
  tumbo: A("tumbo"),
  hoy: A("hoy"),
  rodeada: A("rodeada"),
  sec: A("sec"),
  enganio: A("engano"),
  california: A("california"),
  citacion: A("citacion"),
  chips: A("chips"),
  china1: A("china", 1),
  justicia: A("justicia"),
  mega1: A("megaspeed", 1),
  penal: A("penal"),
  y_accion: A("accion", 1) - 0.3,
  n48: A("48|cuarenta"),
  record: A("record"),
  loco: A("loco"),
  resultados: A("resultados"),
  n115: A("115.000|ciento"),
  doble: A("doble"),
  entonces: A("entonces"),
  dias1: A("dias", 1),
  times2: A("times", 2),
  segundo: A("segundo"),
  kimberly: A("kimberly"),
  vice: A("vicepresidenta"),
  reportaba: A("reportaba"),
  consejo: A("consejo"),
  emergencia: A("emergencia"),
  manana1: A("manana", 1),
  dimite: A("dimite"),
  diciembre: A("diciembre"),
  congreso: A("congreso"),
  nvidia5: A("nvidia", 5),
  leo: A("leo"),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.n12 - 0.12, T.y_aqui - 0.12, T.y_aun - 0.12, T.entonces - 0.12, T.sigueme - 0.15];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
// escenas anchas (sin tablero arriba ni pantalla de detalle)
const WIDE: [number, number][] = [
  [0, CUTS[0]],
  [T.y_accion, T.loco - 0.15],
  [T.leo - 0.15, 999],
];
const isWide = (t: number) => WIDE.some(([a, b]) => t >= a - 0.05 && t < b);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#3d6a1a", b: "#1b3410", c: "#0a1406", glow: "rgba(150,255,80,0.25)", warm: "rgba(255,200,110,0.18)" }, // verde Nvidia
  { a: "#1f3f7a", b: "#122349", c: "#070e22", glow: "rgba(90,170,255,0.30)", warm: "rgba(255,170,90,0.22)" }, // Singapur noche
  { a: "#8a1d2a", b: "#4d0f1a", c: "#22060c", glow: "rgba(255,90,90,0.30)", warm: "rgba(255,205,60,0.20)" }, // clasificado
  { a: "#7a5222", b: "#3f2a12", c: "#1c1208", glow: "rgba(255,200,120,0.30)", warm: "rgba(255,240,200,0.18)" }, // judicial
  { a: "#4a2a7a", b: "#25164a", c: "#0f0822", glow: "rgba(190,120,255,0.28)", warm: "rgba(255,150,170,0.22)" }, // final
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
      {/* velas de bolsa, chips y hojas desenfocadas flotando: profundidad */}
      {Array.from({ length: 13 }).map((_, i) => {
        const w = 60 + rnd(i) * 140;
        const kind = i % 3;
        const y = ((rnd(i + 40) * 2100 - t * 20 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        const up = rnd(i + 9) > 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 80 + Math.sin(t * 0.3 + i) * 30,
              top: y,
              width: kind === 0 ? w * 0.35 : w,
              height: kind === 0 ? w * 1.2 : kind === 1 ? w : w * 1.3,
              borderRadius: kind === 0 ? 8 : kind === 1 ? 16 : 6,
              background: kind === 0 ? (up ? "rgba(118,185,0,0.55)" : "rgba(229,36,59,0.55)") : kind === 1 ? "linear-gradient(135deg, rgba(200,210,220,0.35), rgba(80,90,100,0.25))" : "rgba(255,255,255,0.14)",
              border: kind === 1 ? "5px solid rgba(255,255,255,0.12)" : "none",
              filter: `blur(${7 + (i % 4) * 3}px)`,
              opacity: 0.55,
              transform: `rotate(${kind === 0 ? 0 : Math.sin(t * 0.4 + i) * 20}deg)`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; instant?: boolean; from?: "up" | "zoom" | "left" | "right" | "spin" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", instant, from = "zoom" }) => {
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
          : from === "spin"
            ? `rotate(${(1 - p) * 540}deg) scale(${0.2 + 0.8 * p})`
            : `scale(${0.6 + 0.4 * p})`;
  return (
    <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>
      {children}
    </Abs>
  );
};
const Dots: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ display: "flex", gap: 8 }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: dark ? "#3a455c" : "#c9d0dc" }} />
    ))}
  </div>
);
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; style?: React.CSSProperties; bodyBg?: string; icon?: React.ReactNode }> = ({ title, w, h, children, accent = BLUE, dark, style, bodyBg, icon }) => (
  <div style={{ width: w, height: h, borderRadius: 34, background: dark ? "#111725" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 70, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", background: dark ? "#1a2233" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      {icon ?? <div style={{ width: 22, height: 22, borderRadius: 11, background: accent }} />}
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: dark ? "#fff" : INK, whiteSpace: "nowrap", overflow: "hidden" }}>{title}</div>
      <Dots dark={dark} />
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.9)", ...style }}>
      {text}
    </div>
  );
};
// foto real con zoom lento (Ken Burns)
const Photo: React.FC<{ src: string; w: number; h: number; pos?: string; at: number; zoom?: number; gray?: number; style?: React.CSSProperties; radius?: number }> = ({ src, w, h, pos = "50% 25%", at, zoom = 0.08, gray = 0, style, radius = 22 }) => {
  const { t } = useT();
  const z = 1.04 + zoom * clamp01((t - at) / 4);
  return (
    <div style={{ width: w, height: h, overflow: "hidden", borderRadius: radius, position: "relative", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", ...style }}>
      <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, filter: gray ? `grayscale(${gray}) brightness(${1 - gray * 0.25})` : undefined }} />
    </div>
  );
};
const Seal: React.FC<{ src: string; s: number; style?: React.CSSProperties }> = ({ src, s, style }) => (
  <div style={{ width: s, height: s, borderRadius: s / 2, background: "#fff", boxShadow: "0 12px 30px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={img(src)} style={{ width: s * 0.9, height: s * 0.9, objectFit: "contain" }} />
  </div>
);
const NvLogo: React.FC<{ s: number; color?: string }> = ({ s, color = GREEN }) => (
  <Img src={staticFile("logos/nvidia/nvidia.svg")} style={{ width: s, height: s, filter: color === GREEN ? "invert(55%) sepia(93%) saturate(1500%) hue-rotate(45deg) brightness(95%)" : undefined }} />
);
// silueta neutra (personas sin foto pública en el vídeo)
const Silhouette: React.FC<{ s: number; color?: string; bg?: string }> = ({ s, color = "#3a4458", bg = "#dfe5ee" }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect width="100" height="100" rx="22" fill={bg} />
    <circle cx="50" cy="38" r="18" fill={color} />
    <path d="M16 96 c4 -24 20 -34 34 -34 s30 10 34 34 z" fill={color} />
  </svg>
);
const Chip: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    {Array.from({ length: 6 }).map((_, i) => (
      <g key={i}>
        <rect x={18 + i * 12} y="2" width="5" height="14" fill="#c9b27a" />
        <rect x={18 + i * 12} y="84" width="5" height="14" fill="#c9b27a" />
        <rect x="2" y={18 + i * 12} width="14" height="5" fill="#c9b27a" />
        <rect x="84" y={18 + i * 12} width="14" height="5" fill="#c9b27a" />
      </g>
    ))}
    <rect x="14" y="14" width="72" height="72" rx="10" fill="#1d2430" stroke={INK} strokeWidth="4" />
    <rect x="28" y="28" width="44" height="44" rx="6" fill={GREEN} />
    <text x="50" y="57" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="15" fill="#0a1406">GPU</text>
  </svg>
);
const Bubble: React.FC<{ text: string; w?: number; size?: number; color?: string; tail?: "left" | "right" }> = ({ text, w = 420, size = 46, color = "#fff", tail = "left" }) => (
  <div style={{ position: "relative", width: w, padding: "22px 30px", borderRadius: 34, background: color, boxShadow: "0 16px 40px rgba(0,0,0,0.35)", fontFamily: SANS, fontWeight: 900, fontSize: size, color: INK, textAlign: "center", boxSizing: "border-box" }}>
    {text}
    <div style={{ position: "absolute", bottom: -22, [tail]: 60, width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: `30px solid ${color}` } as React.CSSProperties} />
  </div>
);
const Lines: React.FC<{ n: number; w: number; color?: string; gap?: number; h?: number }> = ({ n, w, color = "#c9d0dc", gap = 18, h = 14 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ width: i === n - 1 ? w * 0.6 : w * (0.85 + rnd(i + n) * 0.15), height: h, borderRadius: h / 2, background: color }} />
    ))}
  </div>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.0, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.dimite - 0.3, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.n12, g: "explain" },
  { at: T.ceo, g: "point" },
  { at: T.n4, g: "shrug" },
  { at: T.pero, g: "explain" },
  { at: T.singapur, g: "point" },
  { at: T.relacion0, g: "explain" },
  { at: T.negocios, g: "shrug" },
  { at: T.bestia, g: "point" },
  { at: T.segun, g: "explain" },
  { at: T.romantica, g: "shrug" },
  { at: T.fui, g: "explain" },
  { at: T.tumbo, g: "point" },
  { at: T.sec, g: "explain" },
  { at: T.n48, g: "shrug" },
  { at: T.doble, g: "cheer" },
  { at: T.entonces, g: "point" },
  { at: T.kimberly, g: "explain" },
  { at: T.emergencia, g: "shrug" },
  { at: T.dimite, g: "point" },
  { at: T.congreso, g: "explain" },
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
  const hops = [T.dimitido + 0.2, T.bestia, T.tumbo, T.n48, T.segundo, T.dimite];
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
const IW = DW;
const IH = DH - 70;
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
const Detail: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right" | "spin"; icon?: React.ReactNode }> = ({ from, to, title, children, accent, dark, bodyBg, enter, icon }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Card title={title} w={DW} h={DH} accent={accent} dark={dark} bodyBg={bodyBg} icon={icon}>
        {children}
      </Card>
    </Pop>
  );
};
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", ...style }}>{children}</div>
);

// ---------- GANCHO (ancho): Jensen + DIMITE ----------
const HookCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const out = ease(t, T.fuera, 0.5, Easing.in(Easing.cubic));
  const p33 = sp(T.n33, 220, 14);
  return (
    <Pop at={0} until={CUTS[0]} x={60} y={290} instant>
      <Card title="NVIDIA · Comunicado oficial" w={960} h={860} accent={GREEN} dark icon={<NvLogo s={40} />}>
        <div style={{ position: "absolute", left: 40 - out * 120, top: 40, transform: `rotate(${-out * 8}deg)`, opacity: 1 - out * 0.35 }}>
          <Photo src="jensen.jpg" w={560} h={700} at={0} zoom={0.12} pos="50% 20%" gray={out} />
        </div>
        <div style={{ position: "absolute", left: 640, top: 70, width: 280 }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#8fa0b8" }}>CEO</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", lineHeight: 1.05, textDecoration: t > T.dimitido + 0.15 ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 6 }}>Jensen Huang</div>
        </div>
        <div style={{ position: "absolute", left: 640, top: 300, transform: `scale(${p33})`, transformOrigin: "0 50%" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: GREEN, lineHeight: 1 }}>{Math.round(33 * clamp01((t - T.n33) / 0.5))}</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff" }}>AÑOS</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
          <Stamp at={T.dimitido} text="DIMITE" size={110} rot={-8} style={{ position: "relative" }} />
        </div>
      </Card>
    </Pop>
  );
};

// ---------- tablero del caso arriba: línea de tiempo que se enciende ----------
const EV: { d: string; txt: string; at: number; c: string }[] = [
  { d: "OCT", txt: "Megaspeed", at: T.singapur, c: BLUE },
  { d: "6 NOV", txt: "Memo", at: T.memorando, c: RED },
  { d: "8 NOV", txt: "Carta", at: T.escribe, c: GOLD },
  { d: "12 NOV", txt: "Dimite", at: T.n12, c: GREEN },
  { d: "17 NOV", txt: "Resultados", at: T.resultados, c: GREEN },
  { d: "19 NOV", txt: "Citación", at: T.citacion, c: GOLD },
  { d: "1 DIC", txt: "Congreso", at: T.diciembre, c: RED },
];
const Board: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS[0] - 0.1 || isWide(t)) {
    // también se esconde en escenas anchas
    if (t < CUTS[0] - 0.1) return null;
  }
  const wide = isWide(t);
  const pin = sp(CUTS[0], 200, 16);
  const vis = wide ? 0 : 1;
  const lit = EV.filter((e) => t >= e.at - 0.05).length;
  return (
    <Abs style={{ left: 60, top: 300, transform: `translateY(${(1 - pin) * -120}px) scale(${0.96 + 0.04 * pin})`, opacity: clamp01(pin * 2) * vis }}>
      <Card title="Caso Huang · cronología" w={960} h={340} accent={RED} dark icon={<NvLogo s={36} />}>
        <div style={{ position: "absolute", left: 70, right: 70, top: 128, height: 8, borderRadius: 4, background: "#2a3346" }} />
        {EV.map((e, i) => {
          const x = 70 + (i / (EV.length - 1)) * 820;
          const on = t >= e.at - 0.05;
          const p = on ? sp(e.at - 0.05, 260, 12) : 0;
          const recent = on && t - e.at < 2.2;
          return (
            <div key={e.d} style={{ position: "absolute", left: x - 60, top: 60, width: 120, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: on ? "#fff" : "#55627a" }}>{e.d}</div>
              <div style={{ marginTop: 12, width: 40, height: 40, borderRadius: 20, background: on ? e.c : "#2a3346", border: "5px solid #111725", transform: `scale(${0.7 + 0.3 * p + (recent ? Math.sin(t * 9) * 0.08 : 0)})`, boxShadow: recent ? `0 0 30px ${e.c}` : "none" }} />
              <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 800, fontSize: 25, color: on ? "#fff" : "#55627a", opacity: on ? clamp01(p * 2) : 0.6, whiteSpace: "nowrap" }}>{e.txt}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 30, bottom: 18, fontFamily: MONO, fontWeight: 800, fontSize: 22, color: "#8fa0b8" }}>{lit}/7 hechos</div>
      </Card>
    </Abs>
  );
};

// ================= BLOQUE 2 =================
const FechaScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={CUTS[0]} to={T.deja - 0.15} title="Nota de prensa · Nvidia" accent={GREEN} icon={<NvLogo s={34} />}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 240, height: 260, borderRadius: 26, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.25)", overflow: "hidden", border: "3px solid #e3e7ee" }}>
        <div style={{ height: 70, background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>NOV 2026</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: INK, textAlign: "center", lineHeight: "180px" }}>12</div>
      </div>
      <div style={{ position: "absolute", left: 320, top: 50 }}>
        <Lines n={6} w={320} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 350, width: 610, height: 170, borderRadius: 22, border: "4px dashed #c9d0dc", padding: 24, boxSizing: "border-box" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#6b7385" }}>Motivo:</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: t > T.sin0 ? RED : INK }}>
          {t > T.sin0 ? "— ninguno —" : ""}
          {Math.floor(t * 2) % 2 && t < T.sin0 + 0.3 ? "|" : ""}
        </div>
      </div>
    </Detail>
  );
};
const CargosScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const items = [
    { l: "CEO", at: T.ceo },
    { l: "PRESIDENTE", at: T.presidente },
    { l: "CONSEJO", at: T.consejero },
  ];
  return (
    <Detail from={T.deja - 0.15} to={T.efecto - 0.15} title="Cargos de Jensen Huang" accent={RED} enter="right">
      {items.map((it, i) => {
        const p = sp(T.deja + i * 0.12, 230, 15);
        const x = ease(t, it.at + 0.05, 0.25);
        return (
          <div key={it.l} style={{ position: "absolute", left: 50, top: 50 + i * 170, width: 590, height: 140, borderRadius: 24, background: "#F3F5F9", border: "4px solid #dfe5ee", display: "flex", alignItems: "center", padding: "0 34px", boxSizing: "border-box", transform: `translateX(${(1 - p) * 300}px)`, opacity: clamp01(p * 2) }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: x > 0.5 ? "#9aa3b2" : INK }}>{it.l}</div>
            <div style={{ position: "absolute", left: 24, top: 66, height: 10, width: 540 * x, background: RED, borderRadius: 5 }} />
          </div>
        );
      })}
    </Detail>
  );
};
const InmediatoScene: React.FC = () => {
  const { t } = useT();
  const a = (t - T.efecto) * 400;
  return (
    <Detail from={T.efecto - 0.15} to={T.accion0 - 0.15} title="Efecto inmediato" accent={RED} dark enter="up">
      <Center>
        <svg width="320" height="320" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="#fff" stroke={INK} strokeWidth="10" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="97" y="16" width="6" height="16" fill={INK} transform={`rotate(${i * 30} 100 100)`} />
          ))}
          <rect x="95" y="40" width="10" height="62" rx="5" fill={INK} transform={`rotate(${a / 12} 100 100)`} />
          <rect x="96" y="28" width="8" height="74" rx="4" fill={RED} transform={`rotate(${a} 100 100)`} />
          <circle cx="100" cy="100" r="9" fill={RED} />
        </svg>
        <div style={{ marginTop: 20, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff" }}>YA. HOY.</div>
      </Center>
    </Detail>
  );
};
// gráfico NVDA que cae
const TickerScene: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.accion0, 1.6, Easing.inOut(Easing.cubic));
  const pts = Array.from({ length: 40 }).map((_, i) => {
    const x = (i / 39) * 590;
    const base = 120 + Math.sin(i * 0.8) * 18 + rnd(i) * 14;
    const drop = i > 26 ? (i - 26) * 15 : 0;
    return [x, base + drop] as const;
  });
  const n = Math.max(2, Math.floor(pts.length * p));
  const d = pts.slice(0, n).map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
  const pct = Math.round(4 * ease(t, T.n4 - 0.3, 0.6));
  return (
    <Detail from={T.accion0 - 0.15} to={T.pero - 0.15} title="NVDA · 12 nov" accent={RED} dark>
      <div style={{ position: "absolute", left: 40, top: 30, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff" }}>NVDA</div>
      <div style={{ position: "absolute", right: 40, top: 20, fontFamily: SANS, fontWeight: 900, fontSize: 84, color: RED }}>▼ {t > T.n4 - 0.3 ? `-${pct} %` : ""}</div>
      <svg width="610" height="380" style={{ position: "absolute", left: 40, top: 150 }}>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="0" x2="590" y1={40 + i * 90} y2={40 + i * 90} stroke="#263046" strokeWidth="2" />
        ))}
        <path d={d} fill="none" stroke={n > 27 ? RED : GREEN} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 40, bottom: 20, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#8fa0b8" }}>más de un 4 % abajo al cierre</div>
    </Detail>
  );
};
const ChaquetaScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.pero - 0.15} to={T.pista - 0.15} title="¿Por qué se va?" accent={GOLD} enter="left">
      <div style={{ position: "absolute", left: 30, top: 25 }}>
        <Photo src="jensen.jpg" w={360} h={520} at={T.pero} pos="50% 30%" zoom={0.2} />
      </div>
      {[0, 1, 2].map((i) => {
        const p = ease(t, T.pero + 0.2 + i * 0.3, 0.3, Easing.out(Easing.back(2)));
        return (
          <div key={i} style={{ position: "absolute", left: 420 + i * 70, top: 80 + i * 150, fontFamily: SANS, fontWeight: 900, fontSize: 150 - i * 25, color: GOLD, transform: `scale(${p}) rotate(${(i - 1) * 12 + Math.sin(t * 4 + i) * 6}deg)`, textShadow: "0 6px 0 rgba(0,0,0,0.25)", WebkitTextStroke: `4px ${INK}` }}>?</div>
        );
      })}
      {t > T.chaqueta ? (
        <div style={{ position: "absolute", left: 60, top: 460 }}>
          <div style={{ padding: "10px 22px", borderRadius: 30, background: INK, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, transform: `scale(${ease(t, T.chaqueta, 0.2, Easing.out(Easing.back(2)))})` }}>la chaqueta de cuero</div>
        </div>
      ) : null}
    </Detail>
  );
};
// skyline de Singapur dibujado (Marina Bay Sands)
const SingapurScene: React.FC = () => {
  const { t } = useT();
  const pin = ease(t, T.singapur, 0.4, Easing.out(Easing.back(2.5)));
  return (
    <Detail from={T.pista - 0.15} to={T.mega0 - 0.15} title="La pista: Singapur" accent={BLUE} dark bodyBg="linear-gradient(#0b1a3a, #2a2f6e 70%, #e08a5a)">
      <svg width={IW} height={IH} viewBox="0 0 690 570">
        {Array.from({ length: 30 }).map((_, i) => (
          <circle key={i} cx={rnd(i) * 690} cy={rnd(i + 5) * 220} r={1.5 + rnd(i + 2) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />
        ))}
        {/* edificios de fondo */}
        {Array.from({ length: 14 }).map((_, i) => {
          const h = 120 + rnd(i + 30) * 180;
          return <rect key={i} x={i * 50} y={470 - h} width="44" height={h} fill="#1a2350" opacity="0.85" />;
        })}
        {/* Marina Bay Sands: tres torres + barco */}
        {[200, 300, 400].map((x, i) => (
          <path key={i} d={`M${x} 470 L${x + 12} 220 L${x + 62} 220 L${x + 70} 470 Z`} fill="#2d3a6e" stroke="#9fb4ff" strokeWidth="3" />
        ))}
        <path d="M170 212 Q320 196 500 206 L490 224 Q320 216 175 226 Z" fill="#3b4a86" stroke="#9fb4ff" strokeWidth="3" />
        {Array.from({ length: 18 }).map((_, i) => (
          <rect key={i} x={210 + (i % 3) * 100 + (i % 2) * 20} y={250 + Math.floor(i / 3) * 34} width="14" height="16" fill="#ffd77a" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
        ))}
        <rect x="0" y="470" width="690" height="100" fill="#0e1b3c" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={40 + i * 80 + Math.sin(t * 2 + i) * 8} y={500 + (i % 3) * 18} width="40" height="4" fill="#ffd77a" opacity="0.4" />
        ))}
        <g transform={`translate(345 150) scale(${pin}) translate(-345 -150)`}>
          <path d="M345 170 C320 130 310 110 310 92 a35 35 0 0 1 70 0 c0 18 -10 38 -35 78 z" fill={RED} stroke="#fff" strokeWidth="5" />
          <circle cx="345" cy="92" r="13" fill="#fff" />
        </g>
      </svg>
    </Detail>
  );
};
const MegaspeedScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const v = Math.round(2000 * ease(t, T.n2000 - 0.4, 1.0));
  return (
    <Detail from={T.mega0 - 0.15} to={T.y_jensen - 0.12} title="Megaspeed · Singapur" accent={BLUE} enter="right">
      <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 110, height: 110, borderRadius: 26, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff" }}>M</div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK }}>Megaspeed</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#6b7385" }}>centros de datos · compra a Nvidia</div>
        </div>
      </div>
      {Array.from({ length: 7 }).map((_, i) => {
        const p = sp(T.tecnologia - 0.6 + i * 0.12, 220, 14);
        return (
          <div key={i} style={{ position: "absolute", left: 40 + (i % 4) * 150, top: 200 + Math.floor(i / 4) * 130 + Math.sin(t * 3 + i) * 6, transform: `scale(${p}) rotate(${(1 - p) * 90}deg)` }}>
            <Chip s={110} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 26, height: 120, borderRadius: 24, background: INK, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#8fa0b8" }}>en 1 año</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 72, color: GREEN }}>+${v >= 1000 ? `${Math.floor(v / 1000)}.${String(v % 1000).padStart(3, "0")}` : v} M</div>
      </div>
    </Detail>
  );
};
const RelacionScene: React.FC = () => {
  const { t } = useT();
  const line = ease(t, T.relacion0, 0.6);
  const pulse = 1 + Math.sin(t * 6) * 0.04;
  return (
    <Detail from={T.y_jensen - 0.12} to={T.el_jura - 0.1} title="Relación muy cercana" accent={GOLD} enter="left">
      <div style={{ position: "absolute", left: 40, top: 60, textAlign: "center" }}>
        <Photo src="jensen.jpg" w={230} h={290} at={T.y_jensen} pos="50% 22%" />
        <div style={{ marginTop: 12, fontFamily: SANS, fontWeight: 900, fontSize: 32, color: INK }}>Jensen Huang</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#6b7385" }}>CEO de Nvidia</div>
      </div>
      <div style={{ position: "absolute", left: 420, top: 60, textAlign: "center", opacity: clamp01((t - T.relacion0) * 3) }}>
        <Silhouette s={230} />
        <div style={{ marginTop: 72, fontFamily: SANS, fontWeight: 900, fontSize: 32, color: INK }}>{t > T.alice - 0.1 ? "Alice Huang" : "¿?"}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#6b7385" }}>directiva de Megaspeed</div>
      </div>
      <svg width={IW} height={IH} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M272 200 L${272 + 148 * line} 200`} stroke={GOLD} strokeWidth="10" strokeDasharray="18 12" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 300, top: 160, transform: `scale(${line * pulse})` }}>
        <svg width="90" height="80" viewBox="0 0 90 80">
          <path d="M45 76 C10 50 2 34 2 22 A20 20 0 0 1 45 14 A20 20 0 0 1 88 22 C88 34 80 50 45 76 Z" fill={GOLD} stroke={INK} strokeWidth="5" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.parentesco - 0.2} text="SIN PARENTESCO" size={48} color={BLUE} rot={-4} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const NegociosScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.el_jura, 220, 13);
  return (
    <Detail from={T.el_jura - 0.1} to={CUTS[1]} title="Lo que dice él" accent={GREEN} dark enter="up">
      <div style={{ position: "absolute", left: 30, top: 230 }}>
        <Photo src="jensen.jpg" w={250} h={320} at={T.el_jura} pos="50% 22%" />
      </div>
      <div style={{ position: "absolute", left: 230, top: 60, transform: `scale(${p}) rotate(${Math.sin(t * 3) * 2}deg)`, transformOrigin: "0 100%" }}>
        <Bubble text={"“Solo negocios”"} w={420} size={54} />
      </div>
    </Detail>
  );
};

// ================= BLOQUE 3 =================
const NYTScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={CUTS[1]} to={T.memorando - 0.15} title="The New York Times" accent={INK} enter="spin" icon={<Img src={img("newyorktimes.svg")} style={{ width: 34, height: 34 }} />}>
      <div style={{ position: "absolute", inset: 0, background: "#f7f4ec", padding: 34, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, borderBottom: "4px solid #222", paddingBottom: 14 }}>
          <Img src={img("newyorktimes.svg")} style={{ width: 70, height: 70 }} />
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 52, color: "#111" }}>The New York Times</div>
        </div>
        <div style={{ marginTop: 22, height: 26, width: 560, background: "#222", borderRadius: 4 }} />
        <div style={{ marginTop: 12, height: 26, width: 420, background: "#222", borderRadius: 4 }} />
        <div style={{ display: "flex", gap: 24, marginTop: 26 }}>
          <Photo src="jensen.jpg" w={250} h={250} at={CUTS[1]} pos="50% 20%" radius={6} gray={0.9} />
          <Lines n={8} w={300} color="#b8b2a4" h={12} gap={16} />
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 30, fontFamily: MONO, fontWeight: 800, fontSize: 22, color: "#8a8270" }}>1 año · +100 fuentes</div>
      </div>
      {t > T.nyt ? null : null}
    </Detail>
  );
};
const MemoScene: React.FC = () => {
  const { t } = useT();
  const open = ease(t, T.memorando + 0.1, 0.4);
  return (
    <Detail from={T.memorando - 0.15} to={T.segun - 0.15} title="Memorando clasificado" accent={RED} dark>
      <div style={{ position: "absolute", left: 60, top: 60, width: 570, height: 450, borderRadius: 20, background: "#d9b77a", border: "5px solid #8d6a2e", transform: `perspective(900px) rotateX(${(1 - open) * 30}deg)` }}>
        <div style={{ position: "absolute", left: -5, top: -50, width: 220, height: 56, borderRadius: "16px 16px 0 0", background: "#d9b77a", border: "5px solid #8d6a2e", borderBottom: "none" }} />
        <div style={{ position: "absolute", left: 30, top: 30, width: 300, height: 390, background: "#fff", borderRadius: 8, padding: 24, boxSizing: "border-box", transform: `translateY(${(1 - open) * 100}px)` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 22, color: RED }}>SECRETO</div>
          <div style={{ marginTop: 14 }}>
            <Lines n={9} w={240} color="#1d1d1d" h={11} gap={14} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 345, top: 40, textAlign: "center" }}>
          <Photo src="rubio.jpg" w={190} h={240} at={T.rubio} pos="50% 20%" />
          <div style={{ marginTop: 8, fontFamily: SANS, fontWeight: 900, fontSize: 28, color: INK }}>Marco Rubio</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#5a4520" }}>secretario de Estado</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.memorando + 0.3} text="CLASIFICADO" size={78} rot={-14} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const VigilanciaScene: React.FC = () => {
  const { t } = useT();
  const ang = (t - T.segun) * 220;
  const flow = clamp01((t - T.ella) / 0.4);
  return (
    <Detail from={T.segun - 0.15} to={T.financial - 0.15} title="Vigilancia de EE. UU." accent={RED} dark bodyBg="#07120d">
      <svg width={IW} height={IH} viewBox="0 0 690 570">
        {[60, 120, 180, 240].map((r) => (
          <circle key={r} cx="200" cy="300" r={r} fill="none" stroke="#1f6b3e" strokeWidth="3" />
        ))}
        <line x1="200" y1="40" x2="200" y2="560" stroke="#1f6b3e" strokeWidth="2" />
        <line x1="-40" y1="300" x2="440" y2="300" stroke="#1f6b3e" strokeWidth="2" />
        <path d={`M200 300 L${200 + Math.cos((ang * Math.PI) / 180) * 240} ${300 + Math.sin((ang * Math.PI) / 180) * 240} A240 240 0 0 0 ${200 + Math.cos(((ang - 40) * Math.PI) / 180) * 240} ${300 + Math.sin(((ang - 40) * Math.PI) / 180) * 240} Z`} fill="rgba(80,255,150,0.25)" />
        <circle cx="260" cy="250" r={12 + Math.sin(t * 8) * 3} fill="#5dff9c" />
        {/* flujo hacia la inteligencia china (según el memo) */}
        {flow > 0
          ? Array.from({ length: 6 }).map((_, i) => {
              const k = ((t - T.ella) * 0.9 + i / 6) % 1;
              return <rect key={i} x={260 + k * 320} y={250 - Math.sin(k * Math.PI) * 90} width="26" height="18" rx="4" fill={GOLD} opacity={flow} />;
            })
          : null}
        <g opacity={flow}>
          <circle cx="600" cy="250" r="56" fill={RED} stroke="#fff" strokeWidth="5" />
          <text x="600" y="262" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="34" fill="#fff">CN</text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 220, top: 205, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#5dff9c" }}>Alice H.</div>
      {t > T.inteligencia - 0.1 ? (
        <div style={{ position: "absolute", right: 20, top: 330, width: 230, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff" }}>
          inteligencia china
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, color: "#ffb4b4", marginTop: 6 }}>según el memo</div>
        </div>
      ) : null}
    </Detail>
  );
};
const FTScene: React.FC = () => {
  const { t } = useT();
  const hp = ease(t, T.romantica, 0.3, Easing.out(Easing.back(2.5)));
  return (
    <Detail from={T.financial - 0.15} to={T.dos_dias - 0.15} title="Financial Times" accent="#e3a37a" enter="right">
      <div style={{ position: "absolute", inset: 0, background: SALMON, padding: 34, boxSizing: "border-box" }}>
        <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 64, color: "#33302e", borderBottom: "4px solid #33302e", paddingBottom: 10 }}>FINANCIAL TIMES</div>
        <div style={{ marginTop: 28, display: "flex", gap: 28 }}>
          <Lines n={9} w={330} color="#cdb39f" h={13} gap={17} />
          <div style={{ width: 230, height: 300, borderRadius: 10, background: "#efd2bd", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={180 * hp} height={160 * hp} viewBox="0 0 90 80">
              <path d="M45 76 C10 50 2 34 2 22 A20 20 0 0 1 45 14 A20 20 0 0 1 88 22 C88 34 80 50 45 76 Z" fill={RED} stroke="#33302e" strokeWidth="4" />
            </svg>
          </div>
        </div>
        <div style={{ position: "absolute", left: 34, bottom: 30, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#33302e" }}>El Gobierno cree que era romántica</div>
      </div>
    </Detail>
  );
};
const CartaScene: React.FC = () => {
  const { t } = useT();
  const q = "I was unfaithful to my wife… There is no excuse for what I did. I am deeply sorry.";
  return (
    <Detail from={T.dos_dias - 0.15} to={CUTS[2]} title="Correo · Para: toda la plantilla" accent={GOLD} enter="up">
      <div style={{ position: "absolute", left: 34, top: 26, right: 34, fontFamily: SANS, fontSize: 26, color: "#6b7385", lineHeight: 1.6 }}>
        <div><b style={{ color: INK }}>De:</b> Jensen Huang</div>
        <div><b style={{ color: INK }}>Fecha:</b> 8 de noviembre</div>
      </div>
      <div style={{ position: "absolute", left: 34, right: 34, top: 130, height: 3, background: "#e3e7ee" }} />
      <div style={{ position: "absolute", left: 34, right: 34, top: 160, fontFamily: "Georgia, serif", fontSize: 44, lineHeight: 1.3, color: INK }}>
        {typed(q, t, T.escribe, 24)}
        {Math.floor(t * 2.5) % 2 ? <span style={{ color: GOLD }}>|</span> : null}
      </div>
    </Detail>
  );
};

// ================= BLOQUE 4 =================
const NoFueScene: React.FC = () => {
  const { t } = useT();
  const x = ease(t, T.tumbo - 0.2, 0.25, Easing.out(Easing.back(2)));
  return (
    <Detail from={CUTS[2]} to={T.hoy - 0.12} title="¿Esto lo tumbó?" accent={RED} dark>
      <Center>
        <div style={{ width: 460, height: 300, borderRadius: 20, background: "#fff", padding: 26, boxSizing: "border-box", transform: `rotate(-4deg)`, opacity: 0.85 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#6b7385" }}>Correo del 8 nov</div>
          <div style={{ marginTop: 16 }}>
            <Lines n={5} w={400} />
          </div>
        </div>
        <svg width="420" height="420" viewBox="0 0 100 100" style={{ position: "absolute", transform: `scale(${x})` }}>
          <path d="M15 15 L85 85 M85 15 L15 85" stroke={RED} strokeWidth="14" strokeLinecap="round" />
        </svg>
      </Center>
    </Detail>
  );
};
const RodeadaScene: React.FC = () => {
  const { t } = useT();
  const seals = ["sec.svg", "doj.svg", "commerce.svg", "california.svg"];
  const r = 230 - 40 * ease(t, T.rodeada, 0.8);
  return (
    <Detail from={T.hoy - 0.12} to={T.sec - 0.12} title="Nvidia, rodeada" accent={GOLD} dark>
      <Center>
        <div style={{ width: 200, height: 200, borderRadius: 40, background: "#0d1508", border: `5px solid ${GREEN}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${GREEN}55` }}>
          <NvLogo s={150} />
        </div>
      </Center>
      {seals.map((s, i) => {
        const a = (i / 4) * Math.PI * 2 + t * 0.9;
        const p = ease(t, T.hoy + i * 0.15, 0.3, Easing.out(Easing.back(2)));
        return (
          <div key={s} style={{ position: "absolute", left: IW / 2 + Math.cos(a) * r - 60, top: IH / 2 + Math.sin(a) * r * 0.8 - 60, transform: `scale(${p})` }}>
            <Seal src={s} s={120} />
          </div>
        );
      })}
    </Detail>
  );
};
const SECScene: React.FC = () => {
  const { t } = useT();
  const mx = 300 + Math.sin(t * 2.2) * 140;
  const my = 330 + Math.cos(t * 1.7) * 80;
  return (
    <Detail from={T.sec - 0.12} to={T.california - 0.15} title="SEC · investigación" accent={BLUE} enter="right">
      <div style={{ position: "absolute", left: 30, top: 30 }}>
        <Seal src="sec.svg" s={150} />
      </div>
      <div style={{ position: "absolute", left: 210, top: 40, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, lineHeight: 1.1 }}>¿Engañó a los<br />inversores?</div>
      <div style={{ position: "absolute", left: 60, top: 220, width: 570, height: 310, borderRadius: 18, background: "#F3F5F9", border: "3px solid #dfe5ee", padding: 26, boxSizing: "border-box" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: "#6b7385", marginBottom: 16 }}>Informes · cuentas</div>
        <Lines n={6} w={500} />
      </div>
      <svg width="170" height="170" viewBox="0 0 100 100" style={{ position: "absolute", left: mx - 60, top: my - 60 }}>
        <circle cx="40" cy="40" r="28" fill="rgba(31,111,235,0.15)" stroke={INK} strokeWidth="8" />
        <path d="M60 60 L90 90" stroke={INK} strokeWidth="12" strokeLinecap="round" />
      </svg>
    </Detail>
  );
};
const CitacionScene: React.FC = () => {
  const { t } = useT();
  const chipP = clamp01((t - T.chips) / 1.0);
  return (
    <Detail from={T.california - 0.15} to={T.justicia - 0.15} title="California · citación" accent={GOLD} enter="left">
      <div style={{ position: "absolute", left: 30, top: 30, textAlign: "center" }}>
        <Photo src="bonta.jpg" w={200} h={250} at={T.california} pos="50% 20%" />
        <div style={{ marginTop: 8, fontFamily: SANS, fontWeight: 900, fontSize: 26, color: INK }}>Rob Bonta</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#6b7385" }}>fiscal general</div>
      </div>
      <div style={{ position: "absolute", left: 260, top: 30, width: 400, height: 300, borderRadius: 14, background: "#fffdf6", border: "3px solid #e7dfc7", padding: 22, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Img src={img("california.svg")} style={{ width: 70, height: 70 }} />
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 40, color: INK }}>CITACIÓN</div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Lines n={5} w={350} color="#d8cfb4" />
        </div>
      </div>
      {/* ¿chips avanzados acabaron en China? */}
      <div style={{ position: "absolute", left: 60, top: 400, width: 570, height: 130 }}>
        <div style={{ position: "absolute", left: chipP * 380, top: 10 - Math.sin(chipP * Math.PI) * 40, transform: `rotate(${chipP * 360}deg)`, opacity: t > T.chips - 0.1 ? 1 : 0 }}>
          <Chip s={100} />
        </div>
        <div style={{ position: "absolute", right: 0, top: 10, width: 110, height: 110, borderRadius: 55, background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, opacity: t > T.chips ? 1 : 0.2 }}>
          CN?
        </div>
      </div>
    </Detail>
  );
};
const PenalScene: React.FC = () => {
  return (
    <Detail from={T.justicia - 0.15} to={T.y_accion} title="Investigación penal" accent={RED} dark enter="up">
      <div style={{ position: "absolute", left: 40, top: 40, display: "flex", gap: 24 }}>
        <Seal src="doj.svg" s={160} />
        <Seal src="commerce.svg" s={160} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 240, width: 610, height: 260, borderRadius: 20, background: "#d9b77a", border: "5px solid #8d6a2e", padding: 26, boxSizing: "border-box" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#5a4520" }}>EXPEDIENTE</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: INK }}>Megaspeed</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.penal - 0.1} text="PENAL" size={72} rot={-9} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
// GRÁFICO DE ADNAN (ancho)
const ChartScene: React.FC = () => {
  const { t } = useT();
  const wipe = ease(t, T.y_accion, 1.4, Easing.inOut(Easing.cubic));
  const zoom = ease(t, T.n48 - 0.2, 0.8, Easing.inOut(Easing.cubic));
  const ring = ease(t, T.n48, 0.35, Easing.out(Easing.back(2)));
  const W = 960;
  const H = (483 / 848) * W; // 545
  return (
    <Pop at={T.y_accion} until={T.loco - 0.15} x={60} y={330} from="up">
      <Card title="Acción de Nvidia · 2025–2026" w={960} h={H + 70 + 160} accent={RED}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden", background: "#fff" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + zoom * 0.7})`, transformOrigin: "90% 62%" }}>
            <Img src={img("grafico_nvda.png")} style={{ width: W, height: H }} />
            <div style={{ position: "absolute", left: W * wipe, top: 0, right: 0, bottom: 0, background: "#fff" }} />
            {t > T.n48 ? (
              <div style={{ position: "absolute", left: W * 0.885, top: H * 0.66, width: 60, height: 60, borderRadius: 30, border: `6px solid ${RED}`, transform: `translate(-50%,-50%) scale(${ring * (1 + Math.sin(t * 8) * 0.06)})` }} />
            ) : null}
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: H, height: 160, background: "#111725", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: "#8fa0b8" }}>RÉCORD 6 OCT</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff" }}>$239,24</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: RED, transform: `scale(${0.6 + 0.4 * ring})`, opacity: t > T.n48 - 0.1 ? 1 : 0.15 }}>-47,5 %</div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: "#8fa0b8" }}>20 NOV</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff" }}>$125,53</div>
          </div>
        </div>
      </Card>
    </Pop>
  );
};
const ResultadosScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const b1 = sp(T.resultados, 160, 16);
  const b2 = ease(t, T.n115 - 0.2, 0.9, Easing.out(Easing.cubic));
  const v = (115.84 * b2).toFixed(2).replace(".", ",");
  return (
    <Detail from={T.loco - 0.15} to={CUTS[3]} title="Resultados · 17 nov" accent={GREEN} dark icon={<NvLogo s={34} />}>
      <div style={{ position: "absolute", left: 40, top: 26, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#8fa0b8" }}>Ingresos del trimestre · primero sin él</div>
      <div style={{ position: "absolute", left: 110, bottom: 70, width: 160, height: 170 * b1, background: "#3a455c", borderRadius: "14px 14px 0 0" }} />
      <div style={{ position: "absolute", left: 400, bottom: 70, width: 180, height: 320 * b2, background: `linear-gradient(${GREEN}, #4a7a00)`, borderRadius: "14px 14px 0 0", boxShadow: `0 0 50px ${GREEN}66` }} />
      <div style={{ position: "absolute", left: 80, bottom: 20, width: 220, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#8fa0b8" }}>hace un año</div>
      <div style={{ position: "absolute", left: 370, bottom: 20, width: 240, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#fff" }}>ahora</div>
      <div style={{ position: "absolute", left: 330, top: 70, width: 320, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff", opacity: b2 > 0.05 ? 1 : 0 }}>${v} mil M</div>
      <div style={{ position: "absolute", left: 60, top: 140 }}>
        <Stamp at={T.doble - 0.05} text="x2+" size={70} color={GREEN} rot={-10} style={{ position: "relative", background: "rgba(10,20,6,0.85)" }} />
      </div>
    </Detail>
  );
};

// ================= BLOQUE 5 =================
const PreguntaScene: React.FC = () => {
  const { t } = useT();
  const s = ease(t, T.entonces, 0.35, Easing.out(Easing.back(2)));
  return (
    <Detail from={CUTS[3]} to={T.dias1 - 0.12} title="Entonces…" accent="#a874ff" dark>
      <div style={{ position: "absolute", left: 60, top: 40 }}>
        <Photo src="jensen.jpg" w={320} h={480} at={CUTS[3]} gray={0.8} pos="50% 25%" />
      </div>
      <div style={{ position: "absolute", left: 400, top: 80, fontFamily: SANS, fontWeight: 900, fontSize: 300, color: "#a874ff", transform: `scale(${s}) rotate(${Math.sin(t * 3) * 6}deg)`, WebkitTextStroke: `6px ${INK}`, lineHeight: 1 }}>?</div>
    </Detail>
  );
};
const LlamadaScene: React.FC = () => {
  const { t } = useT();
  const ring = Math.sin(t * 22) * (t < T.segundo ? 4 : 0);
  return (
    <Detail from={T.dias1 - 0.12} to={T.kimberly - 0.15} title="Llamada entrante" accent="#a874ff" enter="right">
      <div style={{ position: "absolute", left: 175, top: 20, width: 340, height: 530, borderRadius: 50, background: "#0c0f16", padding: 12, boxSizing: "border-box", transform: `rotate(${ring}deg)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 40, background: "linear-gradient(#2b2350, #120d26)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, boxSizing: "border-box" }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={img("newyorktimes.svg")} style={{ width: 90, height: 90 }} />
          </div>
          <div style={{ marginTop: 20, fontFamily: SANS, fontWeight: 900, fontSize: 32, color: "#fff", textAlign: "center" }}>The New York Times</div>
          <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "#b9b2d8" }}>llamando a Nvidia…</div>
          <div style={{ marginTop: "auto", marginBottom: 50, display: "flex", gap: 70 }}>
            <div style={{ width: 80, height: 80, borderRadius: 40, background: RED }} />
            <div style={{ width: 80, height: 80, borderRadius: 40, background: "#2ecc71", transform: `scale(${1 + Math.abs(Math.sin(t * 5)) * 0.1})` }} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.segundo - 0.05} text="2º ROMANCE" size={62} rot={-8} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const OrgScene: React.FC = () => {
  const { t } = useT();
  const line = ease(t, T.reportaba - 0.2, 0.5);
  return (
    <Detail from={T.kimberly - 0.15} to={T.consejo - 0.15} title="Organigrama de Nvidia" accent={GOLD}>
      <div style={{ position: "absolute", left: 225, top: 30, width: 240, textAlign: "center" }}>
        <Photo src="jensen.jpg" w={160} h={160} at={T.kimberly} pos="50% 20%" radius={80} style={{ margin: "0 auto" }} />
        <div style={{ marginTop: 8, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK }}>Jensen Huang</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#6b7385" }}>CEO</div>
      </div>
      <svg width={IW} height={IH} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1="345" y1="270" x2="345" y2={270 + 70 * line} stroke={GOLD} strokeWidth="10" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 175, top: 350, width: 340, height: 190, borderRadius: 24, background: "#FFF6E0", border: `5px solid ${GOLD}`, display: "flex", alignItems: "center", gap: 18, padding: 18, boxSizing: "border-box", opacity: clamp01((t - T.kimberly) * 4) }}>
        <Silhouette s={120} bg="#fff" />
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK, lineHeight: 1.1 }}>Kimberly Powell</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#6b7385" }}>VP de salud</div>
        </div>
      </div>
      {t > T.reportaba ? (
        <div style={{ position: "absolute", left: 370, top: 280, padding: "6px 16px", borderRadius: 20, background: INK, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 24, transform: `scale(${ease(t, T.reportaba, 0.2, Easing.out(Easing.back(2)))})` }}>le reporta a él</div>
      ) : null}
    </Detail>
  );
};
const ConsejoScene: React.FC = () => {
  const { t } = useT();
  const alarm = 0.5 + 0.5 * Math.sin(t * 12);
  return (
    <Detail from={T.consejo - 0.15} to={T.manana1 - 0.4} title="Consejo de Nvidia" accent={RED} dark bodyBg={`radial-gradient(circle at 50% 0%, rgba(229,36,59,${0.15 + alarm * 0.35}), #111725 70%)`}>
      <svg width={IW} height={IH} viewBox="0 0 690 570">
        <ellipse cx="345" cy="330" rx="250" ry="110" fill="#5a3b22" stroke={INK} strokeWidth="6" />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const x = 345 + Math.cos(a) * 290;
          const y = 330 + Math.sin(a) * 145;
          return (
            <g key={i}>
              <circle cx={x} cy={y - 30} r="24" fill="#c9d0dc" />
              <rect x={x - 30} y={y - 6} width="60" height="50" rx="16" fill="#3a455c" />
            </g>
          );
        })}
        <circle cx="345" cy="60" r="34" fill={RED} opacity={0.5 + alarm * 0.5} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.emergencia - 0.1} text="EMERGENCIA" size={64} rot={-5} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const DimiteScene: React.FC = () => {
  const { t } = useT();
  const sun = ease(t, T.manana1 - 0.4, 1.4);
  return (
    <Detail from={T.manana1 - 0.4} to={T.diciembre - 0.5} title="A la mañana siguiente" accent={GOLD} bodyBg={`linear-gradient(#${sun > 0.5 ? "ffb36b" : "2a2f6e"}, #fff3dd)`}>
      <div style={{ position: "absolute", left: 470, top: 300 - sun * 220, width: 160, height: 160, borderRadius: 80, background: "radial-gradient(circle, #fff6c8, #ffb347)", boxShadow: "0 0 80px #ffcf6b" }} />
      <div style={{ position: "absolute", left: 40, top: 40 }}>
        <Photo src="jensen.jpg" w={300} h={400} at={T.manana1} pos="50% 25%" gray={clamp01((t - T.dimite) * 2) * 0.8} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 300 }}>
        <Stamp at={T.dimite} text="DIMITE" size={90} rot={-10} style={{ position: "relative" }} />
      </div>
      <div style={{ position: "absolute", left: 370, top: 450, width: 290, padding: 18, borderRadius: 20, background: "rgba(255,255,255,0.92)", boxShadow: "0 10px 30px rgba(0,0,0,0.25)", opacity: clamp01((t - T.dimite - 0.3) * 3) }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 20, color: "#6b7385" }}>CEO INTERINA</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 32, color: INK }}>Colette Kress</div>
      </div>
    </Detail>
  );
};
const CongresoScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.diciembre, 220, 13);
  return (
    <Detail from={T.diciembre - 0.5} to={T.nvidia5 - 0.12} title="Congreso de EE. UU." accent={BLUE} enter="up">
      <div style={{ position: "absolute", inset: 0 }}>
        <Photo src="capitol.jpg" w={IW} h={IH} at={T.diciembre - 0.5} pos="50% 50%" zoom={0.15} radius={0} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 40, width: 200, height: 220, borderRadius: 24, background: "#fff", overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.4)", transform: `scale(${p}) rotate(${-6 + (1 - p) * 30}deg)` }}>
        <div style={{ height: 60, background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>DIC</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: INK, textAlign: "center", lineHeight: "150px" }}>1</div>
      </div>
      {t > T.congreso - 0.2 ? (
        <div style={{ position: "absolute", right: 30, bottom: 30, padding: "10px 22px", borderRadius: 30, background: INK, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30 }}>a dar la cara</div>
      ) : null}
    </Detail>
  );
};
const SobreviveScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.nvidia5 - 0.12} to={T.leo - 0.15} title="¿Y ahora?" accent={GREEN} dark>
      <Center>
        <div style={{ transform: `rotate(${Math.sin(t * 6) * 8}deg)` }}>
          <NvLogo s={260} />
        </div>
        <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff" }}>¿sin él?</div>
      </Center>
    </Detail>
  );
};
// comentarios
const ComentScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cs = ["Sobrevive, los números mandan", "Sin Jensen no es lo mismo", "Esto da para serie"];
  return (
    <Pop at={T.leo - 0.15} until={T.sigueme - 0.25} x={140} y={360} from="up">
      <div style={{ width: 800, height: 760, borderRadius: 40, background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.5)", padding: 34, boxSizing: "border-box" }}>
        <div style={{ width: 90, height: 10, borderRadius: 5, background: "#ccd2dc", margin: "0 auto 26px" }} />
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: INK, marginBottom: 30 }}>Comentarios</div>
        {cs.map((c, i) => {
          const p = sp(T.leo + i * 0.2, 230, 17);
          return (
            <div key={c} style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 34, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 60}px)` }}>
              <div style={{ width: 80, height: 80, borderRadius: 40, background: ["#ffb4a2", "#9ad0ff", "#b8f2c9"][i], flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#6b7385" }}>{["@laura.dev", "@marcos_fin", "@sara.tech"][i]}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: INK }}>{c}</div>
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
const KEY = new Set(["dimitido", "nvidia", "33", "motivo", "ceo", "4", "singapur", "megaspeed", "2.000", "alice", "negocios", "bestia", "clasificado", "rubio", "china", "romantica", "infiel", "excusa", "tumbo", "sec", "california", "citacion", "penal", "48", "115.000", "doble", "segundo", "romance", "kimberly", "powell", "emergencia", "dimite", "congreso", "comentarios"].map(norm));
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
  const hook = t < CUTS[0];
  const chart = t >= T.y_accion - 0.05 && t < T.loco - 0.15;
  const coment = t > T.leo - 0.2;
  const wide = hook || chart || coment;
  const left = wide ? (sideAt(t) === "L" ? 300 : 40) : dx;
  const width = wide ? 740 : DW;
  const top = hook ? 1190 : chart ? 1240 : coment ? 1190 : 1372;
  return (
    <Abs style={{ top, left, width, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "").replace(/^noticiasdepuntoia$/i, "noticiasde.ia");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? "#FFD84D" : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #0a0d14", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Brand: React.FC = () => {
  const { t } = useT();
  if (t > T.sigueme - 0.3) return null;
  return (
    <Abs style={{ right: 40, top: 230, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1 }}>
      noticiasde<span style={{ color: TEAL }}>.ia</span>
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

export const HuangReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.dimitido, T.bestia, T.memorando + 0.3, T.tumbo, T.n48, T.segundo, T.dimite].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#0b1018", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookCard />
        <Board />
        <FechaScene />
        <CargosScene />
        <InmediatoScene />
        <TickerScene />
        <ChaquetaScene />
        <SingapurScene />
        <MegaspeedScene />
        <RelacionScene />
        <NegociosScene />
        <NYTScene />
        <MemoScene />
        <VigilanciaScene />
        <FTScene />
        <CartaScene />
        <NoFueScene />
        <RodeadaScene />
        <SECScene />
        <CitacionScene />
        <PenalScene />
        <ChartScene />
        <ResultadosScene />
        <PreguntaScene />
        <LlamadaScene />
        <OrgScene />
        <ConsejoScene />
        <DimiteScene />
        <CongresoScene />
        <SobreviveScene />
        <ComentScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <Brand />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/huang.wav")} />
    </AbsoluteFill>
  );
};
