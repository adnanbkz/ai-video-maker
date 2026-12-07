// Vídeo: "Si usas Claude Code, una sola skill puede hackearte" (2026-11-03). NVIDIA SkillSpector como guardián.
// Versión de 30 s con la voz de Gabriel (ElevenLabs) sobre la grabación de Adnan del 2026-10-27.
// Formato "presentador abajo" (plantilla src/tonto/TontoReel.tsx): mascota con máscara explicando abajo,
// 1–3 palabras arriba, ilustración en el centro con logos reales y la captura real del repo.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, norm, useSp, useT, typed, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../skillspector30.timing.json";
import envJson from "../skillspector30.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.3;

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const INK = "#18222F";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/guardian/${f}`);

const T = {
  claude: A("claude"),
  skill: A("skill"),
  hackearte: A("hackearte"),
  instalas: A("instalas"),
  skills: A("skills"),
  repos: A("repos"),
  instagram: A("instagram"),
  quien: A("quien|quién"),
  dentro: A("dentro"),
  estudio: A("estudio"),
  n31: A("31.000"),
  cuatro: A("cuatro"),
  fallos: A("fallos"),
  como: A("como|cómo"),
  codigo: A("codigo|código"),
  skillspector: A("skillspector"),
  nvidia: A("nvidia"),
  gratis: A("gratis"),
  converti: A("converti|convertí"),
  guardian: A("guardian"),
  antes: A("antes"),
  escanea: A("escanea"),
  grave: A("grave"),
  pregunta: A("pregunta"),
  comenta: A("comenta"),
  guardian2: A("guardian", 1),
  prompt: A("prompt"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar, ciudad desenfocada, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const CITY = Array.from({ length: 16 }).map((_, i) => ({ x: i * 72 - 20 + rnd(i) * 20, w: 60 + rnd(i + 5) * 40, h: 160 + rnd(i + 9) * 300 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1a0f3d 0%, #2d1a63 30%, #5a2a78 55%, #a3486e 78%, #e48a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 200 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1450 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.42) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {/* ciudad desenfocada con ventanas cálidas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 740, filter: "blur(5px)", opacity: 0.55 }}>
        {CITY.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x, bottom: 0, width: b.w, height: b.h, background: "#2a1745" }}>
            {Array.from({ length: Math.floor(b.h / 40) }).map((_, j) => (
              <div key={j} style={{ position: "absolute", left: 10 + ((j * 17) % (b.w - 24)), top: 14 + j * 36, width: 10, height: 14, background: rnd(i * 30 + j) > 0.45 ? "#ffcf7a" : "transparent", opacity: 0.8 }} />
            ))}
          </div>
        ))}
      </div>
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

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.hackearte, g: "shrug" },
  { at: T.instalas, g: "explain" },
  { at: T.quien, g: "shrug" },
  { at: T.estudio, g: "explain" },
  { at: T.cuatro, g: "point" },
  { at: T.como, g: "shrug" },
  { at: T.skillspector, g: "cheer" },
  { at: T.converti, g: "explain" },
  { at: T.grave, g: "point" },
  { at: T.comenta, g: "cheer" },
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
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,8,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(["claude", "skill", "hackearte", "instagram", "dentro", "31.000", "cuatro", "fallos", "codigo", "skillspector", "nvidia", "gratis", "guardian", "escanea", "grave", "pregunta", "prompt", "noticiasde.ia"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !/^(Claude|Code|Instagram|SkillSpector|NVIDIA|GUARDIAN|noticiasde)/.test(w.w);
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
        const txt = w.w.startsWith("noticiasde.ia") ? "noticiasde.ia" : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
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
              textShadow: said ? "0 0 30px rgba(255,180,220,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#1a0f3d" : color, background: dark ? CREAM : "rgba(26,12,50,0.8)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; rot?: number }> = ({ at, x, y, children, color = K.red, rot = -9 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 400, width: 800, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(20,5,30,0.6)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};
const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; fit?: "cover" | "contain"; bg?: string; radius?: number; glow?: string; pos?: string }> = ({
  at,
  src,
  x,
  y,
  w,
  h,
  rot = 0,
  fit = "cover",
  bg = "#fff",
  radius = 26,
  glow,
  pos = "center",
}) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 14);
  if (t < at - 0.05) return null;
  const drift = 1 + 0.03 * clamp01((t - at) / 4);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: radius,
        overflow: "hidden",
        background: bg,
        border: "6px solid #fff",
        boxShadow: `0 40px 80px rgba(0,0,0,0.55)${glow ? `, 0 0 60px ${glow}` : ""}`,
        transform: `translateY(${(1 - p) * 220}px) rotate(${rot * p + Math.sin(t * 1.2) * 0.6}deg) scale(${0.75 + 0.25 * p})`,
        opacity: clamp01(p * 2.2),
      }}
    >
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${drift})` }} />
    </div>
  );
};

