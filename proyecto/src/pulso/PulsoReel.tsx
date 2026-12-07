// Vídeo: detector de deepfakes por el pulso (2026-11-06). Recreación del reel DeUz9tAJzJ7: tu cara cambia de color con
// cada latido, una cámara lo ve; se cogen trozos de piel, se sigue el canal verde, se filtra 40–200 lpm y queda el pulso.
// Cara real = latidos iguales en todas las zonas; deepfake = no cuadran. Intel FakeCatcher 96 %, la BBC pilló falsos
// positivos. Formato "presentador abajo" (plantilla BuscaReel): mascota explicando abajo, 1–3 palabras arriba.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../pulso.timing.json";
import envJson from "../pulso.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.2;

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const HEART = "#FF4D6D";
const GREEN = "#3DDC84";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/pulso/${f}`);

// latido: 72 lpm, "lub-dub"
const beat = (t: number, ph = 0) => {
  const p = (((t + ph) * 1.2) % 1 + 1) % 1;
  return Math.exp(-(((p - 0.06) / 0.045) ** 2)) + 0.55 * Math.exp(-(((p - 0.24) / 0.05) ** 2));
};

// ---------- momentos clave ----------
const T = {
  ojos: A("ojos"),
  camara: A("camara|cámara"),
  deepfake: A("deepfake"),
  intel: A("intel"),
  funciona: A("funciona"),
  cada: A("cada", 1),
  latido: A("latido"),
  sangre: A("sangre"),
  luz: A("luz"),
  vale: A("vale"),
  ordenador: A("ordenador"),
  encuentra: A("encuentra"),
  frente: A("frente"),
  mejillas: A("mejillas"),
  video: A("video|vídeo"),
  fotos: A("fotos"),
  treinta: A("30|treinta"),
  pixel: A("pixel|píxel"),
  tres: A("tres"),
  rojo: A("rojo"),
  verde: A("verde"),
  azul: A("azul"),
  asi: A("asi|así", 1),
  verde2: A("verde", 1),
  canal: A("canal"),
  pulso: A("pulso"),
  pones: A("pones"),
  numeros: A("numeros|números", 1),
  onda: A("onda"),
  desastre: A("desastre"),
  ruido: A("ruido"),
  luz2: A("luz", 1),
  mueves: A("mueves"),
  parpadeas: A("parpadeas"),
  pero: A("pero", 2),
  interesante: A("interesante"),
  cuarenta: A("cuarenta"),
  doscientas: A("doscientas"),
  tira: A("tira"),
  pulso2: A("pulso", 1),
  en: A("en", 2),
  real: A("real"),
  mismo: A("mismo"),
  deepfake2: A("deepfake", 1),
  ia: A("ia"),
  cuadran: A("cuadran"),
  intel2: A("intel", 1),
  n96: A("96|noventa"),
  bbc: A("bbc"),
  falsos: A("falsos"),
  reales: A("reales"),
  si: A("quieres") - 0.2,
  curriculum: A("curriculum|currículum"),
  comenta: A("comenta"),
  y: A("y", -1),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar con halos rojos (corazón), bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  const b = beat(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160c34 0%, #2a1452 30%, #4a1d63 55%, #8a3564 78%, #d9794a 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 120 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,77,109,${0.12 + 0.08 * b}) 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.36) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.1 }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={i} x1={540 + (i - 6) * 40} y1={1100} x2={540 + (i - 6) * 260} y2={1920} stroke={K.tealSoft} strokeWidth={2} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => {
          const y = 1100 + Math.pow((i + ((t * 0.4) % 1)) / 8, 2) * 820;
          return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={K.tealSoft} strokeWidth={2} />;
        })}
      </svg>
      {BOKEH.map((o, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: o.x - o.r + Math.sin(t * 0.3 + o.ph) * 20,
            top: o.y - o.r - ((t * 10 + o.ph * 40) % 200),
            width: o.r * 2,
            height: o.r * 2,
            borderRadius: "50%",
            background: i % 3 ? "radial-gradient(circle, rgba(255,210,150,0.3), transparent 70%)" : `radial-gradient(circle, ${K.teal}44, transparent 70%)`,
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + o.ph),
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
  { at: T.ojos, g: "shrug" },
  { at: T.camara, g: "point" },
  { at: T.intel, g: "explain" },
  { at: T.funciona, g: "shrug" },
  { at: T.cada, g: "explain" },
  { at: T.vale, g: "shrug" },
  { at: T.encuentra, g: "point" },
  { at: T.video, g: "explain" },
  { at: T.pixel, g: "point" },
  { at: T.asi, g: "explain" },
  { at: T.desastre, g: "shrug" },
  { at: T.interesante, g: "cheer" },
  { at: T.cuarenta, g: "explain" },
  { at: T.pulso2, g: "cheer" },
  { at: T.en, g: "explain" },
  { at: T.cuadran, g: "point" },
  { at: T.n96, g: "cheer" },
  { at: T.bbc, g: "shrug" },
  { at: T.si, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.6;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const hop = t > T.interesante - 0.1 && t < T.interesante + 0.5 ? Math.sin(((t - T.interesante + 0.1) / 0.6) * Math.PI) * 40 : 0;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200 - hop}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["cara", "color", "corazon", "camara", "deepfake", "deepfakes", "intel", "funciona", "sangre", "luz", "ordenador", "frente", "mejillas", "fotos", "30", "pixel", "rojo", "verde", "azul", "pulso", "onda", "ruido", "interesante", "cuarenta", "doscientas", "real", "latido", "ia", "96", "bbc", "falsos", "pulso", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !/^(Intel|IA|BBC)/.test(w.w);
    if (cur.length && (gap > 0.14 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;…"]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  // "96" + "%" juntos
  return out;
})();
const TopWords: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 290, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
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
              textShadow: said ? "0 0 30px rgba(255,140,170,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean; size?: number }> = ({ at, x, y, children, color = CREAM, dark, size = 34 }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color: dark ? "#0b1033" : color, background: dark ? CREAM : "rgba(10,14,40,0.8)", border: dark ? "none" : `2px solid ${color}88`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, x, y, children, color = K.red, size = 70 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(10,5,30,0.6)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};

// Corazón que late
const Heart: React.FC<{ x: number; y: number; size: number; t: number; glow?: number }> = ({ x, y, size, t, glow = 1 }) => {
  const b = beat(t);
  const s = 1 + 0.14 * b;
  return (
    <svg width={size} height={size} viewBox="-60 -55 120 110" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible", transform: `scale(${s})`, filter: `drop-shadow(0 0 ${20 + 30 * b * glow}px ${HEART})` }}>
      <path d="M0 45 C-55 10 -60 -30 -32 -44 C-16 -52 -4 -42 0 -30 C4 -42 16 -52 32 -44 C60 -30 55 10 0 45 Z" fill={HEART} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
      <path d="M-30 -30 Q-40 -16 -34 -4" stroke="#ffb3c1" strokeWidth={7} strokeLinecap="round" fill="none" />
    </svg>
  );
};

// Cara (foto real) con tinte rojo que late; marco de cámara opcional
type Face = { src: string; patches: [number, number][]; box: [number, number, number, number] };
const REAL: Face = { src: "real_face.jpg", patches: [[300, 175], [205, 335], [395, 335]], box: [140, 70, 460, 560] };
const FAKE: Face = { src: "fake_face.jpg", patches: [[310, 240], [215, 470], [405, 470]], box: [120, 140, 500, 720] };
const FaceCard: React.FC<{
  face: Face;
  x: number;
  y: number;
  w: number;
  at: number;
  tint?: number; // 0..1 cuánto se ve el latido en la piel
  rec?: boolean;
  boxP?: number;
  patchP?: number[];
  border?: string;
  rot?: number;
  ph?: number;
}> = ({ face, x, y, w, at, tint = 0, rec, boxP = 0, patchP = [], border = "#fff", rot = 0, ph = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 14);
  if (t < at - 0.05) return null;
  const h = w * 1.2;
  const k = w / 600;
  const b = beat(t, ph) * tint;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translateY(${(1 - p) * 200}px) rotate(${rot * p}deg) scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 2.2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden", border: `6px solid ${border}`, boxShadow: `0 40px 80px rgba(0,0,0,0.55), 0 0 ${30 + 50 * b}px rgba(255,77,109,${0.25 + 0.5 * b})` }}>
        <Img src={ref(face.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.02 + 0.02 * clamp01((t - at) / 5)})` }} />
        <AbsoluteFill style={{ background: `rgba(255,30,60,${0.42 * b})`, mixBlendMode: "multiply" }} />
        <AbsoluteFill style={{ background: `rgba(255,60,90,${0.15 * b})` }} />
      </div>
      {rec ? (
        <>
          {[
            [16, 16, 1, 1],
            [w - 16, 16, -1, 1],
            [16, h - 16, 1, -1],
            [w - 16, h - 16, -1, -1],
          ].map(([cx, cy, sx, sy], i) => (
            <div key={i} style={{ position: "absolute", left: cx - (sx < 0 ? 50 : 0), top: cy - (sy < 0 ? 50 : 0), width: 50, height: 50, borderLeft: sx > 0 ? `6px solid ${CREAM}` : undefined, borderRight: sx < 0 ? `6px solid ${CREAM}` : undefined, borderTop: sy > 0 ? `6px solid ${CREAM}` : undefined, borderBottom: sy < 0 ? `6px solid ${CREAM}` : undefined }} />
          ))}
          <div style={{ position: "absolute", left: 40, top: 36, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: CREAM, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>
            <div style={{ width: 24, height: 24, borderRadius: 12, background: K.red, opacity: Math.floor(t * 2) % 2 ? 1 : 0.35 }} />
            REC
          </div>
        </>
      ) : null}
      {boxP > 0 ? (
        <div style={{ position: "absolute", left: face.box[0] * k, top: face.box[1] * k * 1.0, width: (face.box[2] - face.box[0]) * k * boxP, height: (face.box[3] - face.box[1]) * k * boxP, border: `5px solid ${K.amber}`, borderRadius: 8, boxShadow: `0 0 20px ${K.amber}88` }} />
      ) : null}
      {face.patches.map(([px, py], i) =>
        (patchP[i] ?? 0) > 0 ? (
          <div key={i} style={{ position: "absolute", left: px * k - 40 * k, top: py * k - 40 * k, width: 80 * k, height: 80 * k, border: `${Math.max(3, 6 * k)}px solid ${K.amber}`, borderRadius: 6, transform: `scale(${patchP[i]})`, background: `rgba(255,181,71,${0.15 + 0.2 * beat(t, ph + i * 0)})`, boxShadow: `0 0 20px ${K.amber}` }} />
        ) : null,
      )}
    </div>
  );
};

