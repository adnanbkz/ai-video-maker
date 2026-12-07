// Vídeo: cómo busca la IA en internet si no puede entrar (2026-10-29). Recreación del reel DaxfFZWEhf5 ("How AI actually
// searches the web"): el modelo es un cerebro en una caja, escribe una nota, la app hace la búsqueda y le pega el texto;
// todas las herramientas funcionan igual (tool calling). Formato de AvionReel: mascota presentadora abajo, 1–3 palabras
// arriba, la ilustración en el centro, con fotos y capturas reales de Wikimedia Commons (Adnan: "que quede muy visual").
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../busca.timing.json";
import envJson from "../busca.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

// A("palabra|alternativa", n, fb): inicio de la n-ésima vez que se dice (n < 0 cuenta desde el final).
const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const PINK = "#FF8FB1";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/busca/${f}`);

// ---------- momentos clave ----------
const T = {
  internet: A("internet"),
  pagina: A("pagina|página"),
  modelo: A("modelo"),
  cerebro: A("cerebro"),
  caja: A("caja"),
  lee: A("lee"),
  escribe: A("escribe"),
  nada: A("nada"),
  fuera: A("fuera"),
  notita: A("notita"),
  buscar: A("buscar"),
  madrid: A("madrid"),
  truco: A("truco"),
  nota: A("nota"),
  sale: A("sale"),
  aplicacion: A("aplicacion|aplicación"),
  alrededor: A("alrededor"),
  app: A("app"),
  buscador: A("buscador"),
  recoge: A("recoge"),
  pega: A("pega"),
  contesta: A("contesta"),
  loco: A("loco"),
  correo: A("correo"),
  calendario: A("calendario"),
  imagen: A("imagen"),
  siempre: A("siempre"),
  ejecuta: A("ejecuta"),
  vuelta: A("vuelta"),
  eso: A("eso"),
  herramientas: A("herramientas"),
  agentes: A("agentes"),
  ahora: A("ahora"),
  buscando: A("buscando"),
  sabias: A("sabias|sabías"),
  mandaselo: A("mandaselo|mándaselo"),
  navega: A("navega"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer azul-turquesa (IA) con horizonte ámbar, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #0a1a3a 0%, #123063 32%, #2a2d72 58%, #6b3468 82%, #d07a4c 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}22 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.38) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {/* rejilla en perspectiva tenue */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.12 }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={i} x1={540 + (i - 6) * 40} y1={1100} x2={540 + (i - 6) * 260} y2={1920} stroke={K.tealSoft} strokeWidth={2} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => {
          const y = 1100 + Math.pow((i + ((t * 0.4) % 1)) / 8, 2) * 820;
          return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={K.tealSoft} strokeWidth={2} />;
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

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.pagina, g: "shrug" },
  { at: T.modelo, g: "explain" },
  { at: T.nada, g: "shrug" },
  { at: T.notita, g: "point" },
  { at: T.truco, g: "cheer" },
  { at: T.sale, g: "explain" },
  { at: T.buscador, g: "point" },
  { at: T.contesta, g: "explain" },
  { at: T.loco, g: "cheer" },
  { at: T.correo, g: "point" },
  { at: T.siempre, g: "explain" },
  { at: T.eso, g: "point" },
  { at: T.ahora, g: "explain" },
  { at: T.sabias, g: "shrug" },
  { at: T.mandaselo, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.6;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["chatgpt", "internet", "pagina", "cerebro", "caja", "texto", "notita", "buscar", "truco", "aplicacion", "app", "buscador", "resultados", "contesta", "igual", "correo", "calendario", "imagen", "nota", "herramientas", "agentes", "buscando", "sola", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !/^(Madrid|ChatGPT|IA|Buscando|"Buscando|noticiasde)/.test(w.w);
    if (cur.length && (gap > 0.14 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;…"]$/.test(w.w)) {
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
        const key = KEY.has(norm(w.w));
        const txt = w.w.startsWith("noticiasde.ia") ? "noticiasde.ia" : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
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

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean }> = ({ at, x, y, children, color = CREAM, dark }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#0b1033" : color, background: dark ? CREAM : "rgba(10,14,40,0.78)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = K.red }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(10,5,30,0.55)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};

// Foto o captura real en una tarjeta con borde, sombra y entrada con muelle
const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; fit?: "cover" | "contain"; bg?: string; radius?: number; glow?: string }> = ({
  at,
  src,
  x,
  y,
  w,
  h,
  rot = 0,
  fit = "cover",
  bg = "#fff",
  radius = 26,
  glow,
}) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 14);
  if (t < at - 0.05) return null;
  const drift = 1 + 0.03 * clamp01((t - at) / 4);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: radius,
        overflow: "hidden",
        background: bg,
        border: "6px solid #fff",
        boxShadow: `0 40px 80px rgba(0,0,0,0.55)${glow ? `, 0 0 60px ${glow}` : ""}`,
        transform: `translateY(${(1 - p) * 220}px) rotate(${rot * p}deg) scale(${0.75 + 0.25 * p})`,
        opacity: clamp01(p * 2.2),
      }}
    >
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, transform: `scale(${drift})` }} />
    </div>
  );
};

// Caja de cristal con un cerebro dentro (el modelo)
const Brain: React.FC<{ size: number; t: number }> = ({ size, t }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 200 160" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${18 + 8 * Math.sin(t * 3)}px ${PINK}88)` }}>
    <path d="M100 18 C70 4 34 14 30 44 C8 52 8 92 28 102 C26 128 56 146 80 136 C90 148 110 148 120 136 C144 146 174 128 172 102 C192 92 192 52 170 44 C166 14 130 4 100 18 Z" fill="#ffb3c8" stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
    <path d="M100 20 L100 138" stroke="#18222F" strokeWidth={5} />
    <path d="M44 58 Q62 48 72 62 Q84 76 66 86 M40 96 Q58 90 70 104 M130 58 Q146 46 160 62 M126 84 Q142 74 160 92 Q148 108 136 104 M78 30 Q88 44 76 52 M120 30 Q112 46 126 52" stroke="#d9668a" strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);
