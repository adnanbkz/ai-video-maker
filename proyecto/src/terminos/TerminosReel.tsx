// Reel "6 términos de IA que oyes en todas las noticias", 2026-11-29 (v2, 2026-12-02). Voz de Adnan.
// v2: imágenes reales fáciles de entender (titulares reales con el término marcado, mesa de mezclas, servidores,
// Tiktokenizer, taxímetro, libros, portátil, Mona Lisa, juzgado de Nueva York, mazo) y zoom SIEMPRE centrado en lo marcado.
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Abs, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../terminos-ia.timing.json";
import envJson from "../terminos-ia.env.json";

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
const NV = "#76B900";
const TEAL = "#14D3D6";
const YEL = "#FFD84A";
const RED = "#FF4D5E";
const INK = "#0B0E14";


const T = {
  noticias: A("noticias", 0), seis: A("6"), enganar: A("engañar"), primero: A("primero"), numeritos: A("numeritos"),
  ajusta: A("ajusta"), aprende: A("aprende"), grande: A("grande"), meta: A("meta"), llama: A("llama"), n400: A("400.000"),
  parametros1: A("parámetros", 1), listo: A("listo"), caro: A("caro"), segundo: A("segundo"), tokens0: A("tokens", 0),
  lee0: A("lee", 0), trocitos: A("trocitos"), increible: A("increíblemente"), cuatro: A("4"), por1: A("por", 1),
  cobran: A("cobran"), contexto: A("contexto"), memoria: A("memoria"), todo: A("todo", 0), cabe: A("cabe"), chat: A("chat"),
  cuando0: A("cuando", 0), llena: A("llena"), olvida: A("olvida"), pero1: A("pero", 1), ojo: A("ojo"), util: A("útil"),
  fine: A("fine-tuning"), coges: A("coges"), sabe: A("sabe"), reentrenas: A("reentrenas"), ejemplos: A("ejemplos"), hable: A("hable"), empresa: A("empresa"), domine: A("domine"),
  modelo3: A("modelo", 3), local: A("local"), ordenador: A("ordenador"), sin0: A("sin", 0), internet: A("internet"), datos: A("datos"), nadie: A("nadie"),
  con1: A("con", 1), ollama: A("ollama"), minutos: A("minutos"), sexta: A("sexta"), alucinacion: A("alucinación"),
  inventa: A("inventa"), algo: A("algo"), seguridad: A("seguridad"), unos: A("unos"), abogados: A("abogados"), york: A("york"), juicio: A("juicio"),
  chatgpt: A("chatgpt"), ninguno: A("ninguno"), multaron: A("multaron"), asi: A("así"), suena: A("suena"), seguro: A("seguro"),
  compruebalo: A("compruébalo"), dos: A("dos"), termino: A("término"), leo: A("leo"), comentarios: A("comentarios"),
  sigueme: A("sígueme"), fin: timing.words[timing.words.length - 1].end,
};


export const CUTS = {
  s1: 0, s2: T.primero - 0.08, s3: T.grande - 0.4, s4: T.parametros1 - 0.3, s5: T.segundo - 0.08, s6: T.increible - 0.1,
  s7: T.por1 - 0.1, s8: T.contexto - 0.1, s9: T.pero1 - 0.1, s10: T.fine - 0.1, s11: T.coges - 0.08, s12: T.modelo3 - 0.1,
  s13: T.sin0 - 0.1, s14: T.con1 - 0.08, s15: T.sexta - 0.15, s16: T.unos - 0.1, s17: T.ninguno - 0.1, s18: T.asi - 0.1,
  s19: T.termino - 0.12, s20: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);


