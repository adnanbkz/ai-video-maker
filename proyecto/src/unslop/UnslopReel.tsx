// Reel "unslop-anything: el comando gratis que le quita a tu app la cara de IA" (2026-12-04). Voz de Adnan.
// Formato Nemotron + estilo firewall. Material REAL: README de github.com/erkamyaman/unslop-anything (capturas de la
// página del repo e imágenes docs/before-after.png, docs/examples/quizhub.png, docs/examples/plant.png) y la página de
// github.com/erkamyaman/rust-anything. Mini-UIs propias solo para la terminal y el botón que se mueve.
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../unslop.timing.json";
import envJson from "../unslop.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.6;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const SANS = "Montserrat, sans-serif";
const UI = "Inter, sans-serif";
const MONO = "'JetBrains Mono', monospace";
const OR = "#E2862A"; // naranja de unslop-anything (badges del README)
const PUR = "#A855F7"; // morado "cara de IA"
const TEAL = "#14D3D6";
const YEL = "#FFD84A";
const RED = "#FF4D5E";
const GRN = "#3DDC84";
const INK = "#0B0E14";

const T = {
  gratis: A("gratis"),
  quita: A("quita"),
  cara0: A("cara", 0),
  se0: A("se", 0),
  unslop0: A("unslop-anything", 0),
  es0: A("es", 0),
  skill0: A("skill", 0),
  claude: A("claude"),
  codex: A("codex"),
  cursor: A("cursor"),
  gemini: A("gemini"),
  le1: A("le", 1),
  revisa: A("revisa"),
  nota0: A("nota", 0),
  n24: A("24"),
  y0: A("hecho") - 0.26,
  mismo: A("mismo"),
  rust: A("rust-anything"),
  n13: A("13.000"),
  estrellas: A("estrellas"),
  que0: A("tener") - 0.2,
  tener: A("tener"),
  visto: A("visto"),
  lo0: A("lo", 1),
  degradado0: A("degradado", 0),
  tarjetas0: A("tarjetas", 0),
  emojis: A("emojis"),
  cifras: A("cifras"),
  medido: A("medido"),
  pero: A("pero"),
  fijate: A("fíjate"),
  creador: A("creador"),
  millones: A("millones"),
  resenas: A("reseñas"),
  cuantas: A("cuántas"),
  degradado1: A("degradado", 1),
  una: A("una", 2),
  pedir: A("pedir"),
  volvieran: A("volvieran"),
  vale: A("vale"),
  queja: A("queja"),
  gente: A("gente"),
  de_algo: A("algo") - 0.14,
  algo: A("algo"),
  anuncios: A("anuncios"),
  de_le: A("cambiado") - 0.38,
  cambiado: A("cambiado"),
  boton: A("botón"),
  sabe: A("sabe"),
  por: A("por"),
  primero: A("primero"),
  bonito: A("bonito"),
  despues: A("después"),
  la_probaron: A("probaron") - 0.12,
  real: A("real"),
  nota1: A("nota", 1),
  n10: A("10"),
  n18: A("18"),
  pantalla: A("pantalla"),
  y_esa: A("esa") - 0.12,
  n39: A("39"),
  cero: A("cero"),
  como: A("cómo"),
  abres: A("abres"),
  terminal: A("terminal"),
  escribes: A("escribes"),
  npx: A("npx"),
  unslop1: A("unslop-anything", 1),
  dices1: A("dices", 1),
  agente: A("agente"),
  revise: A("revise"),
  la_tuya: A("tuya") - 0.1,
  pruebalo: A("pruébalo"),
  sigueme: A("sígueme"),
};

export const CUTS = {
  s1: 0,
  s2: T.se0 - 0.08,
  s3: T.es0 - 0.08,
  s4: T.le1 - 0.08,
  s5: T.y0 - 0.08,
  s6: T.que0 - 0.08,
  s7: T.degradado0 - 0.3,
  s7b: T.emojis - 0.12,
  s8: T.pero - 0.08,
  s9: T.cuantas - 0.08,
  s10: T.vale - 0.08,
  s11: T.de_algo - 0.06,
  s11b: T.de_le - 0.06,
  s12: T.por - 0.08,
  s13: T.la_probaron - 0.08,
  s14: T.y_esa - 0.06,
  s15: T.como - 0.08,
  s16: T.abres - 0.08,
  s17: T.unslop1 + 0.6,
  s18: T.la_tuya - 0.08,
  s19: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`unslop/${f}`);

const useWin = (from: number, to: number) => {
  const { t } = useT();
  const sp = useSp();
  const pin = sp(from, 210, 15);
  const pout = ease(t, to - 0.14, 0.14, Easing.in(Easing.cubic));
  return { on: t >= from - 0.02 && t < to + 0.02, pin, pout, t };
};

