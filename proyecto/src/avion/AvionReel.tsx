// Vídeo: para qué sirve de verdad el modo avión (2026-10-28). Recreación del reel DemJlwfopP- ("Airplane mode is named
// after the plane…"): ciudad nocturna hecha de puntos de luz, colmena de celdas con canales repetidos, cúpula de señal
// desde el avión, prohibición de 1991, zumbido en los cascos de los pilotos. Formato de LLMReel/AirpodsReel: mascota
// presentadora abajo, 1–3 palabras arriba, la ilustración en el centro. Fondo nocturno con color (nunca negro plano).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../avion.timing.json";
import envJson from "../avion.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

// A("palabra|alternativa", n, fb): inicio de la n-ésima vez que se dice (n < 0 cuenta desde el final).
const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const SIG = "#5FE9FF"; // señal
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- momentos clave ----------
const T = {
  suelo: A("suelo"),
  sufre: A("sufre", 0, 0.8),
  prohibio: A("prohibió|prohibio", 0, A("1991|91|noventa|mil") - 1),
  imagina: A("imagina"),
  olvida: A("olvida|olvide"),
  tierra: A("tierra"),
  antena: A("antena|antenas"),
  celda: A("celda"),
  canales: A("canales"),
  repiten: A("repiten|repite", 0, A("canales") + 1.4),
  edificios: A("edificios"),
  curioso: A("curioso"),
  aire: A("aire"),
  pueblos: A("pueblos"),
  otra: A("otra"),
  ano: A("1991|91|noventa|mil"),
  vigente: A("vigente"),
  problema: A("problema"),
  rafagas: A("ráfagas|rafagas"),
  pilotos: A("pilotos"),
  aterrizando: A("aterrizando|aterrizaje"),
  avioncito: A("avioncito"),
  favor: A("favor"),
  activas: A("activas|activa"),
  sigueme: A("sígueme|sigueme"),
};

// ---------- fondo: noche azul-violeta con horizonte ámbar, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const STARS = Array.from({ length: 90 }).map((_, i) => ({ x: rnd(i * 7 + 1) * 1080, y: rnd(i * 11 + 2) * 900, r: 1 + rnd(i * 3) * 2.2, ph: rnd(i) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const NightBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #0b1033 0%, #17205a 34%, #2d2468 60%, #6a3062 84%, #c4704a 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 120 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${SIG}1c 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,180,110,0.38) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {STARS.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: "50%", background: "#dfe8ff", opacity: 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.7 + s.ph)) }} />
      ))}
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
            background: i % 3 ? "radial-gradient(circle, rgba(255,210,150,0.3), transparent 70%)" : `radial-gradient(circle, ${SIG}44, transparent 70%)`,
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
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.suelo, g: "explain" },
  { at: T.olvida, g: "shrug" },
  { at: T.tierra, g: "explain" },
  { at: T.celda, g: "point" },
  { at: T.canales, g: "explain" },
  { at: T.curioso, g: "cheer" },
  { at: T.aire, g: "point" },
  { at: T.otra, g: "shrug" },
  { at: T.ano, g: "point" },
  { at: T.problema, g: "shrug" },
  { at: T.rafagas, g: "explain" },
  { at: T.aterrizando, g: "shrug" },
  { at: T.favor, g: "cheer" },
  { at: T.activas, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.6;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["avion", "suelo", "olvida", "antena", "celda", "canales", "repiten", "zona", "curioso", "aire", "pueblos", "otra", "llamada", "1991", "vigente", "problema", "radio", "zumbido", "palabra", "favor", "abajo", "siempre", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿]/.test(w.w) && !/^(Madrid|Estados|Unidos|IA|Noticias|noticiasde)/.test(w.w);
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
        const key = KEY.has(norm(w.w));
        const txt = w.w === "noticiasde.ia" ? w.w : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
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

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean }> = ({ at, x, y, children, color = CREAM, dark }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#0b1033" : color, background: dark ? CREAM : "rgba(10,14,40,0.78)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = K.red }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(10,5,30,0.55)", textShadow: `0 0 20px ${color}88` }}>{children}</div>
    </Abs>
  );
};

