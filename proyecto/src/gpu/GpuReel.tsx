// Vídeo: "GPU Unlock: tu gráfica Nvidia hace la IA a medio gas" (2026-11-14). ~55 s, voz Emilio (multilingual v2).
// Recreado de la referencia DfXBY3NByHg (@omarontape). Estilo firewall/Rust (muchas ventanas que se sustituyen, fondo que
// cambia por bloque) pero TRANQUILO (Adnan: "nada agresivo"): muelles sin rebote, fundidos y deslizamientos suaves,
// sin sacudidas ni destellos. Mundo propio: PLACA DE CIRCUITO DE NOCHE (pistas con pulsos de luz, chips desenfocados).
// Imágenes reales: fotos oficiales de nvidia.com (RTX 4090, 3090 Ti, RTX A6000), capturas del repo Zagitta/gpu-unlock.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../gpu-unlock.timing.json";
import envJson from "../gpu-unlock.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const NV = "#76B900";
const NV2 = "#A6E22E";
const CREAM = "#F4F7EC";
const INK = "#0E1410";
const RED = "#E5484D";
const SOFT = "rgba(255,255,255,0.72)";

export const T = {
  nvidia0: A("nvidia", 0),
  ia0: A("ia", 0),
  medio: A("medio"),
  proposito: A("proposito"),
  piensas: A("piensas"),
  geforce: A("geforce"),
  barata: A("barata"),
  chip: A("chip"),
  pues: A("pues"),
  mismo: A("mismo"),
  silicio: A("silicio"),
  profesionales: A("profesionales"),
  cuestan: A("cuestan"),
  muchisimo: A("muchisimo"),
  diferencia: A("diferencia"),
  limite0: A("limite", 0),
  nucleos: A("nucleos"),
  capados: A("capados"),
  mitad: A("mitad"),
  yEso: A("eso", 0) - 0.5,
  quitar: A("quitar"),
  desarrollador: A("desarrollador"),
  quitado: A("quitado"),
  herramienta: A("herramienta"),
  gratis: A("gratis"),
  gpu: A("gpu"),
  unlock: A("unlock"),
  pasa: A("pasa"),
  n19: A("19.000"),
  github: A("github"),
  como: A("como"),
  tocar: A("tocar"),
  driver0: A("driver", 0),
  carga: A("carga"),
  encender: A("encender"),
  antes: A("antes"),
  driver1: A("driver", 1),
  nvidia1: A("nvidia", 1),
  levanta: A("levanta"),
  sin1: A("sin", 1),
  flashear: A("flashear"),
  bios: A("bios"),
  repetirlo: A("repetirlo"),
  actualizacion: A("actualizacion"),
  rtx0: A("rtx", 0),
  n30: A("30"),
  n40: A("40"),
  doble: A("doble"),
  generar: A("generar"),
  imagenes: A("imagenes"),
  n55: A("55%"),
  rapido: A("rapido"),
  eso2: A("eso", 1),
  linux: A("linux"),
  rtx1: A("rtx", 1),
  n50: A("50"),
  juegos: A("juegos"),
  nada: A("nada"),
  probarias: A("probarias"),
  sigueme: A("sigueme"),
};
// cambios de bloque (estructura de engagement)
const CUTS = [T.piensas - 0.15, T.yEso - 0.1, T.como - 0.25, T.rtx0 - 0.3, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const ref = (n: string) => staticFile(`refs/gpu/${n}`);
const soft = Easing.inOut(Easing.cubic);

// ---------- fondo: placa de circuito nocturna que cambia de color por bloque ----------
type Pal = { a: string; b: string; c: string; trace: string };
const PALS: { at: number; p: Pal }[] = [
  { at: 0, p: { a: "#1F5A2A", b: "#0C2A16", c: "#06130A", trace: "118,185,0" } }, // verde nvidia de noche
  { at: CUTS[0], p: { a: "#1C4E6B", b: "#0B2638", c: "#06121C", trace: "120,210,230" } }, // pregunta: azul petróleo
  { at: CUTS[1], p: { a: "#4B2E7A", b: "#21123F", c: "#0E0820", trace: "190,160,255" } }, // re-gancho: violeta
  { at: CUTS[2], p: { a: "#14595A", b: "#0A2C2E", c: "#051516", trace: "110,230,200" } }, // cómo: turquesa
  { at: CUTS[3], p: { a: "#5A5A16", b: "#24300C", c: "#0F1606", trace: "200,230,90" } }, // respuesta: oliva-ámbar
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (x: string, y: string, k: number) => {
  const A1 = hex(x);
  const B1 = hex(y);
  return `rgb(${A1.map((v, i) => Math.round(v + (B1[i] - v) * k)).join(",")})`;
};
const palAt = (t: number) => {
  let i = 0;
  PALS.forEach((p, k) => {
    if (t >= p.at) i = k;
  });
  const prev = PALS[Math.max(0, i - 1)].p;
  const cur = PALS[i].p;
  const k = i === 0 ? 1 : ease(t, PALS[i].at, 1.0, soft);
  return { a: mix(prev.a, cur.a, k), b: mix(prev.b, cur.b, k), c: mix(prev.c, cur.c, k), trace: k > 0.5 ? cur.trace : prev.trace };
};
// pistas de la placa (ángulos rectos) generadas una vez
const TRACES = Array.from({ length: 26 }).map((_, i) => {
  let x = Math.round(rnd(i) * 12) * 90;
  let y = Math.round(rnd(i + 50) * 22) * 90;
  const pts = [[x, y]];
  for (let k = 0; k < 5; k++) {
    if (k % 2 === 0) x += (rnd(i * 7 + k) > 0.5 ? 1 : -1) * (90 + Math.round(rnd(i * 3 + k) * 3) * 90);
    else y += (rnd(i * 5 + k) > 0.5 ? 1 : -1) * (90 + Math.round(rnd(i * 11 + k) * 3) * 90);
    pts.push([x, y]);
  }
  const d = pts.map((p, k) => `${k ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const len = pts.slice(1).reduce((a, p, k) => a + Math.abs(p[0] - pts[k][0]) + Math.abs(p[1] - pts[k][1]), 0);
  return { d, len, end: pts[pts.length - 1], start: pts[0] };
});
const Board: React.FC = () => {
  const { t, frame } = useT();
  const p = palAt(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 50% 35%, ${p.a} 0%, ${p.b} 50%, ${p.c} 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: Math.sin(t * 0.2) * 20 }}>
        {TRACES.map((tr, i) => (
          <g key={i}>
            <path d={tr.d} stroke={`rgba(${p.trace},0.13)`} strokeWidth={6} fill="none" strokeLinejoin="round" />
            <circle cx={tr.start[0]} cy={tr.start[1]} r={9} fill="none" stroke={`rgba(${p.trace},0.22)`} strokeWidth={4} />
            <circle cx={tr.end[0]} cy={tr.end[1]} r={9} fill="none" stroke={`rgba(${p.trace},0.22)`} strokeWidth={4} />
            {/* pulso de luz que recorre la pista despacio */}
            <path d={tr.d} stroke={`rgba(${p.trace},0.75)`} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`70 ${tr.len + 200}`} strokeDashoffset={-(((t * (60 + rnd(i) * 70) + rnd(i + 3) * tr.len) % (tr.len + 270)) - 70)} style={{ filter: `drop-shadow(0 0 8px rgba(${p.trace},0.9))` }} />
          </g>
        ))}
      </svg>
      {/* chips desenfocados flotando: profundidad */}
      {[
        [-90, 300, 300, 10],
        [820, 120, 240, 8],
        [760, 1420, 340, 12],
        [-60, 1560, 220, 7],
      ].map(([x, y, s, bl], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(t * 0.5 + i) * 25, width: s, height: s, borderRadius: 26, background: "linear-gradient(145deg, #1d2420, #0b0f0c)", border: `3px solid rgba(${p.trace},0.25)`, filter: `blur(${bl}px)`, opacity: 0.55, transform: `rotate(${i * 9 + Math.sin(t * 0.3 + i) * 4}deg)` }} />
      ))}
      {/* motas de luz */}
      {Array.from({ length: 30 }).map((_, i) => {
        const sp = 18 + rnd(i) * 30;
        const y = 1980 - (((t + rnd(i + 9) * 60) * sp) % 2100);
        const x = rnd(i + 3) * 1080 + Math.sin(t * 0.6 + i) * 30;
        const s = 4 + rnd(i + 7) * 8;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: `rgba(${p.trace},0.8)`, boxShadow: `0 0 ${s * 3}px ${s}px rgba(${p.trace},0.35)`, opacity: 0.25 + 0.4 * rnd(i + 2), filter: "blur(2px)" }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.12, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- panel de cristal (ventana) ----------
const Win: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; bodyBg?: string; icon?: string }> = ({ title, w, h, children, bodyBg = "#0F1612", icon }) => (
  <div style={{ width: w, height: h, position: "relative", borderRadius: 26, background: "linear-gradient(160deg, rgba(40,52,44,0.92), rgba(16,22,18,0.94))", border: "2px solid rgba(255,255,255,0.12)", boxShadow: `0 30px 80px rgba(0,0,0,0.45), 0 0 50px rgba(118,185,0,0.12)`, display: "flex", flexDirection: "column", boxSizing: "border-box", padding: 10 }}>
    <div style={{ height: 50, borderRadius: 16, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", padding: "0 18px", gap: 12, flexShrink: 0 }}>
      {icon ? <Img src={ref(icon)} style={{ width: 30, height: 30, filter: "brightness(0) invert(1)", opacity: 0.9 }} /> : <div style={{ width: 16, height: 16, borderRadius: "50%", background: NV, boxShadow: `0 0 12px ${NV}` }} />}
      <div style={{ flex: 1, fontFamily: MONO, fontWeight: 700, fontSize: 25, color: SOFT, whiteSpace: "nowrap", overflow: "hidden" }}>{title}</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: "rgba(255,255,255,0.18)" }} />
      ))}
    </div>
    <div style={{ flex: 1, marginTop: 10, borderRadius: 16, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
// entrada suave: deslizar + fundir, sin rebote
type Enter = "up" | "left" | "right" | "fade";
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; from?: Enter }> = ({ at, until = 999, x, y, children, from = "up" }) => {
  const { t } = useT();
  if (t < at - 0.02 || t > until + 0.4) return null;
  const p = ease(t, at, 0.55, Easing.out(Easing.cubic));
  const out = ease(t, until, 0.35, Easing.in(Easing.quad));
  const bob = Math.sin((t - at) * 1.1) * 4;
  let tr = `translateY(${(1 - p) * 80 - out * 40}px) scale(${0.96 + 0.04 * p})`;
  if (from === "left") tr = `translateX(${(1 - p) * -260 - out * 160}px)`;
  if (from === "right") tr = `translateX(${(1 - p) * 260 + out * 160}px)`;
  if (from === "fade") tr = `scale(${0.98 + 0.02 * p + out * 0.02})`;
  return <Abs style={{ left: x, top: y + bob, transform: tr, opacity: p * (1 - out), transformOrigin: "50% 50%" }}>{children}</Abs>;
};
// imagen con entrada suave y flote lento
const Pic: React.FC<{ src: string; at: number; x: number; y: number; w: number; rot?: number; until?: number; style?: React.CSSProperties }> = ({ src, at, x, y, w, rot = 0, until = 999, style }) => {
  const { t } = useT();
  if (t < at - 0.02 || t > until + 0.35) return null;
  const p = ease(t, at, 0.5);
  const out = ease(t, until, 0.3);
  return <Img src={src} style={{ position: "absolute", left: x, top: y + Math.sin(t * 1.2 + x) * 5 + (1 - p) * 30, width: w, opacity: p * (1 - out), transform: `rotate(${rot + Math.sin(t * 0.9 + y) * 1.5}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.45))", ...style }} />;
};
const Fade: React.FC<{ at: number; until?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number }> = ({ at, until = 999, children, style, dy = 20 }) => {
  const { t } = useT();
  if (t < at - 0.02 || t > until + 0.35) return null;
  const p = ease(t, at, 0.45);
  const out = ease(t, until, 0.3);
  return <Abs style={{ opacity: p * (1 - out), transform: `translateY(${(1 - p) * dy}px)`, ...style }}>{children}</Abs>;
};
const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = CREAM, size = 44 }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: 1, textShadow: "0 4px 14px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>{children}</div>
);
const Check: React.FC<{ s: number; ok?: boolean; at: number }> = ({ s, ok = true, at }) => {
  const { t } = useT();
  const k = ease(t, at, 0.45, soft);
  return (
    <svg viewBox="0 0 100 100" width={s} height={s} style={{ opacity: clamp01(k * 3) }}>
      <circle cx={50} cy={50} r={44} fill={ok ? "rgba(118,185,0,0.2)" : "rgba(229,72,77,0.18)"} stroke={ok ? NV : RED} strokeWidth={6} />
      {ok ? <path d="M28 52 L44 66 L72 36" stroke={NV2} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset={70 * (1 - k)} /> : <path d="M33 33 L67 67 M67 33 L33 67" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray="50" strokeDashoffset={50 * (1 - k)} />}
    </svg>
  );
};
// candado que se abre (k 0 = cerrado, 1 = abierto)
const Lock: React.FC<{ s: number; open?: number; color?: string }> = ({ s, open = 0, color = "#F2C94C" }) => (
  <svg viewBox="0 0 100 120" width={s} height={s * 1.2}>
    <g transform={`translate(${open * 22} ${-open * 14}) rotate(${-open * 28} 72 44)`}>
      <path d="M28 52 V34 a22 22 0 0 1 44 0 V52" stroke="#C9CED6" strokeWidth={11} fill="none" strokeLinecap="round" />
    </g>
    <rect x={14} y={50} width={72} height={60} rx={14} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
    <circle cx={50} cy={74} r={8} fill="rgba(0,0,0,0.45)" />
    <rect x={46} y={78} width={8} height={18} rx={3} fill="rgba(0,0,0,0.45)" />
  </svg>
);
// velocímetro de "velocidad IA"
const Gauge: React.FC<{ v: number; s: number; label?: string }> = ({ v, s, label = "VELOCIDAD IA" }) => {
  const { t } = useT();
  const ang = -120 + 240 * v + Math.sin(t * 6) * 0.6;
  const C = Math.PI * 160 * (240 / 180);
  return (
    <svg viewBox="0 0 400 330" width={s} height={s * 0.825}>
      <path d="M62 290 A160 160 0 1 1 338 290" stroke="rgba(255,255,255,0.12)" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M62 290 A160 160 0 1 1 338 290" stroke={v > 0.6 ? NV2 : "#F2C94C"} strokeWidth={30} fill="none" strokeLinecap="round" strokeDasharray={`${C * v} 2000`} />
      <g transform={`rotate(${ang} 200 200)`}>
        <path d="M200 205 L200 80" stroke={CREAM} strokeWidth={11} strokeLinecap="round" />
      </g>
      <circle cx={200} cy={200} r={20} fill={CREAM} />
      <text x={200} y={275} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={60} fill={CREAM}>{Math.round(v * 100)}%</text>
      <text x={200} y={318} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={700} fontSize={22} fill="rgba(255,255,255,0.6)">{label}</text>
    </svg>
  );
};
// chip de silicio dibujado (rejilla de núcleos); lit = fracción de núcleos encendidos
const Chip: React.FC<{ s: number; lit?: number; locked?: number; seed?: number }> = ({ s, lit = 1, locked = 0, seed = 0 }) => {
  const { t } = useT();
  const n = 8;
  const cell = (s * 0.7) / n;
  return (
    <div style={{ width: s, height: s, position: "relative" }}>
      {/* patas */}
      {Array.from({ length: 10 }).map((_, i) =>
        ["top", "bottom", "left", "right"].map((side) => {
          const pos = s * 0.12 + i * s * 0.084;
          const st: React.CSSProperties = side === "top" ? { left: pos, top: 0, width: s * 0.04, height: s * 0.08 } : side === "bottom" ? { left: pos, bottom: 0, width: s * 0.04, height: s * 0.08 } : side === "left" ? { top: pos, left: 0, height: s * 0.04, width: s * 0.08 } : { top: pos, right: 0, height: s * 0.04, width: s * 0.08 };
          return <div key={side + i} style={{ position: "absolute", background: "#C8B27A", borderRadius: 2, ...st }} />;
        }),
      )}
      <div style={{ position: "absolute", left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84, borderRadius: s * 0.06, background: "linear-gradient(145deg, #2a3330, #121816)", border: "3px solid rgba(255,255,255,0.15)", boxShadow: "0 14px 30px rgba(0,0,0,0.5)" }}>
        {Array.from({ length: n * n }).map((_, i) => {
          const col = i % n;
          const row = Math.floor(i / n);
          const on = col / n < lit - 0.001;
          const pulse = on ? 0.75 + 0.25 * Math.sin(t * 2.2 + i * 0.7 + seed) : 0.18;
          return <div key={i} style={{ position: "absolute", left: s * 0.07 + col * cell, top: s * 0.07 + row * cell, width: cell * 0.78, height: cell * 0.78, borderRadius: cell * 0.18, background: on ? NV2 : "#3a4440", opacity: pulse, boxShadow: on ? `0 0 ${cell * 0.4}px rgba(166,226,46,0.6)` : undefined }} />;
        })}
      </div>
      {locked > 0 ? (
        <div style={{ position: "absolute", left: s * 0.6, top: s * 0.32, opacity: locked, transform: `scale(${0.9 + 0.1 * locked})` }}>
          <Lock s={s * 0.26} />
        </div>
      ) : null}
    </div>
  );
};

// ---------- mascota a un lado ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "R" },
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.proposito, g: "shrug" },
  { at: T.piensas, g: "explain" },
  { at: T.pues, g: "point" },
  { at: T.cuestan, g: "explain" },
  { at: T.nucleos, g: "point" },
  { at: T.yEso, g: "shrug" },
  { at: T.desarrollador, g: "explain" },
  { at: T.n19, g: "cheer" },
  { at: T.como, g: "shrug" },
  { at: T.carga, g: "explain" },
  { at: T.levanta, g: "point" },
  { at: T.sin1, g: "explain" },
  { at: T.rtx0, g: "point" },
  { at: T.doble, g: "cheer" },
  { at: T.generar, g: "explain" },
  { at: T.eso2, g: "shrug" },
  { at: T.linux, g: "explain" },
  { at: T.probarias, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  // regla: la mascota no es lo primero que se ve: entra a los 1,3 s
  const pin = ease(t, idx === 0 ? 1.3 : cur.at + 0.15, 0.6, Easing.out(Easing.cubic));
  const pout = next ? ease(t, next.at - 0.35, 0.35, Easing.in(Easing.quad)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 2.2) * 6;
  const lean = (R ? -1 : 1) * (5 + Math.sin(t * 1.6) * 2);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.4, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (t > T.sigueme - 0.2) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.5), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- zonas ----------
