// Reel "la IA cada vez más elitista" (2026-12-23), estilo kodekloud. Adnan: "video estilo kodek sobre el nuevo modelo
// de chatgpt que solo es para empresas grandes, 1 minuto, rápido". Voz IA (Emilio, calmada) a 1,1×.
// Escenas: 1 pregunta · 2 GPT-Ada (por invitación, pagar no sirve) · 3 Anthropic (tú no, ellos sí) + el pero · 4 resumen.
// Colores: violeta = tú · cian = OpenAI · naranja = Anthropic · ámbar = selección/pero · verde/rojo = sí/no.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Flecha, Fondo, HAND, MONO, Marca, Medidor, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;

const T = {
  pocos: A("pocos"),
  openai: A("openai"),
  gpt: A("gpt"),
  ada: A("ada"),
  tu: A("tú"),
  usarlo: A("usarlo"),
  resuelto: A("resuelto"),
  n25: A("25|veinticinco"),
  n68: A("68|sesentayocho"),
  record: A("record|récord"),
  n7: A("7|siete"),
  pero: A("pero"),
  chatgpt: A("chatgpt"),
  invitacion: A("invitación"),
  elige: A("elige"),
  epic: A("epic"),
  amd: A("amd"),
  gobierno: A("gobierno"),
  vale: A("vale"),
  pagas: A("pagas"),
  pues2: A("pues", 1),
  subiendo: A("subiendo"),
  comprando: A("comprando"),
  y2: A("y", 2),
  unicos: A("únicos"),
  anthropic: A("anthropic"),
  proximo: A("próximo"),
  claude: A("claude"),
  opus: A("opus"),
  entrenar: A("entrenar"),
  propia: A("propia"),
  ni3: A("ni", 2),
  pequenita: A("pequeñita"),
  pero2: A("pero", 1),
  dentro: A("dentro"),
  anthropic2: A("anthropic", 1),
  claude2: A("claude", 1),
  si: A("sí"),
  ellos: A("ellos"),
  seguridad: A("seguridad"),
  razon: A("razón"),
  aun: A("aun"),
  mejor3: A("mejor", 2),
  quedan: A("quedan"),
  socios: A("socios"),
  asi2: A("así", 1),
  la3: A("la", 1),
  mejor4: A("mejor", 3),
  ia3: A("ia", 2),
  ya: A("ya"),
  es3: A("es", 1),
  de6: A("de", 5),
  unos2: A("unos", 1),
  pocos2: A("pocos", 1),
  seguridad2: A("seguridad", 1),
  excusa: A("excusa"),
};
// Cambios de escena, en los giros del guion
const S2 = T.openai - 0.15;
const S3 = T.y2 - 0.15;
const S4 = T.asi2 - 0.2;
const END = DURATION;

const Logo: React.FC<{ src: string; size?: number; invert?: boolean; style?: React.CSSProperties }> = ({ src, size = 40, invert, style }) => (
  <Img src={staticFile(src)} style={{ width: size, height: size, objectFit: "contain", filter: invert ? "invert(1)" : undefined, ...style }} />
);
const Capa: React.FC<{ at: number; out: number; o?: number; children: React.ReactNode }> = ({ at, out, o = 1, children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ opacity: vis(t, at, out) * o }}>{children}</AbsoluteFill>;
};
const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const apaga = (t: number, t0: number, hasta = 0.6) => 1 - hasta * ease(t, t0, 0.3);
const Cabecera: React.FC<{ logo: string; invert?: boolean; texto: string; color: string; size?: number }> = ({ logo, invert, texto, color, size = 42 }) => (
  <div style={{ position: "absolute", top: 22, left: 26, right: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color, whiteSpace: "nowrap" }}>
    <Logo src={logo} size={size} invert={invert} />
    {texto}
  </div>
);

