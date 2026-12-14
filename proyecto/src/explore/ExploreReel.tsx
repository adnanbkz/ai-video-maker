// Reel "Explore, la nueva página de Claude" (2026-12-09), voz de Adnan.
// Formato Explainer Reel Studio adaptado a la marca:
//   arriba (y 200–860)  TARJETA de explicación con recortes del vídeo oficial de Anthropic, sincronizados con la voz
//   detalle (y 900–1290) títulos, chips, sellos, en el lado contrario a la mascota
//   subtítulos (y 1330) palabra a palabra: lo no dicho en gris, lo dicho en crema, clave en turquesa
//   mascota con capa en el lateral; entra después del gancho
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
import timingJson from "../explore.timing.json";
import envJson from "../explore.env.json";
import { Timing, FollowPhone, Word } from "../kit/motion";
import {
  Abs, Cross, Check, DW, GRAIN, MONO, MONT, SANS, SideMascot, Side, Stamp, clamp01, ease, makeAnchor, norm,
  useDetailX, usePalette, useSp, useT, G, Easing,
} from "../flipper2/engine";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeAnchor(timing.words);
export const DURATION = timing.duration + 1.4;
const FPS = 30;

// marca
const TEAL = "#14D3D6";
const TEAL2 = "#5FF3F3";
const CREAM = "#FFF1D6";
const RED = "#E23B4A";
const YEL = "#FFD23F";
const INK = "#12081A";

// ---------- tiempos anclados a la voz real ----------
const T = {
  locura: A("locura"),
  llama: A("llama"),
  beta: A("beta"),
  funciona: A("funciona"),
  web: A("web"),
  escritorio: A("escritorio"),
  movil: A("móvil"),
  noFunc: A("funciona", 1),
  tiene: A("tiene"),
  pestanas: A("pestañas"),
  pero: A("pero"),
  myteam: A("my"),
  empresa: A("empresa"),
  everyone: A("everyone"),
  mundo: A("mundo"),
  malo: A("malo"),
  disponible: A("disponible"),
  europea: A("europea"),
  desde: A("desde"),
  espana: A("españa"),
  tocara: A("tocará"),
  myteam2: A("my", 1),
  abres: A("abres"),
  make: A("make"),
  tienes: A("tienes"),
  privada: A("privada"),
  dices: A("dices"),
  programar: A("programar"),
  original: A("original"),
  hizo: A("hizo"),
  luego: A("luego"),
  share: A("share"),
  activas: A("activas"),
  show: A("show"),
  enTeam: A("team", 2),
  activado: A("activado"),
  enterprise: A("enterprise"),
  admin: A("administrador"),
  cualquier: A("cualquier"),
  copia2: A("copia", 1),
  conclusion: A("conclusión"),
  compartir: A("compartir"),
  equipo: A("equipo"),
  antes: A("antes"),
  despues: A("después"),
  prototipos: A("prototipos"),
  sigueme: A("sígueme"),
};
const END = T.sigueme;

// ---------- recortes del vídeo oficial (segundos del original 1920x1080) ----------
// a→b del original se estira o encoge para llenar from→to de la voz. z = zoom [cx, cy, escala] (0..1 del cuadro)
type Shot = { from: number; to: number; a: number; b: number; z?: [number, number, number]; z2?: [number, number, number]; gray?: boolean; label: string };
const SHOTS: Shot[] = [
  { from: 0, to: T.funciona, a: 4.0, b: 8.0, label: "Introducing Explore" },
  { from: T.funciona, to: T.tiene, a: 21.9, b: 23.9, label: "Explore" },
  { from: T.tiene, to: T.myteam, a: 20.9, b: 21.95, z: [0.5, 0.5, 1.0], z2: [0.5, 0.52, 1.25], label: "My team · Everyone" },
  { from: T.myteam, to: T.everyone, a: 48.0, b: 49.8, z: [0.3, 0.35, 1.25], label: "My team" },
  { from: T.everyone, to: T.malo, a: 8.0, b: 10.0, label: "Everyone" },
  { from: T.malo, to: T.desde, a: 10.0, b: 12.4, gray: true, label: "Everyone" },
  { from: T.desde, to: T.abres, a: 21.0, b: 21.95, z: [0.5, 0.52, 1.25], z2: [0.42, 0.55, 1.7], label: "My team" },
  { from: T.abres, to: T.tienes, a: 24.1, b: 26.0, z: [0.62, 0.35, 1.0], z2: [0.7, 0.3, 1.8], label: "Make your own" },
  { from: T.tienes, to: T.dices, a: 26.8, b: 27.9, label: "Office Plan (Copy)" },
  { from: T.dices, to: T.original, a: 27.7, b: 30.7, z: [0.3, 0.55, 1.0], z2: [0.28, 0.55, 1.6], label: "Office Plan (Copy)" },
  { from: T.original, to: T.luego, a: 23.6, b: 25.0, z: [0.72, 0.25, 1.0], z2: [0.74, 0.2, 2.0], label: "Office Plan" },
  { from: T.luego, to: T.activas, a: 42.8, b: 43.9, label: "Share" },
  { from: T.activas, to: T.enTeam - 0.4, a: 44.4, b: 45.4, z: [0.5, 0.5, 1.0], z2: [0.86, 0.95, 1.9], label: "Added to Explore" },
  { from: T.enTeam - 0.4, to: T.cualquier, a: 31.5, b: 36.0, label: "200 Harbor: Heat Retention" },
  { from: T.cualquier, to: T.conclusion, a: 36.0, b: 39.5, label: "200 Harbor: Heat Retention" },
  { from: T.conclusion, to: T.antes, a: 46.0, b: 50.0, label: "Explore · My team" },
  { from: T.antes, to: T.sigueme, a: 50.8, b: 53.0, label: "Make room for new ideas" },
];

