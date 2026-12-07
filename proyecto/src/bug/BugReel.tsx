// Vídeo: "El primer bug de la historia tenía alas" (2026-11-20). ~52 s, voz Marcos The Agent.
// Recreación 2D del reel de @iterixs (DEix-K9uZXm) con guion propio e imágenes reales distintas.
// Datos: Smithsonian NMAH "Log Book With Computer Bug" (9-9-1947, 15:45, Relay #70 Panel F); Naval History and
// Heritage Command NH 96566-KN; Edison, carta a Puskas (1878, "bugs").
// Mundo visual: "laboratorio de 1947": sepia/ámbar, papel, grano de película, armarios de relés dibujados, polilla
// dibujada que vuela, fotos de época (cuaderno real, Hopper, Edison 1878, museo NMAH). Fondos ámbar → cobre → rojo
// (re-gancho) → papel → azul noche (código) → verde museo.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import "@fontsource/caveat/700.css";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../bug.timing.json";
import envJson from "../bug.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const END = timing.duration;
export const DURATION = END + 3.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`bug/${f}`);
const HAND = "Caveat, cursive";

const AMBER = "#FFB547";
const CREAM = "#FFF4DC";
const INK = "#2A1A0E";
const RED = "#E8433A";
const GREEN = "#5BE38A";
const TEAL = "#14D3D6";

