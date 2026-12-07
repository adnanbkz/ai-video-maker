// Vídeo: "Cuanto más hablas con ChatGPT, más tonto se vuelve" (2026-11-02). Idea 4 del informe de tendencias vidIQ.
// Estudio "LLMs Get Lost In Multi-Turn Conversation" (Microsoft + Salesforce, -39 %) y "Context Rot" de Chroma.
// Formato "presentador abajo" (plantilla src/busca/BuscaReel.tsx): mascota explicando abajo, 1–3 palabras arriba,
// ilustración en el centro con capturas reales (arXiv, gráfica de Chroma) y logos reales.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../tonto.timing.json";
import envJson from "../tonto.env.json";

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
const INK = "#18222F";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ref = (f: string) => staticFile(`refs/tonto/${f}`);

// ---------- momentos clave ----------
const T0 = {
  tonto: A("tonto"),
  medido: A("medido"),
  seguro: A("seguro", 0, 4),
  genial: A("genial"),
  veinte: A("20|veinte"),
  repite: A("repite"),
  olvida: A("olvida"),
  gente: A("gente"),
  pero: A("pero"),
  microsoft: A("microsoft"),
  salesforce: A("salesforce"),
  mejores: A("mejores"),
  primero: A("primero"),
  luego: A("luego"),
  n39: A("39%|39|treinta"),
  peor: A("peor"),
  vale: A("preguntaras|preguntarás|vale"),
  equivocada: A("equivocada"),
  construye: A("construye"),
  encima: A("encima"),
  largo: A("largo"),
  dentro: A("dentro"),
  medio: A("medio"),
  pierde: A("pierde"),
  truco: A("truco"),
  discutas: A("discutas"),
  resumen: A("resumen"),
  nuevo: A("nuevo"),
  pegaselo: A("pegaselo|pégaselo|pegalo|pégalo"),
  mandaselo: A("mandaselo|mándaselo"),
  sigueme: A("sigueme|sígueme"),
};
const T = { ...T0, cansa: A("cansa", 0, T0.gente + 0.7), noCansa: A("cansa", 1, T0.pero + 0.9), pasado2: A("pasado", -1, T0.mandaselo - 0.8) };

