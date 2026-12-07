// Reel "Claude en el Apple Watch" (app oficial, 2026-12-01), 2026-12-03. Voz de Adnan. Formato Nemotron.
// Material REAL: soporte de Claude (support.claude.com), 9to5Mac, MacRumors (foto de la app en el reloj),
// App Store (capturas oficiales de la app del reloj) y fotos de Apple Watch de apple.com.
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../claude-apple-watch.timing.json";
import envJson from "../claude-apple-watch.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.6;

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
const OR = "#D97757"; // naranja Claude
const TEAL = "#14D3D6";
const YEL = "#FFD84A";
const RED = "#FF4D5E";
const GRN = "#3DDC84";
const INK = "#0B0E14";
const NV = OR;

const T = {
  todos0: A("todos", 0),
  muneca: A("muñeca"),
  gratis0: A("gratis"),
  anthropic: A("anthropic"),
  sacar: A("sacar"),
  watch0: A("watch", 0),
  funcionan: A("funcionan"),
  planes: A("planes"),
  gratuito: A("gratuito"),
  no0: A("no", 0),
  escribes: A("escribes"),
  hablas0: A("hablas", 0),
  contesta: A("contesta"),
  voz: A("voz"),
  fijate: A("fíjate"),
  openai: A("openai"),
  todavia: A("todavía"),
  chatgpt: A("chatgpt"),
  reloj0: A("reloj", 0),
  claude2: A("claude", 1),
  antes: A("antes"),
  vale: A("vale"),
  necesitas0: A("necesitas", 0),
  movil: A("móvil"),
  pues: A("pues"),
  si: A("si"),
  wifi: A("wifi"),
  datos: A("datos"),
  funciona: A("funciona"),
  solo0: A("solo", 0),
  solo1: A("solo", 1),
  n14: A("14"),
  dias: A("días"),
  iphone0: A("iphone", 0),
  entrar: A("entrar"),
  puede0: A("puede", 0),
  calendario: A("calendario"),
  recordatorios: A("recordatorios"),
  donde: A("donde"),
  eso: A("eso"),
  crear: A("crear"),
  eventos: A("eventos"),
  desde: A("desde"),
  cambias: A("cambias"),
  modelo: A("modelo"),
  como: A("cómo"),
  actualizas: A("actualizas"),
  iphone1: A("iphone", 1),
  abres: A("abres"),
  reloj2: A("el reloj", 1),
  hablas1: A("hablas", 1),
  solo2: A("solo", 2),
  watchos: A("watchos"),
  n26: A("26"),
  usarias: A("usarías"),
  tonteria: A("tontería"),
  sigueme: A("sígueme"),
  fin: timing.words[timing.words.length - 1].end,
};

