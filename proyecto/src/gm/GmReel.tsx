// Vídeo: GTA 6 saca un 99 en Metacritic y por qué esa nota importa tanto (2026-11-19). ~60 s, voz Marcos The Agent.
// Mundo visual: "Vice City de las notas": atardecer neón rosa/naranja/violeta, palmeras desenfocadas, cajas de nota
// verdes de Metacritic, capturas reales de Metacritic (GTA VI, Ocarina, Fallout NV), titulares reales (Engadget THQ),
// barras de críticas, contrato de bonus, gráfico de bolsa que se hunde y logo de Take-Two.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../gm.timing.json";
import envJson from "../gm.env.json";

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
const img = (f: string) => staticFile(`gm/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#00CE7A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
const PINK = "#FF4FA3";

export const T = {
  n99a: A("99", 0),
  metacritic: A("metacritic", 0),
  historia: A("historia"),
  mas: A("mas"),
  n150: A("150"),
  playstation: A("playstation"),
  n99b: A("99", 1),
  xbox: A("xbox"),
  n99c: A("99", 2),
  ni: A("ni"),
  mixta: A("mixta"),
  pero: A("pero"),
  noes: A("no", 0),
  ese: A("ese"),
  numero: A("numero"),
  unico: A("unico"),
  zelda: A("zelda"),
  n1998: A("1998"),
  consiguio: A("consiguio"),
  n22: A("22"),
  gta2: A("gta", 1),
  siete: A("siete"),
  porque: A("por", 0),
  nota: A("nota", 1),
  punto: A("punto", 0),
  millones: A("millones"),
  fallout: A("fallout"),
  n84: A("84"),
  estudio: A("estudio"),
  bonus: A("bonus", 0),
  n85: A("85"),
  porun: A("por", 1),
  quedaron: A("quedaron"),
  meta2: A("metacritic", 1),
  ventas: A("ventas"),
  bonus2: A("bonus", 1),
  bolsa: A("bolsa"),
  n2011: A("2011"),
  homefront: A("homefront"),
  acciones: A("acciones"),
  cayeron: A("cayeron"),
  n25: A("25%"),
  eso: A("eso", 1),
  n99e: A("99", 4),
  oro: A("oro"),
  taketwo: A("take-two"),
  tu: A("tu"),
  n100: A("100"),
  sigueme: A("sigueme"),
};
const CUTS = [T.mas - 0.25, T.pero - 0.3, T.unico - 0.45, T.porque - 0.35, T.meta2 - 0.4, T.eso - 0.45, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque: atardecer de Vice City que cambia ----------
const BGS = [
  { a: "#6b1f6e", b: "#2a0c3d", c: "#0c0414", sun: "#ff7a3d", glow: "rgba(255,79,163,0.40)" }, // gancho
  { a: "#0f4f55", b: "#082a33", c: "#020b10", sun: "#00ce7a", glow: "rgba(20,211,214,0.32)" }, // 150 críticas
  { a: "#7a2a1a", b: "#3a0f1e", c: "#12040a", sun: "#ffb347", glow: "rgba(255,120,60,0.36)" }, // la industria
  { a: "#2d2a7a", b: "#15123d", c: "#060514", sun: "#ff4fa3", glow: "rgba(150,110,255,0.36)" }, // Ocarina vs GTA
  { a: "#5a4410", b: "#2b1f08", c: "#0d0902", sun: "#f2b33d", glow: "rgba(242,179,61,0.32)" }, // Fallout
  { a: "#5e0f1d", b: "#2a0710", c: "#0b0204", sun: "#e5243b", glow: "rgba(229,36,59,0.36)" }, // bolsa
  { a: "#6b1f6e", b: "#2a0c3d", c: "#0c0414", sun: "#f2b33d", glow: "rgba(255,79,163,0.36)" }, // Take-Two
  { a: "#6b1f6e", b: "#2a0c3d", c: "#0c0414", sun: "#f2b33d", glow: "rgba(255,79,163,0.36)" }, // cierre
];
const Palm: React.FC<{ x: number; h: number; flip?: boolean; blur: number; sway: number }> = ({ x, h, flip, blur, sway }) => (
  <svg width={h * 0.75} height={h} viewBox="0 0 150 200" style={{ position: "absolute", left: x, bottom: -10, filter: `blur(${blur}px)`, transform: `scaleX(${flip ? -1 : 1}) rotate(${sway}deg)`, transformOrigin: "50% 100%", opacity: 0.85 }}>
    <path d="M70 200 C 74 150, 82 100, 92 62" stroke="#120616" strokeWidth="9" fill="none" />
    {[[-60, -10], [-40, 20], [0, -30], [40, 18], [62, -6], [20, 34], [-20, 36]].map(([dx, dy], i) => (
      <path key={i} d={`M92 62 Q ${92 + dx * 0.6} ${62 + dy - 26}, ${92 + dx} ${62 + dy + 18}`} stroke="#120616" strokeWidth="8" fill="none" strokeLinecap="round" />
    ))}
  </svg>
);
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  return (
    <AbsoluteFill style={{ opacity: op, background: `linear-gradient(180deg, ${g.c} 0%, ${g.b} 38%, ${g.a} 72%, ${g.sun} 100%)` }}>
      <div style={{ position: "absolute", left: 540 - 420 + Math.sin(t * 0.3) * 30, top: 1260, width: 840, height: 840, borderRadius: "50%", background: `radial-gradient(circle, ${g.sun} 0%, ${g.sun}aa 30%, transparent 62%)`, opacity: 0.55 }} />
      <div style={{ position: "absolute", left: -200 + Math.sin(t * 0.5 + i) * 200, top: 150 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)` }} />
    </AbsoluteFill>
  );
};
const GLYPHS = ["99", "100", "84", "★", "97", "98", "85", "%"];
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d14" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {/* rejilla de horizonte retro */}
      <div style={{ position: "absolute", left: -400, right: -400, top: 1500, height: 600, backgroundImage: "linear-gradient(rgba(255,120,200,0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(255,120,200,0.35) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, transform: "perspective(500px) rotateX(62deg)", transformOrigin: "50% 0%", filter: "blur(1.5px)", opacity: 0.5 }} />
      <Palm x={-90} h={720} blur={7} sway={Math.sin(t * 0.8) * 2} />
      <Palm x={780} h={620} flip blur={9} sway={Math.sin(t * 0.7 + 1) * 2} />
      {Array.from({ length: 14 }).map((_, i) => {
        const y = ((rnd(i + 40) * 2200 - t * 24 * (1 + (i % 3) * 0.5)) % 2200 + 2200) % 2200 - 150;
        const sz = 70 + rnd(i) * 110;
        return (
          <div key={i} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 60 + Math.sin(t * 0.6 + i) * 40, top: y, fontFamily: SANS, fontWeight: 900, fontSize: sz, color: i % 3 === 0 ? "rgba(0,206,122,0.55)" : "rgba(255,255,255,0.28)", filter: `blur(${5 + (i % 4) * 3}px)`, opacity: 0.5, transform: `rotate(${Math.sin(t * 0.4 + i) * 10}deg)` }}>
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
const Score: React.FC<{ n: number | string; s: number; color?: string; glow?: boolean; style?: React.CSSProperties }> = ({ n, s, color = GREEN, glow, style }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.16, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: s * 0.56, color: color === GREEN || color === GOLD ? "#0b1a12" : "#fff", letterSpacing: -s * 0.02, boxShadow: glow ? `0 0 ${s * 0.4}px ${color}, 0 ${s * 0.08}px 0 rgba(0,0,0,0.35)` : `0 ${s * 0.06}px 0 rgba(0,0,0,0.35)`, flexShrink: 0, ...style }}>
    {n}
  </div>
);
const Shot: React.FC<{ src: string; w: number; style?: React.CSSProperties }> = ({ src, w, style }) => <Img src={img(src)} style={{ width: w, display: "block", ...style }} />;
const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 48, color = "#fff", style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, WebkitTextStroke: "3px #0a0d14", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap", ...style }}>{children}</div>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.6, side: "R" },
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: CUTS[4], side: "L" },
  { at: CUTS[5], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.historia, g: "cheer" },
  { at: T.mas, g: "explain" },
  { at: T.ni, g: "point" },
  { at: T.pero, g: "explain" },
  { at: T.ese, g: "point" },
  { at: T.zelda, g: "cheer" },
  { at: T.consiguio, g: "explain" },
  { at: T.siete, g: "point" },
  { at: T.porque, g: "shrug" },
  { at: T.fallout, g: "explain" },
  { at: T.quedaron, g: "shrug" },
  { at: T.meta2, g: "explain" },
  { at: T.cayeron, g: "point" },
  { at: T.eso, g: "explain" },
  { at: T.tu, g: "cheer" },
  { at: END, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 && x.g in GEST ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const HOPS = [T.historia, T.zelda, T.cayeron];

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
  const hops = HOPS;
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

const SW = 730;
const useStageX = () => {
  const { t } = useT();
  let x = 175; // gancho centrado
  SIDES.forEach((s) => {
    const target = s.side === "L" ? 300 : 50;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ===== 0. GANCHO: página real de Metacritic con el 99 =====
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const sc = sp(T.n99a - 0.05, 260, 12);
  const badge = ease(t, T.historia - 0.25, 0.25, Easing.out(Easing.back(2)));
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx} y={400}>
      <div style={{ position: "relative", width: SW }}>
        <Card title="metacritic.com/game/grand-theft-auto-vi" w={SW} h={690} accent={GREEN}>
          <div style={{ position: "relative", height: 410, overflow: "hidden" }}>
            <Img src={img("yt_QdBZY2fkU-0.jpg")} style={{ position: "absolute", height: 410, left: -60 - t * 8, transform: `scale(${1.08 + t * 0.01})`, transformOrigin: "50% 50%" }} />
          </div>
          <Shot src="mc_gta6_crop.png" w={SW} />
        </Card>
        {t > T.n99a - 0.1 ? (
          <div style={{ position: "absolute", left: SW - 250, top: 230, transform: `scale(${0.2 + 0.8 * sc}) rotate(${(1 - sc) * -20 + 4}deg)` }}>
            <Score n={99} s={230} glow />
          </div>
        ) : null}
        {badge > 0 ? (
          <div style={{ position: "absolute", left: 30, top: 740, transform: `scale(${badge}) rotate(-4deg)`, transformOrigin: "0% 50%", padding: "14px 28px", borderRadius: 20, background: "#0d1018", border: `5px solid ${GOLD}`, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: GOLD, whiteSpace: "nowrap" }}>
            solo 2 en la historia
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 1. 150+ críticas, PS5 99, Xbox 99, cero notas mixtas =====
const GridScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const k = clamp01((t - T.n150 + 0.3) / 1.1);
  const n = Math.round(156 * Easing.out(Easing.cubic)(k));
  return (
    <Pop at={CUTS[0]} until={T.playstation - 0.2} x={sx} y={430} from="up">
      <Card title="críticas profesionales" w={SW} h={720} accent={GREEN} dark bodyBg="#0d1018">
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, padding: "22px 30px 10px" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: "#fff", lineHeight: 1 }}>{n}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#9fb3c8" }}>críticas</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, padding: "8px 30px" }}>
          {Array.from({ length: 156 }).map((_, i) => (
            <div key={i} style={{ width: 44, height: 44, borderRadius: 8, background: GREEN, opacity: i < n ? 1 : 0.08, transform: `scale(${i < n ? 1 : 0.6})` }} />
          ))}
        </div>
      </Card>
    </Pop>
  );
};
const PlatRow: React.FC<{ at: number; logo: string; name: string; reviews: string; scoreAt: number }> = ({ at, logo, name, reviews, scoreAt }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 240, 15);
  const sc = sp(scoreAt, 300, 11);
  if (t < at - 0.02) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, height: 230, padding: "0 30px", borderBottom: "2px solid #e8ebf0", transform: `translateX(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }}>
      <Img src={img(logo)} style={{ width: 130, height: 130, objectFit: "contain", borderRadius: 26 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK }}>{name}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#6a7385" }}>{reviews}</div>
      </div>
      {t > scoreAt - 0.05 ? <Score n={99} s={150} style={{ transform: `scale(${sc})` }} /> : null}
    </div>
  );
};
const PlatformScene: React.FC = () => {
  const sx = useStageX();
  return (
    <Pop at={T.playstation - 0.2} until={T.ni - 0.15} x={sx} y={470} from="right">
      <Card title="metascore por plataforma" w={SW} h={540} accent={GREEN}>
        <PlatRow at={T.playstation - 0.2} logo="logo_playstation.png" name="PS5" reviews="150 críticas" scoreAt={T.n99b} />
        <PlatRow at={T.xbox - 0.15} logo="logo_xbox.png" name="Xbox Series X" reviews="14 críticas" scoreAt={T.n99c} />
      </Card>
    </Pop>
  );
};
const DistScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const rows: [string, number, string][] = [
    ["Positivas", 156, GREEN],
    ["Mixtas", 0, "#FFBD3F"],
    ["Negativas", 0, "#FF6874"],
  ];
  return (
    <Pop at={T.ni - 0.15} until={CUTS[1]} x={sx} y={500} from="left">
      <div style={{ position: "relative" }}>
        <Card title="reparto de notas" w={SW} h={470} accent={GREEN}>
          <div style={{ padding: "30px 30px", display: "flex", flexDirection: "column", gap: 30 }}>
            {rows.map(([name, v, c], i) => {
              const p = ease(t, T.ni + i * 0.25, 0.6);
              return (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <div style={{ width: 220, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>{name}</div>
                  <div style={{ flex: 1, height: 52, borderRadius: 26, background: "#e8ebf0", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(v / 156) * 100 * p}%`, background: c, borderRadius: 26 }} />
                  </div>
                  <div style={{ width: 90, textAlign: "right", fontFamily: MONO, fontWeight: 800, fontSize: 40, color: v ? INK : RED }}>{Math.round(v * p)}</div>
                </div>
              );
            })}
          </div>
        </Card>
        <Stamp at={T.mixta + 0.05} text="CERO MIXTAS" color={RED} size={60} rot={-7} style={{ left: 150, top: 400 }} />
      </div>
    </Pop>
  );
};

