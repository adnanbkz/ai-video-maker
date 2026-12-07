// Vídeo: ¿Cloudflare ha matado a MCP? Code Mode (2026-10-30). Recreación del reel De1_auSMnjk con la estructura de 5
// bloques (Gancho → Retraso #1 → Re-gancho → Retraso #2 → Respuesta): la pregunta "¿ha muerto MCP?" se abre en el
// segundo 0 y no se responde hasta el final. Formato "presentador abajo" de BuscaReel, logos reales en PNG.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../codemode.timing.json";
import envJson from "../codemode.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

// A("palabra|alternativa", n, fb): inicio de la n-ésima vez que se dice (n < 0 cuenta desde el final).
const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const ORANGE = "#F38020";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/codemode/${f}`);

// ---------- momentos clave ----------
const T = {
  matar: A("matar"),
  ono: A("no", 0),
  mira: A("mira"),
  pides: A("pides"),
  encontrarla: A("encontrarla"),
  resultado: A("resultado", 0),
  otra: A("otra", 0),
  vuelve2: A("vuelve", 1),
  quema: A("quema"),
  pero: A("pero"),
  bestia: A("bestia"),
  api: A("api", 0),
  quinientos: A("quinientos|2500|2.500", 0),
  lista: A("lista"),
  millon: A("millon|millón"),
  antes: A("antes"),
  vale: A("vale"),
  code: A("code", 0),
  escribe: A("escribe"),
  caja: A("caja"),
  laura2: A("laura", 1),
  peticion: A("peticion|petición"),
  truco: A("truco"),
  muchisimo: A("muchisimo|muchísimo"),
  pocas: A("pocas"),
  resultado2: A("resultado", 1),
  buscar: A("buscar"),
  ejecutar: A("ejecutar"),
  mil: A("mil", -1),
  entonces: A("entonces"),
  no: A("no", -1),
  debajo: A("debajo"),
  muere: A("muere"),
  anthropic: A("anthropic|antropic", 0, A("mismo", 0)),
  mandaselo: A("mandaselo|mándaselo"),
  sigueme: A("sigueme|sígueme"),
};

// ---------- fondo: atardecer morado → ámbar con bokeh, rejilla y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #160f3a 0%, #2a1a5e 30%, #4a2470 56%, #8a3a62 80%, #e08a48 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 160 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.violet}2a 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1420 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,170,90,0.4) 0%, rgba(255,120,80,0.1) 40%, transparent 66%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.12 }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={i} x1={540 + (i - 6) * 40} y1={1100} x2={540 + (i - 6) * 260} y2={1920} stroke={K.tealSoft} strokeWidth={2} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => {
          const y = 1100 + Math.pow((i + ((t * 0.4) % 1)) / 8, 2) * 820;
          return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={K.tealSoft} strokeWidth={2} />;
        })}
      </svg>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 20,
            top: b.y - b.r - ((t * 10 + b.ph * 40) % 200),
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: i % 3 ? "radial-gradient(circle, rgba(255,200,140,0.3), transparent 70%)" : `radial-gradient(circle, ${K.teal}44, transparent 70%)`,
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + b.ph),
            filter: "blur(2px)",
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.ono, g: "shrug" },
  { at: T.mira, g: "explain" },
  { at: T.encontrarla, g: "point" },
  { at: T.quema, g: "shrug" },
  { at: T.bestia, g: "cheer" },
  { at: T.lista, g: "point" },
  { at: T.vale, g: "shrug" },
  { at: T.code, g: "cheer" },
  { at: T.escribe, g: "explain" },
  { at: T.peticion, g: "cheer" },
  { at: T.truco, g: "explain" },
  { at: T.resultado2, g: "point" },
  { at: T.entonces, g: "shrug" },
  { at: T.no, g: "explain" },
  { at: T.muere, g: "point" },
  { at: T.mandaselo, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.6;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,10,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["cloudflare", "mcp", "matar", "herramientas", "herramienta", "laura", "pedidos", "tokens", "tiempo", "bestia", "endpoints", "millon", "code", "mode", "programa", "caja", "peticion", "truco", "codigo", "buscar", "ejecutar", "mil", "no", "anthropic", "muere", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !/^(Cloudflare|MCP|IA|API|Laura|Code|Mode|Anthropic|noticiasde)/.test(w.w);
    if (cur.length && (gap > 0.14 || starts || cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;…"]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const TopWords: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 300, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEY.has(norm(w.w));
        const txt = w.w.startsWith("noticiasde.ia") ? "noticiasde.ia" : w.w.replace(/[,.:;¿?¡!…"«»]+/g, "");
        return (
          <span
            key={k}
            style={{
              fontFamily: SANS,
              fontWeight: said ? 800 : 600,
              fontSize: 60,
              letterSpacing: -1,
              color: said ? CREAM : "rgba(255,248,236,0.4)",
              padding: key ? "0 12px" : 0,
              borderRadius: 10,
              background: key && said ? "rgba(20,211,214,0.2)" : "transparent",
              boxShadow: key && said ? `inset 0 0 0 3px ${K.teal}` : "none",
              textShadow: said ? "0 0 30px rgba(120,200,255,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; dark?: boolean }> = ({ at, x, y, children, color = CREAM, dark }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#0b1033" : color, background: dark ? CREAM : "rgba(10,14,40,0.78)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = K.red }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(10,5,30,0.55)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};
// Logo real en tarjeta blanca que entra con muelle y flota
const LogoCard: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; pad?: number; bg?: string }> = ({ at, src, x, y, w, h, rot = 0, pad = 24, bg = "#fff" }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 13);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + Math.sin(t * 1.6 + x) * 8, width: w, height: h, borderRadius: 34, background: bg, padding: pad, boxSizing: "border-box", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", transform: `translateY(${(1 - p) * 200}px) rotate(${rot * p}deg) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2) }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  );
};

