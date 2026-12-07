// Vídeo: la firma invisible de ChatGPT (2026-11-02). OpenAI marca el texto de ChatGPT y Codex en la UE con textGrain
// (AI Act, art. 50): cuando el modelo duda entre palabras que valen igual, una clave secreta elige. Formato
// "presentador abajo": mascota explicando abajo, 1–3 palabras arriba, ilustración grande en el centro, con imágenes
// reales (Parlamento Europeo, billetes de euro, logos de OpenAI, Claude, WhatsApp).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../firma.timing.json";
import envJson from "../firma.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w.replace(/[,.:;¿?¡!…"«»]+/g, ""))));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const GOLD = "#F4C04E";
const RED = "#FF4D6A";
const EU = "#1F3FA8";
const WA = "#25D366";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/firma/${f}`);

// ---------- momentos clave (anclados a la voz) ----------
const T = {
  chatgpt: A("chatgpt"),
  europa: A("europa"),
  firma: A("firma"),
  invisible: A("invisible"),
  sin: A("sin"),
  simbolos: A("simbolos|símbolos"),
  letras: A("letras"),
  copias: A("copias"),
  pegas: A("pegas"),
  whatsapp: A("whatsapp"),
  firma2: A("firma", 1),
  sigue: A("sigue"),
  donde: A("donde|dónde"),
  exige: A("exige"),
  ley: A("ley"),
  europea: A("europea"),
  saltarsela: A("saltarsela|saltársela"),
  quince: A("quince|15"),
  millones: A("millones"),
  pero: A("pero"),
  raro: A("raro"),
  openai: A("openai"),
  dos: A("2024|dos"),
  guardo: A("guardo|guardó"),
  cajon: A("cajon|cajón"),
  miedo: A("miedo"),
  perderte: A("perderte"),
  claude: A("claude"),
  mundo: A("mundo"),
  vale: A("vale"),
  firmas: A("firmas"),
  tocar: A("tocar"),
  letras2: A("letras", 1),
  escribe: A("escribe", 1),
  palabra: A("palabra"),
  duda: A("duda"),
  rapido: A("rapido|rápido"),
  veloz: A("veloz"),
  agil: A("agil|ágil"),
  ahi: A("ahi|ahí", 1),
  clave: A("clave"),
  secreta: A("secreta"),
  duda2: A("duda", 1),
  elige: A("elige"),
  sola: A("sola"),
  trescientas: A("trescientas|300"),
  patron: A("patron|patrón"),
  salta: A("salta"),
  noventa: A("noventa|95"),
  eso: A("ultimo|último|eso"),
  cambias: A("cambias"),
  borra: A("borra"),
  parece: A("parece"),
  firme: A("firme"),
  ia: A("ia", 1),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
    return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160b33 0%, #2a1458 30%, #4a1f6e 56%, #8a3a6e 80%, #e0864c 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.4) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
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
  { at: T.invisible, g: "cheer" },
  { at: T.sin, g: "explain" },
  { at: T.copias, g: "point" },
  { at: T.donde, g: "shrug" },
  { at: T.exige, g: "explain" },
  { at: T.quince, g: "point" },
  { at: T.raro, g: "cheer" },
  { at: T.openai, g: "explain" },
  { at: T.miedo, g: "shrug" },
  { at: T.claude, g: "point" },
  { at: T.vale, g: "shrug" },
  { at: T.palabra, g: "explain" },
  { at: T.rapido, g: "point" },
  { at: T.clave, g: "cheer" },
  { at: T.sola, g: "explain" },
  { at: T.noventa, g: "point" },
  { at: T.cambias, g: "explain" },
  { at: T.parece, g: "shrug" },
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
  ["chatgpt", "europa", "firma", "invisible", "whatsapp", "ley", "quince", "millones", "raro", "openai", "cajon", "claude", "mundo", "letras", "palabra", "rapido", "veloz", "agil", "clave", "secreta", "elige", "patron", "noventa", "borra", "noticiasde.ia"].map(norm),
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
        const txt = norm(w.w).startsWith("noticiasde") ? "noticiasde.ia" : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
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
const CHAT_TXT = "La inteligencia artificial ha cambiado de forma veloz la manera en que estudiamos, trabajamos y buscamos ideas cada día.".split(" ");
const MARKED = new Set([3, 7, 10, 13, 17]);
// Tarjeta de chat de ChatGPT con texto normal; `mark` 0..1 hace brillar las palabras "firmadas"
const ChatCard: React.FC<{ w: number; mark?: number; t: number; typedTo?: number; app?: "chatgpt" | "whatsapp" }> = ({ w, mark = 0, t, typedTo = 1, app = "chatgpt" }) => {
  const n = Math.ceil(CHAT_TXT.length * typedTo);
  const wa = app === "whatsapp";
  return (
    <div style={{ width: w, borderRadius: 34, background: wa ? "#0b141a" : "#FBFAF7", border: "6px solid #18122F", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 26px", background: wa ? "#1f2c34" : "#EFECE6", borderBottom: "3px solid rgba(24,18,47,0.15)" }}>
        <div style={{ width: 54, height: 54, borderRadius: 27, background: wa ? WA : "#18122F", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={wa ? ref("WhatsApp.svg") : ref("openai_blanco.png")} style={{ width: wa ? 54 : 34, height: wa ? 54 : 34 }} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: wa ? "#e9edef" : "#18122F" }}>{wa ? "WhatsApp" : "ChatGPT"}</div>
      </div>
      <div style={{ padding: wa ? "26px 26px 30px" : "28px 30px 34px" }}>
        <div style={wa ? { background: "#005c4b", borderRadius: "22px 4px 22px 22px", padding: "18px 22px", marginLeft: 40 } : {}}>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 36, lineHeight: 1.45, color: wa ? "#e9edef" : "#2a2440" }}>
            {CHAT_TXT.slice(0, n).map((x, i) => {
              const m = MARKED.has(i) ? mark * (0.75 + 0.25 * Math.sin(t * 5 + i)) : 0;
              return (
                <span key={i} style={{ position: "relative", padding: "0 2px", borderRadius: 8, background: m > 0.02 ? `rgba(20,211,214,${0.28 * m})` : "transparent", boxShadow: m > 0.02 ? `0 0 ${24 * m}px rgba(20,211,214,${0.8 * m})` : "none" }}>
                  {x}{" "}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const Lupa: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible", filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.45))" }}>
    <circle cx="80" cy="80" r="62" fill="rgba(180,245,255,0.18)" stroke="#18122F" strokeWidth="12" />
    <circle cx="80" cy="80" r="62" fill="none" stroke={K.teal} strokeWidth="5" />
    <path d="M52 50 A40 40 0 0 1 96 36" stroke="rgba(255,255,255,0.8)" strokeWidth="8" fill="none" strokeLinecap="round" />
    <path d="M126 126 L182 182" stroke="#18122F" strokeWidth="30" strokeLinecap="round" />
    <path d="M126 126 L182 182" stroke="#B5763C" strokeWidth="18" strokeLinecap="round" />
  </svg>
);

const EuFlag: React.FC<{ w: number; t: number }> = ({ w, t }) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 300 200" style={{ overflow: "visible", filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.45))" }}>
    <path d={`M0 0 Q75 ${8 * Math.sin(t * 3)} 150 0 T300 0 V200 Q225 ${200 + 8 * Math.sin(t * 3 + 1)} 150 200 T0 200 Z`} fill={EU} stroke="#18122F" strokeWidth="6" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const cx = 150 + Math.cos(a) * 62;
      const cy = 100 + Math.sin(a) * 62;
      const pts = Array.from({ length: 10 })
        .map((__, k) => {
          const r = k % 2 ? 5 : 12;
          const b = -Math.PI / 2 + (k * Math.PI) / 5;
          return `${cx + Math.cos(b) * r},${cy + Math.sin(b) * r}`;
        })
        .join(" ");
      return <polygon key={i} points={pts} fill="#FFCC00" />;
    })}
  </svg>
);

// Foto real en tarjeta inclinada que entra con muelle y flota
const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; rot?: number; frame?: boolean }> = ({ at, src, x, y, w, rot = 0, frame = true }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 160, 13);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 160 + Math.sin(t * 1.4 + x) * 8}px) rotate(${rot * p + Math.sin(t * 1.1) * 1.2}deg) scale(${0.7 + 0.3 * p})` }}>
      <Img src={src} style={{ width: w, display: "block", borderRadius: frame ? 18 : 0, border: frame ? `8px solid ${CREAM}` : "none", boxShadow: frame ? "0 30px 60px rgba(0,0,0,0.55)" : "none", filter: frame ? undefined : "drop-shadow(0 26px 30px rgba(0,0,0,0.5))" }} />
    </div>
  );
};

