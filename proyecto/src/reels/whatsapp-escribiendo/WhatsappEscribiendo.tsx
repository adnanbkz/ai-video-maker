// "¿Cómo sabe WhatsApp que alguien te está escribiendo?" · estilo kodekloud · voz de IA (pedida por Adnan)
// Un solo dibujo: móvil de Ana → servidor → móvil de Luis. Verde = llega, rojo = no escala, ámbar = el pero.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Marca, MONO, Paquete, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

// Anclas
const Q2 = A("chiva") - 0.35;
const CASO = A("ana", 0) - 0.15;
const TECLEA = A("escribe", 0);
const FACIL = A("facil") - 0.15;
const AVISOS = A("cuarenta|40", 1);
const PERO = A("pero", 0);
const CIEN = A("cien|100");
const CUATRO = A("cuatro|4");
const POR = A("eso") - 0.1;
const ANA2 = A("ana", 1);
const SENAL = A("senal");
const VIAJA = A("pasa");
const SERV = A("servidor");
const LLEGA = A("llega");
const NINGUNA = A("ninguna");
const PARA = A("para", 0);
const ENVIA = A("envia", 0);
const BORRA = A("borra", 1);
const PERO2 = A("eso", 1);
const ARREP = A("arrepiente");
const VISTO = A("quiza");
const RES = A("resumen");
const VE = A("ve");
const NUNCA = A("nunca", 0);
const CTA = A("sigueme");

const X = 300, W = 702, CX = X + W / 2;
const YA = 500, HA = 230, YS = 850, HS = 160, YL = 1120, HL = 210;
const TXT = "¿Te vienes a cenar esta noche con mis padres y Sara?"; // 40 letras exactas

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });

const Puntos: React.FC = () => {
  const { t } = useT();
  const k = Math.floor(t * 3) % 4;
  return <span>{[0, 1, 2].map((i) => <span key={i} style={{ opacity: i < k ? 1 : 0.2 }}>.</span>)}</span>;
};

