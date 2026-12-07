// Reel "Google ha metido una IA en tu móvil que funciona en modo avión" (Gemma 4 E2B en Google AI Edge Gallery), 2026-12-02. Voz de Adnan.
// Formato Nemotron con material REAL: DeepMind (Gemma 4), Hugging Face (litert-community, Nemotron Bolt), GitHub google-ai-edge/gallery
// (model_allowlists 1_0_23.json), ficha de Google Play y las pantallas oficiales de la app que salen en la ficha.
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
import timingJson from "../gemma.timing.json";
import envJson from "../gemma.env.json";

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
const GB = "#4285F4"; // azul Google
const GG = "#34A853";

const T = {
  ia: A("IA", 0),
  modo0: A("modo", 0),
  avion0: A("avión", 0),
  se0: A("se", 0),
  gemma0: A("gemma", 0),
  no0: A("no", 0),
  web: A("web"),
  chat: A("chat"),
  nube: A("nube"),
  se1: A("se", 1),
  descarga: A("descarga"),
  entera: A("entera"),
  pesa: A("pesa"),
  dos: A("2"),
  medio: A("medio"),
  lo0: A("lo", 0),
  preguntas0: A("preguntas", 0),
  sale: A("sale"),
  telefono: A("teléfono"),
  como0: A("como", 0),
  curiosidad: A("curiosidad"),
  cerebro: A("cerebro"),
  dentro: A("dentro"),
  ia1: A("IA", 1),
  pendrive: A("pendrive"),
  nvidia: A("nvidia"),
  movil2: A("móvil", 2),
  tambien: A("también"),
  ve: A("ve"),
  oye: A("oye"),
  haces: A("haces"),
  foto: A("foto"),
  dice: A("dice"),
  hablas: A("hablas"),
  transcribe: A("transcribe"),
  traduce: A("traduce"),
  sin: A("sin"),
  movil3: A("móvil", 3),
  necesitas: A("necesitas"),
  pues: A("pues"),
  android: A("android"),
  ocho: A("8"),
  ram: A("ram"),
  como1: A("como", 1),
  descargas: A("descargas"),
  edge: A("edge"),
  play: A("play"),
  eliges: A("eliges"),
  gemma1: A("gemma", 1),
  e2b: A("e2b"),
  das: A("das"),
  descargar: A("descargar"),
  activas: A("activas"),
  avion1: A("avión", 1),
  preguntas1: A("preguntas", 1),
  quieras: A("quieras"),
  gratis: A("gratis"),
  sigueme: A("sígueme"),
};

export const CUTS = {
  s1: 0,
  s2: T.se0 - 0.08,
  s3: T.no0 - 0.08,
  s4: T.se1 - 0.08,
  s5: T.pesa - 0.08,
  s6: T.lo0 - 0.1,
  s6b: T.sale - 0.1,
  s7: T.como0 - 0.12,
  s7b: T.cerebro - 0.1,
  s7c: T.pendrive - 0.5,
  s8: T.movil2 - 0.25,
  s9: T.haces - 0.1,
  s10: T.hablas - 0.1,
  s10b: T.traduce - 0.18,
  s11: T.movil3 - 0.2,
  s12: T.pues - 0.08,
  s13: T.como1 - 0.08,
  s14: T.descargas - 0.08,
  s15: T.eliges - 0.08,
  s16: T.activas - 0.08,
  s16b: T.preguntas1 - 0.15,
  s17: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`gemma/${f}`);

// ventana visible entre [from, to) con entrada y salida
const useWin = (from: number, to: number) => {
  const { t } = useT();
  const sp = useSp();
  const pin = sp(from, 210, 15);
  const pout = ease(t, to - 0.14, 0.14, Easing.in(Easing.cubic));
  return { on: t >= from - 0.02 && t < to + 0.02, pin, pout, t };
};


