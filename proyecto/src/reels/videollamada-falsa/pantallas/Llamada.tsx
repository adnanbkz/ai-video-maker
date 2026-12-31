// V1-V3 · la videollamada (900×1800). Cada persona son dos imágenes de casillas.py: el cuerpo con la cabeza lisa y la cara suelta.
// La cara se mueve AQUÍ: el fallo se ajusta sin volver a sacar nada de Blender.
import React from "react";
import { Img, staticFile } from "remotion";
import medidas from "../casillas.json";
import datos from "../tiempos.json";
import { AMARILLO, azar, Boton, En, FPS, fr, lim, NEGRO, paso, ROJO, T, TINTA, TURQUESA, Tx } from "./base";

export type Quien = keyof typeof medidas;
const CICLO = 30; // una cabezada, en fotogramas. Las cabezas están arriba justo en «A la vez»
const ATASCO = { a: datos.atasco[0], d: datos.atasco[1], n: datos.atasco[2] }; // ya-ya-ya
/** postura de la cabezada: 0 arriba … 15 abajo */
const postura = (f: number) => {
  const t = f / FPS;
  if (t >= ATASCO.a && t < ATASCO.a + ATASCO.d * ATASCO.n) f = fr("grito") + Math.round((ATASCO.a + ((t - ATASCO.a) % ATASCO.d)) * FPS); // se repite el mismo trozo
  const c = T.copia + 0.18; // las cabezas lisas, ya sin cara, dicen que sí una vez más
  const n = t < T.a_la_vez ? f - fr("a_la_vez") + 40 * CICLO : t < c ? 0 : Math.min(CICLO, f - Math.round(c * FPS));
  const u = n % CICLO;
  return u <= 15 ? u : CICLO - u;
};
/** cuánto abre la boca el falso, de 0 a 4: las sílabas de tiempos.json */
const boca = (t: number) => Math.round(4 * Math.max(0, ...datos.boca.map(([c, h, k]) => (Math.abs(t - c) < h ? k * Math.cos(((t - c) / h) * (Math.PI / 2)) ** 0.7 : 0))));
const dos = (n: number) => String(n).padStart(2, "0");
const cuerpo = (q: Quien, f: number) => staticFile(`videollamada-falsa/casillas/${q}/cuerpo_${dos(postura(f))}.jpg`);
const cara = (q: Quien, f: number) => {
  const t = f / FPS;
  const gesto = t >= T.a_la_vez ? (t >= T.cuelgas + 0.1 && t < T.colgar + 0.12 ? "baja" : "mira") : `${q === "jefe" ? `m${boca(t)}_` : ""}${dos(postura(f))}`; // cuando vas a colgar, los cinco miran el botón
  return staticFile(`videollamada-falsa/casillas/${q}/cara_${gesto}.png`);
};

// casillas: jefe grande arriba, cuatro debajo. La de TÚ va encima de la del jefe
export const SITIO: Record<Quien, [number, number, number, number]> = {
  jefe: [0, 70, 900, 690],
  marta: [0, 768, 446, 262],
  carlos: [454, 768, 446, 262],
  jose: [0, 1038, 446, 262],
  paco: [454, 1038, 446, 262],
};
const ORDEN: Quien[] = ["jefe", "marta", "carlos", "jose", "paco"];

type Caida = { x: number; y: number; rot: number; celo: number }; // desplazamiento en píxeles de la casilla, y grados
const PUESTA: Caida = { x: 0, y: 0, rot: 0, celo: 0 };
const COLGANDO: Caida = { x: 268, y: 104, rot: 21, celo: 1 }; // al empezar: al lado de la cabeza, medio fuera
const CAIDA: Caida = { x: 190, y: 210, rot: 8, celo: 0 }; // en «Y no es tu jefe»: más lejos; asoma por debajo del marco de las opciones
const mezcla = (a: Caida, b: Caida, u: number): Caida => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, rot: a.rot + (b.rot - a.rot) * u, celo: u > 0.02 ? b.celo : a.celo });