// arriba: ventana principal (y 270–720); abajo: ventana de detalle que se aparta de la mascota (y 770–1290);
// subtítulos y≈1330; mascota abajo en el lateral (y 1090–1650).
const MX = 60;
const MY = 270;
const MW = 960;
const MH = 450;
const DW = 700;
const DH = 520;
const DTOP = 770;
const useDetailX = () => {
  const { t } = useT();
  const xFor = (s: Side) => (s === "R" ? 30 : 350);
  let x = xFor(SIDES[0].side);
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const p = ease(t, s.at - 0.2, 0.6, soft);
    x = x + (xFor(s.side) - x) * p;
  });
  return x;
};
const Main: React.FC<{ from: number; to: number; title: string; icon?: string; children: React.ReactNode; bodyBg?: string; enter?: Enter }> = ({ from, to, title, icon, children, bodyBg, enter = "up" }) => (
  <Pop at={from} until={to} x={MX} y={MY} from={enter}>
    <Win title={title} w={MW} h={MH} icon={icon} bodyBg={bodyBg}>
      {children}
    </Win>
  </Pop>
);
const Detail: React.FC<{ from: number; to: number; title: string; icon?: string; children: React.ReactNode; bodyBg?: string; enter?: Enter }> = ({ from, to, title, icon, children, bodyBg, enter }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Win title={title} w={DW} h={DH} icon={icon} bodyBg={bodyBg}>
        {children}
      </Win>
    </Pop>
  );
};
const BW = MW - 20;
const BH = MH - 80;
const IW = DW - 20;
const IH = DH - 80;
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>
);
const PhotoFill: React.FC<{ src: string; zoom?: number; pos?: string }> = ({ src, zoom = 0.06, pos = "50% 50%" }) => {
  const { t } = useT();
  return <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + Math.sin(t * 0.25) * zoom * 0.5 + zoom * 0.5})` }} />;
};

// ---------- BLOQUE 1: gancho ----------
const HookCard: React.FC = () => {
  const { t } = useT();
  return (
    <Main from={-0.6} to={CUTS[0]} title="GeForce RTX 4090" icon="nvidia.svg" bodyBg="#000">
      <PhotoFill src={ref("og-4090.jpg")} zoom={0.1} />
      <Fade at={T.proposito - 0.1} style={{ left: 640, top: 30 }}>
        <div style={{ background: "rgba(10,14,12,0.78)", border: "2px solid rgba(242,201,76,0.6)", borderRadius: 18, padding: "10px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <Lock s={48} />
          <Label size={34} color="#F2C94C">a propósito</Label>
        </div>
      </Fade>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,${0.0 + 0.25 * ease(t, T.medio, 0.8)}), transparent 60%)` }} />
    </Main>
  );
};
const HookGauge: React.FC = () => {
  const { t } = useT();
  // sube como si fuera a ir al máximo y se queda clavada en el 50 %
  const v = 0.5 * ease(t, 0.1, 2.2, Easing.out(Easing.cubic));
  return (
    <Detail from={-0.6} to={CUTS[0]} title="tensor cores" icon="nvidia.svg">
      <Center style={{ top: -10 }}>
        <Gauge v={v} s={430} />
      </Center>
      <Fade at={T.medio} style={{ left: 0, right: 0, top: IH - 70, display: "flex", justifyContent: "center" }}>
        <Label size={40} color="#F2C94C">MEDIO GAS</Label>
      </Fade>
    </Detail>
  );
};

