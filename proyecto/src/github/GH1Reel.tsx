// Serie GitHub Universe 2026 · Reel 1/3: Copilot Automations que aprenden de sus resultados (2026-10-30).
// Voz: ElevenLabs (Juanjo), aprobada por Adnan. Guion: guiones/github-automations.md.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import timingJson from "../gh1.timing.json";
import envJson from "../gh1.env.json";
import { Agent, Arrow, Bug, CREAM, CodeLines, Comment, Frame, GH_GREEN, GH_PURPLE, Gear, GhCard, Label, Logo, Mark, Photo, Pop, Sc, Stamp, makeAt, makePresenter, makeTopWords, ref } from "./common";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeAt(timing);

const T = {
  automatizaciones: A("automatizaciones"),
  errores: A("errores"),
  y: A("y", 1),
  actions: A("actions"),
  universe: A("universe"),
  copilot: A("copilot"),
  hasta: A("hasta"),
  reglas: A("reglas"),
  pasa: A("pasa"),
  aquello: A("aquello"),
  ahora: A("ahora", 1),
  inteligencia: A("inteligencia"),
  instrucciones: A("instrucciones"),
  eventos: A("eventos"),
  complejas: A("complejas"),
  imaginate: A("imaginate"),
  issue: A("issue"),
  automaticamente: A("automaticamente"),
  agente: A("agente"),
  investiga: A("investiga"),
  reproducir: A("reproducir"),
  o: A("o"),
  pull: A("pull"),
  otra: A("otra"),
  revisa: A("revisa"),
  comentarios: A("comentarios"),
  tiene: A("tiene"),
  herramientas: A("herramientas"),
  sentry: A("sentry"),
  pero: A("pero"),
  resultados: A("resultados"),
  imagina: A("imagina"),
  ignoran: A("ignoran"),
  otraVez: A("otra", 1),
  mirar: A("mirar"),
  proponerte: A("proponerte"),
  ciclo: A("ciclo"),
  experiencia: A("experiencia"),
  eso: A("eso"),
  aprobacion: A("aprobacion"),
  cambia: A("cambia"),
  repetitivas: A("repetitivas"),
  delegar: A("delegar", 1),
  razonamiento: A("razonamiento"),
  espera: A("espera"),
  coordinar: A("coordinar"),
  confiarias: A("confiarias"),
  sigueme: A("sigueme"),
};

const Presenter = makePresenter(timing, ENV, [
  { at: 0, g: "point" },
  { at: T.y, g: "shrug" },
  { at: T.universe, g: "explain" },
  { at: T.hasta, g: "explain" },
  { at: T.ahora, g: "cheer" },
  { at: T.imaginate, g: "point" },
  { at: T.agente, g: "explain" },
  { at: T.pull, g: "point" },
  { at: T.tiene, g: "explain" },
  { at: T.pero, g: "cheer" },
  { at: T.imagina, g: "shrug" },
  { at: T.mirar, g: "explain" },
  { at: T.ciclo, g: "point" },
  { at: T.aprobacion, g: "cheer" },
  { at: T.cambia, g: "explain" },
  { at: T.espera, g: "point" },
  { at: T.confiarias, g: "shrug" },
  { at: T.sigueme, g: "wave" },
]);

const TopWords = makeTopWords(
  timing,
  ["github", "automatizaciones", "errores", "actions", "universe", "automations", "reglas", "inteligencia", "instrucciones", "eventos", "issue", "agente", "error", "request", "comentarios", "sentry", "resultados", "ignoran", "mejora", "ciclo", "aprobacion", "razonamiento", "agentes", "codigo", "sigueme"],
  /^(GitHub|Universe|Copilot|Automations|Actions|IA|Sentry|noticiasde)/,
);

// ---------- escenas (zona de la ilustración: y≈420–1120) ----------

