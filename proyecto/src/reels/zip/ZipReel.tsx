// Reel "¿Cómo cabe 1 GB en un ZIP de 400 MB?" (2026-12-24), estilo kodekloud. Guion traducido del reel de IG
// DezCgDWFFCG (Adnan pidió copiarlo y traducirlo). Voz IA (Emilio, calmada) a 1,1×.
// Un solo dibujo que crece: la palabra "banana" en fichas, sus bits, la tabla de códigos y el árbol de Huffman.
// Escenas: 1 pregunta · 2 banana a 8 bits · 3 códigos cortos (48 → 9 bits) · 4 árbol de Huffman · 5 descomprimir +
// el ZIP guarda la tabla (pero: DEFLATE = LZ77 + Huffman) · 6 ningún código empieza otro · 7 resumen + CTA.
// Colores: violeta = A · cian = N · naranja = B · verde/rojo = bien/mal · ámbar = selección y el pero.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Flecha, Fondo, HAND, MONO, Marca, Medidor, Palabra, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
// t(i): cuándo empieza la palabra i de la voz (índices sacados de timing.json)
const t_ = (i: number) => W[i].start;
export const DURATION = W[W.length - 1].end + 1.0;
const END = DURATION;

const S2 = t_(35) - 0.15; // banana
const S3 = t_(86) - 0.1; // ¿Y si la A fuera solo un cero?
const S4 = t_(157) - 0.1; // Ahora te preguntarás
const S5 = t_(373) - 0.1; // Pero, ¿cómo lee el descompresor…?
const S5b = t_(431) - 0.1; // Por eso el zip guarda la tabla
const S6 = t_(467) - 0.1; // Y un último detalle
const S7 = t_(512) - 0.1; // Si te ha servido

const COL: Record<string, string> = { a: C.violeta, n: C.cian, b: C.naranja };
const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const Capa: React.FC<{ at: number; out: number; o?: number; children: React.ReactNode }> = ({ at, out, o = 1, children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ opacity: vis(t, at, out) * o }}>{children}</AbsoluteFill>;
};

const Carpeta: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />
  </svg>
);
const Zip: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2.5h8l4.5 4.5v14.5H6z" />
    <path d="M10 4.5h2M10 7h2M10 9.5h2M10 12h2" />
    <rect x="9.5" y="14" width="3" height="3.5" rx="0.6" />
  </svg>
);

