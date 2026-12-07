// Vídeo: "Me han llegado 14 pull requests… y no los ha escrito ninguna persona" (Dependabot, 2026-11-03).
// No es una función nueva: el propio repo de Adnan (FinallyLoseWeight) tiene .github/dependabot.yml desde el 14-10-2026.
// Formato "presentador abajo" (plantilla de src/google) con capturas reales de GitHub hechas con Playwright
// (lista de PRs, dependabot.yml, PR #15 y la entrada del changelog del cooldown) y el avatar real de Dependabot.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../dependabot.timing.json";
import envJson from "../dependabot.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const RED = "#FF4D5E";
const GREEN = "#3FB950"; // verde de GitHub
const GOLD = "#F4C04E";
const VIOLET = "#9d8bff";
const INK = "#18122F";
const GHBG = "#0d1117";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/dependabot/${f}`);

// ---------- momentos clave (anclados a la voz) ----------
const T = {
  catorce: A("catorce|14"),
  github: A("github"),
  ninguna: A("ninguna"),
  persona: A("persona"),
  quien: A("quien|quién"),
  tocando: A("tocando"),
  hackeado: A("hackeado"),
  nuevo: A("nuevo"),
  todos: A("todos"),
  autor: A("autor"),
  dependabot: A("dependabot"),
  lunes: A("lunes"),
  hora: A("hora"),
  pero: A("pero"),
  raro: A("raro"),
  nuevo2: A("nuevo", 1),
  compro: A("compro|compró"),
  y2019: A("2019|diecinueve"),
  invite: A("invite|invité"),
  cuenta: A("cuenta"),
  archivito: A("archivito"),
  escondido: A("escondido"),
  vale: A("vale"),
  robot: A("robot"),
  semana: A("semana"),
  piezas: A("piezas"),
  librerias: A("librerias|librerías"),
  otros: A("otros"),
  version: A("version|versión"),
  nueva: A("nueva"),
  escribe: A("escribe"),
  espera: A("espera"),
  dias: A("dias|días"),
  porque: A("por", 1),
  hackean: A("hackean"),
  trampa: A("trampa"),
  esos: A("esos"),
  pillarla: A("pillarla"),
  julio: A("julio"),
  tres: A("tres|3"),
  parches: A("parches"),
  seguridad: A("seguridad"),
  momento: A("momento"),
  spam: A("spam"),
  vacunandose: A("vacunandose|vacunándose"),
  acepta: A("acepta"),
  agrupa: A("agrupa"),
  ti: A("ti"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  // "¿me han hackeado?" y "versión con trampa" tiñen el fondo de rojo un momento
  const alarm = Math.max(
    clamp01((t - T.hackeado + 0.1) / 0.3) * (1 - clamp01((t - T.nuevo + 0.2) / 0.4)),
    clamp01((t - T.trampa + 0.1) / 0.3) * (1 - clamp01((t - T.esos) / 0.6)),
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160b33 0%, #2a1458 30%, #4a1f6e 56%, #8a3a6e 80%, #e0864c 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.4) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      <div style={{ position: "absolute", left: 540 - 800, top: 700 - 800, width: 1600, height: 1600, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,40,70,0.45) 0%, transparent 60%)", opacity: alarm }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 540, filter: "blur(6px)", opacity: 0.55 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const w = 70 + rnd(i + 5) * 90;
          const h = 160 + rnd(i + 11) * 300;
          const x = i * 92 - 20;
          return (
            <div key={i} style={{ position: "absolute", left: x, bottom: 0, width: w, height: h, background: "#24113f" }}>
              {Array.from({ length: 10 }).map((_, j) => (
                <div key={j} style={{ position: "absolute", left: 10 + (j % 3) * (w / 3.4), top: 16 + Math.floor(j / 3) * 34, width: 12, height: 16, background: rnd(i * 13 + j) > 0.45 ? "rgba(255,190,110,0.85)" : "transparent" }} />
              ))}
            </div>
          );
        })}
      </div>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 20,
            top: b.y - b.r - ((t * 10 + b.ph * 40) % 200),
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: i % 3 ? "radial-gradient(circle, rgba(255,210,150,0.3), transparent 70%)" : `radial-gradient(circle, ${K.teal}44, transparent 70%)`,
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + b.ph),
            filter: "blur(2px)",
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.ninguna, g: "shrug" },
  { at: T.quien, g: "explain" },
  { at: T.hackeado, g: "shrug" },
  { at: T.todos, g: "point" },
  { at: T.lunes, g: "explain" },
  { at: T.raro, g: "point" },
  { at: T.invite, g: "shrug" },
  { at: T.archivito, g: "point" },
  { at: T.vale, g: "explain" },
  { at: T.escribe, g: "point" },
  { at: T.espera, g: "shrug" },
  { at: T.hackean, g: "explain" },
  { at: T.julio, g: "point" },
  { at: T.parches, g: "explain" },
  { at: T.spam, g: "cheer" },
  { at: T.acepta, g: "point" },
  { at: T.ti, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.46;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const jump = Math.max(0, Math.sin(clamp01((t - T.raro + 0.05) / 0.45) * Math.PI)) * 60 + Math.max(0, Math.sin(clamp01((t - T.spam + 0.05) / 0.45) * Math.PI)) * 40;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.3], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 230, top: 1600, width: 460, height: 56, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1645 - H, transform: `translateY(${(1 - p) * 200 - jump}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["catorce", "14", "pull", "requests", "persona", "hackeado", "nuevo", "dependabot", "lunes", "raro", "2019", "invite", "invité", "archivito", "robot", "librerias", "librerías", "trampa", "tres", "dias", "días", "seguridad", "momento", "spam", "vacunandose", "vacunándose", "agrupa"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(GitHub|Dependabot|IA)/.test(w.w);
    if (cur.length && (gap > 0.16 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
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
const TopWords: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 300, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w.replace(/[,.:;¿?¡!…]+/g, "")));
        const raw = w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
        const txt = norm(raw) === "ia" ? "IA" : raw;
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 800 : 600,
              fontSize: 62,
              letterSpacing: -1,
              color: said ? CREAM : "rgba(255,248,236,0.4)",
              padding: key ? "0 12px" : 0,
              borderRadius: 10,
              background: key && said ? "rgba(20,211,214,0.2)" : "transparent",
              boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
              textShadow: said ? "0 0 30px rgba(120,200,255,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

// ---------- piezas comunes ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.6 + 0.4 * p})` }}>{children}</Abs>;
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean; size?: number }> = ({ at, x, y, children, color = CREAM, dark, size = 36 }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color: dark ? "#1a0f3a" : color, background: dark ? CREAM : "rgba(20,10,46,0.85)", border: dark ? "none" : `2px solid ${color}88`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const BigNum: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, x, y, children, color = CREAM, size = 120 }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -2, textShadow: `0 0 40px ${color}99, 0 8px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>
  </Pop>
);

// Captura real en ventana oscura tipo GitHub, que flota. crop = parte de la imagen (en px de la captura 1800 px de ancho)
const Shot: React.FC<{
  at: number;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sw: number; // ancho original de la captura
  cx?: number; // recorte: x de inicio en la captura
  cy?: number | ((t: number) => number); // y de inicio (puede animarse)
  cw?: number; // ancho visible de la captura
  rot?: number;
  glow?: string;
  out?: number;
}> = ({ at, src, x, y, w, h, sw, cx = 0, cy = 0, cw, rot = 0, glow, out }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 150, 14);
  if (t < at - 0.05) return null;
  const vis = cw ?? sw - cx;
  const k = w / vis;
  const y0 = typeof cy === "function" ? cy(t) : cy;
  const o = out !== undefined ? 1 - ease(t, out, 0.3) : 1;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + Math.sin(t * 1.4) * 6, width: w, height: h, borderRadius: 26, overflow: "hidden", background: GHBG, border: "5px solid rgba(255,255,255,0.85)", boxShadow: `0 40px 80px rgba(0,0,0,0.55)${glow ? `, 0 0 70px ${glow}` : ""}`, opacity: clamp01(p * 2) * o, transform: `translateY(${(1 - p) * 160}px) rotate(${rot * p}deg) scale(${0.7 + 0.3 * p})` }}>
      <Img src={src} style={{ position: "absolute", left: -cx * k, top: -y0 * k, width: sw * k }} />
    </div>
  );
};

// Logo de Dependabot (avatar real) en chapa
const DBot: React.FC<{ size: number; ring?: string }> = ({ size, ring = "#2f81f7" }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "#fff", border: `${Math.round(size * 0.045)}px solid ${ring}`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 50px ${ring}99`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Img src={ref("dependabot.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);
// Octocat (logo de GitHub) en chapa blanca
const Octo: React.FC<{ size: number; ring?: string }> = ({ size, ring = CREAM }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "#fff", border: `${Math.round(size * 0.045)}px solid ${ring}`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 40px ${ring}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Img src={ref("octocat.svg")} style={{ width: size * 0.7, height: size * 0.7 }} />
  </div>
);

// Icono de pull request (el de GitHub)
const PRIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <path fill={color} d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z" />
  </svg>
);

// Persona (silueta) y escudo
const Person: React.FC<{ size: number; color?: string }> = ({ size, color = CREAM }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="32" r="18" fill={color} stroke={INK} strokeWidth={5} />
    <path d="M18 92 C18 66 32 56 50 56 C68 56 82 66 82 92 Z" fill={color} stroke={INK} strokeWidth={5} />
  </svg>
);
const Shield: React.FC<{ size: number; color?: string; children?: React.ReactNode }> = ({ size, color = K.teal, children }) => (
  <div style={{ position: "relative", width: size, height: size * 1.15 }}>
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 30px ${color})` }}>
      <path d="M50 4 L92 20 V55 C92 82 72 102 50 111 C28 102 8 82 8 55 V20 Z" fill={color} stroke={INK} strokeWidth={6} />
      <path d="M50 14 L82 26 V55 C82 76 67 92 50 100 Z" fill="rgba(255,255,255,0.22)" />
    </svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </div>
);
const Bolt: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M23 2 L7 23 H18 L15 38 L33 15 H22 Z" fill={color} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);
const Check: React.FC<{ size: number; color?: string }> = ({ size, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill={color} stroke={INK} strokeWidth={3} />
    <path d="M11 20 L18 27 L30 13" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Skull: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M20 4 C10 4 5 11 5 18 C5 23 8 26 11 27 V33 H29 V27 C32 26 35 23 35 18 C35 11 30 4 20 4 Z" fill={CREAM} stroke={INK} strokeWidth={2.5} />
    <circle cx="14" cy="18" r="4" fill={INK} />
    <circle cx="26" cy="18" r="4" fill={INK} />
    <path d="M17 33 V29 M23 33 V29" stroke={INK} strokeWidth={2} />
  </svg>
);

// Bloque-librería (pieza de la app)
const Block: React.FC<{ w: number; h: number; color: string; label: string; glow?: number; danger?: number }> = ({ w, h, color, label, glow = 0, danger = 0 }) => (
  <div style={{ width: w, height: h, borderRadius: 18, background: danger > 0.5 ? "linear-gradient(180deg, #ff6b78, #c62a3c)" : `linear-gradient(180deg, ${color}, ${color}aa)`, border: `5px solid ${INK}`, boxShadow: `0 10px 0 rgba(0,0,0,0.35)${glow > 0 ? `, 0 0 ${50 * glow}px ${GREEN}` : ""}${danger > 0 ? `, 0 0 ${60 * danger}px ${RED}` : ""}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: MONO, fontWeight: 800, fontSize: h * 0.34, color: INK }}>
    {label}
  </div>
);

