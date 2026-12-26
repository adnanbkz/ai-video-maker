// Reel "ChatGPT Ada y sus simulaciones" (2026-12-26), estilo kodekloud. Adnan: vídeo sobre el post de Greg Brockman
// (x.com/gdb/status/2136195685477486879) con su gancho, el clip del 0:07 al 0:18 y luego qué es y quién puede usarlo.
// Voz IA (Emilio, calmada) a 1,05×.
// Escenas: 1 gancho + clip real · 2 qué es GPT-Ada · 3 ¿y tú lo puedes usar? · 4 resumen + CTA.
// Colores: cian = GPT-Ada/OpenAI · violeta = tú · ámbar = selección / el pero · verde/rojo = sí/no.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Flecha, Fondo, HAND, Icono, MONO, Marca, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;
const CLIP = 11; // segundos del clip (0:07 a 0:18 del post)

const T = {
  chatgpt: A("chatgpt"),
  ada: A("ada"),
  modelo: A("modelo"),
  secreto: A("secreto"),
  openai: A("openai"),
  simulaciones: A("simulaciones"),
  locas: A("locas"),
  esta: A("esta"),
  piolet: A("piolet"),
  malla: A("malla"),
  respiracion: A("respiración"),
  cuerdas: A("cuerdas"),
  via: A("vía"),
  generado: A("generado"),
  codigo: A("código"),
  gpt: A("gpt"),
  potente: A("potente"),
  n21: A("21|veintiuno"),
  pero: A("pero"),
  llamemos: A("llamemos"),
  chatgpt3: A("chatgpt", 2),
  no2: A("no", 1),
  vale: A("vale"),
  tu: A("tú"),
  usar: A("usar"),
  hoy: A("hoy"),
  no3: A("no", 2),
  invitacion: A("invitación"),
  voyager: A("voyager"),
  amd: A("amd"),
  epic: A("epic"),
  shopify: A("shopify"),
  pagar: A("pagar"),
  sirve: A("sirve"),
  precio: A("precio"),
  brockman: A("brockman"),
  parte: A("parte"),
  ganes: A("ganes"),
  resto: A("resto"),
  sin: A("sin"),
  mandaselo: A("mándaselo"),
  quien: A("quien"),
  haga: A("haga"),
  d3b: A("3d", 1),
  videojuegos: A("videojuegos"),
  sigueme: A("sígueme"),
};
const CL = T.esta; // el clip arranca con "esta"
const S2 = CL + CLIP; // fin del clip
const S3 = T.vale - 0.15;
const S4 = T.mandaselo - 0.25;
const END = DURATION;

const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const apaga = (t: number, t0: number, hasta = 0.6) => 1 - hasta * ease(t, t0, 0.3);
const Logo: React.FC<{ src: string; size?: number; invert?: boolean }> = ({ src, size = 40, invert }) => (
  <Img src={staticFile(src)} style={{ width: size, height: size, objectFit: "contain", filter: invert ? "invert(1)" : undefined }} />
);
const Capa: React.FC<{ at: number; out: number; children: React.ReactNode }> = ({ at, out, children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ opacity: vis(t, at, out) }}>{children}</AbsoluteFill>;
};

// ---------- el clip: grande en la escena 1, se encoge en la 2 y se va en la 3 ----------
const V1 = { x: 78, y: 520, w: 924, h: 520 };
const V2 = { x: 290, y: 395, w: 500, h: 281 };
const Clip: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const k = (a: number, b: number) => tramo(t, S2, a, b, 0.5);
  const x = k(V1.x, V2.x), y = k(V1.y, V2.y), w = k(V1.w, V2.w), h = k(V1.h, V2.h);
  const o = vis(t, -1, S3 - 0.1);
  const marco: React.CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, overflow: "hidden", border: `2px solid ${C.linea}`, boxSizing: "border-box", opacity: o, background: "#000" };
  const llena: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" };
  return (
    <div style={marco}>
      {t < CL ? <Img src={staticFile("ada/primer.png")} style={llena} /> : null}
      <Sequence from={Math.round(CL * fps)} durationInFrames={Math.round(CLIP * fps)} layout="none">
        <OffthreadVideo src={staticFile("ada/clip.mp4")} muted style={llena} />
      </Sequence>
      {t >= S2 ? <Img src={staticFile("ada/ultimo.png")} style={llena} /> : null}
    </div>
  );
};

