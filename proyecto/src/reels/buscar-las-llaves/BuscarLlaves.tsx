// "¿Cómo buscas las llaves?" · estilo kodekloud · voz de Adnan (guion 9 del lote de 30)
// Un solo dibujo: la casa de Sara en planta. Se recorre, se duplica para comparar los dos órdenes y, por un momento, se
// convierte en árbol. Relleno = ya mirado; hueco = no hizo falta mirarlo.
// Colores: cian = por habitaciones (anchura), violeta = cajón a cajón (profundidad), ámbar = las llaves.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const HAB = A("habitaciones", 0);
const CAJ = [A("cajon", 0), A("cajon", 1)];
const SARA = A("sara");
const NOMBRES = [A("cocina", 0), A("salon"), A("dormitorio")];
const DOS_CAJ = A("dos", 0);
const PUEDE = A("puede");
const VISTAZO = A("vistazo");
const HAB2 = A("habitaciones", 1);
const LUEGO = A("cajones", 1);
const SI = A("si", 0);
const ESTAN = A("estan", 0);
const CAMA = A("cama", 0);
const TERCERA = A("tercera");
const O = A("o", 1);
const CADA = A("cada", 1);
const PASAR = A("pasar");
const ASI = A("asi");
const CAMA2 = A("cama", 1);
const SEPTIMA = A("septima");
const VUELA = A("en", 2); // "en el primer cajón": las llaves cambian de sitio
const PRIMER = A("primer");
const CAJON3 = A("cajon", 2);
const SE = A("se");
const ESTA = A("esta");
const DOS = A("dos", 1);
const OTRA = A("otra", 1);
const CUATRO = A("cuatro");
const LOS = A("los", 1);
const ORD = A("ordenadores");
const ANCHURA = A("anchura");
const PROF = A("profundidad");
const NINGUNA = A("ninguna");
const SIEMPRE = A("siempre");
const CUAL = A("cual");
const CTA = A("sigueme");

const PARTE = O - 0.08; // la casa se duplica
const ARBOL = ORD - 0.1;
const CASA = PROF + 0.5; // el árbol vuelve a ser casa

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924, RW = W / 3;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- medidas del plano: k = 0 grande y solo, k = 1 pequeño y por parejas ----------
type Geo = { y: number; h: number; k: number; u: number };
const medidas = ({ y, k }: Geo) => ({
  nombre: y + mix(58, 34, k),
  sNombre: mix(44, 36, k),
  muebleY: y + mix(104, 60, k),
  esc: mix(1.34, 0.68, k),
  fila: y + mix(400, 198, k), // a esta altura están las puertas
  carril: y + mix(464, 233, k),
  cajY: y + mix(488, 242, k),
  cajH: mix(188, 92, k),
  r: mix(32, 26, k),
});
const cajX = (hab: number, c: number) => L + RW * hab + 18 + c * 144;

// Orden de los 9 sitios: [habitación, cajón | -1]
type Sitio = [number, number];
const ANCHO: Sitio[] = [[0, -1], [1, -1], [2, -1], [0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]];
const HONDO: Sitio[] = [[0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1], [2, -1], [2, 0], [2, 1]];

const ficha = (g: Geo, [hab, c]: Sitio): [number, number] => {
  const m = medidas(g);
  const cx = L + RW * hab + RW / 2;
  return c < 0
    ? [cx, mix(m.fila, g.y + 172, g.u)]
    : [mix(cajX(hab, c) + 92, cx + (c ? 64 : -64), g.u), mix(m.cajY + m.cajH * 0.42, g.y + 300, g.u)];
};
const camaXY = (g: Geo): [number, number] => {
  const m = medidas(g);
  return [L + RW * 2.5 + 26 * m.esc, m.muebleY + 75 * m.esc];
};
const cajonXY = (g: Geo): [number, number] => {
  const m = medidas(g);
  return [mix(cajX(0, 0) + 34, L + RW / 2 - 128, g.u), mix(m.cajY + m.cajH * 0.42, g.y + 300, g.u)];
};

