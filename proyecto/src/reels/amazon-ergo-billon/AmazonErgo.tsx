// "¿Por qué Amazon suelta su IA?" · estilo kodekloud · voz de Adnan (guion 21)
// Un solo dibujo: la caja de la IA sale de Amazon, enseña sus números, se mide, y acaba siendo la receta que lleva al horno.
// Colores: cian = la IA (la receta que se regala), ámbar = el horno (lo que Amazon alquila), rojo = no cabe. Ramón, en blanco.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const SUELTA = A("suelta", 0);
const DESCARGA = A("descargues");
const MAS = A("mas", 0);
const BILLON = A("billon", 0);
const LOS = A("los");
const GUARDA = A("guarda");
const ERGO = A("ergo");
const PUEDES = A("puedes");
const NEGOCIO = A("negocio", 0);
const UNA = A("una", 1);
const PRUEBA = A("prueba");
const PROGRAMA = A("programa");
const GPT = A("gpt");
const P65 = A("65");
const P55 = A("55");
const POR2 = A("por", 1);
const YPOR = POR2 - 0.12;
const JUGADA = A("jugada");
const REGALAR = A("regalar");
const RECETA = A("receta");
const ALQUILAR = A("alquilar");
const HORNO = A("horno");
const RAMON = A("ramon");
const QUIERE = A("quiere");
const BAJAR = A("bajar");
const TIENDA = A("tienda");
const NO = A("no", 0);
const CABE = A("cabe");
const PORTATIL = A("portatil");
const NECESITA = A("necesita");
const ORDENADORES = A("ordenadores");
const ENORMES = A("enormes");
const AMAZON4 = A("amazon", 3);
const VIVE = A("vive");
const ALQUILARLOS = A("alquilarlos");
const LECTURA = A("lectura");
const TU2 = A("tu", 1);
const GENEROSIDAD = A("generosidad");
const NEGOCIO2 = A("negocio", 1);
const CTA = A("noticias");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924, R = L + W;
const YA = 500; // tarjeta de Amazon
const YS = 584, HS = 440, WS = 396, XR = 102, XH = 582; // receta y horno, dentro de Amazon
const BW = 319, BH = 194, YB = YS + 84; // Ergo del tamaño que luego no cabe en el portátil
const XP = 300, YP = 1316; // centro de la pantalla del portátil

// Trayectoria de una caja: [cuándo, x, y, ancho, alto, cabecera]
type Paso = [number, number, number, number, number, number];
const pista = (t: number, pasos: Paso[], dur = 0.5) =>
  [1, 2, 3, 4, 5].map((i) => pasos.slice(1).reduce((v, p) => (t < p[0] ? v : tramo(t, p[0], v, p[i], dur)), pasos[0][i]));

// Los números donde la IA guarda lo aprendido: cifras sueltas, no son un dato
const CIFRAS = "3817402965183746205918".split("");
const cifra = (f: number, c: number) => CIFRAS[Math.floor(Math.abs(Math.sin(f * 78.2 + c * 12.98 + 3.1) * 43758.5)) % CIFRAS.length];

const CajaIA: React.FC<{ x: number; y: number; w: number; h: number; hh: number; nombre: string; op?: number; luz: number; borde?: string; solo?: number }> = ({ x, y, w, h, hh, nombre, op = 1, luz, borde = C.cian, solo = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 18, background: C.caja2, border: `4px solid ${borde}`, overflow: "hidden", opacity: op }}>
    <div style={{ position: "absolute", left: 22, top: 17, fontFamily: HAND, fontSize: 44, lineHeight: 1, color: C.cian, whiteSpace: "nowrap", opacity: clamp01(1 - 2 * solo) }}>{nombre}</div>
    {solo > 0 ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 56, lineHeight: 1, color: C.cian, opacity: clamp01(2 * solo - 1) }}>{nombre}</div> : null}
    {Array.from({ length: 9 * 16 }, (_, i) => {
      const f = Math.floor(i / 16), c = i % 16;
      const paso = w < 900 ? 53 : 55, izq = w < 900 ? 24 : 18;
      const cabe = clamp01((w - 12 - izq - (c + 1) * paso) / 20 + 1) * clamp01((h - 8 - hh - (f + 1) * 50) / 20 + 1) * clamp01(1 - 2 * solo);
      if (izq + (c + 1) * paso > w - 4 || hh + (f + 1) * 50 > h - 2 || cabe <= 0) return null;
      const k = clamp01(luz * 12 - f - c * 0.12);
      return (
        <div key={i} style={{ position: "absolute", left: izq + c * paso, top: hh - 4 + f * 50, width: paso, height: 50, lineHeight: "50px", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.cian, opacity: (0.45 + 0.5 * k) * cabe }}>
          {cifra(f, c)}
        </div>
      );
    })}
  </div>
);

