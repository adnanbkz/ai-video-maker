// Serie GitHub Universe 2026 · Reel 2/3: Copilot Projects, sesiones que te siguen y uso del ordenador (2026-10-30).
// Voz: ElevenLabs (Juanjo), aprobada por Adnan. Guion: guiones/github-copilot-projects.md.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import timingJson from "../gh2.timing.json";
import envJson from "../gh2.env.json";
import { Agent, Arrow, CREAM, CodeLines, Frame, GH_DARK, GH_GREEN, GH_PURPLE, Gear, GhCard, Label, Logo, Mark, Photo, Pop, Sc, Stamp, makeAt, makePresenter, makeTopWords, ref } from "./common";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeAt(timing);

const T = {
  cerrar: A("cerrar"),
  volver: A("volver"),
  pull: A("pull"),
  copilot: A("copilot"),
  en: A("en"),
  universe: A("universe"),
  aplicacion: A("aplicacion"),
  projects: A("projects"),
  idea: A("idea"),
  tareas: A("tareas"),
  objetivo: A("objetivo"),
  ejemplo: A("ejemplo"),
  login: A("login"),
  proyecto: A("proyecto"),
  repositorios: A("repositorios"),
  documentacion: A("documentacion"),
  explicas: A("explicas"),
  lanza: A("lanza"),
  agentes: A("agentes"),
  varios: A("varios"),
  backend: A("backend"),
  frontend: A("frontend"),
  pruebas: A("pruebas"),
  supervisando: A("supervisando"),
  decisiones: A("decisiones"),
  forma: A("forma"),
  hay: A("hay"),
  sesion: A("sesion"),
  dispositivos: A("dispositivos"),
  app: A("app"),
  visual: A("visual"),
  revisarla: A("revisarla"),
  interesante: A("interesante"),
  nube: A("nube"),
  portatil: A("portatil", 1),
  pero: A("pero"),
  aplicaciones: A("aplicaciones"),
  leer: A("leer"),
  pulsar: A("pulsar"),
  completar: A("completar"),
  eso: A("eso"),
  permiso: A("permiso"),
  estamos: A("estamos"),
  preguntas: A("preguntas"),
  coordina: A("coordina"),
  ultimo: A("ultimo"),
  modelo: A("modelo"),
  estamos2: A("estamos", 1),
  sigueme: A("sigueme"),
};

const Presenter = makePresenter(timing, ENV, [
  { at: 0, g: "point" },
  { at: T.cerrar, g: "shrug" },
  { at: T.pull, g: "cheer" },
  { at: T.en, g: "explain" },
  { at: T.projects, g: "point" },
  { at: T.idea, g: "explain" },
  { at: T.ejemplo, g: "point" },
  { at: T.lanza, g: "cheer" },
  { at: T.backend, g: "point" },
  { at: T.supervisando, g: "explain" },
  { at: T.hay, g: "point" },
  { at: T.interesante, g: "explain" },
  { at: T.pero, g: "cheer" },
  { at: T.leer, g: "point" },
  { at: T.eso, g: "explain" },
  { at: T.estamos, g: "explain" },
  { at: T.ultimo, g: "point" },
  { at: T.estamos2, g: "shrug" },
  { at: T.sigueme, g: "wave" },
]);

const TopWords = makeTopWords(
  timing,
  ["completa", "portatil", "request", "copilot", "universe", "projects", "objetivo", "login", "repositorios", "documentacion", "agentes", "backend", "frontend", "pruebas", "decisiones", "sesion", "github", "code", "web", "nube", "botones", "permiso", "coordina", "modelo", "sigueme"],
  /^(GitHub|Universe|Copilot|Projects|IA|Visual|Studio|Code|noticiasde)/,
);

