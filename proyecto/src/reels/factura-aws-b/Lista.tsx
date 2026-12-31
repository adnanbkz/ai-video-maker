// Lo que se guarda: tres pasos quietos, encima del teclado, mientras la voz dice los dos primeros y la pantalla los enseña.
// Son los de la ayuda oficial de AWS, en ese orden: https://repost.aws/knowledge-center/potential-account-compromise
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { Linea, ORO, SANS, T } from "./letra";

const PASOS = ["Anula la clave", "Apaga lo que no sea tuyo", "Escribe a soporte"];
const Y = 1084, X = 66;

export const Lista: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.lista || t >= T.lista_fin) return null;
  const o = k(t, T.lista, T.lista + 0.1) * (1 - k(t, T.lista_fin - 0.1, T.lista_fin));
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", left: 40, top: Y, width: 996, height: 350, boxSizing: "border-box", background: "rgba(5,7,12,.74)", backdropFilter: "blur(12px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: o }} />
      <Linea capa="lista" x={X} y={Y + 62} tam={40} fuente={SANS} peso={800} color={ORO} opacidad={o} estilo={{ letterSpacing: "0.06em" }}>
        SI TE PASA
      </Linea>
      {PASOS.map((p, i) => (
        <React.Fragment key={p}>
          <Linea capa="lista" x={X} y={Y + 146 + i * 82} tam={60} fuente={SANS} peso={800} color={ORO} opacidad={o}>
            {i + 1}
          </Linea>
          <Linea capa="lista" x={X + 66} y={Y + 146 + i * 82} tam={60} fuente={SANS} peso={700} opacidad={o}>
            {p}
          </Linea>
        </React.Fragment>
      ))}
    </>
  );
};
