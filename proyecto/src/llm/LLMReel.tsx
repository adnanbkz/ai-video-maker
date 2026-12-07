// Vídeo: cómo se fabrica un ChatGPT en 6 pasos (2026-10-27). Recreación del reel Ddt-a1Ys8jd ("How LLMs are built"):
// pila de capas en 3D que se ilumina, barra de 6 pasos arriba, presentador abajo (aquí la mascota) y solo 1–3 palabras.
// POCA LETRA: lo que se cuenta se dibuja. Formato de AirpodsReel (fondo de atardecer, mascota abajo, palabras arriba).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks, Window } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../llm.timing.json";
import envJson from "../llm.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;

// A("palabra|alternativa", n): inicio de la n-ésima vez que se dice (n < 0 cuenta desde el final). `fb` si no aparece.
const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const LAYER = "#7FB4FF";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- fondo: atardecer morado → ámbar, ciudad desenfocada, bokeh, grano (nunca negro plano) ----------
const BOKEH = Array.from({ length: 24 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1600, r: 18 + rnd(i + 40) * 60, ph: rnd(i + 90) * 6 }));
const TOWERS = Array.from({ length: 11 }).map((_, i) => ({ x: -60 + i * 110 + rnd(i + 5) * 40, w: 90 + rnd(i + 9) * 70, h: 260 + rnd(i + 13) * 420 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #120b2e 0%, #251a5a 30%, #4b2468 56%, #a3465a 82%, #e08a45 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 520, top: 1380 - 520, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.5) 0%, rgba(255,140,90,0.15) 35%, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 140, top: 150 + Math.cos(t * 0.3) * 100, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${LAYER}22 0%, transparent 60%)` }} />
      {/* ciudad desenfocada con ventanas cálidas */}
      <div style={{ position: "absolute", inset: 0, filter: "blur(9px)", opacity: 0.6 }}>
        {TOWERS.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x + Math.sin(t * 0.1) * 8, top: 1480 - b.h, width: b.w, height: b.h + 500, background: "linear-gradient(180deg, #3a1f55, #22112f)" }}>
            {Array.from({ length: Math.floor(b.h / 60) * 2 }).map((_, k) => (
              <div key={k} style={{ position: "absolute", left: 14 + (k % 2) * (b.w / 2), top: 24 + Math.floor(k / 2) * 60, width: b.w / 2 - 28, height: 26, background: rnd(i * 31 + k) > 0.45 ? "#ffc879" : "#4a2d64", opacity: 0.8 }} />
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
            top: b.y - b.r - ((t * 12 + b.ph * 40) % 200),
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,214,150,0.32), transparent 70%)",
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + b.ph),
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, height: 620, background: "linear-gradient(180deg, transparent, rgba(255,160,100,0.22) 50%, rgba(50,15,45,0.6))" }} />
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
const GESTS: [string, G, number?][] = [
  ["nadie", "shrug"],
  ["línea|linea", "point"],
  ["entonces", "explain"],
  ["seis|6", "cheer"],
  ["primero|uno|1", "point"],
  ["limpian", "explain"],
  ["segundo|dos|2", "point"],
  ["trocitos", "explain"],
  ["tres|3", "point"],
  ["atención|atencion", "explain"],
  ["une", "point"],
  ["cuatro|4", "point", 1],
  ["londres", "shrug"],
  ["mide", "explain"],
  ["quinto|cinco|5", "point"],
  ["premios", "cheer"],
  ["último|ultimo", "point"],
  ["ochenta|80", "shrug"],
  ["millones", "cheer"],
  ["loco", "shrug"],
  ["adivinar", "explain", 1],
  ["sabías|sabias", "point"],
  ["sígueme|sigueme", "wave"],
];
const GT = GESTS.map(([w, g, n]) => ({ at: A(w, n ?? 0, -1), g })).filter((x) => x.at >= 0);
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.6;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.45, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(30,10,30,0.55), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["nadie", "chatgpt", "linea", "seis", "6", "primero", "segundo", "quinto", "ultimo", "datos", "billones", "limpian", "basura", "tokens", "trocitos", "increiblemente", "cuatro", "numeros", "transformer", "capas", "atencion", "perro", "cansado",
    "entrenamiento", "siguiente", "londres", "fallo", "error", "poquito", "meses", "graficas", "post-entrenamiento", "postentrenamiento", "premios", "asistente", "servirlo", "ochocientos", "800", "ochenta", "80",
    "millones", "loco", "programar", "adivinar", "mejor", "sabias", "sigueme"].map(norm),
);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 16 || cur.length >= 3)) {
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
    <Abs style={{ top: 330, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, opacity: o }}>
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
              textShadow: said ? "0 0 30px rgba(255,180,90,0.45), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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

// ---------- momentos clave ----------
const T = {
  nadie: A("nadie"),
  linea: A("línea|linea"),
  entonces: A("entonces"),
  seis: A("seis|6"),
  uno: A("primero|uno|1"),
  libros: A("libros"),
  limpian: A("limpian"),
  basura: A("basura"),
  dos: A("segundo|dos|2"),
  corta: A("corta"),
  increible: A("increíblemente|increiblemente"),
  cuatro: A("cuatro|4"),
  numeros: A("números|numeros"),
  tres: A("tres|3"),
  capas: A("capas"),
  atencion: A("atención|atencion"),
  en: A("perro") - 0.6,
  une: A("une"),
  cuatro2: A("cuatro|4", 1),
  adivinar: A("adivinar"),
  capital: A("capital"),
  londres: A("londres"),
  fallo: A("fallo"),
  mide: A("mide"),
  corrige: A("corrige"),
  meses: A("meses"),
  miles: A("miles"),
  cinco: A("quinto|cinco|5"),
  ejemplos: A("ejemplos"),
  premios: A("premios"),
  asistente: A("asistente"),
  seis2: A("último|ultimo"),
  ochocientos: A("ochocientos|800"),
  ochenta: A("ochenta|80"),
  reparte: A("reparte"),
  millones: A("millones"),
  loco: A("loco"),
  nadie2: A("nadie", 1),
  solo: A("solo", -1),
  mejor: A("mejor"),
  sabias: A("sabías|sabias"),
  sigueme: A("sígueme|sigueme"),
};
const STEPS = [T.uno, T.dos, T.tres, T.cuatro2, T.cinco, T.seis2];

// ---------- iconos de los 6 pasos ----------
const Icon: React.FC<{ k: number; size: number; color?: string }> = ({ k, size, color = CREAM }) => {
  const st = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {k === 0 ? (
        <g {...st}>
          <ellipse cx={50} cy={24} rx={30} ry={11} />
          <path d="M20 24 v52 a30 11 0 0 0 60 0 v-52 M20 50 a30 11 0 0 0 60 0" />
        </g>
      ) : k === 1 ? (
        <g {...st}>
          <rect x={10} y={34} width={22} height={32} rx={5} />
          <rect x={39} y={34} width={22} height={32} rx={5} />
          <rect x={68} y={34} width={22} height={32} rx={5} />
        </g>
      ) : k === 2 ? (
        <g {...st}>
          <path d="M50 14 L88 32 L50 50 L12 32 Z" />
          <path d="M12 50 L50 68 L88 50 M12 68 L50 86 L88 68" />
        </g>
      ) : k === 3 ? (
        <g {...st}>
          <circle cx={50} cy={50} r={36} />
          <circle cx={50} cy={50} r={20} />
          <circle cx={50} cy={50} r={4} fill={color} />
        </g>
      ) : k === 4 ? (
        <path d="M50 12 L61 38 L89 40 L67 58 L74 86 L50 71 L26 86 L33 58 L11 40 L39 38 Z" {...st} />
      ) : (
        <g {...st}>
          <rect x={14} y={16} width={72} height={26} rx={6} />
          <rect x={14} y={58} width={72} height={26} rx={6} />
          <circle cx={30} cy={29} r={2} fill={color} />
          <circle cx={30} cy={71} r={2} fill={color} />
        </g>
      )}
    </svg>
  );
};

