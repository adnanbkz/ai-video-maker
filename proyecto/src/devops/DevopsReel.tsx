// Vídeo: devops-exercises, el repo para preparar la entrevista DevOps (2026-11-04). 30 s, voz Emilio.
// FORMATO NUEVO (pedido por Adnan el 2026-11-04): la mascota sale en los LATERALES (asoma por un borde, cambia de lado
// en cada bloque), escenas que nunca están quietas (cámara que empuja y gira, transiciones de barrido, parallax) e
// imágenes reales (capturas de GitHub, logos de Commons, foto de un CPD). El nombre del repo no sale hasta "Se llama".
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks, Burst, Avatar } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../devops.timing.json";
import envJson from "../devops.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const INK = "#18222F";
const GOLD = "#FFC24B";
const RED = "#FF5A5F";
const GREEN = "#5EE07A";
const YEL = "#FFE94A";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/devops/${f}`);

export const T = {
  devops: A("devops", 0),
  guarda: A("guarda"),
  repo: A("repo", 0),
  entrevista: A("entrevista"),
  problema: A("problema"),
  linux: A("linux"),
  docker: A("docker"),
  k8s: A("kubernetes"),
  nunca: A("nunca"),
  preguntar: A("preguntar"),
  pues: A("pues"),
  num: A("2.600|2600"),
  preguntas: A("preguntas", 0),
  ejercicios: A("ejercicios"),
  estrellasN: A("86.000|86"),
  estrellas: A("estrellas"),
  trae: A("y", 1),
  git: A("git"),
  redes: A("redes"),
  nube: A("nube"),
  terraform: A("terraform"),
  python: A("python"),
  respuesta: A("respuesta"),
  cada: A("cada"),
  llama: A("se"),
  exercises: A("exercises"),
  gratis: A("gratis"),
  comenta: A("comenta"),
  devops2: A("devops", 2),
  paso_: A("paso"),
  enlace: A("enlace"),
  sigueme: A("sigueme"),
};
// cambios de bloque
const B = [0, T.problema - 0.2, T.pues - 0.12, A("y", 2) - 0.12, T.llama - 0.12];

// ---------- fondo vivo: atardecer morado → ámbar, foto de CPD en parallax, bokeh, grano ----------
const BOKEH = Array.from({ length: 26 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 150 + rnd(i + 70) * 1600, r: 14 + rnd(i + 40) * 54, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const blockOf = (t: number) => B.reduce((a, b, i) => (t >= b ? i : a), 0);
const TINTS = ["#6b2fa0", "#a02f55", "#2f6aa0", "#2f8f8a", "#a0662f"];

const LiveBg: React.FC = () => {
  const { t, frame } = useT();
  const b = blockOf(t);
  const tint = TINTS[b];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1b1240 0%, #2f1d5e 30%, #4a2a6e 55%, #8a3f62 80%, #e08a4e 100%)" }}>
      {/* foto real de un centro de datos, muy desenfocada y en movimiento */}
      <Img
        src={ref("w/datacenter.jpg")}
        style={{ position: "absolute", left: -500 + Math.sin(t * 0.25) * 140, top: 260, height: 1500, opacity: 0.22, filter: "blur(9px) saturate(1.3)", transform: `scale(${1.1 + t * 0.012})`, mixBlendMode: "screen" }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${50 + Math.sin(t * 0.6) * 18}% ${40 + Math.cos(t * 0.5) * 10}%, ${tint}77 0%, transparent 60%)`, transition: "none" }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 200, top: 100 + Math.cos(t * 0.3) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}26 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 300 - 600, top: 1500 - 600, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.4) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {/* rayos de luz que barren */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: ((t * 120 + i * 420) % 1800) - 500, top: -300, width: 120, height: 2600, background: "linear-gradient(90deg, transparent, rgba(255,230,200,0.06), transparent)", transform: "rotate(18deg)" }} />
      ))}
      {BOKEH.map((o, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: o.x - o.r + Math.sin(t * 0.4 + o.ph) * 30,
            top: o.y - o.r - ((t * 26 + o.ph * 40) % 260),
            width: o.r * 2,
            height: o.r * 2,
            borderRadius: "50%",
            background: i % 3 ? "radial-gradient(circle, rgba(255,210,150,0.32), transparent 70%)" : `radial-gradient(circle, ${K.teal}55, transparent 70%)`,
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + o.ph),
            filter: "blur(2px)",
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota en los laterales ----------
type G = keyof typeof GEST;
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const SIDE: (1 | -1)[] = [-1, 1, -1, 1, -1]; // -1 = izquierda, 1 = derecha
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.guarda, g: "explain" },
  { at: T.problema, g: "shrug" },
  { at: T.linux, g: "point" },
  { at: T.nunca, g: "shrug" },
  { at: T.pues, g: "explain" },
  { at: T.num, g: "cheer" },
  { at: T.ejercicios, g: "point" },
  { at: T.estrellasN, g: "cheer" },
  { at: T.trae, g: "shrug" },
  { at: T.git, g: "point" },
  { at: T.respuesta, g: "explain" },
  { at: T.llama, g: "cheer" },
  { at: T.comenta, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const LEAN = [T.guarda, T.linux, T.docker, T.k8s, T.num, T.estrellasN, T.git, T.terraform, T.respuesta, T.exercises, T.gratis, T.comenta];

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const s = 0.68;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const b = blockOf(t);
  const side = SIDE[b];
  // salida del lado anterior y entrada por el nuevo
  const tb = B[b];
  const pin = b === 0 ? ease(t, 0.05, 0.45, Easing.out(Easing.back(1.6))) : ease(t, tb + 0.12, 0.4, Easing.out(Easing.back(1.7)));
  const nextB = B[b + 1];
  const pout = nextB !== undefined ? ease(t, nextB - 0.02, 0.14, Easing.in(Easing.cubic)) : 0;
  const lean = LEAN.reduce((a, l) => Math.max(a, t > l - 0.05 && t < l + 0.5 ? Math.sin(((t - l + 0.05) / 0.55) * Math.PI) : 0), 0);
  const hop = [T.num, T.estrellasN, T.exercises].reduce((a, l) => Math.max(a, t > l && t < l + 0.45 ? Math.sin(((t - l) / 0.45) * Math.PI) * 50 : 0), 0);
  const hidden = 1 - pin + pout; // 0 = dentro, 1 = fuera
  const cxIn = side < 0 ? 150 : 930;
  const cx = cxIn + side * (hidden * 520 - lean * 40) + Math.sin(t * 1.7) * 8;
  const base = 1660 - hop;
  const tilt = side * (-9 + Math.sin(t * 2.2) * 2.5) * (1 - hidden) + side * hidden * 18;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 50 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.55, look: [side < 0 ? 0.5 : -0.5, -0.25], dir: side < 0 ? 1 : -1, ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 260, top: base - 60, width: 520, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.5), transparent 70%)", opacity: 1 - hidden }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H, transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, clave en caja turquesa ----------