// Onda (línea) a partir de una función
const wavePath = (f: (x: number) => number, w: number, n = 160) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${f(x).toFixed(1)} `;
  }
  return d;
};

// Monitor / ordenador
const Monitor: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; title?: string }> = ({ x, y, w, h, children, title }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + 90 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: 30, background: "linear-gradient(170deg, #1b1f45, #10132e)", border: "10px solid #2c3160", boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 60px ${K.blue}44`, overflow: "hidden" }}>
      {title ? <div style={{ position: "absolute", left: 30, top: 18, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: CREAM, letterSpacing: 2 }}>{title}</div> : null}
      {children}
    </div>
    <div style={{ position: "absolute", left: w / 2 - 40, top: h, width: 80, height: 60, background: "#2c3160" }} />
    <div style={{ position: "absolute", left: w / 2 - 140, top: h + 56, width: 280, height: 24, borderRadius: 12, background: "#2c3160" }} />
  </div>
);

const Icon: React.FC<{ kind: "eye" | "eyeOff" | "cam" | "bulb" | "run" | "blink" | "check" | "x"; x: number; y: number; size: number; color?: string }> = ({ kind, x, y, size, color = CREAM }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible", filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.5))" }}>
    {kind === "eye" || kind === "eyeOff" ? (
      <>
        <path d="M-44 0 Q0 -38 44 0 Q0 38 -44 0 Z" fill={CREAM} stroke="#18222F" strokeWidth={6} />
        <circle r={15} fill="#3b2a6b" stroke="#18222F" strokeWidth={5} />
        <circle cx={-5} cy={-5} r={5} fill="#fff" />
        {kind === "eyeOff" ? <path d="M-40 -36 L40 36" stroke={K.red} strokeWidth={10} strokeLinecap="round" /> : null}
      </>
    ) : null}
    {kind === "blink" ? <path d="M-44 0 Q0 30 44 0 M-30 12 L-38 26 M0 18 L0 32 M30 12 L38 26" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" /> : null}
    {kind === "cam" ? (
      <>
        <rect x={-44} y={-26} width={66} height={52} rx={10} fill="#2c3160" stroke={CREAM} strokeWidth={5} />
        <path d="M22 -10 L44 -22 L44 22 L22 10 Z" fill="#2c3160" stroke={CREAM} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={-30} cy={-14} r={5} fill={K.red} />
      </>
    ) : null}
    {kind === "bulb" ? (
      <>
        <circle cy={-10} r={26} fill={K.amber} stroke="#18222F" strokeWidth={5} />
        <rect x={-12} y={14} width={24} height={18} rx={4} fill="#c9d3f5" stroke="#18222F" strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={0} y1={-46} x2={0} y2={-56} stroke={K.amber} strokeWidth={5} strokeLinecap="round" transform={`rotate(${-60 + i * 30} 0 -10)`} />
        ))}
      </>
    ) : null}
    {kind === "run" ? (
      <g stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">
        <circle cx={8} cy={-36} r={9} fill={color} />
        <path d="M4 -22 L-6 8 M-6 8 L10 24 L4 44 M-6 8 L-24 22 L-36 18 M2 -16 L20 -4 L34 -10 M2 -16 L-16 -6 L-26 -16" />
      </g>
    ) : null}
    {kind === "check" ? (
      <>
        <circle r={44} fill={GREEN} stroke="#18222F" strokeWidth={6} />
        <path d="M-20 0 L-5 16 L22 -16" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : null}
    {kind === "x" ? (
      <>
        <circle r={44} fill={K.red} stroke="#18222F" strokeWidth={6} />
        <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
      </>
    ) : null}
  </svg>
);