const BGS: { at: number; a: string; b: string; c: string }[] = [
  { at: 0, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s3, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s4, a: "#04170c", b: "#0c5a2c", c: "#34A85355" },
  { at: CUTS.s6, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s7, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s7c, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s8, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s10, a: "#1a0f05", b: "#5a3300", c: "#FBBC0544" },
  { at: CUTS.s11, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s13, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s14, a: "#04170c", b: "#0c5a2c", c: "#34A85355" },
  { at: CUTS.s16, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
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

const Check: React.FC<{ s: number; color?: string }> = ({ s, color = "#28c840" }) => (
  <div style={{ width: 110 * s, height: 110 * s, borderRadius: "50%", background: color, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${color}` }}>
    <svg width={60 * s} height={60 * s} viewBox="0 0 24 24"><path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

// ---------- iconos ----------
const PLANE = "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";
const Plane: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d={PLANE} fill={color} /></svg>
);
const Badge: React.FC<{ s: number; on: boolean }> = ({ s, on }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: on ? GB : "rgba(0,0,0,0.7)", border: `${s * 0.04}px solid ${on ? "#cfe0ff" : "rgba(255,255,255,0.5)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? `0 0 ${s * 0.4}px ${GB}` : "0 20px 50px rgba(0,0,0,0.5)" }}>
    <Plane s={s * 0.58} />
  </div>
);
const StepNum: React.FC<{ n: number; at: number; until: number; x: number }> = ({ n, at, until, x }) => (
  <Pop at={at} until={until} x={x} y={1250}>
    <div style={{ width: 150, height: 150, borderRadius: "50%", background: YEL, border: "8px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: "#000", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>{n}</div>
  </Pop>
);

// ---------- móvil con captura real de la app (pantallas de la ficha de Google Play) ----------
const SW = 586, SH = 1260; // tamaño de las capturas recortadas
const Phone: React.FC<{
  src?: string; x: number; y: number; w: number; from: number; to: number; rot?: number; enterFrom?: "bottom" | "left" | "right" | "zoom";
  plane?: number; children?: React.ReactNode; dim?: number; glow?: string;
}> = ({ src, x, y, w, from, to, rot = 0, enterFrom = "bottom", plane = 0, children, dim = 0, glow }) => {
  const { on, pin, pout } = useWin(from, to);
  if (!on) return null;
  const k = w / SW;
  const h = SH * k;
  const B = 16;
  const enter =
    enterFrom === "left" ? `translateX(${(1 - pin) * -1100}px)` :
    enterFrom === "right" ? `translateX(${(1 - pin) * 1100}px)` :
    enterFrom === "zoom" ? `scale(${0.4 + 0.6 * pin})` :
    `translateY(${(1 - pin) * 1100}px)`;
  return (
    <Abs style={{ left: x - B, top: y - B, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enter} rotate(${rot}deg)`, transformOrigin: "50% 50%" }}>
      <div style={{ width: w + 2 * B, height: h + 2 * B, borderRadius: 64, background: "#0d0d10", padding: B, boxSizing: "border-box", boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 0 3px rgba(255,255,255,0.18)${glow ? `, 0 0 90px ${glow}` : ""}` }}>
        <div style={{ position: "relative", width: w, height: h, borderRadius: 50, overflow: "hidden", background: "#fff" }}>
          {src ? <Img src={S(src)} style={{ width: w, height: h, display: "block" }} /> : null}
          {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dim})` }} /> : null}
          {plane > 0 ? (
            // icono de modo avión en la barra de estado, tapando el wifi/cobertura de la captura
            <div style={{ position: "absolute", right: 10 * k, top: 4 * k, height: 34 * k, width: 130 * k, background: src === "scr_s3.png" ? "#000" : "#fff", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 * k, paddingRight: 14 * k, opacity: plane }}>
              <Plane s={26 * k} color={src === "scr_s3.png" ? "#fff" : "#111"} />
              <div style={{ width: 34 * k, height: 17 * k, borderRadius: 4 * k, background: src === "scr_s3.png" ? "#fff" : "#111" }} />
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transform: `scale(${k})`, transformOrigin: "0 0" }}>{children}</div>
        </div>
      </div>
    </Abs>
  );
};
// resaltado dentro del móvil, en px de la captura (586x1260)
const PH: React.FC<{ at: number; x: number; y: number; w: number; h: number; color?: string; until?: number }> = ({ at, x, y, w, h, color = YEL, until = 999 }) => {
  const { t } = useT();
  const p = ease(t, at, 0.3);
  if (p <= 0 || t > until) return null;
  return <div style={{ position: "absolute", left: x - 8, top: y - 6, width: (w + 16) * p, height: h + 12, background: `${color}44`, border: `6px solid ${color}`, borderRadius: 12, boxShadow: `0 0 30px ${color}` }} />;
};
const Tap: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const { t } = useT();
  const p = (t - at) / 0.5;
  if (p < -0.6 || p > 1) return null;
  const app = ease(t, at - 0.6, 0.4);
  return (
    <>
      {p > 0 ? <div style={{ position: "absolute", left: x - 70 * p, top: y - 70 * p, width: 140 * p, height: 140 * p, borderRadius: "50%", border: "8px solid rgba(66,133,244,0.9)", opacity: 1 - p }} /> : null}
      <div style={{ position: "absolute", left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: "50%", background: "rgba(255,255,255,0.85)", border: "5px solid #333", opacity: app * (p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1), transform: `scale(${p > 0 && p < 0.3 ? 0.8 : 1})` }} />
    </>
  );
};

// ---------- ESCENA 1: gancho. Móvil real con Google AI Edge Gallery + modo avión desde el fotograma 0 ----------
const Hook: React.FC = () => {
  const { t } = useT();
  if (t > CUTS.s2 + 0.1) return null;
  const out = ease(t, CUTS.s2 - 0.12, 0.12);
  const planeOn = ease(t, T.modo0 - 0.1, 0.25);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1 + t * 0.03})`, transformOrigin: "50% 45%" }}>
        <Phone src="scr_s1.png" x={350} y={470} w={380} from={-1} to={CUTS.s2 + 0.5} rot={-4 + Math.sin(t * 2) * 1.5} plane={1} glow={planeOn > 0.5 ? GB : undefined} />
      </Abs>
      {/* logo de Google real arriba, visible en el fotograma 0 */}
      <Abs style={{ left: 540, top: 340, transform: `translate(-50%,-50%) scale(${0.94 + Math.sin(t * 3) * 0.02})` }}>
        <div style={{ background: "#fff", padding: "20px 38px", borderRadius: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
          <Img src={S("google_wordmark.svg")} style={{ height: 70, display: "block" }} />
        </div>
      </Abs>
      {/* botón de modo avión que se enciende */}
      <Abs style={{ left: 880, top: 700, transform: `translate(-50%,-50%) scale(${1 + planeOn * 0.15}) rotate(${(1 - planeOn) * -20}deg)` }}>
        <Badge s={210} on={planeOn > 0.5} />
      </Abs>
      {/* chip "IA" que entra en el móvil */}
      <Pop at={T.ia - 0.05} until={T.modo0} x={200} y={800}>
        <div style={{ width: 170, height: 170, borderRadius: 30, background: "linear-gradient(145deg,#102040,#060c1a)", border: `6px solid ${GB}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 86, color: "#fff", boxShadow: `0 0 70px ${GB}` }}>IA</div>
      </Pop>
      <Stamp at={T.avion0 + 0.05} x={540} y={1140} text="MODO AVIÓN" color={GB} rot={-6} size={96} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: no es una web ni un chat en la nube ----------
const NoCloud: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s3, CUTS.s4);
  if (!on) return null;
  const x1 = ease(t, T.web, 0.25);
  const x2 = ease(t, T.nube, 0.25);
  const Item: React.FC<{ label: string; icon: React.ReactNode; xo: number; at: number }> = ({ label, icon, xo, at }) => {
    const sp = useSp();
    const p = sp(at - 0.15, 260, 14);
    return (
      <div style={{ position: "relative", width: 400, height: 400, borderRadius: 40, background: "rgba(16,18,24,0.92)", border: "3px solid rgba(255,255,255,0.15)", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${p})` }}>
        {icon}
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>{label}</div>
        <svg width="400" height="400" viewBox="0 0 400 400" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M60 60 L${60 + 280 * xo} ${60 + 280 * xo}`} stroke={RED} strokeWidth="26" strokeLinecap="round" />
          <path d={`M340 60 L${340 - 280 * clamp01(xo * 2 - 1)} ${60 + 280 * clamp01(xo * 2 - 1)}`} stroke={RED} strokeWidth="26" strokeLinecap="round" opacity={xo > 0.5 ? 1 : 0} />
        </svg>
      </div>
    );
  };
  return (
    <Abs style={{ left: 90, top: 420, width: 900, display: "flex", justifyContent: "space-between", opacity: clamp01(pin * 2) * (1 - pout) }}>
      <Item label="Web" at={CUTS.s3 + 0.05} xo={x1} icon={
        <svg width="190" height="190" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" stroke="#8ab4f8" strokeWidth="1.6" fill="none" /><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" stroke="#8ab4f8" strokeWidth="1.6" fill="none" /></svg>} />
      <Item label="Nube" at={T.chat - 0.1} xo={x2} icon={
        <svg width="210" height="190" viewBox="0 0 26 22"><path d="M7 18h12a5 5 0 0 0 .6-9.96A7 7 0 0 0 6.2 9.2 4.5 4.5 0 0 0 7 18z" fill="#e8eaed" /><rect x="9" y="10" width="8" height="5" rx="1.6" fill="#8B7CFF" /></svg>} />
    </Abs>
  );
};

// ---------- ESCENA 4: se descarga entera en tu móvil ----------
const DownloadPhone: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.descarga, T.pesa - T.descarga - 0.3, Easing.inOut(Easing.quad));
  return (
    <>
      <Phone src="scr_s8.png" x={310} y={300} w={460} from={CUTS.s4} to={CUTS.s5} enterFrom="right" rot={3} dim={0.45}>
        <div style={{ position: "absolute", left: 40, top: 470, width: 506, borderRadius: 30, background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", padding: 30, boxSizing: "border-box", fontFamily: UI }}>
          <div style={{ fontWeight: 700, fontSize: 32, color: "#111" }}>Gemma-4-E2B-it</div>
          <div style={{ marginTop: 18, height: 22, borderRadius: 11, background: "#e3e7ee", overflow: "hidden" }}>
            <div style={{ width: `${p * 100}%`, height: "100%", background: GB }} />
          </div>
          <div style={{ marginTop: 14, fontWeight: 700, fontSize: 28, color: "#444" }}>{p >= 0.999 ? "Descargado en el móvil" : `Descargando… ${Math.round(p * 100)} %`}</div>
        </div>
      </Phone>
      {p >= 0.999 && t < CUTS.s5 ? <Pop at={T.pesa - 0.35} until={CUTS.s5 - 0.05} x={890} y={420}><Check s={1} /></Pop> : null}
    </>
  );
};

// ---------- ESCENA 6: lo que le preguntas no sale del teléfono ----------
const Private: React.FC = () => {
  const { t } = useT();
  const lockP = ease(t, T.sale - 0.3, 0.3);
  return (
    <Phone src="scr_s7.png" x={320} y={290} w={440} from={CUTS.s6} to={CUTS.s6b} enterFrom="zoom" plane={1} dim={0.25}>
      {[0, 1, 2].map((i) => {
        const tt = t - T.lo0 - i * 0.2;
        if (tt < 0) return null;
        const bx = 40 + i * 130 + Math.sin(tt * 3 + i) * 70;
        const by = 300 + Math.abs(Math.sin(tt * 2.4 + i * 1.3)) * 600;
        return <div key={i} style={{ position: "absolute", left: bx, top: by, padding: "20px 30px", borderRadius: 34, background: i % 2 ? GB : "#f1f3f4", color: i % 2 ? "#fff" : "#111", fontFamily: UI, fontWeight: 700, fontSize: 38, boxShadow: "0 10px 30px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>{["Mi DNI…", "Mi salud", "Mi empresa"][i]}</div>;
      })}
      {lockP > 0 ? <div style={{ position: "absolute", inset: 0, border: `${16 * lockP}px solid ${TEAL}`, borderRadius: 50, boxShadow: `inset 0 0 90px ${TEAL}` }} /> : null}
    </Phone>
  );
};
const Lock: React.FC = () => (
  <Pop at={T.sale - 0.1} until={CUTS.s6b - 0.05} x={850} y={420}>
    <div style={{ width: 190, height: 190, borderRadius: "50%", background: "rgba(0,0,0,0.8)", border: `6px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${TEAL}` }}>
      <svg width="110" height="110" viewBox="0 0 24 24"><path fill={TEAL} d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 9V6a3 3 0 1 1 6 0v4z" /></svg>
    </div>
  </Pop>
);

// ---------- ESCENA 7: re-gancho, "y como curiosidad" ----------
const Rehook: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s7, CUTS.s7b);
  if (!on) return null;
  const flash = 1 - ease(t, CUTS.s7, 0.25);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.7 }} />
      <Abs style={{ left: 540, top: 720, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pin}) rotate(${Math.sin(t * 40) * (1 - ease(t, CUTS.s7, 0.5)) * 4}deg)`, opacity: 1 - pout }}>
        <div style={{ position: "relative", width: 660, height: 660, borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: `8px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 120px ${RED}88` }}>
          <Img src={S("pd_8gb_hp_pendrive.jpg")} style={{ height: 500, borderRadius: 20, transform: "rotate(-14deg)" }} />
          <div style={{ position: "absolute", fontFamily: SANS, fontWeight: 900, fontSize: 360, color: "#fff", textShadow: `0 0 50px ${RED}, 0 10px 0 #000` }}>?</div>
        </div>
      </Abs>
      <Stamp at={T.curiosidad} x={540} y={1140} text="CURIOSIDAD" color={RED} size={92} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 7c: la IA del pendrive de NVIDIA = Gemma 4 por dentro ----------
const PendriveGemma: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s7c, CUTS.s8);
  if (!on) return null;
  const chip = ease(t, T.pendrive, 0.4);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 120, top: 330, transform: `translateX(${(1 - pin) * -1100}px) rotate(-6deg)` }}>
        <div style={{ width: 460, height: 740, borderRadius: 26, overflow: "hidden", border: "6px solid #fff", boxShadow: `0 50px 120px rgba(0,0,0,0.7), 0 0 ${90 * chip}px ${NV}` }}>
          <Img src={S("pd_8gb_hp_pendrive.jpg")} style={{ width: 460, height: 740, objectFit: "cover" }} />
        </div>
      </Abs>
      <Abs style={{ left: 600, top: 420, transform: `translateX(${(1 - pin) * 1100}px)` }}>
        <Card w={380} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <Img src={S("logo_nvidia.svg")} style={{ height: 80 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: NV, textAlign: "center" }}>Nemotron Bolt</div>
        </Card>
      </Abs>
      <Pop at={T.nvidia - 0.05} until={CUTS.s8} x={790} y={890}>
        <Card w={380} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, border: `4px solid ${GB}` }}>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.7)" }}>por dentro</div>
          <Img src={S("logo_google.svg")} style={{ height: 64 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff" }}>Gemma 4</div>
        </Card>
      </Pop>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 8: ve y oye ----------
const EyeEar: React.FC = () => {
  const { t } = useT();
  if (t < CUTS.s8 || t > CUTS.s9) return null;
  return (
    <>
      <Pop at={T.ve - 0.05} until={CUTS.s9 - 0.05} x={300} y={1060}>
        <Card w={300} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, border: `4px solid ${GB}` }}>
          <svg width="130" height="130" viewBox="0 0 24 24"><path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z" fill="none" stroke="#fff" strokeWidth="1.8" /><circle cx="12" cy="12" r="3.6" fill={GB} /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#fff" }}>VE</div>
        </Card>
      </Pop>
      <Pop at={T.oye - 0.05} until={CUTS.s9 - 0.05} x={780} y={1060}>
        <Card w={300} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, border: `4px solid ${GG}` }}>
          <svg width="130" height="130" viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" fill={GG} /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#fff" }}>OYE</div>
        </Card>
      </Pop>
    </>
  );
};

