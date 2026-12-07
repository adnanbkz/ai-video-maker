// Vídeo: cómo ser ingeniero de IA en 2026, la torre de 6 pisos (2026-11-02). Recreación del reel De1oz3NIvEP
// ("AI engineer roadmap" como bloques que se apilan). Torre persistente a la izquierda que se construye piso a piso,
// mascota murciélago presentando a la derecha, 1–3 palabras arriba y el detalle de cada piso encima de la torre,
// con logos reales (devicon, SVG transparentes).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../ingeniero.timing.json";
import envJson from "../ingeniero.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const INK = "#18222F";
const GOLD = "#FFC24B";
const RED = "#FF5A5F";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const logo = (f: string) => staticFile(`refs/ingeniero/${f}.svg`);

// ---------- momentos clave ----------
const T = {
  saltan: A("saltan"),
  piso: A("piso"),
  van: A("van"),
  aprender: A("aprender"),
  construir: A("construir"),
  python: A("python"),
  linea: A("linea|línea"),
  segundo: A("segundo"),
  git: A("git"),
  datos: A("datos"),
  apis: A("apis"),
  software2: A("software", 1),
  pero: A("pero"),
  salido: A("salido"),
  tercero: A("tercero"),
  datos2: A("datos", 1),
  predecir: A("predecir"),
  numpy: A("numpy"),
  pandas: A("pandas"),
  scikit: A("scikit"),
  cuarto: A("cuarto"),
  redes: A("redes"),
  pytorch: A("pytorch"),
  quinto: A("quinto"),
  tokens: A("tokens"),
  embeddings: A("embeddings"),
  llamadas: A("llamadas"),
  luego: A("luego"),
  rag: A("rag"),
  documentos: A("documentos"),
  agentes: A("agentes"),
  aqui: A("aqui|aquí"),
  falta: A("falta"),
  evaluar: A("evaluar"),
  produccion: A("produccion|producción"),
  medir: A("medir"),
  docker: A("docker"),
  nube: A("nube"),
  logs: A("logs"),
  costes: A("costes"),
  porque2: A("porque", 1),
  demo: A("demo"),
  producto: A("producto"),
  no2: A("no", 2),
  proyecto: A("proyecto"),
  en: A("en", -2),
  estas: A("estas|estás"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar, bokeh, rejilla, grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1b1240 0%, #2f1d5e 30%, #4a2a6e 55%, #8a3f62 78%, #e08a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 200 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}22 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 360 - 600, top: 1450 - 600, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.42) 0%, rgba(255,130,90,0.12) 40%, transparent 66%)" }} />
      {/* skyline desenfocado con ventanas cálidas */}
      <svg width={1080} height={1920} style={{ position: "absolute", filter: "blur(5px)", opacity: 0.55 }}>
        {Array.from({ length: 12 }).map((_, i) => {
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
            left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 20,
            top: b.y - b.r - ((t * 10 + b.ph * 40) % 200),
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

// ---------- mascota presentadora (abajo a la derecha) ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "wave" },
  { at: T.saltan, g: "point" },
  { at: T.van, g: "shrug" },
  { at: T.construir, g: "explain" },
  { at: T.python, g: "point" },
  { at: T.linea, g: "explain" },
  { at: T.segundo, g: "point" },
  { at: T.apis, g: "explain" },
  { at: T.pero, g: "shrug" },
  { at: T.tercero, g: "point" },
  { at: T.datos2, g: "explain" },
  { at: T.cuarto, g: "point" },
  { at: T.redes, g: "explain" },
  { at: T.quinto, g: "point" },
  { at: T.tokens, g: "explain" },
  { at: T.aqui, g: "shrug" },
  { at: T.evaluar, g: "cheer" },
  { at: T.medir, g: "explain" },
  { at: T.porque2, g: "shrug" },
  { at: T.no2, g: "explain" },
  { at: T.en, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const cx = 880;
  const base = 1560;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [-0.4, -0.2], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 200, top: base - 40, width: 400, height: 56, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["ingeniero", "piso", "herramienta", "torre", "python", "software", "git", "apis", "ojo", "machine", "learning", "numpy", "pandas", "scikit", "deep", "pytorch", "tokens", "embeddings", "rag", "agentes", "falta", "evaluar", "produccion", "docker", "nube", "demo", "producto", "proyecto", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Python|Git|APIs|Machine|Learning|NumPy|Pandas|PyTorch|Deep|RAG|Docker)/.test(w.w);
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
  if (i < 0) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 270, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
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

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; until?: number }> = ({ at, children, style, until }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 170, 13);
  const out = until !== undefined ? ease(t, until, 0.25) : 0;
  return <Abs style={{ ...style, opacity: clamp01(p * 2) * (1 - out), transform: `${style?.transform ?? ""} scale(${(0.7 + 0.3 * p) * (1 - 0.3 * out)})` }}>{children}</Abs>;
};

// Logo real en una ficha blanca que entra con muelle y flota
const LogoTile: React.FC<{ at: number; src: string; x: number; y: number; size?: number; rot?: number; wide?: boolean }> = ({ at, src, x, y, size = 170, rot = 0, wide }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 180, 12);
  const w = wide ? size * 1.7 : size;
  const fl = Math.sin(t * 2 + x * 0.01) * 8;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - size / 2 + fl,
        width: w,
        height: size,
        borderRadius: size * 0.24,
        background: "linear-gradient(160deg, #ffffff, #f1ece2)",
        border: `5px solid ${INK}`,
        boxShadow: `0 24px 50px rgba(0,0,0,0.45), 0 0 50px rgba(255,200,120,${0.25 + 0.15 * Math.sin(t * 3)})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${(1 - p) * 160}px) rotate(${rot * p}deg) scale(${0.5 + 0.5 * p})`,
        opacity: clamp01(p * 2.5),
      }}
    >
      <Img src={src} style={{ width: w * 0.72, height: size * 0.72, objectFit: "contain" }} />
    </div>
  );
};

