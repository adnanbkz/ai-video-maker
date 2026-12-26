// Reel "Google Flow no tiene API: tu propio MCP" (2026-12-26), estilo kodekloud. Fuente de la noticia: post en X de
// @ladprofit (26-12-2026, vídeo de 15 s) que conecta Claude Code con Google Flow con un navegador oculto. Guion propio.
// Voz IA Emilio, tranquila, 1,05× y pausas a 0,16 s.
// Un solo dibujo que crece de arriba abajo: Ana y Claude Code → (MCP) → navegador invisible con Google Flow → 4 fotos.
// Colores: violeta = Ana y su cuenta · cian = Claude y el MCP · ámbar = lo que falta / el pero · rojo = falla · verde = funciona.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fondo, Flecha, HAND, MONO, Marca, Palabra, Paquete, Persona, SANS, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;
const END = DURATION;

const T = {
  api: A("api"),
  alguien: A("alguien"),
  ana: A("ana"),
  google2: A("google", 1),
  cuatro: A("cuatro"),
  normal: A("normal"),
  claude: A("claude"),
  pero: A("pero"),
  no2: A("no", 1),
  api2: A("api", 1),
  pagas: A("pagas"),
  otra: A("otra"),
  truco: A("truco"),
  mcp: A("mcp"),
  tres: A("tres"),
  comprobar: A("comprobar"),
  escribir: A("escribir"),
  descargar: A("descargar"),
  debajo: A("debajo"),
  playwright: A("playwright"),
  invisible: A("invisible"),
  cuenta: A("cuenta"),
  claude3: A("claude", 2),
  demo: A("demo"),
  cuatro2: A("cuatro", 1),
  n54: A("54|cincuenta"),
  sin: A("sin"),
  creditos: A("creditos"),
  pero2: A("pero", 1),
  oficial: A("oficial"),
  imita: A("imita"),
  detecte: A("detecte"),
  bloquear: A("bloquear"),
  si3: A("si", 1),
  amigo: A("amigo"),
  mandaselo: A("mandaselo"),
  sigueme: A("sigueme"),
};

const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });

// ---------- geometría (de arriba abajo) ----------
const X0 = 78;
const X1 = 1002;
const CXM = 540; // eje de las flechas
const FILA_Y = 500; // Ana + Claude Code
const FILA_H = 104;
const CC_X = 268;
const MCP_Y = 656;
const MCP_H = 320;
const ROW_H = 62;
const rowY = (i: number) => MCP_Y + 86 + i * 76;
const NAV_Y = 1028; // navegador invisible
const NAV_H = 192;
const FLOW_Y = NAV_Y + 22;
const FLOW_H = 148;
const RES_Y = 1270;
const RES_H = 270;

// ---------- pregunta, el pero y el CTA (zona de arriba) ----------
const Arriba: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Escribe
        y={262}
        size={72}
        out={T.pero2 - 0.15}
        lineas={[[p("Google", -1), p("Flow", -1, C.cian), p("no", A("no")), p("tiene", A("tiene")), p("API", T.api, C.ambar)]]}
      />
      <Texto x={540} y={410} size={50} color={C.ambar} ancla="centro" at={T.alguien - 0.05} out={T.pero2 - 0.15}>
        así que se la han fabricado
      </Texto>
      {/* el pero: tarjeta ámbar arriba, sin borrar lo verde */}
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, T.pero2 - 0.05, T.si3 - 0.1) }}>
        <Tarjeta x={X0} y={236} w={X1 - X0} h={236} borde={C.ambar}>
          <div style={{ position: "absolute", top: 22, left: 30, fontFamily: HAND, fontSize: 50, lineHeight: 1, color: C.ambar }}>ojo: no es oficial</div>
        </Tarjeta>
        <div style={{ position: "absolute", left: X0 + 30, top: 318, fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanco, opacity: ease(t, T.imita - 0.05, 0.2) }}>imita un ratón humano</div>
        <div style={{ position: "absolute", left: X0 + 30, top: 372, fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.gris, opacity: ease(t, T.detecte - 0.4, 0.2) }}>para que Google no lo detecte</div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, T.bloquear - 0.05, T.si3 - 0.1) }}>
        <Sello x={X1 - 72} y={300} tipo="mal" size={64} />
        <Texto x={X1 - 116} y={300} size={36} tipo="dato" color={C.rojo} ancla="der">
          cuenta bloqueada
        </Texto>
      </div>
      {/* CTA a rotulador: responde a "¿a quién se lo mando?" */}
      <Escribe
        y={262}
        size={64}
        lineas={[
          [p("Mándaselo", T.si3), p("a", T.si3 + 0.15), p("quien", A("tienes")), p("pague", A("paga", 1))],
          [p("Google", A("google", 4), C.violeta), p("AI", A("ai", 1), C.violeta), p("Pro", A("pro", 1), C.violeta)],
        ]}
      />
    </>
  );
};