// ---------- 1. la pregunta: 1 GB → ZIP de 400 MB → vuelve entero ----------
const Pregunta: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={-1} out={S2}>
      <Tarjeta x={78} y={600} w={400} h={250}>
        <div style={{ position: "absolute", top: 26, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco }}>
          <Carpeta color={C.cian} />
          carpeta
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 24, fontFamily: MONO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: C.cian }}>1 GB</div>
      </Tarjeta>
      <Flecha de={[490, 700]} a={[590, 700]} at={t_(7) - 0.05} />
      <Tarjeta x={602} y={600} w={400} h={250} at={t_(10) - 0.1}>
        <div style={{ position: "absolute", top: 26, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco }}>
          <Zip color={C.violeta} />
          archivo .zip
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 24, fontFamily: MONO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: C.violeta, opacity: ease(t, t_(12) - 0.05, 0.2) }}>400 MB</div>
      </Tarjeta>
      {/* descomprimir: vuelve entera */}
      <Flecha de={[700, 900]} a={[380, 900]} at={t_(17) - 0.05} color={C.verde} />
      <Texto x={540} y={950} size={40} color={C.verde} ancla="centro" at={t_(18) - 0.05}>
        descomprimir: vuelve el 1 GB entero
      </Texto>
      {/* la barra de 1 GB: 400 MB dentro del zip y un hueco de 600 MB */}
      <Texto x={78} y={1080} size={36} color={C.gris} at={t_(20) - 0.1}>
        1 GB
      </Texto>
      <Medidor x={78} y={1110} w={924} valor={1} n={10} h={56} color={C.cian} at={t_(20) - 0.1} />
      <Texto x={78} y={1240} size={36} color={C.gris} at={t_(21) - 0.1}>
        el zip
      </Texto>
      <div style={{ position: "absolute", left: 78, top: 1270, width: 924, height: 56, opacity: vis(t, t_(21) - 0.1) }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 924 * 0.4 - 6, height: 56, display: "flex", gap: 6 }}>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} style={{ flex: 1, borderRadius: 5, background: C.violeta }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 924 * 0.4, top: 0, width: 924 * 0.6, height: 56, boxSizing: "border-box", border: `4px dashed ${C.gris}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco, opacity: ease(t, t_(26) - 0.05, 0.2) }}>
          ¿600 MB?
        </div>
      </div>
      <Seleccion x={78 + 924 * 0.4} y={1270} w={924 * 0.6} h={56} at={t_(25) - 0.1} out={S2 - 0.05} r={12} />
    </Capa>
  );
};

// ---------- fichas de "banana" ----------
const LETRAS = ["b", "a", "n", "a", "n", "a"];
const BYTE: Record<string, string> = { b: "01100010", a: "01100001", n: "01101110" };
const CODE: Record<string, string> = { a: "0", b: "10", n: "11" };
const TW = 140;
const TG = 18;
const TX = (1080 - (6 * TW + 5 * TG)) / 2;
const TY = 520;
const TH = 150;
const tx = (i: number) => TX + i * (TW + TG);
// cuándo se nombra cada letra (se colorea) y cuándo le toca su código corto
const T_COLOR: Record<string, number> = { a: t_(57), n: t_(62), b: t_(66) };
const T_CODE = [t_(110), t_(115), t_(119), t_(124), t_(124) + 0.3, t_(124) + 0.6];

const Fichas: React.FC = () => {
  const { t } = useT();
  const o = vis(t, S2, S5);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {LETRAS.map((l, i) => {
        const at = t_(35) + i * 0.1;
        const k = ease(t, T_COLOR[l] - 0.05, 0.25);
        const color = k > 0.5 ? COL[l] : C.blanco;
        // A se pone roja al decir "ocho bits enteros": se desperdician
        const byteRojo = l === "a" && t > t_(79) - 0.05 && t < S3;
        const byteOut = T_CODE[i] - 0.1;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: tx(i), top: TY, width: TW, height: TH, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `${k > 0.5 ? 4 : 2}px solid ${k > 0.5 ? color : C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 104, lineHeight: 1, color, opacity: vis(t, at) }}>
              {l.toUpperCase()}
            </div>
            <div style={{ position: "absolute", left: tx(i), top: TY + TH + 18, width: TW, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: byteRojo ? C.rojo : C.gris, opacity: vis(t, t_(43) + i * 0.13, Math.min(byteOut, S4)) }}>
              {BYTE[l]}
            </div>
            <div style={{ position: "absolute", left: tx(i), top: TY + TH + 8, width: TW, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 52, lineHeight: 1, color: COL[l], opacity: vis(t, T_CODE[i], S4) }}>
              {CODE[l]}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------- 2. ocho bits por letra ----------
const OchoBits: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Capa at={S2} out={S3}>
        <Texto x={540} y={770} size={36} color={C.gris} ancla="centro" at={t_(43) + 0.8}>
          8 bits por letra
        </Texto>
        <Texto x={540} y={890} size={96} tipo="dato" color={C.blanco} ancla="centro" at={t_(50) - 0.05}>
          6 × 8 = 48 bits
        </Texto>
        {(["a", "n", "b"] as const).map((l, i) => (
          <Texto key={l} x={240 + i * 300} y={1060} size={60} tipo="dato" color={COL[l]} ancla="centro" at={[t_(59), t_(63), t_(67)][i] - 0.05}>
            {l.toUpperCase()} ×{[3, 2, 1][i]}
          </Texto>
        ))}
        <Seleccion x={150} y={1020} w={180} h={80} at={t_(69) - 0.1} out={S3 - 0.05} />
        <Texto x={540} y={1200} size={44} color={C.rojo} ancla="centro" at={t_(79) - 0.05}>
          8 bits enteros cada vez
        </Texto>
      </Capa>
    </>
  );
};

