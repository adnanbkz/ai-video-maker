// "La IA y el candado de tu banco" · estilo kodekloud · voz de Adnan
// Un solo dibujo con dos candados que no dejan de transformarse:
//   L = el de 260 cifras: candado → resultado de la multiplicación de Gabriel → candado → marca de la regla.
//   B = el de tu banco: candado → línea plegada arriba → marca 617 de la regla.
// Cada punto es una cifra tapada (26 × 10 = 260, 27 × 10 = 270) y la regla va a escala: 0–617 cifras.
// Colores: rojo = abierto, cian = Gabriel y sus dos números, verde = tu banco, a salvo.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const AYUDADO = A("ayudado");
const ABRIR = A("abrir");
const N260 = A("260", 0);
const ANTES = A("antes");
const ASUSTARTE = A("asustarte");
const MIRA = A("mira");
const GABRIEL = A("gabriel");
const MULTIPLICA = A("multiplica");
const N53 = A("53");
const POR = A("por", 1);
const N61 = A("61");
const YSALE = A("y", 1);
const SALE = A("sale");
const N3233 = A("3233");
const PERO = A("pero");
const SOLO = A("solo");
const RESULTADO = A("resultado");
const ADIVINE = A("adivine");
const SUDA = A("suda");
const ESE = A("ese", 0);
const TRUCO = A("truco");
const RSA = A("rsa");
const NUMEROS = A("numeros", 1);
const EN = A("en", 0);
const AGENTE = A("agente");
const DEVIN = A("devin");
const AYUDO = A("ayudo");
const DESHACER = A("deshacer");
const OTRA260 = A("260", 1);
const D16 = A("16");
const DESPUES = A("despues");
const CAYO = A("cayo");
const N270 = A("270");
const CON = A("con", 1);
const AYUDA = A("ayuda");
const LAS = A("las");
const CLAVES = A("claves");
const HOY = A("hoy");
const N617 = A("617");
const CADA = A("cada");
const CIFRA = A("cifra");
const SIGUEN = A("siguen");
const LEJISIMOS = A("lejisimos");
const AMIGO = A("amigo");
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });

// Valor por fotogramas clave: [cuándo empieza a moverse, a dónde llega, cuánto tarda]
const pasos = (t: number, ini: number, ks: [number, number, number?][]) => ks.reduce((v, [t0, b, d]) => (t < t0 ? v : tramo(t, t0, v, b, d ?? 0.5)), ini);

const JUNTO = D16 - 0.22; // el de 260 deja sitio al de 270
const FOLD = CLAVES + 0.1; // los dos candados abiertos se vuelven marcas de la regla
const BAJA = HOY - 0.42; // el del banco baja a la regla

// Regla a escala: x = X0 + cifras · K
const X0 = 78, X1 = 940, K = (X1 - X0) / 617, YR = 1010, HR = 44;
const xc = (cifras: number) => X0 + cifras * K;

// Arco del candado. `alza` 0 = cerrado, 1 = abierto (sube y suelta la pata izquierda)
const Arco: React.FC<{ cx: number; y: number; w: number; h: number; alza?: number; color: string; op: number }> = ({ cx, y, w, h, alza = 0, color, op }) => {
  const g = Math.max(14, w * 0.11);
  const r = w / 2;
  const sube = alza * h * 0.3;
  const top = y - h - sube + g / 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
      <path d={`M${cx - r} ${y + 8 - sube * 1.25} V${top + r} A${r} ${r} 0 0 1 ${cx + r} ${top + r} V${y + 12}`} fill="none" stroke={color} strokeWidth={g} strokeLinecap="round" />
    </svg>
  );
};

// Cifras tapadas: un punto por cifra, 10 filas
const Puntos: React.FC<{ cols: number; paso: number; top: number; filas?: number; op: number }> = ({ cols, paso, top, filas = 10, op }) => (
  <svg width={cols * paso} height={10 * paso} style={{ position: "absolute", left: "50%", top, marginLeft: (-cols * paso) / 2, opacity: op }}>
    {Array.from({ length: cols * 10 }, (_, i) => {
      const f = Math.floor(i / cols);
      return f < filas ? <circle key={i} cx={((i % cols) + 0.5) * paso} cy={(f + 0.5) * paso} r={paso * 0.31} fill="#B9B9BE" /> : null;
    })}
  </svg>
);