// Avión de pasajeros visto de lado (apunta a la derecha). w = ancho total.
const Plane: React.FC<{ x: number; y: number; w: number; rot?: number; glow?: number }> = ({ x, y, w, rot = 0, glow = 0 }) => {
  const { t } = useT();
  const blink = Math.sin(t * 7) > 0.6 ? 1 : 0.2;
  return (
    <svg width={w} height={w * 0.5} viewBox="0 0 400 200" style={{ position: "absolute", left: x - w / 2, top: y - w / 4, transform: `rotate(${rot}deg)`, overflow: "visible", filter: `drop-shadow(0 18px 30px rgba(0,0,0,0.5))${glow ? ` drop-shadow(0 0 ${20 * glow}px ${SIG})` : ""}` }}>
      <defs>
        <linearGradient id="fus" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6ff" />
          <stop offset="0.6" stopColor="#b9c2e6" />
          <stop offset="1" stopColor="#7c86b4" />
        </linearGradient>
      </defs>
      <path d="M60 70 L30 10 L62 10 L110 72 Z" fill="#9aa4d4" stroke="#18222F" strokeWidth={4} strokeLinejoin="round" />
      <path d="M40 100 Q40 76 80 74 L330 70 Q385 74 392 98 Q385 118 330 122 L80 122 Q40 120 40 100 Z" fill="url(#fus)" stroke="#18222F" strokeWidth={5} />
      <path d="M352 82 Q372 84 380 96 L356 96 Z" fill="#2a3566" />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect key={i} x={110 + i * 16} y={86} width={8} height={10} rx={3} fill="#2a3566" />
      ))}
      <path d="M170 104 L245 104 L180 170 L150 170 Z" fill="#a8b1dc" stroke="#18222F" strokeWidth={4} strokeLinejoin="round" />
      <path d="M45 98 L20 120 L45 112" fill="#9aa4d4" stroke="#18222F" strokeWidth={3} />
      <circle cx={176} cy={168} r={5} fill="#ff4d6d" opacity={blink} />
      <circle cx={36} cy={12} r={4} fill="#fff" opacity={1 - blink * 0.8} />
    </svg>
  );
};

// Antena de móvil pequeña (base en x,y)
const Tower: React.FC<{ x: number; y: number; h?: number; color?: string; on?: number }> = ({ x, y, h = 120, color = SIG, on = 0 }) => (
  <svg width={80} height={h + 40} style={{ position: "absolute", left: x - 40, top: y - h - 30, overflow: "visible" }}>
    <path d={`M40 30 L22 ${h + 30} M40 30 L58 ${h + 30} M30 ${h * 0.5 + 30} L50 ${h * 0.5 + 30}`} stroke="#c9d3f5" strokeWidth={6} strokeLinecap="round" />
    <rect x={26} y={18} width={8} height={26} rx={3} fill={color} />
    <rect x={46} y={18} width={8} height={26} rx={3} fill={color} />
    <circle cx={40} cy={14} r={9 + on * 5} fill={color} style={{ filter: `drop-shadow(0 0 ${8 + on * 22}px ${color})` }} />
  </svg>
);

