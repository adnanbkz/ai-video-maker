// Kit del "Estilo 2" (motion graphics limpios, DOM + spring de Remotion), sacado de src/opencode/OpenCodeReel.tsx
// para reutilizarlo en los vídeos siguientes. Primer uso: src/iphone/ (iPhone localizable apagado, 2026-10-26).
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";

export type Word = { w: string; start: number; end: number };
export type Timing = { duration: number; placeholder?: boolean; words: Word[] };

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");

// A(palabra, n): inicio de la n-ésima vez (desde 0) que se dice `palabra`.
// Por orden y no por segundos, para que las escenas aguanten el cambio de los tiempos provisionales a la voz real.
// Admite alternativas: A("veinticuatro|24") por si la transcripción escribe el número en cifras.
export const makeA = (words: Word[]) => (word: string, n = 0) => {
  const alts = word.split("|").map(norm);
  const hits = words.filter((x) => alts.includes(norm(x.w)));
  const w = hits[n];
  if (!w) throw new Error(`Palabra no encontrada: ${word} (#${n})`);
  return w.start;
};

// ---------- estilo ----------
export const K = {
  bg: "#06070B",
  panel: "rgba(20,24,34,0.78)",
  line: "rgba(255,255,255,0.10)",
  text: "#F4F6FA",
  dim: "rgba(244,246,250,0.55)",
  teal: "#14D3D6",
  tealSoft: "#7FF3F0",
  violet: "#8B7CFF",
  green: "#3DDC84",
  amber: "#FFB547",
  gold: "#E8B44A",
  red: "#FF5C6C",
  blue: "#2F7BFF",
};
export const SANS = "Inter, sans-serif";
export const MONO = "'JetBrains Mono', monospace";

// ---------- tiempo ----------
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: frame / fps, frame, fps };
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (t: number, t0: number, dur: number, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [t0, t0 + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const useSp = () => {
  const { frame, fps } = useT();
  return (t0: number, stiff = 170, damping = 14) =>
    spring({ frame: frame - Math.round(t0 * fps), fps, config: { stiffness: stiff, damping, mass: 0.7 } });
};
export const typed = (s: string, t: number, t0: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));

// ---------- piezas comunes ----------
export const Abs: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", ...style }}>{children}</div>
);

// Entrada con muelle: sube, escala y se enfoca
export const In: React.FC<{ at: number; children: React.ReactNode; y?: number; x?: number; s0?: number; style?: React.CSSProperties }> = ({
  at,
  children,
  y = 60,
  x = 0,
  s0 = 0.85,
  style,
}) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at);
  const o = ease(t, at, 0.18);
  return (
    <div
      style={{
        opacity: o,
        transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) scale(${s0 + (1 - s0) * p})`,
        filter: o < 0.99 ? `blur(${(1 - o) * 10}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Cursor: React.FC<{ color?: string; h?: number; w?: number }> = ({ color = K.teal, h = 40, w = 18 }) => {
  const { t } = useT();
  return <span style={{ display: "inline-block", width: w, height: h, background: color, marginLeft: 6, verticalAlign: "middle", opacity: Math.floor(t * 2.2) % 2 ? 0.15 : 1, borderRadius: 3 }} />;
};

export const Window: React.FC<{ title?: string; w: number; h?: number; children: React.ReactNode; accent?: string; style?: React.CSSProperties }> = ({
  title,
  w,
  h,
  children,
  accent = K.teal,
  style,
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 28,
      background: "linear-gradient(180deg, rgba(28,33,46,0.92), rgba(12,14,20,0.94))",
      border: `1.5px solid ${K.line}`,
      boxShadow: `0 40px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.03) inset, 0 0 80px ${accent}22`,
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: `1px solid ${K.line}` }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
      ))}
      <div style={{ marginLeft: 16, fontFamily: MONO, fontSize: 24, color: K.dim, fontWeight: 500 }}>{title}</div>
    </div>
    <div style={{ padding: "26px 34px" }}>{children}</div>
  </div>
);

export const Pill: React.FC<{ children: React.ReactNode; color?: string; size?: number; solid?: boolean }> = ({ children, color = K.teal, size = 30, solid }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: `${size * 0.42}px ${size * 0.9}px`,
      borderRadius: 999,
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: size * 0.06,
      textTransform: "uppercase",
      color: solid ? K.bg : color,
      background: solid ? color : `${color}1A`,
      border: `2px solid ${color}66`,
      boxShadow: `0 0 40px ${color}33`,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

// Etiqueta técnica pequeña con línea guía (como en los despieces)
export const Tag: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = K.text, size = 24 }) => (
  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: size * 0.12, color, textTransform: "uppercase", whiteSpace: "nowrap", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
    {children}
  </div>
);

// Ráfaga de anillo (para golpes)
export const Burst: React.FC<{ at: number; x: number; y: number; color?: string; r?: number }> = ({ at, x, y, color = K.teal, r = 380 }) => {
  const { t } = useT();
  const p = ease(t, at, 0.7);
  if (t < at || p >= 1) return null;
  const R = 40 + r * p;
  return (
    <div
      style={{
        position: "absolute",
        left: x - R,
        top: y - R,
        width: R * 2,
        height: R * 2,
        borderRadius: "50%",
        border: `${10 * (1 - p) + 1}px solid ${color}`,
        opacity: 1 - p,
        boxShadow: `0 0 60px ${color}`,
      }}
    />
  );
};

