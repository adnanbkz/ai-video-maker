// Vídeo: de piedra a procesador (2026-10-31). Recreación (con guion propio) de un reel que Adnan subió: una piedra que
// se convierte paso a paso en el procesador de tu móvil (cuarzo → silicio → lingote → obleas → luz → ácido → dopado →
// capas → cobre → chip). Formato "presentador abajo" de BuscaReel: mascota explicando abajo, 1–3 palabras arriba,
// ilustración grande en el centro, con fotos reales (cuarzo, oblea) de Wikimedia Commons.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../piedra.timing.json";
import envJson from "../piedra.env.json";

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
const ORANGE = "#FF8A3D";
const SI = "#35E5E4";
const OX = "#FF4D6A";
const COPPER = "#E8875A";
const GOLD = "#F4C04E";
const VIOLET = "#9B6BFF";
const ACID = "#7CFF6B";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/piedra/${f}`);

// ---------- momentos clave (anclados a la voz) ----------
const T = {
  piedra: A("piedra"),
  meses: A("meses"),
  cerebro: A("cerebro"),
  movil: A("movil|móvil"),
  como: A("como|cómo"),
  martillazos: A("martillazos"),
  brilla: A("brilla"),
  cuarzo: A("cuarzo"),
  silicio: A("silicio"),
  oxigeno: A("oxigeno|oxígeno"),
  horno: A("horno"),
  grados: A("grados"),
  carbon: A("carbon|carbón"),
  carbon2: A("carbon|carbón", 1),
  roba: A("roba"),
  silicio2: A("silicio", 1),
  casi2: A("casi", 1),
  chip: A("chip"),
  basura: A("basura"),
  evaporas: A("evaporas"),
  filtras: A("filtras"),
  queda: A("queda"),
  atomo: A("atomo|átomo"),
  intruso: A("intruso"),
  mil: A("mil"),
  millones: A("millones"),
  pero: A("pero"),
  bestia: A("bestia"),
  derrites: A("derrites"),
  semilla: A("semilla"),
  subes: A("subes"),
  girando: A("girando"),
  sale: A("sale"),
  barra: A("barra"),
  cristal2: A("cristal", 1),
  cortas: A("cortas"),
  discos: A("discos"),
  cada2: A("cada", 1),
  caben: A("caben"),
  interruptores: A("interruptores"),
  dibujas: A("dibujas"),
  luz: A("luz"),
  barniz: A("barniz"),
  plantilla: A("plantilla"),
  disparo: A("disparo"),
  acido: A("acido|ácido"),
  muerde: A("muerde"),
  luz2: A("luz", 1),
  disparas: A("disparas"),
  boro: A("boro"),
  fosforo: A("fosforo|fósforo"),
  conduzca: A("conduzca"),
  otra: A("otra"),
  otra2: A("otra", 1),
  decenas: A("decenas"),
  capas: A("capas"),
  autopistas: A("autopistas"),
  cobre: A("cobre"),
  cientos: A("cientos"),
  chips: A("chips"),
  hilos: A("hilos"),
  oro: A("oro"),
  tapa: A("tapa"),
  piedra2: A("piedra", 1),
  piensa: A("piensa"),
  que: A("que|qué", -1),
  flipado: A("flipado"),
  leo: A("leo"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  // el horno y el crisol calientan el fondo
  const heat = Math.max(clamp01((t - T.horno + 0.3) / 0.5) * (1 - clamp01((t - T.chip) / 0.6)), clamp01((t - T.derrites) / 0.5) * (1 - clamp01((t - T.sale) / 0.6)));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160b33 0%, #2a1458 30%, #4a1f6e 56%, #8a3a6e 80%, #e0864c 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.4) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      <div style={{ position: "absolute", left: 540 - 800, top: 700 - 800, width: 1600, height: 1600, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,120,40,0.5) 0%, transparent 60%)", opacity: heat }} />
      {/* ciudad desenfocada con ventanas cálidas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 540, filter: "blur(6px)", opacity: 0.55 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const w = 70 + rnd(i + 5) * 90;
          const h = 160 + rnd(i + 11) * 300;
          const x = i * 92 - 20;
          return (
            <div key={i} style={{ position: "absolute", left: x, bottom: 0, width: w, height: h, background: "#24113f" }}>
              {Array.from({ length: 10 }).map((_, j) => (
                <div key={j} style={{ position: "absolute", left: 10 + (j % 3) * (w / 3.4), top: 16 + Math.floor(j / 3) * 34, width: 12, height: 16, background: rnd(i * 13 + j) > 0.45 ? "rgba(255,190,110,0.85)" : "transparent" }} />
              ))}
            </div>
          );
        })}
      </div>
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

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.cerebro, g: "cheer" },
  { at: T.como, g: "shrug" },
  { at: T.martillazos, g: "point" },
  { at: T.silicio, g: "explain" },
  { at: T.horno, g: "point" },
  { at: T.silicio2, g: "explain" },
  { at: T.casi2, g: "shrug" },
  { at: T.evaporas, g: "explain" },
  { at: T.atomo, g: "point" },
  { at: T.bestia, g: "cheer" },
  { at: T.derrites, g: "explain" },
  { at: T.cortas, g: "point" },
  { at: T.caben, g: "shrug" },
  { at: T.luz, g: "point" },
  { at: T.acido, g: "explain" },
  { at: T.otra, g: "point" },
  { at: T.autopistas, g: "explain" },
  { at: T.piensa, g: "cheer" },
  { at: T.que, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.52;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  // salto de sorpresa en el re-gancho
  const jump = Math.max(0, Math.sin(clamp01((t - T.bestia + 0.05) / 0.45) * Math.PI)) * 60;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.3], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 230, top: 1600, width: 460, height: 56, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1645 - H, transform: `translateY(${(1 - p) * 200 - jump}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["piedra", "cerebro", "martillazos", "cuarzo", "silicio", "oxigeno", "horno", "2.000", "carbon", "puro", "basura", "evaporas", "intruso", "bestia", "semilla", "cristal", "discos", "interruptores", "luz", "barniz", "plantilla", "disparo", "acido", "boro", "fosforo", "capas", "cobre", "chips", "oro", "tapa", "piensa", "noticiasde.ia"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w);
    if (cur.length && (gap > 0.16 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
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
    <Abs style={{ top: 300, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w.replace(/[,.:;¿?¡!…]+/g, "")));
        const txt = w.w === "noticiasde.ia" ? "noticiasde.ia" : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 800 : 600,
              fontSize: 62,
              letterSpacing: -1,
              color: said ? CREAM : "rgba(255,248,236,0.4)",
              padding: key ? "0 12px" : 0,
              borderRadius: 10,
              background: key && said ? "rgba(20,211,214,0.2)" : "transparent",
              boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
              textShadow: said ? "0 0 30px rgba(120,200,255,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- piezas comunes ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.6 + 0.4 * p})` }}>{children}</Abs>;
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean; size?: number }> = ({ at, x, y, children, color = CREAM, dark, size = 34 }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color: dark ? "#1a0f3a" : color, background: dark ? CREAM : "rgba(20,10,46,0.8)", border: dark ? "none" : `2px solid ${color}88`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const BigNum: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, x, y, children, color = CREAM, size = 120 }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -2, textShadow: `0 0 40px ${color}99, 0 8px 0 #18122F`, whiteSpace: "nowrap" }}>{children}</div>
  </Pop>
);
const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.5 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.07, width: w, height: w * 0.14, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(10,5,30,${o}), transparent 70%)` }} />
);

// ---------- dibujos ----------
// Piedra: canto rodado gris con vetas blancas de cuarzo; `crack` 0..1 dibuja grietas
const Rock: React.FC<{ size: number; crack?: number; glow?: number }> = ({ size, crack = 0, glow = 0 }) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 300 234" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${K.teal})` : undefined }}>
    <defs>
      <radialGradient id="rk" cx="38%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#b9b3c4" />
        <stop offset="45%" stopColor="#7d7690" />
        <stop offset="100%" stopColor="#3a3350" />
      </radialGradient>
    </defs>
    <path d="M30 150 C10 100 40 40 110 22 C170 6 250 20 282 80 C302 120 290 186 230 210 C170 232 80 228 46 196 C36 186 34 166 30 150 Z" fill="url(#rk)" stroke="#18122F" strokeWidth={7} strokeLinejoin="round" />
    <path d="M60 80 C110 100 170 70 250 96 M48 140 C120 150 180 120 270 150 M90 196 C140 176 200 190 240 176" stroke="rgba(255,255,255,0.75)" strokeWidth={5} fill="none" strokeLinecap="round" />
    <ellipse cx="100" cy="60" rx="40" ry="16" fill="rgba(255,255,255,0.25)" transform="rotate(-14 100 60)" />
    {[
      [140, 110],
      [200, 130],
      [90, 170],
      [230, 80],
      [170, 190],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={4} fill="#2b2540" opacity={0.6} />
    ))}
    {crack > 0 ? (
      <path
        d="M150 20 L140 70 L165 100 L135 140 L160 180 L148 228 M140 70 L100 90 M165 100 L215 112 M135 140 L90 150"
        stroke="#0d0a1c"
        strokeWidth={7}
        fill="none"
        strokeLinejoin="round"
        strokeDasharray={600}
        strokeDashoffset={600 * (1 - crack)}
        style={{ filter: `drop-shadow(0 0 8px ${K.teal})` }}
      />
    ) : null}
  </svg>
);

