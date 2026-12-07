// Vídeo: Cómo usar ElevenLabs (tutorial corto con capturas reales), 2026-11-06. ~65 s, voz Emilio.
// Formato "mascota en los laterales" (plantilla src/impeccable/). Capturas en public/refs/elevenlabs/:
// web pública hecha con Playwright y app sacada de la documentación oficial de ElevenLabs.
// Gancho meta: la voz del vídeo ES la voz que se enseña a hacer. CTA: comenta VOZ + enlace en la descripción.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../elevenlabs.timing.json";
import envJson from "../elevenlabs.env.json";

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
const YEL = "#FFE04A";
const GREEN = "#5EE07A";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/elevenlabs/${f}`);

export const T = {
  voz: A("voz", 0),
  ia: A("inteligencia"),
  diez: A("10", 0),
  segundos: A("segundos"),
  gratis: A("gratis", 0),
  como: A("como", 0),
  eleven: A("elevenlabs"),
  web: A("web"),
  registras: A("registras"),
  google: A("google"),
  plan: A("plan", 0),
  creditos: A("creditos"),
  minutos: A("minutos"),
  ojo: A("ojo"),
  lia: A("lia"),
  escriben: A("escriben"),
  generar: A("generar"),
  robot: A("robot"),
  americano: A("americano"),
  problema: A("problema"),
  elegido: A("elegido"),
  entonces: A("entonces"),
  voces: A("voces"),
  explorar: A("explorar"),
  filtras: A("filtras"),
  espanol: A("espanol", 1),
  escuchas: A("escuchas"),
  anades: A("anades"),
  luego: A("luego"),
  eliges: A("eliges", 1),
  modelo: A("modelo"),
  multi: A("multilingual"),
  natural: A("natural"),
  truco: A("truco"),
  estabilidad: A("estabilidad"),
  mitad: A("mitad"),
  subes: A("subes"),
  plana: A("plana"),
  bajas: A("bajas"),
  emociona: A("emociona"),
  pegas: A("pegas"),
  generas: A("generas"),
  descargas: A("descargas"),
  asi: A("asi"),
  monetizar: A("monetizar"),
  licencia: A("licencia"),
  quieres: A("quieres"),
  comenta: A("comenta"),
  privado: A("privado"),
  enlace: A("enlace"),
  descripcion: A("descripcion"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cada uno con barrido lateral + whoosh)
const CUTS = [T.como - 0.12, T.ojo - 0.3, T.entonces - 0.12, T.truco - 0.45, T.sigueme - 0.15];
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
  { at: T.pegas - 0.15, side: "R" },
  { at: T.comenta - 0.25, side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.ia, g: "explain" },
  { at: T.gratis, g: "cheer" },
  { at: T.como, g: "point" },
  { at: T.plan, g: "explain" },
  { at: T.creditos, g: "cheer" },
  { at: T.ojo, g: "point" },
  { at: T.escriben, g: "explain" },
  { at: T.robot, g: "shrug" },
  { at: T.elegido, g: "point" },
  { at: T.entonces, g: "explain" },
  { at: T.explorar, g: "point" },
  { at: T.escuchas, g: "explain" },
  { at: T.modelo, g: "point" },
  { at: T.natural, g: "cheer" },
  { at: T.truco, g: "point" },
  { at: T.subes, g: "shrug" },
  { at: T.bajas, g: "explain" },
  { at: T.pegas, g: "point" },
  { at: T.asi, g: "cheer" },
  { at: T.monetizar, g: "explain" },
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
  const hops = [T.gratis, T.ojo, T.robot, T.natural, T.comenta];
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
const KEY = new Set(["voz", "ia", "gratis", "elevenlabs", "google", "10.000", "minutos", "ojo", "robot", "voces", "explorar", "espanol", "multilingual", "v2", "estabilidad", "mitad", "plana", "monetizar", "comercial", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(IA|Google|ElevenLabs|Voces|Explorar|Texto|Voz|VOZ)/.test(w.w);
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


// ---------- piezas comunes ----------
type Box = [number, number, number, number]; // fracciones de la imagen: x0, y0, x1, y1
type HL = { at: number; to?: number; box: Box; color?: string };
type Cur = { at: number; x: number; y: number; click?: boolean };

// Captura real en tarjeta blanca, con focos (resaltes) y cursor animado
const Shot: React.FC<{ src: string; w: number; iw: number; ih: number; hl?: HL[]; cur?: Cur[]; radius?: number; children?: React.ReactNode }> = ({ src, w, iw, ih, hl = [], cur = [], radius = 28, children }) => {
  const { t } = useT();
  const h = (w * ih) / iw;
  const act = hl.filter((x) => t >= x.at - 0.05 && t < (x.to ?? 1e9));
  // cursor: interpola entre puntos
  let cx = -1;
  let cy = -1;
  let click = 0;
  if (cur.length && t >= cur[0].at - 0.4) {
    const i = cur.reduce((a, c, k) => (t >= c.at ? k : a), 0);
    const a = cur[i];
    const b = cur[i + 1];
    const p = b ? ease(t, b.at - 0.45, 0.45, Easing.inOut(Easing.cubic)) : 0;
    cx = (a.x + ((b?.x ?? a.x) - a.x) * p) * w;
    cy = (a.y + ((b?.y ?? a.y) - a.y) * p) * h;
    const c = cur.find((c) => c.click && t > c.at && t < c.at + 0.5);
    if (c) click = (t - c.at) / 0.5;
  }
  return (
    <div style={{ width: w, height: h, borderRadius: radius, background: "#fff", border: `6px solid ${INK}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)", overflow: "hidden", position: "relative" }}>
      <Img src={src} style={{ width: "100%", height: "100%", display: "block" }} />
      {children}
      {act.map((x, k) => {
        const p = ease(t, x.at - 0.05, 0.25, Easing.out(Easing.back(2)));
        const col = x.color ?? K.teal;
        const [x0, y0, x1, y1] = x.box;
        const pad = 8;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x0 * w - pad,
              top: y0 * h - pad,
              width: (x1 - x0) * w + pad * 2,
              height: (y1 - y0) * h + pad * 2,
              borderRadius: 16,
              border: `6px solid ${col}`,
              boxShadow: `0 0 0 3000px rgba(20,10,40,${0.42 * p}), 0 0 ${30 + Math.sin(t * 8) * 10}px ${col}`,
              transform: `scale(${1.3 - 0.3 * p})`,
              opacity: clamp01(p * 2),
            }}
          />
        );
      })}
      {cx >= 0 ? (
        <>
          {click > 0 ? <div style={{ position: "absolute", left: cx - 60 * click, top: cy - 60 * click, width: 120 * click, height: 120 * click, borderRadius: "50%", border: `5px solid ${K.teal}`, opacity: 1 - click }} /> : null}
          <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: "absolute", left: cx - 8, top: cy - 6, transform: `scale(${click > 0 && click < 0.3 ? 0.85 : 1})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.5))" }}>
            <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14.5 20.7 L11.6 14 L18 14 Z" fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          </svg>
        </>
      ) : null}
    </div>
  );
};

// Ventana que entra con muelle y se queda flotando en 3D; desaparece en `out`
const Float: React.FC<{ at: number; out?: number; x: number; y: number; ry?: number; rz?: number; from?: 1 | -1; children: React.ReactNode }> = ({ at, out, x, y, ry = 0, rz = 0, from = 1, children }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.1 || (out !== undefined && t > out + 0.35)) return null;
  const p = sp(at, 170, 15);
  const o = out !== undefined ? ease(t, out, 0.3, Easing.in(Easing.cubic)) : 0;
  return (
    <Abs
      style={{
        left: x,
        top: y + Math.sin(t * 1.6 + x) * 10 - o * 120,
        transform: `translate(-50%, 0) perspective(1600px) translateX(${(1 - p) * 500 * from}px) rotateY(${ry * p + (1 - p) * 50 * from + Math.sin(t * 1.1) * 3}deg) rotateZ(${rz + (1 - p) * 10 * from}deg) scale(${(0.6 + 0.4 * p) * (1 - o * 0.3)})`,
        opacity: clamp01(p * 2) * (1 - o),
      }}
    >
      {children}
    </Abs>
  );
};

const Pop: React.FC<{ at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ at, out, x, y, rot = 0, children }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05 || (out !== undefined && t > out + 0.3)) return null;
  const p = sp(at, 260, 12);
  const o = out !== undefined ? ease(t, out, 0.25) : 0;
  return (
    <Abs style={{ left: x, top: y + Math.sin(t * 2.4 + x) * 8, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${p * (1 - o)})`, opacity: 1 - o }}>
      {children}
    </Abs>
  );
};