export const WhatsappEscribiendo: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Texto en el móvil de Ana: se escribe, se vacía al enviar, se vuelve a escribir y se borra
  const n1 = Math.round(TXT.length * ease(t, TECLEA, A("lo", 1) - TECLEA - 0.05, (x) => x));
  const n2 = Math.round(TXT.length * ease(t, ANA2, VIAJA - ANA2 + 0.4, (x) => x));
  const n3 = Math.round(24 * ease(t, PERO2, 0.8, (x) => x)) - Math.round(24 * ease(t, ARREP, 0.9, (x) => x));
  const campo = t < ANA2 ? (t < POR ? TXT.slice(0, n1) : "") : t < ENVIA + 0.2 ? TXT.slice(0, n2) : t < PERO2 ? "" : t < VE ? TXT.slice(0, Math.max(0, n3)) : TXT.slice(0, Math.round(17 * ease(t, VE, 1, (x) => x)));

  // Móvil de Luis: grande y centrado en la pregunta; luego baja a su sitio
  const lx = tramo(t, CASO, 160, X), lw = tramo(t, CASO, 760, W);
  const ly = tramo(t, CASO, 860, YL), lh = tramo(t, CASO, 330, HL);
  const estado = [
    { a: -1, b: CASO, c: C.verde }, // la pregunta
    { a: LLEGA + 0.45, b: BORRA, c: C.verde },
    { a: VISTO, b: RES, c: C.ambar },
    { a: VE, b: 1e9, c: C.verde },
  ];
  const vivo = estado.find((e) => t >= e.a && t < e.b + 0.2);

  const apagarLuis = Math.max(0, ease(t, CASO + 0.5, 0.3) - ease(t, FACIL, 0.3));
  const mal = t >= CUATRO && t < POR;
  const verdeRuta = t >= LLEGA + 0.45 && t < BORRA ? C.verde : t >= VE ? C.verde : mal ? C.rojo : C.flecha;
  const flujo = t >= FACIL + 0.2 && t < POR - 0.1;

  return (
    <Fondo>
      <Audio src={staticFile("mix/whatsapp-escribiendo.wav")} />
      <Marca />

      {/* 1. Pregunta */}
      <Escribe y={250} size={76} out={CASO - 0.1} lineas={[
        [pal("¿Cómo", -1), pal("sabe", A("sabe")), pal("WhatsApp", A("whatsapp"), C.verde)],
        [pal("que", A("que")), pal("alguien", A("alguien")), pal("te", A("te")), pal("está", A("esta"))],
        [pal("escribiendo?", A("escribiendo"), C.cian)],
      ]} />
      <Escribe y={610} size={60} out={CASO - 0.1} lineas={[
        [pal("¿Y", Q2), pal("se", Q2 + 0.1), pal("chiva", A("chiva"), C.ambar), pal("de", A("de")), pal("lo", A("lo", 0)), pal("que", A("que", 1)), pal("borra?", A("borra", 0), C.ambar)],
      ]} />

      {/* Título que queda arriba: la misma pregunta, encogida y cambiando con cada giro */}
      <Escribe y={270} size={56} out={FACIL - 0.24} lineas={[[pal("Ana", CASO + 0.1, C.violeta), pal("escribe", TECLEA), pal("a", TECLEA + 0.4), pal("Luis", A("luis"), C.rosa)]]} />
      <Escribe y={270} size={56} out={PERO - 0.24} lineas={[[pal("Lo", FACIL), pal("fácil:", FACIL + 0.15), pal("un", A("un")), pal("aviso", A("aviso")), pal("por", A("por")), pal("letra", A("letra"))]]} />
      <Escribe y={270} size={56} out={POR - 0.24} lineas={[[pal("Con", PERO), pal("todo", PERO + 0.15), pal("WhatsApp,", A("whatsapp", 1)), pal("no", CUATRO, C.rojo), pal("escala", CUATRO + 0.15, C.rojo)]]} />
      <Escribe y={270} size={56} out={PARA - 0.35} lineas={[[pal("El", POR), pal("truco:", POR + 0.15), pal("una", SENAL - 0.15), pal("señal", SENAL, C.verde), pal("aparte", A("aparte"), C.verde)]]} />
      <Escribe y={270} size={56} out={PERO2 - 0.24} lineas={[[pal("Si", PARA - 0.2), pal("para", PARA), pal("o", PARA + 0.2), pal("envía,", ENVIA), pal("se", BORRA - 0.1), pal("borra", BORRA)]]} />
      <Escribe y={270} size={56} out={RES - 0.24} lineas={[[pal("Eso", PERO2, C.ambar), pal("sí…", PERO2 + 0.2, C.ambar)]]} />
      <Escribe y={270} size={60} out={CTA - 0.24} lineas={[[pal("Luis", RES, C.rosa), pal("ve", VE), pal("que", A("que", 2)), pal("escribes,", A("escribe", 1), C.verde)], [pal("no", NUNCA), pal("lo", NUNCA + 0.2), pal("que", NUNCA + 0.35), pal("borras", A("borra", 2), C.rojo)]]} />
      <Escribe y={270} size={60} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.3)], [pal("noticiasde.ia", A("noticias|noticiasde.ia") - 0.05, C.cian)]]} />

      {/* 2. Ana */}
      <Persona x={175} y={YA + 25} nombre="Ana" at={CASO + 0.15} />
      <Tarjeta x={X} y={YA} w={W} h={HA} titulo="Móvil de Ana" icono="movil" color={C.violeta} at={CASO + 0.15}>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, height: 104, borderRadius: 12, background: C.fila, padding: "0 20px", display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: 1.2, color: C.blanco }}>
          <span>{campo}<span style={{ opacity: Math.floor(t * 2.2) % 2 ? 0 : 1, color: C.violeta }}>|</span></span>
        </div>
      </Tarjeta>
      <Texto x={X + W - 26} y={YA + 42} tipo="dato" size={38} ancla="der" color={C.violeta} at={A("cuarenta|40", 0)} out={POR}>40 letras</Texto>
      <Texto x={X + W - 26} y={YA + 42} size={34} ancla="der" color={C.gris} at={PARA} out={ENVIA - 0.05}>para</Texto>
      <Texto x={X + W - 26} y={YA + 42} size={34} ancla="der" color={C.verde} at={ENVIA + 0.1} out={PERO2 - 0.1}>enviado</Texto>
      <Texto x={X + W - 26} y={YA + 42} size={34} ancla="der" color={C.ambar} at={ARREP} out={RES}>se arrepiente</Texto>

      {/* 3. Servidor */}
      <Flecha de={[CX, YA + HA + 10]} a={[CX, YS - 14]} at={FACIL + 0.1} color={verdeRuta} />
      <Tarjeta x={X} y={YS} w={W} h={HS} at={FACIL} borde={mal ? C.rojo : undefined}>
        <div style={{ position: "absolute", left: 26, top: 22, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.cian }}>
          <Img src={staticFile("logos/wa/whatsapp.svg")} style={{ width: 42, height: 42 }} />Servidor
        </div>
      </Tarjeta>
      <Texto x={X + 26} y={YS + 112} tipo="dato" size={42} at={CIEN} out={CUATRO - 0.15}>100.000.000.000</Texto>
      <Texto x={X + W - 26} y={YS + 114} size={30} ancla="der" color={C.gris} at={CIEN + 0.4} out={CUATRO - 0.15}>mensajes al día</Texto>
      <Texto x={X + 26} y={YS + 112} tipo="dato" size={42} color={C.rojo} at={CUATRO} out={POR}>4.000.000.000.000</Texto>
      <Texto x={X + W - 26} y={YS + 114} size={30} ancla="der" color={C.rojo} at={CUATRO + 0.5} out={POR}>avisos al día</Texto>
      <Texto x={X + 26} y={YS + 112} tipo="dato" size={36} color={C.gris} at={SERV + 0.25} out={PARA}>solo pasa el aviso</Texto>

      {/* 4. Luis */}
      <Flecha de={[CX, YS + HS + 10]} a={[CX, YL - 14]} at={FACIL + 0.2} color={verdeRuta} />
      <Persona x={175} y={YL + 15} nombre="Luis" color={C.rosa} at={CASO + 0.4} />
      <Tarjeta x={lx} y={ly} w={lw} h={lh} titulo={t < CASO + 0.1 ? "Chat" : "Móvil de Luis"} icono="movil" color={C.rosa} apagada={apagarLuis}>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, height: tramo(t, CASO, 190, 92), borderRadius: 12, background: C.fila, padding: "0 24px", display: "flex", alignItems: "center", gap: 22, fontFamily: HAND, fontSize: tramo(t, CASO, 58, 40), color: C.violeta }}>
          Ana
          {vivo ? (
            <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: tramo(t, CASO, 54, 40), color: vivo.c, opacity: vis(t, vivo.a, vivo.b) }}>escribiendo<Puntos /></span>
          ) : null}
        </div>
      </Tarjeta>

      {/* La solución fácil: una ristra de avisos, uno por letra */}
      {flujo ? Array.from({ length: 40 }, (_, i) => {
        const t0 = FACIL + 0.3 + i * ((POR - FACIL - 1.2) / 40);
        const sat = t > CUATRO;
        return <Paquete key={i} puntos={[[CX, YA + HA + 14], [CX, YS - 24]]} at={t0} dur={0.5} color={sat ? C.rojo : C.violeta} out={POR - 0.2 < t0 + 0.5 ? POR - 0.2 : undefined} />;
      }) : null}
      <Texto x={X + W - 26} y={790} tipo="dato" size={50} ancla="der" color={C.blanco} at={AVISOS} out={CIEN - 0.1}>40 avisos</Texto>
      <Texto x={X + W - 26} y={790} tipo="dato" size={44} ancla="der" color={C.rojo} at={CUATRO + 0.2} out={POR}>× 40</Texto>

      {/* El truco: una señal vacía, una vez */}
      <Paquete puntos={[[CX, YA + HA + 14], [CX, YA + HA + 60]]} at={SENAL} dur={0.4} out={VIAJA} color={C.verde} texto="escribiendo" />
      <Paquete puntos={[[CX, YA + HA + 60], [CX, YS + 40], [CX, YS + HS + 50]]} at={VIAJA} dur={LLEGA - VIAJA - 0.05} out={LLEGA} color={C.verde} texto="escribiendo" />
      <Paquete puntos={[[CX, YS + HS + 50], [CX, YL + 30]]} at={LLEGA} dur={0.4} out={LLEGA + 0.4} color={C.verde} texto="escribiendo" />
      <Fila x={X} y={1370} w={W} h={86} izq="letras del mensaje" der="0" colorDer={C.verde} at={NINGUNA} out={PARA - 0.2} />

      {/* El pero */}
      <Tarjeta x={X} y={1370} w={W} h={96} nivel={2} at={VISTO} out={RES}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 38, color: C.ambar }}>Luis quizá ya lo ha visto</div>
      </Tarjeta>

      {/* Resumen: la respuesta, en dos filas */}
      <Fila x={X} y={1370} w={W} h={80} izq="que Ana escribe" at={VE} />
      <Sello x={X + W - 46} y={1410} tipo="ok" size={50} at={A("escribe", 1)} />
      <Fila x={X} y={1464} w={W} h={80} izq="lo que borra" at={NUNCA} />
      <Sello x={X + W - 46} y={1504} tipo="mal" size={50} at={A("borra", 2)} />

      {/* Una sola selección a la vez */}
      <Seleccion x={X} y={YA} w={W} h={HA} at={TECLEA - 0.1} out={FACIL - 0.1} color={C.violeta} r={26} />
      <Seleccion x={X} y={YS} w={W} h={HS} at={PERO} out={CUATRO - 0.1} r={26} />
      <Seleccion x={X} y={YA} w={W} h={HA} at={ANA2 - 0.1} out={VIAJA} color={C.violeta} r={26} />
      <Seleccion x={X} y={YS} w={W} h={HS} at={SERV - 0.1} out={LLEGA} color={C.verde} r={26} />
      <Seleccion x={X} y={YL} w={W} h={HL} at={LLEGA + 0.4} out={PARA - 0.2} color={C.verde} r={26} />
      <Seleccion x={X} y={YA} w={W} h={HA} at={PARA - 0.1} out={BORRA - 0.2} color={C.violeta} r={26} />
      <Seleccion x={X} y={YL} w={W} h={HL} at={BORRA - 0.1} out={PERO2 - 0.1} color={C.gris} r={26} />
      <Seleccion x={X} y={YA} w={W} h={HA} at={ARREP - 0.1} out={VISTO - 0.15} color={C.ambar} r={26} />
      <Seleccion x={X} y={YL} w={W} h={HL} at={VISTO - 0.05} out={RES} color={C.ambar} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