export const T = {
  alas: A("alas"),
  museo0: A("museo", 0),
  septiembre: A("septiembre"),
  y1947: A("1947"),
  harvard: A("harvard"),
  mark: A("mark"),
  ordenador: A("ordenador"),
  habitacion: A("habitacion"),
  empieza: A("empieza"),
  raros: A("raros"),
  resultados: A("resultados"),
  no0: A("no", 0),
  chips: A("chips"),
  miles: A("miles"),
  reles: A("reles"),
  interruptores: A("interruptores"),
  iman: A("iman"),
  cierra: A("cierra"),
  corriente: A("corriente"),
  equipo: A("equipo"),
  grace: A("grace"),
  fallo0: A("fallo", 0),
  panel0: A("panel", 0),
  panel2: A("panel", 2),
  rele: A("rele"),
  n70: A("70"),
  atrapada: A("atrapada"),
  polilla0: A("polilla", 0),
  sacan: A("sacan"),
  pinzas: A("pinzas"),
  pegan: A("pegan"),
  cinta: A("cinta"),
  cuaderno0: A("cuaderno", 0),
  escriben: A("escriben"),
  primer1: A("primer", 1),
  real0: A("real", 0),
  real1: A("real", 1),
  real2: A("real", 2),
  porque: A("porque"),
  significaba: A("significaba"),
  edison: A("edison"),
  cartas: A("cartas"),
  y1878: A("1878"),
  gracia: A("gracia"),
  bicho: A("bicho"),
  hoy1: A("hoy", 1),
  error: A("error"),
  codigo: A("codigo"),
  quitarlo: A("quitarlo"),
  debugging: A("debugging"),
  polilla1: A("polilla", 1),
  cuaderno1: A("cuaderno", 1),
  museo1: A("museo", 1),
  smithsonian: A("smithsonian"),
  sabias: A("sabias"),
  sigueme: A("sigueme"),
};
// bloques
const CUTS = [T.septiembre - 0.12, T.panel2 - 0.12, T.sacan - 0.12, T.porque - 0.12, END - 0.05];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 0.9  0 0 0 0 0.7  0 0 0 0.6 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos ----------
const BGS = [
  { a: "#5a3714", b: "#2c1a0a", c: "#100904", glow: "rgba(255,181,71,0.30)" }, // gancho ámbar
  { a: "#4a2c18", b: "#26150b", c: "#0e0704", glow: "rgba(255,150,70,0.26)" }, // laboratorio cobre
  { a: "#5e1a14", b: "#2e0c09", c: "#110403", glow: "rgba(255,90,60,0.32)" }, // re-gancho rojo
  { a: "#6a5536", b: "#382a18", c: "#140e07", glow: "rgba(255,230,170,0.24)" }, // papel
  { a: "#5a3a1e", b: "#2e1d0e", c: "#100904", glow: "rgba(255,200,120,0.30)" }, // Edison sepia
  { a: "#12305a", b: "#0a1a33", c: "#040914", glow: "rgba(90,169,255,0.28)" }, // código azul
  { a: "#14473a", b: "#0a261f", c: "#03100c", glow: "rgba(91,227,138,0.24)" }, // museo verde
];
const BC = [CUTS[0], CUTS[1], CUTS[2], CUTS[3], T.hoy1 - 0.12, T.polilla1 - 0.2];
const bgIdx = (t: number) => BC.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse at 50% 35%, ${g.a} 0%, ${g.b} 48%, ${g.c} 100%)` }}>
      <div style={{ position: "absolute", left: -260 + Math.sin(t * 0.45 + i) * 180, top: 120 + Math.cos(t * 0.35) * 120, width: 1500, height: 1500, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)` }} />
    </AbsoluteFill>
  );
};
// armarios de relés desenfocados al fondo (capas)
const BackCabinets: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ opacity: 0.35 }}>
      {[0, 1].map((layer) => (
        <div key={layer} style={{ position: "absolute", left: -100 - layer * 60 + Math.sin(t * 0.2 + layer) * 40, top: 160 + layer * 120, width: 1400, height: 1400, filter: `blur(${6 + layer * 6}px)`, display: "flex", gap: 30 }}>
          {Array.from({ length: 6 }).map((_, k) => (
            <div key={k} style={{ width: 200, height: 1300, background: "rgba(20,10,4,0.6)", borderRadius: 8, padding: 14, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, alignContent: "start" }}>
              {Array.from({ length: 60 }).map((__, j) => {
                const on = rnd(j * 7 + k * 31 + layer * 3 + Math.floor(t * 2.5 + rnd(j) * 5)) > 0.55;
                return <div key={j} style={{ width: 18, height: 18, borderRadius: 9, background: on ? AMBER : "rgba(255,200,120,0.15)", boxShadow: on ? `0 0 12px ${AMBER}` : "none" }} />;
              })}
            </div>
          ))}
        </div>
      ))}
    </AbsoluteFill>
  );
};
const Dust: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 26 }).map((_, i) => {
        const x = (rnd(i) * 1180 + Math.sin(t * 0.3 + i) * 60) % 1180 - 50;
        const y = 1950 - ((t * (18 + rnd(i + 4) * 30) + rnd(i + 2) * 2000) % 2100);
        const s = 3 + rnd(i + 9) * 7;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: "rgba(255,220,160,0.5)", filter: `blur(${rnd(i + 5) * 3}px)` }} />;
      })}
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const { t } = useT();
  const bi = bgIdx(t);
  const p = bi === 0 ? 1 : ease(t, BC[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#100904" }}>
      {p < 1 ? <BgLayer i={Math.max(0, bi - 1)} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {bi <= 2 ? <BackCabinets /> : null}
      <Dust />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" | "drop"; rot?: number }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom", rot = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t >= until) return null;
  const p = sp(at, 220, 16);
  const out = ease(t, until - 0.18, 0.18, Easing.in(Easing.cubic));
  const tr =
    from === "up" ? `translateY(${(1 - p) * 180}px)` :
    from === "drop" ? `translateY(${(1 - p) * -220}px) rotate(${(1 - p) * -8}deg)` :
    from === "left" ? `translateX(${(1 - p) * -300}px) rotate(${(1 - p) * -6}deg)` :
    from === "right" ? `translateX(${(1 - p) * 300}px) rotate(${(1 - p) * 6}deg)` : `scale(${0.6 + 0.4 * p})`;
  return <Abs style={{ left: x, top: y, transform: `${tr} rotate(${rot}deg) scale(${1 - out * 0.35})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>{children}</Abs>;
};
// foto de época con marco de papel
const PhotoCard: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; label?: string; sepia?: number }> = ({ src, w, h, from, dur, z0 = 1.04, z1 = 1.16, ox = "50% 50%", label, sepia = 0.35 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ background: CREAM, padding: 16, paddingBottom: label ? 70 : 16, borderRadius: 6, boxShadow: "0 30px 70px rgba(0,0,0,0.6)", position: "relative" }}>
      <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#222" }}>
        <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox, filter: `sepia(${sepia}) contrast(1.05)` }} />
      </div>
      {label ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 46, color: INK }}>{label}</div> : null}
    </div>
  );
};
const Tag: React.FC<{ text: string; color?: string; bg?: string; size?: number }> = ({ text, color = INK, bg = AMBER, size = 34 }) => (
  <div style={{ background: bg, color, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: "8px 20px", borderRadius: 12, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.35)" }}>{text}</div>
);

// polilla dibujada (SVG); flap 0..1 = alas abiertas/cerradas
const Moth: React.FC<{ s: number; flap: number; stuck?: boolean; glow?: number }> = ({ s, flap, stuck, glow = 0 }) => {
  const k = stuck ? 1 : 0.45 + 0.55 * Math.abs(Math.cos(flap * Math.PI));
  return (
    <svg width={s} height={s} viewBox="-100 -100 200 200" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${20 * glow}px rgba(255,220,150,${0.9 * glow}))` : undefined }}>
      <g transform={`scale(${k},1)`}>
        <path d="M-6 -20 C-60 -80 -98 -50 -88 -8 C-80 18 -40 14 -6 2Z" fill="#B8A487" stroke="#5A4630" strokeWidth="4" />
        <path d="M-6 4 C-50 14 -78 52 -50 74 C-30 86 -10 50 -4 18Z" fill="#A08C6E" stroke="#5A4630" strokeWidth="4" />
        <path d="M6 -20 C60 -80 98 -50 88 -8 C80 18 40 14 6 2Z" fill="#B8A487" stroke="#5A4630" strokeWidth="4" />
        <path d="M6 4 C50 14 78 52 50 74 C30 86 10 50 4 18Z" fill="#A08C6E" stroke="#5A4630" strokeWidth="4" />
        <circle cx="-52" cy="-30" r="9" fill="#7E6A4E" />
        <circle cx="52" cy="-30" r="9" fill="#7E6A4E" />
      </g>
      <ellipse cx="0" cy="8" rx="10" ry="44" fill="#6E5A40" stroke="#3E2E1C" strokeWidth="4" />
      <circle cx="0" cy="-38" r="11" fill="#6E5A40" stroke="#3E2E1C" strokeWidth="4" />
      <path d="M-4 -46 Q-20 -76 -34 -82 M4 -46 Q20 -76 34 -82" stroke="#3E2E1C" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
};

// relé dibujado: bobina (imán), brazo que baja, contacto, lámpara
const Relay: React.FC<{ w: number; close: number; num?: string; moth?: number; hl?: number }> = ({ w, close, num = "33", moth = 0, hl = 0 }) => {
  const ang = -12 + 12 * close; // brazo
  return (
    <svg width={w} height={w * 0.8} viewBox="0 0 500 400" style={{ overflow: "visible" }}>
      <rect x="10" y="10" width="480" height="380" rx="22" fill="#1d130b" stroke={hl ? AMBER : "#5b4126"} strokeWidth={hl ? 8 : 5} />
      <rect x="40" y="330" width="420" height="30" rx="6" fill="#3a2a1a" />
      {/* bobina */}
      <rect x="80" y="160" width="110" height="170" rx="10" fill={close > 0.5 ? "#e0a070" : "#C9773A"} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1="80" x2="190" y1={172 + i * 13} y2={172 + i * 13} stroke="#7a3f14" strokeWidth="4" />)}
      {close > 0.3 ? <ellipse cx="135" cy="150" rx={70 * close} ry={22 * close} fill="none" stroke="rgba(255,200,120,0.6)" strokeWidth="4" strokeDasharray="10 8" /> : null}
      {/* soporte y brazo */}
      <rect x="60" y="120" width="16" height="210" fill="#7f8796" />
      <g transform={`rotate(${ang} 68 122)`}>
        <rect x="60" y="112" width="290" height="18" rx="6" fill="#aab2c0" />
        <rect x="330" y="128" width="24" height="16" fill={AMBER} />
      </g>
      {/* contacto fijo */}
      <rect x="326" y="180" width="32" height="150" fill="#7f8796" />
      <rect x="322" y="170" width="40" height="16" fill={AMBER} />
      {/* cable y lámpara */}
      <path d="M342 330 L342 360 L430 360 L430 140" stroke={close > 0.9 && moth < 0.5 ? AMBER : "#5b4126"} strokeWidth="6" fill="none" strokeDasharray={close > 0.9 && moth < 0.5 ? "16 10" : undefined} />
      <circle cx="430" cy="110" r="28" fill={close > 0.9 && moth < 0.5 ? "#FFE08A" : "#4a3a28"} style={{ filter: close > 0.9 && moth < 0.5 ? "drop-shadow(0 0 20px #FFC94D)" : undefined }} />
      <rect x="200" y="362" width="100" height="34" rx="6" fill={hl ? AMBER : CREAM} />
      <text x="250" y="388" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight="800" fontSize="26" fill={INK}>{num}</text>
      {moth > 0 ? (
        <g transform={`translate(340 150) scale(${0.55 * moth})`} opacity={clamp01(moth * 2)}>
          <foreignObject x="-100" y="-100" width="200" height="200"><Moth s={200} flap={0} stuck /></foreignObject>
        </g>
      ) : null}
    </svg>
  );
};

