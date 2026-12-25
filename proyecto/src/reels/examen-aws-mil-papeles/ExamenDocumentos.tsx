// "Examen de AWS: mil papeles al día" · estilo kodekloud, variante examen · voz de Adnan (guion 16 del lote de 30)
// Un solo dibujo: la solicitud torcida. Empieza en grande, se encoge para dejar sitio a las salidas 1, 2 y 3 y acaba
// dentro de la 2, que se abre: foto → Textract → campos → Comprehend → nombre tapado.
// Colores: rosa = Rosa, verde = la buena, rojo = la que cae. Lo claro es dato del papel; lo oscuro, herramienta.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, CuentaAtras, Escribe, Flecha, Fondo, HAND, Marca, MONO, Paquete, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);
const CUENTA = timing.contador.inicio; // 3 segundos para pensar, después de las opciones

const MIL = A("mil", 0);
const ROSA = A("rosa");
const LLEGAN = A("llegan");
const MIL2 = A("mil", 1);
const FOTOS = A("fotos");
const TORCIDAS = A("torcidas");
const AYTO = A("ayuntamiento");
const NECESITA = A("necesita");
const DATO = [A("nombre"), A("fecha"), A("importe")];
const TAPAR = A("tapar");
const EN_SU = A("equipo");
const NADIE = A("nadie");
const EXAMEN = A("examen", 1);
const TRES = A("tres", 0);
const OP = [A("una", 1), A("dos", 0), A("tres", 1)];
const LINEAS = [[A("crear"), A("modelo", 0)], [A("amazon", 0), A("amazon", 1)], [A("amazon", 2), A("amazon", 2)]]; // cuándo se escribe cada línea
const PARATE = A("parate");
const POLLY = A("poly|polly", 1);
const CAE = A("cae");
const TEXTO = A("texto");
const VOZ = A("voz");
const PROPIO = A("modelo", 1);
const TAMBIEN = A("tambien");
const QUIEN = A("quien");
const QUEDA = A("queda");
const TEXTRACT = A("textract", 1);
const LEE = A("lee");
const SACA = A("saca");
const COMPREHEND = A("comprehend", 1);
const SENALA = A("senala");
const DATOS2 = A("datos", 1);
const PERSONALES = A("personales", 1);
const TAPARLOS = A("taparlos");
const LOSDOS = A("dos", 1);
const YA = A("ya", 0);
const GUARDA = A("guardatelo");
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924, R = L + W;
const X1 = L + 30, W1 = W - 60; // interior de la tarjeta 2
const T1 = ROSA - 0.12, T2 = NECESITA - 0.25, T3 = EXAMEN - 0.22, T5 = QUEDA + 0.45; // cambios de forma

// Un valor que va pasando por varios estados: [cuándo, valor, duración]
const pasa = (t: number, ini: number, ...e: [number, number, number?][]) => {
  let v = ini, prev = ini;
  for (const [at, x, d = 0.45] of e) { v += tramo(t, at, 0, x - prev, d); prev = x; }
  return v;
};

const TINTA = "#161618", TINTA2 = "#5E5E64";
const CAMPOS = [["nombre", "Pepa Ejemplo"], ["fecha", "01/02/2026"], ["importe", "100 €"]];

const Mono: React.FC<{ children: React.ReactNode; size?: number | string; color?: string }> = ({ children, size = 36, color = C.blanco }) => (
  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1, color, whiteSpace: "nowrap" }}>{children}</span>
);