// ---------- piezas propias ----------
// Portátil que se cierra (lid: 0 abierto → 1 cerrado)
const Laptop: React.FC<{ x: number; y: number; s?: number; lid: number; children?: React.ReactNode }> = ({ x, y, s = 1, lid, children }) => (
  <div style={{ position: "absolute", left: x - 300 * s, top: y - 320 * s, width: 600 * s, height: 440 * s, perspective: 1600 * s }}>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 40 * s, height: 360 * s, transformOrigin: "50% 100%", transform: `rotateX(${lid * 88}deg)`, borderRadius: 24 * s, background: "#22262f", border: `${8 * s}px solid #18222F`, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", inset: 14 * s, borderRadius: 12 * s, background: GH_DARK, overflow: "hidden", opacity: 1 - lid }}>{children}</div>
    </div>
    <div style={{ position: "absolute", left: -40 * s, right: -40 * s, bottom: 0, height: 44 * s, borderRadius: `${8 * s}px ${8 * s}px ${30 * s}px ${30 * s}px`, background: "linear-gradient(180deg, #c9cfdd, #8a92a8)", border: `${7 * s}px solid #18222F` }} />
  </div>
);

// Icono simple dentro de una baldosa de color
const Tile: React.FC<{ x: number; y: number; p: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, p, color, size = 180, children }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size * 0.26, background: "#141a33", border: `6px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: `0 0 40px ${color}55, 0 20px 40px rgba(0,0,0,0.5)` }}>
    <svg width={size * 0.66} height={size * 0.66} viewBox="-50 -50 100 100">
      {children}
    </svg>
  </div>
);
const ICON = {
  lock: (
    <g>
      <path d="M-22 -6 L-22 -24 Q-22 -44 0 -44 Q22 -44 22 -24 L22 -6" stroke="#c9d3f5" strokeWidth={10} fill="none" />
      <rect x={-34} y={-10} width={68} height={54} rx={10} fill={K.amber} stroke="#18222F" strokeWidth={5} />
      <circle cy={14} r={8} fill="#18222F" />
    </g>
  ),
  server: (
    <g>
      {[-30, 0, 30].map((y) => (
        <g key={y}>
          <rect x={-40} y={y - 12} width={80} height={24} rx={6} fill="#3a4170" stroke="#18222F" strokeWidth={4} />
          <circle cx={-26} cy={y} r={4} fill={GH_GREEN} />
        </g>
      ))}
    </g>
  ),
  screen: (
    <g>
      <rect x={-42} y={-34} width={84} height={56} rx={8} fill="#79c0ff" stroke="#18222F" strokeWidth={5} />
      <rect x={-30} y={-22} width={34} height={10} rx={4} fill="#fff" />
      <rect x={-30} y={-4} width={60} height={14} rx={4} fill={GH_PURPLE} />
      <path d="M-14 22 L-18 40 L18 40 L14 22" fill="#8a92a8" stroke="#18222F" strokeWidth={4} />
    </g>
  ),
  flask: (
    <g>
      <path d="M-12 -40 L12 -40 M-8 -40 L-8 -10 L-34 34 Q-36 42 -26 42 L26 42 Q36 42 34 34 L8 -10 L8 -40" fill="none" stroke={CREAM} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-24 22 L24 22 L32 36 Q33 40 26 40 L-26 40 Q-33 40 -32 36 Z" fill={GH_GREEN} />
    </g>
  ),
  doc: (
    <g>
      <path d="M-30 -42 L14 -42 L32 -24 L32 42 L-30 42 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} strokeLinejoin="round" />
      {[-18, -4, 10, 24].map((y) => (
        <rect key={y} x={-20} y={y} width={y === 24 ? 26 : 42} height={6} rx={3} fill="#8b93b8" />
      ))}
    </g>
  ),
  chat: (
    <g>
      <path d="M-40 -30 Q-40 -40 -30 -40 L30 -40 Q40 -40 40 -30 L40 14 Q40 24 30 24 L-8 24 L-26 40 L-22 24 L-30 24 Q-40 24 -40 14 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} />
      {[-20, -6, 8].map((yy, k) => (
        <rect key={k} x={-28} y={yy - 3} width={[56, 44, 30][k]} height={7} rx={3} fill="#8b93b8" />
      ))}
    </g>
  ),
  repo: (
    <g>
      <path d="M-30 -40 L30 -40 L30 30 L-22 30 Q-30 30 -30 22 Z" fill="#3a4170" stroke="#18222F" strokeWidth={5} />
      <path d="M-30 22 Q-30 40 -18 40 L30 40 L30 30" fill="none" stroke="#18222F" strokeWidth={5} />
      <rect x={-18} y={-28} width={8} height={8} fill={CREAM} />
      <rect x={-18} y={-12} width={8} height={8} fill={CREAM} />
    </g>
  ),
};

// ---------- escenas ----------

// 1. Le pides una funcionalidad, cierras el portátil, vuelves y tienes la PR lista
const S1: React.FC = () => {
  const { t } = useT();
  const lid = ease(t, T.cerrar - 0.1, 0.5) * (1 - ease(t, T.volver, 0.5));
  const spin = clamp01((t - T.cerrar) / Math.max(0.1, T.volver - T.cerrar));
  const pr = useSp()(T.pull - 0.2, 170, 13);
  return (
    <AbsoluteFill>
      <Laptop x={540} y={880} s={1.25} lid={lid}>
        <CodeLines top={20} left={10} size={14} lines={[{ w: 50 }, { w: 70, ind: 1 }, { w: 60, ind: 1 }, { w: 40, ind: 2 }, { w: 66, ind: 2 }, { w: 30, ind: 1 }, { w: 54 }, { w: 44, ind: 1 }]} />
      </Laptop>
      {t > T.cerrar && t < T.volver + 0.4 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - ease(t, T.volver, 0.4) }}>
          <g transform="translate(540 560)">
            <circle r={90} fill={CREAM} stroke="#18222F" strokeWidth={10} />
            <path d={`M0 0 L0 -64`} stroke="#18222F" strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin * 1440})`} />
            <path d={`M0 0 L44 0`} stroke={K.red} strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin * 120})`} />
          </g>
        </svg>
      ) : null}
      {t > T.pull - 0.25 ? (
        <div style={{ position: "absolute", left: 540 - 330, top: 470, width: 660, transform: `scale(${pr}) rotate(-3deg)`, opacity: clamp01(pr * 2) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: GH_DARK, border: `4px solid ${GH_GREEN}`, borderRadius: 26, padding: "24px 30px", boxShadow: `0 0 60px ${GH_GREEN}66, 0 30px 60px rgba(0,0,0,0.5)` }}>
            <div style={{ background: "#238636", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, borderRadius: 30, padding: "8px 22px" }}>PR</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#e6edf3" }}>Lista para revisar</div>
            <svg width={50} height={50} viewBox="-25 -25 50 50">
              <path d="M-14 0 L-4 10 L15 -10" stroke={GH_GREEN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      ) : null}
      {t > T.pull ? <Sparks at={T.pull} x={540} y={540} color={GH_GREEN} n={12} dist={300} /> : null}
    </AbsoluteFill>
  );
};

// 2. GitHub Universe 2026 → la app de Copilot → Copilot Projects
const S2: React.FC = () => (
  <AbsoluteFill>
    <Photo at={T.universe - 0.2} src={ref("universe1.png")} x={500} y={600} w={700} h={368} rot={-5} />
    <Photo at={T.aplicacion - 0.2} src={ref("app1.jpg")} x={600} y={860} w={820} h={430} rot={3} bg={GH_DARK} />
    <Pop at={T.projects - 0.2} style={{ left: 540, top: 1110, transform: "translate(-50%,-50%)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: GH_DARK, border: `4px solid ${GH_PURPLE}`, borderRadius: 60, padding: "18px 40px", boxShadow: `0 0 50px ${GH_PURPLE}88` }}>
        <Img src={ref("githubcopilot.svg")} style={{ width: 70, height: 70, filter: "invert(1)" }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: CREAM, whiteSpace: "nowrap" }}>Copilot Projects</div>
      </div>
    </Pop>
  </AbsoluteFill>
);

// 3. De tareas sueltas (post-its) a un objetivo completo (diana)
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const go = ease(t, T.objetivo - 0.2, 0.5);
  const target = sp(T.objetivo - 0.1, 170, 12);
  return (
    <AbsoluteFill>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = sp(T.tareas - 0.3 + i * 0.12, 200, 13);
        const x0 = 200 + (i % 3) * 330 + (i > 2 ? 160 : 0);
        const y0 = 600 + (i > 2 ? 260 : 0) + Math.sin(i * 2) * 30;
        const x = x0 + (540 - x0) * go;
        const y = y0 + (780 - y0) * go;
        return (
          <div key={i} style={{ position: "absolute", left: x - 100, top: y - 100, width: 200, height: 200, background: ["#fff6b8", "#ffd6e7", "#c8f7ff", "#fff6b8", "#d9ffc8"][i], borderRadius: 10, transform: `scale(${p * (1 - go * 0.8)}) rotate(${(i - 2) * 7}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,0.4)", padding: 24, boxSizing: "border-box", opacity: 1 - go }}>
            {[80, 60, 70].map((w, k) => (
              <div key={k} style={{ height: 12, width: `${w}%`, borderRadius: 6, background: "#8b93b8", marginBottom: 18 }} />
            ))}
          </div>
        );
      })}
      {t > T.objetivo - 0.15 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540 780) scale(${target})`} style={{ filter: `drop-shadow(0 0 30px ${K.red}88)` }}>
            {[220, 160, 100, 44].map((r, i) => (
              <circle key={r} r={r} fill={i % 2 ? CREAM : K.red} stroke="#18222F" strokeWidth={8} />
            ))}
            <g transform={`translate(${(1 - ease(t, T.objetivo + 0.3, 0.3)) * 300} ${-(1 - ease(t, T.objetivo + 0.3, 0.3)) * 300})`}>
              <path d="M0 0 L160 -160" stroke="#18222F" strokeWidth={14} strokeLinecap="round" />
              <path d="M160 -160 L190 -150 L180 -180 L150 -190 Z" fill={K.amber} stroke="#18222F" strokeWidth={5} />
            </g>
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. Ejemplo: login → proyecto con repos, documentación y tu explicación
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const folder = sp(T.proyecto - 0.2, 160, 14);
  const items = [
    { at: T.repositorios - 0.1, x: 260, y: 1010, c: K.teal, i: ICON.repo },
    { at: T.repositorios + 0.15, x: 420, y: 1060, c: K.teal, i: ICON.repo },
    { at: T.documentacion - 0.1, x: 660, y: 1050, c: CREAM, i: ICON.doc },
    { at: T.explicas - 0.1, x: 840, y: 990, c: K.amber, i: ICON.chat },
  ];
  return (
    <AbsoluteFill>
      <Tile x={540} y={560} p={sp(T.login - 1.2, 200, 12)} color={K.amber} size={200}>
        {ICON.lock}
      </Tile>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 830) scale(${folder * 1.1})`} style={{ filter: `drop-shadow(0 0 30px ${K.amber}66)` }}>
          <path d="M-190 -120 L-70 -120 L-40 -90 L190 -90 L190 130 L-190 130 Z" fill="#e8b44a" stroke="#18222F" strokeWidth={9} strokeLinejoin="round" />
          <path d="M-190 -56 L190 -56 L190 130 L-190 130 Z" fill="#f4c95d" stroke="#18222F" strokeWidth={9} strokeLinejoin="round" />
        </g>
      </svg>
      {items.map((it, k) => {
        const p = sp(it.at, 200, 12);
        return t > it.at - 0.05 ? (
          <Tile key={k} x={it.x} y={it.y - (1 - p) * 200} p={p} color={it.c} size={150}>
            {it.i}
          </Tile>
        ) : null;
      })}
    </AbsoluteFill>
  );
};

