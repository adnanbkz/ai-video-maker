// Prueba "narrador vigilante" (2026-11-07). ~19 s, voz Juanjo Relatos procesada (grave y ronca).
// Personaje ORIGINAL: la mascota con máscara de murciélago + capa índigo con forro turquesa + emblema propio
// (nudo de seis bucles con alas). Nada de Batman/DC: ni nombre, ni logo, ni paleta negro/amarillo.
// Mundo visual: ciudad nocturna con lluvia → interrogatorio → tablero de pruebas → lupa → señal en el cielo.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../vigilante.timing.json";
import envJson from "../vigilante.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.1;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const TEAL = "#14D3D6";
const AMBER = "#FFB547";
const INDIGO = "#1C2350";
const RED = "#FF4D5E";
const INK = "#0E1326";

export const T = {
  ciudad: A("ciudad"),
  problema: A("problema"),
  ia0: A("ia", 0),
  miente: A("miente"),
  pestanear: A("pestanear"),
  porque: A("porque"),
  sabe: A("sabe"),
  verdad: A("verdad"),
  solo: A("solo"),
  adivina: A("adivina"),
  siguiente: A("siguiente"),
  palabra: A("palabra"),
  comprueba: A("comprueba"),
  fuentes: A("fuentes"),
  sigueme: A("sigueme"),
};
const CUTS = [T.ia0 - 0.25, T.porque - 0.15, T.solo - 0.15, T.comprueba - 0.18, T.sigueme - 0.15];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// rayos: destello blanco-azulado en el gancho y en el re-gancho
const FLASHES = [0.25, T.porque - 0.05, T.sigueme - 0.1];
const flashAt = (t: number) =>
  FLASHES.reduce((a, f) => {
    const d = t - f;
    if (d < 0 || d > 0.5) return a;
    return Math.max(a, (d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.8 : Math.max(0, 1 - (d - 0.18) / 0.32) * 0.7));
  }, 0);
// sacudida en golpes
const SHAKES = [T.problema, T.miente, T.porque, T.verdad, T.palabra, T.fuentes];
const shakeAt = (t: number) => SHAKES.reduce((a, s) => (t > s && t < s + 0.3 ? a + (1 - (t - s) / 0.3) * 16 : a), 0);

// ---------- EMBLEMA PROPIO: nudo de seis bucles con alas festoneadas ----------
export const Emblem: React.FC<{ size: number; color: string; stroke?: string; glowC?: string }> = ({ size, color, stroke = "none", glowC }) => (
  <svg width={size} height={size * 0.55} viewBox="-200 -110 400 220" style={{ filter: glowC ? `drop-shadow(0 0 ${size * 0.06}px ${glowC})` : undefined, overflow: "visible" }}>
    {[1, -1].map((d) => (
      <path
        key={d}
        transform={`scale(${d},1)`}
        d="M 40,-30 C 80,-70 130,-80 195,-60 C 170,-35 168,-5 178,25 C 150,10 128,18 120,45 C 100,25 78,30 70,55 C 60,35 48,30 40,35 Z"
        fill={color}
        stroke={stroke}
        strokeWidth={6}
        strokeLinejoin="round"
      />
    ))}
    <g fill="none" stroke={color} strokeWidth={14}>
      {[0, 60, 120].map((r) => (
        <ellipse key={r} cx={0} cy={0} rx={56} ry={26} transform={`rotate(${r})`} />
      ))}
    </g>
    <circle cx={0} cy={0} r={14} fill={color} />
  </svg>
);

