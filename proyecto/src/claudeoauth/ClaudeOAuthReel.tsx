// Reel "Claude Platform OAuth: quién paga los tokens de tus apps" (2026-12-02). Voz de Adnan. Formato Nemotron.
// Material REAL: post viral (captura de Adnan), docs oficiales de Claude Platform (overview, Linked billing,
// set up, test and publish, link and bill, API overview), página de precios de Claude y el botón oficial
// "Link your Claude organization" (SVG de las docs).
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
import timingJson from "../claude_oauth.timing.json";
import envJson from "../claude_oauth.env.json";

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
const CL = "#D97757"; // naranja Claude
const TEAL = "#14D3D6";
const YEL = "#FFD84A";
const RED = "#FF4D5E";
const GRN = "#3DDC84";
const INK = "#0B0E14";

const T = {
  cambiar: A("cambiar"),
  quien: A("quién"),
  paga0: A("paga"),
  tokens0: A("tokens", 0),
  se0: A("se", 0),
  oauth0: A("oauth", 0),
  hasta: A("hasta"),
  creabas: A("creabas"),
  cada0: A("cada", 0),
  mensaje: A("mensaje"),
  pagabas: A("pagabas"),
  api0: A("api", 0),
  ahora: A("ahora", 1),
  pulsa: A("pulsa un"),
  boton: A("botón"),
  conecta: A("conecta"),
  cuenta0: A("cuenta", 0),
  tokens1: A("tokens", 1),
  cobran: A("cobran"),
  el0: A("él", 0),
  directamente: A("directamente"),
  sin: A("sin"),
  claves: A("claves"),
  pero: A("pero"),
  exactamente: A("exactamente"),
  contando: A("contando"),
  las: A("las"),
  muerto: A("muerto"),
  siguen: A("siguen"),
  no2: A("no", 2),
  vale: A("vale"),
  pro: A("pro"),
  max: A("max"),
  tu2: A("tu", 2),
  necesita: A("necesita"),
  console: A("console"),
  creditos: A("créditos"),
  como: A("cómo"),
  creas: A("creas"),
  oauth1: A("oauth", 1),
  consola: A("consola"),
  tu3: A("tu", 3),
  aprueba: A("aprueba"),
  web: A("web"),
  y4: A("y", 3),
  peticion: A("petición"),
  pague: A("pague"),
  eso: A("eso"),
  beta: A("beta"),
  primero: A("primero"),
  diez: A("10"),
  usuarios: A("usuarios"),
  para: A("para"),
  anthropic1: A("anthropic", 1),
  revisa: A("revisa"),
  si: A("si", 2),
  paso: A("paso", 0),
  tutorial: A("tutorial"),
  youtube: A("youtube"),
  descripcion: A("descripción"),
  sigueme: A("sígueme"),
};

export const CUTS = {
  s1: 0,
  s2: T.se0 - 0.08,
  s3: T.hasta - 0.08,
  s3b: T.cada0 - 0.08,
  s4: T.ahora - 0.08,
  s5: T.conecta - 0.08,
  s6: T.directamente - 0.08,
  s7: T.pero - 0.08,
  s8: T.las - 0.08,
  s9: T.no2 - 0.08,
  s10: T.tu2 - 0.08,
  s11: T.como - 0.12,
  s12: T.creas - 0.08,
  s13: T.tu3 - 0.08,
  s14: T.y4 - 0.04,
  s15: T.eso - 0.08,
  s16: T.primero - 0.08,
  s17: T.para - 0.1,
  s18: T.si - 0.08,
  s18b: T.youtube - 0.1,
  s19: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`claudeoauth/${f}`);

const useWin = (from: number, to: number) => {
  const { t } = useT();
  const sp = useSp();
  const pin = sp(from, 210, 15);
  const pout = ease(t, to - 0.14, 0.14, Easing.in(Easing.cubic));
  return { on: t >= from - 0.02 && t < to + 0.02, pin, pout, t };
};

