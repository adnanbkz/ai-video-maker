// Reel "NVIDIA mete una IA en un pendrive" (Nemotron 3.5 Bolt), 2026-11-27. Voz de Adnan.
// Estilo firewall con material REAL de internet: capturas de Hugging Face, NVIDIA Research, Jetson AI Lab,
// Google DeepMind (Gemma), LM Studio, página de la RTX 5070, foto real de un pendrive (Wikimedia) y el vídeo
// oficial del robot Reachy con Bolt (GIF del repo de NVIDIA en Hugging Face).
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Abs, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../nemotron.timing.json";
import envJson from "../nemotron.env.json";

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
const NV = "#76B900";
const TEAL = "#14D3D6";
const YEL = "#FFD84A";
const RED = "#FF4D5E";
const INK = "#0B0E14";

const T = {
  metido: A("metido"),
  ia: A("IA", 0),
  pendrive0: A("pendrive", 0),
  gratis0: A("gratis", 0),
  se: A("se"),
  nemotron0: A("nemotron", 0),
  bolt0: A("bolt", 0),
  pesa: A("pesa"),
  seis0: A("6", 0),
  cabe0: A("cabe", 0),
  ocho0: A("8", 0),
  funciona: A("funciona"),
  sin: A("sin"),
  tus: A("tus"),
  ordenador: A("ordenador"),
  pero0: A("pero", 0),
  bestia: A("bestia"),
  dentro: A("dentro"),
  nvidia1: A("nvidia", 1),
  gemma: A("gemma"),
  cerebro: A("cerebro"),
  google: A("google"),
  reentrenado: A("reentrenado"),
  nvidia2: A("nvidia", 2),
  como0: A("cómo|como", 0),
  tiene: A("tiene"),
  ocho1: A("8", 1),
  parametros: A("parámetros"),
  pero1: A("pero", 1),
  usa: A("usa"),
  cuatro0: A("4", 1),
  vez: A("vez"),
  con: A("con"),
  grafica: A("gráfica"),
  sobrada: A("sobrada"),
  en1: A("en", 3),
  rtx: A("RTX"),
  escupe: A("escupe"),
  n270: A("270"),
  tokens: A("tokens"),
  como1: A("cómo|como", 1),
  descargas: A("descargas"),
  lm: A("LM"),
  buscas: A("buscas"),
  nemotron1: A("nemotron", 1),
  apagas: A("apagas"),
  wifi: A("wifi"),
  pides: A("pides"),
  entiende: A("entiende"),
  espanol: A("español"),
  gratis1: A("gratis", 1),
  negocio: A("negocio"),
  sigueme: A("sígueme"),
  fin: timing.words[timing.words.length - 1].end,
};

// cortes de escena (cada uno con transición + SFX en la mezcla)
export const CUTS = {
  s1: 0,
  s2: T.se - 0.08,
  s3: T.pesa - 0.08,
  s4: T.funciona - 0.1,
  s5: T.pero0 - 0.08,
  s6: T.dentro - 0.1,
  s6b: T.gemma - 0.1,
  s6c: T.reentrenado - 0.1,
  s7: T.como0 - 0.1,
  s8: T.pero1 - 0.06,
  s9: T.con - 0.08,
  s10: T.en1 - 0.08,
  s11: T.como1 - 0.1,
  s12: T.buscas - 0.08,
  s13: T.apagas - 0.08,
  s13b: T.pides - 0.25,
  s14: T.entiende - 0.1,
  s15: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`nemotron/${f}`);

// ventana visible entre [from, to) con entrada y salida
const useWin = (from: number, to: number) => {
  const { t } = useT();
  const sp = useSp();
  const pin = sp(from, 210, 15);
  const pout = ease(t, to - 0.14, 0.14, Easing.in(Easing.cubic));
  return { on: t >= from - 0.02 && t < to + 0.02, pin, pout, t };
};

