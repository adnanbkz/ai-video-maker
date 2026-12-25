// Kit del estilo "kodekloud" (2026-12-22): pizarra oscura con rotulador, tarjetas grises y esquemas que se
// construyen al ritmo de la voz. Medidas y colores tomados de los 10 últimos reels de @kodekloud.
// Guía: ../../../kodekloud/estilo.md · Ejemplo de uso: Demo.tsx
// Todo va en coordenadas del lienzo (1080×1920) y en segundos. `at` = cuándo entra, `out` = cuándo sale.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender } from "remotion";
import "@fontsource/permanent-marker/400.css";
import "@fontsource/ubuntu-mono/400.css";
import "@fontsource/ubuntu-mono/700.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import { Word, clamp01, ease, useT } from "../../kit/motion";

export const C = {
  fondo: "#0A0A0A",
  caja: "#181818", // tarjeta
  caja2: "#242424", // tarjeta dentro de tarjeta
  fila: "#2A2A30", // fila de datos
  hueco: "#121212", // interior hundido
  linea: "#363636",
  flecha: "#55555A",
  blanco: "#EAEAEA",
  gris: "#8A8A8A",
  cian: "#3CAED4",
  violeta: "#A896FF",
  ambar: "#FFB42A",
  naranja: "#FF903C",
  rosa: "#FF7E9C",
  verde: "#42CC7E", // solo "bien"
  rojo: "#F0483C", // solo "mal"
};
export const HAND = "'Permanent Marker', cursive";
export const MONO = "'Ubuntu Mono', monospace";
export const SANS = "Inter, sans-serif";

