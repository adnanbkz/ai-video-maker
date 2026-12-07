// Vídeo: "La RAM y el dinero que no existe" (2026-11-11). ~40 s, voz Gabriel Blanco, tono absurdo/sarcástico.
// Texto base de Adnan. Mundo visual: "planos" (lo que no existe se dibuja como plano azul a trazos) frente a lo real
// (fotos de la RAM, billetes, torres eléctricas). Ventanas limpias tipo escritorio moderno que se sustituyen cada 2-3 s,
// cadena de "cosas que no existen" que se va montando abajo, mascota que cambia de lado en cada bloque.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../ram.timing.json";
import envJson from "../ram.env.json";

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
  sueldo: A("sueldo"),
  enorme: A("enorme"),
  contratado: A("contratado"),
  estudios: A("estudios"),
  acabado: A("acabado"),
  encima: A("encima"),
  mundo: A("mundo"),
  exito: A("exito"),
  pues: A("pues"),
  literal: A("literalmente"),
  ram0: A("ram", 0),
  la: A("la", 1),
  cuatro: A("cuatro"),
  cara: A("cara"),
  porque: A("porque"),
  gran: A("gran"),
  comprada: A("comprada"),
  dinero: A("dinero"),
  existe0: A("existe", 0),
  para0: A("para", 0),
  gpus: A("gpus"),
  fabricado: A("fabricado"),
  para1: A("para", 1),
  centros: A("centros"),
  construido: A("construido"),
  alimentados: A("alimentados"),
  infra: A("infraestructuras"),
  nunca: A("nunca"),
  para2: A("para", 2),
  demanda: A("demanda"),
  existe1: A("existe", 1),
  sacar: A("sacar"),
  beneficio: A("beneficio"),
  mate: A("matematicamente"),
  imposible: A("imposible"),
  y5: A("y", -1),
  pagando: A("pagando"),
  gb32: A("32|treinta"),
  consola: A("consola"),
  sigueme: A("sigueme"),
};
// cortes de escena (cada 2-4 s)
const S = {
  titulo: T.estudios - 0.35,
  exito: T.encima - 0.3,
  ram: T.pues - 0.08,
  precio: T.la - 0.1,
  pedido: T.porque - 0.08,
  gpu: T.para0 - 0.12,
  dc: T.para1 - 0.12,
  infra: T.alimentados - 0.12,
  demanda: T.para2 - 0.12,
  bene: T.sacar - 0.3,
  tu: T.y5 - 0.1,
  fin: T.sigueme - 0.15,
};
const CUTS = [S.titulo, S.exito, S.ram, S.precio, S.pedido, S.gpu, S.dc, S.infra, S.demanda, S.bene, S.tu, S.fin];

