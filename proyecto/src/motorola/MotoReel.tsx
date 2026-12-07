// Vídeo: Motorola Signature 27, más caro que el iPhone y con GrapheneOS (2026-11-17). ~42 s, voz Marcos The Agent.
// Recreación del reel viral de @johnnyytech (DfjX8IyBFqz) con las cifras corregidas con la ficha oficial.
// Mundo visual: "escaparate de lujo": capturas reales de The Verge / motorola.com / grapheneos.org, contador de precio,
// pantalla de dos capas, sensor que solo ve el movimiento, batería, chip, estantería de móviles compatibles, calendario.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../moto.timing.json";
import envJson from "../moto.env.json";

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
const img = (f: string) => staticFile(`moto/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";

export const T = {
  iphone: A("iphone", 0),
  mil1600: A("1.600"),
  su: A("su"),
  dos: A("dos"),
  llega: A("llega"),
  nits: A("12.000"),
  pero: A("pero"),
  detras: A("detras"),
  tele: A("teleobjetivo"),
  mp: A("200"),
  sensor: A("sensor"),
  ningun: A("ningun"),
  uno: A("uno"),
  movimiento: A("movimiento"),
  para: A("para"),
  noche: A("noche"),
  bateria: A("bateria"),
  mah: A("7.000"),
  chip: A("chip"),
  potente: A("potente"),
  lo1: A("lo", 1),
  raro1: A("raro", 1),
  primer: A("primer"),
  pixel: A("pixel"),
  admite: A("admite"),
  graphene: A("grapheneos"),
  android: A("android"),
  privado: A("privado"),
  sale: A("sale"),
  d26: A("26"),
  estados: A("estados"),
  lo2: A("lo", 2),
  cambiarias: A("cambiarias"),
  sigueme: A("sigueme"),
};
const CUTS = [T.mil1600 - 0.25, T.detras - 0.2, T.bateria - 0.25, T.primer - 0.45, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#3a2c12", b: "#1a1309", c: "#070503", glow: "rgba(242,179,61,0.30)", warm: "rgba(255,255,255,0.10)" }, // escaparate dorado
  { a: "#1f3a78", b: "#0f1d40", c: "#050a18", glow: "rgba(170,210,255,0.34)", warm: "rgba(242,179,61,0.16)" }, // pantalla
  { a: "#0f4a52", b: "#07252b", c: "#020b0d", glow: "rgba(20,211,214,0.30)", warm: "rgba(82,0,255,0.18)" }, // cámara de noche
  { a: "#5a2a0e", b: "#2c1407", c: "#0e0603", glow: "rgba(255,140,40,0.30)", warm: "rgba(229,36,59,0.18)" }, // batería y chip
  { a: "#1d5a3a", b: "#0d2c1c", c: "#04100a", glow: "rgba(23,178,106,0.32)", warm: "rgba(20,211,214,0.18)" }, // GrapheneOS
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
  { at: T.lo2 - 0.2, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.mil1600, g: "shrug" },
  { at: T.su, g: "explain" },
  { at: T.nits, g: "point" },
  { at: T.pero, g: "explain" },
  { at: T.mp, g: "point" },
  { at: T.ningun, g: "shrug" },
  { at: T.noche, g: "explain" },
  { at: T.mah, g: "point" },
  { at: T.potente, g: "cheer" },
  { at: T.lo1, g: "shrug" },
  { at: T.primer, g: "point" },
  { at: T.graphene, g: "cheer" },
  { at: T.sale, g: "explain" },
  { at: T.lo2, g: "point" },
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
  const hops = [T.mil1600, T.graphene];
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


// ---------- piezas propias ----------
const Big: React.FC<{ v: number; label: string; color?: string; size?: number; pre?: string }> = ({ v, label, color = "#fff", size = 130, pre = "" }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 18, justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color, letterSpacing: -4, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>{pre}{String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}</div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "rgba(255,255,255,0.88)" }}>{label}</div>
  </div>
);
const Tag: React.FC<{ title: string; sub: string; color: string; dark?: boolean; p: number; rot?: number }> = ({ title, sub, color, dark, p, rot = 0 }) => (
  <div style={{ width: 300, padding: "22px 20px", borderRadius: 26, background: color, color: dark ? "#fff" : INK, textAlign: "center", transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, lineHeight: 1.05 }}>{title}</div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, opacity: 0.8, marginTop: 6 }}>{sub}</div>
  </div>
);
const Photo: React.FC<{ src: string; title: string; h: number; z?: number; ox?: string; accent?: string; filter?: string }> = ({ src, title, h, z = 1, ox = "50% 50%", accent = "#5200FF", filter }) => (
  <Card title={title} w={SW} h={h} accent={accent}>
    <div style={{ width: SW, height: h - 66, overflow: "hidden" }}>
      <Img src={img(src)} style={{ width: SW, height: h - 66, objectFit: "cover", transform: `scale(${z})`, transformOrigin: ox, filter }} />
    </div>
  </Card>
);

// ===== GANCHO: la foto real del Motorola y la comparación de precio con el iPhone =====
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const z = 1.0 + 0.12 * ease(t, 0, 3.6, Easing.inOut(Easing.quad));
  const p1 = t < 0 ? 1 : 1;
  const p2 = sp(T.iphone - 0.1, 230, 15);
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx} y={380}>
      <div style={{ width: SW, position: "relative" }}>
        <Photo src="verge_foto.png" title="Motorola Signature 27" h={500} z={z} ox="60% 40%" accent={GOLD} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 40 }}>
          <Tag title="Motorola" sub="Signature 27" color={GOLD} p={p1} rot={-4} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#fff", opacity: clamp01(p2), textShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>&gt;</div>
          <Tag title="iPhone 18" sub="Pro Max" color="#e9ecf2" p={p2} rot={4} />
        </div>
      </div>
    </Pop>
  );
};

// ===== BLOQUE 2: precio, pantalla de dos capas, 12.000 nits =====
const PriceScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const v = 1600 * ease(t, T.mil1600 - 0.1, 0.9, Easing.out(Easing.cubic));
  return (
    <Pop at={CUTS[0]} until={T.su - 0.15} x={sx} y={400} from="up">
      <div style={{ width: SW, display: "flex", flexDirection: "column", gap: 50 }}>
        <Card title="theverge.com" w={SW} h={330} accent="#5200FF">
          <Shot src="verge_top.png" w={SW} h={264} y0={0} y1={40} from={CUTS[0]} dur={1.6} />
        </Card>
        <Big v={v} label="dólares" color={GOLD} size={150} />
      </div>
    </Pop>
  );
};
const Layers: React.FC<{ sep: number; bright: number }> = ({ sep, bright }) => {
  const layer = (k: number) => (
    <div
      key={k}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 360,
        height: 640,
        borderRadius: 46,
        border: "6px solid rgba(255,255,255,0.9)",
        background: k === 0 ? `linear-gradient(160deg, rgba(120,180,255,${0.7 + 0.3 * bright}), rgba(40,70,170,0.92))` : `linear-gradient(160deg, rgba(255,220,140,${0.75 + 0.25 * bright}), rgba(170,100,20,0.92))`,
        transform: `translateX(${k === 0 ? -sep : sep}px) translateY(${k === 0 ? -sep * 0.4 : sep * 0.4}px)`,
        boxShadow: `0 0 ${40 + 120 * bright}px rgba(255,240,200,${0.25 + 0.5 * bright})`,
      }}
    >
      <div style={{ position: "absolute", [k === 0 ? "left" : "right"]: 24, [k === 0 ? "top" : "bottom"]: 20, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", textShadow: "0 3px 0 rgba(0,0,0,0.4)", opacity: clamp01(sep / 60) }}>capa {k + 1}</div>
    </div>
  );
  return (
    <div style={{ width: 360, height: 640, position: "relative", transform: "perspective(1600px) rotateY(-18deg) rotateX(6deg)" }}>
      {layer(1)}
      {layer(0)}
    </div>
  );
};
const ScreenScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sep = 70 * ease(t, T.dos - 0.05, 0.6, Easing.out(Easing.back(1.4)));
  const bright = ease(t, T.nits - 0.1, 0.9, Easing.out(Easing.cubic));
  const v = 12000 * bright;
  return (
    <Pop at={T.su - 0.15} until={T.pero - 0.15} x={sx} y={390}>
      <div style={{ width: SW, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative", width: SW, height: 660, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,250,220,${0.55 * bright}), transparent 60%)` }} />
          <Layers sep={sep} bright={bright} />
        </div>
        {t > T.llega - 0.1 ? <Big v={v} label="nits" color="#FFE9A8" size={120} /> : null}
      </div>
    </Pop>
  );
};
const RaroScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.pero - 0.15} until={CUTS[1] - 0.05} x={sx} y={470}>
      <div style={{ width: SW, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 420, height: 420, borderRadius: 210, background: "rgba(255,255,255,0.96)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `rotate(${Math.sin(t * 7) * 6}deg)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: GOLD, lineHeight: 1, marginTop: -20 }}>?</div>
        </div>
      </div>
    </Pop>
  );
};