// ---------- 3. códigos cortos ----------
const Codigos: React.FC = () => {
  const { t } = useT();
  const filas: { l: string; at: number }[] = [
    { l: "a", at: t_(89) },
    { l: "b", at: t_(95) },
    { l: "n", at: t_(101) },
  ];
  return (
    <Capa at={S3} out={S4}>
      <Tarjeta x={240} y={820} w={600} h={300} titulo="códigos nuevos" at={t_(89) - 0.1}>
        {null}
      </Tarjeta>
      {filas.map((f, i) => (
        <Fila key={f.l} x={268} y={890 + i * 72} w={544} h={60} at={f.at - 0.05} izq={<span style={{ color: COL[f.l] }}>{f.l.toUpperCase()}</span>} der={<span style={{ color: COL[f.l] }}>{CODE[f.l]}</span>} colorDer={COL[f.l]} />
      ))}
      <Seleccion x={268} y={890} w={544} h={60} at={t_(89) - 0.1} out={t_(94) + 0.4} r={14} />
      <Seleccion x={268} y={962} w={544} h={60} at={t_(95) - 0.1} out={t_(99) + 0.4} r={14} />
      <Seleccion x={268} y={1034} w={544} h={60} at={t_(101) - 0.1} out={t_(104) + 0.5} r={14} />
      {/* antes / ahora con la misma escala */}
      <Texto x={78} y={1200} size={36} color={C.gris} at={t_(128) - 0.1}>
        antes
      </Texto>
      <Texto x={1002} y={1200} size={40} tipo="dato" color={C.gris} ancla="der" at={t_(138) - 0.05}>
        48 bits
      </Texto>
      <Medidor x={78} y={1228} w={924} valor={1} n={48} h={40} color={C.gris} at={t_(128) - 0.1} />
      <Texto x={78} y={1320} size={36} color={C.verde} at={t_(133) - 0.1}>
        ahora
      </Texto>
      <Texto x={1002} y={1320} size={40} tipo="dato" color={C.verde} ancla="der" at={t_(133) - 0.05}>
        9 bits
      </Texto>
      <Medidor x={78} y={1348} w={924} valor={9 / 48} n={48} h={40} color={C.verde} at={t_(133) - 0.1} />
      <Seleccion x={78} y={1300} w={924} h={88} at={t_(133) - 0.1} out={t_(141) - 0.1} color={C.verde} />
      <Texto x={540} y={1480} size={44} color={C.blanco} ancla="centro" at={t_(144) - 0.05}>
        no se borra nada: se escribe más corto
      </Texto>
    </Capa>
  );
};

// ---------- 4. árbol de Huffman ----------
const ROOT: [number, number] = [540, 880];
const N3: [number, number] = [770, 1060];
const LB: [number, number] = [640, 1250];
const LN: [number, number] = [900, 1250];
const LA0: [number, number] = [300, 1250];
const LA1: [number, number] = [300, 1060];
const LEAF_W = 150;
const LEAF_H = 104;
const R = 46;

