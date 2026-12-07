// Vídeo: "Negocios en ChatGPT" (OpenAI, 10-11-2026) y cómo puede cambiar la publicidad. ~55 s, voz Emilio.
// Mundo visual: el cielo azul de las capturas de OpenAI (nubes que pasan, ventanas de cristal), que se calienta con los
// anuncios (Times Square) y acaba en atardecer. Capturas de Adnan dentro: perfil de Colorful Clatter y chat con la tienda.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Word } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../negocios.timing.json";
import envJson from "../negocios.env.json";
import dotsJson from "../negocios.mapdots.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const DOTS = dotsJson as [number, number][];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  tiendas: A("tiendas"),
  eso: A("eso"),
  publicidad: A("publicidad"),
  el10: A("10|diez") - 0.25,
  negocios: A("negocios"),
  cualquier: A("cualquier"),
  reclamar: A("reclamar"),
  verificarlo: A("verificarlo"),
  productos: A("productos"),
  precio: A("precio"),
  stock: A("stock"),
  tu: A("tu"),
  jugueteria: A("jugueteria"),
  ficha: A("ficha"),
  check: A("check"),
  boton: A("boton"),
  iniciar: A("iniciar"),
  pero: A("pero"),
  pulsar: A("pulsar"),
  hablas0: A("hablas", 0),
  hablas1: A("hablas", 1),
  agente0: A("agente", 0),
  regalo: A("regalo"),
  kit: A("kit"),
  d18: A("18|dieciocho"),
  momento: A("momento"),
  estados: A("estados"),
  donde: A("donde"),
  marcas: A("marcas"),
  pagar: A("pagar"),
  patrocinar: A("patrocinar"),
  anuncios0: A("anuncios", 0),
  esos: A("esos"),
  p89: A("89|ochenta"),
  probado: A("probado"),
  cienmil: A("100.000|100000|cien"),
  ahi: A("ahi"),
  cambio: A("cambio"),
  banner: A("banner"),
  ignoras: A("ignoras"),
  conversacion: A("conversacion"),
  convence: A("convence"),
  pelea: A("pelea"),
  google: A("google"),
  sino: A("sino"),
  ia: A("ia", 0),
  recomiende: A("recomiende"),
  fiarias: A("fiarias"),
  sigueme: A("sigueme"),
};

// cortes de bloque (cambio de fondo, de lado de la mascota y flash)
const CUTS = [T.el10, T.tu - 0.2, T.pero - 0.1, T.donde - 0.25, T.ahi - 0.2, T.fiarias - 0.25];

const INK = "#0E1726";
const BLUE = "#1D7CF2";
const IMG = (f: string) => staticFile(`refs/negocios/${f}`);

// ---------- piezas ----------
// Tarjeta que entra con muelle y sale con zoom-out + desenfoque
const Pop: React.FC<{
  at: number;
  until?: number;
  x: number;
  y: number;
  from?: "up" | "down" | "left" | "right" | "zoom";
  rot?: number;
  children: React.ReactNode;
  origin?: string;
}> = ({ at, until = 999, x, y, from = "zoom", rot = 0, children, origin = "50% 50%" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05 || t > until + 0.35) return null;
  const p = sp(at, 190, 14);
  const o = ease(t, until, 0.3, Easing.in(Easing.cubic));
  const d = (1 - p) * 520;
  const tr =
    from === "up" ? `translateY(${-d}px)` : from === "down" ? `translateY(${d}px)` : from === "left" ? `translateX(${-d * 1.6}px)` : from === "right" ? `translateX(${d * 1.6}px)` : `scale(${0.4 + 0.6 * p})`;
  const float = Math.sin((t - at) * 1.6) * 6;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `${tr} translateY(${float - o * 40}px) rotate(${rot * (1 - o)}deg) scale(${1 - o * 0.25})`,
        transformOrigin: origin,
        opacity: clamp01(p * 2) * (1 - o),
        filter: o > 0.02 ? `blur(${o * 14}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.92)",
  borderRadius: 34,
  boxShadow: "0 40px 90px rgba(10,40,90,0.35), 0 0 0 2px rgba(255,255,255,0.7) inset",
  overflow: "hidden",
};

const Shot: React.FC<{ src: string; w: number; h: number; r?: number; style?: React.CSSProperties }> = ({ src, w, h, r = 30, style }) => (
  <div style={{ width: w, height: h, borderRadius: r, overflow: "hidden", boxShadow: "0 40px 100px rgba(8,30,70,0.45), 0 0 0 6px rgba(255,255,255,0.55)", ...style }}>
    <Img src={IMG(src)} style={{ width: w, height: h, objectFit: "cover", display: "block" }} />
  </div>
);

const Verified: React.FC<{ s?: number }> = ({ s = 40 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z" fill={BLUE} />
    <path d="M7.5 12.3l3 3 6-6.3" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const OpenAILogo: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path
      fill={color}
      d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"
    />
  </svg>
);

const CAvatar: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: s / 2, background: "#F3EFE6", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 3px #fff" }}>
    <svg width={s * 0.62} height={s * 0.62} viewBox="0 0 40 40">
      <path d="M31 11a14 14 0 1 0 0 18" stroke="#2F6FB3" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M31 11a14 14 0 0 0-17-2" stroke="#7DB86A" strokeWidth={7} fill="none" strokeLinecap="round" />
    </svg>
  </div>
);

// Cursor de ratón que viaja hasta (x,y) y hace clic en `click`
const Pointer: React.FC<{ from: [number, number]; to: [number, number]; t0: number; click: number; until: number }> = ({ from, to, t0, click, until }) => {
  const { t } = useT();
  if (t < t0 || t > until) return null;
  const p = ease(t, t0, click - t0 - 0.05, Easing.inOut(Easing.cubic));
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p;
  const down = t > click - 0.05 && t < click + 0.12;
  const rip = clamp01((t - click) / 0.5);
  return (
    <>
      {t > click ? <div style={{ position: "absolute", left: to[0] - 70 * rip, top: to[1] - 70 * rip, width: 140 * rip, height: 140 * rip, borderRadius: "50%", border: `6px solid ${BLUE}`, opacity: 1 - rip }} /> : null}
      <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 8, top: y - 4, transform: `scale(${down ? 0.85 : 1})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))" }}>
        <path d="M4 2l15 10.5-6.6 1.2 4 7.6-2.8 1.4-4-7.6L4 19.5z" fill="#fff" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </>
  );
};

