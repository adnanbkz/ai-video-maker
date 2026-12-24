// Reel "¿Por qué ChatGPT olvida lo que le dijiste hace una hora?" (2026-12-24), estilo kodekloud. Tema: la ventana de
// contexto. Fuente de la idea: reel IG DdrJZ3kMZG1 (solo como fuente; guion propio). Datos: "Lost in the Middle"
// (Liu et al., Stanford/UC Berkeley/Samaya AI, 2023, TACL 2024). Voz IA Emilio, tranquila, a 1,08×.
// Un solo dibujo que crece: el chat de Lucía preparando la Nochebuena. El aviso de la alergia queda en medio,
// la IA lo pasa por alto (langostinos), se ve la ventana de contexto, la atención en U, y el truco: lo importante al final.
// Colores: violeta = Lucía y su aviso · cian = la IA lee / atención · rojo = fallo · verde = arreglado · ámbar = el pero.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fondo, HAND, MONO, Marca, Palabra, Paquete, Persona, SANS, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;

const T = {
  hace: A("hace"),
  en: A("en"),
  chat: A("chat"),
  lucia: A("lucía"),
  horas: A("horas"),
  preparando: A("preparando"),
  noche: A("noche|nochebuena"),
  chatgpt2: A("chatgpt", 1),
  padre: A("padre"),
  marisco: A("marisco"),
  langostinos: A("langostinos"),
  ia: A("ia"),
  memoria: A("memoria"),
  cada: A("cada"),
  relee: A("relee"),
  ventana: A("ventana"),
  una2: A("una", 1),
  grande: A("grande"),
  pues: A("pues"),
  estudio: A("estudio"),
  medio: A("medio"),
  alergia: A("alergia"),
  truco: A("truco"),
  importante: A("importante"),
  final: A("final"),
  mensaje2: A("mensaje", 1),
  alarga: A("alarga"),
  resumen: A("resumen"),
  abre: A("abre"),
  pero: A("pero"),
  resumas: A("resumas"),
  mandaselo: A("mándaselo"),
  horas2: A("horas", 1),
  mismo2: A("mismo", 1),
  sigueme: A("sígueme"),
};
const END = DURATION;

const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const apaga = (t: number, t0: number, hasta = 0.6) => 1 - hasta * ease(t, t0, 0.3);

// ---------- geometría del chat ----------
const CX = 78;
const CW = 760;
const CY = 420; // arriba de la tarjeta cuando ya está Lucía
const CY0 = 690; // antes de Lucía, debajo de la pregunta
const HEAD = 100;
const SLOT = 74;
const ROW_H = 60;
const COLX = 866; // columna derecha: memoria y atención
const COLW = 136;

type Msg = { txt: string; de: "lucia" | "ia"; at: number };
const KEY = 3;
const LANG = 8;
const MSGS: Msg[] = [
  { txt: "menú de Nochebuena para 8", de: "lucia", at: T.preparando },
  { txt: "¡Vamos! ¿Qué entrantes?", de: "ia", at: T.noche + 0.15 },
  { txt: "algo fácil y barato", de: "lucia", at: T.chatgpt2 },
  { txt: "mi padre es alérgico al marisco", de: "lucia", at: T.padre - 0.05 },
  { txt: "Apuntado.", de: "ia", at: T.marisco + 0.45 },
  { txt: "¿y de segundo?", de: "lucia", at: T.marisco + 0.6 },
  { txt: "cordero al horno", de: "ia", at: T.marisco + 0.75 },
  { txt: "¿y el entrante?", de: "lucia", at: T.marisco + 0.9 },
  { txt: "langostinos al ajillo", de: "ia", at: T.langostinos - 0.05 },
];
// filas que entran en el resumen (el resto "se pierde")
const EN_RESUMEN = new Set([0, KEY]);

// atención según la posición en la ventana: alta al principio y al final, baja en medio (curva en U)
const atencion = (s: number) => 0.25 + 0.75 * ((s - 4) / 4) ** 2;

const useTiempo = (fijo?: number) => {
  const { t } = useT();
  return fijo ?? t;
};

const slotY = (s: number) => CY + HEAD + s * SLOT;

// slot actual de cada fila: con el truco el aviso baja al final y las de debajo suben
const slotDe = (t: number, i: number) => {
  const k = tramo(t, T.final - 0.1, 0, 1, 0.55);
  if (i === KEY) return KEY + 5 * k;
  if (i > KEY) return i - k;
  return i;
};

