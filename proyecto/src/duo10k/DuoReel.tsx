// Vídeo: doblan el iPhone Duo 10.000 veces (2026-11-17). ~38 s, voz Marcos The Agent.
// Recreación del reel viral de @custom_adventurist (De0hA1btm7R) sobre la prueba de Tim Pan (MediaStorm).
// Mundo visual: "laboratorio de torturas": plegable dibujado que se abre y cierra con contador, máquina de plegado,
// termómetro bajo cero con escarcha, bisagra de titanio con engranajes, captura real de The Verge con el antes/después.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../duo10k.timing.json";
import envJson from "../duo10k.env.json";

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
const img = (f: string) => staticFile(`duo10k/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
const ICE = "#9FE7FF";

export const T = {
  diezmil0: A("10.000", 0),
  youtuber: A("youtuber"),
  tim: A("tim"),
  mano: A("mano"),
  quinientas: A("500"),
  marca: A("marca"),
  notaba: A("notaba"),
  asi: A("asi"),
  maquina: A("maquina"),
  diezmil1: A("10.000", 1),
  luego: A("luego"),
  mil: A("1.000"),
  veinte: A("20"),
  cero: A("cero"),
  congelador: A("congelador"),
  aguanto: A("aguanto"),
  bisagra0: A("bisagra", 0),
  titanio: A("titanio"),
  perfecta: A("perfecta"),
  abre: A("abre"),
  suave: A("suave"),
  pero: A("pero"),
  esconder: A("esconder"),
  pliegue: A("pliegue"),
  claramente: A("claramente"),
  capa: A("capa"),
  apple: A("apple"),
  pelo: A("pelo"),
  arena: A("arena"),
  bisagra1: A("bisagra", 1),
  si: A("si", 1),
  diez: A("10"),
  dia: A("dia"),
  casi: A("casi"),
  tres: A("3"),
  te: A("te"),
  comprarias: A("comprarias"),
  sigueme: A("sigueme"),
};
const CUTS = [T.youtuber - 0.25, T.diezmil1 - 0.15, T.aguanto - 0.15, T.pliegue - 0.2, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#1d4d66", b: "#0d2636", c: "#040d14", glow: "rgba(120,220,255,0.30)", warm: "rgba(242,179,61,0.16)" }, // laboratorio
  { a: "#4a2a6e", b: "#24143c", c: "#0c0718", glow: "rgba(229,36,59,0.24)", warm: "rgba(120,220,255,0.18)" }, // youtube
  { a: "#245c86", b: "#10304a", c: "#05101c", glow: "rgba(170,235,255,0.38)", warm: "rgba(255,255,255,0.12)" }, // hielo
  { a: "#4b4f5a", b: "#24272e", c: "#0c0d10", glow: "rgba(242,179,61,0.24)", warm: "rgba(120,220,255,0.18)" }, // titanio
  { a: "#5a1d2a", b: "#2e0d16", c: "#110407", glow: "rgba(255,110,110,0.28)", warm: "rgba(82,0,255,0.20)" }, // pliegue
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
  { at: T.si - 0.2, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.youtuber, g: "explain" },
  { at: T.marca, g: "point" },
  { at: T.diezmil1, g: "shrug" },
  { at: T.cero, g: "explain" },
  { at: T.aguanto, g: "shrug" },
  { at: T.perfecta, g: "cheer" },
  { at: T.pero, g: "explain" },
  { at: T.pliegue, g: "point" },
  { at: T.pelo, g: "shrug" },
  { at: T.si, g: "explain" },
  { at: T.te, g: "point" },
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
  const hops = [T.diezmil1, T.perfecta];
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

// ---------- plegable dibujado (CSS 3D): ang 0 = abierto plano, 180 = cerrado ----------
const FoldPhone: React.FC<{ w: number; ang: number; crease?: number; frost?: number; glow?: number }> = ({ w, ang, crease = 0.1, frost = 0, glow = 0 }) => {
  const h = w * 0.88;
  const half = w / 2;
  const screen = (side: "L" | "R") => (
    <div style={{ position: "absolute", inset: 10, borderRadius: side === "L" ? "28px 6px 6px 28px" : "6px 28px 28px 6px", background: "linear-gradient(135deg, #2a3350 0%, #12182a 55%, #1d2540 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: side === "L" ? "-20%" : "-60%", top: "-30%", width: "90%", height: "160%", background: "linear-gradient(100deg, transparent 30%, rgba(255,255,255,0.12) 50%, transparent 70%)", transform: "rotate(8deg)" }} />
      {/* pliegue: banda brillante en el borde de la bisagra */}
      <div style={{ position: "absolute", top: 0, bottom: 0, [side === "L" ? "right" : "left"]: 0, width: 26, background: `linear-gradient(${side === "L" ? "90deg" : "270deg"}, transparent, rgba(220,230,255,${0.55 * crease}))`, boxShadow: glow ? `0 0 ${30 * glow}px rgba(229,36,59,${glow})` : undefined }} />
      {frost > 0 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 20% 20%, rgba(220,245,255,${0.6 * frost}), transparent 55%), radial-gradient(circle at 80% 90%, rgba(220,245,255,${0.5 * frost}), transparent 50%)` }} /> : null}
    </div>
  );
  return (
    <div style={{ width: w, height: h, position: "relative", perspective: 1800 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: half, height: h, borderRadius: "40px 8px 8px 40px", background: "linear-gradient(180deg,#d9dde6,#9aa3b4)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>{screen("L")}</div>
      <div style={{ position: "absolute", left: half, top: 0, width: half, height: h, transformOrigin: "0 50%", transform: `rotateY(${-ang}deg)`, borderRadius: "8px 40px 40px 8px", background: "linear-gradient(180deg,#e3e6ee,#a7afbf)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)", backfaceVisibility: "visible" }}>
        {screen("R")}
        <div style={{ position: "absolute", right: 46, top: 40, width: 22, height: 22, borderRadius: 11, background: "#05070c" }} />
      </div>
    </div>
  );
};
// ángulo de un pliegue periódico (abre-cierra) a frecuencia hz
const flap = (t: number, hz: number) => 90 - 88 * Math.cos(t * hz * Math.PI * 2);

const Counter: React.FC<{ v: number; label: string; color?: string }> = ({ v, label, color = "#fff" }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 18, justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color, letterSpacing: -4, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>{Math.round(v).toLocaleString("es-ES")}</div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "rgba(255,255,255,0.85)" }}>{label}</div>
  </div>
);

