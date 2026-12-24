// "¿Cómo sabe WhatsApp que te están escribiendo?" · estilo kodekloud · voz de Adnan
// Un solo dibujo: móvil de Ana → servidor → móvil de Luis. El servidor se estira para hacer la cuenta y vuelve a su sitio.
// Colores: violeta = Ana, verde = la señal "escribiendo", rojo = lo que no (avisos inviables, lo que borra). Cian, solo la marca.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Marca, MONO, Paquete, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const Q2 = A("se", 0);
const CASO = A("ana", 0);
const TECLEA = A("escribe", 0);
const LO = A("lo", 1);
const FACIL = A("facil");
const UN = A("un");
const AVISOS = A("avisos", 0);
const PERO = A("pero");
const CIEN = A("100|cien");
const ASI = A("asi");
const CUATRO = A("4|cuatro");
const POR = A("por", 1);
const EMPIEZA = A("ana", 1);
const MANDA = A("manda");
const SENAL = A("senal");
const VIAJA = A("pasa");
const SERV = A("servidor");
const LLEGA = A("llega");
const NINGUNA = A("ninguna");
const PARA = A("para", 0);
const ENVIA = A("envia", 0);
const BORRA = A("borra", 1);
const ESO = A("eso", 1);
const SI = A("si", 2);
const ARREP = A("arrepiente");
const VISTO = A("luis", 2);
const RES = A("resumen");
const LUIS = A("luis", 3);
const VE = A("ve");
const NUNCA = A("nunca", 0);
const MANDASELO = A("mandaselo");
const NUNCA2 = A("nunca", 1);
const CTA = A("sigueme");

const QOUT = CASO - 0.08; // se va la pregunta y el chat grande se convierte en el móvil de Luis
const PAQ2 = SI + 0.1; // segunda vez que sale la señal
const PAQ3 = VE - 0.55; // y la del resumen

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const lin = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

const L = 78, WT = 924; // ancho completo
const X = 300, W = L + WT - X, CX = X + W / 2;
const YA = 440, HA = 220, HL = 200;

// El mensaje de Ana: 40 letras contadas sin espacios ni signos. Si alguien lo cambia, el render se para
const LINEAS = ["¿Te vienes a cenar esta noche con", "mis padres y Sara?"];
const TXT = LINEAS.join("");
const LETRAS = LINEAS.flatMap((l, f) => [...l].map((c, k) => ({ c, f, k }))).filter((x) => /\p{L}/u.test(x.c));
if (LETRAS.length !== 40) throw new Error(`El mensaje tiene ${LETRAS.length} letras, no 40`);

// Casillas del servidor: 20 por fila
const PASO = 650 / 20;
const celda = (i: number) => ({ x: X + 26 + (i % 20) * PASO, y: Math.floor(i / 20) * 44 });

// Punto de una línea quebrada a `d` píxeles de su comienzo
const recorre = (p: [number, number][], d: number): [number, number] => {
  let resto = Math.max(0, d);
  for (let i = 1; i < p.length; i++) {
    const largo = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (resto < largo) return [p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * resto) / largo, p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * resto) / largo];
    resto -= largo;
  }
  return p[p.length - 1];
};

const Puntos: React.FC = () => {
  const { t } = useT();
  const k = Math.floor(t * 3) % 4;
  return <span>{[0, 1, 2].map((i) => <span key={i} style={{ opacity: i < k ? 1 : 0.25 }}>.</span>)}</span>;
};

