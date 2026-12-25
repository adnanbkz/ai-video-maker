// "Examen de AWS: tu IA contesta a medias" · estilo kodekloud, variante examen · voz de Adnan (guion 5 del lote de 30)
// Un solo dibujo: arriba el caso, abajo las opciones A, B y C. Al abrirse el caso, las opciones se pliegan, y al revés.
// Colores: ámbar = el examen, violeta = Teresa, cian = razonar por pasos, verde = bien, rojo = mal.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, CuentaAtras, Escribe, Flecha, Fondo, HAND, Marca, MONO, Paquete, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);
const CUENTA = timing.contador.inicio; // 3 segundos para pensar, después de las opciones

const TRES = A("tres", 0);
const AGENCIA = A("agencia");
const TERESA = A("teresa");
const USA = A("usa");
const LAIA = A("ia", 0);
const CONSULTA = A("consulta");
const DOSMIL = A("dos");
const FICHAS = A("fichas", 0);
const P1 = A("pregunta", 1);
const HORA = A("hora");
const PISCINA = A("piscina");
const ACIERTA = A("acierta");
const PIDE = A("pide");
const CINCO = A("cinco");
const DESAYUNO = A("desayuno");
const CONTESTA = A("contesta");
const MEDIAS = A("medias");
const HACES = A("haces");
const OP = [A("meter"), A("entrenar"), A("pedirle")];
const PIENSA = A("piensalo");
const LAC = A("c", 1);
const LAS = A("las", 0);
const HALLA = A("encuentra");
const DONDE = A("donde");
const PIERDE = A("pierde");
const JUNTAR = A("juntarlas");
const CON = A("con", 1);
const PASOS = A("pasos");
const PRECIO = A("precio");
const SUMA = A("suma");
const DESAYUNOS = A("desayunos");
const SOLO = A("solo");
const COMPARA = A("compara");
const ESO = A("eso");
const CHAIN = A("chin|chain");
const CADENA = A("cadena");
const RAZON = A("razonamiento");
const ALGUIEN = A("alguien");
const EXAMEN2 = A("examen", 1);
const MANDA = A("mandaselo");
const CTA = A("sigueme");
const MAS = A("mas", 1);

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924, R = L + W;
const X1 = L + 30, W1 = W - 60; // interior del caso
const YC = 470; // caso
const Q2 = 900; // segunda pregunta, antes de plegarse
const TX = 408, TW = 178, TG = 15; // columnas de hoteles
const ABRE1 = AGENCIA - 0.16, CIERRA = HACES - 0.2, ABRE2 = LAS - 0.05;

// Precios de ejemplo para 5 noches: 100, 90 y 96 €/noche; desayunos a 10, 25 y 12 €/día
const HOTELES = [
  { precio: 500, des: 50 },
  { precio: 450, des: 125 },
  { precio: 480, des: 60 },
];
const GANA = 2;

const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 36, color = C.blanco }) => (
  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap" }}>{children}</span>
);

