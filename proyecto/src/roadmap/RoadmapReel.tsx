// Vídeo: roadmap.sh, la mejor guía para ser desarrollador según tu nicho (2026-11-04). Idea y gancho de Adnan.
// Estilo 2, presentador abajo (mascota murciélago), capturas reales de roadmap.sh en public/refs/roadmap/.
// La web no se nombra ni se enseña con su logo hasta el bloque 5 ("Se llama roadmap.sh").
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../roadmap-sh.timing.json";
import envJson from "../roadmap-sh.env.json";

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
const GREEN = "#5EE07A";
const VIOLET = "#7C5CFF";
const YEL = "#FFE94A";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/roadmap/${f}`);

export const T = {
  quieres: A("quieres"),
  empezar: A("empezar"),
  quedate: A("quedate"),
  final: A("final"),
  mejor: A("mejor"),
  guia: A("guia"),
  encima: A("encima"),
  nicho: A("nicho", 0),
  porque: A("porque"),
  problema: A("problema"),
  falte: A("falte"),
  sobra: A("sobra"),
  youtube: A("youtube"),
  mil: A("mil"),
  uno: A("uno"),
  python: A("python"),
  javascript: A("javascript"),
  ia: A("ia", 0),
  acabas: A("acabas"),
  saltando: A("saltando"),
  curso2: A("curso", 1),
  sin: A("sin"),
  ninguno: A("ninguno"),
  pero: A("pero", 0),
  bueno: A("bueno"),
  web: A("web"),
  ordenado: A("ordenado"),
  tiene: A("tiene"),
  estrellas: A("estrellas"),
  num300: A("300.000|300000"),
  github: A("github"),
  esta: A("esta"),
  diez: A("10|diez"),
  populares: A("populares"),
  vale: A("vale"),
  ayuda: A("ayuda"),
  eliges: A("eliges"),
  camino: A("camino", 0),
  frontend: A("frontend"),
  backend: A("backend"),
  ciber: A("ciberseguridad"),
  inteligencia: A("inteligencia"),
  videojuegos: A("videojuegos"),
  cien: A("100|cien"),
  cada: A("cada", 0),
  mapa: A("mapa", 0),
  aprender: A("aprender"),
  orden: A("orden"),
  opcional: A("opcional"),
  llama: A("llama"),
  roadmap: A("roadmap.sh|roadmapsh"),
  pinchas: A("pinchas"),
  tema: A("tema"),
  recursos: A("recursos"),
  vas: A("vas"),
  marcando: A("marcando"),
  sabes: A("sabes", 1),
  progreso: A("progreso"),
  mapas: A("mapas"),
  gratis: A("gratis"),
  cual: A("cual"),
  nicho2: A("nicho", 1),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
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


// ---------- mascota presentadora (abajo, centro; a la derecha en el final) ----------
type G = keyof typeof GEST;
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "shrug" },
  { at: T.quedate, g: "point" },
  { at: T.mejor, g: "cheer" },
  { at: T.porque, g: "explain" },
  { at: T.sobra, g: "shrug" },
  { at: T.youtube, g: "point" },
  { at: T.uno, g: "shrug" },
  { at: T.acabas, g: "explain" },
  { at: T.ninguno, g: "shrug" },
  { at: T.bueno, g: "cheer" },
  { at: T.web, g: "point" },
  { at: T.tiene, g: "explain" },
  { at: T.diez, g: "cheer" },
  { at: T.vale, g: "shrug" },
  { at: T.eliges, g: "point" },
  { at: T.cien, g: "cheer" },
  { at: T.cada, g: "explain" },
  { at: T.opcional, g: "point" },
  { at: T.roadmap, g: "cheer" },
  { at: T.pinchas, g: "point" },
  { at: T.vas, g: "explain" },
  { at: T.gratis, g: "cheer" },
  { at: T.cual, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.44;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const toRight = ease(t, T.sigueme - 0.4, 0.5);
  const cx = 540 + 330 * toRight;
  const base = 1585;
  const hop = t > T.bueno && t < T.bueno + 0.4 ? Math.sin(((t - T.bueno) / 0.4) * Math.PI) * 30 : 0;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.3], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 190, top: base - 40, width: 380, height: 54, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["programador", "final", "mejor", "nicho", "sobra", "youtube", "mil", "python", "javascript", "ia", "ninguno", "bueno", "web", "300.000", "github", "10", "camino", "100", "mapa", "orden", "opcional", "roadmap.sh", "recursos", "progreso", "gratis", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|YouTube|Python|JavaScript|GitHub|Frontend|Backend)/.test(w.w);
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
  return (
    <Abs style={{ top: 262, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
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

// ---------- piezas dibujadas ----------
const Seg: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = ease(t, from - 0.05, 0.3);
  const pout = ease(t, to, 0.3, Easing.in(Easing.cubic));
  return <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 40 - pout * 40}px)`, filter: pout > 0.05 ? `blur(${pout * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};

const Tile: React.FC<{ x: number; y: number; size?: number; src?: string; glyph?: React.ReactNode; p?: number; rot?: number; glow?: string }> = ({ x, y, size = 110, src, glyph, p = 1, rot = 0, glow }) => {
  const { t } = useT();
  const fl = Math.sin(t * 2 + x * 0.013 + y * 0.007) * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2 + fl,
        width: size,
        height: size,
        borderRadius: size * 0.24,
        background: "linear-gradient(160deg, #ffffff, #f1ece2)",
        border: `${Math.max(3, size * 0.04)}px solid ${INK}`,
        boxShadow: `0 ${size * 0.14}px ${size * 0.3}px rgba(0,0,0,0.45)${glow ? `, 0 0 ${size * 0.4}px ${glow}` : ""}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${(1 - p) * 120}px) rotate(${rot * p}deg) scale(${0.4 + 0.6 * p})`,
        opacity: clamp01(p * 2.5),
      }}
    >
      {src ? <Img src={src} style={{ width: size * 0.66, height: size * 0.66, objectFit: "contain" }} /> : glyph}
    </div>
  );
};
const Bubble: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = CREAM, size = 70 }) => (
  <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: size, color: INK, background: color, border: `5px solid ${INK}`, borderRadius: 28, padding: "4px 26px", boxShadow: "0 14px 30px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>
    {children}
    <div style={{ position: "absolute", left: 30, bottom: -22, width: 30, height: 30, background: color, borderRight: `5px solid ${INK}`, borderBottom: `5px solid ${INK}`, transform: "rotate(45deg)" }} />
  </div>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, x, y, children, color = RED, size = 90 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 400, width: 800, top: y - 70, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `9px solid ${color}`, borderRadius: 20, padding: "4px 34px", letterSpacing: 2, background: "rgba(20,8,30,0.65)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};



// ---------- piezas propias ----------
const Img2: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => <Img src={src} style={{ display: "block", ...style }} />;

// Navegador dibujado
const Browser: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; p?: number; url?: string }> = ({ x, y, w, h, children, p = 1, url }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${0.5 + 0.5 * p}) translateY(${(1 - p) * 120}px)`, opacity: clamp01(p * 2.5), borderRadius: 26, background: "#141a2c", border: `6px solid ${INK}`, boxShadow: `0 30px 70px rgba(0,0,0,0.55), inset 0 0 0 3px #4b5378`, overflow: "hidden" }}>
    <div style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", background: "#22283f" }}>
      {[RED, GOLD, GREEN].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
      ))}
      <div style={{ marginLeft: 14, flex: 1, height: 30, borderRadius: 15, background: "#0f1424", fontFamily: MONO, fontWeight: 700, fontSize: 20, color: "rgba(255,248,236,0.8)", display: "flex", alignItems: "center", paddingLeft: 16 }}>{url ?? ""}</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 52, bottom: 0, overflow: "hidden" }}>{children}</div>
  </div>
);

