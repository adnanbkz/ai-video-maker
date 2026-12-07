// Vídeo: "Fable 5.2 ya ha salido a la realidad" (2026-11-10). ~49 s, voz Emilio.
// Noticia de Xataka (Fable 5.2 diseñó tres aparatos que funcionan). Formato copiado del carrusel oficial de Claude
// DfkQCmCoH68 ("Which Claude model should you use?"): fondo crema, titulares con serifa negros, píldoras de colores
// (verde Fable, naranja Opus, azul Sonnet, rosa Haiku) y camino de puntos con "Estás aquí". Aquí el camino va del
// prompt al aparato real. Fotos reales de Anthropic (vía Xataka) en public/refs/fable/.
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/fraunces/800.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../fable.timing.json";
import envJson from "../fable.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const SERIF = "Fraunces, Georgia, serif";
export const C = {
  cream: "#F4F3EE",
  ink: "#141413",
  fable: "#649C88",
  opus: "#D9775A",
  sonnet: "#6B9BCD",
  haiku: "#C46383",
  sand: "#E8E3D6",
  red: "#C8432F",
};

export const T = {
  realidad: A("realidad"),
  codigo: A("codigo", 0),
  aparatos: A("aparatos"),
  anthropic: A("anthropic"),
  modelo: A("modelo"),
  programa: A("programa"),
  rapido: A("rapido"),
  formalizo: A("formalizo"),
  fermat: A("fermat"),
  pero0: A("pero", 0),
  benchmarks: A("benchmarks"),
  pidieron: A("pidieron"),
  tres: A("tres"),
  asistente: A("asistente"),
  altavoz: A("altavoz"),
  pc: A("pc"),
  mascota: A("mascota"),
  bolsillo: A("bolsillo"),
  y_hizo: A("y"), // placeholder overwritten below
  hizo: A("hizo"),
  especificaciones: A("especificaciones"),
  dibujo: A("dibujo"),
  esquemas: A("esquemas"),
  coloco: A("coloco"),
  componente: A("componente"),
  trazo: A("trazo"),
  cobre: A("cobre"),
  placas0: A("placas", 0),
  diseno: A("diseno"),
  carcasa: A("carcasa"),
  d3: A("3d"),
  firmware: A("firmware"),
  piezas: A("piezas"),
  fabrico: A("fabrico"),
  diode: A("diode"),
  parametro: A("parametro"),
  semanas: A("semanas"),
  funcionando: A("funcionando"),
  anteriores: A("anteriores"),
  placas1: A("placas", 1),
  p95: A("95"),
  inservibles: A("inservibles"),
  prototipos: A("prototipos"),
  pero1: A("pero", 2),
  ia: A("ia"),
  codigo1: A("codigo", 1),
  fabrica: A("fabrica"),
  cosas: A("cosas"),
  tu: A("tu"),
  pedirias: A("pedirias"),
  sigueme: A("sigueme"),
};
T.y_hizo = T.hizo - 0.25;
const CUTS = [T.anthropic - 0.12, T.tres - 0.12, T.y_hizo - 0.1, T.fabrico - 0.12, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0.6 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const img = (n: string) => staticFile(`refs/fable/${n}`);

// ---------- fondo: papel crema con manchas de color que cambian por bloque ----------
const BLOCK_TINTS: [string, string, string][] = [
  [C.fable, C.opus, "#F4F3EE"],
  [C.sonnet, C.fable, "#EEF1EC"],
  [C.opus, C.haiku, "#F7EFE6"],
  [C.sonnet, C.opus, "#EEF0F2"],
  [C.fable, C.haiku, "#F3F1EA"],
  [C.fable, C.sonnet, "#F4F3EE"],
];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const Paper: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const pIn = b > 0 ? ease(t, CUTS[b - 1], 0.5) : 1;
  const prev = BLOCK_TINTS[Math.max(0, b - 1)];
  const cur = BLOCK_TINTS[b];
  const blob = (col: string, x: number, y: number, s: number, o: number) => (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle, ${col}${Math.round(o * 255).toString(16).padStart(2, "0")} 0%, transparent 62%)` }} />
  );
  const layer = (tint: [string, string, string], o: number, k: number) => (
    <AbsoluteFill style={{ opacity: o, background: tint[2] }}>
      {blob(tint[0], 160 + Math.sin(t * 0.4 + k) * 140, 420 + Math.cos(t * 0.33) * 120, 1100, 0.32)}
      {blob(tint[1], 900 + Math.cos(t * 0.37 + k) * 120, 1350 + Math.sin(t * 0.29) * 140, 1200, 0.3)}
      {blob("#FFFFFF", 540 + Math.sin(t * 0.2) * 200, 900, 900, 0.5)}
    </AbsoluteFill>
  );
  // grid de plano en el bloque del diseño
  const gridO = (b === 3 ? pIn : 0) + (b === 4 ? 1 - ease(t, CUTS[3], 0.5) : 0);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.cream }}>
      {layer(prev, 1, b - 1)}
      {layer(cur, pIn, b)}
      <AbsoluteFill
        style={{
          opacity: gridO * 0.55,
          backgroundImage: `linear-gradient(${C.sonnet}33 2px, transparent 2px), linear-gradient(90deg, ${C.sonnet}33 2px, transparent 2px)`,
          backgroundSize: "60px 60px",
          backgroundPosition: `${(t * 12) % 60}px ${(t * 20) % 60}px`,
        }}
      />
      {/* píldoras desenfocadas flotando: profundidad */}
      {Array.from({ length: 8 }).map((_, i) => {
        const col = [C.fable, C.opus, C.sonnet, C.haiku][i % 4];
        const w = 160 + rnd(i) * 160;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 120 + Math.sin(t * 0.3 + i) * 40,
              top: ((rnd(i + 40) * 2200 - t * (18 + 10 * (i % 3))) % 2200 + 2200) % 2200 - 200,
              width: w,
              height: w * 0.32,
              borderRadius: 999,
              background: col,
              opacity: 0.22,
              filter: "blur(14px)",
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.22, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
type Entry = "up" | "zoom" | "left" | "right" | "drop";
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; w?: number; entry?: Entry; rot?: number; children: React.ReactNode; z?: number }> = ({
  at,
  until = 999,
  x,
  y,
  w,
  entry = "up",
  rot = 0,
  children,
  z,
}) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.05 || t > until + 0.35) return null;
  const p = sp(at, 190, 14);
  const out = ease(t, until, 0.3, Easing.in(Easing.cubic));
  const fl = Math.sin((t - at) * 1.6) * 6;
  let tr = "";
  if (entry === "up") tr = `translateY(${(1 - p) * 160 + out * -120}px) scale(${0.85 + 0.15 * p - out * 0.1})`;
  if (entry === "zoom") tr = `scale(${0.3 + 0.7 * p + out * 0.25})`;
  if (entry === "left") tr = `translateX(${(1 - p) * -1100 + out * 1100}px)`;
  if (entry === "right") tr = `translateX(${(1 - p) * 1100 + out * -1100}px)`;
  if (entry === "drop") tr = `translateY(${(1 - p) * -900 + out * 600}px)`;
  return (
    <Abs style={{ left: x, top: y + fl, width: w, zIndex: z, opacity: Math.min(clamp01(p * 3), 1 - out), transform: `${tr} rotate(${rot + Math.sin((t - at) * 1.1) * 0.8}deg)`, transformOrigin: "50% 50%" }}>
      {children}
    </Abs>
  );
};

const Card: React.FC<{ w: number; h?: number; pad?: number; children?: React.ReactNode; bg?: string; style?: React.CSSProperties }> = ({ w, h, pad = 28, children, bg = "#FFFFFF", style }) => (
  <div style={{ width: w, height: h, boxSizing: "border-box", padding: pad, background: bg, borderRadius: 36, border: `3px solid ${C.ink}14`, boxShadow: "0 30px 70px rgba(40,30,10,0.18), 0 6px 14px rgba(40,30,10,0.10)", overflow: "hidden", ...style }}>
    {children}
  </div>
);

const Pill: React.FC<{ col: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ col, children, size = 64, style }) => (
  <div style={{ display: "inline-block", background: col, borderRadius: 999, padding: `${size * 0.22}px ${size * 0.62}px`, fontFamily: SERIF, fontWeight: 700, fontSize: size, color: C.ink, letterSpacing: -size * 0.03, whiteSpace: "nowrap", lineHeight: 1.05, ...style }}>
    {children}
  </div>
);

const Photo: React.FC<{ src: string; w: number; h: number; zoom?: number; at?: number; pos?: string; label?: string; labelCol?: string }> = ({ src, w, h, zoom = 0.06, at = 0, pos = "50% 50%", label, labelCol = C.fable }) => {
  const { t } = useT();
  const k = 1.04 + zoom * clamp01((t - at) / 5);
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 32, overflow: "hidden", boxShadow: "0 30px 70px rgba(40,30,10,0.25)", border: "6px solid #fff" }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${k})` }} />
      {label ? (
        <div style={{ position: "absolute", left: 20, bottom: 20 }}>
          <Pill col={labelCol} size={40}>
            {label}
          </Pill>
        </div>
      ) : null}
    </div>
  );
};