// intervalos en los que cada rama se pinta (camino que se recorre)
const T_A_UP = t_(245) - 0.1; // los unimos
type Rango = [number, number];
const enRango = (t: number, rs: Rango[]) => rs.some(([a, b]) => t >= a && t < b);
const CAM: Record<string, Rango[]> = {
  ra: [
    [t_(300) - 0.1, t_(312)],
    [t_(416) - 0.1, t_(420)],
    [t_(427) - 0.05, t_(427) + 0.25],
    [t_(427) + 0.55, t_(427) + 0.85],
  ],
  r3: [
    [t_(315) - 0.1, t_(320) + 0.3],
    [t_(324) - 0.1, t_(330) + 0.3],
    [t_(404) - 0.1, t_(409)],
    [t_(422) - 0.1, t_(427) - 0.05],
    [t_(427) + 0.25, t_(427) + 0.55],
  ],
  "3b": [
    [t_(317) - 0.1, t_(320) + 0.3],
    [t_(404) - 0.1, t_(409)],
  ],
  "3n": [
    [t_(326) - 0.1, t_(330) + 0.3],
    [t_(422) - 0.1, t_(427) - 0.05],
    [t_(427) + 0.25, t_(427) + 0.55],
  ],
};

const Arista: React.FC<{ de: [number, number]; a: [number, number]; at: number; cam: string; bit: string; bitAt: number; lado: "izq" | "der" }> = ({ de, a, at, cam, bit, bitAt, lado }) => {
  const { t } = useT();
  const k = ease(t, at, 0.3);
  const on = enRango(t, CAM[cam]);
  const color = on ? C.ambar : C.flecha;
  const mx = (de[0] + a[0]) / 2;
  const my = (de[1] + a[1]) / 2;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at) }}>
        <line x1={de[0]} y1={de[1]} x2={de[0] + (a[0] - de[0]) * k} y2={de[1] + (a[1] - de[1]) * k} stroke={color} strokeWidth={on ? 7 : 5} strokeLinecap="round" />
      </svg>
      <Texto x={mx + (lado === "izq" ? -34 : 34)} y={my - 18} size={44} tipo="dato" color={on ? C.ambar : C.blanco} ancla="centro" at={bitAt - 0.05}>
        {bit}
      </Texto>
    </>
  );
};

const Nodo: React.FC<{ c: [number, number]; at: number; n: number; nAt: number }> = ({ c, at, n, nAt }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: c[0] - R, top: c[1] - R, width: R * 2, height: R * 2, boxSizing: "border-box", borderRadius: "50%", background: C.caja, border: `3px solid ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.blanco, opacity: vis(t, at) }}>
      <span style={{ opacity: ease(t, nAt - 0.05, 0.2) }}>{n}</span>
    </div>
  );
};

const Hoja: React.FC<{ c: [number, number]; l: string; n: number; at: number; codeAt: number; on?: boolean }> = ({ c, l, n, at, codeAt }) => {
  const { t } = useT();
  const color = COL[l];
  return (
    <>
      <div style={{ position: "absolute", left: c[0] - LEAF_W / 2, top: c[1] - LEAF_H / 2, width: LEAF_W, height: LEAF_H, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `4px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, opacity: vis(t, at) }}>
        <span style={{ fontFamily: HAND, fontSize: 64, lineHeight: 1, color }}>{l.toUpperCase()}</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.gris }}>{n}</span>
      </div>
      <Texto x={c[0]} y={c[1] + LEAF_H / 2 + 40} size={52} tipo="dato" color={color} ancla="centro" at={codeAt}>
        {CODE[l]}
      </Texto>
    </>
  );
};

