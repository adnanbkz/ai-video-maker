// Reel "herdr: OpenCode, Codex y Claude en la misma pantalla, y se hablan" (2026-12-22). Voz IA Emilio (eleven_v4,
// una toma por frase). Estilo speedy en 2D: estudio oscuro mate (lo que le gustó del reel del wifi v3), tres paneles
// de terminal que se transforman de una escena a otra, la demo real del README de herdr y la captura real de GitHub.
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../herdr.timing.json";
import envJson from "../herdr.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.words[timing.words.length - 1].end + 1.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  opencode: A("opencode"),
  codex0: A("codex", 0),
  claude0: A("claude", 0),
  terminales0: A("terminales", 0),
  comunican: A("comunican"),
  llama: A("llama"),
  herdr0: A("herdr", 0),
  ingles: A("inglés"),
  pastor: A("pastor"),
  rebano: A("rebaño"),
  cada: A("cada"),
  panel: A("panel"),
  barra: A("barra"),
  trabaja: A("trabaja"),
  terminado: A("terminado"),
  esperando: A("esperando"),
  vale: A("vale"),
  como: A("cómo"),
  los: A("los"),
  manejar: A("manejar"),
  claude1: A("claude", 1),
  codigo0: A("código", 0),
  pide: A("pide"),
  revise: A("revise"),
  espera: A("espera"),
  codex2: A("codex", 2),
  contesta: A("contesta"),
  lee: A("lee"),
  tu: A("tú"),
  vez: A("vez"),
  es: A("es"),
  abierto: A("abierto"),
  num: A("56.000"),
  estrellas: A("estrellas"),
  github: A("github"),
  mandaselo: A("mándaselo"),
  terminales1: A("terminales", 1),
  ninguna: A("ninguna"),
  end: timing.words[timing.words.length - 1].end,
};

// ---------- paleta: estudio oscuro mate + un acento ámbar ----------
const C = {
  bg0: "#121317",
  bg1: "#1C1D23",
  card: "#1A1C22",
  card2: "#23262E",
  line: "rgba(255,255,255,0.10)",
  text: "#E9ECF2",
  dim: "rgba(233,236,242,0.55)",
  amber: "#FFB547",
  green: "#3DDC84",
  red: "#FF5A5F",
  blue: "#6FA8FF",
  claude: "#D97757",
  teal: "#14D3D6",
};

type Rect = { x: number; y: number; w: number; h: number; o: number; r?: number };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpR = (a: Rect, b: Rect, k: number): Rect => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  o: lerp(a.o, b.o, k),
  r: lerp(a.r ?? 0, b.r ?? 0, k),
});
// keyframes: [t, rect] con transición suave de 0,45 s hacia cada nuevo estado
const track = (t: number, keys: [number, Rect][], dur = 0.45): Rect => {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tk, rk] = keys[i];
    if (t < tk) break;
    cur = lerpR(cur, rk, ease(t, tk, dur));
  }
  return cur;
};

// ---------- tres agentes ----------
type AgentK = "opencode" | "codex" | "claude";
const AG: Record<AgentK, { name: string; logo: string; col: string }> = {
  opencode: { name: "OpenCode", logo: "herdr/opencode.svg", col: "#C9CED8" },
  codex: { name: "Codex", logo: "herdr/openai.svg", col: "#E9ECF2" },
  claude: { name: "Claude", logo: "herdr/claude.svg", col: C.claude },
};
const ORDER: AgentK[] = ["opencode", "codex", "claude"];

