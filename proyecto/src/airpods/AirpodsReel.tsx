// Vídeo: cómo los AirPods borran el ruido de un avión (2026-10-27). Recreación de un reel de referencia (DeY1g0PMFWe):
// presentador abajo (aquí la mascota), ilustración grande en el centro (motor, auricular, oído por dentro, el sonido
// como partículas doradas y el antirruido en azul) y arriba solo 1–3 palabras. POCA LETRA: lo que se cuenta se dibuja.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../airpods.timing.json";
import envJson from "../airpods.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

// A("palabra|alternativa", n): inicio de la n-ésima vez que se dice (n < 0 cuenta desde el final). `fb` si no aparece.
const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const GOLD = "#FFC24A";
const BLUE = "#3FA2FF";
const CREAM = "#FFF8EC";
const FLESH = ["#8a3f5c", "#5a2441"];

// ---------- fondo: atardecer morado → ámbar, bokeh, grano (nunca negro plano) ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const BOKEH = Array.from({ length: 24 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1600, r: 18 + rnd(i + 40) * 60, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #170c2e 0%, #2e1650 32%, #5d2560 58%, #a8464f 82%, #e08a45 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 520, top: 1350 - 520, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.5) 0%, rgba(255,140,90,0.15) 35%, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 140, top: 100 + Math.cos(t * 0.3) * 100, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1c 0%, transparent 60%)` }} />
      {/* cabina desenfocada: hileras de ventanillas cálidas al fondo */}
      <div style={{ position: "absolute", inset: 0, filter: "blur(10px)", opacity: 0.55 }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: -40 + i * 170 + Math.sin(t * 0.1) * 10, top: 1180, width: 90, height: 130, borderRadius: 45, background: "linear-gradient(180deg, #ffd59a, #f09a5a)", opacity: 0.55 }} />
        ))}
      </div>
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
            background: "radial-gradient(circle, rgba(255,214,150,0.32), transparent 70%)",
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + b.ph),
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, height: 620, background: "linear-gradient(180deg, transparent, rgba(255,160,100,0.22) 50%, rgba(50,15,45,0.6))" }} />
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
const GESTS: [string, G, number?][] = [
  ["tus", "point"],
  ["dónde|donde", "shrug"],
  ["porque", "explain"],
  ["revés|reves", "cheer"],
  ["sonido", "explain", 1],
  ["fuera", "point"],
  ["chip", "explain"],
  ["donde", "point", 1],
  ["antirruido", "cheer"],
  ["tímpano|timpano", "explain"],
  ["silencio", "idle"],
  ["copia", "shrug"],
  ["doscientas|200", "cheer"],
  ["borra", "point"],
  ["voz", "shrug"],
  ["almohadilla", "explain"],
  ["ajustes", "point"],
  ["mándaselo|mandaselo", "point"],
  ["sígueme|sigueme", "wave"],
];
const GT = GESTS.map(([w, g, n]) => ({ at: A(w, n ?? 0, -1), g })).filter((x) => x.at >= 0);
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.6;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(30,10,30,0.55), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["airpods", "motor", "avion", "ruido", "ningun", "reves", "encima", "aire", "timpano", "cientos", "microfono", "chip", "vuelta", "empuja", "tira", "fuerza", "antirruido", "anulan", "silencio", "perfecta", "dentro", "doscientas", "200", "voz", "rapido", "sellar", "prueba", "mandaselo", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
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
        const key = KEY.has(norm(w.w));
        const txt = w.w === "noticiasde.ia" ? w.w : w.w.replace(/[,.:;¿?¡!…]+/g, "");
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
              textShadow: said ? "0 0 30px rgba(255,180,90,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- aire: partículas desplazadas por la onda (oro = ruido, azul = antirruido) ----------
// g(x,t) y b(x,t) en 0..1: cuánto ruido y cuánto antirruido hay en cada punto. Donde g≈b, se anulan y quedan quietas.
type Amp = (x: number, t: number) => number;
const PTS = Array.from({ length: 2600 }).map((_, i) => [rnd(i * 3 + 1), rnd(i * 7 + 2), rnd(i * 11 + 5)]);
const Air: React.FC<{ x: number; y: number; w: number; h: number; g: Amp; b?: Amp; lambda?: number; speed?: number; amp?: number; density?: number; blur?: number }> = ({
  x, y, w, h, g, b = () => 0, lambda = 150, speed = 260, amp = 22, density = 1, blur = 0,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, w, h);
    const k = (Math.PI * 2) / lambda;
    const n = Math.floor(PTS.length * Math.min(1, (w * h * density) / 500000));
    for (let i = 0; i < n; i++) {
      const [rx, ry, rz] = PTS[i];
      const px = rx * w;
      const gx = g(x + px, t);
      const bx = b(x + px, t);
      const net = gx - bx;
      const ph = k * px - k * speed * t;
      const d = net * amp * Math.sin(ph);
      const comp = -net * Math.cos(ph); // >0 donde el aire se aprieta
      const xx = px + d;
      const yy = ry * h;
      const r = 1.6 + rz * 1.8;
      let col: string;
      let a: number;
      if (Math.abs(net) < 0.12) {
        col = "255,244,230";
        a = 0.28 + rz * 0.15;
      } else if (net > 0) {
        col = "255,194,74";
        a = 0.2 + 0.8 * clamp01(comp * 1.2) * Math.abs(net);
      } else {
        col = "63,162,255";
        a = 0.2 + 0.8 * clamp01(comp * 1.2) * Math.abs(net);
      }
      c.fillStyle = `rgba(${col},${a.toFixed(3)})`;
      c.beginPath();
      c.arc(xx, yy, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: x, top: y, filter: blur ? `blur(${blur}px)` : undefined }} />;
};

// ---------- oído por dentro: conducto, tímpano que vibra, huesecillos ----------
const EarCanal: React.FC<{ x0: number; x1: number; cy: number; half?: number; drum?: number; children?: React.ReactNode }> = ({ x0, x1, cy, half = 120, drum = 0, children }) => {
  const top = cy - half;
  const bot = cy + half;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="fleshT" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={FLESH[1]} />
            <stop offset="1" stopColor={FLESH[0]} />
          </linearGradient>
          <linearGradient id="fleshB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={FLESH[0]} />
            <stop offset="1" stopColor={FLESH[1]} />
          </linearGradient>
          <linearGradient id="canal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a1030" stopOpacity="0.55" />
            <stop offset="1" stopColor="#12061a" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <rect x={x0} y={top} width={x1 - x0 + 60} height={half * 2} fill="url(#canal)" />
        <path d={`M ${x0 - 40} ${top - 230} L ${x1 + 200} ${top - 230} L ${x1 + 200} ${top + 10} Q ${x1 - 40} ${top - 10} ${x0 + 120} ${top} Q ${x0 + 30} ${top} ${x0 - 40} ${top - 60} Z`} fill="url(#fleshT)" />
        <path d={`M ${x0 + 120} ${top} Q ${x1 - 40} ${top - 10} ${x1 + 200} ${top + 10}`} stroke="rgba(255,190,170,0.55)" strokeWidth={4} fill="none" />
        <path d={`M ${x0 - 40} ${bot + 230} L ${x1 + 200} ${bot + 230} L ${x1 + 200} ${bot - 10} Q ${x1 - 40} ${bot + 10} ${x0 + 120} ${bot} Q ${x0 + 30} ${bot} ${x0 - 40} ${bot + 60} Z`} fill="url(#fleshB)" />
        <path d={`M ${x0 + 120} ${bot} Q ${x1 - 40} ${bot + 10} ${x1 + 200} ${bot - 10}`} stroke="rgba(255,190,170,0.4)" strokeWidth={4} fill="none" />
        {/* tímpano */}
        <path d={`M ${x1} ${top + 4} Q ${x1 + 26 + drum} ${cy} ${x1} ${bot - 4}`} stroke={CREAM} strokeWidth={7} fill="none" style={{ filter: "drop-shadow(0 0 10px rgba(255,220,180,0.7))" }} />
        {/* huesecillos */}
        <g transform={`translate(${x1 + 40 + drum * 0.6}, ${cy - 60})`} fill="#f3e6d0" stroke="#3a2030" strokeWidth={3}>
          <path d="M0 0 q 30 -40 60 -10 q 10 20 -10 30 l -10 60 q -10 10 -20 0 z" />
          <path d="M60 20 q 40 -10 60 20 l 0 40 q -20 10 -40 -5 z" />
        </g>
      </svg>
      {children}
    </>
  );
};