const Tienda: React.FC<{ size: number; color?: string }> = ({ size, color = C.blanco }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    <path d="M4 3.500h16l1.500 5.500h-19zM2.500 9a3.100 3.100 0 0 0 6.300 0 3.100 3.100 0 0 0 6.400 0 3.100 3.100 0 0 0 6.300 0M4.500 12v8.500h15V12M10 20.500V15.500h4.500v5" />
  </svg>
);

export const AmazonErgo: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const T_PRUEBA = UNA - 0.13; // la caja se vuelve la fila de la prueba
  const T_VUELVE = YPOR - 0.12; // y vuelve a su sitio dentro de Amazon
  const T_LADO = ALQUILAR - 0.2; // la receta deja hueco al horno

  // Tarjeta de Amazon: entera, plegada en una línea, estirada para la prueba y, al final, con receta y horno dentro
  const ha = [[MAS - 0.12, 110], [T_PRUEBA, 690], [T_VUELVE, 550]].reduce((v, [a, b]) => (t < a ? v : tramo(t, a, v, b)), 490);

  const nombre = t < ERGO ? "IA" : "Ergo";
  const luz = ease(t, LOS, 1.5, (x) => x);
  const [x, y, w, h, hh] = pista(t, [
    [0, 298, 588, 484, 344, 78],
    [DESCARGA - 0.35, 298, 1110, 484, 344, 78],
    [MAS - 0.12, L, 640, W, 766, 300],
    [PUEDES - 0.1, 298, 660, 484, 244, 78],
    [T_PRUEBA, 112, 640, 212, 84, 84],
    [T_VUELVE, 298, 620, 484, 344, 78],
    [JUGADA - 0.1, 540 - BW / 2, YB, BW, BH, 78],
    [T_LADO, XR + (WS - BW) / 2, YB, BW, BH, 78],
  ]);
  const xr = tramo(t, T_LADO, 540 - WS / 2, XR); // tarjeta de la receta

  // La copia que se baja Ramón
  const [cx, cy] = pista(t, [
    [0, XR + (WS - BW) / 2, YB, BW, BH, 78],
    [BAJAR - 0.05, XP - BW / 2, YP - BH / 2, BW, BH, 78],
    [NECESITA + 0.1, XH + (WS - BW) / 2, YB, BW, BH, 78],
  ], 0.6);
  const mal = ease(t, NO, 0.15) * (1 - ease(t, NECESITA + 0.1, 0.25));
  const enHorno = ease(t, ORDENADORES + 0.05, 0.3);
  const caliente = ease(t, HORNO, 0.25);
  const FIN_R = TU2 - 0.3; // Ramón deja sitio a la pregunta

  const barra = (valor: number, at: number) => Math.round((valor / 5) * ease(t, at, 0.7));
  const num = "1.000.000.000.000";
  const escritos = Math.round(num.length * clamp01((t - BILLON + 0.05) / 0.5));
  const grande = vis(t, BILLON - 0.1, PUEDES - 0.25);

  return (
    <Fondo>
      <Audio src={staticFile("mix/amazon-ergo-billon.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={290} size={72} out={MAS - 0.3} lineas={[
        [pal("¿Por", -1), pal("qué", A("que", 0)), pal("Amazon", A("amazon", 0))],
        [pal("suelta", SUELTA), pal("su", A("su", 0)), pal("IA?", A("ia", 0), C.cian)],
      ]} />
      <Escribe y={290} size={66} out={GUARDA - 0.26} lineas={[
        [pal("Más", MAS), pal("de", MAS + 0.1), pal("un", A("un", 0)), pal("billón", BILLON, C.cian)],
        [pal("de", A("de", 2)), pal("parámetros", A("parametros"))],
      ]} />
      <Escribe y={330} size={66} out={ERGO - 0.26} lineas={[[pal("Guarda", GUARDA), pal("lo", GUARDA + 0.2), pal("aprendido", A("lo", 0) + 0.05, C.cian)]]} />
      <Escribe y={290} size={66} out={PRUEBA - 0.26} lineas={[
        [pal("Se", ERGO), pal("llama", ERGO + 0.06), pal("Ergo:", ERGO + 0.12, C.cian)],
        [pal("úsala", A("usarla")), pal("en", A("en", 0)), pal("tu", A("tu", 0)), pal("negocio", NEGOCIO)],
      ]} />
      <Escribe y={290} size={60} out={YPOR - 0.26} lineas={[
        [pal("Según", PRUEBA), pal("Amazon,", PRUEBA + 0.2), pal("programa", PROGRAMA)],
        [pal("mejor", A("mejor"), C.cian), pal("que", A("que", 3)), pal("GPT-5.5", GPT)],
      ]} />
      <Escribe y={290} size={72} out={REGALAR - 0.26} lineas={[
        [pal("¿Y", YPOR), pal("por", POR2), pal("qué", POR2 + 0.15)],
        [pal("la", A("la", 1)), pal("suelta?", A("suelta", 1), C.cian)],
      ]} />
      <Escribe y={290} size={66} out={QUIERE - 0.26} lineas={[
        [pal("Regalar", REGALAR), pal("la", REGALAR + 0.25), pal("receta", RECETA, C.cian)],
        [pal("y", RECETA + 0.3), pal("alquilar", ALQUILAR), pal("el", A("el")), pal("horno", HORNO - 0.05, C.ambar)],
      ]} />
      <Escribe y={330} size={66} out={NO - 0.26} lineas={[[pal("Ramón", QUIERE), pal("la", QUIERE + 0.08), pal("quiere", QUIERE + 0.16)]]} />
      <Escribe y={330} size={66} out={ORDENADORES - 0.22} lineas={[[pal("No", NO, C.rojo), pal("cabe", CABE, C.rojo), pal("en", A("en", 1)), pal("su", A("en", 1) + 0.05), pal("portátil", PORTATIL - 0.05)]]} />
      <Escribe y={290} size={66} out={LECTURA - 0.26} lineas={[
        [pal("Necesita", ORDENADORES + 0.03), pal("ordenadores", ORDENADORES + 0.13)],
        [pal("que", AMAZON4 - 0.1), pal("Amazon", AMAZON4), pal("alquila", VIVE + 0.1, C.ambar)],
      ]} />
      <Escribe y={290} size={62} out={TU2 - 0.26} lineas={[
        [pal("Es", LECTURA), pal("mi", LECTURA + 0.08), pal("lectura:", LECTURA + 0.16)],
        [pal("Amazon", A("ellos")), pal("no", A("no", 1)), pal("lo", A("no", 1) + 0.12), pal("cuenta", A("cuentan")), pal("así", A("asi"))],
      ]} />
      <Escribe y={290} size={66} out={CTA - 0.2} lineas={[
        [pal("¿Tú", TU2), pal("qué", TU2 + 0.12), pal("ves?", A("ves"))],
        [pal("¿Generosidad", GENEROSIDAD, C.cian), pal("o", A("o")), pal("negocio?", A("o") + 0.06, C.ambar)],
      ]} />
      <Escribe y={290} size={66} lineas={[[pal("Sígueme", CTA + 0.04), pal("en", CTA + 0.14)], [pal("noticiasde.ia", CTA + 0.24, C.cian)]]} />

      {/* Amazon: de donde sale la IA */}
      <Tarjeta x={L} y={YA} w={W} h={ha} />
      <Texto x={L + 30} y={YA + 46} size={42} out={PRUEBA - 0.2}>Amazon</Texto>
      <Texto x={R - 30} y={YA + 55} size={34} ancla="der" color={C.gris} at={MAS + 0.12} out={T_PRUEBA - 0.1}>deja que te la descargues</Texto>
      <Texto x={L + 30} y={YA + 55} size={40} at={PRUEBA} out={T_VUELVE - 0.1}>Prueba de la propia Amazon</Texto>
      <Texto x={R - 30} y={YA + 55} size={34} ancla="der" color={C.gris} at={PROGRAMA} out={T_VUELVE - 0.1}>programar</Texto>
      <Texto x={L + 30} y={YA + 46} size={42} at={T_VUELVE + 0.1}>Amazon</Texto>

      {/* El destino: para ti */}
      {[[-1, MAS - 0.2, "para ti", 1110], [YPOR + 0.05, JUGADA - 0.15, "¿por qué?", 1170]].map(([a, b, s, yy], i) => (
        <React.Fragment key={i}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, a as number, b as number) }}>
            <rect x={300} y={(yy as number) + 2} width={480} height={i ? 240 : 340} rx={18} fill="none" stroke={C.flecha} strokeWidth={4} strokeDasharray="14 14" />
          </svg>
          <Texto x={540} y={(yy as number) + (i ? 122 : 172)} size={56} ancla="centro" color={C.gris} at={a as number} out={b as number}>{s}</Texto>
          <Flecha de={[540, (yy as number) - (i ? 110 : 108)]} a={[540, (yy as number) - 14]} color={C.cian} grosor={6} at={i ? POR2 + 0.1 : SUELTA} out={b as number} />
        </React.Fragment>
      ))}

      {/* Tu negocio */}
      <Flecha de={[540, 920]} a={[540, 1026]} color={C.cian} grosor={6} at={A("usarla")} out={T_PRUEBA - 0.2} />
      <Tarjeta x={298} y={1040} w={484} h={300} at={PUEDES + 0.1} out={T_PRUEBA - 0.2}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 36, display: "flex", justifyContent: "center" }}><Tienda size={150} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: HAND, fontSize: 44, lineHeight: 1.1, color: C.blanco }}>tu negocio</div>
      </Tarjeta>

      {/* La prueba: dos barras con la misma escala, 1 segmento = 5 puntos */}
      {[{ v: 65, at: P65, y0: 640, c: C.cian, en: PROGRAMA }, { v: 55, at: P55, y0: 880, c: C.blanco, en: GPT }].map((b, i) => (
        <React.Fragment key={i}>
          {i ? (
            <div style={{ position: "absolute", left: 112, top: b.y0, width: 252, height: 84, boxSizing: "border-box", borderRadius: 18, background: C.caja2, border: `4px solid ${C.gris}`, fontFamily: HAND, fontSize: 44, lineHeight: "76px", textAlign: "center", color: C.blanco, opacity: vis(t, b.en - 0.05, T_VUELVE) }}>GPT-5.5</div>
          ) : null}
          <Texto x={968} y={b.y0 + 42} size={92} tipo="dato" ancla="der" color={b.c} at={b.at} out={T_VUELVE}>{b.v}<span style={{ fontSize: 40, color: C.gris }}> puntos</span></Texto>
          <div style={{ position: "absolute", left: 112, top: b.y0 + 104, width: 856, height: 70, display: "flex", gap: 6, opacity: vis(t, T_PRUEBA + 0.3 + i * 0.12, T_VUELVE) }}>
            {Array.from({ length: 20 }, (_, k) => <div key={k} style={{ flex: 1, borderRadius: 5, background: k < barra(b.v, b.at) ? b.c : C.linea }} />)}
          </div>
        </React.Fragment>
      ))}
      <Texto x={112} y={1110} size={36} tipo="dato" color={C.gris} at={T_PRUEBA + 0.5} out={T_VUELVE - 0.1}>0</Texto>
      <Texto x={968} y={1110} size={36} tipo="dato" ancla="der" color={C.gris} at={T_PRUEBA + 0.5} out={T_VUELVE - 0.1}>100</Texto>

      {/* La receta */}
      <Tarjeta nivel={2} x={xr} y={YS} w={WS} h={HS} at={REGALAR - 0.15} />
      <Texto x={xr + WS / 2} y={YS + 44} size={42} ancla="centro" color={C.cian} at={RECETA - 0.05}>La receta</Texto>
      <Texto x={xr + WS / 2} y={YS + 322} size={34} ancla="centro" color={C.gris} at={RECETA + 0.1}>la IA</Texto>
      <Texto x={xr + WS / 2} y={YS + 386} size={52} ancla="centro" color={C.cian} at={REGALAR}>gratis</Texto>

      {/* El horno: ordenadores enormes */}
      <Tarjeta nivel={2} x={XH} y={YS} w={WS} h={HS} at={ALQUILAR} />
      <Texto x={XH + WS / 2} y={YS + 44} size={42} ancla="centro" color={C.ambar} at={HORNO - 0.05}>El horno</Texto>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, ALQUILAR + 0.1) }}>
        <rect x={XH + 12} y={YB - 10} width={WS - 24} height={BH + 20} rx={16} fill={C.hueco} stroke={caliente > 0.5 ? C.ambar : C.gris} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={XH + 38} y={YB + 4 + i * 48} width={BW} height={40} rx={8} fill={C.fila} stroke={C.linea} strokeWidth={2} />
            <path d={`M${XH + 180} ${YB + 24 + i * 48}h150`} stroke={C.flecha} strokeWidth={5} strokeLinecap="round" strokeDasharray="22 14" />
            {[0, 1, 2].map((k) => <circle key={k} cx={XH + 64 + k * 26} cy={YB + 24 + i * 48} r={7} fill={C.ambar} opacity={0.25 + 0.75 * clamp01(caliente * 4 - i)} />)}
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => [XH + 25, XH + WS - 25].map((px) => <circle key={`${i}${px}`} cx={px} cy={YB + 24 + i * 48} r={6} fill={C.ambar} opacity={enHorno * clamp01(ease(t, ENORMES, 0.4) * 4 - i)} />))}
      </svg>
      <Texto x={XH + WS / 2} y={YS + 322} size={31} ancla="centro" color={C.gris} at={ORDENADORES}>ordenadores enormes</Texto>
      <Texto x={XH + WS / 2} y={YS + 386} size={52} ancla="centro" color={C.ambar} at={HORNO + 0.1}>de alquiler</Texto>
      <Flecha de={[XR + WS + 14, YB + BH / 2]} a={[XH - 24, YB + BH / 2]} color={C.blanco} grosor={6} at={HORNO + 0.15} />

      {/* La caja de la IA (y su copia en Amazon mientras se descarga) */}
      {t < MAS + 0.2 ? <CajaIA x={298} y={588} w={484} h={344} hh={78} nombre="IA" luz={0} op={0.4 * vis(t, -1, MAS - 0.05)} borde={C.gris} /> : null}
      <CajaIA x={x} y={y} w={w} h={h} hh={hh} nombre={nombre} luz={luz} />
      <div style={{ opacity: grande }}>
        <Texto x={540} y={746} size={38} ancla="centro" color={C.gris}>más de</Texto>
        <div style={{ position: "absolute", left: 540 - 24.5 * 17, top: 770, width: 49 * 17 + 10, fontFamily: MONO, fontWeight: 700, fontSize: 98, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>{num.slice(0, escritos)}</div>
        <Texto x={540} y={898} size={42} ancla="centro" color={C.cian} at={A("parametros") - 0.05}>parámetros</Texto>
      </div>

      {/* Ramón, su tienda y su portátil */}
      <Persona x={780} y={1206} size={130} nombre="Ramón" color={C.blanco} at={RAMON - 0.05} out={FIN_R} />
      <div style={{ position: "absolute", left: 892, top: 1232, opacity: vis(t, TIENDA - 0.05, FIN_R) }}><Tienda size={92} color={C.gris} /></div>
      <Texto x={938} y={1359} size={32} ancla="centro" color={C.gris} at={TIENDA - 0.05} out={FIN_R}>su tienda</Texto>
      {t >= BAJAR - 0.05 ? <CajaIA x={cx} y={cy} w={BW} h={BH} hh={78} nombre="Ergo" luz={1} solo={ease(t, BAJAR + 0.1, 0.3) * (1 - ease(t, NECESITA + 0.35, 0.3))} /> : null}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, RAMON + 0.1, FIN_R) * (1 - 0.55 * ease(t, NECESITA + 0.3, 0.3)) }}>
        <path d={`M${XP - BW / 2 + 4} ${YP - BH / 2 + 4}h${BW - 8}v${BH - 8}h${8 - BW}z M${XP - 105} ${YP - 65}v130h210v-130z`} fillRule="evenodd" fill={C.rojo} opacity={0.38 * mal} />
        <g fill="none" stroke={mal > 0.5 ? C.rojo : C.blanco} strokeWidth={6} strokeLinejoin="round">
          <rect x={XP - 105} y={YP - 65} width={210} height={130} rx={10} />
          <path d={`M${XP - 105} ${YP + 65}h210l26 26h-262z`} />
        </g>
      </svg>
      <Texto x={XP} y={1452} size={38} ancla="centro" color={C.gris} at={RAMON + 0.1} out={NO - 0.2}>su portátil</Texto>
      <Texto x={XP} y={1452} size={46} ancla="centro" color={C.rojo} at={NO} out={NECESITA + 0.1}>no cabe</Texto>
      <Texto x={XP} y={1452} size={38} ancla="centro" color={C.gris} at={NECESITA + 0.3} out={FIN_R}>su portátil</Texto>

      {/* Paga por usar el horno */}
      <Flecha de={[780, 1194]} a={[780, 1066]} color={C.ambar} grosor={6} at={VIVE - 0.1} out={FIN_R} />
      <Texto x={734} y={1130} size={40} ancla="der" color={C.ambar} at={VIVE} out={FIN_R}>paga alquiler</Texto>
      {[VIVE + 0.15, ALQUILARLOS + 0.1].map((a) => <Paquete key={a} puntos={[[780, 1180], [780, 1080]]} at={a} dur={0.45} color={C.ambar} texto="€" />)}

      {/* La pregunta, debajo de cada pieza */}
      {[{ x0: XR, s: "¿generosidad?", at: GENEROSIDAD, c: C.cian }, { x0: XH, s: "¿negocio?", at: NEGOCIO2, c: C.ambar }].map((o) => (
        <React.Fragment key={o.s}>
          <Flecha de={[o.x0 + WS / 2, 1062]} a={[o.x0 + WS / 2, 1126]} grosor={6} at={o.at - 0.15} />
          <Tarjeta x={o.x0} y={1140} w={WS} h={130} at={o.at - 0.05}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 42, color: o.c }}>{o.s}</div>
          </Tarjeta>
        </React.Fragment>
      ))}
      <Texto x={540} y={1345} size={36} ancla="centro" color={C.gris} at={TU2 - 0.1}>es mi lectura, Amazon no lo cuenta así</Texto>
      <Paquete puntos={[[XR + WS - 10, YB + BH / 2], [XH + 10, YB + BH / 2]]} at={A("perderte")} dur={0.7} color={C.cian} />

      {/* Una sola selección a la vez */}
      <Seleccion x={L + 26} y={724} w={W - 52} h={200} at={BILLON - 0.1} out={LOS - 0.15} color={C.cian} />
      <Seleccion x={L + 18} y={946} w={W - 36} h={442} at={LOS} out={ERGO - 0.25} color={C.cian} />
      <Seleccion x={298} y={1040} w={484} h={300} at={NEGOCIO - 0.1} out={T_PRUEBA - 0.2} color={C.blanco} r={26} />
      <Seleccion x={104} y={632} w={872} h={190} at={P65 - 0.1} out={P55 - 0.2} color={C.cian} />
      <Seleccion x={104} y={872} w={872} h={190} at={P55} out={T_VUELVE - 0.15} color={C.blanco} />
      <Seleccion x={xr} y={YS} w={WS} h={HS} at={REGALAR - 0.05} out={T_LADO - 0.15} color={C.cian} r={22} />
      <Seleccion x={XH} y={YS} w={WS} h={HS} at={ALQUILAR + 0.05} out={RAMON - 0.15} color={C.ambar} r={22} />
      <Seleccion x={700} y={1196} w={160} h={196} at={RAMON - 0.05} out={BAJAR - 0.2} color={C.blanco} r={22} />
      <Seleccion x={122} y={1204} w={356} h={282} at={NO - 0.05} out={NECESITA - 0.05} color={C.rojo} r={22} />
      <Seleccion x={XH} y={YS} w={WS} h={HS} at={ORDENADORES} out={LECTURA - 0.3} color={C.ambar} r={22} />
      <Seleccion x={XR} y={1140} w={WS} h={130} at={GENEROSIDAD - 0.05} out={NEGOCIO2 - 0.22} color={C.cian} r={26} />
      <Seleccion x={XH} y={1140} w={WS} h={130} at={NEGOCIO2} out={CTA - 0.2} color={C.ambar} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