// Onda de la voz real (lee la envolvente del audio)
const VoiceWave: React.FC<{ w: number; h: number; n?: number; color?: string; mode?: "live" | "flat" | "wild" | "nice"; mul?: number }> = ({ w, h, n = 34, color = K.teal, mode = "live", mul = 1 }) => {
  const { t } = useT();
  return (
    <div style={{ width: w, height: h, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      {Array.from({ length: n }).map((_, i) => {
        const e = ENV[Math.max(0, Math.floor(t * 30) - Math.abs(i - n / 2))] ?? 0;
        let a = 0.08 + e * 0.92 * (0.55 + 0.45 * Math.sin(i * 1.7 + t * 9));
        if (mode === "flat") a = 0.08 + 0.03 * Math.sin(i + t * 6);
        if (mode === "wild") a = 0.15 + 0.85 * Math.abs(Math.sin(i * 2.9 + t * 23) * Math.cos(i * 0.7 + t * 11));
        if (mode === "nice") a = 0.25 + 0.45 * Math.abs(Math.sin(i * 0.45 + t * 5)) * (0.7 + 0.3 * Math.sin(i * 1.3));
        a = Math.min(1, a * mul);
        return <div key={i} style={{ width: (w / n) * 0.55, height: Math.max(8, a * h), borderRadius: 99, background: color, boxShadow: `0 0 18px ${color}` }} />;
      })}
    </div>
  );
};

const Ico: React.FC<{ k: string; size?: number; c?: string }> = ({ k, size = 80, c = INK }) => {
  const p: Record<string, React.ReactNode> = {
    mic: <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    down: <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />,
    play: <path d="M8 5l11 7-11 7z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    check: <path d="M5 12.5l4.5 4.5L19 7" />,
    send: <path d="M3 11l18-8-8 18-2-8z" />,
    x: <path d="M6 6l12 12M18 6L6 18" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      {p[k]}
    </svg>
  );
};
const Badge: React.FC<{ k: string; bg: string; size?: number; c?: string }> = ({ k, bg, size = 150, c = INK }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, background: bg, border: `7px solid ${INK}`, boxShadow: `0 20px 40px rgba(0,0,0,0.45), 0 0 50px ${bg}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Ico k={k} size={size * 0.62} c={c} />
  </div>
);
const Pill: React.FC<{ children: React.ReactNode; bg?: string; c?: string; size?: number }> = ({ children, bg = CREAM, c = INK, size = 64 }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color: c, background: bg, border: `7px solid ${INK}`, borderRadius: 26, padding: "6px 30px", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", whiteSpace: "nowrap", letterSpacing: -1 }}>{children}</div>
);
const SpainFlag: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ width: w, height: w * 0.66, borderRadius: 14, overflow: "hidden", border: `6px solid ${INK}`, boxShadow: "0 16px 30px rgba(0,0,0,0.45)" }}>
    <div style={{ height: "25%", background: "#C60B1E" }} />
    <div style={{ height: "50%", background: "#FFC400" }} />
    <div style={{ height: "25%", background: "#C60B1E" }} />
  </div>
);
const Logo: React.FC<{ w: number; light?: boolean }> = ({ w, light = true }) => <Img src={ref(light ? "logo_light.png" : "logo_dark.png")} style={{ width: w, display: "block", filter: light ? "drop-shadow(0 0 24px rgba(255,200,140,0.6))" : undefined }} />;

// ---------- 1. GANCHO: esta voz no es mía ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pW = sp(0.05, 150, 13);
  const pX = sp(T.voz + 0.6, 260, 12);
  const toIA = ease(t, T.ia - 0.1, 0.35);
  const pClock = sp(T.diez - 0.15, 200, 13);
  const secs = Math.min(10, Math.max(0, (t - T.diez + 0.15) * 14));
  return (
    <Abs style={{ inset: 0 }}>
      {/* onda de la voz que está sonando, enorme */}
      <Abs style={{ left: 540 - 400 + 60, top: 560, transform: `scale(${0.5 + 0.5 * pW})`, opacity: clamp01(pW * 2) }}>
        <VoiceWave w={800} h={360} n={30} color={toIA > 0.5 ? K.teal : CREAM} mul={1.2} />
      </Abs>
      {/* micrófono tachado: no es mi voz */}
      <Pop at={T.voz + 0.55} out={T.ia - 0.1} x={600} y={1110}>
        <div style={{ position: "relative" }}>
          <Badge k="mic" bg={CREAM} size={190} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pX})` }}>
            <Ico k="x" size={230} c={RED} />
          </div>
        </div>
      </Pop>
      <Pop at={T.ia} out={T.diez - 0.2} x={600} y={1110}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: INK, background: K.teal, border: `8px solid ${INK}`, borderRadius: 44, padding: "0 46px", boxShadow: `0 0 70px ${K.teal}` }}>IA</div>
      </Pop>
      {/* cronómetro de 10 segundos */}
      {t > T.diez - 0.2 ? (
        <Abs style={{ left: 600 - 140, top: 1110 - 140, transform: `scale(${pClock})` }}>
          <svg width={280} height={280} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill={INK} stroke={CREAM} strokeWidth="5" />
            <circle cx="50" cy="50" r="38" fill="none" stroke={GOLD} strokeWidth="9" strokeDasharray={`${(secs / 10) * 238.8} 238.8`} transform="rotate(-90 50 50)" strokeLinecap="round" />
            <text x="50" y="60" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="30" fill={CREAM}>
              {Math.floor(secs)}s
            </text>
          </svg>
        </Abs>
      ) : null}
      <Stamp at={T.gratis - 0.05} x={650} y={1320} color={GREEN} size={110} rot={-7}>
        GRATIS
      </Stamp>
      <Sparks at={T.gratis} x={650} y={1320} color={GREEN} />
    </Abs>
  );
};

