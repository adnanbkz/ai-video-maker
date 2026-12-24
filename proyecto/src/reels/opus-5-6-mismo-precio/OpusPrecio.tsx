// "Opus 5.6: mismo precio, menos gasto" · estilo kodekloud · voz de Adnan (guion 4 del lote de 30)
// Un solo dibujo: la tarjeta de Claude se parte en dos columnas idénticas (el anterior y Opus 5.6). Los precios son
// iguales y lo único que cambia es la altura de la pila de gasto.
// Colores: cian = trocitos (tokens), violeta = Irene y lo que paga, verde = lo que mejora, ámbar = el pero.
// Pila: 25 bloques de 4 $ (100 $ = 25, 56 $ = 14). Barra de tiempo: 10 segmentos (la mitad = 5).
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const NO = A("no", 0);
const PERO0 = A("pero", 0);
const SALIR = A("salir", 0);
const BARATO = A("barato");
const ACABA = A("acaba");
const OPUS = A("opus");
const CUESTA = A("cuesta");
const CUATRO = A("4|cuatro");
const MILLON = A("millon", 0);
const TROCITOS = A("trocitos");
const PALABRA = A("palabra");
const LEE = A("lee");
const VEINTE = A("20|veinte");
const ESCRIBE = A("escribe");
const TRUCO = A("el", 2);
const CUANTO = A("cuanto|cuantos");
const PONGAMOS = A("pongamos");
const IRENE = A("irene", 0);
const CIEN = A("100|cien");
const PROGRAMAR = A("programar");
const PRUEBA = A("prueba", 0);
const NUEVO = A("nuevo");
const TARDO = A("tardo");
const MITAD = A("mitad");
const COSTO = A("costo");
const P44 = A("44");
const CON = A("con", 0);
const ESA = A("esa");
const REBAJA = A("rebaja");
const IRENE2 = A("irene", 1);
const CINCUENTA = A("56");
const SEGUN = A("segun");
const ANTHROPIC = A("anthropic");
const PROGRAMA = A("programa");
const ES = A("es");
const MIDE = A("mide");
const CAMBIAS = A("cambias");
const O = A("o");
const ESPERAS = A("esperas");
const CTA = A("sigueme");
const PARA = A("para", 1);
const MAS = A("mas", 1);

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924, CW = 450, R = L + W - CW;
const N = 25, PASO = 20; // bloques de la pila y alto de cada uno
const YI = 470, HI = 96; // Irene
const YB = 1384, HB = 106; // la prueba

// Pila de gasto: se llena de abajo arriba
const Pila: React.FC<{ x: number; y: number; w: number; n: number; color: string; opacity?: number }> = ({ x, y, w, n, color, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, opacity }}>
    {Array.from({ length: N }, (_, i) => (
      <div key={i} style={{ height: PASO - 5, marginBottom: 5, borderRadius: 5, background: N - i <= n ? color : C.linea }} />
    ))}
  </div>
);