const Arbol: React.FC = () => {
  const { t } = useT();
  const yA = tramo(t, T_A_UP, LA0[1], LA1[1]);
  const A: [number, number] = [LA0[0], yA];
  const nivel = t < S5b ? 1 : 0;
  // en la escena 5 baja un poco para dejar sitio a los bits y las letras
  return (
    <Capa at={S4} out={S5b}>
      <div style={{ position: "absolute", inset: 0, opacity: nivel }}>
        {/* aristas debajo de los nodos */}
        <Arista de={N3} a={[LB[0], LB[1] - LEAF_H / 2]} at={t_(211) - 0.1} cam="3b" bit="0" bitAt={t_(286)} lado="izq" />
        <Arista de={N3} a={[LN[0], LN[1] - LEAF_H / 2]} at={t_(211) - 0.1} cam="3n" bit="1" bitAt={t_(292)} lado="der" />
        <Arista de={ROOT} a={[A[0], LA1[1] - LEAF_H / 2]} at={t_(248) - 0.1} cam="ra" bit="0" bitAt={t_(286)} lado="izq" />
        <Arista de={ROOT} a={N3} at={t_(248) - 0.1} cam="r3" bit="1" bitAt={t_(292)} lado="der" />
        <Nodo c={N3} at={t_(211) - 0.1} n={3} nAt={t_(217)} />
        <Nodo c={ROOT} at={t_(248) - 0.1} n={6} nAt={t_(256)} />
        <Hoja c={LB} l="b" n={1} at={t_(181) - 0.05} codeAt={t_(319)} />
        <Hoja c={LN} l="n" n={2} at={t_(186) - 0.05} codeAt={t_(329)} />
        <Hoja c={A} l="a" n={3} at={t_(190) - 0.05} codeAt={t_(311)} />
        {/* selección: una cada vez */}
        <Seleccion x={LB[0] - LEAF_W / 2} y={LB[1] - LEAF_H / 2} w={LN[0] - LB[0] + LEAF_W} h={LEAF_H} at={t_(198) - 0.1} out={t_(213) - 0.1} r={24} />
        <Seleccion x={N3[0] - R} y={N3[1] - R} w={R * 2} h={R * 2} at={t_(213) - 0.1} out={t_(224) - 0.1} r={R + 4} />
        <Seleccion x={LA1[0] - LEAF_W / 2} y={LA1[1] - LEAF_H / 2} w={LEAF_W} h={LEAF_H} at={t_(229) - 0.1} out={t_(232) + 0.1} r={24} />
        <Seleccion x={N3[0] - R} y={N3[1] - R} w={R * 2} h={R * 2} at={t_(234) - 0.1} out={t_(244) - 0.1} r={R + 4} />
        <Seleccion x={ROOT[0] - R} y={ROOT[1] - R} w={R * 2} h={R * 2} at={t_(248) - 0.1} out={t_(263) - 0.1} r={R + 4} />
        <Seleccion x={LA1[0] - LEAF_W / 2} y={LA1[1] - LEAF_H / 2} w={LEAF_W} h={LEAF_H + 90} at={t_(338) - 0.1} out={t_(344) - 0.1} r={24} />
        <Seleccion x={LB[0] - LEAF_W / 2} y={LB[1] - LEAF_H / 2} w={LN[0] - LB[0] + LEAF_W} h={LEAF_H + 90} at={t_(344) - 0.1} out={t_(351) - 0.1} r={24} />
      </div>
      <Capa at={t_(355) - 0.1} out={S5}>
        <Texto x={540} y={1490} size={46} color={C.verde} ancla="centro">
          la más repetida, el código más corto
        </Texto>
      </Capa>
    </Capa>
  );
};

// Título de la escena 4 bajo las fichas
const TituloHuffman: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Texto x={540} y={TY + TH + 60} size={54} color={C.blanco} ancla="centro" at={t_(161) - 0.1} out={t_(174) - 0.1}>
        ¿quién decide los códigos?
      </Texto>
      <Texto x={540} y={TY + TH + 60} size={54} color={C.blanco} ancla="centro" at={t_(174) - 0.05} out={S5}>
        codificación <span style={{ color: C.cian }}>Huffman</span>
      </Texto>
    </>
  );
};

// ---------- 5. descomprimir: leer los 9 bits ----------
const BITS = "100110110".split("");
const GRUPOS: { l: string; i0: number; n: number; at: number }[] = [
  { l: "b", i0: 0, n: 2, at: t_(408) - 0.05 },
  { l: "a", i0: 2, n: 1, at: t_(419) - 0.05 },
  { l: "n", i0: 3, n: 2, at: t_(425) - 0.05 },
  { l: "a", i0: 5, n: 1, at: t_(427) + 0.1 },
  { l: "n", i0: 6, n: 2, at: t_(427) + 0.4 },
  { l: "a", i0: 8, n: 1, at: t_(427) + 0.7 },
];
const BW = 86;
const BG = 12;
const BX = (1080 - (9 * BW + 8 * BG)) / 2;
const bx = (i: number) => BX + i * (BW + BG);
const BY = 520;
const BH = 110;

