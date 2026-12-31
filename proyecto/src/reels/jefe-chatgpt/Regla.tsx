// Lo que se guarda: cuatro pasos quietos en el mismo marco que las opciones, mientras la voz los dice y tu mano escribe «No conforme».
// Fuentes: guion n05 (Estatuto de los Trabajadores, arts. 55 y 59.3, y las guías citadas en descripcion.md).
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { Linea, ORO, SANS, T } from "./letra";

const PASOS = ["«Baja voluntaria»: no firmes", "Pide la carta con el motivo", "Firma «no conforme» y la fecha", "20 días hábiles para reclamar"];
const X = 66, TAM = 46, BASE = 400, PASO = 82;
// segundo en que la voz dice cada paso: su número da un golpecito, sin moverse el texto
const TOCA = [T.regla + 0.1, T.regla + 0.35, T.escribe, T.rubrica + 0.2];

export const Regla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.regla || t >= T.regla_fin) return null;
  const sale = 1 - k(t, T.regla_fin - 0.12, T.regla_fin);
  return (
    <>
      <div data-capa="marco" style={{ position: "absolute", left: 40, top: 236, width: 1000, height: 448, boxSizing: "border-box", background: "rgba(5,7,12,.70)", backdropFilter: "blur(9px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)", opacity: sale }} />
      <Linea capa="regla" x={X} y={312} tam={50} fuente={SANS} peso={800} color={ORO} opacidad={sale} estilo={{ letterSpacing: "0.02em" }}>
        SI TE ECHAN DEL TRABAJO
      </Linea>
      {PASOS.map((p, i) => {
        const g = 1 + 0.35 * k(t, TOCA[i] - 0.05, TOCA[i] + 0.05) * (1 - k(t, TOCA[i] + 0.05, TOCA[i] + 0.4));
        return (
          <React.Fragment key={p}>
            <Linea capa="regla" x={X} y={BASE + i * PASO} tam={TAM + 6} fuente={SANS} peso={800} color={ORO} opacidad={sale} estilo={{ transform: `scale(${g})`, transformOrigin: "50% 60%" }}>{i + 1}</Linea>
            <Linea capa="regla" x={X + 58} y={BASE + i * PASO - 2} tam={TAM} fuente={SANS} peso={700} opacidad={sale}>{p}</Linea>
          </React.Fragment>
        );
      })}
    </>
  );
};
