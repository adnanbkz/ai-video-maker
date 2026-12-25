// Vídeo: "El trabajo más caliente ahora mismo: Forward Deployed Engineer" (2026-12-25). ~41 s, voz IA Emilio (calmada).
// Estilo speedy. El 3D sale de Blender (blender/escena.py → fotogramas en public/fde/plate/, enlace a la carpeta del render)
// y aquí van encima subtítulos con caja de selección, etiquetas ancladas a la escena (anchors.json), cifras que cuentan,
// grano y viñeta. La pantalla del portátil es la captura real de la oferta de OpenAI (25-12-2026).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, MONO, SANS, Timing, clamp01, ease, norm, useT } from "../../kit/motion";
import timingJson from "./timing.json";
import anchorsJson from "./anchors.json";

const timing = timingJson as Timing;
const anchors = anchorsJson as { fps: number; frames: number; anchors: Record<string, [number, number, number][]> };
export const DURATION = timing.duration + 1.3;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const E = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  return hits[n].end;
};

export const T = {
  caliente: A("caliente"),
  forward: A("forward"),
  openai: A("openai"),
  n185: A("185"),
  n325: A("325"),
  dolares: A("dólares"),
  acciones: A("acciones"),
  que: A("qué"),
  imagina: A("imagina"),
  vende: A("vende"),
  hospital: A("hospital"),
  pero: A("pero"),
  historiales: A("historiales"),
  veinte: A("20"),
  no: A("no"),
  ahi: A("ahí"),
  medicos: A("médicos"),
  conectas: A("conectas"),
  sistemas: A("sistemas"),
  casos: A("casos"),
  nada2: A("nada", 1),
  ok: A("ok"),
  porque: A("porque"),
  ofertas: A("ofertas"),
  n800: A("800"),
  meses: A("meses"),
  segun: A("según"),
  n2000: A("2000"),
  bien: A("bien"),
  mandaselo: A("mándaselo"),
  curro: A("curro"),
  sigueme: A("sígueme"),
  fin: E("útil"),
};

const AMBER = "#FFB547";
const GREEN = "#3DDC97";
const RED = "#FF4D5E";
const CYAN = "#22D3EE";

const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const fmt = (n: number) => Math.round(n).toLocaleString("de-DE");

// ------------------------------------------------------------------ subtítulos
type Wd = { w: string; start: number; end: number; line: number };
// texto en pantalla: cifras como se leen en España y signos que la transcripción no pone
const SHOW: Record<number, string | null> = {};
timing.words.forEach((w, i) => {
  const n = norm(w.w);
  const next = timing.words[i + 1] ? norm(timing.words[i + 1].w) : "";
  if (n === "185") SHOW[i] = "185.000";
  if (n === "325") SHOW[i] = "325.000";
  if (n === "mil" && i > 0 && ["185", "325"].includes(norm(timing.words[i - 1].w))) SHOW[i] = null;
  if (n === "800") SHOW[i] = "800 %";
  if ((n === "por" && next === "100") || (n === "100" && norm(timing.words[i - 1].w) === "por")) SHOW[i] = null;
  if (n === "2000") SHOW[i] = "2.000";
  if (n === "porque") SHOW[i] = "¿Por qué";
  if (n === "tanto") SHOW[i] = "pagan tanto?";
  if (n === "ok") SHOW[i] = "okay";
  if (n === "noticiasde") SHOW[i] = "noticiasde.ia";
  if (n === "ia" && w.w.startsWith(".")) SHOW[i] = null;
  if (n === "este" && w.w.endsWith(",")) SHOW[i] = "este.";
});
const WORDS: Wd[] = [];
timing.words.forEach((w, i) => {
  if (SHOW[i] === null) return;
  if (norm(w.w) === "pagan" && norm(timing.words[i - 1]?.w ?? "") === "porque") return; // va junto a "tanto"
  WORDS.push({ w: SHOW[i] ?? w.w, start: w.start, end: w.end, line: (w as unknown as { line: number }).line ?? 0 });
});
const KEY: Record<string, string> = {
  caliente: AMBER,
  "185.000": AMBER,
  "325.000": AMBER,
  hospital: CYAN,
  nada: RED,
  "okay": GREEN,
  "800 %": AMBER,
  "2.000": AMBER,
};
const keyOf = (w: string) => KEY[w.replace(/[,.:;¿?¡!]+$/g, "").toLowerCase()] ?? KEY[norm(w)];