const Leer: React.FC = () => {
  const { t } = useT();
  const colorBit = (i: number) => {
    const g = GRUPOS.find((x) => i >= x.i0 && i < x.i0 + x.n)!;
    return t > g.at ? COL[g.l] : C.blanco;
  };
  // selección de lectura: bit 0 → bits 0-1 → bit 2 → bits 3-4 → resto
  const sel: { i0: number; n: number; at: number; out: number }[] = [
    { i0: 0, n: 1, at: t_(386) - 0.1, out: t_(399) - 0.1 },
    { i0: 0, n: 2, at: t_(399) - 0.1, out: t_(409) - 0.1 },
    { i0: 2, n: 1, at: t_(409) - 0.1, out: t_(420) - 0.1 },
    { i0: 3, n: 2, at: t_(420) - 0.1, out: t_(427) },
    { i0: 5, n: 1, at: t_(427), out: t_(427) + 0.3 },
    { i0: 6, n: 2, at: t_(427) + 0.3, out: t_(427) + 0.6 },
    { i0: 8, n: 1, at: t_(427) + 0.6, out: t_(430) + 0.3 },
  ];
  return (
    <Capa at={S5} out={S6}>
      {BITS.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: bx(i), top: BY, width: BW, height: BH, boxSizing: "border-box", borderRadius: 16, background: C.fila, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 64, color: colorBit(i), opacity: vis(t, t_(379) + i * 0.08) }}>
          {b}
        </div>
      ))}
      {GRUPOS.map((g, k) => (
        <Texto key={k} x={(bx(g.i0) + bx(g.i0 + g.n - 1) + BW) / 2} y={BY + BH + 60} size={72} color={COL[g.l]} ancla="centro" at={g.at}>
          {g.l.toUpperCase()}
        </Texto>
      ))}
      {sel.map((s, k) => (
        <Seleccion key={k} x={bx(s.i0)} y={BY} w={s.n * BW + (s.n - 1) * BG} h={BH} at={s.at} out={s.out} r={18} />
      ))}
      <Texto x={540} y={BY + BH + 150} size={40} color={C.gris} ancla="centro" at={t_(390) - 0.1} out={t_(404) - 0.1}>
        un 1 solo no es ninguna letra
      </Texto>
    </Capa>
  );
};

// Árbol pequeño de referencia durante la lectura: el mismo árbol de la escena 4 sigue visible (Arbol), así que aquí
// solo queda el ZIP por dentro y el pero
const ZipPorDentro: React.FC = () => {
  const { t } = useT();
  return (
    <Capa at={S5b} out={S6}>
      <Tarjeta x={110} y={880} w={860} h={330}>
        <div style={{ position: "absolute", top: 24, left: 26, display: "flex", gap: 14, alignItems: "center", fontFamily: HAND, fontSize: 42, lineHeight: 1, color: C.blanco }}>
          <Zip color={C.violeta} />
          banana.zip por dentro
        </div>
      </Tarjeta>
      <Fila
        x={140}
        y={980}
        w={800}
        h={72}
        at={t_(438) - 0.05}
        izq={<span style={{ color: C.gris }}>tabla</span>}
        der={
          <span>
            <span style={{ color: C.violeta }}>A=0</span> <span style={{ color: C.naranja }}>B=10</span> <span style={{ color: C.cian }}>N=11</span>
          </span>
        }
      />
      <Fila x={140} y={1080} w={800} h={72} at={t_(448) - 0.05} izq={<span style={{ color: C.gris }}>bits</span>} der={<span style={{ color: C.blanco }}>100110110</span>} />
      <Seleccion x={140} y={980} w={800} h={72} at={t_(438) - 0.1} out={t_(448) - 0.1} r={14} />
      <Seleccion x={140} y={1080} w={800} h={72} at={t_(448) - 0.1} out={t_(451) + 0.3} r={14} />
      <Tarjeta x={110} y={1270} w={860} h={170} borde={C.ambar} at={t_(457) - 0.1}>
        <div style={{ position: "absolute", top: 26, left: 28, fontFamily: HAND, fontSize: 42, lineHeight: 1, color: C.ambar }}>+ otro truco: busca trozos repetidos</div>
        <div style={{ position: "absolute", bottom: 28, left: 28, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.blanco, opacity: ease(t, t_(463) - 0.05, 0.2) }}>
          ZIP usa DEFLATE = LZ77 + Huffman
        </div>
      </Tarjeta>
    </Capa>
  );
};