// Procesador dibujado: placa verde con contactos dorados y tapa metálica
const Cpu: React.FC<{ size: number; lid?: number; glow?: number; t?: number }> = ({ size, lid = 1, glow = 0, t = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 300 300" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${20 + 14 * glow + 6 * Math.sin(t * 4)}px ${K.teal})` : "drop-shadow(0 30px 40px rgba(0,0,0,0.5))" }}>
    <defs>
      <linearGradient id="ihs" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f2f4f8" />
        <stop offset="45%" stopColor="#b5bccb" />
        <stop offset="100%" stopColor="#7d8496" />
      </linearGradient>
      <linearGradient id="pcb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1f7a4a" />
        <stop offset="100%" stopColor="#0f4a2c" />
      </linearGradient>
    </defs>
    <rect x="10" y="10" width="280" height="280" rx="20" fill="url(#pcb)" stroke="#18122F" strokeWidth={7} />
    {Array.from({ length: 12 }).map((_, i) => (
      <React.Fragment key={i}>
        <rect x={34 + i * 20} y={18} width={8} height={18} rx={2} fill={GOLD} />
        <rect x={34 + i * 20} y={264} width={8} height={18} rx={2} fill={GOLD} />
        <rect x={18} y={34 + i * 20} width={18} height={8} rx={2} fill={GOLD} />
        <rect x={264} y={34 + i * 20} width={18} height={8} rx={2} fill={GOLD} />
      </React.Fragment>
    ))}
    {/* chip desnudo bajo la tapa */}
    <rect x="105" y="105" width="90" height="90" rx="6" fill="#2a2f45" stroke="#18122F" strokeWidth={4} />
    <path d="M115 120 H185 M115 140 H175 M115 160 H185 M115 180 H165 M130 112 V188 M160 112 V188" stroke={COPPER} strokeWidth={3} opacity={0.9} />
    <g opacity={lid} transform={`translate(0 ${(1 - lid) * -120})`}>
      <rect x="55" y="55" width="190" height="190" rx="16" fill="url(#ihs)" stroke="#18122F" strokeWidth={6} />
      <path d="M62 62 L100 62 L62 100 Z" fill="rgba(255,255,255,0.5)" />
      <rect x="85" y="200" width="130" height="10" rx="5" fill="rgba(24,18,47,0.25)" />
      <rect x="85" y="218" width="80" height="8" rx="4" fill="rgba(24,18,47,0.2)" />
    </g>
  </svg>
);

// Red de átomos: silicio (turquesa) unido a oxígeno (rojo). `free` 0..1: los oxígenos se van con el carbono
const LAT = (() => {
  const si: { x: number; y: number }[] = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) si.push({ x: c * 130 + (r % 2) * 65, y: r * 112 });
  const ox: { x: number; y: number; i: number }[] = [];
  si.forEach((a, i) =>
    si.forEach((b, j) => {
      if (j <= i) return;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 140) ox.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, i: ox.length });
    }),
  );
  return { si, ox };
})();
const Lattice: React.FC<{ x: number; y: number; s: number; t: number; free?: number; showO?: number; carbon?: number }> = ({ x, y, s, t, free = 0, showO = 1, carbon = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0 0" }}>
    {LAT.ox.map((o) => {
      const r = rnd(o.i + 9);
      const dx = (r - 0.5) * 900 * free;
      const dy = -700 * free * (0.6 + r);
      const op = showO * (1 - clamp01(free * 1.6 - r * 0.6));
      const pair = carbon > 0 && rnd(o.i + 33) > 0.35;
      return (
        <React.Fragment key={`o${o.i}`}>
          <div style={{ position: "absolute", left: o.x - 18 + dx, top: o.y - 18 + dy + Math.sin(t * 3 + o.i) * 3, width: 36, height: 36, borderRadius: 18, background: `radial-gradient(circle at 35% 30%, #ffb3c0, ${OX} 55%, #8a1430)`, opacity: op, boxShadow: `0 0 16px ${OX}88` }} />
          {pair ? (
            <div style={{ position: "absolute", left: o.x + 6 + dx + (1 - carbon) * 260 * (r - 0.5), top: o.y - 26 + dy - (1 - carbon) * 200, width: 40, height: 40, borderRadius: 20, background: "radial-gradient(circle at 35% 30%, #7a7a88, #1a1a24 60%)", opacity: carbon * op, boxShadow: "0 0 10px rgba(0,0,0,0.6)" }} />
          ) : null}
        </React.Fragment>
      );
    })}
    {LAT.si.map((a, i) => (
      <div key={i} style={{ position: "absolute", left: a.x - 34, top: a.y - 34 + Math.sin(t * 2 + i) * 3, width: 68, height: 68, borderRadius: 34, background: `radial-gradient(circle at 35% 30%, #d9ffff, ${SI} 50%, #0a8c98)`, boxShadow: `0 0 26px ${SI}99` }} />
    ))}
  </div>
);

// Horno industrial con boca brillante
const Furnace: React.FC<{ x: number; y: number; t: number; heat: number }> = ({ x, y, t, heat }) => (
  <div style={{ position: "absolute", left: x - 300, top: y - 250, width: 600, height: 500 }}>
    <div style={{ position: "absolute", left: 230, top: -170, width: 140, height: 200, background: "linear-gradient(90deg, #3a3350, #5d5672, #3a3350)", border: "6px solid #18122F", borderRadius: 10 }} />
    {Array.from({ length: 5 }).map((_, i) => {
      const q = (t * 0.6 + i / 5) % 1;
      return <div key={i} style={{ position: "absolute", left: 270 + Math.sin(q * 6 + i) * 30 - 40 * q, top: -200 - q * 260, width: 60 + q * 120, height: 60 + q * 120, borderRadius: "50%", background: "rgba(200,190,220,0.35)", opacity: (1 - q) * heat, filter: "blur(8px)" }} />;
    })}
    <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "linear-gradient(180deg, #5d5672, #2c2640)", border: "8px solid #18122F", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }} />
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 120,
        width: 420,
        height: 280,
        borderRadius: "30px 30px 16px 16px",
        background: `radial-gradient(ellipse at 50% 80%, rgba(255,250,200,${heat}), rgba(255,160,40,${heat}) 35%, rgba(200,50,20,${0.6 + 0.4 * heat}) 70%, #2a0f10)`,
        border: "8px solid #18122F",
        boxShadow: `0 0 ${120 * heat}px rgba(255,140,40,${heat}), inset 0 0 60px rgba(0,0,0,0.6)`,
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 16 }).map((_, i) => {
        const q = (t * (0.8 + rnd(i) * 0.6) + rnd(i + 5)) % 1;
        return <div key={i} style={{ position: "absolute", left: 30 + rnd(i + 2) * 340, top: 260 - q * 280, width: 30 + rnd(i) * 40, height: 50 + rnd(i) * 60, borderRadius: "50% 50% 40% 40%", background: "rgba(255,230,140,0.7)", filter: "blur(6px)", opacity: (1 - q) * heat }} />;
      })}
    </div>
  </div>
);

