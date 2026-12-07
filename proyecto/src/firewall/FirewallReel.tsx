// Vídeo: Firewall vs WAF, "tu firewall dejó pasar el ataque" (2026-11-06). ~57 s, voz Emilio.
// Recreado de la referencia DfSF66hMZfr (RickTheEngineer): escritorio retro tipo Windows 95 con ventanas que se abren,
// mapa de red arriba (INTERNET → FIREWALL → WAF → SERVIDOR) y ventana de detalle abajo; la mascota explica a un lado
// y cambia de lado en cada bloque (la ventana de detalle se desplaza al otro lado).
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../firewall.timing.json";
import envJson from "../firewall.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.2;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const PIX = "Silkscreen, monospace";
const NAVY = "#000080";
const SILVER = "#C0C0C0";
const DARK = "#404040";
const RED = "#E8232F";
const GREEN = "#14A83C";
const YEL = "#FFD400";
const INK = "#18222F";

export const T = {
  pasar: A("pasar"),
  perfecto: A("perfecto"),
  como: A("como"),
  tienda: A("tienda"),
  cualquiera: A("cualquiera"),
  servidor: A("servidor"),
  fw1: A("firewall", 1),
  control: A("control"),
  sobre0: A("sobre", 0),
  donde: A("donde"),
  puerta0: A("puerta", 0),
  protocolo: A("protocolo"),
  puerta1: A("puerta", 1),
  p443: A("443"),
  abierta: A("abierta"),
  todos: A("todos"),
  p22: A("22"),
  oficina: A("oficina"),
  todo: A("todo"),
  cerrado: A("cerrado"),
  pero: A("pero"),
  problema: A("problema"),
  nunca: A("nunca"),
  cliente: A("cliente"),
  atacante: A("atacante"),
  exacta: A("exactamente"),
  entonces: A("entonces"),
  dentro: A("dentro", 0),
  porque: A("porque"),
  comandos: A("comandos"),
  login: A("login"),
  otro: A("otro"),
  esconde: A("esconde"),
  resena: A("resena"),
  bot: A("bot"),
  miles: A("miles"),
  minuto: A("minuto"),
  eso: A("eso", 0),
  waf0: A("waf", 0),
  aplicaciones: A("aplicaciones"),
  es: A("es", 1),
  rayos: A("rayos"),
  descifra: A("descifra"),
  carta: A("carta"),
  sobre2: A("sobre", 2),
  decide: A("decide"),
  quien: A("quien", 1),
  puertaQ: A("puerta", -1),
  waf1: A("waf", 1),
  dice: A("dice"),
  porEso: A("por", -1),
  dos: A("dos"),
  tuWeb: A("tu", -1),
  waf2: A("waf", 2),
  solo: A("solo", -1),
  sigueme: A("sigueme"),
  y_: A("y", 2),
  y2: A("y", 4),
  puerta3: A("puerta", 3),
  uno: A("uno"),
  base: A("base"),
};
const CUTS = [T.como - 0.12, T.pero - 0.1, T.entonces - 0.12, T.eso - 0.12, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondo: escritorio turquesa retro con profundidad ----------
const Desktop: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse at 50% 35%, #1aa6a2 0%, #0c8784 38%, #06605f 75%, #043f45 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 200, top: 200 + Math.cos(t * 0.4) * 140, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(130,255,240,0.22) 0%, transparent 60%)" }} />
      <div style={{ position: "absolute", left: 600 - 600 + Math.cos(t * 0.3) * 120, top: 1100, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.26) 0%, transparent 62%)" }} />
      {/* iconos del escritorio desenfocados */}
      {["Mi PC", "Papelera", "Red"].map((n, i) => (
        <div key={n} style={{ position: "absolute", left: 36 + i * 130, top: 150, width: 110, textAlign: "center", filter: "blur(2.5px)", opacity: 0.75 }}>
          <div style={{ width: 64, height: 54, margin: "0 auto", background: i === 1 ? "#d8d8d8" : "#c8c8c8", border: "4px solid #222", borderRadius: i === 1 ? "4px 4px 14px 14px" : 4 }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, color: "#fff", marginTop: 6 }}>{n}</div>
        </div>
      ))}
      {/* cuadros flotantes desenfocados: profundidad */}
      {Array.from({ length: 9 }).map((_, i) => {
        const w = 120 + rnd(i) * 200;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 100 + Math.sin(t * 0.3 + i) * 30,
              top: 300 + rnd(i + 40) * 1400 - ((t * 10 * (1 + (i % 3))) % 300),
              width: w,
              height: w * 0.7,
              background: i % 2 ? "rgba(192,192,192,0.18)" : "rgba(0,0,128,0.16)",
              border: "3px solid rgba(255,255,255,0.12)",
              filter: "blur(9px)",
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.14, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- ventana Windows 95 ----------
const bevel = (inset = false): React.CSSProperties => ({
  borderStyle: "solid",
  borderWidth: 4,
  borderColor: inset ? `${DARK} #fff #fff ${DARK}` : `#fff ${DARK} ${DARK} #fff`,
});
const Btn: React.FC<{ children: React.ReactNode; w?: number; pressed?: boolean; size?: number }> = ({ children, w, pressed, size = 24 }) => (
  <div style={{ ...bevel(pressed), background: SILVER, width: w, padding: "6px 14px", fontFamily: SANS, fontWeight: 700, fontSize: size, color: "#000", textAlign: "center", boxShadow: pressed ? "none" : "2px 2px 0 #000" }}>{children}</div>
);
const Win: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; icon?: string; active?: boolean; style?: React.CSSProperties; bodyBg?: string }> = ({
  title,
  w,
  h,
  children,
  active = true,
  style,
  bodyBg = SILVER,
}) => (
  <div style={{ width: w, height: h, background: SILVER, ...bevel(), boxShadow: "6px 6px 0 rgba(0,0,0,0.45), 0 30px 70px rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", boxSizing: "border-box", ...style }}>
    <div style={{ height: 46, margin: 3, background: active ? `linear-gradient(90deg, ${NAVY}, #1084D0)` : "linear-gradient(90deg, #808080, #b5b5b5)", display: "flex", alignItems: "center", paddingLeft: 12, gap: 10, flexShrink: 0 }}>
      <div style={{ width: 22, height: 22, background: YEL, border: "2px solid #000" }} />
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 25, color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>{title}</div>
      {["_", "□", "×"].map((c) => (
        <div key={c} style={{ ...bevel(), borderWidth: 3, width: 32, height: 30, background: SILVER, fontFamily: SANS, fontWeight: 900, fontSize: 22, lineHeight: "24px", textAlign: "center", marginRight: c === "×" ? 6 : 0, color: "#000", boxSizing: "border-box" }}>{c}</div>
      ))}
    </div>
    <div style={{ flex: 1, margin: "4px 8px 8px", position: "relative", overflow: "hidden", background: bodyBg, ...(bodyBg !== SILVER ? bevel(true) : {}) }}>{children}</div>
  </div>
);

// ventana que se abre con muelle (efecto "zoom" de Windows)
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string }> = ({ at, until = 999, x, y, children, origin = "50% 50%" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.2) return null;
  const p = sp(at, 240, 16);
  const out = ease(t, until, 0.18, Easing.in(Easing.cubic));
  return (
    <Abs style={{ left: x, top: y, transform: `scale(${(0.55 + 0.45 * p) * (1 - out * 0.6)})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>
      {children}
    </Abs>
  );
};

// ---------- iconos pixel-ish ----------
const Globe: React.FC<{ s: number }> = ({ s }) => {
  const { t } = useT();
  const r = (t * 30) % 120;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <defs>
        <clipPath id="gc">
          <circle cx={50} cy={50} r={44} />
        </clipPath>
      </defs>
      <circle cx={50} cy={50} r={44} fill="#2a6cf0" stroke="#000" strokeWidth={5} />
      <g clipPath="url(#gc)">
        {[-120, 0].map((o) => (
          <g key={o} transform={`translate(${r + o},0)`} fill="#2fbf3a">
            <path d="M10 25 Q25 15 38 25 Q42 40 30 48 Q20 46 14 38Z" />
            <path d="M40 55 Q55 50 62 62 Q60 80 48 86 Q40 72 40 55Z" />
            <path d="M70 20 Q90 18 100 35 Q92 45 78 40 Q68 32 70 20Z" />
            <path d="M85 60 Q100 58 108 70 Q98 82 88 74Z" />
          </g>
        ))}
      </g>
      <ellipse cx={36} cy={30} rx={12} ry={6} fill="rgba(255,255,255,0.45)" />
    </svg>
  );
};
const Server: React.FC<{ s: number; alarm?: number; ok?: number }> = ({ s, alarm = 0, ok = 0 }) => {
  const { t } = useT();
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: alarm > 0 ? `drop-shadow(0 0 ${18 * alarm}px rgba(255,40,40,0.9))` : undefined }}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(10,${12 + i * 26})`}>
          <rect width={80} height={22} fill={alarm > 0.5 ? "#ffb3b3" : "#ddd6c4"} stroke="#000" strokeWidth={4} />
          <rect x={8} y={8} width={34} height={6} fill="#555" />
          <circle cx={62} cy={11} r={4} fill={alarm > 0.5 ? RED : Math.sin(t * 9 + i * 2) > 0 ? "#2bdc4a" : "#0a6a1a"} />
          <circle cx={72} cy={11} r={4} fill={ok > 0 ? "#2bdc4a" : "#c49a00"} />
        </g>
      ))}
    </svg>
  );
};
// barrera de control: caseta + brazo a rayas + semáforo
const Gate: React.FC<{ s: number; arm: number; light: "g" | "r" | "y" }> = ({ s, arm, light }) => (
  <svg width={s * 1.5} height={s} viewBox="0 0 150 100">
    <g transform={`rotate(${-arm} 92 62)`}>
      <rect x={4} y={56} width={90} height={12} fill={YEL} stroke="#000" strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={10 + i * 22} y={57} width={10} height={10} fill="#111" />
      ))}
    </g>
    <rect x={88} y={30} width={44} height={66} fill="#a9a9a9" stroke="#000" strokeWidth={4} />
    <rect x={96} y={40} width={28} height={18} fill="#6fd3ff" stroke="#000" strokeWidth={3} />
    <rect x={84} y={22} width={52} height={10} fill="#555" stroke="#000" strokeWidth={3} />
    <rect x={102} y={0} width={16} height={22} fill="#222" stroke="#000" strokeWidth={2} />
    <circle cx={110} cy={7} r={4.5} fill={light === "r" ? "#ff3030" : "#4a1010"} />
    <circle cx={110} cy={16} r={4.5} fill={light === "g" ? "#30ff60" : "#0d3d16"} />
    <circle cx={92} cy={62} r={5} fill="#333" />
  </svg>
);
// máquina de rayos X (WAF)
const XRay: React.FC<{ s: number; scan?: boolean; alarm?: number }> = ({ s, scan = true, alarm = 0 }) => {
  const { t } = useT();
  const y = 20 + ((t * 60) % 50);
  return (
    <svg width={s * 1.2} height={s} viewBox="0 0 120 100" style={{ filter: alarm > 0 ? `drop-shadow(0 0 ${16 * alarm}px rgba(255,40,40,0.9))` : `drop-shadow(0 0 10px rgba(20,211,214,0.6))` }}>
      <rect x={6} y={10} width={108} height={74} fill="#2b2f3a" stroke="#000" strokeWidth={4} />
      <rect x={16} y={18} width={88} height={52} fill={alarm > 0.5 ? "#3a0c10" : "#04161c"} stroke="#14D3D6" strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={16} x2={104} y1={28 + i * 12} y2={28 + i * 12} stroke="rgba(20,211,214,0.25)" strokeWidth={1} />
      ))}
      {scan ? <rect x={16} y={y} width={88} height={3} fill={alarm > 0.5 ? "#ff4040" : "#7FF3F0"} /> : null}
      <text x={60} y={80} fontFamily={PIX} fontSize={10} fill="#7FF3F0" textAnchor="middle" fontWeight={700}>
        RAYOS X
      </text>
      <rect x={20} y={84} width={80} height={10} fill="#555" stroke="#000" strokeWidth={3} />
    </svg>
  );
};
const Envelope: React.FC<{ w: number; label?: string; tint?: string; open?: number; glow?: string }> = ({ w, label, tint = "#FFF3C4", open = 0, glow }) => (
  <div style={{ width: w, height: w * 0.66, position: "relative", filter: glow ? `drop-shadow(0 0 ${w * 0.12}px ${glow})` : "drop-shadow(3px 3px 0 rgba(0,0,0,0.5))" }}>
    <svg width={w} height={w * 0.66} viewBox="0 0 120 80" style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={3} y={3} width={114} height={74} fill={tint} stroke="#000" strokeWidth={5} />
      <path d={open > 0 ? `M3 3 L60 ${44 - open * 80} L117 3` : "M3 3 L60 44 L117 3"} fill="none" stroke="#000" strokeWidth={5} />
    </svg>
    {label ? (
      <div style={{ position: "absolute", left: "16%", right: "16%", bottom: "12%", background: "#fff", border: `${Math.max(2, w * 0.02)}px solid #000`, fontFamily: PIX, fontWeight: 700, fontSize: w * 0.14, textAlign: "center", color: "#000", whiteSpace: "nowrap", lineHeight: 1.15 }}>
        {label}
      </div>
    ) : null}
  </div>
);
const Person: React.FC<{ s: number; hacker?: boolean }> = ({ s, hacker }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    {hacker ? (
      <>
        <path d="M18 98 Q20 58 50 54 Q80 58 82 98Z" fill="#1b1b1f" stroke="#000" strokeWidth={4} />
        <path d="M26 54 Q22 10 50 8 Q78 10 74 54 Q62 62 50 62 Q38 62 26 54Z" fill="#1b1b1f" stroke="#000" strokeWidth={4} />
        <ellipse cx={50} cy={38} rx={15} ry={17} fill="#000" />
        <circle cx={44} cy={36} r={2.6} fill="#ff4040" />
        <circle cx={56} cy={36} r={2.6} fill="#ff4040" />
      </>
    ) : (
      <>
        <path d="M18 98 Q20 60 50 56 Q80 60 82 98Z" fill="#2f6fe0" stroke="#000" strokeWidth={4} />
        <circle cx={50} cy={34} r={20} fill="#f2c9a0" stroke="#000" strokeWidth={4} />
        <path d="M30 30 Q32 12 50 12 Q70 12 70 30 Q60 22 50 24 Q40 22 30 30Z" fill="#5a3410" stroke="#000" strokeWidth={3} />
        <circle cx={43} cy={36} r={2.4} fill="#000" />
        <circle cx={57} cy={36} r={2.4} fill="#000" />
        <path d="M43 44 Q50 49 57 44" stroke="#000" strokeWidth={3} fill="none" />
      </>
    )}
  </svg>
);
const Bot: React.FC<{ s: number }> = ({ s }) => {
  const { t } = useT();
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <line x1={50} y1={6} x2={50} y2={20} stroke="#000" strokeWidth={4} />
      <circle cx={50} cy={6} r={5} fill={Math.sin(t * 12) > 0 ? RED : "#7a1010"} stroke="#000" strokeWidth={2} />
      <rect x={16} y={20} width={68} height={52} rx={8} fill="#b9c2cc" stroke="#000" strokeWidth={4} />
      <rect x={28} y={34} width={16} height={12} fill={RED} stroke="#000" strokeWidth={3} />
      <rect x={56} y={34} width={16} height={12} fill={RED} stroke="#000" strokeWidth={3} />
      <rect x={34} y={56} width={32} height={6} fill="#333" />
      <rect x={26} y={74} width={48} height={22} fill="#8a949e" stroke="#000" strokeWidth={4} />
    </svg>
  );
};
const Door: React.FC<{ w: number; num: string; open?: boolean; locked?: boolean; hl?: number; note?: string }> = ({ w, num, open, locked, hl = 0, note }) => (
  <div style={{ width: w, textAlign: "center", fontFamily: PIX, fontWeight: 700, color: "#000" }}>
    <div style={{ fontSize: w * 0.26, marginBottom: 4 }}>{num}</div>
    <div style={{ width: w, height: w * 1.5, position: "relative", background: open ? "#ffe9a8" : "#2a1a0e", border: "5px solid #000", boxShadow: hl > 0 ? `0 0 ${40 * hl}px rgba(255,220,80,${hl})` : "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 4,
          background: open ? "linear-gradient(90deg, #c47a2c, #a0571a)" : "linear-gradient(90deg, #a0571a, #7a3f10)",
          border: "3px solid #000",
          transformOrigin: "0% 50%",
          transform: open ? "perspective(400px) rotateY(-62deg)" : "none",
        }}
      >
        {!open ? <div style={{ position: "absolute", right: "14%", top: "48%", width: w * 0.08, height: w * 0.08, borderRadius: "50%", background: YEL, border: "2px solid #000" }} /> : null}
      </div>
      {locked ? (
        <svg width={w * 0.5} height={w * 0.55} viewBox="0 0 40 44" style={{ position: "absolute", left: w * 0.22, top: w * 0.45 }}>
          <path d="M10 20 V12 Q10 3 20 3 Q30 3 30 12 V20" stroke="#000" strokeWidth={5} fill="none" />
          <rect x={4} y={18} width={32} height={24} fill={YEL} stroke="#000" strokeWidth={4} />
          <rect x={18} y={26} width={4} height={8} fill="#000" />
        </svg>
      ) : null}
    </div>
    {note ? <div style={{ fontSize: w * 0.16, marginTop: 4, color: "#1a5a1a" }}>{note}</div> : null}
  </div>
);
const Check: React.FC<{ s: number; ok?: boolean }> = ({ s, ok = true }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    {ok ? <path d="M6 22 L16 32 L35 8" stroke={GREEN} strokeWidth={8} fill="none" strokeLinecap="square" /> : <path d="M8 8 L32 32 M32 8 L8 32" stroke={RED} strokeWidth={8} strokeLinecap="square" />}
  </svg>
);
const Warn: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <path d="M20 3 L38 36 L2 36Z" fill={YEL} stroke="#000" strokeWidth={3} />
    <rect x={18} y={13} width={4} height={13} fill="#000" />
    <rect x={18} y={29} width={4} height={4} fill="#000" />
  </svg>
);
const Badge: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, color = RED, size = 40, rot = -6, style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 280, 13);
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: clamp01(p * 3), fontFamily: PIX, fontWeight: 700, fontSize: size, color: "#fff", background: color, border: "4px solid #000", padding: "4px 16px", boxShadow: "4px 4px 0 #000", whiteSpace: "nowrap", ...style }}>
      {children}
    </div>
  );
};
const Cursor: React.FC<{ x: number; y: number; click?: number }> = ({ x, y, click = 0 }) => (
  <svg width={40} height={56} viewBox="0 0 20 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - click * 0.15})`, filter: "drop-shadow(2px 2px 0 rgba(0,0,0,0.4))" }}>
    <path d="M1 1 L1 22 L6 17 L10 26 L13 25 L9 16 L16 16Z" fill="#fff" stroke="#000" strokeWidth={1.6} />
  </svg>
);
const typedS = (s: string, t: number, t0: number, cps = 20) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - t0) * cps))));
const Caret: React.FC = () => {
  const { t } = useT();
  return <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span>;
};
const Field: React.FC<{ label: string; w: number; children?: React.ReactNode; color?: string }> = ({ label, w, children, color = "#000" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 28 }}>
    <div style={{ width: 110 }}>{label}</div>
    <div style={{ ...bevel(true), background: "#fff", width: w, height: 48, fontFamily: MONO, fontWeight: 700, fontSize: 26, color, lineHeight: "40px", paddingLeft: 8, whiteSpace: "nowrap", overflow: "hidden", boxSizing: "border-box" }}>{children}</div>
  </div>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: T.decide - 0.6, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.perfecto, g: "shrug" },
  { at: T.como, g: "explain" },
  { at: T.fw1, g: "point" },
  { at: T.p443, g: "explain" },
  { at: T.cerrado, g: "point" },
  { at: T.pero, g: "shrug" },
  { at: T.nunca, g: "point" },
  { at: T.cliente, g: "explain" },
  { at: T.exacta, g: "shrug" },
  { at: T.entonces, g: "explain" },
  { at: T.comandos, g: "point" },
  { at: T.bot, g: "shrug" },
  { at: T.eso, g: "cheer" },
  { at: T.aplicaciones, g: "explain" },
  { at: T.descifra, g: "point" },
  { at: T.decide, g: "explain" },
  { at: T.dos, g: "cheer" },
  { at: T.tuWeb, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.54;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  const pin = sp(cur.at + (idx === 0 ? 0.0 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 120 : 120;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1610 + Math.sin(t * 3.1) * 7;
  const hops = [T.perfecto, T.problema, T.waf0, T.dos];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,20,30,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// geometría de la ventana de detalle según el lado de la mascota (se desliza al cambiar)
const DW = 720;
const DH = 640;
const DTOP = 690;
const useDetailX = () => {
  const { t } = useT();
  let x = sideAt(0) === "L" ? 350 : 10;
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const target = s.side === "L" ? 350 : 10;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ---------- mapa de red (ventana de arriba) ----------
const GX = { net: 70, fw: 330, waf: 600, srv: 840 };
type Env = { spawn: number; kind: "ok" | "bad" | "port" };
const ENVS: Env[] = Array.from({ length: 80 }).map((_, i) => ({ spawn: T.cualquiera + i * 0.6, kind: i % 4 === 3 ? "bad" : i % 5 === 2 ? "port" : "ok" }));
const TRAVEL = 2.4;
const envState = (e: Env, t: number) => {
  const p = (t - e.spawn) / TRAVEL;
  const xFrom = GX.net + 90;
  const xTo = GX.srv;
  let x = xFrom + (xTo - xFrom) * p;
  const atGateT = e.spawn + ((GX.fw - xFrom) / (xTo - xFrom)) * TRAVEL;
  const atWafT = e.spawn + ((GX.waf - xFrom) / (xTo - xFrom)) * TRAVEL;
  let dead = -1;
  if (e.kind === "port" && atGateT > T.todo && t > atGateT) {
    x = GX.fw - 10;
    dead = t - atGateT;
  }
  if (e.kind === "bad" && atWafT > T.waf0 + 0.3 && t > atWafT) {
    x = GX.waf - 10;
    dead = t - atWafT;
  }
  const arriveT = e.spawn + TRAVEL;
  return { p, x, dead, arriveT };
};
const MapWin: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pFw = sp(T.fw1, 220, 12);
  const pWaf = sp(T.waf0, 220, 12);
  const outro = ease(t, T.sigueme - 0.2, 0.35, Easing.in(Easing.cubic));
  // servidor en alarma cuando le llega un sobre "malo" después del problema y antes del WAF
  const hits = ENVS.filter((e) => e.kind === "bad" && e.spawn + TRAVEL > T.problema && e.spawn + TRAVEL < T.waf0 + 1.6).map((e) => e.spawn + TRAVEL);
  const alarm = hits.reduce((a, h) => Math.max(a, t > h && t < h + 0.6 ? 1 - (t - h) / 0.6 : 0), 0);
  const fwBlock = ENVS.some((e) => {
    const s = envState(e, t);
    return e.kind === "port" && s.dead >= 0 && s.dead < 0.5;
  });
  const near = ENVS.some((e) => {
    const s = envState(e, t);
    return s.dead < 0 && Math.abs(s.x - GX.fw) < 70 && t > e.spawn;
  });
  const wafBlock = ENVS.some((e) => {
    const s = envState(e, t);
    return e.kind === "bad" && s.dead >= 0 && s.dead < 0.5;
  });
  return (
    <Pop at={T.como - 0.05} until={T.sigueme - 0.2} x={40} y={290} origin="50% 0%">
      <div style={{ transform: `scale(${1 - outro * 0.3})`, transformOrigin: "50% 0%" }}>
        <Win title="noticiasde.ia — Mapa de red" w={1000} h={360} bodyBg="#fff">
          <svg width={980} height={290} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={GX.net + 80} x2={GX.srv + 20} y1={120} y2={120} stroke="#888" strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-t * 40} />
          </svg>
          <Abs style={{ left: GX.net - 50, top: 50 }}>
            <Globe s={130} />
          </Abs>
          <Abs style={{ left: GX.srv - 30, top: 52 }}>
            <Server s={130} alarm={alarm} ok={t > T.dos ? 1 : 0} />
          </Abs>
          {t > T.fw1 - 0.05 ? (
            <Abs style={{ left: GX.fw - 80, top: 60 - (1 - pFw) * 120, opacity: clamp01(pFw * 2) }}>
              <Gate s={110} arm={near ? 70 : 0} light={fwBlock ? "r" : near ? "g" : "r"} />
            </Abs>
          ) : null}
          {t > T.waf0 - 0.05 ? (
            <Abs style={{ left: GX.waf - 60, top: 56 - (1 - pWaf) * 120, opacity: clamp01(pWaf * 2) }}>
              <XRay s={115} alarm={wafBlock ? 1 : 0} />
            </Abs>
          ) : null}
          {ENVS.map((e, i) => {
            const s = envState(e, t);
            if (t < e.spawn || s.p > 1.05 || (s.dead >= 0 && s.dead > 0.7)) return null;
            const fade = s.dead >= 0 ? 1 - s.dead / 0.7 : clamp01(s.p * 8) * clamp01((1.05 - s.p) * 10);
            const red = e.kind === "bad" && s.x > GX.waf - 40 && t > T.waf0;
            return (
              <Abs key={i} style={{ left: s.x - 34, top: 96 - (s.dead >= 0 ? s.dead * 30 : 0), opacity: fade }}>
                <Envelope w={68} label={e.kind === "port" ? "3389" : "443"} tint={red ? "#ff9b9b" : "#FFF3C4"} />
                {s.dead >= 0 ? (
                  <Abs style={{ left: 14, top: -34 }}>
                    <Check s={40} ok={false} />
                  </Abs>
                ) : null}
              </Abs>
            );
          })}
          {[
            ["INTERNET", GX.net + 15, 0],
            ["FIREWALL", GX.fw + 2, T.fw1],
            ["WAF", GX.waf + 10, T.waf0],
            ["SERVIDOR", GX.srv + 35, 0],
          ].map(([n, x, at]) =>
            t >= (at as number) ? (
              <div key={n as string} style={{ position: "absolute", left: (x as number) - 100, width: 200, top: 196, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 28, color: "#000" }}>
                {n}
              </div>
            ) : null,
          )}
        </Win>
      </div>
    </Pop>
  );
};

// ---------- ventanas de detalle ----------
const Detail: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; bodyBg?: string }> = ({ from, to, title, children, bodyBg }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP}>
      <Win title={title} w={DW} h={DH} bodyBg={bodyBg}>
        {children}
      </Win>
    </Pop>
  );
};
const IW = DW - 24; // ancho interior aprox.