// ---------- 2. RETRASO 1: entrar, registrarse, plan gratis ----------
const SignUp: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pL = sp(T.eleven - 0.1, 180, 12);
  const lOut = ease(t, T.web - 0.2, 0.3);
  return (
    <Abs style={{ inset: 0 }}>
      {t < T.web + 0.2 ? (
        <Abs style={{ left: 480 - 380, top: 760, transform: `scale(${(0.3 + 0.9 * pL) * (1 - lOut * 0.6)}) rotate(${(1 - pL) * -15}deg)`, opacity: 1 - lOut }}>
          <Logo w={760} />
        </Abs>
      ) : null}
      {t < T.web + 0.2 ? <Burst at={T.eleven} x={480} y={800} color={GOLD} /> : null}
      <Float at={T.web - 0.1} out={T.registras - 0.15} x={500} y={520} ry={-12} from={-1}>
        <Browser w={880} h={560} src={ref("home.png")} />
      </Float>
      <Float at={T.registras - 0.1} out={T.plan - 0.15} x={490} y={470} ry={10}>
        <Shot
          src={ref("signup.png")}
          w={820}
          iw={1037}
          ih={835}
          hl={[{ at: T.google - 0.1, box: [0.153, 0.066, 0.847, 0.176] }]}
          cur={[
            { at: T.registras, x: 0.8, y: 0.8 },
            { at: T.google + 0.15, x: 0.5, y: 0.12, click: true },
          ]}
        />
      </Float>
      <Float at={T.plan - 0.1} out={T.ojo - 0.4} x={480} y={440} ry={-8} from={-1}>
        <Shot src={ref("pricing.png")} w={760} iw={1167} ih={1080} hl={[{ at: T.plan + 0.2, box: [0.019, 0.027, 0.469, 0.51] }]} />
      </Float>
      <Pop at={T.creditos - 0.3} out={T.ojo - 0.4} x={380} y={1200} rot={-4}>
        <Pill bg={GOLD} size={84}>10.000</Pill>
      </Pop>
      <Pop at={T.minutos - 0.1} out={T.ojo - 0.4} x={420} y={1380} rot={3}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Badge k="clock" bg={CREAM} size={120} />
          <Pill bg={K.teal} size={68}>10 min</Pill>
        </div>
      </Pop>
    </Abs>
  );
};

