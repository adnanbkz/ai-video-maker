// Vídeo: cómo sabe tu móvil el % de batería (2026-10-27). Recreación de un reel de referencia (De4FOzuyrBM):
// batería LiPo con volumen, multímetro, la curva de descarga con su meseta plana, la caída al pedir potencia y el
// chip medidor de carga sobre una placa roja. Mascota presentadora abajo, 1–3 palabras arriba. POCA LETRA.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../bateria.timing.json";
import envJson from "../bateria.env.json";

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
const PINK = "#FF5A7A";
const RED = "#E8333F";
const GOLD = "#FFC24A";
const GREEN = "#4BE08A";

// ---------- fondo: atardecer morado → ámbar con un toque rojo eléctrico, bokeh, grano ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const BOKEH = Array.from({ length: 24 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1600, r: 18 + rnd(i + 40) * 60, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160b2c 0%, #2c1450 30%, #5a2260 56%, #a63f52 80%, #e2884a 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 520, top: 1350 - 520, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.5) 0%, rgba(255,140,90,0.15) 35%, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 140, top: 100 + Math.cos(t * 0.3) * 100, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${PINK}18 0%, transparent 60%)` }} />
      {/* ciudad desenfocada con ventanas cálidas */}
      <div style={{ position: "absolute", inset: 0, filter: "blur(9px)", opacity: 0.6 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const h = 260 + rnd(i + 11) * 300;
          return (
            <div key={i} style={{ position: "absolute", left: -30 + i * 125, top: 1420 - h, width: 110, height: h + 400, background: "linear-gradient(180deg, #3a1a4a, #24102f)" }}>
              {Array.from({ length: 10 }).map((__, k) => (
                <div key={k} style={{ position: "absolute", left: 16 + (k % 3) * 30, top: 20 + Math.floor(k / 3) * 46, width: 16, height: 24, background: rnd(i * 13 + k) > 0.45 ? "#ffcf87" : "transparent", opacity: 0.8 }} />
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

// ---------- anclas ----------
const T = {
  sabe1: A("sabe", 1),
  adivina: A("adivina"),
  dentro: A("dentro"),
  litio: A("litio"),
  medidor: A("medidor"),
  unico: A("único|unico"),
  voltaje: A("voltaje"),
  llena: A("llena"),
  vacia: A("vacía|vacia"),
  entonces: A("entonces"),
  pues: A("raro"),
  descarga: A("descarga"),
  plano: A("plano"),
  cincuenta: A("50|cincuenta"),
  ochenta: A("80|ochenta"),
  mismo: A("mismo"),
  potencia: A("potencia"),
  jugando: A("jugando"),
  cae: A("cae"),
  parece: A("parece"),
  chip: A("chip"),
  medidor2: A("medidor", 1),
  modelo: A("modelo"),
  vigila: A("vigila"),
  calcula: A("calcula"),
  gasta: A("gasta"),
  salta: A("salta"),
  cinco: A("5|cinco"),
  fallo: A("falló|fallo"),
  pasado: A("pasado"),
  comentarios: A("comentarios"),
  sigueme: A("sígueme|sigueme"),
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
  { at: T.sabe1, g: "shrug" },
  { at: T.dentro, g: "explain" },
  { at: T.medidor, g: "shrug" },
  { at: T.voltaje, g: "point" },
  { at: T.entonces, g: "explain" },
  { at: T.pues, g: "shrug" },
  { at: T.plano, g: "point" },
  { at: T.mismo, g: "shrug" },
  { at: T.potencia, g: "explain" },
  { at: T.cae, g: "point" },
  { at: T.chip, g: "cheer" },
  { at: T.modelo, g: "explain" },
  { at: T.calcula, g: "point" },
  { at: T.gasta, g: "cheer" },
  { at: T.salta, g: "explain" },
  { at: T.fallo, g: "shrug" },
  { at: T.pasado, g: "point" },
  { at: T.sigueme, g: "wave" },
];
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
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 250, top: 1600, width: 500, height: 60, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(30,10,30,0.55), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1645 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["37", "adivina", "litio", "medidor", "voltaje", "llena", "vacia", "4,2", "3", "plano", "3,7", "50", "80", "mismo", "potencia", "cae", "golpe", "chip", "modelo", "real", "poquito", "20", "5", "fallo", "comentarios", "sigueme"].map(norm),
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
    <Abs style={{ top: 290, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w.replace(/[.,]$/, "")));
        const txt = w.w.startsWith("noticiasde.ia") ? "noticiasde.ia" : w.w.replace(/[.:;¿?¡!…]+/g, "").replace(/,$/, "");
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

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};

// Icono de batería (como el de la barra de estado), con el % dentro o al lado
const BattIcon: React.FC<{ w: number; pct: number; color?: string }> = ({ w, pct, color }) => {
  const h = w * 0.48;
  const c = color ?? (pct <= 20 ? RED : pct <= 40 ? GOLD : GREEN);
  return (
    <svg width={w * 1.1} height={h} viewBox={`0 0 ${w * 1.1} ${h}`} style={{ overflow: "visible" }}>
      <rect x={3} y={3} width={w - 6} height={h - 6} rx={h * 0.22} fill="rgba(10,6,20,0.55)" stroke={CREAM} strokeWidth={6} />
      <rect x={w + 2} y={h * 0.32} width={w * 0.07} height={h * 0.36} rx={4} fill={CREAM} />
      <rect x={13} y={13} width={Math.max(0, (w - 26) * clamp01(pct / 100))} height={h - 26} rx={h * 0.13} fill={c} style={{ filter: `drop-shadow(0 0 12px ${c})` }} />
    </svg>
  );
};

// Móvil dibujado con la batería en grande
const Phone: React.FC<{ x: number; y: number; s?: number; children: React.ReactNode; tilt?: number }> = ({ x, y, s = 1, children, tilt = 0 }) => (
  <Abs style={{ left: x - 210, top: y - 400, width: 420, height: 800, transform: `scale(${s}) rotate(${tilt}deg)` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 66, background: "linear-gradient(140deg, #3b3f4d, #15171e 60%)", boxShadow: "0 50px 120px rgba(20,0,30,0.7), inset 0 0 0 3px rgba(255,255,255,0.18)" }} />
    <div style={{ position: "absolute", inset: 14, borderRadius: 54, background: "linear-gradient(180deg, #1b1035, #3a1745 60%, #6b2a4a)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 150, top: 18, width: 92, height: 28, borderRadius: 14, background: "#000" }} />
      {children}
    </div>
    <div style={{ position: "absolute", inset: 0, borderRadius: 66, background: "linear-gradient(115deg, rgba(255,255,255,0.14), transparent 35%)", pointerEvents: "none" }} />
  </Abs>
);

// Batería LiPo plateada con su pestaña de circuito y cables. fill = carga (rosa), layers = vista explotada 0..1
const LiPo: React.FC<{ x: number; y: number; s?: number; fill?: number; layers?: number; glass?: number; rot?: number }> = ({ x, y, s = 1, fill = 0, layers = 0, glass = 0, rot = -8 }) => {
  const W = 520;
  const H = 360;
  const LAYER = ["#e9e6ef", "#c9c3d6", "#ff8a9c", "#9aa3b8", "#d8a24a"];
  return (
    <Abs style={{ left: x - W / 2, top: y - H / 2, width: W, height: H, transform: `scale(${s}) perspective(1600px) rotateX(48deg) rotateZ(${rot}deg)`, transformStyle: "preserve-3d" }}>
      {/* sombra */}
      <div style={{ position: "absolute", left: 20, top: 40, width: W, height: H, borderRadius: 26, background: "rgba(20,0,25,0.55)", filter: "blur(26px)", transform: "translateZ(-60px)" }} />
      {/* capas internas (vista explotada) */}
      {LAYER.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 10,
            borderRadius: 18,
            background: `linear-gradient(135deg, ${c}, ${c}aa)`,
            border: "3px solid rgba(20,10,30,0.6)",
            transform: `translateZ(${-layers * (i + 1) * 70}px) translate(${layers * (i + 1) * 10}px, ${layers * (i + 1) * 26}px)`,
            opacity: layers > 0.02 ? 1 : 0,
          }}
        />
      ))}
      {/* bolsa plateada */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 24,
          background: "linear-gradient(135deg, #f7f5fb 0%, #c8c4d2 45%, #f2f0f7 70%, #a9a4b8 100%)",
          border: "4px solid #1b1428",
          boxShadow: "inset 0 0 0 10px rgba(255,255,255,0.35), 0 -8px 0 #8d879e",
          opacity: 1 - glass * 0.55,
          transform: `translateZ(${layers * 40}px)`,
        }}
      >
        {/* etiqueta */}
        <div style={{ position: "absolute", left: 40, top: 46, width: 330, height: 200, borderRadius: 10, background: "#fbfbfd", border: "3px solid #2a2234" }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#231b2e", padding: "14px 20px 0" }}>Li-Po</div>
          <div style={{ position: "absolute", right: 16, top: 14, padding: "4px 10px", borderRadius: 6, background: RED, color: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 26 }}>3.7V</div>
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 170 + i * 6.5, bottom: 22, width: rnd(i) > 0.5 ? 4 : 2, height: 46, background: "#231b2e" }} />
          ))}
          <div style={{ position: "absolute", left: 22, top: 84, width: 120, height: 10, borderRadius: 5, background: "#b8b2c4" }} />
          <div style={{ position: "absolute", left: 22, top: 104, width: 90, height: 10, borderRadius: 5, background: "#b8b2c4" }} />
        </div>
      </div>
      {/* carga en rosa (se ve a través de la bolsa) */}
      <div
        style={{
          position: "absolute",
          left: 14,
          top: 14,
          bottom: 14,
          width: (W - 120) * clamp01(fill),
          borderRadius: 16,
          background: `linear-gradient(90deg, ${PINK}cc, #ffb3c2cc)`,
          boxShadow: `0 0 40px ${PINK}`,
          opacity: glass,
          transform: `translateZ(${layers * 40 + 2}px)`,
        }}
      />
      {/* pestaña con circuito y cables */}
      <div style={{ position: "absolute", right: -18, top: 30, width: 92, height: H - 60, borderRadius: 10, background: "linear-gradient(90deg, #d79a43, #b9782c)", border: "4px solid #1b1428", transform: `translateZ(${layers * 40}px)` }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 26, top: 30 + i * 80, width: 32, height: 44, borderRadius: 6, background: "#2a2a30" }} />
        ))}
      </div>
      <svg width={300} height={H} style={{ position: "absolute", left: W + 60, top: 0, overflow: "visible", transform: `translateZ(${layers * 40}px)` }}>
        <path d={`M -10 120 C 80 100, 120 40, 260 10`} stroke="#d23131" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d={`M -10 150 C 90 140, 140 80, 280 50`} stroke="#222" strokeWidth={16} fill="none" strokeLinecap="round" />
      </svg>
    </Abs>
  );
};