// ---------- escenas (zona de la ilustración: y≈420–1150) ----------

// 1. Gancho: tu cara cambia de color con cada latido; tus ojos no lo ven, una cámara sí
const S1: React.FC = () => {
  const { t } = useT();
  const cam = ease(t, T.camara - 0.15, 0.35);
  const tint = 0.35 + 0.65 * cam;
  return (
    <AbsoluteFill>
      <FaceCard face={REAL} x={540 + 90 * cam} y={760} w={470} at={0} tint={tint} rec={cam > 0.5} rot={-2} />
      <Heart x={190 - 60 * cam} y={1010} size={190} t={t} />
      {t > T.ojos - 0.1 && t < T.camara + 0.2 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(t, T.camara, 0.2) }}>
          <Pop at={T.ojos - 0.1} style={{ left: 0, top: 0 }}>
            <div style={{ position: "absolute", left: 160, top: 470 }}>
              <Icon kind="eyeOff" x={60} y={60} size={150} />
            </div>
          </Pop>
        </div>
      ) : null}
      {cam > 0 ? (
        <Pop at={T.camara - 0.1} style={{ left: 0, top: 0 }}>
          <div style={{ position: "absolute", left: 90, top: 480 }}>
            <Icon kind="cam" x={70} y={70} size={160} />
          </div>
        </Pop>
      ) : null}
      {cam > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: cam }}>
          <path d={wavePath((x) => 1170 - 60 * beat(T.camara + 2 + (x / 560) * 3 - (t - T.camara) * 0.0), 560)} transform={`translate(${340} 0)`} stroke={HEART} strokeWidth={7} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01((t - T.camara) / 1.4)} style={{ filter: `drop-shadow(0 0 10px ${HEART})` }} />
        </svg>
      ) : null}
      <Label at={T.deepfake - 0.1} x={540} y={470} color={K.red} size={44}>
        DEEPFAKE
      </Label>
    </AbsoluteFill>
  );
};

