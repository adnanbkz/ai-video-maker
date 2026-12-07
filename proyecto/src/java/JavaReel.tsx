// Vídeo: Java ya no te obliga a escribir public static void main (2026-11-17). ~40 s, voz Marcos The Agent.
// Recreación del reel viral de @engineerbeatsai (DeQz4qdJBi6). Mundo visual: "cafetería de código": editores de
// código con la línea famosa que se tacha y se desmonta palabra a palabra, terminal que la ejecuta, capturas reales
// (Stack Overflow, nota de prensa de Oracle de Java 25). Fondos por bloque: espresso, azul tinta, rojo Oracle, violeta, verde.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../java.timing.json";
import envJson from "../java.env.json";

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
const img = (f: string) => staticFile(`java/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
// colores de sintaxis (tema oscuro)
const SX = { kw: "#FF7AB6", ty: "#7FD3FF", fn: "#FFD479", str: "#A8E58A", p: "#E6E9F0", dim: "#8A93A6" };

export const T = {
  linea: A("linea"),
  public0: A("public", 0),
  static0: A("static", 0),
  void0: A("void", 0),
  main0: A("main", 0),
  string: A("string"),
  durante: A("durante"),
  treinta: A("30"),
  hola0: A("hola", 0),
  necesitabas: A("necesitabas"),
  clase0: A("clase", 0),
  cinco: A("5"),
  entendia: A("entendia"),
  y1: A("y", 1),
  java25: A("25"),
  version: A("version"),
  soporte: A("soporte"),
  empresas: A("empresas"),
  entonces: A("entonces"),
  sin0: A("sin", 0),
  clase1: A("clase", 1),
  public1: A("public", 1),
  static1: A("static", 1),
  args1: A("args", 1),
  asi: A("asi"),
  void1: A("void", 1),
  io: A("io"),
  lanzas: A("lanzas"),
  hola1: A("hola", 1),
  funciona: A("funciona"),
  tu: A("tu"),
  siempre: A("siempre"),
  entrevistas: A("entrevistas"),
  seguir: A("seguir"),
  preguntando: A("preguntando"),
  la_q: A("la", 2),
  echar: A("echar"),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.public0 - 0.15, T.y1 - 0.15, T.entonces - 0.15, T.asi - 0.15, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#6b3f22", b: "#36200f", c: "#140b05", glow: "rgba(255,170,90,0.32)", warm: "rgba(229,36,59,0.18)" }, // espresso
  { a: "#203a6b", b: "#101e40", c: "#060c1f", glow: "rgba(120,180,255,0.28)", warm: "rgba(255,170,90,0.18)" }, // tinta
  { a: "#7a1a1f", b: "#3d0b10", c: "#160406", glow: "rgba(255,110,90,0.30)", warm: "rgba(255,200,120,0.18)" }, // oracle
  { a: "#4b2a78", b: "#25143f", c: "#0d0719", glow: "rgba(190,140,255,0.28)", warm: "rgba(20,211,214,0.18)" }, // violeta
  { a: "#145a4c", b: "#0a2e28", c: "#04120f", glow: "rgba(90,240,190,0.28)", warm: "rgba(242,179,61,0.20)" }, // verde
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
const GLYPHS = ["{ }", ";", "( )", "</>", "[ ]", "==", "//", "{", "}", "=>", "++", "&&"];
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d14" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {/* símbolos de código desenfocados que suben como el vapor de un café */}
      {Array.from({ length: 16 }).map((_, i) => {
        const y = ((rnd(i + 40) * 2200 - t * 26 * (1 + (i % 3) * 0.5)) % 2200 + 2200) % 2200 - 150;
        const sz = 70 + rnd(i) * 120;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 60 + Math.sin(t * 0.6 + i) * 40,
              top: y,
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: sz,
              color: i % 4 === 0 ? "rgba(255,190,120,0.55)" : "rgba(255,255,255,0.35)",
              filter: `blur(${5 + (i % 4) * 3}px)`,
              opacity: 0.55,
              transform: `rotate(${Math.sin(t * 0.4 + i) * 10}deg)`,
            }}
          >
            {GLYPHS[i % GLYPHS.length]}
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
  if (t < at - 0.02 || t >= until) return null;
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
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; style?: React.CSSProperties; bodyBg?: string }> = ({ title, w, h, children, accent = TEAL, dark, style, bodyBg }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: dark ? "#141824" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", background: dark ? "#1d2232" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: dark ? "#cfd6e4" : INK, whiteSpace: "nowrap", overflow: "hidden", marginLeft: 8 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.92)", ...style }}>
      {text}
    </div>
  );
};
const Check: React.FC<{ s: number; at: number; style?: React.CSSProperties }> = ({ s, at, style }) => {
  const { t } = useT();
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2.5)));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", width: s, height: s, borderRadius: s, background: GREEN, border: "6px solid #fff", transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.4)", ...style }}>
      <svg width={s * 0.55} height={s * 0.55} viewBox="0 0 20 20">
        <path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
const Shot: React.FC<{ src: string; w: number; h: number; y0?: number; y1?: number; from: number; dur: number; srcW?: number }> = ({ src, w, h, y0 = 0, y1 = 0, from, dur, srcW = 1520 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.cubic));
  const k = w / srcW;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#fff" }}>
      <Img src={img(src)} style={{ position: "absolute", left: 0, top: -(y0 + (y1 - y0) * p) * k, width: w }} />
    </div>
  );
};

// ---------- editor de código con tokens que se tachan y desaparecen ----------
type Tok = { s: string; c: string; kill?: number };
const CH = 0.6; // ancho de carácter de JetBrains Mono respecto al tamaño
const TokView: React.FC<{ tk: Tok; fs: number; hl?: number }> = ({ tk, fs, hl }) => {
  const { t } = useT();
  const k = tk.kill ?? 999;
  const strike = ease(t, k - 0.05, 0.22);
  const gone = ease(t, k + 0.3, 0.3, Easing.inOut(Easing.cubic));
  const anim = gone > 0;
  return (
    <span style={{ display: "inline-block", position: "relative", maxWidth: anim ? tk.s.length * fs * CH * 1.05 * (1 - gone) : undefined, overflow: anim ? "hidden" : "visible", whiteSpace: "pre", verticalAlign: "top", color: tk.c, opacity: 1 - gone }}>
      {tk.s}
      {strike > 0 ? <span style={{ position: "absolute", left: 0, top: fs * 0.62, height: fs * 0.14, width: `${strike * 100}%`, background: RED, borderRadius: 4, boxShadow: `0 0 12px ${RED}` }} /> : null}
      {hl !== undefined && t > hl ? <span style={{ position: "absolute", inset: 0, background: "rgba(229,36,59,0.25)" }} /> : null}
    </span>
  );
};
const Line: React.FC<{ toks: Tok[]; fs: number; kill?: number }> = ({ toks, fs, kill }) => {
  const { t } = useT();
  // línea entera que se va (la clase): se encoge en alto
  const gone = kill !== undefined ? ease(t, kill + 0.3, 0.35, Easing.inOut(Easing.cubic)) : 0;
  return (
    <div style={{ height: fs * 1.55 * (1 - gone), overflow: "hidden", whiteSpace: "pre", display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: fs }}>
      {toks.map((tk, i) => (
        <TokView key={i} tk={kill !== undefined ? { ...tk, kill: tk.kill ?? kill } : tk} fs={fs} />
      ))}
    </div>
  );
};
const classic = (kClase?: number, kPub?: number, kStat?: number, kArgs?: number): { toks: Tok[]; kill?: number }[] => [
  { toks: [{ s: "public ", c: SX.kw }, { s: "class ", c: SX.kw }, { s: "Hola {", c: SX.p }], kill: kClase },
  {
    toks: [
      { s: "  ", c: SX.p, kill: kClase },
      { s: "public ", c: SX.kw, kill: kPub },
      { s: "static ", c: SX.kw, kill: kStat },
      { s: "void ", c: SX.kw },
      { s: "main", c: SX.fn },
      { s: "(", c: SX.p },
      { s: "String[] args", c: SX.ty, kill: kArgs },
      { s: ") {", c: SX.p },
    ],
  },
  { toks: [{ s: "  ", c: SX.p, kill: kClase }, { s: "  System.out.println(", c: SX.p }, { s: '"Hola"', c: SX.str }, { s: ");", c: SX.p }] },
  { toks: [{ s: "  ", c: SX.p, kill: kClase }, { s: "}", c: SX.p }] },
  { toks: [{ s: "}", c: SX.p }], kill: kClase },
];

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.tu - 0.15, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.public0, g: "explain" },
  { at: T.durante, g: "explain" },
  { at: T.cinco, g: "shrug" },
  { at: T.y1, g: "point" },
  { at: T.soporte, g: "explain" },
  { at: T.entonces, g: "shrug" },
  { at: T.sin0, g: "point" },
  { at: T.asi, g: "explain" },
  { at: T.funciona, g: "cheer" },
  { at: T.tu, g: "explain" },
  { at: T.entrevistas, g: "point" },
  { at: T.la_q, g: "shrug" },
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
  const hops = [T.java25, T.funciona];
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

// ---------- escenario: zona libre al lado contrario de la mascota ----------
const SW = 730; // ancho del escenario
const useStageX = () => {
  const { t } = useT();
  // se desliza con la mascota (sin saltos)
  let x = 300;
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const target = s.side === "L" ? 300 : 50;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ===== GANCHO: el Hola mundo de toda la vida, con la línea famosa marcada =====
const HookEditor: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const zoom = 1 + ease(t, 0, 2.2, Easing.inOut(Easing.quad)) * 0.06;
  const lineGlow = ease(t, T.linea - 0.2, 0.25);
  // en el gancho el editor va centrado y la mascota entra por la izquierda: lo dejamos a la derecha desde el inicio
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx - 10} y={470}>
      <div style={{ transform: `scale(${zoom})`, transformOrigin: "50% 40%", position: "relative" }}>
        <Card title="Hola.java" w={SW + 20} h={380} dark accent={GOLD}>
          <div style={{ padding: "34px 24px", position: "relative" }}>
            <div style={{ position: "absolute", left: 10, right: 10, top: 34 + 27 * 1.55, height: 27 * 1.55, borderRadius: 10, background: `rgba(229,36,59,${0.28 * lineGlow})`, boxShadow: lineGlow ? `0 0 ${40 * lineGlow}px rgba(229,36,59,0.7)` : undefined, border: lineGlow ? `3px solid rgba(229,36,59,${lineGlow})` : undefined }} />
            {classic().map((l, i) => (
              <Line key={i} toks={l.toks} fs={27} />
            ))}
          </div>
        </Card>
        {/* tachón rojo sobre la línea */}
        <div style={{ position: "absolute", left: 100, top: 66 + 34 + 27 * 1.55 + 20, height: 10, width: 640 * ease(t, T.linea, 0.3), background: RED, borderRadius: 6, boxShadow: `0 0 18px ${RED}`, transform: "rotate(-2deg)" }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 2a: las cinco palabras salen disparadas de la línea =====
const WORDS5 = [
  { s: "public", c: SX.kw, at: () => T.public0 },
  { s: "static", c: SX.kw, at: () => T.static0 },
  { s: "void", c: SX.kw, at: () => T.void0 },
  { s: "main", c: SX.fn, at: () => T.main0 },
  { s: "String[] args", c: SX.ty, at: () => T.string },
];
const WordsScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  return (
    <Pop at={CUTS[0]} until={T.durante - 0.15} x={sx} y={380} from="up">
      <div style={{ width: SW, height: 760, position: "relative" }}>
        {WORDS5.map((w, i) => {
          const p = sp(w.at() - 0.05, 260, 14);
          const y = 30 + i * 140;
          const x = [40, 210, 90, 260, 60][i];
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translateY(${(1 - p) * 90}px) scale(${0.5 + 0.5 * p}) rotate(${(i % 2 ? 3 : -3) + Math.sin(t * 2 + i) * 1.5}deg)`, opacity: clamp01(p * 2), padding: "14px 34px", borderRadius: 22, background: "#141824", border: "4px solid rgba(255,255,255,0.12)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: w.c, whiteSpace: "nowrap" }}>
              {w.s}
            </div>
          );
        })}
      </div>
    </Pop>
  );
};