// ---------- capa (se dibuja detrás de la mascota, en su mismo espacio de coordenadas) ----------
export const cape = (ctx: CanvasRenderingContext2D, m: { x: number; y: number; s: number; t: number; wind: number }) => {
  const { s, t } = m;
  const bob = Math.sin(t * 3.2) * 7;
  ctx.save();
  ctx.translate(m.x, m.y + bob * s);
  ctx.scale(s, s);
  ctx.translate(-600, -1016);
  const w = (k: number) => Math.sin(t * 4.2 + k) * 26 * m.wind + Math.sin(t * 7.3 + k * 2) * 10;
  const L0: [number, number] = [430, 470];
  const R0: [number, number] = [770, 470];
  const bottom = 1010;
  const left = 230 - 40 * m.wind + w(0);
  const right = 970 + 40 * m.wind + w(1.3);
  const path = new Path2D();
  path.moveTo(L0[0], L0[1]);
  path.bezierCurveTo(360, 600, left + 20, 800, left, bottom + w(0.4) * 0.5);
  // borde inferior festoneado (cuatro arcos tipo ala)
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x0 = left + ((right - left) * i) / n;
    const x1 = left + ((right - left) * (i + 1)) / n;
    const y0 = bottom + w(i * 0.9) * 0.5;
    const y1 = bottom + w((i + 1) * 0.9) * 0.5;
    path.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 70, x1, y1);
  }
  path.bezierCurveTo(right - 20, 800, 840, 600, R0[0], R0[1]);
  path.closePath();
  // forro turquesa (un poco más grande, asoma por los bordes)
  ctx.save();
  ctx.translate(0, 10);
  ctx.scale(1.02, 1);
  ctx.translate(-12, 0);
  ctx.fillStyle = "#0BB7C2";
  ctx.fill(path);
  ctx.restore();
  const g = ctx.createLinearGradient(0, 450, 0, 1020);
  g.addColorStop(0, "#2E3878");
  g.addColorStop(1, "#161B3F");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#0B0F22";
  ctx.lineWidth = 10;
  ctx.lineJoin = "round";
  ctx.fill(path);
  ctx.stroke(path);
  // pliegues
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 8;
  [0.3, 0.5, 0.7].forEach((f, i) => {
    const x = left + (right - left) * f;
    ctx.beginPath();
    ctx.moveTo(600 + (x - 600) * 0.3, 560);
    ctx.quadraticCurveTo(x + w(i) * 0.6, 800, x, 960);
    ctx.stroke();
  });
  ctx.restore();
};

// broche con el emblema en el pecho (delante)
export const badge = (ctx: CanvasRenderingContext2D, m: { x: number; y: number; s: number; t: number }) => {
  const bob = Math.sin(m.t * 3.2) * 7;
  ctx.save();
  ctx.translate(m.x, m.y + bob * m.s);
  ctx.scale(m.s, m.s);
  ctx.translate(-600, -1016);
  ctx.translate(600, 470);
  ctx.fillStyle = AMBER;
  ctx.strokeStyle = "#0B0F22";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(-120, 0, 30, 30, 0, 0, Math.PI * 2);
  ctx.ellipse(120, 0, 30, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

// ---------- fondos que cambian por bloque ----------
export const Rain: React.FC<{ n?: number; color?: string; speed?: number; angle?: number }> = ({ n = 140, color = "rgba(190,215,255,0.35)", speed = 2600, angle = 12 }) => {
  const { t } = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = rnd(i) * 1300 - 100;
        const len = 40 + rnd(i + 7) * 70;
        const sp = speed * (0.7 + rnd(i + 3) * 0.6);
        const y = ((rnd(i + 11) * 2100 + t * sp) % 2100) - 100;
        const dx = Math.tan((angle * Math.PI) / 180) * len;
        const x = x0 - Math.tan((angle * Math.PI) / 180) * y;
        return <line key={i} x1={x} y1={y} x2={x - dx} y2={y + len} stroke={color} strokeWidth={1.5 + rnd(i + 5) * 2} strokeLinecap="round" />;
      })}
    </svg>
  );
};

export const Skyline: React.FC<{ y: number; h: number; seed: number; color: string; win: string; par: number }> = ({ y, h, seed, color, win, par }) => {
  const { t } = useT();
  const blds = Array.from({ length: 14 }).map((_, i) => ({ w: 70 + rnd(seed + i) * 110, h: h * (0.4 + rnd(seed + i * 3) * 0.6) }));
  let x = -80 - ((t * par) % 200);
  return (
    <svg width={1300} height={h + 40} style={{ position: "absolute", left: 0, top: y }}>
      {blds.map((b, i) => {
        const bx = x;
        x += b.w + 6;
        const cols = Math.floor(b.w / 26);
        const rows = Math.floor(b.h / 34);
        return (
          <g key={i}>
            <rect x={bx} y={h - b.h + 40} width={b.w} height={b.h} fill={color} />
            {rnd(seed + i * 5) > 0.6 ? <rect x={bx + b.w / 2 - 3} y={h - b.h + 40 - 40} width={6} height={40} fill={color} /> : null}
            {Array.from({ length: cols * rows }).map((_, k) => {
              const on = rnd(seed * 31 + i * 97 + k) > 0.72;
              const flick = Math.sin(t * 2 + k + i) > -0.95;
              return on && flick ? <rect key={k} x={bx + 8 + (k % cols) * 26} y={h - b.h + 54 + Math.floor(k / cols) * 34} width={12} height={16} fill={win} opacity={0.5 + rnd(k + i) * 0.5} /> : null;
            })}
          </g>
        );
      })}
    </svg>
  );
};

