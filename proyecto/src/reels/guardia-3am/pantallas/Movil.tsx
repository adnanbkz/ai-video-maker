// Móvil (900×1800), de 0 a corte_jose: alerta crítica → aceptada → apagado → mensaje del jefe → apagado.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { azar, FPS, fr, INTER, lim, MONO, paso, T, V } from "./base";

const PITIDO = 0.5; // la alarma suena cada medio segundo
const ALERTAS = [3, 9, 17, 28, 41, 56, 74, 93, 115, 140, 168, 199];
const Fila: React.FC<{ color?: string }> = ({ color = "#fff" }) => (
  <div style={{ position: "absolute", left: 56, right: 56, top: 44, height: 44, display: "flex", justifyContent: "space-between", alignItems: "center", color, fontFamily: INTER, fontWeight: 700, fontSize: 38 }}>
    <span>Guardia</span>
    <svg width={150} height={40} fill="none">
      {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 14} y={28 - i * 8} width={9} height={10 + i * 8} fill={color} />)}
      <rect x={74} y={6} width={62} height={30} rx={7} stroke={color} strokeWidth={4} />
      <rect x={80} y={12} width={22} height={18} rx={2} fill={color} />
      <rect x={139} y={15} width={6} height={12} rx={2} fill={color} />
    </svg>
  </div>
);
const Hora: React.FC<{ y: number; size: number; color?: string }> = ({ y, size, color = "#fff" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: "-0.045em", color, fontVariantNumeric: "tabular-nums" }}>03:07</div>
);
const Campana: React.FC<{ ang: number; onda: number }> = ({ ang, onda }) => (
  <svg width={300} height={150} viewBox="-150 -75 300 150" style={{ overflow: "visible" }}>
    <g transform={`rotate(${ang} 0 -50)`} fill="#fff">
      <path d="M-46 36c10-10 12-22 12-46 0-28 14-44 34-44s34 16 34 44c0 24 2 36 12 46z" />
      <circle cx={0} cy={50} r={12} />
    </g>
    {[1, 2].map((i) => (
      <g key={i} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={lim(onda * 1.7 - i * 0.35)}>
        <path d={`M${52 + i * 26} ${-20 - i * 12}q${14 + i * 4} ${22 + i * 10} 0 ${44 + i * 20}`} />
        <path d={`M${-52 - i * 26} ${-20 - i * 12}q${-14 - i * 4} ${22 + i * 10} 0 ${44 + i * 20}`} />
      </g>
    ))}
  </svg>
);