// ===== BLOQUE 3: 200 MP, sensor EVS, fotos de noche =====
const TeleScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const z = 1 + 0.55 * ease(t, T.tele - 0.2, 1.6, Easing.inOut(Easing.cubic));
  return (
    <Pop at={CUTS[1]} until={T.sensor - 0.3} x={sx} y={400} from="zoom">
      <div style={{ position: "relative" }}>
        <Photo src="verge_mano.png" title="theverge.com" h={560} z={z} ox="68% 45%" />
        <Stamp at={T.mp} text="200 MP" size={72} rot={-8} color={GOLD} style={{ left: 200, top: 560 }} />
      </div>
    </Pop>
  );
};
const EvsScene: React.FC = () => {
  const sx = useStageX();
  return (
    <Pop at={T.sensor - 0.3} until={T.uno - 0.2} x={sx} y={380} from="right">
      <div style={{ position: "relative" }}>
        <Photo src="moto_evs.png" title="motorola.com" h={720} accent={TEAL} />
        <Stamp at={T.ningun} text="EL PRIMERO" size={58} rot={7} style={{ left: 300, top: 650 }} />
      </div>
    </Pop>
  );
};
const MotionScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const N = 12;
  const cell = 56;
  const k = ease(t, T.uno - 0.1, T.para - T.uno + 0.1, Easing.inOut(Easing.quad));
  const bx = 1 + k * (N - 3);
  const by = 6 + Math.sin(k * Math.PI * 2) * 3;
  return (
    <Pop at={T.uno - 0.2} until={T.para - 0.15} x={sx} y={410}>
      <div style={{ width: SW, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: 22, borderRadius: 34, background: "#05080c", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", display: "grid", gridTemplateColumns: `repeat(${N}, ${cell}px)`, gap: 4 }}>
          {Array.from({ length: N * N }).map((_, i) => {
            const x = i % N;
            const y = Math.floor(i / N);
            const d = Math.hypot(x - bx, y - by);
            const trail = Math.hypot(x - (bx - 1.2), y - by);
            const on = Math.max(clamp01(1.4 - d), 0.6 * clamp01(1.3 - trail));
            return <div key={i} style={{ width: cell, height: cell, borderRadius: 8, background: on > 0.05 ? `rgba(20,211,214,${on})` : "#10161e", boxShadow: on > 0.3 ? `0 0 ${24 * on}px rgba(20,211,214,${on})` : undefined }} />;
          })}
        </div>
      </div>
    </Pop>
  );
};
const NightScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const H = 520;
  const half = SW / 2;
  const half2 = (
    <div style={{ width: SW, height: H - 66, position: "relative", overflow: "hidden" }}>
      <Img src={img("verge_noche.png")} style={{ position: "absolute", width: SW, height: H - 66, objectFit: "cover", filter: "blur(7px) brightness(0.8)", clipPath: `inset(0 ${half}px 0 0)` }} />
      <Img src={img("verge_noche.png")} style={{ position: "absolute", width: SW, height: H - 66, objectFit: "cover", clipPath: `inset(0 0 0 ${half}px)` }} />
      <div style={{ position: "absolute", left: half - 3, top: 0, bottom: 0, width: 6, background: "#fff" }} />
    </div>
  );
  return (
    <Pop at={T.para - 0.15} until={CUTS[2] - 0.05} x={sx} y={420} from="up">
      <div style={{ position: "relative" }}>
        <Card title="foto de noche" w={SW} h={H} accent={TEAL}>{half2}</Card>
        <Stamp at={T.noche} text="movida" size={46} rot={-6} style={{ left: 20, top: 480 }} />
        {t > T.noche + 0.35 ? <Stamp at={T.noche + 0.35} text="nítida" color={GREEN} size={46} rot={5} style={{ left: 420, top: 480 }} /> : null}
      </div>
    </Pop>
  );
};