// ---------- fondo: atardecer morado → ámbar, ciudad desenfocada, bokeh y grano ----------
const BOKEH = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1500, r: 16 + rnd(i + 40) * 50, ph: rnd(i + 90) * 6 }));
const CITY = Array.from({ length: 16 }).map((_, i) => ({ x: i * 72 - 20 + rnd(i) * 20, w: 60 + rnd(i + 5) * 40, h: 160 + rnd(i + 9) * 300 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #1a0f3d 0%, #2d1a63 30%, #5a2a78 55%, #a3486e 78%, #e48a4e 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.35) * 160, top: 200 + Math.cos(t * 0.3) * 90, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${K.teal}1E 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 540 - 560, top: 1450 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.42) 0%, rgba(255,130,90,0.1) 40%, transparent 66%)" }} />
      {/* ciudad desenfocada con ventanas cálidas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 740, filter: "blur(5px)", opacity: 0.55 }}>
        {CITY.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x, bottom: 0, width: b.w, height: b.h, background: "#2a1745" }}>
            {Array.from({ length: Math.floor(b.h / 40) }).map((_, j) => (
              <div key={j} style={{ position: "absolute", left: 10 + ((j * 17) % (b.w - 24)), top: 14 + j * 36, width: 10, height: 14, background: rnd(i * 30 + j) > 0.45 ? "#ffcf7a" : "transparent", opacity: 0.8 }} />
            ))}
          </div>
        ))}
      </div>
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
            background: i % 3 ? "radial-gradient(circle, rgba(255,210,150,0.3), transparent 70%)" : `radial-gradient(circle, ${K.teal}44, transparent 70%)`,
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
  { at: T.medido, g: "explain" },
  { at: T.repite, g: "shrug" },
  { at: T.gente, g: "explain" },
  { at: T.pero, g: "point" },
  { at: T.microsoft, g: "explain" },
  { at: T.n39, g: "cheer" },
  { at: T.vale, g: "shrug" },
  { at: T.equivocada, g: "explain" },
  { at: T.largo, g: "point" },
  { at: T.pierde, g: "shrug" },
  { at: T.truco, g: "cheer" },
  { at: T.resumen, g: "explain" },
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
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,8,40,0.55), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["chatgpt", "tonto", "medido", "20", "veinte", "fallos", "olvida", "cansa", "ia", "microsoft", "salesforce", "conversacion", "39%", "peor", "equivocada", "encima", "largo", "medio", "pierde", "truco", "discutas", "resumen", "nuevo", "pegaselo", "noticiasde.ia"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const starts = /^[A-ZÁÉÍÓÚÑ¿"]/.test(w.w) && !/^(ChatGPT|IA|Microsoft|Salesforce|noticiasde)/.test(w.w);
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
              textShadow: said ? "0 0 30px rgba(255,180,220,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: dark ? "#1a0f3d" : color, background: dark ? CREAM : "rgba(26,12,50,0.8)", border: dark ? "none" : `2px solid ${color}66`, borderRadius: 40, padding: "8px 24px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  </Pop>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; rot?: number }> = ({ at, x, y, children, color = K.red, rot = -9 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 400, width: 800, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(20,5,30,0.6)", textShadow: `0 0 20px ${color}88`, whiteSpace: "nowrap" }}>{children}</div>
    </Abs>
  );
};
const Photo: React.FC<{ at: number; src: string; x: number; y: number; w: number; h: number; rot?: number; fit?: "cover" | "contain"; bg?: string; radius?: number; glow?: string; pos?: string }> = ({
  at,
  src,
  x,
  y,
  w,
  h,
  rot = 0,
  fit = "cover",
  bg = "#fff",
  radius = 26,
  glow,
  pos = "center",
}) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 14);
  if (t < at - 0.05) return null;
  const drift = 1 + 0.03 * clamp01((t - at) / 4);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: radius,
        overflow: "hidden",
        background: bg,
        border: "6px solid #fff",
        boxShadow: `0 40px 80px rgba(0,0,0,0.55)${glow ? `, 0 0 60px ${glow}` : ""}`,
        transform: `translateY(${(1 - p) * 220}px) rotate(${rot * p + Math.sin(t * 1.2) * 0.6}deg) scale(${0.75 + 0.25 * p})`,
        opacity: clamp01(p * 2.2),
      }}
    >
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${drift})` }} />
    </div>
  );
};

// Logos reales
const OpenAILogo: React.FC<{ size: number }> = ({ size }) => <Img src={ref("openai.png")} style={{ width: size, height: size }} />;
const MicrosoftLogo: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 23 23">
    <rect x="1" y="1" width="10" height="10" fill="#F25022" />
    <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
    <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
    <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
  </svg>
);
const SalesforceLogo: React.FC<{ size: number }> = ({ size }) => <Img src={ref("salesforce.svg")} style={{ width: size, height: size, filter: "invert(48%) sepia(98%) saturate(2400%) hue-rotate(170deg) brightness(98%) contrast(101%)" }} />;
const LogoCard: React.FC<{ at: number; x: number; y: number; size?: number; rot?: number; children: React.ReactNode; name?: string }> = ({ at, x, y, size = 220, rot = 0, children, name }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 170, 12);
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, transform: `translateY(${(1 - p) * 200 + Math.sin(t * 1.6 + x) * 8}px) rotate(${rot * p}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.5), 0 0 50px rgba(255,200,150,0.25)" }}>{children}</div>
      {name ? <div style={{ marginTop: 14, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: CREAM, textShadow: "0 4px 16px rgba(0,0,0,0.7)" }}>{name}</div> : null}
    </div>
  );
};

// Burbuja de chat
const Bubble: React.FC<{ at: number; x: number; y: number; w: number; me?: boolean; bad?: boolean; children: React.ReactNode; size?: number }> = ({ at, x, y, w, me, bad, children, size = 34 }) => (
  <Pop at={at} style={{ left: x, top: y, width: w }}>
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: size,
        color: me ? "#1a0f3d" : CREAM,
        background: me ? CREAM : bad ? "rgba(120,20,50,0.92)" : "rgba(40,24,90,0.92)",
        border: me ? "none" : `3px solid ${bad ? K.red : K.teal}88`,
        borderRadius: me ? "30px 30px 8px 30px" : "30px 30px 30px 8px",
        padding: "18px 26px",
        boxShadow: bad ? `0 0 30px ${K.red}55` : "0 16px 32px rgba(0,0,0,0.4)",
      }}
    >
      {children}
    </div>
  </Pop>
);

// ---------- escenas (zona de la ilustración: y≈420–1120) ----------

// 1. Gancho: ChatGPT con un medidor de "inteligencia" que se vacía
const S1: React.FC = () => {
  const { t } = useT();
  const drain = ease(t, 1.0, T.tonto + 0.6 - 1.0, Easing.inOut(Easing.cubic));
  const level = 1 - 0.78 * drain;
  const col = level > 0.6 ? K.green : level > 0.35 ? K.amber : K.red;
  const shake = t > T.tonto && t < T.tonto + 0.35 ? Math.sin(t * 80) * 7 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <LogoCard at={0.05} x={360} y={720} size={330}>
        <OpenAILogo size={250} />
      </LogoCard>
      <Pop at={0.25} style={{ left: 360, top: 940, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: CREAM, textShadow: "0 6px 20px rgba(0,0,0,0.6)" }}>ChatGPT</div>
      </Pop>
      {/* medidor vertical */}
      <Pop at={0.4} style={{ left: 700, top: 500 }}>
        <div style={{ width: 150, height: 520, borderRadius: 40, background: "rgba(20,8,40,0.75)", border: `6px solid ${CREAM}`, padding: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "flex-end", boxShadow: `0 0 50px ${col}55` }}>
          <div style={{ height: `${level * 100}%`, borderRadius: 26, background: `linear-gradient(180deg, ${col}, ${col}aa)`, boxShadow: `0 0 30px ${col}` }} />
        </div>
        <div style={{ textAlign: "center", marginTop: 14, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: col }}>IQ {Math.round(level * 140)}</div>
      </Pop>
      {t > T.tonto ? <Burst at={T.tonto} x={775} y={900} color={K.red} r={220} /> : null}
      <Stamp at={T.medido} x={540} y={1070} color={K.amber} rot={-6}>
        ESTÁ MEDIDO
      </Stamp>
    </AbsoluteFill>
  );
};

// 2. Te ha pasado: chat que empieza genial y se lía
const S2: React.FC = () => {
  const { t } = useT();
  const scroll = ease(t, T.veinte - 0.2, 0.8) * 230 + ease(t, T.olvida - 0.3, 0.5) * 120;
  return (
    <AbsoluteFill>
      <Pop at={T.seguro - 0.2} style={{ left: 140, top: 450 }}>
        <div style={{ width: 800, height: 690, borderRadius: 50, background: "rgba(16,8,36,0.88)", border: `4px solid ${K.teal}55`, boxShadow: "0 40px 90px rgba(0,0,0,0.6)", overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 80, display: "flex", alignItems: "center", gap: 16, paddingLeft: 30, borderBottom: `2px solid ${K.teal}33`, zIndex: 2, background: "rgba(16,8,36,0.98)" }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <OpenAILogo size={36} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: CREAM }}>ChatGPT</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 100 - scroll }}>
            <Bubble at={T.seguro} x={330} y={10} w={420} me>
              Me llamo Adnan
            </Bubble>
            <Bubble at={T.genial - 0.1} x={30} y={110} w={560}>
              ¡Encantado, Adnan!
            </Bubble>
            {[0, 1, 2].map((i) => (
              <Pop key={i} at={T.veinte - 0.3 + i * 0.12} style={{ left: i % 2 ? 30 : 330, top: 230 + i * 70, width: 420 }}>
                <div style={{ height: 46, borderRadius: 23, background: i % 2 ? "rgba(40,24,90,0.9)" : "rgba(255,248,236,0.85)" }} />
              </Pop>
            ))}
            <Bubble at={T.repite - 0.05} x={30} y={460} w={600} bad>
              ✗ Mismo error que antes
            </Bubble>
            <Bubble at={T.repite + 0.25} x={30} y={560} w={600} bad>
              ✗ Mismo error que antes
            </Bubble>
            <Bubble at={T.olvida} x={30} y={660} w={560} bad>
              ¿Cómo te llamabas?
            </Bubble>
          </div>
        </div>
      </Pop>
      <Pop at={T.veinte - 0.05} style={{ left: 800, top: 420 }}>
        <div style={{ minWidth: 150, height: 150, borderRadius: 75, background: K.red, border: `6px solid ${CREAM}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: CREAM, boxShadow: `0 0 40px ${K.red}` }}>20</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 3. ¿Se cansa? Batería con Zzz... y tachón: una IA no se cansa
const S3: React.FC = () => {
  const { t } = useT();
  const no = ease(t, T.pero - 0.05, 0.3);
  const zs = [0, 1, 2].map((i) => ((t * 0.6 + i / 3) % 1));
  return (
    <AbsoluteFill>
      <Pop at={T.gente - 0.15} style={{ left: 540 - 260, top: 560 }}>
        <svg width={520} height={300} viewBox="0 0 520 300" style={{ overflow: "visible", filter: `drop-shadow(0 0 30px ${K.red}66)` }}>
          <rect x={10} y={30} width={440} height={240} rx={40} fill="rgba(20,8,40,0.8)" stroke={CREAM} strokeWidth={14} />
          <rect x={455} y={110} width={46} height={80} rx={14} fill={CREAM} />
          <rect x={36} y={56} width={90 * (1 - 0.5 * clamp01((t - T.gente) / 1.2))} height={188} rx={22} fill={K.red} />
        </svg>
        {zs.map((q, i) => (
          <div key={i} style={{ position: "absolute", left: 420 + q * 120, top: -20 - q * 180, fontFamily: SANS, fontWeight: 900, fontSize: 50 + q * 40, color: CREAM, opacity: (1 - q) * (1 - no) }}>
            Z
          </div>
        ))}
      </Pop>
      <Label at={T.cansa} x={540} y={960} color={K.amber}>
        ¿SE CANSA?
      </Label>
      {no > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d={`M230 520 L${230 + 620 * no} ${520 + 420 * no}`} stroke={K.red} strokeWidth={26} strokeLinecap="round" />
        </svg>
      ) : null}
      <Stamp at={T.noCansa - 0.1} x={540} y={1080} color={K.red}>
        NO SE CANSA
      </Stamp>
    </AbsoluteFill>
  );
};

// 4. El estudio: Microsoft + Salesforce, captura real de arXiv; 1 mensaje vs conversación
const S4: React.FC = () => {
  const { t } = useT();
  const cmp = ease(t, T.primero - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - cmp, transform: `translateY(${-cmp * 200}px)` }}>
        <LogoCard at={T.microsoft - 0.1} x={300} y={600} size={220} rot={-5} name="Microsoft">
          <MicrosoftLogo size={150} />
        </LogoCard>
        <LogoCard at={T.salesforce - 0.1} x={780} y={600} size={220} rot={5} name="Salesforce">
          <SalesforceLogo size={170} />
        </LogoCard>
        <Photo at={T.mejores - 0.3} src={ref("arxiv.png")} x={540} y={1000} w={900} h={354} rot={-2} fit="cover" pos="top" glow="rgba(255,200,150,0.4)" />
      </Abs>
      {cmp > 0 ? (
        <Abs style={{ inset: 0, opacity: cmp }}>
          {/* izquierda: un solo mensaje */}
          <Pop at={T.primero - 0.1} style={{ left: 70, top: 520 }}>
            <div style={{ width: 430, height: 420, borderRadius: 40, background: "rgba(16,8,36,0.85)", border: `5px solid ${K.green}`, boxShadow: `0 0 40px ${K.green}55`, padding: 30, boxSizing: "border-box" }}>
              <div style={{ height: 230, borderRadius: 26, background: CREAM, padding: 24, boxSizing: "border-box" }}>
                {[0.95, 0.8, 0.9, 0.6, 0.85].map((w, i) => (
                  <div key={i} style={{ height: 18, width: `${w * 100}%`, background: "#c8bfe0", borderRadius: 9, marginBottom: 20 }} />
                ))}
              </div>
              <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.green, textAlign: "center" }}>1 MENSAJE</div>
            </div>
          </Pop>
          {/* derecha: muchos mensajes pequeños */}
          <Pop at={T.luego - 0.1} style={{ left: 580, top: 520 }}>
            <div style={{ width: 430, height: 420, borderRadius: 40, background: "rgba(16,8,36,0.85)", border: `5px solid ${K.amber}`, boxShadow: `0 0 40px ${K.amber}55`, padding: 30, boxSizing: "border-box", position: "relative" }}>
              {Array.from({ length: 6 }).map((_, i) => {
                const p = ease(t, T.luego + i * 0.12, 0.25);
                return <div key={i} style={{ position: "absolute", left: i % 2 ? 150 : 30, top: 26 + i * 40, width: 220, height: 30, borderRadius: 15, background: i % 2 ? CREAM : "#5b3fb0", opacity: p, transform: `scale(${0.6 + 0.4 * p})` }} />;
              })}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.amber, textAlign: "center" }}>CONVERSACIÓN</div>
            </div>
          </Pop>
          <Pop at={T.luego} style={{ left: 540, top: 730, transform: "translate(-50%,-50%)" }}>
            <div style={{ width: 90, height: 90, borderRadius: 45, background: CREAM, color: "#1a0f3d", fontFamily: SANS, fontWeight: 900, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>VS</div>
          </Pop>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 5. -39 %: contador y barras
const S5: React.FC = () => {
  const { t } = useT();
  const n = Math.round(39 * ease(t, T.n39 - 0.15, 0.6));
  const bar = ease(t, T.peor - 0.3, 0.6, Easing.out(Easing.back(1.4)));
  const shake = t > T.n39 + 0.3 && t < T.n39 + 0.7 ? Math.sin(t * 90) * 10 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <Pop at={A("conversacion|conversación", 1, T.n39 - 1.6) - 0.1} style={{ left: 540, top: 600, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 250, color: K.red, letterSpacing: -8, textShadow: `0 0 60px ${K.red}aa, 0 12px 0 ${INK}`, whiteSpace: "nowrap" }}>-{n}%</div>
      </Pop>
      {t > T.n39 + 0.4 ? <Burst at={T.n39 + 0.4} x={540} y={600} color={K.red} r={420} /> : null}
      {t > T.n39 + 0.4 ? <Sparks at={T.n39 + 0.4} x={540} y={600} color={K.amber} n={16} dist={420} /> : null}
      {/* barras */}
      <Abs style={{ left: 250, top: 780, width: 580, height: 330, display: "flex", alignItems: "flex-end", justifyContent: "space-around" }}>
        {[
          { h: 1, c: K.green, l: "1 MENSAJE" },
          { h: 1 - 0.39 * bar, c: K.red, l: "CHAT" },
        ].map((b, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div style={{ width: 160, height: 260 * b.h * ease(t, T.n39 - 0.1 + i * 0.15, 0.4), borderRadius: "22px 22px 6px 6px", background: `linear-gradient(180deg, ${b.c}, ${b.c}99)`, border: `5px solid ${INK}`, boxShadow: `0 0 40px ${b.c}66` }} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: CREAM }}>{b.l}</div>
          </div>
        ))}
      </Abs>
    </AbsoluteFill>
  );
};

// 6. ¿Por qué? Se cree su primera respuesta mala y construye encima: torre que se inclina
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tilt = ease(t, T.encima - 0.1, 0.9, Easing.inOut(Easing.cubic));
  const BL = [K.teal, K.violet, K.amber, K.green];
  return (
    <AbsoluteFill>
      <Label at={T.vale - 0.1} x={250} y={560} color={K.amber}>
        ¿POR QUÉ?
      </Label>
      <div style={{ position: "absolute", left: 540 - 160, top: 1080, width: 320, height: 18, borderRadius: 9, background: "rgba(255,248,236,0.4)" }} />
      <div style={{ position: "absolute", left: 540 - 140, top: 1080, transform: `rotate(${tilt * 14}deg)`, transformOrigin: "20px 0px" }}>
        {/* bloque base: respuesta equivocada */}
        {(() => {
          const p = sp(T.equivocada - 0.15, 200, 12);
          return (
            <div style={{ position: "absolute", left: 0, top: -110 - (1 - p) * 300, width: 280, height: 100, borderRadius: 18, background: K.red, border: `6px solid ${INK}`, opacity: clamp01(p * 3), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 60, color: CREAM, boxShadow: `0 0 40px ${K.red}88` }}>
              ✗
            </div>
          );
        })()}
        {BL.map((c, i) => {
          const p = sp(T.construye + i * 0.17, 220, 13);
          const w = 280 - i * 16;
          return <div key={i} style={{ position: "absolute", left: (280 - w) / 2 + i * 6, top: -110 - (i + 1) * 82 - (1 - p) * 400, width: w, height: 76, borderRadius: 16, background: c, border: `6px solid ${INK}`, opacity: clamp01(p * 3) }} />;
        })}
      </div>
      <Label at={T.equivocada + 0.3} x={820} y={1010} color={K.red}>
        ERROR
      </Label>
      <Label at={A("cree", 0, T.equivocada + 0.8)} x={830} y={760} dark>
        ¡Seguro!
      </Label>
    </AbsoluteFill>
  );
};

// 7. Chat largo: gráfica real de Chroma; tira de mensajes con el medio apagado
const S7: React.FC = () => {
  const { t } = useT();
  const mid = ease(t, T.medio - 0.15, 0.4);
  const N = 11;
  return (
    <AbsoluteFill>
      <Photo at={A("ademas|además", 0, T.largo - 0.6) - 0.1} src={ref("chroma_grafica.png")} x={540} y={700} w={800} h={536} rot={-2} fit="contain" glow="rgba(255,200,150,0.35)" />
      <Label at={T.dentro - 0.1} x={540} y={700} color={K.amber}>
        MÁS LARGO = PEOR
      </Label>
      {/* tira de mensajes */}
      <Abs style={{ left: 40, right: 40, top: 1020, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {Array.from({ length: N }).map((_, i) => {
          const p = ease(t, T.largo + i * 0.06, 0.25);
          const middle = i >= 3 && i <= N - 4;
          const dim = middle ? mid : 0;
          return (
            <div key={i} style={{ position: "relative", width: 78, height: 96, borderRadius: 18, background: i % 2 ? CREAM : "#5b3fb0", border: `4px solid ${INK}`, opacity: p * (1 - 0.75 * dim), transform: `scale(${0.6 + 0.4 * p}) translateY(${dim * 10 * Math.sin(t * 6 + i)}px)`, boxShadow: !middle && mid > 0 ? `0 0 30px ${K.teal}` : "none", filter: dim > 0.1 ? `blur(${dim * 3}px)` : undefined }}>
              {middle && dim > 0.5 ? <div style={{ position: "absolute", left: 0, right: 0, top: -64, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.amber, filter: "none" }}>?</div> : null}
            </div>
          );
        })}
      </Abs>
    </AbsoluteFill>
  );
};

// 8. Se pierde en su propia conversación: laberinto de burbujas
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(A("entonces", 0, T.pierde - 0.6) - 0.05, 140, 15);
  const path = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 2],
    [2, 2],
    [2, 0],
    [3, 0],
    [3, 3],
    [1, 3],
  ];
  const q = Math.max(0, (t - A("entonces", 0, T.pierde - 0.6)) * 1.3) % (path.length - 1);
  const k = Math.max(0, Math.floor(q));
  const f = q - k;
  const a = path[k];
  const b = path[k + 1] ?? a;
  const cell = 120;
  const dx = (a[0] + (b[0] - a[0]) * f) * cell;
  const dy = (a[1] + (b[1] - a[1]) * f) * cell;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 270, top: 500, width: 540, height: 540, transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - p) * -10}deg)`, opacity: clamp01(p * 2) }}>
        <svg width={540} height={540} viewBox="-30 -30 540 540">
          <rect x={-20} y={-20} width={520} height={520} rx={40} fill="rgba(16,8,36,0.85)" stroke={K.teal} strokeWidth={6} />
          {["M60 0 V240 M180 120 H420 M300 0 V120 M60 360 H300 M420 240 V480 M180 240 V360 M300 360 V480"].map((d, i) => (
            <path key={i} d={d} stroke={CREAM} strokeWidth={18} strokeLinecap="round" opacity={0.85} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 30 + dx - 10, top: 30 + dy - 10, width: 80, height: 80, borderRadius: 40, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 30px ${K.amber}` }}>
          <OpenAILogo size={60} />
        </div>
      </div>
      <Stamp at={T.pierde + 0.2} x={540} y={1110} color={K.amber} rot={-5}>
        SE PIERDE
      </Stamp>
    </AbsoluteFill>
  );
};

// 9. El truco: no discutas → resumen → chat nuevo → pegar
const Step: React.FC<{ at: number; x: number; n: number; label: string; icon: React.ReactNode }> = ({ at, x, n, label, icon }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at - 0.1, 200, 12);
  if (t < at - 0.15) return null;
  return (
    <div style={{ position: "absolute", left: x - 140, top: 760, width: 280, transform: `translateY(${(1 - p) * 260}px) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2) }}>
      <div style={{ height: 280, borderRadius: 40, background: CREAM, border: `6px solid ${INK}`, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 40px ${K.teal}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: K.teal, color: INK, fontFamily: SANS, fontWeight: 900, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${INK}` }}>{n}</div>
        {icon}
      </div>
      <div style={{ marginTop: 16, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: CREAM, textShadow: "0 4px 16px rgba(0,0,0,0.7)" }}>{label}</div>
    </div>
  );
};
const S9: React.FC = () => {
  const { t } = useT();
  const fight = 1 - ease(t, T.resumen - 0.4, 0.3);
  return (
    <AbsoluteFill>
      <Pop at={T.truco - 0.1} style={{ left: 540, top: 470, transform: "translate(-50%,-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.amber, textShadow: `0 0 40px ${K.amber}aa, 0 8px 0 ${INK}`, letterSpacing: 2, whiteSpace: "nowrap" }}>EL TRUCO</div>
      </Pop>
      {fight > 0 ? (
        <Abs style={{ inset: 0, opacity: fight }}>
          <Bubble at={T.discutas - 0.15} x={200} y={640} w={680} me size={40}>
            ¡¡QUE NO ES ASÍ!!
          </Bubble>
          {t > T.discutas + 0.25 ? (
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              <g transform={`translate(860 640) scale(${ease(t, T.discutas + 0.25, 0.25)})`}>
                <circle r={70} fill={K.red} stroke={INK} strokeWidth={6} />
                <path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke={CREAM} strokeWidth={16} strokeLinecap="round" />
              </g>
            </svg>
          ) : null}
        </Abs>
      ) : null}
      <Step
        at={T.resumen}
        x={200}
        n={1}
        label="RESUMEN"
        icon={
          <svg width={110} height={130} viewBox="0 0 110 130">
            <rect x={6} y={6} width={98} height={118} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
            {[30, 52, 74, 96].map((y, i) => (
              <rect key={y} x={22} y={y} width={i === 3 ? 40 : 66} height={10} rx={5} fill="#8b7cff" />
            ))}
          </svg>
        }
      />
      <Step
        at={T.nuevo}
        x={540}
        n={2}
        label="CHAT NUEVO"
        icon={
          <svg width={120} height={120} viewBox="0 0 120 120">
            <rect x={6} y={6} width={108} height={108} rx={30} fill={K.green} stroke={INK} strokeWidth={6} />
            <path d="M60 30 V90 M30 60 H90" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
          </svg>
        }
      />
      <Step
        at={T.pegaselo}
        x={880}
        n={3}
        label="PEGAR"
        icon={
          <svg width={110} height={130} viewBox="0 0 110 130">
            <rect x={8} y={16} width={94} height={108} rx={14} fill={K.amber} stroke={INK} strokeWidth={6} />
            <rect x={32} y={4} width={46} height={26} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
            <path d="M30 76 L48 94 L82 58" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
      />
      {t > T.pegaselo + 0.3 ? <Sparks at={T.pegaselo + 0.3} x={880} y={900} color={K.teal} n={14} dist={260} /> : null}
    </AbsoluteFill>
  );
};

// 10. Mándaselo + sígueme
const S10: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.pasado2 - 0.1} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.seguro - 0.3 },
  { C: S3, from: T.gente - 0.35 },
  { C: S4, from: T.microsoft - 0.3 },
  { C: S5, from: A("conversacion|conversación", 1, T.n39 - 1.6) - 0.25 },
  { C: S6, from: T.vale - 0.25 },
  { C: S7, from: A("ademas|además", 0, T.largo - 0.6) - 0.2 },
  { C: S8, from: A("entonces", 0, A("no", -2, T.pierde - 0.8)) - 0.25 },
  { C: S9, from: T.truco - 0.3 },
  { C: S10, from: T.pasado2 - 0.35 },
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

export const TontoReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#1a0f3d" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,40,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,210,180,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/tonto.wav")} />}
    </AbsoluteFill>
  );
};
