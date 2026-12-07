// Copilot Fusion en 30 s (versión corta del Reel 3 de GitHub Universe, 2026-10-31).
// Voz: ElevenLabs Emilio, aprobada por Adnan. Guion: guiones/github-fusion-30s.md. Reutiliza piezas de GH3Reel.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, ease, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import timingJson from "../ghf.timing.json";
import envJson from "../ghf.env.json";
import { Arrow, CREAM, Frame, GH_DARK, GH_GREEN, GH_PURPLE, Mark, Photo, Sc, Stamp, makeAt, makePresenter, makeTopWords, ref } from "./common";
import { Brain, Paper, Tag } from "./GH3Reel";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeAt(timing);

const T = {
  github: A("github"),
  decide: A("decide"),
  gpt: A("gpt"),
  claude: A("claude"),
  gemini: A("gemini"),
  cada: A("cada"),
  nuevo: A("nuevo"),
  vas: A("vas"),
  pero: A("pero"),
  lanzar: A("lanzar"),
  fusion: A("fusion"),
  segun: A("segun"),
  github3: A("github", 2),
  dos: A("dos"),
  mitad: A("mitad"),
  como: A("como"),
  eliges: A("eliges"),
  fusion2: A("fusion", 1),
  esfuerzo: A("esfuerzo"),
  elige: A("elige"),
  tarea: A("tarea"),
  rapido: A("rapido"),
  facil: A("facil"),
  varios: A("varios"),
  revisandose: A("revisandose"),
  dificil: A("dificil"),
  mejor2: A("mejor", 1),
  una: A("una"),
  sola: A("sola"),
  te: A("te"),
  sigueme: A("sigueme"),
};

const Presenter = makePresenter(timing, ENV, [
  { at: 0, g: "shrug" },
  { at: T.github - 0.1, g: "point" },
  { at: T.gpt, g: "explain" },
  { at: T.vas, g: "shrug" },
  { at: T.pero, g: "cheer" },
  { at: T.segun, g: "point" },
  { at: T.mitad, g: "cheer" },
  { at: T.como, g: "explain" },
  { at: T.elige, g: "point" },
  { at: T.varios, g: "explain" },
  { at: T.mejor2, g: "cheer" },
  { at: T.te, g: "shrug" },
  { at: T.sigueme, g: "wave" },
]);

const TopWords = makeTopWords(
  timing,
  ["mejor", "programar", "github", "gpt", "claude", "gemini", "nuevo", "ciegas", "fusion", "dos", "mitad", "esfuerzo", "modelo", "rapido", "facil", "varios", "dificil", "sola", "fias", "sigueme"],
  /^(GPT|Claude|Gemini|GitHub|Copilot|Fusion|IA|noticiasde)/,
);

const MODELS = [
  { n: "GPT", c: "#7ee0b8" },
  { n: "Claude", c: "#ffb37a" },
  { n: "Gemini", c: "#9db8ff" },
];

// tarjeta de modelo (cerebro + nombre)
const Card: React.FC<{ x: number; y: number; s: number; rot?: number; n: string; c: string; t: number; o?: number; hot?: number }> = ({ x, y, s, rot = 0, n, c, t, o = 1, hot = 0 }) =>
  s <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x - 140, top: y - 180, width: 280, height: 360, borderRadius: 34, background: "#141a33", border: `6px solid ${c}`, boxShadow: `0 0 ${40 + hot * 50}px ${c}${hot > 0.5 ? "cc" : "66"}, 0 30px 60px rgba(0,0,0,0.5)`, transform: `scale(${s}) rotate(${rot}deg)`, opacity: o }}>
      <Brain x={140} y={140} s={1.2} color={c} t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 48, color: CREAM }}>{n}</div>
    </div>
  );

const shake = (t: number, at: number, amp = 18) => {
  const k = Math.max(0, 1 - (t - at) / 0.4);
  return t < at || k <= 0 ? "none" : `translate(${Math.sin(t * 90) * amp * k}px, ${Math.cos(t * 70) * amp * k}px)`;
};