const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const S = (f: string) => staticFile(`terminos/${f}`);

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
  { at: 0, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s2, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s3, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s4, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s5, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s7, a: "#1a0f05", b: "#5a2f00", c: "#FF9F4344" },
  { at: CUTS.s8, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s9, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s10, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s11, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s12, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
  { at: CUTS.s15, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s16, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s18, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s19, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s20, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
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

// ---------- foto o captura real. El zoom deja SIEMPRE el foco en el centro del recuadro (sin topes) ----------
type Z = { at: number; x: number; y: number; z: number };
type Mark = { at: number; r: number[][]; color?: string; until?: number; box?: boolean };
type PinT = { at: number; x: number; y: number; until?: number; node: React.ReactNode };
const BAR = 56;
const Shot: React.FC<{
  src: string; from: number; to: number; x?: number; y?: number; w?: number; h: number;
  imgW: number; imgH: number; fit?: "cover" | "width"; focus?: Z[]; marks?: Mark[]; pins?: PinT[];
  url?: string; fill?: string; enterFrom?: "bottom" | "left" | "right" | "zoom"; drift?: number; children?: React.ReactNode;
}> = ({ src, from, to, x = 60, y = 420, w = 960, h, imgW, imgH, fit = "cover", focus = [], marks = [], pins = [], url, fill, enterFrom = "bottom", drift = 0.02, children }) => {
  const { on, pin, pout, t } = useWin(from, to);
  const sp = useSp();
  if (!on) return null;
  const bodyH = h - (url ? BAR : 0);
  const k = fit === "cover" ? Math.max(w / imgW, bodyH / imgH) : w / imgW;
  let f: Z = focus[0] ?? { at: from, x: imgW / 2, y: imgH / 2, z: 1 };
  for (let i = 1; i < focus.length; i++) {
    const p = ease(t, focus[i].at, 0.5, Easing.inOut(Easing.cubic));
    if (p > 0) f = { at: 0, x: f.x + (focus[i].x - f.x) * p, y: f.y + (focus[i].y - f.y) * p, z: f.z + (focus[i].z - f.z) * p };
  }
  const z = f.z * (1 + Math.max(0, t - from) * drift);
  const sc = k * z;
  // el punto de foco cae exactamente en el centro del recuadro
  const tx = w / 2 - f.x * sc;
  const ty = bodyH / 2 - f.y * sc;
  const enter =
    enterFrom === "left" ? `translateX(${(1 - pin) * -1100}px)` :
    enterFrom === "right" ? `translateX(${(1 - pin) * 1100}px)` :
    enterFrom === "zoom" ? `scale(${0.4 + 0.6 * pin})` :
    `translateY(${(1 - pin) * 900}px)`;
  return (
    <Abs style={{ left: x, top: y, width: w, height: h, opacity: clamp01(pin * 2) * (1 - pout), transform: `${enter} scale(${1 - pout * 0.08})`, transformOrigin: "50% 50%" }}>
      <div style={{ width: w, height: h, borderRadius: 24, overflow: "hidden", background: fill ?? "#111", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.14)" }}>
        {url ? (
          <div style={{ height: BAR, background: "#202124", display: "flex", alignItems: "center", gap: 9, padding: "0 18px" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
            <div style={{ marginLeft: 14, display: "flex", alignItems: "center", gap: 10, flex: 1, height: 38, borderRadius: 19, background: "#35363a", padding: "0 18px", fontFamily: UI, fontWeight: 500, fontSize: 23, color: "#e8eaed", whiteSpace: "nowrap", overflow: "hidden" }}>
              <svg width="15" height="17" viewBox="0 0 24 24"><path fill="#9aa0a6" d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 9V6a3 3 0 1 1 6 0v4z" /></svg>
              {url}
            </div>
          </div>
        ) : null}
        <div style={{ position: "relative", width: w, height: bodyH, overflow: "hidden" }}>
          {fill ? null : <Img src={S(src)} style={{ position: "absolute", left: -60, top: -60, width: w + 120, height: bodyH + 120, objectFit: "cover", filter: "blur(30px) brightness(0.5)" }} />}
          <div style={{ position: "absolute", left: 0, top: 0, width: imgW, height: imgH, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
            <Img src={S(src)} style={{ width: imgW, height: imgH, display: "block" }} />
            {marks.map((m, i) => {
              const p = ease(t, m.at, 0.3);
              if (p <= 0 || (m.until !== undefined && t > m.until)) return null;
              const col = m.color ?? YEL;
              return m.r.map((r, j) => m.box ? (
                <div key={`${i}-${j}`} style={{ position: "absolute", left: r[0] - 6, top: r[1] - 2, width: (r[2] + 12) * p, height: r[3] + 4, border: `${5 / sc}px solid ${col}`, borderRadius: 8 / sc, background: `${col}30`, boxShadow: `0 0 ${24 / sc}px ${col}` }} />
              ) : (
                <div key={`${i}-${j}`} style={{ position: "absolute", left: r[0] - 4, top: r[1] + 2, width: (r[2] + 8) * p, height: r[3] - 2, background: col, mixBlendMode: "multiply", borderRadius: 3 }} />
              ));
            })}
            {pins.map((q, i) => {
              if (t < q.at - 0.02 || (q.until !== undefined && t > q.until + 0.15)) return null;
              const p = sp(q.at, 260, 13) * (1 - ease(t, q.until ?? 999, 0.15));
              return <div key={i} style={{ position: "absolute", left: q.x, top: q.y, transformOrigin: "50% 100%", transform: `translate(-50%, -100%) scale(${p / sc})` }}>{q.node}</div>;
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

const STK: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK, background: YEL, padding: "10px 28px", borderRadius: 18, border: "4px solid #fff", boxShadow: "0 16px 40px rgba(0,0,0,0.55)", whiteSpace: "nowrap" };
const STK_D: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff", background: "rgba(0,0,0,0.78)", padding: "10px 28px", borderRadius: 18, border: "3px solid rgba(255,255,255,0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.55)", whiteSpace: "nowrap" };
const CheckIcon: React.FC<{ s?: number; c?: string }> = ({ s = 50, c = INK }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={c} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Pill: React.FC<{ at: number; until?: number; x: number; y: number; color: string; icon: React.ReactNode; text: string }> = ({ at, until, x, y, color, icon, text }) => (
  <Pop at={at} until={until} x={x} y={y}>
    <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(0,0,0,0.8)", border: `4px solid ${color}`, borderRadius: 22, padding: "10px 28px 10px 12px", boxShadow: `0 0 40px ${color}66`, whiteSpace: "nowrap" }}>
      <div style={{ width: 70, height: 70, borderRadius: 16, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK }}>{icon}</div>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#fff" }}>{text}</span>
    </div>
  </Pop>
);

// ---------- ESCENA 1: gancho. Titulares REALES con la jerga marcada justo encima de la palabra + las 6 palabras ----------
const WORDS6 = ["PARÁMETROS", "TOKENS", "CONTEXTO", "FINE-TUNING", "MODELO LOCAL", "???"];
const HEADS = [
  { src: "v2/hd_param.png", url: "xatakamovil.com", w: 735.33, h: 144, at: -0.4, col: YEL, from: "left" as const, marks: [{ at: -0.12, r: [[247, 77, 166, 34]] }] },
  { src: "v2/hd_tokens.png", url: "wwwhatsnew.com", w: 546.66, h: 126, at: 0.3, col: "#5EEAD4", from: "right" as const, marks: [{ at: 0.5, r: [[138, 35, 72, 36]] }, { at: 0.75, r: [[233, 35, 214, 36]] }] },
  { src: "v2/hd_aluc.png", url: "xataka.com", w: 735.33, h: 188, at: 0.85, col: "#FF8A95", from: "left" as const, marks: [{ at: 1.1, r: [[82, 33, 200, 34]] }] },
];
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS.s2 + 0.1) return null;
  const out = ease(t, CUTS.s2 - 0.12, 0.12);
  const CW = 1000;
  let yy = 300;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {HEADS.map((hd, i) => {
        const hh = BAR + (CW * hd.h) / hd.w;
        const top = yy;
        yy += hh + 26;
        return <Shot key={i} src={hd.src} url={hd.url} from={hd.at} to={T.seis - 0.02} x={40} y={top} w={CW} h={hh} imgW={hd.w} imgH={hd.h} fit="width" fill="#fff" drift={0} enterFrom={hd.from} marks={hd.marks.map((m) => ({ ...m, color: hd.col }))} />;
      })}
      {WORDS6.map((w, i) => {
        const at = T.seis + i * 0.12;
        const p = sp(at, 260, 13);
        if (t < at) return null;
        const last = i === 5;
        const shake = last && t > T.enganar ? Math.sin(t * 60) * 10 * (1 - ease(t, T.enganar + 0.3, 0.3)) : 0;
        const col = last ? RED : [YEL, TEAL, "#8B7CFF", NV, "#FF9F43"][i];
        const x = i % 2 === 0 ? 320 : 790;
        const y = 420 + Math.floor(i / 2) * 210;
        return (
          <Abs key={i} style={{ left: x + shake, top: y, transform: `translate(-50%, -50%) scale(${p}) rotate(${(i % 2 ? 3 : -3) + (last && t > T.enganar ? 6 : 0)}deg)` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: last ? 70 : 46, color: INK, background: col, padding: "16px 28px", borderRadius: 18, whiteSpace: "nowrap", boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 40px ${col}88`, border: "5px solid #fff" }}>
              <span style={{ opacity: 0.55, marginRight: 14 }}>{i + 1}</span>{w}
            </div>
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// número de término (arriba): 1/6, 2/6...
const TermTag: React.FC<{ n: number; label: string; from: number; to: number; color: string }> = ({ n, label, from, to, color }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < from - 0.02 || t > to + 0.1) return null;
  const p = sp(from, 240, 14);
  const o = 1 - ease(t, to - 0.12, 0.12);
  return (
    <Abs style={{ left: 540, top: 330, transform: `translate(-50%, -50%) scale(${p})`, opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontWeight: 900, fontSize: 58, color: "#fff", background: "rgba(0,0,0,0.6)", border: `4px solid ${color}`, borderRadius: 24, padding: "12px 30px", boxShadow: `0 0 50px ${color}66`, whiteSpace: "nowrap" }}>
        <span style={{ background: color, color: INK, borderRadius: 14, padding: "0 16px" }}>{n}/6</span>{label}
      </div>
    </Abs>
  );
};

// ---------- ESCENA 2: parámetros = los botones de una mesa de mezclas que el modelo va ajustando ----------
const KNOBS = [
  { x: 240, y: 770, a: 0.82, b: 0.91 }, { x: 510, y: 850, a: -1.37, b: -1.12 }, { x: 810, y: 930, a: 0.05, b: 0.18 }, { x: 1100, y: 1030, a: 2.11, b: 1.87 },
];
const fmt = (v: number) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2).replace(".", ",");
const Params: React.FC = () => {
  const { t } = useT();
  const learn = ease(t, T.ajusta - 0.05, 0.9);
  return (
    <Shot src="v2/mixer.jpg" from={CUTS.s2} to={CUTS.s3} y={410} h={780} imgW={1920} imgH={1280} enterFrom="right" drift={0.012}
      focus={[{ at: CUTS.s2, x: 860, y: 700, z: 1 }, { at: T.ajusta - 0.25, x: 650, y: 880, z: 1.3 }]}
      pins={KNOBS.map((kb, i) => ({
        at: T.numeritos - 0.05 + i * 0.1, x: kb.x, y: kb.y - 30, node: (
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: INK, background: YEL, padding: "4px 14px", borderRadius: 12, border: "3px solid #fff", boxShadow: "0 10px 30px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>
            {fmt(kb.a + (kb.b - kb.a) * learn + (learn > 0 && learn < 1 ? Math.sin(t * 22 + i * 2) * 0.35 * (1 - learn) : 0))}
          </div>
        ),
      }))}>
      <Pop at={T.numeritos + 0.45} x={480} y={700}><div style={STK}>1 botón = 1 parámetro</div></Pop>
    </Shot>
  );
};

// ---------- ESCENA 3: titular real (Xataka Móvil): Meta, Llama 3.1, medio billón de parámetros ----------
const LlamaHead: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on } = useWin(CUTS.s3, CUTS.s4);
  if (!on) return null;
  const n = Math.round(405 * ease(t, T.n400 - 0.05, 0.8, Easing.out(Easing.cubic)));
  const out = 1 - ease(t, CUTS.s4 - 0.14, 0.14);
  return (
    <>
      <Shot src="v2/hd_param.png" url="xatakamovil.com" from={CUTS.s3} to={CUTS.s4} y={420} h={BAR + 340} imgW={735.33} imgH={144} fit="width" fill="#fff" drift={0.01} enterFrom="zoom"
        focus={[{ at: CUTS.s3, x: 367.7, y: 72, z: 1 }, { at: T.meta - 0.3, x: 64.5, y: 50, z: 2.3 }, { at: T.llama - 0.25, x: 550.5, y: 50, z: 2.3 }, { at: T.n400 - 0.3, x: 220.5, y: 94, z: 1.75 }]}
        marks={[{ at: T.meta, r: [[28, 33, 73, 34]], color: "#9CC8FF" }, { at: T.llama, r: [[487, 33, 127, 34]], color: "#5EEAD4" }, { at: T.n400, r: [[28, 77, 385, 34]], color: YEL }]} />
      <Pop at={T.meta} until={T.n400 - 0.15} x={540} y={1000}>
        <div style={{ background: "#fff", borderRadius: 26, padding: "22px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}><Img src={S("v2/meta_logo.png")} style={{ height: 80, display: "block" }} /></div>
      </Pop>
      {t >= T.n400 - 0.05 ? (
        <Abs style={{ left: 0, right: 0, top: 910, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${sp(T.n400 - 0.05, 260, 13)})` }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 92, color: YEL, textShadow: `0 0 40px ${YEL}88, 0 6px 0 #000`, whiteSpace: "nowrap" }}>{n}.000.000.000</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", marginTop: 4 }}>parámetros</div>
        </Abs>
      ) : null}
    </>
  );
};

// ---------- ESCENA 4: más parámetros = más listo, pero más caro de mover (servidores reales) ----------
const Servers: React.FC = () => (
  <>
    <Shot src="v2/servers.jpg" from={CUTS.s4} to={CUTS.s5} y={420} h={700} imgW={1920} imgH={1275} enterFrom="right" drift={0.05}
      focus={[{ at: CUTS.s4, x: 760, y: 600, z: 1 }]}>
      <Pop at={T.parametros1 + 0.3} x={480} y={74}><div style={STK_D}>Para moverlo: servidores así</div></Pop>
    </Shot>
    <Pill at={T.listo - 0.1} until={CUTS.s5} x={290} y={1190} color={NV} icon={<BrainIcon />} text="+ listo" />
    <Pill at={T.caro - 0.1} until={CUTS.s5} x={790} y={1190} color={RED} icon="$" text="+ caro" />
  </>
);

const BrainIcon: React.FC = () => (
  <svg width="60" height="60" viewBox="0 0 24 24"><path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3 3 3 0 0 0 3-1V4a3 3 0 0 0-3-1zm6 0a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 3 3 0 0 1-3-1V4a3 3 0 0 1 3-1z" fill={INK} /></svg>
);

// ---------- ESCENA 5: la IA no lee palabras, lee trocitos (corte real de Tiktokenizer, GPT-4o) ----------
const PIECES = [
  { s: "In", c: "#8FD3FF" }, { s: "cre", c: "#FFD84A" }, { s: "íble", c: "#9DB8FF" }, { s: "mente", c: "#8BE8A8" },
];

const Split: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(CUTS.s5, CUTS.s6);
  if (!on) return null;
  const crossed = ease(t, T.lee0, 0.25);
  const split = sp(T.trocitos - 0.05, 200, 11);
  return (
    <Abs style={{ left: 0, right: 0, top: 470, opacity: clamp01(pin * 2) * (1 - pout) }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>
        <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff", background: "rgba(0,0,0,0.55)", borderRadius: 22, padding: "14px 40px" }}>
          palabras
          <div style={{ position: "absolute", left: 30, top: "52%", height: 10, width: `${crossed * 88}%`, background: RED, borderRadius: 5, boxShadow: `0 0 20px ${RED}` }} />
        </div>
        <div style={{ display: "flex", gap: 14 * split }}>
          {PIECES.map((p, i) => (
            <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 92, color: INK, background: p.c, padding: "18px 10px", borderRadius: 16, transform: `translateY(${Math.sin(i * 2 + 1) * 40 * split}px) rotate(${(i - 1.5) * 4 * split}deg)`, boxShadow: `0 20px 40px rgba(0,0,0,0.5)` }}>{p.s}</div>
          ))}
        </div>
      </div>
    </Abs>
  );
};

// ---------- ESCENA 6: Tiktokenizer real: "Increíblemente" = 4 tokens (zoom centrado en la palabra y el contador) ----------
const Tokenizer: React.FC = () => (
  <Shot src="v2/tokens4x.png" url="tiktokenizer.vercel.app" from={CUTS.s6} to={CUTS.s7} y={430} h={BAR + 600} imgW={544} imgH={300} fit="width" fill="#fff" enterFrom="zoom" drift={0.02}
    focus={[{ at: CUTS.s6, x: 96, y: 168, z: 2.1 }]}
    marks={[{ at: T.increible + 0.15, r: [[27, 204, 141, 24]], color: "#E0A800", box: true }, { at: T.cuatro - 0.05, r: [[23, 101, 96, 50]], color: NV, box: true }]} />
);
// ---------- ESCENA 7: por tokens te cobran, como un taxímetro (foto real) ----------
const Taxi: React.FC = () => {
  const { t } = useT();
  return (
    <Shot src="v2/taxi.jpg" from={CUTS.s7} to={CUTS.s8} y={430} h={720} imgW={1920} imgH={1185} enterFrom="left" drift={0.03}
      focus={[{ at: CUTS.s7, x: 1130, y: 600, z: 1.15 }, { at: T.cobran - 0.3, x: 1250, y: 590, z: 1.55 }]}>
      {PIECES.map((p, i) => {
        const at = CUTS.s7 + 0.15 + i * 0.17;
        if (t < at || t > at + 0.62) return null;
        const fall = ease(t, at, 0.5, Easing.in(Easing.quad));
        return (
          <Abs key={i} style={{ left: 480 + (i - 1.5) * 70, top: -90 + fall * 420, transform: `translateX(-50%) rotate(${(i - 1.5) * 8}deg) scale(${1 - fall * 0.4})`, opacity: 1 - ease(t, at + 0.42, 0.18) }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 56, color: INK, background: p.c, padding: "8px 12px", borderRadius: 12, boxShadow: "0 12px 30px rgba(0,0,0,0.6)" }}>{p.s}</div>
          </Abs>
        );
      })}
      <Pop at={T.cobran - 0.05} x={480} y={640}><div style={STK}>Pagas por cada token</div></Pop>
    </Shot>
  );
};

// ---------- ESCENA 8-9: contexto = memoria del chat; cuando se llena, olvida lo primero ----------
const MSGS = [
  { me: true, s: "Me llamo Adri y soy de Málaga" },
  { me: false, s: "¡Encantado, Adri! ¿En qué te ayudo?" },
  { me: true, s: "Hazme un plan para estudiar redes" },
  { me: false, s: "Lunes: subnetting. Martes: VLANs…" },
  { me: true, s: "Y ahora pásalo a tabla" },
  { me: false, s: "Hecho. ¿Algo más?" },
  { me: true, s: "¿Cómo me llamo?" },
  { me: false, s: "Lo siento, no lo sé." },
];
const Context: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(CUTS.s8, CUTS.s9);
  if (!on) return null;
  // mensajes que van llegando
  const times = [CUTS.s8 + 0.15, T.memoria - 0.1, T.memoria + 0.35, T.todo, T.cabe, T.chat, T.olvida - 0.35, T.olvida + 0.15];
  const fill = ease(t, CUTS.s8 + 0.2, T.llena - CUTS.s8 + 0.1, Easing.inOut(Easing.quad));
  const forget = ease(t, T.olvida - 0.15, 0.4);
  const full = fill > 0.97;
  return (
    <Abs style={{ left: 90, top: 400, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 500}px)` }}>
      <div style={{ display: "flex", gap: 24 }}>
        <Card w={760} style={{ padding: 24, height: 740, overflow: "hidden" }}>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 26, color: "#9aa0a6", marginBottom: 14 }}>Chat</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {MSGS.map((m, i) => {
              if (t < times[i]) return null;
              const p = sp(times[i], 260, 16);
              const lost = i < 2 ? forget : 0;
              return (
                <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: 560, fontFamily: UI, fontWeight: 500, fontSize: 30, color: "#fff", background: m.me ? "#2f6feb" : "#2a2d35", padding: "14px 22px", borderRadius: 22, transform: `scale(${p})`, transformOrigin: m.me ? "right" : "left", opacity: 1 - lost * 0.85, filter: `blur(${lost * 5}px)`, outline: lost > 0.3 ? `3px dashed ${RED}` : "none", position: "relative" }}>
                  {m.s}
                </div>
              );
            })}
          </div>
        </Card>
        {/* barra de contexto */}
        <div style={{ width: 110, height: 740, borderRadius: 26, background: "rgba(0,0,0,0.6)", border: "2px solid rgba(255,255,255,0.15)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${fill * 100}%`, background: full ? `linear-gradient(0deg, ${RED}, #ff8a95)` : `linear-gradient(0deg, ${TEAL}, #7FB3FF)`, boxShadow: `0 0 40px ${full ? RED : TEAL}` }} />
          <div style={{ position: "absolute", top: 20, left: 0, right: 0, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#fff" }}>{Math.round(fill * 100)}%</div>
        </div>
      </div>
      {full ? <Pop at={T.llena + 0.1} until={CUTS.s9 - 0.1} x={430} y={800}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", background: RED, padding: "10px 26px", borderRadius: 16, whiteSpace: "nowrap" }}>Contexto lleno</div></Pop> : null}
    </Abs>
  );
};

// ---------- ESCENA 9: re-gancho ----------
const Rehook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < CUTS.s9 - 0.02 || t > CUTS.s10 + 0.1) return null;
  const p = sp(CUTS.s9, 220, 10);
  const o = 1 - ease(t, CUTS.s10 - 0.12, 0.12);
  return (
    <Abs style={{ left: 540, top: 720, transform: `translate(-50%, -50%) scale(${p})`, opacity: o }}>
      <svg width="420" height="420" viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 0 40px ${RED})` }}>
        <path d="M12 2 L23 21 H1 Z" fill={RED} stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
        <rect x="11" y="8" width="2" height="7" rx="1" fill="#fff" />
        <circle cx="12" cy="18" r="1.3" fill="#fff" />
      </svg>
    </Abs>
  );
};

// ---------- ESCENA 10-11: fine-tuning: modelo general -> tus ejemplos -> habla como tu empresa ----------
const QA = [
  { q: "¿Hacéis envíos?", a: "Sí, gratis desde 30 €" },
  { q: "¿Horario?", a: "De 10 a 20 h" },
  { q: "¿Devoluciones?", a: "30 días, sin líos" },
];
const FT1 = T.reentrenas - 0.1;
const FT2 = T.hable - 0.25;
const Examples: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(FT1, FT2);
  if (!on) return null;
  const done = ease(t, FT2 - 0.62, 0.3);
  return (
    <Abs style={{ left: 70, top: 420, width: 940, opacity: clamp01(pin * 2) * (1 - pout) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", textAlign: "center", marginBottom: 20 }}>Tus ejemplos</div>
      {QA.map((e, i) => {
        const at = FT1 + 0.08 + i * 0.2;
        if (t < at) return null;
        const p = sp(at, 240, 15);
        const fly = ease(t, FT2 - 0.9 + i * 0.08, 0.4, Easing.in(Easing.cubic));
        return (
          <div key={i} style={{ background: "rgba(16,18,24,0.95)", border: `3px solid ${NV}`, borderRadius: 18, padding: "14px 24px", marginBottom: 14, fontFamily: UI, fontWeight: 500, fontSize: 34, lineHeight: 1.35, color: "#e8eaed", transform: `translateX(${(1 - p) * (i % 2 ? 900 : -900)}px) translateY(${fly * (485 - i * 138)}px) scale(${1 - fly * 0.7})`, opacity: 1 - fly }}>
            <div><b style={{ color: "#9aa0a6" }}>Cliente:</b> {e.q}</div>
            <div><b style={{ color: NV }}>Tienda:</b> {e.a}</div>
          </div>
        );
      })}
      <div style={{ margin: "36px auto 0", width: 470, height: 200, borderRadius: 34, background: "linear-gradient(135deg, #1b2a10, #0b1a05)", border: `5px solid ${done > 0.5 ? NV : "rgba(255,255,255,0.25)"}`, boxShadow: `0 0 ${40 + 60 * done}px ${NV}${done > 0.5 ? "aa" : "33"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${(0.6 + 0.4 * sp(FT1, 240, 14)) * (1 + 0.07 * Math.sin(done * Math.PI))})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>Modelo</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 38, color: done > 0.5 ? NV : "#9aa0a6" }}>{done > 0.5 ? "+ tus ejemplos" : "general"}</div>
      </div>
    </Abs>
  );
};
const ChatFT: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(FT2, CUTS.s12);
  if (!on) return null;
  const ans = typed("¡Sí! En Zapatería Lola el envío es gratis desde 30 €.", t, FT2 + 0.4, 48);
  return (
    <Abs style={{ left: 90, top: 440, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 500}px)` }}>
      <Card w={900} style={{ padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: NV, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK }}>L</div>
          <div>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 34, color: "#fff" }}>Zapatería Lola</div>
            <div style={{ fontFamily: UI, fontWeight: 500, fontSize: 24, color: "#9aa0a6" }}>asistente con fine-tuning</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ alignSelf: "flex-end", fontFamily: UI, fontWeight: 500, fontSize: 34, color: "#fff", background: "#2f6feb", padding: "14px 24px", borderRadius: 22, transform: `scale(${sp(FT2 + 0.05, 260, 16)})`, transformOrigin: "right" }}>¿Hacéis envíos?</div>
          {ans ? <div style={{ alignSelf: "flex-start", maxWidth: 700, fontFamily: UI, fontWeight: 500, fontSize: 34, lineHeight: 1.35, color: "#fff", background: "#1f3a12", border: `2px solid ${NV}`, padding: "14px 24px", borderRadius: 22 }}>{ans}</div> : null}
        </div>
      </Card>
    </Abs>
  );
};
const Fine: React.FC = () => (
  <>
    <Shot src="v2/books.jpg" from={CUTS.s10} to={FT1} y={430} h={720} imgW={1920} imgH={1080} enterFrom="zoom" drift={0.04} focus={[{ at: CUTS.s10, x: 1000, y: 540, z: 1 }]}>
      <Pop at={T.sabe - 0.1} x={480} y={630}><div style={STK}>Modelo general: sabe de todo</div></Pop>
    </Shot>
    <Examples />
    <ChatFT />
    <Pill at={T.empresa - 0.1} until={CUTS.s12} x={540} y={1010} color={NV} icon={<CheckIcon />} text="Habla como tu empresa" />
    <Pill at={T.domine - 0.1} until={CUTS.s12} x={540} y={1125} color={YEL} icon={<CheckIcon />} text="Domina tu tema" />
  </>
);

// ---------- ESCENA 12-13: modelo local: titular real + tu portátil + sin internet ----------
const Local: React.FC = () => (
  <>
    <Shot src="v2/hd_local.png" url="wwwhatsnew.com" from={CUTS.s12} to={CUTS.s14} y={400} h={BAR + (960 * 126) / 546.66} imgW={546.66} imgH={126} fit="width" fill="#fff" drift={0} enterFrom="zoom"
      marks={[{ at: T.local, r: [[28, 5, 84, 36]], color: "#5EEAD4" }, { at: T.datos - 0.1, r: [[158, 65, 252, 36]], color: YEL }]} />
    <Shot src="v2/laptop.jpg" from={CUTS.s12 + 0.25} to={CUTS.s13} y={745} h={460} imgW={1920} imgH={1280} enterFrom="zoom" drift={0.05}
      focus={[{ at: CUTS.s12, x: 960, y: 560, z: 1 }]}>
      <Pop at={T.ordenador - 0.05} x={480} y={392}><div style={STK}>Tu ordenador</div></Pop>
    </Shot>
    <Offline />
  </>
);
const Offline: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(CUTS.s13, CUTS.s14);
  if (!on) return null;
  const off = ease(t, T.internet - 0.1, 0.3);
  const cloudX = ease(t, T.datos - 0.1, 0.3);
  return (
    <Abs style={{ left: 0, right: 0, top: 760, opacity: clamp01(pin * 2) * (1 - pout) }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 70, alignItems: "center" }}>
        <div style={{ transform: `scale(${sp(CUTS.s13, 240, 13)})` }}><WifiOff s={1} off={off} /></div>
        <div style={{ transform: `scale(${sp(T.datos - 0.25, 240, 13)})`, width: 240, height: 240, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: `5px solid ${cloudX > 0.5 ? RED : TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${cloudX > 0.5 ? RED : TEAL}88` }}>
          <svg width="150" height="150" viewBox="0 0 24 24">
            <path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
            <path d={`M3 3 L${3 + 18 * cloudX} ${3 + 18 * cloudX}`} stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div style={{ marginTop: 40, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${sp(T.nadie - 0.1, 240, 13)})`, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, background: TEAL, padding: "14px 34px", borderRadius: 20 }}>100% en tu PC</div>
      </div>
    </Abs>
  );
};