// Pantallita de lectura del multímetro
const Readout: React.FC<{ x: number; y: number; v: number; tag?: string; color?: string; o?: number }> = ({ x, y, v, tag, color = CREAM, o = 1 }) => (
  <Abs style={{ left: x - 190, top: y, width: 380, padding: "16px 26px", borderRadius: 22, background: "rgba(14,8,26,0.82)", border: `3px solid ${color}55`, boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${color}33`, opacity: o, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 10 }}>
    <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 84, color, textShadow: `0 0 24px ${color}88` }}>{v.toFixed(2).replace(".", ",")}</span>
    <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: `${color}cc` }}>V</span>
    {tag ? <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: PINK, marginLeft: 8 }}>{tag}</span> : null}
  </Abs>
);

// Puntas del multímetro (roja y negra) que bajan hasta los contactos
const Probes: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {[
      [0, "#d42f3c", "#ff6a74"],
      [70, "#1d1b22", "#55505e"],
    ].map(([dx, c1, c2], i) => {
      const tx = x + (dx as number);
      const ty = y - (1 - p) * 500;
      return (
        <g key={i} transform={`rotate(${-18 + i * 8} ${tx} ${ty})`}>
          <line x1={tx} y1={ty} x2={tx} y2={ty - 130} stroke="#ddd" strokeWidth={6} strokeLinecap="round" />
          <rect x={tx - 22} y={ty - 380} width={44} height={260} rx={20} fill={`url(#pg${i})`} stroke="#1b1428" strokeWidth={4} />
          <defs>
            <linearGradient id={`pg${i}`} x1="0" x2="1">
              <stop offset="0" stopColor={c2 as string} />
              <stop offset="1" stopColor={c1 as string} />
            </linearGradient>
          </defs>
        </g>
      );
    })}
  </svg>
);

