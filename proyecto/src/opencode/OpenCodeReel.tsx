// OpenCode 2.0 (2026-10-26): primer vídeo con la voz real de Adnan y nuevo estilo
// "motion graphics" limpio (DOM + spring de Remotion), sin figuras de palo.
// Cada animación se ancla a la palabra que se dice con A("palabra", desde_segundo).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import timing from "../opencode.timing.json";

type Word = { w: string; start: number; end: number };
const WORDS = (timing as { words: Word[] }).words;
export const DURATION = (timing as { duration: number }).duration;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");

// primera vez que se dice `word` a partir del segundo `after`
export const A = (word: string, after = 0) => {
  const w = WORDS.find((x) => norm(x.w) === norm(word) && x.start >= after - 0.01);
  if (!w) throw new Error(`Palabra no encontrada: ${word} desde ${after}`);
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
  red: "#FF5C6C",
};
const SANS = "Inter, sans-serif";
const MONO = "'JetBrains Mono', monospace";

// ---------- tiempo ----------
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: frame / fps, frame, fps };
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number, t0: number, dur: number, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [t0, t0 + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const useSp = () => {
  const { frame, fps } = useT();
  return (t0: number, stiff = 170, damping = 14) =>
    spring({ frame: frame - Math.round(t0 * fps), fps, config: { stiffness: stiff, damping, mass: 0.7 } });
};
const typed = (s: string, t: number, t0: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));

// ---------- piezas comunes ----------
const Abs: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", ...style }}>{children}</div>
);