// ===== BLOQUE 2b: casi 30 años (1995 → 2025) y un simple "Hola" =====
const YearsScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const p = ease(t, T.treinta - 0.3, 1.2, Easing.inOut(Easing.cubic));
  const year = Math.round(1995 + 30 * p);
  const term = sp(T.hola0 - 0.1, 220, 15);
  return (
    <Pop at={T.durante - 0.15} until={T.necesitabas - 0.15} x={sx} y={380} from="right">
      <div style={{ width: SW, height: 760, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 430, borderRadius: 36, background: "rgba(255,248,236,0.96)", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <Img src={img("java.svg")} style={{ width: 170, height: 170, transform: `rotate(${Math.sin(t * 2) * 4}deg)` }} />
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 110, color: INK, letterSpacing: -2, marginTop: 6 }}>{year}</div>
          {/* barra de tiempo */}
          <div style={{ width: 560, height: 16, borderRadius: 8, background: "#e4dccd", marginTop: 14, overflow: "hidden" }}>
            <div style={{ width: `${p * 100}%`, height: "100%", background: `linear-gradient(90deg, #E76F00, ${RED})` }} />
          </div>
        </div>
        {/* terminal con el Hola */}
        <div style={{ position: "absolute", left: 120, top: 480, width: 490, transform: `translateY(${(1 - term) * 80}px) scale(${0.7 + 0.3 * term})`, opacity: clamp01(term * 2) }}>
          <Card title="Terminal" w={490} h={200} dark accent={GREEN}>
            <div style={{ padding: "26px 30px", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#E6E9F0" }}>
              <span style={{ color: GREEN }}>$</span> Hola
            </div>
          </Card>
        </div>
      </div>
    </Pop>
  );
};

// ===== BLOQUE 2c: Stack Overflow real: 528.000 visitas preguntando por qué =====
const SOScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const hl = ease(t, T.cinco - 0.1, 0.3);
  return (
    <Pop at={T.necesitabas - 0.15} until={CUTS[1]} x={sx} y={330} from="zoom">
      <div style={{ position: "relative" }}>
        <Card title="stackoverflow.com" w={SW} h={780} accent="#F48024">
          <Shot src="so_top.png" w={SW} h={714} y0={0} y1={260} from={T.necesitabas} dur={3.6} />
          {/* resalta "Viewed 528k times" */}
          <div style={{ position: "absolute", left: SW * 0.55, top: (265 - 260 * ease(t, T.necesitabas, 3.6, Easing.inOut(Easing.cubic))) * (SW / 1520) * 2 - 4, width: SW * 0.42, height: 46, border: `5px solid ${RED}`, borderRadius: 14, opacity: hl }} />
        </Card>
        <Stamp at={T.entendia - 0.1} text="528.000 dudas" size={52} rot={-8} style={{ left: 150, top: 640 }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 3: es oficial, Java 25 (nota de prensa real de Oracle) =====
const OracleScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={CUTS[1]} until={CUTS[2]} x={sx} y={330} from="left">
      <div style={{ position: "relative" }}>
        <Card title="oracle.com/news" w={SW} h={790} accent={RED}>
          {/* titular + banner de Java 25, luego baja al JEP 512 */}
          <Shot src="oracle.png" w={SW} h={724} y0={130} y1={3880} from={T.version - 0.1} dur={1.4} />
        </Card>
        <Stamp at={T.java25} text="JAVA 25" color={RED} size={64} rot={-9} style={{ left: 330, top: 300 }} />
        {t > T.soporte - 0.1 ? <Stamp at={T.soporte - 0.1} text="LTS · 8 AÑOS" color={GREEN} size={50} rot={6} style={{ left: 40, top: 680 }} /> : null}
      </div>
    </Pop>
  );
};

// ===== BLOQUE 4: ¿cómo arranca ahora? se desmonta el código palabra a palabra =====
const StripScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const q = ease(t, T.entonces, 0.3);
  return (
    <Pop at={CUTS[2]} until={CUTS[3]} x={sx - 10} y={420} from="up">
      <div style={{ position: "relative" }}>
        <Card title="Hola.java" w={SW + 20} h={380} dark accent="#B48CFF">
          <div style={{ padding: "40px 24px" }}>
            {classic(T.clase1, T.public1, T.static1, T.args1).map((l, i) => (
              <Line key={i} toks={l.toks} fs={27} kill={l.kill} />
            ))}
          </div>
        </Card>
        {/* signo de interrogación flotando mientras se pregunta */}
        <div style={{ position: "absolute", right: -10, top: -90, fontFamily: SANS, fontWeight: 900, fontSize: 150, color: GOLD, opacity: q * (1 - ease(t, T.sin0, 0.3)), transform: `rotate(${12 + Math.sin(t * 4) * 6}deg)`, textShadow: "0 8px 0 rgba(0,0,0,0.4)" }}>?</div>
      </div>
    </Pop>
  );
};

