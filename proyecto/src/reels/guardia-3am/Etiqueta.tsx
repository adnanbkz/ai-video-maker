// Etiqueta del lateral izquierdo: lugar, cronómetro de la incidencia y servidores caídos. Nunca se mueve de sitio.
import React from "react";
import { Easing, interpolateColors } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { Linea, ORO, SANS, SERIF, SERVIDORES, T } from "./letra";

const X = 66;
const CIFRAS = { fontVariantNumeric: "lining-nums tabular-nums" } as const;

/** Solo el dibujo (se usa también para calibrar contra el original). */
export const EtiquetaBase: React.FC<{ lugar: string; rotulo: string; cifra: React.ReactNode; rotulo2: string; marcador: string; tam?: number; color?: string }> = ({ lugar, rotulo, cifra, rotulo2, marcador, tam = 50, color = ORO }) => {
  const chico = { capa: "etiqueta", x: X, tam: 22, fuente: SANS, peso: 700, estilo: { letterSpacing: "0.145em" } } as const;
  return (
    <>
      <Linea capa="etiqueta" x={X} y={912} tam={41} fuente={SANS} peso={700} estilo={{ letterSpacing: "0.04em" }}>
        {lugar}
      </Linea>
      <Linea {...chico} y={955}>
        {rotulo}
      </Linea>
      <Linea capa="etiqueta" x={X} y={1028} tam={71} fuente={SERIF} peso={700} estilo={CIFRAS}>
        {cifra}
      </Linea>
      <Linea {...chico} y={1074}>
        {rotulo2}
      </Linea>
      <Linea capa="etiqueta" x={X} y={1129 + (tam - 50) * 0.7} tam={tam} fuente={SERIF} peso={tam > 50 ? 700 : 500} color={color} estilo={CIFRAS}>
        {marcador}
      </Linea>
    </>
  );
};

const dos = (n: number) => String(n).padStart(2, "0");
/** segundos → HH:MM:SS */
export const hms = (s: number) => `${dos(Math.floor(s / 3600))}:${dos(Math.floor(s / 60) % 60)}:${dos(Math.floor(s) % 60)}`;

/** Servidores caídos: salta en cada caída de tiempos.json (Adnan: "que se vayan cayendo más"), destello blanco, cada vez mayor y más rojo (claro: el teclado también está rojo); en la respuesta baja a 0. */
const caidos = (t: number) => {
  const antes = SERVIDORES.filter((s) => s.t <= t && s.t < T.respuesta - 1e-6);
  const ult = antes[antes.length - 1] ?? SERVIDORES[0];
  const baja = k(t, T.respuesta, T.respuesta + 0.5, Easing.out(Easing.quad));
  const golpe = t < T.respuesta && antes.length > 1 ? Math.exp(-(t - ult.t) * 11) : 0;
  const grave = k(ult.n, 40, 212) * (1 - baja);
  return { n: Math.round(ult.n * (1 - baja)), tam: 50 + 26 * grave + 10 * golpe, color: interpolateColors(golpe, [0, 1], [interpolateColors(grave, [0, 1], [ORO, "#FF6A45"]), "#FFFFFF"]) };
};

/** momento en que la cámara llega a las gafas y la etiqueta deja sitio */
export const GAFAS = T.zoom_gafas + 0.8;

export const Etiqueta: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - k(t, GAFAS - 0.2, GAFAS); // en el plano de las gafas se quita: el chiste son las dos calaveras
  if (o <= 0) return null;
  const segundo = Math.floor(Math.min(t, T.congela) - T.alarma + 1e-6);
  const { n, tam, color } = caidos(t);
  return <div style={{ opacity: o }}><EtiquetaBase lugar={t < T.corte_jose ? "MADRID" : "CASA DE JOSÉ"} rotulo="TIEMPO DESDE LA INCIDENCIA" cifra={hms(segundo)} rotulo2="SERVIDORES CAÍDOS" marcador={String(n)} tam={tam} color={color} /></div>;
};
