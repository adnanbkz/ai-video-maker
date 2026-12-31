// Tu móvil (900×1800), del 0 a `congela`: V1-V3 la videollamada · P1 y P2 Hong Kong · L1 y L2 la llamada de verdad.
// Con el móvil cerca, y del vídeo = 214 + y de aquí: lo que hay que leer va entre 60 y 1280.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import datos from "../tiempos.json";
import { AMARILLO, Boton, En, FPS, lim, mez, NEGRO, paso, planta, ROJO, Sello, T, TURQUESA, Tx, VERDE } from "./base";
import { Llamada } from "./Llamada";

const n = (t: number, a: number) => Math.round((t - a) * FPS); // fotogramas desde a
const seg = (t: number) => `00:${String(Math.max(0, Math.floor(t - T.conecta + 1e-6))).padStart(2, "0")}`;

// ---------- lo de Hong Kong ----------
const Cabecera: React.FC<{ k: number }> = ({ k }) => (
  <g>
    {k >= 0 && <En x={450} y={124} z={planta(k)}><rect x={60} y={66} width={780} height={116} rx={16} fill={ROJO} /><Tx x={450} y={155} tam={86} max={716} peso={900} a="middle" ls={-0.01}>PASÓ DE VERDAD</Tx></En>}
    {k >= 4 && <Tx x={450} y={272} tam={84} max={780} peso={800} a="middle" o={lim((k - 3) / 3)}>Hong Kong, 2024</Tx>}
  </g>
);
/** P1 · los quince pagos, a golpes, y los 25 millones */
const Pagos: React.FC<{ t: number }> = ({ t }) => {
  const v = n(t, T.veinticinco), W = 148, H = 128, G = 10;
  return (
    <svg width={900} height={1800} viewBox="0 0 900 1800">
      <Cabecera k={n(t, T.hongkong)} />
      {datos.golpes.map((g, i) => {
        const k = n(t, g), x = 60 + (i % 5) * (W + G), y = 312 + Math.floor(i / 5) * (H + G), dentro = lim((t - T.hongkong - 0.25 - i * 0.012) / 0.12);
        return (
          <g key={i} opacity={dentro}>
            <rect x={x} y={y} width={W} height={H} rx={14} fill="#141B2E" stroke="#2C3854" strokeWidth={4} />
            {k >= 0 && <En x={x + W / 2} y={y + H / 2} z={planta(k, 3)}><rect x={x} y={y} width={W} height={H} rx={14} fill={mez("#FF9A8C", ROJO, k / 6)} /><Tx x={x + W / 2} y={y + H / 2 + 28} tam={78} peso={900} a="middle" ls={-0.02}>{String(i + 1)}</Tx></En>}
          </g>
        );
      })}
      {v >= 0 && <En x={450} y={860} z={1 + 0.35 * (1 - paso(v, -1, 5))} o={lim(0.5 + v / 4)}><Tx x={450} y={984} tam={334} peso={900} a="middle" color={AMARILLO} ls={-0.04}>25</Tx></En>}
      {t >= T.veinticinco + 0.42 && <Tx x={450} y={1118} tam={150} max={780} peso={900} a="middle" color={AMARILLO} o={lim((t - T.veinticinco - 0.42) / 0.1)}>MILLONES</Tx>}
      {t >= T.veinticinco + 0.95 && <Tx x={450} y={1212} tam={74} max={780} peso={800} a="middle" o={lim((t - T.veinticinco - 0.95) / 0.15)}>de dólares, en 15 pagos</Tx>}
    </svg>
  );
};
/** P2 · todos falsos menos él. Las siluetas son de adorno: no se sabe cuántos eran */
const Silueta: React.FC<{ x: number; y: number; color: string; pelo: string }> = ({ x, y, color, pelo }) => (
  <g><rect x={x - 78} y={y + 52} width={156} height={100} rx={26} fill={color} /><rect x={x - 48} y={y - 62} width={96} height={104} rx={12} fill={color} /><rect x={x - 54} y={y - 84} width={108} height={36} rx={10} fill={pelo} /></g>
);
const BUSCA = (datos.busca as number[]); // cuándo pasa el marco por cada falso (tiempos.py)
const Policia: React.FC<{ t: number }> = ({ t }) => {
  const luz = lim((t - T.el) / 0.12), W = 250, H = 262, G = 15;
  const mira = t < T.el ? BUSCA.filter((a) => a <= t + 1e-4).length - 1 : -1;
  return (
    <svg width={900} height={1800} viewBox="0 0 900 1800">
      <defs><clipPath id="c">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={60 + (i % 3) * (W + G)} y={312 + Math.floor(i / 3) * (H + G)} width={W} height={H} rx={18} />)}</clipPath></defs>
      <Cabecera k={99} />
      <g clipPath="url(#c)">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 60 + (i % 3) * (W + G), y = 312 + Math.floor(i / 3) * (H + G), el = i === 5;
          return <g key={i}><rect x={x} y={y} width={W} height={H} fill={el ? mez("#1A2238", "#063D38", luz) : "#1A2238"} /><Silueta x={x + W / 2} y={y + 112} color={el ? mez("#6C7690", TURQUESA, luz) : "#6C7690"} pelo={el ? mez("#525C76", "#7FF0E2", luz) : "#525C76"} /></g>;
        })}
      </g>
      {luz > 0 && <En x={60 + 2 * (W + G) + W / 2} y={312 + H + G + H / 2} z={planta(n(t, T.el))}><rect x={60 + 2 * (W + G)} y={312 + H + G} width={W} height={H} rx={18} fill="none" stroke="#19E3CD" strokeWidth={12} /></En>}
      {[0, 1, 2, 3, 4].map((i) => <Sello key={i} x={60 + (i % 3) * (W + G) + W / 2} y={312 + Math.floor(i / 3) * (H + G) + 158} k={n(t, T.policia + i * 0.17)} txt="FALSO" tam={58} color={ROJO} rot={[-9, 6, -5, 8, -7][i]} fondo="#F5EBDD" />)}
      {[mira - 1, mira].filter((i) => i >= 0).map((i) => { const x = 60 + (i % 3) * (W + G), y = 312 + Math.floor(i / 3) * (H + G), k = n(t, BUSCA[i === mira ? i : i + 1]); return i === mira ? <En key={i} x={x + W / 2} y={y + H / 2} z={1 + 0.07 * (1 - paso(k, -1, 3))}><rect x={x} y={y} width={W} height={H} rx={18} fill="none" stroke="#fff" strokeWidth={12} /></En> : <rect key={i} x={x} y={y} width={W} height={H} rx={18} fill="none" stroke="#fff" strokeWidth={12} opacity={0.45 * (1 - lim(k / 4))} />; })}
      <Tx x={450} y={962} tam={78} max={780} peso={800} a="middle" color="#C9D3EA" o={lim((t - T.segun) / 0.15)}>Según la policía,</Tx>
      {t >= T.unico && <Tx x={450} y={1086} tam={122} max={780} peso={900} a="middle" o={lim((t - T.unico) / 0.12)}>el único real</Tx>}
      {t >= T.el - 0.36 && <text x={450} y={1216} textAnchor="middle" fill="#fff" opacity={lim((t - T.el + 0.36) / 0.12)} style={{ fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 134, letterSpacing: "-.03em", whiteSpace: "pre" }}>era <tspan fill={mez("#FFFFFF", "#10D9C2", luz)}>él</tspan></text>}
    </svg>
  );
};