// ---------- auricular (tipo AirPods Pro), entero o en corte ----------
const Earbud: React.FC<{ x: number; y: number; s?: number; cut?: number; rot?: number; hot?: ("out" | "in" | "chip" | "spk")[]; tip?: number; style?: React.CSSProperties }> = ({
  x, y, s = 1, cut = 0, rot = 0, hot = [], tip = 1, style,
}) => {
  const { t } = useT();
  const pulse = 0.5 + 0.5 * Math.sin(t * 8);
  const shell = 1 - cut * 0.78;
  const ring = (cx: number, cy: number, on: boolean) =>
    on ? (
      <g>
        <circle cx={cx} cy={cy} r={26 + pulse * 14} fill="none" stroke={K.teal} strokeWidth={4} opacity={0.9 - pulse * 0.5} />
        <circle cx={cx} cy={cy} r={18} fill="none" stroke={K.teal} strokeWidth={4} />
      </g>
    ) : null;
  return (
    <svg width={460} height={460} viewBox="0 0 460 460" style={{ position: "absolute", left: x - 230 * s, top: y - 230 * s, width: 460 * s, height: 460 * s, transform: `rotate(${rot}deg)`, overflow: "visible", ...style }}>
      <defs>
        <radialGradient id="bud" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#eceaf0" />
          <stop offset="1" stopColor="#b9b5c4" />
        </radialGradient>
        <linearGradient id="stem" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d5d2dc" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c4c0cc" />
        </linearGradient>
        <radialGradient id="tipg" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#f6f5f8" />
          <stop offset="1" stopColor="#a9a6b3" />
        </radialGradient>
      </defs>
      <g style={{ filter: "drop-shadow(0 24px 30px rgba(20,5,30,0.55))" }}>
        {/* tallo */}
        <path d="M 120 210 L 70 420 Q 68 440 92 444 L 118 446 Q 138 446 142 426 L 190 230 Z" fill="url(#stem)" stroke="#2b2236" strokeWidth={4} opacity={shell} />
        <rect x={86} y={392} width={34} height={44} rx={8} fill="#3a3344" opacity={shell} transform="rotate(13 103 414)" />
        {/* almohadilla */}
        <ellipse cx={330 + (tip - 1) * 8} cy={170} rx={72 * (0.9 + 0.1 * tip)} ry={86 * tip} fill="url(#tipg)" stroke="#2b2236" strokeWidth={4} opacity={0.35 + shell * 0.65} />
        {/* cabeza */}
        <ellipse cx={200} cy={170} rx={135} ry={118} fill="url(#bud)" stroke="#2b2236" strokeWidth={5} opacity={shell} />
        {/* rejilla del micrófono exterior */}
        <rect x={110} y={68} width={60} height={22} rx={11} fill="#2f2a38" opacity={shell} transform="rotate(-24 140 79)" />
        {cut > 0.02 ? (
          <g opacity={cut}>
            <ellipse cx={200} cy={170} rx={135} ry={118} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
            <ellipse cx={330} cy={170} rx={72} ry={86} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
            <path d="M 120 210 L 70 420 Q 68 440 92 444 L 118 446 Q 138 446 142 426 L 190 230" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
            {/* micro de fuera */}
            <rect x={118} y={70} width={40} height={24} rx={6} fill="#585066" stroke="#fff" strokeWidth={2} transform="rotate(-24 138 82)" />
            {/* chip */}
            <rect x={150} y={130} width={70} height={70} rx={10} fill="#c8962e" stroke="#ffe3a0" strokeWidth={3} />
            {Array.from({ length: 4 }).map((_, i) => (
              <rect key={i} x={158 + i * 15} y={140} width={8} height={50} rx={2} fill="#7a5512" />
            ))}
            {/* altavoz */}
            <circle cx={272} cy={170} r={60} fill="#d8d3e6" stroke="#fff" strokeWidth={3} />
            <circle cx={272} cy={170} r={42} fill="#efe9ff" stroke="#9c94b6" strokeWidth={3} />
            <circle cx={272} cy={170} r={16} fill="#b5aecd" />
            {/* micro de dentro */}
            <rect x={300} y={92} width={34} height={20} rx={5} fill="#585066" stroke="#fff" strokeWidth={2} transform="rotate(30 317 102)" />
            {/* cables */}
            <path d="M 160 95 Q 160 120 175 130 M 220 165 L 230 165 M 220 150 Q 300 110 312 104" stroke={GOLD} strokeWidth={3} fill="none" />
            {ring(138, 82, hot.includes("out"))}
            {ring(185, 165, hot.includes("chip"))}
            {ring(272, 170, hot.includes("spk"))}
            {ring(317, 102, hot.includes("in"))}
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// ---------- ventanilla con el motor ----------
const PlaneWindow: React.FC<{ x: number; y: number; s?: number; rings?: number }> = ({ x, y, s = 1, rings = 1 }) => {
  const { t } = useT();
  return (
    <>
      <svg width={300} height={400} viewBox="0 0 300 400" style={{ position: "absolute", left: x - 150 * s, top: y - 200 * s, width: 300 * s, height: 400 * s, overflow: "visible" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6fa7e6" />
            <stop offset="0.6" stopColor="#bcd8f2" />
            <stop offset="1" stopColor="#f3c99a" />
          </linearGradient>
          <clipPath id="win">
            <rect x={45} y={50} width={210} height={300} rx={100} />
          </clipPath>
        </defs>
        <rect x={10} y={10} width={280} height={380} rx={135} fill="#e9e4ee" stroke="#2b2236" strokeWidth={5} />
        <rect x={32} y={36} width={236} height={328} rx={115} fill="#bdb6c8" />
        <g clipPath="url(#win)">
          <rect x={45} y={50} width={210} height={300} fill="url(#sky)" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={((i * 120 - t * 30) % 360) + 300 - 120} cy={300 + i * 14} rx={90} ry={22} fill="rgba(255,255,255,0.85)" />
          ))}
          {/* ala y motor */}
          <path d="M 45 250 L 255 205 L 255 228 L 45 290 Z" fill="#cfd3dc" />
          <ellipse cx={140} cy={262} rx={64} ry={46} fill="#e4e7ee" stroke="#5a5f70" strokeWidth={3} />
          <ellipse cx={112} cy={262} rx={30} ry={40} fill="#2b2f3a" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = t * 14 + (i * Math.PI) / 4;
            return <line key={i} x1={112} y1={262} x2={112 + Math.cos(a) * 26} y2={262 + Math.sin(a) * 36} stroke="#8a90a2" strokeWidth={4} />;
          })}
        </g>
      </svg>
      {rings > 0
        ? [0, 1, 2, 3].map((i) => {
            const ph = ((t * 0.9 + i / 4) % 1);
            const r = 60 + ph * 320;
            return (
              <div
                key={i}
                style={{ position: "absolute", left: x - 10 * s - r, top: y + 60 * s - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `5px dotted ${GOLD}`, opacity: rings * (1 - ph) * 0.8 }}
              />
            );
          })
        : null}
    </>
  );
};