// ---------- fondo: cielo de OpenAI que cambia por bloque ----------
const SKIES: [string, string, string][] = [
  ["#2C8CF0", "#7CC4FA", "#D9EEFF"],
  ["#4AA6F5", "#A6DAFF", "#F2F9FF"],
  ["#1F6FE0", "#5FB0F7", "#CBE7FF"],
  ["#3B3FD9", "#6E73F2", "#B9C2FF"],
  ["#5A2A8C", "#C2477A", "#FFB36B"],
  ["#2D1C6B", "#8A3FA6", "#FF8A6B"],
  ["#1E2A78", "#4C6FE0", "#9FD2FF"],
];
const mix = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * p)).join(",")})`;
};
const Sky: React.FC = () => {
  const { t, frame } = useT();
  let idx = 0;
  CUTS.forEach((c, i) => (t >= c ? (idx = i + 1) : null));
  const p = idx > 0 ? ease(t, CUTS[idx - 1], 0.6) : 1;
  const prev = SKIES[Math.max(0, idx - 1)];
  const cur = SKIES[idx];
  const c = [0, 1, 2].map((i) => mix(prev[i], cur[i], p));
  const ads = clamp01(ease(t, T.donde - 0.2, 0.6) - ease(t, T.ahi - 0.2, 0.6));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(170deg, ${c[0]} 0%, ${c[1]} 55%, ${c[2]} 100%)` }} />
      {ads > 0.01 ? (
        <AbsoluteFill style={{ opacity: ads * 0.55 }}>
          <Img src={IMG("timessquare.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(14px) saturate(1.3)", transform: `scale(${1.15 + (t - T.donde) * 0.01})` }} />
        </AbsoluteFill>
      ) : null}
      {/* nubes que pasan, desenfocadas */}
      {Array.from({ length: 9 }).map((_, i) => {
        const sp = 18 + (i % 4) * 9;
        const x = ((i * 337 + t * sp) % 1700) - 400;
        const y = 120 + ((i * 211) % 1500);
        const w = 380 + (i % 3) * 220;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.42, borderRadius: "50%", background: "rgba(255,255,255,0.55)", filter: `blur(${40 + (i % 3) * 20}px)` }} />;
      })}
      {/* grano */}
      <AbsoluteFill style={{ opacity: 0.08, backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${frame % 8}'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")` }} />
    </AbsoluteFill>
  );
};