// Entrada con muelle: sube, escala y se enfoca
const In: React.FC<{ at: number; children: React.ReactNode; y?: number; x?: number; s0?: number; style?: React.CSSProperties }> = ({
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
        filter: `blur(${(1 - o) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Cursor: React.FC<{ color?: string; h?: number; w?: number }> = ({ color = K.teal, h = 40, w = 18 }) => {
  const { t } = useT();
  return <span style={{ display: "inline-block", width: w, height: h, background: color, marginLeft: 6, verticalAlign: "middle", opacity: Math.floor(t * 2.2) % 2 ? 0.15 : 1, borderRadius: 3 }} />;
};

const Window: React.FC<{ title?: string; w: number; h?: number; children: React.ReactNode; accent?: string; style?: React.CSSProperties }> = ({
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

const Pill: React.FC<{ children: React.ReactNode; color?: string; size?: number; solid?: boolean }> = ({ children, color = K.teal, size = 30, solid }) => (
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

// Iconos dibujados (SVG), sin emojis: el Chrome headless no trae fuente de emoji
const Icon: React.FC<{ kind: "terminal" | "desktop" | "browser" | "check" | "bolt" | "chat" | "send" | "heart" | "plug"; size?: number; color?: string }> = ({
  kind,
  size = 90,
  color = K.teal,
}) => {
  const s = { width: size, height: size };
  const st = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "terminal":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="8" y="16" width="84" height="68" rx="12" {...st} />
          <path d="M26 40 L40 50 L26 60" {...st} />
          <path d="M48 62 H70" {...st} />
        </svg>
      );
    case "desktop":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="8" y="14" width="84" height="56" rx="8" {...st} />
          <path d="M38 86 H62 M50 70 V86" {...st} />
        </svg>
      );
    case "browser":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="8" y="16" width="84" height="68" rx="12" {...st} />
          <path d="M8 36 H92" {...st} />
          <circle cx="20" cy="26" r="2.5" fill={color} />
          <circle cx="30" cy="26" r="2.5" fill={color} />
          <circle cx="50" cy="60" r="14" {...st} />
          <path d="M36 60 H64 M50 46 C42 54 42 66 50 74 C58 66 58 54 50 46" {...st} strokeWidth={5} />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M22 52 L42 72 L80 30" {...st} strokeWidth={12} />
        </svg>
      );
    case "bolt":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M56 6 L20 58 H48 L42 94 L80 40 H52 Z" fill={color} />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M14 22 H86 V70 H44 L26 86 V70 H14 Z" {...st} />
        </svg>
      );
    case "send":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M10 48 L90 14 L62 90 L48 56 Z" fill={color} />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M50 86 C20 64 8 48 12 32 C16 16 38 12 50 30 C62 12 84 16 88 32 C92 48 80 64 50 86 Z" fill={color} />
        </svg>
      );
    case "plug":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M36 10 V30 M64 10 V30 M24 30 H76 V48 C76 64 64 72 50 72 C36 72 24 64 24 48 Z M50 72 V92" {...st} />
        </svg>
      );
  }
};

// Ráfaga de anillo (para golpes)
const Burst: React.FC<{ at: number; x: number; y: number; color?: string; r?: number }> = ({ at, x, y, color = K.teal, r = 380 }) => {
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
const Sparks: React.FC<{ at: number; x: number; y: number; n?: number; color?: string; dist?: number }> = ({ at, x, y, n = 14, color = K.teal, dist = 420 }) => {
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

// ---------- fondo persistente ----------
const Background: React.FC = () => {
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
          background: `radial-gradient(circle, ${K.teal}30 0%, transparent 60%)`,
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
          background: `radial-gradient(circle, ${K.violet}2A 0%, transparent 60%)`,
        }}
      />
      {/* rejilla en perspectiva que avanza */}
      <div
        style={{
          position: "absolute",
          left: -540,
          right: -540,
          top: 1150,
          height: 1400,
          transform: "perspective(700px) rotateX(62deg)",
          transformOrigin: "top center",
          backgroundImage: `linear-gradient(${K.teal}26 2px, transparent 2px), linear-gradient(90deg, ${K.teal}26 2px, transparent 2px)`,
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
          backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px)",
          backgroundSize: "36px 36px",
          maskImage: "radial-gradient(circle at 50% 35%, black, transparent 75%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 35%, black, transparent 75%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- escenas ----------
const TitleWords: React.FC<{ items: { w: string; at: number; color?: string }[]; size: number; top: number; cursorAfter?: boolean }> = ({
  items,
  size,
  top,
  cursorAfter,
}) => (
  <Abs style={{ top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.28, rowGap: 0 }}>
    {items.map((it, i) => (
      <In key={i} at={it.at - 0.06} y={size * 0.5}>
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.05,
            letterSpacing: -size * 0.03,
            color: it.color ?? K.text,
            textShadow: it.color ? `0 0 50px ${it.color}88` : "0 8px 40px rgba(0,0,0,0.5)",
          }}
        >
          {it.w}
          {cursorAfter && i === items.length - 1 ? <Cursor h={size * 0.8} w={size * 0.32} /> : null}
        </span>
      </In>
    ))}
  </Abs>
);

const CODE_BG = [
  "const agent = await opencode.session()",
  "agent.run('fix the failing tests')",
  "// subagents → background",
  "export function build() {",
  "  return plan.map(step => step.exec())",
  "}",
  "git worktree add ../feature",
  "npm test -- --watch",
];

const S1: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 70, right: 70, opacity: 0.16 }}>
        {CODE_BG.map((l, i) => (
          <div key={i} style={{ fontFamily: MONO, fontSize: 30, color: K.tealSoft, lineHeight: 1.7, whiteSpace: "nowrap", transform: `translateX(${-t * 30 * (i % 2 ? 1 : -1)}px)` }}>
            {l}
          </div>
        ))}
      </Abs>
      <TitleWords
        top={720}
        size={150}
        items={[
          { w: "¿Programas", at: A("programas") },
          { w: "con", at: A("con") },
          { w: "IA?", at: A("ia"), color: K.teal },
        ]}
        cursorAfter
      />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tOC = A("opencode");
  const tV = A("version");
  const t20 = A("2.0");
  const tF = A("viene");
  const word = "opencode";
  const n = Math.min(word.length, Math.floor((t - tOC + 0.1) * 26));
  const p20 = sp(t20, 220, 11);
  const shk = t > t20 && t < t20 + 0.35 ? Math.sin(t * 120) * 14 * (1 - (t - t20) / 0.35) : 0;
  const glowP = ease(t, tF, 0.4);
  return (
    <AbsoluteFill style={{ transform: `translate(${shk}px, ${shk * 0.6}px)` }}>
      <Abs style={{ top: 420, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 132, color: K.text, letterSpacing: -4 }}>
          <span style={{ color: K.teal }}>{">"}</span> {word.slice(0, Math.max(0, n))}
          <Cursor h={110} w={44} />
        </span>
      </Abs>
      <Abs style={{ top: 620, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tV - 0.1}>
          <Pill size={34}>nueva versión</Pill>
        </In>
      </Abs>
      <Burst at={t20} x={540} y={960} r={520} />
      <Sparks at={tF} x={540} y={960} n={18} />
      <Abs
        style={{
          top: 740,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: clamp01((t - t20) * 8),
          transform: `scale(${0.4 + 0.6 * p20})`,
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 420,
            letterSpacing: -20,
            lineHeight: 1,
            padding: "0 40px",
            backgroundImage: `linear-gradient(180deg, #FFFFFF 10%, ${K.teal} 95%)`,
            WebkitBackgroundClip: "text",
            color: "transparent",
            filter: `drop-shadow(0 0 ${40 + 60 * glowP}px ${K.teal}${glowP > 0.5 ? "AA" : "66"})`,
          }}
        >
          2.0
        </span>
      </Abs>
    </AbsoluteFill>
  );
};

