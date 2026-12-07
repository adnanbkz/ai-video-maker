// Reel "Claude ya se puede usar desde unas gafas" (Even Realities G2 + Terminal Mode, 2026-12-03). Voz de Adnan.
// Formato Nemotron. Material REAL: vídeos oficiales de evenrealities.com/terminal (cdn.sanity.io), capturas de
// evenrealities.com/terminal ("Supports Claude & Codex", pasos de instalación) y evenrealities.com/smart-glasses
// (tarjetas "Camera-free" y "Just 36 grams", foto de producto con el anillo R1, modelo con las gafas puestas).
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
import timingJson from "../gafas.timing.json";
import envJson from "../gafas.env.json";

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
const CL = "#D97757";
const YEL = "#FFD84A";
const RED = "#FF4D5E";
const GRN = "#3DDC84";
const HUD = "#4CFF7A";
const INK = "#0B0E14";

const T = {
  parecen: A("parecen"),
  son0: A("son", 0),
  even0: A("eveng2"),
  pesan: A("pesan"),
  g36: A("36gramos|36"),
  no0: A("no", 0),
  camara: A("camara"),
  llevan: A("llevan"),
  verde: A("verde"),
  solo: A("solo"),
  invento: A("invento"),
  propia: A("propia"),
  llamado: A("llamado"),
  terminal0: A("terminal", 0),
  pensamos: A("pensamos"),
  claude1: A("claude", 1),
  dentro: A("dentro"),
  pues: A("pues"),
  claude2: A("claude", 2),
  ordenador0: A("ordenador", 0),
  pantalla1: A("pantalla", 1),
  micro: A("micro"),
  cristal1: A("cristal", 1),
  terminado: A("terminado"),
  esperando: A("esperando"),
  hablas: A("hablas"),
  okey: A("okey"),
  toque: A("toque"),
  anillo: A("anillo"),
  vamos: A("vamos"),
  sofa: A("sofa"),
  portatil: A("portatil"),
  entonces: A("entonces"),
  instalas: A("instalas"),
  arrancas: A("arrancas"),
  escaneas: A("escaneas"),
  qr: A("qr"),
  eso: A("eso"),
  seiscientos: A("600|seiscientos"),
  parece: A("parece"),
  sigueme: A("sigueme"),
};

export const CUTS = {
  s1: 0,
  s1b: T.parecen - 0.08,
  s2: T.son0 - 0.08,
  s3: T.pesan - 0.08,
  s4: T.llevan - 0.08,
  s5: T.invento - 0.3,
  s6: T.pensamos - 0.08,
  s7: T.claude2 - 0.08,
  s8: T.cristal1 - 0.25,
  s9: T.hablas - 0.08,
  s9b: T.okey - 0.25,
  s10: T.vamos - 0.08,
  s11: T.entonces - 0.08,
  s12: T.instalas - 0.08,
  s13: T.arrancas - 0.08,
  s14: T.escaneas - 0.08,
  s14b: T.qr + 0.35,
  s15: T.eso - 0.08,
  s16: T.parece - 0.3,
  s17: T.sigueme - 0.1,
};

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`gafas/${f}`);
const CLAUDE = staticFile("claudeoauth/claude_c.svg");

const useWin = (from: number, to: number) => {
  const { t } = useT();
  const sp = useSp();
  const pin = sp(from, 210, 15);
  const pout = ease(t, to - 0.14, 0.14, Easing.in(Easing.cubic));
  return { on: t >= from - 0.02 && t < to + 0.02, pin, pout, t };
};
const enterTf = (e: string, pin: number) =>
  e === "left" ? `translateX(${(1 - pin) * -1100}px)` :
  e === "right" ? `translateX(${(1 - pin) * 1100}px)` :
  e === "zoom" ? `scale(${0.4 + 0.6 * pin})` :
  `translateY(${(1 - pin) * 900}px)`;

