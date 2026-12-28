// Vídeo: "En Nochebuena robaron millones sin hackear ni un solo banco" (2026-12-28). ~53 s, voz IA Emilio (calmada).
// Estilo hacker (Gotham) en 3D. El 3D sale de Blender (blender/escena.py → fotogramas en public/hackeopagos/plate/, enlace a
// la carpeta del render) y aquí van encima subtítulos con caja de selección, etiquetas ancladas (anchors.json), grano y viñeta.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, MONO, SANS, Timing, clamp01, ease, norm, useT } from "../../kit/motion";
import timingJson from "./timing.json";
import anchorsJson from "./anchors.json";

const timing = timingJson as Timing;
const anchors = anchorsJson as unknown as { fps: number; frames: number; anchors: Record<string, [number, number, number][]> };
export const DURATION = timing.duration + 1.2;

const A = (word: string, n = 0): number => {
  const hits = timing.words.filter((x) => norm(x.w) === norm(word));
  if (hits[n]) return hits[n].start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  banco: A("banco"), fue: A("fue"), segun: A("según"), atacaron: A("atacaron"), n50: A("50"), y: A("y"), intactos: A("intactos"),
  entonces: A("entonces"), nadie: A("nadie"), programa: A("programa"), esta: A("está"), puede: A("puede"), le: A("le"), codigo: A("código"),
  empezo: A("empezó"), pago: A("pagó"), una: A("una", 1), varios: A("varios"), ojo: A("ojo"), hizo: A("hizo"), pero: A("pero"),
  kingdee: A("kingdee"), apagar: A("apagar"), noche: A("noche"), finde: A("fin"), festivos: A("festivos"), persona: A("persona"), cada: A("cada"),
  parche: A("parche"), humano: A("humano"), si: A("si"), solos: A("solos"), sigueme: A("sígueme"),
  fin: timing.words[timing.words.length - 1].end,
};

const AMBER = "#FFB547";
const GREEN = "#3DDC97";
const RED = "#FF4D5E";
const CYAN = "#22D3EE";

const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));

// ------------------------------------------------------------------ subtítulos
type Wd = { w: string; start: number; end: number; line: number };
const WORDS: Wd[] = timing.words.map((w) => ({ w: w.w, start: w.start, end: w.end, line: (w as unknown as { line: number }).line ?? 0 }));
const KEY: Record<string, string> = {
  millones: RED, "50": RED, intactos: GREEN, nadie: AMBER, contabilidad: CYAN, codigo: RED, normal: GREEN, "pagó": RED, yuanes: RED,
  apagar: AMBER, persona: GREEN, humano: AMBER, mandaselo: CYAN,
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
const anchorAt = (name: string, frame: number) => {
  const arr = anchors.anchors[name];
  const p = arr[Math.max(0, Math.min(arr.length - 1, frame))];
  return { x: p[0], y: p[1], vis: p[2] === 1 };
};

// punto → línea fina → texto en mayúsculas de máquina, a un solo lado
const Label: React.FC<{ a: string; txt: string; sub?: string; t0: number; t1: number; side?: 1 | -1; dy?: number; len?: number; col?: string; bg?: boolean }> = ({
  a,
  txt,
  sub,
  t0,
  t1,
  side: side0 = 1,
  dy = -90,
  len = 150,
  col = "#FFFFFF",
  bg = false,
}) => {
  const { t, frame } = useT();
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const p = anchorAt(a, frame);
  if (!p.vis || p.x < 60 || p.x > 1020 || p.y < 380 || p.y > 1500) return null;
  // si el texto se saldría de pantalla, la etiqueta va al otro lado
  const wTxt = Math.max(txt.length, (sub ?? "").length) * 22 + 30;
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
          fontSize: 36,
          letterSpacing: 1.5,
          background: bg ? "rgba(5,16,24,0.9)" : undefined,
          padding: bg ? "12px 20px" : undefined,
          borderRadius: 14,
          color: col,
          textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          whiteSpace: "nowrap",
          textAlign: side === 1 ? "left" : "right",
        }}
      >
        {txt}
        {sub ? <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: 1, color: "rgba(255,255,255,0.85)", marginTop: 4 }}>{sub}</div> : null}
      </div>
    </>
  );
};


