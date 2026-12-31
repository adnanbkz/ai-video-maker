// Base de las pantallas de movil-robado (copiada de factura-aws): tiempos, letras, medidas y piezas que se repiten. Todo en SVG: cada texto va por su línea base.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import datos from "../tiempos.json";

export const FPS = datos.fps;
export const T = datos.t;
export type Momento = keyof typeof T;
export const fr = (k: Momento) => Math.round(T[k] * FPS);
/** primer y último fotograma absoluto de cada secuencia (los dos incluidos) */
export const RANGO = {
  movil: [fr("vibra"), Math.round(T.fin * FPS)],
  portatil: [fr("nota"), fr("vibra")],
} as const;

export const MONO = "'JetBrains Mono', Menlo, monospace";
export const INTER = "Inter, sans-serif";
// Colores que aguantan el revelado de Blender (AgX apaga los claros: el amarillo #FFE14A sale beige y un gris #D3D4CE se confunde con el blanco).
// Medidos con el material de las pantallas: lo que aquí se ve chillón, en el vídeo sale en su sitio.
export const AMARILLO = "#E8C800", ROJO = "#C40A05", AZUL = "#0F46D8";

export const lim = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** 0 → 1 entre a y b con salida suave */
export const paso = (x: number, a: number, b: number) => 1 - Math.pow(1 - lim((x - a) / (b - a)), 3);
/** 0 → 1 → un poco de más → 1: para lo que cae o se planta (dura como mucho 0,15 s hasta tocar) */
export const planta = (k: number, n = 4) => (k < 0 ? 0 : k < n ? paso(k, -1, n) * 1.04 : 1 + 0.04 * Math.exp(-(k - n) / 2) * Math.cos((k - n) * 1.3));
export const azar = (n: number) => { const x = Math.sin(n * 91.17 + 47.3) * 43758.5453; return x - Math.floor(x); };
export const mez = (a: string, b: string, u: number) => {
  const h = (s: string) => (s[0] === "#" ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : s.match(/\d+/g)!.map(Number)); // «#rrggbb» o lo que devuelve mez
  const p = h(a), q = h(b), v = lim(u);
  return `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * v)).join(",")})`;
};
/** segundo en que se dice una palabra de una toma (sin tildes ni signos) */
const limpia = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
export const dice = (toma: string, w: string) => datos.palabras.find((q) => q.toma === toma && limpia(q.w) === limpia(w))!.s;
/** golpe de luz: 1 en el último latido y baja solo */
export const golpe = (f: number, l: number[], cae = 5) => {
  const u = l.filter((t) => Math.round(t * FPS) <= f).pop();
  return u === undefined ? 0 : Math.exp(-(f - Math.round(u * FPS)) / cae);
};

export const Fuentes: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fuentes"));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    Promise.all([
      ...[700, 800].map((w) => document.fonts.load(`${w} 40px 'JetBrains Mono'`, "Aí$")),
      ...[700, 800, 900].flatMap((w) => [document.fonts.load(`${w} 40px Inter`, "Aí¿Ã"), document.fonts.load(`${w} 40px Inter`, "•")]),
    ]).then(() => { setOk(true); requestAnimationFrame(() => continueRender(h)); });
  }, [h]);
  return ok ? <>{children}</> : null;
};

// ---------- medir ----------
const memo = new Map<string, number>();
let regla: HTMLSpanElement | null = null;
/** ancho de un texto en em, medido con la letra de verdad (cifras tabulares incluidas) */
export const ancho = (txt: string, peso = 800, fuente = INTER, ls = -0.03) => {
  const k = `${peso}|${fuente}|${ls}|${txt}`;
  if (!memo.has(k)) {
    if (!regla) { regla = document.createElement("span"); document.body.appendChild(regla); }
    regla.style.cssText = `position:absolute;left:0;top:-9999px;white-space:pre;font:${peso} 200px ${fuente};letter-spacing:${ls}em;font-variant-numeric:tabular-nums`;
    regla.textContent = txt;
    memo.set(k, regla.offsetWidth / 200 - ls);   // el último hueco no cuenta
  }
  return memo.get(k)!;
};
/** tamaño de letra: el pedido, o menos si no cabe en `w` píxeles */
export const cabe = (txt: string, tam: number, w: number, peso = 800, fuente = INTER, ls = -0.03) => Math.min(tam, w / ancho(txt, peso, fuente, ls));