// lado de la mascota por bloque (la zona de detalle va al contrario)
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: T.tiene, side: "R" },
  { at: T.malo, side: "L" },
  { at: T.abres, side: "R" },
  { at: T.luego, side: "L" },
  { at: T.conclusion, side: "R" },
];
const GESTS: { at: number; g: G }[] = [
  { at: T.llama, g: "wave" },
  { at: T.beta, g: "explain" },
  { at: T.tiene, g: "point" },
  { at: T.myteam, g: "explain" },
  { at: T.malo, g: "shrug" },
  { at: T.desde, g: "point" },
  { at: T.abres, g: "explain" },
  { at: T.dices, g: "point" },
  { at: T.luego, g: "explain" },
  { at: T.activado, g: "cheer" },
  { at: T.enterprise, g: "explain" },
  { at: T.conclusion, g: "point" },
  { at: T.antes, g: "cheer" },
  { at: T.sigueme, g: "wave" },
];
const HOPS = [T.beta, T.pero, T.disponible, T.make, T.programar, T.show, T.activado, T.despues];
const CUTS = SHOTS.map((s) => s.from).filter((x) => x > 0.1);
const LABELS: { at: number; n: string; l: string }[] = [
  { at: 0, n: "01", l: "lo nuevo" },
  { at: T.tiene, n: "02", l: "las pestañas" },
  { at: T.malo, n: "03", l: "el pero" },
  { at: T.abres, n: "04", l: "make your own" },
  { at: T.luego, n: "05", l: "compartir" },
  { at: T.enTeam - 0.4, n: "06", l: "planes" },
  { at: T.conclusion, n: "07", l: "en resumen" },
];

