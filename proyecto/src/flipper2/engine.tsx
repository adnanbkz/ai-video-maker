// Motor compartido de los dos reels "¿Para qué sirve de verdad el Flipper Zero / One?" (2026-11-08).
// 2D (DOM + SVG + mascota en canvas), estilo "firewall": pantalla fija arriba que evoluciona, tarjetas de detalle
// que se abren y se cierran cada 2–3 s en la zona contraria a la mascota, fondos que cambian por bloque.
// Zonas fijas para que NADA se solape (regla 12):
//   arriba  y 260–720  pantalla principal (TOP)
//   detalle y 760–1290 ancho 700, a la derecha (x=360) si la mascota está a la izquierda y al revés (x=20)
//   subtítulos y 1325–1425 sobre la zona de detalle
//   mascota  y ~990–1620 en su lateral (x<330 o x>750)
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Word, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";

export { Abs, SANS, MONO, clamp01, ease, norm, useSp, useT, Img, staticFile, Easing };
export const PIX = "Silkscreen, monospace";
export const MONT = "Montserrat, sans-serif";
export const ORANGE = "#FF8200";
export const ORANGE2 = "#FFA43A";
export const INK = "#141A22";
export const CREAM = "#FFF6E8";
export const RED = "#FF4D4F";
export const GREEN = "#38D97A";
export const YEL = "#FFD84A";
export const TEAL = "#14D3D6";
export const ref = (f: string) => staticFile(`refs/flipper2/${f}`);
export const ref1 = (f: string) => staticFile(`refs/flipper/${f}`);
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export { makeAnchor } from "./anchor";
const __unused = (words: Word[]) => (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

// ---------- geometría ----------
export type Side = "L" | "R";
export const DTOP = 760;
export const DW = 700;
export const DH = 530;
export const detailXFor = (s: Side) => (s === "L" ? 360 : 20);
export const useDetailX = (sides: { at: number; side: Side }[]) => {
  const { t } = useT();
  let x = detailXFor(sides[0].side);
  sides.forEach((s, i) => {
    if (i === 0) return;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (detailXFor(s.side) - x) * p;
  });
  return x;
};

// ---------- aparición / desaparición ----------
export type Enter = "spring" | "zoom" | "left" | "right" | "up" | "drop";
export const useShow = (from: number, to: number, enter: Enter = "spring") => {
  const { t } = useT();
  const sp = useSp();
  const pin = sp(from, enter === "drop" ? 260 : 200, enter === "drop" ? 11 : 15);
  const pout = ease(t, to - 0.18, 0.18, Easing.in(Easing.cubic));
  const vis = t >= from - 0.02 && t < to;
  let tr = "";
  if (enter === "spring") tr = `scale(${0.6 + 0.4 * pin}) translateY(${(1 - pin) * 60}px)`;
  if (enter === "zoom") tr = `scale(${0.2 + 0.8 * pin}) rotate(${(1 - pin) * -8}deg)`;
  if (enter === "left") tr = `translateX(${(1 - pin) * -900}px) rotate(${(1 - pin) * -6}deg)`;
  if (enter === "right") tr = `translateX(${(1 - pin) * 900}px) rotate(${(1 - pin) * 6}deg)`;
  if (enter === "up") tr = `translateY(${(1 - pin) * 500}px)`;
  if (enter === "drop") tr = `translateY(${(1 - pin) * -500}px) scale(${0.9 + 0.1 * pin})`;
  tr += ` scale(${1 - pout * 0.35})`;
  return { vis, tr, op: clamp01(pin * 3) * (1 - pout), pin, pout };
};

// Ventana con barra de título (el "skin" lo decide cada reel)
export type Skin = { bar: string; barText: string; body: string; border: string; font: string; radius: number; shadow: string };
export const Win: React.FC<{ skin: Skin; title?: string; w: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties; bodyBg?: string }> = ({ skin, title, w, h, children, style, bodyBg }) => (
  <div style={{ width: w, height: h, borderRadius: skin.radius, overflow: "hidden", border: `5px solid ${skin.border}`, background: bodyBg ?? skin.body, boxShadow: skin.shadow, display: "flex", flexDirection: "column", boxSizing: "border-box", ...style }}>
    {title !== undefined ? (
      <div style={{ height: 52, flex: "0 0 52px", background: skin.bar, display: "flex", alignItems: "center", gap: 10, padding: "0 16px", fontFamily: skin.font, fontWeight: 700, fontSize: 26, color: skin.barText, letterSpacing: 1 }}>
        <div style={{ display: "flex", gap: 7 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: skin.barText, opacity: 0.35 + i * 0.2 }} />
          ))}
        </div>
        <span style={{ marginLeft: 6, whiteSpace: "nowrap" }}>{title}</span>
      </div>
    ) : null}
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
  </div>
);