// ---------- línea de onda (oro, azul o la suma) ----------
const WaveLine: React.FC<{ x: number; y: number; w: number; amp: number; color: string; lambda?: number; speed?: number; flip?: number; jag?: number; lag?: number; draw?: number; width?: number }> = ({
  x, y, w, amp, color, lambda = 170, speed = 1.2, flip = 1, jag = 0, lag = 0, draw = 1, width = 7,
}) => {
  const { t } = useT();
  const pts: string[] = [];
  const n = 120;
  for (let i = 0; i <= n * draw; i++) {
    const px = (i / n) * w;
    const ph = (px / lambda) * Math.PI * 2 - t * speed * Math.PI * 2 + lag;
    let v = Math.sin(ph);
    if (jag) v = (1 - jag) * v + jag * (0.6 * Math.sin(ph * 3.3 + Math.sin(t * 7) * 2) + 0.4 * Math.sin(ph * 7.1 - t * 5));
    pts.push(`${(x + px).toFixed(1)},${(y - v * amp * flip).toFixed(1)}`);
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
    </svg>
  );
};

const Label: React.FC<{ x: number; y: number; children: React.ReactNode; at: number; color?: string; lx?: number; ly?: number }> = ({ x, y, children, at, color = CREAM, lx, ly }) => {
  const { t } = useT();
  const o = ease(t, at, 0.25);
  return (
    <>
      {lx !== undefined && ly !== undefined ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
          <line x1={x} y1={y + 16} x2={lx} y2={ly} stroke={color} strokeWidth={2} />
          <circle cx={lx} cy={ly} r={5} fill={color} />
        </svg>
      ) : null}
      <Abs style={{ left: x - 200, width: 400, top: y - 20, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: 1, color, opacity: o, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>{children}</Abs>
    </>
  );
};

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};

