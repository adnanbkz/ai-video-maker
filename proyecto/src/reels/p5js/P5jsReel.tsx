// Reel 2026-12-24 "Este fondo no lo ha pintado nadie" (p5.js, arte con 10 líneas). Estilo kodekloud.
// Todo el arte es salida REAL de p5.js 2.4 (Chromium sin pantalla) con el mismo código que se enseña:
// public/p5js/<variante>/NNNN.jpg, una imagen cada 2 llamadas a draw() (color2: cada 6).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Timing, clamp01, ease, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, MONO, Marca, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, deVoz, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const W = timing.words;
export const DURATION = timing.duration;
const T = (i: number) => W[i].start; // por índice de palabra de la transcripción

// El código que se ejecuta de verdad (variante "color"): 10 líneas
const CODIGO = [
  "let p = [];",
  "function setup() {",
  "  createCanvas(1080, 1080); background(0);",
  "  colorMode(HSB);",
  "  for (let i = 0; i < 5000; i++)",
  "    p.push(createVector(random(1080), random(1080)));",
  "}",
  "function draw() { for (let q of p) {",
  "  let a = noise(q.x / 300, q.y / 300) * 4 * PI;",
  "  stroke(a*60%360,90,99,.1); point(q.add(cos(a),sin(a))) }}",
];

// ---------- arte de p5.js ----------
const N = { rand: 90, white: 150, color: 200, color2: 60, dots: 1 } as const;
type Var = keyof typeof N;
const src = (v: Var, i: number) => staticFile(`p5js/${v}/${String(i).padStart(4, "0")}.jpg`);
// Qué imagen toca en cada momento: [variante, fotograma] (secuencias que avanzan con la voz)
const arte = (t: number): [Var, number] => {
  const seq = (v: Var, t0: number, t1: number, a = 1, b = N[v] - 1): [Var, number] => [v, Math.round(a + (b - a) * clamp01((t - t0) / (t1 - t0)))];
  if (t < T(41)) return ["color", 199];
    if (t < T(67)) return ["dots", 0];
  if (t < T(76)) return seq("rand", T(67) + 0.1, T(73), 8);
  if (t < T(100)) return ["dots", 0];
  if (t < T(109)) return seq("white", T(100), T(109) - 0.1, 10);
  if (t < T(110)) return ["white", 149];
  if (t < T(121)) return seq("color", T(110), T(120) + 0.2, 10);
  if (t < T(134)) return ["color", 199];
  if (t < T(137)) return seq("color2", T(134), T(136) + 0.3, 4);
  return ["color", 199];
};

const Arte: React.FC<{ x: number; y: number; s: number; op: number; borde?: string }> = ({ x, y, s, op, borde }) => {
  const { t } = useT();
  const [v, i] = arte(t);
  // Al arrancar una secuencia, la imagen anterior se funde encima (los primeros trazos aún son muy tenues)
  const capas: [number, Var, number][] = [
    [T(67) + 0.1, "dots", 0],
    [T(100), "dots", 0],
    [T(110), "white", 149],
    [T(134), "color", 199],
  ];
  const capa = capas.find(([t0]) => t >= t0 - 0.3 && t < t0 + 0.9);
  const opCapa = capa ? 1 - ease(t, capa[0] + 0.1, 0.8) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: s, height: s, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `${borde ? 4 : 2}px solid ${borde ?? C.linea}`, padding: 12, opacity: op }}>
      <Img src={src(v, i)} style={{ width: "100%", height: "100%", borderRadius: 12, display: "block" }} />
      {capa ? <Img src={src(capa[1], capa[2])} style={{ position: "absolute", left: 12, top: 12, width: s - 24, height: s - 24, borderRadius: 12, opacity: opCapa }} /> : null}
    </div>
  );
};

