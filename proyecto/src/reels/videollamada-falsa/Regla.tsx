// La regla para guardar: marco oscuro en el centro, encima del móvil desenfocado. Entra entera de golpe y no se mueve hasta «contesta».
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, F, Linea, ORO, SANS, T } from "./letra";

const MARCO = { left: 40, top: 330, width: 1000, height: 560 };
const LINEAS: [string, number, number, string][] = [
  ["¿Prisa y dinero?", 456, 104, ORO],
  ["Cuelga y llama tú", 586, 98, BLANCO],
  ["al número de siempre,", 706, 84, BLANCO],
  ["no al que te den.", 822, 84, BLANCO],
];
/** 0 → 1 → 0: cuánto está puesta. También manda en lo que se apaga y se desenfoca la imagen de detrás */
export const puesta = (t: number) => (t < T.regla - F || t >= T.contesta + 4 * F ? 0 : k(t, T.regla - F, T.regla + 5 * F) * (1 - k(t, T.contesta - F, T.contesta + 4 * F)));

export const Regla: React.FC<{ t: number }> = ({ t }) => {
  const o = puesta(t);
  if (o <= 0) return null;
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", ...MARCO, boxSizing: "border-box", background: "rgba(5,7,12,.86)", border: "2px solid rgba(255,255,255,.28)", opacity: o }} />
      {LINEAS.map(([txt, y, tam, color], i) => (
        <Linea key={txt} capa={`regla${i + 1}`} y={y} tam={tam} fuente={SANS} peso={800} color={color} opacidad={o} estilo={{ letterSpacing: "-.02em" }}>{txt}</Linea>
      ))}
    </>
  );
};