// ---------- BLOQUE 2: ¿chip peor? → mismo silicio → límite al 50 % ----------
const CheapCard: React.FC = () => {
  const { t } = useT();
  return (
    <Main from={T.piensas - 0.1} to={T.mismo - 0.2} title="GeForce RTX 3090 Ti" icon="nvidia.svg" bodyBg="#000" enter="left">
      <Img src={ref("card-3090.jpg")} style={{ position: "absolute", right: 0, top: 0, height: BH, transform: `scale(${1.02 + Math.sin(t * 0.3) * 0.02})` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 640, height: BH, background: "linear-gradient(90deg, #000 70%, transparent)" }} />
      <Fade at={T.geforce - 0.1} style={{ left: 50, top: 70 }}>
        <Label size={64} color={NV2}>GeForce</Label>
      </Fade>
      <Fade at={T.barata - 0.1} style={{ left: 50, top: 200 }}>
        <div style={{ background: CREAM, borderRadius: 14, padding: "8px 22px", transform: `rotate(-4deg)`, boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
          <Label size={40} color={INK}>más barata</Label>
        </div>
      </Fade>
      {t > T.pues ? <div style={{ position: "absolute", inset: 0, background: `rgba(118,185,0,${0.12 * ease(t, T.pues, 0.4)})` }} /> : null}
    </Main>
  );
};
const WorseChip: React.FC = () => {
  const { t } = useT();
  const q = 1 - ease(t, T.pues, 0.5);
  return (
    <Detail from={T.piensas + 0.1} to={T.mismo - 0.2} title="chip">
      <Center style={{ top: -20 }}>
        <div style={{ transform: `scale(${0.95 + Math.sin(t * 1.4) * 0.02})`, filter: `grayscale(${q * 0.8})` }}>
          <Chip s={300} lit={1} />
        </div>
      </Center>
      <Fade at={T.chip} until={T.pues - 0.1} style={{ left: 0, right: 0, top: IH - 80, display: "flex", justifyContent: "center" }}>
        <Label size={46} color="#F2C94C">¿peor?</Label>
      </Fade>
      <Fade at={T.pues} style={{ left: IW / 2 - 50, top: IH - 105 }}>
        <Check s={100} ok={false} at={T.pues} />
      </Fade>
    </Detail>
  );
};
const SameSilicon: React.FC = () => {
  const { t } = useT();
  const eq = ease(t, T.silicio, 0.5);
  return (
    <Main from={T.mismo - 0.15} to={T.diferencia - 0.2} title="GeForce  =  RTX A6000" icon="nvidia.svg" bodyBg="#0E1411">
      <Abs style={{ left: 20, top: 30, width: 420, height: 240, borderRadius: 16, overflow: "hidden" }}>
        <Img src={ref("og-3090.jpg")} style={{ width: 420, height: 240, objectFit: "cover", objectPosition: "60% 40%" }} />
      </Abs>
      <Fade at={T.profesionales - 0.3} style={{ left: 500, top: 30, width: 420, height: 240, borderRadius: 16, overflow: "hidden" }}>
        <Img src={ref("og-a6000.jpg")} style={{ width: 420, height: 240, objectFit: "cover" }} />
      </Fade>
      <Abs style={{ left: 30, top: 290 }}>
        <Label size={34} color={NV2}>GeForce</Label>
      </Abs>
      <Fade at={T.profesionales - 0.3} style={{ left: 510, top: 290 }}>
        <Label size={34} color="#E8D9A8">Profesional</Label>
      </Fade>
      <Abs style={{ left: BW / 2 - 40, top: 110, opacity: eq, transform: `scale(${0.8 + 0.2 * eq})` }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: NV, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 30px ${NV}` }}>
          <Label size={56} color={INK}>=</Label>
        </div>
      </Abs>
    </Main>
  );
};
const PriceBars: React.FC = () => {
  const { t } = useT();
  const k1 = ease(t, T.mismo + 0.2, 0.8, soft);
  const k2 = ease(t, T.cuestan - 0.1, 1.4, soft);
  return (
    <Detail from={T.mismo} to={T.diferencia - 0.2} title="precio" bodyBg="#101814">
      <Abs style={{ left: 60, top: 40, width: IW - 120, height: 260, display: "flex", alignItems: "flex-end", justifyContent: "space-around" }}>
        {[
          [0.25 * k1, NV, "GeForce"],
          [0.95 * k2, "#E8D9A8", "Pro"],
        ].map(([v, c, l], i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div style={{ width: 150, height: 260 * (v as number), borderRadius: 14, background: `linear-gradient(180deg, ${c}, rgba(0,0,0,0.25))`, boxShadow: `0 0 24px ${c}55` }} />
          </div>
        ))}
      </Abs>
      <Abs style={{ left: 60, top: 320, width: IW - 120, display: "flex", justifyContent: "space-around" }}>
        <Label size={38} color={NV2}>GeForce</Label>
        <Label size={38} color="#E8D9A8">Pro</Label>
      </Abs>
      <Fade at={T.muchisimo} style={{ left: IW - 112, top: 60 }}>
        <Label size={40} color="#E8D9A8">€€€€</Label>
      </Fade>
    </Detail>
  );
};
const CappedCores: React.FC = () => {
  const { t } = useT();
  const lit = 1 - 0.5 * ease(t, T.capados - 0.1, 1.0, soft);
  const lockK = ease(t, T.mitad - 0.2, 0.5);
  return (
    <Main from={T.diferencia - 0.15} to={CUTS[1]} title="núcleos de IA (tensor cores)" icon="nvidia.svg" bodyBg="#0D130F">
      <Abs style={{ left: 40, top: 25 }}>
        <Chip s={320} lit={lit} locked={lockK} seed={2} />
      </Abs>
      <Abs style={{ left: 410, top: 70, width: 480 }}>
        <Label size={36} color={SOFT}>velocidad IA</Label>
        <div style={{ marginTop: 18, height: 54, borderRadius: 27, background: "rgba(255,255,255,0.08)", position: "relative", overflow: "hidden", border: "2px solid rgba(255,255,255,0.15)" }}>
          <div style={{ height: "100%", width: `${lit * 100}%`, borderRadius: 27, background: `linear-gradient(90deg, ${NV}, ${NV2})` }} />
        </div>
        <div style={{ position: "relative", height: 70 }}>
          <div style={{ position: "absolute", left: 240 - 3, top: -64, width: 6, height: 66, background: "#F2C94C", opacity: lockK, borderRadius: 3 }} />
          <div style={{ position: "absolute", left: 190, top: 10, opacity: lockK }}>
            <Label size={44} color="#F2C94C">50%</Label>
          </div>
        </div>
      </Abs>
      <Fade at={T.limite0} style={{ left: 410, top: 270 }}>
        <Label size={52} color={CREAM}>límite</Label>
      </Fade>
    </Main>
  );
};
const LimiterDetail: React.FC = () => {
  const { t } = useT();
  const v = 1 - 0.5 * ease(t, T.capados - 0.1, 1.0, soft);
  return (
    <Detail from={T.diferencia} to={CUTS[1]} title="limitador" icon="nvidia.svg">
      <Center style={{ top: -10 }}>
        <Gauge v={v} s={420} label="TENSOR CORES" />
      </Center>
    </Detail>
  );
};

// ---------- BLOQUE 3: ¿se puede quitar? → un desarrollador → 19.000 estrellas ----------
const CanRemove: React.FC = () => {
  const { t } = useT();
  const open = ease(t, T.quitado - 0.2, 0.7, soft);
  return (
    <Main from={T.yEso} to={T.herramienta - 0.2} title="¿se puede quitar?" bodyBg="#150E26" enter="fade">
      <Center>
        <div style={{ transform: `scale(${1 + Math.sin(t * 1.5) * 0.02})`, filter: `drop-shadow(0 0 ${30 * open}px rgba(166,226,46,0.7))` }}>
          <Lock s={200} open={open} color={open > 0.5 ? NV2 : "#F2C94C"} />
        </div>
      </Center>
      <Fade at={T.yEso} until={T.desarrollador - 0.2} style={{ left: 640, top: 60 }}>
        <Label size={150} color="rgba(242,201,76,0.85)">?</Label>
      </Fade>
    </Main>
  );
};
const DevCard: React.FC = () => (
  <Detail from={T.desarrollador - 0.2} to={T.herramienta + 0.4} title="github.com/Zagitta" icon="github.svg" bodyBg="#0d1117">
    <Img src={ref("gh-top.png")} style={{ position: "absolute", width: 1100, left: -760, top: -40 }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 55%, rgba(13,17,23,0.9))" }} />
    <Fade at={T.desarrollador + 0.3} style={{ left: 30, top: IH - 90 }}>
      <Label size={40} color={CREAM}>1 desarrollador</Label>
    </Fade>
  </Detail>
);
const RepoPage: React.FC = () => {
  const { t } = useT();
  return (
    <Main from={T.herramienta - 0.15} to={CUTS[2]} title="Zagitta / gpu-unlock" icon="github.svg" bodyBg="#0d1117" enter="right">
      <Img src={ref("gh-top.png")} style={{ position: "absolute", width: BW, left: 0, top: -10 - 40 * ease(t, T.herramienta, 4, Easing.inOut(Easing.quad)) }} />
      <Fade at={T.gratis} style={{ left: 30, top: BH - 80 }}>
        <div style={{ background: NV, borderRadius: 14, padding: "6px 20px" }}>
          <Label size={38} color={INK}>gratis · open source</Label>
        </div>
      </Fade>
    </Main>
  );
};
const Stars: React.FC = () => {
  const { t } = useT();
  const n = Math.round(19400 * ease(t, T.pasa - 0.2, 1.4, Easing.out(Easing.cubic)));
  return (
    <Detail from={T.unlock - 0.1} to={CUTS[2]} title="gpu-unlock" icon="github.svg" bodyBg="#0b100c">
      <Img src={ref("readme-top.png")} style={{ position: "absolute", width: IW, left: 0, top: 0 }} />
      <Fade at={T.pasa - 0.2} style={{ left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <svg viewBox="0 0 24 24" width={90} height={90} style={{ transform: `rotate(${Math.sin(t * 1.2) * 6}deg)` }}>
          <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="#F2C94C" />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: CREAM, textShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>{n.toLocaleString("es-ES").replace(/,/g, ".")}</div>
      </Fade>
      <Fade at={T.github - 0.1} style={{ left: 0, right: 0, top: 340, display: "flex", justifyContent: "center" }}>
        <Label size={38} color={SOFT}>estrellas en GitHub</Label>
      </Fade>
    </Detail>
  );
};

// ---------- BLOQUE 4: ¿cómo? → se carga antes que el driver → sin BIOS ni repetir ----------
const BOOT = [
  { at: () => T.encender, s: "[ 0.00] encendiendo…" },
  { at: () => T.antes - 0.2, s: "[ 0.41] gpu_unlock: GeForce RTX detectada" },
  { at: () => T.levanta, s: "[ 0.42] gpu_unlock: tensor cores 50% → 100%" },
  { at: () => T.driver1 + 0.2, s: "[ 1.07] nvidia: driver oficial cargado" },
];
const HowBoot: React.FC = () => {
  const { t } = useT();
  return (
    <Main from={T.como - 0.2} to={T.sin1 - 0.25} title="arranque · linux" icon="linux.svg" bodyBg="#07100b" enter="fade">
      {t < T.carga - 0.1 ? (
        <Center>
          <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: 1 - ease(t, T.carga - 0.4, 0.3) }}>
            <div style={{ width: 230, height: 150, borderRadius: 18, border: "3px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.05)" }}>
              <Label size={40} color={SOFT}>driver</Label>
            </div>
            <Label size={120} color="rgba(110,230,200,0.9)">?</Label>
          </div>
        </Center>
      ) : null}
      {BOOT.map((l, i) => {
        const at = l.at();
        if (t < at) return null;
        const hi = i === 2;
        return (
          <div key={i} style={{ position: "absolute", left: 30, top: 40 + i * 74, fontFamily: MONO, fontWeight: 700, fontSize: 31, color: hi ? NV2 : "rgba(220,240,225,0.85)", opacity: ease(t, at, 0.3), background: hi ? "rgba(118,185,0,0.14)" : "transparent", borderRadius: 8, padding: "2px 10px", whiteSpace: "nowrap" }}>
            {l.s.slice(0, Math.max(0, Math.floor((t - at) * 45)))}
          </div>
        );
      })}
    </Main>
  );
};
const BootOrder: React.FC = () => {
  const { t } = useT();
  const steps = [
    { at: T.encender, label: "encender", c: "rgba(255,255,255,0.8)" },
    { at: T.antes, label: "gpu_unlock", c: NV2 },
    { at: T.nvidia1 - 0.2, label: "driver Nvidia", c: "#9ad7ff" },
  ];
  const v = 0.5 + 0.5 * ease(t, T.levanta, 1.0, soft);
  const pw = 1 - ease(t, T.encender - 0.3, 0.3);
  return (
    <Detail from={T.como} to={T.sin1 - 0.25} title="orden de carga" icon="linux.svg" bodyBg="#08130f">
      {pw > 0 ? (
        <Center style={{ opacity: pw }}>
          <svg viewBox="0 0 100 100" width={200} height={200} style={{ filter: `drop-shadow(0 0 ${12 + Math.sin(t * 3) * 6}px rgba(110,230,200,0.8))` }}>
            <path d="M32 26 A32 32 0 1 0 68 26" stroke="rgba(110,230,200,0.95)" strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M50 12 V48" stroke="rgba(110,230,200,0.95)" strokeWidth={9} strokeLinecap="round" />
          </svg>
        </Center>
      ) : null}
      {steps.map((s, i) => {
        const k = ease(t, s.at, 0.45);
        return (
          <div key={i} style={{ position: "absolute", left: 30, top: 30 + i * 92, display: "flex", alignItems: "center", gap: 16, opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
            <div style={{ width: 54, height: 54, borderRadius: "50%", border: `4px solid ${s.c}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 28, color: s.c }}>{i + 1}</div>
            <Label size={36} color={s.c}>{s.label}</Label>
          </div>
        );
      })}
      <Abs style={{ left: IW - 300, top: 130, opacity: ease(t, T.levanta - 0.3, 0.4) }}>
        <Gauge v={v} s={280} label="TENSOR CORES" />
      </Abs>
    </Detail>
  );
};
const NoBios: React.FC = () => (
  <Main from={T.sin1 - 0.2} to={CUTS[3]} title="lo que NO hace falta" bodyBg="#0a1716" enter="up">
    <Abs style={{ left: 40, top: 40, width: 400, height: 290, borderRadius: 20, background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.12)" }}>
      <Abs style={{ left: 120, top: 26 }}>
        <svg viewBox="0 0 100 100" width={150} height={150}>
          <rect x={18} y={18} width={64} height={64} rx={8} fill="#26302c" stroke="#C8B27A" strokeWidth={4} />
          <text x={50} y={58} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={18} fill="#C8B27A">BIOS</text>
        </svg>
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 195, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <Check s={60} ok={false} at={T.flashear} />
        <Label size={34} color={SOFT}>flashear</Label>
      </Abs>
    </Abs>
    <Fade at={T.repetirlo - 0.2} style={{ left: 480, top: 40, width: 420, height: 290, borderRadius: 20, background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.12)" }}>
      <Abs style={{ left: 135, top: 26 }}>
        <svg viewBox="0 0 100 100" width={150} height={150}>
          <path d="M78 50 a28 28 0 1 1 -8 -20" stroke="#9ad7ff" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M72 14 L72 32 L54 32" stroke="#9ad7ff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 195, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <Check s={60} ok={false} at={T.repetirlo + 0.2} />
        <Label size={34} color={SOFT}>repetirlo</Label>
      </Abs>
    </Fade>
  </Main>
);
const DriverUpdate: React.FC = () => {
  const { t } = useT();
  const k = ease(t, T.actualizacion - 0.2, 0.8, soft);
  const ver = k < 0.5 ? "610.43" : "615.10";
  return (
    <Detail from={T.sin1} to={CUTS[3]} title="nvidia-driver" icon="nvidia.svg" bodyBg="#0a1514">
      <Abs style={{ left: 40, top: 50 }}>
        <Label size={34} color={SOFT}>versión</Label>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 70, color: "#9ad7ff", opacity: 1 - Math.abs(k - 0.5) * 0 }}>{ver}</div>
        <div style={{ marginTop: 14, height: 18, width: 300, borderRadius: 9, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${k * 100}%`, background: "#9ad7ff" }} />
        </div>
      </Abs>
      <Abs style={{ left: IW - 250, top: 50, filter: "drop-shadow(0 0 22px rgba(166,226,46,0.6))" }}>
        <Lock s={170} open={1} color={NV2} />
      </Abs>
      <Fade at={T.actualizacion + 0.4} style={{ left: 40, top: IH - 90 }}>
        <Label size={38} color={NV2}>sigue desbloqueada</Label>
      </Fade>
    </Detail>
  );
};

// ---------- BLOQUE 5: respuesta ----------
const Benchmarks: React.FC = () => {
  const { t } = useT();
  const scroll = ease(t, T.rtx0, 3.0, Easing.inOut(Easing.quad));
  return (
    <Main from={T.rtx0 - 0.2} to={T.generar - 0.25} title="pruebas de usuarios · BF16" icon="github.svg" bodyBg="#0d1117" enter="up">
      <Img src={ref("tbl1.png")} style={{ position: "absolute", width: BW, left: 0, top: 10 - scroll * 480 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "linear-gradient(180deg, transparent, #0d1117)" }} />
    </Main>
  );
};
const Double: React.FC = () => {
  const { t } = useT();
  const k1 = ease(t, T.rtx0 + 0.4, 0.8, soft);
  const k2 = ease(t, T.doble - 0.2, 1.2, soft);
  const after = Math.round(165 + (329 - 165) * k2);
  return (
    <Detail from={T.rtx0} to={T.generar - 0.25} title="RTX 4090 · TFLOPS" icon="nvidia.svg" bodyBg="#10160a">
      <Pic src={ref("og-3090.jpg")} at={T.n30 - 0.2} x={30} y={30} w={300} style={{ borderRadius: 14 }} />
      <Pic src={ref("og-4090.jpg")} at={T.n40 - 0.2} x={350} y={30} w={300} style={{ borderRadius: 14 }} />
      <Abs style={{ left: 30, top: 230, width: IW - 60 }}>
        {[
          ["antes", 165 * k1, "rgba(255,255,255,0.45)", 165],
          ["después", after * k1, NV2, after],
        ].map(([l, v, c, num], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
            <div style={{ width: 150, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: SOFT }}>{l}</div>
            <div style={{ flex: 1, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${((v as number) / 340) * 100}%`, borderRadius: 22, background: c as string }} />
            </div>
            <div style={{ width: 90, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: c as string }}>{Math.round((num as number) * k1)}</div>
          </div>
        ))}
      </Abs>
      <Fade at={T.doble} style={{ left: IW - 160, top: 160 }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: NV, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 30px ${NV}` }}>
          <Label size={54} color={INK}>×2</Label>
        </div>
      </Fade>
    </Detail>
  );
};
const ImageGen: React.FC = () => {
  const { t } = useT();
  const before = ease(t, T.generar, 3.2, Easing.linear);
  const after = ease(t, T.generar, 3.2 / 1.55, Easing.linear);
  const Frame: React.FC<{ k: number; label: string; c: string }> = ({ k, label, c }) => (
    <div style={{ width: 400 }}>
      <div style={{ width: 400, height: 240, borderRadius: 16, overflow: "hidden", position: "relative", background: "#1a1f1b", border: `3px solid ${c}` }}>
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - k) * 100}% 0)` }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F7B267 0%, #F4845F 40%, #6A4C93 100%)" }} />
          <div style={{ position: "absolute", left: 230, top: 50, width: 70, height: 70, borderRadius: "50%", background: "#FFE8A3" }} />
          <svg viewBox="0 0 400 240" width={400} height={240} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M0 240 L0 170 L90 100 L170 170 L250 110 L400 200 L400 240 Z" fill="#2E3A59" />
            <path d="M0 240 L0 200 L120 150 L230 205 L330 160 L400 190 L400 240 Z" fill="#1B2440" />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: `${k * 100}%`, height: 4, background: c, opacity: k < 1 ? 1 : 0 }} />
      </div>
      <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between" }}>
        <Label size={32} color={c}>{label}</Label>
        <Label size={32} color={SOFT}>{Math.round(k * 100)}%</Label>
      </div>
    </div>
  );
  return (
    <Main from={T.generar - 0.2} to={T.eso2 - 0.25} title="generando imagen…" bodyBg="#141a12" enter="left">
      <Abs style={{ left: 40, top: 25 }}>
        <Frame k={before} label="antes" c="rgba(255,255,255,0.55)" />
      </Abs>
      <Abs style={{ left: 500, top: 25 }}>
        <Frame k={after} label="con unlock" c={NV2} />
      </Abs>
    </Main>
  );
};
const Plus55: React.FC = () => {
  const { t } = useT();
  const n = Math.round(55 * ease(t, T.n55 - 0.3, 1.0, Easing.out(Easing.cubic)));
  return (
    <Detail from={T.imagenes} to={T.eso2 - 0.25} title="imágenes (SDXL, ComfyUI)" icon="nvidia.svg" bodyBg="#10160a">
      <Center>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 190, color: NV2, textShadow: "0 0 40px rgba(166,226,46,0.45)" }}>+{n}%</div>
          <Fade at={T.rapido - 0.1} style={{ position: "relative" }}>
            <Label size={44} color={CREAM}>más rápido</Label>
          </Fade>
        </div>
      </Center>
    </Detail>
  );
};
const LinuxOnly: React.FC = () => (
  <Main from={T.eso2 - 0.2} to={T.probarias - 0.25} title="eso sí…" bodyBg="#12160c" enter="up">
    <Fade at={T.eso2 + 0.3} style={{ left: 60, top: 40, display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ width: 200, height: 200, borderRadius: 40, background: "#F4F1E4", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
        <Img src={ref("linux.svg")} style={{ width: 140, height: 140 }} />
      </div>
      <div>
        <Label size={64} color={CREAM}>solo Linux</Label>
        <div style={{ height: 14 }} />
        <Label size={34} color={SOFT}>Windows: no oficial</Label>
      </div>
    </Fade>
    <Fade at={T.n50 - 0.2} style={{ left: 60, top: 290, display: "flex", alignItems: "center", gap: 20 }}>
      <Check s={64} ok={false} at={T.n50} />
      <Label size={44} color={CREAM}>RTX 50</Label>
    </Fade>
    <Fade at={T.juegos - 0.2} style={{ left: 480, top: 290, display: "flex", alignItems: "center", gap: 20 }}>
      <svg viewBox="0 0 100 64" width={90} height={58}>
        <path d="M20 8 H80 a18 18 0 0 1 18 22 L92 52 a10 10 0 0 1 -17 4 L64 44 H36 L25 56 a10 10 0 0 1 -17 -4 L2 30 A18 18 0 0 1 20 8z" fill="#cfd6cf" />
        <rect x={20} y={22} width={6} height={18} fill="#2a332e" />
        <rect x={14} y={28} width={18} height={6} fill="#2a332e" />
        <circle cx={72} cy={26} r={5} fill="#2a332e" />
        <circle cx={82} cy={36} r={5} fill="#2a332e" />
      </svg>
      <Label size={44} color={CREAM}>juegos +0%</Label>
    </Fade>
  </Main>
);
const Rtx50: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.eso2} to={T.probarias - 0.25} title="compatibilidad" icon="nvidia.svg" bodyBg="#10140c">
      {[
        ["RTX 20", "experimental", "#F2C94C", T.eso2 + 0.3],
        ["RTX 30", "sí", NV2, T.eso2 + 0.5],
        ["RTX 40", "sí", NV2, T.eso2 + 0.7],
        ["RTX 50", "no", RED, T.n50 - 0.1],
      ].map(([n, s, c, at], i) => {
        const k = ease(t, at as number, 0.4);
        return (
          <div key={i} style={{ position: "absolute", left: 40, top: 30 + i * 100, width: IW - 80, height: 80, borderRadius: 18, background: "rgba(255,255,255,0.05)", border: `2px solid ${c}55`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", boxSizing: "border-box", opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
            <Label size={38} color={CREAM}>{n}</Label>
            <Label size={34} color={c as string}>{s}</Label>
          </div>
        );
      })}
    </Detail>
  );
};
const Comment: React.FC = () => {
  const { t } = useT();
  return (
    <Main from={T.probarias - 0.2} to={T.sigueme - 0.55} title="comentarios" bodyBg="#14190e" enter="fade">
      <Abs style={{ left: 70, top: 60, width: 800 }}>
        <div style={{ background: CREAM, borderRadius: 34, padding: "30px 40px", display: "flex", alignItems: "center", gap: 28, boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
          <Img src={ref("nvidia.svg")} style={{ width: 120, height: 120 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: INK, lineHeight: 1.05 }}>¿Lo probarías en tu gráfica?</div>
        </div>
      </Abs>
      <Abs style={{ left: 260, top: 290, display: "flex", gap: 20 }}>
        {["Sí", "No", "No tengo Nvidia"].map((s, i) => (
          <div key={s} style={{ opacity: ease(t, T.probarias + 0.2 + i * 0.15, 0.4), background: i === 0 ? NV : i === 1 ? RED : "#5a6b60", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 32, borderRadius: 40, padding: "10px 24px", whiteSpace: "nowrap" }}>{s}</div>
        ))}
      </Abs>
    </Main>
  );
};
const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.86)", transformOrigin: "50% 20%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={330} />
    </Abs>
  );
};