// ---------- 1. Pregunta ----------
const XS = [180, 360, 540, 720, 900];
const POCOS = [1, 3];
const Pregunta: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={-1} out={S2}>
      <Escribe
        y={250}
        size={74}
        lineas={[
          [p("¿La", -1), p("mejor", A("mejor")), p("IA", A("ia"), C.cian)],
          [p("solo", A("solo")), p("para", A("para")), p("unos", A("unos"), C.ambar), p("pocos?", T.pocos, C.ambar)],
        ]}
      />
      <Tarjeta x={290} y={590} w={500} h={170}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: HAND, fontSize: 48, color: C.cian }}>
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={C.cian} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
          </svg>
          la mejor IA
        </div>
      </Tarjeta>
      <Seleccion x={290} y={590} w={500} h={170} at={A("ia") - 0.1} out={T.pocos - 0.1} color={C.cian} r={26} />
      {XS.map((x, i) => {
        const elegido = POCOS.includes(i);
        const o = t < T.pocos ? 1 : elegido ? 1 : apaga(t, T.pocos, 0.65);
        return (
          <div key={x} style={{ position: "absolute", inset: 0, opacity: o }}>
            <Persona x={x} y={960} size={96} color={elegido && t >= T.pocos ? C.ambar : C.gris} />
          </div>
        );
      })}
      {POCOS.map((i) => (
        <Flecha key={i} de={[540, 770]} a={[XS[i], 945]} at={T.pocos + 0.05} color={C.ambar} />
      ))}
    </Capa>
  );
};

