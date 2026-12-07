// Vídeo: ¿te espían el iPhone? 4 ajustes para comprobarlo (2026-11-17). ~36 s, voz Marcos The Agent.
// Recreación del reel viral DfO_TPvB7Wr con los menús reales de iOS en español. Mundo visual: iPhone dibujado navegando
// por Ajustes, número gigante por paso, alertas, y la captura real de Apple del Informe de privacidad de las apps.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../espian.timing.json";
import envJson from "../espian.env.json";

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
const img = (f: string) => staticFile(`espian/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
const ORANGE = "#FF9F0A";
const BLUE = "#0A84FF";

export const T = {
  espiando: A("espiando"),
  cuatro0: A("cuatro", 0),
  uno: A("uno"),
  general: A("general"),
  vpn: A("vpn"),
  si0: A("si", 0),
  perfil: A("perfil"),
  mala: A("mala"),
  dos: A("dos"),
  tiempo: A("tiempo"),
  restricciones: A("restricciones"),
  activado: A("activado"),
  alguien: A("alguien", 1),
  tres: A("tres"),
  telefono: A("telefono"),
  desvio: A("desvio"),
  apagado: A("apagado"),
  otro: A("otro"),
  cuatro: A("cuatro", 1),
  privacidad1: A("privacidad", 1),
  informe: A("informe"),
  ahi: A("ahi"),
  micro: A("micro"),
  fotos: A("fotos"),
  ubicacion: A("ubicacion"),
  guardalo: A("guardalo"),
  sigueme: A("sigueme"),
};
const CUTS = [T.uno - 0.25, T.dos - 0.25, T.tres - 0.25, T.cuatro - 0.4, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#3a0f1c", b: "#1c070e", c: "#080204", glow: "rgba(229,36,59,0.34)", warm: "rgba(255,255,255,0.08)" }, // ojo espía
  { a: "#1f3a78", b: "#0f1d40", c: "#050a18", glow: "rgba(10,132,255,0.30)", warm: "rgba(229,36,59,0.14)" }, // perfiles
  { a: "#3b1d5e", b: "#1d0e30", c: "#0a0512", glow: "rgba(191,90,242,0.30)", warm: "rgba(255,159,10,0.16)" }, // tiempo de uso
  { a: "#0f4a32", b: "#07251a", c: "#020d08", glow: "rgba(52,199,89,0.30)", warm: "rgba(10,132,255,0.16)" }, // teléfono
  { a: "#14465a", b: "#0a232d", c: "#030c10", glow: "rgba(20,211,214,0.30)", warm: "rgba(242,179,61,0.18)" }, // privacidad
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
  { at: T.uno, g: "explain" },
  { at: T.mala, g: "shrug" },
  { at: T.dos, g: "explain" },
  { at: T.alguien, g: "shrug" },
  { at: T.tres, g: "explain" },
  { at: T.apagado, g: "point" },
  { at: T.cuatro, g: "explain" },
  { at: T.micro, g: "point" },
  { at: T.guardalo, g: "cheer" },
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
  const hops = [T.uno, T.cuatro];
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

// número gigante del paso, en el hueco libre del escenario
const StepNum: React.FC<{ n: number; at: number; until: number; color: string }> = ({ n, at, until, color }) => {
  const { t } = useT();
  const sx = useStageX();
  const p = ease(t, at, 0.3, Easing.out(Easing.back(2)));
  const out = ease(t, until - 0.15, 0.15);
  if (t < at || t >= until) return null;
  return (
    <Abs style={{ left: sx - 4, top: 380, width: 120, height: 120, borderRadius: 60, background: color, border: "8px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p * (1 - out)}) rotate(${-8 + Math.sin(t * 3) * 4}deg)`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: "#fff", lineHeight: 1 }}>{n}</div>
    </Abs>
  );
};
const PX = (sx: number) => sx + (SW - 430) / 2;
const Title: React.FC<{ s: string; size?: number; back?: boolean }> = ({ s, size = 40, back }) => (
  <div style={{ padding: "66px 22px 14px", fontFamily: SANS, fontWeight: 900, fontSize: size, color: "#111", whiteSpace: "nowrap", overflow: "hidden" }}>
    {back ? <span style={{ color: BLUE, fontWeight: 600, fontSize: 30, marginRight: 8 }}>‹</span> : null}
    {s}
  </div>
);
const Section: React.FC<{ s: string }> = ({ s }) => <div style={{ padding: "14px 22px 8px", fontFamily: SANS, fontWeight: 700, fontSize: 19, color: "#6c6c70" }}>{s}</div>;
// pantallas que se deslizan como en iOS: idx = pantalla actual (puede ser decimal)
const Slides: React.FC<{ idx: number; children: React.ReactNode[] }> = ({ idx, children }) => (
  <>
    {children.map((c, i) => (
      <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${(i - idx) * 100}%)`, visibility: Math.abs(i - idx) > 0.995 ? "hidden" : "visible" }}>{c}</div>
    ))}
  </>
);

// ===== GANCHO: un ojo rojo espiando dentro del iPhone =====
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const look = Math.sin(t * 2.4) * 22;
  const blink = t % 2.2 > 2.05 ? 0.1 : 1;
  const p4 = sp(T.cuatro0 - 0.1, 240, 14);
  return (
    <Pop at={-0.3} until={CUTS[0]} x={PX(sx)} y={390}>
      <Phone bg="radial-gradient(circle at 50% 40%, #2a0b12, #07080c)">
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
          <svg width={320} height={200} viewBox="0 0 160 100" style={{ transform: `scaleY(${blink})` }}>
            <path d="M5 50 Q80 -12 155 50 Q80 112 5 50 Z" fill="#fff" />
            <circle cx={80 + look} cy="50" r="30" fill={RED} />
            <circle cx={80 + look} cy="50" r="14" fill="#0a0a0a" />
            <circle cx={88 + look} cy="42" r="5" fill="#fff" />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff" }}>¿Te espían?</div>
        {t > T.cuatro0 - 0.15 ? (
          <div style={{ position: "absolute", left: 60, right: 60, top: 520, padding: "20px 0", borderRadius: 26, background: GOLD, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK, transform: `scale(${p4})` }}>4 ajustes</div>
        ) : null}
      </Phone>
    </Pop>
  );
};

// ===== 1: VPN y gestión de dispositivos =====
const Step1: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const idx = ease(t, T.general + 0.15, 0.3, Easing.inOut(Easing.cubic)) + ease(t, T.vpn + 0.45, 0.3, Easing.inOut(Easing.cubic));
  const warn = ease(t, T.perfil - 0.05, 0.25, Easing.out(Easing.back(2)));
  return (
    <Pop at={CUTS[0]} until={CUTS[1] - 0.05} x={PX(sx)} y={390}>
      <div style={{ position: "relative" }}>
        <Phone>
          <Slides idx={idx}>
            {[
              <div key="a">
                <Title s="Ajustes" size={50} />
                <div style={{ background: "#fff" }}>
                  <Row label="Wi-Fi" icon="⌔" ic={BLUE} />
                  <Row label="General" icon="⚙" hi={ease(t, T.general - 0.1, 0.2)} />
                  <Row label="Accesibilidad" icon="◎" ic={BLUE} />
                  <Row label="Batería" icon="▮" ic={GREEN} />
                </div>
                <Tap at={T.general} x={180} y={66 + 75 + 84 + 42} />
              </div>,
              <div key="b">
                <Title s="General" back />
                <div style={{ background: "#fff" }}>
                  <Row label="Información" />
                  <Row label="Actualización" />
                  <Row label="Fecha y hora" />
                  <Row label="VPN y gestión de disp." hi={ease(t, T.vpn - 0.1, 0.2)} />
                  <Row label="Transferir o restablecer" />
                </div>
                <Tap at={T.vpn + 0.25} x={180} y={66 + 60 + 3 * 84 + 42} />
              </div>,
              <div key="c">
                <Title s="VPN y gestión" back size={36} />
                <Section s="PERFIL DE CONFIGURACIÓN" />
                <div style={{ background: "#fff" }}>
                  <Row label="Perfil desconocido" icon="!" ic={RED} hi={warn} />
                </div>
                <Section s="VPN" />
                <div style={{ background: "#fff" }}>
                  <Row label="No conectada" />
                </div>
              </div>,
            ]}
          </Slides>
        </Phone>
        <Stamp at={T.mala - 0.05} text="MALA SEÑAL" size={58} rot={-8} style={{ left: 80, top: 690 }} />
      </div>
    </Pop>
  );
};

// ===== 2: Restricciones de contenido y privacidad =====
const Step2: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const idx = ease(t, T.tiempo - 0.3, 0.3, Easing.inOut(Easing.cubic)) + ease(t, T.restricciones + 0.5, 0.3, Easing.inOut(Easing.cubic));
  const alert = t > T.activado ? 0.5 + 0.5 * Math.sin(t * 10) : 0;
  return (
    <Pop at={CUTS[1]} until={CUTS[2] - 0.05} x={PX(sx)} y={390}>
      <div style={{ position: "relative" }}>
        <Phone>
          <Slides idx={idx}>
            {[
              <div key="a">
                <Title s="Ajustes" size={50} />
                <div style={{ background: "#fff" }}>
                  <Row label="Notificaciones" icon="▣" ic={RED} />
                  <Row label="Sonidos" icon="♪" ic="#FF375F" />
                  <Row label="Tiempo de uso" icon="⧗" ic="#5E5CE6" hi={1} />
                </div>
              </div>,
              <div key="b">
                <Title s="Tiempo de uso" back />
                <div style={{ background: "#fff" }}>
                  <Row label="Actividad" />
                  <Row label="Límites de apps" />
                  <Row label="Siempre permitido" />
                  <Row label="Restricciones de contenido" hi={ease(t, T.restricciones - 0.1, 0.2)} />
                </div>
                <Tap at={T.restricciones + 0.3} x={180} y={66 + 60 + 3 * 84 + 42} />
              </div>,
              <div key="c">
                <Title s="Restricciones" back />
                <div style={{ background: "#fff" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 22px", height: 110, background: `rgba(229,36,59,${0.18 * alert})` }}>
                    <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 25, color: "#111", lineHeight: 1.15 }}>Restricciones de contenido y privacidad</div>
                    <Toggle on={1} />
                  </div>
                </div>
                <Section s="TIENDA, CONTENIDO, PRIVACIDAD" />
                <div style={{ background: "#fff" }}>
                  <Row label="Compras" />
                  <Row label="Apps permitidas" />
                  <Row label="Localización" />
                </div>
              </div>,
            ]}
          </Slides>
        </Phone>
        <Stamp at={T.alguien - 0.05} text="¿FUISTE TÚ?" size={58} rot={7} style={{ left: 100, top: 690 }} />
      </div>
    </Pop>
  );
};

// ===== 3: Desvío de llamadas =====
const Step3: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const idx = ease(t, T.desvio + 0.4, 0.3, Easing.inOut(Easing.cubic));
  const off = ease(t, T.apagado, 0.25);
  return (
    <Pop at={CUTS[2]} until={CUTS[3] - 0.05} x={PX(sx)} y={390}>
      <div style={{ position: "relative" }}>
        <Phone>
          <Slides idx={idx}>
            {[
              <div key="a">
                <Title s="Teléfono" back />
                <div style={{ background: "#fff" }}>
                  <Row label="Anunciar llamadas" />
                  <Row label="Llamada en espera" />
                  <Row label="Desvío de llamadas" hi={ease(t, T.desvio - 0.1, 0.2)} />
                  <Row label="Bloqueados" />
                </div>
                <Tap at={T.desvio + 0.2} x={180} y={66 + 60 + 2 * 84 + 42} />
              </div>,
              <div key="b">
                <Title s="Desvío de llamadas" back size={36} />
                <div style={{ background: "#fff" }}>
                  <Row label="Desvío de llamadas" right={<Toggle on={1 - off} />} hi={t > T.apagado - 0.3 ? 1 : 0} />
                  <div style={{ opacity: 1 - off, display: "flex", alignItems: "center", padding: "0 22px", height: 84, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: RED }}>Desviar a: +34 6•• ••• •••</div>
                </div>
                <Check s={110} at={T.apagado + 0.2} style={{ left: 150, top: 400 }} />
              </div>,
            ]}
          </Slides>
        </Phone>
      </div>
    </Pop>
  );
};

// ===== 4: Informe de privacidad de las apps (captura real de Apple) =====
const Step4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const real = t > T.ahi - 0.25;
  const pills: [number, string][] = [
    [T.micro, "micro"],
    [T.fotos, "fotos"],
    [T.ubicacion, "ubicación"],
  ];
  return (
    <Pop at={CUTS[3]} until={T.guardalo - 0.2} x={PX(sx)} y={390}>
      <div style={{ position: "relative", width: 430, height: 820 }}>
        {!real ? (
          <Phone>
            <Title s="Privacidad y seguridad" size={32} />
            <div style={{ background: "#fff" }}>
              <Row label="Localización" icon="➤" ic={BLUE} />
              <Row label="Seguimiento" icon="◎" ic={ORANGE} />
              <Row label="Micrófono" icon="●" ic={ORANGE} />
              <Row label="Fotos" icon="▣" ic="#FF375F" />
            </div>
            <Section s="" />
            <div style={{ background: "#fff" }}>
              <Row label="Informe de privacidad" hi={ease(t, T.informe - 0.1, 0.2)} />
            </div>
            <Tap at={T.informe + 0.3} x={180} y={66 + 55 + 4 * 84 + 45 + 42} />
          </Phone>
        ) : (
          <Pop at={T.ahi - 0.25} x={10} y={0}>
            <div style={{ width: 407, height: 820, borderRadius: 62, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}><Img src={img("apple_iphone_informe.png")} style={{ width: 407, height: 820, transform: "scale(1.035)" }} /></div>
          </Pop>
        )}
        {pills.map(([at, s], i) =>
          t > at - 0.1 ? (
            <div key={s} style={{ position: "absolute", left: 40 + i * 20, top: 500 + i * 96, padding: "10px 26px", borderRadius: 30, background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 40, boxShadow: "0 10px 24px rgba(0,0,0,0.4)", transform: `scale(${sp(at - 0.1, 260, 14)}) rotate(${-4 + i * 3}deg)` }}>
              {s}
            </div>
          ) : null,
        )}
      </div>
    </Pop>
  );
};
const SaveScene: React.FC = () => {
  const sx = useStageX();
  return (
    <Pop at={T.guardalo - 0.2} until={END - 0.1} x={sx} y={440} from="up">
      <div style={{ position: "relative" }}>
        <Card title="support.apple.com" w={SW} h={520} accent={BLUE}>
          <Shot src="apple_top.png" w={SW} h={454} y0={0} y1={40} from={T.guardalo} dur={1.5} />
        </Card>
        <Stamp at={T.guardalo + 0.05} text="GUÁRDALO" size={70} rot={-7} color={BLUE} style={{ left: 200, top: 470 }} />
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["espiando", "cuatro", "uno", "dos", "tres", "vpn", "perfil", "mala", "senal", "restricciones", "activado", "desvio", "apagado", "informe", "micro", "fotos", "ubicacion", "guardalo"].map(norm));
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

export const EspianReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.mala, T.activado].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <Step1 />
        <Step2 />
        <Step3 />
        <Step4 />
        <SaveScene />
        <StepNum n={1} at={CUTS[0]} until={CUTS[1] - 0.05} color={BLUE} />
        <StepNum n={2} at={CUTS[1]} until={CUTS[2] - 0.05} color="#5E5CE6" />
        <StepNum n={3} at={CUTS[2]} until={CUTS[3] - 0.05} color={GREEN} />
        <StepNum n={4} at={CUTS[3]} until={T.guardalo - 0.2} color={ORANGE} />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/espian.wav")} />
    </AbsoluteFill>
  );
};