// GANCHO: la barrera deja pasar el sobre y el servidor cae
const HookWin: React.FC = () => {
  const { t } = useT();
  const p = ease(t, 0.1, 1.5, Easing.inOut(Easing.cubic));
  const ex = -80 + p * 900;
  const near = ex > 330 && ex < 700;
  const hacked = t > T.perfecto;
  return (
    <Pop at={0} until={CUTS[0]} x={60} y={300}>
      <Win title="Monitor de red — tienda" w={960} h={860} bodyBg="#fff">
        <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 80, color: "#000" }}>FIREWALL</div>
        <Abs style={{ left: 330, top: 220 }}>
          <Gate s={260} arm={near ? 70 : 0} light={near ? "g" : "r"} />
        </Abs>
        <Abs style={{ left: ex, top: 340 }}>
          <Envelope w={200} label="443 TCP" />
        </Abs>
        {t > T.pasar + 0.15 ? (
          <Abs style={{ left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: PIX, fontWeight: 700, fontSize: 64, color: GREEN }}>
            <Check s={70} /> PERMITIDO
          </Abs>
        ) : null}
        <div style={{ position: "absolute", left: 10, right: 10, bottom: 10, ...bevel(true), padding: "8px 14px", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: hacked ? RED : "#000", background: SILVER }}>
          servidor: {hacked ? "¡HACKEADO!" : "OK"}
        </div>
      </Win>
    </Pop>
  );
};
const BSOD: React.FC = () => {
  const { t } = useT();
  if (t < T.perfecto + 0.1 || t > CUTS[0] + 0.05) return null;
  const g = Math.floor(t * 30) % 3;
  return (
    <AbsoluteFill style={{ background: "#0000AA", transform: `translateX(${g === 1 ? 12 : g === 2 ? -8 : 0}px)` }}>
      <Abs style={{ top: 560, left: 90, right: 90, fontFamily: PIX, color: "#fff", fontSize: 40, lineHeight: 1.5 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <span style={{ background: "#AAAAAA", color: "#0000AA", padding: "4px 20px", fontWeight: 700 }}>SERVIDOR</span>
        </div>
        <div>Error fatal 0E en 0028:C0DE0443.</div>
        <div style={{ marginTop: 30 }}>Un ataque entró por el puerto 443.</div>
        <div style={{ marginTop: 30 }}>El firewall lo dejó pasar.</div>
        <div style={{ marginTop: 50, textAlign: "center" }}>
          * Pulsa una tecla <Caret />
        </div>
      </Abs>
    </AbsoluteFill>
  );
};

// tienda online
const Shop: React.FC = () => {
  const { t } = useT();
  const visits = Math.floor(443 + Math.max(0, t - T.cualquiera) * 180);
  return (
    <Detail from={CUTS[0]} to={T.fw1 - 0.15} title="Gadget Shop — Internet Explorer">
      <div style={{ padding: 18, fontFamily: SANS, color: "#000" }}>
        <div style={{ ...bevel(true), background: "#fff", fontFamily: MONO, fontSize: 22, padding: "4px 10px", marginBottom: 16 }}>http://tienda.example/</div>
        <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 64, color: "#d0108c", textShadow: "3px 3px 0 #ffd400" }}>GADGET SHOP</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 700, fontSize: 26, margin: "10px 0 18px" }}>
          Visitas
          <span style={{ background: "#000", color: "#2bdc4a", fontFamily: MONO, padding: "2px 10px", letterSpacing: 3 }}>{String(visits).padStart(6, "0")}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 22 }}>
          <svg width={150} height={90} viewBox="0 0 75 45">
            <rect x={6} y={10} width={44} height={16} rx={4} fill="#ff4fb0" stroke="#000" strokeWidth={3} />
            <rect x={50} y={13} width={18} height={10} fill="#ffd400" stroke="#000" strokeWidth={3} />
            <rect x={14} y={26} width={12} height={16} fill="#5d2bd0" stroke="#000" strokeWidth={3} />
            <circle cx={70} cy={18} r={3} fill="#7FF3F0" />
          </svg>
          <div style={{ fontWeight: 800, fontSize: 32 }}>Pistola láser</div>
          <div style={{ fontWeight: 900, fontSize: 36, color: "#d0108c" }}>19 €</div>
          <Btn>Comprar</Btn>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label="Usuario" w={360} />
          <Field label="Clave" w={360}>••••••</Field>
        </div>
      </div>
      {t > T.tienda ? <Badge at={T.tienda + 0.1} color="#1084D0" style={{ right: 20, top: 120 }}>ONLINE</Badge> : null}
    </Detail>
  );
};