// ---------- fondo por bloque ----------
const BGS: { at: number; a: string; b: string; c: string }[] = [
  { at: 0, a: "#1c0e08", b: "#6a3018", c: "#D9775766" },
  { at: CUTS.s3, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s4, a: "#0b1a05", b: "#1f5a1a", c: "#3DDC8455" },
  { at: CUTS.s7, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s10, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s11, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s15, a: "#1c0e08", b: "#6a3018", c: "#D9775766" },
  { at: CUTS.s18, a: "#1a0505", b: "#5a0b0b", c: "#FF000044" },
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
}> = ({ src, url, from, to, x = 60, y = 290, w = 960, h = 880, imgW = 1080, focus = [], hl = [], rot = 0, dark, enterFrom = "bottom", children }) => {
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
      <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", background: dark ? "#111" : "#fff", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.12)" }}>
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
              return <div key={i} style={{ position: "absolute", left: r.x - 6, top: r.y - 5, width: (r.w + 12) * p, height: r.h + 10, background: `${col}55`, border: `${4 / z}px solid ${col}`, borderRadius: 6, boxShadow: `0 0 ${30 / z}px ${col}` }} />;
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

const Mouse: React.FC<{ x: number; y: number; click?: boolean }> = ({ x, y, click }) => (
  <Abs style={{ left: x, top: y, transform: `scale(${click ? 0.85 : 1})` }}>
    <svg width="54" height="64" viewBox="0 0 24 28"><path d="M2 1 L2 22 L7.5 17 L11 26 L14.5 24.5 L11 16 L18 16 Z" fill="#fff" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    {click ? <div style={{ position: "absolute", left: -22, top: -22, width: 50, height: 50, borderRadius: 25, border: "5px solid #fff", opacity: 0.8 }} /> : null}
  </Abs>
);

const Coin: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <div style={{ width: 70 * s, height: 70 * s, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #ffe48a, #e0a400 70%)", border: `${4 * s}px solid #fff3c4`, boxShadow: "0 6px 18px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34 * s, color: "#7a5200" }}>T</div>
);

const KeyIcon: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = YEL }) => (
  <svg width={120 * s} height={120 * s} viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="4" fill="none" stroke={color} strokeWidth="2.2" /><path d="M11.5 12 H21 M18 12 V15.5 M15 12 V14.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" /></svg>
);

const Badge: React.FC<{ n: number; color?: string }> = ({ n, color = CL }) => (
  <div style={{ width: 120, height: 120, borderRadius: "50%", background: color, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff", boxShadow: `0 0 50px ${color}` }}>{n}</div>
);

// ---------- ESCENA 1: gancho. Anthropic + factura de tokens: ¿quién paga? ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const to = CUTS.s2;
  if (t > to + 0.1) return null;
  const out = ease(t, to - 0.12, 0.12);
  const cross = ease(t, T.cambiar, 0.3);
  const q = sp(T.quien, 260, 12);
  const n = Math.round(1240000 * Math.min(1, t / 2.2));
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 540, top: 360, transform: `translate(-50%, -50%) scale(${1 + Math.sin(t * 3) * 0.02})` }}>
        <div style={{ background: "#F0EEE6", padding: "30px 50px", borderRadius: 26, boxShadow: `0 0 80px ${CL}88`, border: `4px solid ${CL}` }}>
          <Img src={S("anthropic.svg")} style={{ height: 110 }} />
        </div>
      </Abs>
      <Abs style={{ left: 540, top: 880, transform: `translate(-50%, -50%) scale(${1 + t * 0.04}) rotate(${-3 + Math.sin(t * 2) * 1.5}deg)` }}>
        <div style={{ width: 800, borderRadius: 28, background: "#fffdf7", boxShadow: "0 60px 140px rgba(0,0,0,0.7)", padding: "40px 50px", boxSizing: "border-box", fontFamily: UI, color: "#1a1a1a" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontWeight: 700, fontSize: 34 }}>
            <Img src={S("claude.svg")} style={{ height: 52 }} /> Factura de tokens
          </div>
          <div style={{ marginTop: 26, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 38 }}>
            <span>Tokens</span><span>{n.toLocaleString("es-ES")}</span>
          </div>
          <div style={{ marginTop: 14, height: 3, background: "#ddd" }} />
          <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 900, fontSize: 52, fontFamily: SANS }}>
            <span>Paga:</span>
            <span style={{ position: "relative" }}>
              <span style={{ opacity: 1 - q }}>TÚ</span>
              <div style={{ position: "absolute", left: -10, top: "50%", height: 8, width: `${cross * 120}%`, background: RED, borderRadius: 4 }} />
              {q > 0 ? <span style={{ position: "absolute", right: 0, top: -10, color: CL, transform: `scale(${q})`, whiteSpace: "nowrap" }}>¿QUIÉN?</span> : null}
            </span>
          </div>
        </div>
      </Abs>
      {[0, 1, 2, 3, 4].map((i) => {
        const tt = t - 0.3 - i * 0.35;
        if (tt < 0) return null;
        return <Abs key={i} style={{ left: 120 + i * 200 + Math.sin(tt * 4 + i) * 20, top: 1350 - tt * 380, opacity: clamp01(1 - tt / 2) }}><Coin s={0.9} /></Abs>;
      })}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: antes, tu API key pagaba cada mensaje ----------
