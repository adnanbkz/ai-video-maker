// Vídeo: "Google ha creado una IA tan buena… que le ha costado 500.000 millones" (2026-11-02).
// Noticia: el 29-oct-2026 Alphabet tuvo su peor día en bolsa (≈-13 %, >500.000 M$) y un directivo culpó en parte a la
// menor monetización del Modo IA. Formato "presentador abajo": mascota explicando abajo, 1–3 palabras arriba,
// ilustración grande en el centro, con imágenes reales (Googleplex, logos de Google y Gemini en SVG, centro de datos).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../google.timing.json";
import envJson from "../google.env.json";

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
const RED = "#FF4D5E";
const GREEN = "#3DDC84";
const GOLD = "#F4C04E";
const GBLUE = "#4285F4";
const INK = "#18122F";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/google/${f}`);

// ---------- momentos clave (anclados a la voz) ----------
const T = {
  ia: A("ia"),
  mejor: A("mejor"),
  costado: A("costado"),
  quinientos: A("quinientos|500"),
  veintinueve: A("veintinueve|29"),
  solo: A("solo"),
  peor: A("peor"),
  bolsa: A("bolsa"),
  historia: A("historia"),
  como: A("como|cómo"),
  creador: A("creador"),
  logico: A("logico|lógico"),
  vende: A("vende"),
  pero: A("pero"),
  ingreso: A("ingreso|ingresó"),
  ciento: A("ciento|127"),
  meses: A("meses"),
  raro: A("raro"),
  confeso: A("confeso|confesó"),
  directivo: A("directivo"),
  inversores: A("inversores"),
  culpa: A("culpa"),
  modo: A("modo"),
  vale: A("vale"),
  malo: A("malo"),
  piensa: A("piensa"),
  escribias: A("escribias|escribías"),
  enlaces: A("enlaces"),
  anuncios: A("anuncios"),
  ahora: A("ahora"),
  respuesta: A("respuesta"),
  clic: A("clic"),
  clic2: A("clic", 1),
  cobra: A("cobra"),
  cada: A("cada"),
  menos: A("menos"),
  encima: A("encima"),
  doscientos: A("doscientos|200"),
  compitiendo: A("compitiendo"),
  mismo: A("mismo"),
  tu: A("vosotros"),
  lees: A("lees"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  // la caída en bolsa tiñe el fondo de rojo un momento
  const alarm = clamp01((t - T.peor + 0.2) / 0.5) * (1 - clamp01((t - T.como + 0.3) / 0.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160b33 0%, #2a1458 30%, #4a1f6e 56%, #8a3a6e 80%, #e0864c 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.4) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      <div style={{ position: "absolute", left: 540 - 800, top: 700 - 800, width: 1600, height: 1600, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,40,70,0.45) 0%, transparent 60%)", opacity: alarm }} />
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
  { at: T.costado, g: "shrug" },
  { at: T.veintinueve, g: "explain" },
  { at: T.peor, g: "point" },
  { at: T.como, g: "shrug" },
  { at: T.pero, g: "point" },
  { at: T.ciento, g: "cheer" },
  { at: T.raro, g: "point" },
  { at: T.directivo, g: "explain" },
  { at: T.vale, g: "shrug" },
  { at: T.piensa, g: "explain" },
  { at: T.anuncios, g: "point" },
  { at: T.ahora, g: "explain" },
  { at: T.cobra, g: "shrug" },
  { at: T.encima, g: "point" },
  { at: T.compitiendo, g: "explain" },
  { at: T.tu, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.46;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const jump = Math.max(0, Math.sin(clamp01((t - T.raro + 0.05) / 0.45) * Math.PI)) * 60;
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
  ["google", "ia", "500.000", "quinientos", "bolsa", "historia", "nunca", "127.000", "raro", "confeso", "culpa", "modo", "enlaces", "anuncios", "respuesta", "clic", "cobra", "menos", "200.000", "doscientos", "mismo", "noticiasde.ia"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Google|Modo)/.test(w.w);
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
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -2, textShadow: `0 0 40px ${color}99, 0 8px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>
  </Pop>
);