/** dónde está la cara del jefe en el segundo t */
const caraJefe = (t: number): Caida => {
  if (t < T.vuelve) return { ...COLGANDO, rot: COLGANDO.rot + 1.6 * Math.sin(t * 7.3) + 5 * Math.exp(-Math.max(0, t - T.golpecito) * 9) * (t >= T.golpecito ? Math.sin((t - T.golpecito) * 40) : 0), y: COLGANDO.y + 3 * Math.sin(t * 5.1) };
  if (t < T.cae) return mezcla(COLGANDO, PUESTA, paso(t, T.vuelve, T.vuelve + 0.1)); // clac
  const u = lim((t - T.cae) / 0.85);
  const b = mezcla(PUESTA, CAIDA, u * u * (3 - 2 * u)); // más despacio y más lejos
  const v = t - T.cae - 0.85;
  return v > 0 ? { ...b, rot: b.rot + 4 * Math.exp(-v * 3) * Math.sin(v * 9) + 1.2 * Math.sin(t * 6.1) } : b;
};
/** al colgar, las cinco caras tiemblan y caen al fondo de su casilla, una detrás de otra. `suelo` = lo que le falta para tocar el borde de abajo */
const alSuelo = (t: number, i: number, de: Caida, suelo: number): Caida => {
  const a = T.copia + i * 0.13, u = lim((t - a) / 0.3), v = t - a - 0.3;
  const tiembla = t < a ? 2.2 * lim((t - a + 0.4) / 0.4) * Math.sin(t * 95 + i) : 0;
  const bote = v > 0 ? 26 * Math.exp(-v * 9) * Math.abs(Math.sin(v * 17)) : 0;
  return { x: de.x + (i % 2 ? 22 : -20) * u + tiembla, y: de.y + (suelo - de.y) * u * u - bote, rot: de.rot + (i % 2 ? 17 : -14) * u, celo: 0 };
};

const Persona: React.FC<{ q: Quien; f: number; i: number }> = ({ q, f, i }) => {
  const [x, y, w, h] = SITIO[q];
  const t = f / FPS, m = medidas[q];
  const de = q === "jefe" ? caraJefe(t) : PUESTA;
  const c = t >= T.copia - 0.4 ? alSuelo(t, i, de, h * (1 - m.cy - m.h / 2) + h * 0.03) : de;
  const suelta = Math.min(1, (Math.abs(c.x) + Math.abs(c.y)) / 40); // sombra solo cuando está despegada
  const k = (t - ATASCO.a) / ATASCO.d, atasca = q === "jefe" && k >= 0 && k < ATASCO.n; // la imagen se atasca con la voz
  const salto = atasca ? (Math.floor(k) % 2 ? 13 : -13) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 14, background: "#9DBBC4" }}>
      <div style={{ position: "absolute", width: w, height: h, transform: salto ? `translateX(${salto}px)` : undefined }}>
        <Img src={cuerpo(q, f)} style={{ position: "absolute", width: w, height: h }} />
        <div style={{ position: "absolute", width: w, height: h, transformOrigin: `${m.cx * 100}% ${m.cy * 100}%`, transform: `translate(${c.x}px, ${c.y}px) rotate(${c.rot}deg)`, filter: suelta ? `drop-shadow(${-10 * suelta}px ${20 * suelta}px ${9 * suelta}px rgba(8,14,30,.55))` : undefined }}>
          <Img src={cara(q, f)} style={{ position: "absolute", width: w, height: h }} />
        </div>
        {/* el trozo de celo del que cuelga */}
        {c.celo > 0 && <div style={{ position: "absolute", left: (m.cx + m.w / 2) * w - 74, top: (m.cy - m.h / 2) * h + 62, width: 196, height: 50, background: "rgba(255,246,214,.78)", border: "2px solid rgba(255,255,255,.55)", boxSizing: "border-box", transform: "rotate(17deg)", boxShadow: "0 3px 6px rgba(0,0,0,.25)" }} />}
      </div>
      {/* bloques de imagen rota, en los bordes: la cara se tiene que ver */}
      {atasca && [0, 1, 2, 3, 4, 5].map((j) => { const r = Math.floor(k) * 10 + j; return <div key={j} style={{ position: "absolute", left: Math.floor(azar(r) * 14) * 64, top: (j % 2 ? 9 : 0) * 64 + Math.floor(azar(r + 50) * 2) * 64, width: 64 * (1 + Math.floor(azar(r + 90) * 3)), height: 32, background: ["#2F4070", "#F0A878", TURQUESA, "#DDE4F2"][r % 4], opacity: 0.85 }} />; })}
    </div>
  );
};