// ---------- escenas (zona de la ilustración: y≈400–1080) ----------
const T = {
  apagar: A("apagar"),
  donde: A("dónde|donde"),
  ningun: A("ningún|ningun"),
  porque: A("porque"),
  encima: A("encima"),
  reves: A("revés|reves"),
  sonido2: A("sonido", 1),
  cientos: A("cientos"),
  fuera: A("fuera"),
  oye: A("oye"),
  chip: A("chip"),
  vuelta: A("vuelta"),
  donde2: A("donde", 1),
  tira: A("tira", 1),
  fuerza: A("fuerza"),
  antirruido: A("antirruido"),
  chocan: A("chocan"),
  anulan: A("anulan"),
  timpano: A("tímpano|timpano", 1),
  silencio: A("silencio"),
  copia: A("copia"),
  dentro: A("dentro", 1),
  corrige: A("corrige"),
  primeros: A("primeros"),
  doscientas: A("doscientas|200"),
  borra: A("borra"),
  persona: A("persona"),
  zumbido: A("zumbido"),
  voz: A("voz"),
  almohadilla: A("almohadilla"),
  sellar: A("sellar"),
  ajustes: A("ajustes"),
  prueba: A("prueba"),
  mandaselo: A("mándaselo|mandaselo"),
  quita: A("quita"),
  sigueme: A("sígueme|sigueme"),
};
const step = (x: number, edge: number, soft = 40) => clamp01((x - edge) / soft + 0.5);

// 1. Gancho: motor → auricular → oído. El ruido llega... y a partir de "apagar" el oído se queda en silencio
const S1: React.FC = () => {
  const { t } = useT();
  const front = 160 + t * 520;
  const cancel = ease(t, T.apagar + 0.2, 0.7);
  return (
    <AbsoluteFill>
      <EarCanal x0={560} x1={960} cy={760} drum={8 * (1 - cancel) * Math.sin(t * 18)}>
        <Air x={0} y={500} w={1080} h={520} g={(x) => step(front, x, 80) * (x > 600 ? 1 - cancel : 1)} density={1.2} />
      </EarCanal>
      <PlaneWindow x={170} y={720} s={0.95} />
      <Earbud x={560} y={720} s={0.95} />
      <Label x={180} y={470} at={0.6}>MOTOR</Label>
      <Label x={930} y={1000} at={0.9}>TÍMPANO</Label>
    </AbsoluteFill>
  );
};

