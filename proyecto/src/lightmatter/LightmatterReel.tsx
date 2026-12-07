// Vídeo: Lightmatter, "el mayor atasco de la IA no son los chips, son los cables" (2026-11-06). ~64 s.
// Recreado de la referencia DfW2nroIYWB. Formato "mascota en los laterales" (plantilla src/flipper/ e src/impeccable/).
// Fotos reales en public/refs/lightmatter/ (Flickr/Wikimedia vía Openverse); el chip Passage y el logo se dibujan.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../lightmatter.timing.json";
import envJson from "../lightmatter.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.9;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const INK = "#18222F";
const GOLD = "#FFB900";
const RED = "#FF5A5F";
const ORANGE = "#FF8A3D";
const YEL = "#FFE04A";
const GREEN = "#5EE07A";
const COPPER = "#d9814a";
const VIOLET = "#b38bff";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/lightmatter/${f}`);

export const T = {
  atasco: A("atasco"),
  chips0: A("chips", 0),
  cables0: A("cables", 0),
  como: A("como"),
  entrenar: A("entrenar"),
  miles: A("miles"),
  pasarse: A("pasarse"),
  electrones: A("electrones"),
  cobre0: A("cobre", 0),
  resiste: A("resiste"),
  calienta: A("calienta"),
  energia: A("energia"),
  pero: A("pero"),
  rapidos: A("rapidos", 0),
  esperando: A("esperando"),
  super: A("supercomputadores"),
  millones0: A("millones", 0),
  atasco2: A("atasco", 1),
  arregla: A("y", 3),
  internet: A("internet"),
  continentes: A("continentes"),
  gordo: A("gordo"),
  fibra0: A("fibra", 0),
  luz0: A("luz", 0),
  entonces: A("entonces"),
  porque: A("por", 1),
  cobreQ: A("cobre", 3),
  eso: A("eso", 1),
  light: A("lightmatter"),
  tesis: A("tesis"),
  mit: A("mit"),
  idea: A("idea"),
  suelo: A("suelo"),
  tubitos: A("tubitos"),
  sola: A("sola"),
  n16: A("16"),
  color: A("color"),
  vale: A("vale"),
  dinero: A("4.400"),
  google: A("google"),
  puede: A("puede"),
  sino: A("sino"),
  velocidad: A("velocidad"),
  veremos: A("veremos"),
  ordenador: A("ordenador"),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cada uno con barrido lateral + whoosh)
const CUTS = [T.como - 0.1, T.pero - 0.1, T.arregla - 0.1, T.eso - 0.1, T.sigueme - 0.15];

// ---------- fondo: atardecer morado → ámbar, bokeh que se mueve, grano ----------
const BOKEH = Array.from({ length: 26 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 56, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  // el fondo se desplaza en la dirección del último barrido: sensación de cámara viajando
  const k = CUTS.filter((c) => t > c).length;
  const pan = CUTS.reduce((a, c, i) => a + ease(t, c, 0.5) * (i % 2 ? -1 : 1) * 120, 0) + t * 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1b1240 0%, #2f1d5e 30%, #4a2a6e 55%, #8a3f62 78%, #e08a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 220, top: 160 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${k % 2 ? "#ffb90026" : K.teal + "26"} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 360 - 600 + Math.cos(t * 0.3) * 100, top: 1450 - 600, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.42) 0%, rgba(255,130,90,0.12) 40%, transparent 66%)" }} />
      <svg width={1400} height={1920} style={{ position: "absolute", left: -160 + ((pan * 0.35) % 92), filter: "blur(5px)", opacity: 0.55 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const w = 70 + rnd(i + 5) * 70;
          const h = 220 + rnd(i + 9) * 380;
          const x = i * 92 - 20;
          return (
            <g key={i}>
              <rect x={x} y={1560 - h} width={w} height={h + 400} fill="#2a1840" />
              {Array.from({ length: 10 }).map((_, j) =>
                rnd(i * 13 + j) > 0.55 ? <rect key={j} x={x + 12 + (j % 3) * 20} y={1560 - h + 24 + Math.floor(j / 3) * 46} width={10} height={16} fill="#ffc47a" opacity={0.8} /> : null,
              )}
            </g>
          );
        })}
      </svg>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((((b.x - b.r + pan * (0.5 + (i % 3) * 0.3)) % 1180) + 1180) % 1180) - 50,
            top: b.y - b.r - ((t * 14 + b.ph * 40) % 220),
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

// ---------- MASCOTA EN LOS LATERALES ----------
// Cambia de lado en cada bloque: sale deslizándose por su borde y entra por el contrario, inclinada hacia el centro.
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: CUTS[0], side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.cables0, g: "shrug" },
  { at: T.como, g: "explain" },
  { at: T.electrones, g: "point" },
  { at: T.calienta, g: "shrug" },
  { at: T.pero, g: "point" },
  { at: T.esperando, g: "shrug" },
  { at: T.atasco2, g: "explain" },
  { at: T.arregla, g: "shrug" },
  { at: T.internet, g: "explain" },
  { at: T.luz0, g: "cheer" },
  { at: T.porque, g: "shrug" },
  { at: T.eso, g: "point" },
  { at: T.suelo, g: "explain" },
  { at: T.n16, g: "point" },
  { at: T.dinero, g: "cheer" },
  { at: T.puede, g: "explain" },
  { at: T.velocidad, g: "cheer" },
  { at: T.veremos, g: "shrug" },
  { at: T.comentarios, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.56;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  // entrada con muelle desde fuera del encuadre, salida rápida 0,22 s antes del corte
  const pin = sp(cur.at + (idx === 0 ? 0.05 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 175 : 175;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1630 + Math.sin(t * 3.1) * 8;
  // salto en los golpes
  const hops = [T.cables0, T.atasco2, T.luz0, T.dinero];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 50 : a), 0);
  const lean = (R ? -1 : 1) * (7 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 170, top: base - 40, width: 340, height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)", opacity: vis }} />
      <canvas
        ref={cv}
        width={W}
        height={H}
        style={{
          position: "absolute",
          left: cx - W / 2,
          top: base - H + 10 - hop,
          // en el lado derecho se refleja (mira y señala hacia el centro); nunca se deforma
          transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`,
          transformOrigin: "50% 100%",
        }}
      />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(["cables", "chips", "miles", "electrones", "cobre", "calienta", "energia", "esperando", "atasco", "internet", "fibra", "luz", "lightmatter", "mit", "suelo", "16", "color", "4.400", "google", "velocidad", "comentarios", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Lightmatter|MIT|Google)/.test(w.w);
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.16);
  return (
    <Abs style={{ top: 262, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "").replace(/^noticiasde\.ia$/i, "noticiasde.ia");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 800 : 600,
              fontSize: 60,
              letterSpacing: -1,
              color: said ? CREAM : "rgba(255,248,236,0.4)",
              padding: key ? "0 12px" : 0,
              borderRadius: 10,
              background: key && said ? "rgba(20,211,214,0.2)" : "transparent",
              boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
              textShadow: said ? "0 0 30px rgba(255,180,120,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- bloques con barrido lateral (whip pan) ----------
const Seg: React.FC<{ from: number; to: number; dir?: 1 | -1; children: React.ReactNode }> = ({ from, to, dir = 1, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = ease(t, from - 0.05, 0.32, Easing.out(Easing.exp));
  const pout = ease(t, to, 0.28, Easing.in(Easing.cubic));
  const x = (1 - pin) * 900 * dir - pout * 900 * dir;
  const blur = (1 - pin) * 26 + pout * 26;
  return (
    <AbsoluteFill style={{ opacity: Math.min(clamp01(pin * 2), 1 - pout * 0.6), transform: `translateX(${x}px) skewX(${-dir * (1 - pin + pout) * 8}deg)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// navegador con imagen real, inclinable en 3D
const Browser: React.FC<{ w: number; h: number; src?: string; children?: React.ReactNode; fit?: "cover" | "contain"; pos?: string }> = ({ w, h, src, children, fit = "cover", pos = "top" }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: "#141a2c", border: `6px solid ${INK}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 3px #4b5378", overflow: "hidden", position: "relative" }}>
    <div style={{ height: 44, background: "#232a40", display: "flex", alignItems: "center", gap: 10, paddingLeft: 18 }}>
      {[RED, YEL, GREEN].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
      ))}
      <div style={{ marginLeft: 16, height: 22, width: w * 0.45, borderRadius: 11, background: "rgba(255,255,255,0.12)" }} />
    </div>
    <div style={{ position: "relative", width: "100%", height: h - 44 }}>
      {src ? <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, display: "block" }} /> : null}
      {children}
    </div>
  </div>
);

const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number; rot?: number }> = ({ at, x, y, children, color = RED, size = 90, rot = -8 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 450, width: 900, top: y - 70, display: "flex", justifyContent: "center", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `9px solid ${color}`, borderRadius: 20, padding: "4px 34px", letterSpacing: 2, background: "rgba(20,8,30,0.7)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};

// ---------- piezas ----------
const Photo: React.FC<{ src: string; w: number; h: number; border?: string }> = ({ src, w, h, border = CREAM }) => (
  <div style={{ width: w, height: h, borderRadius: 34, overflow: "hidden", border: `8px solid ${border}`, boxShadow: `0 0 0 6px ${INK}, 0 40px 90px rgba(0,0,0,0.55)` }}>
    <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);
// render recortado (PNG transparente) con sombra y brillo naranja Flipper
const Device: React.FC<{ src: string; w: number; glow?: number }> = ({ src, w, glow = 0.6 }) => (
  <Img src={src} style={{ width: w, display: "block", filter: `drop-shadow(0 40px 40px rgba(0,0,0,0.55)) drop-shadow(0 0 ${50 * glow}px rgba(255,138,61,${glow}))` }} />
);
const Badge: React.FC<{ size: number; color: string; children: React.ReactNode }> = ({ size, color, children }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 34px rgba(0,0,0,0.45)" }}>{children}</div>
);
const Cross: React.FC<{ at: number; size: number }> = ({ at, size }) => {
  const { t } = useT();
  const p = ease(t, at, 0.22);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[0, 1].map((k) => {
        const d = k === 0 ? `M${size * 0.12} ${size * 0.12} L${size * 0.88} ${size * 0.88}` : `M${size * 0.88} ${size * 0.12} L${size * 0.12} ${size * 0.88}`;
        const pp = clamp01(p * 2 - k);
        return <path key={k} d={d} stroke={RED} strokeWidth={size * 0.13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pp} style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />;
      })}
    </svg>
  );
};
const Ico: React.FC<{ k: string; size?: number; c?: string }> = ({ k, size = 80, c = INK }) => {
  const sw = 2.2;
  const P: Record<string, React.ReactNode> = {
    nfc: (
      <>
        <path d="M8 7a7 7 0 0 1 0 10M11 4.5a11 11 0 0 1 0 15M5 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" />
        <rect x={14} y={6} width={7} height={12} rx={1.5} fill="none" stroke={c} strokeWidth={sw} />
      </>
    ),
    ir: (
      <>
        <rect x={2} y={8} width={8} height={8} rx={2} fill={c} />
        <path d="M13 12h2M17 12h2M21 12h1M13 8l2-1M17 6l2-1M13 16l2 1M17 18l2 1" stroke={c} strokeWidth={sw} strokeLinecap="round" />
      </>
    ),
    radio: (
      <>
        <path d="M12 12v10M8 22h8" stroke={c} strokeWidth={sw} strokeLinecap="round" />
        <circle cx={12} cy={10} r={2} fill={c} />
        <path d="M7.5 5.5a6.5 6.5 0 0 0 0 9M16.5 5.5a6.5 6.5 0 0 1 0 9M4.5 2.5a10.5 10.5 0 0 0 0 15M19.5 2.5a10.5 10.5 0 0 1 0 15" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" />
      </>
    ),
    heart: <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill={c} />,
    bubble: <path d="M4 5h16v11H9l-5 4z" fill={c} />,
    eth: (
      <>
        <rect x={3} y={5} width={18} height={14} rx={2} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M7 15V9h10v6M9 9v2M11 9v2M13 9v2M15 9v2" stroke={c} strokeWidth={1.6} fill="none" />
      </>
    ),
    wifi: (
      <>
        <path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" />
        <circle cx={12} cy={19.5} r={1.6} fill={c} />
      </>
    ),
    tower: (
      <>
        <path d="M12 9l-5 13M12 9l5 13M8.5 18h7" stroke={c} strokeWidth={sw} strokeLinecap="round" fill="none" />
        <circle cx={12} cy={7} r={2} fill={c} />
        <path d="M7 3.5a6 6 0 0 0 0 7M17 3.5a6 6 0 0 1 0 7" stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" />
      </>
    ),
    chip: (
      <>
        <rect x={6} y={6} width={12} height={12} rx={2} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M9 2v3M12 2v3M15 2v3M9 19v3M12 19v3M15 19v3M2 9h3M2 12h3M2 15h3M19 9h3M19 12h3M19 15h3" stroke={c} strokeWidth={1.8} strokeLinecap="round" />
      </>
    ),
    cloudx: (
      <>
        <path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9z" fill="none" stroke={c} strokeWidth={sw} />
        <path d="M3 3l18 18" stroke={RED} strokeWidth={2.6} strokeLinecap="round" />
      </>
    ),
    remote: (
      <>
        <rect x={8} y={2} width={8} height={20} rx={3} fill="none" stroke={c} strokeWidth={sw} />
        <circle cx={12} cy={7} r={1.8} fill={c} />
        <path d="M10.5 12h3M10.5 15h3M10.5 18h3" stroke={c} strokeWidth={1.8} strokeLinecap="round" />
      </>
    ),
    card: (
      <>
        <rect x={2} y={5} width={20} height={14} rx={2.5} fill="none" stroke={c} strokeWidth={sw} />
        <rect x={5} y={9} width={5} height={4} rx={1} fill={c} />
        <path d="M5 16h8" stroke={c} strokeWidth={1.8} strokeLinecap="round" />
      </>
    ),
    router: (
      <>
        <rect x={3} y={13} width={18} height={7} rx={2} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M7 13V8M17 13V8" stroke={c} strokeWidth={sw} strokeLinecap="round" />
        <circle cx={7} cy={16.5} r={1} fill={c} />
        <circle cx={10.5} cy={16.5} r={1} fill={c} />
      </>
    ),
    shield: (
      <>
        <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" />
        <rect x={9} y={10} width={6} height={5} rx={1} fill={c} />
        <path d="M10 10V8.5a2 2 0 0 1 4 0V10" stroke={c} strokeWidth={1.6} fill="none" />
      </>
    ),
    laptop: (
      <>
        <rect x={4} y={4} width={16} height={11} rx={1.5} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M2 19h20" stroke={c} strokeWidth={sw} strokeLinecap="round" />
        <path d="M7 8l3 2-3 2M12 12h4" stroke={c} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      </>
    ),
    cal: (
      <>
        <rect x={3} y={5} width={18} height={16} rx={2} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M3 10h18M8 3v4M16 3v4" stroke={c} strokeWidth={sw} strokeLinecap="round" />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {P[k]}
    </svg>
  );
};
const Pop: React.FC<{ at: number; x: number; y: number; from?: number; rot?: number; until?: number; children: React.ReactNode }> = ({ at, x, y, from = 1, rot = 0, until = 999, children }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 220, 13);
  const out = ease(t, until, 0.25, Easing.in(Easing.cubic));
  return (
    <Abs style={{ left: x, top: y + Math.sin(t * 2.3 + x) * 10, transform: `translate(-50%, -50%) translateX(${(1 - p) * 600 * from}px) rotate(${rot * p + (1 - p) * 30 * from}deg) scale(${(0.3 + 0.7 * p) * (1 - out)})`, opacity: clamp01(p * 3) * (1 - out) }}>
      {children}
    </Abs>
  );
};
const Label: React.FC<{ children: React.ReactNode; bg?: string; fg?: string; size?: number; rot?: number }> = ({ children, bg = CREAM, fg = INK, size = 54, rot = 0 }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color: fg, background: bg, border: `6px solid ${INK}`, borderRadius: 20, padding: "2px 22px", whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(0,0,0,0.35)", transform: `rotate(${rot}deg)` }}>{children}</div>
);


// ======================= PIEZAS PROPIAS DEL REEL =======================
// chip dibujado (vista cenital) con patitas doradas
const Chip: React.FC<{ size: number; label?: string; glow?: string; hot?: number; fast?: number }> = ({ size, label = "GPU", glow = K.teal, hot = 0, fast = 0 }) => {
  const { t } = useT();
  const pins = 7;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size + 70} height={size + 70} style={{ position: "absolute", left: -35, top: -35 }}>
        {Array.from({ length: pins }).map((_, i) => {
          const o = 35 + ((i + 0.5) * size) / pins;
          return (
            <g key={i} stroke={GOLD} strokeWidth={size * 0.035} strokeLinecap="round">
              <line x1={o} y1={6} x2={o} y2={35} />
              <line x1={o} y1={size + 35} x2={o} y2={size + 64} />
              <line x1={6} y1={o} x2={35} y2={o} />
              <line x1={size + 35} y1={o} x2={size + 64} y2={o} />
            </g>
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: size * 0.09,
          background: `linear-gradient(150deg, #39425c, #141a2a)`,
          border: `${Math.max(5, size * 0.03)}px solid ${INK}`,
          boxShadow: `0 ${size * 0.12}px ${size * 0.3}px rgba(0,0,0,0.55), 0 0 ${40 + hot * 80}px ${hot > 0.05 ? RED : glow}${hot > 0.05 ? "" : "66"}`,
        }}
      >
        <div style={{ position: "absolute", inset: size * 0.16, borderRadius: size * 0.05, background: `linear-gradient(135deg, #5a6584, #262e45)`, border: `3px solid #77819f`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size * 0.2, color: CREAM, letterSpacing: 2, opacity: 0.92 }}>{label}</div>
        </div>
        {/* destellos que recorren el chip cuando va rápido */}
        {fast > 0 ? <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.09, background: `linear-gradient(110deg, transparent ${((t * 160) % 200) - 60}%, ${glow}66 ${((t * 160) % 200) - 40}%, transparent ${((t * 160) % 200) - 20}%)`, opacity: fast }} /> : null}
      </div>
    </div>
  );
};

