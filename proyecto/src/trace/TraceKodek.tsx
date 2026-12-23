// Reel ley TRACE rehecho en estilo kodekloud (2026-12-23, Adnan: "rehazlo con el nuevo estilo de kodek").
// Pizarra negra, un esquema que crece con la voz, sin mascota ni subtítulos. Guía: estilos/kodekloud/ (repo, main).
// Escenas: 1 pregunta · 2 la ley sobre el mismo dibujo (registro, multa, España) · 3 "pero" (plazo y Ollama) · 4 resumen.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "../trace.timing.json";
import { Timing, ease, makeA, useT } from "../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Flecha, Fondo, HAND, MONO, Marca, Medidor, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION_K = W[W.length - 1].end + 1.0;

const T = {
  multan: A("multan"),
  por: A("por"),
  diez: A("10.000|diez"),
  descargar: A("descargar"),
  qwen: A("qwen"),
  pues: A("pues"),
  no: A("no"),
  existe: A("existe"),
  eso: A("eso"),
  es: A("es", 1),
  ley: A("ley"),
  trace: A("trace"),
  proyecto: A("proyecto"),
  estados: A("estados"),
  hugging: A("hugging"),
  nombre: A("nombre"),
  email: A("email"),
  telefono: A("teléfono"),
  ias: A("ias"),
  qwen2: A("qwen", 1),
  deepseek: A("deepseek"),
  guardar: A("guardar"),
  bajaste: A("bajaste"),
  ip: A("ip"),
  dos: A("dos"),
  la2: A("la", 2),
  multa2: A("multa", 1),
  diez2: A("10.000|diez", 1),
  falsos: A("falsos"),
  mentir: A("mentir"),
  descargar2: A("descargar", 1),
  aunque: A("aunque"),
  espana: A("españa"),
  americanas: A("americanas"),
  te2: A("te", 1),
  tocaria: A("tocaría"),
  igual: A("igual"),
  pero2: A("pero", 1),
  aun: A("aún"),
  no4: A("no", 3),
  es3: A("es", 2),
  ley2: A("ley", 1),
  aprueba: A("aprueba"),
  tres: A("3|tres"),
  enero: A("enero"),
  cae: A("cae"),
  hoy: A("hoy"),
  qwen3: A("qwen", 2),
  cuatro: A("4|cuatro"),
  baja: A("baja"),
  ollama: A("ollama"),
  sin: A("sin"),
  registrarte: A("registrarte"),
  parece: A("parece"),
  dar: A("dar"),
  tus: A("tus"),
  datos2: A("datos", 1),
};
// Cambios de escena, en los giros del guion
const S2 = T.es - 0.2;
const S3 = T.pero2 - 0.15;
const S4 = T.parece - 0.35;
const END = DURATION_K;

const Logo: React.FC<{ src: string; size?: number; invert?: boolean; style?: React.CSSProperties }> = ({ src, size = 40, invert, style }) => (
  <Img src={staticFile(src)} style={{ width: size, height: size, objectFit: "contain", filter: invert ? "invert(1)" : undefined, ...style }} />
);
const Capa: React.FC<{ at: number; out: number; o?: number; children: React.ReactNode }> = ({ at, out, o = 1, children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ opacity: vis(t, at, out) * o }}>{children}</AbsoluteFill>;
};
const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const apaga = (t: number, t0: number) => 1 - 0.6 * ease(t, t0, 0.3);

