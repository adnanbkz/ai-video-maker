// "El estante ochenta y dos" · estilo kodekloud · voz de Adnan (guion 15 del lote)
// Un solo dibujo: los cien estantes del almacén. Se pliegan en "Tabla hash" y sus paquetes bajan a ser las hojas del árbol.
// Colores: violeta = Pilar, ámbar = lo que toca mirar, verde = lo rápido de cada caso. Cian, solo la marca.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Icono, MONO, Marca, P, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const CASI = A("casi");
const PILAR = A("pilar");
const SOLO = A("solo");
const PIDEN = A("piden");
const ACABA = A("acaba");
const N82 = A("82", 0);
const DIRECTOS = A("directos");
const LLEGA = A("82", 1);
const ESO = A("eso");
const CUENTA = A("cuenta");
const DICE = A("dice");
const HUECO = A("hueco");
const CADA = A("cada", 0);
const DOS = A("dos", 0);
const CAEN = A("caen");
const TOCA = A("toca");
const DOS2 = A("dos", 1);
const OTRA = A("otra");
const ARBOL = A("arbol", 0);
const NOMBRES = A("nombres");
const CADA2 = A("cada", 1);
const PASO = A("paso");
const DESCARTAS = A("descartas");
const MITAD = A("mitad");
const CON = A("con", 0);
const N24 = A("24|veinticuatro");
const SALTO = A("salto", 0);
const ENTONCES = A("entonces");
const QUIERES = A("quieres");
const TODOS = A("todos");
const CLIENTES = A("clientes");
const LA_A = A("a", 2);
const LA_C = A("c");
const AHI = A("ahi");
const SALTO2 = A("salto", 1);
const ARBOL3 = A("arbol", 2);
const CON2 = A("con", 1);
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924, FIN = 1484;

// Los ocho clientes, por orden alfabético, y el estante donde cae cada uno (Pilar y Vera, en el mismo)
const GENTE: [string, number][] = [["Ana", 47], ["Bea", 15], ["Cruz", 93], ["Diego", 60], ["Hugo", 28], ["Luis", 36], ["Pilar", 82], ["Vera", 82]];
const OCUPADOS = [47, 15, 93, 60, 28, 36];

const BAJA = PILAR - 0.24; // la cuadrícula deja sitio a Pilar
const GY = 700, PASO_Y = 78;
const celda = (n: number) => ({ x: L + (n % 10) * (W + 8) / 10, y: GY + Math.floor(n / 10) * PASO_Y, w: (W + 8) / 10 - 8, h: PASO_Y - 8 });
const centro = (n: number): P => { const c = celda(n); return [c.x + c.w / 2, c.y + c.h / 2]; };

const PLIEGA = OTRA;
const COMPARA = CON - 0.1;
const ABRE = ENTONCES - 0.05;
const PASOS = [PASO, DESCARTAS + 0.32, MITAD];
// qué hojas se descartan en cada paso
const FUERA: [number, number][] = [[0, 4], [4, 6], [7, 8]];

const HX = (i: number) => 100 + 55 + i * 110;
const NODOS: { txt: string; de: number; a: number; nivel: number }[] = [
  { txt: "A–Z", de: 0, a: 8, nivel: 0 },
  { txt: "A–G", de: 0, a: 4, nivel: 1 }, { txt: "H–Z", de: 4, a: 8, nivel: 1 },
  { txt: "A–B", de: 0, a: 2, nivel: 2 }, { txt: "C–G", de: 2, a: 4, nivel: 2 }, { txt: "H–L", de: 4, a: 6, nivel: 2 }, { txt: "M–Z", de: 6, a: 8, nivel: 2 },
  ...GENTE.map(([n], i) => ({ txt: n, de: i, a: i + 1, nivel: 3 })),
];
const nx = (n: { de: number; a: number }) => (HX(n.de) + HX(n.a - 1)) / 2;
const NACE = [ARBOL - 0.05, ARBOL + 0.12, ARBOL + 0.29, ARBOL + 0.4];

