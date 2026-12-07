// Vídeo: MCP vs API, ¿para qué sirve MCP si ya existen las APIs? (2026-11-04). Recreación del reel DfR6dRso4wg
// (Rick & Morty Tech). Tablero persistente: apps a la izquierda, 10 servicios a la derecha y la maraña de cables que
// MCP ordena con clientes, servidores y un bus común. Mascota murciélago presentando abajo en el centro.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../mcp-vs-api.timing.json";
import envJson from "../mcp-vs-api.env.json";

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
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const logo = (f: string) => staticFile(`refs/mcp/${f}.svg`);

// ---------- momentos clave (anclados a la transcripción) ----------
export const T = {
  apis0: A("apis"),
  mcp0: A("mcp", 0),
  vamos: A("vamos"),
  api1: A("api", 0),
  app0: A("app", 0),
  slack0: A("slack", 0),
  direccion: A("direccion|dirección"),
  url: A("url"),
  llama: A("llama", 0),
  devuelve: A("devuelve"),
  facil: A("facil|fácil"),
  problema: A("problema"),
  slack3: A("slack", 3),
  gmail: A("gmail"),
  jira: A("jira"),
  notion: A("notion"),
  datos: A("datos"),
  diez: A("10|diez", 0),
  repites: A("repites"),
  acceso: A("acceso"),
  llamadas: A("llamadas"),
  errores: A("errores"),
  ahora: A("ahora"),
  ia0: A("ia", 0),
  truco: A("truco"),
  ia1: A("ia", 1),
  noLlama: A("no", 1),
  ninguna: A("ninguna"),
  dice: A("dice"),
  hace: A("hace"),
  escribiendo: A("escribiendo"),
  mano: A("mano"),
  manana: A("manana|mañana"),
  otra: A("otra", 0),
  veinte: A("20|veinte", 0),
  nadie: A("nadie", 1),
  nace: A("nace"),
  mcp1: A("mcp", 1),
  pieza: A("pieza"),
  cliente: A("cliente", 0),
  servicio: A("servicio"),
  servidor: A("servidor", 0),
  hablan: A("hablan", 1),
  idioma: A("idioma"),
  dos: A("dos", 1),
  mas: A("mas|más", 0),
  servidores: A("servidores"),
  doce: A("doce|12"),
  veinte2: A("20|veinte", 1),
  tercera: A("tercera"),
  anade: A("anade|añade"),
  ademas: A("ademas|además"),
  pregunta: A("pregunta"),
  sabe: A("sabe"),
  lista: A("lista"),
  caja: A("caja"),
  etiquetas: A("etiquetas"),
  elige: A("elige"),
  entonces: A("entonces"),
  sustituye: A("sustituye"),
  noAns: A("no", 2),
  servidor2: A("servidor", 2),
  usando: A("usando"),
  siempre: A("siempre"),
  traductor: A("traductor"),
  delante: A("delante"),
  entienda: A("entienda"),
  conectarias: A("conectarias|conectarías"),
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


// ---------- mascota presentadora (abajo, centro; a la derecha en el final) ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "shrug" },
  { at: T.vamos, g: "explain" },
  { at: T.slack0, g: "point" },
  { at: T.facil, g: "cheer" },
  { at: T.problema, g: "shrug" },
  { at: T.slack3, g: "point" },
  { at: T.repites, g: "explain" },
  { at: T.ahora, g: "point" },
  { at: T.truco, g: "explain" },
  { at: T.noLlama, g: "shrug" },
  { at: T.dice, g: "explain" },
  { at: T.manana, g: "shrug" },
  { at: T.nace, g: "cheer" },
  { at: T.cliente, g: "point" },
  { at: T.hablan, g: "explain" },
  { at: T.doce, g: "cheer" },
  { at: T.ademas, g: "explain" },
  { at: T.elige, g: "point" },
  { at: T.sustituye, g: "shrug" },
  { at: T.noAns, g: "explain" },
  { at: T.traductor, g: "point" },
  { at: T.conectarias, g: "shrug" },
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
  const hop = t > T.facil && t < T.facil + 0.4 ? Math.sin(((t - T.facil) / 0.4) * Math.PI) * 30 : 0;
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
  ["apis", "api", "mcp", "slack", "url", "facil", "gmail", "jira", "notion", "10", "ia", "truco", "ninguna", "mano", "20", "cliente", "servidor", "idioma", "12", "doce", "veinte", "lista", "herramientas", "elige", "no", "traductor", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|API|APIs|MCP|Slack|Gmail|Jira|Notion|URL)/.test(w.w);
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

// ---------- piezas dibujadas ----------
const Seg: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = ease(t, from - 0.05, 0.3);
  const pout = ease(t, to, 0.3, Easing.in(Easing.cubic));
  return <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 40 - pout * 40}px)`, filter: pout > 0.05 ? `blur(${pout * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};

// Ventana de "tu app": terminal oscuro con cursor
const AppWin: React.FC<{ x: number; y: number; w?: number; at: number; n?: number; chip?: number }> = ({ x, y, w = 200, at, n, chip = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 180, 13);
  const h = w * 0.68;
  const k = w / 200;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translateX(${(1 - p) * -300}px) scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22 * k, background: "linear-gradient(170deg,#2b2f4a,#161a2c)", border: `${5 * k}px solid ${INK}`, boxShadow: `0 22px 50px rgba(0,0,0,0.5), inset 0 0 0 ${3 * k}px #4b5378` }}>
        <div style={{ position: "absolute", top: 14 * k, left: 16 * k, display: "flex", gap: 8 * k }}>
          {[RED, GOLD, GREEN].map((c) => (
            <div key={c} style={{ width: 13 * k, height: 13 * k, borderRadius: 7 * k, background: c }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 18 * k, top: 46 * k, fontFamily: MONO, fontWeight: 800, fontSize: 34 * k, color: K.teal }}>
          ${" "}
          <span style={{ display: "inline-block", width: 16 * k, height: 32 * k, background: Math.floor(t * 2.5) % 2 ? K.teal : "transparent", verticalAlign: "middle" }} />
        </div>
        {[0.8, 0.55].map((ww, i) => (
          <div key={i} style={{ position: "absolute", left: 18 * k, top: (92 + i * 20) * k, width: `${ww * 70}%`, height: 9 * k, borderRadius: 5 * k, background: "#6c7399" }} />
        ))}
        {n ? <div style={{ position: "absolute", right: 14 * k, top: 8 * k, fontFamily: MONO, fontWeight: 800, fontSize: 24 * k, color: "rgba(255,248,236,0.55)" }}>{n}</div> : null}
      </div>
      {chip > 0 ? <Chip x={w / 2} y={-18 * k} size={90 * k} p={chip} /> : null}
    </div>
  );
};