const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; until?: number }> = ({ at, x, y, children, color = RED, until }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at || (until !== undefined && t > until)) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 400, width: 800, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(20,8,30,0.6)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};

// ---------- la torre ----------
const TX = 70; // izquierda del frente
const TW = 560; // ancho del frente
const FH = 88; // alto del frente
const DEP = 44; // profundidad (cara de arriba)
const PITCH = 98;
const BASE = 1500; // y del borde inferior del piso 1
const floorTop = (i: number) => BASE - FH - i * PITCH;

const FLOORS = [
  { at: T.python, label: "PYTHON", c: CREAM },
  { at: T.segundo, label: "SOFTWARE", c: CREAM },
  { at: T.tercero, label: "MACHINE LEARNING", c: CREAM },
  { at: T.cuarto, label: "DEEP LEARNING", c: CREAM },
  { at: T.quinto, label: "LLMs · RAG · AGENTES", c: CREAM },
  { at: T.evaluar, label: "EVALUAR + PRODUCCIÓN", c: GOLD },
];

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k);
  const g = Math.round(((n >> 8) & 255) * k);
  const b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
};

const Slab: React.FC<{ y: number; label: string; c: string; glow?: number; ghost?: number; flag?: number }> = ({ y, label, c, glow = 0, ghost = 0, flag = 0 }) => {
  const { t } = useT();
  if (ghost > 0) {
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: ghost }}>
        <path d={`M${TX} ${y} L${TX + DEP} ${y - DEP} L${TX + TW + DEP} ${y - DEP} L${TX + TW + DEP} ${y + FH - DEP} L${TX + TW} ${y + FH} L${TX} ${y + FH} Z`} fill="rgba(200,230,255,0.06)" stroke="rgba(220,240,255,0.45)" strokeWidth={3} strokeDasharray="14 10" />
      </svg>
    );
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: glow > 0 ? `drop-shadow(0 0 ${30 * glow}px ${c})` : undefined }}>
      <defs>
        <linearGradient id={`f${y}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} />
          <stop offset="1" stopColor={shade(c, 0.78)} />
        </linearGradient>
      </defs>
      {/* cara de arriba */}
      <path d={`M${TX} ${y} L${TX + DEP} ${y - DEP} L${TX + TW + DEP} ${y - DEP} L${TX + TW} ${y} Z`} fill={shade(c, 1)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* lateral */}
      <path d={`M${TX + TW} ${y} L${TX + TW + DEP} ${y - DEP} L${TX + TW + DEP} ${y + FH - DEP} L${TX + TW} ${y + FH} Z`} fill={shade(c, 0.6)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* frente */}
      <rect x={TX} y={y} width={TW} height={FH} fill={`url(#f${y})`} stroke={INK} strokeWidth={5} />
      <rect x={TX + 14} y={y + 12} width={TW - 28} height={6} rx={3} fill="rgba(255,255,255,0.5)" />
      <text x={TX + TW / 2} y={y + FH / 2 + 13} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={label.length > 16 ? 34 : 42} fill={INK} letterSpacing={1}>
        {label}
      </text>
      {/* banderita de proyecto hecho */}
      {flag > 0 ? (
        <g transform={`translate(${TX + 4} ${y + 4}) scale(${flag})`}>
          <circle cx={0} cy={0} r={26} fill={K.teal} stroke={INK} strokeWidth={5} />
          <path d="M-11 0 L-3 9 L12 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      {glow > 0 ? <rect x={TX} y={y} width={TW} height={FH} fill={`rgba(255,255,255,${0.25 * glow * (0.5 + 0.5 * Math.sin(t * 8))})`} /> : null}
    </svg>
  );
};

const Tower: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  // gancho: torre fantasma de 5 pisos con el sexto "?" (0 → van)
  const hookOut = ease(t, T.van - 0.2, 0.3);
  const ghosts = ease(t, T.construir, 0.4);
  const out = ease(t, T.sigueme - 0.35, 0.4);
  // sacudida del re-gancho
  const shake = t > T.pero && t < T.pero + 0.5 ? Math.sin(t * 70) * 14 * (1 - (t - T.pero) / 0.5) : 0;
  const qOn = (t >= T.piso && t < T.van) || (t >= T.pero && t < T.tercero) || (t >= T.aqui && t < T.evaluar);
  const qy = floorTop(5);
  return (
    <Abs style={{ inset: 0, opacity: 1 - out, transform: `translateX(${shake}px) translateY(${out * 300}px)` }}>
      <div style={{ position: "absolute", left: TX - 60, top: BASE - 10, width: TW + 160, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,5,30,0.6), transparent 70%)" }} />
      {/* gancho */}
      {hookOut < 1 ? (
        <Abs style={{ inset: 0, opacity: (1 - hookOut) * ease(t, 0.1, 0.4) }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = sp(0.1 + i * 0.12, 170, 13);
            return (
              <Abs key={i} style={{ inset: 0, transform: `translateY(${(1 - p) * -500}px)`, opacity: clamp01(p * 3) }}>
                <Slab y={floorTop(i)} label={FLOORS[i].label} c={CREAM} />
              </Abs>
            );
          })}
        </Abs>
      ) : null}
      {/* huecos fantasma */}
      {ghosts > 0 ? FLOORS.map((f, i) => (t < f.at ? <Slab key={`g${i}`} y={floorTop(i)} label="" c={CREAM} ghost={ghosts * 0.9} /> : null)) : null}
      {/* pisos de verdad */}
      {FLOORS.map((f, i) => {
        if (t < f.at - 0.05) return null;
        const p = sp(f.at, 200, 14);
        const glow = clamp01(1 - (t - f.at) / 1.2);
        const flagAt = T.proyecto + i * 0.12;
        const flag = t >= flagAt ? sp(flagAt, 220, 10) : 0;
        const point = t > T.en && t < T.sigueme ? 1 : 0;
        return (
          <Abs key={i} style={{ inset: 0, transform: `translateY(${(1 - p) * -700}px)` }}>
            <Slab y={floorTop(i)} label={f.label} c={f.c} glow={Math.max(glow, i === 5 ? 0.4 : 0, point && Math.floor((t - T.en) * 5) % 6 === i ? 1 : 0)} flag={flag} />
          </Abs>
        );
      })}
      {FLOORS.map((f, i) => <Sparks key={`s${i}`} at={f.at + 0.15} x={TX + TW / 2} y={floorTop(i) + FH} n={10} color={i === 5 ? GOLD : CREAM} dist={300} />)}
      {/* el piso que falta */}
      {qOn ? (
        <Abs style={{ left: TX + TW / 2 - 80, top: qy - 120, width: 160, height: 200, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.08 * Math.sin(t * 9)})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: RED, textShadow: `0 0 40px ${RED}, 0 8px 0 ${INK}`, WebkitTextStroke: `5px ${INK}` }}>?</div>
        </Abs>
      ) : null}
    </Abs>
  );
};