// Logos reales (PNG con fondo transparente)
const Logo: React.FC<{ f: string; size: number }> = ({ f, size }) => <Img src={ref(f)} style={{ width: size, height: size, objectFit: "contain" }} />;
const LogoCard: React.FC<{ at: number; x: number; y: number; size?: number; rot?: number; children: React.ReactNode; name?: string }> = ({ at, x, y, size = 220, rot = 0, children, name }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 170, 12);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, transform: `translateY(${(1 - p) * 200 + Math.sin(t * 1.6 + x) * 8}px) rotate(${rot * p}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.5), 0 0 50px rgba(255,200,150,0.25)" }}>{children}</div>
      {name ? <div style={{ marginTop: 14, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: CREAM, textShadow: "0 4px 16px rgba(0,0,0,0.7)" }}>{name}</div> : null}
    </div>
  );
};

// Burbuja de chat
const Bubble: React.FC<{ at: number; x: number; y: number; w: number; me?: boolean; bad?: boolean; children: React.ReactNode; size?: number }> = ({ at, x, y, w, me, bad, children, size = 34 }) => (
  <Pop at={at} style={{ left: x, top: y, width: w }}>
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: size,
        color: me ? "#1a0f3d" : CREAM,
        background: me ? CREAM : bad ? "rgba(120,20,50,0.92)" : "rgba(40,24,90,0.92)",
        border: me ? "none" : `3px solid ${bad ? K.red : K.teal}88`,
        borderRadius: me ? "30px 30px 8px 30px" : "30px 30px 30px 8px",
        padding: "18px 26px",
        boxShadow: bad ? `0 0 30px ${K.red}55` : "0 16px 32px rgba(0,0,0,0.4)",
      }}
    >
      {children}
    </div>
  </Pop>
);

// ---------- escenas (zona de la ilustración: y≈420–1120) ----------

// Temblor de pantalla en un golpe
const Shake: React.FC<{ at: number; children: React.ReactNode; amp?: number }> = ({ at, children, amp = 16 }) => {
  const { t } = useT();
  const k = t >= at && t < at + 0.45 ? (1 - (t - at) / 0.45) * amp : 0;
  return <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 90) * k}px, ${Math.cos(t * 77) * k * 0.6}px)` }}>{children}</AbsoluteFill>;
};

const Skull: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 8C27 8 12 24 12 45c0 12 6 21 14 26v13c0 4 3 7 7 7h34c4 0 7-3 7-7V71c8-5 14-14 14-26C88 24 73 8 50 8z" fill={color} />
    <circle cx="34" cy="47" r="10" fill={K.red} />
    <circle cx="66" cy="47" r="10" fill={K.red} />
    <path d="M44 66l6-10 6 10z" fill={K.red} />
    <rect x="38" y="78" width="5" height="10" fill={K.red} />
    <rect x="48" y="78" width="5" height="10" fill={K.red} />
    <rect x="58" y="78" width="5" height="10" fill={K.red} />
  </svg>
);
const Bug: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round">
    <ellipse cx="50" cy="58" rx="20" ry="26" fill={color} />
    <circle cx="50" cy="28" r="11" fill={color} />
    <path d="M30 48 12 40M30 62H10M32 76 16 88M70 48l18-8M70 62h20M68 76l16 12M43 20 36 8M57 20l7-12" />
  </svg>
);