const KEY = new Set(["devops", "repo", "entrevista", "problema", "linux", "docker", "kubernetes", "2.600", "86.000", "estrellas", "git", "terraform", "python", "respuesta", "exercises", "gratis", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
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
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const p = sp(c[0].start - 0.08, 300, 16);
  return (
    <Abs style={{ top: 262, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: clamp01(p * 2), transform: `scale(${0.8 + 0.2 * p}) rotate(${(i % 2 ? 1 : -1) * 1.5}deg)` }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "").replace(/^(\d+)\.(\d+)$/, "$1.$2");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 900 : 600,
              fontSize: 62,
              letterSpacing: -1,
              color: said ? (key ? INK : CREAM) : "rgba(255,248,236,0.4)",
              padding: key ? "0 14px" : 0,
              borderRadius: 12,
              background: key && said ? K.teal : "transparent",
              boxShadow: key && said ? `0 8px 0 ${INK}, 0 0 30px ${K.teal}88` : "none",
              textShadow: said && !key ? "0 0 30px rgba(255,180,120,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- escenas con barrido lateral y cámara siempre en movimiento ----------
const Seg: React.FC<{ from: number; to: number; dir?: 1 | -1; children: React.ReactNode }> = ({ from, to, dir = 1, children }) => {
  const { t } = useT();
  if (t < from - 0.05 || t > to + 0.25) return null;
  const pin = ease(t, from - 0.05, 0.28, Easing.out(Easing.cubic));
  const pout = ease(t, to - 0.02, 0.22, Easing.in(Easing.cubic));
  const x = (1 - pin) * 1100 * dir - pout * 1100 * dir;
  const blur = (1 - pin) * 18 + pout * 18;
  // cámara: empuja (zoom lento) y deriva
  const k = clamp01((t - from) / Math.max(0.5, to - from));
  const zoom = 1 + 0.07 * k;
  const rot = Math.sin(t * 0.9) * 1.2;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${zoom}) rotate(${rot}deg)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined, transformOrigin: "50% 45%" }}>
      {children}
    </AbsoluteFill>
  );
};

