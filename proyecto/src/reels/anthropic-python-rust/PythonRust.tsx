// "¿Por qué Anthropic se pasó a Rust?" · estilo kodekloud · voz de Adnan (guion 26 del lote de 30)
// Un solo dibujo: el programa se vuelve la receta de Inés. Arriba queda la tira de cada idioma, que es la respuesta:
// Python alterna traducir y cocinar; Rust traduce la receta entera y luego solo cocina.
// Colores: rosa = Python, cian = Rust, ámbar = el fuego encendido. En la rejilla, 60 × 30 = 1.800 puntos.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Paquete, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const RUST0 = A("rust", 0);
const CAMBIADO = A("cambiado");
const IDIOMA = A("idioma");
const PROGRAMA = A("programa");
const ATIENDE = A("atiende");
const CLAUDE = A("claude", 0);
const INES = A("ines");
const COCINERA = A("cocinera");
const RECETA = A("receta", 0);
const JAPONES = A("japones");
const PY = A("python", 0);
const COCINAR = A("cocinar");
const INTER = A("interprete");
const TRADUCE = A("traduce");
const PASO = A("paso", 1); // la vez 0 es "se pasó"
const PLATO = A("plato");
const ESTUPENDO = A("estupendo");
const PERO = A("pero");
const SEGUN = A("segun", 0);
const ANO = A("2024");
const MULT = A("multiplicado");
const MIL = A("mil");
const RUST = A("rust", 1);
const TRADUCIR = A("traducir");
const ENTERA = A("entera");
const ANTES = A("antes", 1);
const FUEGO = A("fuego");
const CADA = A("cada", 1);
const GASTA = A("gasta");
const SETENTA = A("70|setenta");
const Y1 = A("y", 0);
const CLAUDE1 = A("claude", 1);
const VEINTE = A("20|veinte");
const QUIEN = A("quien");
const MAYOR = A("mayor");
const PARTE = A("parte");
const AGENTES = A("agentes");
const MANDA = A("mandaselo");
const PY1 = A("python", 1);
const CTA = A("sigueme") + 0.3;

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const PYC = C.rosa, RSC = C.cian;

// Los tres pasos de la receta: arroz, agua y sal
const PASOS = [["米", "arroz"], ["水", "agua"], ["塩", "sal"]];
const S = [INTER - 0.04, TRADUCE + 0.07, PASO + 0.12]; // Python: cada paso va al intérprete y luego a la olla
const FIN_PY = S[2] + 0.66;
const SR = [FUEGO + 0.02, FUEGO + 0.15, FUEGO + 0.28]; // Rust: directos a la olla
const VUELTA = ENTERA + 0.08;
const ADIOS = VUELTA + 0.22; // el intérprete se va
const FIN_RS = FUEGO + 0.62;

const YP = 450, YR = 664, HT = 190; // tiras de Python y de Rust
const YD = 878; // datos
const PLIEGA = QUIEN - 0.26;
const JP = "IPAPGothic, 'WenQuanYi Zen Hei', sans-serif";

const Chef: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <svg width={size} height={(size * 31) / 24} viewBox="0 -9 24 31" fill="none" stroke={C.blanco} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size / 2, top: y }}>
    <path d="M7.900 5.600a4.200 4.200 0 1 0 8.200 0" />
    <path d="M7.600 4.200V0.600a3 3 0 0 1 .6-5.500a4.300 4.300 0 0 1 7.600 0a3 3 0 0 1 .6 5.500v3.600z" />
    <path d="M4 21v-1.500a5.500 5.500 0 0 1 5.500-5.500h5a5.500 5.500 0 0 1 5.500 5.500V21M12 14v7" />
  </svg>
);

const Interprete: React.FC<{ x: number; y: number; size: number; color: string }> = ({ x, y, size, color }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 36 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size * 0.75, top: y }}>
    <circle cx="13" cy="8" r="4.200" />
    <path d="M5 22v-1.500a5.500 5.500 0 0 1 5.500-5.500h5a5.500 5.500 0 0 1 5.500 5.500V22" />
    <path d="M22.500 2.500h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5l-3 2.500v-2.500a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM24.500 6.500h4" />
  </svg>
);