// Chip "IA" (el modelo)
const Chip: React.FC<{ x: number; y: number; size?: number; p?: number; glow?: number }> = ({ x, y, size = 120, p = 1, glow = 0 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${p})` }}>
      <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${14 + 26 * glow + 6 * Math.sin(t * 4)}px ${VIOLET})` }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <g key={i}>
            <rect x={28 + i * 18} y={2} width={8} height={16} rx={3} fill="#cfd5ef" stroke={INK} strokeWidth={3} />
            <rect x={28 + i * 18} y={102} width={8} height={16} rx={3} fill="#cfd5ef" stroke={INK} strokeWidth={3} />
            <rect x={2} y={28 + i * 18} width={16} height={8} rx={3} fill="#cfd5ef" stroke={INK} strokeWidth={3} />
            <rect x={102} y={28 + i * 18} width={16} height={8} rx={3} fill="#cfd5ef" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        <rect x={16} y={16} width={88} height={88} rx={16} fill="url(#chipg)" stroke={INK} strokeWidth={5} />
        <defs>
          <linearGradient id="chipg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9b82ff" />
            <stop offset="1" stopColor="#4b33b8" />
          </linearGradient>
        </defs>
        <text x={60} y={75} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={40} fill={CREAM} stroke={INK} strokeWidth={2}>
          IA
        </text>
      </svg>
    </div>
  );
};

// Ficha de logo cuadrada (sin animación de entrada propia: la controla quien la usa)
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

// Glifos de servicios genéricos (los otros 5)
const GLYPHS: React.ReactNode[] = [
  // calendario
  <svg key="cal" width={64} height={64} viewBox="0 0 64 64">
    <rect x={6} y={12} width={52} height={46} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={6} y={12} width={52} height={14} rx={6} fill={RED} stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => <rect key={i} x={14 + i * 14} y={34} width={9} height={8} rx={2} fill="#9aa3c4" />)}
  </svg>,
  // pagos
  <svg key="pay" width={70} height={56} viewBox="0 0 70 56">
    <rect x={4} y={6} width={62} height={44} rx={8} fill="#7c5cff" stroke={INK} strokeWidth={5} />
    <rect x={4} y={16} width={62} height={9} fill={INK} />
    <rect x={12} y={34} width={18} height={7} rx={3} fill={GOLD} />
  </svg>,
  // nube
  <svg key="cloud" width={72} height={52} viewBox="0 0 120 90">
    <path d="M30 78 C8 78 6 50 26 46 C24 24 50 14 62 30 C72 14 100 20 98 44 C116 46 116 78 94 78 Z" fill="#8fd3ff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </svg>,
  // gráfica
  <svg key="chart" width={64} height={60} viewBox="0 0 64 60">
    {[18, 30, 44].map((h, i) => <rect key={i} x={6 + i * 20} y={56 - h} width={14} height={h} rx={3} fill={[K.teal, GOLD, "#ff8fb1"][i]} stroke={INK} strokeWidth={4} />)}
  </svg>,
  // mapa
  <svg key="map" width={56} height={66} viewBox="0 0 56 66">
    <path d="M28 62 C10 40 6 32 6 24 A22 22 0 0 1 50 24 C50 32 46 40 28 62 Z" fill={RED} stroke={INK} strokeWidth={5} />
    <circle cx={28} cy={24} r={8} fill="#fff" stroke={INK} strokeWidth={4} />
  </svg>,
];

