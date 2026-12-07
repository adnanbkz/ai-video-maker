// Vídeo: Impeccable (pbakaus/impeccable), la skill que audita diseños (2026-11-04). 30 s, voz Emilio.
// FORMATO NUEVO (Adnan, 2026-11-04): la mascota entra y sale por los LATERALES (cambia de lado en cada bloque),
// escenas en movimiento continuo (cámara que respira, tarjetas en 3D, cintas infinitas, barridos laterales entre
// bloques) e imágenes reales de impeccable.style y del README del repo en public/refs/impeccable/.
// El nombre "Impeccable" no se enseña hasta el bloque 5 ("Se llama Impecable").
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../impeccable.timing.json";
import envJson from "../impeccable.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.9;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const INK = "#18222F";
const GOLD = "#FFB900";
const RED = "#FF5A5F";
const ORANGE = "#FF8A3D";
const YEL = "#FFE04A";
const GREEN = "#5EE07A";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/impeccable/${f}`);

export const T = {
  skill: A("skill"),
  web: A("web"),
  ia: A("ia", 0),
  porque: A("porque"),
  igual: A("igual"),
  letra: A("letra"),
  degradado: A("degradado"),
  tarjetas: A("tarjetas", 0),
  tarjetas2: A("tarjetas", 1),
  ojo: A("ojo"),
  creo: A("creo"),
  google: A("google"),
  tiene: A("tiene"),
  cien: A("100.000|100000"),
  estrellas: A("estrellas"),
  que: A("hace", 1) - 0.08,
  audita: A("audita"),
  experto: A("experto"),
  margenes: A("margenes"),
  contraste: A("contraste"),
  acces: A("accesibilidad"),
  usab: A("usabilidad"),
  dice: A("dice"),
  arreglar: A("arreglar"),
  primero: A("primero"),
  llama: A("llama"),
  impecable: A("impecable", 0),
  comenta: A("comenta"),
  impecable2: A("impecable", 1),
  paso: A("paso"),
  enlace: A("enlace"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cada uno con barrido lateral + whoosh)
const CUTS = [T.porque - 0.1, T.ojo - 0.15, T.que - 0.05, T.llama - 0.1, T.sigueme - 0.15];

// ---------- fondo: atardecer morado → ámbar, bokeh que se mueve, grano ----------
const BOKEH = Array.from({ length: 26 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 56, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  // el fondo se desplaza en la dirección del último barrido: sensación de cámara viajando
  const k = CUTS.filter((c) => t > c).length;
  const pan = CUTS.reduce((a, c, i) => a + ease(t, c, 0.5) * (i % 2 ? -1 : 1) * 120, 0) + t * 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1b1240 0%, #2f1d5e 30%, #4a2a6e 55%, #8a3f62 78%, #e08a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 220, top: 160 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${k % 2 ? "#ffb90026" : K.teal + "26"} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 360 - 600 + Math.cos(t * 0.3) * 100, top: 1450 - 600, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.42) 0%, rgba(255,130,90,0.12) 40%, transparent 66%)" }} />
      <svg width={1400} height={1920} style={{ position: "absolute", left: -160 + ((pan * 0.35) % 92), filter: "blur(5px)", opacity: 0.55 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const w = 70 + rnd(i + 5) * 70;
          const h = 220 + rnd(i + 9) * 380;
          const x = i * 92 - 20;
          return (
            <g key={i}>
              <rect x={x} y={1560 - h} width={w} height={h + 400} fill="#2a1840" />
              {Array.from({ length: 10 }).map((_, j) =>
                rnd(i * 13 + j) > 0.55 ? <rect key={j} x={x + 12 + (j % 3) * 20} y={1560 - h + 24 + Math.floor(j / 3) * 46} width={10} height={16} fill="#ffc47a" opacity={0.8} /> : null,
              )}
            </g>
          );
        })}
      </svg>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((((b.x - b.r + pan * (0.5 + (i % 3) * 0.3)) % 1180) + 1180) % 1180) - 50,
            top: b.y - b.r - ((t * 14 + b.ph * 40) % 220),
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

// ---------- MASCOTA EN LOS LATERALES ----------
// Cambia de lado en cada bloque: sale deslizándose por su borde y entra por el contrario, inclinada hacia el centro.
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: CUTS[0], side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.ia, g: "shrug" },
  { at: T.porque, g: "explain" },
  { at: T.igual, g: "shrug" },
  { at: T.letra, g: "point" },
  { at: T.tarjetas, g: "explain" },
  { at: T.ojo, g: "point" },
  { at: T.google, g: "explain" },
  { at: T.cien, g: "cheer" },
  { at: T.que, g: "shrug" },
  { at: T.audita, g: "point" },
  { at: T.margenes, g: "explain" },
  { at: T.dice, g: "point" },
  { at: T.llama, g: "cheer" },
  { at: T.comenta, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.56;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  // entrada con muelle desde fuera del encuadre, salida rápida 0,22 s antes del corte
  const pin = sp(cur.at + (idx === 0 ? 0.05 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 175 : 175;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1630 + Math.sin(t * 3.1) * 8;
  // salto en los golpes
  const hops = [T.ojo, T.cien, T.impecable];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 50 : a), 0);
  const lean = (R ? -1 : 1) * (7 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 170, top: base - 40, width: 340, height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)", opacity: vis }} />
      <canvas
        ref={cv}
        width={W}
        height={H}
        style={{
          position: "absolute",
          left: cx - W / 2,
          top: base - H + 10 - hop,
          // en el lado derecho se refleja (mira y señala hacia el centro); nunca se deforma
          transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`,
          transformOrigin: "50% 100%",
        }}
      />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(["skill", "ia", "igual", "letra", "degradado", "morado", "tarjetas", "google", "100.000", "estrellas", "audita", "experto", "margenes", "contraste", "accesibilidad", "usabilidad", "primero", "impecable", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Google|Impecable)/.test(w.w);
    if (cur.length && (gap > 0.14 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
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
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.16);
  return (
    <Abs style={{ top: 262, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "").replace(/^noticiasde\.ia$/i, "noticiasde.ia");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 800 : 600,
              fontSize: 60,
              letterSpacing: -1,
              color: said ? CREAM : "rgba(255,248,236,0.4)",
              padding: key ? "0 12px" : 0,
              borderRadius: 10,
              background: key && said ? "rgba(20,211,214,0.2)" : "transparent",
              boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
              textShadow: said ? "0 0 30px rgba(255,180,120,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- bloques con barrido lateral (whip pan) ----------
const Seg: React.FC<{ from: number; to: number; dir?: 1 | -1; children: React.ReactNode }> = ({ from, to, dir = 1, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const pin = ease(t, from - 0.05, 0.32, Easing.out(Easing.exp));
  const pout = ease(t, to, 0.28, Easing.in(Easing.cubic));
  const x = (1 - pin) * 900 * dir - pout * 900 * dir;
  const blur = (1 - pin) * 26 + pout * 26;
  return (
    <AbsoluteFill style={{ opacity: Math.min(clamp01(pin * 2), 1 - pout * 0.6), transform: `translateX(${x}px) skewX(${-dir * (1 - pin + pout) * 8}deg)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// navegador con imagen real, inclinable en 3D
const Browser: React.FC<{ w: number; h: number; src?: string; children?: React.ReactNode; fit?: "cover" | "contain"; pos?: string }> = ({ w, h, src, children, fit = "cover", pos = "top" }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: "#141a2c", border: `6px solid ${INK}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 3px #4b5378", overflow: "hidden", position: "relative" }}>
    <div style={{ height: 44, background: "#232a40", display: "flex", alignItems: "center", gap: 10, paddingLeft: 18 }}>
      {[RED, YEL, GREEN].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
      ))}
      <div style={{ marginLeft: 16, height: 22, width: w * 0.45, borderRadius: 11, background: "rgba(255,255,255,0.12)" }} />
    </div>
    <div style={{ position: "relative", width: "100%", height: h - 44 }}>
      {src ? <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, display: "block" }} /> : null}
      {children}
    </div>
  </div>
);

const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number; rot?: number }> = ({ at, x, y, children, color = RED, size = 90, rot = -8 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 450, width: 900, top: y - 70, display: "flex", justifyContent: "center", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `9px solid ${color}`, borderRadius: 20, padding: "4px 34px", letterSpacing: 2, background: "rgba(20,8,30,0.7)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};

// ---------- 1. GANCHO ----------
const MysterySkill: React.FC<{ p: number }> = ({ p }) => {
  const { t } = useT();
  return (
    <div
      style={{
        width: 230,
        height: 280,
        borderRadius: 34,
        background: "linear-gradient(160deg, #1d2440, #0d1222)",
        border: `6px solid ${GOLD}`,
        boxShadow: `0 0 ${60 + Math.sin(t * 6) * 20}px ${GOLD}aa, 0 30px 60px rgba(0,0,0,0.5)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `perspective(900px) rotateY(${(1 - p) * 540 + Math.sin(t * 2) * 12}deg) scale(${p})`,
      }}
    >
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: GOLD, lineHeight: 1, textShadow: `0 0 30px ${GOLD}` }}>?</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: CREAM, letterSpacing: 4 }}>SKILL</div>
    </div>
  );
};

const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pS = sp(T.skill - 0.1, 140, 12);
  const pB = sp(T.web - 0.2, 150, 15);
  const ry = -28 + 30 * pB + Math.sin(t * 1.4) * 5;
  const zoom = 1 + t * 0.03;
  return (
    <Abs style={{ inset: 0 }}>
      {/* copias desenfocadas al fondo: todas iguales */}
      {[-1, 1].map((d) => (
        <Abs key={d} style={{ left: 540 + d * 330 - 240, top: 560 + d * 40 - Math.sin(t + d) * 20, opacity: 0.45 * pB, filter: "blur(7px)", transform: `rotate(${d * 9}deg) scale(0.75)` }}>
          <Browser w={480} h={480} src={ref("slop_lumina.png")} />
        </Abs>
      ))}
      <Abs style={{ left: 540 - 360 + 40, top: 520, transform: `perspective(1400px) rotateY(${ry}deg) rotateX(${6 + Math.sin(t * 1.1) * 3}deg) scale(${(0.55 + 0.45 * pB) * zoom})`, opacity: clamp01(pB * 2) }}>
        <Browser w={720} h={720} src={ref("slop_lumina.png")} />
      </Abs>
      <Abs style={{ left: 860 - 115, top: 410 + Math.sin(t * 2.4) * 14 }}>
        <MysterySkill p={pS} />
      </Abs>
      <Stamp at={T.ia - 0.05} x={600} y={1180} size={96}>
        HECHA CON IA
      </Stamp>
      <Sparks at={T.skill} x={860} y={540} color={GOLD} />
    </Abs>
  );
};

// ---------- 2. RETRASO 1: la IA siempre diseña igual ----------
const SlopSite: React.FC<{ w: number; seed: number }> = ({ w, seed }) => {
  const h = w * 0.78;
  const u = w / 400;
  return (
    <div style={{ width: w, height: h, borderRadius: 18 * u, overflow: "hidden", border: `${4 * u}px solid ${INK}`, background: "linear-gradient(160deg, #1a1033, #120a24)", position: "relative", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: -60 * u, top: -80 * u, width: 300 * u, height: 300 * u, borderRadius: "50%", background: "radial-gradient(circle, #8b5cf6aa, transparent 65%)" }} />
      <div style={{ position: "absolute", right: -60 * u, top: 20 * u, width: 240 * u, height: 240 * u, borderRadius: "50%", background: "radial-gradient(circle, #3b82f688, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 20 * u, top: 16 * u, width: 60 * u, height: 10 * u, borderRadius: 5 * u, background: "#c4b5fd" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 50 * u, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 * u }}>
        <div style={{ padding: `${3 * u}px ${12 * u}px`, borderRadius: 20 * u, border: `${1.5 * u}px solid #8b5cf6`, fontFamily: SANS, fontSize: 10 * u, color: "#c4b5fd", fontWeight: 700 }}>✦ AI POWERED</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 * u, lineHeight: 1.05, textAlign: "center", background: "linear-gradient(90deg, #fff, #c084fc, #60a5fa)", WebkitBackgroundClip: "text", color: "transparent" }}>
          Build faster
          <br />
          with AI
        </div>
        <div style={{ padding: `${6 * u}px ${18 * u}px`, borderRadius: 30 * u, background: "linear-gradient(90deg, #8b5cf6, #ec4899)", color: "#fff", fontFamily: SANS, fontSize: 12 * u, fontWeight: 700 }}>Get started →</div>
      </div>
      <div style={{ position: "absolute", left: 20 * u, right: 20 * u, bottom: 16 * u, display: "flex", gap: 10 * u }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ flex: 1, height: 70 * u, borderRadius: 12 * u, background: "rgba(255,255,255,0.06)", border: `${1.5 * u}px solid rgba(255,255,255,0.12)`, padding: 8 * u, boxSizing: "border-box" }}>
            <div style={{ width: 22 * u, height: 22 * u, borderRadius: 7 * u, background: "linear-gradient(135deg, #8b5cf6, #3b82f6)" }} />
            <div style={{ marginTop: 8 * u, height: 6 * u, width: "70%", borderRadius: 3 * u, background: "rgba(255,255,255,0.3)" }} />
          </div>
        ))}
      </div>
      {seed % 2 ? null : null}
    </div>
  );
};

const Conveyor: React.FC<{ dim: number }> = ({ dim }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.porque - 0.05, 150, 14);
  const flashSame = t > T.igual && t < T.igual + 0.5 ? 1 - (t - T.igual) / 0.5 : 0;
  const cols = 4;
  const rows = 6;
  const cw = 360;
  const gap = 40;
  const scroll = ((t - T.porque) * 160) % ((cw * 0.78 + gap) * 2);
  return (
    <Abs style={{ inset: 0, opacity: (1 - dim * 0.75) * clamp01(p * 2) }}>
      <Abs style={{ left: -380, top: 140 - scroll, transform: `perspective(1600px) rotateX(28deg) rotateZ(-14deg) scale(${0.8 + 0.2 * p})`, transformOrigin: "50% 50%" }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ display: "flex", gap, marginBottom: gap, transform: `translateX(${(r % 2 ? -1 : 1) * ((t * 60) % 400) - 200}px)` }}>
            {Array.from({ length: cols + 1 }).map((_, c) => (
              <div key={c} style={{ position: "relative", boxShadow: flashSame > 0 ? `0 0 ${60 * flashSame}px ${K.teal}` : undefined }}>
                <SlopSite w={cw} seed={r * 7 + c} />
              </div>
            ))}
          </div>
        ))}
      </Abs>
      {flashSame > 0 ? (
        <Abs style={{ left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `scale(${1.6 - 0.6 * (1 - flashSame)})`, opacity: flashSame }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 260, color: K.teal, textShadow: `0 0 50px ${K.teal}, 0 10px 0 ${INK}` }}>=</div>
        </Abs>
      ) : null}
    </Abs>
  );
};