// ---------- gráfica de descarga ----------
// x: 0 = llena (100 %), 1 = vacía (0 %)
const V = (x: number) => 3.62 + 0.3 * (1 - x) + 0.28 * Math.exp(-x / 0.04) - 0.62 * Math.pow(x, 12);
const G0 = { x: 150, y: 470, w: 790, h: 500 };
const gx = (x: number) => G0.x + x * G0.w;
const gy = (v: number) => G0.y + ((4.35 - v) / (4.35 - 2.9)) * G0.h;
const curvePath = (draw: number, dv = 0) => {
  const n = Math.max(2, Math.floor(160 * draw));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = (i / 160) * 1;
    d += `${i ? "L" : "M"} ${gx(x).toFixed(1)} ${gy(V(x) - dv * (1 - Math.pow(x, 8))).toFixed(1)} `;
  }
  return d;
};
const Graph: React.FC<{ draw: number; band?: number; marks?: number; sag?: number; sagMark?: number }> = ({ draw, band = 0, marks = 0, sag = 0, sagMark = 0 }) => {
  const area = `${curvePath(draw)} L ${gx(Math.min(1, draw)).toFixed(1)} ${G0.y + G0.h} L ${G0.x} ${G0.y + G0.h} Z`;
  const pts: [number, number][] = [
    [0.2, 80],
    [0.5, 50],
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PINK} stopOpacity={0.55} />
          <stop offset="1" stopColor={PINK} stopOpacity={0.03} />
        </linearGradient>
      </defs>
      {/* panel */}
      <rect x={G0.x - 50} y={G0.y - 50} width={G0.w + 90} height={G0.h + 100} rx={34} fill="rgba(16,8,30,0.72)" stroke="rgba(255,248,236,0.18)" strokeWidth={3} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={`v${i}`} x1={G0.x + (i * G0.w) / 8} y1={G0.y} x2={G0.x + (i * G0.w) / 8} y2={G0.y + G0.h} stroke="rgba(255,248,236,0.08)" strokeWidth={2} />
      ))}
      {[4.2, 3.7, 3.0].map((v) => (
        <g key={v}>
          <line x1={G0.x} y1={gy(v)} x2={G0.x + G0.w} y2={gy(v)} stroke="rgba(255,248,236,0.14)" strokeWidth={2} strokeDasharray="8 10" />
          <text x={G0.x - 14} y={gy(v) + 9} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={24} fill="rgba(255,248,236,0.65)">
            {String(v).replace(".", ",")}
          </text>
        </g>
      ))}
      <BattMini x={G0.x + 10} y={G0.y + G0.h + 14} pct={100} />
      <BattMini x={G0.x + G0.w - 60} y={G0.y + G0.h + 14} pct={4} />
      {/* meseta plana */}
      {band > 0 ? <rect x={gx(0.12)} y={gy(3.92)} width={(gx(0.88) - gx(0.12)) * band} height={gy(3.6) - gy(3.92)} rx={10} fill={`${GOLD}26`} stroke={GOLD} strokeWidth={3} strokeDasharray="10 8" /> : null}
      <path d={area} fill="url(#ga)" />
      <path d={curvePath(draw)} stroke={PINK} strokeWidth={9} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${PINK})` }} />
      {sag > 0 ? <path d={curvePath(1, 0.22 * sag)} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} strokeDasharray="2 0" style={{ filter: "drop-shadow(0 0 10px #fff)" }} /> : null}
      {pts.map(([x, pct], i) => {
        const o = clamp01(marks * 2 - i);
        if (o <= 0) return null;
        const v = V(x);
        return (
          <g key={i} opacity={o}>
            <line x1={gx(x)} y1={gy(v)} x2={gx(x)} y2={G0.y + G0.h} stroke={CREAM} strokeWidth={3} strokeDasharray="6 8" />
            <circle cx={gx(x)} cy={gy(v)} r={14} fill="#fff" style={{ filter: "drop-shadow(0 0 10px #fff)" }} />
            <text x={gx(x)} y={gy(v) - 66 - i * 0} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={34} fill={CREAM}>
              {pct}%
            </text>
            <text x={gx(x)} y={gy(v) - 28} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={28} fill={GOLD}>
              {v.toFixed(2).replace(".", ",")} V
            </text>
          </g>
        );
      })}
      {sagMark > 0 ? (
        <g opacity={sagMark}>
          <circle cx={gx(0.5)} cy={gy(V(0.5) - 0.22 * sag)} r={14} fill={RED} style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />
          <line x1={gx(0.5)} y1={gy(V(0.5) - 0.22 * sag)} x2={gx(0.86)} y2={gy(V(0.5) - 0.22 * sag)} stroke={RED} strokeWidth={4} strokeDasharray="8 8" />
          <circle cx={gx(0.86)} cy={gy(V(0.86))} r={12} fill="none" stroke={RED} strokeWidth={5} />
        </g>
      ) : null}
    </svg>
  );
};
const BattMini: React.FC<{ x: number; y: number; pct: number }> = ({ x, y, pct }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={46} height={24} rx={6} fill="none" stroke="rgba(255,248,236,0.7)" strokeWidth={3} />
    <rect x={47} y={7} width={4} height={10} fill="rgba(255,248,236,0.7)" />
    <rect x={4} y={4} width={38 * pct / 100} height={16} rx={3} fill={pct > 50 ? GREEN : RED} />
  </g>
);

// Mando de consola (dibujado)
const Gamepad: React.FC<{ x: number; y: number; s?: number; shake?: number }> = ({ x, y, s = 1, shake = 0 }) => (
  <svg width={300} height={200} viewBox="0 0 300 200" style={{ position: "absolute", left: x - 150, top: y - 100, transform: `scale(${s}) rotate(${Math.sin(shake * 40) * 6 * shake}deg)`, overflow: "visible" }}>
    <path d="M60 50 Q150 30 240 50 Q290 60 290 140 Q285 190 245 180 Q215 170 200 140 L100 140 Q85 170 55 180 Q15 190 10 140 Q10 60 60 50Z" fill="url(#gp)" stroke="#1b1428" strokeWidth={8} />
    <defs>
      <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5b6cff" />
        <stop offset="1" stopColor="#2d34a8" />
      </linearGradient>
    </defs>
    <rect x={62} y={78} width={18} height={54} rx={4} fill="#1b1428" />
    <rect x={44} y={96} width={54} height={18} rx={4} fill="#1b1428" />
    {[
      [222, 82, GOLD],
      [246, 106, RED],
      [198, 106, GREEN],
      [222, 128, K.teal],
    ].map(([cx, cy, c], i) => (
      <circle key={i} cx={cx as number} cy={cy as number} r={12} fill={c as string} stroke="#1b1428" strokeWidth={4} />
    ))}
  </svg>
);

// Placa roja con el chip medidor de carga
const PCB: React.FC<{ x: number; y: number; s?: number; rx?: number; rz?: number; glow?: number; children?: React.ReactNode }> = ({ x, y, s = 1, rx = 52, rz = -14, glow = 0, children }) => {
  const W = 760;
  const H = 520;
  return (
    <Abs style={{ left: x - W / 2, top: y - H / 2, width: W, height: H, transform: `scale(${s}) perspective(1800px) rotateX(${rx}deg) rotateZ(${rz}deg)` }}>
      <div style={{ position: "absolute", left: 30, top: 50, width: W, height: H, borderRadius: 30, background: "rgba(20,0,20,0.55)", filter: "blur(30px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 28, background: "linear-gradient(135deg, #f04545, #c41f2c 60%, #a51424)", border: "6px solid #d9a441", boxShadow: "inset 0 0 0 4px #7a0f1a, 0 14px 0 #6d0c16" }}>
        {/* agujeros y pistas */}
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 30 + (i % 10) * 72, top: 24 + Math.floor(i / 10) * 128, width: 14, height: 14, borderRadius: 7, background: "#5a0a12", boxShadow: "0 0 0 4px #e8b04d" }} />
        ))}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          {["M 60 300 L 250 300 L 300 250 L 330 250", "M 430 250 L 520 250 L 560 200 L 700 200", "M 430 290 L 600 290 L 640 340 L 720 340", "M 380 330 L 380 440 L 200 440"].map((d, i) => (
            <path key={i} d={d} stroke="#ff7a7a" strokeOpacity={0.55} strokeWidth={8} fill="none" />
          ))}
        </svg>
        {/* componentes */}
        {[
          [110, 120, 70, 40],
          [560, 90, 50, 80],
          [600, 380, 90, 60],
          [140, 360, 60, 36],
        ].map(([l, tp, w, h], i) => (
          <div key={i} style={{ position: "absolute", left: l, top: tp, width: w, height: h, borderRadius: 6, background: i % 2 ? "#2c2a30" : "#c9a06a", boxShadow: "0 6px 0 #160a10" }} />
        ))}
        {/* conector JST blanco */}
        <div style={{ position: "absolute", left: -40, top: 190, width: 110, height: 130, borderRadius: 10, background: "linear-gradient(180deg, #ffffff, #d6d1df)", boxShadow: "0 8px 0 #8f899c" }} />
        {/* el chip */}
        <div
          style={{
            position: "absolute",
            left: 320,
            top: 200,
            width: 130,
            height: 130,
            borderRadius: 14,
            background: "linear-gradient(135deg, #3a3940, #121116)",
            boxShadow: `0 10px 0 #050407, 0 0 ${20 + glow * 80}px ${K.teal}${glow > 0 ? "cc" : "00"}`,
            border: `3px solid ${glow > 0.1 ? K.teal : "#555"}`,
          }}
        >
          <div style={{ position: "absolute", left: 14, top: 14, width: 14, height: 14, borderRadius: 7, background: "#5d5c66" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 48, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#bdbcc6" }}>17048</div>
        </div>
        {children}
      </div>
    </Abs>
  );
};

