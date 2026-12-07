// Vídeo: "Dani le manda a Iker una foto" = el modelo OSI capa a capa (2026-11-10). ~143 s, voz Emilio.
// Recreado de la referencia DePIBZHsWId (OSI model explained): mundo isométrico oscuro con losas con forma de móvil
// apiladas (una por capa), trozos de foto como cubos azules, etiquetas IP/MAC, servidor y router, globo con la ruta.
// Todo en CSS 3D (preserve-3d) para que el render sea rápido con --gl=angle.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Img, Easing, interpolate, staticFile } from "remotion";
import { geoOrthographic, geoPath, geoInterpolate, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { World, G, Flat, Bill, Box, Glass, Slab, Cube, Cam } from "./world";
import timingJson from "../osi.timing.json";
import envJson from "../osi.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.6;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  pulsa: A("pulsa"),
  segundo0: A("segundo", 0),
  viendo: A("viendo"),
  pero0: A("pero", 0),
  siete0: A("siete", 0),
  ingenieros: A("ingenieros", 0),
  osi0: A("osi", 0),
  vamos: A("vamos"),
  L7: A("capa", 0),
  mensajes: A("mensajes"),
  dice: A("dice"),
  quiero: A("quiero"),
  protocolos: A("protocolos"),
  http: A("http"),
  dns: A("dns"),
  L6: A("capa", 2),
  comprime: A("comprime"),
  cifra: A("cifra"),
  empaquetada: A("empaquetada"),
  candado: A("candado"),
  L5: A("capa", 3),
  servidor: A("servidor"),
  tokio0: A("tokio", 0),
  conversacion: A("conversacion"),
  llamada: A("llamada"),
  L4: A("capa", 4),
  corta: A("corta"),
  numero: A("numero"),
  trocitos: A("trocitos"),
  tcp0: A("tcp", 0),
  pierde0: A("pierde", 0),
  pedir: A("pedir"),
  videollamada: A("videollamada"),
  udp: A("udp"),
  perdidos: A("perdidos"),
  L3: A("capa", 5),
  etiqueta0: A("etiqueta", 0),
  ip0: A("ip", 0),
  final: A("final"),
  L2: A("capa", 6),
  router0: A("router", 0),
  segunda: A("segunda"),
  mac: A("mac"),
  llevalo: A("llevalo"),
  L1: A("capa", 7),
  deja: A("deja"),
  ondas: A("ondas"),
  cables: A("cables"),
  fibra: A("fibra"),
  unos: A("unos"),
  routers: A("routers"),
  deciden: A("deciden"),
  tokio1: A("tokio", 1),
  fijate: A("fijate"),
  paq1: A("paquete", 1),
  paq2: A("paquete", 2),
  paq3: A("paquete", 3),
  encap: A("encapsulacion"),
  tokio2: A("tokio", 2),
  reves: A("reves"),
  senales1: A("senales", 1),
  etiquetas: A("etiquetas"),
  ordenan: A("ordenan"),
  abre: A("abre"),
  ensena: A("ensena"),
  mono1: A("mono", 0),
  llega1: A("llega", 0),
  senal: A("senal"),
  routerQ: A("router", 1),
  pierde1: A("pierde", 1),
  faltan: A("faltan"),
  error: A("error"),
  siendo: A("siendo"),
  tcp1: A("tcp", 1),
  osi1: A("osi", 1),
  siete1: A("siete", 1),
  siete2: A("siete", 2),
  segundo2: A("segundo", 2),
  vea: A("vea", 1),
  sigueme: A("sigueme"),
};
const TROUBLE = T.llega1 - 0.75;
const TOK: [number, number][] = [
  [T.tokio2 - 0.15, 1],
  [T.senales1, 2],
  [T.etiquetas, 3],
  [T.ordenan - 0.3, 4],
  [T.abre - 0.3, 6],
  [T.ensena - 0.3, 7],
];
const tokyoTop = (t: number) => TOK.reduce((a, [at, L]) => (t >= at - 0.1 ? L : a), 1);
const LS: Record<number, number> = { 7: T.L7, 6: T.L6, 5: T.L5, 4: T.L4, 3: T.L3, 2: T.L2, 1: T.L1 };
export const CUTS = [T.siete0 - 0.3, T.L7, T.L6, T.L5, T.L4, T.L3, T.L2, T.L1, T.ondas - 0.15, T.unos - 0.2, T.fijate - 0.15, T.tokio2 - 0.15, TROUBLE, T.siendo - 0.1, T.siete1 - 0.15, T.sigueme - 0.15];

const TEAL = "#3FD6CB";
const TEAL2 = "#2BB5AC";
const INK = "#E8F1F6";
const DIM = "#7F93A6";
const BLUE = "#2F7BE0";
const RED = "#FF4D5E";
const PANEL = "#0F1823";

const NAMES: Record<number, [string, string]> = {
  7: ["APLICACIÓN", "la app pide enviarla"],
  6: ["PRESENTACIÓN", "comprimir · cifrar"],
  5: ["SESIÓN", "abrir la conversación"],
  4: ["TRANSPORTE", "cortar · numerar · reenviar"],
  3: ["RED", "la dirección final"],
  2: ["ENLACE DE DATOS", "la siguiente parada"],
  1: ["FÍSICA", "bits que viajan"],
};

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const FOTO = staticFile("osi/foto.png");
const NOISE = staticFile("osi/noise.png");

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const inR = (t: number, a: number, b: number) => t >= a && t < b;
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(ease(t, a, fi), 1 - ease(t, b - fo, fo));