// ---------- detalle de cada tramo (zona y≈400–980) ----------
const Seg: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = ease(t, from - 0.05, 0.3);
  const pout = ease(t, to, 0.3, Easing.in(Easing.cubic));
  return <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 40 - pout * 40}px)`, filter: pout > 0.05 ? `blur(${pout * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};

// Herramientas de IA sueltas que saltan sin base y se caen
const ToolsChaos: React.FC = () => {
  const { t } = useT();
  const fall = ease(t, T.aprender, 0.7, Easing.in(Easing.quad));
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => {
        const t0 = T.van + i * 0.22;
        if (t < t0) return null;
        const ph = (t - t0) * 3.4 + i;
        const x = 160 + (i % 3) * 320 + Math.sin(ph * 0.7) * 30;
        const y = 560 + Math.floor(i / 3) * 250 - Math.abs(Math.sin(ph)) * 90 + fall * (900 + i * 80);
        const rot = Math.sin(ph * 1.3) * 14 + fall * (i % 2 ? 80 : -80);
        return (
          <div key={i} style={{ position: "absolute", left: x - 90, top: y - 55, width: 180, height: 110, borderRadius: 24, background: ["#7c5cff", K.teal, "#ff8fb1", GOLD, "#5cc8ff", "#9be36b"][i], border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${rot}deg)`, boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
            <svg width={70} height={70} viewBox="0 0 70 70">
              <path d="M35 6 L42 28 L64 35 L42 42 L35 64 L28 42 L6 35 L28 28 Z" fill={CREAM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: INK, marginLeft: 4 }}>IA</div>
          </div>
        );
      })}
    </>
  );
};

const CodeCard: React.FC = () => {
  const { t } = useT();
  const l1 = typed("def media(notas):", t, T.python + 0.3, 24);
  const l2 = typed("    return sum(notas) / len(notas)", t, T.python + 1.1, 30);
  const l3 = typed("print(media([7, 9, 8]))  # 8.0", t, T.python + 2.2, 30);
  const sp = useSp();
  const p = sp(T.python + 0.1, 160, 15);
  const tag = sp(T.linea, 200, 12);
  return (
    <div style={{ position: "absolute", left: 360, top: 470, width: 640, height: 300, borderRadius: 26, background: "rgba(16,12,36,0.92)", border: `4px solid ${K.teal}66`, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", padding: "60px 28px 20px", boxSizing: "border-box", transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }}>
      <div style={{ position: "absolute", top: 18, left: 24, display: "flex", gap: 10 }}>
        {[RED, GOLD, "#5ee07a"].map((c) => (
          <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
        ))}
      </div>
      {[l1, l2, l3].map((l, i) => (
        <div key={i} style={{ fontFamily: MONO, fontSize: 25, fontWeight: 600, color: i === 2 ? "#ffd27a" : i === 0 ? "#8fd3ff" : CREAM, whiteSpace: "pre", height: 44 }}>
          {l}
        </div>
      ))}
      {tag > 0 ? (
        <div style={{ position: "absolute", right: -20, bottom: -30, transform: `rotate(-6deg) scale(${tag})`, fontFamily: SANS, fontWeight: 900, fontSize: 32, color: INK, background: K.teal, border: `4px solid ${INK}`, borderRadius: 14, padding: "6px 18px" }}>
          ESCRITO POR TI
        </div>
      ) : null}
    </div>
  );
};

const Db: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => (
  <Pop at={at} style={{ left: x - 70, top: y - 80 }}>
    <svg width={140} height={170} viewBox="0 0 140 170">
      {[110, 70, 30].map((yy, i) => (
        <g key={i}>
          <path d={`M10 ${yy} L10 ${yy + 34} A60 18 0 0 0 130 ${yy + 34} L130 ${yy} Z`} fill={i === 2 ? "#8fd3ff" : "#5cb6e8"} stroke={INK} strokeWidth={5} />
          <ellipse cx={70} cy={yy} rx={60} ry={18} fill="#c7ecff" stroke={INK} strokeWidth={5} />
        </g>
      ))}
    </svg>
  </Pop>
);

const ApiFlow: React.FC = () => {
  const { t } = useT();
  const p = clamp01((t - T.apis) / 0.7);
  const ok = t > T.apis + 0.75;
  return (
    <Pop at={T.apis - 0.1} style={{ left: 600, top: 760 }}>
      <div style={{ position: "relative", width: 400, height: 150 }}>
        <div style={{ position: "absolute", left: 0, top: 30, width: 120, height: 86, borderRadius: 14, background: "#2a2f45", border: `5px solid ${INK}`, boxShadow: "inset 0 0 0 6px #4b5378" }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: 100, height: 140, borderRadius: 14, background: "#3b4060", border: `5px solid ${INK}` }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ margin: "14px 14px 0", height: 18, borderRadius: 6, background: i === 1 && ok ? "#5ee07a" : "#6c7399" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 130 + p * 130, top: 56, width: 34, height: 34, borderRadius: 17, background: GOLD, border: `4px solid ${INK}`, opacity: p > 0 && p < 1 ? 1 : 0 }} />
        {ok ? <div style={{ position: "absolute", left: 120, top: -44, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#5ee07a", textShadow: "0 0 18px #5ee07a" }}>200 OK</div> : null}
      </div>
    </Pop>
  );
};

const Scatter: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.datos2 - 0.1, 160, 15);
  const line = ease(t, T.predecir, 0.6);
  const pts = Array.from({ length: 14 }).map((_, i) => ({ x: 40 + i * 30 + rnd(i) * 14, y: 230 - i * 13 + (rnd(i + 20) - 0.5) * 60 }));
  return (
    <div style={{ position: "absolute", left: 90, top: 450, width: 500, height: 300, borderRadius: 26, background: "rgba(255,248,236,0.95)", border: `5px solid ${INK}`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: `rotate(-3deg) translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }}>
      <svg width={500} height={300}>
        <line x1={30} y1={270} x2={480} y2={270} stroke={INK} strokeWidth={4} />
        <line x1={30} y1={270} x2={30} y2={20} stroke={INK} strokeWidth={4} />
        {pts.map((q, i) => {
          const pp = clamp01((t - T.datos2 - i * 0.04) / 0.2);
          return <circle key={i} cx={q.x} cy={q.y} r={11 * pp} fill={i % 2 ? K.teal : "#7c5cff"} stroke={INK} strokeWidth={3} />;
        })}
        <line x1={40} y1={240} x2={40 + 420 * line} y2={240 - 190 * line} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        {line >= 1 ? <circle cx={460} cy={50} r={16 + 4 * Math.sin(t * 8)} fill={GOLD} stroke={INK} strokeWidth={4} /> : null}
      </svg>
    </div>
  );
};

const NeuralNet: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.redes - 0.15, 160, 15);
  const layers = [3, 5, 5, 2];
  const pos = layers.map((n, li) => Array.from({ length: n }).map((_, k) => ({ x: 70 + li * 170, y: 160 + (k - (n - 1) / 2) * 62 })));
  return (
    <div style={{ position: "absolute", left: 60, top: 440, width: 640, height: 330, transform: `scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2) }}>
      <svg width={640} height={330} style={{ overflow: "visible" }}>
        {pos.slice(0, -1).map((L, li) =>
          L.map((a, i) =>
            pos[li + 1].map((b, j) => {
              const pulse = 0.5 + 0.5 * Math.sin(t * 6 - li * 1.5 + i + j);
              return <line key={`${li}${i}${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={pulse > 0.8 ? K.teal : "rgba(255,248,236,0.35)"} strokeWidth={pulse > 0.8 ? 5 : 3} />;
            }),
          ),
        )}
        {pos.flat().map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={22} fill={i % 3 ? "#8fd3ff" : GOLD} stroke={INK} strokeWidth={5} />
        ))}
      </svg>
    </div>
  );
};

