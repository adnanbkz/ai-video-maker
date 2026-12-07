// Vídeo: "Unas tortugas de México acaban de atacar a Elon Musk" (2026-11-20). ~47 s, voz Marcos The Agent.
// Hook trampa: parece un ataque a Musk; en realidad muerden restos de su cohete (Starship, vuelo 15) en Playa Bagdad.
// Fuentes: La Silla Rota 17/19/20-11-2026, Excélsior 20-11 (foto de la pieza mordida, Conibio Global), Infobae 19-11
// (fotos de fragmentos, propulsor), Tribuna (propulsor en el mar). Satélite: Esri World Imagery.
// Mundo visual: "costa del Golfo": arena, mar, atardecer; noticiero de última hora en el gancho; mapas de satélite,
// fotos reales que entran y salen cada 2–3 s, contador de fragmentos, post de SpaceX, báscula, señal de NO TOCAR, encuesta.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../tortugas.timing.json";
import envJson from "../tortugas.env.json";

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
const img = (f: string) => staticFile(`tortugas/${f}`);

const INK = "#0A1418";
const RED = "#FF3B4E";
const SEA = "#2EC4E6";
const SAND = "#F2C66D";
const SUN = "#FF8A3D";
const TEAL = "#14D3D6";

export const T = {
  tortugas0: A("tortugas", 0),
  atacar: A("atacar"),
  musk: A("musk"),
  bueno: A("bueno"),
  cohete0: A("cohete", 0),
  playa0: A("playa", 0),
  bagdad: A("bagdad"),
  tamaulipas: A("tamaulipas"),
  trozo0: A("trozo", 0),
  etiqueta: A("etiqueta"),
  spacex0: A("spacex", 0),
  mordiscos: A("mordiscos"),
  tortuga: A("tortuga"),
  pero0: A("pero", 0),
  solo: A("solo"),
  martes: A("martes"),
  n1500: A("1500|mil"),
  fragmentos: A("fragmentos"),
  spacex1: A("spacex", 1),
  mentira: A("mentira"),
  como: A("como"),
  texas: A("texas"),
  mexico1: A("mexico", 1),
  n13: A("13|trece"),
  vuelo: A("vuelo"),
  starship: A("starship"),
  propulsor: A("propulsor"),
  mar0: A("mar", 0),
  kilometros: A("kilometros"),
  frontera: A("frontera"),
  cuatro: A("cuatro"),
  restos: A("restos"),
  spacex2: A("spacex", 2),
  pocos1: A("pocos", 1),
  toxicos: A("toxicos"),
  pero1: A("pero", 1),
  profepa: A("profepa"),
  n6: A("6|seis"),
  kilos: A("kilos"),
  quiere: A("quiere"),
  responsable: A("responsable"),
  pide: A("pide"),
  tocar: A("tocar"),
  quien: A("quien"),
  tortugas1: A("tortugas", 1),
  elon1: A("elon", 1),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
// cortes de bloque
const CUTS = [T.bueno - 0.1, T.martes - 0.15, T.como - 0.25, T.spacex2 - 0.15, END - 0.05];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#7a1424", b: "#3d0a14", c: "#140308", glow: "rgba(255,59,78,0.30)", warm: "rgba(255,190,90,0.16)" }, // noticiero
  { a: "#0e5a66", b: "#08343d", c: "#031418", glow: "rgba(46,196,230,0.28)", warm: "rgba(242,198,109,0.20)" }, // arena-mar
  { a: "#103a78", b: "#0a2048", c: "#030a1a", glow: "rgba(46,196,230,0.30)", warm: "rgba(255,59,78,0.12)" }, // mar profundo
  { a: "#8a3a1e", b: "#46193a", c: "#160817", glow: "rgba(255,138,61,0.32)", warm: "rgba(181,123,255,0.18)" }, // atardecer
  { a: "#0d5e4c", b: "#073428", c: "#02120d", glow: "rgba(20,211,214,0.28)", warm: "rgba(242,198,109,0.18)" }, // costa
];
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse at 50% 30%, ${g.a} 0%, ${g.b} 45%, ${g.c} 100%)` }}>
      <div style={{ position: "absolute", left: -200 + Math.sin(t * 0.5 + i) * 200, top: 150 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: Math.cos(t * 0.3) * 140, top: 1050, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${g.warm} 0%, transparent 62%)` }} />
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const { t, frame } = useT();
  const BC = CUTS.slice(0, 4);
  const bi = BC.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, BC[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#041014" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {/* olas desenfocadas abajo */}
      {Array.from({ length: 4 }).map((_, i) => (
        <svg key={`w${i}`} width={1300} height={220} style={{ position: "absolute", left: -110 + Math.sin(t * 0.6 + i) * 60, top: 1500 + i * 90, filter: `blur(${4 + i * 3}px)`, opacity: 0.18 - i * 0.03 }}>
          <path d={`M0 110 ${Array.from({ length: 14 }).map((__, k) => `Q ${k * 100 + 50} ${110 + (k % 2 ? 40 : -40) * Math.sin(t * 1.2 + i)} ${k * 100 + 100} 110`).join(" ")} V220 H0Z`} fill={i % 2 ? SEA : "#ffffff"} />
        </svg>
      ))}
      {/* burbujas / granos de arena que suben */}
      {Array.from({ length: 22 }).map((_, i) => {
        const x = rnd(i) * 1080;
        const sp = 30 + rnd(i + 3) * 70;
        const y = 2000 - ((t * sp + rnd(i + 9) * 2200) % 2300);
        const s = 8 + rnd(i + 5) * 26;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin(t + i) * 20, top: y, width: s, height: s, borderRadius: "50%", border: `3px solid rgba(255,255,255,${0.12 + rnd(i) * 0.12})`, filter: `blur(${(i % 4) * 1.5}px)` }} />;
      })}
      {/* tarjetas desenfocadas */}
      {Array.from({ length: 6 }).map((_, i) => {
        const w = 160 + rnd(i + 50) * 160;
        const y = ((rnd(i + 40) * 2100 - t * 18 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        return <div key={`p${i}`} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 80, top: y, width: w, height: w * 0.62, borderRadius: 14, background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02))", border: "4px solid rgba(255,255,255,0.08)", filter: `blur(${9 + (i % 4) * 3}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 8}deg)` }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- glitch / scratch en los cortes ----------
const GLITCH = [CUTS[0], CUTS[1], CUTS[2], CUTS[3], T.mentira, T.quien - 0.15];
const glitchAmt = (t: number) => GLITCH.reduce((a, c) => (t > c - 0.04 && t < c + 0.24 ? Math.max(a, 1 - (t - c + 0.04) / 0.28) : a), 0);
const GlitchBars: React.FC = () => {
  const { t, frame } = useT();
  const g = glitchAmt(t);
  if (g <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const r = rnd(i * 13 + frame);
        const y = rnd(i * 7 + frame * 3) * 1920;
        const h = 8 + r * 60;
        return <div key={i} style={{ position: "absolute", left: (rnd(i + frame) - 0.5) * 120 * g, top: y, width: 1080, height: h, background: i % 2 ? `rgba(46,196,230,${0.3 * g})` : `rgba(255,59,78,${0.26 * g})`, mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" | "down" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t >= until) return null;
  const p = sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
  const tr =
    from === "up" ? `translateY(${(1 - p) * 160}px)` : from === "down" ? `translateY(${(1 - p) * -160}px)` : from === "left" ? `translateX(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)` : from === "right" ? `translateX(${(1 - p) * 260}px) rotate(${(1 - p) * 6}deg)` : `scale(${0.6 + 0.4 * p})`;
  return <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>{children}</Abs>;
};
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; icon?: React.ReactNode }> = ({ title, w, h, children, accent = SEA, dark, bodyBg, icon }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: dark ? "#0c1519" : "#fff", boxShadow: `0 30px 80px rgba(0,0,0,0.55)`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 62, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: dark ? "#142026" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      {icon}
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 27, color: dark ? "#eafaff" : INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginLeft: 4 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.93)", ...style }}>
      {text}
    </div>
  );
};
const Photo: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; dark?: number; style?: React.CSSProperties; pos?: string }> = ({ src, w, h, from, dur, z0 = 1.05, z1 = 1.18, ox = "50% 50%", dark = 0, style, pos = "50% 50%" }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0, ...style }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(2,10,14,${dark})` }} /> : null}
    </div>
  );
};
const Chip: React.FC<{ at: number; text: string; bg?: string; fg?: string; size?: number; style?: React.CSSProperties }> = ({ at, text, bg = "#fff", fg = INK, size = 40, style }) => {
  const { t } = useT();
  if (t < at - 0.02) return null;
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2.2)));
  return (
    <div style={{ position: "absolute", transform: `scale(${p})`, fontFamily: SANS, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: "8px 22px", borderRadius: 16, boxShadow: "0 12px 28px rgba(0,0,0,0.4)", whiteSpace: "nowrap", ...style }}>
      {text}
    </div>
  );
};
const SpaceXLogo: React.FC<{ w: number; c?: string }> = ({ w, c = "#fff" }) => (
  <div style={{ width: w, height: w * 0.2, backgroundColor: c, WebkitMaskImage: `url(${img("spacex_word.png")})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center" }} />
);
const Check: React.FC<{ s: number; bg?: string }> = ({ s, bg = "#1f9d55" }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.25, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={s * 0.7} height={s * 0.7} viewBox="0 0 20 20"><path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const Pin: React.FC<{ s: number; c: string }> = ({ s, c }) => (
  <svg width={s} height={s * 1.3} viewBox="0 0 24 31"><path d="M12 30 C12 30 2 18 2 11 a10 10 0 0 1 20 0 C22 18 12 30 12 30Z" fill={c} stroke="#fff" strokeWidth="2" /><circle cx="12" cy="11" r="4" fill="#fff" /></svg>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.quien - 0.15, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.bueno, g: "shrug" },
  { at: T.playa0, g: "explain" },
  { at: T.spacex0, g: "point" },
  { at: T.mordiscos, g: "cheer" },
  { at: T.pero0, g: "explain" },
  { at: T.martes, g: "point" },
  { at: T.spacex1, g: "shrug" },
  { at: T.como, g: "explain" },
  { at: T.starship, g: "point" },
  { at: T.cuatro, g: "explain" },
  { at: T.spacex2, g: "shrug" },
  { at: T.pero1, g: "point" },
  { at: T.pide, g: "explain" },
  { at: T.quien, g: "cheer" },
  { at: T.comentarios, g: "point" },
  { at: END, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 105 : 105;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.bueno, T.mordiscos, T.fragmentos, T.mentira, T.quien];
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
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,8,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- tarjeta grande (todas las escenas tras el gancho) ----------
const BW = 730;
const BH = 820;
const BIH = BH - 62;
const Big: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right" | "down"; icon?: React.ReactNode }> = ({ from, to, title, children, accent, dark, bodyBg, enter, icon }) => {
  const { t } = useT();
  return (
    <Pop at={from} until={to} x={sideAt(t) === "R" ? 60 : 290} y={290} from={enter}>
      <Card title={title} w={BW} h={BH} accent={accent} dark={dark} bodyBg={bodyBg} icon={icon}>
        {children}
      </Card>
    </Pop>
  );
};

// ===================== ESCENAS =====================

// 1. Gancho: noticiero de última hora "Tortugas atacan a Elon Musk" → giro "a su cohete"
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const end = T.playa0 - 0.15;
  if (t >= end) return null;
  const out = ease(t, end - 0.18, 0.18, Easing.in(Easing.cubic));
  const twist = t >= T.bueno - 0.05;
  const rocketP = sp(T.cohete0 - 0.15, 200, 16);
  const vsP = ease(t, 0.25, 0.3, Easing.out(Easing.back(2)));
  const bar = sp(0, 200, 18);
  const g = glitchAmt(t);
  return (
    <Abs style={{ left: 60, top: 300, width: 960, opacity: 1 - out, transform: `scale(${1 - out * 0.3}) translateX(${g * 16}px)`, transformOrigin: "50% 40%" }}>
      <div style={{ width: 960, height: 780, borderRadius: 28, overflow: "hidden", position: "relative", background: "#111", boxShadow: "0 30px 90px rgba(0,0,0,0.6)" }}>
        {/* tortuga | Elon */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 480, height: 600, overflow: "hidden" }}>
          <Photo src="tortuga2.jpg" w={480} h={600} from={0} dur={4} z0={1.25} z1={1.45} ox="62% 55%" pos="70% 50%" />
        </div>
        <div style={{ position: "absolute", left: 480, top: 0, width: 480, height: 600, overflow: "hidden" }}>
          <Photo src="elon.jpg" w={480} h={600} from={0} dur={4} z0={1.05} z1={1.2} ox="50% 30%" pos="50% 20%" />
          {/* giro: el cohete sube y tapa a Elon */}
          <div style={{ position: "absolute", left: 0, top: (1 - rocketP) * 620, width: 480, height: 600, overflow: "hidden" }}>
            <Photo src="starship_ignition.jpg" w={480} h={600} from={T.cohete0} dur={1.5} z0={1.15} z1={1.3} pos="50% 50%" />
          </div>
        </div>
        <div style={{ position: "absolute", left: 478, top: 0, width: 4, height: 600, background: "#fff" }} />
        <div style={{ position: "absolute", left: 480 - 70, top: 230, width: 140, height: 140, borderRadius: 70, background: RED, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${vsP}) rotate(${(1 - vsP) * -40}deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>VS</div>
        {/* rótulo de noticiero */}
        <div style={{ position: "absolute", left: 0, top: 600, width: 960, height: 180, background: "#fff", transform: `translateX(${(1 - bar) * -960}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, height: 64, padding: "0 26px", background: RED, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", letterSpacing: 1 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: "#fff", opacity: Math.floor(t * 3) % 2 ? 1 : 0.3 }} />
            ÚLTIMA HORA
          </div>
          <div style={{ position: "absolute", left: 28, top: 80, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, whiteSpace: "nowrap", display: "flex", gap: 16 }}>
            <span>Tortugas atacan a</span>
            <span style={{ position: "relative", color: twist ? "#9aa3a8" : INK }}>
              Elon Musk
              {twist ? <span style={{ position: "absolute", left: -6, top: "52%", height: 8, background: RED, width: `${ease(t, T.bueno - 0.05, 0.25) * 105}%`, borderRadius: 4 }} /> : null}
            </span>
          </div>
        </div>
      </div>
      {t >= T.cohete0 - 0.1 ? <Stamp at={T.cohete0 - 0.1} text="SU COHETE" size={66} rot={-8} style={{ left: 560, top: 470 }} /> : null}
    </Abs>
  );
};

// mapa de satélite z11 (Boca Chica / Playa Bagdad): 1280x1280; Starbase (585,705), Playa Bagdad (597,773)
const MAP = { w: 1280, sb: [585, 705], pb: [597, 773] };
const SatMap: React.FC<{ cx: number; cy: number; z: number; w: number; h: number; children?: (tf: (p: number[]) => [number, number]) => React.ReactNode }> = ({ cx, cy, z, w, h, children }) => {
  const tf = (p: number[]): [number, number] => [w / 2 + (p[0] - cx) * z, h / 2 + (p[1] - cy) * z];
  const [x0, y0] = tf([0, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0b1d2a" }}>
      <Img src={img("sat_z11.jpg")} style={{ position: "absolute", left: x0, top: y0, width: MAP.w * z, height: MAP.w * z }} />
      {children ? children(tf) : null}
    </div>
  );
};

// 2. Mapa Playa Bagdad
const MapBagdadScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.playa0 - 0.15;
  const z = 0.9 + 1.7 * ease(t, from, 2.4, Easing.inOut(Easing.cubic));
  const pinP = sp(T.bagdad - 0.1, 220, 12);
  return (
    <Big from={from} to={T.trozo0 - 0.15} title="Playa Bagdad · Matamoros" accent={SAND} enter="up" icon={<Pin s={26} c={RED} />}>
      <SatMap cx={MAP.pb[0] + 40} cy={MAP.pb[1]} z={z} w={BW} h={BIH}>
        {(tf) => {
          const [x, y] = tf(MAP.pb);
          return (
            <>
              <div style={{ position: "absolute", left: x - 30, top: y - 78, transform: `scale(${pinP})`, transformOrigin: "50% 100%" }}>
                <Pin s={60} c={RED} />
              </div>
              {t >= T.bagdad ? <Chip at={T.bagdad} text="Playa Bagdad" style={{ left: x + 40, top: y - 70 }} /> : null}
              {t >= T.tamaulipas ? <Chip at={T.tamaulipas} text="Tamaulipas, México" bg={INK} fg="#fff" size={34} style={{ left: 40, top: BIH - 110 }} /> : null}
            </>
          );
        }}
      </SatMap>
    </Big>
  );
};

// 3. La pieza con la etiqueta de SpaceX
const PiezaScene: React.FC = () => {
  const { t } = useT();
  const from = T.trozo0 - 0.15;
  const tagP = ease(t, T.etiqueta - 0.1, 0.4);
  return (
    <Big from={from} to={T.mordiscos - 0.15} title="Conibio Global · hallazgo" accent={SAND} enter="right">
      <Photo src="mordida2.jpg" w={BW} h={BIH} from={from} dur={3.5} z0={1.0} z1={1.12} ox="60% 40%" />
      {/* marco sobre la etiqueta */}
      <div style={{ position: "absolute", left: 470, top: 40, width: 200, height: 640, border: `8px solid ${TEAL}`, borderRadius: 18, opacity: tagP, transform: `scale(${1.2 - 0.2 * tagP})`, boxShadow: "0 0 30px rgba(20,211,214,0.6)" }} />
      {t >= T.spacex0 - 0.1 ? (
        <div style={{ position: "absolute", left: 40, top: BIH - 150, padding: "22px 30px", background: "rgba(0,0,0,0.85)", borderRadius: 20, transform: `scale(${ease(t, T.spacex0 - 0.1, 0.25, Easing.out(Easing.back(2)))})`, transformOrigin: "0 50%" }}>
          <SpaceXLogo w={340} />
        </div>
      ) : null}
    </Big>
  );
};

// 4. Mordiscos: zoom a los agujeros
const BITES = [
  [300, 150, 120],
  [455, 315, 110],
  [175, 420, 120],
];
const MordiscosScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.mordiscos - 0.15;
  return (
    <Big from={from} to={T.pero0 - 0.15} title="marcas de mordida" accent={RED} enter="zoom">
      <Photo src="mordida.jpg" w={BW} h={BIH} from={from} dur={1.6} z0={1.0} z1={1.12} ox="45% 40%" />
      {BITES.map(([x, y, r], i) => {
        const p = ease(t, T.mordiscos + i * 0.18, 0.3, Easing.out(Easing.back(2)));
        return <div key={i} style={{ position: "absolute", left: x - r / 2, top: y - r / 2, width: r, height: r, borderRadius: "50%", border: `7px solid ${RED}`, transform: `scale(${p})`, opacity: clamp01(p), boxShadow: "0 0 20px rgba(255,59,78,0.6)" }} />;
      })}
      {t >= T.tortuga - 0.1 ? (
        <div style={{ position: "absolute", right: 30, bottom: 30, width: 280, height: 210, borderRadius: 20, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 14px 34px rgba(0,0,0,0.5)", transform: `scale(${sp(T.tortuga - 0.1, 220, 13)})`, transformOrigin: "100% 100%" }}>
          <Photo src="tortuga1.jpg" w={268} h={198} from={T.tortuga} dur={1.5} z0={1.1} z1={1.25} />
        </div>
      ) : null}
    </Big>
  );
};

// 5. "Pero ese trozo no estaba solo": se multiplican las piezas
const SoloScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.pero0 - 0.15;
  const tiles = [
    ["mordida.jpg", 60, 60, -6],
    ["etiqueta.jpg", 380, 90, 5],
    ["fragmentos.jpg", 40, 330, 4],
    ["etiqueta.jpg", 360, 360, -4],
    ["fragmentos.jpg", 200, 520, -2],
  ] as const;
  return (
    <Big from={from} to={T.martes - 0.15} title="Playa Bagdad · más hallazgos" accent={SAND} bodyBg="#e9dcc0" enter="left">
      {tiles.map(([src, x, y, r], i) => {
        const at = i < 2 ? from + i * 0.25 : T.solo - 0.35 + i * 0.12;
        if (t < at - 0.02) return null;
        const p = sp(at, 230, 14);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 310, height: 220, borderRadius: 14, overflow: "hidden", border: "8px solid #fff", boxShadow: "0 16px 30px rgba(0,0,0,0.35)", transform: `rotate(${r}deg) scale(${p})` }}>
            <Photo src={src} w={294} h={204} from={at} dur={2} z0={1.1} z1={1.2} pos={i === 2 ? "20% 50%" : i === 4 ? "80% 50%" : "50% 50%"} />
          </div>
        );
      })}
    </Big>
  );
};

// 6. Contador de fragmentos
const ContadorScene: React.FC = () => {
  const { t } = useT();
  const from = T.martes - 0.15;
  const c = Math.round(1500 * ease(t, T.n1500 - 0.3, 0.9, Easing.out(Easing.cubic)));
  return (
    <Big from={from} to={T.spacex1 - 0.15} title="Playa Bagdad · martes 17 nov" accent={SEA} dark enter="up">
      <Photo src="fragmentos.jpg" w={BW} h={BIH} from={from} dur={4} z0={1.05} z1={1.2} dark={0.25} pos="25% 50%" />
      <Chip at={T.martes} text="MARTES 17 NOV" bg={INK} fg="#fff" size={34} style={{ left: 30, top: 30 }} />
      {t >= T.n1500 - 0.3 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: "#fff", WebkitTextStroke: "6px #041014", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.5)", lineHeight: 1 }}>+{c >= 1000 ? `${Math.floor(c / 1000)}.${String(c % 1000).padStart(3, "0")}` : c}</div>
          {t >= T.fragmentos - 0.05 ? <Chip at={T.fragmentos - 0.05} text="fragmentos" bg={SAND} size={46} style={{ position: "relative", display: "inline-block", marginTop: 10 }} /> : null}
        </div>
      ) : null}
    </Big>
  );
};

// 7. SpaceX dice que todo es mentira
const SpacexPostScene: React.FC = () => {
  const { t } = useT();
  const from = T.spacex1 - 0.15;
  return (
    <Big from={from} to={T.como - 0.25} title="SpaceX · comunicado" accent="#fff" dark bodyBg="#000" enter="right">
      <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "#000", border: "3px solid #333", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <SpaceXLogo w={78} />
        </div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff" }}>SpaceX</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "#71767b" }}>19 nov 2026</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 190, fontFamily: SANS, fontWeight: 600, fontSize: 42, lineHeight: 1.3, color: "#e7e9ea" }}>
        Las publicaciones sobre restos en México son <span style={{ color: "#fff", fontWeight: 900 }}>“fabricaciones completas o intencionalmente engañosas”</span>.
      </div>
      
      {t >= T.mentira - 0.1 ? <Stamp at={T.mentira - 0.1} text="«ES FALSO»" size={74} rot={-9} style={{ left: 150, top: 610 }} /> : null}
    </Big>
  );
};

// 8. ¿Cómo llega de Texas a México? mapa con la frontera
const River: React.FC<{ tf: (p: number[]) => [number, number]; p: number }> = ({ tf, p }) => {
  // Río Bravo aproximado en el mosaico z11 (de oeste a su desembocadura en ~(601,770))
  const pts = [[0, 690], [150, 700], [300, 735], [420, 745], [500, 760], [560, 768], [601, 770]].map(tf);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={BW} height={BIH}>
      <path d={d} stroke={SAND} strokeWidth={8} fill="none" strokeDasharray="22 14" pathLength={1} strokeDashoffset={0} style={{ opacity: p }} />
    </svg>
  );
};
const MapFronteraScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.como - 0.25;
  const z = 0.75 + 0.35 * ease(t, from, 3, Easing.inOut(Easing.cubic));
  return (
    <Big from={from} to={T.n13 - 0.15} title="Golfo de México · frontera" accent={SUN} enter="up">
      <SatMap cx={560} cy={735} z={z} w={BW} h={BIH}>
        {(tf) => {
          const [sx, sy] = tf(MAP.sb);
          const [bx, by] = tf(MAP.pb);
          return (
            <>
              <River tf={tf} p={ease(t, from + 0.2, 0.4)} />
              {t >= T.texas - 0.1 ? <Chip at={T.texas - 0.1} text="TEXAS" bg="#1d4ed8" fg="#fff" size={44} style={{ left: 60, top: 120 }} /> : null}
              {t >= T.mexico1 - 0.1 ? <Chip at={T.mexico1 - 0.1} text="MÉXICO" bg="#15803d" fg="#fff" size={44} style={{ left: 60, top: BIH - 170 }} /> : null}
              <div style={{ position: "absolute", left: sx - 24, top: sy - 62, transform: `scale(${sp(T.texas, 220, 12)})`, transformOrigin: "50% 100%" }}><Pin s={48} c="#1d4ed8" /></div>
              <div style={{ position: "absolute", left: bx - 24, top: by - 62, transform: `scale(${sp(T.mexico1, 220, 12)})`, transformOrigin: "50% 100%" }}><Pin s={48} c={RED} /></div>
            </>
          );
        }}
      </SatMap>
    </Big>
  );
};

// 9. Vuelo 15 de Starship, 13 de noviembre
const LaunchScene: React.FC = () => {
  const { t } = useT();
  const from = T.n13 - 0.15;
  return (
    <Big from={from} to={T.propulsor - 0.15} title="Starbase, Texas · Starship" accent={SUN} dark enter="right">
      <Photo src="starship_ignition.jpg" w={BW} h={BIH} from={from} dur={3} z0={1.05} z1={1.25} ox="50% 60%" />
      <div style={{ position: "absolute", left: 30, top: 30, width: 190, borderRadius: 20, overflow: "hidden", boxShadow: "0 14px 30px rgba(0,0,0,0.5)", transform: `scale(${ease(t, T.n13 - 0.1, 0.25, Easing.out(Easing.back(2)))})`, transformOrigin: "0 0" }}>
        <div style={{ background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 34, textAlign: "center", padding: "6px 0" }}>NOV</div>
        <div style={{ background: "#fff", color: INK, fontFamily: SANS, fontWeight: 900, fontSize: 110, textAlign: "center", lineHeight: 1.1 }}>13</div>
      </div>
      {t >= T.vuelo - 0.1 ? <Chip at={T.vuelo - 0.1} text="VUELO 15" bg={SUN} fg={INK} size={52} style={{ right: 30, top: 40 }} /> : null}
    </Big>
  );
};

// 10. El propulsor acabó en el mar
const PropulsorScene: React.FC = () => {
  const { t } = useT();
  const from = T.propulsor - 0.15;
  const x = ease(t, T.mar0 - 0.3, 0.4);
  return (
    <Big from={from} to={T.kilometros - 0.3} title="Super Heavy · Golfo de México" accent={SEA} dark enter="zoom">
      <Photo src="propulsor_mar.jpg" w={BW} h={BIH} from={from} dur={2} z0={1.0} z1={1.15} pos="50% 35%" />
      <div style={{ position: "absolute", inset: 0, opacity: x }}>
        <Photo src="propulsor_hundido.jpg" w={BW} h={BIH} from={T.mar0 - 0.3} dur={2} z0={1.1} z1={1.2} pos="35% 50%" />
      </div>
      {t >= T.propulsor ? <Chip at={T.propulsor} text="propulsor" bg="#fff" size={44} style={{ left: 30, top: 30 }} /> : null}
    </Big>
  );
};

// 11. A pocos kilómetros de la frontera
const DistScene: React.FC = () => {
  const { t } = useT();
  const from = T.kilometros - 0.3;
  const z = 2.6 - 0.4 * ease(t, from, 1.6);
  const lineP = ease(t, T.kilometros, 0.6);
  return (
    <Big from={from} to={T.cuatro - 0.15} title="Starbase → Playa Bagdad" accent={SUN} enter="left">
      <SatMap cx={591} cy={740} z={z} w={BW} h={BIH}>
        {(tf) => {
          const [sx, sy] = tf([MAP.sb[0] + 8, MAP.sb[1]]);
          const [bx, by] = tf(MAP.pb);
          return (
            <>
              <River tf={tf} p={1} />
              <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={BW} height={BIH}>
                <line x1={sx} y1={sy} x2={sx + (bx - sx) * lineP} y2={sy + (by - sy) * lineP} stroke="#fff" strokeWidth={8} strokeDasharray="18 12" />
              </svg>
              <div style={{ position: "absolute", left: sx - 24, top: sy - 62 }}><Pin s={48} c="#1d4ed8" /></div>
              <div style={{ position: "absolute", left: bx - 24, top: by - 62 }}><Pin s={48} c={RED} /></div>
              <Chip at={from + 0.1} text="Starbase" bg="#1d4ed8" fg="#fff" size={34} style={{ left: sx + 40, top: sy - 80 }} />
              {t >= T.frontera - 0.1 ? <Chip at={T.frontera - 0.1} text="frontera" bg={SAND} fg={INK} size={38} style={{ left: 30, top: BIH / 2 + 30 }} /> : null}
              <Chip at={from + 0.3} text="Playa Bagdad" bg={RED} fg="#fff" size={34} style={{ left: bx + 40, top: by + 10 }} />
            </>
          );
        }}
      </SatMap>
    </Big>
  );
};

// 12. Cuatro días después: calendario 13 → 17 y el mar trae los restos
const DiasScene: React.FC = () => {
  const { t } = useT();
  const from = T.cuatro - 0.15;
  const day = 13 + Math.min(4, Math.floor(Math.max(0, t - T.cuatro) / 0.28));
  const wave = ease(t, T.restos - 0.6, 0.9, Easing.inOut(Easing.cubic));
  return (
    <Big from={from} to={T.spacex2 - 0.15} title="Playa Bagdad · 17 nov, 7:30" accent={SEA} enter="up">
      <Photo src="etiqueta.jpg" w={BW} h={BIH} from={from} dur={3} z0={1.05} z1={1.2} />
      {/* ola que barre y deja los restos */}
      <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: BIH, background: `linear-gradient(180deg, rgba(46,196,230,0.0), rgba(46,196,230,0.55))`, transform: `translateY(${(wave < 0.5 ? 1 - wave * 2 : (wave - 0.5) * 2) * BIH}px)`, opacity: wave > 0 && wave < 1 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 30, top: 30, width: 200, borderRadius: 20, overflow: "hidden", boxShadow: "0 14px 30px rgba(0,0,0,0.5)" }}>
        <div style={{ background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 34, textAlign: "center", padding: "6px 0" }}>NOV</div>
        <div style={{ background: "#fff", color: INK, fontFamily: SANS, fontWeight: 900, fontSize: 110, textAlign: "center", lineHeight: 1.1 }}>{day}</div>
      </div>
      {t >= T.cuatro + 1.2 ? <Chip at={T.cuatro + 1.2} text="+4 días" bg={SAND} size={48} style={{ left: 250, top: 70 }} /> : null}
    </Big>
  );
};

// 13. SpaceX: muy pocos y no tóxicos
const SpacexDiceScene: React.FC = () => {
  const { t } = useT();
  const from = T.spacex2 - 0.15;
  const rows = [
    ["muy pocos restos", T.pocos1 - 0.1],
    ["no son tóxicos", T.toxicos - 0.1],
  ] as const;
  return (
    <Big from={from} to={T.pero1 - 0.15} title="comunicado de SpaceX" accent="#fff" dark bodyBg="#05070a" enter="right">
      <Photo src="propulsor_hundido.jpg" w={BW} h={BIH} from={from} dur={3} z0={1.1} z1={1.2} dark={0.65} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}>
        <SpaceXLogo w={460} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 260, display: "flex", flexDirection: "column", gap: 30 }}>
        {rows.map(([l, at]) => {
          const p = ease(t, at, 0.25, Easing.out(Easing.back(2)));
          return (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 20, background: "rgba(255,255,255,0.95)", transform: `scale(${p})`, transformOrigin: "0 50%", opacity: clamp01(p * 3) }}>
              <Check s={60} />
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: INK }}>{l}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 50, bottom: 50, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#9aa3a8" }}>según SpaceX</div>
    </Big>
  );
};

// 14. Profepa: casi 6 kilos recogidos (báscula)
const KilosScene: React.FC = () => {
  const { t } = useT();
  const from = T.pero1 - 0.15;
  const kg = 5.9 * ease(t, T.n6 - 0.4, 1.0, Easing.out(Easing.cubic));
  const needle = -70 + 140 * (kg / 8);
  return (
    <Big from={from} to={T.quiere - 0.15} title="Profepa · residuos recogidos" accent="#9b2242" bodyBg="#f4efe6" enter="up">
      <div style={{ position: "absolute", left: 40, right: 40, top: 30, height: 300, borderRadius: 20, overflow: "hidden", boxShadow: "0 12px 26px rgba(0,0,0,0.25)" }}>
        <Photo src="fragmentos.jpg" w={650} h={300} from={from} dur={3} z0={1.05} z1={1.15} pos="15% 50%" />
      </div>
      {/* báscula */}
      <svg width={BW} height={420} style={{ position: "absolute", left: 0, top: 350 }}>
        <rect x={115} y={40} width={500} height={330} rx={40} fill="#2b2f36" />
        <rect x={150} y={70} width={430} height={200} rx={24} fill="#eef6f2" />
        <path d="M200 240 A165 165 0 0 1 530 240" stroke="#c9d3cf" strokeWidth={14} fill="none" />
        <line x1={365} y1={240} x2={365 + 150 * Math.sin((needle * Math.PI) / 180)} y2={240 - 150 * Math.cos((needle * Math.PI) / 180)} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        <circle cx={365} cy={240} r={14} fill={INK} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 92, color: "#fff", lineHeight: 1 }}>
        {kg.toFixed(1).replace(".", ",")} kg
      </div>
      {t >= T.profepa - 0.1 ? <Chip at={T.profepa - 0.1} text="PROFEPA" bg="#9b2242" fg="#fff" size={40} style={{ right: 60, top: 50 }} /> : null}
    </Big>
  );
};

// 15. Que SpaceX se haga responsable
const ResponsableScene: React.FC = () => {
  const { t } = useT();
  const from = T.quiere - 0.15;
  const arrow = ease(t, T.quiere + 0.3, 0.5);
  return (
    <Big from={from} to={T.pide - 0.15} title="Profepa → SpaceX" accent="#9b2242" bodyBg="#f7f5f0" enter="zoom">
      <div style={{ position: "absolute", left: 50, top: 60, width: 260, height: 330, borderRadius: 18, background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.2)", border: "3px solid #e3ddd2", padding: 24, boxSizing: "border-box" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#9b2242" }}>PROFEPA</div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ height: 14, borderRadius: 7, background: "#ddd6ca", marginTop: 20, width: `${90 - (i % 3) * 18}%` }} />
        ))}
      </div>
      <svg width={BW} height={BIH} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M330 225 L${330 + 120 * arrow} 225`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        {arrow > 0.95 ? <path d="M450 205 L475 225 L450 245" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <div style={{ position: "absolute", left: 490, top: 140, width: 200, height: 170, borderRadius: 24, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(0,0,0,0.3)" }}>
        <SpaceXLogo w={170} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 450, height: 230, borderRadius: 20, overflow: "hidden" }}>
        <Photo src="mordida.jpg" w={630} h={230} from={from} dur={3} z0={1.0} z1={1.1} dark={0.15} />
      </div>
      {t >= T.responsable - 0.1 ? <Stamp at={T.responsable - 0.1} text="RESPONSABLE" size={70} rot={-7} style={{ left: 90, top: 520 }} /> : null}
    </Big>
  );
};

// 16. No tocar nada
const NoTocarScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.pide - 0.15;
  const s = sp(T.tocar - 0.2, 220, 11);
  return (
    <Big from={from} to={T.quien - 0.15} title="aviso a la población" accent="#facc15" dark enter="up">
      <Photo src="fragmentos.jpg" w={BW} h={BIH} from={from} dur={2} z0={1.1} z1={1.25} dark={0.35} pos="75% 50%" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${s})` }}>
        <svg width={360} height={320} viewBox="0 0 120 106">
          <path d="M60 4 L116 102 H4Z" fill="#facc15" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {/* mano */}
          <path d="M48 84 V56 a4 4 0 0 1 8 0 V50 a4 4 0 0 1 8 0 V53 a4 4 0 0 1 8 0 V62 a4 4 0 0 1 7 0 V80 Q79 92 66 92 H58 Q50 92 48 84Z" fill={INK} />
          <line x1={32} y1={96} x2={88} y2={40} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <div style={{ marginTop: 20, fontFamily: SANS, fontWeight: 900, fontSize: 90, color: "#facc15", WebkitTextStroke: "5px #041014", paintOrder: "stroke fill" }}>NO TOCAR</div>
      </div>
    </Big>
  );
};

// 17. Encuesta: ¿tortugas o Elon?
const PollScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.quien - 0.15;
  const opts = [
    ["TORTUGAS", "tortuga2.jpg", T.tortugas1, "#16a34a", "70% 50%"],
    ["ELON", "elon.jpg", T.elon1, "#2563eb", "50% 20%"],
  ] as const;
  return (
    <Big from={from} to={END - 0.05} title="encuesta · ¿quién tiene razón?" accent={TEAL} bodyBg="#f4f7f8" enter="zoom">
      <div style={{ position: "absolute", left: 30, right: 30, top: 30, display: "flex", gap: 24 }}>
        {opts.map(([l, src, at, c, pos]) => {
          const p = sp(at - 0.1, 220, 13);
          return (
            <div key={l} style={{ flex: 1, height: 520, borderRadius: 24, overflow: "hidden", position: "relative", transform: `scale(${0.85 + 0.15 * p})`, opacity: 0.35 + 0.65 * clamp01(p), boxShadow: "0 14px 30px rgba(0,0,0,0.25)" }}>
              <Photo src={src} w={323} h={520} from={from} dur={4} z0={1.1} z1={1.2} pos={pos} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#fff" }}>{l}</div>
            </div>
          );
        })}
      </div>
      {t >= T.comentarios - 0.15 ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 590, height: 130, borderRadius: 26, background: "#fff", boxShadow: "0 12px 26px rgba(0,0,0,0.18)", display: "flex", alignItems: "center", gap: 22, padding: "0 30px", transform: `translateY(${(1 - sp(T.comentarios - 0.15, 220, 15)) * 120}px)` }}>
          <svg width={64} height={64} viewBox="0 0 24 24"><path d="M4 5 h16 a2 2 0 0 1 2 2 v9 a2 2 0 0 1 -2 2 H10 l-5 4 v-4 H4 a2 2 0 0 1 -2-2 V7 a2 2 0 0 1 2-2Z" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK }}>Te leo en comentarios</div>
        </div>
      ) : null}
    </Big>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["tortugas", "tortuga", "elon", "musk", "cohete", "spacex", "mordiscos", "1500", "fragmentos", "mentira", "texas", "mexico", "starship", "propulsor", "mar", "frontera", "restos", "toxicos", "profepa", "6", "kilos", "responsable", "tocar", "razon"].map(norm));
const chunks = (() => {
  const out: (typeof timing.words)[] = [];
  let cur: typeof timing.words = [];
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
const fixWord = (w: string) => {
  const n = norm(w);
  if (n === "1500") return "1.500";
  if (n === "noticiasdepuntoia") return "noticiasde.ia";
  if (n === "spacex") return "SpaceX";
  return w;
};
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  const hook = t < T.playa0 - 0.15;
  const left = hook ? 300 : sideAt(t) === "R" ? 40 : 300;
  const top = hook ? 1140 : 1170;
  return (
    <Abs style={{ top, left, width: 740, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = fixWord(w.w).replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? SAND : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #041014", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < END - 0.05) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0 }}>
      <FollowPhone tIn={END} tTap={END + 1.3} top={420} />
    </Abs>
  );
};

export const TortugasReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.bueno, T.mordiscos, T.fragmentos, T.mentira, T.responsable, T.tocar].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const g = glitchAmt(t);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#041014", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}${g ? ` skewX(${(rnd(Math.floor(t * 30)) - 0.5) * 6 * g}deg)` : ""}` }}>
        <HookScene />
        <MapBagdadScene />
        <PiezaScene />
        <MordiscosScene />
        <SoloScene />
        <ContadorScene />
        <SpacexPostScene />
        <MapFronteraScene />
        <LaunchScene />
        <PropulsorScene />
        <DistScene />
        <DiasScene />
        <SpacexDiceScene />
        <KilosScene />
        <ResponsableScene />
        <NoTocarScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <GlitchBars />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,12,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/tortugas.wav")} />
    </AbsoluteFill>
  );
};