const CODE_FG = [
  ["k", "export async function "],
  ["f", "deploy"],
  ["p", "() {"],
  ["n", ""],
  ["p", "  const build = "],
  ["k", "await "],
  ["f", "run"],
  ["s", "('npm run build')"],
  ["n", ""],
  ["p", "  if (build.ok) "],
  ["k", "return "],
  ["f", "ship"],
  ["p", "(build)"],
  ["n", ""],
  ["p", "}"],
];
const CODE_COLORS: Record<string, string> = { k: K.violet, f: K.teal, p: K.text, s: K.amber };

const Code: React.FC<{ t0: number; cps?: number; size?: number; loop?: boolean }> = ({ t0, cps = 40, size = 32, loop }) => {
  const { t } = useT();
  const total = CODE_FG.reduce((a, [, s]) => a + s.length, 0);
  let budget = Math.floor(Math.max(0, t - t0) * cps);
  if (loop) budget = budget % (total + 20);
  const lines: React.ReactNode[][] = [[]];
  CODE_FG.forEach(([k, s], i) => {
    if (k === "n") {
      if (budget > 0) lines.push([]);
      return;
    }
    const part = s.slice(0, Math.max(0, budget));
    budget -= s.length;
    if (part) lines[lines.length - 1].push(<span key={i} style={{ color: CODE_COLORS[k] }}>{part}</span>);
  });
  return (
    <div style={{ fontFamily: MONO, fontSize: size, lineHeight: 1.6, fontWeight: 500, whiteSpace: "pre" }}>
      {lines.map((l, i) => (
        <div key={i}>
          <span style={{ color: "rgba(255,255,255,0.25)", marginRight: 22 }}>{i + 1}</span>
          {l}
          {i === lines.length - 1 ? <Cursor h={size * 0.95} w={size * 0.45} /> : null}
        </div>
      ))}
    </div>
  );
};

const DeviceCard: React.FC<{ kind: "terminal" | "desktop" | "browser"; label: string; at: number; active: boolean }> = ({ kind, label, at, active }) => (
  <In at={at - 0.08} y={90}>
    <div
      style={{
        width: 290,
        height: 300,
        borderRadius: 32,
        background: active ? `linear-gradient(180deg, ${K.teal}2E, rgba(20,24,34,0.9))` : K.panel,
        border: `2px solid ${active ? K.teal : K.line}`,
        boxShadow: active ? `0 0 60px ${K.teal}44` : "0 30px 80px rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
      }}
    >
      <Icon kind={kind} size={120} color={active ? K.teal : K.text} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: K.text, letterSpacing: 1.5, textTransform: "uppercase" }}>{label}</div>
    </div>
  </In>
);