const chunks = (() => {
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  WORDS.forEach((w, i) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w) && i < WORDS.length - 1) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();

const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `2.5px solid ${col}` } as React.CSSProperties} />
);
const Corners: React.FC<{ col: string }> = ({ col }) => (
  <>
    <Corner x="left" y="top" col={col} />
    <Corner x="right" y="top" col={col} />
    <Corner x="left" y="bottom" col={col} />
    <Corner x="right" y="bottom" col={col} />
  </>
);

const Captions: React.FC = () => {
  const { t } = useT();
  if (t >= T.porque - 0.05 && t < T.ofertas - 0.12) return null; // lo dice la tarjeta grande
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 290, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = keyOf(w.w);
        const txt = w.w.replace(/[,:;…"«»]+/g, "").replace(/\.+$/, "").replace(/^noticiasde\.ia$/, "noticiasde.ia");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 54,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.55)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}30` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? <Corners col={key} /> : null}
          </span>
        );
      })}
    </Abs>
  );
};

// ------------------------------------------------------------------ etiquetas ancladas a la escena 3D
// la cámara se va del hospital ~0,4 s antes del corte al archivo: ese tramo se ve vacío,
// así que se estira el final del plano del hospital (cámara lenta) hasta el corte
const plateIdx = (frame: number) => {
  const a = 376, b = 401, end = 388; // índices 0-based de fotograma
  if (frame >= a && frame <= b) return a + Math.round(((frame - a) * (end - a)) / (b - a));
  if (frame >= 706 && frame <= 711) return 705; // la cámara atraviesa a un médico justo antes del corte
  return frame;
};

const anchorAt = (name: string, frame: number) => {
  const arr = anchors.anchors[name];
  const p = arr[Math.max(0, Math.min(arr.length - 1, plateIdx(frame)))];
  return { x: p[0], y: p[1], vis: p[2] === 1 };
};

// punto → línea fina → texto en mayúsculas de máquina, a un solo lado
const Label: React.FC<{ a: string; txt: string; sub?: string; t0: number; t1: number; side?: 1 | -1; dy?: number; len?: number; col?: string }> = ({
  a,
  txt,
  sub,
  t0,
  t1,
  side: side0 = 1,
  dy = -90,
  len = 150,
  col = "#FFFFFF",
}) => {
  const { t, frame } = useT();
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const p = anchorAt(a, frame);
  if (!p.vis || p.x < 60 || p.x > 1020 || p.y < 380 || p.y > 1500) return null;
  // si el texto se saldría de pantalla, la etiqueta va al otro lado
  const wTxt = Math.max(txt.length, (sub ?? "").length) * 20 + 30;
  let side = side0;
  if (side === -1 && p.x - len - wTxt < 24) side = 1;
  else if (side === 1 && p.x + len + wTxt > 1056) side = -1;
  if (p.y + dy < 420) return null;
  const out = 1 - outc(t, t1, 0.25);
  const kDot = outc(t, t0, 0.15) * out;
  const kLine = outc(t, t0 + 0.08, 0.2) * out;
  const kTxt = outc(t, t0 + 0.22, 0.2) * out;
  const ex = p.x + side * len * kLine;
  const ey = p.y + dy * kLine;
  const tx = side === 1 ? ex + 14 : ex - 14;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={p.x} cy={p.y} r={9 * kDot} fill={col} opacity={0.95} />
        <circle cx={p.x} cy={p.y} r={18 * kDot} fill="none" stroke={col} strokeWidth={2} opacity={0.5 * kDot} />
        <line x1={p.x} y1={p.y} x2={p.x + side * len * 0.35 * kLine} y2={ey} stroke={col} strokeWidth={2.5} opacity={kLine} />
        <line x1={p.x + side * len * 0.35 * kLine} y1={ey} x2={ex} y2={ey} stroke={col} strokeWidth={2.5} opacity={kLine} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: ey - 22,
          left: side === 1 ? tx : undefined,
          right: side === -1 ? 1080 - tx : undefined,
          opacity: kTxt,
          transform: `translateY(${(1 - kTxt) * 8}px)`,
          fontFamily: MONO,
          fontWeight: 800,
          fontSize: 32,
          letterSpacing: 1.5,
          color: col,
          textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          whiteSpace: "nowrap",
          textAlign: side === 1 ? "left" : "right",
        }}
      >
        {txt}
        {sub ? <div style={{ fontWeight: 700, fontSize: 22, letterSpacing: 1, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>{sub}</div> : null}
      </div>
    </>
  );
};