// ===== BLOQUE 5a: así se escribe ahora (se teclea) =====
const NEWCODE: Tok[] = [
  { s: "void ", c: SX.kw },
  { s: "main", c: SX.fn },
  { s: "() {\n    ", c: SX.p },
  { s: "IO", c: SX.ty },
  { s: ".println(", c: SX.fn },
  { s: '"Hola"', c: SX.str },
  { s: ");\n}", c: SX.p },
];
const NewScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const n = Math.max(0, Math.floor((t - (T.void1 - 0.2)) * 26));
  let left = n;
  const hlIO = ease(t, T.io - 0.1, 0.25);
  return (
    <Pop at={CUTS[3]} until={T.lanzas - 0.25} x={sx - 10} y={460} from="zoom">
      <div style={{ position: "relative" }}>
        <Card title="Hola.java · Java 25" w={SW + 20} h={420} dark accent={GREEN}>
          <div style={{ padding: "50px 40px", fontFamily: MONO, fontWeight: 800, fontSize: 52, whiteSpace: "pre", lineHeight: 1.55 }}>
            {NEWCODE.map((tk, i) => {
              const s = tk.s.slice(0, Math.max(0, left));
              left -= tk.s.length;
              const io = tk.s === "IO" || tk.s === ".println(";
              return (
                <span key={i} style={{ color: tk.c, background: io && hlIO ? `rgba(20,211,214,${0.25 * hlIO})` : undefined, borderRadius: 8 }}>
                  {s}
                </span>
              );
            })}
            {Math.floor(t * 2) % 2 === 0 ? <span style={{ color: TEAL }}>▍</span> : null}
          </div>
        </Card>
        <div style={{ position: "absolute", left: 30, top: -70, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", background: GREEN, borderRadius: 16, padding: "6px 22px", transform: `scale(${ease(t, T.void1, 0.25, Easing.out(Easing.back(2)))})`, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>3 líneas</div>
      </div>
    </Pop>
  );
};

// ===== BLOQUE 5b: se lanza y funciona =====
const RunScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const cmd = "java Hola.java";
  const n = Math.max(0, Math.floor((t - T.lanzas) * 14));
  const out = t > T.funciona - 0.1;
  return (
    <Pop at={T.lanzas - 0.25} until={T.tu - 0.15} x={sx} y={520} from="up">
      <div style={{ position: "relative" }}>
        <Card title="Terminal" w={SW} h={360} dark accent={GREEN} bodyBg="#0d1117">
          <div style={{ padding: "40px 36px", fontFamily: MONO, fontWeight: 800, fontSize: 50, color: "#E6E9F0", lineHeight: 1.6 }}>
            <div>
              <span style={{ color: GREEN }}>$ </span>
              {cmd.slice(0, n)}
              {!out && Math.floor(t * 2) % 2 === 0 ? <span style={{ color: TEAL }}>▍</span> : null}
            </div>
            {out ? <div style={{ color: SX.str }}>Hola</div> : null}
          </div>
        </Card>
        <Check s={120} at={T.funciona} style={{ right: -20, top: -40 }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 5c: tu código de siempre sigue valiendo =====
const OldOkScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.tu - 0.15} until={T.entrevistas - 0.2} x={sx} y={470} from="left">
      <div style={{ position: "relative" }}>
        <Card title="Proyecto.java" w={SW} h={370} dark accent={GOLD}>
          <div style={{ padding: "34px 20px", transform: "scale(0.94)", transformOrigin: "0 0" }}>
            {classic().map((l, i) => (
              <Line key={i} toks={l.toks} fs={27} />
            ))}
          </div>
        </Card>
        <Check s={130} at={T.siempre} style={{ right: -24, top: -44 }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 5d: en las entrevistas te la van a seguir preguntando =====
const InterviewScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const b = sp(T.seguir - 0.05, 220, 15);
  return (
    <Pop at={T.entrevistas - 0.2} until={T.la_q - 0.15} x={sx} y={420} from="up">
      <div style={{ width: SW, height: 640, position: "relative" }}>
        {/* invitación de calendario */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, borderRadius: 30, background: "rgba(255,255,255,0.97)", padding: "26px 30px", display: "flex", gap: 24, alignItems: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.45)" }}>
          <div style={{ width: 96, height: 96, borderRadius: 22, background: "#fff", border: "3px solid #e5e7ee", display: "flex", flexDirection: "column", alignItems: "center", overflow: "hidden", flexShrink: 0 }}>
            <div style={{ width: "100%", background: RED, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 20, textAlign: "center", padding: "3px 0" }}>LUN</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK }}>24</div>
          </div>
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>Entrevista técnica</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: "#6b7280", marginTop: 4 }}>10:00 · Backend Java</div>
          </div>
        </div>
        {/* pregunta del entrevistador */}
        <div style={{ position: "absolute", left: 30, top: 230, maxWidth: 640, transform: `scale(${b})`, transformOrigin: "0 0", opacity: clamp01(b * 2) }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.75)", marginBottom: 10 }}>Entrevistador</div>
          <div style={{ background: "#2a3142", borderRadius: "30px 30px 30px 8px", padding: "26px 32px", fontFamily: SANS, fontWeight: 700, fontSize: 38, color: "#fff", lineHeight: 1.3, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
            ¿Qué hace <span style={{ fontFamily: MONO, color: SX.kw }}>static</span> en el main?
          </div>
        </div>
      </div>
    </Pop>
  );
};