const S3: React.FC = () => {
  const { t } = useT();
  const tA = A("agente");
  const tAb = A("abierto");
  const tP = A("programa");
  const tT = A("terminal");
  const tE = A("escritorio");
  const tN = A("navegador");
  const cur = t >= tN ? 2 : t >= tE ? 1 : t >= tT ? 0 : -1;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
        <In at={tA - 0.1}>
          <Pill size={30} color={K.violet}>
            agente de IA
          </Pill>
        </In>
        <In at={tAb - 0.1}>
          <Pill size={30} color={K.green}>
            código abierto
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 430, left: 70 }}>
        <In at={tA}>
          <Window title="deploy.ts  ·  opencode" w={940} h={420}>
            <Code t0={tP - 0.2} cps={42} />
          </Window>
        </In>
      </Abs>
      <Abs style={{ top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
        <DeviceCard kind="terminal" label="Terminal" at={tT} active={cur === 0} />
        <DeviceCard kind="desktop" label="Escritorio" at={tE} active={cur === 1} />
        <DeviceCard kind="browser" label="Navegador" at={tN} active={cur === 2} />
      </Abs>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tTres = A("tres");
  const tC = A("comparten");
  const tS = A("sesion");
  const C0 = { x: 540, y: 820 };
  const nodes: { kind: "terminal" | "desktop" | "browser"; x: number; y: number }[] = [
    { kind: "terminal", x: 210, y: 470 },
    { kind: "desktop", x: 870, y: 470 },
    { kind: "browser", x: 540, y: 1200 },
  ];
  const lineP = ease(t, tC - 0.05, 0.45);
  const pS = sp(tS - 0.05, 200, 12);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {nodes.map((n, i) => {
          const x2 = n.x + (C0.x - n.x) * lineP;
          const y2 = n.y + (C0.y - n.y) * lineP;
          return <line key={i} x1={n.x} y1={n.y} x2={x2} y2={y2} stroke={K.teal} strokeWidth={6} strokeLinecap="round" opacity={0.8} />;
        })}
        {lineP >= 1 &&
          nodes.map((n, i) =>
            [0, 0.33, 0.66].map((o) => {
              const f = (t * 1.4 + o + i * 0.2) % 1;
              return <circle key={`${i}-${o}`} cx={n.x + (C0.x - n.x) * f} cy={n.y + (C0.y - n.y) * f} r={9} fill={K.text} opacity={0.9} />;
            }),
          )}
      </svg>
      {nodes.map((n, i) => (
        <Abs key={i} style={{ left: n.x - 120, top: n.y - 120 }}>
          <In at={tTres - 0.25 + i * 0.08} y={50}>
            <div style={{ width: 240, height: 240, borderRadius: 60, background: K.panel, border: `2px solid ${K.teal}88`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 50px ${K.teal}33` }}>
              <Icon kind={n.kind} size={130} />
            </div>
          </In>
        </Abs>
      ))}
      {[0, 0.5].map((o) => {
        const q = ((t - tS) * 0.9 + o) % 1;
        return t > tS ? (
          <div key={o} style={{ position: "absolute", left: C0.x - 120 - q * 160, top: C0.y - 120 - q * 160, width: 240 + q * 320, height: 240 + q * 320, borderRadius: "50%", border: `3px solid ${K.teal}`, opacity: 0.6 * (1 - q) }} />
        ) : null;
      })}
      <Abs style={{ left: C0.x - 150, top: C0.y - 150, width: 300, height: 300, transform: `scale(${pS})`, opacity: clamp01(pS * 2) }}>
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 30%, ${K.tealSoft}, ${K.teal} 55%, #0A8F95)`,
            boxShadow: `0 0 120px ${K.teal}AA`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SANS,
            color: K.bg,
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 48, letterSpacing: 1 }}>1 SESIÓN</div>
          <div style={{ fontWeight: 700, fontSize: 26, opacity: 0.75 }}>compartida</div>
        </div>
      </Abs>
    </AbsoluteFill>
  );
};

const AgentBox: React.FC<{ label: string; sub: string; color: string; w?: number; spin?: boolean }> = ({ label, sub, color, w = 300, spin }) => {
  const { t } = useT();
  return (
    <div style={{ width: w, padding: "26px 0", borderRadius: 28, background: K.panel, border: `2px solid ${color}88`, boxShadow: `0 0 50px ${color}33`, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: K.text, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {spin ? (
          <div style={{ width: 30, height: 30, borderRadius: 15, border: `5px solid ${color}44`, borderTopColor: color, transform: `rotate(${t * 540}deg)` }} />
        ) : null}
        {label}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 24, color, marginTop: 8 }}>{sub}</div>
    </div>
  );
};

const S5: React.FC = () => {
  const { t } = useT();
  const tB = A("bestia");
  const tSub = A("subagentes");
  const tSeg = A("segundo");
  const kids = [
    { x: 190, label: "sub 1", sub: "tests", c: K.green },
    { x: 540, label: "sub 2", sub: "docs", c: K.amber },
    { x: 890, label: "sub 3", sub: "refactor", c: K.violet },
  ];
  const lineP = ease(t, tSub - 0.1, 0.35);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tB - 0.15}>
          <Pill size={32} color={K.amber}>
            <Icon kind="bolt" size={36} color={K.amber} /> lo más bestia
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tB}>
          <AgentBox label="Agente principal" sub="programando…" color={K.teal} w={560} spin />
        </In>
      </Abs>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {kids.map((k, i) => (
          <path key={i} d={`M540 600 C540 ${660} ${k.x} ${640} ${k.x} ${600 + 120 * lineP}`} stroke={`${k.c}`} strokeWidth={5} fill="none" opacity={lineP > 0 ? 0.8 : 0} strokeDasharray="12 10" strokeDashoffset={-t * 60} />
        ))}
      </svg>
      {kids.map((k, i) => (
        <Abs key={i} style={{ top: 730, left: k.x - 150 }}>
          <In at={tSub + i * 0.1} y={-60}>
            <AgentBox label={k.label} sub={k.sub} color={k.c} spin />
          </In>
        </Abs>
      ))}
      <Abs style={{ top: 980, left: 0, right: 0, textAlign: "center" }}>
        <In at={tSub - 0.05} y={40}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 118, color: K.text, letterSpacing: -4, lineHeight: 1 }}>SUBAGENTES</div>
        </In>
        <In at={tSeg - 0.05} y={30}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: K.teal, letterSpacing: 4, marginTop: 14, textShadow: `0 0 40px ${K.teal}88` }}>EN SEGUNDO PLANO</div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