// ---------- fondo por bloque ----------
const BGS: { at: number; a: string; b: string; c: string }[] = [
  { at: 0, a: "#04140a", b: "#0b4a24", c: "#4CFF7A44" },
  { at: CUTS.s2, a: "#141018", b: "#4a3a5a", c: "#B9A7FF44" },
  { at: CUTS.s4, a: "#04140a", b: "#0b4a24", c: "#4CFF7A55" },
  { at: CUTS.s5, a: "#1c0e08", b: "#6a3018", c: "#D9775766" },
  { at: CUTS.s6, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s7, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s9, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s10, a: "#04140a", b: "#0b4a24", c: "#4CFF7A44" },
  { at: CUTS.s11, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s15, a: "#1c0e08", b: "#6a3018", c: "#D9775766" },
  { at: CUTS.s17, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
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
type HL = { at: number; x: number; y: number; w: number; h: number; color?: string; until?: number; round?: boolean };
const Browser: React.FC<{
  src: string; url: string; from: number; to: number; x?: number; y?: number; w?: number; h?: number;
  imgW: number; focus?: Focus[]; hl?: HL[]; rot?: number; dark?: boolean; enterFrom?: string; children?: React.ReactNode;
}> = ({ src, url, from, to, x = 60, y = 290, w = 960, h = 880, imgW, focus = [], hl = [], rot = 0, dark, enterFrom = "bottom", children }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const bodyH = h - 96;
  const k = w / imgW;
  let f: Focus = focus[0] ?? { at: from, x: imgW / 2, y: (bodyH / k) / 2, z: 1 };
  for (let i = 1; i < focus.length; i++) {
    const p = ease(t, focus[i].at, 0.55, Easing.inOut(Easing.cubic));
    if (p > 0) f = { at: 0, x: f.x + (focus[i].x - f.x) * p, y: f.y + (focus[i].y - f.y) * p, z: f.z + (focus[i].z - f.z) * p };
  }
  const z = f.z * (1 + (t - from) * 0.015);
  const sc = k * z;
  let tx = w / 2 - f.x * sc;
  let ty = bodyH / 2 - f.y * sc;
  tx = Math.min(0, Math.max(w - imgW * sc, tx));
  ty = Math.min(0, ty);
  return (
    <Abs style={{ left: x, top: y, width: w, height: h, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enterTf(enterFrom, pin)} rotate(${rot}deg) scale(${1 - pout * 0.08})`, transformOrigin: "50% 50%" }}>
      <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", background: dark ? "#111" : "#fff", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.12)" }}>
        <div style={{ height: 96, background: "#202124", display: "flex", alignItems: "center", padding: "0 22px", gap: 10 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
          <div style={{ marginLeft: 18, display: "flex", alignItems: "center", gap: 12, flex: 1, height: 44, borderRadius: 22, background: "#35363a", padding: "0 20px", fontFamily: UI, fontWeight: 500, fontSize: 24, color: "#e8eaed", whiteSpace: "nowrap", overflow: "hidden" }}>
            <svg width="18" height="20" viewBox="0 0 24 24"><path fill="#9aa0a6" d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 9V6a3 3 0 1 1 6 0v4z" /></svg>
            {url}
          </div>
        </div>
        <div style={{ position: "relative", width: w, height: bodyH, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
            <Img src={S(src)} style={{ width: imgW, display: "block" }} />
            {hl.map((r, i) => {
              const p = ease(t, r.at, 0.35);
              if (p <= 0 || (r.until !== undefined && t > r.until)) return null;
              const col = r.color ?? YEL;
              const bw = 4 / sc;
              return <div key={i} style={{ position: "absolute", left: r.x - 8 / sc, top: r.y - 6 / sc, width: r.round ? r.w + 16 / sc : (r.w + 16 / sc) * p, height: r.h + 12 / sc, background: r.round ? "transparent" : `${col}44`, border: `${bw}px solid ${col}`, borderRadius: r.round ? "50%" : 8 / sc, boxShadow: `0 0 ${30 / sc}px ${col}`, opacity: r.round ? p : 1, transform: r.round ? `scale(${1.4 - 0.4 * p})` : undefined }} />;
            })}
          </div>
          {children}
        </div>
      </div>
    </Abs>
  );
};

// ---------- ventana con vídeo real ----------
const VideoWin: React.FC<{ src: string; from: number; to: number; start: number; x?: number; y?: number; w?: number; h?: number; pos?: string; enterFrom?: string; rate?: number; label?: string; children?: React.ReactNode; zoom?: number }> = ({ src, from, to, start, x = 60, y = 290, w = 960, h = 880, pos = "50% 50%", enterFrom = "bottom", rate = 1, label, children, zoom = 1.0 }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const z = zoom * (1 + (t - from) * 0.02);
  return (
    <Abs style={{ left: x, top: y, width: w, height: h, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enterTf(enterFrom, pin)} scale(${1 - pout * 0.08})` }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 34, overflow: "hidden", background: "#000", boxShadow: "0 50px 120px rgba(0,0,0,0.7), 0 0 0 3px rgba(255,255,255,0.14)" }}>
        <Sequence from={Math.round((from - 0.05) * 30)} layout="none">
          <OffthreadVideo src={S(src)} startFrom={Math.round(start * 30)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})` }} />
        </Sequence>
        {label ? (
          <div style={{ position: "absolute", left: 24, top: 22, padding: "8px 18px", borderRadius: 14, background: "rgba(0,0,0,0.6)", fontFamily: UI, fontWeight: 700, fontSize: 24, color: "#e8eaed" }}>{label}</div>
        ) : null}
        {children}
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

const Chip: React.FC<{ text: string; color?: string; size?: number; icon?: React.ReactNode }> = ({ text, color = HUD, size = 46, icon }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px", borderRadius: 20, background: "rgba(5,10,8,0.85)", border: `4px solid ${color}`, boxShadow: `0 0 40px ${color}66`, fontFamily: MONO, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap" }}>
    {icon}{text}
  </div>
);

const ClaudeLogo: React.FC<{ s?: number; glow?: boolean }> = ({ s = 1, glow = true }) => (
  <div style={{ width: 170 * s, height: 170 * s, borderRadius: 42 * s, background: "#F5F0E8", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: glow ? `0 0 60px ${CL}aa, 0 20px 50px rgba(0,0,0,0.5)` : "0 20px 50px rgba(0,0,0,0.5)" }}>
    <Img src={CLAUDE} style={{ width: 120 * s, height: 120 * s }} />
  </div>
);

const Badge: React.FC<{ n: number; color?: string; s?: number }> = ({ n, color = CL, s = 1 }) => (
  <div style={{ width: 120 * s, height: 120 * s, borderRadius: "50%", background: color, border: `${6 * s}px solid #fff`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70 * s, color: "#fff", boxShadow: `0 0 50px ${color}` }}>{n}</div>
);