// barra de los 6 pasos (arriba, debajo de la zona de Instagram)
const Steps: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const show = ease(t, T.seis + 0.2, 0.4) * (1 - ease(t, T.loco - 0.3, 0.4));
  if (show <= 0) return null;
  const cur = STEPS.filter((s) => t >= s - 0.1).length - 1;
  return (
    <Abs style={{ top: 252, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 10, opacity: show }}>
      {STEPS.map((s, i) => {
        const on = i <= cur;
        const now = i === cur;
        const p = sp(s - 0.1, 200, 12);
        return (
          <React.Fragment key={i}>
            {i ? <div style={{ width: 34, height: 4, borderRadius: 2, background: i <= cur ? K.teal : "rgba(255,248,236,0.25)" }} /> : null}
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 27,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: on ? (now ? K.teal : "rgba(20,211,214,0.35)") : "rgba(255,248,236,0.12)",
                boxShadow: now ? `0 0 26px ${K.teal}` : "none",
                transform: `scale(${now ? 1 + 0.25 * Math.max(0, 1 - Math.abs(1 - p)) + 0.05 : 1})`,
              }}
            >
              <Icon k={i} size={32} color={now ? "#0b2a33" : CREAM} />
            </div>
          </React.Fragment>
        );
      })}
    </Abs>
  );
};