// ---------- 2. GPT-Ada ----------
const GY = 520; // tarjeta GPT-Ada
const Ada: React.FC = () => {
  const { t } = useT();
  const hCard = tramo(t, T.resuelto - 0.25, 110, 290, 0.45);
  const hCard2 = tramo(t, T.chatgpt - 0.2, 0, 184, 0.45);
  const dimBarras = t >= T.pero ? apaga(t, T.pero) : 1;
  const dimTu = t >= T.elige && t < T.vale ? apaga(t, T.elige - 0.1, 0.55) : 1;
  return (
    <Capa at={S2} out={S3}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, whiteSpace: "nowrap" }}>
        <span style={{ opacity: ease(t, T.openai - 0.03, 0.18), display: "flex", alignItems: "center", gap: 18, fontFamily: HAND, fontSize: 72, color: C.blanco }}>
          <Logo src="elitista/openai.svg" size={70} invert />
          OpenAI
        </span>
      </div>
      <Escribe y={370} size={56} lineas={[[p("su", A("su")), p("mejor", A("mejor", 1)), p("modelo", A("modelo"))]]} color={C.gris} />

      {/* tarjeta GPT-Ada que crece */}
      <Tarjeta x={78} y={GY} w={924} h={hCard + hCard2} at={T.gpt - 0.1}>
        <Cabecera logo="elitista/openai.svg" invert texto="GPT-Ada" color={C.cian} />
      </Tarjeta>
      <Seleccion x={78} y={GY} w={924} h={110} at={T.gpt - 0.1} out={T.tu - 0.1} color={C.cian} r={26} />
      {/* problemas abiertos: dos barras a la misma escala */}
      <div style={{ position: "absolute", inset: 0, opacity: dimBarras }}>
        <Texto x={108} y={GY + 135} size={34} color={C.gris} at={T.resuelto}>
          problemas abiertos resueltos
        </Texto>
        <Texto x={108} y={GY + 195} size={36} color={C.cian} at={T.n25 - 0.05}>
          GPT-Ada
        </Texto>
        <Medidor x={290} y={GY + 175} w={500} valor={25 / 68} n={34} color={C.cian} at={T.n25 - 0.05} />
        <Texto x={972} y={GY + 195} tipo="dato" size={40} color={C.cian} ancla="der" at={T.n25 - 0.05}>
          25/68
        </Texto>
        <Texto x={108} y={GY + 250} size={36} color={C.gris} at={T.record - 0.05}>
          récord
        </Texto>
        <Medidor x={290} y={GY + 230} w={500} valor={7 / 68} n={34} color={C.gris} at={T.record - 0.05} />
        <Texto x={972} y={GY + 250} tipo="dato" size={40} color={C.gris} ancla="der" at={T.n7 - 0.05}>
          7/68
        </Texto>
      </div>
      <Seleccion x={100} y={GY + 170} w={880} h={50} at={T.n25 - 0.1} out={T.record - 0.1} color={C.cian} r={14} />
      <Seleccion x={100} y={GY + 225} w={880} h={50} at={T.record - 0.1} out={T.pero - 0.1} r={14} />
      {/* ChatGPT y acceso */}
      <Fila x={108} y={GY + 300} w={864} h={78} izq="en ChatGPT" der="no" colorDer={C.rojo} at={T.chatgpt - 0.05} />
      <Fila x={108} y={GY + 392} w={864} h={78} izq="acceso" der={<span style={{ fontFamily: HAND, fontWeight: 400 }}>solo por invitación</span>} colorDer={C.ambar} at={T.invitacion - 0.05} />
      <Seleccion x={108} y={GY + 300} w={864} h={78} at={T.chatgpt - 0.1} out={T.invitacion - 0.1} color={C.rojo} />
      <Seleccion x={108} y={GY + 392} w={864} h={78} at={T.invitacion - 0.1} out={T.epic - 0.1} />

      {/* los que entran */}
      {(
        [
          [78, "Epic Games", "elitista/epicgames.svg", T.epic],
          [395, "AMD", "", T.amd],
          [712, "Gobierno EE. UU.", "", T.gobierno],
        ] as [number, string, string, number][]
      ).map(([x, nombre, logo, at]) => (
        <React.Fragment key={nombre}>
          <Flecha de={[x + 145, 1048]} a={[x + 145, GY + 482]} at={at + 0.1} color={C.verde} />
          <Tarjeta x={x} y={1050} w={290} h={100} nivel={2} at={at - 0.05}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: HAND, fontSize: nombre.length > 10 ? 30 : 36, color: C.blanco, whiteSpace: "nowrap" }}>
              {logo ? <Logo src={logo} size={34} invert /> : null}
              {nombre}
            </div>
          </Tarjeta>
          <Sello x={x + 270} y={1052} tipo="ok" size={44} at={at + 0.15} />
        </React.Fragment>
      ))}
      <Seleccion x={78} y={1050} w={290} h={100} at={T.epic - 0.1} out={T.amd - 0.1} color={C.verde} r={18} />
      <Seleccion x={395} y={1050} w={290} h={100} at={T.amd - 0.1} out={T.gobierno - 0.1} color={C.verde} r={18} />
      <Seleccion x={712} y={1050} w={290} h={100} at={T.gobierno - 0.1} out={T.vale - 0.1} color={C.verde} r={18} />

      {/* tú, fuera */}
      <div style={{ position: "absolute", inset: 0, opacity: dimTu }}>
        <Persona x={540} y={1225} nombre="Tú" size={96} at={T.tu - 0.05} />
      </div>
      <Flecha de={[540, 1215]} a={[540, GY + 120]} at={T.tu + 0.1} out={T.resuelto - 0.3} color={C.rojo} />
      <Sello x={540} y={GY + 175} tipo="mal" at={T.usarlo + 0.05} out={T.resuelto - 0.3} />
      <Seleccion x={460} y={1215} w={160} h={160} at={T.tu - 0.1} out={T.usarlo + 0.3} color={C.violeta} r={20} />
      {/* pagas más: el paquete se para en la puerta */}
      <Paquete puntos={[[540, 1225], [540, 1185]]} at={T.pagas} dur={0.5} out={T.subiendo} color={C.violeta} texto="+ €" />
      <Sello x={628} y={1185} tipo="mal" at={T.pues2 + 0.1} />
      <Tarjeta x={78} y={1400} w={447} h={110} nivel={2} borde={C.rojo} at={T.subiendo - 0.05} />
      <Texto x={301} y={1455} size={40} color={C.blanco} ancla="centro" at={T.subiendo - 0.05}>
        subir de plan
      </Texto>
      <Sello x={505} y={1402} tipo="mal" size={44} at={T.subiendo + 0.15} />
      <Tarjeta x={555} y={1400} w={447} h={110} nivel={2} borde={C.rojo} at={T.comprando - 0.05} />
      <Texto x={778} y={1455} size={40} color={C.blanco} ancla="centro" at={T.comprando - 0.05}>
        comprar créditos
      </Texto>
      <Sello x={982} y={1402} tipo="mal" size={44} at={T.comprando + 0.15} />
      <Seleccion x={78} y={1400} w={447} h={110} at={T.subiendo - 0.1} out={T.comprando - 0.1} color={C.rojo} r={18} />
      <Seleccion x={555} y={1400} w={447} h={110} at={T.comprando - 0.1} out={S3} color={C.rojo} r={18} />
    </Capa>
  );
};