// el firewall lee solo el sobre
const Checkpoint: React.FC = () => {
  const { t } = useT();
  const rows: [string, string, number][] = [
    ["De", "203.0.113.7", T.donde],
    ["Puerta", "443", T.puerta0],
    ["Protocolo", "TCP", T.protocolo],
  ];
  const scan = (Math.sin(t * 3) + 1) / 2;
  return (
    <Detail from={T.fw1 - 0.15} to={T.puerta1 - 0.12} title="FIREWALL.EXE — Control">
      <Abs style={{ left: 40, top: 30 }}>
        <div style={{ position: "relative" }}>
          <Envelope w={320} label="443 TCP" />
          <div style={{ position: "absolute", left: -10, right: -10, top: 10 + scan * 200, height: 6, background: "rgba(255,40,40,0.8)", boxShadow: "0 0 18px rgba(255,40,40,0.9)" }} />
        </div>
      </Abs>
      <Abs style={{ left: 420, top: 90 }}>
        <Gate s={150} arm={0} light="y" />
      </Abs>
      {t > T.sobre0 ? <Badge at={T.sobre0} color={NAVY} size={34} rot={4} style={{ left: 150, top: 8 }}>SOLO EL SOBRE</Badge> : null}
      <Abs style={{ left: 30, right: 30, top: 300, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map(([k, v, at]) => {
          const on = t > at;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#000" }}>
              <div style={{ width: 200 }}>{k}:</div>
              <div style={{ flex: 1, padding: "4px 12px", background: on ? NAVY : "transparent", color: on ? "#fff" : "#000", fontFamily: MONO }}>{v}</div>
              <div style={{ width: 44 }}>{on ? <Check s={44} /> : null}</div>
            </div>
          );
        })}
      </Abs>
    </Detail>
  );
};

