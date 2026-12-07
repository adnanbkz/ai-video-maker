// Vídeo: por qué todos los laboratorios de IA se van a Zúrich (2026-10-27). Recreación de un reel de referencia
// (presentador dibujado abajo, tarjetas en el centro, frase karaoke arriba) en el estilo del canal: la mascota es el
// presentador, fondo de atardecer con ciudad desenfocada, grano y brillos. Voz generada con MiniMax.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../zurich.timing.json";
import envJson from "../zurich.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

// A("palabra|alternativa", n): inicio de la n-ésima vez que se dice. Si Whisper la escribe distinto, se usa `fb`.
const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  if (hits[n]) return hits[n].start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const C = {
  ink: "#141826",
  card: "#FFFDF8",
  sub: "rgba(20,24,38,0.5)",
  text: "#FFF8EC",
  amber: "#FFB547",
  red: "#FF5C6C",
  blue: "#3D7BFF",
};

// ---------- fondo: atardecer morado → ámbar, ciudad desenfocada con ventanas cálidas, bokeh, grano ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const BUILDINGS = Array.from({ length: 22 }).map((_, i) => {
  const w = 60 + rnd(i) * 90;
  const h = 180 + rnd(i + 50) * 420;
  return { x: i * 52 - 60 + rnd(i + 9) * 20, w, h, far: i % 2 === 0 };
});
const BOKEH = Array.from({ length: 26 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 700 + rnd(i + 70) * 1100, r: 18 + rnd(i + 40) * 60, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const Skyline: React.FC<{ far?: boolean; t: number }> = ({ far, t }) => {
  const H = 1920;
  const base = far ? 1360 : 1520;
  return (
    <svg width={1080} height={H} style={{ position: "absolute", left: 0, top: 0, filter: `blur(${far ? 9 : 5}px)`, transform: `translateX(${Math.sin(t * 0.12) * (far ? 10 : 18)}px)` }}>
      {BUILDINGS.filter((b) => b.far === !!far).map((b, i) => {
        const h = b.h * (far ? 1.1 : 0.8);
        const top = base - h;
        const cols = Math.floor(b.w / 22);
        const rows = Math.floor(h / 34);
        return (
          <g key={i}>
            <rect x={b.x} y={top} width={b.w} height={H - top} fill={far ? "#3b1f4f" : "#25142f"} />
            {Array.from({ length: rows * cols }).map((_, k) => {
              const on = rnd(i * 97 + k + (far ? 500 : 0)) > 0.62;
              if (!on) return null;
              const cx = b.x + 8 + (k % cols) * 22;
              const cy = top + 14 + Math.floor(k / cols) * 34;
              return <rect key={k} x={cx} y={cy} width={10} height={14} rx={2} fill={far ? "#ffb86b" : "#ffc77a"} opacity={far ? 0.5 : 0.75} />;
            })}
          </g>
        );
      })}
    </svg>
  );
};

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1d1035 0%, #3a1a55 30%, #7a2f62 55%, #c8584a 78%, #f0a04a 100%)" }}>
      {/* sol bajo, cálido */}
      <div style={{ position: "absolute", left: 540 - 520, top: 1180 - 520, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,196,120,0.55) 0%, rgba(255,140,90,0.18) 35%, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 140, top: 300 + Math.cos(t * 0.3) * 100, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}22 0%, transparent 60%)` }} />
      <Skyline far t={t} />
      <Skyline t={t} />
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 20,
            top: b.y - b.r - ((t * 12 + b.ph * 40) % 200),
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,214,150,0.35), transparent 70%)",
            opacity: 0.4 + 0.3 * Math.sin(t * 1.3 + b.ph),
          }}
        />
      ))}
      {/* niebla cálida a ras de suelo, para que la mascota destaque */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, height: 670, background: "linear-gradient(180deg, transparent, rgba(255,170,100,0.25) 50%, rgba(60,20,50,0.55))" }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota presentadora (abajo, como el presentador de la referencia) ----------
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};
type G = keyof typeof GEST;
// gesto según el momento del guion
const GESTS: [string, G, number?][] = [
  ["sabías", "explain"],
  ["openai", "point"],
  ["no", "shrug"],
  ["zurich", "point"],
  ["por", "shrug"],
  ["universidades", "explain"],
  ["según", "point"],
  ["llegó", "explain"],
  ["finales", "point"],
  ["anthropic", "explain", 1],
  ["además", "cheer"],
  ["una", "point", 1],
  ["amazon", "cheer"],
  ["círculo", "explain"],
  ["incluso", "point"],
  ["crees", "shrug"],
  ["sígueme", "wave"],
];
const GT = GESTS.map(([w, g, n]) => ({ at: A(w, n ?? 0, -1), g })).filter((x) => x.at >= 0);
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.56;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.2], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1565, width: 520, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(30,10,30,0.55), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1600 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- frase karaoke arriba (como la referencia): dichas en crema, siguientes tenues, clave en caja ----------
const KEY = new Set(
  [
    "openai", "anthropic", "google", "apple", "microsoft", "meta", "zurich", "450.000", "universidades", "eth", "epfl", "top", "10", "horas",
    "stanford", "suiza", "habitante", "2004", "ingenieros", "deepmind", "46", "record", "rivr", "river", "amazon", "circulo", "talento",
    "apertus", "nvidia", "europa", "sigueme", "san", "francisco", "empresas", "patas", "ruedas", "tres",
  ].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 24 || cur.length >= 4)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const TopPhrase: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 330, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 18, rowGap: 6, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w === "noticiasde.ia" ? w.w : w.w.replace(/[,.:]+$/, "");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 800 : 600,
              fontSize: 64,
              letterSpacing: -1,
              color: said ? C.text : "rgba(255,248,236,0.42)",
              padding: key ? "0 12px" : 0,
              borderRadius: 12,
              background: key && said ? "rgba(20,211,214,0.22)" : "transparent",
              boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
              textShadow: said ? "0 0 30px rgba(255,180,90,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "0 4px 18px rgba(0,0,0,0.4)",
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

// ---------- piezas ----------
const Card: React.FC<{ at: number; x: number; y: number; w: number; h?: number; children: React.ReactNode; rot?: number; glow?: string; dim?: number }> = ({ at, x, y, w, h, children, rot = 0, glow, dim = 0 }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 170, 14);
  const o = ease(t, at, 0.2);
  return (
    <Abs
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        background: C.card,
        borderRadius: 28,
        padding: "22px 28px",
        boxSizing: "border-box",
        boxShadow: `0 30px 80px rgba(30,8,40,0.55), 0 0 0 1px rgba(255,255,255,0.4) inset${glow ? `, 0 0 0 4px ${glow}, 0 0 60px ${glow}99` : ""}`,
        opacity: o * (1 - dim * 0.55),
        transform: `translateY(${(1 - p) * 70}px) scale(${(0.85 + 0.15 * p) * (1 - dim * 0.06)}) rotate(${rot}deg)`,
        filter: o < 0.99 ? `blur(${(1 - o) * 10}px)` : dim > 0.01 ? `blur(${dim * 3}px)` : undefined,
      }}
    >
      {children}
    </Abs>
  );
};
const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 20, color = C.sub, style }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 2, color, textTransform: "uppercase", ...style }}>{children}</div>
);
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 44, color = C.ink }) => (
  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color, letterSpacing: -size * 0.02, lineHeight: 1.05 }}>{children}</div>
);
const Source: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = 1170 }) => (
  <Abs style={{ left: 60, top: y, fontFamily: MONO, fontSize: 18, color: "rgba(255,248,236,0.55)", letterSpacing: 1 }}>{children}</Abs>
);

// logos simplificados (solo para identificar, sin marcas registradas copiadas)
const LOGO: Record<string, { bg: string; fg: string; txt: string }> = {
  OpenAI: { bg: "#10151c", fg: "#fff", txt: "OpenAI" },
  Anthropic: { bg: "#d97757", fg: "#1a1410", txt: "Anthropic" },
  Google: { bg: "#ffffff", fg: "#4285F4", txt: "Google" },
  Apple: { bg: "#e8e8ec", fg: "#111", txt: "Apple" },
  Microsoft: { bg: "#ffffff", fg: "#5e5e5e", txt: "Microsoft" },
  Meta: { bg: "#0866FF", fg: "#fff", txt: "Meta" },
  DeepMind: { bg: "#ffffff", fg: "#1a73e8", txt: "DeepMind" },
  Amazon: { bg: "#FF9900", fg: "#131921", txt: "Amazon" },
  Nvidia: { bg: "#76B900", fg: "#0b0b0b", txt: "NVIDIA" },
};
const Mark: React.FC<{ name: keyof typeof LOGO; size?: number }> = ({ name, size = 26 }) => {
  const l = LOGO[name];
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: `${size * 0.35}px ${size * 0.6}px`, borderRadius: size * 0.6, background: l.bg, boxShadow: "0 8px 22px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.08)" }}>
      {name === "Microsoft" ? (
        <svg width={size} height={size} viewBox="0 0 20 20">
          <rect x={0} y={0} width={9} height={9} fill="#F25022" />
          <rect x={11} y={0} width={9} height={9} fill="#7FBA00" />
          <rect x={0} y={11} width={9} height={9} fill="#00A4EF" />
          <rect x={11} y={11} width={9} height={9} fill="#FFB900" />
        </svg>
      ) : null}
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color: l.fg, letterSpacing: -0.5 }}>{l.txt}</span>
    </div>
  );
};

const Pin: React.FC<{ at: number; x: number; y: number; name: keyof typeof LOGO; glow?: number }> = ({ at, x, y, name, glow = 0 }) => {
  const sp = useSp();
  const p = sp(at, 220, 12);
  if (p < 0.01) return null;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(-50%, -100%) translateY(${(1 - p) * -80}px) scale(${p})`, transformOrigin: "bottom center", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ filter: glow ? `drop-shadow(0 0 ${18 * glow}px ${K.teal})` : undefined }}>
        <Mark name={name} size={24} />
      </div>
      <div style={{ width: 3, height: 26, background: "rgba(255,255,255,0.85)" }} />
      <div style={{ width: 12, height: 12, borderRadius: 6, background: "#fff", boxShadow: "0 0 12px #fff" }} />
    </Abs>
  );
};