const TESTS = ["auth.test.ts", "api.test.ts", "cart.test.ts", "ui.test.ts", "db.test.ts"];

const S6: React.FC = () => {
  const { t } = useT();
  const tUno = A("uno");
  const tTests = A("tests");
  const tM = A("mientras");
  const tO = A("otro", 16);
  const step = 0.28;
  const done = TESTS.filter((_, i) => t >= tTests + 0.15 + i * step).length;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tM - 0.1}>
          <Pill size={32} color={K.violet}>
            a la vez
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 430, left: 40 }}>
        <In at={tUno - 0.1} x={-120} y={0}>
          <Window title="subagente · tests" w={490} h={760} accent={K.green}>
            {TESTS.map((n, i) => {
              const ok = i < done;
              const running = i === done && t >= tTests - 0.1;
              return (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 16, height: 74, fontFamily: MONO, fontSize: 28, color: ok ? K.text : K.dim }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      background: ok ? K.green : "transparent",
                      border: `3px solid ${ok ? K.green : "rgba(255,255,255,0.25)"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${ok ? 1 + 0.25 * Math.max(0, 1 - (t - (tTests + 0.15 + i * step)) * 6) : 1})`,
                      borderTopColor: running ? K.green : undefined,
                      rotate: running ? `${t * 600}deg` : undefined,
                    }}
                  >
                    {ok ? <Icon kind="check" size={34} color={K.bg} /> : null}
                  </div>
                  {n}
                </div>
              );
            })}
            <div style={{ marginTop: 30, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div style={{ width: `${(done / TESTS.length) * 100}%`, height: "100%", background: K.green, boxShadow: `0 0 20px ${K.green}` }} />
            </div>
            <div style={{ marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: done === TESTS.length ? K.green : K.dim }}>
              {done === TESTS.length ? "5/5 PASSED" : `${done}/5 …`}
            </div>
          </Window>
        </In>
      </Abs>
      <Abs style={{ top: 430, left: 550 }}>
        <In at={tO - 0.15} x={120} y={0}>
          <Window title="agente · código" w={490} h={760}>
            <Code t0={tO - 0.6} cps={46} size={22} />
          </Window>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

const PROVIDERS = [
  { n: "OpenAI", d: "Sign in with ChatGPT", c: K.green },
  { n: "GitHub Copilot", d: "Login with GitHub", c: K.violet },
  { n: "Anthropic", d: "API key", c: K.amber },
  { n: "Google", d: "Gemini", c: "#5B9BFF" },
  { n: "DeepSeek", d: "API key", c: "#6C8CFF" },
  { n: "OpenRouter", d: "cientos de modelos", c: K.red },
  { n: "Ollama", d: "modelos en local", c: K.text },
  { n: "OpenCode Go", d: "suscripción", c: K.teal },
];

const S7: React.FC = () => {
  const { t } = useT();
  const tC = A("conectas");
  const tG = A("chatgpt");
  const tCo = A("copilot");
  const tM = A("modelo", 20);
  const tQ = A("quieras");
  // fila resaltada y desplazamiento de la lista
  let sel = -1;
  if (t >= tG - 0.05) sel = 0;
  if (t >= tCo - 0.05) sel = 1;
  let scroll = 0;
  if (t >= tM) {
    const p = ease(t, tM, tQ - tM + 0.3, Easing.inOut(Easing.cubic));
    scroll = p * 5;
    sel = 2 + Math.round(p * 5);
  }
  const ROW = 104;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tC - 0.2}>
          <Pill size={32}>
            <Icon kind="plug" size={38} /> usa tu propia IA
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 440, left: 70 }}>
        <In at={tC - 0.25}>
          <Window title="opencode" w={940} h={800}>
            <div style={{ fontFamily: MONO, fontSize: 40, color: K.text, fontWeight: 700 }}>
              <span style={{ color: K.teal }}>{">"} </span>
              {typed("/connect", t, tC - 0.1, 24)}
              {t < tG - 0.3 ? <Cursor h={38} w={18} /> : null}
            </div>
            <div style={{ height: 590, overflow: "hidden", marginTop: 28, position: "relative", opacity: ease(t, tC + 0.25, 0.25) }}>
              <div style={{ transform: `translateY(${-scroll * ROW}px)` }}>
                {PROVIDERS.map((p, i) => {
                  const on = i === sel;
                  return (
                    <div
                      key={p.n}
                      style={{
                        height: ROW - 14,
                        marginBottom: 14,
                        borderRadius: 20,
                        display: "flex",
                        alignItems: "center",
                        padding: "0 28px",
                        gap: 22,
                        background: on ? `${p.c}22` : "rgba(255,255,255,0.03)",
                        border: `2px solid ${on ? p.c : "rgba(255,255,255,0.06)"}`,
                        transform: `scale(${on ? 1.02 : 1})`,
                        boxShadow: on ? `0 0 40px ${p.c}44` : "none",
                      }}
                    >
                      <div style={{ width: 22, height: 22, borderRadius: 11, background: p.c, boxShadow: `0 0 16px ${p.c}` }} />
                      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: K.text }}>{p.n}</div>
                      <div style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 24, color: on ? p.c : K.dim }}>{p.d}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Window>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// Tarjeta de comentario estilo red social (no copia la interfaz de Instagram)