// Tarjeta en la zona de detalle (se desplaza con la mascota)
export const Card: React.FC<{
  from: number; to: number; sides: { at: number; side: Side }[]; skin: Skin; title?: string;
  x?: number; y?: number; w?: number; h?: number; rot?: number; enter?: Enter; children?: React.ReactNode; bodyBg?: string;
}> = ({ from, to, sides, skin, title, x = 0, y = 0, w = DW, h = DH, rot = 0, enter = "spring", children, bodyBg }) => {
  const { t } = useT();
  const dx = useDetailX(sides);
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  const float = Math.sin(t * 1.6 + from) * 6;
  return (
    <Abs style={{ left: dx + x, top: DTOP + y + float, opacity: s.op, transform: `${s.tr} rotate(${rot + Math.sin(t * 1.1 + from) * 0.6}deg)`, transformOrigin: "50% 50%" }}>
      <Win skin={skin} title={title} w={w} h={h} bodyBg={bodyBg}>
        {children}
      </Win>
    </Abs>
  );
};

// Foto real que llena su contenedor con un leve zoom (Ken Burns)
export const Photo: React.FC<{ src: string; from: number; fit?: "cover" | "contain"; pos?: string; zoom?: number; style?: React.CSSProperties }> = ({ src, from, fit = "cover", pos = "50% 50%", zoom = 0.08, style }) => {
  const { t } = useT();
  const k = 1 + zoom * clamp01((t - from) / 4);
  return <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${k})`, ...style }} />;
};

// Sello (NO / OK) que cae con golpe
export const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; size?: number; rot?: number }> = ({ at, text, color = RED, x, y, size = 70, rot = -12 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 320, 12);
  return (
    <Abs style={{ left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 16, padding: "0 22px", background: "rgba(255,255,255,0.88)", whiteSpace: "nowrap", letterSpacing: 2 }}>{text}</div>
    </Abs>
  );
};

// Cruz roja dibujada encima de algo
export const Cross: React.FC<{ at: number; size: number; x: number; y: number }> = ({ at, size, x, y }) => {
  const { t } = useT();
  const p1 = ease(t, at, 0.15);
  const p2 = ease(t, at + 0.12, 0.15);
  if (t < at) return null;
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}>
      <line x1={10} y1={10} x2={10 + (size - 20) * p1} y2={10 + (size - 20) * p1} stroke={RED} strokeWidth={size * 0.1} strokeLinecap="round" />
      <line x1={size - 10} y1={10} x2={size - 10 - (size - 20) * p2} y2={10 + (size - 20) * p2} stroke={RED} strokeWidth={size * 0.1} strokeLinecap="round" />
    </svg>
  );
};

export const Check: React.FC<{ at: number; size: number; x: number; y: number }> = ({ at, size, x, y }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 12);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: GREEN, border: "5px solid #fff", transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.35)" }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
        <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// Ondas de señal que salen de un punto
export const Waves: React.FC<{ x: number; y: number; from: number; to?: number; color?: string; r?: number; dir?: number }> = ({ x, y, from, to = 999, color = ORANGE, r = 160, dir }) => {
  const { t } = useT();
  if (t < from || t > to) return null;
  return (
    <svg width={r * 2} height={r * 2} style={{ position: "absolute", left: x - r, top: y - r, overflow: "visible" }}>
      {[0, 1, 2].map((i) => {
        const p = ((t - from) * 0.9 + i / 3) % 1;
        const rr = 20 + p * (r - 20);
        if (dir === undefined) return <circle key={i} cx={r} cy={r} r={rr} fill="none" stroke={color} strokeWidth={8} opacity={1 - p} />;
        const a0 = dir - 0.6;
        const a1 = dir + 0.6;
        return (
          <path key={i} d={`M ${r + Math.cos(a0) * rr} ${r + Math.sin(a0) * rr} A ${rr} ${rr} 0 0 1 ${r + Math.cos(a1) * rr} ${r + Math.sin(a1) * rr}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - p} />
        );
      })}
    </svg>
  );
};

