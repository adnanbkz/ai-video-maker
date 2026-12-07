// Vídeo: "Si fueras un juego de Switch" (NXNative: juegos de Switch como apps nativas en iPhone, iPad y Mac). 2026-11-08.
// Tema de los reels DfA0CabMba- y DfAmsOFFAZT; estilo del reel DfGnYEgjBwi ("If you were born as Kratos"):
// cuento en segunda persona, capítulos, lista de deseos que se tacha con fuego, pergamino de "El trato" con sello,
// cámara que empuja / barre / se inclina, fondos que cambian por plano. Dibujos propios: el protagonista es un cartucho
// con cara (nada de personajes de Nintendo ni de God of War). Voz Emilio.
import "@fontsource/bree-serif/400.css";
import "@fontsource/caveat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../switch.timing.json";
import envJson from "../switch.env.json";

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

export const T = {
  escapar: A("escaparte"),
  iphone0: A("iphone", 0),
  y0: A("y", 0),
  emu0: A("emulador", 0),
  ahora: A("ahora"),
  llevas: A("llevas"),
  consola: A("consola"),
  f30: A("30", 0),
  ni: A("ni"),
  lista: A("lista"),
  salir: A("salir"),
  llegar: A("llegar"),
  correr: A("correr"),
  imposible: A("imposible"),
  guardate: A("guardate"),
  hasta: A("hasta"),
  nx: A("nxnative"),
  gratis: A("gratis"),
  codigo0: A("codigo", 0),
  github: A("github"),
  y60: A("y", 1),
  n60: A("60", 0),
  mario: A("mario"),
  metroid: A("metroid"),
  pero: A("pero"),
  entra: A("entra"),
  emu1: A("emulador", 1),
  primero: A("primero"),
  trato: A("trato"),
  pones: A("pones"),
  propia: A("propia"),
  necesitas: A("necesitas"),
  n15: A("15"),
  ipad: A("ipad"),
  m1: A("m1"),
  truco: A("truco"),
  hablan: A("hablan"),
  idioma: A("idioma"),
  arm: A("arm"),
  asi: A("asi"),
  codigo1: A("codigo", 1),
  chip1: A("chip", 1),
  traducen: A("traducen"),
  metal: A("metal"),
  motor: A("motor"),
  resultado: A("resultado"),
  b30: A("30", 1),
  b60: A("60", 1),
  eso: A("eso", 1),
  nin2: A("nintendo", 2),
  millones: A("millones"),
  yuzu: A("yuzu"),
  cuanto: A("cuanto"),
  dura: A("dura"),
  sigueme: A("sigueme"),
};

// límites de plano (cada plano trae su fondo, su cámara y su transición de entrada)
const S = {
  hook: 0,
  emu: T.y0 - 0.12,
  jaula: T.llevas - 0.15,
  lista: T.lista - 0.25,
  huida: T.hasta - 0.12,
  juegos: T.y60 - 0.1,
  como: T.pero - 0.12,
  trato: T.primero - 0.12,
  secreto: T.truco - 0.15,
  directo: T.asi - 0.12,
  result: T.resultado - 0.12,
  precio: T.eso - 0.12,
  outro: T.sigueme - 0.15,
};
export const CUTS = Object.values(S).slice(1);

const INK = "#1A1420";
const PAPER = "#F3E6C8";
const RED = "#D7262E";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
const SERIF = "'Bree Serif', Georgia, serif";
const HAND = "Caveat, cursive";
const MONT = "Montserrat, sans-serif";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- cámara por keyframes: [t, x, y, escala, giro] ----------
type CK = [number, number, number, number, number];
const cam = (t: number, keys: CK[]) => {
  let k0 = keys[0];
  let k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (t >= keys[i][0] && t <= keys[i + 1][0]) {
      k0 = keys[i];
      k1 = keys[i + 1];
      break;
    }
  }
  if (t < keys[0][0]) k1 = k0;
  if (t > keys[keys.length - 1][0]) k0 = k1;
  const p = k1[0] === k0[0] ? 0 : Easing.inOut(Easing.cubic)(clamp01((t - k0[0]) / (k1[0] - k0[0])));
  const [x, y, s, r] = [1, 2, 3, 4].map((i) => lerp(k0[i], k1[i], p));
  const br = Math.sin(t * 0.9) * 0.006;
  return `translate(${x}px, ${y}px) scale(${s + br}) rotate(${r + Math.sin(t * 0.6) * 0.25}deg)`;
};

// ---------- plano con transición de entrada ----------
type Enter = "whip" | "zoom" | "page" | "iris" | "drop" | "crash" | "fade";
const Shot: React.FC<{ from: number; to: number; enter: Enter; dir?: 1 | -1; children: React.ReactNode }> = ({ from, to, enter, dir = 1, children }) => {
  const { t } = useT();
  if (t < from - 0.01 || t > to + 0.42) return null;
  const p = ease(t, from, enter === "page" ? 0.5 : 0.38, Easing.out(Easing.cubic));
  let style: React.CSSProperties = {};
  if (enter === "whip") style = { transform: `translateX(${(1 - p) * 1150 * dir}px) skewX(${(1 - p) * -12 * dir}deg)`, filter: p < 0.98 ? `blur(${(1 - p) * 26}px)` : undefined };
  if (enter === "zoom") style = { transform: `scale(${1 + (1 - p) * 0.9})`, opacity: clamp01(p * 2.2), filter: p < 0.98 ? `blur(${(1 - p) * 18}px)` : undefined };
  if (enter === "crash") style = { transform: `scale(${0.35 + 0.65 * p})`, opacity: clamp01(p * 3), filter: p < 0.98 ? `blur(${(1 - p) * 12}px)` : undefined };
  if (enter === "page") style = { transform: `perspective(2200px) rotateY(${(1 - p) * -100 * dir}deg)`, transformOrigin: dir > 0 ? "0% 50%" : "100% 50%", filter: p < 0.98 ? `brightness(${0.4 + 0.6 * p})` : undefined };
  if (enter === "iris") style = { clipPath: `circle(${p * 125}% at 50% 42%)` };
  if (enter === "drop") style = { transform: `translateY(${(1 - p) * -1950}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 20}px)` : undefined };
  if (enter === "fade") style = { opacity: p };
  return <AbsoluteFill style={{ overflow: "hidden", ...style }}>{children}</AbsoluteFill>;
};