// ---------- código ----------
const Bloque: React.FC<{ x: number; y: number; w: number; size: number; lh: number; at: number; out?: number; paso?: number; url?: boolean; escribe?: number }> = ({ x, y, w, size, lh, at, out, paso = 0.09, url = true, escribe }) => {
  const { t } = useT();
  const head = url ? 78 : 0;
  return (
    <Tarjeta x={x} y={y} w={w} h={head + CODIGO.length * lh + 44} at={at} out={out}>
      {url ? (
        <div style={{ position: "absolute", left: 26, right: 26, top: 22, height: 40, display: "flex", alignItems: "center", gap: 12 }}>
          {[C.rojo, C.ambar, C.verde].map((c) => (
            <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c, opacity: 0.8 }} />
          ))}
          <div style={{ marginLeft: 18, flex: 1, height: 40, borderRadius: 10, background: C.hueco, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gris }}>editor.p5js.org</div>
        </div>
      ) : null}
      {CODIGO.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 26, top: head + 22 + i * lh, height: lh, lineHeight: `${lh}px`, whiteSpace: "pre", fontFamily: MONO, fontWeight: 700, fontSize: size, color: l.includes("noise") ? C.cian : C.blanco, opacity: ease(t, (escribe ?? at + 0.2) + i * paso, 0.15) }}>
          {l}
        </div>
      ))}
    </Tarjeta>
  );
};

// Una sola línea de código, la que importa ahora
type Linea = { at: number; out: number; partes: { s: string; color?: string; desde?: number }[] };
const LineaCodigo: React.FC<Linea> = ({ at, out, partes }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: 54, top: 1380, width: 972, height: 96, boxSizing: "border-box", borderRadius: 18, background: C.caja, border: `2px solid ${C.linea}`, display: "flex", alignItems: "center", padding: "0 26px", whiteSpace: "pre", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.blanco, opacity: vis(t, at, out) }}>
      {partes.map((p, i) => (
        <span key={i} style={{ color: p.color ?? C.blanco, opacity: p.desde === undefined ? 1 : ease(t, p.desde, 0.2) }}>
          {p.s}
        </span>
      ))}
    </div>
  );
};

