// Vídeo: así abrieron Doom sin su código, la ingeniería inversa explicada (2026-10-28). Recreación del reel de
// referencia DefndXsoplC: monitor CRT retro verde con pantalla ámbar, fondo de papel crema, carteles de autopista
// verdes para cada paso, editor hexadecimal, escáner de memoria, desensamblador y la tabla de monstruos.
// Mascota presentadora abajo, 1–3 palabras arriba. POCA LETRA. Imágenes de Adnan en public/refs/doom/.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone, Sparks } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../doom.timing.json";
import envJson from "../doom.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
export const TAIL = 1.4; // el "Seguir" del móvil necesita un segundo después de la última palabra

const A = (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const INK = "#1c2422";
const CREAM = "#FFF6E6";
const AMBER = "#F3A85C";
const AMBER_D = "#c97a35";
const GREEN_SIGN = "#1f6b4a";
const CHASSIS = "#5b8a78";
const RED = "#E8443F";
const ICE = "#9fe6ff";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 0.6 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- anclas ----------
const T = {
  dentro: A("dentro"),
  codigo: A("código.|codigo", 0),
  esto: A("esto"),
  inversa: A("inversa"),
  un: A("un"),
  persona: A("persona"),
  llega: A("llega"),
  ceros: A("ceros"),
  la: A("la"),
  reves: A("revés|reves"),
  idea: A("idea"),
  estamos: A("estamos"),
  d93: A("93"),
  sale: A("sale"),
  quieren: A("quieren"),
  niveles: A("niveles"),
  monstruos: A("monstruos"),
  armas: A("armas"),
  paso1: A("paso", 0),
  todos: A("todos", 0),
  wad: A("wad"),
  byte: A("byte"),
  ruido: A("ruido"),
  patrones: A("patrones"),
  meses: A("meses"),
  editor: A("editor"),
  paso2: A("paso", 1),
  buscas: A("buscas", 0),
  cien: A("100|cien"),
  pega: A("pega"),
  ochenta: A("85"),
  buscas2: A("buscas", 1),
  queda: A("queda"),
  congelas: A("congelas"),
  invencible: A("invencible"),
  paso3: A("paso", 2),
  desens: A("desensamblador"),
  traduce: A("traduce"),
  ordenes: A("órdenes|ordenes"),
  problema: A("problema"),
  pierden: A("pierden"),
  nombres: A("nombres"),
  detective: A("detective"),
  sabes: A("sabes"),
  imp: A("imp"),
  sesenta: A("60", 0),
  buscas3: A("buscas", 2),
  sesenta2: A("60", 1),
  cambias: A("cambias"),
  uno: A("uno"),
  muere: A("muere"),
  punetazo: A("puñetazo|punetazo"),
  hoy: A("hoy"),
  ghidra: A("ghidra"),
  nsa: A("nsa"),
  agentes: A("agentes"),
  pesada: A("pesada"),
  programar: A("programar"),
  maquina: A("máquina|maquina"),
  la2: A("la", -1),
  devuelve: A("devuelve"),
  ideas2: A("ideas", 1),
  pregunta: A("pregunta"),
  abririas: A("abrirías|abririas"),
  comentarios: A("comentarios"),
  sigueme: A("sígueme|sigueme"),
};

// ---------- fondos ----------
const PaperBg: React.FC = () => {
  const { t, frame } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #efe3cc 0%, #eadbbf 45%, #dcc4a0 100%)" }}>
      <div style={{ position: "absolute", left: 540 - 650, top: 620 - 650, width: 1300, height: 1300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,150,0.55) 0%, rgba(255,190,120,0.15) 40%, transparent 68%)" }} />
      <div style={{ position: "absolute", left: -300 + Math.sin(t * 0.35) * 120, top: 1100, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(91,138,120,0.28), transparent 65%)", filter: "blur(10px)" }} />
      <div style={{ position: "absolute", right: -320 + Math.cos(t * 0.3) * 100, top: 80, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(232,140,80,0.22), transparent 65%)", filter: "blur(10px)" }} />
      {/* polvo flotando */}
      {Array.from({ length: 22 }).map((_, i) => {
        const r = 6 + rnd(i + 40) * 22;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 3) * 1080 + Math.sin(t * 0.4 + i) * 20,
              top: 1900 - ((rnd(i + 70) * 1900 + t * (14 + rnd(i) * 18)) % 1900),
              width: r,
              height: r,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,250,235,0.9), transparent 70%)",
              opacity: 0.5,
              filter: "blur(2px)",
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.35, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(90,60,30,0.35))" }} />
    </AbsoluteFill>
  );
};

// Carretera al atardecer con pórtico de carteles (los "pasos" de la referencia)
const Road: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { t, frame } = useT();
  const HZ = 1060;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #9fc2bd 0%, #c9d6c4 35%, #f2d3a4 62%, #f0a86a 72%)" }} />
      <div style={{ position: "absolute", left: 540 - 420, top: HZ - 420, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,236,190,0.95) 0%, rgba(255,200,130,0.4) 25%, transparent 60%)" }} />
      {/* nubes */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: ((rnd(i) * 1300 + t * 10 * (i + 1)) % 1500) - 300, top: 140 + i * 110, width: 380 + i * 60, height: 70, borderRadius: 60, background: "rgba(255,250,240,0.55)", filter: "blur(14px)" }} />
      ))}
      {/* árboles y colinas lejanas */}
      <svg width={1080} height={200} style={{ position: "absolute", left: 0, top: HZ - 150, filter: "blur(1.5px)" }}>
        <path d="M0 150 Q 140 90 300 130 T 640 120 T 1080 110 L1080 200 L0 200 Z" fill="#6f8a6e" opacity={0.7} />
        {Array.from({ length: 16 }).map((_, i) => {
          const x = rnd(i + 9) * 1080;
          const h = 40 + rnd(i + 20) * 60;
          return <ellipse key={i} cx={x} cy={150 - h / 2} rx={28 + rnd(i) * 30} ry={h / 2} fill="#3f5a45" opacity={0.85} />;
        })}
      </svg>
      {/* postes */}
      {[0, 1, 2].map((i) => {
        const x = 90 + i * 70;
        return <div key={i} style={{ position: "absolute", left: x, top: HZ - 160 + i * 20, width: 6, height: 160 - i * 20, background: "#3a3a36", opacity: 0.6 }} />;
      })}
      {/* asfalto */}
      <svg width={1080} height={1920 - HZ} style={{ position: "absolute", left: 0, top: HZ }}>
        <defs>
          <linearGradient id="asf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7d7a74" />
            <stop offset="1" stopColor="#3b3936" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920 - HZ} fill="#8a8f6a" />
        <path d={`M500 0 L580 0 L1180 ${1920 - HZ} L-100 ${1920 - HZ} Z`} fill="url(#asf)" />
        {Array.from({ length: 8 }).map((_, i) => {
          const k = ((i + (t * 1.6) % 1) / 8) ** 2;
          const y = k * (1920 - HZ);
          const h = 10 + k * 160;
          const w = 3 + k * 26;
          return <rect key={i} x={540 - w / 2} y={y} width={w} height={h} fill="#f4ecd4" opacity={0.9} />;
        })}
      </svg>
      {children}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.25, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