// ---------- Ana y Claude Code ----------
const Arranque: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Persona x={160} y={FILA_Y - 6} size={78} nombre="Ana" color={C.violeta} at={T.ana - 0.05} />
      <Tarjeta x={CC_X} y={FILA_Y} w={X1 - CC_X} h={FILA_H} at={T.claude - 0.1}>
        <div style={{ position: "absolute", left: 28, top: 0, height: FILA_H, display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.cian }}>&gt;_</span>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.blanco }}>Claude Code</span>
        </div>
        <div style={{ position: "absolute", right: 28, top: 0, height: FILA_H, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.gris, opacity: ease(t, T.claude + 0.2, 0.2) }}>
          "4 fotos de producto"
        </div>
      </Tarjeta>
    </>
  );
};

// ---------- el intento fácil: sin API, y la API de Gemini cuesta otra vez ----------
const Intento: React.FC = () => {
  const { t } = useT();
  const fin = T.api2 - 0.1;
  return (
    <>
      <Flecha de={[CXM, FILA_Y + FILA_H + 8]} a={[CXM, FLOW_Y - 12]} at={T.claude + 0.25} out={fin} color={t > T.no2 - 0.05 ? C.rojo : C.flecha} />
      <Sello x={CXM} y={(FILA_Y + FILA_H + FLOW_Y) / 2} tipo="mal" size={72} at={T.no2} out={fin} />
      <Texto x={CXM + 60} y={(FILA_Y + FILA_H + FLOW_Y) / 2} size={40} color={C.rojo} at={T.no2 + 0.1} out={fin}>
        no puede entrar
      </Texto>
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, T.api2 - 0.05, T.truco - 0.1) }}>
        <Tarjeta x={X0} y={MCP_Y} w={X1 - X0} h={250} titulo="API de Gemini" />
        <div style={{ position: "absolute", left: X0 + 26, top: MCP_Y + 90, width: X1 - X0 - 52, height: ROW_H, boxSizing: "border-box", borderRadius: 12, background: C.fila, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanco }}>
          <span>cada imagen</span>
          <span style={{ color: C.rojo, opacity: ease(t, T.pagas - 0.05, 0.2) }}>se paga aparte</span>
        </div>
        <div style={{ position: "absolute", left: X0 + 26, top: MCP_Y + 170, fontFamily: HAND, fontSize: 40, color: C.violeta, opacity: ease(t, T.otra - 0.1, 0.2) }}>
          …y Ana ya paga Google AI Pro
        </div>
      </div>
    </>
  );
};

// ---------- el truco: el MCP con tres herramientas ----------
const HERR = [
  { f: "comprobar_sesion()", d: "¿sigue abierta?", at: () => T.comprobar },
  { f: "escribir_prompt()", d: "el texto", at: () => T.escribir },
  { f: "descargar()", d: "las imágenes", at: () => T.descargar },
];
const verde = (t: number) => t > T.creditos - 0.05;