// Móvil con centro de control; el botón del avión cambia de gris a naranja
const Phone: React.FC<{ x: number; y: number; s?: number; plane?: number; alert?: number; lock?: boolean }> = ({ x, y, s = 1, plane = 0, alert = 0, lock }) => {
  const W = 380 * s;
  const H = 760 * s;
  const btn = plane > 0.5 ? K.amber : "#3a4060";
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, borderRadius: 60 * s, background: "linear-gradient(160deg, #2b3158, #141833)", border: `${10 * s}px solid #2a2f45`, boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 ${60 * alert}px ${K.red}`, boxSizing: "border-box", padding: 34 * s }}>
      <div style={{ width: 110 * s, height: 30 * s, borderRadius: 20, background: "#05060c", margin: "0 auto" }} />
      {lock ? (
        <div style={{ textAlign: "center", fontFamily: SANS, color: CREAM, marginTop: 50 * s }}>
          <div style={{ fontWeight: 900, fontSize: 130 * s, letterSpacing: -4 }}>9:41</div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 30 * s }}>
            <PlaneIcon size={120 * s} color={K.amber} glow />
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 * s, marginTop: 40 * s }}>
          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 34 * s, padding: 18 * s, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 * s }}>
            <div style={{ width: 62 * s, height: 62 * s, borderRadius: 31 * s, background: btn, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: plane > 0.5 ? `0 0 20px ${K.amber}` : alert ? `0 0 0 ${4 + 6 * alert}px ${K.red}` : "none" }}>
              <PlaneIcon size={38 * s} color={CREAM} />
            </div>
            {[K.green, K.blue, K.blue].map((c, i) => (
              <div key={i} style={{ width: 62 * s, height: 62 * s, borderRadius: 31 * s, background: c, opacity: 0.85 }} />
            ))}
          </div>
          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 34 * s }} />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ height: 90 * s, borderRadius: 26 * s, background: "rgba(255,255,255,0.08)" }} />
          ))}
        </div>
      )}
    </div>
  );
};
const PlaneIcon: React.FC<{ size: number; color: string; glow?: boolean }> = ({ size, color, glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: glow ? `drop-shadow(0 0 16px ${color})` : undefined }}>
    <path d="M50 8 Q56 8 56 20 L56 40 L90 60 L90 68 L56 58 L56 80 L66 88 L66 94 L50 89 L34 94 L34 88 L44 80 L44 58 L10 68 L10 60 L44 40 L44 20 Q44 8 50 8 Z" fill={color} />
  </svg>
);

// Ciudad de puntos en perspectiva (suelo visto desde arriba). lit = brillo extra.
const DOTS = (() => {
  const out: { x: number; z: number; tw: number; c: number }[] = [];
  for (let i = 0; i < 520; i++) out.push({ x: (rnd(i * 3 + 1) - 0.5) * 3000, z: 1 + rnd(i * 5 + 2) * 9, tw: rnd(i) * 6, c: rnd(i * 13) });
  return out;
})();
const CityDots: React.FC<{ horizon?: number; lit?: number; speed?: number; towers?: number[] }> = ({ horizon = 760, lit = 0, speed = 0.25 }) => {
  const { t } = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c2462" stopOpacity={0} />
          <stop offset="0.25" stopColor="#141a4a" stopOpacity={0.85} />
          <stop offset="1" stopColor="#0d1238" />
        </linearGradient>
      </defs>
      <rect x={0} y={horizon} width={1080} height={1920 - horizon} fill="url(#gnd)" />
      {DOTS.map((d, i) => {
        const z = ((d.z - t * speed) % 9 + 9) % 9 + 0.6;
        const sx = 540 + d.x / z;
        const sy = horizon + 900 / z;
        if (sx < -20 || sx > 1100 || sy > 1920) return null;
        const r = 1.2 + 4 / z;
        const warm = d.c > 0.55;
        return <circle key={i} cx={sx} cy={sy} r={r * (1 + lit * 0.4)} fill={warm ? "#ffcf8a" : SIG} opacity={(0.35 + 0.35 * Math.sin(t * 2 + d.tw) * 0.5 + 0.3 * lit) * clamp01((sy - horizon) / 80)} />;
      })}
    </svg>
  );
};

// Colmena de celdas hexagonales con canales 1–7 (reutilización de frecuencias)
const HEX = (() => {
  const out: { q: number; r: number; x: number; y: number; ch: number }[] = [];
  const S = 64;
  for (let q = -6; q <= 6; q++)
    for (let r = -9; r <= 9; r++) {
      const x = 540 + S * 1.5 * q;
      const y = 740 + S * Math.sqrt(3) * (r + q / 2);
      if (x < -60 || x > 1140 || y < 470 || y > 1060) continue;
      out.push({ q, r, x, y, ch: ((((q + 3 * r) % 7) + 7) % 7) + 1 });
    }
  return out;
})();
const hexPts = (x: number, y: number, s: number) =>
  Array.from({ length: 6 })
    .map((_, k) => `${x + s * Math.cos((Math.PI / 3) * k)},${y + s * Math.sin((Math.PI / 3) * k)}`)
    .join(" ");
const Hive: React.FC<{ build: number; one?: number; nums?: number; same?: number; bubbles?: number }> = ({ build, one = 0, nums = 0, same = 0, bubbles = 0 }) => {
  const { t } = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {HEX.map((h, i) => {
        const d = Math.hypot(h.x - 540, h.y - 740);
        const p = clamp01(build * 1.6 - d / 700);
        if (p <= 0) return null;
        const center = h.q === 0 && h.r === 0;
        const hot = same * (h.ch === 1 ? 1 : 0);
        const fill = center && one ? `rgba(95,233,255,${0.15 + 0.25 * one})` : hot ? `rgba(20,211,214,${0.55 * hot})` : "rgba(30,40,95,0.55)";
        return (
          <g key={i} opacity={p} transform={`translate(${h.x} ${h.y}) scale(${0.6 + 0.4 * p}) translate(${-h.x} ${-h.y})`}>
            <polygon points={hexPts(h.x, h.y, 60)} fill={fill} stroke={center && one ? SIG : "rgba(170,190,255,0.35)"} strokeWidth={center && one ? 6 : 3} style={hot ? { filter: `drop-shadow(0 0 14px ${K.teal})` } : undefined} />
            {nums > 0 ? (
              <text x={h.x} y={h.y + 13} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={36} fill={hot ? CREAM : "rgba(220,230,255,0.55)"} opacity={nums}>
                {h.ch}
              </text>
            ) : null}
            {bubbles > 0 && h.ch === 1 ? <circle cx={h.x} cy={h.y} r={40 + 14 * Math.sin(t * 3 + i)} fill="none" stroke={SIG} strokeWidth={3} opacity={0.6 * bubbles} /> : null}
          </g>
        );
      })}
      {one > 0 ? (
        <g opacity={one}>
          <circle cx={540} cy={740} r={52 + 6 * Math.sin(t * 4)} fill="none" stroke={SIG} strokeWidth={4} opacity={0.7} />
          <circle cx={540} cy={740} r={10} fill={SIG} style={{ filter: `drop-shadow(0 0 12px ${SIG})` }} />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- escenas (zona de la ilustración: y≈420–1060) ----------

// 1. Gancho: el avión sobre la ciudad de luces; "AVIÓN" tachado, el suelo se enciende
const S1: React.FC = () => {
  const { t } = useT();
  const glow = ease(t, T.suelo - 0.1, 0.5);
  const strike = ease(t, T.suelo - 0.25, 0.3);
  const hurt = t > T.sufre && t < T.suelo - 0.2 ? 0.5 + 0.5 * Math.sin((t - T.sufre) * 8) : 0;
  const zoom = 1 + 0.12 * ease(t, T.sufre + 2, 3, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
      <CityDots horizon={700} lit={glow} />
      {hurt ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, height: 500, background: `radial-gradient(ellipse at 50% 40%, rgba(255,77,94,${0.6 * hurt}), transparent 65%)` }} /> : null}
      <Plane x={420 + t * 30} y={560 - t * 6} w={520} rot={-8} />
      </Abs>
      {t > T.sufre ? <Burst at={T.sufre} x={540} y={930} color={K.red} r={260} /> : null}
      <Pop at={0.3} style={{ left: 760, top: 470 }}>
        <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: CREAM, letterSpacing: 2 }}>
          AVIÓN
          <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: K.red, borderRadius: 4, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
        </div>
      </Pop>
      {glow > 0
        ? [0, 1, 2].map((k) => {
            const ph = ((t - T.suelo) * 0.7 + k / 3) % 1;
            return <div key={k} style={{ position: "absolute", left: 540 - 500 * ph, top: 930 - 120 * ph, width: 1000 * ph, height: 240 * ph, borderRadius: "50%", border: `4px solid ${SIG}`, opacity: (1 - ph) * glow }} />;
          })
        : null}
      <Label at={T.suelo} x={540} y={930} dark>
        SUELO
      </Label>
    </AbsoluteFill>
  );
};

// 2. Despegas y se te olvida activarlo
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.imagina, 150, 15);
  const alert = T.olvida <= t ? 0.5 + 0.5 * Math.sin((t - T.olvida) * 10) : 0;
  const up = clamp01((t - T.imagina) / 3);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M0 1010 L1080 1010" stroke="#ffcf8a" strokeWidth={4} strokeDasharray="30 26" opacity={0.6} />
      </svg>
      <Plane x={160 + up * 360} y={990 - up * up * 300} w={300} rot={-4 - up * 12} />
      <div style={{ transform: `translateY(${(1 - p) * 500}px)` }}>
        <Phone x={720} y={700} s={0.72} alert={alert} />
      </div>
      {t > T.olvida ? <Burst at={T.olvida} x={630} y={545} color={K.red} r={160} /> : null}
    </AbsoluteFill>
  );
};

// 3. En tierra: una antena, una celda
const S3: React.FC = () => {
  const { t } = useT();
  const toHive = ease(t, T.celda - 0.5, 0.6);
  const link = ease(t, T.tierra, 0.5);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - toHive }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <rect x={0} y={960} width={1080} height={200} fill="#151b4d" />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={i * 130 - 20} y={900 - rnd(i) * 60} width={110} height={70 + rnd(i) * 60} fill="#232a66" />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={i * 130 + 10} y={920 - rnd(i) * 40} width={18} height={14} fill="#ffcf8a" opacity={0.8} />
          ))}
          {/* persona */}
          <g stroke="#0e0b12" strokeWidth={14} strokeLinecap="round" fill="none">
            <circle cx={300} cy={852} r={24} fill="#0e0b12" />
            <path d="M300 878 L300 930 M300 930 L284 962 M300 930 L316 962 M300 892 L322 872" />
          </g>
          <rect x={316} y={852} width={16} height={28} rx={4} fill={SIG} style={{ filter: `drop-shadow(0 0 10px ${SIG})` }} />
          <line x1={326} y1={852} x2={326 + (780 - 326) * link} y2={852 - (852 - 560) * link} stroke={SIG} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-t * 60} />
        </svg>
        <Tower x={780} y={960} h={400} on={link} />
        <Label at={T.antena + 0.1} x={780} y={470}>
          1 ANTENA
        </Label>
      </Abs>
      {toHive > 0 ? (
        <Abs style={{ inset: 0, opacity: toHive }}>
          <Hive build={toHive} one={ease(t, T.celda, 0.4)} />
          <Label at={T.celda} x={540} y={600} dark>
            CELDA
          </Label>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. Canales repetidos y cada móvil en su zona
const S4: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Hive build={1} nums={ease(t, T.canales, 0.4)} same={ease(t, T.repiten, 0.4)} bubbles={ease(t, T.edificios, 0.5)} />
      <Label at={T.repiten + 0.2} x={540} y={1080}>
        CANAL 1 = CANAL 1
      </Label>
    </AbsoluteFill>
  );
};

// 5. En el aire: el móvil llega a muchas antenas a la vez... y pisa la llamada de otro
const SKYTOWERS = Array.from({ length: 22 }).map((_, i) => ({ x: 60 + rnd(i * 7 + 3) * 960, y: 860 + rnd(i * 5 + 1) * 170 }));
const S5: React.FC = () => {
  const { t } = useT();
  const dome = ease(t, T.aire, 0.8);
  const reach = clamp01((t - T.pueblos + 0.3) / 1.6);
  const bad = ease(t, T.otra, 0.3);
  const n = Math.round(1 + reach * (SKYTOWERS.length - 1));
  return (
    <AbsoluteFill>
      <CityDots horizon={760} lit={0.2} speed={0.12} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <ellipse cx={540} cy={1000} rx={60 + 520 * dome} ry={20 + 110 * dome} fill={`rgba(95,233,255,${0.08 * dome})`} stroke={SIG} strokeWidth={4} opacity={dome} />
        {SKYTOWERS.slice(0, n).map((s, i) => (
          <line key={i} x1={540} y1={540} x2={s.x} y2={s.y - 60} stroke={i === 3 && bad ? K.red : SIG} strokeWidth={i === 3 && bad ? 6 : 3} opacity={0.55} strokeDasharray="10 10" strokeDashoffset={-t * 50} />
        ))}
      </svg>
      {SKYTOWERS.map((s, i) => (
        <div key={i} style={{ opacity: i < n ? 1 : 0.3 }}>
          <Tower x={s.x} y={s.y} h={60} color={i === 3 && bad ? K.red : SIG} on={i < n ? 0.6 : 0} />
        </div>
      ))}
      <Plane x={540} y={520} w={380} rot={-3} glow={dome} />
      <Pop at={T.pueblos} style={{ left: 70, top: 430 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: CREAM, textShadow: `0 0 30px ${SIG}` }}>
          {n}
          <span style={{ fontFamily: MONO, fontSize: 28, color: SIG, marginLeft: 10 }}>antenas</span>
        </div>
      </Pop>
      {bad > 0 ? (
        <>
          <Burst at={T.otra} x={SKYTOWERS[3].x} y={SKYTOWERS[3].y - 60} color={K.red} r={180} />
          <Label at={T.otra + 0.15} x={Math.min(860, Math.max(220, SKYTOWERS[3].x))} y={SKYTOWERS[3].y - 160} color={K.red}>
            LLAMADA DE OTRO
          </Label>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 6. 1991: EE. UU. lo prohíbe y sigue vigente
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ban = sp(T.prohibio, 200, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 300, top: 960, width: 600, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(95,233,255,0.25), transparent 70%)" }} />
      <Plane x={540} y={860} w={360} rot={-6} />
      <Pop at={T.ano - 0.25} style={{ left: 540, top: 470, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 190, color: CREAM, letterSpacing: -6, textShadow: "0 0 40px rgba(255,180,90,0.6), 0 8px 0 #18222F" }}>1991</div>
      </Pop>
      <div style={{ position: "absolute", left: 540 - 120, top: 640, transform: `scale(${ban})`, opacity: clamp01(ban * 2) }}>
        <div style={{ position: "relative", width: 240, height: 240 }}>
          <div style={{ position: "absolute", left: 80, top: 40, width: 80, height: 160, borderRadius: 16, background: "#2b3158", border: "5px solid #8b93c4" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `16px solid ${K.red}`, boxShadow: `0 0 30px ${K.red}` }} />
          <div style={{ position: "absolute", left: 112, top: 0, width: 16, height: 240, background: K.red, transform: "rotate(45deg)" }} />
        </div>
      </div>
      <Stamp at={T.vigente} x={540} y={1000} color={K.amber}>
        SIGUE VIGENTE
      </Stamp>
    </AbsoluteFill>
  );
};

// 7. Ráfagas de radio y zumbido en los cascos de los pilotos
const Pilot: React.FC<{ x: number; y: number; buzz: number; s?: number }> = ({ x, y, buzz, s = 1 }) => (
  <svg width={300 * s} height={360 * s} viewBox="0 0 300 360" style={{ position: "absolute", left: x - 150 * s, top: y - 180 * s, overflow: "visible" }}>
    <path d="M40 360 Q40 250 150 240 Q260 250 260 360 Z" fill="#2c3570" />
    <path d="M118 240 L150 300 L182 240" fill="#fff8ec" />
    <circle cx={150} cy={150} r={86} fill="#0e0b12" />
    <path d="M150 90 Q190 92 205 130" stroke="#ffb547" strokeWidth={6} fill="none" opacity={0.6} />
    <path d="M62 150 Q62 50 150 50 Q238 50 238 150" stroke="#3a4170" strokeWidth={18} fill="none" />
    <rect x={40} y={120} width={44} height={70} rx={18} fill={buzz ? K.red : "#3a4170"} style={{ filter: buzz ? `drop-shadow(0 0 ${20 * buzz}px ${K.red})` : undefined }} />
    <rect x={216} y={120} width={44} height={70} rx={18} fill={buzz ? K.red : "#3a4170"} style={{ filter: buzz ? `drop-shadow(0 0 ${20 * buzz}px ${K.red})` : undefined }} />
    <path d="M62 180 Q80 232 140 226" stroke="#3a4170" strokeWidth={8} fill="none" />
    <circle cx={142} cy={226} r={10} fill="#3a4170" />
  </svg>
);
const S7: React.FC = () => {
  const { t } = useT();
  const toCock = ease(t, T.pilotos - 0.35, 0.45);
  const burst = (k: number) => (t > T.rafagas ? Math.max(0, Math.sin((t - T.rafagas) * 9 - k)) ** 6 : 0);
  const buzz = t > T.pilotos ? 0.5 + 0.5 * Math.sin(t * 24) : 0;
  const runway = ease(t, T.aterrizando - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - toCock }}>
        <Phone x={330} y={760} s={0.62} />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {[0, 1, 2, 3].map((k) => {
            const b = burst(k * 1.2);
            return (
              <g key={k} transform={`translate(${520 + k * 120} ${700 - k * 60})`} opacity={0.3 + 0.7 * b}>
                {Array.from({ length: 7 }).map((_, j) => (
                  <rect key={j} x={j * 14 - 49} y={-(10 + 60 * b * Math.abs(Math.sin(j * 1.3 + 1))) / 2} width={8} height={10 + 60 * b * Math.abs(Math.sin(j * 1.3 + 1))} rx={4} fill={SIG} />
                ))}
              </g>
            );
          })}
        </svg>
        <Label at={T.rafagas + 0.2} x={760} y={480}>
          ti-ti-ti
        </Label>
      </Abs>
      {toCock > 0 ? (
        <Abs style={{ inset: 0, opacity: toCock }}>
          {/* parabrisas con la pista al fondo */}
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <path d="M60 440 L1020 440 L960 820 L120 820 Z" fill="#151c55" stroke="#0e0b12" strokeWidth={16} />
            <path d="M540 440 L540 820" stroke="#0e0b12" strokeWidth={14} />
            <g opacity={runway}>
              {Array.from({ length: 8 }).map((_, i) => {
                const z = 1 + i * 0.9;
                return (
                  <g key={i}>
                    <circle cx={540 - 220 / z} cy={600 + 200 / z} r={3 + 5 / z} fill="#ffcf8a" />
                    <circle cx={540 + 220 / z} cy={600 + 200 / z} r={3 + 5 / z} fill="#ffcf8a" />
                  </g>
                );
              })}
            </g>
          </svg>
          <Pilot x={310} y={960} buzz={buzz} s={0.95} />
          <Pilot x={770} y={960} buzz={buzz} s={0.95} />
          {buzz ? (
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              {[310, 770].map((cx) => (
                <path key={cx} d={`M${cx + 120} 880 l20 -30 l20 30 l20 -30 l20 30`} stroke={K.red} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 20)} />
              ))}
            </svg>
          ) : null}
          <Label at={T.pilotos + 0.3} x={540} y={1080} color={K.red}>
            BZZZ
          </Label>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 8. Ese avioncito es un favor a los de abajo
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.avioncito - 0.2, 150, 15);
  const down = ease(t, T.favor - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <CityDots horizon={900} lit={down} speed={0.1} />
      <div style={{ transform: `translateY(${(1 - p) * 500}px)` }}>
        <Phone x={540} y={660} s={0.62} lock />
      </div>
      {down > 0 ? (
        <>
          <Sparks at={T.favor} x={540} y={1000} color={SIG} n={14} dist={300} />
          <Label at={T.favor + 0.1} x={540} y={1050} dark>
            GRACIAS
          </Label>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. Sígueme: perfil del canal con la mascota de avatar
const S9: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.activas - 0.1} tTap={T.sigueme + 0.9} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.imagina - 0.25 },
  { C: S3, from: T.tierra - 0.3 },
  { C: S4, from: T.canales - 0.3 },
  { C: S5, from: T.curioso - 0.2 },
  { C: S6, from: A("estados", 0, T.ano - 1) - 0.25 },
  { C: S7, from: T.problema - 0.3 },
  { C: S8, from: T.avioncito - 0.6 },
  { C: S9, from: T.activas - 0.3 },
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

export const AvionReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#0b1033" }}>
      <NightBg />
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
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(160,220,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/avion.wav")} />}
    </AbsoluteFill>
  );
};
