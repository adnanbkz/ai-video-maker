// "Una acción, tres compradores" · estilo kodekloud · voz de Adnan (guion 6 del lote de 30)
// Un solo dibujo: arriba lo que se vende, abajo las tres órdenes. Las filas se ordenan de verdad: por precio
// (Pablo ↔ Sonia) y luego por hora (Sonia ↔ Carmen). Después la tarjeta de arriba se estira y es la ventanilla.
// Colores: ámbar = lo que manda (precio y hora), verde = Carmen gana, cian = solo la marca. Lo que falta, gris.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const TRES = A("tres");
const PABLO = A("pablo", 0), P20 = A("20", 0);
const CARMEN = A("carmen", 0), C21 = A("21", 0);
const SONIA = A("sonia", 0), S21 = A("21", 1), SEG = A("segundo", 0);
const ENTONCES = A("entonces"), RAUL = A("raul"), MENOS = A("menos");
const PRIMERO = A("primero"), PRECIO = A("precio"), PABLO2 = A("pablo", 1), FUERA = A("fuera");
const COMO1 = A("como", 0), EMPATE = A("empate"), MANDA2 = A("manda", 1), HORA = A("hora"), GANA = A("gana"), CARMEN2 = A("carmen", 1);
const COMO2 = A("como", 1), VENDER = A("vendersela");
const EN = A("en", 0), MUCHAS = A("muchas"), ORDENES = A("ordenes"), ATIENDEN = A("atienden"), DEUNA = A("una", 1);
const VENTANILLA = A("ventanilla"), SOLO = A("solo"), EMPLEADO = A("empleado");
const CUANDO = A("cuando"), LE = A("le"), TOCA = A("toca"), SONIA3 = A("sonia", 2), ESA = A("esa"), YA = A("ya", 0);
const TE = A("te"), PARECE = A("parece"), DECIDA = A("decida");
const CTA = A("sigueme"), PARA = A("para"), PERDERTE = A("perderte"), INFO = A("informacion");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });

// ---------- medidas ----------
const L = 78, W = 924; // tarjetas
const RX = 102, RW = 876, RH = 140; // filas
const YT = 490, HT = 190; // lo que se vende
const CP = 602, CH = 862, AC = 240; // centro de las columnas precio y hora, y su ancho
const CT = RX + 346; // hueco de la acción dentro de la fila
const paso = (i: number) => 330 + i * 156; // fila i, contada desde YT

// ---------- instantes propios ----------
const QUIEN = PABLO + 0.16;
const ORDEN1 = PRECIO - 0.05; // se ordenan por precio
const ORDEN2 = HORA - 0.05; // y por hora
const ENTREGA = EMPLEADO + 0.05; // la acción pasa a Carmen
const VUELVE = CUANDO - 0.06; // Carmen sale de la ventanilla
const SUBE = TOCA - 0.05; // le toca a Sonia

// El título de una acción: papel con su línea de cotización
const Accion: React.FC<{ x: number; y: number; size: number; color?: string; hueco?: boolean; op?: number; children?: React.ReactNode }> = ({ x, y, size, color = C.blanco, hueco, op = 1, children }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: op }}>
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <rect x={6} y={12} width={88} height={76} rx={10} strokeDasharray={hueco ? "12 11" : undefined} strokeWidth={hueco ? 4 : 6} fill={hueco ? "none" : C.hueco} />
      {hueco ? null : <path d="M22 66 L42 46 L56 58 L78 32 M62 32 H78 V48" />}
    </svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color }}>{children}</div>
  </div>
);

