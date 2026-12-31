// El sello que cae sobre la A cuando la voz dice «adiós»: rojo, de tampón, torcido. No baja de y 433: ahí empieza la B.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { F, ROJO, SANS, T } from "./letra";

export const Sello: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.sin_paro - F || t >= T.regla) return null;
  const cae = k(t, T.sin_paro - F, T.sin_paro + 2 * F); // tres fotogramas: grande y transparente → en su sitio
  const tiembla = t > T.sin_paro + 2 * F ? 3 * Math.exp(-(t - T.sin_paro) * 9) * Math.sin(t * 90) : 0;
  return (
    <div data-capa="sello" data-caja="1" style={{ position: "absolute", left: 690, top: 345, width: 300, height: 74, boxSizing: "border-box", border: `6px solid ${ROJO}`, borderRadius: 12, background: "rgba(24,2,2,.86)", color: ROJO, fontFamily: SANS, fontWeight: 800, fontSize: 50, lineHeight: "61px", textAlign: "center", letterSpacing: "0.02em", whiteSpace: "nowrap", boxShadow: "0 6px 26px rgba(0,0,0,.55)", opacity: 0.25 + 0.75 * cae, transform: `translate(${tiembla}px, 0) rotate(-4deg) scale(${1.1 - 0.1 * cae})`, transformOrigin: "50% 100%" }}>
      SIN PARO
    </div>
  );
};