/** auricular de bloques, tumbado */
const Auricular: React.FC<{ x: number; y: number; z?: number }> = ({ x, y, z = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${z})`} fill="#fff"><path d="M-62 -4C-40 -34 40 -34 62 -4V20a8 8 0 0 1 -8 8H30a8 8 0 0 1 -8 -8V2H-22V20a8 8 0 0 1 -8 8H-54a8 8 0 0 1 -8 -8z" /></g>
);

/** «cargando»: ocho bloques en rueda */
const Cargando: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>{[...Array(8)].map((_, i) => { const a = (i / 8) * 2 * Math.PI; return <rect key={i} x={Math.cos(a) * 52 - 13} y={Math.sin(a) * 52 - 13} width={26} height={26} rx={6} fill="#fff" opacity={0.2 + 0.8 * ((((i - Math.floor(t * 12)) % 8) + 8) % 8) / 7} />; })}</g>
);
/** ¿está el cursor encima de la C («Decir que se corta»)? */
const enLaC = (t: number) => t >= T.crono && t < T.respuesta && (datos.duda as [number, string][]).filter(([a]) => a <= t + 1e-6).pop()?.[1] === "C";

export const Llamada: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const banda = t < T.opciones;
  const tira = lim((t - T.cae - 0.27) / 0.26); // al caer, la cara le da a la banda y se la lleva por delante: si no, le tapa la boca
  const hundido = lim((t - T.colgar + 0.06) / 0.08) * (1 - lim((t - T.colgar - 0.1) / 0.12));
  const late = 1 + 0.02 * Math.max(0, Math.sin(t * 9));
  const corta = enLaC(t);
  const fin = lim((t - T.colgar - 0.03) / 0.1); // colgada: la imagen se queda parada y sin color
  const negro = T.hongkong - 0.24;
  return (
    <div style={{ position: "absolute", inset: 0, background: TINTA }}>
      <div style={{ position: "absolute", inset: 0, filter: fin ? `saturate(${1 - 0.5 * fin}) brightness(${1 - 0.16 * fin})` : undefined }}>
        {ORDEN.map((q, i) => <Persona key={q} q={q} f={f} i={i} />)}
      </div>
      <svg width={900} height={1800} viewBox="0 0 900 1800" style={{ position: "absolute" }}>
        {/* cobertura y batería, sin letras. Con las opciones se quitan: el marco las cortaba por la mitad */}
        <g fill="#DDE4F2" opacity={1 - lim((t - T.acerca) / 0.3)}>{[0, 1, 2, 3].map((i) => <rect key={i} x={690 + i * 17} y={50 - i * 8} width={11} height={8 + i * 8} rx={2} />)}<rect x={778} y={24} width={66} height={34} rx={8} fill="none" stroke="#DDE4F2" strokeWidth={5} /><rect x={785} y={31} width={42} height={20} rx={3} /><rect x={848} y={34} width={7} height={14} rx={2} /></g>
        <g opacity={1 - fin}>
          <rect x={14} y={84} width={196} height={84} rx={14} fill="rgba(5,8,18,.82)" />
          <Tx x={112} y={148} tam={60} peso={900} a="middle" ls={0}>JEFE</Tx>
          {/* TÚ: el único de verdad. En la C, se queda cargando */}
          <rect x={690} y={84} width={196} height={196} rx={18} fill={corta ? "#27304A" : TURQUESA} stroke="#fff" strokeWidth={6} />
          {corta ? <Cargando x={788} y={182} t={t} /> : <Tx x={788} y={216} tam={96} peso={900} a="middle" color={NEGRO}>TÚ</Tx>}
        </g>
        {tira < 1 && (
          <En x={450} y={694} z={late * (1 - 0.12 * tira)} rot={11 * tira} dy={190 * tira * tira} dx={-30 * tira} o={1 - tira ** 2.5}>
            <rect x={16} y={630} width={868} height={122} rx={16} fill={AMARILLO} stroke={NEGRO} strokeWidth={7} />
            <Tx x={450} y={722} tam={90} max={826} peso={900} a="middle" color={NEGRO} ls={-0.025}>¡PAGA 90.000 € YA!</Tx>
          </En>
        )}
        {/* botones: micro, cámara y colgar */}
        <g opacity={1 - fin}>
          {[78, 214].map((x) => <rect key={x} x={x - 56} y={1322} width={112} height={112} rx={26} fill={corta ? "#8E0A05" : "#27304A"} />)}
          <g fill="#C9D3EA"><rect x={66} y={1346} width={24} height={40} rx={10} /><path d="M54 1374a24 24 0 0 0 48 0" fill="none" stroke="#C9D3EA" strokeWidth={6} /><rect x={75} y={1396} width={6} height={18} /><rect x={184} y={1358} width={42} height={40} rx={8} /><path d="M230 1372l20 -12v36l-20 -12z" /></g>
          {corta && [78, 214].map((x) => <path key={x} d={`M${x - 34} 1344l68 68`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}
        </g>
        {banda ? (
          <g><rect x={470} y={1322} width={410} height={132} rx={22} fill="#8E0A05" /><rect x={470} y={1306} width={410} height={132} rx={22} fill={ROJO} /><Auricular x={675} y={1376} z={1.05} /></g>
        ) : (
          <g opacity={1 - lim((t - T.colgar - 0.3) / 0.15)}><Boton x={470} y={1306} w={410} h={132} txt="COLGAR" tam={78} color={ROJO} canto="#8E0A05" hundido={hundido} /></g>
        )}
      </svg>
      {t > negro && <div style={{ position: "absolute", inset: 0, background: NEGRO, opacity: lim((t - negro) / 0.12) }} />}
    </div>
  );
};