// ---------- 3. RE-GANCHO: todos la lían (voz de robot) ----------
const TYPE_TXT = "Hola, esto es una prueba de mi primer vídeo con voz de inteligencia artificial.";
const TypedOverlay: React.FC<{ at: number; w: number; h: number }> = ({ at, w, h }) => {
  const { t } = useT();
  const s = TYPE_TXT.slice(0, Math.max(0, Math.floor((t - at) * 34)));
  return (
    <div style={{ position: "absolute", left: 0.008 * w, top: 0.09 * h, width: 0.6 * w, height: 0.25 * h, background: "#fff", fontFamily: SANS, fontSize: 0.0175 * w, lineHeight: 1.6, color: "#1a1a1a", padding: 6 }}>
      {s}
      <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span>
    </div>
  );
};

const Robot: React.FC<{ size: number }> = ({ size }) => {
  const { t } = useT();
  const g = Math.sin(t * 40) > 0.6 ? 6 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `translateX(${g}px)` }}>
      <line x1="50" y1="6" x2="50" y2="20" stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="6" r="5" fill={RED} stroke={INK} strokeWidth="3" />
      <rect x="16" y="20" width="68" height="58" rx="14" fill="#c9d3e3" stroke={INK} strokeWidth="5" />
      {/* bandera de EE. UU. en la frente */}
      <rect x="30" y="26" width="40" height="14" fill="#fff" stroke={INK} strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="30" y={27 + i * 3.5} width="40" height="1.8" fill="#B22234" />
      ))}
      <rect x="30" y="26" width="15" height="7.5" fill="#3C3B6E" />
      <circle cx="36" cy="50" r="7" fill={INK} />
      <circle cx="64" cy="50" r="7" fill={INK} />
      <circle cx="36" cy="50" r="2.5" fill={Math.sin(t * 12) > 0 ? RED : "#fff"} />
      <circle cx="64" cy="50" r="2.5" fill={Math.sin(t * 12) > 0 ? RED : "#fff"} />
      <rect x="32" y="62" width="36" height="9" rx="3" fill={INK} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={34 + i * 7} y="63.5" width="4" height={6 * (0.4 + 0.6 * Math.abs(Math.sin(t * 20 + i)))} fill={K.teal} />
      ))}
      <rect x="8" y="40" width="8" height="18" rx="3" fill="#9aa6bb" stroke={INK} strokeWidth="3" />
      <rect x="84" y="40" width="8" height="18" rx="3" fill="#9aa6bb" stroke={INK} strokeWidth="3" />
    </svg>
  );
};

