// "La pizarra que salva tu web" (qué es la caché) · estilo kodekloud · voz de Adnan (guion 28 del lote de 30)
// Un solo dibujo, de arriba abajo: clientes → pizarra → cocina, que se convierte en visitas → caché → base de datos.
// Colores: violeta = Fran y los viajes a la cocina, cian = la pizarra y lo que se lee en ella, rojo = lo que va mal.
// La rejilla son 200 personas exactas (25 × 8). La cuenta: 200 viajes × 30 s = 6.000 s = 100 min.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Icono, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const DOSC = A("200");
const PREG = A("preguntan");
const FRAN = A("fran");
const VA = A("va", 0);
const VEZ = A("vez", 0);
const TREINTA = A("30");
const POR = A("por", 0);
const CIEN = A("100");
const ANDANDO = A("andando");
const MISMA = A("misma");
const ASI = A("asi", 0);
const UNAVEZ = A("una", 0);
const APUNTA = A("apunta");
const PIZ1 = A("pizarra", 1);
const EN = A("en", 1);
const WEB = A("web", 1);
const COCINA = A("cocina", 1);
const BASE = A("base");
const VERBOS = [A("busca"), A("cuenta"), A("ordena")];
const CADAV = A("cada", 1);
const LAPIZ = A("la", 5);
const CACHE = A("cache");
const MEMORIA = A("memoria");
const RAPIDA = A("rapida");
const RESP = A("respuesta", 1);
const ELPEL = A("el", 1);
const ACABEN = A("acaben");
const LAPIZ3 = A("la", 8);
const NO = A("no", 0);
const CADAD = A("cada", 2);
const CADUCA = A("caduca");
const ENTONCES = A("entonces");
const PREGUNTAR = A("preguntar");
const SI = A("si");
const ARRASTRA = A("arrastra");
const PREGUNTA = A("pregunta");
const PIZ4 = A("pizarra", 4);
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const inOut = Easing.inOut(Easing.cubic);
// Valor con varios destinos: [cuándo, valor, duración]
const pasos = (t: number, v0: number, ps: [number, number, number?][]) => {
  let v = v0, prev = v0;
  for (const [t0, x, d] of ps) {
    v += (x - prev) * ease(t, t0, d ?? 0.45, inOut);
    prev = x;
  }
  return v;
};

// Los tres momentos en que se recoloca el dibujo
const M1 = DOSC - 0.05; // la ventana de la web se vuelve la sala
const M2 = FRAN - 0.32; // sitio para Fran y la cocina
const M3 = LAPIZ - 0.05; // la pizarra se pone en medio del camino
const YK = 1190;

// Viajes hechos hasta ahora (1 viaje = 1 persona = 30 s)
const viajes = (t: number) => (t < POR ? 1 : Math.round(1 + 199 * clamp01((t - POR) / (CIEN - 0.06 - POR))));

// Color de cada persona según lo último que le ha pasado
const OLAS: [number, number, string][] = [
  [PREG - 0.1, 0.6, C.blanco],
  [ASI, 0.2, C.blanco],
  [PIZ1, 0.5, C.cian],
  [WEB, 0.25, C.blanco],
  [CADAV, 0.5, C.violeta],
  [LAPIZ + 0.1, 0.2, C.blanco],
  [RESP - 0.1, 0.6, C.cian],
  [NO, 0.35, C.rojo],
  [CADUCA + 0.1, 0.2, C.blanco],
  [PREGUNTAR + 0.2, 0.45, C.cian],
];
const colorDe = (i: number, t: number) => {
  let c = C.gris, t0 = -1;
  for (const [a, d, col] of OLAS) if (t >= a + (d * i) / 200) { c = col; t0 = a; }
  if (t0 < ASI && t >= POR && i < viajes(t)) c = C.violeta;
  return c;
};

const Olla: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 11h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2.500 14H5M19 14h2.500M4 11c0-1.600 3-2.700 8-2.700s8 1.100 8 2.700M9 5.500c-1-1 1-2 0-3M14 5.500c-1-1 1-2 0-3" />
  </svg>
);