export const CUTS = {
  s1: 0,
  s2: T.anthropic - 0.08,
  s3: T.funcionan - 0.08,
  s4: T.no0 - 0.08,
  s5: T.fijate - 0.12,
  s5b: T.claude2 - 0.08,
  s6: T.vale - 0.1,
  s7: T.si - 0.08,
  s8: T.solo1 - 0.08,
  s9: T.puede0 - 0.08,
  s10: T.eso - 0.08,
  s11: T.desde - 0.25,
  s12: T.como - 0.08,
  s12b: T.abres - 0.08,
  s13: T.solo2 - 0.08,
  s14: T.usarias - 0.25,
  s15: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`aw/${f}`);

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
  { at: 0, a: "#1a0d07", b: "#5a2a14", c: "#D9775755" },
  { at: CUTS.s2, a: "#06121a", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s4, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s5, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s6, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s8, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s9, a: "#06140c", b: "#0d4a2a", c: "#3DDC8444" },
  { at: CUTS.s10, a: "#1c0408", b: "#5a0d1a", c: "#FF4D5E44" },
  { at: CUTS.s11, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s12, a: "#1a0d07", b: "#5a2a14", c: "#D9775755" },
  { at: CUTS.s14, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s15, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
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


const Check: React.FC<{ s: number; color?: string }> = ({ s, color = "#28c840" }) => (
  <div style={{ width: 110 * s, height: 110 * s, borderRadius: "50%", background: color, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${color}` }}>
    <svg width={60 * s} height={60 * s} viewBox="0 0 24 24"><path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);


// ---------- mascota a un lado (cambia de lado por bloque) ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "R" },
  { at: CUTS.s4, side: "L" },
  { at: CUTS.s6, side: "R" },
  { at: CUTS.s9, side: "L" },
  { at: CUTS.s12, side: "R" },
  { at: CUTS.s14, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.gratis0, g: "cheer" }, { at: T.anthropic, g: "explain" }, { at: T.gratuito, g: "cheer" },
  { at: T.no0, g: "explain" }, { at: T.fijate, g: "point" }, { at: T.antes, g: "cheer" }, { at: T.vale, g: "shrug" },
  { at: T.pues, g: "explain" }, { at: T.n14, g: "point" }, { at: T.puede0, g: "explain" }, { at: T.eso, g: "shrug" },
  { at: T.desde, g: "point" }, { at: T.como, g: "explain" }, { at: T.hablas1, g: "cheer" }, { at: T.usarias, g: "shrug" },
  { at: T.sigueme, g: "wave" },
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
  const hops = [T.gratis0, T.antes, T.pues, T.hablas1];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (t >= CUTS.s15 + 0.3 || t < 0.9) return null; // en el final saluda dentro del móvil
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
const KEY = new Set(["gratis", "claude", "anthropic", "apple", "watch", "gratuito", "openai", "chatgpt", "antes", "wifi", "datos", "14", "iphone", "calendario", "recordatorios", "eventos", "modelo", "watchos", "26", "noticiasde.ia", "noticiasdeia", "voz"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  const top = t >= CUTS.s15 ? 1240 : 1300;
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




// ---------- Apple Watch (marco) con captura OFICIAL de la app (App Store) dentro ----------
const Watch: React.FC<{ screen: string; s?: number; children?: React.ReactNode }> = ({ screen, s = 1, children }) => {
  const W = 470 * s, H = 560 * s;
  return (
    <div style={{ position: "relative", width: W, height: H + 340 * s }}>
      {/* correa */}
      <div style={{ position: "absolute", left: W * 0.17, top: 0, width: W * 0.66, height: H + 340 * s, borderRadius: 60 * s, background: "linear-gradient(90deg,#e9e3dc,#fbf8f4 50%,#ddd6cf)" }} />
      {/* caja */}
      <div style={{ position: "absolute", left: 0, top: 170 * s, width: W, height: H, borderRadius: 120 * s, background: "linear-gradient(145deg,#c9b89b,#7d6a50 60%,#b8a687)", boxShadow: "0 50px 120px rgba(0,0,0,0.7)" }}>
        <div style={{ position: "absolute", left: 14 * s, top: 14 * s, right: 14 * s, bottom: 14 * s, borderRadius: 108 * s, background: "#000", overflow: "hidden" }}>
          <Img src={S(screen)} style={{ position: "absolute", left: 13 * s, top: 18 * s, width: 416 * s, height: 496 * s }} />
          {children}
        </div>
        {/* corona */}
        <div style={{ position: "absolute", right: -22 * s, top: 120 * s, width: 30 * s, height: 90 * s, borderRadius: 10 * s, background: "linear-gradient(90deg,#8a7656,#d8c7a8)" }} />
      </div>
    </div>
  );
};

const ClaudeIcon: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: 220 * s, height: 220 * s, borderRadius: 52 * s, overflow: "hidden", boxShadow: `0 0 ${80 * s}px ${OR}aa, 0 20px 60px rgba(0,0,0,0.6)` }}>
    <Img src={S("claude_icon.png")} style={{ width: 236 * s, height: 236 * s, margin: -8 * s }} />
  </div>
);

// ---------- ESCENA 1: gancho. Foto real (MacRumors) de la app en el reloj desde el fotograma 0 ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const to = CUTS.s2;
  if (t > to + 0.1) return null;
  const out = ease(t, to - 0.12, 0.12);
  const zin = ease(t, T.muneca - 0.25, 0.6, Easing.inOut(Easing.cubic));
  const sc = 1.05 + t * 0.03 + zin * 0.9;
  const fx = 0.5 + zin * 0.2; // hacia el reloj de la derecha ("Listening")
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 40, top: 560, width: 1000, height: 760, borderRadius: 34, overflow: "hidden", boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 80px ${OR}55`, border: "5px solid rgba(255,255,255,0.85)" }}>
        <Img src={S("mr_hero.jpg")} style={{ position: "absolute", width: 1600, height: 900, left: 500 - 1600 * fx, top: 380 - 450, transform: `scale(${sc * 0.85})`, transformOrigin: `${1600 * fx}px 450px` }} />
      </Abs>
      <Abs style={{ left: 540, top: 380, transform: `translate(-50%, -50%) scale(${0.95 + Math.sin(t * 3) * 0.02}) rotate(${Math.sin(t * 2) * 3}deg)` }}>
        <ClaudeIcon s={1} />
      </Abs>
      <Stamp at={T.gratis0} x={540} y={1150} text="GRATIS" color={GRN} rot={-7} size={110} />
    </AbsoluteFill>
  );
};