// cable de cobre: trazo grueso con degradado y electrones que avanzan (lentos y a tirones si hay resistencia)
const CopperWire: React.FC<{ d: string; w?: number; prog?: number; electrons?: number; speed?: number; jitter?: number; hot?: number; len?: number }> = ({ d, w = 46, prog = 1, electrons = 0, speed = 0.15, jitter = 0, hot = 0, len = 1000 }) => {
  const { t } = useT();
  const id = `cw${Math.round(w)}${d.length}`;
  const el = React.useMemo(() => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", "path");
    e.setAttribute("d", d);
    return e;
  }, [d]);
  const pts = Array.from({ length: electrons }).map((_, i) => {
    const q = (((t * speed + i / Math.max(1, electrons)) % 1) + 1) % 1;
    return q;
  });
  const L = el.getTotalLength() || len;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd0a0" />
          <stop offset="0.35" stopColor={COPPER} />
          <stop offset="1" stopColor="#7a3a18" />
        </linearGradient>
      </defs>
      <path d={d} stroke={INK} strokeWidth={w + 14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
      <path d={d} stroke={`url(#${id})`} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} style={{ filter: hot > 0.05 ? `drop-shadow(0 0 ${30 * hot}px ${RED})` : "drop-shadow(0 0 14px rgba(255,150,80,0.45))" }} />
      {hot > 0.05 ? <path d={d} stroke={RED} strokeWidth={w * 0.5} fill="none" strokeLinecap="round" opacity={hot * (0.5 + 0.3 * Math.sin(t * 12))} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} /> : null}
      {prog >= 0.999
        ? pts.map((q, i) => {
            const p = el.getPointAtLength(q * L);
            const jx = jitter * Math.sin(t * 37 + i * 3) * 10;
            const jy = jitter * Math.cos(t * 41 + i * 5) * 10;
            return (
              <g key={i} transform={`translate(${p.x + jx}, ${p.y + jy})`}>
                <circle r={w * 0.36} fill="#5fb8ff" stroke={INK} strokeWidth={4} style={{ filter: "drop-shadow(0 0 10px #5fb8ff)" }} />
                <rect x={-w * 0.18} y={-3} width={w * 0.36} height={6} rx={2} fill={INK} />
              </g>
            );
          })
        : null}
    </svg>
  );
};

