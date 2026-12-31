// "¿Qué haces?": cuatro opciones cortas, de una línea, cuenta atrás de 5 s y respuesta en verde. Copiado de factura-aws-b, con la fila de 78 px del guion.
// Al decir «no sirve», un sello de caucho cae sobre la A. En T.regla se van A, B y C, la D sube a cabecera y debajo sale la regla, quieta hasta el corte.
import React from "react";
import { Easing } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, DUDA, F, Linea, MONO, ROJO, SANS, T, VERDE } from "./letra";

const OPCIONES: [string, string[]][] = [
  ["A", ["Apagar el móvil"]], // la tentadora
  ["B", ["Fingir tu muerte"]],
  ["C", ["Decirle: «No soy yo»"]],
  ["D", ["Cerrarlo desde el móvil"]], // la buena
];
const BUENA = 3;
const X0 = 66, ANCHO = 944; // 66 (como la etiqueta) → 1010
const TAM = 50, INTER = 60, HUECO = 9; // la más larga, «Cerrarlo desde el móvil», llega a x 966
const altos = OPCIONES.map(([, l]) => l.length * INTER + 20);
const Y0 = 356; // la última acaba en y 703; el móvil empieza en 742
const arriba = altos.map((_, i) => Y0 + altos.slice(0, i).reduce((s, a) => s + a + HUECO, 0));
// marco semitransparente detrás de todo el bloque (Adnan, 2026-12-27): la escena se adivina y el texto se lee
const MARCO = { left: 40, top: 236, width: 996, height: 482 }; // hasta 718: no pisa el móvil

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
    <svg data-capa="contador" width={232} height={80} viewBox="0 0 256 88" style={{ position: "absolute", left: X0 + ANCHO - 232, top: 251, overflow: "visible", transform: `scale(${1 + 0.13 * late})`, transformOrigin: "100% 0%" }}>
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
// pasa por todas y cada vez más deprisa (tiempos.json, que también lo usan las manos de la escena)
const elegida = (t: number) => (t < T.crono ? -1 : t >= T.respuesta ? BUENA : OPCIONES.findIndex(([l]) => l === DUDA.filter(([a]) => a <= t + 1e-6).pop()?.[1]));