// ---------- escenas (zona de la ilustración: y≈400–1060) ----------
// 1. Gancho: el móvil marca 37 %… y se convierte en "??"
const S1: React.FC = () => {
  const { t } = useT();
  const q = t >= T.sabe1 + 0.15;
  const jit = q ? Math.sin(t * 50) * 6 * clamp01(1 - (t - T.sabe1) / 0.6) : 0;
  return (
    <AbsoluteFill>
      <Burst at={0.2} x={540} y={700} color={GREEN} r={320} />
      <Phone x={540} y={720} s={0.82} tilt={-4}>
        <Abs style={{ left: 0, right: 0, top: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, transform: `translateX(${jit}px)` }}>
          <BattIcon w={210} pct={q ? 0 : 37} color={q ? "#888" : GOLD} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: q ? PINK : CREAM, letterSpacing: -6, textShadow: `0 0 40px ${q ? PINK : GOLD}88` }}>{q ? "??%" : "37%"}</div>
        </Abs>
      </Phone>
      {t >= T.adivina ? <Sparks at={T.adivina} x={540} y={640} color={GOLD} n={14} dist={360} /> : null}
    </AbsoluteFill>
  );
};

// 2. Dentro de la batería no hay medidor: vista explotada y un medidor tachado
const Dial: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const { t } = useT();
  const cross = ease(t, at + 0.35, 0.3);
  return (
    <Pop at={at} style={{ left: x - 110, top: y - 110, width: 220, height: 220 }}>
      <svg width={220} height={220} viewBox="0 0 220 220">
        <circle cx={110} cy={110} r={96} fill="rgba(14,8,26,0.85)" stroke={CREAM} strokeWidth={8} />
        <path d="M 40 130 A 75 75 0 0 1 180 130" stroke={GREEN} strokeWidth={14} fill="none" strokeLinecap="round" />
        <line x1={110} y1={130} x2={110 + Math.cos(-Math.PI / 2 + Math.sin(t * 3) * 0.8) * 70} y2={130 + Math.sin(-Math.PI / 2 + Math.sin(t * 3) * 0.8) * 70} stroke={CREAM} strokeWidth={8} strokeLinecap="round" />
        <line x1={30} y1={30} x2={30 + 160 * cross} y2={30 + 160 * cross} stroke={RED} strokeWidth={20} strokeLinecap="round" />
        <line x1={190} y1={30} x2={190 - 160 * cross} y2={30 + 160 * cross} stroke={RED} strokeWidth={20} strokeLinecap="round" />
      </svg>
    </Pop>
  );
};
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const lay = sp(T.litio, 90, 16);
  return (
    <AbsoluteFill>
      <LiPo x={500} y={720} s={1.05 - 0.1 * lay} layers={lay * 0.9} rot={-10 + Math.sin(t * 0.5) * 3} />
      <Dial x={820} y={500} at={T.medidor - 0.25} />
    </AbsoluteFill>
  );
};