// Tubo de cristal con gas que sube (silicio evaporado) y un filtro
const GasTube: React.FC<{ x: number; y: number; t: number; t0: number; filter: number }> = ({ x, y, t, t0, filter }) => (
  <div style={{ position: "absolute", left: x - 90, top: y - 330, width: 180, height: 660 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 90, background: "linear-gradient(90deg, rgba(180,240,255,0.25), rgba(180,240,255,0.08), rgba(180,240,255,0.25))", border: "6px solid rgba(200,245,255,0.8)", boxShadow: `inset 0 0 40px rgba(140,220,255,0.3), 0 0 40px ${K.teal}44` }} />
    {Array.from({ length: 40 }).map((_, i) => {
      const q = ((t - t0) * 0.55 + rnd(i)) % 1;
      if (t < t0) return null;
      const red = rnd(i + 50) > 0.7;
      const yy = 620 - q * 600;
      const caught = red && filter > 0 && yy < 330;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 30 + rnd(i + 3) * 110 + Math.sin(t * 4 + i) * 10,
            top: caught ? 300 + rnd(i) * 26 : yy,
            width: 22,
            height: 22,
            borderRadius: 11,
            background: red ? OX : SI,
            boxShadow: `0 0 14px ${red ? OX : SI}`,
            opacity: clamp01((t - t0) * 3),
          }}
        />
      );
    })}
    <div style={{ position: "absolute", left: -20, right: -20, top: 320, height: 30, borderRadius: 8, background: "repeating-linear-gradient(90deg, #f0e6d0 0 10px, #b8ac94 10px 20px)", border: "4px solid #18122F", transform: `scaleX(${filter})`, opacity: filter }} />
  </div>
);

// Crisol con silicio fundido; una semilla baja, gira y sube estirando el lingote
const Crucible: React.FC<{ x: number; y: number; t: number; seed: number; pull: number }> = ({ x, y, t, seed, pull }) => {
  const rodY = -420 + 260 * seed - 300 * pull;
  const ingotH = 300 * pull;
  return (
    <div style={{ position: "absolute", left: x - 260, top: y - 200, width: 520, height: 400 }}>
      {/* varilla + semilla + lingote */}
      <div style={{ position: "absolute", left: 250, top: rodY - 600, width: 20, height: 600, background: "linear-gradient(90deg, #5d5672, #c9c3d6, #5d5672)" }} />
      <div style={{ position: "absolute", left: 245, top: rodY, width: 30, height: 40, background: "linear-gradient(90deg, #6f8fa0, #dff6ff, #6f8fa0)", border: "3px solid #18122F", borderRadius: 4 }} />
      {ingotH > 2 ? (
        <div
          style={{
            position: "absolute",
            left: 260 - 90,
            top: rodY + 36,
            width: 180,
            height: ingotH,
            borderRadius: "40% 40% 14px 14px / 30px 30px 14px 14px",
            background: `repeating-linear-gradient(180deg, rgba(255,255,255,0.06) 0 14px, rgba(0,0,0,0.05) 14px 28px), linear-gradient(90deg, #4a4f62, #d8dde8 ${40 + 20 * Math.sin(t * 6)}%, #5a6074)`,
            backgroundPosition: `0 ${t * 40}px, 0 0`,
            border: "5px solid #18122F",
            boxShadow: "0 0 30px rgba(255,170,80,0.5)",
          }}
        />
      ) : null}
      {/* crisol */}
      <div style={{ position: "absolute", left: 40, top: 120, width: 440, height: 280, borderRadius: "20px 20px 200px 200px", background: "linear-gradient(90deg, #9c8f86, #e8ddd2, #9c8f86)", border: "8px solid #18122F", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, bottom: 0, background: "radial-gradient(ellipse at 50% 0%, #fff6c8, #ffb040 35%, #ff5a1a 70%, #a12a10)", boxShadow: "inset 0 10px 30px rgba(255,255,200,0.8)" }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 110, width: 440, height: 60, borderRadius: "50%", background: "radial-gradient(ellipse, #fff8d0, #ffb040 60%, #ff6a20)", border: "6px solid #18122F", boxShadow: "0 0 80px rgba(255,170,60,0.9)" }} />
      <Sparks at={T.semilla + 0.2} x={260} y={140} color={ORANGE} n={16} dist={260} />
    </div>
  );
};