// ---------- pila de capas en 3D (CSS 3D): el modelo ----------
// lit(capa, i, j) en 0..1: cuánto brilla cada neurona. build: cuántas capas hay (0..1). spread: separa las capas en gráficas.
const Stack3D: React.FC<{ x: number; y: number; size?: number; n?: number; gap?: number; lit?: (l: number, i: number, j: number) => number; build?: number; spread?: number; tint?: (l: number) => string; spin?: number }> = ({
  x, y, size = 360, n = 9, gap = 34, lit = () => 0.15, build = 1, spread = 0, tint, spin = 0,
}) => {
  const { t } = useT();
  const G = 6;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, perspective: 2200 }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(60deg) rotateZ(${-40 + spin + Math.sin(t * 0.4) * 4}deg)` }}>
        {Array.from({ length: n }).map((_, l) => {
          const b = clamp01(build * n - l);
          if (b <= 0) return null;
          const z = (l - (n - 1) / 2) * gap * (1 + spread * 0.9) + (1 - b) * 120;
          const dx = spread * (l - (n - 1) / 2) * 60;
          const col = tint ? tint(l) : LAYER;
          return (
            <div
              key={l}
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate3d(${dx}px, ${-dx}px, ${z}px)`,
                opacity: b,
                borderRadius: 18,
                background: `linear-gradient(135deg, ${col}30, ${col}12)`,
                border: `3px solid ${col}cc`,
                boxShadow: `0 0 30px ${col}55`,
                display: "grid",
                gridTemplateColumns: `repeat(${G}, 1fr)`,
                gap: 10,
                padding: 22,
                boxSizing: "border-box",
              }}
            >
              {Array.from({ length: G * G }).map((_, k) => {
                const v = clamp01(lit(l, Math.floor(k / G), k % G));
                return (
                  <div
                    key={k}
                    style={{ borderRadius: 6, background: v > 0.5 ? `rgba(160,230,255,${0.4 + 0.6 * v})` : `rgba(70,120,255,${0.25 + v})`, boxShadow: v > 0.5 ? `0 0 ${16 * v}px #9fe8ff` : "none" }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.7 + 0.3 * p})` }}>{children}</Abs>;
};
const Chip: React.FC<{ children: React.ReactNode; color?: string; size?: number; glow?: number; style?: React.CSSProperties }> = ({ children, color = LAYER, size = 40, glow = 0, style }) => (
  <div
    style={{
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: size,
      color: CREAM,
      padding: `${size * 0.2}px ${size * 0.4}px`,
      borderRadius: size * 0.3,
      background: `${color}33`,
      border: `3px solid ${color}`,
      boxShadow: `0 0 ${10 + glow * 40}px ${color}${glow ? "aa" : "44"}`,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);
const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = K.red }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(30,5,15,0.55)", textShadow: `0 0 20px ${color}88` }}>{children}</div>
    </Abs>
  );
};

// ---------- escenas (zona de la ilustración: y≈430–1080) ----------

// 1. Gancho: ChatGPT escribiendo código solo... y nadie lo programó
const CODE = ["def ordenar(lista):", "    if len(lista) < 2:", "        return lista", "    p = lista[0]", "    menores = [x for x in lista", "               if x < p]", "    ..."];
const S1: React.FC = () => {
  const { t } = useT();
  const shown = Math.floor(t * 30);
  let left = shown;
  return (
    <AbsoluteFill>
      <Pop at={0.05} style={{ left: 100, top: 470 }}>
        <Window title="chatgpt.py" w={880} h={520}>
          <div style={{ fontFamily: MONO, fontSize: 34, lineHeight: 1.55, color: "#cfe3ff" }}>
            {CODE.map((l, i) => {
              const s = l.slice(0, Math.max(0, left));
              left -= l.length;
              return (
                <div key={i} style={{ whiteSpace: "pre", minHeight: 52 }}>
                  <span style={{ color: i === 0 ? K.teal : undefined }}>{s}</span>
                </div>
              );
            })}
          </div>
        </Window>
      </Pop>
      <Stamp at={T.linea - 0.15} x={540} y={760}>0 LÍNEAS</Stamp>
    </AbsoluteFill>
  );
};

// 2. ¿Cómo lo hace? La pila de capas aparece y salen los 6 pasos
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.entonces, 150, 12);
  const six = ease(t, T.seis - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <Stack3D x={540} y={720} build={ease(t, T.entonces - 0.2, 1.2)} lit={(l, i, j) => 0.5 + 0.5 * Math.sin(t * 3 + l * 0.7 + i + j * 0.5)} />
      <Abs style={{ left: 540 - 80, top: 430, width: 160, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: K.amber, opacity: clamp01(q * 2) * (1 - six), transform: `scale(${0.6 + 0.4 * q})`, textShadow: `0 0 40px ${K.amber}` }}>?</Abs>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
        const p = sp(T.seis + k * 0.08, 200, 13);
        return (
          <Abs key={k} style={{ left: 540 + Math.cos(a) * 360 * p - 60, top: 730 + Math.sin(a) * 300 * p - 60, width: 120, height: 120, borderRadius: 60, background: "rgba(20,211,214,0.25)", border: `4px solid ${K.teal}`, boxShadow: `0 0 30px ${K.teal}88`, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01(p * 2), transform: `scale(${p})` }}>
            <Icon k={k} size={70} />
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// 3. Datos: tarjetas (libro, web, código, foro) caen al almacén; con "limpian", duplicados y basura salen en rojo
const CardIcon: React.FC<{ k: number }> = ({ k }) => {
  const st = { fill: "none", stroke: "#2b2236", strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={64} height={64} viewBox="0 0 100 100">
      {k === 0 ? <path d="M15 20 q20 -8 35 4 q15 -12 35 -4 v62 q-20 -8 -35 4 q-15 -12 -35 -4 z M50 24 v62" {...st} /> : null}
      {k === 1 ? (
        <g {...st}>
          <circle cx={50} cy={50} r={35} />
          <path d="M15 50 h70 M50 15 q-22 35 0 70 q22 -35 0 -70" />
        </g>
      ) : null}
      {k === 2 ? <path d="M35 28 L14 50 L35 72 M65 28 L86 50 L65 72 M56 20 L44 80" {...st} /> : null}
      {k === 3 ? <path d="M14 22 h72 v44 h-40 l-18 16 v-16 h-14 z" {...st} /> : null}
    </svg>
  );
};
const CARDS = Array.from({ length: 40 }).map((_, i) => ({ k: i % 4, x: 140 + rnd(i * 5 + 1) * 800, bad: i % 3 === 2, rot: (rnd(i * 9) - 0.5) * 30 }));
const S3: React.FC = () => {
  const { t } = useT();
  const t0 = T.uno + 0.3;
  const clean = T.limpian;
  const dbY = 960;
  return (
    <AbsoluteFill>
      {/* almacén */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="db" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2f4fb8" />
            <stop offset="0.5" stopColor="#6c9cff" />
            <stop offset="1" stopColor="#2a3f96" />
          </linearGradient>
        </defs>
        <path d={`M370 ${dbY} v110 a170 40 0 0 0 340 0 v-110`} fill="url(#db)" stroke="#16224d" strokeWidth={6} />
        <ellipse cx={540} cy={dbY} rx={170} ry={40} fill="#9fc0ff" stroke="#16224d" strokeWidth={6} />
        <ellipse cx={540} cy={dbY} rx={140} ry={28} fill="#0f1a44" opacity={0.7} />
      </svg>
      {CARDS.map((c, i) => {
        const st = t0 + i * Math.max(0.12, (T.dos - t0 - 1.1) / CARDS.length);
        if (t < st) return null;
        const p = clamp01((t - st) / 0.9);
        const isOut = c.bad && st + 0.5 > clean;
        const kick = isOut ? ease(t, Math.max(st + 0.45, clean), 0.5) : 0;
        if (p >= 1 && !isOut) return null;
        const yy = 440 + p * (dbY - 470) - kick * 140;
        const xx = c.x + (540 - c.x) * p * (isOut ? Math.min(1, 0.5 / Math.max(p, 0.01)) : 1) + kick * (c.x < 540 ? -700 : 700);
        const sc = 1 - (isOut ? 0 : p * 0.6);
        const red = isOut && t > Math.max(st + 0.4, clean - 0.05);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: xx - 60,
              top: yy - 70,
              width: 120,
              height: 140,
              borderRadius: 16,
              background: red ? "#ffd9dc" : CREAM,
              border: `5px solid ${red ? K.red : "#2b2236"}`,
              boxShadow: red ? `0 0 30px ${K.red}` : "0 14px 30px rgba(20,5,30,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${c.rot + kick * 90}deg) scale(${sc})`,
              opacity: 1 - kick,
            }}
          >
            {red ? (
              <svg width={80} height={80} viewBox="0 0 100 100">
                <path d="M20 20 L80 80 M80 20 L20 80" stroke={K.red} strokeWidth={14} strokeLinecap="round" />
              </svg>
            ) : (
              <CardIcon k={c.k} />
            )}
          </div>
        );
      })}
      <Abs style={{ left: 540 - 120, width: 240, top: dbY + 150, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: CREAM, opacity: ease(t, T.libros, 0.4), textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
        15 BILLONES
      </Abs>
      <Burst at={T.basura} x={540} y={dbY} color={K.red} r={260} />
    </AbsoluteFill>
  );
};