// armario de relés (panel) con lámparas
const Panel: React.FC<{ w: number; h: number; label: string; t: number; seed?: number; hiCell?: number; dim?: number }> = ({ w, h, label, t, seed = 0, hiCell = -1, dim = 0 }) => {
  const cols = 8;
  const rows = 11;
  return (
    <div style={{ width: w, height: h, background: "linear-gradient(#2a1c10,#1a1109)", borderRadius: 14, border: "5px solid #5b4126", boxShadow: "0 30px 70px rgba(0,0,0,0.6)", padding: 18, position: "relative" }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: AMBER, marginBottom: 12 }}>panel {label}</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 10 }}>
        {Array.from({ length: cols * rows }).map((_, j) => {
          const on = rnd(j * 3 + seed * 17 + Math.floor(t * 3 + rnd(j + seed) * 7)) > 0.5;
          const hi = j === hiCell;
          return (
            <div key={j} style={{ height: (h - 90) / rows - 10, borderRadius: 4, background: hi ? AMBER : "#3a2816", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, outline: hi ? `5px solid ${RED}` : "none", boxShadow: hi ? `0 0 30px ${AMBER}` : "none" }}>
              <div style={{ width: 10, height: (h - 90) / rows - 22, background: "#C9773A", borderRadius: 2, opacity: 1 - dim }} />
              <div style={{ width: 12, height: 12, borderRadius: 6, background: on ? AMBER : "#5b4126", boxShadow: on ? `0 0 10px ${AMBER}` : "none", opacity: 1 - dim }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- zona principal ----------
const SX = 90; // escenario 900 px de ancho
const SW = 900;

// 1. GANCHO: polilla volando + vitrina del museo
const HookScene: React.FC = () => {
  const { t } = useT();
  if (t > CUTS[0] + 0.2) return null;
  const out = ease(t, CUTS[0] - 0.1, 0.3, Easing.in(Easing.cubic));
  const fly = ease(t, 0, 1.6, Easing.out(Easing.cubic));
  const x = 540 + (1 - fly) * 380 + Math.sin(t * 2.4) * 40;
  const y = 700 + Math.sin(t * 3.3) * 30 - (1 - fly) * 200;
  const caseP = ease(t, T.museo0 - 0.25, 0.4, Easing.out(Easing.back(1.4)));
  return (
    <Abs style={{ inset: 0, opacity: 1 - out, transform: `scale(${1 + out * 0.3})` }}>
      <Abs style={{ left: x - 210, top: y - 210, transform: `rotate(${Math.sin(t * 2) * 8}deg)` }}>
        <Moth s={420} flap={caseP > 0.5 ? 0 : t * 5} stuck={caseP > 0.5} glow={0.6} />
      </Abs>
      {t > T.alas - 0.1 ? (
        <Abs style={{ left: 640, top: 430, transform: `scale(${ease(t, T.alas - 0.1, 0.25, Easing.out(Easing.back(2)))}) rotate(-6deg)` }}>
          <Tag text="BUG #1" bg={RED} color="#fff" size={44} />
        </Abs>
      ) : null}
      {caseP > 0 ? (
        <Abs style={{ left: 290, top: 420, width: 500, height: 580, opacity: caseP, transform: `translateY(${(1 - caseP) * -400}px)` }}>
          <div style={{ position: "absolute", inset: 0, border: "8px solid rgba(220,240,255,0.75)", borderRadius: 10, background: "linear-gradient(135deg, rgba(200,230,255,0.18), rgba(255,255,255,0.04) 40%, rgba(200,230,255,0.14))" }} />
          <div style={{ position: "absolute", left: 40, top: 30, width: 60, height: 520, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)", transform: "skewX(-12deg)" }} />
          <div style={{ position: "absolute", left: -40, right: -40, bottom: -70, height: 70, background: "#3a2a1a", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: CREAM, letterSpacing: 4 }}>MUSEO · 1947</div>
        </Abs>
      ) : null}
    </Abs>
  );
};

// 2a. calendario 1947 + Harvard
const CalendarScene: React.FC = () => {
  const { t } = useT();
  const from = T.septiembre - 0.1;
  const to = T.mark - 0.1;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const n = Math.min(47, Math.floor(ease(t, T.septiembre + 0.1, T.y1947 + 0.6 - T.septiembre, Easing.out(Easing.cubic)) * 47));
  return (
    <>
      <Pop at={from} until={to} x={250} y={330} from="drop" rot={-3}>
        <div style={{ width: 580, height: 640, background: CREAM, borderRadius: 14, boxShadow: "0 30px 70px rgba(0,0,0,0.6)", overflow: "hidden" }}>
          <div style={{ height: 150, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", letterSpacing: 3 }}>SEPTIEMBRE</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 250, color: INK, textAlign: "center", lineHeight: "300px" }}>9</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: "#6a4a2a", textAlign: "center" }}>19{String(n).padStart(2, "0")}</div>
        </div>
      </Pop>
      <Pop at={T.harvard - 0.05} until={to} x={180} y={940} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#7a1a1a", padding: "18px 34px", borderRadius: 14, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
          <svg width="56" height="64" viewBox="0 0 56 64"><path d="M4 4 H52 V34 C52 50 40 58 28 62 C16 58 4 50 4 34Z" fill="#A51C30" stroke={CREAM} strokeWidth="4" /><rect x="14" y="16" width="12" height="9" fill={CREAM} /><rect x="30" y="16" width="12" height="9" fill={CREAM} /><rect x="22" y="34" width="12" height="9" fill={CREAM} /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: CREAM, letterSpacing: 2 }}>HARVARD</div>
        </div>
      </Pop>
    </>
  );
};

// 2b. el Mark II ocupa una habitación
const MarkScene: React.FC = () => {
  const { t } = useT();
  const from = T.mark - 0.1;
  const to = T.no0 - 0.1;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const pan = ease(t, from, to - from, Easing.inOut(Easing.quad));
  const roomP = ease(t, T.habitacion - 0.1, 0.5);
  const weird = t > T.resultados ;
  return (
    <Pop at={from} until={to} x={SX} y={330} from="zoom">
      <div style={{ width: SW, height: 760, borderRadius: 20, overflow: "hidden", position: "relative", background: "linear-gradient(#3b2614 0%, #24170c 70%, #1a1008 100%)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", border: "4px solid #5b4126" }}>
        {/* ventanas */}
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ position: "absolute", left: 40 + k * 230 - pan * 60, top: 30, width: 150, height: 200, background: "linear-gradient(#f3c77a,#c98f3a)", opacity: 0.55, border: "8px solid #2a1a0c" }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, bottom: 0, background: "#2b1b0e" }} />
        {/* armarios */}
        <div style={{ position: "absolute", left: 30 - pan * 120, top: 210, display: "flex", gap: 12 }}>
          {Array.from({ length: 8 }).map((_, k) => (
            <div key={k} style={{ width: 128, height: 380, background: "#1c1209", border: "4px solid #6b4a2a", borderRadius: 6, padding: 8, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, alignContent: "start" }}>
              {Array.from({ length: 40 }).map((__, j) => {
                const on = rnd(j * 5 + k * 13 + Math.floor(t * 4 + rnd(j + k) * 6)) > (weird ? 0.35 : 0.6);
                return <div key={j} style={{ height: 14, borderRadius: 7, background: on ? (weird && j % 3 === 0 ? RED : AMBER) : "#4a3420", boxShadow: on ? `0 0 8px ${weird && j % 3 === 0 ? RED : AMBER}` : "none" }} />;
              })}
            </div>
          ))}
        </div>
        {/* persona para escala */}
        <svg width="90" height="200" viewBox="0 0 90 200" style={{ position: "absolute", left: 420 - pan * 60, top: 395 }}>
          <circle cx="45" cy="26" r="20" fill="#e9c59a" />
          <path d="M18 60 Q45 46 72 60 L68 130 H22Z" fill="#f2efe6" />
          <rect x="24" y="128" width="16" height="66" fill="#3a3a4a" /><rect x="50" y="128" width="16" height="66" fill="#3a3a4a" />
        </svg>
        {roomP > 0 ? (
          <div style={{ position: "absolute", left: 30, right: 30, top: 610, height: 8, background: AMBER, transformOrigin: "0 50%", transform: `scaleX(${roomP})` }}>
            <div style={{ position: "absolute", left: -6, top: -20, width: 8, height: 48, background: AMBER }} />
            <div style={{ position: "absolute", right: -6, top: -20, width: 8, height: 48, background: AMBER, opacity: roomP > 0.95 ? 1 : 0 }} />
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 24, top: 20 }}><Tag text="Harvard Mark II" bg={CREAM} /></div>
        {weird ? (
          <Abs style={{ right: 30, top: 250, transform: `scale(${ease(t, T.resultados, 0.25, Easing.out(Easing.back(2)))}) rotate(4deg)` }}>
            <div style={{ background: "#f6efd8", width: 300, padding: 18, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: INK, boxShadow: "0 16px 40px rgba(0,0,0,0.5)", borderTop: "10px dashed #c9b88f" }}>
              <div>2.130476415</div>
              <div style={{ color: RED }}>2.130676415</div>
              <div style={{ color: RED, fontSize: 60, textAlign: "center" }}>???</div>
            </div>
          </Abs>
        ) : null}
      </div>
    </Pop>
  );
};

// 2c. sin chips: relés
const RelayScene: React.FC = () => {
  const { t } = useT();
  const from = T.no0 - 0.1;
  const to = T.equipo - 0.1;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const chipX = t > T.chips + 0.2;
  const many = t >= T.miles - 0.05 && t < T.interruptores - 0.1;
  const close = t < T.iman ? 0 : ease(t, T.cierra - 0.05, 0.18, Easing.in(Easing.quad));
  return (
    <>
      {t < T.miles - 0.05 ? (
        <Pop at={from} until={T.miles - 0.05} x={290} y={420} from="zoom">
          <div style={{ position: "relative", width: 500, height: 500 }}>
            <svg width="500" height="500" viewBox="0 0 100 100">
              <rect x="22" y="22" width="56" height="56" rx="6" fill="#26303c" stroke="#9aa6b6" strokeWidth="2" />
              <rect x="34" y="34" width="32" height="32" rx="3" fill="#3c4a5c" />
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={i}>
                  <rect x={28 + i * 8} y="12" width="3" height="10" fill="#c9cfd8" /><rect x={28 + i * 8} y="78" width="3" height="10" fill="#c9cfd8" />
                  <rect x="12" y={28 + i * 8} width="10" height="3" fill="#c9cfd8" /><rect x="78" y={28 + i * 8} width="10" height="3" fill="#c9cfd8" />
                </g>
              ))}
              {chipX ? <path d="M10 10 L90 90 M90 10 L10 90" stroke={RED} strokeWidth="9" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={120 - 120 * ease(t, T.chips + 0.2, 0.25)} /> : null}
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 510, textAlign: "center" }}><Tag text="chips" bg={CREAM} /></div>
          </div>
        </Pop>
      ) : null}
      {many ? (
        <Abs style={{ left: 60, top: 330, width: 960, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
          {Array.from({ length: 30 }).map((_, i) => {
            const p = ease(t, T.miles - 0.05 + i * 0.025, 0.25, Easing.out(Easing.back(1.6)));
            return <div key={i} style={{ transform: `scale(${p})`, opacity: p }}><Relay w={170} close={rnd(i + Math.floor(t * 4)) > 0.5 ? 1 : 0} num={String(i + 1)} /></div>;
          })}
        </Abs>
      ) : null}
      <Pop at={T.interruptores - 0.1} until={to} x={140} y={360} from="zoom">
        <div style={{ position: "relative" }}>
          <Relay w={800} close={close} num="33" />
          {t > T.iman - 0.05 ? <Abs style={{ left: 40, top: 650, transform: `scale(${ease(t, T.iman - 0.05, 0.2, Easing.out(Easing.back(2)))})` }}><Tag text="imán" /></Abs> : null}
          {t > T.interruptores ? <Abs style={{ left: 470, top: -20, transform: `scale(${ease(t, T.interruptores, 0.2, Easing.out(Easing.back(2)))})` }}><Tag text="interruptor" bg={CREAM} /></Abs> : null}
          {t > T.corriente - 0.1 ? <Abs style={{ left: 560, top: 650, transform: `scale(${ease(t, T.corriente - 0.1, 0.2, Easing.out(Easing.back(2)))})` }}><Tag text="corriente" bg="#FFE08A" /></Abs> : null}
        </div>
      </Pop>
    </>
  );
};