// 2. ¿A dónde se va? Un "?" grande que se deshace en nada
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.donde, 160, 12);
  const gone = ease(t, T.ningun, 0.6);
  return (
    <AbsoluteFill>
      <Air x={0} y={480} w={1080} h={560} g={() => 0.9 * (1 - gone)} density={0.9} blur={1} />
      <Earbud x={330} y={760} s={0.9} rot={-8} />
      <Abs style={{ left: 640, top: 520, fontFamily: SANS, fontWeight: 900, fontSize: 340, color: GOLD, textShadow: `0 0 60px ${GOLD}`, opacity: p * (1 - gone), transform: `scale(${0.6 + 0.4 * p}) rotate(${8 - gone * 20}deg)`, filter: gone > 0.02 ? `blur(${gone * 20}px)` : undefined }}>?</Abs>
      <Sparks at={T.ningun} x={760} y={720} color={GOLD} n={16} />
    </AbsoluteFill>
  );
};

// 3. No lo quitan: le suman la onda al revés. Oro + azul = línea plana
const S3: React.FC = () => {
  const { t } = useT();
  const blue = ease(t, T.encima, 0.5);
  const flip = 1 - 2 * ease(t, T.reves - 0.1, 0.5);
  const sum = ease(t, T.reves + 0.4, 0.4);
  return (
    <AbsoluteFill>
      <WaveLine x={90} y={560} w={900} amp={70} color={GOLD} />
      {blue > 0.01 ? (
        <Abs style={{ opacity: blue, top: 0, left: 0, right: 0, bottom: 0 }}>
          <WaveLine x={90} y={760} w={900} amp={70} color={BLUE} flip={flip} />
        </Abs>
      ) : null}
      {sum > 0.01 ? (
        <Abs style={{ opacity: sum, top: 0, left: 0, right: 0, bottom: 0 }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <line x1={90} y1={960} x2={990} y2={960} stroke={CREAM} strokeWidth={7} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #fff)" }} />
            <text x={50} y={980} fill={CREAM} fontSize={56} fontFamily={SANS} fontWeight={900}>=</text>
            <text x={50} y={780} fill={CREAM} fontSize={56} fontFamily={SANS} fontWeight={900}>+</text>
          </svg>
        </Abs>
      ) : null}
      <Burst at={T.reves + 0.4} x={540} y={960} color={CREAM} r={300} />
    </AbsoluteFill>
  );
};

// 4. El sonido es aire que empuja y tira del tímpano, cientos de veces por segundo
const S4: React.FC = () => {
  const { t } = useT();
  const fast = 1 + 2 * ease(t, T.cientos, 0.6);
  const ph = t * 4 * fast;
  const k = (Math.PI * 2) / 150;
  const drumD = 14 * Math.sin(k * 880 - ph * Math.PI * 0.5);
  return (
    <AbsoluteFill>
      <EarCanal x0={60} x1={880} cy={740} half={150} drum={drumD}>
        <Air x={60} y={590} w={830} h={300} g={() => 1} speed={150 * fast} density={1.6} />
      </EarCanal>
      <Label x={190} y={540} at={T.sonido2 + 0.3}>AIRE</Label>
      <Label x={880} y={980} at={T.sonido2 + 0.8}>TÍMPANO</Label>
      {/* 1 segundo lleno de pulsos */}
      <Abs style={{ left: 140, top: 1010, width: 800, height: 40, opacity: ease(t, T.cientos - 0.1, 0.3) }}>
        {Array.from({ length: 60 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: i * 13.3, top: 0, width: 5, height: 40, borderRadius: 3, background: GOLD, opacity: clamp01((t - T.cientos) * 3 - i / 20), boxShadow: `0 0 8px ${GOLD}` }} />
        ))}
      </Abs>
      <Label x={540} y={1080} at={T.cientos + 0.3}>1 SEGUNDO</Label>
    </AbsoluteFill>
  );
};

// 5. Micrófono de fuera: oye el motor antes de que llegue al oído
const S5: React.FC = () => {
  const { t } = useT();
  const cut = ease(t, T.fuera + 0.1, 0.5);
  const front = 0 + (t - T.oye) * 700;
  return (
    <AbsoluteFill>
      <Air x={0} y={440} w={1080} h={640} g={(x) => step(front, x, 60) * (x < 560 ? 1 : 0.15)} density={1} />
      <Earbud x={600} y={760} s={1.45} cut={cut} hot={["out"]} />
      <Label x={330} y={490} at={T.fuera + 0.6} lx={470} ly={612}>MICRÓFONO</Label>
    </AbsoluteFill>
  );
};

