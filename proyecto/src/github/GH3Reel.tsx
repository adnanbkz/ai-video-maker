// Serie GitHub Universe 2026 · Reel 3/3: Copilot Fusion, Code Review Max y Agent Merge (2026-10-30).
// Voz: ElevenLabs (Juanjo), aprobada por Adnan. Guion: guiones/github-copilot-fusion.md.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import timingJson from "../gh3.timing.json";
import envJson from "../gh3.env.json";
import { Agent, Arrow, CREAM, CodeLines, Frame, GH_DARK, GH_GREEN, GH_PURPLE, GhCard, Label, Logo, Mark, Photo, Pop, Sc, Stamp, makeAt, makePresenter, makeTopWords, ref } from "./common";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeAt(timing);

const T = {
  claude: A("claude"),
  gemini: A("gemini"),
  elegir: A("elegir"),
  funciona: A("funciona"),
  en: A("en"),
  universe: A("universe"),
  fusion: A("fusion"),
  disponible: A("disponible"),
  idea: A("idea"),
  eliges: A("eliges"),
  decide: A("decide"),
  combinacion: A("combinacion"),
  problemas: A("problemas"),
  imagina: A("imagina"),
  explicar: A("explicar"),
  unico: A("unico"),
  rapido: A("rapido"),
  pero: A("pero"),
  complicado: A("complicado"),
  escribe: A("escribe"),
  revisa: A("revisa"),
  corrige: A("corrige"),
  o: A("o", 1),
  barato: A("barato"),
  intenta: A("intenta"),
  bueno: A("bueno"),
  potente: A("potente"),
  mano: A("mano"),
  ademas: A("ademas"),
  standard: A("standard"),
  high: A("high"),
  max: A("max"),
  rapidez: A("rapidez"),
  razonamiento: A("razonamiento"),
  segun: A("segun", 1),
  dos: A("dos"),
  mitad: A("mitad"),
  siempre: A("siempre"),
  quedado: A("quedado"),
  code: A("code"),
  profundo: A("profundo", 1),
  agent: A("agent"),
  vigila: A("vigila"),
  arreglar: A("arreglar"),
  direccion: A("direccion"),
  genera: A("genera"),
  revisa2: A("revisa", 1),
  entregar: A("entregar"),
  supervisar: A("supervisar"),
  tu: A("tu", -1),
  sigueme: A("sigueme"),
};

const Presenter = makePresenter(timing, ENV, [
  { at: 0, g: "shrug" },
  { at: T.funciona - 4, g: "point" },
  { at: T.en, g: "explain" },
  { at: T.disponible, g: "cheer" },
  { at: T.idea, g: "explain" },
  { at: T.imagina, g: "point" },
  { at: T.pero, g: "explain" },
  { at: T.o, g: "point" },
  { at: T.potente, g: "cheer" },
  { at: T.ademas, g: "explain" },
  { at: T.segun, g: "point" },
  { at: T.mitad, g: "cheer" },
  { at: T.quedado, g: "explain" },
  { at: T.agent, g: "point" },
  { at: T.direccion, g: "explain" },
  { at: T.supervisar, g: "point" },
  { at: T.tu, g: "shrug" },
  { at: T.sigueme, g: "wave" },
]);

const TopWords = makeTopWords(
  timing,
  ["gpt", "claude", "gemini", "elegir", "universe", "fusion", "disponible", "modelo", "combinacion", "sencillo", "rapido", "complicado", "revisa", "corrige", "barato", "potente", "esfuerzo", "standard", "high", "max", "mitad", "review", "merge", "conflictos", "supervisar", "sigueme"],
  /^(GPT|Claude|Gemini|GitHub|Universe|Copilot|Fusion|IA|Standard|High|Max|Code|Review|Agent|Merge|noticiasde)/,
);

