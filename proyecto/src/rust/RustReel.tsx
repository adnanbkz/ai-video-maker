// Vídeo: "¿Por qué todo se está reescribiendo en Rust?" (2026-11-10). ~55 s, voz Emilio.
// Recreado de la referencia DfiswHijUQU. Estilo firewall (muchas ventanas que se abren y se sustituyen, fondos que
// cambian por bloque) con mundo propio: FUNDICIÓN / ÓXIDO: ventanas de acero con remaches, brasas que suben, engranajes
// desenfocados, cangrejo Ferris. Imágenes reales: logos (simple-icons) y capturas de las noticias (Bun PR, blogs).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../todo-a-rust.timing.json";
import envJson from "../todo-a-rust.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const RUST = "#F74C00";
const EMBER = "#FF8A1F";
const STEEL = "#2A2F38";
const STEEL2 = "#3A414D";
const CREAM = "#FFF4E2";
const RED = "#E8232F";
const GREEN = "#2BD46B";
const INK = "#14161B";

export const T = {
  discord: A("discord"),
  rust1: A("rust", 1),
  giga: A("giga"),
  r300: A("300"),
  github0: A("github", 0),
  copilot0: A("copilot", 0),
  motor: A("motor"),
  bun0: A("bun", 0),
  node: A("node"),
  zig: A("zig"),
  rust2: A("rust", 2),
  porQue0: A("por", 1),
  todos: A("todos"),
  rapido: A("rapido"),
  pero0: A("pero", 0),
  lo: A("lo", 0),
  locura: A("locura"),
  millon: A("millon"),
  once: A("once"),
  ninguna: A("ninguna"),
  entonces: A("entonces"),
  n64: A("64"),
  claudes: A("claudes"),
  otros: A("otros"),
  fallos0: A("fallos", 0),
  github1: A("github", 1),
  n800: A("800"),
  vale: A("vale"),
  rust3: A("rust", 3),
  otro: A("otro"),
  porque: A("porque", 1),
  n70: A("70"),
  memoria: A("memoria"),
  bloquea: A("bloquea"),
  arranque: A("arranque"),
  antes1: A("antes", 1),
  anos: A("anos"),
  ahora1: A("ahora", 1),
  semanas: A("semanas"),
  tu: A("tu"),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
// cambios de bloque (estructura de engagement)
const CUTS = [T.discord - 0.15, T.porQue0 - 0.12, T.lo - 0.12, T.vale - 0.12, T.antes1 - 0.12, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const logo = (n: string) => staticFile(`refs/rust/${n}.svg`);
const ref = (n: string) => staticFile(`refs/rust/${n}`);

// ---------- fondo: fundición que cambia de color por bloque ----------
type Pal = { a: string; b: string; c: string; glow: string };
const PALS: { at: number; p: Pal }[] = [
  { at: 0, p: { a: "#C2410C", b: "#6B1D0A", c: "#2A0E0A", glow: "rgba(255,170,60,0.35)" } }, // fragua
  { at: CUTS[1], p: { a: "#7C3AED", b: "#3B1366", c: "#1A0B2E", glow: "rgba(255,160,80,0.30)" } }, // pregunta: violeta
  { at: CUTS[2], p: { a: "#DC2626", b: "#7F1010", c: "#2E0707", glow: "rgba(255,200,80,0.38)" } }, // re-gancho: rojo vivo
  { at: CUTS[3], p: { a: "#0E7490", b: "#0B3B4A", c: "#071C24", glow: "rgba(255,140,40,0.30)" } }, // por qué rust: acero frío
  { at: CUTS[4], p: { a: "#B45309", b: "#5B2A6E", c: "#1E0E2A", glow: "rgba(255,190,100,0.34)" } }, // final: ámbar-violeta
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
  return { a: mix(prev.a, cur.a, k), b: mix(prev.b, cur.b, k), c: mix(prev.c, cur.c, k), glow: cur.glow };
};
const Gear: React.FC<{ r: number; teeth?: number; color: string }> = ({ r, teeth = 12, color }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.82 : r;
    pts.push(`${50 + Math.cos(a) * rr},${50 + Math.sin(a) * rr}`);
  }
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <polygon points={pts.join(" ")} fill={color} />
      <circle cx="50" cy="50" r={r * 0.32} fill="rgba(0,0,0,0.5)" />
    </svg>
  );
};
const Forge: React.FC = () => {
  const { t, frame } = useT();
  const p = palAt(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 50% 30%, ${p.a} 0%, ${p.b} 45%, ${p.c} 100%)` }}>
      <div style={{ position: "absolute", left: -300 + Math.sin(t * 0.4) * 160, top: 1100 + Math.cos(t * 0.5) * 80, width: 1600, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${p.glow} 0%, transparent 60%)` }} />
      {/* engranajes desenfocados girando: profundidad */}
      {[
        [-160, 380, 520, 0.12, 4],
        [780, 160, 420, -0.18, 6],
        [700, 1350, 620, 0.09, 5],
        [-120, 1500, 380, -0.2, 8],
      ].map(([x, y, s, sp, bl], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, transform: `rotate(${t * sp * 60}deg)`, filter: `blur(${bl}px)`, opacity: 0.32 }}>
          <Gear r={46} teeth={10 + i * 2} color="rgba(20,10,8,0.85)" />
        </div>
      ))}
      {/* brasas que suben */}
      {Array.from({ length: 46 }).map((_, i) => {
        const sp = 60 + rnd(i) * 140;
        const y = 1980 - (((t + rnd(i + 9) * 30) * sp) % 2100);
        const x = rnd(i + 3) * 1080 + Math.sin(t * 1.3 + i) * 30;
        const s = 3 + rnd(i + 7) * 7;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: i % 3 ? "#FFB347" : "#FF5A1F", boxShadow: `0 0 ${s * 3}px ${s}px rgba(255,140,40,0.5)`, opacity: 0.35 + 0.5 * rnd(i + 2), filter: i % 4 === 0 ? "blur(3px)" : undefined }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.16, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- ventana de acero con remaches ----------
const Rivet: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 14, height: 14, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #d9dde3, #59606b 70%)", boxShadow: "0 1px 2px rgba(0,0,0,0.6)" }} />
);
const Win: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; bodyBg?: string; accent?: string; icon?: string }> = ({ title, w, h, children, bodyBg = "#1B1F26", accent = RUST, icon }) => (
  <div style={{ width: w, height: h, position: "relative", borderRadius: 18, background: `linear-gradient(160deg, ${STEEL2}, ${STEEL} 60%, #1d2128)`, border: "3px solid #0d0f13", boxShadow: `0 0 0 2px rgba(255,255,255,0.06) inset, 0 30px 80px rgba(0,0,0,0.5), 0 0 60px ${accent}33`, display: "flex", flexDirection: "column", boxSizing: "border-box", padding: 10 }}>
    <div style={{ height: 50, borderRadius: 10, background: `linear-gradient(90deg, ${accent}, ${EMBER})`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, flexShrink: 0, boxShadow: "0 2px 0 rgba(255,255,255,0.25) inset" }}>
      {icon ? <Img src={logo(icon)} style={{ width: 30, height: 30, filter: "brightness(0) invert(1)" }} /> : <div style={{ width: 22, height: 22, borderRadius: "50%", background: CREAM }} />}
      <div style={{ flex: 1, fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textShadow: "0 2px 0 rgba(0,0,0,0.25)" }}>{title}</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(0,0,0,0.28)" }} />
      ))}
    </div>
    <div style={{ flex: 1, marginTop: 10, borderRadius: 10, position: "relative", overflow: "hidden", background: bodyBg, boxShadow: "0 0 0 2px rgba(0,0,0,0.5) inset" }}>{children}</div>
    <Rivet x={-4 + 8} y={h - 22} />
    <Rivet x={w - 26} y={h - 22} />
  </div>
);
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; from?: "zoom" | "left" | "right" | "drop" }> = ({ at, until = 999, x, y, children, from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.25) return null;
  const p = sp(at, 220, 16);
  const out = ease(t, until, 0.2, Easing.in(Easing.cubic));
  const bob = Math.sin((t - at) * 1.6) * 5;
  let tr = `scale(${(0.6 + 0.4 * p) * (1 - out * 0.5)})`;
  if (from === "left") tr = `translateX(${(1 - p) * -900 - out * 700}px) rotate(${(1 - p) * -8}deg)`;
  if (from === "right") tr = `translateX(${(1 - p) * 900 + out * 700}px) rotate(${(1 - p) * 8}deg)`;
  if (from === "drop") tr = `translateY(${(1 - p) * -700}px) scale(${1 - out * 0.4})`;
  return (
    <Abs style={{ left: x, top: y + bob, transform: tr, opacity: clamp01(p * 3) * (1 - out), transformOrigin: "50% 50%" }}>
      {children}
    </Abs>
  );
};
// imagen con entrada de muelle y flote
const Pic: React.FC<{ src: string; at: number; x: number; y: number; w: number; rot?: number; until?: number; glow?: string; style?: React.CSSProperties }> = ({ src, at, x, y, w, rot = 0, until = 999, glow, style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.2) return null;
  const p = sp(at, 230, 13);
  const out = ease(t, until, 0.18);
  return (
    <Img
      src={src}
      style={{ position: "absolute", left: x, top: y + Math.sin(t * 2 + x) * 6, width: w, transform: `scale(${p * (1 - out)}) rotate(${rot + Math.sin(t * 1.5 + y) * 3}deg)`, filter: glow ? `drop-shadow(0 0 22px ${glow})` : "drop-shadow(0 10px 16px rgba(0,0,0,0.45))", ...style }}
    />
  );
};
const Stamp: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, color = RED, size = 54, rot = -8, style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 320, 12);
  return (
    <Abs style={{ transform: `scale(${2.2 - 1.2 * p}) rotate(${rot}deg)`, opacity: clamp01(p * 2), ...style }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `7px solid ${color}`, borderRadius: 14, padding: "4px 20px", letterSpacing: 2, background: "rgba(255,255,255,0.9)", whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};
const BigX: React.FC<{ at: number; s: number; x: number; y: number }> = ({ at, s, x, y }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 300, 12);
  return (
    <Abs style={{ left: x, top: y, width: s, height: s, transform: `scale(${p})` }}>
      <svg viewBox="0 0 100 100" width={s} height={s}>
        <path d="M15 15 L85 85 M85 15 L15 85" stroke={RED} strokeWidth="16" strokeLinecap="round" />
      </svg>
    </Abs>
  );
};
const count = (t: number, t0: number, dur: number, to: number) => Math.round(to * ease(t, t0, dur, Easing.out(Easing.quad)));
const fmt = (n: number) => n.toLocaleString("es-ES").replace(/,/g, ".");