// layouts
const COL = (i: number): Rect => ({ x: 220, y: 450 + i * 272, w: 760, h: 252, o: 1 });
const FLOCK = (i: number): Rect => ({ x: 120 + i * 290, y: 1010, w: 260, h: 170, o: 1 });
const OFF = (i: number): Rect => ({ x: 220, y: 450 + i * 272, w: 760, h: 252, o: 0 });
const TRI: Record<AgentK, Rect> = {
  claude: { x: 60, y: 450, w: 440, h: 280, o: 1 },
  codex: { x: 580, y: 450, w: 440, h: 280, o: 1 },
  opencode: { x: 320, y: 960, w: 440, h: 280, o: 1 },
};
const DUO: Record<AgentK, Rect> = {
  claude: { x: 70, y: 440, w: 940, h: 330, o: 1 },
  codex: { x: 70, y: 900, w: 940, h: 330, o: 1 },
  opencode: { x: 390, y: 1260, w: 300, h: 60, o: 0 },
};
const END: Record<AgentK, Rect> = {
  opencode: { x: 110, y: 470, w: 860, h: 230, o: 1 },
  codex: { x: 110, y: 760, w: 860, h: 230, o: 1 },
  claude: { x: 110, y: 1050, w: 860, h: 230, o: 1 },
};

const rectOf = (k: AgentK, t: number): Rect => {
  const i = ORDER.indexOf(k);
  return track(t, [
    [0, COL(i)],
    [T.llama - 0.05, FLOCK(i)],
    [T.cada - 0.65, { ...FLOCK(i), y: FLOCK(i).y + 120, o: 0 }],
    [T.vale - 0.25, TRI[k]],
    [T.claude1 - 0.2, DUO[k]],
    [T.es - 0.6, { ...DUO[k], o: 0 }],
    [T.mandaselo - 0.25, END[k]],
  ]);
};

// líneas de cada terminal según el momento
type Ln = { s: string; c?: string; at: number };
const linesOf = (k: AgentK): Ln[] => {
  if (k === "opencode")
    return [
      { s: "> refactoriza auth.ts", c: C.text, at: -3 },
      { s: "✓ 3 archivos editados", c: C.green, at: -2 },
      { s: "> pasa los tests", c: C.text, at: 1.6 },
    ];
  if (k === "codex")
    return [
      { s: "> revisa el último cambio", c: C.text, at: -3 },
      { s: "leyendo 12 archivos…", c: C.dim, at: -2 },
      { s: "<hc from=\"claude\"> ¿lo revisas?", c: C.amber, at: T.comunican + 0.25 },
      { s: "revisando el diff…", c: C.dim, at: T.pide + 0.5 },
      { s: "✓ 2 fallos: línea 14 y 31", c: C.green, at: T.contesta },
    ];
  return [
    { s: "> añade el login con Google", c: C.text, at: -3 },
    { s: "escribiendo login.ts…", c: C.dim, at: -2 },
    { s: "✓ código listo", c: C.green, at: T.codigo0 },
    { s: "$ herdr agent prompt codex --wait", c: C.amber, at: T.pide },
    { s: "esperando a Codex…", c: C.dim, at: T.espera },
    { s: "$ herdr agent read codex", c: C.amber, at: T.lee - 0.1 },
    { s: "→ arreglo línea 14 y 31", c: C.green, at: T.lee + 0.5 },
  ];
};

const Logo: React.FC<{ k: AgentK; size: number }> = ({ k, size }) => (
  <Img
    src={staticFile(AG[k].logo)}
    style={{ width: size, height: size, filter: k === "claude" ? "invert(58%) sepia(48%) saturate(900%) hue-rotate(335deg) brightness(95%)" : "invert(1)" }}
  />
);