// Lingote horizontal + rebanadas que salen volando
const Ingot: React.FC<{ x: number; y: number; t: number; cut: number }> = ({ x, y, t, cut }) => {
  const n = Math.floor(cut * 7);
  return (
    <div style={{ position: "absolute", left: x - 380, top: y - 110, width: 760, height: 220 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 760 - n * 50, height: 220, borderRadius: "110px 30px 30px 110px / 110px 110px 110px 110px", background: "linear-gradient(180deg, #4a4f62, #eef2f8 38%, #8d93a6 70%, #3d4254)", border: "7px solid #18122F", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: 720 - n * 50, top: 0, width: 80, height: 220, borderRadius: "50%", background: "radial-gradient(ellipse, #c9cfdc, #6e7488)", border: "6px solid #18122F" }} />
      {Array.from({ length: n }).map((_, i) => {
        const age = clamp01((cut * 7 - i - 1) / 1.5);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 740 - i * 50 + age * (120 + i * 20),
              top: -age * (260 + i * 30) + age * age * 120,
              width: 70,
              height: 220,
              borderRadius: "50%",
              background: `linear-gradient(${120 + t * 200}deg, #3c4a6e, #b8a4ff, #6fe3ff, #3c4a6e)`,
              border: "5px solid #18122F",
              transform: `rotate(${age * 160}deg)`,
              opacity: 1 - clamp01((age - 0.8) * 5),
            }}
          />
        );
      })}
      {/* sierra de hilo */}
      <div style={{ position: "absolute", left: 735 - n * 50, top: -120, width: 6, height: 460, background: "linear-gradient(180deg, transparent, #fff, transparent)", boxShadow: `0 0 20px ${K.teal}`, opacity: cut > 0 && cut < 1 ? 1 : 0 }} />
    </div>
  );
};

// Lápiz gigante (no cabe) frente a un punto diminuto
const Pencil: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <svg width={260} height={900} viewBox="0 0 260 900" style={{ position: "absolute", left: x - 130, top: y - 900, transform: `rotate(${rot}deg)`, transformOrigin: "130px 900px", overflow: "visible" }}>
    <rect x="40" y="0" width="180" height="640" fill="#FFC23D" stroke="#18122F" strokeWidth={8} />
    <rect x="100" y="0" width="60" height="640" fill="#FFD670" />
    <path d="M40 640 L130 880 L220 640 Z" fill="#F2D2A2" stroke="#18122F" strokeWidth={8} strokeLinejoin="round" />
    <path d="M98 800 L130 880 L162 800 Z" fill="#2b2540" />
  </svg>
);

// Corte lateral de la oblea: silicio, barniz con huecos, ácido, dopado
const Section: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const acid = ease(t, T.acido, 0.5);
  const eat = ease(t, T.muerde, 0.9);
  const dope = ease(t, T.boro - 0.1, 1.2);
  const gaps = [140, 340, 540];
  return (
    <div style={{ position: "absolute", left: x - 380, top: y - 260, width: 760, height: 520 }}>
      <div style={{ position: "absolute", left: 0, top: 240, width: 760, height: 280, borderRadius: 18, background: "linear-gradient(180deg, #8f96ab, #4d5368)", border: "7px solid #18122F" }} />
      {/* barniz naranja con huecos donde dio la luz */}
      {[0, 1, 2, 3].map((i) => {
        const x0 = i === 0 ? 0 : gaps[i - 1] + 80;
        const x1 = i === 3 ? 760 : gaps[i];
        return <div key={i} style={{ position: "absolute", left: x0, top: 190, width: x1 - x0, height: 56, background: `linear-gradient(180deg, #FFB547, ${ORANGE})`, border: "5px solid #18122F", borderRadius: 8 }} />;
      })}
      {/* surcos que se come el ácido */}
      {gaps.map((g, i) => (
        <div key={i} style={{ position: "absolute", left: g + 6, top: 244, width: 68, height: 150 * eat, background: dope > 0 ? `rgba(244,192,78,${0.25 + 0.6 * dope})` : "#1c1430", border: eat > 0.05 ? "4px solid #18122F" : "none", borderTop: "none", borderRadius: "0 0 14px 14px", boxShadow: dope > 0 ? `0 0 ${40 * dope}px ${GOLD}` : "none" }} />
      ))}
      {/* ácido verde burbujeante */}
      {acid > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 100, width: 760, height: 100, opacity: acid * (1 - ease(t, T.disparas - 0.3, 0.3)), background: `linear-gradient(180deg, transparent, ${ACID}88)`, borderRadius: 10 }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const q = (t * 1.2 + rnd(i)) % 1;
            return <div key={i} style={{ position: "absolute", left: rnd(i + 4) * 740, top: 90 - q * 100, width: 16, height: 16, borderRadius: 8, border: `3px solid ${ACID}`, opacity: 1 - q }} />;
          })}
        </div>
      ) : null}
      {/* lluvia de átomos de boro / fósforo */}
      {t > T.disparas
        ? Array.from({ length: 24 }).map((_, i) => {
            const q = ((t - T.disparas) * 1.4 + rnd(i + 7)) % 1;
            const g = gaps[i % 3];
            const b = i % 2 === 0;
            return (
              <div key={i} style={{ position: "absolute", left: g + 20 + rnd(i) * 30, top: -40 + q * 360, width: 30, height: 30, borderRadius: 15, background: b ? GOLD : "#B07BFF", boxShadow: `0 0 16px ${b ? GOLD : "#B07BFF"}`, fontFamily: SANS, fontWeight: 900, fontSize: 18, color: "#1a0f3a", display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - q * 0.6 }}>
                {b ? "B" : "P"}
              </div>
            );
          })
        : null}
    </div>
  );
};