const Backdrop: React.FC = () => {
  const { t } = useT();
  const b = blockAt(t);
  const breathe = 1.06 + Math.sin(t * 0.6) * 0.02 + t * 0.004;
  const themes = [
    { top: "#1B2B5E", bot: "#0B1330", glow: TEAL }, // ciudad lluviosa
    { top: "#3A1F2E", bot: "#140B18", glow: AMBER }, // interrogatorio
    { top: "#3B2A1A", bot: "#1A120B", glow: AMBER }, // tablero de pruebas
    { top: "#123A4A", bot: "#081A26", glow: TEAL }, // lupa
    { top: "#1A2466", bot: "#0A0F2E", glow: TEAL }, // señal
    { top: "#1A2466", bot: "#0A0F2E", glow: TEAL },
  ];
  const th = themes[b];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${th.top}, ${th.bot})`, overflow: "hidden" }}>
      {/* foto real de la ciudad (bloques 0 y 4) */}
      {b === 0 || b >= 4 ? (
        <Img
          src={staticFile("refs/vigilante/ciudad_noche.jpg")}
          style={{ position: "absolute", left: -500 - t * 14, top: 0, height: 1920, opacity: 0.55, filter: "saturate(1.2) brightness(0.75) blur(2px)", transform: `scale(${breathe})`, transformOrigin: "60% 60%" }}
        />
      ) : null}
      {b === 1 ? (
        // lámpara que se balancea sobre la mesa
        <>
          <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 1.8) * 120, top: -200, width: 1400, height: 1500, background: `radial-gradient(ellipse at 50% 20%, ${AMBER}55, transparent 60%)` }} />
          <div style={{ position: "absolute", left: 540 - 4 + Math.sin(t * 1.8) * 60, top: 0, width: 8, height: 160, background: "#0a0a0a", transformOrigin: "50% 0", transform: `rotate(${-Math.sin(t * 1.8) * 8}deg)` }} />
        </>
      ) : null}
      {b === 2 ? (
        // corcho con hilos rojos (tablero de detective)
        <>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,200,140,0.10) 2px, transparent 2.5px)", backgroundSize: "26px 26px", transform: `scale(${breathe}) rotate(${Math.sin(t) * 0.6}deg)` }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {[[120, 300, 940, 620], [180, 1100, 900, 420], [80, 760, 1000, 1300]].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(t, CUTS[2] + i * 0.15, 0.5)} y2={y1 + (y2 - y1) * ease(t, CUTS[2] + i * 0.15, 0.5)} stroke={RED} strokeWidth={4} opacity={0.6} />
            ))}
          </svg>
        </>
      ) : null}
      {b === 3 ? (
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${TEAL}14 2px, transparent 2px), linear-gradient(90deg, ${TEAL}14 2px, transparent 2px)`, backgroundSize: "80px 80px", backgroundPosition: `0 ${t * 60}px`, transform: "perspective(900px) rotateX(35deg) scale(1.6)", transformOrigin: "50% 100%" }} />
      ) : null}
      {/* capas de ciudad dibujada con parallax (siempre, cambian de color) */}
      <Skyline y={1220} h={520} seed={3} color={b === 1 || b === 2 ? "#1a0f12" : "#0C1434"} win={b === 1 || b === 2 ? AMBER : "#9FE8FF"} par={10} />
      <Skyline y={1400} h={520} seed={9} color={b === 1 || b === 2 ? "#0f0809" : "#070B22"} win={AMBER} par={26} />
      <div style={{ position: "absolute", left: -200, top: 300, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(${th.glow}30, transparent 65%)`, filter: "blur(30px)", transform: `translateX(${Math.sin(t * 0.7) * 80}px)` }} />
      <div style={{ position: "absolute", right: -260, top: 900, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(${th.glow}22, transparent 65%)`, filter: "blur(30px)", transform: `translateY(${Math.cos(t * 0.6) * 60}px)` }} />
      <Rain n={b === 1 ? 50 : 150} color={b === 1 || b === 2 ? "rgba(255,210,160,0.22)" : "rgba(190,215,255,0.35)"} />
      {/* cornisa de la azotea donde se apoya la mascota */}
      <div style={{ position: "absolute", left: -20, right: -20, top: 1600, height: 340, background: "linear-gradient(180deg, #2A2F45, #12152A)", borderTop: "8px solid #3E4566", boxShadow: "0 -20px 60px rgba(0,0,0,0.5)" }} />
    </AbsoluteFill>
  );
};