// ---------- fondo: cambia por bloque, con profundidad y grano ----------
const BGS: { at: number; a: string; b: string; c: string }[] = [
  { at: 0, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s2, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s4, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s5, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s6b, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s7, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s10, a: "#070707", b: "#1f3a00", c: "#76B90066" },
  { at: CUTS.s11, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s13, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s14, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s15, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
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
      {/* rejilla de puntos tenue en perspectiva */}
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
}> = ({ src, url, from, to, x = 60, y = 270, w = 960, h = 900, imgW = 1080, focus = [], hl = [], rot = 0, dark, enterFrom = "bottom", children }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const bodyH = h - 96;
  const k = w / imgW; // px de pantalla por px de imagen (con z=1)
  // foco actual (interpolado)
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
      <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", background: dark ? "#111" : "#fff", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.12)" }}>
        {/* barra del navegador */}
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
              return (
                <div key={i} style={{ position: "absolute", left: r.x - 8, top: r.y - 6, width: (r.w + 16) * p, height: r.h + 12, background: `${col}55`, border: `${4 / z}px solid ${col}`, borderRadius: 8, boxShadow: `0 0 ${30 / z}px ${col}` }} />
              );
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
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: 2, padding: "6px 30px", border: `10px solid ${color}`, borderRadius: 16, background: "rgba(0,0,0,0.55)", textShadow: `0 0 30px ${color}88`, whiteSpace: "nowrap" }}>{text}</div>
    </Abs>
  );
};

const Card: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, borderRadius: 26, background: "rgba(16,18,24,0.92)", border: "2px solid rgba(255,255,255,0.12)", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", padding: 30, boxSizing: "border-box", ...style }}>{children}</div>
);

const Logo: React.FC<{ src: string; h: number; style?: React.CSSProperties }> = ({ src, h, style }) => <Img src={S(src)} style={{ height: h, ...style }} />;

const Mouse: React.FC<{ x: number; y: number; click?: boolean }> = ({ x, y, click }) => (
  <Abs style={{ left: x, top: y, transform: `scale(${click ? 0.85 : 1})` }}>
    <svg width="54" height="64" viewBox="0 0 24 28"><path d="M2 1 L2 22 L7.5 17 L11 26 L14.5 24.5 L11 16 L18 16 Z" fill="#fff" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    {click ? <div style={{ position: "absolute", left: -22, top: -22, width: 50, height: 50, borderRadius: 25, border: "5px solid #fff", opacity: 0.8 }} /> : null}
  </Abs>
);

// ---------- ESCENA 1: gancho. Pendrive real + logo NVIDIA desde el fotograma 0 ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const to = CUTS.s2;
  if (t > to + 0.1) return null;
  const out = ease(t, to - 0.12, 0.12);
  const push = 1 + t * 0.06;
  const chip = sp(T.ia, 240, 12);
  const glowP = ease(t, T.pendrive0, 0.4);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 540, top: 820, transform: `translate(-50%, -50%) scale(${push}) rotate(${-8 + Math.sin(t * 2) * 2}deg)` }}>
        <div style={{ width: 600, height: 950, borderRadius: 30, overflow: "hidden", boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 ${120 * glowP}px ${NV}aa`, border: "6px solid rgba(255,255,255,0.9)" }}>
          <Img src={S("pd_8gb_hp_pendrive.jpg")} style={{ width: 600, height: 950, objectFit: "cover" }} />
        </div>
      </Abs>
      {/* logo NVIDIA real, ya visible en el fotograma 0 */}
      <Abs style={{ left: 540, top: 330, transform: `translate(-50%, -50%) scale(${0.92 + Math.sin(t * 3) * 0.02})` }}>
        <div style={{ background: "rgba(0,0,0,0.78)", padding: "26px 44px", borderRadius: 24, border: `3px solid ${NV}`, boxShadow: `0 0 60px ${NV}66` }}>
          <Img src={S("nvidia_full.png")} style={{ height: 76, filter: "invert(1) brightness(2)" }} />
        </div>
      </Abs>
      {/* chip "IA" que se mete en el pendrive */}
      <Abs style={{ left: 540 + (1 - ease(t, T.pendrive0, 0.5)) * 300, top: 760 - (1 - ease(t, T.pendrive0, 0.5)) * 200, transform: `translate(-50%, -50%) scale(${chip * (1 - ease(t, T.pendrive0 + 0.35, 0.3) * 0.5)})`, opacity: t < T.ia ? 0 : 1 }}>
        <div style={{ width: 190, height: 190, borderRadius: 30, background: "linear-gradient(145deg,#1d2a10,#0b1205)", border: `6px solid ${NV}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: NV, boxShadow: `0 0 80px ${NV}` }}>IA</div>
      </Abs>
      <Stamp at={T.gratis0} x={540} y={1180} text="GRATIS" color={NV} rot={-7} size={110} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3b: copia al pendrive (6,18 de 8 GB) ----------