const alturaChat = (t: number) => HEAD + MSGS.reduce((s, m) => s + ease(t, m.at - 0.05, 0.25) * SLOT, 0) + 22 * ease(t, MSGS[0].at - 0.05, 0.25);

// ---------- el chat de Lucía ----------
const Chat: React.FC<{ fijo?: number }> = ({ fijo }) => {
  const t = useTiempo(fijo);
  const y = tramo(t, T.lucia - 0.1, CY0, CY);
  const dy = y - CY;
  const h = alturaChat(t);
  const lucia = vis(t, T.lucia - 0.05);
  const pierde = (i: number) => (EN_RESUMEN.has(i) ? 1 : t < T.mandaselo - 0.1 ? apaga(t, T.resumas - 0.05, 0.62) : 1 - 0.62 + 0.62 * ease(t, T.mandaselo - 0.1, 0.3));
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${dy}px)` }}>
      <Tarjeta x={CX} y={CY} w={CW} h={h} />
      {/* cabecera: logo de ChatGPT, Lucía y las 2 horas */}
      <div style={{ position: "absolute", left: CX + 26, top: CY + 22, height: 56, display: "flex", alignItems: "center", gap: 14 }}>
        <Img src={staticFile("ventana/openai.svg")} style={{ width: 44, height: 44, filter: "invert(92%)" }} />
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.blanco }}>ChatGPT</span>
      </div>
      <div style={{ position: "absolute", left: CX + 300, top: CY + 16, opacity: lucia }}>
        <Persona x={0} y={0} size={60} color={C.violeta} />
      </div>
      <div style={{ position: "absolute", left: CX + 340, top: CY + 30, fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.violeta, opacity: lucia }}>Lucía</div>
      <div style={{ position: "absolute", right: 1080 - (CX + CW) + 28, top: CY + 30, fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.blanco, opacity: vis(t, T.horas - 0.05) }}>
        2 h
      </div>
      <div style={{ position: "absolute", left: CX + 2, top: CY + HEAD - 12, width: CW - 4, height: 2, background: C.linea, opacity: lucia }} />
      {MSGS.map((m, i) => {
        const s = slotDe(t, i);
        const top = slotY(s);
        const esKey = i === KEY;
        const esLang = i === LANG;
        let o = vis(t, m.at - 0.03) * pierde(i);
        let color = m.de === "lucia" ? C.blanco : "#C9C9C9";
        if (esKey) {
          color = t > T.mensaje2 - 0.05 ? C.verde : C.violeta;
          if (t < T.importante - 0.1) o *= apaga(t, T.alergia - 0.05, 0.65);
          else o *= 1 - 0.65 * (1 - ease(t, T.importante - 0.1, 0.3));
        }
        if (esLang) color = C.rojo;
        const derecha = m.de === "lucia";
        return (
          <div key={i} style={{ position: "absolute", left: CX + 22, width: CW - 44, top, height: ROW_H, display: "flex", alignItems: "center", justifyContent: derecha ? "flex-end" : "flex-start", gap: 18, opacity: o }}>
            <div style={{ height: ROW_H, boxSizing: "border-box", padding: "0 22px", borderRadius: 14, display: "flex", alignItems: "center", background: derecha ? C.fila : C.caja2, fontFamily: SANS, fontWeight: 500, fontSize: 32, color, whiteSpace: "nowrap" }}>{m.txt}</div>
            {esLang ? <div style={{ position: "relative", width: 52, height: 52 }}><Sello x={26} y={26} tipo="mal" size={52} at={T.langostinos + 0.5} /></div> : null}
          </div>
        );
      })}
      {/* la IA relee todo desde cero: una línea que barre la conversación entera, dos veces */}
      {[T.cada - 0.05, T.relee + 0.15].map((a, k) => {
        const yy = slotY(-0.15) + (slotY(8) + ROW_H + 10 - slotY(-0.15)) * ease(t, a, 0.75, undefined);
        return <div key={k} style={{ position: "absolute", left: CX + 10, top: yy, width: CW - 20, height: 4, borderRadius: 2, background: C.cian, opacity: vis(t, a, a + 0.75) }} />;
      })}
      {/* atención por fila (curva en U) */}
      <div style={{ position: "absolute", left: COLX, top: CY + 30, width: COLW, textAlign: "center", fontFamily: HAND, fontSize: 32, lineHeight: 1, color: C.cian, opacity: vis(t, T.medio - 0.1) }}>atención</div>
      {MSGS.map((m, i) => {
        const s = slotDe(t, i);
        const v = atencion(s) * ease(t, T.medio - 0.1 + i * 0.06, 0.5);
        let color = C.cian;
        if (i === KEY && t > T.alergia - 0.05) color = t > T.mensaje2 - 0.05 ? C.verde : C.rojo;
        const n = 8;
        const llenos = Math.round(v * n);
        return (
          <div key={i} style={{ position: "absolute", left: COLX, top: slotY(s) + 14, width: COLW, height: 32, display: "flex", gap: 4, opacity: vis(t, T.medio - 0.1 + i * 0.06) }}>
            {Array.from({ length: n }, (_, k) => (
              <div key={k} style={{ flex: 1, borderRadius: 4, background: k < llenos ? color : C.linea }} />
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---------- memoria: no hay ----------
const Memoria: React.FC = () => {
  const { t } = useT();
  const o = vis(t, T.memoria - 0.1, T.cada - 0.1);
  return (
    <div style={{ position: "absolute", left: COLX, top: CY + 120, width: COLW, opacity: o }}>
      <div style={{ width: COLW, height: COLW, boxSizing: "border-box", border: `4px dashed ${C.gris}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 72, color: C.gris }}>?</div>
      <div style={{ marginTop: 12, textAlign: "center", fontFamily: HAND, fontSize: 32, color: C.gris }}>memoria</div>
    </div>
  );
};