const GlassBox: React.FC<{ x: number; y: number; w: number; h: number; t: number; glow?: number }> = ({ x, y, w, h, t, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(160deg, rgba(160,230,255,0.22), rgba(60,90,160,0.14))", border: `5px solid rgba(180,240,255,${0.7 + 0.3 * glow})`, boxShadow: `inset 0 0 50px rgba(140,220,255,0.25), 0 30px 70px rgba(0,0,0,0.5), 0 0 ${40 * glow}px ${K.teal}` }} />
    <div style={{ position: "absolute", left: 24, top: 18, width: w * 0.35, height: 10, borderRadius: 6, background: "rgba(255,255,255,0.55)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.12 + Math.sin(t * 2) * 6, display: "flex", justifyContent: "center" }}>
      <Brain size={w * 0.66} t={t} />
    </div>
  </div>
);

// Hoja de texto (líneas) que vuela de a → b
const Sheet: React.FC<{ p: number; ax: number; ay: number; bx: number; by: number; s?: number; color?: string }> = ({ p, ax, ay, bx, by, s = 1, color = CREAM }) => {
  if (p <= 0 || p >= 1) return null;
  const e = Easing.inOut(Easing.cubic)(p);
  const x = ax + (bx - ax) * e;
  const y = ay + (by - ay) * e - Math.sin(Math.PI * e) * 120;
  return (
    <div style={{ position: "absolute", left: x - 50 * s, top: y - 64 * s, width: 100 * s, height: 128 * s, borderRadius: 10, background: color, boxShadow: "0 14px 30px rgba(0,0,0,0.45)", transform: `rotate(${(e - 0.5) * 30}deg)`, padding: 14 * s, boxSizing: "border-box" }}>
      {[0.9, 0.7, 0.85, 0.5, 0.75].map((wd, i) => (
        <div key={i} style={{ height: 8 * s, width: `${wd * 100}%`, borderRadius: 4, background: "#9aa3c4", marginBottom: 12 * s }} />
      ))}
    </div>
  );
};

// La notita: papel amarillo con la petición escrita a máquina
const Note: React.FC<{ x: number; y: number; t: number; t0: number; s?: number; rot?: number }> = ({ x, y, t, t0, s = 1, rot = -4 }) => {
  const line1 = typed("buscar(", t, t0, 26);
  const line2 = typed('"tiempo Madrid mañana"', t, t0 + 0.35, 20);
  const line3 = typed(")", t, t0 + 1.5, 20);
  return (
    <div style={{ position: "absolute", left: x - 230 * s, top: y - 130 * s, width: 460 * s, height: 260 * s, background: "linear-gradient(170deg, #fff6b8, #ffe27a)", borderRadius: 12, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: `rotate(${rot}deg)`, padding: `${34 * s}px ${30 * s}px`, boxSizing: "border-box", fontFamily: MONO, fontWeight: 800, color: "#2a2340" }}>
      <div style={{ position: "absolute", left: 180 * s, top: -16 * s, width: 100 * s, height: 34 * s, background: "rgba(255,255,255,0.55)", transform: "rotate(3deg)" }} />
      <div style={{ fontSize: 40 * s, color: "#7a3fd0" }}>{line1}</div>
      <div style={{ fontSize: 32 * s, marginLeft: 26 * s, marginTop: 8 * s, color: "#c2410c" }}>{line2}</div>
      <div style={{ fontSize: 40 * s, color: "#7a3fd0", marginTop: 4 * s }}>{line3}</div>
    </div>
  );
};

// Engranaje (la app)
const Gear: React.FC<{ x: number; y: number; r: number; t: number; color?: string; spin?: number }> = ({ x, y, r, t, color = K.amber, spin = 1 }) => {
  const teeth = 10;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const rr = i % 2 ? r * 0.82 : r;
    pts.push(`${Math.cos(a - 0.12) * rr},${Math.sin(a - 0.12) * rr}`, `${Math.cos(a + 0.12) * rr},${Math.sin(a + 0.12) * rr}`);
  }
  return (
    <svg width={r * 2.4} height={r * 2.4} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, overflow: "visible" }}>
      <g transform={`translate(${r * 1.2} ${r * 1.2}) rotate(${t * 40 * spin})`} style={{ filter: `drop-shadow(0 0 20px ${color}88)` }}>
        <polygon points={pts.join(" ")} fill={color} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
        <circle r={r * 0.34} fill="#1b2050" stroke="#18222F" strokeWidth={6} />
      </g>
    </svg>
  );
};