const Photo: React.FC<{ src: string; from: number; to: number; x?: number; y?: number; w?: number; h?: number; pos?: string; z0?: number; z1?: number; enterFrom?: string; children?: React.ReactNode }> = ({ src, from, to, x = 90, y = 300, w = 900, h = 860, pos = "50% 40%", z0 = 1.0, z1 = 1.15, enterFrom = "zoom", children }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const z = z0 + (z1 - z0) * clamp01((t - from) / Math.max(0.5, to - from));
  return (
    <Abs style={{ left: x, top: y, width: w, height: h, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enterTf(enterFrom, pin)} scale(${1 - pout * 0.08})` }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 34, overflow: "hidden", background: "#eee", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 3px rgba(255,255,255,0.14)" }}>
        <Img src={S(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos }} />
        {children}
      </div>
    </Abs>
  );
};

// ---------- ESCENA 1: gancho. Claude Code dentro del cristal (vídeo oficial) ----------
const Hook: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <VideoWin src="v07_terminal.mp4" from={0} to={CUTS.s1b} start={0} pos="50% 12%" enterFrom="none" zoom={1.05} />
      <Pop at={0.12} until={CUTS.s1b - 0.05} x={850} y={1060}><ClaudeLogo s={1.05} /></Pop>
      {t < CUTS.s1b ? (
        <Abs style={{ left: 60, top: 290, width: 960, height: 880, borderRadius: 34, boxShadow: `inset 0 0 0 4px ${HUD}`, opacity: 0.5 + 0.3 * Math.sin(t * 8) }} />
      ) : null}
    </>
  );
};

// ---------- ESCENA 7: ¿Claude dentro de las gafas? Pues no ----------
const Inside: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS.s6, to = CUTS.s7;
  if (t < from - 0.02 || t > to + 0.1) return null;
  const pin = sp(from, 200, 15);
  const out = ease(t, to - 0.14, 0.14);
  const fly = ease(t, T.claude1 - 0.1, 0.9, Easing.inOut(Easing.cubic));
  const back = ease(t, T.pues, 0.4, Easing.out(Easing.back(1.6)));
  const lx = 820 - 380 * fly + 380 * back;
  const ly = 420 + 330 * fly - 330 * back;
  const ls = 1 - 0.55 * fly + 0.55 * back;
  const q = sp(T.dentro, 240, 12);
  return (
    <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - out }}>
      <Abs style={{ left: 90, top: 520, width: 900, height: 560, transform: `scale(${0.6 + 0.4 * pin})`, opacity: clamp01(pin * 2) }}>
        <div style={{ width: 900, height: 560, borderRadius: 34, overflow: "hidden", background: "#eee", boxShadow: "0 50px 120px rgba(0,0,0,0.65)" }}>
          <Img src={S("hero_ring.png")} style={{ width: 1300, marginLeft: -60, marginTop: -40 }} />
        </div>
      </Abs>
      <Abs style={{ left: lx - 85 * ls, top: ly - 85 * ls, transform: `scale(${ls})`, transformOrigin: "0 0", opacity: clamp01(pin * 2) }}><ClaudeLogo /></Abs>
      {t >= T.dentro && t < T.pues ? (
        <Abs style={{ left: 540, top: 470, transform: `translate(-50%,-50%) scale(${q}) rotate(${Math.sin(t * 6) * 4}deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 260, color: YEL, WebkitTextStroke: "8px #000", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,0.8)" }}>?</Abs>
      ) : null}
    </Abs>
  );
};