const Pane: React.FC<{ k: AgentK; t: number; status: "work" | "done" | "wait"; glow: number }> = ({ k, t, status, glow }) => {
  const r = rectOf(k, t);
  if (r.o < 0.01) return null;
  const small = r.h < 200;
  const fs = small ? 15 : r.w > 800 ? 27 : 22;
  const lines = linesOf(k).filter((l) => t >= l.at);
  const shown = lines.slice(-Math.max(1, Math.floor((r.h - 70) / (fs * 1.55))));
  const stCol = status === "work" ? C.amber : status === "done" ? C.green : C.red;
  const walk = t >= T.llama && t < T.cada ? Math.abs(Math.sin((t - T.llama) * 7 + ORDER.indexOf(k) * 1.1)) * 16 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y - walk,
        width: r.w,
        height: r.h,
        opacity: r.o,
        borderRadius: 18,
        background: `linear-gradient(180deg, ${C.card2} 0%, ${C.card} 100%)`,
        border: `2px solid ${glow > 0 ? `rgba(255,181,71,${0.25 + glow * 0.75})` : C.line}`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.55)${glow > 0 ? `, 0 0 ${40 * glow}px rgba(255,181,71,${0.35 * glow})` : ""}`,
        overflow: "hidden",
      }}
    >
      <div style={{ height: small ? 40 : 56, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", borderBottom: `1px solid ${C.line}`, background: "rgba(255,255,255,0.03)" }}>
        <Logo k={k} size={small ? 22 : 30} />
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: small ? 20 : 26, color: AG[k].col }}>{AG[k].name}</span>
        <span style={{ marginLeft: "auto", width: 14, height: 14, borderRadius: 7, background: stCol, boxShadow: `0 0 12px ${stCol}` }} />
      </div>
      <div style={{ padding: small ? "10px 16px" : "14px 22px", display: "flex", flexDirection: "column", gap: fs * 0.45 }}>
        {shown.map((l, i) => {
          const isLast = i === shown.length - 1;
          const n = isLast ? Math.floor((t - l.at) * 38) : 999;
          return (
            <div key={l.s} style={{ fontFamily: MONO, fontWeight: 700, fontSize: fs, color: l.c ?? C.text, whiteSpace: "nowrap", overflow: "hidden" }}>
              {l.s.slice(0, Math.max(0, n))}
              {isLast && n < l.s.length + 8 && Math.floor(t * 3) % 2 === 0 ? <span style={{ color: C.amber }}>▌</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const center = (r: Rect): [number, number] => [r.x + r.w / 2, r.y + r.h / 2];

// paquete que viaja entre dos paneles con una etiqueta
const Packet: React.FC<{ t: number; t0: number; dur: number; from: [number, number]; to: [number, number]; label: string; bend?: number }> = ({ t, t0, dur, from, to, label, bend = 160 }) => {
  if (t < t0 - 0.05 || t > t0 + dur + 0.5) return null;
  const k = ease(t, t0, dur);
  const mx = (from[0] + to[0]) / 2 + bend;
  const my = (from[1] + to[1]) / 2;
  const qx = (1 - k) * (1 - k) * from[0] + 2 * (1 - k) * k * mx + k * k * to[0];
  const qy = (1 - k) * (1 - k) * from[1] + 2 * (1 - k) * k * my + k * k * to[1];
  const fade = 1 - clamp01((t - t0 - dur) / 0.5);
  const d = `M ${from[0]} ${from[1]} Q ${mx} ${my} ${to[0]} ${to[1]}`;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.55 * fade }}>
        <path d={d} stroke={C.amber} strokeWidth={3} fill="none" strokeDasharray="10 12" strokeDashoffset={-t * 60} />
      </svg>
      <div style={{ position: "absolute", left: qx - 16, top: qy - 16, width: 32, height: 32, borderRadius: 16, background: C.amber, boxShadow: `0 0 30px ${C.amber}`, opacity: fade }} />
      {label ? <div
        style={{
          position: "absolute",
          left: Math.min(1060 - 380, Math.max(20, qx + 26)),
          top: qy - 26,
          padding: "8px 16px",
          borderRadius: 10,
          background: "#2B2414",
          border: `2px solid ${C.amber}`,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 24,
          color: C.amber,
          whiteSpace: "nowrap",
          opacity: fade,
        }}
      >
        {label}
      </div> : null}
    </>
  );
};

// etiqueta fina estilo speedy: punto + línea + texto mayúsculas mono
const Label: React.FC<{ t: number; at: number; until?: number; x: number; y: number; tx: number; ty: number; text: string; col?: string }> = ({ t, at, until = 1e9, x, y, tx, ty, text, col = "#fff" }) => {
  const k = ease(t, at, 0.3) * (1 - ease(t, until, 0.25));
  if (k <= 0.001) return null;
  const lx = lerp(x, tx, k);
  const ly = lerp(y, ty, k);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
        <line x1={x} y1={y} x2={lx} y2={ly} stroke={col} strokeWidth={2} />
        <circle cx={x} cy={y} r={7} fill={col} />
      </svg>
      <div style={{ position: "absolute", left: tx < x ? Math.max(10, tx - 360) : tx + 12, width: tx < x ? Math.min(348, tx - 10) : 348, top: ty - 18, textAlign: tx < x ? "right" : "left", fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 1, whiteSpace: "pre-line", color: col, opacity: k, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
        {text}
      </div>
    </>
  );
};

// ---------- fondo: estudio oscuro, suelo con rejilla que se pierde en la niebla, viñeta y grano ----------
const Studio: React.FC<{ t: number }> = ({ t }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${C.bg1} 0%, ${C.bg0} 62%, #0A0B0E 100%)` }} />
    <div style={{ position: "absolute", left: -540, top: 1060, width: 2160, height: 1400, transform: "perspective(900px) rotateX(64deg)", transformOrigin: "50% 0%", opacity: 0.55 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "linear-gradient(rgba(255,181,71,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(255,181,71,0.22) 2px, transparent 2px)",
          backgroundSize: "120px 120px",
          backgroundPosition: `0 ${(t * 40) % 120}px`,
          maskImage: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.2) 100%)",
          WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.2) 100%)",
        }}
      />
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width={1080} height={1920}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 30) % 8} />
        </filter>
        <rect width={1080} height={1920} filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  </>
);

