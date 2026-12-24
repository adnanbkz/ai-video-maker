// "Así mira tu foto una IA" · estilo kodekloud · voz de Adnan
// Un solo dibujo: la foto del ficus se corta en 14×14 trozos, los trozos se leen en renglones junto a la pregunta
// y vuelven a ser foto para enseñar el truco de acercarse.
// Colores: cian = la foto, violeta = Sofía y sus palabras, ámbar = donde se fija la IA. Verdes y amarillos: solo la planta.
// Los cuadraditos con amarillo NO están puestos a mano: se calculan mirando el dibujo (ver `conAmarillo`).
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

// ---------- anclas ----------
const CIENTO = A("196");
const SOFIA = A("sofia"), MANDA = A("manda"), HOJAS = A("hojas"), PREG = A("pregunta", 0);
const UN = A("un"), CORTA = A("corta"), CATORCE = A("14", 0), DE14 = A("14", 1);
const CADA = A("cada"), TROZO = A("cuadradito"), CONV = A("convierte"), PIEZA = A("pieza"), TRADUCE = A("traduce"), IDIOMA = A("idioma"), PALABRAS = A("palabras");
const LEE = A("lee"), FOTO3 = A("foto", 2), SEGUIDAS = A("seguidas"), SOLA = A("sola"), FRASE = A("frase");
const PARA = A("para", 1), CONTESTAR = A("contestar"), SE = A("se", 1), MAS = A("mas", 0), AMARILLOS = A("amarillos");
const ESO = A("eso"), ENTIENDE = A("entiende"), TEXTO = A("texto"), IMAGEN = A("imagen", 1), ALAVEZ = A("a", 1);
const EL = A("el"), TRUCO = A("truco"), MANCHA = A("mancha"), PEQUE = A("pequena"), ACERCATE = A("acercate"), OCUPE = A("ocupe"), CUAD3 = A("cuadraditos", 2);
const PRUEBA = A("pruebalo"), PLANTA = A("planta"), CTA = A("sigueme"), MASINFO = A("mas", 2);