// 2d. Grace Hopper + búsqueda panel por panel
const SearchScene: React.FC = () => {
  const { t } = useT();
  const from = T.equipo - 0.1;
  const to = CUTS[1];
  if (t < from - 0.05 || t > to + 0.2) return null;
  const sweep = ease(t, T.fallo0 - 0.2, to - T.fallo0 + 0.2, Easing.inOut(Easing.quad));
  return (
    <>
      <Pop at={from} until={T.fallo0 + 0.1} x={260} y={330} from="drop" rot={-4}>
        <PhotoCard src="hopper.jpg" w={500} h={620} from={from} dur={3} ox="50% 25%" label="Grace Hopper" sepia={0.5} />
      </Pop>
      <Pop at={T.fallo0} until={to} x={40} y={420} from="right">
        <div style={{ position: "relative", display: "flex", gap: 14 }}>
          {["A", "B", "C", "D", "E"].map((l, i) => (
            <div key={l} style={{ opacity: 0.6 + 0.4 * clamp01(1 - Math.abs(sweep * 5 - i - 0.5)) }}>
              <Panel w={186} h={560} label={l} t={t} seed={i} dim={0.4} />
            </div>
          ))}
          {/* haz de linterna */}
          <div style={{ position: "absolute", left: sweep * 860 - 160, top: -60, width: 320, height: 700, background: "radial-gradient(ellipse at 50% 50%, rgba(255,240,190,0.45), transparent 65%)", mixBlendMode: "screen" }} />
        </div>
      </Pop>
    </>
  );
};