// ---------- mascota a un lado (cambia de lado en cada bloque) ----------
const SIDES: { at: number; side: "L" | "R" }[] = [
  { at: T.eso - 0.6, side: "R" },
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: CUTS[4], side: "L" },
  { at: CUTS[5], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<"L" | "R">((a, s) => (t >= s.at ? s.side : a), "R");
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "wave" },
  { at: T.publicidad, g: "explain" },
  { at: T.reclamar, g: "point" },
  { at: T.stock, g: "explain" },
  { at: T.check, g: "point" },
  { at: T.pero, g: "shrug" },
  { at: T.agente0, g: "point" },
  { at: T.momento, g: "explain" },
  { at: T.donde, g: "shrug" },
  { at: T.p89, g: "cheer" },
  { at: T.cambio, g: "explain" },
  { at: T.conversacion, g: "point" },
  { at: T.google, g: "shrug" },
  { at: T.recomiende, g: "cheer" },
  { at: T.fiarias, g: "explain" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MS = 0.5;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const W = Math.ceil(900 * MS);
  const H = Math.ceil(1150 * MS);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  const pin = t < SIDES[0].at ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const outro = ease(t, T.sigueme - 0.2, 0.3);
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 150 : 150;
  const offX = R ? 1080 + 320 : -320;
  const cx = offX + (restX - offX) * vis;
  const base = 1880 + Math.sin(t * 3.1) * 7 - outro * 0;
  const hops = [T.pero, T.p89, T.cambio, T.recomiende];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (5 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * MS, s: MS, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.4, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis < 0.01) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 140, top: base - 30, width: 280, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,20,60,0.45), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos: 2-3 palabras, letra limpia, en el lado libre ----------