// ---------------- iconos SVG ----------------
const Ico: React.FC<{ k: string; s?: number; c?: string }> = ({ k, s = 34, c = INK }) => {
  const p = { fill: "none", stroke: c, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24">
      {k === "lock" && (
        <>
          <rect x="5" y="11" width="14" height="10" rx="2" {...p} />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" {...p} />
        </>
      )}
      {k === "check" && <path d="M5 12.5l4.2 4.2L19 7" {...p} strokeWidth={3} />}
      {k === "phone" && <path d="M6.6 3.5l3 3.2-1.8 2.3a12 12 0 0 0 7.2 7.2l2.3-1.8 3.2 3-1.9 2.6C12 19.6 4.4 12 3.9 5.4z" {...p} />}
      {k === "globe" && (
        <>
          <circle cx="12" cy="12" r="9" {...p} />
          <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" {...p} />
        </>
      )}
      {k === "chat" && <path d="M4 5h16v11H9l-5 4z" {...p} />}
      {k === "mail" && (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" {...p} />
          <path d="M3 7l9 6 9-6" {...p} />
        </>
      )}
      {k === "pin" && (
        <>
          <path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" {...p} />
          <circle cx="12" cy="9" r="2.5" {...p} />
        </>
      )}
      {k === "send" && <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" {...p} strokeWidth={3} />}
      {k === "user" && (
        <>
          <circle cx="12" cy="8" r="4" fill={c} />
          <path d="M4 21a8 8 0 0 1 16 0z" fill={c} />
        </>
      )}
      {k === "retry" && <path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4" {...p} strokeWidth={2.6} />}
      {k === "wifi" && <path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9 9 0 0 1 12.4 0M9 16a4.5 4.5 0 0 1 6 0M12 19.5h.01" {...p} strokeWidth={2.6} />}
      {k === "x" && <path d="M6 6l12 12M18 6L6 18" {...p} strokeWidth={3} />}
      {k === "wave" && <path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0" {...p} />}
      {k === "route" && (
        <>
          <circle cx="5" cy="18" r="2.2" {...p} />
          <circle cx="19" cy="6" r="2.2" {...p} />
          <path d="M7 17l4-6 2 3 4-6" {...p} />
        </>
      )}
      {k === "cubes" && (
        <>
          <rect x="3" y="3" width="8" height="8" {...p} />
          <rect x="13" y="3" width="8" height="8" {...p} />
          <rect x="3" y="13" width="8" height="8" {...p} />
          <rect x="13" y="13" width="8" height="8" {...p} />
        </>
      )}
      {k === "tag" && (
        <>
          <path d="M3 12V4h8l10 10-8 8z" {...p} />
          <circle cx="7.5" cy="7.5" r="1.5" {...p} />
        </>
      )}
      {k === "bolt" && <path d="M13 2L4 14h7l-1 8 9-12h-7z" {...p} />}
    </svg>
  );
};

// chip con texto mono
const Chip: React.FC<{ children: React.ReactNode; c?: string; bg?: string; s?: number; icon?: string; ic?: string }> = ({ children, c = INK, bg = "rgba(12,20,30,0.92)", s = 26, icon, ic }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: `${s * 0.3}px ${s * 0.6}px`, background: bg, border: "2px solid rgba(160,200,220,0.28)", borderRadius: s * 0.45, fontFamily: MONO, fontWeight: 700, fontSize: s, color: c, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
    {icon ? <Ico k={icon} s={s * 1.15} c={ic ?? c} /> : null}
    {children}
  </div>
);

// etiqueta de dirección (IP / MAC)
const AddrLabel: React.FC<{ kind: "IP" | "MAC"; addr: string; sub?: string; s?: number }> = ({ kind, addr, sub, s = 30 }) => (
  <div style={{ background: "#F4F7FA", borderRadius: s * 0.3, padding: `${s * 0.25}px ${s * 0.5}px`, boxShadow: "0 12px 30px rgba(0,0,0,0.55)", fontFamily: MONO, color: "#0B1622", transform: "rotate(-3deg)" }}>
    <div style={{ fontSize: s, fontWeight: 800, display: "flex", gap: s * 0.4, alignItems: "center" }}>
      <span style={{ color: "#5A6B7C" }}>{kind}</span>
      <span>→ {addr}</span>
    </div>
    {sub ? (
      <div style={{ fontSize: s * 0.62, fontWeight: 600, color: "#3A4B5C", display: "flex", gap: 10, alignItems: "center", marginTop: 2 }}>
        {sub}
        <span style={{ background: TEAL, color: "#062421", padding: "1px 8px", borderRadius: 5, fontWeight: 800 }}>FINAL</span>
      </div>
    ) : null}
  </div>
);

// ---------------- móvil 2D (gancho y final) ----------------
const Phone2D: React.FC<{ who: string; owner: string; w?: number; photo?: number; sent?: number; incoming?: boolean; tap?: number; loading?: number }> = ({ who, owner, w = 470, photo = 1, sent = 0, incoming, tap = 0, loading = 0 }) => {
  const h = w * 1.86;
  const k = w / 470;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: "50%", top: -58 * k, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8 * k, padding: `${6 * k}px ${14 * k}px`, background: "#121C27", border: "2px solid rgba(160,200,220,0.3)", borderRadius: 10 * k, fontFamily: SANS, fontWeight: 800, fontSize: 24 * k, color: INK }}>
        <Ico k="user" s={22 * k} c={INK} />
        {owner}
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: 70 * k, background: "linear-gradient(180deg,#152130,#0D151F)", border: `${4 * k}px solid rgba(90,200,200,0.35)`, boxShadow: `0 40px 120px rgba(0,0,0,0.7), 0 0 60px rgba(63,214,203,0.12)` }} />
      <div style={{ position: "absolute", left: 34 * k, right: 34 * k, top: 40 * k, display: "flex", alignItems: "center", gap: 14 * k, paddingBottom: 18 * k, borderBottom: "2px solid rgba(255,255,255,0.08)" }}>
        <div style={{ width: 54 * k, height: 54 * k, borderRadius: "50%", background: "#2A3A4C", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Ico k="user" s={30 * k} c="#8FA4B8" />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 * k, color: INK }}>{who}</div>
      </div>
      {!incoming ? (
        <div style={{ position: "absolute", left: 34 * k, top: 150 * k, padding: `${12 * k}px ${20 * k}px`, background: "#1C2A3A", borderRadius: 20 * k, fontFamily: SANS, fontWeight: 600, fontSize: 26 * k, color: INK }}>¿qué me ibas a enseñar?</div>
      ) : null}
      {/* foto */}
      {photo > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 34 * k,
            top: incoming ? 160 * k : lerp(430, 250, sent) * k,
            width: lerp(400, 300, sent) * k,
            height: lerp(400, 300, sent) * k,
            borderRadius: 22 * k,
            overflow: "hidden",
            border: `${4 * k}px solid ${sent > 0.5 || incoming ? "#2A6FD0" : "rgba(255,255,255,0.15)"}`,
            opacity: photo,
            transform: `scale(${0.85 + 0.15 * photo})`,
            boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
          }}
        >
          <Img src={FOTO} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ) : null}
      {loading > 0 ? (
        <div style={{ position: "absolute", right: 34 * k, top: 160 * k, width: 300 * k, height: 300 * k, borderRadius: 22 * k, border: `${4 * k}px dashed ${RED}`, opacity: loading }} />
      ) : null}
      {/* barra de mensaje */}
      <div style={{ position: "absolute", left: 30 * k, right: 30 * k, bottom: 34 * k, display: "flex", alignItems: "center", gap: 14 * k }}>
        <div style={{ flex: 1, height: 70 * k, borderRadius: 35 * k, background: "#1A2634", fontFamily: SANS, fontSize: 26 * k, color: "#61768A", display: "flex", alignItems: "center", paddingLeft: 26 * k }}>Mensaje</div>
        <div style={{ position: "relative", width: 76 * k, height: 76 * k, borderRadius: "50%", background: TEAL2, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - Math.sin(clamp01(tap) * Math.PI) * 0.2})` }}>
          <Ico k="send" s={40 * k} c="#06201E" />
          {tap > 0 && tap < 1 ? <div style={{ position: "absolute", inset: -40 * tap * k, borderRadius: "50%", border: `${4 * k}px solid ${TEAL}`, opacity: 1 - tap }} /> : null}
        </div>
      </div>
    </div>
  );
};

// ---------------- fondo que cambia por bloque ----------------
const TINTS: [number, string, string][] = [
  [0, "#0E3B44", "#1B2C55"],
  [T.L7, "#0E4A4A", "#162447"],
  [T.L6, "#2E1F5C", "#0F3348"],
  [T.L5, "#103A6B", "#21304F"],
  [T.L4, "#1F2B6E", "#0E3E48"],
  [T.L3, "#0D4A3C", "#1C2850"],
  [T.L2, "#4A3410", "#18304A"],
  [T.L1, "#0B4660", "#20224F"],
  [T.unos - 0.2, "#0A2E66", "#0B3F52"],
  [T.fijate, "#203060", "#123C44"],
  [T.tokio2, "#5A1430", "#1A2550"],
  [TROUBLE, "#5A1018", "#1D2235"],
  [T.siendo, "#0E4A4A", "#1E2A5A"],
  [T.siete1, "#0E4048", "#2A2060"],
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, p: number) => {
  const x = hex(a);
  const y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], p))).join(",")})`;
};
const tintAt = (t: number): [string, string] => {
  let i = 0;
  for (let k = 0; k < TINTS.length; k++) if (t >= TINTS[k][0]) i = k;
  const prev = TINTS[Math.max(0, i - 1)];
  const cur = TINTS[i];
  const p = i === 0 ? 1 : ease(t, cur[0], 0.9);
  return [mix(prev[1], cur[1], p), mix(prev[2], cur[2], p)];
};
const Bg: React.FC = () => {
  const { t } = useT();
  const [a, b] = tintAt(t);
  return (
    <AbsoluteFill style={{ background: "#070C12", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -500 + Math.sin(t * 0.25) * 160, top: -200 + Math.cos(t * 0.21) * 140, width: 1700, height: 1500, borderRadius: "50%", background: `radial-gradient(circle, ${a} 0%, transparent 62%)`, opacity: 0.8 }} />
      <div style={{ position: "absolute", left: 100 + Math.cos(t * 0.19) * 180, top: 900 + Math.sin(t * 0.23) * 120, width: 1600, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${b} 0%, transparent 60%)`, opacity: 0.75 }} />
      {/* anillos concéntricos suaves como la referencia */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: 540 - (380 + i * 220), top: 760 - (380 + i * 220), width: (380 + i * 220) * 2, height: (380 + i * 220) * 2, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.025)", transform: `scale(${1 + Math.sin(t * 0.5 + i) * 0.015})` }} />
      ))}
      {/* motas */}
      {Array.from({ length: 26 }).map((_, i) => {
        const x = (rnd(i) * 1080 + t * (6 + rnd(i + 9) * 10)) % 1080;
        const y = (rnd(i + 40) * 1920 - t * (8 + rnd(i + 3) * 14) + 1920 * 4) % 1920;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 3 + rnd(i + 7) * 4, height: 3 + rnd(i + 7) * 4, borderRadius: "50%", background: "rgba(150,230,240,0.35)", filter: "blur(1px)" }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------------- cámara ----------------
const SG = 80; // separación entre losas
const SW = 520;
const SD = 900;
const topZ = (L: number) => (L - 1) * SG + 25;
type K = [number, Partial<Cam>, number?];
const ISO = { rx: 56, rz: -36 };
const KEYS: K[] = [
  [0, { fx: 0, fy: 0, fz: topZ(7), s: 0.9, rx: 0, rz: 0, cy: 720 }],
  [T.siete0 + 0.1, { fx: 0, fy: 0, fz: 280, s: 0.62, ...ISO, cy: 760 }, 1.4],
  [T.osi0, { fx: -330, fy: 160, fz: 260, s: 0.56, rx: 52, rz: -30, cy: 780 }, 1.2],
  [T.L7 - 0.1, { fx: 0, fy: 40, fz: topZ(7) + 60, s: 0.9, rx: 50, rz: -32, cy: 840 }, 0.9],
  [T.protocolos, { fx: 30, fy: 120, fz: topZ(7) + 40, s: 0.95, rx: 54, rz: -40, cy: 860 }, 1.2],
  [T.L6 - 0.1, { fx: 0, fy: 0, fz: topZ(6) + 120, s: 0.95, rx: 46, rz: -28, cy: 760 }, 0.9],
  [T.empaquetada, { fx: 0, fy: 0, fz: topZ(6) + 30, s: 0.95, rx: 56, rz: -40, cy: 780 }, 0.9],
  [T.L5 - 0.1, { fx: 200, fy: -280, fz: topZ(5) + 80, s: 0.62, rx: 54, rz: -34, cy: 820 }, 0.9],
  [T.conversacion, { fx: 260, fy: -380, fz: topZ(5) + 100, s: 0.58, rx: 50, rz: -44, cy: 840 }, 1.2],
  [T.L4 - 0.1, { fx: 0, fy: 0, fz: topZ(4) + 40, s: 1.0, rx: 52, rz: -38, cy: 860 }, 0.9],
  [T.tcp0, { fx: 0, fy: 30, fz: topZ(4) + 40, s: 0.86, rx: 56, rz: -34, cy: 940 }, 0.9],
  [T.L3 - 0.1, { fx: 0, fy: 0, fz: topZ(3) + 120, s: 1.0, rx: 54, rz: -40, cy: 800 }, 0.9],
  [T.ip0, { fx: -80, fy: -60, fz: topZ(3) + 190, s: 1.05, rx: 50, rz: -34, cy: 820 }, 1.0],
  [T.L2 - 0.1, { fx: 20, fy: 160, fz: topZ(2) + 160, s: 0.6, rx: 56, rz: -36, cy: 820 }, 0.9],
  [T.llevalo, { fx: 80, fy: 220, fz: topZ(2) + 120, s: 0.6, rx: 58, rz: -42, cy: 840 }, 1.0],
  [T.L1 - 0.1, { fx: 0, fy: 0, fz: topZ(1) + 200, s: 0.95, rx: 50, rz: -36, cy: 820 }, 0.9],
  [T.fijate - 0.1, { fx: -150, fy: 150, fz: 190, s: 1.0, rx: 58, rz: -40, cy: 760 }, 0.6],
  [T.encap, { fx: -170, fy: 170, fz: 210, s: 0.9, rx: 52, rz: -24, cy: 760 }, 1.0],
  [T.tokio2 - 0.1, { fx: 0, fy: 0, fz: topZ(1) + 200, s: 0.8, rx: 54, rz: -36, cy: 820 }, 0.8],
  [T.senales1, { fz: topZ(2) + 200, rz: -32 }, 0.6],
  [T.etiquetas, { fz: topZ(3) + 200, rz: -38 }, 0.6],
  [T.ordenan - 0.3, { fz: topZ(4) + 120, s: 0.9, rz: -34 }, 0.6],
  [T.abre - 0.3, { fz: topZ(6) + 150, s: 0.85, rz: -38 }, 0.6],
  [T.ensena - 0.3, { fz: topZ(7), s: 0.8 }, 0.6],
  [TROUBLE, { fx: -330, fy: 160, fz: 250, s: 0.58, rx: 50, rz: -30, cy: 780 }, 0.9],
  [T.siendo - 0.1, { fx: -330, fy: 160, fz: 250, s: 0.58, rx: 44, rz: -26, cy: 780 }, 1.0],
];
const camAt = (t: number): Cam => {
  let c: Cam = { fx: 0, fy: 0, fz: 0, s: 1, rx: 0, rz: 0, cy: 760 };
  for (const [kt, kc, dur = 0.9] of KEYS) {
    if (t < kt) break;
    const p = ease(t, kt, dur, Easing.inOut(Easing.cubic));
    const target = { ...c, ...kc };
    c = {
      fx: lerp(c.fx, target.fx, p),
      fy: lerp(c.fy, target.fy, p),
      fz: lerp(c.fz, target.fz, p),
      s: lerp(c.s, target.s, p),
      rx: lerp(c.rx, target.rx, p),
      rz: lerp(c.rz, target.rz, p),
      cy: lerp(c.cy, target.cy, p),
    };
  }
  // la cámara respira
  const br = clamp01((t - T.siete0) / 1.5);
  return { ...c, rz: c.rz + Math.sin(t * 0.35) * 2.5 * br, rx: c.rx + Math.sin(t * 0.27 + 1) * 1.5 * br, s: c.s * (1 + Math.sin(t * 0.4) * 0.012) };
};

// ---------------- contenido del mundo ----------------
const curLayer = (t: number) => {
  if (t < T.L7 || t >= T.tokio2 - 0.15) return 8;
  let c = 7;
  for (let L = 7; L >= 1; L--) if (t >= LS[L] - 0.15) c = L;
  return c;
};

const FloorGrid: React.FC = () => (
  <Flat
    x={-3000}
    y={-3000}
    z={-2}
    w={6000}
    h={6000}
    style={{
      backgroundImage: "linear-gradient(rgba(120,190,220,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(120,190,220,0.10) 2px, transparent 2px)",
      backgroundSize: "150px 150px",
      WebkitMaskImage: "radial-gradient(circle, black 18%, transparent 58%)",
      maskImage: "radial-gradient(circle, black 18%, transparent 58%)",
    }}
  />
);

// interfaz de chat dibujada sobre la losa de arriba
const SlabChat: React.FC<{ who: string; photo: number; sending?: number }> = ({ who, photo, sending = 0 }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 40, display: "flex", alignItems: "center", gap: 14, paddingBottom: 18, borderBottom: "2px solid rgba(255,255,255,0.08)" }}>
      <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#2A3A4C", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Ico k="user" s={30} c="#8FA4B8" />
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: INK }}>{who}</div>
    </div>
    <div style={{ position: "absolute", left: 40, top: 150, padding: "12px 20px", background: "#1C2A3A", borderRadius: 20, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: INK }}>¿qué me ibas a enseñar?</div>
    {photo > 0 ? (
      <div style={{ position: "absolute", right: 40, top: 250, width: 300, height: 300, borderRadius: 22, overflow: "hidden", border: "4px solid #2A6FD0", opacity: photo }}>
        <Img src={FOTO} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    ) : null}
    {sending > 0 ? (
      <div style={{ position: "absolute", right: 40, top: 570, width: 300, height: 10, borderRadius: 5, background: "#1A2634", overflow: "hidden" }}>
        <div style={{ width: `${sending * 100}%`, height: "100%", background: TEAL }} />
      </div>
    ) : null}
    <div style={{ position: "absolute", left: 36, right: 36, bottom: 40, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ flex: 1, height: 74, borderRadius: 37, background: "#1A2634", fontFamily: SANS, fontSize: 28, color: "#61768A", display: "flex", alignItems: "center", paddingLeft: 26 }}>Mensaje</div>
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: TEAL2, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Ico k="send" s={40} c="#06201E" />
      </div>
    </div>
  </div>
);

// número grande grabado en la losa
const BigNum: React.FC<{ n: number | string; op: number; c?: string }> = ({ n, op, c = TEAL }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: -40, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 560, lineHeight: 1, color: c, opacity: 0.22 * op }}>{n}</div>
);

// foto que se cifra: mosaico desordenado → ruido
const PhotoCrypt: React.FC<{ size: number; shuffle: number; noise: number }> = ({ size, shuffle, noise }) => {
  const N = 4;
  const cell = size / N;
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: 18, overflow: "hidden", border: `5px solid ${noise > 0.5 ? "#3B86F0" : "rgba(255,255,255,0.75)"}`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)", background: "#0B1622" }}>
      {Array.from({ length: N * N }).map((_, i) => {
        const cx = i % N;
        const cyy = Math.floor(i / N);
        const j = Math.floor(rnd(i + 5) * N * N);
        const tx = (j % N) * cell;
        const ty = Math.floor(j / N) * cell;
        const x = lerp(cx * cell, tx, shuffle);
        const y = lerp(cyy * cell, ty, shuffle);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: cell - (shuffle > 0 ? 3 : 0),
              height: cell - (shuffle > 0 ? 3 : 0),
              backgroundImage: `url(${FOTO})`,
              backgroundSize: `${size}px ${size}px`,
              backgroundPosition: `${-cx * cell}px ${-cyy * cell}px`,
              transform: `rotate(${(rnd(i) - 0.5) * 30 * shuffle * (1 - noise)}deg)`,
            }}
          />
        );
      })}
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${NOISE})`, backgroundSize: "cover", opacity: noise }} />
    </div>
  );
};