// reglas
const Rules: React.FC = () => {
  const { t } = useT();
  const rows: { act: string; port: string; from: string; at: number; c: string; fromAt: number }[] = [
    { act: "PERMITIR", port: "443 web", from: "todos", at: T.p443, c: GREEN, fromAt: T.todos },
    { act: "PERMITIR", port: "22 admin", from: "oficina", at: T.p22, c: GREEN, fromAt: T.oficina },
    { act: "BLOQUEAR", port: "resto", from: "todos", at: T.todo, c: RED, fromAt: T.todo + 0.2 },
  ];
  const applied = t > T.cerrado;
  return (
    <Detail from={T.puerta1 - 0.12} to={CUTS[1]} title="Reglas de entrada">
      <div style={{ padding: 20, fontFamily: SANS, color: "#000" }}>
        <div style={{ display: "flex", fontWeight: 800, fontSize: 28, ...bevel(), background: SILVER, padding: "4px 8px" }}>
          <div style={{ width: 230 }}>Acción</div>
          <div style={{ width: 230 }}>Puerta</div>
          <div>Desde</div>
        </div>
        <div style={{ ...bevel(true), background: "#fff", height: 330, padding: "10px 8px" }}>
          {rows.map((r) => {
            if (t < r.at - 0.05) return null;
            const p = ease(t, r.at - 0.05, 0.25);
            return (
              <div key={r.port} style={{ display: "flex", alignItems: "center", fontWeight: 800, fontSize: 34, height: 96, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
                <div style={{ width: 230, color: r.c, fontFamily: PIX, fontWeight: 700, fontSize: 32 }}>{r.act}</div>
                <div style={{ width: 230, fontFamily: MONO }}>{r.port}</div>
                <div style={{ padding: "2px 10px", background: t > r.fromAt ? NAVY : "transparent", color: t > r.fromAt ? "#fff" : "#000" }}>{r.from}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, marginTop: 20 }}>
          <Btn>Aceptar</Btn>
          <Btn>Cancelar</Btn>
          <Btn pressed={applied && t < T.cerrado + 0.3}>Aplicar</Btn>
        </div>
      </div>
      {applied ? <Cursor x={600} y={500} click={t < T.cerrado + 0.3 ? 1 : 0} /> : null}
    </Detail>
  );
};

// re-gancho: la puerta 443 no se puede cerrar
const Doors: React.FC = () => {
  const { t } = useT();
  const nums = ["21", "22", "23", "25", "80", "443", "3306", "3389"];
  const hl = 0.6 + 0.4 * Math.sin(t * 6);
  return (
    <Detail from={CUTS[1]} to={T.y_ - 0.12} title="servidor — Puertos">
      <Abs style={{ left: 30, right: 30, top: 24, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", rowGap: 18, justifyItems: "center" }}>
        {nums.map((n) => (
          <Door key={n} w={110} num={n} open={n === "443"} locked={n !== "443" && n !== "22"} hl={n === "443" && t > T.puerta3 ? hl : 0} note={n === "22" ? "oficina" : undefined} />
        ))}
      </Abs>
      {t > T.nunca ? <Badge at={T.nunca} size={42} style={{ left: 170, top: 520 }}>NO SE CIERRA</Badge> : null}
    </Detail>
  );
};
// cliente y atacante idénticos
const Same: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pa = sp(T.atacante, 220, 14);
  const pe = sp(T.exacta, 260, 12);
  return (
    <Detail from={T.y_ - 0.12} to={CUTS[2]} title="Entrando por el 443">
      <Abs style={{ left: 50, top: 40, textAlign: "center" }}>
        <Person s={190} />
        <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 30, color: "#000" }}>cliente</div>
        <div style={{ marginTop: 16 }}>
          <Envelope w={200} label="443 TCP" />
        </div>
      </Abs>
      {t > T.atacante - 0.05 ? (
        <Abs style={{ left: 440, top: 40, textAlign: "center", transform: `scale(${pa})` }}>
          <Person s={190} hacker />
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 30, color: "#000" }}>atacante</div>
          <div style={{ marginTop: 16 }}>
            <Envelope w={200} label="443 TCP" />
          </div>
        </Abs>
      ) : null}
      {t > T.exacta - 0.05 ? (
        <Abs style={{ left: 290, top: 300, fontFamily: PIX, fontWeight: 700, fontSize: 140, color: NAVY, transform: `scale(${pe})` }}>=</Abs>
      ) : null}
    </Detail>
  );
};

// ¿quién mira dentro del sobre?
const Inside: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={CUTS[2]} to={T.porque - 0.12} title="FIREWALL.EXE — Control" bodyBg="#fff">
      <Abs style={{ left: 170, top: 60 }}>
        <Envelope w={360} label="443 TCP" />
      </Abs>
      {[0, 1, 2].map((i) => (
        <Abs key={i} style={{ left: 120 + i * 190, top: 20 + Math.sin(t * 5 + i) * 14, fontFamily: PIX, fontWeight: 700, fontSize: 90, color: NAVY }}>
          ?
        </Abs>
      ))}
      <Pop at={T.dentro} x={80} y={300}>
        <Win title="Firewall" w={540} h={240}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: 20 }}>
            <Warn s={80} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#000" }}>No puedo ver dentro del sobre.</div>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Btn w={160}>Aceptar</Btn>
          </div>
        </Win>
      </Pop>
    </Detail>
  );
};

