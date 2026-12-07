// Vídeo: "Las últimas noticias de IA en menos de 1 minuto" (2026-11-23). ~55 s, voz Marcos The Agent (multilingual_v2 cañero).
// Gancho bait: "en menos de un minuto" + "la cuarta es una locura" = Code Mode de Claude Code (encadena tool calls en JavaScript).
// Estilo firewall: HUD con 6 noticias + cronómetro, tarjeta grande que cambia cada 1,5–2,5 s, fondos por noticia,
// capturas reales (openai.com, 9to5google, blog.google, code.claude.com, techrepublic, artificialanalysis) y logos.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, typed } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../noticias1min.timing.json";
import envJson from "../noticias1min.env.json";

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
const img = (f: string) => staticFile(`n1m/${f}`);

const INK = "#0A0E16";
const RED = "#FF3B4E";
const TEAL = "#14D3D6";
const CLAUDE = "#D97757";
const GREEN = "#2FD07A";
const YEL = "#FFD23F";

export const T = {
  minuto: A("minuto"),
  cuarta0: A("cuarta", 0),
  locura0: A("locura", 0),
  uno: A("uno"),
  chatgpt: A("chatgpt"),
  wallet: A("wallet"),
  agentes: A("agentes"),
  llenan: A("llenan"),
  carrito: A("carrito"),
  pagan: A("pagan"),
  apruebas: A("apruebas"),
  biometria: A("biometria"),
  dos: A("dos"),
  spark: A("spark"),
  tasks: A("tasks"),
  gratis: A("gratis"),
  planea: A("planea"),
  ordena: A("ordena"),
  caza: A("caza"),
  tres: A("tres"),
  gemini: A("gemini"),
  usa: A("usa"),
  abre: A("abre"),
  toca: A("toca"),
  navega: A("navega"),
  ves: A("ves"),
  directo: A("directo"),
  cuarta1: A("cuarta", 1),
  locura1: A("locura", 1),
  claudecode: A("claudecode"),
  mode: A("mode"),
  antes: A("antes"),
  herramientas: A("herramientas"),
  pide: A("pide"),
  espera: A("espera"),
  lee: A("lee"),
  otra: A("otra"),
  ahora2: A("ahora", 2),
  javascript: A("javascript"),
  encadena: A("encadena"),
  paso: A("paso"),
  paralelo: A("paralelo"),
  menos: A("menos", 1),
  tokens0: A("tokens", 0),
  cinco: A("cinco"),
  mercury: A("mercury"),
  mil: A("1.000|mil"),
  difusion: A("difusion"),
  genera: A("genera"),
  pule: A("pule"),
  seis: A("seis"),
  meta: A("meta"),
  muse: A("muse"),
  empata: A("empata"),
  haiku: A("haiku"),
  tercio: A("tercio"),
  cual: A("cual"),
  sigueme: A("sigueme"),
};
const CUTS = [T.uno - 0.1, T.dos - 0.1, T.tres - 0.1, T.cuarta1 - 0.5, T.cinco - 0.1, T.seis - 0.1, T.cual - 0.1];
const ITEMS = [T.uno, T.dos, T.tres, T.cuarta1 - 0.4, T.cinco, T.seis];
const itemAt = (t: number) => ITEMS.reduce((a, x, i) => (t >= x - 0.1 ? i : a), -1);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por noticia ----------
const BGS = [
  { a: "#7a1424", b: "#3d0a14", c: "#140308", glow: "rgba(255,59,78,0.30)", warm: "rgba(255,190,90,0.16)" }, // gancho
  { a: "#0d6b4c", b: "#073a2b", c: "#02140e", glow: "rgba(47,208,122,0.30)", warm: "rgba(20,211,214,0.16)" }, // OpenAI
  { a: "#1d4fb8", b: "#0f2a66", c: "#040b1f", glow: "rgba(66,133,244,0.32)", warm: "rgba(251,188,5,0.14)" }, // Google
  { a: "#5a2a9e", b: "#2c1556", c: "#0c0518", glow: "rgba(155,114,255,0.32)", warm: "rgba(66,133,244,0.18)" }, // Gemini Mac
  { a: "#8a3a1e", b: "#4a1a12", c: "#160706", glow: "rgba(217,119,87,0.40)", warm: "rgba(255,210,63,0.16)" }, // Claude
  { a: "#0b5a6e", b: "#06303d", c: "#021015", glow: "rgba(20,211,214,0.32)", warm: "rgba(120,180,255,0.16)" }, // Mercury
  { a: "#1760c9", b: "#0b3070", c: "#030c22", glow: "rgba(0,129,251,0.32)", warm: "rgba(181,123,255,0.16)" }, // Meta
  { a: "#6a1e7a", b: "#35103e", c: "#100414", glow: "rgba(255,138,61,0.30)", warm: "rgba(20,211,214,0.18)" }, // CTA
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
  const bi = CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
  const prevI = Math.max(0, bi - 1);
  const p = bi === 0 ? 1 : ease(t, CUTS[bi - 1] - 0.05, 0.4);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#05070c" }}>
      {p < 1 ? <BgLayer i={prevI} op={1} /> : null}
      <BgLayer i={bi} op={p} />
      {/* rejilla en perspectiva desenfocada */}
      <div style={{ position: "absolute", left: -400, top: 1250, width: 1880, height: 900, transform: "perspective(600px) rotateX(62deg)", backgroundImage: "linear-gradient(rgba(255,255,255,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.10) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, filter: "blur(1.5px)", opacity: 0.5 }} />
      {/* titulares desenfocados que suben */}
      {Array.from({ length: 9 }).map((_, i) => {
        const w = 180 + rnd(i + 50) * 200;
        const y = ((rnd(i + 40) * 2100 - t * 22 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        return (
          <div key={`p${i}`} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 90, top: y, width: w, height: w * 0.6, borderRadius: 16, background: "linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.02))", border: "4px solid rgba(255,255,255,0.08)", filter: `blur(${8 + (i % 4) * 3}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 8}deg)` }}>
            <div style={{ margin: 18, height: 12, width: "70%", borderRadius: 6, background: "rgba(255,255,255,0.25)" }} />
            <div style={{ margin: 18, height: 12, width: "45%", borderRadius: 6, background: "rgba(255,255,255,0.18)" }} />
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- glitch en los cortes ----------
const GLITCH = [...CUTS, T.locura0, T.locura1, T.gratis];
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
        return <div key={i} style={{ position: "absolute", left: (rnd(i + frame) - 0.5) * 120 * g, top: y, width: 1080, height: h, background: i % 2 ? `rgba(20,211,214,${0.3 * g})` : `rgba(255,59,78,${0.26 * g})`, mixBlendMode: "screen" }} />;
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
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; icon?: string }> = ({ title, w, h, children, accent = TEAL, dark, bodyBg, icon }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: dark ? "#0c1118" : "#fff", boxShadow: `0 30px 80px rgba(0,0,0,0.55)`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 62, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: dark ? "#151c26" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      {icon ? <Logo f={icon} s={30} c={dark ? "#fff" : INK} /> : null}
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 27, color: dark ? "#eef4ff" : INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginLeft: 4 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
// logo simple-icons coloreado con máscara
const Logo: React.FC<{ f: string; s: number; c?: string; style?: React.CSSProperties }> = ({ f, s, c = "#fff", style }) => (
  <div style={{ width: s, height: s, flexShrink: 0, backgroundColor: c, WebkitMaskImage: `url(${img(f)})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", ...style }} />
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
const Photo: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; dark?: number; style?: React.CSSProperties; pos?: string; fit?: "cover" | "contain" }> = ({ src, w, h, from, dur, z0 = 1.03, z1 = 1.15, ox = "50% 50%", dark = 0, style, pos = "50% 50%", fit = "cover" }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0, ...style }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(2,6,12,${dark})` }} /> : null}
    </div>
  );
};
// captura que hace scroll suave
const Scroll: React.FC<{ src: string; w: number; h: number; from: number; dur: number; dy: number }> = ({ src, w, h, from, dur, dy }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "absolute", left: 0, top: 0 }}>
      <Img src={img(src)} style={{ position: "absolute", left: 0, top: -dy * p, width: w }} />
    </div>
  );
};
const Chip: React.FC<{ at: number; text: string; bg?: string; fg?: string; size?: number; style?: React.CSSProperties; icon?: string }> = ({ at, text, bg = "#fff", fg = INK, size = 40, style, icon }) => {
  const { t } = useT();
  if (t < at - 0.02) return null;
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2.2)));
  return (
    <div style={{ position: "absolute", transform: `scale(${p})`, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: "8px 22px", borderRadius: 16, boxShadow: "0 12px 28px rgba(0,0,0,0.4)", whiteSpace: "nowrap", ...style }}>
      {icon ? <Logo f={icon} s={size * 1.05} c={fg} /> : null}
      {text}
    </div>
  );
};
const Check: React.FC<{ s: number; bg?: string }> = ({ s, bg = "#1f9d55" }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.25, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={s * 0.7} height={s * 0.7} viewBox="0 0 20 20"><path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const Arrow: React.FC<{ s: number; c?: string; rot?: number }> = ({ s, c = INK, rot = 0 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ transform: `rotate(${rot}deg)` }}>
    <path d="M3 3 L3 19 L8 14.5 L11.5 22 L14.5 20.5 L11 13.5 L18 13.5 Z" fill={c} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

// ---------- HUD: 6 noticias + cronómetro (el "menos de un minuto") ----------
const HUD: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > END - 0.1) return null;
  const p = sp(0, 200, 18);
  const cur = itemAt(t);
  const left = Math.max(0, 60 - t);
  const secs = Math.floor(left);
  const low = left < 10;
  return (
    <Abs style={{ left: 60, top: 262, width: 960, height: 72, display: "flex", alignItems: "center", gap: 14, transform: `translateY(${(1 - p) * -120}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 64, padding: "0 20px", borderRadius: 16, background: RED, fontFamily: SANS, fontWeight: 900, fontSize: 28, color: "#fff", letterSpacing: 1 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#fff", opacity: Math.floor(t * 3) % 2 ? 1 : 0.3 }} />
        NOTICIAS IA
      </div>
      <div style={{ flex: 1, display: "flex", gap: 8, height: 64, alignItems: "center" }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const done = i < cur;
          const now = i === cur;
          const four = i === 3;
          const fill = now ? clamp01((t - ITEMS[i]) / ((ITEMS[i + 1] ?? T.cual) - ITEMS[i])) : done ? 1 : 0;
          return (
            <div key={i} style={{ flex: 1, height: now ? 56 : 46, borderRadius: 12, background: "rgba(10,14,22,0.72)", border: `3px solid ${four ? RED : "rgba(255,255,255,0.35)"}`, position: "relative", overflow: "hidden", transform: now ? `scale(${1 + Math.sin(t * 8) * 0.03})` : undefined }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: four ? RED : TEAL, opacity: 0.85 }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 28, color: "#fff", WebkitTextStroke: "1px rgba(0,0,0,0.4)" }}>{four && cur < 3 ? "?" : i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 64, minWidth: 150, padding: "0 16px", borderRadius: 16, background: "rgba(10,14,22,0.85)", border: `3px solid ${low ? RED : "rgba(255,255,255,0.4)"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: low ? RED : "#fff" }}>
        <svg width={30} height={30} viewBox="0 0 24 24"><circle cx="12" cy="13" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" /><path d="M12 13 L12 8 M9 2 L15 2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
        0:{String(secs).padStart(2, "0")}
      </div>
    </Abs>
  );
};