const CopyDialog: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.cabe0 - 0.05, CUTS.s4);
  if (!on) return null;
  const p = ease(t, T.cabe0 + 0.1, T.funciona - T.cabe0 - 0.5, Easing.inOut(Easing.quad));
  const gb = (6.18 * p).toFixed(2).replace(".", ",");
  return (
    <Abs style={{ left: 90, top: 720, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 300}px)` }}>
      <div style={{ width: 900, borderRadius: 22, background: "#ececec", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", overflow: "hidden", fontFamily: UI }}>
        <div style={{ height: 50, background: "#dcdcdc", display: "flex", alignItems: "center", padding: "0 18px", gap: 9 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}
          <div style={{ flex: 1, textAlign: "center", fontWeight: 700, fontSize: 22, color: "#333" }}>Copiando a USB 8 GB</div>
        </div>
        <div style={{ display: "flex", gap: 26, padding: 28, alignItems: "center" }}>
          <div style={{ width: 150, height: 150, borderRadius: 16, overflow: "hidden", flexShrink: 0 }}>
            <Img src={S("pd_8gb_hp_pendrive.jpg")} style={{ width: 150, height: 150, objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "#111" }}>Nemotron-3.5-Bolt-E4B-Q4_K_M.gguf</div>
            <div style={{ marginTop: 16, height: 26, borderRadius: 13, background: "#cfcfcf", overflow: "hidden" }}>
              <div style={{ width: `${77 * p}%`, height: "100%", background: "linear-gradient(90deg,#2f7bff,#14d3d6)" }} />
            </div>
            <div style={{ marginTop: 12, fontWeight: 700, fontSize: 26, color: "#333" }}>{gb} GB de 8 GB</div>
          </div>
        </div>
      </div>
      {p >= 0.999 ? <Pop at={T.funciona - 0.35} x={860} y={40}><Check s={1} /></Pop> : null}
    </Abs>
  );
};

const Check: React.FC<{ s: number; color?: string }> = ({ s, color = "#28c840" }) => (
  <div style={{ width: 110 * s, height: 110 * s, borderRadius: "50%", background: color, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${color}` }}>
    <svg width={60 * s} height={60 * s} viewBox="0 0 24 24"><path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

const WifiOff: React.FC<{ s: number; off: number }> = ({ s, off }) => (
  <div style={{ width: 240 * s, height: 240 * s, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: `5px solid ${off > 0.5 ? RED : TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${off > 0.5 ? RED : TEAL}88`, position: "relative" }}>
    <svg width={150 * s} height={150 * s} viewBox="0 0 24 24">
      <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="19" r="1.6" fill="#fff" />
      <path d={`M3 3 L${3 + 18 * off} ${3 + 18 * off}`} stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  </div>
);