// ===== 1b. no es el juego: es el número =====
const NumberScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const away = ease(t, T.noes, 0.5, Easing.inOut(Easing.cubic));
  const big = sp(T.ese - 0.1, 200, 11);
  return (
    <Pop at={CUTS[1]} until={CUTS[2]} x={sx} y={420} from="zoom">
      <div style={{ position: "relative", width: SW, height: 760 }}>
        <div style={{ position: "absolute", left: SW / 2 - 220, top: 40, width: 440, transform: `translateX(${-away * 260}px) rotate(${-4 - away * 14}deg) scale(${1 - away * 0.35})`, opacity: 1 - away * 0.6, filter: `blur(${away * 4}px) grayscale(${away})` }}>
          <Img src={img("gta6_cover.png")} style={{ width: 440, borderRadius: 26, border: "8px solid #fff", boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }} />
        </div>
        {t > T.ese - 0.1 ? (
          <div style={{ position: "absolute", left: SW / 2 - 200 + 80, top: 150, transform: `scale(${0.3 + 0.7 * big}) rotate(${Math.sin(t * 2) * 3}deg)` }}>
            <Score n={99} s={400} glow />
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 2. re-gancho: Ocarina (1998, 22 críticas) vs GTA 6 (2026, 156) =====
const GameCol: React.FC<{ at: number; cover: string; name: string; year: string; x: number }> = ({ at, cover, name, year, x }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 220, 13);
  if (t < at - 0.02) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: 340, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - p) * 200}px) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ position: "relative", width: 300, height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={img(cover)} style={{ maxWidth: 300, maxHeight: 300, borderRadius: 18, border: "6px solid #fff", boxShadow: "0 24px 60px rgba(0,0,0,0.55)" }} />
        <Score n={99} s={110} glow style={{ position: "absolute", right: -16, bottom: -20 }} />
      </div>
      <Label size={40} style={{ marginTop: 34 }}>{name}</Label>
      <Label size={36} color={GOLD}>{year}</Label>
    </div>
  );
};
const VersusScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const b1 = ease(t, T.n22 - 0.1, 0.5);
  const b2 = ease(t, T.gta2 - 0.1, 1.0, Easing.out(Easing.cubic));
  const x7 = ease(t, T.siete - 0.1, 0.25, Easing.out(Easing.back(2.5)));
  const MAXW = SW - 210;
  return (
    <Pop at={CUTS[2]} until={CUTS[3]} x={sx} y={400} from="up">
      <div style={{ position: "relative", width: SW, height: 820 }}>
        <Label size={46} color={GREEN} style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: -10 }}>CLUB DEL 99</Label>
        <div style={{ position: "absolute", left: 0, top: 70, width: SW, height: 440 }}>
          <GameCol at={CUTS[2] + 0.05} cover="gta6_cover.png" name="GTA 6" year="2026" x={SW - 345} />
          <GameCol at={T.zelda - 0.1} cover="ocarina.jpg" name="Ocarina of Time" year="1998" x={5} />
        </div>
        {t > T.consiguio - 0.2 ? (
          <div style={{ position: "absolute", left: 0, top: 560, width: SW, padding: "24px 26px", borderRadius: 28, background: "rgba(13,16,24,0.92)", border: "3px solid rgba(255,255,255,0.18)", opacity: ease(t, T.consiguio - 0.2, 0.25) }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#9fb3c8", marginBottom: 14 }}>críticas para su 99</div>
            {[
              ["Zelda", 22, b1, "#b9a6ff"],
              ["GTA 6", 156, b2, GREEN],
            ].map(([n, v, p, c]) => (
              <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 16, height: 62 }}>
                <div style={{ width: 120, fontFamily: SANS, fontWeight: 900, fontSize: 32, color: "#fff" }}>{n}</div>
                <div style={{ height: 40, width: Math.max(4, (MAXW * (v as number)) / 156 * (p as number)), borderRadius: 20, background: c as string }} />
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff" }}>{Math.round((v as number) * (p as number))}</div>
              </div>
            ))}
            {x7 > 0 ? (
              <div style={{ position: "absolute", right: 22, top: -50, width: 130, height: 130, borderRadius: 65, background: PINK, border: "7px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff", transform: `scale(${x7}) rotate(${Math.sin(t * 4) * 6}deg)` }}>×7</div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 3. ¿por qué importa? un punto = millones; Fallout New Vegas 84 vs 85 =====
const QuestionScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const one = sp(T.punto - 0.1, 240, 12);
  return (
    <Pop at={CUTS[3]} until={T.fallout - 0.2} x={sx} y={460} from="zoom">
      <div style={{ position: "relative", width: SW, height: 700 }}>
        <div style={{ position: "absolute", left: SW / 2 - 130, top: 0, width: 260, height: 260, borderRadius: 130, background: PINK, border: "9px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 190, color: "#fff", transform: `rotate(${Math.sin(t * 3) * 7}deg) scale(${t > T.punto - 0.1 ? 1 - one * 0.35 : 1})`, boxShadow: "0 0 60px rgba(255,79,163,0.6)" }}>?</div>
        {t > T.punto - 0.1 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, transform: `scale(${one})` }}>
            <Score n={84} s={170} color="#3b4256" style={{ color: "#fff" }} />
            <Label size={90} color={GOLD}>→</Label>
            <Score n={85} s={170} glow />
          </div>
        ) : null}
        {t > T.millones - 0.1 ? (
          <Label size={80} color={GOLD} style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 520, transform: `scale(${ease(t, T.millones - 0.1, 0.25, Easing.out(Easing.back(2)))})` }}>
            = millones
          </Label>
        ) : null}
      </div>
    </Pop>
  );
};
const FalloutScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.fallout - 0.2} until={T.estudio - 0.15} x={sx} y={430} from="left">
      <Card title="metacritic.com/game/fallout-new-vegas" w={SW} h={700} accent="#FFBD3F">
        <div style={{ position: "relative", height: 430, overflow: "hidden", background: "#1d1408" }}>
          <Img src={img("fallout_nv.png")} style={{ position: "absolute", width: SW, top: -120 - (t - T.fallout) * 14 }} />
        </div>
        <Shot src="mc_fnv_crop.png" w={SW} />
      </Card>
    </Pop>
  );
};
const ContractScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const fill = ease(t, T.bonus - 0.1, 1.3, Easing.out(Easing.cubic)) * 84;
  const BAR = SW - 80;
  return (
    <Pop at={T.estudio - 0.15} until={CUTS[4]} x={sx} y={450} from="right">
      <div style={{ position: "relative" }}>
        <Card title="contrato · bonus del estudio" w={SW} h={560} accent={GOLD}>
          <div style={{ padding: "30px 40px" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#4a5262" }}>Obsidian cobra el bonus si</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: INK }}>Metascore ≥</div>
              <Score n={85} s={110} />
            </div>
            <div style={{ position: "relative", marginTop: 70, height: 60, width: BAR, borderRadius: 30, background: "#e8ebf0", overflow: "visible" }}>
              <div style={{ height: "100%", width: (BAR * fill) / 100, borderRadius: 30, background: GREEN }} />
              <div style={{ position: "absolute", left: BAR * 0.85 - 4, top: -30, width: 8, height: 120, background: RED, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: BAR * 0.85 - 40, top: -78, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: RED }}>85</div>
              <div style={{ position: "absolute", left: (BAR * fill) / 100 - 60, top: 74, fontFamily: MONO, fontWeight: 800, fontSize: 44, color: INK, opacity: clamp01((t - T.bonus) * 3) }}>{Math.round(fill)}</div>
            </div>
          </div>
        </Card>
        <Stamp at={T.quedaron - 0.05} text="SIN BONUS" size={80} rot={-9} style={{ left: 140, top: 430 }} />
      </div>
    </Pop>
  );
};

// ===== 4. ventas, bonus, bolsa; THQ -25 % en un día =====
const IconCart = () => (
  <svg width={90} height={90} viewBox="0 0 24 24"><path d="M3 4h3l2.4 10.2a1.5 1.5 0 0 0 1.5 1.1h7.6a1.5 1.5 0 0 0 1.4-1.1L21 8H7" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx="10" cy="20" r="1.6" fill="#fff" /><circle cx="17" cy="20" r="1.6" fill="#fff" /></svg>
);
const IconCoin = () => (
  <svg width={90} height={90} viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="#fff" strokeWidth="2.2" fill="none" /><path d="M14.8 9.2c-.6-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2 2.8.8 2.8 2-1.2 2-2.8 2c-1.2 0-2.3-.5-2.9-1.4M12 6.2v1.6m0 8.4v1.6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
);
const IconChart = () => (
  <svg width={90} height={90} viewBox="0 0 24 24"><path d="M3 20h18M5 16l4-5 4 3 6-8" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const TilesScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const tiles: [string, number, React.ReactNode, string][] = [
    ["VENTAS", T.ventas - 0.1, <IconCart key="a" />, "#0A84FF"],
    ["BONUS", T.bonus2 - 0.1, <IconCoin key="b" />, GOLD],
    ["BOLSA", T.bolsa - 0.1, <IconChart key="c" />, RED],
  ];
  return (
    <Pop at={CUTS[4]} until={T.n2011 - 0.2} x={sx} y={420} from="up">
      <div style={{ position: "relative", width: SW, height: 780 }}>
        <div style={{ position: "absolute", left: SW / 2 - 240, top: 0, width: 480, height: 150, borderRadius: 30, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
          <Score n={99} s={96} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK }}>Metacritic</div>
        </div>
        {tiles.map(([name, at, icon, c], i) => {
          const p = sp(at, 240, 14);
          if (t < at - 0.02) return null;
          return (
            <div key={name} style={{ position: "absolute", left: 30 + i * 6, top: 200 + i * 190, width: SW - 60, height: 160, borderRadius: 30, background: c, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", boxShadow: "0 20px 50px rgba(0,0,0,0.45)", transform: `translateX(${(1 - p) * (i % 2 ? 300 : -300)}px) rotate(${(i - 1) * 1.5}deg)`, opacity: clamp01(p * 2) }}>
              {icon}
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#fff", letterSpacing: 2 }}>{name}</div>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};
const StockScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const W = SW - 60;
  const H = 300;
  const drop = ease(t, T.cayeron - 0.1, 0.7, Easing.in(Easing.cubic));
  const pts = Array.from({ length: 40 }).map((_, i) => {
    const x = (i / 39) * W;
    const base = 90 + Math.sin(i * 0.7) * 14 + rnd(i) * 10;
    const y = i < 28 ? base : base + (i - 27) / 12 * 190 * drop;
    return [x, y];
  });
  const reveal = ease(t, T.n2011, 1.2);
  const n = Math.max(2, Math.floor(28 * reveal) + (drop > 0 ? Math.ceil(12 * clamp01(drop * 1.3)) : 0));
  const d = pts.slice(0, n).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const lab = ease(t, T.n25 - 0.1, 0.25, Easing.out(Easing.back(2.5)));
  return (
    <Pop at={T.n2011 - 0.2} until={CUTS[5]} x={sx} y={420} from="right">
      <div style={{ position: "relative", width: SW }}>
        <Card title="engadget.com · 15 mar 2011" w={SW} h={290} accent={RED}>
          <Shot src="engadget_crop.png" w={SW} style={{ marginTop: 6 }} />
        </Card>
        {t > T.acciones - 0.3 ? (
          <Pop at={T.acciones - 0.3} x={0} y={320} from="up">
            <Card title="THQ · bolsa" w={SW} h={440} dark accent={RED} bodyBg="#0d1018">
              <svg width={W} height={H + 40} style={{ position: "absolute", left: 30, top: 20 }}>
                <path d={d} stroke={drop > 0.05 ? RED : GREEN} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              {lab > 0 ? (
                <div style={{ position: "absolute", left: 40, top: 220, padding: "10px 24px", borderRadius: 20, background: RED, fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff", transform: `scale(${lab})` }}>-25 %</div>
              ) : null}
            </Card>
          </Pop>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 5. Take-Two: 99 que vale oro; ¿tú le darías un 100? =====
const GoldScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const gold = ease(t, T.oro - 0.15, 0.4);
  const p = sp(T.n99e - 0.1, 220, 12);
  return (
    <Pop at={CUTS[5]} until={T.tu - 0.2} x={sx} y={440} from="zoom">
      <div style={{ position: "relative", width: SW, height: 760 }}>
        <div style={{ position: "absolute", left: SW / 2 - 220, top: 0, width: 440, height: 300, borderRadius: 34, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
          <Img src={img("taketwo.png")} style={{ width: 300 }} />
        </div>
        {t > T.n99e - 0.1 ? (
          <div style={{ position: "absolute", left: SW / 2 - 160, top: 360, transform: `scale(${p}) rotate(${Math.sin(t * 2) * 3}deg)` }}>
            <Score n={99} s={320} color={gold > 0.5 ? GOLD : GREEN} glow />
            {gold > 0 ? (
              <div style={{ position: "absolute", inset: 0, borderRadius: 52, background: `linear-gradient(115deg, transparent ${(gold * 140 - 40).toFixed(0)}%, rgba(255,255,255,0.75) ${(gold * 140 - 25).toFixed(0)}%, transparent ${(gold * 140 - 10).toFixed(0)}%)` }} />
            ) : null}
          </div>
        ) : null}
      </div>
    </Pop>
  );
};
const AskScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const k = ease(t, T.tu, 0.9, Easing.inOut(Easing.cubic));
  const v = Math.round(90 + 10 * k);
  const BAR = 560;
  return (
    <Pop at={T.tu - 0.2} until={END - 0.1} x={sx + (SW - 660) / 2} y={480} from="up">
      <div style={{ position: "relative", width: 660, borderRadius: 30, background: "rgba(246,247,250,0.98)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", padding: "34px 50px 40px" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#6a7385", letterSpacing: 3 }}>TU NOTA</div>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 10 }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, flex: 1 }}>Grand Theft Auto VI</div>
          <Score n={v} s={120} />
        </div>
        <div style={{ position: "relative", marginTop: 40, height: 22, width: BAR, borderRadius: 11, background: "linear-gradient(90deg, #FF6874, #FFBD3F 50%, #00CE7A)" }}>
          <div style={{ position: "absolute", left: (BAR * v) / 100 - 26, top: -15, width: 52, height: 52, borderRadius: 26, background: "#fff", border: `6px solid ${INK}` }} />
        </div>
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["99", "metacritic", "historia", "150", "mixta", "numero", "zelda", "22", "siete", "punto", "millones", "84", "85", "bonus", "bolsa", "25%", "oro", "100"].map(norm));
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
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/%$/, " %").replace(/(\D)\.+$/, "$1").replace(/(\d\.\d)\.$/, "$1");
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

export const GmReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.n99a, T.zelda, T.quedaron, T.cayeron + 0.3].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <GridScene />
        <PlatformScene />
        <DistScene />
        <NumberScene />
        <VersusScene />
        <QuestionScene />
        <FalloutScene />
        <ContractScene />
        <TilesScene />
        <StockScene />
        <GoldScene />
        <AskScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/gm.wav")} />
    </AbsoluteFill>
  );
};