const Chip: React.FC<{ at: number; x: number; y: number; rot?: number; from?: number; children: React.ReactNode }> = ({ at, x, y, rot = 0, from = 1, children }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 220, 13);
  return (
    <Abs style={{ left: x, top: y + Math.sin(t * 2.3 + x) * 10, transform: `translate(-50%, -50%) translateX(${(1 - p) * 700 * from}px) rotate(${rot * p + (1 - p) * 40 * from}deg) scale(${0.4 + 0.6 * p})`, opacity: clamp01(p * 3) }}>
      {children}
    </Abs>
  );
};

const NestedCards: React.FC = () => {
  const { t } = useT();
  const tt = t - T.tarjetas;
  // zoom infinito: cada tarjeta contiene otra, la cámara entra sin parar
  const k = (tt * 0.9) % 1;
  const levels = 7;
  return (
    <Abs style={{ left: 540 - 380 + 30, top: 470, width: 760, height: 760, overflow: "hidden", borderRadius: 40, border: `6px solid ${INK}`, boxShadow: "0 40px 90px rgba(0,0,0,0.5)", background: "#120a24", opacity: ease(t, T.tarjetas - 0.1, 0.2), transform: `rotate(${Math.sin(t * 1.5) * 3}deg)` }}>
      {Array.from({ length: levels }).map((_, i) => {
        const sc = Math.pow(1.75, i + k - 1);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 380 - 340,
              top: 380 - 340,
              width: 680,
              height: 680,
              borderRadius: 60,
              border: "8px solid rgba(196,181,253,0.85)",
              background: i % 2 ? "linear-gradient(160deg, rgba(139,92,246,0.35), rgba(59,130,246,0.25))" : "rgba(255,255,255,0.06)",
              transform: `scale(${1 / sc})`,
              boxShadow: "0 0 40px rgba(139,92,246,0.5)",
            }}
          />
        );
      })}
    </Abs>
  );
};

