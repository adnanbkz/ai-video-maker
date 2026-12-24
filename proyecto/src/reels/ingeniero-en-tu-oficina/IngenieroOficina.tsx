// "El ingeniero que se muda a tu oficina" · estilo kodekloud · voz de Adnan (guion 1 del lote de 30)
// Un solo dibujo: Nuria pasa de su empresa a la gestoría y la barra de horas baja de 3 h a 20 min.
// Colores: violeta = Nuria, rojo = el atasco, verde = la meta y lo resuelto. En la barra, 1 segmento = 10 minutos.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const NO = A("no", 0);
const NURIA = A("nuria");
const ESTA = A("esta");
const PORTATIL = A("portatil");
const DOS = A("dos");
const MIRANDO = A("mirando");
const DESCUBRE = A("descubre");
const ATASCO = A("atasco");
const TRES = A("tres");
const COPIANDO = A("copiando");
const CAMBIA = A("cambia");
const META = A("meta");
const VEINTE = A("20|veinte");
const ENTONCES = A("entonces");
const PASOS = [A("conecta"), A("montar|monta"), A("arreglar|arregla"), A("ensena")];
const SIN = A("sin");
const ESE = A("ese");
const FWD = A("forward");
const UN = A("un", 1);
const CASA = A("casa");
const SI = A("si", 1);
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const YE = 500, HE = 116; // encargo, ya plegado
const YG = 660, HG = 462; // gestoría