// ---------- señal en el cielo con el emblema ----------
export const SkySignal: React.FC<{ tIn: number; x: number; y: number; size: number }> = ({ tIn, x, y, size }) => {
  const { t } = useT();
  const p = ease(t, tIn, 0.6);
  if (p <= 0) return null;
  const flick = 0.85 + Math.sin(t * 23) * 0.05 + Math.sin(t * 7) * 0.05;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: p * 0.6 }}>
        <defs>
          <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={TEAL} stopOpacity="0.55" />
            <stop offset="1" stopColor={TEAL} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <polygon points={`${880},1650 ${930},1650 ${x + size * 0.55},${y + size * 0.2} ${x - size * 0.55},${y - size * 0.1}`} fill="url(#beam)" />
      </svg>
      <div style={{ position: "absolute", left: x - size * 0.6, top: y - size * 0.4, width: size * 1.2, height: size * 0.8, borderRadius: "50%", background: `radial-gradient(${TEAL}88, ${TEAL}22 55%, transparent 70%)`, opacity: p * flick, filter: "blur(6px)" }} />
      <div style={{ position: "absolute", left: x - size / 2, top: y - size * 0.275, opacity: p * flick, transform: `scale(${0.6 + 0.4 * p}) rotate(${Math.sin(t * 0.8) * 3}deg)` }}>
        <Emblem size={size} color="#0A1530" glowC={TEAL} />
      </div>
    </>
  );
};

