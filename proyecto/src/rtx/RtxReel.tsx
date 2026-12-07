// Reel "NVIDIA mete un superordenador de IA en una caja de 15 cm" (mini PC RTX Spark), 2026-11-29. Voz de Adnan.
// Formato Nemotron con material REAL: blog oficial de NVIDIA, web y ficha técnica del ASUS ProArt GR1X, tienda de Dell,
// VideoCardz (precio en euros), fotos oficiales de ASUS/NVIDIA/MSI/Dell y el vídeo oficial del ventilador de ASUS.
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
import timingJson from "../rtx.timing.json";
import envJson from "../rtx.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 0.9;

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
const ARMC = "#22B8E6";
const INK = "#0B0E14";

const T = {
  metido: A("metido"), ia0: A("IA", 0), caja0: A("caja", 0), quince: A("15"), centimetros: A("centímetros"),
  se: A("se"), rtx: A("RTX"), spark: A("spark"), y0: A("y", 0), asus: A("ASUS"), dell: A("Dell"), msi: A("MSI"),
  pesa: A("pesa"), kilo: A("kilo"), lleva: A("lleva"), windows: A("windows"),
  la0: A("la", 0), corre: A("corre"), mesa0: A("mesa", 0), sin0: A("sin", 0), internet: A("internet"),
  pero: A("pero"), bestia: A("bestia"), dentro: A("dentro"), intel: A("intel"), amd: A("AMD"),
  hay1: A("hay", 1), chip: A("chip"), arm: A("ARM"), misma: A("misma"), movil: A("móvil"),
  mueve: A("mueve"), pequena: A("pequeña"), pues: A("pues"), n128: A("128"), memoria: A("memoria"),
  petaflop: A("petaflop"), modelos: A("modelos"), n120: A("120.000"), parametros: A("parámetros"),
  enLocal: A("en", 2), cuesta: A("cuesta"), n4700: A("4.700"), euros: A("euros"),
  si: A("si", 1), preguntas: A("preguntas"), quieres: A("quieres"), esta: A("esta"), local1: A("local", 1),
  tus: A("tus"), salen: A("salen"), ni1: A("ni", 1), openai: A("openai"), google: A("google"), nadie: A("nadie"),
  puedes: A("puedes"), contratos: A("contratos"), nominas: A("nóminas"), codigo: A("código"), miedo: A("miedo"),
  dejas: A("dejas"), pagar: A("pagar"), trabajando: A("trabajando"), n24: A("24"), horas: A("horas"), sin2: A("sin", 2), nube: A("nube"),
  sigueme: A("sígueme"),
  fin: timing.words[timing.words.length - 1].end,
};