// ---------- la planta: la foto mide 14×14, así que una unidad = un cuadradito ----------
const V1 = "#3F8F4E", V2 = "#2F7340", V3 = "#57A862", AMA = "#E8C93C", PARED = "#5B6672", MESA = "#8C8478";
type Hoja = [number, number, number, number, number, string]; // x, y, ángulo, largo, ancho, color
const HOJAS_: Hoja[] = [
  [6.9, 4.6, -150, 2.6, 1.3, V2], [7.2, 4.4, -35, 2.7, 1.3, V2], [6.8, 6.2, -172, 2.8, 1.35, V1], [7.4, 6.0, -12, 2.9, 1.35, V1],
  [7.0, 3.6, -118, 2.5, 1.25, V1], [7.1, 3.4, -62, 2.6, 1.25, V3], [7.05, 3.3, -92, 2.6, 1.2, V2],
  [5.0, 5.2, -128, 2.4, 1.2, V3], [9.2, 4.9, -48, 2.4, 1.2, V1], [9.8, 5.9, 18, 2.6, 1.25, V2],
  [4.6, 6.0, -160, 2.4, 1.2, V2], [8.9, 7.4, 38, 2.6, 1.25, V3],
  [9.32, 5, -10.18, 2.7, 1.3, AMA], [7.04, 6.89, -40, 2.4, 1.2, AMA], [4.85, 4.81, -169.05, 2.5, 1.2, AMA], [8.34, 3.89, -60.9, 2.1, 1, AMA],
  [6.3, 7.6, 152, 4.6, 2.3, V1], // la hoja verde con la mancha
];
const M = { x: 4.02, y: 8.5, rx: 0.67, ry: 0.47, rot: -0.3 }; // la mancha
const semi = (s: number, w: number) => (s <= 0 || s >= 1 ? 0 : (w / 2) * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.8)), 0.85));
const enHoja = (h: Hoja, x: number, y: number) => {
  const a = (h[2] * Math.PI) / 180, dx = x - h[0], dy = y - h[1];
  const u = (dx * Math.cos(a) + dy * Math.sin(a)) / h[3], v = -dx * Math.sin(a) + dy * Math.cos(a);
  return u > 0 && u < 1 && Math.abs(v) <= semi(u, h[4]);
};
const radio = (th: number) => 1 + 0.07 * Math.sin(2 * th + 2.2) + 0.05 * Math.cos(3 * th + 1) + 0.03 * Math.sin(5 * th);
const enMancha = (x: number, y: number) => {
  const dx = x - M.x, dy = y - M.y, c = Math.cos(M.rot), s = Math.sin(M.rot);
  const u = (dx * c + dy * s) / M.rx, v = (-dx * s + dy * c) / M.ry;
  return Math.hypot(u, v) <= radio(Math.atan2(v, u));
};
// Color de la foto en un punto (lo que se ve por encima)
const colorEn = (x: number, y: number) => {
  if (enMancha(x, y)) return AMA;
  for (let i = HOJAS_.length - 1; i >= 0; i--) if (enHoja(HOJAS_[i], x, y)) return HOJAS_[i][5];
  return y > 11.9 ? MESA : PARED;
};
// Cuadraditos (de una rejilla 14×14 sobre la ventana x0,y0,lado) que tienen algo de amarillo
const conAmarillo = (x0: number, y0: number, lado: number, soloMancha = false) => {
  const w = lado / 14, N = 60, r: number[] = [];
  for (let i = 0; i < 196; i++) {
    let hay = false;
    for (let k = 0; k < N * N && !hay; k++) {
      const x = x0 + ((i % 14) + ((k % N) + 0.5) / N) * w, y = y0 + (Math.floor(i / 14) + (Math.floor(k / N) + 0.5) / N) * w;
      hay = soloMancha ? enMancha(x, y) : colorEn(x, y) === AMA;
    }
    if (hay) r.push(i);
  }
  return r;
};
const VENT = 14 / 4.5, VX = M.x - VENT / 2, VY = M.y - VENT / 2; // al acercarse 4,5 veces, la foto entera es esta ventana
const AMARILLAS = conAmarillo(0, 0, 14);
const LEJOS = conAmarillo(0, 0, 14, true);
const CERCA = conAmarillo(VX, VY, VENT, true);
if (conAmarillo(VX, VY, VENT).length !== CERCA.length) throw new Error("En la foto de cerca se cuela otra hoja amarilla");

const trazoHoja = (h: Hoja) => {
  const p: string[] = [];
  for (let i = 0; i <= 24; i++) p.push(`${(i / 24) * h[3]} ${-semi(i / 24, h[4])}`);
  for (let i = 24; i >= 0; i--) p.push(`${(i / 24) * h[3]} ${semi(i / 24, h[4])}`);
  return `M${p.join("L")}Z`;
};
const trazoMancha = "M" + Array.from({ length: 60 }, (_, i) => { const th = (i / 60) * 2 * Math.PI, r = radio(th); return `${r * Math.cos(th) * M.rx} ${r * Math.sin(th) * M.ry}`; }).join("L") + "Z";
const LaHoja: React.FC<{ h: Hoja }> = ({ h }) => (
  <g transform={`translate(${h[0]} ${h[1]}) rotate(${h[2]})`}>
    <path d={trazoHoja(h)} fill={h[5]} />
    <path d={`M0 0H${h[3] * 0.92}`} stroke="#000" strokeOpacity={0.22} strokeWidth={0.06} fill="none" />
    {[0.25, 0.42, 0.6].map((s) => <path key={s} d={`M${s * h[3]} 0L${(s + 0.13) * h[3]} ${-semi(s + 0.13, h[4]) * 0.75}M${s * h[3]} 0L${(s + 0.13) * h[3]} ${semi(s + 0.13, h[4]) * 0.75}`} stroke="#000" strokeOpacity={0.13} strokeWidth={0.045} fill="none" />)}
  </g>
);
export const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <g id="ficus">
        <rect width={14} height={14} fill={PARED} />
        <rect y={11.9} width={14} height={2.1} fill={MESA} />
        <path d="M7 11V3.4M7 7.6L6.3 7.6M7 7.2L5 5.2M7 6.8L9.4 5M7 5L8.3 3.9M7 8.2L8.9 7.4M7 6L4.7 6" stroke="#6E5138" strokeWidth={0.26} strokeLinecap="round" fill="none" />
        <path d="M5.1 10.9H8.9L8.5 13.2H5.5Z" fill="#D9D4CA" />
        <rect x={4.85} y={10.4} width={4.3} height={0.75} rx={0.12} fill="#EDE9E0" />
        {HOJAS_.map((h, i) => <LaHoja key={i} h={h} />)}
        <path d={trazoMancha} transform={`translate(${M.x} ${M.y}) rotate(${(M.rot * 180) / Math.PI})`} fill={AMA} />
      </g>
      <g id="hojas-amarillas">{HOJAS_.filter((h) => h[5] === AMA).map((h, i) => <LaHoja key={i} h={h} />)}</g>
    </defs>
  </svg>
);