// 3. Lo fácil es medir el voltaje: puntas del multímetro, 4,20 V (llena) → 3,00 V (vacía)
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pr = sp(T.voltaje - 0.2, 120, 15);
  const full = ease(t, T.llena - 0.1, 0.5);
  const empty = ease(t, T.vacia - 0.1, 0.9, Easing.inOut(Easing.cubic));
  const glass = ease(t, T.llena - 0.2, 0.4);
  const v = t < T.llena - 0.1 ? 3.6 + Math.sin(t * 9) * 0.25 + Math.sin(t * 23) * 0.1 : 4.2 - 1.2 * empty;
  const fill = full * (1 - empty);
  return (
    <AbsoluteFill>
      <LiPo x={470} y={780} s={0.95} fill={fill} glass={glass} />
      <Probes x={760} y={700} p={pr} />
      <Readout x={540} y={420} v={v} o={clamp01(pr * 2)} color={empty > 0.5 ? PINK : CREAM} />
    </AbsoluteFill>
  );
};

// 4. La curva: casi toda la descarga es una meseta plana. 80 % y 50 % marcan casi lo mismo
const S4: React.FC = () => {
  const { t } = useT();
  const draw = ease(t, T.entonces + 0.1, 2.2, Easing.inOut(Easing.cubic));
  const band = ease(t, T.plano - 0.1, 0.6);
  const marks = ease(t, T.ochenta - 0.4, 0.8, Easing.linear);
  const eq = ease(t, T.mismo - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <Graph draw={draw} band={band} marks={marks} />
      {eq > 0 ? (
        <Pop at={T.mismo - 0.1} style={{ left: 540 - 90, top: 520, width: 180, textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: GOLD, textShadow: `0 0 30px ${GOLD}` }}>≈</div>
        </Pop>
      ) : null}
    </AbsoluteFill>
  );
};