// ---------- mascota a un lado ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
  { at: CUTS[4], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.discord, g: "explain" },
  { at: T.r300, g: "cheer" },
  { at: T.github0, g: "point" },
  { at: T.bun0, g: "explain" },
  { at: T.porQue0, g: "shrug" },
  { at: T.rapido, g: "explain" },
  { at: T.pero0, g: "point" },
  { at: T.lo, g: "cheer" },
  { at: T.millon, g: "point" },
  { at: T.ninguna, g: "shrug" },
  { at: T.entonces, g: "explain" },
  { at: T.n64, g: "cheer" },
  { at: T.otros, g: "point" },
  { at: T.github1, g: "explain" },
  { at: T.vale, g: "shrug" },
  { at: T.porque, g: "explain" },
  { at: T.n70, g: "point" },
  { at: T.bloquea, g: "cheer" },
  { at: T.antes1, g: "explain" },
  { at: T.semanas, g: "cheer" },
  { at: T.tu, g: "point" },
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
  const hops = [T.r300, T.locura, T.n64, T.bloquea, T.semanas];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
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
// arriba: ventana principal (y 270–720); abajo: ventana de detalle que se aparta de la mascota (y 760–1290);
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
const Main: React.FC<{ from: number; to: number; title: string; icon?: string; children: React.ReactNode; bodyBg?: string; enter?: "zoom" | "left" | "right" | "drop" }> = ({ from, to, title, icon, children, bodyBg, enter = "zoom" }) => (
  <Pop at={from} until={to} x={MX} y={MY} from={enter}>
    <Win title={title} w={MW} h={MH} icon={icon} bodyBg={bodyBg}>
      {children}
    </Win>
  </Pop>
);
const Detail: React.FC<{ from: number; to: number; title: string; icon?: string; children: React.ReactNode; bodyBg?: string; enter?: "zoom" | "left" | "right" | "drop" }> = ({ from, to, title, icon, children, bodyBg, enter }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Win title={title} w={DW} h={DH} icon={icon} bodyBg={bodyBg}>
        {children}
      </Win>
    </Pop>
  );
};
const BW = MW - 20; // ancho interior aprox. ventana principal
const BH = MH - 80;
const IW = DW - 20;
const IH = DH - 80;
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>
);