// haz de luz (fibra): trazo brillante con pulsos de fotones
const LightBeam: React.FC<{ d: string; color?: string; w?: number; prog?: number; pulses?: number; speed?: number }> = ({ d, color = K.teal, w = 16, prog = 1, pulses = 4, speed = 1.2 }) => {
  const { t } = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d} stroke={color} strokeWidth={w * 2.6} fill="none" strokeLinecap="round" opacity={0.22} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} style={{ filter: `blur(8px)` }} />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} style={{ filter: `drop-shadow(0 0 16px ${color})` }} />
      <path d={d} stroke="#ffffff" strokeWidth={w * 0.35} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} opacity={0.9} />
      {prog >= 0.999
        ? Array.from({ length: pulses }).map((_, i) => {
            const q = (t * speed + i / pulses) % 1;
            return <path key={i} d={d} stroke="#fff" strokeWidth={w * 1.2} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`0.05 0.95`} strokeDashoffset={-q} style={{ filter: `drop-shadow(0 0 18px #fff) drop-shadow(0 0 30px ${color})` }} />;
          })
        : null}
    </svg>
  );
};

const Question: React.FC<{ at: number; until: number; x: number; y: number; size?: number; color?: string }> = ({ at, until, x, y, size = 380, color = GOLD }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05 || t > until + 0.3) return null;
  const p = sp(at, 190, 11);
  const out = ease(t, until, 0.25, Easing.in(Easing.cubic));
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - size * 0.6, display: "flex", justifyContent: "center", transform: `scale(${p * (1 - out)}) rotate(${Math.sin(t * 3) * 10}deg)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, color, WebkitTextStroke: `10px ${INK}`, textShadow: `0 0 60px ${ORANGE}` }}>?</div>
    </Abs>
  );
};

const Heat: React.FC<{ from: number; x: number; y: number; w: number }> = ({ from, x, y, w }) => {
  const { t } = useT();
  if (t < from) return null;
  const a = ease(t, from, 0.4);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const q = ((t - from) * 0.9 + i / 6) % 1;
        const xx = x - w / 2 + ((i + 0.5) * w) / 6;
        const yy = y - q * 340;
        return <path key={i} d={`M${xx} ${yy} q 22 -30 0 -60 q -22 -30 0 -60`} stroke={i % 2 ? RED : ORANGE} strokeWidth={12} fill="none" strokeLinecap="round" opacity={a * (1 - q) * 0.9} />;
      })}
    </svg>
  );
};

const Bolt: React.FC<{ size: number; color?: string }> = ({ size, color = YEL }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M13 2L4 14h6l-1 8 9-12h-6z" fill={color} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

// coche-paquete de datos en el atasco
const DataCar: React.FC<{ w: number; color: string; brake: number }> = ({ w, color, brake }) => (
  <div style={{ position: "relative", width: w, height: w * 0.5 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.14, background: color, border: `6px solid ${INK}`, boxShadow: "0 14px 24px rgba(0,0,0,0.45)" }}>
      <div style={{ position: "absolute", left: "18%", right: "18%", top: "14%", height: "38%", borderRadius: 8, background: "rgba(255,255,255,0.55)", border: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: "50%", bottom: "8%", transform: "translateX(-50%)", fontFamily: MONO, fontWeight: 800, fontSize: w * 0.16, color: INK }}>0101</div>
    </div>
    <div style={{ position: "absolute", right: -10, top: "30%", width: 18, height: 18, borderRadius: 9, background: RED, boxShadow: `0 0 ${10 + brake * 26}px ${RED}`, opacity: 0.4 + 0.6 * brake }} />
    <div style={{ position: "absolute", left: "16%", bottom: -16, width: w * 0.18, height: w * 0.18, borderRadius: "50%", background: INK }} />
    <div style={{ position: "absolute", right: "16%", bottom: -16, width: w * 0.18, height: w * 0.18, borderRadius: "50%", background: INK }} />
  </div>
);

// ---------- 1. GANCHO: el chip está bien… el problema son los cables ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = 640;
  const pC = sp(0.05, 160, 12);
  const ok = sp(T.chips0 + 0.1, 220, 12);
  const pw = ease(t, T.cables0 - 0.2, 0.55, Easing.out(Easing.cubic));
  const hot = ease(t, T.cables0 + 0.3, 0.4);
  const wires = [
    `M-80 520 C 220 520, 300 760, ${cx - 140} 800`,
    `M1160 600 C 900 640, 900 760, ${cx + 140} 820`,
    `M-80 1300 C 260 1300, 380 1050, ${cx - 100} 960`,
    `M1160 1340 C 880 1300, 860 1060, ${cx + 100} 960`,
  ];
  return (
    <Abs style={{ inset: 0 }}>
      {wires.map((d, i) => (
        <CopperWire key={i} d={d} w={40} prog={clamp01(pw * 1.3 - i * 0.1)} hot={hot} />
      ))}
      <Abs style={{ left: cx - 170, top: 880 - 170, transform: `scale(${(0.4 + 0.6 * pC) * (1 + 0.03 * Math.sin(t * 6) * hot)}) rotate(${Math.sin(t * 1.4) * 3 + hot * Math.sin(t * 40) * 1.5}deg)` }}>
        <Chip size={340} hot={hot} fast={1 - hot} />
      </Abs>
      {t > T.chips0 && t < T.cables0 + 0.1 ? (
        <Abs style={{ left: cx + 110, top: 640, transform: `scale(${ok * (1 - ease(t, T.cables0 - 0.1, 0.2))})` }}>
          <Badge size={150} color={GREEN}>
            <svg width={90} height={90} viewBox="0 0 24 24">
              <path d="M4 12.5l5 5L20 6" stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Badge>
        </Abs>
      ) : null}
      {t > T.cables0 ? (
        <Abs style={{ inset: 0 }}>
          <Stamp at={T.cables0 + 0.15} x={cx} y={1240} size={110} rot={-6}>
            CABLES
          </Stamp>
        </Abs>
      ) : null}
      <Burst at={T.cables0} x={cx} y={880} color={RED} r={480} />
    </Abs>
  );
};

// ---------- 2. RETRASO 1: miles de chips hablando por cobre → calor ----------
const ManyChips: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cols = 4;
  const rows = 4;
  const gx = 120;
  const gy = 560;
  const step = 175;
  const pPh = sp(T.entrenar, 170, 14);
  const mv = ease(t, T.miles - 0.35, 0.4, Easing.inOut(Easing.cubic));
  const links = ease(t, T.pasarse - 0.1, 0.6);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 440 - 150 + (90 - 290) * mv, top: 560 + (380 - 560) * mv, transform: `perspective(1400px) rotateY(${(1 - pPh) * 50}deg) rotate(${-5 * mv}deg) scale(${pPh * (1.5 - 0.55 * mv)})`, transformOrigin: "0 0", opacity: 1 - 0.15 * mv }}>
        <Photo src={ref("gpu_cluster.jpg")} w={300} h={400} />
      </Abs>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = gx + 130 + c * step + 60;
          const y = gy + r * step + 60;
          const segs = [] as React.ReactNode[];
          if (c < cols - 1) segs.push(<line key={`h${i}`} x1={x} y1={y} x2={x + step * links} y2={y} stroke={COPPER} strokeWidth={12} strokeLinecap="round" />);
          if (r < rows - 1) segs.push(<line key={`v${i}`} x1={x} y1={y} x2={x} y2={y + step * links} stroke={COPPER} strokeWidth={12} strokeLinecap="round" />);
          return <g key={i}>{segs}</g>;
        })}
        {links >= 1
          ? Array.from({ length: 14 }).map((_, k) => {
              const horiz = k % 2 === 0;
              const c = Math.floor(rnd(k + 2) * (horiz ? cols - 1 : cols));
              const r = Math.floor(rnd(k + 9) * (horiz ? rows : rows - 1));
              const q = (t * 0.7 + rnd(k + 30)) % 1;
              const x = gx + 190 + c * step + (horiz ? q * step : 0);
              const y = gy + 60 + r * step + (horiz ? 0 : q * step);
              return <circle key={k} cx={x} cy={y} r={14} fill="#5fb8ff" stroke={INK} strokeWidth={4} />;
            })
          : null}
      </svg>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const at = T.miles - 0.1 + (c + r) * 0.07;
        const p = sp(at, 240, 13);
        if (t < at - 0.05) return null;
        return (
          <Abs key={i} style={{ left: gx + 130 + c * step, top: gy + r * step, transform: `scale(${p}) rotate(${Math.sin(t * 2 + i) * 3}deg)` }}>
            <Chip size={120} label="" />
          </Abs>
        );
      })}
    </Abs>
  );
};
const CopperHeat: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pW = ease(t, T.electrones - 0.25, 0.5);
  const res = ease(t, T.resiste - 0.1, 0.4);
  const hot = ease(t, T.calienta - 0.1, 0.5);
  const pPh = sp(T.cobre0 - 0.1, 200, 13);
  const d = "M -60 1000 C 200 880, 380 1120, 560 1000 S 900 880, 1140 1000";
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 120, top: 400, transform: `rotate(-4deg) scale(${pPh})` }}>
        <Photo src={ref("cobre_bobina.jpg")} w={520} h={390} border={COPPER} />
        <div style={{ position: "absolute", right: -30, top: -50 }}>
          <Label bg={COPPER} size={52} rot={7}>
            COBRE
          </Label>
        </div>
      </Abs>
      <CopperWire d={d} w={70} prog={pW} electrons={7} speed={0.16 - res * 0.11} jitter={res} hot={hot} />
      <Heat from={T.calienta} x={540} y={940} w={760} />
      {t > T.energia - 0.1
        ? [0, 1, 2, 3].map((k) => {
            const q = clamp01((t - T.energia - k * 0.12) / 1.1);
            if (q <= 0) return null;
            const ang = -0.9 - k * 0.5;
            return (
              <Abs key={k} style={{ left: 380 + k * 110 + Math.cos(ang) * q * 260, top: 1120 + q * 300, opacity: 1 - q, transform: `rotate(${k * 30 + q * 120}deg) scale(${1 - q * 0.4})` }}>
                <Bolt size={130} />
              </Abs>
            );
          })
        : null}
      {t > T.calienta - 0.1 ? (
        <Abs style={{ left: 300, top: 1210, transform: `scale(${sp(T.calienta, 220, 12)}) rotate(-6deg)` }}>
          <Label bg={RED} fg={CREAM} size={70}>
            CALOR
          </Label>
        </Abs>
      ) : null}
    </Abs>
  );
};
const Block2: React.FC = () => (
  <>
    <Question at={T.como} until={T.entrenar - 0.05} x={440} y={880} />
    <Seg from={T.entrenar - 0.1} to={T.electrones - 0.25} dir={-1}>
      <ManyChips />
    </Seg>
    <Seg from={T.electrones - 0.25} to={DURATION + 5} dir={1}>
      <CopperHeat />
    </Seg>
  </>
);

// ---------- 3. RE-GANCHO: chips rapidísimos… esperando en un atasco ----------
const Waiting: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cx = 640;
  const pC = sp(T.pero, 170, 12);
  const fast = ease(t, T.rapidos - 0.2, 0.3) * (1 - ease(t, T.esperando - 0.1, 0.3));
  const wait = ease(t, T.esperando - 0.1, 0.3);
  return (
    <Abs style={{ inset: 0 }}>
      {/* líneas de velocidad */}
      {fast > 0.02
        ? Array.from({ length: 10 }).map((_, i) => {
            const q = (t * 2.2 + rnd(i + 4)) % 1;
            return <Abs key={i} style={{ left: 1100 - q * 1300, top: 600 + rnd(i + 11) * 520, width: 160 + rnd(i) * 160, height: 10, borderRadius: 5, background: i % 2 ? K.teal : CREAM, opacity: fast * 0.8 }} />;
          })
        : null}
      <Abs style={{ left: cx - 180, top: 860 - 180, transform: `scale(${pC}) translateX(${fast * Math.sin(t * 50) * 6}px) rotate(${Math.sin(t * 1.2) * 2}deg)` }}>
        <Chip size={360} fast={fast} glow={K.teal} />
      </Abs>
      {t > T.rapidos - 0.1 && wait < 1 ? (
        <Abs style={{ left: cx + 150, top: 620, transform: `scale(${sp(T.rapidos, 240, 11) * (1 - wait)}) rotate(12deg)` }}>
          <Bolt size={180} />
        </Abs>
      ) : null}
      {/* reloj y barra de carga atascada */}
      {t > T.esperando - 0.15 ? (
        <>
          <Abs style={{ left: cx + 100, top: 560, transform: `scale(${sp(T.esperando, 220, 12)})` }}>
            <svg width={190} height={190} viewBox="0 0 100 100">
              <circle cx={50} cy={50} r={44} fill={CREAM} stroke={INK} strokeWidth={7} />
              <line x1={50} y1={50} x2={50 + Math.sin(t * 0.6) * 22} y2={50 - Math.cos(t * 0.6) * 22} stroke={INK} strokeWidth={7} strokeLinecap="round" />
              <line x1={50} y1={50} x2={50 + Math.sin(t * 7) * 33} y2={50 - Math.cos(t * 7) * 33} stroke={RED} strokeWidth={5} strokeLinecap="round" />
            </svg>
          </Abs>
          <Abs style={{ left: cx - 260, top: 1160, width: 520, height: 60, borderRadius: 30, background: "rgba(10,10,30,0.6)", border: `6px solid ${INK}`, overflow: "hidden", opacity: ease(t, T.esperando, 0.3) }}>
            <div style={{ width: `${12 + 6 * Math.sin(t * 1.5)}%`, height: "100%", background: `linear-gradient(90deg, ${K.teal}, ${GREEN})` }} />
          </Abs>
          <Abs style={{ left: cx - 300, width: 600, top: 1250, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: CREAM, opacity: ease(t, T.esperando + 0.2, 0.3) }}>
            esperando{".".repeat(1 + (Math.floor(t * 3) % 3))}
          </Abs>
        </>
      ) : null}
    </Abs>
  );
};
const Money: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.super - 0.1, 160, 13);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 640 - 260, top: 450, transform: `perspective(1400px) rotateY(${(1 - p) * -50 + Math.sin(t) * 6}deg) scale(${0.5 + 0.5 * p})` }}>
        <Photo src={ref("gpu_cluster.jpg")} w={520} h={690} />
      </Abs>
      {t > T.millones0 - 0.2
        ? Array.from({ length: 12 }).map((_, i) => {
            const q = (t - T.millones0 + 0.2) * 0.9 - rnd(i + 3) * 0.5;
            if (q < 0) return null;
            return (
              <Abs key={i} style={{ left: 340 + rnd(i + 7) * 620, top: 380 + ((q * 900) % 1100), transform: `rotate(${q * 200 + i * 30}deg)` }}>
                <div style={{ width: 90, height: 90, borderRadius: 45, background: GOLD, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, boxShadow: `0 0 24px ${GOLD}` }}>$</div>
              </Abs>
            );
          })
        : null}
    </Abs>
  );
};
const Jam: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.atasco2 - 0.15, 180, 13);
  const lanes = [800, 1010, 1220];
  const COLS = [K.teal, VIOLET, YEL, GREEN, ORANGE, CREAM];
  return (
    <Abs style={{ inset: 0, opacity: clamp01(p * 2) }}>
      {/* carretera de cobre */}
      <Abs style={{ left: 300, right: -40, top: 720, height: 620, background: `linear-gradient(180deg, #8a4a24, ${COPPER} 50%, #8a4a24)`, borderTop: `8px solid ${INK}`, borderBottom: `8px solid ${INK}`, transform: `perspective(1200px) rotateX(18deg)` }}>
        {[1, 2].map((k) => (
          <div key={k} style={{ position: "absolute", left: 0, right: 0, top: `${(k * 100) / 3}%`, height: 0, borderTop: `8px dashed ${CREAM}`, opacity: 0.7 }} />
        ))}
      </Abs>
      {lanes.map((y, li) =>
        Array.from({ length: 4 }).map((_, k) => {
          const x = 340 + k * 190 + (li % 2) * 60 + Math.sin(t * 3 + k + li) * 3;
          const pin = sp(T.atasco2 - 0.1 + (li * 4 + k) * 0.03, 240, 13);
          return (
            <Abs key={`${li}-${k}`} style={{ left: x + (1 - pin) * 600, top: y - 50 + Math.abs(Math.sin(t * 14 + k)) * 2 }}>
              <DataCar w={160} color={COLS[(li * 4 + k) % COLS.length]} brake={0.5 + 0.5 * Math.sin(t * 6 + k)} />
            </Abs>
          );
        }),
      )}
      <Abs style={{ inset: 0 }}>
        <Stamp at={T.atasco2 + 0.1} x={680} y={560} size={120} rot={-5}>
          ATASCO
        </Stamp>
      </Abs>
    </Abs>
  );
};
const Block3: React.FC = () => (
  <>
    <Seg from={CUTS[1]} to={T.super - 0.15} dir={1}>
      <Waiting />
    </Seg>
    <Seg from={T.super - 0.15} to={T.atasco2 - 0.3} dir={-1}>
      <Money />
    </Seg>
    <Seg from={T.atasco2 - 0.3} to={DURATION + 5} dir={1}>
      <Jam />
    </Seg>
  </>
);