// 3. RE-GANCHO: panel F → relé 70 → polilla
const FoundScene: React.FC = () => {
  const { t } = useT();
  const from = CUTS[1];
  const to = CUTS[2];
  if (t < from - 0.05 || t > to + 0.2) return null;
  const zoom = ease(t, T.rele - 0.1, 0.6, Easing.inOut(Easing.cubic));
  const showRelay = t >= T.atrapada - 0.15;
  return (
    <>
      {!showRelay ? (
        <Pop at={from} until={T.atrapada - 0.15} x={SX + 80} y={330} from="zoom">
          <div style={{ transform: `scale(${1 + zoom * 0.9})`, transformOrigin: "62% 78%" }}>
            <Panel w={740} h={800} label="F" t={t} seed={9} hiCell={t > T.n70 - 0.1 ? 69 : -1} />
          </div>
          {t > T.n70 - 0.1 ? (
            <Abs style={{ left: 470, top: 480, transform: `scale(${ease(t, T.n70 - 0.1, 0.25, Easing.out(Easing.back(2.2)))})` }}><Tag text="relé 70" bg={RED} color="#fff" size={46} /></Abs>
          ) : null}
        </Pop>
      ) : (
        <Pop at={T.atrapada - 0.15} until={to} x={140} y={380} from="zoom">
          <div style={{ position: "relative" }}>
            <Relay w={800} close={0.75} num="70" hl={1} moth={ease(t, T.polilla0 - 0.15, 0.25, Easing.out(Easing.back(2)))} />
            {t > T.polilla0 ? <Abs style={{ left: 520, top: -30, transform: `scale(${ease(t, T.polilla0, 0.25, Easing.out(Easing.back(2)))}) rotate(5deg)` }}><Tag text="¡una polilla!" bg={AMBER} size={44} /></Abs> : null}
          </div>
        </Pop>
      )}
    </>
  );
};

