import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence } from "remotion";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/fraunces/400-italic.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import { FollowPhone } from "../kit/motion";

export const DURATION = 54.2;
const SERIF = "Fraunces, Georgia, serif";
const SANS = "Inter, sans-serif";
const C = { paper: "#F4EFE4", paper2: "#ECE4D3", ink: "#1C1A17", dim: "#6E675C", teal: "#0FB5B8", clay: "#D97757", red: "#C8463A" };

const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
const ez = (t: number, a: number, d: number) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
// visible window with soft fade in/out
const win = (t: number, a: number, b: number, f = 0.35) => Math.min(ez(t, a, f), 1 - ez(t, b - f, f));

const Paper: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 30%, ${C.paper} 0%, ${C.paper2} 100%)` }}>
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='300' height='300' filter='url(%23n)' opacity='0.55'/></svg>\")",
          transform: `translate(${(Math.floor(t * 12) % 3) * 4}px, ${(Math.floor(t * 12) % 2) * 3}px)`,
        }}
      />
      {/* brand */}
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: C.dim, letterSpacing: 1 }}>
        noticiasde.ia
      </div>
    </AbsoluteFill>
  );
};

// framed photo, slow Ken Burns
const Frame: React.FC<{ src: string; w: number; h: number; t0: number; t1: number; top: number; fit?: "cover" | "contain"; pos?: string; bg?: string; children?: React.ReactNode }> = ({
  src, w, h, t0, t1, top, fit = "cover", pos = "center", bg = "#fff", children,
}) => {
  const t = useT();
  const o = win(t, t0, t1);
  if (o <= 0) return null;
  const k = interpolate(t, [t0, t1], [1.0, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = (1 - ez(t, t0, 0.6)) * 40;
  return (
    <div style={{ position: "absolute", top, left: 540 - w / 2, width: w, height: h, opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ width: w, height: h, background: bg, padding: 18, boxSizing: "border-box", borderRadius: 6, boxShadow: "0 30px 80px rgba(60,45,20,0.22), 0 4px 14px rgba(60,45,20,0.12)", overflow: "hidden", position: "relative" }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${k})` }} />
          {children}
        </div>
      </div>
    </div>
  );
};

const Text: React.FC<{ t0: number; t1: number; top: number; size: number; children: React.ReactNode; italic?: boolean; color?: string; font?: string; weight?: number }> = ({
  t0, t1, top, size, children, italic, color = C.ink, font = SERIF, weight = 600,
}) => {
  const t = useT();
  const o = win(t, t0, t1);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: font, fontWeight: weight, fontStyle: italic ? "italic" : "normal", fontSize: size, color, opacity: o, lineHeight: 1.15, transform: `translateY(${(1 - ez(t, t0, 0.5)) * 18}px)` }}>
      {children}
    </div>
  );
};