// Cartel verde de autopista
const Sign: React.FC<{ x: number; y: number; w: number; h: number; top?: string; children: React.ReactNode; at: number; color?: string }> = ({ x, y, w, h, top, children, at, color = GREEN_SIGN }) => {
  const sp = useSp();
  const p = sp(at, 160, 12);
  return (
    <Abs style={{ left: x - w / 2, top: y, width: w, height: h, transform: `translateY(${(1 - p) * -260}px) rotate(${(1 - p) * -6}deg)`, opacity: clamp01(p * 3) }}>
      <div style={{ position: "absolute", left: w * 0.25 - 6, top: -300, width: 12, height: 300, background: "#4a4c48" }} />
      <div style={{ position: "absolute", left: w * 0.75 - 6, top: -300, width: 12, height: 300, background: "#4a4c48" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 18,
          background: `linear-gradient(180deg, ${color}, ${color}dd)`,
          border: "6px solid #f4f1e6",
          boxShadow: `0 0 0 5px ${INK}, 0 30px 60px rgba(40,30,20,0.45)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#f8f6ee",
          fontFamily: SANS,
          fontWeight: 900,
        }}
      >
        {top ? <div style={{ fontSize: 26, letterSpacing: 4, opacity: 0.85, marginBottom: 6, padding: "2px 14px", border: "3px solid #f4f1e6", borderRadius: 8 }}>{top}</div> : null}
        {children}
      </div>
    </Abs>
  );
};

// Flecha blanca de cartel
const Arrow: React.FC<{ dir?: "right" | "left" | "up" | "uturn"; size?: number }> = ({ dir = "right", size = 90 }) => {
  if (dir === "uturn")
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <path d="M30 90 L30 40 Q30 12 55 12 Q80 12 80 40 L80 60" stroke="#f8f6ee" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M62 52 L80 74 L98 52" stroke="#f8f6ee" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  const rot = dir === "right" ? 0 : dir === "left" ? 180 : -90;
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 100 60" style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M8 30 L80 30 M58 8 L86 30 L58 52" stroke="#f8f6ee" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- monitor CRT retro ----------
const SCR_W = 660;
const SCR_H = 470;
const Monitor: React.FC<{ y?: number; s?: number; children: React.ReactNode; shake?: number; screenBg?: string }> = ({ y = 400, s = 1.1, children, shake = 0, screenBg }) => {
  const { t } = useT();
  const W = 840;
  const H = 610;
  const jx = shake ? Math.sin(t * 70) * 14 * shake : 0;
  return (
    <Abs style={{ left: 540 - W / 2, top: y, width: W, height: H + 120, transform: `translateX(${jx}px) scale(${s})`, transformOrigin: "50% 40%" }}>
      {/* sombra en el suelo */}
      <div style={{ position: "absolute", left: 60, right: 60, top: H + 50, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(60,40,20,0.45), transparent 70%)" }} />
      {/* cuerpo trasero */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 40, bottom: 160, borderRadius: 70, background: "linear-gradient(180deg, #3f6457, #2c4a40)", border: `6px solid ${INK}`, transform: "translateY(-26px) scale(0.92)" }} />
      {/* chasis */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          borderRadius: 64,
          background: `linear-gradient(160deg, #7fae9a 0%, ${CHASSIS} 40%, #3e6658 100%)`,
          border: `7px solid ${INK}`,
          boxShadow: "inset 0 10px 0 rgba(255,255,255,0.22), inset 0 -16px 0 rgba(0,0,0,0.18), 0 40px 80px rgba(60,40,20,0.35)",
        }}
      >
        {/* manchas de óxido y desgaste */}
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 30 + rnd(i + 5) * 760, top: 20 + rnd(i + 15) * 560, width: 18 + rnd(i) * 30, height: 8 + rnd(i + 2) * 14, borderRadius: 10, background: "rgba(140,80,40,0.35)" }} />
        ))}
        {/* tornillos */}
        {[
          [26, 26],
          [W - 50, 26],
          [26, H - 50],
          [W - 50, H - 50],
        ].map(([x, y2], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y2, width: 14, height: 14, borderRadius: 7, background: "#2b3f38", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.3)" }} />
        ))}
        {/* marco de la pantalla */}
        <div style={{ position: "absolute", left: (W - SCR_W) / 2 - 22, top: 32, width: SCR_W + 44, height: SCR_H + 44, borderRadius: 54, background: "#22332d", border: `5px solid ${INK}` }} />
        {/* pantalla */}
        <div
          style={{
            position: "absolute",
            left: (W - SCR_W) / 2,
            top: 54,
            width: SCR_W,
            height: SCR_H,
            borderRadius: 40,
            overflow: "hidden",
            background: screenBg ?? `radial-gradient(ellipse at 50% 45%, #ffcf8f 0%, ${AMBER} 55%, ${AMBER_D} 100%)`,
          }}
        >
          {children}
          {/* líneas de barrido + curvatura + reflejo */}
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(60,30,10,0.10) 0px, rgba(60,30,10,0.10) 2px, transparent 2px, transparent 5px)", transform: `translateY(${(t * 20) % 5}px)` }} />
          <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 70px rgba(70,30,0,0.55)", borderRadius: 40 }} />
          <div style={{ position: "absolute", left: 30, top: 18, width: 260, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.28), transparent 70%)" }} />
        </div>
        {/* panel inferior: rejilla + led */}
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 90 + i * 22, top: H - 46, width: 10, height: 26, borderRadius: 5, background: "#2c4a40" }} />
        ))}
        <div style={{ position: "absolute", right: 110, top: H - 44, width: 22, height: 22, borderRadius: 11, background: RED, boxShadow: `0 0 ${14 + Math.sin(t * 6) * 6}px ${RED}` }} />
        <div style={{ position: "absolute", right: 60, top: H - 48, width: 30, height: 30, borderRadius: 15, background: "#2c4a40", border: `4px solid ${INK}` }} />
      </div>
      {/* teclado */}
      <div style={{ position: "absolute", left: 60, right: 60, top: H + 4, height: 92, borderRadius: "14px 14px 26px 26px", background: "linear-gradient(180deg, #6f9c8a, #44705f)", border: `6px solid ${INK}`, transform: "perspective(600px) rotateX(38deg)", transformOrigin: "50% 0%" }}>
        {Array.from({ length: 3 }).map((_, r) => (
          <div key={r} style={{ display: "flex", gap: 6, padding: "6px 18px 0" }}>
            {Array.from({ length: 16 }).map((__, k) => (
              <div key={k} style={{ flex: 1, height: 18, borderRadius: 4, background: "#e8dcc4", boxShadow: "0 3px 0 #9c8f78" }} />
            ))}
          </div>
        ))}
      </div>
    </Abs>
  );
};