// ---------- fondos (uno por mundo) ----------
const Grainy: React.FC = () => {
  const { frame } = useT();
  return <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.22, mixBlendMode: "overlay", backgroundPosition: `${(frame * 37) % 240}px ${(frame * 53) % 240}px` }} />;
};
const Embers: React.FC<{ n?: number; color?: string; seed?: number; up?: boolean }> = ({ n = 26, color = "#FFB347", seed = 1, up = true }) => {
  const { t } = useT();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 40 + rnd(i + seed) * 90;
        const y = up ? 1950 - ((t * sp + rnd(i * 3 + seed) * 2000) % 2100) : (t * sp + rnd(i * 3 + seed) * 2000) % 2100 - 100;
        const x = rnd(i * 7 + seed) * 1080 + Math.sin(t * 1.3 + i) * 30;
        const r = 3 + rnd(i * 11 + seed) * 7;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: color, boxShadow: `0 0 ${r * 3}px ${color}`, opacity: 0.35 + rnd(i * 5 + seed) * 0.5, filter: r > 7 ? "blur(2px)" : undefined }} />;
      })}
    </>
  );
};
const Torch: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const { t } = useT();
  const f = (k: number) => 1 + Math.sin(t * 13 + k) * 0.08 + Math.sin(t * 21 + k * 2) * 0.05;
  return (
    <div style={{ position: "absolute", left: x - 60 * s, top: y - 140 * s, width: 120 * s, height: 240 * s }}>
      <div style={{ position: "absolute", left: -140 * s, top: -120 * s, width: 400 * s, height: 400 * s, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,150,50,0.35), transparent 65%)" }} />
      <div style={{ position: "absolute", left: 30 * s, top: 20 * s, width: 60 * s, height: 90 * s, borderRadius: "50% 50% 45% 45% / 70% 70% 30% 30%", background: "radial-gradient(circle at 50% 75%, #FFF3B0, #FFB02E 45%, #F2541B 80%)", transform: `scaleY(${f(x)}) scaleX(${f(y) * 0.95})`, transformOrigin: "50% 100%", boxShadow: "0 0 40px #FF8A1F" }} />
      <div style={{ position: "absolute", left: 22 * s, top: 104 * s, width: 76 * s, height: 26 * s, borderRadius: 6 * s, background: "#6B4426", border: `${4 * s}px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 48 * s, top: 126 * s, width: 24 * s, height: 110 * s, background: "#4A2E1A", border: `${4 * s}px solid ${INK}` }} />
    </div>
  );
};
const Dungeon: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #5A3424 0%, #3A1F17 45%, #1E100C 100%)" }}>
    {/* piedras desenfocadas */}
    <AbsoluteFill style={{ filter: "blur(5px)", opacity: 0.35 }}>
      {Array.from({ length: 40 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: (i % 5) * 230 - (Math.floor(i / 5) % 2) * 115, top: Math.floor(i / 5) * 250, width: 220, height: 240, border: "6px solid #1A0D08", borderRadius: 18, background: i % 3 ? "#4A2A1E" : "#55301F" }} />
      ))}
    </AbsoluteFill>
    <Torch x={110} y={1180} s={1.1} />
    <Torch x={970} y={1180} s={1.1} />
    <Embers n={22} seed={3} />
  </AbsoluteFill>
);
const NightSky: React.FC<{ warm?: boolean }> = ({ warm = true }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: warm ? "linear-gradient(180deg, #1B1240 0%, #3B1F5C 40%, #A2465A 72%, #F29A4A 100%)" : "linear-gradient(180deg, #071A33 0%, #0D2E52 50%, #1B5C7A 100%)" }}>
      {Array.from({ length: 60 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: rnd(i + 99) * 1100, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i)) }} />
      ))}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "blur(2px)" }}>
        <path d={`M0 1500 L180 1240 L330 1420 L520 1150 L700 1400 L860 1210 L1080 1460 L1080 1920 L0 1920 Z`} fill={warm ? "#3A1C3C" : "#0A2238"} />
        <path d={`M0 1650 L240 1460 L420 1600 L640 1420 L860 1620 L1080 1500 L1080 1920 L0 1920 Z`} fill={warm ? "#24112A" : "#061626"} />
      </svg>
    </AbsoluteFill>
  );
};
const Rays: React.FC<{ c1: string; c2: string; at: number }> = ({ c1, c2, at }) => {
  const { t } = useT();
  const p = ease(t, at, 0.6);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${c1} 0%, ${c2} 70%)` }}>
      <div style={{ position: "absolute", left: 540 - 1500, top: 800 - 1500, width: 3000, height: 3000, background: `repeating-conic-gradient(from ${t * 12}deg, rgba(255,255,255,0.13) 0deg 7deg, transparent 7deg 18deg)`, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }} />
      <Embers n={18} color="#FFF4C2" seed={7} />
    </AbsoluteFill>
  );
};
const Fire: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #6B1C12 0%, #3A0E0B 60%, #1A0606 100%)" }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const h = 260 + rnd(i) * 220 + Math.sin(t * 9 + i * 1.7) * 40;
        return <div key={i} style={{ position: "absolute", left: i * 72 - 30, top: 1920 - h, width: 120, height: h + 40, borderRadius: "50% 50% 10% 10% / 80% 80% 10% 10%", background: "linear-gradient(0deg, #FFD34D, #FF7A1A 45%, rgba(220,40,20,0))", filter: "blur(6px)", opacity: 0.85 }} />;
      })}
      <Embers n={34} seed={11} />
    </AbsoluteFill>
  );
};
const Circuit: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0F3A5C 0%, #082339 55%, #04121F 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", filter: "blur(1.5px)", opacity: 0.55 }}>
        {Array.from({ length: 26 }).map((_, i) => {
          const y = 80 + i * 72;
          const x1 = rnd(i) * 300;
          const x2 = 500 + rnd(i + 5) * 580;
          return (
            <g key={i}>
              <path d={`M${x1} ${y} H${x1 + 200} L${x1 + 260} ${y + 60} H${x2}`} stroke="#1E7FA8" strokeWidth={4} fill="none" />
              <circle cx={x2} cy={y + 60} r={8} fill="#1E7FA8" />
              <circle cx={x1 + ((t * 260 + i * 90) % (x2 - x1))} cy={y + (((t * 260 + i * 90) % (x2 - x1)) > 260 ? 60 : 0)} r={6} fill={TEAL} style={{ filter: `drop-shadow(0 0 8px ${TEAL})` }} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
const Storm: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const flashes = [at + 0.3, at + 1.9, at + 3.1];
  const fl = flashes.reduce((a, f) => Math.max(a, t > f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #120A14 0%, #2A0F18 50%, #4A1418 100%)" }}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: -200 + i * 220 + Math.sin(t * 0.4 + i) * 60, top: 150 + (i % 3) * 140, width: 520, height: 260, borderRadius: "50%", background: "#2B1A26", filter: "blur(30px)", opacity: 0.9 }} />
      ))}
      {Array.from({ length: 70 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: (rnd(i) * 1300 + t * 300) % 1300 - 100, top: (rnd(i + 3) * 2000 + t * 1700) % 2000 - 80, width: 3, height: 70, background: "rgba(200,210,255,0.25)", transform: "rotate(14deg)" }} />
      ))}
      {fl > 0 ? <AbsoluteFill style={{ background: `rgba(230,220,255,${fl * 0.45})` }} /> : null}
    </AbsoluteFill>
  );
};

// ---------- protagonista: cartucho con cara (diseño propio) ----------
export const Carti: React.FC<{ s?: number; mood?: "happy" | "sad" | "wow" | "angry"; walk?: number; arms?: number; label?: string; tint?: string }> = ({
  s = 1,
  mood = "happy",
  walk = 0,
  arms = 0,
  label,
  tint = "#E5333B",
}) => {
  const { t } = useT();
  const blink = blinkAt(t, 7);
  const lg = Math.sin(walk * 12) * 22;
  const armA = arms ? -60 + Math.sin(t * 10) * 12 : 20 + Math.sin(t * 3) * 6;
  const mouth =
    mood === "happy" ? "M78 118 Q100 140 122 118 Z" : mood === "wow" ? "M90 116 Q100 104 110 116 Q110 138 100 138 Q90 138 90 116 Z" : mood === "sad" ? "M80 132 Q100 114 120 132" : "M80 128 L120 124";
  return (
    <svg width={200 * s} height={270 * s} viewBox="0 0 200 270" style={{ overflow: "visible" }}>
      {/* piernas */}
      <g stroke={INK} strokeWidth={8} strokeLinecap="round">
        <line x1={72} y1={218} x2={72 + lg * 0.4} y2={252} />
        <line x1={128} y1={218} x2={128 - lg * 0.4} y2={252} />
      </g>
      <ellipse cx={66 + lg * 0.4} cy={256} rx={18} ry={9} fill="#FFF3D6" stroke={INK} strokeWidth={5} />
      <ellipse cx={134 - lg * 0.4} cy={256} rx={18} ry={9} fill="#FFF3D6" stroke={INK} strokeWidth={5} />
      {/* brazos */}
      <g stroke={INK} strokeWidth={8} strokeLinecap="round">
        <line x1={28} y1={130} x2={28 - 34 * Math.cos((armA * Math.PI) / 180)} y2={130 + 34 * Math.sin((armA * Math.PI) / 180)} />
        <line x1={172} y1={130} x2={172 + 34 * Math.cos((armA * Math.PI) / 180)} y2={130 + 34 * Math.sin((armA * Math.PI) / 180)} />
      </g>
      <circle cx={28 - 38 * Math.cos((armA * Math.PI) / 180)} cy={130 + 38 * Math.sin((armA * Math.PI) / 180)} r={11} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={172 + 38 * Math.cos((armA * Math.PI) / 180)} cy={130 + 38 * Math.sin((armA * Math.PI) / 180)} r={11} fill="#fff" stroke={INK} strokeWidth={5} />
      {/* cuerpo: tarjeta con esquina recortada */}
      <path d="M50 20 H170 Q180 20 180 30 V210 Q180 222 168 222 H32 Q20 222 20 210 V50 Z" fill="#2E323C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M54 30 H166 Q170 30 170 34 V60" stroke="rgba(255,255,255,0.18)" strokeWidth={5} fill="none" />
      {/* etiqueta */}
      <rect x={36} y={42} width={128} height={124} rx={10} fill="#FDF7EA" stroke={INK} strokeWidth={4} />
      <path d="M36 52 Q36 42 46 42 H154 Q164 42 164 52 V70 H36 Z" fill={tint} />
      {label ? (
        <text x={100} y={64} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={17} fill="#fff">
          {label}
        </text>
      ) : null}
      {/* cara */}
      {blink ? (
        <g stroke={INK} strokeWidth={5} strokeLinecap="round">
          <line x1={66} y1={98} x2={86} y2={98} />
          <line x1={114} y1={98} x2={134} y2={98} />
        </g>
      ) : (
        <g>
          <ellipse cx={76} cy={97} rx={12} ry={mood === "wow" ? 16 : 14} fill="#fff" stroke={INK} strokeWidth={4} />
          <ellipse cx={124} cy={97} rx={12} ry={mood === "wow" ? 16 : 14} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={78} cy={99} r={6} fill={INK} />
          <circle cx={126} cy={99} r={6} fill={INK} />
        </g>
      )}
      {mood === "angry" || mood === "sad" ? (
        <g stroke={INK} strokeWidth={5} strokeLinecap="round">
          <line x1={62} y1={mood === "angry" ? 76 : 82} x2={88} y2={mood === "angry" ? 84 : 76} />
          <line x1={138} y1={mood === "angry" ? 76 : 82} x2={112} y2={mood === "angry" ? 84 : 76} />
        </g>
      ) : null}
      <path d={mouth} fill={mood === "sad" || mood === "angry" ? "none" : "#5A1E28"} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* contactos */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={50 + i * 22} y={184} width={14} height={24} rx={3} fill="#E3B84A" stroke={INK} strokeWidth={3} />
      ))}
    </svg>
  );
};