// ---------- 1. Pregunta ----------
const Pregunta: React.FC = () => {
  const { t } = useT();
  const fino = t >= T.no ? 1 - 0.6 * ease(t, T.no, 0.2) * (1 - ease(t, T.existe, 0.25)) : 1;
  return (
    <Capa at={-1} out={S2}>
      <Escribe y={250} size={76} lineas={[[p("¿Te", -1), p("multan", T.multan), p("por", T.por)], [p("descargar", T.descargar), p("Qwen?", T.qwen, C.violeta)]]} />
      <Tarjeta x={240} y={600} w={600} h={210}>
        <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.violeta }}>
          <Logo src="trace/lobe_qwen-color.svg" size={44} />
          Qwen 4
        </div>
      </Tarjeta>
      <Fila x={270} y={700} w={540} h={80} izq="descargar" der="37 GB" />
      <Seleccion x={240} y={600} w={600} h={210} at={T.qwen - 0.1} out={T.pues} color={C.violeta} r={26} />
      <Flecha de={[540, 815]} a={[540, 885]} at={T.descargar - 0.1} />
      <Paquete puntos={[[540, 790], [540, 900]]} at={T.descargar} dur={0.6} />
      <Persona x={540} y={900} nombre="Tú" size={100} />
      <Flecha de={[540, 1060]} a={[540, 1120]} at={T.diez} out={T.no} />
      <div style={{ opacity: fino }}>
        <Texto x={540} y={1190} tipo="dato" size={100} color={C.rojo} ancla="centro" at={T.diez}>
          10.000 $
        </Texto>
      </div>
      <Seleccion x={300} y={1125} w={480} h={130} at={T.existe - 0.1} out={S2} />
      <Texto x={540} y={1330} size={48} color={C.gris} ancla="centro" at={T.eso - 0.05}>
        ¿por qué, entonces?
      </Texto>
    </Capa>
  );
};