const Mistake: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pR = sp(T.robot - 0.1, 220, 11);
  const W = 900;
  return (
    <Abs style={{ inset: 0 }}>
      <Pop at={T.ojo - 0.15} out={T.escriben - 0.2} x={600} y={860}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 380, color: GOLD, lineHeight: 1, textShadow: `0 0 60px ${GOLD}, 0 14px 0 ${INK}` }}>!</div>
      </Pop>
      <Float at={T.escriben - 0.1} out={T.robot - 0.2} x={590} y={500} ry={10}>
        <Shot
          src={ref("tts.png")}
          w={W}
          iw={1462}
          ih={752}
          hl={[{ at: T.generar - 0.1, box: [0.46, 0.927, 0.565, 0.979] }]}
          cur={[
            { at: T.escriben, x: 0.3, y: 0.5 },
            { at: T.generar + 0.1, x: 0.51, y: 0.955, click: true },
          ]}
        >
          <TypedOverlay at={T.escriben} w={W} h={(W * 752) / 1462} />
        </Shot>
      </Float>
      {t > T.robot - 0.15 && t < T.problema + 0.2 ? (
        <Abs style={{ left: 560 - 260, top: 480, transform: `scale(${pR}) rotate(${Math.sin(t * 30) * 3 * pR}deg)` }}>
          <Robot size={520} />
          <Abs style={{ left: 120, top: -90, transform: `rotate(6deg) scale(${ease(t, T.americano, 0.2)})` }}>
            <div style={{ background: CREAM, border: `6px solid ${INK}`, borderRadius: 30, padding: "12px 26px", fontFamily: MONO, fontWeight: 700, fontSize: 52, color: INK, whiteSpace: "nowrap", transform: `skewX(${Math.sin(t * 25) * 8}deg)` }}>
              ¡OLA, KÓMO ESTÁS!
            </div>
          </Abs>
        </Abs>
      ) : null}
      {t > T.robot ? (
        <Abs style={{ left: 340, top: 1120, transform: `scale(${ease(t, T.robot, 0.3)})`, opacity: t > T.problema + 0.2 ? 0 : 1 }}>
          <VoiceWave w={640} h={160} n={24} color={RED} mode="wild" />
        </Abs>
      ) : null}
      <Float at={T.problema - 0.05} x={590} y={560} rz={-3}>
        <Shot src={ref("tts.png")} w={W} iw={1462} ih={752} hl={[{ at: T.elegido - 0.1, box: [0.641, 0.141, 0.988, 0.197], color: RED }]} />
      </Float>
      <Stamp at={T.elegido + 0.1} x={640} y={1160} size={100} color={RED}>
        MALA VOZ
      </Stamp>
    </Abs>
  );
};