const Float: React.FC<{ x: number; y: number; at: number; children: React.ReactNode; from?: [number, number]; rot?: number; amp?: number; stiff?: number }> = ({ x, y, at, children, from = [0, 300], rot = 0, amp = 10, stiff = 180 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02) return null;
  const p = sp(at, stiff, 13);
  const fl = Math.sin(t * 2 + x * 0.01) * amp;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translate(${(1 - p) * from[0]}px, ${(1 - p) * from[1] + fl}px) rotate(${rot * p + (1 - p) * rot * 3 + Math.sin(t * 1.4 + y) * 2}deg) scale(${0.3 + 0.7 * p})`, opacity: clamp01(p * 3) }}>
      {children}
    </div>
  );
};

const LogoTile: React.FC<{ src: string; size?: number; glow?: string; pad?: number }> = ({ src, size = 200, glow = K.teal, pad = 0.16 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.26, background: "linear-gradient(160deg, #ffffff, #efe9df)", border: `${size * 0.035}px solid ${INK}`, boxShadow: `0 ${size * 0.12}px 0 ${INK}, 0 ${size * 0.2}px ${size * 0.4}px rgba(0,0,0,0.45), 0 0 ${size * 0.5}px ${glow}55`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Img src={src} style={{ width: size * (1 - pad * 2), height: size * (1 - pad * 2), objectFit: "contain" }} />
  </div>
);

const Card: React.FC<{ w: number; h: number; children: React.ReactNode; tiltY?: number; tiltX?: number; style?: React.CSSProperties }> = ({ w, h, children, tiltY = 0, tiltX = 0, style }) => (
  <div style={{ width: w, height: h, borderRadius: 30, overflow: "hidden", border: `7px solid ${INK}`, boxShadow: `0 16px 0 ${INK}, 0 40px 90px rgba(0,0,0,0.55)`, background: "#fff", transform: `perspective(1400px) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`, ...style }}>
    {children}
  </div>
);

const Sticker: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ children, bg = YEL, color = INK, size = 80 }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, background: bg, border: `7px solid ${INK}`, borderRadius: 24, padding: "2px 30px", boxShadow: `0 10px 0 ${INK}, 0 20px 40px rgba(0,0,0,0.4)`, whiteSpace: "nowrap", letterSpacing: 1 }}>{children}</div>
);

const QMark: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = YEL }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: color, border: `${size * 0.06}px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.7, color: INK, boxShadow: `0 ${size * 0.08}px 0 ${INK}` }}>?</div>
);