const Before: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s3, CUTS.s4);
  if (!on) return null;
  const msgs = Math.max(0, Math.floor((t - T.creabas) / 0.32));
  const cost = (Math.max(0, t - T.cada0) * 3.7).toFixed(2).replace(".", ",");
  const keyP = ease(t, T.api0 - 0.1, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 90, top: 330, transform: `translateY(${(1 - pin) * 900}px)` }}>
        <Card w={900}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: UI, fontWeight: 700, fontSize: 32, color: "#fff" }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: `linear-gradient(135deg, ${TEAL}, #2f7bff)` }} /> Tu app
            <Img src={S("claude_c.svg")} style={{ height: 44, marginLeft: "auto" }} />
          </div>
          <div style={{ marginTop: 20, height: 330, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12 }}>
            {Array.from({ length: Math.min(msgs, 12) }).map((_, i) => (
              <div key={i} style={{ alignSelf: i % 2 ? "flex-start" : "flex-end", padding: "14px 24px", borderRadius: 22, background: i % 2 ? "#2a2d36" : CL, color: "#fff", fontFamily: UI, fontWeight: 700, fontSize: 26 }}>
                {["Resúmeme esto", "Claro, aquí tienes…", "Tradúcelo", "Hecho:…", "Otra idea", "Vale, mira…"][i % 6]}
              </div>
            ))}
          </div>
        </Card>
      </Abs>
      <Abs style={{ left: 90, top: 860, transform: `translateY(${(1 - pin) * 500}px)` }}>
        <Card w={900} style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ transform: `scale(${0.6 + 0.4 * keyP})` }}><KeyIcon s={0.8} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: keyP > 0.5 ? YEL : "#fff" }}>sk-ant-api03-••••••••</div>
            <div style={{ marginTop: 8, fontFamily: UI, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.7)" }}>Cobrado a: <span style={{ color: RED }}>TU cuenta</span></div>
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 52, color: RED }}>{cost} $</div>
        </Card>
      </Abs>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 4: el usuario pulsa el botón oficial ----------
const LinkButton: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s4, CUTS.s5);
  if (!on) return null;
  const mp = ease(t, CUTS.s4 + 0.15, T.boton - CUTS.s4 - 0.2, Easing.inOut(Easing.cubic));
  const click = t > T.boton - 0.05 && t < T.boton + 0.15;
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 90, top: 380, transform: `scale(${0.85 + 0.15 * pin})`, opacity: clamp01(pin * 2) }}>
        <Card w={900} style={{ background: "#fffdf7", padding: 44 }}>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 30, color: "#666" }}>Tu app · Ajustes</div>
          <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#111" }}>Usa tu propia cuenta de Claude</div>
          <div style={{ marginTop: 40, width: 600, height: 153, overflow: "hidden", borderRadius: 14, transform: `scale(${click ? 0.95 : 1})`, boxShadow: click ? `0 0 60px ${CL}` : "none", margin: "40px auto 0" }}>
            <Img src={S("claude-link-button.svg")} style={{ width: 1200, height: 153 }} />
          </div>
          <div style={{ marginTop: 18, textAlign: "center", fontFamily: UI, fontWeight: 500, fontSize: 22, color: "#999" }}>Botón oficial de las docs de Claude</div>
        </Card>
      </Abs>
      <Mouse x={900 - 360 * mp} y={1150 - 420 * mp} click={click} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: aprueba en auth.claude.com y los tokens se le cobran a él ----------