// ---------- iconos propios (no son los de AWS) ----------
const GLIFOS: Record<string, React.ReactNode> = {
  lector: <><path d="M3 7V4a1 1 0 0 1 1-1h3M17 3h3a1 1 0 0 1 1 1v3M21 17v3a1 1 0 0 1-1 1h-3M7 21H4a1 1 0 0 1-1-1v-3" /><path d="M7.500 8.500h9M7.500 12h9M7.500 15.500h5" /></>,
  senala: <><path d="M3 5h18M3 19h12" /><rect x="3" y="9" width="12" height="6" rx="1.500" /><path d="M21 12h-3" /></>,
  texto: <><rect x="4" y="2.500" width="16" height="19" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  altavoz: <><path d="M3 9.500v5h4l5 4.500v-14l-5 4.500z" /><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18.500 6a9 9 0 0 1 0 12" /></>,
  persona: <><circle cx="12" cy="7" r="4.200" /><path d="M4 21v-1.500a5.500 5.500 0 0 1 5.500-5.500h5a5.500 5.500 0 0 1 5.500 5.500V21" /></>,
  ayuntamiento: <><path d="M12 5.500V1.500h3.500v2.200H12" /><path d="M3 10.500l9-5 9 5z" /><path d="M5.500 13v5M9.800 13v5M14.200 13v5M18.500 13v5M3 21h18" /></>,
};
const Glifo: React.FC<{ n: string; size: number; color?: string; raya?: string }> = ({ n, size, color = C.blanco, raya }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={raya} style={{ display: "block", flexShrink: 0 }}>{GLIFOS[n]}</svg>
);

// ---------- la foto torcida de una solicitud ----------
const Barras: React.FC<{ n: number; alto: number; color: string }> = ({ n, alto, color }) => (
  <>{Array.from({ length: n }, (_, i) => <div key={i} style={{ width: `${[88, 70, 80, 54, 84, 62][i % 6]}%`, height: alto, borderRadius: alto / 2, background: color, marginBottom: alto * 1.500 }} />)}</>
);
const Foto: React.FC<{ x: number; y: number; w: number; h: number; fs: number; texto: number; barras: number; marcado: number[] }> = ({ x, y, w, h, fs, texto, barras, marcado }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", border: `5px solid ${C.blanco}`, borderRadius: 14, background: C.fila, overflow: "hidden", transform: "rotate(-4deg)" }}>
    <div style={{ position: "absolute", left: "8%", top: "7%", width: "84%", height: "86%", boxSizing: "border-box", background: C.blanco, borderRadius: 6, overflow: "hidden", transform: "rotate(-2.500deg)" }}>
      <div style={{ position: "absolute", left: 24, right: 20, top: fs * 0.45, opacity: texto }}>
        <div style={{ fontFamily: HAND, fontSize: fs * 1.1, lineHeight: 1.15, color: TINTA }}>Solicitud</div>
        {CAMPOS.map(([k, v], i) => (
          <div key={k} style={{ display: "flex", alignItems: "baseline", marginTop: fs * 0.32, whiteSpace: "nowrap" }}>
            <span style={{ width: fs * 4.05, flexShrink: 0 }}><Mono size={fs} color={TINTA2}>{k}</Mono></span>
            <span style={{ position: "relative" }}>
              <Mono size={fs} color={TINTA}>{v}</Mono>
              <span style={{ position: "absolute", left: 0, bottom: -fs * 0.14, height: fs * 0.12, width: `${100 * marcado[i]}%`, background: TINTA }} />
            </span>
          </div>
        ))}
        <div style={{ marginTop: fs * 0.95 }}><Barras n={5} alto={fs * 0.32} color="#C2C2C6" /></div>
        <svg width={fs * 5} height={fs * 2} viewBox="0 0 100 40" fill="none" stroke={TINTA} strokeWidth={2.500} strokeLinecap="round" style={{ marginTop: fs * 0.5 }}>
          <path d="M4 28 C14 2 22 4 18 24 C16 34 28 26 34 16 C38 10 40 30 48 22 C56 12 58 30 66 22 C74 16 80 26 96 14" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 18, right: 14, top: 20, opacity: barras }}><Barras n={5} alto={13} color="#A8A8AE" /></div>
    </div>
  </div>
);
// Las demás del montón: [giro, dx, dy, cuándo llega]
const MONTON: [number, number, number, number][] = [
  [6, 0.03, 0.01, -1], [-9, -0.03, 0.02, -1], [3, 0.05, -0.03, MIL], [-12, 0.02, 0.03, MIL + 0.14], [9, -0.05, -0.02, MIL + 0.28],
  [-6, 0.06, 0.04, MIL2], [12, -0.04, 0.04, MIL2 + 0.14], [-14, -0.05, -0.03, MIL2 + 0.28], [15, 0.04, -0.01, MIL2 + 0.42],
];

