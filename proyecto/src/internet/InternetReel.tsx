// Vídeo: ¿Qué hay detrás de todo internet? (2026-10-29). Recreación del reel Dekr4F9s_qa ("Backend engineering 101"):
// un WhatsApp (burbuja verde) viaja por 10 paradas del backend, barra de 10 pasos arriba, presentador abajo (la mascota).
// Formato de LLMReel (mascota abajo, 1–3 palabras arriba), con fondo nocturno azul-turquesa con ciudad, rejilla y grano.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { LOGO } from "../internet_logos";
import timingJson from "../internet.timing.json";
import envJson from "../internet.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 0.9;

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const CREAM = "#FFF8EC";
const WA = "#25D366";
const NEON = "#38C8FF";
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- fondo: noche azul-turquesa con ciudad desenfocada, rejilla en perspectiva, bokeh y grano ----------
const BOKEH = Array.from({ length: 24 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 200 + rnd(i + 70) * 1600, r: 18 + rnd(i + 40) * 60, ph: rnd(i + 90) * 6 }));
const TOWERS = Array.from({ length: 11 }).map((_, i) => ({ x: -60 + i * 110 + rnd(i + 5) * 40, w: 90 + rnd(i + 9) * 70, h: 260 + rnd(i + 13) * 420 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

const NightBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #06142e 0%, #0b2850 32%, #123d6e 58%, #2f3478 82%, #6a3a72 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 560, top: 1380 - 560, width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(60,220,255,0.35) 0%, rgba(40,120,255,0.12) 38%, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 140, top: 150 + Math.cos(t * 0.3) * 100, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,124,255,0.16) 0%, transparent 60%)" }} />
      <div style={{ position: "absolute", inset: 0, filter: "blur(9px)", opacity: 0.55 }}>
        {TOWERS.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x + Math.sin(t * 0.1) * 8, top: 1480 - b.h, width: b.w, height: b.h + 500, background: "linear-gradient(180deg, #13305a, #0a1a36)" }}>
            {Array.from({ length: Math.floor(b.h / 60) * 2 }).map((_, k) => (
              <div key={k} style={{ position: "absolute", left: 14 + (k % 2) * (b.w / 2), top: 24 + Math.floor(k / 2) * 60, width: b.w / 2 - 28, height: 26, background: rnd(i * 31 + k) > 0.55 ? "#ffd08a" : rnd(i * 7 + k) > 0.5 ? "#5fe3ff" : "#1d3a66", opacity: 0.75 }} />
            ))}
          </div>
        ))}
      </div>
      {/* suelo con rejilla en perspectiva (como el reel original) */}
      <div style={{ position: "absolute", left: -600, right: -600, top: 1180, height: 900, perspective: 700 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "rotateX(62deg)",
            transformOrigin: "50% 0%",
            backgroundImage: `linear-gradient(rgba(56,200,255,0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(56,200,255,0.35) 2px, transparent 2px)`,
            backgroundSize: "90px 90px",
            backgroundPosition: `0px ${(t * 40) % 90}px`,
            maskImage: "linear-gradient(180deg, transparent, black 30%, black)",
            WebkitMaskImage: "linear-gradient(180deg, transparent, black 30%, black)",
          }}
        />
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
            background: i % 3 ? "radial-gradient(circle, rgba(120,220,255,0.3), transparent 70%)" : "radial-gradient(circle, rgba(255,214,150,0.3), transparent 70%)",
            opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + b.ph),
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const GESTS: [string, G, number?][] = [
  ["internet", "shrug"],
  ["whatsapp", "point"],
  ["imagina", "explain"],
  ["backend", "cheer"],
  ["1", "point"],
  ["java", "explain"],
  ["2", "point"],
  ["comprueba", "explain"],
  ["3", "point"],
  ["problema", "shrug"],
  ["4", "point"],
  ["rapido", "cheer"],
  ["5", "point", 1],
  ["desconectado", "shrug"],
  ["6", "point"],
  ["7", "point"],
  ["balanceador", "explain"],
  ["8", "point"],
  ["kubernetes", "explain"],
  ["9", "point"],
  ["cuidado", "shrug"],
  ["10", "point"],
  ["asi", "explain"],
  ["abrir", "cheer"],
  ["backend", "explain", 3],
  ["parada", "point"],
  ["sigueme", "wave"],
];
const GT = GESTS.map(([w, g, n]) => ({ at: A(w, n ?? 0, -1), g })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at);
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
      <div style={{ position: "absolute", left: 540 - 260, top: 1590, width: 520, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(5,10,30,0.6), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1640 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras, la clave en caja turquesa ----------
const KEY = new Set(
  ["internet", "whatsapp", "nadie", "servidor", "backend", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "api", "idioma", "mensajes", "base", "datos", "problema", "millones", "ahoga", "cache", "redis", "rapido", "viejos",
    "websockets", "instante", "desconectado", "notificacion", "esperando", "cola", "detras", "abasto", "varios", "balanceador", "contenedores", "docker", "kubernetes", "arquitectura", "monolito", "microservicios", "cuidado", "complejidad",
    "observabilidad", "metricas", "logs", "trazas", "piensa", "ojos", "codigo", "seguros", "fiables", "rapidos", "parada", "sigueme"].map(norm),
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
              textShadow: said ? "0 0 30px rgba(80,200,255,0.5), 0 4px 18px rgba(0,0,0,0.6)" : "none",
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
  whatsapp: A("whatsapp"),
  nadie: A("nadie"),
  imagina: A("imagina"),
  mandas: A("mandas", 1),
  mensaje2: A("mensaje", 1),
  llego: A("llego"),
  servidor: A("servidor."),
  saber: A("saber"),
  guardarlo: A("guardarlo"),
  encontrar: A("encontrar"),
  entregar: A("entregarselo"),
  backend: A("backend"),
  s1: A("1"),
  programa: A("programa"),
  java: A("java"),
  go: A("go"),
  python: A("python"),
  js: A("javascript"),
  s2: A("2"),
  idioma: A("idioma"),
  peticion: A("peticion"),
  destinatario: A("destinatario"),
  comprueba: A("comprueba"),
  procesa: A("procesa"),
  s3: A("3"),
  postgres: A("postgresql"),
  mysql: A("mysql"),
  mongo: A("mongodb"),
  guardan: A("guardan"),
  problema: A("problema"),
  millones: A("millones"),
  ahoga: A("ahoga"),
  s4: A("4"),
  redis: A("redis"),
  rapido: A("rapido"),
  truco: A("truco"),
  viejos: A("viejos"),
  s5: A("5", 1),
  conexion: A("conexion"),
  instante: A("instante"),
  sentidos: A("sentidos"),
  amigo: A("amigo"),
  desconectado: A("desconectado"),
  notificacion: A("notificacion"),
  esperando: A("esperando"),
  s6: A("6"),
  rabbit: A("rabbitmq"),
  kafka: A("kafka"),
  proceso: A("proceso"),
  s7: A("7"),
  crece: A("crece"),
  varios: A("varios"),
  balanceador: A("balanceador"),
  reparte: A("reparte"),
  reparte2: A("reparte", 1),
  s8: A("8"),
  docker: A("docker"),
  kube: A("kubernetes"),
  maquinas: A("maquinas"),
  s9: A("9"),
  monolito: A("monolito"),
  crece2: A("crece", 1),
  micro: A("microservicios"),
  login: A("login"),
  mensajes9: A("mensajes", 5),
  notif9: A("notificaciones"),
  pagos: A("pagos"),
  cuidado: A("cuidado"),
  complejidad: A("complejidad"),
  s10: A("10"),
  prometheus: A("prometheus"),
  grafana: A("grafana"),
  metricas: A("metricas"),
  logs: A("logs"),
  trazas: A("trazas"),
  asi: A("asi"),
  api2: A("api", 1),
  base2: A("base", 2),
  cache2: A("cache", 1),
  ws2: A("websockets", 1),
  colas: A("colas"),
  bal2: A("balanceador", 1),
  docker2: A("docker", 1),
  monit: A("monitorizacion"),
  abrir: A("abrir"),
  backendF: A("backend", -1),
  seguros: A("seguros"),
  fiables: A("fiables"),
  rapidos: A("rapidos"),
  parada: A("parada"),
  comentarios: A("comentarios"),
  sigueme: A("sigueme"),
};
const STEPS = [T.s1, T.s2, T.s3, T.s4, T.s5, T.s6, T.s7, T.s8, T.s9, T.s10];
const RECAP = [T.api2, T.base2, T.cache2, T.ws2, T.colas, T.bal2, T.docker2, T.monit];

// ---------- iconos de las 10 paradas ----------
const Icon: React.FC<{ k: number; size: number; color?: string }> = ({ k, size, color = CREAM }) => {
  const st = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g = [
    <g {...st}><rect x={22} y={12} width={56} height={76} rx={8} /><path d="M34 30 h32 M34 46 h32 M34 62 h32" /></g>,
    <g {...st}><path d="M34 28 L14 50 L34 72 M66 28 L86 50 L66 72" /></g>,
    <g {...st}><ellipse cx={50} cy={24} rx={30} ry={11} /><path d="M20 24 v52 a30 11 0 0 0 60 0 v-52 M20 50 a30 11 0 0 0 60 0" /></g>,
    <path d="M56 8 L22 56 H48 L42 92 L78 40 H52 Z" {...st} />,
    <g {...st}><path d="M14 36 H78 M64 22 L80 36 L64 50 M86 64 H22 M36 50 L20 64 L36 78" /></g>,
    <g {...st}><rect x={10} y={38} width={20} height={24} rx={4} /><rect x={40} y={38} width={20} height={24} rx={4} /><rect x={70} y={38} width={20} height={24} rx={4} /></g>,
    <g {...st}><circle cx={50} cy={20} r={9} /><path d="M50 29 V50 M50 50 L20 78 M50 50 V80 M50 50 L80 78" /></g>,
    <g {...st}><path d="M50 10 L86 28 V72 L50 90 L14 72 V28 Z M14 28 L50 46 L86 28 M50 46 V90" /></g>,
    <g {...st}><rect x={12} y={14} width={32} height={32} rx={6} /><rect x={56} y={14} width={32} height={32} rx={6} /><rect x={12} y={56} width={32} height={32} rx={6} /><rect x={56} y={56} width={32} height={32} rx={6} /></g>,
    <g {...st}><path d="M12 86 H88 M12 86 V14" /><path d="M22 70 L42 46 L58 58 L84 24" /></g>,
  ][k];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {g}
    </svg>
  );
};

const Steps: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const show = ease(t, T.s1 - 0.1, 0.4) * (1 - ease(t, T.asi - 0.3, 0.4));
  if (show <= 0) return null;
  const cur = STEPS.filter((s) => t >= s - 0.1).length - 1;
  return (
    <Abs style={{ top: 252, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 6, opacity: show }}>
      {STEPS.map((s, i) => {
        const on = i <= cur;
        const now = i === cur;
        const p = sp(s - 0.1, 200, 12);
        return (
          <React.Fragment key={i}>
            {i ? <div style={{ width: 18, height: 4, borderRadius: 2, background: i <= cur ? K.teal : "rgba(255,248,236,0.25)" }} /> : null}
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: 35,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: on ? (now ? K.teal : "rgba(20,211,214,0.35)") : "rgba(255,248,236,0.12)",
                boxShadow: now ? `0 0 26px ${K.teal}` : "none",
                transform: `scale(${now ? 1 + 0.25 * Math.max(0, 1 - Math.abs(1 - p)) + 0.05 : 0.78})`,
              }}
            >
              <Icon k={i} size={40} color={now ? "#0b2a33" : CREAM} />
            </div>
          </React.Fragment>
        );
      })}
    </Abs>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const sp = useSp();
  const { t } = useT();
  if (t < at - 0.05) return null;
  const p = sp(at, 170, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.6 + 0.4 * p})` }}>{children}</Abs>;
};

// logo real en una baldosa blanca (simple-icons)
const Logo: React.FC<{ id: keyof typeof LOGO; size?: number }> = ({ id, size = 120 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px rgba(0,10,30,0.5), 0 0 0 4px rgba(255,255,255,0.25)" }}>
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24">
      <path d={LOGO[id].d} fill={LOGO[id].hex} />
    </svg>
  </div>
);
const LogoAt: React.FC<{ at: number; id: keyof typeof LOGO; x: number; y: number; size?: number; rot?: number }> = ({ at, id, x, y, size = 120, rot = 0 }) => {
  const { t } = useT();
  return (
    <Pop at={at} style={{ left: x - size / 2, top: y - size / 2 + Math.sin(t * 2 + x) * 6, transform: `rotate(${rot}deg)` }}>
      <Logo id={id} size={size} />
    </Pop>
  );
};

// la burbuja verde de WhatsApp: el protagonista del vídeo
const Bubble: React.FC<{ x: number; y: number; s?: number; o?: number; text?: boolean }> = ({ x, y, s = 1, o = 1, text = true }) => (
  <div
    style={{
      position: "absolute",
      left: x - 150 * s,
      top: y - 46 * s,
      width: 300 * s,
      height: 92 * s,
      borderRadius: `${30 * s}px ${30 * s}px ${8 * s}px ${30 * s}px`,
      background: `linear-gradient(180deg, #4BE08A, ${WA})`,
      boxShadow: `0 0 ${40 * s}px ${WA}aa, 0 10px 30px rgba(0,30,10,0.5)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: 30 * s,
      color: "#06301a",
      opacity: o,
      whiteSpace: "nowrap",
    }}
  >
    {text ? "llego en 5 min" : null}
  </div>
);

// un mensaje que vuela de (x0,y0) a (x1,y1) entre ta y tb, con estela
const Fly: React.FC<{ ta: number; tb: number; x0: number; y0: number; x1: number; y1: number; s?: number; arc?: number; color?: string }> = ({ ta, tb, x0, y0, x1, y1, s = 0.5, arc = -120, color = WA }) => {
  const { t } = useT();
  if (t < ta || t > tb + 0.15) return null;
  const p = Easing.inOut(Easing.cubic)(clamp01((t - ta) / (tb - ta)));
  const pos = (q: number) => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + arc * Math.sin(Math.PI * q)];
  const [x, y] = pos(p);
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const [tx, ty] = pos(Math.max(0, p - i * 0.03));
        return <div key={i} style={{ position: "absolute", left: tx - 8, top: ty - 8, width: 16, height: 16, borderRadius: 8, background: color, opacity: (1 - i / 8) * 0.6, boxShadow: `0 0 14px ${color}` }} />;
      })}
      {color === WA ? <Bubble x={x} y={y} s={s} text={s > 0.45} /> : <div style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: color, boxShadow: `0 0 26px ${color}` }} />}
    </>
  );
};

// móvil dibujado
const Phone: React.FC<{ x: number; y: number; s?: number; off?: number; children?: React.ReactNode }> = ({ x, y, s = 1, off = 0, children }) => (
  <div style={{ position: "absolute", left: x - 110 * s, top: y - 200 * s, width: 220 * s, height: 400 * s, borderRadius: 40 * s, background: "#0d1222", border: `${8 * s}px solid #2b3550`, boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 40px ${NEON}33`, overflow: "hidden", filter: off ? `grayscale(${off})` : undefined }}>
    <div style={{ height: 40 * s, background: "#075E54", display: "flex", alignItems: "center", paddingLeft: 14 * s }}>
      <div style={{ width: 18 * s, height: 18 * s, borderRadius: 9 * s, background: "#cfe" }} />
    </div>
    <div style={{ position: "relative", height: 340 * s, background: "linear-gradient(180deg, #0f1a2c, #0a1120)" }}>{children}</div>
  </div>
);