// ---------- número gigante al empezar cada noticia ----------
const NumSlam: React.FC = () => {
  const { t } = useT();
  const i = ITEMS.findIndex((x) => t >= x - 0.05 && t < x + 0.55);
  if (i < 0 || i === 3) return null;
  const t0 = ITEMS[i];
  const p = ease(t, t0 - 0.05, 0.2, Easing.out(Easing.back(1.8)));
  const out = ease(t, t0 + 0.35, 0.2);
  return (
    <Abs style={{ left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: 1 - out, transform: `scale(${2 - p}) rotate(${(1 - p) * -12}deg)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 420, lineHeight: 1, color: "#fff", WebkitTextStroke: "14px #05070c", paintOrder: "stroke fill", textShadow: `0 22px 0 rgba(0,0,0,0.45), 0 0 80px ${TEAL}` }}>{i + 1}</div>
    </Abs>
  );
};

// ---------- mascota a un lado; cambia de lado en cada noticia ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3] + 1.0, side: "R" },
  { at: CUTS[4], side: "L" },
  { at: CUTS[5], side: "R" },
  { at: CUTS[6], side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.locura0, g: "cheer" },
  { at: T.uno, g: "explain" },
  { at: T.pagan, g: "point" },
  { at: T.dos, g: "explain" },
  { at: T.gratis, g: "cheer" },
  { at: T.planea, g: "explain" },
  { at: T.tres, g: "point" },
  { at: T.abre, g: "explain" },
  { at: T.cuarta1, g: "cheer" },
  { at: T.antes, g: "shrug" },
  { at: T.ahora2, g: "explain" },
  { at: T.paralelo, g: "cheer" },
  { at: T.cinco, g: "point" },
  { at: T.difusion, g: "explain" },
  { at: T.seis, g: "point" },
  { at: T.tercio, g: "cheer" },
  { at: T.cual, g: "shrug" },
  { at: T.sigueme, g: "point" },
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
  const hops = [T.locura0, T.gratis, T.locura1, T.paralelo, T.mil, T.tercio];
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
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,6,10,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- tarjeta grande ----------
const BW = 730;
const BH = 780;
const BIH = BH - 62;
const BTOP = 372;
const Big: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right" | "down"; icon?: string }> = ({ from, to, title, children, accent, dark, bodyBg, enter, icon }) => {
  const { t } = useT();
  return (
    <Pop at={from} until={to} x={sideAt(t) === "R" ? 60 : 290} y={BTOP} from={enter}>
      <Card title={title} w={BW} h={BH} accent={accent} dark={dark} bodyBg={bodyBg} icon={icon}>
        {children}
      </Card>
    </Pop>
  );
};

// ===================== ESCENAS =====================

// 0. Gancho: tablero de 6 noticias, la 4ª tapada con "?" → LOCURA
const TILES: { logo?: string; txt?: string; bg: string; fg: string }[] = [
  { logo: "openai.svg", bg: "#fff", fg: INK },
  { logo: "googlegemini.svg", bg: "#1a73e8", fg: "#fff" },
  { logo: "apple.svg", bg: "#e9ecf2", fg: INK },
  { logo: "claude.svg", bg: CLAUDE, fg: "#fff" },
  { txt: "Mercury 3", bg: "#0b1a22", fg: TEAL },
  { logo: "meta.svg", bg: "#0866ff", fg: "#fff" },
];
const HookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const end = T.uno - 0.1;
  if (t >= end) return null;
  const out = ease(t, end - 0.18, 0.18, Easing.in(Easing.cubic));
  const reveal = t >= T.locura0 - 0.05;
  const zoom4 = ease(t, T.cuarta0 - 0.1, 0.35);
  return (
    <Abs style={{ left: 60, top: 372, width: 960, opacity: 1 - out, transform: `scale(${1 - out * 0.3})`, transformOrigin: "50% 40%" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 300px)", gap: 30 }}>
        {TILES.map((tl, i) => {
          const at = i < 2 ? -1 : 0.1 + (i - 2) * 0.22;
          const p = at < 0 ? 1 : sp(at, 240, 15);
          const four = i === 3;
          const dim = zoom4 > 0 && !four ? 1 - zoom4 * 0.6 : 1;
          const sc = four ? 1 + zoom4 * 0.12 + (reveal ? 0 : Math.sin(t * 22) * 0.02 * zoom4) : 1;
          return (
            <div key={i} style={{ width: 300, height: 340, borderRadius: 28, position: "relative", overflow: "hidden", background: four && !reveal ? "#141922" : tl.bg, border: four ? `8px solid ${RED}` : "6px solid rgba(255,255,255,0.85)", boxShadow: four ? `0 0 ${60 * zoom4}px ${RED}` : "0 20px 50px rgba(0,0,0,0.5)", transform: `scale(${p * sc}) rotate(${(1 - p) * 10}deg)`, opacity: dim, zIndex: four ? 2 : 1 }}>
              <div style={{ position: "absolute", left: 18, top: 14, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: four ? RED : tl.fg, opacity: 0.9 }}>{i + 1}</div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {four && !reveal ? (
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: RED }}>?</div>
                ) : tl.logo ? (
                  <Logo f={tl.logo} s={150} c={tl.fg} />
                ) : (
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 58, color: tl.fg }}>{tl.txt}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {reveal ? <Stamp at={T.locura0 - 0.05} text="¡LOCURA!" size={86} rot={-9} style={{ left: 250, top: 560 }} /> : null}
    </Abs>
  );
};

// 1. ChatGPT Wallet
const WalletPhoto: React.FC = () => (
  <Big from={T.uno - 0.1} to={T.wallet - 0.12} title="openai.com · ChatGPT Wallet" accent={GREEN} icon="openai.svg">
    <Photo src="og_wallet.png" w={BW} h={BIH * 0.5} from={T.uno} dur={2.5} pos="50% 50%" />
    <div style={{ position: "absolute", left: 0, top: BIH * 0.5, width: BW, height: BIH * 0.5, overflow: "hidden" }}><Scroll src="sh_wallet_c.jpg" w={BW} h={BIH * 0.5} from={T.uno} dur={2} dy={60} /></div>
    <Chip at={T.chatgpt} text="ChatGPT" icon="openai.svg" size={46} style={{ left: 40, top: 280 }} />
  </Big>
);
const CART = [
  { n: "Zapatillas de running", p: "89,90 $", at: () => T.agentes },
  { n: "Auriculares", p: "59,00 $", at: () => T.llenan },
  { n: "Libro de cocina", p: "24,50 $", at: () => T.carrito },
];
const WalletCart: React.FC = () => {
  const { t } = useT();
  const tap = ease(t, T.pagan - 0.35, 0.3, Easing.inOut(Easing.quad));
  const pressed = t > T.pagan - 0.05;
  return (
    <Big from={T.wallet - 0.12} to={T.apruebas - 0.1} title="ChatGPT · agente comprando" accent={GREEN} icon="openai.svg" enter="right">
      <div style={{ padding: 34, fontFamily: SANS }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 40, color: INK }}>
          <svg width={50} height={50} viewBox="0 0 24 24"><path d="M3 4h3l2.2 11h10.6L21 7H7" fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" /><circle cx="9.5" cy="19" r="1.8" fill={INK} /><circle cx="17.5" cy="19" r="1.8" fill={INK} /></svg>
          Carrito
          <div style={{ marginLeft: "auto", fontSize: 26, fontWeight: 800, color: "#fff", background: GREEN, padding: "6px 16px", borderRadius: 12 }}>Wallet</div>
        </div>
        {CART.map((c, i) => {
          const p = ease(t, c.at() - 0.05, 0.25, Easing.out(Easing.back(1.6)));
          return (
            <div key={i} style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, padding: "20px 22px", borderRadius: 18, background: "#F2F5F8", transform: `translateX(${(1 - p) * 300}px)`, opacity: clamp01(p * 2) }}>
              <div style={{ width: 64, height: 64, borderRadius: 14, background: ["#ffd9c9", "#d7e9ff", "#e5ffd9"][i] }} />
              <div style={{ flex: 1, fontWeight: 800, fontSize: 32, color: INK }}>{c.n}</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: INK }}>{c.p}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 40, height: 110, borderRadius: 22, background: pressed ? GREEN : INK, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontWeight: 900, fontSize: 44, color: "#fff", transform: `scale(${pressed ? 0.96 + 0.04 * ease(t, T.pagan, 0.2) : 1})` }}>
          {pressed ? <Check s={56} bg="rgba(255,255,255,0.25)" /> : null}
          {pressed ? "Pagado" : "Pagar 173,40 $"}
        </div>
        <div style={{ position: "absolute", left: 600 - tap * 180, top: 760 - tap * 150 - 70 }}>
          <Arrow s={70} />
        </div>
      </div>
    </Big>
  );
};
const WalletBio: React.FC = () => {
  const { t } = useT();
  const scan = ease(t, T.apruebas, T.biometria - T.apruebas, Easing.inOut(Easing.quad));
  const ok = t >= T.biometria;
  return (
    <Big from={T.apruebas - 0.1} to={T.dos - 0.1} title="Confirma la compra" accent={GREEN} dark icon="openai.svg" enter="up">
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 }}>
        <div style={{ position: "relative", width: 320, height: 320 }}>
          <svg width={320} height={320} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
            <circle cx="50" cy="50" r="45" fill="none" stroke={ok ? GREEN : TEAL} strokeWidth="5" strokeDasharray={`${scan * 283} 283`} transform="rotate(-90 50 50)" strokeLinecap="round" />
          </svg>
          <svg width={200} height={200} viewBox="0 0 24 24" style={{ position: "absolute", left: 60, top: 60 }}>
            {[3, 5.5, 8, 10.5].map((r, i) => (
              <path key={i} d={`M ${12 - r} ${13} A ${r} ${r} 0 0 1 ${12 + r} 13`} fill="none" stroke={ok ? GREEN : "#cfe8ff"} strokeWidth="1.3" strokeLinecap="round" opacity={0.5 + 0.5 * clamp01(scan * 4 - i)} />
            ))}
            <path d="M12 13 L12 20 M8 15 Q8 21 10 22 M16 14 Q16 19 14.5 22" fill="none" stroke={ok ? GREEN : "#cfe8ff"} strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", left: 30, right: 30, top: 30 + scan * 260, height: 6, borderRadius: 3, background: TEAL, boxShadow: `0 0 24px ${TEAL}`, opacity: ok ? 0 : 1 }} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: ok ? GREEN : "#fff", display: "flex", alignItems: "center", gap: 16 }}>
          {ok ? <Check s={60} /> : null}
          {ok ? "Aprobado por ti" : "Biometría…"}
        </div>
      </div>
    </Big>
  );
};

// 2. Google Spark → Tasks, gratis
const TasksRename: React.FC = () => {
  const { t } = useT();
  const strike = ease(t, T.tasks - 0.3, 0.25);
  return (
    <Big from={T.dos - 0.1} to={T.gratis - 0.3} title="9to5google.com" accent="#4285F4" icon="google.svg" enter="left">
      <Photo src="og_tasks_c.jpg" w={BW} h={BIH * 0.6} from={T.dos} dur={3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: BIH * 0.6, bottom: 0, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
        <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 84, color: strike > 0 ? "#9aa3ad" : INK }}>
          Spark
          <div style={{ position: "absolute", left: -8, top: "52%", height: 12, borderRadius: 6, background: RED, width: `${strike * 110}%` }} />
        </div>
        {t >= T.tasks - 0.1 ? <div style={{ fontSize: 70, fontWeight: 900, color: INK, fontFamily: SANS, opacity: ease(t, T.tasks - 0.1, 0.15) }}>→</div> : null}
        {t >= T.tasks - 0.05 ? (
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: "#fff", background: "#1a73e8", padding: "6px 30px", borderRadius: 22, transform: `scale(${ease(t, T.tasks - 0.05, 0.25, Easing.out(Easing.back(2)))})` }}>Tasks</div>
        ) : null}
      </div>
      <Chip at={T.spark - 0.2} text="Gemini" icon="googlegemini.svg" bg="#1a73e8" fg="#fff" size={40} style={{ left: 30, top: 30 }} />
    </Big>
  );
};
const TasksGratis: React.FC = () => (
  <Big from={T.gratis - 0.3} to={T.planea - 0.1} title="Gemini · Tasks" accent="#4285F4" icon="googlegemini.svg" enter="zoom">
    <Scroll src="sh_tasks_c.jpg" w={BW} h={BIH} from={T.gratis - 0.3} dur={1.6} dy={120} />
    <Stamp at={T.gratis - 0.05} text="GRATIS" color={GREEN} size={120} rot={-12} style={{ left: 130, top: 270 }} />
  </Big>
);
const TODO = [
  { n: "Plan de comidas", s: "7 cenas · lista de la compra", at: () => T.planea },
  { n: "Calendario", s: "3 reuniones movidas", at: () => T.ordena },
  { n: "Gastos que se repiten", s: "4 suscripciones encontradas", at: () => T.caza },
];
const TasksList: React.FC = () => {
  const { t } = useT();
  return (
    <Big from={T.planea - 0.1} to={T.tres - 0.1} title="Gemini · Tasks" accent="#4285F4" icon="googlegemini.svg" enter="up">
      <div style={{ padding: 34, fontFamily: SANS }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 38, color: INK }}>
          <Logo f="googlegemini.svg" s={46} c="#1a73e8" /> Tareas
          <div style={{ marginLeft: "auto", fontSize: 24, fontWeight: 800, color: "#1a73e8", background: "#e8f0fe", padding: "6px 16px", borderRadius: 12 }}>Gemini 4 Hydrogen</div>
        </div>
        {TODO.map((c, i) => {
          const p = ease(t, c.at() - 0.05, 0.25, Easing.out(Easing.back(1.6)));
          const done = t > c.at() + 0.6;
          return (
            <div key={i} style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 22, padding: "26px 24px", borderRadius: 20, background: done ? "#e6f6ec" : "#F2F5F8", transform: `scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2) }}>
              {done ? <Check s={58} /> : <div style={{ width: 58, height: 58, borderRadius: 29, border: "6px solid #1a73e8", borderTopColor: "transparent", transform: `rotate(${t * 600}deg)` }} />}
              <div>
                <div style={{ fontWeight: 900, fontSize: 36, color: INK }}>{c.n}</div>
                <div style={{ fontWeight: 600, fontSize: 26, color: "#5f6b7a", marginTop: 4 }}>{c.s}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Big>
  );
};