const FusionBtn: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) =>
  s <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x - 280, top: y - 85, width: 560, height: 170, borderRadius: 85, background: `linear-gradient(90deg, #7ee0b8, #9db8ff, ${GH_PURPLE}, #ffb37a)`, border: "6px solid #18222F", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${s})`, boxShadow: `0 0 ${60 + 20 * Math.sin(t * 4)}px ${GH_PURPLE}` }}>
      <Img src={ref("githubcopilot.svg")} style={{ width: 80, height: 80 }} />
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#18222F", letterSpacing: 2 }}>FUSION</div>
    </div>
  );

// 1. Gancho: ruleta de modelos girando + "?" ... y GitHub cae encima
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const gh = sp(T.github - 0.15, 220, 11);
  const spin = t * 5.5 * (1 - ease(t, T.github - 0.1, 0.6) * 0.8);
  const q = sp(0.1, 200, 10);
  return (
    <AbsoluteFill style={{ transform: shake(t, T.github) }}>
      {MODELS.map((m, i) => {
        const a = spin + (i * Math.PI * 2) / 3;
        const z = (Math.cos(a) + 1) / 2;
        return <Card key={i} x={540 + Math.sin(a) * 300} y={820 + Math.cos(a) * 40} s={sp(0.02 + i * 0.12, 200, 12) * (0.55 + 0.35 * z) * (1 - gh * 0.25)} n={m.n} c={m.c} t={t} o={0.5 + 0.5 * z} />;
      })}
      {t < T.github ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: K.amber, textShadow: `0 0 40px ${K.amber}`, transform: `scale(${q * (1 + 0.08 * Math.sin(t * 9))})` }}>?</div>
      ) : null}
      <Burst at={T.github - 0.1} x={540} y={600} color={GH_PURPLE} r={420} />
      {gh > 0.01 ? (
        <div style={{ position: "absolute", left: 540 - 130, top: 470, width: 260, height: 260, borderRadius: 130, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${gh}) rotate(${(1 - gh) * -30}deg)`, boxShadow: `0 0 70px ${GH_PURPLE}` }}>
          <Img src={ref("github.svg")} style={{ width: 190, height: 190 }} />
        </div>
      ) : null}
      {t > T.decide ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540 455) scale(${sp(T.decide, 220, 11)})`} style={{ filter: `drop-shadow(0 0 20px ${K.amber})` }}>
            <path d="M-90 30 L-110 -50 L-50 -10 L0 -70 L50 -10 L110 -50 L90 30 Z" fill={K.amber} stroke="#18222F" strokeWidth={8} strokeLinejoin="round" />
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 2. ¿GPT? ¿Claude? ¿Gemini? Cada semana uno nuevo... y vas cambiando a ciegas
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ats = [T.gpt, T.claude, T.gemini];
  const blind = t > T.vas - 0.1;
  const hop = Math.floor(Math.max(0, t - T.vas) / 0.22) % 3;
  const news = [0, 1, 2, 3, 4].map((i) => ({ at: T.cada + i * 0.22, x: 140 + i * 200, c: ["#ff8fb3", "#ffe08a", "#8fe3ff", "#c7a2ff", "#a6f0a0"][i] }));
  return (
    <AbsoluteFill>
      {MODELS.map((m, i) => {
        const cur = t > ats[i] - 0.1 && (i === 2 || t < ats[i + 1] - 0.1);
        const shuffle = blind ? Math.sin(t * 7 + i * 2.1) * 40 : 0;
        return <Card key={i} x={220 + i * 320 + shuffle} y={760} s={sp(ats[i] - 0.15, 220, 11) * (cur && !blind ? 1 : 0.8)} rot={(i - 1) * 6} n={m.n} c={m.c} t={t} hot={(cur && !blind) || (blind && hop === i) ? 1 : 0} />;
      })}
      {news.map((n, i) => (
        <div key={i} style={{ position: "absolute", left: n.x - 60, top: 1010, width: 120, height: 120, borderRadius: 24, background: "#141a33", border: `5px solid ${n.c}`, transform: `scale(${sp(n.at, 220, 11) * 0.95}) rotate(${(i - 2) * 7}deg)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px ${n.c}88` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 26, color: "#18222F", background: n.c, borderRadius: 10, padding: "2px 8px" }}>NEW</div>
        </div>
      ))}
      {blind ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(${220 + hop * 320 + 60} ${860})`}>
            <path d="M0 0 L0 64 L16 50 L28 76 L40 70 L28 46 L50 46 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} strokeLinejoin="round" />
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 3. Re-gancho: Pero GitHub acaba de lanzar Copilot Fusion (captura real) + sacudida
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <AbsoluteFill style={{ transform: shake(t, T.pero, 22) }}>
      <Burst at={T.pero - 0.05} x={540} y={780} color={K.amber} r={460} />
      <Photo at={T.pero} src={ref("universe1.png")} x={430} y={560} w={560} h={294} rot={-6} />
      <Photo at={T.lanzar - 0.2} src={ref("fusion2.png")} x={590} y={850} w={860} h={451} rot={3} bg={GH_DARK} glow={`${GH_PURPLE}aa`} />
      <Stamp at={T.fusion} x={800} y={1110} color={K.red} size={70}>
        NUEVO
      </Stamp>
      <Sparks at={T.fusion} x={590} y={850} color={GH_PURPLE} n={14} dist={420} />
    </AbsoluteFill>
  );
};