// ---------- escenas ----------
const statusOf = (k: AgentK, t: number): "work" | "done" | "wait" => {
  if (k === "codex") return t >= T.contesta ? "done" : "work";
  if (k === "claude") return t >= T.espera && t < T.lee ? "wait" : t >= T.codigo0 && t < T.pide ? "done" : "work";
  return t < 1.6 ? "done" : "work";
};

const Panes: React.FC<{ t: number }> = ({ t }) => {
  const glow = (k: AgentK) => {
    if (t < T.llama) {
      const at = k === "opencode" ? T.opencode : k === "codex" ? T.codex0 : T.claude0;
      return ease(t, at - 0.05, 0.2) * (1 - ease(t, at + 0.9, 0.4));
    }
    if (t >= T.claude1 && t < T.es) {
      if (k === "claude") return t < T.pide || t >= T.lee ? 1 : 0.2;
      if (k === "codex") return t >= T.pide + 0.5 && t < T.lee ? 1 : 0.2;
    }
    return 0;
  };
  return (
    <>
      {ORDER.map((k) => (
        <Pane key={k} k={k} t={t} status={statusOf(k, t)} glow={glow(k)} />
      ))}
    </>
  );
};

// escena 1: "en tres terminales" + "se comunican"
const S1Extras: React.FC<{ t: number }> = ({ t }) => {
  if (t > T.llama + 0.3) return null;
  const c = ORDER.map((k) => center(rectOf(k, t)));
  const out = 1 - ease(t, T.llama - 0.1, 0.25);
  return (
    <div style={{ opacity: out }}>
      {c.map((p, i) => {
        const k = ease(t, T.terminales0 - 0.1 + i * 0.12, 0.25);
        return k > 0 ? (
          <div key={i} style={{ position: "absolute", left: 120, top: p[1] - 50, width: 84, height: 100, borderRadius: 16, border: `3px solid ${C.amber}`, background: `${C.amber}1F`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.amber, opacity: k, transform: `scale(${0.6 + 0.4 * k})` }}>
            {i + 1}
          </div>
        ) : null;
      })}
      <Packet t={t} t0={T.comunican - 0.05} dur={0.6} from={[985, c[2][1]]} to={[985, c[1][1]]} label="" bend={70} />
      <Packet t={t} t0={T.comunican + 0.55} dur={0.6} from={[985, c[1][1]]} to={[985, c[0][1]]} label="" bend={70} />
    </div>
  );
};