const Tokens: React.FC = () => {
  const { t } = useT();
  const parts = ["Ho", "la", " mun", "do"];
  const emb = ease(t, T.embeddings, 0.5);
  const tool = useSp()(T.llamadas, 180, 12);
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 470, display: "flex", gap: 16 }}>
        {parts.map((s, i) => {
          const p = clamp01((t - T.tokens - i * 0.12) / 0.25);
          return (
            <div key={i} style={{ transform: `translateY(${(1 - p) * 80 + emb * (i % 2 ? 40 : -20)}px) rotate(${emb * (i % 2 ? 8 : -6)}deg)`, opacity: p, fontFamily: MONO, fontWeight: 800, fontSize: 44, color: INK, background: ["#8fd3ff", GOLD, "#ff8fb1", "#9be36b"][i], border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 20px", whiteSpace: "pre" }}>
              {s}
            </div>
          );
        })}
      </div>
      {emb > 0 ? (
        <div style={{ position: "absolute", left: 90, top: 640, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: K.teal, opacity: emb, textShadow: `0 0 16px ${K.teal}` }}>
          [0.12, -0.83, 0.47, 0.05 …]
        </div>
      ) : null}
      {tool > 0 ? (
        <div style={{ position: "absolute", left: 640, top: 600, transform: `scale(${tool}) rotate(${t * 60}deg)` }}>
          <svg width={150} height={150} viewBox="-75 -75 150 150">
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={-14} y={-70} width={28} height={30} rx={6} fill={GOLD} stroke={INK} strokeWidth={4} transform={`rotate(${i * 45})`} />
            ))}
            <circle r={48} fill={GOLD} stroke={INK} strokeWidth={5} />
            <circle r={18} fill={INK} />
          </svg>
        </div>
      ) : null}
    </>
  );
};