const Serif: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties; col?: string }> = ({ size, children, style, col = C.ink }) => (
  <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.035, color: col, ...style }}>{children}</div>
);

// camino de puntos (el del carrusel) que se dibuja de p0 a p1, con el marcador "Estás aquí"
const DotPath: React.FC<{ d: string; len: number; prog: number; w: number; h: number; marker?: boolean; label?: string; id: string }> = ({ d, prog, w, h, marker = true, label = "Estás aquí", id }) => {
  const ref = useRef<SVGPathElement>(null);
  const [st, setSt] = React.useState<{ x: number; y: number; L: number }>({ x: 0, y: 0, L: 1 });
  useLayoutEffect(() => {
    if (ref.current) {
      const L = ref.current.getTotalLength();
      const q = ref.current.getPointAtLength(L * clamp01(prog));
      if (q.x !== st.x || q.y !== st.y || L !== st.L) setSt({ x: q.x, y: q.y, L });
    }
  });
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-100} y={-100} width={w + 200} height={h + 200}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={40} strokeDasharray={`${st.L * clamp01(prog)} ${st.L * 2}`} />
        </mask>
      </defs>
      <path ref={ref} d={d} fill="none" stroke="transparent" />
      <path d={d} fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" strokeDasharray="0.1 30" mask={`url(#${id})`} />
      {marker ? (
        <g transform={`translate(${st.x},${st.y})`}>
          <circle r={30} fill={C.ink} />
          <circle r={13} fill="#fff" />
          {label ? (
            <text x={50} y={14} fontFamily={SANS} fontWeight={800} fontSize={40} fill={C.ink}>
              {label}
            </text>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
};

const Caret: React.FC<{ col?: string; h?: number }> = ({ col = C.ink, h = 48 }) => {
  const { t } = useT();
  return <span style={{ display: "inline-block", width: 5, height: h, background: col, marginLeft: 4, verticalAlign: "middle", opacity: Math.sin(t * 9) > 0 ? 1 : 0 }} />;
};
const typedS = (s: string, t: number, t0: number, cps = 26) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - t0) * cps))));

