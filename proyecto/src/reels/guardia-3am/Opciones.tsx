// "¿Qué haces?": cuatro opciones de terminal, cuenta atrás, respuesta en verde y la explicación de después.
import React from "react";
import { Easing } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, F, Fuerte, Linea, MONO, ROJO, SANS, T, Titulo, VERDE } from "./letra";

// texto de Adnan (la B, aclarada con él el 2026-12-27); el corte de línea va por sentido
const OPCIONES: [string, string[]][] = [
  ["A", ["Aislar la máquina de la red", "ya mismo (cortar VLAN)"]],
  ["B", ["Volcar la RAM y apagar", "para investigar el ataque"]],
  ["C", ["Cerrar el ThinkPad, modo avión", "y actualizar LinkedIn"]],
  ["D", ["WannaCry no existe en Linux,", "no puede ser, es imposible"]],
];
const BUENA = 3;
const X0 = 66, ANCHO = 944; // 66 (como la etiqueta) → 1010
const Y0 = 392, ALTO = 110, PASO = 120; // la última acaba en y 862; la etiqueta empieza en 882
const TAM = 38, INTER = 45;
// marco semitransparente detrás de todo el bloque (Adnan, 2026-12-27): la escena se adivina y el texto se lee
const MARCO = { left: 40, top: 243, width: 996, height: 633 };
const Y_CLAVADA = 270; // donde se queda la D mientras se explica

// ---------- contador de 7 segmentos (sin fuente: así las cifras no bailan) ----------
const SEG = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
const Digito: React.FC<{ n: number; x: number }> = ({ n, x }) => {
  const w = 42, h = 66, g = 10, u = 0.7; // ancho, alto, grueso y rendija entre segmentos
  const m = g / 2;
  const H = (y: number) => `M${m + u} ${y} L${g + u} ${y - m} H${w - g - u} L${w - m - u} ${y} L${w - g - u} ${y + m} H${g + u} Z`;
  const V = (cx: number, y0: number, y1: number) => `M${cx} ${y0 + u} L${cx + m} ${y0 + m + u} V${y1 - m - u} L${cx} ${y1 - u} L${cx - m} ${y1 - m - u} V${y0 + m + u} Z`;
  const [c0, c1, c2] = [m, h / 2, h - m];
  const d: Record<string, string> = { a: H(c0), g: H(c1), d: H(c2), f: V(m, c0, c1), b: V(w - m, c0, c1), e: V(m, c1, c2), c: V(w - m, c1, c2) };
  return (
    <g transform={`translate(${x} 0)`}>
      {Object.entries(d).map(([s, p]) => (
        <path key={s} d={p} fill={ROJO} opacity={SEG[n].includes(s) ? 1 : 0.12} />
      ))}
    </g>
  );
};
const Contador: React.FC<{ t: number }> = ({ t }) => {
  const queda = Math.max(0, T.respuesta - Math.max(t, T.crono));
  const n = Math.ceil(queda - 1e-4);
  const desde = n - queda; // segundos desde que cambió la cifra
  const late = t >= T.crono && n <= 3 && n > 0 ? Math.exp(-desde * 6) : 0; // late en los tres últimos segundos
  const cifras = [0, 0, Math.floor(n / 10), n % 10];
  return (
    <svg data-capa="contador" width={256} height={88} viewBox="0 0 256 88" style={{ position: "absolute", left: X0 + ANCHO - 256, top: 265, overflow: "visible", transform: `scale(${1 + 0.13 * late})`, transformOrigin: "100% 60%" }}>
      <rect x={1} y={1} width={254} height={86} fill="rgba(0,0,0,.85)" stroke={late > 0.05 ? ROJO : "rgba(255,255,255,.42)"} strokeWidth={2} />
      <g transform="translate(24 11) skewX(-5)">
        {cifras.map((c, i) => (
          <Digito key={i} n={c} x={[0, 52, 123, 175][i]} />
        ))}
        <rect x={104} y={17} width={10} height={10} fill={ROJO} />
        <rect x={102} y={41} width={10} height={10} fill={ROJO} />
      </g>
    </svg>
  );
};

// ---------- el cursor que duda ----------
// [parte del tramo, opción]: pasa por todas y cada vez más deprisa; con el mensaje del jefe se queda clavado
const DUDA: [number, number][] = [[0, 0], [0.1, 1], [0.19, 2], [0.27, 3], [0.35, 1], [0.41, 0], [0.56, 2], [0.62, 3], [0.68, 1], [0.73, 0], [0.78, 2], [0.82, 1], [0.855, 3], [0.885, 0], [0.912, 2], [0.936, 1], [0.956, 3], [0.974, 0], [0.988, 1]];
const elegida = (t: number) => {
  if (t < T.crono) return -1;
  if (t >= T.respuesta) return BUENA;
  const jefe = t >= T.jefe && t < T.jefe + 0.9 ? T.jefe : t; // miras el móvil: el cursor no se mueve
  const u = (jefe - T.crono) / (T.respuesta - T.crono);
  return DUDA.filter(([a]) => a <= u).pop()![1];
};