// 4. Tokens: "Increíblemente" se parte en 4 trozos y cada uno se vuelve números
const PIECES = [
  { s: "In", id: 637, c: "#FF8A65" },
  { s: "cre", id: 894, c: "#FFD54F" },
  { s: "íble", id: 88917, c: "#4FC3F7" },
  { s: "mente", id: 4186, c: "#BA68C8" },
];
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const split = sp(T.cuatro, 160, 12);
  const nums = T.numeros;
  const w0 = sp(T.dos + 0.3, 160, 13);
  const widths = [110, 150, 190, 230];
  const total = widths.reduce((a, b) => a + b, 0);
  let acc = 0;
  return (
    <AbsoluteFill>
      {/* palabra entera, después en trozos */}
      {PIECES.map((p, i) => {
        const x0 = 540 - total / 2 + acc;
        acc += widths[i];
        const gapx = (i - 1.5) * 44 * split;
        const tok = t > T.cuatro - 0.1;
        const drop = ease(t, nums + i * 0.12, 0.5);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x0 + gapx,
                top: 560,
                width: widths[i],
                height: 130,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 70,
                color: CREAM,
                borderRadius: 18,
                background: tok ? `${p.c}44` : "transparent",
                border: tok ? `4px solid ${p.c}` : "4px solid transparent",
                boxShadow: tok ? `0 0 26px ${p.c}88` : "none",
                opacity: clamp01(w0 * 2),
                transform: `translateY(${(1 - w0) * 40}px)`,
                textShadow: "0 4px 18px rgba(0,0,0,0.5)",
              }}
            >
              {p.s}
            </div>
            {drop > 0 ? (
              <div style={{ position: "absolute", left: x0 + gapx + widths[i] / 2 - 70, top: 720, width: 140, opacity: drop, transform: `translateY(${(1 - drop) * -60}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: p.c }}>{p.id}</div>
                {Array.from({ length: 6 }).map((_, k) => {
                  const v = rnd(i * 17 + k);
                  return <div key={k} style={{ width: 30 + 100 * v * clamp01((t - nums - i * 0.12 - k * 0.06) * 3), height: 16, borderRadius: 8, background: p.c, opacity: 0.4 + 0.6 * v }} />;
                })}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      <Sparks at={T.cuatro} x={540} y={625} color={K.amber} n={14} dist={330} />
      <Abs style={{ left: 0, right: 0, top: 470, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, color: K.amber, opacity: ease(t, T.cuatro + 0.1, 0.3) * (1 - ease(t, nums, 0.3)), textShadow: `0 0 30px ${K.amber}88` }}>4</Abs>
    </AbsoluteFill>
  );
};

// 5. Transformer: capas y capas; la atención une "cansado" con "perro"
const SENT = [["el", "perro", "no", "cruzó"], ["la", "calle", "porque"], ["estaba", "cansado"]];
const WEIGHT: Record<string, number> = { perro: 1, cruzó: 0.18, calle: 0.25, estaba: 0.15, el: 0.06, no: 0.08, la: 0.05, porque: 0.1 };
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const build = ease(t, T.capas - 0.2, 1.4);
  const att = t > T.atencion;
  const sent = ease(t, T.en, 0.4);
  const link = ease(t, T.une, 0.6);
  // posiciones de las fichas
  const pos: Record<string, [number, number]> = {};
  const rows = SENT.map((r, ri) => {
    const ws = r.map((w) => 44 + w.length * 25);
    const tot = ws.reduce((a, b) => a + b, 0) + (r.length - 1) * 18;
    let x = 540 - tot / 2;
    return r.map((w, k) => {
      const cx = x + ws[k] / 2;
      pos[w] = [cx, 540 + ri * 100];
      x += ws[k] + 18;
      return { w, x: cx - ws[k] / 2, wd: ws[k], y: 540 + ri * 100 };
    });
  });
  const [cx, cy] = pos.cansado;
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - sent * 0.8, filter: sent > 0.01 ? `blur(${sent * 8}px)` : undefined, transform: `translateY(${sent * 120}px) scale(${1 - sent * 0.2})`, transformOrigin: "540px 760px" }}>
        <Stack3D
          x={540}
          y={760}
          n={10}
          build={build}
          lit={(l, i, j) => (att ? Math.max(0.1, Math.sin(t * 5 - l * 0.8 + (i + j) * 0.4)) : 0.12)}
        />
      </Abs>
      {sent > 0 ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {Object.keys(WEIGHT).map((w) => {
              const [x, y] = pos[w];
              const wt = WEIGHT[w];
              const d = `M ${cx} ${cy + 36} C ${cx} ${cy + 260}, ${x} ${y + 300 - (y - 540) * 0.6}, ${x} ${y + 36}`;
              return <path key={w} d={d} fill="none" stroke={w === "perro" ? K.amber : LAYER} strokeWidth={2 + wt * 14} opacity={link * (0.25 + 0.75 * wt)} strokeDasharray="2000" strokeDashoffset={2000 * (1 - link)} strokeLinecap="round" style={{ filter: w === "perro" ? `drop-shadow(0 0 12px ${K.amber})` : undefined }} />;
            })}
          </svg>
          {rows.flat().map((c, i) => {
            const p = sp(T.en + i * 0.06, 200, 14);
            const hot = (c.w === "perro" || c.w === "cansado") && link > 0.3;
            return (
              <Abs key={i} style={{ left: c.x, top: c.y - 38, width: c.wd, opacity: clamp01(p * 2), transform: `scale(${0.6 + 0.4 * p})` }}>
                <Chip size={34} color={hot ? K.amber : LAYER} glow={hot ? 1 : 0} style={{ textAlign: "center", padding: "8px 0" }}>
                  {c.w}
                </Chip>
              </Abs>
            );
          })}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 6. Entrenamiento: adivinar la siguiente palabra. "Japón es…" → ¿Londres? Fallo.
const GUESS = [
  ["Londres", 0.62],
  ["París", 0.25],
  ["Tokio", 0.08],
] as const;
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.capital - 0.2, 170, 14);
  const g = ease(t, T.londres - 0.1, 0.4);
  const bad = t > T.fallo - 0.05;
  const shake = bad ? Math.sin((t - T.fallo) * 60) * 14 * (1 - ease(t, T.fallo, 0.4)) : 0;
  return (
    <AbsoluteFill>
      <Stack3D x={540} y={980} size={260} n={7} gap={26} lit={(l, i, j) => 0.3 + 0.7 * Math.max(0, Math.sin(t * 6 - l + i * 0.6 + j))} />
      <Abs style={{ left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", gap: 12, opacity: clamp01(q * 2), transform: `translateX(${shake}px)` }}>
        {["Japón", "es"].map((w, i) => (
          <Chip key={i} size={42}>
            {w}
          </Chip>
        ))}
        <Chip size={42} color={bad ? K.red : K.amber} glow={g} style={{ minWidth: 220, textAlign: "center" }}>
          {g > 0.05 ? "Londres" : "___"}
        </Chip>
      </Abs>
      {/* qué cree que viene después */}
      <Abs style={{ left: 190, top: 600, width: 700, opacity: g }}>
        {GUESS.map(([w, v], i) => (
          <div key={w} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
            <div style={{ width: 170, textAlign: "right", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: CREAM }}>{w}</div>
            <div style={{ height: 34, borderRadius: 17, width: 480 * v * ease(t, T.londres + i * 0.08, 0.5), background: i === 0 ? (bad ? K.red : K.amber) : LAYER, boxShadow: `0 0 18px ${i === 0 ? K.amber : LAYER}66` }} />
          </div>
        ))}
      </Abs>
      {bad ? (
        <Pop at={T.fallo - 0.05} style={{ left: 820, top: 440 }}>
          <svg width={150} height={150} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={44} fill={K.red} stroke="#3a0b14" strokeWidth={5} />
            <path d="M30 30 L70 70 M70 30 L30 70" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
          </svg>
        </Pop>
      ) : null}
    </AbsoluteFill>
  );
};

// 7. Se mide el error y se corrige un poquito (bolita que baja por el valle), durante meses en miles de gráficas
const S7: React.FC = () => {
  const { t } = useT();
  const gpus = ease(t, T.meses - 0.2, 0.5);
  // bolita: baja a saltitos desde "corrige"
  const steps = clamp01((t - T.corrige) / 2.2);
  const u = 0.08 + 0.42 * (Math.floor(steps * 6) / 6 + ease((steps * 6) % 1, 0, 0.4) / 6);
  const curve = (x: number) => 0.5 + 1.6 * (x - 0.5) * (x - 0.5) + 0.04 * Math.sin(x * 22);
  const W = 820;
  const H = 360;
  const X0 = 130;
  const Y0 = 440;
  const pts = Array.from({ length: 81 }).map((_, i) => {
    const x = i / 80;
    return `${X0 + x * W},${Y0 + H - (curve(x) - 0.45) * H * 1.6}`;
  });
  const bx = X0 + u * W;
  const by = Y0 + H - (curve(u) - 0.45) * H * 1.6 - 26;
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - gpus, transform: `translateY(${-gpus * 60}px)` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="valley" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={LAYER} stopOpacity="0.5" />
              <stop offset="1" stopColor={LAYER} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`${X0},${Y0 + H + 40} ${pts.join(" ")} ${X0 + W},${Y0 + H + 40}`} fill="url(#valley)" />
          <polyline points={pts.join(" ")} fill="none" stroke={LAYER} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${LAYER})` }} />
          <circle cx={bx} cy={by} r={26} fill={K.red} stroke="#fff" strokeWidth={6} style={{ filter: `drop-shadow(0 0 16px ${K.red})` }} />
        </svg>
        <Abs style={{ left: X0, top: Y0 + H + 60, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: CREAM, opacity: ease(t, T.mide, 0.3) }}>ERROR</Abs>
      </Abs>
      {gpus > 0 ? (
        <Abs style={{ left: 120, top: 470, width: 840, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 14, opacity: gpus }}>
          {Array.from({ length: 48 }).map((_, i) => {
            const p = clamp01((t - T.meses - i * 0.025) * 4);
            const on = 0.5 + 0.5 * Math.sin(t * 6 - (i % 8) * 0.6 - Math.floor(i / 8));
            return (
              <div key={i} style={{ height: 70, borderRadius: 10, background: "#1b2240", border: `3px solid ${LAYER}`, opacity: p, transform: `scale(${0.5 + 0.5 * p})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: `0 0 ${10 + on * 20}px ${LAYER}66` }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: `rgba(160,230,255,${0.3 + 0.7 * on})` }} />
                ))}
              </div>
            );
          })}
        </Abs>
      ) : null}
      {gpus > 0 ? <Abs style={{ left: 0, right: 0, top: 1010, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, color: K.amber, opacity: ease(t, T.miles, 0.3), textShadow: `0 0 30px ${K.amber}88` }}>× 16.000</Abs> : null}
    </AbsoluteFill>
  );
};

// 8. Post-entrenamiento: ejemplos de buenas respuestas y premios → asistente
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ex = sp(T.ejemplos - 0.1, 160, 14);
  const prize = sp(T.premios, 220, 11);
  const asis = ease(t, T.asistente - 0.1, 0.4);
  const line = (w: number, c: string, o = 1) => <div style={{ height: 22, width: w, borderRadius: 11, background: c, opacity: o, marginTop: 14 }} />;
  return (
    <AbsoluteFill>
      <Abs style={{ left: 120, top: 470, width: 840, opacity: clamp01(ex * 2), transform: `translateY(${(1 - ex) * 80}px)` }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ borderRadius: "36px 36px 8px 36px", background: "#3a4060", padding: "18px 30px", width: 360 }}>
            {line(300, "rgba(255,255,255,0.7)")}
            {line(200, "rgba(255,255,255,0.7)")}
            <div style={{ height: 14 }} />
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 26, alignItems: "flex-start", gap: 20 }}>
          <div style={{ borderRadius: "36px 36px 36px 8px", background: CREAM, padding: "18px 30px", width: 560, boxShadow: asis > 0 ? `0 0 ${50 * asis}px ${K.teal}` : "none", border: `4px solid ${asis > 0.5 ? K.teal : "transparent"}` }}>
            {line(500 * clamp01((t - T.ejemplos) * 1.5), "#5b5070")}
            {line(440 * clamp01((t - T.ejemplos - 0.3) * 1.5), "#5b5070")}
            {line(320 * clamp01((t - T.ejemplos - 0.6) * 1.5), "#5b5070")}
            <div style={{ height: 14 }} />
          </div>
          <svg width={110} height={110} viewBox="0 0 100 100" style={{ opacity: ease(t, T.ejemplos + 0.9, 0.3) }}>
            <circle cx={50} cy={50} r={44} fill={K.green} />
            <path d="M28 52 l15 15 l30 -32" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Abs>
      {t > T.premios ? (
        <Abs style={{ left: 540 - 110, top: 820, width: 220, height: 220, transform: `scale(${prize}) rotate(${(1 - prize) * -90}deg)` }}>
          <svg width={220} height={220} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 30px ${K.amber})` }}>
            <path d="M50 6 L62 36 L94 38 L69 58 L77 90 L50 72 L23 90 L31 58 L6 38 L38 36 Z" fill={K.amber} stroke="#5a3200" strokeWidth={3} />
            <text x={50} y={60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#5a3200">+1</text>
          </svg>
        </Abs>
      ) : null}
      <Sparks at={T.premios} x={540} y={930} color={K.amber} n={16} dist={340} />
    </AbsoluteFill>
  );
};

// 9. Servirlo: 800 GB contra 80 GB; se reparte entre muchas gráficas; millones de personas a la vez
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const big = sp(T.ochocientos - 0.1, 140, 15);
  const small = sp(T.ochenta - 0.1, 160, 14);
  const split = ease(t, T.reparte - 0.1, 0.8);
  const users = clamp01((t - T.millones + 0.2) / 1.5);
  const N = 10;
  return (
    <AbsoluteFill>
      {/* barras */}
      <Abs style={{ left: 90, top: 470, width: 900, opacity: 1 - split }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ height: 80, width: 680 * big, borderRadius: 18, background: `linear-gradient(90deg, ${K.amber}, #ff7a45)`, boxShadow: `0 0 30px ${K.amber}88` }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.amber, opacity: clamp01(big * 2), whiteSpace: "nowrap" }}>800 GB</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 40, opacity: clamp01(small * 2) }}>
          <div style={{ height: 80, width: 68 * small, borderRadius: 18, background: K.teal, boxShadow: `0 0 30px ${K.teal}88` }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.teal }}>80 GB</div>
        </div>
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 0, opacity: (1 - split) * clamp01(small * 2) }}>
        <svg width={1080} height={1100}>
          <rect x={390} y={880} width={300} height={170} rx={20} fill="#1b2240" stroke={K.teal} strokeWidth={6} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={420 + k * 66} y={920} width={46} height={90} rx={8} fill={K.teal} opacity={0.6} />
          ))}
          {/* no cabe: el bloque grande rebota encima */}
          <rect x={300 - Math.sin(t * 8) * 6} y={745} width={480} height={110} rx={20} fill={K.amber} opacity={0.85} />
        </svg>
      </Abs>
      {/* gráficas en fila, cada una con su trozo del modelo */}
      {split > 0 ? (
        <Abs style={{ left: 60, width: 960, top: 560, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, opacity: split }}>
          {Array.from({ length: N }).map((_, i) => {
            const on = 0.5 + 0.5 * Math.sin(t * 7 - i * 0.7);
            return (
              <div key={i} style={{ width: 170, height: 150, borderRadius: 18, background: "#1b2240", border: `4px solid ${K.teal}`, boxShadow: `0 0 ${12 + 24 * on * users}px ${K.teal}88`, padding: 14, boxSizing: "border-box", transform: `translateY(${(1 - split) * (i - 4.5) * 30}px)` }}>
                <div style={{ height: 50, borderRadius: 10, background: K.amber, opacity: 0.9, width: `${100}%` }} />
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  {[0, 1, 2].map((k) => (
                    <div key={k} style={{ flex: 1, height: 40, borderRadius: 6, background: `rgba(20,211,214,${0.3 + 0.7 * on})` }} />
                  ))}
                </div>
              </div>
            );
          })}
        </Abs>
      ) : null}
      {/* usuarios que llegan */}
      {users > 0
        ? Array.from({ length: 40 }).map((_, i) => {
            const side = i % 2 ? 1 : -1;
            const ph = (users * 1.6 + rnd(i) ) % 1;
            const x = 540 + side * (620 - ph * 420);
            const y = 520 + rnd(i * 3) * 420;
            return <div key={i} style={{ position: "absolute", left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 11, background: ["#ff8a65", "#4fc3f7", "#ffd54f", "#81c784", "#ba68c8"][i % 5], opacity: (1 - ph) * clamp01(users * 3), boxShadow: "0 0 10px rgba(255,255,255,0.5)" }} />;
          })
        : null}
    </AbsoluteFill>
  );
};

