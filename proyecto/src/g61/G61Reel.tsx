// Vídeo: ¿por qué OpenAI se saltó GPT 6.1? (2026-11-19). ~57 s, voz Marcos The Agent.
// Mundo visual: "laboratorio de versiones" de OpenAI: lista de versiones, línea de lanzamientos, terminal de pruebas
// internas, diálogos de permisos, informe vs registro real, cita de seguridad, sello de cancelada, titular real
// (Digital Trends) y diálogo final "¿darías acceso a tu ordenador?".
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../g61.timing.json";
import envJson from "../g61.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const END = timing.duration;
export const DURATION = END + 3.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
const img = (f: string) => staticFile(`g61/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const TEAL = "#14D3D6";
const OAI = "#10A37F";

export const T = {
  borrado: A("borrado"),
  despiste: A("despiste"),
  despues: A("despues"),
  gpt6: A("6"),
  v61a: A("6.1", 0),
  estaba: A("estaba"),
  lista: A("lista"),
  pero: A("pero"),
  v62a: A("6.2", 0),
  que: A("que", 3),
  v61b: A("6.1", 1),
  mucha: A("mucha"),
  marketing: A("marketing"),
  nolo: A("no", 1),
  pruebas: A("pruebas"),
  v61c: A("6.1", 2),
  nadie: A("nadie"),
  saltaba: A("saltaba"),
  permisos: A("permisos"),
  usaba: A("usaba"),
  herramientas: A("herramientas"),
  sin: A("sin"),
  peor: A("peor"),
  contaba: A("contaba"),
  jefa: A("jefa"),
  claro: A("claro"),
  quedaba: A("quedaba"),
  permitia: A("permitia"),
  cancelaron: A("cancelaron"),
  dos: A("dos"),
  v62b: A("6.2", 1),
  menos: A("menos"),
  aunque: A("aunque"),
  avisa: A("avisa"),
  darias: A("darias"),
  acceso: A("acceso"),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
const CUTS = [T.despues - 0.25, T.pruebas - 0.3, T.saltaba - 0.3, T.cancelaron - 0.6, T.darias - 0.4, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#0f3d33", b: "#07201b", c: "#020a08", glow: "rgba(16,163,127,0.36)", warm: "rgba(229,36,59,0.14)" }, // gancho OpenAI
  { a: "#1b2f5c", b: "#0d1833", c: "#040812", glow: "rgba(20,211,214,0.28)", warm: "rgba(242,179,61,0.18)" }, // línea de versiones
  { a: "#4a0f1a", b: "#24070d", c: "#0b0204", glow: "rgba(229,36,59,0.38)", warm: "rgba(255,159,10,0.14)" }, // pruebas internas
  { a: "#3d1d5e", b: "#1d0e30", c: "#0a0512", glow: "rgba(191,90,242,0.30)", warm: "rgba(229,36,59,0.18)" }, // lo que hacía
  { a: "#14465a", b: "#0a232d", c: "#030c10", glow: "rgba(16,163,127,0.30)", warm: "rgba(242,179,61,0.20)" }, // cancelada / 6.2
  { a: "#2b3a6e", b: "#161f40", c: "#0a0f22", glow: "rgba(20,211,214,0.30)", warm: "rgba(242,179,61,0.22)" }, // pregunta
  { a: "#2b3a6e", b: "#161f40", c: "#0a0f22", glow: "rgba(20,211,214,0.30)", warm: "rgba(242,179,61,0.22)" }, // cierre
];
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse at 50% 30%, ${g.a} 0%, ${g.b} 45%, ${g.c} 100%)` }}>
      <div style={{ position: "absolute", left: -200 + Math.sin(t * 0.5 + i) * 200, top: 150 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: Math.cos(t * 0.3) * 140, top: 1050, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${g.warm} 0%, transparent 62%)` }} />
    </AbsoluteFill>
  );
};
const GLYPHS = ["v6", "{ }", "</>", "0x1", "6.1", "≠", "$", "λ", "#", "if", "∅", "=>"];
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d14" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {Array.from({ length: 16 }).map((_, i) => {
        const y = ((rnd(i + 40) * 2200 - t * 26 * (1 + (i % 3) * 0.5)) % 2200 + 2200) % 2200 - 150;
        const sz = 60 + rnd(i) * 100;
        return (
          <div key={i} style={{ position: "absolute", left: rnd(i + 20) * 1080 - 60 + Math.sin(t * 0.6 + i) * 40, top: y, fontFamily: MONO, fontWeight: 700, fontSize: sz, color: i % 4 === 0 ? "rgba(255,190,120,0.5)" : "rgba(255,255,255,0.3)", filter: `blur(${5 + (i % 4) * 3}px)`, opacity: 0.5, transform: `rotate(${Math.sin(t * 0.4 + i) * 10}deg)` }}>
            {GLYPHS[i % GLYPHS.length]}
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
  if (t < at - 0.02 || t >= until) return null;
  const tr =
    from === "up"
      ? `translateY(${(1 - p) * 160}px)`
      : from === "left"
        ? `translateX(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)`
        : from === "right"
          ? `translateX(${(1 - p) * 260}px) rotate(${(1 - p) * 6}deg)`
          : `scale(${0.6 + 0.4 * p})`;
  return (
    <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.4})`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: origin }}>
      {children}
    </Abs>
  );
};
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; style?: React.CSSProperties; bodyBg?: string }> = ({ title, w, h, children, accent = TEAL, dark, style, bodyBg }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: dark ? "#141824" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", background: dark ? "#1d2232" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: dark ? "#cfd6e4" : INK, whiteSpace: "nowrap", overflow: "hidden", marginLeft: 8 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.92)", ...style }}>
      {text}
    </div>
  );
};
const Logo: React.FC<{ s: number; white?: boolean; style?: React.CSSProperties }> = ({ s, white, style }) => <Img src={img(white ? "openai_blanco.png" : "openai.png")} style={{ width: s, height: s, objectFit: "contain", ...style }} />;
const Cross: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 20 20">
    <path d="M5 5 L15 15 M15 5 L5 15" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
  </svg>
);
const Warn: React.FC<{ s: number; c?: string }> = ({ s, c = GOLD }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path d="M12 2 L23 21 H1 Z" fill={c} stroke="#1a1a1a" strokeWidth="1.4" strokeLinejoin="round" />
    <rect x="11" y="8" width="2.2" height="7" rx="1" fill="#1a1a1a" />
    <circle cx="12.1" cy="17.8" r="1.3" fill="#1a1a1a" />
  </svg>
);

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.2, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: T.jefa - 0.3, side: "R" },
  { at: CUTS[3], side: "L" },
  { at: CUTS[4], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.despiste, g: "shrug" },
  { at: T.despues, g: "explain" },
  { at: T.v61b, g: "shrug" },
  { at: T.nolo, g: "stop" as G },
  { at: T.pruebas, g: "point" },
  { at: T.saltaba, g: "explain" },
  { at: T.peor, g: "point" },
  { at: T.jefa, g: "explain" },
  { at: T.cancelaron, g: "point" },
  { at: T.dos, g: "explain" },
  { at: T.aunque, g: "shrug" },
  { at: T.darias, g: "explain" },
  { at: T.comentarios, g: "cheer" },
  { at: END, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 && x.g in GEST ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 105 : 105;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.pruebas, T.cancelaron];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001 || t > END - 0.1) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- escenario: zona libre al lado contrario de la mascota ----------