// ---------- ESCENA 4: solo voz ----------
const KeyboardOff: React.FC<{ off: number }> = ({ off }) => (
  <div style={{ width: 200, height: 200, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: `5px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 50px ${RED}88` }}>
    <svg width="120" height="120" viewBox="0 0 24 24">
      <rect x="2" y="6" width="20" height="12" rx="2" fill="none" stroke="#fff" strokeWidth="1.8" />
      {[5, 8, 11, 14, 17].map((x) => <rect key={x} x={x} y="9" width="2" height="2" fill="#fff" />)}
      <rect x="7" y="13.5" width="10" height="1.8" fill="#fff" />
      <path d={`M3 3 L${3 + 18 * off} ${3 + 18 * off}`} stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  </div>
);
const VoiceScene: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s4, CUTS.s5);
  if (!on) return null;
  const rings = t > T.hablas0 ? [0, 1, 2] : [];
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 540, top: 820, transform: `translate(-50%,-50%) translateY(${(1 - pin) * 900}px) rotate(${-4 + Math.sin(t * 1.5) * 2}deg)` }}>
        {rings.map((i) => {
          const p = ((t - T.hablas0) * 0.9 + i / 3) % 1;
          return <div key={i} style={{ position: "absolute", left: 235 - 300 * (0.6 + p), top: 450 - 300 * (0.6 + p), width: 600 * (0.6 + p), height: 600 * (0.6 + p), borderRadius: "50%", border: `6px solid ${OR}`, opacity: 1 - p }} />;
        })}
        <Watch screen="watch_call.png" s={1} />
      </Abs>
      <Pop at={T.escribes} until={T.hablas0 - 0.05} x={200} y={420}><KeyboardOff off={ease(t, T.escribes + 0.1, 0.25)} /></Pop>
      <Pop at={T.contesta} x={880} y={420}>
        <div style={{ width: 200, height: 200, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: `5px solid ${GRN}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 50px ${GRN}88` }}>
          <svg width="120" height="120" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
        </div>
      </Pop>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5b: Claude llega antes ----------
