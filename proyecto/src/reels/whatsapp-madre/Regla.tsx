// La regla para guardar: mismo marco que las opciones, encima del móvil. Entra de una vez y no se mueve hasta que mamá descuelga.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, F, Linea, ORO, SANS, T } from "./letra";

const X0 = 66;
const MARCO = { left: 40, top: 250, width: 996, height: 498 }; // el de Opciones.tsx

export const Regla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.regla - 1e-6 || t >= T.descuelga) return null;
  const o = k(t, T.regla - F, T.regla + 3 * F) * (1 - k(t, T.descuelga - 3 * F, T.descuelga)); // solo se funde
  const l = { x: X0, fuente: SANS, peso: 800, opacidad: o } as const;
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", ...MARCO, boxSizing: "border-box", background: "rgba(5,7,12,.72)", backdropFilter: "blur(9px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: o }} />
      <Linea capa="regla1" y={334} tam={44} color={ORO} estilo={{ letterSpacing: "0.03em" }} {...l}>¿TE PIDEN DINERO?</Linea>
      <Linea capa="regla2" y={436} tam={70} {...l}>Llama tú, por teléfono,</Linea>
      <Linea capa="regla3" y={526} tam={70} {...l}>al número que ya tenías.</Linea>
      <div style={{ position: "absolute", left: X0, top: 586, width: 944, height: 3, background: "rgba(255,255,255,.28)", opacity: o }} />
      <Linea capa="regla4" y={680} tam={48} {...l}>
        <span style={{ color: ORO }}>¿Un código de 6 cifras?</span> <span style={{ color: BLANCO }}>Ni a tu madre.</span>
      </Linea>
    </>
  );
};
