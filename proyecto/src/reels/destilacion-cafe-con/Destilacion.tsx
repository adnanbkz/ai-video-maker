// "Café con ___": una IA grande enseña a una pequeña (destilación) · estilo kodekloud · voz de Adnan
// Un solo dibujo: el bloque de Manuela (70 cuadros) arriba y el móvil de Iker debajo. El bloque no cabe en el móvil,
// así que cada pieza se abre en tarjeta, Iker copia las barras de Manuela y las dos vuelven a su sitio: nube y móvil.
// Colores: violeta = Manuela (la grande), cian = Iker (la pequeña), rojo = no cabe o se estropea.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Marca, MONO, Palabra, Paquete, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const ENSENA = A("ensena");
const PEQUENA = A("pequena", 0);
const PIDE = A("pide");
const TU = A("tu", 0);
const NOLLEGA = A("no", 0);
const SON = A("son");
const SETENTA = A("70|setenta");
const MIL = A("mil");
const NUMEROS = A("numeros");
const DOS = A("2|dos");
const UNO = A("uno");
const SI = A("si");
const RECORTAS = A("recortas");
const LOCO = A("loco");
const ESTROPEAS = A("estropeas");
const MEJOR = A("mejor");
const PONERLA = A("ponerla");
const DAR = A("dar");
const MANUELA = A("manuela", 0);
const COMPLETA = A("completa");
const CAFE = A("cafe");
const NODICE = A("no", 1);
const SOLOLECHE = A("solo", 0);
const LECHE = A("leche", 0);
const OCHENTA = A("80|ochenta");
const QUINCE = A("15|quince");
const CINCO = A("5|cinco");
const RESTO = A("resto");
const IKER = A("iker", 0);
const COPIA = A("copia");
const DUDAS = A("dudas");
const APRENDE = A("aprende");
const MAS = A("mas");
const VIENDO = A("viendo");
const TRAS = A("tras");
const MUCHAS = A("muchas");
const FRASES = A("frases");
const IKER2 = A("iker", 1);
const SOLO = A("solo", 2);
const DEST = A("destilacion");
const SABE = A("sabe");
const MANUELA2 = A("manuela", 1);
const CABE = A("cabe");
const LISTA = A("lista");
const APANADA = A("apanada");
const BOLSILLO = A("bolsillo");
const CTA = A("sigueme") + 0.4; // la pregunta se queda medio segundo entera antes de cambiar

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
// Valor con varias paradas: [cuándo, valor]; la primera es el arranque
const paradas = (t: number, ps: [number, number][], dur = 0.5) => ps.slice(1).reduce((v, [t0, x], i) => v + tramo(t, t0, 0, x - ps[i][1], dur), ps[0][1]);

const L = 78, W = 924;
const YF = 470, HF = 110; // tira de la frase
const YM = 610; // tarjeta de Manuela
const COLS = 14, FILS = 5; // 70 cuadros: 70.000 millones de números
const BX = 290, BW = 540; // las barras de los dos: 540 px = 100 %
const OPC = ["leche", "hielo", "el resto"];
const MAN = [80, 15, 5];
// Lo que dice Iker, frase a frase; cada paso suma 100
const PASOS: [number, number[]][] = [[-1, [35, 20, 45]], [COPIA + 0.6, [52, 18, 30]], [MAS, [66, 17, 17]], [TRAS - 0.1, [74, 16, 10]], [MUCHAS + 0.05, MAN]];
const IGUAL = MUCHAS + 0.45;

// Orden fijo y desordenado para el recorte a lo loco
const orden = Array.from({ length: 70 }, (_, i) => (i * 37 + 11) % 70);

const T0 = MANUELA - 0.3, TM = NODICE - 0.3, TI = IKER - 0.3, TF = A("trabaja");
const PX = 540, FX = 290; // eje del móvil al principio y al final