// El render espera a las fuentes: sin esto los primeros fotogramas salen con otra letra
export const useFuentes = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes kodekloud"));
  useEffect(() => {
    Promise.all(["400 60px 'Permanent Marker'", "400 40px 'Ubuntu Mono'", "700 40px 'Ubuntu Mono'", "700 40px Inter"].map((f) => document.fonts.load(f, "añÁ¿1"))).then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// ---------- tiempo ----------
// Aparición y salida: fundido corto, sin rebotes (en KodeKloud nada bota)
export const vis = (t: number, at = -1, out = 1e9) => ease(t, at, 0.2) * (1 - ease(t, out, 0.2));
// Valor que pasa de `a` a `b` empezando en t0: para mover, estirar o encoger cajas
export const tramo = (t: number, t0: number, a: number, b: number, dur = 0.5) => a + (b - a) * ease(t, t0, dur, Easing.inOut(Easing.cubic));

type Caja = { x: number; y: number; w: number; h: number };
type Vida = { at?: number; out?: number };

// ---------- fondo y marca ----------
export const Fondo: React.FC<{ children?: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: C.fondo, overflow: "hidden" }}>{children}</AbsoluteFill>;

export const Marca: React.FC = () => (
  <div style={{ position: "absolute", right: 72, top: 66, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.blanco, letterSpacing: -0.3 }}>
    noticiasde<span style={{ color: C.cian }}>.ia</span>
  </div>
);

// ---------- rotulador ----------
export type Palabra = { w: string; at: number; color?: string };
// Reparte un texto en palabras a partir de los tiempos reales de la voz
export const deVoz = (words: Word[], desde: number, hasta: number, color?: (w: string) => string | undefined): Palabra[] =>
  words.slice(desde, hasta + 1).map((x) => ({ w: x.w, at: x.start, color: color?.(x.w) }));
// Solo para pruebas sin voz
export const aRitmo = (texto: string, at: number, paso = 0.22, color?: string): Palabra[] => texto.split(" ").map((w, i) => ({ w, at: at + i * paso, color }));

export const Escribe: React.FC<{ lineas: Palabra[][]; y: number; size?: number; x?: number; w?: number; align?: "center" | "left"; color?: string; out?: number }> = ({
  lineas,
  y,
  size = 64,
  x = 60,
  w = 960,
  align = "center",
  color = C.blanco,
  out,
}) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: HAND, fontSize: size, lineHeight: 1.25, opacity: vis(t, -1, out) }}>
      {lineas.map((l, i) => (
        <div key={i} style={{ whiteSpace: "nowrap" }}>
          {l.map((p, k) => (
            <span key={k} style={{ color: p.color ?? color, opacity: ease(t, p.at - 0.03, 0.18) }}>
              {p.w}
              {k < l.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

// Texto suelto. tipo: "mano" para nombres e ideas; "dato" para cifras, código y valores
export const Texto: React.FC<Vida & { x: number; y: number; children: React.ReactNode; size?: number; color?: string; tipo?: "mano" | "dato"; ancla?: "izq" | "centro" | "der" }> = ({
  x,
  y,
  children,
  size = 34,
  color = C.blanco,
  tipo = "mano",
  ancla = "izq",
  at,
  out,
}) => {
  const { t } = useT();
  const dx = ancla === "centro" ? "-50%" : ancla === "der" ? "-100%" : "0";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${dx}, -50%)`, whiteSpace: "nowrap", lineHeight: 1, fontFamily: tipo === "mano" ? HAND : MONO, fontWeight: tipo === "mano" ? 400 : 700, fontSize: size, color, opacity: vis(t, at, out) }}>
      {children}
    </div>
  );
};

// ---------- iconos de trazo ----------
const TRAZOS: Record<string, React.ReactNode> = {
  servidor: <><rect x="3" y="3" width="18" height="8" rx="2" /><rect x="3" y="13" width="18" height="8" rx="2" /><path d="M7 7h.01M7 17h.01" /></>,
  movil: <><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10 6h4" /></>,
  datos: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  mundo: <><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c3 3 3.8 6 3.8 9.5S15 18.500 12 21.500C9 18.500 8.200 15.500 8.200 12S9 5.500 12 2.500" /></>,
  candado: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" /></>,
  agenda: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 3v18M12 8h4M12 12h4" /></>,
};
export const Icono: React.FC<{ n: string; size?: number; color?: string }> = ({ n, size = 40, color = C.blanco }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {TRAZOS[n]}
  </svg>
);

// ---------- tarjetas ----------
export const Tarjeta: React.FC<Caja & Vida & { nivel?: 1 | 2; titulo?: string; icono?: string; color?: string; tituloDer?: boolean; borde?: string; apagada?: number; children?: React.ReactNode }> = ({
  x, y, w, h, at, out, nivel = 1, titulo, icono, color = C.blanco, tituloDer, borde, apagada = 0, children,
}) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: nivel === 1 ? 22 : 16, background: nivel === 1 ? C.caja : C.caja2, border: `${borde ? 4 : 2}px solid ${borde ?? C.linea}`, opacity: vis(t, at, out) * (1 - 0.7 * apagada), overflow: "hidden" }}>
      {titulo ? (
        <div style={{ position: "absolute", top: 22, left: 26, right: 26, display: "flex", gap: 14, alignItems: "center", justifyContent: tituloDer ? "flex-end" : "flex-start", fontFamily: HAND, fontSize: 38, lineHeight: 1, color, whiteSpace: "nowrap" }}>
          {icono ? <Icono n={icono} color={color} size={42} /> : null}
          {titulo}
        </div>
      ) : null}
      {children}
    </div>
  );
};

// Fila de datos dentro de una tarjeta (coordenadas del lienzo, no de la tarjeta)
export const Fila: React.FC<Caja & Vida & { izq: React.ReactNode; der?: React.ReactNode; colorDer?: string; apagada?: number }> = ({ x, y, w, h, at, out, izq, der, colorDer = C.gris, apagada = 0 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 12, background: C.fila, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanco, opacity: vis(t, at, out) * (1 - 0.65 * apagada) }}>
      <span>{izq}</span>
      <span style={{ color: colorDer }}>{der}</span>
    </div>
  );
};

// La firma del estilo: recuadro discontinuo que dice "mira aquí". Uno a la vez
export const Seleccion: React.FC<Caja & Vida & { color?: string; r?: number }> = ({ x, y, w, h, at, out, color = C.ambar, r = 18 }) => {
  const { t } = useT();
  const m = 8;
  return (
    <svg width={w + m * 2 + 6} height={h + m * 2 + 6} style={{ position: "absolute", left: x - m - 3, top: y - m - 3, opacity: vis(t, at, out) }}>
      <rect x={3} y={3} width={w + m * 2} height={h + m * 2} rx={r} fill="none" stroke={color} strokeWidth={5} strokeDasharray="20 11" strokeLinecap="round" />
    </svg>
  );
};

// ---------- flechas y paquetes ----------
export type P = [number, number];
export const Flecha: React.FC<Vida & { de: P; a: P; color?: string; grosor?: number; dur?: number }> = ({ de, a, color = C.flecha, grosor = 4, dur = 0.3, at = -1, out }) => {
  const { t } = useT();
  const k = ease(t, at, dur, Easing.inOut(Easing.cubic));
  const fx = de[0] + (a[0] - de[0]) * k;
  const fy = de[1] + (a[1] - de[1]) * k;
  const ang = (Math.atan2(a[1] - de[1], a[0] - de[0]) * 180) / Math.PI;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) }}>
      <line x1={de[0]} y1={de[1]} x2={fx} y2={fy} stroke={color} strokeWidth={grosor} strokeLinecap="round" />
      <path d="M-18 -11 L0 0 L-18 11" fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${fx} ${fy}) rotate(${ang})`} />
    </svg>
  );
};

// El dato que viaja: cuadrado blanco (o con texto) que recorre los puntos. Es lo que da vida al esquema
export const Paquete: React.FC<{ puntos: P[]; at: number; dur: number; out?: number; color?: string; texto?: string }> = ({ puntos, at, dur, out, color = C.violeta, texto }) => {
  const { t } = useT();
  const largos = puntos.slice(1).map((p, i) => Math.hypot(p[0] - puntos[i][0], p[1] - puntos[i][1]));
  let resto = ease(t, at, dur, Easing.inOut(Easing.cubic)) * largos.reduce((s, v) => s + v, 0);
  let i = 0;
  while (i < largos.length - 1 && resto > largos[i]) resto -= largos[i++];
  const f = clamp01(resto / (largos[i] || 1));
  const x = puntos[i][0] + (puntos[i + 1][0] - puntos[i][0]) * f;
  const y = puntos[i][1] + (puntos[i + 1][1] - puntos[i][1]) * f;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", minWidth: 36, height: texto ? 56 : 36, boxSizing: "border-box", padding: texto ? "0 16px" : 0, display: "flex", alignItems: "center", borderRadius: 10, background: texto ? C.hueco : "#FFFFFF", border: `4px solid ${color}`, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.blanco, whiteSpace: "nowrap", opacity: vis(t, at, out ?? at + dur + 0.05) }}>
      {texto}
    </div>
  );
};

// ---------- personas, medidores y sellos ----------
export const Persona: React.FC<Vida & { x: number; y: number; nombre?: string; color?: string; size?: number }> = ({ x, y, nombre, color = C.violeta, size = 110, at, out }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, 0)", display: "flex", flexDirection: "column", alignItems: "center", opacity: vis(t, at, out) }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="7" r="4.2" />
        <path d="M4 21v-1.500a5.500 5.500 0 0 1 5.500-5.500h5a5.500 5.500 0 0 1 5.500 5.500V21" />
      </svg>
      {nombre ? <div style={{ fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color }}>{nombre}</div> : null}
    </div>
  );
};

// Barra de segmentos: para cantidades, porcentajes y comparaciones
export const Medidor: React.FC<Vida & { x: number; y: number; w: number; valor: number; n?: number; h?: number; color?: string }> = ({ x, y, w, valor, n = 20, h = 40, color = C.cian, at = -1, out }) => {
  const { t } = useT();
  const llenos = Math.round(valor * n * ease(t, at + 0.1, 0.8));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, display: "flex", gap: 6, opacity: vis(t, at, out) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ flex: 1, borderRadius: 5, background: i < llenos ? color : C.linea }} />
      ))}
    </div>
  );
};