// 1. Gancho: una automatización (engranaje) falla (X) y aprende (✓) en bucle
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const g = sp(0.1, 140, 14);
  const fail = ease(t, T.errores - 0.1, 0.25);
  const learn = ease(t, T.errores + 0.5, 0.3);
  return (
    <AbsoluteFill>
      <Pop at={0.1} style={{ left: 540 - 90, top: 450 }}>
        <Logo src={ref("github.svg")} size={180} />
      </Pop>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${g})`, transformOrigin: "540px 860px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <circle cx={540} cy={860} r={230} fill="none" stroke="rgba(180,240,255,0.35)" strokeWidth={8} strokeDasharray="30 22" strokeDashoffset={-t * 80} />
        </svg>
        <Gear x={540} y={860} r={130} t={t} color={K.teal} />
        <Gear x={700} y={720} r={60} t={t} spin={-1.6} />
      </div>
      <Mark x={330} y={720} p={fail * (1 - learn)} ok={false} />
      <Mark x={330} y={720} p={learn} ok />
      {t > T.errores - 0.1 && t < T.y ? <Burst at={T.errores - 0.1} x={330} y={720} color={K.red} r={200} /> : null}
      <Stamp at={T.errores + 0.5} x={600} y={1090} color={GH_GREEN}>
        APRENDEN
      </Stamp>
    </AbsoluteFill>
  );
};

// 2. "No es un simple GitHub Actions": logo de Actions tachado
const S2: React.FC = () => {
  const { t } = useT();
  const cross = ease(t, T.actions - 0.05, 0.3);
  return (
    <AbsoluteFill>
      <Pop at={T.y + 0.3} style={{ left: 540 - 160, top: 600 }}>
        <Logo src={ref("githubactions.svg")} size={320} bg="#2088FF" invert />
      </Pop>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g style={{ filter: `drop-shadow(0 0 16px ${K.red})` }}>
          <circle cx={540} cy={760} r={230} fill="none" stroke={K.red} strokeWidth={22} strokeDasharray={1500} strokeDashoffset={1500 * (1 - cross)} />
          {cross > 0.6 ? <path d={`M${540 - 160} ${760 + 160} L${540 + 160 * (cross * 2.5 - 1.5)} ${760 - 160 * (cross * 2.5 - 1.5)}`} stroke={K.red} strokeWidth={22} strokeLinecap="round" /> : null}
        </g>
      </svg>
      <Label at={T.actions} x={540} y={1060}>
        GitHub Actions
      </Label>
    </AbsoluteFill>
  );
};

// 3. GitHub Universe 2026 → Copilot Automations
const S3: React.FC = () => {
  return (
    <AbsoluteFill>
      <Photo at={T.universe - 0.25} src={ref("universe1.png")} x={540} y={700} w={900} h={472} rot={-3} />
      <Pop at={T.copilot - 0.1} style={{ left: 540, top: 1040, transform: "translate(-50%,-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#0D1117", border: `4px solid ${GH_PURPLE}`, borderRadius: 60, padding: "18px 40px", boxShadow: `0 0 50px ${GH_PURPLE}88` }}>
          <Img src={ref("githubcopilot.svg")} style={{ width: 70, height: 70, filter: "invert(1)" }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM, whiteSpace: "nowrap" }}>Copilot Automations</div>
        </div>
      </Pop>
    </AbsoluteFill>
  );
};

// 4. Antes: reglas rígidas SI → ENTONCES. Ahora: IA + lenguaje natural + eventos → engranaje
const Block: React.FC<{ x: number; y: number; w: number; label: string; color: string; p: number; shake?: number }> = ({ x, y, w, label, color, p, shake = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2 + shake, top: y - 60, width: w, height: 120, borderRadius: 24, background: "#141a33", border: `5px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 46, color, opacity: clamp01(p * 2), transform: `scale(${0.7 + 0.3 * p})`, boxShadow: `0 0 30px ${color}55, 0 20px 40px rgba(0,0,0,0.5)` }}>{label}</div>
);
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ruleOut = ease(t, T.ahora - 0.1, 0.4);
  const rule = 1 - ruleOut;
  const ins = [
    { at: T.inteligencia, x: 220, y: 560, kind: "brain" },
    { at: T.instrucciones, x: 540, y: 520, kind: "chat" },
    { at: T.eventos, x: 860, y: 560, kind: "bolt" },
  ];
  const merge = ease(t, T.complejas - 0.6, 0.6);
  return (
    <AbsoluteFill>
      {rule > 0 ? (
        <Abs style={{ inset: 0, opacity: rule, transform: `translateY(${ruleOut * 200}px) rotate(${ruleOut * 8}deg)` }}>
          <Block x={300} y={700} w={360} label="SI…" color={K.amber} p={sp(T.pasa - 0.1)} />
          <Arrow ax={490} ay={700} bx={600} by={700} p={ease(t, T.pasa + 0.3, 0.4)} color={CREAM} bend={-40} />
          <Block x={790} y={700} w={360} label="ENTONCES" color={K.amber} p={sp(T.aquello - 0.3)} />
          <Block x={540} y={920} w={520} label="REGLAS" color={CREAM} p={sp(T.reglas - 0.2)} />
        </Abs>
      ) : null}
      {ins.map((n, i) => {
        const p = sp(n.at - 0.1, 170, 13);
        if (t < n.at - 0.15) return null;
        const x = n.x + (540 - n.x) * merge;
        const y = n.y + (900 - n.y) * merge;
        return (
          <div key={i} style={{ position: "absolute", left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: 50, background: "#141a33", border: `5px solid ${[K.teal, CREAM, K.amber][i]}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(0.6 + 0.4 * p) * (1 - 0.5 * merge)})`, opacity: clamp01(p * 2) * (1 - merge * 0.9), boxShadow: `0 0 40px ${[K.teal, CREAM, K.amber][i]}55` }}>
            <svg width={130} height={130} viewBox="-50 -50 100 100">
              {n.kind === "brain" ? (
                <g>
                  <path d="M0 -36 C-20 -46 -42 -36 -40 -16 C-54 -8 -50 18 -36 22 C-36 40 -14 46 0 36 C14 46 36 40 36 22 C50 18 54 -8 40 -16 C42 -36 20 -46 0 -36 Z" fill="#ffb3c8" stroke="#18222F" strokeWidth={5} />
                  <path d="M0 -34 L0 34" stroke="#18222F" strokeWidth={4} />
                </g>
              ) : n.kind === "chat" ? (
                <g>
                  <path d="M-40 -30 Q-40 -40 -30 -40 L30 -40 Q40 -40 40 -30 L40 14 Q40 24 30 24 L-8 24 L-26 40 L-22 24 L-30 24 Q-40 24 -40 14 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} />
                  {[-20, -6, 8].map((yy, k) => (
                    <rect key={k} x={-28} y={yy - 3} width={[56, 44, 30][k]} height={7} rx={3} fill="#8b93b8" />
                  ))}
                </g>
              ) : (
                <path d="M8 -44 L-26 6 L-2 6 L-10 44 L26 -8 L2 -8 Z" fill={K.amber} stroke="#18222F" strokeWidth={5} strokeLinejoin="round" />
              )}
            </svg>
          </div>
        );
      })}
      {merge > 0 ? (
        <>
          <Gear x={540} y={900} r={150 * merge} t={t} color={K.teal} />
          <Sparks at={T.complejas - 0.1} x={540} y={900} color={K.teal} n={12} dist={300} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 5. Un usuario abre un issue: el agente investiga el código y reproduce el bug
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(T.imaginate + 0.1, 150, 15);
  const ag = ease(t, T.agente - 0.2, 0.6);
  const look = ease(t, T.investiga - 0.1, 0.5);
  const bug = sp(T.reproducir, 200, 12);
  const scanY = 760 + Math.sin(t * 2.4) * 120;
  return (
    <AbsoluteFill>
      <GhCard x={540} y={790} w={900} h={560} p={card} kind="issue" title="El login no funciona">
        <CodeLines top={130} lines={[{ w: 55 }, { w: 70, ind: 1 }, { w: 40, ind: 2 }, { w: 62, ind: 2 }, { w: 30, ind: 1 }, { w: 48 }, { w: 66, ind: 1 }, { w: 36, ind: 2 }]} />
      </GhCard>
      {look > 0 ? <div style={{ position: "absolute", left: 120, right: 120, top: scanY, height: 8, background: `linear-gradient(90deg, transparent, ${K.teal}, transparent)`, boxShadow: `0 0 30px ${K.teal}`, opacity: look * (1 - ease(t, T.reproducir, 0.3)) }} /> : null}
      {ag > 0 ? <Agent x={1100 - ag * 290} y={470 + ag * 20} r={70} t={t} /> : null}
      {t > T.reproducir - 0.05 ? (
        <div style={{ transform: `scale(${bug})`, transformOrigin: "720px 900px", position: "absolute", inset: 0 }}>
          <Bug x={720} y={900} s={1.2} t={t} />
        </div>
      ) : null}
      {t > T.reproducir ? <Burst at={T.reproducir} x={720} y={900} color={K.red} r={220} /> : null}
    </AbsoluteFill>
  );
};

// 6. Alguien abre una PR: otra automatización la revisa y deja comentarios
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(T.pull - 0.3, 150, 15);
  const ag = ease(t, T.otra - 0.1, 0.6);
  return (
    <AbsoluteFill>
      <GhCard x={540} y={780} w={900} h={600} p={card} kind="pr" title="Nuevo login">
        <CodeLines top={130} lines={[{ w: 50 }, { w: 64, c: "-" }, { w: 70, c: "+" }, { w: 42, c: "+", ind: 1 }, { w: 58, c: "+", ind: 1 }, { w: 34 }, { w: 60, c: "-", ind: 1 }, { w: 72, c: "+", ind: 1 }]} />
      </GhCard>
      {ag > 0 ? <Agent x={-20 + ag * 170} y={500} r={64} t={t} color={GH_PURPLE} /> : null}
      <Comment at={T.comentarios - 0.1} x={260} y={820} w={640} t={t} />
      <Comment at={T.comentarios + 0.5} x={300} y={960} w={600} t={t} lines={1} />
    </AbsoluteFill>
  );
};

// 7. Puede empezar fuera: Sentry → GitHub (captura real con "All sentry tools")
const S7: React.FC = () => {
  const { t } = useT();
  const alert = ease(t, T.sentry - 0.2, 0.3);
  return (
    <AbsoluteFill>
      <Photo at={T.herramientas - 0.2} src={ref("auto1.jpg")} x={560} y={960} w={860} h={420} rot={3} pos="50% 25%" zoom={1.25} bg="#0D1117" />
      <Pop at={T.tiene - 0.1} style={{ left: 760, top: 470 }}>
        <Logo src={ref("github.svg")} size={170} />
      </Pop>
      <Pop at={T.sentry - 0.4} style={{ left: 130, top: 470 }}>
        <Logo src={ref("sentry.svg")} size={170} bg="#362D59" invert />
      </Pop>
      {alert > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {[0, 1, 2].map((i) => {
            const ph = ((t - T.sentry) * 1.2 + i / 3) % 1;
            return <circle key={i} cx={215} cy={555} r={90 + 120 * ph} fill="none" stroke={K.red} strokeWidth={6} opacity={(1 - ph) * alert} />;
          })}
        </svg>
      ) : null}
      <Arrow ax={320} ay={520} bx={740} by={530} p={ease(t, T.sentry + 0.2, 0.6)} color={K.teal} bend={-110} />
    </AbsoluteFill>
  );
};