// ---------- dibujos propios ----------
const Llave: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 100})`} fill="none" stroke={C.ambar} strokeWidth={w > 130 ? 7 : 11} strokeLinecap="round" strokeLinejoin="round">
    <circle cx={-26} cy={0} r={20} />
    <path d="M-6 0 H46 M46 0 V17 M28 0 V13" />
  </g>
);

const Mueble: React.FC<{ hab: number; x: number; y: number; esc: number; color: string }> = ({ hab, x, y, esc, color }) => (
  <g transform={`translate(${x} ${y}) scale(${esc})`} fill="none" stroke={color} strokeWidth={3.4 / Math.sqrt(esc)} strokeLinecap="round" strokeLinejoin="round">
    {hab === 0 ? (
      <>
        <path d="M-86 14 H86 V72 H-34 V136 H-86 Z" fill={C.caja2} />
        <rect x={-74} y={82} width={28} height={42} rx={6} />
        <circle cx={14} cy={30} r={8} /><circle cx={42} cy={30} r={8} /><circle cx={14} cy={55} r={8} /><circle cx={42} cy={55} r={8} />
      </>
    ) : hab === 1 ? (
      <>
        <rect x={-86} y={14} width={172} height={62} rx={12} fill={C.caja2} />
        <path d="M-64 34 H64 M-64 34 V76 M64 34 V76 M0 34 V76" />
        <rect x={-44} y={98} width={88} height={36} rx={8} fill={C.caja2} />
      </>
    ) : (
      <>
        <rect x={-88} y={14} width={176} height={122} rx={10} fill={C.caja2} />
        <rect x={-76} y={26} width={36} height={44} rx={8} /><rect x={-76} y={80} width={36} height={44} rx={8} />
        <path d="M-28 14 V136" />
      </>
    )}
  </g>
);

type Fases = { hueco: number[]; caso1: number[]; caso2: number[]; reinicio: number };

const Plano: React.FC<{ g: Geo; orden: Sitio[]; color: string; f: Fases; op?: number; llave: [number, number, number]; aviso: number }> = ({ g, orden, color, f, op = 1, llave, aviso }) => {
  const { t } = useT();
  const m = medidas(g);
  const casa = 1 - g.u;
  const abajo = g.y + g.h;
  const muro = "#77777D";
  const caso = t < f.reinicio ? f.caso1 : f.caso2;
  const limpia = t < f.reinicio ? 1 - ease(t, f.reinicio - 0.2, 0.2) : 1;
  const pA = m.fila - m.r - 6, pB = m.carril + 7; // hueco de las puertas

  // Camino por dentro de la casa: por las puertas, y del centro de la habitación a sus cajones
  const seg = (i: number): [number, number][] => {
    const a = ficha(g, orden[i - 1]), b = ficha(g, orden[i]);
    const [, ca] = orden[i - 1], [, cb] = orden[i];
    if (ca < 0 && cb >= 0 && orden[i - 1][0] !== orden[i][0]) return [a, [a[0], m.carril], [b[0], m.carril], b];
    if (ca < 0 && cb >= 0) return [a, [b[0], a[1]], b];
    if (ca >= 0 && cb < 0) return [a, [a[0], b[1]], b];
    return [a, b];
  };

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
      <rect x={L} y={g.y} width={W} height={g.h} rx={10} fill={C.fondo} />
      {/* la casa */}
      <g opacity={casa}>
        <rect x={L} y={g.y} width={W} height={g.h} rx={10} fill={C.caja} />
        {[0, 1, 2].map((i) => {
          const luz = ease(t, NOMBRES[i], 0.25);
          return (
            <g key={i}>
              <g opacity={0.85 + 0.15 * luz}><Mueble hab={i} x={L + RW * (i + 0.5)} y={m.muebleY} esc={m.esc} color={luz > 0.5 ? C.blanco : C.gris} /></g>
              <text x={L + RW * (i + 0.5)} y={m.nombre} dy="0.34em" textAnchor="middle" fontFamily={HAND} fontSize={m.sNombre} fill={C.blanco} opacity={luz}>{["Cocina", "Salón", "Dormitorio"][i]}</text>
              {[0, 1].map((c) => {
                const enc = ease(t, DOS_CAJ + i * 0.22 + c * 0.08, 0.2);
                const x = cajX(i, c);
                const marca = i === 0 && c === 0 ? aviso : 0;
                return (
                  <g key={c} opacity={0.85 + 0.15 * enc}>
                    <rect x={x} y={m.cajY} width={128} height={m.cajH} rx={10} fill={C.fila} stroke={marca > 0.5 ? C.ambar : enc > 0.5 ? C.blanco : C.gris} strokeWidth={marca > 0.5 ? 5 : 3} />
                    <path d={`M${x + 44} ${m.cajY + m.cajH - 13} h40`} stroke={enc > 0.5 ? C.blanco : C.gris} strokeWidth={5} strokeLinecap="round" />
                  </g>
                );
              })}
            </g>
          );
        })}
        <path d={`M${L} ${pA} V${g.y + 10} Q${L} ${g.y} ${L + 10} ${g.y} H${L + W - 10} Q${L + W} ${g.y} ${L + W} ${g.y + 10} V${abajo - 10} Q${L + W} ${abajo} ${L + W - 10} ${abajo} H${L + 10} Q${L} ${abajo} ${L} ${abajo - 10} V${pB}`} fill="none" stroke={muro} strokeWidth={9} strokeLinecap="round" />
        {[1, 2].map((i) => <path key={i} d={`M${L + RW * i} ${g.y} V${pA} M${L + RW * i} ${pB} V${abajo}`} stroke={muro} strokeWidth={7} strokeLinecap="round" />)}
      </g>

      {/* el camino */}
      {orden.slice(1).map((_, j) => {
        const i = j + 1;
        const k = ease(t, caso[i] - 0.26, 0.26);
        if (k <= 0 || caso[i] > 900) return null;
        return <path key={i} d={"M" + seg(i).map((p) => p.join(" ")).join(" L")} pathLength={1} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeDasharray="1 2" strokeDashoffset={1 - k} opacity={limpia * casa} />;
      })}

      {/* el mismo dibujo, en árbol */}
      <g opacity={g.u}>
        {[0, 1, 2].map((i) => {
          const h = ficha(g, [i, -1]);
          return (
            <g key={i} stroke={C.gris} strokeWidth={4} strokeLinecap="round">
              <path d={`M540 ${g.y + 48} L${h[0]} ${h[1]}`} />
              {[0, 1].map((c) => { const p = ficha(g, [i, c]); return <path key={c} d={`M${h[0]} ${h[1]} L${p[0]} ${p[1]}`} />; })}
            </g>
          );
        })}
        <circle cx={540} cy={g.y + 44} r={40} fill={C.fondo} />
        <path d={`M512 ${g.y + 44} L540 ${g.y + 18} L568 ${g.y + 44} M520 ${g.y + 40} V${g.y + 70} H560 V${g.y + 40}`} fill="none" stroke={C.blanco} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* por debajo de los números, para no taparlos al cruzar la casa */}
      <Llave x={llave[0]} y={llave[1]} w={llave[2]} />

      {/* las miradas, numeradas */}
      {orden.map((s, i) => {
        const v = ease(t, f.hueco[i], 0.18);
        const lleno = ease(t, caso[i], 0.18) * limpia;
        const [x, y] = ficha(g, s);
        return (
          <g key={i} opacity={v}>
            <circle cx={x} cy={y} r={m.r} fill={C.fondo} stroke={color} strokeWidth={4} />
            <circle cx={x} cy={y} r={m.r} fill={color} opacity={lleno} />
            <text x={x} y={y} dy="0.33em" textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={m.r * 1.42} fill={lleno > 0.5 ? "#0A0A0A" : color}>{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
};

const NUNCA = 999;
const F_ANCHO: Fases = {
  hueco: [VISTAZO, VISTAZO + 0.42, HAB2 + 0.25, ...[0, 1, 2, 3, 4, 5].map((i) => LUEGO + i * 0.11)],
  caso1: [VISTAZO, VISTAZO + 0.42, HAB2 + 0.25, NUNCA, NUNCA, NUNCA, NUNCA, NUNCA, NUNCA],
  caso2: [OTRA - 0.36, OTRA - 0.12, OTRA + 0.1, CUATRO, NUNCA, NUNCA, NUNCA, NUNCA, NUNCA],
  reinicio: VUELA,
};
const T_HONDO = [CADA, A("con", 1), A("cajones", 2) + 0.1, PASAR, PASAR + 0.24, A("otra", 0) + 0.15, CAMA2];
const F_HONDO: Fases = {
  hueco: [...T_HONDO, CAMA2 + 0.2, CAMA2 + 0.32],
  caso1: [...T_HONDO, NUNCA, NUNCA],
  caso2: [ESTA + 0.1, DOS, NUNCA, NUNCA, NUNCA, NUNCA, NUNCA, NUNCA, NUNCA],
  reinicio: VUELA,
};

const YA = 484, YB = 904, H2 = 350; // los dos planos
const YM = 1290, HM = 200; // marcador
const XC = L + 474, WC = 450;

export const BuscarLlaves: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const k = tramo(t, PARTE, 0, 1);
  const u = tramo(t, ARBOL, 0, 1) - tramo(t, CASA, 0, 1);
  const gA: Geo = { y: mix(530, YA, k), h: mix(700, H2, k), k, u };
  const gB: Geo = { y: mix(530, YB, k), h: mix(700, H2, k), k, u };

  // Las llaves: fuera (perdidas) → sobre la cama → primer cajón de la cocina
  const aCama = tramo(t, ESTAN, 0, 1, CAMA - ESTAN), aCajon = tramo(t, VUELA, 0, 1, CAJON3 - VUELA);
  const llave = (g: Geo): [number, number, number] => {
    const c = camaXY(g), d = cajonXY(g);
    const x = mix(mix(tramo(t, SARA - 0.45, 540, 650), c[0], aCama), d[0], aCajon);
    const y = mix(mix(1375, c[1], aCama), d[1], aCajon);
    return [x, y, mix(mix(tramo(t, SARA - 0.45, 250, 170), mix(116, 62, k), aCama), 50, aCajon)];
  };
  const aviso = ease(t, CAJON3 + 0.05, 0.15);

  // A quién se mira: el otro plano se apaga
  const apA = 0.62 * (ease(t, CADA - 0.2, 0.3) - ease(t, VUELA - 0.3, 0.3) + ease(t, ESTA - 0.1, 0.2) - ease(t, OTRA - 0.5, 0.2));
  const apB = 0.62 * (ease(t, OTRA - 0.5, 0.2) - ease(t, LOS - 0.05, 0.25));

  // El marcador: la primera casilla se estrecha para dejar sitio a la segunda
  const wm = tramo(t, VUELA - 0.1, W, WC);
  const pierde1 = 1 - 0.5 * ease(t, NINGUNA, 0.25), pierde2 = 1 - 0.5 * ease(t, SIEMPRE, 0.25);
  const yc = YM + 132;
  const cifra = (x: number) => ({ x, y: yc });
  const tresX = tramo(t, PARTE, 440, L + 34), tresY = tramo(t, PARTE, 1375, yc, 0.24), tresS = tramo(t, PARTE, 118, 92);

  const cab = (g: Geo) => g.y - 30;

  return (
    <Fondo>
      <Audio src={staticFile("mix/buscar-las-llaves.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={252} size={68} out={SARA - 0.36} lineas={[
        [pal("¿Cómo", -1), pal("buscas", A("buscas")), pal("las", A("las", 0)), pal("llaves?", A("llaves", 0), C.ambar)],
        [pal("¿Por", A("por")), pal("habitaciones", HAB, C.cian)],
        [pal("o", A("o", 0)), pal("cajón", CAJ[0], C.violeta), pal("a", A("a", 0), C.violeta), pal("cajón?", CAJ[1], C.violeta)],
      ]} />
      <Escribe y={330} size={68} out={PUEDE - 0.24} lineas={[[pal("La", SARA - 0.1), pal("casa", SARA - 0.05), pal("de", SARA), pal("Sara", SARA + 0.05)]]} />
      <Escribe y={300} size={66} out={SI - 0.24} lineas={[
        [pal("Las", PUEDE), pal("habitaciones", A("echar"), C.cian), pal("primero,", VISTAZO)],
        [pal("los", A("los", 0)), pal("cajones", LUEGO), pal("luego", A("luego"))],
      ]} />
      <Escribe y={330} size={66} out={PARTE - 0.16} lineas={[[pal("¿Y", SI), pal("si", SI + 0.1), pal("están", ESTAN), pal("en", A("sobre")), pal("la", A("la", 1)), pal("cama?", CAMA, C.ambar)]]} />
      <Escribe y={300} size={66} out={ASI - 0.24} lineas={[[pal("O", O + 0.1), pal("cada", CADA), pal("habitación", A("habitacion"), C.violeta), pal("entera", A("habitacion") + 0.3, C.violeta)]]} />
      <Escribe y={300} size={66} out={VUELA - 0.26} lineas={[[pal("Así,", ASI), pal("la", CAMA2 - 0.1), pal("cama", CAMA2, C.ambar), pal("tarda", A("es")), pal("más", A("es") + 0.18)]]} />
      <Escribe y={300} size={66} out={SE - 0.24} lineas={[[pal("¿Y", VUELA), pal("en", VUELA + 0.1), pal("el", A("el")), pal("primer", PRIMER, C.ambar), pal("cajón?", CAJON3, C.ambar)]]} />
      <Escribe y={300} size={66} out={LOS - 0.24} lineas={[[pal("Se", SE), pal("da", A("da")), pal("la", A("da") + 0.1), pal("vuelta", A("vuelta"))]]} />
      <Escribe y={300} size={66} out={NINGUNA - 0.24} lineas={[[pal("Un", LOS), pal("ordenador", ORD), pal("busca", A("buscan")), pal("igual", A("igual"))]]} />
      <Escribe y={246} size={66} out={CTA + 0.08} lineas={[
        [pal("Ninguna", NINGUNA), pal("gana", A("gana")), pal("siempre", SIEMPRE)],
        [pal("¿Cuál", CUAL), pal("usas?", A("usas"))],
      ]} />
      <Escribe y={246} size={66} lineas={[[pal("Sígueme", CTA + 0.32), pal("en", CTA + 0.42)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* La casa: primero una; luego la misma, dos veces */}
      <Plano g={gB} orden={HONDO} color={C.violeta} f={F_HONDO} op={t < PARTE ? 0 : 1 - apB} llave={llave(gB)} aviso={aviso} />
      <Plano g={gA} orden={ANCHO} color={C.cian} f={F_ANCHO} op={1 - apA} llave={llave(gA)} aviso={aviso} />

      {/* Cómo se llama cada forma de buscar */}
      {[
        { g: gA, c: C.cian, a: "Por habitaciones", b: "búsqueda en anchura", at: PARTE + 0.4, atB: A("busqueda"), ap: apA },
        { g: gB, c: C.violeta, a: "Cajón a cajón", b: "búsqueda en profundidad", at: PARTE + 0.4, atB: A("en", 4), ap: apB },
      ].map((x) => (
        <div key={x.a} style={{ opacity: 1 - x.ap }}>
          <Texto x={L} y={cab(x.g)} size={36} color={x.c} at={x.at}>{x.a}</Texto>
          <Texto x={L + W} y={cab(x.g)} size={36} ancla="der" at={x.atB - 0.05}>{x.b}</Texto>
        </div>
      ))}

      {/* Sara, que ha perdido las llaves */}
      <Persona x={400} y={1290} nombre="Sara" color={C.blanco} size={118} at={SARA + 0.05} out={ESTAN - 0.1} />
      <Texto x={780} y={1378} size={110} tipo="dato" color={C.ambar} ancla="centro" at={SARA + 0.2} out={ESTAN - 0.1}>?</Texto>

      {/* Marcador: miradas hasta dar con las llaves */}
      <Tarjeta x={L} y={YM} w={wm} h={HM} at={PARTE + 0.1}>
        <div style={{ position: "absolute", left: 32, top: 28, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.ambar, whiteSpace: "nowrap" }}>Sobre la cama</div>
        <div style={{ position: "absolute", right: 30, bottom: 34, fontFamily: HAND, fontSize: 34, lineHeight: 1, color: C.gris }}>miradas</div>
      </Tarjeta>
      <Tarjeta x={XC} y={YM} w={WC} h={HM} at={PRIMER - 0.1}>
        <div style={{ position: "absolute", left: 32, top: 28, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.ambar, whiteSpace: "nowrap" }}>En el primer cajón</div>
        <div style={{ position: "absolute", right: 30, bottom: 34, fontFamily: HAND, fontSize: 34, lineHeight: 1, color: C.gris }}>miradas</div>
      </Tarjeta>
      <Texto x={tresX} y={tresY} size={tresS} tipo="dato" color={C.cian} at={TERCERA}>3</Texto>
      <Texto x={510} y={1375} size={118} tipo="dato" color={C.cian} at={TERCERA} out={PARTE - 0.1}>.ª</Texto>
      <Texto x={650} y={1384} size={56} at={A("mirada")} out={PARTE - 0.1}>mirada</Texto>
      <Texto {...cifra(L + 106)} size={72} tipo="dato" color={C.gris} at={PARTE + 0.35}>–</Texto>
      <Texto {...cifra(L + 176)} size={92} tipo="dato" color={C.gris} at={PARTE + 0.35} out={SEPTIMA - 0.15}>?</Texto>
      <div style={{ opacity: pierde1 }}><Texto {...cifra(L + 176)} size={92} tipo="dato" color={C.violeta} at={SEPTIMA}>7</Texto></div>
      <Texto {...cifra(XC + 34)} size={92} tipo="dato" color={C.gris} at={PRIMER} out={CUATRO - 0.15}>?</Texto>
      <div style={{ opacity: pierde2 }}><Texto {...cifra(XC + 34)} size={92} tipo="dato" color={C.cian} at={CUATRO}>4</Texto></div>
      <Texto {...cifra(XC + 106)} size={72} tipo="dato" color={C.gris} at={PRIMER}>–</Texto>
      <Texto {...cifra(XC + 176)} size={92} tipo="dato" color={C.gris} at={PRIMER} out={DOS - 0.15}>?</Texto>
      <Texto {...cifra(XC + 176)} size={92} tipo="dato" color={C.violeta} at={DOS}>2</Texto>

      <Selecciones gA={gA} gB={gB} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};

// Una sola a la vez: cada una dura hasta que empieza la siguiente
const Selecciones: React.FC<{ gA: Geo; gB: Geo }> = ({ gA, gB }) => {
  const m = medidas(gA), n = medidas(gB);
  const cuarto = (g: Geo, i: number) => ({ x: L + RW * i + 15, y: g.y + 16, w: RW - 30, h: g.h - 32 });
  const sala = (i: number) => ({ x: L + RW * i + 15, y: gA.y + 16, w: RW - 30, h: m.fila + m.r - gA.y - 16 });
  const cajon = (c: number) => ({ x: cajX(0, c), y: m.cajY, w: 128, h: m.cajH });
  const tira = { x: L + 18, y: m.cajY, w: W - 36, h: m.cajH };
  const cifra = (x: number) => ({ x: x - 8, y: YM + 86, w: 62, h: 90 });
  const todo = (g: Geo) => ({ x: L, y: g.y, w: W, h: g.h });
  const cama = (g: Geo, mm: typeof m) => ({ x: L + RW * 2.5 - 88 * mm.esc, y: mm.muebleY + 14 * mm.esc, w: 176 * mm.esc, h: 122 * mm.esc });
  const fin = SARA - 0.36;
  const lista: [{ x: number; y: number; w: number; h: number }, number, number, string][] = [
    [{ x: L + 18, y: gA.y + 18, w: W - 36, h: m.fila + m.r - gA.y - 18 }, HAB, CAJ[0], C.cian],
    [cajon(0), CAJ[0], CAJ[1], C.violeta],
    [cajon(1), CAJ[1], fin, C.violeta],
    [sala(0), NOMBRES[0], NOMBRES[1], C.blanco],
    [sala(1), NOMBRES[1], NOMBRES[2], C.blanco],
    [sala(2), NOMBRES[2], DOS_CAJ, C.blanco],
    [tira, DOS_CAJ, PUEDE - 0.1, C.blanco],
    [sala(0), VISTAZO, VISTAZO + 0.42, C.cian],
    [sala(1), VISTAZO + 0.42, HAB2 + 0.25, C.cian],
    [sala(2), HAB2 + 0.25, LUEGO, C.cian],
    [tira, LUEGO, SI, C.cian],
    [cama(gA, m), CAMA, TERCERA, C.ambar],
    [{ x: 420, y: 1300, w: 460, h: 150 }, TERCERA, PARTE, C.cian],
    [cuarto(gB, 0), CADA, PASAR, C.violeta],
    [cuarto(gB, 1), PASAR, ASI + 0.2, C.violeta],
    [cama(gB, n), CAMA2, SEPTIMA, C.ambar],
    [cifra(L + 176), SEPTIMA, VUELA - 0.1, C.violeta],
    [todo(gB), ESTA, DOS, C.violeta],
    [cifra(XC + 176), DOS, OTRA - 0.4, C.violeta],
    [todo(gA), OTRA - 0.4, CUATRO, C.cian],
    [cifra(XC + 34), CUATRO, LOS + 0.2, C.cian],
    // Anchura = una fila entera; profundidad = una rama hasta el fondo
    [{ x: L + 60, y: gA.y + 134, w: W - 120, h: 76 }, ANCHURA, PROF, C.cian],
    [{ x: L + 2, y: gB.y + 134, w: 252, h: 204 }, PROF, CASA, C.violeta],
    [cifra(L + 34), NINGUNA + 0.05, SIEMPRE, C.cian],
    [cifra(XC + 176), SIEMPRE, CTA, C.violeta],
  ];
  return <>{lista.map(([b, a, z, c], i) => <Seleccion key={i} {...b} at={a - 0.1} out={z - 0.28} color={c} r={16} />)}</>;
};
