// Cartón y papeles. Van impresos en la escena: reflejan la luz de la sala, no brillan.
import React from "react";
import { BOLI, C, Mano, Txt } from "./base";

export const ESCRITO = { x: 90, y: 850, w: 1010 }; // «No conforme» en la hoja de despido (escena.py: ESC_)

/** Cara de la caja, 1520 × 960 (0,38 × 0,24 m). de = de quién son las cosas: "TUS", o "MIS" con el TUS tachado */
export const Caja: React.FC<{ de: "TUS" | "MIS" }> = ({ de }) => (
  <svg width={1520} height={960} viewBox="0 0 1520 960">
    <rect width={1520} height={960} fill={C.carton} />
    {/* vetas del cartón ondulado: apenas se notan */}
    {Array.from({ length: 38 }, (_, i) => <rect key={i} x={i * 40} y={0} width={18} height={960} fill={C.cartonOsc} opacity={0.10} />)}
    {/* precinto por la mitad de abajo y dos flechas impresas */}
    <rect x={0} y={880} width={1520} height={80} fill={C.cinta} opacity={0.6} />
    {/* rótulo arriba, en una línea y estirado: la franja de abajo queda libre para el subtítulo del primer plano */}
    {de === "TUS" ? <g transform="translate(0 365) scale(1 1.42)"><Mano txt="TUS COSAS" x={760} y={0} s={262} semilla={3} grueso={15} /></g> : (
      <>
        {/* la suya: el TUS tachado con ganas y, encima, MIS en rojo */}
        <g transform="translate(0 850) scale(1 1.42)"><Mano txt="TUS COSAS" x={760} y={0} s={262} semilla={3} grueso={15} /></g>
        <path d="M70 790 C 220 720, 400 820, 590 680 M80 660 C 260 790, 420 660, 600 790" stroke={C.rojo} strokeWidth={44} strokeLinecap="round" fill="none" />
        <g transform="translate(0 480) rotate(-3 700 0) scale(1 1.2)"><Mano txt="MIS" x={560} y={0} s={430} semilla={5} grueso={26} c={C.rojo} /></g>
      </>
    )}
  </svg>
);

/** Hoja de 1480 × 1040 (A5 apaisado). Letra enorme: se lee de reojo en la cuenta atrás. raya = 0..1, lo que lleva el subrayado rojo */
export const Baja: React.FC<{ raya?: number }> = ({ raya = 0 }) => (
  <svg width={1480} height={1040} viewBox="0 0 1480 1040">
    <rect width={1480} height={1040} fill={C.papel} />
    <Txt x={740} y={380} s={300} w={900} a="middle" ls={-0.03}>BAJA</Txt>
    <Txt x={740} y={600} s={192} w={900} a="middle" ls={-0.035}>VOLUNTARIA</Txt>
    {raya > 0 && <path d="M150 640 C 420 622, 760 660, 1336 628" pathLength={1} strokeDasharray={`${raya} 1`} stroke="#E00B08" strokeWidth={34} fill="none" strokeLinecap="round" />}
    <Txt x={740} y={744} s={84} w={600} a="middle" c="#262A33">Me voy porque quiero.</Txt>
    <Txt x={150} y={930} s={84} w={700}>Firma:</Txt>
    <path d="M470 870 L540 930 M540 870 L470 930" stroke={C.rojo} strokeWidth={18} strokeLinecap="round" />
    <rect x={580} y={932} width={750} height={9} rx={4} fill={C.tinta} />
  </svg>
);

/** La buena: la que tienes que pedir. escrito = 0..1, lo que llevas de «No conforme»; firma = 0..1, la rúbrica. escena.py lleva la punta del boli por el mismo sitio */
export const Despido: React.FC<{ escrito?: number; firma?: number }> = ({ escrito = 1, firma = 1 }) => {
  const f = firma;
  return (
    <svg width={1480} height={1040} viewBox="0 0 1480 1040">
      <rect width={1480} height={1040} fill={C.papel} />
      <Txt x={740} y={210} s={150} w={900} a="middle" ls={-0.035}>CARTA DE DESPIDO</Txt>
      <Txt x={90} y={390} s={80} w={700}>Motivo:</Txt>
      {[["Pide vacaciones", 420, 390], ["Come", 420, 490], ["Porque sí", 720, 490]].map(([s, x, y], i) => (
        <g key={i}><text x={x as number} y={y as number} fontSize={84} fontFamily={BOLI} fontWeight={700} fill={C.azul}>{s}</text>
          <path d={`M${(x as number) - 12} ${(y as number) - 24} h${[600, 240, 400][i]}`} stroke={C.azul} strokeWidth={11} strokeLinecap="round" /></g>
      ))}
      <Txt x={90} y={620} s={80} w={700}>Fecha:</Txt>
      <path d="M400 600 c40 -60 60 40 100 -10 s60 30 110 -20 s70 30 130 -5" stroke={C.azul} strokeWidth={11} fill="none" strokeLinecap="round" />
      <clipPath id="tinta"><rect x={0} y={640} width={ESCRITO.x + ESCRITO.w * escrito} height={400} /></clipPath>
      <text clipPath="url(#tinta)" x={ESCRITO.x} y={ESCRITO.y} fontSize={190} textLength={ESCRITO.w} lengthAdjust="spacingAndGlyphs" fontFamily={BOLI} fontWeight={700} fill={C.azul} stroke={C.azul} strokeWidth={5}>No conforme</text>
      {f > 0 && <path d="M760 960 c60 -110 110 60 160 -40 s90 60 150 -10 s120 20 260 -50" pathLength={1} strokeDasharray={`${f} 1`} stroke={C.azul} strokeWidth={14} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