const Mcp: React.FC = () => {
  const { t } = useT();
  const o = vis(t, T.mcp - 0.1);
  const dim = t > T.pero2 && t < T.si3 - 0.1 ? 0.45 * ease(t, T.pero2, 0.3) : t >= T.si3 - 0.1 ? 0.45 * (1 - ease(t, T.si3 - 0.1, 0.3)) : 0;
  const ok = verde(t);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o * (1 - dim) }}>
      <Flecha de={[CXM, FILA_Y + FILA_H + 6]} a={[CXM, MCP_Y - 10]} at={T.mcp} color={ok ? C.verde : C.flecha} />
      <Tarjeta x={X0} y={MCP_Y} w={X1 - X0} h={MCP_H} borde={ok ? C.verde : undefined}>
        <div style={{ position: "absolute", top: 20, left: 28, fontFamily: HAND, fontSize: 44, lineHeight: 1, color: C.cian }}>MCP</div>
        <div style={{ position: "absolute", top: 26, right: 28, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.gris, opacity: ease(t, T.tres - 0.05, 0.2) }}>tu servidor · 3 herramientas</div>
      </Tarjeta>
      {HERR.map((h, i) => {
        const at = h.at();
        const entra = T.tres + 0.12 * i;
        const activa = t > at - 0.1;
        return (
          <div key={i} style={{ position: "absolute", left: X0 + 24, top: rowY(i), width: X1 - X0 - 48, height: ROW_H, boxSizing: "border-box", borderRadius: 12, background: C.fila, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 36, opacity: vis(t, entra) }}>
            <span style={{ color: activa ? (ok ? C.verde : C.cian) : C.gris }}>{h.f}</span>
            <span style={{ color: C.gris, fontSize: 32, opacity: ease(t, at + 0.1, 0.2) }}>{h.d}</span>
          </div>
        );
      })}
      {/* MCP → navegador */}
      <Flecha de={[CXM, MCP_Y + MCP_H + 6]} a={[CXM, NAV_Y - 10]} at={T.playwright - 0.1} color={ok ? C.verde : C.flecha} />
      <Texto x={CXM - 30} y={(MCP_Y + MCP_H + NAV_Y) / 2} size={34} tipo="dato" color={C.ambar} ancla="der" at={T.playwright - 0.05}>
        Playwright
      </Texto>
    </div>
  );
};