// ---------- fondo por bloque ----------
const BGS: { at: number; a: string; b: string; c: string }[] = [
  { at: 0, a: "#14061f", b: "#4a1670", c: "#A855F766" },
  { at: CUTS.s2, a: "#1c1005", b: "#6a3a10", c: "#E2862A55" },
  { at: CUTS.s4, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s5, a: "#1c0a05", b: "#7a2e10", c: "#FF7A3055" },
  { at: CUTS.s6, a: "#14061f", b: "#4a1670", c: "#A855F766" },
  { at: CUTS.s8, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s10, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s12, a: "#0b1a05", b: "#1f5a1a", c: "#3DDC8455" },
  { at: CUTS.s15, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
  { at: CUTS.s18, a: "#14061f", b: "#4a1670", c: "#A855F766" },
  { at: CUTS.s19, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
];
const Background: React.FC = () => {
  const { t } = useT();
  let i = 0;
  BGS.forEach((b, k) => { if (t >= b.at) i = k; });
  const cur = BGS[i];
  const prev = BGS[Math.max(0, i - 1)];
  const p = ease(t, cur.at, 0.35);
  const layer = (b: typeof cur, o: number) => (
    <AbsoluteFill style={{ opacity: o, background: `radial-gradient(120% 80% at ${50 + Math.sin(t * 0.4) * 20}% ${30 + Math.cos(t * 0.3) * 10}%, ${b.b}, ${b.a} 70%)` }}>
      <div style={{ position: "absolute", left: 140 + Math.sin(t * 0.7) * 120, top: 300 + Math.cos(t * 0.5) * 160, width: 900, height: 900, borderRadius: "50%", background: b.c, filter: "blur(140px)" }} />
      <div style={{ position: "absolute", left: -200 + Math.cos(t * 0.6) * 100, top: 1200 + Math.sin(t * 0.45) * 120, width: 800, height: 800, borderRadius: "50%", background: b.c, filter: "blur(160px)" }} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: INK }}>
      {layer(prev, 1 - p)}
      {layer(cur, p)}
      <AbsoluteFill style={{ opacity: 0.18, backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 1.5px, transparent 1.6px)", backgroundSize: "44px 44px", backgroundPosition: `0 ${(t * 30) % 44}px`, maskImage: "linear-gradient(180deg, transparent, black 30%, black 70%, transparent)" }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.22, mixBlendMode: "overlay", backgroundPosition: `${(Math.floor(t * 24) * 37) % 240}px ${(Math.floor(t * 24) * 91) % 240}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.65))" }} />
    </AbsoluteFill>
  );
};