// ---------- 4. RETRASO 2: cómo elegir la voz y el modelo ----------
const PickVoice: React.FC = () => {
  const { t } = useT();
  return (
    <Abs style={{ inset: 0 }}>
      <Float at={T.entonces + 0.15} out={T.luego - 0.2} x={490} y={470} ry={-10} from={-1}>
        <Shot
          src={ref("voice_library.png")}
          w={900}
          iw={1300}
          ih={784}
          hl={[
            { at: T.explorar - 0.1, to: T.filtras - 0.1, box: [0.038, 0.105, 0.125, 0.148] },
            { at: T.filtras - 0.1, to: T.escuchas - 0.1, box: [0.038, 0.262, 0.158, 0.319] },
            { at: T.escuchas - 0.1, box: [0.03, 0.4, 0.62, 0.68] },
          ]}
          cur={[
            { at: T.entonces + 0.3, x: 0.6, y: 0.7 },
            { at: T.explorar + 0.1, x: 0.08, y: 0.127, click: true },
            { at: T.filtras + 0.2, x: 0.1, y: 0.29, click: true },
            { at: T.escuchas + 0.2, x: 0.07, y: 0.48, click: true },
          ]}
        />
      </Float>
      <Pop at={T.espanol - 0.25} out={T.luego - 0.2} x={260} y={1080} rot={6}>
        <SpainFlag w={200} />
      </Pop>
      <Pop at={T.escuchas - 0.05} out={T.luego - 0.2} x={400} y={1270}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Badge k="play" bg={CREAM} size={120} />
          <VoiceWave w={300} h={110} n={12} color={K.teal} mode="nice" />
        </div>
      </Pop>
      <Pop at={T.anades - 0.05} out={T.luego - 0.2} x={600} y={1090}>
        <Badge k={t > T.anades + 0.45 ? "check" : "plus"} bg={GREEN} size={130} />
      </Pop>
      <Float at={T.luego - 0.05} out={T.modelo - 0.2} x={480} y={440} ry={10}>
        <Shot src={ref("select_voice.png")} w={640} iw={748} ih={836} hl={[{ at: T.eliges, box: [0.031, 0.368, 0.968, 0.452] }]} cur={[{ at: T.luego, x: 0.8, y: 0.85 }, { at: T.eliges + 0.25, x: 0.5, y: 0.41, click: true }]} />
      </Float>
      <Float at={T.modelo - 0.1} x={480} y={460} ry={-8} from={-1}>
        <Shot src={ref("select_model.png")} w={780} iw={988} ih={808} hl={[{ at: T.multi - 0.05, box: [0.02, 0.139, 0.98, 0.618] }]} />
      </Float>
      <Pop at={T.multi + 0.3} x={360} y={1220} rot={-4}>
        <Pill bg={K.teal} size={60}>Multilingual v2</Pill>
      </Pop>
      <Sparks at={T.natural} x={400} y={1230} color={GOLD} />
    </Abs>
  );
};

// ---------- 5. RESPUESTA: el truco de la estabilidad + CTA ----------
const BigSlider: React.FC = () => {
  const { t } = useT();
  const v = t < T.subes - 0.1 ? 0.5 * ease(t, T.mitad - 0.4, 0.5) + 0.5 * (1 - ease(t, T.mitad - 0.4, 0.01)) * 0 : t < T.bajas - 0.1 ? 0.5 + 0.5 * ease(t, T.subes - 0.1, 0.4) : t < T.pegas - 0.6 ? 1 - ease(t, T.bajas - 0.1, 0.45) : 0.5 * ease(t, T.pegas - 0.6, 0.4);
  const val = t < T.mitad - 0.4 ? 0.5 : v;
  const mode = t > T.subes && t < T.bajas - 0.1 ? "flat" : t > T.bajas && t < T.pegas - 0.6 ? "wild" : "nice";
  const col = mode === "flat" ? "#9aa6bb" : mode === "wild" ? RED : K.teal;
  const W = 640;
  return (
    <div style={{ width: W + 80, padding: "34px 40px", borderRadius: 34, background: "#fff", border: `6px solid ${INK}`, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: INK, marginBottom: 22 }}>Stability</div>
      <div style={{ position: "relative", height: 40 }}>
        <div style={{ position: "absolute", top: 14, left: 0, width: W, height: 12, borderRadius: 6, background: "#e6e6ea" }} />
        <div style={{ position: "absolute", top: 14, left: 0, width: W * val, height: 12, borderRadius: 6, background: INK }} />
        <div style={{ position: "absolute", top: 0, left: W * val - 20, width: 40, height: 40, borderRadius: 20, background: "#fff", border: `5px solid ${INK}`, boxShadow: `0 0 0 ${8 + Math.sin(t * 8) * 3}px ${col}55` }} />
      </div>
      <div style={{ marginTop: 26, display: "flex", justifyContent: "center", background: INK, borderRadius: 22, padding: "18px 0" }}>
        <VoiceWave w={W - 40} h={150} n={28} color={col} mode={mode as "flat" | "wild" | "nice"} />
      </div>
    </div>
  );
};