// 4. Según GitHub: a dos puntos de los mejores... a mitad de coste
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const bars = ease(t, T.segun, 0.8);
  const H = 380;
  return (
    <AbsoluteFill style={{ transform: shake(t, T.mitad, 16) }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={170} y1={1080} x2={910} y2={1080} stroke="#c9d3f5" strokeWidth={6} />
        <rect x={250} y={1080 - H * bars} width={220} height={H * bars} rx={18} fill="#9db8ff" stroke="#18222F" strokeWidth={6} />
        <rect x={610} y={1080 - H * (60 / 62) * bars} width={220} height={H * (60 / 62) * bars} rx={18} fill={GH_PURPLE} stroke="#18222F" strokeWidth={6} style={{ filter: `drop-shadow(0 0 30px ${GH_PURPLE})` }} />
      </svg>
      {bars > 0.85 ? (
        <>
          <div style={{ position: "absolute", left: 250, width: 220, top: 1080 - H - 90, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: CREAM }}>62</div>
          <div style={{ position: "absolute", left: 610, width: 220, top: 1080 - H * (60 / 62) - 90, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: CREAM, transform: `scale(${1 + 0.25 * Math.max(0, 1 - Math.abs(t - T.dos - 0.1) / 0.3)})` }}>60</div>
          <div style={{ position: "absolute", left: 250, width: 220, top: 1100, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: CREAM }}>Los mejores</div>
          <div style={{ position: "absolute", left: 610, width: 220, top: 1100, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: CREAM }}>Fusion Max</div>
        </>
      ) : null}
      {t > T.github3 - 0.1 ? (
        <div style={{ position: "absolute", left: 760, top: 430, transform: `scale(${sp(T.github3 - 0.1)}) rotate(8deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: CREAM, background: "rgba(10,14,40,0.8)", border: `2px solid ${K.amber}`, borderRadius: 14, padding: "6px 14px" }}>
          según GitHub
        </div>
      ) : null}
      <Stamp at={T.mitad} x={520} y={500} color={GH_GREEN} size={84}>
        ½ COSTE
      </Stamp>
    </AbsoluteFill>
  );
};

// 5. ¿Cómo lo hace? Eliges Fusion (selector real) y el esfuerzo (dial)
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const dial = sp(T.esfuerzo - 0.3, 180, 13);
  const ang = -60 + 120 * ease(t, T.esfuerzo, 0.7);
  return (
    <AbsoluteFill>
      <Photo at={T.como - 0.1} src={ref("fusion1.png")} x={540} y={600} w={860} h={420} rot={-2} bg={GH_DARK} pos="28% 90%" zoom={1.7} glow={t > T.fusion2 - 0.1 ? `${GH_PURPLE}aa` : undefined} />
      {t > T.fusion2 - 0.1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(700 ${700 - 30 * ease(t, T.fusion2 - 0.4, 0.3)})`}>
            <path d="M0 0 L0 64 L16 50 L28 76 L40 70 L28 46 L50 46 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} strokeLinejoin="round" />
          </g>
        </svg>
      ) : null}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 1120) scale(${dial * 0.7})`}>
          <path d="M-260 0 A260 260 0 0 1 -130 -225" stroke="#7ee0b8" strokeWidth={60} fill="none" />
          <path d="M-130 -225 A260 260 0 0 1 130 -225" stroke={K.amber} strokeWidth={60} fill="none" />
          <path d="M130 -225 A260 260 0 0 1 260 0" stroke={K.red} strokeWidth={60} fill="none" />
          <g transform={`rotate(${ang})`}>
            <path d="M-14 0 L0 -220 L14 0 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} />
          </g>
          <circle r={40} fill={CREAM} stroke="#18222F" strokeWidth={8} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 6. Él elige el modelo: rápido para lo fácil, varios revisándose para lo difícil
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fanL = ease(t, T.rapido - 0.3, 0.4);
  const fanR = ease(t, T.varios - 0.3, 0.4);
  const pass = ease(t, T.revisandose, 0.5) - ease(t, T.dificil, 0.5);
  return (
    <AbsoluteFill>
      <FusionBtn x={540} y={520} s={sp(T.elige - 0.2, 200, 12) * 0.75} t={t} />
      <Arrow ax={450} ay={600} bx={280} by={760} p={fanL} color={K.amber} bend={40} />
      <Arrow ax={630} ay={600} bx={800} by={760} p={fanR} color={K.tealSoft} bend={-40} />
      {fanL > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(170 880) scale(${sp(T.rapido - 0.1, 220, 12)})`} style={{ filter: `drop-shadow(0 0 20px ${K.amber})` }}>
            <path d="M8 -60 L-36 8 L-4 8 L-14 60 L36 -12 L4 -12 Z" fill={K.amber} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
          </g>
        </svg>
      ) : null}
      <Brain x={300} y={880} s={0.85} color="#7ee0b8" t={t} p={sp(T.rapido - 0.2, 200, 12)} />
      <Tag at={T.facil - 0.1} x={260} y={1050} color="#7ee0b8">
        FÁCIL
      </Tag>
      <Brain x={720} y={860} s={0.7} color="#ffb37a" t={t} p={sp(T.varios - 0.2, 200, 12)} />
      <Brain x={900} y={860} s={0.7} color="#9db8ff" t={t} p={sp(T.varios, 200, 12)} />
      <Paper x={720 + pass * 180} y={1000} p={sp(T.revisandose - 0.2, 200, 12) * 0.45} rot={pass * 10} lines={t > T.dificil + 0.3 ? [GH_GREEN, GH_GREEN, GH_GREEN, GH_GREEN] : ["#9aa3c4", K.red, "#9aa3c4", K.red]} />
      {t > T.dificil + 0.3 ? <Mark x={880} y={980} p={sp(T.dificil + 0.3, 220, 12)} ok r={40} /> : null}
      <Tag at={T.dificil - 0.1} x={820} y={1110} color={K.red}>
        DIFÍCIL
      </Tag>
    </AbsoluteFill>
  );
};

