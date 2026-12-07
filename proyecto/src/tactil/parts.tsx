// Piezas del vídeo "¿Qué siente de verdad tu pantalla?" (2026-10-27), recreación casi idéntica de un reel de referencia:
// fondo casi negro, corte del cristal con arcos de carga dorados, fila de píxeles RGB, valores 100 → 62,
// dedo y boli grandes, móvil sujeto con guantes de punto, rejilla de rombos y subtítulos arriba con la clave recuadrada.
import React from "react";
import { AbsoluteFill } from "remotion";
import { clamp01, ease, MONO, SANS, useT, Word } from "../kit/motion";

export const C = {
  bg: "#0C0D10",
  gold: "#F2B83A",
  goldHi: "#FFE08A",
  skin1: "#F0C7B4",
  skin2: "#D9A08C",
  skin3: "#B9806E",
  text: "#F4F5F7",
  dim: "rgba(244,245,247,0.42)",
  sel: "#3D7BFF",
};

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- fondo: casi negro con motas de polvo ----------
export const Dust: React.FC<{ n?: number; snow?: boolean; rain?: boolean }> = ({ n = 60, snow, rain }) => {
  const { t } = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = rnd(i) * 1080;
        const y0 = rnd(i + 99) * 1920;
        if (rain) {
          const y = (y0 + t * (900 + rnd(i + 3) * 500)) % 2100 - 100;
          const x = x0 - (y - y0) * 0.12;
          return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 46} stroke="rgba(200,210,230,0.28)" strokeWidth={2} strokeLinecap="round" />;
        }
        const sp = snow ? 60 + rnd(i + 5) * 70 : 8;
        const y = ((y0 + t * sp) % 1920 + 1920) % 1920;
        const x = x0 + Math.sin(t * 0.6 + i) * (snow ? 24 : 8);
        const r = snow ? 2 + rnd(i + 7) * 3 : 1 + rnd(i + 7) * 1.6;
        return <circle key={i} cx={x} cy={y} r={r} fill={`rgba(235,238,245,${snow ? 0.55 : 0.18 + rnd(i + 11) * 0.2})`} />;
      })}
    </svg>
  );
};

// Nota pequeña tipo "Magnified illustration"
export const Note: React.FC<{ x: number; y: number; children: React.ReactNode; o?: number }> = ({ x, y, children, o = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: SANS, fontWeight: 500, fontSize: 21, color: "rgba(230,232,238,0.55)", opacity: o, whiteSpace: "nowrap" }}>{children}</div>
);

