// Vídeo: The Hugging Bay, "el Pirate Bay de la IA" (2026-11-11). ~28 s, voz Emilio.
// Referencia: reel DcBvJrluk0q (@wutronicai) sobre el post de X de @RoundtableSpace.
// Mundo visual: puerto pirata al atardecer (mar con olas, barcos desenfocados, faroles) con ventanas de navegador
// modernas y pergaminos que se abren y sustituyen cada 2-3 s. Capturas reales de huggingbay.xyz.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/fraunces/900.css";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../huggingbay.timing.json";
import envJson from "../huggingbay.env.json";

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
const R = (f: string) => staticFile(`refs/huggingbay/${f}`);
const MONT = "Montserrat, sans-serif";
const INK = "#18222F";
const GREEN = "#1FB45A";
const RED = "#E8323F";
const PARCH = "#F3E3BF";

export const T = {
  pirate: A("pirate"),
  pero: A("pero", 0),
  intel: A("inteligencia", 0),
  se: A("se", 0),
  hugging: A("hugging"),
  post: A("post"),
  n200: A("200.000"),
  visitas: A("visitas"),
  peroQ: A("pero", 1),
  baja: A("baja"),
  ojo: A("ojo"),
  n170: A("170.000"),
  modelos: A("modelos"),
  gratis: A("gratis"),
  sin0: A("sin", 0),
  cuenta: A("cuenta"),
  es: A("es", 0),
  pirata: A("pirata"),
  para: A("para"),
  no: A("no"),
  ilegal: A("ilegal"),
  son: A("son"),
  abiertas: A("abiertas"),
  llama: A("llama", 1),
  qwen: A("qwen"),
  mira: A("mira"),
  ordenador: A("ordenador"),
  caben: A("caben"),
  funcionan: A("funcionan"),
  sin1: A("sin", 1),
  cual: A("cual"),
  probarias: A("probarias"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cambio de fondo, flash, mascota cambia de lado)
const CUTS = [T.se - 0.1, T.ojo - 0.08, T.es - 0.08, T.no - 0.08, T.mira - 0.1, T.cual - 0.1, T.sigueme - 0.12];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondo: puerto pirata, la paleta cambia por bloque ----------
type Pal = { sky1: string; sky2: string; sea1: string; sea2: string; glow: string };
const PALS: Pal[] = [
  { sky1: "#1b1036", sky2: "#5a2a6e", sea1: "#1d2457", sea2: "#0b1030", glow: "rgba(255,170,90,0.35)" }, // noche morada
  { sky1: "#3a1f5c", sky2: "#e0794a", sea1: "#2b3f7a", sea2: "#101a3c", glow: "rgba(255,190,110,0.45)" }, // atardecer
  { sky1: "#0d1b2e", sky2: "#235a73", sea1: "#0f3b4f", sea2: "#06141f", glow: "rgba(120,240,255,0.30)" }, // tormenta
  { sky1: "#3a0f1c", sky2: "#b8392f", sea1: "#3b1a3a", sea2: "#140818", glow: "rgba(255,90,70,0.40)" }, // rojo "pirata"
  { sky1: "#0f3540", sky2: "#3fc3b8", sea1: "#145a6a", sea2: "#08242e", glow: "rgba(150,255,230,0.40)" }, // amanecer turquesa
  { sky1: "#2a1d4f", sky2: "#f0a54a", sea1: "#22406e", sea2: "#0c1734", glow: "rgba(255,210,120,0.50)" }, // dorado
  { sky1: "#28154a", sky2: "#a0559a", sea1: "#25306a", sea2: "#0d1235", glow: "rgba(255,160,200,0.40)" },
  { sky1: "#1b1036", sky2: "#5a2a6e", sea1: "#1d2457", sea2: "#0b1030", glow: "rgba(20,211,214,0.35)" },
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, p: number) => {
  const x = hex(a);
  const y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * p)).join(",")})`;
};
const usePal = () => {
  const { t } = useT();
  let idx = 0;
  CUTS.forEach((c, i) => {
    if (t >= c) idx = i + 1;
  });
  const prev = PALS[Math.max(0, idx - 1)];
  const cur = PALS[idx];
  const p = idx === 0 ? 1 : ease(t, CUTS[idx - 1], 0.45);
  return {
    sky1: mix(prev.sky1, cur.sky1, p),
    sky2: mix(prev.sky2, cur.sky2, p),
    sea1: mix(prev.sea1, cur.sea1, p),
    sea2: mix(prev.sea2, cur.sea2, p),
    glow: p > 0.5 ? cur.glow : prev.glow,
  };
};
const Ship: React.FC<{ s: number; color: string }> = ({ s, color }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M10 70 L90 70 L78 86 L22 86Z" fill={color} />
    <rect x={48} y={14} width={4} height={56} fill={color} />
    <path d="M52 18 Q76 30 52 46Z" fill={color} />
    <path d="M48 20 Q22 34 48 54Z" fill={color} />
    <path d="M52 50 Q70 56 52 66Z" fill={color} />
    <rect x={48} y={8} width={14} height={8} fill={color} />
  </svg>
);
const Harbor: React.FC = () => {
  const { t, frame } = useT();
  const P = usePal();
  const H0 = 1180; // horizonte
  const lightning = Math.max(0, 1 - Math.abs(t - T.ojo - 0.05) / 0.12) + Math.max(0, 1 - Math.abs(t - T.ojo - 0.32) / 0.08) * 0.6;
  const wave = (y: number, amp: number, len: number, sp: number, ph: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x <= 1080; x += 30) d += ` L${x} ${y + Math.sin(x / len + t * sp + ph) * amp}`;
    return d + " L1080 1920 L0 1920Z";
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${P.sky1} 0%, ${P.sky2} 62%, ${P.sea1} 62%, ${P.sea2} 100%)` }}>
      {/* sol / luna con halo */}
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.3) * 120, top: H0 - 820, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${P.glow} 0%, transparent 55%)` }} />
      <div style={{ position: "absolute", left: 640 + Math.sin(t * 0.2) * 40, top: H0 - 260, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,235,190,0.9), rgba(255,200,120,0.4) 55%, transparent 72%)", filter: "blur(6px)" }} />
      {/* estrellas */}
      {Array.from({ length: 40 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: rnd(i + 9) * 900, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.25 + 0.35 * Math.abs(Math.sin(t * 1.5 + i)) }} />
      ))}
      {/* barcos lejanos desenfocados */}
      {Array.from({ length: 6 }).map((_, i) => {
        const x = ((rnd(i + 3) * 1400 + t * (14 + i * 5)) % 1400) - 200;
        const s = 90 + rnd(i + 7) * 120;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: H0 - s * 0.85 + Math.sin(t * 1.4 + i) * 6, filter: `blur(${2 + (i % 3) * 2}px)`, opacity: 0.55, transform: `rotate(${Math.sin(t * 1.2 + i) * 3}deg)` }}>
            <Ship s={s} color="rgba(10,8,25,0.85)" />
          </div>
        );
      })}
      {/* olas */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={wave(H0 + 10, 8, 60, 1.6, 0)} fill={P.sea1} opacity={0.7} />
        <path d={wave(H0 + 150, 14, 80, 1.3, 2)} fill={P.sea2} opacity={0.55} />
        <path d={wave(H0 + 340, 20, 110, 1.0, 4)} fill={P.sea2} opacity={0.8} />
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={(rnd(i + 30) * 1080 + t * 30) % 1080} x2={((rnd(i + 30) * 1080 + t * 30) % 1080) + 60 + rnd(i) * 80} y1={H0 + 40 + rnd(i + 50) * 600} y2={H0 + 40 + rnd(i + 50) * 600} stroke="rgba(255,220,170,0.35)" strokeWidth={4} strokeLinecap="round" />
        ))}
      </svg>
      {/* faroles desenfocados en primer plano */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: [-60, 860, 420][i] + Math.sin(t * 0.7 + i) * 20, top: [380, 760, 1500][i], width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,90,0.55), transparent 65%)", filter: "blur(14px)" }} />
      ))}
      {/* niebla */}
      <div style={{ position: "absolute", left: -200 + Math.sin(t * 0.4) * 80, top: H0 - 120, width: 1500, height: 260, background: "radial-gradient(ellipse, rgba(255,255,255,0.12), transparent 70%)", filter: "blur(20px)" }} />
      {lightning > 0 ? <AbsoluteFill style={{ background: `rgba(210,240,255,${lightning * 0.45})` }} /> : null}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.16, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; rot?: number; from?: "zoom" | "left" | "right" | "up" | "down" }> = ({
  at,
  until = 999,
  x,
  y,
  children,
  origin = "50% 50%",
  rot = 0,
  from = "zoom",
}) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.25) return null;
  const p = sp(at, 220, 15);
  const out = ease(t, until, 0.22, Easing.in(Easing.cubic));
  const d = 1 - p;
  const off = { zoom: [0, 0], left: [-700, 0], right: [700, 0], up: [0, -600], down: [0, 600] }[from];
  const s = from === "zoom" ? 0.5 + 0.5 * p : 1;
  return (
    <Abs
      style={{
        left: x + off[0] * d,
        top: y + off[1] * d + out * 120,
        transform: `scale(${s * (1 - out * 0.4)}) rotate(${rot + d * (from === "zoom" ? -8 : 0) + Math.sin(t * 1.3 + x) * 0.6}deg)`,
        opacity: clamp01(p * 3) * (1 - out),
        transformOrigin: origin,
      }}
    >
      {children}
    </Abs>
  );
};
const Browser: React.FC<{ w: number; h: number; url: string; typedFrom?: number; children: React.ReactNode; dark?: boolean }> = ({ w, h, url, typedFrom, children, dark }) => {
  const { t } = useT();
  const shown = typedFrom !== undefined ? url.slice(0, Math.max(0, Math.floor((t - typedFrom) * 28))) : url;
  return (
    <div style={{ width: w, height: h, borderRadius: 26, overflow: "hidden", background: dark ? "#111" : "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,255,255,0.15)", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 74, background: dark ? "#202124" : "#ECEDF0", display: "flex", alignItems: "center", gap: 12, padding: "0 22px", flexShrink: 0 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
        ))}
        <div style={{ flex: 1, marginLeft: 14, height: 46, borderRadius: 23, background: dark ? "#35363a" : "#fff", display: "flex", alignItems: "center", padding: "0 20px", gap: 10, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: dark ? "#ddd" : "#333" }}>
          <svg width={18} height={22} viewBox="0 0 18 22">
            <rect x={2} y={9} width={14} height={11} rx={2} fill={dark ? "#ddd" : "#555"} />
            <path d="M5 9 V6 Q5 2 9 2 Q13 2 13 6 V9" stroke={dark ? "#ddd" : "#555"} strokeWidth={2.4} fill="none" />
          </svg>
          {shown}
        </div>
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
    </div>
  );
};
const Shot: React.FC<{ src: string; w: number; y?: number; x?: number; scale?: number }> = ({ src, w, y = 0, x = 0, scale = 1 }) => (
  <Img src={R(src)} style={{ position: "absolute", left: x, top: y, width: w * scale }} />
);
const Parchment: React.FC<{ w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div
    style={{
      width: w,
      height: h,
      position: "relative",
      background: `radial-gradient(ellipse at 50% 40%, #FBF1D6 0%, ${PARCH} 55%, #D9BF8A 100%)`,
      borderRadius: 18,
      boxShadow: "inset 0 0 60px rgba(120,80,30,0.45), 0 40px 90px rgba(0,0,0,0.5)",
      border: "4px solid #8a6230",
      ...style,
    }}
  >
    {children}
  </div>
);
const Stamp: React.FC<{ at: number; children: React.ReactNode; color: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, color, size = 90, rot = -12, style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 320, 14);
  return (
    <div
      style={{
        position: "absolute",
        transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`,
        opacity: clamp01(p * 3) * 0.92,
        fontFamily: MONT,
        fontWeight: 900,
        fontSize: size,
        color,
        border: `10px solid ${color}`,
        borderRadius: 18,
        padding: "0 26px",
        letterSpacing: 4,
        whiteSpace: "nowrap",
        mixBlendMode: "multiply",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
const Arrow: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <path d="M20 4 V28 M9 18 L20 30 L31 18" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6 35 H34" stroke={color} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// ---------- escenas ----------
// 1. Gancho: logo real del Pirate Bay desde el fotograma 0 → la IA "se pone el parche"
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const end = CUTS[0];
  if (t > end + 0.1) return null;
  const slide = ease(t, T.pero, 0.45, Easing.inOut(Easing.cubic));
  const out = ease(t, end - 0.2, 0.25, Easing.in(Easing.cubic));
  const pHF = sp(T.intel - 0.05, 200, 12);
  const z = 1 + t * 0.03;
  return (
    <>
      <Abs style={{ left: 140 - slide * 100, top: 300 - slide * 40 - out * 800, transform: `scale(${(1 - slide * 0.5) * z}) rotate(${-3 + Math.sin(t * 2) * 1.5}deg)`, transformOrigin: "0% 0%" }}>
        <Parchment w={800} h={820}>
          <Img src={R("tpb.png")} style={{ position: "absolute", left: 90, top: 30, width: 620 }} />
        </Parchment>
      </Abs>
      {t > T.intel - 0.06 ? (
        <Abs style={{ left: 520, top: 640 - out * 900, opacity: clamp01(pHF * 3), transform: `scale(${(0.3 + 0.7 * pHF) * 0.88}) rotate(${(1 - pHF) * 30 + Math.sin(t * 3) * 3}deg)` }}>
          <div style={{ position: "relative", width: 520, height: 520 }}>
            <div style={{ position: "absolute", inset: -60, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,80,0.45), transparent 65%)" }} />
            <Img src={R("hf.png")} style={{ position: "absolute", left: 0, top: 30, width: 520 }} />
            {/* parche pirata */}
            <svg width={520} height={520} viewBox="0 0 520 520" style={{ position: "absolute", left: 0, top: 30 }}>
              <path d="M70 150 Q260 90 470 230" stroke="#111" strokeWidth={14} fill="none" />
              <ellipse cx={330} cy={192} rx={62} ry={52} fill="#111" />
              {/* pañuelo */}
              <path d="M90 140 Q260 -20 440 150 Q260 100 90 140Z" fill={RED} stroke="#111" strokeWidth={8} />
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} cx={170 + i * 60} cy={90 - Math.abs(i - 1.5) * 12} r={9} fill="#fff" />
              ))}
            </svg>
          </div>
        </Abs>
      ) : null}
      <Burst at={T.intel} x={760} y={900} color={K.amber} r={420} />
    </>
  );
};

// 2. Se llama The Hugging Bay + post de X + visitas
const Intro: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const until = T.peroQ - 0.12;
  const shrink = ease(t, T.post - 0.1, 0.4, Easing.inOut(Easing.cubic));
  const views = Math.round(234000 * ease(t, T.n200 - 0.1, 1.0));
  const pV = sp(T.n200 - 0.1, 240, 13);
  return (
    <>
      <Pop at={CUTS[0] + 0.05} until={until} x={60} y={300} from="zoom" origin="50% 0%">
        <div style={{ transform: `scale(${1 - shrink * 0.3}) translate(${shrink * 230}px, ${-shrink * 20}px)`, transformOrigin: "100% 0%" }}>
          <Browser w={960} h={620} url="huggingbay.xyz" typedFrom={CUTS[0] + 0.1}>
            <Shot src="hb_home_top.png" w={960} y={-ease(t, T.hugging, 2.2) * 40} />
          </Browser>
        </div>
      </Pop>
      <Pop at={T.post - 0.05} until={until} x={50} y={640} from="left" rot={-3}>
        <div style={{ width: 640, borderRadius: 24, overflow: "hidden", background: "#000", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", border: "3px solid #2f3336" }}>
          <Img src={R("tweet_crop.png")} style={{ width: 640, display: "block" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 26px 22px", fontFamily: SANS, color: "#e7e9ea", fontSize: 30 }}>
            <svg width={34} height={34} viewBox="0 0 24 24">
              <path d="M3 20 V12 M9 20 V6 M15 20 V10 M21 20 V3" stroke="#e7e9ea" strokeWidth={2.6} strokeLinecap="round" />
            </svg>
            <span style={{ fontWeight: 900, fontSize: 30 + 10 * pV * (t < T.visitas + 0.6 ? 1 : 0.6), color: t > T.n200 ? "#fff" : "#888" }}>{views >= 234000 ? "234K" : views.toLocaleString("es-ES")}</span>
            <span style={{ color: "#71767b" }}>Visualizaciones</span>
          </div>
        </div>
      </Pop>
    </>
  );
};

// 3. ¿Pero qué se baja ahí? → descarga misteriosa
const Mystery: React.FC = () => {
  const { t } = useT();
  const until = T.ojo - 0.1;
  const prog = clamp01((t - T.baja) / 0.9);
  return (
    <Pop at={T.peroQ - 0.05} until={until} x={150} y={420} from="zoom">
      <div style={{ width: 780, padding: 40, borderRadius: 30, background: "rgba(22,24,34,0.92)", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", border: "2px solid rgba(255,255,255,0.12)", fontFamily: SANS, color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 120, height: 150, borderRadius: 16, background: "linear-gradient(160deg,#2b3550,#161b2b)", border: "3px solid rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: 80, color: K.amber, transform: `rotate(${Math.sin(t * 8) * 4}deg)` }}>?</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38 }}>??????.gguf</div>
            <div style={{ marginTop: 22, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", background: `linear-gradient(90deg, ${K.teal}, ${K.tealSoft})` }} />
            </div>
            <div style={{ marginTop: 14, fontSize: 28, color: K.dim }}>{Math.round(prog * 100)}%</div>
          </div>
          <div style={{ transform: `translateY(${Math.sin(t * 7) * 8}px)` }}>
            <Arrow s={80} color={K.teal} />
          </div>
        </div>
      </div>
    </Pop>
  );
};

// 4. Re-gancho: 178.970 modelos, gratis, sin cuenta
const Catalog: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const until = T.es - 0.12;
  const n = Math.round(178970 * ease(t, T.n170 - 0.15, 0.9, Easing.out(Easing.quad)));
  const pN = sp(T.n170 - 0.15, 240, 12);
  return (
    <>
      <Pop at={T.ojo - 0.05} until={until} x={60} y={290} from="up" origin="50% 0%">
        <div style={{ transform: `scale(${1 - 0.3 * ease(t, T.n170 - 0.3, 0.35, Easing.inOut(Easing.cubic))})`, transformOrigin: "50% 0%" }}>
          <Browser w={960} h={560} url="huggingbay.xyz/models">
            <Shot src="hb_models.png" w={960} y={-60 - ease(t, T.ojo, 3.5) * 180} />
          </Browser>
        </div>
      </Pop>
      {t > T.n170 - 0.2 && t < until + 0.25 ? (
        <Abs style={{ left: 0, right: 0, top: 710, display: "flex", justifyContent: "center", opacity: clamp01(pN * 3) * (1 - ease(t, until, 0.2)), transform: `scale(${0.6 + 0.4 * pN})` }}>
          <div style={{ background: INK, borderRadius: 28, padding: "18px 46px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", border: `4px solid ${K.teal}`, textAlign: "center" }}>
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 120, color: "#fff", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("es-ES")}</div>
            <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 44, color: K.teal, marginTop: 6 }}>modelos de IA</div>
          </div>
        </Abs>
      ) : null}
      <Pop at={T.gratis - 0.05} until={until} x={90} y={975} from="left" rot={-4}>
        <div style={{ width: 300, height: 170, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: 96, color: GREEN, boxShadow: "0 24px 60px rgba(0,0,0,0.5)", position: "relative" }}>
          0 €
          <div style={{ position: "absolute", left: -18, top: 60, width: 36, height: 36, borderRadius: 18, background: "#ddd", border: "4px solid #999" }} />
        </div>
      </Pop>
      <Pop at={T.sin0 - 0.05} until={until} x={470} y={960} from="right" rot={3}>
        <div style={{ width: 470, padding: "26px 30px", borderRadius: 24, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", fontFamily: SANS, position: "relative" }}>
          <div style={{ fontWeight: 800, fontSize: 34, color: "#111" }}>Sign in</div>
          {["Email"].map((l) => (
            <div key={l} style={{ marginTop: 14, height: 54, borderRadius: 12, border: "2px solid #ccc", fontSize: 24, color: "#aaa", padding: "0 16px", lineHeight: "50px" }}>{l}</div>
          ))}
          <Stamp at={T.cuenta - 0.15} color={RED} size={100} rot={-12} style={{ left: 150, top: 10 }}>
            NO
          </Stamp>
        </div>
      </Pop>
    </>
  );
};

// 5. ¿Es pirata? cartel de "se busca" → sello LEGAL
const Wanted: React.FC = () => {
  const { t } = useT();
  const until = T.son - 0.22;
  const shake = t < T.no ? Math.sin(t * 30) * 2 : 0;
  return (
    <>
      <Pop at={T.es - 0.05} until={until} x={170} y={300} from="up" rot={-2}>
        <div style={{ transform: `rotate(${shake}deg)` }}>
          <Parchment w={740} h={800}>
            <div style={{ textAlign: "center", fontFamily: "'Fraunces', Georgia, serif", fontWeight: 900, fontSize: 110, color: "#3b2410", marginTop: 30, letterSpacing: 6 }}>SE BUSCA</div>
            <div style={{ margin: "26px auto 0", width: 560, height: 300, background: "#fff", border: "6px solid #3b2410", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Img src={R("hb_logo.png")} style={{ width: 500 }} />
            </div>
            <div style={{ textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 70, color: "#7a1d14", marginTop: 34 }}>¿PIRATA?</div>
            <Stamp at={T.no - 0.05} color={GREEN} size={120} rot={-14} style={{ left: 140, top: 330 }}>
              LEGAL
            </Stamp>
          </Parchment>
        </div>
      </Pop>
      <Pop at={T.para - 0.05} until={T.no - 0.1} x={720} y={1000} from="right">
        <svg width={220} height={170} viewBox="0 0 110 85">
          <rect x={14} y={6} width={82} height={54} rx={5} fill="#2b2f3a" stroke="#fff" strokeWidth={3} />
          <path d="M4 66 H106 L98 78 H12Z" fill="#c9ced6" stroke="#fff" strokeWidth={3} />
          <text x={55} y={47} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={38} fill={K.amber}>
            ?
          </text>
        </svg>
      </Pop>
    </>
  );
};

// 6. IAs abiertas: candado que se abre + Llama y Qwen
const Open: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const until = T.mira - 0.35;
  const pOpen = sp(T.abiertas, 200, 12);
  return (
    <>
      <Pop at={T.son + 0.05} until={until} x={340} y={290} from="zoom">
        <div style={{ position: "relative", width: 400, height: 380 }}>
          <div style={{ position: "absolute", inset: -40, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}55, transparent 65%)` }} />
          <svg width={400} height={380} viewBox="0 0 100 95" style={{ overflow: "visible" }}>
            <g transform={`translate(0 ${-pOpen * 14})`}>
              <path d="M28 44 V28 Q28 8 50 8 Q72 8 72 28 V44" stroke="#E9EDF2" strokeWidth={9} fill="none" strokeLinecap="round" />
            </g>
            <rect x={16} y={42} width={68} height={48} rx={9} fill={K.teal} stroke={INK} strokeWidth={4} />
            <circle cx={50} cy={62} r={7} fill={INK} />
            <rect x={47} y={64} width={6} height={14} fill={INK} />
          </svg>
          <div style={{ position: "absolute", left: -20, right: -20, bottom: -36, display: "flex", justifyContent: "center", gap: 14 }}>
            {["Apache-2.0", "MIT"].map((l, i) => (
              <div key={l} style={{ opacity: clamp01((t - T.abiertas - 0.15 * i) * 5), fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#fff", background: "rgba(10,20,30,0.75)", border: "2px solid rgba(255,255,255,0.3)", borderRadius: 12, padding: "6px 16px" }}>{l}</div>
            ))}
          </div>
        </div>
      </Pop>
      {[
        { at: T.llama, src: "meta.png", name: "Llama", by: "Meta", x: 90 },
        { at: T.qwen, src: "qwen.png", name: "Qwen", by: "Alibaba", x: 560 },
      ].map((m) => (
        <Pop key={m.name} at={m.at - 0.08} until={until} x={m.x} y={780} from="zoom" rot={m.x < 300 ? -3 : 3}>
          <div style={{ width: 430, height: 330, borderRadius: 30, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Img src={R(m.src)} style={{ width: 170, height: 170, objectFit: "contain" }} />
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 56, color: INK }}>{m.name}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#777" }}>{m.by}</div>
          </div>
        </Pop>
      ))}
    </>
  );
};

// 7. Mira tu ordenador → cuáles caben → funcionan sin internet
const Fit: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const until = T.cual - 0.12;
  const swap = ease(t, T.funcionan - 0.15, 0.35, Easing.inOut(Easing.cubic));
  const click = T.ordenador + 0.35;
  const cur = ease(t, T.mira + 0.1, 0.55, Easing.inOut(Easing.cubic));
  const pWifi = sp(T.sin1 - 0.1, 240, 12);
  // 16 GB en la captura recortada: ~ (183/1773 de ancho, 150/1152 de alto)
  const W = 960;
  const sc = W / 1773;
  return (
    <>
      <Pop at={T.mira + 0.02} until={until} x={60} y={300} from="left" origin="0% 0%">
        <div style={{ transform: `scale(${1 - swap * 0.5}) translate(${-swap * 40}px, ${-swap * 30}px)`, transformOrigin: "0% 0%", opacity: 1 - swap * 0.35 }}>
          <Browser w={W} h={700} url="huggingbay.xyz/models">
            <Shot src="hb_fit.png" w={W} y={-ease(t, T.caben - 0.2, 0.6) * 170} />
            {t > T.caben - 0.1
              ? [0, 1].map((i) => (
                  <Abs key={i} style={{ left: 300 + i * 375, top: 470 - ease(t, T.caben - 0.2, 0.6) * 170 + 140, transform: `scale(${sp(T.caben + i * 0.12, 260, 12)})` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, background: GREEN, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, borderRadius: 30, padding: "8px 22px", boxShadow: "0 8px 24px rgba(0,0,0,0.3)" }}>
                      <svg width={28} height={28} viewBox="0 0 24 24">
                        <path d="M4 13 L10 19 L20 6" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
                      </svg>
                      Cabe
                    </div>
                  </Abs>
                ))
              : null}
            {/* cursor que pulsa 16 GB */}
            {t < T.funcionan ? (
              <Abs style={{ left: 700 - cur * (700 - 205 * sc * 1.0 - 120), top: 520 - cur * (520 - 150 * sc - 40) - ease(t, T.caben - 0.2, 0.6) * 170, transform: `scale(${t > click && t < click + 0.15 ? 0.85 : 1})` }}>
                <svg width={44} height={60} viewBox="0 0 20 28" style={{ filter: "drop-shadow(2px 3px 2px rgba(0,0,0,0.4))" }}>
                  <path d="M1 1 L1 22 L6 17 L10 26 L13 25 L9 16 L16 16Z" fill="#fff" stroke="#000" strokeWidth={1.6} />
                </svg>
              </Abs>
            ) : null}
            {t > click ? <Abs style={{ left: 225 * sc + 70, top: 150 * sc + 18 - ease(t, T.caben - 0.2, 0.6) * 170, width: 110, height: 60, borderRadius: 12, border: `5px solid ${K.teal}`, opacity: 1 - ease(t, click + 0.8, 0.3) }} /> : null}
          </Browser>
        </div>
      </Pop>
      <Pop at={T.funcionan - 0.1} until={until} x={320} y={680} from="right">
        <div style={{ position: "relative" }}>
          <div style={{ width: 700, borderRadius: 22, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,0.7)", border: "3px solid #333" }}>
            <Img src={R("tug_app.png")} style={{ width: 700, display: "block" }} />
          </div>
          <Abs style={{ right: -10, top: -90, transform: `scale(${pWifi})` }}>
            <div style={{ width: 150, height: 150, borderRadius: 75, background: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={96} height={96} viewBox="0 0 24 24">
                <path d="M2 9 Q12 0 22 9" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
                <path d="M5.5 12.5 Q12 7 18.5 12.5" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
                <path d="M9 16 Q12 13.5 15 16" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
                <circle cx={12} cy={19.5} r={1.6} fill={INK} />
                <path d="M3 3 L21 21" stroke={RED} strokeWidth={3} strokeLinecap="round" />
              </svg>
            </div>
          </Abs>
        </div>
      </Pop>
    </>
  );
};

// 8. ¿Cuál probarías? → comentario de Instagram que se escribe solo
const Comment: React.FC = () => {
  const { t } = useT();
  const until = T.sigueme - 0.15;
  const txt = "Qwen, sin dudarlo".slice(0, Math.max(0, Math.floor((t - T.probarias) * 24)));
  return (
    <>
    {[
      { src: "meta.png", name: "Llama", x: 150, d: 0 },
      { src: "qwen.png", name: "Qwen", x: 570, d: 0.12 },
    ].map((m) => (
      <Pop key={m.name} at={T.cual + 0.1 + m.d} until={until} x={m.x} y={330} from="zoom" rot={m.x < 300 ? -4 : 4}>
        <div style={{ width: 360, height: 260, borderRadius: 28, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, outline: m.name === "Qwen" && t > T.probarias + 0.4 ? `8px solid ${K.teal}` : "none" }}>
          <Img src={R(m.src)} style={{ width: 130, height: 130, objectFit: "contain" }} />
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 48, color: INK }}>{m.name}</div>
        </div>
      </Pop>
    ))}
    <Pop at={T.cual + 0.1} until={until} x={110} y={700} from="zoom">
      <div style={{ width: 860, borderRadius: 30, background: "#fff", padding: "26px 30px", boxShadow: "0 30px 90px rgba(0,0,0,0.55)", fontFamily: SANS }}>
        <div style={{ fontWeight: 800, fontSize: 32, color: "#111", textAlign: "center", marginBottom: 18 }}>Comentarios</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: `linear-gradient(135deg, ${K.violet}, ${K.teal})` }} />
          <div style={{ flex: 1, height: 70, borderRadius: 35, border: "2px solid #ddd", display: "flex", alignItems: "center", padding: "0 24px", fontSize: 32, color: txt ? "#111" : "#999" }}>
            {txt || "Añade un comentario…"}
            {txt && Math.floor(t * 3) % 2 ? <span style={{ color: K.blue }}>|</span> : null}
          </div>
          <div style={{ fontWeight: 800, fontSize: 30, color: K.blue, opacity: txt ? 1 : 0.4 }}>Publicar</div>
        </div>
      </div>
    </Pop>
    </>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.78) translateX(120px)", transformOrigin: "50% 20%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={330} />
    </Abs>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: T.pero + 0.2, side: "L" },
  { at: CUTS[0], side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
  { at: CUTS[4], side: "R" },
  { at: CUTS[5], side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.se, g: "explain" },
  { at: T.post, g: "point" },
  { at: T.peroQ, g: "shrug" },
  { at: T.ojo, g: "point" },
  { at: T.gratis, g: "cheer" },
  { at: T.es, g: "shrug" },
  { at: T.no, g: "explain" },
  { at: T.llama, g: "point" },
  { at: T.mira, g: "explain" },
  { at: T.caben, g: "point" },
  { at: T.funcionan, g: "cheer" },
  { at: T.cual, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MS = 0.44;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const W = Math.ceil(900 * MS);
  const H = Math.ceil(1150 * MS);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + 0.1, 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const Rt = cur.side === "R";
  const restX = Rt ? 1080 - 125 : 125;
  const offX = Rt ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1600 + Math.sin(t * 3.1) * 7;
  const hops = [T.intel, T.ojo, T.no, T.funcionan];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (Rt ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * MS, s: MS, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 140, top: base - 36, width: 280, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${Rt ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos estilo TikTok: 1–3 palabras, blancas con contorno, palabra clave turquesa ----------
const KEY = new Set(["pirate", "bay", "inteligencia", "artificial", "hugging", "200.000", "baja", "170.000", "gratis", "cuenta", "pirata", "ilegal", "abiertas", "llama", "qwen", "ordenador", "caben", "internet", "sigueme"].map(norm));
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const pop = 0.88 + 0.12 * ease(t, c[0].start - 0.08, 0.12);
  // los subtítulos van al lado contrario de la mascota
  const side = t < SIDES[0].at ? "C" : sideAt(t);
  const left = side === "C" ? 60 : side === "L" ? 290 : 30;
  const width = side === "C" ? 960 : 760;
  return (
    <Abs style={{ top: 1225, left, width, display: "flex", justifyContent: "center", gap: 18, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 66, letterSpacing: -1, color: key ? K.teal : "#fff", WebkitTextStroke: "12px #0b0d14", paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ left: 40, top: 200, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.8)", letterSpacing: 1 }}>noticiasde.ia</Abs>
);

export const HuggingBayReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(1, clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.intel, T.ojo, T.no, T.funcionan].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.5}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#1b1036", overflow: "hidden" }}>
      <Harbor />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <Intro />
        <Mystery />
        <Catalog />
        <Wanted />
        <Open />
        <Fit />
        <Comment />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <Brand />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(5,5,20,0.55))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/huggingbay.wav")} />}
    </AbsoluteFill>
  );
};