// ---------- piezas de cuento ----------
const Polaroid: React.FC<{ src: string; w: number; h: number; rot?: number; cap?: string; fit?: "cover" | "contain"; bg?: string }> = ({ src, w, h, rot = 0, cap, fit = "contain", bg = "#fff" }) => (
  <div style={{ background: "#FFFDF6", padding: "16px 16px 0", width: w, boxShadow: "0 24px 50px rgba(0,0,0,0.55)", transform: `rotate(${rot}deg)`, border: `4px solid ${INK}` }}>
    <div style={{ width: w - 32 - 8, height: h, background: bg, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit }} />
    </div>
    <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, color: INK, textAlign: "center", height: 70, lineHeight: "66px" }}>{cap}</div>
  </div>
);
const Logo: React.FC<{ name: string; size: number; color: string }> = ({ name, size, color }) => (
  <div style={{ width: size, height: size, background: color, WebkitMaskImage: `url(${staticFile(`refs/switch/${name}.svg`)})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center" }} />
);
const Scroll: React.FC<{ w: number; h: number; open: number; children: React.ReactNode; tone?: string }> = ({ w, h, open, children, tone = PAPER }) => (
  <div style={{ position: "relative", width: w, height: 60 + (h - 60) * open }}>
    <div style={{ position: "absolute", left: 20, right: 20, top: 30, bottom: 30, background: `linear-gradient(90deg, #D9C59A, ${tone} 12%, ${tone} 88%, #D9C59A)`, border: `5px solid ${INK}`, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h - 60 }}>{children}</div>
    </div>
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: 0, right: 0, top: k ? undefined : 0, bottom: k ? 0 : undefined, height: 60, borderRadius: 30, background: "linear-gradient(180deg, #F7EBCF, #CDB27A)", border: `5px solid ${INK}` }} />
    ))}
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; rot?: number; size?: number }> = ({ at, text, color = RED, rot = -12, size = 64 }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.in(Easing.quad));
  return (
    <div style={{ transform: `rotate(${rot}deg) scale(${2.4 - 1.4 * p})`, opacity: clamp01(p * 1.5), border: `8px solid ${color}`, borderRadius: 14, padding: "6px 22px", color, fontFamily: MONT, fontWeight: 900, fontSize: size, letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.08)", mixBlendMode: "multiply" }}>
      {text}
    </div>
  );
};
const SparkBurst: React.FC<{ at: number; x: number; y: number; n?: number; color?: string; d?: number }> = ({ at, x, y, n = 14, color = GOLD, d = 220 }) => {
  const { t } = useT();
  const k = (t - at) / 0.55;
  if (k < 0 || k > 1) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(i + at) * 0.5;
        const r = Easing.out(Easing.cubic)(k) * d * (0.6 + rnd(i * 3) * 0.6);
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r - 5, top: y + Math.sin(a) * r - 5, width: 10, height: 10 + 18 * (1 - k), borderRadius: 5, background: color, boxShadow: `0 0 14px ${color}`, transform: `rotate(${(a * 180) / Math.PI + 90}deg)`, opacity: 1 - k }} />;
      })}
    </>
  );
};
const Label: React.FC<{ at: number; text: string; sub?: string; x: number; y: number; arrow?: "down" | "left" | "right"; size?: number; color?: string }> = ({ at, text, sub, x, y, arrow = "down", size = 92, color = "#fff" }) => {
  const sp = useSp();
  const p = sp(at, 220, 12);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${p}) rotate(-6deg)`, transformOrigin: "50% 100%", textAlign: "center" }}>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: size, color, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke", textShadow: `6px 6px 0 ${INK}`, lineHeight: 1 }}>{text}</div>
      {sub ? <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: size * 0.48, color, textShadow: `3px 3px 0 ${INK}` }}>{sub}</div> : null}
      {arrow === "down" ? (
        <svg width={120} height={110} style={{ display: "block", margin: "0 auto" }}>
          <path d="M60 6 Q78 50 58 96" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M40 78 L58 100 L76 76" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
};
// tarjeta de capítulo: grande en el centro y luego se queda pequeña arriba
const Chapter: React.FC<{ at: number; until: number; n: string; title: string }> = ({ at, until, n, title }) => {
  const { t } = useT();
  if (t < at || t > until + 0.2) return null;
  const big = 1 - ease(t, at + 0.75, 0.4, Easing.inOut(Easing.cubic));
  const pin = ease(t, at, 0.25);
  const out = ease(t, until - 0.05, 0.2);
  const dim = big * pin;
  return (
    <>
      {dim > 0.01 ? <AbsoluteFill style={{ background: `rgba(8,4,10,${dim * 0.72})` }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(250, 760, big), textAlign: "center", opacity: pin * (1 - out), transform: `scale(${lerp(0.5, 1, big)})`, transformOrigin: "50% 0%" }}>
        <div style={{ width: 70, height: 70, margin: "0 auto 10px", transform: `rotate(45deg) scale(${pin})`, border: `5px solid ${GOLD}`, display: big > 0.3 ? "block" : "none" }} />
        <div style={{ fontFamily: SERIF, fontSize: 44, letterSpacing: 10, color: GOLD, textShadow: "0 4px 0 rgba(0,0,0,0.6)" }}>CAPÍTULO {n}</div>
        <div style={{ fontFamily: SERIF, fontSize: 110, color: "#FFF4DD", textShadow: "0 6px 0 rgba(0,0,0,0.6), 0 0 40px rgba(255,180,80,0.35)", lineHeight: 1.05 }}>{title}</div>
      </div>
    </>
  );
};

// ---------- PLANOS ----------
const P_IPHONE = "refs/switch/iphone15pro.png";
const P_SWITCH = "refs/switch/switch_docked_t.png";

// 1) gancho: el cartucho sale de la Switch y salta a un iPhone
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const jump = ease(t, T.escapar - 0.1, T.iphone0 - T.escapar + 0.15, Easing.inOut(Easing.quad));
  const cx = lerp(250, 720, jump);
  const cy = lerp(1050, 760, jump) - Math.sin(jump * Math.PI) * 330;
  const land = sp(T.iphone0 + 0.05, 260, 11);
  const crack = ease(t, 0.15, 0.5);
  return (
    <>
      <NightSky />
      <AbsoluteFill style={{ transform: cam(t, [[0, 0, 0, 1.18, -1.5], [1.6, -40, 20, 1.08, 0], [T.iphone0, -160, 40, 1.12, 1], [S.emu, -200, 20, 1.2, 1.5]]) }}>
        {/* Switch real (la jaula) */}
        <div style={{ position: "absolute", left: -30, top: 1000, width: 640, transform: `rotate(-6deg)` }}>
          <Img src={staticFile(P_SWITCH)} style={{ width: 640, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.6))" }} />
          {/* barrotes rotos */}
          <svg width={640} height={300} style={{ position: "absolute", left: 0, top: 30 }}>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={200 + i * 40} y1={50} x2={200 + i * 40 + (i === 1 || i === 2 ? (i === 1 ? -50 : 50) * crack : 0)} y2={200 - (i === 1 || i === 2 ? 60 * crack : 0)} stroke="#9AA3B2" strokeWidth={10} strokeLinecap="round" />
            ))}
          </svg>
        </div>
        {/* iPhone real que espera */}
        <div style={{ position: "absolute", left: 640, top: 380, width: 340, transform: `rotate(${8 - land * 2}deg) scale(${1 + land * 0.04})` }}>
          <div style={{ position: "absolute", left: -120, top: -120, width: 580, height: 900, borderRadius: "50%", background: `radial-gradient(circle, rgba(20,211,214,${0.25 + land * 0.35}), transparent 65%)` }} />
          <Img src={staticFile(P_IPHONE)} style={{ width: 340, position: "relative" }} />
          <div style={{ position: "absolute", left: 22, top: 22, width: 296, height: 650, borderRadius: 40, background: `linear-gradient(160deg, #3B2D7A, #14D3D6)`, opacity: land * 0.9 }} />
        </div>
        <SparkBurst at={T.iphone0 + 0.05} x={810} y={700} n={20} color="#BFFFFD" d={300} />
        {/* el cartucho */}
        <div style={{ position: "absolute", left: cx - 100 * (1 - land * 0.25), top: cy - 135, transform: `rotate(${(jump < 1 ? jump * 360 : 0)}deg) scale(${1 - land * 0.28})` }}>
          <Carti s={1} mood={jump > 0 && jump < 1 ? "wow" : "happy"} arms={jump > 0 && jump < 1 ? 1 : 0} />
        </div>
        <Label at={0.35} text="TÚ" sub="(sí, tú)" x={130} y={690} />
      </AbsoluteFill>
      <Embers n={16} seed={2} />
    </>
  );
};