// ---------- BLOQUE 1: gancho ----------
// arriba: rejilla de apps que se van "oxidando" una a una (desde el fotograma 0)
const HOOK_APPS = ["discord", "github", "bun", "githubcopilot", "nodedotjs", "javascript", "typescript", "electron"];
const HookGrid: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS[0] + 0.3) return null;
  const out = ease(t, CUTS[0] - 0.05, 0.3, Easing.in(Easing.cubic));
  return (
    <Abs style={{ left: MX, top: MY, width: MW, height: MH + 40, opacity: 1 - out, transform: `scale(${1 - out * 0.2})` }}>
      {HOOK_APPS.map((n, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const at0 = -0.5 + i * 0.04;
        const turn = 0.2 + i * 0.36; // cada app pasa a Rust
        const p = sp(at0, 260, 14);
        const r = ease(t, turn, 0.3);
        const fl = Math.max(0, 1 - Math.abs(t - turn - 0.15) / 0.2);
        return (
          <div key={n} style={{ position: "absolute", left: col * 245, top: row * 245 + Math.sin(t * 2 + i) * 6, width: 220, height: 220, borderRadius: 34, background: mix("#FFF4E2", "#3A1A0E", r), border: `6px solid ${r > 0.5 ? RUST : "#fff"}`, boxShadow: `0 18px 40px rgba(0,0,0,0.45), 0 0 ${40 * fl}px ${20 * fl}px rgba(255,140,40,0.7)`, transform: `scale(${p * (1 + fl * 0.08)}) rotateY(${r * 180}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {r < 0.5 ? (
              <Img src={logo(n)} style={{ width: 120, height: 120 }} />
            ) : (
              <div style={{ transform: "rotateY(180deg)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <Img src={logo(n)} style={{ width: 90, height: 90, filter: "brightness(0) invert(1)", opacity: 0.9 }} />
                <Img src={ref("ferris.png")} style={{ width: 110 }} />
              </div>
            )}
          </div>
        );
      })}
    </Abs>
  );
};
const RustBadge: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const x = useDetailX();
  if (t > CUTS[0] + 0.3) return null;
  const p = sp(0.5, 200, 12);
  const out = ease(t, CUTS[0] - 0.05, 0.3);
  return (
    <Abs style={{ left: x, top: DTOP + 40, width: DW, height: 460, transform: `scale(${p * (1 - out)})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 330, height: 330, transform: `rotate(${t * 40}deg)`, filter: "drop-shadow(0 0 40px rgba(255,140,40,0.8))" }}>
        <Img src={logo("rust")} style={{ width: 330, height: 330, filter: "brightness(0) invert(1)" }} />
      </div>
      <div style={{ marginTop: 18, height: 26, width: 520, borderRadius: 13, background: "rgba(0,0,0,0.45)", overflow: "hidden", border: "3px solid rgba(255,255,255,0.4)" }}>
        <div style={{ height: "100%", width: `${100 * ease(t, 0, 3.6, Easing.inOut(Easing.quad))}%`, background: `linear-gradient(90deg, ${RUST}, #FFC15E)` }} />
      </div>
    </Abs>
  );
};

// ---------- BLOQUE 2: Discord, GitHub, Bun ----------
const DiscordNews: React.FC = () => (
  <Main from={T.discord - 0.1} to={T.github0 - 0.15} title="discord.app → rust" icon="discord" enter="left" bodyBg="#fff">
    <Img src={ref("shot-discord-news.png")} style={{ width: BW, position: "absolute", top: 0, left: 0 }} />
  </Main>
);
const RamGauge: React.FC = () => {
  const { t } = useT();
  const k = ease(t, T.r300 - 0.4, 0.7, Easing.inOut(Easing.cubic));
  const mb = Math.round(1100 - (1100 - 290) * k);
  return (
    <Detail from={T.rust1 - 0.15} to={T.github0 - 0.15} title="RAM" icon="discord">
      <Pic src={logo("electron")} at={T.rust1} x={40} y={30} w={130} />
      <BigX at={T.rust1 + 0.25} s={150} x={30} y={20} />
      <Pic src={ref("ferris.png")} at={T.giga} x={490} y={30} w={170} glow="rgba(255,140,40,0.9)" />
      <Abs style={{ left: 40, top: 210, width: IW - 80 }}>
        <div style={{ height: 70, borderRadius: 16, background: "rgba(255,255,255,0.1)", overflow: "hidden", border: "3px solid rgba(255,255,255,0.3)" }}>
          <div style={{ height: "100%", width: `${(mb / 1100) * 100}%`, background: k > 0.6 ? `linear-gradient(90deg, ${GREEN}, #9BFFB8)` : `linear-gradient(90deg, ${RED}, #FF8A80)` }} />
        </div>
        <div style={{ marginTop: 20, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: k > 0.6 ? GREEN : "#FF8A80", textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>{mb >= 1000 ? "+1 GB" : `${mb} MB`}</div>
      </Abs>
    </Detail>
  );
};
const CopilotBlog: React.FC = () => (
  <Main from={T.github0 - 0.15} to={T.bun0 - 0.12} title="github.blog" icon="github" enter="right" bodyBg="#0d1117">
    <Img src={ref("shot-copilot-blog.png")} style={{ width: BW, position: "absolute", top: 0, left: 0 }} />
  </Main>
);
const Files: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.github0} to={T.bun0 - 0.12} title="copilot-runtime/" icon="githubcopilot">
      {Array.from({ length: 12 }).map((_, i) => {
        const at = T.motor + i * 0.1;
        const r = ease(t, at, 0.25);
        const col = i % 4;
        const row = Math.floor(i / 4);
        return (
          <div key={i} style={{ position: "absolute", left: 30 + col * 160, top: 26 + row * 128, width: 130, height: 110, borderRadius: 12, background: r > 0.5 ? RUST : "#3178C6", transform: `rotateY(${r * 180}deg) translateY(${Math.sin(t * 3 + i) * 4}px)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(0,0,0,0.4)" }}>
            <div style={{ transform: r > 0.5 ? "rotateY(180deg)" : undefined, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff" }}>{r > 0.5 ? ".rs" : ".ts"}</div>
          </div>
        );
      })}
    </Detail>
  );
};
const BunBlog: React.FC = () => (
  <Main from={T.bun0 - 0.12} to={T.porQue0 - 0.12} title="bun.com/blog" bodyBg="#0b0b0e" enter="drop">
    <Img src={ref("shot-bun-blog.png")} style={{ width: BW, position: "absolute", top: 20, left: 0 }} />
    <Pic src={ref("bun-logo.svg")} at={T.bun0 + 0.1} x={80} y={190} w={200} />
    <Pic src={ref("ferris.png")} at={T.rust2} x={600} y={210} w={240} glow="rgba(255,140,40,0.8)" />
  </Main>
);
const BunSwap: React.FC = () => {
  const { t } = useT();
  const zigOut = ease(t, T.rust2 - 0.1, 0.35, Easing.in(Easing.cubic));
  return (
    <Detail from={T.bun0} to={T.porQue0 - 0.12} title="bun: zig → rust" icon="bun" bodyBg="#FBF0DF">
      <Pic src={logo("bun")} at={T.bun0} x={IW / 2 - 110} y={20} w={220} />
      <Pic src={logo("nodedotjs")} at={T.node - 0.05} x={30} y={60} w={150} until={T.zig - 0.1} />
      {t > T.node ? <div style={{ position: "absolute", left: 200, top: 120, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, opacity: ease(t, T.node, 0.2) * (1 - ease(t, T.zig - 0.1, 0.2)) }}>VS</div> : null}
      {t > T.zig - 0.05 && zigOut < 1 ? <Pic src={logo("zig")} at={T.zig - 0.05} x={120} y={270 + zigOut * 400} w={150} style={{ opacity: 1 - zigOut }} /> : null}
      <Pic src={logo("rust")} at={T.rust2} x={430} y={250} w={170} />
      {t > T.zig + 0.1 ? (
        <svg style={{ position: "absolute", left: 280, top: 300 }} width={140} height={60} viewBox="0 0 140 60">
          <path d={`M5 30 L${5 + 120 * ease(t, T.zig + 0.1, 0.3)} 30`} stroke={RUST} strokeWidth={10} strokeLinecap="round" />
          {t > T.zig + 0.35 ? <path d="M100 10 L128 30 L100 50" stroke={RUST} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </svg>
      ) : null}
    </Detail>
  );
};

// ---------- BLOQUE 2b: ¿por qué todos a la vez? ----------
const Question: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.porQue0, 240, 12);
  return (
    <Main from={T.porQue0 - 0.1} to={T.lo - 0.12} title="¿por qué?" bodyBg="#1a0f2e">
      <Center>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: "#FFC15E", transform: `scale(${p}) rotate(${Math.sin(t * 3) * 6}deg)`, textShadow: "0 0 50px rgba(255,170,60,0.8), 0 12px 0 rgba(0,0,0,0.35)" }}>?</div>
      </Center>
      {["discord", "github", "bun", "githubcopilot", "electron"].map((n, i) => {
        const a = t * 1.4 + (i / 5) * Math.PI * 2;
        const pin = sp(T.todos + i * 0.06, 220, 13);
        return <Img key={n} src={logo(n)} style={{ position: "absolute", left: BW / 2 - 50 + Math.cos(a) * 340 * pin, top: BH / 2 - 50 + Math.sin(a) * 140 * pin, width: 100, height: 100, background: "#fff", borderRadius: 24, padding: 12, transform: `scale(${pin})`, boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }} />;
      })}
    </Main>
  );
};
const Speed: React.FC = () => {
  const { t } = useT();
  const k = ease(t, T.rapido - 0.2, 0.5, Easing.out(Easing.back(1.6)));
  const ang = -120 + 210 * k + Math.sin(t * 30) * 2 * k;
  return (
    <Detail from={T.rapido - 0.35} to={T.lo - 0.12} title="¿más rápido?" bodyBg="#20123a">
      <svg style={{ position: "absolute", left: IW / 2 - 200, top: 30 }} width={400} height={330} viewBox="0 0 400 330">
        <path d="M40 270 A160 160 0 1 1 360 270" stroke="rgba(255,255,255,0.18)" strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M40 270 A160 160 0 1 1 360 270" stroke={EMBER} strokeWidth={34} fill="none" strokeLinecap="round" strokeDasharray={`${700 * k} 900`} />
        <g transform={`rotate(${ang} 200 200)`}>
          <path d="M200 200 L200 70" stroke={CREAM} strokeWidth={12} strokeLinecap="round" />
        </g>
        <circle cx={200} cy={200} r={22} fill={CREAM} />
      </svg>
      <BigX at={T.pero0 + 0.1} s={300} x={IW / 2 - 150} y={60} />
      <Stamp at={T.pero0 + 0.25} style={{ left: 150, top: 330 }} size={50}>NO ES ESO</Stamp>
    </Detail>
  );
};

// ---------- BLOQUE 3: re-gancho ----------
const PrWin: React.FC = () => {
  const { t } = useT();
  const n = count(t, T.millon - 0.3, 1.0, 1008257);
  return (
    <Main from={T.lo - 0.1} to={T.entonces - 0.12} title="oven-sh/bun · PR #30412" icon="github" bodyBg="#0d1117" enter="drop">
      <Img src={ref("shot-bun-pr.png")} style={{ width: BW, position: "absolute", top: 0, left: 0 }} />
      <Abs style={{ left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 30, alignItems: "baseline" }}>
        <div style={{ opacity: n > 0 ? 1 : 0, fontFamily: MONO, fontWeight: 800, fontSize: 108, color: "#3FB950", textShadow: "0 0 30px rgba(63,185,80,0.6)" }}>+{fmt(n)}</div>
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 290, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: CREAM, letterSpacing: 4, opacity: ease(t, T.millon, 0.3) }}>LÍNEAS</Abs>
    </Main>
  );
};
const Calendar: React.FC = () => {
  const { t } = useT();
  const d = Math.max(1, Math.min(11, 1 + Math.floor(ease(t, T.once - 0.3, 0.6, Easing.linear) * 10)));
  return (
    <Detail from={T.lo + 0.3} to={T.entonces - 0.12} title="calendario" bodyBg="#2a0b0b">
      <Abs style={{ left: 40, top: 30, width: 270, height: 300, borderRadius: 22, background: CREAM, overflow: "hidden", boxShadow: "0 14px 30px rgba(0,0,0,0.5)", transform: `rotate(-4deg)` }}>
        <div style={{ height: 70, background: RED, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", textAlign: "center", lineHeight: "70px" }}>MAYO</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: INK, textAlign: "center", lineHeight: "220px" }}>{d}</div>
      </Abs>
      <Abs style={{ left: 330, top: 120, fontFamily: SANS, fontWeight: 900, fontSize: 80, color: CREAM, opacity: ease(t, T.once + 0.1, 0.2) }}>DÍAS</Abs>
      {t > T.ninguna - 0.2 ? (
        <Abs style={{ left: 410, top: 230, width: 200, height: 200 }}>
          <svg viewBox="0 0 100 100" width={200} height={200} style={{ transform: `scale(${ease(t, T.ninguna - 0.2, 0.25, Easing.out(Easing.back(2)))})` }}>
            <circle cx="50" cy="30" r="16" fill={CREAM} />
            <path d="M22 92 Q22 52 50 52 Q78 52 78 92 Z" fill={CREAM} />
          </svg>
          <BigX at={T.ninguna + 0.1} s={200} x={0} y={0} />
        </Abs>
      ) : null}
    </Detail>
  );
};

// ---------- BLOQUE 4: 64 Claudes ----------
const Claudes: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const n = Math.round(64 * ease(t, T.n64 - 0.1, 0.9, Easing.out(Easing.quad)));
  return (
    <Main from={T.entonces - 0.1} to={T.github1 - 0.12} title="claude × 64" icon="claude" bodyBg="#F5E8DA">
      {t < T.n64 - 0.1 ? (
        <Center>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: "#D97757", transform: `scale(${sp(T.entonces, 230, 12)})` }}>¿?</div>
        </Center>
      ) : null}
      {Array.from({ length: n }).map((_, i) => {
        const col = i % 16;
        const row = Math.floor(i / 16);
        const p = sp(T.n64 - 0.1 + (i / 64) * 0.9, 300, 14);
        const busy = Math.sin(t * 9 + i * 1.7) > 0.6;
        return (
          <div key={i} style={{ position: "absolute", left: 14 + col * 57, top: 22 + row * 88, width: 50, height: 74, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${p}) translateY(${busy ? -4 : 0}px)` }}>
            <Img src={logo("claude")} style={{ width: 46, height: 46 }} />
            <div style={{ width: 40, height: 14, marginTop: 4, borderRadius: 4, background: busy ? "#D97757" : "#8a6a5a" }} />
          </div>
        );
      })}
      {n >= 64 ? <Stamp at={T.claudes} color="#B4502E" style={{ left: 300, top: 120 }} size={90} rot={-6}>64</Stamp> : null}
    </Main>
  );
};
const CODE = ["fn main() {", "  let buf = Vec::new();", "  let a = &mut buf;", "  let b = &mut buf;", "  a.push(1);", "}"];
const Review: React.FC = () => {
  const { t } = useT();
  const scan = Math.max(0, ((t - T.entonces) / 1.2) % 1);
  return (
    <Detail from={T.entonces + 0.3} to={T.github1 - 0.12} title="review.rs" icon="claude" bodyBg="#15171c">
      {CODE.map((l, i) => {
        const bad = i === 3 && t > T.fallos0 - 0.2;
        return (
          <div key={i} style={{ position: "absolute", left: 24, top: 24 + i * 58, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: bad ? "#fff" : "#C9D1D9", background: bad ? "rgba(232,35,47,0.6)" : "transparent", padding: "2px 8px", borderRadius: 6 }}>
            {l}
          </div>
        );
      })}
      <Abs style={{ left: 380 + Math.sin(t * 2) * 60, top: 20 + scan * 300, width: 150, height: 150 }}>
        <svg viewBox="0 0 100 100" width={150} height={150}>
          <circle cx="40" cy="40" r="26" fill="rgba(255,255,255,0.15)" stroke={CREAM} strokeWidth="8" />
          <path d="M60 60 L88 88" stroke={CREAM} strokeWidth="12" strokeLinecap="round" />
        </svg>
      </Abs>
      <Pic src={logo("claude")} at={T.otros} x={560} y={330} w={90} />
    </Detail>
  );
};
const Copilot800: React.FC = () => {
  const { t } = useT();
  const n = count(t, T.n800 - 0.4, 0.9, 800000);
  return (
    <Main from={T.github1 - 0.1} to={T.vale - 0.12} title="github copilot" icon="githubcopilot" bodyBg="#0d1117" enter="right">
      <Pic src={logo("githubcopilot")} at={T.github1} x={60} y={70} w={220} style={{ background: "#fff", borderRadius: 40, padding: 24 }} />
      <Abs style={{ left: 330, top: 80, fontFamily: MONO, fontWeight: 800, fontSize: 110, color: "#3FB950", textShadow: "0 0 30px rgba(63,185,80,0.6)", opacity: ease(t, T.n800 - 0.4, 0.2) }}>{fmt(n)}</Abs>
      <Abs style={{ left: 340, top: 230, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM, letterSpacing: 4, opacity: ease(t, T.n800, 0.3) }}>LÍNEAS</Abs>
    </Main>
  );
};
const Pages: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.github1 + 0.1} to={T.vale - 0.12} title="*.rs" bodyBg="#1b1f26">
      {Array.from({ length: 10 }).map((_, i) => {
        const at = T.github1 + 0.2 + i * 0.22;
        const p = ease(t, at, 0.3, Easing.out(Easing.back(1.4)));
        if (t < at) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 180 + (rnd(i) - 0.5) * 120, top: 330 - i * 26 - (1 - p) * 300, width: 320, height: 90, borderRadius: 10, background: i % 2 ? CREAM : "#FFE2C4", transform: `rotate(${(rnd(i + 5) - 0.5) * 14}deg)`, boxShadow: "0 6px 14px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", paddingLeft: 20, gap: 10 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ height: 10, width: 60 + rnd(i * 3 + k) * 140, borderRadius: 5, background: k === 0 ? RUST : "#9a8a7a", position: "absolute", left: 20, top: 18 + k * 22 }} />
            ))}
          </div>
        );
      })}
    </Detail>
  );
};