export const CUTS = {
  s1: 0,
  s2: T.se - 0.08,        // blog NVIDIA: se llama RTX Spark
  s3: T.y0 - 0.06,        // ASUS, Dell, MSI
  s4: T.pesa - 0.08,      // ficha: 1,48 kg
  s5: T.lleva - 0.06,     // Windows 11
  s6: T.la0 - 0.08,       // en tu mesa, sin internet
  s7: T.pero - 0.06,      // re-gancho
  s8: T.dentro - 0.1,     // ni Intel ni AMD
  s9: T.hay1 - 0.08,      // chip ARM de NVIDIA
  s10: T.misma - 0.06,    // como tu móvil
  s11: T.mueve - 0.2,     // ¿qué mueve?
  s12: T.pues - 0.06,     // 128 GB
  s13: T.petaflop - 0.12, // blog: petaflop + 120B
  s14: T.enLocal - 0.06,  // precio
  s15: T.si - 0.06,       // ¿para qué?
  s16: T.tus - 0.08,      // blog: se queda en el PC
  s17: T.ni1 - 0.08,      // ni OpenAI ni Google
  s18: T.puedes - 0.08,   // contratos, nóminas, código
  s19: T.dejas - 0.2,     // 24 h, sin nube
  s20: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`rtx/${f}`);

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
  { at: CUTS.s2, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
  { at: CUTS.s4, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s6, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s7, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s9, a: "#04141c", b: "#0a4a63", c: "#22B8E655" },
  { at: CUTS.s11, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s14, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s15, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s17, a: "#1c0408", b: "#5a0d1a", c: "#FF4D5E44" },
  { at: CUTS.s18, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s19, a: "#070707", b: "#1f3a00", c: "#76B90066" },
  { at: CUTS.s20, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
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


// ---------- piezas propias ----------
const Photo: React.FC<{ src: string; from: number; to: number; x: number; y: number; w: number; h: number; rot?: number; fit?: "cover" | "contain"; enterFrom?: "bottom" | "left" | "right" | "zoom"; border?: string; children?: React.ReactNode }> = ({ src, from, to, x, y, w, h, rot = 0, fit = "cover", enterFrom = "zoom", border = "rgba(255,255,255,0.85)", children }) => {
  const { on, pin, pout, t } = useWin(from, to);
  if (!on) return null;
  const enter =
    enterFrom === "left" ? `translateX(${(1 - pin) * -1100}px)` :
    enterFrom === "right" ? `translateX(${(1 - pin) * 1100}px)` :
    enterFrom === "bottom" ? `translateY(${(1 - pin) * 900}px)` :
    `scale(${0.5 + 0.5 * pin})`;
  const push = 1 + (t - from) * 0.03;
  return (
    <Abs style={{ left: x, top: y, width: w, height: h, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enter} rotate(${rot}deg) scale(${1 - pout * 0.08})` }}>
      <div style={{ width: w, height: h, borderRadius: 26, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: `4px solid ${border}`, position: "relative", background: fit === "contain" ? "rgba(0,0,0,0.35)" : "#000" }}>
        <Img src={S(src)} style={{ width: w, height: h, objectFit: fit, transform: `scale(${push})` }} />
        {children}
      </div>
    </Abs>
  );
};

// producto recortado (PNG con transparencia) flotando
const Product: React.FC<{ src: string; at: number; until: number; x: number; y: number; w: number; rot?: number; glow?: string }> = ({ src, at, until, x, y, w, rot = 0, glow = NV }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.15) return null;
  const p = sp(at, 220, 14);
  const o = 1 - ease(t, until, 0.15);
  return (
    <Abs style={{ left: x, top: y + Math.sin(t * 2.4 + x) * 8, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot + Math.sin(t * 1.7) * 1.5}deg)`, opacity: o }}>
      <Img src={S(src)} style={{ width: w, filter: `drop-shadow(0 40px 50px rgba(0,0,0,0.7)) drop-shadow(0 0 40px ${glow}55)` }} />
    </Abs>
  );
};

const LogoChip: React.FC<{ src: string; h: number; label?: string; color?: string; crossed?: number }> = ({ src, h, label, color = "#fff", crossed = 0 }) => (
  <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, background: "rgba(10,12,18,0.88)", padding: "28px 40px", borderRadius: 28, border: "3px solid rgba(255,255,255,0.15)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
    <Logo src={src} h={h} />
    {label ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color }}>{label}</div> : null}
    {crossed > 0 ? (
      <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={`M8 8 L${8 + 84 * crossed} ${8 + 84 * crossed}`} stroke={RED} strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 14 }} />
        <path d={`M92 8 L${92 - 84 * crossed} ${8 + 84 * crossed}`} stroke={RED} strokeWidth="7" strokeLinecap="round" style={{ strokeWidth: 14 }} vectorEffect="non-scaling-stroke" />
      </svg>
    ) : null}
  </div>
);

