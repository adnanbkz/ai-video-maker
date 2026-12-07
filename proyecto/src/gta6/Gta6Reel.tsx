// Vídeo: "GTA 6 en una Xbox One de hace 13 años" (2026-11-11). ~30 s, voz Emilio.
// Recreado de la referencia Dflh97Ij-T0. Estilo firewall (ventanas que se abren y se sustituyen, fondos que cambian por
// bloque) con mundo propio: VICE CITY EN LA NUBE: atardecer neón rosa/turquesa, palmeras desenfocadas, nubes que pasan,
// paneles de cristal con borde verde Xbox. Imágenes reales: arte oficial de GTA VI, Xbox One (Commons), sala de servidores.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../gta6.timing.json";
import envJson from "../gta6.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.6;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const PINK = "#FF4FA3";
const TEAL = "#22E3D3";
const XG = "#107C10"; // verde Xbox
const XG2 = "#2BD44A";
const CREAM = "#FFF6EC";
const RED = "#FF3B4E";
const INK = "#120A1E";
const GOLD = "#FFC94A";

export const T = {
  gta: A("gta"),
  xbox: A("xbox"),
  one: A("one"),
  trece: A("13|trece"),
  anos: A("anos"),
  como: A("como"),
  consola0: A("consola", 0),
  movería: A("moveria"),
  broma: A("broma"),
  y0: A("y", 0),
  rumor: A("rumor"),
  confirmado: A("confirmado"),
  microsoft0: A("microsoft", 0),
  n19: A("19|diecinueve"),
  noviembre: A("noviembre"),
  entonces: A("entonces"),
  quien: A("quien"),
  juego0: A("juego", 0),
  los: A("los"),
  servidores: A("servidores"),
  microsoft1: A("microsoft", 1),
  juega: A("juega"),
  nube: A("nube"),
  consola1: A("consola", 1),
  llega: A("llega"),
  video: A("video"),
  game: A("game"),
  premium: A("premium"),
  n10: A("10|diez"),
  mes: A("mes"),
  luego: A("luego"),
  n40: A("40|cuarenta"),
  hora: A("hora"),
  juego1: A("juego", 1),
  eso: A("eso"),
  compras: A("compras"),
  aparte: A("aparte"),
  sigueme: A("sigueme"),
};
// cambios de bloque (estructura de engagement)
const CUTS = [T.como - 0.12, T.y0 - 0.12, T.entonces - 0.12, T.los - 0.12, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const ref = (n: string) => staticFile(`refs/gta6/${n}`);

// ---------- fondo: atardecer de Vice City que cambia por bloque ----------
type Pal = { a: string; b: string; c: string; sun: string };
const PALS: { at: number; p: Pal }[] = [
  { at: 0, p: { a: "#FF8A5B", b: "#C2367A", c: "#2A0F45", sun: "#FFD36B" } }, // atardecer
  { at: CUTS[0], p: { a: "#7A4BD6", b: "#3A1670", c: "#140828", sun: "#FF8AD0" } }, // duda: violeta
  { at: CUTS[1], p: { a: "#2FC27A", b: "#0E5A3C", c: "#06221A", sun: "#B8FF7A" } }, // confirmado: verde Xbox
  { at: CUTS[2], p: { a: "#E2366B", b: "#6B1240", c: "#22061A", sun: "#FFB0C8" } }, // ¿quién?: rosa intenso
  { at: CUTS[3], p: { a: "#2BB8D8", b: "#1A3F8A", c: "#0A1230", sun: "#E6FBFF" } }, // nube: cielo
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
  const k = i === 0 ? 1 : ease(t, PALS[i].at, 0.5);
  return { a: mix(prev.a, cur.a, k), b: mix(prev.b, cur.b, k), c: mix(prev.c, cur.c, k), sun: mix(prev.sun, cur.sun, k) };
};
const Palm: React.FC<{ h: number }> = ({ h }) => (
  <svg viewBox="0 0 200 400" width={h / 2} height={h}>
    <path d="M100 400 C96 300 110 200 104 120" stroke="#12061c" strokeWidth="14" fill="none" />
    {[-150, -115, -70, -25, 20, 60].map((a, i) => (
      <path key={i} d={`M104 120 q${Math.cos((a * Math.PI) / 180) * 50} ${Math.sin((a * Math.PI) / 180) * 50 - 20} ${Math.cos((a * Math.PI) / 180) * 95} ${Math.sin((a * Math.PI) / 180) * 95 + 30}`} stroke="#12061c" strokeWidth="16" fill="none" strokeLinecap="round" />
    ))}
  </svg>
);
const Cloud: React.FC<{ w: number; color?: string }> = ({ w, color = "rgba(255,255,255,0.9)" }) => (
  <svg viewBox="0 0 200 110" width={w} height={w * 0.55}>
    <path d="M40 100 a30 30 0 0 1 0 -60 a45 45 0 0 1 80 -18 a35 35 0 0 1 55 38 a22 22 0 0 1 -5 40 z" fill={color} />
  </svg>
);
const Sky: React.FC = () => {
  const { t, frame } = useT();
  const p = palAt(t);
  const cloudy = ease(t, CUTS[3], 0.6);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${p.c} 0%, ${p.b} 45%, ${p.a} 80%, ${p.b} 100%)` }}>
      {/* sol con franjas, desenfocado */}
      <div style={{ position: "absolute", left: 540 - 380 + Math.sin(t * 0.3) * 40, top: 1180 + Math.cos(t * 0.4) * 20, width: 760, height: 760, borderRadius: "50%", background: `radial-gradient(circle, ${p.sun} 0%, ${p.sun}99 40%, transparent 70%)`, filter: "blur(18px)", opacity: 0.75 }} />
      {/* rejilla de neón al fondo */}
      <div style={{ position: "absolute", left: -200, right: -200, top: 1500, height: 600, transform: "perspective(500px) rotateX(62deg)", backgroundImage: `linear-gradient(${PINK}66 2px, transparent 2px), linear-gradient(90deg, ${TEAL}55 2px, transparent 2px)`, backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, opacity: 0.55, filter: "blur(1px)" }} />
      {/* palmeras desenfocadas */}
      {[
        [-90, 1050, 820, 6, -1],
        [820, 980, 900, 8, 1],
        [60, 1250, 600, 3, 1],
        [880, 1300, 520, 3, -1],
      ].map(([x, y, h, bl, d], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, filter: `blur(${bl}px)`, opacity: 0.55, transform: `rotate(${Math.sin(t * 0.9 + i) * 2.5 * d}deg) scaleX(${d})`, transformOrigin: "50% 100%" }}>
          <Palm h={h} />
        </div>
      ))}
      {/* nubes que pasan (más en el bloque de la nube) */}
      {Array.from({ length: 9 }).map((_, i) => {
        const sp = 30 + rnd(i) * 50;
        const x = ((rnd(i + 4) * 1600 + t * sp) % 1700) - 300;
        const y = 120 + rnd(i + 8) * 1100;
        const w = 220 + rnd(i + 2) * 320;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(t + i) * 10, filter: `blur(${4 + rnd(i + 1) * 8}px)`, opacity: (0.12 + 0.5 * cloudy) * (0.6 + 0.4 * rnd(i + 3)) }}>
            <Cloud w={w} />
          </div>
        );
      })}
      {/* partículas de luz */}
      {Array.from({ length: 30 }).map((_, i) => {
        const y = 1950 - (((t + rnd(i + 9) * 30) * (30 + rnd(i) * 60)) % 2100);
        const x = rnd(i + 3) * 1080 + Math.sin(t * 1.1 + i) * 30;
        const s = 3 + rnd(i + 7) * 6;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: i % 2 ? PINK : TEAL, boxShadow: `0 0 ${s * 3}px ${s}px ${i % 2 ? PINK : TEAL}66`, opacity: 0.5 }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.14, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- panel de cristal (estilo dashboard de consola) ----------
const XboxMark: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <Img src={ref("xbox.svg")} style={{ width: s, height: s, filter: color === "#fff" ? "brightness(0) invert(1)" : undefined }} />
);
const MsLogo: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, display: "grid", gridTemplateColumns: "1fr 1fr", gap: s * 0.06 }}>
    {["#F25022", "#7FBA00", "#00A4EF", "#FFB900"].map((c) => (
      <div key={c} style={{ background: c }} />
    ))}
  </div>
);
const Win: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; bodyBg?: string; accent?: string; ms?: boolean }> = ({ title, w, h, children, bodyBg = "#14101f", accent = XG2, ms }) => (
  <div style={{ width: w, height: h, position: "relative", borderRadius: 26, background: "rgba(18,14,30,0.72)", border: `3px solid ${accent}`, boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 50px ${accent}55, 0 0 0 1px rgba(255,255,255,0.15) inset`, display: "flex", flexDirection: "column", boxSizing: "border-box", padding: 10, backdropFilter: "blur(6px)" }}>
    <div style={{ height: 48, display: "flex", alignItems: "center", padding: "0 10px", gap: 12, flexShrink: 0 }}>
      {ms ? <MsLogo s={26} /> : <XboxMark s={30} />}
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", letterSpacing: 0.5 }}>{title}</div>
      <div style={{ width: 70, height: 8, borderRadius: 4, background: accent }} />
    </div>
    <div style={{ flex: 1, marginTop: 6, borderRadius: 16, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; from?: "zoom" | "left" | "right" | "drop" }> = ({ at, until = 999, x, y, children, from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 220, 16);
  if (t < at - 0.02 || t > until + 0.25) return null;
  const out = ease(t, until, 0.2, Easing.in(Easing.cubic));
  const bob = Math.sin((t - at) * 1.6) * 5;
  let tr = `scale(${(0.6 + 0.4 * p) * (1 - out * 0.5)})`;
  if (from === "left") tr = `translateX(${(1 - p) * -900 - out * 700}px) rotate(${(1 - p) * -8}deg)`;
  if (from === "right") tr = `translateX(${(1 - p) * 900 + out * 700}px) rotate(${(1 - p) * 8}deg)`;
  if (from === "drop") tr = `translateY(${(1 - p) * -700}px) scale(${1 - out * 0.4})`;
  return <Abs style={{ left: x, top: y + bob, transform: tr, opacity: clamp01(p * 3) * (1 - out), transformOrigin: "50% 50%" }}>{children}</Abs>;
};
const Pic: React.FC<{ src: string; at: number; x: number; y: number; w: number; rot?: number; until?: number; glow?: string; style?: React.CSSProperties }> = ({ src, at, x, y, w, rot = 0, until = 999, glow, style }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 230, 13);
  if (t < at - 0.02 || t > until + 0.2) return null;
  const out = ease(t, until, 0.18);
  return <Img src={src} style={{ position: "absolute", left: x, top: y + Math.sin(t * 2 + x) * 6, width: w, transform: `scale(${p * (1 - out)}) rotate(${rot + Math.sin(t * 1.5 + y) * 2}deg)`, filter: glow ? `drop-shadow(0 0 22px ${glow})` : "drop-shadow(0 12px 18px rgba(0,0,0,0.5))", ...style }} />;
};
const Stamp: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, color = RED, size = 54, rot = -8, style }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 320, 12);
  if (t < at) return null;
  return (
    <Abs style={{ transform: `scale(${2.2 - 1.2 * p}) rotate(${rot}deg)`, opacity: clamp01(p * 2), ...style }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `7px solid ${color}`, borderRadius: 14, padding: "4px 20px", letterSpacing: 2, background: "rgba(255,255,255,0.92)", whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};
const BigX: React.FC<{ at: number; s: number; x: number; y: number }> = ({ at, s, x, y }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 300, 12);
  if (t < at) return null;
  return (
    <Abs style={{ left: x, top: y, width: s, height: s, transform: `scale(${p})` }}>
      <svg viewBox="0 0 100 100" width={s} height={s}>
        <path d="M15 15 L85 85 M85 15 L15 85" stroke={RED} strokeWidth="16" strokeLinecap="round" />
      </svg>
    </Abs>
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
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.xbox, g: "explain" },
  { at: T.trece, g: "cheer" },
  { at: T.como, g: "shrug" },
  { at: T.broma, g: "point" },
  { at: T.rumor, g: "explain" },
  { at: T.confirmado, g: "cheer" },
  { at: T.n19, g: "point" },
  { at: T.entonces, g: "shrug" },
  { at: T.servidores, g: "point" },
  { at: T.nube, g: "explain" },
  { at: T.game, g: "point" },
  { at: T.n10, g: "cheer" },
  { at: T.n40, g: "explain" },
  { at: T.compras, g: "shrug" },
  { at: T.sigueme, g: "wave" },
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
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  // regla: la mascota no es lo primero que se ve: entra a los 1,2 s
  const pin = sp(idx === 0 ? 1.2 : cur.at + 0.12, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.trece, T.confirmado, T.nube, T.n10];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], viento: 0.8, ...GEST[gestAt(t)](t) });
  });
  if (t > T.sigueme - 0.2) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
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
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (xFor(s.side) - x) * p;
  });
  return x;
};
type WinProps = { from: number; to: number; title: string; children: React.ReactNode; bodyBg?: string; enter?: "zoom" | "left" | "right" | "drop"; accent?: string; ms?: boolean };
const Main: React.FC<WinProps> = ({ from, to, title, children, bodyBg, enter = "zoom", accent, ms }) => (
  <Pop at={from} until={to} x={MX} y={MY} from={enter}>
    <Win title={title} w={MW} h={MH} bodyBg={bodyBg} accent={accent} ms={ms}>
      {children}
    </Win>
  </Pop>
);
const Detail: React.FC<WinProps> = ({ from, to, title, children, bodyBg, enter, accent, ms }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Win title={title} w={DW} h={DH} bodyBg={bodyBg} accent={accent} ms={ms}>
        {children}
      </Win>
    </Pop>
  );
};
const BW = MW - 26;
const BH = MH - 74;
const IW = DW - 26;
const IH = DH - 74;
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>
);