// 5. Copilot lanza agentes en paralelo: backend, frontend, pruebas; tú supervisas y decides
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const lanes = [
    { at: T.backend, x: 220, c: K.teal, i: ICON.server, l: "BACKEND" },
    { at: T.frontend, x: 540, c: GH_PURPLE, i: ICON.screen, l: "FRONTEND" },
    { at: T.pruebas, x: 860, c: GH_GREEN, i: ICON.flask, l: "TESTS" },
  ];
  const launch = ease(t, T.agentes - 0.1, 0.6);
  const dec = sp(T.decisiones - 0.3, 200, 12);
  return (
    <AbsoluteFill>
      <Pop at={T.lanza - 0.2} style={{ left: 540 - 70, top: 440 }}>
        <Logo src={ref("githubcopilot.svg")} size={140} bg={GH_DARK} invert />
      </Pop>
      {lanes.map((l, i) => {
        const y = 560 + launch * 260;
        const x = 540 + (l.x - 540) * launch;
        const p = sp(l.at - 0.15, 200, 12);
        return (
          <React.Fragment key={i}>
            {launch > 0 ? <Agent x={x} y={y} r={56} t={t + i} color={l.c} /> : null}
            {t > l.at - 0.2 ? (
              <>
                <Tile x={l.x} y={1000} p={p} color={l.c} size={170}>
                  {l.i}
                </Tile>
                <Label at={l.at} x={l.x} y={1120} color={l.c}>
                  {l.l}
                </Label>
                <div style={{ position: "absolute", left: l.x - 6, top: 880, width: 12, height: (1000 - 880 - 85) * p, background: l.c, borderRadius: 6, boxShadow: `0 0 20px ${l.c}`, opacity: 0.8 }} />
              </>
            ) : null}
          </React.Fragment>
        );
      })}
      {t > T.decisiones - 0.35 ? (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${dec})`, transformOrigin: "540px 600px" }}>
          <Mark x={420} y={620} p={1} ok r={56} />
          <Mark x={660} y={620} p={1} ok={false} r={56} />
        </div>
      ) : null}
      <Stamp at={T.forma} x={540} y={700} color={K.amber} size={60}>
        EN PARALELO
      </Stamp>
    </AbsoluteFill>
  );
};

// 6. La misma sesión te sigue: app → VS Code → web (barra de progreso que salta)
const Device: React.FC<{ x: number; y: number; w: number; h: number; p: number; active: boolean; title: string; round?: number; children?: React.ReactNode }> = ({ x, y, w, h, p, active, title, round = 26, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: round, background: GH_DARK, border: `6px solid ${active ? K.teal : "#30363d"}`, boxShadow: active ? `0 0 50px ${K.teal}88` : "0 20px 40px rgba(0,0,0,0.5)", transform: `scale(${p * (active ? 1.06 : 1)})`, overflow: "hidden" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: active ? K.tealSoft : "#8b949e", padding: "12px 18px", borderBottom: "2px solid #30363d", whiteSpace: "nowrap" }}>{title}</div>
    {children}
  </div>
);
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const step = t >= T.revisarla - 0.1 ? 2 : t >= T.visual - 0.1 ? 1 : 0;
  const prog = clamp01((t - T.sesion) / (T.interesante - T.sesion));
  const xs = [220, 540, 860];
  const bar = (
    <div style={{ margin: "26px 18px", height: 22, borderRadius: 11, background: "#30363d", overflow: "hidden" }}>
      <div style={{ width: `${prog * 100}%`, height: "100%", background: K.teal, boxShadow: `0 0 20px ${K.teal}` }} />
    </div>
  );
  const agentX = xs[0] + (xs[1] - xs[0]) * ease(t, T.visual - 0.3, 0.4) + (xs[2] - xs[1]) * ease(t, T.revisarla - 0.3, 0.4);
  return (
    <AbsoluteFill>
      <Device x={xs[0]} y={860} w={220} h={400} round={40} p={sp(T.sesion - 0.4)} active={step === 0 && t > T.app - 0.3} title="App">
        {bar}
      </Device>
      <Device x={xs[1]} y={860} w={300} h={260} p={sp(T.sesion - 0.2)} active={step === 1} title="VS Code">
        {bar}
        <CodeLines top={90} left={10} size={10} lines={[{ w: 60 }, { w: 40, ind: 1 }, { w: 70, ind: 1 }]} />
      </Device>
      <Device x={xs[2]} y={860} w={300} h={260} p={sp(T.sesion)} active={step === 2} title="github.com">
        {bar}
      </Device>
      {t > T.sesion ? <Agent x={agentX} y={600} r={56} t={t} /> : null}
      <Label at={T.sesion} x={540} y={490}>
        MISMA SESIÓN
      </Label>
    </AbsoluteFill>
  );
};

// 7. El agente sigue en la nube aunque cierres el portátil
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const lid = ease(t, T.portatil - 0.6, 0.5);
  const cloud = sp(T.nube - 0.3, 160, 14);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 600) scale(${cloud})`} style={{ filter: `drop-shadow(0 0 40px ${K.tealSoft}88)` }}>
          <path d="M-220 80 Q-290 80 -290 10 Q-290 -60 -210 -64 Q-200 -150 -100 -150 Q-40 -210 40 -160 Q140 -200 190 -100 Q290 -100 290 0 Q290 80 210 80 Z" fill="#e8f6ff" stroke="#18222F" strokeWidth={10} />
        </g>
      </svg>
      {cloud > 0.3 ? (
        <>
          <Agent x={470} y={600} r={60} t={t} />
          <Gear x={640} y={590} r={50} t={t} color={K.amber} />
        </>
      ) : null}
      <Laptop x={540} y={1040} s={0.9} lid={lid}>
        <CodeLines top={16} left={10} size={12} lines={[{ w: 50 }, { w: 70, ind: 1 }, { w: 60, ind: 1 }, { w: 40, ind: 2 }]} />
      </Laptop>
      <Label at={T.portatil + 0.2} x={540} y={1150} color={K.amber}>
        SIGUE TRABAJANDO
      </Label>
    </AbsoluteFill>
  );
};