// inyección SQL
const Sql: React.FC = () => {
  const { t } = useT();
  const inj = "admin' OR 1=1 --";
  return (
    <Detail from={T.porque - 0.12} to={T.otro - 0.12} title="Gadget Shop — Entrar">
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="Usuario" w={460} color={RED}>
          {typedS(inj, t, T.uno, 14)}
          <Caret />
        </Field>
        <Field label="Clave" w={460}>••••</Field>
      </div>
      <Pop at={T.comandos} x={20} y={200}>
        <Win title="Consulta a la base de datos" w={650} h={250} bodyBg="#fff">
          <div style={{ padding: 14, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#000", lineHeight: 1.4 }}>
            <div>SELECT * FROM users</div>
            <div>
              WHERE name='admin'<span style={{ background: t > T.base ? RED : "transparent", color: t > T.base ? "#fff" : "#000" }}> OR 1=1 --</span>
            </div>
          </div>
        </Win>
      </Pop>
      <Badge at={T.login} size={40} style={{ left: 170, top: 480 }}>INYECCIÓN SQL</Badge>
    </Detail>
  );
};

// XSS en una reseña
const Xss: React.FC = () => {
  const { t } = useT();
  const txt = "¡Me encanta! <script>robar()</script>";
  const n = typedS(txt, t, T.esconde - 0.1, 30);
  const pops = [0, 1, 2, 3].filter((i) => t > T.resena + i * 0.12);
  return (
    <Detail from={T.otro - 0.12} to={T.y2 - 0.12} title="Reseñas — Pistola láser">
      <div style={{ padding: 22, fontFamily: SANS, color: "#000" }}>
        <div style={{ fontWeight: 800, fontSize: 32 }}>
          Ana <span style={{ color: "#e0a000" }}>★★★★★</span>
        </div>
        <div style={{ ...bevel(true), background: "#fff", marginTop: 12, height: 150, padding: 12, fontFamily: MONO, fontWeight: 700, fontSize: 30, lineHeight: 1.35 }}>
          {n.slice(0, 13)}
          <span style={{ color: RED }}>{n.slice(13)}</span>
          <Caret />
        </div>
      </div>
      {pops.map((i) => (
        <Pop key={i} at={T.resena + i * 0.12} x={30 + i * 160} y={300 + (i % 2) * 70}>
          <Win title="Tienda" w={260} h={180}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 10 }}>
              <Person s={70} hacker />
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: RED }}>robar()</div>
            </div>
          </Win>
        </Pop>
      ))}
      <Badge at={T.resena + 0.5} size={40} rot={5} style={{ left: 420, top: 160 }}>XSS</Badge>
    </Detail>
  );
};