const Celda: React.FC<{ x: number; y: number; h: number; at: number; color?: string; borde?: string; children: React.ReactNode }> = ({ x, y, h, at, color = C.blanco, borde, children }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: TW, height: h, boxSizing: "border-box", borderRadius: 12, background: C.fila, border: `4px solid ${borde ?? C.fila}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 42, color, opacity: vis(t, at) }}>
      {children}
    </div>
  );
};

export const ExamenRazonar: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // k: 0 = manda la lista de opciones, 1 = manda el caso
  // El caso crece solo lo que necesita: Teresa cabe sin abrirlo, la pregunta fácil lo abre un poco y la larga del todo
  const k = t < PIDE - 0.2 ? tramo(t, P1 - 0.25, 0, 0.33, 0.35) : t < CIERRA ? tramo(t, PIDE - 0.2, 0.33, 1, 0.35) : t < ABRE2 ? tramo(t, CIERRA, 1, 0, 0.45) : tramo(t, ABRE2, 0, 1, 0.45);
  const mez = (a: number, b: number) => a + (b - a) * k;
  const hCaso = mez(270, 736);
  const oy = (i: number) => mez(764 + 248 * i, 1236 + 88 * i);
  const oh = mez(228, 74);

  // La pregunta larga: nace abajo, sube al plegar el caso y ya no se mueve
  const qy = t < ABRE1 + 0.5 ? 490 : tramo(t, CIERRA, Q2, 490, 0.45);
  const by = qy + tramo(t, ABRE2, 118, 590, 0.45); // rótulo de la respuesta y barra
  const conPasos = t >= CON - 0.05;
  const llenos = conPasos
    ? Math.round(6 * (ease(t, PRECIO + 0.1, 0.35) + ease(t, DESAYUNOS + 0.15, 0.35) + ease(t, COMPARA, 0.35)))
    : t < ABRE1 + 0.5 ? 9 : Math.round(9 * ease(t, CONTESTA - 0.1, 0.4));
  const barra = Math.max(vis(t, -1, ABRE1 - 0.12), vis(t, PIDE + 0.15));

  const q = [vis(t, PIDE + 0.2), vis(t, CINCO), vis(t, DESAYUNO - 0.1)];
  const escena = CIERRA - 0.2; // aquí se apaga la escena de Teresa
  const ficha1 = PISCINA + 0.1;

  // Las tres fichas de hotel, altas cuando se encuentran y luego cabecera de la tabla
  const hf = tramo(t, CON - 0.05, 190, 66, 0.4);
  const resuelta = t >= COMPARA;
  const mal = (i: number) => i < 2 && t >= LAC - 0.05;

  return (
    <Fondo>
      <Audio src={staticFile("mix/examen-aws-respuesta-a-medias.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={70} out={AGENCIA - 0.24} lineas={[
        [pal("Pregunta", -1), pal("de", A("de", 0)), pal("examen", A("examen", 0), C.ambar)],
        [pal("de", A("de", 1)), pal("AWS,", A("uws|aws"), C.ambar), pal("tres", TRES), pal("opciones", TRES + 0.12)],
      ]} />
      <Escribe y={270} size={66} out={P1 - 0.24} lineas={[
        [pal("La", AGENCIA), pal("agencia", AGENCIA + 0.05), pal("de", A("de", 3)), pal("Teresa", TERESA, C.violeta)],
        [pal("usa", USA), pal("una", A("una", 1)), pal("IA", LAIA)],
      ]} />
      <Escribe y={310} size={66} out={PIDE - 0.12} lineas={[[pal("Pregunta", P1), pal("fácil:", P1 + 0.2), pal("acierta", ACIERTA, C.verde)]]} />
      <Escribe y={310} size={66} out={HACES - 0.24} lineas={[[pal("Pregunta", PIDE + 0.12), pal("larga:", PIDE + 0.3), pal("a", CONTESTA, C.rojo), pal("medias", CONTESTA + 0.1, C.rojo)]]} />
      <Escribe y={270} size={70} out={CUENTA - 0.3} lineas={[[pal("¿Qué", HACES), pal("haces?", HACES + 0.1)], [pal("Piénsalo", PIENSA, C.ambar)]]} />
      <Escribe y={300} size={84} out={DONDE - 0.24} lineas={[[pal("Es", LAC), pal("la", LAC), pal("C", LAC + 0.05, C.verde)]]} />
      <Escribe y={310} size={66} out={CON - 0.08} lineas={[[pal("Se", DONDE), pal("pierde", PIERDE - 0.2, C.rojo), pal("al", A("al")), pal("juntarlas", JUNTAR - 0.05)]]} />
      <Escribe y={310} size={66} out={ESO + 0.05} lineas={[[pal("Con", CON + 0.18), pal("pasos:", CON + 0.3, C.cian), pal("acierta", COMPARA, C.verde)]]} />
      <Escribe y={270} size={66} out={ALGUIEN - 0.24} lineas={[
        [pal("Chain", CHAIN - 0.2, C.cian), pal("of", A("of"), C.cian), pal("thought:", A("thought"), C.cian)],
        [pal("cadena", CADENA), pal("de", A("de", 5)), pal("razonamiento", RAZON)],
      ]} />
      <Escribe y={270} size={66} out={CTA - 0.24} lineas={[
        [pal("¿Alguien", ALGUIEN), pal("de", A("de", 6)), pal("tu", A("tu")), pal("equipo", A("equipo"))],
        [pal("prepara", A("prepara")), pal("el", A("el", 0)), pal("examen?", EXAMEN2, C.ambar)],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.2)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      <CuentaAtras at={CUENTA} />

      {/* El caso */}
      <Tarjeta x={L} y={YC} w={W} h={hCaso} />

      {/* Teresa → IA → fichas */}
      <Persona x={190} y={510} nombre="Teresa" at={AGENCIA + 0.05} out={escena} size={120} />
      <Flecha de={[280, 600]} a={[388, 600]} at={USA} out={escena} />
      <Tarjeta x={404} y={510} w={210} h={190} nivel={2} at={LAIA - 0.1} out={escena}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 84, color: C.blanco }}>IA</div>
      </Tarjeta>
      <Flecha de={[624, 600]} a={[708, 600]} at={CONSULTA} out={escena} />
      <Tarjeta x={724} y={510} w={248} h={190} nivel={2} at={DOSMIL - 0.1} out={escena}>
        <div style={{ position: "absolute", left: 22, top: 20, width: 200, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {Array.from({ length: 21 }, (_, i) => {
            const una = i === 9 && t >= ficha1 && t < PIDE;
            const tres = [4, 9, 19].includes(i) && t >= CINCO + 0.35;
            return <div key={i} style={{ width: 21, height: 26, borderRadius: 4, background: una ? C.verde : tres ? C.blanco : "#4A4A52", opacity: ease(t, DOSMIL + i * 0.02, 0.15) }} />;
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", lineHeight: 1, opacity: ease(t, FICHAS - 0.2, 0.2) }}><Mono size={34}>2.000 fichas</Mono></div>
      </Tarjeta>
      <Paquete puntos={[[280, 600], [404, 600]]} at={HORA - 0.25} dur={0.45} />
      <Paquete puntos={[[614, 600], [724, 600]]} at={HORA + 0.25} dur={0.4} />
      <Paquete puntos={[[724, 600], [614, 600]]} at={PISCINA + 0.2} dur={0.4} color={C.verde} />
      <Paquete puntos={[[280, 600], [404, 600]]} at={PIDE + 0.15} dur={0.45} />
      <Paquete puntos={[[614, 600], [724, 600]]} at={CINCO - 0.1} dur={0.4} />
      {[0, 1, 2].map((i) => <Paquete key={i} puntos={[[724, 550 + i * 50], [614, 550 + i * 50]]} at={DESAYUNO - 0.15 + i * 0.1} dur={0.4} color={C.gris} />)}

      {/* Pregunta fácil */}
      <Tarjeta x={X1} y={758} w={W1} h={106} nivel={2} at={P1 + 0.02} out={escena} apagada={ease(t, PIDE - 0.1, 0.25) * 0.7} borde={t >= ACIERTA ? C.verde : undefined}>
        <div style={{ position: "absolute", left: 26, right: 26, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Mono>¿A qué hora cierra la piscina?</Mono>
          <span style={{ opacity: ease(t, ACIERTA, 0.2), marginRight: 66 }}><Mono color={C.verde}>acierta</Mono></span>
        </div>
      </Tarjeta>
      <div style={{ opacity: 1 - 0.5 * ease(t, PIDE - 0.1, 0.25) }}>
        <Sello x={X1 + W1 - 52} y={811} tipo="ok" size={50} at={ACIERTA + 0.05} out={escena} />
      </div>

      {/* Pregunta larga y su respuesta: la misma barra de principio a fin */}
      <Tarjeta x={X1} y={qy} w={W1} h={230} nivel={2} at={PIDE + 0.1} out={CIERRA} />
      <Texto x={X1 + 26} y={542} size={38} tipo="dato" out={ABRE1 - 0.12}>Pregunta larga a tu IA</Texto>
      <div style={{ position: "absolute", left: X1 + 26, top: qy + 30, lineHeight: "44px", whiteSpace: "pre" }}>
        {["3 hoteles", " · 5 noches", " · con desayuno"].map((s, i) => <span key={s} style={{ opacity: q[i] }}><Mono size={38}>{s}</Mono></span>)}
      </div>
      <div style={{ opacity: barra }}>
        <Texto x={X1 + 26} y={by} size={34} color={C.gris}>respuesta</Texto>
        <Texto x={X1 + W1 - 26} y={by} size={38} tipo="dato" ancla="der" color={C.rojo} out={ABRE1}>a medias</Texto>
        <Texto x={X1 + W1 - 26} y={by} size={38} tipo="dato" ancla="der" color={C.rojo} at={MEDIAS - 0.1} out={CON - 0.1}>a medias</Texto>
        <Texto x={X1 + W1 - 26} y={by} size={38} tipo="dato" ancla="der" color={C.verde} at={COMPARA + 0.2}>completa</Texto>
        <div style={{ position: "absolute", left: X1 + 26, top: by + 34, width: W1 - 52, height: 44, display: "flex", gap: 6 }}>
          {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 5, background: i < llenos ? (conPasos ? C.verde : C.rojo) : C.linea }} />)}
        </div>
      </div>

      {/* Las tres fichas que encuentra: altas al principio, cabecera de la tabla después */}
      <Texto x={X1 + 26} y={676} size={48} tipo="dato" at={LAS + 0.3} out={CON - 0.1}>2.000</Texto>
      <Texto x={X1 + 26} y={722} size={36} color={C.gris} at={LAS + 0.3} out={CON - 0.1}>fichas</Texto>
      <Texto x={X1 + 26} y={636} size={34} tipo="dato" color={C.gris} at={PASOS - 0.1}>ejemplo</Texto>
      {HOTELES.map((_, i) => {
        const x = TX + i * (TW + TG);
        return (
          <React.Fragment key={i}>
            <Tarjeta x={x} y={600} w={TW} h={hf} nivel={2} at={LAS + 0.38 + i * 0.12} borde={t >= HALLA + i * 0.1 && t < CON ? C.verde : undefined}>
              <div style={{ position: "absolute", left: 0, right: 0, top: t >= HALLA && t < CON ? 16 : 18, textAlign: "center", fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.blanco }}>Hotel {i + 1}</div>
              <div style={{ position: "absolute", left: 24, right: 24, top: 74, height: 14, borderRadius: 7, background: C.linea, opacity: 1 - ease(t, CON - 0.1, 0.2) }} />
            </Tarjeta>
            <Sello x={x + TW / 2} y={742} tipo="ok" size={54} at={HALLA + i * 0.1} out={CON - 0.15} />
            <Flecha de={[x + TW / 2, 800]} a={[TX + 1.5 * TW + TG + (i - 1) * 90, 900]} at={PIERDE - 0.25 + i * 0.05} out={CON - 0.15} />
          </React.Fragment>
        );
      })}
      <Tarjeta x={TX} y={914} w={3 * TW + 2 * TG} h={106} nivel={2} at={PIERDE - 0.1} out={CON - 0.1} borde={t >= JUNTAR ? C.rojo : undefined}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: HAND, fontSize: 40, color: t >= JUNTAR ? C.rojo : C.gris }}>juntarlas: ¿?</div>
      </Tarjeta>

      {/* La cadena: un eslabón por paso */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[[758, 798], [856, 902]].map(([a, b], i) => {
          const n = ease(t, [SUMA, SOLO][i] - 0.1, 0.25);
          return n > 0 ? <line key={i} x1={X1 + 28} x2={X1 + 28} y1={a} y2={a + (b - a) * n} stroke={C.cian} strokeWidth={5} /> : null;
        })}
      </svg>
      {["precio", "+ desayunos", "compara"].map((s, i) => {
        const y = [730, 828, 930][i], at = [PASOS, SUMA, SOLO][i];
        return (
          <div key={s} style={{ position: "absolute", left: X1, top: y - 28, height: 56, display: "flex", alignItems: "center", gap: 14, opacity: vis(t, at) }}>
            <div style={{ width: 56, height: 56, boxSizing: "border-box", borderRadius: 28, border: `4px solid ${C.cian}`, display: "flex", alignItems: "center", justifyContent: "center", background: C.caja }}><Mono size={34} color={C.cian}>{i + 1}</Mono></div>
            <span style={{ fontFamily: HAND, fontSize: 35, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>{s}</span>
          </div>
        );
      })}
      {HOTELES.map((h, i) => {
        const x = TX + i * (TW + TG), gana = resuelta && i === GANA;
        return (
          <React.Fragment key={i}>
            <Celda x={x} y={688} h={84} at={PRECIO - 0.15 + i * 0.12}>{h.precio} €</Celda>
            <Celda x={x} y={786} h={84} at={DESAYUNOS - 0.1 + i * 0.12}>+{h.des} €</Celda>
            <Celda x={x} y={884} h={92} at={SOLO + 0.05 + i * 0.12} color={gana ? C.verde : resuelta ? C.gris : C.blanco} borde={gana ? C.verde : undefined}>{h.precio + h.des} €</Celda>
          </React.Fragment>
        );
      })}
      <Texto x={TX + 2 * (TW + TG) + TW / 2} y={1006} size={32} ancla="centro" color={C.verde} at={COMPARA + 0.15}>más barato</Texto>

      {/* Las opciones A, B y C */}
      {["A", "B", "C"].map((letra, i) => {
        const y = oy(i), dicha = ease(t, OP[i], 0.2), buena = i === 2 && t >= LAC;
        const lejos = t < CIERRA ? ease(t, ABRE1, 0.3) * 0.6 : 0;
        const leida = i < 2 ? ease(t, OP[i + 1] - 0.15, 0.2) - ease(t, PIENSA - 0.1, 0.2) : 0;
        const apagada = lejos + leida * 0.7 + (mal(i) ? ease(t, LAC - 0.05, 0.25) * 0.65 : 0);
        const activa = (t >= TRES + i * 0.12 && t < ABRE1) || (t >= OP[i] && t < LAC);
        const dos2 = Math.max(0, 1 - 2 * k); // la segunda línea se pliega sin que salte la primera
        return (
          <React.Fragment key={letra}>
            <Tarjeta x={L} y={y} w={W} h={oh} apagada={Math.min(1, apagada)} borde={buena ? C.verde : undefined}>
              <div style={{ position: "absolute", left: 0, width: mez(150, 100), top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: mez(100, 44), lineHeight: 1, color: buena ? C.verde : activa ? C.ambar : C.gris }}>{letra}</div>
              {/* sin leer todavía */}
              <div style={{ position: "absolute", left: mez(170, 110), top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", opacity: 1 - dicha }}>
                <div style={{ width: mez(560, 420), height: 22, borderRadius: 11, background: C.linea }} />
                <div style={{ width: 340, height: 22 * dos2, marginTop: 26 * dos2, borderRadius: 11, background: C.linea, opacity: dos2 }} />
              </div>
              {/* abierta */}
              <div style={{ position: "absolute", left: 170, top: 0, height: oh, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: HAND, fontSize: 52, lineHeight: 1.25, color: C.blanco, whiteSpace: "nowrap", opacity: dicha * Math.max(0, 1 - 2.5 * k) }}>
                {[["Meter", "más fichas"], ["Entrenar otra IA", "desde cero"], ["Que razone", "paso a paso"]][i].map((s, n) => <div key={s} style={{ opacity: ease(t, [[OP[0], A("fichas", 1)], [OP[1], A("desde")], [OP[2] + 0.1, A("paso", 0)]][i][n] - 0.05, 0.2) }}>{s}</div>)}
              </div>
              {/* plegada */}
              <div style={{ position: "absolute", left: 110, top: 0, height: oh, display: "flex", alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap", opacity: dicha * Math.max(0, 2.5 * k - 1.5) }}>{["más fichas", "otra IA desde cero", "razonar paso a paso"][i]}</div>
              {/* dibujito de cada opción */}
              <div style={{ position: "absolute", right: 40, top: 0, height: oh, width: 230, display: "flex", alignItems: "center", justifyContent: "flex-end", opacity: dicha * Math.max(0, 1 - 2.5 * k) }}>
                {i === 0 ? (
                  <div style={{ width: 222, display: "flex", flexWrap: "wrap", gap: 9 }}>
                    {Array.from({ length: 21 }, (_, n) => <div key={n} style={{ width: 24, height: 34, borderRadius: 5, background: n < 7 ? "#4A4A52" : C.blanco, opacity: n < 7 ? 1 : ease(t, A("mas", 0) + (n - 7) * 0.03, 0.12) }} />)}
                  </div>
                ) : i === 1 ? (
                  <div style={{ width: 150, height: 140, boxSizing: "border-box", border: `4px dashed ${C.gris}`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                    <span style={{ fontFamily: HAND, fontSize: 48, lineHeight: 1, color: C.gris }}>IA</span>
                    <span style={{ opacity: ease(t, A("cero"), 0.2), lineHeight: 1 }}><Mono size={36}>0 %</Mono></span>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {[1, 2, 3].map((n) => (
                      <React.Fragment key={n}>
                        {n > 1 ? <div style={{ width: 22, height: 5, background: C.cian, opacity: ease(t, A("paso", 0) + (n - 1) * 0.16 - 0.08, 0.15) }} /> : null}
                        <div style={{ width: 60, height: 60, boxSizing: "border-box", borderRadius: 30, border: `4px solid ${C.cian}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: ease(t, A("paso", 0) + (n - 1) * 0.16, 0.15) }}><Mono size={34} color={C.cian}>{n}</Mono></div>
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </Tarjeta>
            <div style={{ opacity: Math.max(0, 2.5 * k - 1.5) }}>
              <Sello x={R - 46} y={y + oh / 2} tipo={i === 2 ? "ok" : "mal"} size={46} at={i === 2 ? LAC : HALLA + 0.25 + i * 0.12} />
            </div>
          </React.Fragment>
        );
      })}

      {/* Una sola selección a la vez */}
      <Seleccion x={L} y={764} w={W} h={724} at={TRES - 0.1} out={ABRE1 - 0.2} r={26} />
      <Seleccion x={116} y={502} w={148} h={176} at={TERESA - 0.1} out={LAIA - 0.3} color={C.violeta} />
      <Seleccion x={404} y={510} w={210} h={190} at={LAIA - 0.08} out={DOSMIL - 0.3} color={C.blanco} />
      <Seleccion x={724} y={510} w={248} h={190} at={DOSMIL - 0.08} out={P1 - 0.25} color={C.blanco} />
      <Seleccion x={X1} y={758} w={W1} h={106} at={P1 + 0.05} out={ACIERTA - 0.15} color={C.violeta} />
      <Seleccion x={X1} y={Q2} w={W1} h={230} at={PIDE + 0.15} out={MEDIAS - 0.3} color={C.violeta} />
      <Seleccion x={X1} y={Q2} w={W1} h={230} at={MEDIAS - 0.08} out={CIERRA - 0.2} color={C.rojo} />
      {OP.map((a, i) => <Seleccion key={i} x={L} y={764 + 248 * i} w={W} h={228} at={a - 0.08} out={(OP[i + 1] ?? PIENSA) - 0.28} r={26} />)}
      <Seleccion x={L} y={764 + 496} w={W} h={228} at={LAC - 0.1} out={ABRE2 - 0.1} color={C.verde} r={26} />
      <Seleccion x={TX} y={914} w={3 * TW + 2 * TG} h={106} at={JUNTAR - 0.1} out={CON - 0.2} color={C.rojo} />
      {[688, 786, 884].map((y, i) => <Seleccion key={y} x={X1 - 4} y={y} w={W1 + 4} h={i === 2 ? 92 : 84} at={[PASOS, SUMA, SOLO][i] - 0.05} out={[SUMA, SOLO, COMPARA][i] - 0.25} color={C.cian} />)}
      <Seleccion x={TX + 2 * (TW + TG)} y={600} w={TW} h={376} at={COMPARA - 0.05} out={CHAIN - 0.35} color={C.verde} />
      <Seleccion x={X1 - 4} y={694} w={286} h={276} at={CHAIN - 0.1} out={ALGUIEN - 0.2} color={C.cian} />
      <Seleccion x={L} y={1236} w={W} h={250} at={EXAMEN2 - 0.1} out={MANDA + 0.2} r={26} />
      <Seleccion x={L} y={1412} w={W} h={74} at={MAS - 0.1} color={C.verde} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