const INK = "#0E1420";
const TEAL = "#14D3D6";
const RED = "#FF3B4E";
const GREEN = "#1DB954";
const AMBER = "#FFB547";
const BP = "#0D4FA8"; // azul plano
const BPL = "#D9ECFF"; // línea de plano

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
type Bg = { at: number; a: string; b: string; c: string; grid: number; glow: string };
const BGS: Bg[] = [
  { at: -1, a: "#4B2A7B", b: "#2A1748", c: "#160B28", grid: 0, glow: "rgba(255,170,90,0.35)" }, // sueldo: atardecer morado
  { at: S.ram, a: "#7A1324", b: "#3A0A14", c: "#16040A", grid: 0, glow: "rgba(255,90,90,0.35)" }, // re-gancho: rojo
  { at: S.precio, a: "#1260C4", b: "#0A3C86", c: "#05214E", grid: 1, glow: "rgba(120,220,255,0.30)" }, // planos azules
  { at: S.infra, a: "#1E3C8C", b: "#14235E", c: "#090F2C", grid: 1, glow: "rgba(255,200,90,0.28)" }, // planos de noche
  { at: S.tu, a: "#B8611A", b: "#6B2E10", c: "#2A1206", grid: 0, glow: "rgba(255,220,140,0.35)" }, // tienda ámbar
];
const BgLayer: React.FC<{ bg: Bg; o: number }> = ({ bg, o }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse at 50% 30%, ${bg.a} 0%, ${bg.b} 45%, ${bg.c} 100%)` }}>
      {bg.grid ? (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(rgba(217,236,255,0.13) 2px, transparent 2px), linear-gradient(90deg, rgba(217,236,255,0.13) 2px, transparent 2px), linear-gradient(rgba(217,236,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(217,236,255,0.06) 1px, transparent 1px)`,
            backgroundSize: "160px 160px, 160px 160px, 32px 32px, 32px 32px",
            backgroundPosition: `${(t * 14) % 160}px ${(t * 22) % 160}px`,
            transform: `perspective(1400px) rotateX(${8 + Math.sin(t * 0.4) * 2}deg) scale(1.25)`,
          }}
        />
      ) : null}
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 200, top: 150 + Math.cos(t * 0.4) * 140, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${bg.glow} 0%, transparent 60%)` }} />
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const { t, frame } = useT();
  const idx = BGS.reduce((a, b, i) => (t >= b.at ? i : a), 0);
  const p = idx > 0 ? ease(t, BGS[idx].at, 0.35) : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0a0a12" }}>
      {idx > 0 && p < 1 ? <BgLayer bg={BGS[idx - 1]} o={1} /> : null}
      <BgLayer bg={BGS[idx]} o={p} />
      {/* fichas flotantes desenfocadas: módulos de RAM fantasma */}
      {Array.from({ length: 10 }).map((_, i) => {
        const w = 160 + rnd(i) * 220;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 120 + Math.sin(t * 0.3 + i) * 30,
              top: 2000 - ((rnd(i + 40) * 2200 + t * (30 + 20 * (i % 3))) % 2300),
              width: w,
              height: w * 0.26,
              borderRadius: 8,
              border: "3px dashed rgba(217,236,255,0.35)",
              background: i % 3 ? "rgba(255,255,255,0.05)" : "rgba(20,211,214,0.10)",
              transform: `rotate(${rnd(i + 7) * 40 - 20 + t * (i % 2 ? 4 : -4)}deg)`,
              filter: `blur(${6 + (i % 3) * 3}px)`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- ventana moderna ----------
const Win: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; dark?: boolean; blueprint?: boolean }> = ({ title, w, h, children, dark, blueprint }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 28,
      overflow: "hidden",
      background: blueprint ? BP : dark ? "#141A26" : "#F7F8FB",
      boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 2px rgba(255,255,255,0.18)",
      display: "flex",
      flexDirection: "column",
    }}
  >
    <div style={{ height: 58, background: blueprint ? "#0A3F88" : dark ? "#1E2533" : "#E9ECF2", display: "flex", alignItems: "center", padding: "0 22px", gap: 12, flexShrink: 0 }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
      ))}
      <div style={{ flex: 1, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, color: blueprint || dark ? "rgba(255,255,255,0.8)" : "#4A5160", marginRight: 70, whiteSpace: "nowrap" }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
      {blueprint ? (
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(217,236,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(217,236,255,0.12) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
      ) : null}
      {children}
    </div>
  </div>
);

// ventana que entra con muelle y sale encogiendo; `instant` = visible ya en el fotograma 0
const Pop: React.FC<{ at: number; until: number; x: number; y: number; children: React.ReactNode; instant?: boolean; from?: "zoom" | "left" | "right" | "down" }> = ({ at, until, x, y, children, instant, from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.25) return null;
  const p = instant ? 1 : sp(at, 230, 16);
  const out = ease(t, until, 0.22, Easing.in(Easing.cubic));
  const dx = from === "left" ? -900 * (1 - p) : from === "right" ? 900 * (1 - p) : 0;
  const dy = from === "down" ? 900 * (1 - p) : 0;
  const sc = from === "zoom" ? 0.55 + 0.45 * p : 1;
  const breathe = 1 + Math.sin((t - at) * 1.3) * 0.006;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(${dx}px, ${dy - out * 120}px) scale(${sc * breathe * (1 - out * 0.35)}) rotate(${(1 - p) * (from === "zoom" ? -4 : 0)}deg)`, opacity: clamp01((instant ? 1 : p) * 3) * (1 - out), transformOrigin: "50% 50%" }}>
      {children}
    </Abs>
  );
};