// ---------- 2. La ley, sobre un solo dibujo ----------
const Ley: React.FC = () => {
  const { t } = useT();
  const yP = tramo(t, S2, 900, 500);
  const hPlat = tramo(t, T.guardar - 0.05, 470, 190);
  const hReg = tramo(t, T.multa2 - 0.2, 330, 110);
  const dimMulta = apaga(t, T.aunque);
  const rowsOut = T.guardar - 0.05;
  const regOut = T.multa2 - 0.2;
  return (
    <Capa at={S2} out={S3}>
      {/* título: la ley, luego la multa */}
      <Escribe y={250} size={72} out={T.la2 - 0.2} lineas={[[p("Ley", T.ley), p("TRACE", T.trace, C.cian)]]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", gap: 22, alignItems: "baseline", opacity: vis(t, T.proyecto - 0.05, T.la2 - 0.2), whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.gris }}>H.R. 11301</span>
        <span style={{ fontFamily: HAND, fontSize: 40, color: C.ambar }}>proyecto</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.gris, opacity: ease(t, T.estados, 0.2) }}>· EE. UU.</span>
      </div>
      <Escribe y={250} size={72} lineas={[[p("¿La", T.la2), p("multa?", T.multa2, C.rojo)]]} out={T.aunque - 0.2} />

      {/* Tú */}
      <Persona x={540} y={yP} nombre="Tú" size={100} />
      <Texto x={630} y={yP + 112} size={40} color={C.cian} at={T.espana}>
        en España
      </Texto>
      <Seleccion x={440} y={495} w={420} h={165} at={T.espana - 0.1} out={T.americanas - 0.1} color={C.cian} r={20} />
      <Flecha de={[540, 662]} a={[540, 718]} at={T.hugging - 0.15} />

      {/* plataformas */}
      <Tarjeta x={78} y={725} w={924} h={hPlat} at={T.hugging - 0.1}>
        <div style={{ position: "absolute", top: 22, left: 26, right: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>
          <Logo src="trace/lobe_huggingface-color.svg" size={42} />
          <Logo src="trace/github.svg" size={38} invert />
          Hugging Face · GitHub
          <span style={{ marginLeft: "auto", color: C.cian, opacity: ease(t, T.americanas, 0.2) }}>EE. UU.</span>
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 92, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: ease(t, rowsOut + 0.3, 0.2) }}>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.gris }}>nombre · email · teléfono</span>
          <span style={{ display: "flex", gap: 12 }}>
            <Logo src="trace/lobe_qwen-color.svg" size={40} />
            <Logo src="trace/lobe_deepseek-color.svg" size={40} />
          </span>
        </div>
      </Tarjeta>
      <Fila x={108} y={815} w={864} h={78} izq="nombre" der="obligatorio" at={T.nombre - 0.05} out={rowsOut} />
      <Fila x={108} y={907} w={864} h={78} izq="email" der="verificado" at={T.email - 0.05} out={rowsOut} />
      <Fila x={108} y={999} w={864} h={78} izq="teléfono" der="verificado" at={T.telefono - 0.05} out={rowsOut} />
      <Fila
        x={108}
        y={1091}
        w={864}
        h={78}
        at={T.ias - 0.05}
        out={rowsOut}
        izq={
          <span style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Logo src="trace/lobe_qwen-color.svg" size={38} /> Qwen
            <span style={{ display: "flex", gap: 14, alignItems: "center", marginLeft: 22, opacity: ease(t, T.deepseek - 0.05, 0.2) }}>
              <Logo src="trace/lobe_deepseek-color.svg" size={38} /> DeepSeek
            </span>
          </span>
        }
        der={<span style={{ fontFamily: HAND, fontWeight: 400, color: C.naranja }}>IAs chinas</span>}
      />
      <Seleccion x={108} y={815} w={864} h={78} at={T.nombre - 0.1} out={T.email - 0.1} />
      <Seleccion x={108} y={907} w={864} h={78} at={T.email - 0.1} out={T.telefono - 0.1} />
      <Seleccion x={108} y={999} w={864} h={78} at={T.telefono - 0.1} out={T.ias - 0.1} />
      <Seleccion x={108} y={1091} w={864} h={78} at={T.ias - 0.1} out={rowsOut - 0.1} color={C.naranja} />
      <Seleccion x={78} y={725} w={924} h={190} at={T.americanas - 0.1} out={S3} color={C.cian} r={26} />

      {/* registro de descargas */}
      <Paquete puntos={[[540, 662], [540, 1000]]} at={T.guardar} dur={0.7} color={C.ambar} />
      <Tarjeta x={78} y={955} w={924} h={hReg} titulo="Registro" icono="agenda" color={C.ambar} at={T.guardar + 0.25}>
        <div style={{ position: "absolute", top: 26, right: 28, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.gris, opacity: ease(t, regOut + 0.3, 0.2) }}>qué · IP · 2 años</div>
      </Tarjeta>
      <Fila x={108} y={1045} w={864} h={78} izq="qwen4" der="22/12 · 15:41" at={T.bajaste - 0.05} out={regOut} />
      <Fila x={108} y={1137} w={864} h={78} izq="IP" der="███.██.██.███" at={T.ip - 0.05} out={regOut} />
      <Texto x={108} y={1250} size={34} color={C.gris} at={T.dos - 0.05} out={regOut}>
        se guarda
      </Texto>
      <Medidor x={300} y={1230} w={500} valor={1} n={24} color={C.ambar} at={T.dos - 0.05} out={regOut} />
      <Texto x={972} y={1250} tipo="dato" size={40} color={C.ambar} ancla="der" at={T.dos - 0.05} out={regOut}>
        2 años
      </Texto>
      <Seleccion x={108} y={1045} w={864} h={78} at={T.bajaste - 0.1} out={T.ip - 0.1} />
      <Seleccion x={108} y={1137} w={864} h={78} at={T.ip - 0.1} out={T.dos - 0.1} />
      <Seleccion x={290} y={1225} w={690} h={50} at={T.dos - 0.1} out={regOut - 0.1} />

      {/* la multa: mentir frente a descargar */}
      <div style={{ position: "absolute", inset: 0, opacity: dimMulta }}>
        <Tarjeta x={78} y={1105} w={447} h={270} at={T.diez2 - 0.15} borde={t >= T.mentir ? C.rojo : undefined} />
        <Texto x={108} y={1160} size={40} at={T.falsos - 0.05} color={t >= T.mentir ? C.rojo : C.blanco}>
          datos falsos
        </Texto>
        <Texto x={301} y={1285} tipo="dato" size={84} ancla="centro" at={T.diez2}>
          10.000 $
        </Texto>
        <Sello x={490} y={1140} tipo="mal" at={T.mentir + 0.1} />
        <Tarjeta x={555} y={1105} w={447} h={270} at={T.descargar2 - 0.35} borde={t >= T.descargar2 ? C.verde : undefined} />
        <Texto x={585} y={1160} size={40} at={T.descargar2 - 0.05} color={C.verde}>
          descargar
        </Texto>
        <Texto x={778} y={1285} tipo="dato" size={84} ancla="centro" color={C.verde} at={T.descargar2 + 0.05}>
          0 $
        </Texto>
        <Sello x={967} y={1140} tipo="ok" at={T.descargar2 + 0.15} />
      </div>
      <Seleccion x={78} y={1105} w={447} h={270} at={T.mentir - 0.1} out={T.descargar2 - 0.15} color={C.rojo} r={26} />
      <Seleccion x={555} y={1105} w={447} h={270} at={T.descargar2 - 0.1} out={T.aunque - 0.1} color={C.verde} r={26} />

      {/* frase clave */}
      <Escribe y={1420} size={60} lineas={[[p("te", T.te2), p("tocaría", T.tocaria), p("igual", T.igual, C.ambar)]]} />
    </Capa>
  );
};

