// "El becario de la IA" (decodificación especulativa) · estilo kodekloud · voz de Adnan
// Un solo dibujo: la IA grande por dentro (memoria → camino → chip) baja y se llama Elena; encima entra Dani, propone
// 5 palabras y ella las revisa en un viaje. Al final, las dos mismas tarjetas comparan 1 viaje con 5.
// Colores: violeta = Dani, verde = lo que va bien, rojo = lo que va mal, ámbar = el pero. Elena y sus datos, en blanco.
// En la memoria, 1 cuadro = 1.000 millones de números = 2 GB: 30 cuadros = 60 GB.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const UNA = A("una", 0);
const ESTA = A("esta");
const MUEVE = A("mueve");
const TREINTA = A("30");
const NUMEROS = A("numeros");
const BYTES = A("dos");
const UNO = A("uno");
const REPASA = A("repasa");
const CHIP = A("chip");
const CALCULA = A("calcula");
const PERO = A("pero");
const ESPERA = A("esperandolos");
const SOLUCION = A("solucion");
const BECARIO = A("becario");
const DANI = A("dani", 0);
const PEQUENA = A("pequena");
const VELOZ = A("veloz");
const PROPONE = A("propone");
const DICE = [A("mas", 1), A("vale"), A("bajar|pajaro"), A("un|en", 1), A("jaula", 0)];
const ELENA = A("elena", 0);
const GRANDE = A("grande");
const REVISA = A("revisa");
const CINCO = A("cinco|5", 0);
const DEUNA = A("una", 2);
const ACEPTA = A("acepta");
const CUATRO = A("4|cuatro");
const TACHA = A("tacha");
const JAULA = A("jaula", 1);
const PONE = A("pone");
const MANO = A("mano");
const CINCO2 = A("cinco|5", 1);
const UNVIAJE = A("viaje");
const ENVEZ = A("vez", 1);
const TEXTO = A("texto");
const IGUAL = A("igual");
const SOLA = A("elena", 1);
const SI = A("si", 1);
const FALLA = A("falla");
const APENAS = A("apenas");
const TU = A("tu");
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const Y1 = 450, Y2 = 950, H = 410; // las dos tarjetas de la comparación
const RX = 102, GAP = 12, SW = (W - 48 - GAP * 4) / 5; // cinco huecos, uno por palabra
const sx = (i: number) => RX + i * (SW + GAP);
const FINAL = ["más", "vale", "pájaro", "en", "mano"];
const MALAS = ["más", "bien", "perro", "con", "jaula"];

// Hueco de una palabra. `texto` puede llevar varias versiones que se relevan
const Hueco: React.FC<{ x: number; y: number; borde?: string; opacidad?: number; children?: React.ReactNode }> = ({ x, y, borde = C.linea, opacidad = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: SW, height: 100, boxSizing: "border-box", borderRadius: 14, background: C.fila, border: `3px solid ${borde}`, opacity: opacidad, fontFamily: MONO, fontWeight: 700, fontSize: 44 }}>{children}</div>
);
const Dicho: React.FC<{ color?: string; o: number; tacha?: number; children: string }> = ({ color = C.blanco, o, tacha = 0, children }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color, opacity: o }}>
    <span style={{ position: "relative" }}>
      {children}
      <span style={{ position: "absolute", left: -8, top: "50%", height: 6, borderRadius: 3, width: `calc(${tacha * 100}% + ${tacha * 16}px)`, background: color }} />
    </span>
  </div>
);
const Viajes: React.FC<{ y: number; n: number; color: string; at: number }> = ({ y, n, color, at }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: RX, top: y, width: W - 48, height: 26, display: "flex", gap: GAP, opacity: vis(t, at) }}>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ flex: 1, borderRadius: 6, background: i < n ? color : C.linea }} />)}
    </div>
  );
};