export const TablaHash: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---- la cuadrícula: grande, luego con Pilar encima, luego plegada y al final dentro de su tarjeta
  const dentro = t >= ABRE; // ya vive dentro de la tarjeta "Tabla hash"
  const gx = dentro ? 102 : L, gw = dentro ? 876 : W;
  const gy = dentro ? 590 : t < PLIEGA ? tramo(t, BAJA, 520, GY) : tramo(t, PLIEGA, GY, 520);
  const py = dentro ? 42 : t < PLIEGA ? tramo(t, BAJA, 96, PASO_Y) : tramo(t, PLIEGA, PASO_Y, 7);
  const hueco = dentro ? 6 : 8;
  const cw = (gw + hueco) / 10 - hueco, ch = Math.max(2, py - hueco);
  const vGrid = dentro ? ease(t, ABRE + 0.02, 0.1) : 1 - ease(t, PLIEGA, 0.2);
  const detalle = ease(t, DOS, 0.25) - ease(t, OTRA - 0.3, 0.25);

  // ---- las dos tarjetas
  const fase = (a: number, b: number, c: number) => (t < ABRE ? tramo(t, COMPARA, a, b) : tramo(t, ABRE, b, c));
  const hy = tramo(t, PLIEGA, GY, 500);
  const hh = t < COMPARA ? tramo(t, PLIEGA, 772, 104) : fase(104, 186, 518);
  const ay = fase(632, 712, 1036);
  const nivelY = [fase(790, 930, 1152), fase(975, 1078, 1231), fase(1160, 1226, 1310), fase(1400, 1406, 1420)];
  const alto = [58, 58, 58, 70];
  const ancho = [140, 120, 110, 102];
  const apagado = (n: { de: number; a: number }) => {
    let k = 0;
    FUERA.forEach(([d, a], i) => { if (n.de >= d && n.a <= a) k = ease(t, PASOS[i], 0.25); });
    return k * (1 - ease(t, COMPARA, 0.3));
  };
  const llenos = Math.min(24, Math.max(0, Math.ceil((t - N24) / 0.04)));

  // el estante 82 que se abre para enseñar sus dos paquetes
  const c82 = celda(82);
  const ab = tramo(t, DOS, 0, 1, 0.45) - tramo(t, OTRA - 0.42, 0, 1, 0.4);
  const mez = (a: number, b: number) => a + (b - a) * ab;
  const filaY = celda(50).y;

  return (
    <Fondo>
      <Audio src={staticFile("mix/estante-ochenta-y-dos.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={258} size={58} out={SOLO - 0.24} lineas={[
        [pal("¿Cómo", -1), pal("encuentras", A("encuentras")), pal("un", A("un", 0)), pal("paquete", A("paquete"))],
        [pal("entre", A("entre")), pal("diez", A("10|diez", 0)), pal("millones", A("millones", 0))],
        [pal("casi", CASI, C.verde), pal("sin", CASI + 0.12, C.verde), pal("buscar?", CASI + 0.24, C.verde)],
      ]} />
      <Escribe y={280} size={64} out={ESO - 0.24} lineas={[
        [pal("Solo", SOLO), pal("su", PIDEN - 0.1), pal("teléfono", A("telefono") - 0.1, C.violeta)],
        [pal("y", A("asi")), pal("directos", DIRECTOS, C.verde), pal("al", A("al", 0)), pal("estante", A("estante|stand"))],
      ]} />
      <Escribe y={280} size={64} out={DOS - 0.24} lineas={[
        [pal("Eso", ESO), pal("es", A("es", 0)), pal("una", A("una", 0)), pal("tabla", A("tabla")), pal("hash", A("hash"))],
        [pal("Una", CUENTA - 0.15), pal("cuenta", CUENTA), pal("da", DICE), pal("el", HUECO - 0.15), pal("hueco", HUECO, C.verde)],
      ]} />
      <Escribe y={280} size={64} out={OTRA - 0.24} lineas={[
        [pal("¿Dos", DOS), pal("en", CAEN), pal("el", CAEN + 0.15), pal("mismo?", CAEN + 0.3)],
        [pal("Miras", TOCA, C.ambar), pal("los", TOCA + 0.12, C.ambar), pal("dos", TOCA + 0.24, C.ambar)],
      ]} />
      <Escribe y={280} size={64} out={CADA2 - 0.24} lineas={[
        [pal("La", OTRA), pal("otra", OTRA + 0.05), pal("opción:", A("opcion")), pal("un", ARBOL - 0.14), pal("árbol", ARBOL)],
        [pal("Nombres", NOMBRES), pal("ordenados", A("ordenados"))],
      ]} />
      <Escribe y={280} size={64} out={CON - 0.05} lineas={[
        [pal("Cada", CADA2), pal("paso", PASO)],
        [pal("descarta", DESCARTAS), pal("la", DESCARTAS + 0.4), pal("mitad", DESCARTAS + 0.52)],
      ]} />
      <Escribe y={310} size={70} out={ENTONCES - 0.12} lineas={[[pal("¿Y", CON + 0.19), pal("con", CON + 0.22), pal("diez", A("10|diez", 1) + 0.1), pal("millones?", A("millones", 1))]]} />
      <Escribe y={280} size={64} out={TODOS - 0.22} lineas={[
        [pal("Entonces,", ENTONCES + 0.12), pal("¿para", A("para", 0)), pal("qué", A("que", 2))],
        [pal("quieres", QUIERES), pal("el", QUIERES + 0.12), pal("árbol?", QUIERES + 0.24)],
      ]} />
      <Escribe y={280} size={64} out={SALTO2 - 0.2} lineas={[
        [pal("Para", TODOS), pal("sacar", TODOS + 0.1), pal("a", CLIENTES - 0.12), pal("todos", CLIENTES)],
        [pal("de", A("de", 1)), pal("la", LA_A - 0.15), pal("A", LA_A, C.verde), pal("a", LA_A + 0.16), pal("la", LA_A + 0.28), pal("C", LA_C, C.verde)],
      ]} />
      <Escribe y={280} size={64} out={CTA - 0.04} lineas={[
        [pal("¿Salto", SALTO2 + 0.04), pal("o", A("o")), pal("árbol?", ARBOL3)],
        [pal("¿Con", CON2 - 0.05), pal("cuál", CON2 + 0.03), pal("te", CON2 + 0.1), pal("quedas?", CON2 + 0.16)],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA + 0.2), pal("en", CTA + 0.42)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Pilar, su teléfono y la cuenta */}
      <div style={{ opacity: (1 - 0.6 * ease(t, CAEN, 0.25)) * (1 - ease(t, OTRA - 0.32, 0.2)) }}>
        <Persona x={130} y={510} nombre="Pilar" size={96} at={PILAR} />
        <Tarjeta x={206} y={530} w={346} h={104} at={PIDEN - 0.05}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: MONO, fontWeight: 700, fontSize: 42, color: C.blanco, whiteSpace: "pre" }}>
            <Icono n="movil" size={46} color={C.gris} />
            <span>6•• ••• •<span style={{ marginLeft: 14, color: t >= N82 ? C.violeta : C.blanco }}>{t >= N82 ? "82" : "••"}</span></span>
          </div>
        </Tarjeta>
        <Flecha de={[564, 582]} a={[602, 582]} at={CUENTA - 0.15} dur={0.2} />
        <Tarjeta x={616} y={530} w={226} h={104} at={CUENTA - 0.05}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HAND, fontSize: 32, lineHeight: 1.15, color: C.blanco }}>últimas<br />dos cifras</div>
        </Tarjeta>
        <Flecha de={[854, 582]} a={[886, 582]} at={DICE - 0.2} dur={0.2} />
        <Texto x={950} y={582} size={72} tipo="dato" ancla="centro" color={C.verde} at={DICE - 0.05}>82</Texto>
      </div>

      {/* Tarjeta en la que se pliega la cuadrícula */}
      <Tarjeta x={L} y={hy} w={W} h={hh} at={PLIEGA}>
        <div style={{ position: "absolute", left: 28, top: 30, fontFamily: HAND, fontSize: 40, lineHeight: 1.1, color: C.blanco, opacity: ease(t, PLIEGA + 0.18, 0.2) }}>Tabla hash</div>
      </Tarjeta>
      {(() => {
        const y = hy + 53, x = L + W - 28;
        return <>
          <Texto x={x} y={y} size={36} tipo="dato" ancla="der" color={C.gris} at={PLIEGA + 0.35} out={SALTO - 0.3}>teléfono → 82</Texto>
          <Texto x={x} y={y} size={44} tipo="dato" ancla="der" color={C.verde} at={SALTO - 0.1} out={CLIENTES - 0.3}>1 salto</Texto>
          <Texto x={x} y={y} size={38} ancla="der" color={C.ambar} at={CLIENTES - 0.05} out={SALTO2 - 0.3}>sueltos</Texto>
          <Texto x={x} y={y} size={40} ancla="der" color={C.verde} at={SALTO2 - 0.05}>para encontrar uno</Texto>
        </>;
      })()}

      {/* Los cien estantes */}
      <div style={{ position: "absolute", inset: 0, opacity: vGrid * (1 - 0.65 * detalle) }}>
        {vGrid > 0 ? Array.from({ length: 100 }, (_, n) => {
          const x = gx + (n % 10) * (cw + hueco), y = gy + Math.floor(n / 10) * py;
          const k = dentro ? [47, 15, 93].indexOf(n) : -1;
          const suelto = k >= 0 && t >= CLIENTES + k * 0.12 && t < SALTO2 - 0.1;
          const verde = n === 82 && (dentro ? t >= SALTO2 - 0.05 : t >= LLEGA);
          const lleno = OCUPADOS.includes(n) && t >= CADA + 0.45 + OCUPADOS.indexOf(n) * 0.05;
          return (
            <div key={n} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, opacity: dentro ? ease(hy + hh - 10, y + ch - 6, 10) : 1, boxSizing: "border-box", borderRadius: dentro ? 8 : 12, overflow: "hidden", background: suelto ? C.ambar : verde ? C.verde : dentro ? C.fila : C.caja, border: `2px solid ${suelto ? C.ambar : verde ? C.verde : C.linea}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: dentro ? "center" : "space-between", padding: dentro ? 0 : "6px 0 7px" }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: dentro ? 30 : 34, lineHeight: 1, color: suelto || verde ? "#0A0A0A" : lleno && !dentro ? C.blanco : C.gris }}>{suelto ? GENTE[k][0] : String(n).padStart(2, "0")}</div>
              {dentro ? null : (
                <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 17 }}>
                  {[0, 1, 2].map((i) => <div key={i} style={{ width: 12 + ((n * 7 + i * 5) % 3) * 3, height: 9 + ((n * 3 + i * 7) % 3) * 4, borderRadius: 3, background: verde ? "#0A0A0A" : lleno && i === 1 ? "#FFFFFF" : "#45454C" }} />)}
                </div>
              )}
            </div>
          );
        }) : null}
      </div>

      {/* El estante 82, abierto */}
      <div style={{ opacity: ease(ab, 0.01, 0.14) }}>
        <Tarjeta x={mez(c82.x, L)} y={mez(c82.y, filaY)} w={mez(c82.w, W)} h={mez(c82.h, 4 * PASO_Y - 8)} borde={C.verde}>
          <div style={{ position: "absolute", left: 26, top: 20, fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.verde, whiteSpace: "nowrap", opacity: ease(ab, 0.3, 0.2) }}>Estante 82</div>
          {[["Pilar", -1, C.violeta], ["Vera", CAEN, C.blanco]].map(([n, at, col], i) => (
            <div key={i} style={{ position: "absolute", left: 22, right: 22, top: 80 + i * 104, height: 90, boxSizing: "border-box", borderRadius: 12, background: C.fila, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 38, whiteSpace: "nowrap", color: C.blanco, opacity: ease(ab, 0.6, 0.3) }}>
              <span style={{ color: col as string, opacity: ease(t, at as number, 0.15) }}>{n}</span>
              <span style={{ opacity: ease(t, at as number, 0.15) }}>6•• ••• •82</span>
            </div>
          ))}
        </Tarjeta>
      </div>

      {/* Paquetes que viajan */}
      <Paquete puntos={[[511, 582], centro(82)]} at={DIRECTOS - 0.1} dur={LLEGA - DIRECTOS + 0.05} color={C.violeta} texto="82" />
      {OCUPADOS.map((n, i) => <Paquete key={n} puntos={[[950, 640], centro(n)]} at={CADA - 0.1 + i * 0.05} dur={0.55} color="#FFFFFF" />)}
      <Paquete puntos={[[950, 640], [540, filaY + 233]]} at={CAEN - 0.45} dur={0.45} color="#FFFFFF" />

      {/* El árbol */}
      <Tarjeta x={L} y={ay} w={W} h={FIN - ay} at={PLIEGA + 0.5}>
        <div style={{ position: "absolute", left: 28, top: 28, fontFamily: HAND, fontSize: 40, lineHeight: 1.1, color: C.blanco }}>Árbol</div>
      </Tarjeta>
      <Texto x={L + W - 28} y={ay + 51} size={40} tipo="dato" ancla="der" color={C.ambar} at={N24 - 0.05} out={ENTONCES - 0.1}>{Math.max(2, llenos)} comparaciones</Texto>
      <Texto x={L + W - 28} y={ay + 51} size={38} ancla="der" color={C.verde} at={AHI - 0.1} out={ARBOL3 - 0.25}>seguidos</Texto>
      <Texto x={L + W - 28} y={ay + 51} size={40} ancla="der" color={C.verde} at={ARBOL3}>para un tramo seguido</Texto>

      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {NODOS.filter((n) => n.nivel > 0).map((n, i) => {
          const padre = NODOS.find((p) => p.nivel === n.nivel - 1 && p.de <= n.de && p.a >= n.a)!;
          const x1 = nx(padre), y1 = nivelY[n.nivel - 1] + 29, x2 = nx(n), y2 = nivelY[n.nivel] - alto[n.nivel] / 2;
          const k = ease(t, NACE[n.nivel], 0.25);
          return k > 0 ? <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={C.flecha} strokeWidth={4} strokeLinecap="round" opacity={1 - 0.8 * apagado(n)} /> : null;
        })}
      </svg>
      {NODOS.map((n, i) => {
        const hoja = n.nivel === 3, k = n.de;
        const at = hoja ? PLIEGA : NACE[n.nivel];
        if (t < at) return null;
        const w = ancho[n.nivel], h = alto[n.nivel];
        let x = nx(n) - w / 2, y = nivelY[n.nivel] - h / 2, ww = w;
        if (hoja) { // cada hoja es el paquete que baja desde su estante
          const c = celda(GENTE[k][1]), t0 = PLIEGA + 0.02 + (7 - k) * 0.03;
          x = tramo(t, t0, c.x, x, 0.55); y = tramo(t, t0, c.y, y, 0.55); ww = tramo(t, t0, c.w, w, 0.55);
        }
        const enTramo = hoja && k < 3 && t >= [LA_A, LA_A + 0.23, LA_C][k];
        const nom = ease(t, NOMBRES + k * 0.06, 0.15);
        const tinta = enTramo ? "#0A0A0A" : n.txt === "Pilar" ? C.violeta : C.blanco;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: ww, height: h, boxSizing: "border-box", borderRadius: 12, background: enTramo ? C.verde : hoja ? C.fila : C.caja2, border: `2px solid ${enTramo ? C.verde : C.linea}`, opacity: (hoja ? 1 : vis(t, at)) * (1 - 0.78 * apagado(n)), fontFamily: MONO, fontWeight: 700, fontSize: hoja ? 33 : 36, lineHeight: 1 }}>
            {hoja ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: C.gris, opacity: nom > 0 ? 0 : 1 }}>{GENTE[k][1]}</div> : null}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: tinta, opacity: hoja ? nom : 1 }}>{n.txt}</div>
          </div>
        );
      })}

      {/* Un segmento = una vez que miras: 24 frente a 1, a la misma escala */}
      {[{ y: hy + 104, n: t >= SALTO ? 1 : 0, c: C.verde }, { y: ay + 104, n: llenos, c: C.ambar }].map((b, j) => (
        <div key={j} style={{ position: "absolute", left: L + 28, top: b.y, width: W - 56, height: 48, display: "flex", gap: 6, opacity: vis(t, COMPARA + 0.2, ABRE - 0.15) }}>
          {Array.from({ length: 24 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 5, background: i < b.n ? b.c : C.linea }} />)}
        </div>
      ))}

      {/* Una sola selección a la vez */}
      {t < BAJA ? [[34, -1], [67, A("encuentras")], [21, A("paquete")], [58, A("10|diez", 0)]].map(([n, at], i, l) => {
        const x = L + (n % 10) * (W + 8) / 10, y = 520 + Math.floor(n / 10) * 96;
        return <Seleccion key={i} x={x} y={y} w={cw} h={88} at={at} out={(l[i + 1]?.[1] ?? CASI) - 0.15} color={C.ambar} />;
      }) : null}
      <Seleccion x={490} y={556} w={42} h={52} at={ACABA + 0.1} out={DIRECTOS - 0.15} color={C.violeta} r={14} />
      <Seleccion {...c82} at={LLEGA - 0.1} out={CUENTA - 0.2} color={C.verde} />
      <Seleccion x={616} y={530} w={226} h={104} at={CUENTA - 0.05} out={HUECO - 0.2} color={C.verde} r={26} />
      <Seleccion {...c82} at={HUECO - 0.05} out={DOS - 0.15} color={C.verde} />
      <Seleccion x={L + 26} y={filaY + 84} w={W - 52} h={90} at={TOCA - 0.1} out={DOS2 - 0.4} color={C.ambar} />
      <Seleccion x={L + 26} y={filaY + 188} w={W - 52} h={90} at={DOS2 - 0.26} out={OTRA - 0.48} color={C.ambar} />
      {[NODOS[0], NODOS[2], NODOS[6], NODOS[13]].map((n, i) => {
        const w = ancho[n.nivel], h = alto[n.nivel];
        return <Seleccion key={i} x={nx(n) - w / 2} y={nivelY[n.nivel] - h / 2} w={w} h={h} at={[CADA2 - 0.4, ...PASOS][i] - 0.05} out={(PASOS[i] ?? COMPARA + 0.05) - 0.2} color={C.ambar} />;
      })}
      <Seleccion x={L + 28} y={ay + 104} w={W - 56} h={48} at={N24 - 0.1} out={SALTO - 0.25} color={C.ambar} />
      <Seleccion x={L + 28} y={hy + 104} w={30} h={48} at={SALTO - 0.1} out={ABRE - 0.2} color={C.verde} />
      <Seleccion x={L} y={ay} w={W} h={FIN - ay} at={QUIERES} out={CLIENTES - 0.2} color={C.blanco} r={26} />
      <Seleccion x={HX(0) - 51} y={nivelY[3] - 35} w={322} h={70} at={AHI - 0.1} out={SALTO2 - 0.25} color={C.verde} />
      <Seleccion x={L} y={hy} w={W} h={hh} at={SALTO2 - 0.05} out={ARBOL3 - 0.2} color={C.verde} r={26} />
      <Seleccion x={L} y={ay} w={W} h={FIN - ay} at={ARBOL3 - 0.05} out={CTA} color={C.verde} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