// ---------- debajo del chat: ventana, más grande, el estudio ----------
const BY = 1250;
const Debajo: React.FC = () => {
  const { t } = useT();
  const hChat = alturaChat(t);
  const ext = CY + hChat + 18;
  return (
    <>
      <Texto x={CX + CW / 2} y={BY + 40} size={56} color={C.cian} ancla="centro" at={T.ventana - 0.05} out={T.una2 - 0.1}>
        ventana de contexto
      </Texto>
      {/* ¿una más grande? la tarjeta se alarga… y no sirve */}
      <div style={{ position: "absolute", left: CX, top: ext, width: CW, height: tramo(t, T.grande - 0.1, 0, 120, 0.45), boxSizing: "border-box", border: `4px dashed ${C.linea}`, borderRadius: 18, overflow: "hidden", opacity: vis(t, T.grande - 0.1, T.estudio - 0.15), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.gris, whiteSpace: "nowrap" }}>
        hasta 1.000.000 de tokens
      </div>
      <Sello x={COLX + COLW / 2} y={ext + 60} tipo="mal" size={64} at={T.pues + 0.1} out={T.estudio - 0.15} />
      <Texto x={CX + CW / 2} y={BY + 40} size={34} tipo="dato" color={C.gris} ancla="centro" at={T.estudio - 0.05} out={T.truco - 0.1}>
        Lost in the Middle · Stanford, 2023
      </Texto>
      <Texto x={CX + CW / 2} y={BY + 40} size={52} color={C.verde} ancla="centro" at={T.importante} out={T.alarga - 0.1}>
        lo importante, al final
      </Texto>
    </>
  );
};

// ---------- chat nuevo con el resumen, y el pero ----------
const NW = 560;
const Nuevo: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Paquete puntos={[[CX + 200, CY + alturaChat(t) - 10], [CX + 200, BY + 40]]} at={T.resumen - 0.05} dur={0.6} color={C.verde} texto="resumen" />
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, T.abre - 0.05, T.mandaselo - 0.1) }}>
        <Tarjeta x={CX} y={BY} w={NW} h={250}>
          <div style={{ position: "absolute", top: 22, left: 26, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco }}>chat nuevo</div>
        </Tarjeta>
        <div style={{ position: "absolute", left: CX + 22, top: BY + 82, width: NW - 44, height: ROW_H, boxSizing: "border-box", padding: "0 20px", borderRadius: 14, background: C.fila, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.blanco, opacity: ease(t, T.abre + 0.1, 0.2) }}>
          Nochebuena para 8
        </div>
        <div style={{ position: "absolute", left: CX + 22, top: BY + 82 + 74, width: NW - 44, height: ROW_H, boxSizing: "border-box", padding: "0 20px", borderRadius: 14, background: C.fila, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.verde, opacity: ease(t, T.abre + 0.25, 0.2) }}>
          padre: nada de marisco
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, T.pero - 0.05, T.mandaselo - 0.1) }}>
        <Tarjeta x={CX + NW + 24} y={BY} w={CW + COLW + 28 - NW - 24 + 0} h={250} borde={C.ambar}>
          <div style={{ position: "absolute", top: 26, left: 24, right: 20, fontFamily: HAND, fontSize: 40, lineHeight: 1.2, color: C.ambar }}>
            lo que no
            <br />
            resumas,
            <br />
            <span style={{ opacity: ease(t, T.resumas + 0.5, 0.2) }}>se pierde</span>
          </div>
        </Tarjeta>
      </div>
    </>
  );
};