// bot de contraseñas
const BotLog: React.FC = () => {
  const { t } = useT();
  const n = Math.floor(Math.min(4812, 60 + Math.max(0, t - T.miles + 0.3) * 3400));
  const names = ["ana", "omar", "pablo", "lucía", "iván", "sara", "kai", "eva", "leo", "noa", "hugo", "mar"];
  const off = Math.floor(Math.max(0, t - T.bot) * 14);
  return (
    <Detail from={T.y2 - 0.12} to={CUTS[3]} title="Registro de accesos">
      <Abs style={{ left: 24, top: 18 }}>
        <Bot s={150} />
      </Abs>
      <Abs style={{ left: 200, top: 30, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#000" }}>intentos / minuto</Abs>
      <Abs style={{ left: 200, top: 70, fontFamily: PIX, fontWeight: 700, fontSize: 84, color: RED }}>{n.toLocaleString("es-ES")}</Abs>
      <Abs style={{ left: 20, right: 20, top: 190, height: 380, ...bevel(true), background: "#fff", overflow: "hidden", fontFamily: MONO, fontWeight: 700, fontSize: 26, padding: "6px 10px" }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", lineHeight: "40px" }}>
            <span>203.0.113.99</span>
            <span>{names[(i + off) % names.length]}</span>
            <span style={{ color: RED }}>401 fallo</span>
          </div>
        ))}
      </Abs>
    </Detail>
  );
};