// Etiqueta en versalitas con línea guía
export const Label: React.FC<{ x: number; y: number; text: string; o?: number; line?: number; size?: number }> = ({ x, y, text, o = 1, line = 0, size = 22 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: size * 0.16, color: "#F2F3F6", textShadow: "0 2px 10px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>{text}</div>
    {line ? <div style={{ width: 2, height: line, background: "rgba(240,240,245,0.75)", marginLeft: 8, marginTop: 6 }} /> : null}
  </div>
);

// ---------- corte del cristal: arcos de carga, electrodos, píxeles RGB y valores ----------
export type CrossProps = {
  G: number; // y del borde superior del cristal
  sp?: number; // separación entre electrodos
  s?: number; // escala de grosores
  fx?: number; // x del punto de contacto del dedo / gota
  pull?: number; // 0..1 cuánto se lleva el dedo
  spread?: number; // radio de influencia
  drop?: number; // bajada máxima del valor (100 → 100-drop)
  nums?: number; // opacidad de la fila de valores
  dimArcs?: number;
  only?: number; // si se define, solo dibuja el arco de ese índice brillante (escena "menos de 1 pF")
  x0?: number;
  numSize?: number;
  bracket?: number; // opacidad del corchete bajo los valores tocados
};

export const value = (i: number, x: number, p: CrossProps) => {
  const { fx = -9999, pull = 0, spread = 150, drop = 38 } = p;
  const w = Math.exp(-(((x - fx) / spread) ** 2));
  return Math.round(100 - drop * w * pull - (w > 0.2 ? (i % 3) * 3 * pull : 0));
};

export const CrossSection: React.FC<CrossProps> = (p) => {
  const { t } = useT();
  const { G, sp = 135, s = 1, fx = -9999, pull = 0, spread = 150, nums = 0, dimArcs = 0, only, x0 = -sp / 2, numSize = 34, bracket = 0 } = p;
  const eY = G + 170 * s;
  const n = Math.ceil((1080 - x0) / sp) + 2;
  const xs = Array.from({ length: n }).map((_, i) => x0 + i * sp);
  const arcs: React.ReactNode[] = [];
  const streams: React.ReactNode[] = [];
  xs.forEach((xa, i) => {
    const xb = xa + sp;
    const xm = (xa + xb) / 2;
    const w = Math.exp(-(((xm - fx) / spread) ** 2)) * pull;
    const isOnly = only !== undefined;
    for (let k = 0; k < 5; k++) {
      const h = (95 + k * 16 + rnd(i * 7 + k) * 14) * s;
      const off = (k - 2) * 7 * s;
      const a = xa + off * 0.6 + 8 * s;
      const b = xb - off * 0.6 - 8 * s;
      const c1y = lerp(eY - h, eY - h * 0.55, w);
      const d = `M ${a} ${eY} C ${a - 10 * s} ${c1y}, ${b + 10 * s} ${c1y}, ${b} ${eY}`;
      const bright = isOnly ? (i === only ? 1 : 0.18) : 1 - 0.7 * w - dimArcs * 0.65;
      const flow = (t * 120 + i * 37 + k * 21) % 200;
      arcs.push(
        <g key={`${i}-${k}`} opacity={bright}>
          <path d={d} fill="none" stroke={C.gold} strokeOpacity={0.5} strokeWidth={2.2 * s} />
          <path d={d} fill="none" stroke={C.goldHi} strokeWidth={2.6 * s} strokeDasharray={`${40 * s} ${160 * s}`} strokeDashoffset={-flow * s} filter="url(#gl)" />
        </g>,
      );
    }
    // hilos que suben hacia el dedo
    const ws = Math.exp(-(((xa - fx) / spread) ** 2)) * pull;
    if (ws > 0.05) {
      for (let k = 0; k < 3; k++) {
        const tx = fx + (xa - fx) * 0.22 + (k - 1) * 10 * s;
        const ty = G - 8 * s;
        const d = `M ${xa + (k - 1) * 6 * s} ${eY} C ${xa} ${eY - 90 * s}, ${tx} ${ty + 90 * s}, ${tx} ${ty}`;
        const flow = (t * 160 + k * 50 + i * 30) % 160;
        streams.push(
          <g key={`s${i}-${k}`} opacity={clamp01(ws * 1.3)}>
            <path d={d} fill="none" stroke={C.gold} strokeWidth={3 * s} filter="url(#gl)" />
            <path d={d} fill="none" stroke="#FFF4C8" strokeWidth={3 * s} strokeDasharray={`${30 * s} ${130 * s}`} strokeDashoffset={flow * s} />
            <circle cx={tx} cy={ty} r={5 * s} fill="#FFF4C8" filter="url(#gl)" />
          </g>,
        );
      }
    }
  });
  const pxY = eY + 30 * s;
  const pxStep = 22 * s;
  const cols = ["#E8424A", "#3CCB5A", "#3B6BFF"];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="gl" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={4 * s} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="slab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A303B" stopOpacity={0.9} />
            <stop offset="1" stopColor="#151920" stopOpacity={0.95} />
          </linearGradient>
          <linearGradient id="under" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1B1F27" />
            <stop offset="1" stopColor="#0E1014" />
          </linearGradient>
        </defs>
        {/* cuerpo del cristal */}
        <rect x={0} y={G} width={1080} height={eY - G + 12 * s} fill="url(#slab)" />
        <rect x={0} y={G} width={1080} height={3 * s} fill="rgba(235,240,250,0.55)" />
        <rect x={0} y={G + 3 * s} width={1080} height={26 * s} fill="rgba(255,255,255,0.05)" />
        {arcs}
        {/* electrodos */}
        {xs.map((x, i) => (
          <rect key={i} x={x - 16 * s} y={eY - 6 * s} width={32 * s} height={12 * s} rx={6 * s} fill="#E9ECF2" opacity={0.9} />
        ))}
        {streams}
        {/* capas de debajo */}
        <rect x={0} y={eY + 12 * s} width={1080} height={4 * s} fill="rgba(200,210,225,0.35)" />
        <rect x={0} y={eY + 16 * s} width={1080} height={420 * s} fill="url(#under)" />
        {Array.from({ length: Math.ceil(1080 / pxStep) + 1 }).map((_, i) => (
          <rect key={i} x={i * pxStep + 3 * s} y={pxY} width={pxStep - 6 * s} height={14 * s} rx={4 * s} fill={cols[i % 3]} opacity={0.85} />
        ))}
        <rect x={0} y={pxY + 26 * s} width={1080} height={2 * s} fill="rgba(200,210,225,0.18)" />
        <rect x={0} y={pxY + 150 * s} width={1080} height={2 * s} fill="rgba(200,210,225,0.12)" />
        <rect x={0} y={pxY + 175 * s} width={1080} height={60 * s} fill="rgba(255,255,255,0.025)" />
      </svg>
      {nums > 0
        ? xs.map((x, i) => {
            const v = value(i, x, p);
            const low = v < 99;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x - 60,
                  width: 120,
                  top: pxY + 46 * s,
                  textAlign: "center",
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: numSize * (low ? 1.12 : 1),
                  color: low ? "#FFFFFF" : "rgba(235,238,245,0.85)",
                  opacity: nums,
                  textShadow: low ? "0 0 18px rgba(255,255,255,0.4)" : "none",
                }}
              >
                {v}
              </div>
            );
          })
        : null}
      {bracket > 0 ? (
        <div style={{ position: "absolute", left: fx - 1.5 * sp, width: 3 * sp, top: pxY + 46 * s + numSize * 1.5, height: 18, borderLeft: "3px solid #fff", borderRight: "3px solid #fff", borderBottom: "3px solid #fff", borderRadius: "0 0 6px 6px", opacity: bracket }} />
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- dedo (yema vista de lado, piel con huella) ----------
export const Finger: React.FC<{ x: number; y: number; rot?: number; w?: number; glow?: number; ions?: number; wool?: number; thread?: number; swirl?: number }> = ({
  x,
  y,
  rot = -38,
  w = 380,
  glow = 0,
  ions = 0,
  wool = 0,
  thread = 0,
  swirl = 0,
}) => {
  const { t } = useT();
  const L = w * 2.6;
  // (x, y) = punta de la yema; el dedo sale hacia arriba-izquierda
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <svg
        width={w + 80}
        height={L}
        viewBox={`${-40} 0 ${w + 80} ${L}`}
        style={{ position: "absolute", left: -w / 2 - 40, top: -L, transform: `rotate(${rot}deg)`, transformOrigin: `${w / 2 + 40}px ${L}px`, overflow: "visible" }}
      >
        <defs>
          <radialGradient id={`sk${w}`} cx="0.38" cy="0.78" r="0.75">
            <stop offset="0" stopColor={C.skin1} />
            <stop offset="0.55" stopColor={C.skin2} />
            <stop offset="1" stopColor={C.skin3} />
          </radialGradient>
          <linearGradient id={`cyl${w}`} x1="0" x2="1">
            <stop offset="0" stopColor="#5A2E24" stopOpacity={0.35} />
            <stop offset="0.12" stopColor="#FFF0E6" stopOpacity={0.22} />
            <stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="0.8" stopColor="#5A2E24" stopOpacity={0.18} />
            <stop offset="1" stopColor="#3A1C16" stopOpacity={0.5} />
          </linearGradient>
          <radialGradient id={`tipg${w}`} cx="0.5" cy="1" r="0.6">
            <stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95} />
            <stop offset="0.5" stopColor="#F2B83A" stopOpacity={0.45} />
            <stop offset="1" stopColor="#F2B83A" stopOpacity={0} />
          </radialGradient>
          <clipPath id={`fc${w}`}>
            <rect x={0} y={0} width={w} height={L} rx={w / 2} />
          </clipPath>
          <pattern id={`knit${w}`} width={22} height={18} patternUnits="userSpaceOnUse">
            <rect width={22} height={18} fill="#6E7178" />
            <path d="M1 1 L11 15 L21 1" fill="none" stroke="#9EA2AA" strokeWidth={5} strokeLinecap="round" />
            <path d="M1 1 L11 15 L21 1" fill="none" stroke="#4A4D53" strokeWidth={1.5} />
          </pattern>
        </defs>
        {glow > 0 ? <ellipse cx={w / 2} cy={L - 10} rx={w * 0.6} ry={w * 0.22} fill={`url(#tipg${w})`} opacity={0.6 * glow} /> : null}
        <g clipPath={`url(#fc${w})`}>
          <rect x={0} y={0} width={w} height={L} fill={`url(#sk${w})`} />
          {/* huella */}
          {Array.from({ length: 16 }).map((_, i) => (
            <ellipse key={i} cx={w * 0.5} cy={L - w * 0.55} rx={w * 0.08 + i * w * 0.035} ry={w * 0.12 + i * w * 0.04} fill="none" stroke="#9C6A5C" strokeOpacity={0.16} strokeWidth={2} />
          ))}
          <rect x={0} y={0} width={w} height={L} fill={`url(#cyl${w})`} />
          {glow > 0 ? <rect x={0} y={L - w * 1.1} width={w} height={w * 1.1} fill={`url(#tipg${w})`} opacity={glow} /> : null}
          {wool > 0 ? <rect x={0} y={0} width={w} height={L} fill={`url(#knit${w})`} opacity={wool} /> : null}
          {thread > 0
            ? Array.from({ length: 6 }).map((_, i) => (
                <path key={i} d={`M ${i * w * 0.2 - 10} ${L} Q ${i * w * 0.2 + w * 0.1} ${L - w * 0.55} ${i * w * 0.2 + w * 0.22} ${L}`} fill="none" stroke={C.goldHi} strokeWidth={9} opacity={thread} filter="url(#gl)" />
              ))
            : null}
        </g>
        {wool > 0
          ? Array.from({ length: 22 }).map((_, i) => {
              // bucles de lana sobresaliendo por el borde de la yema
              const a = Math.PI * (i / 21);
              const cx = w / 2 - Math.cos(a) * (w / 2 + 4);
              const cy = L - w / 2 + Math.sin(a) * (w / 2 + 4);
              return <circle key={i} cx={cx} cy={cy} r={w * 0.045} fill="none" stroke="#B9BDC4" strokeWidth={5} opacity={wool} />;
            })
          : null}
        {ions > 0 ? (
          <g opacity={ions}>
            <ellipse cx={w / 2} cy={L - w * 0.62} rx={w * 0.38} ry={w * 0.52} fill="#1E2A38" stroke="#E8D2C8" strokeWidth={6} />
            {Array.from({ length: 14 }).map((_, i) => {
              const na = i % 2 === 0;
              const px = w / 2 + (rnd(i + 3) - 0.5) * w * 0.55 + Math.sin(t * 1.4 + i) * 6;
              const py = L - w * 0.62 + (rnd(i + 40) - 0.5) * w * 0.8 + Math.cos(t * 1.2 + i) * 6;
              return (
                <g key={i}>
                  <circle cx={px} cy={py} r={w * 0.05} fill={na ? "#DDE3EA" : "#7D8794"} />
                  <text x={px} y={py + w * 0.018} fontFamily="Inter" fontWeight={700} fontSize={w * 0.04} textAnchor="middle" fill="#1C2430">
                    {na ? "Na⁺" : "Cl⁻"}
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
        {swirl > 0 ? (
          <g opacity={swirl} filter="url(#gl)">
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={w * 0.5} cy={L - w * 0.45} rx={18 + i * 16} ry={10 + i * 9} fill="none" stroke={C.goldHi} strokeWidth={4} transform={`rotate(${t * 60 + i * 30} ${w * 0.5} ${L - w * 0.45})`} />
            ))}
          </g>
        ) : null}
      </svg>
    </div>
  );
};

// ---------- boli (cuerpo azul translúcido, punta dorada) ----------
export const Pen: React.FC<{ x: number; y: number; rot?: number; len?: number }> = ({ x, y, rot = 32, len = 1100 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <svg width={140} height={len} style={{ position: "absolute", left: -70, top: -len, transform: `rotate(${rot}deg)`, transformOrigin: `70px ${len}px`, overflow: "visible" }}>
      <defs>
        <linearGradient id="barrel" x1="0" x2="1">
          <stop offset="0" stopColor="#1A1F2E" />
          <stop offset="0.35" stopColor="#4E5670" />
          <stop offset="0.5" stopColor="#2A3046" />
          <stop offset="1" stopColor="#0E1018" />
        </linearGradient>
        <linearGradient id="tip" x1="0" x2="1">
          <stop offset="0" stopColor="#7A5A1E" />
          <stop offset="0.4" stopColor="#F2C76A" />
          <stop offset="1" stopColor="#8A6522" />
        </linearGradient>
      </defs>
      <rect x={18} y={0} width={104} height={len - 210} rx={20} fill="url(#barrel)" opacity={0.92} />
      <rect x={58} y={0} width={18} height={len - 230} rx={9} fill="#2F43C9" />
      <rect x={60} y={0} width={6} height={len - 240} fill="#6E86FF" opacity={0.7} />
      <path d={`M 18 ${len - 214} L 122 ${len - 214} L 84 ${len - 22} L 56 ${len - 22} Z`} fill="url(#tip)" />
      <circle cx={70} cy={len - 12} r={11} fill="#C9A04E" />
    </svg>
  </div>
);

// ---------- móvil ----------
export const Phone: React.FC<{ w: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const h = w * 2.08;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.16, background: "linear-gradient(135deg,#5B6070,#22252D 40%,#14161B 70%,#3C414E)", padding: w * 0.03, boxSizing: "border-box", boxShadow: "0 40px 120px rgba(0,0,0,0.7)", ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.135, overflow: "hidden", background: "#0A0B0E" }}>
        {children}
        <div style={{ position: "absolute", top: w * 0.035, left: "50%", width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: w, background: "#000" }} />
      </div>
    </div>
  );
};

export const LockScreen: React.FC<{ w: number }> = ({ w }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#1B1D22,#0B0C0F)", fontFamily: SANS, color: "#EDEFF3", textAlign: "center" }}>
    <div style={{ marginTop: w * 0.2, fontSize: w * 0.045, fontWeight: 600, opacity: 0.7 }}>martes, 27 de octubre</div>
    <div style={{ fontSize: w * 0.27, fontWeight: 700, letterSpacing: -w * 0.005, lineHeight: 1 }}>7:42</div>
  </AbsoluteFill>
);

export const CallScreen: React.FC<{ w: number; slide?: number }> = ({ w, slide = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#8E8076,#5E5651 60%,#3A3634)", fontFamily: SANS, color: "#fff" }}>
    <div style={{ position: "absolute", top: w * 0.2, left: w * 0.08, display: "flex", alignItems: "center", gap: w * 0.04 }}>
      <div style={{ width: w * 0.13, height: w * 0.13, borderRadius: w, background: "linear-gradient(135deg,#E0B08A,#7A4E3A)" }} />
      <div>
        <div style={{ fontSize: w * 0.04, opacity: 0.75 }}>móvil</div>
        <div style={{ fontSize: w * 0.075, fontWeight: 700 }}>Sofía</div>
      </div>
    </div>
    <div style={{ position: "absolute", bottom: w * 0.18, left: w * 0.1, right: w * 0.1, height: w * 0.16, borderRadius: w, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", padding: w * 0.015, boxSizing: "border-box" }}>
      <div style={{ width: w * 0.13, height: w * 0.13, borderRadius: w, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${slide * w * 0.5}px)` }}>
        <PhoneIcon size={w * 0.07} color="#34C759" />
      </div>
      <div style={{ marginLeft: w * 0.05, fontSize: w * 0.045, opacity: 0.7 }}>desliza para responder</div>
    </div>
  </AbsoluteFill>
);

export const HomeScreen: React.FC<{ w: number }> = ({ w }) => {
  const cols = ["#4FA3FF", "#FF6B6B", "#FFC94D", "#34C759", "#B57BFF", "#FF8FC7", "#5AD1E6", "#FF9F45"];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg,#8C8076,#55504C 55%,#2C2A29)" }}>
      <div style={{ position: "absolute", top: w * 0.17, left: w * 0.08, right: w * 0.08, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: w * 0.06 }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} style={{ aspectRatio: "1", borderRadius: w * 0.05, background: `linear-gradient(135deg,${cols[i % 8]},${cols[(i + 3) % 8]})`, opacity: 0.9 }} />
        ))}
      </div>
      <div style={{ position: "absolute", bottom: w * 0.05, left: w * 0.05, right: w * 0.05, height: w * 0.24, borderRadius: w * 0.09, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
        {["#34C759", "#34C759", "#4FA3FF", "#FF9F45"].map((c, i) => (
          <div key={i} style={{ width: w * 0.16, height: w * 0.16, borderRadius: w * 0.045, background: c }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- mano con guante de punto sujetando el móvil ----------
const KnitDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <pattern id={id} width={16} height={13} patternUnits="userSpaceOnUse">
      <rect width={16} height={13} fill="#55585F" />
      <path d="M1 1 L8 11 L15 1" fill="none" stroke="#7E828A" strokeWidth={3.6} strokeLinecap="round" />
    </pattern>
    <radialGradient id={`${id}s`} cx="0.35" cy="0.3" r="0.9">
      <stop offset="0" stopColor="#fff" stopOpacity={0.22} />
      <stop offset="1" stopColor="#000" stopOpacity={0.45} />
    </radialGradient>
  </defs>
);
const Knit: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <>
    <g fill={`url(#${id})`} stroke="#2B2D32" strokeWidth={4}>
      {children}
    </g>
    <g fill={`url(#${id}s)`}>{children}</g>
  </>
);

// Mano izquierda detrás del móvil (palma + pulgar a la izquierda, dedos por la derecha)
export const GloveBack: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const h = w * 2.08;
  return (
    <svg width={w * 2} height={h * 1.6} viewBox={`${-w * 0.5} 0 ${w * 2} ${h * 1.6}`} style={{ position: "absolute", left: x - w * 0.5, top: y, overflow: "visible" }}>
      <KnitDefs id="kb" />
      <Knit id="kb">
        <path d={`M ${-w * 0.08} ${h * 0.62} Q ${-w * 0.15} ${h * 1.0} ${w * 0.15} ${h * 1.45} L ${w * 0.85} ${h * 1.45} Q ${w * 1.15} ${h * 1.0} ${w * 1.05} ${h * 0.45} Z`} />
      </Knit>
    </svg>
  );
};
export const GloveFront: React.FC<{ x: number; y: number; w: number; thumb?: number; tap?: { x: number; y: number } }> = ({ x, y, w, thumb = 0, tap }) => {
  const h = w * 2.08;
  const fing = [0.4, 0.51, 0.62, 0.73].map((f, i) => ({ cy: h * f, len: w * (0.34 - i * 0.02) }));
  const ox = x - w * 0.5;
  return (
    <svg width={w * 2.4} height={h * 1.7} viewBox={`${-w * 0.5} 0 ${w * 2.4} ${h * 1.7}`} style={{ position: "absolute", left: ox, top: y, overflow: "visible" }}>
      <KnitDefs id="kf" />
      <Knit id="kf">
        {fing.map((f, i) => (
          <rect key={i} x={w * 0.84} y={f.cy} width={f.len} height={w * 0.2} rx={w * 0.1} transform={`rotate(-6 ${w * 0.9} ${f.cy})`} />
        ))}
        <rect x={-w * 0.06} y={h * 0.6} width={w * 0.22} height={w * 0.7} rx={w * 0.11} transform={`rotate(${-18 + thumb * 30} ${w * 0.05} ${h * 0.9})`} />
      </Knit>
      {tap ? (
        <Knit id="kf">
          <rect x={tap.x - x - w * 0.1} y={tap.y - y} width={w * 0.2} height={w * 1.0} rx={w * 0.1} transform={`rotate(-32 ${tap.x - x} ${tap.y - y})`} />
        </Knit>
      ) : null}
    </svg>
  );
};

// ---------- iconos SVG (sin emojis: el Chrome headless no los tiene) ----------
export const PhoneIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.6 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.6 3.6a1 1 0 01-.25 1z" fill={color} />
  </svg>
);
export const InlineIcon: React.FC<{ k: string; size: number }> = ({ k, size }) => {
  const s = size;
  if (k === "bolt")
    return (
      <svg width={s * 0.7} height={s} viewBox="0 0 14 20">
        <path d="M9 0 L1 11 H6 L4 20 L13 8 H8 Z" fill="#FFC531" />
      </svg>
    );
  if (k === "drop")
    return (
      <svg width={s * 0.7} height={s} viewBox="0 0 14 20">
        <path d="M7 0 C7 0 0 9 0 13 a7 7 0 0014 0 C14 9 7 0 7 0z" fill="#4FB4FF" />
      </svg>
    );
  if (k === "drops")
    return (
      <svg width={s} height={s} viewBox="0 0 20 20">
        <path d="M6 2 C6 2 1 9 1 12 a5 5 0 0010 0 C11 9 6 2 6 2z" fill="#4FB4FF" />
        <path d="M15 0 C15 0 12 4 12 6 a3 3 0 006 0 C18 4 15 0 15 0z" fill="#8FD0FF" />
      </svg>
    );
  if (k === "rain")
    return (
      <svg width={s * 1.1} height={s} viewBox="0 0 22 20">
        <path d="M5 11 a4 4 0 010-8 a6 6 0 0111 1 a3.5 3.5 0 010 7z" fill="#E8EDF5" />
        {[5, 10, 15].map((x) => (
          <line key={x} x1={x} y1={14} x2={x - 2} y2={19} stroke="#4FB4FF" strokeWidth={2} strokeLinecap="round" />
        ))}
      </svg>
    );
  if (k === "glove")
    return (
      <svg width={s * 0.8} height={s} viewBox="0 0 16 20">
        <path d="M3 9 V3 a1.3 1.3 0 012.6 0 V8 V2 a1.3 1.3 0 012.6 0 V8 V3 a1.3 1.3 0 012.6 0 V9 l1.6-2 a1.3 1.3 0 012 1.6 L12 15 V19 H4 V15 Z" fill="#3DBE6A" />
      </svg>
    );
  if (k === "phone")
    return (
      <svg width={s * 0.6} height={s} viewBox="0 0 12 20">
        <rect x={0.5} y={0.5} width={11} height={19} rx={2.5} fill="#2A2D33" stroke="#9AA0AA" />
        <rect x={2} y={2.5} width={8} height={14} rx={1} fill="#6F8DB8" />
      </svg>
    );
  return null;
};

// ---------- subtítulos arriba: palabras que aparecen, la actual en blanco y la clave recuadrada ----------
const KEYS = new Set(
  "movil dedo boli fuerzas verdad presion electricidad cuerpo invierno guantes cristal rejilla filas columnas cruza carga cruces sal conduce yema debajo bajada exactos toque separado dos zoom pellizcando lana mueve nadie lluvia gota hilo conductor yemas sentido llevo mojadas noticiasde.ia"
    .split(" "),
);
const ICONS: Record<string, string> = { movil: "phone", electricidad: "bolt", sal: "drop", guantes: "glove", lana: "glove", lluvia: "rain", mojadas: "drops" };
const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");

const chunkWords = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 24 || cur.length >= 5)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};

export const TopCaptions: React.FC<{ words: Word[]; top?: number }> = ({ words, top = 330 }) => {
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.7) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.6) return null;
  const size = 60;
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, rowGap: 6 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.04) return null;
        const active = t < (c[k + 1]?.start ?? w.end + 0.6);
        const key = clean(w.w);
        const isKey = KEYS.has(key);
        const icon = ICONS[key];
        const pIn = ease(t, w.start - 0.04, 0.16);
        const pBox = ease(t, w.start, 0.2);
        return (
          <span key={k} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8, opacity: pIn, transform: `translateY(${(1 - pIn) * 10}px)` }}>
            {icon ? <InlineIcon k={icon} size={size * 0.8} /> : null}
            <span
              style={{
                position: "relative",
                fontFamily: SANS,
                fontWeight: active || isKey ? 800 : 600,
                fontSize: size,
                letterSpacing: -0.5,
                color: active || isKey ? C.text : C.dim,
                padding: isKey ? "0 8px" : 0,
                textShadow: "0 4px 20px rgba(0,0,0,0.9)",
                whiteSpace: "nowrap",
              }}
            >
              {w.w}
              {isKey ? (
                <span style={{ position: "absolute", inset: "4px -2px 0 -2px", border: `3px solid ${C.sel}`, background: "rgba(61,123,255,0.14)", opacity: pBox, transform: `scale(${0.9 + 0.1 * pBox})` }}>
                  <span style={{ position: "absolute", left: -8, top: -8, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `3px solid ${C.sel}` }} />
                  <span style={{ position: "absolute", right: -8, bottom: -8, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `3px solid ${C.sel}` }} />
                </span>
              ) : null}
            </span>
          </span>
        );
      })}
    </div>
  );
};