const Race: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s5b, CUTS.s6);
  if (!on) return null;
  const row = (label: React.ReactNode, ok: boolean, at: number) => {
    const p = ease(t, at, 0.3);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "26px 30px", borderRadius: 22, background: ok ? "rgba(61,220,132,0.12)" : "rgba(255,77,94,0.12)", border: `4px solid ${ok ? GRN : RED}`, opacity: clamp01(p * 2), transform: `translateX(${(1 - p) * 200}px)` }}>
        {label}
        <div style={{ flex: 1 }} />
        <div style={{ width: 90, height: 90, borderRadius: "50%", background: ok ? GRN : RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="54" height="54" viewBox="0 0 24 24">{ok ? <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M6 6 L18 18 M18 6 L6 18" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />}</svg>
        </div>
      </div>
    );
  };
  return (
    <Abs style={{ left: 90, top: 420, opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.85 + 0.15 * pin})` }}>
      <Card w={900} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="44" height="52" viewBox="0 0 20 24"><rect x="2" y="4" width="16" height="16" rx="5" fill="none" stroke="#fff" strokeWidth="2.2" /><rect x="6" y="0" width="8" height="4" rx="1" fill="#fff" /><rect x="6" y="20" width="8" height="4" rx="1" fill="#fff" /></svg>
          App oficial para Apple Watch
        </div>
        {row(<div style={{ display: "flex", alignItems: "center", gap: 20 }}><ClaudeIcon s={0.42} /><span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff" }}>Claude</span></div>, true, CUTS.s5b + 0.05)}
        {row(<span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff", padding: "10px 4px" }}>ChatGPT</span>, false, CUTS.s5b + 0.25)}
      </Card>
      <Stamp at={T.antes} x={450} y={760} text="PRIMERO" color={GRN} rot={-6} size={96} />
    </Abs>
  );
};

// ---------- ESCENA 6: ¿necesitas el móvil? Pues no (foto real Apple) ----------
const NoPhone: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s6, CUTS.s7);
  if (!on) return null;
  const x = ease(t, T.pues, 0.3, Easing.out(Easing.back(2)));
  return (
    <Abs style={{ left: 80, top: 330, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateX(${(1 - pin) * -1100}px) rotate(-2deg)` }}>
      <div style={{ position: "relative", width: 920, height: 788, borderRadius: 30, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", border: "4px solid rgba(255,255,255,0.8)" }}>
        <Img src={S("watch_iphone.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 920, transform: `scale(${1.25 + (t - CUTS.s6) * 0.03})`, transformOrigin: "30% 55%" }} />
        {x > 0 ? (
          <div style={{ position: "absolute", left: 40, top: 150, width: 330, height: 560, borderRadius: 40, background: `rgba(255,77,94,${0.35 * x})`, border: `8px solid ${RED}`, transform: `scale(${x})` }}>
            <svg width="330" height="560" viewBox="0 0 330 560" style={{ position: "absolute", left: -8, top: -8 }}><path d="M40 40 L290 520 M290 40 L40 520" stroke={RED} strokeWidth="22" strokeLinecap="round" /></svg>
          </div>
        ) : null}
      </div>
    </Abs>
  );
};

// ---------- ESCENA 8: 14 días ----------
const Days: React.FC = () => {
  const { on, pin, pout, t } = useWin(T.n14 - 0.05, CUTS.s9);
  if (!on) return null;
  const p = ease(t, T.n14, 0.7, Easing.out(Easing.cubic));
  const n = Math.round(14 * p);
  const ph = ease(t, T.iphone0 - 0.1, 0.3);
  return (
    <Abs style={{ left: 90, top: 900, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 300}px)` }}>
      <Card w={900} style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ position: "relative", width: 230, height: 230 }}>
          <svg width="230" height="230" viewBox="0 0 100 100" style={{ position: "absolute" }}>
            <circle cx="50" cy="50" r="44" stroke="rgba(255,255,255,0.12)" strokeWidth="9" fill="none" />
            <circle cx="50" cy="50" r="44" stroke={TEAL} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={`${276 * p} 276`} transform="rotate(-90 50 50)" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, color: "#fff" }}>
            <div style={{ fontSize: 96, lineHeight: 1 }}>{n}</div>
            <div style={{ fontSize: 30, color: TEAL }}>días</div>
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 24, opacity: ph, transform: `translateX(${(1 - ph) * 80}px)` }}>
          <svg width="90" height="150" viewBox="0 0 12 20"><rect x="1" y="1" width="10" height="18" rx="2.2" fill="none" stroke="#fff" strokeWidth="1.2" /><rect x="4.5" y="2.4" width="3" height="0.9" rx="0.45" fill="#fff" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", lineHeight: 1.15 }}>Volver a<br />iniciar sesión</div>
        </div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 9: calendario, recordatorios, ubicación ----------
const Perms: React.FC = () => {
  const { on, pout, t } = useWin(CUTS.s9, CUTS.s10);
  if (!on) return null;
  const items: { at: number; label: string; icon: React.ReactNode; col: string }[] = [
    { at: T.calendario, label: "Calendario", col: RED, icon: <svg width="110" height="110" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="#fff" /><rect x="3" y="5" width="18" height="5" rx="2" fill={RED} /><text x="12" y="19" fontSize="8" fontWeight="900" textAnchor="middle" fill="#111" fontFamily="Montserrat">3</text></svg> },
    { at: T.recordatorios, label: "Recordatorios", col: "#2f7bff", icon: <svg width="110" height="110" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#fff" />{[7.5, 12, 16.5].map((y, i) => <g key={y}><circle cx="7.5" cy={y} r="1.8" fill={["#ff9f0a", "#2f7bff", RED][i]} /><rect x="11" y={y - 0.8} width="7" height="1.6" rx="0.8" fill="#bbb" /></g>)}</svg> },
    { at: T.donde, label: "Ubicación", col: GRN, icon: <svg width="110" height="110" viewBox="0 0 24 24"><path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z" fill={GRN} /><circle cx="12" cy="9.5" r="2.8" fill="#fff" /></svg> },
  ];
  return (
    <Abs style={{ left: 60, top: 1000, width: 960, display: "flex", justifyContent: "space-between", opacity: 1 - pout }}>
      {items.map((it, i) => {
        const p = ease(t, it.at - 0.05, 0.3, Easing.out(Easing.back(2)));
        return (
          <div key={i} style={{ width: 300, height: 290, borderRadius: 30, background: "rgba(16,18,24,0.92)", border: `4px solid ${it.col}`, boxShadow: `0 0 40px ${it.col}66, 0 30px 80px rgba(0,0,0,0.6)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${p})`, opacity: clamp01(p * 3) }}>
            {it.icon}
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 32, color: "#fff" }}>{it.label}</div>
          </div>
        );
      })}
    </Abs>
  );
};

// ---------- ESCENA 10: no puede crear eventos ----------
const NoCreate: React.FC = () => {
  const { on, pin, pout, t } = useWin(A("no", 3) - 0.05, CUTS.s11);
  if (!on) return null;
  const x = ease(t, T.crear + 0.1, 0.3);
  return (
    <Abs style={{ left: 540, top: 1050, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * pin})`, opacity: clamp01(pin * 2) * (1 - pout) }}>
      <div style={{ position: "relative", padding: "30px 54px", borderRadius: 26, background: "#2f7bff", fontFamily: UI, fontWeight: 700, fontSize: 50, color: "#fff", display: "flex", alignItems: "center", gap: 20, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <svg width="54" height="54" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></svg>
        Crear evento
        <svg width="560" height="140" viewBox="0 0 560 140" style={{ position: "absolute", left: -10, top: -10 }}><path d={`M20 120 L${20 + 520 * x} ${120 - 100 * x}`} stroke={RED} strokeWidth="16" strokeLinecap="round" /></svg>
      </div>
    </Abs>
  );
};

// ---------- ESCENA 12b: abres la app en el reloj y le hablas ----------
const OpenApp: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s12b, CUTS.s13);
  if (!on) return null;
  const tap = T.abres + 0.45;
  const talking = t >= T.hablas1 - 0.05;
  const fp = ease(t, CUTS.s12b + 0.1, tap - CUTS.s12b - 0.1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 540, top: 800, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * pin}) rotate(3deg)` }}>
        <Watch screen={talking ? "watch_call.png" : "watch_home.png"} s={1} />
        {!talking ? (
          <div style={{ position: "absolute", left: 192 + (1 - fp) * 260, top: 342 + (1 - fp) * 260, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.55)", border: "4px solid #fff", transform: `scale(${t > tap && t < tap + 0.2 ? 0.8 : 1})`, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }} />
        ) : null}
      </Abs>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 14: ¿lo usarías o tontería? ----------
const Poll: React.FC = () => {
  const { on, pin, pout, t } = useWin(CUTS.s14, CUTS.s15);
  if (!on) return null;
  const b = (label: string, col: string, at: number) => {
    const p = ease(t, at, 0.25, Easing.out(Easing.back(2)));
    return <div style={{ flex: 1, padding: "34px 0", textAlign: "center", borderRadius: 24, background: col, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", transform: `scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2), boxShadow: `0 0 50px ${col}88` }}>{label}</div>;
  };
  return (
    <AbsoluteFill style={{ opacity: 1 - pout }}>
      <Abs style={{ left: 90, top: 360, width: 900, height: 506, borderRadius: 30, overflow: "hidden", transform: `scale(${0.85 + 0.15 * pin})`, opacity: clamp01(pin * 2), border: "4px solid rgba(255,255,255,0.8)", boxShadow: "0 50px 120px rgba(0,0,0,0.7)" }}>
        <Img src={S("mr_hero.jpg")} style={{ width: 900, height: 506 }} />
      </Abs>
      <Abs style={{ left: 90, top: 940, width: 900, display: "flex", gap: 30 }}>
        {b("LO USARÍA", GRN, T.usarias)}
        {b("TONTERÍA", RED, T.tonteria)}
      </Abs>
    </AbsoluteFill>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>noticiasde.ia</div>
  </Abs>
);