// ---------- Google Flow (empieza grande en el centro) y el navegador invisible ----------
const Flow: React.FC = () => {
  const { t } = useT();
  const y = tramo(t, T.ana - 0.1, 760, FLOW_Y);
  const ok = verde(t);
  const dim = t > T.pero2 && t < T.si3 - 0.1 ? 0.45 * ease(t, T.pero2, 0.3) : t >= T.si3 - 0.1 ? 0.45 * (1 - ease(t, T.si3 - 0.1, 0.3)) : 0;
  const huecoO = vis(t, T.api - 0.05, T.ana - 0.1);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - dim }}>
      {/* navegador invisible: recuadro discontinuo que envuelve Flow */}
      <div style={{ position: "absolute", left: X0, top: NAV_Y, width: X1 - X0, height: NAV_H, boxSizing: "border-box", border: `4px dashed ${ok ? C.verde : C.gris}`, borderRadius: 22, opacity: vis(t, T.invisible - 0.1) }} />
      <div style={{ position: "absolute", right: 1080 - X1 + 24, top: NAV_Y - 22, padding: "0 12px", background: C.fondo, fontFamily: HAND, fontSize: 34, lineHeight: "44px", color: ok ? C.verde : C.gris, opacity: vis(t, T.invisible - 0.05) }}>
        navegador invisible
      </div>
      <Tarjeta x={X0 + 22} y={y} w={X1 - X0 - 44} h={FLOW_H} borde={ok ? C.verde : undefined}>
        <div style={{ position: "absolute", left: 26, top: 22, display: "flex", alignItems: "baseline", gap: 12, fontFamily: SANS, fontSize: 44, lineHeight: 1 }}>
          <span style={{ color: C.gris, fontWeight: 500 }}>Google</span>
          <span style={{ color: C.blanco, fontWeight: 700 }}>Flow</span>
        </div>
        <div style={{ position: "absolute", right: 26, top: 30, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gris }}>Nano Banana · Veo · Omni</div>
        <div style={{ position: "absolute", left: 22, right: 22, top: 84, height: 50, boxSizing: "border-box", borderRadius: 12, background: C.fila, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.gris, opacity: ease(t, T.google2 - 0.05, 0.2) }}>
          <span>cuenta</span>
          <span style={{ color: C.violeta }}>Google AI Pro</span>
        </div>
      </Tarjeta>
      {/* lo que no tiene: la API (hueco discontinuo con "?") */}
      <div style={{ position: "absolute", left: 300, top: 760 + FLOW_H + 40, width: 480, height: 120, boxSizing: "border-box", border: `4px dashed ${t > T.alguien - 0.05 ? C.ambar : C.gris}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: MONO, fontWeight: 700, fontSize: 44, color: t > T.alguien - 0.05 ? C.ambar : C.gris, opacity: huecoO }}>
        API {t > T.alguien - 0.05 ? "casera" : "?"}
      </div>
    </div>
  );
};

// ---------- el resultado: 4 fotos ----------
const NOMBRES = ["reloj", "zapatillas", "lata", "café"];
const TW = 156;
const TH = 210;
const Resultado: React.FC = () => {
  const { t } = useT();
  const ok = verde(t);
  const dim = t > T.pero2 && t < T.si3 - 0.1 ? 0.45 * ease(t, T.pero2, 0.3) : t >= T.si3 - 0.1 ? 0.45 * (1 - ease(t, T.si3 - 0.1, 0.3)) : 0;
  const gap = 16;
  const x0 = X0 + 28;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: vis(t, T.cuatro - 0.1) * (1 - dim) }}>
      <Flecha de={[CXM, NAV_Y + NAV_H + 6]} a={[CXM, RES_Y - 8]} at={T.demo} color={ok ? C.verde : C.flecha} dur={0.25} />
      <Tarjeta x={X0} y={RES_Y} w={X1 - X0} h={RES_H} borde={ok ? C.verde : undefined}>
        <div style={{ position: "absolute", left: 4 * (TW + gap) + 28, top: 26, right: 20, fontFamily: HAND, fontSize: 40, lineHeight: 1.1, color: C.blanco, opacity: 1 - ease(t, T.demo, 0.2) }}>4 fotos</div>
        <div style={{ position: "absolute", left: 4 * (TW + gap) + 28, top: 24, right: 20, fontFamily: SANS, fontWeight: 500, fontSize: 30, lineHeight: 1.15, color: C.gris, opacity: ease(t, T.demo, 0.2) }}>
          demo de
          <br />
          @ladprofit
        </div>
      </Tarjeta>
      {NOMBRES.map((n, i) => {
        const llena = ease(t, T.cuatro2 + 0.15 * i, 0.2);
        return (
          <div key={i} style={{ position: "absolute", left: x0 + i * (TW + gap), top: RES_Y + 30, width: TW, height: TH }}>
            <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: `3px dashed ${C.gris}`, borderRadius: 14, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 12, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gris, opacity: 1 - llena }}>
              <span>{n}</span>
            </div>
            <Img src={staticFile(`mcpflow/demo_${i}.png`)} style={{ position: "absolute", inset: 0, width: TW, height: TH, objectFit: "cover", borderRadius: 14, opacity: llena }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 4 * (TW + gap) + X0 + 28, top: RES_Y + 140, fontFamily: MONO, fontWeight: 700, fontSize: 64, lineHeight: 1, color: C.blanco, opacity: ease(t, T.n54 - 0.03, 0.2) }}>54 s</div>
      <div style={{ position: "absolute", left: 4 * (TW + gap) + X0 + 28, top: RES_Y + 222, fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1, color: C.verde, opacity: ease(t, T.sin - 0.03, 0.2) }}>0 créditos</div>
    </div>
  );
};

// ---------- paquetes: Claude llama y vuelve el resultado ----------
const Paquetes: React.FC = () => (
  <>
    <Paquete puntos={[[CXM, FILA_Y + FILA_H], [CXM, rowY(0) + ROW_H / 2]]} at={T.claude3 - 0.05} dur={0.6} color={C.cian} />
    <Paquete puntos={[[CXM, rowY(1) + ROW_H / 2], [CXM, FLOW_Y + FLOW_H / 2]]} at={T.claude3 + 0.75} dur={0.7} color={C.cian} texto="prompt" />
    <Paquete puntos={[[CXM, FLOW_Y + FLOW_H], [CXM, RES_Y + 20]]} at={T.demo} dur={0.55} color={C.verde} />
  </>
);

// ---------- selección: una sola, salta con la voz ----------
const Selecciones: React.FC = () => {
  const row = (i: number) => ({ x: X0 + 24, y: rowY(i), w: X1 - X0 - 48, h: ROW_H });
  return (
    <>
      <Seleccion x={300} y={760 + FLOW_H + 40} w={480} h={120} at={T.api - 0.1} out={T.ana - 0.15} color={C.ambar} />
      <Seleccion x={X0 + 44} y={FLOW_Y + 84} w={X1 - X0 - 88} h={50} at={T.google2 - 0.1} out={T.cuatro - 0.15} color={C.violeta} r={12} />
      <Seleccion x={X0} y={RES_Y} w={X1 - X0} h={RES_H} at={T.cuatro - 0.1} out={T.normal - 0.1} color={C.ambar} r={24} />
      <Seleccion x={CC_X} y={FILA_Y} w={X1 - CC_X} h={FILA_H} at={T.claude - 0.1} out={T.no2 - 0.12} color={C.cian} r={24} />
      <Seleccion x={X0} y={MCP_Y} w={X1 - X0} h={250} at={T.api2 - 0.1} out={T.truco - 0.15} color={C.rojo} r={24} />
      <Seleccion x={X0} y={MCP_Y} w={X1 - X0} h={MCP_H} at={T.mcp - 0.1} out={T.comprobar - 0.15} color={C.cian} r={24} />
      <Seleccion {...row(0)} at={T.comprobar - 0.1} out={T.escribir - 0.12} color={C.cian} r={14} />
      <Seleccion {...row(1)} at={T.escribir - 0.1} out={T.descargar - 0.12} color={C.cian} r={14} />
      <Seleccion {...row(2)} at={T.descargar - 0.1} out={T.debajo - 0.1} color={C.cian} r={14} />
      <Seleccion x={X0} y={NAV_Y} w={X1 - X0} h={NAV_H} at={T.invisible - 0.1} out={T.claude3 - 0.15} color={C.ambar} r={24} />
      <Seleccion x={X0} y={RES_Y} w={X1 - X0} h={RES_H} at={T.cuatro2 - 0.1} out={T.pero2 - 0.15} color={C.verde} r={24} />
      <Seleccion x={X0} y={236} w={X1 - X0} h={236} at={T.pero2 - 0.05} out={T.si3 - 0.15} color={C.ambar} r={24} />
    </>
  );
};

const Pizarra: React.FC = () => (
  <>
    <Arriba />
    <Arranque />
    <Intento />
    <Flow />
    <Mcp />
    <Resultado />
    <Paquetes />
    <Selecciones />
    <Marca />
  </>
);

export const McpFlowReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Pizarra />
      <Audio src={staticFile("mix/mcpflow.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta de papel + pregunta a rotulador + el esquema entero en verde.
// Se saca como still en el fotograma PORTADA_FRAME (justo antes del pero), por eso dura lo mismo que el reel.
export const PORTADA_FRAME = Math.round((T.pero2 - 0.3) * 30);
export const McpFlowPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <div style={{ position: "absolute", inset: 0, transform: "translateY(150px) scale(0.86)", transformOrigin: "540px 1100px" }}>
        <Arranque />
        <Flow />
        <Mcp />
        <Resultado />
      </div>
      <EtiquetaPapel y={170}>Google Flow sin API</EtiquetaPapel>
      <Escribe y={300} size={92} lineas={[[p("Hazle", -5), p("tu", -5), p("propio", -5)], [p("MCP", -5, C.cian), p("con", -5), p("Claude", -5, C.violeta)]]} />
      <Marca />
    </Fondo>
  );
};