// ---------- contenidos de pantalla ----------
const ScreenImg: React.FC<{ src: string; fit?: "cover" | "contain"; pixel?: boolean; bg?: string }> = ({ src, fit = "cover", pixel, bg }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, imageRendering: pixel ? "pixelated" : "auto", background: bg }} />
);

const CODE_LINES = [
  ["void ", "DanoMonstruo", "(Monstruo *m) {"],
  ["  m->vida ", "-= ", "dano;"],
  ["  if ", "(m->vida <= 0)", ""],
  ["    ", "Morir", "(m);"],
  ["}", "", ""],
];
const ScreenCode: React.FC<{ at: number; dissolve?: number }> = ({ at, dissolve = 0 }) => {
  const { t } = useT();
  return (
    <Abs style={{ left: 46, top: 70, right: 30, fontFamily: MONO, fontWeight: 800, fontSize: 36, lineHeight: 1.7, color: "#3b1d08" }}>
      {CODE_LINES.map((l, i) => {
        const o = ease(t, at + i * 0.12, 0.2);
        return (
          <div key={i} style={{ opacity: o * (1 - dissolve), transform: `translateX(${(1 - o) * -30}px)`, whiteSpace: "pre", filter: dissolve > 0 ? `blur(${dissolve * 8}px)` : undefined }}>
            <span>{l[0]}</span>
            <span style={{ color: "#8a1f10" }}>{l[1]}</span>
            <span>{l[2]}</span>
          </div>
        );
      })}
    </Abs>
  );
};

const ScreenBinary: React.FC<{ at: number; speed?: number }> = ({ at, speed = 8 }) => {
  const { t } = useT();
  const o = ease(t, at, 0.3);
  const rows = 11;
  const cols = 22;
  return (
    <Abs style={{ inset: 0, padding: "28px 34px", fontFamily: MONO, fontWeight: 800, fontSize: 30, lineHeight: 1.32, color: "#4a2209", opacity: o, letterSpacing: 4 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ whiteSpace: "pre" }}>
          {Array.from({ length: cols })
            .map((__, c) => (rnd(r * 31 + c * 7 + Math.floor(t * speed) * 13) > 0.5 ? "1" : "0"))
            .join("")}
        </div>
      ))}
    </Abs>
  );
};

const HEX_ROWS = Array.from({ length: 30 }).map((_, r) =>
  Array.from({ length: 8 }).map((__, c) => Math.floor(rnd(r * 17 + c * 3 + 5) * 256).toString(16).toUpperCase().padStart(2, "0")),
);
// filas con patrón: en ellas aparecen bytes repetidos "coordenadas"
const PATTERN = new Set([2, 5, 8, 11, 14, 17]);
const ScreenHex: React.FC<{ at: number; hl: number }> = ({ at, hl }) => {
  const { t } = useT();
  const scroll = (t - at) * 60;
  return (
    <Abs style={{ inset: 0, overflow: "hidden" }}>
      <Abs style={{ left: 0, right: 0, top: 0, height: 40, background: "rgba(60,25,5,0.85)", color: AMBER, fontFamily: MONO, fontWeight: 800, fontSize: 22, padding: "8px 28px", boxSizing: "border-box", zIndex: 2 }}>
        DOOM.WAD
      </Abs>
      <Abs style={{ left: 28, top: 50 - (scroll % (34 * 30)), fontFamily: MONO, fontWeight: 700, fontSize: 27, lineHeight: "34px", color: "#3b1d08" }}>
        {[...HEX_ROWS, ...HEX_ROWS].map((r, i) => {
          const isP = PATTERN.has(i % 30);
          return (
            <div key={i} style={{ whiteSpace: "pre", display: "flex", gap: 14 }}>
              <span style={{ opacity: 0.55 }}>{(i * 16).toString(16).toUpperCase().padStart(6, "0")}</span>
              {r.map((b, k) => {
                const on = isP && k >= 2 && k <= 5 && hl > 0;
                return (
                  <span key={k} style={{ background: on ? `rgba(31,107,74,${0.85 * hl})` : "transparent", color: on ? CREAM : undefined, borderRadius: 4, padding: "0 2px" }}>
                    {isP && k >= 2 && k <= 5 ? ["10", "00", "F0", "FF"][k - 2] : b}
                  </span>
                );
              })}
            </div>
          );
        })}
      </Abs>
    </Abs>
  );
};

// plano de nivel dibujándose
const MAP_PATH =
  "M60 380 L60 250 L150 250 L150 120 L300 120 L300 60 L420 60 L420 160 L560 160 L560 300 L470 300 L470 400 L330 400 L330 330 L220 330 L220 400 Z M300 200 L380 200 L380 260 L300 260 Z M480 200 L520 200 L520 250 L480 250 Z";
const ScreenMap: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const p = ease(t, at, 1.4, Easing.inOut(Easing.cubic));
  return (
    <Abs style={{ inset: 0 }}>
      <svg width={SCR_W} height={SCR_H} viewBox="0 0 620 460" style={{ position: "absolute", left: 10, top: 10 }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={i * 48} y1={0} x2={i * 48} y2={460} stroke="rgba(60,25,5,0.12)" strokeWidth={2} />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={0} y1={i * 48} x2={620} y2={i * 48} stroke="rgba(60,25,5,0.12)" strokeWidth={2} />
        ))}
        <path d={MAP_PATH} fill={`rgba(31,107,74,${0.25 * p})`} stroke="#3b1d08" strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {/* jugador y monstruos */}
        {p > 0.8 ? (
          <>
            <circle cx={100} cy={330} r={12} fill="#1f6b4a" />
            {[
              [360, 100],
              [520, 230],
              [270, 360],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={10} fill={RED} opacity={ease(t, at + 1.3 + i * 0.1, 0.2)} />
            ))}
          </>
        ) : null}
      </svg>
    </Abs>
  );
};