// ---------- fondo con profundidad (paleta "ia": nunca negro plano) ----------
const PALS = [
  ["#071A2E", "#3A2A85", "#1FD3C9"],
  ["#0C0A2A", "#2B2E7A", "#14D3D6"],
  ["#1D0F33", "#5B2A7A", "#F08A4B"],
  ["#071A2E", "#26407A", "#5FF3F3"],
  ["#0E1430", "#3A2A85", "#7FE6DA"],
  ["#1D0F33", "#3A2A85", "#1FD3C9"],
];
const Bg: React.FC = () => {
  const { t } = useT();
  const p = usePalette(PALS, LABELS.slice(1).map((l) => l.at));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p[0]} 0%, ${p[1]} 58%, ${p[2]} 140%)` }} />
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 760,
            height: 760,
            borderRadius: "50%",
            left: 540 + Math.sin(t * 0.21 + i * 1.7) * 420 - 380,
            top: 300 + i * 420 + Math.cos(t * 0.17 + i) * 90 - 380,
            background: `radial-gradient(circle, ${i % 2 ? p[2] : TEAL}55, transparent 65%)`,
            filter: "blur(40px)",
            opacity: 0.55,
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.16, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- cabecera: etiqueta mono + marca ----------
const Header: React.FC = () => {
  const { t } = useT();
  const i = LABELS.reduce((a, l, k) => (t >= l.at - 0.05 ? k : a), 0);
  const L = LABELS[i];
  const p = ease(t, L.at - 0.05, 0.3);
  if (t > END - 0.1) return null;
  return (
    <>
      <Abs style={{ left: 50, top: 118, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#B9C6E8", letterSpacing: 0.5, opacity: p }}>
        <span style={{ color: TEAL }}>// {L.n}</span> · {L.l}
      </Abs>
      <Abs style={{ right: 50, top: 118, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#E9FBFB", letterSpacing: 1 }}>
        noticiasde<span style={{ color: TEAL }}>.ia</span>
      </Abs>
    </>
  );
};

// ---------- TARJETA de arriba con el vídeo oficial ----------
const CW = 1000;
const CH = Math.round((CW * 9) / 16);
const CTOP = 186;
const TopCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > END - 0.05) return null;
  const pin = sp(0, 220, 16);
  const idx = SHOTS.reduce((a, s, k) => (t >= s.from ? k : a), 0);
  const cur = SHOTS[idx];
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.08) / 0.3) * 0.025, 0);
  const float = Math.sin(t * 1.3) * 5;
  return (
    <Abs style={{ left: 40, top: CTOP + float, width: CW, transform: `scale(${(0.85 + 0.15 * pin) * (1 + kick)}) rotate(${Math.sin(t * 0.9) * 0.35}deg)`, opacity: clamp01(pin * 2), transformOrigin: "50% 40%" }}>
      {/* sombra de puntos (kit) en turquesa oscuro */}
      <div style={{ position: "absolute", left: -18, top: 18, right: 18, bottom: -18, borderRadius: 30, backgroundImage: `radial-gradient(circle, #02363A 2.4px, transparent 3px)`, backgroundSize: "10px 10px", opacity: 0.9 }} />
      <div style={{ position: "relative", borderRadius: 30, overflow: "hidden", border: `5px solid ${TEAL}`, background: "#F5F1EA", boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 60px ${TEAL}33` }}>
        <div style={{ height: 58, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", background: "#071419", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#E9FBFB" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {[RED, YEL, "#47D16A"].map((c) => (
              <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />
            ))}
          </div>
          <span style={{ marginLeft: 8, whiteSpace: "nowrap", overflow: "hidden" }}>claude.ai · {cur.label}</span>
          <span style={{ marginLeft: "auto", fontSize: 20, color: "#7FA9B3" }}>vídeo: Anthropic</span>
        </div>
        <div style={{ position: "relative", width: CW - 10, height: CH, overflow: "hidden", background: "#F5F1EA" }}>
          {SHOTS.map((s, k) => {
            const f0 = Math.round(s.from * FPS);
            const dur = Math.max(1, Math.round(s.to * FPS) - f0);
            const rate = Math.min(2.5, Math.max(0.3, (s.b - s.a) / (s.to - s.from)));
            const z = s.z ?? [0.5, 0.5, 1];
            const z2 = s.z2 ?? [z[0], z[1], z[2] * 1.06];
            const p = ease(t, s.from, s.to - s.from, Easing.inOut(Easing.cubic));
            const sc = z[2] + (z2[2] - z[2]) * p;
            const cx = z[0] + (z2[0] - z[0]) * p;
            const cy = z[1] + (z2[1] - z[1]) * p;
            const gray = s.gray ? clamp01((t - T.disponible) / 0.4) : 0;
            return (
              <Sequence key={k} from={f0} durationInFrames={dur} layout="none">
                <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx * 100}% ${cy * 100}%`, transform: `scale(${sc})`, filter: gray ? `grayscale(${gray}) brightness(${1 - gray * 0.35})` : undefined }}>
                  <OffthreadVideo src={staticFile("explore/oficial.mp4")} startFrom={Math.round(s.a * FPS)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </Sequence>
            );
          })}
          {/* destello en cada corte */}
          {CUTS.map((c) => {
            const f = 1 - Math.abs(t - c - 0.04) / 0.12;
            return f > 0 ? <AbsoluteFill key={c} style={{ background: `rgba(255,255,255,${f * 0.5})` }} /> : null;
          })}
          {/* sello UE sobre Everyone */}
          {t > T.disponible && t < T.desde ? <EuBan /> : null}
          {/* anillo en My team al decir "España" */}
          {t > T.myteam2 - 0.1 && t < T.abres ? <Ring at={T.myteam2 - 0.1} x={CW * 0.36} y={CH * 0.62} w={330} h={120} /> : null}
          {t > T.make && t < T.tienes ? <Ring at={T.make} x={CW * 0.665} y={CH * 0.5} w={280} h={100} /> : null}
          {t > T.share && t < T.activas ? <Ring at={T.share} x={CW * 0.72} y={CH * 0.4} w={420} h={200} /> : null}
        </div>
      </div>
    </Abs>
  );
};