// ---------- BLOQUE 1: gancho (GTA 6 desde el fotograma 0) ----------
const HookArt: React.FC = () => {
  const { t } = useT();
  const z = 1.18 - 0.12 * ease(t, 0, 4.5, Easing.linear);
  return (
    <Main from={-0.5} to={CUTS[0]} title="Grand Theft Auto VI" accent={PINK}>
      <Img src={ref("yt_QdBZY2fkU-0.jpg")} style={{ position: "absolute", left: 0, top: 0, width: BW, transform: `scale(${z}) translateX(${Math.sin(t * 0.6) * 14}px)`, transformOrigin: "50% 0%" }} />
    </Main>
  );
};
const HookCover: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={-0.5} to={T.xbox - 0.3} title="19 · 11 · 2026" accent={PINK} bodyBg="#1c0a26">
      <Img src={ref("yt_VQRLujxTm3c.jpg")} style={{ position: "absolute", left: 0, top: 0, width: IW, height: IH, objectFit: "cover", transform: `scale(${1.15 - 0.1 * ease(t, 0, 2.5, Easing.linear)})` }} />
    </Detail>
  );
};
const XboxOneCard: React.FC = () => {
  const { t } = useT();
  const yrs = Math.round(13 * ease(t, T.trece - 0.35, 0.6, Easing.out(Easing.quad)));
  return (
    <Detail from={T.xbox - 0.25} to={CUTS[0]} title="Xbox One · 2013" bodyBg="linear-gradient(160deg, #1d2a1f, #0b100c)">
      <Pic src={ref("xbox_one.png")} at={T.xbox - 0.15} x={90} y={0} w={IW - 180} />
      {yrs > 0 ? (
        <Abs style={{ left: 0, right: 0, top: IH - 140, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 16 }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: GOLD, textShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>{yrs}</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: CREAM, opacity: ease(t, T.anos - 0.1, 0.2) }}>AÑOS</div>
        </Abs>
      ) : null}
    </Detail>
  );
};