// ===== GANCHO: el plegable abriéndose y cerrándose y el contador volando =====
const HookScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const v = 10000 * ease(t, 0, 1.9, Easing.inOut(Easing.quad));
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx} y={380}>
      <div style={{ width: SW, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <FoldPhone w={560} ang={flap(t, 2.2)} crease={0.3 + 0.7 * (v / 10000)} />
        <Counter v={v} label="pliegues" color={GOLD} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 2: Tim Pan, a mano 500 veces, la marca, la máquina =====
const TimScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const z = 1.04 + 0.1 * ease(t, T.youtuber, 2.2, Easing.inOut(Easing.quad));
  return (
    <Pop at={CUTS[0]} until={T.mano - 0.2} x={sx} y={430} from="zoom">
      <Card title="youtube.com · Tim Pan" w={SW} h={480} accent={RED}>
        <div style={{ width: SW, height: 414, overflow: "hidden" }}>
          <Img src={img("yt.jpg")} style={{ width: SW, height: 414, objectFit: "cover", transform: `scale(${z})` }} />
        </div>
      </Card>
    </Pop>
  );
};
const HandScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const v = 500 * ease(t, T.mano, 1.0, Easing.out(Easing.quad));
  const glow = ease(t, T.marca, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
  return (
    <Pop at={T.mano - 0.2} until={T.asi - 0.15} x={sx} y={400} from="right">
      <div style={{ width: SW, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <FoldPhone w={540} ang={t < T.marca ? flap(t, 1.6) : 4} crease={0.4 + glow} glow={glow} />
        <Counter v={v} label="a mano" />
      </div>
    </Pop>
  );
};
// máquina de plegado: dos brazos que cogen el móvil
const Machine: React.FC<{ hz: number; t: number; frost?: number }> = ({ hz, t, frost = 0 }) => (
  <div style={{ width: 640, height: 560, position: "relative" }}>
    <div style={{ position: "absolute", left: 20, right: 20, bottom: 0, height: 120, borderRadius: 24, background: "linear-gradient(180deg,#59606e,#2b3039)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 40 + i * 50, top: 40, width: 26, height: 26, borderRadius: 13, background: i === 0 ? GREEN : i === 1 ? GOLD : RED, opacity: i === 0 ? 0.6 + 0.4 * Math.sin(t * 8) : 0.8, boxShadow: `0 0 14px ${i === 0 ? GREEN : GOLD}` }} />
      ))}
      <div style={{ position: "absolute", right: 30, top: 28, width: 210, height: 64, borderRadius: 12, background: "#0b0f16", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}>RUN</div>
    </div>
    <div style={{ position: "absolute", left: 40, top: 30 }}>
      <FoldPhone w={560} ang={flap(t, hz)} crease={0.6} frost={frost} />
    </div>
    {/* pinzas */}
    <div style={{ position: "absolute", left: 20, top: 140, width: 40, height: 220, borderRadius: 12, background: "#3a404c" }} />
  </div>
);
const MachineScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.asi - 0.15} until={CUTS[1]} x={sx + 45} y={420} from="up">
      <Machine hz={1.2} t={t} />
    </Pop>
  );
};