// mapa ilustrado de Zúrich en perspectiva (lago, relieve, ciudad)
const MapPlane: React.FC<{ at: number; children?: React.ReactNode; tilt?: number; label?: boolean }> = ({ at, children, tilt = 40, label = true }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 140, 15);
  return (
    <Abs style={{ left: 90, top: 560, width: 900, height: 600, perspective: 1300 }}>
      <div
        style={{
          width: 900,
          height: 600,
          transform: `rotateX(${tilt}deg) rotateZ(${-4 + Math.sin(t * 0.25) * 2}deg) scale(${0.8 + 0.2 * p}) translateY(${(1 - p) * 120}px)`,
          opacity: clamp01(p * 2),
          borderRadius: 30,
          overflow: "hidden",
          boxShadow: "0 60px 120px rgba(20,6,30,0.7), 0 0 0 2px rgba(255,220,170,0.35)",
          position: "relative",
        }}
      >
        <svg width={900} height={600} viewBox="0 0 900 600">
          <defs>
            <radialGradient id="land" cx="40%" cy="40%" r="80%">
              <stop offset="0%" stopColor="#5d6b45" />
              <stop offset="60%" stopColor="#3f4a33" />
              <stop offset="100%" stopColor="#2a2f24" />
            </radialGradient>
            <linearGradient id="lake" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3a7bd5" />
              <stop offset="100%" stopColor="#1d3f7a" />
            </linearGradient>
          </defs>
          <rect width={900} height={600} fill="url(#land)" />
          {Array.from({ length: 70 }).map((_, i) => (
            <ellipse key={i} cx={rnd(i + 200) * 900} cy={rnd(i + 300) * 600} rx={20 + rnd(i + 400) * 70} ry={10 + rnd(i + 500) * 30} fill={i % 3 ? "#6f7a52" : "#2f3727"} opacity={0.35} />
          ))}
          {/* ríos y carreteras */}
          <path d="M 0 180 C 200 200 260 240 330 250" stroke="#9fb7d8" strokeWidth={5} fill="none" opacity={0.6} />
          <path d="M 330 250 C 400 120 600 80 900 60" stroke="#e8d8b8" strokeWidth={3} fill="none" opacity={0.45} />
          <path d="M 120 600 C 220 420 300 320 330 255" stroke="#e8d8b8" strokeWidth={3} fill="none" opacity={0.45} />
          {/* lago de Zúrich */}
          <path d="M 330 255 C 380 270 430 300 500 330 C 580 365 660 400 760 470 C 800 500 840 540 880 600 L 860 600 C 800 540 740 500 680 470 C 600 430 520 400 450 360 C 400 330 350 300 325 268 Z" fill="url(#lake)" />
          {/* ciudad */}
          {Array.from({ length: 60 }).map((_, i) => (
            <rect key={i} x={250 + rnd(i + 600) * 120} y={190 + rnd(i + 700) * 90} width={6 + rnd(i) * 8} height={6 + rnd(i + 1) * 8} fill="#d9cbb0" opacity={0.55} />
          ))}
        </svg>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,190,120,0.18), transparent 50%, rgba(40,10,40,0.35))" }} />
        {label ? (
          <>
            <Abs style={{ left: 205, top: 285, fontFamily: MONO, fontSize: 20, fontWeight: 700, color: "#fff", letterSpacing: 3, textShadow: "0 2px 8px #000" }}>ZÚRICH</Abs>
            <Abs style={{ left: 600, top: 380, fontFamily: MONO, fontSize: 16, color: "rgba(255,255,255,0.75)", letterSpacing: 3, textShadow: "0 2px 8px #000" }}>LAGO DE ZÚRICH</Abs>
          </>
        ) : null}
      </div>
      {children}
    </Abs>
  );
};