// escena 2: herdr = el pastor del rebaño (el logo real es un carnero con ">_" en la cara)
const S2: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.llama - 0.1 || t > T.cada + 0.3) return null;
  const sp = ease(t, T.llama - 0.05, 0.4);
  const out = 1 - ease(t, T.cada - 0.6, 0.35);
  const name = "herdr";
  const n = Math.floor((t - T.herdr0 + 0.1) * 18);
  return (
    <div style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 540 - 150, top: 470 + (1 - sp) * 60, width: 300, height: 300, borderRadius: 64, overflow: "hidden", opacity: sp, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `scale(${0.85 + 0.15 * sp}) rotate(${Math.sin(t * 2) * 2}deg)` }}>
        <Img src={staticFile("herdr/logo.png")} style={{ width: 300, height: 300 }} />
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 800, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 110, color: "#fff", letterSpacing: 4 }}>
        {name.slice(0, Math.max(0, n))}
        <span style={{ color: C.amber, opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>_</span>
      </div>
      {t > T.ingles - 0.05 ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: 935, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.amber, letterSpacing: 2, opacity: ease(t, T.ingles - 0.05, 0.3) }}>
          HERDER = {t > T.pastor - 0.05 ? "PASTOR" : "…"}
        </div>
      ) : null}
    </div>
  );
};