export const Sello: React.FC<Vida & { x: number; y: number; tipo: "ok" | "mal"; size?: number }> = ({ x, y, tipo, size = 56, at, out }) => {
  const { t } = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: vis(t, at, out) }}>
      <circle cx="12" cy="12" r="12" fill={tipo === "ok" ? C.verde : C.rojo} />
      <path d={tipo === "ok" ? "M6.500 12.500l3.700 3.700 7.300-8" : "M7.500 7.500l9 9M16.500 7.500l-9 9"} fill="none" stroke="#fff" strokeWidth={2.600} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// Cuenta atrás para las preguntas con opciones: un aro que se vacía cada segundo con la cifra dentro.
// `at` = cuándo empieza (al acabar de decir las opciones); dura `n` segundos justos y se va antes de la respuesta
export const CuentaAtras: React.FC<{ at: number; n?: number; x?: number; y?: number; r?: number; color?: string }> = ({ at, n = 3, x = 540, y = 350, r = 92, color = C.ambar }) => {
  const { t } = useT();
  const s = t - at;
  if (s < -0.2 || s > n + 0.2) return null;
  const i = Math.min(n - 1, Math.max(0, Math.floor(s)));
  const f = clamp01(s - i);
  const L = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: x - r - 10, top: y - r - 10, width: 2 * r + 20, height: 2 * r + 20, opacity: vis(t, at - 0.2, at + n) }}>
      <svg width={2 * r + 20} height={2 * r + 20} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={r + 10} cy={r + 10} r={r} fill={C.caja} stroke={C.linea} strokeWidth={12} />
        <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={color} strokeWidth={12} strokeLinecap="butt" strokeDasharray={`${L * (1 - f)} ${L}`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: r * 1.35, lineHeight: 1, color: C.blanco }}>{n - i}</div>
    </div>
  );
};

