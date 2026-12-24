// "CDN: pull o push" · estilo kodekloud · voz de Adnan (guion 25 del lote)
// Un solo dibujo: Sevilla arriba, el océano en medio y México abajo. La foto lo cruza cada vez, una vez (pull) o antes (push);
// al final, Sevilla se vuelve la tarjeta PULL y México la tarjeta PUSH.
// Colores: rojo = alguien espera, verde = llega al instante, ámbar = pagas sitio de más. El cian es solo de la marca.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, Marca, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const LUCAS = A("lucas", 0);
const GUITARRAS = A("guitarras");
const SEVILLA = A("sevilla");
const MEXICO = A("mexico");
const FOTOS = A("fotos", 0);
const CRUCEN = A("crucen");
const OCEANO = A("oceano");
const USA = A("usa");
const CDN = A("cdn");
const RED = A("red");
const ALMACENES = A("almacenes");
const COPIAS = A("copias");
const CERCA = A("cerca");
const CONPULL = A("con", 1);
const PULL = A("pull", 0);
const ALMACEN = A("almacen");
const PIDE = A("pide");
const ALGUIEN = A("alguien");
const PRIMERO = A("primer", 2);
const ESPERA = A("espera", 1);
const TRES = A("tres");
const DEMAS = A("demas");
const INSTANTE = A("instante");
const CONPUSH = A("con", 2);
const PUSH = A("push", 0);
const LUCAS2 = A("lucas", 1);
const ENVIA = A("envia");
const NO2 = A("no", 1);
const NADIE = A("nadie", 0);
const PAGAS = A("pagas");
const SITIO = A("sitio");
const QUIZA = A("quiza");
const NADIE2 = A("nadie", 1);
const FIN = A("para", 1) - 0.05; // el mapa se parte en dos tarjetas
const CATALOGO = A("catalogo", 0);
const PULL2 = A("pull", 1);
const GRAN = A("gran");
const ESTRENO = A("estreno", 0);
const LO = A("lo", 1);
const CATALOGO2 = A("catalogo", 1);
const ESTRENO2 = A("estreno", 1);
const CTA = A("sigueme");
const EN = A("en", 1);

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const P1 = LUCAS - 0.24; // del gancho al mapa
const col = (i: number) => 424 + i * 120; // columnas: cada original cae justo encima de su hueco
const YO = 600; // originales, en Sevilla
const YA = 1005; // huecos del almacén
const YC = 1255; // móviles de los clientes
const MX = [292, 600, 908]; // móviles
const PX = [162, 470, 778]; // personas
const CW = 450, X2 = 552, Y2 = 460, H2 = 900; // tarjetas finales
const CC = [L + CW / 2, X2 + CW / 2];

// Llegadas de las fotos (en segundos, siempre desde la voz)
const SINCDN = [FOTOS, CRUCEN - 0.05, OCEANO - 0.1].map((at) => ({ at, dur: 0.75 }));
const COPIA = { at: COPIAS - 0.35, dur: 0.55 };
const CERCAS = [0, 1, 2].map((i) => ({ at: CERCA + 0.12 + i * 0.08, dur: 0.3 }));
const LENTA = { at: ESPERA - 0.1, dur: 1.2 };
const PRIMERA = { at: LENTA.at + LENTA.dur, dur: 0.3 };
const RAPIDAS = [0, 1].map((i) => ({ at: DEMAS + 0.05 + i * 0.22, dur: 0.28 }));
const ANTES = [0, 1, 2, 3, 4].map((i) => ({ at: ENVIA - 0.18 + i * 0.08, dur: 0.45 }));
const NADIES = [0, 1, 2].map((i) => ({ at: NO2 + 0.02 + i * 0.08, dur: 0.26 }));
const llega = (v: { at: number; dur: number }) => v.at + v.dur - 0.05;