// Chispas que salen del centro
export const Sparks: React.FC<{ at: number; x: number; y: number; n?: number; color?: string; dist?: number }> = ({ at, x, y, n = 14, color = K.teal, dist = 420 }) => {
  const { t } = useT();
  const p = ease(t, at, 0.9);
  if (t < at || p >= 1) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i * 0.37;
        const d = dist * p * (0.6 + ((i * 53) % 10) / 25);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * d - 5,
              top: y + Math.sin(a) * d - 5,
              width: 10,
              height: 10,
              borderRadius: 5,
              background: i % 3 ? color : K.text,
              opacity: 1 - p,
              boxShadow: `0 0 18px ${color}`,
            }}
          />
        );
      })}
    </>
  );
};

// Ondas de radio que salen de un punto (señal Bluetooth)
export const Waves: React.FC<{ x: number; y: number; from: number; color?: string; r?: number; n?: number; speed?: number; until?: number }> = ({
  x,
  y,
  from,
  color = K.teal,
  r = 300,
  n = 3,
  speed = 0.8,
  until = 1e9,
}) => {
  const { t } = useT();
  if (t < from || t > until) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const q = ((t - from) * speed + i / n) % 1;
        const R = 20 + r * q;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x - R, top: y - R, width: R * 2, height: R * 2, borderRadius: "50%", border: `4px solid ${color}`, opacity: 0.7 * (1 - q) * clamp01((t - from) * 3) }}
          />
        );
      })}
    </>
  );
};

// ---------- fondo persistente: casi negro, halos y rejilla ----------
export const Background: React.FC<{ tint?: string }> = ({ tint = K.teal }) => {
  const { t } = useT();
  const gy = (t * 40) % 80;
  return (
    <AbsoluteFill style={{ background: K.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 700 + Math.sin(t * 0.4) * 160,
          top: 380 + Math.cos(t * 0.3) * 120,
          width: 1400,
          height: 1400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tint}2A 0%, transparent 60%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540 - 600 + Math.cos(t * 0.35) * 220,
          top: 900 + Math.sin(t * 0.45) * 160,
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${K.violet}24 0%, transparent 60%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -540,
          right: -540,
          top: 1150,
          height: 1400,
          transform: "perspective(700px) rotateX(62deg)",
          transformOrigin: "top center",
          backgroundImage: `linear-gradient(${tint}22 2px, transparent 2px), linear-gradient(90deg, ${tint}22 2px, transparent 2px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `0 ${gy}px`,
          maskImage: "linear-gradient(180deg, rgba(0,0,0,0.9), transparent 70%)",
          WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.9), transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)",
          backgroundSize: "54px 54px",
          maskImage: "radial-gradient(circle at 50% 40%, black, transparent 80%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 40%, black, transparent 80%)",
        }}
      />
    </AbsoluteFill>
  );
};

// Título de palabras que entran una a una al ritmo de la voz
export const TitleWords: React.FC<{ items: { w: string; at: number; color?: string }[]; size: number; top: number }> = ({ items, size, top }) => (
  <Abs style={{ top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.28, rowGap: 0 }}>
    {items.map((it, i) => (
      <In key={i} at={it.at - 0.06} y={size * 0.5}>
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.08,
            letterSpacing: -size * 0.03,
            color: it.color ?? K.text,
            textShadow: it.color ? `0 0 50px ${it.color}88` : "0 8px 40px rgba(0,0,0,0.5)",
          }}
        >
          {it.w}
        </span>
      </In>
    ))}
  </Abs>
);

// Avatar redondo; con `mascot` es la foto de perfil del canal (mascota sobre fondo pastel)
export const Avatar: React.FC<{ size: number; mascot?: boolean; color?: string }> = ({ size, mascot, color = K.violet }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: mascot ? "radial-gradient(circle at 40% 35%, #FFF4D8, #FFD9B8 70%)" : `linear-gradient(135deg, ${color}, ${K.teal})`,
      overflow: "hidden",
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: mascot ? `0 0 0 ${size * 0.05}px ${K.bg}, 0 0 0 ${size * 0.09}px ${K.teal}` : undefined,
    }}
  >
    {mascot ? <Img src={staticFile("mascota/mascota_transparente.png")} style={{ width: size * 1.05, height: size * 1.05, marginTop: size * 0.12 }} /> : null}
  </div>
);

// Móvil con el perfil del canal y el botón Seguir que se pulsa en `tTap`
export const FollowPhone: React.FC<{ tIn: number; tTap: number; top?: number }> = ({ tIn, tTap, top = 540 }) => {
  const { t } = useT();
  const sp = useSp();
  const following = t >= tTap;
  const pPhone = sp(tIn, 150, 15);
  const tapP = ease(t, tTap - 0.25, 0.25);
  return (
    <Abs style={{ top, left: 540 - 300, transform: `translateY(${(1 - pPhone) * 500}px) scale(0.94)`, transformOrigin: "top center" }}>
      <div style={{ width: 600, height: 1000, borderRadius: 80, background: "#0D0F14", border: "14px solid #22262F", boxShadow: `0 60px 160px rgba(0,0,0,0.7), 0 0 100px ${K.teal}22`, padding: "70px 40px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <Avatar size={170} mascot />
          <div style={{ display: "flex", gap: 30, fontFamily: SANS, color: K.text, textAlign: "center" }}>
            {[
              ["Reels", "IA"],
              ["Noticias", "a diario"],
            ].map(([a, b]) => (
              <div key={a}>
                <div style={{ fontWeight: 900, fontSize: 32 }}>{a}</div>
                <div style={{ fontWeight: 500, fontSize: 24, color: K.dim }}>{b}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.text, marginTop: 34 }}>noticiasde.ia</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: K.dim, marginTop: 8, lineHeight: 1.4 }}>Noticias de IA y tecnología, explicadas en un minuto.</div>
        <div style={{ position: "relative", marginTop: 40 }}>
          <div
            style={{
              height: 92,
              borderRadius: 22,
              background: following ? "rgba(255,255,255,0.12)" : K.blue,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 36,
              color: K.text,
              transform: `scale(${t > tTap - 0.08 && t < tTap + 0.12 ? 0.94 : 1})`,
            }}
          >
            {following ? "Siguiendo" : "Seguir"}
          </div>
          <Burst at={tTap} x={260} y={46} r={260} color={K.blue} />
          <div
            style={{
              position: "absolute",
              left: 300 + (1 - tapP) * 180,
              top: 50 + (1 - tapP) * 260,
              width: 70,
              height: 70,
              borderRadius: 35,
              background: "rgba(255,255,255,0.85)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
              opacity: t > tTap - 0.3 && t < tTap + 0.6 ? 1 : 0,
              transform: `scale(${t > tTap - 0.05 && t < tTap + 0.15 ? 0.8 : 1})`,
            }}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 44 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ height: 160, borderRadius: 10, background: `linear-gradient(160deg, ${[K.teal, K.violet, K.amber][i % 3]}55, #151821)` }} />
          ))}
        </div>
      </div>
    </Abs>
  );
};