// 7. La mejor IA ya no es una sola: las tres tarjetas se funden en FUSION
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fuse = ease(t, T.mejor2 + 0.25, 0.5);
  return (
    <AbsoluteFill>
      {MODELS.map((m, i) => {
        const x0 = 220 + i * 320;
        return <Card key={i} x={x0 + (540 - x0) * fuse} y={800} s={sp(T.mejor2 - 0.3 + i * 0.08, 220, 12) * (0.85 - 0.6 * fuse)} rot={(i - 1) * 8 * (1 - fuse)} n={m.n} c={m.c} t={t} o={1 - fuse} />;
      })}
      <FusionBtn x={540} y={800} s={sp(T.mejor2 + 0.55, 180, 11)} t={t} />
      <Sparks at={T.mejor2 + 0.6} x={540} y={800} color={GH_PURPLE} n={16} dist={420} />
    </AbsoluteFill>
  );
};

// 8. ¿Te fías? + Sígueme
const S8: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.te - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.gpt - 0.2 },
  { C: S3, from: T.pero - 0.15 },
  { C: S4, from: T.segun - 0.2 },
  { C: S5, from: T.como - 0.2 },
  { C: S6, from: T.elige - 0.25 },
  { C: S7, from: T.mejor2 - 0.3 },
  { C: S8, from: T.te - 0.2 },
];
export const SCENE_STARTS = SCENES.map((s) => s.from);

export const GHFReel: React.FC = () => (
  <Frame scenes={SCENES} dur={DURATION} TopWords={TopWords} Presenter={Presenter} audio={<Audio src={staticFile("mix/ghf.wav")} />} />
);