// ---------- BLOQUE 4b: ¿por qué Rust? ----------
const Langs: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Main from={T.vale - 0.1} to={T.porque - 0.12} title="¿por qué rust?" bodyBg="#0b2a33">
      <Center>
        <div style={{ width: 220, height: 220, transform: `scale(${sp(T.vale, 250, 12)}) rotate(${t * 30}deg)`, filter: "drop-shadow(0 0 30px rgba(255,140,40,0.9))" }}>
          <Img src={logo("rust")} style={{ width: 220, height: 220 }} />
        </div>
      </Center>
      {["cplusplus", "go", "zig", "javascript", "typescript"].map((n, i) => {
        const a = -t * 1.2 + (i / 5) * Math.PI * 2;
        const pin = sp(T.otro + i * 0.06, 220, 13);
        return <Img key={n} src={logo(n)} style={{ position: "absolute", left: BW / 2 - 45 + Math.cos(a) * 360 * pin, top: BH / 2 - 45 + Math.sin(a) * 135 * pin, width: 90, height: 90, background: "#fff", borderRadius: 22, padding: 10, transform: `scale(${pin})`, boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }} />;
      })}
    </Main>
  );
};

// ---------- BLOQUE 5: respuesta ----------
const Donut: React.FC = () => {
  const { t } = useT();
  const k = ease(t, T.n70 - 0.3, 0.8, Easing.out(Easing.cubic));
  const pct = Math.round(70 * k);
  const C = 2 * Math.PI * 120;
  return (
    <Main from={T.porque - 0.1} to={T.antes1 - 0.12} title="fallos graves de seguridad" bodyBg="#0b2a33" enter="drop">
      <svg style={{ position: "absolute", left: 60, top: 40 }} width={300} height={300} viewBox="0 0 300 300">
        <circle cx={150} cy={150} r={120} stroke="rgba(255,255,255,0.15)" strokeWidth={48} fill="none" />
        <circle cx={150} cy={150} r={120} stroke={RED} strokeWidth={48} fill="none" strokeDasharray={`${C * 0.7 * k} ${C}`} transform="rotate(-90 150 150)" strokeLinecap="butt" />
        <text x={150} y={172} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={70} fill={CREAM}>{pct}%</text>
      </svg>
      {/* chip de memoria con grietas */}
      <Abs style={{ left: 440, top: 90, width: 420, height: 200, opacity: ease(t, T.memoria - 0.3, 0.3), transform: `scale(${0.8 + 0.2 * ease(t, T.memoria - 0.3, 0.3)})` }}>
        <div style={{ width: 420, height: 160, borderRadius: 14, background: "linear-gradient(180deg, #1f7a4a, #11533a)", border: "4px solid #0a2a1e", position: "relative", boxShadow: "0 10px 26px rgba(0,0,0,0.5)" }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 24 + i * 98, top: 30, width: 76, height: 70, background: "#111", borderRadius: 6 }} />
          ))}
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={420} height={160}>
            <path d="M120 0 L150 60 L130 90 L170 160" stroke={RED} strokeWidth={8} fill="none" />
            <path d="M290 0 L270 50 L310 100 L285 160" stroke={RED} strokeWidth={8} fill="none" />
          </svg>
        </div>
        <div style={{ display: "flex", gap: 6, marginLeft: 20, marginTop: -4 }}>
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} style={{ width: 18, height: 30, background: "#E8B44A" }} />
          ))}
        </div>
      </Abs>
      <Stamp at={T.memoria} style={{ left: 470, top: 300 }} size={46} rot={-4}>MEMORIA</Stamp>
    </Main>
  );
};
const Compiler: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const bugX = 40 + ease(t, T.otro, T.bloquea - T.otro, Easing.linear) * 260 - ease(t, T.bloquea + 0.05, 0.35, Easing.out(Easing.back(2))) * 60;
  return (
    <Detail from={T.otro - 0.1} to={T.antes1 - 0.12} title="cargo build" icon="rust" bodyBg="#111317">
      {/* bicho que intenta pasar */}
      <Abs style={{ left: bugX, top: 70, width: 140, height: 140, transform: `rotate(${Math.sin(t * 20) * 10}deg)` }}>
        <svg viewBox="0 0 100 100" width={140} height={140}>
          {[-1, 1].map((s) =>
            [30, 50, 70].map((y) => <path key={`${s}${y}`} d={`M50 ${y} L${50 + s * 42} ${y - 10}`} stroke="#2a1a10" strokeWidth={6} strokeLinecap="round" />),
          )}
          <ellipse cx="50" cy="52" rx="24" ry="30" fill={RED} stroke="#2a1a10" strokeWidth={5} />
          <circle cx="50" cy="20" r="13" fill="#2a1a10" />
        </svg>
      </Abs>
      {/* muro de Ferris */}
      <Abs style={{ left: 400, top: 20, width: 32, height: 260, borderRadius: 8, background: `linear-gradient(180deg, ${RUST}, #8a2a00)`, transform: `scaleY(${sp(T.bloquea - 0.1, 300, 12)})`, transformOrigin: "50% 100%", boxShadow: "0 0 30px rgba(255,120,30,0.7)" }} />
      <Pic src={ref("ferris.png")} at={T.bloquea - 0.1} x={450} y={90} w={210} />
      <Abs style={{ left: 20, top: 300, right: 20, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#FF6B6B", opacity: ease(t, T.bloquea + 0.2, 0.2) }}>
        error[E0499]: dos préstamos mutables
      </Abs>
      {t > T.arranque - 0.3 ? (
        <Abs style={{ left: IW / 2 - 50, top: 350, width: 100, height: 70, transform: `scale(${sp(T.arranque - 0.3, 260, 12)})` }}>
          <svg viewBox="0 0 100 70" width={100} height={70}>
            <rect x={4} y={4} width={92} height={62} rx={14} fill="rgba(255,255,255,0.12)" stroke="#888" strokeWidth={4} />
            <path d="M40 18 L66 35 L40 52 Z" fill="#888" />
            <path d="M10 60 L90 10" stroke={RED} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </Abs>
      ) : null}
    </Detail>
  );
};
const YearsWeeks: React.FC = () => {
  const { t } = useT();
  const sw = ease(t, T.semanas - 0.25, 0.3);
  const pages = Array.from({ length: 8 });
  return (
    <Main from={T.antes1 - 0.1} to={T.tu - 0.12} title="antes vs ahora" bodyBg="#2b1636" enter="left">
      {/* izquierda: años (hojas que caen) */}
      <Abs style={{ left: 40, top: 30, width: 400, height: 330, opacity: 1 - sw * 0.6 }}>
        {pages.map((_, i) => {
          const at = T.antes1 + 0.3 + i * 0.18;
          const f = ease(t, at, 0.6, Easing.in(Easing.quad));
          return (
            <div key={i} style={{ position: "absolute", left: 60 + (rnd(i) - 0.5) * 60 + f * (rnd(i + 1) - 0.5) * 300, top: 20 + f * 400, width: 260, height: 200, borderRadius: 14, background: CREAM, transform: `rotate(${f * (rnd(i + 2) - 0.5) * 120}deg)`, opacity: t < at ? 1 : 1 - f, boxShadow: "0 8px 18px rgba(0,0,0,0.4)", fontFamily: SANS, fontWeight: 900, fontSize: 60, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {2016 + i}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#FF8A80", opacity: ease(t, T.anos - 0.1, 0.2) }}>AÑOS</div>
      </Abs>
      {/* derecha: semanas con IA */}
      <Abs style={{ left: 500, top: 50, width: 400, height: 300, opacity: sw, transform: `scale(${0.7 + 0.3 * sw})` }}>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 10 }}>
          {["claude", "githubcopilot"].map((n) => (
            <Img key={n} src={logo(n)} style={{ width: 110, height: 110, background: "#fff", borderRadius: 26, padding: 14 }} />
          ))}
        </div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 72, color: GREEN, marginTop: 40, textShadow: "0 0 26px rgba(43,212,107,0.6)" }}>SEMANAS</div>
      </Abs>
    </Main>
  );
};
const LadybirdCard: React.FC = () => (
  <Detail from={T.antes1 + 0.3} to={T.tu - 0.12} title="ladybird.org" bodyBg="#0b0b0e" enter="right">
    <Img src={ref("shot-ladybird.png")} style={{ width: IW, position: "absolute", top: 0, left: 0 }} />
  </Detail>
);
const Comment: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Main from={T.tu - 0.1} to={T.sigueme - 0.15} title="comentarios" bodyBg="#1e0e2a" enter="drop">
      <Abs style={{ left: 80, top: 60, width: 780, transform: `scale(${sp(T.tu, 240, 13)})` }}>
        <div style={{ background: CREAM, borderRadius: 34, padding: "34px 40px", display: "flex", alignItems: "center", gap: 30, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
          <Img src={ref("ferris.png")} style={{ width: 200 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1.05 }}>¿Aprenderías Rust?</div>
        </div>
      </Abs>
      {t > T.comentarios ? (
        <Abs style={{ left: 400, top: 250, display: "flex", gap: 20 }}>
          {["Sí", "No", "Ya lo uso"].map((s, i) => (
            <div key={s} style={{ transform: `scale(${sp(T.comentarios + i * 0.12, 260, 12)})`, background: i === 0 ? GREEN : i === 1 ? RED : RUST, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 36, borderRadius: 40, padding: "10px 26px" }}>{s}</div>
          ))}
        </Abs>
      ) : null}
    </Main>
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

// ---------- subtítulos ----------
const KEY = new Set(["rust", "casualidad", "discord", "giga", "300", "github", "copilot", "bun", "zig", "todos", "rapido", "eso", "locura", "millon", "once", "ninguna", "quien", "64", "claudes", "fallos", "800", "lenguaje", "70", "memoria", "bloquea", "anos", "semanas", "sigueme"].map(norm));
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
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  return (
    <Abs style={{ top: 1325, left: dx, width: DW, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 10, background: CREAM, borderRadius: 18, border: `4px solid ${INK}`, boxShadow: `0 6px 0 ${INK}`, padding: "6px 16px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1, color: !said ? "#a99" : key ? "#fff" : INK, background: said && key ? RUST : "transparent", borderRadius: 10, padding: "0 8px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};
const Brand: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 200, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: CREAM, background: "rgba(0,0,0,0.35)", borderRadius: 20, padding: "6px 22px", border: `2px solid ${RUST}` }}>noticiasde.ia</div>
  </Abs>
);

export const RustReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.r300, T.pero0 + 0.1, T.locura, T.millon, T.ninguna + 0.1, T.claudes, T.bloquea].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 16 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.5}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#2A0E0A", overflow: "hidden" }}>
      <Forge />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookGrid />
        <RustBadge />
        <DiscordNews />
        <RamGauge />
        <CopilotBlog />
        <Files />
        <BunBlog />
        <BunSwap />
        <Question />
        <Speed />
        <PrWin />
        <Calendar />
        <Claudes />
        <Review />
        <Copilot800 />
        <Pages />
        <Langs />
        <Donut />
        <Compiler />
        <YearsWeeks />
        <LadybirdCard />
        <Comment />
        <Outro />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(20,5,0,0.55))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,200,140,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/todo-a-rust.wav")} />
    </AbsoluteFill>
  );
};