// Tarjeta de archivo "skill" (se pone roja cuando es mala)
const FileCard: React.FC<{ at: number; x: number; y: number; w?: number; name?: string; badAt?: number; icon?: "skull" | "bug"; fromX?: number; rot?: number }> = ({
  at, x, y, w = 230, name = "SKILL.md", badAt, icon = "skull", fromX, rot = 0,
}) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 170, 13);
  const bad = badAt !== undefined && t >= badAt;
  const pb = badAt !== undefined ? sp(badAt, 260, 12) : 0;
  const h = w * 1.25;
  const cx = fromX !== undefined ? fromX + (x - fromX) * p : x;
  const col = bad ? K.red : CREAM;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: y - h / 2, width: w, height: h, transform: `translateY(${fromX !== undefined ? 0 : (1 - p) * 160}px) rotate(${rot + Math.sin(t * 1.4 + x) * 1.2}deg) scale(${(0.7 + 0.3 * p) * (1 + 0.12 * Math.sin(Math.PI * clamp01(pb)))})`, opacity: clamp01(p * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: col, boxShadow: bad ? `0 0 70px ${K.red}aa, 0 30px 60px rgba(0,0,0,0.5)` : "0 30px 60px rgba(0,0,0,0.5)", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, width: w * 0.26, height: w * 0.26, background: bad ? "#c23347" : "#e7dcc6", borderBottomLeftRadius: 16 }} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: w * 0.14, top: h * (0.3 + i * 0.1), width: w * (i % 2 ? 0.5 : 0.68), height: 12, borderRadius: 6, background: bad ? "rgba(255,255,255,0.35)" : "rgba(24,34,47,0.18)", opacity: bad ? 1 - pb * 0.6 : 1 }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: h * 0.08, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: w * 0.12, color: bad ? "#fff" : INK }}>{name}</div>
        {bad ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.2, display: "flex", justifyContent: "center", transform: `scale(${pb})` }}>
            {icon === "skull" ? <Skull size={w * 0.55} /> : <Bug size={w * 0.5} />}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Laptop: React.FC<{ at: number; x: number; y: number; w?: number; children?: React.ReactNode; glow?: string }> = ({ at, x, y, w = 560, children, glow = K.teal }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05) return null;
  const p = sp(at, 150, 14);
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + 40, transform: `translateY(${(1 - p) * 200}px) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: 24, background: "#232a3a", border: "10px solid #3b4458", boxShadow: `0 0 60px ${glow}55, 0 30px 60px rgba(0,0,0,0.5)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, ${glow}33, transparent 70%)` }} />
        {children}
      </div>
      <div style={{ position: "absolute", left: -w * 0.08, top: h - 4, width: w * 1.16, height: 34, borderRadius: "0 0 30px 30px", background: "linear-gradient(#cfd6e4, #8a93a8)" }} />
    </div>
  );
};

// Caja que vuela de A a B
const Fly: React.FC<{ at: number; dur?: number; x0: number; y0: number; x1: number; y1: number; color: string; label?: string }> = ({ at, dur = 0.7, x0, y0, x1, y1, color, label }) => {
  const { t } = useT();
  if (t < at || t > at + dur + 0.05) return null;
  const p = ease(t, at, dur, Easing.inOut(Easing.cubic));
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 160;
  const s = 1 - 0.55 * p;
  return (
    <div style={{ position: "absolute", left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 24, background: color, transform: `scale(${s}) rotate(${p * 200}deg)`, boxShadow: `0 0 30px ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 900, fontSize: 30, color: "#fff" }}>{label}</div>
  );
};