// círculo rojo dibujado a mano
const Ring: React.FC<{ at: number; x: number; y: number; w: number; h: number }> = ({ at, x, y, w, h }) => {
  const { t } = useT();
  const p = ease(t, at, 0.4);
  const L = Math.PI * (w + h) * 0.55;
  return (
    <svg width={w + 40} height={h + 40} style={{ position: "absolute", left: x - w / 2 - 20, top: y - h / 2 - 20, overflow: "visible" }}>
      <ellipse cx={(w + 40) / 2} cy={(h + 40) / 2} rx={w / 2} ry={h / 2} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray={L * 1.1} strokeDashoffset={L * 1.1 * (1 - p)} transform={`rotate(-4 ${(w + 40) / 2} ${(h + 40) / 2})`} />
    </svg>
  );
};

const EuStars: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={48} fill="#1F3FA8" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const x = 50 + Math.cos(a) * 30;
      const y = 50 + Math.sin(a) * 30;
      return <text key={i} x={x} y={y + 4} fontSize={13} textAnchor="middle" fill={YEL} fontFamily="sans-serif">★</text>;
    })}
  </svg>
);
const EuBan: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.disponible, 260, 13);
  return (
    <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.4 + 0.6 * p})`, opacity: clamp01(p * 2), position: "relative" }}>
        <EuStars size={260} />
        <Cross at={T.disponible + 0.15} size={300} x={130} y={130} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- piezas de la zona de detalle ----------
const DTOP2 = 905;
const DH2 = 380;
const Det: React.FC<{ from: number; to: number; children: React.ReactNode; enter?: "drop" | "zoom" | "up"; full?: boolean }> = ({ from, to, children, enter = "drop", full }) => {
  const { t } = useT();
  const sp = useSp();
  const dx = useDetailX(SIDES);
  if (t < from - 0.02 || t >= to) return null;
  const pin = sp(from, 230, 14);
  const pout = ease(t, to - 0.16, 0.16, Easing.in(Easing.cubic));
  const tr = enter === "drop" ? `translateY(${(1 - pin) * -260}px)` : enter === "up" ? `translateY(${(1 - pin) * 300}px)` : `scale(${0.4 + 0.6 * pin}) rotate(${(1 - pin) * -6}deg)`;
  return (
    <Abs style={{ left: full ? 40 : dx, top: DTOP2 + Math.sin(t * 1.5 + from) * 5, width: full ? 1000 : DW, height: DH2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, opacity: clamp01(pin * 2) * (1 - pout), transform: `${tr} scale(${1 - pout * 0.3})` }}>
      {children}
    </Abs>
  );
};

// título de dos palabras, la segunda en turquesa con subrayado dibujado
const Title: React.FC<{ at: number; a: string; b?: string; size?: number; color?: string }> = ({ at, a, b, size = 112, color = TEAL }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 320, 15);
  const sw = ease(t, at + 0.22, 0.35);
  return (
    <div style={{ textAlign: "center", transform: `scale(${1.6 - 0.6 * p})`, opacity: clamp01(p * 3), fontFamily: MONT, fontWeight: 900, fontSize: size, lineHeight: 1, color: CREAM, textTransform: "uppercase", letterSpacing: -1, textShadow: `0 8px 0 ${INK}`, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
      {a}
      {b ? (
        <span style={{ position: "relative", color, marginLeft: 22 }}>
          {b}
          <svg style={{ position: "absolute", left: "-3%", bottom: -30, width: "106%", height: 34, overflow: "visible" }} viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M2 14 C 25 4, 60 4, 98 10" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={110} strokeDashoffset={110 * (1 - sw)} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 9 }} />
          </svg>
        </span>
      ) : null}
    </div>
  );
};

const Chip: React.FC<{ at: number; children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ at, children, bg = "#fff", color = INK, size = 44 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02) return <div style={{ height: size * 1.9 }} />;
  const p = sp(at, 280, 14);
  return (
    <div style={{ transform: `scale(${0.5 + 0.5 * p}) translateY(${(1 - p) * 30}px)`, opacity: clamp01(p * 2), display: "inline-flex", alignItems: "center", gap: 16, background: bg, color, fontFamily: MONT, fontWeight: 800, fontSize: size, padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: 999, border: `4px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