// 2. Intel montó un detector; ¿funciona de verdad?
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.intel - 0.1, 150, 14);
  const scan = ((t - T.intel) * 0.7) % 1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * 300}px) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 2), transformOrigin: "540px 760px" }}>
        <Monitor x={540} y={740} w={860} h={560} title="DETECTOR">
          <div style={{ position: "absolute", left: 30, top: 80, width: 360, height: 440, borderRadius: 16, overflow: "hidden" }}>
            <Img src={ref("fake_face.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 6, background: K.teal, boxShadow: `0 0 30px ${K.teal}` }} />
          </div>
          <div style={{ position: "absolute", left: 420, top: 90, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: K.tealSoft }}>{typed("ANALIZANDO...", t, T.intel + 0.3, 14)}</div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 420, top: 160 + i * 60, width: 360, height: 20, borderRadius: 10, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ width: `${clamp01((t - T.intel - 0.5 - i * 0.3) / 1.5) * (40 + rnd(i) * 55)}%`, height: "100%", borderRadius: 10, background: i % 2 ? K.teal : K.amber }} />
            </div>
          ))}
          <svg width={380} height={140} style={{ position: "absolute", left: 410, top: 400 }}>
            <path d={wavePath((x) => 70 - 50 * beat(t - x / 200), 360)} stroke={HEART} strokeWidth={5} fill="none" />
          </svg>
        </Monitor>
      </div>
      <Pop at={T.intel} style={{ left: 540 - 170, top: 400 }}>
        <div style={{ width: 340, height: 140, borderRadius: 30, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: "rotate(-4deg)" }}>
          <Img src={ref("intel.png")} style={{ width: 260 }} />
        </div>
      </Pop>
      <Stamp at={T.funciona - 0.05} x={760} y={1050} color={K.amber} size={60}>
        ¿FUNCIONA?
      </Stamp>
    </AbsoluteFill>
  );
};

// 3. Cada latido manda sangre a la cara y cambia cómo refleja la luz
const S3: React.FC = () => {
  const { t } = useT();
  const blood = ease(t, T.sangre - 0.2, 0.4);
  const light = ease(t, T.luz - 0.3, 0.4);
  return (
    <AbsoluteFill>
      <FaceCard face={REAL} x={620} y={720} w={420} at={T.cada - 0.1} tint={0.5 + 0.5 * blood} />
      <Heart x={210} y={1010} size={200} t={t} />
      {blood > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: blood }}>
          <path d="M240 940 C 280 800 360 760 450 760" stroke="#b3183a" strokeWidth={22} fill="none" strokeLinecap="round" />
          {Array.from({ length: 6 }).map((_, i) => {
            const q = ((t * 0.9 + i / 6) % 1) * blood;
            const x = 240 + (450 - 240) * q;
            const y = 940 - 180 * Math.sin(q * Math.PI * 0.5);
            return <circle key={i} cx={x} cy={y} r={11} fill={HEART} stroke="#18222F" strokeWidth={3} />;
          })}
        </svg>
      ) : null}
      {light > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: light }}>
          <path d={`M110 470 L${110 + 470 * light} ${470 + 230 * light}`} stroke={K.amber} strokeWidth={12} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${K.amber})` }} />
          {light > 0.95 ? <path d={`M580 700 L${580 + 380 * ease(t, T.luz + 0.1, 0.4)} ${700 - 240 * ease(t, T.luz + 0.1, 0.4)}`} stroke={`rgb(255,${140 - 60 * beat(t)},${120 - 40 * beat(t)})`} strokeWidth={12} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${HEART})` }} /> : null}
        </svg>
      ) : null}
      {light > 0 ? <Icon kind="bulb" x={100} y={450} size={110} /> : null}
      {light > 0.95 ? <Icon kind="cam" x={980} y={450} size={110} /> : null}
    </AbsoluteFill>
  );
};

