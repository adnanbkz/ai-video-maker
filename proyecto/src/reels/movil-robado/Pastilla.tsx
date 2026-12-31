// La opción de broma, que era verdad: «[ B ] Mirar en la cama · También valía», en dorado, mientras se ve al gato con el móvil. Se va en «gato».
import React from "react";
import { Easing } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { F, MONO, ORO, SANS, T } from "./letra";

export const Pastilla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.pastilla || t >= T.pastilla_fin) return null;
  const n = Math.round((t - T.pastilla) / F);
  const lleno = [0, 1, 4, 5].includes(n); // los dos destellos de la respuesta buena, aquí en dorado
  const z = 1.03 - 0.03 * k(t, T.pastilla - F, T.pastilla + 0.16, Easing.out(Easing.cubic));
  const sello = k(t, T.pastilla + 0.42, T.pastilla + 0.54);
  const o = 1 - k(t, T.pastilla_fin - 0.12, T.pastilla_fin);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div data-capa="pastilla" data-caja="1" style={{ position: "absolute", left: 66, top: 252, width: 944, height: 90, boxSizing: "border-box", border: `4px solid ${ORO}`, background: lleno ? ORO : "rgba(5,7,12,.78)", color: lleno ? "#1B1400" : ORO, fontFamily: MONO, fontWeight: 700, fontSize: 52, lineHeight: "82px", whiteSpace: "pre", transform: `scale(${z})`, boxShadow: "0 0 34px rgba(247,224,75,.35)" }}>
        <span style={{ position: "absolute", left: 14, top: 0 }}>[ B ]</span>
        <span style={{ position: "absolute", left: 206, top: 0 }}>Mirar en la cama</span>
      </div>
      {sello > 0 && (
        <div data-capa="sello" data-caja="1" style={{ position: "absolute", left: 72, top: 362, padding: "0 18px", fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: "72px", border: `5px solid ${ORO}`, color: ORO, background: "rgba(5,7,12,.86)", opacity: sello, transform: `rotate(-3deg) scale(${1.05 - 0.05 * sello})` }}>También valía</div>
      )}
    </div>
  );
};
