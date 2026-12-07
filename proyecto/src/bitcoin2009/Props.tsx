// Objetos dibujados para la historia de Bitcoin 2009 (SVG, coordenadas del lienzo 1080x1920).
import React from "react";

export const OL = "#16161C";
export const FONT = "Montserrat, sans-serif";
export const GOLD = "#F7A21B";
export const GOLD_L = "#FFD36A";
export const GOLD_D = "#C27406";

// Moneda de Bitcoin dibujada (sin depender de que la fuente tenga ₿)
export const Coin: React.FC<{ x: number; y: number; r: number; spin?: number; glow?: number; rot?: number }> = ({ x, y, r, spin = 0, glow = 0, rot = 0 }) => {
  const sx = Math.max(0.08, Math.abs(Math.cos(spin)));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {glow > 0 ? <circle r={r * 1.5} fill={GOLD_L} opacity={0.25 * glow} filter="url(#blur30)" /> : null}
      <g transform={`scale(${sx} 1)`}>
        <circle r={r} fill={GOLD_D} stroke={OL} strokeWidth={r * 0.07} />
        <circle r={r * 0.86} fill={GOLD} />
        <circle r={r * 0.86} fill="none" stroke={GOLD_L} strokeWidth={r * 0.05} strokeDasharray={`${r * 0.08} ${r * 0.08}`} opacity={0.8} />
        <circle r={r * 0.7} fill={GOLD_L} opacity={0.35} />
        <g transform={`rotate(14) scale(${r / 100})`}>
          <rect x={-18} y={-86} width={11} height={30} fill="#fff" />
          <rect x={6} y={-86} width={11} height={30} fill="#fff" />
          <rect x={-18} y={56} width={11} height={30} fill="#fff" />
          <rect x={6} y={56} width={11} height={30} fill="#fff" />
          <path
            d="M -42 -62 L 22 -62 Q 58 -62 58 -32 Q 58 -8 36 -2 Q 66 6 66 34 Q 66 64 26 64 L -42 64 L -42 46 L -26 46 L -26 -44 L -42 -44 Z M -4 -42 L -4 -10 L 18 -10 Q 34 -10 34 -26 Q 34 -42 18 -42 Z M -4 10 L -4 44 L 24 44 Q 42 44 42 27 Q 42 10 24 10 Z"
            fill="#fff"
            fillRule="evenodd"
          />
        </g>
        <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.12} fill="#fff" opacity={0.35} transform={`rotate(-35 ${-r * 0.35} ${-r * 0.45})`} />
      </g>
    </g>
  );
};

export const Calendar: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-120} width={220} height={240} rx={14} fill="#FBF6EA" stroke={OL} strokeWidth={7} />
    <rect x={-110} y={-120} width={220} height={66} rx={14} fill="#E2463F" stroke={OL} strokeWidth={7} />
    <circle cx={-55} cy={-120} r={9} fill="#555" stroke={OL} strokeWidth={4} />
    <circle cx={55} cy={-120} r={9} fill="#555" stroke={OL} strokeWidth={4} />
    <text x={0} y={-74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={2}>
      OCT 2009
    </text>
    <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill={OL}>
      31
    </text>
  </g>
);

export const AlarmClock: React.FC<{ x: number; y: number; s?: number; t: number; ring?: boolean }> = ({ x, y, s = 1, t, ring }) => {
  const sh = ring ? Math.sin(t * 60) * 6 : 0;
  return (
    <g transform={`translate(${x + sh} ${y}) rotate(${sh * 0.8}) scale(${s})`}>
      <circle cx={-90} cy={-120} r={40} fill="#E2463F" stroke={OL} strokeWidth={7} />
      <circle cx={90} cy={-120} r={40} fill="#E2463F" stroke={OL} strokeWidth={7} />
      <path d="M -90 120 L -120 175 M 90 120 L 120 175" stroke={OL} strokeWidth={14} strokeLinecap="round" />
      <circle r={150} fill="#E2463F" stroke={OL} strokeWidth={8} />
      <circle r={122} fill="#FBF6EA" stroke={OL} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-4} y={-112} width={8} height={18} fill={OL} transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-6} y={-90} width={12} height={92} rx={6} fill={OL} />
      <rect x={-6} y={-6} width={12} height={70} rx={6} fill={OL} transform="rotate(240)" />
      <circle r={12} fill={OL} />
      {ring
        ? [0, 1, 2].map((k) => (
            <path key={k} d={`M ${-190 - k * 22} ${-60 - k * 10} q -16 40 0 80 M ${190 + k * 22} ${-60 - k * 10} q 16 40 0 80`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 10 + k))} />
          ))
        : null}
    </g>
  );
};

