// Reel "¿Qué modelo abierto te cabe en tu PC?" (2026-12-24), estilo kodekloud. Fuente: Local LLM Leaderboard de
// Hugging Face (OpenEvals), datos leídos de su index.json/results.json el 24-dic. Voz IA (Emilio, calmada) a 1,1×.
// Un solo dibujo que crece: la gráfica de Ana (16 GB) y una regla de memoria de 0 a 32 GB con la raya de los 16 GB.
// Escenas: 1 pregunta · 2 el famoso no cabe · 3 la tabla elige · 4 el pero · 5 resumen + CTA.
// Colores: violeta = Ana · cian = memoria de la gráfica · naranja = Qwen4 (el famoso) · verde/rojo = cabe/no cabe ·
// ámbar = selección y el pero.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Fondo, HAND, MONO, Marca, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;

const T = {
  modelo: A("modelo"),
  abierto: A("abierto"),
  pc: A("pc"),
  spoiler: A("spoiler"),
  famoso: A("famoso"),
  no1: A("no"),
  ana: A("ana"),
  grafica: A("gráfica"),
  n16: A("16|dieciséis"),
  qwen: A("qwen"),
  famoso2: A("famoso", 1),
  pide: A("pide"),
  n32: A("32|treintaydos"),
  no2: A("no", 1),
  encima: A("encima"),
  nota: A("nota"),
  entonces: A("entonces"),
  hugging: A("hugging"),
  tabla: A("tabla"),
  memoria: A("memoria"),
  ensena: A("enseña"),
  cabe3: A("cabe", 2),
  ana2: A("ana", 1),
  muse: A("muse"),
  comprimido: A("comprimido"),
  entra: A("entra"),
  n69: A("69|sesenta"),
  eso: A("eso"),
  version: A("versión"),
  dos: A("dos"),
  programar: A("programar"),
  usala: A("úsala"),
  lista: A("lista"),
  asi: A("así"),
  quepa: A("quepa"),
  suena: A("suena"),
  tu2: A("tú"),
  cuantos: A("cuántos"),
  leo: A("leo"),
  sigueme: A("sígueme"),
};
const S3 = T.entonces - 0.1;
const S4 = T.eso - 0.1;
const S5 = T.asi - 0.15;
const END = DURATION;

const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const apaga = (t: number, t0: number, hasta = 0.6) => 1 - hasta * ease(t, t0, 0.3);
const enciende = (t: number, t0: number, desde = 0.6) => 1 - desde + desde * ease(t, t0, 0.3);
const Capa: React.FC<{ at: number; out: number; o?: number; children: React.ReactNode }> = ({ at, out, o = 1, children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ opacity: vis(t, at, out) * o }}>{children}</AbsoluteFill>;
};

// ---------- regla de memoria (0–32 GB) ----------
const RX = 78;
const RW = 924;
const GB = (g: number) => (g / 32) * RW;
const LIMITE = RX + GB(16); // los 16 GB de la gráfica de Ana
const ROW1 = 850; // Qwen4
const ROW2 = 975; // Muse Glimmer
const BAR_H = 54;