// ---------- celda de un dato: oscura mientras se busca, clara cuando ya ha salido del papel ----------
const Celda: React.FC<{ x: number; y: number; w: number; i: number; at: number; out?: number; lleno?: number; nota?: number; tapa?: number }> = ({ x, y, w, i, at, out, lleno = 0, nota = 0, tapa = 0 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 112, boxSizing: "border-box", borderRadius: 14, background: C.fila, overflow: "hidden", opacity: vis(t, at, out) }}>
      <div style={{ position: "absolute", inset: 0, background: C.blanco, opacity: lleno }} />
      <div style={{ position: "absolute", left: 18, right: 14, top: 16, display: "flex", justifyContent: "space-between" }}>
        <Mono size={32} color={lleno > 0.5 ? TINTA2 : C.blanco}>{CAMPOS[i][0]}</Mono>
        <span style={{ opacity: nota }}><Mono size={30} color={TINTA}>personal</Mono></span>
      </div>
      <div style={{ position: "absolute", left: 18, top: 70, width: "56%", height: 18, borderRadius: 9, background: C.flecha, opacity: 1 - lleno }} />
      <div style={{ position: "absolute", left: 18, top: 62, opacity: lleno }}><Mono size={36} color={TINTA}>{CAMPOS[i][1]}</Mono></div>
      <div style={{ position: "absolute", left: 14, top: 58, width: (w - 28) * tapa, height: 42, borderRadius: 5, background: "#0A0A0A" }} />
    </div>
  );
};

// Medidas de la salida 2 abierta
const YF = 506, HF = 222; // foto
const YT = 812, YC = 1106, HB = 82; // Textract y Comprehend
const YD = 944, YR = 1238, CW = (W1 - 32) / 3; // campos y resultado
const cx = (i: number) => X1 + i * (CW + 16);