// Ventana de la app que envuelve al modelo
const AppFrame: React.FC<{ x: number; y: number; w: number; h: number; p: number; children?: React.ReactNode }> = ({ x, y, w, h, p, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: clamp01(p * 2), transform: `scale(${0.85 + 0.15 * p})` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "rgba(14,20,50,0.72)", border: `5px solid ${K.amber}`, boxShadow: `0 0 50px ${K.amber}55, 0 40px 90px rgba(0,0,0,0.55)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, borderBottom: `3px solid ${K.amber}66`, display: "flex", alignItems: "center", gap: 14, paddingLeft: 30 }}>
      {[K.red, K.amber, K.green].map((c) => (
        <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
      ))}
      <div style={{ marginLeft: 20, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: K.amber, letterSpacing: 2 }}>APP</div>
    </div>
    {children}
  </div>
);

// Burbuja de chat
const Bubble: React.FC<{ at: number; x: number; y: number; w: number; me?: boolean; children: React.ReactNode }> = ({ at, x, y, w, me, children }) => (
  <Pop at={at} style={{ left: x, top: y, width: w }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: me ? "#0b1033" : CREAM, background: me ? CREAM : "rgba(30,40,90,0.92)", border: me ? "none" : `3px solid ${K.teal}88`, borderRadius: me ? "34px 34px 8px 34px" : "34px 34px 34px 8px", padding: "22px 30px", boxShadow: "0 20px 40px rgba(0,0,0,0.45)" }}>{children}</div>
  </Pop>
);
const Sun: React.FC<{ size: number; t: number }> = ({ size, t }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ verticalAlign: "middle" }}>
    <g transform={`rotate(${t * 30})`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={-4} y={-46} width={8} height={16} rx={4} fill={K.amber} transform={`rotate(${i * 45})`} />
      ))}
    </g>
    <circle r={24} fill={K.amber} />
  </svg>
);

// ---------- escenas (zona de la ilustración: y≈420–1100) ----------

// 1. Gancho: la Tierra (internet) y ChatGPT sin acceso
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const g = sp(0, 120, 16);
  const cut = ease(t, T.pagina - 0.2, 0.35);
  const shake = t > T.pagina - 0.1 && t < T.pagina + 0.3 ? Math.sin(t * 80) * 8 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <div style={{ position: "absolute", left: 540 - 300, top: 470, width: 600, height: 600, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 120px ${K.teal}77`, transform: `scale(${0.8 + 0.2 * g}) rotate(${t * 3}deg)`, opacity: g, filter: cut ? `saturate(${1 - 0.6 * cut})` : undefined }}>
        <Img src={ref("tierra.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* conexión desde el logo hacia la Tierra, que se corta */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M250 1030 Q330 960 420 900" stroke={K.teal} strokeWidth={8} strokeDasharray="18 14" strokeDashoffset={-t * 60} fill="none" opacity={1 - cut * 0.6} />
      </svg>
      <Pop at={0.15} style={{ left: 90, top: 940 }}>
        <div style={{ width: 200, height: 200, borderRadius: 46, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
          <Img src={ref("openai.png")} style={{ width: 150, height: 150 }} />
        </div>
      </Pop>
      {cut > 0 ? (
        <>
          <Burst at={T.pagina - 0.2} x={370} y={930} color={K.red} r={200} />
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <g transform={`translate(370 930) scale(${cut})`}>
              <circle r={62} fill={K.red} stroke="#18222F" strokeWidth={6} />
              <path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke={CREAM} strokeWidth={14} strokeLinecap="round" />
            </g>
          </svg>
        </>
      ) : null}
      <Stamp at={T.pagina} x={640} y={1000} color={K.red}>
        0 PÁGINAS
      </Stamp>
    </AbsoluteFill>
  );
};

// 2. El modelo: un cerebro encerrado en una caja; texto entra y texto sale
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.cerebro - 0.1, 140, 14);
  const box = ease(t, T.caja - 0.15, 0.35);
  const inP = (t - T.lee) / 0.9;
  const outP = (t - T.escribe) / 0.9;
  const locked = ease(t, T.nada - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2), transformOrigin: "540px 760px" }}>
        {box > 0 ? <GlassBox x={540} y={760} w={440 * (0.9 + 0.1 * box)} h={420 * (0.9 + 0.1 * box)} t={t} glow={locked} /> : null}
        {box <= 0 ? (
          <div style={{ position: "absolute", left: 540 - 145, top: 640 }}>
            <Brain size={290} t={t} />
          </div>
        ) : null}
      </div>
      <Sheet p={inP} ax={-60} ay={700} bx={430} by={760} />
      <Sheet p={inP - 0.35} ax={-60} ay={820} bx={430} by={780} />
      <Sheet p={outP} ax={650} ay={760} bx={1140} by={700} color="#d6fbff" />
      <Sheet p={outP - 0.35} ax={650} ay={780} bx={1140} by={840} color="#d6fbff" />
      <Label at={T.lee} x={170} y={560}>
        TEXTO
      </Label>
      <Label at={T.escribe} x={910} y={560}>
        TEXTO
      </Label>
      {locked > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540 1000) scale(${locked})`} style={{ filter: `drop-shadow(0 0 16px ${K.amber})` }}>
            <path d="M-30 -10 L-30 -40 Q-30 -70 0 -70 Q30 -70 30 -40 L30 -10" stroke="#c9d3f5" strokeWidth={12} fill="none" />
            <rect x={-48} y={-14} width={96} height={80} rx={14} fill={K.amber} stroke="#18222F" strokeWidth={5} />
            <circle cy={22} r={10} fill="#18222F" />
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 3. Necesita algo de fuera: escribe una notita (con Madrid de fondo)
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const note = sp(T.notita - 0.15, 170, 13);
  return (
    <AbsoluteFill>
      <Photo at={T.madrid - 0.1} src={ref("madrid.jpg")} x={600} y={1010} w={620} h={330} rot={4} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(0.62) translate(-300px, -80px)`, transformOrigin: "540px 760px", opacity: 0.95 }}>
        <GlassBox x={540} y={760} w={440} h={420} t={t} />
      </div>
      <Label at={T.fuera} x={760} y={480} color={K.amber}>
        ¿AFUERA?
      </Label>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${(1 - note) * 300}px, ${(1 - note) * -200}px) scale(${0.5 + 0.5 * note})`, transformOrigin: "640px 700px", opacity: clamp01(note * 2) }}>
        <Note x={640} y={690} t={t} t0={T.buscar - 0.1} s={0.95} />
      </div>
    </AbsoluteFill>
  );
};

// 4. El truco: la nota rebota en internet y la recoge la app que rodea al modelo
const S4: React.FC = () => {
  const { t } = useT();
  const fly = clamp01((t - T.nota) / 0.8);
  const bounce = ease(t, T.sale + 0.1, 0.4);
  const app = ease(t, T.aplicacion - 0.1, 0.5);
  const wrap = ease(t, T.alrededor - 0.1, 0.5);
  const noteX = 540 + fly * 300 - bounce * 300;
  const noteY = 760 - fly * 200 + bounce * 120;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 860 - 110, top: 450, width: 220, height: 220, borderRadius: "50%", overflow: "hidden", opacity: 0.9 * (1 - wrap * 0.7), boxShadow: `0 0 60px ${K.teal}66` }}>
        <Img src={ref("tierra.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {bounce > 0 && wrap < 1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - wrap }}>
          <g transform="translate(860 560)">
            <circle r={120} fill="none" stroke={K.red} strokeWidth={12} />
            <path d="M-84 84 L84 -84" stroke={K.red} strokeWidth={12} />
          </g>
        </svg>
      ) : null}
      <AppFrame x={540} y={800} w={760 * (1 - 0.05 * (1 - wrap))} h={600} p={wrap}>
        <Gear x={620} y={170} r={60} t={t} />
      </AppFrame>
      <div style={{ position: "absolute", inset: 0, transform: `scale(0.62)`, transformOrigin: "540px 860px" }}>
        <GlassBox x={540} y={860} w={440} h={420} t={t} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${noteX - 540}px, ${noteY - 760}px) scale(0.42) rotate(${fly * 20 - bounce * 30}deg)`, transformOrigin: "540px 760px", opacity: t < T.nota - 0.1 ? 0 : 1 }}>
        <Note x={540} y={760} t={99} t0={0} />
      </div>
      {app > 0 ? <Gear x={290} y={560} r={70 * app} t={t} spin={-1} /> : null}
      <Label at={T.aplicacion} x={290} y={680} dark>
        LA APP
      </Label>
      {t > T.sale ? <Burst at={T.sale + 0.1} x={860} y={560} color={K.red} r={180} /> : null}
    </AbsoluteFill>
  );
};