// pestañas de las 3 piezas de la "máquina"
const Tabs: React.FC<{ at: number; active: number }> = ({ at, active }) => {
  const sp = useSp();
  const p = sp(at);
  const labels = ["TALENTO", "LABS", "STARTUPS"];
  return (
    <Abs style={{ top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * -30}px)` }}>
      <div style={{ display: "flex", gap: 10, padding: 10, borderRadius: 20, background: "rgba(25,12,40,0.6)", border: "1px solid rgba(255,255,255,0.15)", boxShadow: "0 12px 40px rgba(0,0,0,0.35)" }}>
        {labels.map((l, i) => (
          <div
            key={l}
            style={{
              width: 190,
              padding: "12px 0",
              textAlign: "center",
              borderRadius: 13,
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: 2,
              color: i === active ? "#08131a" : "rgba(255,248,236,0.55)",
              background: i === active ? K.teal : "rgba(255,255,255,0.08)",
              boxShadow: i === active ? `0 0 30px ${K.teal}88` : "none",
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </Abs>
  );
};

const Counter: React.FC<{ at: number; to: number; dur?: number; size?: number; color?: string; sep?: string }> = ({ at, to, dur = 1, size = 140, color = C.text, sep = "." }) => {
  const { t } = useT();
  const v = Math.round(to * ease(t, at, dur, Easing.out(Easing.quad)));
  const s = v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -size * 0.04, textShadow: "0 0 50px rgba(255,180,90,0.5), 0 10px 30px rgba(0,0,0,0.4)", fontVariantNumeric: "tabular-nums" }}>{s}</span>;
};

const Stamp: React.FC<{ at: number; x: number; y: number; label: string; color?: string; rot?: number; size?: number }> = ({ at, x, y, label, color = C.red, rot = -8, size = 40 }) => {
  const sp = useSp();
  const p = sp(at, 260, 12);
  if (p < 0.01) return null;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2 - p})`, opacity: clamp01(p * 2) }}>
      <div style={{ border: `5px solid ${color}`, color, padding: "6px 18px", borderRadius: 12, fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: 3, background: "rgba(255,253,248,0.92)", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>{label}</div>
    </Abs>
  );
};

