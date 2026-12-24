// "Una tarta entre 4 pasteleros" · estilo kodekloud · voz de Adnan (guion 11 del lote de 30)
// Un solo dibujo: 8 capas. Primero son una IA que no cabe en una GPU; luego, la tarta de Marina; al final, las dos formas
// de repartirla. Cortada a lo alto = paralelismo de tensor; por parejas de capas = de pipeline.
// Colores: violeta = lo que se reparte (la IA o la tarta), cian = hablar o pasarse algo, ámbar = esperar.
// En las barras, 1 segmento = 1 capa: en el reparto 1 hablan en las 8 y no espera nadie; en el 2 hay 3 pases y el
// último espera a que estén hechas 6 de las 8. Se deduce del dibujo, no son cifras de rendimiento.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const NO = A("no", 0);
const TARJETA = A("tarjeta");
const TOCA = A("toca");
const MARINA = A("marina");
const TARTA = A("tarta", 0);
const OCHO = A("8|ocho");
const CUATRO = A("4|cuatro");
const PUEDE = A("puede", 0);
const TODOS = A("todos");
const MISMA = A("misma");
const CADA1 = A("cada", 0);
const CUARTO = A("cuarto");
const VAN = A("van");
const VEZ = A("vez");
const HABLAR = A("hablar");
const PARAR = A("parar");
const ENCAJEN = A("encajen");
const OPUEDE = A("puede", 1);
const DOS = A("dos", 0);
const PASEN = A("pasen");
const HABLAN = A("hablan");
const POCO = A("poco");
const ULTIMO = A("ultimo");
const BRAZOS = A("brazos");
const LLEGA = A("llega");
const PRIMERO = A("primero");
const PARA1 = A("paralelismo");
const TENSOR = A("tensor");
const SEGUNDO = A("segundo");
const PIPE = A("pipeline");
const TUBERIA = A("tuberia");
const GRANDES = A("grandes", 1);
const SISTEMAS = A("sistemas");
const MEZCLAR = A("mezclar");
const TU = A("tu");
const REPARTIRIAS = A("repartirias");
const CTA = A("sigueme");

const O2 = OPUEDE - 0.3; // "O…": empieza el segundo reparto
const FICHAS = A("lo", 0) - 0.12; // la tarta se convierte en la comparación

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const N4 = [0, 1, 2, 3], N8 = [0, 1, 2, 3, 4, 5, 6, 7];
const col = (k: number) => 240 + 200 * k; // los 4 puestos no se mueven en todo el vídeo
const SUELO = 1000; // base de la tarta
const PASO = 54; // alto de cada capa con su crema
const COC = 1078, COCH = 150; // pasteleros

// Cuándo queda hecha cada capa. Reparto 1: la 1 despacio y las demás seguidas. Reparto 2: dos por pastelero
const HECHA1 = N8.map((i) => (i === 0 ? VAN + 0.05 : HABLAR + 0.12 + (i - 1) * 0.225));
const PASES = [PASEN, HABLAN + 0.12, LLEGA - 0.5];
const HECHA2 = [DOS + 0.75, DOS + 1.1, PASES[0] + 0.65, PASES[0] + 0.95, PASES[1] + 0.7, BRAZOS + 0.05, LLEGA + 0.08, LLEGA + 0.3];
const DP = 0.5; // lo que tarda en pasar la tarta