// ---------- 3. El pero: plazo y Ollama ----------
const RX0 = 150;
const RX1 = 930;
const MARCAS: [number, string, number][] = [
  [200, "9 dic", 0],
  [560, "hoy", 0.15],
  [880, "3 ene", 0.3],
];
const Pero: React.FC = () => {
  const { t } = useT();
  const xDot = tramo(t, T.tres, 560, 880, 0.8);
  const per = t < T.hoy - 0.15 ? 0.4 : 1;
  return (
    <>
      <Capa at={S3} out={S4}>
        <div style={{ position: "absolute", inset: 0, opacity: per }}>
          <Persona x={540} y={500} nombre="Tú" size={100} />
        </div>
      </Capa>
      {/* plazo */}
      <Capa at={S3} out={T.hoy - 0.15}>
        <Escribe y={250} size={72} lineas={[[p("Aún", T.aun), p("no", T.no4), p("es", T.es3), p("ley", T.ley2, C.ambar)]]} />
        <Tarjeta x={190} y={700} w={700} h={170} titulo="Ley TRACE" icono="agenda" color={C.cian} at={T.pero2} out={T.cae} />
        <Texto x={220} y={820} tipo="dato" size={36} color={C.gris} at={T.pero2} out={T.cae}>
          H.R. 11301 · proyecto
        </Texto>
        <Seleccion x={190} y={700} w={700} h={170} at={T.cae - 0.05} color={C.gris} r={22} />
        <Texto x={540} y={785} size={64} color={C.gris} ancla="centro" at={T.cae + 0.1}>
          se cae
        </Texto>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, T.aun + 0.1) }}>
          <line x1={RX0} y1={1060} x2={RX1} y2={1060} stroke={C.flecha} strokeWidth={4} strokeLinecap="round" />
          {MARCAS.map(([x, , d]) => (
            <line key={x} x1={x} y1={1040} x2={x} y2={1080} stroke={x === 880 && t >= T.tres ? C.ambar : C.gris} strokeWidth={4} strokeLinecap="round" opacity={ease(t, T.aun + 0.2 + d, 0.2)} />
          ))}
          <line x1={560} y1={1060} x2={xDot} y2={1060} stroke={C.ambar} strokeWidth={6} strokeLinecap="round" opacity={ease(t, T.tres, 0.2)} />
          <circle cx={xDot} cy={1060} r={16} fill={C.blanco} opacity={ease(t, T.aprueba, 0.2)} />
        </svg>
        {MARCAS.map(([x, s, d]) => (
          <Texto key={s} x={x} y={1125} tipo="dato" size={36} ancla="centro" color={x === 880 && t >= T.tres ? C.ambar : C.gris} at={T.aun + 0.2 + d}>
            {s}
          </Texto>
        ))}
        <Texto x={720} y={1000} tipo="dato" size={38} ancla="centro" color={C.ambar} at={T.enero}>
          12 días
        </Texto>
        <Seleccion x={815} y={1095} w={130} h={60} at={T.tres - 0.1} out={T.cae - 0.15} r={14} />
        <Tarjeta x={240} y={1230} w={600} h={110} nivel={2} borde={C.ambar} at={T.aprueba - 0.1} />
        <Texto x={540} y={1285} size={44} color={C.ambar} ancla="centro" at={T.aprueba - 0.1}>
          si no se aprueba antes
        </Texto>
      </Capa>
      {/* Ollama, hoy */}
      <Capa at={T.hoy - 0.1} out={S4}>
        <Escribe y={250} size={72} lineas={[[p("Hoy,", T.hoy), p("Qwen", T.qwen3, C.violeta), p("4", T.cuatro, C.violeta)]]} />
        <Flecha de={[540, 752]} a={[540, 668]} at={T.baja - 0.1} color={C.verde} />
        <Paquete puntos={[[540, 760], [540, 655]]} at={T.baja} dur={0.6} color={C.violeta} texto="qwen4" />
        <Tarjeta x={78} y={760} w={924} h={300} at={T.qwen3 - 0.1}>
          <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco, opacity: ease(t, T.ollama - 0.05, 0.2) }}>
            <Logo src="trace/ollama.svg" size={44} invert />
            Ollama
          </div>
        </Tarjeta>
        <Fila x={108} y={860} w={864} h={78} izq="$ ollama run qwen4" der="37 GB" at={T.qwen3} />
        <Fila x={108} y={952} w={864} h={78} izq="registro" der="no hace falta" colorDer={C.verde} at={T.sin - 0.05} />
        <Sello x={950} y={800} tipo="ok" at={T.registrarte + 0.2} />
        <Seleccion x={108} y={860} w={864} h={78} at={T.qwen3 - 0.1} out={T.sin - 0.1} color={C.violeta} />
        <Seleccion x={108} y={952} w={864} h={78} at={T.sin - 0.1} out={S4} color={C.verde} />
      </Capa>
    </>
  );
};