// escena 3: la demo real del README de herdr, entera, con la barra de estados señalada
const DEMO_FROM = 0.7; // la demo va a 0,3x: entre 0,7 y 2,6 s se ve la barra de agentes de cerca
const S3: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.cada - 0.3 || t > T.vale + 0.1) return null;
  const k = ease(t, T.cada - 0.2, 0.45) * (1 - ease(t, T.vale - 0.55, 0.25));
  const W = 1000;
  const H = (W * 720) / 1280;
  const y = 520;
  const push = 1 + 0.05 * clamp01((t - T.cada) / (T.vale - T.cada));
  const states: [number, string, string][] = [
    [T.trabaja, "TRABAJANDO", C.amber],
    [T.terminado, "TERMINADO", C.green],
    [T.esperando, "TE ESPERA", C.red],
  ];
  return (
    <div style={{ opacity: k }}>
      <div style={{ position: "absolute", left: 540 - W / 2 - 14, top: y - 14, width: W + 28, height: H + 28, borderRadius: 26, background: "#0C0D10", border: `2px solid ${C.line}`, boxShadow: "0 40px 90px rgba(0,0,0,0.7)", transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 14, top: 14, width: W, height: H, borderRadius: 14, overflow: "hidden" }}>
          <Sequence from={Math.round((T.cada - 0.3) * 30)} layout="none">
            <OffthreadVideo src={staticFile("herdr/demo.mp4")} startFrom={Math.round(DEMO_FROM * 30)} playbackRate={0.3} muted style={{ width: W, height: H }} />
          </Sequence>
        </div>
      </div>
      <div style={{ position: "absolute", left: 540 - W / 2 + 60, top: y + 175, width: 250, height: 250, outline: `3px solid ${C.amber}`, background: `${C.amber}14`, opacity: ease(t, T.barra - 0.1, 0.25) }}>
        <Corner x="left" y="top" col={C.amber} />
        <Corner x="right" y="bottom" col={C.amber} />
      </div>
      <div style={{ position: "absolute", left: 540 - W / 2, top: y + H + 26, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.dim }}>Demo real de herdr (README de GitHub)</div>
      {/* la barra de agentes con los tres estados */}
      <div style={{ position: "absolute", left: 0, width: 1080, justifyContent: "center", top: 1165, display: "flex", gap: 18 }}>
        {states.map(([at, s, col]) => (
          <div key={s} style={{ padding: "10px 18px", borderRadius: 12, border: `2.5px solid ${col}`, background: `${col}22`, fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#fff", opacity: ease(t, at - 0.05, 0.25), transform: `translateY(${(1 - ease(t, at - 0.05, 0.25)) * 20}px)`, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: col, boxShadow: `0 0 12px ${col}` }} />
            {s}
          </div>
        ))}
      </div>
    </div>
  );
};

// escena 4-5: "¿cómo se hablan?" y herdr en el centro, manejado por los propios agentes
const S45: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.vale - 0.3 || t > T.claude1 + 0.3) return null;
  const out = 1 - ease(t, T.claude1 - 0.2, 0.3);
  const q = ease(t, T.como - 0.1, 0.3) * (1 - ease(t, T.los - 0.1, 0.25));
  const hub = ease(t, T.los - 0.1, 0.4);
  const hc: [number, number] = [540, 840];
  const ends = (["claude", "codex", "opencode"] as AgentK[]).map((k) => center(TRI[k]));
  return (
    <div style={{ opacity: out }}>
      {q > 0 ? (
        <div style={{ position: "absolute", left: 540 - 90, top: 760 - 90, width: 180, height: 180, borderRadius: 90, border: `4px dashed ${C.amber}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.amber, opacity: q, transform: `rotate(${t * 40}deg) scale(${0.7 + 0.3 * q})` }}>
          <span style={{ transform: `rotate(${-t * 40}deg)` }}>?</span>
        </div>
      ) : null}
      {hub > 0 ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: hub }}>
            {ends.map((e, i) => {
              const on = ease(t, T.los + 0.2 + i * 0.25, 0.3);
              return (
                <line key={i} x1={hc[0]} y1={hc[1]} x2={lerp(hc[0], e[0], on)} y2={lerp(hc[1], e[1], on)} stroke={C.amber} strokeWidth={4} strokeDasharray="12 10" strokeDashoffset={-t * 80} />
              );
            })}
          </svg>
          <div style={{ position: "absolute", left: hc[0] - 85, top: hc[1] - 85, width: 170, height: 170, borderRadius: 40, overflow: "hidden", transform: `scale(${0.6 + 0.4 * hub})`, opacity: hub, boxShadow: `0 0 50px rgba(255,181,71,0.45)`, border: `3px solid ${C.amber}` }}>
            <Img src={staticFile("herdr/logo.png")} style={{ width: 170, height: 170 }} />
          </div>
          <Label t={t} at={T.manejar - 0.1} x={hc[0] + 90} y={hc[1] + 40} tx={760} ty={hc[1] + 120} text="CLI + SOCKET" col={C.amber} />
        </>
      ) : null}
    </div>
  );
};

// escena 6: Claude pide a Codex que revise, espera, Codex contesta, Claude lee (los mensajes cruzan el hueco)
const Hop: React.FC<{ t: number; t0: number; x: number; down: boolean; label: string; side: 1 | -1 }> = ({ t, t0, x, down, label, side }) => {
  if (t < t0 - 0.05 || t > t0 + 1.4) return null;
  const k = ease(t, t0, 0.55);
  const fade = 1 - clamp01((t - t0 - 0.9) / 0.5);
  const y0 = down ? 780 : 890;
  const y1 = down ? 890 : 780;
  const y = lerp(y0, y1, k);
  return (
    <div style={{ opacity: fade }}>
      <div style={{ position: "absolute", left: x - 3, top: 772, width: 6, height: 126, background: `repeating-linear-gradient(180deg, ${C.amber} 0 10px, transparent 10px 20px)`, opacity: 0.5 }} />
      <div style={{ position: "absolute", left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: 16, background: C.amber, boxShadow: `0 0 30px ${C.amber}` }} />
      <div style={{ position: "absolute", top: 812, [side > 0 ? "left" : "right"]: side > 0 ? x + 34 : 1080 - x + 34, padding: "8px 16px", borderRadius: 10, background: "#2B2414", border: `2px solid ${C.amber}`, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.amber, whiteSpace: "nowrap" } as React.CSSProperties}>
        {label}
      </div>
    </div>
  );
};
const S6: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.claude1 - 0.2 || t > T.tu + 0.1) return null;
  return (
    <>
      <Hop t={t} t0={T.pide} x={300} down label="revisa mi diff" side={1} />
      <Hop t={t} t0={T.contesta} x={780} down={false} label="2 fallos" side={-1} />
      {t >= T.espera && t < T.contesta ? (
        <div style={{ position: "absolute", left: 540 - 28, top: 835 - 28, width: 56, height: 56, borderRadius: 28, border: `6px solid rgba(255,255,255,0.15)`, borderTopColor: C.amber, transform: `rotate(${t * 400}deg)` }} />
      ) : null}
    </>
  );
};

// escena 7: "Tú solo se lo pides una vez"
const S7: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.tu - 0.2 || t > T.es + 0.2) return null;
  const k = ease(t, T.tu - 0.1, 0.3) * (1 - ease(t, T.es - 0.35, 0.2));
  return (
    <div style={{ opacity: k }}>
      <AbsoluteFill style={{ background: "rgba(10,11,14,0.6)" }} />
      <div style={{ position: "absolute", left: 120, top: 700, width: 840, padding: "30px 34px", borderRadius: 22, background: C.card2, border: `2.5px solid ${C.amber}`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `scale(${0.9 + 0.1 * k})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.dim, marginBottom: 12 }}>Tú, a Claude:</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: "#fff" }}>
          {"> hazlo y que Codex lo revise".slice(0, Math.floor((t - T.tu) * 40))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 960, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.amber, opacity: ease(t, T.vez - 0.1, 0.25), transform: `scale(${0.8 + 0.2 * ease(t, T.vez - 0.1, 0.25)})` }}>
        ×1
      </div>
    </div>
  );
};