// Dos puntos cercanos con casi la misma dirección (sobre el arte, coordenadas del lienzo)
const Vecinos: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const { t } = useT();
  const k = ease(t, at + 0.35, 0.4);
  const flecha = (x: number, y: number, ang: number, c: string) => {
    const L = 120 * k;
    const ex = x + Math.cos(ang) * L;
    const ey = y + Math.sin(ang) * L;
    const deg = (ang * 180) / Math.PI;
    return (
      <g>
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={c} strokeWidth={5} strokeLinecap="round" />
        <path d="M-16 -10 L0 0 L-16 10" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${ex} ${ey}) rotate(${deg})`} opacity={k} />
        <circle cx={x} cy={y} r={13} fill="#fff" />
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) }}>
      {flecha(460, 880, -0.5, C.cian)}
      {flecha(560, 930, -0.38, C.cian)}
    </svg>
  );
};

const fijo = (s: string, at: number, color?: string): Palabra[] => s.split(" ").map((w) => ({ w, at, color }));

export const P5jsReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // La tarjeta del arte: grande en el gancho, desaparece mientras se enseña el editor, vuelve y acaba en el resumen
  const S3 = T(41);
  const FIN = T(137);
  const ax = t < S3 ? 90 : tramo(t, FIN, 140, 240);
  const ay = t < S3 ? 540 : tramo(t, FIN, 470, 860);
  const as = t < S3 ? 900 : tramo(t, FIN, 800, 600);
  const aop = t < S3 ? 1 - ease(t, T(21) + 0.1, 0.2) : ease(t, S3, 0.2);
  const bordeArte = t > T(70) && t < T(76) ? C.rojo : t > T(104) && t < T(109) ? C.verde : undefined;
  const fade = 1 - ease(t, T(154) + 0.6 + W[154].end - W[154].start, 0.5);

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Fondo>
        <Audio src={staticFile("mix/p5js-arte.wav")} />
        <Marca />

        {/* 1. Gancho: el arte ya está en el fotograma 0 */}
        <Escribe y={250} size={70} out={T(14) - 0.15} lineas={[deVoz(W, 0, 3).map((p, i) => (i === 0 ? { ...p, at: 0 } : p)), deVoz(W, 4, 6, (w) => (w.startsWith("nadie") ? C.ambar : undefined))]} />
        <Escribe y={250} size={70} out={T(21)} lineas={[deVoz(W, 14, 17), deVoz(W, 18, 20, (w) => (w.startsWith("poco") ? C.ambar : undefined))]} />
        <Texto x={540} y={1505} ancla="centro" tipo="dato" size={56} color={C.ambar} at={T(10)} out={T(21)}>
          10 líneas de código
        </Texto>
        <Seleccion x={90} y={540} w={900} h={900} at={T(14) + 0.3} out={T(21)} r={26} />

        {/* 2. p5.js en el navegador */}
        <Texto x={540} y={330} ancla="centro" size={110} color={C.rosa} at={T(22)} out={S3 - 0.1}>
          p5.js
        </Texto>
        <Texto x={540} y={445} ancla="centro" tipo="dato" size={40} color={C.gris} at={T(27)} out={S3 - 0.1}>
          librería de JavaScript
        </Texto>
        <Bloque x={54} y={560} w={972} size={28} lh={54} at={T(27)} out={S3 - 0.1} paso={0.1} escribe={T(37)} />
        <Seleccion x={54} y={560} w={972} h={78 + 10 * 54 + 44} at={T(37)} out={S3 - 0.1} color={C.cian} r={26} />

        {/* 3–7. El mismo cuadro de arte evoluciona */}
        {t >= S3 ? <Arte x={ax} y={ay} s={as} op={aop} borde={bordeArte} /> : <Arte x={90} y={540} s={900} op={aop} />}

        {/* 3. Ana y sus 5.000 puntos */}
        <Persona x={150} y={250} size={96} nombre="Ana" at={T(43)} out={T(56) - 0.1} />
        <Texto x={260} y={330} size={64} at={T(44)} out={T(56) - 0.1}>
          suelta
        </Texto>
        <Texto x={500} y={330} size={64} tipo="dato" color={C.ambar} at={T(45)} out={T(56) - 0.1}>
          5.000 puntos
        </Texto>
        <LineaCodigo at={T(45)} out={T(56) - 0.1} partes={[{ s: "p.push(createVector(random(1080), random(1080)));" }]} />

        {/* 4. Lo fácil: al azar → ruido */}
        <Escribe y={270} size={68} out={T(76) - 0.1} lineas={[[{ w: "Lo", at: T(56) }, { w: "fácil:", at: T(57) }, { w: "al", at: T(65) }, { w: "azar", at: T(66), color: C.ambar }]]} />
        <Escribe y={365} size={62} out={T(76) - 0.1} lineas={[[{ w: "=", at: T(70), color: C.rojo }, { w: "ruido", at: T(70), color: C.rojo }]]} />
        <LineaCodigo at={T(59)} out={T(76) - 0.1} partes={[{ s: "let a = " }, { s: "random(TAU)", color: C.ambar }, { s: ";" }]} />
        <Seleccion x={54} y={1380} w={972} h={96} at={T(59)} out={T(70)} />
        <Sello x={880} y={530} tipo="mal" size={72} at={T(70)} out={T(76) - 0.1} />

        {/* 5. El truco: noise */}
        <Escribe y={270} size={68} out={T(109) - 0.1} lineas={[[{ w: "El", at: T(76) }, { w: "truco:", at: T(77) }, { w: "noise", at: T(80), color: C.cian }]]} />
        <Escribe y={365} size={58} out={T(104) - 0.15} lineas={[[{ w: "azar", at: T(85) }, { w: "suave", at: T(87), color: C.cian }]]} />
        <Escribe y={365} size={58} out={T(109) - 0.1} lineas={[[{ w: "=", at: T(104), color: C.verde }, { w: "fluyen", at: T(104), color: C.verde }, { w: "juntos", at: T(105), color: C.verde }]]} />
        <LineaCodigo at={T(80)} out={T(109) - 0.1} partes={[{ s: "let a = " }, { s: "noise(q.x / 300, q.y / 300)", color: C.cian }, { s: " * 4 * PI;" }]} />
        <Seleccion x={54} y={1380} w={972} h={96} at={T(80)} out={T(88)} color={C.cian} />
        <Vecinos at={T(88)} out={T(100)} />
        <Texto x={540} y={1300} ancla="centro" size={40} color={C.cian} at={T(92)} out={T(100)}>
          cerca = casi la misma dirección
        </Texto>
        <Sello x={880} y={530} tipo="ok" size={72} at={T(104)} out={T(109) - 0.1} />

        {/* 6. Color según la dirección */}
        <Persona x={150} y={250} size={96} nombre="Ana" at={T(109)} out={T(121) - 0.1} />
        <Escribe y={300} x={260} w={780} align="left" size={62} out={T(121) - 0.1} lineas={[[{ w: "color", at: T(110), color: C.rosa }, { w: "=", at: T(113) }, { w: "dirección", at: T(114) }]]} />
        <LineaCodigo at={T(110)} out={T(121) - 0.1} partes={[{ s: "stroke(" }, { s: "a*60%360", color: C.rosa }, { s: ",90,99,.1); point(q...)" }]} />
        <Seleccion x={54} y={1380} w={972} h={96} at={T(110)} out={T(118)} color={C.rosa} />

        {/* 7. El pero: un número lo cambia todo */}
        <Escribe y={270} size={64} out={FIN - 0.1} lineas={[[{ w: "Eso", at: T(121) }, { w: "sí:", at: T(122) }]]} />
        <Escribe y={360} size={58} out={FIN - 0.1} lineas={[fijo("no sale a la primera", T(125), C.ambar)]} />
        <LineaCodigo
          at={T(129)}
          out={FIN - 0.1}
          partes={[
            { s: "let a = noise(q.x / " },
            { s: t < T(131) ? "300" : "120", color: C.ambar },
            { s: ", q.y / " },
            { s: t < T(131) ? "300" : "120", color: C.ambar },
            { s: ") * 4 * PI;" },
          ]}
        />
        <Seleccion x={54} y={1380} w={972} h={96} at={T(129)} out={FIN - 0.1} />

        {/* 8. Resumen: 10 líneas → este cuadro */}
        <Bloque x={54} y={200} w={972} size={28} lh={46} at={FIN} paso={0} url />
        <Escribe y={1480} size={60} lineas={[[{ w: "Guárdatelo", at: T(137) }, { w: "y", at: T(138) }, { w: "pruébalo", at: T(139), color: C.rosa }]]} />
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: HAND, opacity: 0 }}>.</div>
      </Fondo>
    </AbsoluteFill>
  );
};

// Portada: etiqueta de papel + pregunta + el arte real
export const P5jsPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.blanco, color: "#111", fontFamily: HAND, fontSize: 58, lineHeight: 1, padding: "20px 34px", borderRadius: 8, transform: "rotate(-2.5deg)" }}>Arte con código</div>
      </div>
      <Escribe y={300} size={96} lineas={[fijo("Esto lo han", -5), fijo("hecho 10 líneas", -5, C.ambar)]} />
      <div style={{ position: "absolute", left: 90, top: 560, width: 900, height: 900, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `2px solid ${C.linea}`, padding: 12 }}>
        <Img src={src("color", 199)} style={{ width: "100%", height: "100%", borderRadius: 12 }} />
      </div>
      <Texto x={540} y={1520} ancla="centro" size={110} color={C.rosa}>
        p5.js
      </Texto>
    </Fondo>
  );
};