// ---------- subtítulos: estilo TikTok limpio (2–3 palabras, sin cajas) ----------
const KEY = new Set(["nvidia", "ia", "medio", "gas", "proposito", "geforce", "barata", "peor", "no", "mismo", "silicio", "muchisimo", "limite", "mitad", "quitar", "desarrollador", "gratis", "gpu", "unlock", "19.000", "github", "driver", "encender", "antes", "bios", "doble", "55%", "linux", "50", "juegos", "nada", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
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
const Captions: React.FC = () => {
  const { t } = useT();
  const dx = useDetailX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const p = ease(t, c[0].start - 0.08, 0.16);
  return (
    <Abs style={{ top: 1322, left: dx, width: DW, display: "flex", justifyContent: "center", gap: 14, opacity: 0.4 + 0.6 * p, transform: `translateY(${(1 - p) * 8}px)` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: -1, color: key ? NV2 : "#fff", WebkitTextStroke: "2px rgba(0,0,0,0.85)", paintOrder: "stroke fill", textShadow: "0 4px 10px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};
const Brand: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 200, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: CREAM, background: "rgba(0,0,0,0.3)", borderRadius: 20, padding: "6px 22px", border: `2px solid ${NV}88` }}>noticiasde.ia</div>
  </Abs>
);

export const GpuReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.5);
  // cámara que respira despacio, sin golpes ni sacudidas
  const cam = `scale(${1.0 + Math.sin(t * 0.5) * 0.008}) rotate(${Math.sin(t * 0.35) * 0.3}deg)`;
  return (
    <AbsoluteFill style={{ background: "#06130A", overflow: "hidden" }}>
      <Board />
      <AbsoluteFill style={{ transform: cam }}>
        <HookCard />
        <HookGauge />
        <CheapCard />
        <WorseChip />
        <SameSilicon />
        <PriceBars />
        <CappedCores />
        <LimiterDetail />
        <CanRemove />
        <DevCard />
        <RepoPage />
        <Stars />
        <HowBoot />
        <BootOrder />
        <NoBios />
        <DriverUpdate />
        <Benchmarks />
        <Double />
        <ImageGen />
        <Plus55 />
        <LinuxOnly />
        <Rtx50 />
        <Comment />
        <Outro />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,3,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/gpu-unlock.wav")} />
    </AbsoluteFill>
  );
};