// 8. Más allá del código: usa otras apps de tu ordenador (lee, pulsa, completa) y te pide permiso
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const win = sp(T.pero + 0.4, 150, 15);
  const scan = ease(t, T.leer - 0.1, 0.7);
  const clickP = ease(t, T.pulsar - 0.1, 0.35);
  const pressed = t > T.pulsar + 0.25;
  const done = t > T.completar + 0.2;
  const cx = 300 + clickP * 330;
  const cy = 980 - clickP * 100;
  const dlg = sp(T.eso - 0.1, 200, 13);
  const allow = t > T.permiso + 0.2;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 140, top: 520, width: 800, height: 560, borderRadius: 28, background: "#f5f6fa", border: "6px solid #18222F", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", transform: `scale(${win})`, overflow: "hidden" }}>
        <div style={{ height: 56, background: "#dfe3ee", display: "flex", alignItems: "center", gap: 12, paddingLeft: 22, borderBottom: "3px solid #c3c9d9" }}>
          {[K.red, K.amber, K.green].map((c) => (
            <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
          ))}
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, margin: "30px 40px 0" }}>
            <div style={{ width: 60, height: 60, borderRadius: 14, background: ["#ffd6e7", "#c8f7ff", "#fff6b8"][i] }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 14, width: `${[70, 55, 62][i]}%`, borderRadius: 7, background: "#9aa3c4", marginBottom: 12 }} />
              <div style={{ height: 12, width: `${[45, 60, 38][i]}%`, borderRadius: 6, background: "#c3c9d9" }} />
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", right: 40, bottom: 36, width: 240, height: 80, borderRadius: 40, background: done ? GH_GREEN : pressed ? "#1f6feb" : "#2f81f7", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pressed && !done ? 0.93 : 1})` }}>{done ? "✓ HECHO" : "ENVIAR"}</div>
        {scan > 0 && scan < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: 60 + scan * 400, height: 8, background: `linear-gradient(90deg, transparent, ${K.teal}, transparent)`, boxShadow: `0 0 30px ${K.teal}` }} /> : null}
      </div>
      {t > T.pulsar - 0.2 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d={`M${cx} ${cy} l0 64 l16 -16 l14 30 l12 -6 l-14 -30 l22 0 Z`} fill="#fff" stroke="#18222F" strokeWidth={5} strokeLinejoin="round" />
        </svg>
      ) : null}
      {done ? <Sparks at={T.completar + 0.2} x={720} y={1000} color={GH_GREEN} n={10} dist={220} /> : null}
      {t > T.eso - 0.15 ? (
        <div style={{ position: "absolute", left: 540 - 300, top: 600, width: 600, borderRadius: 30, background: GH_DARK, border: `5px solid ${K.teal}`, boxShadow: `0 0 60px ${K.teal}66, 0 40px 80px rgba(0,0,0,0.6)`, transform: `scale(${dlg})`, padding: "34px 36px", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Img src={ref("githubcopilot.svg")} style={{ width: 60, height: 60, filter: "invert(1)" }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: CREAM }}>¿Permitir?</div>
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 30 }}>
            <div style={{ flex: 1, height: 76, borderRadius: 38, background: "#30363d", color: "#8b949e", fontFamily: SANS, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>No</div>
            <div style={{ flex: 1, height: 76, borderRadius: 38, background: allow ? "#238636" : GH_GREEN, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${allow && t < T.permiso + 0.45 ? 0.92 : 1})` }}>Sí</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. De una IA que responde preguntas a una IA que coordina trabajo real
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const shift = ease(t, T.coordina - 0.2, 0.5);
  const b = sp(T.estamos, 170, 13);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 260, top: 640, width: 520, transform: `scale(${b * (1 - shift * 0.6)}) translateY(${-shift * 300}px)`, opacity: 1 - shift * 0.8 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: "#0b1033", background: CREAM, borderRadius: "60px 60px 60px 12px", padding: "20px 0", textAlign: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>?</div>
      </div>
      {shift > 0 ? (
        <Abs style={{ inset: 0, opacity: shift }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2 + t * 0.3;
              return <line key={i} x1={540} y1={820} x2={540 + Math.cos(a) * 330 * shift} y2={820 + Math.sin(a) * 230 * shift} stroke={K.tealSoft} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-t * 60} opacity={0.7} />;
            })}
          </svg>
          <Gear x={540} y={820} r={90} t={t} color={K.teal} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + t * 0.3;
            return <Agent key={i} x={540 + Math.cos(a) * 330 * shift} y={820 + Math.sin(a) * 230 * shift} r={44} t={t + i} color={i % 2 ? GH_PURPLE : K.teal} />;
          })}
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. Próximo vídeo: ya no tendrás que elegir modelo de IA
const S10: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <AbsoluteFill>
      <Pop at={T.ultimo - 0.1} style={{ left: 540, top: 500, transform: "translate(-50%,-50%) rotate(-4deg)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#18222F", background: K.amber, borderRadius: 16, padding: "10px 28px", border: "5px solid #18222F", whiteSpace: "nowrap" }}>PARTE 3</div>
      </Pop>
      {[0, 1, 2].map((i) => {
        const p = sp(T.ultimo + 0.6 + i * 0.15, 200, 12);
        const wob = Math.sin(t * 5 + i) * 6;
        return (
          <div key={i} style={{ position: "absolute", left: 160 + i * 270, top: 700 + wob, width: 220, height: 300, borderRadius: 30, background: "#141a33", border: `6px solid ${[K.teal, K.amber, GH_PURPLE][i]}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(i - 1) * 6}deg)`, boxShadow: `0 0 40px ${[K.teal, K.amber, GH_PURPLE][i]}55` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 140, color: CREAM }}>?</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 11. ¿Estamos dejando de programar…? + Sígueme
const S11: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.estamos2 - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.en - 0.25 },
  { C: S3, from: T.idea - 0.3 },
  { C: S4, from: T.ejemplo - 0.3 },
  { C: S5, from: T.lanza - 0.5 },
  { C: S6, from: T.hay - 0.3 },
  { C: S7, from: T.interesante - 0.3 },
  { C: S8, from: T.pero - 0.25 },
  { C: S9, from: T.estamos - 0.25 },
  { C: S10, from: T.ultimo - 0.5 },
  { C: S11, from: T.estamos2 - 0.25 },
];
export const SCENE_STARTS = SCENES.map((s) => s.from);

export const GH2Reel: React.FC = () => (
  <Frame scenes={SCENES} dur={DURATION} TopWords={TopWords} Presenter={Presenter} audio={timing.placeholder ? null : <Audio src={staticFile("mix/gh2.wav")} />} />
);