// ---------- 6. ningún código es el principio de otro ----------
const Prefijo: React.FC = () => {
  const { t } = useT();
  const BW2 = 120;
  const BX2 = (1080 - (4 * BW2 + 3 * 14)) / 2;
  const bx2 = (i: number) => BX2 + i * (BW2 + 14);
  return (
    <Capa at={S6} out={S7}>
      <Escribe
        y={560}
        size={62}
        lineas={[
          [p("ningún", t_(471)), p("código", t_(472)), p("es", t_(473)), p("el", t_(475))],
          [p("principio", t_(476), C.ambar), p("de", t_(477)), p("otro", t_(478))],
        ]}
      />
      <Fila x={190} y={800} w={700} h={84} at={t_(480) - 0.05} izq={<span style={{ color: C.blanco }}>110</span>} der={<span style={{ color: C.rosa }}>F</span>} />
      <Fila x={190} y={910} w={700} h={84} at={t_(491) - 0.05} izq={<span style={{ color: C.blanco }}>1100</span>} der={<span style={{ color: C.gris }}>otra letra</span>} apagada={t > t_(494) ? 0.4 : 0} />
      <Sello x={960} y={952} tipo="mal" size={62} at={t_(494) - 0.05} />
      {"1100".split("").map((b, i) => (
        <div key={i} style={{ position: "absolute", left: bx2(i), top: 1100, width: BW2, height: 120, boxSizing: "border-box", borderRadius: 16, background: C.fila, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 70, color: i < 3 && t > t_(505) ? C.rosa : C.blanco, opacity: vis(t, t_(497) + i * 0.08) }}>
          {b}
        </div>
      ))}
      <Seleccion x={bx2(0)} y={1100} w={3 * BW2 + 2 * 14} h={120} at={t_(499) - 0.1} out={S7} r={18} />
      <Texto x={540} y={1300} size={56} color={C.rosa} ancla="centro" at={t_(505) - 0.05}>
        ¡esto es una F!
      </Texto>
      <Texto x={540} y={1400} size={44} color={C.rojo} ancla="centro" at={t_(511) - 0.05}>
        ¿y el último 0? se lía
      </Texto>
    </Capa>
  );
};

// ---------- 7. resumen y CTA ----------
const Resumen: React.FC = () => (
  <Capa at={S7} out={END + 1}>
    <Texto x={540} y={600} size={50} color={C.blanco} ancla="centro">
      la letra que más se repite,
    </Texto>
    <Texto x={540} y={680} size={50} color={C.verde} ancla="centro">
      el código más corto
    </Texto>
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      <Texto x={78} y={820} size={36} color={C.gris}>
        banana sin comprimir
      </Texto>
      <Texto x={1002} y={820} size={40} tipo="dato" color={C.gris} ancla="der">
        48 bits
      </Texto>
      <Medidor x={78} y={848} w={924} valor={1} n={48} h={40} color={C.gris} at={-1} />
      <Texto x={78} y={950} size={36} color={C.verde}>
        con Huffman
      </Texto>
      <Texto x={1002} y={950} size={40} tipo="dato" color={C.verde} ancla="der">
        9 bits
      </Texto>
      <Medidor x={78} y={978} w={924} valor={9 / 48} n={48} h={40} color={C.verde} at={-1} />
    </div>
    <Texto x={540} y={1110} size={46} tipo="dato" ancla="centro">
      <span style={{ color: C.violeta }}>A=0</span>
      {"   "}
      <span style={{ color: C.naranja }}>B=10</span>
      {"   "}
      <span style={{ color: C.cian }}>N=11</span>
    </Texto>
    <Escribe y={1290} size={56} lineas={[[p("Sígueme", t_(516)), p("en", t_(517)), p("noticiasde.ia", t_(518), C.cian)]]} />
  </Capa>
);