// escena 8: captura real de GitHub y contador de estrellas
const S8: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.es - 0.3 || t > T.mandaselo + 0.2) return null;
  const k = ease(t, T.es - 0.12, 0.4) * (1 - ease(t, T.mandaselo - 0.55, 0.25));
  const W = 960;
  const s = W / 2560;
  const H = 1800 * s;
  const y = 450;
  const n = Math.round(56000 * Math.pow(ease(t, T.num - 0.2, 1.1), 1));
  const star = ease(t, T.num - 0.2, 0.3);
  // botón "Star 56.2k" en la captura (px de la captura a 2x)
  const bx = 540 - W / 2 + 2355 * s;
  const by = y + 402 * s;
  return (
    <div style={{ opacity: k }}>
      <div style={{ position: "absolute", left: 540 - W / 2, top: y, width: W, height: H, borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.7)", transform: `scale(${0.96 + 0.04 * k})` }}>
        <Img src={staticFile("herdr/github.png")} style={{ width: W, height: H }} />
      </div>
      <div style={{ position: "absolute", left: 785, top: 934, width: 128, height: 26, outline: `3px solid ${C.green}`, background: `${C.green}22`, opacity: ease(t, T.abierto - 0.1, 0.25) }} />
      <div style={{ position: "absolute", left: bx - 52, top: by - 15, width: 104, height: 30, outline: `3px solid ${C.amber}`, background: `${C.amber}22`, opacity: star }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: y + H + 40, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#fff", letterSpacing: -2, opacity: star }}>
        <span style={{ color: C.amber }}>★</span> {n.toLocaleString("es-ES")}
      </div>
    </div>
  );
};

// escena 9: tres terminales que no se hablan + mándaselo
const S9: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.mandaselo - 0.2) return null;
  const k = ease(t, T.ninguna - 0.1, 0.3);
  const cs = (["opencode", "codex", "claude"] as AgentK[]).map((a) => center(END[a]));
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
        {[0, 1].map((i) => (
          <g key={i}>
            <line x1={1000} y1={cs[i][1] + 40} x2={1000} y2={cs[i + 1][1] - 40} stroke={C.red} strokeWidth={4} strokeDasharray="10 10" />
            <line x1={980} y1={(cs[i][1] + cs[i + 1][1]) / 2 - 20} x2={1020} y2={(cs[i][1] + cs[i + 1][1]) / 2 + 20} stroke={C.red} strokeWidth={6} />
            <line x1={1020} y1={(cs[i][1] + cs[i + 1][1]) / 2 - 20} x2={980} y2={(cs[i][1] + cs[i + 1][1]) / 2 + 20} stroke={C.red} strokeWidth={6} />
          </g>
        ))}
      </svg>
    </>
  );
};