const Person: React.FC<{ at: number; x: number; y: number; color?: string; s?: number }> = ({ at, x, y, color = "#fff", s = 1 }) => {
  const sp = useSp();
  const p = sp(at, 240, 12);
  return (
    <Abs style={{ left: x, top: y, transform: `translate(-50%, 0) scale(${p * s})`, transformOrigin: "bottom center" }}>
      <svg width={70} height={90} viewBox="0 0 70 90">
        <circle cx={35} cy={22} r={18} fill={color} />
        <path d="M 4 90 C 4 55 66 55 66 90 Z" fill={color} />
      </svg>
    </Abs>
  );
};

// ---------- escenas ----------
// 1. Gancho: mapa de Zúrich y los logos cayendo como chinchetas
const PINS: [keyof typeof LOGO, number, number][] = [
  ["OpenAI", 250, 120],
  ["Anthropic", 430, 70],
  ["Google", 300, 260],
  ["Apple", 600, 130],
  ["Microsoft", 520, 270],
  ["Meta", 730, 220],
];
const S1: React.FC = () => (
  <AbsoluteFill>
    <MapPlane at={0}>
      {PINS.map(([n, x, y]) => (
        <Pin key={n} at={A(n) - 0.05} x={x} y={y} name={n} />
      ))}
    </MapPlane>
    <Burst at={A("Meta") + 0.1} x={540} y={800} color={K.amber} r={420} />
  </AbsoluteFill>
);

