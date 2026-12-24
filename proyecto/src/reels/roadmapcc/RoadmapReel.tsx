// Reel "El roadmap para aprender Claude Code estas navidades" (2026-12-24), estilo kodekloud. Fuente: Claude Academy
// (academy.claude.com/courses, leída el 24-dic) y la página de certificaciones de Anthropic. Voz IA (Emilio, calmada) a 1,1×.
// Un solo dibujo que crece: una carretera vertical con 3 paradas (cursos con insignia) + 1 de regalo (sin insignia).
// Escenas: 1 gancho + Claude Academy (captura real) · 2 las paradas · 3 insignias, regalo y total · 4 el pero (examen
// oficial) · 5 resumen: camino en verde + CTA.
// Colores: cian = cursos de Claude Code · violeta = insignia · ámbar = selección y el pero · verde = camino hecho.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "./timing.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Fondo, HAND, MONO, Marca, Palabra, Seleccion, Tarjeta, Texto, aRitmo, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;

const T = {
  claude: A("claude"),
  code: A("code"),
  estas: A("estas"),
  navidades: A("navidades"),
  roadmap: A("roadmap"),
  con: A("con"),
  certif: A("certificaciones"),
  gratis: A("gratis"),
  montado: A("montado"),
  anthropic: A("anthropic"),
  academy: A("academy"),
  uno: A("uno"),
  hora: A("hora"),
  basico: A("básico"),
  dos: A("dos"),
  action: A("action"),
  una: A("una"),
  hooks: A("hooks"),
  comandos: A("comandos"),
  tres: A("tres"),
  mcp: A("mcp"),
  conectas: A("conectas"),
  github: A("github"),
  slack: A("slack"),
  cada: A("cada"),
  test: A("test"),
  insignia: A("insignia"),
  compartir: A("compartir"),
  regalo: A("regalo"),
  cortos: A("cortos"),
  sin: A("sin"),
  agent: A("agent"),
  subagentes: A("subagentes"),
  cinco: A("cinco"),
  turron: A("turrón"),
  uvas: A("uvas"),
  vale: A("vale"),
  certif2: A("certificación"),
  oficial: A("oficial"),
  examen: A("examen"),
  n125: A("125|cientoveinticinco"),
  solo: A("solo"),
  empresas: A("empresas"),
  partner: A("partner"),
  cursos2: A("cursos", 1),
  abiertos: A("abiertos"),
  cualquiera: A("cualquiera"),
  si2: A("si", 1),
  amigo: A("amigo"),
  aprender2: A("aprender", 1),
  mandaselo: A("mándaselo"),
  sigueme: A("sígueme"),
};
const S_PERO = T.vale - 0.1;
const S_FIN = T.cursos2 - 0.1;
const END = DURATION;

const p = (w: string, at: number, color?: string): Palabra => ({ w, at, color });

// ---------- geometría del camino ----------
const RX = 150; // la carretera
const CX = 230; // tarjetas
const CW = 772;
const CH = 150;
const HEADER_Y = 548;
const PARADAS = [610, 780, 950];
const BONUS_Y = 1120;
const BONUS_H = 140;
const TOTAL_Y = 1318;

// medalla: la insignia de la Academy
const Medalla: React.FC<{ color?: string; size?: number; tachada?: boolean }> = ({ color = C.violeta, size = 50, tachada }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="9" r="6" />
    <path d="M8.5 13.8 7 22l5-3 5 3-1.5-8.2" />
    <path d="M12 6.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 8.6l2-.3z" fill={tachada ? "none" : color} strokeWidth={1.2} />
    {tachada ? <path d="M3 3l18 18" stroke={C.gris} strokeWidth={2} /> : null}
  </svg>
);

const Chip: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const { t } = useT();
  return (
    <span style={{ display: "inline-block", padding: "6px 14px", marginRight: 12, borderRadius: 10, background: C.fila, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.blanco, opacity: ease(t, at - 0.03, 0.2) }}>
      {children}
    </span>
  );
};

type Curso = { y: number; n: string; titulo: string; desc: string; horas: string; at: number; tHoras: number; tDesc: number; next: number };
const CURSOS: Curso[] = [
  { y: PARADAS[0], n: "1", titulo: "Claude Code 101", desc: "lo básico del día a día", horas: "1,5 h", at: T.uno, tHoras: T.hora, tDesc: T.basico, next: T.dos },
  { y: PARADAS[1], n: "2", titulo: "Claude Code in Action", desc: "hooks y tus comandos", horas: "1 h", at: T.dos, tHoras: T.una, tDesc: T.hooks, next: T.tres },
  { y: PARADAS[2], n: "3", titulo: "Intro a MCP", desc: "", horas: "1 h", at: T.tres, tHoras: T.mcp, tDesc: T.conectas, next: T.cada },
];