// ---------- navegador con captura real, zoom a un foco y resaltados ----------
type Focus = { at: number; x: number; y: number; z: number };
type HL = { at: number; x: number; y: number; w: number; h: number; color?: string; until?: number };
const Browser: React.FC<{
  src: string; url: string; from: number; to: number; x?: number; y?: number; w?: number; h?: number;
  imgW?: number; focus?: Focus[]; hl?: HL[]; rot?: number; dark?: boolean; enterFrom?: "bottom" | "left" | "right" | "zoom";
  children?: React.ReactNode;
}> = ({ src, url, from, to, x = 60, y = 290, w = 960, h = 820, imgW = 1080, focus = [], hl = [], rot = 0, dark, enterFrom = "bottom", children }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const bodyH = h - 96;
  const k = w / imgW;
  let f: Focus = focus[0] ?? { at: from, x: imgW / 2, y: (bodyH / k) / 2, z: 1 };
  for (let i = 1; i < focus.length; i++) {
    const p = ease(t, focus[i].at, 0.55, Easing.inOut(Easing.cubic));
    if (p > 0) f = { at: 0, x: f.x + (focus[i].x - f.x) * p, y: f.y + (focus[i].y - f.y) * p, z: f.z + (focus[i].z - f.z) * p };
  }
  const z = f.z * (1 + (t - from) * 0.012);
  const sc = k * z;
  let tx = w / 2 - f.x * sc;
  let ty = bodyH / 2 - f.y * sc;
  tx = Math.min(0, Math.max(w - imgW * sc, tx));
  ty = Math.min(0, ty);
  const enter =
    enterFrom === "left" ? `translateX(${(1 - pin) * -1100}px)` :
    enterFrom === "right" ? `translateX(${(1 - pin) * 1100}px)` :
    enterFrom === "zoom" ? `scale(${0.4 + 0.6 * pin})` :
    `translateY(${(1 - pin) * 900}px)`;
  return (
    <Abs style={{ left: x, top: y, width: w, height: h, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enter} rotate(${rot}deg) scale(${1 - pout * 0.08})`, transformOrigin: "50% 50%" }}>
      <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", background: dark ? "#161a20" : "#fff", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.12)" }}>
        <div style={{ height: 96, background: "#202124", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 22px", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
            <div style={{ marginLeft: 18, display: "flex", alignItems: "center", gap: 12, flex: 1, height: 44, borderRadius: 22, background: "#35363a", padding: "0 20px", fontFamily: UI, fontWeight: 500, fontSize: 24, color: "#e8eaed", whiteSpace: "nowrap", overflow: "hidden" }}>
              <svg width="18" height="20" viewBox="0 0 24 24"><path fill="#9aa0a6" d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 9V6a3 3 0 1 1 6 0v4z" /></svg>
              {url}
            </div>
          </div>
        </div>
        <div style={{ position: "relative", width: w, height: bodyH, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
            <Img src={S(src)} style={{ width: imgW, display: "block" }} />
            {hl.map((r, i) => {
              const p = ease(t, r.at, 0.35);
              if (p <= 0 || (r.until !== undefined && t > r.until)) return null;
              const col = r.color ?? YEL;
              return <div key={i} style={{ position: "absolute", left: r.x - 6, top: r.y - 5, width: (r.w + 12) * p, height: r.h + 10, background: `${col}55`, border: `${(4 * imgW) / 1080 / z}px solid ${col}`, borderRadius: 6, boxShadow: `0 0 ${30 / z}px ${col}` }} />;
            })}
          </div>
          {children}
        </div>
      </div>
    </Abs>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; rot?: number }> = ({ at, until = 999, x, y, children, rot = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.15) return null;
  const p = sp(at, 260, 13);
  const o = 1 - ease(t, until, 0.15);
  return <Abs style={{ left: x, top: y, transform: `translate(-50%, -50%) scale(${p}) rotate(${rot}deg)`, opacity: o }}>{children}</Abs>;
};

const Stamp: React.FC<{ at: number; until?: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number }> = ({ at, until = 999, x, y, text, color = RED, rot = -8, size = 92 }) => {
  const { t } = useT();
  if (t < at || t > until + 0.15) return null;
  const p = ease(t, at, 0.22, Easing.out(Easing.back(2)));
  const s = 2.2 - 1.2 * p;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: clamp01(p * 2) * (1 - ease(t, until, 0.15)) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: 2, padding: "6px 30px", border: `10px solid ${color}`, borderRadius: 16, background: "rgba(0,0,0,0.6)", textShadow: `0 0 30px ${color}88`, whiteSpace: "nowrap" }}>{text}</div>
    </Abs>
  );
};

const Card: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, borderRadius: 26, background: "rgba(16,18,24,0.93)", border: "2px solid rgba(255,255,255,0.12)", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", padding: 30, boxSizing: "border-box", ...style }}>{children}</div>
);

const Badge: React.FC<{ n: number; color?: string }> = ({ n, color = OR }) => (
  <div style={{ width: 120, height: 120, borderRadius: "50%", background: color, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff", boxShadow: `0 0 50px ${color}` }}>{n}</div>
);

const Chip: React.FC<{ text: string; color?: string }> = ({ text, color = OR }) => (
  <div style={{ padding: "16px 34px", borderRadius: 40, background: "rgba(0,0,0,0.78)", border: `5px solid ${color}`, fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#fff", whiteSpace: "nowrap", boxShadow: `0 0 40px ${color}88` }}>{text}</div>
);

const Counter: React.FC<{ from: number; to: number; t0: number; dur: number; color?: string; size?: number; suffix?: string }> = ({ from, to, t0, dur, color = YEL, size = 130, suffix = "" }) => {
  const { t } = useT();
  const p = ease(t, t0, dur, Easing.out(Easing.cubic));
  const v = Math.round(from + (to - from) * p);
  return <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, WebkitTextStroke: "4px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.7)", whiteSpace: "nowrap" }}>{v.toLocaleString("es-ES")}{suffix}</div>;
};

// ---------- ESCENA 1: gancho. App con cara de IA → sin cara de IA (imagen real del README) ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const to = CUTS.s2;
  if (t > to + 0.1) return null;
  const out = ease(t, to - 0.12, 0.12);
  // foco en el ANTES (morado) y en "quita" pasa al DESPUÉS
  const p = ease(t, T.quita - 0.05, 0.6, Easing.inOut(Easing.cubic));
  const z = 1.25 + t * 0.04;
  const fx = 530 + (1470 - 530) * p;
  const fy = 900;
  const W = 1000;
  const sc = (W / 900) * z * 0.9;
  const scan = ease(t, T.quita - 0.05, 0.6, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 40, top: 240, width: W, height: 1020, borderRadius: 30, overflow: "hidden", boxShadow: "0 60px 140px rgba(0,0,0,0.7)", border: `4px solid ${p < 0.5 ? PUR : OR}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${W / 2 - fx * sc}px, ${510 - fy * sc}px) scale(${sc})` }}>
          <Img src={S("before-after.png")} style={{ width: 2000, display: "block" }} />
        </div>
        {scan > 0 && scan < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${100 - scan * 100}%`, width: 14, background: "#fff", boxShadow: "0 0 60px #fff" }} /> : null}
      </Abs>
      <Stamp at={T.gratis} until={to} x={540} y={1150} text="GRATIS" color={GRN} size={110} rot={-6} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: funciona en tus agentes ----------