const RagAgents: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const box = sp(T.rag - 0.1, 170, 13);
  const ag = sp(T.agentes, 180, 12);
  const docs = [0, 1, 2];
  return (
    <>
      {/* el modelo: caja con brillo */}
      <div style={{ position: "absolute", left: 600, top: 520, width: 220, height: 220, borderRadius: 40, background: "linear-gradient(160deg, #7c5cff, #3b2a8a)", border: `6px solid ${INK}`, boxShadow: `0 0 ${50 + 20 * Math.sin(t * 4)}px #7c5cff`, transform: `scale(${box})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: CREAM, textShadow: `0 4px 0 ${INK}` }}>LLM</div>
      </div>
      {docs.map((i) => {
        const t0 = T.documentos + i * 0.25;
        const p = clamp01((t - t0) / 0.7);
        if (t < T.rag) return null;
        const e = Easing.inOut(Easing.cubic)(p);
        const x = 120 + i * 40 + (620 - 120 - i * 40) * e;
        const y = 500 + i * 70 + (580 - 500 - i * 70) * e - Math.sin(Math.PI * e) * 120;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 110, height: 140, borderRadius: 12, background: CREAM, border: `4px solid ${INK}`, boxShadow: "0 14px 30px rgba(0,0,0,0.4)", transform: `rotate(${(1 - e) * (i - 1) * 12}deg) scale(${1 - 0.5 * e})`, opacity: p >= 1 ? 0 : 1, padding: 14, boxSizing: "border-box" }}>
            {[0.9, 0.6, 0.8, 0.5].map((w, k) => (
              <div key={k} style={{ height: 9, width: `${w * 100}%`, borderRadius: 4, background: "#9aa3c4", marginBottom: 14 }} />
            ))}
          </div>
        );
      })}
      {ag > 0
        ? [0, 1, 2].map((i) => {
            const a = (i / 3) * Math.PI * 2 + t * 1.6;
            const lbl = ["web", "código", "email"][i];
            return (
              <div key={i} style={{ position: "absolute", left: 710 + Math.cos(a) * 230 - 70, top: 630 + Math.sin(a) * 170 - 32, transform: `scale(${ag})`, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK, background: [K.teal, GOLD, "#ff8fb1"][i], border: `4px solid ${INK}`, borderRadius: 30, padding: "8px 20px", whiteSpace: "nowrap" }}>
                {lbl}
              </div>
            );
          })
        : null}
    </>
  );
};

const ProdCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const items = [
    { at: T.medir, el: <Check /> },
    { at: T.docker, el: <Img src={logo("docker")} style={{ width: 120, height: 90, objectFit: "contain" }} /> },
    { at: T.nube, el: <Cloud /> },
    { at: T.logs, el: <Logs t={t} /> },
    { at: T.costes, el: <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: "#2f9e57" }}>€</div> },
  ];
  return (
    <div style={{ position: "absolute", left: 70, top: 470, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 26 }}>
      {items.map((it, i) => {
        const p = t >= it.at - 0.05 ? sp(it.at, 200, 12) : 0;
        return (
          <div key={i} style={{ width: 160, height: 150, borderRadius: 30, background: "linear-gradient(160deg,#fff,#f1ece2)", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) translateY(${Math.sin(t * 2 + i) * 6}px)`, boxShadow: `0 20px 40px rgba(0,0,0,0.4), 0 0 40px ${GOLD}55` }}>
            {it.el}
          </div>
        );
      })}
    </div>
  );
};
const Check: React.FC = () => (
  <svg width={100} height={100} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={44} fill="#5ee07a" stroke={INK} strokeWidth={6} />
    <path d="M28 52 L44 68 L74 34" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cloud: React.FC = () => (
  <svg width={120} height={90} viewBox="0 0 120 90">
    <path d="M30 78 C8 78 6 50 26 46 C24 24 50 14 62 30 C72 14 100 20 98 44 C116 46 116 78 94 78 Z" fill="#8fd3ff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);
const Logs: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ width: 110, display: "flex", flexDirection: "column", gap: 8 }}>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ height: 12, borderRadius: 6, width: `${50 + 50 * ((Math.sin(t * 3 + i * 2) + 1) / 2)}%`, background: i === 3 ? RED : "#6c7399" }} />
    ))}
  </div>
);