export const BolsaTres: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // La tarjeta de arriba se estira para tener mostrador y, al final, se recoge
  const abre = tramo(t, EN + 0.1, 0, 1) - tramo(t, TE + 0.1, 0, 1);
  const baja = (RH + 24) * abre;
  const yFila = (i: number) => YT + paso(i) + baja;
  const yMostrador = YT + HT;

  // Puesto de cada orden en la lista (0, 1, 2)
  const yP = yFila(tramo(t, ORDEN1, 0, 2)) + tramo(t, FUERA, 0, 24, 0.4);
  const enVentC = tramo(t, ATIENDEN, 0, 1) - tramo(t, VUELVE, 0, 1, 0.4);
  const enVentS = tramo(t, SUBE, 0, 1, 0.4) - tramo(t, TE + 0.1, 0, 1);
  const listaC = yFila(tramo(t, ORDEN2, 1, 0, 0.45));
  const listaS = yFila(2 - tramo(t, ORDEN1, 0, 2) + tramo(t, ORDEN2, 0, 1, 0.45));
  const yC = listaC + (yMostrador - listaC) * enVentC;
  const yS = listaS + (yMostrador - listaS) * enVentS;

  // La acción: en la tarjeta de arriba hasta que se entrega
  // Primero de lado y luego hacia abajo, para no pasar por encima del nombre
  const lado = tramo(t, ENTREGA, 0, 1, 0.22);
  const dado = tramo(t, ENTREGA + 0.16, 0, 1, 0.26);
  const tokX = L + 90 + (CT - L - 90) * lado;
  const tokY = YT + HT / 2 + (yC + RH / 2 - YT - HT / 2) * dado;
  const vendida = t >= ENTREGA + 0.2;

  // Raúl ↔ empleado: uno termina de irse antes de que entre el otro
  const raul = 1 - ease(t, VENTANILLA - 0.17, 0.14) + ease(t, TE + 0.2, 0.15);
  const ventana = ease(t, VENTANILLA - 0.02, 0.15) - ease(t, TE + 0.05, 0.14);
  const yNombre = YT + HT / 2 - tramo(t, MENOS - 0.25, 0, 32, 0.3);
  const gana = t >= CARMEN2 - 0.05;

  const filas = [
    { n: "Pablo", y: yP, at: PABLO, precio: "20", ap: P20, s: "00", as: P20 + 0.3, z: 2, off: ease(t, FUERA, 0.3) },
    { n: "Carmen", y: yC, at: CARMEN, precio: "21", ap: C21, s: "01", as: C21 + 0.3, z: t > COMO1 && t < SUBE ? 3 : 1, off: 0 },
    { n: "Sonia", y: yS, at: SONIA, precio: "21", ap: S21, s: "02", as: SEG, z: t > COMO1 && t < SUBE ? 1 : 3, off: 0 },
  ];
  const mandaPrecio = t >= PRECIO, mandaHora = t >= HORA;

  return (
    <Fondo>
      <Audio src={staticFile("mix/bolsa-tres-compradores.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={68} out={QUIEN - 0.24} lineas={[
        [pal("Hay", -1), pal("una", A("una", 0)), pal("acción", A("accion", 0)), pal("a", A("a", 0)), pal("la", A("la", 0)), pal("venta", A("venta"))],
        [pal("y", A("y", 0)), pal("tres", TRES), pal("la", A("la", 1)), pal("quieren", A("quieren"))],
      ]} />
      <Escribe y={320} size={74} out={RAUL - 0.24} lineas={[[pal("¿Quién", QUIEN), pal("se", QUIEN + 0.15), pal("la", QUIEN + 0.25), pal("lleva?", QUIEN + 0.35)]]} />
      <Escribe y={320} size={70} out={PRIMERO - 0.24} lineas={[[pal("Raúl", RAUL), pal("vende", A("vende")), pal("la", A("la", 2)), pal("suya", A("suya"))]]} />
      <Escribe y={320} size={70} out={COMO1 - 0.24} lineas={[[pal("Primero", PRIMERO), pal("manda", A("manda", 0)), pal("el", A("el")), pal("precio", PRECIO, C.ambar)]]} />
      <Escribe y={270} size={70} out={COMO2 - 0.24} lineas={[
        [pal("Si", COMO1), pal("hay", A("hay", 1)), pal("empate,", EMPATE)],
        [pal("manda", MANDA2), pal("la", A("la", 3)), pal("hora", HORA, C.ambar)],
      ]} />
      <Escribe y={270} size={64} out={MUCHAS - 0.24} lineas={[
        [pal("¿Cómo", COMO2), pal("evitan", A("evitan")), pal("vendérsela", VENDER)],
        [pal("también", A("tambien", 1)), pal("a", A("tambien", 1) + 0.1), pal("Sonia?", A("tambien", 1) + 0.18)],
      ]} />
      <Escribe y={270} size={70} out={VENTANILLA - 0.32} lineas={[
        [pal("En", MUCHAS), pal("muchas", MUCHAS + 0.08), pal("bolsas,", A("bolsas"))],
        [pal("de", DEUNA - 0.18), pal("una", DEUNA), pal("en", A("en", 1)), pal("una", A("una", 2))],
      ]} />
      <Escribe y={270} size={70} out={LE - 0.24} lineas={[
        [pal("Una", VENTANILLA - 0.08), pal("ventanilla,", VENTANILLA)],
        [pal("un", A("un", 1)), pal("solo", SOLO), pal("empleado", EMPLEADO)],
      ]} />
      <Escribe y={270} size={70} out={PARECE - 0.14} lineas={[
        [pal("Le", LE), pal("toca", TOCA), pal("a", SONIA3 - 0.15), pal("Sonia", SONIA3)],
        [pal("y", ESA - 0.05), pal("ya", ESA), pal("no", A("accion", 2)), pal("está", A("accion", 2) + 0.12)],
      ]} />
      <Escribe y={270} size={70} out={CTA - 0.04} lineas={[
        [pal("¿Es", PARECE + 0.1), pal("justo", A("justo")), pal("que", A("que", 1))],
        [pal("decida", DECIDA - 0.1), pal("un", DECIDA), pal("segundo?", DECIDA + 0.08, C.ambar)],
      ]} />
      <Escribe y={270} size={70} lineas={[[pal("Sígueme", CTA + 0.2), pal("en", A("en", 3))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Lo que se vende, que luego es la ventanilla */}
      <Tarjeta x={L} y={YT} w={W} h={HT + baja}>
        <div style={{ position: "absolute", left: 22, top: HT - 2, width: RW, height: RH, boxSizing: "border-box", borderRadius: 14, background: C.hueco, border: `3px dashed ${C.flecha}`, opacity: ease(t, EN + 0.45, 0.2) - ease(t, TE, 0.15), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.gris }}>
          <span style={{ opacity: 1 - ease(t, ATIENDEN - 0.1, 0.15) }}>le toca a…</span>
        </div>
      </Tarjeta>
      <Accion x={L + 90} y={YT + HT / 2} size={116} color={C.gris} hueco op={ease(t, ENTREGA, 0.2)} />
      <Texto x={L + 172} y={YT + 70} size={48} tipo="dato" out={ENTREGA - 0.12}>1 acción</Texto>
      <Texto x={L + 172} y={YT + 126} size={36} color={C.gris} out={ENTREGA - 0.12}>a la venta</Texto>
      <Texto x={L + 172} y={YT + HT / 2 - tramo(t, YA - 0.25, 0, 25, 0.3)} size={48} tipo="dato" at={ENTREGA + 0.42}>vendida</Texto>
      <Texto x={L + 172} y={YT + 126} size={36} color={C.gris} at={YA - 0.05}>ya no está</Texto>

      <Persona x={L + 556} y={YT + 48} size={96} color={t >= RAUL - 0.05 ? C.blanco : C.gris} />
      <div style={{ opacity: raul }}>
        <Texto x={L + 628} y={yNombre} size={44} color={C.gris} out={RAUL - 0.15}>vendedor</Texto>
        <Texto x={L + 628} y={yNombre} size={44} at={RAUL}>Raúl</Texto>
        <Texto x={L + 628} y={YT + 128} size={40} tipo="dato" at={MENOS}>mínimo 20 €</Texto>
      </div>
      <div style={{ opacity: ventana }}>
        <Texto x={L + 628} y={YT + 64} size={44}>Ventanilla</Texto>
        <Texto x={L + 628} y={YT + 128} size={40} tipo="dato" at={SOLO - 0.05}>1 empleado</Texto>
      </div>

      {/* La lista de órdenes de compra. Las cabeceras dicen qué manda */}
      <Tarjeta x={L} y={YT + HT + 30 + baja} w={W} h={632}>
        <div style={{ position: "absolute", left: 28, top: 38, fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.gris }}>Quieren comprar</div>
      </Tarjeta>
      {([[CP, "precio", "1.º ", mandaPrecio, PRECIO], [CH, "hora", "2.º ", mandaHora, HORA]] as const).map(([cx, nombre, orden, on, at]) => (
        <div key={nombre} style={{ position: "absolute", left: cx - AC / 2, top: YT + HT + 52 + baja, width: AC, height: 66, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "pre", fontFamily: MONO, fontWeight: 700, fontSize: 42, lineHeight: 1, color: on ? C.ambar : C.gris }}>
          {on ? <span style={{ opacity: ease(t, at, 0.2) }}>{orden}</span> : null}{nombre}
        </div>
      ))}

      {filas.map((f, i) => {
        const nombrado = t >= f.at - 0.03;
        const verde = i === 1 && gana;
        const luz = nombrado ? 1 : 0.55 + 0.45 * ease(t, TRES + i * 0.14, 0.2);
        // El precio se ilumina mientras manda; la hora, en las dos empatadas
        const cp = t >= PRECIO && t < MANDA2 && !(i === 0 && t > FUERA) ? C.ambar : verde ? C.verde : C.blanco;
        const cs = i > 0 && ((t >= HORA && t < COMO2) || t >= DECIDA) ? C.ambar : C.blanco;
        return (
          <div key={f.n} style={{ position: "absolute", left: RX, top: f.y, width: RW, height: RH, boxSizing: "border-box", borderRadius: 14, background: C.fila, border: `${verde ? 4 : 2}px solid ${verde ? C.verde : C.linea}`, boxShadow: `0 0 0 8px ${C.caja}`, zIndex: f.z }}>
            <div style={{ position: "absolute", inset: verde ? -4 : -2, opacity: luz * (1 - 0.55 * f.off) }}>
              <Persona x={64} y={28} size={84} color={verde ? C.verde : nombrado ? C.blanco : C.gris} />
              <Texto x={120} y={RH / 2} size={38} color={C.gris} out={f.at - 0.12}>comprador</Texto>
              <Texto x={120} y={RH / 2} size={46} color={verde ? C.verde : C.blanco} at={f.at - 0.03}>{f.n}</Texto>
              <Texto x={CP - RX} y={RH / 2} size={50} tipo="dato" ancla="centro" color={C.gris} out={f.ap - 0.1}>? €</Texto>
              <Texto x={CP - RX} y={RH / 2} size={50} tipo="dato" ancla="centro" color={cp} at={f.ap}>{f.precio} €</Texto>
              <Texto x={CH - RX} y={RH / 2} size={42} tipo="dato" ancla="centro" color={C.gris} out={f.as - 0.1}>--:--:--</Texto>
              <Texto x={CH - RX} y={RH / 2} size={42} tipo="dato" ancla="centro" color={C.gris} at={f.as}>10:00:<span style={{ color: cs }}>{f.s}</span></Texto>
              {/* Carmen gana y se lleva la acción; a Sonia, ¿también? */}
              {i === 1 ? <Sello x={CT - RX} y={RH / 2} tipo="ok" size={54} at={CARMEN2} out={ENTREGA - 0.05} /> : null}
              {i === 1 && dado >= 1 ? <Accion x={CT - RX} y={RH / 2} size={78} color={C.verde} /> : null}
              {i === 2 ? <Accion x={CT - RX} y={RH / 2} size={78} hueco op={vis(t, VENDER, EN - 0.1)}>?</Accion> : null}
              {i === 2 ? <Accion x={CT - RX} y={RH / 2} size={78} color={C.gris} hueco op={ease(t, YA - 0.05, 0.2)} /> : null}
            </div>
          </div>
        );
      })}

      <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
        {/* La acción viaja de la tarjeta a Carmen; al llegar pasa a formar parte de su fila */}
        {dado < 1 ? <Accion x={tokX} y={tokY} size={116 - 38 * lado} color={vendida ? C.verde : C.blanco} /> : null}

        {/* Una sola selección a la vez */}
        <Seleccion x={L + 14} y={YT + 16} w={450} h={HT - 36} at={-1} out={TRES - 0.15} color={C.blanco} />
        {[[PABLO, CARMEN], [CARMEN, SONIA], [SONIA, SEG - 0.05]].map(([a, b], i) => <Seleccion key={i} x={RX} y={yFila(i)} w={RW} h={RH} at={a - 0.1} out={b - 0.3} color={C.blanco} />)}
        <Seleccion x={CH - 104} y={yFila(2) + 22} w={208} h={RH - 44} at={SEG - 0.1} out={ENTONCES - 0.1} color={C.blanco} />
        <Seleccion x={L + 490} y={YT + 16} w={W - 504} h={HT - 36} at={RAUL - 0.1} out={PRIMERO - 0.15} color={C.blanco} />
        <Seleccion x={CP - 92} y={yFila(0) + 14} w={184} h={312 + RH - 28} at={PRIMERO + 0.05} out={PABLO2 - 0.3} color={C.ambar} />
        <Seleccion x={RX} y={yFila(2)} w={RW} h={RH} at={PABLO2 - 0.1} out={FUERA - 0.1} color={C.blanco} />
        <Seleccion x={CP - 92} y={yFila(0) + 14} w={184} h={156 + RH - 28} at={EMPATE - 0.1} out={MANDA2 - 0.25} color={C.ambar} />
        <Seleccion x={CH - 104} y={yFila(0) + 14} w={208} h={156 + RH - 28} at={MANDA2 - 0.05} out={GANA - 0.02} color={C.ambar} />
        <Seleccion x={RX} y={yFila(0)} w={RW} h={RH} at={CARMEN2 - 0.1} out={COMO2 - 0.2} color={C.verde} />
        <Seleccion x={RX} y={yFila(1)} w={RW} h={RH} at={VENDER - 0.1} out={EN - 0.1} color={C.blanco} />
        <Seleccion x={RX} y={yFila(0)} w={RW} h={156 + RH} at={ORDENES - 0.1} out={ATIENDEN - 0.2} color={C.blanco} />
        <Seleccion x={RX} y={yMostrador} w={RW} h={RH} at={ATIENDEN + 0.4} out={VENTANILLA - 0.3} color={C.blanco} />
        <Seleccion x={L + 490} y={YT + 16} w={W - 504} h={HT - 36} at={VENTANILLA - 0.1} out={ENTREGA} color={C.blanco} />
        <Seleccion x={RX} y={yMostrador} w={RW} h={RH} at={SUBE + 0.36} out={ESA - 0.05} color={C.blanco} />
        <Seleccion x={L + 14} y={YT + 16} w={450} h={HT - 36} at={ESA + 0.1} out={TE - 0.1} color={C.blanco} />
        <Seleccion x={CH - 104} y={yFila(0) + 14} w={208} h={156 + RH - 28} at={DECIDA - 0.1} out={CTA + 0.1} color={C.ambar} />
        {/* Resumen sin voz: 1.º precio, 2.º hora, Carmen */}
        <Seleccion x={CP - AC / 2 + 8} y={YT + HT + 52} w={AC - 16} h={66} at={PARA - 0.3} out={PERDERTE - 0.1} color={C.ambar} />
        <Seleccion x={CH - AC / 2 + 8} y={YT + HT + 52} w={AC - 16} h={66} at={PERDERTE + 0.1} out={INFO} color={C.ambar} />
        <Seleccion x={RX} y={yFila(0)} w={RW} h={RH} at={INFO + 0.2} color={C.verde} />
      </div>

      <AbsoluteFill style={{ background: "#000", zIndex: 5, opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
