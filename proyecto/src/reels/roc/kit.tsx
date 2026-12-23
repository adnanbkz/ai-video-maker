// Piezas comunes del vídeo "ROC, FIR e IIR" (2026-12-14, horizontal 1920×1080).
// Paleta del sello visual: casa petróleo oscuro + turquesa #14D3D6 como único acento; rojo solo para polos/peligro.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import timingJson from "./timing.json";

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TURQ = "#14D3D6";
export const ROJO = "#FF5A5F";
export const BLANCO = "#F2F6F7";
export const GRIS = "#8FA3A8";
export const HEAD = '"Helvetica Neue", Helvetica, Arial, sans-serif';
export const MATH = '"Times New Roman", Times, serif';

type Wd = { w: string; s: number; e: number };
export type Toma = { n: number; start: number; end: number; words: Wd[] };
const timing = timingJson as unknown as { duration: number; tomas: Toma[] };
export const TOMAS = timing.tomas;
export const DURATION = timing.duration;
export const tk = (n: number) => TOMAS[n - 1];

export const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

/** Momento (s) en que se dice la palabra `w` (k-ésima vez) en la toma n. `w` puede ser "roc|rock". */
export const A = (n: number, w: string, k = 0, frac = 0.5): number => {
  const t = tk(n);
  const alts = w.split("|").map(norm);
  let c = 0;
  for (const x of t.words) {
    if (alts.includes(norm(x.w))) {
      if (c === k) return x.s;
      c++;
    }
  }
  // eslint-disable-next-line no-console
  console.warn(`ancla no encontrada: toma ${n} "${w}" #${k}`);
  return t.start + (t.end - t.start) * frac;
};

export const useT = () => useCurrentFrame() / FPS;
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const ramp = (t: number, a: number, d = 0.5) => Easing.inOut(Easing.cubic)(cl((t - a) / d));
export const out = (t: number, a: number, d = 0.5) => Easing.out(Easing.cubic)(cl((t - a) / d));
export const pop = (t: number, a: number, d = 0.45) => (t < a ? 0 : Easing.out(Easing.cubic)(cl((t - a) / d)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** entre a y b visible (con fundidos de d) */
export const win = (t: number, a: number, b: number, d = 0.35) => cl((t - a) / d) * cl((b - t) / d);

// ---------- fondo "casa" con profundidad (bokeh en dos capas que se mueven a distinta velocidad) ----------
export const Casa: React.FC = () => {
  const t = useT();
  const b = (x: number, y: number, r: number, c: string, k: number) => (
    <div
      style={{
        position: "absolute",
        left: x + Math.sin(t * 0.07 * k) * 40 * k,
        top: y + Math.cos(t * 0.05 * k) * 30 * k,
        width: r,
        height: r,
        borderRadius: "50%",
        background: c,
        filter: `blur(${60 / k}px)`,
      }}
    />
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(900px 700px at 84% 78%, rgba(20,211,214,.12), transparent 70%)," +
            "radial-gradient(1100px 800px at 6% 12%, rgba(96,128,136,.20), transparent 70%)," +
            "linear-gradient(180deg, #0d191b 0%, #091315 55%, #060d0e 100%)",
        }}
      />
      {b(1500, 640, 520, "rgba(20,211,214,.10)", 1)}
      {b(-160, 80, 700, "rgba(110,150,160,.10)", 1)}
      {b(820, -200, 380, "rgba(20,211,214,.06)", 2)}
      {b(300, 760, 300, "rgba(110,150,160,.08)", 2)}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 52%, transparent 55%, rgba(0,0,0,.55) 100%)",
        }}
      />
    </div>
  );
};

export const Grano: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      opacity: 0.11,
      mixBlendMode: "overlay",
      pointerEvents: "none",
      background:
        "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>\")",
    }}
  />
);

// ---------- texto ----------
export const Titulo: React.FC<{ size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 72,
  color = BLANCO,
  style,
  children,
}) => (
  <div
    style={{
      fontFamily: HEAD,
      fontStretch: "condensed",
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.02,
      color,
      letterSpacing: -0.5,
      textShadow: "0 3px 14px rgba(0,0,0,.45)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Texto: React.FC<{ size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 40,
  color = BLANCO,
  style,
  children,
}) => (
  <div style={{ fontFamily: HEAD, fontWeight: 500, fontSize: size, color, lineHeight: 1.2, ...style }}>{children}</div>
);

/** expresión matemática en cursiva tipo libro */
export const M: React.FC<{ size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 56,
  color = BLANCO,
  style,
  children,
}) => (
  <span
    style={{
      fontFamily: MATH,
      fontStyle: "italic",
      fontSize: size,
      color,
      whiteSpace: "nowrap",
      textShadow: "0 4px 24px rgba(0,0,0,.6)",
      ...style,
    }}
  >
    {children}
  </span>
);