// 2. No es San Francisco: es Zúrich, 450.000 habitantes
const S2: React.FC = () => {
  const { t } = useT();
  const t0 = A("no");
  const tz = A("zúrich|zurich", 0, t0 + 1.2);
  const cross = ease(t, A("francisco", 0, t0 + 0.6) + 0.15, 0.3);
  const swap = ease(t, tz - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", opacity: 1 - swap * 0.75, transform: `translateY(${-swap * 60}px) scale(${1 - swap * 0.3})` }}>
        <Card at={t0} x={0} y={0} w={620} rot={-3}>
          <Mono>EE. UU. · CALIFORNIA</Mono>
          <Big size={64}>San Francisco</Big>
        </Card>
      </Abs>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={250} y1={640} x2={250 + 580 * cross} y2={640 + 120 * cross} stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={1 - swap * 0.7} />
      </svg>
      {t > tz - 0.15 ? (
        <>
          <Card at={tz - 0.1} x={110} y={580} w={860} glow={K.teal}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <Big size={78}>Zúrich</Big>
              <Mono>SUIZA</Mono>
            </div>
            <div style={{ marginTop: 12, height: 290, borderRadius: 18, overflow: "hidden" }}>
              <Img src={staticFile("refs/zurich_altstadt.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.04 * clamp01((t - tz) / 4)})` }} />
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
              <Counter at={A("solo", 0, tz + 0.8)} to={450000} dur={1.1} size={96} color={C.ink} />
              <Mono size={22}>HABITANTES</Mono>
            </div>
          </Card>
          <Burst at={tz} x={540} y={830} color={K.teal} r={360} />
        </>
      ) : null}
      <Source>Población: Stadt Zürich, 2025 · Foto: Wikimedia Commons (CC BY-SA)</Source>
    </AbsoluteFill>
  );
};

// 3. ¿Por qué? No van a por la ciudad
const S3: React.FC = () => {
  const { t } = useT();
  const t0 = A("por");
  const tc = A("ciudad", 2, t0 + 1.6);
  const cross = ease(t, tc + 0.1, 0.3);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 0, right: 0, top: 540, textAlign: "center", opacity: 1 - ease(t, tc - 0.3, 0.3) }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 420, color: C.text, textShadow: `0 0 80px ${C.amber}aa` }}>?</span>
      </Abs>
      {t > tc - 0.35 ? (
        <Abs style={{ left: 0, right: 0, top: 620, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", transform: `scale(${0.8 + 0.2 * ease(t, tc - 0.35, 0.35)})` }}>
            <svg width={560} height={420} viewBox="0 0 560 420">
              <path d="M 280 120 L 540 250 L 280 380 L 20 250 Z" fill="rgba(255,253,248,0.9)" />
              {[
                [200, 220, 90],
                [270, 190, 140],
                [340, 230, 70],
                [240, 270, 60],
                [320, 290, 110],
              ].map(([x, y, h], i) => (
                <g key={i}>
                  <path d={`M ${x} ${y} l 40 20 l 0 ${-h} l -40 -20 Z`} fill="#e8e1d6" />
                  <path d={`M ${x + 40} ${y + 20} l 40 -20 l 0 ${-h} l -40 20 Z`} fill="#cfc6b8" />
                  <path d={`M ${x} ${y - h} l 40 20 l 40 -20 l -40 -20 Z`} fill="#ffffff" />
                </g>
              ))}
            </svg>
            <Abs style={{ left: 0, right: 0, top: 30, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.text }}>LA CIUDAD</Abs>
            <Abs style={{ left: 120, right: 120, top: 50, height: 6, background: C.red, transform: `scaleX(${cross})`, transformOrigin: "left", borderRadius: 3 }} />
          </div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. Talento: ETH (top 10) y EPFL, a dos horas en tren
const S4: React.FC = () => {
  const { t } = useT();
  const t0 = A("universidades");
  const tEth = A("eth", 0, t0 + 0.8);
  const tEpfl = A("epfl", 0, A("lausana", 0, tEth + 1.8) - 0.5);
  const tTrain = A("horas", 0, tEpfl + 1.2);
  const tr = ease(t, tTrain - 0.3, 1.4, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Tabs at={t0} active={0} />
      <Card at={tEth - 0.05} x={70} y={650} w={460}>
        <Mono>UNIVERSIDAD · ZÚRICH</Mono>
        <Big size={58}>ETH Zürich</Big>
        <div style={{ marginTop: 10, height: 120, borderRadius: 14, overflow: "hidden" }}>
          <Img src={staticFile("refs/eth_zurich.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%" }} />
        </div>
        <div style={{ marginTop: 12, display: "inline-block", padding: "6px 14px", borderRadius: 10, background: C.blue, color: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 22, letterSpacing: 2, opacity: ease(t, A("top", 0, tEth + 0.6) - 0.05, 0.2) }}>TOP 10 MUNDIAL</div>
      </Card>
      <Card at={tEpfl - 0.05} x={550} y={700} w={460}>
        <Mono>UNIVERSIDAD · LAUSANA</Mono>
        <Big size={58} color="#d42b2b">EPFL</Big>
      </Card>
      {t > tTrain - 0.4 ? (
        <Card at={tTrain - 0.4} x={110} y={975} w={860}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: C.ink }}>2</span>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.ink }}>h</span>
            <span style={{ fontFamily: MONO, fontSize: 22, color: C.sub, marginLeft: 16 }}>EN TREN</span>
          </div>
          <div style={{ position: "relative", height: 70, marginTop: 6 }}>
            <div style={{ position: "absolute", left: 20, right: 20, top: 28, height: 8, borderRadius: 4, background: "#e6e1d8" }} />
            <div style={{ position: "absolute", left: 20, width: `${tr * 92}%`, top: 28, height: 8, borderRadius: 4, background: C.red }} />
            <div style={{ position: "absolute", left: `calc(${4 + tr * 86}% - 30px)`, top: 14, width: 64, height: 36, borderRadius: 18, background: C.red, boxShadow: "0 6px 16px rgba(212,43,43,0.5)" }} />
            <div style={{ position: "absolute", left: 6, top: 22, width: 20, height: 20, borderRadius: 10, border: `4px solid ${C.ink}`, background: "#fff" }} />
            <div style={{ position: "absolute", right: 6, top: 22, width: 20, height: 20, borderRadius: 10, border: `4px solid ${C.ink}`, background: "#fff" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Mono size={20} color={C.ink}>LAUSANA · EPFL</Mono>
            <Mono size={20} color={C.ink}>ZÚRICH · ETH</Mono>
          </div>
        </Card>
      ) : null}
      <Source y={1235}>QS World University Rankings 2026 · SBB · Foto ETH: Wikimedia Commons</Source>
    </AbsoluteFill>
  );
};

// 5. Stanford AI Index 2026: investigadores de IA por cada 100.000 habitantes
const BARS: [string, number][] = [
  ["Suiza", 110.5],
  ["Singapur", 109.5],
  ["Suecia", 80.6],
  ["Estados Unidos", 64.8],
];
const S5: React.FC = () => {
  const { t } = useT();
  const t0 = A("según");
  const tb = A("investigadores", 0, t0 + 1.5);
  const tw = A("país", 0, tb + 2);
  return (
    <AbsoluteFill>
      <Tabs at={t0 - 0.2} active={0} />
      <Card at={t0} x={80} y={640} w={920}>
        <Mono>STANFORD AI INDEX 2026</Mono>
        <Big size={40}>Investigadores de IA por cada 100.000 habitantes</Big>
        <div style={{ marginTop: 22 }}>
          {BARS.map(([n, v], i) => {
            const p = ease(t, tb - 0.2 + i * 0.12, 0.8);
            const win = i === 0 && t > tw - 0.2;
            return (
              <div key={n} style={{ marginBottom: 16, padding: win ? "8px 10px" : "8px 0", borderRadius: 12, boxShadow: win ? `inset 0 0 0 3px ${K.teal}` : "none", background: win ? "rgba(20,211,214,0.1)" : "transparent" }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.ink }}>{n}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ height: 22, width: `${(v / 115) * 78 * p}%`, borderRadius: 11, background: i === 0 ? C.blue : "#c9c3ba" }} />
                  <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.ink, opacity: p }}>{v.toFixed(1).replace(".", ",")}</span>
                  {win ? <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 20, background: C.ink, color: "#fff", padding: "2px 10px", borderRadius: 8 }}>#1</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <Sparks at={tw} x={540} y={800} color={K.teal} />
      <Source>Fuente: Stanford HAI, AI Index 2026</Source>
    </AbsoluteFill>
  );
};