// ---------- la tarta, en alzado ----------
type TartaP = { cx: number; w: number; base: number; paso: number; junta?: number; sep?: number; corte?: number; fondo?: string; lleno?: (i: number) => number; base0?: number; crema?: number; coronada?: number; plato?: number; op?: number; numeros?: (i: number) => number; partes?: 1 | 4; funde?: boolean };
const Tarta: React.FC<TartaP> = ({ cx, w, base, paso, junta = 6, sep = 0, corte = 0, fondo = C.fondo, lleno = () => 1, base0 = 0.2, crema = 1, coronada = 0, plato = 1, op = 1, numeros, partes = 4, funde = false }) => {
  const x = cx - w / 2;
  const h = paso - junta;
  const yDe = (i: number) => base - (i + 1) * paso + junta - sep * Math.floor(i / 2);
  const top = yDe(7);
  const n = Math.max(4, Math.round(w / 62));
  const p = w / n;
  let gotas = `M${x - 5} ${top + 2} Q${x - 5} ${top - 16} ${x + 14} ${top - 16} H${x + w - 14} Q${x + w + 5} ${top - 16} ${x + w + 5} ${top + 2}`;
  for (let k = n - 1; k >= 0; k--) gotas += ` q${-(p + 10 / n) / 2} ${k % 2 ? 34 : 18} ${-(p + 10 / n)} 0`;
  return (
    <g opacity={op}>
      <g opacity={plato}>
        <rect x={x - 22} y={base + 3} width={w + 44} height={11} rx={5} fill={C.gris} />
      </g>
      {N8.map((i) => {
        const f = clamp01(lleno(i));
        const y = yDe(i);
        return (
          <g key={i}>
            {crema > 0 && i > 0 && f > 0 && sep * (i % 2 ? 0 : 1) === 0 ? <rect x={x + 3} y={y + h - 1} width={(w - 6) * (funde || partes === 4 ? 1 : f)} height={junta + 2} fill={C.blanco} opacity={crema * (partes === 4 && f < 1 && funde ? f : 1)} /> : null}
            <rect x={x} y={y} width={w} height={h} rx={Math.min(10, h / 4)} fill={C.violeta} opacity={base0} />
            {/* los cuatro cuartos se llenan a la vez: cada uno, desde su borde izquierdo */}
            {f >= 1 ? <rect x={x} y={y} width={w} height={h} rx={Math.min(10, h / 4)} fill={C.violeta} /> : f > 0 && funde ? <rect x={x} y={y} width={w} height={h} rx={Math.min(10, h / 4)} fill={C.violeta} opacity={f} /> : f > 0 ? N4.slice(0, partes).map((j) => <rect key={j} x={x + (j * w) / partes} y={y} width={(w / partes) * f} height={h} rx={4} fill={C.violeta} />) : null}
            {numeros ? <text x={cx} y={y + h / 2 + 12} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={36} fill="#17132B" opacity={numeros(i)}>{i + 1}</text> : null}
          </g>
        );
      })}
      {coronada > 0 ? (
        <g opacity={coronada}>
          <path d={gotas + "Z"} fill={C.blanco} />
          <circle cx={cx} cy={top - 27} r={13} fill={C.violeta} />
          <path d={`M${cx} ${top - 38} q4 -14 16 -18`} fill="none" stroke={C.gris} strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : null}
      {corte > 0 ? [1, 2, 3].map((j) => <rect key={j} x={x + (j * w) / 4 - corte / 2} y={top - 18} width={corte} height={base - top + 19} fill={fondo} />) : null}
    </g>
  );
};

// ---------- pasteleros y tarjetas gráficas ----------
type Pose = "quieto" | "trabaja" | "espera";
const Pastelero: React.FC<{ cx: number; y: number; h: number; color: string; pose: Pose; op?: number }> = ({ cx, y, h, color, pose, op = 1 }) => (
  <g transform={`translate(${cx - (h * 12) / 28} ${y}) scale(${h / 28})`} opacity={op} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.300 8.600V6.200C3.800 6 4.300 1 8.500 1.700c1.200-2.200 5.800-2.200 7 0 4.200-.7 4.700 4.300.2 4.500v2.400z" />
    <path d="M8.300 8.600v2.600a3.700 3.700 0 0 0 7.400 0V8.600" />
    <path d="M4.500 27v-3.500a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6V27" />
    {pose === "trabaja" ? <path d="M5.600 20L2.200 13.500M18.400 20l3.400-6.500" /> : null}
    {pose === "espera" ? <path d="M6.300 21.200l10 3.600M17.700 21.200l-10 3.600" /> : null}
  </g>
);

const Grafica: React.FC<{ cx: number; cy: number; w: number; h: number; color?: string; op?: number; grande?: number; size?: number }> = ({ cx, cy, w, h, color = C.blanco, op = 1, grande = 0, size = 30 }) => {
  const x = cx - w / 2, y = cy - h / 2;
  const r = Math.min(14, h / 6);
  return (
    <g opacity={op}>
      {[0.22, 0.34, 0.46, 0.58, 0.7].map((f) => <rect key={f} x={x + w * f} y={y + h - 2} width={w * 0.07} height={6 + 14 * grande} rx={2} fill={color} />)}
      <rect x={x} y={y} width={w} height={h} rx={r} fill={C.caja2} stroke={color} strokeWidth={4} />
      {[-1, 1].map((s) => (
        <g key={s} opacity={grande} transform={`translate(${s < 0 ? x + 84 : x + w - 84} ${cy})`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round">
          <circle r={52} />
          <circle r={11} />
          {N4.map((k) => <path key={k} d="M0 -12 Q20 -24 12 -44" transform={`rotate(${k * 90})`} />)}
        </g>
      ))}
      <text x={cx} y={cy + size * 0.33} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} opacity={1 - grande}>GPU</text>
    </g>
  );
};

// Quién habla con quién: arcos por debajo de la fila. Todos con todos (6) o solo el de al lado (3)
const PARES = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]];
const Charla: React.FC<{ x: (k: number) => number; y: number; hondo: number; pares?: number[][]; k: (n: number) => number; viaja?: number; t: number; op?: number; grosor?: number }> = ({ x, y, hondo, pares = PARES, k, viaja = 0, t, op = 1, grosor = 5 }) => (
  <g opacity={op}>
    {pares.map(([a, b], n) => {
      const d = b - a, c = hondo * (0.4 + 0.6 * d) * 1.1;
      const ax = x(a) + (d - 2) * hondo * 0.12 + (d === 1 ? hondo * 0.3 : 0), bx = x(b) - (d - 2) * hondo * 0.12 - (d === 1 ? hondo * 0.3 : 0);
      const u0 = (t * 1.35 + n * 0.37) % 2;
      const u = u0 > 1 ? 2 - u0 : u0;
      const px = (1 - u) ** 2 * ax + 2 * u * (1 - u) * ((ax + bx) / 2) + u * u * bx;
      const py = y + 2 * u * (1 - u) * c;
      const s = Math.max(12, hondo * 0.24);
      return (
        <g key={n} opacity={k(n) > 0 ? 1 : 0}>
          <path d={`M${ax} ${y} Q${(ax + bx) / 2} ${y + c} ${bx} ${y}`} fill="none" stroke={C.cian} strokeWidth={grosor} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k(n)} />
          <rect x={px - s / 2} y={py - s / 2} width={s} height={s} rx={4} fill="#FFFFFF" opacity={viaja * (k(n) >= 1 ? 1 : 0)} />
        </g>
      );
    })}
  </g>
);