// Tarjeta de tutorial (miniatura de vídeo + barra de progreso)
const TutCard: React.FC<{ w?: number; hue?: number; prog?: number; x?: boolean }> = ({ w = 200, hue = 0, prog = -1, x = false }) => {
  const k = w / 200;
  return (
    <div style={{ width: w, borderRadius: 18 * k, background: "#fff", border: `${5 * k}px solid ${INK}`, overflow: "hidden", boxShadow: "0 14px 30px rgba(0,0,0,0.45)", position: "relative" }}>
      <div style={{ height: 110 * k, background: `linear-gradient(135deg, hsl(${hue},80%,62%), hsl(${hue + 40},75%,45%))`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={56 * k} height={56 * k} viewBox="0 0 56 56">
          <circle cx={28} cy={28} r={26} fill="rgba(0,0,0,0.35)" />
          <path d="M22 16 L40 28 L22 40 Z" fill="#fff" />
        </svg>
      </div>
      <div style={{ padding: `${10 * k}px ${12 * k}px` }}>
        <div style={{ height: 10 * k, width: "85%", borderRadius: 5, background: "#c9cbd6" }} />
        <div style={{ height: 10 * k, width: "55%", borderRadius: 5, background: "#dfe0e8", marginTop: 7 * k }} />
        {prog >= 0 ? (
          <div style={{ marginTop: 10 * k, height: 14 * k, borderRadius: 7 * k, background: "#e7e2d6", border: `${3 * k}px solid ${INK}`, overflow: "hidden" }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", background: RED }} />
          </div>
        ) : null}
      </div>
      {x ? (
        <svg width={w} height={w} viewBox="0 0 100 100" style={{ position: "absolute", left: 0, top: 10 * k }}>
          <path d="M25 25 L75 75 M75 25 L25 75" stroke={RED} strokeWidth={13} strokeLinecap="round" />
          <path d="M25 25 L75 75 M75 25 L25 75" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
        </svg>
      ) : null}
    </div>
  );
};

// Iconos de caminos
const PathIcon: React.FC<{ k: string; s?: number }> = ({ k, s = 90 }) => {
  if (k === "front")
    return (
      <svg width={s} height={s} viewBox="0 0 90 90">
        <rect x={6} y={14} width={78} height={60} rx={10} fill="#5aa9ff" stroke={INK} strokeWidth={6} />
        <text x={45} y={56} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={30} fill="#fff">{"</>"}</text>
      </svg>
    );
  if (k === "back")
    return (
      <svg width={s} height={s} viewBox="0 0 90 90">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={12} y={10 + i * 24} width={66} height={20} rx={6} fill="#8b7bff" stroke={INK} strokeWidth={5} />
            <circle cx={24} cy={20 + i * 24} r={4} fill={GREEN} />
          </g>
        ))}
      </svg>
    );
  if (k === "ciber")
    return (
      <svg width={s} height={s} viewBox="0 0 90 90">
        <path d="M45 6 L78 18 L78 44 C78 64 62 78 45 84 C28 78 12 64 12 44 L12 18 Z" fill={GREEN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={34} y={42} width={22} height={18} rx={4} fill={INK} />
        <path d="M38 42 V34 A7 7 0 0 1 52 34 V42" stroke={INK} strokeWidth={5} fill="none" />
      </svg>
    );
  if (k === "ia")
    return (
      <svg width={s} height={s} viewBox="0 0 90 90">
        {[0, 1, 2].map((i) => (
          <g key={i} fill="#cfd5ef" stroke={INK} strokeWidth={3}>
            <rect x={28 + i * 14} y={2} width={7} height={12} rx={2} />
            <rect x={28 + i * 14} y={76} width={7} height={12} rx={2} />
            <rect x={2} y={28 + i * 14} width={12} height={7} rx={2} />
            <rect x={76} y={28 + i * 14} width={12} height={7} rx={2} />
          </g>
        ))}
        <rect x={12} y={12} width={66} height={66} rx={12} fill={VIOLET} stroke={INK} strokeWidth={6} />
        <text x={45} y={56} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={30} fill="#fff">IA</text>
      </svg>
    );
  return (
    <svg width={s} height={s} viewBox="0 0 90 90">
      <path d="M18 26 H72 C82 26 88 40 86 58 C84 72 74 72 68 62 L62 54 H28 L22 62 C16 72 6 72 4 58 C2 40 8 26 18 26 Z" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={20} y={38} width={16} height={5} rx={2} fill={INK} />
      <rect x={25.5} y={32.5} width={5} height={16} rx={2} fill={INK} />
      <circle cx={62} cy={36} r={4.5} fill={RED} />
      <circle cx={70} cy={44} r={4.5} fill={GREEN} />
    </svg>
  );
};
const PATHS = [
  { k: "front", label: "Frontend", at: () => T.frontend, x: 150, y: 610 },
  { k: "back", label: "Backend", at: () => T.backend, x: 335, y: 470 },
  { k: "ciber", label: "Ciber", at: () => T.ciber, x: 540, y: 420 },
  { k: "ia", label: "IA", at: () => T.inteligencia, x: 745, y: 470 },
  { k: "juegos", label: "Juegos", at: () => T.videojuegos, x: 930, y: 610 },
];

const IconCard: React.FC<{ k: string; label?: string; size?: number }> = ({ k, label, size = 170 }) => (
  <div style={{ width: size, padding: "14px 0 10px", borderRadius: 30, background: "linear-gradient(160deg,#ffffff,#f1ece2)", border: `5px solid ${INK}`, boxShadow: "0 18px 40px rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <PathIcon k={k} s={size * 0.52} />
    {label ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size * 0.17, color: INK, marginTop: 4 }}>{label}</div> : null}
  </div>
);

// Cartel de cruce de caminos
const Signpost: React.FC<{ p: number }> = ({ p }) => {
  const { t } = useT();
  const arms = [
    { a: -24, c: "#5aa9ff", y: 120 },
    { a: 196, c: GOLD, y: 190 },
    { a: -8, c: VIOLET, y: 260 },
    { a: 172, c: GREEN, y: 330 },
    { a: 14, c: RED, y: 400 },
  ];
  return (
    <svg width={700} height={620} viewBox="0 0 700 620" style={{ overflow: "visible" }}>
      <rect x={334} y={70} width={32} height={540} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
      {arms.map((m, i) => {
        const pp = clamp01(p * 5 - i * 0.6);
        const wob = Math.sin(t * 3 + i) * 3;
        return (
          <g key={i} transform={`translate(350 ${m.y}) rotate(${m.a + wob}) scale(${pp})`}>
            <path d="M0 -28 H190 L230 0 L190 28 H0 Z" fill={m.c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <rect x={30} y={-6} width={110} height={12} rx={6} fill="rgba(255,255,255,0.65)" />
          </g>
        );
      })}
      <ellipse cx={350} cy={612} rx={120} ry={16} fill="rgba(10,10,40,0.4)" />
    </svg>
  );
};

// Mapa enrollado con candado (la guía secreta)
const SecretMap: React.FC<{ p: number; glow: number }> = ({ p, glow }) => {
  const { t } = useT();
  return (
    <div style={{ position: "relative", width: 520, height: 420, transform: `scale(${p}) rotate(${(1 - p) * -14 + Math.sin(t * 1.6) * 2}deg)` }}>
      <div style={{ position: "absolute", left: -120, top: -120, width: 760, height: 660, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,210,120,${0.35 + 0.35 * glow}), transparent 62%)` }} />
      <svg width={520} height={420} viewBox="0 0 520 420" style={{ position: "absolute" }}>
        <rect x={40} y={40} width={440} height={340} rx={16} fill="#f6e7c4" stroke={INK} strokeWidth={8} />
        <path d="M90 320 C150 260 130 200 210 180 S330 220 360 150 S420 90 440 90" stroke="#c0763c" strokeWidth={9} fill="none" strokeDasharray="20 16" strokeLinecap="round" />
        <path d="M425 70 L455 110 M455 70 L425 110" stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <rect x={10} y={22} width={52} height={376} rx={24} fill="#e8cf98" stroke={INK} strokeWidth={8} />
        <rect x={458} y={22} width={52} height={376} rx={24} fill="#e8cf98" stroke={INK} strokeWidth={8} />
        <g transform="translate(260 260)">
          <path d="M-34 -30 V-52 A34 34 0 0 1 34 -52 V-30" stroke={INK} strokeWidth={12} fill="none" />
          <rect x={-56} y={-34} width={112} height={92} rx={16} fill={GOLD} stroke={INK} strokeWidth={8} />
          <circle cx={0} cy={4} r={11} fill={INK} />
          <rect x={-5} y={4} width={10} height={26} rx={4} fill={INK} />
        </g>
      </svg>
    </div>
  );
};

// Estrella grande con contador
const BigStar: React.FC<{ x: number; y: number; p: number; v: string }> = ({ x, y, p, v }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x - 200, top: y - 200, width: 400, height: 400, transform: `scale(${p}) rotate(${(1 - p) * 90 + Math.sin(t * 2) * 4}deg)` }}>
      <svg width={400} height={400} viewBox="0 0 100 100" style={{ position: "absolute", filter: `drop-shadow(0 0 ${18 + 6 * Math.sin(t * 5)}px ${GOLD})` }}>
        <path d="M50 4 L62 36 L96 37 L69 58 L79 92 L50 72 L21 92 L31 58 L4 37 L38 36 Z" fill={GOLD} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M50 14 L58 37 L50 32 Z" fill="#fff3c4" opacity={0.8} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 110, color: CREAM, WebkitTextStroke: `4px ${INK}`, textShadow: `0 6px 0 ${INK}, 0 0 30px ${GOLD}` }}>{v}</div>
    </div>
  );
};

// Trofeo TOP 10
const Trophy: React.FC<{ p: number }> = ({ p }) => {
  const { t } = useT();
  return (
    <svg width={360} height={420} viewBox="0 0 360 420" style={{ transform: `scale(${p}) translateY(${Math.sin(t * 2.4) * 6}px)`, overflow: "visible", filter: `drop-shadow(0 0 30px ${GOLD}aa)` }}>
      <path d="M70 60 C10 60 10 160 90 170" stroke={INK} strokeWidth={26} fill="none" />
      <path d="M70 60 C10 60 10 160 90 170" stroke={GOLD} strokeWidth={14} fill="none" />
      <path d="M290 60 C350 60 350 160 270 170" stroke={INK} strokeWidth={26} fill="none" />
      <path d="M290 60 C350 60 350 160 270 170" stroke={GOLD} strokeWidth={14} fill="none" />
      <path d="M60 30 H300 V110 C300 190 240 240 180 240 C120 240 60 190 60 110 Z" fill={GOLD} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={155} y={236} width={50} height={70} fill="#e3a52c" stroke={INK} strokeWidth={9} />
      <rect x={95} y={300} width={170} height={56} rx={12} fill="#8a5a3a" stroke={INK} strokeWidth={9} />
      <text x={180} y={170} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={120} fill={INK}>10</text>
      <text x={180} y={84} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={40} fill={INK}>TOP</text>
      <path d="M90 50 L110 50 L100 130 Z" fill="#fff6c8" opacity={0.6} />
    </svg>
  );
};

// Nodo amarillo al estilo roadmap
const Node: React.FC<{ label: string; done: number; w?: number }> = ({ label, done, w = 360 }) => (
  <div style={{ position: "relative", width: w, height: 78, borderRadius: 12, background: done > 0.5 ? "#d9f5c8" : YEL, border: `5px solid ${INK}`, boxShadow: "0 10px 24px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>
    <span style={{ textDecoration: done > 0.5 ? "line-through" : "none", textDecorationThickness: 3, opacity: done > 0.5 ? 0.6 : 1 }}>{label}</span>
    <div style={{ position: "absolute", right: -26, top: -22, width: 64, height: 64, borderRadius: 32, background: GREEN, border: `5px solid ${INK}`, transform: `scale(${done})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={38} height={38} viewBox="0 0 38 38">
        <path d="M7 20 L15 28 L31 10" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

// Puntero de ratón
const Pointer: React.FC<{ x: number; y: number; click?: number }> = ({ x, y, click = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    {click > 0 && click < 1 ? <div style={{ position: "absolute", left: -40 * click, top: -40 * click, width: 80 * click, height: 80 * click, borderRadius: "50%", border: `6px solid ${K.teal}`, opacity: 1 - click }} /> : null}
    <svg width={70} height={84} viewBox="0 0 70 84" style={{ transform: `scale(${1 - 0.15 * Math.sin(clamp01(click) * Math.PI)})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}>
      <path d="M4 4 L4 64 L20 50 L32 76 L44 70 L32 46 L54 46 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  </div>
);

// ---------- escenas ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p1 = sp(0.02, 200, 12);
  const out1 = ease(t, T.quedate - 0.2, 0.3);
  const q = t >= T.empezar - 0.1 ? sp(T.empezar - 0.1, 260, 9) : 0;
  const m = t >= T.quedate - 0.05 ? sp(T.quedate - 0.05, 190, 12) : 0;
  const glow = t >= T.mejor ? 0.5 + 0.5 * Math.sin((t - T.mejor) * 6) : 0;
  const orb = t >= T.encima ? sp(T.encima, 200, 12) : 0;
  const icons = ["front", "ciber", "juegos", "ia"];
  return (
    <>
      {out1 < 1 ? (
        <Abs style={{ left: 540 - 350, top: 420, opacity: 1 - out1, transform: `translateY(${(1 - p1) * 200 - out1 * 80}px) scale(${1 - out1 * 0.2})` }}>
          <Signpost p={p1} />
          <Abs style={{ left: 470, top: -10, transform: `scale(${q * (1 + 0.08 * Math.sin(t * 9))}) rotate(${Math.sin(t * 5) * 8}deg)` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: RED, textShadow: `0 0 40px ${RED}, 0 8px 0 ${INK}`, WebkitTextStroke: `6px ${INK}` }}>?</div>
          </Abs>
        </Abs>
      ) : null}
      {m > 0 ? (
        <Abs style={{ left: 540 - 260, top: 520 }}>
          <SecretMap p={m} glow={glow} />
        </Abs>
      ) : null}
      {icons.map((k, i) => {
        if (!orb) return null;
        const a = (i / icons.length) * Math.PI * 2 + t * 1.1;
        return (
          <Abs key={k} style={{ left: 540 + Math.cos(a) * 370 - 75, top: 730 + Math.sin(a) * 250 - 85, transform: `scale(${orb})` }}>
            <IconCard k={k} size={150} />
          </Abs>
        );
      })}
      <Sparks at={T.mejor} x={540} y={730} n={16} color={GOLD} dist={420} />
    </>
  );
};

const PILE = Array.from({ length: 16 }).map((_, i) => ({ x: 120 + rnd(i + 1) * 840, y: 560 + rnd(i + 30) * 440, r: (rnd(i + 60) - 0.5) * 50, d: rnd(i + 90) * 1.4, hue: Math.floor(rnd(i + 7) * 360) }));
const Overload: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const dim = ease(t, T.uno - 0.1, 0.3);
  const yt = t >= T.youtube - 0.1 ? sp(T.youtube - 0.1, 220, 11) : 0;
  const mil = t >= T.mil ? sp(T.mil, 260, 10) : 0;
  const tug = t >= T.uno ? 1 : 0;
  const out2 = ease(t, T.acabas - 0.25, 0.3);
  const tiles = [
    { src: ref("python_c.svg"), at: T.python, x: 200, y: 640, glow: "#3776AB" },
    { src: ref("javascript_c.svg"), at: T.javascript, x: 880, y: 640, glow: "#F7DF1E" },
  ];
  return (
    <>
      {out2 < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - out2 }}>
          {PILE.map((c, i) => {
            const t0 = T.problema - 0.1 + c.d * 1.6;
            if (t < t0) return null;
            const p = sp(t0, 170, 13);
            return (
              <Abs key={i} style={{ left: c.x - 90, top: c.y - 80 - (1 - p) * 900, transform: `rotate(${c.r}deg) scale(${1 - dim * 0.15})`, opacity: 1 - dim * 0.65, filter: dim > 0.1 ? `blur(${dim * 4}px)` : undefined }}>
                <TutCard w={180} hue={c.hue} />
              </Abs>
            );
          })}
          {yt > 0 ? (
            <Abs style={{ left: 0, top: 0, opacity: 1 - dim }}>
              <Tile x={540} y={720} size={240} src={ref("youtube_c.svg")} p={yt} glow="#FF0033" />
              {mil > 0 ? (
                <Abs style={{ left: 600, top: 560, transform: `scale(${mil}) rotate(10deg)` }}>
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff", background: "#FF0033", border: `5px solid ${INK}`, borderRadius: 40, padding: "2px 26px", boxShadow: "0 10px 24px rgba(0,0,0,0.5)" }}>+1000</div>
                </Abs>
              ) : null}
            </Abs>
          ) : null}
          {tug ? (
            <>
              <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
                {[
                  { x: 200, y: 640, at: T.python },
                  { x: 880, y: 640, at: T.javascript },
                  { x: 540, y: 470, at: T.ia },
                ].map((a, i) => {
                  const p = ease(t, a.at, 0.35);
                  const sx = 540;
                  const sy = 900;
                  return p > 0 ? <line key={i} x1={sx} y1={sy} x2={sx + (a.x - sx) * p * 0.78} y2={sy + (a.y - sy) * p * 0.78} stroke={CREAM} strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" /> : null;
                })}
              </svg>
              {tiles.map((x, i) => (t >= x.at - 0.1 ? <Tile key={i} x={x.x} y={x.y} size={200} src={x.src} p={sp(x.at - 0.1, 220, 11)} rot={i ? 8 : -8} glow={x.glow} /> : null))}
              {t >= T.ia - 0.1 ? (
                <Abs style={{ left: 540 - 95, top: 470 - 95, transform: `scale(${sp(T.ia - 0.1, 220, 11)})` }}>
                  <PathIcon k="ia" s={190} />
                </Abs>
              ) : null}
              <Abs style={{ left: 540 - 50, top: 850, transform: `rotate(${Math.sin(t * 8) * 12}deg)` }}>
                <div style={{ width: 100, height: 100, borderRadius: 50, background: K.teal, border: `6px solid ${INK}`, boxShadow: `0 0 30px ${K.teal}` }} />
              </Abs>
            </>
          ) : null}
        </Abs>
      ) : null}
      {t >= T.acabas - 0.15 ? <Jumps /> : null}
    </>
  );
};

// Saltar de curso en curso sin terminar ninguno
const Jumps: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const xs = [165, 395, 625, 855];
  const progs = [0.35, 0.2, 0.5, 0.15];
  const t0 = T.saltando - 0.1;
  const t1 = T.ninguno - 0.15;
  const step = (t1 - t0) / 4;
  const idx = Math.min(3, Math.max(0, Math.floor((t - t0) / step)));
  const fr = clamp01((t - t0 - idx * step) / step);
  const bx = t < t0 ? xs[0] : xs[idx];
  const nx = xs[Math.min(3, idx + 1)];
  const along = idx < 3 ? ease(t, t0 + idx * step + step * 0.6, step * 0.4) : 0;
  const ballX = bx + (nx - bx) * along;
  const ballY = 640 - Math.sin(along * Math.PI) * 170;
  const xMark = t >= T.ninguno;
  return (
    <>
      {xs.map((x, i) => {
        const p = sp(T.acabas - 0.15 + i * 0.08, 200, 12);
        const reach = t0 + i * step;
        const prog = progs[i] * clamp01((t - reach) / (step * 0.6));
        return (
          <Abs key={i} style={{ left: x - 100, top: 700, transform: `translateY(${(1 - p) * 300}px) rotate(${(i - 1.5) * 3}deg)`, opacity: clamp01(p * 2) }}>
            <TutCard w={200} hue={i * 80 + 20} prog={prog} x={xMark && i <= 3 && t >= T.ninguno + i * 0.08} />
          </Abs>
        );
      })}
      {!xMark ? <div style={{ position: "absolute", left: ballX - 40, top: ballY - 40 + (fr < 0.6 ? 0 : 0), width: 80, height: 80, borderRadius: 40, background: K.teal, border: `6px solid ${INK}`, boxShadow: `0 0 26px ${K.teal}` }} /> : null}
    </>
  );
};

const MESSY = Array.from({ length: 9 }).map((_, i) => ({ x: 140 + rnd(i + 200) * 800, y: 520 + rnd(i + 230) * 520, r: (rnd(i + 260) - 0.5) * 70, hue: Math.floor(rnd(i + 290) * 360) }));
const ReHook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const order = ease(t, T.ordenado - 0.05, 0.6, Easing.inOut(Easing.cubic));
  const win = t >= T.web - 0.1 ? sp(T.web - 0.1, 200, 13) : 0;
  const winOut = ease(t, T.tiene - 0.2, 0.35);
  const gh = t >= T.tiene - 0.1 ? sp(T.tiene - 0.1, 220, 11) : 0;
  const star = t >= T.tiene + 0.05 ? sp(T.tiene + 0.05, 200, 10) : 0;
  const cnt = Math.round(300000 * Math.min(1, ease(t, T.num300 - 0.1, 0.9)));
  const txt = cnt >= 300000 ? "+300K" : cnt > 0 ? cnt.toLocaleString("es-ES") : "";
  const starOut = ease(t, T.esta - 0.2, 0.35);
  const tro = t >= T.esta - 0.05 ? sp(T.esta - 0.05, 200, 11) : 0;
  const cardsOut = ease(t, T.ordenado + 0.6, 0.3);
  return (
    <>
      {winOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - winOut, transform: `scale(${1 - winOut * 0.3})`, transformOrigin: "540px 760px" }}>
          <Browser x={540} y={790} w={860} h={560} p={win} url="??????????">
            <Img2 src={ref("c_home.png")} style={{ width: 860, filter: `blur(${22 - 8 * order}px) saturate(1.3)`, transform: "scale(1.08)" }} />
            <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 220, color: GOLD, WebkitTextStroke: `6px ${INK}`, textShadow: `0 8px 0 ${INK}, 0 0 40px ${GOLD}`, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>?</div>
            </AbsoluteFill>
          </Browser>
          {cardsOut < 1
            ? MESSY.map((c, i) => {
                const gx = 540 - 240 + (i % 3) * 240;
                const gy = 640 + Math.floor(i / 3) * 150;
                const x = c.x + (gx - c.x) * order;
                const y = c.y + (gy - c.y) * order;
                return (
                  <Abs key={i} style={{ left: x - 80, top: y - 60, transform: `rotate(${c.r * (1 - order)}deg) scale(${(0.8 + 0.1 * order) * (1 - cardsOut)})`, opacity: 1 - cardsOut }}>
                    <TutCard w={160} hue={c.hue} />
                  </Abs>
                );
              })
            : null}
        </Abs>
      ) : null}
      {gh > 0 && starOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - starOut }}>
          <Tile x={250} y={700} size={230} src={ref("github_c.svg")} p={gh} />
          <BigStar x={740} y={640} p={star} v={txt} />
        </Abs>
      ) : null}
      {tro > 0 ? (
        <>
          <Abs style={{ left: 540 - 450, top: 760 - 450, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD}55, transparent 60%)`, opacity: tro, transform: `rotate(${t * 30}deg)` }} />
          <Abs style={{ left: 540 - 180, top: 520 }}>
            <Trophy p={tro} />
          </Abs>
          <Tile x={850} y={520} size={150} src={ref("github_c.svg")} p={tro} rot={10} />
          <Sparks at={T.diez} x={540} y={700} n={18} color={GOLD} dist={460} />
        </>
      ) : null}
      <Burst at={T.bueno} x={540} y={760} color={GOLD} r={520} />
    </>
  );
};

const Paths: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fan = t >= T.eliges - 0.1;
  const big = t >= T.cien - 0.1 ? sp(T.cien - 0.1, 240, 10) : 0;
  const mapIn = t >= T.mapa - 0.5 ? sp(T.mapa - 0.5, 180, 14) : 0;
  const pathsOut = ease(t, T.mapa - 0.6, 0.35);
  const scroll = clamp01((t - T.mapa) / 3.6);
  const pin = t >= T.vale - 0.1 ? sp(T.vale - 0.1, 220, 11) : 0;
  return (
    <>
      {pathsOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - pathsOut }}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            {fan
              ? PATHS.map((pt, i) => {
                  const p = ease(t, T.eliges - 0.05 + i * 0.08, 0.5);
                  const d = `M540 1010 C540 ${860 - i * 0} ${pt.x} ${pt.y + 260} ${pt.x} ${pt.y + 60}`;
                  return (
                    <g key={i}>
                      <path d={d} stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
                      <path d={d} stroke="#e9c58b" strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
                      <path d={d} stroke="#fff8e0" strokeWidth={4} fill="none" pathLength={1} strokeDasharray="0.03 0.03" opacity={p > 0.95 ? 0.9 : 0} />
                    </g>
                  );
                })
              : null}
          </svg>
          {pin > 0 ? (
            <Abs style={{ left: 540 - 55, top: 940 - 110, transform: `scale(${pin * (1.6 - 0.6 * ease(t, T.eliges - 0.1, 0.4))}) translateY(${Math.sin(t * 4) * 6}px)` }}>
              <svg width={110} height={130} viewBox="0 0 110 130">
                <path d="M55 124 C30 90 8 70 8 46 A47 47 0 0 1 102 46 C102 70 80 90 55 124 Z" fill={RED} stroke={INK} strokeWidth={7} />
                <circle cx={55} cy={46} r={18} fill={CREAM} stroke={INK} strokeWidth={5} />
              </svg>
            </Abs>
          ) : null}
          {t < T.eliges + 0.3 && pin > 0 ? (
            <div style={{ position: "absolute", left: 600, top: 640, transform: `scale(${pin * (1 - ease(t, T.eliges, 0.3))}) rotate(${Math.sin(t * 4) * 6}deg)` }}>
              <Bubble size={130}>?</Bubble>
            </div>
          ) : null}
          {PATHS.map((pt, i) => {
            const at = pt.at();
            if (t < at - 0.15) return null;
            const p = sp(at - 0.15, 230, 11);
            const s = 1 - big * 0.12;
            return (
              <Abs key={i} style={{ left: pt.x - 85, top: pt.y - 100, transform: `scale(${p * s}) rotate(${(1 - p) * 30}deg)` }}>
                <IconCard k={pt.k} label={pt.label} size={170} />
              </Abs>
            );
          })}
          {big > 0 ? (
            <Abs style={{ left: 540 - 200, top: 640, width: 400, textAlign: "center", transform: `scale(${big})` }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 210, lineHeight: 1, color: GOLD, WebkitTextStroke: `6px ${INK}`, textShadow: `0 9px 0 ${INK}, 0 0 50px ${GOLD}88` }}>97</div>
            </Abs>
          ) : null}
          <Sparks at={T.cien} x={540} y={740} n={16} color={GOLD} dist={420} />
        </Abs>
      ) : null}
      {mapIn > 0 ? <MapCard p={mapIn} scroll={scroll} /> : null}
    </>
  );
};