// Escáner de memoria (tipo Cheat Engine) bajo la imagen del juego
const ScreenScanner: React.FC = () => {
  const { t } = useT();
  const val = t >= T.ochenta - 0.05 ? 85 : 100;
  const found = t >= T.queda ? 1 : t >= T.buscas2 + 0.2 ? 5 : t >= T.cien ? 180 : 0;
  const frozen = ease(t, T.congelas, 0.3);
  const rows = found === 1 ? 1 : found === 5 ? 4 : 5;
  const hp = t >= T.ochenta - 0.05 ? 85 : 100;
  const hit = clamp01(1 - Math.abs(t - T.ochenta + 0.1) / 0.25);
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 0, right: 0, top: 0, height: 250, overflow: "hidden" }}>
        <ScreenImg src="refs/doom/gameplay.png" pixel />
        <Abs style={{ inset: 0, background: `rgba(255,0,0,${hit * 0.35})` }} />
        {/* vida grande sobre el HUD */}
        <Abs style={{ left: 18, bottom: 12, padding: "2px 14px", borderRadius: 10, background: "rgba(10,10,10,0.75)", fontFamily: MONO, fontWeight: 900, fontSize: 40, color: frozen > 0 ? ICE : RED, boxShadow: frozen > 0 ? `0 0 ${24 * frozen}px ${ICE}` : "none" }}>
          ♥ {hp}
        </Abs>
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 250, bottom: 0, background: "#1d2a26", padding: "14px 26px", boxSizing: "border-box", fontFamily: MONO, fontWeight: 800, color: "#d6efe4" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24 }}>
          <span style={{ opacity: 0.6 }}>VALOR</span>
          <span style={{ background: AMBER, color: "#3b1d08", padding: "0 14px", borderRadius: 6, fontSize: 28 }}>{t >= T.cien ? val : "—"}</span>
          <span style={{ marginLeft: "auto", opacity: 0.8 }}>{found ? `${found} ✓` : ""}</span>
        </div>
        <div style={{ marginTop: 10 }}>
          {Array.from({ length: rows }).map((_, i) => {
            const one = found === 1;
            return (
              <div
                key={i + "-" + found}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 24,
                  lineHeight: "32px",
                  padding: "0 10px",
                  borderRadius: 6,
                  background: one ? (frozen > 0 ? `rgba(159,230,255,${0.3 + 0.3 * frozen})` : "rgba(243,168,92,0.85)") : "transparent",
                  color: one ? "#10201b" : undefined,
                  opacity: found ? 1 : 0,
                }}
              >
                <span>0x0{(0x21f2d0 + i * 0x1a4 + (one ? 0 : found * 7)).toString(16).toUpperCase()}</span>
                <span>
                  {val}
                  {one && frozen > 0 ? " ❄" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </Abs>
    </Abs>
  );
};

const ASM = ["mov  eax, [ebx+64]", "sub  eax, ecx", "cmp  eax, 0", "jle  0x1000F2A0", "mov  [ebx+64], eax"];
const ScreenAsm: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  return (
    <Abs style={{ left: 40, top: 54, right: 30, fontFamily: MONO, fontWeight: 800, fontSize: 34, lineHeight: 1.75, color: "#3b1d08" }}>
      {ASM.map((l, i) => {
        const o = ease(t, at + i * 0.22, 0.15);
        const active = t >= at + i * 0.22 && t < at + (i + 1) * 0.22 + 0.3;
        return (
          <div key={i} style={{ opacity: o, whiteSpace: "pre", background: active ? "rgba(60,25,5,0.15)" : "transparent", borderRadius: 6, paddingLeft: 8 }}>
            <span style={{ opacity: 0.5 }}>{(0x1000f290 + i * 4).toString(16).toUpperCase()} </span>
            {l}
          </div>
        );
      })}
    </Abs>
  );
};

// el nombre de la función se borra y queda una etiqueta aleatoria
const ScreenNames: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const p = ease(t, at, 0.5);
  const name = "DanoMonstruo";
  const label = "FUN_1000eaf0";
  const n = Math.round(p * name.length);
  const shown = label.slice(0, n) + name.slice(n);
  const scanX = ease(t, T.detective, 1.0, Easing.inOut(Easing.sin));
  return (
    <Abs style={{ inset: 0 }}>
      <Abs style={{ left: 46, top: 80, right: 30, fontFamily: MONO, fontWeight: 800, fontSize: 38, lineHeight: 1.75, color: "#3b1d08", whiteSpace: "pre" }}>
        <div>
          void <span style={{ background: p > 0 && p < 1 ? "rgba(232,68,63,0.3)" : p >= 1 ? "rgba(60,25,5,0.15)" : "transparent", color: p >= 1 ? "#3b1d08" : "#8a1f10", borderRadius: 6 }}>{shown}</span>(
        </div>
        <div>  long param_1,</div>
        <div>  long param_2,</div>
        <div>  int  param_3 )</div>
      </Abs>
      {t >= T.detective - 0.1 ? (
        <Abs style={{ left: 40 + scanX * 420, top: 170, transform: "rotate(-30deg)" }}>
          <svg width={200} height={200} viewBox="0 0 200 200">
            <circle cx={80} cy={80} r={58} fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={14} />
            <line x1={124} y1={124} x2={182} y2={182} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          </svg>
        </Abs>
      ) : null}
    </Abs>
  );
};

const MONSTERS: [string, number][] = [
  ["ZOMBI", 20],
  ["SARGENTO", 30],
  ["IMP", 60],
  ["DEMONIO", 150],
  ["CACODEMON", 400],
  ["BARÓN", 1000],
];
const ScreenTable: React.FC = () => {
  const { t } = useT();
  const hl = ease(t, T.sesenta2, 0.2);
  const changed = t >= T.uno - 0.05;
  return (
    <Abs style={{ left: 30, right: 30, top: 34, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#3b1d08" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, opacity: 0.6, padding: "0 16px 8px", borderBottom: "3px solid rgba(60,25,5,0.4)" }}>
        <span>MONSTRUO</span>
        <span>VIDA</span>
      </div>
      {MONSTERS.map(([m, v], i) => {
        const imp = m === "IMP";
        return (
          <div
            key={m}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "6px 16px",
              lineHeight: "50px",
              borderRadius: 8,
              background: imp ? `rgba(31,107,74,${0.9 * hl})` : "transparent",
              color: imp && hl > 0.5 ? CREAM : undefined,
              opacity: ease(t, T.buscas3 - 0.3 + i * 0.06, 0.15),
            }}
          >
            <span>{m}</span>
            <span style={{ display: "inline-block", transform: imp && changed ? `scale(${1 + 0.4 * clamp01(1 - (t - T.uno) / 0.3)})` : undefined, color: imp && changed ? "#ffe08a" : undefined }}>{imp && changed ? 1 : v}</span>
          </div>
        );
      })}
    </Abs>
  );
};

