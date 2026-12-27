// Base de las pantallas: tiempos, fuentes, letras de bloque y calavera.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import datos from "../tiempos.json";

export const FPS = datos.fps;
export const T = datos.t;
export const fr = (k: keyof typeof T) => Math.round(T[k] * FPS);
/** primer y último fotograma absoluto de cada secuencia (los dos incluidos) */
export const RANGO = {
  portatil: [fr("teclado_on"), fr("corte_jose")],
  movil: [0, fr("corte_jose")],
  jose: [fr("corte_jose"), fr("fin")],
} as const;

export const MONO = "'JetBrains Mono', Menlo, monospace";
export const INTER = "Inter, sans-serif";
export const V = { verde: "#3DFF8B", medio: "#22B866", tenue: "#137A43", ambar: "#FFD23F", rojo: "#FF1A14", fondo: "#050807" };

export const azar = (n: number) => {
  const x = Math.sin(n * 91.17 + 47.3) * 43758.5453;
  return x - Math.floor(x);
};
export const lim = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** 0 → 1 entre a y b con salida suave */
export const paso = (x: number, a: number, b: number) => 1 - Math.pow(1 - lim((x - a) / (b - a)), 3);
export const dos = (n: number) => String(Math.floor(n)).padStart(2, "0");

export const Fuentes: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fuentes"));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    Promise.all([
      ...[500, 700, 800].map((w) => document.fonts.load(`${w} 40px 'JetBrains Mono'`, "Aí$")),
      ...[600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px Inter`, "Aí¿")),
    ]).then(() => {
      setOk(true);
      requestAnimationFrame(() => continueRender(h));
    });
  }, [h]);
  return ok ? <>{children}</> : null;
};

// ---------- letras macizas de bloque ----------
const LETRAS: Record<string, string[]> = {
  W: ["##......##", "##......##", "##..##..##", "##..##..##", "##.####.##", "####..####", ".##....##."],
  A: [".######.", "##....##", "##....##", "########", "##....##", "##....##", "##....##"],
  N: ["##.....##", "###....##", "####...##", "##.##..##", "##..##.##", "##...####", "##....###"],
  C: [".#######", "##......", "##......", "##......", "##......", "##......", ".#######"],
  R: ["#######.", "##....##", "##....##", "#######.", "##..##..", "##...##.", "##....##"],
  Y: ["##....##", "##....##", ".##..##.", "..####..", "...##...", "...##...", "...##..."],
};
const HUECO = 1.7; // columnas entre letras: con menos se pegan vistas de lejos
const trazo = (palabra: string) => {
  let x = 0;
  let d = "";
  for (const c of palabra) {
    const L = LETRAS[c];
    L.forEach((fila, y) => {
      for (const m of fila.matchAll(/#+/g)) d += `M${x + m.index!} ${y}h${m[0].length}v1h-${m[0].length}z`;
    });
    x += L[0].length + HUECO;
  }
  return { d, w: x - HUECO };
};
const WC = trazo("WANNACRY");
export const BANNER_COLS = WC.w;

/** WANNACRY con celdas de terminal (cw × ch píxeles). cortes = desplazamientos horizontales por fila para el glitch */
export const Banner: React.FC<{ cw: number; ch: number; color: string; sombra?: string; brillo?: string; cortes?: number[] }> = ({ cw, ch, color, sombra, brillo, cortes }) => {
  const w = (WC.w + 1) * cw;
  const h = 7.4 * ch;
  const capa = (
    <g>
      {sombra ? <path d={WC.d} transform={`translate(${cw * 0.62} ${ch * 0.3}) scale(${cw} ${ch})`} fill={sombra} /> : null}
      <path d={WC.d} transform={`scale(${cw} ${ch})`} fill={color} shapeRendering="crispEdges" />
    </g>
  );
  return (
    <svg width={w} height={h} style={{ overflow: "visible", display: "block", filter: brillo }}>
      {cortes
        ? cortes.map((dx, i) => (
            <g key={i}>
              <clipPath id={`c${i}`}><rect x={-400} y={(i * h) / cortes.length} width={w + 800} height={h / cortes.length + 0.5} /></clipPath>
              <g clipPath={`url(#c${i})`}><g transform={`translate(${dx} 0)`}>{capa}</g></g>
            </g>
          ))
        : capa}
    </svg>
  );
};

