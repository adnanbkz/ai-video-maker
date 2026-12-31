// La pantalla del portátil con corbata, 1920 × 1080. Nunca deja de sonreír; parpadea cada 2 s.
// P1: solo la cara (mientras está el título) · P2: con su nombre y «¡Gran idea, jefe!» · P3: el banco, 45 puestos que se vuelven máquinas ·
// P4: un mes después, PERDÓN y vuelven las personas. En P3 y P4 no pone ChatGPT: aquello era un robot de voz y no consta qué IA llevaba.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { azar, C, FPS, INTER, T } from "./base";

const suave = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const pasa = (x: number) => { const k = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.4 * k ** 3 + 1.4 * k * k; }; // llega, se pasa un poco y vuelve

const Cara: React.FC<{ t: number; x: number; y: number; k: number }> = ({ t, x, y, k }) => {
  const p = t % 2, abre = p > 1.84 ? Math.abs(1 - (p - 1.84) / 0.08) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 300} cy={-130} rx={92} ry={Math.max(10, 128 * abre)} fill={C.turquesa} />)}
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 300 + 30} cy={-175} rx={24} ry={Math.max(0, 32 * abre)} fill="#EFFFFD" />)}
      <path d="M-330 130 C -200 400, 200 400, 330 130 Z" fill={C.turquesa} stroke={C.turquesa} strokeWidth={36} strokeLinejoin="round" />
    </g>
  );
};

// ---------- los 45: persona ↔ máquina ----------
const ROPA = ["#E0A03A", "#D96B4E", "#7FA7D9", "#C7C2B4", "#8FBF7A", "#B98CC9"], PIEL = ["#F0CBB0", "#D9A583", "#B98460", "#E7BE9F"], PELO = ["#3A241A", "#17120F", "#8A5A2C", "#6B3A22", "#A7A29A"];
const Persona: React.FC<{ n: number }> = ({ n }) => (
  <g>
    <path d="M-44 50 V22 Q-44 -2 -18 -2 H18 Q44 -2 44 22 V50 Z" fill={ROPA[Math.floor(azar(n) * 6)]} />
    <rect x={-25} y={-54} width={50} height={52} rx={11} fill={PIEL[Math.floor(azar(n + 90) * 4)]} />
    <path d="M-28 -34 V-50 Q-28 -64 -14 -64 H14 Q28 -64 28 -50 V-34 Q18 -46 0 -46 Q-18 -46 -28 -34 Z" fill={PELO[Math.floor(azar(n + 200) * 5)]} />
    {[-1, 1].map((s) => <rect key={s} x={s * 11 - 4} y={-34} width={8} height={11} rx={2} fill="#1A120E" />)}
  </g>
);
const Maquina: React.FC = () => (
  <g>
    <rect x={-46} y={-56} width={92} height={106} rx={16} fill="#0A2027" stroke={C.turquesa} strokeWidth={7} />
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 19} cy={-18} rx={8} ry={12} fill={C.turquesa} />)}
    <path d="M-22 10 C -14 32, 14 32, 22 10 Z" fill={C.turquesa} />
  </g>
);