// nivel de mirada de cada parada: ahora / ya dicho / todas otra vez
const nivel = (t: number, c: Curso) => {
  if (t < c.next - 0.1) return 1;
  if (t < T.cada - 0.1) return 1 - 0.6 * ease(t, c.next - 0.1, 0.3);
  if (t < T.regalo - 0.1) return 0.4 + 0.6 * ease(t, T.cada - 0.1, 0.3);
  if (t < S_PERO) return 1 - 0.6 * ease(t, T.regalo - 0.1, 0.3);
  return 0.4;
};

// ---------- el camino entero (se encoge y sube cuando llega el pero) ----------
const Camino: React.FC = () => {
  const { t } = useT();
  const s = tramo(t, S_PERO, 1, 0.62);
  const oGrupo = t < S_PERO ? 1 : t < S_FIN ? 1 - 0.55 * ease(t, S_PERO, 0.3) : 0.45 + 0.55 * ease(t, S_FIN, 0.3);
  // mientras se ve la captura de la Academy, el camino se queda en segundo plano
  const oCaptura = t < T.montado - 0.1 ? 1 : t < T.uno - 0.15 ? 1 - 0.85 * ease(t, T.montado - 0.1, 0.25) : 0.15 + 0.85 * ease(t, T.uno - 0.15, 0.25);
  const verde = ease(t, T.abiertos - 0.1, 1.2); // el camino se pone verde de arriba abajo
  const y0 = PARADAS[0] + CH / 2;
  const y1 = BONUS_Y + BONUS_H / 2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: `540px ${HEADER_Y - 20}px`, opacity: oGrupo }}>
      <div style={{ position: "absolute", inset: 0, opacity: oCaptura }}>
        {/* cabecera: de dónde salen los cursos */}
        <div style={{ position: "absolute", left: 78, top: HEADER_Y - 30, display: "flex", alignItems: "center", gap: 14, opacity: vis(t, T.uno - 0.15), fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.gris }}>
          <Img src={staticFile("roadmapcc/claude_c.svg")} style={{ width: 38, height: 38 }} />
          academy.claude.com
        </div>
        {/* carretera: discontinua (por hacer) y verde (hecha) */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={RX} y1={y0} x2={RX} y2={y1} stroke={C.linea} strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" />
          <line x1={RX} y1={y0} x2={RX} y2={y0 + (y1 - y0) * verde} stroke={C.verde} strokeWidth={6} strokeLinecap="round" opacity={verde > 0 ? 1 : 0} />
        </svg>
        {CURSOS.map((c, i) => {
          const o = nivel(t, c);
          const on = t > c.at - 0.1;
          const hecho = verde * (y1 - y0) >= c.y + CH / 2 - y0 - 1 && verde > 0;
          return (
            <React.Fragment key={i}>
              {/* parada */}
              <div style={{ position: "absolute", left: RX - 34, top: c.y + CH / 2 - 34, width: 68, height: 68, borderRadius: 34, boxSizing: "border-box", border: `4px ${on ? "solid" : "dashed"} ${hecho ? C.verde : on ? C.cian : C.linea}`, background: hecho ? C.verde : on ? C.caja : C.fondo, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: hecho ? "#0A0A0A" : C.blanco, opacity: on ? Math.max(o, 0.6) : 0.7 }}>
                {on ? c.n : ""}
              </div>
              <Tarjeta x={CX} y={c.y} w={CW} h={CH} at={c.at - 0.08} apagada={(1 - o) / 0.7}>
                <div style={{ position: "absolute", left: 30, top: 22, fontFamily: HAND, fontSize: 46, lineHeight: 1, color: C.cian, whiteSpace: "nowrap" }}>{c.titulo}</div>
                <div style={{ position: "absolute", right: 30, top: 24, fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.blanco, opacity: ease(t, c.tHoras - 0.03, 0.2) }}>{c.horas}</div>
                <div style={{ position: "absolute", left: 30, top: 92, fontFamily: HAND, fontSize: 32, lineHeight: 1, color: C.gris, whiteSpace: "nowrap", opacity: ease(t, c.tDesc - 0.03, 0.2) }}>
                  {i === 2 ? (
                    <span style={{ position: "relative", top: -8 }}>
                      <Chip at={T.github}>GitHub</Chip>
                      <Chip at={T.slack}>Slack</Chip>
                      <span style={{ fontFamily: HAND, fontSize: 32, opacity: ease(t, T.slack + 0.3, 0.2) }}>lo que uses</span>
                    </span>
                  ) : (
                    c.desc
                  )}
                </div>
                {/* insignia: entra con "insignia", una tras otra */}
                <div style={{ position: "absolute", right: 30, bottom: 14, display: "flex", alignItems: "center", gap: 10, opacity: ease(t, T.insignia - 0.05 + i * 0.13, 0.2) }}>
                  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gris, opacity: ease(t, T.test - 0.05 + i * 0.1, 0.2) }}>test</span>
                  <Medalla />
                </div>
              </Tarjeta>
            </React.Fragment>
          );
        })}
        {/* de regalo: dos cursos cortos sin insignia (borde discontinuo gris = sin premio) */}
        <BonusCard />
        {/* total */}
        <div style={{ position: "absolute", left: CX, top: TOTAL_Y, width: CW, opacity: vis(t, T.cinco - 0.05) }}>
          <div style={{ position: "absolute", left: 0, top: 0, transform: "translateY(-50%)", fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.gris, whiteSpace: "nowrap" }}>
            total
          </div>
          <div style={{ position: "absolute", left: 0, top: 46, transform: "translateY(-50%)", fontFamily: HAND, fontSize: 34, lineHeight: 1, color: C.gris, whiteSpace: "nowrap", opacity: ease(t, T.turron - 0.05, 0.2) }}>
            entre el turrón y las uvas
          </div>
          <div style={{ position: "absolute", right: 30, top: 0, transform: "translateY(-50%)", fontFamily: MONO, fontWeight: 700, fontSize: 84, lineHeight: 1, color: C.blanco }}>5 h</div>
        </div>
      </div>
    </div>
  );
};

