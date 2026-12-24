// "Te pueden robar un secreto hoy y leerlo dentro de años" · estilo kodekloud · voz de Adnan (guion 23 del lote de 30)
// Un solo dibujo: la línea de vida de Alicia (30 → 60 años). En horizontal, siempre tiempo. Debajo, dos calles con la misma
// escala: la copia robada, que se abre cuando llega la máquina, y lo que envía con la cerradura nueva, que aguanta.
// Colores: violeta = Alicia, rojo = lo robado y abierto, verde = la cerradura nueva. La máquina, en blanco y sin fecha.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, Marca, Palabra, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const ROBAR = A("robar");
const LEERLO = A("leerlo");
const ALICIA = A("alicia");
const TREINTA = A("30");
const ENVIA = A("envia");
const CIFRADO = A("cifrado");
const LADRON = A("ladron");
const COPIA = A("copia");
const NOPUEDE = A("puede");
const GUARDA = A("guarda");
const ESPERA = A("espera");
const EXISTA = A("exista");
const CUANTICO = A("cuantico");
const ABRIR = A("abrir");
const ALGUNAS = A("algunas");
const QUIERE = A("quiere");
const PRIVADO = A("privado");
const SESENTA = A("60");
const CAMBIAMOS = A("cambiamos");
const LLEGUE = A("llegue");
const ELLA = A("ella");
const TARDE = A("tarde");
const CAMBIANDO = A("cambiando");
const YA = A("ya", 0);
const PROBLEMAS = A("problemas");
const CREEN = A("creen");
const DIFICILES = A("dificiles");
const ORD2 = A("ordenador", 1);
const CUANT2 = A("cuantico", 1);
const LLAMA = A("sigue"); // "se llama"
const CRIPTO = A("criptografia");
const POSC = A("poscuantica");
const PERO = A("pero");
const ROBADO = A("robado");
const CAMBIAR = A("cambiar");
const INTERNET = A("internet");
const TE2 = A("te", 1);
const PREOCUPA = A("preocupa");
const IGUAL = A("igual");
const CTA = A("sigueme");
const PARA = A("para", 2);

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const X30 = 170, X60 = 910, XM = 600; // la escala: 30 años, 60 años y el punto sin fecha de la máquina
const YA0 = 680; // línea de vida
const Y1 = 830, Y2 = 1120, H = 250; // las dos calles
const CIFRA = "k9#Qz7!xR2";