const Trick: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pS = sp(T.mitad - 0.4, 180, 14);
  const W = 860;
  return (
    <Abs style={{ inset: 0 }}>
      <Pop at={T.truco - 0.45} out={T.estabilidad - 0.3} x={620} y={820} rot={-5}>
        <Pill bg={GOLD} size={110}>TRUCO</Pill>
      </Pop>
      <Float at={T.estabilidad - 0.2} out={T.pegas - 0.25} x={640} y={380} ry={-8}>
        <Shot src={ref("settings.png")} w={440} iw={588} ih={816} hl={[{ at: T.estabilidad, box: [0.039, 0.518, 0.961, 0.61] }]} />
      </Float>
      {t > T.mitad - 0.45 && t < T.pegas ? (
        <Abs style={{ left: 380, top: 1020, transformOrigin: "50% 0%", transform: `scale(${0.88 * pS * (1 - ease(t, T.pegas - 0.25, 0.25))})` }}>
          <BigSlider />
        </Abs>
      ) : null}
      {t < T.bajas - 0.1 ? (
        <Stamp at={T.plana - 0.05} x={640} y={970} size={90} color="#9aa6bb" rot={-6}>
          PLANA
        </Stamp>
      ) : null}
      {/* pegar, generar, descargar */}
      <Float at={T.pegas - 0.1} out={T.asi - 0.25} x={470} y={500} ry={8} from={-1}>
        <Shot
          src={ref("tts.png")}
          w={W}
          iw={1462}
          ih={752}
          hl={[{ at: T.generas - 0.1, to: T.descargas - 0.05, box: [0.46, 0.927, 0.565, 0.979] }, { at: T.descargas - 0.05, box: [0.426, 0.92, 0.456, 0.985] }]}
          cur={[
            { at: T.pegas, x: 0.3, y: 0.6 },
            { at: T.generas + 0.1, x: 0.51, y: 0.955, click: true },
            { at: T.descargas + 0.2, x: 0.44, y: 0.955, click: true },
          ]}
        >
          <TypedOverlay at={T.pegas - 0.6} w={W} h={(W * 752) / 1462} />
        </Shot>
      </Float>
      <Pop at={T.descargas + 0.1} out={T.asi - 0.25} x={420} y={1120}>
        <Badge k="down" bg={K.teal} size={150} />
      </Pop>
      {/* así se ha hecho esta voz */}
      {t > T.asi - 0.2 && t < T.monetizar ? (
        <Abs style={{ left: 470 - 380, top: 640, transform: `scale(${sp(T.asi - 0.2, 170, 13) * (1 - ease(t, T.monetizar - 0.3, 0.3))})` }}>
          <VoiceWave w={760} h={330} n={28} color={K.teal} mul={1.25} />
        </Abs>
      ) : null}
      <Pop at={T.asi + 0.6} out={T.monetizar - 0.3} x={470} y={1120} rot={-3}>
        <Pill bg={CREAM} size={74}>ESTA VOZ</Pill>
      </Pop>
      {/* monetizar: plan Starter */}
      <Float at={T.monetizar - 0.15} out={T.comenta - 0.3} x={470} y={430} ry={8} from={-1}>
        <Shot src={ref("pricing.png")} w={760} iw={1167} ih={1080} hl={[{ at: T.monetizar + 0.4, box: [0.523, 0.027, 0.973, 0.51] }]} />
      </Float>
      <Stamp at={T.licencia - 0.05} x={470} y={1250} size={70} color={GREEN} rot={-5}>
        LICENCIA COMERCIAL
      </Stamp>
    </Abs>
  );
};