const Avatar: React.FC<{ size: number; mascot?: boolean; color?: string }> = ({ size, mascot, color = K.violet }) => (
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

const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tL = A("lo", 22);
  const tI = A("instalar");
  const tCm = A("comentame");
  const tOC = A("opencode", 23);
  const tMa = A("mando");
  const tPr = A("privado");
  const typedTxt = typed("OPENCODE", t, tOC - 0.05, 16);
  const posted = t >= A("y", 24.5) + 0.05;
  const pPost = sp(A("y", 24.5) + 0.05, 220, 14);
  const pDM = sp(tMa - 0.1, 200, 15);
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={104}
        items={[
          { w: "¿Lo", at: tL },
          { w: "quieres", at: A("quieres") },
          { w: "instalar?", at: tI, color: K.teal },
        ]}
      />
      {/* comentario publicado */}
      <Abs style={{ top: 680, left: 70, width: 940, opacity: clamp01(pPost * 2), transform: `translateY(${(1 - pPost) * 40}px)` }}>
        <div style={{ display: "flex", gap: 22, alignItems: "center", padding: "26px 30px", borderRadius: 30, background: K.panel, border: `2px solid ${K.line}` }}>
          <Avatar size={84} />
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: K.dim }}>tú · ahora</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: K.text, letterSpacing: 2 }}>OPENCODE</div>
          </div>
          <div style={{ marginLeft: "auto", transform: `scale(${1 + 0.4 * Math.max(0, 1 - (t - tPr) * 4) * (t > tPr ? 1 : 0)})` }}>
            <Icon kind="heart" size={58} color={t > tPr ? K.red : "rgba(255,255,255,0.3)"} />
          </div>
        </div>
      </Abs>
      {/* caja para escribir el comentario */}
      <Abs style={{ top: posted ? 1180 : 900, left: 70, width: 940, transition: "none" }}>
        <In at={tI + 0.15} y={120}>
          <div style={{ display: "flex", gap: 20, alignItems: "center", padding: "22px 26px", borderRadius: 999, background: "rgba(255,255,255,0.06)", border: `2px solid ${typedTxt && !posted ? K.teal : K.line}`, boxShadow: typedTxt && !posted ? `0 0 50px ${K.teal}44` : "none", opacity: posted ? 0 : 1 }}>
            <Avatar size={70} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: typedTxt ? K.text : K.dim, letterSpacing: typedTxt ? 2 : 0 }}>
              {typedTxt || "Añade un comentario…"}
              {!posted && t >= tI + 0.15 ? <Cursor h={46} w={6} /> : null}
            </div>
            <div style={{ marginLeft: "auto", width: 84, height: 84, borderRadius: 42, background: typedTxt.length === 8 ? K.teal : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon kind="send" size={44} color={typedTxt.length === 8 ? K.bg : K.dim} />
            </div>
          </div>
        </In>
      </Abs>
      {/* DM que llega */}
      <Abs style={{ top: 900, left: 70, width: 940, opacity: clamp01(pDM * 2), transform: `translateY(${(1 - pDM) * 120}px) scale(${0.9 + 0.1 * pDM})` }}>
        <div style={{ padding: "30px 34px", borderRadius: 34, background: `linear-gradient(135deg, ${K.teal}30, rgba(20,24,34,0.95))`, border: `2px solid ${K.teal}`, boxShadow: `0 0 80px ${K.teal}44` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Avatar size={76} mascot />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: K.text }}>noticiasde.ia</div>
            <div style={{ marginLeft: "auto" }}>
              <Pill size={22} solid>
                mensaje privado
              </Pill>
            </div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: K.text, marginTop: 22, lineHeight: 1.35 }}>
            Aquí tienes cómo instalar OpenCode 2.0, paso a paso:
          </div>
          <div style={{ fontFamily: MONO, fontSize: 25, color: K.tealSoft, marginTop: 14, padding: "14px 18px", borderRadius: 16, background: "rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>
            curl -fsSL https://opencode.ai/v2/install | bash
          </div>
        </div>
      </Abs>
    </AbsoluteFill>
  );
};

