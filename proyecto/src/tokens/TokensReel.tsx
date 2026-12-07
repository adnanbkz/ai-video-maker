// Vídeo: "Tokenmaxxing: competir por gastar más IA" (2026-11-03). Recreación del reel DfQgvNcsScT.
// Formato "presentador abajo" (plantilla src/tonto/TontoReel.tsx). Voz ElevenLabs "Gabriel Blanco".
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../tokenmaxxing.timing.json";
import envJson from "../tokenmaxxing.env.json";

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
const INK = "#18222F";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/tokens/${f}`);

// ---------- momentos clave (anclados a la transcripción) ----------
const T = {
  quema: A("quema"),
  broma: A("broma"),
  se: A("se"),
  tokenmaxing: A("tokenmaxing|tokenmaxxing"),
  token: A("token"),
  trocito: A("trocito"),
  chatgpt: A("chatgpt"),
  gastas: A("gastas"),
  agente: A("agente"),
  lee: A("lee"),
  escribe: A("escribe"),
  prueba: A("prueba"),
  millones: A("millones"),
  pero: A("pero"),
  trabajo: A("trabajo"),
  ojo: A("ojo"),
  meta: A("meta"),
  ranking: A("ranking"),
  n85: A("85.000|85"),
  n60: A("60|sesenta"),
  mes: A("mes"),
  primeros: A("primeros"),
  leyendas: A("leyendas"),
  vale: A("vale"),
  imagina: A("imagina"),
  ana: A("ana"),
  bruno: A("bruno"),
  ana2: A("ana", 1),
  n50: A("50|cincuenta"),
  bruno2: A("bruno", 1),
  n5: A("5|cinco"),
  entregan: A("entregan"),
  mismo: A("mismo"),
  pues: A("pues"),
  gana: A("gana"),
  miden: A("miden"),
  usas: A("usas"),
  sacas: A("sacas"),
  es2: A("como"),
  cocinero: A("cocinero"),
  gas: A("gas"),
  fuegos: A("fuegos"),
  chef: A("chef"),
  por: A("por", -2),
  meta2: A("meta", 1),
  quito: A("quito|quitó"),
  ti: A("ti"),
  sigueme: A("sigueme|sígueme"),
  bucle0: A("lee") + 0.6,
};

// ---------- fondo: atardecer morado → ámbar, ciudad desenfocada, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const CITY = Array.from({ length: 16 }).map((_, i) => ({ x: i * 72 - 20 + rnd(i) * 20, w: 60 + rnd(i + 5) * 40, h: 160 + rnd(i + 9) * 300 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1a0f3d 0%, #2d1a63 30%, #5a2a78 55%, #a3486e 78%, #e48a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 200 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1450 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.42) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {/* ciudad desenfocada con ventanas cálidas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 740, filter: "blur(5px)", opacity: 0.55 }}>
        {CITY.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x, bottom: 0, width: b.w, height: b.h, background: "#2a1745" }}>
            {Array.from({ length: Math.floor(b.h / 40) }).map((_, j) => (
              <div key={j} style={{ position: "absolute", left: 10 + ((j * 17) % (b.w - 24)), top: 14 + j * 36, width: 10, height: 14, background: rnd(i * 30 + j) > 0.45 ? "#ffcf7a" : "transparent", opacity: 0.8 }} />
            ))}
          </div>
        ))}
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
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.se, g: "explain" },
  { at: T.agente, g: "point" },
  { at: T.pero, g: "shrug" },
  { at: T.meta, g: "point" },
  { at: T.ranking, g: "explain" },
  { at: T.leyendas, g: "cheer" },
  { at: T.vale, g: "shrug" },
  { at: T.imagina, g: "explain" },
  { at: T.mismo - 0.3, g: "shrug" },
  { at: T.gana, g: "cheer" },
  { at: T.miden, g: "explain" },
  { at: T.chef - 0.4, g: "shrug" },
  { at: T.meta2, g: "point" },
  { at: T.ti, g: "explain" },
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
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,8,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["tokens", "token", "tokenmaxing", "chatgpt", "millones", "trabajo", "meta", "ranking", "85.000", "billones", "leyendas", "ana", "bruno", "ia", "chef", "gas", "broma", "bucle", "noticiasde.ia"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !/^(ChatGPT|IA|Meta|Ana|Bruno|noticiasde)/.test(w.w);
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
              textShadow: said ? "0 0 30px rgba(255,180,220,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#1a0f3d" : color, background: dark ? CREAM : "rgba(26,12,50,0.8)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; rot?: number }> = ({ at, x, y, children, color = K.red, rot = -9 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 400, width: 800, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(20,5,30,0.6)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};
const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; fit?: "cover" | "contain"; bg?: string; radius?: number; glow?: string; pos?: string }> = ({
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
  pos = "center",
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
        transform: `translateY(${(1 - p) * 220}px) rotate(${rot * p + Math.sin(t * 1.2) * 0.6}deg) scale(${0.75 + 0.25 * p})`,
        opacity: clamp01(p * 2.2),
      }}
    >
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${drift})` }} />
    </div>
  );
};

