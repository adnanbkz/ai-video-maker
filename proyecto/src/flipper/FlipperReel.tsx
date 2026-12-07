// Vídeo: Flipper One, ¿el próximo antes y después en ciberseguridad o puro hype? (2026-11-06). ~60 s, voz Emilio.
// Formato "mascota en los laterales" (plantilla src/impeccable/): la mascota cambia de lado en cada bloque,
// barridos laterales entre bloques y fotos reales del Flipper One (CNX Software) y del Flipper Zero (Wikimedia Commons)
// en public/refs/flipper/.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../flipper.timing.json";
import envJson from "../flipper.env.json";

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
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/flipper/${f}`);

export const T = {
  aparato: A("otro"),
  nfc: A("nfc"),
  infra: A("infrarrojos"),
  radio: A("radio"),
  entonces: A("entonces"),
  mundo: A("mundo"),
  muchos: A("muchos"),
  pues: A("pues"),
  marca: A("marca"),
  juega: A("juega"),
  pero: A("pero"),
  zeroP: A("zero", 2),
  mhz: A("mhz"),
  kb: A("256"),
  one2: A("one", 1),
  nucleos: A("8", 0),
  ghz: A("ghz"),
  gigas: A("gigas"),
  x32: A("32.000"),
  vale: A("vale"),
  linux: A("linux"),
  puertos: A("dos", 0),
  wifi: A("wifi"),
  modem: A("modem"),
  chipIA: A("chip", 1),
  sin: A("sin"),
  esa: A("esa"),
  zeroH: A("zero", 3),
  mandos: A("mandos"),
  tarjetas: A("tarjetas"),
  one3: A("one", 2),
  redes: A("redes"),
  router: A("router"),
  vpn: A("vpn"),
  ordenador: A("ordenador"),
  ahora: A("ahora"),
  nov: A("3"),
  reservas: A("reservas"),
  precio: A("379"),
  estamos: A("estamos"),
  antes: A("antes"),
  hype: A("hype"),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cada uno con barrido lateral + whoosh)
const CUTS = [T.entonces - 0.1, T.pero - 0.1, T.vale - 0.1, T.esa - 0.1, T.sigueme - 0.15];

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
  { at: T.nfc, g: "shrug" },
  { at: T.entonces, g: "explain" },
  { at: T.pues, g: "shrug" },
  { at: T.marca, g: "point" },
  { at: T.pero, g: "point" },
  { at: T.x32, g: "cheer" },
  { at: T.vale, g: "shrug" },
  { at: T.linux, g: "explain" },
  { at: T.chipIA, g: "point" },
  { at: T.esa, g: "explain" },
  { at: T.redes, g: "point" },
  { at: T.precio, g: "cheer" },
  { at: T.estamos, g: "shrug" },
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
  const hops = [T.aparato, T.x32, T.precio];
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
const KEY = new Set(["nfc", "infrarrojos", "radio", "one", "zero", "no", "potencia", "64", "mhz", "256", "kilobytes", "8", "2,2", "ghz", "gigas", "32.000", "linux", "red", "6e", "5g", "ia", "clave", "redes", "router", "vpn", "noviembre", "379", "antes", "despues", "hype", "comentarios", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|One|Zero|Flipper|Linux|RAM|NFC|VPN|GHz|MHz)/.test(w.w);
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

// ---------- 1. GANCHO: el Flipper Zero → aparece el One → sin NFC, IR ni radio ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pZ = sp(0.05, 150, 13);
  const pO = sp(T.aparato - 0.1, 170, 12);
  const z2corner = ease(t, T.aparato - 0.2, 0.4, Easing.inOut(Easing.cubic));
  const zx = 600 - z2corner * 180;
  const zy = 760 - z2corner * 280;
  const zs = (0.5 + 0.5 * pZ) * (1 - z2corner * 0.55);
  const ICONS = [
    { k: "nfc", at: T.nfc, x: 480 },
    { k: "ir", at: T.infra, x: 710 },
    { k: "radio", at: T.radio, x: 930 },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: zx - 300, top: zy - 186, transform: `rotate(${-6 + Math.sin(t * 1.4) * 3}deg) scale(${zs})`, opacity: clamp01(pZ * 2) * (1 - z2corner * 0.3) }}>
        <Photo src={ref("zero_photo.jpg")} w={600} h={372} />
        <div style={{ position: "absolute", left: -30, top: -50 }}>
          <Label bg={CREAM} size={50} rot={-8}>
            ZERO
          </Label>
        </div>
      </Abs>
      {t > T.aparato - 0.15 ? (
        <Abs style={{ left: 640 - 420, top: 560, transform: `perspective(1400px) rotateY(${(1 - pO) * -70 + Math.sin(t * 1.2) * 8}deg) rotateZ(${Math.sin(t * 0.9) * 2}deg) translateY(${(1 - pO) * -500 + Math.sin(t * 2) * 10}px) scale(${0.4 + 0.6 * pO})` }}>
          <Device src={ref("one_front.png")} w={840} glow={0.5 + 0.2 * Math.sin(t * 4)} />
          <div style={{ position: "absolute", right: 10, top: -40, transform: `scale(${sp(T.aparato + 0.2, 220, 12)})` }}>
            <Label bg={ORANGE} size={56} rot={8}>
              ONE
            </Label>
          </div>
        </Abs>
      ) : null}
      <Burst at={T.aparato} x={640} y={850} color={ORANGE} />
      {ICONS.map((ic, i) => (
        <Pop key={ic.k} at={ic.at - 0.08} x={ic.x} y={1260} from={1} rot={i % 2 ? 6 : -6}>
          <div style={{ position: "relative", width: 190, height: 190 }}>
            <Badge size={190} color={[K.teal, YEL, "#b38bff"][i]}>
              <Ico k={ic.k} size={120} />
            </Badge>
            <Cross at={ic.at + 0.2} size={190} />
          </div>
        </Pop>
      ))}
    </Abs>
  );
};

// ---------- 2. RETRASO 1: todo el mundo habla de él... ¿es un Zero 2? NO ----------
const BUBBLES = [
  { x: 190, y: 560, k: "heart", n: "+48K", c: RED },
  { x: 520, y: 470, k: "bubble", n: "2.9K", c: K.teal },
  { x: 250, y: 1150, k: "heart", n: "+120K", c: RED },
  { x: 610, y: 1220, k: "bubble", n: "8.4K", c: K.teal },
  { x: 140, y: 860, k: "bubble", n: "15K", c: GOLD },
];
const Hype: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pO = sp(T.entonces, 160, 14);
  const toCmp = ease(t, T.marca - 0.2, 0.45, Easing.inOut(Easing.cubic));
  const lift = ease(t, T.juega - 0.1, 0.6, Easing.out(Easing.back(1.4)));
  const ox = 440 + toCmp * 140;
  const oy = 830 - lift * 140;
  const os = (0.6 + 0.4 * pO) * (1 - toCmp * 0.3) * (1 + lift * 0.25);
  const pZ2 = sp(T.muchos, 200, 13);
  const z2out = ease(t, T.marca - 0.3, 0.3);
  const pNe = sp(T.marca, 220, 13);
  return (
    <Abs style={{ inset: 0 }}>
      {/* el One en el centro, todo el mundo hablando */}
      <Abs style={{ left: ox - 380, top: oy - 270, transform: `rotate(${Math.sin(t * 1.3) * 4}deg) scale(${os})`, opacity: clamp01(pO * 2) }}>
        <Device src={ref("one_ports.png")} w={760} glow={0.4 + lift * 0.5} />
      </Abs>
      {BUBBLES.map((b, i) => (
        <Pop key={i} at={T.mundo - 0.2 + i * 0.14} x={b.x} y={b.y} from={-1} rot={i % 2 ? 7 : -7} until={T.muchos - 0.2}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: CREAM, border: `6px solid ${INK}`, borderRadius: 40, padding: "8px 22px 8px 12px", boxShadow: "0 14px 30px rgba(0,0,0,0.45)" }}>
            <Ico k={b.k} size={64} c={b.c} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK }}>{b.n}</div>
          </div>
        </Pop>
      ))}
      {/* ¿Zero 2? → NO */}
      {t > T.muchos - 0.1 && z2out < 1 ? (
        <Abs style={{ left: 440 - 230, top: 470, transform: `scale(${pZ2 * (1 - z2out)}) rotate(-6deg)` }}>
          <div style={{ position: "relative" }}>
            <Label bg={YEL} size={96}>
              ZERO 2?
            </Label>
            <div style={{ position: "absolute", inset: 0 }}>
              <Cross at={T.pues} size={460} />
            </div>
          </div>
        </Abs>
      ) : null}
      {t < T.marca ? (
        <Abs style={{ inset: 0 }}>
          <StampLocal at={T.pues + 0.1} x={440} y={1180} size={150}>
            NO
          </StampLocal>
        </Abs>
      ) : null}
      {/* no lo sustituye: Zero ≠ One */}
      {t > T.marca - 0.25 ? (
        <Abs style={{ left: 60, top: 640, transform: `translateX(${(1 - toCmp) * -600}px) rotate(-8deg) scale(${0.62 - lift * 0.08})`, transformOrigin: "0 0", opacity: toCmp * (1 - lift * 0.4) }}>
          <Photo src={ref("zero_photo.jpg")} w={600} h={372} />
        </Abs>
      ) : null}
      {t > T.marca - 0.05 ? (
        <Abs style={{ left: 300, top: 760, transform: `scale(${pNe * (1 - lift)})`, fontFamily: SANS, fontWeight: 900, fontSize: 220, color: RED, textShadow: `0 0 40px ${RED}, 0 8px 0 ${INK}` }}>≠</Abs>
      ) : null}
      {/* juega en otra liga: sube con flechas */}
      {t > T.juega - 0.1
        ? [0, 1, 2].map((k) => {
            const tt = (t - T.juega + k * 0.25) % 0.75;
            return (
              <Abs key={k} style={{ left: 560 + (k - 1) * 170, top: 1250 - tt * 500, opacity: (1 - tt / 0.75) * lift }}>
                <svg width={100} height={100} viewBox="0 0 24 24">
                  <path d="M12 3l8 9h-5v9H9v-9H4z" fill={GOLD} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
                </svg>
              </Abs>
            );
          })
        : null}
      <Sparks at={T.juega} x={580} y={700} color={GOLD} />
    </Abs>
  );
};
const StampLocal: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; size?: number }> = (p) => <Stamp {...p} />;

// ---------- 3. RE-GANCHO: la potencia ----------
const ChipBox: React.FC<{ size: number; cores: number; lit: number; color: string; label: string }> = ({ size, cores, lit, color, label }) => {
  const cols = cores > 1 ? 4 : 1;
  const rows = Math.ceil(cores / cols);
  const pad = size * 0.14;
  const cw = (size - pad * 2 - (cols - 1) * 8) / cols;
  const ch = (size - pad * 2 - (rows - 1) * 8) / rows;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {/* patitas */}
      <svg width={size + 60} height={size + 60} style={{ position: "absolute", left: -30, top: -30 }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const o = 30 + ((i + 0.5) * size) / 6;
          return (
            <g key={i} stroke="#c9ccd6" strokeWidth={8} strokeLinecap="round">
              <line x1={o} y1={4} x2={o} y2={30} />
              <line x1={o} y1={size + 30} x2={o} y2={size + 56} />
              <line x1={4} y1={o} x2={30} y2={o} />
              <line x1={size + 30} y1={o} x2={size + 56} y2={o} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(150deg, #2b3245, #121726)", border: `6px solid ${INK}`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 ${lit * 60}px ${color}` }}>
        {Array.from({ length: cores }).map((_, i) => {
          const on = clamp01(lit * cores - i);
          return (
            <div key={i} style={{ position: "absolute", left: pad + (i % cols) * (cw + 8), top: pad + Math.floor(i / cols) * (ch + 8), width: cw, height: ch, borderRadius: 8, background: on > 0 ? color : "#3a4258", opacity: 0.35 + 0.65 * on, boxShadow: on > 0.5 ? `0 0 18px ${color}` : "none" }} />
          );
        })}
      </div>
      <div style={{ position: "absolute", left: "50%", top: size + 46, transform: "translateX(-50%)" }}>{label ? <Label size={46}>{label}</Label> : null}</div>
    </div>
  );
};
const Power: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pZ = sp(T.zeroP - 0.1, 180, 13);
  const pO = sp(T.one2 - 0.1, 160, 12);
  const lit = ease(t, T.nucleos - 0.05, 0.6);
  const mhz = Math.round(64 * ease(t, T.mhz - 0.4, 0.4));
  const ghz = (2.2 * ease(t, T.ghz - 0.3, 0.4)).toFixed(1).replace(".", ",");
  const barZ = ease(t, T.kb - 0.1, 0.4);
  const barO = ease(t, T.gigas - 0.1, 0.7, Easing.out(Easing.quad));
  const pX = sp(T.x32 - 0.1, 200, 11);
  const cnt = Math.round(32000 * ease(t, T.x32 - 0.1, 0.9, Easing.out(Easing.quad)));
  const dimTop = ease(t, T.x32 - 0.2, 0.3) * 0.6;
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ inset: 0, opacity: 1 - dimTop, filter: dimTop > 0.05 ? `blur(${dimTop * 6}px)` : undefined }}>
        {/* chip del Zero: pequeño, un núcleo */}
        <Abs style={{ left: 470 - 80, top: 560 - 80, transform: `scale(${pZ}) rotate(${-4 + Math.sin(t * 2) * 2}deg)` }}>
          <ChipBox size={160} cores={1} lit={1} color="#9aa3b8" label="" />
          <div style={{ position: "absolute", left: -10, top: -86 }}>
            <Label size={40} rot={-6}>
              ZERO
            </Label>
          </div>
          {t > T.mhz - 0.4 ? (
            <div style={{ position: "absolute", left: "50%", top: 196, transform: "translateX(-50%)", fontFamily: MONO, fontWeight: 800, fontSize: 52, color: CREAM, whiteSpace: "nowrap", textShadow: "0 4px 14px rgba(0,0,0,0.6)" }}>{mhz} MHz</div>
          ) : null}
        </Abs>
        {/* chip del One: ocho núcleos */}
        {t > T.one2 - 0.15 ? (
          <Abs style={{ left: 820 - 150, top: 560 - 150, transform: `scale(${pO}) rotate(${3 + Math.sin(t * 1.7) * 2}deg)` }}>
            <ChipBox size={300} cores={8} lit={lit} color={ORANGE} label="" />
            <div style={{ position: "absolute", right: -20, top: -96 }}>
              <Label bg={ORANGE} size={44} rot={6}>
                ONE
              </Label>
            </div>
            {t > T.ghz - 0.3 ? (
              <div style={{ position: "absolute", left: "50%", top: 340, transform: "translateX(-50%)", fontFamily: MONO, fontWeight: 800, fontSize: 62, color: GOLD, whiteSpace: "nowrap", textShadow: `0 0 24px ${ORANGE}, 0 4px 14px rgba(0,0,0,0.6)` }}>8 × {ghz} GHz</div>
            ) : null}
          </Abs>
        ) : null}
        {/* barras de memoria */}
        {t > T.kb - 0.2 ? (
          <Abs style={{ left: 420, top: 1000, width: 640 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 30 }}>
              <div style={{ width: 150, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: CREAM }}>256 KB</div>
              <div style={{ width: 8 * barZ, height: 54, borderRadius: 10, background: "#9aa3b8", border: `4px solid ${INK}` }} />
            </div>
            {t > T.gigas - 0.15 ? (
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ width: 150, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: GOLD }}>8 GB</div>
                <div style={{ width: 440 * barO + (t > T.x32 ? Math.sin(t * 20) * 6 : 0), height: 54, borderRadius: 10, background: `linear-gradient(90deg, ${ORANGE}, ${GOLD})`, border: `4px solid ${INK}`, boxShadow: `0 0 40px ${ORANGE}` }} />
              </div>
            ) : null}
          </Abs>
        ) : null}
      </Abs>
      {/* ×32.000 */}
      {t > T.x32 - 0.15 ? (
        <Abs style={{ left: 300, right: 0, top: 700, display: "flex", justifyContent: "center", transform: `scale(${0.3 + 0.7 * pX}) rotate(${(1 - pX) * -25 - 4}deg)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: GOLD, letterSpacing: -4, WebkitTextStroke: `6px ${INK}`, textShadow: `0 0 50px ${ORANGE}, 0 12px 0 ${INK}`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>×{cnt.toLocaleString("es-ES")}</div>
        </Abs>
      ) : null}
      <Burst at={T.x32} x={660} y={800} color={GOLD} r={520} />
      <Sparks at={T.x32} x={660} y={800} color={GOLD} n={20} dist={520} />
    </Abs>
  );
};

// ---------- 4. RETRASO 2: ¿para qué? Linux, red, 5G, IA local ----------
const FEATS: { k: string; label: string; at: () => number; color: string }[] = [
  { k: "tux", label: "Linux", at: () => T.linux, color: YEL },
  { k: "eth", label: "Red ×2", at: () => T.puertos, color: K.teal },
  { k: "wifi", label: "Wi-Fi 6E", at: () => T.wifi, color: "#b38bff" },
  { k: "tower", label: "5G", at: () => T.modem, color: ORANGE },
  { k: "chip", label: "IA local", at: () => T.chipIA, color: GREEN },
];
const Uses: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pQ = sp(T.vale, 180, 12);
  const qOut = ease(t, T.linux - 0.3, 0.3);
  // imagen que cambia: lateral (Linux) → puertos → módulo M.2 → chip IA
  const stages = [
    { from: T.vale + 0.2, to: T.puertos - 0.1, src: "one_side.png", w: 700 },
    { from: T.puertos - 0.1, to: T.modem - 0.1, src: "one_ports.png", w: 760 },
    { from: T.modem - 0.1, to: T.chipIA - 0.1, src: "one_back.png", w: 760 },
  ];
  return (
    <Abs style={{ inset: 0 }}>
      {/* interrogación gigante */}
      {qOut < 1 ? (
        <Abs style={{ left: 0, right: 160, top: 560, display: "flex", justifyContent: "center", transform: `scale(${pQ * (1 - qOut)}) rotate(${Math.sin(t * 3) * 10}deg)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 420, color: GOLD, WebkitTextStroke: `10px ${INK}`, textShadow: `0 0 60px ${ORANGE}` }}>?</div>
        </Abs>
      ) : null}
      {stages.map((s, i) => {
        if (t < s.from - 0.05 || t > s.to + 0.4) return null;
        const pin = sp(s.from, 170, 14);
        const out = ease(t, s.to, 0.3, Easing.in(Easing.cubic));
        return (
          <Abs key={i} style={{ left: 450 - s.w / 2, top: 470, transform: `perspective(1400px) rotateY(${(1 - pin) * 60 + Math.sin(t * 1.3) * 7}deg) translateX(${out * -900}px) scale(${0.5 + 0.5 * pin})`, opacity: clamp01(pin * 2) * (1 - out) }}>
            <Device src={ref(s.src)} w={s.w} glow={0.5} />
            {s.src === "one_side.png" ? (
              <div style={{ position: "absolute", left: s.w * 0.3, top: -170, transform: `scale(${sp(T.linux - 0.05, 230, 11)}) rotate(${Math.sin(t * 3) * 6}deg)` }}>
                <Img src={ref("tux.png")} style={{ width: 200, filter: "drop-shadow(0 16px 20px rgba(0,0,0,0.5))" }} />
              </div>
            ) : null}
            {s.src === "one_ports.png" ? (
              <>
                {[0.73, 0.88].map((fx, k) => (
                  <div key={k} style={{ position: "absolute", left: s.w * fx - 55, top: s.w * 0.548 * 0.6 - 55, width: 110, height: 110, borderRadius: 24, border: `7px solid ${K.teal}`, boxShadow: `0 0 30px ${K.teal}`, transform: `scale(${1 + 0.08 * Math.sin(t * 8 + k)})`, opacity: ease(t, T.puertos + 0.1 * k, 0.2) }} />
                ))}
                {/* ondas wifi */}
                {t > T.wifi - 0.1
                  ? [0, 1, 2].map((k) => {
                      const tt = ((t - T.wifi) * 1.2 + k / 3) % 1;
                      return <div key={k} style={{ position: "absolute", left: s.w * 0.45 - 60 - tt * 260, top: 60 - tt * 260, width: 120 + tt * 520, height: 120 + tt * 520, borderRadius: "50%", border: `8px solid #b38bff`, opacity: 1 - tt }} />;
                    })
                  : null}
              </>
            ) : null}
            {s.src === "one_back.png" ? (
              <div style={{ position: "absolute", left: s.w * 0.4, top: -80, transform: `scale(${sp(T.modem + 0.1, 230, 11)}) rotate(-8deg)` }}>
                <Label bg={ORANGE} size={90}>
                  5G
                </Label>
              </div>
            ) : null}
          </Abs>
        );
      })}
      {/* chip de IA sin internet */}
      {t > T.chipIA - 0.15 ? (
        <Abs style={{ left: 450 - 160, top: 520, transform: `scale(${sp(T.chipIA - 0.1, 200, 12)}) rotate(${Math.sin(t * 2) * 4}deg)` }}>
          <div style={{ position: "relative", width: 320, height: 320 }}>
            <ChipBox size={320} cores={8} lit={1} color={GREEN} label="" />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 130, color: CREAM, textShadow: `0 0 30px ${GREEN}, 0 6px 0 ${INK}` }}>IA</div>
          </div>
          {t > T.sin - 0.1 ? (
            <div style={{ position: "absolute", left: 230, top: -120, transform: `scale(${sp(T.sin, 240, 11)})` }}>
              <Badge size={170} color={CREAM}>
                <Ico k="cloudx" size={110} />
              </Badge>
            </div>
          ) : null}
        </Abs>
      ) : null}
      {/* lista de lo que lleva (lado izquierdo; la mascota está a la derecha) */}
      {FEATS.map((f, i) => (
        <Pop key={f.k} at={f.at() - 0.05} x={70 + 140} y={1050 + i * 118} from={-1} rot={i % 2 ? 3 : -3}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: "6px 22px 6px 8px", boxShadow: `0 12px 26px rgba(0,0,0,0.45), 0 0 0 4px ${f.color}`, transform: "scale(0.9)", transformOrigin: "0 50%" }}>
            <div style={{ width: 76, height: 76, borderRadius: 18, background: f.color, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {f.k === "tux" ? <Img src={ref("tux.png")} style={{ height: 62 }} /> : <Ico k={f.k} size={56} />}
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>{f.label}</div>
          </div>
        </Pop>
      ))}
    </Abs>
  );
};

