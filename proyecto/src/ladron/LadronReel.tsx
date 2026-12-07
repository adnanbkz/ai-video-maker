// Vídeo: lo primero que hace un ladrón es poner el modo avión, y 2 ajustes para evitarlo (2026-11-17). ~33 s, voz Marcos.
// Recreación del reel viral Deku4G5iu7x, corregido: la versión del original (selfie + ubicación por mensaje) falla en modo
// avión; aquí van las dos defensas que funcionan. Mundo visual: iPhone dibujado con Centro de control, mapa de Buscar,
// Ajustes y la app Atajos recreados paso a paso, capturas reales de Xataka Móvil y Applesfera.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../ladron.timing.json";
import envJson from "../ladron.env.json";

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
const img = (f: string) => staticFile(`ladron/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
const ORANGE = "#FF9F0A";
const BLUE = "#0A84FF";

export const T = {
  ladron: A("ladron"),
  avion0: A("avion", 0),
  asi: A("asi"),
  buscar: A("buscar"),
  ya: A("ya"),
  pero: A("pero"),
  dos: A("dos"),
  uno: A("uno"),
  ajustes1: A("ajustes", 1),
  face: A("face"),
  desactiva: A("desactiva"),
  centro: A("centro"),
  sin: A("sin", 0),
  cara: A("cara"),
  tocar: A("tocar"),
  y_si: A("si"),
  quitan: A("quitan"),
  abre: A("abre"),
  atajos: A("atajos"),
  auto: A("automatizacion"),
  elige: A("elige"),
  avion2: A("avion", 2),
  cuando: A("cuando"),
  desactive: A("desactive"),
  bloquee: A("bloquee"),
  ejecuta: A("sin", 1),
  guardalo: A("guardalo"),
  sigueme: A("sigueme"),
};
const CUTS = [T.asi - 0.25, T.uno - 0.25, T.y_si - 0.4, T.cuando - 0.25, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#3a1420", b: "#1c0a10", c: "#080305", glow: "rgba(229,36,59,0.30)", warm: "rgba(255,159,10,0.16)" }, // calle de noche
  { a: "#163a5c", b: "#0b1d30", c: "#040a12", glow: "rgba(10,132,255,0.30)", warm: "rgba(229,36,59,0.16)" }, // mapa
  { a: "#2e3240", b: "#171a22", c: "#08090c", glow: "rgba(200,210,230,0.24)", warm: "rgba(23,178,106,0.18)" }, // ajustes
  { a: "#3b1d5e", b: "#1d0e30", c: "#0a0512", glow: "rgba(191,90,242,0.30)", warm: "rgba(10,132,255,0.20)" }, // atajos
  { a: "#14465a", b: "#0a232d", c: "#030c10", glow: "rgba(20,211,214,0.30)", warm: "rgba(255,159,10,0.18)" }, // automatización
  { a: "#2b3a6e", b: "#161f40", c: "#0a0f22", glow: "rgba(20,211,214,0.30)", warm: "rgba(242,179,61,0.22)" }, // cierre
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
const GLYPHS = ["◯", "▢", "+", "×", "◇", "△", "▭", "○", "□", "◦", "▯", "◻"];
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d14" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {/* símbolos de código desenfocados que suben como el vapor de un café */}
      {Array.from({ length: 16 }).map((_, i) => {
        const y = ((rnd(i + 40) * 2200 - t * 26 * (1 + (i % 3) * 0.5)) % 2200 + 2200) % 2200 - 150;
        const sz = 70 + rnd(i) * 120;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 60 + Math.sin(t * 0.6 + i) * 40,
              top: y,
              fontFamily: SANS,
              fontWeight: 300,
              fontSize: sz,
              color: i % 4 === 0 ? "rgba(255,190,120,0.55)" : "rgba(255,255,255,0.35)",
              filter: `blur(${5 + (i % 4) * 3}px)`,
              opacity: 0.55,
              transform: `rotate(${Math.sin(t * 0.4 + i) * 10}deg)`,
            }}
          >
            {GLYPHS[i % GLYPHS.length]}
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
  if (t < at - 0.02 || t >= until) return null;
  const tr =
    from === "up"
      ? `translateY(${(1 - p) * 160}px)`
      : from === "left"
        ? `translateX(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)`
        : from === "right"
          ? `translateX(${(1 - p) * 260}px) rotate(${(1 - p) * 6}deg)`
          : `scale(${0.6 + 0.4 * p})`;
  return (
    <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>
      {children}
    </Abs>
  );
};
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; style?: React.CSSProperties; bodyBg?: string }> = ({ title, w, h, children, accent = TEAL, dark, style, bodyBg }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: dark ? "#141824" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", background: dark ? "#1d2232" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: dark ? "#cfd6e4" : INK, whiteSpace: "nowrap", overflow: "hidden", marginLeft: 8 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.92)", ...style }}>
      {text}
    </div>
  );
};
const Check: React.FC<{ s: number; at: number; style?: React.CSSProperties }> = ({ s, at, style }) => {
  const { t } = useT();
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2.5)));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", width: s, height: s, borderRadius: s, background: GREEN, border: "6px solid #fff", transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.4)", ...style }}>
      <svg width={s * 0.55} height={s * 0.55} viewBox="0 0 20 20">
        <path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
const Shot: React.FC<{ src: string; w: number; h: number; y0?: number; y1?: number; from: number; dur: number; srcW?: number }> = ({ src, w, h, y0 = 0, y1 = 0, from, dur, srcW = 1520 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.cubic));
  const k = w / srcW;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#fff" }}>
      <Img src={img(src)} style={{ position: "absolute", left: 0, top: -(y0 + (y1 - y0) * p) * k, width: w }} />
    </div>
  );
};


// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.guardalo - 0.2, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.asi, g: "explain" },
  { at: T.ya, g: "shrug" },
  { at: T.dos, g: "point" },
  { at: T.uno, g: "explain" },
  { at: T.desactiva, g: "point" },
  { at: T.tocar, g: "cheer" },
  { at: T.y_si, g: "shrug" },
  { at: T.abre, g: "explain" },
  { at: T.cuando, g: "point" },
  { at: T.ejecuta, g: "cheer" },
  { at: T.guardalo, g: "point" },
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
  const hops = [T.avion0, T.ejecuta];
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
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- escenario: zona libre al lado contrario de la mascota ----------
const SW = 730; // ancho del escenario
const useStageX = () => {
  const { t } = useT();
  // se desliza con la mascota (sin saltos)
  let x = 300;
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const target = s.side === "L" ? 300 : 50;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};


// ---------- iPhone dibujado ----------
const Phone: React.FC<{ w?: number; h?: number; bg?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w = 430, h = 820, bg = "#f2f2f7", children, style }) => (
  <div style={{ width: w, height: h, borderRadius: 66, background: "#0c0d10", padding: 14, boxShadow: "0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 3px #3a3d46", position: "relative", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 54, background: bg, overflow: "hidden", position: "relative" }}>
      {children}
      <div style={{ position: "absolute", left: "50%", top: 14, width: 120, height: 34, marginLeft: -60, borderRadius: 18, background: "#000" }} />
    </div>
  </div>
);
const Plane: React.FC<{ s: number; c?: string }> = ({ s, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill={c} />
  </svg>
);
const Tile: React.FC<{ on: boolean; color: string; children: React.ReactNode; s?: number }> = ({ on, color, children, s = 120 }) => (
  <div style={{ width: s, height: s, borderRadius: s / 2, background: on ? color : "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? `0 0 30px ${color}` : undefined }}>{children}</div>
);
const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 92, height: 56, borderRadius: 28, background: on > 0.5 ? "#34C759" : "#d1d1d6", position: "relative", flexShrink: 0 }}>
    <div style={{ position: "absolute", top: 4, left: 4 + 36 * on, width: 48, height: 48, borderRadius: 24, background: "#fff", boxShadow: "0 3px 6px rgba(0,0,0,0.25)" }} />
  </div>
);
const Row: React.FC<{ label: string; hi?: number; right?: React.ReactNode; icon?: string; ic?: string }> = ({ label, hi = 0, right, icon, ic = "#8e8e93" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "0 22px", height: 84, background: `rgba(10,132,255,${0.18 * hi})`, borderBottom: "2px solid #e5e5ea" }}>
    {icon ? <div style={{ width: 46, height: 46, borderRadius: 12, background: ic, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 26, flexShrink: 0 }}>{icon}</div> : null}
    <div style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#111", whiteSpace: "nowrap", overflow: "hidden" }}>{label}</div>
    {right ?? <div style={{ fontFamily: SANS, fontSize: 34, color: "#c7c7cc" }}>›</div>}
  </div>
);
const Tap: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const { t } = useT();
  const p = (t - at) / 0.5;
  if (p < 0 || p > 1) return null;
  return <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 40, border: "6px solid rgba(255,255,255,0.9)", transform: `scale(${0.5 + p})`, opacity: 1 - p }} />;
};

// ===== GANCHO: Centro de control sobre la foto del ladrón; alguien pulsa el modo avión =====
const ControlCenter: React.FC<{ planeOn: boolean; dim?: number }> = ({ planeOn, dim = 0 }) => (
  <div style={{ position: "absolute", left: 55, top: 110, width: 292, padding: 18, borderRadius: 40, background: "rgba(40,40,46,0.72)", display: "grid", gridTemplateColumns: "repeat(2, 120px)", gap: 16, opacity: 1 - dim }}>
    <Tile on={planeOn} color={ORANGE}><Plane s={60} /></Tile>
    <Tile on={!planeOn} color={GREEN}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>((·))</div></Tile>
    <Tile on={!planeOn} color={BLUE}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>⌔</div></Tile>
    <Tile on={!planeOn} color={BLUE}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>ᛒ</div></Tile>
  </div>
);
const HookScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const on = t >= T.avion0;
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx + (SW - 430) / 2} y={390}>
      <Phone bg="#222">
        <Img src={img("ladron_foto.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "blur(5px) brightness(0.75)" }} />
        <ControlCenter planeOn={on} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: on ? ORANGE : "rgba(255,255,255,0.8)" }}>{on ? "Modo avión: sí" : "Modo avión: no"}</div>
        <Tap at={T.avion0 - 0.15} x={55 + 18 + 60} y={110 + 18 + 60} />
      </Phone>
    </Pop>
  );
};

// ===== BLOQUE 2: Buscar pierde el móvil; "dos ajustes" =====
const MapScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const lost = ease(t, T.buscar + 0.1, 0.5);
  const pulse = (t * 1.3) % 1;
  return (
    <Pop at={CUTS[0]} until={T.pero - 0.2} x={sx} y={400} from="up">
      <Card title="Buscar" w={SW} h={680} accent={GREEN}>
        <div style={{ position: "absolute", inset: 0, background: "#e9eef1" }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: -200, top: 40 + i * 75, width: 1200, height: i % 3 === 0 ? 18 : 9, background: "#fff", transform: `rotate(${-14 + (i % 2) * 4}deg)` }} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={`v${i}`} style={{ position: "absolute", top: -100, left: 40 + i * 130, width: i % 2 ? 10 : 16, height: 900, background: "#fff", transform: "rotate(12deg)" }} />
          ))}
          <div style={{ position: "absolute", left: 60, top: 380, width: 200, height: 140, borderRadius: 30, background: "#c8e6c0" }} />
          <div style={{ position: "absolute", left: 470, top: 60, width: 180, height: 120, borderRadius: 30, background: "#cfe3f5" }} />
          <div style={{ position: "absolute", left: SW / 2 - 140, top: 220, width: 280, height: 280, borderRadius: 140, background: `rgba(10,132,255,${0.25 * (1 - pulse) * (1 - lost)})`, transform: `scale(${0.4 + pulse * 0.8})` }} />
          <div style={{ position: "absolute", left: SW / 2 - 40, top: 320, width: 80, height: 80, borderRadius: 40, background: lost > 0.5 ? "#8e8e93" : BLUE, border: "8px solid #fff", boxShadow: "0 6px 16px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>{lost > 0.5 ? "?" : ""}</div>
          {t > T.ya - 0.1 ? (
            <div style={{ position: "absolute", left: SW / 2 - 190, top: 440, width: 380, padding: "14px 0", borderRadius: 40, background: RED, color: "#fff", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, transform: `scale(${ease(t, T.ya - 0.1, 0.2, Easing.out(Easing.back(2)))})` }}>Sin ubicación</div>
          ) : null}
        </div>
      </Card>
    </Pop>
  );
};
const DosScene: React.FC = () => {
  const sx = useStageX();
  return (
    <Pop at={T.pero - 0.2} until={CUTS[1] - 0.05} x={sx} y={420} from="right">
      <div style={{ position: "relative" }}>
        <Card title="applesfera.com" w={SW} h={600} accent={BLUE}>
          <Shot src="applesfera_top.png" w={SW} h={534} y0={0} y1={150} from={T.pero} dur={2} />
        </Card>
        <Stamp at={T.dos - 0.05} text="2 AJUSTES" size={70} rot={-7} color={GREEN} style={{ left: 190, top: 540 }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 3: ajuste 1, Centro de control fuera de la pantalla bloqueada =====
const SettingsScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sub = ease(t, T.desactiva - 0.55, 0.35, Easing.inOut(Easing.cubic));
  const off = ease(t, T.centro, 0.25);
  return (
    <Pop at={CUTS[1]} until={T.sin - 0.2} x={sx + (SW - 430) / 2} y={390}>
      <Phone>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-sub * 100}%)` }}>
          <div style={{ padding: "70px 22px 16px", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#111" }}>Ajustes</div>
          <div style={{ background: "#fff" }}>
            <Row label="General" icon="⚙" />
            <Row label="Accesibilidad" icon="◎" ic={BLUE} />
            <Row label="Pantalla" icon="▣" ic="#32ADE6" />
            <Row label="Face ID y código" icon="☺" ic={GREEN} hi={ease(t, T.face - 0.1, 0.2)} />
            <Row label="Privacidad" icon="✋︎" ic={BLUE} />
            <Row label="Batería" icon="▮" ic="#34C759" />
          </div>
          <Tap at={T.face + 0.2} x={180} y={70 + 80 + 3 * 84 + 42} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - sub) * 100}%)` }}>
          <div style={{ padding: "70px 22px 10px", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#111" }}>Face ID y código</div>
          <div style={{ padding: "16px 22px 10px", fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#6c6c70", lineHeight: 1.25 }}>PERMITIR ACCESO CON EL IPHONE BLOQUEADO</div>
          <div style={{ background: "#fff" }}>
            <Row label="Notificaciones" right={<Toggle on={1} />} />
            <Row label="Centro de control" right={<Toggle on={1 - off} />} hi={t > T.centro - 0.3 ? 1 : 0} />
            <Row label="Widgets" right={<Toggle on={1} />} />
            <Row label="Wallet" right={<Toggle on={0} />} />
          </div>
          <Tap at={T.centro - 0.1} x={300} y={70 + 60 + 70 + 84 + 42} />
        </div>
      </Phone>
    </Pop>
  );
};
const LockedScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const no = ease(t, T.tocar - 0.1, 0.25, Easing.out(Easing.back(2)));
  const shake = t > T.cara && t < T.cara + 0.4 ? Math.sin(t * 60) * 10 : 0;
  return (
    <Pop at={T.sin - 0.2} until={CUTS[2] - 0.05} x={sx + (SW - 430) / 2} y={390}>
      <Phone bg="linear-gradient(180deg,#1b2340,#0b0f1d)">
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 110, color: "#fff" }}>23:41</div>
        <div style={{ position: "absolute", left: 131, top: 290, width: 140, height: 140, transform: `translateX(${shake}px)` }}>
          <svg width={140} height={140} viewBox="0 0 40 40">
            <g stroke={t > T.cara ? RED : "#fff"} strokeWidth="2.6" fill="none" strokeLinecap="round">
              <path d="M3 12V7a4 4 0 0 1 4-4h5M28 3h5a4 4 0 0 1 4 4v5M37 28v5a4 4 0 0 1-4 4h-5M12 37H7a4 4 0 0 1-4-4v-5" />
              <path d="M14 15v3M26 15v3M20 15v8h-2M15 28c3 2.5 7 2.5 10 0" />
            </g>
          </svg>
        </div>
        <div style={{ position: "absolute", left: 139, top: 500 }}>
          <div style={{ position: "relative" }}>
            <Tile on={false} color={ORANGE} s={124}><Plane s={62} /></Tile>
            {no > 0 ? (
              <div style={{ position: "absolute", left: -14, top: -14, width: 152, height: 152, borderRadius: 76, border: `10px solid ${RED}`, transform: `scale(${no})` }}>
                <div style={{ position: "absolute", left: 61, top: -6, width: 10, height: 150, background: RED, transform: "rotate(45deg)" }} />
              </div>
            ) : null}
          </div>
        </div>
      </Phone>
    </Pop>
  );
};

// ===== BLOQUE 4: ajuste 2, si te lo quitan desbloqueado: Atajos > Automatización > Modo avión =====
const SnatchScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const go = ease(t, T.quitan + 0.3, 0.5, Easing.in(Easing.cubic));
  return (
    <Pop at={CUTS[2]} until={T.abre - 0.3} x={sx + (SW - 430) / 2} y={390}>
      <div style={{ transform: `translateX(${go * 700}px) rotate(${go * 25}deg)`, filter: go > 0.05 ? `blur(${go * 6}px)` : undefined }}>
        <Phone bg="linear-gradient(160deg,#5e2a84,#1e3a8a)">
          <div style={{ position: "absolute", left: 50, top: 90, display: "grid", gridTemplateColumns: "repeat(4, 64px)", gap: 22 }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} style={{ width: 64, height: 64, borderRadius: 16, background: ["#34C759", "#0A84FF", "#FF9F0A", "#FF375F", "#5E5CE6", "#64D2FF", "#FFD60A", "#BF5AF2"][i % 8] }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>desbloqueado</div>
        </Phone>
      </div>
    </Pop>
  );
};
const ShortcutsIcon: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.23, background: "linear-gradient(135deg,#3a2ccf,#1d1d6b)", position: "relative", boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
    <div style={{ position: "absolute", left: s * 0.22, top: s * 0.16, width: s * 0.5, height: s * 0.4, borderRadius: s * 0.1, background: "#ff4f8b", transform: "rotate(-10deg)" }} />
    <div style={{ position: "absolute", left: s * 0.3, top: s * 0.42, width: s * 0.5, height: s * 0.4, borderRadius: s * 0.1, background: "#3ad1ff", transform: "rotate(-10deg)", opacity: 0.9 }} />
  </div>
);
const AtajosScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const step = t < T.auto - 0.1 ? 0 : t < T.elige - 0.15 ? 1 : 2;
  const z = 1 + 0.12 * Math.max(0, Math.sin(clamp01((t - T.atajos) / 0.5) * Math.PI));
  return (
    <Pop at={T.abre - 0.3} until={CUTS[3] - 0.05} x={sx + (SW - 430) / 2} y={390}>
      <Phone bg={step === 0 ? "linear-gradient(160deg,#21345e,#0e1530)" : "#f2f2f7"}>
        {step === 0 ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
            <div style={{ transform: `scale(${z})` }}>
              <ShortcutsIcon s={190} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>Atajos</div>
          </div>
        ) : step === 1 ? (
          <>
            <div style={{ padding: "70px 22px 16px", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#111" }}>Automatización</div>
            <div style={{ margin: "40px 30px", height: 96, borderRadius: 24, background: BLUE, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>Nueva automatización</div>
            <Tap at={T.auto + 0.35} x={176} y={70 + 60 + 40 + 48 + 30} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 100, background: "#fff", borderTop: "2px solid #e5e5ea", display: "flex", justifyContent: "space-around", alignItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 21 }}>
              <span style={{ color: "#8e8e93" }}>Atajos</span>
              <span style={{ color: BLUE }}>Automatización</span>
              <span style={{ color: "#8e8e93" }}>Galería</span>
            </div>
          </>
        ) : (
          <>
            <div style={{ padding: "70px 22px 16px", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#111" }}>Cuando…</div>
            <div style={{ background: "#fff" }}>
              <Row label="Hora del día" icon="◷" ic={ORANGE} />
              <Row label="Alarma" icon="⏰︎" ic={ORANGE} />
              <Row label="Wi-Fi" icon="⌔" ic={BLUE} />
              <Row label="Modo avión" icon="✈︎" ic={ORANGE} hi={ease(t, T.avion2 - 0.1, 0.2)} />
              <Row label="Batería" icon="▮" ic={GREEN} />
              <Row label="Cargador" icon="⚡︎" ic={GREEN} />
            </div>
            <Tap at={T.avion2 + 0.2} x={180} y={70 + 70 + 3 * 84 + 42} />
          </>
        )}
      </Phone>
    </Pop>
  );
};

// ===== BLOQUE 5: la automatización: quitar modo avión + bloquear pantalla, sin preguntar =====
const Block: React.FC<{ at: number; color: string; icon: string; title: string; sub: string }> = ({ at, color, icon, title, sub }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 240, 15);
  if (t < at - 0.02) return null;
  return (
    <div style={{ margin: "0 18px 18px", borderRadius: 22, background: "#fff", padding: "16px 18px", display: "flex", gap: 14, alignItems: "center", boxShadow: "0 6px 16px rgba(0,0,0,0.08)", transform: `translateY(${(1 - p) * 40}px)`, opacity: clamp01(p * 2) }}>
      <div style={{ width: 54, height: 54, borderRadius: 14, background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, flexShrink: 0 }}>{icon}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25, color: "#111", lineHeight: 1.15 }}>{title}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, color: color, lineHeight: 1.2 }}>{sub}</div>
      </div>
    </div>
  );
};
const BuilderScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const run = ease(t, T.ejecuta, 0.25);
  return (
    <Pop at={CUTS[3]} until={T.guardalo - 0.2} x={sx + (SW - 430) / 2} y={390}>
      <Phone>
        <div style={{ padding: "70px 22px 16px", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#111" }}>Automatización</div>
        <Block at={CUTS[3]} color={ORANGE} icon="✈︎" title="Cuando" sub="Modo avión se activa" />
        <Block at={T.desactive - 0.1} color={ORANGE} icon="✈︎" title="Establecer modo avión" sub="Desactivado" />
        <Block at={T.bloquee - 0.1} color="#5E5CE6" icon="⏻" title="Bloquear pantalla" sub="Ahora" />
        {t > T.ejecuta - 0.3 ? (
          <div style={{ margin: "6px 18px", borderRadius: 22, background: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#111" }}>Ejecutar inmediatamente</div>
            <Toggle on={run} />
          </div>
        ) : null}
      </Phone>
    </Pop>
  );
};
const SaveScene: React.FC = () => {
  const sx = useStageX();
  return (
    <Pop at={T.guardalo - 0.2} until={END - 0.1} x={sx} y={430} from="up">
      <div style={{ position: "relative" }}>
        <Card title="xatakamovil.com" w={SW} h={600} accent={GREEN}>
          <Shot src="xataka_top.png" w={SW} h={534} y0={0} y1={60} from={T.guardalo} dur={1.5} />
        </Card>
        <Stamp at={T.guardalo + 0.05} text="GUÁRDALO" size={70} rot={-7} color={BLUE} style={{ left: 200, top: 540 }} />
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["ladron", "avion", "buscar", "dos", "uno", "face", "id", "codigo", "centro", "control", "bloqueado", "desbloqueado", "atajos", "automatizacion", "desactive", "bloquee", "pantalla", "guardalo"].map(norm));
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
const Captions: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  const pop = i >= 0 ? 0.92 + 0.08 * ease(t, chunks[i][0].start - 0.08, 0.12) : 1;
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 1250, left: sx, width: SW, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? "#FFD84D" : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #0a0d14", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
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

export const LadronReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.avion0, T.tocar].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <MapScene />
        <DosScene />
        <SettingsScene />
        <LockedScene />
        <SnatchScene />
        <AtajosScene />
        <BuilderScene />
        <SaveScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/ladron.wav")} />
    </AbsoluteFill>
  );
};