// ---------- portada ----------
export const EtiquetaPapel: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
    <div style={{ background: C.blanco, color: "#111", fontFamily: HAND, fontSize: 58, lineHeight: 1, padding: "20px 34px", borderRadius: 8, transform: "rotate(-2.500deg)" }}>{children}</div>
  </div>
);

// ---------- arranque ----------
// Primera pantalla del reel: el tema en la etiqueta y de qué va en una o dos líneas, enteros desde el fotograma 0.
// Nunca palabra a palabra: quien pasa el dedo decide con ese primer fotograma y sin sonido.
export const Arranque: React.FC<{ tema: string; lineas: [string, string?][][]; out: number; y?: number }> = ({ tema, lineas, out, y = 136 }) => {
  const { t } = useT();
  const largo = Math.max(...lineas.map((l) => l.map((p) => p[0]).join(" ").length));
  const size = Math.min(88, 930 / (largo * 0.555));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(t, out, 0.2) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.blanco, color: "#111", fontFamily: HAND, fontSize: 50, lineHeight: 1, padding: "16px 30px", borderRadius: 8, transform: "rotate(-2deg)" }}>{tema}</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: y + 112, width: 1020, textAlign: "center", fontFamily: HAND, fontSize: size, lineHeight: 1.2, color: C.blanco }}>
        {lineas.map((l, i) => (
          <div key={i} style={{ whiteSpace: "nowrap" }}>
            {l.map(([w, c], j) => <span key={j} style={{ color: c }}>{w}{j < l.length - 1 ? " " : ""}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
};