// 5. La app llama a un buscador, recoge resultados y se los pega al modelo como texto
const S5: React.FC = () => {
  const { t } = useT();
  const back = clamp01((t - T.pega + 0.2) / 1.2);
  return (
    <AbsoluteFill>
      <Gear x={150} y={1060} r={64} t={t} />
      <Photo at={T.buscador - 0.15} src={ref("google.png")} x={560} y={600} w={860} h={412} rot={-3} glow={`${K.blue}66`} />
      <Photo at={T.recoge - 0.1} src={ref("resultados.png")} x={600} y={880} w={800} h={338} rot={3} />
      {/* hojas de vuelta hacia el modelo */}
      <Sheet p={back} ax={700} ay={900} bx={180} by={1080} s={0.9} />
      <Sheet p={back - 0.2} ax={760} ay={860} bx={180} by={1080} s={0.9} />
      <Sheet p={back - 0.4} ax={640} ay={940} bx={180} by={1080} s={0.9} />
      <Label at={T.pega} x={820} y={1120} color={K.teal}>
        = TEXTO
      </Label>
    </AbsoluteFill>
  );
};

// 6. Te contesta como si lo hubiera buscado él
const S6: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Photo at={T.contesta - 0.5} src={ref("madrid.jpg")} x={540} y={760} w={940} h={500} rot={0} radius={40} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 30%, rgba(10,20,60,0.0) 50%)" }} />
      <Bubble at={T.contesta - 0.4} x={170} y={560} w={740} me>
        ¿Qué tiempo hará mañana en Madrid?
      </Bubble>
      <Bubble at={T.contesta + 0.1} x={120} y={800} w={700}>
        <span style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Sun size={70} t={t} />
          <span>
            Mañana, <b style={{ color: K.amber }}>soleado</b> y unos <b style={{ color: K.amber }}>20°</b>
          </span>
        </span>
      </Bubble>
      {t > A("buscado", 0, T.contesta + 1) ? <Sparks at={A("buscado", 0, T.contesta + 1)} x={480} y={880} color={K.amber} n={12} dist={260} /> : null}
    </AbsoluteFill>
  );
};