// ---------- cámara: el mundo nunca está quieto ----------
const Cam: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const cuts = [0, T.llama, T.cada, T.vale, T.claude1, T.tu, T.es, T.mandaselo];
  const last = cuts.reduce((a, c) => (t >= c - 0.2 ? c : a), 0);
  const local = t - last;
  const push = 1 + Math.min(local, 6) * 0.008;
  const ry = Math.sin(t * 0.55) * 4;
  const rx = Math.sin(t * 0.4 + 1) * 2.5;
  return (
    <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "50% 45%" }}>
      <AbsoluteFill style={{ transform: `rotateY(${ry}deg) rotateX(${rx}deg) scale(${push})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- presentador: la mascota abajo en el centro ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.comunican, g: "point" },
  { at: T.llama, g: "explain" },
  { at: T.barra, g: "point" },
  { at: T.vale, g: "shrug" },
  { at: T.los, g: "explain" },
  { at: T.pide, g: "point" },
  { at: T.contesta, g: "explain" },
  { at: T.tu, g: "point" },
  { at: T.num, g: "cheer" },
  { at: T.mandaselo, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = React.useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.6;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.herdr0, T.num, T.mandaselo];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.3];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: ENV[Math.floor(t * 30)] ?? 0, blink: blinkAt(t, 2), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  const base = 1985 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

// ---------- subtítulos arriba con caja de selección en la palabra clave ----------
const KEY: Record<string, string> = {
  opencode: C.amber, codex: C.amber, claude: C.claude, terminales: C.amber, comunican: C.green, herdr: C.amber,
  pastor: C.amber, barra: C.amber, trabaja: C.amber, terminado: C.green, esperando: C.red, hablan: C.amber,
  revise: C.amber, contesta: C.green, una: C.amber, abierto: C.green, "56.000": C.amber, mandaselo: C.amber, ninguna: C.red,
};
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 290, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 52,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.62)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}2E` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const HerdrReel: React.FC = () => {
  const { t } = useT();
  const fadeOut = clamp01((DURATION - t) / 0.4);
  return (
    <AbsoluteFill style={{ background: C.bg0, overflow: "hidden" }}>
      <Studio t={t} />
      <Cam t={t}>
        <Panes t={t} />
        <S1Extras t={t} />
        <S2 t={t} />
        <S3 t={t} />
        <S45 t={t} />
        <S6 t={t} />
        <S8 t={t} />
        <S9 t={t} />
      </Cam>
      <S7 t={t} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,11,14,0.85) 0%, rgba(10,11,14,0) 24%, rgba(10,11,14,0) 70%, rgba(10,11,14,0.75) 100%)", pointerEvents: "none" }} />
      <Presenter />
      <Captions t={t} />
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/herdr.wav")} />
    </AbsoluteFill>
  );
};