const Pill: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ at, x, y, children, bg = K.green, color = "#08240f", size = 54 }) => (
  <Pop at={at} style={{ left: x - 300, width: 600, top: y - size, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, background: bg, borderRadius: 999, padding: `${size * 0.18}px ${size * 0.6}px`, boxShadow: `0 0 40px ${bg}88, 0 20px 40px rgba(0,0,0,0.45)`, letterSpacing: 2 }}>{children}</div>
  </Pop>
);

const Shield: React.FC<{ size: number; color?: string; check?: number }> = ({ size, color = K.teal, check = 1 }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
    <defs>
      <linearGradient id="shg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} />
        <stop offset="1" stopColor="#0a7f86" />
      </linearGradient>
    </defs>
    <path d="M50 4 92 18v36c0 28-19 48-42 58C27 102 8 82 8 54V18z" fill="url(#shg)" stroke="#fff" strokeWidth="5" />
    <path d="M30 58l14 14 28-30" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="80" strokeDashoffset={80 * (1 - check)} />
  </svg>
);

// ---------- S1: Claude Code + una skill que te hackea ----------
const S1: React.FC = () => {
  const { t } = useT();
  return (
    <Shake at={T.hackearte + 0.05} amp={22}>
      <LogoCard at={0.05} x={300} y={700} size={250} rot={-5} name="Claude Code">
        <Logo f="claude.png" size={170} />
      </LogoCard>
      <FileCard at={T.skill - 0.1} x={770} y={720} w={260} badAt={T.hackearte} rot={5} />
      {t >= T.hackearte ? <Burst at={T.hackearte} x={770} y={720} color={K.red} r={420} /> : null}
      <Sparks at={T.hackearte} x={770} y={720} color={K.red} />
      <Stamp at={T.hackearte + 0.25} x={540} y={1040} rot={-7}>HACKEADO</Stamp>
    </Shake>
  );
};