// Mapa real (Frontend) que baja solo; números de orden y etiqueta "opcional"
const MapCard: React.FC<{ p: number; scroll: number }> = ({ p, scroll }) => {
  const { t } = useT();
  const sp = useSp();
  const W = 700;
  const H = 660;
  const imgW = 1100;
  const nums = [0, 1, 2].map((i) => (t >= T.orden - 0.2 + i * 0.18 ? sp(T.orden - 0.2 + i * 0.18, 260, 11) : 0));
  const opt = t >= T.opcional - 0.1 ? sp(T.opcional - 0.1, 240, 11) : 0;
  const learn = t >= T.aprender - 0.1 ? 0.5 + 0.5 * Math.sin((t - T.aprender) * 7) : 0;
  return (
    <div style={{ position: "absolute", left: 540 - W / 2, top: 760 - H / 2, width: W, height: H, transform: `scale(${0.5 + 0.5 * p}) rotate(${(1 - p) * -8}deg)`, opacity: clamp01(p * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "#fff", border: `7px solid ${INK}`, overflow: "hidden", boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 ${30 * learn}px ${YEL}` }}>
        <Img2 src={ref("c_frontend_largo.png")} style={{ position: "absolute", left: -380, top: -scroll * 1500, width: imgW }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(transparent, rgba(255,255,255,0.95))" }} />
      </div>
      {nums.map((n, i) =>
        n > 0 ? (
          <div key={i} style={{ position: "absolute", left: -46, top: 90 + i * 170, width: 92, height: 92, borderRadius: 46, background: K.teal, border: `6px solid ${INK}`, transform: `scale(${n})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, boxShadow: "0 10px 24px rgba(0,0,0,0.45)" }}>
            {i + 1}
          </div>
        ) : null,
      )}
      {opt > 0 ? (
        <div style={{ position: "absolute", right: -50, top: 300, transform: `scale(${opt}) rotate(6deg)`, padding: "8px 26px", borderRadius: 18, background: "rgba(255,255,255,0.95)", border: `6px dashed ${VIOLET}`, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: VIOLET, boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>opcional</div>
      ) : null}
    </div>
  );
};