// ---------- escenas ----------
// 1. Gancho: esto es una piedra → cerebro de tu móvil
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const drop = sp(T.piedra - 0.35, 220, 12);
  const toCpu = ease(t, T.cerebro - 0.15, 0.3);
  const back = ease(t, T.movil + 0.15, 0.25);
  const showCpu = toCpu * (1 - back);
  return (
    <AbsoluteFill>
      <Shadow x={540} y={1010} w={560 * (0.5 + 0.5 * drop)} />
      <div style={{ position: "absolute", left: 540 - 270, top: 590 - (1 - drop) * 700, opacity: (1 - showCpu) * clamp01(drop * 3), transform: `rotate(${(1 - drop) * -20 + Math.sin(t * 1.5) * 2}deg) scale(${1 - 0.3 * showCpu})` }}>
        <Rock size={540} />
      </div>
      <Burst at={T.piedra} x={540} y={800} color={CREAM} r={420} />
      <div style={{ position: "absolute", left: 540 - 230, top: 560, opacity: showCpu, transform: `scale(${0.6 + 0.4 * toCpu}) rotate(${(1 - toCpu) * 20}deg)` }}>
        <Cpu size={460} glow={1} t={t} />
      </div>
      <Sparks at={T.cerebro} x={540} y={790} color={K.teal} n={18} />
      {/* ¿? que queda flotando */}
      <Pop at={T.movil + 0.1} style={{ left: 820, top: 520 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: K.teal, textShadow: `0 0 30px ${K.teal}, 0 8px 0 #18122F`, transform: `rotate(${12 + Math.sin(t * 4) * 6}deg)` }}>?</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 2. A martillazos → cuarzo → silicio + oxígeno
const S2: React.FC = () => {
  const { t } = useT();
  const hit = T.martillazos + 0.3;
  const swing = t < hit ? -60 + 60 * Easing.in(Easing.cubic)(clamp01((t - T.como) / (hit - T.como))) : -10 * Math.max(0, 1 - (t - hit) * 4);
  const crack = ease(t, hit, 0.25);
  const split = ease(t, T.brilla - 0.25, 0.5);
  const quartz = ease(t, T.brilla - 0.2, 0.5);
  const zoom = ease(t, T.silicio - 0.25, 0.5, Easing.inOut(Easing.cubic));
  const shake = t > hit && t < hit + 0.25 ? Math.sin(t * 90) * 14 * (1 - (t - hit) / 0.25) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <div style={{ opacity: 1 - zoom, transform: `scale(${1 + zoom * 2.5})`, transformOrigin: "540px 760px", position: "absolute", inset: 0 }}>
        <Shadow x={540} y={1010} w={560} />
        {/* mitades de la piedra */}
        {[-1, 1].map((d) => (
          <div key={d} style={{ position: "absolute", left: 540 - 270, top: 590, clipPath: d < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)", transform: `translate(${d * split * 360}px, ${split * 120}px) rotate(${d * split * 25}deg)`, opacity: 1 - split * 0.9 }}>
            <Rock size={540} crack={crack} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 540 - 260, top: 540, width: 520, opacity: quartz, transform: `scale(${0.5 + 0.5 * quartz}) rotate(${Math.sin(t * 1.2) * 3}deg)`, filter: `drop-shadow(0 0 ${30 + 10 * Math.sin(t * 3)}px rgba(200,240,255,0.8))` }}>
          <Img src={ref("cuarzo_t.png")} style={{ width: 520 }} />
        </div>
        <Label at={T.cuarzo} x={540} y={1040} dark>
          CUARZO
        </Label>
        {/* martillo */}
        <div style={{ position: "absolute", left: 640, top: 300, transformOrigin: "260px 420px", transform: `rotate(${swing}deg)`, opacity: 1 - clamp01((t - hit - 0.4) * 4) }}>
          <svg width={300} height={440} viewBox="0 0 300 440">
            <rect x="120" y="120" width="40" height="300" rx="14" fill="#B5763C" stroke="#18122F" strokeWidth={7} />
            <rect x="20" y="40" width="220" height="100" rx="18" fill="#7d8496" stroke="#18122F" strokeWidth={8} />
            <rect x="30" y="50" width="200" height="26" rx="10" fill="#c9cfdc" />
          </svg>
        </div>
        <Burst at={hit} x={540} y={760} color={CREAM} r={360} />
        <Sparks at={hit} x={540} y={760} color={CREAM} n={20} dist={380} />
      </div>
      {/* zoom: dentro del cuarzo, silicio pegado a oxígeno */}
      <div style={{ position: "absolute", inset: 0, opacity: zoom, transform: `scale(${0.6 + 0.4 * zoom})`, transformOrigin: "540px 760px" }}>
        <Lattice x={150} y={430} s={1.05} t={t} showO={ease(t, T.oxigeno - 0.3, 0.4)} />
        <Label at={T.silicio} x={300} y={1080} color={SI}>
          silicio
        </Label>
        <Label at={T.oxigeno} x={780} y={1080} color={OX}>
          oxígeno
        </Label>
      </div>
    </AbsoluteFill>
  );
};

// 3. Horno a 2.000 grados + carbón que roba el oxígeno → 99 %
const S3: React.FC = () => {
  const { t } = useT();
  const heat = ease(t, T.horno, 0.6);
  const deg = Math.round(2000 * Easing.out(Easing.cubic)(clamp01((t - T.horno) / Math.max(0.3, T.grados + 0.3 - T.horno))));
  const inside = ease(t, T.carbon - 0.25, 0.4, Easing.inOut(Easing.cubic));
  const carbon = ease(t, T.carbon, 0.6);
  const free = ease(t, T.roba, 0.9, Easing.in(Easing.quad));
  const casi = t > T.casi2 ? Math.sin((t - T.casi2) * 40) * 10 * Math.max(0, 1 - (t - T.casi2) * 2) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - inside, transform: `scale(${1 + inside * 1.5})`, transformOrigin: "540px 760px" }}>
        <Shadow x={540} y={1050} w={700} />
        <Furnace x={540} y={790} t={t} heat={heat} />
      </div>
      <Pop at={T.horno + 0.1} style={{ left: 540, top: 520 - inside * 60, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 84, color: "#FFE0A0", background: "rgba(40,10,10,0.75)", border: `4px solid ${ORANGE}`, borderRadius: 24, padding: "6px 30px", boxShadow: `0 0 50px ${ORANGE}aa`, opacity: 1 - ease(t, T.silicio2 - 0.2, 0.3) }}>
          {deg.toLocaleString("es-ES")} °C
        </div>
      </Pop>
      <div style={{ position: "absolute", inset: 0, opacity: inside }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(255,120,40,0.35), transparent 70%)" }} />
        <Lattice x={150} y={470} s={1.05} t={t} carbon={carbon} free={free} />
        <Label at={T.carbon2} x={540} y={430} color="#cfcfe0">
          carbono
        </Label>
      </div>
      <Abs style={{ left: 0, right: 0, top: 0, bottom: 0, transform: `translateX(${casi}px)` }}>
        <BigNum at={T.silicio2 + 0.1} x={540} y={760} color={SI} size={210}>
          99 %
        </BigNum>
      </Abs>
    </AbsoluteFill>
  );
};