export const Wallet: React.FC<{ x: number; y: number; s?: number; open?: number; bill?: number }> = ({ x, y, s = 1, open = 0, bill = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* billete de 10 que sale */}
    <g transform={`translate(0 ${-40 - bill * 210}) rotate(${-6 + bill * 4})`} opacity={open > 0.2 ? 1 : 0}>
      <rect x={-200} y={-90} width={400} height={180} rx={12} fill="#9BD18B" stroke={OL} strokeWidth={7} />
      <rect x={-180} y={-72} width={360} height={144} rx={8} fill="none" stroke="#3E7D3A" strokeWidth={5} />
      <circle r={56} fill="#C6E8B6" stroke="#3E7D3A" strokeWidth={5} />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#2E6B2A">
        $
      </text>
      <text x={-150} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#2E6B2A">
        10
      </text>
      <text x={150} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#2E6B2A">
        10
      </text>
    </g>
    <rect x={-240} y={-40} width={480} height={300} rx={34} fill="#7A4A2A" stroke={OL} strokeWidth={8} />
    <rect x={-220} y={-20} width={440} height={260} rx={26} fill="none" stroke="#B07A4E" strokeWidth={5} strokeDasharray="14 12" />
    <g transform={`translate(0 ${-40}) scale(1 ${1 - open * 1.6})`}>
      <path d="M -240 0 L 240 0 L 240 120 Q 0 170 -240 120 Z" fill="#8B5732" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
    </g>
    <circle cx={0} cy={60 - open * 120} r={16} fill="#D9B26A" stroke={OL} strokeWidth={5} opacity={1 - open} />
  </g>
);

// Portátil de 2009 de frente; el contenido de la pantalla va en children (coordenadas -300..300 x -190..190)
export const Laptop: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; dusty?: number; glow?: number }> = ({ x, y, s = 1, children, dusty = 0, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 ? <ellipse cx={0} cy={0} rx={420} ry={300} fill="#8EC5FF" opacity={0.18 * glow} filter="url(#blur30)" /> : null}
    <rect x={-330} y={-220} width={660} height={430} rx={22} fill="#3A3D46" stroke={OL} strokeWidth={9} />
    <rect x={-300} y={-192} width={600} height={376} rx={6} fill="#0E1420" />
    <svg x={-300} y={-192} width={600} height={376} viewBox="-300 -188 600 376" overflow="hidden">
      {children}
    </svg>
    <circle cx={0} cy={-206} r={5} fill="#666" />
    <path d="M -380 210 L 380 210 L 420 262 L -420 262 Z" fill="#5A5E69" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-70} y={214} width={140} height={14} rx={6} fill="#43464F" />
    {dusty > 0 ? (
      <g opacity={dusty}>
        <rect x={-330} y={-220} width={660} height={430} rx={22} fill="#B9A98A" opacity={0.35} />
        <path d="M -330 -220 L -230 -120 M -330 -220 L -250 -220 M -330 -220 L -330 -140 M -300 -190 Q -280 -200 -290 -170 M -270 -160 Q -250 -170 -262 -140" stroke="#EEE" strokeWidth={3} opacity={0.8} fill="none" />
        <path d="M 330 -220 L 250 -140 M 330 -220 L 260 -220 M 330 -220 L 330 -150 M 300 -190 Q 285 -200 292 -172" stroke="#EEE" strokeWidth={3} opacity={0.8} fill="none" />
      </g>
    ) : null}
  </g>
);

// Post estilo Facebook 2009 (ancho 520). img: 0 = "?" ; 1 = moneda
export const FbPost: React.FC<{ x: number; y: number; s?: number; reveal: number; t: number; hl?: number }> = ({ x, y, s = 1, reveal, t, hl = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {hl > 0 ? <rect x={-276} y={-196} width={552} height={432} rx={24} fill="none" stroke="#FFD23F" strokeWidth={10} opacity={hl} /> : null}
    <rect x={-260} y={-180} width={520} height={400} rx={14} fill="#fff" stroke="#C9D0E0" strokeWidth={3} />
    <rect x={-236} y={-160} width={58} height={58} rx={6} fill="#8B9DC3" />
    <circle cx={-207} cy={-140} r={14} fill="#fff" opacity={0.8} />
    <path d="M -230 -104 Q -207 -130 -184 -104" fill="#fff" opacity={0.8} />
    <rect x={-160} y={-152} width={170} height={16} rx={4} fill="#3B5998" />
    <rect x={-160} y={-124} width={110} height={12} rx={4} fill="#B4BCCC" />
    <text x={-236} y={-58} fontFamily={FONT} fontWeight={800} fontSize={27} fill="#1D2129">
      New digital coin: Bitcoin
    </text>
    <rect x={-236} y={-36} width={472} height={210} rx={8} fill={reveal > 0.5 ? "#1C2333" : "#EEF0F5"} />
    {reveal > 0.5 ? (
      <Coin x={0} y={69} r={80 * Math.min(1, (reveal - 0.5) * 3)} spin={t * 2} glow={1} />
    ) : (
      <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={130} fill="#9AA3B5">
        ?
      </text>
    )}
    <rect x={-236} y={188} width={70} height={12} rx={4} fill="#6D84B4" />
    <rect x={-150} y={188} width={90} height={12} rx={4} fill="#6D84B4" />
  </g>
);

// Móvil (de 2009) sujeto por una mano con manga amarilla, entrando desde abajo
export const PhoneInHand: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 620 L -60 260 L 220 260 L 300 620 Z" fill="#F6C21C" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -120 600 L -50 330" stroke="#D49A06" strokeWidth={10} strokeLinecap="round" />
    <rect x={-250} y={-520} width={500} height={900} rx={66} fill="#20232B" stroke={OL} strokeWidth={10} />
    <rect x={-222} y={-430} width={444} height={720} rx={8} fill="#E9EBEE" />
    <svg x={-222} y={-430} width={444} height={720} viewBox="-222 -360 444 720" overflow="hidden">
      {children}
    </svg>
    <circle cx={0} cy={336} r={30} fill="#2C3039" stroke="#555" strokeWidth={4} />
    <rect x={-50} y={-478} width={100} height={12} rx={6} fill="#444" />
    {/* dedos */}
    <path d="M -262 -40 q -46 10 -40 60 q 6 40 46 34" fill="#F5D2B0" stroke={OL} strokeWidth={8} />
    <path d="M -262 60 q -46 10 -40 60 q 6 40 46 34" fill="#F5D2B0" stroke={OL} strokeWidth={8} />
    <path d="M 252 20 q 50 -6 52 44 q 0 44 -48 44" fill="#F5D2B0" stroke={OL} strokeWidth={8} />
    <path d="M 252 140 q 50 -6 52 44 q 0 44 -48 44" fill="#F5D2B0" stroke={OL} strokeWidth={8} />
  </g>
);