// ------------------------------------------------------------------ sueldo: caja de selección sobre la captura + cifra grande
const SalaryBox: React.FC = () => {
  const { t, frame } = useT();
  const t0 = T.n185 - 0.15;
  const t1 = T.que;
  if (t < t0 || t > t1 + 0.25) return null;
  const c = anchorAt("a_sueldo", frame);
  const l = anchorAt("a_sueldo_izq", frame);
  const half = Math.abs(c.x - l.x) + 26;
  const k = outc(t, t0, 0.3) * (1 - outc(t, t1, 0.25));
  const h = 74;
  return (
    <div
      style={{
        position: "absolute",
        left: c.x - half * (0.6 + 0.4 * k),
        top: c.y - h / 2,
        width: 2 * half * (0.6 + 0.4 * k),
        height: h,
        outline: `3px solid ${AMBER}`,
        background: `${AMBER}22`,
        opacity: k,
      }}
    >
      <Corners col={AMBER} />
    </div>
  );
};

const BigNumber: React.FC<{ t0: number; t1: number; top: number; children: React.ReactNode; sub?: string; src?: string; panel?: boolean; size?: number }> = ({ t0, t1, top, children, sub, src, panel, size = 104 }) => {
  const { t } = useT();
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const k = outc(t, t0, 0.3) * (1 - outc(t, t1, 0.25));
  return (
    <Abs style={{ top, left: 0, width: 1080, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
      <div style={panel ? { display: "inline-block", padding: "30px 44px 26px", background: "rgba(7,18,26,0.97)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 30, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" } : {}}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, fontVariantNumeric: "tabular-nums", letterSpacing: -3, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.85)", lineHeight: 1.02 }}>
        {children}
      </div>
      {sub ? (
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: "rgba(255,255,255,0.85)", marginTop: 14, textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}>
          {sub}
        </div>
      ) : null}
      {src ? (
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.5)", marginTop: 10 }}>{src}</div>
      ) : null}
      </div>
    </Abs>
  );
};

const count = (t: number, t0: number, t1: number, from: number, to: number) => from + (to - from) * ease(t, t0, t1 - t0, Easing.out(Easing.cubic));

const Salary: React.FC = () => {
  const { t } = useT();
  const a = count(t, T.n185 - 0.7, T.n185, 0, 185000);
  const b = count(t, T.n325 - 0.7, T.n325 + 0.05, 185000, 325000);
  const showB = t >= T.n325 - 0.7;
  const plus = outc(t, T.acciones - 0.05, 0.25);
  return (
    <BigNumber t0={T.n185 - 0.7} t1={T.que} top={1225} sub={undefined} panel size={84}>
      <span style={{ color: AMBER }}>{fmt(a)} $</span>
      {showB ? <span style={{ color: "#fff" }}> – </span> : null}
      {showB ? <span style={{ color: AMBER }}>{fmt(b)} $</span> : null}
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, letterSpacing: 2, color: "rgba(255,255,255,0.9)", marginTop: 16 }}>
        AL AÑO <span style={{ opacity: plus, color: AMBER }}>+ ACCIONES</span>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22, letterSpacing: 0, color: "rgba(255,255,255,0.55)", marginTop: 10 }}>
        Oferta real de OpenAI · San Francisco · 25-12-2026
      </div>
    </BigNumber>
  );
};

