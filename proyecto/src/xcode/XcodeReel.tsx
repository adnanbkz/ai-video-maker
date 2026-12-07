// Vídeo: "Claude programaba tus apps de iPhone a ciegas" → plugin oficial de Xcode para Claude Code (2026-11-11). ~28 s, voz Emilio.
// Mundo visual: escritorio de macOS (barra de menús, Dock, ventanas con semáforo) con Xcode, Terminal de Claude Code,
// simulador de iPhone y la PR real del marketplace. Estilo regla 0: ventanas que se abren y sustituyen cada 2–3 s,
// fondo que cambia por bloque, mascota a un lado que cambia de lado en cada bloque.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../xcode.timing.json";
import envJson from "../xcode.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  ciegas: A("ciegas"),
  no: A("no"),
  compilar: A("compilar"),
  pantalla: A("pantalla"),
  tu: A("tu"),
  copiabas: A("copiabas"),
  error: A("error"),
  pegabas: A("pegabas"),
  vuelta: A("vuelta"),
  pero: A("pero"),
  abre0: A("abre", 0),
  puerta: A("puerta"),
  plugin0: A("plugin", 0),
  oficial: A("oficial"),
  que: A("que"),
  compila: A("compila"),
  tests: A("tests"),
  simulador: A("simulador"),
  errores: A("errores"),
  solo: A("solo"),
  en: A("en", 0),
  escribe: A("escribe"),
  barra: A("barra"),
  install: A("install"),
  xcode2: A("xcode", 2),
  arroba: A("arroba"),
  claude2: A("claude", 2),
  plugins: A("plugins"),
  official: A("official"),
  mandaselo: A("mandaselo"),
  programe: A("programe"),
  iphone1: A("iphone", 1),
  sigueme: A("sigueme"),
};
const CUTS = [T.no - 0.1, T.tu - 0.12, T.pero - 0.1, T.que - 0.1, T.en - 0.1, T.mandaselo - 0.1, T.sigueme - 0.15];
const ENTER = T.official + 0.25; // se pulsa Enter en la terminal