const WifiOff: React.FC<{ s: number; off: number }> = ({ s, off }) => (
  <div style={{ width: 240 * s, height: 240 * s, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: `5px solid ${off > 0.5 ? RED : TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${off > 0.5 ? RED : TEAL}88` }}>
    <svg width={150 * s} height={150 * s} viewBox="0 0 24 24">
      <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="19" r="1.6" fill="#fff" />
      <path d={`M3 3 L${3 + 18 * off} ${3 + 18 * off}`} stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  </div>
);

// ---------- ESCENA 14: terminal con Ollama ----------
const Terminal: React.FC = () => {
  const { t } = useT();
  const { on, pin, pout } = useWin(CUTS.s14, CUTS.s15);
  if (!on) return null;
  const cmd = typed("ollama run llama3.2", t, T.ollama - 0.05, 26);
  const ans = typed("¡Hola! Estoy funcionando en tu ordenador, sin internet.", t, T.minutos - 0.1, 40);
  return (
    <Abs style={{ left: 70, top: 470, opacity: clamp01(pin * 2) * (1 - pout), transform: `scale(${0.5 + 0.5 * pin})` }}>
      <div style={{ width: 940, borderRadius: 22, overflow: "hidden", background: "#0d1117", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.12)" }}>
        <div style={{ height: 60, background: "#21262d", display: "flex", alignItems: "center", gap: 10, padding: "0 22px" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
          <div style={{ marginLeft: 20, fontFamily: UI, fontWeight: 500, fontSize: 24, color: "#9aa0a6" }}>Terminal</div>
          <Img src={S("logo_ollama.svg")} style={{ height: 34, marginLeft: "auto", filter: "invert(1)" }} />
        </div>
        <div style={{ padding: 30, fontFamily: MONO, fontWeight: 500, fontSize: 34, color: "#e6edf3", minHeight: 300, lineHeight: 1.5 }}>
          <div><span style={{ color: NV }}>$</span> {cmd}<span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>▌</span></div>
          {t > T.minutos - 0.25 ? <div style={{ color: "#9aa0a6", fontSize: 28 }}>pulling manifest… success</div> : null}
          {ans ? <div style={{ color: TEAL, marginTop: 10 }}>&gt;&gt;&gt; {ans}</div> : null}
        </div>
      </div>
    </Abs>
  );
};

// ---------- ESCENA 15: alucinación: titular real de Xataka + ejemplo clarísimo (Mona Lisa) ----------
const ALUC_END = T.algo + 0.05;
const Aluc: React.FC = () => (
  <Shot src="v2/hd_aluc.png" url="xataka.com" from={CUTS.s15} to={ALUC_END} y={430} h={BAR + 420} imgW={735.33} imgH={188} fit="width" fill="#fff" drift={0.01} enterFrom="left"
    focus={[{ at: CUTS.s15, x: 367.7, y: 94, z: 1 }, { at: T.alucinacion - 0.3, x: 182, y: 50, z: 2.1 }, { at: T.inventa - 0.3, x: 90, y: 138, z: 2.1 }]}
    marks={[{ at: T.alucinacion, r: [[82, 33, 200, 34]], color: "#FF8A95" }, { at: T.inventa, r: [[28, 121, 124, 34]], color: YEL }]} />
);
const MonaChat: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = ALUC_END - 0.1;
  const { on, pin, pout } = useWin(from, CUTS.s16);
  if (!on) return null;
  const ans = typed("Picasso, en 1503.", t, from + 0.3, 30);
  return (
    <>
      <Shot src="v2/monalisa.jpg" from={from} to={CUTS.s16} x={300} y={390} w={480} h={600} imgW={1280} imgH={1908} enterFrom="zoom" drift={0.03} focus={[{ at: from, x: 640, y: 820, z: 1.05 }]} />
      <Abs style={{ left: 90, width: 900, top: 1030, opacity: clamp01(pin * 2) * (1 - pout), display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ alignSelf: "flex-end", fontFamily: UI, fontWeight: 500, fontSize: 40, color: "#fff", background: "#2f6feb", padding: "12px 26px", borderRadius: 24, transform: `scale(${sp(from + 0.05, 260, 16)})`, transformOrigin: "right" }}>¿Quién pintó la Mona Lisa?</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, minHeight: 70 }}>
          {ans ? <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 46, color: "#fff", background: "#2a2d35", padding: "12px 26px", borderRadius: 24 }}>{ans}</div> : null}
          {t >= T.seguridad - 0.1 ? <div style={{ transform: `scale(${sp(T.seguridad - 0.1, 260, 12)}) rotate(-4deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 42, color: INK, background: YEL, padding: "8px 20px", borderRadius: 14, border: "3px solid #fff", whiteSpace: "nowrap" }}>Seguro al 100%</div> : null}
        </div>
      </Abs>
    </>
  );
};

// ---------- ESCENA 16-17: abogados de Nueva York (juzgado real) + titular real de Geeknetic con zoom centrado ----------
const ABOG0 = T.chatgpt - 0.5;
const Lawyers: React.FC = () => (
  <>
    <Shot src="v2/courthouse.jpg" from={CUTS.s16} to={ABOG0 + 0.1} y={430} h={760} imgW={1920} imgH={1440} enterFrom="right" drift={0.04} focus={[{ at: CUTS.s16, x: 960, y: 720, z: 1 }]}>
      <Pop at={T.york - 0.1} x={480} y={80}><div style={STK_D}>Tribunal de Nueva York</div></Pop>
    </Shot>
    <Shot src="v2/hd_abog.png" url="geeknetic.es" from={ABOG0} to={CUTS.s18} y={430} h={BAR + 340} imgW={607} imgH={169} fit="width" fill="#1d0d10" drift={0.01} enterFrom="zoom"
      focus={[{ at: ABOG0, x: 303.5, y: 84.5, z: 1 }, { at: T.chatgpt - 0.25, x: 445, y: 79.5, z: 2.0 }, { at: T.ninguno - 0.25, x: 473.5, y: 113.5, z: 2.2 }, { at: T.multaron - 0.3, x: 303.5, y: 84.5, z: 1.05 }]}
      marks={[{ at: T.chatgpt, r: [[381, 62, 128, 35]], color: RED, box: true }, { at: T.ninguno, r: [[430, 96, 87, 35]], color: RED, box: true }, { at: T.multaron, r: [[452, 27, 136, 35], [19, 62, 199, 35]], color: YEL, box: true }]} />
    <Shot src="v2/gavel.jpg" from={T.multaron - 0.1} to={CUTS.s18} y={880} h={340} imgW={1920} imgH={1442} enterFrom="bottom" drift={0.05} focus={[{ at: 0, x: 1000, y: 880, z: 1 }]} />
    <Stamp at={T.multaron + 0.1} until={CUTS.s18} x={540} y={1050} text="MULTA 5.000 $" color={RED} size={72} rot={-5} />
  </>
);

// ---------- ESCENA 18: si suena demasiado seguro, compruébalo dos veces ----------
const Check2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(CUTS.s18, CUTS.s19);
  if (!on) return null;
  const wobble = t > T.seguro && t < T.seguro + 0.5 ? Math.sin((t - T.seguro) * 50) * 6 : 0;
  const strike = ease(t, T.compruebalo - 0.05, 0.25);
  const SRC = [{ at: T.compruebalo + 0.1, u: "es.wikipedia.org" }, { at: T.dos, u: "louvre.fr" }];
  return (
    <Abs style={{ left: 90, top: 480, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 500}px)` }}>
      <Card w={900}>
        <div style={{ display: "flex", gap: 26, alignItems: "center", transform: `translateX(${wobble}px)` }}>
          <Img src={S("v2/monalisa.jpg")} style={{ width: 200, height: 298, objectFit: "cover", borderRadius: 12, border: "4px solid #b8913a", flexShrink: 0 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontFamily: UI, fontWeight: 500, fontSize: 34, color: "#9aa0a6" }}>¿Quién pintó la Mona Lisa?</div>
            <div style={{ position: "relative", alignSelf: "flex-start", fontFamily: UI, fontWeight: 700, fontSize: 58, color: strike > 0.5 ? "#ff8a95" : "#fff" }}>
              Picasso, en 1503.
              <div style={{ position: "absolute", left: -6, top: "52%", height: 8, width: `${strike * 104}%`, background: RED, borderRadius: 4, boxShadow: `0 0 16px ${RED}` }} />
            </div>
            <div style={{ alignSelf: "flex-start", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: INK, background: YEL, padding: "6px 18px", borderRadius: 12, opacity: 1 - strike * 0.6 }}>Seguro al 100%</div>
          </div>
        </div>
        <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 22 }}>
          {SRC.map((s, i) => t >= s.at ? (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${sp(s.at, 260, 13)})`, transformOrigin: "left" }}>
              <div style={{ width: 84, height: 84, borderRadius: 42, background: NV, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><CheckIcon s={52} /></div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontFamily: UI, fontWeight: 500, fontSize: 30, color: "#9aa0a6" }}>{s.u}</div>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#fff" }}>Leonardo da Vinci</div>
              </div>
            </div>
          ) : null)}
        </div>
      </Card>
    </Abs>
  );
};

// ---------- ESCENA 19: ¿qué término te falta? (comentarios) ----------
const Comments: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const { on, pin, pout } = useWin(CUTS.s19, CUTS.s20);
  if (!on) return null;
  const rows = [
    { u: "laura.dev", s: "Falta RAG 👀", at: T.termino + 0.2 },
    { u: "pablo_ai", s: "¿Y qué es un agente?", at: T.leo },
    { u: "tú", s: typed("Falta…", t, T.comentarios, 14), at: T.comentarios - 0.1 },
  ];
  return (
    <Abs style={{ left: 90, top: 450, opacity: clamp01(pin * 2) * (1 - pout), transform: `translateY(${(1 - pin) * 500}px)` }}>
      <Card w={900}>
        <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 32, color: "#fff", marginBottom: 20, textAlign: "center" }}>Comentarios</div>
        {rows.map((r, i) => t >= r.at ? (
          <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", margin: "18px 0", transform: `scale(${sp(r.at, 260, 15)})`, transformOrigin: "left" }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: ["#FF9F43", "#8B7CFF", TEAL][i] }} />
            <div style={{ fontFamily: UI, fontSize: 32, color: "#e8eaed" }}><b>{r.u}</b>&nbsp;&nbsp;{r.s}{i === 2 ? <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>▌</span> : null}</div>
          </div>
        ) : null)}
      </Card>
    </Abs>
  );
};

type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "R" }, { at: CUTS.s4, side: "L" }, { at: CUTS.s8, side: "R" }, { at: CUTS.s10, side: "L" },
  { at: CUTS.s12, side: "R" }, { at: CUTS.s15, side: "L" }, { at: CUTS.s18, side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.enganar, g: "shrug" }, { at: T.primero, g: "explain" }, { at: T.grande, g: "point" },
  { at: T.listo, g: "cheer" }, { at: T.caro, g: "shrug" }, { at: T.segundo, g: "explain" }, { at: T.cuatro, g: "point" },
  { at: T.contexto, g: "explain" }, { at: T.olvida, g: "shrug" }, { at: T.pero1, g: "point" }, { at: T.coges, g: "explain" },
  { at: T.empresa, g: "cheer" }, { at: T.local, g: "explain" }, { at: T.ollama, g: "point" }, { at: T.sexta, g: "shrug" },
  { at: T.abogados, g: "explain" }, { at: T.multaron, g: "shrug" }, { at: T.compruebalo, g: "point" }, { at: T.termino, g: "explain" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.36;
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
  const hops = [T.seis, T.ojo, T.alucinacion, T.multaron];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (t >= CUTS.s20 + 0.3) return null; // en el final saluda dentro del móvil
  return (
    <>
      <div style={{ position: "absolute", left: cx - 130, top: base - 30, width: 260, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos estilo TikTok: 1-3 palabras, letra limpia ----------
type Wd = { w: string; start: number; end: number };
const capWords: Wd[] = timing.words.map((w) => ({ w: w.w, start: w.start, end: w.end }));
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
const KEY = new Set(["ia", "6", "parametros", "meta", "llama", "400.000", "tokens", "trocitos", "increiblemente", "4", "contexto", "memoria", "olvida", "ojo", "util", "fine-tuning", "finetuning", "empresa", "local", "internet", "nadie", "ollama", "sexta", "alucinacion", "chatgpt", "ninguno", "multaron", "compruebalo", "dos", "noticiasde.ia", "listo", "caro"]);
const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  const top = t >= CUTS.s20 ? 1240 : 1300;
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

// ---------- marca ----------
const Brand: React.FC = () => (
  <Abs style={{ top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>noticiasde.ia</div>
  </Abs>
);

// cámara: sacudida en los golpes
const useShake = () => {
  const { t } = useT();
  const hits = [T.seis, T.enganar, T.n400, CUTS.s9, T.alucinacion, T.chatgpt, T.multaron];
  let dx = 0, dy = 0;
  hits.forEach((h) => {
    const d = t - h;
    if (d > 0 && d < 0.3) { const a = (1 - d / 0.3) * 14; dx += Math.sin(d * 90) * a; dy += Math.cos(d * 70) * a; }
  });
  return { dx, dy };
};


export const TerminosReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        <TermTag n={1} label="Parámetros" from={CUTS.s2} to={CUTS.s5} color={YEL} />
        <Params />
        <LlamaHead />
        <Servers />
        <TermTag n={2} label="Tokens" from={CUTS.s5} to={CUTS.s8} color={TEAL} />
        <Split />
        <Tokenizer />
        <Taxi />
        <TermTag n={3} label="Contexto" from={CUTS.s8} to={CUTS.s9} color="#8B7CFF" />
        <Context />
        <Rehook />
        <Stamp at={T.util - 0.05} until={CUTS.s10} x={540} y={1080} text="LO ÚTIL" color={YEL} size={90} rot={-6} />
        <TermTag n={4} label="Fine-tuning" from={CUTS.s10} to={CUTS.s12} color={NV} />
        <Fine />
        <TermTag n={5} label="Modelo local" from={CUTS.s12} to={CUTS.s15} color={TEAL} />
        <Local />
        <Terminal />
        <TermTag n={6} label="Alucinación" from={CUTS.s15} to={CUTS.s18} color={RED} />
        <Aluc />
        <MonaChat />
        <Lawyers />
        <Check2 />
        <Comments />
        {t >= CUTS.s20 - 0.05 ? <FollowPhone tIn={CUTS.s20} tTap={T.sigueme + 1.2} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/terminos-ia.wav")} /> : null}
    </AbsoluteFill>
  );
};