// ---------- ESCENA 8: Claude en tu ordenador -> las gafas son pantalla + micro ----------
const Bridge: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS.s7, to = CUTS.s8;
  if (t < from - 0.02 || t > to + 0.1) return null;
  const out = ease(t, to - 0.14, 0.14);
  const a = sp(from, 200, 15);
  const b = sp(T.claude2 + 0.9, 200, 15);
  const dash = (t * 140) % 40;
  return (
    <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - out }}>
      <Abs style={{ left: 90, top: 290, width: 900, height: 470, transform: `translateX(${(1 - a) * -1100}px)` }}>
        <div style={{ width: 900, height: 470, borderRadius: 30, overflow: "hidden", background: "#000", boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 0 3px rgba(255,255,255,0.14)" }}>
          <Img src={S("laptop.png")} style={{ width: 900, marginTop: -80 }} />
        </div>
      </Abs>
      <Pop at={T.claude2 + 0.05} until={to} x={860} y={350}><ClaudeLogo s={0.8} /></Pop>
      <Pop at={T.ordenador0} until={to} x={300} y={700}><Chip text="Claude Code" color={CL} size={40} /></Pop>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={540} y1={770} x2={540} y2={850} stroke={HUD} strokeWidth={8} strokeDasharray="20 20" strokeDashoffset={-dash} opacity={b} />
      </svg>
      <Abs style={{ left: 190, top: 860, width: 700, height: 330, opacity: clamp01(b * 2), transform: `translateY(${(1 - b) * 60}px)` }}>
        <div style={{ width: 700, height: 330, borderRadius: 30, overflow: "hidden", background: "#eee", boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
          <Img src={S("hero_ring.png")} style={{ width: 1000, marginLeft: -40, marginTop: -20 }} />
        </div>
      </Abs>
      <Pop at={T.pantalla1} until={to} x={250} y={1170}><Chip text="pantalla" size={40} /></Pop>
      <Pop at={T.micro} until={to} x={830} y={1170}><Chip text="micro" size={40} color={YEL} /></Pop>
    </Abs>
  );
};

// ---------- ESCENA 12: ¿cómo lo pruebas? 3 pasos ----------
const Steps: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS.s11, to = CUTS.s12;
  if (t < from - 0.02 || t > to + 0.1) return null;
  const out = ease(t, to - 0.12, 0.12);
  const items = [["npm", "install"], ["even-terminal", ""], ["QR", "app"]];
  return (
    <Abs style={{ left: 90, top: 360, width: 900, opacity: 1 - out }}>
      {items.map(([a], i) => {
        const p = sp(from + 0.12 + i * 0.22, 240, 13);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, marginBottom: 46, transform: `translateX(${(1 - p) * 900}px)`, opacity: clamp01(p * 2) }}>
            <Badge n={i + 1} />
            <div style={{ flex: 1, height: 120, borderRadius: 26, background: "rgba(10,12,16,0.9)", border: "3px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", padding: "0 34px", fontFamily: MONO, fontWeight: 700, fontSize: 50, color: HUD }}>
              {a}
            </div>
          </div>
        );
      })}
    </Abs>
  );
};