// ---------- escenas ----------
// 1. Gancho: la lista real de PRs cae; contador 14; "ninguna persona"
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cnt = Math.min(14, Math.floor(clamp01((t - 0.2) / (T.catorce + 0.6 - 0.2)) * 14));
  const noP = sp(T.ninguna - 0.05, 180, 12);
  return (
    <AbsoluteFill>
      <Shot at={0.05} src={ref("prs.png")} x={540} y={760} w={900} h={640} sw={1800} cx={0} cy={(tt) => 150 + 520 * ease(tt, 0.3, 3.6, Easing.inOut(Easing.cubic))} cw={900} rot={-2} glow={`${GREEN}55`} />
      <Abs style={{ left: 820, top: 400, transform: `scale(${sp(0.1, 180, 12)}) rotate(8deg)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: GHBG, border: `4px solid ${GREEN}`, borderRadius: 60, padding: "10px 28px 10px 18px", boxShadow: `0 0 40px ${GREEN}88, 0 14px 30px rgba(0,0,0,0.5)` }}>
          <PRIcon size={60} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: CREAM, minWidth: 90, textAlign: "center" }}>{cnt}</div>
        </div>
      </Abs>
      <Burst at={T.catorce} x={900} y={450} color={GREEN} r={300} />
      <Abs style={{ left: 120, top: 980, opacity: clamp01(noP * 2), transform: `scale(${0.6 + 0.4 * noP})` }}>
        <div style={{ position: "relative", width: 230, height: 230, borderRadius: "50%", background: "rgba(20,10,46,0.85)", border: `5px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 50px ${RED}88` }}>
          <Person size={160} />
          <svg width={230} height={230} viewBox="0 0 230 230" style={{ position: "absolute", inset: -5 }}>
            <path d="M40 40 L190 190" stroke={RED} strokeWidth={18} strokeLinecap="round" strokeDasharray={220} strokeDashoffset={220 * (1 - ease(t, T.persona - 0.1, 0.3))} />
          </svg>
        </div>
      </Abs>
    </AbsoluteFill>
  );
};

// 2. ¿Quién me toca el código? código que cambia solo → ¿hackeo? → ¿algo nuevo de GitHub?
const CODE = [
  ["react", "19.3.0", "19.3.1"],
  ["vite", "8.3.4", "8.3.5"],
  ["eslint", "10.12.0", "10.13.0"],
  ["firebase", "0.16.2", "0.16.4"],
  ["vitest", "5.0.4", "5.0.5"],
];
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.quien - 0.2, 150, 14);
  const glitch = t > T.hackeado && t < T.hackeado + 0.5 ? Math.sin(t * 120) * 10 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch}px)` }}>
      <div style={{ position: "absolute", left: 140, top: 520, width: 800, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 160}px) rotate(${(1 - p) * 4}deg)` }}>
        <div style={{ borderRadius: 28, overflow: "hidden", background: GHBG, border: "5px solid rgba(255,255,255,0.85)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)" }}>
          <div style={{ height: 64, background: "#161b22", display: "flex", alignItems: "center", gap: 12, padding: "0 24px", fontFamily: MONO, fontSize: 26, color: "#8b949e" }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
            ))}
            <span style={{ marginLeft: 14 }}>package.json</span>
          </div>
          <div style={{ padding: "22px 30px" }}>
            {CODE.map(([n, a, b], i) => {
              const at = T.tocando + 0.1 + i * 0.28;
              const ch = ease(t, at, 0.25);
              return (
                <div key={n} style={{ fontFamily: MONO, fontSize: 34, lineHeight: "62px", color: "#c9d1d9", background: ch > 0.5 ? `rgba(63,185,80,${0.22 * ch})` : "transparent", borderRadius: 8, padding: "0 10px", whiteSpace: "nowrap" }}>
                  <span style={{ color: "#7ee787" }}>"{n}"</span>: <span style={{ color: ch > 0.5 ? "#7ee787" : "#a5d6ff" }}>"^{ch > 0.5 ? b : a}"</span>
                  {ch > 0.5 ? <span style={{ color: GREEN, fontWeight: 800 }}> +</span> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/* cursor fantasma */}
      <Abs style={{ left: 640 + Math.sin(t * 3) * 120, top: 700 + clamp01((t - T.tocando) / 1.6) * 280, opacity: ease(t, T.tocando - 0.1, 0.3) * (1 - ease(t, T.hackeado - 0.2, 0.2)) }}>
        <svg width={70} height={70} viewBox="0 0 40 40" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))", opacity: 0.8 }}>
          <path d="M6 3 L6 32 L13 25 L18 37 L23 35 L18 23 L28 23 Z" fill="rgba(255,255,255,0.75)" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </svg>
      </Abs>
      <Pop at={T.hackeado - 0.15} style={{ left: 300, top: 1160, transform: "translate(-50%,-50%) rotate(-6deg)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", background: RED, borderRadius: 16, padding: "12px 28px", boxShadow: `0 0 50px ${RED}, 0 12px 30px rgba(0,0,0,0.4)`, letterSpacing: 2, transform: `translateX(${glitch * 1.5}px)` }}>¿HACKEO?</div>
      </Pop>
      <Pop at={T.nuevo - 0.1} style={{ left: 800, top: 1150, transform: "translate(-50%,-50%) rotate(5deg)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: CREAM, borderRadius: 50, padding: "10px 26px 10px 12px", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>
          <Img src={ref("octocat.svg")} style={{ width: 60, height: 60 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK }}>¿nuevo?</div>
        </div>
      </Pop>
      <Sparks at={T.nuevo} x={800} y={1150} color={GOLD} n={12} dist={260} />
    </AbsoluteFill>
  );
};

// 3. Todos tienen el mismo autor: Dependabot. Y llegan los lunes a primera hora.
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const bot = sp(T.dependabot - 0.15, 170, 11);
  const toCal = ease(t, T.lunes - 0.3, 0.35);
  const cal = sp(T.lunes - 0.2, 170, 12);
  return (
    <AbsoluteFill>
      {/* filas de "autor" que convergen en el avatar */}
      <div style={{ position: "absolute", left: 120, top: 520, width: 840, opacity: 1 - toCal * 0.85, transform: `translateY(${-toCal * 60}px) scale(${1 - 0.15 * toCal})` }}>
        {[0, 1, 2, 3].map((i) => {
          const g = sp(T.todos - 0.1 + i * 0.12, 160, 14);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 92, marginBottom: 14, borderRadius: 20, background: GHBG, border: "3px solid #30363d", padding: "0 22px", opacity: clamp01(g * 2), transform: `translateX(${(1 - g) * 300}px)` }}>
              <PRIcon size={40} />
              <div style={{ height: 18, width: 300 - i * 30, borderRadius: 9, background: "#c9d1d9", opacity: 0.8 }} />
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#8b949e" }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: t > T.autor ? `0 0 0 4px ${K.teal}` : "none" }}>
                  <Img src={ref("dependabot.png")} style={{ width: "100%", height: "100%" }} />
                </div>
                dependabot[bot]
              </div>
            </div>
          );
        })}
      </div>
      <Abs style={{ left: 540 - 160, top: 900 - toCal * 340, transform: `scale(${(0.4 + 0.6 * bot) * (1 - 0.35 * toCal)})`, opacity: clamp01(bot * 2) }}>
        <DBot size={320} />
        <div style={{ position: "absolute", right: -30, bottom: 10, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#8b949e", background: GHBG, border: "3px solid #30363d", borderRadius: 30, padding: "4px 16px" }}>Bot</div>
      </Abs>
      <Burst at={T.dependabot} x={540} y={1060} color="#2f81f7" r={380} />
      {/* calendario lunes 06:00 */}
      <div style={{ position: "absolute", left: 540 - 210, top: 780, width: 420, opacity: toCal, transform: `scale(${0.6 + 0.4 * cal}) rotate(${(1 - cal) * -10}deg)` }}>
        <div style={{ borderRadius: 34, overflow: "hidden", background: CREAM, boxShadow: "0 40px 80px rgba(0,0,0,0.5)", border: `6px solid ${INK}` }}>
          <div style={{ background: "#2f81f7", padding: "16px 0", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", letterSpacing: 4 }}>LUNES</div>
          <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 130, color: INK, lineHeight: 1.4 }}>06:00</div>
        </div>
      </div>
      <Abs style={{ left: 760, top: 760, opacity: ease(t, T.hora - 0.2, 0.3), transform: `rotate(${Math.sin(t * 20) * 10}deg)` }}>
        <svg width={130} height={130} viewBox="0 0 60 60">
          <circle cx="30" cy="33" r="20" fill={GOLD} stroke={INK} strokeWidth={4} />
          <circle cx="16" cy="12" r="7" fill={GOLD} stroke={INK} strokeWidth={3} />
          <circle cx="44" cy="12" r="7" fill={GOLD} stroke={INK} strokeWidth={3} />
          <path d="M30 33 V22 M30 33 L38 37" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </svg>
      </Abs>
    </AbsoluteFill>
  );
};

// 4. Re-gancho: no es nuevo (GitHub lo compró en 2019) y lo invité yo con un archivito: dependabot.yml real
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const shake = t > T.raro && t < T.raro + 0.5 ? Math.sin(t * 80) * 16 * (1 - (t - T.raro) / 0.5) : 0;
  const toFile = ease(t, T.invite - 0.25, 0.35);
  const join = sp(T.raro + 0.2, 140, 13);
  const noNew = sp(T.nuevo2 - 0.15, 170, 12);
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Burst at={T.raro} x={540} y={800} color={GOLD} r={460} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toFile, transform: `scale(${1 - 0.2 * toFile})` }}>
        <Pop at={T.nuevo2 - 0.15} style={{ left: 540, top: 520, transform: "translate(-50%,-50%) rotate(-3deg)" }}>
          <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: CREAM, background: "rgba(20,10,46,0.85)", border: `3px solid ${RED}`, borderRadius: 18, padding: "8px 30px" }}>
            NUEVO
            <div style={{ position: "absolute", left: 14, right: 14, top: "50%", height: 9, borderRadius: 5, background: RED, transform: `scaleX(${ease(t, T.nuevo2 + 0.1, 0.3) * noNew})`, transformOrigin: "left" }} />
          </div>
        </Pop>
        <Abs style={{ left: 110 + (1 - join) * -300, top: 640 }}>
          <Octo size={290} />
        </Abs>
        <Abs style={{ left: 680 + (1 - join) * 300, top: 640 }}>
          <DBot size={290} />
        </Abs>
        <div style={{ position: "absolute", left: 540 - 50, top: 720, fontFamily: SANS, fontWeight: 900, fontSize: 110, color: GOLD, textShadow: `0 0 30px ${GOLD}, 0 8px 0 ${INK}`, opacity: clamp01(join * 2), transform: `scale(${join})` }}>+</div>
        <BigNum at={T.y2019 - 0.1} x={540} y={1110} color={GOLD} size={150}>
          2019
        </BigNum>
      </div>
      {/* el archivito real */}
      <Shot at={T.invite - 0.15} src={ref("yml.png")} x={540} y={790} w={880} h={640} sw={1800} cx={0} cy={(tt) => 150 + 220 * ease(tt, T.archivito, 1.6, Easing.inOut(Easing.cubic))} cw={1000} rot={2} glow={`${K.teal}66`} />
      <Pop at={T.archivito - 0.05} style={{ left: 540, top: 470, transform: "translate(-50%,-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 800, fontSize: 42, color: INK, background: CREAM, borderRadius: 18, padding: "10px 26px", boxShadow: `0 0 40px ${K.teal}88, 0 12px 30px rgba(0,0,0,0.45)` }}>
          <svg width={40} height={46} viewBox="0 0 20 24">
            <path d="M2 1 H13 L18 6 V23 H2 Z" fill="#fff" stroke={INK} strokeWidth={2} />
            <path d="M13 1 V6 H18" fill="none" stroke={INK} strokeWidth={2} />
          </svg>
          dependabot.yml
        </div>
      </Pop>
      <Pop at={T.escondido - 0.05} style={{ left: 820, top: 1110, transform: "translate(-50%,-50%) rotate(6deg)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", background: "#2f81f7", borderRadius: 12, padding: "8px 18px", letterSpacing: 2 }}>.github/</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 5. ¿Qué hace? Tu app es una torre de librerías; sale versión nueva y él escribe el cambio (PR real #15)
const LIBS = [
  { l: "react", c: "#61dafb" },
  { l: "vite", c: "#b18cff" },
  { l: "firebase", c: "#ffca28" },
  { l: "eslint", c: "#8f9cff" },
];
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const toPR = ease(t, T.escribe - 0.25, 0.35);
  const up = ease(t, T.nueva - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toPR, transform: `scale(${1 - 0.15 * toPR})` }}>
        {/* la app (ventana) encima de la torre de piezas */}
        <Pop at={T.piezas - 0.15} style={{ left: 540 - 150, top: 470 }}>
          <div style={{ width: 300, height: 120, borderRadius: 24, background: `linear-gradient(180deg, ${K.teal}, #0a8f99)`, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, boxShadow: "0 12px 0 rgba(0,0,0,0.35)" }}>tu app</div>
        </Pop>
        {LIBS.map((b, i) => {
          const g = sp(T.librerias - 0.2 + i * 0.13, 170, 12);
          const isUp = i === 1;
          const swap = isUp ? up : 0;
          return (
            <div key={b.l} style={{ position: "absolute", left: 540 - 230 + (i % 2) * 20 - 10, top: 620 + i * 120, opacity: clamp01(g * 2), transform: `translateY(${(1 - g) * -200}px) translateX(${isUp ? swap * 0 : 0}px)` }}>
              <Block w={460} h={100} color={b.c} label={`${b.l} ${isUp ? (swap > 0.5 ? "8.3.5" : "8.3.4") : ""}`} glow={isUp ? swap : 0} />
            </div>
          );
        })}
        <Label at={T.otros - 0.1} x={850} y={830} color={GOLD} size={34}>
          de otros
        </Label>
        <Pop at={T.version - 0.1} style={{ left: 160, top: 760, transform: "translate(-50%,-50%)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: INK, background: GREEN, borderRadius: 30, padding: "8px 20px", border: `4px solid ${INK}` }}>NUEVA</div>
        </Pop>
        <Sparks at={T.nueva} x={540} y={790} color={GREEN} n={14} dist={300} />
      </div>
      {/* el PR real que escribe él solo */}
      <Shot at={T.escribe - 0.15} src={ref("pr15.png")} x={540} y={790} w={880} h={660} sw={1800} cx={0} cy={(tt) => 150 + 200 * ease(tt, T.escribe + 0.4, 1.4, Easing.inOut(Easing.cubic))} cw={950} rot={-2} glow={`${GREEN}66`} />
      <Abs style={{ left: 820, top: 1080, transform: `scale(${sp(T.escribe + 0.3, 180, 12)}) rotate(-8deg)` }}>
        <DBot size={150} />
      </Abs>
    </AbsoluteFill>
  );
};

// 6. Pero espera unos días. ¿Por qué? Porque a veces hackean una librería: versión con trampa. Esos días dan tiempo a pillarla.
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const glass = sp(T.espera - 0.15, 160, 13);
  const sand = clamp01((t - T.espera) / 6);
  const evil = sp(T.hackean - 0.1, 170, 11);
  const caught = sp(T.pillarla - 0.25, 170, 11);
  const shake = t > T.trampa && t < T.trampa + 0.45 ? Math.sin(t * 90) * 12 * (1 - (t - T.trampa) / 0.45) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      {/* reloj de arena */}
      <Abs style={{ left: 120, top: 520, transform: `scale(${glass}) rotate(${Math.sin(t * 2) * 4}deg)`, opacity: clamp01(glass * 2) }}>
        <svg width={220} height={300} viewBox="0 0 100 140">
          <rect x="8" y="2" width="84" height="12" rx="5" fill="#c99a5a" stroke={INK} strokeWidth={4} />
          <rect x="8" y="126" width="84" height="12" rx="5" fill="#c99a5a" stroke={INK} strokeWidth={4} />
          <path d="M18 14 C18 50 46 56 46 70 C46 84 18 90 18 126 H82 C82 90 54 84 54 70 C54 56 82 50 82 14 Z" fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={4} />
          <path d={`M${26 + sand * 18} ${22 + sand * 40} H${74 - sand * 18} C70 50 54 58 50 68 C46 58 30 50 ${26 + sand * 18} ${22 + sand * 40} Z`} fill={GOLD} />
          <path d={`M22 124 C${30 + (1 - sand) * 20} ${124 - sand * 40} ${70 - (1 - sand) * 20} ${124 - sand * 40} 78 124 Z`} fill={GOLD} />
          <line x1="50" y1="70" x2="50" y2="122" stroke={GOLD} strokeWidth={3} />
        </svg>
      </Abs>
      <Label at={T.dias - 0.1} x={230} y={880} color={GOLD}>
        unos días
      </Label>
      <BigNum at={T.porque - 0.1} x={760} y={600} color={GOLD} size={200}>
        ?
      </BigNum>
      {/* librería con trampa */}
      <Abs style={{ left: 470, top: 780, opacity: clamp01(evil * 2), transform: `translateY(${(1 - evil) * -200}px) rotate(${-4 + Math.sin(t * 5) * 2}deg)` }}>
        <div style={{ position: "relative" }}>
          <Block w={460} h={120} color="#b18cff" label="v9.9.9" danger={ease(t, T.trampa - 0.1, 0.3)} />
          <Abs style={{ left: -50, top: -50, opacity: ease(t, T.trampa - 0.1, 0.3), transform: `scale(${sp(T.trampa - 0.1, 200, 10)})` }}>
            <Skull size={110} />
          </Abs>
        </div>
      </Abs>
      {/* lupa que la pilla */}
      <Abs style={{ left: 640 + (1 - caught) * 300, top: 900 - (1 - caught) * 200, opacity: clamp01(caught * 2) }}>
        <svg width={220} height={220} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.5))" }}>
          <circle cx="40" cy="40" r="28" fill="rgba(20,211,214,0.25)" stroke={INK} strokeWidth={8} />
          <circle cx="40" cy="40" r="28" fill="none" stroke={CREAM} strokeWidth={3} />
          <path d="M61 61 L90 90" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M61 61 L90 90" stroke="#c99a5a" strokeWidth={8} strokeLinecap="round" />
        </svg>
      </Abs>
      <Pop at={T.pillarla - 0.05} style={{ left: 380, top: 1110, transform: "translate(-50%,-50%) rotate(-5deg)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", background: RED, borderRadius: 14, padding: "8px 24px", letterSpacing: 3, boxShadow: `0 0 40px ${RED}` }}>PILLADA</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 7. Desde julio, 3 días por defecto (changelog real). Los parches de seguridad, al momento.
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const toSec = ease(t, T.parches - 0.25, 0.35);
  const sh = sp(T.seguridad - 0.15, 180, 11);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toSec, transform: `scale(${1 - 0.15 * toSec})` }}>
        <Shot at={T.julio - 0.2} src={ref("cooldown.png")} x={540} y={700} w={860} h={520} sw={1800} cx={0} cy={150} cw={1800} rot={-2} glow="rgba(47,129,247,0.5)" />
        <BigNum at={T.tres - 0.1} x={540} y={1080} color={GOLD} size={170}>
          3 días
        </BigNum>
        <Burst at={T.tres} x={540} y={1080} color={GOLD} r={360} />
      </div>
      <Abs style={{ left: 540 - 160, top: 520, opacity: clamp01(sh * 2), transform: `scale(${sh})` }}>
        <Shield size={320} color={GREEN}>
          <Bolt size={170} />
        </Shield>
      </Abs>
      <Label at={T.seguridad} x={540} y={1000} color={GREEN} size={44}>
        seguridad
      </Label>
      <Pop at={T.momento - 0.1} style={{ left: 540, top: 1110, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: INK, background: GOLD, borderRadius: 18, padding: "6px 30px", border: `5px solid ${INK}`, transform: "rotate(-3deg)" }}>¡YA!</div>
      </Pop>
      <Sparks at={T.momento} x={540} y={700} color={GOLD} n={16} />
    </AbsoluteFill>
  );
};