const DemoVsProduct: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const a = sp(T.demo - 0.1, 170, 13);
  const b = sp(T.producto - 0.2, 170, 13);
  const wob = Math.sin(t * 14) * 4;
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: 480, width: 380, height: 300, borderRadius: 30, background: "rgba(16,12,36,0.9)", border: "4px dashed rgba(255,248,236,0.5)", transform: `scale(${a}) rotate(${wob}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <svg width={160} height={110} viewBox="0 0 160 110">
          <rect x={20} y={6} width={120} height={80} rx={8} fill="#2a2f45" stroke={CREAM} strokeWidth={5} />
          <rect x={4} y={88} width={152} height={14} rx={6} fill={CREAM} />
          <path d="M70 30 L90 50 M90 30 L70 50" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM }}>DEMO</div>
      </div>
      <div style={{ position: "absolute", left: 600, top: 480, width: 400, height: 300, borderRadius: 30, background: "linear-gradient(160deg,#fff,#f1ece2)", border: `6px solid ${INK}`, boxShadow: `0 0 50px ${GOLD}88`, transform: `scale(${b})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <div style={{ display: "flex", gap: 10 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} width={50} height={70} viewBox="0 0 50 70" style={{ transform: `translateY(${Math.sin(t * 4 + i) * 5}px)` }}>
              <circle cx={25} cy={18} r={14} fill={[K.teal, GOLD, "#ff8fb1", "#8fd3ff", "#9be36b"][i]} stroke={INK} strokeWidth={4} />
              <path d="M4 68 C4 40 46 40 46 68 Z" fill={[K.teal, GOLD, "#ff8fb1", "#8fd3ff", "#9be36b"][i]} stroke={INK} strokeWidth={4} />
            </svg>
          ))}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK }}>PRODUCTO</div>
      </div>
      <Pop at={T.producto - 0.3} style={{ left: 490, top: 560 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: RED, textShadow: `0 6px 0 ${INK}`, WebkitTextStroke: `4px ${INK}` }}>≠</div>
      </Pop>
    </>
  );
};