// Un trozo de foto: la ventana (vx, vy, vw, vh) pintada en (x, y, w, h)
const Trozo: React.FC<{ x: number; y: number; w: number; h?: number; v: [number, number, number, number]; op?: number }> = ({ x, y, w, h = w, v, op = 1 }) => (
  <svg x={x} y={y} width={w} height={h} viewBox={v.join(" ")} preserveAspectRatio="none" opacity={op}>
    <use href="#ficus" />
  </svg>
);
const Lienzo: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>{children}</svg>;

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const TX = 568, CW = 434, FY = 540; // dos columnas iguales
const PX = W / 16, PY = 480; // renglones de 16 cuadraditos

// El cuadradito que se sigue de cerca, y sus números de verdad: rojo, verde y azul de 4 puntos
const EC = 10, ER = 5;
const PUNTOS = [[0.5, 0.2], [0.88, 0.5], [0.08, 0.5], [0.4, 0.85]].map(([a, b]) => colorEn(EC + a, ER + b));
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export const FotoCuadraditos: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- dónde está la foto ----------
  const pasos: [number, { x: number; y: number; S: number }][] = [
    [-1, { x: 162, y: 490, S: 756 }],
    [SOFIA - 0.24, { x: 346, y: 500, S: 616 }],
    [UN - 0.12, { x: 162, y: 490, S: 756 }],
    [CADA - 0.1, { x: 582, y: 480, S: 420 }],
    [FRASE, { x: L, y: FY, S: CW }], // cambia mientras está en renglones: no se ve
    [EL - 0.1, { x: 232, y: 480, S: 616 }],
    [ACERCATE - 0.3, { x: L, y: FY, S: CW }],
  ];
  const lugar = (q: "x" | "y" | "S") => pasos.slice(1).reduce((v, [at, p]) => v + (p[q] - v) * tramo(t, at, 0, 1, 0.45), pasos[0][1][q]);
  const fx = lugar("x"), fy = lugar("y"), S = lugar("S"), s = S / 14;

  // ---------- los 196 cuadraditos ----------
  const enTrozos = t >= CORTA;
  const filaAt = (r: number) => CORTA + r * 0.098;
  const filas = Array.from({ length: 14 }, (_, r) => r).filter((r) => t >= filaAt(r) + 0.05).length;
  const cuenta = t < SOFIA ? Math.round(196 * ease(t, CIENTO, 0.74)) : filas * 14;
  const irT = LEE, volverT = ESO - 0.12;
  const lee = SEGUIDAS, leeDur = FRASE - SEGUIDAS + 0.1;
  const cabeza = clamp01((t - lee) / leeDur) * 210; // 196 cuadraditos y luego las palabras
  const oscuro = ease(t, lee - 0.25, 0.2);
  const fija = ease(t, MAS - 0.1, 0.3) * (1 - ease(t, ESO - 0.1, 0.25));
  const truco = ease(t, MANCHA - 0.1, 0.3);
  const celdas = enTrozos
    ? Array.from({ length: 196 }, (_, i) => {
        const c = i % 14, r = Math.floor(i / 14);
        const k = tramo(t, irT + i * 0.0016, 0, 1, 0.55) * (1 - tramo(t, volverT + i * 0.0008, 0, 1, 0.45));
        const g = S * 0.0068 * ease(t, filaAt(r), 0.2);
        const gx = fx + c * s + g / 2, gy = fy + r * s + g / 2, gs = s - g;
        const px = L + (i % 16) * PX + 2, py = PY + Math.floor(i / 16) * PX + 2, ps = PX - 4;
        const am = AMARILLAS.indexOf(i), le = LEJOS.includes(i);
        const lectura = t < PARA ? 1 - 0.6 * oscuro * (1 - clamp01(cabeza - i)) : 1;
        const marca = am >= 0 ? ease(t, MAS + 0.1 + (am / AMARILLAS.length) * 0.75, 0.15) * (1 - ease(t, ESO - 0.1, 0.2)) : 0;
        const elegida = i === ER * 14 + EC;
        const hueco = elegida ? ease(t, TROZO, 0.1) * (1 - ease(t, irT - 0.3, 0.2)) : 0;
        return {
          i, x: gx + (px - gx) * k, y: gy + (py - gy) * k, w: gs + (ps - gs) * k, c, r, hueco,
          op: lectura * (am >= 0 ? 1 : 1 - 0.72 * fija) * (le ? 1 : 1 - 0.5 * truco),
          borde: Math.max(marca, le ? ease(t, PEQUE, 0.2) : 0),
          corte: t < filaAt(r) ? 0 : 1 - ease(t, filaAt(r) + 0.18, 0.35),
        };
      })
    : [];

  // ---------- la foto de cerca ----------
  const kc = tramo(t, ACERCATE, 0, 1, 0.55);
  const vx0 = fx + VX * s, vy0 = fy + VY * s, vs0 = VENT * s;
  const nx = vx0 + (TX - vx0) * kc, ny = vy0 + (FY - vy0) * kc, nS = vs0 + (CW - vs0) * kc, ns = nS / 14, ng = nS * 0.0068;
  const cuentaCerca = CERCA.filter((_, k) => t >= OCUPE + (k / CERCA.length) * (CUAD3 - OCUPE + 0.2)).length;

  // ---------- la pregunta: tres palabras, tres fichas ----------
  const qs: [number, { x: number; y: number; f: number; p: number; h: number; g: number }][] = [
    [-1, { x: 410, y: 1220, f: 62, p: 20, h: 88, g: 14 }],
    [UN - 0.12, { x: 250, y: 1318, f: 44, p: 16, h: 76, g: 10 }],
    [CADA - 0.1, { x: 582, y: 1236, f: 42, p: 26, h: 100, g: 16 }],
    [LEE + 0.1, { x: L + 4 * PX + 2, y: PY + 12.5 * PX, f: 46, p: 22, h: PX - 4, g: 6 }],
    [volverT, { x: TX + 25, y: FY + CW / 2, f: 50, p: 15, h: 96, g: 10 }],
  ];
  const q = (n: "x" | "y" | "f" | "p" | "h" | "g") => qs.slice(1).reduce((v, [at, p]) => v + (p[n] - v) * tramo(t, at, 0, 1, 0.45), qs[0][1][n]);
  let cx = q("x");
  const fichas = [["¿qué", A("que", 0)], ["le", A("le", 1)], ["pasa?", A("pasa")]].map(([w, at], i) => {
    const an = (w as string).length * q("f") * 0.5 + 2 * q("p");
    const o = { w: w as string, at: at as number, x: cx, an, op: t > lee - 0.25 && t < PARA ? 1 - 0.6 * oscuro * (1 - clamp01((cabeza - 196 - i * 4) / 2)) : 1 };
    cx += an + q("g");
    return o;
  });
  const finQ = cx - q("g");

  // el cuadradito que viaja
  const kz = tramo(t, TROZO, 0, 1, 0.5);
  const ex = fx + EC * s, ey = fy + ER * s;
  const zx = ex + (203 - ex) * kz, zy = ey + (480 - ey) * kz, zs = s + (170 - s) * kz;
  const chain = LEE - 0.05;
  const fichaX = tramo(t, PALABRAS - 0.2, 238, 466, 0.35);

  const cl = tramo(t, ACERCATE - 0.3, 540, L + CW / 2, 0.45), cly = tramo(t, ACERCATE - 0.3, 1190, 1066, 0.45);

  return (
    <Fondo>
      <Audio src={staticFile("mix/foto-196-cuadraditos.wav")} />
      <Marca />
      <Defs />

      {/* Títulos */}
      <Escribe y={266} size={74} out={SOFIA - 0.24} lineas={[
        [pal("Así", -1), pal("mira", A("mira")), pal("tu", A("tu", 0)), pal("foto", A("foto", 0), C.cian)],
        [pal("una", A("una", 0)), pal("IA", A("una", 0) + 0.08)],
      ]} />
      <Escribe y={330} size={70} out={UN - 0.24} lineas={[[pal("Sofía", SOFIA, C.violeta), pal("y", MANDA), pal("su", A("de", 0)), pal("ficus", A("suficus|ficus"))]]} />
      <Escribe y={280} size={62} out={CADA + 0.12} lineas={[
        [pal("Un", UN), pal("modelo", A("modelo")), pal("típico", A("tipico")), pal("la", CORTA), pal("corta", CORTA + 0.08)],
      ]} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 358, textAlign: "center", whiteSpace: "nowrap", fontFamily: HAND, fontSize: 62, lineHeight: 1.25, color: C.blanco, opacity: vis(t, -1, CADA + 0.12) }}>
        {([["en", A("en", 0)], ["14", CATORCE], ["filas", A("filas")], ["de", A("de", 1)], ["14", A("de", 1) + 0.08]] as [string, number][]).map(([w, at], i) => (
          <React.Fragment key={i}><span style={{ opacity: ease(t, at - 0.03, 0.18), ...(w === "14" ? { fontFamily: MONO, fontWeight: 700, fontSize: 72, lineHeight: "60px", color: C.cian } : {}) }}>{w}</span>{i < 4 ? " " : ""}</React.Fragment>
        ))}
      </div>
      <Escribe y={280} size={60} out={LEE - 0.1} lineas={[
        [pal("Cada", CADA + 0.36), pal("cuadradito,", CADA + 0.46, C.cian), pal("a", CONV), pal("números", CONV + 0.12)],
        [pal("y", PIEZA), pal("al", TRADUCE), pal("idioma", TRADUCE + 0.15), pal("de", IDIOMA), pal("las", IDIOMA + 0.12), pal("palabras", A("las"), C.violeta)],
      ]} />
      <Escribe y={280} size={64} out={SE - 0.24} lineas={[
        [pal("La", LEE + 0.14), pal("foto", FOTO3, C.cian), pal("y", A("y", 2)), pal("la", A("la", 2)), pal("pregunta,", A("pregunta", 1), C.violeta)],
        [pal("una", A("una", 4)), pal("sola", SOLA), pal("frase", FRASE)],
      ]} />
      <Escribe y={330} size={66} out={ESO - 0.1} lineas={[[pal("Se", SE), pal("fija", A("fija")), pal("más", MAS), pal("en", A("en", 2)), pal("lo", A("los", 1)), pal("amarillo", A("cuadraditos", 1), C.ambar)]]} />
      <Escribe y={330} size={72} out={EL - 0.08} lineas={[[pal("Es", A("es", 0) - 0.05), pal("una", A("una", 5)), pal("IA", A("una", 5) + 0.1), pal("multimodal", A("multimodal"))]]} />
      <Escribe y={330} size={72} out={PRUEBA - 0.24} lineas={[[pal("El", TRUCO - 0.02), pal("truco:", TRUCO + 0.08), pal("acércate", ACERCATE, C.ambar)]]} />
      <Escribe y={330} size={66} out={CTA - 0.24} lineas={[[pal("Pruébalo", PRUEBA), pal("hoy", A("hoy")), pal("con", A("con", 1)), pal("tu", A("esa")), pal("planta", PLANTA)]]} />
      <Escribe y={266} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Sofía */}
      <Persona x={196} y={640} size={130} at={SOFIA - 0.02} out={UN - 0.25} />
      <Persona x={198} y={1284} size={68} at={UN + 0.2} out={CADA - 0.15} />
      <Texto x={196} y={800} size={42} ancla="centro" color={C.violeta} at={SOFIA} out={UN - 0.25}>Sofía</Texto>
      <Flecha de={[278, 720]} a={[332, 720]} color={C.violeta} at={MANDA} out={UN - 0.25} />
      <Tarjeta x={346} y={1150} w={616} h={140} at={A("que", 0) - 0.14} out={UN - 0.2} />

      {/* La foto entera: antes de cortarla, y las filas que aún no se han cortado */}
      <Lienzo>
        {!enTrozos ? <Trozo x={fx} y={fy} w={S} v={[0, 0, 14, 14]} /> : null}
        {enTrozos && t < filaAt(13) ? (() => { const r0 = Array.from({ length: 14 }, (_, r) => r).find((r) => t < filaAt(r)) ?? 13; return <Trozo x={fx} y={fy + r0 * s} w={S} h={S - r0 * s} v={[0, r0, 14, 14 - r0]} />; })() : null}
        {t < UN ? (
          <>
            <rect x={fx} y={fy} width={S} height={S} fill="#0A0A0A" opacity={0.62 * vis(t, HOJAS - 0.1, PREG)} />
            <svg x={fx} y={fy} width={S} height={S} viewBox="0 0 14 14" opacity={vis(t, HOJAS - 0.1, PREG + 0.2)}><use href="#hojas-amarillas" /></svg>
          </>
        ) : null}
      </Lienzo>
      {/* Gancho: la rejilla se dibuja encima y se cuenta */}
      <Lienzo op={1 - ease(t, SOFIA - 0.3, 0.2)}>
        {Array.from({ length: 13 }, (_, i) => {
          const k = tramo(t, A("mira") + i * 0.035, 0, 1, 0.4), p = (i + 1) * s;
          return <path key={i} d={`M${fx + p} ${fy}v${S * k}M${fx} ${fy + p}h${S * k}`} stroke="#0A0A0A" strokeWidth={4} opacity={k > 0 ? 1 : 0} />;
        })}
        {Array.from({ length: t < SOFIA ? cuenta : 0 }, (_, i) => <rect key={i} x={fx + (i % 14) * s + 4} y={fy + Math.floor(i / 14) * s + 4} width={s - 8} height={s - 8} fill="none" stroke={C.cian} strokeWidth={3} />)}
      </Lienzo>

      {/* Los cuadraditos */}
      <Lienzo>
        {celdas.filter((c) => t >= filaAt(c.r)).map((c) => (
          <React.Fragment key={c.i}>
            <Trozo x={c.x} y={c.y} w={c.w} v={[c.c, c.r, 1, 1]} op={c.op * (1 - c.hueco)} />
            {c.corte > 0 ? <rect x={c.x + 1} y={c.y + 1} width={c.w - 2} height={c.w - 2} fill="none" stroke={C.cian} strokeWidth={3} opacity={c.corte} /> : null}
            {c.borde > 0 ? <rect x={c.x + 2} y={c.y + 2} width={c.w - 4} height={c.w - 4} fill="none" stroke={C.ambar} strokeWidth={4} opacity={c.borde} /> : null}
            {c.hueco > 0 ? <rect x={c.x + 1} y={c.y + 1} width={c.w - 2} height={c.w - 2} fill="none" stroke={C.cian} strokeWidth={3} strokeDasharray="6 4" opacity={c.hueco} /> : null}
          </React.Fragment>
        ))}
        {t >= ACERCATE ? (
          <>
            <rect x={vx0} y={vy0} width={vs0} height={vs0} fill="none" stroke={C.blanco} strokeWidth={4} opacity={ease(t, ACERCATE, 0.15)} />
            <rect x={nx - 2} y={ny - 2} width={nS + 4} height={nS + 4} fill="#0A0A0A" />
            {Array.from({ length: 196 }, (_, i) => {
              const c = i % 14, r = Math.floor(i / 14), k = CERCA.indexOf(i), w = VENT / 14;
              const x = nx + c * ns + ng / 2, y = ny + r * ns + ng / 2;
              return (
                <React.Fragment key={i}>
                  <Trozo x={x} y={y} w={ns - ng} v={[VX + c * w, VY + r * w, w, w]} op={k >= 0 ? 1 : 1 - 0.5 * ease(t, OCUPE - 0.1, 0.25)} />
                  {k >= 0 && k < cuentaCerca ? <rect x={x + 1.5} y={y + 1.5} width={ns - ng - 3} height={ns - ng - 3} fill="none" stroke={C.ambar} strokeWidth={3} /> : null}
                </React.Fragment>
              );
            })}
          </>
        ) : null}
      </Lienzo>

      {/* Contador: 196 */}
      <Texto x={516} y={1330} size={116} tipo="dato" ancla="der" color={C.cian} at={CIENTO} out={SOFIA - 0.28}>{cuenta}</Texto>
      <Texto x={540} y={1336} size={46} at={A("cuadraditos", 0) - 0.1} out={SOFIA - 0.28}>cuadraditos</Texto>
      <Texto x={918} y={1306} size={92} tipo="dato" ancla="der" color={C.cian} at={CORTA + 0.05} out={CADA - 0.12}>{Math.max(14, cuenta)}</Texto>
      <Texto x={918} y={1374} size={36} ancla="der" color={C.gris} at={CORTA + 0.05} out={CADA - 0.12}>cuadraditos</Texto>

      {/* De cuadradito a números y de números a palabra */}
      <div style={{ opacity: 1 - ease(t, chain, 0.2) }}>
        {t >= TROZO ? <Lienzo><Trozo x={zx} y={zy} w={zs} v={[EC, ER, 1, 1]} /><rect x={zx} y={zy} width={zs} height={zs} fill="none" stroke={C.cian} strokeWidth={4} /></Lienzo> : null}
        <Flecha de={[288, 662]} a={[288, 706]} at={CONV - 0.2} />
        <Tarjeta x={118} y={718} w={340} h={218} at={CONV - 0.12}>
          {PUNTOS.map((h, i) => (
            <div key={i} style={{ position: "absolute", left: 24, right: 28, top: 16 + i * 46, height: 46, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco, opacity: ease(t, CONV - 0.12 + i * 0.13, 0.15) }}>
              <span style={{ width: 30, height: 30, borderRadius: 6, background: h }} />
              {rgb(h).map((n, j) => <span key={j} style={{ width: 66, textAlign: "right" }}>{n}</span>)}
            </div>
          ))}
        </Tarjeta>
        <Flecha de={[288, 946]} a={[288, 990]} at={PIEZA - 0.12} />
        <Tarjeta x={118} y={1002} w={340} h={100} at={PIEZA - 0.05}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 46, lineHeight: 1, color: C.blanco }}>traductor</div>
        </Tarjeta>
        <Flecha de={[288, 1112]} a={[288, 1168]} at={TRADUCE + 0.2} out={PALABRAS - 0.25} />
        <Paquete puntos={[[288, 930], [288, 1002]]} at={TRADUCE - 0.05} dur={0.3} color={C.cian} />
        <Paquete puntos={[[288, 1102], [288, 1186]]} at={IDIOMA - 0.25} dur={0.3} color={C.cian} />
        <div style={{ position: "absolute", left: fichaX, top: 1186, width: 100, height: 100, boxSizing: "border-box", borderRadius: 14, background: C.fila, border: `2px solid ${C.linea}`, opacity: ease(t, IDIOMA + 0.05, 0.2) }}>
          <svg width={60} height={60} viewBox={`${EC} ${ER} 1 1`} style={{ position: "absolute", left: 18, top: 18 }}><use href="#ficus" /></svg>
        </div>
      </div>

      {/* Imagen y texto a la vez */}
      <Texto x={L + CW / 2} y={500} size={42} ancla="centro" color={C.cian} at={ESO + 0.4} out={EL - 0.1}>imagen</Texto>
      <Texto x={TX + CW / 2} y={500} size={42} ancla="centro" color={C.violeta} at={ESO + 0.4} out={EL - 0.1}>texto</Texto>
      <Tarjeta x={TX} y={FY} w={CW} h={CW} at={ESO + 0.3} out={EL - 0.1} />
      <Flecha de={[L + CW / 2, 996]} a={[430, 1112]} at={ENTIENDE - 0.3} out={EL - 0.1} />
      <Flecha de={[TX + CW / 2, 996]} a={[650, 1112]} at={ENTIENDE - 0.3} out={EL - 0.1} />
      <Tarjeta x={240} y={1128} w={600} h={124} at={ENTIENDE - 0.15} out={EL - 0.1} borde={t >= ALAVEZ + 0.12 ? C.blanco : undefined}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 44, lineHeight: 1, color: C.blanco }}>
          los lee a la vez
        </div>
      </Tarjeta>
      <Paquete puntos={[[L + CW / 2, 996], [430, 1120]]} at={TEXTO + 0.1} dur={0.55} color={C.cian} />
      <Paquete puntos={[[TX + CW / 2, 996], [650, 1120]]} at={TEXTO + 0.1} dur={0.55} color={C.violeta} />

      {/* La pregunta */}
      <div style={{ opacity: 1 - ease(t, EL - 0.1, 0.2) }}>
        {fichas.map((f) => (
          <div key={f.w} style={{ position: "absolute", left: f.x, top: q("y") - q("h") / 2, width: f.an, height: q("h"), borderRadius: 14, background: C.fila, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: q("f"), lineHeight: 1, color: C.violeta, opacity: ease(t, f.at - 0.03, 0.15) * f.op }}>{f.w}</div>
        ))}
      </div>

      {/* Lejos frente a cerca */}
      <Texto x={L + CW / 2} y={500} size={42} ancla="centro" at={ACERCATE + 0.1}>De lejos</Texto>
      <Texto x={TX + CW / 2} y={500} size={42} ancla="centro" at={ACERCATE + 0.35}>De cerca</Texto>
      <Texto x={cl} y={cly} size={120} tipo="dato" ancla="centro" color={C.ambar} at={PEQUE - 0.02}>{LEJOS.length}</Texto>
      <Texto x={cl} y={cly + 86} size={38} ancla="centro" color={C.gris} at={PEQUE + 0.05}>cuadraditos</Texto>
      <Texto x={TX + CW / 2} y={1066} size={120} tipo="dato" ancla="centro" color={C.ambar} at={OCUPE}>{Math.max(1, cuentaCerca)}</Texto>
      <Texto x={TX + CW / 2} y={1152} size={38} ancla="centro" color={C.gris} at={OCUPE}>cuadraditos</Texto>
      <Texto x={540} y={1290} size={42} ancla="centro" at={A("hoy")}>La misma mancha, más cuadraditos</Texto>

      {/* Una sola selección a la vez */}
      <Seleccion x={L} y={PY} w={W} h={13 * PX} at={SOLA - 0.1} out={PARA - 0.15} color={C.blanco} r={18} />
      <Seleccion x={qs[3][1].x} y={PY + 12 * PX + 2} w={finQ - qs[3][1].x} h={PX - 4} at={CONTESTAR - 0.1} out={MAS - 0.2} color={C.violeta} r={14} />
      <Seleccion x={118} y={718} w={340} h={218} at={CONV - 0.1} out={PIEZA - 0.25} color={C.cian} r={26} />
      <Seleccion x={118} y={1002} w={340} h={100} at={PIEZA - 0.05} out={IDIOMA} color={C.cian} r={26} />
      <Seleccion x={466} y={1186} w={536} h={100} at={PALABRAS + 0.05} out={LEE - 0.05} color={C.blanco} r={18} />
      <Seleccion x={vx0} y={vy0} w={vs0} h={vs0} at={MANCHA - 0.1} out={ACERCATE - 0.3} color={C.ambar} r={10} />
      <Seleccion x={TX} y={FY} w={CW} h={CW} at={PLANTA - 0.1} out={CTA - 0.1} color={C.ambar} r={14} />
      <Seleccion x={TX + CW / 2 - 90} y={1008} w={180} h={106} at={MASINFO - 0.1} color={C.ambar} r={14} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