const BonusCard: React.FC = () => {
  const { t } = useT();
  const o = t < T.cinco - 0.1 ? 1 : t < S_PERO ? 1 - 0.6 * ease(t, T.cinco - 0.1, 0.3) : 0.4;
  return (
    <div style={{ position: "absolute", left: CX, top: BONUS_Y, width: CW, height: BONUS_H, opacity: vis(t, T.regalo - 0.08) * o }}>
      <svg width={CW} height={BONUS_H} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={2} y={2} width={CW - 4} height={BONUS_H - 4} rx={22} fill={C.fondo} stroke={C.linea} strokeWidth={3} strokeDasharray="16 10" />
      </svg>
      <div style={{ position: "absolute", left: 30, top: 22, fontFamily: HAND, fontSize: 40, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}>de regalo</div>
      <div style={{ position: "absolute", right: 30, top: 24, fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.blanco, opacity: ease(t, T.cortos - 0.03, 0.2) }}>1,5 h</div>
      <div style={{ position: "absolute", left: 30, top: 78 }}>
        <Chip at={T.agent}>Agent Skills</Chip>
        <Chip at={T.subagentes}>subagentes</Chip>
      </div>
      <div style={{ position: "absolute", right: 30, bottom: 18, display: "flex", alignItems: "center", gap: 8, opacity: ease(t, T.sin - 0.03, 0.2) }}>
        <Medalla color={C.gris} size={44} tachada />
      </div>
    </div>
  );
};

// ---------- 1. gancho ----------
const Titulo: React.FC = () => (
  <Escribe
    y={262}
    size={62}
    lineas={[
      [p("Aprende", -1), p("Claude", -1, C.cian), p("Code", -1, C.cian), p("en", T.estas), p("Navidad", T.navidades)],
      [p("con", T.con), p("certificados", T.certif), p("gratis", T.gratis, C.verde)],
    ]}
  />
);

// captura real de Claude Academy (entera, sin recortar el contenido de la página)
const Academia: React.FC = () => {
  const { t } = useT();
  const w = 924;
  const h = Math.round((w * 1230) / 2000);
  return (
    <div style={{ position: "absolute", left: 78, top: 600, width: w, height: h, opacity: vis(t, T.montado - 0.1, T.uno - 0.2) }}>
      <Img src={staticFile("roadmapcc/academia.png")} style={{ width: w, height: h, borderRadius: 18, border: `2px solid ${C.linea}`, boxSizing: "border-box", objectFit: "contain", background: "#F7F7F5" }} />
      <div style={{ position: "absolute", left: 0, top: h + 30, display: "flex", alignItems: "center", gap: 14, fontFamily: HAND, fontSize: 42, color: C.blanco, opacity: ease(t, T.anthropic - 0.05, 0.2) }}>
        <Img src={staticFile("roadmapcc/anthropic.svg")} style={{ width: 40, height: 40, filter: "invert(1)" }} />
        la hace Anthropic
      </div>
    </div>
  );
};

// ---------- 4. el pero ----------
const PY = 1128;
const Pero: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ opacity: vis(t, T.certif2 - 0.1) }}>
      <Tarjeta x={78} y={PY} w={924} h={262} borde={C.ambar}>
        <div style={{ position: "absolute", top: 24, left: 30, fontFamily: HAND, fontSize: 46, lineHeight: 1, color: C.ambar }}>certificación oficial</div>
      </Tarjeta>
      <Fila x={108} y={PY + 92} w={864} h={64} at={T.examen - 0.05} izq="examen" der="125 $" colorDer={C.ambar} />
      <Fila x={108} y={PY + 172} w={864} h={64} at={T.solo - 0.05} izq="quién" der="solo empresas partner" colorDer={C.ambar} />
    </AbsoluteFill>
  );
};