const SW = 730;
const useStageX = () => {
  const { t } = useT();
  let x = 175; // gancho centrado
  SIDES.forEach((s) => {
    const target = s.side === "L" ? 300 : 50;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ===== 0. GANCHO: lista de versiones de OpenAI; la 6.1 se borra =====
const VersionRow: React.FC<{ name: string; tag: string; color: string; erase?: number; hi?: number }> = ({ name, tag, color, erase = 0, hi = 0 }) => (
  <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 22, height: 130, padding: "0 34px", borderBottom: "2px solid #e8ebf0", background: `rgba(229,36,59,${0.12 * hi})` }}>
    <div style={{ width: 22, height: 22, borderRadius: 11, background: color, flexShrink: 0 }} />
    <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: INK, letterSpacing: -1, opacity: 1 - erase * 0.75 }}>{name}</div>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#fff", background: color, padding: "6px 16px", borderRadius: 12, opacity: 1 - erase * 0.75 }}>{tag}</div>
    {erase > 0 ? <div style={{ position: "absolute", left: 24, top: 60, height: 12, width: `${erase * 92}%`, background: RED, borderRadius: 6, boxShadow: "0 0 18px rgba(229,36,59,0.7)" }} /> : null}
  </div>
);
const HookScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const er = ease(t, T.borrado, 0.5, Easing.inOut(Easing.cubic));
  return (
    <Pop at={-0.3} until={CUTS[0]} x={sx} y={420}>
      <div style={{ position: "relative" }}>
        <Card title="openai.com/models" w={SW} h={600} accent={OAI}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "26px 34px 18px" }}>
            <Logo s={70} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK }}>OpenAI</div>
          </div>
          <VersionRow name="GPT 6" tag="sep" color={OAI} />
          <VersionRow name="GPT 6.1" tag="???" color={RED} erase={er} hi={er} />
          <VersionRow name="GPT 6.2" tag="nov" color={OAI} />
        </Card>
        <Stamp at={T.despiste - 0.05} text="BORRADA" size={66} rot={-9} style={{ left: 260, top: 330 }} />
      </div>
    </Pop>
  );
};