// sello que cae
const Stamp: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, color = RED, size = 64, rot = -10, style }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 320, 14);
  return (
    <div
      style={{
        position: "absolute",
        transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`,
        opacity: clamp01(p * 3) * 0.95,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: 2,
        color,
        border: `8px solid ${color}`,
        borderRadius: 14,
        padding: "2px 22px",
        whiteSpace: "nowrap",
        textTransform: "uppercase",
        background: "rgba(255,255,255,0.06)",
        mixBlendMode: "normal",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const W0 = 980;
const X0 = 50;
const Y0 = 270;
const H0 = 720;

// ---------- 1. nómina ----------
const Nomina: React.FC = () => {
  const { t } = useT();
  const n = Math.floor(Math.min(1, ease(t, 0, 2.2, Easing.out(Easing.quad))) * 85000);
  const rows: [string, React.ReactNode, number][] = [
    ["Empleado", "Tú", 0],
    ["Empresa", <span style={{ color: "#9AA3B2" }}>— — —</span>, 0],
    ["Puesto", "Director de Todo", 0],
    ["Contrato", t > T.contratado ? <span style={{ color: RED }}>no existe</span> : <span style={{ color: "#9AA3B2" }}>pendiente…</span>, 0],
  ];
  return (
    <Pop at={0} until={S.titulo} x={X0} y={Y0} instant>
      <Win title="nomina_noviembre.pdf" w={W0} h={H0}>
        <div style={{ padding: "34px 50px", fontFamily: SANS, color: INK }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontWeight: 900, fontSize: 56, letterSpacing: 4 }}>NÓMINA</div>
            <div style={{ fontFamily: MONO, fontSize: 26, color: "#6B7383" }}>NOV · 2026</div>
          </div>
          <div style={{ height: 4, background: INK, margin: "18px 0 22px" }} />
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 700, padding: "10px 0", borderBottom: "2px dashed #D5D9E2" }}>
              <span style={{ color: "#6B7383" }}>{k}</span>
              <span>{v}</span>
            </div>
          ))}
          <div style={{ marginTop: 30, background: "#E9F9EF", borderRadius: 20, padding: "18px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: "#2D6B45" }}>Neto / mes</span>
            <span style={{ fontFamily: MONO, fontSize: 82, fontWeight: 800, color: GREEN }}>{n.toLocaleString("es-ES")} €</span>
          </div>
        </div>
        <Stamp at={T.contratado} style={{ left: 470, top: 14 }} size={54} rot={-6}>sin contratar</Stamp>
      </Win>
    </Pop>
  );
};

// ---------- 2. título sin acabar ----------
const Titulo: React.FC = () => {
  const { t } = useT();
  const prog = 0.04 + ease(t, T.estudios, 1.0) * 0.08;
  return (
    <Pop at={S.titulo} until={S.exito} x={X0} y={Y0} from="right">
      <Win title="titulo_universitario.jpg" w={W0} h={H0}>
        <div style={{ position: "absolute", inset: 30, borderRadius: 10, background: "linear-gradient(160deg, #FFF8E4, #F3E5BF)", border: "10px double #9C7A2E", textAlign: "center", fontFamily: "Georgia, serif", color: "#3A2C10", padding: "40px 40px 0" }}>
          <div style={{ fontSize: 30, letterSpacing: 8 }}>UNIVERSIDAD DEL FUTURO</div>
          <div style={{ fontSize: 66, fontWeight: 700, marginTop: 26 }}>Título de Grado</div>
          <div style={{ fontSize: 40, fontStyle: "italic", marginTop: 14 }}>en Ingeniería del Éxito</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, marginTop: 50, color: "#5A4718" }}>Créditos aprobados</div>
          <div style={{ margin: "14px auto 0", width: 640, height: 40, borderRadius: 20, background: "rgba(90,71,24,0.18)", overflow: "hidden" }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", background: "#9C7A2E" }} />
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, marginTop: 10 }}>{Math.round(prog * 240)} / 240</div>
          <svg width={150} height={150} viewBox="0 0 100 100" style={{ position: "absolute", right: 50, bottom: 40, opacity: 0.85 }}>
            <circle cx={50} cy={50} r={40} fill="#C8352E" />
            <circle cx={50} cy={50} r={30} fill="none" stroke="#FFD9A8" strokeWidth={3} strokeDasharray="4 4" />
            <path d="M35 88 L30 100 M65 88 L70 100" stroke="#C8352E" strokeWidth={8} />
          </svg>
        </div>
        <Stamp at={T.acabado} style={{ left: 250, top: 520 }} size={58}>sin acabar</Stamp>
      </Win>
    </Pop>
  );
};

// ---------- 3. éxito mundial: notificaciones ----------
const NOTIS: [string, string][] = [
  ["Prensa", "«El genio del año»"],
  ["Mensajes", "Tu madre: estoy muy orgullosa"],
  ["Seguidores", "+48.000 nuevos seguidores"],
  ["Correo", "Invitación: dar una charla sobre el éxito"],
  ["Banco", "Te ofrecemos una hipoteca. Sin preguntas."],
];
const Exito: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const likes = Math.floor(Math.max(0, t - T.encima) * 410000);
  return (
    <Pop at={S.exito} until={S.ram} x={X0} y={Y0} from="down">
      <Win title="Notificaciones" w={W0} h={H0} dark>
        <div style={{ padding: "24px 34px", fontFamily: SANS }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, color: "#fff" }}>
            <span style={{ fontWeight: 900, fontSize: 96, fontFamily: MONO }}>{likes.toLocaleString("es-ES")}</span>
            <span style={{ fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.6)" }}>me gusta</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
            {NOTIS.map(([app, msg], i) => {
              const at = T.encima + 0.1 + i * 0.42;
              if (t < at) return null;
              const p = sp(at, 260, 18);
              return (
                <div key={app} style={{ transform: `translateY(${(1 - p) * -60}px) scale(${0.9 + 0.1 * p})`, opacity: clamp01(p * 2), background: "rgba(255,255,255,0.12)", backdropFilter: "blur(8px)", borderRadius: 26, padding: "14px 22px", display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: ["#FF9F0A", GREEN, "#C13584", "#0A84FF", "#5E5CE6"][i], flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>{app.toUpperCase()}</div>
                    <div style={{ fontWeight: 700, fontSize: 32, color: "#fff" }}>{msg}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Win>
    </Pop>
  );
};

// ---------- 4. re-gancho: la RAM de verdad ----------
const RamSlam: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < S.ram - 0.02 || t > S.precio + 0.25) return null;
  const p = sp(S.ram, 260, 15);
  const out = ease(t, S.precio, 0.22, Easing.in(Easing.cubic));
  const z = 1.0 + (t - S.ram) * 0.04 + (t > T.ram0 ? ease(t, T.ram0, 0.25) * 0.06 : 0);
  return (
    <Abs style={{ left: 90, top: 250, width: 900, height: 900, borderRadius: 30, overflow: "hidden", transform: `scale(${(0.6 + 0.4 * p) * (1 - out * 0.4)}) rotate(${(1 - p) * 8 - 1.5}deg)`, opacity: clamp01(p * 3) * (1 - out), boxShadow: "0 50px 120px rgba(0,0,0,0.7), 0 0 0 6px #fff" }}>
      <Img src={staticFile("refs/ram/ram_mano.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%", transform: `scale(${z})` }} />
      <Stamp at={T.ram0} color="#fff" size={110} rot={-6} style={{ left: 300, top: 120, background: RED, border: `8px solid ${RED}`, boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
        RAM
      </Stamp>
    </Abs>
  );
};

// ---------- 5. precio x4 ----------
const Precio: React.FC = () => {
  const { t } = useT();
  const pts = [1, 1.05, 1.1, 1.3, 1.6, 2.1, 2.6, 3.1, 3.5, 4];
  const draw = ease(t, S.precio + 0.15, T.cara - S.precio, Easing.inOut(Easing.cubic));
  const W = 860;
  const H = 440;
  const xy = (i: number) => [40 + (i / (pts.length - 1)) * (W - 80), H - 30 - ((pts[i] - 1) / 3) * (H - 80)];
  const d = pts.map((_, i) => `${i ? "L" : "M"}${xy(i)[0]},${xy(i)[1]}`).join(" ");
  const tip = Math.min(pts.length - 1, Math.floor(draw * (pts.length - 1)));
  const mult = 1 + draw * 3;
  return (
    <Pop at={S.precio} until={S.pedido} x={X0} y={Y0} from="left">
      <Win title="Precio de la RAM · DDR5" w={W0} h={H0}>
        <div style={{ padding: "26px 40px 0", fontFamily: SANS, color: INK, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontWeight: 800, fontSize: 36, color: "#6B7383" }}>2025 → 2026</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: RED, transform: `scale(${t > T.cuatro ? 1 + Math.max(0, 1 - (t - T.cuatro) / 0.3) * 0.25 : 1})` }}>x{mult.toFixed(1).replace(".", ",")}</div>
        </div>
        <svg width={W} height={H} style={{ position: "absolute", left: 60, top: 190 }}>
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={40} x2={W - 40} y1={H - 30 - (i / 3) * (H - 80)} y2={H - 30 - (i / 3) * (H - 80)} stroke="#E1E5EC" strokeWidth={3} />
          ))}
          <path d={d} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          <circle cx={xy(tip)[0]} cy={xy(tip)[1]} r={18} fill={RED} stroke="#fff" strokeWidth={6} />
        </svg>
        <div style={{ position: "absolute", right: 50, bottom: 34, display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile("refs/ram/ram_mano.jpg")} style={{ width: 120, height: 80, objectFit: "cover", objectPosition: "50% 48%", borderRadius: 10 }} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#6B7383" }}>memoria RAM</div>
        </div>
      </Win>
    </Pop>
  );
};

// ---------- 6. pedido pagado con dinero que no existe ----------
const Pedido: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pie = ease(t, T.gran, 0.8) * 0.4;
  const ghost = t > T.dinero ? ease(t, T.dinero + 0.15, 0.9) : 0;
  const a = pie * Math.PI * 2;
  const pc = sp(T.dinero - 0.05, 240, 16);
  return (
    <Pop at={S.pedido} until={S.gpu} x={X0} y={Y0} from="zoom">
      <Win title="Pedido #0001 · confirmado" w={W0} h={H0}>
        <div style={{ padding: "28px 40px", fontFamily: SANS, color: INK, display: "flex", gap: 34 }}>
          <svg width={300} height={300} viewBox="-110 -110 220 220">
            <circle r={100} fill="#E7EAF0" />
            <path d={`M0 0 L0 -100 A100 100 0 ${pie > 0.5 ? 1 : 0} 1 ${Math.sin(a) * 100} ${-Math.cos(a) * 100} Z`} fill={RED} />
            <circle r={52} fill="#F7F8FB" />
            <text y={14} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={40} fill={INK}>
              {Math.round(pie * 100)}%
            </text>
          </svg>
          <div style={{ flex: 1, paddingTop: 10 }}>
            <div style={{ fontWeight: 900, fontSize: 44 }}>RAM del mundo</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: "#6B7383", marginTop: 6 }}>vendido por</div>
            <div style={{ display: "flex", gap: 30, alignItems: "center", marginTop: 14 }}>
              <Img src={staticFile("refs/ram/samsung.svg")} style={{ height: 70, filter: "invert(16%) sepia(90%) saturate(4000%) hue-rotate(225deg)" }} />
              <Img src={staticFile("refs/ram/skhynix.svg")} style={{ height: 70 }} />
            </div>
            <div style={{ fontWeight: 700, fontSize: 28, color: "#6B7383", marginTop: 18 }}>comprador</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
              <Img src={staticFile("refs/ram/openai.svg")} style={{ height: 54 }} />
              <span style={{ fontWeight: 800, fontSize: 34 }}>OpenAI</span>
            </div>
          </div>
        </div>
        {t > T.dinero - 0.05 ? (
          <div style={{ position: "absolute", left: 40, right: 40, top: 360, height: 300, borderRadius: 22, overflow: "hidden", transform: `translateY(${(1 - pc) * 200}px)`, opacity: clamp01(pc * 2) }}>
            <Img src={staticFile("refs/ram/cash.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 1 - ghost * 0.8, filter: `grayscale(${ghost}) blur(${ghost * 3}px)` }} />
            <AbsoluteFill style={{ border: `6px dashed ${ghost > 0.2 ? RED : "transparent"}`, borderRadius: 22 }} />
            <div style={{ position: "absolute", left: 24, top: 18, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "4px 14px", borderRadius: 10 }}>Pago: carta de intención</div>
          </div>
        ) : null}
        <Stamp at={T.existe0} style={{ left: 260, top: 470 }} size={70}>no existe</Stamp>
      </Win>
    </Pop>
  );
};

// ---------- planos (cosas sin fabricar/construir) ----------
const Draw: React.FC<{ d: string; p: number; w?: number }> = ({ d, p, w = 5 }) => (
  <path d={d} fill="none" stroke={BPL} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
);
const Gpu: React.FC = () => {
  const { t } = useT();
  const p = (k: number) => ease(t, S.gpu + 0.15 + k * 0.25, 0.7, Easing.inOut(Easing.cubic));
  const fans = (t - S.gpu) * 50;
  return (
    <Pop at={S.gpu} until={S.dc} x={X0} y={Y0} from="right">
      <Win title="GPU_v9_FINAL_final2.dwg" w={W0} h={H0} blueprint>
        <svg width={W0} height={520} viewBox="0 0 980 520" style={{ position: "absolute", left: 0, top: 30 }}>
          <Draw d="M80 120 H860 V400 H80 Z" p={p(0)} w={7} />
          <Draw d="M860 160 H900 V360 H860" p={p(1)} />
          <Draw d="M120 400 V440 H520 V400" p={p(1)} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <Draw key={i} d={`M${140 + i * 38} 440 V430`} p={p(2)} w={4} />
          ))}
          {[300, 640].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={260} r={110} fill="none" stroke={BPL} strokeWidth={5} strokeDasharray="14 10" opacity={p(1 + i)} />
              <g transform={`rotate(${fans * (i ? -1 : 1)} ${cx} 260)`} opacity={p(2)}>
                {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                  <path key={k} d={`M${cx} 260 Q${cx + 40} ${260 - 50} ${cx + 10} ${260 - 100}`} transform={`rotate(${k * 51.4} ${cx} 260)`} fill="none" stroke={BPL} strokeWidth={4} />
                ))}
              </g>
              <circle cx={cx} cy={260} r={22} fill="none" stroke={BPL} strokeWidth={4} opacity={p(2)} />
            </g>
          ))}
          <g opacity={p(3)} fontFamily={MONO} fontSize={22} fill={BPL}>
            <line x1={80} x2={860} y1={80} y2={80} stroke={BPL} strokeWidth={2} />
            <text x={470} y={70} textAnchor="middle">
              ??? mm
            </text>
            <text x={88} y={150}>
              HBM: reservada
            </text>
          </g>
        </svg>
        <div style={{ position: "absolute", left: 60, bottom: 40, fontFamily: MONO, fontWeight: 800, fontSize: 42, color: BPL }}>
          Fabricadas: <span style={{ color: AMBER }}>0</span>
        </div>
        <Stamp at={T.fabricado} color={AMBER} style={{ left: 380, top: 470 }} size={60} rot={-7}>sin fabricar</Stamp>
      </Win>
    </Pop>
  );
};
const DataCenter: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = (k: number) => ease(t, S.dc + 0.1 + k * 0.22, 0.7, Easing.inOut(Easing.cubic));
  const ph = sp(T.centros + 0.2, 200, 15);
  // edificio isométrico
  const box = (x: number, y: number, w: number, d: number, h: number) =>
    `M${x} ${y} l${w} ${w * 0.5} l${d} ${-d * 0.5} l${-w} ${-w * 0.5} Z M${x} ${y} v${h} l${w} ${w * 0.5} v${-h} M${x + w} ${y + w * 0.5 + h} l${d} ${-d * 0.5} v${-h}`;
  const obra = Math.round(ease(t, S.dc, 2.2) * 0);
  return (
    <Pop at={S.dc} until={S.infra} x={X0} y={Y0} from="left">
      <Win title="Centro de datos · Fase 1" w={W0} h={H0} blueprint>
        <svg width={W0} height={560} viewBox="0 0 980 560" style={{ position: "absolute", left: 0, top: 0 }}>
          <Draw d={box(130, 230, 360, 320, 150)} p={p(0)} w={6} />
          <Draw d={box(560, 330, 200, 150, 90)} p={p(1)} w={5} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Draw key={i} d={`M${170 + i * 60} ${290 + i * 30} v90`} p={p(2)} w={3} />
          ))}
          {/* grúa */}
          <Draw d="M820 520 V120 H560 M820 120 H900 M600 120 V200 M820 160 L780 120" p={p(2)} w={5} />
          <line x1={600} x2={600} y1={200} y2={200 + Math.sin(t * 3) * 10 + 30} stroke={BPL} strokeWidth={3} opacity={p(3)} />
        </svg>
        {t > T.centros + 0.15 ? (
          <div style={{ position: "absolute", right: 40, top: 40, width: 280, transform: `rotate(${4 - ph * 2}deg) scale(${ph})`, background: "#fff", padding: "12px 12px 40px", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}>
            <Img src={staticFile("refs/ram/datacenter.jpg")} style={{ width: "100%", height: 170, objectFit: "cover" }} />
            <div style={{ position: "absolute", bottom: 6, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 24, color: INK }}>así quedaría</div>
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 60, bottom: 40, display: "flex", alignItems: "center", gap: 20, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: BPL }}>
          Obra:
          <div style={{ width: 360, height: 34, borderRadius: 17, border: `4px solid ${BPL}` }} />
          <span style={{ color: AMBER }}>{obra}%</span>
        </div>
        <Stamp at={T.construido} color={AMBER} style={{ left: 260, top: 300 }} size={60} rot={-8}>sin construir</Stamp>
      </Win>
    </Pop>
  );
};

// ---------- infraestructura que igual nunca aparece ----------
const Infra: React.FC = () => {
  const { t } = useT();
  const err = t > T.nunca;
  const spin = (t * 360) % 360;
  return (
    <Pop at={S.infra} until={S.demanda} x={X0} y={Y0} from="down">
      <Win title="Conexión a la red eléctrica" w={W0} h={H0} dark>
        <Img src={staticFile("refs/ram/powerlines.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + (t - S.infra) * 0.03})`, filter: err ? "saturate(0.4) brightness(0.6)" : "none" }} />
        <div style={{ position: "absolute", left: 140, right: 140, top: 200, background: "rgba(20,26,38,0.88)", borderRadius: 26, padding: "28px 34px", fontFamily: SANS, color: "#fff", textAlign: "center", backdropFilter: "blur(8px)" }}>
          {!err ? (
            <svg width={90} height={90} viewBox="0 0 50 50" style={{ transform: `rotate(${spin}deg)` }}>
              <circle cx={25} cy={25} r={20} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={6} />
              <path d="M25 5 A20 20 0 0 1 45 25" fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
            </svg>
          ) : (
            <svg width={90} height={90} viewBox="0 0 50 50">
              <circle cx={25} cy={25} r={22} fill={RED} />
              <path d="M16 16 L34 34 M34 16 L16 34" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            </svg>
          )}
          <div style={{ fontWeight: 800, fontSize: 40, marginTop: 14 }}>{err ? "Red no encontrada" : "Conectando 5 GW…"}</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.6)", marginTop: 8 }}>{err ? "reintentar: ¿2031?" : `tiempo estimado: ${Math.floor((t * 7) % 9) + 3} años`}</div>
        </div>
        <Stamp at={T.nunca + 0.1} style={{ left: 280, top: 520 }} size={60} rot={-6}>igual nunca</Stamp>
      </Win>
    </Pop>
  );
};