// armario de servidor con luces
const Rack: React.FC<{ x: number; y: number; s?: number; color?: string; hot?: number; label?: string }> = ({ x, y, s = 1, color = NEON, hot = 0 }) => {
  const { t } = useT();
  const c = hot > 0.5 ? K.red : color;
  return (
    <div style={{ position: "absolute", left: x - 90 * s, top: y - 170 * s, width: 180 * s, height: 340 * s, borderRadius: 18 * s, background: "linear-gradient(180deg, #16223e, #0b1428)", border: `${4 * s}px solid ${c}`, boxShadow: `0 0 ${30 + 30 * hot}px ${c}99, 0 30px 60px rgba(0,0,0,0.5)`, padding: 16 * s, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 12 * s }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ height: 36 * s, borderRadius: 6 * s, background: "#1d2c4e", display: "flex", alignItems: "center", gap: 8 * s, paddingLeft: 10 * s }}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, background: Math.sin(t * (6 + hot * 14) + i * 1.3 + k * 2) > 0 ? c : "#2a3a5c", boxShadow: `0 0 8px ${c}` }} />
          ))}
        </div>
      ))}
    </div>
  );
};

// cilindro de base de datos
const Db: React.FC<{ x: number; y: number; s?: number; color?: string; glow?: number }> = ({ x, y, s = 1, color = NEON, glow = 0.5 }) => (
  <svg width={220 * s} height={240 * s} viewBox="0 0 220 240" style={{ position: "absolute", left: x - 110 * s, top: y - 120 * s, filter: `drop-shadow(0 0 ${10 + 30 * glow}px ${color})`, overflow: "visible" }}>
    {[0, 1, 2].map((k) => (
      <g key={k}>
        <path d={`M20 ${50 + k * 60} v50 a90 26 0 0 0 180 0 v-50`} fill="#10264a" stroke={color} strokeWidth={6} />
      </g>
    ))}
    <ellipse cx={110} cy={50} rx={90} ry={26} fill="#1d3f74" stroke={color} strokeWidth={6} />
  </svg>
);

const Stamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = K.red }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 260, 14);
  return (
    <Abs style={{ left: x - 300, width: 600, top: y - 60, display: "flex", justifyContent: "center", transform: `rotate(-9deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 3) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 30px", letterSpacing: 2, background: "rgba(10,5,25,0.6)", textShadow: `0 0 20px ${color}88` }}>{children}</div>
    </Abs>
  );
};
const Label: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, x, y, children, color = K.teal, size = 30 }) => {
  const { t } = useT();
  return (
    <Abs style={{ left: x - 200, width: 400, top: y, textAlign: "center", opacity: ease(t, at, 0.3) }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: 3, color: CREAM, padding: "6px 16px", borderRadius: 10, background: "rgba(5,15,35,0.6)", border: `2px solid ${color}` }}>{children}</span>
    </Abs>
  );
};
const Check: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = K.green }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={44} fill={color} />
    <path d="M28 52 l15 15 l30 -32" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- escenas (zona de la ilustración: y≈430–1150) ----------

// 1. Gancho: foto real de un centro de datos detrás de la pantalla del móvil
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ph = sp(0.0, 120, 14);
  const wa = sp(T.whatsapp - 0.1, 170, 13);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 90, top: 450, width: 900, height: 600, borderRadius: 36, overflow: "hidden", transform: `rotate(-3deg) scale(${0.85 + 0.15 * ph + t * 0.01})`, opacity: clamp01(ph * 2), boxShadow: `0 40px 100px rgba(0,0,0,0.6), 0 0 0 8px rgba(255,255,255,0.9), 0 0 80px ${NEON}66` }}>
        <Img src={staticFile("refs/internet/serverroom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + t * 0.03})` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 50%, rgba(5,20,50,0.55))" }} />
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 380, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: K.amber, opacity: ease(t, 0.3, 0.3) * (1 - ease(t, T.whatsapp - 0.3, 0.3)), textShadow: `0 0 60px ${K.amber}`, transform: `rotate(${Math.sin(t * 3) * 6}deg)` }}>?</Abs>
      {wa > 0.01 ? (
        <Abs style={{ inset: 0, opacity: clamp01(wa * 2) }}>
          <Phone x={540} y={790} s={1.05}>
            <Bubble x={115} y={260} s={0.6} />
          </Phone>
          <Abs style={{ left: 700, top: 520, transform: `scale(${wa})` }}>
            <Logo id="whatsapp" size={130} />
          </Abs>
          {/* el mensaje desaparece por un viaje invisible */}
          <Fly ta={T.nadie - 0.4} tb={T.nadie + 0.9} x0={600} y0={830} x1={980} y1={420} s={0.45} arc={-60} />
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 2. El viaje: móvil → servidor; el servidor sabe quién, guarda, busca y entrega. Eso es el backend.
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const send = sp(T.llego - 0.2, 160, 13);
  const icons = [
    { at: T.saber, d: "M50 22 a14 14 0 1 1 0.1 0 M24 84 q26 -40 52 0" },
    { at: T.guardarlo, d: "M22 26 a28 10 0 0 0 56 0 a28 10 0 0 0 -56 0 v48 a28 10 0 0 0 56 0 v-48" },
    { at: T.encontrar, d: "M44 18 a24 24 0 1 1 -0.1 0 M62 62 L84 84" },
    { at: T.entregar, d: "M18 52 l20 20 l44 -44" },
  ];
  return (
    <AbsoluteFill>
      <Phone x={230} y={800} s={0.95}>
        <Abs style={{ opacity: clamp01(send * 2) }}>
          <Bubble x={115} y={270} s={0.6} />
        </Abs>
      </Phone>
      <Rack x={820} y={760} s={1} hot={0} />
      <Fly ta={T.mensaje2} tb={T.servidor} x0={260} y0={860} x1={820} y1={620} s={0.5} arc={-200} />
      {icons.map((ic, i) => {
        const P = [[640, 470], [900, 470], [640, 990], [900, 990]][i];
        return (
          <Pop key={i} at={ic.at - 0.05} style={{ left: P[0] - 55, top: P[1] - 55 }}>
            <div style={{ width: 110, height: 110, borderRadius: 55, background: "rgba(20,211,214,0.2)", border: `4px solid ${K.teal}`, boxShadow: `0 0 26px ${K.teal}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={66} height={66} viewBox="0 0 100 100">
                <path d={ic.d} fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </Pop>
        );
      })}
      <Fly ta={T.entregar} tb={T.entregar + 0.6} x0={820} y0={760} x1={1150} y1={900} s={0.4} arc={-80} />
      <Burst at={T.backend} x={820} y={760} color={K.teal} r={300} />
      <Label at={T.backend} x={540} y={1090} size={40}>BACKEND</Label>
    </AbsoluteFill>
  );
};

// 3. Servidor: un programa en un ordenador, escrito en Java, Go, Python o JavaScript
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const app = sp(T.programa, 170, 13);
  return (
    <AbsoluteFill>
      <Rack x={540} y={800} s={1.25} />
      <Abs style={{ left: 540 - 70, top: 560, width: 140, height: 140, borderRadius: 70, background: `radial-gradient(circle, #fff, ${NEON} 40%, transparent 70%)`, opacity: app * (0.8 + 0.2 * Math.sin(t * 5)), transform: `scale(${app})` }} />
      <LogoAt at={T.java - 0.05} id="openjdk" x={210} y={560} rot={-8} />
      <LogoAt at={T.go - 0.05} id="go" x={870} y={560} rot={7} />
      <LogoAt at={T.python - 0.05} id="python" x={200} y={930} rot={6} />
      <LogoAt at={T.js - 0.05} id="javascript" x={880} y={930} rot={-6} />
    </AbsoluteFill>
  );
};

// 4. API: la puerta por la que habla el móvil; petición a /mensajes; el backend comprueba y procesa
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const req = sp(T.peticion - 0.1, 160, 14);
  const ok = t > T.comprueba + 0.4;
  return (
    <AbsoluteFill>
      <Phone x={180} y={860} s={0.8} />
      {/* puerta API */}
      <Abs style={{ left: 450, top: 560, width: 200, height: 460 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 36, height: 460, borderRadius: 10, background: "#14284d", border: `4px solid ${ok ? K.green : NEON}`, boxShadow: `0 0 30px ${ok ? K.green : NEON}` }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: 36, height: 460, borderRadius: 10, background: "#14284d", border: `4px solid ${ok ? K.green : NEON}`, boxShadow: `0 0 30px ${ok ? K.green : NEON}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: -10, height: 70, borderRadius: 12, background: "#14284d", border: `4px solid ${ok ? K.green : NEON}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM, letterSpacing: 3 }}>API</div>
        <div style={{ position: "absolute", left: 36, right: 36, top: 60, bottom: 0, background: `linear-gradient(180deg, ${ok ? K.green : NEON}44, transparent)`, opacity: 0.5 + 0.3 * Math.sin(t * 6) }} />
      </Abs>
      <Rack x={900} y={800} s={0.85} />
      {/* la petición */}
      <Abs style={{ left: 120, top: 450, width: 620, opacity: clamp01(req * 2) * (1 - ease(t, T.procesa + 0.3, 0.3)), transform: `translateY(${(1 - req) * 40}px)` }}>
        <div style={{ borderRadius: 22, background: "rgba(8,16,34,0.9)", border: `3px solid ${K.amber}`, padding: "18px 26px", fontFamily: MONO, fontSize: 32, color: CREAM, boxShadow: `0 0 30px ${K.amber}55` }}>
          <span style={{ background: K.amber, color: "#2a1800", fontWeight: 800, borderRadius: 8, padding: "2px 10px", marginRight: 14 }}>POST</span>/mensajes
          <div style={{ marginTop: 12, opacity: ease(t, T.destinatario, 0.3), color: "#9fd8ff" }}>{"{ para: Ana, texto: … }"}</div>
        </div>
      </Abs>
      <Fly ta={T.comprueba - 0.6} tb={T.comprueba + 0.3} x0={200} y0={800} x1={550} y1={790} s={0.45} arc={-40} />
      <Fly ta={T.procesa - 0.1} tb={T.procesa + 0.6} x0={550} y0={790} x1={900} y1={700} s={0.45} arc={-60} />
      {ok ? (
        <Pop at={T.comprueba + 0.4} style={{ left: 500, top: 450 + 40 }}>
          <Check size={100} />
        </Pop>
      ) : null}
    </AbsoluteFill>
  );
};

// 5. Base de datos: PostgreSQL, MySQL, MongoDB; luego millones de personas y se ahoga
const Crowd: React.FC<{ p: number; x: number; y: number; n?: number; spread?: number; target?: [number, number] }> = ({ p, x, y, n = 80, spread = 320, target }) => {
  const { t } = useT();
  if (p <= 0) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(i * 3.1) * Math.PI * 2;
        const r = Math.sqrt(rnd(i * 7.7)) * spread;
        const k = clamp01(p * 2.2 - rnd(i * 1.9));
        const bx = x + Math.cos(a) * r;
        const by = y + Math.sin(a) * r * 0.45;
        let px = bx + (1 - k) * (bx < 540 ? -700 : 700);
        let py = by;
        if (target) {
          const ph = (t * 1.6 + rnd(i * 5)) % 1;
          px = bx + (target[0] - bx) * ph * k;
          py = by + (target[1] - by) * ph * k;
        }
        return <div key={i} style={{ position: "absolute", left: px - 10, top: py - 10, width: 20, height: 20, borderRadius: 6, background: ["#4fa3ff", "#62d0ff", "#3d7bff", "#8fd6ff"][i % 4], opacity: k, boxShadow: "0 0 8px rgba(120,200,255,0.6)" }} />;
      })}
    </>
  );
};
const LoadBar: React.FC<{ v: number; x: number; y: number }> = ({ v, x, y }) => {
  const c = v > 0.8 ? K.red : v > 0.5 ? K.amber : K.green;
  return (
    <Abs style={{ left: x - 150, top: y, width: 300 }}>
      <div style={{ height: 22, borderRadius: 11, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", background: c, boxShadow: `0 0 18px ${c}` }} />
      </div>
      <div style={{ textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: c, marginTop: 8 }}>{Math.round(v * 100)}%</div>
    </Abs>
  );
};
const S5: React.FC = () => {
  const { t } = useT();
  const crowd = ease(t, T.millones - 0.2, 1.4);
  const load = clamp01(0.05 + 0.92 * ease(t, T.millones, 3.1));
  const hot = clamp01((load - 0.6) * 3);
  const shake = load > 0.85 ? Math.sin(t * 50) * 8 : 0;
  const zoom = ease(t, T.problema - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, transform: `translateX(${shake + zoom * 160}px) scale(${1 - zoom * 0.1})`, transformOrigin: "540px 800px" }}>
        <Db x={540} y={780} s={1.25} color={hot > 0.5 ? K.red : NEON} glow={0.5 + hot} />
        <Abs style={{ opacity: 1 - zoom }}>
          <LogoAt at={T.postgres - 0.05} id="postgresql" x={210} y={580} rot={-6} />
          <LogoAt at={T.mysql - 0.05} id="mysql" x={870} y={580} rot={6} />
          <LogoAt at={T.mongo - 0.05} id="mongodb" x={540} y={1010} size={110} />
        </Abs>
      </Abs>
      <Fly ta={T.guardan - 0.2} tb={T.guardan + 0.6} x0={-100} y0={600} x1={540} y1={700} s={0.45} arc={-100} />
      <Crowd p={crowd} x={200} y={820} n={90} spread={230} target={[540 + 160, 760]} />
      {t > T.millones ? <LoadBar v={load} x={700} y={1000} /> : null}
      <Burst at={T.ahoga} x={700} y={780} color={K.red} r={320} />
    </AbsoluteFill>
  );
};

// 6. Caché: cubo rojo de Redis delante, las peticiones rebotan en él (rápido). Ojo con los datos viejos.
const S6: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cube = sp(T.redis - 0.1, 160, 12);
  const fast = t > T.rapido - 0.2;
  const load = 0.97 - 0.75 * ease(t, T.redis + 0.3, 1.5);
  return (
    <AbsoluteFill>
      <Db x={850} y={760} s={0.95} color={load > 0.8 ? K.red : NEON} glow={0.5} />
      <LoadBar v={load} x={850} y={930} />
      <Crowd p={1} x={170} y={780} n={70} spread={200} target={[480, 760]} />
      <Abs style={{ left: 480 - 110, top: 760 - 110, width: 220, height: 220, transform: `scale(${cube}) rotate(${(1 - cube) * 40}deg)`, opacity: clamp01(cube * 2) }}>
        <div style={{ width: 220, height: 220, borderRadius: 34, background: "linear-gradient(135deg, #ff6b5a, #d62b20)", border: "6px solid #5a0a06", boxShadow: `0 0 ${fast ? 70 : 30}px #ff4438, 0 30px 60px rgba(0,0,0,0.5)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Logo id="redis" size={130} />
        </div>
      </Abs>
      {fast
        ? [0, 1, 2].map((k) => (
            <svg key={k} width={90} height={90} viewBox="0 0 100 100" style={{ position: "absolute", left: 480 - 45 + (k - 1) * 120, top: 560 - (k === 1 ? 30 : 0), opacity: 0.5 + 0.5 * Math.sin(t * 12 + k), filter: `drop-shadow(0 0 14px ${K.amber})` }}>
              <path d="M56 8 L22 56 H48 L42 92 L78 40 H52 Z" fill={K.amber} />
            </svg>
          ))
        : null}
      <Stamp at={T.viejos - 0.05} x={540} y={1020} color={K.amber}>
        ¿VIEJO?
      </Stamp>
    </AbsoluteFill>
  );
};

// 7. WebSockets: dos móviles con una conexión abierta y mensajes en los dos sentidos; luego el amigo se desconecta
const S7: React.FC = () => {
  const { t } = useT();
  const line = ease(t, T.conexion - 0.1, 0.8);
  const off = ease(t, T.desconectado, 0.4);
  const wait = t > T.esperando - 0.1;
  return (
    <AbsoluteFill>
      <Phone x={200} y={800} s={0.85} />
      <Phone x={880} y={800} s={0.85} off={off} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M290 700 C 420 520, 660 520, 790 700" fill="none" stroke={off > 0.5 ? "rgba(255,255,255,0.25)" : NEON} strokeWidth={10} strokeDasharray={off > 0.5 ? "20 22" : "2000"} strokeDashoffset={off > 0.5 ? 0 : 2000 * (1 - line)} strokeLinecap="round" style={{ filter: off > 0.5 ? undefined : `drop-shadow(0 0 14px ${NEON})` }} />
      </svg>
      {off < 0.5
        ? Array.from({ length: 3 }).map((_, k) => {
            const ph = ((t - T.conexion) * 0.7 + k / 3) % 1;
            if (t < T.instante - 0.5) return null;
            const fw = k % 2 === 0;
            const q = fw ? ph : 1 - ph;
            const x = 290 + 500 * q;
            const y = 700 - 4 * 135 * q * (1 - q);
            return <div key={k} style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: fw ? WA : "#e8f6ff", boxShadow: `0 0 26px ${fw ? WA : NEON}` }} />;
          })
        : null}
      {off > 0 ? (
        <Abs style={{ left: 800, top: 520, opacity: off }}>
          <svg width={160} height={160} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 18px ${K.amber})`, transform: `rotate(${Math.sin(t * 14) * 12 * ease(t, T.notificacion, 0.2)}deg)` }}>
            <path d="M50 14 c-16 0 -26 12 -26 28 v16 l-8 12 h68 l-8 -12 v-16 c0 -16 -10 -28 -26 -28 z M42 76 a8 8 0 0 0 16 0" fill={t > T.notificacion - 0.1 ? K.amber : "rgba(255,255,255,0.3)"} stroke="#3a2400" strokeWidth={4} />
          </svg>
        </Abs>
      ) : null}
      {wait ? (
        <Pop at={T.esperando - 0.1} style={{ left: 120, top: 470 }}>
          <svg width={160} height={160} viewBox="0 0 100 100" style={{ transform: `rotate(${(t * 90) % 360}deg)` }}>
            <path d="M26 12 h48 M26 88 h48 M30 12 c0 24 40 24 40 38 c0 14 -40 14 -40 38 M70 12 c0 24 -40 24 -40 38 c0 14 40 14 40 38" fill="none" stroke={K.red} strokeWidth={7} strokeLinecap="round" />
          </svg>
        </Pop>
      ) : null}
      {wait ? <Stamp at={T.esperando + 0.1} x={260} y={1060}>NO</Stamp> : null}
    </AbsoluteFill>
  );
};