// 3. Gemini en Mac usa tu ordenador
const MacPhoto: React.FC = () => (
  <Big from={T.tres - 0.1} to={T.abre - 0.1} title="blog.google · Gemini para Mac" accent="#9b72ff" icon="googlegemini.svg" enter="right">
    <Photo src="og_gemmac.png" w={BW} h={BIH} from={T.tres} dur={2.5} pos="50% 30%" z0={1.0} z1={1.12} />
    <Chip at={T.gemini} text="Gemini" icon="googlegemini.svg" bg="#1a73e8" fg="#fff" size={40} style={{ left: 30, top: 560 }} />
    <Chip at={T.usa} text="Mac" icon="apple.svg" bg={INK} fg="#fff" size={40} style={{ left: 330, top: 560 }} />
  </Big>
);
const MacDesktop: React.FC = () => {
  const { t } = useT();
  // el cursor de Gemini va solo: dock → archivos → navegador
  const k = [
    { at: T.abre - 0.2, x: 160, y: 640 },
    { at: T.toca - 0.25, x: 470, y: 230 },
    { at: T.navega - 0.25, x: 360, y: 470 },
    { at: T.ves, x: 520, y: 380 },
  ];
  let x = k[0].x, y = k[0].y;
  for (let i = 1; i < k.length; i++) {
    const p = ease(t, k[i].at - 0.3, 0.3, Easing.inOut(Easing.cubic));
    x += (k[i].x - x) * p;
    y += (k[i].y - y) * p;
  }
  const app = ease(t, T.abre + 0.05, 0.25, Easing.out(Easing.back(1.5)));
  const files = ease(t, T.toca, 0.3);
  const web = ease(t, T.navega, 0.25, Easing.out(Easing.back(1.4)));
  return (
    <Big from={T.abre - 0.1} to={T.ves - 0.1} title="macOS · Gemini al mando" accent="#9b72ff" dark icon="apple.svg" enter="zoom">
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #3b2a7a 0%, #1c3c8a 50%, #0e1a3a 100%)" }} />
      {/* archivos */}
      {["informe.pdf", "fotos", "notas.txt"].map((f, i) => (
        <div key={f} style={{ position: "absolute", left: 560 + (i === 1 ? files * -90 : 0), top: 40 + i * 120 + (i === 1 ? files * 120 : 0), width: 130, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#fff" }}>
          <div style={{ width: 80, height: 90, margin: "0 auto", borderRadius: 10, background: i === 1 ? "#4ea1ff" : "#e9eef7", boxShadow: i === 1 && files > 0 ? "0 0 0 5px #fff" : undefined }} />
          {f}
        </div>
      ))}
      {/* app abierta */}
      <div style={{ position: "absolute", left: 40, top: 50, width: 460, height: 300, borderRadius: 16, background: "#f4f6fb", transform: `scale(${app})`, transformOrigin: "20% 100%", boxShadow: "0 20px 40px rgba(0,0,0,0.4)", overflow: "hidden" }}>
        <div style={{ height: 34, background: "#e3e7ef", display: "flex", gap: 8, alignItems: "center", padding: "0 12px" }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}</div>
        {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ margin: "16px 18px", height: 18, borderRadius: 9, background: "#d5dbe6", width: `${90 - i * 12}%` }} />)}
      </div>
      {/* navegador */}
      <div style={{ position: "absolute", left: 90, top: 300, width: 520, height: 280, borderRadius: 16, background: "#fff", transform: `scale(${web})`, transformOrigin: "30% 100%", boxShadow: "0 20px 40px rgba(0,0,0,0.45)", overflow: "hidden" }}>
        <div style={{ height: 44, background: "#eef1f6", display: "flex", alignItems: "center", padding: "0 14px", gap: 10 }}>
          <div style={{ flex: 1, height: 28, borderRadius: 14, background: "#fff", fontFamily: MONO, fontSize: 18, color: INK, display: "flex", alignItems: "center", padding: "0 14px" }}>{typed("vuelos-baratos.com", t, T.navega + 0.15, 30)}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, padding: 18 }}>{Array.from({ length: 4 }).map((_, i) => <div key={i} style={{ height: 86, borderRadius: 12, background: ["#ffe2d1", "#dcecff", "#e8ffe0", "#f4e2ff"][i] }} />)}</div>
      </div>
      {/* dock */}
      <div style={{ position: "absolute", left: 90, right: 90, bottom: 24, height: 86, borderRadius: 24, background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        {["#ff7a59", "#4ea1ff", "#3ddc84", "#ffd23f", "#b57bff", "#ffffff"].map((c, i) => <div key={i} style={{ width: 60, height: 60, borderRadius: 16, background: c, transform: i === 0 && t > T.abre - 0.1 && t < T.abre + 0.4 ? `translateY(${-Math.sin(((t - T.abre + 0.1) / 0.5) * Math.PI) * 26}px)` : undefined }} />)}
      </div>
      {/* cursor de Gemini */}
      <div style={{ position: "absolute", left: x, top: y }}>
        <Arrow s={64} c="#1a73e8" />
        <div style={{ position: "absolute", left: 48, top: 50, display: "flex", alignItems: "center", gap: 6, background: "#1a73e8", borderRadius: 10, padding: "4px 10px", fontFamily: SANS, fontWeight: 800, fontSize: 20, color: "#fff" }}><Logo f="googlegemini.svg" s={20} /> Gemini</div>
      </div>
    </Big>
  );
};
const MacLive: React.FC = () => {
  const { t } = useT();
  return (
    <Big from={T.ves - 0.1} to={T.cuarta1 - 0.5} title="Gemini · vista previa en directo" accent="#9b72ff" icon="googlegemini.svg" enter="left">
      <Scroll src="sh_gemmac_c.jpg" w={BW} h={BIH} from={T.ves} dur={1.4} dy={80} />
      <Chip at={T.directo - 0.1} text={"● EN DIRECTO"} bg={RED} fg="#fff" size={50} style={{ left: 170, top: 520, opacity: 0.75 + 0.25 * Math.sin(t * 12) }} />
    </Big>
  );
};