// ---------- título de siempre ----------
const Titulo: React.FC = () => {
  const { t } = useT();
  const s = tramo(t, S2, 1, 0.72);
  const y = tramo(t, S2, 250, 205);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(0, ${y - 250}px) scale(${s})`, transformOrigin: "540px 250px" }}>
      <Escribe
        y={250}
        size={78}
        lineas={[
          [p("¿Cómo", -1), p("cabe", -1), p("1", t_(5), C.cian), p("GB", t_(6), C.cian)],
          [p("en", t_(8)), p("un", t_(9)), p("ZIP", t_(10), C.violeta), p("de", t_(11)), p("400", t_(12), C.violeta), p("MB?", t_(12) + 0.3, C.violeta)],
        ]}
      />
    </div>
  );
};

export const ZipReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Titulo />
      <Pregunta />
      <Fichas />
      <OchoBits />
      <Codigos />
      <TituloHuffman />
      <Arbol />
      <Leer />
      <ZipPorDentro />
      <Prefijo />
      <Resumen />
      <Marca />
      <Audio src={staticFile("mix/zip.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta torcida + pregunta a rotulador + el árbol de Huffman con sus códigos
export const ZipPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  const hoja = (c: [number, number], l: string, n: number) => (
    <>
      <div style={{ position: "absolute", left: c[0] - 80, top: c[1] - 56, width: 160, height: 112, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `4px solid ${COL[l]}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <span style={{ fontFamily: HAND, fontSize: 70, lineHeight: 1, color: COL[l] }}>{l.toUpperCase()}</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.gris }}>{n}</span>
      </div>
      <div style={{ position: "absolute", left: c[0], top: c[1] + 100, transform: "translate(-50%, -50%)", fontFamily: MONO, fontWeight: 700, fontSize: 60, color: COL[l] }}>{CODE[l]}</div>
    </>
  );
  const nodo = (c: [number, number], n: number) => (
    <div style={{ position: "absolute", left: c[0] - 50, top: c[1] - 50, width: 100, height: 100, boxSizing: "border-box", borderRadius: "50%", background: C.caja, border: `3px solid ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 48, color: C.blanco }}>{n}</div>
  );
  const r: [number, number] = [540, 900];
  const n3: [number, number] = [780, 1090];
  const a: [number, number] = [300, 1090];
  const b: [number, number] = [650, 1290];
  const n: [number, number] = [910, 1290];
  return (
    <Fondo>
      <EtiquetaPapel y={250}>cómo comprime un ZIP</EtiquetaPapel>
      <Escribe y={410} size={104} lineas={[[...fijo("¿Dónde"), ...fijo("van")]]} />
      <Escribe y={540} size={104} lineas={[[...fijo("los"), ...fijo("600 MB?", C.violeta)]]} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[
          [r, a],
          [r, n3],
          [n3, b],
          [n3, n],
        ].map(([p1, p2], i) => (
          <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1] - 56} stroke={C.flecha} strokeWidth={6} strokeLinecap="round" />
        ))}
      </svg>
      {nodo(r, 6)}
      {nodo(n3, 3)}
      {hoja(a, "a", 3)}
      {hoja(b, "b", 1)}
      {hoja(n, "n", 2)}
    </Fondo>
  );
};