// La pizarra: marco, repisa con tiza y borrador
const Pizarra: React.FC<{ x: number; y: number; w: number; h: number; marco: string; op: number; children: React.ReactNode }> = ({ x, y, w, h, marco, op, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: op }}>
    <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: `11px solid ${marco}`, borderRadius: 12, background: "#151B1C", overflow: "hidden" }}>
    </div>
    {children}
    <div style={{ position: "absolute", left: "12%", right: "12%", top: h + 2, height: 13, borderRadius: 5, background: marco }} />
    <div style={{ position: "absolute", left: "20%", top: h - 7, width: 50, height: 10, borderRadius: 4, background: C.blanco }} />
    <div style={{ position: "absolute", right: "20%", top: h - 15, width: 66, height: 18, borderRadius: 4, background: C.gris }} />
  </div>
);

const centro: React.CSSProperties = { position: "absolute", transform: "translateY(-50%)", whiteSpace: "nowrap", lineHeight: 1 };

export const PizarraCache: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Sala / visitas
  const cy = pasos(t, 490, [[M1, 470]]);
  const ch = pasos(t, 900, [[M1, 500], [M2, 300]]);
  const g0 = pasos(t, 120, [[M2, 84]]), gp = pasos(t, 50, [[M2, 27]]), gs = pasos(t, 1.25, [[M2, 0.84]]);

  // Pizarra
  const bx = pasos(t, 160, [[M1, 240], [M2, 500], [M3, 230]]);
  const by = pasos(t, 700, [[M1, 1040], [M2, 850], [M3, 880]]);
  const bw = pasos(t, 760, [[M1, 600], [M2, 502], [M3, 620]]);
  const bh = pasos(t, 560, [[M1, 280], [M2, 250], [M3, 200]]);
  const bop = pasos(t, 1, [[M1, 0.5, 0.3], [UNAVEZ, 1, 0.3], [WEB, 0.45, 0.3], [M3, 1, 0.3]]);
  const falla = t >= NO && t < CADAD - 0.1;
  const caducado = t >= CADUCA + 0.1 && t < PREGUNTAR + 0.05;
  const marco = falla || caducado ? C.rojo : t < M1 || (t >= APUNTA && t < WEB) || t >= M3 ? C.cian : "#6A6A70";
  const cab = pasos(t, 58, [[M1, 38]]), plato = pasos(t, 142, [[M1, 74]]);
  const cabY = pasos(t, 92, [[M1, 52], [M3, 46]]);
  const platoY = pasos(t, 320, [[M1, 165], [M2, 148], [M3, 128]]);
  const platoX = pasos(t, 0.5, [[CADAD - 0.46, 0.37, 0.32]]) * bw;
  const enPizarra: [string, number, number, string, number][] = [
    ["lentejas", -1, M1 + 0.08, C.blanco, 1],
    ["sin apuntar", M1 + 0.18, APUNTA - 0.22, C.gris, 0.62],
    ["lentejas", APUNTA, CADUCA + 0.02, C.blanco, 1],
    ["caducado", CADUCA + 0.2, PREGUNTAR - 0.08, C.rojo, 0.86],
    ["cocido", PREGUNTAR + 0.05, 1e9, C.blanco, 1],
  ];
  // Reloj: se vacía, y al volver a preguntar arranca otra vez
  const queda = t < PREGUNTAR + 0.05 ? 1 - clamp01((t - CADAD) / (CADUCA + 0.1 - CADAD)) : ease(t, PREGUNTAR + 0.05, 0.35) * (1 - clamp01((t - PREGUNTAR - 0.4) / 14));

  // Cocina / base de datos
  const ky = pasos(t, YK, [[M3, 1210]]);
  const kh = pasos(t, 150, [[VERBOS[0] - 0.4, 298, 0.35], [M3, 120]]);
  const kc = pasos(t, 75, [[VERBOS[0] - 0.4, 52, 0.35], [M3, 60]]);
  const ki = pasos(t, 84, [[VERBOS[0] - 0.4, 58, 0.35]]);
  const kap = pasos(t, 0, [[M3, 0.75, 0.3], [ELPEL, 0, 0.3]]);
  const esBase = ease(t, BASE - 0.05, 0.2);
  const enCocina: [string, number, number, string][] = [
    ["hoy: lentejas", VEZ, COCINA - 0.2, C.blanco],
    ["quedan lentejas", ELPEL, ACABEN - 0.05, C.gris],
    ["sin lentejas", ACABEN + 0.15, ENTONCES + 0.42, C.rojo],
    ["hoy: cocido", ENTONCES + 0.52, 1e9, C.blanco],
  ];

  // Fran, arriba y abajo
  const ALTO = 806, BAJO = 1030;
  const fy = pasos(t, ALTO, [[VA, BAJO, 0.6], [TREINTA, ALTO, 0.5], [POR + 0.1, BAJO, 0.32], [POR + 0.45, ALTO, 0.32], [POR + 0.8, BAJO, 0.32], [ANDANDO + 0.05, ALTO, 0.4], [ANDANDO + 0.5, BAJO, 0.32], [MISMA - 0.05, ALTO, 0.5], [ASI, BAJO, 0.42], [ASI + 0.46, 880, 0.42]]);
  const lleva = [[VA - 0.05, VEZ, "¿menú?"], [TREINTA, TREINTA + 0.55, "lentejas"], [POR + 0.45, POR + 0.75, "lentejas"], [ANDANDO + 0.05, ANDANDO + 0.42, "lentejas"], [MISMA - 0.05, MISMA + 0.5, "lentejas"], [ASI + 0.46, APUNTA + 0.02, "lentejas"]] as [number, number, string][];
  const lx = pasos(t, 110, [[EN, 230, 0.4]]);

  const n = viajes(t);
  const una = t >= ASI + 0.05;

  return (
    <Fondo>
      <Audio src={staticFile("mix/pizarra-cache.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={262} size={76} out={DOSC} lineas={[
        [pal("La", -1), pal("pizarra", -1, C.cian)],
        [pal("que", 0.3), pal("salva", 0.42), pal("tu", 0.54), pal("web", 0.64)],
      ]} />
      <Escribe y={262} size={66} out={VA - 0.24} lineas={[
        [pal("200", DOSC + 0.24), pal("clientes", DOSC + 0.24), pal("preguntan", PREG)],
        [pal("¿qué", A("que", 1)), pal("hay", A("hay")), pal("hoy", A("hoy")), pal("de", A("de", 0)), pal("menú?", A("menu"))],
      ]} />
      <Escribe y={300} size={66} out={CIEN - 0.42} lineas={[[pal("Fran", VA, C.violeta), pal("va", VA + 0.08), pal("a", VA + 0.16), pal("la", A("la", 1)), pal("cocina", A("cocina", 0))]]} />
      <Escribe y={300} size={66} out={ASI - 0.24} lineas={[[pal("100", CIEN - 0.18, C.rojo), pal("minutos", CIEN, C.rojo), pal("andando", ANDANDO)]]} />
      <Escribe y={300} size={66} out={COCINA - 0.24} lineas={[[pal("Va", ASI), pal("una", UNAVEZ, C.violeta), pal("vez", A("vez", 1), C.violeta), pal("y", A("y", 0)), pal("lo", A("lo", 1)), pal("apunta", APUNTA, C.cian)]]} />
      <Escribe y={300} size={66} out={LAPIZ - 0.18} lineas={[[pal("Cocina", COCINA), pal("=", A("es", 0), C.gris), pal("base", BASE, C.violeta), pal("de", A("de", 1), C.violeta), pal("datos", A("datos"), C.violeta)]]} />
      <Escribe y={300} size={66} out={ELPEL - 0.24} lineas={[[pal("Pizarra", LAPIZ + 0.06), pal("=", A("es", 1), C.gris), pal("caché", CACHE, C.cian)]]} />
      <Escribe y={300} size={66} out={CADAD - 0.24} lineas={[[pal("El", ELPEL), pal("peligro:", A("peligro")), pal("dato", ACABEN - 0.1, C.rojo), pal("viejo", ACABEN + 0.1, C.rojo)]]} />
      <Escribe y={300} size={66} out={ENTONCES - 0.18} lineas={[[pal("Cada", CADAD), pal("dato", A("dato")), pal("caduca", CADUCA, C.cian)]]} />
      <Escribe y={300} size={66} out={SI - 0.18} lineas={[[pal("Y", ENTONCES + 0.06), pal("se", A("se", 2)), pal("vuelve", A("vuelve")), pal("a", A("a", 1)), pal("preguntar", A("a", 1) + 0.16)]]} />
      <Escribe y={262} size={66} out={CTA - 0.24} lineas={[
        [pal("¿Tu", SI + 0.06), pal("web", A("web", 2)), pal("se", A("se", 3)), pal("arrastra?", ARRASTRA, C.rojo)],
        [pal("Pregunta", PREGUNTA), pal("por", PREGUNTA + 0.16), pal("la", PREGUNTA + 0.22), pal("pizarra", A("informatico") + 0.15, C.cian)],
      ]} />
      <Escribe y={262} size={66} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 2))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Caminos y paquetes: van por detrás de las tarjetas */}
      <Flecha de={[lx, 780]} a={[lx, YK - 10]} at={VA - 0.1} out={M3 - 0.1} />
      <Flecha de={[540, 780]} a={[540, 870]} at={M3 + 0.4} />
      <Flecha de={[540, 1104]} a={[540, 1200]} at={M3 + 0.55} />
      {[...VERBOS, CADAV - 0.12, CADAV + 0.06, CADAV + 0.24].map((a, i) => <Paquete key={i} puntos={[[lx, 750], [lx, YK + 30]]} at={a - 0.25} dur={0.45} color={C.violeta} />)}
      {[RAPIDA - 0.1, RAPIDA + 0.35, RESP + 0.3].map((a, i) => (
        <React.Fragment key={i}>
          <Paquete puntos={[[540, 740], [540, 910]]} at={a} dur={0.28} color={C.cian} />
          <Paquete puntos={[[400, 920], [400, 735]]} at={a + 0.2} dur={0.4} color={C.cian} texto="lentejas" />
        </React.Fragment>
      ))}
      {[NO - 0.3, NO + 0.15].map((a, i) => <Paquete key={i} puntos={[[400, 920], [400, 735]]} at={a} dur={0.5} color={C.rojo} texto="lentejas" />)}
      <Paquete puntos={[[540, 1070], [540, 1240]]} at={ENTONCES} dur={0.45} color={C.violeta} />
      <Paquete puntos={[[540, 1240], [540, 1060]]} at={ENTONCES + 0.62} dur={0.45} color={C.violeta} texto="cocido" />
      {[CTA + 0.3, CTA + 1, CTA + 1.7, CTA + 2.4].map((a, i) => (
        <React.Fragment key={i}>
          <Paquete puntos={[[540, 740], [540, 910]]} at={a} dur={0.4} color={C.cian} />
          <Paquete puntos={[[400, 920], [400, 735]]} at={a + 0.35} dur={0.5} color={C.cian} texto="cocido" />
        </React.Fragment>
      ))}

      {/* La ventana de tu web → la sala con 200 clientes → 200 visitas */}
      <Tarjeta x={L} y={cy} w={W} h={ch}>
        <div style={{ position: "absolute", inset: 0, opacity: vis(t, -1, M1) }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 32 + i * 36, top: 36, width: 22, height: 22, borderRadius: 11, background: C.linea }} />)}
          <div style={{ position: "absolute", left: 156, right: 32, top: 20, height: 54, borderRadius: 14, background: C.hueco, fontFamily: MONO, fontWeight: 700, fontSize: 36, lineHeight: "54px", paddingLeft: 24, color: C.gris }}>tu web</div>
          <div style={{ position: "absolute", left: 32, top: 98, width: 858, height: 12, borderRadius: 6, background: C.linea }} />
          <div style={{ position: "absolute", left: 32, top: 98, width: 858 * (0.22 + 0.78 * ease(t, 0.42, 0.6, inOut)), height: 12, borderRadius: 6, background: C.cian }} />
        </div>
        <div style={{ ...centro, left: 30, top: 44, fontFamily: HAND, fontSize: 40, color: C.blanco, opacity: vis(t, M1 + 0.1, WEB - 0.15) }}>200 clientes</div>
        <div style={{ ...centro, left: 30, top: 44, fontFamily: HAND, fontSize: 40, color: C.blanco, opacity: vis(t, WEB) }}>200 visitas</div>
      </Tarjeta>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 200 }, (_, i) => (
          <g key={i} transform={`translate(${L + 48 + (i % 25) * 34.5} ${cy + g0 + Math.floor(i / 25) * gp}) scale(${gs})`} fill={colorDe(i, t)} opacity={ease(t, DOSC + 0.05 + (i / 200) * 0.5, 0.15)}>
            <circle cx={0} cy={0} r={5} />
            <path d="M-9 16v-2a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v2z" />
          </g>
        ))}
      </svg>

      {/* Fran */}
      <Persona x={220} y={fy} nombre="Fran" at={FRAN} out={EN - 0.1} size={100} />
      {lleva.map(([a, b, s], i) => (
        <div key={i} style={{ position: "absolute", left: 288, top: fy + 24, height: 54, boxSizing: "border-box", padding: "0 14px", display: "flex", alignItems: "center", borderRadius: 10, background: C.hueco, border: `3px solid ${C.violeta}`, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.blanco, opacity: ease(t, a, 0.1) * (1 - ease(t, b, 0.12)) }}>{s}</div>
      ))}

      {/* La cocina → la base de datos */}
      <Tarjeta x={L} y={ky} w={W} h={kh} at={FRAN + 0.35} apagada={kap}>
        {[1 - esBase, esBase].map((o, i) => (
          <div key={i} style={{ ...centro, left: 30, top: kc, display: "flex", alignItems: "center", gap: 22, opacity: o, fontFamily: HAND, fontSize: 42, color: C.blanco }}>
            {i ? <Icono n="datos" size={ki} /> : <Olla size={ki} color={C.blanco} />}
            {i ? "Base de datos" : "La cocina"}
          </div>
        ))}
        {enCocina.map(([s, a, b, c]) => <div key={s} style={{ ...centro, right: 30, top: kc, fontFamily: MONO, fontWeight: 700, fontSize: 40, color: c, opacity: vis(t, a, b) }}>{s}</div>)}
      </Tarjeta>
      {["busca", "cuenta", "ordena"].map((s, i) => (
        <Fila key={s} x={L + 30} y={YK + 96 + i * 66} w={W - 60} h={56} izq={s} der={<span style={{ opacity: ease(t, CADAV + i * 0.12, 0.15) }}>× 200</span>} colorDer={C.rojo} at={VERBOS[0] - 0.2} out={M3 - 0.05} apagada={1 - ease(t, VERBOS[i] - 0.05, 0.15)} />
      ))}

      {/* La pizarra → la caché */}
      <Pizarra x={bx} y={by} w={bw} h={bh} marco={marco} op={bop}>
        <div style={{ ...centro, left: 40, top: cabY, fontFamily: HAND, fontSize: cab, color: C.gris, opacity: vis(t, -1, CACHE - 0.2) }}>Menú de hoy</div>
        <div style={{ ...centro, left: 40, top: cabY, fontFamily: HAND, fontSize: 42, color: C.cian, opacity: vis(t, CACHE) }}>Caché</div>
        <div style={{ ...centro, right: 40, top: cabY, fontFamily: HAND, fontSize: 34, color: C.gris, opacity: vis(t, MEMORIA, CADAD - 0.3) }}>memoria rápida</div>
        {enPizarra.map(([s, a, b, c, k], i) => (
          <div key={i} style={{ ...centro, left: platoX, top: platoY, transform: "translate(-50%, -50%)", fontFamily: HAND, fontSize: plato * k, color: c, opacity: 1 - ease(t, b, 0.15), clipPath: `inset(-20% ${100 * (1 - ease(t, a, 0.3))}% -20% -5%)` }}>{s}</div>
        ))}
        <svg width={130} height={130} viewBox="0 0 130 130" style={{ position: "absolute", right: 34, top: 35, opacity: vis(t, CADAD - 0.1) }}>
          <circle cx={65} cy={65} r={50} fill="none" stroke={caducado ? C.rojo : C.linea} strokeWidth={11} />
          <circle cx={65} cy={65} r={50} fill="none" stroke={C.cian} strokeWidth={11} strokeDasharray={`${314.16 * queda} 400`} transform="rotate(-90 65 65)" opacity={queda > 0.005 ? 1 : 0} />
          <path d="M65 65V34" stroke={C.blanco} strokeWidth={7} strokeLinecap="round" transform={`rotate(${360 * queda} 65 65)`} />
          <circle cx={65} cy={65} r={6} fill={C.blanco} />
        </svg>
      </Pizarra>
      <Texto x={580} y={822} size={38} color={C.cian} at={RAPIDA} out={ELPEL - 0.1}>200 lecturas</Texto>
      <Texto x={580} y={822} size={38} color={C.cian} at={PREGUNTA}>200 lecturas</Texto>
      <Texto x={580} y={1150} size={38} color={C.violeta} at={RESP} out={ELPEL - 0.1}>1 viaje</Texto>
      <Texto x={580} y={1150} size={38} color={C.violeta} at={PIZ4 - 0.1}>1 viaje</Texto>

      {/* La cuenta: 200 viajes × 30 s */}
      <Tarjeta x={L} y={1366} w={W} h={120} at={TREINTA - 0.1} out={WEB - 0.15}>
        <div style={{ ...centro, left: 30, top: 58, fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco }}>
          {una ? "1 viaje × 30 s" : `${n} ${n === 1 ? "viaje" : "viajes"} × 30 s = ${n === 200 ? "6.000" : (n * 30).toLocaleString("es-ES", { useGrouping: "always" } as any)} s`}
        </div>
        <div style={{ ...centro, right: 30, top: 58, fontFamily: MONO, fontWeight: 700, fontSize: 64, color: C.rojo, opacity: vis(t, CIEN - 0.02, ASI - 0.17) }}>= 100 min</div>
        <div style={{ ...centro, right: 30, top: 58, fontFamily: MONO, fontWeight: 700, fontSize: 64, color: C.violeta, opacity: vis(t, UNAVEZ) }}>= 30 s</div>
      </Tarjeta>

      {/* Resumen: misma escala, 2,2 px por viaje */}
      <Tarjeta x={L} y={1358} w={W} h={130} at={SI}>
        {[["Sin caché", "200 viajes", 200, C.rojo, ARRASTRA], ["Con caché", "1 viaje", 1, C.violeta, PIZ4 - 0.1]].map(([a, b, v, c, at], i) => (
          <React.Fragment key={i}>
            <div style={{ ...centro, left: 30, top: 37 + i * 53, fontFamily: HAND, fontSize: 34, color: C.blanco }}>{a}</div>
            <div style={{ position: "absolute", left: 226, top: 22 + i * 53, width: 440, height: 30, borderRadius: 3, background: C.caja2 }} />
            <div style={{ position: "absolute", left: 226, top: 22 + i * 53, width: 2.2 * (v as number) * ease(t, at as number, 0.6, inOut), height: 30, background: c as string }} />
            <div style={{ ...centro, right: 30, top: 37 + i * 53, fontFamily: MONO, fontWeight: 700, fontSize: 38, color: c as string, opacity: ease(t, at as number, 0.2) }}>{b}</div>
          </React.Fragment>
        ))}
      </Tarjeta>

      {/* Una sola selección a la vez */}
      <Seleccion x={L} y={470} w={W} h={500} at={PREG - 0.1} out={M2 - 0.22} color={C.blanco} r={26} />
      <Seleccion x={L} y={YK} w={W} h={150} at={A("cocina", 0) - 0.1} out={TREINTA - 0.32} color={C.violeta} r={26} />
      <Seleccion x={L} y={1366} w={W} h={120} at={TREINTA - 0.1} out={ASI - 0.2} color={C.rojo} r={26} />
      <Seleccion x={500} y={850} w={502} h={270} at={APUNTA - 0.1} out={WEB - 0.15} color={C.cian} />
      <Seleccion x={L} y={YK} w={W} h={kh} at={COCINA - 0.1} out={M3 - 0.22} color={C.violeta} r={26} />
      <Seleccion x={230} y={880} w={620} h={220} at={CACHE - 0.1} out={ELPEL - 0.2} color={C.cian} />
      <Seleccion x={L} y={1210} w={W} h={120} at={ACABEN - 0.1} out={LAPIZ3 - 0.3} color={C.rojo} r={26} />
      <Seleccion x={230} y={880} w={620} h={220} at={LAPIZ3 - 0.1} out={CADAD - 0.35} color={C.rojo} />
      <Seleccion x={230} y={880} w={620} h={220} at={CADAD - 0.1} out={ENTONCES} color={C.cian} />
      <Seleccion x={L} y={1210} w={W} h={120} at={ENTONCES + 0.3} out={PREGUNTAR - 0.3} color={C.violeta} r={26} />
      <Seleccion x={230} y={880} w={620} h={220} at={PREGUNTAR - 0.05} out={SI - 0.1} color={C.cian} />
      <Seleccion x={L} y={1358} w={W} h={130} at={ARRASTRA - 0.1} out={PIZ4 - 0.5} color={C.rojo} r={26} />
      <Seleccion x={230} y={880} w={620} h={220} at={PIZ4 - 0.2} color={C.cian} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