// 4. LA CUARTA: Code Mode
const FourScene: React.FC = () => {
  const { t } = useT();
  const from = T.cuarta1 - 0.45;
  const to = T.claudecode - 0.08;
  if (t < from || t >= to) return null;
  const p = ease(t, from, 0.3, Easing.out(Easing.back(1.6)));
  const out = ease(t, to - 0.15, 0.15);
  const g = glitchAmt(t);
  return (
    <Abs style={{ left: 0, right: 0, top: 380, height: 780, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - out, transform: `scale(${(2.2 - 1.2 * p) * (1 - out * 0.3)}) translateX(${g * 24}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 520, lineHeight: 1, color: RED, WebkitTextStroke: "16px #fff", paintOrder: "stroke fill", textShadow: `12px 0 0 rgba(20,211,214,0.7), -12px 0 0 rgba(255,59,78,0.6), 0 0 120px ${RED}` }}>4</div>
      {t >= T.locura1 - 0.05 ? <Stamp at={T.locura1 - 0.05} text="LA LOCURA" size={100} rot={-8} style={{ top: 500 }} /> : null}
    </Abs>
  );
};
const CodeDocs: React.FC = () => (
  <Big from={T.claudecode - 0.08} to={T.antes - 0.08} title="code.claude.com · Code Mode" accent={CLAUDE} icon="claude.svg" enter="zoom">
    <Scroll src="sh_codemode_c.jpg" w={BW} h={BIH} from={T.claudecode} dur={1.6} dy={60} />
    <Chip at={T.claudecode} text="Claude Code" icon="claude.svg" bg={CLAUDE} fg="#fff" size={46} style={{ left: 40, top: 440 }} />
    <Chip at={T.mode - 0.1} text="Code Mode" bg={INK} fg="#fff" size={54} style={{ left: 200, top: 560 }} />
  </Big>
);
const TOOLS = ["Grep", "Read", "Edit", "Bash"];
const CodeBefore: React.FC = () => {
  const { t } = useT();
  const t0 = T.antes, t1 = T.ahora2 - 0.1;
  const prog = clamp01((t - (t0 + 0.3)) / (t1 - t0 - 0.5));
  const step = Math.min(3, Math.floor(prog * 4));
  const phase = (prog * 4) % 1; // 0-0.33 pide, 0.33-0.66 espera, 0.66-1 lee
  const tok = Math.round(prog * 48000);
  const words = [
    { w: "PIDE", at: T.pide },
    { w: "ESPERA", at: T.espera },
    { w: "LEE", at: T.lee },
  ];
  const loop = t >= T.otra - 0.1;
  return (
    <Big from={T.antes - 0.08} to={T.ahora2 - 0.1} title="ANTES · una herramienta cada vez" accent={RED} dark icon="claude.svg" enter="left">
      <div style={{ position: "absolute", inset: 0, fontFamily: SANS }}>
        {/* Claude arriba */}
        <div style={{ position: "absolute", left: BW / 2 - 70, top: 30, width: 140, height: 140, borderRadius: 34, background: CLAUDE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${CLAUDE}88` }}>
          <Logo f="claude.svg" s={90} />
        </div>
        {/* herramientas, de una en una */}
        {TOOLS.map((tl, i) => {
          const x = 40 + i * 168;
          const active = i === step && prog > 0;
          const done = i < step;
          return (
            <div key={tl} style={{ position: "absolute", left: x, top: 300, width: 146, height: 90, borderRadius: 18, background: active ? CLAUDE : done ? "#1f2a36" : "#18212c", border: `4px solid ${active ? "#fff" : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: done ? "#6f7d8c" : "#fff", transform: active ? `scale(${1.06})` : undefined }}>
              {tl}
              {done ? <div style={{ position: "absolute", right: -10, top: -10 }}><Check s={34} /></div> : null}
            </div>
          );
        })}
        {/* flecha que baja y sube */}
        {prog > 0 && prog < 1 ? (
          <div style={{ position: "absolute", left: 40 + step * 168 + 73 - 6, top: 170 + (phase < 0.5 ? phase * 2 : 2 - phase * 2) * 120, width: 12, height: 12, borderRadius: 6, background: "#fff", boxShadow: `0 0 20px #fff` }} />
        ) : null}
        {/* Pide / Espera / Lee */}
        <div style={{ position: "absolute", left: 30, right: 30, top: 440, display: "flex", justifyContent: "space-between" }}>
          {words.map((w, i) => {
            const on = t >= w.at - 0.05;
            return <div key={w.w} style={{ padding: "12px 22px", borderRadius: 16, fontWeight: 900, fontSize: 40, color: on ? "#fff" : "#4b5866", background: on ? (i === 1 ? "#a35b1b" : "#24303d") : "transparent", border: `3px solid ${on ? "#fff" : "#2b3744"}`, transform: on ? `scale(${1 + 0.15 * (1 - ease(t, w.at, 0.25))})` : undefined }}>{w.w}</div>;
          })}
        </div>
        {/* bucle "y otra vez" */}
        {loop ? (
          <div style={{ position: "absolute", left: BW / 2 - 60, top: 535, width: 120, height: 120, transform: `rotate(${(t - T.otra) * 520}deg)` }}>
            <svg width={120} height={120} viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6 M20 4v5h-5" fill="none" stroke={RED} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        ) : null}
        {/* contador de tokens */}
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#c9d4df" }}>
          <span>llamadas: {Math.min(4, step + (prog > 0 ? 1 : 0))}/4</span>
          <span style={{ color: RED }}>tokens: {tok.toLocaleString("es-ES")}</span>
        </div>
      </div>
    </Big>
  );
};
const JS = `const [a, b, c] = await Promise.all([
  grep("TODO"),
  read("app.ts"),
  bash("npm test"),
]);
return resumen(a, b, c);`;
const CodeAfter: React.FC = () => {
  const { t } = useT();
  const code = typed(JS, t, T.javascript - 0.1, 62);
  const fire = ease(t, T.paralelo - 0.1, 0.35);
  const bars = ease(t, T.tokens0 - 0.55, 0.45);
  return (
    <Big from={T.ahora2 - 0.1} to={T.cinco - 0.1} title="AHORA · Code Mode en JavaScript" accent={GREEN} dark icon="javascript.svg" enter="right">
      <div style={{ position: "absolute", inset: 0, fontFamily: SANS }}>
        <div style={{ position: "absolute", left: 24, right: 24, top: 22, height: 300, borderRadius: 16, background: "#0a0f15", border: "3px solid #263240", padding: "18px 22px", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <Logo f="javascript.svg" s={30} c="#F7DF1E" />
            <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#7d8b99" }}>code_mode.js</span>
          </div>
          <pre style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: 25, lineHeight: 1.45, color: "#e6edf3", whiteSpace: "pre" }}>
            {code}
            <span style={{ opacity: Math.floor(t * 4) % 2 ? 1 : 0, color: GREEN }}>▌</span>
          </pre>
        </div>
        {/* las 3 llamadas salen a la vez */}
        <div style={{ position: "absolute", left: 24, right: 24, top: 350, display: "flex", justifyContent: "space-between" }}>
          {["grep", "read", "bash"].map((tl) => (
            <div key={tl} style={{ width: 210, height: 84, borderRadius: 18, background: fire > 0 ? "#123a26" : "#18212c", border: `4px solid ${fire > 0 ? GREEN : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#fff", transform: `translateY(${(1 - fire) * 30}px)`, boxShadow: fire > 0 ? `0 0 30px ${GREEN}66` : undefined }}>
              {fire >= 1 ? <Check s={32} /> : null}
              {tl}()
            </div>
          ))}
        </div>
        {t >= T.paralelo - 0.1 ? <Chip at={T.paralelo - 0.1} text="1 PASO · EN PARALELO" bg={GREEN} fg={INK} size={34} style={{ left: 130, top: 452 }} /> : null}
        {/* tokens: antes vs ahora */}
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, opacity: clamp01(bars * 3) }}>
          {[
            { n: "Antes", w: 1, c: RED },
            { n: "Ahora", w: 0.45, c: GREEN },
          ].map((b) => (
            <div key={b.n} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 14 }}>
              <div style={{ width: 120, fontWeight: 900, fontSize: 30, color: "#fff" }}>{b.n}</div>
              <div style={{ height: 46, borderRadius: 12, background: b.c, width: `${b.w * 70 * bars}%` }} />
            </div>
          ))}
          <div style={{ marginTop: 10, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#8796a5" }}>tokens gastados (ilustrativo)</div>
        </div>
      </div>
    </Big>
  );
};

// 5. Mercury 3
const MercuryPhoto: React.FC = () => (
  <Big from={T.cinco - 0.1} to={T.mil - 0.25} title="techrepublic.com · Mercury 3" accent={TEAL} enter="zoom">
    <Scroll src="sh_mercury_c.jpg" w={BW} h={BIH} from={T.cinco} dur={2} dy={140} />
    <Chip at={T.mercury - 0.05} text="Inception · Mercury 3" bg={INK} fg={TEAL} size={42} style={{ left: 60, top: 560 }} />
  </Big>
);
const MercurySpeed: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.mil - 0.25, 0.9, Easing.out(Easing.cubic));
  const n = Math.round(p * 1000);
  const ang = -120 + 240 * p + (p >= 1 ? Math.sin(t * 40) * 2 : 0);
  return (
    <Big from={T.mil - 0.25} to={T.difusion - 0.15} title="Mercury 3 · velocidad" accent={TEAL} dark enter="up">
      <Photo src="og_mercury.jpg" w={BW} h={BIH} from={T.mil} dur={2} dark={0.8} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <svg width={400} height={260} viewBox="0 0 200 130" style={{ marginBottom: 40 }}>
          <path d="M20 115 A 85 85 0 1 1 180 115" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="12" strokeLinecap="round" />
          <path d="M20 115 A 85 85 0 1 1 180 115" fill="none" stroke={TEAL} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${p * 400} 400`} />
          <line x1="100" y1="100" x2="100" y2="30" stroke="#fff" strokeWidth="6" strokeLinecap="round" transform={`rotate(${ang} 100 100)`} />
          <circle cx="100" cy="100" r="10" fill="#fff" />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: "#fff", lineHeight: 1, textShadow: `0 0 40px ${TEAL}` }}>{n.toLocaleString("es-ES")}{p >= 1 ? "+" : ""}</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: TEAL }}>tokens por segundo</div>
      </div>
    </Big>
  );
};
const PHRASE = ["genera", "todas", "las", "palabras", "a", "la", "vez", "y", "luego", "las", "pule"];
const MercuryDiff: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.genera - 0.2, T.pule - T.genera + 0.2, Easing.inOut(Easing.quad));
  const GL = "▓▒░#@%&*?$";
  return (
    <Big from={T.difusion - 0.15} to={T.seis - 0.1} title="Difusión · todo a la vez" accent={TEAL} dark enter="left">
      <div style={{ position: "absolute", inset: 0, padding: "40px 40px", display: "flex", flexWrap: "wrap", alignContent: "center", gap: "18px 22px" }}>
        {PHRASE.map((w, i) => (
          <div key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, display: "flex" }}>
            {w.split("").map((ch, j) => {
              const th = rnd(i * 17 + j * 3);
              const ok = p > th * 0.85;
              const c = ok ? ch : GL[Math.floor(rnd(i * 31 + j + Math.floor(t * 18)) * GL.length)];
              return <span key={j} style={{ color: ok ? "#fff" : "rgba(20,211,214,0.55)", textShadow: ok ? `0 0 18px ${TEAL}` : undefined }}>{c}</span>;
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.12)" }}>
        <div style={{ height: 18, borderRadius: 9, width: `${p * 100}%`, background: TEAL }} />
      </div>
      <Chip at={T.difusion - 0.1} text="ruido → texto" bg={TEAL} fg={INK} size={36} style={{ left: 30, top: 24 }} />
    </Big>
  );
};

// 6. Meta Muse Ember
const EmberPhoto: React.FC = () => (
  <Big from={T.seis - 0.1} to={T.empata - 0.1} title="artificialanalysis.ai" accent="#0866ff" icon="meta.svg" enter="right">
    <Scroll src="sh_ember_c.jpg" w={BW} h={BIH} from={T.seis} dur={2} dy={100} />
    <Chip at={T.meta - 0.05} text="Meta" icon="meta.svg" bg="#0866ff" fg="#fff" size={48} style={{ left: 40, top: 470 }} />
    <Chip at={T.muse - 0.05} text="Muse Ember" bg={INK} fg="#fff" size={56} style={{ left: 200, top: 580 }} />
  </Big>
);
const EmberScore: React.FC = () => {
  const { t } = useT();
  const eq = ease(t, T.empata, 0.3, Easing.out(Easing.back(2)));
  const box = (name: string, logo: string, bg: string, at: number) => {
    const p = ease(t, at, 0.3, Easing.out(Easing.back(1.6)));
    return (
      <div style={{ width: 280, height: 380, borderRadius: 28, background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${p})`, boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}>
        <Logo f={logo} s={80} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>{name}</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#fff", lineHeight: 1 }}>36</div>
      </div>
    );
  };
  return (
    <Big from={T.empata - 0.1} to={T.tercio - 0.5} title="Intelligence Index · Artificial Analysis" accent="#0866ff" dark enter="zoom">
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        {box("Muse Ember", "meta.svg", "#0866ff", T.empata - 0.1)}
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: GREEN, transform: `scale(${eq})` }}>=</div>
        {box("Claude Haiku 5.5", "claude.svg", CLAUDE, T.haiku - 0.1)}
      </div>
      <Stamp at={T.empata + 0.25} text="EMPATE" color={GREEN} size={64} rot={-8} style={{ left: 220, top: 600 }} />
    </Big>
  );
};
const EmberCost: React.FC = () => {
  const { t } = useT();
  const g = ease(t, T.tercio - 0.5, 0.6);
  const rows = [
    { n: "Claude Haiku 5.5", v: 0.41, c: CLAUDE, logo: "claude.svg" },
    { n: "Muse Ember", v: 0.14, c: "#0866ff", logo: "meta.svg" },
  ];
  return (
    <Big from={T.tercio - 0.5} to={T.cual - 0.1} title="Coste por tarea" accent="#0866ff" enter="up">
      <div style={{ position: "absolute", inset: 0, padding: 40, display: "flex", flexDirection: "column", justifyContent: "center", gap: 50, fontFamily: SANS }}>
        {rows.map((r) => (
          <div key={r.n}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 38, color: INK }}><Logo f={r.logo} s={44} c={r.c} />{r.n}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
              <div style={{ height: 90, borderRadius: 18, background: r.c, width: `${(r.v / 0.41) * 58 * g}%` }} />
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 48, color: INK, whiteSpace: "nowrap" }}>{(r.v * g).toFixed(2).replace(".", ",")} $</div>
            </div>
          </div>
        ))}
      </div>
      <Stamp at={T.tercio} text="1/3 DEL PRECIO" color={RED} size={60} rot={-7} style={{ left: 150, top: 590 }} />
    </Big>
  );
};

// CTA: encuesta
const POLL = [
  { n: "ChatGPT Wallet", logo: "openai.svg", v: 0.46 },
  { n: "Gemini Tasks gratis", logo: "googlegemini.svg", v: 0.38 },
  { n: "Gemini en Mac", logo: "apple.svg", v: 0.41 },
  { n: "Code Mode", logo: "claude.svg", v: 0.92 },
  { n: "Mercury 3", logo: "", v: 0.52 },
  { n: "Muse Ember", logo: "meta.svg", v: 0.33 },
];
const PollScene: React.FC = () => {
  const { t } = useT();
  return (
    <Big from={T.cual - 0.1} to={END - 0.05} title="¿Cuál te ha volado la cabeza?" accent={YEL} enter="zoom">
      <div style={{ position: "absolute", inset: 0, padding: "24px 30px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 16, fontFamily: SANS }}>
        {POLL.map((o, i) => {
          const p = ease(t, T.cual + i * 0.08, 0.3, Easing.out(Easing.back(1.4)));
          const fill = ease(t, T.cual + 0.6, 1.0) * o.v;
          const four = i === 3;
          return (
            <div key={o.n} style={{ position: "relative", height: 96, borderRadius: 18, background: "#EEF1F5", overflow: "hidden", transform: `translateX(${(1 - p) * 400}px)`, border: four ? `5px solid ${RED}` : "5px solid transparent" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: four ? "#ffd0d5" : "#dbe4ee" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 16, padding: "0 20px" }}>
                <div style={{ width: 44, fontWeight: 900, fontSize: 36, color: four ? RED : "#7a8696" }}>{i + 1}</div>
                {o.logo ? <Logo f={o.logo} s={40} c={INK} /> : <div style={{ width: 40, height: 40, borderRadius: 10, background: INK, color: TEAL, fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>}
                <div style={{ fontWeight: 900, fontSize: 34, color: INK }}>{o.n}</div>
                <div style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: INK }}>{Math.round(fill * 100)}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </Big>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["ia", "locura", "chatgpt", "wallet", "biometria", "google", "spark", "tasks", "gratis", "gemini", "mac", "ordenador", "directo", "cuarta", "claudecode", "code", "mode", "claude", "javascript", "paralelo", "tokens", "mercury", "1.000", "difusion", "meta", "muse", "ember", "haiku", "5.5", "tercio"].map(norm));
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
  if (n === "noticiasde.ia") return "noticiasde.ia";
  if (n === "3") return "3";
  return w;
};
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  const hook = t < T.uno - 0.1;
  const four = t >= T.cuarta1 - 0.5 && t < T.claudecode - 0.08;
  const left = hook || four ? 170 : sideAt(t) === "R" ? 40 : 300;
  const top = 1190;
  return (
    <Abs style={{ top, left, width: 740, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = fixWord(w.w).replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? YEL : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #05070c", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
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

export const N1mReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.locura0, T.gratis, T.locura1, T.paralelo, T.mil, T.empata, T.tercio].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  const g = glitchAmt(t);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#05070c", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}${g ? ` skewX(${(rnd(Math.floor(t * 30)) - 0.5) * 6 * g}deg)` : ""}` }}>
        <HookScene />
        <WalletPhoto />
        <WalletCart />
        <WalletBio />
        <TasksRename />
        <TasksGratis />
        <TasksList />
        <MacPhoto />
        <MacDesktop />
        <MacLive />
        <FourScene />
        <CodeDocs />
        <CodeBefore />
        <CodeAfter />
        <MercuryPhoto />
        <MercurySpeed />
        <MercuryDiff />
        <EmberPhoto />
        <EmberScore />
        <EmberCost />
        <PollScene />
        <NumSlam />
        <Outro />
      </AbsoluteFill>
      <HUD />
      <SideMascot />
      <Captions />
      <GlitchBars />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,6,12,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/noticias1min.wav")} />
    </AbsoluteFill>
  );
};