// ---------- el tablero: apps, servicios y cables ----------
const APPS = [
  { x: 160, y: 620, at: T.problema - 0.1 },
  { x: 160, y: 840, at: T.otra },
  { x: 160, y: 1060, at: T.tercera },
];
const SVC = [
  { src: logo("slack"), at: T.slack3 },
  { src: logo("gmail"), at: T.gmail },
  { src: logo("jira"), at: T.jira },
  { src: logo("notion"), at: T.notion },
  { src: logo("postgresql"), at: T.datos },
  ...GLYPHS.map((g, i) => ({ glyph: g, at: T.diez + 0.05 + i * 0.09 })),
].map((s, i) => ({ ...s, x: i < 5 ? 790 : 960, y: 470 + (i % 5) * 150 }));
const BUSX = 520;

const cable = (ax: number, ay: number, bx: number, by: number, seed: number) => {
  const c1x = ax + 120 + rnd(seed) * 260;
  const c1y = ay + (rnd(seed + 7) - 0.5) * 520;
  const c2x = bx - 120 - rnd(seed + 3) * 260;
  const c2y = by + (rnd(seed + 11) - 0.5) * 520;
  return `M${ax} ${ay} C${c1x} ${c1y} ${c2x} ${c2y} ${bx} ${by}`;
};

const Counter: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  let v = 0;
  let c = CREAM;
  let at = 0;
  if (t >= T.diez) [v, at] = [10, T.diez];
  if (t >= T.veinte) [v, c, at] = [20, RED, T.veinte];
  if (t >= T.dos) [v, c, at] = [2, K.teal, T.dos];
  if (t >= T.mas) [v, c, at] = [2 + Math.round(10 * clamp01((t - T.mas) / 0.5)), K.teal, T.mas];
  if (t >= T.doce) [v, c, at] = [12, GOLD, T.doce];
  if (t >= T.anade) [v, c, at] = [13, GOLD, T.anade];
  if (!v) return null;
  const p = sp(at, 260, 11);
  const crossed = t >= T.doce;
  return (
    <Abs style={{ left: 60, top: 400, display: "flex", alignItems: "center", gap: 18 }}>
      <svg width={56} height={56} viewBox="0 0 56 56">
        <path d="M6 40 C18 40 18 16 30 16 L40 16" stroke={c} strokeWidth={7} fill="none" strokeLinecap="round" />
        <rect x={38} y={8} width={14} height={18} rx={3} fill={c} stroke={INK} strokeWidth={3} />
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 86, color: c, transform: `scale(${1.5 - 0.5 * p})`, textShadow: `0 0 26px ${c}88, 0 5px 0 ${INK}`, WebkitTextStroke: `3px ${INK}` }}>{v}</div>
      {crossed ? (
        <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "rgba(255,248,236,0.55)", opacity: ease(t, T.doce + 0.15, 0.3) }}>
          20
          <div style={{ position: "absolute", left: -6, right: -6, top: "50%", height: 7, borderRadius: 4, background: RED, transform: "rotate(-14deg)" }} />
        </div>
      ) : null}
    </Abs>
  );
};