// ---------- 5. RESPUESTA: del mando a las redes enteras + reservas + ¿antes y después o hype? ----------
const NODES = [
  { k: "router", at: () => T.router, x: 880, y: 560, c: K.teal },
  { k: "shield", at: () => T.vpn, x: 900, y: 1020, c: "#b38bff" },
  { k: "laptop", at: () => T.ordenador, x: 560, y: 1240, c: YEL },
];
const Networks: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pZ = sp(T.esa, 170, 13);
  const zOut = ease(t, T.one3 - 0.2, 0.35);
  const pO = sp(T.one3 - 0.1, 170, 13);
  const cx = 600;
  const cy = 830;
  return (
    <Abs style={{ inset: 0 }}>
      {/* Zero: mandos y tarjetas */}
      {zOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - zOut, transform: `translateY(${-zOut * 300}px) scale(${1 - zOut * 0.3})` }}>
          <Abs style={{ left: 640 - 280, top: 600, transform: `scale(${(0.5 + 0.5 * pZ) * 0.93}) rotate(-5deg)` }}>
            <Photo src={ref("zero_photo.jpg")} w={560} h={347} />
          </Abs>
          <Pop at={T.mandos - 0.05} x={540} y={1150} rot={-8}>
            <Badge size={200} color={YEL}>
              <Ico k="remote" size={130} />
            </Badge>
          </Pop>
          <Pop at={T.tarjetas - 0.05} x={840} y={1150} rot={8}>
            <Badge size={200} color={K.teal}>
              <Ico k="card" size={130} />
            </Badge>
          </Pop>
        </Abs>
      ) : null}
      {/* One: redes enteras */}
      {t > T.one3 - 0.15 ? (
        <Abs style={{ inset: 0 }}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            {NODES.map((n, i) => {
              const p = ease(t, n.at() - 0.1, 0.35);
              if (p <= 0) return null;
              const x2 = cx + (n.x - cx) * p;
              const y2 = cy + (n.y - cy) * p;
              return (
                <g key={i}>
                  <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={n.c} strokeWidth={10} strokeDasharray="22 16" strokeDashoffset={-t * 120} strokeLinecap="round" opacity={0.9} />
                  {p >= 1
                    ? [0, 1].map((k) => {
                        const q = ((t * 0.9 + k * 0.5 + i * 0.2) % 1);
                        return <circle key={k} cx={cx + (n.x - cx) * q} cy={cy + (n.y - cy) * q} r={14} fill={CREAM} stroke={n.c} strokeWidth={6} />;
                      })
                    : null}
                </g>
              );
            })}
            {/* red que se extiende: rejilla de nodos al fondo */}
            {Array.from({ length: 14 }).map((_, i) => {
              const p = ease(t, T.redes + i * 0.05, 0.4);
              const x = 380 + rnd(i + 3) * 660;
              const y = 420 + rnd(i + 17) * 1000;
              return <circle key={`b${i}`} cx={x} cy={y} r={10 * p} fill={K.teal} opacity={0.4 * p} />;
            })}
          </svg>
          <Abs style={{ left: cx - 300, top: cy - 205, transform: `scale(${0.4 + 0.6 * pO}) rotate(${Math.sin(t * 1.5) * 3}deg)` }}>
            <Device src={ref("one_front.png")} w={600} glow={0.6} />
          </Abs>
          {NODES.map((n, i) => (
            <Pop key={n.k} at={n.at() + 0.15} x={n.x} y={n.y} rot={i % 2 ? 6 : -6}>
              <Badge size={170} color={n.c}>
                <Ico k={n.k} size={110} />
              </Badge>
            </Pop>
          ))}
          <Waves x={cx} y={cy} from={T.redes} color={K.teal} />
        </Abs>
      ) : null}
    </Abs>
  );
};
const Waves: React.FC<{ x: number; y: number; from: number; color: string }> = ({ x, y, from, color }) => {
  const { t } = useT();
  if (t < from) return null;
  return (
    <>
      {[0, 1, 2].map((k) => {
        const tt = ((t - from) * 0.8 + k / 3) % 1;
        return <Abs key={k} style={{ left: x - 100 - tt * 400, top: y - 100 - tt * 400, width: 200 + tt * 800, height: 200 + tt * 800, borderRadius: "50%", border: `6px solid ${color}`, opacity: (1 - tt) * 0.5 }} />;
      })}
    </>
  );
};

