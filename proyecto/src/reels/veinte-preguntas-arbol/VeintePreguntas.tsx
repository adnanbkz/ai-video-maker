// "Veinte preguntas para un millón" · estilo kodekloud · voz de Adnan (lote de 30)
// Un solo dibujo: la barra del 1 al 1.000.000 se parte por la mitad, sus cortes suben y forman un árbol, sus 7 nudos
// caen en fila (1…7), crecen como un palo y acaban recolocados. Todos los árboles son de búsqueda: izquierda menor, derecha mayor.
// Colores: cian = Leo y lo que sigue en juego, rojo = el palo y lo que rompe la regla, ámbar = lo que cuesta guardar.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const MILLON = A("millon", 0);
const LO = A("lo");
const VEINTE = A("20|veinte");
const LEO = A("leo");
const PASA = A("pasa");
const Q500 = A("500");
const Y1 = A("y", 1);
const TIRADO = A("tirado");
const MITAD = A("mitad", 0);
const REPITE = A("repite");
const TIRA = A("tira");
const ASI = A("asi");
const PROG = A("programas");
const ARBOL = A("arbol", 0);
const DESVIO = A("desvio");
const DESCARTA = A("descarta");
const MEDIA = A("media");
const PERO = A("pero", 0);
const METES = A("metes");
const ORDEN = A("orden");
const ARBOL2 = A("arbol", 1);
const PALO = A("palo");
const RAMAS = A("dramas|ramas");
const NO = A("no", 0);
const NADA = A("nada");
const TARDAR = A("tardar");
const MILLON2 = A("millon", 1);
const POR = A("por");
const ARBOLES = A("arboles");
const SE = A("se");
const RECO = A("recolocan");
const AVL = A("avl");
const DEJA = A("deja");
const LADO = A("lado");
const SAQUE = A("saque");
const UN6 = A("un", 5);
const GUARDAR = A("guardar");
const CUESTA = A("cuesta");
const ALGO = A("algo");
const MAS = A("mas", 1);
const PERO2 = A("pero", 1);
const ENC = A("encuentras");
const ENS = A("enseguida");
const JUEGO = A("juego");
const ALGUIEN = A("alguien");
const CTA = A("sigueme");
const FRASE = A("para"); // Leo cierra el juego: respuesta al gancho

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const X = (f: number) => L + W * f; // valor (0–1 millón) → x de la barra

// ---------- las 20 preguntas ----------
const SECRETO = 0.330086;
const RANGOS: [number, number][] = [[0, 1]];
for (let k = 0; k < 6; k++) {
  const [a, b] = RANGOS[k], m = (a + b) / 2;
  RANGOS.push(SECRETO > m ? [m, b] : [a, m]);
}
const TK = [TIRADO - 0.05, TIRA, ...Array.from({ length: 18 }, (_, i) => ASI - 0.1 + i * 0.045)]; // cuándo cae cada mitad
const mil = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---------- los 7 nudos ----------
const TREE = PROG + 0.42; // la barra baja y empieza a subir el árbol
const LY = [590, 750, 910, 1070]; // alturas de los niveles
const COLA = 1400, COLA2 = 1225; // la fila de espera
const colaX = (i: number) => 150 + i * 130;
const F = [1, 2, 3, 4, 5, 6, 7].map((v) => v / 8);
const NIVEL = [2, 1, 2, 0, 2, 1, 2];
const YT = [560, 730, 900];
const SUBE = NIVEL.map((n) => TREE + 0.12 + n * 0.17);
const PX = (i: number) => 200 + i * 95, PY = (i: number) => 540 + i * 105; // el palo
const T1 = A("uno", 1) - 0.2, T2 = A("dos") - 0.2, T3 = A("tres") - 0.2;
const TP = [T1, T2, T3, ARBOL2 - 0.12, ARBOL2 + 0.1, ARBOL2 + 0.32, ARBOL2 + 0.54]; // entran en el palo
const ROT = RECO - 0.05; // giro 1-2-3
const I4 = AVL + 0.35, I5 = LADO - 0.35, R5 = UN6 - 0.05; // 5 rompe la regla y se corrige
const I6 = GUARDAR - 0.12, R6 = CUESTA - 0.02, I7 = ALGO + 0.08, R7 = MAS + 0.18;
const FIN = JUEGO - 0.32;
const x8 = (n: number) => X(n / 16); // rejilla fina para el cuarto nivel
const DX = (f: number) => 777 + (f - 0.5) * 420; // árbol pequeño, columna derecha
const DY = [700, 820, 940];