// ---------- 5. resumen y CTA ----------
const Cta: React.FC = () => (
  <>
    <Texto x={540} y={1090} size={40} color={C.verde} ancla="centro" at={T.cualquiera - 0.05}>
      los cursos: para cualquiera
    </Texto>
    <Escribe
      y={1408}
      size={56}
      lineas={[
        [p("¿Un", T.si2), p("amigo", T.amigo), p("quiere", A("quiere")), p("aprender?", T.aprender2)],
        [p("mándaselo", T.mandaselo, C.verde)],
      ]}
    />
  </>
);

const Selecciones: React.FC = () => {
  const s = 0.62;
  // coordenadas del camino ya encogido (origen 540, HEADER_Y - 20)
  const oy = HEADER_Y - 20;
  const sx = (x: number) => 540 + (x - 540) * s;
  const sy = (y: number) => oy + (y - oy) * s;
  return (
    <>
      <Seleccion x={78} y={600} w={924} h={568} at={T.academy - 0.1} out={T.uno - 0.2} color={C.ambar} r={22} />
      {CURSOS.map((c, i) => (
        <Seleccion key={i} x={CX} y={c.y} w={CW} h={CH} at={c.at - 0.1} out={c.next - 0.15} color={C.ambar} r={24} />
      ))}
      {/* las tres insignias a la vez: una columna */}
      <Seleccion x={CX + CW - 170} y={PARADAS[0] + 84} w={150} h={PARADAS[2] - PARADAS[0] + 56} at={T.insignia - 0.1} out={T.regalo - 0.15} color={C.ambar} r={16} />
      <Seleccion x={CX} y={BONUS_Y} w={CW} h={BONUS_H} at={T.regalo - 0.1} out={T.cinco - 0.15} color={C.ambar} r={24} />
      <Seleccion x={CX + CW - 200} y={TOTAL_Y - 56} w={190} h={112} at={T.cinco - 0.1} out={S_PERO} color={C.ambar} r={16} />
      <Seleccion x={108} y={PY + 92} w={864} h={64} at={T.examen - 0.1} out={T.solo - 0.15} color={C.ambar} r={14} />
      <Seleccion x={108} y={PY + 172} w={864} h={64} at={T.solo - 0.1} out={T.cursos2 - 0.15} color={C.ambar} r={14} />
      <Seleccion x={sx(RX - 50)} y={sy(PARADAS[0] - 10)} w={sx(CX + CW) - sx(RX - 50)} h={sy(BONUS_Y + BONUS_H + 10) - sy(PARADAS[0] - 10)} at={T.cursos2 - 0.1} out={T.si2 - 0.15} color={C.verde} r={20} />
    </>
  );
};

export const RoadmapReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Titulo />
      <Camino />
      <Academia />
      <Pero />
      <Cta />
      <Selecciones />
      <Marca />
      <Audio src={staticFile("mix/roadmapcc.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta torcida + promesa a rotulador + el camino con sus 3 paradas e insignias
export const RoadmapPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  const filas = [
    { n: "1", tit: "Claude Code 101", h: "1,5 h" },
    { n: "2", tit: "Claude Code in Action", h: "1 h" },
    { n: "3", tit: "Intro a MCP", h: "1 h" },
  ];
  return (
    <Fondo>
      <EtiquetaPapel y={250}>roadmap de Navidad</EtiquetaPapel>
      <Escribe y={400} size={86} lineas={[[...fijo("Aprende"), ...fijo("Claude Code", C.cian)]]} />
      <Escribe y={520} size={86} lineas={[[...fijo("con"), ...fijo("certificados", C.verde)]]} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={RX} y1={800} x2={RX} y2={1240} stroke={C.verde} strokeWidth={6} strokeLinecap="round" />
      </svg>
      {filas.map((f, i) => {
        const y = 735 + i * 180;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: RX - 34, top: y + 31, width: 68, height: 68, borderRadius: 34, background: C.verde, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: "#0A0A0A" }}>{f.n}</div>
            <div style={{ position: "absolute", left: CX, top: y, width: CW, height: CH, borderRadius: 22, background: C.caja, border: `2px solid ${C.linea}`, boxSizing: "border-box" }}>
              <div style={{ position: "absolute", left: 30, top: 42, fontFamily: HAND, fontSize: 46, lineHeight: 1, color: C.cian }}>{f.tit}</div>
              <div style={{ position: "absolute", right: 30, top: 34, display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.blanco }}>
                {f.h}
                <Medalla size={56} />
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </Fondo>
  );
};