// ---------- 1. Gancho + clip ----------
const Gancho: React.FC = () => {
  const { t } = useT();
  const dimFilas = t >= T.generado - 0.1 ? apaga(t, T.generado - 0.1, 0.55) : 1;
  return (
    <Capa at={-1} out={S2}>
      <Escribe y={250} size={84} lineas={[[p("ChatGPT", -1), p("Ada", T.ada, C.cian)]]} />
      <Escribe y={372} size={44} color={C.gris} lineas={[[p("el", T.modelo - 0.2), p("modelo", T.modelo), p("secreto", T.secreto, C.ambar), p("de", T.openai - 0.05), p("OpenAI", T.openai)]]} />
      <Seleccion x={V1.x} y={V1.y} w={V1.w} h={V1.h} at={T.simulaciones - 0.1} out={T.malla - 0.1} color={C.cian} r={22} />
      <Texto x={540} y={1085} size={36} color={C.gris} ancla="centro" at={T.locas - 0.05} out={T.malla - 0.15}>
        simulación de GPT-Ada · post de Greg Brockman
      </Texto>

      <div style={{ position: "absolute", inset: 0, opacity: dimFilas }}>
        <Fila x={78} y={1090} w={924} h={78} izq="malla 3D" der="montaña y piolet" colorDer={C.cian} at={T.malla - 0.05} />
        <Texto x={98} y={1215} size={34} color={C.gris} at={T.respiracion - 0.05}>
          el sonido de respirar sale de simular:
        </Texto>
        <Fila x={78} y={1250} w={924} h={78} izq="cuerdas vocales" der="simuladas" colorDer={C.cian} at={T.cuerdas - 0.05} />
        <Fila x={78} y={1340} w={924} h={78} izq="vía respiratoria" der="simulada" colorDer={C.cian} at={T.via - 0.05} />
      </div>
      <Seleccion x={78} y={1090} w={924} h={78} at={T.malla - 0.1} out={T.cuerdas - 0.1} color={C.cian} />
      <Seleccion x={78} y={1250} w={924} h={78} at={T.cuerdas - 0.1} out={T.via - 0.1} color={C.cian} />
      <Seleccion x={78} y={1340} w={924} h={78} at={T.via - 0.1} out={T.generado - 0.1} color={C.cian} />

      {/* no es vídeo generado: es código */}
      <Tarjeta x={78} y={1450} w={447} h={96} nivel={2} borde={C.rojo} at={T.generado - 0.1} />
      <Texto x={301} y={1498} size={40} color={C.blanco} ancla="centro" at={T.generado - 0.1}>
        vídeo generado
      </Texto>
      <Sello x={505} y={1452} tipo="mal" size={44} at={T.generado + 0.15} />
      <Tarjeta x={555} y={1450} w={447} h={96} nivel={2} borde={C.verde} at={T.codigo - 0.1} />
      <Texto x={778} y={1498} size={44} color={C.verde} ancla="centro" at={T.codigo - 0.1}>
        código
      </Texto>
      <Sello x={982} y={1452} tipo="ok" size={44} at={T.codigo + 0.15} />
      <Seleccion x={555} y={1450} w={447} h={96} at={T.codigo - 0.1} out={T.gpt - 0.1} color={C.verde} r={18} />
      <Seleccion x={300} y={232} w={480} h={110} at={T.gpt - 0.1} out={S2} color={C.cian} r={20} />
    </Capa>
  );
};

// ---------- 2. Qué es ----------
const Que: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={S2} out={S3}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, whiteSpace: "nowrap", fontFamily: HAND, fontSize: 76, color: C.cian }}>
        <Logo src="ada/openai.svg" size={72} invert />
        GPT-Ada
      </div>
      <Tarjeta x={78} y={740} w={924} h={380} at={S2 + 0.1}>
        <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco }}>
          <Logo src="ada/openai.svg" size={40} invert />
          OpenAI
        </div>
      </Tarjeta>
      <Fila x={108} y={830} w={864} h={78} izq="modelo" der="el más potente" colorDer={C.cian} at={T.potente - 0.1} />
      <Fila x={108} y={922} w={864} h={78} izq="presentado" der="21 dic 2026" colorDer={C.blanco} at={T.n21 - 0.05} />
      <Fila x={108} y={1014} w={864} h={78} izq="en ChatGPT" der={t >= T.no2 - 0.05 ? "no" : ""} colorDer={C.rojo} at={T.chatgpt3 - 0.05} />
      <Sello x={950} y={1016} tipo="mal" size={44} at={T.no2 + 0.1} />
      <Seleccion x={108} y={830} w={864} h={78} at={T.potente - 0.15} out={T.n21 - 0.1} color={C.cian} />
      <Seleccion x={108} y={922} w={864} h={78} at={T.n21 - 0.1} out={T.llamemos - 0.1} />
      <Texto x={540} y={1230} size={48} color={C.gris} ancla="centro" at={T.llamemos - 0.05}>
        "ChatGPT Ada"
      </Texto>
      <Seleccion x={350} y={1195} w={380} h={72} at={T.llamemos - 0.1} out={T.chatgpt3 - 0.1} r={16} />
      <Seleccion x={108} y={1014} w={864} h={78} at={T.chatgpt3 - 0.1} out={S3} color={C.rojo} />
    </Capa>
  );
};