const Reveal: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const logoP = t >= T.roadmap - 0.15 ? sp(T.roadmap - 0.15, 200, 10) : 0;
  const win = sp(T.llama - 0.1, 190, 13);
  const toMap = t >= T.pinchas - 0.1;
  const cur = ease(t, T.pinchas, 0.6, Easing.inOut(Easing.cubic));
  const click = clamp01((t - T.tema) / 0.45);
  const panel = t >= T.tema + 0.15 ? sp(T.tema + 0.15, 200, 14) : 0;
  const winOut = ease(t, T.vas - 0.25, 0.3);
  return (
    <>
      <Burst at={T.roadmap} x={540} y={720} color={K.teal} r={560} />
      {winOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - winOut, transform: `scale(${1 - winOut * 0.2})`, transformOrigin: "540px 800px" }}>
          <Browser x={540} y={810} w={900} h={560} p={win} url="roadmap.sh">
            {!toMap ? (
              <Img2 src={ref("c_home.png")} style={{ width: 900, transform: `scale(${1.02 + 0.05 * clamp01((t - T.llama) / 2)})`, transformOrigin: "50% 0" }} />
            ) : (
              <>
                <Img2 src={ref("c_frontend_top.png")} style={{ position: "absolute", left: -330, top: -110, width: 1500 }} />
                <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 440, transform: `translateX(${(1 - panel) * 460}px)`, boxShadow: "-20px 0 40px rgba(0,0,0,0.35)", background: "#fff", overflow: "hidden" }}>
                  <Img2 src={ref("c_nodo.png")} style={{ width: 440 }} />
                </div>
              </>
            )}
          </Browser>
          {toMap && panel < 0.9 ? <Pointer x={760 - 380 * cur} y={1000 - 210 * cur} click={click} /> : null}
        </Abs>
      ) : null}
      {logoP > 0 && winOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - winOut }}>
          <Tile x={540} y={430 + 30} size={170} src={ref("roadmapdotsh_c.svg")} p={logoP} glow={K.teal} />
        </Abs>
      ) : null}
      <Sparks at={T.roadmap} x={540} y={470} n={18} color={K.teal} dist={460} />
      {t >= T.vas - 0.2 ? <Progress /> : null}
    </>
  );
};