// "260 cifras" que se queda en "260" al plegarse sobre la regla
const Cifras: React.FC<{ n: string; bottom: number; size: number; corto: number; op: number }> = ({ n, bottom, size, corto, op }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom, display: "flex", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1, color: C.blanco, whiteSpace: "pre", opacity: op }}>
    {n}
    <span style={{ display: "inline-block", width: size * 3.5 * (1 - corto), overflow: "hidden", opacity: Math.max(0, 1 - corto * 4) }}> cifras</span>
  </div>
);

const Banco: React.FC<{ x: number; y: number; size: number; color: string; op: number }> = ({ x, y, size, color, op }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: op }}>
    <path d="M3 9.500L12 3.500l9 6zM5.500 12.500v5M10 12.500v5M14 12.500v5M18.500 12.500v5M3 20.500h18" />
  </svg>
);

const centro: React.CSSProperties = { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, lineHeight: 1 };

export const CandadoRsa: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- L: el candado de 260 cifras ----------
  const lx = pasos(t, 190, [[ANTES, 78], [MIRA, 380], [TRUCO, 229], [JUNTO, 78], [FOLD, 236]]);
  const lw = pasos(t, 700, [[ANTES, 438], [MIRA, 622], [TRUCO, 622], [JUNTO, 438], [FOLD, 190]]);
  const ly = pasos(t, 830, [[ANTES, 850], [MIRA, 1040], [TRUCO, 1010], [EN, 820], [JUNTO, 880], [FOLD, 730]]);
  const lh = pasos(t, 320, [[N260 - 0.42, 430, 0.4], [ANTES, 270], [MIRA, 190], [TRUCO, 280], [OTRA260 - 0.4, 380, 0.38], [JUNTO, 270], [FOLD, 150]]);
  const lp = pasos(t, 24, [[ANTES, 15], [MIRA + 0.3, 22, 0.1], [JUNTO, 15], [FOLD, 7]]);
  const lcx = lx + lw / 2;
  const enCuenta = ease(t, MIRA, 0.2) * (1 - ease(t, NUMEROS - 0.05, 0.2)); // L es una tarjeta con un resultado
  const abierto = (t >= ABRIR && t < MIRA + 0.05) || t >= DESHACER + 0.05;
  const alza = t < MIRA + 0.3 ? ease(t, ABRIR, 0.3) : t < DESHACER ? 0.5 * (1 - ease(t, RSA, 0.18)) : ease(t, DESHACER + 0.05, 0.3);
  const arcoL = 1 - ease(t, MIRA, 0.15) + ease(t, TRUCO + 0.25, 0.2);
  const mini = ease(t, FOLD, 0.5);
  const puntosL = t < NUMEROS ? 1 - ease(t, MIRA, 0.2) : 1 - ease(t, FOLD, 0.2);
  const filasL = t < MIRA + 0.3 ? 10 : Math.round(10 * ease(t, NUMEROS, 0.45, Easing.linear));
  const cifrasL = ease(t, N260 - 0.03, 0.18) * (1 - ease(t, MIRA, 0.2)) + ease(t, OTRA260 - 0.03, 0.18);
  const sizeL = pasos(t, 76, [[ANTES, 50], [MIRA + 0.3, 72, 0.1], [JUNTO, 50], [FOLD, 64]]);
  const pieL = pasos(t, 34, [[ANTES, 26], [MIRA + 0.3, 34, 0.1], [JUNTO, 26], [FOLD, 39]]);

  // ---------- N: el de 270 ----------
  const nx = pasos(t, 549, [[FOLD, 470]]);
  const nw = pasos(t, 453, [[FOLD, 190]]);
  const ny = pasos(t, 880, [[FOLD, 730]]);
  const nh = pasos(t, 198, [[N270 - 0.4, 270, 0.38], [FOLD, 150]]);
  const nAbierto = t >= CAYO + 0.1;

  // ---------- B: el de tu banco ----------
  const SUBE = MIRA - 0.28; // se pliega antes de que cruce el otro candado
  const BENTRA = ANTES + 0.5;
  // En dos tiempos, para no pasar por encima de los otros: primero sube y luego se ensancha; primero se encoge y luego baja
  const SUBE2 = SUBE + 0.25, BAJA2 = BAJA + 0.3;
  const bx = pasos(t, 564, [[SUBE2, 78, 0.35], [BAJA, 682, 0.35], [BAJA2, 800, 0.4]]);
  const bw = pasos(t, 438, [[SUBE2, 924, 0.35], [BAJA, 320, 0.35], [BAJA2, 202, 0.4]]);
  const by = pasos(t, 850, [[SUBE, 490, 0.35], [BAJA2, 730, 0.4]]);
  const bh = pasos(t, 270, [[SUBE, 104, 0.35], [BAJA2, 150, 0.4]]);
  const bIx = pasos(t, 783, [[SUBE, 624, 0.24], [SUBE2, 138, 0.35], [BAJA, 738, 0.35], [BAJA2, 901, 0.4]]);
  const bIy = pasos(t, 940, [[SUBE, 542, 0.35], [BAJA2, 805, 0.4]]);
  const bIs = pasos(t, 120, [[SUBE, 60, 0.35], [BAJA2, 84, 0.4]]);
  const bTx = pasos(t, 783, [[SUBE, 776, 0.24], [SUBE2, 276, 0.35], [BAJA, 878, 0.35], [BAJA2, 901, 0.4]]);
  const bTy = pasos(t, 1064, [[SUBE, 542, 0.35], [BAJA2, 580, 0.4]]);
  const bApagado = 1 - 0.55 * (ease(t, GABRIEL + 0.2, 0.3) - ease(t, BAJA, 0.3));
  const bVerde = t >= LEJISIMOS;
  const colB = bVerde ? C.verde : C.blanco;

  // ---------- la cuenta de Gabriel ----------
  const fx = tramo(t, TRUCO, 0, -151);
  const fy = tramo(t, TRUCO, 680, 640);
  const cuentaOut = EN - 0.05;
  const tapados = ease(t, SOLO, 0.2);

  // ---------- Devin y Claude ----------
  const dx = pasos(t, 321, [[JUNTO, 78]]);
  const dy = pasos(t, 1310, [[JUNTO, 1260]]);
  const regla = tramo(t, FOLD + 0.25, 0, X1 - X0, 0.7);

  return (
    <Fondo>
      <Audio src={staticFile("mix/candado-rsa-260.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={74} out={AYUDADO - 0.24} lineas={[
        [pal("La", -1), pal("IA", A("ia", 0)), pal("y", A("y", 0)), pal("el", A("el", 0)), pal("candado", A("candado", 0))],
        [pal("de", A("de", 0)), pal("tu", A("tu", 0)), pal("banco", A("banco", 0))],
      ]} />
      <Escribe y={270} size={70} out={ASUSTARTE - 0.24} lineas={[
        [pal("Una", AYUDADO), pal("IA", AYUDADO + 0.12), pal("ayudó", AYUDADO + 0.24)],
        [pal("a", A("a", 0)), pal("abrir", ABRIR, C.rojo), pal("un", A("un", 0)), pal("candado", A("candado", 1))],
      ]} />
      <Escribe y={300} size={72} out={MULTIPLICA - 0.24} lineas={[[pal("¿Y", ASUSTARTE), pal("tu", ASUSTARTE + 0.15), pal("banco?", ASUSTARTE + 0.3)]]} />
      <Escribe y={300} size={72} out={PERO - 0.24} lineas={[[pal("De", MULTIPLICA), pal("ida,", MULTIPLICA + 0.12), pal("fácil", SALE, C.cian)]]} />
      <Escribe y={300} size={72} out={ESE - 0.1} lineas={[[pal("De", PERO), pal("vuelta,", PERO + 0.12), pal("suda", SUDA, C.cian)]]} />
      <Escribe y={270} size={70} out={DEVIN - 0.24} lineas={[
        [pal("El", TRUCO - 0.02), pal("truco", TRUCO), pal("del", A("del")), pal("cifrado", A("cifrado")), pal("RSA:", RSA)],
        [pal("números", NUMEROS), pal("gigantes", A("gigantes"))],
      ]} />
      <Escribe y={300} size={70} out={DESPUES - 0.24} lineas={[[pal("Devin", DEVIN), pal("ayudó", AYUDO), pal("a", A("a", 2)), pal("abrir", DESHACER, C.rojo), pal("uno", A("uno"))]]} />
      <Escribe y={300} size={70} out={LAS - 0.24} lineas={[[pal("Después", DESPUES), pal("cayó", CAYO, C.rojo), pal("otro", A("otro"))]]} />
      <Escribe y={300} size={70} out={SIGUEN - 0.24} lineas={[[pal("Las", LAS), pal("claves", CLAVES), pal("de", HOY - 0.08), pal("hoy", HOY)]]} />
      <Escribe y={300} size={72} out={CTA - 0.24} lineas={[[pal("Siguen", SIGUEN), pal("lejísimos", LEJISIMOS, C.verde)]]} />
      <Escribe y={270} size={70} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 1))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* La regla, debajo de los candados que la marcan */}
      <div style={{ position: "absolute", left: X0, top: YR, width: regla, height: HR, borderRadius: 10, background: C.linea, overflow: "hidden", opacity: ease(t, FOLD + 0.2, 0.2) }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 270 * K, background: C.rojo }} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {([[260, 331, C.rojo, FOLD + 0.6], [270, 565, C.rojo, FOLD + 0.65], [617, 901, colB, N617 - 0.05]] as const).map(([n, cx, col, at]) => (
          <g key={n} opacity={ease(t, at, 0.2)}>
            <path d={`M${cx} 890 V912 L${xc(n)} 968 V${YR + HR + 14}`} fill="none" stroke={col === C.rojo ? "#F7897F" : col} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      <Texto x={X0} y={YR + HR + 42} size={36} tipo="dato" color={C.gris} at={FOLD + 0.6}>0 cifras</Texto>
      <Flecha de={[xc(270) + 14, YR + HR + 44]} a={[X1 - 14, YR + HR + 44]} color={C.blanco} at={CADA} dur={0.8} />
      <Texto x={700} y={1160} size={44} ancla="centro" at={CADA + 0.05}>cada cifra</Texto>
      <Texto x={700} y={1214} size={44} ancla="centro" at={A("complica") - 0.05}>lo complica más</Texto>
      <Tarjeta x={78} y={1320} w={924} h={120} at={AMIGO - 0.1} borde={C.verde}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: 34, fontFamily: HAND, fontSize: 48, color: C.blanco }}>Tu banco, <span style={{ color: C.verde, marginLeft: 14 }}>tranquilo</span></div>
      </Tarjeta>
      <Sello x={940} y={1380} tipo="ok" size={62} at={A("dinero") - 0.1} />

      {/* Gabriel y su multiplicación */}
      <Persona x={210} y={800} nombre="Gabriel" color={C.cian} size={150} at={GABRIEL + 0.15} out={ESE - 0.05} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - ease(t, ESE - 0.05, 0.2) }}>
        {[[126, 806, 0], [298, 800, 0.12], [112, 862, 0.24], [314, 858, 0.36]].map(([x, y, d], i) => (
          <path key={i} d="M0 -17 C9 -4 11 2 11 7 A11 11 0 0 1 -11 7 C-11 2 -9 -4 0 -17Z" fill={C.cian} opacity={ease(t, SUDA + d, 0.12)} transform={`translate(${x} ${y + 26 * ease(t, SUDA + d, 0.7, Easing.inOut(Easing.cubic))})`} />
        ))}
      </svg>
      {[{ x: 380, n: "53", at: N53 }, { x: 742, n: "61", at: N61 }].map((f) => (
        <Tarjeta key={f.n} x={f.x + fx} y={fy} w={260} h={160} at={f.at - 0.08} out={cuentaOut}>
          <div style={{ ...centro, fontSize: 112, color: C.cian, opacity: 1 - tapados }}>{f.n}</div>
          <div style={{ ...centro, fontSize: 112, color: C.cian, opacity: ease(t, SOLO + 0.08, 0.2) }}>?</div>
        </Tarjeta>
      ))}
      <Texto x={691 + fx} y={fy + 80} size={84} tipo="dato" ancla="centro" color={C.blanco} at={POR} out={cuentaOut}>×</Texto>
      <Flecha de={[691, 862]} a={[691, 1020]} at={YSALE} out={SOLO} color={C.gris} />
      <Flecha de={[691, 1020]} a={[691, 862]} at={ADIVINE - 0.1} out={TRUCO - 0.1} color={C.cian} />

      {/* L */}
      <Arco cx={lcx} y={ly} w={pasos(t, 360, [[ANTES, 230], [MIRA + 0.3, 300, 0.1], [JUNTO, 230], [FOLD, 108]])} h={pasos(t, 230, [[ANTES, 150], [MIRA + 0.3, 160, 0.1], [JUNTO, 130], [FOLD, 90]])} alza={alza} color={abierto ? C.rojo : C.blanco} op={arcoL} />
      <Tarjeta x={lx} y={ly} w={lw} h={lh} borde={abierto ? C.rojo : undefined}>
        <Puntos cols={26} paso={lp} top={pasos(t, 38, [[ANTES, 24], [MIRA + 0.3, 28, 0.1], [JUNTO, 24], [FOLD, 0]])} filas={filasL} op={puntosL} />
        <Cifras n="260" bottom={pieL} size={sizeL} corto={mini} op={cifrasL} />
        <div style={{ ...centro, fontSize: 124, color: C.blanco, opacity: enCuenta * (1 - ease(t, N3233 - 0.05, 0.15)) }}>?</div>
        <div style={{ ...centro, fontSize: 132, color: C.blanco, opacity: enCuenta * ease(t, N3233 - 0.02, 0.15) }}>3.233</div>
      </Tarjeta>

      {/* Quién ayudó */}
      <Tarjeta x={dx} y={dy} w={438} h={110} at={AGENTE - 0.05} out={FOLD - 0.05}>
        <div style={{ ...centro, fontFamily: HAND, fontWeight: 400, fontSize: 38, color: C.gris, whiteSpace: "pre" }}>con ayuda de <span style={{ color: C.blanco }}>Devin</span></div>
      </Tarjeta>
      <Flecha de={[dx + 219, dy - 14]} a={[dx + 219, ly + lh + 18]} at={DEVIN} out={FOLD - 0.05} color={C.gris} />
      <Paquete puntos={[[540, 1296], [540, 1112]]} at={AYUDO} dur={DESHACER - AYUDO} color={C.gris} />

      {/* N */}
      <Arco cx={nx + nw / 2} y={ny} w={pasos(t, 230, [[FOLD, 108]])} h={pasos(t, 130, [[FOLD, 90]])} alza={ease(t, CAYO + 0.1, 0.3)} color={nAbierto ? C.rojo : C.blanco} op={vis(t, DESPUES)} />
      <Tarjeta x={nx} y={ny} w={nw} h={nh} at={DESPUES} borde={nAbierto ? C.rojo : undefined}>
        <Puntos cols={27} paso={pasos(t, 15, [[FOLD, 7]])} top={pasos(t, 24, [[FOLD, 0]])} op={1 - ease(t, FOLD, 0.2)} />
        <Cifras n="270" bottom={pasos(t, 26, [[FOLD, 39]])} size={pasos(t, 50, [[FOLD, 64]])} corto={mini} op={ease(t, N270 - 0.03, 0.18)} />
      </Tarjeta>
      <Texto x={536} y={634} size={48} tipo="dato" ancla="centro" at={D16 + 0.12} out={FOLD - 0.05}>16 días</Texto>
      <Flecha de={[297, 676]} a={[775, 676]} at={A("dias")} dur={0.35} out={FOLD - 0.05} color={C.gris} />
      <Tarjeta x={556} y={1260} w={446} h={110} at={CON} out={FOLD - 0.05}>
        <div style={{ ...centro, fontFamily: HAND, fontWeight: 400, fontSize: 38, color: C.gris, whiteSpace: "pre" }}>con ayuda de <span style={{ color: C.blanco }}>Claude</span></div>
      </Tarjeta>
      <Flecha de={[779, 1246]} a={[779, 1168]} at={AYUDA} out={FOLD - 0.05} color={C.gris} />

      {/* B */}
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, BENTRA) * bApagado }}>
        <Arco cx={bx + bw / 2} y={by} w={t < MIRA ? 230 : 108} h={t < MIRA ? 150 : 90} color={colB} op={1 - ease(t, SUBE, 0.12) + ease(t, BAJA2 + 0.25, 0.2)} />
        <Tarjeta x={bx} y={by} w={bw} h={bh} borde={bVerde ? C.verde : undefined}>
          <div style={{ ...centro, fontSize: 64, color: colB, opacity: ease(t, N617 + 0.02, 0.15) }}>617</div>
        </Tarjeta>
        <Banco x={bIx} y={bIy} size={bIs} color={colB} op={1 - ease(t, N617 - 0.05, 0.15)} />
        <Texto x={bTx} y={bTy} size={pasos(t, 46, [[SUBE, 42]])} ancla="centro" color={colB}>Tu banco</Texto>
        <Texto x={970} y={542} size={42} ancla="der" color={C.gris} at={SUBE + 0.4} out={BAJA - 0.15}>¿peligra?</Texto>
      </div>

      {/* Una sola selección a la vez */}
      <Seleccion x={lcx - 220} y={ly + lh - 122} w={440} h={100} at={N260 - 0.05} out={ANTES - 0.2} color={C.rojo} />
      <Seleccion x={564} y={680} w={438} h={440} at={ASUSTARTE - 0.1} out={SUBE - 0.18} color={C.blanco} r={26} />
      <Seleccion x={116} y={784} w={188} h={222} at={GABRIEL + 0.15} out={N53 - 0.1} color={C.cian} />
      <Seleccion x={380} y={1040} w={622} h={190} at={RESULTADO - 0.1} out={ADIVINE - 0.25} color={C.cian} r={26} />
      <Seleccion x={380} y={680} w={622} h={160} at={ADIVINE - 0.05} out={ESE - 0.25} color={C.cian} r={26} />
      <Seleccion x={229} y={842} w={622} h={448} at={RSA - 0.05} out={EN - 0.25} color={C.blanco} r={26} />
      <Seleccion x={321} y={1310} w={438} h={110} at={DEVIN - 0.1} out={DESHACER - 0.15} color={C.blanco} r={26} />
      <Seleccion x={320} y={1078} w={440} h={100} at={OTRA260 + 0.1} out={JUNTO - 0.2} color={C.rojo} />
      <Seleccion x={600} y={1070} w={350} h={64} at={N270 + 0.1} out={CON - 0.2} color={C.rojo} />
      <Seleccion x={556} y={1260} w={446} h={110} at={CON} out={FOLD - 0.2} color={C.blanco} r={26} />
      <Seleccion x={800} y={552} w={202} h={328} at={N617 - 0.05} out={CADA - 0.2} color={C.blanco} r={26} />
      <Seleccion x={500} y={1128} w={400} h={120} at={CIFRA - 0.1} out={SIGUEN - 0.25} color={C.blanco} />
      <Seleccion x={800} y={552} w={202} h={328} at={LEJISIMOS - 0.1} out={AMIGO - 0.25} color={C.verde} r={26} />
      <Seleccion x={78} y={1320} w={924} h={120} at={AMIGO} out={CTA - 0.1} color={C.verde} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