// ---------- piezas propias ----------
// Cerradura vieja: candado redondeado con ojo. Nueva: cuerpo hexagonal con retícula. Se distinguen también sin color
const Cerradura: React.FC<{ x: number; y: number; size: number; color: string; nueva?: boolean; abre?: number; fondo?: string; op?: number }> = ({ x, y, size, color, nueva, abre = 0, fondo = C.hueco, op = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: op, overflow: "visible" }}>
    <path d="M15 22 V14 a9 9 0 0 1 18 0 V22" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${38 * abre} 33 22) translate(0 ${-3 * abre})`} />
    {nueva ? <path d="M24 17 L41 24 V38 L24 46 L7 38 V24 Z" fill={fondo} stroke={color} strokeWidth={4} strokeLinejoin="round" /> : <rect x={8} y={21} width={32} height={24} rx={6} fill={fondo} stroke={color} strokeWidth={4} />}
    {nueva ? <path d="M17 27h.01M24 27h.01M31 27h.01M17 35h.01M24 35h.01M31 35h.01" stroke={color} strokeWidth={5} strokeLinecap="round" /> : <path d="M24 31 V36" stroke={color} strokeWidth={5} strokeLinecap="round" />}
  </svg>
);

// Sobre con cerradura; al abrirse sube la carta y se lee. x, y = centro del cuerpo
const Sobre: React.FC<{ x: number; y: number; w: number; color?: string; cierre?: string; nueva?: boolean; abre?: number; op?: number }> = ({ x, y, w, color = C.blanco, cierre, nueva, abre = 0, op = 1 }) => {
  const s = w / 130, h = 92 * s;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op }}>
      <svg width={w} height={h} viewBox="0 0 130 92" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} strokeLinejoin="round" strokeLinecap="round">
        {abre > 0 ? (
          <g transform={`translate(0 ${-36 * abre})`} opacity={Math.min(1, abre * 3)}>
            <rect x={18} y={8} width={94} height={74} rx={5} fill={C.blanco} />
            <path d="M30 20h38M30 31h70" stroke="#55555A" strokeWidth={5} />
          </g>
        ) : null}
        <rect x={2} y={2} width={126} height={88} rx={10} fill={C.caja2} fillOpacity={1 - Math.min(1, abre * 4)} stroke="none" />
        {abre > 0 ? <path d="M2 14 L65 56 L128 14 V80 a10 10 0 0 1 -10 10 H12 a10 10 0 0 1 -10 -10 Z" fill={C.caja2} stroke={color} strokeWidth={4} /> : <rect x={2} y={2} width={126} height={88} rx={10} fill="none" stroke={color} strokeWidth={4} />}
        {abre > 0 ? null : <path d="M6 8 L65 52 L124 8" fill="none" stroke={color} strokeWidth={4} />}
      </svg>
      <Cerradura x={w / 2} y={h * (0.54 + 0.12 * abre)} size={48 * s} color={cierre ?? color} nueva={nueva} abre={abre} fondo={C.hueco} />
    </div>
  );
};

// Ordenador cuántico: las bandejas colgadas que se estrechan hasta el chip
const Maquina: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <svg width={130} height={130} viewBox="0 0 130 130" fill="none" stroke={C.blanco} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - 65, top: y, opacity: op }}>
    <path d="M8 8h114M22 42h86M36 74h58" />
    <path d="M28 8v34M102 8v34M65 8v66M44 42v32M86 42v32M52 74v20M78 74v20" strokeWidth={4} />
    <rect x={46} y={94} width={38} height={26} rx={5} fill={C.fondo} />
    <path d="M58 107h.01M72 107h.01" strokeWidth={7} />
  </svg>
);

const Ladron: React.FC<{ x: number; y: number; size: number; op: number }> = ({ x, y, size, op }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={C.rojo} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x, top: y, opacity: op }}>
    <path d="M13 15 a11 11 0 0 1 22 0 M10 15 h28" />
    <path d="M14 17 v3 a10 10 0 0 0 20 0 v-3" />
    <path d="M18 21.500h.01M30 21.500h.01" strokeWidth={5} />
    <path d="M7 45 v-2 a9 9 0 0 1 9 -9 h16 a9 9 0 0 1 9 9 v2" />
  </svg>
);

// El sitio donde va a caer un sobre
const Hueco: React.FC<{ y: number; op: number }> = ({ y, op }) => (
  <svg width={134} height={96} style={{ position: "absolute", left: X30 - 67, top: y - 48, opacity: op }}>
    <rect x={4} y={4} width={126} height={88} rx={10} fill="none" stroke={C.flecha} strokeWidth={4} strokeDasharray="12 9" strokeLinecap="round" />
  </svg>
);

const Raya: React.FC<{ x1: number; x2: number; y: number; color: string; h?: number; op?: number }> = ({ x1, x2, y, color, h = 8, op = 1 }) => (
  <div style={{ position: "absolute", left: x1, top: y - h / 2, width: Math.max(0, x2 - x1), height: h, borderRadius: h / 2, background: color, opacity: x2 - x1 > 1 ? op : 0 }} />
);

export const Poscuantica: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // La línea: grande en el gancho, luego la vida de Alicia
  const m0 = ALICIA - 0.25;
  const yl = tramo(t, m0, 1110, YA0);
  const lx1 = tramo(t, m0, 110, X30), lx2 = tramo(t, m0, 970, X60);

  // El sobre original
  const envio = ENVIA - 0.05;
  const sx = t < envio ? tramo(t, m0, 290, 250) : tramo(t, envio, 250, X30, 0.6);
  const sw = t < envio ? tramo(t, m0, 340, 290) : tramo(t, envio, 290, 130, 0.6);
  const sy = t < envio ? tramo(t, m0, 900, 890) : tramo(t, envio, 890, Y2 + 160, 0.6);
  // La copia del gancho: sale del sobre y viaja años
  const gx = t < LEERLO - 0.45 ? tramo(t, ROBAR - 0.02, 290, 340, 0.4) : tramo(t, LEERLO - 0.45, 340, 790, 0.6);
  const gy = t < LEERLO - 0.45 ? tramo(t, ROBAR - 0.02, 900, 850, 0.4) : tramo(t, LEERLO - 0.45, 850, 900, 0.6);
  const gAbre = ease(t, LEERLO + 0.12, 0.35);

  // La copia del ladrón: sale de la calle de abajo, se queda en el estante y espera a la máquina
  const viaja = LLEGUE - 0.1;
  const cx = tramo(t, viaja, X30, XM, 0.75);
  const cy = t < GUARDA - 0.1 ? tramo(t, COPIA - 0.05, Y2 + 160, Y1 + 150, 0.45) : tramo(t, GUARDA - 0.1, Y1 + 150, Y1 + 160, 0.2);
  const cAbre = ease(t, ELLA - 0.05, 0.35);

  // Máquina: busca sitio en la línea porque nadie sabe la fecha
  const mx = t < EXISTA + 0.35 ? tramo(t, EXISTA - 0.05, 480, 700, 0.4) : tramo(t, EXISTA + 0.35, 700, XM, 0.45);
  const mOp = vis(t, EXISTA - 0.1);
  const rayo = t < CAMBIAMOS ? tramo(t, ABRIR - 0.1, 748, Y2, 0.4) : tramo(t, CAMBIAMOS, Y2, Y2 + H, 0.4);

  // Calle de abajo: hospital → cerraduras de hoy → cerradura nueva → enviado desde ahora
  const cerr = ease(t, ABRIR - 0.33, 0.2) * (1 - ease(t, CAMBIAMOS - 0.1, 0.25));
  const hosp = vis(t, ENVIA - 0.15, ABRIR - 0.4);
  const nx = tramo(t, CAMBIANDO - 0.12, XM, X30, 0.55); // la cerradura nueva se adelanta: de "entonces" a "ya"
  const nuevoSobre = ease(t, CRIPTO - 0.3, 0.25);
  const vx = tramo(t, CRIPTO, X30, X60, 0.9);

  // La vertical se corta donde hay un sobre o un candado, para no cruzarlos
  const tapa1 = Math.abs(cx - XM) < 67, tapa2 = t > CAMBIAMOS - 0.1 && (t < CRIPTO ? Math.abs(nx - XM) < 46 : Math.abs(vx - XM) < 67);
  const tramos = [[748, tapa1 ? Y1 + (cAbre > 0 ? 80 : 110) : Y1 + 206], [Y1 + 214, tapa2 ? Y2 + 94 : Y2 + 206], [Y2 + 214, Y2 + H]];

  // Lo ya dicho baja; lo que se cuenta vuelve
  const baja = (a: number, b: number) => ease(t, a, 0.25) - ease(t, b, 0.25);
  const op1 = 1 - 0.6 * (baja(ESPERA, LLEGUE - 0.35) + baja(CAMBIANDO - 0.3, PERO) + baja(CAMBIAR, TE2));
  const op2 = 1 - 0.55 * (baja(COPIA + 0.3, ABRIR - 0.4) + baja(QUIERE - 0.4, CAMBIAMOS - 0.15) + baja(PERO, TE2));
  const abiertas = [ALGUNAS - 0.03, 0, ALGUNAS + 0.18, ALGUNAS + 0.36, 0];
  const punto = tramo(t, PARA, X30, X60, 1.4);

  return (
    <Fondo>
      <Audio src={staticFile("mix/criptografia-poscuantica.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={262} size={72} out={ALICIA - 0.24} lineas={[
        [pal("Te", -1), pal("pueden", A("pueden")), pal("robar", ROBAR, C.rojo)],
        [pal("un", A("un", 0)), pal("secreto", A("secreto")), pal("hoy", A("hoy", 0))],
        [pal("y", A("y", 0)), pal("leerlo", LEERLO, C.rojo), pal("dentro", A("dentro") - 0.1), pal("de", A("dentro") + 0.05), pal("años", A("dentro") + 0.12)],
      ]} />
      <Escribe y={280} size={66} out={LADRON - 0.36} lineas={[
        [pal("Alicia", ALICIA, C.violeta), pal("envía", ENVIA)],
        [pal("su", A("su")), pal("historial", A("historial")), pal("médico", A("historial") + 0.15)],
      ]} />
      <Escribe y={280} size={66} out={EXISTA - 0.24} lineas={[
        [pal("Un", A("un", 1)), pal("ladrón", LADRON, C.rojo), pal("lo", A("lo", 0)), pal("copia", COPIA, C.rojo)],
        [pal("y", A("y", 2)), pal("lo", A("lo", 1)), pal("guarda", GUARDA - 0.1, C.rojo)],
      ]} />
      <Escribe y={280} size={66} out={ABRIR - 0.24} lineas={[
        [pal("Espera", EXISTA), pal("un", A("un", 2)), pal("ordenador", A("ordenador", 0))],
        [pal("cuántico", CUANTICO), pal("potente", A("potente"))],
      ]} />
      <Escribe y={280} size={66} out={QUIERE - 0.4} lineas={[
        [pal("Abrirá", ABRIR), pal("algunas", ALGUNAS)],
        [pal("cerraduras", A("cerraduras")), pal("de", A("cerraduras") + 0.18), pal("hoy", A("cerraduras") + 0.26)],
      ]} />
      <Escribe y={280} size={66} out={A("cerradura") - 0.34} lineas={[
        [pal("Que", A("que", 1)), pal("siga", A("siga")), pal("privado", PRIVADO - 0.15, C.violeta)],
        [pal("a", A("cumpla") - 0.05), pal("los", A("cumpla")), pal("60", SESENTA - 0.1, C.violeta)],
      ]} />
      <Escribe y={280} size={66} out={A("esta") - 0.24} lineas={[
        [pal("¿Cambiarla", A("cerradura") - 0.08), pal("entonces?", A("cuando", 1))],
        [pal("Será", A("sera")), pal("tarde", TARDE - 0.06, C.rojo)],
      ]} />
      <Escribe y={280} size={66} out={A("matematicos") - 0.24} lineas={[
        [pal("Se", A("esta")), pal("cambia", CAMBIANDO), pal("ya", YA - 0.06, C.verde)],
      ]} />
      <Escribe y={280} size={62} out={LLAMA + 0.12} lineas={[
        [pal("Problemas", A("matematicos")), pal("que", A("que", 2)), pal("se", A("se", 1)), pal("creen", CREEN)],
        [pal("difíciles", DIFICILES, C.verde), pal("también", A("tambien")), pal("para", A("para", 1)), pal("él", A("para", 1) + 0.12)],
      ]} />
      <Escribe y={280} size={72} out={PERO - 0.02} lineas={[[pal("Criptografía", CRIPTO, C.verde)], [pal("poscuántica", POSC, C.verde)]]} />
      <Escribe y={280} size={66} out={CAMBIAR - 0.16} lineas={[
        [pal("Lo", A("lo", 2)), pal("ya", A("lo", 2) + 0.08), pal("robado", ROBADO, C.rojo)],
        [pal("no", A("no", 1)), pal("se", A("no", 1) + 0.05), pal("arregla", A("no", 1) + 0.1)],
      ]} />
      <Escribe y={280} size={66} out={TE2 - 0.16} lineas={[
        [pal("Cambiar", CAMBIAR), pal("todo", A("tu")), pal("internet", INTERNET)],
        [pal("lleva", INTERNET + 0.1), pal("años", INTERNET + 0.2)],
      ]} />
      <Escribe y={280} size={66} out={CTA + 0.16} lineas={[
        [pal("¿Te", TE2 + 0.06), pal("preocupa", PREOCUPA, C.rojo)],
        [pal("o", A("o")), pal("te", A("te", 2)), pal("da", A("da") - 0.04), pal("igual?", A("da") + 0.06)],
      ]} />
      <Escribe y={280} size={66} lineas={[[pal("Sígueme", CTA + 0.4), pal("en", A("en"))], [pal("noticiasde.ia", A("noticias"), C.cian)]]} />

      {/* La línea: hoy → dentro de años → su vida */}
      <Raya x1={lx1} x2={lx2} y={yl} color={C.flecha} />
      <Raya x1={X30} x2={tramo(t, PRIVADO - 0.1, X30, X60, 0.7)} y={YA0} color={C.violeta} h={10} />
      {[tramo(t, m0, 290, X30), tramo(t, m0, 790, X60)].map((x, i) => <div key={i} style={{ position: "absolute", left: x - 4, top: yl - 16, width: 8, height: 32, borderRadius: 4, background: t > (i ? SESENTA - 0.1 : ALICIA) ? C.violeta : C.gris }} />)}
      <Texto x={tramo(t, m0, 290, X30)} y={yl + 46} size={tramo(t, m0, 44, 34)} ancla="centro" color={C.gris} at={-1}>hoy</Texto>
      <Texto x={790} y={1156} size={44} ancla="centro" color={C.gris} out={m0 - 0.1}>dentro de años</Texto>

      {/* Alicia a los 30 y a los 60 */}
      <Persona x={X30} y={518} nombre="Alicia" size={92} at={ALICIA - 0.05} />
      <Texto x={X30 + 72} y={604} size={52} tipo="dato" color={C.violeta} at={TREINTA}>30</Texto>
      <div style={{ opacity: t < QUIERE ? 0.55 : 0.55 + 0.45 * ease(t, QUIERE, 0.3) }}>
        <Persona x={X60} y={518} nombre="Alicia" color={t > QUIERE ? C.violeta : C.gris} size={92} at={TREINTA + 0.3} />
        <Texto x={X60 - 72} y={604} size={52} tipo="dato" ancla="der" color={t > SESENTA - 0.05 ? C.violeta : C.gris} at={TREINTA + 0.3}>60</Texto>
      </div>

      {/* Las dos calles: primero las tarjetas, encima la vertical de la máquina y encima lo que llevan */}
      <div style={{ opacity: op1 }}><Tarjeta x={L} y={Y1} w={W} h={H} at={LADRON - 0.05}>{null}</Tarjeta></div>
      <div style={{ opacity: op2 }}><Tarjeta x={L} y={Y2} w={W} h={H} at={ENVIA - 0.15}>{null}</Tarjeta></div>

      <div style={{ opacity: mOp }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={mx} y1={YA0 - 10} x2={mx} y2={YA0 + 24} stroke={C.blanco} strokeWidth={5} strokeDasharray="11 9" />
          {tramos.map(([a, b]) => (rayo > a + 4 ? <line key={a} x1={XM} y1={a} x2={XM} y2={Math.min(b, rayo)} stroke={C.blanco} strokeWidth={4} strokeDasharray="12 10" opacity={0.75} /> : null))}
        </svg>
        <Maquina x={mx} y={536} op={1} />
      </div>
      <Texto x={XM} y={512} size={32} ancla="centro" at={CUANTICO - 0.05}>ordenador cuántico</Texto>
      <Texto x={XM} y={YA0 + 46} size={34} ancla="centro" color={C.gris} at={EXISTA + 0.1}>¿cuándo? nadie lo sabe</Texto>

      {/* El envío; el ladrón se mete justo en medio */}
      <Flecha de={[X30, 770]} a={[X30, Y2 - 14]} at={envio + 0.1} out={LADRON - 0.3} dur={0.45} />

      {/* Calle 1: la copia del ladrón en su estante */}
      <div style={{ opacity: op1 }}>
        <Ladron x={L + 24} y={Y1 + 16} size={58} op={vis(t, LADRON)} />
        <Texto x={L + 96} y={Y1 + 46} size={36} color={C.rojo} at={LADRON} out={GUARDA - 0.15}>El ladrón</Texto>
        <Texto x={L + 96} y={Y1 + 46} size={36} color={C.rojo} at={GUARDA}>La copia robada</Texto>
        <Texto x={L + W - 28} y={Y1 + 46} size={36} ancla="der" color={C.gris} at={NOPUEDE} out={ELLA - 0.25}>no se abre</Texto>
        <Texto x={L + W - 28} y={Y1 + 46} size={36} ancla="der" color={C.rojo} at={ELLA}>se abre antes</Texto>
        <Hueco y={Y1 + 160} op={vis(t, LADRON - 0.05, COPIA + 0.3)} />
        <Raya x1={L + 24} x2={tramo(t, GUARDA - 0.15, L + 24, L + W - 24, 0.45)} y={Y1 + 214} color={C.flecha} op={ease(t, GUARDA - 0.15, 0.1)} />
        <svg width={1080} height={60} style={{ position: "absolute", left: 0, top: Y1 + 214, opacity: ease(t, GUARDA + 0.1, 0.2) }}>
          <path d="M136 4 V24 L158 4 M944 4 V24 L922 4" fill="none" stroke={C.flecha} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <Raya x1={X30} x2={t < viaja ? X30 : cx} y={Y1 + 214} color={C.rojo} />
        <Raya x1={XM} x2={tramo(t, ELLA, XM, X60, 0.5)} y={Y1 + 214} color={C.rojo} />
        <Sobre x={X30} y={Y1 + 160} w={130} color={C.rojo} op={0.4 * ease(t, viaja + 0.15, 0.3)} />
        <Texto x={X30 + 82} y={Y1 + 160} size={34} color={C.rojo} at={ROBADO - 0.05}>cerradura vieja</Texto>
        <Texto x={cx + 84} y={Y1 + 160} size={36} tipo="dato" color={C.gris} at={NOPUEDE} out={ELLA - 0.2}>{CIFRA}</Texto>
        <Texto x={cx + 84} y={Y1 + 160} size={36} tipo="dato" color={C.rojo} at={ELLA + 0.05}>historial médico</Texto>
      </div>

      {/* Calle 2 */}
      <div style={{ opacity: op2 }}>
        <div style={{ opacity: hosp }}>
          <Texto x={L + 28} y={Y2 + 46} size={36}>Su hospital</Texto>
          <Hueco y={Y2 + 160} op={1 - ease(t, ENVIA + 0.4, 0.15)} />
          <Texto x={X30 + 84} y={Y2 + 160} size={36} tipo="dato" color={C.gris} at={CIFRADO - 0.05}>{CIFRA}</Texto>
          <Texto x={L + W - 28} y={Y2 + 160} size={36} ancla="der" color={C.gris} at={CIFRADO - 0.05}>cifrado</Texto>
        </div>
        <div style={{ opacity: cerr }}>
          <Texto x={L + 28} y={Y2 + 46} size={36}>Cerraduras de hoy</Texto>
          {abiertas.map((a, i) => <Cerradura key={i} x={X30 + i * 185} y={Y2 + 160} size={104} color={a && t > a ? C.rojo : C.blanco} abre={a ? ease(t, a, 0.2) : 0} />)}
        </div>
        <Texto x={L + 28} y={Y2 + 46} size={36} color={C.verde} at={CAMBIAMOS} out={CRIPTO - 0.3}>Cerradura nueva</Texto>
        <Texto x={L + 28} y={Y2 + 46} size={36} color={C.verde} at={CRIPTO - 0.08}>Enviado desde ahora</Texto>
        <Texto x={L + W - 28} y={Y2 + 46} size={36} ancla="der" color={C.verde} at={YA} out={ORD2 - 0.25}>desde hoy</Texto>
        <Texto x={L + W - 28} y={Y2 + 46} size={36} ancla="der" color={C.verde} at={ORD2}>se cree que aguanta</Texto>
        <Raya x1={L + 24} x2={L + W - 24} y={Y2 + 214} color={C.flecha} op={vis(t, CAMBIAMOS)} />
        <Raya x1={nx} x2={tramo(t, A("cerradura"), XM, X60, 0.4)} y={Y2 + 214} color={C.verde} op={vis(t, CAMBIAMOS)} />
        <Cerradura x={nx} y={Y2 + 150} size={104} color={C.verde} nueva op={vis(t, CAMBIAMOS) * (1 - nuevoSobre)} />
        <Texto x={X30 + 90} y={Y2 + 154} size={48} tipo="dato" at={PROBLEMAS - 0.03} out={CRIPTO - 0.3}>b = A·s + e</Texto>
        <Texto x={XM + 50} y={Y2 + 154} size={36} at={DIFICILES} out={CRIPTO - 0.3}>¿cuánto vale s?</Texto>
        <Sobre x={X30} y={Y2 + 160} w={130} color={C.verde} nueva op={0.4 * ease(t, CRIPTO + 0.2, 0.3)} />
        <Texto x={X30 + 82} y={Y2 + 160} size={34} color={C.verde} at={POSC + 0.1}>cerradura nueva</Texto>
        <Texto x={X60 - 84} y={Y2 + 160} size={36} tipo="dato" ancla="der" color={C.gris} at={CRIPTO + 0.85}>{CIFRA}</Texto>
        <Sobre x={vx} y={Y2 + 160} w={130} color={C.verde} nueva op={nuevoSobre} />
      </div>

      {/* La copia, por encima de las dos calles mientras pasa de una a otra */}
      <div style={{ opacity: op1 }}>
        {t > COPIA - 0.05 ? <Sobre x={cx} y={cy} w={130} color={C.rojo} abre={cAbre} op={ease(t, COPIA - 0.05, 0.12)} /> : null}
      </div>

      {/* El sobre original y la copia del gancho */}
      <Sobre x={sx} y={sy} w={sw} op={(1 - ease(t, ABRIR - 0.4, 0.2)) * op2} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - ease(t, LEERLO, 0.2) }}>
        <rect x={620} y={780} width={340} height={240} rx={26} fill="none" stroke={C.flecha} strokeWidth={5} strokeDasharray="20 14" strokeLinecap="round" />
      </svg>
      {t > ROBAR - 0.05 && t < ALICIA ? <Sobre x={gx} y={gy} w={340} color={C.rojo} abre={gAbre} op={vis(t, ROBAR - 0.05, m0 - 0.1)} /> : null}

      {/* Todo internet: se cambia cerradura a cerradura */}
      <div style={{ opacity: vis(t, CAMBIAR - 0.05, CTA + 0.1) }}>
        <Texto x={L + 28} y={1446} size={36}>Internet</Texto>
        {Array.from({ length: 12 }, (_, i) => {
          const hecho = t > INTERNET + i * 0.4 && i < 4;
          return <Cerradura key={i} x={L + 252 + i * 57} y={1444} size={46} color={hecho ? C.verde : C.gris} nueva={hecho} />;
        })}
      </div>

      {/* Repaso final: un punto recorre los años */}
      <div style={{ position: "absolute", left: punto - 15, top: YA0 - 15, width: 30, height: 30, borderRadius: 15, background: C.blanco, opacity: vis(t, PARA - 0.05, PARA + 1.5) }} />

      {/* Una sola selección a la vez */}
      <Seleccion x={X30 - 78} y={512} w={204} h={148} at={ALICIA + 0.05} out={ENVIA - 0.3} color={C.violeta} r={20} />
      <Seleccion x={L} y={Y2} w={W} h={H} at={CIFRADO - 0.15} out={LADRON - 0.3} color={C.violeta} r={26} />
      <Seleccion x={L} y={Y1} w={W} h={H} at={COPIA + 0.25} out={ESPERA - 0.05} color={C.rojo} r={26} />
      <Seleccion x={XM - 162} y={490} w={324} h={176} at={CUANTICO - 0.1} out={ABRIR - 0.35} color={C.blanco} r={20} />
      <Seleccion x={L} y={Y2} w={W} h={H} at={ABRIR - 0.1} out={QUIERE - 0.4} color={C.blanco} r={26} />
      <Seleccion x={X60 - 134} y={512} w={212} h={148} at={QUIERE - 0.1} out={CAMBIAMOS - 0.3} color={C.violeta} r={20} />
      <Seleccion x={XM - 62} y={Y2 + 88} w={124} h={118} at={A("cerradura") - 0.1} out={LLEGUE - 0.2} color={C.verde} r={18} />
      <Seleccion x={L} y={Y1} w={W} h={H} at={ELLA - 0.1} out={CAMBIANDO - 0.4} color={C.rojo} r={26} />
      <Seleccion x={L} y={Y2} w={W} h={H} at={YA - 0.05} out={ORD2 - 0.3} color={C.verde} r={26} />
      <Seleccion x={XM - 162} y={490} w={324} h={176} at={ORD2 - 0.05} out={CUANT2 + 0.3} color={C.blanco} r={20} />
      <Seleccion x={L} y={Y2} w={W} h={H} at={CRIPTO - 0.05} out={PERO - 0.05} color={C.verde} r={26} />
      <Seleccion x={L} y={Y1} w={W} h={H} at={ROBADO - 0.15} out={CAMBIAR - 0.25} color={C.rojo} r={26} />
      <Seleccion x={L} y={1406} w={W} h={78} at={CAMBIAR} out={TE2 - 0.1} color={C.verde} r={20} />
      <Seleccion x={L} y={Y1} w={W} h={H} at={PREOCUPA - 0.05} out={CTA + 0.1} color={C.rojo} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