const Clones: React.FC = () => {
  const { t } = useT();
  const nested = ease(t, T.tarjetas - 0.15, 0.3);
  return (
    <Abs style={{ inset: 0 }}>
      <Conveyor dim={Math.max(ease(t, T.letra - 0.2, 0.3) * 0.6, nested)} />
      {t < T.tarjetas + 0.3 ? (
        <Abs style={{ inset: 0, opacity: 1 - nested }}>
          <Chip at={T.letra - 0.05} x={380} y={720} rot={-6} from={-1}>
            <div style={{ width: 330, height: 330, borderRadius: 50, background: CREAM, border: `8px solid ${INK}`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 190, color: INK, lineHeight: 1 }}>Aa</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#7c3aed" }}>Inter</div>
            </div>
          </Chip>
          <Chip at={T.degradado - 0.05} x={700} y={1010} rot={8}>
            <div style={{ width: 380, height: 300, borderRadius: 50, background: `linear-gradient(${120 + t * 90}deg, #7c3aed, #ec4899, #3b82f6)`, border: `8px solid ${INK}`, boxShadow: "0 30px 60px rgba(0,0,0,0.5), 0 0 80px #8b5cf6aa" }} />
          </Chip>
        </Abs>
      ) : null}
      {t > T.tarjetas - 0.15 ? <NestedCards /> : null}
    </Abs>
  );
};