// 8. Lo verdaderamente interesante: aprenden de sus resultados
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const g = sp(T.pero + 0.1, 140, 14);
  return (
    <AbsoluteFill>
      <Burst at={T.pero} x={540} y={780} color={K.amber} r={420} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.4 + 0.6 * g})`, transformOrigin: "540px 780px", opacity: clamp01(g * 2) }}>
        <Gear x={540} y={780} r={150} t={t} color={K.teal} />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {/* gráfica que sube = aprende */}
          <path d="M300 1080 L420 1020 L520 1050 L640 940 L780 860" stroke={GH_GREEN} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={700} strokeDashoffset={700 * (1 - ease(t, T.resultados, 0.8))} style={{ filter: `drop-shadow(0 0 14px ${GH_GREEN})` }} />
        </svg>
      </div>
      <Sparks at={T.pero + 0.1} x={540} y={780} color={K.amber} n={14} dist={360} />
    </AbsoluteFill>
  );
};

// 9. Comentarios ignorados → la automatización mira cómo le ha ido → propone una mejora
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const drops = [T.ignoran - 0.2, T.ignoran + 0.4, T.otraVez - 0.1];
  const look = ease(t, T.mirar - 0.2, 0.4);
  const prop = sp(T.proponerte, 170, 13);
  return (
    <AbsoluteFill>
      {/* papelera */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - look * 0.85 }}>
        <g transform="translate(540 1010)">
          <path d="M-110 -90 L110 -90 L90 110 Q88 126 72 126 L-72 126 Q-88 126 -90 110 Z" fill="#2b3157" stroke="#18222F" strokeWidth={8} />
          <rect x={-130} y={-118} width={260} height={30} rx={12} fill="#3a4170" stroke="#18222F" strokeWidth={8} />
          {[-50, 0, 50].map((x) => (
            <path key={x} d={`M${x} -60 L${x * 0.85} 96`} stroke="#18222F" strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      </svg>
      {drops.map((d, i) => {
        if (t < T.imagina + 0.25 + i * 0.25) return null;
        const fall = ease(t, d, 0.5);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, transform: `translate(0px, ${fall * (520 - i * 150)}px) scale(${1 - fall * 0.6}) rotate(${fall * (i - 1) * 25}deg)`, transformOrigin: "540px 560px", opacity: fall >= 1 ? 0 : 1 }}>
            <Comment at={T.imagina + 0.3 + i * 0.25} x={250} y={420 + i * 150} w={580} t={t} lines={2} faded={fall} />
          </div>
        );
      })}
      {look > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: look }}>
          <Agent x={300} y={620} r={80} t={t} />
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <g transform={`translate(${430 + Math.sin(t * 2) * 20} 640)`}>
              <circle r={60} fill="rgba(180,240,255,0.15)" stroke={CREAM} strokeWidth={12} />
              <path d="M42 42 L100 100" stroke={CREAM} strokeWidth={18} strokeLinecap="round" />
            </g>
          </svg>
        </div>
      ) : null}
      {t > T.proponerte - 0.05 ? (
        <div style={{ position: "absolute", left: 600, top: 520, width: 380, height: 300, borderRadius: 26, background: CREAM, transform: `scale(${prop}) rotate(${4 * prop}deg)`, transformOrigin: "790px 670px", boxShadow: `0 0 60px ${GH_GREEN}88, 0 30px 60px rgba(0,0,0,0.5)`, padding: 28, boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width={44} height={44} viewBox="-22 -22 44 44">
              <path d="M0 -18 L5 -5 L18 0 L5 5 L0 18 L-5 5 L-18 0 L-5 -5 Z" fill={GH_GREEN} />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#18222F" }}>MEJORA</div>
          </div>
          {[88, 70, 80].map((w, i) => (
            <div key={i} style={{ height: 14, width: `${w}%`, borderRadius: 7, background: i === 1 ? "#3fb95099" : "#b8bfd6", marginTop: 22 }} />
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. Un ciclo que mejora con la experiencia y que necesita tu aprobación
const S10: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const R = 230;
  const rot = t * 50;
  const loop = ease(t, T.ciclo - 0.2, 0.5);
  const okP = sp(T.eso - 0.1, 200, 12);
  const pressed = t > T.aprobacion + 0.2;
  const NODES = [
    { label: "HACE", c: K.teal },
    { label: "MIRA", c: K.amber },
    { label: "MEJORA", c: GH_GREEN },
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: loop * (1 - 0.6 * ease(t, T.eso, 0.4)), transform: `scale(${1 - 0.25 * ease(t, T.eso, 0.4)}) translateY(${-120 * ease(t, T.eso, 0.4)}px)`, transformOrigin: "540px 740px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <circle cx={540} cy={760} r={R} fill="none" stroke="rgba(180,240,255,0.35)" strokeWidth={8} strokeDasharray="30 22" strokeDashoffset={-t * 80} />
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`translate(540 760) rotate(${a + rot}) translate(${R} 0) rotate(90)`}>
              <path d="M-16 -12 L16 0 L-16 12 Z" fill={K.tealSoft} />
            </g>
          ))}
        </svg>
        {NODES.map((n, i) => {
          const a = (-90 + i * 120) * (Math.PI / 180);
          const p = sp(T.ciclo + i * 0.35, 200, 13);
          return (
            <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * R - 110, top: 760 + Math.sin(a) * R - 50, width: 220, height: 100, borderRadius: 50, background: n.c, color: "#18222F", fontFamily: SANS, fontWeight: 900, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: `0 0 40px ${n.c}88`, border: "5px solid #18222F" }}>
              {n.label}
            </div>
          );
        })}
        <Gear x={540} y={760} r={70} t={t} color={K.teal} />
      </div>
      {t > T.eso - 0.2 ? (
        <div style={{ position: "absolute", left: 540 - 250, top: 900, width: 500, height: 150, borderRadius: 75, background: pressed ? "#238636" : GH_GREEN, border: "6px solid #18222F", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: CREAM, transform: `scale(${okP * (pressed && t < T.aprobacion + 0.45 ? 0.92 : 1)})`, boxShadow: `0 ${pressed ? 6 : 16}px 0 #145c24, 0 0 60px ${GH_GREEN}88` }}>
          <svg width={60} height={60} viewBox="-30 -30 60 60">
            <path d="M-18 0 L-5 13 L19 -13" stroke={CREAM} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          APROBAR
        </div>
      ) : null}
      {pressed ? <Sparks at={T.aprobacion + 0.2} x={540} y={975} color={GH_GREEN} n={14} dist={340} /> : null}
    </AbsoluteFill>
  );
};