const WorldContent: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const cur = curLayer(t);
  const tokyo = t >= T.tokio2 - 0.15;
  const enc = inR(t, T.fijate - 0.15, T.tokio2 - 0.15);
  const items: React.ReactNode[] = [];

  // --- pila de losas ---
  const stackOn = !enc && !inR(t, T.ondas - 0.15, T.fijate - 0.15);
  const stackIn = sp(T.siete0 - 0.25, 120, 16);
  const tcpip = t >= T.siendo;
  const groupZ = (L: number) => {
    // TCP/IP: 7-6-5 se juntan, 2-1 se juntan
    if (!tcpip) return 0;
    const p = ease(t, T.tcp1 - 0.3, 0.8, Easing.inOut(Easing.cubic));
    const off: Record<number, number> = { 7: -70, 6: -35, 5: 0, 4: 0, 3: 0, 2: 0, 1: 35 };
    return off[L] * p;
  };
  if (stackOn) {
    for (let L = 1; L <= 7; L++) {
      // aparición del gancho: se apilan desde abajo
      const appear = t < T.L7 ? sp(T.siete0 - 0.25 + (7 - L) * 0.06, 150, 15) : 1;
      let lift = 0;
      let op = stackIn * appear;
      if (L > cur && cur <= 7) {
        // la losa de encima se va cuando empieza la capa de debajo
        lift = ease(t, LS[L - 1] - 0.2, 0.8, Easing.in(Easing.cubic));
        op = op * (1 - lift);
      }
      if (tokyo && t < TROUBLE) {
        const tt = tokyoTop(t);
        if (L > tt) continue;
        const shownAt = TOK.find((x) => x[1] >= L)![0];
        const d = sp(shownAt - 0.1, 170, 15);
        op = clamp01(d);
        lift = 1 - d;
        lift *= 0.4;
      }
      if (op <= 0.01) continue;
      const z = (L - 1) * SG + lift * 900 + (1 - appear) * 300 + groupZ(L);
      const isCur = L === cur;
      // fallos (bloque "si falla")
      let red = 0;
      if (t >= TROUBLE && t < T.siendo) {
        const failAt: Record<number, number> = { 1: T.senal, 2: T.routerQ, 3: T.pierde1, 4: T.faltan, 5: T.error, 6: T.error, 7: T.error };
        const nextFail = [T.senal, T.routerQ, T.pierde1, T.faltan, T.error, T.siendo];
        const idx = [T.senal, T.routerQ, T.pierde1, T.faltan, T.error].indexOf(failAt[L]);
        red = t >= failAt[L] - 0.1 && t < nextFail[idx + 1] - 0.1 ? 1 : 0;
      }
      // glow en Tokio: sube de la 1 a la 7
      let glow = isCur ? 1 : 0;
      if (tokyo && t < TROUBLE) {
        const seq: [number, number[]][] = [
          [T.senales1, [1, 2]],
          [T.etiquetas, [3, 2]],
          [T.ordenan, [4]],
          [T.abre, [6, 5]],
          [T.ensena, [7]],
        ];
        const act = seq.reduce<number[]>((a, [st, ls]) => (t >= st - 0.1 ? ls : a), []);
        glow = act.includes(L) ? 1 : 0.15;
      }
      if (t < T.L7 && t > T.osi0) glow = 0.35;
      items.push(
        <Slab key={`s${L}`} x={-SW / 2} y={-SD / 2} z={z} w={SW} d={SD} op={op} glow={glow} red={red}>
          {L === 7 && (cur >= 7 || tokyo) ? <SlabChat who={tokyo ? "Dani" : "Iker · Tokio"} photo={tokyo ? ease(t, T.ensena - 0.2, 0.4) : t < T.L7 ? 1 : 1 - ease(t, T.dice, 0.4)} sending={inR(t, T.dice, T.L6) ? ease(t, T.dice + 0.3, 4.5) : 0} /> : null}
          {isCur && cur <= 7 && cur < 7 ? <BigNum n={L} op={1} /> : null}
          {tokyo && t < TROUBLE && L === tokyoTop(t) && L < 7 ? <BigNum n={L} op={1} /> : null}
          {isCur && cur === 7 && t > T.dice + 0.4 ? <BigNum n={7} op={ease(t, T.dice + 0.4, 0.5) * 0.6} /> : null}
          {red ? <BigNum n={L} op={1} c={RED} /> : null}
        </Slab>
      );
    }
  }

  // --- capa 7: foto flota, "mandar esto a Iker", protocolos ---
  if (cur === 7 && t >= T.L7) {
    const z7 = topZ(7);
    const pf = ease(t, T.dice - 0.1, 0.6);
    items.push(
      <Bill key="p7" x={60} y={-80} z={z7 + 30 + pf * 150} op={pf} sc={0.9 + pf * 0.1}>
        <div style={{ width: 300, height: 300, borderRadius: 18, overflow: "hidden", border: "5px solid rgba(255,255,255,0.8)", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
          <Img src={FOTO} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </Bill>
    );
    const tq = ease(t, T.quiero, 0.3);
    items.push(
      <Bill key="q7" x={-120} y={-260} z={z7 + 30} op={tq * (1 - ease(t, T.protocolos - 0.3, 0.3))}>
        <Chip s={28}>mandar esto a Iker</Chip>
      </Bill>
    );
    const icons = ["globe", "chat", "mail", "pin"];
    icons.forEach((k, i) => {
      const a = sp(T.protocolos + i * 0.12, 200, 13);
      items.push(
        <Bill key={`ic${i}`} x={-190 + i * 130} y={330} z={z7 + 30 + a * 60} op={clamp01(a)} anchor="center">
          <div style={{ width: 96, height: 96, borderRadius: 26, background: "#152232", border: `3px solid ${TEAL}55`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 30px rgba(0,0,0,0.5)" }}>
            <Ico k={k} s={54} c={INK} />
          </div>
        </Bill>
      );
    });
  }

  // --- capa 6: comprimir y cifrar ---
  if (cur === 6) {
    const z6 = topZ(6);
    const pin = ease(t, T.L6 - 0.1, 0.5);
    const comp = ease(t, T.comprime, 0.5, Easing.inOut(Easing.cubic));
    const shuffle = ease(t, T.cifra, 0.7, Easing.inOut(Easing.cubic));
    const noise = ease(t, T.cifra + 0.6, 0.6);
    const lie = ease(t, T.empaquetada - 0.15, 0.5, Easing.inOut(Easing.cubic));
    if (lie < 1)
      items.push(
        <Bill key="ph6" x={0} y={0} z={z6 + lerp(80, 20, lie)} op={pin * (1 - lie)} sc={lerp(1, 0.66, comp) * lerp(1, 0.6, lie)}>
          <PhotoCrypt size={420} shuffle={shuffle} noise={noise} />
        </Bill>
      );
    items.push(<Box key="blk6" x={-215} y={-215} z={z6} w={430} d={430} h={60} op={lie} side="#1C4E95" side2="#163C75" top={{ background: "#2463B8", backgroundImage: `url(${NOISE})`, backgroundSize: "cover" }} />);
    const c1 = sp(T.comprime + 0.2, 200, 13);
    const c2 = sp(T.cifra + 0.3, 200, 13);
    items.push(
      <Bill key="cc6" x={-260} y={300} z={z6 + 20} op={clamp01(c1)} sc={0.7 + 0.3 * c1}>
        <Chip s={30} icon={t > T.comprime + 0.6 ? "check" : "cubes"} ic={TEAL}>
          comprimir
        </Chip>
      </Bill>
    );
    items.push(
      <Bill key="cl6" x={240} y={330} z={z6 + 20} op={clamp01(c2)} sc={0.7 + 0.3 * c2}>
        <Chip s={30} icon={t > T.cifra + 1 ? "check" : "lock"} ic={TEAL}>
          cifrar
        </Chip>
      </Bill>
    );
    const lk = sp(T.candado - 0.05, 220, 12);
    items.push(
      <Bill key="lk6" x={215} y={215} z={z6 + 70} op={clamp01(lk)} sc={0.5 + 0.5 * lk} anchor="center">
        <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#F4F7FA", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 30px rgba(0,0,0,0.6)" }}>
          <Ico k="lock" s={54} c="#0B1622" />
        </div>
      </Bill>
    );
  }

  // --- servidor de Tokio (desde la capa 5) y cable ---
  const srvOn = t >= T.servidor - 0.2 && stackOn && !tokyo;
  const srvRise = ease(t, T.servidor - 0.2, 0.7, Easing.out(Easing.back(1.4)));
  if (srvOn) {
    const H = 380 * srvRise;
    items.push(
      <Box
        key="srv"
        x={520}
        y={-1050}
        z={0}
        w={230}
        d={230}
        h={H}
        side="#1A2533"
        side2="#121B26"
        topChildren={
          <div style={{ position: "absolute", left: 30, top: 30, display: "flex", gap: 12 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 22, height: 22, borderRadius: "50%", background: Math.sin(t * 6 + i * 2) > 0 ? "#4BF0B0" : "#1F6E58", boxShadow: "0 0 12px #4BF0B0" }} />
            ))}
          </div>
        }
      />
    );
    items.push(
      <Bill key="srvL" x={635} y={-935} z={H + 30} op={ease(t, T.tokio0 - 0.3, 0.4) * (1 - ease(t, T.L4 - 0.3, 0.3))}>
        <Chip s={32} icon="globe" ic={TEAL}>
          servidor app · Tokio
        </Chip>
      </Bill>
    );
    // cable en el suelo
    const cab = ease(t, T.conversacion - 0.3, 0.8);
    if (cab > 0 && cur >= 4) {
      items.push(
        <Flat key="cab" x={-400} y={-1200} z={1} w={1400} h={1400}>
          <svg width={1400} height={1400} style={{ overflow: "visible" }}>
            <path d="M400 1200 L400 980 L1035 980 L1035 265" stroke={TEAL} strokeWidth={10} fill="none" strokeDasharray="30 22" strokeDashoffset={-t * 120} pathLength={1} style={{ strokeDasharray: `${cab} 1` }} opacity={0.9} />
          </svg>
        </Flat>
      );
      items.push(
        <Flat key="cab2" x={-400} y={-1200} z={2} w={1400} h={1400}>
          <svg width={1400} height={1400}>
            <path d="M400 1200 L400 980 L1035 980 L1035 265" stroke="#fff" strokeWidth={6} fill="none" strokeDasharray="10 60" strokeDashoffset={-t * 300} opacity={0.7 * cab} />
          </svg>
        </Flat>
      );
    }
    if (cur === 5) {
      const ca = sp(T.llamada - 0.1, 200, 13);
      const secs = Math.max(0, Math.floor(t - T.llamada + 1));
      items.push(
        <Bill key="call" x={330} y={-260} z={topZ(5) + 120} op={clamp01(ca)} sc={0.7 + 0.3 * ca}>
          <Chip s={36} icon="phone" ic={TEAL}>
            00:0{Math.min(9, secs)}
          </Chip>
        </Bill>
      );
    }
  }

  // --- bloque cifrado sobre la losa 5 ---
  if (cur === 5) {
    items.push(<Box key="blk5" x={-215} y={-215} z={topZ(5)} w={430} d={430} h={60} side="#1C4E95" side2="#163C75" top={{ background: "#2463B8", backgroundImage: `url(${NOISE})`, backgroundSize: "cover" }} />);
  }

  // --- capa 4: cortar en trozos numerados ---
  if (cur === 4 || cur === 3 || cur === 2 || (cur === 1 && t < T.deja + 0.4)) {
    const zz = topZ(cur);
    const split = cur === 4 ? ease(t, T.corta, 0.8, Easing.inOut(Easing.cubic)) : 1;
    const nums = cur === 4 ? ease(t, T.numero - 0.3, 0.3) : 1;
    if (split < 0.02) {
      items.push(<Box key="blk4" x={-215} y={-215} z={zz} w={430} d={430} h={60} side="#1C4E95" side2="#163C75" top={{ background: "#2463B8", backgroundImage: `url(${NOISE})`, backgroundSize: "cover" }} />);
    } else {
      const cs = 430 / 5;
      for (let i = 0; i < 25; i++) {
        const gx = i % 5;
        const gy = Math.floor(i / 5);
        const gap = 16 * split;
        const s = cs - gap;
        const x = -215 + gx * cs + (gx - 2) * gap * 0.6;
        const y = -215 + gy * cs + (gy - 2) * gap * 0.6;
        let z = zz + Math.sin(clamp01((t - T.corta - (gx + gy) * 0.03) / 0.5) * Math.PI) * 40 * (cur === 4 ? 1 : 0);
        let op = 1;
        if (i === 0 && cur <= 3) {
          // el trozo 1 sube a la caja de cristal
          z = zz + ease(t, T.etiqueta0 - 0.3, 0.6) * (cur === 3 ? 140 : 140);
        } else if (cur <= 3) {
          op = 1 - 0.75 * ease(t, T.etiqueta0 - 0.3, 0.5);
        }
        if (cur === 1 && i === 0) op = 1 - ease(t, T.deja, 0.4);
        items.push(<Cube key={`c${i}`} x={x} y={y} z={z} s={s} n={nums > 0.5 ? i + 1 : undefined} op={op} />);
      }
    }
    if (cur === 4) {
      const mb = sp(T.trocitos + 0.2, 200, 13);
      items.push(
        <Bill key="mb" x={-260} y={300} z={zz + 10} op={clamp01(mb) * (1 - ease(t, T.tcp0 - 0.4, 0.3))}>
          <Chip s={28}>máx 1.460 bytes</Chip>
        </Bill>
      );
    }
    // caja de cristal + etiquetas IP / MAC
    if (cur <= 3) {
      const g = ease(t, T.etiqueta0 - 0.1, 0.5);
      const gz = zz + 140 - 30;
      items.push(<Glass key="gl" x={-215 - 40} y={-215 - 40} z={gz} w={cs1 + 80} d={cs1 + 80} h={cs1 + 70} op={g * (cur === 1 ? 1 - ease(t, T.deja, 0.4) : 1)} />);
      const ip = sp(T.ip0 - 0.05, 200, 13);
      items.push(
        <Bill key="ipL" x={-40} y={-60} z={gz + cs1 + 90} op={clamp01(ip) * (cur === 1 ? 1 - ease(t, T.deja, 0.4) : 1)} sc={0.6 + 0.4 * ip}>
          <AddrLabel kind="IP" addr="203.0.113.7" sub="servidor app · Tokio" s={34} />
        </Bill>
      );
      if (cur <= 2) {
        const mc = sp(T.mac - 0.05, 200, 13);
        items.push(
          <Bill key="macL" x={-40} y={-60} z={gz + cs1 + 320} op={clamp01(mc) * (cur === 1 ? 1 - ease(t, T.deja, 0.4) : 1)} sc={0.6 + 0.4 * mc}>
            <AddrLabel kind="MAC" addr="02:1a:7c:4e:9a:10" s={30} />
          </Bill>
        );
      }
    }
  }

  // --- router de casa (capa 2 en adelante) ---
  if ((cur === 2 || cur === 1) && stackOn) {
    const r = ease(t, T.router0 - 0.3, 0.6, Easing.out(Easing.back(1.5)));
    items.push(
      <Box
        key="rt"
        x={300}
        y={520}
        z={0}
        w={300}
        d={170}
        h={70 * r}
        side="#1A2533"
        side2="#121B26"
        topChildren={
          <div style={{ position: "absolute", left: 24, bottom: 20, display: "flex", gap: 10 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: Math.sin(t * 8 + i * 1.7) > 0 ? "#4BF0B0" : "#1F6E58" }} />
            ))}
          </div>
        }
      />
    );
    items.push(
      <Bill key="rtL" x={450} y={605} z={70 * r + 20} op={r}>
        <Chip s={30} icon="wifi" ic={TEAL}>
          router de casa
        </Chip>
      </Bill>
    );
    const ar = ease(t, T.llevalo - 0.2, 0.7);
    if (cur === 2 && ar > 0) {
      items.push(
        <Flat key="ar" x={0} y={0} z={topZ(1)} w={700} h={700}>
          <svg width={700} height={700}>
            <path d="M200 380 L470 610" stroke={TEAL} strokeWidth={9} fill="none" strokeDasharray="22 16" strokeDashoffset={-t * 90} opacity={ar} />
          </svg>
        </Flat>
      );
      items.push(
        <Bill key="ns" x={120} y={330} z={topZ(1) + 30} op={ar}>
          <Chip s={28} bg={TEAL} c="#06201E">
            siguiente parada
          </Chip>
        </Bill>
      );
    }
  }

  // --- capa 1: el trozo se convierte en bits ---
  if (cur === 1 && t < T.ondas) {
    const b = ease(t, T.deja, 0.6);
    for (let i = 0; i < 8; i++) {
      const bit = rnd(i + 11) > 0.5 ? 1 : 0;
      const a = ease(t, T.deja + 0.1 + i * 0.07, 0.3);
      items.push(
        <Bill key={`b${i}`} x={-172} y={-172} z={topZ(1) + 40 + i * 62 * b} op={a} anchor="center">
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: BLUE, border: "3px solid #9CC6FF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#fff", boxShadow: "0 0 18px rgba(80,150,255,0.6)" }}>{bit}</div>
        </Bill>
      );
    }
  }

  // --- encapsulación: cajas una dentro de otra ---
  if (enc) {
    const zz = 0;
    items.push(<Cube key="ec" x={-60} y={-60} z={zz} s={120} n={1} />);
    const sizes: [number, number, string][] = [
      [T.paq1, 240, "4 · TCP #1"],
      [T.paq2, 360, "3 · IP"],
      [T.paq3, 480, "2 · MAC"],
    ];
    sizes.forEach(([at, s, lab], i) => {
      const g = sp(at - 0.1, 180, 14);
      items.push(<Glass key={`eg${i}`} x={-s / 2} y={-s / 2} z={zz - 4} w={s} d={s} h={s * 0.8} op={clamp01(g)} color={i === 0 ? "rgba(63,214,203,0.9)" : "rgba(235,245,255,0.8)"} />);
    });
  }

  // --- Tokio al revés: piezas sobre las losas ---
  if (tokyo && t < TROUBLE) {
    // capa 4: cubos que se ordenan
    const ord = ease(t, T.ordenan + 0.1, 0.8, Easing.inOut(Easing.cubic));
    for (let i = 0; i < 9; i++) {
      const gx = i % 3;
      const gy = Math.floor(i / 3);
      const j = Math.floor(rnd(i + 3) * 9);
      const sx = (j % 3) * 110 - 165 + (rnd(i) - 0.5) * 120;
      const sy = Math.floor(j / 3) * 110 - 165 + (rnd(i + 1) - 0.5) * 120;
      const x = lerp(sx, -165 + gx * 112, ord);
      const y = lerp(sy, -165 + gy * 112, ord);
      const op = ease(t, T.ordenan - 0.3, 0.3) * (1 - ease(t, T.abre - 0.4, 0.3));
      items.push(<Cube key={`tc${i}`} x={x} y={y} z={topZ(4)} s={100} n={i + 1} op={op} />);
    }
    // etiquetas que salen volando
    const off = ease(t, T.etiquetas, 0.7, Easing.in(Easing.cubic));
    const off2 = ease(t, T.etiquetas + 0.6, 0.7, Easing.in(Easing.cubic));
    items.push(
      <Bill key="tm" x={-40 - off * 500} y={-60} z={topZ(2) + 300 + off * 300} op={ease(t, T.tokio2, 0.4) * (1 - off)}>
        <AddrLabel kind="MAC" addr="02:1a:7c:4e:9a:10" s={30} />
      </Bill>
    );
    items.push(
      <Bill key="ti" x={-40 - off2 * 500} y={-60} z={topZ(2) + 170 + off2 * 300} op={ease(t, T.tokio2, 0.4) * (1 - off2)}>
        <AddrLabel kind="IP" addr="203.0.113.7" s={30} />
      </Bill>
    );
    // foto que se descifra en la capa 6
    const unl = ease(t, T.abre - 0.1, 0.7);
    items.push(
      <Bill key="tf" x={0} y={0} z={topZ(6) + 60} op={ease(t, T.abre - 0.3, 0.3) * (1 - ease(t, T.ensena - 0.35, 0.25))} sc={0.75}>
        <PhotoCrypt size={360} shuffle={1 - unl} noise={1 - ease(t, T.abre - 0.2, 0.4)} />
      </Bill>
    );
  }

  return (
    <>
      <FloorGrid />
      {/* torres de fondo para dar profundidad */}
      {[
        [-2300, -1900, 900],
        [1900, -1700, 700],
        [-2700, 500, 600],
      ].map(([x, y, h], i) => (
        <Box key={`bg${i}`} x={x} y={y} z={0} w={260} d={260} h={h} side="#111A25" side2="#0C131C" op={0.85} />
      ))}
      {items}
    </>
  );
};
const cs1 = 430 / 5 - 16;