type K = [number, number, number];
const CLAVES: K[][] = [
  /* 1 */ [[PERO, colaX(0), COLA], [TP[0], PX(0), PY(0)], [POR, x8(4), LY[0]], [ROT, x8(4), LY[1]], [R6, x8(2), LY[2]]],
  /* 2 */ [[PERO, colaX(1), COLA], [TP[1], PX(1), PY(1)], [POR, x8(8), LY[1]], [ROT, x8(8), LY[0]], [R6, x8(4), LY[1]]],
  /* 3 */ [[PERO, colaX(2), COLA], [TP[2], PX(2), PY(2)], [POR, x8(12), LY[2]], [ROT, x8(12), LY[1]], [R5, x8(10), LY[2]], [R6, x8(6), LY[2]]],
  /* 4 */ [[PERO, colaX(3), COLA], [TP[3], PX(3), PY(3)], [POR, colaX(3), COLA2], [I4, x8(14), LY[2]], [R5, x8(12), LY[1]], [R6, x8(8), LY[0]]],
  /* 5 */ [[PERO, colaX(4), COLA], [TP[4], PX(4), PY(4)], [POR, colaX(4), COLA2], [I5, x8(15), LY[3]], [R5, x8(14), LY[2]], [R6, x8(12), LY[1]], [R7, x8(10), LY[2]]],
  /* 6 */ [[PERO, colaX(5), COLA], [TP[5], PX(5), PY(5)], [POR, colaX(5), COLA2], [I6, x8(15), LY[3]], [R6, x8(14), LY[2]], [R7, x8(12), LY[1]]],
  /* 7 */ [[PERO, colaX(6), COLA], [TP[6], PX(6), PY(6)], [POR, colaX(6), COLA2], [I7, x8(15), LY[3]], [R7, x8(14), LY[2]]],
];
CLAVES.forEach((c, i) => c.push([FIN, DX(F[i]), DY[NIVEL[i]]]));

// Aristas [padre, hijo, entra, sale]
const ARISTAS: [number, number, number, number][] = [
  [4, 2, SUBE[1], PERO - 0.05], [4, 6, SUBE[1], PERO - 0.05], [2, 1, SUBE[0], PERO - 0.05], [2, 3, SUBE[0], PERO - 0.05], [6, 5, SUBE[0], PERO - 0.05], [6, 7, SUBE[0], PERO - 0.05],
  [1, 2, TP[1] + 0.28, 99], [2, 3, TP[2] + 0.28, R5 + 0.1],
  [3, 4, TP[3] + 0.28, POR - 0.1], [4, 5, TP[4] + 0.28, POR - 0.1], [5, 6, TP[5] + 0.28, POR - 0.1], [6, 7, TP[6] + 0.28, POR - 0.1],
  [3, 4, I4 + 0.3, R6 + 0.1], [4, 5, I5 + 0.3, R7 + 0.1], [2, 4, R5 + 0.2, 99], [5, 6, I6 + 0.3, 99], [2, 3, R6 + 0.2, 99], [6, 7, I7 + 0.3, 99], [4, 6, R7 + 0.2, 99],
];