// Lápida "RIP MCP"
const Tomb: React.FC<{ x: number; y: number; s?: number; crack?: number; t: number; alive?: number }> = ({ x, y, s = 1, crack = 0, t, alive = 0 }) => (
  <div style={{ position: "absolute", left: x - 190 * s, top: y - 240 * s, width: 380 * s, height: 480 * s, transform: `rotate(${Math.sin(t * 1.2) * 1.5}deg)` }}>
    <svg width={380 * s} height={480 * s} viewBox="0 0 380 480" style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.55))" }}>
      <defs>
        <linearGradient id="tombg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f0fa" />
          <stop offset="1" stopColor="#b9b6cf" />
        </linearGradient>
      </defs>
      <g transform={`translate(${-crack * 30} ${crack * 18}) rotate(${-crack * 10} 190 480)`}>
        <path d="M20 480 L20 170 Q20 20 190 20 Q360 20 360 170 L360 480 Z" fill="url(#tombg)" stroke="#18222F" strokeWidth={10} clipPath={crack ? "url(#lft)" : undefined} />
      </g>
      {crack > 0 ? (
        <>
          <clipPath id="lft">
            <path d="M0 0 L200 0 L170 120 L215 220 L165 330 L205 480 L0 480 Z" />
          </clipPath>
          <clipPath id="rgt">
            <path d="M200 0 L400 0 L400 480 L205 480 L165 330 L215 220 L170 120 Z" />
          </clipPath>
          <g transform={`translate(${crack * 40} ${crack * 20}) rotate(${crack * 12} 190 480)`}>
            <path d="M20 480 L20 170 Q20 20 190 20 Q360 20 360 170 L360 480 Z" fill="url(#tombg)" stroke="#18222F" strokeWidth={10} clipPath="url(#rgt)" />
          </g>
        </>
      ) : null}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 110 * s, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96 * s, color: "#5d5a78", letterSpacing: 4, opacity: 1 - crack }}>RIP</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 230 * s, display: "flex", justifyContent: "center", opacity: 1 - crack }}>
      <Img src={ref("mcp.png")} style={{ width: 120 * s, height: 120 * s, opacity: 0.75 }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 370 * s, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30 * s, color: "#6f6c8a", opacity: 1 - crack }}>2024 – ?</div>
    {alive > 0 ? (
      <div style={{ position: "absolute", left: 190 * s - 110, top: 200 * s - 110 - alive * 60, width: 220, height: 220, borderRadius: 50, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${alive}) rotate(${Math.sin(t * 4) * 6}deg)`, boxShadow: `0 0 70px ${K.green}aa` }}>
        <Img src={ref("mcp.png")} style={{ width: 150, height: 150 }} />
      </div>
    ) : null}
  </div>
);

// Chip "IA" (el modelo)
const Chip: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number }> = ({ x, y, s = 1, t, glow = 0 }) => (
  <svg width={240 * s} height={240 * s} viewBox="-120 -120 240 240" style={{ position: "absolute", left: x - 120 * s, top: y - 120 * s, overflow: "visible", filter: `drop-shadow(0 0 ${20 + 20 * glow + 6 * Math.sin(t * 3)}px ${K.violet})` }}>
    {[-50, -17, 17, 50].map((d) => (
      <g key={d} stroke="#c9c2ff" strokeWidth={10} strokeLinecap="round">
        <line x1={d} y1={-80} x2={d} y2={-104} />
        <line x1={d} y1={80} x2={d} y2={104} />
        <line x1={-80} y1={d} x2={-104} y2={d} />
        <line x1={80} y1={d} x2={104} y2={d} />
      </g>
    ))}
    <rect x={-82} y={-82} width={164} height={164} rx={30} fill="#3b2f9a" stroke="#18222F" strokeWidth={8} />
    <rect x={-58} y={-58} width={116} height={116} rx={18} fill="#5a4be0" />
    <text x={0} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill={CREAM}>
      IA
    </text>
  </svg>
);

// Herramienta (tarjeta con icono simple)
const Tool: React.FC<{ x: number; y: number; label: string; color: string; hot?: number }> = ({ x, y, label, color, hot = 0 }) => (
  <div style={{ position: "absolute", left: x - 140, top: y - 46, width: 280, height: 92, borderRadius: 24, background: "rgba(14,16,46,0.88)", border: `4px solid ${color}`, boxShadow: `0 16px 40px rgba(0,0,0,0.45), 0 0 ${50 * hot}px ${color}`, display: "flex", alignItems: "center", gap: 18, paddingLeft: 22, boxSizing: "border-box", transform: `scale(${1 + 0.08 * hot})` }}>
    <div style={{ width: 46, height: 46, borderRadius: 12, background: color }} />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: CREAM }}>{label}</div>
  </div>
);

// Punto que viaja de a → b (ida/vuelta)
const Trip: React.FC<{ p: number; ax: number; ay: number; bx: number; by: number; color: string }> = ({ p, ax, ay, bx, by, color }) => {
  if (p <= 0 || p >= 1) return null;
  const e = Easing.inOut(Easing.cubic)(p);
  const x = ax + (bx - ax) * e;
  const y = ay + (by - ay) * e - Math.sin(Math.PI * e) * 90;
  return <div style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: color, boxShadow: `0 0 40px ${color}, 0 0 0 6px rgba(255,255,255,0.25)` }} />;
};

// ---------- escenas (zona de la ilustración: y≈420–1150) ----------

// 1. Gancho: la nube de Cloudflare cae sobre la lápida de MCP... ¿o no?
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tomb = sp(0, 140, 14);
  const fall = ease(t, T.matar - 0.35, 0.35, Easing.in(Easing.quad));
  const shake = t > T.matar && t < T.matar + 0.35 ? Math.sin(t * 90) * 12 : 0;
  const q = sp(T.ono - 0.05, 200, 10);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - tomb) * 300}px)`, opacity: clamp01(tomb * 2) }}>
        <Tomb x={540} y={830} s={1} t={t} />
      </div>
      <div style={{ position: "absolute", left: 540 - 210 + 130, top: -300 + fall * 820, width: 420, height: 420, transform: `rotate(${(1 - fall) * -20}deg)`, filter: `drop-shadow(0 0 40px ${ORANGE}aa)` }}>
        <Img src={ref("cloudflare_nube.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      {t > T.matar ? <Burst at={T.matar} x={660} y={560} color={ORANGE} r={300} /> : null}
      {q > 0.01 ? (
        <div style={{ position: "absolute", left: 120, top: 520, fontFamily: SANS, fontWeight: 900, fontSize: 260, color: K.amber, transform: `scale(${q}) rotate(${-12 + Math.sin(t * 5) * 4}deg)`, textShadow: "0 10px 0 #18222F, 0 0 50px rgba(255,180,70,0.6)" }}>?</div>
      ) : null}
    </AbsoluteFill>
  );
};

// 2. Retraso #1: cómo usa hoy una IA sus herramientas: viaje de ida y vuelta por cada paso
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const chip = sp(T.mira, 150, 14);
  const tools = sp(T.mira + 0.4, 150, 14);
  const go1 = (t - T.encontrarla + 0.2) / 0.7;
  const back1 = (t - T.resultado + 0.1) / 0.7;
  const go2 = (t - T.otra + 0.1) / 0.7;
  const back2 = (t - T.vuelve2 + 0.05) / 0.7;
  const trips = [go1, back1, go2, back2].filter((p) => p >= 0.5).length;
  const burn = ease(t, T.quema - 0.1, 0.4);
  const cx = 250;
  const cy = 860;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 140, right: 140, top: 450, opacity: clamp01((t - T.pides + 0.3) * 4) }}>
        <div style={{ marginLeft: "auto", width: "fit-content", fontFamily: SANS, fontWeight: 700, fontSize: 38, color: "#0b1033", background: CREAM, borderRadius: "34px 34px 8px 34px", padding: "20px 30px", boxShadow: "0 20px 40px rgba(0,0,0,0.45)" }}>
          {typed("Busca a Laura y dame sus pedidos", t, T.pides - 0.1, 30)}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * chip})`, transformOrigin: `${cx}px ${cy}px`, opacity: clamp01(chip * 2) }}>
        <Chip x={cx} y={cy} t={t} glow={burn} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: clamp01(tools * 2), transform: `translateX(${(1 - tools) * 200}px)` }}>
        <Tool x={800} y={700} label="Correo" color={K.blue} />
        <Tool x={800} y={840} label="Clientes" color={K.teal} hot={clamp01(1 - Math.abs(go1 - 1) * 2)} />
        <Tool x={800} y={980} label="Pedidos" color={K.amber} hot={clamp01(1 - Math.abs(go2 - 1) * 2)} />
        <Tool x={800} y={1120} label="Agenda" color={K.green} />
      </div>
      <Trip p={go1} ax={cx + 80} ay={cy} bx={660} by={840} color={K.teal} />
      <Trip p={back1} ax={660} ay={840} bx={cx + 80} by={cy} color={CREAM} />
      <Trip p={go2} ax={cx + 80} ay={cy} bx={660} by={980} color={K.amber} />
      <Trip p={back2} ax={660} ay={980} bx={cx + 80} by={cy} color={CREAM} />
      {trips > 0 ? (
        <Abs style={{ left: cx - 110, top: cy + 150, width: 220, textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: CREAM, lineHeight: 1, textShadow: `0 0 30px ${K.violet}` }}>{trips}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: K.tealSoft, letterSpacing: 2 }}>VIAJES</div>
        </Abs>
      ) : null}
      {burn > 0
        ? Array.from({ length: 10 }).map((_, i) => {
            const ph = ((t - T.quema) * 0.9 + i / 10) % 1;
            return <div key={i} style={{ position: "absolute", left: cx - 90 + rnd(i) * 180, top: cy - 120 - ph * 240, width: 34, height: 34, borderRadius: 17, background: i % 2 ? K.amber : K.red, opacity: (1 - ph) * burn, boxShadow: `0 0 20px ${K.amber}`, fontFamily: MONO, fontSize: 18, fontWeight: 800, color: "#18222F", display: "flex", alignItems: "center", justifyContent: "center" }}>T</div>;
          })
        : null}
    </AbsoluteFill>
  );
};

// 3. Re-gancho: la API de Cloudflare, 2.500 endpoints, la lista llena el contexto
const S3: React.FC = () => {
  const { t } = useT();
  const shake = t > T.bestia - 0.1 && t < T.bestia + 0.35 ? Math.sin(t * 90) * 14 : 0;
  const grid = clamp01((t - T.quinientos + 0.6) / 1.4);
  const N = 2500;
  const cols = 50;
  const shown = Math.floor(N * grid);
  const bar = clamp01((t - T.lista) / Math.max(0.8, T.antes - T.lista));
  const tokens = Math.floor(1170000 * Easing.out(Easing.cubic)(bar));
  const showBar = t > T.lista - 0.2;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake * 0.5}px)` }}>
      {t > T.bestia - 0.1 ? <Burst at={T.bestia - 0.1} x={540} y={700} color={K.red} r={380} /> : null}
      <Pop at={T.bestia - 0.1} style={{ left: 540, top: 700, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: K.red, opacity: 1 - ease(t, T.api - 0.3, 0.2), textShadow: "0 10px 0 #18222F" }}>!</div>
      </Pop>
      <LogoCard at={T.api - 0.2} src={ref("cloudflare_logo.png")} x={540} y={510} w={460} h={170} pad={20} />
      <div style={{ position: "absolute", left: 540 - 300, top: 640, width: 600, height: 300, opacity: showBar ? 1 - 0.6 * ease(t, T.lista - 0.2, 0.3) : 1 }}>
        <svg width={600} height={300}>
          {Array.from({ length: shown }).map((_, i) => (
            <rect key={i} x={(i % cols) * 12} y={Math.floor(i / cols) * 6} width={10} height={4} rx={1} fill={i % 7 ? ORANGE : K.amber} />
          ))}
        </svg>
      </div>
      {grid > 0 ? (
        <Abs style={{ left: 0, right: 0, top: 950, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: CREAM, textShadow: `0 0 30px ${ORANGE}` }}>
          {Math.min(2500, Math.round(2500 * grid)).toLocaleString("es-ES")}
          {grid >= 1 ? "+" : ""} <span style={{ fontSize: 36, color: K.amber }}>endpoints</span>
        </Abs>
      ) : null}
      {showBar ? (
        <Abs style={{ left: 110, right: 110, top: 1060 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: CREAM, marginBottom: 12 }}>
            <span>contexto</span>
            <span style={{ color: bar > 0.9 ? K.red : CREAM }}>{tokens.toLocaleString("es-ES")} tokens</span>
          </div>
          <div style={{ height: 40, borderRadius: 20, background: "rgba(255,255,255,0.12)", overflow: "hidden", border: "3px solid rgba(255,255,255,0.3)" }}>
            <div style={{ width: `${bar * 100}%`, height: "100%", background: `linear-gradient(90deg, ${K.amber}, ${K.red})`, boxShadow: `0 0 30px ${K.red}` }} />
          </div>
        </Abs>
      ) : null}
      <Stamp at={T.antes} x={540} y={790} color={K.red}>
        LLENO
      </Stamp>
    </AbsoluteFill>
  );
};

