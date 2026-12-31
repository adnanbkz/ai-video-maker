// Emojis propios, de caras planas como el resto del mundo (ni los de Apple ni los de Google). Cada uno en una caja de 200×200.
import React from "react";

const PIEL = "#F2C200", PIEL2 = "#D99A00", TINTA = "#3A2408";

/** manos juntas: dos manos de bloque, la de la izquierda en sombra, con puños azules y rayitos */
const Rezo: React.FC = () => (
  <g strokeLinejoin="round">
    {[1, -1].map((s) => (
      <g key={s} transform={`translate(100 0) scale(${s} 1)`}>
        <path d="M-78 200L-52 146L-20 164L-34 200z" fill={s > 0 ? "#2E6FD0" : "#1F54A8"} />
        <path d="M0 22L-15 26L-24 96L-46 122L-54 148L-18 170L0 150z" fill={s > 0 ? PIEL : PIEL2} />
        <path d="M-24 98L-12 122L0 128" fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
        <path d="M-52 40L-38 58M-74 78L-54 86" stroke="#E0A400" strokeWidth={10} strokeLinecap="round" />
      </g>
    ))}
    <path d="M100 24V150" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** beso con corazón */
const Beso: React.FC = () => (
  <g>
    <circle cx={96} cy={98} r={88} fill={PIEL} /><path d="M96 186A88 88 0 0 0 184 98A100 100 0 0 1 60 178A88 88 0 0 0 96 186z" fill={PIEL2} />
    <rect x={50} y={66} width={24} height={34} rx={10} fill={TINTA} /><path d="M114 86q18 -20 36 0" fill="none" stroke={TINTA} strokeWidth={11} strokeLinecap="round" />
    <path d="M44 46q16 -12 32 -4M112 44q18 -10 34 2" fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
    <path d="M84 118q22 2 12 16q22 2 -8 22" fill="none" stroke={TINTA} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M154 188L116 150a22 22 0 0 1 38 -22a22 22 0 0 1 38 22z" fill="#D8140C" /><path d="M128 140a12 12 0 0 1 14 -6" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8} />
  </g>
);

/** rosa */
const Rosa: React.FC = () => (
  <g>
    <path d="M100 196V104" stroke="#1F8A3B" strokeWidth={13} strokeLinecap="round" />
    <path d="M100 160C70 164 50 148 44 122C74 120 96 134 100 160z" fill="#2BA84A" /><path d="M102 178C130 178 150 162 156 138C128 138 106 152 102 178z" fill="#1F8A3B" />
    <path d="M44 40L72 14H128L156 40V78L128 112H72L44 78z" fill="#C40A05" /><path d="M58 50L84 30H118L140 52V74L118 96H82L58 74z" fill="#E22A1E" />
    <path d="M76 58L94 46H112L122 60V70L108 82H92L80 72z" fill="#8F0603" /><path d="M92 60H108V70H96" fill="none" stroke="#E22A1E" strokeWidth={7} />
  </g>
);

export const EMOJI = { rezo: Rezo, beso: Beso, rosa: Rosa } as const;
export type NomEmoji = keyof typeof EMOJI;
export const Emoji: React.FC<{ n: NomEmoji; x: number; y: number; w: number }> = ({ n, x, y, w }) => {
  const C = EMOJI[n];
  return <g transform={`translate(${x} ${y}) scale(${w / 200})`}><C /></g>;
};