// Viral screenshot (rows real image)
const Viral: React.FC<{ t0: number; t1: number; top: number; stamp?: number; checks?: number; zoomTo?: number }> = ({ t0, t1, top, stamp, checks, zoomTo }) => {
  const t = useT();
  const o = win(t, t0, t1);
  if (o <= 0) return null;
  const w = 960, h = (960 * 691) / 1079;
  const z = zoomTo ? interpolate(ez(t, zoomTo, 0.9), [0, 1], [1, 1.1]) : 1;
  const ps = stamp !== undefined ? ez(t, stamp, 0.35) : 0;
  const rowH = h / 7.4;
  return (
    <div style={{ position: "absolute", top, left: 60, width: w, height: h, opacity: o, transform: `scale(${z})`, transformOrigin: "50% 8%" }}>
      <div style={{ width: w, height: h, borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 90px rgba(60,45,20,0.25)", position: "relative", background: "#fff" }}>
        <Img src={staticFile("saga/captura_viral.jpg")} style={{ width: "100%", height: "100%" }} />
        {checks !== undefined &&
          [1, 2, 3, 4, 5, 6].map((i) => {
            const p = ez(t, checks + i * 0.12, 0.3);
            return (
              <div key={i} style={{ position: "absolute", left: 902, top: 58 + 77.5 * i, width: 38, height: 38, borderRadius: 19, background: C.teal, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            );
          })}
      </div>
      {stamp !== undefined && ps > 0 && (
        <div style={{ position: "absolute", top: 8, left: 548, transform: `rotate(-9deg) scale(${1.6 - 0.6 * ps})`, opacity: ps, border: `5px solid ${C.red}`, color: C.red, fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: 5, padding: "0px 16px", borderRadius: 10, background: "rgba(244,239,228,0.85)" }}>
          FALSO
        </div>
      )}
    </div>
  );
};

// Staircase of names, growing size
const NAMES = ["Haiku", "Sonnet", "Opus", "Fable", "Mythos"];
const Stair: React.FC<{ times: number[]; t0: number; t1: number; saga?: number; sagaQ?: boolean; top?: number }> = ({ times, t0, t1, saga, sagaQ, top = 470 }) => {
  const t = useT();
  const o = win(t, t0, t1);
  if (o <= 0) return null;
  const all = saga !== undefined ? [...NAMES, "Saga"] : NAMES;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, opacity: o, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      {all.map((n, i) => {
        const ti = i < 5 ? times[i] : (saga as number);
        const p = ez(t, ti, 0.45);
        const isSaga = i === 5;
        return (
          <div key={n} style={{ fontFamily: SERIF, fontWeight: isSaga ? 700 : 600, fontSize: 64 + i * 18, color: isSaga ? C.teal : C.ink, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, lineHeight: 1.08, display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 26, color: C.dim, width: 120, textAlign: "right" }}>Claude</span>
            <span>{n}{isSaga && sagaQ ? <span style={{ color: C.clay }}>?</span> : null}</span>
          </div>
        );
      })}
    </div>
  );
};

// Literary form card: model name on top, real example photo, label below
const FormCard: React.FC<{ t0: number; t1: number; model: string; src: string; label: string; credit: string; pos?: string; fit?: "cover" | "contain"; w?: number; h?: number }> = ({
  t0, t1, model, src, label, credit, pos, fit, w = 760, h = 760,
}) => (
  <>
    <Text t0={t0} t1={t1} top={330} size={96} weight={700}>
      <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, color: C.dim, display: "block", marginBottom: 6 }}>Claude</span>
      {model}
    </Text>
    <Frame src={src} w={w} h={h} t0={t0} t1={t1} top={560} pos={pos} fit={fit} bg="#FBF8F1" />
    <Text t0={t0 + 0.1} t1={t1} top={560 + h + 34} size={46} weight={600} italic>
      {label}
    </Text>
    <Text t0={t0 + 0.1} t1={t1} top={560 + h + 100} size={24} weight={500} font={SANS} color={C.dim}>
      {credit}
    </Text>
  </>
);

// Captions 1-3 words (from cleaned transcript, corrected spelling)
const CAPS: [number, number, string][] = [
  [0.0, 0.8, "Esta captura"], [0.8, 1.92, "lleva días"], [1.92, 2.52, "por internet"],
  [2.52, 3.34, "arriba del todo"], [3.34, 4.2, "un modelo de Claude"], [4.2, 5.18, "que nadie había visto"], [5.18, 6.2, "Claude Saga 6"],
  [6.2, 6.9, "como ves"], [6.9, 7.76, "casi 600 puntos"], [7.76, 8.58, "más que"], [8.58, 9.82, "el más potente"],
  [9.82, 10.64, "fíjate"], [10.64, 11.74, "cómo los llama"],
  [14.36, 15.38, "formas de contar"], [15.38, 15.94, "algo"], [15.94, 16.58, "cada una"], [16.58, 17.58, "más larga"],
  [25.46, 26.3, "por eso"], [26.3, 27.0, "el más grande"], [27.0, 28.18, "ni siquiera es público"],
  [28.18, 29.22, "solo lo usan"], [29.22, 30.38, "organizaciones verificadas"], [30.38, 31.4, "ciberseguridad"], [31.4, 32.6, "investigación científica"],
  [32.6, 33.24, "entonces"], [33.24, 34.32, "¿qué viene después?"], [34.32, 34.96, "una saga"], [34.96, 35.84, "una historia"], [35.84, 37.06, "tan larga"],
  [37.06, 37.94, "encaja perfecto"], [37.94, 38.66, "pero"], [38.66, 39.16, "es falsa"], [39.16, 40.46, "el resto"], [40.46, 40.94, "son reales"],
  [40.94, 42.06, "Saga lo añadió alguien"], [42.7, 43.3, "Anthropic"], [43.3, 44.26, "no ha confirmado nada"],
  [44.26, 45.26, "aun así"], [45.26, 46.0, "tiene sentido"], [46.0, 47.48, "no me extrañaría"], [47.48, 48.34, "verlo algún día"],
  [48.34, 49.24, "¿y tú?"], [49.24, 49.8, "¿cómo lo llamarías?"], [49.8, 50.74, "te leo"],
];
const Captions: React.FC = () => {
  const t = useT();
  const c = CAPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const p = ez(t, c[0], 0.18);
  return (
    <div style={{ position: "absolute", top: 1470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: C.ink, background: "rgba(251,248,241,0.92)", padding: "10px 30px", borderRadius: 16, boxShadow: "0 8px 24px rgba(60,45,20,0.12)", opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>
        {c[2]}
      </div>
    </div>
  );
};

// Mascot, calm bob, corner or center
const Mascot: React.FC = () => {
  const t = useT();
  const big = ez(t, 44.2, 0.8) * (1 - ez(t, 50.3, 0.4));
  const o = 1 - ez(t, 50.3, 0.4);
  if (o <= 0) return null;
  const size = 150 + big * 270;
  const x = interpolate(big, [0, 1], [24, 540 - (150 + 270) / 2]);
  const y = interpolate(big, [0, 1], [1300, 1000]);
  const bob = Math.sin(t * 2.2) * 8;
  const rot = Math.sin(t * 1.3) * 3;
  return <Img src={staticFile("mascota/mascota_transparente.png")} style={{ position: "absolute", left: x, top: y + bob, width: size, height: size, opacity: o, transform: `rotate(${rot}deg)` }} />;
};

const SFX: React.FC = () => {
  const s = (at: number, f: string, v = 0.22) => (
    <Sequence from={Math.round(at * 30)} key={f + at}>
      <Audio src={staticFile(`sfx/${f}`)} volume={v} />
    </Sequence>
  );
  return (
    <>
      {s(5.18, "lib/pop/pop_003.wav", 0.18)}
      {[17.58, 19.22, 20.34, 21.56, 22.9].map((a) => s(a, "lib/swipe/" + "swipe_001.wav", 0.12))}
      {s(34.32, "lib/pop/pop_010.wav", 0.18)}
      {s(38.66, "lib/stamp/stamp_001.wav", 0.28)}
      {s(51.0, "lib/tap/tap_001.wav", 0.25)}
    </>
  );
};

const FollowGate: React.FC = () => {
  const t = useT();
  if (t < 50.5) return null;
  return <FollowPhone tIn={50.6} tTap={51.4} top={460} />;
};

export const SagaReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const NT = [11.74, 12.32, 12.82, 13.26, 13.82];
  return (
    <AbsoluteFill>
      <Paper />
      {/* 1. Hook: viral screenshot */}
      <Text t0={0} t1={6.15} top={330} size={44} italic weight={400} color={C.dim}>Circulando por X y Threads</Text>
      <Viral t0={0} t1={9.75} top={520} zoomTo={5.1} />
      {/* 2. 600 points */}
      <Text t0={6.9} t1={9.75} top={1180} size={120} weight={700} color={C.clay}>+580</Text>
      <Text t0={7.2} t1={9.75} top={1320} size={36} weight={500} font={SANS} color={C.dim}>2.294 frente a 1.714 de Fable 5.2</Text>
      {/* 3. names staircase */}
      <Stair times={NT} t0={9.8} t1={17.55} />
      {/* 4. forms with real examples */}
      <FormCard t0={17.55} t1={19.25} model="Haiku" src="saga/haiku.jpg" label="Haiku: poema de 3 versos" credit="Matsuo Bashō, “En una rama seca”, años 1680 · The Met" pos="50% 40%" />
      <FormCard t0={19.2} t1={20.35} model="Sonnet" src="saga/soneto.jpg" label="Soneto: 14 versos" credit="Shakespeare, Sonnets, edición de 1609 · Internet Archive" pos="50% 30%" />
      <FormCard t0={20.3} t1={21.6} model="Opus" src="saga/opus.jpg" label="Opus: una obra entera" credit="Beethoven, Sinfonía nº 6, Op. 68, manuscrito" fit="contain" h={600} />
      <FormCard t0={21.55} t1={22.95} model="Fable" src="saga/fabula.jpg" label="Fábula: un cuento" credit="“La zorra y las uvas”, Thomas Rowlandson, 1808 · The Met" fit="contain" h={600} />
      <FormCard t0={22.9} t1={25.5} model="Mythos" src="saga/mito.jpg" label="Mito: de generación en generación" credit="Teseo y el Minotauro, ánfora griega, s. VI a. C. · The Met" pos="50% 45%" />
      {/* 5. Mythos not public: real Anthropic page */}
      <Frame src="saga/anthropic_mythos.png" w={980} h={843} t0={25.45} t1={32.6} top={420} fit="contain" bg="#F9F8F4" />
      {/* 6. after a myth: saga */}
      <Stair times={NT.map(() => 32.6)} t0={32.6} t1={35.4} saga={34.32} />
      <Frame src="saga/saga.jpg" w={700} h={880} t0={35.3} t1={37.95} top={340} pos="50% 20%" bg="#FBF8F1" />
      <Text t0={35.4} t1={37.95} top={1250} size={30} weight={500} font={SANS} color={C.dim}>Flateyjarbók: sagas de los reyes de Noruega</Text>
      {/* 7. it's fake */}
      <Viral t0={37.9} t1={44.25} top={520} stamp={38.66} checks={39.3} />
      <Text t0={42.7} t1={44.25} top={1180} size={54} weight={600}>Anthropic no ha confirmado nada</Text>
      {/* 8. but the name fits */}
      <Stair times={NT.map(() => 44.26)} t0={44.26} t1={50.6} saga={44.6} sagaQ top={300} />
      <Mascot />
      <Captions />
      {/* 9. follow */}
      <FollowGate />
      {withAudio && <Audio src={staticFile("voice/claude-saga.wav")} />}
      {withAudio && <SFX />}
    </AbsoluteFill>
  );
};