// 2) "no es un emulador": un iPhone disfrazado de consola → sello
const Emu: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(S.emu + 0.05, 160, 13);
  const q = ease(t, T.ahora, 0.4);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #F6E9CC 0%, #E2C99A 60%, #B8935E 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 40, background: `repeating-linear-gradient(90deg, ${RED} 0 40px, #F6E9CC 40px 60px)` }} />
      <AbsoluteFill style={{ transform: cam(t, [[S.emu, 0, 0, 1.05, 2], [T.emu0, 0, -20, 1.12, -1], [S.jaula, 0, -60, 1.0, 0]]) }}>
        <div style={{ position: "absolute", left: 540 - 260, top: 420, width: 520, transform: `translateY(${(1 - p) * 300}px) rotate(${Math.sin(t * 3) * 3}deg)` }}>
          <div style={{ fontFamily: SERIF, fontSize: 70, textAlign: "center", color: INK }}>EMULADOR</div>
          {/* "disfraz": un móvil con careta de mando */}
          <div style={{ position: "relative", width: 520, height: 520 }}>
            <Img src={staticFile(P_IPHONE)} style={{ position: "absolute", left: 160, top: 20, width: 200 }} />
            <div style={{ position: "absolute", left: 60, top: 150, width: 400, height: 170, borderRadius: 60, background: "linear-gradient(90deg, #19A9E0 0 22%, #2B2F38 22% 78%, #F2484E 78%)", border: `6px solid ${INK}`, boxShadow: "0 20px 30px rgba(0,0,0,0.4)" }}>
              <div style={{ position: "absolute", left: 120, top: 30, width: 160, height: 100, borderRadius: 10, background: "#10141C" }} />
              <div style={{ position: "absolute", left: 140, top: 50, fontFamily: HAND, fontSize: 52, color: "#fff" }}>finge…</div>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 300, top: 640 }}>
          <Stamp at={T.emu0 + 0.05} text="NO" size={150} rot={-14} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", opacity: q, transform: `scale(${0.6 + 0.4 * q})` }}>
          <span style={{ fontFamily: SERIF, fontSize: 230, color: INK, display: "inline-block", transform: `rotate(${Math.sin(t * 5) * 8}deg)` }}>?</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// 3) Capítulo I, la jaula: atrapado a 30 FPS
const Gauge: React.FC<{ v: number; size?: number; label?: string }> = ({ v, size = 360, label = "FPS" }) => {
  const ang = -120 + (clamp01(v / 60) * 240);
  return (
    <div style={{ position: "relative", width: size, height: size * 0.75 }}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", top: 0 }}>
        <circle cx={100} cy={100} r={88} fill="#20141A" stroke={INK} strokeWidth={8} />
        <path d="M 30 145 A 80 80 0 1 1 170 145" fill="none" stroke="#3A2B30" strokeWidth={16} />
        <path d="M 30 145 A 80 80 0 0 1 100 22" fill="none" stroke="#F2B33D" strokeWidth={16} />
        <path d="M 100 22 A 80 80 0 0 1 170 145" fill="none" stroke="#3DDC84" strokeWidth={16} />
        <g transform={`rotate(${ang} 100 100)`}>
          <line x1={100} y1={100} x2={100} y2={30} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        </g>
        <circle cx={100} cy={100} r={12} fill="#fff" stroke={INK} strokeWidth={4} />
        <text x={100} y={150} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={34} fill="#fff">{Math.round(v)}</text>
        <text x={100} y={176} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={16} fill="#B9A9AE">{label}</text>
      </svg>
    </div>
  );
};
const Jaula: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const bars = sp(T.consola - 0.1, 200, 12);
  const g = ease(t, T.f30 - 0.2, 0.5);
  const tryUp = t > T.ni ? Math.max(0, Math.sin(clamp01((t - T.ni) / 0.6) * Math.PI)) * 9 : 0;
  const v = 30 * g + tryUp + (t > T.f30 ? Math.sin(t * 30) * 0.4 : 0);
  return (
    <>
      <Dungeon />
      <AbsoluteFill style={{ transform: cam(t, [[S.jaula, 0, 60, 0.95, 0], [T.f30, 0, 0, 1.05, -1], [S.lista, 20, -40, 1.18, 1]]) }}>
        {/* consola real como jaula */}
        <div style={{ position: "absolute", left: 90, top: 470, width: 900 }}>
          <Img src={staticFile(P_SWITCH)} style={{ width: 900, filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.7)) brightness(0.9)" }} />
        </div>
        <div style={{ position: "absolute", left: 360, top: 560 }}>
          <Carti s={1.25} mood={t > T.ni ? "angry" : "sad"} />
        </div>
        <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 440 }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={300 + i * 70} y={60 - (1 - bars) * 500} width={22} height={420} rx={11} fill="#8C95A6" stroke={INK} strokeWidth={5} />
          ))}
          <rect x={280} y={50 - (1 - bars) * 500} width={500} height={26} rx={10} fill="#6E7788" stroke={INK} strokeWidth={5} />
        </svg>
        {/* candado */}
        <div style={{ position: "absolute", left: 500, top: 900 + (1 - bars) * 400, opacity: bars, transform: `rotate(${t > T.ni ? Math.sin((t - T.ni) * 40) * 6 * Math.max(0, 1 - (t - T.ni)) : 0}deg)` }}>
          <svg width={90} height={110}>
            <path d="M22 50 V32 Q45 2 68 32 V50" stroke={INK} strokeWidth={12} fill="none" />
            <path d="M22 50 V32 Q45 2 68 32 V50" stroke="#C9CED8" strokeWidth={6} fill="none" />
            <rect x={8} y={48} width={74} height={56} rx={10} fill={GOLD} stroke={INK} strokeWidth={6} />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 360, top: 1080, opacity: g, transform: `scale(${0.7 + 0.3 * g})` }}>
          <Gauge v={v} size={360} />
        </div>
      </AbsoluteFill>
    </>
  );
};