const AGENTS: [string, number][] = [["Claude Code", T.claude], ["Codex", T.codex], ["Cursor", T.cursor], ["Gemini", T.gemini]];
const Agents: React.FC = () => {
  const { t } = useWin(CUTS.s3, CUTS.s4);
  if (t < CUTS.s3 || t > CUTS.s4 + 0.1) return null;
  return (
    <>
      {AGENTS.map(([n, at], i) => (
        <Pop key={n + "c"} at={at - 0.05} until={CUTS.s4 - 0.1} x={i % 2 ? 730 : 350} y={i < 2 ? 900 : 1040} rot={i % 2 ? 3 : -3}>
          <Chip text={n} color={[OR, TEAL, YEL, PUR][i]} />
        </Pop>
      ))}
    </>
  );
};

// ---------- ESCENA 7: síntomas de "cara de IA" en la imagen real ----------
// coordenadas en docs/before-after.png (2000 px de ancho)
const BA = {
  grad: { x: 150, y: 367, w: 767, h: 400 },
  inner: { x: 165, y: 800, w: 737, h: 290 },
  emoji: { x: 150, y: 1283, w: 717, h: 84 },
  emoji2: { x: 170, y: 1450, w: 90, h: 230 },
  stats: { x: 173, y: 617, w: 720, h: 123 },
};

