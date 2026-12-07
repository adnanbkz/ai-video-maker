// Vídeo: cómo funciona GTA 6 por dentro (2026-11-20). ~80 s, voz Marcos The Agent.
// Mundo visual: "vista de depuración del motor": planos azul-plano, rayos X, rejilla wireframe, código flotando,
// imágenes oficiales de GTA VI (rockstargames.com/VI) que pasan a malla, pila de capas del motor que se va
// encendiendo, capturas reales (Wikipedia RAGE/Euphoria, GitHub bullet3, Digital Foundry).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, typed } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../gp.timing.json";
import envJson from "../gp.env.json";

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
const img = (f: string) => staticFile(`gp/${f}`);

const INK = "#0b1220";
const RED = "#FF3B4E";
const GREEN = "#2BE38A";
const GOLD = "#FFC23D";
const TEAL = "#14D3D6";
const PINK = "#FF4FA3";
const ORANGE = "#F7A21B";

export const T = {
  unreal: A("unreal", 0),
  unity: A("unity"),
  rockstar: A("rockstar", 0),
  locura: A("locura"),
  llama: A("llama"),
  rage: A("rage"),
  advanced: A("advanced"),
  nacio: A("nacio"),
  n20: A("20"),
  juegos: A("juegos", 0),
  gta4: A("gta", 1),
  red: A("red"),
  gta5: A("gta", 2),
  escrito: A("escrito"),
  c1: A("c", 0),
  lenguaje: A("lenguaje", 0),
  milisegundo: A("milisegundo"),
  pero: A("pero"),
  pregunta: A("pregunta"),
  ciudad: A("ciudad", 0),
  viva: A("viva", 0),
  porque: A("porque", 0),
  raro: A("raro"),
  problema: A("problema"),
  grafica: A("grafica"),
  digital: A("digital"),
  n30: A("30"),
  consolas: A("consolas"),
  frena: A("frena"),
  procesador: A("procesador"),
  trafico: A("trafico"),
  peatones: A("peatones"),
  fisicas: A("fisicas", 0),
  hay: A("hay"),
  capas: A("capas"),
  misiones: A("misiones"),
  c2: A("c", 1),
  gta5b: A("gta", 3),
  propio: A("propio", 1),
  maquina: A("maquina"),
  choques: A("choques"),
  bullet: A("bullet", 0),
  codigo: A("codigo", 0),
  tropieza: A("tropieza"),
  agarra: A("agarra"),
  euphoria: A("euphoria", 0),
  reproduce: A("reproduce"),
  simula: A("simula", 0),
  ciudad2: A("ciudad", 1),
  disco: A("disco"),
  trozos: A("trozos"),
  encima: A("encima"),
  luz: A("luz", 0),
  iluminacion: A("iluminacion"),
  reflejos: A("reflejos"),
  rayos: A("rayos"),
  asi: A("asi"),
  peaton: A("peaton"),
  golpe: A("golpe"),
  rayo: A("rayo"),
  ojo: A("ojo"),
  ensena: A("ensena"),
  bullet2: A("bullet", 1),
  tu: A("tu"),
  sigueme: A("sigueme"),
};
const CUTS = [T.llama - 0.3, T.porque - 0.3, T.hay - 0.45, T.encima - 0.3, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque: vista de depuración del motor ----------
const BGS = [
  { a: "#1b2a6b", b: "#0c1440", c: "#050818", line: "rgba(120,170,255,0.28)", glow: "rgba(255,79,163,0.35)", photo: "vc_night.jpg" }, // gancho
  { a: "#0d3d63", b: "#062238", c: "#020a14", line: "rgba(20,211,214,0.30)", glow: "rgba(247,162,27,0.30)", photo: "lossantos.jpg" }, // RAGE
  { a: "#5a1420", b: "#2a0812", c: "#0c0306", line: "rgba(255,90,90,0.26)", glow: "rgba(255,120,60,0.34)", photo: "vc_club.jpg" }, // CPU
  { a: "#2b1a5e", b: "#150c33", c: "#06040f", line: "rgba(190,120,255,0.28)", glow: "rgba(20,211,214,0.32)", photo: "vc_heist.jpg" }, // capas
  { a: "#6a4210", b: "#3a1f0a", c: "#100803", line: "rgba(255,200,110,0.26)", glow: "rgba(255,79,163,0.30)", photo: "vc_beach.jpg" }, // luz
  { a: "#6a4210", b: "#3a1f0a", c: "#100803", line: "rgba(255,200,110,0.26)", glow: "rgba(255,79,163,0.30)", photo: "vc_beach.jpg" },
];
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  return (
    <AbsoluteFill style={{ opacity: op, background: `linear-gradient(180deg, ${g.c} 0%, ${g.b} 45%, ${g.a} 100%)` }}>
      <Img src={img(g.photo)} style={{ position: "absolute", height: 1920, left: -600 - Math.sin(t * 0.15 + i) * 120, top: 0, objectFit: "cover", filter: "blur(18px) saturate(1.2)", opacity: 0.28, transform: `scale(${1.1 + Math.sin(t * 0.2) * 0.03})` }} />
      <div style={{ position: "absolute", left: -300 + Math.sin(t * 0.5 + i) * 200, top: 200 + Math.cos(t * 0.4) * 140, width: 1500, height: 1500, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)` }} />
      {/* rejilla wireframe en perspectiva */}
      <div style={{ position: "absolute", left: -500, right: -500, top: 1380, height: 800, backgroundImage: `linear-gradient(${g.line} 2px, transparent 2px), linear-gradient(90deg, ${g.line} 2px, transparent 2px)`, backgroundSize: "96px 96px", backgroundPosition: `0 ${(t * 50) % 96}px`, transform: "perspective(520px) rotateX(64deg)", transformOrigin: "50% 0%", filter: "blur(1.2px)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${g.line} 1px, transparent 1px), linear-gradient(90deg, ${g.line} 1px, transparent 1px)`, backgroundSize: "48px 48px", opacity: 0.25 }} />
    </AbsoluteFill>
  );
};
const GLYPHS = ["0x7F", "{ }", "C++", "dt", "fps", "ms", "AI", "ysc", "LOD", "0101", "RT", "VM"];
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  const scan = ((t * 0.35) % 1) * 2300 - 200;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#060912" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {Array.from({ length: 14 }).map((_, i) => {
        const y = ((rnd(i + 40) * 2200 - t * 26 * (1 + (i % 3) * 0.5)) % 2200 + 2200) % 2200 - 150;
        const sz = 50 + rnd(i) * 70;
        return (
          <div key={i} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 60 + Math.sin(t * 0.6 + i) * 40, top: y, fontFamily: MONO, fontWeight: 800, fontSize: sz, color: i % 3 === 0 ? "rgba(20,211,214,0.55)" : "rgba(255,255,255,0.25)", filter: `blur(${4 + (i % 4) * 3}px)`, opacity: 0.55 }}>
            {GLYPHS[i % GLYPHS.length]}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: scan, height: 160, background: "linear-gradient(180deg, transparent, rgba(20,211,214,0.08), transparent)" }} />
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
  <div style={{ width: w, height: h, borderRadius: 30, background: dark ? "#111725" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", background: dark ? "#1a2133" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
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
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.93)", ...style }}>
      {text}
    </div>
  );
};
const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 48, color = "#fff", style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, WebkitTextStroke: "3px #0a0d14", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap", ...style }}>{children}</div>
);
const Chip: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = TEAL, size = 38, style }) => (
  <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 18, background: "#0d1322", border: `4px solid ${color}`, fontFamily: SANS, fontWeight: 900, fontSize: size, color, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.45)", ...style }}>{children}</div>
);
// logo de simple-icons en blanco sobre su color de marca
const Brand: React.FC<{ icon: string; bg: string; s: number; dark?: boolean; style?: React.CSSProperties }> = ({ icon, bg, s, dark, style }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.22, background: bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", ...style }}>
    <Img src={img(icon)} style={{ width: s * 0.6, height: s * 0.6, filter: dark ? "none" : "brightness(0) invert(1)" }} />
  </div>
);
const Cross: React.FC<{ at: number; s: number }> = ({ at, s }) => {
  const { t } = useT();
  const p = ease(t, at, 0.22, Easing.out(Easing.cubic));
  if (t < at) return null;
  const L = s * 1.25 * p;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: s, height: s }}>
      {[45, -45].map((r) => (
        <div key={r} style={{ position: "absolute", left: s / 2 - L / 2, top: s / 2 - 9, width: L, height: 18, borderRadius: 9, background: RED, transform: `rotate(${r}deg)`, boxShadow: "0 0 0 4px #fff" }} />
      ))}
    </div>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.5, side: "R" },
  { at: CUTS[0], side: "L" },
  { at: T.pero - 0.2, side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: T.choques - 0.2, side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.ojo - 0.25, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.unity + 0.3, g: "shrug" },
  { at: T.rockstar, g: "point" },
  { at: T.locura, g: "cheer" },
  { at: T.llama, g: "explain" },
  { at: T.gta4, g: "point" },
  { at: T.escrito, g: "explain" },
  { at: T.pero, g: "shrug" },
  { at: T.porque, g: "point" },
  { at: T.grafica, g: "shrug" },
  { at: T.digital, g: "explain" },
  { at: T.procesador, g: "point" },
  { at: T.hay, g: "explain" },
  { at: T.bullet, g: "point" },
  { at: T.euphoria, g: "cheer" },
  { at: T.ciudad2, g: "explain" },
  { at: T.luz, g: "cheer" },
  { at: T.asi, g: "explain" },
  { at: T.ojo, g: "point" },
  { at: T.tu, g: "cheer" },
  { at: END, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 && x.g in GEST ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const HOPS = [T.locura, T.raro, T.euphoria, T.luz];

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
  const hop = HOPS.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001 || t > END - 0.25) return null;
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
  let x = 175;
  SIDES.forEach((s) => {
    const target = s.side === "L" ? 300 : 50;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ===== 0. GANCHO: Vice City real; ni Unreal ni Unity; motor propio; pasa a malla =====
const HookScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sp = useSp();
  const xr = ease(t, T.locura - 0.7, 0.75, Easing.inOut(Easing.cubic));
  const logos: [string, string, number, string][] = [
    ["si_unrealengine.svg", "#0E1128", T.unreal - 0.15, "Unreal"],
    ["si_unity.svg", "#222c37", T.unity - 0.15, "Unity"],
  ];
  const rk = sp(T.rockstar - 0.1, 240, 12);
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx} y={330} from="zoom">
      <div style={{ position: "relative", width: SW, height: 900 }}>
        <Card title="GTA VI · Vice City" w={SW} h={560} accent={PINK} dark bodyBg="#000">
          <Img src={img("vc_night.jpg")} style={{ position: "absolute", height: 494, left: -80 - t * 10, transform: `scale(${1.08 + t * 0.012})` }} />
          {/* rayos X: la imagen se convierte en malla */}
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - xr) * 100}% 0 0)` }}>
            <Img src={img("vc_night.jpg")} style={{ position: "absolute", height: 494, left: -80 - t * 10, transform: `scale(${1.08 + t * 0.012})`, filter: "grayscale(1) contrast(2.2) brightness(0.8) sepia(1) hue-rotate(140deg) saturate(4)" }} />
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(20,211,214,0.6) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(20,211,214,0.6) 1.5px, transparent 1.5px)", backgroundSize: "34px 34px", mixBlendMode: "screen" }} />
          </div>
          {xr > 0 && xr < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${xr * 100}%`, width: 8, background: "#fff", boxShadow: `0 0 30px ${TEAL}` }} /> : null}
          <Img src={img("gta6_cover.png")} style={{ position: "absolute", right: 20, top: 20, width: 150, borderRadius: 12, border: "4px solid #fff", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }} />
        </Card>
        <div style={{ position: "absolute", left: 30, top: 610, display: "flex", gap: 40 }}>
          {logos.map(([ic, bg, at, n]) => {
            const p = sp(at, 240, 13);
            if (t < at - 0.02) return null;
            return (
              <div key={n} style={{ position: "relative", width: 190, transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -12}deg)`, opacity: clamp01(p * 2) }}>
                <div style={{ position: "relative", width: 190, height: 190 }}>
                  <Brand icon={ic} bg={bg} s={190} />
                  <Cross at={at + 0.55} s={190} />
                </div>
                <Label size={40} style={{ textAlign: "center", marginTop: 10 }}>{n}</Label>
              </div>
            );
          })}
          {t > T.rockstar - 0.12 ? (
            <div style={{ transform: `scale(${0.3 + 0.7 * rk}) rotate(${(1 - rk) * 18}deg)` }}>
              <Brand icon="si_rockstargames.svg" bg="#FCAF17" s={210} dark style={{ boxShadow: "0 0 50px rgba(252,175,23,0.7), 0 18px 40px rgba(0,0,0,0.45)" }} />
            </div>
          ) : null}
        </div>
      </div>
    </Pop>
  );
};

// ===== 1. RAGE: el motor =====
const RageScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const p = sp(T.rage - 0.15, 220, 11);
  const words = ["Rockstar", "Advanced", "Game", "Engine"];
  return (
    <Pop at={CUTS[0]} until={T.nacio - 0.2} x={sx} y={420} from="up">
      <Card title="motor propio · RAGE" w={SW} h={700} accent={ORANGE} dark bodyBg="radial-gradient(circle at 50% 35%, #2a2214, #0d1018 70%)">
        <div style={{ position: "absolute", left: SW / 2 - 260, top: 50, width: 520, transform: `scale(${0.3 + 0.7 * p}) rotate(${Math.sin(t * 1.5) * 2}deg)`, filter: "drop-shadow(0 0 40px rgba(247,162,27,0.55))" }}>
          <Img src={img("rage_logo.png")} style={{ width: 520 }} />
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 330, display: "flex", flexDirection: "column", gap: 6 }}>
          {words.map((w, i) => {
            const at = T.advanced - 0.45 + i * 0.32;
            const q = ease(t, at, 0.3);
            return (
              <div key={w} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 66, color: "#cfd6e4", opacity: q, transform: `translateX(${(1 - q) * 80}px)`, lineHeight: 1.05 }}>
                <span style={{ color: ORANGE }}>{w[0]}</span>
                {w.slice(1)}
              </div>
            );
          })}
        </div>
      </Card>
    </Pop>
  );
};
const YearsScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const k = ease(t, T.n20 - 0.3, 1.4, Easing.out(Easing.cubic));
  const yr = Math.round(2006 + 20 * k);
  const games: [string, number, string][] = [
    ["gta4.jpg", T.gta4 - 0.15, "2008"],
    ["rdr.jpg", T.red - 0.15, "2010"],
    ["gta5.png", T.gta5 - 0.15, "2013"],
  ];
  return (
    <Pop at={T.nacio - 0.2} until={T.escrito - 0.2} x={sx} y={420} from="right">
      <div style={{ position: "relative", width: SW, height: 780 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 20, justifyContent: "center" }}>
          <Label size={150} color={ORANGE}>{yr}</Label>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.2)" }}>
          <div style={{ width: `${k * 100}%`, height: "100%", borderRadius: 5, background: ORANGE }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 290, width: SW, display: "flex", justifyContent: "space-between" }}>
          {games.map(([f, at, y], i) => {
            const q = ease(t, at, 0.35, Easing.out(Easing.back(1.6)));
            if (t < at) return <div key={f} style={{ width: 225 }} />;
            return (
              <div key={f} style={{ width: 225, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - q) * 160}px) rotate(${(i - 1) * 3}deg)`, opacity: clamp01(q * 2) }}>
                <Img src={img(f)} style={{ width: 225, height: 280, objectFit: "cover", borderRadius: 16, border: "6px solid #fff", boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }} />
                <Label size={40} color={GOLD} style={{ marginTop: 16 }}>{y}</Label>
              </div>
            );
          })}
        </div>
      </div>
    </Pop>
  );
};
const CODE = [
  "void World::Update(float dt) {",
  "  peds.Think(dt);",
  "  traffic.Drive(dt);",
  "  physics.Step(dt);",
  "  streamer.Load(player.pos);",
  "  renderer.Draw();",
  "}",
];
const CppScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sp = useSp();
  const t0 = T.c1 - 0.2;
  const budget = ease(t, T.milisegundo - 0.3, 0.9, Easing.inOut(Easing.cubic));
  const lg = sp(T.c1 - 0.1, 240, 12);
  let left = Math.max(0, (t - t0) * 30);
  return (
    <Pop at={T.escrito - 0.2} until={T.pero - 0.2} x={sx} y={420} from="left">
      <div style={{ position: "relative", width: SW, height: 800 }}>
        <Card title="World.cpp  (ilustrativo)" w={SW} h={540} dark accent="#00599C" bodyBg="#0b1020">
          <div style={{ padding: "26px 30px", fontFamily: MONO, fontWeight: 700, fontSize: 31, lineHeight: 1.6 }}>
            {CODE.map((l, i) => {
              const n = Math.min(l.length, Math.floor(left));
              left -= l.length;
              const s = l.slice(0, Math.max(0, n));
              return (
                <div key={i} style={{ color: i === 0 || i === 6 ? "#7cc4ff" : "#e6edf7", whiteSpace: "pre", minHeight: 48 }}>
                  {s.replace(/(\w+)\(/g, "$1(")}
                </div>
              );
            })}
          </div>
        </Card>
        {t > T.c1 - 0.12 ? (
          <div style={{ position: "absolute", right: -10, top: -40, transform: `scale(${lg}) rotate(${8 - lg * 4}deg)` }}>
            <Brand icon="si_cplusplus.svg" bg="#00599C" s={170} />
          </div>
        ) : null}
        {t > T.milisegundo - 0.3 ? (
          <div style={{ position: "absolute", left: 0, top: 580, width: SW, padding: "22px 28px", borderRadius: 26, background: "rgba(13,18,32,0.95)", border: `3px solid ${GOLD}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#cfd6e4" }}>
              <span>1 fotograma</span>
              <span style={{ color: GOLD }}>{(33.3 * (1 - budget * 0.92)).toFixed(1)} ms</span>
            </div>
            <div style={{ marginTop: 14, height: 34, borderRadius: 17, background: "#2a3146", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(1 - budget * 0.92) * 100}%`, background: `linear-gradient(90deg, ${GREEN}, ${GOLD}, ${RED})` }} />
            </div>
          </div>
        ) : null}
      </div>
    </Pop>
  );
};
const AliveScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sp = useSp();
  const q = sp(T.ciudad - 0.2, 200, 10);
  return (
    <Pop at={T.pero - 0.2} until={CUTS[1]} x={sx} y={420} from="zoom">
      <div style={{ position: "relative", width: SW, height: 780 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 620, borderRadius: 30, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <Img src={img("vc_pool.jpg")} style={{ position: "absolute", height: 620, left: -260 - (t - T.pero) * 18, transform: `scale(${1.05 + (t - T.pero) * 0.02})` }} />
          {Array.from({ length: 22 }).map((_, i) => {
            const x = ((rnd(i) * SW + (t - T.pero) * (40 + rnd(i + 9) * 80) * (i % 2 ? 1 : -1)) % SW + SW) % SW;
            const y = 80 + rnd(i + 3) * 480;
            return <div key={i} style={{ position: "absolute", left: x, top: y, width: 16, height: 16, borderRadius: 8, background: i % 3 ? TEAL : GOLD, boxShadow: `0 0 16px ${i % 3 ? TEAL : GOLD}`, opacity: clamp01((t - T.ciudad) * 2) }} />;
          })}
        </div>
        {t > T.ciudad - 0.2 ? (
          <div style={{ position: "absolute", left: SW / 2 - 120, top: 470, width: 240, height: 240, borderRadius: 120, background: PINK, border: "9px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 170, color: "#fff", transform: `scale(${q}) rotate(${Math.sin(t * 3) * 7}deg)`, boxShadow: "0 0 60px rgba(255,79,163,0.6)" }}>?</div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 2. RE-GANCHO: no es la gráfica; Digital Foundry: 30 fps; la CPU frena =====
const GpuChip: React.FC<{ ok?: boolean }> = () => (
  <svg width={520} height={300} viewBox="0 0 520 300">
    <rect x="20" y="40" width="480" height="210" rx="26" fill="#1b2232" stroke="#5f6b85" strokeWidth="6" />
    <circle cx="160" cy="145" r="78" fill="#0d1118" stroke="#3a4560" strokeWidth="6" />
    <circle cx="360" cy="145" r="78" fill="#0d1118" stroke="#3a4560" strokeWidth="6" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i}>
        <path d={`M160 145 L ${160 + Math.cos(i) * 70} ${145 + Math.sin(i) * 70}`} stroke="#4a5574" strokeWidth="14" strokeLinecap="round" />
        <path d={`M360 145 L ${360 + Math.cos(i + 0.5) * 70} ${145 + Math.sin(i + 0.5) * 70}`} stroke="#4a5574" strokeWidth="14" strokeLinecap="round" />
      </g>
    ))}
    <rect x="60" y="250" width="380" height="26" rx="6" fill="#c9a84a" />
  </svg>
);
const GpuScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={CUTS[1]} until={T.digital - 0.2} x={sx} y={460} from="up">
      <div style={{ position: "relative", width: SW, height: 700 }}>
        <Label size={70} color={TEAL} style={{ textAlign: "center" }}>GRÁFICA</Label>
        <div style={{ position: "absolute", left: SW / 2 - 260, top: 120, transform: `rotate(${Math.sin(t * 2) * 2}deg)` }}>
          <GpuChip />
        </div>
        <Stamp at={T.grafica - 0.05} text="NO ES ESTO" color={RED} size={72} rot={-8} style={{ left: 120, top: 330 }} />
      </div>
    </Pop>
  );
};
const DfScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const f = sp(T.n30 - 0.1, 260, 12);
  return (
    <Pop at={T.digital - 0.2} until={T.frena - 0.3} x={sx} y={400} from="right">
      <div style={{ position: "relative", width: SW, height: 820 }}>
        <Card title="digitalfoundry.net · 18 nov 2026" w={SW} h={680} accent={RED}>
          <Img src={img("df_crop.png")} style={{ width: SW, position: "absolute", top: -(t - T.digital) * 8 }} />
        </Card>
        {t > T.n30 - 0.1 ? (
          <div style={{ position: "absolute", right: -20, top: 300, transform: `scale(${f}) rotate(${6 + Math.sin(t * 3) * 2}deg)`, padding: "16px 34px", borderRadius: 28, background: RED, border: "7px solid #fff", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>30 FPS</div>
        ) : null}
        {t > T.consolas - 0.35 ? (
          <div style={{ position: "absolute", left: 40, top: 610, display: "flex", gap: 24, opacity: ease(t, T.consolas - 0.35, 0.25), transform: `translateY(${(1 - ease(t, T.consolas - 0.35, 0.3)) * 60}px)` }}>
            {["logo_playstation.png", "logo_xbox.png"].map((l) => (
              <div key={l} style={{ width: 160, height: 160, borderRadius: 30, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
                <Img src={img(l)} style={{ width: 120, height: 120, objectFit: "contain" }} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Pop>
  );
};
const CpuScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sp = useSp();
  const load = ease(t, T.procesador - 0.2, 3.4, Easing.out(Easing.cubic));
  const tags: [string, number, string][] = [
    ["TRÁFICO", T.trafico - 0.1, GOLD],
    ["PEATONES", T.peatones - 0.1, TEAL],
    ["FÍSICAS", T.fisicas - 0.1, PINK],
  ];
  const hot = load > 0.75;
  return (
    <Pop at={T.frena - 0.3} until={CUTS[2]} x={sx} y={420} from="zoom">
      <div style={{ position: "relative", width: SW, height: 800 }}>
        <div style={{ position: "absolute", left: SW / 2 - 190, top: 20, width: 380, height: 380, transform: `rotate(${Math.sin(t * 2) * 2}deg)` }}>
          <svg width={380} height={380} viewBox="0 0 380 380">
            {Array.from({ length: 9 }).map((_, i) => (
              <g key={i}>
                <rect x={70 + i * 28} y={10} width={12} height={50} rx={4} fill="#c9a84a" />
                <rect x={70 + i * 28} y={320} width={12} height={50} rx={4} fill="#c9a84a" />
                <rect x={10} y={70 + i * 28} width={50} height={12} rx={4} fill="#c9a84a" />
                <rect x={320} y={70 + i * 28} width={50} height={12} rx={4} fill="#c9a84a" />
              </g>
            ))}
            <rect x="50" y="50" width="280" height="280" rx="30" fill={hot ? "#4a1418" : "#1b2232"} stroke={hot ? RED : "#5f6b85"} strokeWidth="8" />
            <text x="190" y="215" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="86" fill="#fff">CPU</text>
          </svg>
          {hot ? <div style={{ position: "absolute", inset: 40, borderRadius: 40, boxShadow: `0 0 ${60 + Math.sin(t * 12) * 20}px ${RED}` }} /> : null}
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 430, height: 46, borderRadius: 23, background: "#2a3146", overflow: "hidden", border: "3px solid rgba(255,255,255,0.2)" }}>
          <div style={{ height: "100%", width: `${load * 100}%`, background: `linear-gradient(90deg, ${GREEN}, ${GOLD} 60%, ${RED})` }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", gap: 18 }}>
          {tags.map(([n, at, c]) => {
            const q = sp(at, 260, 13);
            if (t < at - 0.02) return null;
            return (
              <div key={n} style={{ transform: `scale(${q}) translateY(${(1 - q) * 60}px)` }}>
                <Chip color={c} size={40}>{n}</Chip>
              </div>
            );
          })}
        </div>
      </div>
    </Pop>
  );
};

// ===== 3. CAPAS: pila del motor que se enciende + pantalla de detalle =====
const LAYERS: [string, string, number][] = [
  ["SCRIPTS", "misiones", T.misiones - 0.2],
  ["FÍSICA", "Bullet", T.choques - 0.2],
  ["ANIMACIÓN", "Euphoria", T.tropieza - 0.2],
  ["STREAMING", "mundo", T.ciudad2 - 0.2],
];
const LCOL = [PINK, GOLD, GREEN, TEAL];
const LAYER_END = [T.choques - 0.2, T.tropieza - 0.2, T.ciudad2 - 0.2, CUTS[3]];
const Stack: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const ex = ease(t, T.capas - 0.25, 0.7, Easing.out(Easing.back(1.4)));
  if (t < CUTS[2] - 0.02 || t >= CUTS[3]) return null;
  const inP = ease(t, CUTS[2], 0.3);
  const outP = ease(t, CUTS[3] - 0.16, 0.16);
  const rows = [...LAYERS.map(([a, b], i) => ({ a, b, c: LCOL[i], on: t >= LAYERS[i][2] && t < LAYER_END[i] })), { a: "MOTOR RAGE", b: "C++", c: ORANGE, on: t < T.misiones - 0.2 }];
  return (
    <Abs style={{ left: sx, top: 290, width: SW, height: 420, opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * -80}px)` }}>
      {rows.map((r, i) => {
        const y = (i - 2) * (18 + 58 * ex) + 170;
        return (
          <div key={r.a} style={{ position: "absolute", left: 40 + (r.on ? -12 : 0), top: y, width: SW - 80, height: 66, borderRadius: 16, background: r.on ? r.c : "rgba(20,26,40,0.92)", border: `4px solid ${r.c}`, transform: `perspective(900px) rotateX(38deg) scale(${r.on ? 1.05 : 1})`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", boxShadow: r.on ? `0 0 40px ${r.c}` : "0 10px 24px rgba(0,0,0,0.4)", zIndex: 10 - i }}>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: r.on ? INK : "#fff", letterSpacing: 2 }}>{r.a}</span>
            <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: r.on ? INK : r.c }}>{r.b}</span>
          </div>
        );
      })}
    </Abs>
  );
};
const DY = 740;
const CapasDetail: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.capas - 0.1} until={T.misiones - 0.2} x={sx} y={DY} from="up">
      <div style={{ width: SW, height: 430, borderRadius: 30, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", position: "relative" }}>
        <Img src={img("vc_heist.jpg")} style={{ position: "absolute", width: SW + 80, left: -40 - (t - T.capas) * 20, top: -30 }} />
      </div>
    </Pop>
  );
};
const SCRIPT = ["SCRIPT mision_atraco", "  IF jugador_en(BANCO)", "    crear_guardias(3)", "    activar_alarma()", "  ENDIF", "ENDSCRIPT"];
const ScriptDetail: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  let left = Math.max(0, (t - T.misiones) * 26);
  return (
    <Pop at={T.misiones - 0.2} until={T.maquina - 0.2} x={sx} y={DY} from="right">
      <div style={{ position: "relative" }}>
        <Card title="mision.sc  (estilo GTA 5, ilustrativo)" w={SW} h={430} dark accent={PINK} bodyBg="#0b1020">
          <div style={{ padding: "20px 30px", fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: 1.5 }}>
            {SCRIPT.map((l, i) => {
              const n = Math.min(l.length, Math.floor(left));
              left -= l.length;
              return (
                <div key={i} style={{ color: /SCRIPT|IF|ENDIF/.test(l) ? PINK : "#e6edf7", whiteSpace: "pre", minHeight: 48 }}>
                  {l.slice(0, Math.max(0, n))}
                </div>
              );
            })}
          </div>
        </Card>
        <Stamp at={T.c2 - 0.05} text="NO ES C++" color={PINK} size={56} rot={-7} style={{ right: 20, top: 300 }} />
      </div>
    </Pop>
  );
};
const VmDetail: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const steps: [string, string, string][] = [
    ["mision.sc", "texto", PINK],
    ["mision.ysc", "bytecode", GOLD],
    ["VM", "en el juego", TEAL],
  ];
  return (
    <Pop at={T.maquina - 0.2} until={T.choques - 0.2} x={sx} y={DY} from="zoom">
      <div style={{ position: "relative", width: SW, height: 430, borderRadius: 30, background: "rgba(13,18,32,0.95)", border: `4px solid ${TEAL}`, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        {steps.map(([a, b, c], i) => {
          const q = ease(t, T.maquina - 0.2 + i * 0.35, 0.3, Easing.out(Easing.back(1.8)));
          const x = 30 + i * 235;
          return (
            <React.Fragment key={a}>
              <div style={{ position: "absolute", left: x, top: 90, width: 200, height: 200, borderRadius: i === 2 ? 100 : 24, background: "#141b2c", border: `6px solid ${c}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${q}) rotate(${i === 2 ? (t * 60) % 360 : 0}deg)`, boxShadow: `0 0 30px ${c}55` }}>
                <div style={{ transform: `rotate(${i === 2 ? -((t * 60) % 360) : 0}deg)`, textAlign: "center" }}>
                  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: i === 2 ? 64 : 30, color: "#fff" }}>{a}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: c, marginTop: 6 }}>{b}</div>
                </div>
              </div>
              {i < 2 ? <div style={{ position: "absolute", left: x + 202, top: 172, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", opacity: q }}>→</div> : null}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.45)", whiteSpace: "nowrap", overflow: "hidden" }}>
          {Array.from({ length: 30 }).map((_, i) => ((Math.floor(t * 8) * 31 + i * 97) % 256).toString(16).padStart(2, "0").toUpperCase()).join(" ")}
        </div>
      </div>
    </Pop>
  );
};
const BulletDetail: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.choques - 0.2} until={T.tropieza - 0.2} x={sx} y={DY} from="left">
      <div style={{ position: "relative" }}>
        <Card title="github.com/bulletphysics/bullet3" w={SW} h={430} accent={GOLD}>
          <Img src={img("bullet_crop.png")} style={{ width: SW + 60, position: "absolute", left: -10, top: -(t - T.choques) * 6 }} />
        </Card>
        <Stamp at={T.codigo - 0.05} text="CÓDIGO ABIERTO" color="#1f8f4e" size={58} rot={-6} style={{ left: 90, top: 300 }} />
      </div>
    </Pop>
  );
};
// figura que tropieza y se agarra (simulación, no animación enlatada)
const Stumbler: React.FC<{ t0: number }> = ({ t0 }) => {
  const { t } = useT();
  const k = t - t0;
  const fall = clamp01(k / 0.9);
  const catchP = ease(t, T.agarra - 0.1, 0.6, Easing.out(Easing.back(2)));
  const lean = 38 * Easing.out(Easing.cubic)(fall) * (1 - catchP * 0.55) + Math.sin(k * 9) * 3 * (1 - catchP);
  const arm = -60 + 120 * fall - catchP * 40;
  return (
    <svg width={330} height={400} viewBox="0 0 330 400">
      <rect x="250" y="40" width="22" height="340" rx="8" fill="#9aa6bd" />
      <g transform={`rotate(${lean} 130 360)`} stroke="#fff" strokeWidth="18" strokeLinecap="round" fill="none">
        <path d="M130 360 L 110 290 M130 360 L 160 292" />
        <path d="M135 290 L 135 170" />
        <path d={`M135 185 L ${135 + Math.cos(((arm - 20) * Math.PI) / 180) * 110} ${185 + Math.sin(((arm - 20) * Math.PI) / 180) * 110}`} />
        <path d={`M135 185 L ${135 - Math.cos((arm * Math.PI) / 180) * 80} ${185 + Math.sin((arm * Math.PI) / 180) * 70}`} />
        <circle cx="135" cy="128" r="36" fill={GREEN} stroke="#fff" />
      </g>
      {[130, 135, 160, 110].map((x, i) => (
        <circle key={i} cx={x} cy={[360, 290, 292, 290][i]} r="9" fill={GREEN} opacity={0.0} />
      ))}
    </svg>
  );
};
const EuphoriaDetail: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const anim = ease(t, T.reproduce - 0.1, 0.25) * (1 - ease(t, T.simula - 0.15, 0.15));
  const sim = ease(t, T.simula - 0.1, 0.25, Easing.out(Easing.back(2)));
  return (
    <Pop at={T.tropieza - 0.2} until={T.ciudad2 - 0.2} x={sx} y={DY} from="up">
      <div style={{ position: "relative", width: SW, height: 430, borderRadius: 30, overflow: "hidden", background: "rgba(13,18,32,0.95)", border: `4px solid ${GREEN}`, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        <Img src={img("euphoria_crop.png")} style={{ position: "absolute", right: 18, top: 18, width: 330, borderRadius: 16, border: "4px solid #fff", transform: "rotate(2deg)" }} />
        <div style={{ position: "absolute", left: 0, top: 20, transform: "scale(0.95)", transformOrigin: "0% 0%" }}>
          <Stumbler t0={T.tropieza - 0.1} />
        </div>
        {anim > 0 ? (
          <div style={{ position: "absolute", left: 380, top: 290, opacity: anim }}>
            <Chip color="#8a93a8" size={34} style={{ textDecoration: "line-through", textDecorationThickness: 5 }}>ANIMACIÓN</Chip>
          </div>
        ) : null}
        {sim > 0 ? (
          <div style={{ position: "absolute", left: 380, top: 290, transform: `scale(${sim})`, transformOrigin: "0% 50%" }}>
            <Chip color={GREEN} size={40}>SIMULACIÓN</Chip>
          </div>
        ) : null}
      </div>
    </Pop>
  );
};
const StreamDetail: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const N = 7;
  const W = SW - 200;
  const H = 400;
  const cw = W / N;
  const ch = H / N;
  const k = t - T.ciudad2;
  const px = W * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(k * 0.9)));
  const py = H * (0.8 - 0.6 * clamp01(k / 3.6));
  const disk = ease(t, T.disco - 0.2, 0.3, Easing.out(Easing.back(2)));
  return (
    <Pop at={T.ciudad2 - 0.2} until={CUTS[3]} x={sx} y={DY} from="right">
      <div style={{ position: "relative", width: SW, height: 430 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W + 20, height: H + 20, borderRadius: 24, background: "#05070d", border: `4px solid ${TEAL}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 10, top: 10, width: W, height: H }}>
            {Array.from({ length: N * N }).map((_, i) => {
              const cx = (i % N) * cw + cw / 2;
              const cy = Math.floor(i / N) * ch + ch / 2;
              const d = Math.hypot(cx - px, cy - py);
              const on = d < 140;
              return (
                <div key={i} style={{ position: "absolute", left: (i % N) * cw, top: Math.floor(i / N) * ch, width: cw - 3, height: ch - 3, overflow: "hidden", border: on ? "none" : "1px solid rgba(20,211,214,0.35)" }}>
                  <Img src={img("vc_night.jpg")} style={{ position: "absolute", width: W * 1.4, left: -(i % N) * cw - W * 0.2, top: -Math.floor(i / N) * ch - 20, opacity: on ? 1 : 0.06, filter: on ? "none" : "grayscale(1)" }} />
                </div>
              );
            })}
            <div style={{ position: "absolute", left: px - 16, top: py - 16, width: 32, height: 32, borderRadius: 16, background: PINK, border: "5px solid #fff", boxShadow: `0 0 24px ${PINK}` }} />
          </div>
        </div>
        {disk > 0 ? (
          <div style={{ position: "absolute", right: 0, top: 80, width: 160, transform: `scale(${disk})` }}>
            <div style={{ width: 160, height: 220, borderRadius: 18, background: "#1b2232", border: `5px solid ${TEAL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ width: 100, height: 26, borderRadius: 6, background: "#2c3650", border: "2px solid #4a5574" }} />
              ))}
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: TEAL }}>SSD</div>
            </div>
            {Array.from({ length: 4 }).map((_, i) => {
              const q = ((t * 1.6 + i / 4) % 1);
              return <div key={i} style={{ position: "absolute", left: -40 - q * 60, top: 90 + i * 12, width: 26, height: 10, borderRadius: 5, background: TEAL, opacity: 1 - q }} />;
            })}
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 4. RESPUESTA: la luz; resumen; confirmado vs deducido; pregunta =====
const LightScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const sweep = ease(t, T.luz - 0.2, 0.9, Easing.inOut(Easing.cubic));
  const gi = ease(t, T.iluminacion - 0.1, 0.3);
  const rf = ease(t, T.reflejos - 0.1, 0.5);
  const rays = ease(t, T.rayos - 0.4, 0.8);
  const IH = 600;
  return (
    <Pop at={CUTS[3]} until={T.asi - 0.2} x={sx} y={330} from="zoom">
      <div style={{ position: "relative", width: SW, height: 900 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: IH, borderRadius: 30, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <Img src={img("vc_beach.jpg")} style={{ position: "absolute", height: IH, left: -250 - (t - CUTS[3]) * 14, filter: `brightness(${0.55 + 0.45 * sweep}) saturate(${0.6 + 0.6 * sweep})` }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep * 130 - 30}%`, width: "30%", background: "linear-gradient(90deg, transparent, rgba(255,240,200,0.35), transparent)", transform: "skewX(-18deg)" }} />
          {rays > 0 ? (
            <svg width={SW} height={IH} style={{ position: "absolute", left: 0, top: 0 }}>
              {[
                [620, 0, 380, 420, 200, 120],
                [700, 0, 520, 460, 120, 300],
                [560, 0, 300, 470, 560, 260],
              ].map(([x0, y0, x1, y1, x2, y2], i) => {
                const len = 1400;
                return <polyline key={i} points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray={len} strokeDashoffset={len * (1 - clamp01(rays * 1.3 - i * 0.15))} style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />;
              })}
            </svg>
          ) : null}
        </div>
        {rf > 0 ? (
          <div style={{ position: "absolute", left: 0, top: IH + 16, width: SW, height: 170, borderRadius: 24, overflow: "hidden", opacity: rf * 0.9 }}>
            <Img src={img("vc_beach.jpg")} style={{ position: "absolute", height: IH, left: -250 - (t - CUTS[3]) * 14, bottom: 0, transform: "scaleY(-1)", filter: "blur(2px) brightness(0.8)" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0), rgba(5,8,18,0.85))" }} />
          </div>
        ) : null}
        {gi > 0 ? (
          <div style={{ position: "absolute", left: 24, top: 24, transform: `scale(${gi})`, transformOrigin: "0% 0%" }}>
            <Chip color={GOLD} size={36}>RT · LUZ GLOBAL</Chip>
          </div>
        ) : null}
        {rf > 0 ? (
          <div style={{ position: "absolute", right: 24, top: IH - 90, transform: `scale(${rf})`, transformOrigin: "100% 50%" }}>
            <Chip color={TEAL} size={36}>RT · REFLEJOS</Chip>
          </div>
        ) : null}
      </div>
    </Pop>
  );
};
const RecapScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const tiles: [string, string, number, string][] = [
    ["vc_pool.jpg", "DECIDE", T.asi - 0.05, TEAL],
    ["vc_heist.jpg", "SE SIMULA", T.golpe - 0.15, GREEN],
    ["vc_beach.jpg", "REBOTA", T.rayo - 0.15, GOLD],
  ];
  return (
    <Pop at={T.asi - 0.2} until={T.ojo - 0.25} x={sx} y={380} from="up">
      <div style={{ position: "relative", width: SW, height: 840 }}>
        {tiles.map(([f, l, at, c], i) => {
          const q = sp(at, 240, 14);
          if (t < at - 0.02) return null;
          return (
            <div key={l} style={{ position: "absolute", left: 0, top: i * 275, width: SW, height: 250, borderRadius: 26, overflow: "hidden", border: `6px solid ${c}`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `translateX(${(1 - q) * (i % 2 ? 320 : -320)}px)`, opacity: clamp01(q * 2) }}>
              <Img src={img(f)} style={{ position: "absolute", width: SW + 60, top: -60 - i * 30, left: -30 - (t - at) * 12 }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(5,8,18,0.85) 0%, rgba(5,8,18,0.1) 70%)" }} />
              <Label size={70} color={c} style={{ position: "absolute", left: 34, top: 80 }}>{l}</Label>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};
const OjoScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const cols: [string, string, string[], number][] = [
    ["CONFIRMADO", GREEN, ["Motor RAGE", "30 FPS", "Trazado de rayos"], T.ojo],
    ["JUEGOS PREVIOS", GOLD, ["Bullet", "Euphoria", "Scripts + VM"], T.ensena - 0.1],
  ];
  return (
    <Pop at={T.ojo - 0.25} until={T.tu - 0.2} x={sx} y={420} from="zoom">
      <div style={{ position: "relative", width: SW, height: 720, borderRadius: 30, background: "rgba(246,247,250,0.98)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", padding: "30px 34px" }}>
        <div style={{ display: "flex", gap: 24 }}>
          {cols.map(([h, c, items, at]) => (
            <div key={h} style={{ flex: 1, minWidth: 0, opacity: ease(t, at, 0.3) }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 28, color: "#fff", background: c === GREEN ? "#1f8f4e" : "#b37a00", borderRadius: 14, padding: "10px 16px", textAlign: "center", whiteSpace: "nowrap" }}>{h}</div>
              {items.map((it, j) => {
                const q = ease(t, at + 0.2 + j * 0.3, 0.25, Easing.out(Easing.back(1.8)));
                return (
                  <div key={it} style={{ marginTop: 22, padding: "22px 16px", borderRadius: 18, background: "#fff", border: `4px solid ${c}`, fontFamily: SANS, fontWeight: 900, fontSize: 36, color: INK, textAlign: "center", transform: `scale(${q})`, whiteSpace: "nowrap" }}>{it}</div>
                );
              })}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 34, fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#6a7385", textAlign: "center" }}>Rockstar no publica su código</div>
      </div>
    </Pop>
  );
};
const PollScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const k = ease(t, T.tu + 0.2, 1.2, Easing.inOut(Easing.cubic));
  const opts: [string, React.ReactNode, number, string][] = [
    ["Unreal", <Brand key="u" icon="si_unrealengine.svg" bg="#0E1128" s={90} />, 38, "#6a7385"],
    ["RAGE", <div key="r" style={{ width: 90, height: 90, borderRadius: 20, background: "#141824", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={img("rage_logo.png")} style={{ width: 80 }} /></div>, 62, ORANGE],
  ];
  return (
    <Pop at={T.tu - 0.2} until={END - 0.12} x={sx + (SW - 680) / 2} y={480} from="up">
      <div style={{ width: 680, borderRadius: 30, background: "rgba(246,247,250,0.98)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", padding: "34px 40px 40px" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#6a7385", letterSpacing: 3 }}>¿CON QUÉ LO HARÍAS TÚ?</div>
        {opts.map(([n, logo, v, c]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 28 }}>
            {logo}
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK }}>{n}</div>
              <div style={{ marginTop: 8, height: 22, borderRadius: 11, background: "#e3e7ee", overflow: "hidden" }}>
                <div style={{ width: `${v * k}%`, height: "100%", background: c, borderRadius: 11 }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["unreal", "unity", "locura", "rage", "20", "c", "milisegundo", "viva", "raro", "grafica", "30", "procesador", "capas", "bullet", "euphoria", "disco", "luz", "rayos", "codigo"].map(norm));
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
  if (i < 0 || t > END - 0.22) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 1250, left: sx, width: SW, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/(\D)\.+$/, "$1").replace(/(\d)\.$/, "$1").replace(/^C\+\+\.?$/, "C++");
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
  if (t < END - 0.15) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0 }}>
      <FollowPhone tIn={END - 0.05} tTap={END + 1.3} top={420} />
    </Abs>
  );
};

export const GpReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.locura, T.raro, T.procesador, T.ojo].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  void typed;
  return (
    <AbsoluteFill style={{ background: "#060912", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <RageScene />
        <YearsScene />
        <CppScene />
        <AliveScene />
        <GpuScene />
        <DfScene />
        <CpuScene />
        <Stack />
        <CapasDetail />
        <ScriptDetail />
        <VmDetail />
        <BulletDetail />
        <EuphoriaDetail />
        <StreamDetail />
        <LightScene />
        <RecapScene />
        <OjoScene />
        <PollScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/gp.wav")} />
    </AbsoluteFill>
  );
};