// Logos reales
const OpenAILogo: React.FC<{ size: number }> = ({ size }) => <Img src={ref("openai.png")} style={{ width: size, height: size }} />;
const LogoCard: React.FC<{ at: number; x: number; y: number; size?: number; rot?: number; children: React.ReactNode; name?: string }> = ({ at, x, y, size = 220, rot = 0, children, name }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 170, 12);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, transform: `translateY(${(1 - p) * 200 + Math.sin(t * 1.6 + x) * 8}px) rotate(${rot * p}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.5), 0 0 50px rgba(255,200,150,0.25)" }}>{children}</div>
      {name ? <div style={{ marginTop: 14, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: CREAM, textShadow: "0 4px 16px rgba(0,0,0,0.7)" }}>{name}</div> : null}
    </div>
  );
};

// Burbuja de chat
const Bubble: React.FC<{ at: number; x: number; y: number; w: number; me?: boolean; bad?: boolean; children: React.ReactNode; size?: number }> = ({ at, x, y, w, me, bad, children, size = 34 }) => (
  <Pop at={at} style={{ left: x, top: y, width: w }}>
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: size,
        color: me ? "#1a0f3d" : CREAM,
        background: me ? CREAM : bad ? "rgba(120,20,50,0.92)" : "rgba(40,24,90,0.92)",
        border: me ? "none" : `3px solid ${bad ? K.red : K.teal}88`,
        borderRadius: me ? "30px 30px 8px 30px" : "30px 30px 30px 8px",
        padding: "18px 26px",
        boxShadow: bad ? `0 0 30px ${K.red}55` : "0 16px 32px rgba(0,0,0,0.4)",
      }}
    >
      {children}
    </div>
  </Pop>
);

// ---------- escenas (zona de la ilustración: y≈420–1120) ----------
const AMBER = "#FFB43A";
// Moneda-token con volumen
const Coin: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFE9A8, #FFC23F 45%, #E08A12)", border: `${Math.max(3, size * 0.07)}px solid ${INK}`, boxShadow: `inset 0 -${size * 0.08}px 0 rgba(0,0,0,0.18), 0 0 ${size * 0.4}px rgba(255,190,80,0.55)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.5, color: INK, boxSizing: "border-box", ...style }}>
    T
  </div>
);
const fmt = (n: number) => Math.round(n).toLocaleString("es-ES").replace(/,/g, ".");
const Counter: React.FC<{ value: number; x: number; y: number; size?: number; color?: string; suffix?: string }> = ({ value, x, y, size = 96, color = AMBER, suffix }) => (
  <Abs style={{ left: x - 500, width: 1000, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -2, textShadow: `0 0 40px ${color}88, 0 8px 0 ${INK}`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
    {fmt(value)}
    {suffix ? <span style={{ fontSize: size * 0.45, marginLeft: 14, color: CREAM }}>{suffix}</span> : null}
  </Abs>
);
// llamas animadas (SVG)
const Flame: React.FC<{ x: number; y: number; s: number; ph?: number }> = ({ x, y, s, ph = 0 }) => {
  const { t } = useT();
  const k = 1 + 0.12 * Math.sin(t * 13 + ph) + 0.06 * Math.sin(t * 29 + ph * 2);
  const sw = Math.sin(t * 7 + ph) * 6;
  return (
    <svg width={200 * s} height={260 * s} viewBox="-100 -250 200 260" style={{ position: "absolute", left: x - 100 * s, top: y - 250 * s, overflow: "visible" }}>
      <g transform={`scale(1 ${k}) skewX(${sw})`}>
        <path d="M0 -240 C40 -170 95 -120 80 -50 C70 0 30 10 0 10 C-30 10 -70 0 -80 -50 C-92 -110 -40 -140 -20 -200 C-10 -160 10 -150 0 -240Z" fill="#FF5A36" stroke={INK} strokeWidth={8} />
        <path d="M0 -160 C25 -120 55 -90 45 -40 C38 -5 20 2 0 2 C-20 2 -45 -5 -48 -40 C-52 -80 -15 -95 0 -160Z" fill="#FFB43A" />
        <path d="M0 -90 C14 -70 28 -50 22 -25 C18 -8 8 -4 0 -4 C-10 -4 -22 -10 -22 -28 C-22 -50 -6 -60 0 -90Z" fill="#FFF3B0" />
      </g>
    </svg>
  );
};
const Avatar2: React.FC<{ size: number; skin: string; hair: string; shirt: string; girl?: boolean }> = ({ size, skin, hair, shirt, girl }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx={100} cy={100} r={96} fill="#2a1f55" stroke={INK} strokeWidth={8} />
    <path d="M30 196 C40 140 160 140 170 196Z" fill={shirt} stroke={INK} strokeWidth={8} />
    {girl ? <path d="M48 120 C40 40 160 40 152 120 L152 150 L48 150Z" fill={hair} stroke={INK} strokeWidth={8} /> : null}
    <circle cx={100} cy={92} r={46} fill={skin} stroke={INK} strokeWidth={8} />
    <path d={girl ? "M54 86 C56 40 144 40 146 86 C120 70 80 70 54 86Z" : "M56 80 C58 38 142 38 144 80 C120 62 84 62 56 80Z"} fill={hair} stroke={INK} strokeWidth={6} />
    <circle cx={84} cy={96} r={6} fill={INK} />
    <circle cx={116} cy={96} r={6} fill={INK} />
    <path d="M86 116 Q100 126 114 116" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

// 1. Gancho: una hoguera de tokens y el contador disparado
const S1: React.FC = () => {
  const { t } = useT();
  const n = 1.2e9 * Math.pow(clamp01(t / (T.broma + 0.3)), 2.2);
  const shake = t > T.broma && t < T.broma + 0.35 ? Math.sin(t * 80) * 8 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Counter value={n} x={540} y={470} size={92} suffix="tokens" />
      <Abs style={{ left: 540 - 300, top: 900, width: 600, height: 60, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,140,60,0.6), transparent 70%)" }} />
      {/* leña */}
      <Abs style={{ left: 540 - 190, top: 880, width: 380, height: 46, borderRadius: 23, background: "#7a4a2a", border: `6px solid ${INK}`, transform: "rotate(-8deg)" }} />
      <Abs style={{ left: 540 - 190, top: 880, width: 380, height: 46, borderRadius: 23, background: "#8f5a33", border: `6px solid ${INK}`, transform: "rotate(8deg)" }} />
      <Flame x={540} y={900} s={1.2} />
      <Flame x={430} y={900} s={0.8} ph={2} />
      <Flame x={650} y={900} s={0.85} ph={4} />
      {/* monedas cayendo al fuego */}
      {Array.from({ length: 9 }).map((_, i) => {
        const per = 1.1;
        const ph = (t + i * 0.37) % per;
        const x = 540 + (rnd(i) - 0.5) * 520 * (1 - ph / per);
        const y = 560 + ph * 300;
        return <Coin key={i} size={70} style={{ position: "absolute", left: x - 35, top: y, opacity: 1 - Math.pow(ph / per, 3), transform: `rotate(${ph * 300 + i * 40}deg)` }} />;
      })}
      <Stamp at={T.broma} x={540} y={640} color={K.red} rot={-8}>
        NO ES BROMA
      </Stamp>
    </AbsoluteFill>
  );
};

// 2. Qué es un token: la frase se parte en trocitos y se los come ChatGPT
const PIECES = ["¿Me", " ex", "pli", "cas", " es", "to?"];
const PCOL = ["#14D3D6", "#8B7CFF", "#FFB43A", "#FF6B8A", "#5BE38C", "#7FC8FF"];
const S2: React.FC = () => {
  const { t } = useT();
  const split = ease(t, T.trocito - 0.1, 0.5, Easing.out(Easing.back(1.6)));
  const eat = ease(t, T.chatgpt + 0.2, 0.7, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <Pop at={T.tokenmaxing - 0.1} style={{ left: 540, top: 470, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, color: AMBER, textShadow: `0 0 40px ${AMBER}aa, 0 8px 0 ${INK}`, letterSpacing: -1, whiteSpace: "nowrap" }}>TOKENMAXXING</div>
      </Pop>
      {t > T.token - 0.15 ? (
        <Abs style={{ left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: ease(t, T.token - 0.15, 0.2) }}>
          {PIECES.map((p, i) => {
            const fx = (i - 2.5) * 14 * split;
            const tx = (880 - (540 + (i - 2.5) * 130)) * eat;
            const ty = (180 + i * 6) * eat;
            return (
              <div key={i} style={{ fontFamily: MONO2, fontWeight: 800, fontSize: 58, color: INK, background: split > 0.05 ? PCOL[i] : CREAM, padding: "10px 6px", borderRadius: split * 16, border: split > 0.05 ? `4px solid ${INK}` : "4px solid transparent", margin: `0 ${fx}px`, transform: `translate(${tx}px, ${ty - Math.abs(Math.sin(i + t * 3)) * 10 * split}px) scale(${1 - eat * 0.7})`, opacity: 1 - clamp01((eat - 0.85) * 7), whiteSpace: "pre" }}>
                {p}
              </div>
            );
          })}
        </Abs>
      ) : null}
      <LogoCard at={T.chatgpt - 0.1} x={860} y={900} size={190} rot={6}>
        <OpenAILogo size={140} />
      </LogoCard>
      {t > T.gastas - 0.1
        ? Array.from({ length: 6 }).map((_, i) => {
            const p = ease(t, T.gastas - 0.1 + i * 0.08, 0.6);
            return <Coin key={i} size={64} style={{ position: "absolute", left: 860 - 32 - p * (220 + i * 50), top: 920 - Math.sin(p * Math.PI) * 160 + p * 40, opacity: clamp01(p * 4) * (1 - clamp01((t - T.gastas - 1.2) * 3)) }} />;
          })
        : null}
      <Label at={T.gastas} x={300} y={900} color={AMBER}>
        −6 tokens
      </Label>
    </AbsoluteFill>
  );
};
const MONO2 = "'JetBrains Mono', monospace";

// 3. Agente en bucle: lee, escribe, prueba… y el contador de millones
const LoopNode: React.FC<{ at: number; ang: number; label: string; color: string; active: boolean; icon: React.ReactNode }> = ({ at, ang, label, color, active, icon }) => {
  const x = 540 + Math.cos(ang) * 250;
  const y = 760 + Math.sin(ang) * 220;
  return (
    <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div style={{ width: 130, height: 130, borderRadius: 34, background: CREAM, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: active ? `0 0 50px ${color}, 0 20px 40px rgba(0,0,0,0.5)` : "0 20px 40px rgba(0,0,0,0.5)", transform: `scale(${active ? 1.12 : 1})` }}>{icon}</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: active ? color : CREAM, textShadow: "0 4px 14px rgba(0,0,0,0.7)" }}>{label}</div>
      </div>
    </Pop>
  );
};
const S3: React.FC = () => {
  const { t } = useT();
  const loopT = Math.max(0, t - T.bucle0);
  const speed = 1 + loopT * 0.9;
  const ang = -Math.PI / 2 + loopT * speed * 2.2;
  const active = Math.floor(((ang + Math.PI / 2 + Math.PI / 3) / ((2 * Math.PI) / 3)) % 3);
  const n = 3.4e6 * Math.pow(ease(t, T.agente, T.millones - T.agente + 0.4, Easing.in(Easing.quad)), 1.5);
  const out = ease(t, T.pero - 0.15, 0.35);
  const q = ease(t, T.pero, 0.4, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - out, transform: `scale(${1 - out * 0.3})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <ellipse cx={540} cy={760} rx={250} ry={220} fill="none" stroke={`${K.teal}88`} strokeWidth={10} strokeDasharray="22 18" strokeDashoffset={-t * 120} />
          {t > T.bucle0 ? <circle cx={540 + Math.cos(ang) * 250} cy={760 + Math.sin(ang) * 220} r={22} fill={AMBER} stroke={INK} strokeWidth={6} /> : null}
        </svg>
        <LoopNode at={T.lee - 0.1} ang={-Math.PI / 2} label="LEE" color={K.teal} active={t > T.bucle0 && active === 0} icon={<svg width={80} height={60} viewBox="0 0 80 60"><path d="M4 30 C20 4 60 4 76 30 C60 56 20 56 4 30Z" fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={40} cy={30} r={12} fill={INK} /></svg>} />
        <LoopNode at={T.escribe - 0.1} ang={Math.PI / 6} label="ESCRIBE" color={AMBER} active={t > T.bucle0 && active === 1} icon={<svg width={70} height={70} viewBox="0 0 70 70"><path d="M10 60 L16 44 L50 10 L60 20 L26 54Z" fill={AMBER} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg>} />
        <LoopNode at={T.prueba - 0.1} ang={(5 * Math.PI) / 6} label="PRUEBA" color={K.green} active={t > T.bucle0 && active === 2} icon={<svg width={70} height={60} viewBox="0 0 70 60"><path d="M8 32 L26 50 L62 10" stroke={K.green} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>} />
        <Pop at={T.agente - 0.1} style={{ left: 540, top: 770, transform: "translate(-50%,-50%)" }}>
          <Img src={staticFile("logos/claude_code.svg")} style={{ width: 120, height: 120, filter: "drop-shadow(0 0 30px rgba(255,140,80,0.6))" }} />
        </Pop>
        {t > T.agente ? <Counter value={n} x={540} y={628} size={52} /> : null}
      </Abs>
      {t > T.pero - 0.05 ? (
        <Abs style={{ left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "center", gap: 40, transform: `scale(${0.6 + 0.4 * q})`, opacity: clamp01(q * 2) }}>
          <div style={{ position: "relative", width: 220, height: 240 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Coin key={i} size={110} style={{ position: "absolute", left: 55 + (i % 2 ? 30 : -20), top: 130 - i * 26 }} />
            ))}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: CREAM, textShadow: `0 8px 0 ${INK}` }}>=</div>
          <svg width={220} height={220} viewBox="0 0 220 220">
            <path d="M20 70 L110 30 L200 70 L200 170 L110 210 L20 170Z" fill="#C98A4B" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <path d="M20 70 L110 110 L200 70 M110 110 V210" stroke={INK} strokeWidth={10} fill="none" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: AMBER, textShadow: `0 0 40px ${AMBER}, 0 8px 0 ${INK}`, transform: `rotate(${Math.sin(t * 4) * 8}deg)` }}>?</div>
        </Abs>
      ) : null}
      {t > T.pero ? (
        <Abs style={{ left: 0, right: 0, top: 860, display: "flex", justifyContent: "space-around", padding: "0 150px", opacity: q }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: AMBER }}>TOKENS</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM }}>TRABAJO</div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. Meta: el ranking interno, 85.000 personas, 60 billones de tokens, "Leyendas del Token"
const ROWS = [
  { n: "Leyenda #1", v: 1, c: "#FF6B8A" },
  { n: "Empleado 2", v: 0.78, c: "#8B7CFF" },
  { n: "Empleado 3", v: 0.6, c: "#14D3D6" },
  { n: "Empleado 4", v: 0.41, c: "#5BE38C" },
];
const Board: React.FC<{ at: number; crown?: number; x?: number; y?: number; s?: number }> = ({ at, crown = 1e9, x = 540, y = 470, s = 1 }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 14);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x - 330, top: y, width: 660, transform: `translateY(${(1 - p) * 300}px) scale(${s})`, transformOrigin: "50% 0", opacity: clamp01(p * 2), background: CREAM, borderRadius: 34, border: `6px solid ${INK}`, padding: "26px 30px", boxShadow: "0 40px 80px rgba(0,0,0,0.55)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
        <Img src={ref("meta_logo.png")} style={{ height: 44 }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK }}>· ranking interno</div>
      </div>
      {ROWS.map((r, i) => {
        const g = ease(t, at + 0.2 + i * 0.12, 1.2 + (t > T.n60 ? 0 : 0));
        const boost = 1 + 0.04 * Math.sin(t * 6 + i);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 70 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 32, color: INK, width: 34 }}>{i + 1}</div>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: r.c, border: `4px solid ${INK}`, position: "relative" }}>
              {i === 0 && t > crown ? (
                <svg width={60} height={44} viewBox="0 0 60 44" style={{ position: "absolute", left: -10, top: -38 - (1 - ease(t, crown, 0.3, Easing.out(Easing.back(2)))) * 40, transform: `rotate(${-12 + Math.sin(t * 5) * 6}deg)` }}>
                  <path d="M4 40 L8 10 L20 24 L30 4 L40 24 L52 10 L56 40Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                </svg>
              ) : null}
            </div>
            <div style={{ flex: 1, height: 30, borderRadius: 15, background: "#e9dfcf", overflow: "hidden" }}>
              <div style={{ width: `${r.v * g * 100 * Math.min(1, boost)}%`, height: "100%", borderRadius: 15, background: `linear-gradient(90deg, ${AMBER}, #FF7A3A)` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
const S4: React.FC = () => {
  const { t } = useT();
  const away = ease(t, T.ranking - 0.2, 0.45);
  const n85 = 85000 * ease(t, T.n85 - 0.1, 0.7);
  const n60 = 60e12 * Math.pow(ease(t, T.n60 - 0.1, 1.1), 2);
  const boardUp = ease(t, T.n85 - 0.3, 0.4);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - away, transform: `translateY(${-away * 200}px)` }}>
        <Photo at={T.ojo + 0.1} src={ref("meta_hq.png")} x={540} y={680} w={860} h={465} rot={-3} />
        <LogoCard at={T.meta - 0.05} x={850} y={470} size={210} rot={8}>
          <Img src={ref("meta_logo.png")} style={{ width: 180 }} />
        </LogoCard>
      </Abs>
      <Board at={T.ranking - 0.1} crown={T.primeros} y={470 - boardUp * 60} s={1 - boardUp * 0.12} />
      {t > T.n85 - 0.1 && t < T.n60 - 0.1 ? <Counter value={n85} x={540} y={850} size={110} suffix="personas" color={K.teal} /> : null}
      {t > T.n60 - 0.1 && t < T.primeros ? <Counter value={n60} x={540} y={860} size={78} suffix="tokens" /> : null}
      {t > T.n60 - 0.1 && t < T.primeros ? <Label at={T.mes} x={540} y={1000} color={AMBER}>en 1 mes</Label> : null}
      {t > T.leyendas - 0.1 ? (
        <Stamp at={T.leyendas - 0.05} x={540} y={900} color="#FFD23F" rot={-6}>
          LEYENDA DEL TOKEN
        </Stamp>
      ) : null}
      {t > T.primeros + 0.2 ? <Sparks at={T.primeros + 0.2} x={300} y={560} color="#FFD23F" n={14} dist={260} /> : null}
    </AbsoluteFill>
  );
};