const Check: React.FC<{ s: number; col?: string }> = ({ s, col = C.fable }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill={col} stroke={C.ink} strokeWidth={6} />
    <path d="M28 52 L44 68 L74 34" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill={C.red} stroke={C.ink} strokeWidth={6} />
    <path d="M32 32 L68 68 M68 32 L32 68" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
  </svg>
);

// ================= BLOQUE 1: GANCHO =================
// Fotograma 0: titular serif + píldora "Fable 5.2" saliendo de una ventana de código hacia la foto real.
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > T.anthropic + 0.4) return null;
  const out = ease(t, T.anthropic - 0.45, 0.3, Easing.in(Easing.cubic));
  const words = ["Fable 5.2", "ya ha salido", "a la", "realidad"];
  const starts = [0, 0.32, 0.9, T.realidad - 0.05];
  // la ventana de código se encoge y la foto real crece (de código a objeto)
  const toReal = ease(t, T.aparatos - 0.25, 0.6, Easing.inOut(Easing.cubic));
  const codeP = sp(0.05, 170, 15);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${-out * 200}px)` }}>
      <Abs style={{ left: 70, top: 270, width: 940 }}>
        {words.map((w, i) => {
          const p = sp(starts[i], 220, 15);
          if (i === 0)
            return (
              <div key={i} style={{ transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -8}deg)`, transformOrigin: "0% 50%", opacity: clamp01(p * 3), marginBottom: 14 }}>
                <Pill col={C.fable} size={112}>
                  Fable 5.2
                </Pill>
              </div>
            );
          return (
            <Serif key={i} size={i === 3 ? 150 : 104} style={{ opacity: clamp01(p * 3), transform: `translateY(${(1 - p) * 60}px)`, display: i === 2 ? "inline-block" : "block", marginRight: 24 }}>
              {i === 3 ? <span style={{ background: `linear-gradient(transparent 62%, ${C.opus}aa 62%)`, padding: "0 6px" }}>{w}</span> : w}
            </Serif>
          );
        })}
      </Abs>
      {/* ventana de código (lo de antes) */}
      <Abs style={{ left: 70, top: 860 + (1 - codeP) * 300, transform: `scale(${1 - toReal * 0.45}) rotate(${-4 + toReal * -6}deg)`, transformOrigin: "0% 100%", opacity: 1 - toReal * 0.6 }}>
        <Card w={720} pad={0}>
          <div style={{ display: "flex", gap: 12, padding: "18px 22px", borderBottom: `2px solid ${C.ink}12` }}>
            {[C.opus, C.fable, C.sonnet].map((c) => (
              <div key={c} style={{ width: 22, height: 22, borderRadius: 11, background: c }} />
            ))}
            <div style={{ fontFamily: MONO, fontSize: 24, color: "#888", marginLeft: 12 }}>vibe_coding.py</div>
          </div>
          <div style={{ padding: "18px 26px", fontFamily: MONO, fontSize: 30, lineHeight: 1.5, color: C.ink, height: 210 }}>
            {["def app():", "  return 'otra web'", "# solo pantalla..."].map((l, i) => (
              <div key={i} style={{ opacity: t > 0.15 + i * 0.35 ? 1 : 0, color: i === 2 ? "#999" : C.ink }}>
                {l}
              </div>
            ))}
          </div>
        </Card>
        {t > T.codigo && t < T.aparatos ? (
          <div style={{ position: "absolute", right: -30, top: -30 }}>
            <Cross s={110} />
          </div>
        ) : null}
      </Abs>
      {/* foto real de los tres aparatos */}
      {t > T.aparatos - 0.3 ? (
        <Abs style={{ left: 60, top: 810, transform: `scale(${0.5 + 0.5 * toReal}) rotate(${3 - toReal * 3}deg)`, transformOrigin: "60% 100%", opacity: toReal }}>
          <Photo src={img("portada.jpg")} w={700} h={470} at={T.aparatos} zoom={0.1} label="Reales" />
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// ================= BLOQUE 2: el modelo, sus datos y "no son los benchmarks" =================
const MODELS: [string, string][] = [
  ["Fable 5.2", C.fable],
  ["Opus 5.5", C.opus],
  ["Sonnet 5.5", C.sonnet],
  ["Haiku 5.5", C.haiku],
];
// Recreación del carrusel: píldoras + camino de puntos + "Estás aquí" que sube hasta Fable
const Picker: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.anthropic - 0.05;
  const to = T.programa - 0.4;
  if (t < from - 0.1 || t > to + 0.4) return null;
  const out = ease(t, to, 0.35, Easing.in(Easing.cubic));
  const prog = ease(t, from + 0.6, 1.2, Easing.inOut(Easing.cubic));
  return (
    <Abs style={{ left: 60, top: 280, width: 960, height: 760, opacity: 1 - out, transform: `translateX(${-out * 300}px)` }}>
      <Serif size={92} style={{ opacity: clamp01(sp(from, 200, 15) * 2), transform: `translateY(${(1 - sp(from, 200, 15)) * 40}px)` }}>
        Nuevo modelo
      </Serif>
      <Abs style={{ left: 0, top: 150, width: 960, height: 620 }}>
        <DotPath id="dp1" d="M 50 580 L 50 70 Q 50 30 90 30 L 960 30" len={1450} prog={prog * 0.36} w={960} h={620} />
        {MODELS.map(([n, c], i) => {
          const p = sp(from + 0.15 + i * 0.1, 200, 14);
          const hl = i === 0 ? ease(t, from + 1.6, 0.3) : 0;
          return (
            <div key={n} style={{ position: "absolute", left: 120, top: 150 + i * 118, transform: `translateX(${(1 - p) * 400}px) scale(${1 + hl * 0.12})`, transformOrigin: "0% 50%", opacity: clamp01(p * 2) * (i === 0 ? 1 : 1 - hl * 0.55) }}>
              <Pill col={c} size={64}>
                {n}
              </Pill>
            </div>
          );
        })}
      </Abs>
    </Abs>
  );
};

const Stats: React.FC = () => {
  const { t } = useT();
  const from = T.programa - 0.05;
  const to = T.pero0 - 0.05;
  return (
    <>
      <Pop at={from} until={to} x={70} y={300} entry="left" rot={-3}>
        <Card w={460} h={300}>
          <Serif size={52}>Programa</Serif>
          <div style={{ fontFamily: MONO, fontSize: 26, marginTop: 18, lineHeight: 1.5 }}>
            <div style={{ color: C.fable }}>{typedS("49,1 % FrontierCode", t, from + 0.2)}</div>
            <div style={{ color: "#999" }}>{typedS("Opus 5.5: 45,5 %", t, from + 0.9)}</div>
          </div>
          <div style={{ marginTop: 22 }}>
            <Pill col={C.fable} size={34}>
              mejor
            </Pill>
          </div>
        </Card>
      </Pop>
      <Pop at={T.rapido - 0.1} until={to} x={560} y={340} entry="right" rot={3}>
        <Card w={440} h={300}>
          <Serif size={52}>Rápido</Serif>
          {/* velocímetro */}
          <svg width={380} height={180} viewBox="0 0 380 180" style={{ marginTop: 6 }}>
            <path d="M 40 170 A 150 150 0 0 1 340 170" fill="none" stroke={C.sand} strokeWidth={28} strokeLinecap="round" />
            <path d="M 40 170 A 150 150 0 0 1 340 170" fill="none" stroke={C.opus} strokeWidth={28} strokeLinecap="round" strokeDasharray={`${ease(t, T.rapido, 0.8) * 400} 600`} />
            <g transform={`translate(190,170) rotate(${-90 + ease(t, T.rapido, 0.8, Easing.out(Easing.back(2))) * 150})`}>
              <rect x={-5} y={-130} width={10} height={130} rx={5} fill={C.ink} />
              <circle r={16} fill={C.ink} />
            </g>
            <text x={300} y={70} fontFamily={SERIF} fontWeight={800} fontSize={44} fill={C.ink} opacity={ease(t, T.rapido + 0.4, 0.3)}>
              +30%
            </text>
          </svg>
        </Card>
      </Pop>
      <Pop at={T.formalizo - 0.05} until={to} x={140} y={690} entry="zoom" rot={-2}>
        <Card w={800} h={300} bg="#FFFDF6">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Serif size={46}>Último teorema de Fermat</Serif>
          </div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 96, textAlign: "center", marginTop: 26, color: C.ink, letterSpacing: -2 }}>
            {typedS("aⁿ + bⁿ ≠ cⁿ", t, T.formalizo + 0.2, 14)}
          </div>
          {t > T.fermat ? (
            <div style={{ position: "absolute", right: 30, top: 40, transform: `scale(${ease(t, T.fermat, 0.25, Easing.out(Easing.back(3)))})` }}>
              <Check s={90} />
            </div>
          ) : null}
        </Card>
      </Pop>
    </>
  );
};