const Preorder: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pD = sp(T.ahora, 170, 13);
  const pC = sp(T.nov - 0.1, 200, 12);
  const pP = sp(T.precio - 0.1, 220, 11);
  const flipCal = ease(t, T.nov - 0.15, 0.4);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 640 - 330, top: 500, transform: `scale(${0.4 + 0.6 * pD}) rotate(${Math.sin(t * 1.2) * 4}deg)`, opacity: clamp01(pD * 2) }}>
        <Device src={ref("one_front.png")} w={660} glow={0.7} />
      </Abs>
      {/* boca de todos: burbujas */}
      {[0, 1, 2, 3].map((k) => (
        <Pop key={k} at={T.ahora + 0.1 + k * 0.12} x={[420, 900, 460, 880][k]} y={[480, 520, 960, 930][k]} rot={k % 2 ? 8 : -8} until={T.nov - 0.2}>
          <Badge size={120} color={[RED, K.teal, GOLD, RED][k]}>
            <Ico k={k % 2 ? "bubble" : "heart"} size={70} c={CREAM} />
          </Badge>
        </Pop>
      ))}
      {/* calendario 3 NOV */}
      {t > T.nov - 0.2 ? (
        <Abs style={{ left: 420, top: 900, transform: `scale(${pC * 0.85}) rotate(-6deg)` }}>
          <div style={{ width: 300, height: 300, borderRadius: 36, background: CREAM, border: `8px solid ${INK}`, overflow: "hidden", boxShadow: "0 24px 50px rgba(0,0,0,0.5)" }}>
            <div style={{ height: 90, background: RED, borderBottom: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 54, color: CREAM, letterSpacing: 4 }}>NOV</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, fontFamily: SANS, fontWeight: 900, fontSize: 170, color: INK, transform: `rotateX(${(1 - flipCal) * 90}deg)` }}>3</div>
          </div>
        </Abs>
      ) : null}
      {/* etiqueta de precio */}
      {t > T.precio - 0.15 ? (
        <Abs style={{ left: 540, top: 1230, transform: `scale(${0.3 + 0.7 * pP}) rotate(${8 + (1 - pP) * 40}deg)` }}>
          <div style={{ position: "relative", padding: "20px 40px 20px 70px", background: GOLD, border: `8px solid ${INK}`, borderRadius: "24px 70px 70px 24px", boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 60px ${GOLD}88` }}>
            <div style={{ position: "absolute", left: 22, top: "50%", marginTop: -16, width: 32, height: 32, borderRadius: 16, background: "#2f1d5e", border: `5px solid ${INK}` }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: INK, letterSpacing: -3, whiteSpace: "nowrap" }}>379 $</div>
          </div>
        </Abs>
      ) : null}
      <Burst at={T.precio} x={740} y={1320} color={GOLD} />
      <Sparks at={T.precio} x={740} y={1320} color={GOLD} n={16} />
    </Abs>
  );
};

const Verdict: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pO = sp(T.estamos, 170, 13);
  // balanza: se inclina a un lado y al otro
  const tilt = Math.sin((t - T.estamos) * 2.2) * 12 * ease(t, T.antes, 0.5);
  const pA = sp(T.antes - 0.1, 220, 12);
  const pH = sp(T.hype - 0.15, 220, 12);
  const pBar = sp(T.comentarios - 0.4, 200, 15);
  const word = "¿hype o revolución?";
  const typedN = Math.max(0, Math.min(word.length, Math.floor((t - T.comentarios + 0.2) * 22)));
  const cx = 600;
  const by = 840;
  const arm = 270;
  const lx = cx - Math.cos((tilt * Math.PI) / 180) * arm;
  const ly = by - Math.sin((tilt * Math.PI) / 180) * arm;
  const rx = cx + Math.cos((tilt * Math.PI) / 180) * arm;
  const ry = by + Math.sin((tilt * Math.PI) / 180) * arm;
  return (
    <Abs style={{ inset: 0, opacity: clamp01(pO * 2) }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M${cx} ${by} L${cx - 70} ${by + 300} L${cx + 70} ${by + 300} Z`} fill="#2b3245" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={CREAM} strokeWidth={18} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.4} />
        <circle cx={cx} cy={by} r={22} fill={GOLD} stroke={INK} strokeWidth={6} />
      </svg>
      <Abs style={{ left: cx - 210, top: by - 330, transform: `scale(${0.4 + 0.6 * pO}) rotate(${tilt * 0.4}deg)` }}>
        <Device src={ref("one_front.png")} w={420} glow={0.6} />
      </Abs>
      <Abs style={{ left: lx - 190, top: ly + 10, transform: `scale(${pA})` }}>
        <div style={{ width: 380, padding: "18px 0", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 62, lineHeight: 1, color: INK, background: K.teal, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 16px 34px rgba(0,0,0,0.5), 0 0 50px ${K.teal}` }}>
          ANTES Y<br />DESPUÉS
        </div>
      </Abs>
      <Abs style={{ left: rx - 150, top: ry + 10, transform: `scale(${pH})` }}>
        <div style={{ width: 300, padding: "36px 0", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 80, lineHeight: 1, color: CREAM, background: RED, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 16px 34px rgba(0,0,0,0.5), 0 0 50px ${RED}` }}>HYPE</div>
      </Abs>
      {/* barra de comentario */}
      {t > T.comentarios - 0.45 ? (
        <Abs style={{ left: 400, top: 1210, width: 640, transform: `translateY(${(1 - pBar) * 500}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#fff", border: `6px solid ${INK}`, borderRadius: 60, padding: "14px 20px", boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 0 6px ${K.teal}` }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: "linear-gradient(135deg, #feda75, #d62976, #4f5bd5)" }} />
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>
              {word.slice(0, typedN)}
              <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: "#3897f0" }}>|</span>
            </div>
          </div>
        </Abs>
      ) : null}
    </Abs>
  );
};