// 11. De tareas repetitivas a procesos que razonan
const S11: React.FC = () => {
  const { t } = useT();
  const shift = ease(t, T.delegar - 0.2, 0.5);
  return (
    <AbsoluteFill>
      {/* cinta con cajas idénticas */}
      <Abs style={{ inset: 0, opacity: 1 - shift * 0.75, transform: `translateY(${shift * 260}px) scale(${1 - shift * 0.3})`, transformOrigin: "540px 760px" }}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 830, height: 40, borderRadius: 20, background: "#2b3157", border: "5px solid #18222F" }} />
        {Array.from({ length: 7 }).map((_, i) => {
          const x = ((i * 180 + (t - T.cambia) * 220) % 1260) - 120;
          return <div key={i} style={{ position: "absolute", left: x, top: 700, width: 130, height: 130, borderRadius: 18, background: K.amber, border: "6px solid #18222F", boxShadow: "inset -14px -14px 0 rgba(0,0,0,0.18)" }} />;
        })}
        <Label at={T.repetitivas - 0.3} x={540} y={600}>
          REPETITIVAS
        </Label>
      </Abs>
      {shift > 0 ? (
        <Abs style={{ inset: 0, opacity: shift, transform: `scale(${0.6 + 0.4 * shift})`, transformOrigin: "540px 700px" }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <g transform="translate(540 700)" style={{ filter: `drop-shadow(0 0 ${30 + 10 * Math.sin(t * 4)}px #ffb3c8)` }}>
              <path d="M0 -150 C-80 -190 -170 -150 -165 -66 C-222 -33 -206 74 -148 90 C-148 165 -58 190 0 148 C58 190 148 165 148 90 C206 74 222 -33 165 -66 C170 -150 80 -190 0 -150 Z" fill="#ffb3c8" stroke="#18222F" strokeWidth={10} />
              <path d="M0 -146 L0 146" stroke="#18222F" strokeWidth={8} />
              <path d="M-110 -70 Q-70 -100 -40 -60 Q-10 -20 -60 10 M-120 40 Q-80 20 -50 60 M60 -80 Q100 -110 130 -60 M50 20 Q90 -10 130 40" stroke="#d9668a" strokeWidth={9} fill="none" strokeLinecap="round" />
            </g>
          </svg>
          {[0, 1, 2, 3].map((i) => (
            <Agent key={i} x={540 + Math.cos(t * 0.8 + i * 1.57) * 330} y={700 + Math.sin(t * 0.8 + i * 1.57) * 220} r={36} t={t + i} />
          ))}
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 12. Próximo vídeo: varios agentes coordinados en un mismo proyecto
const S12: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const many = ease(t, T.coordinar - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Pop at={T.espera - 0.1} style={{ left: 540, top: 520, transform: "translate(-50%,-50%) rotate(-4deg)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#18222F", background: K.amber, borderRadius: 16, padding: "10px 28px", border: "5px solid #18222F", whiteSpace: "nowrap" }}>PARTE 2</div>
      </Pop>
      {/* carpeta del proyecto */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 820) scale(${sp(T.espera + 0.2, 150, 14)})`}>
          <path d="M-170 -110 L-60 -110 L-30 -80 L170 -80 L170 120 L-170 120 Z" fill="#e8b44a" stroke="#18222F" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-170 -50 L170 -50 L170 120 L-170 120 Z" fill="#f4c95d" stroke="#18222F" strokeWidth={8} strokeLinejoin="round" />
        </g>
      </svg>
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2 + t * 0.6;
        const p = clamp01(many * 1.8 - i * 0.15);
        return p > 0 ? <Agent key={i} x={540 + Math.cos(a) * 320 * p} y={830 + Math.sin(a) * 210 * p} r={48} t={t + i} color={i % 2 ? GH_PURPLE : K.teal} /> : null;
      })}
    </AbsoluteFill>
  );
};

// 13. ¿Confiarías…? + Sígueme con la mascota de avatar
const S13: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.confiarias - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.y - 0.2 },
  { C: S3, from: A("en", 0) - 0.25 },
  { C: S4, from: T.hasta - 0.25 },
  { C: S5, from: T.imaginate - 0.25 },
  { C: S6, from: T.o - 0.25 },
  { C: S7, from: T.tiene - 0.4 },
  { C: S8, from: T.pero - 0.25 },
  { C: S9, from: T.imagina - 0.25 },
  { C: S10, from: T.ciclo - 0.85 },
  { C: S11, from: T.cambia - 0.4 },
  { C: S12, from: T.espera - 0.4 },
  { C: S13, from: T.confiarias - 0.25 },
];
export const SCENE_STARTS = SCENES.map((s) => s.from);

export const GH1Reel: React.FC = () => (
  <Frame scenes={SCENES} dur={DURATION} TopWords={TopWords} Presenter={Presenter} audio={timing.placeholder ? null : <Audio src={staticFile("mix/gh1.wav")} />} />
);