// WAF: siglas
const WafWord: React.FC = () => {
  const { t } = useT();
  const words = [
    ["W", "eb", 0],
    ["A", "pplication", 1],
    ["F", "irewall", 2],
  ] as const;
  const exp = ease(t, T.aplicaciones - 0.6, 0.6);
  return (
    <Detail from={CUTS[3]} to={T.es - 0.1} title="WAF.EXE" bodyBg="#04161c">
      <Abs style={{ left: 60, top: 60 + (1 - exp) * 120, display: "flex", flexDirection: "column", gap: 10 }}>
        {words.map(([L, rest, i]) => {
          const on = t > T.waf0 + i * 0.12;
          return (
            <div key={L} style={{ fontFamily: PIX, fontWeight: 700, fontSize: 96, color: "#7FF3F0", opacity: on ? 1 : 0, textShadow: "0 0 24px rgba(20,211,214,0.8)", whiteSpace: "nowrap" }}>
              {L}
              <span style={{ fontSize: 64, color: "#fff", opacity: exp }}>{rest}</span>
            </div>
          );
        })}
      </Abs>
      <Abs style={{ left: 60, top: 470, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: YEL, opacity: ease(t, T.aplicaciones, 0.3) }}>firewall de aplicaciones web</Abs>
    </Detail>
  );
};

// WAF: rayos X que leen la carta
const XRayWin: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const into = ease(t, T.es, 0.6);
  const unlock = t > T.descifra;
  const letterP = sp(T.descifra + 0.35, 200, 15);
  const lines: [string, string?][] = [["POST /login"], ["Host: tienda.example"], ["Cookie: sid=7f3a"], ["user=admin", "' OR 1=1 --"]];
  return (
    <Detail from={T.es - 0.1} to={T.decide - 0.6} title="WAF.EXE — Rayos X" bodyBg="#04161c">
      <svg width={IW} height={DH - 70} style={{ position: "absolute", left: 0, top: 0, opacity: 0.4 }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={0} x2={IW} y1={i * 44} y2={i * 44} stroke="#14D3D6" strokeWidth={1} />
        ))}
        {Array.from({ length: 17 }).map((_, i) => (
          <line key={"v" + i} y1={0} y2={DH} x1={i * 44} x2={i * 44} stroke="#14D3D6" strokeWidth={1} />
        ))}
      </svg>
      {t < T.descifra + 0.4 ? (
        <Abs style={{ left: -300 + into * 470, top: 140, opacity: 1 - ease(t, T.descifra + 0.2, 0.25) }}>
          <Envelope w={260} label="443" tint="rgba(127,243,240,0.25)" glow="#14D3D6" />
          <svg width={70} height={80} viewBox="0 0 40 44" style={{ position: "absolute", left: 95, top: -70 }}>
            <path d={unlock ? "M10 20 V12 Q10 3 20 3 Q30 3 30 12 V8" : "M10 20 V12 Q10 3 20 3 Q30 3 30 12 V20"} stroke="#7FF3F0" strokeWidth={5} fill="none" />
            <rect x={4} y={18} width={32} height={24} fill={YEL} stroke="#000" strokeWidth={4} />
          </svg>
        </Abs>
      ) : null}
      {t > T.descifra + 0.3 ? (
        <Abs style={{ left: 40, top: 40, transform: `scale(${letterP})`, transformOrigin: "30% 30%" }}>
          <div style={{ width: 600, background: "rgba(127,243,240,0.08)", border: "4px solid #7FF3F0", boxShadow: "0 0 40px rgba(20,211,214,0.5)", padding: "16px 20px", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "#7FF3F0", lineHeight: 1.5 }}>
            {lines.map(([a, b], i) => (
              <div key={i}>
                {a}
                {b ? <span style={{ color: "#fff", background: t > T.carta + 0.3 ? RED : "transparent" }}>{b}</span> : null}
              </div>
            ))}
          </div>
        </Abs>
      ) : null}
      <Badge at={T.carta} color={GREEN} size={36} rot={-4} style={{ left: 60, top: 330 }}>LA CARTA ✓</Badge>
      <Badge at={T.sobre2} color="#666" size={30} rot={5} style={{ left: 380, top: 340 }}>NO EL SOBRE</Badge>
      <Badge at={T.sobre2 + 0.3} size={46} rot={-8} style={{ left: 150, top: 450 }}>BLOQUEADO</Badge>
    </Detail>
  );
};