// ---------- 4. RETRASO 2: internet ya lo resolvió con luz ----------
const Internet: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.internet - 0.15, 170, 13);
  const cross = T.gordo;
  const pCu = sp(T.continentes + 0.2, 190, 13);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 440 - 380, top: 470, transform: `perspective(1400px) rotateX(${(1 - p) * 40 + 8}deg) rotateZ(${-3 + Math.sin(t) * 1.5}deg) scale(${0.5 + 0.5 * p})`, opacity: clamp01(p * 2) }}>
        <Photo src={ref("mapa_cables.png")} w={760} h={396} />
      </Abs>
      {/* cobre gordo tachado */}
      {t > T.continentes ? (
        <Abs style={{ left: 120, top: 1000, transform: `scale(${pCu}) rotate(-4deg)` }}>
          <div style={{ position: "relative", width: 620, height: 170 }}>
            <div style={{ position: "absolute", left: 0, top: 30, width: 620, height: 110, borderRadius: 55, background: `linear-gradient(180deg, #ffd0a0, ${COPPER} 40%, #7a3a18)`, border: `8px solid ${INK}` }} />
            <div style={{ position: "absolute", left: 220, top: -10 }}>
              <Cross at={cross} size={190} />
            </div>
          </div>
        </Abs>
      ) : null}
    </Abs>
  );
};
const Fiber: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.fibra0 - 0.1, 170, 12);
  const beam = ease(t, T.luz0 - 0.1, 0.35);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 440 - 280, top: 500, transform: `scale(${0.4 + 0.6 * p}) rotate(${Math.sin(t * 1.3) * 4}deg)` }}>
        <div style={{ width: 560, height: 560, borderRadius: "50%", overflow: "hidden", border: `10px solid ${CREAM}`, boxShadow: `0 0 0 8px ${INK}, 0 0 ${60 + beam * 100}px ${K.teal}` }}>
          <Img src={ref("fibra_azul.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + Math.sin(t * 0.8) * 0.05}) rotate(${t * 6}deg)` }} />
        </div>
      </Abs>
      <LightBeam d="M -60 1250 C 300 1150, 600 1350, 1140 1220" prog={beam} w={22} pulses={5} />
      {t > T.luz0 - 0.1 ? (
        <Abs style={{ left: 120, top: 1330, transform: `scale(${sp(T.luz0, 230, 11)}) rotate(-6deg)` }}>
          <Label bg={K.teal} size={84}>
            LUZ
          </Label>
        </Abs>
      ) : null}
    </Abs>
  );
};
const StillCopper: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pL = sp(T.porque - 0.1, 200, 13);
  const pR = sp(T.porque + 0.05, 200, 13);
  const w = ease(t, T.cobreQ - 0.4, 0.4);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 90, top: 760, transform: `scale(${pL}) rotate(-6deg)` }}>
        <Chip size={220} />
      </Abs>
      <Abs style={{ left: 560, top: 760, transform: `scale(${pR}) rotate(6deg)` }}>
        <Chip size={220} />
      </Abs>
      <CopperWire d="M 330 870 C 420 980, 500 760, 560 870" w={36} prog={w} electrons={2} speed={0.12} jitter={0.6} />
      <Question at={T.cobreQ} until={DURATION + 5} x={440} y={680} size={260} color={RED} />
    </Abs>
  );
};
const Block4: React.FC = () => (
  <>
    <Question at={T.arregla} until={T.internet - 0.2} x={440} y={880} />
    <Seg from={T.internet - 0.2} to={T.fibra0 - 0.2} dir={-1}>
      <Internet />
    </Seg>
    <Seg from={T.fibra0 - 0.2} to={T.porque - 0.2} dir={1}>
      <Fiber />
    </Seg>
    <Seg from={T.porque - 0.2} to={DURATION + 5} dir={-1}>
      <StillCopper />
    </Seg>
  </>
);