/** Sello de caucho torcido sobre el final de la A: cae algo más grande y se clava. Crece hacia la izquierda: por la derecha se saldría de la zona segura. */
const Sello: React.FC<{ t: number }> = ({ t }) => {
  const p = k(t, T.sello, T.sello + 0.1, Easing.in(Easing.quad));
  if (p <= 0) return null;
  const bote = t > T.sello + 0.1 ? -Math.sin((t - T.sello - 0.1) * 40) * 0.035 * Math.exp(-(t - T.sello - 0.1) * 14) : 0;
  return (
    <div style={{ position: "absolute", left: 612, top: arriba[0] + 8, width: 386, height: 64, transform: "rotate(-2.2deg)" }}>
      <div data-capa="sello" data-caja="1" style={{ width: "100%", height: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${ROJO}`, borderRadius: 10, outline: `2px solid ${ROJO}`, outlineOffset: -11, background: "rgba(28,3,3,.94)", color: "#FF5A4C", fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: "-0.01em", whiteSpace: "nowrap", opacity: Math.min(1, p * 2), transform: `scale(${1.16 - 0.16 * p + bote})`, transformOrigin: "100% 50%", boxShadow: "0 6px 26px rgba(0,0,0,.6)" }}>
        Él sigue dentro
      </div>
    </div>
  );
};

// ---------- la regla para guardar ----------
// WhatsApp, ayuda oficial (leída el 29-12-2026): enlaces en descripcion.md. En fuerte, lo que hay que buscar en el móvil
const SUAVE = "rgba(255,255,255,.74)";
const REGLA: React.ReactNode[] = [
  <>iPhone: Ajustes o tu foto</>,
  <>Android: los tres puntos</>,
  <><b>Dispositivos vinculados</b> &gt; <b>Cerrar sesión</b></>,
  <>Borra lo enviado: tienes <b>2 días</b></>,
];
const Regla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.regla || t >= T.corte_jose - F / 2) return null;
  const s = k(t, T.regla, T.regla + 0.2, Easing.out(Easing.cubic)), o = k(t, T.regla + 0.1, T.regla + 0.2);
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", ...MARCO, boxSizing: "border-box", background: "rgba(5,7,12,.74)", backdropFilter: "blur(12px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)" }} />
      <div data-capa="opcionD" data-caja="1" style={{ position: "absolute", left: X0, top: arriba[3] + (258 - arriba[3]) * s, width: ANCHO, height: 80, boxSizing: "border-box", border: `2px solid ${VERDE}`, background: "rgba(0,0,0,.30)", color: VERDE, fontFamily: MONO, fontWeight: 700, fontSize: TAM, lineHeight: `${INTER}px`, whiteSpace: "pre" }}>
        <div style={{ position: "absolute", left: 16, top: 8, padding: "0 6px", background: VERDE, color: "#000" }}>[ D ]</div>
        <div style={{ position: "absolute", left: 214, top: 8 }}>{OPCIONES[3][1][0]}</div>
      </div>
      {REGLA.map((l, i) => (
        <Linea key={i} capa="regla" x={X0 + 4} y={415 + i * 86} tam={45} fuente={SANS} peso={700} color={SUAVE} opacidad={o} estilo={{ letterSpacing: "-0.012em" }}>
          <span className="rg">{l}</span>
        </Linea>
      ))}
      <style>{`.rg b{color:#fff;font-weight:800}`}</style>
    </>
  );
};

/** golpe: lo que crecen las opciones en la respuesta. Hacia abajo y sin el marco: por arriba se saldrían de la zona segura, y el marco pisaría la etiqueta. */
export const Opciones: React.FC<{ t: number; golpe?: number }> = ({ t, golpe = 1 }) => {
  if (t >= T.regla) return <Regla t={t} />;
  if (t < T.opciones) return null;
  const resuelto = t >= T.respuesta;
  const cur = elegida(t);
  const paso = 0.1; // las cuatro, una detrás de otra, en medio segundo: el contador arranca con todas ya leídas
  // la salida va pieza a pieza: con opacidad en el conjunto se pierde de golpe el desenfoque del marco
  const entra = k(t, T.opciones - F, T.opciones + F); // sin fundido al irse: se van con el cambio de pantalla, y así no asoma la de antes
  const resta = Math.max(0, (T.respuesta - Math.max(t, T.crono)) / (T.respuesta - T.crono));
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", ...MARCO, boxSizing: "border-box", background: "rgba(5,7,12,.62)", backdropFilter: "blur(9px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: entra }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${golpe})`, transformOrigin: "538px 251px" }}>
        <div style={{ opacity: entra }}>
          <Linea capa="pregunta" x={X0} y={319} tam={60} fuente={SANS} peso={800} estilo={{ letterSpacing: "0.02em" }}>
            ¿QUÉ HACES?
          </Linea>
          <Contador t={t} />
          <div style={{ position: "absolute", left: X0, top: 344, width: ANCHO, height: 5, background: "rgba(0,0,0,.6)" }} />
          <div style={{ position: "absolute", left: X0, top: 344, width: ANCHO * resta, height: 5, background: BLANCO }} />
        </div>
        {OPCIONES.map(([letra, lineas], i) => {
          const a = T.opciones + 0.12 + i * paso;
          if (t < a) return null;
          const buena = i === BUENA;
          const foco = i === cur;
          const n = Math.round((t - T.respuesta) / F);
          const verde = buena && resuelto;
          const lleno = verde && [0, 1, 4, 5].includes(n); // dos destellos en verde macizo y se queda
          const zoom = buena ? 1 + 0.03 * k(t, T.respuesta - F, T.respuesta + 2 * F) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45)) : 1;
          const gris = resuelto && !buena;
          const col = lleno ? "#00140A" : verde ? VERDE : gris ? "#8A8A8A" : BLANCO;
          const borde = verde ? VERDE : gris ? "#4C4C4C" : foco && !resuelto ? BLANCO : "rgba(255,255,255,.42)";
          const letras = Math.floor(((t - a) / 0.2) * lineas.join("").length) + 6; // se escribe en 6 fotogramas
          const antes = lineas.map((_, j) => lineas.slice(0, j).join("").length);
          return (
            <div key={letra} data-capa={`opcion${letra}`} data-caja="1" style={{ position: "absolute", left: X0, top: arriba[i], width: ANCHO, height: altos[i], boxSizing: "border-box", border: `2px solid ${borde}`, transform: `scale(${zoom})`, background: lleno ? VERDE : gris ? "rgba(0,0,0,.18)" : "rgba(0,0,0,.30)", color: col, fontFamily: MONO, fontWeight: 700, fontSize: TAM, lineHeight: `${INTER}px`, whiteSpace: "pre" }}>
              <div style={{ position: "absolute", left: 16, top: 8, fontWeight: 700, padding: "0 6px", ...(foco && !lleno ? { background: verde ? VERDE : BLANCO, color: "#000" } : {}) }}>{`[ ${letra} ]`}</div>
              <div style={{ position: "absolute", left: 214, top: 8 }}>
                {lineas.map((l, j) => (
                  <div key={j} style={{ position: "relative", width: "fit-content" }}>
                    {l.slice(0, Math.max(0, letras - antes[j]))}
                    {gris && t > T.respuesta + 0.1 * (j + 1) && <div style={{ position: "absolute", left: -6, top: 31, width: `calc(${100 * k(t, T.respuesta + 0.1 + 0.1 * j, T.respuesta + 0.35 + 0.1 * j)}% + 12px)`, height: 4, background: "#9A9A9A" }} />}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <Sello t={t} />
      </div>
    </>
  );
};