// ---------- 3. RE-GANCHO: ex de Google y casi 100.000 estrellas ----------
const Star: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 1.8l3.1 6.6 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.5 1.3-7.1L1.8 9.3l7.1-.9z" fill={color} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);
const STARS = Array.from({ length: 34 }).map((_, i) => ({ x: rnd(i + 11) * 1080, d: rnd(i + 31) * 0.9, s: 40 + rnd(i + 51) * 60, v: 900 + rnd(i + 71) * 700, r: rnd(i + 91) * 360 }));

const ReHook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pA = sp(T.creo - 0.15, 170, 12);
  const pG = sp(T.google - 0.05, 260, 12);
  const up = ease(t, T.tiene - 0.15, 0.4);
  const pC = sp(T.tiene - 0.05, 180, 14);
  const count = Math.round(95000 * ease(t, T.tiene, T.estrellas - T.tiene + 0.2, Easing.out(Easing.quad)));
  const ax = 540 + 60;
  const ay = 760 - up * 230;
  const asz = 400 - up * 140;
  return (
    <Abs style={{ inset: 0 }}>
      {/* lluvia de estrellas */}
      {t > T.tiene
        ? STARS.map((s, i) => {
            const tt = t - T.tiene - s.d;
            if (tt < 0) return null;
            return (
              <Abs key={i} style={{ left: s.x - s.s / 2, top: -100 + tt * s.v, transform: `rotate(${s.r + tt * 200}deg)`, opacity: 0.9 }}>
                <Star size={s.s} />
              </Abs>
            );
          })
        : null}
      {/* rayos detrás del avatar */}
      <Abs style={{ left: ax - 600, top: ay - 600, width: 1200, height: 1200, transform: `rotate(${t * 25}deg) scale(${pA})`, opacity: 0.35 }}>
        <svg width={1200} height={1200}>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const b = a + 0.12;
            return <path key={i} d={`M600 600 L${600 + Math.cos(a) * 700} ${600 + Math.sin(a) * 700} L${600 + Math.cos(b) * 700} ${600 + Math.sin(b) * 700}Z`} fill={i % 2 ? "#ffd27a" : K.teal} />;
          })}
        </svg>
      </Abs>
      <Abs style={{ left: ax - asz / 2, top: ay - asz / 2, width: asz, height: asz, transform: `scale(${pA}) rotate(${(1 - pA) * -60}deg)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", border: `10px solid ${CREAM}`, boxShadow: `0 0 0 8px ${INK}, 0 30px 70px rgba(0,0,0,0.6), 0 0 90px ${K.teal}88` }}>
          <Img src={ref("paul.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ position: "absolute", right: -asz * 0.08, bottom: -asz * 0.02, width: asz * 0.4, height: asz * 0.4, borderRadius: "50%", background: "#fff", border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pG}) rotate(${(1 - pG) * 180}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>
          <Img src={ref("google.svg")} style={{ width: "62%", height: "62%" }} />
        </div>
        <div style={{ position: "absolute", left: -asz * 0.25, top: -asz * 0.12, transform: `scale(${pG}) rotate(-10deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, background: YEL, border: `6px solid ${INK}`, borderRadius: 18, padding: "2px 18px", whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>
          ex-Google
        </div>
      </Abs>
      {/* contador de estrellas de GitHub */}
      {t > T.tiene - 0.1 ? (
        <Abs style={{ left: 540 + 60 - 330, top: 900, width: 660, transform: `translateY(${(1 - pC) * 500}px) scale(${0.6 + 0.4 * pC}) rotate(${Math.sin(t * 2) * 2}deg)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, background: "#0d1117", border: `7px solid ${INK}`, borderRadius: 40, padding: "26px 40px", boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 80px ${GOLD}66, inset 0 0 0 3px #30363d` }}>
            <Img src={ref("github.svg")} style={{ width: 110, height: 110, filter: "invert(1)" }} />
            <Star size={110} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: CREAM, letterSpacing: -3, fontVariantNumeric: "tabular-nums" }}>{count.toLocaleString("es-ES")}</div>
          </div>
        </Abs>
      ) : null}
      <Burst at={T.cien} x={600} y={1000} color={GOLD} />
      <Sparks at={T.cien} x={600} y={1000} color={GOLD} n={18} />
    </Abs>
  );
};