// ---------- demanda que no existe ----------
const Demanda: React.FC = () => {
  const { t } = useT();
  const bars = [0.25, 0.4, 0.6, 0.85, 1];
  return (
    <Pop at={S.demanda} until={S.bene} x={X0} y={Y0} from="right">
      <Win title="Demanda prevista" w={W0} h={H0}>
        <div style={{ position: "absolute", left: 60, top: 30, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#6B7383" }}>clientes que pagan</div>
        <svg width={W0} height={520} style={{ position: "absolute", left: 0, top: 90 }}>
          <line x1={80} x2={900} y1={470} y2={470} stroke={INK} strokeWidth={5} />
          {bars.map((b, i) => {
            const p = ease(t, S.demanda + 0.15 + i * 0.12, 0.5);
            const h = b * 400 * p;
            return (
              <g key={i}>
                <rect x={120 + i * 156} y={470 - h} width={110} height={h} fill="rgba(13,79,168,0.08)" stroke={BP} strokeWidth={5} strokeDasharray="16 10" rx={8} />
                <text x={175 + i * 156} y={505} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={24} fill="#6B7383">
                  {2027 + i}
                </text>
              </g>
            );
          })}
          <text x={490} y={60} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={BP} opacity={ease(t, S.demanda + 0.6, 0.3)}>
            (previsión)
          </text>
        </svg>
        <div style={{ position: "absolute", right: 60, top: 26, fontFamily: MONO, fontWeight: 800, fontSize: 70, color: RED }}>hoy: {t > T.demanda ? "?" : "…"}</div>
        <Stamp at={T.existe1} style={{ left: 240, top: 300 }} size={64}>todavía no</Stamp>
      </Win>
    </Pop>
  );
};

// ---------- beneficio matemáticamente imposible ----------
const Beneficio: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const rows: [string, string, string, number][] = [
    ["A", "Ingresos", "un poco", S.bene + 0.1],
    ["B", "Inversión", "billones", S.bene + 0.4],
    ["C", "Beneficio", t > T.mate ? "#¡NUM!" : "=B1−B2", T.beneficio],
  ];
  const pd = sp(T.imposible, 260, 14);
  return (
    <Pop at={S.bene} until={S.tu} x={X0} y={Y0} from="zoom">
      <Win title="plan_de_negocio.xlsx" w={W0} h={H0}>
        <div style={{ display: "flex", background: "#EEF1F5", borderBottom: "2px solid #D5D9E2", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "#6B7383" }}>
          <div style={{ width: 70 }} />
          <div style={{ width: 380, padding: "6px 14px", borderLeft: "2px solid #D5D9E2" }}>A</div>
          <div style={{ flex: 1, padding: "6px 14px", borderLeft: "2px solid #D5D9E2" }}>B</div>
        </div>
        {rows.map(([n, k, v, at], i) => (
          <div key={n} style={{ display: "flex", height: 110, alignItems: "center", borderBottom: "2px solid #E3E6EC", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK, opacity: t > at ? 1 : 0.15 }}>
            <div style={{ width: 70, textAlign: "center", fontFamily: MONO, fontSize: 24, color: "#6B7383" }}>{i + 1}</div>
            <div style={{ width: 380, padding: "0 14px" }}>{k}</div>
            <div style={{ flex: 1, padding: "0 14px", fontFamily: MONO, color: i === 2 && t > T.mate ? RED : INK, background: i === 2 && t > T.beneficio ? "rgba(29,185,84,0.1)" : "transparent", height: "100%", display: "flex", alignItems: "center", outline: i === 2 && t > T.beneficio ? `4px solid ${GREEN}` : "none", outlineOffset: -4 }}>{v}</div>
          </div>
        ))}
        {t > T.imposible - 0.02 ? (
          <div style={{ position: "absolute", left: 130, top: 420, width: 720, transform: `scale(${0.6 + 0.4 * pd})`, opacity: clamp01(pd * 3), background: "#fff", borderRadius: 22, boxShadow: "0 30px 80px rgba(0,0,0,0.45)", padding: "26px 30px", fontFamily: SANS, display: "flex", gap: 22, alignItems: "center" }}>
            <svg width={90} height={90} viewBox="0 0 40 40">
              <path d="M20 3 L38 36 L2 36Z" fill="#FFCC00" stroke="#000" strokeWidth={2} />
              <rect x={18} y={13} width={4} height={13} fill="#000" />
              <rect x={18} y={29} width={4} height={4} fill="#000" />
            </svg>
            <div>
              <div style={{ fontWeight: 900, fontSize: 38, color: INK }}>Error de cálculo</div>
              <div style={{ fontWeight: 600, fontSize: 30, color: "#4A5160" }}>El resultado es matemáticamente imposible.</div>
            </div>
          </div>
        ) : null}
      </Win>
    </Pop>
  );
};

// ---------- y tú: 32 GB = una consola ----------
const Tu: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const pr = sp(T.gb32 - 0.1, 220, 15);
  const pc = sp(T.consola - 0.1, 220, 13);
  return (
    <Pop at={S.tu} until={S.fin} x={X0} y={Y0} from="zoom">
      <Win title="Tu carrito" w={W0} h={H0}>
        <div style={{ position: "absolute", left: 50, top: 40, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK }}>Tu carrito</div>
        <div style={{ position: "absolute", left: 50, top: 150, width: 380, textAlign: "center", transform: `scale(${pr})`, opacity: clamp01(pr * 2) }}>
          <Img src={staticFile("refs/ram/ram_mano.jpg")} style={{ width: 380, height: 300, objectFit: "cover", objectPosition: "50% 48%", borderRadius: 24 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, marginTop: 14 }}>32 GB</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#6B7383" }}>de RAM</div>
        </div>
        <div style={{ position: "absolute", left: 445, top: 260, fontFamily: SANS, fontWeight: 900, fontSize: 130, color: RED, opacity: clamp01(pc * 2) }}>=</div>
        <div style={{ position: "absolute", left: 560, top: 150, width: 380, textAlign: "center", transform: `scale(${pc}) rotate(${(1 - pc) * 10}deg)`, opacity: clamp01(pc * 2) }}>
          <div style={{ width: 380, height: 300, borderRadius: 24, background: "radial-gradient(circle at 50% 40%, #2A3346, #10141E)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile("refs/ram/ps5.png")} style={{ height: 270 }} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, marginTop: 14 }}>1 consola</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#6B7383" }}>entera</div>
        </div>
        <div style={{ position: "absolute", left: 50, right: 50, bottom: 40, height: 90, borderRadius: 45, background: t > T.pagando ? INK : "#C9CED8", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#fff" }}>
          {t > T.consola + 0.4 ? "Pagar… (llorando)" : "Pagar"}
        </div>
      </Win>
    </Pop>
  );
};

// ---------- mascota a un lado ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.1, side: "R" },
  { at: S.ram, side: "L" },
  { at: S.pedido, side: "R" },
  { at: S.infra, side: "L" },
  { at: S.tu, side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.contratado, g: "shrug" },
  { at: T.estudios, g: "explain" },
  { at: T.encima, g: "cheer" },
  { at: T.pues, g: "point" },
  { at: T.cuatro, g: "shrug" },
  { at: T.dinero, g: "point" },
  { at: T.existe0, g: "shrug" },
  { at: T.gpus, g: "explain" },
  { at: T.centros, g: "point" },
  { at: T.alimentados, g: "explain" },
  { at: T.nunca, g: "shrug" },
  { at: T.demanda, g: "explain" },
  { at: T.mate, g: "shrug" },
  { at: T.pagando, g: "point" },
  { at: T.consola, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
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
  const pin = idx < 0 ? 0 : sp(cur.at + 0.1, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const leave = ease(t, S.fin, 0.3, Easing.in(Easing.cubic));
  const vis = pin * (1 - pout) * (1 - leave);
  const R = cur.side === "R";
  const restX = R ? 1080 - 130 : 130;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.contratado, T.ram0, T.existe0, T.imposible, T.consola];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// columna libre (la contraria a la mascota), se desliza al cambiar de lado
const FREE_W = 700;
const useFreeX = () => {
  const { t } = useT();
  let x = 540 - FREE_W / 2;
  SIDES.forEach((s) => {
    const target = s.side === "L" ? 1080 - FREE_W - 30 : 30;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};

// ---------- cadena de cosas que no existen ----------
const CHAIN: [string, number][] = [
  ["dinero", T.dinero],
  ["GPUs", T.gpus],
  ["centros", T.centros],
  ["energía", T.infra],
  ["demanda", T.demanda],
  ["beneficio", T.beneficio],
];
const Chain: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fx = useFreeX();
  if (t < T.dinero - 0.1 || t > S.tu + 0.3) return null;
  const out = ease(t, S.tu, 0.3, Easing.in(Easing.cubic));
  return (
    <Abs style={{ left: fx, top: 1030, width: FREE_W, display: "flex", flexWrap: "wrap", gap: "14px 10px", justifyContent: "center", opacity: 1 - out }}>
      {CHAIN.map(([w, at], i) => {
        if (t < at) return null;
        const p = sp(at, 260, 15);
        const wob = Math.sin(t * 4 + i) * 2;
        return (
          <React.Fragment key={w}>
            {i > 0 ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "rgba(255,255,255,0.7)", alignSelf: "center", opacity: clamp01(p * 2) }}>→</div> : null}
            <div style={{ transform: `scale(${p}) rotate(${wob}deg)`, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", border: "4px dashed rgba(255,255,255,0.85)", borderRadius: 16, padding: "6px 16px", background: "rgba(255,255,255,0.08)", position: "relative" }}>
              {w}
              <span style={{ position: "absolute", right: -12, top: -18, width: 34, height: 34, borderRadius: 17, background: RED, color: "#fff", fontSize: 24, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>?</span>
            </div>
          </React.Fragment>
        );
      })}
    </Abs>
  );
};

// ---------- subtítulos estilo TikTok (2-3 palabras, limpios) ----------
const KEY = new Set(["sueldo", "enorme", "contratado", "acabado", "exito", "ram", "cuatro", "dinero", "existe", "gpus", "fabricado", "construido", "nunca", "demanda", "imposible", "32", "consola"].map(norm));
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
  const fx = useFreeX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.2) return null;
  const c = chunks[i];
  const pop = 0.9 + 0.1 * ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 1250, left: fx, width: FREE_W, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 18px", transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 74, letterSpacing: -1, color: key ? "#FFE14D" : "#fff", WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.55)", whiteSpace: "nowrap" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 205, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(255,255,255,0.75)", letterSpacing: 2 }}>noticiasde.ia</Abs>
);

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < S.fin) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.85)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={S.fin + 0.3} tTap={T.sigueme + 1.3} top={380} />
    </Abs>
  );
};

export const RamReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.contratado, T.ram0, T.cuatro, T.existe0, T.fabricado, T.construido, T.nunca, T.imposible, T.consola].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.035, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.5}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#120a20", overflow: "hidden" }}>
      <Background />
      <Brand />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Nomina />
        <Titulo />
        <Exito />
        <RamSlam />
        <Precio />
        <Pedido />
        <Gpu />
        <DataCenter />
        <Infra />
        <Demanda />
        <Beneficio />
        <Tu />
        <Outro />
      </AbsoluteFill>
      <Chain />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/ram.wav")} />
    </AbsoluteFill>
  );
};
