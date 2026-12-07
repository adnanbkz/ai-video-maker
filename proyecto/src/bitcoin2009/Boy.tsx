// Personaje de la historia (formato "historia", 2026-11-06): chico cartoon de sudadera, pelo negro de punta.
// Dibujado en SVG y animado por partes (brazos, piernas, ojos, boca) para que sea siempre el mismo en todas las escenas.
// Origen (0,0) = entre los pies. Altura total ≈ 620 unidades a escala 1.
import React from "react";

export type Mood = "neutral" | "sleepy" | "smile" | "laugh" | "shock" | "happy" | "bored" | "think";
export type Pose = "stand" | "walk" | "stretch" | "shrug" | "wave" | "point" | "hug" | "cash" | "arms";

const OL = "#16161C";
const SKIN = "#F5D2B0";
const SKIN_D = "#E2B48C";

export const Boy: React.FC<{
  t: number; // segundos (para ciclos de andar, parpadeo)
  x: number;
  y: number;
  s?: number;
  hoodie?: string;
  hoodieD?: string;
  mood?: Mood;
  pose?: Pose;
  look?: number; // -1..1 dirección de la mirada
  flip?: boolean;
  seed?: number;
  hairStyle?: 0 | 1;
  cropBelow?: number; // para personajes sentados tras una mesa
}> = ({ t, x, y, s = 1, hoodie = "#F6C21C", hoodieD = "#D49A06", mood = "neutral", pose = "stand", look = 0, flip, seed = 0, hairStyle = 0 }) => {
  const walk = pose === "walk";
  const ph = t * 2 * Math.PI * 1.6 + seed;
  const bob = walk ? Math.abs(Math.sin(ph)) * -10 : Math.sin(t * 2.2 + seed) * 3; // respira
  const sway = walk ? Math.sin(ph) * 3 : 0;
  // parpadeo cada ~3 s
  const bt = (t + seed * 0.7) % 3.1;
  const blink = bt < 0.12 ? 1 - Math.abs(bt - 0.06) / 0.06 : 0;

  // brazos: ángulo del brazo (0 = colgando) y del antebrazo
  let aL = 8, aR = -8, fL = 0, fR = 0;
  if (walk) { aL = 10 + Math.sin(ph) * 16; aR = -10 + Math.sin(ph) * 16; fL = -10; fR = 10; }
  if (pose === "stretch") { const k = Math.sin(t * 3) * 6; aL = 160 + k; aR = -160 - k; fL = 10; fR = -10; }
  if (pose === "shrug") { const k = (Math.sin(t * 4) + 1) * 4; aL = 50 + k; aR = -50 - k; fL = -95; fR = 95; }
  if (pose === "wave") { aL = 8; aR = -135; fR = -20 + Math.sin(t * 12) * 22; }
  if (pose === "point") { aL = 8; aR = -95; fR = 0; }
  if (pose === "hug") { aL = 40; aR = -40; fL = -110; fR = 110; }
  if (pose === "cash") { aL = 150 + Math.sin(t * 8) * 8; aR = -150 - Math.sin(t * 8 + 1) * 8; fL = 15; fR = -15; }
  if (pose === "arms") { aL = 30; aR = -30; fL = -60; fR = 60; }
  const legL = walk ? Math.max(0, Math.sin(ph)) * 26 : 0; // rodilla que sube (vista de frente)
  const legR = walk ? Math.max(0, -Math.sin(ph)) * 26 : 0;

  const eyeY = -455;
  const lx = look * 7;
  const eyelid = mood === "sleepy" ? 0.55 : mood === "bored" ? 0.45 : 0;
  const lid = Math.min(1, eyelid + blink);
  const eyeH = mood === "shock" ? 24 : 19;
  const happyEyes = mood === "laugh" || mood === "happy";

  const Arm: React.FC<{ side: 1 | -1; a: number; f: number }> = ({ side, a, f }) => (
    <g transform={`translate(${side * -62} -385) rotate(${a})`}>
      <path d={`M -19 0 L 19 0 L 17 105 L -17 105 Z`} fill={hoodie} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
      <g transform={`translate(0 100) rotate(${f})`}>
        <path d={`M -17 0 L 17 0 L 15 88 L -15 88 Z`} fill={hoodie} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-17} y={78} width={34} height={14} rx={6} fill={hoodieD} stroke={OL} strokeWidth={5} />
        <circle cx={0} cy={108} r={19} fill={SKIN} stroke={OL} strokeWidth={6} />
      </g>
    </g>
  );

  const mouth = () => {
    switch (mood) {
      case "smile":
        return <path d="M -24 -398 Q 0 -380 24 -398" fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />;
      case "happy":
      case "laugh": {
        const o = mood === "laugh" ? 8 + Math.abs(Math.sin(t * 14)) * 8 : 6;
        return <path d={`M -30 -404 Q 0 ${-370 + o} 30 -404 Z`} fill="#7A2230" stroke={OL} strokeWidth={6} strokeLinejoin="round" />;
      }
      case "shock":
        return <ellipse cx={0} cy={-390} rx={14} ry={20} fill="#7A2230" stroke={OL} strokeWidth={6} />;
      case "sleepy": {
        const yawn = (Math.sin(t * 1.6) + 1) / 2;
        return <ellipse cx={0} cy={-392} rx={10 + yawn * 6} ry={6 + yawn * 14} fill="#7A2230" stroke={OL} strokeWidth={6} />;
      }
      case "bored":
        return <path d="M -20 -392 L 20 -395" fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />;
      case "think":
        return <path d="M -14 -392 Q 4 -400 20 -390" fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />;
      default:
        return <path d="M -18 -395 Q 0 -386 18 -395" fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />;
    }
  };

  const brow = mood === "shock" ? -16 : mood === "bored" || mood === "sleepy" ? 4 : mood === "think" ? -6 : 0;

  const hair =
    hairStyle === 0
      ? "M -78 -470 L -98 -500 L -74 -505 L -92 -548 L -56 -532 L -58 -580 L -22 -548 L -6 -598 L 16 -552 L 46 -590 L 50 -540 L 88 -560 L 72 -515 L 102 -508 L 80 -478 L 76 -500 Q 40 -528 0 -522 Q -50 -520 -78 -470 Z"
      : "M -80 -468 L -100 -490 L -84 -520 L -96 -548 L -60 -560 L -40 -594 L -4 -578 L 30 -600 L 52 -568 L 92 -566 L 86 -528 L 104 -500 L 80 -470 L 74 -496 Q 30 -540 -10 -526 Q -60 -514 -80 -468 Z";

  return (
    <g transform={`translate(${x + sway * s} ${y + bob * s}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      {/* sombra */}
      <ellipse cx={0} cy={6} rx={95} ry={16} fill="rgba(0,0,0,0.28)" />
      {/* piernas */}
      <g>
        <path d={`M -48 -210 L -6 -210 L -10 ${-30 - legL} L -46 ${-30 - legL} Z`} fill="#22232B" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M 6 -210 L 48 -210 L 46 ${-30 - legR} L 10 ${-30 - legR} Z`} fill="#22232B" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M -58 ${-34 - legL} Q -60 ${-4 - legL} -28 ${-2 - legL} L 0 ${-4 - legL} Q 2 ${-22 - legL} -8 ${-36 - legL} Z`} fill="#F2F2F2" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M 58 ${-34 - legR} Q 60 ${-4 - legR} 28 ${-2 - legR} L 0 ${-4 - legR} Q -2 ${-22 - legR} 8 ${-36 - legR} Z`} fill="#F2F2F2" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M -54 ${-12 - legL} L -4 ${-12 - legL}`} stroke="#B9BCC6" strokeWidth={5} />
        <path d={`M 54 ${-12 - legR} L 4 ${-12 - legR}`} stroke="#B9BCC6" strokeWidth={5} />
      </g>
      {/* brazo de atrás (izquierdo de pantalla) */}
      <Arm side={1} a={aL} f={fL} />
      {/* torso sudadera */}
      <path
        d="M -70 -400 Q -84 -330 -74 -205 L 74 -205 Q 84 -330 70 -400 Q 0 -420 -70 -400 Z"
        fill={hoodie}
        stroke={OL}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M -74 -232 L 74 -232 L 74 -205 L -74 -205 Z" fill={hoodieD} stroke={OL} strokeWidth={5} />
      <path d="M -40 -300 Q 0 -310 40 -300 L 46 -250 L -46 -250 Z" fill={hoodieD} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -52 -330 Q -60 -300 -64 -260" fill="none" stroke={hoodieD} strokeWidth={8} strokeLinecap="round" />
      {/* capucha detrás del cuello */}
      <path d="M -56 -404 Q 0 -360 56 -404 Q 30 -380 0 -378 Q -30 -380 -56 -404 Z" fill={hoodieD} stroke={OL} strokeWidth={5} />
      <path d="M -14 -376 L -18 -320 M 14 -376 L 18 -320" stroke="#FFF6DA" strokeWidth={5} strokeLinecap="round" />
      <circle cx={-18} cy={-318} r={5} fill="#FFF6DA" stroke={OL} strokeWidth={3} />
      <circle cx={18} cy={-318} r={5} fill="#FFF6DA" stroke={OL} strokeWidth={3} />
      {/* brazo delantero */}
      <Arm side={-1} a={aR} f={fR} />
      {/* cuello + cabeza */}
      <rect x={-16} y={-412} width={32} height={22} fill={SKIN_D} stroke={OL} strokeWidth={5} />
      <g transform={`rotate(${walk ? Math.sin(ph) * 2 : Math.sin(t * 1.3 + seed) * 2} 0 -440)`}>
        <ellipse cx={-80} cy={-445} rx={12} ry={18} fill={SKIN} stroke={OL} strokeWidth={5} />
        <ellipse cx={80} cy={-445} rx={12} ry={18} fill={SKIN} stroke={OL} strokeWidth={5} />
        <path d="M -78 -470 Q -82 -400 -40 -380 Q 0 -366 40 -380 Q 82 -400 78 -470 Q 70 -520 0 -524 Q -70 -520 -78 -470 Z" fill={SKIN} stroke={OL} strokeWidth={6} />
        {/* ojos */}
        {happyEyes ? (
          <>
            <path d={`M -44 ${eyeY + 4} Q -30 ${eyeY - 12} -16 ${eyeY + 4}`} fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />
            <path d={`M 16 ${eyeY + 4} Q 30 ${eyeY - 12} 44 ${eyeY + 4}`} fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />
          </>
        ) : (
          [-30, 30].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={eyeY} rx={15} ry={eyeH} fill="#fff" stroke={OL} strokeWidth={5} />
              <circle cx={ex + lx} cy={eyeY + 3} r={mood === "shock" ? 6 : 8.5} fill={OL} />
              <circle cx={ex + lx + 3} cy={eyeY - 1} r={2.5} fill="#fff" />
              {lid > 0.01 ? (
                <rect x={ex - 17} y={eyeY - eyeH - 2} width={34} height={(eyeH * 2 + 4) * lid} fill={SKIN} stroke={OL} strokeWidth={4} />
              ) : null}
            </g>
          ))
        )}
        <path d={`M -46 ${-488 + brow} L -16 ${-484 + brow * 0.5}`} stroke={OL} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 16 ${-484 + brow * 0.5} L 46 ${-488 + brow}`} stroke={OL} strokeWidth={7} strokeLinecap="round" />
        <path d="M -3 -432 Q 2 -418 -6 -414" fill="none" stroke={SKIN_D} strokeWidth={5} strokeLinecap="round" />
        {mood === "happy" || mood === "laugh" ? (
          <>
            <ellipse cx={-48} cy={-418} rx={11} ry={6} fill="#F59A8C" opacity={0.6} />
            <ellipse cx={48} cy={-418} rx={11} ry={6} fill="#F59A8C" opacity={0.6} />
          </>
        ) : null}
        {mouth()}
        <path d={hair} fill="#121318" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -40 -540 L -20 -515 M 10 -560 L 20 -530" stroke="#3A3D4A" strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};