// Comentario de Instagram (pop-up sobrio, aspecto nativo)
export const IGComment: React.FC<{ at: number; user: string; text: string; hue: number; w?: number }> = ({ at, user, text, hue, w = 640 }) => {
  const sp = useSp();
  const { t } = useT();
  if (t < at) return null;
  const p = sp(at, 220, 16);
  return (
    <div style={{ width: w, display: "flex", gap: 16, alignItems: "flex-start", background: "#fff", borderRadius: 22, padding: "16px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.25)", transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + 0.1 * p})`, opacity: clamp01(p * 2), marginBottom: 14, boxSizing: "border-box" }}>
      <div style={{ width: 58, height: 58, flex: "0 0 58px", borderRadius: 29, background: `linear-gradient(135deg, hsl(${hue},70%,60%), hsl(${hue + 50},70%,45%))` }} />
      <div style={{ fontFamily: SANS, color: "#111", fontSize: 30, lineHeight: 1.25 }}>
        <span style={{ fontWeight: 800 }}>{user}</span>
        <span style={{ color: "#888", fontSize: 24, marginLeft: 10 }}>1 h</span>
        <div style={{ fontWeight: 500 }}>{text}</div>
      </div>
      <svg width={30} height={30} viewBox="0 0 24 24" style={{ marginLeft: "auto", flex: "0 0 30px", marginTop: 14 }}>
        <path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.4 5 6.8 5c2 0 3.6 1.1 5.2 3 1.6-1.9 3.2-3 5.2-3 3.4 0 5.8 3.3 4.3 6.8C19.5 16.4 12 21 12 21z" fill="none" stroke="#999" strokeWidth={2} />
      </svg>
    </div>
  );
};

// Barra de comentario que se escribe sola (CTA)
export const CommentBar: React.FC<{ at: number; text: string; w?: number }> = ({ at, text, w = 640 }) => {
  const { t } = useT();
  const n = Math.max(0, Math.min(text.length, Math.floor((t - at) * 18)));
  return (
    <div style={{ width: w, display: "flex", alignItems: "center", gap: 14, background: "#fff", borderRadius: 40, padding: "14px 22px", boxSizing: "border-box", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
      <div style={{ width: 50, height: 50, borderRadius: 25, background: "linear-gradient(135deg,#14D3D6,#8B7CFF)" }} />
      <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 600, color: "#111", flex: 1, whiteSpace: "nowrap", overflow: "hidden" }}>
        {text.slice(0, n)}
        <span style={{ opacity: Math.floor(t * 2) % 2 ? 1 : 0 }}>|</span>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: n >= text.length ? "#0095F6" : "#9fd2f7" }}>Publicar</div>
    </div>
  );
};

// Encuesta de dos opciones
export const Poll: React.FC<{ at: number; q: string; a: string; b: string; w?: number; pickAt?: number }> = ({ at, q, a, b, w = 620, pickAt }) => {
  const { t } = useT();
  const pa = pickAt !== undefined ? ease(t, pickAt, 0.8) : 0;
  return (
    <div style={{ width: w, background: "#fff", borderRadius: 28, padding: 26, boxSizing: "border-box", boxShadow: "0 14px 40px rgba(0,0,0,0.3)", fontFamily: SANS }}>
      <div style={{ fontWeight: 800, fontSize: 38, color: "#111", textAlign: "center", marginBottom: 18 }}>{q}</div>
      {[a, b].map((o, i) => {
        const pct = i === 0 ? 0.56 : 0.44;
        return (
          <div key={o} style={{ position: "relative", height: 76, borderRadius: 38, background: "#EEF0F4", marginTop: 14, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct * pa * 100}%`, background: i === 0 ? "linear-gradient(90deg,#FF8200,#FFB347)" : "linear-gradient(90deg,#8B7CFF,#B9AEFF)" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 26px", fontWeight: 800, fontSize: 32, color: "#111" }}>{o}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- mascota en los laterales (entra después del gancho: regla 0b) ----------
export type G = keyof typeof GEST;
export const SideMascot: React.FC<{ sides: { at: number; side: Side }[]; gests: { at: number; g: G }[]; env: number[]; hops: number[]; enterAt: number; until: number }> = ({ sides, gests, env, hops, enterAt, until }) => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.52;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = sides.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = sides[idx];
  const next = sides[idx + 1];
  const pin = sp(Math.max(enterAt, cur.at + (idx === 0 ? 0 : 0.12)), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : ease(t, until - 0.25, 0.25, Easing.in(Easing.cubic));
  const vis = (t >= enterAt ? pin : 0) * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 140 : 140;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1612 + Math.sin(t * 3.1) * 7;
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  const g = gests.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: env[Math.floor(t * 30)] ?? 0, blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[g](t) });
  });
  if (vis <= 0.001) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.5), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos estilo TikTok clásico (regla 13): 1–3 palabras, blanco con contorno, sin animación exagerada ----------