export const BecarioIa: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- la IA grande por dentro ----------
  const BAJA = SOLUCION - 0.3;
  const my = tramo(t, BAJA, 490, Y2), mh = tramo(t, BAJA, 470, H);
  const MONTA = CINCO2 - 0.25; // Dani y sus palabras se juntan en una tarjeta
  const CAMBIA = ENVEZ - 0.4; // la máquina pasa a ser la fila de "Elena sola"
  const apagon = ease(t, BAJA, 0.4) - ease(t, ELENA - 0.1, 0.3) + ease(t, MONTA, 0.3) - ease(t, CAMBIA, 0.3);
  const dentro = 1 - ease(t, CAMBIA, 0.2);
  const iy = my + 92, ih = mh - 120;
  const paso = (ih - 118) / 5;
  const cy = iy + ih / 2;
  const VIAJE: [number, number][] = [[MUEVE, 1.25], [REPASA, 1.5], [PERO, 1.55], [DEUNA - 0.25, 0.85]];
  const vi = VIAJE.findIndex(([a, d]) => t >= a && t < a + d + 0.15);
  const llega1 = MUEVE + 1.2, llega2 = REPASA + 1.45;
  const bloques = vi < 0 ? [] : Array.from({ length: 30 }, (_, i) => {
    const [a, d] = VIAJE[vi], cruce = Math.min(0.5, d * 0.5);
    return (t - a - (i / 30) * (d - cruce)) / cruce;
  });
  // cálculo del chip: casi vacío mientras espera, lleno solo cuando tiene los datos
  const espera = t >= PERO && t < ELENA - 0.1;
  const calc = Math.round(1 + 9 * (ease(t, CALCULA, 0.35) - ease(t, PERO, 0.25) + ease(t, DEUNA + 0.2, 0.35)) + 5 * (ease(t, llega1 - 0.15, 0.1) - ease(t, llega1 + 0.25, 0.15) + ease(t, llega2 - 0.15, 0.1) - ease(t, llega2 + 0.12, 0.12)));
  const chipT = ih * 0.44;

  // ---------- Dani y la comparación ----------
  const h1 = tramo(t, MONTA, 170, H);
  const YR = Y1 + 236; // palabras de Dani + Elena
  const falla = t >= FALLA && t < TU - 0.12;
  const kf = ease(t, FALLA, 0.2) - ease(t, TU - 0.2, 0.2);
  const n1 = falla ? 1 + Math.round(3 * ease(t, FALLA + 0.25, APENAS - FALLA + 0.1, (x) => x)) : 1;
  const c1 = falla ? C.ambar : C.verde;
  const n5 = Math.max(0, Math.min(5, Math.floor((t - ENVEZ) / 0.17) + 1));

  return (
    <Fondo>
      <Audio src={staticFile("mix/becario-de-la-ia.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={290} size={64} out={REPASA - 0.36} lineas={[
        [pal("Para", -1), pal("escribir", A("escribir")), pal("una", UNA), pal("palabra,", A("palabra", 0))],
        [pal("esta", ESTA), pal("IA", ESTA + 0.1), pal("mueve", MUEVE), pal("60 GB", A("60"), C.rojo)],
      ]} />
      <Escribe y={290} size={64} out={CHIP - 0.24} lineas={[
        [pal("Los", REPASA - 0.1), pal("repasa", REPASA), pal("todos", A("todos"))],
        [pal("por", A("por")), pal("cada", A("cada", 1), C.rojo), pal("palabra", A("palabra", 1), C.rojo)],
      ]} />
      <Escribe y={290} size={64} out={SOLUCION - 0.4} lineas={[
        [pal("El", CHIP - 0.03), pal("chip", CHIP), pal("es", CALCULA), pal("rapidísimo,", A("rapidisimo"))],
        [pal("pero", PERO), pal("está", A("pasa"), C.rojo), pal("esperando", ESPERA, C.rojo)],
      ]} />
      <Escribe y={300} size={66} out={PROPONE - 0.24} lineas={[[pal("La", A("la", 0)), pal("solución:", SOLUCION), pal("un", A("un", 0), C.violeta), pal("becario", BECARIO, C.violeta)]]} />
      <Escribe y={300} size={66} out={ELENA - 0.24} lineas={[[pal("Dani", PROPONE, C.violeta), pal("propone", PROPONE + 0.1), pal("5", DICE[0]), pal("palabras", DICE[0] + 0.12)]]} />
      <Escribe y={300} size={62} out={ACEPTA - 0.1} lineas={[[pal("Elena", ELENA), pal("las", GRANDE), pal("revisa", REVISA), pal("de", A("de", 1)), pal("una", DEUNA - 0.07), pal("vez", DEUNA)]]} />
      <Escribe y={300} size={66} out={CINCO2 - 0.24} lineas={[[pal("Acepta", ACEPTA + 0.14, C.verde), pal("4,", CUATRO, C.verde), pal("corrige", TACHA, C.rojo), pal("1", JAULA, C.rojo)]]} />
      <Escribe y={300} size={66} out={A("al") - 0.24} lineas={[[pal("5", CINCO2), pal("palabras", A("palabras", 1)), pal("en", A("en", 0)), pal("1", A("un", 2), C.verde), pal("viaje", UNVIAJE, C.verde)]]} />
      <Escribe y={300} size={66} out={SI - 0.24} lineas={[[pal("Y", A("al")), pal("el", A("al") + 0.06), pal("texto", TEXTO), pal("queda", A("queda")), pal("igual", IGUAL, C.verde)]]} />
      <Escribe y={256} size={64} out={TU - 0.24} lineas={[
        [pal("Si", SI), pal("Dani", A("dani", 1)), pal("falla", FALLA, C.ambar), pal("mucho,", A("mucho"), C.ambar)],
        [pal("apenas", APENAS), pal("se", A("se", 1)), pal("gana", A("gana")), pal("tiempo", A("tiempo"))],
      ]} />
      <Escribe y={300} size={66} out={CTA + 0.04} lineas={[[pal("¿Tú", TU), pal("serías", A("serias")), pal("Dani", A("dani", 2), C.violeta), pal("o", A("o", 1) - 0.08), pal("Elena?", A("o", 1))]]} />
      <Escribe y={256} size={66} lineas={[[pal("Sígueme", CTA + 0.28), pal("en", A("en", 2))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* La IA grande: memoria → camino → chip. Luego es Elena */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.62 * apagon }}>
        <Tarjeta x={L} y={my} w={W} h={mh} />
        <Texto x={L + 30} y={my + 48} size={42} out={ELENA - 0.2}>Esta IA, por dentro</Texto>
        <Persona x={tramo(t, CAMBIA, L + 58, 170)} y={my + tramo(t, CAMBIA, 18, 20)} size={tramo(t, CAMBIA, 58, 100)} color={C.blanco} at={ELENA - 0.02} />
        <Escribe x={L + 100} y={my + 22} w={600} align="left" size={42} out={CAMBIA} lineas={[[pal("Elena,", ELENA), pal("la", A("la", 1)), pal("grande", GRANDE)]]} />

        <div style={{ position: "absolute", inset: 0, opacity: dentro }}>
          <Tarjeta x={108} y={iy} w={320} h={ih} nivel={2} />
          <Texto x={132} y={iy + 50} size={48} tipo="dato">60 GB</Texto>
          <Texto x={400} y={iy + 52} size={30} ancla="der" color={C.gris}>memoria</Texto>
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 132 + (i % 6) * 46, top: iy + 96 + Math.floor(i / 6) * paso, width: 38, height: paso - 8, borderRadius: 6, background: bloques.length && bloques[i] > 0 ? "#FFFFFF" : "#77777D" }} />
          ))}
          {/* el camino, estrecho */}
          <div style={{ position: "absolute", left: 428, top: cy - 46, width: 262, height: 92, boxSizing: "border-box", borderTop: `4px solid ${C.flecha}`, borderBottom: `4px solid ${C.flecha}`, background: C.hueco, overflow: "hidden" }}>
            {bloques.map((k, i) => (k > 0 && k < 1 ? <div key={i} style={{ position: "absolute", left: -22 + 284 * k, top: 6 + (i % 3) * 26, width: 20, height: 20, borderRadius: 5, background: "#FFFFFF" }} /> : null))}
          </div>
          <Texto x={559} y={cy - 80} size={36} ancla="centro" color={C.gris} out={ELENA}>el camino</Texto>
          <Texto x={559} y={cy - 80} size={44} ancla="centro" tipo="dato" at={DEUNA - 0.1}>1 viaje</Texto>
          {/* el chip */}
          <Tarjeta x={690} y={iy} w={282} h={ih} nivel={2} />
          <svg width={chipT} height={chipT} viewBox="0 0 100 100" style={{ position: "absolute", left: 831 - chipT / 2, top: iy + 20 }} fill="none" stroke={C.blanco} strokeWidth={4} strokeLinecap="round">
            <rect x={18} y={18} width={64} height={64} rx={9} />
            {[32, 50, 68].map((p) => <path key={p} d={`M${p} 4V18M${p} 82V96M4 ${p}H18M82 ${p}H96`} />)}
          </svg>
          <div style={{ position: "absolute", left: 690, width: 282, top: iy + 20, height: chipT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 32, color: C.blanco }}>chip</div>
          <Texto x={831} y={iy + ih - 86} size={36} ancla="centro" color={espera ? C.rojo : C.gris}>{espera ? "esperando" : "cálculo"}</Texto>
          <div style={{ position: "absolute", left: 714, top: iy + ih - 56, width: 234, height: 32, display: "flex", gap: 5 }}>
            {Array.from({ length: 10 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 4, background: i < calc ? (espera ? C.rojo : C.blanco) : C.linea }} />)}
          </div>
        </div>
      </div>

      {/* La cuenta de los 60 GB */}
      <div style={{ position: "absolute", left: L, top: 990, width: W, height: 84, boxSizing: "border-box", borderRadius: 14, background: C.fila, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco, opacity: vis(t, TREINTA, BAJA - 0.1) * (1 - 0.6 * ease(t, REPASA - 0.1, 0.3)) }}>
        <span style={{ opacity: ease(t, TREINTA, 0.2) }}>30.000 millones</span>
        <span style={{ opacity: ease(t, NUMEROS, 0.2), color: C.gris }}>de números</span>
        <span style={{ opacity: ease(t, BYTES, 0.2) }}>× 2 bytes</span>
        <span style={{ opacity: ease(t, UNO, 0.2) }}>= 60 GB</span>
      </div>

      {/* Lo que va escribiendo ella sola: cada palabra le cuesta 60 GB */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(t, BAJA - 0.15, 0.2) }}>
        {FINAL.map((w, i) => (
          <Hueco key={i} x={sx(i)} y={1130}>
            {i < 2 ? <Dicho o={ease(t, [llega1, llega2][i], 0.15)}>{w}</Dicho> : null}
          </Hueco>
        ))}
        {[llega1, llega2].map((a, i) => <Texto key={i} x={sx(i) + SW / 2} y={1264} size={38} tipo="dato" ancla="centro" color={C.rojo} at={a + 0.08}>60 GB</Texto>)}
      </div>

      {/* Dani */}
      <Texto x={540} y={Y1 + 85} size={90} ancla="centro" color={C.gris} at={SOLUCION} out={BECARIO - 0.2}>?</Texto>
      <Tarjeta x={L} y={Y1} w={W} h={h1} at={BECARIO - 0.05} />
      <Persona x={170} y={Y1 + 20} size={tramo(t, MONTA, 84, 100)} at={BECARIO} />
      <Texto x={170} y={Y1 + tramo(t, MONTA, 126, 142)} size={38} ancla="centro" color={C.violeta} at={DANI}>Dani</Texto>
      <Texto x={262} y={Y1 + 58} size={42} at={BECARIO + 0.1} out={MONTA - 0.1}>el becario</Texto>
      <Texto x={262} y={Y1 + 112} size={36} color={C.gris} at={PEQUENA} out={MONTA - 0.1}>IA pequeña</Texto>
      <Texto x={478} y={Y1 + 112} size={36} color={C.gris} at={VELOZ} out={MONTA - 0.1}>y veloz</Texto>
      <Texto x={972} y={Y1 + 52} size={36} ancla="der" color={C.gris} at={PEQUENA} out={MONTA - 0.1}>su memoria</Texto>
      <div style={{ position: "absolute", left: 934, top: Y1 + 92, width: 38, height: 38, borderRadius: 6, background: C.violeta, opacity: vis(t, PEQUENA + 0.1, MONTA - 0.1) }} />
      <Flecha de={[540, Y1 + 178]} a={[540, YR - 14]} color={C.violeta} at={PROPONE} out={ELENA - 0.1} />

      {/* Dani + Elena */}
      <Texto x={274} y={Y1 + 76} size={56} ancla="centro" color={C.gris} at={CINCO2}>+</Texto>
      <Persona x={378} y={Y1 + 20} size={100} color={C.blanco} at={CINCO2 + 0.1} />
      <Texto x={378} y={Y1 + 142} size={38} ancla="centro" at={CINCO2 + 0.1}>Elena</Texto>
      <Texto x={972} y={Y1 + 68} size={76} tipo="dato" ancla="der" color={c1} at={UNVIAJE - 0.1}>{n1} {n1 === 1 ? "viaje" : "viajes"}</Texto>
      <Texto x={972} y={Y1 + 140} size={40} tipo="dato" ancla="der" color={C.gris} at={UNVIAJE + 0.1}>{n1 * 60} GB</Texto>
      <Viajes y={Y1 + 358} n={t >= UNVIAJE - 0.05 ? n1 : 0} color={c1} at={CINCO2 + 0.05} />

      {/* Las cinco palabras de Dani, revisadas por Elena */}
      {FINAL.map((w, i) => {
        const bien = i < 4 && t >= CUATRO - 0.2 + i * 0.12;
        const mal = i === 4 && t >= TACHA && t < MANO - 0.05;
        const borde = falla ? (i > 0 ? C.ambar : C.blanco) : bien ? C.verde : mal ? C.rojo : t >= MANO - 0.05 ? C.blanco : t >= DICE[i] ? C.violeta : C.linea;
        const k = i === 0 ? 0 : kf;
        return (
          <Hueco key={i} x={sx(i)} y={YR} borde={borde} opacidad={vis(t, PROPONE - 0.1)}>
            {i === 4 ? <Dicho o={vis(t, DICE[4], MANO - 0.2)} color={mal ? C.rojo : C.blanco} tacha={ease(t, JAULA, 0.2)}>jaula</Dicho> : null}
            <Dicho o={ease(t, i === 4 ? MANO - 0.03 : DICE[i], 0.15) * (1 - Math.min(1, k * 2))}>{w}</Dicho>
            {i > 0 ? <Dicho o={Math.max(0, k * 2 - 1)} color={C.ambar} tacha={ease(t, FALLA + 0.2 + i * 0.13, 0.15)}>{MALAS[i]}</Dicho> : null}
          </Hueco>
        );
      })}
      {[0, 1, 2, 3].map((i) => <Sello key={i} x={sx(i) + SW - 26} y={YR} tipo="ok" size={42} at={CUATRO - 0.2 + i * 0.12} out={MONTA - 0.1} />)}
      <Sello x={sx(4) + SW - 26} y={YR} tipo="mal" size={42} at={JAULA} out={PONE} />

      {/* Las cinco bajan juntas; la corrección sube */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, CINCO - 0.05, PONE - 0.35) }}>
        <path d={`M${RX} ${YR + 114}V${YR + 130}H${RX + W - 48}V${YR + 114}`} fill="none" stroke={C.blanco} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Flecha de={[540, YR + 130]} a={[540, Y2 - 12]} color={C.blanco} at={CINCO + 0.1} out={PONE - 0.35} />
      <Texto x={572} y={YR + 178} size={38} at={CINCO + 0.15} out={PONE - 0.35}>las 5 juntas</Texto>
      <Flecha de={[sx(4) + SW / 2, Y2 - 8]} a={[sx(4) + SW / 2, YR + 116]} color={C.blanco} at={PONE - 0.1} out={MONTA - 0.1} />

      {/* Elena sola: la misma tarjeta, cinco viajes */}
      <Texto x={170} y={Y2 + 142} size={38} ancla="centro" at={CAMBIA + 0.2}>Elena</Texto>
      <Texto x={256} y={Y2 + 76} size={44} color={C.gris} at={CAMBIA + 0.25}>sola</Texto>
      <Texto x={972} y={Y2 + 68} size={76} tipo="dato" ancla="der" at={ENVEZ}>{Math.max(1, n5)} {n5 < 2 ? "viaje" : "viajes"}</Texto>
      <Texto x={972} y={Y2 + 140} size={40} tipo="dato" ancla="der" color={C.gris} at={ENVEZ}>{Math.max(1, n5) * 60} GB</Texto>
      {FINAL.map((w, i) => (
        <Hueco key={i} x={sx(i)} y={Y2 + 236} borde={n5 > i ? C.blanco : C.linea} opacidad={vis(t, CAMBIA + 0.15)}>
          <Dicho o={ease(t, ENVEZ + i * 0.17, 0.12)}>{w}</Dicho>
        </Hueco>
      ))}
      <Viajes y={Y2 + 358} n={n5} color={C.blanco} at={CAMBIA + 0.15} />

      <Texto x={540} y={(Y1 + H + Y2) / 2} size={42} ancla="centro" color={falla ? C.gris : C.verde} at={IGUAL}>= el mismo texto</Texto>
      <Texto x={540} y={1424} size={42} ancla="centro" color={C.ambar} at={APENAS} out={TU - 0.2}>casi los mismos viajes</Texto>
      <Texto x={540} y={1424} size={36} ancla="centro" tipo="dato" color={C.gris} at={A("para", 1)}>Se llama decodificación especulativa</Texto>

      {/* Una sola selección a la vez */}
      <Seleccion x={sx(0)} y={1130} w={SW} h={100} at={UNA - 0.1} out={MUEVE - 0.25} color={C.blanco} />
      <Seleccion x={108} y={iy} w={320} h={ih} at={TREINTA - 0.1} out={REPASA - 0.3} color={C.blanco} />
      <Seleccion x={690} y={iy} w={282} h={ih} at={CHIP - 0.1} out={BAJA - 0.2} color={t >= PERO ? C.rojo : C.blanco} />
      <Seleccion x={L} y={Y1} w={W} h={170} at={SOLUCION - 0.02} out={BECARIO - 0.2} color={C.gris} r={26} />
      <Seleccion x={L} y={Y1} w={W} h={170} at={DANI - 0.1} out={PROPONE - 0.2} color={C.violeta} r={26} />
      <Seleccion x={L} y={Y2} w={W} h={H} at={ELENA - 0.05} out={REVISA - 0.3} color={C.blanco} r={26} />
      <Seleccion x={RX} y={YR} w={W - 48} h={100} at={REVISA - 0.1} out={DEUNA - 0.35} color={C.blanco} />
      <Seleccion x={sx(4)} y={YR} w={SW} h={100} at={TACHA - 0.05} out={PONE - 0.1} color={C.rojo} />
      <Seleccion x={RX} y={YR} w={W - 48} h={100} at={TEXTO - 0.1} out={A("hubiera") - 0.1} color={C.verde} />
      <Seleccion x={RX} y={Y2 + 236} w={W - 48} h={100} at={SOLA - 0.1} out={SI - 0.2} color={C.verde} />
      <Seleccion x={100} y={Y1 + 14} w={140} h={152} at={A("dani", 1) - 0.05} out={APENAS - 0.2} color={C.ambar} />
      <Seleccion x={100} y={Y1 + 14} w={140} h={152} at={A("dani", 2) - 0.1} out={A("o", 1) - 0.18} color={C.violeta} />
      <Seleccion x={308} y={Y1 + 14} w={140} h={152} at={A("o", 1) + 0.02} out={CTA + 0.1} color={C.blanco} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