export const VeintePreguntas: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- barra ----------
  const k = TK.filter((x) => t >= x).length;
  const by = tramo(t, TREE - 0.1, 840, 1120), bh = tramo(t, TREE - 0.1, 130, 80);
  const luz = (f: number) => {
    // fase de preguntas: lo tirado se apaga; en el árbol vuelve a encenderse y lo apaga cada desvío
    const enc = ease(t, TREE - 0.1, 0.3);
    let q = 1;
    RANGOS.forEach(([a, b], i) => { if (i > 0 && (f < a || f > b)) q = Math.min(q, 1 - ease(t, TK[i - 1], 0.25)); });
    const r = f > 0.5 ? ease(t, DESCARTA, 0.3) : f < 0.25 ? ease(t, MEDIA + 0.05, 0.3) : 0;
    return t < TREE - 0.1 ? q : Math.max(q * (1 - enc), enc) * (1 - r);
  };
  const barraVis = 1 - ease(t, PERO - 0.05, 0.25);

  // ---------- nudos ----------
  const pos = (i: number) => {
    const n = i - 1;
    let x = X(F[n]), y = tramo(t, SUBE[n], 1160, YT[NIVEL[n]], 0.4);
    for (const [k0, kx, ky] of CLAVES[n]) {
      const sube = [I4, I5, I6, I7].includes(k0); // sale de la fila hacia arriba y luego se aparta: no pisa a los que esperan
      x = tramo(t, k0 + (sube ? 0.14 : 0), x, kx, sube ? 0.28 : 0.42);
      y = tramo(t, k0, y, ky, sube ? 0.3 : 0.42);
    }
    return { x, y };
  };
  const P = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i ? pos(i) : { x: 0, y: 0 }));
  const red = tramo(t, PERO, 0, 1, 0.42); // de etiqueta de corte a nudo redondo
  const mini = tramo(t, FIN, 0, 1, 0.42);
  const nw = 150 + (88 - 150) * red - 30 * mini, nh = 72 + 16 * red - 30 * mini;
  const paloRojo = (i: number) => (t >= PALO - 0.05 && t < (i <= 3 ? ROT + 0.3 : POR));
  const rompe = t >= SAQUE - 0.05 && t < R5 + 0.28;
  const cuesta = (i: number) => (i === 6 && t >= I6 && t < ENC - 0.02) || (i >= 2 && i <= 5 && t >= R6 && t < ENC - 0.02) || (i === 1 && t >= R6 && t < R7) || (i === 7 && t >= I7 && t < ENC - 0.02);
  const busca = t >= ENC - 0.1 && t < FIN;
  const enRuta = (i: number) => busca && ((i === 4) || (i === 6 && t >= ENC + 0.22) || (i === 5 && t >= ENS - 0.05));
  const PASO = 0.27, CARRERA = CTA + 0.75; // en el resumen: mismo paso en los dos
  const llegaA = (n: number) => t >= CARRERA + n * PASO;
  const rutaFin: Record<number, number> = { 4: 0, 6: 1, 7: 2 };
  const colorNudo = (i: number) =>
    paloRojo(i) ? C.rojo : rompe && i >= 3 && i <= 5 ? C.rojo : cuesta(i) ? C.ambar : enRuta(i) ? C.cian : t >= FIN && rutaFin[i] !== undefined && llegaA(rutaFin[i]) ? C.cian : undefined;
  const apaga = (i: number) => {
    const f = F[i - 1];
    if (t < PERO) return f > 0.5 ? ease(t, DESCARTA, 0.3) : f < 0.25 ? ease(t, MEDIA + 0.05, 0.3) : 0;
    const vuelve = 1 - ease(t, PERO, 0.3);
    const cola = f > 0.5 || f < 0.25 ? vuelve : 0;
    const b = i <= 3 ? ease(t, ENC + 0.22, 0.25) - ease(t, FIN, 0.3) : i === 7 ? ease(t, ENS, 0.25) - ease(t, FIN, 0.3) : 0;
    return Math.max(cola, b);
  };

  // Recorrido de la selección (el buscador)
  const salto = (ks: K[]) => ks.reduce((p, [k0, x, y], i) => (i ? { x: tramo(t, k0, p.x, x, 0.25), y: tramo(t, k0, p.y, y, 0.25) } : { x, y }), { x: 0, y: 0 });
  const sArbol = salto([[0, X(0.5), YT[0]], [DESVIO - 0.05, X(0.25), YT[1]], [MEDIA - 0.15, X(0.375), YT[2]]]);
  const pasoP = (TARDAR - NO) / 7;
  const sPalo = salto([...[0, 1, 2, 3, 4, 5, 6].map((i): K => [NO + i * pasoP - 0.05, PX(i), PY(i)]), [MILLON2 - 0.12, 890, 1335]]);
  const aMillon = ease(t, MILLON2 - 0.15, 0.25);
  const pasos = t < NO + 6 * pasoP + 0.1 ? Math.max(1, Math.min(7, Math.floor((t - NO + 0.05) / pasoP) + 1)) : t >= MILLON2 ? 1000000 : Math.round(7 * Math.pow(1000000 / 7, Math.min(1, Math.max(0, (t - (NO + 6 * pasoP + 0.1)) / (MILLON2 - (NO + 6 * pasoP + 0.1))))));
  const sBusca = salto([[0, x8(8), LY[0]], [ENC + 0.2, x8(12), LY[1]], [ENS - 0.08, x8(10), LY[2]]]);

  const nivDer = t < I4 + 0.35 ? 1 : t < I5 + 0.35 ? 2 : t < R5 + 0.28 ? 3 : 2;
  const cajaQ = (n: number) => t >= [PASA - 0.1, REPITE][n];
  const q = 48;

  return (
    <Fondo>
      <Audio src={staticFile("mix/veinte-preguntas-arbol.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={70} out={PASA - 0.34} lineas={[
        [pal("Piensa", -1), pal("un", A("un", 0)), pal("número:", A("numero"))],
        [pal("lo", LO), pal("saco", A("saco")), pal("en", VEINTE - 0.1), pal("20", VEINTE, C.cian), pal("preguntas", VEINTE + 0.08, C.cian)],
      ]} />
      <Escribe y={280} size={70} out={ASI - 0.24} lineas={[
        [pal("Cada", PASA - 0.1), pal("pregunta,", PASA + 0.05)],
        [pal("la", A("la")), pal("mitad", MITAD), pal("fuera", MITAD + 0.15)],
      ]} />
      <Escribe y={300} size={70} out={A("en", 1) - 0.24} lineas={[[pal("Así", ASI), pal("guardan", A("guardan")), pal("los", A("los", 0)), pal("datos", A("datos"))]]} />
      <Escribe y={280} size={66} out={METES - 0.24} lineas={[
        [pal("Un", A("un", 1)), pal("árbol:", ARBOL), pal("cada", A("cada")), pal("desvío", DESVIO, C.cian)],
        [pal("descarta", DESCARTA), pal("media", MEDIA), pal("lista", MEDIA + 0.12)],
      ]} />
      <Escribe y={300} size={70} out={ARBOL2 - 0.24} lineas={[[pal("Si", METES), pal("los", METES + 0.05), pal("metes", METES + 0.1), pal("en", A("en", 2)), pal("orden…", ORDEN)]]} />
      <Escribe y={300} size={70} out={NO - 0.24} lineas={[[pal("Crece", ARBOL2), pal("como", ARBOL2 + 0.3), pal("un", PALO - 0.2, C.rojo), pal("palo", PALO - 0.1, C.rojo)]]} />
      <Escribe y={300} size={70} out={ARBOLES - 0.5} lineas={[[pal("No", NO), pal("descartas", A("descartas")), pal("nada", NADA, C.rojo)]]} />
      <Escribe y={280} size={66} out={AVL - 0.24} lineas={[
        [pal("Hay", ARBOLES - 0.14), pal("árboles", ARBOLES), pal("que", A("que", 0))],
        [pal("se", SE), pal("recolocan", RECO), pal("solos", A("solos"))],
      ]} />
      <Escribe y={280} size={66} out={GUARDAR - 0.24} lineas={[
        [pal("AVL:", AVL), pal("como", DEJA), pal("mucho,", DEJA + 0.15)],
        [pal("un", SAQUE), pal("nivel", SAQUE + 0.1), pal("de", SAQUE + 0.2), pal("diferencia", SAQUE + 0.28)],
      ]} />
      <Escribe y={280} size={64} out={JUEGO - 0.24} lineas={[
        [pal("Guardar", GUARDAR), pal("cuesta", CUESTA), pal("algo", ALGO, C.ambar), pal("más,", MAS, C.ambar)],
        [pal("pero", PERO2), pal("encuentras", ENC), pal("enseguida", ENS - 0.2, C.cian)],
      ]} />
      <Escribe y={300} size={70} out={CTA - 0.2} lineas={[[pal("Pruébalo", JUEGO), pal("con", JUEGO + 0.12), pal("alguien", JUEGO + 0.22)]]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA + 0.04), pal("en", A("en", 3))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Leo y su pregunta */}
      <Persona x={160} y={478} nombre="Leo" color={C.cian} size={104} at={LEO - 0.05} out={TREE - 0.25} />
      <Tarjeta x={290} y={494} w={712} h={120} at={LEO + 0.05} out={TREE - 0.25}>
        <div style={{ position: "absolute", left: 32, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: q, color: C.blanco }}>
          {cajaQ(1) ? (t >= TK[2] ? <span style={{ fontFamily: HAND, fontWeight: 400, fontSize: 42 }}>…y así hasta la 20</span> : "¿pasa de 250.000?") : <><span>¿pasa de&nbsp;</span><span style={{ opacity: ease(t, Q500 - 0.05, 0.2) }}>500.000?</span></>}
        </div>
        <div style={{ position: "absolute", right: 32, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 16, opacity: (cajaQ(1) ? ease(t, REPITE + 0.25, 0.15) : ease(t, Y1 - 0.1, 0.15)) * (t >= TK[2] ? 0 : 1) }}>
          <span style={{ fontFamily: HAND, fontSize: 38, color: C.gris }}>tú:</span>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 54, color: C.cian }}>{cajaQ(1) ? "sí" : "no"}</span>
        </div>
      </Tarjeta>

      {/* Tu número, escondido en la barra */}
      {(() => {
        const g = tramo(t, LEO - 0.15, 190, 88), op = 1 - ease(t, TREE - 0.25, 0.2), cx = X(SECRETO), bot = 800;
        return (
          <div style={{ opacity: op }}>
            <div style={{ position: "absolute", left: cx - 3, top: bot, width: 6, height: 40, background: C.blanco }} />
            <div style={{ position: "absolute", left: cx - g / 2, top: bot - g, width: g, height: g, boxSizing: "border-box", borderRadius: 18, background: C.caja, border: `4px solid ${C.blanco}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: g * 0.68, lineHeight: 1, color: C.blanco }}>?</div>
            <Texto x={cx + g / 2 + 26} y={bot - g / 2} size={42} color={C.gris}>tu número</Texto>
          </div>
        );
      })()}

      {/* La barra: 64 segmentos entre el 1 y el 1.000.000 */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: barraVis }}>
        {F.map((f, i) => NIVEL[i] === 2 ? [-1, 1].map((d) => <line key={`${i}${d}`} x1={X(f)} y1={YT[2]} x2={X(f + d / 16)} y2={by} stroke={C.flecha} strokeWidth={4} opacity={ease(t, SUBE[i] + 0.3, 0.2) * (0.2 + 0.8 * luz(f + d / 16))} />) : null)}
        {Array.from({ length: 64 }, (_, i) => {
          const l = luz((i + 0.5) / 64);
          return <g key={i}><rect x={X(i / 64) + 1.5} y={by} width={W / 64 - 3} height={bh} rx={4} fill={C.linea} opacity={0.75} /><rect x={X(i / 64) + 1.5} y={by} width={W / 64 - 3} height={bh} rx={4} fill={C.cian} opacity={l} /></g>;
        })}
        {/* los cortes: por dónde parte cada pregunta */}
        {[[0.5, Q500], [0.25, REPITE + 0.05]].map(([f, a]) => <line key={f} x1={X(f)} x2={X(f)} y1={by - 18} y2={by - 18 + (bh + 36) * ease(t, a, 0.3)} stroke={C.blanco} strokeWidth={6} opacity={vis(t, a, TREE - 0.1)} />)}
      </svg>
      <div style={{ opacity: barraVis }}>
        <Texto x={L} y={by + bh + 38} size={38} tipo="dato" color={C.gris}>1</Texto>
        <Texto x={L + W} y={by + bh + 38} size={38} tipo="dato" ancla="der" color={C.gris}>1.000.000</Texto>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1066, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 24, opacity: vis(t, MILLON, TREE - 0.25) }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 100, lineHeight: 1, color: C.cian }}>{mil(Math.ceil(1000000 / 2 ** k))}</span>
        <span style={{ fontFamily: HAND, fontSize: 40, color: C.gris }}>{k === 20 ? "posible" : "posibles"}</span>
      </div>

      {/* 20 preguntas */}
      <Texto x={L} y={1258} size={40} color={C.blanco} at={LO - 0.05} out={TREE - 0.25}>preguntas</Texto>
      <Texto x={L + W} y={1258} size={44} tipo="dato" ancla="der" at={VEINTE - 0.05} out={TREE - 0.25}>{Math.max(k, t >= PASA ? 1 : 0, t >= REPITE ? 2 : 0)} de 20</Texto>
      <div style={{ position: "absolute", left: L, top: 1296, width: W, height: 52, display: "flex", gap: 8, opacity: vis(t, LO - 0.05, TREE - 0.25) }}>
        {Array.from({ length: 20 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 7, background: i < Math.max(k, t >= PASA ? 1 : 0, t >= REPITE ? 2 : 0) ? C.blanco : C.linea, opacity: ease(t, LO + i * 0.025, 0.12) }} />)}
      </div>

      {/* Resumen: dos columnas iguales */}
      <Tarjeta x={L} y={500} w={450} h={740} at={FIN + 0.12}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: HAND, fontSize: 44, lineHeight: 1.1, color: C.rojo }}>Un palo</div>
      </Tarjeta>
      <Tarjeta x={552} y={500} w={450} h={740} at={FIN + 0.12}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: HAND, fontSize: 44, lineHeight: 1.1, color: C.cian }}>Un árbol AVL</div>
      </Tarjeta>

      {/* Ramas y nudos */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {ARISTAS.map(([a, b, e, sal], i) => {
          const op = ease(t, e, 0.2) * (1 - ease(t, sal, 0.2));
          if (op <= 0) return null;
          const rojo = paloRojo(b) && paloRojo(a), rot = rompe && a >= 3 && b >= 3, am = cuesta(a) && cuesta(b);
          const ruta = (enRuta(a) && enRuta(b)) || (t >= FIN && rutaFin[a] !== undefined && rutaFin[b] !== undefined && llegaA(rutaFin[b]));
          return <line key={i} x1={P[a].x} y1={P[a].y} x2={P[b].x} y2={P[b].y} stroke={rojo || rot ? C.rojo : am ? C.ambar : ruta ? C.cian : C.flecha} strokeWidth={5} opacity={op * (1 - 0.75 * Math.max(apaga(a), apaga(b)))} />;
        })}
        {/* sin ramas: el hueco de la izquierda siempre vacío */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const op = vis(t, RAMAS - 0.1 + i * 0.05, POR - 0.15);
          return <g key={i} opacity={op}><line x1={PX(i)} y1={PY(i)} x2={PX(i) - 72} y2={PY(i) + 80} stroke={C.flecha} strokeWidth={4} strokeDasharray="8 9" /><circle cx={PX(i) - 90} cy={PY(i) + 100} r={27} fill={C.fondo} stroke={C.flecha} strokeWidth={4} strokeDasharray="8 9" /></g>;
        })}
        {/* …y sigue hasta el último */}
        <line x1={PX(6)} y1={PY(6)} x2={890} y2={1335} stroke={C.rojo} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={vis(t, TARDAR - 0.2, POR - 0.15)} />
      </svg>
      <div style={{ position: "absolute", left: 790, top: 1299, width: 200, height: 72, boxSizing: "border-box", borderRadius: 36, background: C.caja2, border: `4px solid ${C.rojo}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanco, opacity: vis(t, TARDAR - 0.1, POR - 0.15) }}>1.000.000</div>

      {/* La copia que se queda en palo, para comparar */}
      {t >= FIN ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: ease(t, FIN + 0.36, 0.2) }}>
            {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={153 + i * 50} y1={650 + i * 57} x2={203 + i * 50} y2={707 + i * 57} stroke={llegaA(i + 1) ? C.rojo : C.flecha} strokeWidth={5} />)}
          </svg>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ position: "absolute", left: tramo(t, FIN, x8((i + 1) * 2), 153 + i * 50) - nw / 2, top: tramo(t, FIN, LY[NIVEL[i]], 650 + i * 57) - nh / 2, width: nw, height: nh, boxSizing: "border-box", borderRadius: nw / 2, background: C.caja2, border: `4px solid ${llegaA(i) ? C.rojo : C.flecha}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 48 - 14 * mini, lineHeight: 1, color: C.blanco }}>{i + 1}</div>
          ))}
        </>
      ) : null}
      {[1, 2, 3, 4, 5, 6, 7].map((i) => {
        const op = ease(t, SUBE[i - 1], 0.15), c = colorNudo(i);
        const w = nw * (0.1 + 0.9 * ease(t, SUBE[i - 1], 0.2));
        return (
          <div key={i} style={{ position: "absolute", left: P[i].x - w / 2, top: P[i].y - nh / 2, width: w, height: nh, boxSizing: "border-box", borderRadius: 16 + 28 * red, background: C.caja2, border: `4px solid ${c ?? C.flecha}`, opacity: op, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.72 * apaga(i), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, lineHeight: 1, color: C.blanco }}>
              <span style={{ position: "absolute", fontSize: 34, opacity: ease(t, SUBE[i - 1] + 0.06, 0.12) * (1 - ease(t, PERO, 0.15)) }}>{mil(i * 125000)}</span>
              <span style={{ position: "absolute", fontSize: 48 - 14 * mini, opacity: ease(t, PERO + 0.2, 0.2) }}>{i}</span>
            </div>
          </div>
        );
      })}

      <Texto x={303} y={1112} size={78} tipo="dato" ancla="centro" color={C.rojo} at={ALGUIEN - 0.05}>1.000.000</Texto>
      <Texto x={303} y={1184} size={36} ancla="centro" color={C.gris} at={ALGUIEN}>pasos como mucho</Texto>
      <Texto x={777} y={1184} size={36} ancla="centro" color={C.gris} at={FIN + 0.35}>pasos, más o menos</Texto>

      {/* Pasos en el palo */}
      <Texto x={L} y={1290} size={96} tipo="dato" color={C.rojo} at={NO - 0.05} out={POR - 0.15}>{mil(pasos)}</Texto>
      <Texto x={L} y={1372} size={42} color={C.gris} at={NO - 0.05} out={POR - 0.15}>{pasos === 1 ? "paso" : "pasos"}</Texto>

      {/* 20 pasos con el árbol recolocado: luego baja a su columna */}
      <Texto x={tramo(t, FIN, 540, 777)} y={tramo(t, FIN, 1130, 1112)} size={tramo(t, FIN, 130, 78)} tipo="dato" ancla="centro" color={C.cian} at={ENC + 0.1}>20</Texto>
      <Texto x={540} y={1232} size={42} ancla="centro" color={C.gris} at={ENC + 0.15} out={FIN - 0.05}>pasos, aunque haya un millón</Texto>

      {/* Niveles de cada lado */}
      <Fila x={L} y={1340} w={450} h={92} izq={<span style={{ fontFamily: HAND, fontWeight: 400 }}>izquierda</span>} der="1 nivel" colorDer={C.blanco} at={AVL - 0.05} out={GUARDAR - 0.25} />
      <Fila x={552} y={1340} w={450} h={92} izq={<span style={{ fontFamily: HAND, fontWeight: 400 }}>derecha</span>} der={nivDer === 1 ? "1 nivel" : `${nivDer} niveles`} colorDer={nivDer === 3 && t >= SAQUE - 0.05 ? C.rojo : C.blanco} at={AVL - 0.05} out={GUARDAR - 0.25} />

      {/* El juego, para probarlo */}
      <Persona x={150} y={1282} nombre="Leo" color={C.cian} size={92} at={JUEGO - 0.05} />
      <Tarjeta x={252} y={1294} w={750} h={112} at={JUEGO}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.blanco, opacity: 1 - ease(t, FRASE, 0.2) }}>¿pasa de 500.000?</div>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "pre", fontFamily: HAND, fontSize: 42, color: C.blanco, opacity: ease(t, FRASE + 0.1, 0.2) }}>tu número, en <span style={{ color: C.cian }}>20 preguntas</span></div>
      </Tarjeta>

      {/* Una sola selección a la vez */}
      <Seleccion x={290} y={494} w={712} h={120} at={LEO + 0.1} out={TIRADO - 0.3} color={C.cian} r={26} />
      <Seleccion x={X(0)} y={840} w={W / 2} h={130} at={TIRADO - 0.05} out={REPITE - 0.25} color={C.blanco} r={14} />
      <Seleccion x={X(0.25)} y={840} w={W / 4} h={130} at={TIRA - 0.02} out={TK[2] - 0.2} color={C.blanco} r={14} />
      <Seleccion x={sArbol.x - 75} y={sArbol.y - 36} w={150} h={72} at={ARBOL + 0.2} out={PERO - 0.15} color={C.cian} r={20} />
      <Seleccion x={sPalo.x - 44 - 56 * aMillon} y={sPalo.y - 44 + 8 * aMillon} w={88 + 112 * aMillon} h={88 - 16 * aMillon} at={NO - 0.1} out={POR - 0.15} color={C.blanco} r={50} />
      <Seleccion x={P[2].x - 44} y={P[2].y - 44} w={88} h={88} at={SE - 0.1} out={A("solos") + 0.35} color={C.blanco} r={50} />
      <Seleccion x={552} y={1340} w={450} h={92} at={LADO} out={GUARDAR - 0.3} color={rompe ? C.rojo : C.blanco} r={18} />
      <Seleccion x={P[4].x - 44} y={P[4].y - 44} w={88} h={88} at={R6 - 0.1} out={MAS + 0.05} color={C.ambar} r={50} />
      <Seleccion x={sBusca.x - 44} y={sBusca.y - 44} w={88} h={88} at={ENC - 0.1} out={FIN - 0.2} color={C.cian} r={50} />
      <Seleccion x={252} y={1294} w={750} h={112} at={JUEGO + 0.1} out={CTA - 0.2} color={C.cian} r={26} />
      <Seleccion x={552} y={500} w={450} h={740} at={CTA + 0.05} color={C.cian} r={28} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