// ===== BLOQUE 3: 10.000 a máquina + 1.000 a -20 °C =====
const FreezeScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const v = 10000 * ease(t, T.diezmil1, 1.3, Easing.inOut(Easing.quad)) + 1000 * ease(t, T.mil, 1.2, Easing.inOut(Easing.quad));
  const frost = ease(t, T.veinte, 1.2);
  const th = sp(T.veinte - 0.1, 220, 15);
  return (
    <Pop at={CUTS[1]} until={CUTS[2]} x={sx} y={340} from="zoom">
      <div style={{ width: SW, height: 820, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
          <Counter v={v} label="pliegues" color={frost > 0.2 ? ICE : GOLD} />
        </div>
        <div style={{ position: "absolute", left: 45, top: 180 }}>
          <Machine hz={2.4} t={t} frost={frost} />
        </div>
        {/* termómetro */}
        <div style={{ position: "absolute", right: 0, top: 170, transform: `scale(${th})`, transformOrigin: "50% 0", opacity: clamp01(th * 2), borderRadius: 26, background: "rgba(255,255,255,0.95)", padding: "18px 26px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>
          <svg width="34" height="70" viewBox="0 0 34 70">
            <rect x="11" y="4" width="12" height="46" rx="6" fill="#dfe8f0" stroke={INK} strokeWidth="3" />
            <circle cx="17" cy="56" r="11" fill="#3aa0ff" stroke={INK} strokeWidth="3" />
            <rect x="14" y={50 - 30 * (1 - frost * 0.8)} width="6" height={30 * (1 - frost * 0.8)} fill="#3aa0ff" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#1a6fd1" }}>-20 °C</div>
        </div>
        {/* escarcha por los bordes */}
        <div style={{ position: "absolute", inset: -60, borderRadius: 60, boxShadow: `inset 0 0 ${120 * frost}px rgba(200,240,255,${0.7 * frost})`, pointerEvents: "none" }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 4: ¿aguantó? la bisagra de titanio, perfecta =====
const Gear: React.FC<{ r: number; rot: number; c?: string }> = ({ r, rot, c = "#c9ced8" }) => (
  <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={{ transform: `rotate(${rot}deg)` }}>
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x="-6" y="-50" width="12" height="16" rx="3" fill={c} stroke={INK} strokeWidth="2.5" transform={`rotate(${i * 30})`} />
    ))}
    <circle r="38" fill={c} stroke={INK} strokeWidth="3" />
    <circle r="12" fill="#5a6170" stroke={INK} strokeWidth="3" />
  </svg>
);
const HingeScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const q = ease(t, T.aguanto, 0.3) * (1 - ease(t, T.bisagra0 - 0.1, 0.25));
  const hinge = ease(t, T.bisagra0 - 0.1, 0.4);
  return (
    <Pop at={CUTS[2]} until={T.abre - 0.2} x={sx} y={380} from="up">
      <div style={{ width: SW, height: 760, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 260, color: GOLD, opacity: q, transform: `rotate(${Math.sin(t * 4) * 6}deg) scale(${0.8 + 0.2 * q})`, textShadow: "0 12px 0 rgba(0,0,0,0.4)" }}>?</div>
        <div style={{ position: "absolute", left: 85, top: 90, width: 560, height: 520, borderRadius: 40, background: "linear-gradient(160deg,#3b4352,#1b2029)", border: "5px solid rgba(255,255,255,0.12)", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", opacity: hinge, transform: `scale(${0.85 + 0.15 * hinge})` }}>
          <div style={{ position: "absolute", left: 60, top: 120 }}><Gear r={110} rot={t * 60} /></div>
          <div style={{ position: "absolute", left: 270, top: 70 }}><Gear r={80} rot={-t * 82 + 15} c="#b5bcc9" /></div>
          <div style={{ position: "absolute", left: 300, top: 250 }}><Gear r={95} rot={-t * 70} c="#d8dce4" /></div>
          <div style={{ position: "absolute", left: 30, bottom: 26, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#e8ecf2" }}>Titanio</div>
          <Check s={130} at={T.perfecta} style={{ right: -30, top: -40 }} />
        </div>
      </div>
    </Pop>
  );
};
const SmoothScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  // se abre una vez, suave
  const ang = 175 - 172 * ease(t, T.abre, 1.6, Easing.inOut(Easing.cubic));
  const dark = ease(t, T.pero - 0.1, 0.6);
  return (
    <Pop at={T.abre - 0.2} until={CUTS[3]} x={sx} y={420} from="right">
      <div style={{ width: SW, display: "flex", justifyContent: "center", position: "relative" }}>
        <div style={{ filter: `brightness(${1 - 0.45 * dark})` }}>
          <FoldPhone w={600} ang={ang} crease={0.5} />
        </div>
        {/* lupa que aparece con el "pero" */}
        <div style={{ position: "absolute", left: SW / 2 - 70, top: 120, width: 140, height: 140, borderRadius: 70, border: `10px solid ${GOLD}`, opacity: dark, transform: `scale(${0.6 + 0.4 * dark})`, boxShadow: `0 0 30px rgba(242,179,61,${0.6 * dark})` }} />
      </div>
    </Pop>
  );
};

// ===== BLOQUE 5: el pliegue (antes / después reales), pelo y arena, 3 años, pregunta =====
const CreaseScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const z = 1 + 0.25 * ease(t, T.claramente, 2.2, Easing.inOut(Easing.quad));
  return (
    <Pop at={CUTS[3]} until={T.pelo - 0.25} x={sx} y={380} from="zoom">
      <div style={{ position: "relative" }}>
        <Card title="theverge.com" w={SW} h={500} accent="#5200FF">
          <div style={{ width: SW, height: 434, overflow: "hidden" }}>
            <Img src={img("crease.png")} style={{ width: SW, height: 434, objectFit: "cover", transform: `scale(${z})`, transformOrigin: "75% 50%" }} />
          </div>
        </Card>
        <Stamp at={T.pliegue + 0.1} text="11.500 pliegues" size={50} rot={-7} style={{ left: 330, top: 470 }} />
        {t > T.capa - 0.1 ? <Stamp at={T.capa - 0.1} text="capa mate" color="#5200FF" size={44} rot={5} style={{ left: 30, top: 560 }} /> : null}
      </div>
    </Pop>
  );
};
const DustScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.pelo - 0.25} until={T.si - 0.2} x={sx} y={420} from="up">
      <div style={{ width: SW, height: 620, position: "relative" }}>
        <div style={{ position: "absolute", left: 140, top: 160, width: 450, height: 300, borderRadius: 60, background: "linear-gradient(180deg,#d9dde6,#8f97a8)", border: `6px solid ${INK}`, boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
          <div style={{ position: "absolute", left: 205, top: 0, bottom: 0, width: 40, background: "linear-gradient(90deg,#6b7383,#2c313b,#6b7383)" }} />
        </div>
        {/* pelo */}
        <svg width={SW} height={620} style={{ position: "absolute", inset: 0 }}>
          <path d={`M60 ${80 + Math.sin(t * 2) * 10} C 200 40, 260 200, ${365 + Math.min(0, (t - T.pelo - 1.2) * 0)} 300`} stroke="#3b2414" strokeWidth="6" fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - ease(t, T.pelo, 0.9))} strokeLinecap="round" />
        </svg>
        {/* arena */}
        {Array.from({ length: 26 }).map((_, i) => {
          const st = T.arena + rnd(i) * 0.8;
          const p = ease(t, st, 0.9, Easing.in(Easing.quad));
          const x0 = 200 + rnd(i + 3) * 340;
          const x = x0 + (365 - x0) * p;
          const y = 20 + rnd(i + 9) * 60 + (300 - 20) * p;
          return t > st ? <div key={i} style={{ position: "absolute", left: x, top: y, width: 14, height: 14, borderRadius: 7, background: i % 2 ? "#E8C07A" : "#C99A55", border: "2px solid #5a4020", opacity: 1 - ease(t, st + 0.85, 0.2) }} /> : null;
        })}
      </div>
    </Pop>
  );
};
const YearsScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const days = 1000 * ease(t, T.dia, 1.5, Easing.inOut(Easing.quad));
  const years = days / 365;
  return (
    <Pop at={T.si - 0.2} until={T.te - 0.2} x={sx} y={420} from="zoom">
      <div style={{ width: SW, height: 560, borderRadius: 40, background: "rgba(255,255,255,0.96)", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#6b7280" }}>10 al día</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", width: 560, justifyContent: "center" }}>
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} style={{ width: 40, height: 40, borderRadius: 8, background: i < (days / 1000) * 34 ? RED : "#e5e7ee" }} />
          ))}
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 90, color: INK }}>{years.toFixed(1).replace(".", ",")} años</div>
      </div>
    </Pop>
  );
};
const PollScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  return (
    <Pop at={T.te - 0.2} until={END - 0.1} x={sx} y={440} from="up">
      <div style={{ width: SW, borderRadius: 40, background: "rgba(255,255,255,0.97)", padding: "40px 36px", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, lineHeight: 1.1 }}>¿Te comprarías uno?</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 34 }}>
          {["Sí", "Ni loco"].map((o, i) => {
            const p = sp(T.comprarias + i * 0.15, 240, 14);
            return (
              <div key={o} style={{ width: 250, height: 92, borderRadius: 22, background: i === 0 ? GREEN : RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
                {o}
              </div>
            );
          })}
        </div>
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["10.000", "500", "1.000", "20", "cero", "maquina", "congelador", "titanio", "perfecta", "pliegue", "claramente", "pelo", "arena", "3", "anos", "uno"].map(norm));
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

export const DuoReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.diezmil1, T.pliegue].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <TimScene />
        <HandScene />
        <MachineScene />
        <FreezeScene />
        <HingeScene />
        <SmoothScene />
        <CreaseScene />
        <DustScene />
        <YearsScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/duo10k.wav")} />
    </AbsoluteFill>
  );
};