// ---------------- escenas 2D ----------------
const Header: React.FC = () => {
  const { t } = useT();
  const cur = curLayer(t);
  let title = "";
  let sub = "";
  let num: number | null = null;
  let at = 0;
  if (cur <= 7 && t < T.ondas - 0.15) {
    title = NAMES[cur][0];
    sub = NAMES[cur][1];
    num = cur;
    at = LS[cur];
  } else if (inR(t, T.ondas - 0.15, T.fijate - 0.15)) {
    title = NAMES[1][0];
    sub = NAMES[1][1];
    num = 1;
    at = LS[1];
  } else if (inR(t, T.fijate - 0.15, T.tokio2 - 0.15)) {
    title = "ENCAPSULACIÓN";
    sub = "un paquete dentro de otro";
    at = T.fijate;
  } else if (inR(t, T.ensena - 0.35, TROUBLE)) {
    return null;
  } else if (inR(t, T.tokio2 - 0.15, TROUBLE)) {
    title = "TOKIO";
    sub = "las mismas capas, al revés";
    at = T.tokio2;
  } else if (inR(t, TROUBLE, T.siendo)) {
    title = "SI FALLA";
    sub = "busca la capa";
    at = TROUBLE;
  } else if (inR(t, T.siendo, T.siete1 - 0.15)) {
    title = "TCP/IP";
    sub = "el modelo de verdad";
    at = T.siendo;
  } else return null;
  const p = ease(t, at - 0.1, 0.35);
  return (
    <Abs style={{ left: 60, top: 270, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
      {num ? (
        <div style={{ width: 62, height: 62, borderRadius: 16, border: `3px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 36, color: TEAL }}>{num}</div>
      ) : null}
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, color: INK, letterSpacing: -1.5, lineHeight: 1 }}>{title}</div>
        <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 24, color: DIM, marginTop: 6 }}>{sub}</div>
      </div>
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ right: 50, top: 284, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "rgba(200,230,240,0.6)" }}>noticiasde.ia</Abs>
);

// gancho: el móvil de Dani y el de Iker
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > T.siete0 + 0.4) return null;
  const out = ease(t, T.siete0 - 0.3, 0.6);
  const split = ease(t, T.segundo0 - 0.15, 0.6, Easing.inOut(Easing.cubic));
  const tap = clamp01((t - T.pulsa - 0.25) / 0.45);
  const sent = ease(t, T.pulsa + 0.4, 0.5);
  // móvil de Dani: grande en el centro → abajo a la izquierda
  const dx = lerp(540 - 225, 50, split);
  const dy = lerp(310, 520, split);
  const ds = lerp(1, 0.66, split);
  // móvil de Iker
  const ik = sp(T.segundo0 + 0.05, 150, 15);
  const ix = 620;
  const iy = 320;
  // foto que vuela por el arco
  const fly = ease(t, T.segundo0 + 0.3, 1.0, Easing.inOut(Easing.cubic));
  const arrive = t > T.segundo0 + 1.3;
  const x0 = dx + 300 * ds;
  const y0 = dy + 400 * ds;
  const x1 = ix + 260 * 0.62;
  const y1 = iy + 230 * 0.62;
  const fx = lerp(x0, x1, fly);
  const fy = lerp(y0, y1, fly) - Math.sin(fly * Math.PI) * 220;
  // cronómetro: 0 → 1 s, y luego vuelve a 0 (cámara lenta)
  const tm = t < T.pero0 ? clamp01((t - (T.segundo0 + 0.3)) / 1.0) : 1 - ease(t, T.pero0, 0.8);
  const timerOn = ease(t, T.segundo0 + 0.1, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {split > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={`M${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.min(y0, y1) - 330} ${x1} ${y1}`} stroke="rgba(200,230,240,0.45)" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" fill="none" opacity={split} />
        </svg>
      ) : null}
      <Abs style={{ left: dx, top: dy, transform: `scale(${ds})`, transformOrigin: "0 0" }}>
        <Phone2D who="Iker · Tokio" owner="Dani" w={450} sent={sent} tap={tap} photo={1} />
      </Abs>
      {ik > 0.01 ? (
        <Abs style={{ left: ix, top: iy, transform: `scale(${0.62 * ik})`, transformOrigin: "0 0", opacity: clamp01(ik) }}>
          <Phone2D who="Dani" owner="Iker · Tokio" incoming photo={arrive ? ease(t, T.segundo0 + 1.3, 0.3) : 0} />
        </Abs>
      ) : null}
      {fly > 0 && fly < 1 ? (
        <Abs style={{ left: fx - 70, top: fy - 70, width: 140, height: 140, borderRadius: 16, overflow: "hidden", border: "4px solid #2A6FD0", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
          <Img src={FOTO} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Abs>
      ) : null}
      {timerOn > 0 ? (
        <Abs style={{ left: 640, top: 900, opacity: timerOn, transform: `scale(${0.8 + 0.2 * timerOn})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ padding: "10px 26px", background: "rgba(10,18,26,0.92)", border: `3px solid ${tm >= 0.999 ? TEAL : "rgba(160,200,220,0.35)"}`, borderRadius: 16, fontFamily: MONO, fontWeight: 800, fontSize: 64, color: tm >= 0.999 ? TEAL : INK }}>{tm.toFixed(3).replace(".", ",")} s</div>
          {t > T.pero0 ? <Chip s={24}>cámara lenta</Chip> : null}
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// título OSI en el gancho
const OsiTitle: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.ingenieros || t > T.L7) return null;
  const p = sp(T.osi0 - 0.1, 180, 14);
  const o = 1 - ease(t, T.L7 - 0.4, 0.3);
  return (
    <Abs style={{ left: 60, top: 280, opacity: clamp01(p) * o, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "0 50%" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: TEAL, letterSpacing: -3, lineHeight: 1 }}>OSI</div>
      <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 26, color: DIM, marginTop: 8 }}>
        <span style={{ color: INK }}>O</span>pen <span style={{ color: INK }}>S</span>ystems <span style={{ color: INK }}>I</span>nterconnection
      </div>
    </Abs>
  );
};

// lista de capas en 2D (gancho, fallos, TCP/IP) y etiquetas de la encapsulación
const LayerList: React.FC = () => {
  const { t } = useT();
  const out: React.ReactNode[] = [];
  const hook = inR(t, T.osi0 - 0.2, T.L7);
  const fail = inR(t, TROUBLE, T.siendo);
  if (hook || fail) {
    for (let L = 7; L >= 1; L--) {
      const a = hook ? ease(t, T.osi0 + (7 - L) * 0.12, 0.3) * (1 - ease(t, T.L7 - 0.4, 0.3)) : ease(t, TROUBLE + (7 - L) * 0.06, 0.3) * (1 - ease(t, T.siendo - 0.3, 0.3));
      let red = false;
      if (fail) {
        const failAt: Record<number, number> = { 1: T.senal, 2: T.routerQ, 3: T.pierde1, 4: T.faltan, 5: T.error, 6: T.error, 7: T.error };
        const ends = [T.senal, T.routerQ, T.pierde1, T.faltan, T.error, T.siendo];
        const idx = ends.indexOf(failAt[L]);
        red = t >= failAt[L] - 0.1 && t < ends[idx + 1] - 0.1;
      }
      out.push(
        <div key={L} style={{ opacity: a, transform: `translateX(${(1 - a) * -30}px) scale(${red ? 1.08 : 1})`, transformOrigin: "0 50%" }}>
          <Chip s={28} c={red ? "#fff" : INK} bg={red ? "rgba(210,40,60,0.95)" : undefined}>
            <span style={{ color: red ? "#fff" : TEAL }}>{L}</span> {NAMES[L][0]}
          </Chip>
        </div>
      );
    }
  }
  if (inR(t, T.tcp1 - 0.3, T.siete1)) {
    const groups: [string, string][] = [
      ["APLICACIÓN", "7·6·5"],
      ["TRANSPORTE", "4"],
      ["INTERNET", "3"],
      ["ENLACE", "2·1"],
    ];
    groups.forEach(([n, nums], i) => {
      const a = ease(t, T.tcp1 + i * 0.15, 0.35) * (1 - ease(t, T.siete1 - 0.4, 0.3));
      out.push(
        <div key={n} style={{ opacity: a, marginBottom: 22 }}>
          <Chip s={32}>
            {n} <span style={{ color: TEAL }}>{nums}</span>
          </Chip>
        </div>
      );
    });
  }
  if (inR(t, T.paq1 - 0.2, T.tokio2)) {
    ([[T.paq1, "4 · TCP #1"], [T.paq2, "3 · IP"], [T.paq3, "2 · MAC"]] as [number, string][]).forEach(([at, lab], i) => {
      const a = ease(t, at - 0.1, 0.3) * (1 - ease(t, T.tokio2 - 0.4, 0.3));
      out.push(
        <div key={lab} style={{ opacity: a, marginBottom: 40 }}>
          <Chip s={30} c={i === 0 ? TEAL : INK}>
            {lab}
          </Chip>
        </div>
      );
    });
  }
  if (!out.length) return null;
  return <Abs style={{ left: 60, top: 520, display: "flex", flexDirection: "column", gap: 12 }}>{out}</Abs>;
};

// significado de cada sigla cuando se nombra (Adnan, 2026-11-10)
const ACR: [() => number, () => number, string, string][] = [
  [() => T.http, () => T.dns - 0.1, "HTTP", "HyperText Transfer Protocol"],
  [() => T.dns, () => T.L6 - 0.2, "DNS", "Domain Name System"],
  [() => T.tcp0, () => T.videollamada - 0.1, "TCP", "Transmission Control Protocol"],
  [() => T.udp, () => T.L3 - 0.2, "UDP", "User Datagram Protocol"],
  [() => T.ip0, () => T.L2 - 0.2, "IP", "Internet Protocol"],
  [() => T.mac, () => T.L1 - 0.2, "MAC", "Media Access Control"],
  [() => T.tcp1, () => T.siete1 - 0.2, "TCP/IP", "Transmission Control Protocol / Internet Protocol"],
];
const Acronym: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const hit = ACR.find(([a, b]) => t >= a() - 0.1 && t < b());
  if (!hit) return null;
  const [a, b, sig, full] = hit;
  const p = sp(a() - 0.1, 200, 14);
  const o = 1 - ease(t, b() - 0.25, 0.25);
  const words = full.split(" ");
  return (
    <Abs style={{ left: 0, right: 0, top: 1105, display: "flex", justifyContent: "center", opacity: clamp01(p) * o, transform: `translateY(${(1 - clamp01(p)) * 20}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 22px", background: "rgba(8,16,24,0.92)", border: `2px solid ${TEAL}66`, borderRadius: 16, maxWidth: 980 }}>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#06201E", background: TEAL, padding: "2px 10px", borderRadius: 8 }}>{sig}</span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: full.length > 34 ? 24 : 30, color: INK, whiteSpace: "nowrap" }}>
          {words.map((w, i) => (
            <span key={i}>
              {w === "/" ? (
                " / "
              ) : (
                <>
                  <span style={{ color: TEAL, fontWeight: 900 }}>{w[0]}</span>
                  {w.slice(1)}
                  {i < words.length - 1 && words[i + 1] !== "/" ? " " : ""}
                </>
              )}
            </span>
          ))}
        </span>
      </div>
    </Abs>
  );
};

// TCP y UDP (capa 4)
const Lanes: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.tcp0 - 0.2 || t > T.L3) return null;
  const o = 1 - ease(t, T.L3 - 0.35, 0.3);
  const lane = (label: string, at: number, udp: boolean, top: number) => {
    const p = sp(at - 0.1, 180, 14);
    if (p <= 0.01) return null;
    const pieces = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const speed = udp ? 170 : 120;
      const x = ((t - at) * speed + (n - i) * 80) % (n * 80) - 40;
      const lost = i === 3;
      let y = 0;
      let op = 1;
      let red = false;
      if (lost) {
        const lt = udp ? T.perdidos : T.pierde0;
        if (t > lt) {
          red = true;
          y = ease(t, lt, 0.5, Easing.in(Easing.quad)) * 140;
          op = 1 - ease(t, lt + 0.3, 0.3);
        }
      }
      pieces.push(
        <div key={i} style={{ position: "absolute", left: 120 + x, top: 20 + y, width: 76, height: 76, borderRadius: 10, opacity: op * clamp01((x + 40) / 60) * clamp01((520 - x) / 60), background: red ? RED : udp ? "#24384E" : "#2463B8", backgroundImage: red || udp ? undefined : `url(${NOISE})`, backgroundSize: "cover", border: "3px solid rgba(160,210,255,0.5)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "#fff" }}>
          {udp ? <Img src={FOTO} style={{ width: 260, height: 260, objectFit: "cover", transform: `translate(${(i % 3) * 30}px, ${(i % 2) * 40}px)` }} /> : n - i}
        </div>
      );
    }
    // reenvío TCP
    const re = !udp ? sp(T.pedir - 0.2, 200, 13) : 0;
    return (
      <div style={{ position: "absolute", left: 0, top, width: 960, height: 120, opacity: clamp01(p) }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 116, borderRadius: 20, background: "rgba(10,18,28,0.85)", border: "2px solid rgba(160,200,220,0.2)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 690, height: 116, overflow: "hidden" }}>{pieces}</div>
        <div style={{ position: "absolute", left: 18, top: 34 }}>
          <Chip s={28} bg={udp ? "#3B2A6B" : TEAL} c={udp ? INK : "#06201E"}>
            {label}
          </Chip>
        </div>
        {re > 0.01 ? (
          <div style={{ position: "absolute", right: 24, top: 24, transform: `scale(${re})`, display: "flex", alignItems: "center", gap: 10 }}>
            <Chip s={26} icon="retry" ic={TEAL}>
              reenviar 4
            </Chip>
          </div>
        ) : null}
        {udp && t > T.perdidos + 0.4 ? (
          <div style={{ position: "absolute", right: 24, top: 24 }}>
            <Chip s={26} c={RED} icon="x" ic={RED}>
              se salta
            </Chip>
          </div>
        ) : null}
      </div>
    );
  };
  return (
    <Abs style={{ left: 60, top: 400, width: 960, height: 300, opacity: o }}>
      {lane("TCP", T.tcp0, false, 0)}
      {lane("UDP", T.udp, true, 140)}
    </Abs>
  );
};

// capa 1: los bits viajan (radio → cobre → fibra)
const Signal: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.ondas - 0.3 || t > T.unos + 0.2) return null;
  const o = Math.min(ease(t, T.ondas - 0.3, 0.3), 1 - ease(t, T.unos - 0.2, 0.3));
  const stage = t < T.cables - 0.1 ? 0 : t < T.fibra - 0.3 ? 1 : 2;
  const labels = ["Wi-Fi = radio", "cobre", "fibra bajo el océano"];
  const ic = ["wifi", "bolt", "wave"];
  const ocean = ease(t, T.fibra - 0.4, 0.8);
  const copper = ease(t, T.cables - 0.3, 0.5) * (1 - ocean);
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 8) {
    const ph = x * 0.035 - t * 6;
    let y = 0;
    if (stage === 0) y = Math.sin(ph) * 60;
    else if (stage === 1) y = Math.sign(Math.sin(ph * 0.7)) * 45;
    else y = 0;
    pts.push(`${x},${860 + y}`);
  }
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* océano */}
      <div style={{ position: "absolute", left: -200, top: 700, width: 1500, height: 1400, background: "linear-gradient(180deg, #0B3A6E, #061B38)", transform: `skewY(-14deg) translateY(${(1 - ocean) * 900}px)`, opacity: ocean, borderTop: "3px solid rgba(120,190,255,0.5)" }} />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: ((i * 220 + t * 40) % 1300) - 150, top: 1050 + i * 70, width: 120, height: 4, borderRadius: 2, background: "rgba(150,210,255,0.3)", opacity: ocean }} />
      ))}
      {/* cable de cobre */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 852, height: 16, background: "linear-gradient(180deg,#E09A5A,#9A5A2A)", opacity: copper * 0.8, boxShadow: "0 0 18px rgba(224,154,90,0.5)" }} />
      {/* fibra */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 850, height: 20, borderRadius: 10, background: "rgba(200,235,255,0.15)", border: "2px solid rgba(200,235,255,0.5)", opacity: ocean }} />
      {stage === 2
        ? Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: ((t * 900 + i * 260) % 1400) - 200, top: 846, width: 160, height: 28, borderRadius: 14, background: "radial-gradient(ellipse, #fff 0%, rgba(140,220,255,0.6) 40%, transparent 70%)" }} />
          ))
        : null}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {stage < 2 ? <polyline points={pts.join(" ")} stroke={stage === 0 ? TEAL : "#F0B070"} strokeWidth={6} fill="none" opacity={0.9} /> : null}
      </svg>
      {/* bits */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = ((t - T.ondas) * (stage === 2 ? 520 : 260) + i * 130) % 1170 - 60;
        const ph = x * 0.035 - t * 6;
        const y = stage === 0 ? Math.sin(ph) * 60 : stage === 1 ? Math.sign(Math.sin(ph * 0.7)) * 45 : 0;
        const bit = rnd(i + 2) > 0.5 ? 1 : 0;
        return (
          <div key={i} style={{ position: "absolute", left: x - 28, top: 860 + y - 28, width: 56, height: 56, borderRadius: "50%", background: BLUE, border: "3px solid #9CC6FF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#fff", boxShadow: "0 0 18px rgba(80,150,255,0.6)" }}>
            {bit}
          </div>
        );
      })}
      {/* router a la izquierda en la parte de radio */}
      <div style={{ position: "absolute", left: 40, top: 640, opacity: 1 - copper - ocean > 0 ? 1 - ease(t, T.cables - 0.3, 0.4) : 0 }}>
        <Chip s={30} icon="wifi" ic={TEAL}>
          salón de Dani
        </Chip>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center" }}>
        <div key={stage} style={{ transform: `scale(${0.7 + 0.3 * sp([T.ondas, T.cables, T.fibra][stage] - 0.1, 220, 12)})` }}>
          <Chip s={40} icon={ic[stage]} ic={TEAL}>
            {labels[stage]}
          </Chip>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// globo con la ruta hasta Tokio
const LAND = feature(land110 as any, (land110 as any).objects.land) as any;
const ROUTE: [string, [number, number]][] = [
  ["Madrid", [-3.7, 40.4]],
  ["Marsella", [5.4, 43.3]],
  ["Suez", [32.5, 30.0]],
  ["Bombay", [72.8, 19.0]],
  ["Singapur", [103.8, 1.3]],
  ["Hong Kong", [114.2, 22.3]],
  ["Tokio", [139.7, 35.7]],
];
const Globe: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.unos - 0.4 || t > T.fijate + 0.1) return null;
  const o = Math.min(ease(t, T.unos - 0.4, 0.4), 1 - ease(t, T.fijate - 0.25, 0.3));
  const p = ease(t, T.unos + 0.3, T.tokio1 - T.unos, Easing.inOut(Easing.quad));
  // posición a lo largo de la ruta
  const segs = ROUTE.length - 1;
  const fp = p * segs;
  const si = Math.min(segs - 1, Math.floor(fp));
  const sf = fp - si;
  const head = geoInterpolate(ROUTE[si][1], ROUTE[si + 1][1])(sf);
    const lon = -head[0];
  const proj = geoOrthographic()
    .scale(340 * (0.9 + 0.1 * clamp01(o)))
    .translate([540, 760])
    .rotate([lon, -lerp(25, 35, p), 0])
    .clipAngle(90);
  const path = geoPath(proj);
  const done: [number, number][] = [];
  for (let i = 0; i <= si; i++) done.push(ROUTE[i][1]);
  done.push(head as [number, number]);
  const line = { type: "LineString", coordinates: done } as any;
  const hp = proj(head as [number, number]) ?? [540, 760];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="gl" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#1E3550" />
            <stop offset="100%" stopColor="#0A1625" />
          </radialGradient>
        </defs>
        <circle cx={540} cy={760} r={proj.scale()} fill="url(#gl)" stroke="rgba(120,190,255,0.35)" strokeWidth={3} />
        <path d={path(geoGraticule10()) ?? ""} stroke="rgba(120,190,255,0.08)" strokeWidth={1.5} fill="none" />
        <path d={path(LAND) ?? ""} fill="#2B3E55" stroke="rgba(160,210,255,0.25)" strokeWidth={1.2} />
        <path d={path(line) ?? ""} stroke={TEAL} strokeWidth={6} fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px rgba(63,214,203,0.8))" }} />
        {ROUTE.map(([n, c], i) => {
          if (i > si + (sf > 0.95 ? 1 : 0) && !(i === ROUTE.length - 1 && p >= 0.999)) return null;
          const showLab = i === ROUTE.length - 1 || i === si + (sf > 0.95 ? 1 : 0);
          const xy = proj(c);
          if (!xy) return null;
          const at = T.unos + 0.3 + (i / segs) * (T.tokio1 - T.unos);
          const pp = sp(at, 220, 12);
          return (
            <g key={n} transform={`translate(${xy[0]} ${xy[1]})`}>
              <circle r={14 * pp} fill={i === ROUTE.length - 1 ? TEAL : "#4BF0B0"} stroke="#062421" strokeWidth={3} />
              <circle r={14 + ((t - at) * 40) % 40} fill="none" stroke="#4BF0B0" strokeWidth={2} opacity={1 - (((t - at) * 40) % 40) / 40} />
              <text opacity={showLab ? 1 : 0} x={22} y={10} fontFamily="JetBrains Mono" fontWeight={800} fontSize={i === ROUTE.length - 1 ? 34 : 26} fill={i === ROUTE.length - 1 ? TEAL : INK}>
                {n.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
      {/* el trozo con su etiqueta viaja en la punta */}
      {p < 0.999 ? (
        <Abs style={{ left: hp[0] - 36, top: hp[1] - 120 }}>
          <div style={{ width: 52, height: 52, borderRadius: 8, background: "#2463B8", backgroundImage: `url(${NOISE})`, backgroundSize: "cover", border: "3px solid #9CC6FF", marginLeft: 10 }} />
        </Abs>
      ) : null}
      <Abs style={{ left: 0, right: 0, top: 1115, display: "flex", justifyContent: "center", gap: 16, opacity: 1 - ease(t, T.routers - 0.4, 0.3) }}>
        <Chip s={28} icon="route" ic={TEAL}>
          ruta ilustrativa · ~20.000 km
        </Chip>
      </Abs>
      {t > T.routers - 0.1 ? (
        <Abs style={{ left: 0, right: 0, top: 1115, display: "flex", justifyContent: "center", opacity: ease(t, T.routers - 0.1, 0.3) }}>
          <Chip s={30} icon="tag" ic={TEAL}>
            IP → 203.0.113.7 · {t > T.deciden ? "por aquí" : "¿por dónde?"}
          </Chip>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// Iker recibe la foto (final de Tokio) y cierre
const Reveal: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const on = inR(t, T.ensena - 0.3, TROUBLE + 0.2);
  const fin = inR(t, T.siete1 - 0.2, T.sigueme + 0.1);
  if (!on && !fin) return null;
  if (on) {
    const p = sp(T.ensena - 0.25, 160, 14);
    const o = 1 - ease(t, TROUBLE - 0.2, 0.3);
    const shake = t > T.mono1 && t < T.mono1 + 0.4 ? Math.sin(t * 90) * 8 : 0;
    return (
      <AbsoluteFill style={{ opacity: o }}>
        <AbsoluteFill style={{ background: "rgba(5,10,16,0.55)", opacity: clamp01(p) }} />
        <Abs style={{ left: 540 - 210, top: 360 + (1 - p) * 600 + shake, transform: `rotate(${shake * 0.3}deg)` }}>
          <Phone2D who="Dani" owner="Iker · Tokio" w={420} incoming photo={ease(t, T.ensena + 0.2, 0.3)} />
        </Abs>
      </AbsoluteFill>
    );
  }
  // cierre: 7 iconos + 1 segundo + móvil de Iker
  const icons = ["chat", "lock", "phone", "cubes", "tag", "route", "wave"];
  const ph = sp(T.vea - 0.2, 160, 14);
  const o = 1 - ease(t, T.sigueme - 0.2, 0.3);
  const tm = clamp01((t - T.segundo2 + 0.3) / 0.8);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Abs style={{ left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", gap: 14 }}>
        {icons.map((k, i) => {
          const a = sp(T.siete1 + i * 0.08, 220, 12);
          return (
            <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `scale(${clamp01(a)})` }}>
              <div style={{ width: 104, height: 104, borderRadius: 24, background: "#132030", border: `3px solid ${t > T.siete2 ? TEAL : "rgba(160,200,220,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Ico k={k} s={56} c={INK} />
              </div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: DIM }}>{7 - i}</div>
            </div>
          );
        })}
      </Abs>
      {t > T.segundo2 - 0.3 ? (
        <Abs style={{ left: 0, right: 0, top: 540, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "10px 26px", background: "rgba(10,18,26,0.92)", border: `3px solid ${tm >= 1 ? TEAL : "rgba(160,200,220,0.35)"}`, borderRadius: 16, fontFamily: MONO, fontWeight: 800, fontSize: 60, color: tm >= 1 ? TEAL : INK, display: "flex", alignItems: "center", gap: 12 }}>
            {tm.toFixed(3).replace(".", ",")} s {tm >= 1 ? <Ico k="check" s={50} c={TEAL} /> : null}
          </div>
        </Abs>
      ) : null}
      {ph > 0.01 ? (
        <Abs style={{ left: 540 - 0.6 * 235, top: 690 + (1 - ph) * 500, transform: "scale(0.6)", transformOrigin: "0 0" }}>
          <Phone2D who="Dani" owner="Iker · Tokio" incoming photo={1} />
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- mascota a un lado ----------------
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: T.segundo0 + 0.6, side: "R" },
  { at: T.L7, side: "L" },
  { at: T.L6, side: "R" },
  { at: T.L5, side: "L" },
  { at: T.L4, side: "R" },
  { at: T.L3, side: "L" },
  { at: T.L2, side: "R" },
  { at: T.L1, side: "L" },
  { at: T.unos, side: "R" },
  { at: T.fijate, side: "L" },
  { at: T.tokio2, side: "R" },
  { at: TROUBLE, side: "L" },
  { at: T.siendo, side: "R" },
  { at: T.siete1, side: "L" },
];
type Gs = keyof typeof GEST;
const GT: { at: number; g: Gs }[] = [
  { at: 0, g: "point" },
  { at: T.pero0, g: "explain" },
  { at: T.osi0, g: "point" },
  { at: T.dice, g: "explain" },
  { at: T.cifra, g: "point" },
  { at: T.L5, g: "explain" },
  { at: T.pierde0, g: "shrug" },
  { at: T.videollamada, g: "explain" },
  { at: T.ip0, g: "point" },
  { at: T.L2, g: "explain" },
  { at: T.ondas, g: "point" },
  { at: T.unos, g: "explain" },
  { at: T.encap, g: "cheer" },
  { at: T.tokio2, g: "explain" },
  { at: T.mono1, g: "point" },
  { at: TROUBLE, g: "point" },
  { at: T.error, g: "shrug" },
  { at: T.siendo, g: "explain" },
  { at: T.siete1, g: "point" },
  { at: T.vea, g: "cheer" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): Gs => GT.reduce<Gs>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.4;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const first = SIDES[0].at;
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  const pin = t < first ? 0 : sp(cur.at + 0.1, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 260 : -260;
  const cx = offX + (restX - offX) * vis;
  const base = 1590 + Math.sin(t * 3.1) * 6;
  const hop = [T.osi0, T.encap, T.mono1, T.vea].reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (5 + Math.sin(t * 2.2) * 2);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    if (vis <= 0.001) return;
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.45, look: [0.6, -0.5], ...GEST[gestAt(t)](t) });
  });
  if (t > T.sigueme + 0.3) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 230, top: base - 420, width: 460, height: 460, borderRadius: "50%", background: "radial-gradient(circle, rgba(63,214,203,0.16), transparent 65%)", opacity: vis }} />
      <div style={{ position: "absolute", left: cx - 120, top: base - 30, width: 240, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.6), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------------- subtítulos ----------------
const KEY = new Set(
  ["foto", "gallo", "enviar", "segundo", "siete", "capas", "osi", "aplicacion", "http", "dns", "presentacion", "comprime", "cifra", "candado", "sesion", "tokio", "conversacion", "llamada", "transporte", "trocitos", "numero", "tcp", "udp", "red", "ip", "enlace", "router", "mac", "esquina", "fisica", "radio", "cables", "fibra", "oceano", "planeta", "routers", "encapsulacion", "reves", "datos", "ordenan", "abre", "mono", "senal", "camino", "trozos", "error", "arriba", "simple", "mapa", "trabajos", "sigueme", "paquete", "etiqueta", "etiquetas"].map(norm)
);
const chunks: Timing["words"][] = [];
{
  let curC: Timing["words"] = [];
  timing.words.forEach((w, i) => {
    curC.push(w);
    const next = timing.words[i + 1];
    const brk = /[.,?!:;]$/.test(w.w) || curC.length >= 3 || (next && next.start - w.end > 0.35);
    if (brk) {
      chunks.push(curC);
      curC = [];
    }
  });
  if (curC.length) chunks.push(curC);
}
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.2) return null;
  const c = chunks[i];
  const pop = 0.88 + 0.12 * ease(t, c[0].start - 0.08, 0.14);
  return (
    <Abs style={{ top: 1215, left: 265, width: 550, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 14, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1, color: key ? TEAL : "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.85)", whiteSpace: "nowrap" }}>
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
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.82)", transformOrigin: "50% 20%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={360} />
    </Abs>
  );
};