export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; tailX?: number; tailY?: number; p: number; think?: boolean; children?: React.ReactNode }> = ({
  x, y, w, h, tailX = 0, tailY = 120, p, think, children,
}) => (
  <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 2)}>
    {think ? (
      <>
        <circle cx={tailX * 0.55} cy={h / 2 + tailY * 0.35} r={18} fill="#fff" stroke={OL} strokeWidth={6} />
        <circle cx={tailX * 0.85} cy={h / 2 + tailY * 0.75} r={11} fill="#fff" stroke={OL} strokeWidth={5} />
      </>
    ) : (
      <path d={`M ${-30} ${h / 2 - 8} L ${tailX} ${h / 2 + tailY} L ${40} ${h / 2 - 8} Z`} fill="#fff" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
    )}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={think ? h / 2 : 44} fill="#fff" stroke={OL} strokeWidth={7} />
    {!think ? <path d={`M ${-24} ${h / 2 - 4} L ${34} ${h / 2 - 4}`} stroke="#fff" strokeWidth={10} /> : null}
    {children}
  </g>
);

export const PizzaBox: React.FC<{ x: number; y: number; s?: number; open?: boolean }> = ({ x, y, s = 1, open }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {open ? (
      <>
        <path d="M -230 -40 L -200 -330 L 200 -330 L 230 -40 Z" fill="#E9D3A7" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-240} y={-40} width={480} height={80} fill="#D9BC86" stroke={OL} strokeWidth={8} />
        <ellipse cx={0} cy={-40} rx={210} ry={56} fill="#E39A3B" stroke={OL} strokeWidth={7} />
        <ellipse cx={0} cy={-44} rx={180} ry={44} fill="#F2C14E" />
        {[[-90, -50], [-20, -30], [60, -56], [110, -34], [-130, -36], [20, -62]].map(([a, b], i) => (
          <circle key={i} cx={a} cy={b} r={16} fill="#C8382F" stroke="#8B1F1A" strokeWidth={3} />
        ))}
      </>
    ) : (
      <>
        <rect x={-240} y={-50} width={480} height={100} rx={8} fill="#E9D3A7" stroke={OL} strokeWidth={8} />
        <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#C8382F">
          PIZZA
        </text>
      </>
    )}
  </g>
);

export const TrashBin: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={12} rx={200} ry={26} fill="rgba(0,0,0,0.35)" />
    {/* portátil asomando */}
    <g transform={`translate(-30 -420) rotate(${-18 + Math.sin(t * 2) * 1.5})`}>
      <rect x={-130} y={-90} width={260} height={175} rx={10} fill="#3A3D46" stroke={OL} strokeWidth={7} />
      <rect x={-114} y={-76} width={228} height={146} fill="#0E1420" />
      <path d="M -60 -40 L 40 30 M 30 -60 L -20 50" stroke="#5C6B85" strokeWidth={4} />
    </g>
    <path d="M -170 -380 L 170 -380 L 140 0 L -140 0 Z" fill="#2F6E4E" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
    {[-90, -30, 30, 90].map((k) => (
      <path key={k} d={`M ${k} -340 L ${k * 0.85} -40`} stroke="#245A3F" strokeWidth={14} strokeLinecap="round" />
    ))}
    <g transform="rotate(-24 170 -390)">
      <rect x={-190} y={-412} width={380} height={44} rx={10} fill="#3B8360" stroke={OL} strokeWidth={9} />
    </g>
    <circle cx={-110} cy={4} r={26} fill="#222" stroke={OL} strokeWidth={6} />
  </g>
);