// ---------- 4. Resumen y pregunta final ----------
const RESUMEN: [string, string, string][] = [
  ["descargar", "0 $", C.verde],
  ["mentir al registrarte", "10.000 $", C.rojo],
  ["estado", "proyecto · 3 ene", C.ambar],
];
const Resumen: React.FC = () => (
  <Capa at={S4} out={END + 1}>
    <Escribe y={250} size={72} lineas={[aRitmo("¿Multa por", S4 + 0.05, 0.08), aRitmo("descargar?", S4 + 0.2, 0.08)]} />
    <Tarjeta x={78} y={560} w={924} h={400} titulo="Ley TRACE" icono="agenda" color={C.cian} at={S4} />
    {RESUMEN.map(([a, b, c], i) => (
      <Fila key={a} x={108} y={650 + i * 92} w={864} h={78} izq={a} der={b} colorDer={c} at={S4 + 0.15 + i * 0.13} />
    ))}
    <Escribe y={1040} size={64} lineas={[[p("¿Darías", T.dar), p("tus", T.tus), p("datos?", T.datos2, C.cian)]]} />
    <Tarjeta x={290} y={1170} w={230} h={120} at={T.datos2 + 0.3} />
    <Texto x={405} y={1230} size={56} ancla="centro" at={T.datos2 + 0.3}>
      Sí
    </Texto>
    <Tarjeta x={560} y={1170} w={230} h={120} at={T.datos2 + 0.42} />
    <Texto x={675} y={1230} size={56} ancla="centro" at={T.datos2 + 0.42}>
      No
    </Texto>
  </Capa>
);

export const TraceKodek: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Pregunta />
      <Ley />
      <Pero />
      <Resumen />
      <Marca />
      <Audio src={staticFile("mix/tracek.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta de papel torcida + pregunta a rotulador + el esquema (mentir frente a descargar)
export const TraceKodekPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={250}>Ley TRACE</EtiquetaPapel>
      <Escribe y={400} size={96} lineas={[fijo("¿Multa por")]} />
      <Escribe y={520} size={120} lineas={[[...fijo("bajar una"), ...fijo("IA?", C.cian)]]} />
      <Persona x={540} y={740} nombre="Tú" size={100} />
      <Flecha de={[540, 905]} a={[540, 975]} />
      <Tarjeta x={78} y={990} w={447} h={270} borde={C.rojo} />
      <Texto x={108} y={1045} size={40} color={C.rojo}>
        datos falsos
      </Texto>
      <Texto x={301} y={1170} tipo="dato" size={84} ancla="centro">
        10.000 $
      </Texto>
      <Sello x={490} y={1025} tipo="mal" />
      <Tarjeta x={555} y={990} w={447} h={270} borde={C.verde} />
      <Texto x={585} y={1045} size={40} color={C.verde}>
        descargar
      </Texto>
      <Texto x={778} y={1170} tipo="dato" size={84} ancla="centro" color={C.verde}>
        0 $
      </Texto>
      <Sello x={967} y={1025} tipo="ok" />
    </Fondo>
  );
};
