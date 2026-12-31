// Lo que se guarda: cuatro líneas quietas, de regla a ding, en el mismo marco que las opciones.
// La primera es de Bizum (para recibir nunca piden aprobación) y la segunda, de INCIBE y del Banco de España: los enlaces, en el guion.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { Linea, ORO, SANS, T } from "./letra";

const LINEAS: [string, string][] = [["¿TE PIDE ACEPTAR?", "Pagas tú. ¿No lo debes? Recházalo."], ["¿DINERO DE UN DESCONOCIDO?", "No lo toques. Llama a tu banco."]];
export const Regla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.regla || t >= T.ding) return null;
  const o = k(t, T.regla, T.regla + 0.1) * (1 - k(t, T.ding - 0.1, T.ding));
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", left: 40, top: 236, width: 996, height: 504, boxSizing: "border-box", background: "rgba(5,7,12,.74)", backdropFilter: "blur(12px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: o }} />
      {LINEAS.map(([p, r], i) => (
        <React.Fragment key={p}>
          <Linea capa="regla" x={74} y={338 + i * 230} tam={48} fuente={SANS} peso={800} color={ORO} opacidad={o} estilo={{ letterSpacing: "0.02em" }}>{p}</Linea>
          <Linea capa="regla" x={74} y={420 + i * 230} tam={52} fuente={SANS} peso={700} opacidad={o}>{r}</Linea>
        </React.Fragment>
      ))}
    </>
  );
};