// ---------- ESCENA 4: sin internet, los chats no salen ----------
const Offline: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s4, CUTS.s5);
  if (!on) return null;
  const off = ease(t, T.sin, 0.3);
  const lockP = ease(t, T.tus, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 60, top: 560, transform: `translateY(${(1 - pin) * 900}px)` }}>
        {/* portátil con LM Studio real en pantalla */}
        <div style={{ width: 960, height: 560, borderRadius: "26px 26px 0 0", background: "#1b1b1f", padding: 22, boxSizing: "border-box", boxShadow: "0 50px 120px rgba(0,0,0,0.7)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 8, overflow: "hidden", position: "relative" }}>
            <Img src={S("lmstudio_app.png")} style={{ width: 916, height: 516, objectFit: "cover", objectPosition: "50% 30%" }} />
            {/* burbujas que rebotan dentro de la pantalla: los datos no salen */}
            {[0, 1, 2].map((i) => {
              const tt = t - T.tus - i * 0.25;
              if (tt < 0) return null;
              const bx = 200 + i * 230 + Math.sin(tt * 3 + i) * 90;
              const by = 140 + Math.abs(Math.sin(tt * 2.4 + i * 1.3)) * 260;
              return <div key={i} style={{ position: "absolute", left: bx, top: by, padding: "14px 24px", borderRadius: 24, background: i % 2 ? "#2f7bff" : "#f1f1f1", color: i % 2 ? "#fff" : "#111", fontFamily: UI, fontWeight: 700, fontSize: 26, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>{["Hola", "¿Qué tal?", "Mi DNI…"][i]}</div>;
            })}
            {lockP > 0 ? <div style={{ position: "absolute", inset: 0, border: `${8 * lockP}px solid ${TEAL}`, borderRadius: 8, boxShadow: `inset 0 0 60px ${TEAL}88` }} /> : null}
          </div>
        </div>
        <div style={{ width: 1060, height: 34, marginLeft: -50, borderRadius: "0 0 26px 26px", background: "linear-gradient(180deg,#9a9aa2,#5c5c64)" }} />
      </Abs>
      <Pop at={T.funciona} x={540} y={400}><WifiOff s={1} off={off} /></Pop>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: re-gancho, golpe ----------
const Rehook: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s5, CUTS.s6);
  if (!on) return null;
  const flash = 1 - ease(t, CUTS.s5, 0.25);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.7 }} />
      <Abs style={{ left: 540, top: 760, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pin}) rotate(${Math.sin(t * 40) * (1 - ease(t, CUTS.s5, 0.5)) * 4}deg)`, opacity: 1 - pout }}>
        <div style={{ position: "relative", width: 700, height: 700, borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: `8px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 120px ${RED}88` }}>
          <Img src={S("pd_8gb_hp_pendrive.jpg")} style={{ height: 540, borderRadius: 20, transform: "rotate(-14deg)" }} />
          <div style={{ position: "absolute", fontFamily: SANS, fontWeight: 900, fontSize: 380, color: "#fff", textShadow: `0 0 50px ${RED}, 0 10px 0 #000` }}>?</div>
        </div>
      </Abs>
      <Stamp at={T.bestia} x={540} y={1200} text="LO BESTIA" color={RED} size={96} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 6c: Google -> NVIDIA ----------
const Retrain: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s6c, CUTS.s7);
  if (!on) return null;
  const arrow = ease(t, T.reentrenado + 0.15, 0.6);
  return (
    <Abs style={{ left: 60, top: 980, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 300}px)` }}>
      <Card w={960} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "34px 50px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Logo src="logo_google.svg" h={90} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff" }}>Gemma 4</div>
        </div>
        <div style={{ flex: 1, margin: "0 30px", height: 12, borderRadius: 6, background: "rgba(255,255,255,0.15)", position: "relative" }}>
          <div style={{ width: `${arrow * 100}%`, height: "100%", borderRadius: 6, background: `linear-gradient(90deg,#4285F4,${NV})` }} />
          <div style={{ position: "absolute", left: `${arrow * 100}%`, top: -18, width: 0, height: 0, borderTop: "24px solid transparent", borderBottom: "24px solid transparent", borderLeft: `34px solid ${NV}`, transform: "translateX(-10px)", opacity: arrow > 0.05 ? 1 : 0 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Logo src="logo_nvidia.svg" h={90} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: NV }}>Bolt</div>
        </div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 8: 8B parámetros, solo 4B a la vez ----------
const Params: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s8, CUTS.s9);
  if (!on) return null;
  const active = (i: number) => {
    if (t < T.cuatro0) return false;
    const k = Math.floor((t - T.cuatro0) / 0.28);
    const sets = [[0, 2, 5, 7], [1, 3, 4, 6], [0, 3, 5, 6], [1, 2, 4, 7]];
    return sets[k % 4].includes(i);
  };
  return (
    <Abs style={{ left: 90, top: 330, opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.8 + 0.2 * pin})` }}>
      <Card w={900}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", marginBottom: 24 }}>8.000 millones de parámetros</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22 }}>
          {Array.from({ length: 8 }).map((_, i) => {
            const a = active(i);
            return (
              <div key={i} style={{ height: 170, borderRadius: 20, background: a ? NV : "rgba(255,255,255,0.07)", border: `4px solid ${a ? "#d6ff8a" : "rgba(255,255,255,0.15)"}`, boxShadow: a ? `0 0 50px ${NV}` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: a ? "#0b1205" : "rgba(255,255,255,0.35)" }}>1B</div>
            );
          })}
        </div>
        <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: NV, opacity: ease(t, T.cuatro0, 0.3) }}>4 activos a la vez</div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 9: 4 GB de gráfica ----------
const Vram: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s9, CUTS.s10);
  if (!on) return null;
  const fill = ease(t, T.grafica - 0.2, 0.6);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 90, top: 300, transform: `translateX(${(1 - pin) * -1100}px) rotate(-3deg)` }}>
        <div style={{ width: 900, height: 730, borderRadius: 26, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "3px solid rgba(255,255,255,0.15)" }}>
          <Img src={S("rtx_card.png")} style={{ width: 900, height: 730, objectFit: "cover" }} />
        </div>
      </Abs>
      <Abs style={{ left: 90, top: 900, transform: `translateY(${(1 - pin) * 400}px)` }}>
        <Card w={900}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "#fff" }}>
            <span>VRAM</span><span style={{ color: NV }}>{(4 * fill).toFixed(1).replace(".", ",")} GB / 12 GB</span>
          </div>
          <div style={{ marginTop: 18, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
            <div style={{ width: `${(4 / 12) * 100 * fill}%`, height: "100%", background: `linear-gradient(90deg,${NV},#d6ff8a)`, boxShadow: `0 0 30px ${NV}` }} />
          </div>
        </Card>
      </Abs>
      <Stamp at={T.sobrada} x={760} y={830} text="SOBRADA" color={NV} rot={6} size={78} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 10: RTX 5070, 270 tokens/s ----------
const LOREM = "Claro. Aquí tienes un plan de estudio para la semana: lunes repaso de redes, martes subnetting con ejercicios, miércoles VLANs en Packet Tracer, jueves un test rápido, viernes simulacro de examen y el fin de semana descansas. ¿Quieres que te lo pase a una tabla? También puedo resumirte cada tema en cinco puntos y prepararte preguntas tipo examen con sus respuestas. ";
const Tokens: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.escupe - 0.1, CUTS.s11);
  if (!on) return null;
  const n = Math.max(0, Math.floor((t - T.escupe) * 270 * 1.1));
  const txt = (LOREM + LOREM + LOREM).slice(0, n * 4);
  const rate = Math.round(270 * ease(t, T.n270 - 0.6, 0.6));
  return (
    <Abs style={{ left: 90, top: 760, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 400}px)` }}>
      <Card w={900} style={{ height: 420, overflow: "hidden", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.7)" }}>Nemotron 3.5 Bolt · local</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: NV, textShadow: `0 0 20px ${NV}` }}>{rate} tok/s</div>
        </div>
        <div style={{ marginTop: 18, fontFamily: UI, fontWeight: 500, fontSize: 30, lineHeight: 1.4, color: "#fff", height: 300, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <div>{txt}<span style={{ background: NV, marginLeft: 4 }}>&nbsp;</span></div>
        </div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 11: descargar LM Studio (captura real + cursor) ----------
const LMCursor: React.FC = () => {
  const { t } = useT();
  if (t < CUTS.s11 + 0.2 || t > CUTS.s12) return null;
  // botón "Download LM Studio" en la captura (x≈540, y≈322 de 1350) → en pantalla
  const p = ease(t, CUTS.s11 + 0.25, 0.6, Easing.inOut(Easing.cubic));
  const tx = 860 - 320 * p;
  const ty = 1150 - 400 * p;
  const click = t > T.descargas && t < T.descargas + 0.18;
  return <Mouse x={tx} y={ty} click={click} />;
};
const DownloadPill: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.descargas + 0.1, CUTS.s12);
  if (!on) return null;
  const p = ease(t, T.descargas + 0.15, 0.9);
  return (
    <Abs style={{ left: 540, top: 1100, transform: `translate(-50%,-50%) scale(${pin})`, opacity: 1 - pout }}>
      <Card w={640} style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 28px" }}>
        <svg width="56" height="56" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 19h16" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 28, color: "#fff" }}>LM Studio</div>
          <div style={{ marginTop: 10, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div style={{ width: `${p * 100}%`, height: "100%", background: TEAL }} />
          </div>
        </div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 12: buscar Nemotron Bolt ----------
const Search: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s12, CUTS.s13);
  if (!on) return null;
  const q = "Nemotron Bolt".slice(0, Math.max(0, Math.floor((t - T.buscas - 0.1) * 22)));
  const res = ease(t, T.nemotron1 + 0.3, 0.3);
  return (
    <Abs style={{ left: 60, top: 330, opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.85 + 0.15 * pin})` }}>
      <div style={{ width: 960, borderRadius: 24, background: "#17171c", border: "2px solid rgba(255,255,255,0.1)", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", overflow: "hidden", fontFamily: UI }}>
        <div style={{ height: 70, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", background: "#0f0f13", color: "#bbb", fontWeight: 700, fontSize: 24 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg,#6e56ff,#3b82f6)" }} /> LM Studio · Discover
        </div>
        <div style={{ padding: 28 }}>
          <div style={{ height: 80, borderRadius: 16, background: "#24242b", display: "flex", alignItems: "center", gap: 16, padding: "0 24px", fontSize: 36, color: "#fff", fontWeight: 700 }}>
            <svg width="36" height="36" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" stroke="#999" strokeWidth="2.4" fill="none" /><path d="M15.5 15.5 L21 21" stroke="#999" strokeWidth="2.4" strokeLinecap="round" /></svg>
            {q}<span style={{ width: 3, height: 42, background: "#fff", opacity: Math.floor(t * 3) % 2 }} />
          </div>
          <div style={{ marginTop: 24, opacity: res, transform: `translateY(${(1 - res) * 30}px)`, borderRadius: 16, background: "#1f2a12", border: `3px solid ${NV}`, padding: 24, display: "flex", alignItems: "center", gap: 22 }}>
            <Logo src="logo_nvidia.svg" h={70} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#fff" }}>NVIDIA-Nemotron-3.5-Bolt-E4B-4GB</div>
              <div style={{ marginTop: 6, fontSize: 24, color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>GGUF · Q4_K_M · 6,18 GB</div>
            </div>
            <div style={{ padding: "14px 24px", borderRadius: 12, background: NV, color: "#0b1205", fontWeight: 800, fontSize: 26 }}>Download</div>
          </div>
        </div>
      </div>
    </Abs>
  );
};

// ---------- ESCENA 13: apagas el wifi + vídeo real del robot Reachy con Bolt ----------
const MenuBarWifi: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s13, CUTS.s13b + 0.1);
  if (!on) return null;
  const off = t > T.wifi + 0.05;
  return (
    <Abs style={{ left: 120, top: 380, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * -200}px)` }}>
      <div style={{ width: 840, borderRadius: 30, background: "rgba(40,40,46,0.92)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.18)", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", padding: 34, fontFamily: UI }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontWeight: 700, fontSize: 40, color: "#fff" }}>Wi‑Fi</div>
          <div style={{ width: 120, height: 66, borderRadius: 33, background: off ? "#5a5a60" : "#2f7bff", position: "relative" }}>
            <div style={{ position: "absolute", top: 5, left: off ? 5 : 59, width: 56, height: 56, borderRadius: 28, background: "#fff" }} />
          </div>
        </div>
        <div style={{ marginTop: 18, fontSize: 28, color: off ? RED : "rgba(255,255,255,0.6)", fontWeight: 700 }}>{off ? "Sin conexión" : "Conectado"}</div>
      </div>
      <Mouse x={720} y={off ? 40 : 160 - ease(t, CUTS.s13 + 0.1, T.wifi - CUTS.s13) * 120} click={t > T.wifi - 0.05 && t < T.wifi + 0.15} />
    </Abs>
  );
};
const Reachy: React.FC = () => {
  const { on, pin, pout } = useWin(CUTS.s13b, CUTS.s14);
  if (!on) return null;
  return (
    <Abs style={{ left: 60, top: 380, opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.8 + 0.2 * pin}) rotate(2deg)` }}>
      <div style={{ width: 960, height: 541, borderRadius: 24, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "4px solid rgba(255,255,255,0.85)" }}>
        <Sequence from={Math.round(CUTS.s13b * 30)} layout="none">
          <OffthreadVideo src={S("reachy.mp4")} startFrom={30 * 6} muted style={{ width: 960, height: 541, objectFit: "cover" }} />
        </Sequence>
      </div>
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14, fontFamily: UI, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.8)" }}>
        <Logo src="logo_huggingface.svg" h={34} /> Robot Reachy con Nemotron Bolt · demo de NVIDIA
      </div>
    </Abs>
  );
};