// 8. No es spam: tu app vacunándose sola. Acepta los de seguridad y agrupa el resto.
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const app = sp(T.spam - 0.2, 160, 13);
  const vac = ease(t, T.vacunandose - 0.1, 0.6);
  const toTips = ease(t, T.acepta - 0.3, 0.35);
  const grp = ease(t, T.agrupa, 0.7, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toTips, transform: `scale(${1 - 0.15 * toTips})` }}>
        <Pop at={T.spam - 0.1} style={{ left: 760, top: 520, transform: "translate(-50%,-50%) rotate(6deg)" }}>
          <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM, background: "rgba(20,10,46,0.85)", border: `3px solid ${RED}`, borderRadius: 18, padding: "6px 26px" }}>
            SPAM
            <div style={{ position: "absolute", left: 10, right: 10, top: "50%", height: 9, borderRadius: 5, background: RED, transform: `scaleX(${ease(t, T.spam + 0.2, 0.3)})`, transformOrigin: "left" }} />
          </div>
        </Pop>
        <Abs style={{ left: 540 - 200, top: 640, opacity: clamp01(app * 2), transform: `scale(${0.6 + 0.4 * app})` }}>
          <div style={{ position: "relative", width: 400, height: 400 }}>
            <div style={{ position: "absolute", left: 50, top: 60, width: 300, height: 300, borderRadius: 60, background: `linear-gradient(160deg, ${K.teal}, #0a8f99)`, border: `6px solid ${INK}`, boxShadow: `0 0 ${80 * vac}px ${GREEN}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: INK }}>app</div>
            {/* escudo que la envuelve */}
            <svg width={400} height={460} viewBox="0 0 100 115" style={{ position: "absolute", left: 0, top: -20, opacity: vac, transform: `scale(${0.8 + 0.2 * vac})` }}>
              <path d="M50 4 L92 20 V55 C92 82 72 102 50 111 C28 102 8 82 8 55 V20 Z" fill="none" stroke={GREEN} strokeWidth={4} strokeDasharray="6 4" style={{ filter: `drop-shadow(0 0 8px ${GREEN})` }} />
            </svg>
          </div>
        </Abs>
        {/* jeringuilla */}
        <Abs style={{ left: 760 - vac * 120, top: 760 - vac * 30, opacity: ease(t, T.vacunandose - 0.3, 0.2) * (1 - ease(t, T.vacunandose + 0.9, 0.3)), transform: "rotate(-30deg)" }}>
          <svg width={240} height={80} viewBox="0 0 120 40">
            <rect x="20" y="10" width="70" height="20" rx="4" fill="rgba(255,255,255,0.85)" stroke={INK} strokeWidth={3} />
            <rect x="24" y="13" width={60 * (1 - vac)} height="14" fill={GREEN} />
            <path d="M90 14 H104 V26 H90" fill="#c9d1d9" stroke={INK} strokeWidth={3} />
            <path d="M104 20 H118" stroke={INK} strokeWidth={3} />
            <path d="M2 20 H20 M6 10 V30" stroke={INK} strokeWidth={4} />
          </svg>
        </Abs>
      </div>
      {/* consejos: acepta seguridad / agrupa el resto */}
      <div style={{ position: "absolute", left: 130, top: 560, width: 820, opacity: toTips }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, height: 150, borderRadius: 30, background: "rgba(14,8,34,0.85)", border: `4px solid ${GREEN}`, padding: "0 30px", boxShadow: `0 0 40px ${GREEN}55`, transform: `scale(${sp(T.acepta - 0.1, 170, 13)})` }}>
          <Shield size={80} color={GREEN}>
            <Bolt size={44} />
          </Shield>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM }}>seguridad</div>
          <div style={{ marginLeft: "auto" }}>
            <Check size={84} />
          </div>
        </div>
        <div style={{ position: "relative", marginTop: 40, height: 330, borderRadius: 30, background: "rgba(14,8,34,0.85)", border: `4px solid ${VIOLET}`, boxShadow: `0 0 40px ${VIOLET}55`, opacity: ease(t, T.agrupa - 0.3, 0.3) }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const fx = 60 + (i % 3) * 250;
            const fy = 40 + Math.floor(i / 3) * 140;
            const tx = 160 + i * 18;
            const ty = 110 + i * 10;
            return (
              <div key={i} style={{ position: "absolute", left: fx + (tx - fx) * grp, top: fy + (ty - fy) * grp, display: "flex", alignItems: "center", gap: 12, width: 210, height: 100, borderRadius: 18, background: GHBG, border: "3px solid #30363d", padding: "0 16px", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>
                <PRIcon size={44} color={i === 5 ? GREEN : "#8b949e"} />
                <div style={{ height: 14, width: 100, borderRadius: 7, background: "#c9d1d9", opacity: 0.7 }} />
              </div>
            );
          })}
          <Abs style={{ right: 40, top: 100, opacity: ease(t, T.agrupa + 0.6, 0.3), transform: `scale(${sp(T.agrupa + 0.6, 200, 11)})` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: CREAM, background: VIOLET, borderRadius: 24, padding: "4px 26px", border: `5px solid ${INK}` }}>×1</div>
          </Abs>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 9. ¿A ti también te han llegado? (comenta) → Sígueme
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <AbsoluteFill>
      <Abs style={{ left: 540 - 160, top: 560, transform: `scale(${sp(T.ti - 0.2, 170, 12)})` }}>
        <DBot size={320} />
      </Abs>
      <Abs style={{ left: 760, top: 560, transform: `scale(${sp(T.ti, 200, 10)}) rotate(10deg)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: GHBG, border: `4px solid ${GREEN}`, borderRadius: 50, padding: "8px 22px 8px 14px" }}>
          <PRIcon size={44} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM }}>?</div>
        </div>
      </Abs>
      <Pop at={T.ti + 0.3} style={{ left: 540, top: 1030, transform: "translate(-50%,-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#1a0f3a", background: CREAM, borderRadius: 40, padding: "12px 30px", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
          <svg width={40} height={40} viewBox="0 0 40 40">
            <path d="M6 8 H34 V28 H18 L10 35 V28 H6 Z" fill="#1a0f3a" />
          </svg>
          comenta
        </div>
      </Pop>
      {t < T.ti + 0.1 ? null : <Sparks at={T.ti} x={540} y={720} color={CREAM} n={12} />}
    </AbsoluteFill>
  );
};

const S10: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.62)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 0.75} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.quien - 0.3 },
  { C: S3, from: T.todos - 0.3 },
  { C: S4, from: T.pero - 0.25 },
  { C: S5, from: T.vale - 0.25 },
  { C: S6, from: T.espera - 0.3 },
  { C: S7, from: A("desde") - 0.25 },
  { C: S8, from: T.spam - 0.35 },
  { C: S9, from: T.ti - 0.35 },
  { C: S10, from: T.sigueme - 0.25 },
];

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.025 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const SCENE_STARTS = SCENES.map((s) => s.from);
export const CUES = T;
export const TAIL = 1.3;

export const DependabotReel: React.FC = () => {
  const { t } = useT();
  const end = DURATION + TAIL;
  const fade = Math.min(clamp01(t / 0.2), clamp01((end - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#160b33" }}>
      <DuskBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1675, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(10,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/dependabot.wav")} />
    </AbsoluteFill>
  );
};