export const Destilacion: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Bloque de Manuela: arriba → sobre el móvil → arriba → cabecera de su tarjeta → nube
  const gx = paradas(t, [[0, 108], [TM, 108], [TF, 135]]);
  const gy = paradas(t, [[0, 560], [TU, 816], [SETENTA, 560], [T0, 800], [TM, 637], [TF, 684]]);
  const gw = paradas(t, [[0, 864], [TM, 140], [TF, 310]]);
  const paso = gw / COLS, hueco = Math.max(2, paso * 0.13);
  const mitad = ease(t, NOLLEGA - 0.02, 0.01) * (1 - ease(t, SETENTA, 0.05)); // la parte que no cabe, en rojo
  const cuenta = ease(t, MIL - 0.1, NUMEROS - MIL + 0.3, (x) => x);
  const contando = t > SETENTA + 0.05 && t < NUMEROS + 0.25;
  const roto = ease(t, ESTROPEAS, 0.12) * (1 - ease(t, MEJOR, 0.3));

  // Móvil de Iker: móvil → sube → vuelve → se pliega en una línea → tarjeta abierta → móvil
  const px = paradas(t, [[0, PX - 135], [TU, PX - 150], [SETENTA + 0.4, PX - 135], [T0, L], [TF, FX - 125]]);
  const pw = paradas(t, [[0, 270], [TU, 300], [SETENTA + 0.4, 270], [T0, W], [TF, 250]]);
  const py = paradas(t, [[0, 970], [TU, 690], [SETENTA + 0.4, 970], [T0, 1230], [TI, 1050], [TF, 960]]);
  const ph = paradas(t, [[0, 480], [TU, 560], [SETENTA + 0.4, 480], [T0, 120], [TI, 400], [TF, 500]]);
  const esMovil = 1 - ease(t, T0, 0.4) + ease(t, TF + 0.1, 0.4);
  const movilVis = 1 - vis(t, SETENTA - 0.05, MEJOR);

  // Cuadrado de Iker
  const sx = paradas(t, [[0, PX], [T0, 142], [TF, FX]]);
  const sy = paradas(t, [[0, 1190], [T0, 1290], [TI, 1106], [TF, 1125]]);
  const ss = paradas(t, [[0, 140], [T0, 68], [TI, 56], [TF, 130]]);
  const sVis = 1 - vis(t, PIDE - 0.3, MEJOR + 0.1);
  const iker = OPC.map((_, i) => paradas(t, PASOS.map(([a, v]) => [a, v[i]] as [number, number]), 0.35));
  const mini = t < MEJOR ? OPC.map((_, i) => tramo(t, PEQUENA + 0.1, [35, 20, 45][i], MAN[i], 0.4)) : iker;

  // Tarjeta de Manuela
  const my = tramo(t, T0, 530, YM);
  const mh = paradas(t, [[0, 400], [T0, 580], [TI, 400]]);
  const filaM = (i: number) => YM + tramo(t, TI, 205 + i * 135, 134 + i * 92);
  const cy = t < TF ? py : 1050;
  const filaI = (i: number) => cy + 134 + i * 92;
  const bh = tramo(t, TI, 70, 52);
  const man = [
    paradas(t, [[0, 0], [SOLOLECHE, 100], [OCHENTA, 80]], 0.4),
    paradas(t, [[0, 0], [QUINCE, 15]], 0.4),
    paradas(t, [[0, 0], [CINCO, 5]], 0.35),
  ];
  const dicho = [OCHENTA, QUINCE, CINCO];
  const marcaY = ease(t, COPIA, 0.5); // las marcas violetas bajan de Manuela a Iker
  const lejos = 1 - 0.6 * (ease(t, SOLO + 0.1, 0.3) - ease(t, DEST - 0.1, 0.3));

  return (
    <Fondo>
      <Audio src={staticFile("mix/destilacion-cafe-con.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={68} out={PIDE - 0.24} lineas={[
        [pal("Una", -1), pal("IA", 0.2), pal("grande", A("grande", 0), C.violeta)],
        [pal("enseña", ENSENA), pal("a", ENSENA + 0.22), pal("una", ENSENA + 0.32), pal("pequeña", ENSENA + 0.45, C.cian)],
      ]} />
      <Escribe y={290} size={70} out={TU - 0.24} lineas={[[pal("Pide", PIDE), pal("mucha", A("140")), pal("memoria", A("140") + 0.2, C.violeta)]]} />
      <Escribe y={300} size={70} out={SON + 0.3} lineas={[[pal("Tu", TU), pal("móvil", A("movil", 0)), pal("no", NOLLEGA, C.rojo), pal("llega", A("llega"), C.rojo)]]} />
      <Escribe y={300} size={66} out={RECORTAS - 0.24} lineas={[[pal("Está", SETENTA + 0.38), pal("hecha", SETENTA + 0.5), pal("de", A("de", 1)), pal("números", NUMEROS, C.violeta)]]} />
      <Escribe y={270} size={66} out={PONERLA - 0.24} lineas={[
        [pal("¿Recortarla", RECORTAS), pal("a", A("a", 2)), pal("lo", A("lo", 0)), pal("loco?", LOCO)],
        [pal("Se", ESTROPEAS - 0.1, C.rojo), pal("estropea", ESTROPEAS, C.rojo)],
      ]} />
      <Escribe y={300} size={66} out={COMPLETA - 0.24} lineas={[[pal("Mejor", PONERLA), pal("que", PONERLA + 0.15), pal("dé", DAR), pal("clase", A("clase"), C.violeta)]]} />
      <Escribe y={300} size={66} out={NODICE - 0.24} lineas={[[pal("Completa", COMPLETA), pal("la", COMPLETA + 0.15), pal("frase", A("frase"), C.violeta)]]} />
      <Escribe y={300} size={66} out={OCHENTA - 0.24} lineas={[[pal("No", NODICE), pal("dice", A("dices|dice", 1)), pal("solo", SOLOLECHE), pal("leche", LECHE)]]} />
      <Escribe y={300} size={66} out={IKER - 0.24} lineas={[[pal("Reparte", OCHENTA), pal("sus", OCHENTA + 0.15), pal("apuestas", OCHENTA + 0.3, C.violeta)]]} />
      <Escribe y={270} size={66} out={MAS - 0.14} lineas={[
        [pal("Iker", IKER, C.cian), pal("copia", COPIA), pal("el", A("ese")), pal("reparto,", A("reparto"))],
        [pal("dudas", DUDAS, C.cian), pal("incluidas", A("incluidas"), C.cian)],
      ]} />
      <Escribe y={300} size={66} out={TRAS - 0.24} lineas={[[pal("Así", MAS + 0.1), pal("aprende", MAS + 0.2), pal("más", MAS + 0.35, C.cian)]]} />
      <Escribe y={270} size={66} out={DEST - 0.24} lineas={[
        [pal("Tras", TRAS), pal("muchas", MUCHAS), pal("frases,", FRASES)],
        [pal("Iker", IKER2, C.cian), pal("trabaja", A("trabaja")), pal("solo", SOLO)],
      ]} />
      <Escribe y={256} size={80} out={LISTA - 0.24} lineas={[[pal("Destilación", DEST)]]} />
      <Escribe y={368} size={52} out={LISTA - 0.24} lineas={[[pal("Sabe", SABE), pal("menos,", A("menos")), pal("pero", A("pero", 0)), pal("cabe", CABE, C.cian)]]} />
      <Escribe y={270} size={62} out={CTA - 0.24} lineas={[
        [pal("¿Lista", LISTA), pal("en", A("en", 1)), pal("la", A("la", 5)), pal("nube", A("nube"), C.violeta)],
        [pal("o", A("o")), pal("apañada", APANADA), pal("en", A("en", 2)), pal("el", A("el")), pal("bolsillo?", BOLSILLO, C.cian)],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.1)], [pal("noticiasde.ia", CTA + 0.2, C.cian)]]} />

      {/* La nube del final, detrás del bloque */}
      <svg width={424} height={350} viewBox="0 0 424 350" style={{ position: "absolute", left: 78, top: 495, opacity: vis(t, TF + 0.08) * lejos }}>
        <path d="M95 335 C35 335 5 295 5 248 C5 198 45 162 92 164 C100 85 160 30 230 35 C290 38 335 75 350 130 C395 132 419 175 419 230 C419 290 380 335 330 335 Z" fill={C.caja} stroke={C.flecha} strokeWidth={5} strokeLinejoin="round" />
      </svg>

      {/* Móvil / tarjeta de Iker: la misma caja todo el vídeo */}
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, boxSizing: "border-box", borderRadius: 22 + 22 * esMovil, background: C.caja, border: `${2 + 3 * esMovil}px solid ${esMovil > 0.5 ? C.gris : C.linea}`, opacity: movilVis }}>
        <div style={{ position: "absolute", left: "50%", top: 22, width: 70, height: 8, marginLeft: -35, borderRadius: 4, background: C.gris, opacity: esMovil }} />
      </div>

      {/* Tarjeta de Manuela */}
      <Tarjeta x={L} y={my} w={W} h={mh} at={T0 + 0.1} out={TF} />

      {/* El bloque: 70 cuadros */}
      <div style={{ opacity: lejos }}>
        {Array.from({ length: COLS * FILS }, (_, i) => {
          const c = i % COLS, f = Math.floor(i / COLS);
          const x = gx + c * paso, y = gy + f * paso;
          const centro = x + paso / 2;
          const fuera = mitad > 0.5 && (centro < PX - 150 || centro > PX + 150);
          const corte = orden[i] < 32 && t > RECORTAS + (orden[i] / 32) * (LOCO + 0.15 - RECORTAS) && t < MEJOR + 0.1 + (orden[i] / 32) * 0.35;
          const apagado = contando && c / COLS + f / COLS / FILS > cuenta;
          const color = corte ? C.caja : apagado ? C.linea : roto > 0.5 || fuera ? C.rojo : C.violeta;
          return <div key={i} style={{ position: "absolute", left: x + hueco / 2, top: y + hueco / 2, width: paso - hueco, height: paso - hueco, borderRadius: paso * 0.13, background: color }} />;
        })}
      </div>
      {/* El borde del móvil, por delante, para que se vea lo que se sale */}
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, boxSizing: "border-box", borderRadius: 44, border: `6px solid ${C.blanco}`, opacity: vis(t, TU + 0.1, SETENTA - 0.05) }} />

      {/* Nombres del bloque */}
      <Texto x={108} y={gy - 44} size={42} color={C.violeta} out={T0 - 0.1}>la grande</Texto>
      <Texto x={972} y={gy - 46} size={76} tipo="dato" ancla="der" at={A("140")} out={RECORTAS - 0.1}>140 GB</Texto>
      <Texto x={PX} y={1306} size={36} ancla="centro" color={C.cian} at={-1} out={PIDE - 0.3}>la pequeña</Texto>
      <Texto x={PX} y={1306} size={36} ancla="centro" color={C.cian} at={MEJOR + 0.15} out={T0 - 0.1}>la pequeña</Texto>
      <Texto x={PX} y={1300} size={42} ancla="centro" color={C.gris} at={TU + 0.3} out={SETENTA - 0.05}>tu móvil</Texto>

      {/* La grande enseña a la pequeña */}
      <Flecha de={[PX, 884]} a={[PX, 954]} at={-1} out={PIDE - 0.3} />
      {[0, 1, 2].map((i) => <Paquete key={i} puntos={[[PX, 880], [PX, 1100]]} at={ENSENA - 0.15 + i * 0.2} dur={0.5} />)}
      <Flecha de={[PX, 884]} a={[PX, 954]} at={DAR - 0.1} out={T0 - 0.05} />
      {[0, 1].map((i) => <Paquete key={i} puntos={[[PX, 880], [PX, 1100]]} at={DAR + i * 0.16} dur={0.35} />)}

      {/* La cuenta exacta */}
      {([["números", "70.000.000.000", MIL - 0.05], ["bytes cada uno", "× 2", DOS], ["memoria", "= 140 GB", UNO - 0.1]] as [string, string, number][]).map(([a, b, at], i) => (
        <Fila key={a} x={L} y={950 + i * 128} w={W} h={108} at={at - 0.05} out={RECORTAS - 0.2} izq={<span style={{ fontFamily: HAND, fontWeight: 400, fontSize: 42, color: i === 2 ? C.violeta : C.gris }}>{a}</span>} der={<span style={{ fontSize: 62 }}>{b}</span>} colorDer={i === 2 ? C.violeta : C.blanco} />
      ))}

      {/* Recortada a lo loco, responde mal */}
      <Tarjeta x={L} y={960} w={W} h={190} at={RECORTAS} out={MEJOR - 0.05} borde={roto > 0.5 ? C.rojo : undefined}>
        <div style={{ position: "absolute", left: 30, top: 26, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.gris }}>ahora responde</div>
        <div style={{ position: "absolute", left: 30, top: 96, fontFamily: MONO, fontWeight: 700, fontSize: 60, lineHeight: 1, color: roto > 0.5 ? C.rojo : C.blanco, whiteSpace: "pre" }}>{t < LOCO ? "café con leche" : t < ESTROPEAS ? "ca é c n le he" : "c# é ?n l%%he"}</div>
      </Tarjeta>

      {/* Tira de la frase: la frase, luego la comparación, luego muchas frases */}
      <Tarjeta x={L} y={YF} w={W} h={HF} at={COMPLETA - 0.05} out={TF - 0.05}>
        <div style={{ position: "absolute", inset: 0, padding: "0 30px", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: vis(t, -1, APRENDE - 0.03) }}>
          <span style={{ fontFamily: HAND, fontSize: 40, color: C.gris }}>la frase</span>
          <span style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: MONO, fontWeight: 700, fontSize: 56, color: C.blanco }}>
            <span style={{ opacity: ease(t, CAFE - 0.05, 0.2) }}>café con</span>
            <span style={{ width: 170, height: 66, boxSizing: "border-box", borderRadius: 12, border: `4px dashed ${C.gris}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.gris, fontSize: 46 }}>?</span>
          </span>
        </div>
        {[{ n: "solo leche", v: [100, 0, 0], c: C.gris, at: APRENDE - 0.03 }, { n: "el reparto", v: MAN, c: C.violeta, at: MAS }].map((d, k) => (
          <div key={d.n} style={{ position: "absolute", left: 28 + k * 452, top: 18, width: 412, opacity: vis(t, d.at, TRAS - 0.14) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", lineHeight: 1, height: 36 }}>
              <span style={{ fontFamily: HAND, fontSize: 34, color: d.c }}>{d.n}</span>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanco }}>{d.v.join(" / ")}</span>
            </div>
            <div style={{ display: "flex", gap: 5, marginTop: 10, height: 26 }}>
              {d.v.filter(Boolean).map((v, i) => <div key={i} style={{ flex: `${v} 0 0`, borderRadius: 5, background: d.c }} />)}
            </div>
          </div>
        ))}
        {["café con…", "pan con…", "buenos…"].map((f, i) => (
          <div key={f} style={{ position: "absolute", left: 20 + i * 298, top: 18, width: 284, height: 70, borderRadius: 12, background: C.fila, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 42, color: C.blanco, opacity: vis(t, TRAS - 0.12 + i * 0.12) }}>{f}</div>
        ))}
      </Tarjeta>

      {/* Cabecera y barras de Manuela */}
      <Texto x={108} y={YM + 70} size={50} color={C.violeta} at={MANUELA - 0.05} out={TM + 0.02}>Manuela</Texto>
      <Texto x={268} y={YM + 52} size={50} color={C.violeta} at={TM + 0.36} out={TF}>Manuela</Texto>
      <Texto x={972} y={tramo(t, TM, YM + 70, YM + 52)} size={38} ancla="der" color={C.gris} at={A("grande", 1) - 0.1} out={RESTO}>la grande</Texto>
      <Texto x={972} y={YM + 52} size={38} tipo="dato" ancla="der" color={C.gris} at={RESTO + 0.2} out={TF}>suma 100 %</Texto>
      {/* Cabecera de Iker */}
      <Texto x={200} y={tramo(t, TI, 1290, 1106)} size={42} color={C.gris} at={T0 + 0.35} out={IKER - 0.12}>la pequeña</Texto>
      <Texto x={194} y={cy + 56} size={50} color={C.cian} at={IKER - 0.04} out={TF}>Iker</Texto>
      <Texto x={972} y={cy + 56} size={38} ancla="der" color={C.gris} at={A("la", 3) - 0.05} out={IGUAL - 0.2}>la pequeña</Texto>
      <Texto x={972} y={cy + 56} size={42} ancla="der" color={C.cian} at={IGUAL} out={TF}>¡igual!</Texto>

      {OPC.map((o, i) => {
        const visM = vis(t, TM + [0.4, 0.28, 0.22][i], TF);
        const visI = vis(t, TI + 0.2 + i * 0.07, TF);
        const nuevo = t >= dicho[i];
        const fila = (y: number, v: number, op: number, color: string, valor: string, cv: string) => (
          <div style={{ opacity: op }}>
            <Texto x={108} y={y} size={38} color={C.blanco}>{o}</Texto>
            <div style={{ position: "absolute", left: BX, top: y - bh / 2, width: BW, height: bh, borderRadius: 10, background: C.hueco }} />
            <div style={{ position: "absolute", left: BX, top: y - bh / 2, width: (BW * v) / 100, height: bh, borderRadius: 8, background: color }} />
            <Texto x={972} y={y} size={46} tipo="dato" ancla="der" color={cv}>{valor}</Texto>
          </div>
        );
        const xm = BX + (BW * MAN[i]) / 100;
        const y0 = filaM(i), y1 = filaI(i);
        return (
          <React.Fragment key={o}>
            {fila(filaM(i), man[i], visM, i === 0 && t < OCHENTA ? C.gris : C.violeta, `${nuevo ? MAN[i] : i === 0 && t > SOLOLECHE ? 100 : 0} %`, nuevo ? C.blanco : C.gris)}
            {fila(filaI(i), iker[i], visI, C.cian, t >= IGUAL ? `${MAN[i]} %` : "?", t >= IGUAL ? C.blanco : C.gris)}
            <div style={{ position: "absolute", left: xm - 4, top: y0 + (y1 - y0) * marcaY - 36, width: 8, height: 72, borderRadius: 4, background: C.violeta, border: `3px solid ${C.caja}`, opacity: vis(t, COPIA - 0.05, TF) }} />
          </React.Fragment>
        );
      })}

      {/* Iker: un cuadrado con su propio reparto dentro */}
      <div style={{ position: "absolute", left: sx - ss / 2, top: sy - ss / 2, width: ss, height: ss, boxSizing: "border-box", borderRadius: ss * 0.18, border: `${Math.max(4, ss * 0.045)}px solid ${C.cian}`, background: C.caja2, opacity: sVis }}>
        {mini.map((v, i) => <div key={i} style={{ position: "absolute", left: "16%", top: `${17 + i * 24}%`, height: "18%", width: `${v * 0.68}%`, minWidth: 5, borderRadius: 3, background: C.cian }} />)}
      </div>

      {/* Final: arriba la nube, abajo el móvil */}
      <Texto x={px + pw / 2} y={1260} size={40} tipo="dato" ancla="centro" color={C.gris} at={TF + 0.08}>café con</Texto>
      <Texto x={FX} y={1322} size={56} tipo="dato" ancla="centro" color={C.cian} at={SOLO + 0.1}>leche</Texto>
      <div style={{ opacity: lejos }}>
        <Texto x={570} y={550} size={54} color={C.violeta} at={TF + 0.18}>Manuela</Texto>
        <Texto x={570} y={620} size={40} color={C.gris} at={TF + 0.24}>en la nube</Texto>
        <Texto x={570} y={704} size={78} tipo="dato" at={TF + 0.3}>140 GB</Texto>
        <Texto x={570} y={790} size={48} at={MANUELA2}>sabe más</Texto>
      </div>
      <Texto x={570} y={1040} size={54} color={C.cian} at={TF + 0.25}>Iker</Texto>
      <Texto x={570} y={1110} size={40} color={C.gris} at={A("movil", 1) - 0.05}>en tu móvil</Texto>
      <Texto x={570} y={1184} size={48} at={SABE}>sabe menos</Texto>
      <Texto x={570} y={1284} size={92} color={C.cian} at={CABE}>cabe</Texto>
      <Flecha de={[FX, 850]} a={[FX, 940]} at={DEST - 0.1} />
      {[0, 1, 2].map((i) => <Paquete key={i} puntos={[[FX, 850], [FX, 1040]]} at={DEST + 0.1 + i * 0.2} dur={0.5} />)}

      {/* Una sola selección a la vez */}
      <Seleccion x={398} y={963} w={284} h={494} at={PEQUENA - 0.1} out={PIDE - 0.4} color={C.cian} r={50} />
      <Seleccion x={90} y={470} w={900} h={414} at={PIDE - 0.1} out={TU - 0.2} color={C.violeta} r={26} />
      {[MIL - 0.05, DOS, UNO - 0.1].map((a, i, l) => <Seleccion key={i} x={L} y={950 + i * 128} w={W} h={108} at={a - 0.03} out={(l[i + 1] ?? RECORTAS - 0.1) - 0.2} color={C.violeta} r={20} />)}
      <Seleccion x={L} y={YM} w={W} h={580} at={MANUELA + 0.15} out={COMPLETA - 0.2} color={C.violeta} r={28} />
      <Seleccion x={L} y={YF} w={W} h={HF} at={COMPLETA} out={NODICE - 0.2} color={C.violeta} r={28} />
      {[SOLOLECHE, QUINCE, CINCO].map((a, i, l) => <Seleccion key={i} x={L + 14} y={filaM(i) - 52} w={W - 28} h={104} at={a - 0.1} out={(l[i + 1] ?? IKER - 0.3) - 0.2} color={C.violeta} r={20} />)}
      <Seleccion x={L} y={1050} w={W} h={400} at={IKER + 0.15} out={DUDAS - 0.2} color={C.cian} r={28} />
      <Seleccion x={L + 14} y={filaI(1) - 38} w={W - 28} h={168} at={DUDAS - 0.05} out={APRENDE - 0.15} color={C.cian} r={20} />
      <Seleccion x={L + 470} y={YF + 6} w={W - 476} h={HF - 12} at={VIENDO - 0.1} out={TRAS - 0.28} color={C.violeta} r={22} />
      <Seleccion x={L} y={1050} w={W} h={400} at={MUCHAS} out={TF - 0.1} color={C.cian} r={28} />
      <Seleccion x={FX - 125} y={960} w={250} h={500} at={SOLO + 0.12} out={DEST - 0.2} color={C.cian} r={50} />
      <Seleccion x={562} y={1154} w={330} h={60} at={SABE - 0.05} out={MANUELA2 - 0.2} color={C.cian} r={16} />
      <Seleccion x={562} y={760} w={280} h={60} at={MANUELA2 - 0.05} out={CABE - 0.2} color={C.violeta} r={16} />
      <Seleccion x={562} y={1236} w={270} h={96} at={CABE - 0.05} out={LISTA - 0.2} color={C.cian} r={16} />
      <Seleccion x={L} y={505} w={W - 20} h={340} at={LISTA - 0.05} out={APANADA - 0.2} color={C.violeta} r={28} />
      <Seleccion x={L} y={960} w={W - 20} h={500} at={APANADA - 0.05} out={CTA - 0.1} color={C.cian} r={28} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