// tarjeta de repo de GitHub (nombre oculto hasta el bloque 5)
const RepoCard: React.FC<{ reveal?: number; saved?: number }> = ({ reveal = 0, saved = 0 }) => (
  <div style={{ width: 760, borderRadius: 30, background: "#0d1117", border: `7px solid ${INK}`, boxShadow: `0 16px 0 ${INK}, 0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 3px #30363d`, padding: "34px 40px", position: "relative" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ width: 86, height: 86, borderRadius: 43, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={ref("w/github.png")} style={{ width: 74, height: 74 }} />
      </div>
      <div style={{ position: "relative", flex: 1, height: 70 }}>
        <div style={{ position: "absolute", inset: 0, fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#58a6ff", display: "flex", alignItems: "center", filter: `blur(${(1 - reveal) * 16}px)`, opacity: 0.3 + 0.7 * reveal }}>devops-exercises</div>
        {reveal < 0.99 ? <div style={{ position: "absolute", left: 0, top: 12, width: 470 * (1 - reveal), height: 46, borderRadius: 12, background: "repeating-linear-gradient(90deg, #30363d 0 34px, #3d444d 34px 40px)" }} /> : null}
      </div>
    </div>
    <div style={{ display: "flex", gap: 18, marginTop: 30 }}>
      {["Linux", "Docker", "K8s", "AWS"].map((x) => (
        <div key={x} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#58a6ff", background: "#121d2f", borderRadius: 30, padding: "6px 20px" }}>{x}</div>
      ))}
    </div>
    {/* marcador "guardado" */}
    <div style={{ position: "absolute", right: 40, top: -14, width: 70, height: 110 * saved, background: GOLD, border: saved > 0 ? `5px solid ${INK}` : "none", clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)" }} />
  </div>
);

// ---------- BLOQUE 1: gancho ----------
const ORBIT = ["w/tux.png", "w/docker.png", "w/k8s.png", "w/git.png", "w/python.png", "w/terraform.png", "w/ansible.png", "w/prometheus.png"];
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pLogo = sp(0.05, 140, 12);
  const pCard = sp(T.guarda - 0.05, 220, 14);
  const saved = ease(t, T.guarda + 0.25, 0.35, Easing.out(Easing.back(2)));
  const spin = t * 0.9;
  return (
    <>
      {/* órbita de logos alrededor del símbolo DevOps */}
      {ORBIT.map((f, i) => {
        const a = spin + (i / ORBIT.length) * Math.PI * 2;
        const r = 380 * (0.4 + 0.6 * pLogo);
        const x = 540 + Math.cos(a) * r;
        const y = 760 + Math.sin(a) * r * 0.42;
        const depth = (Math.sin(a) + 1) / 2;
        const size = 90 + 70 * depth;
        return (
          <div key={f} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 - (1 - depth) * 40, width: size, height: size, zIndex: depth > 0.5 ? 3 : 1, opacity: clamp01(pLogo * 2) * (0.55 + 0.45 * depth), filter: depth < 0.4 ? "blur(2px)" : undefined }}>
            <LogoTile src={ref(f)} size={size} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 540 - 230, top: 760 - 130 - (1 - pLogo) * 200, width: 460, height: 260, zIndex: 2, transform: `scale(${(0.3 + 0.7 * pLogo) * (1 - 0.35 * clamp01(pCard))}) translateY(${-260 * clamp01(pCard)}px)`, filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.5)) drop-shadow(0 0 40px rgba(20,211,214,0.5))" }}>
        <Img src={ref("devops.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      {t > T.guarda - 0.1 ? (
        <div style={{ position: "absolute", left: 540 - 380, top: 900, zIndex: 5, transform: `translateY(${(1 - pCard) * 900}px) rotate(${(1 - pCard) * 12 - 3}deg) scale(${0.6 + 0.4 * pCard})` }}>
          <RepoCard saved={saved} />
        </div>
      ) : null}
      <Sparks at={T.guarda + 0.3} x={880} y={940} n={14} color={GOLD} dist={260} />
      {t > T.entrevista - 0.05 ? (
        <Float x={560} y={1235} at={T.entrevista - 0.05} from={[0, 200]} rot={-4}>
          <Sticker bg={CREAM} size={58}>ENTREVISTA</Sticker>
        </Float>
      ) : null}
    </>
  );
};

// ---------- BLOQUE 2: el problema ----------
const Problem: React.FC = () => {
  const { t } = useT();
  const items = [
    { at: T.linux, src: "w/tux.png", x: 300, y: 640, r: -10 },
    { at: T.docker, src: "w/docker.png", x: 760, y: 720, r: 8, wide: true },
    { at: T.k8s, src: "w/k8s.png", x: 470, y: 1010, r: -4 },
  ];
  const shuffle = t > T.nunca ? (t - T.nunca) * 3.2 : 0;
  return (
    <>
      {/* gran interrogación giratoria detrás */}
      <div style={{ position: "absolute", left: 540 - 260, top: 760 - 300, width: 520, height: 600, fontFamily: SANS, fontWeight: 900, fontSize: 640, lineHeight: "600px", textAlign: "center", color: "rgba(255,233,74,0.13)", transform: `rotate(${Math.sin(t * 1.6) * 12}deg) scale(${1 + 0.05 * Math.sin(t * 5)})`, WebkitTextStroke: `6px rgba(255,233,74,0.35)` }}>?</div>
      {items.map((it, i) => {
        // tras "Nunca sabes" las tarjetas giran como una ruleta
        const a = shuffle * (1 + i * 0.15) + (i / 3) * Math.PI * 2;
        const ox = shuffle > 0 ? Math.cos(a) * 250 - (it.x - 540) * clamp01(shuffle) : 0;
        const oy = shuffle > 0 ? Math.sin(a) * 200 - (it.y - 800) * clamp01(shuffle) : 0;
        return (
          <Float key={i} x={it.x + ox} y={it.y + oy} at={it.at - 0.08} from={[(i % 2 ? 1 : -1) * 600, -200]} rot={it.r} stiff={240}>
            <div style={{ position: "relative" }}>
              <LogoTile src={ref(it.src)} size={250} pad={it.wide ? 0.08 : 0.16} glow={RED} />
              <div style={{ position: "absolute", right: -40, top: -40 }}>
                <QMark size={100} />
              </div>
            </div>
          </Float>
        );
      })}
      {t > T.nunca ? <Burst at={T.nunca} x={540} y={800} color={YEL} r={460} /> : null}
      {/* bocadillo del entrevistador con preguntas que saltan */}
      {t > T.nunca + 0.1 ? (
        <Float x={560} y={1250} at={T.nunca + 0.1} from={[0, 260]} rot={2}>
          <div style={{ display: "flex", gap: 22 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ transform: `translateY(${Math.sin(t * 9 + k) * 14}px)` }}>
                <QMark size={110} color={k === 1 ? RED : YEL} />
              </div>
            ))}
          </div>
        </Float>
      ) : null}
    </>
  );
};

// ---------- BLOQUE 3: re-gancho (2.600 preguntas y 86.000 estrellas) ----------
const Counter: React.FC<{ at: number; to: number; dur?: number; size: number; color?: string }> = ({ at, to, dur = 0.9, size, color = CREAM }) => {
  const { t } = useT();
  const k = ease(t, at, dur, Easing.out(Easing.cubic));
  const v = Math.round(to * k);
  return <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -4, textShadow: `0 10px 0 ${INK}, 0 0 50px ${GOLD}88`, WebkitTextStroke: `4px ${INK}` }}>{v >= 1000 ? `${Math.floor(v / 1000)}.${String(v % 1000).padStart(3, "0")}` : v}</div>;
};
const ReHook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pList = sp(T.pues, 160, 14);
  const scroll = (t - T.pues) * 420;
  const pStar = sp(T.estrellasN - 0.05, 260, 12);
  const toBack = ease(t, T.estrellasN - 0.1, 0.35);
  return (
    <>
      {/* lista real de preguntas del README pasando a toda velocidad en una tarjeta inclinada */}
      <div style={{ position: "absolute", left: 540 - 380, top: 470, transform: `translateY(${(1 - pList) * 700}px) scale(${1 - 0.25 * toBack})`, opacity: 1 - 0.55 * toBack }}>
        <Card w={760} h={760} tiltY={-14} tiltX={6}>
          <Img src={ref("questions_list.png")} style={{ width: 1100, maxWidth: "none", transform: `translateY(${-(scroll % 4000)}px)` }} />
        </Card>
      </div>
      {t > T.num - 0.1 ? (
        <Float x={700} y={1150} at={T.num - 0.1} from={[0, 300]} rot={-3} amp={6} stiff={260}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - toBack, transform: `scale(${1 - 0.35 * toBack}) translateY(${toBack * 120}px)` }}>
            <Counter at={T.num - 0.05} to={2600} size={190} />
          </div>
        </Float>
      ) : null}
      {t > T.num ? <Burst at={T.num} x={700} y={1150} color={GOLD} r={420} /> : null}
      {t > T.estrellasN - 0.05 ? (
        <>
          <Burst at={T.estrellasN} x={540} y={760} color={YEL} r={520} />
          <Sparks at={T.estrellasN + 0.05} x={540} y={760} n={18} color={YEL} dist={480} />
          <div style={{ position: "absolute", left: 540 - 300, top: 760 - 300, width: 600, height: 600, transform: `scale(${0.2 + 0.8 * pStar}) rotate(${(1 - pStar) * -120 + Math.sin(t * 2) * 6}deg)`, opacity: clamp01(pStar * 3) }}>
            <svg viewBox="0 0 100 100" width={600} height={600} style={{ filter: `drop-shadow(0 14px 0 ${INK}) drop-shadow(0 0 40px ${GOLD})` }}>
              <path d="M50 4 L62 36 L96 37 L69 58 L79 92 L50 72 L21 92 L31 58 L4 37 L38 36 Z" fill={YEL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 255, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 84, color: INK, letterSpacing: -3 }}>86.000</div>
          </div>
          {/* captura real del botón Star de GitHub */}
          <Float x={540} y={1170} at={T.estrellasN + 0.25} from={[0, 260]} rot={3} stiff={220}>
            <div style={{ position: "relative", width: 300, height: 74, borderRadius: 16, overflow: "hidden", border: `5px solid ${INK}`, boxShadow: `0 8px 0 ${INK}, 0 20px 40px rgba(0,0,0,0.45)`, background: "#fff" }}>
              <Img src={ref("github_top.png")} style={{ position: "absolute", width: 2560 * 1.34, maxWidth: "none", left: -2272 * 1.34, top: -376 * 1.34 }} />
            </div>
          </Float>
        </>
      ) : null}
    </>
  );
};