// Iconos que se repiten en cada integración: llave, flechas, aviso
const Chores: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const items = [
    { at: T.acceso, el: <path d="M18 34 A12 12 0 1 1 30 22 L56 22 L56 32 L48 32 L48 40 L38 40 L38 32 L30 32" fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> },
    { at: T.llamadas, el: <g stroke={INK} strokeWidth={5} strokeLinejoin="round"><path d="M8 20 L44 20 L44 10 L60 26 L44 42 L44 32 L8 32 Z" fill={K.teal} /></g> },
    { at: T.errores, el: <g><path d="M32 6 L60 56 L4 56 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={29} y={22} width={6} height={18} rx={3} fill={CREAM} /><circle cx={32} cy={47} r={4} fill={CREAM} /></g> },
  ];
  return (
    <>
      {items.map((it, i) => {
        if (t < it.at - 0.05) return null;
        const p = sp(it.at, 220, 10);
        return (
          <div key={i} style={{ position: "absolute", left: 60 + i * 110, top: 760, width: 90, height: 90, borderRadius: 22, background: "rgba(16,12,36,0.85)", border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * 30}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>
            <svg width={64} height={64} viewBox="0 0 64 64">{it.el}</svg>
          </div>
        );
      })}
    </>
  );
};

const Board: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.problema - 0.2 || t > T.entonces + 0.4) return null;
  const inP = ease(t, T.problema - 0.2, 0.35);
  const out = ease(t, T.entonces, 0.35);
  const dim = Math.max(ease(t, T.ahora - 0.1, 0.3) * (1 - ease(t, T.manana - 0.2, 0.35)), ease(t, T.lista - 0.1, 0.35));
  const clean = ease(t, T.hablan, 0.9);
  const shake = t > T.veinte && t < T.veinte + 0.45 ? Math.sin(t * 70) * 12 * (1 - (t - T.veinte) / 0.45) : 0;
  const hot = t > T.repites && t < T.ahora ? 1 : 0;
  const nApps = t >= T.tercera ? 3 : t >= T.otra ? 2 : 1;
  return (
    <Abs style={{ inset: 0, opacity: inP * (1 - out) * (1 - 0.82 * dim), filter: dim > 0.05 ? `blur(${dim * 8}px)` : undefined, transform: `translateX(${shake}px)` }}>
      {/* maraña: cada app a cada servicio */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: 1 - clean }}>
        {APPS.slice(0, 2).map((a, ai) =>
          SVC.map((s, si) => {
            const t0 = Math.max(a.at, s.at) + 0.1;
            if (t < t0) return null;
            const pr = clamp01((t - t0) / 0.5);
            const red = ai === 1 || t >= T.veinte ? clamp01((t - T.veinte) / 0.3) : 0;
            const col = red > 0 && t < T.nace ? RED : hot ? GOLD : "rgba(255,248,236,0.75)";
            return (
              <path key={`${ai}-${si}`} d={cable(a.x + 100, a.y, s.x - 58, s.y, ai * 31 + si * 7)} stroke={col} strokeWidth={hot ? 6 : 5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${pr} 1`} opacity={0.85} style={{ filter: hot ? `drop-shadow(0 0 8px ${GOLD})` : undefined }} />
            );
          }),
        )}
      </svg>
      {/* MCP: bus común, clientes y servidores */}
      {t >= T.hablan - 0.1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 0 12px ${K.teal})` }}>
          <rect x={BUSX - 14} y={440} width={28} height={680 * clean} rx={14} fill={K.teal} stroke={INK} strokeWidth={5} />
          {APPS.slice(0, nApps).map((a, ai) => {
            const t0 = ai === 2 ? T.anade : T.hablan;
            const pr = clamp01((t - t0) / 0.4);
            return <path key={ai} d={`M${a.x + 150} ${a.y} L${BUSX} ${a.y}`} stroke={K.teal} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${pr} 1`} />;
          })}
          {SVC.map((s, si) => {
            const pr = clamp01((t - T.hablan - 0.2 - si * 0.04) / 0.4);
            return <path key={si} d={`M${BUSX} ${s.y} L${s.x - 92} ${s.y}`} stroke={K.teal} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${pr} 1`} opacity={0.9} />;
          })}
        </svg>
      ) : null}
      {t >= T.hablan ? (
        <div style={{ position: "absolute", left: BUSX - 46, top: 380, transform: `scale(${sp(T.hablan, 200, 12)})` }}>
          <Tile x={46} y={46} size={92} src={logo("mcp")} glow={K.teal} />
        </div>
      ) : null}
      {/* apps */}
      {APPS.map((a, ai) => (ai < nApps ? <AppWin key={ai} x={a.x} y={a.y} at={a.at} n={ai + 1} /> : null))}
      {/* cliente MCP pegado a cada app */}
      {APPS.map((a, ai) => {
        const at = ai === 2 ? T.anade : T.cliente + ai * 0.15;
        if (t < at || ai >= nApps) return null;
        const p = sp(at, 240, 11);
        return <Plug key={ai} x={a.x + 125} y={a.y} p={p} />;
      })}
      {/* servicios */}
      {SVC.map((s, si) => {
        if (t < s.at - 0.05) return null;
        const p = sp(s.at, 200, 12);
        return <Tile key={si} x={s.x} y={s.y} size={112} src={(s as { src?: string }).src} glyph={(s as { glyph?: React.ReactNode }).glyph} p={p} rot={si % 2 ? 5 : -5} />;
      })}
      {/* servidor MCP al lado de cada servicio */}
      {SVC.map((s, si) => {
        const at = T.servidor + si * 0.06;
        if (t < at) return null;
        const p = sp(at, 240, 11);
        return <Plug key={si} x={s.x - 76} y={s.y} p={p} small />;
      })}
      {/* discovery: preguntas que van del cliente a cada servidor y respuestas que vuelven */}
      {t > T.pregunta && t < T.lista + 0.3
        ? SVC.map((s, si) => {
            const go = clamp01((t - T.pregunta - si * 0.05) / 0.6);
            const back = clamp01((t - T.sabe - si * 0.05) / 0.6);
            const x0 = APPS[0].x + 125;
            const y0 = APPS[0].y;
            const ex = s.x - 76;
            const dot = back > 0 ? { x: ex + (x0 - ex) * back, y: s.y + (y0 - s.y) * back, c: GOLD } : { x: x0 + (ex - x0) * go, y: y0 + (s.y - y0) * go, c: CREAM };
            if ((back <= 0 && go >= 1) || back >= 1) return null;
            return <div key={si} style={{ position: "absolute", left: dot.x - 15, top: dot.y - 15, width: 30, height: 30, borderRadius: 8, background: dot.c, border: `4px solid ${INK}`, boxShadow: `0 0 16px ${dot.c}` }} />;
          })
        : null}
      {t > T.pregunta && t < T.sabe + 0.5 ? (
        <Abs style={{ left: APPS[0].x + 60, top: APPS[0].y - 190, transform: `scale(${sp(T.pregunta, 220, 11)})` }}>
          <Bubble>?</Bubble>
        </Abs>
      ) : null}
      <Counter />
      {t < T.ahora + 0.3 ? <Chores /> : null}
    </Abs>
  );
};