// modelo mental: quién/qué puerta vs qué dice
const Model: React.FC = () => {
  const { t } = useT();
  const col = (on: boolean): React.CSSProperties => ({
    position: "absolute",
    top: 16,
    width: 320,
    height: 540,
    ...bevel(true),
    background: on ? "#fff" : "#ddd",
    boxShadow: on ? `0 0 30px ${YEL}` : "none",
    textAlign: "center",
    fontFamily: PIX,
    fontWeight: 700,
    color: "#000",
    transition: "none",
  });
  const fwOn = t > T.decide && t < T.waf1 - 0.1;
  const wafOn = t > T.waf1 - 0.1;
  return (
    <Detail from={T.decide - 0.6} to={T.porEso - 0.1} title="Modelo mental">
      <div style={{ ...col(fwOn), left: 12 }}>
        <div style={{ fontSize: 40, marginTop: 14 }}>FIREWALL</div>
        <div style={{ margin: "20px auto 0", width: 220 }}>
          <Envelope w={220} label="IP · 443" />
        </div>
        <div style={{ fontSize: 44, marginTop: 30, color: t > T.quien ? NAVY : "#888" }}>¿quién?</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 14, opacity: t > T.puertaQ ? 1 : 0.3 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 54, height: 80, background: i === 1 ? "#ffe9a8" : "#7a3f10", border: "4px solid #000" }} />
          ))}
        </div>
        <div style={{ fontSize: 30, marginTop: 8, color: t > T.puertaQ ? NAVY : "#888" }}>¿qué puerta?</div>
      </div>
      <div style={{ ...col(wafOn), left: 352 }}>
        <div style={{ fontSize: 40, marginTop: 14 }}>WAF</div>
        <div style={{ margin: "20px auto 0", width: 230, background: "#04161c", border: "4px solid #000", padding: 10, fontFamily: MONO, fontSize: 22, color: "#7FF3F0", textAlign: "left", lineHeight: 1.4 }}>
          POST /login
          <br />
          user=admin
          <span style={{ color: "#ff7070" }}>' OR..</span>
        </div>
        <div style={{ fontSize: 44, marginTop: 40, color: t > T.dice ? NAVY : "#888" }}>¿qué dice?</div>
      </div>
    </Detail>
  );
};

// los dos + pregunta
const Both: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pq = sp(T.tuWeb - 0.1, 220, 15);
  const pick = t > T.solo ? 1 : t > T.waf2 ? 0 : -1;
  return (
    <Detail from={T.porEso - 0.1} to={CUTS[4]} title="Seguridad de la tienda" bodyBg="#fff">
      <Abs style={{ left: 30, top: 30, display: "flex", alignItems: "center", gap: 20, transform: `scale(${1 - pq * 0.25})`, transformOrigin: "50% 0%" }}>
        <div style={{ textAlign: "center" }}>
          <Gate s={150} arm={0} light="g" />
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 30 }}>FIREWALL</div>
        </div>
        <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 90, color: NAVY }}>+</div>
        <div style={{ textAlign: "center" }}>
          <XRay s={150} />
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 30 }}>WAF</div>
        </div>
      </Abs>
      {t > T.dos ? (
        <Abs style={{ left: 300, top: 6 }}>
          <Check s={70} />
        </Abs>
      ) : null}
      {t > T.tuWeb - 0.12 ? (
        <Abs style={{ left: 60, top: 290, transform: `scale(${pq})`, transformOrigin: "50% 0%" }}>
          <Win title="Encuesta" w={580} h={280}>
            <div style={{ padding: 18, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#000" }}>
              <div>¿Tu web tiene...?</div>
              {["WAF", "solo firewall"].map((o, i) => (
                <div key={o} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 17, ...bevel(true), borderWidth: 3, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                    {pick === i ? <div style={{ width: 14, height: 14, borderRadius: 7, background: "#000" }} /> : null}
                  </div>
                  {o}
                </div>
              ))}
            </div>
          </Win>
          {pick >= 0 ? <Cursor x={40} y={pick === 0 ? 130 : 190} /> : null}
        </Abs>
      ) : null}
    </Detail>
  );
};

// ---------- subtítulos 1–3 palabras, estilo selección de Windows ----------
const KEY = new Set(["firewall", "ataque", "perfecto", "tienda", "sobre", "puerta", "protocolo", "443", "22", "oficina", "cerrado", "problema", "nunca", "iguales", "dentro", "login", "resena", "codigo", "bot", "miles", "waf", "rayos", "x", "carta", "dos", "sigueme"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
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
  const dx = useDetailX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  const hook = t < CUTS[0];
  const left = hook ? 300 : dx;
  const width = hook ? 760 : DW;
  return (
    <Abs style={{ top: hook ? 1200 : 1360, left, width, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 14, background: "#fff", border: "4px solid #000", boxShadow: "5px 5px 0 #000", padding: "6px 18px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1, color: !said ? "#999" : key ? "#fff" : "#000", background: said && key ? NAVY : "transparent", padding: "0 8px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

// barra de tareas
const Taskbar: React.FC = () => {
  const { t } = useT();
  const tasks: [string, number][] = [
    ["Mapa", T.como],
    ["Firewall", T.fw1],
    ["WAF", T.waf0],
  ];
  return (
    <Abs style={{ left: 0, right: 0, top: 1850, height: 70, background: SILVER, borderTop: "4px solid #fff", display: "flex", alignItems: "center", gap: 10, padding: "0 10px" }}>
      <div style={{ ...bevel(), padding: "4px 14px", fontFamily: SANS, fontWeight: 900, fontSize: 28, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 24, height: 24, background: `conic-gradient(${RED} 0 25%, ${GREEN} 0 50%, #1084D0 0 75%, ${YEL} 0)` }} />
        Inicio
      </div>
      {tasks.map(([n, at]) => (t > at ? <div key={n} style={{ ...bevel(true), padding: "4px 14px", fontFamily: SANS, fontWeight: 700, fontSize: 24, width: 150 }}>{n}</div> : null))}
      <div style={{ marginLeft: "auto", ...bevel(true), padding: "4px 14px", fontFamily: SANS, fontWeight: 800, fontSize: 24 }}>noticiasde.ia</div>
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(110px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={420} />
    </Abs>
  );
};

export const FirewallReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.12), clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.perfecto, T.problema, T.nunca, T.login, T.minuto, T.waf0, T.sobre2 + 0.3].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 16 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.5}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#06605f", overflow: "hidden" }}>
      <Desktop />
      <Taskbar />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookWin />
        <MapWin />
        <Shop />
        <Checkpoint />
        <Rules />
        <Doors />
        <Same />
        <Inside />
        <Sql />
        <Xss />
        <BotLog />
        <WafWord />
        <XRayWin />
        <Model />
        <Both />
        <Outro />
      </AbsoluteFill>
      <BSOD />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,20,25,0.55))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/firewall.wav")} />}
    </AbsoluteFill>
  );
};