// ---------- mascota presentadora abajo ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.esto, g: "explain" },
  { at: T.llega, g: "shrug" },
  { at: T.la, g: "point" },
  { at: T.estamos, g: "explain" },
  { at: T.quieren, g: "cheer" },
  { at: T.paso1, g: "point" },
  { at: T.byte, g: "explain" },
  { at: T.meses, g: "cheer" },
  { at: T.paso2, g: "point" },
  { at: T.pega, g: "shrug" },
  { at: T.congelas, g: "point" },
  { at: T.invencible, g: "cheer" },
  { at: T.paso3, g: "point" },
  { at: T.problema, g: "shrug" },
  { at: T.detective, g: "explain" },
  { at: T.cambias, g: "point" },
  { at: T.punetazo, g: "cheer" },
  { at: T.hoy, g: "explain" },
  { at: T.programar, g: "point" },
  { at: T.pregunta, g: "shrug" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");

const Presenter: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const s = 0.5;
  const W = Math.ceil(1500 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.35, look: [0, -0.25], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 220, top: 1640, width: 440, height: 56, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(50,30,15,0.5), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: 1680 - H, transform: `translateY(${(1 - p) * 200}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo arriba: 1–3 palabras sobre una pastilla oscura, la clave en ámbar ----------
const KEY = new Set(
  ["doom", "codigo", "inversa", "persona", "ceros", "reves", "idea", "93", "niveles", "monstruos", "armas", "1", "archivos", "wad", "patrones", "editor", "2", "funciona", "100", "85", "casilla", "invencible", "3", "desensamblador", "nombres", "detective", "imp", "60", "uno", "punetazo", "gratis", "ghidra", "nsa", "ia", "maquina", "ideas", "comentarios", "sigueme"].map(norm),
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
    if (/[.?!,:;…]$/.test(w.w)) {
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
  if (i < 0 || t >= T.sigueme - 0.2) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", gap: 16, padding: "10px 28px", borderRadius: 22, background: "rgba(28,36,34,0.86)", boxShadow: "0 14px 40px rgba(40,25,10,0.35)" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w.replace(/[.,]$/, "")));
          const txt = w.w === "noticiasde.ia" ? w.w : w.w.replace(/[.:;¿?¡!…]+/g, "").replace(/,$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 58, letterSpacing: -1, color: said ? (key ? AMBER : CREAM) : "rgba(255,246,230,0.35)", whiteSpace: "nowrap", textShadow: said && key ? "0 0 24px rgba(243,168,92,0.55)" : "none" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({ at, children, style, rot = 0 }) => {
  const sp = useSp();
  const p = sp(at, 170, 12);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `scale(${0.5 + 0.5 * p}) rotate(${rot * p}deg)` }}>{children}</Abs>;
};
const Card: React.FC<{ children: React.ReactNode; w: number; h: number; label?: string; dark?: boolean }> = ({ children, w, h, label, dark }) => (
  <div style={{ width: w, height: h, borderRadius: 18, background: dark ? "#1d2a26" : "#fbf6ea", border: `5px solid ${INK}`, boxShadow: "0 18px 40px rgba(40,25,10,0.4)", overflow: "hidden", position: "relative" }}>
    {children}
    {label ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 24, color: dark ? CREAM : INK }}>{label}</div> : null}
  </div>
);
const BigNum: React.FC<{ at: number; n: string; top: number; color?: string; size?: number }> = ({ at, n, top, color = INK, size = 200 }) => {
  const sp = useSp();
  const p = sp(at, 200, 11);
  return (
    <Abs style={{ left: 0, right: 0, top, textAlign: "center", opacity: clamp01(p * 2), transform: `scale(${0.4 + 0.6 * p})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -8, color, textShadow: "0 8px 0 rgba(60,30,10,0.18)" }}>{n}</span>
    </Abs>
  );
};
const Gun: React.FC<{ w?: number }> = ({ w = 160 }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 160 96">
    <path d="M10 30 L120 30 L120 22 L150 22 L150 48 L70 48 L62 84 L38 84 L44 48 L10 48 Z" fill="#4a4c48" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={20} y={34} width={90} height={8} fill="#7b7e78" />
  </svg>
);
const MapIcon: React.FC<{ w?: number }> = ({ w = 160 }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 620 460">
    <path d={MAP_PATH} fill="rgba(31,107,74,0.3)" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
  </svg>
);
const Note: React.FC<{ w?: number }> = ({ w = 100 }) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <path d="M38 78 L38 20 L82 12 L82 66" stroke={INK} strokeWidth={9} fill="none" strokeLinejoin="round" />
    <ellipse cx={28} cy={78} rx={14} ry={11} fill={INK} />
    <ellipse cx={72} cy={68} rx={14} ry={11} fill={INK} />
  </svg>
);
const FileIcon: React.FC<{ w?: number; label: string }> = ({ w = 220, label }) => (
  <div style={{ width: w, height: w * 1.2, position: "relative" }}>
    <svg width={w} height={w * 1.2} viewBox="0 0 100 120" style={{ position: "absolute" }}>
      <path d="M8 6 L66 6 L92 32 L92 114 L8 114 Z" fill="#fbf6ea" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M66 6 L66 32 L92 32" fill="#e3d6bb" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.62, textAlign: "center", fontFamily: MONO, fontWeight: 900, fontSize: w * 0.15, color: INK }}>{label}</div>
  </div>
);
const Shield: React.FC<{ at: number }> = ({ at }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 180, 10);
  return (
    <Abs style={{ left: 540 - 130, top: 470, width: 260, height: 300, opacity: clamp01(p * 2) * (1 - ease(t, at + 1.0, 0.3)), transform: `scale(${0.3 + 0.7 * p})` }}>
      <svg width={260} height={300} viewBox="0 0 100 116">
        <path d="M50 4 L92 20 L88 64 Q80 98 50 112 Q20 98 12 64 L8 20 Z" fill={ICE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M30 58 L45 74 L72 42" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Abs>
  );
};
const Pow: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 260, 10);
  const pts = Array.from({ length: 16 })
    .map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 ? 70 : 130;
      return `${100 + Math.cos(a) * r},${100 + Math.sin(a) * r}`;
    })
    .join(" ");
  return (
    <Abs style={{ left: x - 140, top: y - 140, width: 280, height: 280, opacity: clamp01(p * 3) * (1 - ease(t, at + 1.0, 0.3)), transform: `scale(${0.2 + 0.8 * p}) rotate(-12deg)` }}>
      <svg width={280} height={280} viewBox="-30 -30 260 260">
        <polygon points={pts} fill="#FFD84A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: RED, WebkitTextStroke: `4px ${INK}` }}>¡POW!</div>
    </Abs>
  );
};