export const IngenieroOficina: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // El encargo: grande y centrado al principio, luego una línea arriba
  const p = NURIA - 0.42;
  const ex = tramo(t, p, 150, L), ew = tramo(t, p, 780, W), ey = tramo(t, p, 620, YE), eh = tramo(t, p, 470, HE);
  const grande = 1 - ease(t, p, 0.25);
  const tachado = ease(t, NO, 0.3);

  // La gestoría ocupa la derecha y, cuando Nuria ya está dentro, toda la fila
  const gx = tramo(t, DESCUBRE - 0.2, 430, L), gw = L + W - gx;
  const nx = t < DESCUBRE - 0.2 ? tramo(t, ESTA, 228, 540, 0.7) : tramo(t, DESCUBRE - 0.2, 540, 190);
  const ey2 = YG + 118;
  const seg = 18 - Math.round(16 * ease(t, PASOS[3] + 0.3, 1.1));
  const barra = t < PASOS[3] ? Math.round(18 * ease(t, TRES, 0.8)) : seg;
  const resuelto = t > PASOS[3] + 1.4;
  const nuriaFuera = ease(t, SIN, 0.4) - ease(t, FWD - 0.1, 0.3);

  return (
    <Fondo>
      <Audio src={staticFile("mix/ingeniero-en-tu-oficina.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={74} out={NURIA - 0.3} lineas={[
        [pal("Le", -1), pal("pidieron", -1), pal("un", A("un", 0)), pal("chatbot", A("chatbot"), C.cian)],
        [pal("y", A("y", 0)), pal("no", NO, C.rojo), pal("lo", NO + 0.12, C.rojo), pal("programó", A("programarlo"), C.rojo)],
      ]} />
      <Escribe y={300} size={66} out={DOS - 0.24} lineas={[[pal("Se", ESTA), pal("muda", ESTA + 0.15, C.violeta), pal("a", ESTA + 0.3), pal("su", ESTA + 0.4), pal("oficina", A("gestoria"))]]} />
      <Escribe y={300} size={66} out={DESCUBRE - 0.24} lineas={[[pal("Dos", DOS), pal("días", A("dias")), pal("solo", MIRANDO - 0.12), pal("mirando", MIRANDO, C.violeta)]]} />
      <Escribe y={300} size={66} out={CAMBIA - 0.24} lineas={[[pal("El", DESCUBRE), pal("atasco", ATASCO, C.rojo), pal("era", A("es")), pal("otro", A("otro"))]]} />
      <Escribe y={300} size={66} out={ENTONCES - 0.24} lineas={[[pal("Un", CAMBIA), pal("encargo", A("encargo")), pal("→", META - 0.1, C.gris), pal("una", META - 0.1), pal("meta", META, C.verde)]]} />
      <Escribe y={300} size={66} out={ESE - 0.24} lineas={[[pal("Ahora", ENTONCES), pal("sí,", A("si", 0)), pal("manos", PASOS[0], C.cian), pal("a", PASOS[0] + 0.15, C.cian), pal("la", PASOS[0] + 0.25, C.cian), pal("obra", PASOS[0] + 0.35, C.cian)]]} />
      <Escribe y={256} size={66} out={SI - 0.24} lineas={[
        [pal("Forward", FWD, C.violeta), pal("Deployed", A("deployed"), C.violeta)],
        [pal("Engineer", A("engineer"), C.violeta)],
      ]} />
      <Escribe y={270} size={66} out={CTA - 0.24} lineas={[
        [pal("¿Conoces", A("conoces")), pal("a", A("conoces") + 0.2), pal("alguien", A("programador"))],
        [pal("que", A("que", 4)), pal("sabe", A("sabe"), C.violeta), pal("escuchar?", A("escuchar"), C.violeta)],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Encargo → meta */}
      <Tarjeta x={ex} y={ey} w={ew} h={eh} borde={t >= VEINTE ? C.verde : undefined} apagada={Math.max(0, ease(t, NURIA, 0.3) - ease(t, CAMBIA - 0.1, 0.3)) * 0.7}>
        {/* versión grande: la ventana de chat que le piden */}
        <div style={{ position: "absolute", inset: 0, opacity: grande }}>
          <div style={{ position: "absolute", left: 34, top: 30, fontFamily: HAND, fontSize: 42, lineHeight: 1, color: C.gris }}>El encargo</div>
          <div style={{ position: "absolute", left: 34, top: 112, padding: "24px 28px", borderRadius: 16, background: C.fila, fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: C.blanco }}>Hola, ¿en qué te ayudo?</div>
          <div style={{ position: "absolute", right: 34, top: 226, padding: "24px 28px", borderRadius: 16, background: C.caja2, border: `2px solid ${C.linea}`, fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: C.cian }}>Tengo una factura…</div>
          <div style={{ position: "absolute", left: 34, right: 34, bottom: 32, height: 74, borderRadius: 14, background: C.hueco, border: `2px solid ${C.linea}` }} />
        </div>
        {/* versión plegada */}
        <div style={{ position: "absolute", left: 30, right: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: (1 - grande) * (1 - ease(t, META - 0.25, 0.2)) }}>
          <span style={{ fontFamily: HAND, fontSize: 40, color: C.gris }}>Encargo</span>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.blanco, position: "relative" }}>un chatbot<span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 5, background: C.rojo }} /></span>
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: ease(t, META, 0.2) }}>
          <span style={{ fontFamily: HAND, fontSize: 40, color: C.verde }}>Meta</span>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.verde, opacity: ease(t, VEINTE, 0.2) }}>20 min al día</span>
        </div>
      </Tarjeta>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: grande }}>
        <path d="M190 1050 L890 660" stroke={C.rojo} strokeWidth={12} strokeLinecap="round" strokeDasharray={802} strokeDashoffset={802 * (1 - tachado)} opacity={tachado > 0 ? 1 : 0} />
      </svg>

      {/* Su empresa: de donde sale Nuria */}
      <Tarjeta x={L} y={YG} w={300} h={HG} at={NURIA + 0.05} out={DESCUBRE - 0.25} apagada={ease(t, ESTA + 0.6, 0.3) * 0.8}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: HAND, fontSize: 36, lineHeight: 1.1, color: C.gris }}>Empresa de IA</div>
      </Tarjeta>

      {/* La gestoría */}
      <Tarjeta x={gx} y={YG} w={gw} h={HG} at={ESTA - 0.1} borde={resuelto ? C.verde : undefined}>
        <div style={{ position: "absolute", left: 30, top: 26, fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.blanco }}>La gestoría</div>
      </Tarjeta>
      <div style={{ opacity: 1 - 0.8 * nuriaFuera }}>
        <Persona x={nx} y={ey2} nombre="Nuria" at={NURIA + 0.05} size={104} />
      </div>
      {[0, 1].map((i) => (
        <Persona key={i} x={(t < DESCUBRE - 0.2 ? 730 : tramo(t, DESCUBRE - 0.2, 730, 400)) + i * tramo(t, DESCUBRE - 0.2, 160, 140)} y={ey2} color={t > SIN ? C.verde : C.gris} at={ESTA + 0.3 + i * 0.12} size={104} />
      ))}
      <Texto x={tramo(t, DESCUBRE - 0.2, 810, 470)} y={ey2 + 128} size={34} ancla="centro" color={t > SIN ? C.verde : C.gris} at={ESTA + 0.5}>el equipo</Texto>
      <Texto x={716} y={YG + 372} size={36} ancla="centro" tipo="dato" color={C.gris} at={PORTATIL - 0.2} out={DESCUBRE - 0.3}>portátil: cerrado</Texto>

      {/* La barra: 18 segmentos de 10 minutos = 3 horas */}
      <Texto x={L + W - 30} y={YG + 130} size={104} tipo="dato" ancla="der" color={C.rojo} at={TRES} out={PASOS[3] + 0.7}>3 h</Texto>
      <Texto x={L + W - 30} y={YG + 130} size={92} tipo="dato" ancla="der" color={C.verde} at={PASOS[3] + 0.95}>20 min</Texto>
      <Texto x={L + W - 30} y={YG + 204} size={34} ancla="der" color={C.gris} at={A("diarias")}>al día</Texto>
      <Texto x={L + 30} y={YG + 346} size={34} color={C.blanco} at={COPIANDO}>copiar facturas a mano</Texto>
      <div style={{ position: "absolute", left: L + 30, top: YG + 382, width: W - 60, height: 44, display: "flex", gap: 6, opacity: vis(t, TRES - 0.1) }}>
        {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 5, background: i < barra ? (seg < 18 ? C.verde : C.rojo) : i < 2 && t >= VEINTE ? C.verde : C.linea }} />)}
      </div>

      {/* Los cuatro pasos */}
      {["conecta los programas", "monta la IA", "arregla lo que falla", "enseña al equipo"].map((s, i) => (
        <React.Fragment key={s}>
          <Fila x={L} y={1160 + i * 92} w={W} h={80} izq={<><span style={{ color: C.gris }}>{i + 1}</span>&nbsp; {s}</>} at={PASOS[i] - 0.05} />
          <Sello x={L + W - 50} y={1200 + i * 92} tipo="ok" size={48} at={(PASOS[i + 1] ?? SIN) - 0.15} />
        </React.Fragment>
      ))}

      {/* Una sola selección a la vez */}
      <Seleccion x={430} y={YG} w={572} h={HG} at={DOS - 0.1} out={DESCUBRE - 0.3} color={C.violeta} r={26} />
      <Seleccion x={L} y={YG + 306} w={W} h={HG - 306} at={TRES - 0.1} out={CAMBIA - 0.15} color={C.rojo} r={26} />
      <Seleccion x={L} y={YE} w={W} h={HE} at={CAMBIA - 0.05} out={VEINTE - 0.15} color={C.verde} r={26} />
      {PASOS.map((a, i) => <Seleccion key={i} x={L} y={1160 + i * 92} w={W} h={80} at={a - 0.1} out={(PASOS[i + 1] ?? SIN) - 0.15} color={C.cian} r={18} />)}
      <Seleccion x={L + 30} y={ey2 - 14} w={164} h={176} at={FWD - 0.1} out={UN - 0.1} color={C.violeta} r={18} />
      <Seleccion x={L} y={YG} w={W} h={HG} at={CASA - 0.1} out={SI} color={C.violeta} r={26} />

      <Seleccion x={L + 30} y={ey2 - 14} w={164} h={176} at={A("sabe") - 0.1} out={CTA} color={C.violeta} r={18} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