const Answer: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Seg from={T.esa - 0.1} to={T.ahora - 0.15} dir={1}>
        <Networks />
      </Seg>
      <Seg from={T.ahora - 0.15} to={T.estamos - 0.15} dir={-1}>
        <Preorder />
      </Seg>
      <Seg from={T.estamos - 0.15} to={DURATION + 5} dir={1}>
        <Verdict />
      </Seg>
      {t < 0 ? null : null}
    </>
  );
};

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
      <Hype />
    </Seg>
    <Seg from={CUTS[1]} to={CUTS[2]} dir={1}>
      <Power />
    </Seg>
    <Seg from={CUTS[2]} to={CUTS[3]} dir={-1}>
      <Uses />
    </Seg>
    <Seg from={CUTS[3]} to={CUTS[4]} dir={1}>
      <Answer />
    </Seg>
    <Seg from={CUTS[4]} to={DURATION + 5} dir={-1}>
      <Outro />
    </Seg>
  </>
);

export const FlipperReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.15), clamp01((DURATION + 0.4 - t) / 0.4));
  const flashes = [...CUTS, T.aparato, T.nfc, T.infra, T.radio, T.pues, T.marca, T.mhz, T.ghz, T.gigas, T.x32, T.linux, T.puertos, T.modem, T.chipIA, T.one3, T.nov, T.precio, T.antes, T.hype];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.08) / 0.16), 0);
  const shakeAt = [T.aparato, T.pues, T.x32, T.precio, T.hype].find((s) => t > s && t < s + 0.45);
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/flipper.wav")} />}
    </AbsoluteFill>
  );
};