// ---------- piezas propias ----------
// Cerebro (un modelo de IA) con color
export const Brain: React.FC<{ x: number; y: number; s?: number; color?: string; t: number; p?: number; dim?: number }> = ({ x, y, s = 1, color = "#ffb3c8", t, p = 1, dim = 0 }) =>
  p <= 0 ? null : (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y + Math.sin(t * 2.5 + x) * 6}) scale(${s * p})`} style={{ filter: `drop-shadow(0 0 ${16 + 6 * Math.sin(t * 3)}px ${color}) grayscale(${dim})`, opacity: 1 - dim * 0.5 }}>
        <path d="M0 -60 C-32 -76 -68 -60 -66 -26 C-89 -13 -82 30 -59 36 C-59 66 -23 76 0 59 C23 76 59 66 59 36 C82 30 89 -13 66 -26 C68 -60 32 -76 0 -60 Z" fill={color} stroke="#18222F" strokeWidth={7} />
        <path d="M0 -58 L0 58" stroke="#18222F" strokeWidth={6} />
        <path d="M-44 -28 Q-28 -40 -16 -24 Q-4 -8 -24 4 M-48 16 Q-32 8 -20 24 M24 -32 Q40 -44 52 -24 M20 8 Q36 -4 52 16" stroke="rgba(0,0,0,0.28)" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );

// Hoja de papel con líneas
export const Paper: React.FC<{ x: number; y: number; p: number; rot?: number; lines?: string[] }> = ({ x, y, p, rot = 0, lines = ["#9aa3c4", "#9aa3c4", "#9aa3c4", "#9aa3c4"] }) =>
  p <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 110, top: y - 140, width: 220, height: 280, borderRadius: 14, background: CREAM, boxShadow: "0 20px 40px rgba(0,0,0,0.45)", transform: `scale(${p}) rotate(${rot}deg)`, padding: 26, boxSizing: "border-box" }}>
      {lines.map((c, i) => (
        <div key={i} style={{ height: 14, width: `${[88, 70, 80, 56][i % 4]}%`, borderRadius: 7, background: c, marginBottom: 26 }} />
      ))}
    </div>
  );

export const Tag: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color: string }> = ({ at, x, y, children, color }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%) rotate(-3deg)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#18222F", background: color, borderRadius: 16, padding: "8px 28px", border: "5px solid #18222F", whiteSpace: "nowrap", boxShadow: `0 0 30px ${color}88` }}>{children}</div>
  </Pop>
);

// ---------- escenas ----------

// 1. ¿GPT, Claude, Gemini…? Ruleta de modelos que se funde en un único botón FUSION
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fuse = ease(t, T.elegir - 0.2, 0.6);
  const cards = [
    { at: 0.05, n: "GPT", c: "#7ee0b8" },
    { at: T.claude - 0.1, n: "Claude", c: "#ffb37a" },
    { at: T.gemini - 0.1, n: "Gemini", c: "#9db8ff" },
  ];
  const btn = sp(T.elegir + 0.3, 180, 12);
  return (
    <AbsoluteFill>
      {cards.map((c, i) => {
        const p = sp(c.at, 200, 12);
        const x0 = 220 + i * 320;
        const x = x0 + (540 - x0) * fuse;
        const wob = Math.sin(t * 6 + i * 2) * 8 * (1 - fuse);
        return (
          <div key={i} style={{ position: "absolute", left: x - 140, top: 640 + wob, width: 280, height: 360, borderRadius: 34, background: "#141a33", border: `6px solid ${c.c}`, boxShadow: `0 0 40px ${c.c}66, 0 30px 60px rgba(0,0,0,0.5)`, transform: `scale(${p * (1 - fuse * 0.7)}) rotate(${(i - 1) * 8 * (1 - fuse)}deg)`, opacity: 1 - fuse }}>
            <Brain x={140} y={140} s={1.2} color={c.c} t={t} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 48, color: CREAM }}>{c.n}</div>
          </div>
        );
      })}
      {t > T.elegir + 0.25 ? (
        <>
          <div style={{ position: "absolute", left: 540 - 280, top: 740, width: 560, height: 170, borderRadius: 85, background: `linear-gradient(90deg, #7ee0b8, #9db8ff, ${GH_PURPLE}, #ffb37a)`, border: "6px solid #18222F", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${btn})`, boxShadow: `0 0 ${60 + 20 * Math.sin(t * 4)}px ${GH_PURPLE}` }}>
            <Img src={ref("githubcopilot.svg")} style={{ width: 80, height: 80 }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#18222F", letterSpacing: 2 }}>FUSION</div>
          </div>
          <Sparks at={T.elegir + 0.3} x={540} y={825} color={GH_PURPLE} n={14} dist={360} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 2. Universe 2026: Copilot Fusion ya disponible para todos (captura real)
const S2: React.FC = () => (
  <AbsoluteFill>
    <Photo at={T.universe - 0.2} src={ref("universe1.png")} x={480} y={580} w={640} h={336} rot={-5} />
    <Photo at={T.fusion - 0.2} src={ref("fusion2.png")} x={590} y={860} w={840} h={441} rot={3} bg={GH_DARK} />
    <Stamp at={T.disponible} x={560} y={1100} color={GH_GREEN} size={62}>
      PARA TODOS
    </Stamp>
  </AbsoluteFill>
);

// 3. Eliges Fusion en el selector y el sistema decide qué modelo(s) usar
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fan = ease(t, T.decide - 0.1, 0.6);
  const comb = ease(t, T.combinacion - 0.1, 0.5);
  const xs = [260, 540, 820];
  return (
    <AbsoluteFill>
      <Photo at={T.idea - 0.1} src={ref("fusion1.png")} x={540} y={640} w={860} h={440} rot={-2} bg={GH_DARK} pos="28% 90%" zoom={1.7} glow={t > T.eliges ? `${GH_PURPLE}aa` : undefined} />
      {fan > 0
        ? xs.map((x, i) => (
            <React.Fragment key={i}>
              <Arrow ax={540} ay={880} bx={x} by={1000} p={fan} color={K.tealSoft} bend={-20} />
              <Brain x={x} y={1050} s={0.7} color={["#7ee0b8", "#ffb37a", "#9db8ff"][i]} t={t} p={sp(T.decide + 0.1 + i * 0.12, 200, 12)} dim={i === 1 || comb > 0.5 ? 0 : 0.8} />
            </React.Fragment>
          ))
        : null}
    </AbsoluteFill>
  );
};

// 4. Algo sencillo: un solo modelo, respuesta rápida (estrategia "Single")
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const go = ease(t, T.unico - 0.1, 0.5);
  const ok = sp(T.rapido - 0.1, 220, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 120, top: 560, width: 380, height: 220, borderRadius: 26, background: GH_DARK, border: "4px solid #30363d", transform: `scale(${sp(T.imagina + 0.3)})`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
        <CodeLines top={24} left={10} size={13} lines={[{ w: 60 }, { w: 75, ind: 1 }, { w: 50, ind: 1 }, { w: 30 }]} />
      </div>
      <Arrow ax={510} ay={680} bx={690} by={760} p={go} color={K.tealSoft} bend={-80} />
      <Brain x={800} y={820} s={1.2} color="#7ee0b8" t={t} p={sp(T.explicar + 0.4, 200, 12)} />
      {t > T.rapido - 0.15 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(800 1030) scale(${ok})`} style={{ filter: `drop-shadow(0 0 20px ${K.amber})` }}>
            <path d="M8 -60 L-36 8 L-4 8 L-14 60 L36 -12 L4 -12 Z" fill={K.amber} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
          </g>
        </svg>
      ) : null}
      <Tag at={T.unico} x={540} y={1110} color="#7ee0b8">
        SINGLE
      </Tag>
    </AbsoluteFill>
  );
};

// 5. Algo complicado: uno escribe, otro revisa, el primero corrige ("Critique")
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const write = sp(T.escribe - 0.1, 200, 13);
  const pass = ease(t, T.revisa - 0.4, 0.5);
  const back = ease(t, T.corrige - 0.4, 0.5);
  const px = 300 + pass * 480 - back * 480;
  const marked = t > T.revisa;
  const fixed = t > T.corrige + 0.1;
  return (
    <AbsoluteFill>
      <Burst at={T.complicado} x={540} y={760} color={K.red} r={300} />
      <Brain x={260} y={620} s={1} color="#ffb37a" t={t} p={sp(T.complicado, 200, 12)} />
      <Brain x={820} y={620} s={1} color="#9db8ff" t={t} p={sp(T.complicado + 0.3, 200, 12)} />
      <Paper x={px} y={930} p={write} rot={(pass - back) * 6} lines={fixed ? [GH_GREEN, GH_GREEN, GH_GREEN, GH_GREEN] : marked ? ["#9aa3c4", K.red, "#9aa3c4", K.red] : undefined} />
      {fixed ? <Mark x={px + 90} y={830} p={sp(T.corrige + 0.1, 220, 12)} ok r={50} /> : null}
      <Label at={T.escribe} x={260} y={480}>
        ESCRIBE
      </Label>
      <Label at={T.revisa} x={820} y={480}>
        REVISA
      </Label>
      <Tag at={T.revisa + 0.3} x={540} y={1110} color="#9db8ff">
        CRITIQUE
      </Tag>
    </AbsoluteFill>
  );
};

// 6. Uno barato lo intenta; si no basta, escala a uno más potente ("Cascade")
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fail = sp(T.bueno - 0.1, 220, 12);
  const up = ease(t, T.bueno + 0.4, 0.8);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M120 1060 L420 1060 L420 900 L700 900 L700 740 L980 740" stroke="#c9d3f5" strokeWidth={14} fill="none" strokeLinejoin="round" opacity={0.6} />
      </svg>
      <Brain x={270} y={970} s={0.7} color="#7ee0b8" t={t} p={sp(T.barato - 0.3, 200, 12)} />
      <Label at={T.barato} x={270} y={1110} color="#7ee0b8">
        $
      </Label>
      {t > T.bueno - 0.15 && up < 1 ? <Mark x={380} y={860} p={fail * (1 - up)} ok={false} r={44} /> : null}
      <Arrow ax={330} ay={880} bx={790} by={600} p={up} color={K.amber} bend={-160} />
      <Brain x={840} y={620} s={1.3} color="#9db8ff" t={t} p={sp(T.potente - 0.6, 180, 12)} />
      {t > T.potente ? <Mark x={960} y={500} p={sp(T.potente, 220, 12)} ok r={46} /> : null}
      <Label at={T.potente - 0.4} x={840} y={800} color="#9db8ff">
        $$$
      </Label>
      <Tag at={T.intenta} x={540} y={470} color={K.amber}>
        CASCADE
      </Tag>
    </AbsoluteFill>
  );
};

// 7. Nivel de esfuerzo: Standard, High o Max (selector real + dial)
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const lvl = t >= T.max - 0.1 ? 2 : t >= T.high - 0.1 ? 1 : 0;
  const ang = -60 + 60 * ease(t, T.high - 0.2, 0.3) + 60 * ease(t, T.max - 0.2, 0.3);
  const dial = sp(T.ademas, 160, 14);
  const r = ease(t, T.rapidez - 0.2, 0.4);
  const deep = ease(t, T.razonamiento - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 860) scale(${dial})`}>
          <path d="M-260 0 A260 260 0 0 1 260 0" stroke="#2b3157" strokeWidth={60} fill="none" />
          <path d="M-260 0 A260 260 0 0 1 -130 -225" stroke="#7ee0b8" strokeWidth={60} fill="none" opacity={lvl >= 0 ? 1 : 0.3} />
          <path d="M-130 -225 A260 260 0 0 1 130 -225" stroke={K.amber} strokeWidth={60} fill="none" opacity={lvl >= 1 ? 1 : 0.25} />
          <path d="M130 -225 A260 260 0 0 1 260 0" stroke={K.red} strokeWidth={60} fill="none" opacity={lvl >= 2 ? 1 : 0.25} />
          <g transform={`rotate(${ang})`}>
            <path d="M-14 0 L0 -220 L14 0 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} />
          </g>
          <circle r={40} fill={CREAM} stroke="#18222F" strokeWidth={8} />
        </g>
      </svg>
      {[
        { at: T.standard, l: "STANDARD", x: 250, y: 680, c: "#7ee0b8" },
        { at: T.high, l: "HIGH", x: 540, y: 520, c: K.amber },
        { at: T.max, l: "MAX", x: 830, y: 680, c: K.red },
      ].map((o, i) => (
        <Tag key={i} at={o.at - 0.1} x={o.x} y={o.y} color={o.c}>
          {o.l}
        </Tag>
      ))}
      {r > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: r * (1 - deep * 0.6) }}>
          <g transform={`translate(270 1020) scale(${r})`} style={{ filter: `drop-shadow(0 0 20px ${K.amber})` }}>
            <path d="M8 -60 L-36 8 L-4 8 L-14 60 L36 -12 L4 -12 Z" fill={K.amber} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
          </g>
        </svg>
      ) : null}
      <Brain x={810} y={1020} s={0.8} color="#ffb3c8" t={t} p={deep} />
    </AbsoluteFill>
  );
};

