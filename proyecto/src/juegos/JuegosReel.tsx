// Vídeo: "4 juegos que te enseñan a programar" (2026-11-20). ~41 s, voz Marcos The Agent.
// Ref: reel IG DeNiMAiNIPd (Flexbox Froggy + Elevator Saga). Añadidos: OverTheWire Bandit y SQL Murder Mystery.
// Mundo visual: "lanzador de juegos hacker": barra de terminal arriba con los 4 slots (se van desbloqueando), una
// pantalla grande que alterna captura real del juego → demo animada (rana que salta a su hoja con CSS, ascensores
// con JS, terminal SSH, consulta SQL), glitch RGB en cada cambio, scanlines y lluvia de código. Fondo cambia por juego.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Avatar } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../juegos.timing.json";
import envJson from "../juegos.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const END = timing.duration;
export const DURATION = END + 3.3;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`juegos/${f}`);

const INK = "#0B1110";
const RED = "#FF3B4E";
const TERM = "#39FF8E";
const GOLD = "#FFC94D";
const FROG = "#3FA34D";

export const T = {
  cuatro: A("cuatro", 0),
  gratis: A("gratis"),
  el0: A("el", 0),
  flexbox0: A("flexbox", 0),
  llevas: A("llevas"),
  escribiendo: A("escribiendo"),
  veinti: A("veinticuatro"),
  dominas: A("dominas"),
  el1: A("el", 1),
  bestia: A("bestia"),
  elevator: A("elevator"),
  programas: A("programas"),
  javascript: A("javascript"),
  mover: A("mover"),
  tiempo: A("tiempo"),
  y_ahora: A("ahora") - 0.22,
  nadie: A("nadie"),
  bandit: A("bandit"),
  entras: A("entras"),
  ssh: A("ssh"),
  contrasena: A("contrasena"),
  escondida: A("escondida"),
  asi: A("asi"),
  linux: A("linux"),
  hacker: A("hacker"),
  sql0: A("sql", 0),
  asesinato: A("asesinato"),
  consultas: A("consultas"),
  solo_q: A("solo"),
  los_enlaces: A("los", 1),
  enlaces: A("enlaces"),
  fijado: A("fijado"),
  cual: A("cual"),
  sigueme: A("sigueme"),
};
// cortes de bloque: gancho | froggy | elevator | "los dos que nadie..." + bandit | sql | cierre
const CUTS = [T.el0 - 0.12, T.el1 - 0.12, T.y_ahora - 0.1, A("y", 5) - 0.05, T.los_enlaces - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#0f5a36", b: "#07301d", c: "#02110a", glow: "rgba(57,255,142,0.28)", warm: "rgba(255,201,77,0.12)" }, // gancho
  { a: "#2e6b1f", b: "#173a10", c: "#061304", glow: "rgba(140,255,120,0.28)", warm: "rgba(255,230,90,0.16)" }, // froggy
  { a: "#4a4a36", b: "#25251a", c: "#0c0c08", glow: "rgba(255,230,160,0.22)", warm: "rgba(57,255,142,0.14)" }, // elevator
  { a: "#0b3d2a", b: "#05241a", c: "#010c08", glow: "rgba(57,255,142,0.34)", warm: "rgba(255,59,78,0.12)" }, // bandit
  { a: "#6e2a12", b: "#3a140a", c: "#140603", glow: "rgba(255,120,60,0.30)", warm: "rgba(255,59,78,0.16)" }, // sql
  { a: "#3d1f6e", b: "#20103d", c: "#0b0619", glow: "rgba(181,123,255,0.30)", warm: "rgba(57,255,142,0.16)" }, // cierre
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
const CODE = "01アイウエオ#$%&*<>/{}[]=+;flex";
const Background: React.FC = () => {
  const { t, frame } = useT();
  const bi = CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, CUTS[bi - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#06100b" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = rnd(i) * 1080;
        const sp = 60 + rnd(i + 3) * 110;
        const y = ((t * sp + rnd(i + 9) * 2200) % 2400) - 500;
        const blur = 1.5 + (i % 4) * 2.5;
        const chars = Array.from({ length: 14 }).map((__, k) => CODE[Math.floor(rnd(i * 31 + k + Math.floor(t * 8)) * CODE.length)]);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 800, fontSize: 28 + (i % 3) * 14, lineHeight: 1.1, color: i % 5 === 0 ? "rgba(255,255,255,0.2)" : "rgba(57,255,142,0.22)", filter: `blur(${blur}px)`, width: 40, wordBreak: "break-all" }}>
            {chars.join("")}
          </div>
        );
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const w = 160 + rnd(i + 50) * 160;
        const y = ((rnd(i + 40) * 2100 - t * 18 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        return <div key={`p${i}`} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 80, top: y, width: w, height: w * 0.62, borderRadius: 14, background: "linear-gradient(135deg, rgba(57,255,142,0.14), rgba(255,255,255,0.03))", border: "4px solid rgba(57,255,142,0.10)", filter: `blur(${9 + (i % 4) * 3}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 8}deg)` }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- glitch en los cortes y en los cambios captura → demo ----------
const GLITCH = [...CUTS, T.llevas - 0.1, T.programas - 0.1, T.bandit - 0.1, T.entras - 0.1, T.asesinato - 0.15, T.cual - 0.1];
const glitchAmt = (t: number) => GLITCH.reduce((a, c) => (t > c - 0.04 && t < c + 0.24 ? Math.max(a, 1 - (t - c + 0.04) / 0.28) : a), 0);
const GlitchBars: React.FC = () => {
  const { t, frame } = useT();
  const g = glitchAmt(t);
  if (g <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const r = rnd(i * 13 + frame);
        const y = rnd(i * 7 + frame * 3) * 1920;
        const h = 8 + r * 70;
        return <div key={i} style={{ position: "absolute", left: (rnd(i + frame) - 0.5) * 120 * g, top: y, width: 1080, height: h, background: i % 2 ? `rgba(57,255,142,${0.35 * g})` : `rgba(255,59,200,${0.28 * g})`, mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; term?: boolean }> = ({ title, w, h, children, accent = TERM, dark, bodyBg, term }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: dark ? "#0d1512" : "#fff", boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 0 2px ${dark ? "rgba(57,255,142,0.18)" : "transparent"}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 62, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: dark ? "#14201b" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: term ? MONO : SANS, fontWeight: 800, fontSize: term ? 25 : 28, color: dark ? "#e8fff2" : INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginLeft: 4 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.94)", ...style }}>
      {text}
    </div>
  );
};
// captura real que se desplaza (Ken Burns vertical)
const Shot: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; dark?: number }> = ({ src, w, h, from, dur, z0 = 1.02, z1 = 1.14, ox = "50% 30%", dark = 0 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0 }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: ox, transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,10,8,${dark})` }} /> : null}
    </div>
  );
};
const Typed: React.FC<{ text: string; at: number; cps?: number; style?: React.CSSProperties; cursor?: boolean }> = ({ text, at, cps = 40, style, cursor = true }) => {
  const { t } = useT();
  if (t < at) return null;
  const n = Math.floor(Math.max(0, t - at) * cps);
  const done = n >= text.length;
  return (
    <span style={style}>
      {text.slice(0, n)}
      {cursor && (!done || Math.floor(t * 3) % 2 === 0) ? <span style={{ opacity: 0.9 }}>▌</span> : null}
    </span>
  );
};
const Lock: React.FC<{ s: number; c?: string; open?: number }> = ({ s, c = "#fff", open = 0 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <rect x="4" y="10" width="16" height="12" rx="3" fill={c} />
    <path d="M8 10 V7 a4 4 0 0 1 8 0 V10" stroke={c} strokeWidth="2.6" fill="none" transform={`translate(0 ${-open * 3}) rotate(${open * -20} 16 10)`} />
  </svg>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[0], side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
  { at: CUTS[4], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.gratis, g: "cheer" },
  { at: T.el0, g: "explain" },
  { at: T.escribiendo, g: "point" },
  { at: T.dominas, g: "cheer" },
  { at: T.el1, g: "explain" },
  { at: T.bestia, g: "shrug" },
  { at: T.programas, g: "point" },
  { at: T.mover, g: "explain" },
  { at: T.y_ahora, g: "point" },
  { at: T.entras, g: "explain" },
  { at: T.escondida, g: "shrug" },
  { at: T.hacker, g: "cheer" },
  { at: T.sql0, g: "explain" },
  { at: T.consultas, g: "point" },
  { at: T.enlaces, g: "point" },
  { at: T.cual, g: "shrug" },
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
  const base = 1660 + Math.sin(t * 3.1) * 7;
  const hops = [T.gratis, T.dominas, T.bestia, T.hacker, T.consultas + 0.6];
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

// ---------- barra del lanzador (arriba, fija y evoluciona) ----------
const GAMES = [
  { n: "FLEXBOX FROGGY", c: FROG, at: T.flexbox0 },
  { n: "ELEVATOR SAGA", c: "#C9C39A", at: T.elevator },
  { n: "BANDIT", c: TERM, at: T.bandit },
  { n: "SQL MURDER", c: "#FF8A3D", at: T.sql0 },
];
const curGame = (t: number) => (t < CUTS[0] ? -1 : t < CUTS[1] ? 0 : t < CUTS[2] ? 1 : t < CUTS[3] ? 2 : t < CUTS[4] ? 3 : 4);
const Launcher: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > END - 0.15) return null;
  const cg = curGame(t);
  const cmd = cg < 0 ? "ls ~/juegos" : cg < 4 ? `./jugar ${["froggy", "elevator", "bandit", "murder"][cg]}` : "cat comentario_fijado.txt";
  const cmdAt = cg < 0 ? 0 : cg < 4 ? CUTS[cg] : CUTS[4];
  return (
    <Abs style={{ left: 40, top: 270, width: 1000 }}>
      <div style={{ borderRadius: 22, background: "rgba(6,16,11,0.92)", border: "2px solid rgba(57,255,142,0.35)", boxShadow: "0 18px 50px rgba(0,0,0,0.5), 0 0 30px rgba(57,255,142,0.12)", padding: "16px 22px" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: TERM, height: 40, whiteSpace: "nowrap", overflow: "hidden" }}>
          <span style={{ color: "#8fb" }}>root@noticiasde.ia:~$ </span>
          <Typed key={cmd} text={cmd} at={cmdAt} cps={34} />
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
          {GAMES.map((g, i) => {
            const on = t >= g.at - 0.1;
            const p = on ? sp(g.at - 0.1, 220, 14) : 0;
            const active = cg === i;
            return (
              <div key={i} style={{ flex: 1, height: 66, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: on ? (active ? g.c : "rgba(57,255,142,0.12)") : "rgba(255,255,255,0.05)", border: `3px solid ${on ? g.c : "rgba(255,255,255,0.12)"}`, transform: `scale(${active ? 1 + 0.06 * p : 1})`, boxShadow: active ? `0 0 26px ${g.c}` : "none" }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 22, color: on ? (active ? INK : "#dfe") : "rgba(255,255,255,0.4)", whiteSpace: "nowrap" }}>
                  {on ? `${i + 1}·${g.n.split(" ")[0]}` : `${i + 1}·???`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Abs>
  );
};

// ---------- pantalla principal ----------
const MW = 920;
const MH = 700;
const MX = 80;
const MY = 470;
const MIH = MH - 62;
const Main: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; term?: boolean; enter?: "zoom" | "left" | "right" | "up" }> = ({ from, to, title, children, accent, dark, bodyBg, term, enter = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < from - 0.02 || t >= to) return null;
  const p = from <= 0 ? 1 : sp(from, 230, 16);
  const out = ease(t, to - 0.14, 0.14, Easing.in(Easing.cubic));
  const tr = enter === "left" ? `translateX(${(1 - p) * -300}px) rotate(${(1 - p) * -5}deg)` : enter === "right" ? `translateX(${(1 - p) * 300}px) rotate(${(1 - p) * 5}deg)` : enter === "up" ? `translateY(${(1 - p) * 180}px)` : `scale(${0.62 + 0.38 * p})`;
  return (
    <Abs style={{ left: MX, top: MY, transform: `${tr} scale(${1 - out * 0.35})`, opacity: clamp01(p * 3) * (1 - out) }}>
      <Card title={title} w={MW} h={MH} accent={accent} dark={dark} bodyBg={bodyBg} term={term}>
        {children}
      </Card>
    </Abs>
  );
};

// 1. gancho: 4 capturas reales tapadas con "?"
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const shots = ["froggy.png", "elevator_run.png", "bandit.png", "sqlmurder.png"];
  return (
    <Main from={0} to={CUTS[0]} title="~/juegos  ·  4 elementos" dark term bodyBg="#08110d">
      <div style={{ position: "absolute", inset: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 16 }}>
        {shots.map((s, i) => {
          const p = i === 0 ? 1 : sp(i * 0.07, 240, 14);
          const jitter = Math.floor(t * 12 + i) % 7 === 0 ? (rnd(i + Math.floor(t * 12)) - 0.5) * 14 : 0;
          return (
            <div key={i} style={{ position: "relative", borderRadius: 16, overflow: "hidden", transform: `scale(${0.7 + 0.3 * p}) translateX(${jitter}px)`, opacity: clamp01(p * 2), border: "3px solid rgba(57,255,142,0.4)" }}>
              <Img src={img(s)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(7px) saturate(1.2)", transform: "scale(1.1)" }} />
              <div style={{ position: "absolute", inset: 0, background: "rgba(4,12,8,0.35)" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: "#fff", WebkitTextStroke: "6px #04100a", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)", transform: `scale(${1 + 0.05 * Math.sin(t * 5 + i)})` }}>?</div>
            </div>
          );
        })}
      </div>
      <Stamp at={T.gratis} text="GRATIS" color={FROG} size={110} rot={-8} style={{ left: 230, top: 210 }} />
    </Main>
  );
};

// 2. Flexbox Froggy
const FroggyShot: React.FC = () => (
  <Main from={T.el0 - 0.05} to={T.llevas - 0.1} title="flexboxfroggy.com" accent={FROG} enter="right">
    <Shot src="froggy.png" w={MW} h={MIH} from={T.el0} dur={2} z0={1.0} z1={1.12} ox="30% 20%" />
  </Main>
);
const Frog: React.FC<{ c: string; s?: number }> = ({ c, s = 90 }) => (
  <svg width={s} height={s * 0.8} viewBox="0 0 100 80">
    <ellipse cx="50" cy="52" rx="40" ry="26" fill={c} />
    <circle cx="30" cy="24" r="15" fill={c} />
    <circle cx="70" cy="24" r="15" fill={c} />
    <circle cx="30" cy="24" r="8" fill="#fff" />
    <circle cx="70" cy="24" r="8" fill="#fff" />
    <circle cx="31" cy="25" r="4.5" fill="#111" />
    <circle cx="71" cy="25" r="4.5" fill="#111" />
    <rect x="30" y="44" width="40" height="22" rx="6" fill="rgba(255,255,255,0.35)" />
  </svg>
);
const Pad: React.FC<{ c: string; s?: number }> = ({ c, s = 110 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M50 50 L95 38 A46 46 0 1 1 82 18 Z" fill={c} />
  </svg>
);
const FroggyDemo: React.FC = () => {
  const { t } = useT();
  const code = "justify-content: flex-end;";
  const typedEnd = T.escribiendo + 0.1 + code.length / 30;
  const hop = ease(t, typedEnd, 0.55, Easing.inOut(Easing.cubic));
  const lvl = t < T.veinti ? 1 : Math.min(24, 1 + Math.floor(ease(t, T.veinti, 1.0, Easing.out(Easing.quad)) * 23));
  const all = t >= T.dominas;
  const pondW = MW - 380;
  return (
    <Main from={T.llevas - 0.1} to={CUTS[1]} title={`Flexbox Froggy · Nivel ${lvl} de 24`} accent={FROG} bodyBg="#3E9E4A" enter="zoom">
      {/* editor */}
      <div style={{ position: "absolute", left: 22, top: 26, width: 330, bottom: 26, borderRadius: 16, background: "#E8E8E8", padding: "18px 16px", fontFamily: MONO, fontWeight: 700, fontSize: 21, color: "#777", lineHeight: 1.7 }}>
        <div>#pond {"{"}</div>
        <div style={{ paddingLeft: 18 }}>display: flex;</div>
        <div style={{ paddingLeft: 10, background: "#fff", borderRadius: 6, color: "#222", minHeight: 34, whiteSpace: "nowrap", overflow: "hidden", fontSize: 19 }}>
          <Typed text={code} at={T.escribiendo + 0.1} cps={30} />
        </div>
        <div>{"}"}</div>
        <div style={{ position: "absolute", right: 16, bottom: 16, borderRadius: 10, background: hop >= 1 ? "#E05A5A" : "#c88", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 24, padding: "8px 18px" }}>Siguiente</div>
      </div>
      {/* estanque */}
      <div style={{ position: "absolute", right: 22, top: 26, width: pondW, bottom: 26, borderRadius: 16, background: "#1F5768", overflow: "hidden" }}>
        {!all ? (
          <>
            <div style={{ position: "absolute", right: 20, top: 200 }}><Pad c="#2E8B3A" /></div>
            <div style={{ position: "absolute", left: 20 + hop * (pondW - 150), top: 212 - Math.sin(hop * Math.PI) * 120 }}><Frog c="#5FD36A" /></div>
          </>
        ) : (
          [0, 1, 2].map((i) => {
            const p = ease(t, T.dominas + i * 0.1, 0.3, Easing.out(Easing.back(2)));
            const cs = [["#2E8B3A", "#5FD36A"], ["#C8C83A", "#FFEA4A"], ["#C83A3A", "#FF6A6A"]][i];
            return (
              <div key={i} style={{ position: "absolute", left: 40 + i * 150, top: 120 + i * 110, transform: `scale(${p})` }}>
                <Pad c={cs[0]} s={120} />
                <div style={{ position: "absolute", left: 14, top: 22 }}><Frog c={cs[1]} s={88} /></div>
              </div>
            );
          })
        )}
      </div>
      <Stamp at={T.dominas + 0.2} text="24/24" color={FROG} size={84} rot={-7} style={{ left: 380, top: 360 }} />
    </Main>
  );
};

// 3. Elevator Saga
const ElevShot: React.FC = () => (
  <Main from={T.el1 - 0.05} to={T.programas - 0.1} title="play.elevatorsaga.com" accent="#B9B38A" enter="left">
    <Shot src="elevator_run.png" w={MW} h={MIH} from={T.el1} dur={3} z0={1.0} z1={1.25} ox="25% 25%" />
  </Main>
);
const Person: React.FC<{ c?: string }> = ({ c = "#fff" }) => (
  <svg width="16" height="30" viewBox="0 0 16 30">
    <circle cx="8" cy="5" r="4.5" fill={c} />
    <rect x="3" y="11" width="10" height="12" rx="3" fill={c} />
    <rect x="4" y="22" width="3" height="8" fill={c} />
    <rect x="9" y="22" width="3" height="8" fill={c} />
  </svg>
);
const ElevDemo: React.FC = () => {
  const { t } = useT();
  const floors = 6;
  const fh = 50;
  const lines = ["elevator.on(\"floor_button_pressed\",", "  function(floorNum) {", "    elevator.goToFloor(floorNum);", "});"];
  const cars = [0, 1, 2].map((i) => {
    const ph = t * (0.9 + i * 0.25) + i * 1.7;
    const f = (Math.sin(ph) * 0.5 + 0.5) * (floors - 1);
    return f;
  });
  const hud = t >= T.mover - 0.05;
  const moved = hud ? Math.round(ease(t, T.mover, 1.4, Easing.out(Easing.quad)) * 100) : 0;
  const secs = hud ? Math.max(0, 68 - Math.floor((t - T.mover) * 9)) : 68;
  return (
    <Main from={T.programas - 0.1} to={CUTS[2]} title="Challenge #5 · 100 personas en 68 s" accent="#B9B38A" bodyBg="#BDB894" enter="zoom">
      {/* edificio */}
      <div style={{ position: "absolute", left: 20, right: 20, top: 18, height: floors * fh, background: "#3a3a3a", borderRadius: 10, overflow: "hidden" }}>
        {Array.from({ length: floors }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * fh, height: fh, borderBottom: "2px solid #555", background: i % 2 ? "#444" : "#4b4b4b" }}>
            <div style={{ position: "absolute", left: 12, top: 6, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#777" }}>{floors - 1 - i}</div>
            {[0, 1].map((k) => (rnd(i * 5 + k + Math.floor(t * 1.5)) > 0.55 ? <div key={k} style={{ position: "absolute", left: 70 + k * 26, top: 12 }}><Person /></div> : null))}
          </div>
        ))}
        {cars.map((f, i) => (
          <div key={i} style={{ position: "absolute", left: 260 + i * 150, top: (floors - 1 - f) * fh + 3, width: 96, height: fh - 6, background: "#2c6e72", border: "3px solid #9ee", borderRadius: 4, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 3 }}>
            {[0, 1, 2].slice(0, 1 + ((i + Math.floor(t)) % 3)).map((k) => <Person key={k} />)}
          </div>
        ))}
        {hud ? (
          <div style={{ position: "absolute", right: 12, top: 10, width: 220, borderRadius: 10, background: "rgba(0,0,0,0.75)", padding: "10px 14px", fontFamily: MONO, fontWeight: 800, fontSize: 22, color: "#ddd", lineHeight: 1.5 }}>
            <div>Personas <span style={{ color: TERM, float: "right" }}>{moved}</span></div>
            <div>Tiempo <span style={{ color: secs < 30 ? RED : GOLD, float: "right" }}>{secs}s</span></div>
          </div>
        ) : null}
      </div>
      {/* código */}
      <div style={{ position: "absolute", left: 20, right: 20, top: 18 + floors * fh + 14, bottom: 18, background: "#FDF6E3", borderRadius: 10, padding: "14px 20px", fontFamily: MONO, fontWeight: 700, fontSize: 25, color: "#2a2a2a", lineHeight: 1.45 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ whiteSpace: "pre", color: i === 2 ? "#1a6e3a" : "#2a2a2a" }}>
            <Typed text={l} at={T.programas + 0.1 + i * 0.45} cps={50} cursor={i === lines.length - 1} />
          </div>
        ))}
      </div>
    </Main>
  );
};

// 4. "los dos que nadie te cuenta" + Bandit
const SecretScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Main from={T.y_ahora - 0.1} to={T.bandit - 0.1} title="/juegos/ocultos  ·  acceso restringido" dark term bodyBg="#0a0f0c" accent={RED}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
        {[3, 4].map((n, i) => {
          const p = sp(T.y_ahora + i * 0.18, 220, 13);
          const open = ease(t, T.nadie + i * 0.2, 0.3);
          return (
            <div key={n} style={{ width: 330, height: 400, borderRadius: 24, background: "rgba(255,59,78,0.1)", border: `4px solid ${open > 0.5 ? TERM : RED}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${p})` }}>
              <Lock s={150} c={open > 0.5 ? TERM : RED} open={open} />
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#fff" }}>{`JUEGO ${n}`}</div>
            </div>
          );
        })}
      </div>
    </Main>
  );
};
const BanditShot: React.FC = () => (
  <Main from={T.bandit - 0.1} to={T.entras - 0.1} title="overthewire.org/wargames/bandit" accent={TERM} enter="right">
    <Shot src="bandit.png" w={MW} h={MIH} from={T.bandit} dur={2} z0={1.0} z1={1.15} ox="20% 20%" />
  </Main>
);
const BanditTerm: React.FC = () => {
  const { t } = useT();
  const L: { at: number; txt: string; c?: string; cps?: number; prompt?: boolean }[] = [
    { at: T.entras, txt: "ssh bandit0@bandit.labs.overthewire.org -p 2220", prompt: true, cps: 60 },
    { at: T.contrasena - 0.4, txt: "bandit0@bandit's password: ********", c: "#bcd", cps: 80 },
    { at: T.contrasena + 0.3, txt: "bandit0@bandit:~$ ls -la", c: TERM, cps: 60 },
    { at: T.escondida - 0.1, txt: "-rw-r----- 1 bandit1 bandit0  33  readme", c: "#bcd", cps: 120 },
    { at: T.escondida + 0.3, txt: "bandit0@bandit:~$ cat readme", c: TERM, cps: 60 },
  ];
  const pw = t >= T.asi - 0.2;
  const scramble = Array.from({ length: 24 }).map((_, i) => "abcdefghijkLMNOPQ0123456789"[Math.floor(rnd(i + Math.floor(t * 20)) * 27)]).join("");
  const lvl = t < T.linux ? 0 : Math.min(34, Math.floor(ease(t, T.linux, 1.2, Easing.out(Easing.quad)) * 34));
  return (
    <Main from={T.entras - 0.1} to={CUTS[3]} title={`bandit${lvl}@bandit: ~  ·  nivel ${lvl} de 34`} dark term bodyBg="#050b08" accent={TERM} enter="zoom">
      <div style={{ position: "absolute", left: 26, right: 26, top: 22, fontFamily: MONO, fontWeight: 700, fontSize: 25, lineHeight: 1.65, color: TERM }}>
        {L.map((l, i) =>
          t >= l.at ? (
            <div key={i} style={{ whiteSpace: "nowrap", overflow: "hidden", color: l.c ?? TERM }}>
              {l.prompt ? <span style={{ color: "#8fb" }}>$ </span> : null}
              <Typed text={l.txt} at={l.at} cps={l.cps ?? 50} cursor={false} />
            </div>
          ) : null,
        )}
        {pw ? <div style={{ color: GOLD, fontWeight: 800 }}>{scramble}</div> : null}
      </div>
      {/* escalera de niveles */}
      {t >= T.linux - 0.1 ? (
        <div style={{ position: "absolute", left: 26, right: 26, bottom: 24, height: 60, display: "flex", gap: 4, alignItems: "flex-end" }}>
          {Array.from({ length: 34 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 14 + i * 1.3, borderRadius: 3, background: i < lvl ? TERM : "rgba(57,255,142,0.15)" }} />
          ))}
        </div>
      ) : null}
      <Stamp at={T.hacker + 0.1} text="ACCESS GRANTED" color="#14A85A" size={64} rot={-6} style={{ left: 170, top: 320 }} />
    </Main>
  );
};

// 5. SQL Murder Mystery
const SqlShot: React.FC = () => (
  <Main from={CUTS[3]} to={T.asesinato - 0.15} title="mystery.knightlab.com" accent="#E8562A" enter="left">
    <Shot src="sqlmurder.png" w={MW} h={MIH} from={CUTS[3]} dur={2.2} z0={1.0} z1={1.15} ox="50% 40%" />
  </Main>
);
const SqlDemo: React.FC = () => {
  const { t } = useT();
  const q = ["SELECT * FROM crime_scene_report", "WHERE type = 'murder'", "  AND city = 'SQL City';"];
  const res = t >= T.consultas + 0.5;
  return (
    <Main from={T.asesinato - 0.15} to={CUTS[4]} title="SQL City · informe del crimen" accent="#E8562A" bodyBg="#F4EFE6" enter="zoom">
      {/* tablón del caso */}
      <div style={{ position: "absolute", left: 22, top: 20, right: 22, height: 200, borderRadius: 14, overflow: "hidden" }}>
        <Shot src="sqlmurder.png" w={MW - 44} h={200} from={T.asesinato} dur={3} z0={1.6} z1={1.75} ox="50% 72%" dark={0.15} />
        <div style={{ position: "absolute", left: 20, bottom: 16, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", background: RED, padding: "4px 16px", borderRadius: 10, transform: `scale(${ease(t, T.asesinato, 0.2, Easing.out(Easing.back(2)))})`, transformOrigin: "0% 100%" }}>ASESINATO · 15/01/2018</div>
      </div>
      <div style={{ position: "absolute", left: 22, right: 22, top: 238, height: 150, borderRadius: 12, background: "#E7F1F4", padding: "12px 18px", fontFamily: MONO, fontWeight: 700, fontSize: 25, lineHeight: 1.45 }}>
        {q.map((l, i) => (
          <div key={i} style={{ whiteSpace: "pre", color: "#1a2a3a" }}>
            <Typed text={l} at={T.solo_q + i * 0.42} cps={55} cursor={i === q.length - 1} />
          </div>
        ))}
      </div>
      {res ? (
        <div style={{ position: "absolute", left: 22, right: 22, top: 404, borderRadius: 12, background: "#fff", border: "2px solid #ddd", overflow: "hidden", fontFamily: MONO, fontWeight: 700, fontSize: 21 }}>
          <div style={{ display: "flex", background: "#333", color: "#fff", padding: "8px 14px", gap: 20 }}>
            <div style={{ width: 120 }}>date</div><div style={{ width: 100 }}>type</div><div>description</div>
          </div>
          {[["20180115", "murder", "Security footage shows 2 witnesses..."]].map((r, i) => (
            <div key={i} style={{ display: "flex", padding: "10px 14px", gap: 20, color: "#333", opacity: ease(t, T.consultas + 0.5, 0.25) }}>
              <div style={{ width: 120 }}>{r[0]}</div><div style={{ width: 100, color: RED }}>{r[1]}</div><div style={{ whiteSpace: "nowrap", overflow: "hidden" }}>{r[2]}</div>
            </div>
          ))}
        </div>
      ) : null}
    </Main>
  );
};

// cierre: comentario fijado + encuesta
const LINKS = [
  ["Flexbox Froggy", "flexboxfroggy.com"],
  ["Elevator Saga", "play.elevatorsaga.com"],
  ["OverTheWire Bandit", "overthewire.org/wargames/bandit"],
  ["SQL Murder Mystery", "mystery.knightlab.com"],
];
const PinScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const poll = t >= T.cual - 0.1;
  return (
    <Main from={CUTS[4]} to={END - 0.1} title="Comentarios" accent="#B57BFF" bodyBg="#fff" enter="up">
      <div style={{ position: "absolute", left: 28, right: 28, top: 26 }}>
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
          <Avatar size={78} mascot />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: SANS, fontSize: 27 }}>
              <span style={{ fontWeight: 800, color: INK }}>noticiasde.ia</span>
              <span style={{ fontWeight: 600, color: "#889" }}>· Fijado</span>
              <svg width="26" height="26" viewBox="0 0 24 24" style={{ transform: `rotate(${45 - 45 * ease(t, T.fijado, 0.3, Easing.out(Easing.back(3)))}deg)` }}><path d="M14 3 L21 10 L18 11 L13 16 L13 20 L11 20 L4 13 L4 11 L8 11 L13 6 Z" fill="#556" /></svg>
            </div>
            {LINKS.map(([n, u], i) => {
              const p = sp(T.enlaces + i * 0.18, 220, 15);
              return (
                <div key={i} style={{ marginTop: 14, opacity: clamp01(p * 2), transform: `translateX(${(1 - p) * 60}px)`, fontFamily: SANS, fontSize: 28, lineHeight: 1.3 }}>
                  <span style={{ fontWeight: 800, color: INK }}>{`${i + 1}. ${n}`}</span>
                  <br />
                  <span style={{ fontWeight: 600, color: "#2B6BE4" }}>{u}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {poll ? (
        <div style={{ position: "absolute", inset: 0, background: "rgba(10,6,25,0.82)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, padding: 34, opacity: ease(t, T.cual - 0.1, 0.2) }}>
          {GAMES.map((g, i) => {
            const p = sp(T.cual + i * 0.1, 220, 13);
            return (
              <div key={i} style={{ borderRadius: 22, background: g.c, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "0 14px 34px rgba(0,0,0,0.5)", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK, textAlign: "center", lineHeight: 1.05, padding: 10 }}>
                {g.n}
              </div>
            );
          })}
        </div>
      ) : null}
    </Main>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["cuatro", "gratis", "flexbox", "froggy", "css", "veinticuatro", "elevator", "saga", "javascript", "bestia", "bandit", "overthewire", "ssh", "escondida", "linux", "hacker", "sql", "murder", "mystery", "asesinato", "enlaces", "fijado"].map(norm));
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  const left = sideAt(t) === "R" ? 30 : 320;
  return (
    <Abs style={{ top: 1230, left, width: 730, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? TERM : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #04100a", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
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

export const JuegosReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.gratis, T.bestia, T.escondida, T.hacker + 0.1, T.asesinato].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const g = glitchAmt(t);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#06100b", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}${g ? ` skewX(${(rnd(Math.floor(t * 30)) - 0.5) * 6 * g}deg)` : ""}` }}>
        <Launcher />
        <HookScene />
        <FroggyShot />
        <FroggyDemo />
        <ElevShot />
        <ElevDemo />
        <SecretScene />
        <BanditShot />
        <BanditTerm />
        <SqlShot />
        <SqlDemo />
        <PinScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <GlitchBars />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 2px, transparent 2px 5px)", pointerEvents: "none", opacity: 0.6 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,10,6,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/juegos.wav")} />
    </AbsoluteFill>
  );
};