// ---------- 5. RESPUESTA: Lightmatter ----------
const Brand: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.light - 0.1, 170, 12);
  const sweep = ((t - T.light) * 0.8) % 1.6;
  const pT = sp(T.tesis - 0.1, 200, 13);
  const pM = sp(T.mit - 0.15, 180, 13);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 290, right: 20, top: 520, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -12}deg)`, opacity: clamp01(p * 2) }}>
        <div style={{ position: "relative", padding: "26px 40px", borderRadius: 28, background: "rgba(10,12,30,0.75)", border: `6px solid ${INK}`, boxShadow: `0 0 0 4px ${K.teal}, 0 30px 70px rgba(0,0,0,0.55)`, overflow: "hidden" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 74, letterSpacing: 3, color: CREAM, textShadow: `0 0 30px ${K.teal}` }}>LIGHTMATTER</div>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep * 100 - 30}%`, width: "25%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-20deg)" }} />
        </div>
      </Abs>
      {t > T.tesis - 0.15 ? (
        <Abs style={{ left: 330, top: 860, transform: `scale(${pT}) rotate(-8deg)` }}>
          <div style={{ width: 250, height: 320, background: CREAM, border: `7px solid ${INK}`, borderRadius: 18, boxShadow: "0 20px 40px rgba(0,0,0,0.5)", padding: 26 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK, marginBottom: 14 }}>TESIS</div>
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{ height: 12, borderRadius: 6, background: "#c9c2b0", marginBottom: 14, width: `${60 + rnd(i + 3) * 40}%` }} />
            ))}
          </div>
        </Abs>
      ) : null}
      {t > T.mit - 0.2 ? (
        <Abs style={{ left: 560, top: 900, transform: `scale(${pM}) rotate(5deg)` }}>
          <Photo src={ref("mit.jpg")} w={440} h={300} />
          <div style={{ position: "absolute", right: -20, top: -46 }}>
            <Label bg={RED} fg={CREAM} size={58} rot={6}>
              MIT
            </Label>
          </div>
        </Abs>
      ) : null}
    </Abs>
  );
};
// el "suelo" Passage: placa isométrica con tubos de luz por dentro y chips encima
const Floor: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.suelo - 0.15, 160, 13);
  const chipsIn = [0, 1, 2, 3].map((k) => sp(T.suelo + 0.6 + k * 0.12, 220, 12));
  const glow = ease(t, T.tubitos - 0.1, 0.5);
  const n = 7;
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 640 - 330, top: 640, width: 660, height: 660, transform: `perspective(1600px) rotateX(58deg) rotateZ(${-38 + Math.sin(t * 0.6) * 4}deg) scale(${0.4 + 0.6 * p})`, transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(135deg, #2a3350, #11162a)", border: `10px solid ${INK}`, boxShadow: `0 60px 80px rgba(0,0,0,0.6), 0 0 ${glow * 90}px ${K.teal}` }} />
        <svg width={660} height={660} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: n }).map((_, i) => {
            const o = 60 + (i * 540) / (n - 1);
            return (
              <g key={i} opacity={0.25 + 0.75 * glow}>
                <line x1={30} y1={o} x2={630} y2={o} stroke={K.teal} strokeWidth={6} style={{ filter: `drop-shadow(0 0 8px ${K.teal})` }} />
                <line x1={o} y1={30} x2={o} y2={630} stroke={VIOLET} strokeWidth={6} style={{ filter: `drop-shadow(0 0 8px ${VIOLET})` }} />
              </g>
            );
          })}
          {glow > 0.5
            ? Array.from({ length: 10 }).map((_, k) => {
                const horiz = k % 2 === 0;
                const lane = 60 + (Math.floor(rnd(k + 5) * n) * 540) / (n - 1);
                const q = (t * 0.9 + rnd(k + 20)) % 1;
                const pos = 30 + q * 600;
                return <circle key={k} cx={horiz ? pos : lane} cy={horiz ? lane : pos} r={11} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${horiz ? K.teal : VIOLET})` }} />;
              })
            : null}
        </svg>
        {chipsIn.map((c, k) => (
          <div key={k} style={{ position: "absolute", left: 95 + (k % 2) * 290, top: 95 + Math.floor(k / 2) * 290, transform: `translateZ(${30 + (1 - c) * 400}px)`, opacity: clamp01(c * 3) }}>
            <Chip size={180} label="" />
          </div>
        ))}
      </Abs>
      {t > T.tubitos - 0.1 ? (
        <Abs style={{ left: 330, top: 1260, transform: `scale(${sp(T.tubitos, 220, 12)}) rotate(-5deg)` }}>
          <Label bg={K.teal} size={60}>
            TUBOS DE LUZ
          </Label>
        </Abs>
      ) : null}
    </Abs>
  );
};
const RAINBOW = Array.from({ length: 16 }).map((_, i) => `hsl(${(i * 360) / 16}, 95%, 62%)`);
const Colors16: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pin = ease(t, T.sola - 0.15, 0.5);
  const split = ease(t, T.n16 - 0.1, 0.6, Easing.out(Easing.cubic));
  const sx = 520;
  const sy = 950;
  const cnt = Math.round(16 * ease(t, T.n16 - 0.1, 0.6));
  return (
    <Abs style={{ inset: 0 }}>
      <LightBeam d={`M 300 ${sy} L ${sx} ${sy}`} color="#ffffff" w={26} prog={pin} pulses={3} />
      {split > 0
        ? RAINBOW.map((c, i) => {
            const a = ((i - 7.5) / 7.5) * 0.85;
            const L = 430 * split;
            const x2 = sx + Math.cos(a) * L;
            const y2 = sy + Math.sin(a) * L * 1.15;
            return <LightBeam key={i} d={`M ${sx} ${sy} L ${x2} ${y2}`} color={c} w={9} prog={1} pulses={1} speed={1 + rnd(i) * 0.6} />;
          })
        : null}
      <Abs style={{ left: sx - 40, top: sy - 40, width: 80, height: 80, borderRadius: 40, background: "#fff", boxShadow: `0 0 60px #fff, 0 0 120px ${K.teal}`, opacity: pin }} />
      {t > T.n16 - 0.15 ? (
        <Abs style={{ left: 330, top: 470, transform: `scale(${sp(T.n16 - 0.1, 220, 11)}) rotate(-5deg)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 230, lineHeight: 1, color: CREAM, WebkitTextStroke: `8px ${INK}`, textShadow: `0 0 50px ${VIOLET}, 0 10px 0 ${INK}`, fontVariantNumeric: "tabular-nums" }}>{cnt}</div>
        </Abs>
      ) : null}
      {t > T.color - 0.1 ? (
        <Abs style={{ left: 330, top: 1430, display: "flex", gap: 8, transform: `scale(${sp(T.color, 220, 12)})` }}>
          {RAINBOW.map((c, i) => (
            <div key={i} style={{ width: 38, height: 38, borderRadius: 19, background: c, border: `4px solid ${INK}`, transform: `translateY(${Math.sin(t * 5 + i * 0.6) * 10}px)` }} />
          ))}
        </Abs>
      ) : null}
    </Abs>
  );
};
const Valuation: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.vale - 0.1, 200, 12);
  const n = Math.round(4400 * ease(t, T.dinero - 0.1, 1.1, Easing.out(Easing.quad)));
  const pG = sp(T.google - 0.1, 220, 12);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 290, right: 10, top: 640, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -20 - 3}deg)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 190, lineHeight: 1, color: GOLD, letterSpacing: -4, WebkitTextStroke: `7px ${INK}`, textShadow: `0 0 50px ${ORANGE}, 0 12px 0 ${INK}`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}` : n}</div>
        <div style={{ marginTop: 10 }}>
          <Label bg={GOLD} size={64}>
            MILLONES $
          </Label>
        </div>
      </Abs>
      {t > T.google - 0.15 ? (
        <Abs style={{ left: 420, top: 1120, transform: `scale(${pG}) rotate(${4 + Math.sin(t * 2) * 3}deg)` }}>
          <div style={{ background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "26px 40px", boxShadow: "0 24px 50px rgba(0,0,0,0.5)" }}>
            <Img src={ref("google.svg")} style={{ width: 360, display: "block" }} />
          </div>
        </Abs>
      ) : null}
      <Burst at={T.dinero} x={680} y={760} color={GOLD} r={520} />
      <Sparks at={T.dinero} x={680} y={760} color={GOLD} n={18} />
    </Abs>
  );
};
const SpeedOfLight: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pA = sp(T.puede, 180, 13);
  const crossAt = T.sino - 0.2;
  const linked = ease(t, T.sino + 0.2, 0.5);
  const flash = ease(t, T.velocidad, 0.2) * (1 - ease(t, T.velocidad + 0.25, 0.4));
  const chips = [
    { x: 380, y: 620 },
    { x: 840, y: 620 },
    { x: 380, y: 1120 },
    { x: 840, y: 1120 },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      {linked > 0
        ? [
            [0, 1],
            [2, 3],
            [0, 2],
            [1, 3],
            [0, 3],
          ].map(([a, b], i) => (
            <LightBeam key={i} d={`M ${chips[a].x} ${chips[a].y} L ${chips[b].x} ${chips[b].y}`} color={i % 2 ? VIOLET : K.teal} w={14} prog={clamp01(linked * 1.4 - i * 0.1)} pulses={3} speed={2.2} />
          ))
        : null}
      {chips.map((c, i) => (
        <Abs key={i} style={{ left: c.x - 100, top: c.y - 100, transform: `scale(${sp(T.puede + i * 0.08, 220, 12)}) rotate(${Math.sin(t * 2 + i) * 3}deg)` }}>
          <Chip size={200} label="" glow={K.teal} fast={linked} />
        </Abs>
      ))}
      {t > T.puede && t < crossAt + 0.4 ? (
        <Abs style={{ left: 610 - 95, top: 870 - 95, transform: `scale(${pA * (1 - ease(t, crossAt + 0.1, 0.3))})` }}>
          <div style={{ position: "relative", width: 190, height: 190 }}>
            <Badge size={190} color={YEL}>
              <Bolt size={120} />
            </Badge>
            <Cross at={T.sino - 0.6} size={190} />
          </div>
        </Abs>
      ) : null}
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(220,255,255,${flash * 0.45})` }} /> : null}
    </Abs>
  );
};
const AskYou: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pL = sp(T.veremos - 0.1, 190, 12);
  const pBar = sp(T.comentarios - 0.4, 200, 15);
  const word = "¿cuándo en mi PC?";
  const typedN = Math.max(0, Math.min(word.length, Math.floor((t - T.comentarios + 0.2) * 22)));
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 640 - 210, top: 560, transform: `scale(${pL}) rotate(${Math.sin(t * 1.5) * 3}deg)` }}>
        <Badge size={420} color={CREAM}>
          <Ico k="laptop" size={280} />
        </Badge>
        <div style={{ position: "absolute", right: -60, top: -40 }}>
          <Question at={T.veremos + 0.2} until={DURATION + 5} x={60} y={130} size={220} />
        </div>
      </Abs>
      <LightBeam d="M 1140 760 C 900 700, 900 900, 760 820" w={12} prog={ease(t, T.veremos + 0.1, 0.4)} pulses={2} />
      {t > T.comentarios - 0.45 ? (
        <Abs style={{ left: 330, top: 1170, width: 680, transform: `translateY(${(1 - pBar) * 500}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#fff", border: `6px solid ${INK}`, borderRadius: 60, padding: "14px 20px", boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 0 6px ${K.teal}` }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: "linear-gradient(135deg, #feda75, #d62976, #4f5bd5)" }} />
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 42, color: INK, whiteSpace: "nowrap" }}>
              {word.slice(0, typedN)}
              <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: "#3897f0" }}>|</span>
            </div>
          </div>
        </Abs>
      ) : null}
    </Abs>
  );
};
const Answer: React.FC = () => (
  <>
    <Seg from={T.eso - 0.1} to={T.suelo - 0.2} dir={1}>
      <Brand />
    </Seg>
    <Seg from={T.suelo - 0.2} to={T.sola - 0.2} dir={-1}>
      <Floor />
    </Seg>
    <Seg from={T.sola - 0.2} to={T.vale - 0.2} dir={1}>
      <Colors16 />
    </Seg>
    <Seg from={T.vale - 0.2} to={T.puede - 0.15} dir={-1}>
      <Valuation />
    </Seg>
    <Seg from={T.puede - 0.15} to={T.veremos - 0.2} dir={1}>
      <SpeedOfLight />
    </Seg>
    <Seg from={T.veremos - 0.2} to={DURATION + 5} dir={-1}>
      <AskYou />
    </Seg>
  </>
);