// ===== BLOQUE 4: batería, chip y "¿lo más raro?" =====
const BatteryScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const f = ease(t, T.bateria, 1.4, Easing.out(Easing.cubic));
  return (
    <Pop at={CUTS[2]} until={T.chip - 0.25} x={sx} y={480}>
      <div style={{ width: SW, display: "flex", flexDirection: "column", alignItems: "center", gap: 50 }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: 560, height: 260, borderRadius: 40, border: "12px solid #fff", padding: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ width: `${f * 100}%`, height: "100%", borderRadius: 22, background: `linear-gradient(90deg, ${GREEN}, #6CF0A8)`, boxShadow: `0 0 40px rgba(23,178,106,${0.6 * f})` }} />
          </div>
          <div style={{ width: 30, height: 100, borderRadius: "0 14px 14px 0", background: "#fff" }} />
        </div>
        {t > T.mah - 0.2 ? <Big v={7000 * ease(t, T.mah - 0.2, 0.8, Easing.out(Easing.cubic))} label="mAh" color="#9BF5C4" size={130} /> : null}
      </div>
    </Pop>
  );
};
const ChipScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const glow = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <Pop at={T.chip - 0.25} until={T.lo1 - 0.2} x={sx} y={420}>
      <div style={{ width: SW, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, position: "relative" }}>
        <div style={{ position: "relative", width: 460, height: 460 }}>
          {Array.from({ length: 28 }).map((_, i) => {
            const side = Math.floor(i / 7);
            const k = (i % 7) * 52 + 74;
            const st: React.CSSProperties = side === 0 ? { left: k, top: -22 } : side === 1 ? { left: k, bottom: -22 } : side === 2 ? { top: k, left: -22 } : { top: k, right: -22 };
            const vert = side < 2;
            return <div key={i} style={{ position: "absolute", width: vert ? 20 : 44, height: vert ? 44 : 20, borderRadius: 4, background: "#c9ced8", ...st }} />;
          })}
          <div style={{ position: "absolute", inset: 20, borderRadius: 34, background: "linear-gradient(145deg,#2a2f3c,#0d1018)", border: "4px solid #4a5163", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${60 + 60 * glow}px rgba(255,120,40,${0.35 + 0.3 * glow})` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>Snapdragon</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#FF8A3D", lineHeight: 1.1 }}>8 Elite</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "rgba(255,255,255,0.8)" }}>Extreme Gen 6</div>
          </div>
        </div>
        <Stamp at={T.potente} text="EL MÁS POTENTE" size={50} rot={-6} color="#D9480F" style={{ top: 470, left: 140 }} />
      </div>
    </Pop>
  );
};
const MasRaroScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.lo1 - 0.2} until={CUTS[3] - 0.05} x={sx} y={470}>
      <div style={{ width: SW, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 420, height: 420, borderRadius: 210, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `rotate(${Math.sin(t * 8) * 7}deg) scale(${1 + 0.04 * Math.sin(t * 10)})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: INK, lineHeight: 1, marginTop: -20 }}>?</div>
        </div>
      </div>
    </Pop>
  );
};

