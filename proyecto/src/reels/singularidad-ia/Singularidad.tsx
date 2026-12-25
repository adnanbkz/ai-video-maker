// "¿Ha llegado la singularidad?" · estilo kodekloud · voz de Adnan (guion 19 del lote de 30)
// Un solo dibujo: 27 casillas de una hora. Son torre (1 frente a 27), jornadas de 8, una máquina y, al final, la barra
// que explica el "aún no". 1 casilla = 1 hora siempre.
// Colores: cian = la IA y lo que hace; violeta = Marcos; ámbar = lo que falla o se escapa.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { Arranque, C, Escribe, Flecha, Fondo, HAND, Marca, MONO, P, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const UNA = A("una", 0);
const V27 = A("27");
const MENOS = A("menos");
const ENCARGO = A("encargo");
const METR = A("metr");
const MARCOS = A("marcos", 0);
const PROGRAMA = A("programa");
const DELEGAR = A("delegar", 0);
const RECADO = A("recado");
const DELEGAR2 = A("delegar", 1);
const TRES = A("tres");
const JORNADAS = A("jornadas");
const SING = A("singularidad", 1);
const MOMENTO = A("momento");
const MAQ = A("maquinas", 0);
const DISENEN = A("disenen");
const MEJORES = A("mejores");
const RAPIDO = A("rapido");
const PODAMOS = A("podamos");
const ESTAMOS = A("estamos");
const NO = A("no", 1);
const CON = A("con");
const ENCARGOS = A("encargos");
const ACIERTA = A("acierta");
const MITAD = A("mitad");
const TAREAS = A("tareas");
const MARCOS2 = A("marcos", 1);
const DECIDE = A("decidiendo");
const CUALES = A("cuales");
const MERECEN = A("merecen");
const TU = A("tu");
const SI = A("si");
const NO3 = A("no", 2);
const DIMELO = A("dimelo");
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;

// Giros del dibujo
const G1 = DELEGAR2 - 0.05; // torre → jornadas
const G2 = SING - 0.3; // jornadas → máquina
const G3 = CON - 0.05; // máquina → barra
const G4 = CTA - 0.1; // sí/no → conclusión

// ---------- las 27 casillas ----------
type R = [number, number, number, number]; // x, y, w, h
const TX = 690, TB = 1375, TP = 29; // torre: x, base y paso
const torre = (i: number): R => [TX, TB - (i + 1) * TP, 260, 24];
const DW = 213, DX = (d: number) => L + d * (DW + 24), DY = 720;
const dia = (d: number, r: number): R => [DX(d) + 16, DY + 20 + (7 - r) * 66, DW - 32, 56];
const M1: P = [175, 1290];
const chip = (i: number): R => [M1[0] - 41 + (i % 3) * 29, M1[1] - 40 + Math.floor(i / 3) * 9, 24, 6];
const barra = (i: number): R => [L + 30 + i * 32.15, 578, 26, 52];
const mezcla = (t: number, t0: number, a: R, b: R, dur = 0.55): R => a.map((v, k) => tramo(t, t0, v, b[k], dur)) as R;
const casilla = (t: number, i: number): R => {
  const d = Math.floor(i / 8);
  if (t < G2) return mezcla(t, G1 + d * 0.12, torre(i), dia(d, i % 8));
  if (t < G3) return mezcla(t, G2, dia(d, i % 8), chip(i));
  return mezcla(t, G3, chip(i), barra(i));
};
const Caja: React.FC<{ r: R; color: string; o?: number }> = ({ r, color, o = 1 }) => (
  <div style={{ position: "absolute", left: r[0], top: r[1], width: r[2], height: r[3], borderRadius: Math.min(7, r[3] / 4), background: color, opacity: o }} />
);