// 6. Labs: Google llegó en 2004 con dos ingenieros; hoy su mayor centro fuera de EE. UU.
const S6: React.FC = () => {
  const { t } = useT();
  const t0 = A("google", 1);
  const ti = A("ingenieros", 0, t0 + 1.5);
  const tm = A("mayor", 0, ti + 1);
  const grow = ease(t, tm - 0.3, 1);
  return (
    <AbsoluteFill>
      <Tabs at={t0 - 0.2} active={1} />
      <Card at={t0} x={190} y={640} w={700}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <Mark name="Google" size={34} />
            <Mono style={{ marginTop: 10 }}>ZÚRICH · DESDE</Mono>
          </div>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.ink, opacity: ease(t, A("2004", 0, t0 + 0.6) - 0.1, 0.25) }}>2004</span>
        </div>
      </Card>
      <Abs style={{ left: 0, right: 0, top: 880, height: 300, opacity: 1 - grow }}>
        <Person at={ti - 0.1} x={470} y={0} />
        <Person at={ti + 0.05} x={610} y={0} />
        <Abs style={{ left: 0, right: 0, top: 110, textAlign: "center" }}>
          <Mono color="rgba(255,248,236,0.8)" size={22}>2 INGENIEROS</Mono>
        </Abs>
      </Abs>
      {t > tm - 0.35 ? (
        <Abs style={{ left: 540 - 130, top: 1150 - 300 * grow, transform: `scale(${0.5 + 0.5 * grow})`, transformOrigin: "bottom center" }}>
          <svg width={260} height={300} viewBox="0 0 260 300">
            <path d="M 30 80 L 130 40 L 230 80 L 230 300 L 30 300 Z" fill="#2b1838" />
            <path d="M 130 40 L 230 80 L 230 300 L 130 300 Z" fill="#1d1028" />
            {Array.from({ length: 48 }).map((_, k) => (
              <rect key={k} x={44 + (k % 8) * 23} y={100 + Math.floor(k / 8) * 32} width={12} height={18} fill="#ffc77a" opacity={rnd(k + 900) > 0.3 ? 0.9 : 0.25} />
            ))}
          </svg>
        </Abs>
      ) : null}
      {t > tm ? (
        <Abs style={{ left: 0, right: 0, top: 800, textAlign: "center" }}>
          <In2 at={tm + 0.2}>
            <Mono color={C.text} size={24}>SU MAYOR CENTRO FUERA DE EE. UU.</Mono>
          </In2>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};
const In2: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const { t } = useT();
  const o = ease(t, at, 0.3);
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>;
};

// 7. Labs: OpenAI ficha a tres de DeepMind (finales 2024) y Anthropic, dirigida por otro ex de DeepMind
const S7: React.FC = () => {
  const { t } = useT();
  const t0 = A("finales");
  const to = A("openai", 1, t0 + 0.8);
  const t3 = A("tres", 0, to + 1);
  const td = A("deepmind", 0, t3 + 1);
  const ta = A("anthropic", 1, td + 1);
  const tx = A("deepmind", 1, ta + 1.5);
  const flow = ease(t, td - 0.2, 0.9);
  const flow2 = ease(t, tx - 0.2, 0.9);
  return (
    <AbsoluteFill>
      <Tabs at={t0 - 0.2} active={1} />
      <Abs style={{ left: 0, right: 0, top: 600, textAlign: "center" }}>
        <Mono color="rgba(255,248,236,0.8)" size={24}>FINALES DE 2024</Mono>
      </Abs>
      <Card at={td - 0.1} x={70} y={800} w={400} glow={t > td ? K.teal : undefined}>
        <Mark name="DeepMind" size={30} />
        <Mono style={{ marginTop: 10 }}>GOOGLE · ZÚRICH</Mono>
      </Card>
      <Card at={to - 0.05} x={560} y={660} w={440}>
        <Mark name="OpenAI" size={30} />
        <Mono style={{ marginTop: 10 }}>OFICINA ZÚRICH · DIC 2024</Mono>
      </Card>
      {[0, 1, 2].map((i) => {
        const p = clamp01(flow * 1.4 - i * 0.2);
        return t > td - 0.2 ? (
          <Abs key={i} style={{ left: 330 + 330 * p, top: 820 - 110 * p + i * 40, opacity: p > 0 && p < 1 ? 1 : p >= 1 ? 0.9 : 0 }}>
            <svg width={40} height={52} viewBox="0 0 70 90">
              <circle cx={35} cy={22} r={18} fill={K.teal} />
              <path d="M 4 90 C 4 55 66 55 66 90 Z" fill={K.teal} />
            </svg>
          </Abs>
        ) : null;
      })}
      {t > t3 - 0.1 ? (
        <Abs style={{ left: 600, top: 870 }}>
          <In2 at={t3 - 0.1}>
            <Mono color={C.text} size={22}>3 INVESTIGADORES</Mono>
          </In2>
        </Abs>
      ) : null}
      {t > ta - 0.2 ? (
        <Card at={ta - 0.1} x={560} y={960} w={440}>
          <Mark name="Anthropic" size={30} />
          <Mono style={{ marginTop: 10 }}>OFICINA ZÚRICH · 2025</Mono>
          <div style={{ marginTop: 10, display: "inline-block", padding: "4px 12px", borderRadius: 8, background: C.blue, color: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 18, letterSpacing: 1, opacity: flow2 }}>DIRIGIDA POR UN EX-DEEPMIND</div>
        </Card>
      ) : null}
      {t > tx - 0.2 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M 470 900 C 520 960 540 1000 560 1030" stroke={K.teal} strokeWidth={5} fill="none" strokeDasharray="12 10" strokeDashoffset={-t * 40} opacity={flow2} />
        </svg>
      ) : null}
      <Source>Fuentes: Euronews, Reuters (2024–2025)</Source>
    </AbsoluteFill>
  );
};