// 4. Para un chip eso es basura → gas, filtro → 1 intruso entre mil millones
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const trash = sp(T.basura - 0.1, 200, 12);
  const toGas = ease(t, T.evaporas - 0.25, 0.35);
  const toGrid = ease(t, T.queda - 0.2, 0.4);
  const zoomOut = Easing.inOut(Easing.cubic)(clamp01((t - T.atomo) / Math.max(0.6, T.millones + 0.4 - T.atomo)));
  const cell = 120 * Math.pow(0.12, zoomOut);
  const fall = ease(t, T.basura + 0.05, 0.5, Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      {/* 99 % que cae a la papelera */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toGas }}>
        <div style={{ position: "absolute", left: 540 - 200, top: 380 + fall * 420, transform: `rotate(${fall * 40}deg) scale(${1 - 0.6 * fall})`, fontFamily: SANS, fontWeight: 900, fontSize: 180, color: SI, textShadow: `0 0 40px ${SI}99, 0 8px 0 #18122F`, whiteSpace: "nowrap", opacity: 1 - clamp01((fall - 0.85) * 6) }}>99 %</div>
        <div style={{ position: "absolute", left: 540 - 150, top: 760, transform: `scale(${0.5 + 0.5 * trash})`, opacity: clamp01(trash * 2) }}>
          <svg width={300} height={320} viewBox="0 0 300 320">
            <rect x="20" y="20" width="260" height="40" rx="12" fill="#c9cfdc" stroke="#18122F" strokeWidth={8} transform={`rotate(${-18 * (1 - fall)} 20 60)`} />
            <path d="M40 70 L70 300 H230 L260 70 Z" fill="#8d93a6" stroke="#18122F" strokeWidth={8} strokeLinejoin="round" />
            <path d="M110 110 L120 260 M150 110 V260 M190 110 L180 260" stroke="#18122F" strokeWidth={7} strokeLinecap="round" />
          </svg>
        </div>
      </div>
      {/* gas + filtro */}
      <div style={{ position: "absolute", inset: 0, opacity: toGas * (1 - toGrid) }}>
        <GasTube x={540} y={720} t={t} t0={T.evaporas} filter={ease(t, T.filtras, 0.4)} />
        <Label at={T.evaporas + 0.1} x={290} y={560} color={SI}>
          gas
        </Label>
        <Label at={T.filtras} x={800} y={720} color="#f0e6d0">
          filtro
        </Label>
      </div>
      {/* rejilla enorme con un solo intruso */}
      <div style={{ position: "absolute", inset: 0, opacity: toGrid, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 720, overflow: "hidden", maskImage: "radial-gradient(ellipse at 50% 50%, black 45%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, black 45%, transparent 75%)" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(circle, ${SI} ${Math.max(1.2, cell * 0.28)}px, transparent ${Math.max(1.6, cell * 0.3)}px)`, backgroundSize: `${cell}px ${cell}px`, backgroundPosition: `${540 - cell / 2}px ${360 - cell / 2}px`, opacity: 0.85 }} />
        </div>
        <div style={{ position: "absolute", left: 540 - 22, top: 740 - 22, width: 44, height: 44, borderRadius: 22, background: OX, boxShadow: `0 0 30px ${OX}` }} />
        <div style={{ position: "absolute", left: 540 - 70, top: 740 - 70, width: 140, height: 140, borderRadius: 70, border: `5px solid ${OX}`, transform: `scale(${1 + 0.15 * Math.sin(t * 6)})` }} />
        <Label at={T.intruso} x={540} y={640} color={OX}>
          intruso
        </Label>
        <BigNum at={T.mil} x={540} y={1060} color={CREAM} size={84}>
          1 / 1.000.000.000
        </BigNum>
      </div>
    </AbsoluteFill>
  );
};

// 5. Re-gancho: lo bestia → crisol, semilla que sube girando
const S5: React.FC = () => {
  const { t } = useT();
  const seed = ease(t, T.semilla - 0.2, 0.6);
  const pull = ease(t, T.subes, Math.max(0.8, T.sale - T.subes), Easing.inOut(Easing.quad));
  const bestia = ease(t, T.bestia - 0.1, 0.3);
  const shake = t > T.bestia && t < T.bestia + 0.4 ? Math.sin(t * 80) * 22 * (1 - (t - T.bestia) / 0.4) : 0;
  const cru = ease(t, T.derrites - 0.2, 0.4);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - cru }}>
        <BigNum at={T.pero + 0.1} x={540} y={720} color={GOLD} size={170}>
          ¡BESTIA!
        </BigNum>
        <Burst at={T.bestia} x={540} y={720} color={GOLD} r={500} />
        <Sparks at={T.bestia} x={540} y={720} color={GOLD} n={22} dist={460} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(255,200,80,${0.25 * bestia * (1 - cru)})` }} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: cru, transform: `translateY(${(1 - cru) * 200 + pull * 220}px)` }}>
        <Crucible x={540} y={900} t={t} seed={seed} pull={pull} />
        <Label at={T.semilla} x={800} y={480} color={K.tealSoft}>
          semilla
        </Label>
      </div>
      {t > T.girando ? (
        <svg width={260} height={120} viewBox="0 0 260 120" style={{ position: "absolute", left: 540 - 130, top: 440, opacity: ease(t, T.girando, 0.3) }}>
          <path d={`M30 60 A100 34 0 1 0 230 60`} stroke={K.teal} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="40 24" strokeDashoffset={-t * 200} />
          <path d="M222 40 L236 64 L208 66 Z" fill={K.teal} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 6. Barra de un solo cristal → discos (obleas) → miles de millones de interruptores
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ing = sp(T.sale - 0.15, 150, 14);
  const cut = clamp01((t - T.cortas) / Math.max(0.6, T.discos + 0.5 - T.cortas));
  const toWafer = ease(t, T.discos + 0.2, 0.4);
  const zoom = ease(t, T.caben - 0.1, 1.0, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toWafer, transform: `translateX(${(1 - ing) * -900}px)` }}>
        <Shadow x={540} y={940} w={760} />
        <Ingot x={540} y={760} t={t} cut={cut} />
        <Label at={T.cristal2} x={540} y={560} dark>
          UN SOLO CRISTAL
        </Label>
      </div>
      {/* oblea real que gira y nos metemos dentro */}
      <div style={{ position: "absolute", left: 540 - 330, top: 440, width: 660, height: 660, opacity: toWafer * (1 - zoom * 0.9), transform: `scale(${(0.6 + 0.4 * toWafer) * (1 + zoom * 3)}) rotate(${t * 12}deg)`, filter: `drop-shadow(0 0 ${40 + 10 * Math.sin(t * 3)}px ${VIOLET})` }}>
        <Img src={ref("oblea_t.png")} style={{ width: 660, height: 660 }} />
      </div>
      <Label at={T.discos + 0.3} x={540} y={1120} color={CREAM}>
        oblea
      </Label>
      {/* interruptores diminutos que se encienden y apagan */}
      <div style={{ position: "absolute", left: 90, top: 430, width: 900, height: 680, opacity: zoom, display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 14, transform: `scale(${1.4 - 0.4 * zoom})` }}>
        {Array.from({ length: 108 }).map((_, i) => {
          const on = Math.sin(t * (3 + rnd(i) * 5) + i) > 0;
          return <div key={i} style={{ borderRadius: 8, background: on ? K.teal : "rgba(20,10,46,0.7)", border: `3px solid ${on ? "#bffcff" : "rgba(127,243,240,0.35)"}`, boxShadow: on ? `0 0 18px ${K.teal}` : "none" }} />;
        })}
      </div>
      <BigNum at={T.interruptores - 0.4} x={540} y={760} color={CREAM} size={110}>
        <span style={{ background: "rgba(20,10,46,0.75)", padding: "0 26px", borderRadius: 24 }}>×1.000.000.000</span>
      </BigNum>
    </AbsoluteFill>
  );
};