// ---------- 4. RETRASO 2: qué hace → auditoría ----------
const Icon: React.FC<{ k: string; size?: number; c?: string }> = ({ k, size = 70, c = INK }) => {
  const sw = 2.4;
  const P: Record<string, React.ReactNode> = {
    margin: (
      <>
        <rect x={6} y={6} width={12} height={12} rx={2} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M2 3v18M22 3v18M4 12h2M18 12h2" stroke={c} strokeWidth={sw} strokeLinecap="round" />
      </>
    ),
    contrast: (
      <>
        <circle cx={12} cy={12} r={9} fill="none" stroke={c} strokeWidth={sw} />
        <path d="M12 3a9 9 0 0 1 0 18z" fill={c} />
      </>
    ),
    access: (
      <>
        <circle cx={12} cy={4.5} r={2} fill={c} />
        <path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3.5 6M12 15l3.5 6" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
    hand: (
      <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 15a1.6 1.6 0 0 1 2.6-1.9L9 15" stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {P[k]}
    </svg>
  );
};
const CRIT: { k: string; label: string; at: () => number; box: [number, number, number, number]; color: string }[] = [
  { k: "margin", label: "Márgenes", at: () => T.margenes, box: [8, 30, 84, 22], color: K.teal },
  { k: "contrast", label: "Contraste", at: () => T.contraste, box: [12, 68, 76, 12], color: YEL },
  { k: "access", label: "Accesibilidad", at: () => T.acces, box: [24, 83, 30, 11], color: ORANGE },
  { k: "hand", label: "Usabilidad", at: () => T.usab, box: [2, 1, 96, 12], color: "#b38bff" },
];

const Audit: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pB = sp(T.que - 0.05, 160, 14);
  const pT = sp(T.audita - 0.1, 200, 14);
  const toList = ease(t, T.dice - 0.15, 0.4, Easing.inOut(Easing.cubic));
  const cmd = "/audit tu diseño";
  const typedN = Math.max(0, Math.min(cmd.length, Math.floor((t - T.audita) * 26)));
  const scanY = ((t - T.audita) * 0.75) % 1;
  const bw = 600;
  const bh = 640;
  const bx = 640 - toList * 140;
  const by = 900;
  return (
    <Abs style={{ inset: 0 }}>
      {/* web real bajo auditoría */}
      <Abs style={{ left: bx - bw / 2, top: by - bh / 2, transform: `perspective(1500px) rotateY(${12 - 12 * pB + Math.sin(t * 1.2) * 4 + toList * 18}deg) scale(${(0.6 + 0.4 * pB) * (1 - toList * 0.3)})`, opacity: clamp01(pB * 2) * (1 - toList * 0.55), filter: toList > 0.05 ? `blur(${toList * 4}px)` : undefined }}>
        <Browser w={bw} h={bh} src={ref("slop_lumina.png")}>
          {t > T.audita + 0.2 && t < T.dice ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: `${scanY * 100}%`, height: 8, background: K.teal, boxShadow: `0 0 40px 14px ${K.teal}aa` }} />
          ) : null}
          {CRIT.map((c) => {
            const p = ease(t, c.at() - 0.05, 0.25);
            if (p <= 0) return null;
            const [x, y, w, h] = c.box;
            return (
              <div key={c.k} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, border: `6px dashed ${c.color}`, borderRadius: 14, boxShadow: `0 0 30px ${c.color}`, transform: `scale(${1.3 - 0.3 * p})`, opacity: p }} />
            );
          })}
        </Browser>
      </Abs>
      {/* terminal: /impeccable audit (sin nombre todavía: solo el comando) */}
      <Abs style={{ left: 540 - 400, top: 395, width: 800, transform: `translateY(${(1 - pT) * -300}px) rotate(-2deg)`, opacity: clamp01(pT * 2) * (1 - toList) }}>
        <div style={{ background: "#0d0f14", border: `6px solid ${INK}`, borderRadius: 26, padding: "22px 30px", boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 50px ${K.teal}55`, fontFamily: MONO, fontWeight: 700, fontSize: 48, color: CREAM, whiteSpace: "nowrap" }}>
          <span style={{ color: K.teal }}>› </span>
          {cmd.slice(0, typedN)}
          <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: K.teal }}>▌</span>
        </div>
      </Abs>
      {/* criterios: chips que vuelan desde la izquierda (la mascota está a la derecha) */}
      {CRIT.map((c, i) => (
        <Chip key={c.k} at={c.at() - 0.05} x={250 + (i % 2) * 30} y={640 + i * 165} rot={i % 2 ? 4 : -4} from={-1}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, background: CREAM, border: `6px solid ${INK}`, borderRadius: 26, padding: "12px 26px 12px 16px", boxShadow: `0 16px 34px rgba(0,0,0,0.45), 0 0 0 4px ${c.color}`, opacity: 1 - toList }}>
            <div style={{ width: 84, height: 84, borderRadius: 20, background: c.color, display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${INK}` }}>
              <Icon k={c.k} size={60} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: INK, whiteSpace: "nowrap" }}>{c.label}</div>
          </div>
        </Chip>
      ))}
      {/* informe priorizado P0 → P3 */}
      {t > T.dice - 0.2
        ? ["P0", "P1", "P2", "P3"].map((pp, i) => {
            const p = sp(T.dice - 0.1 + i * 0.12, 220, 14);
            const col = [RED, ORANGE, YEL, GREEN][i];
            const big = i === 0 ? ease(t, T.primero - 0.05, 0.2) * (1 + 0.06 * Math.sin(t * 14)) : 0;
            return (
              <Abs key={pp} style={{ left: 540 - 300 - 60, top: 520 + i * 190, width: 600, transform: `translateX(${(1 - p) * -900}px) rotate(${(i % 2 ? 2 : -2) + (1 - p) * -20}deg) scale(${1 + big * 0.12})`, transformOrigin: "30% 50%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#141a2c", border: `6px solid ${INK}`, borderRadius: 28, padding: "18px 24px", boxShadow: `0 20px 40px rgba(0,0,0,0.5)${big > 0 ? `, 0 0 ${60 * big}px ${RED}` : ""}`, outline: `4px solid ${col}` }}>
                  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: INK, background: col, borderRadius: 18, padding: "2px 18px", border: `4px solid ${INK}` }}>{pp}</div>
                  <div style={{ flex: 1, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.18)" }}>
                    <div style={{ width: `${90 - i * 20}%`, height: "100%", borderRadius: 11, background: col }} />
                  </div>
                </div>
              </Abs>
            );
          })
        : null}
      <Stamp at={T.primero - 0.02} x={480} y={1330} size={84} color={RED} rot={-5}>
        ¡ARREGLA ESTO!
      </Stamp>
    </Abs>
  );
};