// 4. ¿Cómo lo pilla un ordenador? Encuentra la cara y elige trozos de piel
const S4: React.FC = () => {
  const { t } = useT();
  const face = ease(t, T.encuentra - 0.2, 0.3);
  const boxP = ease(t, T.encuentra, 0.5);
  const pf = ease(t, T.frente - 0.1, 0.3, Easing.out(Easing.back(2)));
  const pm = ease(t, T.mejillas - 0.1, 0.3, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - face, transform: `scale(${1 - 0.2 * face})`, transformOrigin: "540px 760px" }}>
        <Monitor x={540} y={700} w={600} h={420}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 220, color: K.amber, textShadow: `0 0 40px ${K.amber}` }}>?</div>
        </Monitor>
      </div>
      {face > 0 ? <FaceCard face={REAL} x={540} y={760} w={500} at={T.encuentra - 0.2} rec boxP={boxP} patchP={[pf, pm, pm]} tint={0.3} /> : null}
      <Label at={T.frente} x={540} y={430} color={K.amber}>
        FRENTE
      </Label>
      <Label at={T.mejillas} x={540} y={1110} color={K.amber}>
        MEJILLAS
      </Label>
    </AbsoluteFill>
  );
};

// 5. Un vídeo = montón de fotos (30/s); cada píxel = 3 números
const S5: React.FC = () => {
  const { t } = useT();
  const zoom = ease(t, T.pixel - 0.2, 0.5);
  const slide = (t - T.video) * 120;
  const vals = [
    { at: T.rojo, l: "R", v: 205, c: K.red },
    { at: T.verde, l: "G", v: 150, c: GREEN },
    { at: T.azul, l: "B", v: 120, c: K.blue },
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - zoom }}>
        <div style={{ position: "absolute", left: -40, top: 560, width: 1200, height: 300, background: "#111426", borderTop: "14px dashed #3a3f6a", borderBottom: "14px dashed #3a3f6a", overflow: "hidden" }}>
          {Array.from({ length: 9 }).map((_, i) => {
            const x = ((i * 250 - slide) % 2250 + 2250) % 2250 - 250;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: 22, width: 220, height: 256, borderRadius: 10, overflow: "hidden", opacity: clamp01((t - T.video - i * 0.12) * 4) }}>
                <Img src={ref("real_face.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            );
          })}
        </div>
        <Pop at={T.treinta - 0.1} style={{ left: 540 - 190, top: 920 }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: CREAM, textShadow: `0 0 30px ${K.teal}, 0 6px 0 #18222F`, whiteSpace: "nowrap" }}>
            30<span style={{ fontSize: 50, color: K.tealSoft }}> fotos/s</span>
          </div>
        </Pop>
      </div>
      {zoom > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: zoom }}>
          <div style={{ position: "absolute", left: 540 - 220, top: 430, width: 440, height: 440, borderRadius: 20, overflow: "hidden", border: `6px solid ${CREAM}`, transform: `scale(${0.8 + 0.2 * zoom})` }}>
            <Img src={ref("real_face.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", imageRendering: "pixelated", filter: "blur(0px)" }} />
            <svg width={440} height={440} style={{ position: "absolute", left: 0, top: 0 }}>
              {Array.from({ length: 11 }).map((_, i) => (
                <g key={i}>
                  <line x1={i * 44} y1={0} x2={i * 44} y2={440} stroke="rgba(0,0,0,0.55)" strokeWidth={3} />
                  <line x1={0} y1={i * 44} x2={440} y2={i * 44} stroke="rgba(0,0,0,0.55)" strokeWidth={3} />
                </g>
              ))}
              <rect x={176} y={176} width={44} height={44} fill="none" stroke={K.amber} strokeWidth={7} style={{ filter: `drop-shadow(0 0 10px ${K.amber})` }} />
            </svg>
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {vals.map((v, i) => (t > v.at - 0.1 ? <line key={i} x1={540 - 22 + 22} y1={870} x2={250 + i * 290} y2={960} stroke={v.c} strokeWidth={5} opacity={ease(t, v.at - 0.1, 0.2)} /> : null))}
          </svg>
          {vals.map((v, i) => (
            <Pop key={i} at={v.at - 0.1} style={{ left: 250 + i * 290 - 120, top: 960 }}>
              <div style={{ width: 240, height: 120, borderRadius: 20, background: "rgba(10,14,40,0.88)", border: `5px solid ${v.c}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: MONO, fontWeight: 800, fontSize: 56, color: CREAM, boxShadow: `0 0 30px ${v.c}66` }}>
                <span style={{ color: v.c }}>{v.l}</span>
                {Math.round(v.v * clamp01((t - v.at) / 0.5))}
              </div>
            </Pop>
          ))}
          <Label at={T.tres} x={540} y={420} dark>
            3 NÚMEROS
          </Label>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 6. Sigue el verde de foto a foto: el canal que mejor enseña el pulso
const GV = [150, 153, 149, 154, 151];
const S6: React.FC = () => {
  const { t } = useT();
  const lines = ease(t, T.canal - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - lines * 0.85, transform: `translateY(${-lines * 120}px)` }}>
        {GV.map((v, i) => {
          const at = T.verde2 - 0.4 + i * 0.25;
          return (
            <Pop key={i} at={at} style={{ left: 90 + i * 186, top: 560 }}>
              <div style={{ width: 160, height: 190, borderRadius: 14, overflow: "hidden", border: `4px solid ${CREAM}` }}>
                <Img src={ref("real_face.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", transform: "scale(2.4)", transformOrigin: "50% 48%", filter: `saturate(0.6) hue-rotate(${(v - 150) * 4}deg)` }} />
              </div>
              <div style={{ textAlign: "center", marginTop: 14, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: GREEN, textShadow: `0 0 16px ${GREEN}` }}>{v}</div>
            </Pop>
          );
        })}
      </div>
      {lines > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: lines }}>
          {[
            { l: "R", c: K.red, y: 760, a: 4 },
            { l: "G", c: GREEN, y: 900, a: 46 },
            { l: "B", c: K.blue, y: 1040, a: 5 },
          ].map((r, i) => (
            <g key={i}>
              <text x={100} y={r.y + 16} fill={r.c} fontFamily={SANS} fontWeight={900} fontSize={50}>
                {r.l}
              </text>
              <path d={wavePath((x) => r.y - r.a * beat(t * 0.3 - x / 260 + i), 760)} transform="translate(180 0)" stroke={r.c} strokeWidth={i === 1 ? 9 : 5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lines} style={i === 1 ? { filter: `drop-shadow(0 0 12px ${GREEN})` } : undefined} />
            </g>
          ))}
        </svg>
      ) : null}
      <Label at={T.pulso - 0.1} x={760} y={830} color={GREEN} size={40}>
        PULSO
      </Label>
    </AbsoluteFill>
  );
};

// 7. En fila → onda hecha un desastre: ruido (luz, te mueves, parpadeas)
const noisy = (x: number) => Math.sin(x * 0.012) * 70 + Math.sin(x * 0.037 + 1) * 40 + Math.sin(x * 0.09 + 2) * 26 + Math.sin(x * 0.21 + 4) * 14;
const S7: React.FC = () => {
  const { t } = useT();
  const dots = clamp01((t - T.numeros + 0.2) / 1.0);
  const wave = ease(t, T.onda - 0.2, 0.8);
  const shake = t > T.desastre - 0.1 && t < T.desastre + 0.35 ? Math.sin(t * 90) * 10 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M120 470 L120 1000 L980 1000" stroke={CREAM} strokeWidth={6} fill="none" strokeLinecap="round" />
        <text x={140} y={490} fill={GREEN} fontFamily={SANS} fontWeight={900} fontSize={44}>
          G
        </text>
        <text x={880} y={1050} fill={CREAM} fontFamily={SANS} fontWeight={800} fontSize={34}>
          tiempo
        </text>
        {Array.from({ length: 28 }).map((_, i) => {
          const x = 160 + i * 29;
          return i / 28 < dots ? <circle key={i} cx={x} cy={740 + noisy(x * 3)} r={9} fill={GREEN} opacity={1 - wave * 0.7} /> : null;
        })}
        {wave > 0 ? <path d={wavePath((x) => 740 + noisy((x + 160) * 3), 820, 400)} transform="translate(160 0)" stroke={GREEN} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - wave} style={{ filter: `drop-shadow(0 0 8px ${GREEN})` }} /> : null}
      </svg>
      <Stamp at={T.ruido - 0.1} x={540} y={520} color={K.red} size={64}>
        RUIDO
      </Stamp>
      {[
        { at: T.luz2, k: "bulb" as const, x: 260, l: "LUZ" },
        { at: T.mueves, k: "run" as const, x: 540, l: "MOVIMIENTO" },
        { at: T.parpadeas, k: "blink" as const, x: 820, l: "PARPADEO" },
      ].map((o, i) => (
        <Pop key={i} at={o.at - 0.15} style={{ left: o.x - 110, top: 1040 }}>
          <div style={{ width: 220, height: 150, borderRadius: 24, background: "rgba(10,14,40,0.85)", border: `3px solid ${K.red}88`, position: "relative" }}>
            <Icon kind={o.k} x={110} y={62} size={90} />
            <div style={{ position: "absolute", bottom: 8, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 22, color: CREAM }}>{o.l}</div>
          </div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
};

// 8. Re-gancho: el corazón solo late entre 40 y 200 por minuto → se tira el resto → queda el pulso
const S8: React.FC = () => {
  const { t } = useT();
  const shake = t > T.interesante - 0.1 && t < T.interesante + 0.4 ? Math.sin(t * 90) * 14 : 0;
  const l40 = ease(t, T.cuarenta - 0.1, 0.3);
  const l200 = ease(t, T.doscientas - 0.1, 0.3);
  const cut = ease(t, T.tira - 0.1, 0.5);
  const clean = ease(t, T.pulso2 - 0.3, 0.5);
  const X40 = 330;
  const X200 = 750;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      {T.interesante < t ? <Burst at={T.interesante - 0.05} x={540} y={760} color={HEART} r={500} /> : null}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - clean }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d="M80 1000 L1000 1000" stroke={CREAM} strokeWidth={6} />
          <path d="M985 990 L1005 1000 L985 1010" stroke={CREAM} strokeWidth={6} fill="none" />
          {/* ruido a la izquierda (luz lenta) y derecha (movimiento rápido) */}
          <path d={wavePath((x) => 860 + Math.sin(x * 0.03) * 40, 230)} transform="translate(90 0)" stroke="rgba(255,248,236,0.7)" strokeWidth={5} fill="none" opacity={1 - cut} />
          <path d={wavePath((x) => 860 + Math.sin(x * 0.4) * 30 + (rnd(Math.floor(x / 4)) - 0.5) * 30, 220)} transform="translate(770 0)" stroke="rgba(255,248,236,0.7)" strokeWidth={4} fill="none" opacity={1 - cut} />
          {l40 > 0 ? <line x1={X40} y1={1000} x2={X40} y2={1000 - 460 * l40} stroke={K.amber} strokeWidth={7} /> : null}
          {l200 > 0 ? <line x1={X200} y1={1000} x2={X200} y2={1000 - 460 * l200} stroke={K.amber} strokeWidth={7} /> : null}
          {l200 > 0 ? <rect x={X40} y={540} width={(X200 - X40) * l200} height={460} fill={`rgba(255,181,71,${0.12 + 0.06 * beat(t)})`} /> : null}
          {cut > 0 ? (
            <>
              <rect x={80} y={540} width={X40 - 80} height={460} fill={`rgba(20,10,40,${0.75 * cut})`} />
              <rect x={X200} y={540} width={1000 - X200} height={460} fill={`rgba(20,10,40,${0.75 * cut})`} />
            </>
          ) : null}
        </svg>
        <Heart x={(X40 + X200) / 2} y={780} size={150} t={t} glow={l200} />
        {l40 > 0 ? <div style={{ position: "absolute", left: X40 - 60, top: 1020, width: 120, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: K.amber, opacity: l40 }}>40</div> : null}
        {l200 > 0 ? <div style={{ position: "absolute", left: X200 - 80, top: 1020, width: 160, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: K.amber, opacity: l200 }}>200</div> : null}
        <Label at={T.doscientas + 0.4} x={540} y={1165} dark size={30}>
          LATIDOS POR MINUTO
        </Label>
        {cut > 0 ? (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${cut})`, transformOrigin: "205px 770px" }}>
              <Icon kind="x" x={205} y={770} size={110} />
            </div>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${cut})`, transformOrigin: "875px 770px" }}>
              <Icon kind="x" x={875} y={770} size={110} />
            </div>
          </>
        ) : null}
      </div>
      {clean > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: clean }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <path d={wavePath((x) => 860 - 170 * beat(t * 0.6 - x / 220), 900, 300)} transform="translate(90 0)" stroke={K.amber} strokeWidth={9} fill="none" style={{ filter: `drop-shadow(0 0 16px ${K.amber})` }} />
          </svg>
          <Pop at={T.pulso2 - 0.1} style={{ left: 540 - 220, top: 470 }}>
            <div style={{ width: 440, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 110, color: K.amber, letterSpacing: 6, textShadow: `0 0 40px ${K.amber}, 0 6px 0 #18222F` }}>PULSO</div>
          </Pop>
          <Sparks at={T.pulso2} x={540} y={760} color={K.amber} n={14} dist={380} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. Cara real: las zonas marcan el mismo latido. Deepfake: no cuadran.
const Waves3: React.FC<{ x: number; y: number; w: number; sync: boolean; color: string; p: number }> = ({ x, y, w, sync, color, p }) => {
  const { t } = useT();
  return (
    <svg width={w} height={210} style={{ position: "absolute", left: x - w / 2, top: y, opacity: p }}>
      <rect x={0} y={0} width={w} height={210} rx={20} fill="rgba(10,14,40,0.88)" stroke={`${color}aa`} strokeWidth={4} />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={wavePath((xx) => 50 + i * 55 - 30 * (sync ? beat(t * 0.5 - xx / 120) : beat(t * (0.37 + i * 0.21) - xx / (90 + i * 50) + i * 0.37) * (0.6 + 0.4 * Math.sin(xx * 0.05 + i))), w - 40, 140)}
          transform="translate(20 0)"
          stroke={color}
          strokeWidth={4}
          fill="none"
        />
      ))}
    </svg>
  );
};
const S9: React.FC = () => {
  const { t } = useT();
  const fake = ease(t, T.deepfake2 - 0.2, 0.4);
  const verdict = ease(t, T.cuadran - 0.1, 0.3, Easing.out(Easing.back(2)));
  const rx = 540 - 245 * fake;
  return (
    <AbsoluteFill>
      <FaceCard face={REAL} x={rx} y={700} w={420 - 20 * fake} at={T.en - 0.1} tint={0.8} patchP={[1, 1, 1]} border={GREEN} />
      <Label at={T.real - 0.1} x={rx} y={430} color={GREEN} size={44}>
        REAL
      </Label>
      <Waves3 x={rx} y={960} w={400} sync color={GREEN} p={ease(t, T.mismo - 0.4, 0.4)} />
      {fake > 0 ? (
        <>
          <FaceCard face={FAKE} x={790} y={700} w={400} at={T.deepfake2 - 0.2} tint={0} patchP={[1, 1, 1]} border={K.red} />
          <Label at={T.deepfake2} x={790} y={430} color={K.red} size={44}>
            FAKE
          </Label>
          <Label at={T.ia - 0.1} x={790} y={505} dark size={30}>
            HECHO CON IA
          </Label>
          <Waves3 x={790} y={960} w={400} sync={false} color={K.red} p={ease(t, T.ia, 0.4)} />
        </>
      ) : null}
      {verdict > 0 ? (
        <>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${verdict})`, transformOrigin: `${rx + 170}px 520px` }}>
            <Icon kind="check" x={rx + 170} y={520} size={110} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${verdict})`, transformOrigin: "960px 520px" }}>
            <Icon kind="x" x={960} y={520} size={110} />
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. Intel dice 96 %; la BBC lo probó y marcó vídeos reales como falsos
const S10: React.FC = () => {
  const { t } = useT();
  const bbc = ease(t, T.bbc - 0.25, 0.4);
  const n = Math.round(96 * Easing.out(Easing.cubic)(clamp01((t - T.n96 + 0.4) / 0.9)));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - bbc, transform: `translateX(${-bbc * 300}px)` }}>
        <Pop at={T.intel2 - 0.1} style={{ left: 540 - 190, top: 440 }}>
          <div style={{ width: 380, height: 150, borderRadius: 30, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: "rotate(-3deg)" }}>
            <Img src={ref("intel.png")} style={{ width: 290 }} />
          </div>
        </Pop>
        {t > T.n96 - 0.4 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 260, color: CREAM, textShadow: `0 0 50px ${K.teal}, 0 10px 0 #18222F`, transform: `scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(t - T.n96 - 0.5) * 3)})` }}>
            {n}
            <span style={{ fontSize: 140, color: K.tealSoft }}>%</span>
          </div>
        ) : null}
        <Label at={T.n96 + 0.3} x={540} y={1010} dark size={34}>
          SEGÚN INTEL
        </Label>
        {t > T.n96 ? <Sparks at={T.n96 + 0.4} x={540} y={780} color={K.teal} n={14} dist={420} /> : null}
      </div>
      {bbc > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: bbc, transform: `translateX(${(1 - bbc) * 300}px)` }}>
          <div style={{ position: "absolute", left: 540 - 180, top: 420, width: 360, height: 130, borderRadius: 26, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: "rotate(3deg)" }}>
            <Img src={ref("bbc.png")} style={{ width: 280 }} />
          </div>
          <FaceCard face={REAL} x={540} y={830} w={330} at={T.bbc + 0.1} border={GREEN} rot={-3} />
          <Label at={T.reales - 0.2} x={540} y={1095} color={GREEN} size={32}>
            VÍDEO REAL
          </Label>
          <Stamp at={T.falsos - 0.05} x={540} y={830} color={K.red} size={72}>
            FALSO
          </Stamp>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 11. Comenta PULSO