// 8. Startups: 46 empresas en 2025, récord
const S8: React.FC = () => {
  const { t } = useT();
  const t0 = A("además");
  const tl = A("lanzó", 0, t0 + 0.6);
  const tr = A("récord|record", 0, tl + 2);
  const n = Math.round(46 * ease(t, tl, 1.2));
  return (
    <AbsoluteFill>
      <Tabs at={t0 - 0.2} active={2} />
      <Abs style={{ left: 0, right: 0, top: 620, textAlign: "center" }}>
        <Mono color="rgba(255,248,236,0.8)" size={24}>ETH ZÚRICH · 2025</Mono>
        <Counter at={tl} to={46} dur={1.2} size={200} />
        <Mono color="rgba(255,248,236,0.8)" size={24}>EMPRESAS NUEVAS</Mono>
      </Abs>
      <Abs style={{ left: 540 - 330, top: 940, width: 660, display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 10 }}>
        {Array.from({ length: 48 }).map((_, i) => (
          <div key={i} style={{ height: 42, borderRadius: 8, background: i < n ? (rnd(i + 33) > 0.72 ? K.teal : "rgba(255,253,248,0.92)") : "rgba(255,255,255,0.12)", boxShadow: i < n ? "0 4px 12px rgba(0,0,0,0.25)" : "none", opacity: i >= 46 ? 0 : 1 }} />
        ))}
      </Abs>
      <Stamp at={tr - 0.05} x={800} y={690} label="RÉCORD" />
      <Source y={1180}>Fuente: ETH Zürich, 24 spin-offs + 22 start-ups (2025)</Source>
    </AbsoluteFill>
  );
};

// 9. Rivr: robot con patas y ruedas, comprado por Amazon
const Robot: React.FC<{ t: number }> = ({ t }) => {
  const step = Math.sin(t * 8) * 8;
  return (
    <svg width={420} height={260} viewBox="0 0 420 260">
      <ellipse cx={210} cy={245} rx={170} ry={12} fill="rgba(0,0,0,0.18)" />
      <rect x={130} y={20} width={160} height={70} rx={8} fill="#c8955a" />
      <rect x={130} y={48} width={160} height={6} fill="#a87a45" />
      <rect x={80} y={90} width={260} height={70} rx={30} fill="#1d222c" />
      <circle cx={330} cy={115} r={9} fill={K.teal} />
      {[110, 310].map((x, i) => (
        <g key={x} transform={`rotate(${(i ? -1 : 1) * step} ${x} 150)`}>
          <path d={`M ${x} 150 L ${x + (i ? 25 : -25)} 195 L ${x} 228`} stroke="#1d222c" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={x} cy={228} r={18} fill="#2c3240" stroke="#fff" strokeWidth={4} />
        </g>
      ))}
    </svg>
  );
};
const S9: React.FC = () => {
  const { t } = useT();
  const t0 = A("una", 1);
  const tam = A("amazon", 0, t0 + 3);
  const tp = A("patas", 0, t0 + 1.4);
  return (
    <AbsoluteFill>
      <Tabs at={t0 - 0.2} active={2} />
      <Card at={t0} x={150} y={640} w={780}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <Big size={52}>Rivr</Big>
            <Mono>SPIN-OFF DE LA ETH · ROBOTS DE REPARTO</Mono>
          </div>
          {t > tam - 0.1 ? (
            <div style={{ transform: `scale(${popAt(t, tam)})` }}>
              <Mark name="Amazon" size={30} />
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 12, transform: `translateX(${Math.sin(t * 0.8) * 40}px)` }}>
          <Robot t={t} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", opacity: ease(t, tp - 0.1, 0.3) }}>
          <Mono color={C.ink}>← PATAS</Mono>
          <Mono color={C.ink}>RUEDAS →</Mono>
        </div>
      </Card>
      <Stamp at={tam + 0.2} x={700} y={1030} label="COMPRADA · 2026" color={C.amber} size={30} rot={-6} />
      <Source y={1180}>Fuente: CNBC, SiliconANGLE (marzo 2026)</Source>
    </AbsoluteFill>
  );
};
// escala con rebote, función pura (se llama dentro de un condicional)
const popAt = (t: number, at: number) => {
  const x = clamp01((t - at) / 0.3);
  return 0.6 + 0.4 * Easing.out(Easing.back(2))(x);
};

// 10. El círculo: talento → labs → startups → más talento
const NODES: [string, number, number][] = [
  ["TALENTO", 540, 640],
  ["LABS", 790, 1010],
  ["STARTUPS", 290, 1010],
];
const S10: React.FC = () => {
  const { t } = useT();
  const t0 = A("círculo|circulo");
  const tl = A("laboratorios", 1, t0 + 1.5);
  const tm = A("montan", 0, tl + 1.2);
  const tt = A("talento", 0, tm + 1.2);
  const cx = 540;
  const cy = 885;
  const r = 250;
  const arc = (a0: number, a1: number, p: number) => {
    const a = a0 + (a1 - a0) * p;
    return `M ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  };
  const P = Math.PI;
  const segs: [number, number, number][] = [
    [-P / 2 + 0.25, P / 6 - 0.25, tl],
    [P / 6 + 0.25, (5 * P) / 6 - 0.25, tm],
    [(5 * P) / 6 + 0.25, (3 * P) / 2 - 0.25, tt],
  ];
  const spin = t > tt + 0.6 ? (t - tt - 0.6) * 1.5 : 0;
  return (
    <AbsoluteFill>
      <Tabs at={t0 - 0.3} active={-1} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} stroke="rgba(255,255,255,0.15)" strokeWidth={3} fill="none" />
        {segs.map(([a0, a1, at], i) => (
          <path key={i} d={arc(a0, a1, ease(t, at - 0.2, 0.7))} stroke={K.teal} strokeWidth={8} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${K.teal})` }} />
        ))}
        {t > tt + 0.6
          ? Array.from({ length: 14 }).map((_, i) => {
              const a = (i / 14) * 2 * P + spin;
              return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={7} fill="#fff" opacity={0.85} />;
            })
          : null}
      </svg>
      {NODES.map(([l, x, y], i) => (
        <Abs key={l} style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}>
          <In2 at={t0 + i * 0.15}>
            <div style={{ padding: "14px 30px", borderRadius: 16, background: K.blue, color: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 28, letterSpacing: 3, boxShadow: `0 10px 30px rgba(0,0,0,0.4), 0 0 30px ${K.blue}88` }}>{l}</div>
          </In2>
        </Abs>
      ))}
      {[
        ["ENTRAN", 790, 760, tl],
        ["MONTAN EMPRESAS", 540, 1175, tm],
        ["ATRAE MÁS", 230, 760, tt],
      ].map(([l, x, y, at]) => (
        <Abs key={l as string} style={{ left: x as number, top: y as number, transform: "translate(-50%, -50%)" }}>
          <In2 at={at as number}>
            <Mono color={C.text} size={20}>{l}</Mono>
          </In2>
        </Abs>
      ))}
    </AbsoluteFill>
  );
};