const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tS = A("sigueme");
  const tTap = A("noticiasde.ia") + 0.05;
  const following = t >= tTap;
  const pPhone = sp(tS - 0.25, 150, 15);
  const tapP = ease(t, tTap - 0.25, 0.25);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 310, left: 0, right: 0, textAlign: "center" }}>
        <In at={tS - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.text, letterSpacing: -2, lineHeight: 1.05 }}>
            Sígueme en
            <br />
            <span style={{ color: K.teal, textShadow: `0 0 40px ${K.teal}88` }}>noticiasde.ia</span>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 540, left: 540 - 300, transform: `translateY(${(1 - pPhone) * 500}px) scale(0.94)`, transformOrigin: "top center" }}>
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
                background: following ? "rgba(255,255,255,0.12)" : "#2F7BFF",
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
            <Burst at={tTap} x={260} y={46} r={260} color="#2F7BFF" />
            {/* dedo/cursor que pulsa */}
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
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
type Scene = { C: React.FC; from: number; caps?: boolean };
export const SCENES: Scene[] = [
  { C: S1, from: 0, caps: false },
  { C: S2, from: A("pues") - 0.15 },
  { C: S3, from: A("es", 5) - 0.2 },
  { C: S4, from: A("y", 9.5) - 0.2 },
  { C: S5, from: A("lo", 11.8) - 0.2 },
  { C: S6, from: A("uno") - 0.2 },
  { C: S7, from: A("y", 17.5) - 0.2 },
  { C: S8, from: A("lo", 22) - 0.2 },
  { C: S9, from: A("sigueme") - 0.25, caps: false },
];
const TR = 0.3;