// 4) lista de deseos (se tacha al final) y "guárdate eso" → corcho
const WISH = [
  { at: () => T.salir, text: "Salir de la Switch", icon: "nintendoswitch", color: "#E60012" },
  { at: () => T.llegar, text: "Llegar a Apple", icon: "apple", color: "#1A1A1A" },
  { at: () => T.correr, text: "Correr más rápido", icon: "bolt", color: "#F2A01D" },
];
const Bolt: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M13 2 L4 14 H11 L10 22 L20 9 H13 Z" fill="#F2A01D" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
const WishList: React.FC<{ burnAt?: number[] }> = ({ burnAt }) => {
  const { t } = useT();
  const sp = useSp();
  return (
    <div style={{ width: 760, height: 900, background: `linear-gradient(180deg, #EFE0BC, #E3CF9F)`, border: `6px solid ${INK}`, borderRadius: "18px 18px 40px 40px", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", position: "relative", padding: "50px 56px", boxSizing: "border-box" }}>
      <div style={{ fontFamily: SERIF, fontSize: 34, color: "#7A5A3A", textAlign: "center", letterSpacing: 3 }}>DE: TI, EL CARTUCHO</div>
      <div style={{ fontFamily: SERIF, fontSize: 84, color: INK, textAlign: "center", lineHeight: 1, marginBottom: 40 }}>LISTA DE DESEOS</div>
      {WISH.map((w, i) => {
        const p = sp(w.at() - 0.05, 220, 13);
        const b = burnAt ? ease(t, burnAt[i], 0.45, Easing.inOut(Easing.quad)) : 0;
        const show = burnAt ? 1 : p;
        return (
          <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 26, height: 170, opacity: show, transform: `translateX(${(1 - show) * -120}px)` }}>
            <div style={{ width: 110, height: 110, borderRadius: 55, background: "#FFF8E6", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {w.icon === "bolt" ? <Bolt size={70} /> : <Logo name={w.icon} size={64} color={w.color} />}
            </div>
            <div style={{ fontFamily: SERIF, fontSize: 58, color: INK, lineHeight: 1 }}>{w.text}</div>
            {b > 0 ? (
              <>
                <div style={{ position: "absolute", left: 120, top: 78, height: 16, width: 520 * b, borderRadius: 8, background: "linear-gradient(90deg, #7A1A0E, #F2541B 70%, #FFE27A)", boxShadow: "0 0 18px #FF7A1A" }} />
                {b < 1 ? <div style={{ position: "absolute", left: 120 + 520 * b - 20, top: 66, width: 40, height: 40, borderRadius: 20, background: "radial-gradient(circle, #FFF6C8, #FFB02E 50%, transparent 70%)" }} /> : null}
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
const Lista: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const inP = sp(S.lista, 150, 14);
  const pin = ease(t, T.guardate, 0.55, Easing.inOut(Easing.cubic));
  return (
    <>
      <Dungeon />
      {/* corcho que aparece al guardar */}
      <AbsoluteFill style={{ opacity: pin }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #B98552 0%, #8A5A33 70%, #5B3A20 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: SERIF, fontSize: 70, color: "#FFF1D6", textShadow: `4px 4px 0 ${INK}` }}>COSAS QUE RECORDAR</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: cam(t, [[S.lista, 0, 0, 1.0, 0], [T.correr, 0, -30, 1.06, -1], [T.imposible, 0, -10, 1.1, 1], [T.guardate, 0, 0, 1.0, 0]]) }}>
        <div style={{ position: "absolute", left: 160, top: 370, transform: `translateY(${(1 - inP) * 1400}px) rotate(${lerp(-2, 6, pin)}deg) scale(${lerp(1, 0.62, pin)})`, transformOrigin: "50% 30%" }}>
          <WishList />
          <div style={{ position: "absolute", left: 160, top: 560 }}>
            <Stamp at={T.imposible + 0.05} text="IMPOSIBLE" size={88} rot={-16} />
          </div>
          {pin > 0.6 ? <div style={{ position: "absolute", left: 360, top: -20, width: 46, height: 46, borderRadius: 23, background: RED, border: `5px solid ${INK}`, transform: `scale(${ease(t, T.guardate + 0.45, 0.15)})` }} /> : null}
        </div>
      </AbsoluteFill>
    </>
  );
};

// 5) Capítulo II, la huida: aparece NXNative en GitHub
const Huida: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(T.nx - 0.05, 180, 12);
  const stars = Math.round(13508 * ease(t, T.nx + 0.2, 2.2, Easing.out(Easing.cubic)));
  return (
    <>
      <Rays c1="#FFE08A" c2="#E4572E" at={S.huida} />
      <AbsoluteFill style={{ transform: cam(t, [[S.huida, 0, 0, 1.2, -2], [T.nx, 0, 0, 1.0, 0], [S.juegos, 0, -30, 1.08, 1.5]]) }}>
        <div style={{ position: "absolute", left: 70, top: 470, width: 940, transformOrigin: "50% 50%", transform: `scale(${card}) rotate(${(1 - card) * -10}deg)`, background: "#0D1117", border: `6px solid ${INK}`, borderRadius: 30, boxShadow: "0 50px 100px rgba(60,10,0,0.6), 0 0 80px rgba(255,220,120,0.5)", padding: 46, boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ transform: `scale(${sp(T.github - 0.05, 260, 10)})` }}>
              <Logo name="github" size={110} color="#fff" />
            </div>
            <div style={{ fontFamily: SANS, fontSize: 44, color: "#9DA7B3" }}>
              seedds / <span style={{ color: "#58A6FF", fontWeight: 800, fontSize: 70 }}>nxnative</span>
            </div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 36, color: "#C9D1D9", marginTop: 26, lineHeight: 1.35 }}>Switch games running natively on iPhone, iPad and Mac</div>
          <div style={{ display: "flex", gap: 20, marginTop: 34, alignItems: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#E3B341" }}>★ {stars.toLocaleString("es-ES")}</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#3FB950", border: "3px solid #3FB950", borderRadius: 30, padding: "4px 18px", opacity: ease(t, T.codigo0, 0.2) }}>Open source</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 150, top: 1010 }}>
          <Stamp at={T.gratis} text="GRATIS" color="#1E9E4A" size={96} rot={8} />
        </div>
        <div style={{ position: "absolute", left: 770, top: 1150, transform: `scale(${sp(T.nx + 0.3, 200, 12)})` }}>
          <Carti s={1.05} mood="wow" arms={1} />
        </div>
        <SparkBurst at={T.nx} x={540} y={700} n={26} color="#FFF4C2" d={520} />
      </AbsoluteFill>
    </>
  );
};

// 6) más de 60 juegos: pared de cartuchos
const Juegos: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const n = Math.round(60 * ease(t, S.juegos + 0.1, 1.1, Easing.out(Easing.quad)));
  const tints = ["#E5333B", "#2F7BFF", "#3DDC84", "#F2B33D", "#8B7CFF", "#14D3D6", "#FF7AB6"];
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #3B1F6E 0%, #1C0F38 60%, #0C0618 100%)" }} />
      <AbsoluteFill style={{ transform: cam(t, [[S.juegos, 0, 140, 1.0, 0], [T.mario, 0, 0, 1.05, -1.5], [S.como, 0, -80, 1.12, 1]]) }}>
        <div style={{ position: "absolute", left: 30, top: 300, width: 1020, display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", filter: "blur(1.5px)", opacity: 0.85 }}>
          {Array.from({ length: 36 }).map((_, i) => {
            const p = sp(S.juegos + i * 0.025, 240, 12);
            return (
              <div key={i} style={{ transform: `scale(${p}) rotate(${(rnd(i) - 0.5) * 16}deg)` }}>
                <Carti s={0.62} tint={tints[i % tints.length]} mood={i % 5 === 0 ? "wow" : "happy"} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center" }}>
          <div style={{ display: "inline-block", fontFamily: MONT, fontWeight: 900, fontSize: 300, color: "#FFF1C2", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: `14px 14px 0 ${INK}, 0 0 80px rgba(255,200,90,0.6)`, transform: `rotate(-5deg) scale(${sp(S.juegos + 0.05, 200, 10)})` }}>+{n}</div>
          <div style={{ fontFamily: SERIF, fontSize: 80, color: "#fff", textShadow: `5px 5px 0 ${INK}`, marginTop: -20 }}>juegos</div>
        </div>
        {[
          { at: T.mario, txt: "Mario Odyssey", x: 90, r: -8, c: "#E5333B" },
          { at: T.metroid, txt: "Metroid Dread", x: 520, r: 7, c: "#F2731D" },
        ].map((g) => (
          <div key={g.txt} style={{ position: "absolute", left: g.x, top: 1110, transform: `scale(${sp(g.at - 0.05, 240, 11)}) rotate(${g.r}deg)` }}>
            <div style={{ background: "#FFFDF6", border: `5px solid ${INK}`, borderRadius: 16, padding: "14px 24px", fontFamily: MONT, fontWeight: 900, fontSize: 50, color: INK, boxShadow: `8px 8px 0 ${g.c}` }}>{g.txt}</div>
          </div>
        ))}
      </AbsoluteFill>
    </>
  );
};

// 7) ¿cómo entra sin emulador? el cartucho frente a un iPhone gigante con cerradura
const Como: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ph = sp(S.como + 0.05, 140, 14);
  const qs = [T.pero + 0.2, T.entra + 0.2, T.emu1];
  return (
    <>
      <NightSky warm={false} />
      <AbsoluteFill style={{ transform: cam(t, [[S.como, 80, 0, 1.15, 3], [T.entra, 0, 0, 1.02, 0], [S.trato, -40, -40, 1.1, -2]]) }}>
        <div style={{ position: "absolute", left: 420, top: 300, width: 560, transform: `translateY(${(1 - ph) * 900}px) rotate(-4deg)` }}>
          <div style={{ position: "absolute", left: -160, top: -100, width: 880, height: 1300, borderRadius: "50%", background: "radial-gradient(circle, rgba(120,200,255,0.3), transparent 62%)" }} />
          <Img src={staticFile(P_IPHONE)} style={{ width: 560, position: "relative", filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.7))" }} />
          <div style={{ position: "absolute", left: 36, top: 36, width: 488, height: 1075, borderRadius: 64, background: "linear-gradient(170deg, #1B2B57, #0A1430)" }}>
            {/* cerradura */}
            <svg width={200} height={260} style={{ position: "absolute", left: 144, top: 380 }}>
              <circle cx={100} cy={80} r={60} fill="#0B0F1C" stroke={GOLD} strokeWidth={10} />
              <path d="M70 110 L60 220 H140 L130 110 Z" fill="#0B0F1C" stroke={GOLD} strokeWidth={10} strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <div style={{ position: "absolute", left: 60 + Math.sin(t * 9) * (t > T.entra ? 10 : 0), top: 1010 }}>
          <Carti s={1.3} mood="sad" walk={t} />
        </div>
        {qs.map((q, i) => (
          <div key={i} style={{ position: "absolute", left: 80 + i * 130, top: 760 - i * 70, fontFamily: SERIF, fontSize: 130 + i * 20, color: "#FFE9A8", textShadow: `5px 5px 0 ${INK}`, transform: `scale(${sp(q, 260, 10)}) rotate(${(i - 1) * 14}deg)` }}>?</div>
        ))}
      </AbsoluteFill>
    </>
  );
};

// 8) Capítulo III, el trato: pergamino en llamas
const Write: React.FC<{ at: number; text: string; size?: number; color?: string; cps?: number }> = ({ at, text, size = 60, color = INK, cps = 26 }) => {
  const { t } = useT();
  const n = Math.max(0, Math.floor((t - at) * cps));
  return <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap" }}>{text.slice(0, n)}</span>;
};
const Trato: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const open = ease(t, S.trato + 0.1, 0.6, Easing.out(Easing.cubic));
  return (
    <>
      <Fire />
      <AbsoluteFill style={{ transform: cam(t, [[S.trato, 0, 120, 1.15, -2], [T.pones, 0, 60, 1.1, 0], [T.necesitas, 0, -120, 1.05, 1], [S.secreto, 0, -160, 1.0, 0]]) }}>
        <div style={{ position: "absolute", left: 90, top: 330 }}>
          <Scroll w={900} h={1250} open={open}>
            <div style={{ padding: "50px 70px" }}>
              <div style={{ fontFamily: SERIF, fontSize: 104, color: RED, textAlign: "center", borderBottom: `4px solid ${RED}`, paddingBottom: 10 }}>EL TRATO</div>
              <div style={{ marginTop: 40, display: "flex", gap: 20, alignItems: "baseline" }}>
                <span style={{ fontFamily: SERIF, fontSize: 52, color: RED }}>TÚ PONES:</span>
                <Write at={T.pones - 0.25} text="tus juegos" size={72} />
              </div>
              <div style={{ marginLeft: 60, marginTop: 4 }}>
                <Write at={T.propia - 0.35} text="(de tu propia Switch)" size={54} color="#5A3A20" />
              </div>
              <div style={{ marginTop: 40, display: "flex", gap: 20, alignItems: "baseline" }}>
                <span style={{ fontFamily: SERIF, fontSize: 52, color: RED, opacity: ease(t, T.necesitas - 0.1, 0.2) }}>NECESITAS:</span>
              </div>
              <div style={{ position: "relative", height: 470 }}>
                <div style={{ position: "absolute", left: 20, top: 20, transform: `scale(${sp(T.n15 - 0.15, 220, 12)})` }}>
                  <Polaroid src={P_IPHONE} w={300} h={330} rot={-6} cap="iPhone 15 Pro" bg="#EEF2F7" />
                </div>
                <div style={{ position: "absolute", left: 390, top: 40, transform: `scale(${sp(T.ipad - 0.1, 220, 12)}) rotate(7deg)` }}>
                  <div style={{ background: "#FFFDF6", padding: "16px 16px 0", width: 330, boxShadow: "0 24px 50px rgba(0,0,0,0.55)", border: `4px solid ${INK}` }}>
                    <div style={{ height: 330, background: "#EEF2F7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {/* iPad dibujado con chip M1 */}
                      <div style={{ width: 250, height: 300, borderRadius: 24, background: "#2A2E36", border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: 130, height: 130, borderRadius: 18, background: "linear-gradient(145deg, #3A3F48, #15181D)", border: `4px solid #8A93A3`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${sp(T.m1 - 0.05, 260, 10)})` }}>
                          <Logo name="apple" size={44} color="#fff" />
                          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, color: "#fff" }}>M1</div>
                        </div>
                      </div>
                    </div>
                    <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, color: INK, textAlign: "center", height: 70, lineHeight: "66px" }}>iPad con M1</div>
                  </div>
                </div>
              </div>
            </div>
          </Scroll>
        </div>
        {/* foto real: ranura del cartucho, de tu Switch */}
        <div style={{ position: "absolute", left: 690, top: 250, transform: `scale(${sp(T.propia - 0.2, 220, 12)})` }}>
          <Polaroid src="refs/switch/cartucho_t.png" w={300} h={200} rot={9} cap="tu cartucho" bg="#F4F4F4" />
        </div>
      </AbsoluteFill>
    </>
  );
};

// 9) Capítulo IV, el secreto: los dos chips hablan ARM
const Bubble: React.FC<{ at: number; x: number; y: number; flip?: boolean }> = ({ at, x, y, flip }) => {
  const sp = useSp();
  const p = sp(at, 260, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${p})`, transformOrigin: flip ? "100% 100%" : "0% 100%" }}>
      <div style={{ background: "#fff", border: `6px solid ${INK}`, borderRadius: 40, padding: "18px 34px", display: "flex", alignItems: "center", gap: 14 }}>
        <Logo name="arm" size={170} color="#0091BD" />
      </div>
      <svg width={80} height={60} style={{ position: "absolute", left: flip ? undefined : 40, right: flip ? 40 : undefined, top: "100%", marginTop: -6 }}>
        <path d={flip ? "M70 0 L40 50 L20 0" : "M10 0 L40 50 L60 0"} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
const AppleChip: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, position: "relative" }}>
    {Array.from({ length: 8 }).map((_, i) => (
      <React.Fragment key={i}>
        <div style={{ position: "absolute", left: size * 0.12 + i * size * 0.1, top: -size * 0.08, width: size * 0.05, height: size * 1.16, background: "#C9A23A", border: `3px solid ${INK}` }} />
        <div style={{ position: "absolute", top: size * 0.12 + i * size * 0.1, left: -size * 0.08, height: size * 0.05, width: size * 1.16, background: "#C9A23A", border: `3px solid ${INK}` }} />
      </React.Fragment>
    ))}
    <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.1, background: "linear-gradient(145deg, #4A505B, #16191F)", border: `6px solid ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px rgba(20,211,214,0.35)` }}>
      <Logo name="apple" size={size * 0.34} color="#fff" />
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: size * 0.2, color: "#fff" }}>M1</div>
    </div>
  </div>
);
const Secreto: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const eq = sp(T.arm + 0.25, 220, 10);
  return (
    <>
      <Circuit />
      <AbsoluteFill style={{ transform: cam(t, [[S.secreto, 260, 0, 1.25, -2], [T.hablan, -200, 0, 1.2, 2], [T.idioma, 0, 0, 0.95, 0], [S.directo, 0, -20, 1.0, 0]]) }}>
        <div style={{ position: "absolute", left: 30, top: 820, transform: `scale(${sp(S.secreto, 180, 13)}) rotate(-4deg)` }}>
          <Polaroid src="refs/switch/switch_inside.png" w={470} h={300} cap="dentro de la Switch" fit="cover" />
        </div>
        <div style={{ position: "absolute", left: 640, top: 860, transform: `scale(${sp(T.chip1 > 0 ? T.hablan - 0.4 : 0, 180, 13)})` }}>
          <AppleChip size={330} />
        </div>
        <Bubble at={T.arm - 0.05} x={60} y={420} />
        <Bubble at={T.arm + 0.1} x={600} y={460} flip />
        <div style={{ position: "absolute", left: 470, top: 960, fontFamily: MONT, fontWeight: 900, fontSize: 170, color: TEAL, textShadow: `6px 6px 0 ${INK}, 0 0 40px ${TEAL}`, transform: `scale(${eq})` }}>=</div>
        <SparkBurst at={T.arm + 0.25} x={540} y={1060} color={TEAL} n={18} d={300} />
      </AbsoluteFill>
    </>
  );
};

// 10) el código va directo al chip; solo los gráficos pasan por la cabina "Metal"
const Directo: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const run = ease(t, T.codigo1 - 0.2, 1.4, Easing.inOut(Easing.quad));
  const gfx = t > T.traducen - 0.1;
  return (
    <>
      <Circuit />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,30,60,0) 50%, rgba(5,15,30,0.6))" }} />
      <AbsoluteFill style={{ transform: cam(t, [[S.directo, 0, 0, 1.1, 0], [T.chip1, -60, 0, 1.05, -1], [T.traducen, 0, -40, 0.98, 1], [S.result, 0, -60, 1.04, 0]]) }}>
        {/* autopista */}
        <div style={{ position: "absolute", left: -100, top: 760, width: 1300, height: 120, background: "#1A2533", borderTop: `6px solid ${INK}`, borderBottom: `6px solid ${INK}` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 12, backgroundImage: "repeating-linear-gradient(90deg, #F2B33D 0 60px, transparent 60px 110px)", backgroundPosition: `${-t * 600}px 0` }} />
        </div>
        <div style={{ position: "absolute", left: 760, top: 610 }}>
          <AppleChip size={280} />
        </div>
        <div style={{ position: "absolute", left: lerp(-40, 560, run), top: 560 - Math.abs(Math.sin(run * 14)) * 20, transform: `rotate(${run < 1 ? 8 : 0}deg)`, opacity: 1 - ease(t, T.codigo1 + 1.25, 0.2) }}>
          <Carti s={0.95} mood="happy" walk={t * 1.6} label="CÓDIGO" />
        </div>
        <SparkBurst at={T.codigo1 + 1.25} x={900} y={750} color={TEAL} n={16} />
        {/* cabina de traducción de gráficos */}
        <div style={{ position: "absolute", left: 300, top: 1000, opacity: ease(t, T.traducen - 0.15, 0.25), transform: `translateY(${(1 - ease(t, T.traducen - 0.15, 0.35)) * 200}px)` }}>
          <div style={{ width: 480, height: 300, background: "linear-gradient(180deg, #F3E6C8, #D8C092)", border: `6px solid ${INK}`, borderRadius: "30px 30px 10px 10px", position: "relative", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: -84, textAlign: "center" }}>
              <span style={{ background: RED, color: "#fff", fontFamily: SERIF, fontSize: 50, padding: "6px 26px", border: `5px solid ${INK}`, borderRadius: 12 }}>GRÁFICOS</span>
            </div>
            <div style={{ position: "absolute", left: 60, top: 70, width: 360, height: 160, borderRadius: 16, background: "#121722", display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
              <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 46, color: "#76B900" }}>NVN</span>
              <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 50, color: GOLD }}>→</span>
              <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 52, background: "linear-gradient(135deg, #8E8E93, #FFFFFF 40%, #5AC8FA)", WebkitBackgroundClip: "text", color: "transparent", transform: `scale(${sp(T.metal - 0.05, 260, 10)})` }}>Metal</span>
            </div>
          </div>
          {/* formas que entran y salen */}
          {gfx
            ? Array.from({ length: 6 }).map((_, i) => {
                const k = ((t - T.traducen) * 0.9 + i / 6) % 1;
                const x = -260 + k * 1000;
                const inBooth = x > 0 && x < 480;
                const shapes = ["polygon(50% 0, 100% 100%, 0 100%)", "circle(50%)", "inset(0 round 10px)"];
                return <div key={i} style={{ position: "absolute", left: x, top: 110, width: 70, height: 70, clipPath: shapes[i % 3], background: x < 240 ? ["#E5333B", "#2F7BFF", "#3DDC84"][i % 3] : "linear-gradient(135deg, #DDE3EA, #5AC8FA)", opacity: inBooth ? 0 : 1 }} />;
              })
            : null}
          <div style={{ position: "absolute", left: 200, top: 330, display: "flex", alignItems: "center", gap: 10, transform: `scale(${sp(T.motor - 0.05, 240, 11)})`, background: "#fff", border: `5px solid ${INK}`, borderRadius: 40, padding: "8px 22px" }}>
            <Logo name="apple" size={46} color="#111" />
            <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: 50, color: INK, whiteSpace: "nowrap" }}>motor de Apple</span>
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