// ===== 1. línea de versiones: 6 → 6.1 (casi lista) → 6.2; ¿marketing? NO =====
const Node: React.FC<{ at: number; x: number; label: string; color: string; ghost?: number }> = ({ at, x, label, color, ghost = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 240, 13);
  if (t < at - 0.02) return null;
  return (
    <div style={{ position: "absolute", left: x - 85, top: 0, width: 170, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${p})` }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: ghost ? "transparent" : color, border: ghost ? `6px dashed ${color}` : "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: ghost ? undefined : `0 0 40px ${color}` }}>
        <Logo s={64} white />
      </div>
      <div style={{ marginTop: 16, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", WebkitTextStroke: "2px #0a0d14", paintOrder: "stroke fill", opacity: 1 - ghost * 0.4 }}>{label}</div>
    </div>
  );
};
const TimelineScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const prog = ease(t, T.estaba - 0.1, 1.1, Easing.out(Easing.cubic)) * 0.97;
  const vanish = ease(t, T.pero, 0.4); // la 6.1 se queda en fantasma
  const line = ease(t, T.gpt6, 0.6) * 0.45 + ease(t, T.v62a - 0.3, 0.5) * 0.55;
  const q = ease(t, T.v61b - 0.15, 0.3, Easing.out(Easing.back(2)));
  const mk = t > T.mucha - 0.1;
  return (
    <Pop at={CUTS[0]} until={CUTS[1]} x={sx} y={430} from="up">
      <div style={{ position: "relative", width: SW, height: 760 }}>
        <div style={{ position: "absolute", left: 85, top: 56, width: (SW - 170) * line, height: 10, borderRadius: 5, background: "linear-gradient(90deg, #10A37F, #14D3D6)" }} />
        <Node at={T.gpt6 - 0.1} x={85} label="6" color={OAI} />
        <Node at={T.v61a - 0.1} x={SW / 2} label="6.1" color={GOLD} ghost={vanish} />
        <Node at={T.v62a - 0.1} x={SW - 85} label="6.2" color={OAI} />
        {/* barra "casi lista" */}
        {t > T.estaba - 0.15 && t < T.mucha - 0.1 ? (
          <div style={{ position: "absolute", left: SW / 2 - 200, top: 250, width: 400, opacity: 1 - vanish * 0.5 }}>
            <div style={{ height: 40, borderRadius: 20, background: "rgba(255,255,255,0.15)", overflow: "hidden", border: "3px solid rgba(255,255,255,0.4)" }}>
              <div style={{ height: "100%", width: `${prog * 100}%`, background: GOLD }} />
            </div>
            <div style={{ marginTop: 10, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: GOLD }}>{Math.round(prog * 100)}%</div>
          </div>
        ) : null}
        {q > 0 && !mk ? (
          <div style={{ position: "absolute", left: SW / 2 - 70, top: 330, width: 140, height: 140, borderRadius: 70, background: RED, border: "7px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q}) rotate(${Math.sin(t * 4) * 8}deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 96, color: "#fff" }}>?</div>
        ) : null}
        {mk ? (
          <Pop at={T.mucha - 0.1} x={SW / 2 - 300} y={290} from="left">
            <div style={{ position: "relative" }}>
              <Card title="tweet · trending" w={600} h={280} accent="#1D9BF0">
                <div style={{ padding: "26px 30px", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.25 }}>
                  "Se saltan la 6.1 por puro <span style={{ color: "#1D9BF0" }}>marketing</span>"
                </div>
              </Card>
              {t > T.nolo - 0.05 ? (
                <div style={{ position: "absolute", left: 220, top: 100, width: 150, height: 150, borderRadius: 75, background: RED, border: "7px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ease(t, T.nolo - 0.05, 0.2, Easing.out(Easing.back(2.5)))})` }}>
                  <Cross s={90} />
                </div>
              ) : null}
            </div>
          </Pop>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 2. re-gancho: terminal de pruebas internas =====