// Pieza MCP (cliente o servidor): enchufe turquesa
const Plug: React.FC<{ x: number; y: number; p: number; small?: boolean }> = ({ x, y, p, small }) => {
  const { t } = useT();
  const s = small ? 44 : 58;
  return (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 + Math.sin(t * 2 + x * 0.013 + y * 0.007) * (small ? 5 : 0), width: s, height: s, borderRadius: s * 0.3, background: `linear-gradient(160deg, #6ff3f3, ${K.teal})`, border: `4px solid ${INK}`, boxShadow: `0 0 ${18 + 6 * Math.sin(t * 5)}px ${K.teal}`, transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={s * 0.6} height={s * 0.6} viewBox="0 0 24 24">
        <rect x={6} y={3} width={3} height={7} rx={1.5} fill={INK} />
        <rect x={15} y={3} width={3} height={7} rx={1.5} fill={INK} />
        <path d="M4 10 H20 V13 A8 8 0 0 1 4 13 Z" fill={INK} />
        <rect x={10.5} y={18} width={3} height={5} rx={1.5} fill={INK} />
      </svg>
    </div>
  );
};

const Bubble: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = CREAM, size = 70 }) => (
  <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: size, color: INK, background: color, border: `5px solid ${INK}`, borderRadius: 28, padding: "4px 26px", boxShadow: "0 14px 30px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>
    {children}
    <div style={{ position: "absolute", left: 30, bottom: -22, width: 30, height: 30, background: color, borderRight: `5px solid ${INK}`, borderBottom: `5px solid ${INK}`, transform: "rotate(45deg)" }} />
  </div>
);

// Tarjeta "API": enchufe con letras
const ApiCard: React.FC<{ x: number; y: number; p: number; size?: number; glow?: number }> = ({ x, y, p, size = 230, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size * 0.24, background: "linear-gradient(160deg,#ffd27a,#ffb238)", border: `${size * 0.03}px solid ${INK}`, boxShadow: `0 24px 50px rgba(0,0,0,0.45), 0 0 ${20 + 50 * glow}px ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * -20}deg)`, opacity: clamp01(p * 2) }}>
    <svg width={size * 0.4} height={size * 0.3} viewBox="0 0 40 30">
      <rect x={10} y={0} width={5} height={12} rx={2} fill={INK} />
      <rect x={25} y={0} width={5} height={12} rx={2} fill={INK} />
      <path d="M4 11 H36 V15 A16 14 0 0 1 4 15 Z" fill={INK} />
    </svg>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size * 0.3, color: INK, lineHeight: 1 }}>API</div>
  </div>
);

// ---------- escenas sueltas ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const a = sp(0.05, 200, 12);
  const m = t >= T.mcp0 - 0.25 ? sp(T.mcp0 - 0.25, 200, 11) : 0;
  const q = t >= T.mcp0 ? sp(T.mcp0, 260, 9) : 0;
  return (
    <>
      <ApiCard x={290} y={760} p={a} size={260} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${m})`, transformOrigin: "790px 760px" }}>
        <Tile x={790} y={760} size={260} src={logo("mcp")} glow={K.teal} />
      </div>
      <Abs style={{ left: 540 - 60, top: 640, transform: `scale(${q * (1 + 0.08 * Math.sin(t * 9))}) rotate(${Math.sin(t * 5) * 8}deg)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 220, color: RED, textShadow: `0 0 40px ${RED}, 0 8px 0 ${INK}`, WebkitTextStroke: `6px ${INK}` }}>?</div>
      </Abs>
      <Sparks at={T.mcp0} x={790} y={760} n={14} color={K.teal} dist={360} />
    </>
  );
};