// ---------- mascota a un lado (cambia de lado por bloque) ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "R" },
  { at: CUTS.s4, side: "L" },
  { at: CUTS.s6, side: "R" },
  { at: CUTS.s8, side: "L" },
  { at: CUTS.s11, side: "R" },
  { at: CUTS.s14, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.gratis0, g: "cheer" }, { at: T.se, g: "explain" }, { at: T.pesa, g: "point" },
  { at: T.funciona, g: "explain" }, { at: T.pero0, g: "shrug" }, { at: T.dentro, g: "point" }, { at: T.reentrenado, g: "explain" },
  { at: T.como0, g: "shrug" }, { at: T.tiene, g: "explain" }, { at: T.usa, g: "point" }, { at: T.sobrada, g: "cheer" },
  { at: T.escupe, g: "explain" }, { at: T.como1, g: "point" }, { at: T.apagas, g: "explain" }, { at: T.gratis1, g: "cheer" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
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
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = sideAt(t) === "R";
  const restX = R ? 1080 - 120 : 120;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1655 + Math.sin(t * 3.1) * 6;
  const hops = [T.gratis0, T.bestia, T.sobrada, T.gratis1];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (t >= CUTS.s15 + 0.3) return null; // en el final saluda dentro del móvil
  return (
    <>
      <div style={{ position: "absolute", left: cx - 130, top: base - 30, width: 260, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos estilo TikTok: 1-3 palabras, letra limpia ----------
type Wd = { w: string; start: number; end: number };
const capWords: Wd[] = (() => {
  const ws = timing.words.map((w) => ({ w: w.w, start: w.start, end: w.end }));
  const i = ws.findIndex((w, k) => k > ws.length - 12 && norm(w.w) === "noticias");
  if (i >= 0 && norm(ws[i + 1]?.w ?? "") === "de") ws.splice(i, 4, { w: "noticiasde.ia", start: ws[i].start, end: ws[i + 3].end });
  return ws.map((w) => ({ ...w, w: w.w.replace(/^IA$/, "IA") }));
})();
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
const KEY = new Set(["gratis", "nvidia", "pendrive", "nemotron", "bolt", "internet", "bestia", "gemma", "google", "8", "4", "6", "270", "lm", "studio", "wifi", "espanol", "negocio", "noticiasdeia", "gigas", "rtx", "5070"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  const top = t >= CUTS.s15 ? 1240 : 1300;
  return (
    <Abs style={{ top, left: 250, right: 250, display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", transform: `scale(${0.92 + 0.08 * p})`, opacity: clamp01(p * 3) }}>
        {c.map((w, k) => {
          const txt = w.w.replace(/^[¿¡]/, "").replace(/[?!,.:]+$/, "").replace(/^noticiasde$/, "noticiasde.ia");
          const key = KEY.has(norm(txt));
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: key ? YEL : "#fff", WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.6)", whiteSpace: "nowrap", textTransform: "none" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

// ---------- marca ----------
const Brand: React.FC = () => (
  <Abs style={{ top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>noticiasde.ia</div>
  </Abs>
);

// cámara: sacudida en los golpes
const useShake = () => {
  const { t } = useT();
  const hits = [T.gratis0, CUTS.s5, T.bestia, T.gemma, T.n270, T.sobrada, T.gratis1];
  let dx = 0, dy = 0;
  hits.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};

export const NemotronReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 2: ficha real en Hugging Face */}
        <Browser src="hf.png" url="huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB" from={CUTS.s2} to={CUTS.s3}
          focus={[{ at: CUTS.s2, x: 540, y: 300, z: 1 }, { at: T.nemotron0 - 0.1, x: 300, y: 120, z: 1.9 }]}
          hl={[{ at: T.nemotron0, x: 120, y: 101, w: 400, h: 28 }]} />
        {/* 3: archivo GGUF de 6,18 GB */}
        <Browser src="hffiles.png" url="huggingface.co/nvidia/…/tree/main" from={CUTS.s3} to={CUTS.s4} h={560} enterFrom="right"
          focus={[{ at: CUTS.s3, x: 540, y: 300, z: 1 }, { at: T.seis0 - 0.15, x: 560, y: 450, z: 1.7 }]}
          hl={[{ at: T.seis0, x: 76, y: 434, w: 480, h: 30 }, { at: T.seis0 + 0.15, x: 484, y: 434, w: 60, h: 30, color: NV }]} />
        <CopyDialog />
        <Offline />
        <Rehook />
        {/* 6: NVIDIA lo dice: "builds on Gemma 4 E4B" */}
        <Browser src="nvresearch.png" url="research.nvidia.com/labs/nemotron/…Bolt-E4B-4GB" from={CUTS.s6} to={CUTS.s6b} enterFrom="zoom"
          focus={[{ at: CUTS.s6, x: 540, y: 330, z: 1.1 }, { at: T.nvidia1 - 0.2, x: 560, y: 500, z: 1.8 }]}
          hl={[{ at: T.nvidia1 - 0.05, x: 282, y: 482, w: 545, h: 28, color: RED }]} />
        {/* 6b: Gemma, de Google DeepMind */}
        <Browser src="gemma.png" url="deepmind.google/models/gemma" from={CUTS.s6b} to={CUTS.s6c} enterFrom="right" rot={-1.5}
          focus={[{ at: CUTS.s6b, x: 540, y: 520, z: 1.25 }, { at: T.google, x: 540, y: 560, z: 1.6 }]} />
        <Pop at={T.google} until={CUTS.s6c - 0.05} x={850} y={430}><div style={{ background: "rgba(0,0,0,0.8)", padding: 24, borderRadius: 22 }}><Logo src="logo_google.svg" h={90} /></div></Pop>
        {/* 6c: base model google/gemma-4-E4B en la ficha */}
        <Browser src="hf_base.png" url="huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB" from={CUTS.s6c} to={CUTS.s7} h={680} enterFrom="left"
          focus={[{ at: CUTS.s6c, x: 850, y: 680, z: 2.0 }]}
          hl={[{ at: T.reentrenado, x: 660, y: 660, w: 380, h: 26 }]} />
        <Retrain />
        {/* 7: 8B total / 4B effective (Jetson AI Lab, NVIDIA) */}
        <Browser src="jetson.png" url="jetson-ai-lab.com/models/Nemotron-3-5-Bolt-E4B-4GB" from={CUTS.s7} to={CUTS.s8} enterFrom="zoom"
          focus={[{ at: CUTS.s7, x: 540, y: 400, z: 1.05 }, { at: T.tiene - 0.15, x: 800, y: 290, z: 2.1 }]}
          hl={[{ at: T.ocho1, x: 845, y: 272, w: 172, h: 30, color: NV }, { at: T.parametros, x: 595, y: 272, w: 92, h: 30 }]} />
        <Params />
        <Vram />
        {/* 10: RTX 5070 (página oficial de NVIDIA) */}
        <Browser src="rtx5070.png" url="nvidia.com/geforce/graphics-cards/50-series/rtx-5070-family" from={CUTS.s10} to={CUTS.s11} h={640} dark enterFrom="right"
          focus={[{ at: CUTS.s10, x: 540, y: 300, z: 1.15 }, { at: T.escupe, x: 700, y: 260, z: 1.4 }]}
          hl={[{ at: T.rtx, x: 60, y: 245, w: 330, h: 90, color: NV, until: T.escupe }]} />
        <Tokens />
        {/* 11: web real de LM Studio */}
        <Browser src="lmstudio.png" url="lmstudio.ai" from={CUTS.s11} to={CUTS.s12} enterFrom="zoom"
          focus={[{ at: CUTS.s11, x: 540, y: 420, z: 1.05 }]}
          hl={[{ at: T.lm, x: 356, y: 382, w: 368, h: 42, color: TEAL }]} />
        <LMCursor />
        <DownloadPill />
        <Search />
        <MenuBarWifi />
        <Reachy />
        {/* 14: la ficha dice "Spanish" y uso comercial */}
        <Browser src="hf_spanish.png" url="huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB" from={CUTS.s14} to={T.gratis1 - 0.1} h={620} enterFrom="right"
          focus={[{ at: CUTS.s14, x: 300, y: 690, z: 1.9 }]}
          hl={[{ at: T.espanol, x: 77, y: 677, w: 56, h: 22, color: NV }]} />
        <Browser src="hf_commercial.png" url="huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB" from={T.gratis1 - 0.1} to={CUTS.s15} h={620} enterFrom="left" rot={1}
          focus={[{ at: T.gratis1 - 0.1, x: 280, y: 675, z: 1.9 }]}
          hl={[{ at: T.gratis1 + 0.1, x: 44, y: 660, w: 465, h: 30, color: NV }]} />
        <Stamp at={T.negocio} until={CUTS.s15} x={540} y={1050} text="USO COMERCIAL" color={NV} size={70} rot={-5} />
        {t >= CUTS.s15 - 0.05 ? <FollowPhone tIn={CUTS.s15} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/nemotron.wav")} /> : null}
    </AbsoluteFill>
  );
};