// 5. Al pedir potencia (jugando) el voltaje cae y parece más vacía
const S5: React.FC = () => {
  const { t } = useT();
  const sag = ease(t, T.cae - 0.1, 0.35, Easing.out(Easing.back(2)));
  const sm = ease(t, T.parece - 0.1, 0.4);
  const shake = t > T.jugando ? clamp01(1 - (t - T.jugando) / 1.2) : 0;
  return (
    <AbsoluteFill>
      <Graph draw={1} sag={sag} sagMark={sm} />
      <Pop at={T.potencia - 0.1} style={{ left: 830 - 150, top: 380, width: 300, height: 200 }}>
        <Gamepad x={150} y={100} s={0.8} shake={shake} />
      </Pop>
      <Pop at={T.parece - 0.1} style={{ left: 640, top: 840, width: 300, display: "flex", alignItems: "center", gap: 16 }}>
        <BattIcon w={110} pct={14} />
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: RED }}>?!</span>
      </Pop>
    </AbsoluteFill>
  );
};

// 6. El chip medidor de carga en su placa roja
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.chip - 0.3, 110, 16);
  const glow = ease(t, T.medidor2 - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <PCB x={540} y={720 + (1 - p) * 400} s={0.9 + 0.12 * glow} rz={-14 + glow * 6} glow={glow} />
      {glow > 0 ? <Burst at={T.medidor2} x={540} y={700} color={K.teal} r={260} /> : null}
    </AbsoluteFill>
  );
};