const Outro: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(-90px)", transformOrigin: "50% 22%" }}>
    <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={560} />
  </Abs>
);

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={CUTS[0]} dir={1}>
      <Hook />
    </Seg>
    <Seg from={CUTS[0]} to={CUTS[1]} dir={-1}>
      <Block2 />
    </Seg>
    <Seg from={CUTS[1]} to={CUTS[2]} dir={1}>
      <Block3 />
    </Seg>
    <Seg from={CUTS[2]} to={CUTS[3]} dir={-1}>
      <Block4 />
    </Seg>
    <Seg from={CUTS[3]} to={CUTS[4]} dir={1}>
      <Answer />
    </Seg>
    <Seg from={CUTS[4]} to={DURATION + 5} dir={-1}>
      <Outro />
    </Seg>
  </>
);

export const LightmatterReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.15), clamp01((DURATION + 0.4 - t) / 0.4));
  const flashes = [...CUTS, T.cables0, T.miles, T.electrones, T.calienta, T.esperando, T.atasco2, T.internet, T.gordo, T.luz0, T.light, T.mit, T.suelo, T.n16, T.dinero, T.google, T.sino];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.08) / 0.16), 0);
  const shakeAt = [T.cables0, T.calienta, T.atasco2, T.gordo, T.dinero].find((s) => t > s && t < s + 0.45);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.45) * 18 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.05, 0);
  const cam = `scale(${1.02 + Math.sin(t * 0.8) * 0.015 + kick}) rotate(${Math.sin(t * 0.55) * 0.8}deg)`;
  return (
    <AbsoluteFill style={{ background: "#1b1240", overflow: "hidden" }}>
      <DuskBg />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Scenes />
      </AbsoluteFill>
      <SideMascot />
      <TopWords />
      <Abs style={{ top: 1640, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/lightmatter.wav")} />}
    </AbsoluteFill>
  );
};