export const WhatsappEscribiendo: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- geometría ----------
  // Servidor: se estira a todo lo ancho para la cuenta y vuelve
  const cuenta = tramo(t, PERO - 0.05, 0, 1) - tramo(t, POR - 0.1, 0, 1);
  const sx = X + (L - X) * cuenta, sw = W + (WT - W) * cuenta;
  const YS = 780, sh = 184 + 206 * cuenta;
  // Luis: grande en la pregunta, luego junto a Ana, y baja cuando entra el servidor
  const m = tramo(t, QOUT, 0, 1);
  const crece = tramo(t, Q2 - 0.45, 0, 1, 0.45);
  const lx = L + (X - L) * m, lw = WT + (W - WT) * m;
  const YL = 1070 + 206 * cuenta;
  const ly = t < LO - 0.3 ? 780 - (40 + 50 * crece) * (1 - m) : tramo(t, LO - 0.3, 780, YL, 0.45);
  const lh = HL + (122 + 224 * crece) * (1 - m);
  const f1h = 96 + 104 * (1 - m), f1y = 82 + 14 * (1 - m); // la fila "Ana escribiendo…"

  // ---------- lo que Ana escribe ----------
  const tramos: [number, number, number, number][] = [ // desde, hasta, letras al empezar y al acabar (en caracteres)
    [TECLEA, A("letras"), 0, TXT.length],
    [POR - 0.1, POR - 0.09, 0, 0],
    [EMPIEZA, VIAJA + 0.4, 0, TXT.length],
    [ENVIA + 0.15, ENVIA + 0.16, 0, 0],
    [ESO + 0.05, ARREP - 0.15, 0, 29],
    [ARREP, ARREP + 0.75, 29, 0],
    [RES + 0.1, A("escribe", 1), 0, 29],
    [NUNCA + 0.1, A("borra", 2) + 0.35, 29, 0],
    [MANDASELO + 0.45, A("escribe", 2) + 0.2, 0, 29],
    [NUNCA2, A("envia", 1) + 0.35, 29, 0],
    [CTA + 0.15, CTA + 1.1, 0, 18],
  ];
  const act = [...tramos].reverse().find((x) => t >= x[0]);
  const n = act ? Math.round(act[2] + (act[3] - act[2]) * lin(t, act[0], act[1])) : 0;
  const borrando = !!act && act[2] > act[3];
  const cursor = <span style={{ opacity: Math.floor(t * 2.2) % 2 ? 0 : 1, color: C.violeta }}>|</span>;

  // ---------- estado de la señal ----------
  const enLuis: [number, number][] = [[-1, QOUT], [LLEGA + 0.35, BORRA], [PAQ2 + 0.75, RES], [VE, 1e9]];
  const enServ: [number, number][] = [[LLEGA - 0.25, BORRA], [PAQ2 + 0.45, RES], [PAQ3 + 0.42, 1e9]];
  const sinSenal: [number, number][] = [[POR - 0.02, VIAJA + 0.3], [BORRA + 0.05, PAQ2 + 0.3], [RES + 0.05, PAQ3 + 0.27]];
  const suma = (v: [number, number][]) => Math.max(...v.map(([a, b]) => vis(t, a, b)));
  const verde = suma(enLuis);
  const nuevo = vis(t, BORRA + 0.15, PAQ2 + 0.55); // lo que envió sí llega: entero y de una vez

  const mal = t >= CUATRO && t < POR;
  const ruta = mal ? C.rojo : t > QOUT + 0.3 && enServ.some(([a, b]) => t >= a && t < b) ? C.verde : C.flecha;

  // ---------- una sola selección: cada una se apaga antes de que entre la siguiente ----------
  const sel: { a: number; b: number; x: number; y: number; w: number; h: number; c: string; r?: number }[] = [
    { a: -1, b: Q2 - 0.5, x: lx + 24, y: ly + f1y, w: lw - 48, h: f1h, c: C.verde },
    { a: Q2, b: QOUT - 0.15, x: lx + 24, y: ly + 320, w: lw - 48, h: 200, c: C.rojo },
    { a: TECLEA - 0.1, b: LO - 0.1, x: X, y: YA, w: W, h: HA, c: C.violeta, r: 26 },
    { a: UN - 0.1, b: CUATRO - 0.25, x: sx, y: YS, w: sw, h: sh, c: C.blanco, r: 26 },
    { a: CUATRO - 0.1, b: POR - 0.25, x: L + 18, y: YS + 286, w: WT - 36, h: 86, c: C.rojo },
    { a: EMPIEZA - 0.1, b: SENAL, x: X, y: YA, w: W, h: HA, c: C.violeta, r: 26 },
    { a: SENAL + 0.4, b: VIAJA - 0.15, x: CX - 114, y: 693, w: 228, h: 56, c: C.verde, r: 14 },
    { a: LLEGA + 0.3, b: NINGUNA - 0.3, x: X, y: ly, w: W, h: HL, c: C.verde, r: 26 },
    { a: NINGUNA - 0.1, b: PARA - 0.3, x: L, y: 1306, w: WT, h: 84, c: C.verde },
    { a: PARA - 0.1, b: BORRA - 0.3, x: X, y: YA, w: W, h: HA, c: C.violeta, r: 26 },
    { a: BORRA - 0.1, b: SI, x: X, y: ly, w: W, h: HL, c: C.blanco, r: 26 },
    { a: A("ana", 3) - 0.1, b: VISTO - 0.3, x: X, y: YA, w: W, h: HA, c: C.violeta, r: 26 },
    { a: VISTO - 0.1, b: RES, x: X, y: ly, w: W, h: HL, c: C.verde, r: 26 },
    { a: VE - 0.1, b: NUNCA - 0.3, x: L, y: 1306, w: WT, h: 84, c: C.verde },
    { a: NUNCA - 0.1, b: MANDASELO, x: L, y: 1406, w: WT, h: 84, c: C.rojo },
    { a: MANDASELO + 0.35, b: CTA - 0.1, x: X, y: YA, w: W, h: HA, c: C.violeta, r: 26 },
  ];

  const cab = (izq: number, hijo: React.ReactNode, o = 1) => (
    <div style={{ position: "absolute", left: izq, top: 22, height: 42, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap", opacity: o }}>{hijo}</div>
  );

  return (
    <Fondo>
      <Audio src={staticFile("mix/whatsapp-escribiendo.wav")} />
      <Marca />

      {/* Títulos: cada uno se va antes de que entre el siguiente */}
      <Escribe y={264} size={72} out={QOUT} lineas={[
        [pal("¿Cómo", -1), pal("sabe", A("sabe")), pal("WhatsApp", A("whatsapp", 0))],
        [pal("que", A("que", 0)), pal("te", A("te")), pal("están", A("estan"))],
        [pal("escribiendo?", A("escribiendo", 0), C.verde)],
      ]} />
      <Escribe y={552} size={60} out={QOUT} lineas={[
        [pal("¿Y", Q2 - 0.3), pal("se", Q2 - 0.2), pal("chiva", A("chiva") - 0.2), pal("de", A("de", 0) - 0.25), pal("lo", A("lo", 0) - 0.25), pal("que", A("que", 1) - 0.27), pal("borra?", A("borra", 0) - 0.3, C.rojo)],
      ]} />
      <Escribe y={290} size={68} out={LO - 0.24} lineas={[[pal("Ana", TECLEA - 0.08, C.violeta), pal("escribe", TECLEA + 0.05), pal("a", A("a", 0)), pal("Luis", A("luis", 0))]]} />
      <Escribe y={290} size={64} out={PERO - 0.2} lineas={[[pal("Fácil:", FACIL - 0.15), pal("un", UN), pal("aviso", A("aviso")), pal("por", A("por", 0)), pal("letra", A("letra", 0))]]} />
      <Escribe y={290} size={68} out={CUATRO - 0.36} lineas={[[pal("¿Y", PERO + 0.05), pal("con", PERO + 0.1), pal("todo", PERO + 0.15), pal("WhatsApp?", A("whatsapp", 1) + 0.15)]]} />
      <Escribe y={290} size={68} out={POR - 0.24} lineas={[[pal("Demasiados", CUATRO, C.rojo), pal("avisos", CUATRO + 0.25, C.rojo)]]} />
      <Escribe y={290} size={68} out={MANDA - 0.34} lineas={[[pal("Cuando", POR + 0.03), pal("Ana", EMPIEZA - 0.15, C.violeta), pal("empieza…", A("empieza"))]]} />
      <Escribe y={290} size={68} out={LLEGA - 0.24} lineas={[[pal("manda", MANDA), pal("una", A("una")), pal("señal", SENAL, C.verde), pal("aparte", A("aparte"), C.verde)]]} />
      <Escribe y={290} size={68} out={PARA - 0.24} lineas={[[pal("Llega", LLEGA), pal("sin", A("sin")), pal("ninguna", NINGUNA), pal("letra", A("letra", 1) - 0.08)]]} />
      <Escribe y={290} size={64} out={SI - 0.24} lineas={[[pal("Si", PARA), pal("para", PARA + 0.05), pal("o", A("o")), pal("envía,", ENVIA), pal("se", A("se", 1)), pal("borra", BORRA)]]} />
      <Escribe y={290} size={68} out={VISTO - 0.24} lineas={[[pal("¿Y", SI), pal("si", SI + 0.12), pal("se", A("se", 2) - 0.1), pal("arrepiente?", ARREP - 0.1)]]} />
      <Escribe y={290} size={64} out={LUIS - 0.26} lineas={[[pal("Luis", VISTO), pal("quizá", A("quiza")), pal("lo", A("lo", 2)), pal("haya", A("haya")), pal("visto", A("visto"))]]} />
      <Escribe y={250} size={64} out={MANDASELO + 0.05} lineas={[
        [pal("Luis", LUIS), pal("ve", VE), pal("que", A("que", 2)), pal("Ana", A("ana", 4), C.violeta), pal("escribe,", A("escribe", 1), C.verde)],
        [pal("nunca", NUNCA), pal("lo", A("lo", 3)), pal("que", A("que", 3)), pal("borra", A("borra", 2) - 0.1, C.rojo)],
      ]} />
      <Escribe y={250} size={64} out={CTA - 0.04} lineas={[
        [pal("Mándaselo", MANDASELO + 0.3), pal("a", A("a", 1) + 0.03), pal("quien", A("quien"))],
        [pal("escribe", A("escribe", 2)), pal("y", A("y", 1)), pal("nunca", NUNCA2 - 0.15), pal("envía", A("envia", 1) - 0.24)],
      ]} />
      <Escribe y={250} size={66} lineas={[[pal("Sígueme", CTA + 0.2), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Ana */}
      <Persona x={175} y={YA + 25} nombre="Ana" at={QOUT + 0.2} />
      <Tarjeta x={X} y={YA} w={W} h={HA} titulo="Móvil de Ana" icono="movil" color={C.violeta} at={QOUT + 0.2}>
        <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, height: 108, borderRadius: 12, background: C.fila, padding: "0 20px", display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1.2, whiteSpace: "pre", color: borrando ? C.rojo : C.blanco }}>
          {n === 0 ? <div>{cursor}<span style={{ color: C.gris }}>Mensaje</span></div> : (
            <>
              <div>{LINEAS[0].slice(0, n)}{n <= LINEAS[0].length ? cursor : null}</div>
              {n > LINEAS[0].length ? <div>{LINEAS[1].slice(0, n - LINEAS[0].length)}{cursor}</div> : null}
            </>
          )}
        </div>
      </Tarjeta>
      <Texto x={X + W - 26} y={YA + 43} tipo="dato" size={38} ancla="der" color={C.violeta} at={A("40|cuarenta", 0)} out={POR - 0.1}>40 letras</Texto>
      <Texto x={X + W - 26} y={YA + 43} size={36} ancla="der" at={PARA} out={ENVIA - 0.12}>para</Texto>
      <Texto x={X + W - 26} y={YA + 43} size={36} ancla="der" at={ENVIA + 0.08} out={ESO}>enviado</Texto>
      <Texto x={X + W - 26} y={YA + 43} size={36} ancla="der" color={C.rojo} at={ARREP} out={RES - 0.1}>lo borra</Texto>
      <Texto x={X + W - 26} y={YA + 43} size={36} ancla="der" color={C.rojo} at={NUNCA + 0.1} out={MANDASELO + 0.1}>lo borra</Texto>

      {/* Flechas: Ana → servidor → Luis */}
      <Flecha de={[CX, YA + HA + 12]} a={[CX, YS - 14]} at={TECLEA + 0.35} color={ruta} />
      <Flecha de={[CX, YS + sh + 12]} a={[CX, YL - 14]} at={LO + 0.2} color={ruta} />

      {/* Servidor */}
      <Tarjeta x={sx} y={YS} w={sw} h={sh} at={LO + 0.02}>
        {cab(26, <><Img src={staticFile("logos/wa/whatsapp.svg")} style={{ width: 42, height: 42 }} />Servidor</>)}
      </Tarjeta>
      <Texto x={X + W - 26} y={YS + 43} tipo="dato" size={38} ancla="der" at={AVISOS - 0.3} out={CIEN - 0.15}>40 avisos</Texto>
      {/* suelo de las 40 casillas y, encima, cada letra que cae en la suya */}
      {LETRAS.map((_, i) => <div key={i} style={{ position: "absolute", left: celda(i).x, top: YS + 80 + celda(i).y, width: 28, height: 38, borderRadius: 6, background: C.hueco, border: `2px solid ${C.linea}`, boxSizing: "border-box", opacity: vis(t, LO + 0.15, CIEN - 0.15) }} />)}
      {LETRAS.map((l, i) => {
        const c = celda(i);
        const cy = YS + 80 + c.y;
        // sale de su sitio en el mensaje, baja por la flecha y entra en su casilla; pasan por la flecha a intervalos iguales
        const V = 1700;
        const de: [number, number] = [X + 44 + l.k * 17 - 6, YA + HA - 22 - 108 + 14 + l.f * 41];
        const t0 = FACIL + 0.3 + i * ((AVISOS - FACIL - 0.55) / 40) - Math.hypot(CX - 14 - de[0], YA + HA + 10 - de[1]) / V;
        const [px, py] = recorre([de, [CX - 14, YA + HA + 10], [CX - 14, cy], [c.x, cy]], (t - t0) * V);
        const fuera = CIEN - 0.15;
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, width: 28, height: 38, borderRadius: 6, background: C.blanco, color: "#111", fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: "36px", textAlign: "center", opacity: ease(t, t0, 0.08) * (1 - ease(t, fuera, 0.2)) }}>{l.c}</div>
        );
      })}
      <div style={{ position: "absolute", left: L + 34, top: YS + 266, width: WT - 68, height: 4, borderRadius: 2, background: C.flecha, opacity: vis(t, ASI + 0.25, POR - 0.15) }} />
      {/* 100.000.000.000 × 40 = 4.000.000.000.000 */}
      {[
        { y: 118, a: CIEN, e: "mensajes al día", ea: A("mensajes"), c: C.blanco, trozos: [["100", CIEN], [".000", A("mil")], [".000.000", A("millones")]] },
        { y: 214, a: ASI, e: "avisos cada uno", ea: ASI + 0.12, c: C.blanco, trozos: [["× 40", ASI]] },
        { y: 330, a: CUATRO, e: "avisos al día", ea: A("avisos", 1), c: C.rojo, trozos: [["4", CUATRO], [".000.000.000.000", A("billones")]] },
      ].map((f) => (
        <React.Fragment key={f.y}>
          <Texto x={L + 34} y={YS + f.y} size={34} color={f.c === C.rojo ? C.rojo : C.gris} at={f.ea} out={POR - 0.12}>{f.e}</Texto>
          <Texto x={L + WT - 34} y={YS + f.y} tipo="dato" size={62} ancla="der" color={f.c} out={POR - 0.12}>
            {f.trozos.map(([s, a]) => <span key={s} style={{ opacity: ease(t, a as number, 0.15) }}>{s}</span>)}
          </Texto>
        </React.Fragment>
      ))}
      {/* qué pasa por el servidor */}
      <div style={{ opacity: suma(sinSenal) }}><Texto x={X + 28} y={YS + 122} tipo="dato" size={38} color={C.gris}>señal: ninguna</Texto></div>
      <div style={{ opacity: suma(enServ) }}><Texto x={X + 28} y={YS + 122} tipo="dato" size={38} color={C.verde}>señal: escribiendo</Texto></div>

      {/* Luis: empieza siendo tu móvil, grande */}
      <Persona x={175} y={ly + 15} nombre="Luis" color={C.blanco} at={QOUT + 0.3} />
      <Tarjeta x={lx} y={ly} w={lw} h={lh}>
        {cab(26, <><svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={C.blanco} strokeWidth={1.8} strokeLinecap="round"><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10 6h4" /></svg>Tu móvil</>, 1 - ease(t, QOUT, 0.15))}
        {cab(26, <><svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={C.blanco} strokeWidth={1.8} strokeLinecap="round"><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10 6h4" /></svg>Móvil de Luis</>, ease(t, QOUT + 0.12, 0.15))}
        <div style={{ position: "absolute", left: 22, right: 22, top: f1y, height: f1h, borderRadius: 12, background: C.fila }}>
          <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: HAND, fontSize: 40 + 32 * (1 - m), color: C.violeta }}>Ana</div>
          {[{ o: verde, c: C.verde, h: <>escribiendo<Puntos /></> }, { o: nuevo, c: C.blanco, h: <>mensaje nuevo</> }, { o: t > BORRA && t < RES ? 0 : 1 - ease(verde, 0, 0.5), c: C.gris, h: <>en línea</> }].map((e, i) => (
            <div key={i} style={{ position: "absolute", left: 130 + 70 * (1 - m), top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40 + 32 * (1 - m), color: e.c, opacity: e.o }}><span>{e.h}</span></div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: 320, height: 200, borderRadius: 12, background: C.fila, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", fontFamily: MONO, fontWeight: 700, fontSize: 58, color: C.blanco, opacity: crece * (1 - ease(t, QOUT + 0.05, 0.3)) }}>
          <span>lo que borra</span><span style={{ color: C.rojo, fontSize: 72 }}>¿?</span>
        </div>
      </Tarjeta>

      {/* La señal: un paquete sin letras que va aparte */}
      <Paquete puntos={[[CX, YA + HA - 10], [CX, 721]]} at={SENAL} dur={0.4} out={VIAJA} color={C.verde} texto="escribiendo" />
      <Paquete puntos={[[CX, 721], [CX, 1017]]} at={VIAJA} dur={LLEGA - VIAJA} out={LLEGA} color={C.verde} texto="escribiendo" />
      <Paquete puntos={[[CX, 1017], [CX, 1058]]} at={LLEGA} dur={0.35} out={LLEGA + 0.25} color={C.verde} texto="escribiendo" />
      {[PAQ2, PAQ3].map((a) => <Paquete key={a} puntos={[[CX, YA + HA + 30], [CX, 1080]]} at={a} dur={0.7} out={a + 0.55} color={C.verde} />)}

      {/* Lo que llega a Luis, y el resumen */}
      <Fila x={L} y={1306} w={WT} h={84} izq="letras que llegan" der={<span style={{ fontSize: 48 }}>0</span>} colorDer={C.blanco} at={NINGUNA - 0.15} out={PARA - 0.3} />
      <Fila x={L} y={1306} w={WT} h={84} izq="que Ana escribe" der={<span style={{ marginRight: 78 }}>Luis lo ve</span>} colorDer={C.verde} at={VE - 0.1} />
      <Sello x={L + WT - 50} y={1348} tipo="ok" size={52} at={A("escribe", 1)} />
      <Fila x={L} y={1406} w={WT} h={84} izq="lo que Ana borra" der={<span style={{ marginRight: 78 }}>nunca lo ve</span>} colorDer={C.rojo} at={NUNCA - 0.1} />
      <Sello x={L + WT - 50} y={1448} tipo="mal" size={52} at={A("borra", 2)} />

      {sel.map((s, i) => t >= s.a - 0.05 && t < s.b + 0.25 ? <Seleccion key={i} x={s.x} y={s.y} w={s.w} h={s.h} at={s.a} out={s.b} color={s.c} r={s.r ?? 18} /> : null)}

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