const Icon: React.FC<{ k: "web" | "desk" | "phone" | "lock" | "team" | "globe" | "spain" | "user"; size?: number; color?: string }> = ({ k, size = 56, color = INK }) => {
  const s = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "web") return (<svg {...s}><circle cx={12} cy={12} r={9} /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></svg>);
  if (k === "desk") return (<svg {...s}><rect x={3} y={4} width={18} height={12} rx={2} /><path d="M8 20h8M12 16v4" /></svg>);
  if (k === "phone") return (<svg {...s}><rect x={7} y={2.5} width={10} height={19} rx={2.5} /><path d="M11 18.5h2" /></svg>);
  if (k === "lock") return (<svg {...s}><rect x={5} y={11} width={14} height={10} rx={2} /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
  if (k === "team") return (<svg {...s}><circle cx={9} cy={8} r={3} /><circle cx={17} cy={9} r={2.4} /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5" /></svg>);
  if (k === "globe") return (<svg {...s}><circle cx={12} cy={12} r={9} /><path d="M3.5 9h17M3.5 15h17M12 3c-4 5-4 13 0 18M12 3c4 5 4 13 0 18" /></svg>);
  if (k === "user") return (<svg {...s}><circle cx={12} cy={8} r={4} /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>);
  return (<svg width={size} height={size} viewBox="0 0 30 20"><rect width={30} height={20} rx={3} fill="#C8343F" /><rect y={5} width={30} height={10} fill={YEL} /></svg>);
};

const Toggle: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const p = ease(t, at, 0.25);
  return (
    <div style={{ width: 120, height: 66, borderRadius: 33, background: p > 0.5 ? TEAL : "#C9CED8", border: `4px solid ${INK}`, position: "relative" }}>
      <div style={{ position: "absolute", top: 5, left: 6 + p * 52, width: 48, height: 48, borderRadius: 24, background: "#fff", border: `3px solid ${INK}` }} />
    </div>
  );
};