// 4. Retraso #2: Code Mode, la IA escribe un programa que corre en una caja cerrada → una sola petición
const CODE = ['const c = buscarCliente("Laura")', "const p = verPedidos(c.id)", "return p.slice(0, 3)"];
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const name = sp(T.code - 0.1, 180, 12);
  const win = sp(T.escribe - 0.3, 150, 14);
  const box = ease(t, T.caja - 0.1, 0.4);
  const run = clamp01((t - T.laura2 + 0.2) / Math.max(0.9, T.peticion - T.laura2));
  const ok = ease(t, T.peticion - 0.1, 0.3);
  const how = sp(T.vale, 200, 11) * (1 - name);
  return (
    <AbsoluteFill>
      {how > 0.01 ? (
        <Abs style={{ left: 0, right: 0, top: 640, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: K.amber, transform: `scale(${how}) rotate(-6deg)`, textShadow: "0 10px 0 #18222F, 0 0 50px rgba(255,180,70,0.5)" }}>¿CÓMO?</Abs>
      ) : null}
      <Abs style={{ left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, transform: `scale(${0.6 + 0.4 * name})`, opacity: clamp01(name * 2) }}>
        <Img src={ref("typescript.png")} style={{ width: 84, height: 84, borderRadius: 14 }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: CREAM, letterSpacing: -1, textShadow: `0 0 40px ${K.teal}, 0 6px 0 #18222F` }}>Code Mode</div>
      </Abs>
      {box > 0 ? (
        <div style={{ position: "absolute", left: 70, right: 70, top: 600, height: 470, borderRadius: 40, border: `6px dashed ${K.teal}`, background: `rgba(20,211,214,${0.08 * box})`, opacity: box, transform: `scale(${1.1 - 0.1 * box})`, boxShadow: `0 0 60px ${K.teal}55` }}>
          <div style={{ position: "absolute", top: -26, left: 40, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#0b1033", background: K.teal, padding: "4px 16px", borderRadius: 12 }}>caja cerrada</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 110, right: 110, top: 650, height: 330, borderRadius: 26, background: "#0f1226", border: "3px solid rgba(255,255,255,0.15)", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", transform: `translateY(${(1 - win) * 300}px)`, opacity: clamp01(win * 2), padding: "70px 34px 0", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", top: 22, left: 26, display: "flex", gap: 12 }}>
          {[K.red, K.amber, K.green].map((c) => (
            <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
          ))}
          <div style={{ marginLeft: 16, fontFamily: MONO, fontSize: 24, color: K.dim }}>agente.ts</div>
        </div>
        {CODE.map((line, i) => {
          const done = run * 3 > i + 0.9;
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 31, color: i === 2 ? K.amber : CREAM, marginBottom: 26, opacity: run > 0 && !done && run * 3 < i ? 0.5 : 1 }}>
              <span>{typed(line, t, T.escribe + 0.1 + i * 0.75, 34)}</span>
              {done ? <span style={{ color: K.green }}>✓</span> : null}
            </div>
          );
        })}
      </div>
      {ok > 0 ? (
        <Abs style={{ left: 540 - 220, top: 1010, width: 440, height: 96, borderRadius: 48, background: K.green, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#0b2a1a", transform: `scale(${ok})`, boxShadow: `0 0 60px ${K.green}aa` }}>
          1 PETICIÓN
        </Abs>
      ) : null}
      {t > T.peticion ? <Sparks at={T.peticion} x={540} y={1058} color={K.green} n={14} dist={300} /> : null}
    </AbsoluteFill>
  );
};

// 5. El truco: mucho código visto vs pocas llamadas; resultado: search() + execute() ≈ 1.000 tokens
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pile = clamp01((t - T.muchisimo + 0.2) / 0.8);
  const few = sp(T.pocas - 0.1, 170, 12);
  const res = ease(t, T.resultado2 - 0.2, 0.4);
  const b1 = sp(T.buscar - 0.1, 200, 12);
  const b2 = sp(T.ejecutar - 0.1, 200, 12);
  const bars = ease(t, T.mil - 0.6, 0.6);
  return (
    <AbsoluteFill>
      {t < T.muchisimo + 0.3 ? (
        <Abs style={{ inset: 0, opacity: 1 - ease(t, T.muchisimo - 0.2, 0.4) }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * sp(T.truco - 0.1, 160, 12)})`, transformOrigin: "540px 800px" }}>
            <Chip x={540} y={800} s={1.4} t={t} glow={1} />
          </div>
          <Pop at={T.truco + 0.2} style={{ left: 700, top: 520 }}>
            <svg width={160} height={200} viewBox="0 0 80 100" style={{ filter: `drop-shadow(0 0 30px ${K.amber})` }}>
              <path d="M40 4 C18 4 6 20 6 36 C6 50 16 58 22 66 L22 76 L58 76 L58 66 C64 58 74 50 74 36 C74 20 62 4 40 4 Z" fill={K.amber} stroke="#18222F" strokeWidth={5} />
              <rect x={24} y={80} width={32} height={12} rx={4} fill="#c9c2ff" stroke="#18222F" strokeWidth={4} />
            </svg>
          </Pop>
        </Abs>
      ) : null}
      <Abs style={{ inset: 0, opacity: 1 - res, transform: `scale(${1 - 0.15 * res})`, transformOrigin: "540px 760px" }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const p = clamp01(pile * 1.8 - i * 0.06);
          return (
            <div key={i} style={{ position: "absolute", left: 140 + (i % 2) * 20 + rnd(i) * 20, top: 1040 - i * 40 - (1 - p) * 200, width: 380, height: 120, borderRadius: 12, background: "#151a36", border: `3px solid ${K.violet}88`, opacity: p, transform: `rotate(${(rnd(i + 5) - 0.5) * 10}deg)`, padding: 14, boxSizing: "border-box" }}>
              {[0.8, 0.55, 0.7].map((w, k) => (
                <div key={k} style={{ height: 10, width: `${w * 100}%`, borderRadius: 5, background: k === 1 ? K.amber : K.tealSoft, opacity: 0.6, marginBottom: 14 }} />
              ))}
            </div>
          );
        })}
        <Label at={T.muchisimo} x={330} y={1150} color={K.violet}>
          CÓDIGO
        </Label>
        <div style={{ position: "absolute", left: 640, top: 960, opacity: clamp01(few * 2), transform: `scale(${few})` }}>
          <div style={{ width: 300, height: 76, borderRadius: 12, background: "#151a36", border: `3px solid ${K.amber}`, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: K.amber, display: "flex", alignItems: "center", justifyContent: "center" }}>{"<tool_call>"}</div>
        </div>
        <Label at={T.pocas} x={790} y={1150} color={K.amber}>
          POQUITAS
        </Label>
      </Abs>
      {res > 0 ? (
        <Abs style={{ inset: 0, opacity: res }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", gap: 40 }}>
            {[
              { l: "buscar()", p: b1 },
              { l: "ejecutar()", p: b2 },
            ].map((b) => (
              <div key={b.l} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: K.teal, border: `4px solid ${K.teal}`, borderRadius: 22, padding: "16px 30px", background: "rgba(10,14,40,0.8)", transform: `scale(${b.p})`, boxShadow: `0 0 40px ${K.teal}66` }}>
                {b.l}
              </div>
            ))}
          </div>
          <Abs style={{ left: 90, right: 90, top: 760 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: CREAM, display: "flex", justifyContent: "space-between" }}>
              <span>Una tool por endpoint</span>
              <span style={{ color: K.red }}>1.170.000</span>
            </div>
            <div style={{ height: 44, marginTop: 10, borderRadius: 22, background: `linear-gradient(90deg, ${K.amber}, ${K.red})`, width: `${100 * clamp01(res * 1.5)}%` }} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: CREAM, display: "flex", justifyContent: "space-between", marginTop: 50 }}>
              <span>Code Mode</span>
              <span style={{ color: K.teal, fontSize: 32 + 30 * bars }}>~1.000</span>
            </div>
            <div style={{ height: 44, marginTop: 10, borderRadius: 22, background: "rgba(255,255,255,0.12)" }}>
              <div style={{ height: "100%", width: `${Math.max(3, 3 * bars)}%`, borderRadius: 22, background: K.teal, boxShadow: `0 0 30px ${K.teal}` }} />
            </div>
          </Abs>
          {t > T.mil ? <Sparks at={T.mil} x={900} y={900} color={K.teal} n={12} dist={240} /> : null}
          <Label at={T.mil + 0.2} x={540} y={1060} dark>
            −99,9 %
          </Label>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 6. Respuesta: ¿ha muerto MCP? No: la lápida se rompe, MCP sigue vivo; lo que muere es "de una en una"
const S6: React.FC = () => {
  const { t } = useT();
  const crack = ease(t, T.no - 0.05, 0.45);
  const alive = ease(t, T.no + 0.15, 0.5, Easing.out(Easing.back(2)));
  const strike = ease(t, T.muere + 0.3, 0.4);
  const logos = ease(t, T.anthropic - 0.2, 0.3);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - logos, transform: `scale(${1 - 0.2 * logos})`, transformOrigin: "540px 700px" }}>
        <Tomb x={540} y={760} s={0.9} t={t} crack={crack} alive={alive} />
        {t > T.no ? <Burst at={T.no} x={540} y={720} color={K.green} r={340} /> : null}
        <Label at={T.no + 0.3} x={540} y={490} color={K.green}>
          VIVO
        </Label>
        {t > T.muere - 0.1 ? (
          <Pop at={T.muere - 0.1} style={{ left: 540, top: 1070, transform: "translate(-50%,-50%)" }}>
            <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: CREAM, background: "rgba(10,14,40,0.85)", borderRadius: 24, padding: "14px 30px", whiteSpace: "nowrap", border: `3px solid ${K.red}88` }}>
              herramientas de una en una
              <div style={{ position: "absolute", left: 20, top: "50%", height: 10, width: `${strike * 94}%`, background: K.red, borderRadius: 5, transform: "rotate(-4deg)", boxShadow: `0 0 20px ${K.red}` }} />
            </div>
          </Pop>
        ) : null}
      </Abs>
      {logos > 0 ? (
        <>
          <LogoCard at={T.anthropic - 0.2} src={ref("cloudflare_logo.png")} x={330} y={700} w={420} h={160} rot={-5} pad={18} />
          <LogoCard at={T.anthropic + 0.1} src={ref("anthropic.png")} x={760} y={720} w={220} h={220} rot={6} pad={40} bg={CREAM} />
          <LogoCard at={T.anthropic + 0.35} src={ref("claude.png")} x={560} y={960} w={200} h={200} rot={-3} pad={36} bg={CREAM} />
          <Label at={T.anthropic + 0.5} x={540} y={1130} dark>
            LO MISMO
          </Label>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 7. Mándaselo + sígueme: perfil del canal con la mascota de avatar
const S7: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.mandaselo - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.mira - 0.25 },
  { C: S3, from: T.pero - 0.2 },
  { C: S4, from: T.vale - 0.25 },
  { C: S5, from: T.truco - 0.25 },
  { C: S6, from: T.entonces - 0.25 },
  { C: S7, from: T.mandaselo - 0.25 },
];

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.025 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const SCENE_STARTS = SCENES.map((s) => s.from);
export const CUES = T;

export const CodeModeReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#160f3a" }}>
      <DuskBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1675, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(5,5,30,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(200,180,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/codemode.wav")} />}
    </AbsoluteFill>
  );
};