// ---------- BLOQUE 4: qué trae + respuesta debajo ----------
const TOPICS = [
  { at: T.git, src: "w/git.png", x: 280, y: 560, wide: true },
  { at: T.redes, src: "network.png", x: 800, y: 600 },
  { at: T.nube, src: "cloud.png", x: 300, y: 860 },
  { at: T.terraform, src: "w/terraform.png", x: 790, y: 900, wide: true },
  { at: T.python, src: "w/python.png", x: 540, y: 1080 },
];
const Topics: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pGrid = sp(T.trae - 0.1, 150, 14);
  const toQA = ease(t, T.respuesta - 0.45, 0.4, Easing.inOut(Easing.cubic));
  const pQA = sp(T.respuesta - 0.25, 200, 14);
  const open = ease(t, T.respuesta + 0.25, 0.7, Easing.out(Easing.cubic));
  return (
    <>
      {/* rejilla real de temas del README, girando en 3D al fondo */}
      <div style={{ position: "absolute", left: 540 - 400, top: 420, opacity: (0.85 - 0.5 * toQA) * clamp01(pGrid * 2), transform: `translateY(${(1 - pGrid) * 600 - toQA * 200}px) scale(${1 - 0.2 * toQA})` }}>
        <Card w={800} h={900} tiltY={Math.sin(t * 0.8) * 10} tiltX={10}>
          <Img src={ref("topics_grid.png")} style={{ width: 800, transform: `translateY(${-((t - T.trae) * 60) % 300}px)` }} />
        </Card>
      </div>
      {/* los logos saltan de la rejilla hacia la cámara */}
      {TOPICS.map((it, i) => {
        const away = toQA;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - away, transform: `translate(${(it.x - 540) * away * 1.2}px, ${-away * 300}px)` }}>
            <Float x={it.x} y={it.y} at={it.at - 0.06} from={[(540 - it.x) * 0.9, 820 - it.y]} rot={(i % 2 ? 1 : -1) * 7} stiff={260}>
              <LogoTile src={ref(it.src)} size={230} pad={it.wide ? 0.08 : 0.15} />
            </Float>
          </div>
        );
      })}
      {/* pregunta real que se despliega y enseña la respuesta */}
      {t > T.respuesta - 0.3 ? (
        <div style={{ position: "absolute", left: 540 - 420, top: 560, transform: `translateY(${(1 - pQA) * 900}px) rotate(${(1 - pQA) * 10 - 1.5}deg)` }}>
          <div style={{ width: 840, borderRadius: 30, background: "#fff", border: `7px solid ${INK}`, boxShadow: `0 16px 0 ${INK}, 0 40px 90px rgba(0,0,0,0.55)`, overflow: "hidden" }}>
            <div style={{ height: 104, overflow: "hidden", borderBottom: `4px solid ${open > 0.05 ? "#d0d7de" : "transparent"}`, background: "#f6f8fa" }}>
              <Img src={ref("qa_k8s.png")} style={{ width: 1604 * 1.15, maxWidth: "none", marginLeft: 10, marginTop: 20 }} />
            </div>
            <div style={{ height: 470 * open, overflow: "hidden", position: "relative" }}>
              <Img src={ref("qa_k8s.png")} style={{ width: 1604 * 1.15, maxWidth: "none", marginLeft: 10, marginTop: -84 }} />
            </div>
          </div>
          {open > 0.6 ? (
            <Float x={760} y={-10} at={T.respuesta + 0.7} rot={10} stiff={300}>
              <div style={{ width: 130, height: 130, borderRadius: 65, background: GREEN, border: `7px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={70} height={70} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </Float>
          ) : null}
        </div>
      ) : null}
      {t > T.respuesta + 0.7 ? <Sparks at={T.respuesta + 0.7} x={900} y={560} n={12} color={GREEN} dist={240} /> : null}
    </>
  );
};

// ---------- BLOQUE 5: respuesta, CTA y seguir ----------
const Reveal: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pBan = sp(T.exercises - 0.35, 260, 12);
  const pCard = sp(T.llama - 0.05, 200, 14);
  const reveal = ease(t, T.exercises - 0.3, 0.45);
  const toCta = ease(t, T.comenta - 0.2, 0.4, Easing.inOut(Easing.cubic));
  const pCom = sp(T.comenta - 0.05, 200, 14);
  const typedN = Math.max(0, Math.min(6, Math.floor((t - T.devops2 + 0.05) * 16)));
  const plane = ease(t, T.enlace - 0.05, 0.7, Easing.in(Easing.cubic));
  const gone = ease(t, T.sigueme - 0.35, 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-toCta * 60}px) scale(${1 - 0.2 * toCta})`, transformOrigin: "50% 30%" }}>
        {/* la misma tarjeta del gancho, ahora con el nombre visible */}
        <div style={{ position: "absolute", left: 540 - 380, top: 880, opacity: 1 - toCta, transform: `translateY(${(1 - pCard) * 800 + toCta * 300}px) rotate(${(1 - pCard) * -10 + 2}deg)` }}>
          <RepoCard reveal={reveal} saved={1} />
        </div>
        {/* banner real del repo */}
        {t > T.exercises - 0.4 ? (
          <div style={{ position: "absolute", left: 540 - 420, top: 500, transform: `scale(${2.2 - 1.2 * pBan}) rotate(${(1 - pBan) * 8 - 3}deg)`, opacity: clamp01(pBan * 3) }}>
            <Card w={840} h={202} style={{ background: "#000" }}>
              <Img src={ref("devops_exercises.png")} style={{ width: 828, height: 190, objectFit: "contain" }} />
            </Card>
          </div>
        ) : null}
        {t > T.exercises ? <Burst at={T.exercises} x={540} y={600} color={YEL} r={520} /> : null}
        {t > T.gratis - 0.05 ? (
          <Float x={800} y={735} at={T.gratis - 0.05} from={[300, -200]} rot={12} stiff={300}>
            <Sticker bg={GREEN} size={78}>GRATIS</Sticker>
          </Float>
        ) : null}
      </div>
      {/* comentario de Instagram con la palabra clave y DM que sale volando */}
      {t > T.comenta - 0.1 ? (
        <div style={{ position: "absolute", left: 540 - 400 + 40, top: 880, transform: `translateY(${(1 - pCom) * 700}px) rotate(${(1 - pCom) * 8 - 1}deg)` }}>
          <div style={{ width: 800, borderRadius: 34, background: "#fff", border: `7px solid ${INK}`, boxShadow: `0 14px 0 ${INK}, 0 40px 80px rgba(0,0,0,0.5)`, padding: "26px 30px", display: "flex", alignItems: "center", gap: 24 }}>
            <Avatar size={96} color="#c13584" />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#737373" }}>tú · ahora</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: INK, letterSpacing: 1 }}>
                {"DEVOPS".slice(0, typedN)}
                {typedN < 6 && Math.floor(t * 4) % 2 ? <span style={{ color: K.teal }}>|</span> : null}
              </div>
            </div>
            <svg width={64} height={64} viewBox="0 0 24 24" style={{ transform: `scale(${1 + 0.3 * Math.max(0, Math.sin((t - T.paso_) * 12)) * (t > T.paso_ && t < T.paso_ + 0.3 ? 1 : 0)})` }}>
              <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.6 1.2 4.4 2.6h2.4C14 6.2 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z" fill={typedN >= 6 ? RED : "none"} stroke={typedN >= 6 ? RED : "#737373"} strokeWidth={1.8} />
            </svg>
          </div>
          {/* avión de papel: el DM con el enlace */}
          {t > T.enlace - 0.1 ? (
            <div style={{ position: "absolute", left: 620 + plane * 500, top: -60 - plane * 700, transform: `rotate(${-20 - plane * 20}deg) scale(${1 - plane * 0.4})` }}>
              <svg width={150} height={150} viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 6px 0 ${INK})` }}>
                <path d="M2 11 L22 3 L15 21 L11 13 Z" fill={CREAM} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
                <path d="M11 13 L22 3" stroke={INK} strokeWidth={1.4} />
              </svg>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const Phone: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.25) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.78) translateX(90px)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 0.8} top={560} />
    </Abs>
  );
};

const Scenes: React.FC = () => (
  <>
    <Seg from={0} to={B[1]} dir={1}>
      <Hook />
    </Seg>
    <Seg from={B[1]} to={B[2]} dir={-1}>
      <Problem />
    </Seg>
    <Seg from={B[2]} to={B[3]} dir={1}>
      <ReHook />
    </Seg>
    <Seg from={B[3]} to={B[4]} dir={-1}>
      <Topics />
    </Seg>
    <Seg from={B[4]} to={DURATION + 5} dir={1}>
      <Reveal />
      <Phone />
    </Seg>
  </>
);

export const DevopsReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.15), clamp01((DURATION + 0.4 - t) / 0.4));
  const flashes = [...B.slice(1), T.guarda, T.linux, T.docker, T.k8s, T.num, T.estrellasN, T.git, T.terraform, T.respuesta, T.exercises, T.gratis, T.comenta, T.sigueme];
  const flash = flashes.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.08) / 0.16), 0);
  const shakeAt = [T.problema, T.num, T.estrellasN, T.exercises].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 18 : 0;
  const redPulse = t > T.problema && t < T.problema + 0.6 ? 1 - (t - T.problema) / 0.6 : 0;
  return (
    <AbsoluteFill style={{ background: "#1b1240" }}>
      <LiveBg />
      <AbsoluteFill style={{ transform: sh ? `translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : undefined }}>
        <Scenes />
        <SideMascot />
      </AbsoluteFill>
      <TopWords />
      <Abs style={{ top: 1610, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,30,0.6))", pointerEvents: "none" }} />
      {redPulse > 0 ? <AbsoluteFill style={{ boxShadow: `inset 0 0 220px rgba(255,60,80,${0.6 * redPulse})`, pointerEvents: "none" }} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,220,180,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/devops-exercises.wav")} />}
    </AbsoluteFill>
  );
};
