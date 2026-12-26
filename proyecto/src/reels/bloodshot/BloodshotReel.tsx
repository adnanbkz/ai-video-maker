// Reel 2026-12-26 "¿Cómo cabe una película en 5 MB?" (Bloodshot, el estudio de cine por código del equipo de OpenCode).
// Estilo kodekloud. Todo se ancla a la voz con T(i) = inicio de la palabra i de timing.json.
// Logos reales (repo anomalyco/bloodshot y anomalyco/opencode) y captura real de la página del repo (26-12-2026).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Timing, ease, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Icono, MONO, Marca, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, deVoz, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const W = timing.words;
const T = (i: number) => W[i].start;
const FIN_VOZ = W[W.length - 1].end;
export const DURATION = FIN_VOZ + 1.0;

const fijo = (s: string, at: number, color?: string): Palabra[] => s.split(" ").map((w) => ({ w, at, color }));
const pal = (pares: [string, number, string?][]): Palabra[] => pares.map(([w, at, color]) => ({ w, at, color }));

// ---------- el archivo de la película ----------
// Gancho: tira de película → se tacha ("no es un vídeo") → se vuelve código ("es un programa")
const Archivo: React.FC<{ x: number; y: number; w: number; h: number; at: number; out: number; modo: "pelicula" | "programa"; peso?: number; borde?: string; etiqueta: string }> = ({ x, y, w, h, at, out, modo, peso, borde, etiqueta }) => {
  const { t } = useT();
  const dobla = Math.min(w, h) * 0.2;
  const interiorTop = h * 0.05;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: vis(t, at, out) }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M2 2 H${w - dobla} L${w - 2} ${dobla} V${h - 2} H2 Z`} fill={C.caja} stroke={borde ?? C.linea} strokeWidth={borde ? 4 : 2} strokeLinejoin="round" />
        <path d={`M${w - dobla} 2 V${dobla} H${w - 2}`} fill="none" stroke={borde ?? C.linea} strokeWidth={borde ? 4 : 2} strokeLinejoin="round" />
      </svg>
      {modo === "pelicula" ? <TiraPelicula x={w * 0.14} y={interiorTop + h * 0.1} w={w * 0.72} h={h * 0.48} /> : <LineasCodigo x={w * 0.12} y={interiorTop + h * 0.08} w={w * 0.76} h={h * 0.5} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.7, textAlign: "center", fontFamily: HAND, fontSize: Math.round(w * 0.085), color: C.blanco, lineHeight: 1 }}>{etiqueta}</div>
      {peso !== undefined ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.81, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: Math.round(w * 0.13), color: C.ambar, opacity: ease(t, peso - 0.03, 0.2), lineHeight: 1 }}>5 MB</div>
      ) : null}
    </div>
  );
};

const TiraPelicula: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const agujeros = 6;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y }}>
      <rect x={1} y={1} width={w - 2} height={h - 2} rx={10} fill={C.hueco} stroke={C.gris} strokeWidth={2} />
      {Array.from({ length: agujeros }, (_, i) => (
        <g key={i}>
          <rect x={(w / agujeros) * i + w / agujeros / 2 - 9} y={10} width={18} height={14} rx={3} fill={C.gris} />
          <rect x={(w / agujeros) * i + w / agujeros / 2 - 9} y={h - 24} width={18} height={14} rx={3} fill={C.gris} />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={14 + i * ((w - 28) / 3)} y={36} width={(w - 28) / 3 - 10} height={h - 72} rx={6} fill="none" stroke={C.blanco} strokeWidth={2} />
      ))}
    </svg>
  );
};

const LineasCodigo: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const largos = [0.7, 0.45, 0.85, 0.6, 0.35, 0.75, 0.5];
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y }}>
      <rect x={1} y={1} width={w - 2} height={h - 2} rx={10} fill={C.hueco} stroke={C.cian} strokeWidth={2} />
      {largos.map((l, i) => (
        <rect key={i} x={18 + (i % 3 === 1 ? 26 : 0)} y={22 + i * ((h - 40) / largos.length)} width={(w - 50) * l} height={10} rx={5} fill={i % 2 ? C.cian : C.blanco} opacity={0.85} />
      ))}
    </svg>
  );
};

// ---------- código real de Bloodshot (README, ejemplo Celadon) ----------
const BLOOD = ["let clay = bloodshot.Material3D {", "  albedo: v(0.219, 0.415, 0.36),", "  roughness: 0.4, base_ior: 1.46", "}", "s.instance(table.bowl, bloodshot.Transform3D {}, clay)"];
const Codigo: React.FC<{ x: number; y: number; w: number; size: number; lh: number; at: number; out: number }> = ({ x, y, w, size, lh, at, out }) => {
  const { t } = useT();
  return (
    <Tarjeta x={x} y={y} w={w} h={68 + BLOOD.length * lh + 24} at={at} out={out}>
      <div style={{ position: "absolute", left: 26, top: 18, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gris }}>celadon.blood</div>
      {BLOOD.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 26, top: 64 + i * lh, height: lh, lineHeight: `${lh}px`, whiteSpace: "pre", fontFamily: MONO, fontWeight: 700, fontSize: size, color: l.includes("bloodshot.") ? C.cian : C.blanco, opacity: ease(t, at + 0.15 + i * 0.12, 0.15) }}>
          {l}
        </div>
      ))}
    </Tarjeta>
  );
};

// ---------- la rejilla de 720 fotogramas (30 filas = segundos, 24 columnas = fotogramas) ----------
const COLS = 24;
const FILAS = 30;
const GX = 120;
const GY = 680;
const CW = 35;
const CH = 20;
const azar = (i: number) => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const Rejilla: React.FC<{ aparece: number; secuencial: number; reparte: number; todas: number; out: number }> = ({ aparece, secuencial, reparte, todas, out }) => {
  const { t } = useT();
  const hechas = t >= secuencial ? Math.floor((t - secuencial) * 5) : 0;
  const verde = ease(t, todas, 0.2);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, aparece, out) }}>
      {Array.from({ length: COLS * FILAS }, (_, i) => {
        const r = Math.floor(i / COLS);
        const c = i % COLS;
        const op = ease(t, aparece + r * 0.02, 0.15);
        const asignada = t >= reparte + azar(i) * 1.4;
        let fill: string = C.caja2;
        if (i < hechas && t < reparte + 1.6) fill = C.blanco;
        if (asignada) fill = C.violeta;
        return (
          <g key={i} opacity={op}>
            <rect x={GX + c * CW} y={GY + r * CH} width={CW - 4} height={CH - 4} rx={3} fill={fill} />
            {verde > 0 ? <rect x={GX + c * CW} y={GY + r * CH} width={CW - 4} height={CH - 4} rx={3} fill={C.verde} opacity={verde} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

const Contador: React.FC<{ desde: number; at: number; out: number; rojo: number }> = ({ desde, at, out, rojo }) => {
  const { t } = useT();
  const n = Math.max(0, Math.min(720, Math.floor((t - desde) * 5)));
  const enRojo = t >= rojo;
  return (
    <Tarjeta x={120} y={1340} w={840} h={110} at={at} out={out} borde={enRojo ? C.rojo : undefined}>
      <div style={{ position: "absolute", left: 28, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 18, fontFamily: HAND, fontSize: 40, color: C.blanco }}>
        <Icono n="servidor" size={50} />1 ordenador
      </div>
      <div style={{ position: "absolute", right: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 46, color: enRojo ? C.rojo : C.blanco }}>{n} / 720</div>
    </Tarjeta>
  );
};

// Tres fotogramas encadenados que se sueltan ("sin mirar el anterior")
const Cadena: React.FC<{ at: number; suelta: number; out: number }> = ({ at, suelta, out }) => {
  const { t } = useT();
  const sep = tramo(t, suelta, 0, 60);
  const xs = [150 - sep, 420, 690 + sep];
  return (
    <>
      {xs.map((x, i) => (
        <Tarjeta key={i} x={x} y={1340} w={240} h={120} at={at + i * 0.12} out={out}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.blanco }}>{["f411", "f412", "f413"][i]}</div>
        </Tarjeta>
      ))}
      <Flecha de={[390 - sep * 0.2, 1400]} a={[416, 1400]} at={at + 0.3} out={suelta} />
      <Flecha de={[660, 1400]} a={[686 + sep * 0.2, 1400]} at={at + 0.4} out={suelta} />
    </>
  );
};

// Captura real del repo, entera
const GH_W = 940;
const GH_H = (GH_W * 1280) / 2000;
const Captura: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: 70, top: 560, width: GH_W + 24, height: GH_H + 24, boxSizing: "border-box", padding: 12, borderRadius: 22, background: C.caja, border: `2px solid ${C.linea}`, opacity: vis(t, at, out) }}>
      <Img src={staticFile("bloodshot/github.png")} style={{ width: GH_W, height: GH_H, borderRadius: 12, display: "block" }} />
    </div>
  );
};

// Resumen: el archivo de 5 MB repartido en máquinas, todo en verde
const Resumen: React.FC<{ at: number; maquinas: number; texto: number }> = ({ at, maquinas, texto }) => {
  const xs = [120, 420, 720];
  return (
    <>
      <Archivo x={410} y={540} w={260} h={300} at={at} out={1e9} modo="programa" peso={at} etiqueta="película" />
      {xs.map((x, i) => (
        <React.Fragment key={i}>
          <Flecha de={[540, 860]} a={[x + 120, 1020]} at={maquinas + i * 0.1} />
          <Tarjeta x={x} y={1030} w={240} h={170} at={maquinas + 0.2 + i * 0.12} borde={C.verde}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 26, display: "flex", justifyContent: "center" }}>
              <Icono n="servidor" size={60} color={C.verde} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 104, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco }}>{["f1", "f2", "f720"][i]}</div>
          </Tarjeta>
        </React.Fragment>
      ))}
      <Texto x={540} y={1268} ancla="centro" tipo="dato" size={44} color={C.verde} at={texto}>
        720 máquinas a la vez
      </Texto>
    </>
  );
};

export const BloodshotReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Escenas
  const S_BS = T(22); // Bloodshot
  const S_RASGOS = T(44); // lo que hace
  const S_COMPILA = T(59); // todo en un archivo
  const S_RENDER = T(72); // pero lo potente…
  const S_ANA = T(78);
  const S_NORMAL = T(95);
  const S_SOLO = T(108);
  const S_REPARTE = T(119);
  const S_PERO = T(138);
  const S_MIT = T(158);
  const S_FIN = T(165);
  const fade = 1 - ease(t, FIN_VOZ + 0.45, 0.5);

  // El archivo del gancho: grande y centrado; se tacha en "vídeo" y se vuelve programa en "programa"
  const modo = t < T(18) ? "pelicula" : "programa";

  // Logo de Bloodshot: grande al presentarlo, sube y se encoge cuando llega la lista
  const lw = tramo(t, S_RASGOS, 600, 420);
  const ly = tramo(t, S_RASGOS, 300, 230);

  const rasgos: [string, string, number][] = [
    ["3D", "modelado", T(46)],
    ["fuego y humo", "simulación", T(49)],
    ["personajes", "animación", T(52)],
    ["edición", "montaje", T(54)],
    ["sonido", "mezcla", T(56)],
  ];
  const apagaRasgos = ease(t, S_COMPILA, 0.4);

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Fondo>
        <Audio src={staticFile("mix/bloodshot-opencode.wav")} />
        <Marca />

        {/* 1. Gancho: la pregunta y el archivo ya están en el fotograma 0 */}
        <Escribe
          y={250}
          size={72}
          out={S_BS - 0.15}
          lineas={[deVoz(W, 0, 3).map((p, i) => (i === 0 ? { ...p, at: 0 } : p)), pal([["entera", T(4)], ["en", T(5)], ["5", T(9), C.ambar], ["MB?", T(9), C.ambar]])]}
        />
        <Archivo x={300} y={560} w={480} h={620} at={-1} out={S_BS - 0.15} modo={modo} peso={T(9)} borde={t >= T(18) && t < S_BS ? C.cian : undefined} etiqueta={modo === "pelicula" ? "película" : "programa"} />
        <Sello x={760} y={600} tipo="mal" size={84} at={T(15)} out={T(18)} />
        <Escribe y={1300} size={58} out={S_BS - 0.15} lineas={[pal([["no", T(12)], ["es", T(13)], ["un", T(14)], ["vídeo:", T(15), C.rojo]]), pal([["es", T(16)], ["un", T(17)], ["programa", T(18), C.cian]])]} />

        {/* 2. Bloodshot, del equipo de OpenCode */}
        <Img src={staticFile("bloodshot/bloodshot-logo.svg")} style={{ position: "absolute", left: 540 - lw / 2, top: ly - (lw * 699) / 2018 / 2, width: lw, opacity: vis(t, S_BS - 0.1, S_RENDER - 0.15) }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: vis(t, T(29), S_RASGOS - 0.1) }}>
          <span style={{ fontFamily: HAND, fontSize: 42, color: C.gris }}>del equipo de</span>
          <Img src={staticFile("bloodshot/opencode-logo.svg")} style={{ width: 300, opacity: ease(t, T(32) - 0.05, 0.2) }} />
        </div>
        <Texto x={540} y={620} ancla="centro" size={52} at={T(36)} out={S_RASGOS - 0.1}>
          un estudio de cine
        </Texto>
        <Codigo x={60} y={720} w={960} size={30} lh={50} at={T(41)} out={S_RASGOS - 0.1} />
        <Seleccion x={60} y={720} w={960} h={68 + 5 * 50 + 24} at={T(41) + 0.1} out={S_RASGOS - 0.1} color={C.cian} r={26} />

        {/* 3. Lo que hace, todo con código */}
        <Texto x={540} y={420} ancla="centro" size={50} color={C.cian} at={S_RASGOS} out={S_RENDER - 0.15}>
          todo con código
        </Texto>
        {rasgos.map(([izq, der, at], i) => (
          <React.Fragment key={izq}>
            <Fila
              x={120}
              y={540 + i * 116}
              w={840}
              h={92}
              at={at}
              out={S_COMPILA + 0.9}
              apagada={apagaRasgos}
              izq={<span style={{ fontFamily: HAND, fontWeight: 400, fontSize: 42 }}>{izq}</span>}
              der={der}
            />
            <Seleccion x={120} y={540 + i * 116} w={840} h={92} at={at} out={i < rasgos.length - 1 ? rasgos[i + 1][2] - 0.1 : S_COMPILA} />
          </React.Fragment>
        ))}

        {/* 4. Todo en un solo archivo (vuelve el archivo del gancho) */}
        <Escribe y={560} size={60} out={S_RENDER - 0.15} lineas={[pal([["todo", T(65)], ["en", T(68)], ["un", T(69)], ["único", T(70), C.cian], ["archivo", T(71), C.cian]])]} />
        <Archivo x={390} y={720} w={300} h={380} at={T(65)} out={S_RENDER - 0.15} modo="programa" peso={T(70) + 0.2} etiqueta="película" />
        <Seleccion x={390} y={720} w={300} h={380} at={T(71)} out={S_RENDER - 0.15} r={22} />
        <Texto x={540} y={1180} ancla="centro" tipo="dato" size={38} color={C.gris} at={T(71) + 0.3} out={S_RENDER - 0.15}>
          sin instalar nada más
        </Texto>

        {/* 5. Renderizar: 720 imágenes */}
        <Escribe y={250} size={70} out={S_MIT - 0.15} lineas={[pal([["Pero", T(72)], ["lo", T(73)], ["potente:", T(74)]]), pal([["renderizar", T(77), C.cian]])]} />
        <Persona x={170} y={470} size={96} nombre="Ana" at={T(80)} out={S_PERO - 0.15} />
        <div style={{ position: "absolute", left: 270, top: 500, display: "flex", gap: 18, alignItems: "baseline", fontFamily: MONO, fontWeight: 700, fontSize: 50, color: C.blanco, opacity: vis(t, T(85), S_PERO - 0.15) }}>
          <span>30 s</span>
          <span style={{ opacity: ease(t, T(87), 0.2) }}>× 24</span>
          <span style={{ opacity: ease(t, T(92), 0.2), color: C.ambar }}>= 720</span>
        </div>
        <Rejilla aparece={T(92)} secuencial={T(98)} reparte={T(123)} todas={T(134)} out={S_MIT - 0.15} />
        <Texto x={540} y={1300} ancla="centro" size={44} color={C.ambar} at={T(94)} out={S_NORMAL - 0.1}>
          720 imágenes
        </Texto>

        {/* 6. Lo normal: una detrás de otra */}
        <Contador desde={T(98)} at={T(96)} out={S_SOLO - 0.1} rojo={T(107)} />
        <Seleccion x={120} y={1340} w={840} h={110} at={T(105)} out={T(107)} r={22} />
        <Sello x={960} y={1340} tipo="mal" size={64} at={T(107)} out={S_SOLO - 0.1} />

        {/* 7. Cada fotograma se calcula solo */}
        <Cadena at={T(110)} suelta={T(115)} out={S_REPARTE - 0.1} />
        <Texto x={540} y={1500} ancla="centro" size={40} color={C.cian} at={T(116)} out={S_REPARTE - 0.1}>
          ninguno espera al anterior
        </Texto>

        {/* 8. 720 máquinas, una imagen cada una, a la vez */}
        <Texto x={540} y={1360} ancla="centro" tipo="dato" size={60} color={C.violeta} at={T(125)} out={S_PERO - 0.15}>
          720 máquinas
        </Texto>
        <Texto x={540} y={1440} ancla="centro" size={40} color={C.gris} at={T(128)} out={T(132) - 0.05}>
          una imagen cada una
        </Texto>
        <Escribe y={1415} size={44} out={S_PERO - 0.15} lineas={[pal([["en", T(132), C.gris], ["teoría,", T(133), C.gris], ["a", T(135), C.verde], ["la", T(136), C.verde], ["vez", T(137), C.verde]])]} />

        {/* 9. El pero, en ámbar, sin borrar lo verde */}
        <Tarjeta x={90} y={1330} w={900} h={210} at={S_PERO} out={S_MIT - 0.15} borde={C.ambar}>
          <div style={{ position: "absolute", left: 30, top: 26, fontFamily: HAND, fontSize: 44, color: C.ambar }}>Eso sí</div>
          <div style={{ position: "absolute", right: 30, top: 22, fontFamily: MONO, fontWeight: 700, fontSize: 54, color: C.ambar, opacity: ease(t, T(144), 0.2) }}>v0.1</div>
          <div style={{ position: "absolute", left: 30, top: 100, fontFamily: HAND, fontSize: 40, color: C.blanco, opacity: ease(t, T(148), 0.2) }}>
            escrito en <span style={{ color: C.rosa }}>Blood</span>
          </div>
          <div style={{ position: "absolute", left: 30, top: 152, fontFamily: HAND, fontSize: 34, color: C.gris, opacity: ease(t, T(152), 0.2) }}>un lenguaje nuevo que todavía cambia</div>
        </Tarjeta>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1320, background: C.fondo, opacity: 0.5 * vis(t, S_PERO, S_MIT - 0.15), pointerEvents: "none" }} />

        {/* 10. Código abierto, MIT: la página real del repo */}
        <Escribe y={300} size={66} out={S_FIN - 0.15} lineas={[pal([["código", T(159)], ["abierto", T(161), C.cian]]), pal([["licencia", T(163)], ["MIT", T(164), C.cian]])]} />
        <Captura at={S_MIT} out={S_FIN - 0.15} />
        <Seleccion x={70 + 12 + (1500 * GH_W) / 2000} y={560 + 12 + (726 * GH_H) / 1280} w={(230 * GH_W) / 2000} h={(40 * GH_H) / 1280} at={T(164)} out={S_FIN - 0.15} color={C.cian} r={10} />

        {/* 11. Resumen y CTA */}
        <Escribe y={250} size={64} lineas={[fijo("Una película de", S_FIN), [{ w: "5 MB", at: S_FIN, color: C.ambar }, { w: "en", at: S_FIN }, { w: "720", at: S_FIN, color: C.verde }, { w: "máquinas", at: S_FIN, color: C.verde }]]} />
        <Resumen at={S_FIN + 0.1} maquinas={T(166)} texto={T(169)} />
        <Seleccion x={410} y={540} w={260} h={300} at={T(173)} out={T(178) - 0.1} r={22} />
        <Seleccion x={120} y={1030} w={840} h={170} at={T(178)} color={C.verde} r={22} />
        <Escribe y={1380} size={52} lineas={[pal([["Mándaselo", T(172)], ["a", T(172)], ["quien", T(172)], ["hace", T(172)], ["animación", T(172), C.rosa]])]} />
      </Fondo>
    </AbsoluteFill>
  );
};

// Portada: etiqueta de papel + pregunta + el esquema del vídeo
export const BloodshotPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.blanco, color: "#111", fontFamily: HAND, fontSize: 58, lineHeight: 1, padding: "20px 34px", borderRadius: 8, transform: "rotate(-2.5deg)" }}>Bloodshot</div>
      </div>
      <Escribe y={310} size={92} lineas={[fijo("Una película", -5), [{ w: "en", at: -5 }, { w: "5 MB", at: -5, color: C.ambar }]]} />
      <Archivo x={410} y={600} w={260} h={300} at={-5} out={1e9} modo="programa" peso={-5} etiqueta="película" />
      {[120, 420, 720].map((x, i) => (
        <React.Fragment key={i}>
          <Flecha de={[540, 920]} a={[x + 120, 1070]} at={-5} />
          <Tarjeta x={x} y={1080} w={240} h={170} at={-5} borde={C.verde}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 26, display: "flex", justifyContent: "center" }}>
              <Icono n="servidor" size={60} color={C.verde} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 104, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco }}>{["f1", "f2", "f720"][i]}</div>
          </Tarjeta>
        </React.Fragment>
      ))}
      <Texto x={540} y={1340} ancla="centro" tipo="dato" size={64} color={C.verde} at={-5}>
        720 máquinas a la vez
      </Texto>
    </Fondo>
  );
};