// ---------- mascota a un lado ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.0, side: "R" },
  { at: CUTS.s3, side: "L" },
  { at: CUTS.s5, side: "R" },
  { at: CUTS.s7, side: "L" },
  { at: CUTS.s9, side: "R" },
  { at: CUTS.s11, side: "L" },
  { at: CUTS.s15, side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.parecen, g: "explain" }, { at: T.even0, g: "point" }, { at: T.g36, g: "cheer" },
  { at: T.camara, g: "shrug" }, { at: T.verde, g: "explain" }, { at: T.invento, g: "shrug" }, { at: T.propia, g: "point" },
  { at: T.pensamos, g: "shrug" }, { at: T.pues, g: "point" }, { at: T.claude2, g: "explain" }, { at: T.cristal1, g: "point" },
  { at: T.hablas, g: "explain" }, { at: T.anillo, g: "point" }, { at: T.sofa, g: "cheer" }, { at: T.entonces, g: "shrug" },
  { at: T.instalas, g: "point" }, { at: T.eso, g: "explain" }, { at: T.parece, g: "shrug" }, { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const HOPS = [T.g36, T.propia, T.pues, T.sofa, T.seiscientos];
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
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : ease(t, CUTS.s17 - 0.2, 0.2);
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
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%", opacity: t >= CUTS.s17 + 0.3 ? 0 : 1 }} />
    </>
  );
};