const Ruler: React.FC<{ at: number; until: number; x: number; y: number; w: number }> = ({ at, until, x, y, w }) => {
  const { t } = useT();
  if (t < at || t > until + 0.15) return null;
  const p = ease(t, at, 0.45, Easing.out(Easing.cubic));
  return (
    <Abs style={{ left: x, top: y, opacity: 1 - ease(t, until, 0.15) }}>
      <div style={{ width: w * p, height: 8, background: YEL, borderRadius: 4, boxShadow: `0 0 24px ${YEL}`, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: -22, width: 8, height: 52, background: YEL, borderRadius: 4 }} />
        <div style={{ position: "absolute", right: 0, top: -22, width: 8, height: 52, background: YEL, borderRadius: 4 }} />
      </div>
      <div style={{ marginTop: 22, width: w, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 92, color: YEL, opacity: clamp01(p * 2 - 0.6), textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.8)" }}>15 cm</div>
    </Abs>
  );
};

// ---------- ESCENA 1: gancho. Foto oficial del ASUS GR1X + logo NVIDIA desde el fotograma 0 ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const to = CUTS.s2;
  if (t > to + 0.1) return null;
  const out = ease(t, to - 0.12, 0.12);
  const push = 1 + t * 0.05;
  const glowP = ease(t, T.ia0, 0.4);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 540, top: 330, transform: `translate(-50%, -50%) scale(${0.92 + Math.sin(t * 3) * 0.02})` }}>
        <div style={{ background: "rgba(0,0,0,0.78)", padding: "26px 44px", borderRadius: 24, border: `3px solid ${NV}`, boxShadow: `0 0 60px ${NV}66` }}>
          <Img src={S("nvidia_full.png")} style={{ height: 80, filter: "invert(1) brightness(2)" }} />
        </div>
      </Abs>
      <Abs style={{ left: 540, top: 790, transform: `translate(-50%, -50%) scale(${push}) rotate(${-4 + Math.sin(t * 2) * 1.5}deg)` }}>
        <Img src={S("asus_product.png")} style={{ width: 980, filter: `drop-shadow(0 60px 60px rgba(0,0,0,0.8)) drop-shadow(0 0 ${90 * glowP}px ${NV})` }} />
      </Abs>
      {/* superordenador: chip "IA" que entra en la caja */}
      <Abs style={{ left: 540 + (1 - ease(t, T.caja0, 0.5)) * 330, top: 700 - (1 - ease(t, T.caja0, 0.5)) * 220, transform: `translate(-50%, -50%) scale(${(t < T.ia0 ? 0 : ease(t, T.ia0, 0.25, Easing.out(Easing.back(2)))) * (1 - ease(t, T.caja0 + 0.35, 0.3) * 0.55)})` }}>
        <div style={{ width: 190, height: 190, borderRadius: 30, background: "linear-gradient(145deg,#1d2a10,#0b1205)", border: `6px solid ${NV}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: NV, boxShadow: `0 0 80px ${NV}` }}>IA</div>
      </Abs>
      <Ruler at={T.quince - 0.05} until={to} x={220} y={1060} w={640} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: ASUS, Dell, MSI ----------
const Brands: React.FC = () => {
  const { t } = useT();
  if (t < CUTS.s3 - 0.05 || t > CUTS.s4 + 0.1) return null;
  const until = CUTS.s4 - 0.12;
  return (
    <>
      <Product src="asus_product.png" at={CUTS.s3} until={until} x={290} y={430} w={480} rot={-4} />
      <Pop at={T.asus} until={until} x={290} y={650}><Logo src="asus.svg" h={90} style={{ filter: "drop-shadow(0 4px 10px #000)" }} /></Pop>
      <Product src="dell_product.png" at={T.dell - 0.08} until={until} x={790} y={560} w={480} rot={3} glow={TEAL} />
      <Pop at={T.dell} until={until} x={790} y={770}><Logo src="dell.svg" h={100} style={{ filter: "drop-shadow(0 4px 10px #000)" }} /></Pop>
      <Product src="msi_product.png" at={T.msi - 0.08} until={until} x={540} y={980} w={600} rot={-2} glow={RED} />
      <Pop at={T.msi} until={until} x={540} y={1120}><Logo src="msi.svg" h={80} style={{ filter: "drop-shadow(0 4px 10px #000)" }} /></Pop>
    </>
  );
};

// ---------- ESCENA 6: la IA en tu mesa, sin internet ----------
const Desk: React.FC = () => {
  const { on, t } = useWin(CUTS.s6, CUTS.s7);
  if (!on) return null;
  const off = ease(t, T.sin0, 0.3);
  return (
    <>
      <Photo src="asus_aiage-1.jpg" from={CUTS.s6} to={CUTS.s7} x={60} y={330} w={960} h={672} enterFrom="bottom" />
      <Pop at={T.sin0 - 0.1} until={CUTS.s7 - 0.12} x={540} y={1110}><WifiOff s={0.8} off={off} /></Pop>
    </>
  );
};

const WifiOff: React.FC<{ s: number; off: number; icon?: "wifi" | "cloud" }> = ({ s, off, icon = "wifi" }) => (
  <div style={{ width: 240 * s, height: 240 * s, borderRadius: "50%", background: "rgba(0,0,0,0.78)", border: `5px solid ${off > 0.5 ? RED : TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${off > 0.5 ? RED : TEAL}88` }}>
    <svg width={150 * s} height={150 * s} viewBox="0 0 24 24">
      {icon === "wifi" ? (
        <>
          <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="19" r="1.6" fill="#fff" />
        </>
      ) : (
        <path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.4 9.2 4.4 4.4 0 0 0 7 18z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      )}
      <path d={`M3 3 L${3 + 18 * off} ${3 + 18 * off}`} stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  </div>
);

// ---------- ESCENA 7: re-gancho ----------
const Rehook: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s7, CUTS.s8);
  if (!on) return null;
  const flash = 1 - ease(t, CUTS.s7, 0.25);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.7 }} />
      <Abs style={{ left: 540, top: 760, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pin}) rotate(${Math.sin(t * 40) * (1 - ease(t, CUTS.s7, 0.5)) * 4}deg)`, opacity: 1 - pout }}>
        <div style={{ position: "relative", width: 720, height: 720, borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: `8px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 120px ${RED}88` }}>
          <Img src={S("asus_product.png")} style={{ width: 600, transform: "rotate(-8deg)" }} />
          <div style={{ position: "absolute", fontFamily: SANS, fontWeight: 900, fontSize: 380, color: "#fff", textShadow: `0 0 50px ${RED}, 0 10px 0 #000` }}>?</div>
        </div>
      </Abs>
      <Stamp at={T.bestia} x={540} y={1210} text="LO BESTIA" color={RED} size={96} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 8: ni Intel ni AMD ----------
const NoX86: React.FC = () => {
  const { t } = useT();
  if (t < CUTS.s8 - 0.05 || t > CUTS.s9 + 0.1) return null;
  const until = CUTS.s9 - 0.12;
  return (
    <>
      <Pop at={CUTS.s8} until={until} x={300} y={620}><LogoChip src="intel.svg" h={170} crossed={ease(t, T.intel + 0.25, 0.25)} /></Pop>
      <Pop at={CUTS.s8 + 0.2} until={until} x={780} y={900}><LogoChip src="amd.svg" h={150} crossed={ease(t, T.amd + 0.2, 0.25)} /></Pop>
    </>
  );
};

// ---------- ESCENA 9: chip ARM de NVIDIA (foto oficial de ASUS del chip RTX Spark) ----------
const Chip: React.FC = () => {
  return (
    <>
      <Photo src="asus_RTXSpark.jpg" from={CUTS.s9} to={CUTS.s10} x={60} y={380} w={960} h={540} enterFrom="zoom" border={ARMC} />
      <Pop at={T.arm} until={CUTS.s10 - 0.12} x={540} y={1060}><LogoChip src="arm.svg" h={150} /></Pop>
    </>
  );
};

// ---------- ESCENA 10: la misma arquitectura que tu móvil ----------
const Phone: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.movil - 0.25, CUTS.s11);
  if (!on) return null;
  return (
    <Abs style={{ left: 760, top: 1030, transform: `translate(-50%,-50%) scale(${pin * 0.8}) rotate(${6 + Math.sin(t * 2) * 2}deg)`, opacity: 1 - pout }}>
      <div style={{ width: 250, height: 500, borderRadius: 46, background: "#111", border: "8px solid #2a2a2e", boxShadow: `0 40px 90px rgba(0,0,0,0.7), 0 0 50px ${ARMC}66`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: 16, width: 80, height: 20, borderRadius: 10, background: "#000" }} />
        <div style={{ width: 150, height: 150, borderRadius: 22, background: "linear-gradient(145deg,#0d2a36,#071419)", border: `5px solid ${ARMC}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${ARMC}` }}>
          <Img src={S("arm.svg")} style={{ width: 110 }} />
        </div>
      </div>
    </Abs>
  );
};