// ---------- escenas ----------
// 1. Gancho: Doom en el monitor, se "abre" y debajo no hay código
const S1: React.FC = () => {
  const { t } = useT();
  const open = ease(t, T.dentro - 0.1, 0.45, Easing.inOut(Easing.cubic));
  const cross = ease(t, T.codigo - 0.2, 0.35);
  return (
    <AbsoluteFill>
      <Monitor y={420} screenBg="#1b120a">
        <ScreenBinary at={T.dentro} speed={12} />
        {/* las dos mitades del juego se abren como puertas */}
        <Abs style={{ left: 0, top: 0, width: SCR_W / 2, height: SCR_H, overflow: "hidden", transform: `translateX(${-open * SCR_W * 0.42}px)` }}>
          <Abs style={{ left: 0, top: 0, width: SCR_W, height: SCR_H }}>
            <ScreenImg src="refs/doom/gameplay.png" pixel />
          </Abs>
        </Abs>
        <Abs style={{ left: SCR_W / 2, top: 0, width: SCR_W / 2, height: SCR_H, overflow: "hidden", transform: `translateX(${open * SCR_W * 0.42}px)` }}>
          <Abs style={{ left: -SCR_W / 2, top: 0, width: SCR_W, height: SCR_H }}>
            <ScreenImg src="refs/doom/gameplay.png" pixel />
          </Abs>
        </Abs>
        {/* sin código fuente: X roja */}
        <svg width={SCR_W} height={SCR_H} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={200} y1={110} x2={200 + 260 * cross} y2={110 + 250 * cross} stroke={RED} strokeWidth={30} strokeLinecap="round" />
          <line x1={460} y1={110} x2={460 - 260 * cross} y2={110 + 250 * cross} stroke={RED} strokeWidth={30} strokeLinecap="round" />
        </svg>
      </Monitor>
    </AbsoluteFill>
  );
};