// 7. ¿Con qué los dibujas? Con luz: barniz, plantilla, disparo
const S7: React.FC = () => {
  const { t } = useT();
  const pencil = ease(t, T.dibujas - 0.3, 0.5);
  const toLitho = ease(t, T.luz - 0.15, 0.35);
  const coat = ease(t, T.barniz, 0.5);
  const mask = ease(t, T.plantilla - 0.1, 0.45, Easing.out(Easing.back(1.4)));
  const fire = t > T.disparo ? clamp01(1 - (t - T.disparo - 0.5) / 0.8) * clamp01((t - T.disparo) * 6) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toLitho }}>
        <Pencil x={560} y={1020 - (1 - pencil) * 500} rot={18 - 10 * pencil} />
        <div style={{ position: "absolute", left: 540 - 6, top: 1040, width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 16px ${K.teal}` }} />
        <Label at={T.dibujas} x={300} y={1080} color={K.tealSoft} size={28}>
          interruptor
        </Label>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: toLitho }}>
        {/* lámpara y cono de luz violeta */}
        <div style={{ position: "absolute", left: 540 - 90, top: 400, width: 180, height: 70, borderRadius: 20, background: "linear-gradient(180deg, #5d5672, #2c2640)", border: "6px solid #18122F" }} />
        <div style={{ position: "absolute", left: 540 - 300, top: 470, width: 600, height: 470, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", background: `linear-gradient(180deg, rgba(200,160,255,${0.9 * fire}), rgba(155,107,255,${0.35 * fire}))`, filter: "blur(2px)" }} />
        <Burst at={T.disparo} x={540} y={660} color={VIOLET} r={420} />
        {/* plantilla de cuarzo con dibujo de cromo */}
        <div style={{ position: "absolute", left: 540 - 300, top: 640 - (1 - mask) * 420, width: 600, height: 70, opacity: clamp01(mask * 3), transform: "perspective(900px) rotateX(60deg)", borderRadius: 10, background: "rgba(200,240,255,0.3)", border: "5px solid rgba(220,250,255,0.9)", boxShadow: `0 0 30px ${K.teal}55`, display: "flex", alignItems: "center", justifyContent: "space-evenly" }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ width: 30 + (i % 3) * 14, height: 40, background: "#2b2540", borderRadius: 4 }} />
          ))}
        </div>
        <Label at={T.plantilla} x={880} y={600} color="#dff6ff" size={30}>
          plantilla
        </Label>
        {/* oblea sobre el plato giratorio */}
        <div style={{ position: "absolute", left: 540 - 40, top: 860, width: 80, height: 200, background: "linear-gradient(90deg, #3a3350, #8d93a6, #3a3350)", border: "6px solid #18122F" }} />
        <div style={{ position: "absolute", left: 540 - 300, top: 760, width: 600, height: 190, borderRadius: "50%", background: `conic-gradient(from ${t * 300}deg, #6fe3ff, #b8a4ff, #ffd59a, #6fe3ff)`, border: "6px solid #18122F", boxShadow: "0 30px 50px rgba(0,0,0,0.5)" }} />
        <div style={{ position: "absolute", left: 540 - 300 * coat, top: 855 - 95 * coat, width: 600 * coat, height: 190 * coat, borderRadius: "50%", background: `radial-gradient(ellipse at 40% 35%, #FFD27A, ${ORANGE})`, border: coat > 0.05 ? "4px solid #18122F" : "none" }} />
        {fire > 0
          ? Array.from({ length: 9 }).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: 540 - 240 + i * 58, top: 835 + Math.sin(i) * 14, width: 34, height: 18, borderRadius: 6, background: `rgba(240,225,255,${fire})`, boxShadow: `0 0 18px ${VIOLET}` }} />
            ))
          : null}
        <Label at={T.barniz} x={210} y={990} color={ORANGE} size={30}>
          barniz
        </Label>
      </div>
    </AbsoluteFill>
  );
};

// 8. El ácido muerde donde dio la luz + boro / fósforo
const S8: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Section x={540} y={740} t={t} />
      <Label at={T.acido} x={540} y={470} color={ACID}>
        ácido
      </Label>
      <Label at={T.boro} x={330} y={1080} color={GOLD}>
        boro
      </Label>
      <Label at={T.fosforo} x={760} y={1080} color="#C9A2FF">
        fósforo
      </Label>
      {t > T.conduzca ? <Sparks at={T.conduzca} x={540} y={900} color={GOLD} n={16} dist={360} /> : null}
    </AbsoluteFill>
  );
};

// 9. Y otra vez. Y otra. Decenas de capas
const LAYER_COLORS = ["#8f96ab", ORANGE, SI, GOLD, VIOLET, COPPER, "#7CFF6B", "#FF8FB1"];
const S9: React.FC = () => {
  const { t } = useT();
  const n = Math.floor(1 + clamp01((t - T.otra + 0.2) / Math.max(1, T.capas + 0.4 - T.otra)) * 13);
  const count = Math.min(40, Math.round(Math.pow(clamp01((t - T.otra + 0.2) / Math.max(1, T.capas + 0.6 - T.otra)), 1.6) * 40) + 1);
  return (
    <AbsoluteFill>
      {Array.from({ length: n }).map((_, i) => {
        const age = clamp01((t - (T.otra - 0.2 + i * ((T.capas + 0.4 - T.otra) / 13))) / 0.25);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540 - 300,
              top: 820 - i * 30 - (1 - age) * 160,
              width: 600,
              height: 600,
              transform: "perspective(1200px) rotateX(64deg) rotateZ(45deg) scale(0.62)",
              transformOrigin: "50% 0",
              borderRadius: 20,
              background: `linear-gradient(135deg, ${LAYER_COLORS[i % 8]}, ${LAYER_COLORS[i % 8]}99)`,
              border: "6px solid #18122F",
              opacity: age,
              boxShadow: "0 20px 30px rgba(0,0,0,0.35)",
            }}
          />
        );
      })}
      <BigNum at={T.otra - 0.1} x={540} y={470} color={CREAM} size={150}>
        ×{count}
      </BigNum>
    </AbsoluteFill>
  );
};