// ------------------------------------------------------------------ contador de empresas (solo "más de 50", con su fuente)
const Contador: React.FC = () => {
  const { t } = useT();
  const t0 = T.atacaron - 0.05, t1 = T.y - 0.2;
  if (t < t0 || t > t1 + 0.25) return null;
  const k = outc(t, t0, 0.25) * (1 - outc(t, t1, 0.2));
  const n = Math.min(50, Math.round(50 * clamp01((t - t0) / (T.n50 + 0.35 - t0))));
  return (
    <Abs style={{ top: 1130, left: 0, width: 1080, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
      <div style={{ display: "inline-block", padding: "24px 48px 24px", background: "rgba(5,16,24,0.92)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 28 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -5, lineHeight: 1, color: RED, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ color: "#fff", opacity: n >= 50 ? 1 : 0 }}>+</span>{n}
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, letterSpacing: 2, color: "#fff", marginTop: 12 }}>EMPRESAS DE PAGOS</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.6)", marginTop: 8 }}>Fuente: Caixin</div>
      </div>
    </Abs>
  );
};

// ------------------------------------------------------------------ lo que no está confirmado
const PapelIA: React.FC = () => {
  const { t } = useT();
  const t0 = T.hizo, t1 = T.pero - 0.2;
  if (t < t0 || t > t1 + 0.25) return null;
  const out = 1 - outc(t, t1, 0.2);
  const k = outc(t, t0, 0.25) * out;
  const k2 = outc(t, A("explicado") - 0.05, 0.2);
  return (
    <Abs style={{ top: 1290, left: 0, width: 1080, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      <div style={{ display: "inline-block", padding: "22px 40px", background: "rgba(5,16,24,0.92)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 26, fontFamily: MONO, fontWeight: 800, fontSize: 38, letterSpacing: 1.5, color: "#fff" }}>
        PAPEL DE LA IA: <span style={{ color: AMBER, opacity: k2 }}>SIN ACLARAR</span>
      </div>
    </Abs>
  );
};

// ------------------------------------------------------------------ rótulos de las tres palancas
const Palancas: React.FC = () => {
  const { t, frame } = useT();
  const t0 = T.apagar + 0.45, t1 = T.persona - 0.35;
  if (t < t0 || t > t1 + 0.2) return null;
  const out = 1 - outc(t, t1, 0.2);
  const ps = [0, 1, 2].map((i) => anchorAt(`pal${i}`, frame));
  const it: [string, number][] = [["NOCHE", T.noche], ["FINDE", T.finde + 0.1], ["FESTIVOS", T.festivos]];
  const k0 = outc(t, t0 + 0.1, 0.25) * out;
  return (
    <>
      <div style={{ position: "absolute", left: ps[1].x - 400, width: 800, top: ps[1].y - 190, textAlign: "center", opacity: k0, fontFamily: MONO, fontWeight: 800, fontSize: 38, letterSpacing: 1.5, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}>
        PAGOS AUTOMÁTICOS
      </div>
      {it.map(([txt, ti], i) => {
        const k = outc(t, ti - 0.05, 0.2) * out;
        return (
          <div key={txt} style={{ position: "absolute", left: ps[i].x - 150, width: 300, top: ps[i].y - 66, height: 40, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center", whiteSpace: "pre-line", opacity: k, transform: `translateY(${(1 - k) * 10}px)`, fontFamily: MONO, fontWeight: 800, fontSize: 34, lineHeight: 1.1, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}>
            {txt}
          </div>
        );
      })}
    </>
  );
};

const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.3) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

const CUTS = [T.fue, T.y - 0.1, T.ojo - 0.1, T.si - 0.03];

export const HackeoPagosReel: React.FC = () => {
  const { t, frame } = useT();
  const f = Math.min(anchors.frames, frame + 1);
  const flash = CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const fade = clamp01((t - (T.fin + 0.75)) / 0.4);
  // empuje lento sobre el aviso de Kingdee (la cámara de Blender está casi quieta en ese plano)
  const zoom = 1 + 0.13 * ease(t, T.pero + 0.7, T.apagar - T.pero - 1, Easing.inOut(Easing.quad)) * (1 - ease(t, T.apagar - 0.28, 0.35, Easing.inOut(Easing.cubic)));
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      <Img src={staticFile(`hackeopagos/plate/f${String(f).padStart(4, "0")}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: zoom > 1.0005 ? `scale(${zoom})` : undefined, transformOrigin: "46% 52%" }} />
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />

      <Contador />
      <Label a="volante" txt="EL BANCO" sub="SIN DAÑOS" t0={T.intactos - 0.1} t1={T.entonces + 0.1} side={1} dy={-120} len={120} col={GREEN} />
      <Label a="cable" txt="CONECTADO AL BANCO" t0={T.esta + 0.55} t1={T.le - 0.35} side={1} dy={-170} len={60} col={CYAN} />
      <Label bg a="fajos" txt="VARIOS MILLONES" sub="DE YUANES, UNA EMPRESA" t0={T.varios - 0.05} t1={T.ojo - 0.25} side={-1} dy={60} len={90} col={RED} />
      <PapelIA />
      <Palancas />
      <Label bg a="sello" txt="REVISADO POR" sub="UNA PERSONA" t0={T.cada + 0.05} t1={T.parche - 0.1} side={1} dy={-260} len={90} col={GREEN} />
      <Label bg a="pantalla" txt="UN HUMANO" sub="DESPIERTO" t0={T.humano + 0.15} t1={T.si - 0.2} side={1} dy={-150} len={110} col={AMBER} />

      <Abs style={{ left: 40, top: 1470, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)", textShadow: "0 1px 6px rgba(0,0,0,0.8)" }}>Ilustración</Abs>
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} /> : null}
      <Audio src={staticFile("mix/hackeopagos.wav")} />
    </AbsoluteFill>
  );
};