const useShake = () => {
  const { t } = useT();
  const hits = [T.gratis0, CUTS.s5, T.openai, T.antes, T.pues, T.crear];
  let dx = 0, dy = 0;
  hits.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};

export const AppleWatchReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        {/* 2: 9to5Mac, titular */}
        <Browser src="9to5.png" url="9to5mac.com/2026/12/01/anthropic-just-released-the-first-claude-app…" from={CUTS.s2} to={CUTS.s3} h={820} enterFrom="right"
          focus={[{ at: CUTS.s2, x: 540, y: 560, z: 1.0 }, { at: T.sacar - 0.2, x: 420, y: 520, z: 1.35 }]}
          hl={[{ at: T.sacar, x: 48, y: 481, w: 747, h: 55, color: OR }, { at: T.watch0, x: 48, y: 536, w: 330, h: 55, color: OR }]} />
        {/* 3: soporte oficial, todos los planes y Free */}
        <Browser src="soporte.png" url="support.claude.com/en/articles/…-use-claude-for-apple-watch" from={CUTS.s3} to={CUTS.s4} h={760} enterFrom="zoom"
          focus={[{ at: CUTS.s3, x: 640, y: 430, z: 1.5 }, { at: T.gratuito - 0.2, x: 660, y: 425, z: 2.2 }]}
          hl={[{ at: T.funcionan, x: 529, y: 405, w: 142, h: 19 }, { at: T.gratuito, x: 680, y: 405, w: 31, h: 19, color: GRN }]} />
        <VoiceScene />
        {/* 5: re-gancho. 9to5Mac: Anthropic se adelanta a OpenAI */}
        <Browser src="9to5.png" url="9to5mac.com/2026/12/01/anthropic-just-released-the-first-claude-app…" from={CUTS.s5} to={CUTS.s5b} h={700} enterFrom="zoom" rot={-1.5}
          focus={[{ at: CUTS.s5, x: 330, y: 1060, z: 1.4 }, { at: T.openai - 0.2, x: 230, y: 1090, z: 2.3 }]}
          hl={[{ at: T.openai, x: 48, y: 1077, w: 345, h: 25, color: RED }]} />
        <Race />
        <NoPhone />
        {/* 7: soporte, funciona sin iPhone con wifi o datos */}
        <Browser src="soporte.png" url="support.claude.com/en/articles/…-use-claude-for-apple-watch" from={CUTS.s7} to={CUTS.s8} h={700} enterFrom="right"
          focus={[{ at: CUTS.s7, x: 560, y: 1360, z: 1.7 }, { at: T.wifi - 0.2, x: 700, y: 1362, z: 2.1 }]}
          hl={[{ at: T.si, x: 324, y: 1353, w: 322, h: 19 }, { at: T.wifi, x: 736, y: 1353, w: 108, h: 19, color: TEAL }]} />
        {/* 8: cada 14 días */}
        <Browser src="soporte.png" url="support.claude.com/en/articles/…-use-claude-for-apple-watch" from={CUTS.s8} to={CUTS.s9} h={560} y={300} enterFrom="left"
          focus={[{ at: CUTS.s8, x: 470, y: 1105, z: 2.0 }]}
          hl={[{ at: T.n14 - 0.1, x: 375, y: 1100, w: 141, h: 19, color: TEAL }]} />
        <Days />
        {/* 9: ubicación, calendario y recordatorios */}
        <Browser src="soporte.png" url="support.claude.com/en/articles/…-use-claude-for-apple-watch" from={CUTS.s9} to={CUTS.s10} h={640} y={300} enterFrom="zoom"
          focus={[{ at: CUTS.s9, x: 520, y: 1790, z: 1.7 }]}
          hl={[{ at: T.puede0 + 0.1, x: 324, y: 1798, w: 384, h: 19, color: GRN }]} />
        <Perms />
        {/* 10: no puede crear eventos */}
        <Browser src="soporte.png" url="support.claude.com/en/articles/…-use-claude-for-apple-watch" from={CUTS.s10} to={CUTS.s11} h={600} y={300} enterFrom="right" rot={1}
          focus={[{ at: CUTS.s10, x: 590, y: 2110, z: 1.7 }]}
          hl={[{ at: T.crear - 0.1, x: 324, y: 2102, w: 529, h: 19, color: RED }]} />
        <NoCreate />
        {/* 11: cambias el modelo desde el reloj */}
        <Browser src="9to5.png" url="9to5mac.com/2026/12/01/anthropic-just-released-the-first-claude-app…" from={CUTS.s11} to={CUTS.s12} h={640} y={300} enterFrom="left"
          focus={[{ at: CUTS.s11, x: 400, y: 1170, z: 2.0 }]}
          hl={[{ at: T.cambias, x: 218, y: 1176, w: 362, h: 25, color: TEAL }]} />
        <Pop at={T.modelo - 0.1} until={CUTS.s12 - 0.05} x={540} y={1110}>
          <div style={{ display: "flex", gap: 18 }}>
            {["Modelo", "Voz", "Idioma"].map((x, i) => <div key={x} style={{ padding: "18px 30px", borderRadius: 20, background: i === 0 ? TEAL : "rgba(16,18,24,0.92)", border: `3px solid ${TEAL}`, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: i === 0 ? "#05161a" : "#fff" }}>{x}</div>)}
          </div>
        </Pop>
        {/* 12: App Store, actualizas Claude */}
        <Browser src="appstore_es.png" url="apps.apple.com/es/app/claude-by-anthropic/id6473753684" from={CUTS.s12} to={CUTS.s12b} h={760} enterFrom="zoom"
          focus={[{ at: CUTS.s12, x: 540, y: 300, z: 1.2 }, { at: T.iphone1 - 0.2, x: 460, y: 900, z: 1.9 }]}
          hl={[{ at: T.actualizas, x: 514, y: 97, w: 326, h: 41, color: OR }, { at: T.iphone1, x: 356, y: 928, w: 186, h: 26, color: OR }]} />
        <OpenApp />
        {/* 13: watchOS 26 */}
        <Browser src="soporte.png" url="support.claude.com/en/articles/…-use-claude-for-apple-watch" from={CUTS.s13} to={CUTS.s14} h={600} y={330} enterFrom="right"
          focus={[{ at: CUTS.s13, x: 470, y: 780, z: 2.0 }]}
          hl={[{ at: T.watchos, x: 499, y: 771, w: 138, h: 19, color: YEL }]} />
        <Poll />
        {t >= CUTS.s15 - 0.05 ? <FollowPhone tIn={CUTS.s15} tTap={T.sigueme + 1.4} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/claude-apple-watch.wav")} /> : null}
    </AbsoluteFill>
  );
};