const Alarma: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS;
  const n = Math.floor(s / PITIDO + 1e-6);
  const dt = s - n * PITIDO;
  const p = Math.exp(-dt * 6.5); // golpe de luz en cada pitido
  const num = ALERTAS[Math.min(n, ALERTAS.length - 1)];
  const toca = f >= fr("silencia") - 1; // el dedo ya está en el botón
  const tiembla = Math.sin(f * 2.4) * 7 * p;
  const mez = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${mez([128, 10, 8], [235, 26, 18])} 0%, ${mez([40, 2, 6], [120, 6, 8])} 78%)`, fontFamily: INTER, color: "#fff", overflow: "hidden" }}>
      <Fila />
      <div style={{ position: "absolute", left: 300, top: 118 }}><Campana ang={Math.sin(f * 1.9) * 22 * p} onda={p} /></div>
      <Hora y={262} size={318} />
      {/* tarjetas apiladas detrás: una más con cada pitido */}
      {[2, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 40 + i * 26, right: 40 + i * 26, top: 600, height: 752 + i * 30, borderRadius: 40, background: i === 2 ? "#8E0F0A" : "#C2160F", opacity: n >= i ? 1 : 0 }} />
      ))}
      <div style={{ position: "absolute", left: 40, right: 40, top: 580, height: 772, borderRadius: 40, background: "#fff", color: "#140202", transform: `translateX(${tiembla}px) scale(${1 + 0.022 * p})`, overflow: "hidden" }}>
        <div style={{ background: V.rojo, color: "#fff", height: 206, fontWeight: 900, fontSize: 168, lineHeight: "206px", textAlign: "center", letterSpacing: "-0.03em" }}>CRÍTICO</div>
        <div style={{ textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 124, lineHeight: "130px", marginTop: 26, letterSpacing: "-0.02em" }}>prod-eu-01</div>
        <div style={{ textAlign: "center", fontWeight: 900, fontSize: 232, lineHeight: "220px", marginTop: 40, letterSpacing: "-0.04em", color: V.rojo }}>CAÍDO</div>
        <div style={{ textAlign: "center", fontWeight: 800, fontSize: 70, lineHeight: "90px", marginTop: 6, letterSpacing: "-0.02em" }}>Guardia: te toca a ti</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1408, color: "#FFD23F", fontWeight: 900, fontSize: 104, lineHeight: "110px", textAlign: "center", letterSpacing: "-0.03em", transform: `scale(${1 + 0.09 * p})`, fontVariantNumeric: "tabular-nums" }}>+{num} alertas</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1550, height: 200, borderRadius: 40, border: "10px solid #fff", background: toca ? "#fff" : "rgba(20,0,0,.45)", color: toca ? V.rojo : "#fff", fontWeight: 900, fontSize: 112, lineHeight: "178px", textAlign: "center", transform: `scale(${toca ? 0.95 : 1})` }}>ACEPTAR</div>
    </AbsoluteFill>
  );
};

const Aceptada: React.FC<{ f: number }> = ({ f }) => {
  const k = f - fr("silencia");
  const a = paso(k, 2, 11);
  const fuera = lim((k - (FPS - 5)) / 5);
  return (
    <AbsoluteFill style={{ background: "#0A1512", color: "#fff", fontFamily: INTER, opacity: 1 - fuera, overflow: "hidden" }}>
      <Fila />
      <Hora y={262} size={318} color="#D7E6DF" />
      <svg width={420} height={420} viewBox="-210 -210 420 420" style={{ position: "absolute", left: 240, top: 730, overflow: "visible", transform: `scale(${0.6 + 0.4 * a})` }}>
        <circle r={190} fill="#12D66A" />
        <path d="M-88 6L-26 70L94 -62" fill="none" stroke="#04140A" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={300} strokeDashoffset={300 * (1 - paso(k, 3, 13))} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", fontWeight: 900, fontSize: 150, lineHeight: "160px", letterSpacing: "-0.03em" }}>Alerta<br />aceptada</div>
    </AbsoluteFill>
  );
};

const Mensaje: React.FC<{ y: number; k: number; alto: number; size: number; children: React.ReactNode }> = ({ y, k, alto, size, children }) => {
  const a = paso(k, 0, 7);
  if (k < 0) return null;
  const vib = k < 14 ? Math.sin(k * 2.6) * 9 * (1 - k / 14) : 0;
  return (
    <div style={{ position: "absolute", left: 36, right: 36, top: y - 70 * (1 - a), height: alto, borderRadius: 48, background: "#fff", color: "#0B0F14", opacity: lim(k / 2 + 0.4), transform: `translateX(${vib}px) scale(${0.9 + 0.1 * a})`, fontFamily: INTER, padding: "34px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontWeight: 800, fontSize: 66, lineHeight: "92px" }}>
        <span style={{ width: 92, height: 92, borderRadius: 24, background: "#1F5EFF", color: "#fff", textAlign: "center" }}>J</span>
        <span>Jefe</span>
        <span style={{ marginLeft: "auto", fontWeight: 600, fontSize: 46, color: "#5B6672" }}>ahora</span>
      </div>
      <div style={{ fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.03em", wordSpacing: "0.06em", marginTop: 24, textAlign: "center", color: "#D90F0A", whiteSpace: "pre" }}>{children}</div>
    </div>
  );
};

const Jefe: React.FC<{ f: number }> = ({ f }) => {
  const k = f - fr("jefe");
  const fuera = lim((k - (4 * FPS - 5)) / 5);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ background: "linear-gradient(#0B1E3F, #274C86 70%, #3E6BA8)", opacity: lim((k + 1) / 3) * (1 - fuera), overflow: "hidden" }}>
        {/* fondo de pantalla: montañas de bloques y luna */}
        <svg width={900} height={1800} style={{ position: "absolute" }}>
          {Array.from({ length: 26 }, (_, i) => <rect key={i} x={azar(i) * 900} y={azar(i + 40) * 900} width={7} height={7} fill="#fff" opacity={0.25 + 0.5 * azar(i + 80)} />)}
          <path d="M0 1480L190 1260L330 1390L560 1130L900 1440V1800H0Z" fill="#15305C" />
          <path d="M0 1640L260 1450L470 1600L700 1420L900 1560V1800H0Z" fill="#0C1F40" />
        </svg>
        <Fila />
        <Hora y={170} size={300} />
        <Mensaje y={540} k={k} alto={478} size={134}>{"¿¿QUÉ HAS\nTOCADO??"}</Mensaje>
        <Mensaje y={1056} k={k - Math.round(1.2 * FPS)} alto={362} size={150}>LLÁMAME</Mensaje>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Movil: React.FC = () => {
  const f = useCurrentFrame();
  if (f < fr("silencia")) return <Alarma f={f} />;
  if (f < fr("silencia") + FPS) return <AbsoluteFill style={{ background: "#000" }}><Aceptada f={f} /></AbsoluteFill>;
  if (f >= fr("jefe") && f < fr("jefe") + 4 * FPS) return <Jefe f={f} />;
  return <AbsoluteFill style={{ background: "#000" }} />;
};