// Foto real en tarjeta blanca inclinada que flota
const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; glow?: string; tint?: number }> = ({ at, src, x, y, w, h, rot = 0, glow, tint = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 150, 14);
  if (t < at - 0.05) return null;
  const drift = 1 + 0.04 * clamp01((t - at) / 4);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + Math.sin(t * 1.4) * 6, width: w, height: h, borderRadius: 26, overflow: "hidden", background: "#fff", border: "8px solid #fff", boxShadow: `0 40px 80px rgba(0,0,0,0.55)${glow ? `, 0 0 70px ${glow}` : ""}`, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 160}px) rotate(${rot * p}deg) scale(${0.7 + 0.3 * p})` }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${drift})` }} />
      {tint > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,40,70,${tint * 0.35})`, mixBlendMode: "multiply" }} /> : null}
    </div>
  );
};

// Logo flotando con brillo (SVG transparente)
const Logo: React.FC<{ at: number; src: string; x: number; y: number; w: number; glow?: string; spin?: number; children?: React.ReactNode }> = ({ at, src, x, y, w, glow = "rgba(255,255,255,0.6)", spin = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 190, 12);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w / 2 + Math.sin(t * 2 + x) * 8, width: w, height: w, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01(p * 2), transform: `scale(${p}) rotate(${(1 - p) * -40 + spin * Math.sin(t * 1.5) * 6}deg)`, filter: `drop-shadow(0 0 30px ${glow}) drop-shadow(0 14px 20px rgba(0,0,0,0.45))` }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  );
};

// Chapa redonda blanca con logo dentro (para la "G" y la estrella de Gemini)
const Badge: React.FC<{ src: string; size: number; ring?: string; style?: React.CSSProperties; pad?: number }> = ({ src, size, ring = "#fff", style, pad = 0.2 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "#fff", border: `${Math.round(size * 0.04)}px solid ${ring}`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 40px ${ring}88`, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={src} style={{ width: size * (1 - pad * 2), height: size * (1 - pad * 2), objectFit: "contain" }} />
  </div>
);

// Estrella de Gemini dibujada (la de 4 puntas, con degradado azul-violeta)
const Spark: React.FC<{ size: number; t?: number }> = ({ size, t = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", transform: `rotate(${Math.sin(t * 1.5) * 8}deg)` }}>
    <defs>
      <linearGradient id="gsp" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#1C7DFF" />
        <stop offset="55%" stopColor="#7C6BFF" />
        <stop offset="100%" stopColor="#F05AB4" />
      </linearGradient>
    </defs>
    <path d="M50 0 C53 30 70 47 100 50 C70 53 53 70 50 100 C47 70 30 53 0 50 C30 47 47 30 50 0 Z" fill="url(#gsp)" style={{ filter: "drop-shadow(0 0 14px rgba(124,107,255,0.9))" }} />
  </svg>
);

// Billete de dólar dibujado
const Bill: React.FC<{ w: number; burn?: number }> = ({ w, burn = 0 }) => (
  <svg width={w} height={w * 0.46} viewBox="0 0 200 92" style={{ overflow: "visible" }}>
    <rect x="3" y="3" width="194" height="86" rx="8" fill={burn > 0.5 ? "#6a5a3a" : "#7DD69B"} stroke={INK} strokeWidth={5} />
    <rect x="14" y="14" width="172" height="64" rx="5" fill="none" stroke="#2f8a52" strokeWidth={3} />
    <circle cx="100" cy="46" r="22" fill="#B9F0C9" stroke="#2f8a52" strokeWidth={3} />
    <text x="100" y="56" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#1d6b3c">$</text>
  </svg>
);

// Moneda dorada
const Coin: React.FC<{ size: number; grey?: boolean }> = ({ size, grey }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="45" fill={grey ? "#8d8aa0" : GOLD} stroke={INK} strokeWidth={6} />
    <circle cx="50" cy="50" r="32" fill="none" stroke={grey ? "#6d6a80" : "#c9922a"} strokeWidth={4} />
    <text x="50" y="64" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={42} fill={grey ? "#5d5a70" : "#a8741a"}>$</text>
  </svg>
);

// Puntero de ratón
const Pointer: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ overflow: "visible", filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}>
    <path d="M6 3 L6 32 L13 25 L18 37 L23 35 L18 23 L28 23 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