// ===== BLOQUE 5: GrapheneOS, el Android más privado, fecha y pregunta =====
const MiniPhone: React.FC<{ name: string; gold?: boolean; ok: number }> = ({ name, gold, ok }) => (
  <div style={{ position: "relative", width: 200, height: 250, borderRadius: 30, background: gold ? "linear-gradient(160deg,#3d4a35,#1b2118)" : "linear-gradient(160deg,#e9ecf2,#b9c0cc)", border: gold ? `5px solid ${GOLD}` : "5px solid #fff", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 18 }}>
    <div style={{ position: "absolute", top: 18, left: 18, width: 70, height: 70, borderRadius: 18, background: gold ? "#0b0d10" : "#2a2f3c" }} />
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: gold ? GOLD : INK }}>{name}</div>
    <div style={{ position: "absolute", right: -10, top: -14, opacity: ok > 0 ? 1 : 0 }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: GREEN, border: "5px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ok})` }}>
        <svg width={34} height={34} viewBox="0 0 20 20"><path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  </div>
);
const GrapheneScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const pPix = sp(T.pixel - 0.1, 240, 14);
  const pMoto = sp(T.admite - 0.1, 240, 14);
  return (
    <Pop at={CUTS[3]} until={T.android - 0.2} x={sx} y={370} from="up">
      <div style={{ width: SW, display: "flex", flexDirection: "column", gap: 44 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <MiniPhone name="Pixel" ok={pPix} />
          <MiniPhone name="Pixel" ok={sp(T.pixel + 0.05, 240, 14)} />
          <MiniPhone name="Moto" gold ok={pMoto} />
        </div>
        {t > T.graphene - 0.25 ? (
          <Pop at={T.graphene - 0.25} x={0} y={300} from="zoom">
            <Card title="grapheneos.org" w={SW} h={500} accent={GREEN}>
              <Shot src="graphene_top.png" w={SW} h={434} y0={60} y1={180} from={T.graphene} dur={2} />
            </Card>
          </Pop>
        ) : null}
      </div>
    </Pop>
  );
};
const PrivateScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const lock = ease(t, T.privado - 0.1, 0.35, Easing.out(Easing.back(2)));
  return (
    <Pop at={T.android - 0.2} until={T.sale - 0.2} x={sx} y={420}>
      <div style={{ width: SW, display: "flex", justifyContent: "center" }}>
        <svg width={520} height={620} viewBox="0 0 100 120">
          <defs>
            <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3ee08f" />
              <stop offset="1" stopColor="#0d7a47" />
            </linearGradient>
          </defs>
          <path d="M50 4 L92 20 L92 56 C92 84 72 104 50 116 C28 104 8 84 8 56 L8 20 Z" fill="url(#sh)" stroke="#fff" strokeWidth="3" />
          <g transform={`translate(50 64) scale(${lock})`}>
            <rect x="-16" y="-8" width="32" height="26" rx="5" fill="#fff" />
            <path d="M-10 -8 V-16 C-10 -28 10 -28 10 -16 V-8" stroke="#fff" strokeWidth="5" fill="none" />
            <circle cx="0" cy="4" r="4" fill="#0d7a47" />
          </g>
        </svg>
      </div>
    </Pop>
  );
};
const DateScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.sale - 0.2} until={T.lo2 - 0.2} x={sx} y={430}>
      <div style={{ width: SW, display: "flex", justifyContent: "center", position: "relative" }}>
        <div style={{ width: 460, borderRadius: 40, overflow: "hidden", background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `rotate(${-3 + Math.sin(t * 2) * 1.5}deg)` }}>
          <div style={{ height: 120, background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 64, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 4 }}>NOV</div>
          <div style={{ height: 340, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 250, color: INK }}>26</div>
        </div>
        <Stamp at={T.estados - 0.05} text="SOLO EE. UU." size={58} rot={-9} color="#1F4FD1" style={{ top: 420, left: 150 }} />
      </div>
    </Pop>
  );
};
const PollScene: React.FC = () => {
  const sp = useSp();
  const sx = useStageX();
  return (
    <Pop at={T.lo2 - 0.2} until={END - 0.1} x={sx} y={440} from="up">
      <div style={{ width: SW, borderRadius: 40, background: "rgba(255,255,255,0.97)", padding: "40px 36px", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, lineHeight: 1.1 }}>¿Lo cambiarías por tu iPhone?</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 34 }}>
          {["Sí", "Ni loco"].map((o, i) => {
            const p = sp(T.cambiarias + i * 0.15, 240, 14);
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
const KEY = new Set(["1.600", "dolares", "12.000", "nits", "raro", "200", "megapixeles", "sensor", "movimiento", "7.000", "qualcomm", "primer", "grapheneos", "privado", "26", "estados", "unidos"].map(norm));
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

export const MotoReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.mil1600, T.graphene].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <PriceScene />
        <ScreenScene />
        <RaroScene />
        <TeleScene />
        <EvsScene />
        <MotionScene />
        <NightScene />
        <BatteryScene />
        <ChipScene />
        <MasRaroScene />
        <GrapheneScene />
        <PrivateScene />
        <DateScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/moto.wav")} />
    </AbsoluteFill>
  );
};