export const OpusPrecio: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- geometría de las columnas ----------
  const pA = ACABA - 0.1, pT = TRUCO - 0.25, pI = PONGAMOS - 0.15, pP = PRUEBA - 0.35;
  const lx = tramo(t, pA, 220, L), cw = tramo(t, pA, 640, CW);
  const rx = tramo(t, OPUS - 0.1, L, R);
  const cy = t < pT ? tramo(t, pA, 540, 540) : t < pI ? tramo(t, pT, 540, 500) : tramo(t, pI, 500, 590);
  const ch = t < pT ? tramo(t, pA, 780, 410) : t < pP ? tramo(t, pT, 410, 706) : tramo(t, pP, 706, 766);
  const pila = cy + tramo(t, pP, 176, 236); // y de la pila
  const hook = 1 - ease(t, pA, 0.2);
  const abierto = ease(t, pA + 0.2, 0.2) * (1 - ease(t, pT, 0.2)); // las dos filas de precio
  const plegado = ease(t, pT + 0.1, 0.2);
  const conPila = ease(t, pT + 0.3, 0.2);

  // ---------- pilas ----------
  const nHook = N - Math.round(11 * ease(t, SALIR, 0.6));
  const cuenta = Math.round(9 * ease(t, CUANTO, 0.7)); // trocitos que caen: aún no se sabe cuántos
  const irene = t >= CIEN - 0.05;
  const nIzq = irene ? Math.round(N * ease(t, CIEN - 0.05, 0.7)) : t < pI ? cuenta : 0;
  const baja = IRENE2 + 0.1, dBaja = CINCUENTA - IRENE2 - 0.1;
  const nDer = t < pI ? cuenta : t < baja ? Math.round(N * ease(t, ESA - 0.05, 0.35)) : N - Math.round(11 * ease(t, baja, dBaja));
  const cDer = t < pI ? C.cian : t < baja ? C.violeta : C.verde;
  const cifra = t < baja ? N : nDer;
  const yDer = pila + (N - cifra) * PASO; // la cifra baja con el nivel

  // ---------- qué se apaga ----------
  const pero = ease(t, ES - 0.1, 0.3) - ease(t, CAMBIAS - 0.2, 0.3);
  const opIzq = 1 - 0.6 * pero;
  const opDer = 1 - 0.6 * pero;

  const Columna = (lado: 0 | 1) => {
    const x = lado ? rx : lx, w = lado ? CW : cw;
    const xf = x + 30, wf = w - 60;
    const fila = (dy: number, izq: string, der: string, atD: number) => (
      <div style={{ position: "absolute", left: xf, top: cy + dy, width: wf, height: 100, boxSizing: "border-box", padding: "0 24px", borderRadius: 12, background: C.fila, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: abierto }}>
        <span style={{ fontFamily: HAND, fontSize: 40, color: C.gris, opacity: ease(t, atD, 0.2) }}>{izq}</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 66, color: C.blanco, opacity: ease(t, atD, 0.2) }}>{der}</span>
      </div>
    );
    const llenoT = lado ? Math.round(5 * ease(t, MITAD - 0.15, 0.4)) : Math.round(10 * ease(t, TARDO - 0.05, 0.5));
    return (
      <div style={{ position: "absolute", inset: 0, opacity: lado ? opDer * ease(t, OPUS - 0.12, 0.15) : opIzq }}>
        <Tarjeta x={x} y={cy} w={w} h={ch} />
        {lado ? null : <Texto x={x + w / 2} y={cy + 50} size={56} ancla="centro" out={pA}>Claude</Texto>}
        <Texto x={x + w / 2} y={cy + 46} size={44} ancla="centro" color={lado ? C.blanco : C.gris} at={lado ? OPUS - 0.1 : pA + 0.2}>{lado ? "Opus 5.6" : "El anterior"}</Texto>

        {/* Precio por millón de trocitos: abierto en dos filas y luego plegado en una */}
        {fila(92, "lee", "4 $", CUATRO)}
        {fila(208, "escribe", "20 $", VEINTE)}
        <div style={{ opacity: abierto }}><Texto x={x + w / 2} y={cy + 352} size={34} ancla="centro" tipo="dato" color={C.gris} at={MILLON}>por millón</Texto></div>
        <div style={{ position: "absolute", left: xf, top: cy + 84, width: wf, height: 66, boxSizing: "border-box", padding: "0 18px", borderRadius: 12, background: C.fila, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: plegado }}>
          <span style={{ fontFamily: HAND, fontSize: 34, color: C.gris }}>precio</span>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco }}>4 $ · 20 $</span>
        </div>

        {/* Tiempo en la prueba */}
        <Texto x={xf} y={cy + 192} size={34} color={C.gris} at={PRUEBA}>tiempo</Texto>
        <div style={{ position: "absolute", left: xf + 146, top: cy + 176, width: wf - 146, height: 32, display: "flex", gap: 5, opacity: vis(t, PRUEBA) }}>
          {Array.from({ length: 10 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 5, background: i < llenoT ? (lado ? C.verde : C.gris) : C.linea }} />)}
        </div>

        {/* Pila de gasto y su cifra */}
        <Pila x={xf} y={pila} w={140} n={lado ? nDer : nIzq} color={lado ? cDer : irene ? C.violeta : C.cian} opacity={conPila} />
        <Texto x={x + 310} y={pila + 250} size={150} ancla="centro" tipo="dato" color={C.gris} at={CUANTO - 0.1} out={(lado ? ESA : CIEN) - 0.25}>?</Texto>
        {lado ? (
          <>
            <Texto x={x + 310} y={yDer + 40} size={88} ancla="centro" tipo="dato" color={cDer} at={ESA}>{cifra * 4} $</Texto>
            <Texto x={x + 310} y={yDer + 106} size={34} ancla="centro" color={C.gris} at={ESA + 0.1}>al mes</Texto>
            <Texto x={x + 310} y={pila + 112} size={62} ancla="centro" tipo="dato" color={C.verde} at={CINCUENTA + 0.1}>−44 %</Texto>
            <Texto x={x + 310} y={pila + 394} size={36} ancla="centro" color={C.verde} at={PROGRAMA}>programa</Texto>
            <Texto x={x + 310} y={pila + 434} size={36} ancla="centro" color={C.verde} at={A("mejor")}>mejor</Texto>
            <Texto x={x + 310} y={pila + 475} size={30} ancla="centro" tipo="dato" color={C.gris} at={ANTHROPIC}>según Anthropic</Texto>
          </>
        ) : (
          <>
            <Texto x={x + 310} y={pila + 40} size={88} ancla="centro" tipo="dato" color={C.violeta} at={CIEN}>100 $</Texto>
            <Texto x={x + 310} y={pila + 106} size={34} ancla="centro" color={C.gris} at={A("mes")}>al mes</Texto>
          </>
        )}
      </div>
    );
  };

  // Trocitos: las palabras se parten
  const parte = tramo(t, TROCITOS, 0, 1, 0.4);
  const chips: [string, boolean][] = [["mi", true], ["tien", false], ["da", true], ["abre", true], ["hoy", true]];
  const yc = 1190;

  return (
    <Fondo>
      <Audio src={staticFile("mix/opus-5-6-mismo-precio.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={256} size={62} out={OPUS - 0.24} lineas={[
        [pal("Claude", -1), pal("no", NO), pal("ha", A("ha")), pal("bajado", A("bajado"))],
        [pal("el", A("el", 0)), pal("precio,", A("precio")), pal("pero", PERO0), pal("te", A("te")), pal("puede", A("puede"))],
        [pal("salir", SALIR), pal("más", A("mas", 0), C.verde), pal("barato", BARATO, C.verde)],
      ]} />
      <Escribe y={290} size={66} out={TRUCO - 0.24} lineas={[
        [pal("Opus", OPUS), pal("5.6", A("5")), pal("cuesta", CUESTA)],
        [pal("como", A("como")), pal("el", A("el", 1)), pal("anterior", A("anterior"))],
      ]} />
      <Escribe y={290} size={66} out={PONGAMOS - 0.24} lineas={[
        [pal("El", TRUCO), pal("truco", A("truco")), pal("está", A("esta"))],
        [pal("en", A("en", 0)), pal("cuántos", CUANTO, C.cian), pal("gasta", A("gasta"), C.cian)],
      ]} />
      <Escribe y={262} size={64} out={A("el", 3) - 0.24} lineas={[
        [pal("Un", PONGAMOS), pal("ejemplo:", PONGAMOS + 0.12), pal("Irene", IRENE, C.violeta)],
        [pal("programa", PROGRAMAR), pal("su", A("su")), pal("tienda", A("tienda"))],
      ]} />
      <Escribe y={262} size={64} out={ESA - 0.24} lineas={[
        [pal("El", A("el", 3)), pal("nuevo", NUEVO), pal("tardó", TARDO), pal("la", A("la"), C.verde), pal("mitad", MITAD, C.verde)],
        [pal("y", A("y", 2)), pal("costó", COSTO), pal("menos", P44, C.verde)],
      ]} />
      <Escribe y={262} size={64} out={SEGUN - 0.24} lineas={[
        [pal("Con", ESA), pal("esa", ESA + 0.08), pal("rebaja,", REBAJA)],
        [pal("Irene", IRENE2, C.violeta), pal("pagaría…", A("pagaria"))],
      ]} />
      <Escribe y={262} size={64} out={ES - 0.24} lineas={[
        [pal("Según", SEGUN), pal("Anthropic,", ANTHROPIC)],
        [pal("programa", PROGRAMA), pal("mejor", A("mejor"), C.verde)],
      ]} />
      <Escribe y={262} size={64} out={CAMBIAS - 0.24} lineas={[
        [pal("Pero", ES), pal("es", ES + 0.08), pal("una", ES + 0.16)],
        [pal("sola", A("solo|sola") + 0.1, C.ambar), pal("prueba", A("prueba", 1), C.ambar)],
      ]} />
      <Escribe y={262} size={64} out={CTA - 0.24} lineas={[
        [pal("¿Cambias", CAMBIAS), pal("ya", A("ya", 0))],
        [pal("o", O), pal("esperas?", ESPERAS)],
      ]} />
      <Escribe y={262} size={64} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 3))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Las dos columnas: la derecha sale de detrás de la izquierda */}
      {Columna(1)}
      {Columna(0)}

      {/* Gancho: una sola tarjeta, el precio quieto y el gasto que baja */}
      <div style={{ position: "absolute", inset: 0, opacity: hook }}>
        <div style={{ position: "absolute", left: 250, top: 640, width: 580, height: 92, boxSizing: "border-box", padding: "0 26px", borderRadius: 12, background: C.fila, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: HAND, fontSize: 42 }}>
          <span style={{ color: C.gris }}>precio</span>
          <span style={{ color: C.blanco }}>igual</span>
        </div>
        <Pila x={250} y={776} w={240} n={nHook} color={nHook < N ? C.verde : C.gris} />
        <Texto x={670} y={776 + (N - nHook) * PASO + 30} size={42} ancla="centro" color={nHook < N ? C.verde : C.blanco}>lo que pagas</Texto>
      </div>

      {/* Trocitos de palabra */}
      <div style={{ position: "absolute", left: 0, right: 0, top: yc - 50, display: "flex", justifyContent: "center", opacity: vis(t, MILLON - 0.05, pT) }}>
        {chips.map(([s, fin], i) => (
          <div key={s} style={{ height: 100, padding: `0 ${10 + 12 * parte}px`, marginRight: fin ? 14 + 6 * parte : 8 * parte, display: "flex", alignItems: "center", borderRadius: 14, border: `4px solid ${parte > 0.02 ? C.cian : "transparent"}`, background: parte > 0.02 ? C.hueco : "transparent", fontFamily: MONO, fontWeight: 700, fontSize: 58, color: C.blanco, marginLeft: i ? 0 : 14 }}>{s}</div>
        ))}
      </div>
      <Texto x={540} y={yc + 106} size={42} ancla="centro" color={C.cian} at={TROCITOS} out={pT}>trocitos de palabra</Texto>
      <Texto x={540} y={yc + 160} size={36} ancla="centro" tipo="dato" color={C.gris} at={PALABRA} out={pT}>(tokens)</Texto>
      {[L + CW / 2, R + CW / 2].map((x, i) => (
        <React.Fragment key={i}>
          <Paquete puntos={[[540 + (i ? 60 : -60), yc - 70], [x, 1020], [x, 960]]} at={LEE - 0.25} dur={0.6} color={C.cian} />
          <Paquete puntos={[[x, 960], [x, 1020], [540 + (i ? 60 : -60), yc - 70]]} at={ESCRIBE - 0.4} dur={0.45} color={C.cian} />
        </React.Fragment>
      ))}

      {/* Irene */}
      <div style={{ opacity: 1 - 0.6 * pero }}>
        <Tarjeta x={L} y={YI} w={W} h={HI} at={PONGAMOS + 0.1} />
        <Persona x={L + 66} y={YI + 14} size={68} at={IRENE - 0.05} />
        <Texto x={L + 118} y={YI + HI / 2} size={42} color={C.violeta} at={IRENE - 0.05}>Irene</Texto>
        <Texto x={L + 262} y={YI + HI / 2} size={36} tipo="dato" at={PROGRAMAR}>programa su tienda</Texto>
        <Texto x={L + W - 30} y={YI + HI / 2} size={34} ancla="der" at={PONGAMOS + 0.15}>ejemplo</Texto>
      </div>

      {/* La prueba: primero da el dato y al final es el pero */}
      <Tarjeta x={L} y={YB} w={W} h={HB} at={PRUEBA - 0.1} />
      <Texto x={L + 30} y={YB + HB / 2} size={40} at={PRUEBA - 0.05} color={t < ES ? C.blanco : C.ambar}>Una prueba externa</Texto>
      <Texto x={L + W - 30} y={YB + HB / 2} size={42} ancla="der" tipo="dato" color={C.verde} at={P44} out={REBAJA - 0.17}>cuesta 44 % menos</Texto>
      <Texto x={L + W - 30} y={YB + HB / 2} size={38} ancla="der" tipo="dato" color={C.ambar} at={MIDE}>mide con tus tareas</Texto>
      <Paquete puntos={[[L + W - 150, YB + HB / 2], [R + 100, YB + HB / 2], [R + 100, pila + 330]]} at={REBAJA + 0.05} dur={0.5} color={C.verde} texto="−44 %" />

      {/* Una sola selección a la vez */}
      <Seleccion x={250} y={640} w={580} h={92} at={NO} out={PERO0} color={C.blanco} />
      <Seleccion x={250} y={776} w={240} h={495} at={A("te")} out={pA - 0.1} color={C.verde} />
      <Seleccion x={L} y={cy + 92} w={W} h={100} at={CUATRO - 0.1} out={VEINTE - 0.25} color={C.blanco} />
      <Seleccion x={L} y={cy + 208} w={W} h={100} at={VEINTE - 0.05} out={pT - 0.2} color={C.blanco} />
      <Seleccion x={L + 14} y={pila - 6} w={W - 28} h={N * PASO + 6} at={CUANTO - 0.1} out={pI - 0.2} color={C.cian} />
      <Seleccion x={L} y={YI} w={W} h={HI} at={IRENE - 0.1} out={CIEN - 0.28} color={C.violeta} r={26} />
      <Seleccion x={L + 14} y={pila - 6} w={CW - 28} h={N * PASO + 6} at={CIEN - 0.08} out={PROGRAMAR - 0.25} color={C.violeta} />
      <Seleccion x={L} y={YI} w={W} h={HI} at={PROGRAMAR - 0.05} out={PRUEBA - 0.3} color={C.violeta} r={26} />
      <Seleccion x={L} y={YB} w={W} h={HB} at={PRUEBA - 0.1} out={NUEVO - 0.15} color={C.blanco} r={26} />
      <Seleccion x={R + 14} y={cy + 168} w={CW - 28} h={48} at={NUEVO + 0.05} out={COSTO - 0.2} color={C.verde} />
      <Seleccion x={L} y={YB} w={W} h={HB} at={COSTO} out={CON} color={C.verde} r={26} />
      <Seleccion x={R + 14} y={pila - 6} w={CW - 28} h={N * PASO + 6} at={ESA - 0.05} out={SEGUN - 0.2} color={C.verde} />
      <Seleccion x={R + 186} y={pila + 372} w={248} h={124} at={ANTHROPIC - 0.1} out={ES - 0.3} color={C.verde} />
      <Seleccion x={L} y={YB} w={W} h={HB} at={ES - 0.1} out={CAMBIAS - 0.2} color={C.ambar} r={26} />
      <Seleccion x={R} y={cy} w={CW} h={ch} at={CAMBIAS} out={O - 0.15} color={C.blanco} r={26} />
      <Seleccion x={L} y={cy} w={CW} h={ch} at={ESPERAS - 0.15} out={CTA - 0.1} color={C.blanco} r={26} />
      <Seleccion x={L + 14} y={cy + 84} w={W - 28} h={66} at={PARA - 0.1} out={MAS - 0.15} color={C.blanco} />
      <Seleccion x={R + 14} y={pila - 6} w={CW - 28} h={N * PASO + 6} at={MAS} color={C.verde} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