// subtítulos: frases cortas, palabra actual resaltada en turquesa
const chunks = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  WORDS.forEach((w) => {
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 18 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();

const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const p = sp(c[0].start - 0.05, 260, 16);
  return (
    <Abs style={{ top: 1330, left: 40, right: 40, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 18, transform: `scale(${0.9 + 0.1 * p})`, opacity: clamp01(p * 3) }}>
        {c.map((w, k) => {
          const active = t >= w.start && t < (c[k + 1]?.start ?? w.end + 0.5);
          const txt = w.w.replace(/^[¿¡]/, "").replace(/[?!,.]+$/, "");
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

const SceneLayer: React.FC<{ s: Scene; next?: Scene }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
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

export const OpenCodeReel: React.FC = () => {
  const { t } = useT();
  const idx = SCENES.reduce((a, s, i) => (t >= s.from ? i : a), 0);
  const caps = SCENES[idx].caps !== false;
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Background />
      {SCENES.map((s, i) => (
        <SceneLayer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      {caps ? <Captions /> : null}
      {/* marca */}
      <Abs style={{ top: 250, left: 70, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: K.teal, boxShadow: `0 0 16px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(244,246,250,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/opencode.wav")} />
    </AbsoluteFill>
  );
};

export const OpenCodeThumb: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Background />
    <Abs style={{ top: 380, left: 0, right: 0, textAlign: "center" }}>
      <Pill size={40}>ya disponible</Pill>
    </Abs>
    <Abs style={{ top: 520, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: K.text, letterSpacing: -4 }}>
        <span style={{ color: K.teal }}>{">"}</span> opencode
      </div>
    </Abs>
    <Abs style={{ top: 700, left: 0, right: 0, textAlign: "center" }}>
      <span
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 400,
          letterSpacing: -22,
          lineHeight: 1,
          padding: "0 40px",
          backgroundImage: `linear-gradient(180deg, #FFFFFF 10%, ${K.teal} 95%)`,
          WebkitBackgroundClip: "text",
          color: "transparent",
          filter: `drop-shadow(0 0 80px ${K.teal}AA)`,
        }}
      >
        2.0
      </span>
    </Abs>
    <Abs style={{ top: 1230, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Avatar size={110} mascot />
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.text }}>
        Comenta <span style={{ color: K.bg, background: K.teal, padding: "2px 18px", borderRadius: 16 }}>OPENCODE</span>
      </div>
    </Abs>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);