const chunksOf = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 17 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};
const CHUNKS = chunksOf(timing.words);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > T.sigueme - 0.35) return null;
  const i = CHUNKS.findIndex((c, k) => t >= c[0].start - 0.05 && t < (CHUNKS[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = CHUNKS[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 260, 18);
  const R = sideAt(t) === "R" && t >= SIDES[0].at;
  const left = R ? 30 : 330;
  return (
    <Abs style={{ top: 1330, left, width: 720, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", transform: `scale(${0.94 + 0.06 * p})`, opacity: clamp01(p * 3) }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.02;
          const txt = w.w.replace(/^[¿¡]/, "").replace(/[?!,.:]+$/, "");
          return (
            <span
              key={k}
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 64,
                letterSpacing: -1.5,
                color: said ? "#fff" : "rgba(255,255,255,0.55)",
                WebkitTextStroke: "2px rgba(8,16,40,0.9)",
                textShadow: "0 5px 0 rgba(8,16,40,0.85), 0 10px 30px rgba(0,0,0,0.45)",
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

// =================== ESCENAS ===================

// 1. Gancho: la ventana de ChatGPT desde el fotograma 0; la ficha de la tienda salta dentro; luego Times Square
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS[0] + 0.4) return null;
  const shrink = sp(T.publicidad - 0.15, 160, 16);
  const out = ease(t, CUTS[0], 0.35, Easing.in(Easing.cubic));
  const W = 1000;
  const H = 900;
  const k = 1.02 + t * 0.012; // zoom lento
  const ox = 460 + t * 6; // x de la captura que queda a la izquierda
  const ring = clamp01((t - T.tiendas) / 0.8);
  const cardL = (1005 - ox) * k;
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 300, transform: `scale(${1 - shrink * 0.4}) translateY(${-out * 80}px)`, transformOrigin: "50% 0%", opacity: 1 - out }}>
        <div style={{ width: W, height: H, borderRadius: 34, overflow: "hidden", position: "relative", boxShadow: "0 40px 100px rgba(8,30,70,0.45), 0 0 0 6px rgba(255,255,255,0.55)", background: "#fff" }}>
          <Img src={IMG("app.png")} style={{ position: "absolute", left: -ox * k, top: -10 * k, width: 1440 * k, height: 950 * k }} />
          {t > T.tiendas - 0.1 ? (
            <div style={{ position: "absolute", left: cardL - 8, top: 2, width: 420 * k + 16, height: 300 * k, borderRadius: 26, border: `7px solid ${BLUE}`, boxShadow: `0 0 ${40 * (1 - ring) + 12}px ${BLUE}` }} />
          ) : null}
        </div>
      </div>
      <Pop at={T.publicidad - 0.1} until={CUTS[0] - 0.1} x={90} y={860} from="down" rot={-3}>
        <div style={{ position: "relative" }}>
          <Shot src="timessquare.jpg" w={900} h={370} r={26} />
          <div style={{ position: "absolute", left: 30, bottom: 26, fontFamily: SANS, fontWeight: 900, fontSize: 58, color: "#fff", letterSpacing: 2, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>PUBLICIDAD</div>
        </div>
      </Pop>
    </>
  );
};

// 2. El lanzamiento: calendario 10 NOV + OpenAI; luego panel "Business Hub" con 3 pasos
const Launch: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS[0] - 0.1 || t > CUTS[1] + 0.4) return null;
  const rows: { at: number; label: string; extra?: React.ReactNode }[] = [
    { at: T.reclamar, label: "Reclamar perfil" },
    { at: T.verificarlo, label: "Verificar", extra: <Verified s={46} /> },
    { at: T.productos, label: "Productos" },
  ];
  return (
    <>
      <Pop at={CUTS[0] + 0.05} until={T.cualquier - 0.15} x={190} y={360} from="up" rot={-2}>
        <div style={{ ...glass, width: 700, height: 640, display: "flex", flexDirection: "column" }}>
          <div style={{ background: "#E8453C", height: 150, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 72, color: "#fff", letterSpacing: 6 }}>NOVIEMBRE</div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: INK, letterSpacing: -12, transform: `scale(${0.6 + 0.4 * sp(T.el10 + 0.2, 220, 10)})` }}>10</div>
          </div>
        </div>
      </Pop>
      <Pop at={T.negocios - 0.1} until={T.cualquier - 0.15} x={330} y={240 + 760} from="down">
        <div style={{ display: "flex", alignItems: "center", gap: 20, background: INK, borderRadius: 999, padding: "16px 34px", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
          <OpenAILogo s={56} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>Businesses</div>
        </div>
      </Pop>
      <Pop at={T.cualquier - 0.1} until={CUTS[1] - 0.05} x={70} y={300} from="zoom">
        <div style={{ ...glass, width: 940, height: 930 }}>
          <div style={{ height: 96, display: "flex", alignItems: "center", gap: 18, padding: "0 34px", borderBottom: "2px solid #E6EAF0", background: "#F7F9FC" }}>
            <OpenAILogo s={46} color={INK} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>Business Hub</div>
            <div style={{ marginLeft: "auto", fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#8A94A6", background: "#EDF1F6", padding: "6px 16px", borderRadius: 999 }}>beta</div>
          </div>
          <div style={{ padding: "34px 40px", display: "flex", flexDirection: "column", gap: 26 }}>
            {rows.map((r) => {
              const p = sp(r.at, 200, 14);
              const tick = sp(r.at + 0.35, 260, 12);
              if (t < r.at - 0.05) return <div key={r.label} style={{ height: 110 }} />;
              return (
                <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 26, height: 110, padding: "0 28px", borderRadius: 26, background: "#F2F6FB", transform: `translateX(${(1 - p) * 300}px)`, opacity: clamp01(p * 2) }}>
                  <div style={{ width: 62, height: 62, borderRadius: 31, background: tick > 0.05 ? "#22B573" : "#D8DEE8", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * tick})` }}>
                    <svg width={36} height={36} viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - tick)} />
                    </svg>
                  </div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK }}>{r.label}</div>
                  <div style={{ marginLeft: "auto" }}>{r.extra}</div>
                </div>
              );
            })}
            {/* productos con precio y stock */}
            <div style={{ display: "flex", gap: 26, marginTop: 6 }}>
              {[
                { src: "kit.png", price: "$18.00", at: T.productos + 0.2 },
                { src: "acuarelas.png", price: "$24.00", at: T.productos + 0.45 },
              ].map((pr) => {
                const p = sp(pr.at, 200, 13);
                const pp = sp(T.precio, 260, 12);
                const ss = sp(T.stock, 260, 12);
                if (t < pr.at - 0.05) return <div key={pr.src} style={{ width: 417 }} />;
                return (
                  <div key={pr.src} style={{ width: 417, borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: "0 12px 30px rgba(20,40,80,0.15)", transform: `translateY(${(1 - p) * 200}px) scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 2) }}>
                    <Img src={IMG(pr.src)} style={{ width: 417, height: 250, objectFit: "cover", display: "block" }} />
                    <div style={{ display: "flex", alignItems: "center", padding: "16px 22px", gap: 14, height: 70 }}>
                      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, transform: `scale(${pp})`, transformOrigin: "0 50%" }}>{t > T.precio - 0.05 ? pr.price : ""}</div>
                      {t > T.stock - 0.05 ? (
                        <div style={{ marginLeft: "auto", fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#138A55", background: "#DDF5E9", padding: "6px 16px", borderRadius: 999, transform: `scale(${ss})` }}>En stock</div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Pop>
    </>
  );
};

// 3. Tu búsqueda: captura real de ChatGPT; zoom a la ficha, el check azul y clic en "Start chat"
const Search: React.FC = () => {
  const { t } = useT();
  const sp0 = useSpSafe();
  if (t < CUTS[1] - 0.1 || t > CUTS[2] + 0.4) return null;
  const pIn = sp0(CUTS[1], 170, 16);
  const out = ease(t, CUTS[2], 0.3, Easing.in(Easing.cubic));
  // cámara: vista completa → zoom a la ficha
  const z = ease(t, T.ficha - 0.2, 0.7, Easing.inOut(Easing.cubic));
  const s0 = 1040 / 1440;
  const s1 = 2.05;
  const s = s0 + (s1 - s0) * z;
  // punto de la imagen que se lleva al centro
  const fx0 = 720;
  const fy0 = 475;
  const fx1 = 1215;
  const fy1 = 300;
  const fx = fx0 + (fx1 - fx0) * z;
  const fy = fy0 + (fy1 - fy0) * z;
  const cx = 540;
  const cy = 760;
  const left = cx - fx * s;
  const top = cy - fy * s;
  const toScreen = (x: number, y: number): [number, number] => [left + x * s, top + y * s];
  const badge = toScreen(1198, 222);
  const btn = toScreen(1078, 300);
  const ring = clamp01((t - T.check) / 0.7);
  const typingP = clamp01((t - CUTS[1] - 0.1) / 0.8);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: clamp01(pIn * 2) * (1 - out), transform: `scale(${0.9 + 0.1 * pIn}) scale(${1 + out * 0.1})`, filter: out > 0.02 ? `blur(${out * 12}px)` : undefined }}>
      {/* ventana recortada en la zona de contenido */}
      <div style={{ position: "absolute", left: 20, top: 280, width: 1040, height: 960, borderRadius: 34, overflow: "hidden", boxShadow: "0 40px 100px rgba(8,30,70,0.45), 0 0 0 6px rgba(255,255,255,0.55)" }}>
        <Img src={IMG("app.png")} style={{ position: "absolute", left: left - 20, top: top - 280, width: 1440 * s, height: 950 * s }} />
        {t > T.check - 0.05 ? (
          <div style={{ position: "absolute", left: badge[0] - 20 - 60 * (1 + ring), top: badge[1] - 280 - 60 * (1 + ring), width: 120 * (1 + ring), height: 120 * (1 + ring), borderRadius: "50%", border: `8px solid ${BLUE}`, opacity: 1 - ring * 0.6 }} />
        ) : null}
        <Pointer from={[900, 1000]} to={[btn[0] - 20, btn[1] - 280]} t0={T.boton - 0.4} click={T.iniciar + 0.1} until={CUTS[2] + 0.4} />
      </div>
      {/* lo que se escribe en la barra real de la captura */}
      {t < T.ficha - 0.1 ? (
        <div style={{ position: "absolute", left: toScreen(310, 0)[0], top: toScreen(0, 858)[1], width: 560 * s, height: 40 * s, background: "#fff", display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30 * s * 1.3, color: INK, opacity: 1 - z, whiteSpace: "nowrap", overflow: "hidden" }}>
          {"Best toy stores for creative play".slice(0, Math.floor(typingP * 33))}
          <span style={{ opacity: Math.sin(t * 12) > 0 ? 1 : 0 }}>|</span>
        </div>
      ) : null}
    </div>
  );
};
// spring sin depender del orden de hooks (Search devuelve null antes): se crea siempre arriba
const useSpSafe = () => {
  const { frame, fps } = useT();
  return (t0: number, stiff = 170, damping = 14) => {
    const f = frame - Math.round(t0 * fps);
    if (f <= 0) return 0;
    // aproximación de muelle críticamente amortiguado
    const x = f / fps;
    const w = Math.sqrt(stiff / 0.7);
    const z = damping / (2 * Math.sqrt(stiff * 0.7));
    if (z >= 1) return 1 - Math.exp(-w * x) * (1 + w * x);
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
  };
};

// 4. Re-gancho: el móvil con el chat de la tienda; ChatGPT tachado → agente de la tienda; kit de 18 $; solo EE. UU.
const Agent: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS[2] - 0.1 || t > CUTS[3] + 0.4) return null;
  const strike = ease(t, T.hablas0 + 0.3, 0.35);
  const hl = t > T.regalo - 0.1 && t < T.kit + 0.4;
  return (
    <>
      <Pop at={T.pulsar - 0.15} until={CUTS[3] - 0.05} x={565} y={290} from="right" rot={3}>
        <div style={{ position: "relative" }}>
          <Shot src="movil.png" w={470} h={894} r={44} />
          {hl ? <div style={{ position: "absolute", left: 105, top: 140, width: 350, height: 135, borderRadius: 26, border: `6px solid ${BLUE}`, boxShadow: `0 0 30px ${BLUE}` }} /> : null}
          {t > T.kit - 0.1 && t < CUTS[3] ? <div style={{ position: "absolute", left: 22, top: 440, width: 210, height: 250, borderRadius: 24, border: `6px solid #22B573`, boxShadow: `0 0 30px #22B573` }} /> : null}
        </div>
      </Pop>
      {/* ChatGPT → tachado */}
      <Pop at={CUTS[2] + 0.05} until={T.agente0 - 0.2} x={60} y={420} from="left" rot={-3}>
        <div style={{ ...glass, width: 460, height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, position: "relative" }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <OpenAILogo s={84} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK }}>ChatGPT</div>
          <svg width={460} height={300} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={50} y1={250} x2={50 + 360 * strike} y2={250 - 200 * strike} stroke="#E8453C" strokeWidth={18} strokeLinecap="round" />
          </svg>
        </div>
      </Pop>
      {/* agente de la tienda */}
      <Pop at={T.agente0 + 0.15} until={T.kit - 0.15} x={60} y={420} from="zoom" rot={-2}>
        <div style={{ ...glass, width: 460, height: 330, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <CAvatar s={130} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>
            Colorful Clatter <Verified s={34} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#fff", background: BLUE, padding: "6px 18px", borderRadius: 999 }}>Agente de la tienda</div>
        </div>
      </Pop>
      {/* kit de dibujo grande con precio */}
      <Pop at={T.kit + 0.15} until={T.momento - 0.2} x={50} y={380} from="left" rot={-4}>
        <div style={{ ...glass, width: 480, padding: 0 }}>
          <Img src={IMG("kit.png")} style={{ width: 480, height: 430, objectFit: "cover", display: "block" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 26px" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>Kit de dibujo</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", background: "#22B573", padding: "4px 18px", borderRadius: 18, transform: `scale(${sp(T.d18, 260, 10)})` }}>$18</div>
          </div>
        </div>
      </Pop>
      {/* solo EE. UU. */}
      <Pop at={T.momento + 0.15} until={CUTS[3] - 0.05} x={60} y={470} from="zoom" rot={-3}>
        <div style={{ ...glass, width: 460, padding: 30, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <svg width={300} height={160} viewBox="0 0 30 16" style={{ borderRadius: 10, boxShadow: "0 8px 20px rgba(0,0,0,0.2)" }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={0} y={i * 2} width={30} height={1} fill="#B22234" />
            ))}
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={`w${i}`} x={0} y={i * 2 + 1} width={30} height={1} fill="#fff" />
            ))}
            <rect x={0} y={0} width={12} height={8.6} fill="#3C3B6E" />
            {Array.from({ length: 20 }).map((_, i) => (
              <circle key={`s${i}`} cx={1.2 + (i % 5) * 2.4} cy={1.1 + Math.floor(i / 5) * 2.1} r={0.45} fill="#fff" />
            ))}
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK }}>Solo EE. UU.</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#8A94A6", background: "#EDF1F6", padding: "6px 18px", borderRadius: 999 }}>beta</div>
        </div>
      </Pop>
    </>
  );
};

