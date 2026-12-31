// La regla para guardar: mismo marco que las opciones, con el portátil desenfocado y el bulto de la mantita debajo. Entra entera en 0,4 s y no se mueve hasta que vibra la mantita.
import React from "react";
import { Easing } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, F, Linea, ORO, SANS, T } from "./letra";

const X0 = 72, X1 = 140; // el número y su texto
const MARCO = { left: 40, top: 250, width: 996, height: 470 };
const LINEAS: [string, string, string, number][] = [
  ["1", "Bloquéalo: ", "android.com/lock", 420],
  ["", "iPhone: ", "icloud.com/find", 496],
  ["2", "Llama al banco y a la operadora", "", 588],
  ["3", "Y después, denuncia", "", 674],
];

const ENTRA = T.lista + 0.12; // cuando el portátil ya ha bajado: antes, su texto se leía a través del marco

export const Lista: React.FC<{ t: number }> = ({ t }) => {
  if (t < ENTRA - 1e-6 || t >= T.vibra) return null;
  const o = k(t, ENTRA - F, ENTRA + 0.2) * (1 - k(t, T.vibra - 3 * F, T.vibra));
  const y = 14 * (1 - k(t, ENTRA - F, ENTRA + 0.36, Easing.out(Easing.cubic))); // sube 14 px y se queda quieta
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px)` }}>
      <div data-capa="marco" style={{ position: "absolute", ...MARCO, boxSizing: "border-box", background: "rgba(5,7,12,.74)", backdropFilter: "blur(9px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: o }} />
      <Linea capa="lista0" x={X0} y={330} tam={48} fuente={SANS} peso={800} color={ORO} opacidad={o} estilo={{ letterSpacing: "0.03em" }}>SI TE ROBAN EL MÓVIL</Linea>
      {LINEAS.map(([n, txt, web, yb], i) => (
        <React.Fragment key={i}>
          {n && <Linea capa={`lista${i + 1}n`} x={X0} y={yb} tam={52} fuente={SANS} peso={800} color={ORO} opacidad={o}>{n}</Linea>}
          <Linea capa={`lista${i + 1}`} x={X1} y={yb} tam={52} fuente={SANS} peso={700} color={web ? "#C9D2DF" : BLANCO} opacidad={o}>
            {txt}
            {web && <span style={{ color: BLANCO, fontWeight: 800 }}>{web}</span>}
          </Linea>
        </React.Fragment>
      ))}
    </div>
  );
};