// 6. El chip le da la vuelta a la onda: donde el motor empuja, el altavoz tira
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.chip - 0.1, 150, 14);
  const f = ease(t, T.vuelta, 0.6, Easing.inOut(Easing.cubic));
  const flip = 1 - 2 * f;
  const color = f < 0.5 ? GOLD : BLUE;
  const arrows = ease(t, T.donde2, 0.3);
  const pull = ease(t, T.tira, 0.3);
  const same = T.fuerza;
  const len = 230;
  return (
    <AbsoluteFill>
      <Abs style={{ left: 190, top: 450, width: 700, height: 380, transform: `scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 2) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 48, background: "linear-gradient(160deg, #e2b153, #9a6a1c)", border: "6px solid #ffe2a0", boxShadow: "0 40px 80px rgba(20,5,30,0.6), 0 0 80px rgba(255,190,80,0.35)" }} />
        <div style={{ position: "absolute", inset: 30, borderRadius: 30, background: "#1b1424", boxShadow: "inset 0 0 40px rgba(0,0,0,0.8)" }} />
        {Array.from({ length: 9 }).map((_, i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 60 + i * 70, top: -26, width: 18, height: 26, background: "#d9a94a", borderRadius: 4 }} />
            <div style={{ position: "absolute", left: 60 + i * 70, bottom: -26, width: 18, height: 26, background: "#d9a94a", borderRadius: 4 }} />
          </React.Fragment>
        ))}
      </Abs>
      {p > 0.3 ? <WaveLine x={260} y={640} w={560} amp={90 * p} color={color} flip={flip} speed={0.8} /> : null}
      {arrows > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <g opacity={arrows}>
            <line x1={540 - len * arrows} y1={930} x2={540} y2={930} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
            <polygon points="560,930 520,905 520,955" fill={GOLD} />
          </g>
          <g opacity={pull}>
            <line x1={560} y1={1010} x2={560 + len * pull} y2={1010} stroke={BLUE} strokeWidth={14} strokeLinecap="round" />
            <polygon points="540,1010 580,985 580,1035" fill={BLUE} />
          </g>
          {t > same ? (
            <g opacity={ease(t, same, 0.3)}>
              <line x1={310} y1={1050} x2={310} y2={1065} stroke={CREAM} strokeWidth={4} />
              <line x1={310} y1={1058} x2={790} y2={1058} stroke={CREAM} strokeWidth={3} strokeDasharray="10 8" />
              <line x1={790} y1={1050} x2={790} y2={1065} stroke={CREAM} strokeWidth={4} />
            </g>
          ) : null}
        </svg>
      ) : null}
      <Label x={540} y={1110} at={T.fuerza + 0.1}>MISMA FUERZA</Label>
    </AbsoluteFill>
  );
};

// 7. Antirruido: el oro entra desde fuera, el azul sale del altavoz y en el oído se anulan
const S7: React.FC = () => {
  const { t } = useT();
  const blueFront = 330 + (t - T.antirruido) * 600;
  const settle = ease(t, T.anulan, 0.8);
  return (
    <AbsoluteFill>
      <EarCanal x0={330} x1={960} cy={760} drum={6 * (1 - settle) * Math.sin(t * 18)}>
        <Air
          x={0}
          y={560}
          w={1060}
          h={400}
          g={() => 1}
          b={(x) => (x > 330 ? step(blueFront, x, 80) * (0.55 + 0.45 * settle) : 0)}
          density={1.4}
        />
      </EarCanal>
      <Earbud x={280} y={760} s={0.95} cut={0.7} hot={["spk"]} />
      <Label x={700} y={540} at={T.antirruido + 0.2} color={BLUE}>ANTIRRUIDO</Label>
    </AbsoluteFill>
  );
};

// 8. El tímpano casi no se mueve: silencio
const S8: React.FC = () => {
  const { t } = useT();
  const calm = ease(t, T.timpano, 0.6);
  const dim = ease(t, T.silencio, 0.6);
  return (
    <AbsoluteFill style={{ filter: dim > 0.01 ? `brightness(${1 - dim * 0.25})` : undefined }}>
      <EarCanal x0={-100} x1={700} cy={740} half={170} drum={10 * (1 - calm) * Math.sin(t * 16)}>
        <Air x={0} y={570} w={720} h={340} g={() => 1 - calm} density={1.6} />
      </EarCanal>
      <WaveLine x={160} y={1060} w={760} amp={36 * (1 - calm)} color={CREAM} width={5} />
      <Pop at={T.silencio} style={{ left: 760, top: 470 }}>
        <svg width={170} height={170} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill="rgba(20,211,214,0.18)" stroke={K.teal} strokeWidth={4} />
          <path d="M28 40 h12 l14 -12 v44 l-14 -12 h-12 z" fill={CREAM} />
          <path d="M64 40 l14 20 M78 40 l-14 20" stroke={CREAM} strokeWidth={5} strokeLinecap="round" />
        </svg>
      </Pop>
    </AbsoluteFill>
  );
};

// 9. Segundo micrófono por dentro, que corrige lo que sobra… 200 veces por segundo
const S9: React.FC = () => {
  const { t } = useT();
  const big = ease(t, T.doscientas - 0.2, 0.4);
  const n = Math.round(200 * ease(t, T.doscientas - 0.1, 0.9, Easing.out(Easing.quad)));
  const fix = ease(t, T.corrige, 0.5);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - big * 0.65, filter: big > 0.01 ? `blur(${big * 8}px)` : undefined }}>
        <Air x={560} y={600} w={520} h={320} g={(x) => 0.35 * (1 - fix) * (0.7 + 0.3 * Math.sin(x * 0.02 + t * 3))} density={1.4} />
        <Earbud x={420} y={760} s={1.45} cut={1} hot={["in"]} />
        <Label x={820} y={510} at={T.dentro + 0.1} lx={588} ly={610}>2º MICRÓFONO</Label>
      </Abs>
      {big > 0.01 ? (
        <Abs style={{ left: 0, right: 0, top: 520, textAlign: "center", opacity: big, transform: `scale(${0.8 + 0.2 * big})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 280, lineHeight: 1, color: CREAM, textShadow: `0 0 50px ${K.teal}, 0 10px 30px rgba(0,0,0,0.6)` }}>{n}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: K.teal, letterSpacing: 2, marginTop: 10 }}>VECES / SEGUNDO</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "rgba(255,248,236,0.6)", marginTop: 24 }}>AirPods Pro · 2019</div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. Motor (grave y constante) se borra; una voz cambia demasiado rápido