// ---------- 5. RESPUESTA: se llama Impeccable + antes/después + comenta ----------
const Logo: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path d="M7 1 L18 1 L8 31 L7 31 Q1 31 1 25 L1 7 Q1 1 7 1 Z" fill={GOLD} stroke={INK} strokeWidth={0.8} />
    <path d="M22 1 L25 1 Q31 1 31 7 L31 25 Q31 31 25 31 L12 31 Z" fill={CREAM} stroke={INK} strokeWidth={0.8} />
  </svg>
);
const Answer: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pL = sp(T.impecable - 0.1, 240, 12);
  const toTop = ease(t, T.comenta - 0.6, 0.45, Easing.inOut(Easing.cubic));
  const name = "IMPECCABLE";
  const nTyped = Math.max(0, Math.min(name.length, Math.floor((t - T.impecable) * 22)));
  const pCmp = sp(T.comenta - 0.55, 160, 15);
  const wipe = ease(t, T.comenta - 0.2, 1.4, Easing.inOut(Easing.cubic));
  const pBar = sp(T.comenta - 0.05, 200, 15);
  const word = "IMPECABLE";
  const wTyped = Math.max(0, Math.min(word.length, Math.floor((t - T.impecable2 + 0.1) * 18)));
  const sent = t > T.paso;
  const plane = ease(t, T.paso, 0.6, Easing.in(Easing.quad));
  const cw = 860;
  const ch = 560;
  return (
    <Abs style={{ inset: 0 }}>
      {/* logo */}
      <Abs style={{ left: 0, right: 0, top: 520 - toTop * 230, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${(0.3 + 0.7 * pL) * (1 - toTop * 0.55)})`, transformOrigin: "50% 0%", opacity: 1 - toTop }}>
        <div style={{ transform: `rotate(${(1 - pL) * -200}deg)`, filter: `drop-shadow(0 0 40px ${GOLD}aa) drop-shadow(0 16px 0 rgba(0,0,0,0.35))` }}>
          <Logo size={330} />
        </div>
        <div style={{ marginTop: 30, fontFamily: SANS, fontWeight: 300, fontSize: 104, letterSpacing: 22, color: CREAM, textShadow: `0 0 30px ${GOLD}88, 0 6px 20px rgba(0,0,0,0.6)`, whiteSpace: "nowrap", opacity: toTop > 0.5 ? 0 : 1 }}>{name.slice(0, nTyped)}</div>
      </Abs>
      <Burst at={T.impecable} x={540} y={690} color={GOLD} r={520} />
      <Sparks at={T.impecable} x={540} y={690} color={GOLD} n={20} dist={520} />
      {/* antes / después real del README */}
      {t > T.comenta - 0.6 ? (
        <Abs style={{ left: 540 - cw / 2 + 50, top: 560, width: cw, height: ch, transform: `perspective(1600px) rotateY(${-8 + Math.sin(t * 1.3) * 4}deg) translateY(${(1 - pCmp) * 900}px)`, borderRadius: 30, overflow: "hidden", border: `7px solid ${INK}`, boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 70px ${GOLD}55` }}>
          <Img src={ref("readme-without.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - wipe * 100}% 0 0)` }}>
            <Img src={ref("readme-with.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
          </div>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${wipe * 100}%`, width: 10, marginLeft: -5, background: GOLD, boxShadow: `0 0 30px ${GOLD}` }} />
          <div style={{ position: "absolute", top: "50%", left: `${wipe * 100}%`, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 35, background: GOLD, border: `5px solid ${INK}` }} />
          <div style={{ position: "absolute", right: 18, top: 18, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, background: CREAM, border: `5px solid ${INK}`, borderRadius: 14, padding: "0 14px", opacity: 1 - wipe }}>ANTES</div>
          <div style={{ position: "absolute", left: 18, top: 18, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, background: GOLD, border: `5px solid ${INK}`, borderRadius: 14, padding: "0 14px", opacity: wipe }}>DESPUÉS</div>
        </Abs>
      ) : null}
      {/* barra de comentario de Instagram */}
      {t > T.comenta - 0.1 ? (
        <Abs style={{ left: 540 - 400 + 60, top: 1190, width: 800, transform: `translateY(${(1 - pBar) * 500}px) scale(${1 + (sent ? 0 : Math.sin(t * 10) * 0.01)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, background: "#fff", border: `6px solid ${INK}`, borderRadius: 60, padding: "16px 22px", boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 0 6px ${K.teal}` }}>
            <div style={{ width: 80, height: 80, borderRadius: 40, background: "linear-gradient(135deg, #feda75, #d62976, #4f5bd5)" }} />
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: INK, letterSpacing: 1, whiteSpace: "nowrap" }}>
              {word.slice(0, wTyped)}
              {!sent ? <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: "#3897f0" }}>|</span> : null}
            </div>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: sent ? GREEN : "#3897f0", display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${INK}`, transform: `translate(${plane * 500}px, ${-plane * 700}px) rotate(${plane * 40}deg)` }}>
              <svg width={50} height={50} viewBox="0 0 24 24">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </Abs>
      ) : null}
      {sent ? <Sparks at={T.paso} x={900} y={1230} color={K.teal} n={14} /> : null}
    </Abs>
  );
};