const ApiBasics: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sl = t >= T.slack0 - 0.1 ? sp(T.slack0 - 0.1, 200, 12) : 0;
  const wire = ease(t, T.api1 + 0.4, 0.6);
  const env = clamp01((t - T.llama) / 0.7);
  const back = clamp01((t - T.devuelve) / 0.7);
  const url = t >= T.url - 0.1 ? sp(T.url - 0.1, 220, 11) : 0;
  const ok = t >= T.facil ? sp(T.facil, 260, 10) : 0;
  const ax = 270;
  const bx = 810;
  const y = 780;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M${ax + 150} ${y} C${ax + 300} ${y - 120} ${bx - 300} ${y - 120} ${bx - 120} ${y}`} stroke="rgba(255,248,236,0.7)" strokeWidth={7} strokeDasharray="4 16" strokeLinecap="round" fill="none" pathLength={1} style={{ strokeDasharray: `${wire} 1` }} />
      </svg>
      <AppWin x={ax} y={y} w={290} at={T.api1} />
      {sl > 0 ? <Tile x={bx} y={y} size={230} src={logo("slack")} p={sl} rot={4} /> : <Tile x={bx} y={y} size={230} glyph={<AppGlyph />} p={sp(T.api1 + 0.15, 200, 12)} />}
      {url > 0 ? (
        <Abs style={{ left: bx - 190, top: y - 230, transform: `scale(${url})` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: INK, background: K.teal, border: `4px solid ${INK}`, borderRadius: 16, padding: "8px 18px", whiteSpace: "nowrap", boxShadow: `0 0 24px ${K.teal}` }}>api.slack.com/…</div>
        </Abs>
      ) : null}
      {env > 0 && env < 1 ? <Envelope x={ax + 150 + (bx - 120 - ax - 150) * env} y={y - Math.sin(Math.PI * env) * 110} /> : null}
      {back > 0 && back < 1
        ? [0, 1, 2].map((i) => {
            const b = clamp01(back * 1.3 - i * 0.15);
            return <MsgDot key={i} x={bx - 120 + (ax + 150 - bx + 120) * b} y={y + 40 + Math.sin(Math.PI * b) * 90} c={[K.teal, GOLD, "#ff8fb1"][i]} />;
          })
        : null}
      {ok > 0 ? (
        <Abs style={{ left: ax - 60, top: y - 250, transform: `scale(${ok})` }}>
          <svg width={120} height={120} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={44} fill={GREEN} stroke={INK} strokeWidth={6} />
            <path d="M28 52 L44 68 L74 34" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Abs>
      ) : null}
    </>
  );
};
const AppGlyph: React.FC = () => (
  <svg width={120} height={100} viewBox="0 0 120 100">
    <rect x={6} y={6} width={108} height={88} rx={14} fill="#3b4060" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <rect key={i} x={20} y={24 + i * 22} width={80 - i * 16} height={10} rx={5} fill="#9aa3c4" />)}
  </svg>
);
const Envelope: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={110} height={80} viewBox="0 0 110 80" style={{ position: "absolute", left: x - 55, top: y - 40, filter: `drop-shadow(0 0 14px ${GOLD})` }}>
    <rect x={4} y={4} width={102} height={72} rx={10} fill={CREAM} stroke={INK} strokeWidth={5} />
    <path d="M6 8 L55 46 L104 8" stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" />
  </svg>
);
const MsgDot: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <div style={{ position: "absolute", left: x - 40, top: y - 26, width: 80, height: 52, borderRadius: 18, background: c, border: `4px solid ${INK}`, boxShadow: `0 0 16px ${c}` }}>
    <div style={{ margin: "14px 14px 0", height: 7, borderRadius: 4, background: INK, opacity: 0.6 }} />
    <div style={{ margin: "7px 14px 0", width: "50%", height: 7, borderRadius: 4, background: INK, opacity: 0.6 }} />
  </div>
);

// Re-gancho: la IA no llama a la API, se lo pide a tu app
const ReHook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const chip = t >= T.ia0 ? sp(T.ia0, 200, 11) : 0;
  const drop = clamp01(chip);
  const sl = sp(T.ahora + 0.2, 200, 12);
  const tryArc = ease(t, T.noLlama, 0.5);
  const x = t >= T.ninguna ? sp(T.ninguna, 280, 10) : 0;
  const ask = t >= T.dice ? sp(T.dice, 220, 11) : 0;
  const run = clamp01((t - T.hace) / 0.7);
  const ax = 330;
  const ay = 860;
  const bx = 830;
  const by = 760;
  const chipX = ax;
  const chipY = ay - 200 - (1 - drop) * 400;
  const shake = t > T.truco && t < T.truco + 0.5 ? Math.sin(t * 70) * 14 * (1 - (t - T.truco) / 0.5) : 0;
  return (
    <Abs style={{ inset: 0, transform: `translateX(${shake}px)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {tryArc > 0 && t < T.dice ? (
          <path d={`M${chipX + 60} ${chipY - 20} Q${(chipX + bx) / 2} ${chipY - 260} ${bx - 90} ${by - 60}`} stroke={RED} strokeWidth={10} strokeDasharray="22 16" fill="none" strokeLinecap="round" opacity={tryArc} />
        ) : null}
        {run > 0 ? <path d={`M${ax + 180} ${ay} Q${(ax + bx) / 2} ${ay + 40} ${bx - 120} ${by + 40}`} stroke={GREEN} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${run} 1`} style={{ filter: `drop-shadow(0 0 10px ${GREEN})` }} /> : null}
      </svg>
      <AppWin x={ax} y={ay} w={340} at={T.ahora} />
      <Tile x={bx} y={by} size={220} src={logo("slack")} p={sl} rot={4} glow={run >= 1 ? GREEN : undefined} />
      {chip > 0 ? <Chip x={chipX} y={chipY} size={150} p={1} glow={t > T.truco && t < T.truco + 1 ? 1 : 0} /> : null}
      {x > 0 && t < T.dice ? (
        <Abs style={{ left: (chipX + bx) / 2 - 80, top: chipY - 260, transform: `scale(${x}) rotate(-8deg)` }}>
          <svg width={160} height={160} viewBox="0 0 100 100">
            <path d="M20 20 L80 80 M80 20 L20 80" stroke={RED} strokeWidth={20} strokeLinecap="round" />
            <path d="M20 20 L80 80 M80 20 L20 80" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.3} />
          </svg>
        </Abs>
      ) : null}
      {ask > 0 && t < T.mano ? (
        <Abs style={{ left: chipX + 70, top: chipY - 150, transform: `scale(${ask})`, transformOrigin: "0% 100%" }}>
          <div style={{ position: "relative", fontFamily: MONO, fontWeight: 800, fontSize: 40, color: INK, background: CREAM, border: `5px solid ${INK}`, borderRadius: 24, padding: "10px 24px", whiteSpace: "nowrap", boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
            leer_slack()
          </div>
        </Abs>
      ) : null}
      {run > 0 && run < 1 ? <Envelope x={ax + 180 + (bx - 120 - ax - 180) * run} y={ay + Math.sin(Math.PI * run) * 50 - 10} /> : null}
      {t >= T.escribiendo ? <Pencil at={T.escribiendo} x={ax + 120} y={ay + 40} /> : null}
    </Abs>
  );
};
const Pencil: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 200, 12);
  const wig = Math.sin(t * 22) * 10;
  return (
    <svg width={160} height={160} viewBox="0 0 100 100" style={{ position: "absolute", left: x - 30 + wig, top: y - 120 + Math.abs(wig), transform: `scale(${p}) rotate(35deg)` }}>
      <rect x={38} y={6} width={24} height={64} rx={4} fill={GOLD} stroke={INK} strokeWidth={5} />
      <rect x={38} y={6} width={24} height={12} rx={4} fill="#ff8fb1" stroke={INK} strokeWidth={5} />
      <path d="M38 70 L50 94 L62 70 Z" fill={CREAM} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};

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

// Nace MCP: logo grande con destello
const Birth: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.mcp1 - 0.15, 200, 10);
  return (
    <>
      <Abs style={{ left: 540 - 450, top: 760 - 450, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}55, transparent 60%)`, opacity: p, transform: `scale(${0.5 + 0.5 * p}) rotate(${t * 30}deg)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${p})`, transformOrigin: "540px 760px" }}>
        <Tile x={540} y={760} size={300} src={logo("mcp")} glow={K.teal} />
      </div>
      <Sparks at={T.mcp1} x={540} y={760} n={18} color={K.teal} dist={460} />
    </>
  );
};

