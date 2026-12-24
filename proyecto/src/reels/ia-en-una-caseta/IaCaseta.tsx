// "Una caseta aparte para tu IA" · estilo kodekloud · voz de Adnan (guion 30 del lote de 30)
// Un solo dibujo: tu portátil se convierte en una casa (la base del portátil son los cimientos). La IA empieza dentro,
// encerrada en una habitación (contenedor), y acaba fuera, en una caseta con cimientos y llave propios (microVM).
// Colores: rojo = lo que se comparte o se cuela, verde = lo que es propio de la caseta, ámbar = todavía experimental.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Sello, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const CASETA = A("caseta");
const DEJARIAS = A("dejarias");
const SOLA = A("sola");
const NOCHE = A("noche");
const VICTOR = A("victor");
const OCHO = A("8|ocho");
const PROGRAMANDO = A("programando");
const NORMAL = A("normal");
const ENCERRARLA = A("encerrarla");
const CONTENEDOR = A("contenedor");
const HABITACION = A("habitacion");
const ORDENADOR = A("ordenador");
const PERO = A("pero");
const COMPARTE = A("comparte");
const CIMIENTOS = A("cimientos");
const VECES = A("veces");
const LLAVE = A("llave");
const CREAR = A("crear");
const CON = A("con", 1);
const PEDIR = A("pedir");
const NUEVA = A("habitacion", 2);
const ARCHIVOS = A("archivos");
const DOCKER = A("docker");
const SACARLA = A("sacarla");
const JARDIN = A("jardin");
const AGENTE = A("agente");
const MICRO = A("micro");
const ORDENADOR2 = A("ordenador", 1);
const PROPIOS = A("propios");
const CIMIENTOS2 = A("cimientos", 1);
const LLAVE2 = A("llave", 1);
const SI = A("si");
const ROMPE = A("rompe");
const ROMPE2 = A("rompe", 1);
const CASETA2 = A("caseta", 1);
const DOCKER2 = A("docker", 1);
const EXPERIMENTAL = A("experimental");
const TU = A("tu", 3);
const SIONO = A("si", 1);
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
// Valor que va pasando por varios estados: [cuándo, valor, duración]
const seq = (t: number, v0: number, pasos: [number, number, number?][]) => {
  let v = v0, antes = v0;
  for (const [at, b, d] of pasos) { v += tramo(t, at, 0, b - antes, d ?? 0.55); antes = b; }
  return v;
};