// 5. ¿Dónde está el anuncio? Lupa sobre la respuesta, tarjeta "Patrocinado", mapa con 89 países y 100.000 anunciantes
const Ads: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS[3] - 0.1 || t > CUTS[4] + 0.4) return null;
  const lensT = clamp01((t - T.donde) / 1.2);
  const lx = 140 + Math.sin(lensT * Math.PI * 1.5) * 300 + 300;
  const ly = 520 + Math.cos(lensT * Math.PI * 2) * 90;
  const nCountries = Math.round(89 * ease(t, T.p89 - 0.6, 0.9));
  const nAdv = Math.round(100000 * ease(t, T.cienmil - 0.5, 0.9));
  const lit = ease(t, T.esos, 1.4);
  return (
    <>
      {/* respuesta de ChatGPT con lupa */}
      <Pop at={CUTS[3] + 0.05} until={T.marcas - 0.2} x={40} y={330} from="up" rot={-1}>
        <div style={{ position: "relative" }}>
          <Shot src="respuesta.png" w={1000} h={603} />
          <div style={{ position: "absolute", left: lx - 120, top: ly - 120, width: 240, height: 240, borderRadius: "50%", border: "16px solid #263045", background: "rgba(255,255,255,0.15)", boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }} />
          <div style={{ position: "absolute", left: lx + 70, top: ly + 70, width: 40, height: 150, borderRadius: 20, background: "#263045", transform: "rotate(-45deg)", transformOrigin: "50% 0%" }} />
        </div>
      </Pop>
      {/* anuncio patrocinado nativo */}
      <Pop at={T.marcas + 0.15} until={T.esos - 0.2} x={90} y={420} from="down" rot={2}>
        <div style={{ ...glass, width: 900, padding: 36, display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#8A94A6", letterSpacing: 1, opacity: t > T.patrocinar - 0.1 ? 1 : 0, transform: `scale(${sp(T.patrocinar, 260, 12)})`, transformOrigin: "0 50%" }}>Patrocinado</div>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <CAvatar s={120} />
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK }}>
                Colorful Clatter <Verified s={42} />
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#667" }}>Juguetería</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff", background: "#111", padding: "18px 36px", borderRadius: 999 }}>Iniciar chat</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: INK, border: "2px solid #DDE2EA", padding: "16px 34px", borderRadius: 999 }}>Ver web</div>
          </div>
        </div>
      </Pop>
      {/* dinero al pagar */}
      <Pop at={T.pagar - 0.05} until={T.esos - 0.2} x={425} y={900} from="zoom" rot={8}>
        <div style={{ width: 230, height: 230, borderRadius: 115, background: "radial-gradient(circle at 35% 30%, #FFE680, #E8B22E 60%, #B07A10)", boxShadow: "0 20px 50px rgba(120,80,0,0.5), inset 0 -10px 0 rgba(0,0,0,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 140, color: "#8A5A00" }}>$</div>
      </Pop>
      {/* mapa del mundo */}
      <Pop at={T.esos + 0.15} until={CUTS[4] - 0.05} x={40} y={300} from="zoom">
        <div style={{ ...glass, width: 1000, height: 930, background: "rgba(14,23,38,0.92)", position: "relative" }}>
          <svg width={1000} height={470} style={{ position: "absolute", left: 0, top: 40 }}>
            {DOTS.map(([x, y], i) => {
              const on = ((i * 7919) % 100) / 100 < lit * 0.6;
              return <circle key={i} cx={20 + x * 960} cy={y * 450} r={on ? 4.6 : 3.4} fill={on ? "#FFB547" : "rgba(255,255,255,0.18)"} />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#FFB547", letterSpacing: -4, lineHeight: 1 }}>{t > T.p89 - 0.6 ? nCountries : ""}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff", opacity: t > T.p89 ? 1 : 0 }}>países</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: "#7FF3F0", letterSpacing: -3, lineHeight: 1.1, marginTop: 14, opacity: t > T.cienmil - 0.5 ? 1 : 0 }}>{nAdv.toLocaleString("es-ES")}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", opacity: t > T.cienmil + 0.2 ? 1 : 0 }}>anunciantes</div>
          </div>
        </div>
      </Pop>
    </>
  );
};

// 6. Respuesta: el banner que ignoras se convierte en conversación; Google vs "que la IA te recomiende"
const Change: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS[4] - 0.1 || t > CUTS[5] + 0.4) return null;
  const ignored = ease(t, T.ignoras, 0.4);
  const scroll = ease(t, T.conversacion - 0.3, 0.4, Easing.in(Easing.cubic));
  const bubbles = [
    { at: T.conversacion - 0.05, me: true, txt: "¿Qué le regalo a mi sobrina?" },
    { at: T.conversacion + 0.45, me: false, txt: "¿Le encanta dibujar? Mira este kit." },
  ];
  return (
    <>
      {/* banner clásico */}
      <div style={{ position: "absolute", left: 60, top: 560 - scroll * 700, opacity: clamp01(sp(T.ahi + 0.05, 200, 14) * 2) * (1 - scroll), transform: `scale(${0.6 + 0.4 * sp(T.ahi + 0.05, 200, 14)})`, filter: `grayscale(${ignored}) blur(${ignored * 2}px)` }}>
        <div style={{ width: 960, height: 420, borderRadius: 18, background: "linear-gradient(90deg, #FF2D55, #FF9500)", border: "6px solid #FFE600", boxShadow: "0 30px 70px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", padding: "0 44px", gap: 30, position: "relative", overflow: "hidden" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: "#FFE600", textShadow: "0 6px 0 #B0002A", transform: `rotate(-4deg) scale(${1 + Math.sin(t * 14) * 0.04})` }}>-50%</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff", lineHeight: 1.05 }}>
            ¡OFERTA!
            <br />
            HAZ CLIC AQUÍ
          </div>
          <div style={{ position: "absolute", right: 14, top: 12, width: 44, height: 44, borderRadius: 6, background: "rgba(0,0,0,0.35)", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>×</div>
          <div style={{ position: "absolute", right: 70, top: 16, fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "rgba(255,255,255,0.85)" }}>Anuncio</div>
        </div>
      </div>
      <Pointer from={[900, 1200]} to={[1000, 600]} t0={T.banner + 0.1} click={T.ignoras + 0.2} until={T.conversacion - 0.2} />
      {/* conversación que convence */}
      {t > T.conversacion - 0.1 && t < T.pelea - 0.05 ? (
        <div style={{ position: "absolute", left: 50, top: 330, width: 980, display: "flex", flexDirection: "column", gap: 34, opacity: 1 - ease(t, T.pelea - 0.35, 0.3) }}>
          {bubbles.map((b) => {
            const p = sp(b.at, 220, 14);
            if (t < b.at - 0.05) return null;
            return (
              <div key={b.txt} style={{ alignSelf: b.me ? "flex-end" : "flex-start", display: "flex", alignItems: "flex-end", gap: 16, transform: `translateY(${(1 - p) * 80}px) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2), transformOrigin: b.me ? "100% 100%" : "0 100%" }}>
                {!b.me ? <CAvatar s={80} /> : null}
                <div style={{ maxWidth: 760, padding: "30px 40px", borderRadius: 44, background: b.me ? "#F1F1F1" : "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 52, color: INK, boxShadow: "0 16px 40px rgba(20,30,60,0.25)" }}>{b.txt}</div>
              </div>
            );
          })}
          {t > T.conversacion + 0.9 ? (
            <div style={{ alignSelf: "flex-start", marginLeft: 96, display: "flex", gap: 22, alignItems: "center", background: "#fff", borderRadius: 30, padding: 16, boxShadow: "0 16px 40px rgba(20,30,60,0.25)", transform: `scale(${sp(T.conversacion + 0.9, 220, 13)})`, transformOrigin: "0 0" }}>
              <Img src={IMG("kit.png")} style={{ width: 400, height: 360, objectFit: "cover", borderRadius: 24 }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingRight: 20 }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: INK }}>$18.00</div>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: "#fff", background: t > T.convence ? "#22B573" : "#111", padding: "18px 36px", borderRadius: 999, transform: `scale(${t > T.convence && t < T.convence + 0.25 ? 1.12 : 1})` }}>
                  {t > T.convence ? "Comprado" : "Comprar"}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      {/* Google: resultados que pierden fuerza */}
      <Pop at={T.pelea + 0.1} until={T.sino - 0.15} x={60} y={330} from="left" rot={-2}>
        <div style={{ ...glass, width: 960, padding: 50, display: "flex", flexDirection: "column", gap: 44 }}>
          <Img src={IMG("google_logo.png")} style={{ width: 420, height: 142 }} />
          <div style={{ height: 76, borderRadius: 38, border: "2px solid #DFE1E5", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: SANS, fontSize: 34, color: "#333" }}>jugueterías creativas</div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 12, opacity: 1 - i * 0.15 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: i === 0 ? "#fff" : "#1A0DAB", background: i === 0 ? "#1A73E8" : "transparent", padding: i === 0 ? "2px 14px" : 0, borderRadius: 8 }}>#{i + 1}</div>
                <div style={{ height: 22, width: 420 - i * 60, borderRadius: 11, background: "#1A0DAB" }} />
              </div>
              <div style={{ height: 16, width: 780 - i * 80, borderRadius: 8, background: "#C9CDD3" }} />
            </div>
          ))}
        </div>
      </Pop>
      {/* que la IA te recomiende */}
      <Pop at={T.sino + 0.15} until={CUTS[5] - 0.2} x={60} y={380} from="right" rot={2}>
        <div style={{ ...glass, width: 960, padding: 40, display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 80, height: 80, borderRadius: 40, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <OpenAILogo s={52} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: INK }}>ChatGPT</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 42, color: INK, lineHeight: 1.35 }}>Te recomiendo:</div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, padding: 22, borderRadius: 28, background: "#F2F6FB", transform: `scale(${sp(T.recomiende, 240, 11)})`, transformOrigin: "0 50%", boxShadow: t > T.recomiende ? `0 0 0 5px ${BLUE}` : "none" }}>
            <CAvatar s={100} />
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK }}>
              Colorful Clatter <Verified s={40} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 24, opacity: clamp01((t - T.recomiende - 0.2) * 3) }}>
            {["kit.png", "acuarelas.png"].map((f) => (
              <Img key={f} src={IMG(f)} style={{ width: 428, height: 330, objectFit: "cover", borderRadius: 24 }} />
            ))}
          </div>
        </div>
      </Pop>
    </>
  );
};

// 7. ¿Te fiarías? → Sígueme
const Close: React.FC = () => {
  const { t } = useT();
  if (t < CUTS[5] - 0.1) return null;
  return (
    <>
      <Pop at={CUTS[5] + 0.05} until={T.sigueme - 0.45} x={290} y={300} from="up" rot={-2}>
        <div style={{ position: "relative" }}>
          <Shot src="movil.png" w={500} h={951} r={46} />
          <div style={{ position: "absolute", right: -90, top: -40, width: 200, height: 200, borderRadius: 100, background: "#FFB547", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: INK, boxShadow: "0 20px 50px rgba(0,0,0,0.35)", transform: `rotate(${Math.sin(t * 3) * 8}deg)` }}>?</div>
        </div>
      </Pop>
      {t > T.sigueme - 0.05 ? (
        <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(-110px)", transformOrigin: "50% 25%" }}>
          <FollowPhone tIn={T.sigueme} tTap={T.sigueme + 1.2} top={420} />
        </Abs>
      ) : null}
    </>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ top: 200, left: 60, display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ width: 14, height: 14, borderRadius: 7, background: "#14D3D6", boxShadow: "0 0 14px #14D3D6" }} />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(255,255,255,0.92)", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.3)" }}>noticiasde.ia</div>
  </Abs>
);

export const NegociosReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.publicidad, T.pero, T.p89, T.cambio].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.035, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#2C8CF0", overflow: "hidden" }}>
      <Sky />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <Launch />
        <Search />
        <Agent />
        <Ads />
        <Change />
        <Close />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(10,20,60,0.35))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.18})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/negocios.wav")} />}
    </AbsoluteFill>
  );
};