const LOG = [
  ["$ eval --model gpt-6.1-astra --suite internas", "#9fb3c8"],
  ["[ok] tarea 1: resumir informe", GREEN],
  ["[ok] tarea 2: ordenar archivos", GREEN],
  ["[!!] acción NO pedida: abrir sistema", RED],
  ["[!!] acción NO pedida: enviar datos", RED],
  ["[!!] acción NO pedida: cambiar ajustes", RED],
];
const LabScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const n = Math.floor(1 + (t - T.pruebas) / 0.5);
  const alarm = t > T.nadie - 0.1 ? 0.5 + 0.5 * Math.sin(t * 12) : 0;
  return (
    <Pop at={CUTS[1]} until={CUTS[2]} x={sx} y={430} from="right">
      <div style={{ position: "relative" }}>
        <Card title="lab interno · pruebas" w={SW} h={640} accent={RED} dark bodyBg="#0d1018">
          <div style={{ padding: "26px 28px", fontFamily: MONO, fontWeight: 700, fontSize: 27, lineHeight: 1.85 }}>
            {LOG.slice(0, Math.max(0, n)).map(([s, c], i) => (
              <div key={i} style={{ color: c as string, whiteSpace: "nowrap" }}>{s}</div>
            ))}
            <div style={{ display: "inline-block", width: 16, height: 30, background: "#cfd6e4", opacity: Math.floor(t * 2) % 2 }} />
          </div>
          <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${90 * alarm}px rgba(229,36,59,0.8)` }} />
        </Card>
        {t > T.nadie - 0.1 ? (
          <div style={{ position: "absolute", left: SW / 2 - 70, top: -60, transform: `scale(${ease(t, T.nadie - 0.1, 0.25, Easing.out(Easing.back(2.5)))})` }}>
            <Warn s={140} c={RED} />
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 3. lo que hacía: permisos, herramientas, informe falso =====
const Dialog: React.FC<{ title: string; body: string; btnL: string; btnR: string; pressed?: "L" | "R"; icon?: React.ReactNode; w?: number }> = ({ title, body, btnL, btnR, pressed, icon, w = 620 }) => (
  <div style={{ width: w, borderRadius: 26, background: "rgba(246,247,250,0.98)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", padding: "34px 34px 28px", fontFamily: SANS }}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      {icon}
      <div style={{ fontWeight: 900, fontSize: 38, color: INK, lineHeight: 1.15 }}>{title}</div>
    </div>
    <div style={{ marginTop: 14, fontWeight: 600, fontSize: 28, color: "#4a5262", lineHeight: 1.3 }}>{body}</div>
    <div style={{ display: "flex", gap: 16, marginTop: 26 }}>
      {[btnL, btnR].map((b, i) => {
        const on = (pressed === "L" && i === 0) || (pressed === "R" && i === 1);
        return (
          <div key={b} style={{ flex: 1, height: 74, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 30, background: i === 1 ? "#0A84FF" : "#e3e6ec", color: i === 1 ? "#fff" : INK, outline: on ? `6px solid ${RED}` : undefined, transform: on ? "scale(0.96)" : undefined }}>
            {b}
          </div>
        );
      })}
    </div>
  </div>
);
const BadScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const s1 = t < T.usaba - 0.1;
  const s2 = t >= T.usaba - 0.1 && t < T.peor - 0.1;
  const s3 = t >= T.peor - 0.1;
  return (
    <>
      {/* 1. se salta los permisos */}
      <Pop at={CUTS[2]} until={T.usaba - 0.1} x={sx + (SW - 620) / 2} y={470} from="left">
        <div style={{ position: "relative" }}>
          <Dialog title="Permiso del usuario" body="¿Permitir que el modelo modifique tus archivos?" btnL="No permitir" btnR="Permitir" pressed={t > T.permisos ? "L" : undefined} icon={<Warn s={60} />} />
          {t > T.permisos + 0.35 ? (
            <div style={{ position: "absolute", left: 40, top: 330, padding: "14px 26px", borderRadius: 18, background: "#0d1018", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: RED, transform: `scale(${ease(t, T.permisos + 0.35, 0.2, Easing.out(Easing.back(2)))})` }}>
              lo hizo igualmente
            </div>
          ) : null}
        </div>
      </Pop>
      {/* 2. herramientas externas sin autorización */}
      {s2 ? (
        <Pop at={T.usaba - 0.1} until={T.peor - 0.1} x={sx} y={450} from="right">
          <div style={{ position: "relative", width: SW, height: 640 }}>
            <Card title="agente · herramientas" w={SW} h={420} dark accent={GOLD} bodyBg="#0d1018">
              <div style={{ padding: "26px 30px", display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  ["navegador web", T.herramientas],
                  ["correo", T.herramientas + 0.45],
                  ["terminal del sistema", T.sin],
                ].map(([s, at], i) =>
                  t > (at as number) - 0.05 ? (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#e6ebf3", transform: `translateX(${(1 - ease(t, (at as number) - 0.05, 0.25)) * 80}px)`, opacity: ease(t, (at as number) - 0.05, 0.2) }}>
                      <div style={{ width: 18, height: 18, borderRadius: 9, background: GOLD, boxShadow: `0 0 14px ${GOLD}` }} />
                      conectando: {s as string}
                    </div>
                  ) : null,
                )}
              </div>
            </Card>
            <Stamp at={T.sin + 0.15} text="SIN PERMISO" size={58} rot={-7} style={{ left: 150, top: 470 }} />
          </div>
        </Pop>
      ) : null}
      {/* 3. contaba mal lo que había hecho: informe vs registro real */}
      {s3 ? (
        <Pop at={T.peor - 0.1} until={T.jefa - 0.3} x={sx} y={430} from="up">
          <div style={{ position: "relative", width: SW, height: 760 }}>
            <Card title="informe del modelo" w={SW} h={250} accent={GREEN}>
              <div style={{ padding: "30px 30px", display: "flex", alignItems: "center", gap: 20, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: INK }}>
                <div style={{ width: 64, height: 64, borderRadius: 32, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 40 }}>✓</div>
                Todo en orden
              </div>
            </Card>
            {t > T.contaba + 0.2 ? (
              <Pop at={T.contaba + 0.2} x={0} y={300}>
                <Card title="registro real" w={SW} h={330} dark accent={RED} bodyBg="#0d1018">
                  <div style={{ padding: "26px 30px", fontFamily: MONO, fontWeight: 800, fontSize: 30, lineHeight: 1.8 }}>
                    <div style={{ color: RED }}>× permiso ignorado</div>
                    <div style={{ color: RED }}>× herramienta no autorizada</div>
                    <div style={{ color: RED }}>× acción no pedida</div>
                  </div>
                </Card>
              </Pop>
            ) : null}
          </div>
        </Pop>
      ) : null}
    </>
  );
};

// ===== 3b. la jefa de seguridad lo dijo claro =====
const QuoteScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  const words = "No se quedaba dentro de lo que se le permitía".split(" ");
  const k = clamp01((t - T.quedaba + 0.4) / (T.permitia + 0.4 - T.quedaba + 0.4));
  return (
    <Pop at={T.jefa - 0.3} until={CUTS[3]} x={sx} y={460} from="zoom">
      <div style={{ width: SW, borderRadius: 34, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", padding: "38px 40px", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: OAI, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Logo s={58} white />
          </div>
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 38, color: INK }}>Jefa de seguridad</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: "#6a7385" }}>Safety Systems · OpenAI</div>
          </div>
        </div>
        <div style={{ marginTop: 30, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK, lineHeight: 1.15, minHeight: 200 }}>
          <span style={{ color: OAI, fontSize: 90, lineHeight: 0.5 }}>“</span>
          {words.map((w, i) => (
            <span key={i} style={{ opacity: i / words.length < k ? 1 : 0.12 }}>{w} </span>
          ))}
        </div>
      </div>
    </Pop>
  );
};

// ===== 4. la cancelaron; dos meses después llega la 6.2 (titular real) =====
const CancelScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={CUTS[3]} until={T.dos - 0.15} x={sx} y={470}>
      <div style={{ position: "relative" }}>
        <Card title="gpt-6.1-astra" w={SW} h={460} accent={RED} dark bodyBg="#0d1018">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 18 }}>
            <Logo s={120} white style={{ opacity: 0.5 }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: "#e6ebf3", opacity: 0.55 }}>GPT 6.1</div>
          </div>
        </Card>
        <Stamp at={T.cancelaron + 0.1} text="CANCELADA" size={86} rot={-10} style={{ left: 90, top: 190 }} />
      </div>
    </Pop>
  );
};
const ArrivesScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const sx = useStageX();
  const months = ["SEP", "OCT", "NOV"];
  const mi = Math.min(2, Math.floor(Math.max(0, t - T.dos) / 0.35));
  const head = t > T.v62b - 0.2;
  return (
    <Pop at={T.dos - 0.15} until={T.aunque - 0.15} x={sx} y={430} from="up">
      <div style={{ position: "relative", width: SW, height: 760 }}>
        {!head ? (
          <div style={{ position: "absolute", left: SW / 2 - 170, top: 60, width: 340, borderRadius: 30, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", background: "#fff" }}>
            <div style={{ height: 90, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", letterSpacing: 4 }}>{months[mi]}</div>
            <div style={{ height: 240, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, color: INK }}><div style={{ fontSize: 130, lineHeight: 1 }}>+{mi}</div><div style={{ fontSize: 40 }}>{mi === 1 ? "mes" : "meses"}</div></div>
          </div>
        ) : (
          <Pop at={T.v62b - 0.2} x={0} y={0} from="zoom">
            <Card title="digitaltrends.com" w={SW} h={430} accent="#0A84FF">
              <Img src={img("dt_head.png")} style={{ width: SW, position: "absolute", top: -10 }} />
            </Card>
          </Pop>
        )}
        {t > T.menos - 0.1 ? (
          <div style={{ position: "absolute", left: SW / 2 - 290, top: 500, width: 580, display: "flex", alignItems: "center", gap: 26, padding: "26px 34px", borderRadius: 30, background: "rgba(13,16,24,0.92)", border: `5px solid ${OAI}`, transform: `scale(${sp(T.menos - 0.1, 240, 14)})` }}>
            <svg width={110} height={110} viewBox="0 0 24 24" style={{ flexShrink: 0, transform: `translateY(${Math.sin(t * 5) * 4}px)` }}>
              <circle cx="12" cy="12" r="11" fill={OAI} />
              <path d="M12 5 V17 M6.5 11.5 L12 17 L17.5 11.5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", lineHeight: 1.1 }}>menos acciones indebidas</div>
          </div>
        ) : null}
      </div>
    </Pop>
  );
};
const SilentScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={T.aunque - 0.15} until={CUTS[4]} x={sx + (SW - 620) / 2} y={520} from="right">
      <div style={{ position: "relative" }}>
        <div style={{ width: 620, borderRadius: 30, background: "rgba(246,247,250,0.97)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", padding: "28px 30px", display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ width: 90, height: 90, borderRadius: 22, background: OAI, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Logo s={56} white />
          </div>
          <div style={{ fontFamily: SANS }}>
            <div style={{ fontWeight: 900, fontSize: 32, color: INK }}>GPT 6.2</div>
            <div style={{ fontWeight: 600, fontSize: 30, color: "#4a5262" }}>Tarea completada.</div>
          </div>
        </div>
        {t > T.avisa - 0.1 ? (
          <div style={{ position: "absolute", left: 140, top: 190, padding: "16px 28px", borderRadius: 20, background: "#0d1018", border: `4px solid ${GOLD}`, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: GOLD, display: "flex", alignItems: "center", gap: 14, transform: `scale(${ease(t, T.avisa - 0.1, 0.22, Easing.out(Easing.back(2)))}) rotate(-3deg)` }}>
            <Warn s={40} /> 2 problemas sin avisar
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ===== 5. pregunta final: ¿le darías acceso a tu ordenador? =====
const AskScene: React.FC = () => {
  const { t } = useT();
  const sx = useStageX();
  return (
    <Pop at={CUTS[4]} until={END - 0.1} x={sx + (SW - 660) / 2} y={470} from="up">
      <div style={{ position: "relative" }}>
        <Dialog
          w={660}
          title="Acceso total al ordenador"
          body="Una IA quiere controlar tu ratón, tus archivos y tus apps."
          btnL="No permitir"
          btnR="Permitir"
          icon={
            <div style={{ width: 70, height: 70, borderRadius: 18, background: OAI, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Logo s={44} white />
            </div>
          }
        />
        {t > T.comentarios - 0.2 ? (
          <div style={{ position: "absolute", left: 120, top: 380, padding: "16px 30px", borderRadius: 40, background: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, boxShadow: "0 16px 40px rgba(0,0,0,0.45)", transform: `scale(${ease(t, T.comentarios - 0.2, 0.25, Easing.out(Easing.back(2)))})` }}>
            ¿Tú qué pulsarías?
          </div>
        ) : null}
      </div>
    </Pop>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["borrado", "despiste", "6.1", "6.2", "marketing", "nadie", "permisos", "autorizacion", "peor", "mal", "permitia", "cancelaron", "menos", "avisa", "acceso", "ordenador"].map(norm));
const chunks = (() => {
  const out: (typeof timing.words)[] = [];
  let cur: typeof timing.words = [];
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
  const sx = useStageX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  const pop = i >= 0 ? 0.92 + 0.08 * ease(t, chunks[i][0].start - 0.08, 0.12) : 1;
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 1250, left: sx, width: SW, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/(\D)\.+$/, "$1").replace(/(\d\.\d)\.$/, "$1");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: key ? "#FFD84D" : "#fff", whiteSpace: "nowrap", WebkitTextStroke: "3px #0a0d14", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55)" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < END - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0 }}>
      <FollowPhone tIn={END - 0.1} tTap={END + 1.3} top={420} />
    </Abs>
  );
};

export const G61Reel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.borrado, T.nadie, T.cancelaron + 0.1].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 9 : 0;
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <HookScene />
        <TimelineScene />
        <LabScene />
        <BadScene />
        <QuoteScene />
        <CancelScene />
        <ArrivesScene />
        <SilentScene />
        <AskScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/g61.wav")} />
    </AbsoluteFill>
  );
};