// ---------- BLOQUE 2: ¿cómo? si no puede ----------
const Power: React.FC = () => {
  const { t } = useT();
  const k = ease(t, T.consola0 - 0.1, 0.8, Easing.out(Easing.cubic));
  const bars = [
    { n: "Xbox One", v: 1.3, c: RED },
    { n: "Series S", v: 4, c: XG2 },
    { n: "PS5", v: 10.3, c: TEAL },
  ];
  return (
    <Main from={T.como - 0.1} to={CUTS[1]} title="potencia gráfica (TFLOPS)" enter="left" bodyBg="#170c2c" accent={PINK}>
      {bars.map((b, i) => (
        <div key={b.n} style={{ position: "absolute", left: 40, top: 40 + i * 110, width: BW - 80, display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 210, fontFamily: SANS, fontWeight: 900, fontSize: 38, color: CREAM }}>{b.n}</div>
          <div style={{ flex: 1, height: 64, borderRadius: 14, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(b.v / 10.3) * 100 * ease(t, T.como + i * 0.15, 0.6)}%`, background: b.c, borderRadius: 14, boxShadow: `0 0 24px ${b.c}` }} />
          </div>
          <div style={{ width: 100, fontFamily: MONO, fontWeight: 800, fontSize: 38, color: b.c, opacity: k }}>{b.v}</div>
        </div>
      ))}
    </Main>
  );
};
const Struggle: React.FC = () => {
  const { t } = useT();
  const shake = t > T.movería ? Math.sin(t * 60) * 6 : 0;
  const pct = Math.min(3, Math.floor(ease(t, T.consola0, 2, Easing.linear) * 3));
  return (
    <Detail from={T.consola0 - 0.2} to={CUTS[1]} title="cargando GTA VI…" bodyBg="#1a0b14" accent={RED}>
      <Abs style={{ left: 50, top: 30, width: IW - 100, transform: `translateX(${shake}px)` }}>
        <Img src={ref("xbox_one.png")} style={{ width: IW - 100 }} />
      </Abs>
      {/* humo */}
      {t > T.movería
        ? Array.from({ length: 8 }).map((_, i) => {
            const f = ((t - T.movería) * 0.8 + i / 8) % 1;
            return <div key={i} style={{ position: "absolute", left: 200 + rnd(i) * 260 + Math.sin(t * 2 + i) * 20, top: 220 - f * 220, width: 60 + f * 90, height: 60 + f * 90, borderRadius: "50%", background: "rgba(200,200,210,0.5)", filter: "blur(10px)", opacity: 1 - f }} />;
          })
        : null}
      <Abs style={{ left: 50, top: IH - 90, width: IW - 100 }}>
        <div style={{ height: 30, borderRadius: 15, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: RED }} />
        </div>
        <div style={{ marginTop: 8, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#FF9AA6" }}>{pct}%</div>
      </Abs>
      <BigX at={T.broma - 0.05} s={260} x={IW / 2 - 130} y={40} />
    </Detail>
  );
};

// ---------- BLOQUE 3: re-gancho: confirmado ----------
const Confirm: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Main from={T.y0 - 0.1} to={CUTS[2]} title="Microsoft · Xbox Cloud Gaming" enter="drop" bodyBg="#0d1a12" accent={XG2} ms>
      <Img src={ref("yt_VQRLujxTm3c.jpg")} style={{ position: "absolute", left: 0, top: -30, width: BW, opacity: 0.55, filter: "saturate(1.2)" }} />
      {/* notificación sobria tipo sistema */}
      <Abs style={{ left: 120, top: 70, width: BW - 240, transform: `translateY(${(1 - sp(T.rumor, 220, 15)) * -260}px)`, opacity: clamp01(sp(T.rumor, 220, 15) * 2) }}>
        <div style={{ background: "rgba(20,20,24,0.92)", borderRadius: 22, padding: "22px 26px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 18px 40px rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.15)" }}>
          <div style={{ width: 84, height: 84, borderRadius: 20, background: XG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <XboxMark s={58} />
          </div>
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#fff" }}>GTA VI en la nube</div>
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 26, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>También en Xbox One</div>
          </div>
        </div>
      </Abs>
      <Stamp at={T.confirmado + 0.1} color={XG} size={66} rot={-6} style={{ left: 250, top: 250 }}>
        CONFIRMADO
      </Stamp>
    </Main>
  );
};
const CalendarCard: React.FC = () => {
  const { t } = useT();
  const d = Math.max(1, Math.min(19, 1 + Math.floor(ease(t, T.n19 - 0.5, 0.6, Easing.linear) * 18)));
  return (
    <Detail from={T.microsoft0 - 0.1} to={CUTS[2]} title="lanzamiento" bodyBg="#10261a" enter="right">
      <Abs style={{ left: IW / 2 - 170, top: 30, width: 340, height: 360, borderRadius: 26, background: CREAM, overflow: "hidden", boxShadow: "0 16px 34px rgba(0,0,0,0.5)", transform: `rotate(${-3 + Math.sin(t * 1.4) * 2}deg)` }}>
        <div style={{ height: 84, background: PINK, fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff", textAlign: "center", lineHeight: "84px", letterSpacing: 3 }}>NOV 2026</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: INK, textAlign: "center", lineHeight: "270px" }}>{d}</div>
      </Abs>
    </Detail>
  );
};

// ---------- BLOQUE 4: ¿quién lo mueve? ----------
const Who: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Main from={T.entonces - 0.1} to={CUTS[3]} title="¿quién lo mueve?" bodyBg="#2a0a20" accent={PINK} enter="right">
      <Img src={ref("xbox_one.png")} style={{ position: "absolute", left: 60, top: 60, width: 440, transform: `rotate(${Math.sin(t * 2) * 2}deg)` }} />
      <BigX at={T.quien} s={200} x={180} y={90} />
      <Abs style={{ left: 600, top: 10 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 280, lineHeight: 1.1, color: GOLD, transform: `scale(${sp(T.quien, 240, 12)}) rotate(${Math.sin(t * 3) * 6}deg)`, textShadow: "0 0 50px rgba(255,200,80,0.8), 0 12px 0 rgba(0,0,0,0.35)" }}>?</div>
      </Abs>
    </Main>
  );
};
const Gamepad: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.quien - 0.1} to={CUTS[3]} title="tu Xbox One" bodyBg="#1e0a18" accent={PINK}>
      <Img src={ref("xbox_one_ctrl.jpg")} style={{ position: "absolute", left: 0, top: 0, width: IW, height: IH, objectFit: "cover", transform: `scale(${1.05 + Math.sin(t * 2) * 0.02})` }} />
    </Detail>
  );
};

// ---------- BLOQUE 5: respuesta ----------
const Servers: React.FC = () => {
  const { t } = useT();
  return (
    <Main from={T.los - 0.1} to={T.juega - 0.12} title="servidores de Microsoft" enter="drop" bodyBg="#0a1530" accent={TEAL} ms>
      <Img src={ref("servers.jpg")} style={{ position: "absolute", left: 0, top: -60, width: BW, transform: `scale(${1.05 + 0.08 * ease(t, T.los, 1.6, Easing.linear)})` }} />
      {/* luces que parpadean */}
      {Array.from({ length: 26 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 60 + rnd(i) * (BW - 120), top: 150 + rnd(i + 5) * 200, width: 8, height: 8, borderRadius: 4, background: i % 3 ? XG2 : TEAL, boxShadow: `0 0 12px 4px ${i % 3 ? XG2 : TEAL}`, opacity: Math.sin(t * (6 + rnd(i) * 8) + i) > 0 ? 1 : 0.15 }} />
      ))}
      <Abs style={{ right: 30, top: 24, opacity: ease(t, T.microsoft1, 0.25) }}>
        <div style={{ background: "rgba(255,255,255,0.92)", borderRadius: 16, padding: 14 }}>
          <MsLogo s={70} />
        </div>
      </Abs>
    </Main>
  );
};
const RackCard: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.servidores} to={T.juega - 0.12} title="GTA VI · ejecutándose" bodyBg="#0b0f1e" accent={TEAL}>
      <Img src={ref("yt_QdBZY2fkU-0.jpg")} style={{ position: "absolute", left: 0, top: 0, width: IW, height: IH, objectFit: "cover", transform: `scale(${1.2 - 0.1 * ease(t, T.servidores, 1.5, Easing.linear)})` }} />
      <Abs style={{ left: 20, top: 20, background: "rgba(0,0,0,0.6)", borderRadius: 10, padding: "6px 14px", fontFamily: MONO, fontWeight: 800, fontSize: 26, color: XG2 }}>● EN DIRECTO</Abs>
    </Detail>
  );
};
// la nube manda vídeo a la consola; el mando manda botones a la nube
const Stream: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.juega - 0.1, 200, 15);
  return (
    <Main from={T.juega - 0.1} to={T.game - 0.12} title="xbox cloud gaming" bodyBg="#0e2350" accent={TEAL} enter="zoom">
      {/* nube con servidor */}
      <Abs style={{ left: 40, top: 30, transform: `scale(${p})` }}>
        <Cloud w={400} color="#EAFBFF" />
        <Img src={ref("servers.jpg")} style={{ position: "absolute", left: 115, top: 85, width: 170, height: 110, objectFit: "cover", borderRadius: 10, border: `3px solid ${TEAL}` }} />
      </Abs>
      {/* consola */}
      <Abs style={{ left: BW - 380, top: 150, opacity: ease(t, T.juega + 0.2, 0.25), transform: `scale(${0.8 + 0.2 * ease(t, T.juega + 0.2, 0.25)})` }}>
        <Img src={ref("xbox_one.png")} style={{ width: 350 }} />
      </Abs>
      {/* fotogramas de vídeo viajando de la nube a la consola */}
      {t > T.llega - 0.3
        ? Array.from({ length: 5 }).map((_, i) => {
            const f = ((t - (T.llega - 0.3)) * 0.7 + i / 5) % 1;
            const x = 300 + f * (BW - 640);
            const y = 110 + f * 110 + Math.sin(f * Math.PI) * -40;
            return <Img key={i} src={ref("yt_VQRLujxTm3c.jpg")} style={{ position: "absolute", left: x, top: y, width: 150, borderRadius: 8, border: `3px solid ${CREAM}`, opacity: Math.sin(f * Math.PI), boxShadow: "0 6px 14px rgba(0,0,0,0.5)" }} />;
          })
        : null}
      {t > T.video - 0.1 ? (
        <Abs style={{ left: 330, top: 300, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM, letterSpacing: 3, opacity: ease(t, T.video - 0.1, 0.2) }}>SOLO VÍDEO</Abs>
      ) : null}
    </Main>
  );
};
const Buttons: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.nube - 0.1} to={T.game - 0.12} title="tú solo envías botones" bodyBg="#0b1a3a" accent={TEAL}>
      <Img src={ref("xbox_one_ctrl.jpg")} style={{ position: "absolute", left: 30, top: IH - 250, width: 330, borderRadius: 16 }} />
      {["A", "B", "X", "Y"].map((b, i) => {
        const f = ((t - T.nube) * 0.9 + i / 4) % 1;
        const col = ["#5BD45B", "#FF5252", "#4FA3FF", "#FFD24A"][i];
        return (
          <div key={b} style={{ position: "absolute", left: 360 + f * 220, top: IH - 160 - f * 280, width: 70, height: 70, borderRadius: 35, background: col, opacity: Math.sin(f * Math.PI), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#fff", boxShadow: `0 0 20px ${col}` }}>
            {b}
          </div>
        );
      })}
      <Abs style={{ left: IW - 240, top: 20 }}>
        <Cloud w={220} color="#EAFBFF" />
      </Abs>
    </Detail>
  );
};
const PassCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const h = Math.round(10 * ease(t, T.n10 - 0.3, 0.6, Easing.out(Easing.quad)));
  return (
    <Main from={T.game - 0.1} to={T.juego1 - 0.12} title="game pass" bodyBg="#0b2410" accent={XG2} enter="right">
      <Abs style={{ left: 50, top: 40, width: 340, height: 300, borderRadius: 24, background: `linear-gradient(160deg, ${XG2}, ${XG})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.5)", transform: `scale(${sp(T.game, 230, 13)}) rotate(${-4 + Math.sin(t * 1.5) * 2}deg)` }}>
        <XboxMark s={90} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", marginTop: 14, letterSpacing: 1 }}>GAME PASS</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", border: "3px solid #fff", borderRadius: 8, padding: "2px 12px", marginTop: 10, opacity: ease(t, T.premium - 0.05, 0.2) }}>PREMIUM</div>
      </Abs>
      {t > T.n10 - 0.3 ? (
        <Abs style={{ left: 450, top: 60, width: 430 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: CREAM, lineHeight: 1, textShadow: `0 0 30px ${XG2}` }}>{h}</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: XG2 }}>h</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: CREAM, opacity: ease(t, T.mes - 0.1, 0.2) }}>al mes</div>
        </Abs>
      ) : null}
    </Main>
  );
};
const Clock: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k = ease(t, T.n10 - 0.2, 2.0, Easing.linear);
  const extra = t > T.luego - 0.1;
  return (
    <Detail from={T.premium - 0.1} to={T.juego1 - 0.12} title="horas en la nube" bodyBg="#0d1d12" accent={XG2}>
      <svg style={{ position: "absolute", left: 30, top: 40 }} width={300} height={300} viewBox="0 0 300 300">
        <circle cx={150} cy={150} r={120} stroke="rgba(255,255,255,0.15)" strokeWidth={34} fill="none" />
        <circle cx={150} cy={150} r={120} stroke={XG2} strokeWidth={34} fill="none" strokeDasharray={`${2 * Math.PI * 120 * k} 999`} transform="rotate(-90 150 150)" />
        <g transform={`rotate(${t * 220} 150 150)`}>
          <path d="M150 150 L150 60" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
        </g>
        <circle cx={150} cy={150} r={14} fill={CREAM} />
      </svg>
      {extra ? (
        <Abs style={{ left: 360, top: 70, transform: `scale(${sp(T.n40 - 0.1, 260, 12)}) rotate(6deg)` }}>
          <div style={{ background: GOLD, borderRadius: 18, padding: "16px 22px", boxShadow: "0 12px 26px rgba(0,0,0,0.5)", border: `5px solid ${INK}` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 68, color: INK, lineHeight: 1 }}>0,40</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, textAlign: "center" }}>/ hora</div>
          </div>
        </Abs>
      ) : null}
      {extra ? (
        <Abs style={{ left: 360, top: 290, display: "flex", gap: 10 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 70, height: 70, borderRadius: 35, background: `radial-gradient(circle at 35% 35%, #FFF1A8, ${GOLD} 60%, #B8860B)`, border: "4px solid #7a5a00", transform: `translateY(${(1 - ease(t, T.n40 + i * 0.12, 0.3, Easing.out(Easing.back(2)))) * -200}px)`, opacity: ease(t, T.n40 + i * 0.12, 0.1) }} />
          ))}
        </Abs>
      ) : null}
    </Detail>
  );
};
const Buy: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Main from={T.juego1 - 0.1} to={T.sigueme - 0.15} title="tienda" bodyBg="#1c0a26" accent={PINK} enter="drop">
      <Abs style={{ left: 60, top: 20, transform: `scale(${sp(T.juego1, 230, 13)}) rotate(-3deg)` }}>
        <Img src={ref("gta6_cover.png")} style={{ height: 340, borderRadius: 14, boxShadow: "0 16px 34px rgba(0,0,0,0.55)", border: `4px solid ${CREAM}` }} />
      </Abs>
      <Abs style={{ left: 400, top: 70, width: 480, transform: `scale(${sp(T.compras - 0.05, 240, 13)})` }}>
        <div style={{ background: CREAM, borderRadius: 20, padding: "20px 26px", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>Grand Theft Auto VI</div>
          <div style={{ marginTop: 16, height: 76, borderRadius: 14, background: XG, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#fff", transform: `scale(${t > T.compras + 0.3 && t < T.compras + 0.45 ? 0.94 : 1})` }}>Comprar</div>
        </div>
      </Abs>
      <Stamp at={T.aparte} color={PINK} size={44} rot={-6} style={{ left: 380, top: 275 }}>
        NO VIENE INCLUIDO
      </Stamp>
    </Main>
  );
};
const PassNo: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.juego1 + 0.1} to={T.sigueme - 0.15} title="game pass" bodyBg="#13081c" accent={PINK}>
      <Abs style={{ left: 40, top: 70, width: 300, height: 260, borderRadius: 24, background: `linear-gradient(160deg, ${XG2}, ${XG})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(t * 1.5) * 3}deg)` }}>
        <XboxMark s={80} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", marginTop: 12 }}>GAME PASS</div>
      </Abs>
      <Abs style={{ left: 350, top: 170, width: 60, fontFamily: SANS, fontWeight: 900, fontSize: 70, color: CREAM, opacity: ease(t, T.eso, 0.2) }}>+</Abs>
      <Pic src={ref("gta6_cover.png")} at={T.eso} x={430} y={60} w={210} />
      <BigX at={T.compras} s={220} x={425} y={110} />
    </Detail>
  );
};
const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.86)", transformOrigin: "50% 20%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.1} top={330} />
    </Abs>
  );
};

