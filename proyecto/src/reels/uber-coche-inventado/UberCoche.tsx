// "El cochecito de Uber es medio inventado" · estilo kodekloud · voz de Adnan (guion 29 del lote de 30)
// Un solo dibujo: el mapa de Elsa. Encima van cayendo los puntos que llegan, el tramo dibujado y el fallo del GPS.
// Colores: cian = el dato que llega al móvil, violeta = lo que inventa la app, rojo = lo que sale mal. Elsa y el coche, blancos.
// Escala del ejemplo: D píxeles de calle = 50 m, igual entre todos los puntos.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, Icono, Marca, P, Palabra, Persona, Seleccion, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const NO = A("no");
const ES = A("es");
const MEDIO = A("medio");
const ELSA = A("elsa");
const ESTACION = A("estacion");
const SALTOS = A("saltos");
const PERO = A("pero");
const MOVIL = A("movil");
const POSICION = A("posicion");
const CUAL = A("cual");
const BRINCOS = A("brincos");
const CINCUENTA = A("50");
const ASI = A("asi", 1);
const APP = A("app");
const DIBUJA = A("dibuja");
const RECORRIDO = A("recorrido");
const ULTIMO = A("ultimo");
const NUEVO = A("nuevo");
const INTERPOLAR = A("interpolar");
const RELLENAR = A("rellenar");
const OTRO = A("otro");
const GPS = A("gps");
const FALLA = A("falla");
const COLOCAR = A("colocar");
const EDIFICIO = A("edificio");
const UBER3 = A("uber", 2);
const PEGA = A("pega");
const CALLE = A("calle", 1);
const FIJATE = A("fijate");
const CTA = A("sigue");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });

// ---------- el mapa ----------
const L = 78, W = 924, Y0 = 510, YF = 1490;
const D = 190; // 50 m
const VX = 200, HY = 770; // ejes de la calle por la que viene el coche
const MEDIA = 46; // media calle
const PUNTOS: P[] = [[VX, HY + 2 * D], [VX, HY + D], [VX, HY], [VX + D, HY], [VX + 2 * D, HY], [VX + 3 * D, HY]];
const MALO: P = [PUNTOS[4][0], 872]; // donde lo pone el GPS: justo enfrente, encima del edificio
const EDIF = { x: 482, y: 834, w: 196, h: 172 };
const R = 40; // radio de la curva en la esquina

// Posición y rumbo del coche a u tramos del primer punto (u = 0…5), siempre por el eje de la calle
const enRuta = (u: number): { x: number; y: number; ang: number } => {
  const s = (u - 2) * D; // distancia a la esquina
  if (s <= -R) return { x: VX, y: HY - s, ang: -90 };
  if (s >= R) return { x: VX + s, y: HY, ang: 0 };
  const a = ((s + R) / (2 * R)) * (Math.PI / 2);
  return { x: VX + R - R * Math.cos(a), y: HY + R - R * Math.sin(a), ang: -90 + (a * 180) / Math.PI };
};
const ruta = (u0: number, u1: number) => {
  const n = Math.max(1, Math.ceil((u1 - u0) * 40));
  return "M" + Array.from({ length: n + 1 }, (_, i) => { const p = enRuta(u0 + ((u1 - u0) * i) / n); return `${p.x} ${p.y}`; }).join(" L");
};

const VEL = 1 / (NUEVO - RECORRIDO); // un tramo por cada "recorrido → nuevo": la misma velocidad todo el vídeo
const U0 = 5 - VEL * (SALTOS + 0.3);
const LLEGA = (i: number) => POSICION + i * 0.33;
const SALTO = (i: number) => CUAL - 0.4 + i * 0.68;