const Typing: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const { t } = useT();
  const n = Math.max(0, Math.min(text.length, Math.floor((t - at) * 26)));
  return (
    <div style={{ width: 640, background: "#fff", borderRadius: 26, border: `4px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, padding: "22px 28px", fontFamily: SANS, fontWeight: 700, fontSize: 38, color: INK, lineHeight: 1.25, boxSizing: "border-box" }}>
      {text.slice(0, n)}
      <span style={{ display: "inline-block", width: 4, height: 40, background: TEAL, marginLeft: 4, verticalAlign: "middle", opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }} />
    </div>
  );
};

const DetailScenes: React.FC = () => {
  const { t } = useT();
  const row: React.CSSProperties = { display: "flex", gap: 18, alignItems: "center", justifyContent: "center" };
  return (
    <>
      {/* 1. gancho: sin mascota, título grande */}
      <Det from={0.05} to={T.llama} enter="zoom" full>
        <Title at={0.05} a="NUEVO EN" b="CLAUDE" size={92} />
      </Det>
      <Det from={T.llama} to={T.funciona} enter="zoom">
        <Title at={T.llama} a="" b="EXPLORE" size={140} />
        <div style={{ height: 10 }} />
        <div style={row}>
          <Chip at={A("hoy")} bg={CREAM}>HOY · 9 DIC</Chip>
        </div>
        <Stamp at={T.beta} text="BETA" color={RED} x={DW - 110} y={70} size={74} rot={-10} />
      </Det>
      {/* 2. dónde funciona */}
      <Det from={T.funciona} to={T.tiene} enter="up">
        <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
          <Chip at={T.web}><Icon k="web" /> Web <span style={{ color: "#1F9E5A" }}>✓</span></Chip>
          <Chip at={T.escritorio}><Icon k="desk" /> Escritorio <span style={{ color: "#1F9E5A" }}>✓</span></Chip>
          <div style={{ position: "relative" }}>
            <Chip at={T.movil} bg="#E5E7EC" color="#6B6F7A"><Icon k="phone" color="#6B6F7A" /> Móvil</Chip>
            <Cross at={T.noFunc} size={130} x={300} y={44} />
          </div>
        </div>
      </Det>
      {/* 3. dos pestañas */}
      <Det from={T.tiene} to={T.myteam} enter="zoom">
        <Title at={T.tiene} a="2" b="PESTAÑAS" size={96} />
        <Stamp at={T.pero} text="…Y UN PERO" color={YEL} x={DW / 2} y={DH2 - 50} size={60} rot={-6} />
      </Det>
      <Det from={T.myteam} to={T.everyone} enter="drop">
        <Chip at={T.myteam} size={56}><Icon k="team" size={66} /> My team</Chip>
        <Chip at={A("comparte")} bg={CREAM} size={40}>= lo que comparte tu empresa</Chip>
      </Det>
      <Det from={T.everyone} to={T.malo} enter="drop">
        <Chip at={T.everyone} size={56}><Icon k="globe" size={66} /> Everyone</Chip>
        <Chip at={A("público")} bg={CREAM} size={40}>= lo público de todo el mundo</Chip>
      </Det>
      {/* 4. el pero: UE */}
      <Det from={T.malo} to={T.desde} enter="zoom">
        <Title at={T.malo} a="EVERYONE" size={96} />
        <div style={{ height: 22 }} />
        <Chip at={T.disponible} bg={RED} color="#fff" size={48}>NO EN LA UE</Chip>
        <Chip at={T.europea + 0.3} bg={CREAM} size={34}>ni en Reino Unido</Chip>
      </Det>
      <Det from={T.desde} to={T.abres} enter="drop">
        <Chip at={T.desde} size={50}><Icon k="spain" size={60} /> Desde España</Chip>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 70, color: TEAL2, opacity: ease(t, T.tocara, 0.2), textShadow: `0 6px 0 ${INK}` }}>↓</div>
        <Chip at={T.myteam2} bg={TEAL} size={56}><Icon k="team" size={64} /> My team</Chip>
      </Det>
      {/* 5. Make your own */}
      <Det from={T.abres} to={T.tienes} enter="zoom">
        <div style={{ transform: `scale(${1 - 0.08 * Math.max(0, 1 - Math.abs(t - T.make - 0.25) / 0.15)})`, background: "#141414", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 64, padding: "28px 56px", borderRadius: 22, border: `4px solid ${TEAL}`, boxShadow: `0 10px 0 ${INK}, 0 0 50px ${TEAL}55`, opacity: ease(t, T.abres, 0.25) }}>
          Make your own
        </div>
      </Det>
      <Det from={T.tienes} to={T.dices} enter="drop">
        <Chip at={T.tienes} size={52}><Icon k="lock" size={60} /> Tu copia</Chip>
        <Chip at={T.privada} bg={TEAL} size={58}>PRIVADA</Chip>
      </Det>
      <Det from={T.dices} to={T.original} enter="up">
        <Typing at={T.dices + 0.1} text="Muéstrame cómo guarda el calor el edificio" />
        <Stamp at={T.programar} text="SIN PROGRAMAR" color={RED} x={DW / 2} y={DH2 - 40} size={58} rot={-5} />
      </Det>
      <Det from={T.original} to={T.luego} enter="drop">
        <Chip at={T.original} size={48}>ORIGINAL</Chip>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 60, color: TEAL2, textShadow: `0 6px 0 ${INK}` }}>↓</div>
        <Chip at={A("quien")} bg={CREAM} size={44}><Icon k="user" size={52} /> sigue siendo de su autor</Chip>
      </Det>
      {/* 6. compartir */}
      <Det from={T.luego} to={T.enTeam - 0.4} enter="zoom">
        <Chip at={T.share} size={60} bg="#DDEBFF" color="#1D4ED8">⇪ Share</Chip>
        <div style={{ ...row, opacity: ease(t, T.activas, 0.2), background: "#fff", border: `4px solid ${INK}`, borderRadius: 26, padding: "18px 28px", boxShadow: `0 8px 0 ${INK}`, gap: 26 }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK }}>Show on Explore</span>
          <Toggle at={T.show} />
        </div>
      </Det>
      {/* 7. planes */}
      <Det from={T.enTeam - 0.4} to={T.cualquier} enter="up">
        <div style={{ display: "flex", gap: 22 }}>
          {[
            { at: T.enTeam - 0.3, name: "TEAM", sub: "activado", ok: T.activado },
            { at: T.enterprise, name: "ENTERPRISE", sub: "lo activa el admin", ok: T.admin },
          ].map((c) => (
            <div key={c.name} style={{ width: 320, height: 250, background: "#fff", borderRadius: 26, border: `4px solid ${INK}`, boxShadow: `0 10px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, opacity: ease(t, c.at, 0.25), transform: `translateY(${(1 - ease(t, c.at, 0.35)) * 60}px)`, position: "relative" }}>
              <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: c.name.length > 6 ? 40 : 56, color: INK }}>{c.name}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#555", textAlign: "center", padding: "0 10px" }}>{c.sub}</div>
              <Check at={c.ok} size={74} x={276} y={6} />
            </div>
          ))}
        </div>
      </Det>
      <Det from={T.cualquier} to={T.conclusion} enter="zoom">
        <Title at={T.cualquier} a="CUALQUIER" b="CUENTA" size={64} />
        <div style={{ height: 30 }} />
        <Chip at={T.copia2} bg={TEAL} size={48}>puede hacerse su copia</Chip>
      </Det>
      {/* 8. cierre */}
      <Det from={T.conclusion} to={T.antes} enter="drop">
        <Title at={T.compartir} a="COMPARTE" size={100} />
        <div style={{ height: 24 }} />
        <Chip at={T.equipo} bg={TEAL} size={52}><Icon k="team" size={60} /> con tu equipo</Chip>
      </Det>
      <Det from={T.antes} to={END - 0.05} enter="zoom">
        <Title at={T.antes} a="ANTES Y" b="DESPUÉS" size={72} color={YEL} />
        <Stamp at={T.prototipos} text="PROTOTIPOS" color={RED} x={DW / 2} y={DH2 - 40} size={62} rot={-6} />
      </Det>
    </>
  );
};