const llama = "M0 0c-7 0-11-5-11-11c0-8 8-11 8-21c8 4 14 12 14 21c0 6-4 11-11 11z";
const Olla: React.FC<{ x: number; y: number; w: number; fuego: number; nivel: number; op?: number }> = ({ x, y, w, fuego, nivel, op = 1 }) => (
  <svg width={w} height={(w * 130) / 140} viewBox="0 0 140 130" style={{ position: "absolute", left: x - w / 2, top: y, opacity: op }}>
    <rect x={28} y={72 - 38 * nivel} width={84} height={38 * nivel} fill={C.gris} />
    <path d="M24 22V64a12 12 0 0 0 12 12H104a12 12 0 0 0 12-12V22M14 22H126M24 38H8M116 38H132" fill="none" stroke={C.blanco} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    {[40, 70, 100].map((cx) => (
      <g key={cx} transform={`translate(${cx} 124)`}>
        <path d={llama} fill="none" stroke={C.linea} strokeWidth={4} />
        <path d={llama} fill={C.ambar} opacity={fuego} />
      </g>
    ))}
  </svg>
);

const Plato: React.FC<{ x: number; y: number; w: number; op: number }> = ({ x, y, w, op }) => (
  <svg width={w} height={(w * 80) / 140} viewBox="0 0 140 80" style={{ position: "absolute", left: x - w / 2, top: y - (w * 40) / 140, opacity: op }}>
    <path d="M36 42a34 30 0 0 1 68 0z" fill={C.blanco} />
    <path d="M10 46H130C126 62 108 70 92 70H48C32 70 14 62 10 46z" fill={C.caja2} stroke={C.blanco} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

// Tira de un idioma: 6 huecos iguales. Debajo, la raya ámbar marca cuándo está encendido el fuego
const U = (W - 60 - 5 * 8) / 6;
const Bloque: React.FC<{ i: number; n?: number; k: number; bg: string; children: React.ReactNode }> = ({ i, n = 1, k, bg, children }) => (
  <div style={{ position: "absolute", left: 30 + i * (U + 8), top: 80, width: n * U + (n - 1) * 8, height: 60, borderRadius: 10, boxSizing: "border-box", background: C.hueco, border: `2px solid ${C.linea}`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -2, top: -2, bottom: -2, width: `calc(${k * 100}% + 4px)`, background: bg, opacity: k > 0 ? 1 : 0 }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: -0.5, color: C.fondo, opacity: k, whiteSpace: "nowrap" }}>{children}</div>
  </div>
);
const Tira: React.FC<{ y: number; at: number; nombre: string; color: string; lema: string; lemaAt: number; borde?: string; apagada?: number; fuego: [number, number]; children: React.ReactNode }> = ({ y, at, nombre, color, lema, lemaAt, borde, apagada, fuego, children }) => {
  const { t } = useT();
  return (
    <Tarjeta x={L} y={y} w={W} h={HT} at={at} borde={borde} apagada={apagada}>
      <div style={{ position: "absolute", left: 30, top: 20, fontFamily: MONO, fontWeight: 700, fontSize: 48, lineHeight: 1, color }}>{nombre}</div>
      <div style={{ position: "absolute", right: 30, top: 24, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, opacity: ease(t, lemaAt, 0.2) }}>{lema}</div>
      {children}
      <div style={{ position: "absolute", left: 30 + fuego[0] * (W - 60), top: 155, height: 10, width: (fuego[1] - fuego[0]) * (W - 60), borderRadius: 5, background: C.ambar }} />
    </Tarjeta>
  );
};