export const makeChunks = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.16 || cur.map((x) => x.w).join(" ").length + w.w.length > 14 || cur.length >= 3)) {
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
};
export const Captions: React.FC<{ words: Word[]; keys: string[]; sides: { at: number; side: Side }[]; hideAfter: number; hookUntil: number; accent?: string }> = ({ words, keys, sides, hideAfter, hookUntil, accent = YEL }) => {
  const { t } = useT();
  const dx = useDetailX(sides);
  const chunks = React.useMemo(() => makeChunks(words), [words]);
  const KEY = React.useMemo(() => new Set(keys.map(norm)), [keys]);
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0 || t > hideAfter) return null;
  const c = chunks[i];
  // antes de que entre la mascota los subtítulos van centrados
  const centered = t < hookUntil;
  const left = centered ? 40 : dx;
  const width = centered ? 1000 : DW;
  return (
    <Abs style={{ top: 1330, left, width, display: "flex", justifyContent: "center", flexWrap: "nowrap", gap: 18 }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span
            key={k}
            style={{
              fontFamily: MONT,
              fontWeight: 900,
              fontSize: 66,
              letterSpacing: -0.5,
              color: key ? accent : "#fff",
              opacity: said ? 1 : 0,
              WebkitTextStroke: "11px #000",
              paintOrder: "stroke fill",
              textShadow: "0 6px 0 rgba(0,0,0,0.35)",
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

export const Outro: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  if (t < at - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "translateX(90px) scale(0.8)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={at - 0.1} tTap={at + 1.2} top={330} />
    </Abs>
  );
};

export const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// interpolación de color entre paletas según el bloque
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixHex = (a: string, b: string, p: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(",")})`;
};
export const usePalette = (pals: string[][], cuts: number[]) => {
  const { t } = useT();
  const k = cuts.filter((c) => t >= c - 0.2).length;
  if (k === 0) return pals[0];
  const p = ease(t, cuts[k - 1] - 0.2, 0.7, Easing.inOut(Easing.cubic));
  return pals[(k - 1) % pals.length].map((c, i) => mixHex(c, pals[k % pals.length][i], p));
};