// 7. Dentro del chip: un modelo del litio. Vigila el voltaje → calcula el % real. Gasta poquísimo
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.modelo - 0.3, 130, 15);
  const flow = ease(t, T.vigila - 0.1, 0.4);
  const res = sp(T.calcula + 0.1, 150, 13);
  const low = sp(T.gasta, 150, 13);
  const pctShown = Math.round(37 * ease(t, T.calcula + 0.1, 0.8));
  // pulsos de voltaje entrando al chip desde la batería
  const pulses = Array.from({ length: 6 }).map((_, i) => ((t - T.vigila) * 0.9 + i / 6) % 1);
  return (
    <AbsoluteFill>
      {/* batería pequeña a la izquierda */}
      <Abs style={{ left: 40, top: 610, opacity: clamp01(p * 2), transform: `scale(0.42)`, transformOrigin: "0 0" }}>
        <div style={{ position: "relative", width: 520, height: 360 }}>
          <LiPo x={260} y={180} s={1} rot={0} />
        </div>
      </Abs>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 290 700 C 380 700, 400 700, 440 700" stroke={`${CREAM}55`} strokeWidth={6} fill="none" strokeDasharray="10 10" opacity={flow} />
        {flow > 0 &&
          pulses.map((q, i) => <circle key={i} cx={290 + q * 150} cy={700} r={10} fill={GOLD} opacity={flow * Math.sin(q * Math.PI)} style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />)}
        <path d="M 860 700 L 920 700" stroke={`${CREAM}55`} strokeWidth={6} opacity={res} strokeDasharray="10 10" />
      </svg>
      {/* chip grande con la curva dentro */}
      <Abs style={{ left: 540 - 210, top: 700 - 210, width: 420, height: 420, transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -12}deg)`, opacity: clamp01(p * 2) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "linear-gradient(135deg, #3d3c45, #111015)", border: `6px solid ${K.teal}`, boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 ${60 + 30 * Math.sin(t * 4)}px ${K.teal}88` }} />
        {Array.from({ length: 7 }).map((_, i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: -34, top: 50 + i * 50, width: 34, height: 18, background: "#d0c9b8", borderRadius: 3 }} />
            <div style={{ position: "absolute", right: -34, top: 50 + i * 50, width: 34, height: 18, background: "#d0c9b8", borderRadius: 3 }} />
          </React.Fragment>
        ))}
        <svg width={420} height={420} style={{ position: "absolute", left: 0, top: 0 }}>
          {(() => {
            let d = "";
            for (let i = 0; i <= 60; i++) {
              const x = i / 60;
              d += `${i ? "L" : "M"} ${70 + x * 280} ${110 + ((4.3 - V(x)) / 1.4) * 200} `;
            }
            return <path d={d} stroke={PINK} strokeWidth={8} fill="none" style={{ filter: `drop-shadow(0 0 10px ${PINK})` }} />;
          })()}
          {flow > 0 ? <circle cx={70 + 0.63 * 280} cy={110 + ((4.3 - V(0.63)) / 1.4) * 200} r={14 + 3 * Math.sin(t * 8)} fill="#fff" opacity={flow} style={{ filter: "drop-shadow(0 0 10px #fff)" }} /> : null}
        </svg>
      </Abs>
      {/* resultado: 37 % */}
      <Abs style={{ left: 760, top: 610, width: 290, opacity: clamp01(res * 2), transform: `scale(${0.6 + 0.4 * res})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <BattIcon w={130} pct={pctShown} color={GOLD} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: CREAM, textShadow: `0 0 30px ${GOLD}` }}>{pctShown}%</div>
      </Abs>
      {/* gasta poquísimo */}
      <Abs style={{ left: 540 - 220, top: 960, width: 440, textAlign: "center", opacity: clamp01(low * 2), transform: `scale(${0.7 + 0.3 * low})` }}>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 70, color: GREEN, textShadow: `0 0 26px ${GREEN}` }}>0,000023 A</span>
      </Abs>
    </AbsoluteFill>
  );
};

// 8. El móvil salta del 20 % al 5 % de golpe
const S8: React.FC = () => {
  const { t } = useT();
  const drop = t >= T.cinco - 0.05;
  const shake = drop ? Math.sin(t * 60) * 14 * clamp01(1 - (t - T.cinco) / 0.5) : 0;
  return (
    <AbsoluteFill>
      <Phone x={540 + shake} y={720} s={0.82} tilt={3}>
        <Abs style={{ left: 0, right: 0, top: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <BattIcon w={210} pct={drop ? 5 : 20} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: drop ? RED : GOLD, letterSpacing: -6, textShadow: `0 0 40px ${drop ? RED : GOLD}88` }}>{drop ? "5%" : "20%"}</div>
        </Abs>
      </Phone>
      {drop ? <Burst at={T.cinco} x={540} y={700} color={RED} r={360} /> : null}
      {t >= T.fallo ? (
        <Pop at={T.fallo} style={{ left: 760, top: 420, width: 200, height: 200 }}>
          <svg width={200} height={200} viewBox="0 0 200 200">
            <circle cx={100} cy={100} r={84} fill={RED} stroke="#1b1428" strokeWidth={8} />
            <line x1={62} y1={62} x2={138} y2={138} stroke="#fff" strokeWidth={20} strokeLinecap="round" />
            <line x1={138} y1={62} x2={62} y2={138} stroke="#fff" strokeWidth={20} strokeLinecap="round" />
          </svg>
        </Pop>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. ¿Te ha pasado? Burbujas de comentarios
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const BUB = [
    { x: 300, y: 560, c: "#ff8a65", w: 380, at: T.pasado },
    { x: 650, y: 720, c: "#4fc3f7", w: 330, at: T.pasado + 0.35 },
    { x: 360, y: 880, c: "#ba68c8", w: 400, at: T.comentarios },
  ];
  return (
    <AbsoluteFill>
      {BUB.map((b, i) => {
        const p = sp(b.at, 160, 13);
        return (
          <Abs key={i} style={{ left: b.x - b.w / 2, top: b.y + Math.sin(t * 1.5 + i) * 8, width: b.w, height: 120, opacity: clamp01(p * 2), transform: `scale(${0.6 + 0.4 * p})`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 60, background: "rgba(255,248,236,0.95)", boxShadow: "0 20px 50px rgba(20,0,30,0.5)", boxSizing: "border-box" }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: b.c, flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ height: 14, borderRadius: 7, background: "#cfc8d8", width: "80%" }} />
              <div style={{ height: 14, borderRadius: 7, background: "#cfc8d8", width: "55%" }} />
            </div>
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// 10. Sígueme: perfil del canal con la mascota de avatar
const S10: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.9} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.dentro - 0.3 },
  { C: S3, from: T.unico + 0.35 },
  { C: S4, from: T.entonces - 0.3 },
  { C: S5, from: T.potencia - 0.4 },
  { C: S6, from: T.chip - 0.5 },
  { C: S7, from: T.modelo - 0.4 },
  { C: S8, from: T.salta - 0.5 },
  { C: S9, from: T.pasado - 0.3 },
  { C: S10, from: T.sigueme - 0.3 },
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

export const BateriaReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#160b2c" }}>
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/bateria.wav")} />}
    </AbsoluteFill>
  );
};