const S11: React.FC = () => {
  const { t } = useT();
  const txt = typed("PULSO", t, T.comenta + 0.1, 8);
  const sent = ease(t, T.comenta + 0.9, 0.3, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill>
      <Pop at={T.si - 0.1} style={{ left: 540 - 200, top: 440 }}>
        <div style={{ width: 400, height: 300, borderRadius: 30, background: "rgba(10,14,40,0.85)", border: `4px solid ${HEART}88`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Heart x={110} y={150} size={110} t={t} />
          <svg width={240} height={120} style={{ position: "absolute", left: 160, top: 90 }}>
            <path d={wavePath((x) => 60 - 45 * beat(t * 0.6 - x / 90), 220)} stroke={K.amber} strokeWidth={6} fill="none" />
          </svg>
        </div>
      </Pop>
      <Label at={T.curriculum - 0.1} x={540} y={790} dark size={34}>
        PARA TU CURRÍCULUM
      </Label>
      <Pop at={T.comenta - 0.2} style={{ left: 540 - 380, top: 900 }}>
        <div style={{ width: 760, height: 130, borderRadius: 65, background: CREAM, display: "flex", alignItems: "center", padding: "0 20px 0 40px", boxSizing: "border-box", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#0b1033", letterSpacing: 4 }}>
            {txt}
            {t < T.comenta + 0.9 ? <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: K.teal }}>|</span> : null}
          </div>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: sent > 0 ? K.blue : "#c9cbe0", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.15 * sent})` }}>
            <svg width={50} height={50} viewBox="0 0 50 50">
              {sent > 0 ? <path d="M12 26 L22 36 L40 14" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M10 25 L40 25 M28 13 L40 25 L28 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
          </div>
        </div>
      </Pop>
      <Pop at={T.comenta - 0.3} style={{ left: 540 - 140, top: 840 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM, letterSpacing: 4, textShadow: "0 4px 14px rgba(0,0,0,0.6)", width: 280, textAlign: "center" }}>COMENTA</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 12. Sígueme: perfil del canal con la mascota de avatar
const S12: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.y - 0.1} tTap={T.sigueme + 0.9} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.intel - 0.25 },
  { C: S3, from: T.cada - 0.25 },
  { C: S4, from: T.vale - 0.25 },
  { C: S5, from: T.video - 0.3 },
  { C: S6, from: T.asi - 0.25 },
  { C: S7, from: T.pones - 0.25 },
  { C: S8, from: T.pero - 0.25 },
  { C: S9, from: T.en - 0.25 },
  { C: S10, from: T.intel2 - 0.25 },
  { C: S11, from: T.si - 0.25 },
  { C: S12, from: T.y - 0.25 },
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

export const PulsoReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#160c34" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(5,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,180,200,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/pulso.wav")} />
    </AbsoluteFill>
  );
};