// ---------- 3. Anthropic: tú no, ellos sí · y el pero ----------
const CY = 640; // tarjeta Claude
const Anthropic: React.FC = () => {
  const { t } = useT();
  const dimEsquema = t >= T.ellos ? apaga(t, T.ellos - 0.1, 0.5) : 1;
  return (
    <Capa at={S3} out={S4}>
      <Escribe y={250} size={64} out={T.anthropic - 0.2} lineas={[[p("Y", T.y2), p("no", A("no", 4)), p("son", A("son")), p("los", A("los")), p("únicos", T.unicos, C.ambar)]]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, whiteSpace: "nowrap", opacity: ease(t, T.anthropic - 0.03, 0.2) }}>
        <Logo src="elitista/anthropic.svg" size={64} invert />
        <span style={{ fontFamily: HAND, fontSize: 72, color: C.naranja }}>Anthropic</span>
      </div>
      {/* lo de antes, plegado en una línea */}
      <Tarjeta x={190} y={395} w={700} h={88} nivel={2} at={S3} apagada={0.45}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: HAND, fontSize: 34, color: C.cian, whiteSpace: "nowrap" }}>
          <Logo src="elitista/openai.svg" size={34} invert />
          GPT-Ada
          <span style={{ color: C.ambar }}>· solo invitación</span>
        </div>
      </Tarjeta>

      <div style={{ position: "absolute", inset: 0, opacity: dimEsquema }}>
        {/* Claude */}
        <Tarjeta x={240} y={CY} w={600} h={130} at={T.proximo - 0.05}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: HAND, fontSize: 44, color: C.naranja, whiteSpace: "nowrap" }}>
            <Logo src="elitista/claude_c.svg" size={50} />
            <span style={{ opacity: ease(t, T.claude - 0.05, 0.2) }}>próximo Claude</span>
            <span style={{ opacity: ease(t, T.opus - 0.05, 0.2) }}>Opus</span>
          </div>
        </Tarjeta>
        {/* tú: no */}
        <Persona x={300} y={960} nombre="Tú" size={96} at={T.entrenar - 0.4} />
        <Flecha de={[330, 950]} a={[440, 780]} at={T.entrenar - 0.1} color={t >= T.propia ? C.rojo : C.flecha} />
        <Paquete puntos={[[300, 935], [372, 840]]} at={T.entrenar} dur={0.5} out={T.propia + 0.2} color={C.violeta} texto="tu IA" />
        <Sello x={385} y={865} tipo="mal" at={T.propia + 0.1} />
        <Fila x={78} y={1180} w={444} h={78} izq="IA pequeña" der="tampoco" colorDer={C.rojo} at={T.ni3 - 0.05} />
        <Seleccion x={200} y={905} w={200} h={200} at={T.entrenar - 0.1} out={T.ni3 - 0.1} color={C.violeta} r={20} />
        <Seleccion x={78} y={1180} w={444} h={78} at={T.ni3 - 0.1} out={T.pero2 - 0.1} color={C.rojo} />
        {/* ellos: sí */}
        <Tarjeta x={558} y={930} w={444} h={130} at={T.dentro - 0.05}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: HAND, fontSize: 36, color: C.naranja, whiteSpace: "nowrap" }}>
            <Logo src="elitista/anthropic.svg" size={38} invert />
            dentro de Anthropic
          </div>
        </Tarjeta>
        <Flecha de={[780, 925]} a={[680, 780]} at={T.claude2 - 0.05} color={t >= T.si ? C.verde : C.flecha} />
        <Sello x={705} y={850} tipo="ok" at={T.si + 0.05} />
        <Fila x={558} y={1180} w={444} h={78} izq="entrenar IA" der="sí" colorDer={C.verde} at={T.si - 0.05} />
        <Seleccion x={558} y={930} w={444} h={130} at={T.dentro - 0.1} out={T.si - 0.1} color={C.naranja} r={26} />
        <Seleccion x={558} y={1180} w={444} h={78} at={T.si - 0.1} out={T.ellos - 0.1} color={C.verde} />
      </div>

      {/* el pero: su razón, sin borrar lo de arriba */}
      <Tarjeta x={190} y={1300} w={700} h={100} nivel={2} borde={C.ambar} at={T.seguridad - 0.1} />
      <Texto x={540} y={1350} size={42} color={C.ambar} ancla="centro" at={T.seguridad - 0.1}>
        su razón: seguridad
      </Texto>
      <Texto x={540} y={1440} size={34} color={C.gris} ancla="centro" at={T.razon - 0.05} out={T.aun - 0.1}>
        y algo de razón tienen
      </Texto>
      <Seleccion x={190} y={1300} w={700} h={100} at={T.seguridad - 0.15} out={T.aun - 0.1} r={18} />
      <Escribe y={1415} size={52} lineas={[[p("lo", A("lo", 1)), p("mejor,", T.mejor3), p("para", T.quedan), p("ellos", A("ellos", 1), C.ambar), p("y", A("y", 4)), p("sus", A("sus")), p("socios", T.socios, C.ambar)]]} />
    </Capa>
  );
};