// Ventana de buscador (tarjeta blanca tipo navegador)
const Browser: React.FC<{ w: number; h: number; children: React.ReactNode; query: string }> = ({ w, h, children, query }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", overflow: "hidden", border: `6px solid ${CREAM}` }}>
    <div style={{ height: 70, background: "#eef0f5", display: "flex", alignItems: "center", gap: 12, padding: "0 24px" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
      ))}
    </div>
    <div style={{ padding: "26px 34px 0", display: "flex", alignItems: "center", gap: 20 }}>
      <Img src={ref("g.svg")} style={{ width: 56, height: 56 }} />
      <div style={{ flex: 1, height: 64, borderRadius: 32, border: "3px solid #dfe1e5", display: "flex", alignItems: "center", padding: "0 26px", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "#202124" }}>{query}</div>
    </div>
    <div style={{ position: "relative", padding: "20px 34px" }}>{children}</div>
  </div>
);

// ---------- escenas ----------
// 1. Gancho: la sede de Google, su IA brilla… y el dinero sale volando
const S1: React.FC = () => {
  const { t } = useT();
  const fly = ease(t, T.costado - 0.1, 1.6, Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <Photo at={0.05} src={ref("googleplex.jpg")} x={540} y={700} w={700} h={512} rot={-4} />
      <Abs style={{ left: 760, top: 520 }}>
        <Pop at={T.ia - 0.05}>
          <div style={{ transform: `scale(${1 + 0.06 * Math.sin(t * 5)})` }}>
            <Spark size={220} t={t} />
          </div>
        </Pop>
      </Abs>
      <Sparks at={T.mejor} x={870} y={630} color={CREAM} n={14} />
      {/* billetes que se escapan */}
      {Array.from({ length: 10 }).map((_, i) => {
        const q = clamp01(fly * 1.3 - rnd(i) * 0.3);
        if (q <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 300 + rnd(i + 2) * 480 + (rnd(i + 5) - 0.5) * 700 * q, top: 820 - 900 * q * (0.6 + rnd(i + 9)), transform: `rotate(${(rnd(i + 4) - 0.5) * 720 * q}deg)`, opacity: 1 - clamp01(q * 1.2 - 0.4) }}>
            <Bill w={170} />
          </div>
        );
      })}
      <BigNum at={T.quinientos} x={540} y={1050} color={RED} size={128}>
        -500.000 M$
      </BigNum>
      <Burst at={T.quinientos} x={540} y={1050} color={RED} r={420} />
    </AbsoluteFill>
  );
};