// 11) resultado: la lista vuelve del corcho y se tacha con fuego; 30 → 60
const Result: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const g = ease(t, T.b30, T.b60 - T.b30 + 0.6, Easing.inOut(Easing.cubic));
  const burns = [T.resultado + 0.15, T.resultado + 0.8, T.b60 - 0.05];
  return (
    <>
      <Dungeon />
      <AbsoluteFill style={{ transform: cam(t, [[S.result, 0, 40, 0.92, -2], [T.b30, 0, -10, 1.0, 0], [S.precio, 0, -30, 1.06, 1]]) }}>
        <div style={{ position: "absolute", left: 160, top: 300, transform: `rotate(-2deg) scale(${0.62 + 0.38 * sp(S.result, 150, 14)})`, transformOrigin: "50% 30%" }}>
          <WishList burnAt={burns} />
          {burns.map((b, i) => (
            <SparkBurst key={i} at={b + 0.4} x={680} y={300 + i * 170} n={12} color="#FFB02E" d={160} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 360, top: 1160, transform: `scale(${sp(T.b30 - 0.2, 200, 12)})` }}>
          <Gauge v={30 + 30 * g + (g >= 1 ? Math.sin(t * 25) * 0.6 : 0)} size={360} />
        </div>
        <SparkBurst at={T.b60 + 0.3} x={540} y={1280} color="#3DDC84" n={20} d={300} />
      </AbsoluteFill>
    </>
  );
};