const NODES = ["Internet", "HTML", "CSS", "JavaScript", "Git"];
const Progress: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const t0 = T.marcando;
  const t1 = T.progreso - 0.1;
  const n = NODES.length;
  const doneCount = 3;
  const bar = ease(t, T.progreso - 0.1, 0.6);
  const out = ease(t, T.cual - 0.2, 0.3);
  return (
    <Abs style={{ inset: 0, opacity: 1 - out }}>
      {NODES.map((lb, i) => {
        const p = sp(T.vas - 0.2 + i * 0.07, 220, 12);
        const at = t0 + (i * (t1 - t0)) / doneCount;
        const d = i < doneCount && t >= at ? sp(at, 300, 10) : 0;
        return (
          <Abs key={lb} style={{ left: 540 - 180 + (i % 2 ? 40 : -40), top: 420 + i * 100, transform: `translateX(${(1 - p) * (i % 2 ? 600 : -600)}px)` }}>
            <Node label={lb} done={d} />
          </Abs>
        );
      })}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={540} y1={380} x2={540} y2={940} stroke="#3c7cff" strokeWidth={8} opacity={0.0} />
      </svg>
      <Abs style={{ left: 190, top: 940, width: 700 }}>
        <div style={{ height: 50, borderRadius: 25, background: "rgba(255,248,236,0.18)", border: `5px solid ${INK}`, overflow: "hidden", opacity: ease(t, T.progreso - 0.3, 0.2) }}>
          <div style={{ width: `${60 * bar}%`, height: "100%", background: `linear-gradient(90deg, ${GREEN}, ${K.teal})` }} />
        </div>
        <div style={{ position: "absolute", right: -10, top: -86, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: GREEN, WebkitTextStroke: `3px ${INK}`, textShadow: `0 5px 0 ${INK}`, opacity: bar }}>{Math.round(60 * bar)}%</div>
      </Abs>
      <Stamp at={T.gratis - 0.05} x={540} y={680} size={120} color={GREEN}>
        GRATIS
      </Stamp>
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.cual - 0.1, 180, 12);
  const out = ease(t, T.sigueme - 0.3, 0.3);
  return (
    <Abs style={{ inset: 0, opacity: 1 - out }}>
      {PATHS.map((pt, i) => {
        const a = (i / PATHS.length) * Math.PI * 2 + t * 0.9;
        return (
          <Abs key={pt.k} style={{ left: 540 + Math.cos(a) * 320 - 70, top: 740 + Math.sin(a) * 230 - 80, transform: `scale(${p})` }}>
            <IconCard k={pt.k} size={140} />
          </Abs>
        );
      })}
      <div style={{ position: "absolute", left: 540 - 70, top: 680, transform: `scale(${p})` }}>
        <Bubble size={110}>?</Bubble>
      </div>
    </Abs>
  );
};

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={T.porque - 0.15}>
      <Hook />
    </Seg>
    <Seg from={T.porque - 0.1} to={T.pero - 0.15}>
      <Overload />
    </Seg>
    <Seg from={T.pero - 0.1} to={T.vale - 0.15}>
      <ReHook />
    </Seg>
    <Seg from={T.vale - 0.1} to={T.llama - 0.15}>
      <Paths />
    </Seg>
    <Seg from={T.llama - 0.1} to={T.cual - 0.15}>
      <Reveal />
    </Seg>
    <Seg from={T.cual - 0.1} to={DURATION + 5}>
      <Outro />
      <Phone />
    </Seg>
  </>
);
const Phone: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.25) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.8} top={560} />
    </Abs>
  );
};

export const RoadmapReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flashes = [T.quedate, T.porque, T.youtube, T.uno, T.acabas, T.bueno, T.tiene, T.esta, T.vale, T.eliges, T.cien, T.mapa, T.roadmap, T.pinchas, T.marcando, T.gratis, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const shakeAt = [T.bueno, T.roadmap].find((s) => t > s && t < s + 0.45);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.45) * 16 : 0;
  const redPulse = t > T.ninguno && t < T.ninguno + 0.6 ? 1 - (t - T.ninguno) / 0.6 : 0;
  return (
    <AbsoluteFill style={{ background: "#1b1240" }}>
      <DuskBg />
      <AbsoluteFill style={{ transform: sh ? `translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : undefined }}>
        <Scenes />
      </AbsoluteFill>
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/roadmap-sh.wav")} />}
    </AbsoluteFill>
  );
};