// 2. Un juego nace como código legible → te llega en unos y ceros
const S2: React.FC = () => {
  const { t } = useT();
  const dis = ease(t, T.llega, 0.5);
  return (
    <AbsoluteFill>
      <Monitor y={420}>
        {t < T.un - 0.1 ? <ScreenBinary at={T.esto - 0.3} /> : <ScreenCode at={T.un} dissolve={dis} />}
        {dis > 0 ? <ScreenBinary at={T.llega + 0.2} /> : null}
        {/* lupa con flecha de vuelta: ingeniería inversa */}
        {t < T.un - 0.1 ? (
          <Pop at={T.inversa - 0.1} style={{ left: SCR_W / 2 - 120, top: SCR_H / 2 - 120, width: 240, height: 240 }}>
            <div style={{ width: 240, height: 240, borderRadius: 120, background: GREEN_SIGN, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Arrow dir="uturn" size={150} />
            </div>
          </Pop>
        ) : null}
      </Monitor>
      {/* la persona que escribe el código */}
      <Pop at={T.persona - 0.1} style={{ left: 60, top: 980, width: 200, height: 200 }}>
        <svg width={200} height={200} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill="#fbf6ea" stroke={INK} strokeWidth={5} />
          <circle cx={50} cy={38} r={15} fill={CHASSIS} stroke={INK} strokeWidth={4} />
          <path d="M22 82 Q50 52 78 82" fill={CHASSIS} stroke={INK} strokeWidth={4} />
        </svg>
      </Pop>
    </AbsoluteFill>
  );
};

// 3. Ir al revés: cartel de autopista que se da la vuelta
const S3: React.FC = () => {
  const { t } = useT();
  const flip = t >= T.reves - 0.05;
  const bulb = ease(t, T.idea - 0.1, 0.3);
  return (
    <Road>
      <Sign x={300} y={430} w={420} h={260} top="SALIDA" at={T.la}>
        <div style={{ fontSize: 64, letterSpacing: 4 }}>0101</div>
        <Arrow dir={flip ? "left" : "right"} size={110} />
      </Sign>
      <Sign x={780} y={430} w={420} h={260} top="DESTINO" at={T.la + 0.15}>
        {bulb > 0 ? (
          <svg width={150} height={150} viewBox="0 0 100 100" style={{ transform: `scale(${0.6 + 0.4 * bulb})` }}>
            <circle cx={50} cy={40} r={26} fill="#FFE07A" stroke="#f8f6ee" strokeWidth={6} style={{ filter: `drop-shadow(0 0 ${20 * bulb}px #FFE07A)` }} />
            <rect x={38} y={64} width={24} height={18} rx={4} fill="#f8f6ee" />
          </svg>
        ) : (
          <div style={{ fontSize: 56 }}>{"{ }"}</div>
        )}
      </Sign>
      {flip ? <Sparks at={T.reves} x={300} y={560} color="#FFE07A" n={12} dist={260} /> : null}
    </Road>
  );
};

// 4. Diciembre del 93: sale Doom y los fans quieren más
const S4: React.FC = () => {
  const { t } = useT();
  const up = ease(t, T.sale - 0.1, 0.4);
  return (
    <AbsoluteFill>
      {t < T.niveles - 0.1 ? <BigNum at={T.d93 - 0.1} n="1993" top={360 - up * 30} size={190} /> : null}
      <Abs style={{ left: 0, right: 0, top: 0, transform: `translateY(${(1 - up) * 140}px)`, opacity: ease(t, T.estamos, 0.3) }}>
        <Monitor y={520} s={1} screenBg="#000">
          <ScreenImg src="refs/doom/gameplay.png" pixel />
        </Monitor>
      </Abs>
      <Pop at={T.niveles - 0.05} rot={-8} style={{ left: 70, top: 380 }}>
        <Card w={260} h={210} label="NIVELES">
          <Abs style={{ left: 50, top: 18 }}>
            <MapIcon w={160} />
          </Abs>
        </Card>
      </Pop>
      <Pop at={T.monstruos - 0.05} rot={3} style={{ left: 410, top: 350 }}>
        <Card w={260} h={240} label="MONSTRUOS" dark>
          <Img src={staticFile("refs/doom/imp_t.png")} style={{ position: "absolute", left: 45, top: 6, width: 170, height: 178, objectFit: "contain" }} />
        </Card>
      </Pop>
      <Pop at={T.armas - 0.05} rot={9} style={{ left: 750, top: 380 }}>
        <Card w={260} h={210} label="ARMAS">
          <Abs style={{ left: 50, top: 40 }}>
            <Gun w={160} />
          </Abs>
        </Card>
      </Pop>
    </AbsoluteFill>
  );
};

// Pasos 1, 2 y 3: carretera con el cartel del paso
const StepScene: React.FC<{ n: number; at: number }> = ({ n, at }) => (
  <Road>
    <Sign x={540} y={430} w={560} h={300} top={`SALIDA ${n}`} at={at}>
      <div style={{ fontSize: 120, letterSpacing: 2, lineHeight: 1 }}>PASO {n}</div>
    </Sign>
    {[n - 1, n + 1]
      .filter((k) => k >= 1 && k <= 3)
      .map((k) => (
        <Sign key={k} x={k < n ? 120 : 960} y={500} w={200} h={150} at={at + 0.2} color="#2a5a43">
          <div style={{ fontSize: 46, opacity: 0.7 }}>{k}</div>
        </Sign>
      ))}
  </Road>
);
const SP1: React.FC = () => <StepScene n={1} at={T.paso1} />;
const SP2: React.FC = () => <StepScene n={2} at={T.paso2} />;
const SP3: React.FC = () => <StepScene n={3} at={T.paso3} />;

// 5. El archivo WAD: mapas y sonidos dentro → bytes → patrones → editor de niveles
const S5: React.FC = () => {
  const { t } = useT();
  const fly = (at: number, x0: number, y0: number) => {
    const p = ease(t, at, 0.7, Easing.in(Easing.cubic));
    return { left: x0 + (540 - x0) * p - 70, top: y0 + (700 - y0) * p - 70, opacity: 1 - ease(t, at + 0.6, 0.15), transform: `scale(${1 - 0.6 * p})` };
  };
  const inside = t >= T.byte - 0.15;
  const mapOn = t >= T.editor - 0.3;
  return (
    <AbsoluteFill>
      <Monitor y={420}>
        {!inside ? (
          <Abs style={{ left: SCR_W / 2 - 110, top: 60, transform: `scale(${0.6 + 0.4 * ease(t, T.todos, 0.3)})` }}>
            <FileIcon w={220} label="DOOM.WAD" />
          </Abs>
        ) : mapOn ? (
          <ScreenMap at={T.editor - 0.3} />
        ) : (
          <ScreenHex at={T.byte - 0.15} hl={ease(t, T.patrones - 0.2, 0.3)} />
        )}
      </Monitor>
      {!inside ? (
        <>
          <Abs style={fly(T.todos + 0.3, 140, 300)}>
            <Card w={140} h={140}>
              <Abs style={{ left: 10, top: 25 }}>
                <MapIcon w={120} />
              </Abs>
            </Card>
          </Abs>
          <Abs style={fly(T.todos + 0.55, 940, 330)}>
            <Card w={140} h={140}>
              <Abs style={{ left: 20, top: 20 }}>
                <Note w={100} />
              </Abs>
            </Card>
          </Abs>
          <Abs style={fly(T.todos + 0.8, 160, 1050)}>
            <Card w={140} h={140} dark>
              <Img src={staticFile("refs/doom/imp_t.png")} style={{ position: "absolute", left: 10, top: 8, width: 120, height: 124, objectFit: "contain" }} />
            </Card>
          </Abs>
        </>
      ) : null}
      {mapOn ? <Sparks at={T.editor} x={540} y={650} color={GREEN_SIGN} n={12} dist={420} /> : null}
    </AbsoluteFill>
  );
};

// 6. Escáner de memoria: 100 → 85 → una casilla → congelada
const S6: React.FC = () => {
  const { t } = useT();
  const fr = ease(t, T.congelas, 0.4);
  return (
    <AbsoluteFill>
      <Monitor y={420} shake={clamp01(1 - Math.abs(t - T.ochenta + 0.1) / 0.25)} screenBg="#1d2a26">
        <ScreenScanner />
        {fr > 0 ? <Abs style={{ inset: 0, boxShadow: `inset 0 0 ${80 * fr}px rgba(159,230,255,${0.7 * fr})`, borderRadius: 40 }} /> : null}
      </Monitor>
      {t >= T.invencible - 0.1 ? <Shield at={T.invencible - 0.1} /> : null}
      {t >= T.invencible ? <Sparks at={T.invencible} x={540} y={620} color={ICE} n={16} dist={420} /> : null}
    </AbsoluteFill>
  );
};

// 7. Desensamblador → se pierden los nombres → detective
const S7: React.FC = () => {
  const { t } = useT();
  const stage = t >= T.problema - 0.2 ? 2 : t >= T.desens - 0.1 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Monitor y={420}>
        {stage === 0 ? <ScreenBinary at={T.paso3 + 0.6} speed={10} /> : stage === 1 ? <ScreenAsm at={T.traduce} /> : <ScreenNames at={T.pierden} />}
      </Monitor>
    </AbsoluteFill>
  );
};

// 8. El imp tiene 60 de vida → tabla de monstruos → 60 por 1 → muere de un puñetazo
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const table = t >= T.buscas3 - 0.3 && t < T.muere - 0.15;
  const back = t >= T.muere - 0.15;
  const pImp = sp(T.imp - 0.15, 160, 12);
  const knock = ease(t, T.punetazo + 0.05, 0.6, Easing.in(Easing.cubic));
  const hpP = sp(T.sesenta - 0.1, 200, 11);
  return (
    <AbsoluteFill>
      {table ? (
        <Monitor y={420}>
          <ScreenTable />
        </Monitor>
      ) : (
        <>
          <div style={{ position: "absolute", left: 540 - 380, top: 470, width: 760, height: 620, borderRadius: "50%", background: "radial-gradient(circle, rgba(232,68,63,0.35), transparent 65%)" }} />
          <Abs
            style={{
              left: 540 - 300,
              top: 430,
              width: 600,
              height: 630,
              opacity: clamp01(pImp * 2) * (1 - knock * 0.9),
              transform: `translate(${knock * 380}px, ${knock * -120}px) rotate(${knock * 70}deg) scale(${0.6 + 0.4 * pImp})`,
              filter: back ? `sepia(0.4) saturate(${1 + knock * 2}) hue-rotate(-20deg)` : undefined,
            }}
          >
            <Img src={staticFile("refs/doom/imp_t.png")} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 20px 30px rgba(40,20,10,0.5))" }} />
          </Abs>
          {/* vida del imp */}
          <Abs style={{ right: 70, top: 440, opacity: clamp01(hpP * 2), transform: `scale(${0.5 + 0.5 * hpP}) rotate(6deg)` }}>
            <div style={{ padding: "10px 26px", borderRadius: 20, background: back ? "#1f6b4a" : RED, border: `6px solid ${INK}`, fontFamily: SANS, fontWeight: 900, fontSize: 84, color: CREAM, boxShadow: "0 16px 30px rgba(40,20,10,0.35)" }}>
              ♥ {back ? 1 : 60}
            </div>
          </Abs>
          {back ? <Pow at={T.punetazo - 0.05} x={420} y={760} /> : null}
        </>
      )}
    </AbsoluteFill>
  );
};