// ---------- ESCENA 9: foto -> "That is a soccer ball" (captura real de la ficha de Google Play) ----------
const PhotoAsk: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s9, CUTS.s10);
  if (!on) return null;
  const flash = t > T.foto && t < T.foto + 0.3 ? 1 - (t - T.foto) / 0.3 : 0;
  // play_xr.png es 900x1600: móvil de la izquierda (foto del balón) y respuesta a la derecha
  const z = 1.0 + ease(t, T.dice - 0.1, 0.5, Easing.inOut(Easing.cubic)) * 0.55;
  const fx = 450 + ease(t, T.dice - 0.1, 0.5, Easing.inOut(Easing.cubic)) * 230;
  const fy = 720 - ease(t, T.dice - 0.1, 0.5, Easing.inOut(Easing.cubic)) * 30;
  return (
    <Abs style={{ left: 60, top: 280, width: 960, height: 980, borderRadius: 30, overflow: "hidden", opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.85 + 0.15 * pin})`, boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "4px solid rgba(255,255,255,0.85)", background: "#fde8e8" }}>
      <div style={{ position: "absolute", left: 480 - fx * z * 1.0667, top: 490 - fy * z * 1.0667, transformOrigin: "0 0", transform: `scale(${z * 1.0667})` }}>
        <Img src={S("play_xr.png")} style={{ width: 900, height: 1600, display: "block" }} />
        <div style={{ position: "absolute", left: 430, top: 610, width: 420, height: 90, border: `${6 / z}px solid ${YEL}`, borderRadius: 10, background: `${YEL}33`, opacity: ease(t, T.dice, 0.25) }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </Abs>
  );
};

// ---------- ESCENA 10: le hablas -> transcribe; traduce ----------
const Voice: React.FC = () => {
  const { t } = useT();
  const txt = "¿Cómo se dice balón en inglés?";
  const n = Math.max(0, Math.floor((t - T.transcribe + 0.1) * 26));
  return (
    <Phone src="scr_s7.png" x={320} y={290} w={440} from={CUTS.s10} to={CUTS.s10b} enterFrom="left" rot={-2}>
      {/* micro real de la app pulsando */}
      {[0, 1, 2].map((i) => {
        const ph = ((t - T.hablas) * 1.6 + i / 3) % 1;
        if (t < T.hablas) return null;
        return <div key={i} style={{ position: "absolute", left: 447 - 40 - 80 * ph, top: 1168 - 40 - 80 * ph, width: 80 + 160 * ph, height: 80 + 160 * ph, borderRadius: "50%", border: `6px solid ${RED}`, opacity: 1 - ph }} />;
      })}
      <PH at={T.hablas} x={420} y={1140} w={56} h={56} color={RED} />
      {/* texto que se va escribiendo en la caja de la app */}
      <div style={{ position: "absolute", left: 20, top: 1060, width: 380, height: 70, background: "#fff", fontFamily: UI, fontWeight: 500, fontSize: 30, color: "#111", display: "flex", alignItems: "center", padding: "0 14px", overflow: "hidden", whiteSpace: "nowrap", opacity: t > T.transcribe - 0.15 ? 1 : 0 }}>
        {txt.slice(0, n)}<span style={{ width: 3, height: 34, background: GB, marginLeft: 2 }} />
      </div>
    </Phone>
  );
};
const Translate: React.FC = () => {
  const { t } = useT();
  const noSig = ease(t, T.sin, 0.25);
  return (
    <>
      <Phone src="scr_s3.png" x={320} y={290} w={440} from={CUTS.s10b} to={CUTS.s11} enterFrom="right" rot={2} plane={noSig}>
        <PH at={T.traduce + 0.1} x={25} y={660} w={263} h={272} color={YEL} />
      </Phone>
      <Pop at={T.traduce} until={CUTS.s11 - 0.05} x={925} y={420}>
        <Card w={250} style={{ textAlign: "center", padding: "22px 20px" }}>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 40, color: "rgba(255,255,255,0.8)" }}>ball</div>
          <svg width="60" height="40" viewBox="0 0 24 16"><path d="M12 1v12m0 0l-5-5m5 5l5-5" stroke={YEL} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: YEL }}>el balón</div>
        </Card>
      </Pop>
      <Pop at={T.sin} until={CUTS.s11 - 0.05} x={160} y={420}>
        <div style={{ width: 190, height: 190, borderRadius: "50%", background: "rgba(0,0,0,0.8)", border: `6px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${RED}88` }}>
          <svg width="120" height="120" viewBox="0 0 24 24">
            {[0, 1, 2, 3].map((i) => <rect key={i} x={3 + i * 5} y={18 - i * 4} width="3.4" height={3 + i * 4} rx="1" fill="rgba(255,255,255,0.35)" />)}
            <path d="M3 3 L21 21" stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      </Pop>
    </>
  );
};

// ---------- ESCENA 11: ¿qué móvil necesitas? ----------
const WhichPhone: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s11, CUTS.s12);
  if (!on) return null;
  return (
    <Abs style={{ left: 540, top: 720, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pin}) rotate(${Math.sin(t * 5) * 3}deg)`, opacity: 1 - pout }}>
      <div style={{ position: "relative", width: 420, height: 780, borderRadius: 70, border: "16px solid #fff", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 50px 120px rgba(0,0,0,0.6)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 340, color: YEL, textShadow: "0 10px 0 #000" }}>?</div>
      </div>
    </Abs>
  );
};
// RAM: 8 GB
const RamBar: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.ocho - 0.15, CUTS.s13);
  if (!on) return null;
  const fill = ease(t, T.ocho - 0.1, 0.5);
  return (
    <Abs style={{ left: 90, top: 860, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 300}px)` }}>
      <Card w={900}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: "#fff" }}>
          <span>RAM mínima</span><span style={{ color: GG, fontSize: 52 }}>{Math.round(8 * fill)} GB</span>
        </div>
        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 10 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ height: 60, borderRadius: 10, background: fill * 8 > i + 0.5 ? GG : "rgba(255,255,255,0.1)", boxShadow: fill * 8 > i + 0.5 ? `0 0 20px ${GG}` : "none" }} />
          ))}
        </div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 13: ¿cómo lo puedes probar? 3 pasos ----------
const ThreeSteps: React.FC = () => {
  const { on, pout, t } = useWin(CUTS.s13, CUTS.s14);
  if (!on) return null;
  return (
    <Abs style={{ left: 90, top: 520, width: 900, display: "flex", justifyContent: "space-between", opacity: 1 - pout }}>
      {[1, 2, 3].map((n, i) => {
        const p = ease(t, CUTS.s13 + i * 0.16, 0.25, Easing.out(Easing.back(2)));
        return <div key={n} style={{ width: 250, height: 250, borderRadius: "50%", background: YEL, border: "10px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 160, color: "#000", transform: `scale(${p})`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>{n}</div>;
      })}
    </Abs>
  );
};

// ---------- ESCENA 15: eliges Gemma 4 E2B y le das a descargar (captura real de la app) ----------
const ChooseModel: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.descargar + 0.1, CUTS.s16 - T.descargar - 0.3, Easing.inOut(Easing.quad));
  return (
    <Phone src="scr_s8.png" x={320} y={290} w={440} from={CUTS.s15} to={CUTS.s16} enterFrom="right" rot={2}>
      <PH at={T.gemma1} x={40} y={180} w={200} h={36} />
      <PH at={T.e2b} x={70} y={218} w={80} h={32} color={GG} />
      <Tap at={T.das} x={420} y={452} />
      {t > T.descargar ? (
        <div style={{ position: "absolute", left: 30, top: 420, width: 526, height: 70, borderRadius: 35, background: "#e8f0fe", overflow: "hidden", fontFamily: UI, fontWeight: 700, fontSize: 30, color: "#1a3d8f", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: "#aecbfa" }} />
          <span style={{ position: "relative" }}>{p >= 0.999 ? "Descargado · 2,6 GB" : `Descargando ${Math.round(p * 100)} %`}</span>
        </div>
      ) : null}
    </Phone>
  );
};

// ---------- ESCENA 16: activas el modo avión (ajustes rápidos de Android) ----------
const QuickSettings: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s16, CUTS.s16b);
  if (!on) return null;
  const onP = t > T.avion1 - 0.05;
  const tile = (label: string, icon: React.ReactNode, active: boolean, big?: boolean) => (
    <div style={{ height: 150, borderRadius: 75, background: active ? "#a8c7fa" : "#33363d", display: "flex", alignItems: "center", gap: 22, padding: "0 34px", transform: big && onP ? `scale(${1 + Math.max(0, 0.08 - (t - T.avion1) * 0.3)})` : "none" }}>
      <div style={{ width: 80, height: 80, borderRadius: 40, background: active ? "#062e6f" : "#4a4d55", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 36, color: active ? "#062e6f" : "#e3e3e3" }}>{label}</div>
    </div>
  );
  return (
    <Abs style={{ left: 90, top: 330, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * -300}px)` }}>
      <div style={{ width: 900, borderRadius: 50, background: "#1f2025", padding: 40, boxSizing: "border-box", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {tile("Internet", <svg width="44" height="44" viewBox="0 0 24 24"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0" fill="none" stroke={onP ? "#999" : "#e3e3e3"} strokeWidth="2.2" strokeLinecap="round" /></svg>, false)}
        {tile("Bluetooth", <svg width="44" height="44" viewBox="0 0 24 24"><path d="M7 7l10 10-5 4V3l5 4L7 17" fill="none" stroke="#e3e3e3" strokeWidth="2" strokeLinejoin="round" /></svg>, false)}
        {tile("Modo avión", <Plane s={50} color={onP ? "#a8c7fa" : "#e3e3e3"} />, onP, true)}
        {tile("Linterna", <svg width="44" height="44" viewBox="0 0 24 24"><path d="M7 2h10v4l-3 4v12h-4V10L7 6z" fill="none" stroke="#e3e3e3" strokeWidth="2" strokeLinejoin="round" /></svg>, false)}
      </div>
      <Tap at={T.avion1 - 0.05} x={114} y={40 + 150 + 24 + 75} />
    </Abs>
  );
};

// ---------- ESCENA 16b: le preguntas lo que quieras, en modo avión ----------
const ANSWER = "Claro. Plan para mañana: 8:00 gimnasio, 10:00 repaso de redes, 13:00 comida y 16:00 ejercicios de subnetting. ¿Quieres que te lo ponga en una tabla?";
const OfflineChat: React.FC = () => {
  const { t } = useT();
  const n = Math.max(0, Math.floor((t - T.quieras) * 60));
  return (
    <Phone x={320} y={290} w={440} from={CUTS.s16b} to={CUTS.s17} enterFrom="zoom" glow={GB}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", fontFamily: UI }}>
        <div style={{ height: 70, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", fontSize: 26, fontWeight: 700, color: "#111" }}>
          <span>9:30</span><span style={{ display: "flex", alignItems: "center", gap: 10 }}><Plane s={30} color="#111" /><span style={{ width: 40, height: 20, borderRadius: 5, background: "#111" }} /></span>
        </div>
        <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 36, fontWeight: 700, color: "#c5221f" }}>AI Chat</div>
        <div style={{ margin: "0 auto", width: 320, height: 56, borderRadius: 28, background: "#f1f3f4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700, color: "#333" }}>Gemma-4-E2B-it</div>
        <div style={{ marginTop: 40, display: "flex", justifyContent: "flex-end", padding: "0 26px", opacity: ease(t, T.preguntas1, 0.2) }}>
          <div style={{ maxWidth: 420, padding: "22px 28px", borderRadius: 36, background: "#3c5a8c", color: "#fff", fontSize: 32, fontWeight: 500 }}>Organízame el día de mañana</div>
        </div>
        <div style={{ marginTop: 30, padding: "0 30px", fontSize: 30, lineHeight: 1.45, color: "#111", fontWeight: 500 }}>
          {t > T.quieras ? <>{ANSWER.slice(0, n)}<span style={{ background: GB, marginLeft: 3 }}>&nbsp;</span></> : null}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 40, height: 90, borderRadius: 26, border: "2px solid #ccc", display: "flex", alignItems: "center", padding: "0 24px", color: "#888", fontSize: 30 }}>Type prompt…</div>
      </div>
    </Phone>
  );
};


// ---------- mascota a un lado (cambia de lado por bloque) ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS.s4, side: "L" },
  { at: CUTS.s7, side: "R" },
  { at: CUTS.s9, side: "L" },
  { at: CUTS.s12, side: "R" },
  { at: CUTS.s15, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.avion0, g: "cheer" }, { at: T.se0, g: "explain" }, { at: T.no0, g: "shrug" }, { at: T.se1, g: "point" },
  { at: T.pesa, g: "explain" }, { at: T.lo0, g: "point" }, { at: T.como0, g: "shrug" }, { at: T.cerebro, g: "explain" }, { at: T.nvidia, g: "cheer" },
  { at: T.tambien, g: "explain" }, { at: T.haces, g: "point" }, { at: T.hablas, g: "explain" }, { at: T.sin, g: "cheer" },
  { at: T.necesitas, g: "shrug" }, { at: T.pues, g: "explain" }, { at: T.ocho, g: "point" }, { at: T.como1, g: "explain" },
  { at: T.descargas, g: "point" }, { at: T.eliges, g: "explain" }, { at: T.activas, g: "point" }, { at: T.gratis, g: "cheer" },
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
  const hops = [T.avion0, T.curiosidad, T.ocho, T.gratis];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (t >= CUTS.s17 + 0.3) return null; // en el final saluda dentro del móvil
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
const KEY = new Set(["google", "ia", "gemma", "4", "avion", "nube", "2", "gigas", "nvidia", "pendrive", "cerebro", "foto", "ve", "oye", "transcribe", "traduce", "android", "8", "ram", "play", "store", "e2b", "edge", "gallery", "gratis", "noticiasdeia", "curiosidad", "cobertura"]);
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
  const hits = [T.avion0 + 0.05, CUTS.s7, T.curiosidad, T.nvidia, T.foto, T.ocho, T.avion1, T.gratis];
  let dx = 0, dy = 0;
  hits.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};

export const GemmaReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 2: Gemma 4, de Google DeepMind (web oficial) */}
        <Browser src="deepmind.png" url="deepmind.google/models/gemma/gemma-4" from={CUTS.s2} to={CUTS.s3} enterFrom="right" rot={-1.5}
          focus={[{ at: CUTS.s2, x: 540, y: 300, z: 1.1 }, { at: T.gemma0 + 0.1, x: 540, y: 600, z: 1.5 }]}
          hl={[{ at: T.gemma0 + 0.2, x: 300, y: 515, w: 470, h: 170, color: GB }]} />
        <NoCloud />
        <DownloadPhone />
        {/* 5: el archivo pesa 2,59 GB (Hugging Face, repo oficial que usa la app) */}
        <Browser src="hf_e2b_files.png" url="huggingface.co/litert-community/gemma-4-E2B-it-litert-lm" from={CUTS.s5} to={CUTS.s6} h={620} enterFrom="left"
          focus={[{ at: CUTS.s5, x: 540, y: 500, z: 1 }, { at: T.dos - 0.2, x: 400, y: 655, z: 2.0 }]}
          hl={[{ at: T.dos - 0.05, x: 78, y: 642, w: 210, h: 28 }, { at: T.dos + 0.1, x: 528, y: 642, w: 62, h: 28, color: GG }]} />
        <Stamp at={T.medio} until={CUTS.s6} x={540} y={1040} text="2,6 GB" color={GG} size={110} rot={-5} />
        <Private />
        <Lock />
        {/* 6b: la ficha de Google Play: "totalmente sin conexión, privada" */}
        <Browser src="play.png" url="play.google.com/store/apps/details?id=com.google.ai.edge.gallery" from={CUTS.s6b} to={CUTS.s7} h={640} enterFrom="right"
          focus={[{ at: CUTS.s6b, x: 420, y: 760, z: 1.45 }]}
          hl={[{ at: T.telefono - 0.1, x: 268, y: 765, w: 290, h: 24, color: TEAL }]} />
        <Rehook />
        {/* 7b: la ficha de Nemotron Bolt dice que su base es Gemma 4 de Google */}
        <Browser src="hf_base.png" url="huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB" from={CUTS.s7b} to={CUTS.s7c} h={680} enterFrom="zoom"
          focus={[{ at: CUTS.s7b, x: 850, y: 680, z: 2.0 }]}
          hl={[{ at: T.cerebro + 0.25, x: 660, y: 660, w: 380, h: 26, color: RED }]} />
        <PendriveGemma />
        {/* 8: la app declara imagen y audio para Gemma-4-E2B-it (GitHub oficial) */}
        <Browser src="gh_allow.png" url="github.com/google-ai-edge/gallery/…/1_0_23.json" from={CUTS.s8} to={CUTS.s9} h={600} enterFrom="right"
          focus={[{ at: CUTS.s8, x: 640, y: 560, z: 1.9 }]}
          hl={[{ at: T.ve - 0.05, x: 480, y: 586, w: 200, h: 22, color: GB }, { at: T.oye - 0.05, x: 480, y: 606, w: 200, h: 22, color: GG }]} />
        <EyeEar />
        <PhotoAsk />
        <Voice />
        <Translate />
        <WhichPhone />
        {/* 12: la app pide 8 GB de RAM para Gemma-4-E2B-it */}
        <Browser src="gh_allow.png" url="github.com/google-ai-edge/gallery/…/1_0_23.json" from={CUTS.s12} to={CUTS.s13} h={540} enterFrom="left"
          focus={[{ at: CUTS.s12, x: 600, y: 500, z: 1.9 }]}
          hl={[{ at: T.android, x: 480, y: 448, w: 240, h: 22 }, { at: T.ocho - 0.1, x: 480, y: 549, w: 190, h: 22, color: GG }]} />
        <RamBar />
        <ThreeSteps />
        <Stamp at={T.como1 + 0.1} until={CUTS.s14} x={540} y={1000} text="3 PASOS" color={YEL} size={100} rot={-5} />
        {/* 14: paso 1, la app en Google Play */}
        <Browser src="play.png" url="play.google.com/store/apps/details?id=com.google.ai.edge.gallery" from={CUTS.s14} to={CUTS.s15} enterFrom="zoom"
          focus={[{ at: CUTS.s14, x: 540, y: 420, z: 1.05 }, { at: T.edge - 0.2, x: 300, y: 220, z: 1.6 }]}
          hl={[{ at: T.descargas + 0.2, x: 46, y: 112, w: 395, h: 46, color: GG }, { at: T.play - 0.05, x: 30, y: 14, w: 170, h: 36, color: YEL }]} />
        <Pop at={T.descargas + 0.3} until={CUTS.s15 - 0.05} x={850} y={1080}>
          <div style={{ padding: 18, borderRadius: 40, background: "#fff", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}><Img src={S("icon.png")} style={{ width: 170, height: 170, display: "block" }} /></div>
        </Pop>
        <StepNum n={1} x={150} at={CUTS.s14 + 0.05} until={CUTS.s15 - 0.05} />
        <ChooseModel />
        <StepNum n={2} x={930} at={CUTS.s15 + 0.05} until={CUTS.s16 - 0.05} />
        <QuickSettings />
        <StepNum n={3} x={930} at={CUTS.s16 + 0.05} until={CUTS.s17 - 0.05} />
        <OfflineChat />
        <Stamp at={T.gratis} until={CUTS.s17} x={540} y={1050} text="GRATIS" color={GG} size={110} rot={-6} />
        {t >= CUTS.s17 - 0.05 ? <FollowPhone tIn={CUTS.s17} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/gemma.wav")} /> : null}
    </AbsoluteFill>
  );
};