// ---------- la guitarra ----------
const Guitarra: React.FC<{ v: number; w: number }> = ({ v, w }) => {
  const cuerpo = "#2E2E34", claro = "#8A8A8A";
  return (
    <svg width={w} height={w * 1.19} viewBox="0 0 100 119" style={{ display: "block" }}>
      <g transform="rotate(32 50 60)">
        <rect x="46.500" y="10" width="7" height="58" rx="2" fill={claro} />
        <rect x="43" y="3" width="14" height="13" rx="3" fill={cuerpo} />
        {v % 2 === 0 && v < 4 ? (
          <>
            <path d="M50 50C61 50 66 56 64 64C63 69 72 74 72 86C72 99 62 106 50 106C38 106 28 99 28 86C28 74 37 69 36 64C34 56 39 50 50 50Z" fill={v === 2 ? claro : cuerpo} />
            <circle cx="50" cy="73" r="7" fill="#EAEAEA" />
            <rect x="41" y="89" width="18" height="4.500" rx="2" fill="#EAEAEA" />
          </>
        ) : (
          <>
            <path d={v === 1 ? "M31 50C36 47 40 60 50 60C60 60 62 45 69 49C74 53 65 65 67 74C69 82 76 88 70 98C64 107 36 107 30 98C24 88 32 82 33 74C34 65 26 54 31 50Z" : v === 4 ? "M48 58C58 60 66 47 71 53C75 60 66 66 68 75C70 83 77 90 70 99C62 107 38 107 30 99C24 89 30 82 32 74C34 62 38 56 48 58Z" : "M50 54L60 62L78 102L66 106L50 84L34 106L22 102L40 62Z"} fill={cuerpo} />
            <rect x="42" y={v !== 3 ? 74 : 66} width="16" height="4" rx="2" fill="#EAEAEA" />
            {v !== 3 ? <rect x="42" y="86" width="16" height="4" rx="2" fill="#EAEAEA" /> : null}
          </>
        )}
      </g>
    </svg>
  );
};
// La foto: papel blanco con la guitarra. x,y = centro. En ámbar = ocupa sitio y nadie la mira
const Foto: React.FC<{ x: number; y: number; w: number; v?: number; op?: number; ambar?: number }> = ({ x, y, w, v = 0, op = 1, ambar = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.595, width: w, height: w * 1.19, borderRadius: w * 0.1, background: "#EAEAEA", overflow: "hidden", opacity: op }}>
    <div style={{ position: "absolute", inset: 0, background: C.ambar, opacity: ambar }} />
    <div style={{ position: "absolute", left: w * 0.06, top: w * 0.07 }}><Guitarra v={v} w={w * 0.88} /></div>
  </div>
);
const Hueco: React.FC<{ x: number; y: number; w: number; op?: number }> = ({ x, y, w, op = 1 }) => (
  <svg width={w} height={w * 1.19} style={{ position: "absolute", left: x - w / 2, top: y - w * 0.595, opacity: op }}>
    <rect x={2} y={2} width={w - 4} height={w * 1.19 - 4} rx={w * 0.1} fill={C.hueco} stroke={C.flecha} strokeWidth={3} strokeDasharray="9 8" />
  </svg>
);
const Vuelo: React.FC<{ de: [number, number]; a: [number, number]; at: number; dur: number; w0?: number; w1?: number; v?: number }> = ({ de, a, at, dur, w0 = 104, w1 = 104, v = 0 }) => {
  const { t } = useT();
  if (t < at || t > at + dur + 0.2) return null;
  return <Foto x={tramo(t, at, de[0], a[0], dur)} y={tramo(t, at, de[1], a[1], dur)} w={tramo(t, at, w0, w1, dur)} v={v} op={vis(t, at - 0.15, at + dur)} />;
};
// Rueda de carga: solo la ve quien está esperando
const Rueda: React.FC<{ x: number; y: number; r: number; k: number; op: number }> = ({ x, y, r, k, op }) => (
  <svg width={r * 2 + 16} height={r * 2 + 16} style={{ position: "absolute", left: x - r - 8, top: y - r - 8, opacity: op }}>
    <circle cx={r + 8} cy={r + 8} r={r} fill="none" stroke={C.linea} strokeWidth={r * 0.24} />
    <circle cx={r + 8} cy={r + 8} r={r} fill="none" stroke={C.rojo} strokeWidth={r * 0.24} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, k)} 1`} transform={`rotate(-90 ${r + 8} ${r + 8})`} />
  </svg>
);
const Almacen: React.FC<{ x: number; y: number; size?: number; color?: string }> = ({ x, y, size = 48, color = C.gris }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x, top: y }}>
    <path d="M2.500 21V9L12 3.500L21.500 9V21M6.500 21V12.500H17.500V21M6.500 16.700H17.500" />
  </svg>
);
const OLA = Array.from({ length: 24 }, (_, i) => `${i ? "" : "M0 14 "}q11 -14 22 0 t22 0`).join(" ");

export const CdnPullPush: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const fin = t >= FIN;
  // tres sitios para cada pieza: gancho → mapa → tarjeta final
  // primero a lo ancho y luego a lo alto, para que nada se monte por el camino
  const pos = (a: number, b: number, c = b) => (fin ? tramo(t, FIN, b, c, 0.3) : tramo(t, P1, a, b, 0.3));
  const alto = (a: number, b: number, c = b) => (fin ? tramo(t, FIN + 0.2, b, c, 0.35) : tramo(t, P1 + 0.18, a, b, 0.4));
  const final = ease(t, FIN + 0.44, 0.18);

  // México crece hacia arriba cuando le montan el almacén
  const my = t > USA - 0.1 && !fin ? tramo(t, USA - 0.1, 1090, 860) : alto(600, 1090, 0) * (fin ? 0 : 1) + (fin ? tramo(t, FIN + 0.2, 860, Y2, 0.35) : 0);
  const mb = alto(1250, 1400, Y2 + H2);
  const mx = pos(L, L, X2), mw = pos(W, W, CW);

  // Fotos en los móviles y color de cada cliente
  const foto = (i: number) => {
    const tramos: [number, number][] = [
      [i ? -1 : 99, i ? P1 + 0.1 : 99],
      [llega(SINCDN[i]), USA - 0.05],
      [llega(CERCAS[i]), CONPULL],
      [llega(i ? RAPIDAS[i - 1] : PRIMERA), CONPUSH - 0.05],
      [llega(NADIES[i]), 1e9],
    ];
    return Math.max(...tramos.map(([a, b]) => vis(t, a, b)));
  };
  const colorCliente = (i: number) => {
    if (t < P1 + 0.1) return i ? C.verde : C.rojo;
    if (t < USA) return t > SINCDN[i].at - 0.05 ? C.rojo : C.gris;
    if (t < CONPULL) return t > llega(CERCAS[i]) ? C.verde : C.gris;
    if (t < CONPUSH) return i ? (t > llega(RAPIDAS[i - 1]) ? C.verde : C.gris) : t > PRIMERO - 0.1 ? C.rojo : C.gris;
    return t > llega(NADIES[i]) ? C.verde : C.gris;
  };
  const rueda = (i: number): [number, number] => {
    if (t < P1 + 0.3) return i ? [0, 0] : [0.08 + 0.05 * t, vis(t, -1, P1)];
    if (t < USA) return [0.1 + 0.9 * ease(t, SINCDN[i].at, 0.75), vis(t, SINCDN[i].at - 0.05, llega(SINCDN[i]))];
    if (i === 0 && t > CONPULL && t < CONPUSH) return [0.05 + 0.95 * ease(t, PRIMERO, llega(PRIMERA) - PRIMERO, (x) => x), vis(t, PRIMERO - 0.1, llega(PRIMERA))];
    return [0, 0];
  };
  // Huecos del almacén
  const hueco = (i: number) => Math.max(i ? 0 : vis(t, llega(COPIA), CONPULL), i ? 0 : vis(t, llega(LENTA), CONPUSH - 0.05), vis(t, llega(ANTES[i])));
  const ambar = (i: number) => (i ? ease(t, SITIO + 0.1 + i * 0.14, 0.2) : 0);
  const dimClientes = 1 - 0.6 * (ease(t, PAGAS, 0.3) - ease(t, FIN, 0.3));

  return (
    <Fondo>
      <Audio src={staticFile("mix/cdn-pull-push.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={256} size={72} out={P1 - 0.02} lineas={[
        [pal("El", -1), pal("primer", A("primer", 0)), pal("cliente", A("cliente", 0))],
        [pal("siempre", A("siempre")), pal("espera", A("espera", 0), C.rojo)],
      ]} />
      <Escribe y={462} size={50} out={P1 - 0.02} lineas={[[pal("¿Por", A("por", 0)), pal("qué", A("que", 0)), pal("tu", A("tu")), pal("web", A("web")), pal("le", A("le")), pal("va", A("va")), pal("lenta?", A("lenta"))]]} />
      <Escribe y={300} size={66} out={FOTOS - 0.24} lineas={[[pal("Lucas", LUCAS), pal("vende", A("vende")), pal("guitarras", GUITARRAS)]]} />
      <Escribe y={300} size={66} out={USA - 0.24} lineas={[[pal("Cada", FOTOS), pal("foto", FOTOS + 0.12), pal("cruza", CRUCEN, C.rojo), pal("el", A("el", 1)), pal("océano", OCEANO)]]} />
      <Escribe y={256} size={66} out={PULL - 0.24} lineas={[
        [pal("Usa", USA), pal("una", USA + 0.1), pal("CDN:", CDN)],
        [pal("copias", COPIAS, C.verde), pal("cerca", CERCA, C.verde), pal("del", A("del")), pal("cliente", A("cliente", 2))],
      ]} />
      <Escribe y={256} size={66} out={PRIMERO - 0.4} lineas={[
        [pal("PULL:", PULL), pal("el", A("el", 3)), pal("almacén", ALMACEN)],
        [pal("pide", PIDE), pal("la", PIDE + 0.12), pal("foto", A("foto"))],
      ]} />
      <Escribe y={256} size={66} out={PUSH - 0.24} lineas={[
        [pal("El", PRIMERO - 0.16), pal("primero", PRIMERO), pal("espera;", ESPERA, C.rojo)],
        [pal("los", A("los")), pal("demás,", DEMAS), pal("casi", A("casi")), pal("nada", INSTANTE - 0.2, C.verde)],
      ]} />
      <Escribe y={256} size={66} out={SITIO - 0.24} lineas={[
        [pal("PUSH:", PUSH), pal("Lucas", LUCAS2), pal("la", A("la", 3)), pal("envía", ENVIA)],
        [pal("antes", A("antes")), pal("y", NO2 - 0.1), pal("no", NO2, C.verde), pal("espera", NO2 + 0.14, C.verde), pal("nadie", NADIE - 0.12, C.verde)],
      ]} />
      <Escribe y={256} size={66} out={CATALOGO - 0.24} lineas={[
        [pal("Pero", SITIO - 0.02), pal("pagas", SITIO + 0.06), pal("sitio", SITIO + 0.14, C.ambar)],
        [pal("por", A("por", 1)), pal("fotos", A("fotos", 1)), pal("sin", QUIZA - 0.1, C.ambar), pal("mirar", QUIZA, C.ambar)],
      ]} />
      <Escribe y={300} size={66} out={LO - 0.24} lineas={[[pal("¿Cuál", CATALOGO), pal("te", CATALOGO + 0.15), pal("conviene?", A("enorme"))]]} />
      <Escribe y={256} size={66} out={EN - 0.24} lineas={[
        [pal("¿Lo", LO), pal("tuyo", A("tuyo")), pal("es", A("es")), pal("catálogo", CATALOGO2)],
        [pal("o", A("o")), pal("estreno?", ESTRENO2)],
      ]} />
      <Escribe y={256} size={66} lineas={[[pal("Sígueme", EN - 0.02), pal("en", EN + 0.1)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* El océano */}
      <div style={{ position: "absolute", left: L, top: 700, width: W, height: Math.max(0, Math.min(my, 1090) - 712), overflow: "hidden", opacity: vis(t, SEVILLA + 0.1, FIN - 0.1) }}>
        <svg width={W} height={400}>
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={OLA} transform={`translate(${i % 2 ? -22 : 0} ${10 + i * 48})`} fill="none" stroke="#303036" strokeWidth={4} strokeLinecap="round" />)}
        </svg>
      </div>
      <div style={{ position: "absolute", left: L + 14, top: 744, padding: "8px 16px", background: C.fondo, opacity: vis(t, SEVILLA + 0.35, FIN - 0.1) }}>
        <div style={{ fontFamily: "'Permanent Marker', cursive", fontSize: 36, lineHeight: 1.1, color: t > OCEANO - 0.1 && t < USA ? C.blanco : C.gris }}>océano</div>
      </div>

      {/* Sevilla: la tienda y los originales. Al final es la tarjeta PULL */}
      <Tarjeta x={L} y={460} w={tramo(t, FIN, W, CW, 0.3)} h={tramo(t, FIN + 0.2, 220, H2, 0.35)} at={P1 + 0.4} />
      <div style={{ opacity: 1 - ease(t, FIN - 0.05, 0.2) }}>
        <Texto x={108} y={498} size={38} at={SEVILLA - 0.05}>Sevilla</Texto>
        <Persona x={180} y={522} nombre="Lucas" color={C.blanco} size={92} at={P1 + 0.42} />
        <Texto x={372} y={498} size={34} color={C.gris} at={GUITARRAS}>sus fotos</Texto>
      </div>

      {/* México: los clientes y, después, el almacén. Al final es la tarjeta PUSH */}
      <Tarjeta x={mx} y={my} w={mw} h={mb - my} />
      <Texto x={108} y={(t < USA - 0.1 ? 1090 : my) + 34} size={38} at={MEXICO - 0.05} out={FIN - 0.1}>México</Texto>
      <Tarjeta x={102} y={my + 70} w={876} h={150} nivel={2} at={CDN - 0.15} out={FIN - 0.05} />
      <Texto x={126} y={my + 145} size={50} at={CDN - 0.05} out={ALMACENES - 0.25}>CDN</Texto>
      <div style={{ opacity: vis(t, ALMACENES - 0.05, FIN - 0.1) }}>
        <Almacen x={126} y={944} size={50} color={t > SITIO ? C.ambar : C.gris} />
        <Texto x={126} y={1020} size={38}>almacén</Texto>
        <Texto x={126} y={1058} size={32} color={C.ambar} at={SITIO}>lleno</Texto>
      </div>

      {/* Una red: hay más almacenes en otros países */}
      {[0, 1].map((i) => (
        <div key={i} style={{ opacity: vis(t, RED + i * 0.14, CONPULL - 0.05) }}>
          <Tarjeta x={L + i * 474} y={1416} w={450} h={84}>
            <Almacen x={24} y={16} />
          </Tarjeta>
          <Texto x={L + i * 474 + 92} y={1458} size={36} color={C.gris}>otro país</Texto>
          <Foto x={L + i * 474 + 400} y={1458} w={54} op={ease(t, llega(COPIA) + i * 0.1, 0.2)} />
        </div>
      ))}

      {/* Flechas: rojas si cruzan con alguien esperando, verdes si salen de cerca */}
      {MX.map((x, i) => <Flecha key={"s" + i} de={[424, 690]} a={[x, YC - 84]} at={SINCDN[i].at - 0.05} dur={0.45} out={USA - 0.1} color={C.rojo} />)}
      <Flecha de={[424, 690]} a={[424, 912]} at={COPIA.at - 0.15} out={CONPULL - 0.05} />
      <Flecha de={[424, 918]} a={[424, 692]} at={PIDE - 0.05} out={LENTA.at - 0.15} color={C.gris} />
      <Flecha de={[424, 690]} a={[424, 918]} at={LENTA.at - 0.05} out={CONPUSH - 0.05} color={C.rojo} />
      {[0, 1, 2, 3, 4].map((i) => <Flecha key={"p" + i} de={[col(i), 690]} a={[col(i), 918]} at={ANTES[i].at - 0.05} out={PAGAS - 0.1} color={C.gris} />)}
      {MX.map((x, i) => (
        <React.Fragment key={"c" + i}>
          <Flecha de={[x, 1090]} a={[x, YC - 84]} at={CERCAS[i].at - 0.05} out={CONPULL - 0.05} color={C.verde} dur={0.2} />
          <Flecha de={[x, 1090]} a={[x, YC - 84]} at={(i ? RAPIDAS[i - 1] : PRIMERA).at - 0.05} out={CONPUSH - 0.05} color={i ? C.verde : C.rojo} dur={0.2} />
          <Flecha de={[x, 1090]} a={[x, YC - 84]} at={NADIES[i].at - 0.05} out={PAGAS} color={C.verde} dur={0.2} />
        </React.Fragment>
      ))}

      {/* Los clientes con su móvil */}
      <div style={{ opacity: dimClientes }}>
        {[0, 1, 2].map((i) => {
          const px = pos(232 + i * 308, PX[i], CC[1] + (i - 1) * 120), py = alto(632, 1205, 772), ps = pos(130, 100, 92);
          const fx = pos(232 + i * 308, MX[i]), fy = alto(996, YC), fw = pos(200, 92);
          const [k, op] = rueda(i);
          return (
            <React.Fragment key={i}>
              <Persona x={px} y={py} size={ps} color={colorCliente(i)} />
              <div style={{ opacity: 1 - ease(t, FIN - 0.05, 0.2) }}>
                <div style={{ position: "absolute", left: fx - fw * 0.59, top: fy - fw * 0.79, width: fw * 1.18, height: fw * 1.58, boxSizing: "border-box", borderRadius: fw * 0.17, border: `4px solid ${C.gris}`, background: C.hueco }} />
                <Hueco x={fx} y={fy} w={fw} />
                <Rueda x={fx} y={fy} r={fw * 0.24} k={k} op={op} />
                <Foto x={fx} y={fy} w={fw} op={foto(i)} />
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <Texto x={232} y={800} size={38} ancla="centro" color={C.rojo} out={P1 - 0.1}>el primero</Texto>
      <Texto x={694} y={800} size={38} ancla="centro" color={C.verde} out={P1 - 0.1}>los demás</Texto>
      <Texto x={232} y={1200} size={36} ancla="centro" tipo="dato" color={C.rojo} out={P1 - 0.1}>cargando…</Texto>
      <Texto x={694} y={1200} size={36} ancla="centro" tipo="dato" color={C.verde} out={P1 - 0.1}>al instante</Texto>

      {/* Lo que tarda cada uno */}
      <div style={{ position: "absolute", left: 640, top: 700, width: 370, height: 140, background: C.fondo, opacity: vis(t, TRES - 0.1, CONPUSH - 0.05) }} />
      <Texto x={810} y={766} size={104} ancla="centro" tipo="dato" color={C.rojo} at={TRES} out={CONPUSH - 0.05}>3<span style={{ marginLeft: 20 }}>s</span></Texto>
      <Texto x={810} y={834} size={34} ancla="centro" color={C.gris} at={TRES + 0.1} out={CONPUSH - 0.05}>(ejemplo)</Texto>
      <>
        <Texto x={232} y={1366} size={36} ancla="centro" color={C.rojo} at={ESPERA} out={CONPUSH - 0.2}>espera</Texto>
        <Texto x={694} y={1366} size={36} ancla="centro" color={C.verde} at={INSTANTE - 0.2} out={CONPUSH - 0.2}>casi al instante</Texto>
      </>
      <Texto x={540} y={1366} size={36} ancla="centro" color={C.verde} at={NADIE - 0.05} out={PAGAS}>nadie espera</Texto>
      <Texto x={724} y={892} size={34} ancla="centro" color={C.ambar} at={NADIE2 - 0.05} out={FIN - 0.1}>¿y si nadie las mira?</Texto>

      {/* Fotos: originales en Sevilla y copias en el almacén; las dos filas acaban en su tarjeta */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ox = tramo(t, FIN, col(i), CC[0] + (i - 2) * 76, 0.3), oy = tramo(t, FIN + 0.2, YO, 690, 0.35), w = tramo(t, FIN, 104, 66, 0.3);
        const hx = tramo(t, FIN, col(i), CC[1] + (i - 2) * 76, 0.3), hy = fin ? tramo(t, FIN + 0.2, YA, 690, 0.35) : my + 145;
        return (
          <React.Fragment key={i}>
            <Hueco x={ox} y={oy} w={w} op={final} />
            <Foto x={ox} y={oy} w={w} v={i} op={vis(t, GUITARRAS - 0.05 + i * 0.1) * (i ? 1 - ease(t, FIN + 0.3, 0.3) : 1)} />
            <Hueco x={hx} y={hy} w={w} op={vis(t, CDN - 0.17 + i * 0.03)} />
            <Foto x={hx} y={hy} w={w} v={i} op={hueco(i)} ambar={ambar(i)} />
          </React.Fragment>
        );
      })}

      {/* Viajes */}
      {SINCDN.map((v, i) => <Vuelo key={"a" + i} de={[424, YO]} a={[MX[i], YC]} w1={92} {...v} />)}
      <Vuelo de={[424, YO]} a={[424, YA]} {...COPIA} />
      {CERCAS.map((v, i) => <Vuelo key={"b" + i} de={[424, YA]} a={[MX[i], YC]} w1={92} {...v} />)}
      <Paquete puntos={[[292, 1136], [292, 1090], [424, 1005]]} at={ALGUIEN} dur={0.4} color={C.gris} texto="¿foto?" />
      <Paquete puntos={[[424, 940], [424, 700]]} at={ALGUIEN + 0.55} dur={0.6} color={C.gris} texto="¿foto?" />
      <Vuelo de={[424, YO]} a={[424, YA]} {...LENTA} />
      <Vuelo de={[424, YA]} a={[MX[0], YC]} w1={92} {...PRIMERA} />
      {RAPIDAS.map((v, i) => <Vuelo key={"d" + i} de={[424, YA]} a={[MX[i + 1], YC]} w1={92} {...v} />)}
      {ANTES.map((v, i) => <Vuelo key={"e" + i} de={[col(i), YO]} a={[col(i), YA]} v={i} {...v} />)}
      {NADIES.map((v, i) => <Vuelo key={"f" + i} de={[424, YA]} a={[MX[i], YC]} w1={92} {...v} />)}

      {/* Tarjetas finales */}
      <div style={{ opacity: final }}>
        {["PULL", "PUSH"].map((n, j) => {
          const x = (j ? X2 : L) + 32;
          return (
            <React.Fragment key={n}>
              <Texto x={x} y={516} size={64}>{n}</Texto>
              <Texto x={x} y={588} size={34} color={C.gris}>{j ? "Lucas la envía antes" : "la pide el almacén"}</Texto>
              <Texto x={x} y={920} size={34} color={C.gris}>¿Quién espera?</Texto>
              <Texto x={x} y={968} size={42} color={j ? C.verde : C.rojo}>{j ? "nadie" : "solo el primero"}</Texto>
              <Texto x={x} y={1050} size={34} color={C.gris}>¿Qué pagas?</Texto>
              <Texto x={x} y={1098} size={42} color={j ? C.ambar : C.blanco}>{j ? "sitio de más" : "solo lo pedido"}</Texto>
              <Tarjeta x={x - 8} y={1160} w={CW - 48} h={176} nivel={2} />
              <Texto x={x + 16} y={1206} size={34} color={C.gris}>Úsala para un</Texto>
              <Texto x={x + 16} y={1272} size={40} at={j ? GRAN - 0.05 : CATALOGO - 0.05}>{j ? "gran estreno" : "catálogo enorme"}</Texto>
              {j ? <Texto x={x + 16} y={1272} size={40} color={C.gris} out={GRAN - 0.15}>?</Texto> : null}
            </React.Fragment>
          );
        })}
        {[0, 1, 2].map((i) => <Persona key={i} x={CC[0] + (i - 1) * 120} y={772} size={92} color={i ? C.verde : C.rojo} />)}
      </div>

      {/* Una sola selección a la vez */}
      <Seleccion x={92} y={624} w={280} h={612} at={0} out={A("espera", 0) + 0.3} color={C.rojo} r={26} />
      <Seleccion x={92} y={624} w={280} h={612} at={A("justo") - 0.1} out={P1 - 0.1} color={C.rojo} r={26} />
      <Seleccion x={364} y={530} w={600} h={138} at={GUITARRAS + 0.4} out={MEXICO - 0.35} color={C.blanco} />
      <Seleccion x={L} y={1090} w={W} h={310} at={MEXICO - 0.1} out={FOTOS - 0.1} color={C.blanco} r={26} />
      <Seleccion x={102} y={930} w={876} h={150} at={ALMACENES - 0.1} out={CERCA} color={C.blanco} />
      <Seleccion x={102} y={930} w={876} h={150} at={ALMACEN - 0.1} out={ALGUIEN - 0.25} color={C.blanco} />
      <Seleccion x={102} y={1180} w={260} h={150} at={ALGUIEN - 0.05} out={PRIMERO - 0.3} color={C.blanco} />
      <Seleccion x={102} y={1180} w={260} h={150} at={PRIMERO - 0.1} out={DEMAS - 0.25} color={C.rojo} />
      <Seleccion x={410} y={1180} w={568} h={150} at={DEMAS - 0.05} out={CONPUSH - 0.1} color={C.verde} />
      <Seleccion x={L} y={460} w={W} h={220} at={LUCAS2 - 0.1} out={NO2 - 0.2} color={C.blanco} />
      <Seleccion x={102} y={1180} w={876} h={150} at={NO2} out={PAGAS - 0.1} color={C.verde} />
      <Seleccion x={102} y={930} w={876} h={150} at={SITIO - 0.1} out={FIN - 0.2} color={C.ambar} />
      <Seleccion x={L} y={Y2} w={CW} h={H2} at={PULL2 - 0.45} out={GRAN - 0.3} color={C.blanco} r={26} />
      <Seleccion x={X2} y={Y2} w={CW} h={H2} at={GRAN - 0.1} out={LO - 0.1} color={C.blanco} r={26} />
      <Seleccion x={L} y={Y2} w={CW} h={H2} at={CATALOGO2 - 0.1} out={ESTRENO2 - 0.25} color={C.blanco} r={26} />
      <Seleccion x={X2} y={Y2} w={CW} h={H2} at={ESTRENO2 - 0.05} out={CTA} color={C.blanco} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