// ---------- pregunta ----------
const Pregunta: React.FC = () => {
  const { t } = useT();
  const s = tramo(t, T.lucia - 0.1, 1, 0.62);
  const y = tramo(t, T.lucia - 0.1, 250, 178);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(0, ${y - 250}px) scale(${s})`, transformOrigin: "540px 250px" }}>
        <Escribe
          y={250}
          size={74}
          lineas={[
            [p("¿Por", -1), p("qué", -1), p("ChatGPT", -1, C.cian), p("olvida", -1)],
            [p("lo", A("lo")), p("que", A("que")), p("le", A("le")), p("dijiste", A("dijiste"))],
            [p("hace", T.hace, C.violeta), p("una", A("una"), C.violeta), p("hora?", A("hora"), C.violeta)],
          ]}
        />
      </div>
      <Texto x={540} y={600} size={54} color={C.ambar} ancla="centro" at={T.en - 0.05} out={T.lucia - 0.1}>
        en el mismo chat
      </Texto>
    </>
  );
};

// ---------- resumen final y CTA ----------
const Cta: React.FC = () => (
  <Escribe
    y={1262}
    size={56}
    lineas={[
      [p("Mándaselo", T.mandaselo), p("a", A("a", 1)), p("quien", A("quien")), p("lleve", A("lleve"))],
      [p("horas", T.horas2, C.violeta), p("en", A("en", 1)), p("el", A("el", 3)), p("mismo", T.mismo2), p("chat", A("chat", 2))],
    ]}
  />
);

// ---------- selección: una sola a la vez, salta con la voz ----------
const Selecciones: React.FC = () => {
  const { t } = useT();
  const keyY = slotY(slotDe(t, KEY));
  const rowSel = (y: number) => ({ x: CX + 14, y, w: CW - 28, h: ROW_H });
  return (
    <>
      <Seleccion x={CX} y={CY0} w={CW} h={HEAD} at={T.chat - 0.1} out={T.lucia - 0.15} color={C.ambar} r={24} />
      <Seleccion {...rowSel(slotY(KEY))} at={T.padre - 0.1} out={T.marisco + 0.4} color={C.violeta} r={16} />
      <Seleccion {...rowSel(slotY(LANG))} at={T.langostinos - 0.1} out={T.ia - 0.1} color={C.rojo} r={16} />
      <Seleccion x={COLX} y={CY + 120} w={COLW} h={COLW} at={T.memoria - 0.1} out={T.cada - 0.15} color={C.ambar} r={20} />
      <Seleccion x={CX} y={CY} w={CW} h={alturaChat(t)} at={T.ventana - 0.1} out={T.una2 - 0.15} color={C.cian} r={26} />
      <Seleccion x={COLX - 6} y={slotY(0)} w={COLW + 12} h={slotY(8) + ROW_H - slotY(0)} at={T.medio - 0.1} out={T.alergia - 0.15} color={C.cian} r={18} />
      <Seleccion {...rowSel(slotY(KEY))} at={T.alergia - 0.1} out={T.importante - 0.12} color={C.rojo} r={16} />
      <Seleccion {...rowSel(keyY)} at={T.importante - 0.05} out={T.alarga - 0.1} color={C.verde} r={16} />
      <Seleccion x={CX} y={BY} w={NW} h={250} at={T.abre - 0.05} out={T.pero - 0.1} color={C.verde} r={24} />
    </>
  );
};

export const VentanaReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Pregunta />
      <Chat />
      <Memoria />
      <Debajo />
      <Nuevo />
      <Cta />
      <Selecciones />
      <Marca />
      <Audio src={staticFile("mix/ventana.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta torcida + pregunta a rotulador + el chat con el aviso perdido en medio y la atención en U
export const VentanaPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={190}>la ventana de contexto</EtiquetaPapel>
      <Escribe y={330} size={100} lineas={[[...fijo("¿Por qué"), ...fijo("ChatGPT", C.cian)], [...fijo("se"), ...fijo("olvida?", C.rojo)]]} />
      <div style={{ position: "absolute", inset: 0, transform: "translateY(240px)" }}>
        <Chat fijo={T.alergia + 0.5} />
      </div>
    </Fondo>
  );
};