const Face: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const sp = useSp();
  const p = sp(at, 160, 13);
  return (
    <svg width={130} height={130} viewBox="0 0 100 100" style={{ position: "absolute", left: x - 65, top: y - 65, transform: `scale(${p})` }}>
      <circle cx={50} cy={50} r={46} fill="#ffd9b0" stroke="#2b2236" strokeWidth={5} />
      <path d="M8 44 Q 12 6 50 6 Q 88 6 92 44 Q 70 26 50 30 Q 30 26 8 44 Z" fill="#3b2418" />
      <circle cx={36} cy={52} r={5} fill="#2b2236" />
      <circle cx={64} cy={52} r={5} fill="#2b2236" />
      <ellipse cx={50} cy={74} rx={12} ry={8} fill="#7a2c38" />
    </svg>
  );
};
const S10: React.FC = () => {
  const { t } = useT();
  const blue1 = ease(t, T.borra + 0.3, 0.5);
  const row2 = ease(t, T.persona - 0.1, 0.4);
  const hl = ease(t, T.voz, 0.3);
  const ok = ease(t, T.zumbido, 0.4);
  return (
    <AbsoluteFill>
      <PlaneWindow x={150} y={600} s={0.5} rings={0} />
      <WaveLine x={260} y={600} w={700} amp={60} color={GOLD} lambda={260} speed={0.6} />
      <Abs style={{ inset: 0, opacity: blue1 * (1 - ok * 0.7) }}>
        <WaveLine x={260} y={600} w={700} amp={60} color={BLUE} lambda={260} speed={0.6} flip={-1} width={5} />
      </Abs>
      <Pop at={T.zumbido + 0.2} style={{ left: 900, top: 470 }}>
        <svg width={90} height={90} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={44} fill={K.green} />
          <path d="M28 52 l15 15 l30 -32" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Pop>
      {row2 > 0.01 ? (
        <Abs style={{ inset: 0, opacity: row2 }}>
          <Face x={150} y={930} at={T.persona - 0.1} />
          <WaveLine x={260} y={930} w={700} amp={60} color={GOLD} lambda={120} speed={1.6} jag={0.8} width={6} />
          <Abs style={{ inset: 0, opacity: 0.8 }}>
            <WaveLine x={260} y={930} w={700} amp={60} color={BLUE} lambda={120} speed={1.6} jag={0.8} flip={-1} lag={1.7} width={4} />
          </Abs>
          <Abs style={{ left: 240, top: 840, width: 740, height: 180, borderRadius: 30, boxShadow: `inset 0 0 0 4px ${K.red}`, opacity: hl }} />
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 11. La almohadilla tiene que sellar: si no, el ruido se cuela. Luego, la prueba en el iPhone
const Phone: React.FC<{ at: number; tap: number }> = ({ at, tap }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 150, 15);
  const tapped = t > tap;
  const row = (label: string, k: number, extra?: React.ReactNode, hl = false) => (
    <div key={k} style={{ height: 76, borderRadius: 18, background: hl ? (tapped ? "rgba(20,211,214,0.35)" : "rgba(47,123,255,0.22)") : "#1f2230", marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", fontFamily: SANS, fontWeight: 700, fontSize: 22, color: hl ? CREAM : "rgba(255,255,255,0.75)", boxShadow: hl ? `inset 0 0 0 3px ${tapped ? K.teal : K.blue}` : "none" }}>
      {label}
      {extra}
    </div>
  );
  return (
    <Abs style={{ left: 540 - 230, top: 400, transform: `translateY(${(1 - p) * 600}px) scale(0.95)`, transformOrigin: "top center" }}>
      <div style={{ width: 460, height: 720, borderRadius: 64, background: "#0d0f16", border: "12px solid #2a2e3a", boxShadow: `0 50px 120px rgba(10,0,20,0.7), 0 0 80px ${K.teal}33`, padding: "60px 28px", boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ width: 120, height: 30, borderRadius: 15, background: "#000", margin: "-36px auto 30px" }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: CREAM, marginBottom: 24 }}>AirPods Pro</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 70, borderRadius: 16, background: i === 2 ? K.blue : "#1f2230" }} />
          ))}
        </div>
        {row("", 1)}
        {row("Prueba de almohadillas", 2, <span style={{ fontSize: 30 }}>›</span>, true)}
        {row("", 3)}
        {row("", 4)}
      </div>
      <div style={{ position: "absolute", left: 300, top: 360, width: 70, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.85)", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", opacity: t > tap - 0.4 && t < tap + 0.5 ? 1 : 0, transform: `scale(${t > tap - 0.05 && t < tap + 0.15 ? 0.8 : 1})` }} />
    </Abs>
  );
};
const S11: React.FC = () => {
  const { t } = useT();
  const seal = ease(t, T.sellar, 0.5);
  const phone = ease(t, T.ajustes - 0.2, 0.4);
  const tipY = 760;
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - phone, filter: phone > 0.01 ? `blur(${phone * 10}px)` : undefined }}>
        <EarCanal x0={430} x1={980} cy={760} half={115}>
          {/* fuga alrededor de la almohadilla mientras no sella */}
          <Air x={430} y={645} w={560} h={70} g={() => 1 - seal} density={1.5} />
          <Air x={430} y={805} w={560} h={70} g={() => 1 - seal} density={1.5} />
          <Air x={0} y={500} w={430} h={520} g={() => 1} density={1} />
        </EarCanal>
        <Earbud x={400} y={tipY} s={1.1} tip={0.82 + 0.25 * seal} />
        {seal > 0.5 ? <Sparks at={T.sellar + 0.2} x={560} y={760} color={K.teal} n={12} dist={200} /> : null}
      </Abs>
      {phone > 0.01 ? <Phone at={T.ajustes - 0.2} tap={T.prueba + 0.3} /> : null}
    </AbsoluteFill>
  );
};