// el sueldo vuelve en el final, más pequeño, debajo del portátil
const SalaryEnd: React.FC = () => {
  const { t } = useT();
  const t0 = T.curro - 0.1;
  if (t < t0) return null;
  const k = outc(t, t0, 0.35);
  return (
    <Abs style={{ top: 1395, left: 0, width: 1080, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
      <div style={{ display: "inline-block", padding: "14px 34px", background: "rgba(7,18,26,0.95)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 24, fontFamily: SANS, fontWeight: 900, fontSize: 64, letterSpacing: -1.5, color: AMBER }}>
        185.000 – 325.000 $ <span style={{ color: "#fff", fontSize: 40, fontWeight: 800 }}>/ año</span>
      </div>
    </Abs>
  );
};

// "¿Por qué pagan tanto?" en grande: el plano de la gráfica arranca casi vacío
const Question: React.FC = () => {
  const { t } = useT();
  const t0 = T.porque - 0.05, t1 = T.ofertas - 0.12;
  if (t < t0 || t > t1 + 0.25) return null;
  const out = 1 - outc(t, t1, 0.22);
  const w1 = outc(t, T.porque - 0.05, 0.18);
  const w2 = outc(t, A("pagan") - 0.05, 0.18);
  const w3 = outc(t, A("tanto") - 0.05, 0.18);
  const st = (k: number): React.CSSProperties => ({ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.92 + 0.08 * k})` });
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(4,12,18,0.55)", opacity: out * w1 }} />
      <Abs style={{ top: 640, left: 0, width: 1080, textAlign: "center", opacity: out, fontFamily: SANS, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05, textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}>
        <div style={{ fontSize: 132, color: "#fff" }}><span style={st(w1)}>¿Por qué</span></div>
        <div style={{ fontSize: 132, color: "#fff" }}>
          <span style={st(w2)}>pagan</span> <span style={{ ...st(w3), color: AMBER }}>tanto?</span>
        </div>
      </Abs>
    </>
  );
};

const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

const CUTS = [T.pero + 0.55, T.porque + 0.5, T.mandaselo];

export const FDEReel: React.FC = () => {
  const { t, frame } = useT();
  const f = Math.min(anchors.frames, plateIdx(frame) + 1);
  const flash = CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const fade = clamp01((t - (T.fin + 0.75)) / 0.45);
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      <Img src={staticFile(`fde/plate/f${String(f).padStart(4, "0")}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />

      <SalaryBox />
      <Salary />
      <Question />

      {/* hospital y archivo */}
      <Label a="a_ia" txt="LA IA DE OPENAI" t0={T.imagina + 0.45} t1={T.hospital - 0.2} side={1} dy={-70} len={130} col={AMBER} />
      <Label a="a_hospital" txt="EL CLIENTE" sub="UN HOSPITAL" t0={T.hospital} t1={T.pero + 0.35} side={1} dy={105} len={120} />
      <Label a="a_archivo" txt="HISTORIALES" sub="DE HACE 20 AÑOS" t0={T.historiales + 0.3} t1={T.ahi - 0.15} side={1} dy={-80} len={170} />
      <Label a="a_ia" txt="NO ENTIENDE NADA" t0={T.no} t1={T.ahi - 0.15} side={1} dy={-110} len={120} col={RED} />
      {/* el ingeniero */}
      <Label a="a_ingeniero" txt="TÚ: FORWARD" sub="DEPLOYED ENGINEER" t0={T.ahi + 0.45} t1={T.conectas - 0.2} side={1} dy={-100} len={150} col={AMBER} />
      <Label a="a_medicos" txt="SUS MÉDICOS" t0={T.medicos - 0.1} t1={T.conectas - 0.2} side={-1} dy={-90} len={90} />
      {/* conectar y probar */}
      <Label a="a_rack" txt="SUS SISTEMAS" t0={T.sistemas} t1={T.nada2 - 0.15} side={-1} dy={-80} len={130} />
      <Label a="a_ia" txt="CASOS REALES" t0={T.casos} t1={T.nada2 - 0.15} side={-1} dy={-40} len={170} col={GREEN} />
      {/* aprobación */}
      <Label a="a_boton" txt="APROBACIÓN" sub="DEL MÉDICO" t0={T.ok - 0.1} t1={T.porque + 0.3} side={-1} dy={-120} len={150} col={GREEN} />

      {/* 800 % */}
      <BigNumber t0={T.n800 - 0.75} t1={T.segun - 0.05} top={470} panel size={96} sub="OFERTAS DE FDE · ENE–SEP 2025" src="Financial Times">
        <span style={{ color: AMBER }}>+{fmt(count(t, T.n800 - 0.75, T.n800, 0, 800))} %</span>
      </BigNumber>
      <Label a="a_barra_ini" txt="ENERO" t0={T.ofertas} t1={T.segun - 0.1} side={-1} dy={-40} len={80} />
      <Label a="a_barra_fin" txt="SEPTIEMBRE" t0={T.meses - 0.1} t1={T.segun - 0.1} side={-1} dy={-60} len={110} col={AMBER} />

      {/* 2.000 */}
      <BigNumber t0={T.n2000 - 0.75} t1={T.mandaselo - 0.05} top={470} panel size={96} sub="INGENIEROS QUE LO HACEN BIEN · EE. UU." src="Estudio Christian & Timbers, 2026">
        <span style={{ color: AMBER }}>{fmt(count(t, T.n2000 - 0.75, T.n2000, 0, 2000))}</span>
      </BigNumber>

      <SalaryEnd />

      {(t < T.openai || t > T.que + 0.3) && t < T.curro - 0.15 ? (
        <Abs style={{ left: 40, top: 1470, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>Ilustración</Abs>
      ) : null}
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} /> : null}
      <Audio src={staticFile("mix/fde.wav")} />
    </AbsoluteFill>
  );
};