// 9. Hoy: Ghidra (de la NSA) y agentes de IA que hacen la parte pesada
const S9: React.FC = () => {
  const { t } = useT();
  const ai = t >= T.agentes - 0.15;
  return (
    <AbsoluteFill>
      <Monitor y={420} screenBg={ai ? undefined : "#fbfbf8"}>
        {!ai ? (
          <Abs style={{ inset: 0, transform: `scale(${1 + 0.05 * ease(t, T.nsa - 0.1, 0.4)})` }}>
            <ScreenImg src="refs/doom/ghidra_nsa.png" fit="contain" bg="#fbfbf8" />
          </Abs>
        ) : (
          <Abs style={{ left: 30, right: 30, top: 30, fontFamily: MONO, fontWeight: 800, fontSize: 28, lineHeight: "44px", color: "#3b1d08" }}>
            {["DanoMonstruo", "MoverJugador", "AbrirPuerta", "Disparar", "CargarNivel", "RecogerVida", "SonidoImp", "Guardar", "PintarHUD"].map((n, i) => {
              const at = T.agentes + i * 0.17;
              const done = t >= at;
              return (
                <div key={n} style={{ display: "flex", justifyContent: "space-between", padding: "0 10px", borderRadius: 6, background: done && t < at + 0.25 ? "rgba(31,107,74,0.25)" : "transparent" }}>
                  <span style={{ opacity: 0.55 }}>FUN_1000{(0xa10 + i * 0x1c4).toString(16)}</span>
                  <span style={{ color: done ? "#1f6b4a" : "transparent" }}>→ {n} ✓</span>
                </div>
              );
            })}
          </Abs>
        )}
      </Monitor>
      {/* mini agentes: la mascota en pequeño corriendo por encima del monitor */}
      {ai ? <MiniAgents at={T.agentes} /> : null}
    </AbsoluteFill>
  );
};
const MiniAgents: React.FC<{ at: number }> = ({ at }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 1080, 300);
    [0, 1, 2].forEach((i) => {
      const lt = t - at - i * 0.25;
      if (lt < 0) return;
      const x = ((lt * 420 + i * 120) % 1240) - 80;
      mascot(c, { x, y: 280, s: 0.22, t: t + i, talk: 0.4, blink: blinkAt(t, i), ...GEST.cheer(t + i) });
    });
  });
  return <canvas ref={ref} width={1080} height={300} style={{ position: "absolute", left: 0, top: 1000 }} />;
};

// 10. Programar = ideas → código máquina; ingeniería inversa = al revés
const S10: React.FC = () => {
  const { t } = useT();
  return (
    <Road>
      <Sign x={540} y={400} w={760} h={190} top="PROGRAMAR" at={T.programar}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 64 }}>
          IDEAS <Arrow dir="right" size={110} /> 0101
        </div>
      </Sign>
      {t >= T.la2 - 0.2 ? (
        <Sign x={540} y={640} w={760} h={190} top="INGENIERÍA INVERSA" at={T.la2 - 0.1} color="#b8622b">
          <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 64 }}>
            IDEAS <Arrow dir="left" size={110} /> 0101
          </div>
        </Sign>
      ) : null}
      {t >= T.ideas2 ? <Sparks at={T.ideas2} x={540} y={735} color="#FFE07A" n={14} dist={380} /> : null}
    </Road>
  );
};

// 11. ¿Qué juego abrirías tú?
const S11: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.abririas - 0.2, 200, 9);
  return (
    <AbsoluteFill>
      <Monitor y={420}>
        <Abs style={{ inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: "#3b1d08", transform: `scale(${0.4 + 0.6 * p}) rotate(${Math.sin(t * 3) * 6}deg)`, opacity: clamp01(p * 2) }}>?</div>
        </Abs>
      </Monitor>
    </AbsoluteFill>
  );
};

// 12. Sígueme: móvil con el perfil (la mascota de avatar)
const S12: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.78)", transformOrigin: "50% 18%" }}>
      <FollowPhone tIn={T.sigueme - 0.2} tTap={T.sigueme + 1.1} top={460} />
    </Abs>
  </AbsoluteFill>
);

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.esto - 0.25 },
  { C: S3, from: T.la - 0.3 },
  { C: S4, from: T.estamos - 0.3 },
  { C: SP1, from: T.paso1 - 0.25 },
  { C: S5, from: T.todos - 0.3 },
  { C: SP2, from: T.paso2 - 0.25 },
  { C: S6, from: T.buscas - 0.3 },
  { C: SP3, from: T.paso3 - 0.25 },
  { C: S7, from: T.paso3 + 0.55 },
  { C: S8, from: T.sabes - 0.3 },
  { C: S9, from: T.hoy - 0.3 },
  { C: S10, from: T.programar - 0.3 },
  { C: S11, from: T.pregunta - 0.5 },
  { C: S12, from: T.sigueme - 0.3 },
];
export const SCENE_STARTS = SCENES.map((s) => s.from);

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

export const DoomReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + TAIL - t) / 0.45));
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.from - 0.1) / 0.18), 0);
  return (
    <AbsoluteFill style={{ background: "#e6d6ba" }}>
      <PaperBg />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <TopWords />
      <Presenter />
      <Abs style={{ top: 1700, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: INK, letterSpacing: 1, opacity: 0.8 }}>noticiasde.ia</div>
      </Abs>
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,240,210,${flash * 0.18})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/doom.wav")} />
    </AbsoluteFill>
  );
};