// Una comparación: Python = 100 y Rust = lo que queda, en la misma escala
const Dato: React.FC<{ x: number; y: number; w: number; h: number; at: number; baja: number; valor: number; cifra: string; largo: string; corto: string; kx: number; ky: number }> = ({ x, y, w, h, at, baja, valor, cifra, largo, corto, kx, ky }) => {
  const { t } = useT();
  const bw = w - 60;
  const v = 1 - (1 - valor) * ease(t, baja, 0.7);
  const by = 112 + 52 * ky;
  const barra = (top: number, ancho: number, bg: string, s: string, op = 1) => (
    <div style={{ position: "absolute", left: 30, top, width: ancho, height: 44, borderRadius: 8, background: bg, opacity: op, display: "flex", alignItems: "center", paddingLeft: 16, boxSizing: "border-box", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.fondo }}>{s}</div>
  );
  return (
    <Tarjeta x={x} y={y} w={w} h={h} at={at}>
      {[[largo, 1 - clamp01(kx * 3)], [corto, clamp01(ky * 3 - 2)]].map(([s, o], i) => (
        <div key={i} style={{ position: "absolute", left: 30, top: 28 - 4 * ky, fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.blanco, whiteSpace: "nowrap", opacity: o as number }}>{s}</div>
      ))}
      <div style={{ position: "absolute", left: 30 + (1 - ky) * (bw - 215), top: 18 + 50 * ky, fontFamily: MONO, fontWeight: 700, fontSize: 86, lineHeight: 1, letterSpacing: -1, color: RSC, whiteSpace: "nowrap", opacity: ease(t, baja, 0.2) }}>{cifra}</div>
      {barra(by, bw, PYC, "Python")}
      <div style={{ position: "absolute", left: 30, top: by + 54, width: bw, height: 44, borderRadius: 8, background: C.hueco }} />
      {barra(by + 54, bw * v, RSC, "Rust", ease(t, baja - 0.05, 0.12))}
    </Tarjeta>
  );
};

const GARABATO = [[0.34, 0.2, 0.26], [0.18, 0.42, 0.16], [0.28, 0.3, 0.12]];