// ---------- subtítulos 1-3 palabras ----------
type Wd = { w: string; start: number; end: number };
const capWords: Wd[] = [];
timing.words.forEach((w) => {
  // "Even G2." viene como una palabra: se parte para los subtítulos
  const parts = [w.w];
  if (parts.length === 1) capWords.push({ w: w.w, start: w.start, end: w.end });
  else parts.forEach((p, i) => capWords.push({ w: p, start: w.start + ((w.end - w.start) * i) / parts.length, end: w.start + ((w.end - w.start) * (i + 1)) / parts.length }));
});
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
const KEY = new Set(["claude", "gafas", "even", "g2", "36", "gramos", "camara", "verde", "terminal", "mode", "marca", "ordenador", "pantalla", "micro", "anillo", "sofa", "portatil", "qr", "600", "dolares", "noticiasde.ia", "code", "okey"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  const top = t >= CUTS.s17 ? 1240 : 1300;
  return (
    <Abs style={{ top, left: 260, right: 260, display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", transform: `scale(${0.92 + 0.08 * p})`, opacity: clamp01(p * 3) }}>
        {c.map((w, k) => {
          let txt = w.w.replace(/^[¿¡]/, "").replace(/[?!,:]+$/, "").replace(/\.$/, "");
          if (norm(txt) === "noticiasde.ia") txt = "noticiasde.ia";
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

export const SHAKES = [T.g36, T.camara, T.propia, T.pues, T.portatil, T.seiscientos];
const useShake = () => {
  const { t } = useT();
  let dx = 0, dy = 0;
  SHAKES.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};

// coordenadas de las capturas (px de la imagen)
// t_hero.png 2880x1366: "Supports Claude & Codex" ~ (209,1272)-(900,1337); "Always in touch…" ~ (1908,790)-(2693,977)
// cards2.png 1082x954: "Camera-free. By design." (65,703) 326x34; "Just 36 grams." (589,703) 205x34
// t_how.png 2160x2400: "See what is running, blocked, or waiting…" (732,442) 660x104; tarjeta 3 texto ring tap (1430,1934) 658x118
// hero_ring.png 1650x560: anillo ~ (1385,290)-(1545,500)
export const GafasReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 1b: parecen gafas normales (modelo con las G2 puestas) */}
        <Photo src="man.png" from={CUTS.s1b} to={CUTS.s2} pos="50% 35%" z0={1.0} z1={1.35} enterFrom="right" />
        {/* 2: son las Even G2 (foto oficial) */}
        <Browser src="hero_ring.png" url="evenrealities.com/smart-glasses" from={CUTS.s2} to={CUTS.s3} imgW={1650} enterFrom="left" y={400} h={620}
          focus={[{ at: CUTS.s2, x: 640, y: 290, z: 1.6 }]} />
        <Pop at={T.even0} until={CUTS.s3 - 0.05} x={540} y={1060}><Chip text="Even G2" color="#fff" size={56} /></Pop>
        {/* 3: 36 gramos y sin cámara (tarjetas oficiales) */}
        <Browser src="cards2.png" url="evenrealities.com/smart-glasses" from={CUTS.s3} to={CUTS.s4} imgW={1082} enterFrom="bottom"
          focus={[{ at: CUTS.s3, x: 800, y: 520, z: 1.7 }, { at: T.no0 - 0.25, x: 270, y: 520, z: 1.7 }]}
          hl={[{ at: T.g36, x: 589, y: 703, w: 205, h: 34, color: YEL, until: T.no0 }, { at: T.camara - 0.1, x: 65, y: 703, w: 326, h: 34, color: RED }]} />
        <Stamp at={T.g36 + 0.05} until={T.no0 - 0.1} x={540} y={1080} text="36 g" color={YEL} size={110} rot={-6} />
        <Stamp at={T.camara} until={CUTS.s4} x={540} y={1080} text="SIN CÁMARA" color={RED} size={86} rot={5} />
        {/* 4: pantalla verde en el cristal que solo ves tú (vídeo oficial) */}
        <VideoWin src="v09_terminal.mp4" from={CUTS.s4} to={CUTS.s5} start={0.2} enterFrom="zoom" />
        <Pop at={T.solo} until={CUTS.s5 - 0.05} x={540} y={1060}><Chip text="solo tú" size={48} /></Pop>
        {/* 5: lo saca la propia marca: evenrealities.com/terminal "Supports Claude & Codex" */}
        <Browser src="t_hero.png" url="evenrealities.com/terminal" from={CUTS.s5} to={CUTS.s6} imgW={2880} dark enterFrom="right"
          focus={[{ at: CUTS.s5, x: 1400, y: 700, z: 1.15 }, { at: T.propia - 0.3, x: 560, y: 1000, z: 2.0 }, { at: T.llamado - 0.2, x: 2250, y: 880, z: 1.9 }]}
          hl={[{ at: T.propia, x: 209, y: 1272, w: 691, h: 65, color: CL, until: T.llamado + 0.1 }, { at: T.terminal0 - 0.1, x: 1908, y: 790, w: 785, h: 187, color: HUD }]} />
        <Stamp at={T.propia + 0.1} until={T.llamado - 0.1} x={540} y={1090} text="OFICIAL" color={GRN} size={100} rot={-6} />
        <Pop at={T.terminal0} until={CUTS.s6 - 0.05} x={540} y={1080}><Chip text="Terminal Mode" size={54} /></Pop>
        {/* 6: ¿Claude dentro de las gafas? Pues no. */}
        <Inside />
        <Stamp at={T.pues} until={CUTS.s7} x={540} y={1120} text="PUES NO" color={RED} size={110} rot={-7} />
        {/* 7: Claude sigue en tu ordenador; gafas = pantalla + micro */}
        <Bridge />
        {/* 8: en el cristal ves qué hace Claude (vídeo oficial, HUD sobre el portátil) */}
        <VideoWin src="v07_terminal.mp4" from={CUTS.s8} to={CUTS.s9} start={3.0} pos="50% 30%" enterFrom="left" zoom={1.25} />
        <Pop at={T.terminado} until={CUTS.s9 - 0.05} x={290} y={1080}><Chip text="✓ terminado" size={40} /></Pop>
        <Pop at={T.esperando} until={CUTS.s9 - 0.05} x={790} y={1080}><Chip text="esperando" size={40} color={YEL} /></Pop>
        {/* 9: le hablas (tap and hold para voz) y okey con un toque en el anillo */}
        <Browser src="t_how.png" url="evenrealities.com/terminal" from={CUTS.s9} to={CUTS.s9b} imgW={2160} dark enterFrom="right"
          focus={[{ at: CUTS.s9, x: 1760, y: 1990, z: 2.3 }]}
          hl={[{ at: T.hablas + 0.15, x: 1430, y: 1992, w: 600, h: 60, color: HUD }]} />
        <Browser src="hero_ring.png" url="evenrealities.com/smart-glasses" from={CUTS.s9b} to={CUTS.s10} imgW={1650} enterFrom="zoom" y={400} h={620}
          focus={[{ at: CUTS.s9b, x: 900, y: 290, z: 1.6 }, { at: T.toque - 0.2, x: 1400, y: 380, z: 2.6 }]}
          hl={[{ at: T.anillo - 0.1, x: 1385, y: 285, w: 165, h: 220, color: YEL, round: true }]} />
        <Stamp at={T.okey + 0.05} until={T.anillo - 0.1} x={540} y={1090} text="OKEY" color={GRN} size={100} rot={-6} />
        {/* 10: desde el sofá sin mirar el portátil (#CodeInTheWild, vídeo oficial) */}
        <VideoWin src="v07_terminal.mp4" from={CUTS.s10} to={CUTS.s11} start={8.0} pos="50% 45%" enterFrom="bottom" />
        <Stamp at={T.portatil} until={CUTS.s11} x={540} y={1080} text="SIN PORTÁTIL" color={YEL} size={80} rot={5} />
        {/* 11: ¿cómo lo pruebas? 3 pasos */}
        <Steps />
        {/* 12: paso 1 npm install */}
        <VideoWin src="v02_terminal.mp4" from={CUTS.s12} to={CUTS.s13} start={2.0} h={640} y={380} pos="35% 30%" zoom={1.9} enterFrom="right" label="Terminal" />
        <Pop at={CUTS.s12 + 0.12} until={CUTS.s13 - 0.05} x={130} y={380}><Badge n={1} /></Pop>
        {/* 13: paso 2 arrancas even-terminal --provider claude */}
        <VideoWin src="v02_terminal.mp4" from={CUTS.s13} to={CUTS.s14} start={7.3} h={640} y={380} pos="30% 30%" zoom={1.9} enterFrom="none" label="Terminal" />
        <Pop at={CUTS.s13 + 0.05} until={CUTS.s14 - 0.05} x={130} y={380}><Badge n={2} /></Pop>
        {/* 14: paso 3 QR + app de Even */}
        <VideoWin src="v02_terminal.mp4" from={CUTS.s14} to={CUTS.s14b} start={9.2} h={640} y={380} pos="30% 60%" zoom={1.6} enterFrom="none" label="Terminal" />
        <VideoWin src="v04_terminal.mp4" from={CUTS.s14b} to={CUTS.s15} start={4.0} pos="50% 50%" zoom={1.9} enterFrom="right" label="Even App" />
        <Pop at={CUTS.s14 + 0.05} until={CUTS.s15 - 0.05} x={130} y={380}><Badge n={3} /></Pop>
        {/* 15: precio */}
        <Browser src="hero_ring.png" url="evenrealities.com/smart-glasses" from={CUTS.s15} to={CUTS.s16} imgW={1650} enterFrom="left" y={400} h={620}
          focus={[{ at: CUTS.s15, x: 760, y: 290, z: 1.6 }]} />
        <Stamp at={T.seiscientos} until={CUTS.s16} x={540} y={1060} text="599 $" color={YEL} size={120} rot={-6} />
        {/* 16: ¿qué te parece? */}
        <Photo src="man.png" from={CUTS.s16} to={CUTS.s17} pos="50% 35%" z0={1.25} z1={1.0} enterFrom="zoom" />
        {t >= CUTS.s17 - 0.05 ? <FollowPhone tIn={CUTS.s17} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/gafas.wav")} /> : null}
    </AbsoluteFill>
  );
};