export const Opciones: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.opciones || t >= T.panel) return null;
  const resuelto = t >= T.respuesta;
  const cur = elegida(t);
  const paso = (T.crono - T.opciones - 0.35) / OPCIONES.length; // de una en una hasta que arranca el contador
  // las malas y la cabecera se van antes de explica1; la D sube y se queda clavada hasta el panel
  const seVan = 1 - k(t, T.explica1 - 0.5, T.explica1 - 0.3);
  const sube = k(t, T.explica1 - 0.4, T.explica1 - 0.06);
  const fin = 1 - k(t, T.panel - 0.25, T.panel - F);
  const resta = Math.max(0, (T.respuesta - Math.max(t, T.crono)) / (T.respuesta - T.crono));
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", ...MARCO, boxSizing: "border-box", background: "rgba(5,7,12,.60)", backdropFilter: "blur(9px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: Math.min(k(t, T.opciones, T.opciones + 0.1), seVan) }} />
      <div style={{ opacity: Math.min(k(t, T.opciones, T.opciones + 0.1), seVan) }}>
        <Linea capa="pregunta" x={X0} y={325} tam={41} fuente={SANS} peso={700} estilo={{ letterSpacing: "0.04em" }}>
          ¿QUÉ HACES?
        </Linea>
        <Contador t={t} />
        {/* línea de tiempo que se consume */}
        <div style={{ position: "absolute", left: X0, top: 366, width: ANCHO, height: 4, background: "rgba(0,0,0,.6)" }} />
        <div style={{ position: "absolute", left: X0, top: 366, width: ANCHO * resta, height: 4, background: BLANCO }} />
      </div>
      {OPCIONES.map(([letra, lineas], i) => {
        const a = T.opciones + 0.12 + i * paso;
        if (t < a) return null;
        const buena = i === BUENA;
        const o = buena ? fin : seVan;
        if (o <= 0) return null;
        const foco = i === cur;
        const n = Math.round((t - T.respuesta) / F);
        const verde = buena && resuelto;
        const lleno = verde && [0, 1, 4, 5].includes(n); // dos destellos en verde macizo y se queda
        const zoom = buena ? 1 + 0.03 * k(t, T.respuesta - F, T.respuesta + 2 * F) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45)) : 1;
        const gris = resuelto && !buena;
        const col = lleno ? "#00140A" : verde ? VERDE : gris ? "#8A8A8A" : BLANCO;
        const borde = verde ? VERDE : gris ? "#4C4C4C" : foco && !resuelto ? BLANCO : "rgba(255,255,255,.42)";
        const letras = Math.floor(((t - a) / 0.2) * lineas.join("").length) + 6; // se escribe en 6 fotogramas
        const y = buena ? Y0 + i * PASO + (Y_CLAVADA - Y0 - i * PASO) * sube : Y0 + i * PASO;
        return (
          <div key={letra} data-capa={`opcion${letra}`} data-caja="1" style={{ position: "absolute", left: X0, top: y, width: ANCHO, height: ALTO, boxSizing: "border-box", border: `2px solid ${borde}`, transform: `scale(${zoom})`, background: lleno ? VERDE : buena && seVan < 1 ? `rgba(0,0,0,${0.3 + 0.55 * (1 - seVan)})` : gris ? "rgba(0,0,0,.18)" : "rgba(0,0,0,.30)", color: col, fontFamily: MONO, fontWeight: 500, fontSize: TAM, lineHeight: `${INTER}px`, opacity: o, whiteSpace: "pre" }}>
            <div style={{ position: "absolute", left: 14, top: 8, fontWeight: 700, padding: "0 6px", ...(foco && !lleno ? { background: verde ? VERDE : BLANCO, color: "#000" } : {}) }}>{`[ ${letra} ]`}</div>
            <div style={{ position: "absolute", left: 156, top: 8 }}>
              {lineas.map((l, j) => (
                <div key={j}>{l.slice(0, Math.max(0, letras - (j ? lineas[0].length : 0)))}</div>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------- explicación, con la letra del título ----------
export const Explica: React.FC<{ t: number }> = ({ t }) => {
  const fin = Math.min(T.explica_fin, T.who_tecleo); // fuera antes de que se escriba en la terminal
  const una = Math.min(k(t, T.explica1, T.explica1 + 0.15), 1 - k(t, T.explica2 - 0.15, T.explica2));
  const dos = Math.min(k(t, T.explica2, T.explica2 + 0.15), 1 - k(t, fin - 0.25, fin));
  const bases = [505, 618];
  return (
    <>
      {una > 0 && <Titulo capa="explica" tam={84} bases={bases} opacidad={una} lineas={["WannaCry ataca", <><Fuerte>Windows</Fuerte>.</>]} />}
      {dos > 0 && <Titulo capa="explica" tam={84} bases={bases} opacidad={dos} lineas={["Tu servidor es", <><Fuerte color={VERDE} rgb="0,255,102">Linux</Fuerte>.</>]} />}
    </>
  );
};