// ---------- piezas propias ----------
type Geo = { x0: number; x1: number; y0: number; yg: number; r: number; b0: number; b1: number; bh: number };
// Mismo dibujo para el portátil (r = 0) y para la casa (r = altura del tejado)
const Casa: React.FC<{ g: Geo; casa: number; color?: string; colorBase?: string; op?: number }> = ({ g, casa, color = C.gris, colorBase, op = 1 }) => {
  const cx = (g.x0 + g.x1) / 2, ov = 26 * casa, rad = 24 - 20 * casa, bis = 34 * (1 - casa);
  const base = `M${g.b0} ${g.yg} H${g.b1} L${g.b1 - bis} ${g.yg + g.bh} H${g.b0 + bis} Z`;
  const id = `raya${Math.round(g.b0)}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
      <defs><clipPath id={id}><path d={base} /></clipPath></defs>
      {g.r > 1 ? <path d={`M${g.x0 - ov} ${g.y0} L${cx} ${g.y0 - g.r} L${g.x1 + ov} ${g.y0} Z`} fill={C.caja2} stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={Math.min(1, g.r / 60)} /> : null}
      <rect x={g.x0} y={g.y0} width={g.x1 - g.x0} height={g.yg - g.y0} rx={rad} fill={C.caja} stroke={color} strokeWidth={5} />
      <path d={base} fill={C.caja2} stroke={colorBase ?? color} strokeWidth={5} strokeLinejoin="round" />
      <g clipPath={`url(#${id})`} opacity={casa}>
        {Array.from({ length: 40 }, (_, i) => <line key={i} x1={g.b0 - 120 + i * 30} y1={g.yg + g.bh} x2={g.b0 - 120 + i * 30 + g.bh} y2={g.yg} stroke="#303034" strokeWidth={4} />)}
      </g>
      <path d={base} fill="none" stroke={colorBase ?? color} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};

const Ia: React.FC<{ x: number; y: number; s?: number; op?: number; fantasma?: boolean }> = ({ x, y, s = 1, op = 1, fantasma }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 144 * s, height: 112 * s, transform: "translate(-50%, -50%)", boxSizing: "border-box", borderRadius: 18 * s, background: C.hueco, border: `${5 * s}px solid ${fantasma ? C.gris : C.blanco}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 * s, opacity: op }}>
      <span style={{ fontFamily: HAND, fontSize: 58 * s, lineHeight: 1, color: fantasma ? C.gris : C.blanco }}>IA</span>
      {fantasma ? null : <span style={{ width: 16 * s, height: 44 * s, background: C.blanco, opacity: t % 1 < 0.55 ? 1 : 0.15 }} />}
    </div>
  );
};

const Llave: React.FC<{ x: number; y: number; size?: number; color: string; op?: number }> = ({ x, y, size = 92, color, op = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: op }}>
    <circle cx="7" cy="12" r="4.6" /><path d="M11.600 12H22M17.500 12v4M21.500 12v5" />
  </svg>
);

const Carpeta: React.FC<{ x: number; y: number; color: string; op?: number }> = ({ x, y, color, op = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", display: "flex", alignItems: "center", gap: 12, opacity: op }}>
    <svg width={58} height={58} viewBox="0 0 24 24" fill={C.hueco} stroke={color} strokeWidth={2} strokeLinejoin="round"><path d="M2.500 5h7l2.500 3h9.500v11.500h-19z" /></svg>
    <span style={{ fontFamily: HAND, fontSize: 32, lineHeight: 1, color, whiteSpace: "nowrap" }}>tus archivos</span>
  </div>
);

export const IaCaseta: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Los cuatro estados del ordenador: portátil a un lado, portátil grande, casa grande, casa a la izquierda
  const m1 = DEJARIAS - 0.05, m2 = NORMAL - 0.12, m3 = DOCKER + 0.12;
  const e = (a: number, b: number, c: number, d: number) => seq(t, a, [[m1, b], [m2, c, 0.6], [m3, d, 0.6]]);
  const g: Geo = { x0: e(108, 210, 170, 98), x1: e(498, 870, 910, 508), y0: e(780, 550, 700, 800), yg: e(1080, 990, 1200, 1180), r: e(0, 0, 180, 150), b0: e(78, 130, 130, 78), b1: e(528, 950, 950, 528), bh: e(70, 74, 110, 110) };
  const casa = ease(t, m2, 0.6);
  const izqOp = 1 - 0.55 * (ease(t, AGENTE, 0.3) - ease(t, CASETA2 - 0.2, 0.3)); // lo ya dicho se apaga mientras se construye la caseta

  // La caseta: miniordenador que se convierte en casa, igual que el grande
  const m4 = PROPIOS - 0.35;
  const k = ease(t, m4, 0.5);
  const c: Geo = { x0: 642 - 10 * k, x1: 912 + 10 * k, y0: 940 - 20 * k, yg: 1180, r: 130 * k, b0: 612 - 20 * k, b1: 942 + 20 * k, bh: 56 + 54 * k };
  const gancho: Geo = { x0: 610, x1: 940, y0: 780, yg: 1080, r: 170, b0: 568, b1: 982, bh: 110 };
  const verde = t >= MICRO ? C.verde : C.gris;

  // Habitación aislada (contenedor), apoyada en los cimientos de la casa
  const hx = tramo(t, m3, 190, 128, 0.6), hw = tramo(t, m3, 340, 350, 0.6), hy = tramo(t, m3, 890, 930, 0.6), hh = g.yg - hy;

  const conLlave = VECES + 0.05;
  const sale = SACARLA - 0.02;
  const ix = seq(t, 775, [[m1, 700], [m2 + 0.14, 360, 0.46], [conLlave, 288, 0.4], [m3, 222, 0.6], [sale + 0.02, 777, 0.6], [LLAVE2 - 0.3, 716, 0.35]]);
  const iy = seq(t, 930, [[m1, 690], [m2, 1065, 0.42], [conLlave, 1040, 0.4], [m3, 1062, 0.6]]);
  const is = seq(t, 1.35, [[m1, 1.35], [m2, 1.1, 0.6], [m3, 0.97, 0.45]]);
  const llx = tramo(t, m3, 442, 398, 0.6), lly = tramo(t, m3, 1040, 1062, 0.6);

  const mete = ARCHIVOS + 0.02;
  const carpX = seq(t, 303, [[m1, 370], [m2 + 0.14, 700, 0.46], [mete, 720, 0.45], [m3 + 0.02, 303, 0.3]]);
  const carpY = seq(t, 930, [[m1, 690], [m2, 795, 0.6], [mete, 1070, 0.45], [m3 + 0.02, 865, 0.3]]);
  const robada = t >= mete + 0.4 && t < m3 + 0.2;

  const horas = Math.round(8 * ease(t, OCHO, 0.8));
  const suelo = ease(t, NORMAL + 0.2, 0.4);
  const roja = vis(t, NUEVA - 0.05, DOCKER - 0.05);

  return (
    <Fondo>
      <Audio src={staticFile("mix/ia-en-una-caseta.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={76} out={DEJARIAS - 0.08} lineas={[
        [pal("Una", -1), pal("caseta", -1, C.verde), pal("aparte", CASETA)],
        [pal("para", CASETA + 0.12), pal("tu", CASETA + 0.24), pal("IA", CASETA + 0.34)],
      ]} />
      <Escribe y={270} size={70} out={VICTOR + 0.08} lineas={[
        [pal("¿Dejarías", DEJARIAS + 0.16), pal("a", DEJARIAS + 0.32), pal("una", DEJARIAS + 0.42), pal("IA", A("hija|ia", 1))],
        [pal("sola", SOLA), pal("toda", NOCHE - 0.5), pal("la", NOCHE - 0.4), pal("noche?", NOCHE - 0.24)],
      ]} />
      <Escribe y={300} size={70} out={NORMAL - 0.16} lineas={[[pal("Ocho", OCHO - 0.12), pal("horas", OCHO + 0.08), pal("programando", PROGRAMANDO - 0.06)]]} />
      <Escribe y={300} size={70} out={PERO - 0.2} lineas={[[pal("Lo", NORMAL + 0.08), pal("normal:", NORMAL + 0.2), pal("un", A("un")), pal("contenedor", CONTENEDOR)]]} />
      <Escribe y={270} size={70} out={VECES - 0.24} lineas={[
        [pal("Pero", PERO + 0.04), pal("comparte", COMPARTE, C.rojo)],
        [pal("los", A("los")), pal("cimientos", CIMIENTOS)],
      ]} />
      <Escribe y={270} size={70} out={CON - 0.24} lineas={[
        [pal("Y", VECES), pal("a", VECES + 0.08), pal("veces", VECES + 0.16), pal("tiene", A("deja"))],
        [pal("la", LLAVE - 0.12), pal("llave", LLAVE, C.rojo), pal("maestra", A("maestra"), C.rojo)],
      ]} />
      <Escribe y={270} size={70} out={DOCKER - 0.24} lineas={[
        [pal("Puede", CON + 0.04), pal("pedir", PEDIR), pal("otra", NUEVA - 0.1)],
        [pal("con", A("con", 2)), pal("tus", A("tus"), C.rojo), pal("archivos", ARCHIVOS, C.rojo)],
      ]} />
      <Escribe y={270} size={70} out={A("va") - 0.14} lineas={[
        [pal("Docker", DOCKER), pal("propone", A("propone"))],
        [pal("sacarla", SACARLA), pal("al", A("al")), pal("jardín", JARDIN, C.verde)],
      ]} />
      <Escribe y={270} size={70} out={SI - 0.24} lineas={[
        [pal("Una", A("una", 4)), pal("microVM:", MICRO, C.verde)],
        [pal("ordenador", ORDENADOR2), pal("en", A("en", 2)), pal("miniatura", A("miniatura"))],
      ]} />
      <Escribe y={270} size={70} out={DOCKER2 - 0.04} lineas={[
        [pal("Si", SI), pal("rompe", ROMPE, C.rojo), pal("algo,", A("algo"))],
        [pal("es", ROMPE2 - 0.05), pal("en", A("en", 3)), pal("su", A("su", 1)), pal("caseta", CASETA2 - 0.02, C.verde)],
      ]} />
      <Escribe y={300} size={70} out={TU - 0.24} lineas={[[pal("Docker", DOCKER2 + 0.2), pal("Sandboxes", A("sandboxes") + 0.02)]]} />
      <Escribe y={270} size={70} out={CTA + 0.03} lineas={[
        [pal("¿Tú", TU), pal("la", TU + 0.12), pal("dejarías?", A("dejarias", 1))],
        [pal("¿Sí", SIONO - 0.05), pal("o", SIONO + 0.03), pal("no?", SIONO + 0.1)],
      ]} />
      <Escribe y={270} size={70} lineas={[[pal("Sígueme", CTA + 0.27), pal("en", CTA + 0.37)], [pal("noticiasde.ia", CTA + 0.5, C.cian)]]} />

      {/* Suelo y hierba del jardín */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={540 - 500 * suelo} y1={g.yg} x2={540 + 500 * suelo} y2={g.yg} stroke={C.flecha} strokeWidth={4} opacity={suelo} />
        {[552, 578, 976, 1004, 1030].map((x, i) => (
          <path key={x} d={`M${x - 9} 1180 q-2 -18 -8 -26 M${x} 1180 v-34 M${x + 9} 1180 q2 -18 8 -26`} fill="none" stroke={C.gris} strokeWidth={4} strokeLinecap="round" opacity={ease(t, JARDIN + i * 0.06, 0.2)} />
        ))}
      </svg>

      {/* Luna: toda la noche */}
      <svg width={96} height={96} viewBox="0 0 24 24" fill="none" stroke={C.blanco} strokeWidth={1.8} strokeLinejoin="round" style={{ position: "absolute", left: 906, top: 470, opacity: vis(t, NOCHE - 0.24, NORMAL - 0.2) }}><path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z" /></svg>

      {/* Tu ordenador */}
      <div style={{ opacity: izqOp }}>
        <Casa g={g} casa={casa} colorBase={t >= COMPARTE ? C.rojo : undefined} />
        <Texto x={(g.x0 + g.x1) / 2} y={g.yg + g.bh / 2} size={34} ancla="centro" color={C.gris} out={m2}>tu portátil</Texto>
        <Texto x={(g.x0 + g.x1) / 2} y={g.y0 - 40} size={34} ancla="centro" color={C.blanco} at={m2 + 0.4}>tu ordenador</Texto>
        <Texto x={(g.x0 + g.x1) / 2} y={g.yg + g.bh / 2} size={38} ancla="centro" color={C.gris} at={m2 + 0.45} out={COMPARTE - 0.1}>cimientos</Texto>
        <Texto x={(g.x0 + g.x1) / 2} y={g.yg + 38} size={tramo(t, m3, 38, 33, 0.6)} ancla="centro" color={C.rojo} at={COMPARTE + 0.12}>cimientos compartidos</Texto>
        <Texto x={(g.x0 + g.x1) / 2} y={g.yg + 81} size={30} tipo="dato" ancla="centro" color={C.gris} at={CIMIENTOS + 0.1}>el mismo núcleo</Texto>

        {/* Código que va escribiendo */}
        {[[0, 230], [44, 380], [44, 300], [0, 170]].map(([dx, w], i) => (
          <div key={i} style={{ position: "absolute", left: 262 + dx, top: 822 + i * 36, height: 16, borderRadius: 8, background: i % 2 ? C.gris : C.flecha, width: w * ease(t, VICTOR + 0.1 + i * 0.42, 0.42), opacity: vis(t, -1, m2) }} />
        ))}

        {/* Habitación aislada */}
        <div style={{ position: "absolute", left: hx, top: hy, width: hw, height: hh, boxSizing: "border-box", background: C.hueco, border: `7px solid ${C.blanco}`, borderBottomWidth: 5, borderBottomColor: t >= COMPARTE ? C.rojo : C.blanco, opacity: vis(t, ENCERRARLA - 0.1) }} />
        <Ia x={222} y={1062} s={0.97} fantasma op={ease(t, sale + 0.35, 0.3) * 0.75} />
        <Llave x={llx} y={lly} color={C.rojo} op={vis(t, LLAVE - 0.12)} />
        <Texto x={360} y={930} size={38} ancla="centro" at={CONTENEDOR} out={DOCKER - 0.08}>contenedor</Texto>
        <Texto x={303} y={1342} size={46} ancla="centro" at={m3 + 0.45}>contenedor</Texto>
        <Texto x={360} y={1150} size={34} ancla="centro" color={C.rojo} at={LLAVE} out={DOCKER - 0.08}>llave maestra</Texto>
        <Texto x={303} y={1410} size={34} ancla="centro" color={C.rojo} at={m3 + 0.6}>a veces, llave maestra</Texto>

        {/* La habitación nueva que puede pedir */}
        <div style={{ position: "absolute", left: 550, top: 890, width: 340, height: 310, boxSizing: "border-box", border: `4px dashed ${C.flecha}`, opacity: vis(t, CREAR, NUEVA) }} />
        <Texto x={720} y={1050} size={80} ancla="centro" tipo="dato" color={C.flecha} at={CREAR} out={NUEVA - 0.05}>+</Texto>
        <div style={{ position: "absolute", left: 550, top: 890, width: 340, height: 310, boxSizing: "border-box", background: C.hueco, border: `7px solid ${C.rojo}`, opacity: roja }} />
        <Texto x={720} y={930} size={32} ancla="centro" color={C.rojo} at={NUEVA} out={DOCKER - 0.05}>habitación nueva</Texto>
        <Carpeta x={carpX} y={carpY} color={robada ? C.rojo : C.blanco} op={1 - ease(t, DOCKER - 0.08, 0.2) + ease(t, m3 + 0.4, 0.2)} />
      </div>
      <Paquete puntos={[[442, 1040], [720, 1040]]} at={PEDIR - 0.1} dur={0.45} color={C.rojo} out={NUEVA + 0.05} />

      {/* La caseta: en el gancho, ya hecha; después, paso a paso */}
      <Casa g={gancho} casa={1} color={C.verde} op={1 - ease(t, m1, 0.25)} />
      <Casa g={c} casa={k} color={verde} op={vis(t, A("va"))} />
      <Texto x={777} y={1218} size={33} ancla="centro" color={C.verde} at={CIMIENTOS2 - 0.08}>cimientos propios</Texto>
      <Texto x={777} y={1261} size={30} tipo="dato" ancla="centro" color={C.gris} at={CIMIENTOS2 + 0.15}>su propio núcleo</Texto>
      <Texto x={777} y={1342} size={46} ancla="centro" color={C.verde} at={MICRO}>microVM</Texto>
      <Llave x={860} y={1062} color={C.verde} op={vis(t, LLAVE2 - 0.05)} />
      <Texto x={777} y={1410} size={34} ancla="centro" color={C.verde} at={LLAVE2}>llave propia</Texto>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, ROMPE, DOCKER2) }}>
        <path d="M770 826 L796 868 L768 902 L812 940 L784 970 L820 1002" fill="none" stroke={C.rojo} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - ease(t, ROMPE, 0.25))} />
      </svg>
      <div style={{ position: "absolute", left: 777, top: 726, transform: "translate(-50%, -50%)", border: `4px solid ${C.ambar}`, borderRadius: 12, padding: "10px 20px", fontFamily: MONO, fontWeight: 700, fontSize: 36, lineHeight: 1, color: C.ambar, whiteSpace: "nowrap", opacity: vis(t, EXPERIMENTAL) }}>experimental</div>
      <Sello x={490} y={690} tipo="ok" size={64} at={CASETA2} out={DOCKER2 + 0.5} />

      <Ia x={ix} y={iy} s={is} />

      {/* Víctor y sus 8 horas: un segmento, una hora */}
      <Persona x={186} y={1176} nombre="Víctor" color={C.blanco} at={VICTOR} out={m2} size={116} />
      <Texto x={310} y={1210} size={38} color={C.gris} at={PROGRAMANDO} out={m2}>programando</Texto>
      <Texto x={950} y={1200} size={100} tipo="dato" ancla="der" at={OCHO} out={m2}>8 h</Texto>
      <div style={{ position: "absolute", left: 310, top: 1266, width: 640, height: 46, display: "flex", gap: 8, opacity: vis(t, OCHO - 0.15, m2) }}>
        {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 6, background: i < horas ? C.blanco : C.linea }} />)}
      </div>

      {/* Una sola selección a la vez */}
      <Seleccion x={700 - 97} y={690 - 76} w={194} h={152} at={SOLA - 0.1} out={VICTOR - 0.1} color={C.blanco} />
      <Seleccion x={190} y={890} w={340} h={310} at={HABITACION - 0.1} out={ORDENADOR - 0.25} color={C.blanco} r={8} />
      <Seleccion x={400} y={632} w={280} h={56} at={ORDENADOR - 0.1} out={COMPARTE - 0.3} color={C.blanco} />
      <Seleccion x={130} y={1200} w={820} h={110} at={COMPARTE - 0.1} out={VECES - 0.15} color={C.rojo} r={8} />
      <Seleccion x={386} y={985} w={112} h={110} at={LLAVE - 0.1} out={PEDIR - 0.1} color={C.rojo} />
      <Seleccion x={550} y={890} w={340} h={310} at={ARCHIVOS + 0.35} out={DOCKER - 0.1} color={C.rojo} r={8} />
      <Seleccion x={600} y={930} w={354} h={316} at={ORDENADOR2 - 0.1} out={m4 - 0.1} color={C.verde} />
      <Seleccion x={592} y={1180} w={370} h={110} at={CIMIENTOS2 - 0.1} out={LLAVE2 - 0.2} color={C.verde} r={8} />
      <Seleccion x={808} y={1010} w={104} h={104} at={LLAVE2 - 0.02} out={ROMPE - 0.15} color={C.verde} />
      <Seleccion x={580} y={778} w={394} h={522} at={ROMPE2 - 0.1} out={A("todavia") - 0.1} color={C.verde} />
      <Seleccion x={580} y={778} w={394} h={522} at={A("perderte")} color={C.verde} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