// ---------- 3. ¿Y tú lo puedes usar? ----------
const PX = 200; // persona
const VY = { x: 470, y: 520, w: 532, h: 220 }; // puerta Voyager
const EMP: [number, string, string, number][] = [
  [78, "AMD", "", T.amd],
  [395, "Epic Games", "ada/epicgames.svg", T.epic],
  [712, "Shopify", "ada/shopify.svg", T.shopify],
];
const Usar: React.FC = () => {
  const { t } = useT();
  const dimEmp = t >= T.precio ? apaga(t, T.precio - 0.1, 0.6) : 1;
  const dimArriba = t >= T.resto ? apaga(t, T.resto - 0.1, 0.5) : 1;
  return (
    <Capa at={S3} out={S4}>
      <Escribe y={250} size={68} lineas={[[p("¿Y", T.vale + 0.3), p("tú", T.tu, C.violeta), p("lo", A("lo", 1)), p("puedes", A("puedes")), p("usar?", T.usar)]]} />
      <div style={{ position: "absolute", inset: 0, opacity: dimArriba }}>
        <Persona x={PX} y={540} nombre="Tú" size={120} at={T.tu - 0.05} />
        {/* la puerta: Voyager, solo por invitación */}
        <Tarjeta x={VY.x} y={VY.y} w={VY.w} h={VY.h} borde={t >= T.invitacion ? C.ambar : undefined} at={T.invitacion - 0.1}>
          <div style={{ position: "absolute", top: 26, left: 28, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 46, lineHeight: 1, color: C.ambar, opacity: ease(t, T.voyager - 0.05, 0.2) }}>
            <Icono n="candado" color={C.ambar} size={46} />
            Voyager
          </div>
          <div style={{ position: "absolute", left: 28, bottom: 34, fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco }}>solo por invitación</div>
        </Tarjeta>
        <Flecha de={[PX + 80, 610]} a={[VY.x - 14, 610]} at={T.hoy} color={C.rojo} />
        <Sello x={(PX + 80 + VY.x) / 2} y={560} tipo="mal" at={T.no3 + 0.05} />
        {/* pagar no sirve: el paquete se para en la puerta */}
        <Paquete puntos={[[PX + 70, 690], [VY.x - 70, 690]]} at={T.pagar} dur={0.5} out={T.precio - 0.1} color={C.violeta} texto="+ €" />
        <Sello x={VY.x - 20} y={690} tipo="mal" size={48} at={T.sirve + 0.05} out={T.precio - 0.1} />
      </div>
      <Seleccion x={PX - 90} y={530} w={180} h={180} at={T.tu - 0.1} out={T.invitacion - 0.1} color={C.violeta} r={20} />
      <Seleccion x={VY.x} y={VY.y} w={VY.w} h={VY.h} at={T.invitacion - 0.1} out={T.amd - 0.1} r={26} />

      {/* las que sí entran */}
      <div style={{ position: "absolute", inset: 0, opacity: dimEmp }}>
        {EMP.map(([x, nombre, logo, at]) => (
          <React.Fragment key={nombre}>
            <Flecha de={[x + 145, 848]} a={[Math.max(VY.x + 60, Math.min(VY.x + VY.w - 60, x + 145)), VY.y + VY.h + 14]} at={at + 0.1} color={C.verde} />
            <Tarjeta x={x} y={850} w={290} h={100} nivel={2} at={at - 0.05}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: HAND, fontSize: 36, color: C.blanco, whiteSpace: "nowrap" }}>
                {logo ? <Logo src={logo} size={34} invert /> : null}
                {nombre}
              </div>
            </Tarjeta>
            <Sello x={x + 270} y={852} tipo="ok" size={44} at={at + 0.15} />
          </React.Fragment>
        ))}
      </div>
      <Seleccion x={78} y={850} w={290} h={100} at={T.amd - 0.1} out={T.epic - 0.1} color={C.verde} r={18} />
      <Seleccion x={395} y={850} w={290} h={100} at={T.epic - 0.1} out={T.shopify - 0.1} color={C.verde} r={18} />
      <Seleccion x={712} y={850} w={290} h={100} at={T.shopify - 0.1} out={T.pagar - 0.1} color={C.verde} r={18} />
      <Seleccion x={PX - 90} y={530} w={180} h={180} at={T.pagar - 0.1} out={T.precio - 0.1} color={C.violeta} r={20} />

      {/* precio y el pero */}
      <Fila x={78} y={1020} w={924} h={78} izq="precio" der="no publicado" colorDer={C.gris} at={T.precio - 0.1} />
      <Tarjeta x={78} y={1120} w={924} h={150} nivel={2} borde={C.ambar} at={T.brockman - 0.1} />
      <Texto x={110} y={1160} size={34} color={C.gris} at={T.brockman - 0.1}>
        Greg Brockman, presidente de OpenAI:
      </Texto>
      <Texto x={110} y={1222} size={46} color={C.ambar} at={T.parte - 0.05}>
        "una parte de lo que ganes"
      </Texto>
      <Seleccion x={78} y={1020} w={924} h={78} at={T.precio - 0.15} out={T.brockman - 0.15} />
      <Seleccion x={78} y={1120} w={924} h={150} at={T.brockman - 0.15} out={T.resto - 0.15} r={18} />
      {/* ¿y para el resto? */}
      <Fila x={78} y={1300} w={924} h={78} izq="para el resto" der={t >= T.sin - 0.05 ? "sin fecha" : ""} colorDer={C.rojo} at={T.resto - 0.15} />
      <Seleccion x={78} y={1300} w={924} h={78} at={T.resto - 0.2} out={S4} color={C.rojo} />
    </Capa>
  );
};