// ---------- ESCENA 11: ¿qué mueve una caja tan pequeña? ----------
const Question: React.FC = () => {
  const { t } = useT();
  const { on, pout } = useWin(CUTS.s11, CUTS.s12);
  if (!on) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Product src="asus_product.png" at={CUTS.s11} until={CUTS.s12 - 0.12} x={540} y={760} w={620 * (1 - ease(t, T.pequena, 0.4) * 0.35)} />
      <Pop at={T.mueve} until={CUTS.s12 - 0.12} x={830} y={520} rot={10}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 260, color: "#fff", textShadow: `0 0 40px ${NV}, 0 10px 0 #000` }}>?</div></Pop>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 12: 128 GB (imagen oficial de ASUS) + contador ----------
const Memory: React.FC = () => {
  const { t } = useT();
  const n = Math.round(128 * ease(t, T.n128 - 0.25, 0.6));
  return (
    <>
      <Photo src="asus_memory.jpg" from={CUTS.s12} to={CUTS.s13} x={140} y={330} w={800} h={667} enterFrom="right" border={TEAL} />
      {t >= T.n128 - 0.3 && t < CUTS.s13 ? (
        <Pop at={T.n128 - 0.3} until={CUTS.s13 - 0.12} x={540} y={1110}>
          <Card w={640} style={{ textAlign: "center", padding: "20px 30px" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 84, color: TEAL, textShadow: `0 0 24px ${TEAL}` }}>{n} GB</div>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.75)", opacity: ease(t, T.memoria, 0.3) }}>memoria unificada CPU + GPU</div>
          </Card>
        </Pop>
      ) : null}
    </>
  );
};