const Bench: React.FC = () => {
  const { t } = useT();
  const from = T.pero0 - 0.05;
  const to = T.pidieron - 0.45;
  const push = ease(t, T.benchmarks + 0.35, 0.45, Easing.in(Easing.cubic));
  return (
    <>
      <Pop at={from} until={to} x={110} y={290} entry="drop" rot={-2}>
        <div style={{ transform: `translateX(${push * -150}px) rotate(${push * -8}deg) scale(${1 - push * 0.25})`, opacity: 1 - push * 0.55, filter: `grayscale(${push})` }}>
          <Photo src={img("gdpx.jpg")} w={860} h={700} pos="50% 30%" zoom={0.08} at={from} />
        </div>
        {t > T.benchmarks + 0.35 ? (
          <div style={{ position: "absolute", left: 300, top: 260, transform: `rotate(-12deg) scale(${ease(t, T.benchmarks + 0.35, 0.25, Easing.out(Easing.back(3)))})` }}>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 84, color: "#fff", background: C.red, padding: "8px 30px", borderRadius: 18, border: `5px solid ${C.ink}` }}>Lo de menos</div>
          </div>
        ) : null}
      </Pop>
    </>
  );
};

const PromptBox: React.FC<{ x: number; y: number; w: number; text: string; t0: number; col?: string; size?: number }> = ({ x, y, w, text, t0, col = C.opus, size = 46 }) => {
  const { t } = useT();
  return (
    <Abs style={{ left: x, top: y }}>
      <Card w={w} pad={26} style={{ borderRadius: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width={56} height={56} viewBox="0 0 100 100">
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={46} y={8} width={8} height={36} rx={4} fill={col} transform={`rotate(${i * 45} 50 50)`} />
            ))}
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size, color: C.ink, flex: 1 }}>
            {typedS(text, t, t0)}
            <Caret h={size} />
          </div>
        </div>
      </Card>
    </Abs>
  );
};