// ---------- máquinas que dibujan máquinas ----------
// El contorno se traza con un brazo que sale de la máquina anterior; al acabar, el brazo queda como unión
const Maquina: React.FC<{ c: P; s: number; at: number; dur: number; desde?: P; out: number; apagada: number }> = ({ c, s, at, dur, desde, out, apagada }) => {
  const { t } = useT();
  if (t < at) return null;
  const k = desde ? ease(t, at, dur) : 1;
  const [x, y] = [c[0] - s / 2, c[1] - s / 2];
  const q = k * 4, l = Math.min(3, Math.floor(q)), f = q - l;
  const punta: P = [[x, y + s * (1 - f)], [x + s * f, y], [x + s, y + s * f], [x + s * (1 - f), y + s]][l] as P;
  const color = apagada > 0.5 ? C.gris : C.cian;
  const hecho = desde ? ease(t, at + dur * 0.8, 0.2) : 1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) * (1 - 0.6 * apagada) }}>
      <rect x={x} y={y} width={s} height={s} rx={14} fill={C.caja2} opacity={hecho} />
      {[0.25, 0.5, 0.75].map((p) => (
        <path key={p} opacity={hecho} stroke={color} strokeWidth={5} strokeLinecap="round" d={`M${x + s * p} ${y - 14}v10M${x + s * p} ${y + s + 4}v10M${x - 14} ${y + s * p}h10M${x + s + 4} ${y + s * p}h10`} />
      ))}
      <path d={`M${x} ${y + s}V${y}H${x + s}V${y + s}Z`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={k < 1 ? 1 : apagada > 0.5 ? "0.03 0.02" : undefined} strokeDashoffset={k < 1 ? 1 - k : 0} />
      <text x={c[0]} y={c[1] + s * 0.14} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={s * 0.42} fill={color} opacity={hecho}>IA</text>
      {desde ? <line x1={desde[0]} y1={desde[1]} x2={punta[0]} y2={punta[1]} stroke={k < 1 ? C.blanco : color} strokeWidth={5} strokeLinecap="round" /> : null}
      {desde && k < 1 ? <circle cx={punta[0]} cy={punta[1]} r={11} fill={C.blanco} /> : null}
    </svg>
  );
};

const Marcas: React.FC<{ tipo: "ok" | "mal" | "lupa"; x: number; y: number; size: number; color: string; o?: number }> = ({ tipo, x, y, size, color, o = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={tipo === "lupa" ? 2 : 3.4} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: o }}>
    {tipo === "ok" ? <path d="M4 13l5.500 5.500L20 6.500" /> : tipo === "mal" ? <path d="M5.500 5.500l13 13M18.500 5.500l-13 13" /> : <><circle cx="10" cy="10" r="7" /><path d="M15.200 15.200L21.500 21.500" /></>}
  </svg>
);

const BIEN = [true, false, true, true, false, false, true, false, false, true]; // 5 y 5
const orden = BIEN.map((b, i) => BIEN.slice(0, i).filter((v) => v === b).length);
const TW = 156, TH = 120, tile = (i: number): P => [L + 30 + (i % 5) * (TW + 21), 780 + Math.floor(i / 5) * (TH + 20)];