const NoSign: React.FC<{ at: number; x: number; y: number; label: string; icon: React.ReactNode }> = ({ at, x, y, label, icon }) => {
  const { t } = useT();
  const cross = ease(t, at + 0.25, 0.25);
  return (
    <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
      <div style={{ position: "relative", width: 260, height: 260, borderRadius: 40, background: "rgba(20,10,46,0.82)", border: `4px solid ${CREAM}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 20px 40px rgba(0,0,0,0.45)" }}>
        {icon}
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: CREAM }}>{label}</div>
        <svg width={260} height={260} viewBox="0 0 260 260" style={{ position: "absolute", inset: 0 }}>
          <path d="M40 40 L220 220 M220 40 L40 220" stroke={RED} strokeWidth="16" strokeLinecap="round" strokeDasharray="260" strokeDashoffset={260 * (1 - cross)} style={{ filter: `drop-shadow(0 0 10px ${RED})` }} />
        </svg>
      </div>
    </Pop>
  );
};

const Drawer: React.FC<{ close: number; t: number }> = ({ close, t }) => (
  <div style={{ position: "relative", width: 620, height: 420 }}>
    <div style={{ position: "absolute", left: 0, top: 60, width: 620, height: 360, borderRadius: 24, background: "linear-gradient(180deg, #8a5a3a, #5e3a24)", border: "8px solid #18122F", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: 40, top: 110, width: 540, height: 260, borderRadius: 14, background: "#2a1810", border: "6px solid #18122F" }} />
    {/* papel con el sistema dentro */}
    <div style={{ position: "absolute", left: 170, top: 110 - 210 * (1 - close), width: 280, height: 220, borderRadius: 12, background: CREAM, border: "6px solid #18122F", transform: `rotate(${-6 * (1 - close)}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, opacity: 1 - clamp01((close - 0.6) * 3) }}>
      <Img src={staticFile("refs/busca/openai.png")} style={{ width: 80, height: 80 }} />
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#18122F" }}>2024</div>
    </div>
    {/* frontal del cajón que se cierra */}
    <div style={{ position: "absolute", left: 20 - 30 * (1 - close), top: 90 + 200 * (1 - close), width: 580 + 60 * (1 - close), height: 300, borderRadius: 18, background: "linear-gradient(180deg, #b07a52, #8a5a3a)", border: "8px solid #18122F", transform: `scale(${1 + 0.08 * (1 - close)})`, opacity: close > 0.02 ? 1 : 0 }}>
      <div style={{ position: "absolute", left: 230, top: 120, width: 120, height: 30, borderRadius: 15, background: "#d9c2a0", border: "5px solid #18122F" }} />
    </div>
    {close > 0.95 ? <div style={{ position: "absolute", left: 250, top: 40, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: CREAM, opacity: 0.5 + 0.5 * Math.sin(t * 6) }}>z</div> : null}
  </div>
);

const Globe: React.FC<{ size: number; t: number }> = ({ size, t }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible", filter: `drop-shadow(0 0 30px ${K.teal}88)` }}>
    <defs>
      <radialGradient id="gl" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#7ff3ff" />
        <stop offset="60%" stopColor="#1b8fb8" />
        <stop offset="100%" stopColor="#0b3a6a" />
      </radialGradient>
      <clipPath id="gc">
        <circle cx="100" cy="100" r="90" />
      </clipPath>
    </defs>
    <circle cx="100" cy="100" r="90" fill="url(#gl)" stroke="#18122F" strokeWidth="7" />
    <g clipPath="url(#gc)" opacity={0.9}>
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${((t * 30) % 200) - 200 * k} 0)`}>
          <path d="M30 60 q20 -20 40 -5 q10 20 -10 30 q-25 5 -30 -25 Z M110 50 q30 -10 45 10 q5 25 -20 30 q-10 20 -25 5 q-10 -25 0 -45 Z M60 120 q25 -5 30 20 q-5 30 -20 35 q-20 -20 -10 -55 Z M150 120 q20 0 25 20 q-15 15 -30 0 Z" fill="#7ae38a" stroke="#18122F" strokeWidth="3" />
        </g>
      ))}
    </g>
    <ellipse cx="100" cy="100" rx="90" ry="30" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
  </svg>
);

const Key: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.5} viewBox="0 0 300 150" style={{ overflow: "visible", filter: `drop-shadow(0 0 24px ${GOLD}aa)` }}>
    <circle cx="70" cy="75" r="55" fill={GOLD} stroke="#18122F" strokeWidth="8" />
    <circle cx="70" cy="75" r="22" fill="#2a1458" stroke="#18122F" strokeWidth="6" />
    <path d="M120 60 H285 V90 H260 V120 H232 V90 H205 V112 H178 V90 H120 Z" fill={GOLD} stroke="#18122F" strokeWidth="8" strokeLinejoin="round" />
    <path d="M40 45 A40 40 0 0 1 80 28" stroke="rgba(255,255,255,0.7)" strokeWidth="7" fill="none" strokeLinecap="round" />
  </svg>
);

// Rejilla de palabras: las "elegidas por la clave" se encienden en turquesa; `swap` las va apagando
const GRID_W = ["el", "modelo", "elige", "cada", "palabra", "según", "lo", "que", "encaja", "mejor", "y", "a", "veces", "duda", "entre", "varias", "que", "valen", "lo", "mismo"];
const Grid: React.FC<{ t: number; lit: number; swap: number }> = ({ t, lit, swap }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, width: 900, justifyContent: "center" }}>
    {Array.from({ length: 70 }).map((_, i) => {
      const chosen = rnd(i + 21) > 0.62;
      const on = chosen ? clamp01(lit * 70 - i * 0.6) * (1 - clamp01(swap * 1.6 - rnd(i + 5) * 0.6)) : 0;
      const swapped = swap > 0 && rnd(i + 5) < swap * 1.2;
      return (
        <div key={i} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, padding: "6px 12px", borderRadius: 10, color: on > 0.3 ? "#0d2a33" : "rgba(255,248,236,0.75)", background: on > 0.02 ? `rgba(53,229,228,${0.9 * on})` : swapped ? "rgba(255,77,106,0.25)" : "rgba(255,255,255,0.08)", boxShadow: on > 0.02 ? `0 0 ${18 * on}px rgba(53,229,228,${on})` : "none", transform: swapped ? `rotateX(${Math.min(180, (swap * 1.2 - rnd(i + 5)) * 600)}deg)` : undefined }}>
          {GRID_W[(i * 7) % GRID_W.length]}
        </div>
      );
    })}
  </div>
);

// ---------- escenas ----------
// 1. Gancho: chat de ChatGPT, la lupa revela la firma; bandera de la UE
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(0.0, 150, 14);
  const mark = ease(t, T.firma - 0.1, 0.5);
  const lx = 200 + 600 * Easing.inOut(Easing.cubic)(clamp01((t - T.firma + 0.6) / 1.4));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 470, transform: `translateY(${(1 - card) * 300}px) rotate(${-2 + Math.sin(t) * 0.8}deg)`, opacity: clamp01(card * 2) }}>
        <ChatCard w={900} t={t} mark={mark} typedTo={clamp01(t / 1.6)} />
      </div>
      <Pop at={T.europa} style={{ left: 820, top: 330 }}>
        <div style={{ transform: `rotate(${10 + Math.sin(t * 2) * 3}deg)` }}>
          <EuFlag w={220} t={t} />
        </div>
      </Pop>
      <div style={{ position: "absolute", left: lx - 110, top: 640 + Math.sin(t * 3) * 20, opacity: ease(t, T.firma - 0.7, 0.3) }}>
        <Lupa size={260} />
      </div>
      <Sparks at={T.invisible} x={540} y={720} color={K.teal} n={16} />
    </AbsoluteFill>
  );
};

// 2. Sin símbolos ni letras raras → copiar, pegar en WhatsApp: la firma sigue ahí → ¿dónde?
const S2: React.FC = () => {
  const { t } = useT();
  const toCopy = ease(t, T.copias - 0.2, 0.35);
  const toWa = ease(t, T.pegas, 0.4);
  const ask = ease(t, T.donde - 0.15, 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toCopy }}>
        <NoSign
          at={T.simbolos - 0.1}
          x={330}
          y={720}
          label="símbolos"
          icon={<div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 90, color: K.teal, lineHeight: 1 }}>§¤</div>}
        />
        <NoSign at={T.letras - 0.1} x={750} y={720} label="letras ocultas" icon={<div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 90, color: K.teal, lineHeight: 1 }}>Aa</div>} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: toCopy * (1 - ask * 0.75), transform: `scale(${1 - ask * 0.15})`, transformOrigin: "540px 700px" }}>
        {/* tarjeta ChatGPT que se copia y se pega en WhatsApp */}
        <div style={{ position: "absolute", left: 90, top: 430, transform: `translate(${-toWa * 130}px, ${-toWa * 40}px) scale(${1 - 0.35 * toWa}) rotate(${-4 * toWa}deg)`, transformOrigin: "0 0", opacity: 1 - toWa * 0.4 }}>
          <ChatCard w={900} t={t} mark={1} />
        </div>
        <Label at={T.copias} x={300} y={410} dark>
          Copiar
        </Label>
        <div style={{ position: "absolute", left: 230, top: 600, opacity: toWa, transform: `translateY(${(1 - toWa) * 260}px) rotate(${3 * toWa}deg)` }}>
          <ChatCard w={780} t={t} mark={ease(t, T.firma2, 0.4)} app="whatsapp" />
        </div>
        <Label at={T.pegas} x={820} y={580} color={WA}>
          Pegar
        </Label>
        <Sparks at={T.sigue} x={620} y={820} color={K.teal} n={14} dist={320} />
      </div>
      <Pop at={T.donde - 0.05} style={{ left: 540, top: 700, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 360, color: K.teal, textShadow: `0 0 50px ${K.teal}, 0 12px 0 #18122F`, transform: `rotate(${Math.sin(t * 4) * 6}deg)` }}>?</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 3. La ley europea de IA → Parlamento Europeo → hasta 15 millones de multa
const S3: React.FC = () => {
  const { t } = useT();
  const toMoney = ease(t, T.saltarsela - 0.15, 0.35);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toMoney * 0.85, transform: `translateY(${-toMoney * 160}px) scale(${1 - toMoney * 0.3})`, transformOrigin: "540px 400px" }}>
        <Photo at={T.exige - 0.05} src={ref("parlamento.jpg")} x={540} y={470} w={860} rot={-3} />
        <Pop at={T.europea - 0.1} style={{ left: 820, top: 860 }}>
          <div style={{ transform: `rotate(${8 + Math.sin(t * 2) * 3}deg)` }}>
            <EuFlag w={200} t={t} />
          </div>
        </Pop>
        <Label at={T.ley} x={260} y={940} dark size={40}>
          AI Act
        </Label>
      </div>
      {toMoney > 0 ? (
        <>
          <div style={{ position: "absolute", left: 540 - 300, top: 470, opacity: toMoney, transform: `translateY(${(1 - toMoney) * -400}px) rotate(${-8 + Math.sin(t * 1.5) * 3}deg)` }}>
            <Img src={ref("billetes_t.png")} style={{ width: 600, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.55))" }} />
          </div>
          {Array.from({ length: 10 }).map((_, i) => {
            const q = ((t - T.saltarsela) * 0.5 + rnd(i + 3)) % 1;
            return <div key={i} style={{ position: "absolute", left: rnd(i) * 1000, top: 300 + q * 900, width: 110, height: 56, borderRadius: 6, background: i % 2 ? "#e9b4a4" : "#b8d8f0", border: "4px solid #18122F", transform: `rotate(${q * 400 + i * 40}deg)`, opacity: toMoney * (1 - q) }} />;
          })}
          <BigNum at={T.quince} x={540} y={980} color={GOLD} size={150}>
            15 M€
          </BigNum>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. Re-gancho: OpenAI lo tenía en 2024 y lo guardó en un cajón; Claude, en todo el mundo
const S4: React.FC = () => {
  const { t } = useT();
  const shake = t > T.raro && t < T.raro + 0.4 ? Math.sin(t * 80) * 22 * (1 - (t - T.raro) / 0.4) : 0;
  const toDrawer = ease(t, T.dos - 0.2, 0.35);
  const close = ease(t, T.guardo, Math.max(0.5, T.cajon + 0.3 - T.guardo), Easing.inOut(Easing.cubic));
  const toClaude = ease(t, T.claude - 0.2, 0.35);
  const scared = ease(t, T.miedo, 0.3) * (1 - toClaude);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toDrawer }}>
        <Burst at={T.raro} x={540} y={720} color={GOLD} r={500} />
        <Pop at={T.pero} style={{ left: 540 - 200, top: 520 }}>
          <div style={{ width: 400, height: 400, borderRadius: 200, background: CREAM, border: "8px solid #18122F", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${GOLD}88`, transform: `rotate(${t * 30}deg)` }}>
            <Img src={staticFile("refs/busca/openai.png")} style={{ width: 280, height: 280 }} />
          </div>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 230, top: 520, opacity: toDrawer * (1 - toClaude), transform: `translateY(${(1 - toDrawer) * 200}px)` }}>
        <Drawer close={close} t={t} />
      </div>
      {/* miedo a perderte: un usuario que se va a otra app */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, opacity: scared }}>
        <svg width={1080} height={160} viewBox="0 0 1080 160">
          <circle cx={300 + 500 * ease(t, T.perderte, 0.6)} cy={70} r={34} fill={CREAM} stroke="#18122F" strokeWidth={6} />
          <path d={`M${300 + 500 * ease(t, T.perderte, 0.6)} 104 v40`} stroke={CREAM} strokeWidth={14} strokeLinecap="round" />
          <path d="M680 70 H860" stroke={RED} strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-t * 100} />
          <path d="M850 50 L880 70 L850 90 Z" fill={RED} />
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: toClaude }}>
        <div style={{ position: "absolute", left: 540 - 220, top: 470, transform: `scale(${0.7 + 0.3 * toClaude})` }}>
          <Globe size={440} t={t} />
        </div>
        <Pop at={T.claude} style={{ left: 600, top: 400 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: CREAM, border: "6px solid #18122F", borderRadius: 30, padding: "14px 26px", boxShadow: "0 20px 40px rgba(0,0,0,0.45)", transform: `rotate(${6 + Math.sin(t * 2) * 2}deg)` }}>
            <Img src={ref("claude.png")} style={{ width: 70, height: 70, transform: `rotate(${t * 40}deg)` }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#18122F" }}>Claude</div>
          </div>
        </Pop>
        <Sparks at={T.mundo} x={540} y={690} color={K.teal} n={16} dist={360} />
      </div>
    </AbsoluteFill>
  );
};

// 5. ¿Cómo firmas un texto sin tocar las letras? → palabra a palabra → duda: rápido, veloz, ágil
const OPTS = ["rápido", "veloz", "ágil"];
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const toWords = ease(t, T.escribe - 0.2, 0.35);
  const toDoubt = ease(t, T.duda - 0.15, 0.35);
  const words = ["La", "IA", "ha", "cambiado", "de", "forma", "…"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toWords }}>
        <Pop at={T.vale} style={{ left: 540, top: 700, transform: "translate(-50%,-50%)" }}>
          <div style={{ position: "relative", fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 150, color: CREAM, textShadow: `0 0 30px ${K.teal}88` }}>
            Aa
            <svg width={300} height={120} viewBox="0 0 300 120" style={{ position: "absolute", left: -40, top: 120 }}>
              <path d="M10 80 C60 10 90 110 140 50 S220 20 290 70" stroke={K.teal} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - ease(t, T.firmas, 0.6))} />
            </svg>
          </div>
        </Pop>
        <Label at={T.tocar} x={540} y={960} color={RED}>
          sin tocar
        </Label>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 470, display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", opacity: toWords * (1 - toDoubt * 0.7), transform: `translateY(${-toDoubt * 90}px)` }}>
        {words.map((w, i) => {
          const p = sp(T.palabra + i * 0.16, 220, 14);
          return (
            <div key={i} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#18122F", background: CREAM, borderRadius: 16, padding: "10px 22px", border: "5px solid #18122F", transform: `translateY(${(1 - p) * 80}px) scale(${p})`, opacity: clamp01(p * 2) }}>
              {w}
            </div>
          );
        })}
      </div>
      {OPTS.map((w, i) => {
        const p = sp(A(w.normalize("NFD").replace(/[̀-ͯ]/g, "")) - 0.1, 200, 12);
        const x = 220 + i * 320;
        return (
          <div key={w} style={{ position: "absolute", left: x - 140, top: 690 + Math.sin(t * 3 + i * 2) * 14, width: 280, height: 220, borderRadius: 28, background: "rgba(20,10,46,0.85)", border: `5px solid ${K.teal}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01(p * 2) * toDoubt, transform: `scale(${0.6 + 0.4 * p}) rotate(${(i - 1) * 6 + Math.sin(t * 2 + i) * 3}deg)`, boxShadow: `0 0 30px ${K.teal}55` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: CREAM }}>{w}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 6. Respuesta: una clave secreta elige "veloz"; una vez no dice nada; en 300 palabras sale el patrón (95 %)
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const keyIn = sp(T.clave - 0.1, 160, 13);
  const pick = ease(t, T.elige - 0.1, 0.4);
  const toGrid = ease(t, T.trescientas - 0.25, 0.4);
  const lit = clamp01((t - T.patron + 0.6) / 1.2);
  const pct = Math.round(95 * Easing.out(Easing.cubic)(clamp01((t - T.salta) / Math.max(0.5, T.noventa + 0.4 - T.salta))));
  const single = ease(t, T.sola - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toGrid }}>
        {OPTS.map((w, i) => {
          const chosen = i === 1;
          const x = 220 + i * 320;
          return (
            <div key={w} style={{ position: "absolute", left: x - 140, top: 690 - (chosen ? pick * 60 : 0), width: 280, height: 220, borderRadius: 28, background: chosen && pick > 0.5 ? K.teal : "rgba(20,10,46,0.85)", border: `5px solid ${chosen ? K.teal : "rgba(255,255,255,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: chosen ? 1 : 1 - pick * 0.6, transform: `scale(${chosen ? 1 + 0.12 * pick : 1 - 0.1 * pick}) rotate(${chosen ? 0 : (i - 1) * 6}deg)`, boxShadow: chosen ? `0 0 ${50 * pick}px ${K.teal}` : "none" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: chosen && pick > 0.5 ? "#0d2a33" : CREAM }}>{w}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 540 - 190 + (1 - keyIn) * 600, top: 440 + Math.sin(t * 2) * 10 + pick * 40, transform: `rotate(${-20 + 40 * pick}deg)`, opacity: clamp01(keyIn * 2) }}>
          <Key size={380} />
        </div>
        <Burst at={T.elige} x={540} y={760} color={K.teal} r={340} />
        <Pop at={T.sola} style={{ left: 540, top: 1000, transform: "translate(-50%,-50%)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: CREAM, background: "rgba(20,10,46,0.85)", borderRadius: 30, padding: "8px 26px", border: `3px solid ${CREAM}66`, opacity: single }}>
            1 vez = nada
          </div>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 90, top: 420, opacity: toGrid, transform: `scale(${0.85 + 0.15 * toGrid})`, transformOrigin: "450px 200px" }}>
        <Grid t={t} lit={lit} swap={0} />
      </div>
      <BigNum at={T.salta} x={540} y={1000} color={K.teal} size={150}>
        {pct} %
      </BigNum>
    </AbsoluteFill>
  );
};

// 7. Si cambias muchas palabras, se borra (95 % → 17 %)
const S7: React.FC = () => {
  const { t } = useT();
  const swap = clamp01((t - T.cambias) / Math.max(0.8, T.borra + 0.4 - T.cambias));
  const pct = Math.round(95 - 78 * Easing.inOut(Easing.cubic)(swap));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 500 }}>
        <Grid t={t} lit={1} swap={swap} />
      </div>
      <Abs style={{ left: 540, top: 1000, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: swap > 0.5 ? RED : K.teal, letterSpacing: -2, textShadow: `0 0 40px ${swap > 0.5 ? RED : K.teal}99, 0 8px 0 #18122F` }}>{pct} %</div>
      </Abs>
      <Label at={A("truco", 0, T.cambias - 0.6)} x={540} y={430} color={GOLD}>
        el truco
      </Label>
      <Label at={T.borra} x={540} y={1110} color={RED}>
        se borra
      </Label>
    </AbsoluteFill>
  );
};

// 8. ¿Te parece bien? → sí / no + comenta
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 140, top: 430, transform: `scale(0.85) rotate(-3deg)`, transformOrigin: "0 0", opacity: 0.9 }}>
        <ChatCard w={900} t={t} mark={1} />
      </div>
      {[
        { l: "Sí", c: K.teal, x: 330 },
        { l: "No", c: RED, x: 750 },
      ].map((b, i) => {
        const p = sp(T.firme - 0.1 + i * 0.12, 200, 12);
        const pulse = 1 + 0.05 * Math.sin(t * 6 + i * 3);
        return (
          <div key={b.l} style={{ position: "absolute", left: b.x - 150, top: 800, width: 300, height: 140, borderRadius: 70, background: b.c, border: "6px solid #18122F", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#18122F", transform: `scale(${p * pulse})`, opacity: clamp01(p * 2), boxShadow: `0 0 40px ${b.c}88` }}>
            {b.l}
          </div>
        );
      })}
      <Pop at={T.ia - 0.1} style={{ left: 540, top: 1020, transform: "translate(-50%,-50%)" }}>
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

// 9. Sígueme: perfil del canal con la mascota de avatar
const S9: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.62)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 0.75} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.sin - 0.2 },
  { C: S3, from: T.exige - 0.3 },
  { C: S4, from: T.pero - 0.2 },
  { C: S5, from: T.vale - 0.2 },
  { C: S6, from: T.ahi - 0.2 },
  { C: S7, from: T.eso - 0.2 },
  { C: S8, from: T.parece - 0.35 },
  { C: S9, from: T.sigueme - 0.25 },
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

export const FirmaReel: React.FC = () => {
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/firma.wav")} />}
    </AbsoluteFill>
  );
};