// 12) epílogo, el precio: tormenta, Nintendo y Yuzu; reloj de arena
const Precio: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sand = ease(t, T.cuanto, 2.4, Easing.linear);
  return (
    <>
      <Storm at={S.precio} />
      <AbsoluteFill style={{ transform: cam(t, [[S.precio, 0, -60, 1.2, 0], [T.millones, 0, 0, 1.05, -1.5], [T.cuanto, 0, 40, 1.0, 1], [S.outro, 0, 60, 1.08, 0]]) }}>
        <div style={{ position: "absolute", left: 540 - 380, top: 300, opacity: 0.9 * ease(t, S.precio, 0.5), filter: "drop-shadow(0 0 40px rgba(230,0,18,0.7))", transform: `scale(${1 + Math.sin(t * 2) * 0.02})` }}>
          <Logo name="nintendo" size={760} color="#E60012" />
        </div>
        <div style={{ position: "absolute", left: 120, top: 760, transform: `scale(${sp(T.nin2 + 0.2, 200, 13)}) rotate(-5deg)` }}>
          <Scroll w={500} h={500} open={ease(t, T.nin2 + 0.3, 0.4)}>
            <div style={{ padding: "40px 30px", textAlign: "center" }}>
              <div style={{ fontFamily: SERIF, fontSize: 80, color: INK }}>YUZU</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 52, color: "#5A3A20" }}>emulador · 2024</div>
              <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 84, color: RED, marginTop: 10 }}>2,4 M$</div>
            </div>
          </Scroll>
          <div style={{ position: "absolute", left: 90, top: 230 }}>
            <Stamp at={T.yuzu - 0.1} text="PAGADO" size={70} rot={-18} />
          </div>
        </div>
        {/* reloj de arena con el cartucho nervioso */}
        <div style={{ position: "absolute", left: 660, top: 820, opacity: ease(t, T.cuanto - 0.15, 0.25), transform: `rotate(${Math.sin(t * 2) * 4}deg)` }}>
          <svg width={260} height={380} viewBox="0 0 260 380">
            <rect x={20} y={10} width={220} height={26} rx={8} fill="#8A5A33" stroke={INK} strokeWidth={6} />
            <rect x={20} y={344} width={220} height={26} rx={8} fill="#8A5A33" stroke={INK} strokeWidth={6} />
            <path d="M50 36 Q50 150 130 190 Q210 150 210 36 Z" fill="rgba(200,230,255,0.25)" stroke={INK} strokeWidth={6} />
            <path d="M50 344 Q50 230 130 190 Q210 230 210 344 Z" fill="rgba(200,230,255,0.25)" stroke={INK} strokeWidth={6} />
            <path d={`M${70 + sand * 50} ${60 + sand * 110} Q130 ${150 + sand * 20} ${190 - sand * 50} ${60 + sand * 110} L130 186 Z`} fill={GOLD} opacity={1 - sand * 0.9} />
            <path d={`M60 340 Q130 ${340 - 110 * sand} 200 340 Z`} fill={GOLD} />
            <line x1={130} y1={186} x2={130} y2={340} stroke={GOLD} strokeWidth={4} opacity={sand < 1 ? 1 : 0} />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 640, top: 1180, transform: `scale(${sp(T.cuanto, 220, 12)})` }}>
          <Carti s={0.9} mood="wow" />
        </div>
      </AbsoluteFill>
    </>
  );
};