export const Singularidad: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Marcos: siempre el mismo, cambia de sitio
  const mx = t < G2 ? tramo(t, G1, 200, 160) : t < G3 ? tramo(t, G2, 160, 190) : tramo(t, G3, 190, 160);
  const my = t < G2 ? tramo(t, G1, 560, 500) : t < G3 ? tramo(t, G2, 500, 850) : tramo(t, G3, 850, 1140);
  const marcosO = 1 - 0.65 * (ease(t, G3, 0.3) - ease(t, MARCOS2 - 0.1, 0.25));

  // El recado: 1 casilla, a la misma escala que las otras 27
  const GR = RECADO + 0.24;
  const rec = mezcla(t, GR, [100, TB - TP, 260, 24], [310, 562, DW - 32, 56], 0.45);
  const recOut = G2 - 0.05;

  // El marco de lo que Marcos puede seguir → tarjeta de los 10 encargos
  const fy = tramo(t, G3, 820, 690), fw = tramo(t, G3, 620, W), fh = tramo(t, G3, 560, 380);
  const apaga = ease(t, NO, 0.15);

  // Lupa que repasa los 10 encargos
  const lk = ease(t, TAREAS, 1.0, (x) => x) * 9;
  const orden2 = [0, 1, 2, 3, 4, 9, 8, 7, 6, 5];
  const li = Math.min(8, Math.floor(lk)), a0 = tile(orden2[li]), a1 = tile(orden2[li + 1]);
  const lupa: P = [a0[0] + (a1[0] - a0[0]) * (lk - li) + TW - 30, a0[1] + (a1[1] - a0[1]) * (lk - li) + TH - 30];

  return (
    <Fondo>
      <Audio src={staticFile("mix/singularidad-ia.wav")} />
      <Marca />

      {/* Títulos */}
      <Arranque tema="La singularidad" out={ENCARGO - 0.4} lineas={[
        [["¿Cuánto trabajo puede"]],
        [["hacer una IA sola?", C.cian]],
      ]} />
      <Escribe y={270} size={66} out={MARCOS - 0.42} lineas={[
        [pal("El", ENCARGO - 0.14), pal("encargo", ENCARGO), pal("que", A("que", 0)), pal("una", A("una", 1)), pal("IA", A("ella"), C.cian)],
        [pal("saca", A("sacar")), pal("sola", A("sola"))],
      ]} />
      <Escribe y={310} size={70} out={DELEGAR - 0.27} lineas={[[pal("Marcos", MARCOS, C.violeta), pal("programa", PROGRAMA)]]} />
      <Escribe y={270} size={66} out={SING - 0.45} lineas={[
        [pal("De", DELEGAR), pal("un", A("un", 0)), pal("recado", RECADO)],
        [pal("a", DELEGAR2 - 0.12), pal("más", A("mas")), pal("de", A("mas") + 0.15), pal("tres", TRES, C.cian), pal("jornadas", JORNADAS - 0.05, C.cian)],
      ]} />
      <Escribe y={310} size={74} out={MAQ - 0.27} lineas={[[pal("La", SING - 0.18), pal("singularidad", SING, C.cian)]]} />
      <Escribe y={270} size={66} out={ESTAMOS - 0.27} lineas={[
        [pal("Máquinas", MAQ), pal("que", DISENEN - 0.1), pal("diseñan", DISENEN)],
        [pal("máquinas", A("maquinas", 1), C.cian), pal("mejores", MEJORES, C.cian)],
      ]} />
      <Escribe y={300} size={78} out={ACIERTA - 0.27} lineas={[[pal("¿Estamos", ESTAMOS), pal("ahí?", A("ahi", 1)), pal("No", NO, C.ambar)]]} />
      <Escribe y={310} size={74} out={TAREAS - 0.27} lineas={[[pal("Acierta", ACIERTA), pal("la", ACIERTA + 0.18), pal("mitad", MITAD, C.ambar)]]} />
      <Escribe y={310} size={70} out={MARCOS2 - 0.13} lineas={[[pal("Se", TAREAS), pal("pueden", TAREAS + 0.15), pal("comprobar", TAREAS + 0.35)]]} />
      <Escribe y={310} size={66} out={TU - 0.27} lineas={[[pal("Marcos", MARCOS2 + 0.14, C.violeta), pal("sigue", A("sigue")), pal("decidiendo", DECIDE)]]} />
      <Escribe y={270} size={72} out={CTA - 0.27} lineas={[
        [pal("¿Tú", TU), pal("crees", A("crees")), pal("que", A("crees") + 0.15)],
        [pal("lo", A("lo", 1)), pal("veremos?", A("veremos"))],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias"), C.cian)]]} />

      {/* 1 · Una hora frente a 27, a la misma escala */}
      <div style={{ opacity: vis(t, -1, G1) }}>
        {Array.from({ length: 27 }, (_, i) => <Caja key={i} r={torre(i)} color={C.linea} />)}
      </div>
      <Texto x={230} y={1415} size={38} ancla="centro" color={C.blanco} out={MARCOS - 0.3}>antes</Texto>
      <Texto x={540} y={1490} size={40} ancla="centro" color={C.gris} out={MARCOS - 0.4}>horas de trabajo que hace sola</Texto>
      <Texto x={TX + 130} y={1415} size={38} ancla="centro" color={C.blanco} out={G1}>ahora</Texto>
      <Texto x={TX + 130} y={538} size={92} ancla="centro" tipo="dato" color={C.gris} out={V27 - 0.15}>? h</Texto>
      <Flecha de={[375, 1235]} a={[665, 640]} at={MENOS - 0.1} dur={0.5} out={MARCOS - 0.3} color={C.blanco} />
      <Texto x={300} y={850} size={44} ancla="centro" at={MENOS} out={MARCOS - 0.3}>en menos</Texto>
      <Texto x={300} y={908} size={44} ancla="centro" at={A("dos")} out={MARCOS - 0.3}>de dos años</Texto>
      <Tarjeta x={L} y={500} w={530} h={178} at={METR - 0.1} out={MARCOS - 0.3}>
        <div style={{ position: "absolute", left: 28, top: 26, fontFamily: MONO, fontWeight: 700, fontSize: 76, lineHeight: 1, color: C.blanco }}>METR</div>
        <div style={{ position: "absolute", left: 28, top: 118, fontFamily: HAND, fontSize: 34, lineHeight: 1, color: C.gris, whiteSpace: "nowrap", opacity: ease(t, METR + 0.15, 0.2) }}>organización que lo mide</div>
      </Tarjeta>
      <Maquina c={[545, 1285]} s={132} at={A("ella") - 0.05} dur={0.2} out={G1 - 0.05} apagada={0} />
      {/* METR mide: regla con una marca por hora */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, A("mide") - 0.35, G1) }}>
        {Array.from({ length: 28 }, (_, i) => {
          const y = TB - 2 - i * TP;
          return <line key={i} x1={i % 9 ? 984 : 974} x2={1000} y1={y} y2={y} stroke={C.blanco} strokeWidth={3} opacity={ease(t, A("mide") - 0.35 + i * 0.018, 0.08)} />;
        })}
      </svg>

      {/* 2 · Marcos: de un recado a más de tres jornadas */}
      <div style={{ opacity: t >= G2 && t < G3 + 0.6 ? 0 : marcosO }}>
        <Persona x={mx} y={my} nombre="Marcos" size={112} at={MARCOS - 0.1} out={TU - 0.25} />
      </div>
      <Tarjeta x={320} y={580} w={210} h={110} at={PROGRAMA - 0.05} out={G1 - 0.05}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 60, color: C.gris }}>{"</>"}</div>
      </Tarjeta>
      <Flecha de={[200, 745]} a={[200, 1225]} at={DELEGAR - 0.1} dur={0.35} out={RECADO + 0.1} />
      <Paquete puntos={[[200, 760], [200, 1200]]} at={DELEGAR + 0.1} dur={0.55} />
      <Texto x={tramo(t, GR, 230, 310 + (DW - 32) / 2, 0.45)} y={tramo(t, GR, 1415, 652, 0.45)} size={38} ancla="centro" at={RECADO - 0.05} out={recOut}>un recado</Texto>
      <Caja r={rec} color={C.cian} o={vis(t, -1, recOut)} />
      <Texto x={tramo(t, GR, 230, 310 + (DW - 32) / 2, 0.45)} y={tramo(t, GR, 1288, 518, 0.45)} size={64} ancla="centro" tipo="dato" color={C.cian} out={recOut}>1 h</Texto>
      <Flecha de={[545, 590]} a={[690, 590]} at={G1 + 0.35} out={recOut} color={C.blanco} />
      <Texto x={tramo(t, G1 + 0.4, TX + 130, 860, 0.4)} y={tramo(t, G1 + 0.4, 538, 560, 0.4)} size={92} ancla="centro" tipo="dato" color={C.cian} at={V27} out={recOut}>27 h</Texto>
      <Texto x={860} y={646} size={40} ancla="centro" tipo="dato" color={C.gris} at={JORNADAS} out={recOut}>8 + 8 + 8 + 3</Texto>
      {[0, 1, 2, 3].map((d) => (
        <React.Fragment key={d}>
          <Tarjeta x={DX(d)} y={DY} w={DW} h={636} at={G1 + 0.2 + d * 0.1} out={G2 - 0.05} />
          <div style={{ opacity: vis(t, G1 + 0.2 + d * 0.1, G2 - 0.05) }}>
            {Array.from({ length: 8 }, (_, r) => <Caja key={r} r={dia(d, r)} color={C.fila} />)}
          </div>
          <Texto x={DX(d) + DW / 2} y={DY + 592} size={48} tipo="dato" ancla="centro" color={C.cian} at={G1 + 0.5 + d * 0.12} out={G2 - 0.05}>{d < 3 ? "8 h" : "3 h"}</Texto>
          <Texto x={DX(d) + DW / 2} y={DY + 676} size={36} ancla="centro" color={d < 3 ? C.blanco : C.gris} at={TRES - 0.1 + d * 0.12} out={G2 - 0.05}>{d < 3 ? `jornada ${d + 1}` : "y pico"}</Texto>
        </React.Fragment>
      ))}

      {/* 3 · Máquinas que diseñan máquinas, hasta salirse del marco de Marcos → 4 · los 10 encargos */}
      <div style={{ position: "absolute", left: L, top: fy, width: fw, height: fh, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `${t < G3 + 0.2 ? 4 : 2}px solid ${t < G3 + 0.2 ? C.violeta : C.linea}`, opacity: ease(t, G2 + 0.1, 0.25), zIndex: 0 }} />
      <Texto x={L + 6} y={1428} size={38} color={C.violeta} at={MOMENTO} out={G3 - 0.1}>lo que Marcos puede seguir</Texto>
      {/* Marcos va por encima del marco */}
      {t >= G2 && t < G3 + 0.6 ? <div style={{ opacity: marcosO }}><Persona x={mx} y={my} nombre="Marcos" size={112} /></div> : null}
      <Maquina c={M1} s={112} at={G2 + 0.5} dur={0.2} out={G3 - 0.1} apagada={0} />
      <Maquina c={[395, 1150]} s={164} at={DISENEN} dur={0.62} desde={[231, 1240]} out={G3 - 0.1} apagada={apaga} />
      <Maquina c={[635, 935]} s={222} at={A("tan", 0)} dur={0.38} desde={[477, 1075]} out={G3 - 0.1} apagada={apaga} />
      <Maquina c={[864, 625]} s={268} at={A("que", 4)} dur={0.24} desde={[700, 822]} out={G3 - 0.1} apagada={apaga} />
      <Texto x={872} y={1130} size={40} ancla="centro" color={C.ambar} at={PODAMOS} out={ESTAMOS - 0.1}>se le escapan</Texto>

      {/* 4 · El encargo de 27 h, plegado en una barra */}
      <Tarjeta x={L} y={482} w={W} h={176} at={G3} />
      <div style={{ opacity: ease(t, G3, 0.2) }}>{Array.from({ length: 27 }, (_, i) => <Caja key={i} r={barra(i)} color={C.linea} />)}</div>
      <Texto x={L + 30} y={532} size={38} at={G3}>La IA sola, según METR</Texto>
      <Texto x={L + W - 30} y={532} size={64} tipo="dato" ancla="der" color={C.cian} at={ENCARGOS}>27 h</Texto>

      {/* Las 27 casillas, por encima de todo lo que ocupan */}
      {Array.from({ length: 27 }, (_, i) => (
        <Caja key={i} r={casilla(t, i)} color={C.cian} o={ease(t, V27 + i * 0.026, 0.08) * (1 - ease(t, G2 + 0.5, 0.2) + ease(t, G3 - 0.1, 0.15))} />
      ))}

      <Texto x={L + 30} y={fy + 45} size={38} color={C.gris} at={G3 + 0.15} out={TAREAS - 0.4}>10 encargos así</Texto>
      <Texto x={L + 30} y={735} size={38} at={TAREAS - 0.18}>Acierta la mitad</Texto>
      <Texto x={L + W - 30} y={735} size={50} tipo="dato" ancla="der" at={MITAD + 0.1}>5 de 10</Texto>
      {BIEN.map((b, i) => {
        const [x, y] = tile(i);
        const r = (b ? ACIERTA : MITAD) + 0.05 + orden[i] * 0.07;
        const visto = t > TAREAS + (orden2.indexOf(i) / 9) * 1.0 && t < MARCOS2 + 0.1;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x, top: y + fy - 690, width: TW, height: TH, boxSizing: "border-box", borderRadius: 14, background: C.fila, border: `4px solid ${visto ? C.blanco : C.fila}`, opacity: ease(t, G3 + 0.2 + (i % 5) * 0.05, 0.2) }} />
            <Marcas tipo={b ? "ok" : "mal"} x={x + TW / 2} y={y + TH / 2} size={74} color={b ? C.cian : C.ambar} o={ease(t, r, 0.12)} />
          </React.Fragment>
        );
      })}
      <Marcas tipo="lupa" x={lupa[0]} y={lupa[1]} size={92} color={C.blanco} o={vis(t, TAREAS - 0.15, MARCOS2 - 0.1)} />

      {/* Marcos decide qué tareas merecen la pena */}
      <Flecha de={[272, 1225]} a={[318, 1225]} at={MARCOS2 + 0.1} out={TU - 0.25} />
      {[0, 1, 2].map((i) => {
        const x = 338 + i * 228, si = i !== 1;
        const elegida = ease(t, [DECIDE, DECIDE + 0.3, CUALES][i], 0.2);
        return (
          <div key={i} style={{ opacity: 1 - (si ? 0 : 0.65 * elegida) }}>
            <Tarjeta x={x} y={1142} w={208} h={166} nivel={2} at={MARCOS2 + i * 0.12} out={TU - 0.25} borde={si && elegida > 0.5 ? C.violeta : undefined}>
              <div style={{ position: "absolute", left: 24, top: 22, fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.blanco }}>tarea</div>
              <div style={{ position: "absolute", left: 24, top: 82, width: 140, height: 10, borderRadius: 5, background: C.flecha }} />
              <div style={{ position: "absolute", left: 24, top: 110, width: 90, height: 10, borderRadius: 5, background: C.flecha }} />
              {si ? <Marcas tipo="ok" x={164} y={122} size={52} color={C.violeta} o={elegida} /> : null}
            </Tarjeta>
          </div>
        );
      })}
      <Texto x={670} y={1366} size={40} ancla="centro" color={C.violeta} at={MERECEN} out={TU - 0.25}>estas merecen la pena</Texto>

      {/* 5 · ¿Sí o no? → la conclusión */}
      <Tarjeta x={552} y={1140} w={450} h={180} at={TU + 0.12} out={G4}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 92, color: t > NO3 - 0.03 ? C.blanco : C.flecha }}>No</div>
      </Tarjeta>
      <Tarjeta x={L} y={tramo(t, G4, 1140, 1112, 0.4)} w={tramo(t, G4, 450, W, 0.4)} h={tramo(t, G4, 180, 290, 0.4)} at={TU}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 446, height: 176, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 92, color: t > SI - 0.03 ? C.blanco : C.flecha, opacity: 1 - ease(t, G4, 0.12) }}>Sí</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: HAND, fontSize: 62, lineHeight: 1, color: C.blanco, opacity: ease(t, G4 + 0.08, 0.15) }}>¿Singularidad?</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 136, textAlign: "center", fontFamily: HAND, fontSize: 112, lineHeight: 1, color: C.ambar, opacity: ease(t, CTA + 0.2, 0.2) }}>Aún no</div>
      </Tarjeta>
      <Texto x={540} y={1392} size={46} ancla="centro" at={DIMELO} out={G4 - 0.1}>Dímelo en comentarios</Texto>

      {/* Una sola selección a la vez (cada una espera a que se apague la anterior) */}
      <Seleccion x={100} y={1245} w={260} h={130} at={UNA - 0.1} out={V27 - 0.35} color={C.cian} />
      <Seleccion x={TX} y={TB - 27 * TP} w={260} h={27 * TP} at={V27 - 0.12} out={METR - 0.35} color={C.cian} />
      <Seleccion x={L} y={500} w={530} h={178} at={METR - 0.1} out={MARCOS - 0.4} color={C.blanco} r={26} />
      <Seleccion x={110} y={548} w={180} h={182} at={MARCOS - 0.1} out={DELEGAR - 0.05} color={C.violeta} />
      <Seleccion x={100} y={1245} w={260} h={130} at={RECADO - 0.25} out={RECADO + 0.05} color={C.cian} />
      <Seleccion x={L} y={DY} w={3 * DW + 48} h={636} at={TRES - 0.1} out={G2 - 0.25} color={C.cian} r={26} />
      <Seleccion x={M1[0] - 76} y={M1[1] - 76} w={152} h={152} at={MAQ - 0.1} out={DISENEN - 0.1} color={C.cian} />
      <Seleccion x={L} y={482} w={W} h={176} at={ENCARGOS - 0.1} out={ACIERTA - 0.3} color={C.cian} r={26} />
      <Seleccion x={L} y={690} w={W} h={380} at={ACIERTA - 0.1} out={TAREAS - 0.4} color={C.ambar} r={26} />
      <Seleccion x={70} y={1128} w={180} h={182} at={MARCOS2 - 0.1} out={TU - 0.3} color={C.violeta} />
      <Seleccion x={L} y={1140} w={W} h={180} at={DIMELO - 0.1} out={G4 - 0.25} color={C.blanco} r={26} />
      <Seleccion x={L} y={1112} w={W} h={290} at={CTA + 0.7} color={C.ambar} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