const Banco: React.FC<{ t: number }> = ({ t }) => {
  const p4 = t >= T.perdon - 1e-3, sube = suave((t - T.pidio + 0.1) / 0.22);
  return (
    <>
      {!p4 ? (
        <>
          <text x={960} y={150} fontSize={106} fontWeight={900} fontFamily={INTER} fill="#F7E04B" textAnchor="middle" letterSpacing="0.05em">PASÓ DE VERDAD</text>
          <text x={960} y={282} fontSize={112} fontWeight={800} fontFamily={INTER} fill="#FFFFFF" textAnchor="middle" letterSpacing="0.01em">AUSTRALIA, 2025</text>
          <text x={960} y={1032} fontSize={112} fontWeight={800} fontFamily={INTER} fill="#FFFFFF" textAnchor="middle" letterSpacing="-0.02em" opacity={suave((t - T.cambia + 0.1) / 0.15)}>45 puestos → una IA</text>
        </>
      ) : (
        <>
          <text x={960} y={150} fontSize={106} fontWeight={900} fontFamily={INTER} fill="#F7E04B" textAnchor="middle" letterSpacing="0.05em">UN MES DESPUÉS</text>
          {t >= T.pidio - 1e-3 && <text x={960} y={505} fontSize={350} fontWeight={900} fontFamily={INTER} fill="#FFFFFF" textAnchor="middle" letterSpacing="-0.02em" transform={`translate(960 400) scale(${pasa((t - T.pidio + 1 / FPS) / 0.2)}) translate(-960 -400)`}>PERDÓN</text>}
          <text x={960} y={1036} fontSize={100} fontWeight={800} fontFamily={INTER} fill="#FFFFFF" textAnchor="middle" letterSpacing="-0.02em" opacity={suave((t - T.pidio) / 0.15)}>Los 45 puestos se quedan</text>
        </>
      )}
      {Array.from({ length: 45 }, (_, n) => {
        const c = n % 9, f = Math.floor(n / 9);
        // 9 × 5; al pedir perdón se aprietan en 15 × 3 y dejan sitio a la palabra
        const x0 = 960 + (c - 4) * 192, y0 = 384 + f * 113, x1 = 960 + ((n % 15) - 7) * 122, y1 = 636 + Math.floor(n / 15) * 113; // con aire hasta la frase de abajo: la última fila la pisaba
        const x = x0 + (x1 - x0) * sube, y = y0 + (y1 - y0) * sube;
        const va = T.cambia + ((T.cambia_fin - T.cambia - 0.15) * (f * 9 + c)) / 45; // de fila en fila
        const vu = T.perdon + 0.1 + ((T.pidio - T.perdon - 0.35) * (f * 9 + c)) / 45;
        const g = p4 ? (t - vu) / 0.16 : (t - va) / 0.16; // media vuelta
        const ancho = g > 0 && g < 1 ? Math.max(0.04, Math.abs(Math.cos(Math.PI * g))) : 1;
        const maquina = p4 ? g < 0.5 : g >= 0.5;
        return <g key={n} transform={`translate(${x} ${y}) scale(${ancho * 0.88} 0.88)`}>{maquina ? <Maquina /> : <Persona n={n} />}</g>;
      })}
    </>
  );
};

export const Portatil: React.FC = () => {
  const t = useCurrentFrame() / FPS, p2 = t >= T.gran_idea - 1e-3, p3 = t >= T.banco - 1e-3;
  // primero encoge la cara, mientras se va el título; luego sale el bocadillo de su pico, hacia arriba: a la vez le tapaba los ojos
  const sale = pasa((t - T.gran_idea + 1 / FPS) / 0.2), k = interpolate(suave((t - T.gran_idea + 0.17) / 0.17), [0, 1], [1.35, 0.64]);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #0E2C36, ${C.noche} 75%)` }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {p3 ? <Banco t={t} /> : !p2 ? <Cara t={t} x={960} y={500 + (170 * (1.35 - k)) / 0.71} k={k} /> : (
          <>
            <Cara t={t} x={960} y={500 + (170 * (1.35 - k)) / 0.71} k={k} />
            <g transform={`translate(960 395) scale(${sale}) translate(-960 -395)`}>
              <rect x={130} y={40} width={1660} height={280} rx={70} fill="#F2FFFD" />
              <path d="M890 310 L960 395 L1030 310 Z" fill="#F2FFFD" />
              <text x={960} y={247} fontSize={192} fontWeight={900} fontFamily={INTER} fill="#08343A" textAnchor="middle" letterSpacing="-0.03em">¡Gran idea, jefe!</text>
            </g>
            <text x={960} y={1040} fontSize={132} fontWeight={800} fontFamily={INTER} fill={C.turquesa} textAnchor="middle" letterSpacing="-0.02em">ChatGPT</text>
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