// 5. Ana vs Bruno: 50 millones contra 5 millones… y el mismo resultado
const Person: React.FC<{ at: number; x: number; name: string; girl?: boolean; shirt: string; hair: string }> = ({ at, x, name, girl, shirt, hair }) => (
  <Pop at={at} style={{ left: x, top: 520, transform: "translate(-50%,-50%)" }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Avatar2 size={170} skin="#F2C29B" hair={hair} shirt={shirt} girl={girl} />
      <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: CREAM, textShadow: "0 4px 14px rgba(0,0,0,0.7)" }}>{name}</div>
    </div>
  </Pop>
);
const Stack: React.FC<{ at: number; x: number; n: number; label: string }> = ({ at, x, n, label }) => {
  const { t } = useT();
  if (t < at - 0.1) return null;
  const shown = Math.floor(n * ease(t, at - 0.1, 0.8));
  return (
    <>
      {Array.from({ length: shown }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: x - 60 + (i % 2 ? 5 : -5), top: 1000 - i * 18, width: 120, height: 34, borderRadius: "50%", background: "linear-gradient(180deg,#FFE08A,#E08A12)", border: `5px solid ${INK}` }} />
      ))}
      <div style={{ position: "absolute", left: x - 200, width: 400, top: 1000 - shown * 18 - 70, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 50, color: AMBER, textShadow: `0 6px 0 ${INK}` }}>{label}</div>
    </>
  );
};
const Box: React.FC<{ at: number; x: number }> = ({ at, x }) => (
  <Pop at={at} style={{ left: x, top: 840, transform: "translate(-50%,-50%)" }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={150} height={150} viewBox="0 0 220 220">
        <path d="M20 70 L110 30 L200 70 L200 170 L110 210 L20 170Z" fill="#C98A4B" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M20 70 L110 110 L200 70 M110 110 V210" stroke={INK} strokeWidth={10} fill="none" />
        <circle cx={160} cy={150} r={34} fill={K.green} stroke={INK} strokeWidth={8} />
        <path d="M144 150 L156 162 L178 138" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: CREAM }}>ENTREGADO</div>
    </div>
  </Pop>
);
const S5: React.FC = () => {
  const { t } = useT();
  const deliver = ease(t, T.entregan - 0.2, 0.35);
  const winner = t > T.gana;
  return (
    <AbsoluteFill>
      <Person at={T.imagina} x={290} name="Ana" girl shirt="#8B7CFF" hair="#5a2a1a" />
      <Person at={T.imagina + 0.15} x={790} name="Bruno" shirt="#14D3D6" hair="#2a1a10" />
      <Abs style={{ inset: 0, opacity: 1 - deliver }}>
        <Stack at={T.n50} x={290} n={13} label="50 M" />
        <Stack at={T.n5} x={790} n={2} label="5 M" />
      </Abs>
      {t > T.entregan - 0.25 ? (
        <>
          <Box at={T.entregan} x={290} />
          <Box at={T.entregan + 0.15} x={790} />
          <Pop at={T.mismo - 0.1} style={{ left: 540, top: 820, transform: "translate(-50%,-50%)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: K.teal, textShadow: `0 0 40px ${K.teal}, 0 8px 0 ${INK}` }}>=</div>
          </Pop>
        </>
      ) : null}
      {winner ? (
        <Pop at={T.gana} style={{ left: 790, top: 330, transform: "translate(-50%,-50%)" }}>
          <svg width={150} height={150} viewBox="0 0 120 120">
            <path d="M30 14 H90 V44 C90 66 76 78 60 78 C44 78 30 66 30 44Z" fill="#FFD23F" stroke={INK} strokeWidth={6} />
            <path d="M30 24 H12 C12 44 22 52 32 52 M90 24 H108 C108 44 98 52 88 52" stroke={INK} strokeWidth={6} fill="none" />
            <rect x={50} y={78} width={20} height={16} fill="#FFD23F" stroke={INK} strokeWidth={6} />
            <rect x={36} y={94} width={48} height={14} rx={4} fill="#c98a4b" stroke={INK} strokeWidth={6} />
          </svg>
        </Pop>
      ) : null}
      {winner ? <Sparks at={T.gana + 0.05} x={790} y={420} color="#FFD23F" n={16} dist={300} /> : null}
    </AbsoluteFill>
  );
};

// 6. Tokens ≠ trabajo: dos barras, una se dispara y la otra no
const S6: React.FC = () => {
  const { t } = useT();
  const a = ease(t, T.usas - 0.3, 0.8);
  const b = ease(t, T.sacas - 0.4, 0.6);
  const neq = ease(t, T.sacas, 0.3, Easing.out(Easing.back(2)));
  const Bar: React.FC<{ x: number; h: number; color: string; label: string; icon: React.ReactNode }> = ({ x, h, color, label, icon }) => (
    <>
      <div style={{ position: "absolute", left: x - 90, top: 980 - h, width: 180, height: h, borderRadius: "24px 24px 8px 8px", background: `linear-gradient(180deg, ${color}, ${color}aa)`, border: `6px solid ${INK}`, boxShadow: `0 0 40px ${color}66` }} />
      <div style={{ position: "absolute", left: x - 70, top: 980 - h - 150, width: 140, display: "flex", justifyContent: "center" }}>{icon}</div>
      <div style={{ position: "absolute", left: x - 200, width: 400, top: 1000, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM, textShadow: "0 4px 14px rgba(0,0,0,0.7)" }}>{label}</div>
    </>
  );
  return (
    <AbsoluteFill>
      <Bar x={300} h={30 + 420 * a} color={AMBER} label="IA USADA" icon={<Coin size={110} />} />
      <Bar x={780} h={30 + 160 * b} color={K.green} label="TRABAJO" icon={<svg width={120} height={120} viewBox="0 0 220 220"><path d="M20 70 L110 30 L200 70 L200 170 L110 210 L20 170Z" fill="#C98A4B" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M20 70 L110 110 L200 70 M110 110 V210" stroke={INK} strokeWidth={10} fill="none" /></svg>} />
      <Abs style={{ left: 540 - 80, top: 600, width: 160, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 170, color: K.red, textShadow: `0 0 40px ${K.red}, 0 8px 0 ${INK}`, transform: `scale(${neq})`, opacity: clamp01(neq * 2) }}>≠</Abs>
    </AbsoluteFill>
  );
};

// 7. El cocinero que deja los fuegos encendidos toda la noche
const S7: React.FC = () => {
  const { t } = useT();
  const fire = ease(t, T.fuegos - 0.2, 0.4);
  const gas = t * (2 + fire * 12);
  const moon = ease(t, A("noche") - 0.2, 0.4);
  return (
    <AbsoluteFill>
      {/* luna: es de noche */}
      <Abs style={{ left: 820, top: 400, width: 120, height: 120, borderRadius: 60, background: "#FFF3C4", boxShadow: "0 0 60px #FFF3C4", opacity: moon, transform: `scale(${0.5 + 0.5 * moon})` }}>
        <div style={{ position: "absolute", left: 34, top: -10, width: 120, height: 120, borderRadius: 60, background: "#3a2370" }} />
      </Abs>
      {/* cocinero */}
      <Pop at={T.cocinero - 0.15} style={{ left: 250, top: 600, transform: "translate(-50%,-50%)" }}>
        <svg width={260} height={330} viewBox="0 0 200 260">
          <path d="M50 70 C30 70 26 40 46 34 C46 10 78 6 88 22 C98 2 132 6 130 30 C154 30 156 66 136 70Z" fill="#fff" stroke={INK} strokeWidth={7} />
          <rect x={56} y={66} width={88} height={22} fill="#fff" stroke={INK} strokeWidth={7} />
          <circle cx={100} cy={124} r={40} fill="#F2C29B" stroke={INK} strokeWidth={7} />
          <circle cx={86} cy={120} r={5} fill={INK} />
          <circle cx={114} cy={120} r={5} fill={INK} />
          <path d="M84 140 Q100 152 116 140" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M84 104 Q92 98 98 106 M102 106 Q108 98 116 104" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M40 260 C44 190 156 190 160 260Z" fill="#fff" stroke={INK} strokeWidth={7} />
        </svg>
      </Pop>
      {/* cocina con 4 fuegos */}
      <Pop at={T.cocinero} style={{ left: 640, top: 840, transform: "translate(-50%,-50%)" }}>
        <div style={{ position: "relative", width: 520, height: 200 }}>
          <div style={{ position: "absolute", left: 0, top: 70, width: 520, height: 130, borderRadius: 20, background: "#d7d9e0", border: `7px solid ${INK}`, boxSizing: "border-box" }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 40 + i * 120, top: 80, width: 80, height: 22, borderRadius: "50%", background: "#3b3f4a", border: `5px solid ${INK}` }} />
          ))}
          {fire > 0.05 ? [0, 1, 2, 3].map((i) => <Flame key={i} x={80 + i * 120} y={90} s={0.45 * fire + 0.05 * Math.sin(t * 9 + i)} ph={i * 1.7} />) : null}
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 62 + i * 120, top: 150, width: 36, height: 36, borderRadius: 18, background: CREAM, border: `5px solid ${INK}` }} />
          ))}
        </div>
      </Pop>
      {/* contador de gas */}
      <Pop at={T.gas - 0.1} style={{ left: 860, top: 560, transform: "translate(-50%,-50%)" }}>
        <div style={{ width: 170, height: 170, borderRadius: 85, background: CREAM, border: `7px solid ${INK}`, position: "relative", boxShadow: `0 0 40px ${K.red}55` }}>
          <div style={{ position: "absolute", left: 82, top: 22, width: 6, height: 64, background: K.red, borderRadius: 3, transformOrigin: "50% 100%", transform: `rotate(${gas * 60}deg)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 104, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 32, color: INK }}>GAS</div>
        </div>
      </Pop>
      <Stamp at={T.chef - 0.05} x={540} y={1000} color={K.red} rot={-7}>
        ESO NO ES SER CHEF
      </Stamp>
    </AbsoluteFill>
  );
};

// 8. Meta quitó el ranking… ¿y a ti te medirían por tokens?
const S8: React.FC = () => {
  const { t } = useT();
  const drop = ease(t, T.quito + 0.1, 0.6, Easing.in(Easing.cubic));
  const q = ease(t, T.ti - 0.1, 0.35, Easing.out(Easing.back(1.6)));
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, transform: `translateY(${drop * 700}px) rotate(${drop * 18}deg)`, opacity: 1 - clamp01((drop - 0.7) * 3.3) }}>
        <Board at={T.por - 0.05} crown={T.por} y={470} s={0.85} />
      </Abs>
      {t > T.quito - 0.05 && t < T.ti - 0.1 ? (
        <Stamp at={T.quito - 0.05} x={540} y={640} color={K.red} rot={-10}>
          BORRADO
        </Stamp>
      ) : null}
      {t > T.ti - 0.15 ? (
        <Abs style={{ left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${q})`, opacity: clamp01(q * 2) }}>
          <div style={{ display: "flex", gap: 14 }}>
            {[0, 1, 2].map((i) => (
              <Coin key={i} size={120} style={{ transform: `translateY(${Math.sin(t * 4 + i) * 12}px)` }} />
            ))}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: CREAM, textShadow: `0 0 30px ${K.teal}, 0 8px 0 ${INK}`, whiteSpace: "nowrap" }}>¿Y A TI?</div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. Sígueme
const S9: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.62)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.25} tTap={T.sigueme + 0.8} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.se - 0.3 },
  { C: S3, from: A("y", 1) - 0.25 },
  { C: S4, from: T.ojo - 0.25 },
  { C: S5, from: T.vale - 0.25 },
  { C: S6, from: T.miden - 0.6 },
  { C: S7, from: T.es2 - 0.3 },
  { C: S8, from: T.por - 0.3 },
  { C: S9, from: T.sigueme - 0.4 },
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
    <AbsoluteFill style={{ transform: `scale(${scale * 1.15})`, transformOrigin: "50% 25%", opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const SCENE_STARTS = SCENES.map((s) => s.from);
export const CUES = T;
export const TOTAL = DURATION + 1.3;

export const TokensReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((TOTAL - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#1a0f3d" }}>
      <DuskBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      {t < T.sigueme - 0.4 ? <TopWords /> : null}
      <Presenter />
      <Abs style={{ top: 1675, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,40,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,210,180,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/tokenmaxxing.wav")} />}
    </AbsoluteFill>
  );
};