export const OsiReel: React.FC = () => {
  const { t } = useT();
  const cam = camAt(t);
  const worldOn = t > T.siete0 - 0.5 && t < T.siete1;
  const worldO = Math.min(ease(t, T.siete0 - 0.4, 0.6), 1 - ease(t, T.siete1 - 0.3, 0.4)) * (1 - 0.95 * Math.min(ease(t, T.ondas - 0.3, 0.3), 1 - ease(t, T.fijate - 0.3, 0.3)));
  const fade = Math.min(clamp01(t / 0.1), clamp01((DURATION + 0.3 - t) / 0.4));
  // golpe en cada cambio de bloque
  const hit = CUTS.reduce((a, c) => (t > c && t < c + 0.25 ? 1 - (t - c) / 0.25 : a), 0);
  return (
    <AbsoluteFill style={{ background: "#070C12", ["--noise" as any]: `url(${NOISE})` }}>
      <Bg />
      {worldOn ? (
        <AbsoluteFill style={{ opacity: worldO, transform: `scale(${1 + hit * 0.02})` }}>
          <World cam={cam}>
            <WorldContent />
          </World>
        </AbsoluteFill>
      ) : null}
      <Hook />
      <OsiTitle />
      <LayerList />
      <Acronym />
      <Lanes />
      <Signal />
      <Globe />
      <Reveal />
      <Header />
      <Brand />
      <SideMascot />
      <Captions />
      <Outro />
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6))", pointerEvents: "none" }} />
      {hit > 0 ? <AbsoluteFill style={{ background: `rgba(160,240,235,${hit * 0.06})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/osi.wav")} />
    </AbsoluteFill>
  );
};