const Barra: React.FC<{ x: number; y: number; xb: number; w: number; h: number; n: number; nombre: string; color: string; op: number; size: number }> = ({ x, y, xb, w, h, n, nombre, color, op, size }) => (
  <div style={{ position: "absolute", left: 0, top: y, opacity: op }}>
    <div style={{ position: "absolute", left: x, top: h / 2, transform: "translateY(-50%)", fontFamily: HAND, fontSize: size, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>{nombre}</div>
    <div style={{ position: "absolute", left: xb, top: 0, width: w, height: h, display: "flex", gap: 6 }}>
      {N8.map((i) => <div key={i} style={{ flex: 1, borderRadius: 5, background: i < n ? color : C.linea }} />)}
    </div>
  </div>
);

// ---------- comparación final ----------
const FY = 490, FH = 790, FW = 450, XB = L + FW + 24;
const BASE = 1012;
const TA = { cx: L + FW / 2, w: 340, base: BASE, paso: 44, sep: 0 };
const TB = { cx: XB + 165, w: 262, base: BASE, paso: 41, sep: 8 };
const gax = (k: number) => TA.cx - TA.w / 2 + (TA.w / 4) * (k + 0.5);
const GB = XB + 372; // columna de las GPU del reparto 2
const gby = (k: number) => BASE - 41 + 3 - k * 90; // centro de cada pareja de capas
const MY = 1304, MH = 190;

export const TartaPasteleros: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const enIA = t < PUEDE;
  const r2 = t >= O2;
  const fin = t >= FICHAS;

  // La pila de capas: enorme dentro de la GPU, tarta junto a Marina, y repartida entre los cuatro puestos
  const q1 = TOCA - 0.05, q2 = MARINA - 0.2, q3 = PUEDE - 0.1, q4 = DOS - 0.15;
  const cx = t < q3 ? tramo(t, q2, 540, 632) : tramo(t, q3, 632, 540);
  const w = t < q3 ? tramo(t, q2, 520, 560) : tramo(t, q3, 560, 800);
  const base = tramo(t, q1, 1226, SUELO), paso = tramo(t, q1, 86, PASO), junta = tramo(t, q1, 8, 6);
  const esTarta = ease(t, TARTA - 0.05, 0.3);

  // Reparto 1
  const lleno1 = (i: number) => (t < O2 ? ease(t, HECHA1[i], i ? 0.2 : 0.75, (x) => x) : 1 - ease(t, O2, 0.3));
  const hechas1 = HECHA1.filter((a, i) => t >= a + (i ? 0.2 : 0.75)).length;
  const corte = (t < ENCAJEN ? 10 * ease(t, CADA1 - 0.05, 0.3) : 10 * (1 - ease(t, ENCAJEN - 0.05, 0.35)));

  // Reparto 2: la tarta va de puesto en puesto
  const viaje = PASES.reduce((s, p) => s + ease(t, p, DP, (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)), 0);
  const hechas2 = HECHA2.filter((a) => t >= a + 0.2).length;
  const abre = ease(t, q4, 0.5, (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2));
  const turno = t < q4 + 0.4 ? -1 : [PASES[0], PASES[1], PASES[2]].filter((p) => t >= p + DP * 0.7).length;
  const pasando = PASES.some((p) => t >= p && t < p + DP * 0.7);
  const pases = PASES.filter((p) => t >= p + 0.3).length;

  // De una tarta a dos tarjetas
  const m = (a: number, b: number) => tramo(t, FICHAS, a, b, 0.45);
  const mk = ease(t, FICHAS + 0.34, 0.2);
  const gpuA = ease(t, TENSOR - 0.05, 0.25), gpuB = ease(t, PIPE - 0.05, 0.25);
  const tubo = ease(t, TUBERIA - 0.1, 0.3);
  const sube = ((t - TUBERIA) * 0.42 + 10) % 1;

  const pose = (k: number): Pose => {
    if (t < TODOS) return "quieto";
    if (!r2) return t >= VAN && t < ENCAJEN + 0.2 ? "trabaja" : "quieto";
    if (k === turno && !pasando) return t > HECHA2[7] + 0.25 ? "quieto" : "trabaja";
    return k === 3 && t >= ULTIMO - 0.05 && turno < 3 ? "espera" : "quieto";
  };
  const tinta = (k: number) => {
    const p = pose(k);
    return p === "espera" ? C.ambar : p === "trabaja" || (!r2 && t >= TODOS - 0.05) ? C.blanco : t < PUEDE ? C.blanco : r2 && t < q4 ? C.blanco : C.gris;
  };
  const cocinan = ease(t, CUATRO - 0.05, 0.25);

  const nH = !r2 ? (t < HABLAR ? 0 : Math.max(1, hechas1)) : pases;
  const nE = !r2 ? 0 : Math.min(6, hechas2);
  const barras = ease(t, VAN - 0.05, 0.2);

  return (
    <Fondo>
      <Audio src={staticFile("mix/tarta-entre-pasteleros.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={76} out={TOCA - 0.24} lineas={[
        [pal("Hay", -1), pal("IA", -1, C.violeta), pal("tan", A("tan")), pal("grandes", A("grandes", 0))],
        [pal("que", A("que", 0)), pal("no", NO, C.violeta), pal("caben", A("caben"), C.violeta)],
      ]} />
      <Escribe y={310} size={70} out={MARINA - 0.24} lineas={[[pal("Toca", TOCA), pal("repartirlas", A("repartirlas"))]]} />
      <Escribe y={280} size={66} out={PUEDE - 0.24} lineas={[
        [pal("Marina", MARINA), pal("tiene", A("tiene")), pal("una", A("una", 1)), pal("tarta", TARTA, C.violeta)],
        [pal("y", A("y", 0)), pal("4", A("y", 0) + 0.08), pal("pasteleros", CUATRO)],
      ]} />
      <Escribe y={310} size={66} out={VAN - 0.24} lineas={[[pal("Todos", TODOS), pal("en", A("en", 1)), pal("la", A("la", 0)), pal("misma", MISMA, C.violeta), pal("capa", A("capa"), C.violeta)]]} />
      <Escribe y={280} size={66} out={O2 - 0.2} lineas={[
        [pal("A", VAN), pal("la", A("la", 1)), pal("vez,", VEZ), pal("pero", A("pero", 0)), pal("hablando", HABLAR, C.cian)],
        [pal("sin", A("sin"), C.cian), pal("parar", PARAR, C.cian)],
      ]} />
      <Escribe y={280} size={66} out={HABLAN - 0.24} lineas={[
        [pal("Dos", DOS, C.violeta), pal("capas", A("capas", 1), C.violeta), pal("cada", A("cada", 1)), pal("uno,", A("uno", 1))],
        [pal("en", PASEN), pal("cadena", PASEN + 0.12, C.cian)],
      ]} />
      <Escribe y={280} size={66} out={A("lo", 0) - 0.24} lineas={[
        [pal("Hablan", HABLAN, C.cian), pal("poco,", POCO, C.cian), pal("pero", A("pero", 1))],
        [pal("el", A("el")), pal("último", ULTIMO, C.ambar), pal("espera", BRAZOS, C.ambar)],
      ]} />
      <Escribe y={310} size={62} out={SISTEMAS - 0.4} lineas={[[pal("Cada", A("lo", 0)), pal("reparto", PRIMERO), pal("tiene", A("se", 1)), pal("nombre", A("llama"))]]} />
      <Escribe y={280} size={66} out={TU - 0.24} lineas={[
        [pal("Los", A("los")), pal("grandes", SISTEMAS)],
        [pal("mezclan", GRANDES), pal("los", A("suelen")), pal("dos", A("suelen") + 0.1)],
      ]} />
      <Escribe y={280} size={66} out={CTA - 0.24} lineas={[[pal("¿Tú", TU), pal("cómo", A("como", 1)), pal("la", A("como", 1) + 0.08)], [pal("repartirías?", REPARTIRIAS, C.violeta)]]} />
      <Escribe y={280} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Marina: junto a la tarta y luego arriba, la que decide el reparto */}
      <Persona x={tramo(t, q3, 176, 176)} y={tramo(t, q3, 690, 470)} color={C.blanco} size={tramo(t, q3, 140, 58)} at={MARINA - 0.05} out={FICHAS - 0.15} />
      <Texto x={tramo(t, q3, 176, 290)} y={tramo(t, q3, 858, 502)} size={40} ancla="centro" at={MARINA - 0.05} out={FICHAS - 0.15}>Marina</Texto>
      <Texto x={940} y={502} size={40} ancla="der" color={C.gris} at={PUEDE + 0.25} out={O2 - 0.1}>reparto 1</Texto>
      <Texto x={940} y={502} size={40} ancla="der" color={C.gris} at={O2 + 0.1} out={FICHAS - 0.15}>reparto 2</Texto>

      {/* Tarjetas de la comparación */}
      <Tarjeta x={L} y={FY} w={FW} h={FH} at={FICHAS + 0.24} />
      <Tarjeta x={XB} y={FY} w={FW} h={FH} at={FICHAS + 0.24} />
      <Tarjeta x={L} y={MY} w={W} h={MH} at={SISTEMAS - 0.2} />

      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* La GPU grande se parte en cuatro y cada una ocupa un puesto */}
        {t < CUATRO + 0.4
          ? N4.slice().reverse().map((k) => {
              const s = ease(t, q1 + 0.1, 0.55, (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2));
              const l = (a: number, b: number) => a + (b - a) * s;
              if (k > 0 && s === 0) return null;
              return <Grafica key={k} cx={l(540, col(k))} cy={l(1140, 1150)} w={l(900, 156)} h={l(236, 96)} grande={1 - clamp01(s * 2.5)} size={42} op={(1 - 0.6 * ease(t, q2, 0.3)) * (1 - cocinan)} />;
            })
          : null}

        {/* La pila de 8 capas: IA → tarta */}
        {t < q4 + 0.02 ? (
          <Tarta cx={cx} w={w} base={base} paso={paso} junta={junta} corte={corte} funde={t < VAN || t >= O2}
            lleno={(i) => (t < PUEDE + 0.6 ? 1 - ease(t, q3, 0.3) : lleno1(i))}
            crema={esTarta} plato={esTarta} coronada={t < PUEDE ? esTarta * (1 - ease(t, q3, 0.25)) : ease(t, ENCAJEN, 0.25) * (1 - ease(t, O2, 0.25))}
            numeros={enIA ? (i) => ease(t, OCHO - 0.2 + i * 0.06, 0.12) * (1 - ease(t, q3, 0.2)) : undefined} />
        ) : null}

        {/* Reparto 2: las capas se van de dos en dos al puesto de cada pastelero… */}
        {t >= q4 + 0.02 && !fin ? (
          <>
            {N8.map((i) => {
              const c = 540 + (col(Math.floor(i / 2)) - 540) * abre, ww = 800 + (172 - 800) * abre;
              return <rect key={i} x={c - ww / 2} y={SUELO - (i + 1) * PASO + 6} width={ww} height={PASO - 6} rx={10} fill={C.violeta} opacity={0.2 * (1 - ease(t, FICHAS - 0.2, 0.18))} />;
            })}
            {/* …y la tarta pasa por debajo, creciendo */}
            <Tarta cx={540 + (col(0) - 540) * abre + 200 * viaje} w={800 + (172 - 800) * abre} base={SUELO} paso={PASO} base0={0} partes={1} lleno={(i) => ease(t, HECHA2[i], 0.2, (x) => x)} coronada={ease(t, HECHA2[7] + 0.15, 0.15)} />
          </>
        ) : null}

        {/* Pasteleros */}
        {t >= CUATRO - 0.1 && !fin ? N4.map((k) => <Pastelero key={k} cx={col(k)} y={COC} h={COCH} color={tinta(k)} pose={pose(k)} op={ease(t, CUATRO - 0.05 + k * 0.08, 0.2)} />) : null}

        {/* Charla del reparto 1 (todos con todos) y del 2 (solo al pasar la tarta) */}
        {t >= HABLAR - 0.1 && t < O2 + 0.4 ? <Charla t={t} x={col} y={COC + COCH + 14} hondo={92} k={(n) => ease(t, HABLAR + n * 0.09, 0.2)} viaja={1} op={1 - ease(t, O2, 0.25)} /> : null}
        {r2 && !fin ? <Charla t={t} x={col} y={COC + COCH + 14} hondo={92} pares={PARES.slice(0, 3)} k={(n) => ease(t, PASES[n] - 0.02, 0.4)} op={1 - ease(t, FICHAS - 0.2, 0.18)} /> : null}

        {/* Comparación: la misma tarta, con sus dos cortes */}
        {fin ? (
          <>
            {/* Los grandes: sobre una misma tarta caen los dos cortes, primero el del 1 y luego el del 2 */}
            <Tarta cx={830} w={268} base={1470} paso={16} junta={3} sep={tramo(t, MEZCLAR + 0.02, 0, 6, 0.35)} corte={9 * ease(t, MEZCLAR - 0.35, 0.3)} fondo={C.caja} plato={0} crema={0} op={ease(t, SISTEMAS - 0.2, 0.2)} />
            <Tarta cx={m(col(3), TA.cx)} w={m(172, TA.w)} base={m(SUELO, TA.base)} paso={m(PASO, TA.paso)} coronada={1} corte={m(0, 9)} fondo={C.caja} plato={1} />
            <Tarta cx={m(col(3), TB.cx)} w={m(172, TB.w)} base={m(SUELO, TB.base)} paso={m(PASO, TB.paso)} sep={m(0, TB.sep)} coronada={1} />
            <Charla t={t} x={gax} y={1106} hondo={40} grosor={4} k={() => ease(t, FICHAS + 0.45, 0.25)} viaja={1} />
            {/* la cadena del 2: tres pases, que acaban siendo una tubería */}
            {[0, 1, 2].map((k) => <path key={k} d={`M${GB} ${gby(k) - 30} V${gby(k + 1) + 30}`} stroke={C.cian} strokeWidth={5 + 29 * tubo} opacity={ease(t, FICHAS + 0.45, 0.25)} />)}
            <g opacity={tubo}>
              <path d={`M${GB} ${gby(3) - 30} V${gby(3) - 58}`} stroke={C.cian} strokeWidth={34} />
              <path d={`M${GB} ${gby(0) + 30} V${gby(0) + 58}`} stroke={C.cian} strokeWidth={34} />
              {[gby(3) - 58, gby(0) + 58].map((y) => <rect key={y} x={GB - 26} y={y - 7} width={52} height={14} rx={5} fill={C.cian} />)}
              <rect x={GB - 9} y={gby(0) + 50 - 9 - sube * (gby(0) - gby(3) + 100)} width={18} height={18} rx={4} fill="#FFFFFF" />
            </g>
            {N4.map((k) => (
              <React.Fragment key={k}>
                <Pastelero cx={m(col(k), gax(k))} y={m(COC, 1032)} h={m(COCH, 68)} color={C.blanco} pose="quieto" op={1 - gpuA} />
                <Pastelero cx={GB} y={gby(k) - 33} h={66} color={k === 3 ? C.ambar : C.blanco} pose={k === 3 ? "espera" : "quieto"} op={ease(t, FICHAS + 0.3 + k * 0.05, 0.2) * (1 - gpuB)} />
                {gpuA > 0 ? <Grafica cx={gax(k)} cy={1066} w={74} h={56} op={gpuA} /> : null}
                {gpuB > 0 ? <Grafica cx={GB} cy={gby(k)} w={78} h={56} op={gpuB} color={k === 3 ? C.ambar : C.blanco} /> : null}
              </React.Fragment>
            ))}
          </>
        ) : null}
      </svg>

      {/* Gancho */}
      <Texto x={540} y={1310} size={48} ancla="centro" color={t >= TARJETA - 0.05 ? C.blanco : C.gris} out={TOCA - 0.1}>tarjeta gráfica (GPU)</Texto>
      <Texto x={820} y={800} size={48} color={C.violeta} at={NO} out={TOCA - 0.1}>no cabe</Texto>
      <Texto x={262} y={800} size={48} ancla="der" color={C.violeta} out={TOCA - 0.1}>la IA</Texto>

      {/* De cada pastelero a su cuarto */}
      {N4.map((k) => <Flecha key={k} de={[col(k), 1068]} a={[col(k), 1026]} at={CADA1 + k * 0.15} out={VAN - 0.1} color={C.blanco} dur={0.2} />)}

      {/* Medidores: 1 segmento = 1 capa */}
      <Barra nombre="hablan" color={C.cian} n={nH} x={140} xb={330} w={400} y={1384} h={40} size={42} op={barras * (1 - ease(t, FICHAS - 0.15, 0.2))} />
      <Barra nombre="esperan" color={C.ambar} n={nE} x={140} xb={330} w={400} y={1452} h={40} size={42} op={barras * (1 - ease(t, FICHAS - 0.15, 0.2))} />
      {[L, XB].map((x, k) => (
        <React.Fragment key={k}>
          <Barra nombre="hablan" color={C.cian} n={k ? 3 : 8} x={x + 26} xb={x + 176} w={248} y={1182} h={32} size={36} op={mk} />
          <Barra nombre="esperan" color={C.ambar} n={k ? 6 : 0} x={x + 26} xb={x + 176} w={248} y={1230} h={32} size={36} op={mk} />
        </React.Fragment>
      ))}
      <Texto x={760} y={1404} size={38} color={C.cian} at={HABLAR + 0.3} out={O2}>mucho</Texto>
      <Texto x={760} y={1472} size={38} color={C.gris} at={VEZ} out={O2}>nadie</Texto>
      <Texto x={760} y={1404} size={38} color={C.cian} at={POCO} out={FICHAS - 0.15}>poco</Texto>
      <Texto x={760} y={1472} size={38} color={C.ambar} at={ULTIMO} out={FICHAS - 0.15}>el último</Texto>

      {/* Nombres */}
      <Texto x={TA.cx} y={552} size={42} ancla="centro" color={C.gris} at={FICHAS + 0.34} out={PARA1 - 0.2}>reparto 1</Texto>
      <Texto x={TA.cx} y={530} size={38} ancla="centro" color={C.gris} at={PARA1}>paralelismo</Texto>
      <Texto x={TA.cx} y={580} size={48} ancla="centro" at={TENSOR - 0.15}>de tensor</Texto>
      <Texto x={XB + FW / 2} y={552} size={42} ancla="centro" color={C.gris} at={FICHAS + 0.34} out={SEGUNDO - 0.2}>reparto 2</Texto>
      <Texto x={XB + FW / 2} y={530} size={38} ancla="centro" color={C.gris} at={SEGUNDO}>paralelismo</Texto>
      <Texto x={XB + FW / 2} y={580} size={48} ancla="centro" at={A("de", 3) - 0.05}>de pipeline</Texto>
      <Texto x={GB - 44} y={1090} size={40} ancla="der" color={C.cian} at={TUBERIA - 0.05}>= tubería</Texto>

      <Texto x={L + 34} y={MY + 66} size={38} color={C.gris} at={SISTEMAS - 0.15}>sistemas grandes:</Texto>
      <Texto x={L + 34} y={MY + 124} size={48} at={MEZCLAR}>los dos a la vez</Texto>

      {/* Una sola selección a la vez */}
      <Seleccion x={280} y={540} w={520} h={508} at={NO - 0.1} out={TOCA - 0.25} color={C.violeta} />
      <Seleccion x={150} y={COC - 4} w={780} h={COCH + 8} at={CUATRO + 0.1} out={PUEDE - 0.3} color={C.blanco} />
      <Seleccion x={140} y={SUELO - 48} w={800} h={48} at={MISMA - 0.1} out={HABLAR - 0.3} color={C.blanco} r={14} />
      <Seleccion x={124} y={1380} w={800} h={48} at={HABLAR + 0.25} out={O2 - 0.1} color={C.cian} r={14} />
      <Seleccion x={154} y={SUELO - 2 * PASO + 6} w={172} h={2 * PASO - 6} at={DOS + 0.38} out={PASEN - 0.1} color={C.blanco} r={14} />
      <Seleccion x={764} y={COC - 6} w={152} h={COCH + 12} at={ULTIMO - 0.1} out={LLEGA + 0.05} color={C.ambar} />
      <Seleccion x={L} y={FY} w={FW} h={FH} at={PRIMERO + 0.15} out={SEGUNDO - 0.3} color={C.blanco} r={26} />
      <Seleccion x={XB} y={FY} w={FW} h={FH} at={SEGUNDO - 0.1} out={SISTEMAS - 0.4} color={C.blanco} r={26} />
      <Seleccion x={L} y={MY} w={W} h={MH} at={SISTEMAS} out={TU - 0.1} color={C.blanco} r={26} />
      <Seleccion x={L} y={FY} w={FW} h={FH} at={TU + 0.1} out={TU + 0.5} color={C.blanco} r={26} />
      <Seleccion x={XB} y={FY} w={FW} h={FH} at={TU + 0.7} out={CTA - 0.1} color={C.blanco} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