const INK = "#0d0f14";
const ORANGE = "#D97757"; // Claude
const BLUE = "#0A84FF"; // macOS
const GREEN = "#30D158";
const RED = "#FF453A";
const YEL = "#FFD60A";
const TEAL = "#14D3D6";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondo: fondo de pantalla de macOS que cambia por bloque ----------
const PALS: [string, string, string, string][] = [
  ["#070b24", "#1d2f7a", "rgba(80,140,255,0.35)", "rgba(150,90,255,0.30)"], // gancho: noche azul
  ["#0e1018", "#2a2f45", "rgba(255,70,60,0.22)", "rgba(90,120,200,0.25)"], // no puede: gris frío
  ["#22060f", "#5a1426", "rgba(255,90,60,0.32)", "rgba(255,170,80,0.22)"], // copiar y pegar: rojo
  ["#24104a", "#a2522a", "rgba(255,170,90,0.40)", "rgba(170,110,255,0.35)"], // re-gancho: morado → ámbar
  ["#04241f", "#0e6a58", "rgba(60,255,190,0.28)", "rgba(20,211,214,0.30)"], // qué cambia: verde
  ["#170c08", "#4d2414", "rgba(217,119,87,0.40)", "rgba(255,200,140,0.20)"], // terminal: terracota Claude
  ["#06173d", "#1d5fb8", "rgba(120,190,255,0.35)", "rgba(20,211,214,0.25)"], // compartir: azul
];
const Wall: React.FC<{ p: [string, string, string, string]; seed: number }> = ({ p, seed }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 30% 20%, ${p[1]} 0%, ${p[0]} 70%)` }}>
      <div style={{ position: "absolute", left: -300 + Math.sin(t * 0.5 + seed) * 180, top: 150 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${p[2]} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 200 + Math.cos(t * 0.3 + seed) * 160, top: 900, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, ${p[3]} 0%, transparent 62%)` }} />
      {/* ondas suaves tipo fondo de macOS */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.22, filter: "blur(6px)" }}>
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M-100 ${700 + i * 260 + Math.sin(t * 0.6 + i + seed) * 60} C 300 ${520 + i * 260}, 700 ${980 + i * 200 + Math.cos(t * 0.5 + i) * 70}, 1200 ${760 + i * 240}`}
            stroke="rgba(255,255,255,0.9)"
            strokeWidth={70 - i * 18}
            fill="none"
          />
        ))}
      </svg>
      {/* ventanas desenfocadas al fondo: profundidad */}
      {Array.from({ length: 7 }).map((_, i) => {
        const w = 160 + rnd(i + seed) * 220;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20 + seed) * 1080 - 100 + Math.sin(t * 0.3 + i) * 30,
              top: 260 + rnd(i + 40) * 1400 - ((t * 9 * (1 + (i % 3))) % 260),
              width: w,
              height: w * 0.66,
              borderRadius: 18,
              background: "rgba(255,255,255,0.07)",
              border: "2px solid rgba(255,255,255,0.10)",
              filter: "blur(10px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const { t, frame } = useT();
  const idx = [0, ...CUTS.slice(0, 6)].reduce((a, c, i) => (t >= c ? i : a), 0);
  const prev = Math.max(0, idx - 1);
  const p = idx === 0 ? 1 : ease(t, [0, ...CUTS][idx], 0.35);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
      {p < 1 ? <Wall p={PALS[prev]} seed={prev} /> : null}
      <AbsoluteFill style={{ opacity: p }}>
        <Wall p={PALS[idx]} seed={idx} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- barra de menús y Dock ----------
const AppleLogo: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path
      fill={color}
      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
    />
  </svg>
);
const ClaudeMark: React.FC<{ s: number; color?: string }> = ({ s, color = ORANGE }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path
      fill={color}
      d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"
    />
  </svg>
);
const MenuBar: React.FC = () => {
  const { t } = useT();
  const app = t < CUTS[4] ? "Xcode" : t < CUTS[5] ? "Terminal" : "Instagram";
  return (
    <Abs style={{ left: 0, right: 0, top: 0, height: 52, background: "rgba(20,20,28,0.35)", backdropFilter: "blur(20px)", display: "flex", alignItems: "center", gap: 30, padding: "0 26px", fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.9)" }}>
      <AppleLogo s={26} />
      <div style={{ fontWeight: 800 }}>{app}</div>
      {["File", "Edit", "View", "Window"].map((m) => (
        <div key={m}>{m}</div>
      ))}
      <div style={{ marginLeft: "auto" }}>mar 11 nov 9:41</div>
    </Abs>
  );
};
const Dock: React.FC = () => {
  const { t } = useT();
  const hot = t < CUTS[4] ? 1 : t < CUTS[5] ? 2 : 3;
  const ic: React.ReactNode[] = [
    <div key="f" style={{ width: 86, height: 86, borderRadius: 20, background: "linear-gradient(90deg,#5ac8fa 50%,#e8f4ff 50%)" }} />,
    <Img key="x" src={staticFile("refs/xcode/big_xcode_256x256.png")} style={{ width: 92, height: 92 }} />,
    <div key="t" style={{ width: 86, height: 86, borderRadius: 20, background: "#1c1c1e", border: "2px solid #555", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#eee", display: "flex", alignItems: "center", paddingLeft: 12, boxSizing: "border-box" }}>&gt;_</div>,
    <div key="c" style={{ width: 86, height: 86, borderRadius: 20, background: "#F0EEE6", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <ClaudeMark s={58} />
    </div>,
    <div key="s" style={{ width: 86, height: 86, borderRadius: 20, background: "linear-gradient(135deg,#f9d,#c3f,#36f)" }} />,
  ];
  return (
    <Abs style={{ left: 200, width: 680, top: 1790, height: 112, borderRadius: 30, background: "rgba(255,255,255,0.16)", border: "1.5px solid rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
      {ic.map((x, i) => (
        <div key={i} style={{ position: "relative", transform: `translateY(${i === hot ? -6 + Math.sin(t * 6) * 3 : 0}px)` }}>
          {x}
          <div style={{ position: "absolute", left: 40, bottom: -12, width: 7, height: 7, borderRadius: 4, background: i === hot || i === 1 ? "#fff" : "transparent" }} />
        </div>
      ))}
    </Abs>
  );
};

// ---------- ventana de macOS ----------
const Lights: React.FC = () => (
  <div style={{ display: "flex", gap: 12 }}>
    {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
      <div key={c} style={{ width: 22, height: 22, borderRadius: 11, background: c, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.2)" }} />
    ))}
  </div>
);
const MacWin: React.FC<{ title?: string; w: number; h: number; children?: React.ReactNode; light?: boolean; bar?: React.ReactNode; style?: React.CSSProperties; bodyBg?: string }> = ({ title, w, h, children, light, bar, style, bodyBg }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 26,
      overflow: "hidden",
      background: bodyBg ?? (light ? "#F6F5F2" : "#1E1F24"),
      border: light ? "1.5px solid rgba(0,0,0,0.15)" : "1.5px solid rgba(255,255,255,0.16)",
      boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 8px 24px rgba(0,0,0,0.3)",
      display: "flex",
      flexDirection: "column",
      boxSizing: "border-box",
      ...style,
    }}
  >
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 22px", background: light ? "#ECEAE5" : "#2A2B31", borderBottom: light ? "1px solid rgba(0,0,0,0.1)" : "1px solid rgba(0,0,0,0.5)" }}>
      <Lights />
      {bar ?? <div style={{ flex: 1, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: light ? "#333" : "rgba(255,255,255,0.8)", marginRight: 90, whiteSpace: "nowrap", overflow: "hidden" }}>{title}</div>}
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
  </div>
);

// ventana que se abre con muelle
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.22) return null;
  const p = sp(at, 230, 17);
  const out = ease(t, until, 0.2, Easing.in(Easing.cubic));
  const dx = from === "left" ? (1 - p) * -700 : from === "right" ? (1 - p) * 700 : 0;
  const dy = from === "up" ? (1 - p) * 500 : 0;
  const sc = from === "zoom" ? 0.6 + 0.4 * p : 1;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(${dx}px, ${dy - out * 60}px) scale(${sc * (1 - out * 0.15)})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>
      {children}
    </Abs>
  );
};
const pop = (t: number, at: number, k = 0.25) => (t < at ? 0 : 1 + Math.sin(Math.min(1, (t - at) / k) * Math.PI) * 0.25);

// ---------- piezas ----------
const EyeSlash: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M8 50 Q50 10 92 50 Q50 90 8 50Z" fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={50} cy={50} r={14} fill={color} />
    <line x1={16} y1={16} x2={84} y2={84} stroke={color} strokeWidth={10} strokeLinecap="round" />
  </svg>
);
const NoSign: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.5))" }}>
    <circle cx={50} cy={50} r={42} fill="rgba(255,69,58,0.18)" stroke={RED} strokeWidth={12} />
    <line x1={22} y1={22} x2={78} y2={78} stroke={RED} strokeWidth={12} strokeLinecap="round" />
  </svg>
);
const Check: React.FC<{ s: number; color?: string }> = ({ s, color = GREEN }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill={color} />
    <path d="M28 52 l15 15 l30 -32" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ErrIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill={RED} />
    <rect x={44} y={22} width={12} height={38} rx={6} fill="#fff" />
    <circle cx={50} cy={74} r={7} fill="#fff" />
  </svg>
);
const Cursor: React.FC<{ x: number; y: number; click?: number }> = ({ x, y, click = 0 }) => (
  <svg width={44} height={60} viewBox="0 0 20 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - click * 0.15})`, filter: "drop-shadow(2px 3px 2px rgba(0,0,0,0.5))" }}>
    <path d="M1 1 L1 22 L6 17 L10 26 L13 25 L9 16 L16 16Z" fill="#000" stroke="#fff" strokeWidth={1.6} />
  </svg>
);
const KeyCap: React.FC<{ label: string; at: number; x: number; y: number; w?: number; until?: number }> = ({ label, at, x, y, w = 190, until = 999 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at || t > until + 0.2) return null;
  const p = sp(at, 300, 14) * (1 - ease(t, until, 0.2));
  const press = t > at + 0.18 && t < at + 0.36 ? 8 : 0;
  return (
    <Abs style={{ left: x, top: y + press, transform: `scale(${p})`, width: w, height: 120, borderRadius: 22, background: "linear-gradient(#fdfdfd,#d9dbe0)", boxShadow: `0 ${14 - press}px 0 #8a8f99, 0 ${22 - press}px 30px rgba(0,0,0,0.45)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#222" }}>
      {label}
    </Abs>
  );
};
// código Swift coloreado
type Tok = [string, string];
const KW = "#FC5FA3";
const TY = "#5DD8FF";
const ST = "#FC6A5D";
const PL = "#E6E6E6";
const CM = "#7F8C98";
const SWIFT: Tok[][] = [
  [["import ", KW], ["SwiftUI", TY]],
  [],
  [["struct ", KW], ["ContentView", TY], [": ", PL], ["View", TY], [" {", PL]],
  [["  @State ", KW], ["var ", KW], ["tasks", PL], [": [", PL], ["Task", TY], ["] = []", PL]],
  [["  var ", KW], ["body", PL], [": ", PL], ["some ", KW], ["View", TY], [" {", PL]],
  [["    List", TY], ["(tasks) { t ", PL], ["in", KW]],
  [["      TaskRow", TY], ["(task: t)", PL]],
  [["    }", PL]],
  [["    .navigationTitle", PL], ["(", PL], ['"Mis tareas"', ST], [")", PL]],
  [["  }", PL]],
  [["}", PL]],
];
const Code: React.FC<{ t0: number; size?: number; cps?: number }> = ({ t0, size = 26, cps = 70 }) => {
  const { t } = useT();
  let budget = Math.max(0, (t - t0) * cps);
  return (
    <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: size, lineHeight: 1.55, whiteSpace: "pre" }}>
      {SWIFT.map((line, i) => {
        const out: React.ReactNode[] = [];
        line.forEach(([s, c], k) => {
          const n = Math.min(s.length, Math.floor(budget));
          budget -= s.length;
          if (n > 0) out.push(<span key={k} style={{ color: c }}>{s.slice(0, n)}</span>);
        });
        budget -= 1;
        return (
          <div key={i} style={{ display: "flex" }}>
            <span style={{ color: "#555b66", width: size * 1.6, textAlign: "right", marginRight: size * 0.8 }}>{i + 1}</span>
            {out}
          </div>
        );
      })}
    </div>
  );
};
// iPhone (simulador)
const Phone: React.FC<{ w: number; children?: React.ReactNode; glow?: string }> = ({ w, children, glow }) => (
  <div style={{ width: w, height: w * 2.06, borderRadius: w * 0.17, background: "#1a1a1d", padding: w * 0.04, boxSizing: "border-box", boxShadow: `0 30px 70px rgba(0,0,0,0.55)${glow ? `, 0 0 60px ${glow}` : ""}`, border: "3px solid #4a4a50" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.135, overflow: "hidden", position: "relative", background: "#000" }}>
      {children}
      <div style={{ position: "absolute", left: "50%", top: w * 0.035, width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: w * 0.05, background: "#000" }} />
    </div>
  </div>
);
const AppUI: React.FC<{ w: number; t0: number }> = ({ w, t0 }) => {
  const { t } = useT();
  const rows = ["Grabar el reel", "Subir a Instagram", "Probar el plugin", "Responder DMs"];
  const u = w / 300;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F2F2F7", padding: `${70 * u}px ${18 * u}px`, boxSizing: "border-box", fontFamily: SANS }}>
      <div style={{ fontWeight: 900, fontSize: 34 * u, color: "#000", marginBottom: 14 * u }}>Mis tareas</div>
      {rows.map((r, i) => {
        const on = t > t0 + 0.25 + i * 0.12;
        const done = t > t0 + 0.9 + i * 0.25 && i < 2;
        return (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 12 * u, background: "#fff", borderRadius: 14 * u, padding: `${13 * u}px ${12 * u}px`, marginBottom: 9 * u, opacity: on ? 1 : 0, transform: `translateX(${on ? 0 : 40}px)` }}>
            <div style={{ width: 24 * u, height: 24 * u, borderRadius: 12 * u, border: `${3 * u}px solid ${done ? BLUE : "#c7c7cc"}`, background: done ? BLUE : "transparent", boxSizing: "border-box" }} />
            <div style={{ fontWeight: 600, fontSize: 19 * u, color: done ? "#8e8e93" : "#000", textDecoration: done ? "line-through" : "none" }}>{r}</div>
          </div>
        );
      })}
    </div>
  );
};

// =================== ESCENAS ===================
// 1. Gancho: Claude Code escribiendo Swift a ciegas + simulador negro
const Hook: React.FC = () => {
  const { t } = useT();
  const blind = ease(t, T.ciegas - 0.1, 0.35);
  return (
    <>
      <Pop at={-0.5} until={CUTS[0]} x={40} y={300} origin="0% 0%">
        <MacWin title="claude — ~/MiApp" w={640} h={700}>
          <div style={{ padding: "22px 20px", filter: `blur(${blind * 7}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: ORANGE, marginBottom: 16 }}>
              <ClaudeMark s={34} /> Claude Code
            </div>
            <Code t0={-0.6} size={21} cps={95} />
          </div>
          {blind > 0 ? (
            <AbsoluteFill style={{ background: `rgba(5,5,10,${blind * 0.55})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ transform: `scale(${pop(t, T.ciegas - 0.1)})` }}>
                <EyeSlash s={200} />
              </div>
            </AbsoluteFill>
          ) : null}
        </MacWin>
      </Pop>
      <Pop at={-0.5} until={CUTS[0]} x={712} y={300} origin="100% 0%">
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.7)", textAlign: "center", marginBottom: 10 }}>iPhone 17 Pro</div>
        <Phone w={330}>
          <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#050507" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: `rgba(255,255,255,${0.12 + 0.06 * Math.sin(t * 5)})` }}>?</div>
          </AbsoluteFill>
        </Phone>
      </Pop>
    </>
  );
};

// 2. Xcode: no puede compilar ni ver la pantalla
const XcodeBar: React.FC<{ status: React.ReactNode; runX?: number }> = ({ status, runX = 0 }) => (
  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ position: "relative", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={30} height={30} viewBox="0 0 10 10">
        <path d="M2 1 L9 5 L2 9Z" fill="#ddd" />
      </svg>
      {runX > 0 ? (
        <div style={{ position: "absolute", left: -18, top: -18, transform: `scale(${runX})` }}>
          <NoSign s={80} />
        </div>
      ) : null}
    </div>
    <svg width={22} height={22} viewBox="0 0 10 10">
      <rect x={1} y={1} width={8} height={8} fill="#777" />
    </svg>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#ddd", whiteSpace: "nowrap" }}>MiApp › iPhone 17 Pro</div>
    <div style={{ marginLeft: "auto", marginRight: 8 }}>{status}</div>
  </div>
);
const StatusPill: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = "rgba(255,255,255,0.75)" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(0,0,0,0.35)", borderRadius: 12, padding: "6px 16px", fontFamily: SANS, fontWeight: 700, fontSize: 22, color, whiteSpace: "nowrap" }}>{children}</div>
);
const NoAccess: React.FC = () => {
  const { t } = useT();
  const pX = pop(t, T.compilar);
  const pEye = t > T.pantalla ? pop(t, T.pantalla) : 0;
  return (
    <Pop at={CUTS[0]} until={CUTS[1]} x={40} y={290} from="up">
      <MacWin w={1000} h={700} bar={<XcodeBar runX={pX} status={<StatusPill color={t > T.compilar ? "#ff8a80" : undefined}>{t > T.compilar ? "Sin acceso" : "MiApp: Ready"}</StatusPill>} />}>
        <div style={{ display: "flex", height: "100%" }}>
          <div style={{ width: 230, background: "#25262b", padding: "18px 16px", fontFamily: SANS, fontWeight: 600, fontSize: 21, color: "#ccc", lineHeight: 2 }}>
            {["MiApp", "  ContentView", "  TaskRow", "  Assets"].map((f) => (
              <div key={f} style={{ whiteSpace: "pre" }}>{f}</div>
            ))}
          </div>
          <div style={{ flex: 1, padding: "18px 10px", borderRight: "1px solid #000" }}>
            <Code t0={-10} size={17} />
          </div>
          <div style={{ width: 290, background: "#2b2c31", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <Phone w={190}>
              <AbsoluteFill style={{ background: "#3a3a3f", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {pEye > 0 ? (
                  <div style={{ transform: `scale(${pEye})` }}>
                    <EyeSlash s={110} color="#ff8a80" />
                  </div>
                ) : (
                  <div style={{ width: 40, height: 40, borderRadius: 20, border: "5px solid #888", borderTopColor: "transparent", transform: `rotate(${t * 400}deg)` }} />
                )}
              </AbsoluteFill>
            </Phone>
          </div>
        </div>
      </MacWin>
    </Pop>
  );
};

// 3. Copiar el error, pegarlo en el chat, vuelta a empezar
const ERRS = ["Cannot find 'TaskRow' in scope", "Value of type 'Task' has no member 'titel'", "Missing argument for parameter 'id'"];
const Issues: React.FC = () => {
  const { t } = useT();
  const sel = t > T.copiabas + 0.15;
  const loops = t > T.vuelta ? Math.floor((t - T.vuelta) / 0.28) : 0;
  return (
    <>
      <Pop at={CUTS[1]} until={CUTS[2]} x={40} y={290} from="left">
        <MacWin w={1000} h={330} title="Xcode — Issue Navigator">
          <div style={{ padding: "16px 18px" }}>
            {ERRS.map((e, i) => {
              const on = t > CUTS[1] + 0.15 + i * 0.12;
              const hl = sel && i === 1;
              return (
                <div key={e} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 14px", borderRadius: 10, background: hl ? BLUE : "transparent", opacity: on ? 1 : 0, fontFamily: MONO, fontWeight: 600, fontSize: 25, color: hl ? "#fff" : "#f0f0f0", whiteSpace: "nowrap" }}>
                  <ErrIcon s={34} />
                  {e}
                </div>
              );
            })}
          </div>
          {t > T.copiabas - 0.2 && t < T.pegabas ? <Cursor x={sel ? 640 : 820} y={sel ? 112 : 230} click={t > T.copiabas + 0.1 && t < T.copiabas + 0.25 ? 1 : 0} /> : null}
        </MacWin>
      </Pop>
      <KeyCap label="⌘C" at={T.error} x={480} y={1060} until={T.vuelta - 0.15} />
      <Pop at={T.pegabas - 0.2} until={CUTS[2]} x={40} y={660} from="right">
        <MacWin w={1000} h={300} light title="Claude">
          <div style={{ padding: "18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ alignSelf: "flex-end", maxWidth: 760, background: "#E5DFD3", borderRadius: 20, padding: "14px 20px", fontFamily: MONO, fontWeight: 600, fontSize: 23, color: "#333", opacity: t > T.pegabas + 0.2 ? 1 : 0 }}>
              error: Value of type 'Task' has no member 'titel'
            </div>
            {t > T.vuelta - 0.2 ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ transform: `rotate(${t * 220}deg)` }}>
                  <ClaudeMark s={46} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#999", opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 5 + i)) }} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </MacWin>
      </Pop>
      <KeyCap label="⌘V" at={T.pegabas + 0.05} x={760} y={1060} until={T.vuelta - 0.15} />
      {/* bucle infinito en la zona de detalle (mascota a la izquierda → derecha) */}
      <Pop at={T.vuelta - 0.1} until={CUTS[2]} x={470} y={1000}>
        <div style={{ width: 520, height: 300, display: "flex", alignItems: "center", gap: 26 }}>
          <svg width={240} height={240} viewBox="0 0 100 100" style={{ transform: `rotate(${(t - T.vuelta) * 360}deg)`, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }}>
            <path d="M80 50 A30 30 0 1 1 65 24" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
            <path d="M58 12 L72 26 L54 32Z" fill="#fff" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#fff", textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>×{Math.min(99, 1 + loops)}</div>
        </div>
      </Pop>
    </>
  );
};

// 4. Re-gancho: Xcode le abre la puerta (enchufe) + PR real
const Plug: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const conn = sp(T.puerta - 0.15, 200, 15);
  const lockOpen = ease(t, T.abre0, 0.3);
  const lockFall = ease(t, T.abre0 + 0.25, 0.4, Easing.in(Easing.quad));
  const glowOn = t > T.puerta ? 1 : 0;
  const plugX = 660 - 250 * conn; // el enchufe sale de Claude y entra en Xcode
  return (
    <Pop at={CUTS[2]} until={CUTS[3]} x={0} y={0}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1000 }}>
        <div style={{ position: "absolute", left: 70, top: 300, filter: glowOn ? "drop-shadow(0 0 50px rgba(90,170,255,0.9))" : "drop-shadow(0 20px 30px rgba(0,0,0,0.5))", transform: `rotate(${Math.sin(t * 2) * 3}deg)` }}>
          <Img src={staticFile("refs/xcode/big_xcode_256x256.png")} style={{ width: 330, height: 330 }} />
        </div>
        <div style={{ position: "absolute", left: 720, top: 320, width: 290, height: 290, borderRadius: 66, background: "#F0EEE6", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: glowOn ? "0 0 60px rgba(217,119,87,0.9)" : "0 20px 40px rgba(0,0,0,0.5)", transform: `rotate(${-Math.sin(t * 2.2) * 3}deg)` }}>
          <ClaudeMark s={190} />
        </div>
        {/* cable */}
        <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M 730 470 C ${700 - 40 * conn} ${600}, ${plugX + 120} ${600}, ${plugX + 60} 470`} stroke="#e8e8e8" strokeWidth={16} fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", left: plugX - 20, top: 430, width: 90, height: 80, borderRadius: 14, background: "linear-gradient(#f5f5f5,#c9c9c9)", boxShadow: "0 8px 16px rgba(0,0,0,0.4)" }}>
          <div style={{ position: "absolute", left: -34, top: 18, width: 36, height: 14, background: "#b8b8b8", borderRadius: 3 }} />
          <div style={{ position: "absolute", left: -34, top: 48, width: 36, height: 14, background: "#b8b8b8", borderRadius: 3 }} />
        </div>
        {/* candado que se abre y cae */}
        {lockFall < 1 ? (
          <svg width={150} height={170} viewBox="0 0 60 68" style={{ position: "absolute", left: 470, top: 380 + lockFall * 700, transform: `rotate(${lockFall * 70}deg)`, opacity: 1 - lockFall, filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.5))" }}>
            <path d={`M16 30 V18 Q16 6 30 6 Q44 6 44 18 V${30 - lockOpen * 12}`} stroke="#d0d0d0" strokeWidth={8} fill="none" transform={`translate(${lockOpen * 10},${-lockOpen * 8})`} />
            <rect x={8} y={28} width={44} height={36} rx={8} fill={YEL} stroke="#7a5a00" strokeWidth={3} />
            <circle cx={30} cy={44} r={5} fill="#5a4000" />
          </svg>
        ) : null}
      </div>
      <Burst at={T.puerta} x={420} y={470} color="#8ec5ff" r={320} />
    </Pop>
  );
};
const PRCard: React.FC = () => (
  <>
    <Pop at={T.plugin0 - 0.1} until={CUTS[3]} x={40} y={720} from="up">
      <MacWin w={1000} h={250} title="github.com/anthropics/claude-plugins-official" bodyBg="#0d1117">
        <Img src={staticFile("refs/xcode/pr6338_titulo.png")} style={{ width: 1000, height: 153, marginTop: 14 }} />
      </MacWin>
    </Pop>
  </>
);

// 5. Qué cambia: compila, tests, simulador, errores solo
const TESTS = ["testAddTask", "testDeleteTask", "testLogin", "testSync"];
const Works: React.FC = () => {
  const { t } = useT();
  const built = t > T.compila + 0.45;
  const building = t > T.compila - 0.1 && !built;
  const boot = T.simulador - 0.05;
  return (
    <Pop at={CUTS[3]} until={CUTS[4]} x={40} y={290} from="up">
      <MacWin
        w={1000}
        h={690}
        bar={
          <XcodeBar
            status={
              built ? (
                <StatusPill color="#7dff9f">
                  <div style={{ transform: `scale(${pop(t, T.compila + 0.45)})` }}>
                    <Check s={28} />
                  </div>
                  Build Succeeded
                </StatusPill>
              ) : building ? (
                <StatusPill>
                  <div style={{ width: 22, height: 22, borderRadius: 11, border: "4px solid #aaa", borderTopColor: "transparent", transform: `rotate(${t * 500}deg)` }} />
                  Building MiApp…
                </StatusPill>
              ) : (
                <StatusPill>MiApp: Ready</StatusPill>
              )
            }
          />
        }
      >
        <div style={{ display: "flex", height: "100%" }}>
          <div style={{ flex: 1, padding: "22px 24px" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#999", marginBottom: 14 }}>MiAppTests</div>
            {TESTS.map((n, i) => {
              const ok = t > T.tests + 0.1 + i * 0.16;
              const run = t > T.tests - 0.2 && !ok;
              return (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0", fontFamily: MONO, fontWeight: 600, fontSize: 27, color: "#eee" }}>
                  <div style={{ width: 36, height: 36, transform: `rotate(45deg) scale(${ok ? pop(t, T.tests + 0.1 + i * 0.16, 0.2) * 0.8 : 0.8})`, borderRadius: 6, background: ok ? GREEN : "#555", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {run ? <div style={{ width: 14, height: 14, borderRadius: 7, background: "#aaa", opacity: 0.5 + 0.5 * Math.sin(t * 14) }} /> : null}
                  </div>
                  {n}
                </div>
              );
            })}
          </div>
          <div style={{ width: 380, background: "#2b2c31", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Phone w={265} glow={t > boot ? "rgba(48,209,88,0.35)" : undefined}>
              {t > boot + 0.35 ? (
                <AppUI w={250} t0={boot + 0.35} />
              ) : t > boot ? (
                <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <AppleLogo s={80} />
                </AbsoluteFill>
              ) : null}
            </Phone>
          </div>
        </div>
      </MacWin>
    </Pop>
  );
};
const Console: React.FC = () => {
  const { t } = useT();
  const fixing = t > T.errores - 0.1 && t < T.solo;
  const fixed = t > T.solo - 0.05;
  return (
    <Pop at={T.errores - 0.35} until={CUTS[4]} x={400} y={1000} from="right">
      <MacWin w={640} h={290} title="Consola">
        <div style={{ padding: "16px 20px", fontFamily: MONO, fontWeight: 600, fontSize: 25, lineHeight: 1.7 }}>
          <div style={{ color: fixed ? "#777" : "#ff8a80", textDecoration: fixed ? "line-through" : "none", whiteSpace: "nowrap" }}>- task.titel</div>
          {fixed ? <div style={{ color: "#7dff9f", whiteSpace: "nowrap" }}>+ task.title</div> : null}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8, color: "#ccc", fontFamily: SANS, fontWeight: 700 }}>
            <div style={{ transform: fixing ? `rotate(${t * 300}deg)` : undefined }}>
              <ClaudeMark s={40} />
            </div>
            {fixed ? (
              <div style={{ transform: `scale(${pop(t, T.solo - 0.05)})` }}>
                <Check s={40} />
              </div>
            ) : null}
          </div>
        </div>
      </MacWin>
    </Pop>
  );
};

// 6. Terminal: /plugin install xcode@claude-plugins-official
const typeOver = (s: string, t: number, t0: number, t1: number) => s.slice(0, Math.max(0, Math.min(s.length, Math.ceil(((t - t0) / Math.max(0.05, t1 - t0)) * s.length))));
const Term: React.FC = () => {
  const { t } = useT();
  const shell = typeOver("claude", t, T.en + 0.05, T.escribe - 0.15);
  const tui = t > T.escribe - 0.05;
  const l1 = typeOver("/plugin", t, T.barra, T.install - 0.05) + typeOver(" install", t, T.install, T.install + 0.45);
  const l2 =
    typeOver("xcode", t, T.xcode2, T.arroba - 0.05) +
    typeOver("@", t, T.arroba, T.arroba + 0.1) +
    typeOver("claude-", t, T.claude2, T.plugins - 0.05) +
    typeOver("plugins-", t, T.plugins, T.official - 0.05) +
    typeOver("official", t, T.official, T.official + 0.3);
  const done = t > ENTER + 0.05;
  const caret = Math.floor(t * 3) % 2 ? 1 : 0;
  const hl = (s: string) => (
    <>
      <span style={{ color: "#fff" }}>{s.split("@")[0]}</span>
      {s.includes("@") ? <span style={{ color: ORANGE }}>@{s.split("@")[1]}</span> : null}
    </>
  );
  return (
    <Pop at={CUTS[4]} until={CUTS[5] + 0.05} x={40} y={290} from="zoom">
      <MacWin w={1000} h={620} title="Terminal — claude" bodyBg="#151413">
        <div style={{ padding: "26px 30px", fontFamily: MONO, fontWeight: 700, color: "#e8e3da" }}>
          <div style={{ fontSize: 30, color: "#9a948a" }}>
            ~/MiApp $ <span style={{ color: "#fff" }}>{shell}</span>
            {!tui ? <span style={{ opacity: caret }}>▌</span> : null}
          </div>
          {tui ? (
            <div style={{ marginTop: 20, border: `3px solid ${ORANGE}`, borderRadius: 16, padding: "16px 22px", display: "flex", alignItems: "center", gap: 16, fontSize: 30, transform: `scale(${0.9 + 0.1 * ease(t, T.escribe - 0.05, 0.2)})`, transformOrigin: "0% 50%" }}>
              <ClaudeMark s={44} />
              <span>
                Welcome to <span style={{ color: ORANGE }}>Claude Code</span>
              </span>
            </div>
          ) : null}
          {tui ? (
            <div style={{ marginTop: 34, border: "2px solid #4a463f", borderRadius: 14, padding: "20px 24px", fontSize: 44, lineHeight: 1.4, minHeight: 150, background: t > T.barra && !done ? "rgba(217,119,87,0.08)" : "transparent" }}>
              <div>
                <span style={{ color: "#9a948a" }}>&gt; </span>
                <span style={{ color: "#fff" }}>{l1}</span>
                {!l2 && !done ? <span style={{ opacity: caret, color: ORANGE }}>▌</span> : null}
              </div>
              <div style={{ paddingLeft: 54, whiteSpace: "nowrap" }}>
                {hl(l2)}
                {l2 && !done ? <span style={{ opacity: caret, color: ORANGE }}>▌</span> : null}
              </div>
            </div>
          ) : null}
          {done ? (
            <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16, fontSize: 34, color: "#7dff9f", transform: `scale(${pop(t, ENTER + 0.05, 0.2) * 0.95})`, transformOrigin: "0% 50%" }}>
              <Check s={44} /> Installed xcode
            </div>
          ) : null}
        </div>
      </MacWin>
    </Pop>
  );
};
const EnterKey: React.FC = () => {
  const { t } = useT();
  if (t < ENTER - 0.5 || t > CUTS[5] + 0.2) return null;
  return <KeyCap label="return ⏎" at={ENTER - 0.45} x={120} y={1060} w={360} until={CUTS[5]} />;
};

// 7. Mándaselo a quien programe para iPhone
const Share: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pick = T.programe + 0.1;
  const sent = T.iphone1 + 0.05;
  const fly = ease(t, sent, 0.6, Easing.in(Easing.cubic));
  const people = ["#ff9f0a", "#5e5ce6", "#30d158", "#ff375f"];
  return (
    <Pop at={CUTS[5] + 0.3} until={CUTS[6]} x={100} y={300} from="up">
      <div style={{ width: 880, borderRadius: 40, background: "rgba(28,28,32,0.96)", border: "1.5px solid rgba(255,255,255,0.15)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", padding: "30px 34px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 130, height: 200, borderRadius: 18, background: `linear-gradient(160deg, ${PALS[3][1]}, ${PALS[3][0]})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile("refs/xcode/big_xcode_256x256.png")} style={{ width: 90, height: 90 }} />
          </div>
          <svg width={110} height={110} viewBox="0 0 100 100" style={{ transform: `translate(${fly * 600}px, ${-fly * 260}px) rotate(${-15 + fly * 10}deg)`, opacity: 1 - fly * 0.8 }}>
            <path d="M8 48 L92 10 L66 90 L48 60 Z" fill="#fff" />
            <path d="M48 60 L92 10" stroke="#888" strokeWidth={4} />
          </svg>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 30 }}>
          {people.map((c, i) => {
            const sel = i === 1 && t > pick;
            const p = sp(CUTS[5] + 0.1 + i * 0.08, 260, 15);
            return (
              <div key={c} style={{ position: "relative", transform: `scale(${p})` }}>
                <svg width={160} height={160} viewBox="0 0 100 100">
                  <circle cx={50} cy={50} r={48} fill={c} />
                  <circle cx={50} cy={40} r={17} fill="rgba(255,255,255,0.85)" />
                  <path d="M20 86 Q 50 50 80 86 Z" fill="rgba(255,255,255,0.85)" />
                </svg>
                {i === 1 ? (
                  <div style={{ position: "absolute", left: 92, top: 96, width: 76, height: 76, borderRadius: 18, background: "#1c1c1e", border: "3px solid #2c2c30", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <AppleLogo s={44} />
                  </div>
                ) : null}
                {sel ? (
                  <div style={{ position: "absolute", left: -6, top: -6, transform: `scale(${pop(t, pick)})` }}>
                    <Check s={56} color={BLUE} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 34, height: 96, borderRadius: 22, background: t > sent ? "#2c2f3a" : BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", opacity: t > pick ? 1 : 0.45, transform: `scale(${t > sent - 0.08 && t < sent + 0.12 ? 0.95 : 1})` }}>
          {t > sent ? "Enviado" : "Enviar"}
        </div>
      </div>
    </Pop>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.78) translateX(140px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={400} />
    </Abs>
  );
};

// ---------- mascota a un lado; entra después del gancho y cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: CUTS[0], side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
  { at: CUTS[4], side: "R" },
  { at: CUTS[5], side: "L" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "shrug" },
  { at: T.compilar, g: "point" },
  { at: T.pantalla, g: "shrug" },
  { at: T.tu, g: "explain" },
  { at: T.vuelta, g: "shrug" },
  { at: T.pero, g: "cheer" },
  { at: T.puerta, g: "point" },
  { at: T.oficial, g: "explain" },
  { at: T.compila, g: "point" },
  { at: T.simulador, g: "explain" },
  { at: T.solo, g: "cheer" },
  { at: T.en, g: "explain" },
  { at: T.barra, g: "point" },
  { at: ENTER, g: "cheer" },
  { at: T.mandaselo, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.48;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + 0.12, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 150 : 150;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.pero, T.puerta, T.solo, ENTER];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    if (vis <= 0.001) return;
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,10,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};
const sideAt = (t: number): Side | null => (t < CUTS[0] ? null : SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R"));

// ---------- subtítulos estilo TikTok: 1–3 palabras, blanco con contorno, palabra clave en turquesa ----------
const KEY = new Set(["ciegas", "compilar", "pantalla", "copiabas", "pegabas", "vuelta", "xcode", "puerta", "plugin", "oficial", "compila", "tests", "simulador", "errores", "solo", "claude", "iphone", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 14 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  if (t > T.barra - 0.05 && t < ENTER + 0.1) return null; // el comando ya se escribe en la terminal
  const c = chunks[i];
  const side = sideAt(t);
  const left = side === null ? 40 : side === "R" ? 40 : 400;
  const width = side === null ? 1000 : 640;
  const top = side === null ? 1110 : 1345;
  const pop2 = 0.88 + 0.12 * ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top, left, width, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 18px", transform: `scale(${pop2})` }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 66, letterSpacing: -1, color: key ? TEAL : "#fff", opacity: said ? 1 : 0.35, WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

export const XcodeReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(1, clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.compilar, T.pero, T.puerta, ENTER].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.035, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <MenuBar />
      <Dock />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <NoAccess />
        <Issues />
        <Plug />
        <PRCard />
        <Works />
        <Console />
        <Term />
        <EnterKey />
        <Share />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,0,10,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/xcode.wav")} />}
    </AbsoluteFill>
  );
};