// 12. Mándaselo: hoja de compartir de Instagram
const PEOPLE = ["#ff8a65", "#4fc3f7", "#ba68c8", "#81c784", "#ffd54f"];
const S12: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.mandaselo - 0.2, 150, 15);
  const pick = T.mandaselo + 0.5;
  const sent = T.quita + 0.4;
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 0.6, filter: "blur(6px)" }}>
        <PlaneWindow x={250} y={700} s={0.9} />
        <Earbud x={720} y={720} s={0.9} />
      </Abs>
      <Abs style={{ left: 60, width: 960, top: 520, transform: `translateY(${(1 - p) * 700}px)` }}>
        <div style={{ borderRadius: 44, background: "#1a1c25", padding: "26px 36px 36px", boxShadow: "0 -20px 80px rgba(0,0,0,0.6)" }}>
          <div style={{ width: 90, height: 8, borderRadius: 4, background: "#444", margin: "0 auto 30px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 34 }}>
            {PEOPLE.map((c, i) => {
              const sel = i === 2 && t > pick;
              return (
                <div key={i} style={{ position: "relative", width: 150, height: 150, borderRadius: 75, background: `radial-gradient(circle at 40% 35%, ${c}, #2a1f36)`, boxShadow: sel ? `0 0 0 6px ${K.blue}` : "none", transform: `scale(${sel ? 1.08 : 1})` }}>
                  <svg width={150} height={150} viewBox="0 0 100 100" style={{ position: "absolute" }}>
                    <circle cx={50} cy={40} r={16} fill="rgba(255,255,255,0.85)" />
                    <path d="M20 86 Q 50 50 80 86 Z" fill="rgba(255,255,255,0.85)" />
                  </svg>
                  {sel ? (
                    <svg width={50} height={50} viewBox="0 0 100 100" style={{ position: "absolute", right: -4, bottom: -4 }}>
                      <circle cx={50} cy={50} r={46} fill={K.blue} stroke="#1a1c25" strokeWidth={8} />
                      <path d="M28 52 l15 15 l30 -32" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div style={{ height: 96, borderRadius: 22, background: t > sent ? "#2c2f3a" : K.blue, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: CREAM, opacity: t > pick ? 1 : 0.4, transform: `scale(${t > sent - 0.08 && t < sent + 0.12 ? 0.95 : 1})` }}>
            {t > sent ? "Enviado" : "Enviar"}
          </div>
        </div>
      </Abs>
      <Burst at={sent} x={540} y={900} color={K.blue} r={300} />
    </AbsoluteFill>
  );
};

// 13. Sígueme: perfil del canal con la mascota de avatar
const S13: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.9} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.donde - 0.25 },
  { C: S3, from: T.porque - 0.15 },
  { C: S4, from: T.sonido2 - 0.3 },
  { C: S5, from: T.fuera - 0.4 },
  { C: S6, from: T.chip - 0.4 },
  { C: S7, from: T.antirruido - 0.6 },
  { C: S8, from: T.timpano - 0.3 },
  { C: S9, from: T.copia - 0.4 },
  { C: S10, from: T.borra - 0.4 },
  { C: S11, from: T.almohadilla - 0.4 },
  { C: S12, from: T.mandaselo - 0.3 },
  { C: S13, from: T.sigueme - 0.3 },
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

export const AirpodsReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#170c2e" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,25,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,200,140,${flash * 0.16})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/airpods.wav")} />}
    </AbsoluteFill>
  );
};