// ---------- ESCENA 11b: el botón que se ha movido ----------
const MovedButton: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s11b, CUTS.s12);
  if (!on) return null;
  const jump = ease(t, T.cambiado + 0.1, 0.35, Easing.inOut(Easing.cubic));
  const search = Math.max(0, t - T.sabe + 0.2);
  const cx = 540 + Math.sin(search * 5) * 230 * clamp01(search * 2);
  const cy = 820 + Math.cos(search * 3.6) * 140 * clamp01(search * 2);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 240, top: 300, transform: `translateY(${(1 - pin) * 900}px)` }}>
        <div style={{ width: 600, height: 960, borderRadius: 70, background: "#f5f3ee", border: "14px solid #22262F", boxShadow: "0 60px 140px rgba(0,0,0,0.7)", position: "relative", overflow: "hidden" }}>
          <div style={{ padding: "60px 40px 0", fontFamily: UI, fontWeight: 700, fontSize: 44, color: "#222" }}>Tu app</div>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{ margin: "26px 40px 0", height: 90, borderRadius: 18, background: "#e4e0d8" }} />)}
          {/* el botón: estaba abajo a la derecha y salta arriba a la izquierda */}
          <div style={{ position: "absolute", left: 360 - 300 * jump, top: 760 - 640 * jump, width: 170, height: 84, borderRadius: 42, background: OR, color: "#fff", fontFamily: UI, fontWeight: 700, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + Math.sin(jump * Math.PI) * 0.2})` }}>Pagar</div>
          {jump < 1 && jump > 0 ? <div style={{ position: "absolute", left: 360, top: 760, width: 170, height: 84, borderRadius: 42, border: "4px dashed #b8b2a6" }} /> : null}
          {jump >= 1 ? <div style={{ position: "absolute", left: 360, top: 760, width: 170, height: 84, borderRadius: 42, border: "4px dashed #b8b2a6", opacity: 0.9 }} /> : null}
        </div>
      </Abs>
      {t > T.sabe - 0.3 ? (
        <Abs style={{ left: cx, top: cy }}>
          <svg width="54" height="64" viewBox="0 0 24 28"><path d="M2 1 L2 22 L7.5 17 L11 26 L14.5 24.5 L11 16 L18 16 Z" fill="#fff" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </Abs>
      ) : null}
      <Pop at={T.sabe} until={CUTS.s12 - 0.05} x={780} y={1170}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: YEL, WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>?</div>
      </Pop>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 15: ¿cómo lo pruebas? 3 pasos ----------
const Steps: React.FC = () => {
  const { on, pin, pout } = useWin(CUTS.s15, CUTS.s16);
  if (!on) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 540, top: 600, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pin})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#fff", textShadow: `0 0 50px ${TEAL}`, whiteSpace: "nowrap" }}>3 pasos</div>
      </Abs>
      {[1, 2, 3].map((n, i) => (
        <Pop key={n} at={CUTS.s15 + 0.1 + i * 0.15} x={300 + i * 240} y={880}><Badge n={n} color={[OR, TEAL, PUR][i]} /></Pop>
      ))}
    </AbsoluteFill>
  );
};

// ---------- ESCENAS 16-17: terminal real de tu ordenador (mini-UI) ----------
const Terminal: React.FC<{ from: number; to: number; lines: { at: number; text: string; prompt?: string; color?: string }[]; title: string; enterFrom?: "bottom" | "right" }> = ({ from, to, lines, title, enterFrom = "bottom" }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const tr = enterFrom === "right" ? `translateX(${(1 - pin) * 1100}px)` : `translateY(${(1 - pin) * 900}px)`;
  return (
    <Abs style={{ left: 60, top: 330, transform: tr, opacity: clamp01(pin * 2) * (1 - pout) }}>
      <div style={{ width: 960, borderRadius: 24, overflow: "hidden", background: "#0d1117", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "2px solid rgba(255,255,255,0.14)" }}>
        <div style={{ height: 70, background: "#1f2430", display: "flex", alignItems: "center", padding: "0 22px", gap: 10 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
          <div style={{ flex: 1, textAlign: "center", fontFamily: UI, fontWeight: 700, fontSize: 26, color: "#9aa4b2" }}>{title}</div>
        </div>
        <div style={{ padding: "40px 40px", minHeight: 420, fontFamily: MONO, fontWeight: 700, fontSize: 44, color: "#e6edf3", lineHeight: 1.6 }}>
          {lines.map((l, i) => {
            if (t < l.at) return null;
            const n = Math.max(0, Math.floor((t - l.at) * 26));
            const txt = l.text.slice(0, n);
            const done = n >= l.text.length;
            const last = lines.filter((x) => t >= x.at).length - 1 === i;
            return (
              <div key={i} style={{ wordBreak: "break-all" }}>
                <span style={{ color: GRN }}>{l.prompt ?? "$ "}</span>
                <span style={{ color: l.color ?? "#e6edf3" }}>{txt}</span>
                {last && (!done || Math.floor(t * 2.5) % 2 === 0) ? <span style={{ display: "inline-block", width: 24, height: 46, marginLeft: 4, background: "#e6edf3", verticalAlign: "middle" }} /> : null}
              </div>
            );
          })}
        </div>
      </div>
    </Abs>
  );
};

// ---------- mascota a un lado ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.0, side: "R" },
  { at: CUTS.s4, side: "L" },
  { at: CUTS.s6, side: "R" },
  { at: CUTS.s8, side: "L" },
  { at: CUTS.s10, side: "R" },
  { at: CUTS.s12, side: "L" },
  { at: CUTS.s15, side: "R" },
  { at: CUTS.s18, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.se0, g: "explain" }, { at: T.claude, g: "point" }, { at: T.revisa, g: "explain" },
  { at: T.n24, g: "cheer" }, { at: T.mismo, g: "point" }, { at: T.que0, g: "shrug" }, { at: T.degradado0, g: "point" },
  { at: T.emojis, g: "explain" }, { at: T.pero, g: "point" }, { at: T.cuantas, g: "shrug" }, { at: T.una, g: "cheer" },
  { at: T.vale, g: "shrug" }, { at: T.algo, g: "explain" }, { at: T.sabe, g: "shrug" }, { at: T.por, g: "explain" },
  { at: T.n18, g: "cheer" }, { at: T.cero, g: "cheer" }, { at: T.como, g: "explain" }, { at: T.npx, g: "point" },
  { at: T.la_tuya, g: "shrug" }, { at: T.pruebalo, g: "point" }, { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const HOPS = [T.gratis, T.n24, T.una, T.n18, T.cero];
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.4;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + 0.1, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : ease(t, CUTS.s19 - 0.2, 0.2);
  const vis = pin * (1 - pout);
  const R = sideAt(t) === "R";
  const restX = R ? 1080 - 120 : 120;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1655 + Math.sin(t * 3.1) * 6;
  const hop = HOPS.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 130, top: base - 30, width: 260, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%", opacity: t >= CUTS.s19 + 0.3 ? 0 : 1 }} />
    </>
  );
};

// ---------- subtítulos 1-3 palabras ----------
type Wd = { w: string; start: number; end: number };
const capWords: Wd[] = timing.words.map((w) => ({ w: w.w, start: w.start, end: w.end }));
const chunks = (() => {
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  capWords.forEach((w) => {
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 15 || cur.length >= 3)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const KEY = new Set(["gratis", "ia", "unslopanything", "skill", "claude", "code", "codex", "cursor", "gemini", "24", "rustanything", "13.000", "github", "degradado", "morado", "emojis", "cifras", "5", "millones", "una", "funciona", "anuncios", "boton", "primero", "10", "18", "39", "cero", "npx", "terminal", "agente", "noticiasde.ia", "pruebalo"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  const top = t >= CUTS.s19 ? 1240 : 1350;
  return (
    <Abs style={{ top, left: 250, right: 250, display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", transform: `scale(${0.92 + 0.08 * p})`, opacity: clamp01(p * 3) }}>
        {c.map((w, k) => {
          const txt = w.w.replace(/^[¿¡]/, "").replace(/[?!,:]+$/, "").replace(/\.$/, "");
          const key = KEY.has(norm(txt));
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: key ? YEL : "#fff", WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>{txt}</span>
          );
        })}
      </div>
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>noticiasde.ia</div>
  </Abs>
);

export const SHAKES = [T.gratis, CUTS.s8, T.una, T.n18, T.cero];
const useShake = () => {
  const { t } = useT();
  let dx = 0, dy = 0;
  SHAKES.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};

const REPO = "github.com/erkamyaman/unslop-anything";
// coordenadas (px CSS a 1080 de ancho) medidas en la página real del repo con Playwright
export const UnslopReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  const flash = (at: number) => <AbsoluteFill style={{ background: "#fff", opacity: (1 - ease(t, at, 0.25)) * 0.6 * (t >= at ? 1 : 0) }} />;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 2: el repo real */}
        <Browser src="repo.png" url={REPO} from={CUTS.s2} to={CUTS.s3}
          focus={[{ at: CUTS.s2, x: 330, y: 200, z: 1.9 }]}
          hl={[{ at: T.unslop0 + 0.1, x: 64, y: 190, w: 159, h: 24, color: OR }]} />
        {/* 3: funciona con tus agentes (línea real del README) */}
        <Browser src="repo.png" url={REPO} from={CUTS.s3} to={CUTS.s4} enterFrom="right" h={520}
          focus={[{ at: CUTS.s3, x: 340, y: 2700, z: 2.0 }]}
          hl={[{ at: T.claude - 0.05, x: 135, y: 2700, w: 95, h: 20, color: OR }, { at: T.codex - 0.05, x: 238, y: 2700, w: 52, h: 20, color: TEAL }, { at: T.cursor - 0.05, x: 298, y: 2700, w: 56, h: 20, color: YEL }, { at: T.gemini - 0.05, x: 445, y: 2700, w: 87, h: 20, color: PUR }]} />
        <Agents />
        {/* 4: "revisa mi app" → nota sobre 24 (README, Appointments) */}
        <Browser src="repo.png" url={REPO} from={CUTS.s4} to={CUTS.s5} enterFrom="left"
          focus={[{ at: CUTS.s4, x: 220, y: 2648, z: 2.2 }, { at: T.nota0 - 0.4, x: 520, y: 9980, z: 2.0 }]}
          hl={[{ at: T.revisa - 0.05, x: 81, y: 2648, w: 245, h: 15, color: OR, until: T.nota0 - 0.3 }, { at: T.nota0, x: 554, y: 9974, w: 139, h: 15, color: YEL }]} />
        <Pop at={T.n24} until={CUTS.s5 - 0.05} x={540} y={1195}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, padding: "16px 44px", borderRadius: 30, background: "rgba(0,0,0,0.8)", border: `6px solid ${YEL}` }}>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#fff" }}>?</span>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: YEL }}>/ 24</span>
          </div>
        </Pop>
        {/* 5: mismo autor que rust-anything (13,6k estrellas) */}
        <Browser src="rust.png" url="github.com/erkamyaman/rust-anything" from={CUTS.s5} to={CUTS.s6} enterFrom="right" rot={1}
          focus={[{ at: CUTS.s5, x: 160, y: 150, z: 2.0 }, { at: T.n13 - 0.35, x: 900, y: 200, z: 2.2 }]}
          hl={[{ at: T.mismo, x: 22, y: 91, w: 85, h: 17, color: OR, until: T.n13 - 0.3 }, { at: T.rust, x: 64, y: 190, w: 132, h: 24, color: OR, until: T.n13 - 0.3 }, { at: T.n13 - 0.05, x: 954, y: 188, w: 90, h: 28, color: YEL }]} />
        <Stamp at={T.estrellas} until={CUTS.s6} x={540} y={1195} text="+13.000 ★" color={YEL} size={90} rot={-5} />
        {/* 6: ¿qué es tener cara de IA? (ejemplo real del README: el "default" blanco con banner de IA) */}
        <Browser src="plant.png" url={`${REPO} · docs/examples`} from={CUTS.s6} to={CUTS.s7} imgW={2000} enterFrom="zoom" dark
          focus={[{ at: CUTS.s6, x: 520, y: 900, z: 1.6 }]} />
        <Pop at={T.tener} until={CUTS.s7 - 0.05} x={840} y={1195}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: PUR, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>?</div>
        </Pop>
        {/* 7: degradado morado, tarjetas dentro de tarjetas */}
        <Browser src="before-after.png" url={`${REPO} · docs/before-after.png`} from={CUTS.s7} to={CUTS.s7b} imgW={2000} enterFrom="right" dark
          focus={[{ at: CUTS.s7, x: 530, y: 560, z: 1.9 }, { at: T.tarjetas0 - 0.3, x: 530, y: 940, z: 1.9 }]}
          hl={[{ at: T.degradado0, ...BA.grad, color: YEL, until: T.tarjetas0 - 0.2 }, { at: T.tarjetas0, ...BA.inner, color: RED }]} />
        {/* 7b: emojis como iconos y cifras que nadie ha medido */}
        <Browser src="before-after.png" url={`${REPO} · docs/before-after.png`} from={CUTS.s7b} to={CUTS.s8} imgW={2000} enterFrom="left" dark rot={-1}
          focus={[{ at: CUTS.s7b, x: 530, y: 1420, z: 1.9 }, { at: T.cifras - 0.35, x: 530, y: 680, z: 2.1 }]}
          hl={[{ at: T.emojis, ...BA.emoji, color: YEL, until: T.cifras - 0.3 }, { at: T.emojis + 0.3, ...BA.emoji2, color: YEL, until: T.cifras - 0.3 }, { at: T.cifras, ...BA.stats, color: RED }]} />
        <Stamp at={T.medido} until={CUTS.s8} x={540} y={1195} text="INVENTADO" color={RED} size={90} rot={-6} />
        {/* 8: re-gancho, 5 millones de reseñas */}
        {t >= CUTS.s8 && t < CUTS.s8 + 0.3 ? flash(CUTS.s8) : null}
        <Browser src="repo.png" url={REPO} from={CUTS.s8} to={CUTS.s9} enterFrom="zoom"
          focus={[{ at: CUTS.s8, x: 330, y: 7930, z: 2.0 }]}
          hl={[{ at: T.creador, x: 65, y: 7900, w: 120, h: 20, color: OR }, { at: T.millones - 0.1, x: 228, y: 7900, w: 246, h: 20, color: YEL }]} />
        <Pop at={T.millones - 0.1} until={CUTS.s9 - 0.05} x={540} y={1195}>
          <div style={{ padding: "10px 40px", borderRadius: 30, background: "rgba(0,0,0,0.75)", border: `6px solid ${YEL}` }}>
            <Counter from={0} to={5008684} t0={T.millones - 0.1} dur={1.0} size={96} />
          </div>
        </Pop>
        {/* 9: "Purple gradient" came up once... asking to bring it back */}
        <Browser src="repo.png" url={REPO} from={CUTS.s9} to={CUTS.s10} enterFrom="right"
          focus={[{ at: CUTS.s9, x: 365, y: 7950, z: 1.8 }]}
          hl={[{ at: T.degradado1, x: 608, y: 7924, w: 56, h: 20, color: PUR }, { at: T.degradado1 + 0.15, x: 65, y: 7948, w: 70, h: 20, color: PUR }, { at: T.una - 0.05, x: 139, y: 7948, w: 107, h: 20, color: RED }, { at: T.pedir, x: 392, y: 7948, w: 262, h: 20, color: GRN }, { at: T.pedir + 0.25, x: 65, y: 7972, w: 165, h: 20, color: GRN }]} />
        <Stamp at={T.una} until={T.pedir - 0.1} x={540} y={1195} text="UNA" color={RED} size={110} rot={-7} />
        <Stamp at={T.volvieran} until={CUTS.s10} x={540} y={1195} text="QUIEREN MÁS" color={GRN} size={84} rot={5} />
        {/* 10: ¿de qué se queja la gente? tabla real */}
        <Browser src="repo.png" url={REPO} from={CUTS.s10} to={CUTS.s11} enterFrom="bottom"
          focus={[{ at: CUTS.s10, x: 380, y: 8070, z: 1.9 }]}
          hl={[{ at: T.queja, x: 498, y: 8012, w: 195, h: 20, color: YEL }]} />
        {/* 11: no funciona, anuncios */}
        <Browser src="repo.png" url={REPO} from={CUTS.s11} to={CUTS.s11b} enterFrom="left"
          focus={[{ at: CUTS.s11, x: 380, y: 8140, z: 1.9 }, { at: T.anuncios - 0.3, x: 380, y: 8380, z: 1.9 }]}
          hl={[{ at: T.algo, x: 79, y: 8120, w: 560, h: 20, color: RED }, { at: T.anuncios, x: 79, y: 8377, w: 560, h: 20, color: RED }]} />
        {/* 11b: el botón que se ha movido */}
        <MovedButton />
        {/* 12: primero lo que falla, lo bonito después */}
        <Browser src="repo.png" url={REPO} from={CUTS.s12} to={CUTS.s13} enterFrom="zoom"
          focus={[{ at: CUTS.s12, x: 360, y: 9330, z: 2.2 }]}
          hl={[{ at: T.primero - 0.1, x: 65, y: 9314, w: 453, h: 20, color: GRN }, { at: T.bonito, x: 518, y: 9314, w: 143, h: 20, color: PUR }, { at: T.bonito + 0.15, x: 65, y: 9338, w: 160, h: 20, color: PUR }]} />
        <Stamp at={T.primero} until={T.bonito - 0.1} x={540} y={1195} text="1º QUE FUNCIONE" color={GRN} size={74} rot={-5} />
        <Stamp at={T.bonito + 0.1} until={CUTS.s13} x={540} y={1195} text="2º LO BONITO" color={PUR} size={84} rot={4} />
        {/* 13: QuizHub, app real de preguntas: antes → después */}
        <Browser src="quizhub.png" url={`${REPO} · docs/examples/quizhub`} from={CUTS.s13} to={CUTS.s14} imgW={1920} dark enterFrom="right"
          focus={[{ at: CUTS.s13, x: 540, y: 900, z: 1.5 }, { at: T.nota1 - 0.3, x: 1370, y: 900, z: 1.5 }]} />
        <Pop at={T.n10 - 0.05} until={CUTS.s14 - 0.05} x={540} y={1195}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, padding: "8px 40px", borderRadius: 30, background: "rgba(0,0,0,0.8)", border: `6px solid ${GRN}` }}>
            <Counter from={10} to={18} t0={T.n18 - 0.2} dur={0.4} size={104} color={GRN} />
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff" }}>/ 24</span>
          </div>
        </Pop>
        {/* 14: 39 avisos → 0 (línea real del README) */}
        <Browser src="repo.png" url={REPO} from={CUTS.s14} to={CUTS.s15} enterFrom="left"
          focus={[{ at: CUTS.s14, x: 330, y: 4360, z: 2.3 }]}
          hl={[{ at: T.pantalla, x: 252, y: 4354, w: 299, h: 20, color: YEL }]} />
        <Pop at={T.n39 - 0.05} until={CUTS.s15 - 0.05} x={540} y={1195}>
          <div style={{ padding: "8px 40px", borderRadius: 30, background: "rgba(0,0,0,0.8)", border: `6px solid ${t >= T.cero ? GRN : RED}` }}>
            <Counter from={39} to={0} t0={T.cero - 0.35} dur={0.4} size={104} color={t >= T.cero ? GRN : RED} suffix=" avisos" />
          </div>
        </Pop>
        <Steps />
        {/* 16: terminal: npx unslop-anything */}
        <Terminal from={CUTS.s16} to={CUTS.s17} title="Terminal" lines={[{ at: T.npx - 0.05, text: "npx unslop-anything", color: YEL }]} />
        <Pop at={CUTS.s16 + 0.1} until={T.escribes - 0.1} x={540} y={1000}><Badge n={1} color={OR} /></Pop>
        <Pop at={T.escribes} until={CUTS.s17 - 0.05} x={540} y={1000}><Badge n={2} color={TEAL} /></Pop>
        {/* 17: le pides a tu agente que revise tu app */}
        <Terminal from={CUTS.s17} to={CUTS.s18} title="Tu agente" enterFrom="right" lines={[{ at: T.agente - 0.25, text: "/unslop-anything review my app", prompt: "> ", color: OR }]} />
        <Pop at={CUTS.s17 + 0.1} until={CUTS.s18 - 0.05} x={540} y={1000}><Badge n={3} color={PUR} /></Pop>
        {/* 18: ¿la tuya tiene cara de IA? antes / después */}
        <Browser src="before-after.png" url={`${REPO} · docs/before-after.png`} from={CUTS.s18} to={CUTS.s19} imgW={2000} enterFrom="zoom" dark
          focus={[{ at: CUTS.s18, x: 1000, y: 1060, z: 1.0 }]} />
        <Stamp at={T.pruebalo} until={CUTS.s19} x={540} y={1195} text="PRUÉBALO" color={OR} size={100} rot={-5} />
        {t >= CUTS.s19 - 0.05 ? <FollowPhone tIn={CUTS.s19} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/unslop.wav")} /> : null}
    </AbsoluteFill>
  );
};