// Caja de herramientas con etiquetas; la IA elige una
const TOOLS = ["slack.leer", "gmail.buscar", "jira.crear", "notion.leer", "db.consultar"];
const Toolbox: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const box = sp(T.caja - 0.1, 200, 12);
  const chip = sp(T.lista, 200, 12);
  const pick = clamp01((t - T.elige) / 0.6);
  const bx = 540;
  const by = 900;
  return (
    <>
      <Chip x={540} y={480} size={150} p={chip} glow={pick} />
      {/* caja */}
      <svg width={600} height={330} viewBox="0 0 600 330" style={{ position: "absolute", left: bx - 300, top: by - 40, transform: `scale(${box})`, transformOrigin: "50% 100%" }}>
        <path d="M200 60 L200 20 L400 20 L400 60" stroke={INK} strokeWidth={22} fill="none" strokeLinejoin="round" />
        <path d="M200 60 L200 20 L400 20 L400 60" stroke="#c0392b" strokeWidth={12} fill="none" strokeLinejoin="round" />
        <rect x={20} y={60} width={560} height={250} rx={30} fill="#e0463c" stroke={INK} strokeWidth={8} />
        <rect x={20} y={60} width={560} height={60} rx={20} fill="#ff6a5a" stroke={INK} strokeWidth={8} />
        <rect x={260} y={140} width={80} height={36} rx={8} fill={GOLD} stroke={INK} strokeWidth={6} />
      </svg>
      {TOOLS.map((s, i) => {
        const t0 = T.lista + i * 0.12;
        if (t < t0) return null;
        const p = sp(t0, 200, 12);
        const chosen = i === 0;
        const col = i % 2 ? 1 : 0;
        const row = Math.floor(i / 2);
        const tx = bx - 270 + (i === 4 ? 135 : col * 290) + 10;
        const ty = by - 120 - row * 90;
        const lift = chosen ? pick : 0;
        const fx = tx + (540 - 130 - tx) * lift;
        const fy = ty + (590 - ty) * lift;
        return (
          <div key={s} style={{ position: "absolute", left: fx, top: fy + (1 - p) * -300, transform: `rotate(${(1 - lift) * (i % 2 ? 4 : -4)}deg) scale(${1 + 0.15 * lift})`, opacity: clamp01(p * 2) * (chosen ? 1 : 1 - 0.5 * pick), fontFamily: MONO, fontWeight: 800, fontSize: 34, color: INK, background: chosen && lift > 0 ? K.teal : CREAM, border: `5px solid ${INK}`, borderRadius: 16, padding: "8px 20px", whiteSpace: "nowrap", boxShadow: chosen && lift > 0 ? `0 0 30px ${K.teal}` : "0 10px 24px rgba(0,0,0,0.4)" }}>
            {s}
          </div>
        );
      })}
    </>
  );
};

