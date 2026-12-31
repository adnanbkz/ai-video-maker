// Monitor de José (1920×1080), de corte_jose a congela. En el vídeo mide ×0,25: letra de 150 px o más. No cambia: la gracia está en la montaña de vasos.
import React from "react";
import { Lienzo, Tx } from "./base";

const W = 1920, H = 1080, M = 70, ANCHO = W - 2 * M;
export const Jose: React.FC = () => (
  <Lienzo w={W} h={H} fondo="#0A1A4A">
    <Tx x={W / 2} y={286} tam={262} max={ANCHO} peso={900} a="middle" ls={-0.02} color="#8FE8FF">ME DEBES</Tx>
    <Tx x={W / 2} y={690} tam={420} max={ANCHO} peso={900} a="middle" ls={-0.035}>45 CAFÉS</Tx>
    <rect x={M} y={776} width={ANCHO} height={10} rx={5} fill="#34509A" />
    <Tx x={W / 2} y={1000} tam={236} peso={900} a="middle" ls={-0.02} color="#E8C800">{"54\u00A0€"}</Tx>
  </Lienzo>
);