// Barra que se llena hasta `gb`; lo que pasa de los 16 GB sale en rojo
const Barra: React.FC<{ y: number; gb: number; color: string; at: number; dur?: number; o?: number }> = ({ y, gb, color, at, dur = 0.8, o = 1 }) => {
  const { t } = useT();
  const k = ease(t, at, dur);
  const lleno = GB(gb) * k;
  const dentro = Math.min(lleno, GB(16));
  const fuera = Math.max(0, lleno - GB(16));
  return (
    <div style={{ position: "absolute", left: RX, top: y, width: RW, height: BAR_H, opacity: vis(t, at - 0.05) * o }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: C.hueco, border: `2px solid ${C.linea}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 0, top: 0, height: BAR_H, width: dentro, borderRadius: "12px 0 0 12px", background: color }} />
      {fuera > 0 ? <div style={{ position: "absolute", left: GB(16), top: 0, height: BAR_H, width: fuera, borderRadius: "0 12px 12px 0", background: C.rojo }} /> : null}
    </div>
  );
};

const Logo: React.FC<{ src: string; size?: number }> = ({ src, size = 40 }) => (
  <Img src={staticFile(src)} style={{ width: size, height: size, objectFit: "contain", filter: "invert(77%) sepia(53%) saturate(1200%) hue-rotate(358deg)" }} />
);

const Chip: React.FC<{ color?: string; size?: number }> = ({ color = C.blanco, size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="9" cy="12" r="3" />
    <path d="M15 10h4M15 14h4M5 18v2M10 18v2M15 18v2" />
  </svg>
);

// ---------- el dibujo de siempre: pregunta, gráfica de Ana y regla ----------
const Base: React.FC = () => {
  const { t } = useT();
  // la pregunta se encoge y sube cuando llega Ana
  const s = tramo(t, T.ana - 0.1, 1, 0.78);
  const y = tramo(t, T.ana - 0.1, 250, 215);
  // niveles de mirada por escena
  const oTarjeta = t < S3 ? 1 : t < S5 ? apaga(t, S3, 0.6) : enciende(t, S5, 0.6) * 1;
  const oQwen = t < S3 ? 1 : t < S5 ? apaga(t, S3, 0.6) : 1;
  const oMuse = t < S4 ? 1 : t < S5 ? apaga(t, S4, 0.55) : enciende(t, S5, 0.55);
  const limiteVisible = vis(t, T.n16 - 0.05);
  const hueco = vis(t, -1, T.qwen - 0.05);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(0, ${y - 250}px) scale(${s})`, transformOrigin: "540px 250px" }}>
        <Escribe
          y={250}
          size={76}
          lineas={[
            [p("¿Qué", -1), p("modelo", T.modelo, C.violeta), p("abierto", T.abierto, C.violeta)],
            [p("te", A("te")), p("cabe", A("cabe")), p("en", A("en")), p("tu", A("tu")), p("PC?", T.pc, C.cian)],
          ]}
        />
      </div>

      {/* gráfica: primero "tu gráfica", luego la de Ana */}
      <div style={{ position: "absolute", inset: 0, opacity: oTarjeta }}>
        <Persona x={170} y={540} nombre="Ana" size={118} color={C.violeta} at={T.ana - 0.05} />
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${tramo(t, T.ana - 0.05, -110, 0)}px)` }}>
          <Tarjeta x={330} y={545} w={672} h={180} borde={t > T.pc - 0.1 && t < T.ana ? C.cian : undefined}>
            <div style={{ position: "absolute", top: 26, left: 28, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>
              <Chip color={C.cian} />
              <span style={{ opacity: 1 - ease(t, T.ana - 0.05, 0.2) }}>tu gráfica</span>
              <span style={{ position: "absolute", left: 56, opacity: ease(t, T.ana - 0.05, 0.2) }}>la gráfica de Ana</span>
            </div>
            <div style={{ position: "absolute", left: 28, bottom: 26, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gris }}>memoria de vídeo</div>
            <div style={{ position: "absolute", right: 30, bottom: 18, fontFamily: MONO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: C.cian }}>
              <span style={{ opacity: 1 - ease(t, T.n16 - 0.05, 0.2) }}>?? GB</span>
              <span style={{ position: "absolute", right: 0, opacity: ease(t, T.n16 - 0.05, 0.2) }}>16 GB</span>
            </div>
          </Tarjeta>
        </div>
      </div>

      {/* hueco del modelo, antes de saber cuál */}
      <div style={{ position: "absolute", left: RX, top: ROW1 - 60, width: RW, height: 170, opacity: hueco * 0.9, boxSizing: "border-box", border: `4px dashed ${C.linea}`, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 56, color: C.gris }}>
        <span style={{ opacity: 1 - ease(t, T.famoso - 0.15, 0.2) }}>¿qué modelo?</span>
      </div>
      <Texto x={RX + 40} y={ROW1 + 25} size={48} color={C.naranja} at={T.famoso - 0.05} out={T.qwen - 0.05}>
        el famoso
      </Texto>
      <Sello x={RX + 330} y={ROW1 + 25} tipo="mal" size={58} at={T.no1 - 0.05} out={T.qwen - 0.05} />

      {/* raya de los 16 GB */}
      <div style={{ position: "absolute", left: LIMITE - 2, top: ROW1 - 70, width: 0, height: ROW2 + BAR_H + 20 - (ROW1 - 70), borderLeft: `4px dashed ${C.cian}`, opacity: limiteVisible * (t > T.qwen ? 1 : 0) }} />
      <Texto x={LIMITE} y={ROW1 - 92} size={32} tipo="dato" color={C.cian} ancla="centro" at={T.qwen}>
        16 GB
      </Texto>

      {/* fila 1: Qwen4, el famoso */}
      <div style={{ position: "absolute", inset: 0, opacity: oQwen }}>
        <Texto x={RX} y={ROW1 - 28} size={38} color={C.naranja} at={T.qwen - 0.05}>
          Qwen4 · 4 bits
        </Texto>
        <Texto x={RX + RW} y={ROW1 - 28} size={34} tipo="dato" color={C.rojo} ancla="der" at={T.nota - 0.05}>
          nota 58,7
        </Texto>
        <Barra y={ROW1} gb={31.6} color={C.naranja} at={T.pide} dur={0.9} />
        <Texto x={RX + RW - 24} y={ROW1 + BAR_H / 2} size={34} tipo="dato" color="#fff" ancla="der" at={T.n32 - 0.05}>
          31,6 GB
        </Texto>
        <Sello x={LIMITE + 250} y={ROW1 + BAR_H / 2} tipo="mal" size={58} at={T.no2 - 0.05} />
      </div>
      {/* tachado del famoso en el resumen */}
      <div style={{ position: "absolute", left: RX - 10, top: ROW1 - 30, width: tramo(t, T.suena - 0.1, 0, 420, 0.35), height: 5, background: C.rojo, opacity: vis(t, T.suena - 0.12) }} />

      {/* fila 2: Muse Glimmer, el que elige la tabla */}
      <div style={{ position: "absolute", inset: 0, opacity: oMuse }}>
        <Texto x={RX} y={ROW2 - 28} size={38} color={C.verde} at={T.muse - 0.05}>
          Muse Glimmer 1.5 · 3 bits
        </Texto>
        <Texto x={RX + RW} y={ROW2 - 28} size={34} tipo="dato" color={C.verde} ancla="der" at={T.n69 - 0.05}>
          nota 69
        </Texto>
        <Barra y={ROW2} gb={15.6} color={C.verde} at={T.entra - 0.1} dur={0.8} />
        <Texto x={LIMITE + 30} y={ROW2 + BAR_H / 2} size={34} tipo="dato" color={C.verde} at={T.entra + 0.5}>
          15,6 GB
        </Texto>
        <Sello x={LIMITE + 250} y={ROW2 + BAR_H / 2} tipo="ok" size={58} at={T.entra + 0.55} />
      </div>
      <Paquete puntos={[[540, TY + 194], [540, ROW2 + BAR_H / 2]]} at={T.comprimido - 0.05} dur={0.6} color={C.verde} />
    </>
  );
};

// ---------- selección: salta con la voz, una sola a la vez ----------
const Selecciones: React.FC = () => (
  <>
    <Seleccion x={330} y={545} w={672} h={180} at={T.grafica - 0.1} out={T.qwen - 0.15} color={C.cian} r={26} />
    <Seleccion x={RX} y={ROW1 - 56} w={RW} h={BAR_H + 56} at={T.pide - 0.1} out={S3} color={C.ambar} />
    <Seleccion x={RX} y={ROW2 - 56} w={RW} h={BAR_H + 56} at={T.entra - 0.1} out={S4} color={C.ambar} />
    <Seleccion x={RX} y={ROW2 - 56} w={RW} h={BAR_H + 56} at={T.quepa - 0.1} out={T.cuantos - 0.1} color={C.verde} />
  </>
);

// ---------- 3. la tabla de Hugging Face ----------
const TY = 1080;
const TABLA_FILAS: { izq: string; gb: string; nota: string; cabe: boolean }[] = [
  { izq: "Muse Glimmer 1.5 · 3 bits", gb: "15,6 GB", nota: "69", cabe: true },
  { izq: "Inkling 2 Mini · 4 bits", gb: "23,0 GB", nota: "45,6", cabe: false },
  { izq: "Qwen4 · 4 bits", gb: "31,6 GB", nota: "58,7", cabe: false },
];
const Tabla: React.FC = () => {
  const { t } = useT();
  const lista = t > T.lista - 0.05;
  return (
    <Capa at={T.hugging - 0.1} out={S5}>
      <Tarjeta x={RX} y={TY} w={RW} h={410} borde={lista ? C.ambar : undefined}>
        <div style={{ position: "absolute", top: 24, left: 28, right: 28, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>
          <Logo src="modelopc/huggingface.svg" size={44} />
          la tabla de Hugging Face
          <span style={{ marginLeft: "auto", color: C.ambar, fontSize: 38, opacity: ease(t, T.lista - 0.05, 0.2) }}>lista corta</span>
        </div>
      </Tarjeta>
      {/* filtro */}
      <div style={{ position: "absolute", left: RX + 30, top: TY + 92, display: "flex", gap: 14, alignItems: "center", opacity: vis(t, T.memoria - 0.1) }}>
        <div style={{ fontFamily: HAND, fontSize: 36, color: C.gris }}>te cabe en</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.cian, border: `3px solid ${C.cian}`, borderRadius: 12, padding: "4px 16px" }}>16 GB</div>
      </div>
      {TABLA_FILAS.map((f, i) => {
        const y = TY + 160 + i * 80;
        const fuera = !f.cabe ? apaga(t, T.cabe3 - 0.05, 0.75) : 1;
        return (
          <div key={f.izq} style={{ position: "absolute", inset: 0, opacity: fuera }}>
            <Fila
              x={RX + 30}
              y={y}
              w={RW - 60}
              h={68}
              at={T.tabla + 0.15 + i * 0.13}
              izq={<span style={{ fontSize: 32, color: f.cabe && t > T.cabe3 ? C.verde : C.blanco }}>{f.izq}</span>}
              der={
                <span style={{ fontSize: 32 }}>
                  <span style={{ color: f.cabe ? C.cian : C.rojo }}>{f.gb}</span>
                  <span style={{ color: C.gris }}>{"   "}</span>
                  <span style={{ color: C.blanco }}>{f.nota}</span>
                </span>
              }
            />
          </div>
        );
      })}
      <Seleccion x={RX + 30} y={TY + 160} w={RW - 60} h={68} at={T.ana2 - 0.1} out={T.comprimido + 0.4} color={C.verde} r={14} />
    </Capa>
  );
};

// ---------- 4. el pero ----------
const Pero: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={T.eso - 0.05} out={S5}>
      <Tarjeta x={RX + 30} y={TY + 245} w={RW - 60} h={150} borde={C.ambar}>
        <div style={{ position: "absolute", top: 22, left: 28, fontFamily: HAND, fontSize: 44, lineHeight: 1, color: C.ambar }}>
          ojo: versión <span style={{ fontFamily: MONO, fontWeight: 700 }}>0.1</span>
        </div>
        <div style={{ position: "absolute", bottom: 24, left: 28, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.blanco, opacity: ease(t, T.dos - 0.05, 0.2) }}>
          2 pruebas: DeepSWE + Terminal-Bench
        </div>
      </Tarjeta>
    </Capa>
  );
};

// ---------- 5. resumen y CTA ----------
const Resumen: React.FC = () => (
  <Capa at={S5} out={END + 1}>
    <Escribe
      y={1110}
      size={60}
      lineas={[
        [p("el", A("el", 3)), p("más", A("más", 1)), p("listo", A("listo", 1), C.verde), p("que", A("que", 3)), p("te", A("te", 3)), p("quepa", T.quepa, C.verde)],
        [p("no", A("no", 2), C.gris), p("el", A("el", 4), C.gris), p("que", A("que", 4), C.gris), p("más", A("más", 2), C.gris), p("suena", T.suena, C.naranja)],
      ]}
    />
    <Escribe y={1310} size={58} lineas={[[p("¿Cuántos", T.cuantos), p("GB", A("gigas", 2), C.cian), p("tiene", A("tiene", 2)), p("tu", A("tu", 3)), p("gráfica?", A("gráfica", 1), C.cian)]]} />
    <Texto x={540} y={1440} size={40} color={C.gris} ancla="centro" at={T.leo - 0.05}>
      te leo en comentarios
    </Texto>
  </Capa>
);

export const ModeloPcReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Base />
      <Tabla />
      <Pero />
      <Resumen />
      <Selecciones />
      <Marca />
      <Audio src={staticFile("mix/modelopc.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta torcida + pregunta a rotulador + el esquema (la regla de 16 GB, el famoso no cabe, el listo sí)
export const ModeloPcPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={250}>la tabla de Hugging Face</EtiquetaPapel>
      <Escribe y={400} size={104} lineas={[[...fijo("¿Qué"), ...fijo("modelo", C.violeta)]]} />
      <Escribe y={530} size={104} lineas={[[...fijo("te cabe en tu"), ...fijo("PC?", C.cian)]]} />
      <div style={{ position: "absolute", left: LIMITE - 2, top: 760, height: 360, borderLeft: `4px dashed ${C.cian}` }} />
      <div style={{ position: "absolute", left: LIMITE, top: 735, transform: "translate(-50%, -50%)", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.cian }}>16 GB</div>
      <div style={{ position: "absolute", left: RX, top: 800, fontFamily: HAND, fontSize: 44, color: C.naranja }}>el famoso</div>
      <div style={{ position: "absolute", left: RX, top: 870, width: RW, height: 64, borderRadius: 12, background: C.hueco, border: `2px solid ${C.linea}`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 60, width: GB(16), background: C.naranja, borderRadius: "12px 0 0 12px" }} />
        <div style={{ position: "absolute", left: GB(16), top: 0, height: 60, width: GB(15.6), background: C.rojo, borderRadius: "0 12px 12px 0" }} />
      </div>
      <div style={{ position: "absolute", left: RX, top: 975, fontFamily: HAND, fontSize: 44, color: C.verde }}>el que te cabe</div>
      <div style={{ position: "absolute", left: RX, top: 1045, width: RW, height: 64, borderRadius: 12, background: C.hueco, border: `2px solid ${C.linea}`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 60, width: GB(15.6), background: C.verde, borderRadius: "12px 0 0 12px" }} />
      </div>
      <Sello x={LIMITE + 250} y={902} tipo="mal" size={66} />
      <Sello x={LIMITE + 250} y={1077} tipo="ok" size={66} />
    </Fondo>
  );
};