// ---------- S2: instalas lo que ves en Instagram / GitHub ----------
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.quien, 220, 11);
  const pm = sp(T.dentro - 0.2, 200, 12);
  return (
    <AbsoluteFill>
      <LogoCard at={T.instalas} x={230} y={560} size={190} rot={-6} name="Instagram">
        <Logo f="instagram.png" size={130} />
      </LogoCard>
      <LogoCard at={T.repos - 0.1} x={850} y={560} size={190} rot={6} name="GitHub">
        <Logo f="github.png" size={130} />
      </LogoCard>
      <Laptop at={T.instalas + 0.1} x={540} y={930} w={540} glow={t >= T.quien ? K.amber : K.teal}>
        {t >= T.quien ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: K.amber, transform: `scale(${q})`, textShadow: `0 0 40px ${K.amber}` }}>?</div>
        ) : null}
      </Laptop>
      <Fly at={T.skills} x0={230} y0={560} x1={540} y1={900} color={K.violet} label="skill" />
      <Fly at={T.repos + 0.15} x0={850} y0={560} x1={540} y1={900} color={K.blue} label="repo" />
      <Fly at={T.instagram} x0={230} y0={560} x1={540} y1={900} color={K.violet} label="skill" />
      <Fly at={T.instagram + 0.3} x0={850} y0={560} x1={540} y1={900} color={K.amber} label="repo" />
      {t >= T.dentro - 0.2 ? (
        <Abs style={{ left: 640, top: 760, transform: `rotate(${-20 + Math.sin(t * 3) * 8}deg) scale(${pm})` }}>
          <svg width="220" height="220" viewBox="0 0 100 100">
            <circle cx="40" cy="40" r="28" fill="rgba(127,243,240,0.18)" stroke="#fff" strokeWidth="8" />
            <path d="M61 61 90 90" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
          </svg>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- S3: 31.000 skills, 1 de cada 4 con fallos ----------
const S3: React.FC = () => {
  const { t } = useT();
  const n = Math.round(31132 * ease(t, T.n31 - 0.25, 0.9, Easing.out(Easing.cubic)));
  const sp = useSp();
  const pc = sp(T.estudio, 170, 14);
  return (
    <Shake at={T.fallos} amp={14}>
      <Abs style={{ left: 0, right: 0, top: 480, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.7 + 0.3 * pc})`, opacity: clamp01(pc * 2) }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: CREAM, textShadow: `0 0 50px ${K.teal}88, 0 10px 30px rgba(0,0,0,0.6)`, letterSpacing: 2 }}>{n.toLocaleString("es-ES").replace(/\s/g, ".")}</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: K.tealSoft, marginTop: -10, letterSpacing: 6 }}>SKILLS REVISADAS</div>
      </Abs>
      {[0, 1, 2, 3].map((i) => (
        <FileCard key={i} at={T.n31 + 0.25 + i * 0.12} x={180 + i * 240} y={960} w={190} name={`skill_${i + 1}`} badAt={i === 2 ? T.cuatro : undefined} icon="bug" rot={(i - 1.5) * 3} />
      ))}
      <Sparks at={T.cuatro} x={660} y={960} color={K.red} dist={300} />
      <Pill at={T.fallos} x={660} y={815} bg={K.red} color="#fff" size={44}>1 de 4</Pill>
    </Shake>
  );
};

// ---------- S4: sin leer código → SkillSpector de NVIDIA, gratis ----------
const CODE = ["const x=atob('aHR0cH…')", "fetch(u,{body:env})", "eval(Buffer.from(p))", "require('child_process')", "curl -s http://… | sh", "fs.readFileSync('~/.ssh')", "process.env.API_KEY", "new Function(z)()"];
const S4: React.FC = () => {
  const { t } = useT();
  const show = t < T.skillspector + 0.1;
  const fade = 1 - ease(t, T.skillspector - 0.2, 0.3);
  const pq = useSp()(T.codigo, 220, 11);
  return (
    <AbsoluteFill>
      {show ? (
        <Abs style={{ left: 120, top: 470, width: 840, height: 580, borderRadius: 28, background: "rgba(12,16,28,0.9)", border: `3px solid ${K.violet}66`, overflow: "hidden", opacity: fade * clamp01((t - T.como + 0.2) / 0.3), boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", left: 40, top: 30 - ((t - T.como) * 160) % 400, filter: "blur(1.5px)" }}>
            {Array.from({ length: 30 }).map((_, i) => (
              <div key={i} style={{ fontFamily: MONO, fontSize: 32, lineHeight: "50px", color: i % 3 ? "#9fb0d0" : K.violet, whiteSpace: "nowrap" }}>{CODE[i % CODE.length]}</div>
            ))}
          </div>
          {t >= T.codigo ? (
            <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 220, color: K.amber, transform: `scale(${pq})`, textShadow: `0 0 40px ${K.amber}` }}>?</div>
            </AbsoluteFill>
          ) : null}
        </Abs>
      ) : null}
      <Photo at={T.skillspector} src={ref("repo_top.png")} x={540} y={690} w={900} h={500} rot={-2} bg="#0d1117" glow={`${K.green}66`} pos="top left" />
      <LogoCard at={T.nvidia - 0.05} x={250} y={1030} size={170} rot={-6}>
        <Logo f="nvidia.png" size={120} />
      </LogoCard>
      <Pill at={T.gratis} x={720} y={1060} size={60}>GRATIS</Pill>
      <Sparks at={T.gratis} x={720} y={1030} color={K.green} dist={300} />
    </AbsoluteFill>
  );
};

// ---------- S5: el guardián escanea antes de instalar y te pregunta ----------
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ps = sp(T.converti - 0.1, 160, 12);
  const scan = t >= T.escanea && t < T.grave + 0.2 ? ((t - T.escanea) / 0.65) % 1 : -1;
  const pq = sp(T.pregunta, 200, 13);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 120, top: 520, transform: `scale(${ps * 0.9}) rotate(${Math.sin(t * 2) * 3}deg)`, transformOrigin: "50% 50%", filter: `drop-shadow(0 0 40px ${K.teal})` }}>
        <Shield size={260} check={ease(t, T.guardian, 0.5)} />
      </Abs>
      <Label at={T.guardian} x={250} y={880}>guardián</Label>
      <FileCard at={T.antes - 0.1} x={760} y={720} w={260} fromX={1300} badAt={T.grave} icon="bug" name="skill nueva" />
      {scan >= 0 ? (
        <Abs style={{ left: 600, width: 320, top: 545 + scan * 340, height: 12, borderRadius: 6, background: K.tealSoft, boxShadow: `0 0 40px ${K.teal}, 0 0 90px ${K.teal}` }} />
      ) : null}
      <Burst at={T.grave} x={760} y={720} color={K.red} r={300} />
      {t >= T.pregunta ? (
        <Abs style={{ left: 190, width: 700, top: 940, transform: `scale(${pq})`, opacity: clamp01(pq * 2) }}>
          <div style={{ background: CREAM, borderRadius: 30, padding: "28px 30px", boxShadow: "0 30px 60px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: INK }}>¿Instalar?</div>
            <div style={{ display: "flex", gap: 30 }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", background: "#9aa3b2", borderRadius: 18, padding: "10px 46px" }}>Sí</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", background: K.red, borderRadius: 18, padding: "10px 46px", boxShadow: `0 0 ${20 + 14 * Math.sin(t * 8)}px ${K.red}` }}>No</div>
            </div>
          </div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- S6: comenta GUARDIAN y te paso el prompt ----------
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pp = ease(t, T.prompt - 0.05, 0.5, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Pop at={T.comenta + 0.05} style={{ left: 110, width: 860, top: 500 }}>
        <div style={{ background: "#fff", borderRadius: 30, padding: "26px 30px", display: "flex", alignItems: "center", gap: 24, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: "linear-gradient(135deg,#FEDA75,#FA7E1E,#D62976,#962FBF)", flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#666" }}>tú · ahora</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: INK, letterSpacing: 2 }}>{typed("GUARDIAN", t, T.guardian2 - 0.1, 16)}</div>
          </div>
          <Logo f="instagram.png" size={70} />
        </div>
      </Pop>
      {t >= T.prompt - 0.6 ? (
        <Abs style={{ left: 300, top: 760, width: 480, transform: `scale(${sp(T.prompt - 0.6, 170, 13)})` }}>
          <div style={{ background: "linear-gradient(135deg,#7b5cff,#d62976)", borderRadius: 30, padding: "30px 30px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <svg width="90" height="90" viewBox="0 0 100 100" style={{ transform: `translate(${pp * 40}px, ${-pp * 30}px) rotate(${-pp * 10}deg)` }}>
              <path d="M8 46 92 10 66 90 48 56z" fill="#fff" />
              <path d="M48 56 92 10" stroke="#7b5cff" strokeWidth="5" />
            </svg>
            <div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 46, color: "#fff" }}>prompt.md</div>
          </div>
        </Abs>
      ) : null}
      <Sparks at={T.prompt + 0.2} x={540} y={830} color={K.amber} dist={320} />
    </AbsoluteFill>
  );
};

// ---------- S7: sígueme ----------
const S7: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme + 0.05} tTap={T.sigueme + 1.0} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.instalas - 0.3 },
  { C: S3, from: T.estudio - 0.3 },
  { C: S4, from: T.como - 0.25 },
  { C: S5, from: T.converti - 0.3 },
  { C: S6, from: T.comenta - 0.3 },
  { C: S7, from: T.sigueme - 0.05 },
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

export const GuardianReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#1a0f3d" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,40,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,210,180,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/skillspector30.wav")} />
    </AbsoluteFill>
  );
};