// ---------- la llamada de verdad ----------
/** él, de bloques: pelo gris, gafas en la frente y collar */
const Retrato: React.FC<{ y: number; z?: number }> = ({ y, z = 1 }) => (
  <g transform={`translate(450 ${y}) scale(${z})`}>
    <circle r={250} fill="#E9F2FF" opacity={0.16} />
    <rect x={-150} y={120} width={300} height={130} rx={34} fill="#2F4070" /><rect x={-104} y={-150} width={208} height={260} rx={16} fill="#D08A5E" /><rect x={-114} y={-196} width={228} height={72} rx={20} fill="#C6C8CC" />
    <rect x={-92} y={-118} width={84} height={42} rx={8} fill={NEGRO} /><rect x={8} y={-118} width={84} height={42} rx={8} fill={NEGRO} />
    {[-1, 1].map((l) => <g key={l}><rect x={l * 50 - 22} y={-50} width={44} height={40} rx={6} fill="#F7F5F1" /><rect x={l * 50 - 11} y={-40} width={22} height={24} rx={4} fill="#1A120E" /></g>)}
    <rect x={-14} y={-14} width={28} height={48} rx={9} fill="#B9714A" /><path d="M-44 56H44Q30 94 0 94T-44 56z" fill="#3A0D10" /><rect x={-36} y={56} width={72} height={12} fill="#FBFAF5" />
    {[-120, -78, -36, 6, 48, 90].map((x, i) => <rect key={x} x={x} y={132 + 26 * Math.sin((i + 0.5) / 6 * Math.PI)} width={36} height={36} rx={9} fill={["#FF4F86", "#FFD23F", "#3FC46E"][i % 3]} />)}
  </g>
);
/** L1 · la ficha del jefe */
const Ficha: React.FC<{ t: number }> = ({ t }) => {
  const hundido = lim((t - T.llama + 0.07) / 0.07);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(#0B2A6B 0%, ${NEGRO} 78%)` }}>
      <svg width={900} height={1800} viewBox="0 0 900 1800">
        <Tx x={450} y={208} tam={196} peso={900} a="middle" ls={-0.02}>JEFE</Tx>
        <Tx x={450} y={320} tam={84} max={790} peso={800} a="middle" color="#CFE0FF">el número de siempre</Tx>
        <Retrato y={632} z={0.96} />
        <Boton x={110} y={1046} w={680} h={196} txt="LLAMAR" tam={132} color={VERDE} canto="#07692A" hundido={hundido} />
      </svg>
    </AbsoluteFill>
  );
};
/** L2 · LLAMANDO… → 00:01. Las letras, arriba del todo: con el jefe de verdad, del móvil solo asoma la parte de arriba */
const Llamando: React.FC<{ t: number }> = ({ t }) => {
  const coge = t >= T.conecta, puntos = 1 + (Math.floor((t - T.llama) * 5) % 3);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${mez("#0B2A6B", "#0B7A38", lim((t - T.conecta) / 0.1))} 0%, ${NEGRO} 78%)` }}>
      <svg width={900} height={1800} viewBox="0 0 900 1800">
        <Tx x={52} y={176} tam={138} peso={900} ls={-0.02}>JEFE</Tx>
        {coge ? <Tx x={848} y={176} tam={138} peso={900} a="end" ls={-0.02} color="#B9FFD2">{seg(t)}</Tx> : <><Tx x={400} y={172} tam={76} max={384} peso={900} ls={-0.02} color="#CFE0FF">LLAMANDO</Tx><Tx x={790} y={172} tam={76} peso={900} color="#CFE0FF">{"...".slice(0, puntos)}</Tx></>}
        <rect x={52} y={226} width={796} height={10} rx={5} fill="#fff" opacity={0.25} />
        {/* ondas mientras suena */}
        {!coge && [0, 1].map((i) => { const u = ((t - T.llama) * 1.1 + i / 2) % 1; return <circle key={i} cx={450} cy={640} r={250 + 150 * u} fill="none" stroke="#fff" strokeWidth={8} opacity={0.4 * (1 - u)} />; })}
        <Retrato y={640} />
        <Boton x={240} y={1290} w={420} h={150} txt="COLGAR" tam={84} color={ROJO} canto="#8E0A05" />
      </svg>
    </AbsoluteFill>
  );
};

export const Movil: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS + 1e-4;
  if (t < T.hongkong) return <Llamada f={f} />;
  if (t < T.segun) return <AbsoluteFill style={{ background: "#070B16" }}><Pagos t={t} /></AbsoluteFill>;
  if (t < T.regla + 0.2) return <AbsoluteFill style={{ background: "#070B16" }}><Policia t={t} /></AbsoluteFill>; // la ficha espera detrás de la regla
  if (t < T.llama + 0.06) return <Ficha t={t} />;
  return <Llamando t={t} />;
};

/** El móvil del jefe de verdad: lo lleva DEL REVÉS, así que en el vídeo esto se ve boca abajo */
export const MovilJefe: React.FC = () => {
  const t = useCurrentFrame() / FPS + 1e-4;
  const suena = t < T.conecta, apagado = t < T.suena;
  const late = suena ? 0.5 + 0.5 * Math.sin((t - T.suena) * 22) : 0;
  if (apagado) return <AbsoluteFill style={{ background: "#05070D" }} />;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${suena ? mez("#0B2A6B", "#1E56C8", late) : "#0A7A38"}, #04130A)` }}>
      <svg width={900} height={1800} viewBox="0 0 900 1800">
        <Tx x={450} y={430} tam={300} peso={900} a="middle" ls={-0.03}>TÚ</Tx>
        <Tx x={450} y={640} tam={150} peso={900} a="middle" color="#B9FFD2">{suena ? "LLAMA" : seg(t)}</Tx>
        <En x={450} y={1380} z={1 + 0.12 * late}><rect x={250} y={1180} width={400} height={400} rx={200} fill={suena ? VERDE : ROJO} /><path transform="translate(450 1390) scale(2.1)" fill="#fff" d="M-62 -4C-40 -34 40 -34 62 -4V20a8 8 0 0 1 -8 8H30a8 8 0 0 1 -8 -8V2H-22V20a8 8 0 0 1 -8 8H-54a8 8 0 0 1 -8 -8z" /></En>
      </svg>
    </AbsoluteFill>
  );
};