export const ExamenDocumentos: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // La foto: grande → junto a Rosa → sube → miniatura del caso → entrada de la salida 2
  const f = {
    x: pasa(t, 220, [T1, 430], [T3, 122], [T5, 318]),
    y: pasa(t, 556, [T1, 590], [T2, 528], [T3, 512], [T5, YF]),
    w: pasa(t, 640, [T1, 480], [T3, 210], [T5, 444]),
    h: pasa(t, 780, [T1, 620], [T2, 380], [T3, 176], [T5, HF]),
    fs: pasa(t, 46, [T1, 35], [T3, 30]),
  };
  const giro = pasa(t, 0.6, [T3, 0.45], [T5, 0.3]); // cuánto se desordena el montón
  const texto = Math.max(1 - ease(t, T3 - 0.06, 0.13), ease(t, T5 + 0.26, 0.18));
  const marcado = DATO.map((d) => ease(t, d - 0.05, 0.25) * (1 - ease(t, T3 - 0.1, 0.1)));

  // Líneas del caso: filas anchas que luego se recogen junto a la miniatura
  const cierra = T5 - 0.15; // el caso se apaga antes de que la 2 lo cubra
  const linea = (y0: number, y1: number) => ({ x: tramo(t, T3, L, 368, 0.45), y: tramo(t, T3, y0, y1, 0.45), w: tramo(t, T3, W, 610, 0.45), h: tramo(t, T3, 84, 60, 0.45), bg: 1 - ease(t, T3 + 0.1, 0.3) });

  // o: 0 = las tres salidas abiertas, 1 = la 2 manda y las otras dos quedan plegadas abajo
  const o = tramo(t, T5, 0, 1, 0.5);
  const mez = (a: number, b: number) => a + (b - a) * o;
  const abierta = Math.max(0, 1 - 2.500 * o);
  const p = tramo(t, T5 - 0.15, 0, 1, 0.32); // las caídas se estrechan antes de bajar, para no pisarse
  const larga = Math.max(0, 1 - 2.500 * p), plegada = Math.min(1, Math.max(0, 3 * p - 1.200));
  const dib = 1 - ease(t, T5 - 0.3, 0.15);
  const caida = [TAMBIEN, 1e9, CAE];
  const buena = t >= QUEDA + 0.1;
  const sinLeer = (i: number) => 1 - ease(t, OP[i], 0.2);
  const leida = (i: number) => (i < 2 ? ease(t, OP[i + 1] - 0.15, 0.2) : 0) - (i < 2 ? ease(t, PARATE - 0.12, 0.2) : 0);

  const camino = t >= LOSDOS ? C.verde : C.flecha; // el recorrido entero, verde al final
  const saca = (i: number) => SACA + 0.18 + i * 0.12;
  const lineaLee = ease(t, LEE - 0.05, 0.75, Easing.inOut(Easing.cubic));

  const opcion = (i: number) => {
    const y = i === 0 ? mez(756, 1420) : i === 1 ? mez(1004, 470) : mez(1252, 1420);
    const x = i === 2 ? L + 474 * p : L, w = i === 1 ? W : W - 474 * p, h = i === 1 ? mez(228, 926) : mez(228, 74);
    const mal = i !== 1 && t >= caida[i], dicha = 1 - sinLeer(i);
    const apagada = leida(i) * 0.65 + (i !== 1 ? ease(t, [QUEDA - 0.15, 0, PROPIO - 0.2][i], 0.25) * 0.5 : 0) - (i !== 1 ? o * 0.2 : 0);
    return (
      <Tarjeta key={i} x={x} y={y} w={w} h={h} at={EXAMEN + 0.3 + i * 0.13} apagada={Math.max(0, Math.min(1, apagada))} borde={i === 1 && buena ? C.verde : undefined}>
        <div style={{ position: "absolute", left: 0, width: i === 1 ? 150 : 150 - 74 * p, top: 0, height: i === 1 ? mez(224, 150) : "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Mono size={i === 1 ? 112 : 112 - 66 * p} color={i === 1 && buena ? C.verde : mal ? C.rojo : dicha > 0.5 ? C.blanco : C.gris}>{i + 1}</Mono>
        </div>
        {/* sin leer todavía */}
        <div style={{ position: "absolute", left: 170, top: 0, height: 224, display: "flex", flexDirection: "column", justifyContent: "center", gap: i === 1 ? 70 : 38 }}>
          {[460, 320].map((ancho, n) => <div key={n} style={{ width: ancho, height: 22, borderRadius: 11, background: C.linea, opacity: 1 - ease(t, LINEAS[i][n] - 0.12, 0.16) }} />)}
        </div>
        {i === 0 ? (
          <>
            <div style={{ position: "absolute", left: 170, top: 0, height: 224, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: HAND, fontSize: 46, lineHeight: 1.3, color: C.blanco, whiteSpace: "nowrap", opacity: larga }}>
              <div style={{ opacity: ease(t, A("crear") - 0.05, 0.2) }}>Crear un</div>
              <div style={{ opacity: ease(t, A("modelo", 0) - 0.05, 0.2) }}>modelo propio</div>
            </div>
            {/* la IA está sin hacer; al caer, se ve que falta quien la entrene */}
            <div style={{ position: "absolute", left: 556, top: 36, width: 130, height: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: ease(t, QUIEN - 0.28, 0.2) * dib }}>
              <Glifo n="persona" size={104} color={C.gris} raya="2.600 2.400" />
              <span style={{ fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.rojo }}>nadie</span>
            </div>
            <div style={{ position: "absolute", left: 706, top: 52, width: 116, height: 116, boxSizing: "border-box", border: `4px dashed ${C.gris}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 52, color: C.gris, opacity: ease(t, A("propio", 0) - 0.05, 0.2) * dib }}>IA</div>
          </>
        ) : i === 2 ? (
          <>
            <div style={{ position: "absolute", left: 170, top: 0, height: 224, display: "flex", alignItems: "center", fontFamily: HAND, fontSize: 46, lineHeight: 1.3, color: C.blanco, whiteSpace: "nowrap", opacity: ease(t, A("amazon", 2) - 0.05, 0.2) * larga }}>Amazon Polly</div>
            {[["texto", "texto", 540, POLLY + 0.5], ["altavoz", "voz", 716, VOZ - 0.25]].map(([g, s, left, at]: any) => (
              <div key={g} style={{ position: "absolute", left, top: 40, width: 110, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: ease(t, at, 0.2) * dib }}>
                <Glifo n={g} size={96} />
                <span style={{ fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.blanco }}>{s}</span>
              </div>
            ))}
            <div style={{ opacity: dib }}><Flecha de={[652, 88]} a={[704, 88]} at={TEXTO} dur={0.2} color={C.gris} /></div>
          </>
        ) : null}
        {i !== 1 ? (
          <>
            <div style={{ position: "absolute", left: 80, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: HAND, fontSize: 36, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap", opacity: plegada }}>{i ? "Amazon Polly" : "modelo propio"}</div>
            <Sello x={w - mez(52, 42)} y={h / 2 - 2} tipo="mal" size={mez(60, 44)} at={caida[i]} />
          </>
        ) : <Sello x={W - 70} y={72} tipo="ok" size={68} at={T5 + 0.35} />}
      </Tarjeta>
    );
  };

  return (
    <Fondo>
      <Audio src={staticFile("mix/examen-aws-mil-papeles.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={74} out={ROSA + 0.02} lineas={[
        [pal("Examen", -1), pal("de", A("de", 0)), pal("AWS:", A("uws|aws", 0))],
        [pal("mil", MIL), pal("papeles", A("papeles")), pal("al", MIL + 0.24), pal("día", MIL + 0.32)],
      ]} />
      <Escribe y={270} size={68} out={NECESITA - 0.24} lineas={[
        [pal("A", LLEGAN - 0.12), pal("Rosa", LLEGAN - 0.08, C.rosa), pal("le", LLEGAN), pal("llegan", LLEGAN + 0.05)],
        [pal("en", A("en", 0)), pal("fotos", FOTOS), pal("torcidas", TORCIDAS)],
      ]} />
      <Escribe y={270} size={68} out={EN_SU - 0.44} lineas={[
        [pal("Sacar", NECESITA), pal("tres", A("sacar")), pal("datos", A("sacar") + 0.12)],
        [pal("y", TAPAR - 0.16), pal("tapar", TAPAR - 0.08), pal("lo", TAPAR + 0.04), pal("personal", TAPAR + 0.12)],
      ]} />
      <Escribe y={270} size={68} out={EXAMEN - 0.24} lineas={[
        [pal("En", A("en", 2)), pal("su", A("su")), pal("equipo", EN_SU), pal("nadie", NADIE)],
        [pal("sabe", A("sabe")), pal("entrenar", A("entrenar")), pal("una", A("entrenar") + 0.12), pal("IA", A("entrenar") + 0.2)],
      ]} />
      <Escribe y={270} size={68} out={PARATE - 0.24} lineas={[
        [pal("El", EXAMEN - 0.04), pal("examen", EXAMEN), pal("te", A("te", 0)), pal("da", A("da"))],
        [pal("tres", TRES), pal("salidas", A("salidas"))],
      ]} />
      <Escribe y={305} size={76} out={CUENTA - 0.3} lineas={[[pal("Párate", PARATE), pal("y", PARATE + 0.1), pal("elige", PARATE + 0.18)]]} />
      <Escribe y={305} size={76} out={PROPIO - 0.38} lineas={[[pal("Polly", POLLY), pal("cae", CAE, C.rojo)]]} />
      <Escribe y={270} size={68} out={QUEDA - 0.24} lineas={[
        [pal("El", PROPIO - 0.14), pal("modelo", PROPIO), pal("propio", A("propio", 1))],
        [pal("también", TAMBIEN), pal("cae", TAMBIEN + 0.15, C.rojo)],
      ]} />
      <Escribe y={295} size={84} out={TEXTRACT - 0.04} lineas={[[pal("Queda", QUEDA), pal("la", QUEDA + 0.08), pal((<Mono size="1.12em" color={C.verde}>2</Mono>) as any, QUEDA + 0.12)]]} />
      <Escribe y={270} size={68} out={COMPREHEND - 0.24} lineas={[
        [pal("Textract", TEXTRACT + 0.2), pal("lee", LEE)],
        [pal("y", SACA - 0.14), pal("saca", SACA - 0.08), pal("los", SACA), pal("campos", SACA + 0.04)],
      ]} />
      <Escribe y={270} size={68} out={LOSDOS - 0.42} lineas={[
        [pal("Comprehend", COMPREHEND), pal("señala", SENALA)],
        [pal("qué", A("que", 0)), pal("es", DATOS2), pal("personal", A("son"))],
      ]} />
      <Escribe y={270} size={68} out={GUARDA + 0.06} lineas={[
        [pal("Los", LOSDOS - 0.18), pal("dos", LOSDOS), pal("vienen", A("vienen"))],
        [pal("ya", YA - 0.06, C.verde), pal("entrenados", YA, C.verde)],
      ]} />
      <Escribe y={270} size={68} out={CTA - 0.24} lineas={[
        [pal("Guárdatelo", GUARDA + 0.3)],
        [pal("si", A("si")), pal("te", A("si") + 0.06), pal("examinas", A("si") + 0.12), pal("pronto", A("examinas"))],
      ]} />
      <Escribe y={270} size={68} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.16)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Rosa y su ayuntamiento */}
      <CuentaAtras at={CUENTA} />
      <Persona x={214} y={tramo(t, T2, 640, 512, 0.45)} nombre="Rosa" color={C.rosa} at={ROSA + 0.2} out={T3 - 0.12} size={140} />
      <div style={{ position: "absolute", left: 144, top: tramo(t, T2, 890, 726, 0.45), opacity: vis(t, AYTO - 0.05, T3 - 0.12) }}><Glifo n="ayuntamiento" size={140} /></div>
      <Texto x={214} y={tramo(t, T2, 1066, 896, 0.45)} size={36} ancla="centro" at={AYTO} out={T3 - 0.12}>ayuntamiento</Texto>

      {/* El caso, recogido */}
      <Tarjeta x={L} y={470} w={W} h={260} at={T3 + 0.2} out={cierra} />

      {/* Lo que necesita */}
      {CAMPOS.map((_, i) => <Celda key={i} x={L + i * 313} y={1040} w={298} i={i} at={DATO[i] - 0.08} out={T3 - 0.12} />)}
      <div style={{ position: "absolute", left: 398, right: 1080 - 978, top: 518, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: vis(t, T3 + 0.3, cierra) }}>
        <span style={{ fontFamily: HAND, fontSize: 36, color: C.gris }}>sacar</span>
        <Mono size={34}>nombre, fecha, importe</Mono>
      </div>
      {([["tapar", "datos personales", 1172, 574, TAPAR], ["entrenar una IA", "nadie sabe", 1276, 630, EN_SU]] as [string, string, number, number, number][]).map(([a, b, y0, y1, at], i) => {
        const p = linea(y0, y1);
        const pad = 30;
        return (
          <div key={a} style={{ position: "absolute", left: p.x, top: p.y, width: p.w + 0, height: p.h, opacity: vis(t, at - 0.08, cierra) }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: C.fila, opacity: p.bg }} />
            <div style={{ position: "absolute", left: pad, right: tramo(t, T3, 30, 0, 0.45), top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: HAND, fontSize: 36, color: C.gris }}>{a}</span>
              <span style={{ opacity: i ? ease(t, NADIE - 0.05, 0.2) : 1 }}><Mono size={tramo(t, T3, 38, 34, 0.45)}>{b}</Mono></span>
            </div>
          </div>
        );
      })}

      {/* Las tres salidas; la 2 va encima porque al abrirse tapa el sitio de las otras */}
      {opcion(0)}
      {opcion(2)}
      {opcion(1)}

      {/* El montón y la solicitud */}
      {MONTON.map(([g, dx, dy, at], i) => (
        <div key={i} style={{ position: "absolute", left: f.x + dx * f.w, top: f.y + dy * f.h, width: f.w, height: f.h, boxSizing: "border-box", border: `4px solid ${C.gris}`, borderRadius: 14, background: C.fila, transform: `rotate(${g * giro}deg)`, opacity: vis(t, at) }}>
          <div style={{ position: "absolute", left: "8%", top: "7%", width: "84%", height: "86%", background: "#77777C", borderRadius: 6 }} />
        </div>
      )).reverse()}
      <Foto {...f} texto={texto} barras={vis(t, T3 + 0.06, T5 + 0.1)} marcado={marcado} />
      <Texto x={670} y={tramo(t, T2, 1312, 997, 0.45)} size={44} tipo="dato" ancla="centro" at={A("al", 1) - 0.05} out={T3 - 0.12}>1.000 al día</Texto>
      {/* Textract la lee de arriba abajo */}
      <div style={{ position: "absolute", left: 300, top: YF - 8 + (HF + 12) * lineaLee, width: 480, height: 6, borderRadius: 3, background: C.blanco, boxShadow: `0 0 0 3px ${TINTA}`, opacity: vis(t, LEE - 0.1, LEE + 0.7) }} />

      {/* Dentro de la 2: herramientas */}
      {[YT, YC].map((y, i) => (
        <div key={y} style={{ position: "absolute", left: X1, top: y, width: W1, height: HB, boxSizing: "border-box", borderRadius: 16, background: C.caja2, border: `2px solid ${C.linea}`, opacity: ease(t, T5 + 0.3, 0.2) }} />
      ))}
      {[["Amazon Textract", "lector", YT, A("amazon", 0)], ["Amazon Comprehend", "senala", YC, A("amazon", 1)]].map(([s, g, y, at]: any, i) => {
        const yy = mez(1070 + i * 96, y + HB / 2);
        return (
          <div key={s} style={{ position: "absolute", left: mez(248, X1 + 24), top: yy - 30, height: 60, display: "flex", alignItems: "center", gap: 20, opacity: ease(t, at - 0.05, 0.2) * (1 - 0.5 * leida(1)) }}>
            <Glifo n={g} size={mez(56, 50)} />
            <span style={{ fontFamily: HAND, fontSize: mez(44, 40), lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>{s}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 262, top: 1104, width: 28, height: 28, opacity: ease(t, A("con", 0) - 0.05, 0.2) * abierta * (1 - 0.5 * leida(1)) }}>
        <svg width={28} height={28} viewBox="0 0 28 28" stroke={C.blanco} strokeWidth={5} strokeLinecap="round"><path d="M14 3v22M3 14h22" /></svg>
      </div>
      {/* qué hace cada una y, al final, lo que decide la pregunta */}
      <Texto x={X1 + W1 - 26} y={YT + HB / 2} size={36} tipo="dato" ancla="der" color={C.gris} at={LEE} out={LOSDOS - 0.1}>lee la foto</Texto>
      <Texto x={X1 + W1 - 26} y={YC + HB / 2} size={36} tipo="dato" ancla="der" color={C.gris} at={SENALA} out={LOSDOS + 0.02}>señala datos</Texto>
      <Texto x={X1 + W1 - 26} y={YT + HB / 2} size={36} tipo="dato" ancla="der" color={C.verde} at={LOSDOS + 0.12}>ya entrenado</Texto>
      <Texto x={X1 + W1 - 26} y={YC + HB / 2} size={36} tipo="dato" ancla="der" color={C.verde} at={LOSDOS + 0.24}>ya entrenado</Texto>

      {/* Dentro de la 2: el recorrido */}
      <Flecha de={[540, 766]} a={[540, YT - 14]} at={T5 + 0.4} dur={0.2} color={camino} grosor={5} />
      {[0, 1, 2].map((i) => {
        const x = cx(i) + CW / 2;
        return (
          <React.Fragment key={i}>
            <Flecha de={[x, YT + HB + 6]} a={[x, YD - 14]} at={SACA + i * 0.12 - 0.08} dur={0.2} color={camino} grosor={5} />
            <Celda x={cx(i)} y={YD} w={CW} i={i} at={T5 + 0.38 + i * 0.05} lleno={ease(t, saca(i), 0.2)} nota={i === 0 ? ease(t, DATOS2, 0.2) : 0} />
            <Flecha de={[x, YD + 118]} a={[x, YC - 14]} at={COMPREHEND - 0.2 + i * 0.06} dur={0.2} color={camino} grosor={5} />
            <Flecha de={[x, YC + HB + 6]} a={[x, YR - 14]} at={PERSONALES - 0.02 + i * 0.06} dur={0.2} color={camino} grosor={5} />
            <Celda x={cx(i)} y={YR} w={CW} i={i} at={PERSONALES + 0.12 + i * 0.06} lleno={1} tapa={i === 0 ? ease(t, TAPARLOS - 0.02, 0.3, Easing.inOut(Easing.cubic)) : 0} />
          </React.Fragment>
        );
      })}
      {/* Otro papel recorre el camino mientras se despide */}
      {[[752, YT], [YT + HB, YD], [YD + 112, YC], [YC + HB, YR]].map(([a, b], i) => <Paquete key={i} puntos={[[540, a + 14], [540, b - 16]]} at={A("para", 1) - 0.15 + i * 0.32} dur={0.32} color={C.verde} />)}

      {/* Una sola selección a la vez */}
      <Seleccion x={126} y={630} w={176} h={206} at={ROSA + 0.28} out={FOTOS - 0.3} color={C.rosa} />
      <Seleccion x={358} y={545} w={628} h={718} at={FOTOS - 0.05} out={AYTO - 0.35} color={C.blanco} r={26} />
      <Seleccion x={96} y={878} w={236} h={216} at={AYTO - 0.1} out={T2 - 0.12} color={C.blanco} />
      {DATO.map((d, i) => <Seleccion key={i} x={L + i * 313} y={1040} w={298} h={112} at={d - 0.06} out={(DATO[i + 1] ?? TAPAR) - 0.26} color={C.blanco} />)}
      <Seleccion x={L} y={1172} w={W} h={84} at={TAPAR - 0.06} out={EN_SU - 0.3} color={C.blanco} />
      <Seleccion x={L} y={1276} w={W} h={84} at={EN_SU - 0.05} out={T3 - 0.15} color={C.blanco} />
      <Seleccion x={L} y={756} w={W} h={724} at={TRES - 0.08} out={OP[0] - 0.29} color={C.blanco} r={26} />
      {OP.map((a, i) => <Seleccion key={i} x={L} y={756 + 248 * i} w={W} h={228} at={a - 0.08} out={(OP[i + 1] ?? PARATE) - 0.29} color={C.blanco} r={26} />)}
      <Seleccion x={L} y={756} w={W} h={724} at={PARATE - 0.06} out={POLLY - 0.28} color={C.blanco} r={26} />
      <Seleccion x={L} y={1252} w={W} h={228} at={POLLY - 0.06} out={PROPIO - 0.36} color={C.rojo} r={26} />
      <Seleccion x={L} y={756} w={W} h={228} at={PROPIO - 0.14} out={QUEDA - 0.26} color={C.rojo} r={26} />
      <Seleccion x={L} y={1004} w={W} h={228} at={QUEDA - 0.05} out={T5 - 0.15} color={C.verde} r={26} />
      <Seleccion x={X1} y={YT} w={W1} h={HB} at={LEE - 0.2} out={SACA - 0.22} color={C.blanco} />
      <Seleccion x={X1} y={YD} w={W1} h={112} at={SACA + 0.05} out={COMPREHEND - 0.3} color={C.blanco} />
      <Seleccion x={X1} y={YC} w={W1} h={HB} at={COMPREHEND - 0.08} out={DATOS2 - 0.28} color={C.blanco} />
      <Seleccion x={cx(0)} y={YD} w={CW} h={112} at={DATOS2 - 0.06} out={TAPARLOS - 0.3} color={C.blanco} />
      <Seleccion x={cx(0)} y={YR} w={CW} h={112} at={TAPARLOS - 0.08} out={LOSDOS + 0.05} color={C.blanco} />
      <Seleccion x={L} y={470} w={W} h={926} at={GUARDA + 0.25} out={CTA - 0.2} color={C.verde} r={26} />
      <Seleccion x={cx(0)} y={YR} w={CW} h={112} at={CTA + 0.05} color={C.verde} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