// 2. 29 de octubre: calendario + gráfico que se desploma
const PTS = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const x = i * 20;
    const y = 300 - i * 4.2 - Math.sin(i * 1.3) * 18 - rnd(i) * 22;
    pts.push([x, y]);
  }
  pts.push([820, 330], [840, 400], [860, 380], [880, 470]);
  return pts;
})();
const PATH = PTS.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cal = sp(T.veintinueve - 0.1, 170, 13);
  const toChart = ease(t, T.peor - 0.25, 0.4);
  const draw = ease(t, T.peor - 0.1, 1.6, Easing.inOut(Easing.cubic));
  const shake = t > T.bolsa && t < T.bolsa + 0.45 ? Math.sin(t * 90) * 14 * (1 - (t - T.bolsa) / 0.45) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      {/* hoja de calendario */}
      <div style={{ position: "absolute", left: 540 - 220, top: 560, width: 440, opacity: 1 - toChart, transform: `scale(${(0.6 + 0.4 * cal) * (1 - 0.3 * toChart)}) rotate(${(1 - cal) * -12}deg)` }}>
        <div style={{ borderRadius: 34, overflow: "hidden", background: CREAM, boxShadow: "0 40px 80px rgba(0,0,0,0.5)", border: `6px solid ${INK}` }}>
          <div style={{ background: RED, padding: "18px 0", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff", letterSpacing: 4 }}>OCT</div>
          <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 240, color: INK, lineHeight: 1.1 }}>29</div>
        </div>
      </div>
      <Label at={T.solo - 0.1} x={540} y={1060} color={GOLD}>
        1 día
      </Label>
      {/* gráfico de bolsa */}
      <div style={{ position: "absolute", left: 90, top: 520, width: 900, height: 620, opacity: toChart, transform: `scale(${0.85 + 0.15 * toChart})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "rgba(14,8,34,0.82)", border: `3px solid rgba(255,255,255,0.12)`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)" }} />
        <div style={{ position: "absolute", left: 34, top: 28, display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={ref("g.svg")} style={{ width: 54, height: 54 }} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: CREAM }}>GOOGL</div>
        </div>
        <svg width={900} height={620} viewBox="-20 0 920 560" style={{ position: "absolute", inset: 0 }}>
          {[150, 250, 350, 450].map((y) => (
            <line key={y} x1={0} x2={880} y1={y} y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth={2} />
          ))}
          <path d={PATH} stroke={draw > 0.9 ? RED : GREEN} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - draw)} style={{ filter: `drop-shadow(0 0 12px ${draw > 0.9 ? RED : GREEN})` }} />
        </svg>
      </div>
      <BigNum at={T.bolsa} x={760} y={1020} color={RED} size={150}>
        -13 %
      </BigNum>
      <Pop at={T.historia - 0.05} style={{ left: 300, top: 1040, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", background: RED, borderRadius: 14, padding: "10px 26px", transform: "rotate(-4deg)", boxShadow: "0 12px 30px rgba(0,0,0,0.4)", letterSpacing: 2 }}>RÉCORD</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 3. ¿Cómo puede una IA buena hacerle perder dinero? → pero ingresó más que nunca
const BARS = [0.42, 0.5, 0.58, 0.66, 0.78, 1];
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.como - 0.1, 160, 12);
  const toBars = ease(t, T.logico - 0.2, 0.4);
  const crossed = ease(t, T.pero - 0.05, 0.25);
  return (
    <AbsoluteFill>
      {/* G + IA → ? */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toBars }}>
        <Abs style={{ left: 170, top: 640, transform: `scale(${q})` }}>
          <Badge src={ref("g.svg")} size={240} ring={GBLUE} />
        </Abs>
        <Abs style={{ left: 680, top: 650, transform: `scale(${q})` }}>
          <Spark size={230} t={t} />
        </Abs>
        <div style={{ position: "absolute", left: 540 - 60, top: 640, fontFamily: SANS, fontWeight: 900, fontSize: 220, color: GOLD, textShadow: `0 0 40px ${GOLD}aa, 0 10px 0 ${INK}`, transform: `rotate(${Math.sin(t * 3) * 8}deg) scale(${q})` }}>?</div>
        <Abs style={{ left: 450, top: 950 + Math.sin(t * 3) * 10, opacity: ease(t, T.creador - 0.2, 0.3) }}>
          <Bill w={180} burn={1} />
        </Abs>
      </div>
      {/* ¿vende poco? No: barras de ingresos que suben */}
      <div style={{ position: "absolute", left: 160, top: 560, width: 760, height: 520, opacity: toBars }}>
        {BARS.map((b, i) => {
          const g = sp(T.pero + 0.1 + i * 0.12, 150, 14);
          const hgt = 460 * b * (t > T.pero ? 0.35 + 0.65 * g : 0.35);
          return <div key={i} style={{ position: "absolute", left: i * 128, bottom: 0, width: 96, height: hgt, borderRadius: "14px 14px 0 0", background: i === BARS.length - 1 ? `linear-gradient(180deg, #7dffb2, ${GREEN})` : `linear-gradient(180deg, ${GREEN}cc, ${GREEN}66)`, border: `4px solid ${INK}`, boxShadow: i === BARS.length - 1 ? `0 0 40px ${GREEN}` : "none" }} />;
        })}
        <div style={{ position: "absolute", left: -20, right: -20, bottom: -6, height: 8, borderRadius: 4, background: CREAM }} />
        
      </div>
      <Pop at={T.vende - 0.05} style={{ left: 540, top: 480, transform: "translate(-50%,-50%)", opacity: 1 - ease(t, T.ingreso - 0.1, 0.3) }}>
        <div style={{ position: "relative", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: RED, background: "rgba(20,10,46,0.85)", border: `2px solid ${RED}88`, borderRadius: 40, padding: "8px 26px", whiteSpace: "nowrap" }}>
          ¿vende poco?
          <div style={{ position: "absolute", left: 10, right: 10, top: "50%", height: 8, borderRadius: 4, background: RED, transform: `scaleX(${crossed})`, transformOrigin: "left" }} />
        </div>
      </Pop>
      <BigNum at={T.ciento} x={540} y={470} color={GREEN} size={118}>
        127.000 M$
      </BigNum>
      <Label at={T.meses - 0.1} x={540} y={1135} dark>
        en 3 meses
      </Label>
    </AbsoluteFill>
  );
};