const AskAfter: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.pidieron - 0.1;
  const to = T.tres - 0.42;
  if (t < from - 0.05 || t > to + 0.35) return null;
  const p = sp(from, 200, 15);
  const out = ease(t, to, 0.3, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${(1 - p) * 300 - out * 200}px)` }}>
      <Abs style={{ left: 70, top: 330 }}>
        <Serif size={96}>¿Y después?</Serif>
      </Abs>
      <PromptBox x={60} y={560} w={960} text="Diseña un aparato que..." t0={from + 0.2} />
    </AbsoluteFill>
  );
};

// ================= BLOQUE 3: tres prompts, tres aparatos =================
const ThreeDevices: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.tres - 0.1;
  const to = T.y_hizo - 0.42;
  if (t < from - 0.05 || t > to + 0.4) return null;
  const out = ease(t, to, 0.35, Easing.in(Easing.cubic));
  const items: [string, string, number, string, string][] = [
    ["Asistente", "hub.jpg", T.asistente, C.fable, "un asistente de voz"],
    ["Altavoz", "speaker.jpg", T.altavoz, C.sonnet, "un altavoz para el PC"],
    ["Mascota", "pet.jpg", T.mascota, C.haiku, "una mascota de bolsillo"],
  ];
  const nP = sp(from, 240, 13);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.1})` }}>
      <Abs style={{ left: 70, top: 270, display: "flex", alignItems: "baseline", gap: 22 }}>
        <Serif size={170} style={{ transform: `scale(${0.5 + 0.5 * nP})`, transformOrigin: "0% 80%" }}>
          3
        </Serif>
        <Serif size={84} style={{ opacity: clamp01(nP * 2) }}>
          prompts
        </Serif>
      </Abs>
      {items.map(([n, f, at, col, prompt], i) => {
        const p = sp(at - 0.1, 200, 14);
        const lay = [
          { x: 60, y: 480, r: -3 },
          { x: 560, y: 560, r: 3 },
          { x: 250, y: 800, r: -1.5 },
        ][i];
        return (
          <Abs key={n} style={{ left: lay.x, top: lay.y + Math.sin(t * 1.4 + i) * 8, transform: `translateY(${(1 - p) * 500}px) rotate(${lay.r}deg) scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 3) }}>
            <Card w={i === 2 ? 580 : 460} pad={18} style={{ borderRadius: 34 }}>
              <div style={{ fontFamily: MONO, fontSize: 24, color: "#777", padding: "4px 8px 12px" }}>
                &gt; {typedS(prompt, t, at - 0.05, 40)}
              </div>
              <Photo src={img(f)} w={i === 2 ? 544 : 424} h={i === 2 ? 200 : 250} at={at} label={n} labelCol={col} />
            </Card>
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// ================= BLOQUE 4: ¿qué hizo? el camino de diseño =================
const STEPS: { at: number; label: string; col: string }[] = [
  { at: T.especificaciones, label: "Especificaciones", col: C.fable },
  { at: T.esquemas, label: "Esquemas", col: C.opus },
  { at: T.componente, label: "Componentes", col: C.sonnet },
  { at: T.cobre, label: "Pistas de cobre", col: C.haiku },
  { at: T.carcasa, label: "Carcasa 3D", col: C.fable },
  { at: T.firmware, label: "Firmware", col: C.opus },
  { at: T.piezas, label: "Lista de piezas", col: C.sonnet },
];
const Design: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.y_hizo - 0.1;
  const to = T.fabrico - 0.45;
  if (t < from - 0.05 || t > to + 0.4) return null;
  const out = ease(t, to, 0.35, Easing.in(Easing.cubic));
  const qP = sp(from, 230, 13);
  const qOut = ease(t, T.especificaciones - 0.3, 0.3);
  const idx = STEPS.reduce((a, s, i) => (t >= s.at - 0.15 ? i : a), -1);
  // la columna de pasos (camino de puntos a la izquierda, como en el carrusel)
  const prog = idx < 0 ? 0 : (idx + ease(t, STEPS[idx].at - 0.15, 0.4)) / STEPS.length;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateX(${-out * 400}px)` }}>
      {/* pregunta grande */}
      {qOut < 1 ? (
        <Abs style={{ left: 70, top: 520, opacity: 1 - qOut, transform: `scale(${0.6 + 0.4 * qP + qOut * 0.2})`, transformOrigin: "0% 50%" }}>
          <Serif size={170}>¿Y qué</Serif>
          <Serif size={170}>
            <span style={{ background: `linear-gradient(transparent 60%, ${C.fable}cc 60%)`, padding: "0 8px" }}>hizo?</span>
          </Serif>
        </Abs>
      ) : null}
      {/* lista de pasos con el camino de puntos */}
      {qOut > 0 ? (
        <Abs style={{ left: 40, top: 270, width: 420, height: 800, opacity: qOut }}>
          <DotPath id="dp2" d="M 40 20 L 40 760" len={740} prog={prog} w={420} h={800} marker label="" />
          {STEPS.map((s, i) => {
            const p = sp(s.at - 0.15, 210, 14);
            const done = i < idx;
            return (
              <div key={s.label} style={{ position: "absolute", left: 92, top: i * 106 - 6, opacity: clamp01(p * 3) * (done ? 0.55 : 1), transform: `translateX(${(1 - p) * 200}px) scale(${i === idx ? 1 : 0.86})`, transformOrigin: "0% 50%" }}>
                <Pill col={s.col} size={38}>
                  {s.label}
                </Pill>
              </div>
            );
          })}
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// detalle de cada paso (a la derecha de la lista)
const SpecDoc: React.FC = () => {
  const { t } = useT();
  const lines = ["MCU: ESP32-S3", "Micro: 2 × MEMS", "USB-C · 5 V", "Batería: 1000 mAh"];
  return (
    <Card w={540} h={520} bg="#FFFDF6">
      <Serif size={44}>spec.md</Serif>
      <div style={{ fontFamily: MONO, fontSize: 28, lineHeight: 1.75, marginTop: 18 }}>
        {lines.map((l, i) => (
          <div key={l} style={{ opacity: t > T.especificaciones + i * 0.18 ? 1 : 0 }}>
            <span style={{ color: C.fable }}>- </span>
            {l}
          </div>
        ))}
      </div>
    </Card>
  );
};
// pistas de cobre dibujándose sobre la placa real
const Traces: React.FC<{ t0: number }> = ({ t0 }) => {
  const { t } = useT();
  const paths = [
    { d: "M 30 80 L 160 80 L 220 140 L 400 140", c: C.red },
    { d: "M 30 220 L 120 220 L 200 300 L 420 300 L 480 240", c: "#3E6FD8" },
    { d: "M 60 400 L 240 400 L 300 340 L 500 340", c: C.red },
    { d: "M 100 30 L 100 160 L 300 360 L 300 480", c: "#3E6FD8" },
  ];
  return (
    <svg width={520} height={500} viewBox="0 0 520 500" style={{ position: "absolute", left: 10, top: 10 }}>
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill="none" stroke={p.c} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${ease(t, t0 + i * 0.15, 0.6) * 800} 900`} opacity={0.9} />
      ))}
    </svg>
  );
};
const BOM: React.FC = () => {
  const { t } = useT();
  const rows = [
    ["ESP32-S3", "1"],
    ["Altavoz 28 mm", "1"],
    ["Condensador 10 µF", "6"],
    ["Carcasa PLA", "1"],
  ];
  return (
    <Card w={540} h={420}>
      <Serif size={44}>Lista de piezas</Serif>
      <div style={{ marginTop: 16 }}>
        {rows.map(([a, b], i) => (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 30, padding: "10px 0", borderBottom: `2px solid ${C.ink}12`, opacity: t > T.piezas + i * 0.12 ? 1 : 0 }}>
            <span>{a}</span>
            <span style={{ fontFamily: MONO, color: C.opus }}>×{b}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};
const DesignDetail: React.FC = () => {
  const { t } = useT();
  const X = 470;
  const Y = 300;
  const end = T.fabrico - 0.45;
  return (
    <>
      <Pop at={T.especificaciones - 0.1} until={T.esquemas - 0.5} x={X} y={Y} entry="right" rot={2}>
        <SpecDoc />
      </Pop>
      <Pop at={T.esquemas - 0.15} until={T.componente - 0.5} x={X} y={Y} entry="zoom" rot={-2}>
        <Photo src={img("board_before.jpg")} w={540} h={520} label="Esquema" labelCol={C.opus} />
      </Pop>
      <Pop at={T.componente - 0.15} until={T.cobre - 0.5} x={X} y={Y} entry="right" rot={2}>
        <Photo src={img("board_after.jpg")} w={540} h={520} label="Piezas" labelCol={C.sonnet} />
      </Pop>
      <Pop at={T.cobre - 0.15} until={T.carcasa - 0.5} x={X} y={Y} entry="zoom" rot={-1}>
        <div style={{ position: "relative" }}>
          <Photo src={img("layout.jpg")} w={540} h={520} at={T.cobre} zoom={0.15} />
          <Traces t0={T.cobre} />
        </div>
      </Pop>
      <Pop at={T.carcasa - 0.15} until={T.firmware - 0.5} x={X} y={Y} entry="right" rot={2}>
        <div style={{ position: "relative" }}>
          <Photo src={img("cad.jpg")} w={540} h={600} label="3D" labelCol={C.fable} />
        </div>
      </Pop>
      <Pop at={T.firmware - 0.15} until={T.piezas - 0.5} x={X} y={Y} entry="zoom" rot={-2}>
        <Card w={540} h={420} bg="#1E1E1C" pad={30}>
          <div style={{ fontFamily: MONO, fontSize: 26, lineHeight: 1.6, color: "#EDEAE0" }}>
            {["void setup() {", "  mic.begin();", "  led.pulse();", "}", "void loop() {", "  pet.feed();"].map((l, i) => (
              <div key={i} style={{ opacity: t > T.firmware + i * 0.1 ? 1 : 0, color: i % 3 === 1 ? "#9FD4BF" : "#EDEAE0" }}>
                {l}
              </div>
            ))}
          </div>
        </Card>
      </Pop>
      <Pop at={T.piezas - 0.15} until={end} x={X} y={Y} entry="right" rot={2}>
        <BOM />
      </Pop>
    </>
  );
};

// ================= BLOQUE 5: fabricado, funciona, y la IA fabrica cosas =================
const Built: React.FC = () => {
  const { t } = useT();
  const from = T.fabrico - 0.12;
  const sep = ease(t, from + 0.2, 0.9, Easing.inOut(Easing.cubic));
  return (
    <>
      <Pop at={from} until={T.anteriores - 0.5} x={70} y={280} entry="zoom">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Serif size={86}>Lo fabricó</Serif>
          <Pill col={C.opus} size={70}>
            Diode
          </Pill>
        </div>
      </Pop>
      <Pop at={from + 0.1} until={T.semanas - 0.5} x={90} y={430} entry="up" rot={-2}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <div style={{ transform: `translateX(${(1 - sep) * 260}px) scale(${1 - sep * 0.1})`, opacity: 1 - sep * 0.3 }}>
            <Photo src={img("assembly.jpg")} w={380} h={460} />
          </div>
          <div style={{ opacity: sep, transform: `translateX(${(1 - sep) * -200}px)` }}>
            <Photo src={img("finished.jpg")} w={500} h={340} label="Terminado" labelCol={C.fable} />
          </div>
        </div>
      </Pop>
      {/* sello "0 cambios" */}
      {t > T.parametro - 0.1 && t < T.semanas - 0.5 ? (
        <Abs style={{ left: 520, top: 820, transform: `rotate(-10deg) scale(${ease(t, T.parametro - 0.1, 0.25, Easing.out(Easing.back(3)))})` }}>
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 66, color: C.fable, border: `8px solid ${C.fable}`, borderRadius: 20, padding: "6px 28px", background: "#ffffffcc" }}>0 cambios</div>
        </Abs>
      ) : null}
      {/* semanas después: calendario + LED encendido */}
      <Pop at={T.semanas - 0.15} until={T.anteriores - 0.5} x={120} y={460} entry="up">
        <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
          <Card w={300} h={340} pad={0}>
            <div style={{ background: C.opus, height: 80, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff" }}>SEMANA</div>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 170, textAlign: "center", lineHeight: 1.4 }}>{Math.min(6, 1 + Math.floor(Math.max(0, t - T.semanas) * 4))}</div>
          </Card>
          <div style={{ position: "relative" }}>
            <Photo src={img("speaker.jpg")} w={460} h={340} />
            <div style={{ position: "absolute", right: 24, top: 24, display: "flex", alignItems: "center", gap: 10, background: "#fff", borderRadius: 999, padding: "8px 18px", fontFamily: SANS, fontWeight: 800, fontSize: 30 }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: "#2FBF5B", boxShadow: `0 0 ${10 + Math.sin(t * 8) * 8}px #2FBF5B` }} />
              ON
            </div>
          </div>
        </div>
      </Pop>
    </>
  );
};

const Before: React.FC = () => {
  const { t } = useT();
  const from = T.anteriores - 0.2;
  const to = T.pero1 - 0.5;
  const bar = ease(t, T.placas1 - 0.1, 0.9, Easing.out(Easing.cubic)) * 95;
  return (
    <>
      <Pop at={from} until={to} x={70} y={290} entry="left">
        <Serif size={76}>Antes</Serif>
        <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
          {MODELS.slice(1).map(([n, c]) => (
            <Pill key={n} col={c} size={30} style={{ opacity: 0.85 }}>
              {n.replace("5.5", "5.1")}
            </Pill>
          ))}
        </div>
      </Pop>
      <Pop at={T.placas1 - 0.2} until={to} x={110} y={500} entry="up" rot={-1}>
        <Card w={860} h={560}>
          <div style={{ display: "flex", gap: 30 }}>
            <div style={{ position: "relative" }}>
              <Photo src={img("board_before.jpg")} w={360} h={340} />
              {t > T.inservibles - 0.1 ? (
                <div style={{ position: "absolute", right: -20, top: -20, transform: `scale(${ease(t, T.inservibles - 0.1, 0.25, Easing.out(Easing.back(3)))})` }}>
                  <Cross s={110} />
                </div>
              ) : null}
            </div>
            <div style={{ flex: 1, paddingTop: 30 }}>
              <Serif size={150} col={C.ink}>
                {Math.round(bar)}%
              </Serif>
              <div style={{ height: 34, borderRadius: 17, background: C.sand, marginTop: 20, overflow: "hidden" }}>
                <div style={{ width: `${bar}%`, height: "100%", background: t > T.inservibles - 0.1 ? C.red : C.opus, borderRadius: 17 }} />
              </div>
            </div>
          </div>
          {t > T.inservibles - 0.1 ? (
            <div style={{ marginTop: 34, display: "flex", justifyContent: "center", transform: `scale(${ease(t, T.inservibles - 0.1, 0.25, Easing.out(Easing.back(2)))})` }}>
              <Pill col={C.red} size={56} style={{ color: "#fff" }}>
                Inservibles
              </Pill>
            </div>
          ) : null}
        </Card>
      </Pop>
      {t > T.prototipos - 0.1 && t < to + 0.3 ? (
        <Abs style={{ left: 640, top: 340, transform: `rotate(6deg) scale(${ease(t, T.prototipos - 0.1, 0.25, Easing.out(Easing.back(3))) * (1 - ease(t, to, 0.3))})` }}>
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 54, color: C.ink, border: `6px dashed ${C.ink}`, borderRadius: 18, padding: "6px 22px", background: "#FFF7D6" }}>Prototipos</div>
        </Abs>
      ) : null}
    </>
  );
};

// "ya no solo escribe código: ahora fabrica cosas" → la ventana de código se convierte en los aparatos
const Final: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = T.pero1 - 0.15;
  const to = T.sigueme - 0.45;
  if (t < from - 0.05 || t > to + 0.35) return null;
  const out = ease(t, to, 0.3, Easing.in(Easing.cubic));
  const p = sp(from, 200, 15);
  const morph = ease(t, T.fabrica - 0.2, 0.6, Easing.inOut(Easing.cubic));
  const askP = ease(t, T.tu - 0.15, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 70, top: 280, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 60}px)` }}>
        <Serif size={84} style={{ opacity: 1 - morph * 0.35, textDecoration: morph > 0.5 ? `line-through ${C.opus} 8px` : undefined }}>
          Escribe código
        </Serif>
        <div style={{ marginTop: 16, opacity: morph, transform: `translateX(${(1 - morph) * 200}px)` }}>
          <Pill col={C.fable} size={92}>
            Fabrica cosas
          </Pill>
        </div>
      </Abs>
      <Abs style={{ left: 120, top: 620 }}>
        <div style={{ position: "relative", width: 840, height: 520 }}>
          <div style={{ position: "absolute", inset: 0, opacity: 1 - morph, transform: `scale(${1 - morph * 0.2}) rotate(${morph * -6}deg)` }}>
            <Photo src={img("code.jpg")} w={840} h={360} pos="0% 50%" at={from} zoom={0.18} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 40 + ((t - from) * 160) % 300, height: 40, background: `linear-gradient(transparent, ${C.fable}55, transparent)` }} />
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: morph * (1 - askP), transform: `scale(${0.8 + 0.2 * morph})` }}>
            <Photo src={img("portada.jpg")} w={840} h={520} at={T.fabrica} zoom={0.12} />
          </div>
        </div>
      </Abs>
      {askP > 0 ? (
        <div style={{ opacity: askP, transform: `translateY(${(1 - askP) * 120}px)` }}>
          <PromptBox x={60} y={740} w={960} text="Fabrícame..." t0={T.tu + 0.1} col={C.fable} size={52} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- mascota a un lado (cambia de lado por bloque) ----------
type Side = "L" | "R";
type G = keyof typeof GEST;
const SIDES: { at: number; side: Side }[] = [
  { at: 2.6, side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
  { at: T.pero1 - 0.15, side: "R" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.anthropic, g: "explain" },
  { at: T.fermat, g: "cheer" },
  { at: T.benchmarks, g: "shrug" },
  { at: T.pidieron, g: "point" },
  { at: T.tres, g: "explain" },
  { at: T.hizo, g: "shrug" },
  { at: T.especificaciones, g: "explain" },
  { at: T.cobre, g: "point" },
  { at: T.fabrico, g: "explain" },
  { at: T.funcionando, g: "cheer" },
  { at: T.anteriores, g: "explain" },
  { at: T.inservibles, g: "shrug" },
  { at: T.fabrica, g: "point" },
  { at: T.tu, g: "explain" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.fermat, T.tres, T.funcionando, T.fabrica];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    if (vis <= 0.001) return;
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.4, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001 && t > 5) return <canvas ref={cv} width={W} height={H} style={{ display: "none" }} />;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(60,40,10,0.35), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- subtítulos: caja crema con borde negro y palabra clave en píldora ----------
const KEY = new Set(
  ["fable", "5.2", "realidad", "tocar", "aparatos", "anthropic", "rapido", "fermat", "benchmarks", "despues", "tres", "asistente", "altavoz", "mascota", "hizo", "especificaciones", "esquemas", "componente", "cobre", "carcasa", "firmware", "piezas", "diode", "parametro", "funcionando", "95", "inservibles", "prototipos", "fabrica", "cosas", "pedirias"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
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
const capX = (t: number) => {
  // los subtítulos se colocan en el lado contrario a la mascota
  let x = 540;
  SIDES.forEach((s) => {
    const target = s.side === "L" ? 640 : 440;
    x = x + (target - x) * ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
  });
  return x;
};
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3 || t < T.anthropic - 0.2) return null; // en el gancho el titular ya dice la frase
  const c = chunks[i];
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  const cx = capX(t);
  return (
    <Abs style={{ top: 1190, left: cx - 380, width: 760, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 10, background: "#FFFDF6", border: `4px solid ${C.ink}`, borderRadius: 22, boxShadow: `6px 6px 0 ${C.ink}`, padding: "6px 16px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1, color: !said ? "#A8A49A" : C.ink, background: said && key ? C.fable : "transparent", borderRadius: 999, padding: "0 12px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", opacity: 0.0 }}>
    <div />
  </Abs>
);

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(-110px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={420} />
    </Abs>
  );
};

export const FableReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.realidad, T.tres, T.hizo, T.parametro, T.inservibles, T.fabrica].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      <Paper />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <Picker />
        <Stats />
        <Bench />
        <AskAfter />
        <ThreeDevices />
        <Design />
        <DesignDetail />
        <Built />
        <Before />
        <Final />
        <Outro />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(80,60,20,0.22))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.35})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/fable.wav")} />}
    </AbsoluteFill>
  );
};