// Respuesta: ¿MCP sustituye a las APIs? No: el servidor MCP traduce delante de la API
const Answer: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const vs = sp(T.sustituye - 0.1, 200, 12);
  const vsOut = ease(t, T.servidor2 - 0.1, 0.3);
  const chain = t >= T.servidor2 - 0.1;
  const y = 800;
  const xs = [140, 400, 670, 920];
  const pr = (i: number, at: number) => (t >= at ? sp(at, 200, 12) : 0);
  const flow = ((t - T.usando) / 1.4) % 1;
  return (
    <>
      {vsOut < 1 ? (
        <Abs style={{ inset: 0, opacity: 1 - vsOut }}>
          <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${vs})`, transformOrigin: "290px 780px" }}>
            <Tile x={290} y={780} size={240} src={logo("mcp")} glow={K.teal} />
          </div>
          <ApiCard x={790} y={780} p={vs} size={240} />
          <Abs style={{ left: 540 - 80, top: 700, opacity: vs }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: GOLD, textShadow: `0 6px 0 ${INK}`, WebkitTextStroke: `4px ${INK}` }}>→?</div>
          </Abs>
          <Stamp at={T.noAns} x={540} y={600} size={130}>
            NO
          </Stamp>
        </Abs>
      ) : null}
      {chain ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            {[0, 1, 2].map((i) => {
              const p = ease(t, T.servidor2 + 0.2 + i * 0.35, 0.4);
              return <line key={i} x1={xs[i] + 80} y1={y} x2={xs[i] + 80 + (xs[i + 1] - xs[i] - 160) * p} y2={y} stroke={i === 0 ? K.teal : GOLD} strokeWidth={10} strokeLinecap="round" />;
            })}
          </svg>
          <Chip x={xs[0]} y={y} size={140} p={pr(0, T.servidor2 - 0.1)} glow={t > T.entienda ? 1 : 0} />
          <Abs style={{ left: xs[1] - 60, top: y - 60, width: 120, height: 120, transform: `scale(${pr(1, T.servidor2)})` }}>
            <Tile x={60} y={60} size={130} src={logo("mcp")} glow={K.teal} />
          </Abs>
          <ApiCard x={xs[2]} y={y} p={pr(2, T.usando - 0.1)} size={140} glow={t > T.siempre ? 1 : 0} />
          <Tile x={xs[3]} y={y} size={140} src={logo("slack")} p={pr(3, T.servidor2 + 0.4)} />
          {t > T.usando ? <div style={{ position: "absolute", left: xs[0] + 80 + (xs[3] - xs[0] - 160) * flow - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: CREAM, border: `4px solid ${INK}`, boxShadow: `0 0 18px ${CREAM}` }} /> : null}
          {t >= T.traductor ? (
            <Abs style={{ left: xs[1] - 150, top: y - 330, transform: `scale(${sp(T.traductor, 230, 11)})`, transformOrigin: "50% 100%" }}>
              <Translate />
            </Abs>
          ) : null}
        </>
      ) : null}
    </>
  );
};
const Translate: React.FC = () => (
  <svg width={300} height={200} viewBox="0 0 300 200">
    <rect x={10} y={20} width={150} height={110} rx={26} fill={CREAM} stroke={INK} strokeWidth={7} />
    <path d="M50 130 L40 170 L90 130 Z" fill={CREAM} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <text x={85} y={102} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={70} fill={INK}>A</text>
    <rect x={140} y={50} width={150} height={110} rx={26} fill={K.teal} stroke={INK} strokeWidth={7} />
    <path d="M250 160 L260 196 L210 160 Z" fill={K.teal} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <text x={215} y={130} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={62} fill={INK}>{"{ }"}</text>
  </svg>
);

// Cierre: logos girando + móvil Sígueme
const Outro: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const items = ["slack", "gmail", "jira", "notion", "postgresql"];
  const p = sp(T.conectarias - 0.1, 180, 12);
  const out = ease(t, T.sigueme - 0.3, 0.3);
  return (
    <Abs style={{ inset: 0, opacity: 1 - out }}>
      {items.map((s, i) => {
        const a = (i / items.length) * Math.PI * 2 + t * 0.9;
        return <Tile key={s} x={540 + Math.cos(a) * 300} y={760 + Math.sin(a) * 220} size={130} src={logo(s)} p={p} />;
      })}
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${p})`, transformOrigin: "540px 760px" }}>
        <Bubble size={120}>?</Bubble>
      </div>
    </Abs>
  );
};

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={T.vamos - 0.1}>
      <Hook />
    </Seg>
    <Seg from={T.vamos} to={T.problema - 0.25}>
      <ApiBasics />
    </Seg>
    <Board />
    <Seg from={T.ahora} to={T.manana - 0.25}>
      <ReHook />
      <Stamp at={T.mano} x={540} y={1180} size={80}>
        A MANO
      </Stamp>
    </Seg>
    <Seg from={T.nadie} to={T.cliente - 0.2}>
      <Abs style={{ inset: 0, background: "rgba(20,10,40,0.55)" }} />
      <Birth />
    </Seg>
    <Seg from={T.lista - 0.1} to={T.entonces - 0.15}>
      <Toolbox />
    </Seg>
    <Seg from={T.entonces} to={T.conectarias - 0.15}>
      <Answer />
    </Seg>
    <Seg from={T.conectarias - 0.1} to={DURATION + 5}>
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

export const McpReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flashes = [T.vamos, T.problema, T.diez, T.ahora, T.truco, T.manana, T.mcp1, T.hablan, T.doce, T.lista, T.entonces, T.noAns, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  const redPulse = Math.max(t > T.truco && t < T.truco + 0.6 ? 1 - (t - T.truco) / 0.6 : 0, t > T.veinte && t < T.veinte + 0.6 ? 1 - (t - T.veinte) / 0.6 : 0);
  return (
    <AbsoluteFill style={{ background: "#1b1240" }}>
      <DuskBg />
      <Scenes />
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/mcp-vs-api.wav")} />}
    </AbsoluteFill>
  );
};