// 8. Cola de mensajes: cinta transportadora hacia un trabajador que lo hace por detrás
const S8: React.FC = () => {
  const { t } = useT();
  const belt = ease(t, T.s6, 0.5);
  return (
    <AbsoluteFill>
      <Phone x={170} y={720} s={0.7}>
        <Abs style={{ left: 60, top: 140 }}>
          <Check size={90} />
        </Abs>
      </Phone>
      <Abs style={{ left: 200, top: 940, width: 600, height: 70, borderRadius: 35, background: "#152a50", border: `4px solid ${K.violet}`, boxShadow: `0 0 30px ${K.violet}88`, opacity: belt, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.15) 0 14px, transparent 14px 60px)`, backgroundPosition: `${(t * 120) % 60}px 0` }} />
      </Abs>
      {Array.from({ length: 6 }).map((_, i) => {
        const ph = ((t - T.s6) * 0.35 + i / 6) % 1;
        if (t < T.s6 + 0.3) return null;
        const x = 220 + ph * 560;
        return (
          <div key={i} style={{ position: "absolute", left: x - 45, top: 860, width: 90, height: 70, borderRadius: 12, background: CREAM, border: "4px solid #2b2236", opacity: Math.min(1, ph * 6, (1 - ph) * 6), boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }}>
            <svg width={82} height={62} viewBox="0 0 90 70">
              <path d="M8 10 L45 40 L82 10" fill="none" stroke="#2b2236" strokeWidth={5} />
            </svg>
          </div>
        );
      })}
      {/* trabajador: engranaje que gira */}
      <Abs style={{ left: 830, top: 830, opacity: belt }}>
        <svg width={170} height={170} viewBox="0 0 100 100" style={{ transform: `rotate(${t * 120}deg)`, filter: `drop-shadow(0 0 16px ${K.teal})` }}>
          <path d="M44 6 h12 l2 12 l9 4 l10 -7 l8 8 l-7 10 l4 9 l12 2 v12 l-12 2 l-4 9 l7 10 l-8 8 l-10 -7 l-9 4 l-2 12 h-12 l-2 -12 l-9 -4 l-10 7 l-8 -8 l7 -10 l-4 -9 l-12 -2 v-12 l12 -2 l4 -9 l-7 -10 l8 -8 l10 7 l9 -4 z" fill={K.teal} stroke="#0b2a33" strokeWidth={3} />
          <circle cx={50} cy={50} r={14} fill="#0b2a33" />
        </svg>
      </Abs>
      <Fly ta={T.proceso} tb={T.proceso + 0.8} x0={910} y0={900} x1={1150} y1={600} s={0.4} arc={-80} color={K.amber} />
      <LogoAt at={T.rabbit - 0.05} id="rabbitmq" x={380} y={560} rot={-6} />
      <LogoAt at={T.kafka - 0.05} id="apachekafka" x={700} y={560} rot={6} />
    </AbsoluteFill>
  );
};

// 9. Balanceador: un servidor no da abasto → varios, y el balanceador reparte
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const many = sp(T.varios - 0.1, 150, 14);
  const lb = sp(T.balanceador - 0.1, 170, 13);
  const before = 1 - clamp01(many * 1.5);
  return (
    <AbsoluteFill>
      <Crowd p={1} x={540} y={560} n={80} spread={330} target={lb > 0.3 ? [540, 720] : [540, 900]} />
      {before > 0 ? (
        <Abs style={{ inset: 0, opacity: before }}>
          <Rack x={540} y={900} s={0.8} hot={ease(t, T.crece, 0.8)} />
          <Stamp at={T.crece + 0.6} x={540} y={1000}>
            SATURADO
          </Stamp>
        </Abs>
      ) : null}
      {many > 0.01
        ? [0, 1, 2, 3].map((k) => (
            <Abs key={k} style={{ inset: 0, opacity: clamp01(many * 2), transform: `translateX(${(1 - many) * (540 - (180 + k * 240))}px)` }}>
              <Rack x={180 + k * 240} y={980} s={0.6} />
            </Abs>
          ))
        : null}
      {lb > 0.01 ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            {[0, 1, 2, 3].map((k) => {
              const d = `M540 760 C 540 830, ${180 + k * 240} 800, ${180 + k * 240} 880`;
              return <path key={k} d={d} fill="none" stroke={K.teal} strokeWidth={6} strokeDasharray="400" strokeDashoffset={400 * (1 - lb)} style={{ filter: `drop-shadow(0 0 8px ${K.teal})` }} />;
            })}
          </svg>
          <Abs style={{ left: 540 - 70, top: 720 - 70, width: 140, height: 140, borderRadius: 70, background: "radial-gradient(circle, #9ff6ff, #14D3D6 55%, #0b6b7a)", border: "5px solid #e9ffff", boxShadow: `0 0 50px ${K.teal}`, transform: `scale(${lb})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon k={6} size={86} color="#08323a" />
          </Abs>
          {[0, 1, 2, 3].map((k) => {
            const ph = ((t - T.reparte) * 1.1 + k * 0.27) % 1;
            if (t < T.reparte) return null;
            const x = 540 + (180 + k * 240 - 540) * ph;
            const y = 760 + 120 * ph;
            return <div key={k} style={{ position: "absolute", left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: "#8fd6ff", boxShadow: `0 0 16px ${NEON}` }} />;
          })}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. Contenedores: Docker empaqueta la app; Kubernetes reparte las cajas entre máquinas
const Box: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <div style={{ position: "absolute", left: x - 110 * s, top: y - 80 * s, width: 220 * s, height: 160 * s }}>
    <div style={{ position: "absolute", left: 0, top: 30 * s, width: 220 * s, height: 130 * s, borderRadius: 14 * s, background: "linear-gradient(180deg, #2f8bff, #1a5fd1)", border: `${5 * s}px solid #0a2f6e`, boxShadow: `0 0 30px #2496ED88, 0 20px 40px rgba(0,0,0,0.4)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={90 * s} height={90 * s} viewBox="0 0 24 24">
        <path d={LOGO.docker.d} fill="#fff" />
      </svg>
    </div>
    <div style={{ position: "absolute", left: 0, top: 0, width: 220 * s, height: 40 * s, borderRadius: 12 * s, background: "#5aa6ff", border: `${5 * s}px solid #0a2f6e`, transformOrigin: "0% 100%", transform: `rotate(${-open * 110}deg)` }} />
  </div>
);
const S10: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const close = ease(t, T.docker + 0.6, 0.5);
  const parts = ease(t, T.docker - 0.2, 0.4);
  const k8 = sp(T.kube - 0.1, 150, 14);
  const spread = ease(t, T.reparte2 + 0.1, 0.9);
  const PARTS = [
    { c: K.teal, x: -60, y: -40 },
    { c: K.amber, x: 50, y: -60 },
    { c: K.violet, x: 0, y: 30 },
  ];
  const boxes = [
    [300, 880],
    [540, 880],
    [780, 880],
  ];
  return (
    <AbsoluteFill>
      {/* app y sus piezas que entran en la caja */}
      {k8 < 0.3
        ? PARTS.map((p, i) => {
            const y0 = 560 + p.y;
            const fall = close;
            return <div key={i} style={{ position: "absolute", left: 540 + p.x * (1 - fall) - 40, top: y0 + (820 - y0) * fall - 40, width: 80, height: 80, borderRadius: 16, background: p.c, border: "4px solid #0b1430", opacity: parts * (1 - ease(t, T.docker + 1.1, 0.2)), transform: `rotate(${(1 - fall) * (i - 1) * 20}deg)` }} />;
          })
        : null}
      {/* una caja → tres cajas repartidas */}
      {[0, 1, 2].map((i) => {
        const [bx, by] = boxes[i];
        const x = 540 + (bx - 540) * spread;
        const y = 860 + (by - 860) * spread;
        if (i > 0 && spread <= 0) return null;
        return <Box key={i} x={x} y={y} s={i === 0 ? 1 - 0.3 * spread : 0.7} open={i === 0 ? 1 - close : 0} />;
      })}
      {/* máquinas */}
      {spread > 0
        ? boxes.map(([bx], i) => (
            <div key={i} style={{ position: "absolute", left: bx - 110, top: 980, width: 220, height: 60, borderRadius: 12, background: "#14223f", border: `4px solid ${NEON}`, boxShadow: `0 0 20px ${NEON}88`, opacity: spread }} />
          ))
        : null}
      {/* timón de Kubernetes */}
      <Abs style={{ left: 540 - 80, top: 470, transform: `scale(${k8}) rotate(${t * 60}deg)`, opacity: clamp01(k8 * 2) }}>
        <Logo id="kubernetes" size={160} />
      </Abs>
      {k8 > 0.3 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: spread }}>
          {boxes.map(([bx, by], i) => (
            <path key={i} d={`M540 630 L${bx} ${by - 60}`} stroke={K.blue} strokeWidth={5} strokeDasharray="12 10" />
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 11. Arquitectura: monolito → microservicios → red enredada (complejidad)
const MICRO = [
  { x: 260, y: 640, at: "login" as const },
  { x: 820, y: 640, at: "mensajes9" as const },
  { x: 260, y: 960, at: "notif9" as const },
  { x: 820, y: 960, at: "pagos" as const },
];
const S11: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const mono = sp(T.s9 + 0.2, 150, 14);
  const split = ease(t, T.micro - 0.2, 0.7);
  const tangle = ease(t, T.complejidad - 0.2, 0.6);
  return (
    <AbsoluteFill>
      {/* el monolito */}
      {split < 1 ? (
        <Abs style={{ left: 540 - 150, top: 560, width: 300, height: 480, transform: `scale(${mono * (1 - split * 0.4)})`, opacity: 1 - split }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "linear-gradient(180deg, #1d4f9a, #0f2a5c)", border: `5px solid ${NEON}`, boxShadow: `0 0 50px ${NEON}88`, display: "flex", flexDirection: "column", gap: 16, padding: 28, boxSizing: "border-box" }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ height: 42, borderRadius: 10, background: `rgba(140,220,255,${0.35 + 0.3 * Math.sin(t * 3 + i)})` }} />
            ))}
          </div>
        </Abs>
      ) : null}
      {/* conexiones entre microservicios */}
      {split > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: split }}>
          {[
            [0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2],
          ].map(([a, b], i) => {
            const A0 = MICRO[a];
            const B0 = MICRO[b];
            const w = Math.sin(t * 2 + i) * 80 * tangle;
            return <path key={i} d={`M${A0.x} ${A0.y} Q ${540 + w} ${800 - w}, ${B0.x} ${B0.y}`} fill="none" stroke={tangle > 0.5 && i % 2 ? K.red : K.teal} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-t * 60} opacity={0.4 + 0.6 * tangle} />;
          })}
        </svg>
      ) : null}
      {MICRO.map((m, i) => {
        const at = T[m.at];
        const p = sp(Math.max(T.micro, at - 0.1), 170, 13);
        if (split <= 0) return null;
        const x = 540 + (m.x - 540) * split;
        const y = 800 + (m.y - 800) * split;
        return (
          <Abs key={i} style={{ left: x - 90, top: y - 70, width: 180, height: 140, borderRadius: 22, background: "linear-gradient(180deg, #1d4f9a, #0f2a5c)", border: `5px solid ${t > at - 0.1 ? K.teal : NEON}`, boxShadow: `0 0 ${t > at - 0.1 ? 40 : 15}px ${K.teal}88`, transform: `scale(${0.7 + 0.3 * p})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={80} height={80} viewBox="0 0 100 100">
              {i === 0 ? <path d="M30 46 v-12 a20 20 0 0 1 40 0 v12 M24 46 h52 v40 h-52 z" fill="none" stroke={CREAM} strokeWidth={8} strokeLinejoin="round" /> : null}
              {i === 1 ? <path d="M14 22 h72 v44 h-40 l-18 16 v-16 h-14 z" fill="none" stroke={CREAM} strokeWidth={8} strokeLinejoin="round" /> : null}
              {i === 2 ? <path d="M50 14 c-16 0 -26 12 -26 28 v16 l-8 12 h68 l-8 -12 v-16 c0 -16 -10 -28 -26 -28 z M42 76 a8 8 0 0 0 16 0" fill="none" stroke={CREAM} strokeWidth={7} strokeLinejoin="round" /> : null}
              {i === 3 ? <path d="M12 28 h76 v48 h-76 z M12 42 h76 M24 62 h20" fill="none" stroke={CREAM} strokeWidth={8} strokeLinejoin="round" /> : null}
            </svg>
          </Abs>
        );
      })}
      <Stamp at={T.cuidado} x={540} y={760} color={K.amber}>
        ¡OJO!
      </Stamp>
    </AbsoluteFill>
  );
};

// 12. Observabilidad: panel con métricas, logs y trazas (Prometheus y Grafana)
const S12: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pan = sp(T.s10 + 0.3, 150, 15);
  const met = ease(t, T.metricas - 0.1, 1.2);
  const lg = t > T.logs - 0.1;
  const tr = ease(t, T.trazas - 0.1, 0.8);
  const pts = Array.from({ length: 41 })
    .slice(0, Math.max(2, Math.floor(met * 40) + 1))
    .map((_, i) => `${40 + i * 10},${150 - 60 * (0.5 + 0.35 * Math.sin(i * 0.6) + 0.15 * Math.sin(i * 1.7))}`);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 100, top: 520, width: 880, height: 520, borderRadius: 28, background: "rgba(8,16,34,0.92)", border: `3px solid ${NEON}66`, boxShadow: `0 40px 100px rgba(0,0,0,0.55), 0 0 60px ${NEON}33`, transform: `scale(${0.8 + 0.2 * pan})`, opacity: clamp01(pan * 2), padding: 28, boxSizing: "border-box" }}>
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ flex: 1, height: 220, borderRadius: 18, background: "#0e1c38", padding: 14, boxSizing: "border-box" }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: K.amber }}>{met > 0 ? `${Math.round(40 + 8 * Math.sin(t * 2))} ms` : ""}</div>
            <svg width={440} height={150} viewBox="0 0 460 160">
              <polyline points={pts.join(" ")} fill="none" stroke={K.amber} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${K.amber})` }} />
            </svg>
          </div>
          <div style={{ width: 300, height: 220, borderRadius: 18, background: "#0e1c38", padding: 16, boxSizing: "border-box", fontFamily: MONO, fontSize: 20, color: "#9fd8ff", lineHeight: 1.6, overflow: "hidden" }}>
            {lg
              ? Array.from({ length: Math.min(7, Math.floor((t - T.logs + 0.1) * 6)) }).map((_, i) => (
                  <div key={i} style={{ whiteSpace: "nowrap", color: i === 3 ? K.red : undefined }}>
                    {["INFO send ok", "INFO msg 2201", "INFO ws open", "WARN retry 1", "INFO push ok", "INFO msg 2202", "INFO ws close"][i]}
                  </div>
                ))
              : null}
          </div>
        </div>
        {/* trazas: barras que siguen la petición por cada servicio */}
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ height: 30, marginLeft: i * 120, width: (560 - i * 90) * clamp01(tr * 4 - i), borderRadius: 15, background: [K.teal, K.violet, K.blue, K.green][i], boxShadow: `0 0 14px ${[K.teal, K.violet, K.blue, K.green][i]}` }} />
          ))}
        </div>
      </Abs>
      <LogoAt at={T.prometheus - 0.05} id="prometheus" x={210} y={470} rot={-8} size={110} />
      <LogoAt at={T.grafana - 0.05} id="grafana" x={870} y={470} rot={8} size={110} />
    </AbsoluteFill>
  );
};