const Coche: React.FC<{ x: number; y: number; ang: number; k?: number; op?: number; medio?: number }> = ({ x, y, ang, k = 1, op = 1, medio = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${k})`} opacity={op}>
    <rect x={-58} y={-27} width={116} height={54} rx={17} fill="#F4F4F4" />
    <path d="M0 -27 H-41 A17 17 0 0 0 -58 -10 V10 A17 17 0 0 0 -41 27 H0 Z" fill={C.violeta} opacity={medio} />
    <path d="M12 -19 L30 -14 Q34 0 30 14 L12 19 Q17 0 12 -19 Z" fill="#26262B" />
    <path d="M-28 -18 L-40 -14 Q-43 0 -40 14 L-28 18 Q-31 0 -28 -18 Z" fill="#26262B" />
    <path d="M-20 -22 H6 M-20 22 H6" stroke="#26262B" strokeWidth={5} strokeLinecap="round" />
    <path d="M54 -18 V-9 M54 18 V9" stroke="#9A9AA0" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const CALZADA = "#44444E", MANZANA = "#1E1E22", CASA = "#303037";
const manzanas = [
  [L - 20, Y0 - 20, 96, 234], [VX + MEDIA, Y0 - 20, 800, 234],
  [L - 20, HY + MEDIA, 96, 214], [246, HY + MEDIA, 554, 214], [860, HY + MEDIA, 170, 214],
  [L - 20, 1090, 96, 280], [246, 1090, 554, 280], [860, 1090, 170, 280],
  [L - 20, 1430, 96, 100], [246, 1430, 554, 100], [860, 1430, 170, 100],
];
const casas = [
  [60, 540, 76, 80], [60, 636, 76, 70], [60, 834, 76, 178], [60, 1108, 76, 110], [60, 1234, 76, 118],
  [696, 834, 88, 80], [696, 930, 88, 82], [876, 834, 140, 178],
  [430, 1108, 170, 120], [616, 1108, 168, 80], [616, 1204, 168, 148], [430, 1244, 170, 108], [264, 1212, 150, 140],
  [876, 1108, 140, 100], [876, 1224, 140, 128], [264, 1446, 200, 80], [480, 1446, 300, 80], [876, 1446, 140, 80],
];

export const UberCoche: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // El mapa cede sitio a la leyenda, fila a fila
  const MB = t < ASI ? tramo(t, PERO - 0.05, YF, 1380, 0.45) : tramo(t, APP - 0.3, 1380, 1280, 0.45);
  const LY = MB + 24;
  const f1 = LY + 45, f2 = LY + 137;

  // El coche: 1) desliza · 2) a brincos · 3) desliza sobre lo dibujado, se va al edificio y vuelve a la calle
  const salto = Math.max(0, Math.min(5, Math.floor((t - SALTO(0)) / 0.68)));
  const uA = U0 + VEL * Math.min(t, SALTOS + 0.3);
  const uC = Math.min(3, VEL * Math.max(0, t - RECORRIDO));
  const alMalo = clamp01((t - COLOCAR) / (EDIFICIO + 0.05 - COLOCAR));
  const pega = tramo(t, PEGA, 0, 1, 0.5);
  const uD = 4 + Math.min(1, VEL * Math.max(0, t - FIJATE));
  const angMalo = (Math.atan2(MALO[1] - HY, D) * 180) / Math.PI;
  const coche =
    t < PERO + 0.35 ? enRuta(uA)
    : t < ASI + 0.2 ? enRuta(salto)
    : t < COLOCAR ? enRuta(uC)
    : t < FIJATE ? { x: PUNTOS[3][0] + D * alMalo, y: HY + (MALO[1] - HY) * alMalo * (1 - pega), ang: angMalo * ease(t, COLOCAR, 0.2) * (1 - pega) }
    : enRuta(uD);
  const cocheOp = 1 - ease(t, PERO + 0.1, 0.2) + ease(t, SALTO(0) - 0.05, 0.12) - ease(t, ASI - 0.05, 0.15) + ease(t, APP - 0.05, 0.2);

  // El cuarto dato (índice 4) es el que falla: sale de la calle y vuelve
  const mal = ease(t, FALLA, 0.4) * (1 - pega);
  const p4: P = [PUNTOS[4][0], HY + (MALO[1] - HY) * mal];
  const rojo4 = t > FALLA + 0.05 && t < PEGA + 0.42;

  const saltos = vis(t, SALTO(0), ASI + 0.05);
  const trk = (i: number) => 480 + i * 96; // la misma calle, estirada, en la leyenda
  const avance = t < COLOCAR ? uC : t < FIJATE ? 3 + alMalo : uD;
  const segundo = 1 - 0.6 * (ease(t, OTRO, 0.3) - ease(t, FIJATE - 0.15, 0.3));
  const mini1 = vis(t, SALTO(0), ASI + 0.05) + vis(t, RECORRIDO - 0.2, OTRO - 0.1);
  const mini1u = t < ASI + 0.3 ? salto : Math.floor(uC + 0.001);

  return (
    <Fondo>
      <Audio src={staticFile("mix/uber-coche-inventado.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={74} out={ESTACION - 0.24} lineas={[[pal("El", -1), pal("coche", -1), pal("de", -1), pal("Uber", -1)]]} />
      <Escribe y={372} size={74} out={ES - 0.24} lineas={[[pal("no", NO), pal("se", A("se", 0)), pal("mueve", A("mueve")), pal("así", A("asi", 0))]]} />
      <Escribe y={372} size={74} out={ESTACION - 0.24} lineas={[[pal("es", ES), pal("medio", MEDIO, C.violeta), pal("inventado", A("inventado"), C.violeta)]]} />
      <Escribe y={290} size={66} out={POSICION - 0.24} lineas={[
        [pal("Elsa", ESTACION), pal("lo", A("lo", 0)), pal("ve", A("ve")), pal("suave,", A("suave"))],
        [pal("sin", A("sin")), pal("saltos", SALTOS)],
      ]} />
      <Escribe y={290} size={66} out={CUAL - 0.3} lineas={[
        [pal("La", POSICION), pal("posición", POSICION), pal("llega", A("llega"))],
        [pal("cada", A("cada"), C.cian), pal("pocos", A("pocos"), C.cian), pal("segundos", A("segundos") - 0.05, C.cian)],
      ]} />
      <Escribe y={290} size={66} out={APP - 0.3} lineas={[
        [pal("Tal", CUAL), pal("cual,", CUAL + 0.1), pal("iría", A("iria"))],
        [pal("a", BRINCOS - 0.05, C.rojo), pal("brincos", BRINCOS, C.rojo)],
      ]} />
      <Escribe y={290} size={66} out={INTERPOLAR - 0.24} lineas={[
        [pal("La", APP - 0.05), pal("app", APP), pal("dibuja", DIBUJA)],
        [pal("el", RECORRIDO - 0.1, C.violeta), pal("recorrido", RECORRIDO, C.violeta)],
      ]} />
      <Escribe y={290} size={66} out={OTRO - 0.24} lineas={[
        [pal("Interpolar:", INTERPOLAR, C.violeta)],
        [pal("rellenar", RELLENAR), pal("el", A("hueco") - 0.1), pal("hueco", A("hueco"))],
      ]} />
      <Escribe y={290} size={66} out={UBER3 - 0.24} lineas={[
        [pal("Otro", OTRO), pal("apaño:", A("apano"))],
        [pal("el", GPS - 0.1), pal("GPS", GPS), pal("falla", FALLA, C.rojo)],
      ]} />
      <Escribe y={290} size={66} out={FIJATE - 0.24} lineas={[
        [pal("Uber", UBER3), pal("lo", A("lo", 1)), pal("pega", PEGA)],
        [pal("a", CALLE - 0.3), pal("la", CALLE - 0.15), pal("calle", CALLE)],
      ]} />
      <Escribe y={290} size={66} out={CTA - 0.24} lineas={[
        [pal("Fíjate", FIJATE)],
        [pal("la", FIJATE + 0.25), pal("próxima", FIJATE + 0.35), pal("vez", FIJATE + 0.5)],
      ]} />
      <Escribe y={280} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("atentos"), C.cian)]]} />

      {/* El mapa */}
      <div style={{ position: "absolute", left: L, top: Y0, width: W, height: MB - Y0, boxSizing: "border-box", borderRadius: 26, overflow: "hidden", background: CALZADA }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: -L, top: -Y0 }}>
          {manzanas.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={12} fill={MANZANA} />)}
          {casas.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={8} fill={CASA} />)}
          <rect {...{ x: EDIF.x, y: EDIF.y, width: EDIF.w, height: EDIF.h }} rx={8} fill={CASA} />
          {/* parque */}
          {[[282, 560, 17], [326, 594, 13], [280, 622, 13], [318, 654, 17], [276, 684, 11], [360, 552, 11]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={CASA} />)}
          {/* raya central de las dos calles de la ruta */}
          <path d={`M${VX} 1490 V${HY + 62} M${VX + 62} ${HY} H1002 M${VX} ${HY - 62} V${Y0}`} stroke="#6A6A74" strokeWidth={4} strokeDasharray="16 18" />
          {/* estación */}
          <rect x={644} y={540} width={196} height={164} rx={12} fill={CASA} stroke={C.gris} strokeWidth={3} />
          <g transform="translate(742 600)" fill="none" stroke={C.blanco} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
            <rect x={-27} y={-36} width={54} height={58} rx={12} />
            <path d="M-27 -6 H27 M-14 22 L-24 36 M14 22 L24 36 M-12 8 H-11 M11 8 H12" />
          </g>

          {/* lo que inventa la app: el tramo entre dato y dato */}
          <g opacity={t < RECORRIDO ? 0 : 1} fill="none" stroke={C.violeta} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round">
            <path d={ruta(0, Math.max(0.001, t < COLOCAR ? uC : 3))} />
            {t >= COLOCAR ? <path d={`M${PUNTOS[3][0]} ${HY} L${PUNTOS[3][0] + D * alMalo} ${HY + (MALO[1] - HY) * alMalo * (1 - pega)}`} /> : null}
            {t >= FIJATE ? <path d={ruta(4, uD + 0.001)} /> : null}
          </g>

          {/* los brincos */}
          <g opacity={saltos} fill="none" stroke={C.rojo} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 14">
            {[0, 1, 2, 3, 4].map((i) => {
              const [a, b] = [PUNTOS[i], PUNTOS[i + 1]];
              const c = i < 2 ? `${VX + 76} ${(a[1] + b[1]) / 2}` : `${(a[0] + b[0]) / 2} ${HY - 76}`;
              return t >= SALTO(i + 1) ? <path key={i} d={`M${a[0]} ${a[1]} Q${c} ${b[0]} ${b[1]}`} strokeWidth={8} /> : null;
            })}
          </g>

          {/* a qué calle encaja: perpendiculares a las más cercanas */}
          <g opacity={vis(t, UBER3 - 0.05, CALLE)} fill="none" strokeWidth={5} strokeDasharray="14 10" stroke={C.blanco}>
            <path d={`M${MALO[0]} ${MALO[1]} V${HY}`} />
            <path d={`M${MALO[0]} ${MALO[1]} V1060 M${MALO[0]} ${MALO[1]} H830`} stroke={C.gris} opacity={1 - ease(t, PEGA - 0.05, 0.2)} />
          </g>

          {/* los datos que llegan de verdad */}
          {PUNTOS.map((q, i) => {
            const p = i === 4 ? p4 : q;
            const k = ease(t, LLEGA(i) - 0.03, 0.2);
            const onda = clamp01((t - LLEGA(i)) / 0.5);
            const col = i === 4 && rojo4 ? C.rojo : C.cian;
            return (
              <g key={i} opacity={k}>
                {onda < 1 ? <circle cx={p[0]} cy={p[1]} r={18 + 34 * onda} fill="none" stroke={C.cian} strokeWidth={5} opacity={1 - onda} /> : null}
                <circle cx={p[0]} cy={p[1]} r={19} fill={col} stroke={C.fondo} strokeWidth={5} />
              </g>
            );
          })}

          {/* huellas de los brincos y coche */}
          {[0, 1, 2, 3, 4].map((i) => (t >= SALTO(i + 1) ? <Coche key={i} {...sobrePunto(i)} op={0.24 * saltos} /> : null))}
          <Coche {...(t > SALTO(0) - 0.1 && t < ASI + 0.2 ? sobrePunto(salto) : coche)} op={cocheOp} medio={vis(t, MEDIO - 0.05, ESTACION - 0.24)} />
          {/* el dato que falla se ve por encima del coche */}
          {rojo4 && alMalo > 0.6 ? <circle cx={p4[0]} cy={p4[1]} r={15} fill={C.rojo} stroke={C.fondo} strokeWidth={4} opacity={ease(alMalo, 0.6, 0.3)} /> : null}

          {/* cota */}
          <g opacity={vis(t, CINCUENTA - 0.05, ASI + 0.05)} stroke={C.blanco} strokeWidth={5} strokeLinecap="round">
            <path d={`M${PUNTOS[3][0]} 700 H${PUNTOS[4][0]} M${PUNTOS[3][0]} 684 V716 M${PUNTOS[4][0]} 684 V716`} />
          </g>
        </svg>
      </div>
      <div style={{ position: "absolute", left: L, top: Y0, width: W, height: MB - Y0, boxSizing: "border-box", borderRadius: 26, border: `2px solid ${C.linea}` }} />

      {/* Rótulos del mapa */}
      <Texto x={742} y={670} size={34} ancla="centro">Estación</Texto>
      <Persona x={914} y={548} nombre="Elsa" color={C.blanco} size={104} at={ELSA} />
      <Texto x={485} y={650} size={58} tipo="dato" ancla="centro" at={CINCUENTA} out={ASI + 0.05}>50 m</Texto>
      <Texto x={485} y={598} size={32} ancla="centro" color={C.gris} at={CINCUENTA} out={ASI + 0.05}>ejemplo</Texto>
      <Texto x={270} y={PUNTOS[0][1]} size={38} at={ULTIMO} out={INTERPOLAR - 0.1}>último</Texto>
      <Texto x={270} y={PUNTOS[1][1]} size={38} at={NUEVO - 0.1} out={INTERPOLAR - 0.1}>nuevo</Texto>
      <Texto x={EDIF.x + EDIF.w / 2} y={966} size={36} ancla="centro" color={C.rojo} at={A("encima")} out={UBER3 - 0.25}>edificio</Texto>

      {/* La leyenda: la misma calle estirada. Arriba lo que llega, abajo lo que se dibuja */}
      <div style={{ position: "absolute", left: L, top: LY, width: W, height: Math.max(0, YF - LY), boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `2px solid ${C.linea}`, opacity: ease(t, MOVIL - 0.02, 0.2) }} />
      <div style={{ opacity: segundo }}>
        <div style={{ position: "absolute", left: L + 26, top: f1 - 20, opacity: ease(t, MOVIL + 0.05, 0.2), display: "flex", alignItems: "center", gap: 14, height: 40, fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.cian, whiteSpace: "nowrap" }}>
          <Icono n="movil" size={42} color={C.cian} />llega al móvil
        </div>
        <Texto x={L + 34} y={f2} size={36} color={C.violeta} at={DIBUJA}>lo dibuja la app</Texto>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${trk(0)} ${f1} H${trk(5)}`} stroke={C.linea} strokeWidth={5} opacity={ease(t, MOVIL + 0.05, 0.2)} />
          {PUNTOS.map((_, i) => <circle key={i} cx={trk(i)} cy={f1} r={15} fill={C.cian} opacity={ease(t, LLEGA(i) - 0.03, 0.2)} />)}
          <Coche x={trk(mini1u)} y={f1} ang={0} k={0.52} op={mini1} />
          <path d={`M${trk(0)} ${f2} H${trk(5)}`} stroke={C.linea} strokeWidth={5} opacity={ease(t, DIBUJA, 0.2)} />
          <path d={`M${trk(0)} ${f2} H${trk(0) + 0.01 + 96 * avance}`} stroke={C.violeta} strokeWidth={16} strokeLinecap="round" opacity={t < RECORRIDO ? 0 : 1} />
          <Coche x={trk(0) + 96 * uC} y={f2} ang={0} k={0.52} op={vis(t, RECORRIDO - 0.2, OTRO - 0.1)} />
        </svg>
      </div>

      {/* Una sola selección a la vez */}
      <Seleccion x={862} y={546} w={104} h={152} at={ELSA - 0.1} out={A("deslizarse")} color={C.blanco} />
      <Seleccion x={L} y={LY} w={W} h={YF - LY} at={MOVIL + 0.1} out={CUAL - 0.5} color={C.cian} r={24} />
      <Seleccion x={VX - 36} y={PUNTOS[1][1] - 40} w={72} h={D + 80} at={RECORRIDO - 0.05} out={INTERPOLAR - 0.3} color={C.violeta} />
      <Seleccion x={L + 10} y={LY + 98} w={W - 20} h={78} at={INTERPOLAR - 0.1} out={OTRO - 0.3} color={C.violeta} />
      <Seleccion x={EDIF.x} y={EDIF.y} w={EDIF.w} h={EDIF.h} at={A("encima") - 0.1} out={UBER3 - 0.25} color={C.rojo} />
      <Seleccion x={266} y={HY - 36} w={718} h={72} at={CALLE - 0.1} out={FIJATE - 0.3} color={C.blanco} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};

// Coche parado justo en un dato; en la esquina, ya girando
const sobrePunto = (i: number) => ({ x: PUNTOS[i][0], y: PUNTOS[i][1], ang: i < 2 ? -90 : i === 2 ? -45 : 0 });