// 8. Según GitHub: Fusion Max a 2 puntos de los mejores, por la mitad de coste
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const bars = ease(t, T.segun + 0.1, 0.9);
  const H = 360;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={170} y1={1080} x2={910} y2={1080} stroke="#c9d3f5" strokeWidth={6} />
        <rect x={250} y={1080 - H * bars} width={220} height={H * bars} rx={18} fill="#9db8ff" stroke="#18222F" strokeWidth={6} />
        <rect x={610} y={1080 - H * (60 / 62) * bars} width={220} height={H * (60 / 62) * bars} rx={18} fill={GH_PURPLE} stroke="#18222F" strokeWidth={6} style={{ filter: `drop-shadow(0 0 30px ${GH_PURPLE})` }} />
      </svg>
      {bars > 0.9 ? (
        <>
          <div style={{ position: "absolute", left: 250, width: 220, top: 1080 - H - 90, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: CREAM }}>62</div>
          <div style={{ position: "absolute", left: 610, width: 220, top: 1080 - H * (60 / 62) - 90, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: CREAM }}>60</div>
          <div style={{ position: "absolute", left: 250, width: 220, top: 1100, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: CREAM }}>Los mejores</div>
          <div style={{ position: "absolute", left: 610, width: 220, top: 1100, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: CREAM }}>Fusion Max</div>
        </>
      ) : null}
      <Stamp at={T.mitad} x={560} y={480} color={GH_GREEN} size={80}>
        ½ COSTE
      </Stamp>
      {t > T.siempre - 0.2 ? (
        <div style={{ position: "absolute", left: 790, top: 400, transform: `scale(${sp(T.siempre - 0.2)}) rotate(8deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: CREAM, background: "rgba(10,14,40,0.8)", border: `2px solid ${K.amber}`, borderRadius: 14, padding: "6px 14px" }}>
          según GitHub
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. Copilot Code Review Max: revisión más profunda de cambios importantes
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(T.quedado, 150, 15);
  const lens = ease(t, T.code - 0.3, 0.5);
  const ly = 720 + Math.sin(t * 1.8) * 160;
  return (
    <AbsoluteFill>
      <GhCard x={540} y={800} w={880} h={560} p={card} kind="pr" title="Cambio grande">
        <CodeLines top={120} lines={[{ w: 50 }, { w: 64, c: "-" }, { w: 70, c: "+" }, { w: 42, c: "+", ind: 1 }, { w: 58, c: "+", ind: 1 }, { w: 34 }, { w: 60, c: "-", ind: 1 }, { w: 72, c: "+", ind: 1 }]} />
      </GhCard>
      {lens > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: lens }}>
          <g transform={`translate(${560 + Math.cos(t * 1.3) * 160} ${ly}) scale(${lens})`} style={{ filter: `drop-shadow(0 0 20px ${K.teal})` }}>
            <circle r={110} fill="rgba(180,240,255,0.18)" stroke={CREAM} strokeWidth={18} />
            <path d="M78 78 L170 170" stroke={CREAM} strokeWidth={28} strokeLinecap="round" />
          </g>
        </svg>
      ) : null}
      <Tag at={T.code - 0.2} x={540} y={470} color={K.teal}>
        CODE REVIEW MAX
      </Tag>
      {t > T.profundo ? <Mark x={880} y={600} p={sp(T.profundo, 220, 12)} ok={false} r={44} /> : null}
    </AbsoluteFill>
  );
};

// 10. Agent Merge: vigila tu PR y arregla conflictos y tests (captura real)
const S10: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fix = ease(t, T.arreglar, 0.6);
  return (
    <AbsoluteFill>
      <Photo at={T.agent - 0.2} src={ref("merge1.jpg")} x={540} y={640} w={880} h={462} rot={-2} bg={GH_DARK} />
      <div style={{ position: "absolute", left: 540 - 330, top: 930, width: 660, transform: `scale(${sp(T.vigila - 0.2)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, background: GH_DARK, border: `5px solid ${fix > 0.5 ? GH_GREEN : K.red}`, borderRadius: 26, padding: "22px 30px", boxShadow: `0 0 50px ${fix > 0.5 ? GH_GREEN : K.red}66` }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: fix > 0.5 ? GH_GREEN : K.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={36} height={36} viewBox="-18 -18 36 36">
              {fix > 0.5 ? <path d="M-10 0 L-3 7 L11 -8" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
            </svg>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: CREAM }}>{fix > 0.5 ? "Listo para merge" : "Conflictos"}</div>
        </div>
      </div>
      {t > T.vigila ? <Agent x={900 - fix * 0} y={900} r={50} t={t} color={GH_PURPLE} /> : null}
      {fix > 0.5 ? <Sparks at={T.arreglar + 0.3} x={540} y={980} color={GH_GREEN} n={12} dist={280} /> : null}
    </AbsoluteFill>
  );
};

// 11. Genera → revisa → entrega. Y tú supervisas.
const S11: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const nodes = [
    { at: T.genera, l: "GENERA", x: 220, c: K.teal },
    { at: T.revisa2, l: "REVISA", x: 540, c: K.amber },
    { at: T.entregar, l: "ENTREGA", x: 860, c: GH_GREEN },
  ];
  const eye = sp(T.supervisar - 0.3, 170, 13);
  return (
    <AbsoluteFill>
      {nodes.map((n, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <Arrow ax={nodes[i - 1].x + 90} ay={820} bx={n.x - 90} by={820} p={ease(t, T.direccion + 0.2 + i * 0.35, 0.3)} color={CREAM} bend={-50} /> : null}
          <div style={{ position: "absolute", left: n.x - 110, top: 760, width: 220, height: 120, borderRadius: 60, background: n.c, border: "6px solid #18222F", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#18222F", transform: `scale(${sp(T.direccion + 0.4 + i * 0.35, 200, 12) * (t > n.at - 0.1 ? 1.12 : 0.9)})`, opacity: t > n.at - 0.1 ? 1 : 0.55, boxShadow: t > n.at - 0.1 ? `0 0 50px ${n.c}` : "none" }}>
            {n.l}
          </div>
        </React.Fragment>
      ))}
      {Array.from({ length: 3 }).map((_, i) => (
        <Agent key={i} x={220 + i * 320} y={620} r={40} t={t + i} />
      ))}
      {t > T.supervisar - 0.35 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540 1030) scale(${eye})`}>
            <path d="M-140 0 Q0 -110 140 0 Q0 110 -140 0 Z" fill={CREAM} stroke="#18222F" strokeWidth={10} />
            <circle r={44} fill={K.teal} stroke="#18222F" strokeWidth={8} />
            <circle r={18} fill="#18222F" />
            <circle cx={-12} cy={-14} r={8} fill="#fff" />
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 12. ¿Prefieres elegir tú o que decida Fusion? + Sígueme
const S12: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.tu - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.en - 0.25 },
  { C: S3, from: T.idea - 0.3 },
  { C: S4, from: T.imagina - 0.25 },
  { C: S5, from: T.pero - 0.25 },
  { C: S6, from: T.o - 0.25 },
  { C: S7, from: T.ademas - 0.25 },
  { C: S8, from: T.segun - 0.25 },
  { C: S9, from: T.quedado - 0.6 },
  { C: S10, from: T.agent - 0.4 },
  { C: S11, from: T.direccion - 0.4 },
  { C: S12, from: T.tu - 0.25 },
];
export const SCENE_STARTS = SCENES.map((s) => s.from);

export const GH3Reel: React.FC = () => (
  <Frame scenes={SCENES} dur={DURATION} TopWords={TopWords} Presenter={Presenter} audio={timing.placeholder ? null : <Audio src={staticFile("mix/gh3.wav")} />} />
);