// CTA: comenta VOZ → te la mando por privado; enlace en la descripción
const CTA: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const typedVoz = "VOZ".slice(0, Math.max(0, Math.floor((t - T.comenta - 0.15) * 9)));
  const sent = t > T.comenta + 0.75;
  const pDm = sp(T.privado - 0.4, 170, 13);
  const pLink = sp(T.enlace - 0.1, 170, 13);
  const linkOut = 0;
  return (
    <Abs style={{ inset: 0 }}>
      {/* comentario */}
      <Abs style={{ left: 600 - 380, top: 520, transform: `scale(${sp(T.comenta - 0.3, 190, 13)})`, opacity: t > T.enlace - 0.2 ? 1 - ease(t, T.enlace - 0.2, 0.3) : 1 }}>
        <div style={{ width: 760, borderRadius: 34, background: "#fff", border: `6px solid ${INK}`, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", padding: 26, display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: "linear-gradient(135deg, #feda75, #d62976, #4f5bd5)" }} />
          <div style={{ flex: 1, height: 90, borderRadius: 45, background: "#f1f1f4", display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: INK }}>
            {typedVoz}
            <span style={{ opacity: !sent && Math.floor(t * 3) % 2 ? 1 : 0, fontWeight: 400 }}>|</span>
          </div>
          <div style={{ transform: `scale(${sent ? 1.15 : 1})` }}>
            <Ico k="send" size={70} c={sent ? K.teal : "#9aa0ad"} />
          </div>
        </div>
      </Abs>
      {sent ? <Sparks at={T.comenta + 0.75} x={860} y={590} color={K.teal} n={12} /> : null}
      {/* mensaje privado con la voz */}
      {t > T.privado - 0.45 ? (
        <Abs style={{ left: 600 - 330, top: 790, transform: `translateY(${(1 - pDm) * 200}px) scale(${pDm})`, opacity: t > T.enlace - 0.2 ? 1 - ease(t, T.enlace - 0.2, 0.3) : 1 }}>
          <div style={{ width: 660, borderRadius: 40, background: "linear-gradient(135deg, #7b3fe4, #d62976)", border: `6px solid ${INK}`, boxShadow: "0 30px 60px rgba(0,0,0,0.45)", padding: "24px 30px", display: "flex", alignItems: "center", gap: 20 }}>
            <Badge k="play" bg={CREAM} size={100} />
            <VoiceWave w={420} h={100} n={18} color={CREAM} mode="nice" />
          </div>
        </Abs>
      ) : null}
      {/* enlace en la descripción */}
      {t > T.enlace - 0.15 ? (
        <Abs style={{ left: 600 - 380, top: 600, transform: `scale(${pLink * (1 - linkOut)})` }}>
          <div style={{ width: 760, borderRadius: 34, background: CREAM, border: `7px solid ${INK}`, boxShadow: `0 30px 70px rgba(0,0,0,0.5), 0 0 60px ${GOLD}66`, padding: "40px 40px 34px", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            <Logo w={520} light={false} />
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: "#5b5f6b" }}>try.elevenlabs.io</div>
          </div>
          <Abs style={{ left: 380 - 60, top: 330 + Math.abs(Math.sin(t * 5)) * 40 }}>
            <Ico k="down" size={120} c={GOLD} />
          </Abs>
        </Abs>
      ) : null}
      <Pop at={T.descripcion - 0.1} x={680} y={1130} rot={-3}>
        <Pill bg={GOLD} size={66}>DESCRIPCIÓN</Pill>
      </Pop>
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
      <SignUp />
    </Seg>
    <Seg from={CUTS[1]} to={CUTS[2]} dir={1}>
      <Mistake />
    </Seg>
    <Seg from={CUTS[2]} to={CUTS[3]} dir={-1}>
      <PickVoice />
    </Seg>
    <Seg from={CUTS[3]} to={T.comenta - 0.3} dir={1}>
      <Trick />
    </Seg>
    <Seg from={T.comenta - 0.3} to={CUTS[4]} dir={-1}>
      <CTA />
    </Seg>
    <Seg from={CUTS[4]} to={DURATION + 5} dir={1}>
      <Outro />
    </Seg>
  </>
);

export const ElevenReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.15), clamp01((DURATION + 0.4 - t) / 0.4));
  const flashes = [...CUTS, T.gratis, T.eleven, T.google, T.creditos, T.robot, T.elegido, T.explorar, T.filtras, T.multi, T.mitad, T.plana, T.generas, T.licencia, T.comenta, T.comenta - 0.3];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.08) / 0.16), 0);
  const shakeAt = [T.gratis, T.ojo, T.robot, T.elegido, T.emociona].find((s) => t > s && t < s + 0.45);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.45) * 18 : 0;
  const kick = [...CUTS, T.comenta - 0.3].reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.05, 0);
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
      {timing.placeholder ? null : <Audio src={staticFile("mix/elevenlabs.wav")} />}
    </AbsoluteFill>
  );
};