// 10. Cobre, cientos de chips, hilos de oro, una tapa
const S10: React.FC = () => {
  const { t } = useT();
  const copper = ease(t, T.autopistas, 0.8);
  const toDice = ease(t, T.cientos - 0.2, 0.35);
  const dice = ease(t, T.chips - 0.1, 0.6);
  const toPkg = ease(t, T.hilos - 0.25, 0.35);
  const wires = ease(t, T.hilos, 0.6);
  const lid = ease(t, T.tapa - 0.05, 0.4, Easing.out(Easing.bounce));
  return (
    <AbsoluteFill>
      {/* chip desnudo con autopistas de cobre */}
      <div style={{ position: "absolute", left: 540 - 300, top: 470, width: 600, height: 600, opacity: 1 - toDice }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(135deg, #3a3f58, #23263a)", border: "8px solid #18122F", boxShadow: `0 0 60px ${COPPER}55` }} />
        <svg width={600} height={600} viewBox="0 0 600 600" style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={i % 2 ? `M40 ${60 + i * 50} H${300 + rnd(i) * 200} V${100 + rnd(i + 3) * 400} H560` : `M${60 + i * 50} 40 V${260 + rnd(i) * 200} H${100 + rnd(i + 5) * 400} V560`} stroke={COPPER} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - copper)} style={{ filter: `drop-shadow(0 0 8px ${COPPER})` }} />
          ))}
        </svg>
      </div>
      {/* oblea troceada en cientos de chips */}
      <div style={{ position: "absolute", left: 540 - 320, top: 450, width: 640, height: 640, opacity: toDice * (1 - toPkg) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", opacity: 1 - dice }}>
          <Img src={ref("oblea_t.png")} style={{ width: 640, height: 640 }} />
        </div>
        {Array.from({ length: 64 }).map((_, i) => {
          const cx = (i % 8) - 3.5;
          const cy = Math.floor(i / 8) - 3.5;
          if (Math.hypot(cx, cy) > 4.1) return null;
          return <div key={i} style={{ position: "absolute", left: 320 + cx * 72 * (1 + dice * 0.25) - 30, top: 320 + cy * 72 * (1 + dice * 0.25) - 30, width: 60, height: 60, borderRadius: 6, background: `linear-gradient(135deg, #8a7cff, #3a3f58)`, border: "3px solid #18122F", opacity: dice, transform: `rotate(${dice * (rnd(i) - 0.5) * 30}deg)` }} />;
        })}
      </div>
      {/* empaquetado: hilos de oro + tapa */}
      <div style={{ position: "absolute", left: 540 - 270, top: 500, width: 540, height: 540, opacity: toPkg }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${0.8 + 0.2 * toPkg})` }}>
          <Cpu size={540} lid={lid} />
          <svg width={540} height={540} viewBox="0 0 300 300" style={{ position: "absolute", inset: 0, opacity: 1 - lid }}>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              const x1 = 150 + Math.cos(a) * 42;
              const y1 = 150 + Math.sin(a) * 42;
              const x2 = 150 + Math.cos(a) * 110;
              const y2 = 150 + Math.sin(a) * 110;
              return <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 10} ${(y1 + y2) / 2 - 30} ${x2} ${y2}`} stroke={GOLD} strokeWidth={3} fill="none" strokeDasharray={140} strokeDashoffset={140 * (1 - wires)} style={{ filter: `drop-shadow(0 0 4px ${GOLD})` }} />;
            })}
          </svg>
        </div>
      </div>
      <Label at={T.cobre} x={540} y={440} color={COPPER}>
        cobre
      </Label>
      <Label at={T.oro} x={540} y={1100} color={GOLD}>
        oro
      </Label>
    </AbsoluteFill>
  );
};

// 11. Tu piedra ya piensa + pregunta para comentar
const STEPS = ["piedra", "cuarzo", "99 %", "lingote", "oblea", "luz", "capas", "chip"];
const S11: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.piedra2 - 0.2, 150, 14);
  const ask = ease(t, T.que - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ask * 0.85, transform: `translateY(${-ask * 120}px) scale(${1 - ask * 0.25})` }}>
        <div style={{ position: "absolute", left: 90, top: 600, transform: `translateX(${(1 - p) * -400}px)` }}>
          <Rock size={340} />
        </div>
        <svg width={200} height={100} viewBox="0 0 200 100" style={{ position: "absolute", left: 440, top: 640, opacity: clamp01(p * 2) }}>
          <path d="M10 50 H160" stroke={K.teal} strokeWidth={12} strokeLinecap="round" strokeDasharray="24 14" strokeDashoffset={-t * 120} />
          <path d="M150 20 L195 50 L150 80 Z" fill={K.teal} />
        </svg>
        <div style={{ position: "absolute", left: 650, top: 520, transform: `translateX(${(1 - p) * 400}px) rotate(${Math.sin(t * 2) * 4}deg)` }}>
          <Cpu size={340} glow={ease(t, T.piensa, 0.4)} t={t} />
        </div>
        <Burst at={T.piensa} x={820} y={690} color={K.teal} r={380} />
        <Sparks at={T.piensa} x={820} y={690} color={CREAM} n={18} />
      </div>
      {/* ¿qué paso te ha flipado más? → fila de pasos */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, opacity: ask }}>
        {STEPS.map((s, i) => {
          const pi = sp(T.que - 0.1 + i * 0.09, 220, 14);
          const hl = Math.floor((t - T.flipado) * 4) % STEPS.length === i && t > T.flipado;
          return (
            <div key={s} style={{ transform: `scale(${pi * (hl ? 1.15 : 1)})`, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: hl ? "#1a0f3a" : CREAM, background: hl ? K.teal : "rgba(20,10,46,0.8)", border: `3px solid ${K.teal}88`, borderRadius: 40, padding: "10px 26px", boxShadow: hl ? `0 0 30px ${K.teal}` : "none" }}>
              {i + 1}. {s}
            </div>
          );
        })}
      </div>
      <Pop at={T.leo} style={{ left: 540, top: 1080, transform: "translate(-50%,-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#1a0f3a", background: CREAM, borderRadius: 40, padding: "12px 30px", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
          <svg width={40} height={40} viewBox="0 0 40 40">
            <path d="M6 8 H34 V28 H18 L10 35 V28 H6 Z" fill="#1a0f3a" />
          </svg>
          comenta
        </div>
      </Pop>
    </AbsoluteFill>
  );
};

// 12. Sígueme: perfil del canal con la mascota de avatar
const S12: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.62)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 0.75} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.como - 0.2 },
  { C: S3, from: T.horno - 0.25 },
  { C: S4, from: T.chip - 0.25 },
  { C: S5, from: T.pero - 0.2 },
  { C: S6, from: T.sale - 0.25 },
  { C: S7, from: A("con", 1) - 0.2 },
  { C: S8, from: T.acido - 0.25 },
  { C: S9, from: T.otra - 0.3 },
  { C: S10, from: T.autopistas - 0.25 },
  { C: S11, from: A("y", -1, T.piedra2 - 0.2) - 0.15 },
  { C: S12, from: T.sigueme - 0.25 },
];

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.025 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const SCENE_STARTS = SCENES.map((s) => s.from);
export const CUES = T;
export const TAIL = 1.3;

export const PiedraReel: React.FC = () => {
  const { t } = useT();
  const end = DURATION + TAIL;
  const fade = Math.min(clamp01(t / 0.2), clamp01((end - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#160b33" }}>
      <DuskBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1675, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(10,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/piedra.wav")} />
    </AbsoluteFill>
  );
};