export const Frac: React.FC<{ num: React.ReactNode; den: React.ReactNode }> = ({ num, den }) => (
  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", margin: "0 .15em" }}>
    <span style={{ padding: "0 .2em" }}>{num}</span>
    <span style={{ alignSelf: "stretch", borderTop: "0.06em solid currentColor", margin: "0.05em 0" }} />
    <span style={{ padding: "0 .2em" }}>{den}</span>
  </span>
);

export const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <sup style={{ fontSize: "0.6em", verticalAlign: "0.7em", lineHeight: 0 }}>{children}</sup>
);

/** X(z) = 1 / (1 − ½ z⁻¹) */
export const FormulaX: React.FC<{ size?: number; color?: string }> = ({ size = 96, color }) => (
  <M size={size} color={color}>
    X(z) ={" "}
    <Frac
      num={<span style={{ fontStyle: "normal" }}>1</span>}
      den={
        <>
          <span style={{ fontStyle: "normal" }}>1 − ½</span> z<Sup>−1</Sup>
        </>
      }
    />
  </M>
);

// ---------- tarjeta con profundidad ----------
export const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode; glow?: boolean }> = ({ style, children, glow }) => (
  <div
    style={{
      background: "linear-gradient(180deg, rgba(22,38,42,.92), rgba(10,20,22,.92))",
      border: `1.5px solid ${glow ? TURQ : "rgba(143,163,168,.25)"}`,
      borderRadius: 26,
      padding: "28px 36px",
      ...style,
    }}
  >
    {children}
  </div>
);