// 7. Todo funciona igual: correo, calendario, imagen → nota, app, texto
const S7: React.FC = () => {
  const { t } = useT();
  const loop = ease(t, T.siempre - 0.1, 0.5);
  const cards = 1 - loop;
  const node = (at: number) => ease(t, at - 0.1, 0.3);
  const R = 230;
  const rot = t * 50;
  const NODES = [
    { at: A("nota", 1, T.siempre + 0.4), label: "NOTA", c: "#ffe27a" },
    { at: A("app", 1, T.ejecuta - 0.3), label: "APP", c: K.amber },
    { at: T.vuelta - 0.3, label: "TEXTO", c: K.teal },
  ];
  return (
    <AbsoluteFill>
      {t < T.correo ? (
        <Abs style={{ inset: 0, opacity: 1 - ease(t, T.correo - 0.25, 0.2) }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {Array.from({ length: 3 }).map((_, i) => {
              const ph = ((t - T.loco) * 0.8 + i / 3) % 1;
              return <circle key={i} cx={540} cy={760} r={60 + 360 * ph} fill="none" stroke={K.teal} strokeWidth={6} opacity={(1 - ph) * ease(t, T.loco, 0.3)} />;
            })}
          </svg>
          <Gear x={540} y={760} r={110 * ease(t, T.loco - 0.1, 0.4)} t={t} />
          <Label at={A("igual", 0, T.loco + 0.8)} x={540} y={960} dark>
            TODO IGUAL
          </Label>
        </Abs>
      ) : null}
      {T.loco < t ? <Sparks at={T.loco} x={540} y={760} color={K.amber} n={12} dist={320} /> : null}
      <Abs style={{ inset: 0, opacity: cards, transform: `scale(${1 - 0.2 * loop})`, transformOrigin: "540px 760px" }}>
        <Photo at={T.correo - 0.1} src={ref("gmail.png")} x={250} y={620} w={300} h={240} rot={-8} fit="contain" />
        <Photo at={T.calendario - 0.1} src={ref("calendar.png")} x={720} y={640} w={520} h={300} rot={6} fit="cover" />
        <Photo at={T.imagen - 0.1} src={ref("dalle.jpg")} x={480} y={930} w={360} h={360} rot={-3} />
      </Abs>
      {loop > 0 ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", opacity: loop }}>
            <circle cx={540} cy={790} r={R} fill="none" stroke="rgba(180,240,255,0.35)" strokeWidth={8} strokeDasharray="30 22" strokeDashoffset={-t * 80} />
            {[0, 120, 240].map((a) => (
              <g key={a} transform={`translate(540 790) rotate(${a + rot}) translate(${R} 0) rotate(90)`}>
                <path d="M-16 -12 L16 0 L-16 12 Z" fill={K.tealSoft} />
              </g>
            ))}
          </svg>
          {NODES.map((n, i) => {
            const a = (-90 + i * 120) * (Math.PI / 180);
            const p = node(n.at);
            return (
              <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * R - 95, top: 790 + Math.sin(a) * R - 50, width: 190, height: 100, borderRadius: 50, background: n.c, color: "#18222F", fontFamily: SANS, fontWeight: 900, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: `0 0 40px ${n.c}88`, border: "5px solid #18222F" }}>
                {n.label}
              </div>
            );
          })}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 8. Se llama "llamada a herramientas": la base de todos los agentes
const S8: React.FC = () => {
  const { t } = useT();
  const many = clamp01((t - T.agentes + 0.2) / 0.8);
  return (
    <AbsoluteFill>
      <Photo at={T.eso - 0.2} src={staticFile("refs/inversa/servidores.jpg")} x={540} y={780} w={960} h={620} radius={40} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(10,20,60,0.25), rgba(10,20,60,0.75) 70%)" }} />
      <Pop at={T.herramientas - 0.3} style={{ left: 540, top: 600, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, color: CREAM, letterSpacing: 2, textShadow: `0 0 40px ${K.teal}, 0 8px 0 #18222F`, whiteSpace: "nowrap" }}>TOOL CALLING</div>
      </Pop>
      <Pop at={T.herramientas + 0.2} style={{ left: 540 - 70, top: 760 }}>
        <div style={{ width: 140, height: 140, borderRadius: 36, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${K.teal}88` }}>
          <Img src={ref("mcp.png")} style={{ width: 100, height: 100 }} />
        </div>
      </Pop>
      {many > 0
        ? Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + t * 0.4;
            const p = clamp01(many * 1.6 - i * 0.08);
            return (
              <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * 340 - 34, top: 830 + Math.sin(a) * 200 - 34, transform: `scale(${p})` }}>
                <Gear x={34} y={34} r={28} t={t + i} color={i % 2 ? K.teal : K.amber} spin={i % 2 ? 1 : -1} />
              </div>
            );
          })
        : null}
      <Label at={T.agentes} x={540} y={1110} dark>
        AGENTES DE IA
      </Label>
    </AbsoluteFill>
  );
};

// 9. Ahora ya sabes qué pasa cuando pone "Buscando…"
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.ahora - 0.2, 150, 15);
  const peek = ease(t, T.sabias - 0.2, 0.4);
  const dots = Math.floor(t * 3) % 4;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 140, top: 470, width: 800, height: 600, borderRadius: 50, background: "rgba(16,20,46,0.9)", border: `4px solid ${K.teal}55`, boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `translateY(${(1 - p) * 400}px)`, opacity: clamp01(p * 2), padding: 40, boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, background: CREAM, color: "#0b1033", borderRadius: "30px 30px 8px 30px", padding: "18px 28px" }}>¿Tiempo mañana en Madrid?</div>
        </div>
        <div style={{ marginTop: 50, display: "flex", alignItems: "center", gap: 18 }}>
          <svg width={60} height={60} viewBox="0 0 60 60" style={{ transform: `rotate(${t * 200}deg)` }}>
            <circle cx={30} cy={30} r={22} stroke={K.teal} strokeWidth={7} fill="none" strokeDasharray="90 60" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: CREAM, opacity: 0.55 + 0.45 * Math.abs(Math.sin(t * 3)) }}>
            Buscando{".".repeat(dots)}
          </div>
        </div>
        {/* detrás del "Buscando…": la nota */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 290, height: 280, opacity: peek, transform: `translateY(${(1 - peek) * 60}px)` }}>
          <div style={{ position: "absolute", inset: 0, transform: "scale(0.62)", transformOrigin: "400px 140px" }}>
            <Note x={400} y={140} t={99} t0={0} rot={3} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 10. Mándaselo + sígueme: perfil del canal con la mascota de avatar
const S10: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.mandaselo - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.modelo - 0.25 },
  { C: S3, from: T.fuera - 0.6 },
  { C: S4, from: T.truco - 0.3 },
  { C: S5, from: T.app - 0.25 },
  { C: S6, from: A("modelo", 3, T.contesta - 0.9) - 0.25 },
  { C: S7, from: T.loco - 0.4 },
  { C: S8, from: T.eso - 0.25 },
  { C: S9, from: T.ahora - 0.25 },
  { C: S10, from: T.mandaselo - 0.25 },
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

export const BuscaReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#0a1a3a" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(5,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(160,220,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/busca.wav")} />}
    </AbsoluteFill>
  );
};