const Details: React.FC = () => (
  <>
    <Seg from={T.van} to={T.construir - 0.2}>
      <ToolsChaos />
    </Seg>
    <Seg from={T.python} to={T.segundo - 0.1}>
      <LogoTile at={T.python} src={logo("python")} x={210} y={600} size={210} rot={-6} />
      <CodeCard />
    </Seg>
    <Seg from={T.segundo} to={T.pero - 0.1}>
      <LogoTile at={T.git} src={logo("git")} x={180} y={560} rot={-8} />
      <LogoTile at={T.git + 0.2} src={logo("github")} x={400} y={540} rot={5} />
      <Db x={210} y={800} at={T.datos} />
      <ApiFlow />
    </Seg>
    <Seg from={T.pero} to={T.tercero - 0.1}>
      <Stamp at={T.pero + 0.05} x={540} y={620}>
        ¡OJO!
      </Stamp>
    </Seg>
    <Seg from={T.tercero} to={T.cuarto - 0.1}>
      <Scatter />
      <LogoTile at={T.numpy} src={logo("numpy")} x={790} y={500} size={150} rot={6} />
      <LogoTile at={T.pandas} src={logo("pandas")} x={720} y={690} size={150} rot={-5} />
      <LogoTile at={T.scikit} src={logo("scikitlearn")} x={920} y={680} size={150} rot={8} />
    </Seg>
    <Seg from={T.cuarto} to={T.quinto - 0.1}>
      <NeuralNet />
      <LogoTile at={T.pytorch} src={logo("pytorch")} x={850} y={620} size={210} rot={6} />
    </Seg>
    <Seg from={T.quinto} to={T.luego - 0.1}>
      <Tokens />
    </Seg>
    <Seg from={T.luego} to={T.aqui - 0.1}>
      <RagAgents />
    </Seg>
    <Seg from={T.evaluar} to={T.porque2 - 0.15}>
      <ProdCard />
    </Seg>
    <Seg from={T.porque2} to={T.no2 - 0.1}>
      <DemoVsProduct />
    </Seg>
    <Seg from={T.sigueme - 0.3} to={DURATION + 5}>
      <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8)", transformOrigin: "50% 22%" }}>
        <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.8} top={560} />
      </Abs>
    </Seg>
  </>
);

export const CUES = T;
export const FLOOR_TIMES = FLOORS.map((f) => f.at);

export const IngenieroReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flashes = [T.van, T.construir, ...FLOORS.map((f) => f.at), T.pero, T.aqui, T.porque2, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const redPulse = t > T.pero && t < T.pero + 0.6 ? 1 - (t - T.pero) / 0.6 : 0;
  return (
    <AbsoluteFill style={{ background: "#1b1240" }}>
      <DuskBg />
      <Tower />
      <Details />
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1600, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,30,0.6))", pointerEvents: "none" }} />
      {redPulse > 0 ? <AbsoluteFill style={{ boxShadow: `inset 0 0 200px rgba(255,60,80,${0.6 * redPulse})`, pointerEvents: "none" }} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/ingeniero.wav")} />}
    </AbsoluteFill>
  );
};