// ---------- ventanas / pantallas ----------
export const Screen: React.FC<{ at: number; out?: number; x: number; y: number; w: number; h: number; from?: "L" | "R" | "B" | "Z"; tilt?: number; children: React.ReactNode; title?: string; accent?: string }> = ({
  at,
  out = 99,
  x,
  y,
  w,
  h,
  from = "Z",
  tilt = 0,
  children,
  title,
  accent = TEAL,
}) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05 || t > out + 0.3) return null;
  const pin = sp(at, 200, 15);
  const pout = ease(t, out, 0.25, Easing.in(Easing.cubic));
  const off = 1 - pin + pout;
  const tx = from === "L" ? -900 * off : from === "R" ? 900 * off : 0;
  const ty = from === "B" ? 900 * off : 0;
  const sc = from === "Z" ? 0.3 + 0.7 * pin - 0.3 * pout : 1;
  const floatY = Math.sin(t * 1.6 + x) * 8;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + floatY,
        width: w,
        height: h,
        transform: `translate(${tx}px, ${ty}px) scale(${sc}) perspective(1200px) rotateY(${tilt + Math.sin(t * 0.9) * 2}deg)`,
        opacity: clamp01(pin * 1.5) * (1 - pout),
        borderRadius: 26,
        background: "linear-gradient(160deg, rgba(30,38,80,0.92), rgba(12,16,40,0.95))",
        border: `3px solid ${accent}88`,
        boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 50px ${accent}33`,
        overflow: "hidden",
      }}
    >
      {title ? (
        <div style={{ height: 54, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", background: "rgba(255,255,255,0.06)", borderBottom: `2px solid ${accent}44` }}>
          {[RED, AMBER, TEAL].map((c) => (
            <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
          ))}
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#cfd8ff", marginLeft: 10, letterSpacing: 1 }}>{title}</div>
        </div>
      ) : null}
      {children}
    </div>
  );
};

const Stamp: React.FC<{ at: number; text: string; color: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color, x, y, rot = -12, size = 96 }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 16, padding: "0 24px", letterSpacing: 4, textShadow: `0 0 30px ${color}88`, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

// chat con la IA respondiendo mal (Sídney en vez de Canberra)
const ChatLie: React.FC = () => {
  const { t } = useT();
  const q = ease(t, T.ia0 + 0.1, 0.25);
  const a = ease(t, T.miente - 0.1, 0.25);
  return (
    <Screen at={T.ia0 - 0.1} out={CUTS[1] - 0.15} x={150} y={230} w={780} h={640} from="R" tilt={-8} title="CHAT IA">
      <div style={{ padding: 30, display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ alignSelf: "flex-end", opacity: q, transform: `translateY(${(1 - q) * 30}px)`, background: "#3A4590", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 40, padding: "18px 26px", borderRadius: 26 }}>¿Capital de Australia? 🇦🇺</div>
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start", opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
          <div style={{ width: 92, height: 92, borderRadius: 46, background: "#10A37F", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Img src={staticFile("refs/vigilante/openai_blanco.png")} style={{ width: 62 }} />
          </div>
          <div style={{ background: "#fff", color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 52, padding: "18px 28px", borderRadius: 26 }}>Sídney. ✅</div>
        </div>
      </div>
      <Stamp at={T.miente} text="FALSO" color={RED} x={420} y={470} />
    </Screen>
  );
};

// dos "sospechosos" en la pantalla pequeña: logos de IA bajo la lámpara
const Suspects: React.FC = () => {
  const { t } = useT();
  return (
    <Screen at={T.pestanear - 0.2} out={CUTS[1] - 0.15} x={560} y={1010} w={440} h={420} from="B" tilt={6} title="SOSPECHOSOS" accent={AMBER}>
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", height: 330 }}>
        {[["openai_blanco.png", "#10A37F"], ["claude.png", "#F2E9DC"]].map(([f, bg], i) => (
          <div key={f} style={{ width: 150, height: 150, borderRadius: 30, background: bg, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(t * 2 + i) * 6}deg) translateY(${Math.sin(t * 3 + i) * 8}px)` }}>
            <Img src={staticFile("refs/vigilante/" + f)} style={{ width: 100 }} />
          </div>
        ))}
      </div>
    </Screen>
  );
};