// 13. Resumen: el camino completo; el mensaje va encendiendo cada parada mientras se nombra
const PATH = [
  [200, 1040], [440, 1000], [700, 1030], [880, 900], [700, 790], [440, 820], [210, 720], [330, 560], [600, 540], [860, 560],
] as const;
const RECAP_ICON = [1, 2, 3, 4, 5, 6, 7, 9];
const S13: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const draw = ease(t, T.asi, 1.2);
  // índice de la parada actual según lo que se nombra
  const idx = RECAP.filter((r) => t >= r - 0.1).length;
  const nodes = RECAP_ICON.map((k, i) => ({ k, p: PATH[i + 1] }));
  const target = idx === 0 ? PATH[0] : nodes[idx - 1].p;
  const prev = idx <= 1 ? PATH[0] : nodes[idx - 2].p;
  const tm = idx === 0 ? 0 : clamp01((t - RECAP[idx - 1] + 0.1) / 0.35);
  const bx = prev[0] + (target[0] - prev[0]) * tm;
  const by = prev[1] + (target[1] - prev[1]) * tm;
  const blink = t > T.abrir - 0.1 && t < T.backendF - 0.2;
  const fade = ease(t, T.backendF - 0.2, 0.4);
  const d = PATH.slice(0, 9).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <AbsoluteFill>
      <Abs style={{ inset: 0, opacity: 1 - fade * 0.85, filter: fade > 0.01 ? `blur(${fade * 6}px)` : undefined }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={d} fill="none" stroke={NEON} strokeWidth={8} strokeDasharray="4000" strokeDashoffset={4000 * (1 - draw)} strokeLinejoin="round" opacity={0.6} style={{ filter: `drop-shadow(0 0 10px ${NEON})` }} />
        </svg>
        <Phone x={PATH[0][0]} y={PATH[0][1]} s={0.4} />
        {nodes.map(({ k, p }, i) => {
          const on = blink || i < idx;
          const q = sp(T.asi + 0.1 * i, 200, 14);
          return (
            <Abs key={i} style={{ left: p[0] - 55, top: p[1] - 55, width: 110, height: 110, borderRadius: 55, background: on ? K.teal : "rgba(20,40,80,0.85)", border: `4px solid ${on ? "#e9ffff" : NEON}`, boxShadow: on ? `0 0 ${blink ? 40 + 20 * Math.sin(t * 20) : 40}px ${K.teal}` : "none", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}>
              <Icon k={k} size={60} color={on ? "#08323a" : CREAM} />
            </Abs>
          );
        })}
        {idx > 0 && !blink ? <Bubble x={bx} y={by - 80} s={0.42} text={false} /> : null}
        {blink ? <Sparks at={T.abrir} x={540} y={800} color={WA} n={20} dist={500} /> : null}
      </Abs>
      {/* seguro, fiable y rápido */}
      {[
        { at: T.seguros, txt: "SEGURO", c: K.green },
        { at: T.fiables, txt: "FIABLE", c: K.teal },
        { at: T.rapidos, txt: "RÁPIDO", c: K.amber },
      ].map((b, i) => (
        <Pop key={i} at={b.at - 0.05} style={{ left: 540 - 200, width: 400, top: 560 + i * 150, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: CREAM, padding: "10px 34px", borderRadius: 20, background: `${b.c}33`, border: `5px solid ${b.c}`, boxShadow: `0 0 34px ${b.c}88`, letterSpacing: 3 }}>{b.txt}</div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
};

// 14. Pregunta + Sígueme: las 10 paradas numeradas y el perfil con la mascota de avatar
const S14: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const out = ease(t, T.sigueme - 0.3, 0.3);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 90, top: 520, width: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22, opacity: 1 - out }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const p = sp(T.parada + i * 0.05, 200, 13);
          return (
            <div key={i} style={{ width: 150, height: 150, borderRadius: 75, background: "rgba(20,211,214,0.18)", border: `4px solid ${K.teal}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: `0 0 20px ${K.teal}66` }}>
              <Icon k={i} size={60} />
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: CREAM }}>{i + 1}</div>
            </div>
          );
        })}
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%", opacity: t >= T.sigueme - 0.3 ? 1 : 0 }}>
        <FollowPhone tIn={T.sigueme - 0.25} tTap={T.sigueme + 0.95} top={560} />
      </Abs>
    </AbsoluteFill>
  );
};

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.imagina - 0.25 },
  { C: S3, from: T.s1 - 0.25 },
  { C: S4, from: T.s2 - 0.25 },
  { C: S5, from: T.s3 - 0.25 },
  { C: S6, from: T.s4 - 0.25 },
  { C: S7, from: T.s5 - 0.25 },
  { C: S8, from: T.s6 - 0.25 },
  { C: S9, from: T.s7 - 0.25 },
  { C: S10, from: T.s8 - 0.25 },
  { C: S11, from: T.s9 - 0.25 },
  { C: S12, from: T.s10 - 0.25 },
  { C: S13, from: T.asi - 0.25 },
  { C: S14, from: T.parada - 0.4 },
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

export const InternetReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#06142e" }}>
      <NightBg />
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(3,8,25,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(140,220,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/internet.wav")} />
    </AbsoluteFill>
  );
};