// ---------- subtítulos palabra a palabra (kit adaptado): no dicho gris, dicho crema, clave turquesa ----------
const KEYS = new Set(["claude", "explore", "beta", "web", "escritorio", "movil", "pestanas", "pero", "my", "team", "everyone", "europea", "espana", "make", "your", "own", "privada", "programar", "original", "share", "show", "enterprise", "administrador", "copia", "artifacts", "equipo", "prototipos", "noticiasde.ia"].map(norm));
const chunksOf = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  // nunca una palabra sola colgando si cabe con la anterior
  return out;
};
const Captions: React.FC = () => {
  const { t } = useT();
  const dx = useDetailX(SIDES);
  const chunks = React.useMemo(() => chunksOf(timing.words), []);
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > END - 0.05) return null;
  const c = chunks[i];
  const centered = t < T.llama + 0.2;
  const left = centered ? 40 : dx;
  const width = centered ? 1000 : DW;
  const pop = ease(t, c[0].start - 0.05, 0.12);
  return (
    <Abs style={{ top: 1325, left, width, display: "flex", justifyContent: "center", gap: 16, transform: `scale(${0.92 + 0.08 * pop})` }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEYS.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: MONT, fontWeight: 900, fontSize: 68, letterSpacing: -0.5, color: said ? (key ? TEAL2 : CREAM) : "rgba(233,251,251,0.38)", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill", textShadow: `0 6px 0 rgba(0,0,0,0.35)`, whiteSpace: "nowrap", transform: said && key ? `scale(${1 + 0.12 * Math.max(0, 1 - (t - w.start) / 0.2)})` : undefined, display: "inline-block" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "translateX(90px) scale(0.8)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 0.9} top={330} />
    </Abs>
  );
};

export const ExploreReel: React.FC<{ mix?: string }> = ({ mix = "explore" }) => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.06), clamp01((DURATION - t) / 0.35));
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.006}) rotate(${Math.sin(t * 0.55) * 0.3}deg)`;
  return (
    <AbsoluteFill style={{ background: "#071A2E", overflow: "hidden" }}>
      <Bg />
      <AbsoluteFill style={{ transform: cam }}>
        <Header />
        <TopCard />
        <DetailScenes />
        <Outro />
      </AbsoluteFill>
      {/* mascota con capa: entra después del gancho (nunca en los primeros fotogramas) */}
      <SideMascot sides={SIDES} gests={GESTS} env={ENV} hops={HOPS} enterAt={T.llama + 0.15} until={DURATION + 1} />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,8,20,0.35))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {mix ? <Audio src={staticFile(`mix/${mix}.wav`)} /> : null}
    </AbsoluteFill>
  );
};