type TxP = { x: number; y: number; tam: number; peso?: number; color?: string; a?: "start" | "middle" | "end"; fuente?: string; ls?: number; max?: number; o?: number; children: string };
/** una línea de texto por su línea base. `max` = ancho que no puede pasar */
export const Tx: React.FC<TxP> = ({ x, y, tam, peso = 800, color = "#fff", a = "start", fuente = INTER, ls = -0.03, max, o = 1, children }) => (
  <text x={x} y={y} textAnchor={a} fill={color} opacity={o} style={{ fontFamily: fuente, fontWeight: peso, fontSize: max ? cabe(children, tam, max, peso, fuente, ls) : tam, letterSpacing: `${ls}em`, fontVariantNumeric: "tabular-nums", whiteSpace: "pre" }}>{children}</text>
);

export const Lienzo: React.FC<{ w: number; h: number; fondo: string; children: React.ReactNode }> = ({ w, h, fondo, children }) => (
  <AbsoluteFill style={{ background: fondo, overflow: "hidden" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute" }}>{children}</svg>
  </AbsoluteFill>
);

/** escala alrededor de un punto */
export const En: React.FC<{ x: number; y: number; z?: number; rot?: number; dx?: number; dy?: number; o?: number; children: React.ReactNode }> = ({ x, y, z = 1, rot = 0, dx = 0, dy = 0, o = 1, children }) => (
  <g transform={`translate(${x + dx} ${y + dy}) rotate(${rot}) scale(${z}) translate(${-x} ${-y})`} opacity={o}>{children}</g>
);

/** botón macizo de bloque: se hunde al pulsarlo (0…1) */
export const Boton: React.FC<{ x: number; y: number; w: number; h: number; txt: string; tam: number; color: string; canto: string; tinta?: string; hundido?: number }> = ({ x, y, w, h, txt, tam, color, canto, tinta = "#fff", hundido = 0 }) => {
  const g = h * 0.13, d = g * 0.85 * hundido;
  return (
    <g>
      <rect x={x} y={y + g} width={w} height={h} rx={h * 0.16} fill={canto} />
      <g transform={`translate(0 ${d})`}>
        <rect x={x} y={y} width={w} height={h} rx={h * 0.16} fill={color} />
        <rect x={x + h * 0.06} y={y + h * 0.05} width={w - h * 0.12} height={h * 0.07} rx={h * 0.035} fill="#fff" opacity={0.28} />
        <Tx x={x + w / 2} y={y + h / 2 + cabe(txt, tam, w - h * 0.5, 900) * 0.365} tam={tam} max={w - h * 0.5} peso={900} a="middle" ls={-0.02} color={tinta}>{txt}</Tx>
      </g>
    </g>
  );
};

/** flecha del ratón (la punta en x, y) */
export const Flecha: React.FC<{ x: number; y: number; z?: number }> = ({ x, y, z = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${z})`}>
    <path d="M6 8V140L38 110L62 164L88 152L64 100H108z" fill="rgba(0,0,0,.28)" />
    <path d="M0 0V132L32 102L56 156L82 144L58 92H102z" fill="#fff" stroke="#111" strokeWidth={9} strokeLinejoin="round" />
  </g>
);

/** sello de goma, torcido: cae de grande a pequeño */
export const Sello: React.FC<{ x: number; y: number; k: number; txt: string; tam: number; color: string; rot?: number; fondo?: string }> = ({ x, y, k, txt, tam, color, rot = -5, fondo = "rgba(255,255,255,.9)" }) => {
  if (k < 0) return null;
  const w = ancho(txt, 900, INTER, -0.01) * tam + tam * 0.7, h = tam * 1.36;
  return (
    <En x={x} y={y} z={1 + 0.42 * (1 - paso(k, -1, 4))} rot={rot} o={lim(0.6 + k / 3)}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={tam * 0.16} fill={fondo} stroke={color} strokeWidth={tam * 0.1} />
      <Tx x={x} y={y + tam * 0.365} tam={tam} peso={900} a="middle" ls={-0.01} color={color}>{txt}</Tx>
    </En>
  );
};