const Outro: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(90px)", transformOrigin: "50% 22%" }}>
    <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={560} />
  </Abs>
);

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={CUTS[0]} dir={1}>
      <Hook />
    </Seg>
    <Seg from={CUTS[0]} to={CUTS[1]} dir={-1}>
      <Clones />
    </Seg>
    <Seg from={CUTS[1]} to={CUTS[2]} dir={1}>
      <ReHook />
    </Seg>
    <Seg from={CUTS[2]} to={CUTS[3]} dir={-1}>
      <Audit />
    </Seg>
    <Seg from={CUTS[3]} to={CUTS[4]} dir={1}>
      <Answer />
    </Seg>
    <Seg from={CUTS[4]} to={DURATION + 5} dir={-1}>
      <Outro />
    </Seg>
  </>
);

export const ImpeccableReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.15), clamp01((DURATION + 0.4 - t) / 0.4));
  const flashes = [...CUTS, T.ia, T.letra, T.degradado, T.tarjetas, T.google, T.cien, T.audita, T.margenes, T.contraste, T.acces, T.usab, T.primero, T.impecable, T.paso];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.08) / 0.16), 0);
  const shakeAt = [T.ia, T.ojo, T.cien, T.primero, T.impecable].find((s) => t > s && t < s + 0.45);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.45) * 18 : 0;
  // cámara que respira: zoom y giro lentos + empujón en cada corte
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.05, 0);
  const cam = `scale(${1.02 + Math.sin(t * 0.8) * 0.015 + kick}) rotate(${Math.sin(t * 0.55) * 0.8}deg)`;
  return (
    <AbsoluteFill style={{ background: "#1b1240", overflow: "hidden" }}>
      <DuskBg />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Scenes />
      </AbsoluteFill>
      <SideMascot />
      <TopWords />
      <Abs style={{ top: 1640, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/impeccable.wav")} />}
    </AbsoluteFill>
  );
};