// ---------- 4. Resumen: la respuesta en un dibujo + CTA ----------
const Resumen: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={S4} out={END + 1}>
      <Escribe y={250} size={66} lineas={[aRitmo("¿Puedes usar GPT-Ada?", S4 + 0.05, 0.12)]} />
      <Tarjeta x={78} y={400} w={924} h={700} at={S4 + 0.05}>
        <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.cian }}>
          <Logo src="ada/openai.svg" size={42} invert />
          GPT-Ada
        </div>
      </Tarjeta>
      <div style={{ position: "absolute", left: 290, top: 490, width: 500, height: 281, borderRadius: 14, overflow: "hidden", border: `2px solid ${C.linea}`, opacity: vis(t, S4 + 0.15) }}>
        <Img src={staticFile("ada/ultimo.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <Fila x={108} y={800} w={864} h={78} izq="simula mundos" der="con código" colorDer={C.cian} at={S4 + 0.3} />
      <Fila x={108} y={892} w={864} h={78} izq="acceso" der="solo invitación" colorDer={C.ambar} at={S4 + 0.42} />
      <Fila x={108} y={984} w={864} h={78} izq="para ti" der="hoy no" colorDer={C.rojo} at={S4 + 0.54} />
      <Seleccion x={108} y={984} w={864} h={78} at={S4 + 0.7} out={T.quien - 0.1} color={C.rojo} />

      <Escribe
        y={1180}
        size={58}
        lineas={[
          [p("Mándaselo", T.mandaselo), p("a", A("a")), p("quien", T.quien), p("haga", T.haga)],
          [p("3D", T.d3b, C.cian), p("o", A("o", 1)), p("videojuegos", T.videojuegos, C.cian)],
        ]}
      />
      <Seleccion x={150} y={1160} w={780} h={190} at={T.quien - 0.1} out={T.sigueme - 0.1} color={C.cian} r={22} />
    </Capa>
  );
};

export const AdaReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Gancho />
      <Que />
      <Clip />
      <Usar />
      <Resumen />
      <Marca />
      <Audio src={staticFile("mix/ada.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta de papel + pregunta a rotulador + el fotograma de la simulación + la respuesta
export const AdaPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={250}>GPT-Ada · el modelo secreto</EtiquetaPapel>
      <Escribe y={410} size={96} lineas={[[...fijo("Esto"), ...fijo("no es", C.rojo), ...fijo("un vídeo")]]} />
      <Escribe y={530} size={96} lineas={[[...fijo("es"), ...fijo("código", C.cian)]]} />
      <div style={{ position: "absolute", left: 78, top: 700, width: 924, height: 520, borderRadius: 18, overflow: "hidden", border: `2px solid ${C.linea}` }}>
        <Img src={staticFile("ada/portada.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 78, top: 1260, width: 924, height: 90, borderRadius: 12, background: C.fila, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", boxSizing: "border-box", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco }}>
        <span>¿lo puedes usar?</span>
        <span style={{ color: C.rojo }}>hoy no</span>
      </div>
    </Fondo>
  );
};