const Outro: React.FC = () => {
  return (
    <>
      <NightSky />
      <Embers n={20} seed={13} />
      <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.82) translateX(110px)", transformOrigin: "50% 25%" }}>
        <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={420} />
      </Abs>
    </>
  );
};

// ---------- mascota a un lado (con capa), cambia de lado en cada capítulo ----------
type G = keyof typeof GEST;
const SIDES: { at: number; side: "L" | "R" }[] = [
  { at: T.ahora - 0.1, side: "R" },
  { at: S.jaula, side: "R" },
  { at: S.huida, side: "L" },
  { at: S.trato, side: "R" },
  { at: S.secreto, side: "L" },
  { at: S.result, side: "R" },
  { at: S.precio, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: T.ahora, g: "explain" },
  { at: T.ni, g: "shrug" },
  { at: T.lista, g: "point" },
  { at: T.imposible, g: "shrug" },
  { at: T.hasta, g: "cheer" },
  { at: T.n60, g: "point" },
  { at: T.pero, g: "explain" },
  { at: T.trato, g: "point" },
  { at: T.truco, g: "explain" },
  { at: T.arm, g: "cheer" },
  { at: T.traducen, g: "explain" },
  { at: T.b60, g: "cheer" },
  { at: T.eso, g: "shrug" },
  { at: T.cuanto, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.44;
  const W = Math.ceil(1100 * s);
  const H = Math.ceil(1250 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + 0.1, 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const keep = next && next.side === cur.side;
  const vis = keep ? pin : pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 120 : 120;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.hasta, T.arm, T.b60];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    if (vis <= 0.001) return;
    mascot(c, { x: W / 2, y: H - 70 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], viento: 0.9, ...GEST[gestAt(t)](t) });
  });
  if (t > S.outro + 0.3) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos: 1–3 palabras en caja de pergamino, palabra clave en rojo ----------
const KEY = new Set(["switch", "iphone", "emulador", "30", "60", "imposible", "nxnative", "gratis", "github", "trato", "tu", "15", "m1", "arm", "chip", "metal", "yuzu", "millones", "dura", "deseos", "juegos", "consola"].map(norm));
const Captions: React.FC = () => {
  const { t } = useT();
  const words = timing.words;
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.,;:?!…]$/.test(w.w) || cur.length >= 3 || (words[i + 1] && words[i + 1].start - w.end > 0.25);
    if (end) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && (k === chunks.length - 1 || t < chunks[k + 1][0].start - 0.05));
  if (i < 0 || t > T.sigueme - 0.2) return null;
  const c = chunks[i];
  const pop = 0.8 + 0.2 * ease(t, c[0].start - 0.08, 0.14);
  return (
    <Abs style={{ top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop}) rotate(-1.5deg)` }}>
      <div style={{ display: "flex", gap: 12, background: PAPER, border: `5px solid ${INK}`, borderRadius: 14, boxShadow: `6px 6px 0 ${INK}`, padding: "4px 22px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SERIF, fontSize: 64, color: !said ? "rgba(26,20,32,0.35)" : key ? RED : INK, whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

export const SwitchReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const hits = [T.iphone0, T.emu0, T.ni, T.imposible, T.nx, T.arm, T.b60, T.yuzu];
  const shakeAt = hits.find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 18 : 0;
  const flash = [...CUTS, T.nx].reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.05) / 0.12), 0);
  return (
    <AbsoluteFill style={{ background: "#1B1240", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: sh ? `translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : undefined }}>
        <Shot from={S.hook} to={S.emu} enter="fade"><Hook /></Shot>
        <Shot from={S.emu} to={S.jaula} enter="whip"><Emu /></Shot>
        <Shot from={S.jaula} to={S.lista} enter="drop"><Jaula /></Shot>
        <Shot from={S.lista} to={S.huida} enter="whip" dir={-1}><Lista /></Shot>
        <Shot from={S.huida} to={S.juegos} enter="crash"><Huida /></Shot>
        <Shot from={S.juegos} to={S.como} enter="whip"><Juegos /></Shot>
        <Shot from={S.como} to={S.trato} enter="zoom"><Como /></Shot>
        <Shot from={S.trato} to={S.secreto} enter="page"><Trato /></Shot>
        <Shot from={S.secreto} to={S.directo} enter="iris"><Secreto /></Shot>
        <Shot from={S.directo} to={S.result} enter="whip"><Directo /></Shot>
        <Shot from={S.result} to={S.precio} enter="page" dir={-1}><Result /></Shot>
        <Shot from={S.precio} to={S.outro} enter="drop"><Precio /></Shot>
        <Shot from={S.outro} to={DURATION} enter="iris"><Outro /></Shot>
        <Chapter at={S.jaula} until={S.lista} n="I" title="La jaula" />
        <Chapter at={S.huida} until={S.juegos} n="II" title="La huida" />
        <Chapter at={S.trato} until={S.secreto} n="III" title="El trato" />
        <Chapter at={S.secreto} until={S.result} n="IV" title="El secreto" />
        <Chapter at={S.precio} until={S.outro} n="V" title="El precio" />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <Grainy />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(10,4,12,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,240,220,${flash * 0.18})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/switch.wav")} />}
    </AbsoluteFill>
  );
};