// ---------- subtítulos (estilo TikTok clásico, sin cajas) ----------
const KEY = new Set(["gta", "6", "xbox", "one", "13", "anos", "como", "broma", "rumor", "confirmado", "microsoft", "19", "noviembre", "quien", "servidores", "nube", "video", "premium", "10", "horas", "40", "centimos", "aparte", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 14 || cur.length >= 3)) {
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
  return (
    <Abs style={{ top: 1320, left: dx, width: DW, display: "flex", justifyContent: "center", gap: 12 }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, letterSpacing: -1, color: key ? GOLD : "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: "0 4px 0 rgba(0,0,0,0.6)" }}>
            {txt.toUpperCase()}
          </span>
        );
      })}
    </Abs>
  );
};
const Brand: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 200, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: CREAM, background: "rgba(0,0,0,0.35)", borderRadius: 20, padding: "6px 22px", border: `2px solid ${PINK}` }}>noticiasde.ia</div>
  </Abs>
);

export const Gta6Reel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.broma, T.confirmado + 0.1, T.quien, T.n10, T.aparte].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 16 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.5}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  void sideAt;
  return (
    <AbsoluteFill style={{ background: "#2A0F45", overflow: "hidden" }}>
      <Sky />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookArt />
        <HookCover />
        <XboxOneCard />
        <Power />
        <Struggle />
        <Confirm />
        <CalendarCard />
        <Who />
        <Gamepad />
        <Servers />
        <RackCard />
        <Stream />
        <Buttons />
        <PassCard />
        <Clock />
        <Buy />
        <PassNo />
        <Outro />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(10,0,20,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,240,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/gta6.wav")} />
    </AbsoluteFill>
  );
};