// ---------- subtítulos: frases cortas, palabra actual en una píldora turquesa ----------
const makeChunks = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 18 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};

export const Captions: React.FC<{ words: Word[]; top?: number }> = ({ words, top = 1330 }) => {
  const chunks = React.useMemo(() => makeChunks(words), [words]);
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 260, 16);
  return (
    <Abs style={{ top, left: 40, right: 40, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 18, transform: `scale(${0.9 + 0.1 * p})`, opacity: clamp01(p * 3) }}>
        {c.map((w, k) => {
          const active = t >= w.start && t < (c[k + 1]?.start ?? w.end + 0.5);
          const txt = w.w.replace(/^[¿¡]/, "").replace(/[?!,.:…]+$/, "");
          return (
            <span
              key={k}
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 70,
                letterSpacing: -1,
                color: active ? K.bg : K.text,
                background: active ? K.teal : "transparent",
                padding: "4px 18px",
                borderRadius: 18,
                textShadow: active ? "none" : "0 4px 24px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)",
                boxShadow: active ? `0 0 40px ${K.teal}88` : "none",
                whiteSpace: "nowrap",
              }}
            >
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

// ---------- montaje de escenas con transición (zoom + desenfoque, 0,3 s) ----------
export type Scene = { C: React.FC; from: number; caps?: boolean };
const TR = 0.3;

const SceneLayer: React.FC<{ s: Scene; next?: Scene; duration: number }> = ({ s, next, duration }) => {
  const { t } = useT();
  const end = next ? next.from : duration + 10;
  if (t < s.from || t > end + TR) return null;
  const pin = ease(t, s.from, 0.35);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const push = 1 + 0.025 * clamp01((t - s.from) / 4); // empuje lento de cámara
  const first = s.from === 0;
  const scale = (first ? 1 : 1.08 - 0.08 * pin) * push * (1 + 0.1 * pout);
  const opacity = (first ? 1 : pin) * (1 - pout);
  const blur = (first ? 0 : (1 - pin) * 14) + pout * 16;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const MotionReel: React.FC<{ scenes: Scene[]; timing: Timing; audio?: React.ReactNode; tint?: string }> = ({ scenes, timing, audio, tint }) => {
  const { t } = useT();
  const idx = scenes.reduce((a, s, i) => (t >= s.from ? i : a), 0);
  const caps = scenes[idx].caps !== false;
  const fade = Math.min(clamp01(t / 0.2), clamp01((timing.duration + 0.45 - t) / 0.45));
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Background tint={tint} />
      {scenes.map((s, i) => (
        <SceneLayer key={i} s={s} next={scenes[i + 1]} duration={timing.duration} />
      ))}
      {caps ? <Captions words={timing.words} /> : null}
      <Abs style={{ top: 250, left: 70, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: K.teal, boxShadow: `0 0 16px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(244,246,250,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : audio}
    </AbsoluteFill>
  );
};