// ---------- 4. Resumen: la respuesta en un dibujo ----------
const Resumen: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={S4} out={END + 1}>
      <Escribe
        y={250}
        size={70}
        lineas={[
          [p("Sí:", T.asi2), p("la", T.la3), p("mejor", T.mejor4), p("IA", T.ia3, C.cian)],
          [p("ya", T.ya), p("es", T.es3), p("de", T.de6), p("unos", T.unos2, C.ambar), p("pocos", T.pocos2, C.ambar)],
        ]}
      />
      <Tarjeta x={78} y={530} w={924} h={300} at={S4 + 0.05}>
        <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco }}>
          <svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={C.blanco} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
          </svg>
          la mejor IA
        </div>
      </Tarjeta>
      <Fila x={108} y={620} w={864} h={78} at={S4 + 0.2} izq={<span style={{ display: "flex", gap: 14, alignItems: "center", color: C.cian }}><Logo src="elitista/openai.svg" size={36} invert />GPT-Ada</span>} der="sus socios" colorDer={C.cian} />
      <Fila x={108} y={712} w={864} h={78} at={S4 + 0.33} izq={<span style={{ display: "flex", gap: 14, alignItems: "center", color: C.naranja }}><Logo src="elitista/claude_c.svg" size={36} />Claude</span>} der="Anthropic, por dentro" colorDer={C.naranja} />
      <Persona x={540} y={930} nombre="Tú" size={96} at={S4 + 0.45} />
      <Flecha de={[540, 920]} a={[540, 845]} at={S4 + 0.55} color={C.rojo} />
      <Sello x={610} y={885} tipo="mal" at={S4 + 0.7} />
      <Seleccion x={460} y={920} w={160} h={160} at={T.unos2 - 0.1} out={T.seguridad2 - 0.1} color={C.violeta} r={20} />

      <Escribe y={1130} size={62} lineas={[[p("¿Seguridad", T.seguridad2, C.ambar), p("o", A("o")), p("excusa?", T.excusa, C.rojo)]]} />
      <Tarjeta x={150} y={1250} w={360} h={120} at={T.excusa + 0.25} />
      <Texto x={330} y={1310} size={52} color={C.ambar} ancla="centro" at={T.excusa + 0.25}>
        Seguridad
      </Texto>
      <Tarjeta x={570} y={1250} w={360} h={120} at={T.excusa + 0.37} />
      <Texto x={750} y={1310} size={52} color={C.rojo} ancla="centro" at={T.excusa + 0.37}>
        Excusa
      </Texto>
      <Texto x={540} y={1440} size={40} color={C.gris} ancla="centro" at={A("leo") - 0.05}>
        te leo en comentarios
      </Texto>
    </Capa>
  );
};

export const ElitistaReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Pregunta />
      <Ada />
      <Anthropic />
      <Resumen />
      <Marca />
      <Audio src={staticFile("mix/elitista.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta de papel torcida + pregunta a rotulador + el esquema (la mejor IA cerrada, tú fuera)
export const ElitistaPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={250}>GPT-Ada · solo por invitación</EtiquetaPapel>
      <Escribe y={400} size={100} lineas={[[...fijo("La mejor"), ...fijo("IA", C.cian)]]} />
      <Escribe y={525} size={100} lineas={[[...fijo("ya no es"), ...fijo("para ti", C.ambar)]]} />
      <Tarjeta x={78} y={720} w={924} h={300}>
        <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco }}>
          <svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={C.blanco} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
          </svg>
          la mejor IA
        </div>
      </Tarjeta>
      <Fila x={108} y={810} w={864} h={78} izq={<span style={{ display: "flex", gap: 14, alignItems: "center", color: C.cian }}><Logo src="elitista/openai.svg" size={36} invert />GPT-Ada</span>} der="sus socios" colorDer={C.cian} />
      <Fila x={108} y={902} w={864} h={78} izq={<span style={{ display: "flex", gap: 14, alignItems: "center", color: C.naranja }}><Logo src="elitista/claude_c.svg" size={36} />Claude</span>} der="Anthropic" colorDer={C.naranja} />
      <Persona x={540} y={1120} nombre="Tú" size={110} />
      <Flecha de={[540, 1110]} a={[540, 1035]} color={C.rojo} />
      <Sello x={615} y={1075} tipo="mal" size={64} />
    </Fondo>
  );
};