/** sello tipo "stamp" que cae con giro */
export const Sello: React.FC<{ t: number; at: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  t,
  at,
  color = TURQ,
  children,
  style,
}) => {
  if (t < at) return null;
  const p = cl((t - at) / 0.28);
  const s = mix(1.35, 1, Easing.out(Easing.cubic)(p));
  return (
    <div
      style={{
        position: "absolute",
        transform: `translate(-50%,-50%) scale(${s}) rotate(-8deg)`,
        opacity: p,
        border: `6px solid ${color}`,
        color,
        borderRadius: 16,
        padding: "10px 26px",
        fontFamily: HEAD,
        fontStretch: "condensed",
        fontWeight: 700,
        fontSize: 58,
        letterSpacing: 2,
        background: "rgba(6,13,14,.6)",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** marca de sección arriba a la izquierda */
export const Seccion: React.FC<{ num: string; text: string; op?: number }> = ({ num, text, op = 1 }) => (
  <div style={{ position: "absolute", left: 80, top: 56, display: "flex", alignItems: "center", gap: 18, opacity: op }}>
    <div style={{ width: 8, height: 40, background: TURQ, borderRadius: 2 }} />
    <Titulo size={40} color={TURQ} style={{ letterSpacing: 3 }}>
      {num}
    </Titulo>
    <Titulo size={40} color={GRIS} style={{ letterSpacing: 1 }}>
      {text}
    </Titulo>
  </div>
);

// ---------- plano Z ----------
export type Roc =
  | { type: "ext"; r: number; p: number }
  | { type: "disk"; r: number; p: number }
  | { type: "ring"; r1: number; r2: number; p: number }
  | { type: "all"; p: number };

export const ZPlane: React.FC<{
  size?: number;
  scale?: number; // px por unidad
  poles?: { x: number; y: number; s?: number }[];
  zeros?: { x: number; y: number; s?: number }[];
  roc?: Roc | null;
  rocColor?: string;
  unit?: number; // opacidad de la circunferencia unidad
  unitGlow?: number;
  fences?: number[];
  fenceOp?: number;
  dashed?: { r: number; op: number }[];
  point?: { x: number; y: number; color?: string; label?: string } | null;
  radiusLine?: number; // opacidad de la línea origen→punto
  children?: React.ReactNode; // svg extra en coordenadas de píxel (centro = size/2)
}> = ({
  size = 640,
  scale = 220,
  poles = [],
  zeros = [],
  roc,
  rocColor = TURQ,
  unit = 1,
  unitGlow = 0,
  fences = [],
  fenceOp = 1,
  dashed = [],
  point,
  radiusLine = 0,
  children,
}) => {
  const c = size / 2;
  const X = (x: number) => c + x * scale;
  const Y = (y: number) => c - y * scale;
  const rmax = (size * 0.75) / scale;
  const circ = (r: number) => `M ${c - r * scale} ${c} a ${r * scale} ${r * scale} 0 1 0 ${2 * r * scale} 0 a ${r * scale} ${r * scale} 0 1 0 ${-2 * r * scale} 0 Z`;
  let rocPath = "";
  if (roc) {
    if (roc.type === "ext") {
      const r2 = mix(roc.r, rmax, roc.p);
      if (roc.p > 0.001) rocPath = (roc.p >= 0.999 ? `M -10 -10 H ${size + 10} V ${size + 10} H -10 Z ` : circ(r2)) + circ(roc.r);
    } else if (roc.type === "disk") {
      if (roc.p > 0.001) rocPath = circ(roc.r * roc.p);
    } else if (roc.type === "ring") {
      if (roc.p > 0.001) rocPath = circ(mix(roc.r1, roc.r2, roc.p)) + circ(roc.r1);
    } else if (roc.type === "all") {
      if (roc.p > 0.001) rocPath = roc.p >= 0.999 ? `M -10 -10 H ${size + 10} V ${size + 10} H -10 Z` : circ(rmax * roc.p);
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="pfade" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="pmask">
          <rect x={0} y={0} width={size} height={size} fill="url(#pfade)" />
        </mask>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* base del plano */}
      <rect x={0} y={0} width={size} height={size} rx={28} fill="rgba(8,18,20,.75)" stroke="rgba(143,163,168,.22)" strokeWidth={1.5} />
      {/* rejilla */}
      <g mask="url(#pmask)" opacity={0.35}>
        {Array.from({ length: 13 }, (_, i) => {
          const k = (i - 6) * 0.25;
          return (
            <g key={i}>
              <line x1={X(k)} y1={0} x2={X(k)} y2={size} stroke="#5d7479" strokeWidth={0.8} />
              <line x1={0} y1={Y(k)} x2={size} y2={Y(k)} stroke="#5d7479" strokeWidth={0.8} />
            </g>
          );
        })}
      </g>
      {/* ROC */}
      {rocPath && (
        <g mask="url(#pmask)">
          <path d={rocPath} fillRule="evenodd" fill={rocColor} fillOpacity={0.26} stroke={rocColor} strokeWidth={3} />
        </g>
      )}
      {/* ejes */}
      <line x1={14} y1={c} x2={size - 14} y2={c} stroke={GRIS} strokeWidth={2} />
      <line x1={c} y1={size - 14} x2={c} y2={14} stroke={GRIS} strokeWidth={2} />
      <text x={size - 22} y={c - 14} fill={GRIS} fontSize={24} fontFamily={MATH} fontStyle="italic" textAnchor="end">
        Re
      </text>
      <text x={c + 14} y={34} fill={GRIS} fontSize={24} fontFamily={MATH} fontStyle="italic">
        Im
      </text>
      {/* circunferencia unidad */}
      {unit > 0 && (
        <g opacity={unit}>
          {unitGlow > 0 && (
            <circle cx={c} cy={c} r={scale} fill="none" stroke={TURQ} strokeWidth={10 * unitGlow} opacity={0.35 * unitGlow} filter="url(#glow)" />
          )}
          <circle
            cx={c}
            cy={c}
            r={scale}
            fill="none"
            stroke={unitGlow > 0.5 ? TURQ : "rgba(242,246,247,.55)"}
            strokeWidth={2 + 3 * unitGlow}
            strokeDasharray={unitGlow > 0.5 ? "0" : "8 8"}
          />
          <text x={X(0.72)} y={Y(0.74)} fill={GRIS} fontSize={22} fontFamily={HEAD}>
            |z| = 1
          </text>
        </g>
      )}
      {dashed.map((d, i) => (
        <circle key={i} cx={c} cy={c} r={d.r * scale} fill="none" stroke={BLANCO} strokeOpacity={0.7 * d.op} strokeWidth={2} strokeDasharray="6 7" />
      ))}
      {/* vallas */}
      {fences.map((r, i) => (
        <g key={i} opacity={fenceOp}>
          <circle cx={c} cy={c} r={r * scale} fill="none" stroke="#E7B66B" strokeWidth={5} strokeDasharray="3 14" strokeLinecap="round" />
          <circle cx={c} cy={c} r={r * scale} fill="none" stroke="#E7B66B" strokeOpacity={0.5} strokeWidth={1.5} />
        </g>
      ))}
      {/* radio */}
      {point && radiusLine > 0 && (
        <g opacity={radiusLine}>
          <line x1={c} y1={c} x2={X(point.x)} y2={Y(point.y)} stroke={TURQ} strokeWidth={3} strokeDasharray="10 6" />
          <text x={(c + X(point.x)) / 2 + 10} y={(c + Y(point.y)) / 2 - 12} fill={TURQ} fontSize={30} fontFamily={MATH} fontStyle="italic">
            |z|
          </text>
        </g>
      )}
      {/* ceros */}
      {zeros.map((z, i) => (
        <circle key={i} cx={X(z.x)} cy={Y(z.y)} r={13 * (z.s ?? 1)} fill="rgba(8,18,20,.9)" stroke={BLANCO} strokeWidth={4} />
      ))}
      {/* polos */}
      {poles.map((p, i) => {
        const s = 14 * (p.s ?? 1);
        return (
          <g key={i} transform={`translate(${X(p.x)} ${Y(p.y)})`} filter="url(#glow)">
            <line x1={-s} y1={-s} x2={s} y2={s} stroke={ROJO} strokeWidth={6} strokeLinecap="round" />
            <line x1={-s} y1={s} x2={s} y2={-s} stroke={ROJO} strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      })}
      {/* punto z */}
      {point && (
        <g transform={`translate(${X(point.x)} ${Y(point.y)})`}>
          <circle r={20} fill={point.color ?? TURQ} opacity={0.25} />
          <circle r={10} fill={point.color ?? TURQ} />
          <text x={16} y={-16} fill={point.color ?? TURQ} fontSize={34} fontFamily={MATH} fontStyle="italic">
            {point.label ?? "z"}
          </text>
        </g>
      )}
      {children}
    </svg>
  );
};

/** contenedor 3D: inclina lo que lleva dentro (profundidad real con perspectiva) */
export const Tilt: React.FC<{ rx?: number; ry?: number; rz?: number; persp?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  rx = 0,
  ry = 0,
  rz = 0,
  persp = 1600,
  style,
  children,
}) => (
  <div style={{ perspective: persp, ...style }}>
    <div style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, transformStyle: "preserve-3d" }}>{children}</div>
  </div>
);

// ---------- secuencia discreta (stem) ----------
export const Stem: React.FC<{
  vals: number[];
  n0: number; // índice del primer valor
  t: number;
  at: number; // cuándo empieza a salir
  dt?: number; // segundos entre muestras
  order?: "lr" | "rl" | "center";
  w?: number;
  h?: number;
  unit?: number; // px por 1
  base?: number; // y del eje (desde arriba)
  color?: string;
  dots?: "left" | "right" | "both" | "none";
  label?: string;
}> = ({ vals, n0, t, at, dt = 0.07, order = "lr", w = 760, h = 340, unit = 150, base, color = TURQ, dots = "none", label = "n" }) => {
  const N = vals.length;
  const step = (w - 120) / Math.max(1, N - 1);
  const x0 = 60;
  const by = base ?? h * 0.62;
  const zeroIdx = -n0;
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <line x1={10} y1={by} x2={w - 10} y2={by} stroke={GRIS} strokeWidth={2} opacity={out(t, at - 0.2, 0.4)} />
      <text x={w - 6} y={by + 34} fill={GRIS} fontSize={26} fontFamily={MATH} fontStyle="italic" textAnchor="end" opacity={out(t, at - 0.2, 0.4)}>
        {label}
      </text>
      {zeroIdx >= 0 && zeroIdx < N && (
        <text x={x0 + zeroIdx * step} y={by + 34} fill={GRIS} fontSize={24} fontFamily={HEAD} textAnchor="middle" opacity={out(t, at - 0.2, 0.4)}>
          0
        </text>
      )}
      {(dots === "left" || dots === "both") && (
        <text x={18} y={by - 12} fill={color} fontSize={34} fontFamily={HEAD} opacity={out(t, at + N * dt, 0.4)}>
          ···
        </text>
      )}
      {(dots === "right" || dots === "both") && (
        <text x={w - 58} y={by - 12} fill={color} fontSize={34} fontFamily={HEAD} opacity={out(t, at + N * dt, 0.4)}>
          ···
        </text>
      )}
      {vals.map((v, i) => {
        const rank = order === "lr" ? i : order === "rl" ? N - 1 - i : Math.abs(i - zeroIdx);
        const p = pop(t, at + rank * dt, 0.4);
        if (p <= 0) return null;
        const x = x0 + i * step;
        const y = by - v * unit * Math.min(1, p);
        return (
          <g key={i}>
            <line x1={x} y1={by} x2={x} y2={y} stroke={color} strokeWidth={4} />
            <circle cx={x} cy={y} r={9 * p} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

/** temblor de cámara */
export const shake = (t: number, a: number, b: number, amp = 10) => {
  if (t < a || t > b) return { x: 0, y: 0 };
  const k = amp * Math.min(1, (t - a) / 0.3);
  return { x: Math.sin(t * 91) * k, y: Math.cos(t * 77) * k };
};
