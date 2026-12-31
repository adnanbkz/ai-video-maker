// Base de las pantallas de whatsapp-oficina: tiempos, letras, colores y piezas que se repiten. Todo dibujado por nosotros: ni capturas ni logotipos.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import datos from "../tiempos.json";

export const FPS = datos.fps;
export const FRAMES = datos.frames;
export const T = datos.t;
export const MENSAJES = datos.mensajes;
export const TECLEO = datos.tecleo;
export const TOQUES = datos.toques;
/** cuántas letras hay escritas de cada texto que se teclea */
export const escritas = (q: (typeof TECLEO)[number], t: number) => q.ya + q.letras.filter((a) => a <= t).length;
/** segundo del fotograma f, con un pelo de más: los momentos de tiempos.json van redondeados a 4 decimales */
export const seg = (f: number) => f / FPS + 1e-3;

export const INTER = "Inter, sans-serif";
export const C = {
  fondo: "#0D1317", cabecera: "#1C2830", lista: "#121B21", fila: "#1B272F", raya: "#2C3B45", gris: "#8FA0AB", blanco: "#FFFFFF",
  tuyo: "#0F7A53", tuyoVivo: "#0B8752", campo: "#F1F5F3", tinta: "#10191E", verde: "#0AA550", rojo: "#DE0A24",
};

export const lim = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** 0 → 1 entre a y b, rápido al principio y suave al llegar */
export const paso = (x: number, a: number, b: number) => 1 - Math.pow(1 - lim((x - a) / (b - a)), 3);
/** 0 → 1 suave por los dos lados */
export const ss = (x: number, a: number, b: number) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mez = (a: number, b: number, k: number) => a + (b - a) * k;
/** bote único: 0 fuera de [a, a + d], 1 en medio */
export const bote = (t: number, a: number, d: number) => Math.sin(lim((t - a) / d) * Math.PI);

export const Fuentes: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fuentes"));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    Promise.all([600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px Inter`, "Aí¿ñ·"))).then(() => { setOk(true); requestAnimationFrame(() => continueRender(h)); });
  }, [h]);
  return ok ? <>{children}</> : null;
};

export const caja = (l: number, t: number, w: number, h: number): React.CSSProperties => ({ position: "absolute", left: l, top: t, width: w, height: h, boxSizing: "border-box" });

/** Una línea de texto colocada por su línea base. x = borde izquierdo, centro o borde derecho según `a`. */
export const Txt: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "start" | "middle" | "end"; ls?: number; st?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, c = C.blanco, w = 800, a = "start", ls = -0.02, st, children }) => (
  <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...st }}>
    <text x={x} y={y} fontSize={s} fontWeight={w} fontFamily={INTER} fill={c} textAnchor={a} letterSpacing={`${ls}em`} xmlSpace="preserve">{children}</text>
  </svg>
);
export const Lienzo: React.FC<{ w: number; h: number; children: React.ReactNode; st?: React.CSSProperties }> = ({ w, h, children, st }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...st }}>{children}</svg>
);

/** corazón dibujado, centrado en (0, 0), de unos 160 × 150 */
export const CORAZON = "M0 70 C-78 16 -84 -18 -76 -36 C-62 -68 -18 -66 0 -30 C18 -66 62 -68 76 -36 C84 -18 78 16 0 70Z";

/** Foto del jefe en un círculo: el jefe de viernes-1758 (collar de flores, gafas en la frente, corbata roja torcida, pelo gris) recortado a la cara. */
export const FotoJefe: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <svg width={r * 2} height={r * 2} viewBox="315 74 330 330" style={{ position: "absolute", left: x - r, top: y - r, borderRadius: r, background: "#BFD6E2" }}>
    <rect x={300} y={60} width={360} height={360} fill="#A9CBDD" />
    <g transform="translate(480 262) scale(.96) translate(-480 -250)">
      <path d="M250 560 L286 446 Q300 412 350 406 H610 Q660 412 674 446 L710 560Z" fill="#F4F1EA" />
      <path d="M462 410 L498 410 L520 540 L478 560 L446 530Z" fill="#D22B22" transform="rotate(7 480 420)" />
      {["#F25C8A", "#F7C531", "#FF8A3D", "#F7F2E8", "#E0457B", "#F7C531", "#FF8A3D", "#F25C8A", "#F7F2E8"].map((c, i) => { const q = Math.PI * (0.08 + 0.105 * i); return <g key={i} transform={`translate(${480 + 132 * Math.cos(q)} ${372 + 74 * Math.sin(q)})`}>{[0, 1, 2, 3, 4].map((j) => <circle key={j} r={15} cx={17 * Math.cos(j * 1.256)} cy={17 * Math.sin(j * 1.256)} fill={c} />)}<circle r={9} fill="#F2A900" /></g>; })}
      <rect x={376} y={126} width={208} height={262} rx={18} fill="#E8AD86" /><rect x={560} y={130} width={24} height={254} rx={10} fill="#CC8E68" />
      <path d="M364 200 V112 Q368 84 400 82 H566 Q596 84 598 112 V200 H580 V152 H382 V200Z" fill="#B9BDC4" /><path d="M364 112 Q368 84 400 82 H566 Q596 84 598 112 V126 H364Z" fill="#D2D6DB" />
      <rect x={384} y={146} width={90} height={42} rx={12} fill="#1C2230" /><rect x={488} y={146} width={90} height={42} rx={12} fill="#1C2230" /><rect x={470} y={156} width={22} height={9} fill="#1C2230" />
      <path d="M402 216 L456 212 M558 216 L504 212" stroke="#8D929B" strokeWidth={13} strokeLinecap="round" />
      <rect x={410} y={230} width={46} height={34} rx={5} fill="#fff" /><rect x={504} y={230} width={46} height={34} rx={5} fill="#fff" /><rect x={428} y={236} width={19} height={24} rx={3} fill="#22252E" /><rect x={515} y={236} width={19} height={24} rx={3} fill="#22252E" />
      <rect x={462} y={246} width={38} height={60} rx={9} fill="#D9966E" />
      <path d="M424 322 H538 Q530 362 481 362 T424 322Z" fill="#fff" stroke="#5B1717" strokeWidth={7} />
    </g>
  </svg>
);

/** El ordenador de tu mesa: verde y encendido en M3; gris y tachado cuando ya lo has cerrado. Centrado en (0, 0), unos 300 × 240 */
export const Ordenador: React.FC<{ x: number; y: number; s?: number; vivo?: boolean }> = ({ x, y, s = 1, vivo = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-120} width={300} height={186} rx={16} fill={vivo ? "#DDE7E2" : "#55646E"} /><rect x={-134} y={-104} width={268} height={154} rx={6} fill={vivo ? C.tuyo : "#1A242B"} />
    <path d="M-26 66 H26 L34 104 H-34Z" fill={vivo ? "#B4C4BC" : "#46545D"} /><rect x={-78} y={102} width={156} height={18} rx={9} fill={vivo ? "#DDE7E2" : "#55646E"} />
    {vivo ? <><rect x={-6} y={-78} width={118} height={34} rx={14} fill="#fff" /><rect x={-60} y={-26} width={172} height={34} rx={14} fill="#fff" /></> : (
      <g strokeLinecap="round"><path d="M-128 112 L128 -132" stroke={C.fondo} strokeWidth={46} /><path d="M-128 112 L128 -132" stroke={C.rojo} strokeWidth={22} /></g>
    )}
  </g>
);