// ===== CIERRE: comentarios =====
const ComentScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const cs = [
    { u: "laura.dev", txt: "Ni un poco, por fin", at: T.echar },
    { u: "pablo_dam", txt: "La escribía con los ojos cerrados", at: T.echar + 0.45 },
    { u: "marta.java", txt: "Mi profe de primero llorando", at: T.sigueme - 0.3 },
  ];
  return (
    <Pop at={T.la_q - 0.15} until={END - 0.1} x={sx} y={430} from="up">
      <div style={{ width: SW, height: 600, borderRadius: 40, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", overflow: "hidden" }}>
        <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "2px solid #eee", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>Comentarios</div>
        {cs.map((c, i) => {
          const p = sp(c.at, 220, 15);
          return (
            <div key={i} style={{ display: "flex", gap: 20, padding: "26px 30px", alignItems: "center", opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 40}px)` }}>
              <div style={{ width: 72, height: 72, borderRadius: 36, background: ["#F2B33D", "#1F6FEB", "#17B26A"][i], flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 32, color: "#fff" }}>{c.u[0].toUpperCase()}</div>
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: INK }}>{c.u}</div>
                <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, color: "#333", marginTop: 4 }}>{c.txt}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["linea", "public", "static", "void", "main", "string", "args", "30", "hola", "5", "25", "empresas", "programa", "io", "println", "funciona", "entrevistas", "menos"].map(norm));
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
  const sx = useStageX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  const pop = i >= 0 ? 0.92 + 0.08 * ease(t, chunks[i][0].start - 0.08, 0.12) : 1;
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 1250, left: sx, width: SW, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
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

export const JavaReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.linea, T.java25, T.args1].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookEditor />
        <WordsScene />
        <YearsScene />
        <SOScene />
        <OracleScene />
        <StripScene />
        <NewScene />
        <RunScene />
        <OldOkScene />
        <InterviewScene />
        <ComentScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/java.wav")} />
    </AbsoluteFill>
  );
};