// 4. pinzas + cuaderno + nota escrita
const NOTE1 = "15:45  Relay #70 Panel F";
const NOTE2 = "(moth) in relay.";
const NOTE3 = "First actual case of bug being found.";
const LogScene: React.FC = () => {
  const { t } = useT();
  const from = CUTS[2];
  const to = T.primer1 + 0.9;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const pull = ease(t, T.pinzas - 0.2, 0.7, Easing.inOut(Easing.cubic));
  const onBook = t >= T.pegan - 0.1;
  const tape = ease(t, T.cinta - 0.05, 0.3);
  const wr = (s: string, t0: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  return (
    <>
      {!onBook ? (
        <Pop at={from} until={T.pegan - 0.1} x={140} y={380} from="zoom">
          <div style={{ position: "relative" }}>
            <Relay w={800} close={0.75} num="70" hl={1} moth={1 - pull} />
            <Abs style={{ left: 335 + pull * 60, top: 80 - pull * 300, transform: `rotate(${-20 + pull * 10}deg)` }}>
              {pull > 0.05 ? <div style={{ transform: "scale(0.6)", transformOrigin: "50% 50%", position: "absolute", left: -60, top: 120 }}><Moth s={200} flap={0} stuck /></div> : null}
              <svg width="120" height="320" viewBox="0 0 120 320"><path d="M40 0 L56 300 L60 300 L50 0Z M80 0 L64 300 L60 300 L70 0Z" fill="#c9cfd8" stroke="#6b7480" strokeWidth="3" /></svg>
            </Abs>
          </div>
        </Pop>
      ) : (
        <Pop at={T.pegan - 0.1} until={to} x={SX + 20} y={340} from="up" rot={-2}>
          <div style={{ width: 860, height: 760, background: CREAM, borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", position: "relative", overflow: "hidden", backgroundImage: "repeating-linear-gradient(0deg, transparent 0 58px, rgba(90,140,200,0.35) 58px 60px)" }}>
            <div style={{ position: "absolute", left: 90, top: 0, bottom: 0, width: 3, background: "rgba(220,60,60,0.5)" }} />
            <div style={{ position: "absolute", left: 360, top: 40, transform: "rotate(-4deg)" }}><Moth s={190} flap={0} stuck /></div>
            <div style={{ position: "absolute", left: 330, top: 108, width: 250, height: 56, background: "rgba(255,240,180,0.55)", transform: `rotate(-4deg) scaleX(${tape})`, transformOrigin: "0 50%", border: "1px solid rgba(160,130,60,0.4)" }} />
            <div style={{ position: "absolute", left: 120, top: 270, fontFamily: HAND, fontWeight: 700, fontSize: 62, color: "#1f2f6e", lineHeight: "120px" }}>
              <div>{wr(NOTE1, T.escriben - 0.3, 26)}</div>
              <div>{wr(NOTE2, T.escriben + 0.35, 26)}</div>
              <div style={{ color: t > T.primer1 ? "#1f2f6e" : "#1f2f6e" }}>{wr(NOTE3, T.primer1 - 0.05, 30)}</div>
            </div>
          </div>
        </Pop>
      )}
    </>
  );
};

// 4b. foto real del cuaderno + "¿real?"
const RealScene: React.FC = () => {
  const { t } = useT();
  const from = T.primer1 + 0.9;
  const to = CUTS[3];
  if (t < from - 0.1 || t > to + 0.2) return null;
  const circ = ease(t, T.real1 - 0.1, 0.45, Easing.inOut(Easing.quad));
  return (
    <Pop at={from} until={to} x={SX} y={360} from="zoom" rot={1.5}>
      <div style={{ position: "relative" }}>
        <PhotoCard src="logbook.jpg" w={868} h={686} from={from} dur={to - from} z0={1.55} z1={1.75} ox="40% 72%" sepia={0.1} />
        <svg width="900" height="720" viewBox="0 0 900 720" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* círculo rojo sobre "actual" */}
          <ellipse cx="200" cy="485" rx="125" ry="52" fill="none" stroke={RED} strokeWidth="9" strokeDasharray="600" strokeDashoffset={600 - 600 * circ} strokeLinecap="round" transform="rotate(-4 200 485)" />
        </svg>
        {t > T.real1 ? <Abs style={{ left: 120, top: -150, fontFamily: HAND, fontWeight: 700, fontSize: 140, color: RED, transform: `scale(${ease(t, T.real1, 0.25, Easing.out(Easing.back(2)))}) rotate(-8deg)`, textShadow: "0 4px 0 rgba(0,0,0,0.3)" }}>¿real?</Abs> : null}
        {t > T.real2 - 0.05 ? <Abs style={{ left: 640, top: -170, fontFamily: HAND, fontWeight: 700, fontSize: 160, color: RED, transform: `scale(${ease(t, T.real2 - 0.05, 0.25, Easing.out(Easing.back(2)))}) rotate(10deg)` }}>?</Abs> : null}
      </div>
    </Pop>
  );
};

// 5a. Edison 1878 + su carta
const EdisonScene: React.FC = () => {
  const { t } = useT();
  const from = CUTS[3];
  const to = T.gracia - 0.1;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const line = ease(t, T.y1878 - 0.1, 0.8, Easing.inOut(Easing.cubic));
  return (
    <>
      <Pop at={from} until={to} x={110} y={330} from="left" rot={-4}>
        <PhotoCard src="edison1878.jpg" w={430} h={540} from={from} dur={4} ox="75% 30%" z0={1.25} z1={1.4} label="Edison, 1878" sepia={0.55} />
      </Pop>
      <Pop at={T.cartas - 0.1} until={to} x={520} y={420} from="right" rot={5}>
        <div style={{ width: 440, height: 520, background: "#f3e2b8", boxShadow: "0 24px 60px rgba(0,0,0,0.55)", padding: 30, fontFamily: HAND, fontWeight: 700, fontSize: 40, color: "#4a3418", lineHeight: "56px", position: "relative" }}>
          <div>Dear Puskas,</div>
          <div>…it has been just so</div>
          <div>in all of my inventions.</div>
          <div>
            <span style={{ background: `linear-gradient(90deg, ${AMBER} ${ease(t, T.cartas + 0.3, 0.4) * 100}%, transparent 0)`, padding: "0 6px" }}>"Bugs"</span> show
          </div>
          <div>themselves…</div>
          <div style={{ position: "absolute", right: 24, bottom: 18, fontSize: 36 }}>T. A. Edison</div>
        </div>
      </Pop>
      {/* línea temporal 1878 → 1947 */}
      {t > T.y1878 - 0.15 ? (
        <Abs style={{ left: 130, top: 1010, width: 820, opacity: ease(t, T.y1878 - 0.15, 0.2) }}>
          <div style={{ position: "absolute", left: 0, top: 30, height: 8, width: 820 * line, background: AMBER, borderRadius: 4 }} />
          <div style={{ position: "absolute", left: -20, top: 12, width: 44, height: 44, borderRadius: 22, background: AMBER }} />
          <div style={{ position: "absolute", left: 800, top: 12, width: 44, height: 44, borderRadius: 22, background: line > 0.97 ? RED : "rgba(255,255,255,0.2)" }} />
          <div style={{ position: "absolute", left: -40, top: 66, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: CREAM }}>1878</div>
          <div style={{ position: "absolute", left: 760, top: 66, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: CREAM, opacity: line }}>1947</div>
          <div style={{ position: "absolute", left: 300, top: 66, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: AMBER, opacity: line }}>+69 años</div>
        </Abs>
      ) : null}
    </>
  );
};

// 5b. bug = fallo / bug = bicho
const BichoScene: React.FC = () => {
  const { t } = useT();
  const from = T.gracia - 0.1;
  const to = T.hoy1 - 0.1;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const join = ease(t, T.bicho - 0.1, 0.35, Easing.out(Easing.back(1.5)));
  return (
    <>
      <Pop at={from} until={to} x={130} y={420} from="left">
        <div style={{ width: 380, height: 420, background: "#1d130b", border: `5px solid ${RED}`, borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <svg width="170" height="150" viewBox="0 0 24 21"><path d="M12 1 L23 20 H1Z" fill={RED} /><rect x="11" y="7" width="2" height="7" fill="#fff" /><rect x="11" y="15.5" width="2" height="2" fill="#fff" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: CREAM }}>fallo</div>
        </div>
      </Pop>
      <Pop at={T.bicho - 0.15} until={to} x={570} y={420} from="right">
        <div style={{ width: 380, height: 420, background: CREAM, border: `5px solid ${AMBER}`, borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Moth s={230} flap={t * 5} glow={0.3} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK }}>bicho</div>
        </div>
      </Pop>
      {t > T.bicho - 0.1 ? (
        <Abs style={{ left: 400, top: 920, transform: `scale(${join})` }}>
          <Tag text="bug = bug" bg={AMBER} size={56} />
        </Abs>
      ) : null}
    </>
  );
};

// 5c. código con bug → debugging
const CODE = [
  ["def", " total(precios):"],
  ["  ", "suma = 0"],
  ["  ", "for p in precios:"],
  ["    ", "suma =+ p"],
  ["  ", "return suma"],
];
const CodeScene: React.FC = () => {
  const { t } = useT();
  const from = T.hoy1 - 0.1;
  const to = T.polilla1 - 0.2;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const fixed = t > T.debugging + 0.25;
  const bugLine = 3;
  const crawl = ease(t, T.error - 0.2, 0.8, Easing.out(Easing.cubic));
  const grab = ease(t, T.quitarlo - 0.05, 0.6, Easing.inOut(Easing.cubic));
  return (
    <Pop at={from} until={to} x={SX} y={360} from="zoom">
      <div style={{ width: SW, height: 700, background: "#0d1626", borderRadius: 22, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", overflow: "hidden", border: "2px solid rgba(90,169,255,0.3)", position: "relative" }}>
        <div style={{ height: 66, background: "#16223a", display: "flex", alignItems: "center", gap: 10, padding: "0 24px" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
          <div style={{ marginLeft: 16, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#cfe0ff" }}>carrito.py</div>
          {t > T.debugging ? <div style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#0d1626", background: fixed ? GREEN : AMBER, padding: "4px 16px", borderRadius: 8 }}>{fixed ? "✓ tests OK" : "debugging…"}</div> : null}
        </div>
        <div style={{ padding: "40px 30px", fontFamily: MONO, fontWeight: 800, fontSize: 44, lineHeight: "92px" }}>
          {CODE.map((l, i) => {
            const isBug = i === bugLine;
            const bad = isBug && t > T.error - 0.1 && !fixed;
            return (
              <div key={i} style={{ display: "flex", background: bad ? "rgba(232,67,58,0.28)" : isBug && fixed ? "rgba(91,227,138,0.2)" : "transparent", borderRadius: 8, paddingLeft: 10 }}>
                <span style={{ color: "#5a6f92", width: 60 }}>{i + 1}</span>
                <span style={{ whiteSpace: "pre", color: "#c792ea" }}>{l[0]}</span>
                <span style={{ whiteSpace: "pre", color: "#e6edf7" }}>{isBug && fixed ? "suma += p" : l[1]}</span>
              </div>
            );
          })}
        </div>
        {/* polilla que se pasea por la línea del fallo y el cursor la saca */}
        {t > T.error - 0.2 && grab < 1 ? (
          <Abs style={{ left: 700 - crawl * 220 + grab * 320, top: 106 + bugLine * 92 - grab * 420, transform: `rotate(${-90 + grab * 120}deg) scale(${1 - grab * 0.3})` }}>
            <Moth s={120} flap={grab > 0 ? t * 6 : Math.sin(t * 12) * 0.1} />
          </Abs>
        ) : null}
        {t > T.quitarlo - 0.3 && grab < 1 ? (
          <Abs style={{ left: 770 - (1 - ease(t, T.quitarlo - 0.3, 0.3)) * 200 - 220 + grab * 320 + 40, top: 160 + bugLine * 92 - grab * 420 }}>
            <svg width="60" height="80" viewBox="0 0 24 32"><path d="M2 2 L2 26 L8 20 L12 30 L16 28 L12 18 L20 18Z" fill="#fff" stroke="#000" strokeWidth="1.6" /></svg>
          </Abs>
        ) : null}
      </div>
    </Pop>
  );
};

// 5d. museo Smithsonian
const MuseumScene: React.FC = () => {
  const { t } = useT();
  const from = T.polilla1 - 0.2;
  const to = END - 0.15;
  if (t < from - 0.05 || t > to + 0.2) return null;
  const inCase = t > T.museo1 - 0.2;
  return (
    <>
      <Pop at={from} until={T.museo1 - 0.2} x={SX + 30} y={360} from="up" rot={-2}>
        <PhotoCard src="logbook.jpg" w={810} h={640} from={from} dur={2.5} z0={1.15} z1={1.3} ox="35% 65%" sepia={0.1} />
      </Pop>
      <Pop at={T.museo1 - 0.2} until={to} x={SX + 10} y={320} from="zoom">
        <div style={{ position: "relative", width: 880, height: 820 }}>
          <div style={{ position: "absolute", left: 0, top: 0, opacity: inCase ? 1 : 0 }}>
            <PhotoCard src="nmah.jpg" w={848} h={420} from={T.museo1} dur={3} z0={1.05} z1={1.2} sepia={0.15} />
          </div>
          {/* vitrina */}
          <div style={{ position: "absolute", left: 180, top: 380, width: 520, height: 400, transform: `translateY(${(1 - ease(t, T.smithsonian - 0.2, 0.4, Easing.out(Easing.back(1.4)))) * 500}px)` }}>
            <div style={{ position: "absolute", inset: 0, background: "#0b1712", borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.7)" }} />
            <div style={{ position: "absolute", left: 40, top: 30, width: 440, height: 300, overflow: "hidden", boxShadow: "0 0 40px rgba(255,240,200,0.4)" }}>
              <Img src={img("logbook.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.5)", transformOrigin: "35% 62%" }} />
            </div>
            <div style={{ position: "absolute", inset: 20, border: "6px solid rgba(220,240,255,0.6)", borderRadius: 8, background: "linear-gradient(135deg, rgba(200,230,255,0.16), transparent 45%)" }} />
            <div style={{ position: "absolute", left: 120, right: 120, bottom: -36, background: CREAM, borderRadius: 8, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK, textAlign: "center", padding: "8px 0" }}>Smithsonian</div>
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- mascota (cambia de lado en cada bloque) ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[0], side: "R" },
  { at: T.equipo - 0.1, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.hoy1 - 0.1, side: "L" },
  { at: T.polilla1 - 0.2, side: "R" },
];
const sideAt = (t: number): Side => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.museo0, g: "cheer" },
  { at: T.septiembre, g: "explain" },
  { at: T.raros, g: "shrug" },
  { at: T.no0, g: "explain" },
  { at: T.equipo, g: "point" },
  { at: T.polilla0, g: "cheer" },
  { at: T.sacan, g: "explain" },
  { at: T.real1, g: "shrug" },
  { at: T.porque, g: "explain" },
  { at: T.bicho, g: "cheer" },
  { at: T.hoy1, g: "explain" },
  { at: T.museo1, g: "point" },
  { at: T.sabias, g: "shrug" },
  { at: END, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.44;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 120 : 120;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1660 + Math.sin(t * 3.1) * 7;
  const hops = [T.museo0, T.polilla0, T.bicho, T.debugging + 0.25];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001 || t > END - 0.1) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 140, top: base - 36, width: 280, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,5,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos (2–3 palabras) ----------
const KEY = new Set(["bug", "alas", "museo", "1947", "harvard", "reles", "iman", "polilla", "70", "real", "edison", "1878", "bicho", "debugging", "smithsonian", "chips", "f"].map(norm));
const chunks = (() => {
  const out: typeof timing.words[] = [];
  let cur: typeof timing.words = [];
  timing.words.forEach((w, i) => {
    cur.push(w);
    const next = timing.words[i + 1];
    const punct = /[.,?!:;]$/.test(w.w);
    const gap = next ? next.start - w.end > 0.25 : true;
    if (cur.length >= 3 || punct || gap || (cur.length >= 2 && w.w.length > 8)) {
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
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  const R = sideAt(t) === "R";
  return (
    <Abs style={{ top: 1250, left: R ? 50 : 300, width: 730, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66, letterSpacing: -1, color: key ? AMBER : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #140a03", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Brand: React.FC = () => {
  const { t } = useT();
  if (t > END - 0.2) return null;
  return <Abs style={{ left: 0, right: 0, top: 180, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,240,210,0.6)", letterSpacing: 3 }}>noticiasde.ia</Abs>;
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < END - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0 }}>
      <FollowPhone tIn={END - 0.1} tTap={END + 1.3} top={420} />
    </Abs>
  );
};

export const BugReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.alas, T.n70, T.polilla0, T.real1, T.bicho].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  const flash = CUTS.reduce((a, c) => Math.max(a, t > c && t < c + 0.25 ? 1 - (t - c) / 0.25 : 0), 0);
  return (
    <AbsoluteFill style={{ background: "#100904", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <CalendarScene />
        <MarkScene />
        <RelayScene />
        <SearchScene />
        <FoundScene />
        <LogScene />
        <RealScene />
        <EdisonScene />
        <BichoScene />
        <CodeScene />
        <MuseumScene />
        <Outro />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,230,180,${flash * 0.25})`, pointerEvents: "none" }} /> : null}
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.18, mixBlendMode: "overlay", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(10,5,0,0.6))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/bug.wav")} />
    </AbsoluteFill>
  );
};