const Approve: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s5, CUTS.s6);
  if (!on) return null;
  const ok = t > T.cuenta0 + 0.15;
  const flow = ease(t, T.tokens1 - 0.1, 0.6);
  const paid = ease(t, T.el0 - 0.1, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 90, top: 320, transform: `translateY(${(1 - pin) * 900}px)` }}>
        <div style={{ width: 900, borderRadius: 22, overflow: "hidden", background: "#FAF9F5", boxShadow: "0 50px 120px rgba(0,0,0,0.7)" }}>
          <div style={{ height: 70, background: "#202124", display: "flex", alignItems: "center", padding: "0 22px", gap: 10 }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}
            <div style={{ marginLeft: 14, flex: 1, height: 40, borderRadius: 20, background: "#35363a", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: UI, fontSize: 22, color: "#e8eaed" }}>auth.claude.com</div>
          </div>
          <div style={{ padding: 40, fontFamily: UI, color: "#1F1E1D", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <Img src={S("claude.svg")} style={{ height: 60 }} />
            <div style={{ fontWeight: 700, fontSize: 36, textAlign: "center" }}>Tu app quiere facturar el uso a tu organización de Claude</div>
            <div style={{ width: 360, height: 76, borderRadius: 12, background: ok ? GRN : "#1F1E1D", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 32 }}>{ok ? "Aprobado ✓" : "Aprobar"}</div>
          </div>
        </div>
      </Abs>
      <Mouse x={560} y={760 - (1 - ease(t, CUTS.s5, 0.4)) * 160} click={t > T.cuenta0 && t < T.cuenta0 + 0.18} />
      <Abs style={{ left: 90, top: 900, opacity: clamp01((t - T.tokens1 + 0.2) * 4) }}>
        <Card w={900} style={{ position: "relative", height: 250, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 50px" }}>
          <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "rgba(255,255,255,0.6)" }}>TÚ<div style={{ fontSize: 46, color: "#fff" }}>0 $</div></div>
          {[0, 1, 2, 3].map((i) => {
            const p = clamp01(flow * 1.4 - i * 0.12);
            return <div key={i} style={{ position: "absolute", left: 220 + p * 440, top: 90 - Math.sin(p * Math.PI) * 70, opacity: p > 0 && p < 1 ? 1 : 0 }}><Coin s={0.8} /></div>;
          })}
          <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: paid > 0.5 ? GRN : "rgba(255,255,255,0.6)" }}>TU USUARIO<div style={{ fontSize: 46, color: "#fff" }}>paga él</div></div>
        </Card>
      </Abs>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 7: re-gancho, el post viral ----------
const Rehook: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s7, CUTS.s8);
  if (!on) return null;
  const flash = 1 - ease(t, CUTS.s7, 0.25);
  const z = 1 + ease(t, T.exactamente, 0.6) * 0.25;
  const hl = ease(t, T.exactamente, 0.35);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.7 }} />
      <Abs style={{ left: 540, top: 800, transform: `translate(-50%,-50%) scale(${(0.6 + 0.4 * pin) * 0.66 * z}) rotate(${Math.sin(t * 40) * (1 - ease(t, CUTS.s7, 0.5)) * 3 - 2}deg)`, transformOrigin: "50% 40%", opacity: 1 - pout }}>
        <div style={{ position: "relative", width: 1146, height: 1210, borderRadius: 30, overflow: "hidden", border: `8px solid ${RED}`, boxShadow: `0 0 120px ${RED}88` }}>
          <Img src={S("post.png")} style={{ width: 1146, height: 1210 }} />
          <div style={{ position: "absolute", left: 30, top: 330, width: 950 * hl, height: 90, border: `6px solid ${RED}`, background: `${RED}44`, borderRadius: 10 }} />
          <div style={{ position: "absolute", left: 30, top: 425, width: 450 * hl, height: 90, border: `6px solid ${RED}`, background: `${RED}44`, borderRadius: 10 }} />
        </div>
      </Abs>
      <Stamp at={T.contando - 0.1} x={540} y={1150} text="NO ES ASÍ" color={RED} size={96} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 16b: 10 usuarios de prueba ----------
const TenUsers: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.diez - 0.1, CUTS.s17);
  if (!on) return null;
  return (
    <Abs style={{ left: 90, top: 940, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 300}px)` }}>
      <Card w={900} style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center" }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const p = ease(t, T.diez + i * 0.07, 0.2);
          return (
            <div key={i} style={{ width: 140, height: 140, borderRadius: "50%", background: `${CL}33`, border: `5px solid ${CL}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
              <svg width="80" height="80" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#fff" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="#fff" /></svg>
            </div>
          );
        })}
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 11: ¿cómo se monta? 3 pasos ----------
const Steps: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s11, CUTS.s12);
  if (!on) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 540, top: 560, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pin})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#fff", textShadow: `0 0 50px #8B7CFF` }}>3 pasos</div>
      </Abs>
      {[1, 2, 3].map((n, i) => (
        <Pop key={n} at={CUTS.s11 + 0.1 + i * 0.15} x={300 + i * 240} y={860}><Badge n={n} /></Pop>
      ))}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 18: tutorial completo en YouTube ----------