// 11. Apertus: IA abierta suiza entrenada en el superordenador Alps (10.752 chips GH200 de Nvidia)
const S11: React.FC = () => {
  const { t } = useT();
  const t0 = A("incluso", 0) - 0.5;
  const tap = A("apertus", 0, t0 + 1.5);
  const tc = A("chips", 0, tap + 1.5);
  const tn = A("10.000|diez", 0, tc - 0.5);
  return (
    <AbsoluteFill>
      <Card at={t0 + 0.2} x={170} y={600} w={740}>
        <Mono>SUIZA · MODELO ABIERTO</Mono>
        <Big size={64}>{t > tap - 0.1 ? "Apertus" : "· · ·"}</Big>
        <div style={{ display: "flex", gap: 10, marginTop: 10, opacity: ease(t, tap, 0.3) }}>
          {["100% ABIERTO", "MULTILINGÜE", "ETH · EPFL · CSCS"].map((x) => (
            <span key={x} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, padding: "4px 10px", borderRadius: 8, background: "rgba(61,123,255,0.12)", color: C.blue }}>{x}</span>
          ))}
        </div>
      </Card>
      {t > tn - 0.3 ? (
        <>
          <Abs style={{ left: 0, right: 0, top: 860, textAlign: "center" }}>
            <Counter at={tn - 0.2} to={10752} dur={1.2} size={130} />
            <div style={{ display: "flex", justifyContent: "center", gap: 12, alignItems: "center", marginTop: 4 }}>
              <Mark name="Nvidia" size={20} />
              <Mono color="rgba(255,248,236,0.8)" size={22}>CHIPS GH200 · SUPERORDENADOR ALPS</Mono>
            </div>
          </Abs>
          <Abs style={{ left: 540 - 280, top: 1080, display: "flex", gap: 14 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ width: 80, height: 110, borderRadius: 8, background: "#1a1222", border: "2px solid rgba(255,255,255,0.12)", padding: 6, boxSizing: "border-box", opacity: ease(t, tn + i * 0.08, 0.3) }}>
                {Array.from({ length: 8 }).map((_, k) => (
                  <div key={k} style={{ height: 6, marginBottom: 6, borderRadius: 2, background: rnd(i * 10 + k + Math.floor(t * 6)) > 0.4 ? "#76B900" : "rgba(118,185,0,0.2)" }} />
                ))}
              </div>
            ))}
          </Abs>
        </>
      ) : null}
      <Source y={1220}>Fuente: CSCS, ETH Zürich, EPFL (2025)</Source>
    </AbsoluteFill>
  );
};

// 12. ¿Puede Europa ganar? Mapa de Zúrich con todos los logos brillando
const S12: React.FC = () => {
  const t0 = A("crees");
  return (
    <AbsoluteFill>
      <MapPlane at={t0 - 0.2} label>
        {PINS.map(([n, x, y], i) => (
          <Pin key={n} at={t0 + i * 0.06} x={x} y={y} name={n} glow={1} />
        ))}
      </MapPlane>
    </AbsoluteFill>
  );
};

// 13. Sígueme: móvil con el perfil del canal (avatar = mascota)
const S13: React.FC = () => {
  const t0 = A("sígueme|sigueme");
  return (
    <AbsoluteFill>
      <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.72)", transformOrigin: "50% 30%" }}>
        <FollowPhone tIn={t0 - 0.2} tTap={t0 + 0.9} top={640} />
      </Abs>
    </AbsoluteFill>
  );
};

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("no") - 0.15 },
  { C: S3, from: A("por") - 0.15 },
  { C: S4, from: A("universidades") - 0.5 },
  { C: S5, from: A("según") - 0.15 },
  { C: S6, from: A("google", 1) - 0.15 },
  { C: S7, from: A("finales") - 0.4 },
  { C: S8, from: A("además") - 0.15 },
  { C: S9, from: A("una", 1) - 0.15 },
  { C: S10, from: A("círculo|circulo") - 0.5 },
  { C: S11, from: A("incluso") - 0.7 },
  { C: S12, from: A("crees") - 0.15 },
  { C: S13, from: A("sígueme|sigueme") - 0.3 },
];

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.02 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const ZurichReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  // destello cálido en cada cambio de escena
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#1d1035" }}>
      <DuskBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <TopPhrase />
      <Presenter />
      <Abs style={{ top: 250, left: 70, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: K.teal, boxShadow: `0 0 16px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(255,248,236,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,25,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,200,140,${flash * 0.18})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/zurich.wav")} />}
    </AbsoluteFill>
  );
};