// 4. Re-gancho: lo confesó el propio Google en la llamada con inversores
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.raro + 0.25, 150, 13);
  const shake = t > T.raro && t < T.raro + 0.5 ? Math.sin(t * 80) * 16 * (1 - (t - T.raro) / 0.5) : 0;
  const talk = t > T.directivo ? Math.abs(Math.sin(t * 14)) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Burst at={T.raro} x={540} y={800} color={GOLD} r={460} />
      {/* tarjeta de videollamada */}
      <div style={{ position: "absolute", left: 540 - 380, top: 520, width: 760, height: 560, borderRadius: 34, overflow: "hidden", background: "linear-gradient(180deg, #23294a, #121530)", border: `6px solid ${CREAM}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)", opacity: clamp01(p * 2), transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - p) * 6}deg)` }}>
        <div style={{ position: "absolute", left: 24, top: 22, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.12)", borderRadius: 24, padding: "8px 18px" }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: RED, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: CREAM, letterSpacing: 2 }}>EN DIRECTO</div>
        </div>
        <Img src={ref("alphabet.svg")} style={{ position: "absolute", right: 26, top: 26, width: 190, filter: "brightness(0) invert(1)", opacity: 0.85 }} />
        {/* silueta del directivo */}
        <svg width={760} height={560} viewBox="0 0 760 560" style={{ position: "absolute", inset: 0 }}>
          <circle cx="380" cy="230" r="86" fill="#3b4270" />
          <path d="M210 560 C210 400 280 340 380 340 C480 340 550 400 550 560 Z" fill="#3b4270" />
          <path d="M350 350 L380 420 L410 350 Z" fill={CREAM} opacity={0.6} />
        </svg>
        {/* ondas de voz */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", gap: 10 }}>
          {Array.from({ length: 13 }).map((_, i) => (
            <div key={i} style={{ width: 12, height: 12 + 60 * talk * Math.abs(Math.sin(i * 1.7 + t * 10)), borderRadius: 6, background: K.teal }} />
          ))}
        </div>
      </div>
      <Label at={T.inversores - 0.1} x={540} y={470} color={GOLD}>
        inversores
      </Label>
      {/* "Modo IA" señalado como culpable */}
      <Pop at={T.modo - 0.1} style={{ left: 540, top: 1120, transform: "translate(-50%,-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: CREAM, borderRadius: 50, padding: "14px 34px 14px 20px", border: `5px solid ${RED}`, boxShadow: `0 0 50px ${RED}aa, 0 14px 30px rgba(0,0,0,0.4)`, transform: `rotate(-3deg)` }}>
          <Spark size={64} t={t} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK }}>Modo IA</div>
        </div>
      </Pop>
      <Pop at={T.culpa - 0.05} style={{ left: 860, top: 1050, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff", background: RED, borderRadius: 10, padding: "6px 16px", transform: "rotate(10deg)", letterSpacing: 2 }}>CULPABLE</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 5. Antes: buscabas, salían enlaces… y arriba, anuncios (que cobra por clic)
const ROW: React.FC<{ ad?: boolean; w?: number; hl?: number }> = ({ ad, w = 1, hl = 0 }) => (
  <div style={{ padding: "14px 18px", marginBottom: 12, borderRadius: 16, background: ad ? `rgba(244,192,78,${0.12 + 0.3 * hl})` : "transparent", border: ad ? `3px solid rgba(244,192,78,${0.3 + 0.7 * hl})` : "3px solid transparent" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
      {ad ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, color: "#202124", background: GOLD, borderRadius: 8, padding: "2px 10px" }}>Patrocinado</div> : null}
      <div style={{ height: 14, width: 180, borderRadius: 7, background: "#c7cad1" }} />
    </div>
    <div style={{ height: 22, width: `${70 * w}%`, borderRadius: 11, background: "#1a0dab", opacity: 0.8, marginBottom: 8 }} />
    <div style={{ height: 14, width: `${90 * w}%`, borderRadius: 7, background: "#dadce0" }} />
  </div>
);
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.vale + 0.35, 150, 14);
  const ads = ease(t, T.anuncios - 0.1, 0.3);
  const cur = ease(t, T.anuncios + 0.2, 0.6, Easing.inOut(Easing.cubic));
  const click = t > T.anuncios + 0.85;
  const coin = ease(t, T.anuncios + 0.9, 0.7, Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <Pop at={T.vale - 0.05} style={{ left: 540, top: 470, transform: "translate(-50%,-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: CREAM, background: "rgba(20,10,46,0.8)", borderRadius: 40, padding: "10px 26px", border: `2px solid ${K.teal}88` }}>
          <Spark size={40} t={t} /> ¿qué tiene de malo?
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 540 - 400, top: 540, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 200}px) rotate(${(1 - p) * -5}deg)` }}>
        <Browser w={800} h={620} query={typed("zapatillas running", t, T.escribias, 18)}>
          {t > T.escribias + 0.4 ? (
            <>
              <div style={{ opacity: ads }}>
                <ROW ad hl={click ? 1 : ads * 0.4} />
              </div>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ opacity: ease(t, T.enlaces - 0.1 + i * 0.12, 0.25) }}>
                  <ROW w={0.9 - i * 0.12} />
                </div>
              ))}
            </>
          ) : null}
        </Browser>
      </div>
      {/* clic en el anuncio → moneda para Google */}
      <Abs style={{ left: 820 - 320 * cur, top: 1100 - 250 * cur, opacity: ease(t, T.anuncios + 0.1, 0.2), transform: `scale(${click && t < T.anuncios + 1.05 ? 0.85 : 1})` }}>
        <Pointer size={90} />
      </Abs>
      {click ? (
        <Abs style={{ left: 480 + 300 * coin, top: 820 - 300 * Math.sin(coin * Math.PI) + 250 * coin, opacity: 1 - clamp01((coin - 0.9) * 10) }}>
          <Coin size={90} />
        </Abs>
      ) : null}
      <Abs style={{ left: 760, top: 1130, opacity: ease(t, T.anuncios + 0.6, 0.3) }}>
        <Badge src={ref("g.svg")} size={150} ring={GOLD} style={{ transform: `scale(${1 + 0.15 * Math.max(0, Math.sin(clamp01((coin - 0.85) * 4) * Math.PI))})` }} />
      </Abs>
    </AbsoluteFill>
  );
};

// 6. Ahora: el Modo IA te responde, no haces clic, Google no cobra; cada búsqueda deja menos
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.ahora - 0.15, 150, 14);
  const ans = clamp01((t - T.respuesta + 0.1) / 1.2);
  const noClick = ease(t, T.clic - 0.1, 0.3);
  const toMeter = ease(t, T.cada - 0.25, 0.4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toMeter, transform: `scale(${1 - 0.2 * toMeter})` }}>
        <div style={{ position: "absolute", left: 540 - 400, top: 520, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 200}px)` }}>
          <Browser w={800} h={620} query="zapatillas running">
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <Spark size={48} t={t} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#5b4bdb" }}>Modo IA</div>
            </div>
            {[0.95, 0.88, 0.92, 0.7, 0.85, 0.5].map((w, i) => (
              <div key={i} style={{ height: 22, width: `${w * 100 * clamp01(ans * 6 - i)}%`, borderRadius: 11, background: "linear-gradient(90deg, #8ab4ff, #c6a8ff)", marginBottom: 16 }} />
            ))}
          </Browser>
        </div>
        {/* sin clic */}
        <Abs style={{ left: 700, top: 950, opacity: noClick }}>
          <Pointer size={110} />
          <svg width={170} height={170} viewBox="0 0 170 170" style={{ position: "absolute", left: -40, top: -40 }}>
            <circle cx="85" cy="85" r="72" fill="none" stroke={RED} strokeWidth={14} />
            <path d="M35 35 L135 135" stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </svg>
        </Abs>
        {/* moneda que se apaga */}
        <Abs style={{ left: 200, top: 960, opacity: ease(t, T.cobra - 0.1, 0.3), transform: `translateY(${ease(t, T.cobra, 0.8, Easing.in(Easing.quad)) * 120}px) rotate(${ease(t, T.cobra, 0.8) * 40}deg)` }}>
          <Coin size={130} grey={t > T.cobra + 0.25} />
        </Abs>
      </div>
      {/* contador: cada búsqueda deja menos */}
      <div style={{ position: "absolute", left: 120, top: 560, width: 840, height: 600, opacity: toMeter }}>
        {[0, 1].map((row) => (
          <div key={row} style={{ position: "absolute", left: 0, top: row * 300, width: 840, height: 260, borderRadius: 30, background: "rgba(14,8,34,0.8)", border: `3px solid ${row ? "#9d8bff" : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", padding: "0 30px", gap: 22 }}>
            {row === 0 ? <Badge src={ref("g.svg")} size={130} ring={GBLUE} /> : <div style={{ width: 130, height: 130, display: "flex", alignItems: "center", justifyContent: "center" }}><Spark size={120} t={t} /></div>}
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              {Array.from({ length: row ? 2 : 6 }).map((_, i) => {
                const g = sp(T.cada + 0.1 + i * 0.08 + row * 0.5, 200, 13);
                return (
                  <div key={i} style={{ transform: `scale(${g})` }}>
                    <Coin size={row ? 74 : 96} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <Label at={T.menos - 0.05} x={780} y={1010} color={RED} size={44}>
        menos $
      </Label>
    </AbsoluteFill>
  );
};

// 7. Y encima gasta ~200.000 M$ en IA (centros de datos)
const S7: React.FC = () => {
  const { t } = useT();
  const fly = (t - T.encima) * 0.9;
  return (
    <AbsoluteFill>
      <Photo at={T.encima - 0.1} src={ref("datacenter.jpg")} x={540} y={720} w={760} h={506} rot={3} glow={`${K.teal}55`} />
      {/* billetes entrando en el centro de datos */}
      {Array.from({ length: 8 }).map((_, i) => {
        const q = (fly + rnd(i) ) % 1;
        if (t < T.encima + 0.3) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 100 + rnd(i + 3) * 200 + q * 400, top: 1250 - q * 500, transform: `rotate(${q * 300}deg) scale(${1 - q * 0.6})`, opacity: Math.sin(q * Math.PI) }}>
            <Bill w={140} />
          </div>
        );
      })}
      <BigNum at={T.doscientos} x={540} y={1060} color={GOLD} size={120}>
        200.000 M$
      </BigNum>
      <Label at={T.doscientos + 0.6} x={540} y={425} color={K.teal}>
        en IA, este año
      </Label>
    </AbsoluteFill>
  );
};

// 8. Google compitiendo contra sí mismo: la G contra la estrella de su propia IA
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.compitiendo - 0.15, 170, 12);
  const pull = Math.sin(t * 4) * 30;
  return (
    <AbsoluteFill>
      <svg width={1080} height={300} viewBox="0 0 1080 300" style={{ position: "absolute", left: 0, top: 650, opacity: clamp01(p * 2) }}>
        <path d={`M260 150 Q540 ${190 + pull * 0.5} 820 150`} stroke="#c99a5a" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d={`M260 150 Q540 ${190 + pull * 0.5} 820 150`} stroke="#8a6232" strokeWidth={16} fill="none" strokeDasharray="10 18" />
      </svg>
      <Abs style={{ left: 120 + pull - (1 - p) * 400, top: 650, transform: `rotate(${-8 + pull * 0.2}deg)` }}>
        <Badge src={ref("g.svg")} size={280} ring={GBLUE} />
      </Abs>
      <Abs style={{ left: 690 + pull + (1 - p) * 400, top: 660, transform: `rotate(${8 + pull * 0.2}deg)` }}>
        <div style={{ width: 280, height: 280, borderRadius: "50%", background: "#fff", border: "11px solid #9d8bff", boxShadow: "0 20px 50px rgba(0,0,0,0.5), 0 0 40px #9d8bff88", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spark size={190} t={t} />
        </div>
      </Abs>
      <Burst at={T.mismo - 0.1} x={540} y={800} color={GOLD} r={400} />
      <Sparks at={T.mismo - 0.1} x={540} y={800} color={CREAM} n={16} />
      <Label at={T.compitiendo} x={290} y={1030} color={GBLUE}>
        anuncios
      </Label>
      <Label at={T.compitiendo + 0.25} x={830} y={1030} color="#9d8bff">
        IA
      </Label>
    </AbsoluteFill>
  );
};

// 9. ¿Tú sigues haciendo clic o ya solo lees la IA? (encuesta para comentar)
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const a = sp(T.tu - 0.1, 170, 13);
  const b = sp(T.lees - 0.2, 170, 13);
  const vote = ease(t, T.lees + 0.3, 1.2);
  const Opt: React.FC<{ p: number; icon: React.ReactNode; label: string; pct: number; color: string }> = ({ p, icon, label, pct, color }) => (
    <div style={{ width: 820, height: 150, borderRadius: 30, background: "rgba(14,8,34,0.82)", border: `4px solid ${color}`, position: "relative", overflow: "hidden", transform: `scale(${p})`, opacity: clamp01(p * 2), marginBottom: 40, boxShadow: `0 0 40px ${color}55` }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct * vote}%`, background: `${color}44` }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26, padding: "0 34px" }}>
        {icon}
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: CREAM }}>{label}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Abs style={{ left: 130, top: 600 }}>
        <Opt p={a} label="clic en enlaces" pct={38} color={GBLUE} icon={<Pointer size={70} />} />
        <Opt p={b} label="solo la IA" pct={62} color="#9d8bff" icon={<Spark size={70} t={t} />} />
      </Abs>
      <Pop at={T.lees + 0.5} style={{ left: 540, top: 1040, transform: "translate(-50%,-50%)" }}>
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

// 10. Sígueme: perfil del canal con la mascota de avatar
const S10: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.62)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 0.75} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.veintinueve - 0.3 },
  { C: S3, from: T.como - 0.25 },
  { C: S4, from: T.raro - 0.35 },
  { C: S5, from: T.vale - 0.25 },
  { C: S6, from: T.ahora - 0.25 },
  { C: S7, from: T.encima - 0.3 },
  { C: S8, from: T.compitiendo - 0.35 },
  { C: S9, from: T.tu - 0.25 },
  { C: S10, from: T.sigueme - 0.25 },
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

export const GoogleReel: React.FC = () => {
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/google.wav")} />}
    </AbsoluteFill>
  );
};