// 10. Lo más loco: nadie le enseñó a programar; solo a adivinar lo siguiente, un poquito mejor cada vez
const S10: React.FC = () => {
  const { t } = useT();
  const curve = ease(t, T.solo - 0.1, 0.4);
  const draw = clamp01((t - T.solo) / 2.4);
  const pts = Array.from({ length: 61 })
    .slice(0, Math.max(2, Math.floor(draw * 60) + 1))
    .map((_, i) => {
      const x = i / 60;
      const y = 0.1 + 0.85 * Math.exp(-x * 3.2) + 0.03 * Math.sin(i * 1.7) * (1 - x);
      return `${150 + x * 780},${520 + y * 400}`;
    });
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - curve }}>
        <Pop at={T.loco - 0.2} style={{ left: 140, top: 480 }}>
          <Window title="programar.py" w={800} h={420}>
            <div style={{ fontFamily: MONO, fontSize: 36, lineHeight: 1.6, color: "#cfe3ff", whiteSpace: "pre" }}>
              <div style={{ color: K.teal }}>def programar():</div>
              <div>    ???</div>
              <div style={{ color: K.teal }}>def explicar_fisica():</div>
              <div>    ???</div>
            </div>
          </Window>
        </Pop>
        <Stamp at={T.nadie2} x={540} y={700}>NADIE</Stamp>
      </Abs>
      {curve > 0 ? (
        <Abs style={{ inset: 0, opacity: curve }}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={150} y1={940} x2={950} y2={940} stroke="rgba(255,248,236,0.5)" strokeWidth={4} />
            <line x1={150} y1={500} x2={150} y2={940} stroke="rgba(255,248,236,0.5)" strokeWidth={4} />
            <polyline points={pts.join(" ")} fill="none" stroke={K.teal} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 14px ${K.teal})` }} />
          </svg>
          <Abs style={{ left: 170, top: 960, fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: CREAM }}>ERROR</Abs>
        </Abs>
      ) : null}
      <Sparks at={T.mejor} x={930} y={570} color={K.teal} n={12} dist={200} />
    </AbsoluteFill>
  );
};

// 11. Sígueme: perfil del canal con la mascota de avatar
const S11: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sabias - 0.1} tTap={T.sigueme + 0.9} top={560} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.entonces - 0.25 },
  { C: S3, from: T.uno - 0.3 },
  { C: S4, from: T.dos - 0.3 },
  { C: S5, from: T.tres - 0.3 },
  { C: S6, from: T.cuatro2 - 0.3 },
  { C: S7, from: T.mide - 0.4 },
  { C: S8, from: T.cinco - 0.3 },
  { C: S9, from: T.seis2 - 0.3 },
  { C: S10, from: T.loco - 0.6 },
  { C: S11, from: T.sabias - 0.3 },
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

export const LLMReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#120b2e" }}>
      <DuskBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <Steps />
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1675, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,25,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,200,140,${flash * 0.16})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/llm.wav")} />}
    </AbsoluteFill>
  );
};