const YouTube: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s18, CUTS.s19);
  if (!on) return null;
  const prog = ease(t, CUTS.s18 + 0.3, CUTS.s19 - CUTS.s18 - 0.5, Easing.linear);
  const yt = ease(t, T.youtube - 0.1, 0.3);
  const arrow = ease(t, T.descripcion - 0.2, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 60, top: 330, transform: `scale(${(0.85 + 0.15 * pin) * (1 + (t - CUTS.s18) * 0.02)})`, opacity: clamp01(pin * 2) }}>
        <div style={{ width: 960, borderRadius: 26, overflow: "hidden", background: "#0f0f0f", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "2px solid rgba(255,255,255,0.12)" }}>
          <div style={{ height: 80, display: "flex", alignItems: "center", gap: 14, padding: "0 26px" }}>
            <svg width="70" height="50" viewBox="0 0 28 20"><rect width="28" height="20" rx="5" fill="#FF0000" /><path d="M11 5.5 L19 10 L11 14.5 Z" fill="#fff" /></svg>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 34, color: "#fff", letterSpacing: -1 }}>YouTube</div>
          </div>
          <div style={{ position: "relative", height: 500, background: `linear-gradient(135deg, #2a1208, ${CL})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
            <Img src={S("claude_c.svg")} style={{ height: 150 }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", lineHeight: 1.05, textShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>Claude OAuth<br /><span style={{ color: YEL }}>PASO A PASO</span></div>
            <div style={{ position: "absolute", width: 140, height: 100, borderRadius: 24, background: "#FF0000", display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - prog * 3, transform: `scale(${1 + yt * 0.1})` }}>
              <svg width="50" height="50" viewBox="0 0 24 24"><path d="M7 4 L20 12 L7 20 Z" fill="#fff" /></svg>
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, width: `${prog * 100}%`, background: "#FF0000" }} />
          </div>
          <div style={{ padding: 26, display: "flex", gap: 20, alignItems: "center" }}>
            <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden", background: "#111" }}>
              <Img src={staticFile("mascota/mascota_transparente.png")} style={{ width: 80, height: 80 }} />
            </div>
            <div>
              <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 32, color: "#fff" }}>Claude Platform OAuth: el setup correcto</div>
              <div style={{ marginTop: 6, fontFamily: UI, fontWeight: 500, fontSize: 26, color: "#aaa" }}>@noticiasde_ia · tutorial completo</div>
            </div>
          </div>
        </div>
      </Abs>
      <Pop at={T.tutorial} until={T.descripcion - 0.25} x={540} y={1140}>
        <div style={{ padding: "18px 40px", borderRadius: 40, background: "#FF0000", fontFamily: UI, fontWeight: 700, fontSize: 40, color: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>Suscribirse</div>
      </Pop>
      {arrow > 0 ? (
        <Abs style={{ left: 540, top: 1110 + Math.sin(t * 8) * 12, transform: `translate(-50%,0) scale(${arrow})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 30px", borderRadius: 20, background: "rgba(0,0,0,0.75)", border: `4px solid ${YEL}`, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: YEL }}>
            LINK EN LA DESCRIPCIÓN
            <svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 4v15m0 0l-6-6m6 6l6-6" stroke={YEL} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- mascota a un lado ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.0, side: "R" },
  { at: CUTS.s4, side: "L" },
  { at: CUTS.s7, side: "R" },
  { at: CUTS.s10, side: "L" },
  { at: CUTS.s13, side: "R" },
  { at: CUTS.s16, side: "L" },
  { at: CUTS.s18, side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.quien, g: "shrug" }, { at: T.se0, g: "explain" }, { at: T.hasta, g: "explain" },
  { at: T.api0, g: "point" }, { at: T.ahora, g: "explain" }, { at: T.boton, g: "point" }, { at: T.el0, g: "cheer" },
  { at: T.pero, g: "shrug" }, { at: T.muerto, g: "point" }, { at: T.vale, g: "shrug" }, { at: T.necesita, g: "explain" },
  { at: T.como, g: "shrug" }, { at: T.creas, g: "explain" }, { at: T.aprueba, g: "point" }, { at: T.pague, g: "cheer" },
  { at: T.beta, g: "shrug" }, { at: T.diez, g: "explain" }, { at: T.revisa, g: "point" }, { at: T.tutorial, g: "cheer" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const HOPS = [T.el0, T.muerto, T.vale, T.beta];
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
const KEY = new Set(["anthropic", "tokens", "claude", "platform", "oauth", "api", "key", "boton", "el", "pro", "max", "console", "creditos", "beta", "10", "revisa", "youtube", "descripcion", "noticiasde.ia", "muerto", "quien", "consola", "web", "pague", "tutorial"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  const top = t >= CUTS.s19 ? 1240 : 1300;
  return (
    <Abs style={{ top, left: 280, right: 280, display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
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

export const SHAKES = [T.quien, CUTS.s7, T.contando, T.muerto, T.vale, T.beta, T.diez];
const useShake = () => {
  const { t } = useT();
  let dx = 0, dy = 0;
  SHAKES.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};

export const ClaudeOAuthReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 2: docs oficiales: Claude Platform OAuth */}
        <Browser src="overview.png" url="platform.claude.com/docs/…/oauth-apps/overview" from={CUTS.s2} to={CUTS.s3}
          focus={[{ at: CUTS.s2, x: 420, y: 200, z: 1.6 }]}
          hl={[{ at: T.oauth0 - 0.2, x: 256, y: 120, w: 293, h: 33, color: CL }]} />
        <Before />
        <LinkButton />
        <Approve />
        {/* 6: Linked billing: "through their own Claude organization" */}
        <Browser src="linked.png" url="platform.claude.com/docs/…/linked-billing" from={CUTS.s6} to={CUTS.s7} enterFrom="right"
          focus={[{ at: CUTS.s6, x: 400, y: 400, z: 1.8 }]}
          hl={[{ at: T.directamente + 0.1, x: 256, y: 405, w: 271, h: 19, color: GRN }]} />
        <Pop at={T.sin} until={CUTS.s7 - 0.05} x={820} y={1060}>
          <div style={{ position: "relative", width: 200, height: 200, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: `6px solid ${GRN}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <KeyIcon s={1} />
            <div style={{ position: "absolute", width: 170, height: 10, background: RED, borderRadius: 5, transform: `rotate(-40deg) scaleX(${ease(t, T.claves - 0.1, 0.25)})` }} />
          </div>
        </Pop>
        <Rehook />
        {/* 8: API overview: el Developer API key sigue */}
        <Browser src="apikeys.png" url="platform.claude.com/docs/en/api/overview" from={CUTS.s8} to={CUTS.s9} enterFrom="zoom"
          focus={[{ at: CUTS.s8, x: 560, y: 1700, z: 1.5 }, { at: T.siguen - 0.3, x: 560, y: 1920, z: 1.9 }]}
          hl={[{ at: T.las + 0.2, x: 322, y: 1692, w: 169, h: 19, color: YEL }, { at: T.siguen, x: 406, y: 1900, w: 274, h: 40, color: GRN }]} />
        <Stamp at={T.muerto} until={CUTS.s9} x={540} y={1110} text="SIGUEN VIVAS" color={GRN} size={80} rot={-5} />
        {/* 9: precios de Claude: Pro y Max */}
        <Browser src="pricing.png" url="claude.com/pricing" from={CUTS.s9} to={CUTS.s10} enterFrom="right" rot={1}
          focus={[{ at: CUTS.s9, x: 760, y: 640, z: 1.6 }, { at: T.max - 0.2, x: 260, y: 1440, z: 1.6 }]}
          hl={[{ at: T.pro, x: 584, y: 546, w: 48, h: 36, color: RED, until: T.max }, { at: T.max, x: 85, y: 1350, w: 63, h: 36, color: RED }]} />
        <Stamp at={T.vale} until={CUTS.s10} x={540} y={1100} text="NO VALE" color={RED} size={96} rot={-7} />
        {/* 10: Linked billing: solo una suscripción no puede; hacen falta créditos de API */}
        <Browser src="linked.png" url="platform.claude.com/docs/…/linked-billing#eligible-customers" from={CUTS.s10} to={CUTS.s11} enterFrom="left"
          focus={[{ at: CUTS.s10, x: 520, y: 2160, z: 1.7 }, { at: T.creditos - 0.3, x: 520, y: 2150, z: 2.1 }]}
          hl={[{ at: T.necesita, x: 256, y: 2320, w: 389, h: 19, color: RED }, { at: T.creditos, x: 569, y: 2144, w: 234, h: 19, color: GRN }]} />
        <Steps />
        {/* 12: paso 1: crear la OAuth app en la Console */}
        <Browser src="setup.png" url="platform.claude.com/docs/…/set-up-your-app" from={CUTS.s12} to={CUTS.s13} enterFrom="bottom"
          focus={[{ at: CUTS.s12, x: 460, y: 1040, z: 1.8 }]}
          hl={[{ at: T.creas + 0.1, x: 256, y: 985, w: 143, h: 25, color: CL }, { at: T.consola - 0.1, x: 345, y: 1100, w: 318, h: 19, color: YEL }]} />
        <Pop at={CUTS.s12 + 0.15} until={CUTS.s13 - 0.05} x={140} y={360}><Badge n={1} /></Pop>
        {/* 13: paso 2: aprobación en auth.claude.com (diagrama oficial) */}
        <Browser src="overview.png" url="platform.claude.com/docs/…/oauth-apps/overview" from={CUTS.s13} to={CUTS.s14} enterFrom="right"
          focus={[{ at: CUTS.s13, x: 530, y: 800, z: 1.6 }, { at: T.web - 0.3, x: 560, y: 960, z: 1.9 }]}
          hl={[{ at: T.aprueba, x: 575, y: 698, w: 209, h: 19, color: CL }, { at: T.web, x: 660, y: 880, w: 90, h: 20, color: YEL }]} />
        <Pop at={CUTS.s13 + 0.15} until={CUTS.s14 - 0.05} x={940} y={360}><Badge n={2} /></Pop>
        {/* 14: paso 3: bill_to user_profile */}
        <Browser src="bill.png" url="platform.claude.com/docs/…/link-and-bill-a-customer" from={CUTS.s14} to={CUTS.s15} enterFrom="left"
          focus={[{ at: CUTS.s14, x: 460, y: 6960, z: 1.9 }]}
          hl={[{ at: T.peticion, x: 298, y: 6984, w: 113, h: 16, color: YEL }, { at: T.pague - 0.05, x: 298, y: 7005, w: 330, h: 16, color: GRN }]} />
        <Pop at={CUTS.s14 + 0.15} until={CUTS.s15 - 0.05} x={140} y={360}><Badge n={3} /></Pop>
        {/* 15: Beta */}
        <Browser src="overview.png" url="platform.claude.com/docs/…/oauth-apps/overview" from={CUTS.s15} to={CUTS.s16} enterFrom="zoom"
          focus={[{ at: CUTS.s15, x: 520, y: 290, z: 2.0 }]}
          hl={[{ at: T.beta - 0.1, x: 483, y: 257, w: 84, h: 18, color: RED }]} />
        <Stamp at={T.beta} until={CUTS.s16} x={540} y={1080} text="BETA" color={YEL} size={110} rot={6} />
        {/* 16: 10 usuarios de prueba */}
        <Browser src="publish.png" url="platform.claude.com/docs/…/test-and-publish" from={CUTS.s16} to={CUTS.s17} h={620} enterFrom="right"
          focus={[{ at: CUTS.s16, x: 440, y: 1500, z: 2.0 }]}
          hl={[{ at: T.diez - 0.05, x: 294, y: 1497, w: 160, h: 19, color: YEL }]} />
        <TenUsers />
        {/* 17: Anthropic revisa la app */}
        <Browser src="publish.png" url="platform.claude.com/docs/…/test-and-publish" from={CUTS.s17} to={CUTS.s18} enterFrom="left" rot={-1}
          focus={[{ at: CUTS.s17, x: 450, y: 560, z: 1.6 }, { at: T.anthropic1 - 0.2, x: 450, y: 625, z: 2.2 }]}
          hl={[{ at: T.anthropic1, x: 268, y: 623, w: 64, h: 19, color: CL }, { at: T.revisa, x: 389, y: 623, w: 158, h: 19, color: YEL }]} />
        <YouTube />
        {t >= CUTS.s19 - 0.05 ? <FollowPhone tIn={CUTS.s19} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/claude_oauth.wav")} /> : null}
    </AbsoluteFill>
  );
};