/** Trozo tapado (█): la fuente no trae el bloque, se pinta con fondo */
export const Tapado: React.FC<{ n: number; color: string }> = ({ n, color }) => (
  <span style={{ display: "inline-block", width: `${n * 0.6}em`, height: "0.86em", background: color, verticalAlign: "-0.1em" }} />
);

// ---------- calavera del guion ----------
export const CALAVERA = String.raw`
             uu$$$$$$$$$$$uu
          uu$$$$$$$$$$$$$$$$$uu
         u$$$$$$$$$$$$$$$$$$$$$u
        u$$$$$$$$$$$$$$$$$$$$$$$u
       u$$$$$$$$$$$$$$$$$$$$$$$$$u
       u$$$$$$$$$$$$$$$$$$$$$$$$$u
       u$$$$$$"   "$$$"   "$$$$$$u
       "$$$$"      u$u       $$$$"
        $$$u       u$u       u$$$
        $$$u      u$$$u      u$$$
         "$$$$uu$$$   $$$uu$$$$"
          "$$$$$$$"   "$$$$$$$"
            u$$$$$$$u$$$$$$$u
             u$"$"$"$"$"$"$u
  uuu        $$u$ $ $ $ $u$$       uuu
 u$$$$        $$$$$u$u$u$$$       u$$$$
  $$$$$uu      "$$$$$$$$$"     uu$$$$$$
u$$$$$$$$$$$uu    """""    uuuu$$$$$$$$$$
$$$$"""$$$$$$$$$$uuu   uu$$$$$$$$$"""$$$"
 """      ""$$$$$$$$$$$uu ""$"""
           uuuu ""$$$$$$$$$$uuu
  u$$$uuu$$$$$$$$$uu ""$$$$$$$$$$$uuu$$$
  $$$$$$$$$$""""           ""$$$$$$$$$$$"
   "$$$$$"                      ""$$$$""
     $$$"                         $$$$"`.slice(1).split("\n");

/** Calavera de caracteres. `masa` = opacidad de un relleno detrás de cada $ para que se lea de lejos o reflejada */
export const Calavera: React.FC<{ alto: number; color: string; masa?: number; ancho?: number }> = ({ alto, color, masa = 0, ancho = 0.58 }) => {
  const lh = alto / CALAVERA.length;
  const cw = lh * ancho;
  const cols = Math.max(...CALAVERA.map((l) => l.length));
  let d = "";
  if (masa)
    CALAVERA.forEach((l, y) => {
      for (const m of l.matchAll(/\$+/g)) d += `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`;
      for (const m of l.matchAll(/u+/g)) d += `M${m.index} ${y + 0.45}h${m[0].length}v.55h-${m[0].length}z`;
      for (const m of l.matchAll(/"+/g)) d += `M${m.index} ${y}h${m[0].length}v.45h-${m[0].length}z`;
    });
  return (
    <svg width={cols * cw} height={alto} style={{ overflow: "visible", display: "block" }}>
      {masa ? <path d={d} transform={`scale(${cw} ${lh})`} fill={color} opacity={masa} /> : null}
      {CALAVERA.map((l, y) =>
        [...l].map((c, x) =>
          c === " " ? null : (
            <text key={`${x}_${y}`} x={(x + 0.5) * cw} y={(y + 0.8) * lh} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={lh * 1.02} fill={color}>{c}</text>
          ),
        ),
      )}
    </svg>
  );
};