// ---------- ESCENA 14: precio (VideoCardz, precios de ASUS en Europa) ----------
// ---------- ESCENA 18: tus archivos entran en la caja, no salen ----------
const FILES = [
  { name: "contrato.pdf", color: "#FF4D5E", key: "contratos" },
  { name: "nóminas.xlsx", color: "#28c840", key: "nominas" },
  { name: "empresa/código", color: "#8B7CFF", key: "codigo" },
] as const;
const Files: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s18, CUTS.s19);
  if (!on) return null;
  const ats = [T.contratos, T.nominas, T.codigo];
  const lock = ease(t, T.miedo - 0.1, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 540, top: 960, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * pin})` }}>
        <div style={{ position: "relative" }}>
          <Img src={S("asus_product.png")} style={{ width: 640, filter: `drop-shadow(0 40px 40px rgba(0,0,0,0.7)) drop-shadow(0 0 ${50 * lock}px ${TEAL})` }} />
          {lock > 0 ? (
            <div style={{ position: "absolute", left: 270, top: -70, transform: `scale(${lock})`, width: 110, height: 110, borderRadius: 55, background: TEAL, display: "flex", alignItems: "center", justifyContent: "center", border: "5px solid #fff", boxShadow: `0 0 40px ${TEAL}` }}>
              <svg width="56" height="56" viewBox="0 0 24 24"><path fill="#06121a" d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 9V6a3 3 0 1 1 6 0v4z" /></svg>
            </div>
          ) : null}
        </div>
      </Abs>
      {FILES.map((f, i) => {
        const a = ats[i];
        if (t < a - 0.05) return null;
        const fly = ease(t, a + 0.35, 0.45, Easing.in(Easing.cubic));
        const x0 = [230, 540, 850][i];
        const x = x0 + (540 - x0) * fly;
        const y = 430 + (900 - 430) * fly;
        const s = ease(t, a - 0.05, 0.25, Easing.out(Easing.back(2))) * (1 - fly * 0.7);
        return (
          <Abs key={f.name} style={{ left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: 1 - ease(t, a + 0.7, 0.12) }}>
            <div style={{ width: 230, height: 280, borderRadius: 18, background: "#f4f4f6", boxShadow: "0 30px 60px rgba(0,0,0,0.6)", position: "relative", overflow: "hidden", fontFamily: UI }}>
              <div style={{ height: 70, background: f.color }} />
              {[0, 1, 2, 3].map((k) => <div key={k} style={{ margin: "18px 22px 0", height: 12, borderRadius: 6, background: "#d4d4da", width: [180, 150, 170, 110][k] }} />)}
              <div style={{ position: "absolute", bottom: 16, left: 0, right: 0, textAlign: "center", fontWeight: 700, fontSize: 24, color: "#222" }}>{f.name}</div>
            </div>
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 19: trabajando 24 h (vídeo oficial de ASUS de la refrigeración) + nube tachada ----------
const AlwaysOn: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s19, CUTS.s20);
  if (!on) return null;
  const off = ease(t, T.pagar, 0.3);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 60, top: 360, opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.8 + 0.2 * pin}) rotate(-1.5deg)` }}>
        <div style={{ width: 960, height: 540, borderRadius: 24, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "4px solid rgba(255,255,255,0.85)" }}>
          <Sequence from={Math.round(CUTS.s19 * 30)} layout="none">
            <OffthreadVideo src={S("asus_thermal.mp4")} muted style={{ width: 960, height: 540, objectFit: "cover" }} />
          </Sequence>
        </div>
        <div style={{ marginTop: 14, fontFamily: UI, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.8)" }}>ASUS ProArt GR1X · refrigeración para uso 24/7</div>
      </Abs>
      <Stamp at={T.n24} until={CUTS.s20 - 0.12} x={330} y={1060} text="24/7" color={NV} size={100} rot={-6} />
      <Pop at={T.nube - 0.5} until={CUTS.s20 - 0.12} x={800} y={1080}><WifiOff s={0.8} off={off} icon="cloud" /></Pop>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 17: ni OpenAI, ni Google, ni nadie ----------
const NoCloudAI: React.FC = () => {
  const { t } = useT();
  if (t < CUTS.s17 - 0.05 || t > CUTS.s18 + 0.1) return null;
  const until = CUTS.s18 - 0.12;
  return (
    <>
      <Pop at={CUTS.s17} until={until} x={310} y={580}><LogoChip src="openai.svg" h={120} label="OpenAI" crossed={ease(t, T.openai + 0.25, 0.25)} /></Pop>
      <Pop at={T.google - 0.05} until={until} x={770} y={800}><LogoChip src="google_color.svg" h={120} label="Google" crossed={ease(t, T.google + 0.2, 0.25)} /></Pop>
      <Stamp at={T.nadie} until={until} x={540} y={1080} text="PRIVADO" color={TEAL} size={96} rot={-5} />
    </>
  );
};
// ---------- mascota a un lado (cambia de lado por bloque) ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "R" },
  { at: CUTS.s4, side: "L" },
  { at: CUTS.s7, side: "R" },
  { at: CUTS.s11, side: "L" },
  { at: CUTS.s15, side: "R" },
  { at: CUTS.s18, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.quince, g: "cheer" }, { at: T.se, g: "explain" }, { at: T.pesa, g: "point" },
  { at: T.la0, g: "explain" }, { at: T.pero, g: "shrug" }, { at: T.dentro, g: "point" }, { at: T.chip, g: "explain" },
  { at: T.mueve, g: "shrug" }, { at: T.n128, g: "cheer" }, { at: T.modelos, g: "explain" }, { at: T.cuesta, g: "shrug" },
  { at: T.preguntas, g: "point" }, { at: T.tus, g: "explain" }, { at: T.nadie, g: "cheer" }, { at: T.puedes, g: "explain" },
  { at: T.dejas, g: "point" }, { at: T.sigueme, g: "wave" },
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
  const hops = [T.quince, T.bestia, T.euros, T.nadie];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (t >= CUTS.s20) return null; // en el final saluda dentro del móvil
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
const KEY = new Set(["nvidia", "ia", "15", "rtx", "spark", "asus", "dell", "msi", "windows", "11", "internet", "bestia", "intel", "amd", "arm", "128", "gigas", "petaflop", "120.000", "4.700", "euros", "local", "openai", "google", "nadie", "24", "nube", "noticiasde.ia"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  if (t >= CUTS.s20 && c[0].start < CUTS.s20 - 0.05) return null;
  const top = t >= CUTS.s20 ? 1240 : 1300;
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


// cámara: sacudida en los golpes
const useShake = () => {
  const { t } = useT();
  const hits = [T.quince, CUTS.s7, T.bestia, T.arm, T.n128, T.euros, T.nadie];
  let dx = 0, dy = 0;
  hits.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};


const Brand: React.FC = () => (
  <Abs style={{ top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>noticiasde.ia</div>
  </Abs>
);

export const RtxReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 2: blog oficial de NVIDIA */}
        <Browser src="nvblog.png" url="blogs.nvidia.com/blog/rtx-spark-desktop-local-ai-available-now" from={CUTS.s2} to={CUTS.s3} h={700}
          focus={[{ at: CUTS.s2, x: 540, y: 380, z: 1.05 }, { at: T.rtx - 0.15, x: 380, y: 160, z: 1.7 }]}
          hl={[{ at: T.rtx, x: 63, y: 120, w: 632, h: 35, color: NV }]} />
        <Brands />
        {/* 4: ficha técnica de ASUS, 1,48 kg */}
        <Browser src="asus_spec.png" url="asus.com/…/proart-gr1x-mini-pc/techspec" from={CUTS.s4} to={CUTS.s5} h={560} y={340} enterFrom="right"
          focus={[{ at: CUTS.s4, x: 300, y: 3090, z: 1.6 }, { at: T.kilo - 0.1, x: 260, y: 3180, z: 2.3 }]}
          hl={[{ at: T.kilo, x: 60, y: 3173, w: 100, h: 21 }]} />
        {/* 5: web de ASUS, Windows 11 */}
        <Browser src="asus.png" url="asus.com/…/proart-gr1x-mini-pc" from={CUTS.s5} to={CUTS.s6} h={620} y={300} enterFrom="left"
          focus={[{ at: CUTS.s5, x: 480, y: 1160, z: 2.0 }]}
          hl={[{ at: T.windows, x: 347, y: 1160, w: 167, h: 22, color: TEAL }]} />
        <Pop at={T.windows + 0.05} until={CUTS.s6 - 0.12} x={540} y={1070}><LogoChip src="windows11.svg" h={100} label="Windows 11" /></Pop>
        <Desk />
        <Rehook />
        <NoX86 />
        <Chip />
        {/* 10: NVIDIA lo dice: Windows on Arm */}
        <Browser src="nvblog.png" url="blogs.nvidia.com/blog/rtx-spark-desktop-local-ai-available-now" from={CUTS.s10} to={CUTS.s11} h={520} y={300} enterFrom="right"
          focus={[{ at: CUTS.s10, x: 300, y: 1140, z: 2.2 }]}
          hl={[{ at: T.misma, x: 63, y: 1132, w: 256, h: 19, color: ARMC }]} />
        <Phone />
        <Question />
        <Memory />
        {/* 13: blog de NVIDIA: 1 petaflop y modelos de 120B */}
        <Browser src="nvblog.png" url="blogs.nvidia.com/blog/rtx-spark-desktop-local-ai-available-now" from={CUTS.s13} to={CUTS.s14} h={700} enterFrom="zoom"
          focus={[{ at: CUTS.s13, x: 420, y: 1985, z: 1.9 }, { at: T.modelos - 0.1, x: 360, y: 2140, z: 2.0 }]}
          hl={[{ at: T.petaflop, x: 585, y: 1970, w: 140, h: 22, color: NV }, { at: T.n120, x: 98, y: 2133, w: 484, h: 19 }]} />
        {/* 14: precio en Europa (VideoCardz, fuente ASUS Alemania) */}
        <Browser src="vc_asus.png" url="videocardz.com/newz/asus-proart-gr1x-with-rtx-spark-now-available" from={CUTS.s14} to={CUTS.s15} h={640} y={300} dark enterFrom="left"
          focus={[{ at: CUTS.s14, x: 540, y: 300, z: 1.0 }, { at: T.cuesta - 0.1, x: 420, y: 712, z: 2.1 }]}
          hl={[{ at: T.cuesta + 0.2, x: 216, y: 703, w: 396, h: 19 }, { at: T.n4700, x: 484, y: 703, w: 54, h: 19, color: RED }]} />
        <Stamp at={T.euros} until={CUTS.s15 - 0.1} x={540} y={1080} text="4.699 €" color={RED} size={96} rot={-6} />
        {/* 15: ASUS: datos privados y en el dispositivo */}
        <Browser src="asus.png" url="asus.com/…/proart-gr1x-mini-pc" from={CUTS.s15} to={CUTS.s16} h={620} y={300} enterFrom="zoom"
          focus={[{ at: CUTS.s15, x: 540, y: 1250, z: 1.4 }, { at: T.esta - 0.2, x: 620, y: 1305, z: 1.9 }]}
          hl={[{ at: T.local1, x: 97, y: 1292, w: 890, h: 22, color: TEAL }]} />
        {/* 16: NVIDIA: lo procesado en local se queda en el PC */}
        <Browser src="nvblog.png" url="blogs.nvidia.com/blog/rtx-spark-desktop-local-ai-available-now" from={CUTS.s16} to={CUTS.s17} h={560} y={330} enterFrom="right"
          focus={[{ at: CUTS.s16, x: 400, y: 1448, z: 2.0 }]}
          hl={[{ at: T.salen, x: 63, y: 1437, w: 578, h: 19, color: TEAL }]} />
        <NoCloudAI />
        <Files />
        <AlwaysOn />
        {t >= CUTS.s20 - 0.05 ? <FollowPhone tIn={CUTS.s20} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/rtx.wav")} /> : null}
    </AbsoluteFill>
  );
};