// interrogatorio: la IA bajo la lámpara, la palabra VERDAD se rompe
const Interrogation: React.FC = () => {
  const { t } = useT();
  const crack = ease(t, T.verdad + 0.15, 0.4);
  return (
    <>
      <Screen at={T.porque} out={CUTS[2] - 0.15} x={90} y={230} w={900} h={660} from="Z" tilt={6} title="INTERROGATORIO" accent={AMBER}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 54, bottom: 0, background: `radial-gradient(ellipse at 50% 0%, ${AMBER}44, transparent 70%)` }} />
        <div style={{ position: "absolute", left: 450 - 110, top: 140 + Math.sin(t * 5) * 6, width: 220, height: 220, borderRadius: 50, background: "linear-gradient(160deg,#3a4590,#1c2350)", border: `6px solid ${AMBER}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
          {[0, 1].map((i) => (
            <div key={i} style={{ width: 34, height: t > T.sabe ? 10 : 34, borderRadius: 17, background: "#fff" }} />
          ))}
        </div>
        {/* signos de pregunta flotando */}
        {Array.from({ length: 6 }).map((_, i) => {
          const p = ease(t, T.sabe + i * 0.08, 0.4);
          return (
            <div key={i} style={{ position: "absolute", left: 120 + i * 120, top: 120 + (i % 2) * 230 - p * 30 + Math.sin(t * 3 + i) * 10, opacity: p, fontFamily: SANS, fontWeight: 900, fontSize: 70, color: AMBER }}>
              ?
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", justifyContent: "center", opacity: ease(t, T.verdad - 0.1, 0.15) }}>
          {["VER", "DAD"].map((s, i) => (
            <div key={s} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: "#fff", background: TEAL + "33", padding: "0 10px", transform: `translate(${(i ? 1 : -1) * crack * 40}px, ${crack * (i ? 30 : -10)}px) rotate(${(i ? 1 : -1) * crack * 10}deg)`, opacity: 1 - crack * 0.5 }}>
              {s}
            </div>
          ))}
        </div>
      </Screen>
    </>
  );
};

// predicción de la siguiente palabra: barras de probabilidad
const Predict: React.FC = () => {
  const { t } = useT();
  const rows: [string, number, string][] = [
    ["Sídney", 0.62, RED],
    ["Canberra", 0.31, TEAL],
    ["Melbourne", 0.07, "#8892c8"],
  ];
  const pick = t > T.palabra + 0.1;
  return (
    <>
      <Screen at={T.solo - 0.05} out={CUTS[3] - 0.15} x={70} y={230} w={940} h={680} from="L" tilt={-6} title="SIGUIENTE PALABRA">
        <div style={{ padding: "34px 40px", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#cfd8ff" }}>
          La capital es <span style={{ color: pick ? RED : "#fff", background: pick ? RED + "22" : "transparent", padding: "0 10px", borderRadius: 10 }}>{pick ? "Sídney" : "▁▁▁"}</span>
        </div>
        <div style={{ padding: "0 40px", display: "flex", flexDirection: "column", gap: 30 }}>
          {rows.map(([w, p, c], i) => {
            const g = ease(t, T.adivina + i * 0.12, 0.6);
            const win = pick && i === 0;
            return (
              <div key={w} style={{ display: "flex", alignItems: "center", gap: 20, transform: `scale(${win ? 1.04 : 1})`, transformOrigin: "left center" }}>
                <div style={{ width: 250, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>{w}</div>
                <div style={{ flex: 1, height: 58, borderRadius: 14, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                  <div style={{ width: `${p * 100 * g}%`, height: "100%", background: c, boxShadow: win ? `0 0 30px ${c}` : undefined }} />
                </div>
                <div style={{ width: 110, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: c, textAlign: "right" }}>{Math.round(p * 100 * g)}%</div>
              </div>
            );
          })}
        </div>
      </Screen>
      {/* dado que rueda: adivinar */}
      <Screen at={T.adivina} out={CUTS[3] - 0.15} x={70} y={1010} w={400} h={400} from="B" tilt={-6} accent={AMBER}>
        <div style={{ position: "absolute", left: 200 - 90, top: 200 - 90, width: 180, height: 180, borderRadius: 34, background: "#fff", transform: `rotate(${t < T.palabra ? t * 720 : 18}deg) scale(${t < T.palabra ? 0.9 + Math.sin(t * 20) * 0.08 : 1})`, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: 24, boxSizing: "border-box", gap: 8 }}>
          {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((d, i) => (
            <div key={i} style={{ width: 30, height: 30, borderRadius: 15, background: d ? INK : "transparent", alignSelf: "center", justifySelf: "center" }} />
          ))}
        </div>
      </Screen>
    </>
  );
};

// lupa sobre la fuente: comprueba
const Check: React.FC = () => {
  const { t } = useT();
  const mx = 300 + Math.sin(t * 2.2) * 120;
  const my = 330 + Math.cos(t * 1.7) * 60;
  return (
    <Screen at={T.comprueba - 0.1} out={CUTS[4] - 0.1} x={100} y={230} w={880} h={680} from="R" tilt={7} title="FUENTES">
      <div style={{ padding: 40, display: "flex", flexDirection: "column", gap: 22 }}>
        {[0.9, 0.75, 0.85, 0.6, 0.8, 0.7].map((w, i) => (
          <div key={i} style={{ height: 28, width: `${w * 100}%`, borderRadius: 10, background: i === 2 ? TEAL + "66" : "rgba(255,255,255,0.14)" }} />
        ))}
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", marginTop: 10 }}>Canberra 🇦🇺</div>
      </div>
      <div style={{ position: "absolute", left: mx - 120, top: my - 120, width: 240, height: 240, borderRadius: 120, border: `16px solid ${AMBER}`, background: "rgba(255,255,255,0.08)", boxShadow: `0 0 40px ${AMBER}66, inset 0 0 40px rgba(255,255,255,0.15)` }}>
        <div style={{ position: "absolute", left: 200, top: 200, width: 40, height: 140, borderRadius: 20, background: AMBER, transform: "rotate(-45deg)", transformOrigin: "50% 0" }} />
      </div>
      <Stamp at={T.fuentes + 0.1} text="VERIFICADO" color={TEAL} x={440} y={560} rot={-8} size={80} />
    </Screen>
  );
};

// gancho: pantalla con titular de "caso abierto" + emblema en el cielo
const Hook: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SkySignal tIn={0.3} x={640} y={470} size={460} />
      <Screen at={T.problema - 0.1} out={CUTS[0] - 0.1} x={560} y={1010} w={440} h={330} from="B" tilt={6} title="CASO #001" accent={RED}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 270, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: RED, transform: `scale(${1 + Math.sin(t * 8) * 0.03})` }}>⚠ IA</div>
      </Screen>
    </>
  );
};

// ---------- mascota vigilante en los lados ----------
type G = keyof typeof GEST;
const SIDES: ("L" | "R")[] = ["L", "R", "L", "R", "L", "R"];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "idle" },
  { at: T.problema, g: "point" },
  { at: T.ia0, g: "explain" },
  { at: T.porque, g: "shrug" },
  { at: T.solo, g: "explain" },
  { at: T.comprueba, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "idle");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const VigilanteMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.56;
  const W = Math.ceil(1100 * s);
  const H = Math.ceil(1200 * s);
  const b = blockAt(t);
  const starts = [0, ...CUTS];
  const pin = sp(starts[b] + (b === 0 ? 0 : 0.1), 190, 13);
  const pout = b < CUTS.length ? ease(t, CUTS[b] - 0.18, 0.18, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = SIDES[b] === "R";
  const restX = R ? 1080 - 215 : 215;
  const offX = R ? 1080 + 380 : -380;
  const cx = offX + (restX - offX) * vis;
  const base = 1640;
  const hop = SHAKES.reduce((a, h) => (t > h && t < h + 0.4 ? Math.sin(((t - h) / 0.4) * Math.PI) * 36 : a), 0);
  const lean = (R ? -1 : 1) * (5 + Math.sin(t * 2.2) * 2);
  const wind = 0.6 + 0.4 * Math.sin(t * 0.9) + (1 - vis) * 0.8;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    const m = { x: W / 2, y: H - 50 * s, s, t };
    mascot(c, { ...m, viento: wind, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.35, look: [0.6, -0.3], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 170, top: base - 30, width: 340, height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,10,0.6), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos (1–3 palabras, clave en caja turquesa) ----------
const KEY = new Set(["ciudad", "problema", "ia", "miente", "verdad", "adivina", "palabra", "comprueba", "fuentes"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();

const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0 || t > T.sigueme - 0.2) return null;
  const c = chunks[i];
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  return (
    <Abs style={{ top: 920, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 14, background: "rgba(8,10,26,0.85)", border: `3px solid ${TEAL}66`, borderRadius: 18, padding: "8px 22px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 58, letterSpacing: -1, color: !said ? "#5c6490" : key ? INK : "#fff", background: said && key ? TEAL : "transparent", borderRadius: 10, padding: "0 10px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <>
      <SkySignal tIn={T.sigueme - 0.1} x={540} y={300} size={380} />
      <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.72) translateX(-120px)", transformOrigin: "50% 30%" }}>
        <FollowPhone tIn={T.sigueme} tTap={T.sigueme + 1.4} top={560} />
      </Abs>
    </>
  );
};

export const VigilanteReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.1), clamp01((DURATION + 0.3 - t) / 0.35));
  const flash = flashAt(t);
  const sh = shakeAt(t);
  const kick = CUTS.reduce((a, c) => (t > c && t < c + 0.35 ? a + (1 - (t - c) / 0.35) * 0.05 : a), 0);
  const cam = 1.02 + Math.sin(t * 0.8) * 0.012 + kick;
  return (
    <AbsoluteFill style={{ background: INDIGO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${cam}) translate(${Math.sin(t * 61) * sh}px, ${Math.cos(t * 53) * sh}px) rotate(${Math.sin(t * 0.5) * 0.4}deg)` }}>
        <Backdrop />
        <Hook />
        <ChatLie />
        <Suspects />
        <Interrogation />
        <Predict />
        <Check />
        <Outro />
        <VigilanteMascot />
        <Captions />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.12, mixBlendMode: "overlay", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(4,6,20,0.7))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(200,225,255,${flash * 0.45})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/vigilante.wav")} />
    </AbsoluteFill>
  );
};
