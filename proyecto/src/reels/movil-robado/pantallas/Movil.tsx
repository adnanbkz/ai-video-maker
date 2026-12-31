// Tu móvil (900×1800), debajo de la pata del gato: M1 bloqueado (`destapa`) y M2 con el mensaje de tu ex encima (`ex_escribe`).
// Se ve a ×0,42 y en escorzo: el mensaje, a 190 px. La pata tapa la esquina de arriba a la derecha: ahí no va nada.
import React from "react";
import { useCurrentFrame } from "remotion";
import { En, fr, lim, planta, RANGO, Tx } from "./base";

const W = 900, H = 1800, C = W / 2;
const ROSA = "#F0145A";

const Corazon: React.FC<{ x: number; y: number; z: number; color?: string }> = ({ x, y, z, color = ROSA }) => (
  <path transform={`translate(${x} ${y}) scale(${z})`} d="M0 42C-60 0-50-48-22-48C-8-48 0-36 0-28C0-36 8-48 22-48C50-48 60 0 0 42z" fill={color} />
);
const Candado: React.FC<{ x: number; y: number; z: number; color: string }> = ({ x, y, z, color }) => (
  <g transform={`translate(${x} ${y}) scale(${z})`}>
    <path d="M-30-6V-34a30 30 0 0 1 60 0V-6" fill="none" stroke={color} strokeWidth={15} />
    <rect x={-46} y={-10} width={92} height={72} rx={12} fill={color} />
    <rect x={-7} y={14} width={14} height={26} rx={6} fill="#1A0A24" />
  </g>
);

export const Movil: React.FC = () => {
  const f = useCurrentFrame() + RANGO.movil[0];
  const n = f - fr("ex_escribe");
  const z = planta(n, 4);
  const con = n >= 0 ? lim((n + 1) / 4) : 0;
  const late = 1 + 0.10 * Math.exp(-(((n % 26) + 26) % 26) / 5);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="fondo" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#2A1650" />
          <stop offset="0.55" stopColor="#4A1450" />
          <stop offset="1" stopColor="#1A0A24" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#fondo)" />
      {/* M1: bloqueado. Con el mensaje, sube la hora y el candado se queda abajo */}
      <g opacity={1 - con}>
        <Candado x={C} y={760} z={3.6} color="#fff" />
        <Tx x={C} y={1250} tam={250} peso={800} a="middle">02:16</Tx>
        <Tx x={C} y={1420} tam={124} peso={900} a="middle" color="#FFD9E6" max={780}>BLOQUEADO</Tx>
      </g>
      {n >= 0 && (
        <g>
          <Tx x={62} y={470} tam={124} peso={800} o={con}>02:16</Tx>
          <En x={C} y={960} z={Math.max(0.01, z)}>
            <rect x={34} y={560} width={W - 68} height={820} rx={78} fill="#fff" />
            <circle cx={196} cy={738} r={106} fill="#FFD0DE" />
            <Corazon x={196} y={748} z={1.62 * late} />
            <Tx x={344} y={796} tam={168} peso={900} color={ROSA} ls={-0.02} max={490}>TU EX</Tx>
            <Tx x={94} y={1062} tam={214} peso={900} color="#160A1E" ls={-0.045} max={712}>¿Y ese</Tx>
            <Tx x={94} y={1284} tam={214} peso={900} color="#160A1E" ls={-0.045} max={712}>corazón?</Tx>
          </En>
          <g opacity={con}>
            <Candado x={130} y={1566} z={0.95} color="#FFD9E6" />
            <Tx x={206} y={1604} tam={100} peso={900} color="#FFD9E6" ls={-0.01} max={630}>BLOQUEADO</Tx>
          </g>
        </g>
      )}
    </svg>
  );
};