export const PythonRust: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---- el programa, que se convierte en la receta
  const m1 = INES - 0.38, m2 = PY - 0.22;
  const enRust = t > MIL;
  const SY = enRust ? 900 : 720;
  const v3 = (a: number, b: number, c: number) => (t < m2 ? tramo(t, m1, a, b) : tramo(t, m2, b, c));
  const rx = v3(190, L, L), ry = enRust ? SY : v3(520, 520, SY), rw = v3(700, 440, 250), rh = v3(530, 600, 520);
  const r0 = v3(190, 116, 96), rp = v3(108, 156, 136), rhh = v3(90, 136, 118);
  const kanji = ease(t, RECETA + 0.05, 0.25);
  const recSale = enRust ? FIN_RS - 0.02 : PERO - 0.05;
  const recEntra = enRust ? RUST + 0.12 : -1;

  // ---- Rust: la receta entera va al intérprete y vuelve traducida
  const ida = tramo(t, TRADUCIR, 0, 1, 0.4) - tramo(t, VUELTA, 0, 1, 0.4);
  const trad = enRust ? ease(t, TRADUCIR + 0.5, 0.2) : 0;

  // ---- la olla
  const ox = v3(780, 780, 877);
  const cocidos = enRust ? SR.reduce((s, a) => s + ease(t, a + 0.28, 0.12), 0) : S.reduce((s, a) => s + ease(t, a + 0.62, 0.15), 0);
  const fuego = enRust ? ease(t, FUEGO - 0.02, 0.15) : ease(t, COCINAR, 0.15);
  const esquema = vis(t, enRust ? RUST + 0.12 : COCINERA - 0.1, recSale);
  const aPlato = enRust ? 0 : ease(t, FIN_PY + 0.02, 0.2);

  // ---- rejilla: 60 × 30 = 1.800
  const GX = L + 26, GY = 822, GP = 14.55;
  const n = 1 + Math.round(1799 * ease(t, MULT, MIL + 0.25 - MULT, (x) => x * x * (3 - 2 * x)));
  const rej = vis(t, PERO + 0.2, RUST - 0.24);
  const viaje = tramo(t, PERO, 0, 1, 0.55);

  // ---- datos: dos filas que se pliegan en dos casillas
  const d1 = tramo(t, PLIEGA, 0, 1, 0.3), d2 = tramo(t, PLIEGA + 0.3, 0, 1, 0.3);
  const dw = W - 474 * d1, dh = 224 + 58 * d2;
  const quienAt = PLIEGA + 0.55;
  const pl = tramo(t, MANDA - 0.1, 0, 1, 0.4);
  const YQ = 1234;

  return (
    <Fondo>
      <Audio src={staticFile("mix/anthropic-python-rust.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={262} size={74} out={IDIOMA - 0.24} lineas={[
        [pal("¿Por", -1), pal("qué", A("que", 0)), pal("Anthropic", A("anthropic", 0))],
        [pal("se", A("se", 0)), pal("pasó", A("paso", 0)), pal("a", A("a", 0)), pal("Rust?", RUST0, RSC)],
      ]} />
      <Escribe y={300} size={68} out={INES - 0.24} lineas={[[pal("Ha", IDIOMA), pal("cambiado", IDIOMA + 0.08), pal("de", IDIOMA + 0.18), pal("idioma", IDIOMA + 0.26, RSC)]]} />
      <Escribe y={262} size={66} out={PY + 0.2} lineas={[
        [pal("Inés", INES), pal("tiene", COCINERA), pal("la", COCINERA + 0.15), pal("receta", RECETA)],
        [pal("en", A("en", 1)), pal("japonés", JAPONES)],
      ]} />
      <Escribe y={262} size={64} out={SEGUN - 0.24} lineas={[
        [pal("Python:", A("lenguaje"), PYC), pal("un", COCINAR), pal("intérprete", INTER)],
        [pal("que", A("que", 2)), pal("traduce", TRADUCE), pal("cada", A("cada", 0)), pal("paso", PASO)],
      ]} />
      <Escribe y={262} size={64} out={RUST - 0.24} lineas={[
        [pal("Según", SEGUN), pal("Anthropic,", A("anthropic", 2))],
        [pal("su", A("su")), pal("tráfico", A("trafico")), pal("se", A("se", 1)), pal("multiplica", MULT)],
      ]} />
      <Escribe y={262} size={62} out={CADA - 0.24} lineas={[
        [pal("Rust:", RUST, RSC), pal("traducirla", TRADUCIR), pal("entera", ENTERA)],
        [pal("antes", ANTES), pal("de", A("de", 3)), pal("encender", A("encender")), pal("el", A("el", 3)), pal("fuego", FUEGO)],
      ]} />
      <Escribe y={262} size={64} out={QUIEN - 0.3} lineas={[
        [pal("Cada", CADA), pal("petición", A("peticion")), pal("gasta", GASTA), pal("menos", GASTA + 0.2)],
        [pal("y", Y1), pal("Claude", CLAUDE1), pal("empieza", A("empieza")), pal("antes", A("empieza") + 0.3)],
      ]} />
      <Escribe y={300} size={70} out={MANDA - 0.24} lineas={[[pal("¿Quién", QUIEN), pal("lo", QUIEN + 0.1), pal("escribió?", A("escribio"))]]} />
      <Escribe y={262} size={66} out={CTA - 0.24} lineas={[
        [pal("Mándaselo", MANDA), pal("al", A("al")), pal("que", A("que", 3))],
        [pal("defiende", A("defiende")), pal("Python", PY1, PYC)],
      ]} />
      <Escribe y={262} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.25)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Claude, al que atiende el programa */}
      <Flecha de={[540, 1066]} a={[540, 1196]} out={m1 - 0.05} />
      <Texto x={576} y={1128} size={38} color={C.gris} at={ATIENDE} out={m1 - 0.05}>atiende a</Texto>
      <Tarjeta x={340} y={1214} w={400} h={120} out={m1 - 0.05} borde={t > CLAUDE + 0.1 ? C.blanco : undefined}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 52, color: C.blanco }}>Claude</div>
      </Tarjeta>
      <Paquete puntos={[[540, 1040], [540, 1220]]} at={ATIENDE - 0.1} dur={0.45} color={RSC} />

      {/* Tira de Python: se rellena paso a paso */}
      <Tira y={YP} at={PY + 0.14} nombre="Python" color={PYC} lema="traduce cada paso" lemaAt={TRADUCE} fuego={[0, S.reduce((s, a) => s + ease(t, a + 0.1, 0.5), 0) / 3]}
        apagada={(ease(t, PERO, 0.3) - ease(t, CADA - 0.1, 0.3)) * 0.75 + (ease(t, PLIEGA, 0.3) - ease(t, MANDA, 0.3)) * 0.6}>
        {S.map((a, i) => (
          <React.Fragment key={i}>
            <Bloque i={i * 2} k={ease(t, a + 0.26, 0.15)} bg={PYC}>traducir</Bloque>
            <Bloque i={i * 2 + 1} k={ease(t, a + 0.62, 0.15)} bg={C.blanco}>cocinar</Bloque>
          </React.Fragment>
        ))}
      </Tira>

      {/* Tira de Rust: una traducción y después solo cocinar */}
      <Tira y={YR} at={RUST - 0.05} nombre="Rust" color={RSC} lema="traduce una vez" lemaAt={ENTERA} fuego={[(3 * (U + 8)) / (W - 60), (3 * (U + 8)) / (W - 60) + ((3 * U + 16) / (W - 60)) * ease(t, FUEGO, 0.6)]}>
        <Bloque i={0} n={3} k={ease(t, TRADUCIR + 0.35, 0.4)} bg={RSC}>traducir la receta entera</Bloque>
        {SR.map((a, i) => <Bloque key={i} i={3 + i} k={ease(t, a + 0.28, 0.12)} bg={C.blanco}>cocinar</Bloque>)}
      </Tira>

      {/* El programa → la receta */}
      <Tarjeta x={rx} y={ry} w={rw} h={rh} at={recEntra} out={recSale}>
        <div style={{ position: "absolute", left: 28, top: 28, fontFamily: HAND, fontSize: 40, lineHeight: 1.1, color: C.gris, whiteSpace: "nowrap", opacity: 1 - ease(t, RECETA - 0.25, 0.2) }}>El programa</div>
        <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 28, fontFamily: HAND, fontSize: 40, lineHeight: 1.1, color: C.blanco, whiteSpace: "nowrap", opacity: ease(t, RECETA - 0.05, 0.2) }}>La receta</div>
        <div style={{ position: "absolute", left: 30, top: 96, fontFamily: MONO, fontWeight: 700, fontSize: 66, lineHeight: 1, whiteSpace: "nowrap", opacity: 1 - ease(t, m1 - 0.1, 0.2) }}>
          <span style={{ color: PYC, opacity: 1 - 0.6 * ease(t, CAMBIADO, 0.25) }}>Python</span>
          <span style={{ color: C.gris, opacity: ease(t, RUST0 - 0.1, 0.2) }}> → </span>
          <span style={{ color: RSC, opacity: ease(t, RUST0, 0.2) }}>Rust</span>
        </div>
      </Tarjeta>
      <div style={{ opacity: vis(t, recEntra, recSale) }}>
        {PASOS.map(([jp, es], i) => {
          const s = enRust ? SR[i] : S[i];
          const usado = ease(t, s, 0.2);
          const x = rx + 28 + ida * (433 - (rx + 28)), y0 = ry + r0 + i * rp;
          const w = rw - 56 + ida * (214 - (rw - 56)), h = rhh + ida * (66 - rhh);
          const y = y0 + ida * (SY + 244 + i * 74 - y0);
          const cambio = t > CAMBIADO + i * 0.14;
          const gar = ease(t, m1, 0.3);
          return (
            <React.Fragment key={jp}>
            {ida > 0 && ida < 1.01 ? (
              <div style={{ position: "absolute", left: rx + 28, top: y0, width: rw - 56, height: rhh, borderRadius: 14, boxSizing: "border-box", border: `3px dashed ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: JP, fontSize: 78, lineHeight: 1, color: C.flecha }}>{jp}</div>
            ) : null}
            <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 14, background: C.fila, boxSizing: "border-box", border: `3px solid ${trad > 0.5 || ida > 0.05 ? RSC : C.fila}`, zIndex: 3, opacity: 1 - 0.55 * usado }}>
              <div style={{ position: "absolute", left: 24, right: 24, top: "50%", marginTop: -10, height: 20, display: "flex", gap: 16, opacity: 1 - kanji }}>
                {GARABATO[i].map((g, k) => <div key={k} style={{ width: `${g * 100}%`, borderRadius: 10, background: gar > 0.5 ? C.gris : cambio ? RSC : PYC }} />)}
              </div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: JP, fontSize: Math.min(h * 0.66, 84), lineHeight: 1, color: C.blanco, WebkitTextStroke: `2px ${C.blanco}`, opacity: kanji * clamp01(1 - trad * 2) }}>{jp}</div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 44, lineHeight: 1, color: C.blanco, opacity: clamp01(trad * 2 - 1) }}>{es}</div>
            </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* El intérprete */}
      {[{ on: !enRust, at: PY + 0.1, out: PERO - 0.05, c: PYC }, { on: enRust, at: RUST + 0.12, out: ADIOS, c: RSC }].filter((e) => e.on).map((e) => (
        <React.Fragment key={e.c}>
          <Tarjeta x={405} y={SY} w={270} h={520} at={e.at} out={e.out}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 28, textAlign: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1.1, color: e.c, whiteSpace: "nowrap" }}>intérprete</div>
            <Interprete x={140} y={92} size={118} color={e.c} />
            <div style={{ position: "absolute", left: 22, right: 22, top: 232, height: 238, borderRadius: 16, background: C.hueco, border: `2px solid ${C.linea}` }} />
            {!enRust ? PASOS.map(([jp, es], i) => {
              const o = (i === 0 ? 1 : ease(t, S[i] + 0.2, 0.1)) * (i < 2 ? 1 - ease(t, S[i + 1] + 0.1, 0.1) : 1);
              return (
                <div key={jp} style={{ position: "absolute", left: 22, right: 22, top: 232, height: 238, opacity: o }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: JP, fontSize: 72, lineHeight: 1, color: C.blanco, WebkitTextStroke: `2px ${C.blanco}` }}>{jp}</div>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 106, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 48, lineHeight: 1, color: C.gris }}>↓</div>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 166, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 48, lineHeight: 1, color: PYC }}>{t < S[0] + 0.25 ? "?" : es}</div>
                </div>
              );
            }) : (
              <div style={{ position: "absolute", left: 22, right: 22, top: 232, height: 238, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1.25, color: C.gris, opacity: 1 - ease(t, TRADUCIR + 0.15, 0.2) }}>la receta<br />entera</div>
            )}
          </Tarjeta>
          <Flecha de={[340, SY + 351]} a={[394, SY + 351]} at={e.at + 0.1} out={e.out} />
          <Flecha de={[686, SY + 351]} a={[740, SY + 351]} at={e.at + 0.2} out={e.out} />
        </React.Fragment>
      ))}
      <Flecha de={[344, SY + 351]} a={[738, SY + 351]} at={ADIOS + 0.1} out={enRust ? recSale : 0} color={RSC} />
      <Texto x={541} y={SY + 288} size={40} ancla="centro" at={ADIOS + 0.12} out={enRust ? recSale : 0}>sin intérprete</Texto>

      {/* Inés y su olla */}
      <Tarjeta x={752} y={SY} w={250} h={520} at={enRust ? RUST + 0.12 : PY + 0.1} out={recSale}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 24, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: 1, color: C.blanco, opacity: enRust ? 0 : ease(t, FIN_PY, 0.2) }}>1 plato</div>
      </Tarjeta>
      <div style={{ opacity: enRust ? esquema : vis(t, INES - 0.02, recSale) }}>
        <Chef x={ox} y={v3(604, 604, SY + 82)} size={v3(210, 210, 116)} />
        <div style={{ position: "absolute", left: ox, top: v3(530, 530, SY + 28), transform: "translate(-50%, 0)", fontFamily: HAND, fontSize: v3(52, 52, 40), lineHeight: 1.1, color: C.blanco }}>Inés</div>
      </div>
      <Olla x={ox} y={v3(920, 920, SY + 268)} w={v3(200, 200, 170)} fuego={fuego} nivel={cocidos / 3} op={esquema * (1 - aPlato)} />

      {/* Pasos que viajan */}
      {!enRust ? PASOS.map(([jp, es], i) => (
        <React.Fragment key={jp}>
          <Paquete puntos={[[230, SY + r0 + i * rp + rhh / 2], [432, SY + 300]]} at={S[i]} dur={0.28} color={PYC} texto={jp} />
          <Paquete puntos={[[540, SY + 420], [877, SY + 320]]} at={S[i] + 0.36} dur={0.28} color={PYC} texto={es} />
        </React.Fragment>
      )) : PASOS.map(([, es], i) => <Paquete key={es} puntos={[[370, SY + 351], [850, SY + 351]]} at={SR[i]} dur={0.28} out={SR[i] + 0.26} color={RSC} texto={es} />)}

      {/* De 1 plato a 1.800 */}
      <Tarjeta x={L} y={690} w={W} h={640} at={PERO + 0.2} out={RUST - 0.24}>
        <div style={{ position: "absolute", left: 28, top: 40, fontFamily: HAND, fontSize: 46, lineHeight: 1.1, color: C.blanco }}>El tráfico</div>
        <div style={{ position: "absolute", right: 28, top: 22, fontFamily: MONO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: C.blanco, opacity: ease(t, MIL, 0.2) }}>×1.800</div>
        <div style={{ position: "absolute", left: 28, right: 28, bottom: 26, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 36, lineHeight: 1, color: C.gris, opacity: ease(t, A("principios"), 0.2) }}>1 punto = el de principios de 2024</div>
      </Tarjeta>
      {rej > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: rej }}>
          {Array.from({ length: 1800 }, (_, i) => {
            const cx = GX + 7 + (i % 60) * GP, cy = GY + 7 + Math.floor(i / 60) * GP;
            return i === 0 ? <circle key={i} cx={cx} cy={cy} r={6.5} fill={C.blanco} opacity={viaje > 0.95 ? 1 : 0} /> : <circle key={i} cx={cx} cy={cy} r={i < n ? 5 : 2.500} fill={i < n ? C.gris : "#4A4A4E"} />;
          })}
        </svg>
      ) : null}
      <Plato x={877 + (GX + 7 - 877) * viaje} y={720 + 350 + (GY + 7 - 1070) * viaje} w={180 - 162 * viaje} op={aPlato * (1 - ease(t, PERO + 0.52, 0.1))} />

      {/* Lo que ganan */}
      <Dato x={L} y={YD} w={dw} h={dh} at={FIN_RS + 0.14} baja={SETENTA} valor={0.3} cifra="−70 %" largo="procesador por petición" corto="procesador" kx={d1} ky={d2} />
      <Dato x={L + 474 * d1} y={YD + 248 * (1 - d2)} w={dw} h={dh} at={Y1} baja={VEINTE} valor={0.8} cifra="−20 %" largo="espera a la respuesta" corto="espera" kx={d1} ky={d2} />
      <Texto x={540} y={tramo(t, PLIEGA + 0.3, 1400, 1194, 0.3)} size={36} ancla="centro" color={C.gris} at={CADA}>según Anthropic</Texto>

      {/* Quién lo escribió */}
      <Tarjeta x={L} y={YQ} w={W} h={254 - 166 * pl} at={quienAt}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - clamp01(pl * 2.5) }}>
          <div style={{ position: "absolute", left: 30, top: 24, fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.gris }}>El programa</div>
          {[0, 1, 2, 3, 4].map((r) => (
            <div key={r} style={{ position: "absolute", left: 30, top: 82 + r * 33, width: 470, height: 18, display: "flex", gap: 12 }}>
              {[...GARABATO[r % 3]].map((g, k) => <div key={k} style={{ width: `${g * 100}%`, borderRadius: 9, background: r < 4 && t > AGENTES + r * 0.1 + k * 0.03 ? RSC : C.flecha }} />)}
            </div>
          ))}
          <div style={{ position: "absolute", left: 560, width: 334, top: 70, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 140, lineHeight: 1, color: C.blanco, opacity: 1 - ease(t, AGENTES - 0.2, 0.15) }}>?</div>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ position: "absolute", left: 575 + k * 106, top: 54, width: 92, height: 92, boxSizing: "border-box", borderRadius: 16, background: C.caja2, border: `3px solid ${C.blanco}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.blanco, opacity: ease(t, AGENTES - 0.1 + k * 0.1, 0.18) }}>&gt;_</div>
          ))}
          <div style={{ position: "absolute", left: 540, width: 374, top: 172, textAlign: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.blanco, whiteSpace: "nowrap", opacity: ease(t, AGENTES, 0.2) }}>agentes de Claude</div>
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 0, height: 86, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, opacity: clamp01(pl * 2.5 - 1), whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: HAND, fontSize: 38, color: C.blanco }}>escrito sobre todo por agentes de Claude</span>
        </div>
      </Tarjeta>

      {/* Una sola selección a la vez */}
      <Seleccion x={190} y={520} w={700} h={530} at={PROGRAMA - 0.1} out={ATIENDE + 0.05} color={RSC} r={26} />
      <Seleccion x={L} y={520} w={440} h={600} at={RECETA - 0.1} out={m2 - 0.15} color={C.blanco} r={26} />
      <Seleccion x={L} y={YP} w={W} h={HT} at={PY + 0.24} out={INTER - 0.35} color={PYC} r={26} />
      <Seleccion x={405} y={720} w={270} h={520} at={INTER - 0.12} out={PLATO - 0.1} color={PYC} r={26} />
      <Seleccion x={752} y={720} w={250} h={520} at={ESTUPENDO - 0.25} out={PERO - 0.15} color={C.blanco} r={26} />
      <Seleccion x={GX - 6} y={GY - 6} w={26} h={26} at={ANO - 0.3} out={RUST - 0.3} color={C.blanco} r={12} />
      <Seleccion x={L} y={YR} w={W} h={HT} at={RUST} out={TRADUCIR - 0.2} color={RSC} r={26} />
      <Seleccion x={405} y={900} w={270} h={520} at={TRADUCIR + 0.05} out={ADIOS - 0.2} color={RSC} r={26} />
      <Seleccion x={752} y={900} w={250} h={520} at={FUEGO - 0.15} out={FIN_RS - 0.1} color={C.ambar} r={26} />
      <Seleccion x={L} y={YD} w={W} h={224} at={SETENTA - 0.1} out={Y1 - 0.2} color={RSC} r={26} />
      <Seleccion x={L} y={YD + 248} w={W} h={224} at={VEINTE - 0.1} out={PLIEGA - 0.15} color={RSC} r={26} />
      <Seleccion x={L} y={YQ} w={W} h={254} at={MAYOR - 0.1} out={MANDA - 0.3} color={C.blanco} r={26} />
      <Seleccion x={L} y={YP} w={W} h={HT} at={PY1 - 0.1} out={CTA - 0.2} color={PYC} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
