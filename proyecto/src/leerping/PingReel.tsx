// Reel "Cómo leer un ping" (2026-12-21/22). Voz IA Emilio (eleven_v4 con etiquetas), ~54 s.
// Estilo speedy: un objeto protagonista (la terminal de macOS con el ping), cámara que no para, caja de selección
// tipo Figma sobre cada campo, etiquetas finas, esquemas 2D cuando hace falta, subtítulos arriba y mascota abajo.
// La terminal es una recreación (el Mac de Adnan no estaba conectado): se marca como "Ejemplo".
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, MONO, SANS, Timing, clamp01, ease, makeA, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../leer-ping.timing.json";
import envJson from "../leer-ping.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1];
export const DURATION = LAST.end + 1.1;

const T = {
  culpa0: A("culpa", 0),
  pero: A("pero"),
  leerlo: A("leerlo"),
  ping1: A("ping", 1),
  paquete0: A("paquete", 0),
  cronometra: A("cronometra"),
  volver: A("volver"),
  entre: A("entre"),
  ip: A("ip"),
  dns: A("dns"),
  traducido: A("traducido"),
  cada0: A("cada", 0),
  numerado: A("numerado"),
  ves: A("ves"),
  request: A("request"),
  ese: A("ese"),
  ttl: A("ttl"),
  cada1: A("cada", 1),
  c117: A("117"),
  unos: A("unos"),
  saltos: A("saltos"),
  time: A("time"),
  juegos: A("juegos"),
  menos: A("menos"),
  genial: A("genial"),
  pasa: A("pasa"),
  shooter: A("shooter"),
  con1: A("con", 1),
  control: A("control"),
  c: A("c"),
  sale: A("sale"),
  packet: A("packet"),
  siempre0: A("siempre", 0),
  stddev: A("stddev"),
  salta: A("salta"),
  mejor: A("mejor"),
  diez: A("10"),
  ahora: A("ahora"),
  culpa1: A("culpa", 1),
  haz: A("haz"),
  si1: A("si", 1),
  wifi: A("wifi"),
  si2: A("si", 2),
  router2: A("router", 2),
  ocho: A("8.8.8.8"),
  es_comp: A("compania", 0),
  manda: A("mandaselo"),
};

// ---------- paleta ----------
const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const TEAL = "#22D3EE";
const GREEN = "#3DDC97";
const RED = "#FF4D5E";
const AMBER = "#FFB547";
const PURPLE = "#B57BFF";
const WHITE = "#F2F4F7";

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.5)));
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(outc(t, a, fi), 1 - outc(t, b - fo, fo));

// ---------- terminal ----------
const FS = 23;
export const CW = FS * 0.6;
export const LH = 36;
const PADX = 28;
export const TOP = 44 + 20; // barra de título + margen
export const TW = 980;
export const lineY = (i: number) => TOP + i * LH;
export const colX = (c: number) => PADX + c * CW;

type Ln = { s: string; at: number; col?: string };
const PROMPT = "MacBook ~ % ";
export const S1: Ln[] = [
  { s: PROMPT + "ping google.com", at: -1 },
  { s: "PING google.com (142.250.184.174): 56 data bytes", at: -1 },
  { s: "64 bytes from 142.250.184.174: icmp_seq=0 ttl=117 time=12.345 ms", at: -1 },
  { s: "64 bytes from 142.250.184.174: icmp_seq=1 ttl=117 time=11.902 ms", at: -1 },
  { s: "Request timeout for icmp_seq 2", at: 1.0 },
  { s: "64 bytes from 142.250.184.174: icmp_seq=3 ttl=117 time=13.110 ms", at: 1.9 },
  { s: "64 bytes from 142.250.184.174: icmp_seq=4 ttl=117 time=14.102 ms", at: 2.8 },
  { s: "^C", at: T.sale - 0.05 },
  { s: "--- google.com ping statistics ---", at: T.sale + 0.12 },
  { s: "5 packets transmitted, 4 packets received, 20.0% packet loss", at: T.sale + 0.3 },
  { s: "round-trip min/avg/max/stddev = 11.902/12.865/14.102/0.835 ms", at: T.sale + 0.48 },
];
const S2: Ln[] = [
  { s: PROMPT + "ping -c 5 192.168.1.1", at: T.haz },
  { s: "PING 192.168.1.1 (192.168.1.1): 56 data bytes", at: T.haz + 0.45 },
  { s: "64 bytes from 192.168.1.1: icmp_seq=0 ttl=64 time=3.214 ms", at: T.haz + 0.7 },
  { s: "Request timeout for icmp_seq 1", at: T.haz + 0.95 },
  { s: "64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=48.903 ms", at: T.haz + 1.15 },
  { s: "Request timeout for icmp_seq 3", at: T.haz + 1.35 },
  { s: "64 bytes from 192.168.1.1: icmp_seq=4 ttl=64 time=2.987 ms", at: T.haz + 1.5 },
  { s: "--- 192.168.1.1 ping statistics ---", at: T.haz + 1.65 },
  { s: "5 packets transmitted, 3 packets received, 40.0% packet loss", at: T.haz + 1.8 },
];
const ROUTER_OK: Ln[] = [
  { s: PROMPT + "ping -c 5 192.168.1.1", at: T.si2 },
  { s: "--- 192.168.1.1 ping statistics ---", at: T.si2 + 0.2 },
  { s: "5 packets transmitted, 5 packets received, 0.0% packet loss", at: T.si2 + 0.35 },
  { s: "round-trip min/avg/max/stddev = 2.911/3.204/3.580/0.241 ms", at: T.si2 + 0.5 },
];
const GOOGLE_KO: Ln[] = [
  { s: PROMPT + "ping -c 5 8.8.8.8", at: T.ocho - 0.2 },
  { s: "Request timeout for icmp_seq 0", at: T.ocho + 0.25 },
  { s: "Request timeout for icmp_seq 1", at: T.ocho + 0.7 },
  { s: "--- 8.8.8.8 ping statistics ---", at: T.ocho + 1.2 },
  { s: "5 packets transmitted, 0 packets received, 100.0% packet loss", at: T.ocho + 1.4 },
];

// columna de un trozo de texto dentro de una línea
const fld = (lines: Ln[], li: number, sub: string, n = 0) => {
  const s = lines[li].s;
  let i = -1;
  for (let k = 0; k <= n; k++) i = s.indexOf(sub, i + 1);
  if (i < 0) throw new Error(`campo no encontrado: ${sub} en línea ${li}`);
  return { x: colX(i) - 6, y: lineY(li) - 4, w: sub.length * CW + 12, h: LH - 2 };
};

const tint = (s: string) => {
  if (s.startsWith("Request timeout")) return RED;
  if (s.startsWith(PROMPT)) return WHITE;
  if (s.startsWith("---")) return "#9FB3C8";
  return "#D7DEE7";
};

const TermLine: React.FC<{ l: Ln; i: number; t: number }> = ({ l, i, t }) => {
  if (t < l.at) return null;
  const isCmd = l.s.startsWith(PROMPT);
  // el comando se teclea; las respuestas salen de golpe, como en la terminal
  const shown = isCmd && l.at > 0 ? PROMPT + l.s.slice(PROMPT.length, PROMPT.length + Math.floor((t - l.at) * 26)) : l.s;
  return (
    <div style={{ position: "absolute", left: PADX, top: lineY(i), height: LH, lineHeight: `${LH}px`, fontFamily: MONO, fontWeight: 500, fontSize: FS, whiteSpace: "pre", color: l.col ?? tint(l.s) }}>
      {isCmd ? (
        <>
          <span style={{ color: GREEN }}>MacBook</span>
          <span style={{ color: BLUE }}> ~ </span>
          <span style={{ color: WHITE }}>%</span>
          <span style={{ color: WHITE }}>{shown.slice(PROMPT.length - 1)}</span>
        </>
      ) : (
        shown
      )}
    </div>
  );
};

export const Window: React.FC<{ lines: Ln[]; t: number; h: number; title: string; caret?: boolean }> = ({ lines, t, h, title, caret }) => {
  const vis = lines.filter((l) => t >= l.at).length;
  const blink = Math.floor(t * 2) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: TW, height: h, borderRadius: 18, background: "rgba(16,20,26,0.97)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", overflow: "hidden" }}>
      <div style={{ height: 44, background: "linear-gradient(180deg,#2A2F37,#23272E)", borderBottom: "1px solid rgba(0,0,0,0.5)", position: "relative" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c, k) => (
          <div key={k} style={{ position: "absolute", left: 18 + k * 24, top: 15, width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, lineHeight: "44px", textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 18, color: "rgba(255,255,255,0.6)" }}>{title}</div>
      </div>
      {lines.map((l, i) => (
        <TermLine key={i} l={l} i={i} t={t} />
      ))}
      {caret && blink ? <div style={{ position: "absolute", left: colX(vis === lines.length ? 0 : 0), top: lineY(vis) + 6, width: CW, height: LH - 12, background: "rgba(242,244,247,0.8)", opacity: vis < lines.length ? 0 : 1 }} /> : null}
    </div>
  );
};

// ---------- cámara (coordenadas locales de la terminal → pantalla) ----------
type Cam = { s: number; fx: number; fy: number; cy: number };
type Key = Cam & { t: number; d: number };
const WIN_H = TOP + S1.length * LH + 30;
const KEYS: Key[] = [
  { t: -1, d: 0.1, s: 1.0, fx: TW / 2, fy: 250, cy: 880 },
  { t: 0.4, d: 3.6, s: 1.12, fx: 470, fy: 230, cy: 860 },
  { t: T.pero, d: 1.2, s: 1.0, fx: TW / 2, fy: WIN_H / 2, cy: 900 },
  // IP
  { t: T.entre - 0.15, d: 0.6, s: 1.5, fx: 560, fy: lineY(1) + 18, cy: 820 },
  { t: T.dns, d: 0.6, s: 1.45, fx: 420, fy: lineY(1) + 18, cy: 820 },
  // icmp_seq
  { t: T.cada0 - 0.1, d: 0.6, s: 1.45, fx: 600, fy: lineY(4), cy: 880 },
  // timeout
  { t: T.ves - 0.1, d: 0.5, s: 1.6, fx: 420, fy: lineY(4) + 18, cy: 860 },
  // ttl
  { t: T.ttl - 0.1, d: 0.6, s: 1.6, fx: 640, fy: lineY(2) + 18, cy: 820 },
  // time
  { t: T.time - 0.1, d: 0.6, s: 1.6, fx: 680, fy: lineY(2) + 18, cy: 820 },
  // resumen
  { t: T.sale, d: 0.7, s: 1.0, fx: TW / 2, fy: WIN_H / 2 + 40, cy: 900 },
  { t: T.packet - 0.1, d: 0.6, s: 1.45, fx: 560, fy: lineY(9) + 18, cy: 880 },
  { t: T.stddev - 0.1, d: 0.6, s: 1.45, fx: 520, fy: lineY(10) + 18, cy: 880 },
  { t: T.ahora, d: 0.6, s: 1.0, fx: TW / 2, fy: WIN_H / 2, cy: 900 },
];
const camAt = (t: number): Cam => {
  let c: Cam = { s: KEYS[0].s, fx: KEYS[0].fx, fy: KEYS[0].fy, cy: KEYS[0].cy };
  for (const k of KEYS) {
    const p = io(t, k.t, k.d);
    if (p <= 0) break;
    c = { s: c.s + (k.s - c.s) * p, fx: c.fx + (k.fx - c.fx) * p, fy: c.fy + (k.fy - c.fy) * p, cy: c.cy + (k.cy - c.cy) * p };
  }
  // deriva lenta: la cámara nunca está quieta
  // la terminal SIEMPRE entera a lo ancho (regla: nunca capturas cortadas):
  // zoom máximo = lo que cabe en 1080 con margen, y foco limitado a que se vean ambos bordes
  const sMax = 1060 / TW;
  const sc = Math.min(sMax, (1 + (c.s - 1) * 0.16) * (1 + 0.006 * Math.sin(t * 0.9)));
  const fx0 = c.fx + 8 * Math.sin(t * 0.6);
  const fx = Math.min(530 / sc, Math.max(TW - 530 / sc, fx0));
  return { ...c, s: sc, fx };
};
const toScreen = (c: Cam, x: number, y: number) => ({ x: 540 + (x - c.fx) * c.s, y: c.cy + (y - c.fy) * c.s });

// ---------- caja de selección tipo Figma (en pantalla) ----------
const Sel: React.FC<{ c: Cam; r: { x: number; y: number; w: number; h: number }; col: string; o: number; tag?: string; tagSide?: "up" | "down"; at?: number; t?: number }> = ({ c, r, col, o, tag, tagSide = "down" }) => {
  if (o <= 0.001) return null;
  const a = toScreen(c, r.x, r.y);
  const w = r.w * c.s;
  const h = r.h * c.s;
  const grow = 0.85 + 0.15 * o;
  const dot = (x: number, y: number) => <div style={{ position: "absolute", left: x - 6, top: y - 6, width: 12, height: 12, background: "#fff", border: `2.5px solid ${col}` }} />;
  return (
    <div style={{ position: "absolute", left: a.x + (w * (1 - grow)) / 2, top: a.y + (h * (1 - grow)) / 2, width: w * grow, height: h * grow, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, border: `3px solid ${col}`, background: `${col}22` }} />
      {dot(0, 0)}
      {dot(w * grow, 0)}
      {dot(0, h * grow)}
      {dot(w * grow, h * grow)}
      {tag ? (
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", [tagSide === "down" ? "top" : "bottom"]: h * grow + 16, whiteSpace: "nowrap", fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 1.5, color: "#fff", background: col, padding: "4px 12px" } as React.CSSProperties}>
          {tag}
        </div>
      ) : null}
    </div>
  );
};

// ---------- iconos de línea ----------
const ln = { fill: "none", stroke: WHITE, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const Laptop: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = WHITE }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} {...ln} stroke={col}>
    <rect x={-70} y={-60} width={140} height={92} rx={8} />
    <path d="M-95 44 H95 L82 58 H-82 Z" />
  </g>
);
const Server: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = WHITE }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} {...ln} stroke={col}>
    {[-60, -15, 30].map((yy) => (
      <g key={yy}>
        <rect x={-62} y={yy} width={124} height={38} rx={6} />
        <circle cx={-38} cy={yy + 19} r={4} fill={GREEN} stroke="none" />
        <path d={`M5 ${yy + 19} H44`} />
      </g>
    ))}
  </g>
);
const Router: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number }> = ({ x, y, s = 1, col = WHITE, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} {...ln} stroke={col} opacity={o}>
    <rect x={-46} y={-14} width={92} height={30} rx={8} />
    <path d="M-26 -14 L-34 -40 M26 -14 L34 -40" />
    <circle cx={-24} cy={1} r={3.5} fill={col} stroke="none" />
    <circle cx={-10} cy={1} r={3.5} fill={col} stroke="none" />
  </g>
);
const WifiIcon: React.FC<{ x: number; y: number; s?: number; col: string }> = ({ x, y, s = 1, col }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} {...ln} stroke={col} strokeWidth={7}>
    <path d="M-48 -14 A70 70 0 0 1 48 -14" />
    <path d="M-30 6 A42 42 0 0 1 30 6" />
    <circle cx={0} cy={28} r={7} fill={col} stroke="none" />
  </g>
);
const Building: React.FC<{ x: number; y: number; s?: number; col: string }> = ({ x, y, s = 1, col }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} {...ln} stroke={col} strokeWidth={6}>
    <rect x={-40} y={-50} width={80} height={100} rx={4} />
    {[-28, -2, 24].map((yy) => (
      <path key={yy} d={`M-22 ${yy} H-8 M8 ${yy} H22`} />
    ))}
    <path d="M-10 50 V30 H10 V50" />
  </g>
);

const MonoTxt: React.FC<{ x: number; y: number; txt: string; col?: string; size?: number; anchor?: "start" | "middle" | "end"; o?: number; w?: number }> = ({ x, y, txt, col = WHITE, size = 30, anchor = "middle", o = 1, w = 700 }) => (
  <text x={x} y={y} fill={col} opacity={o} fontFamily="JetBrains Mono" fontWeight={w} fontSize={size} textAnchor={anchor} letterSpacing={1.5}>
    {txt}
  </text>
);

// ---------- esquemas (sobre la terminal desenfocada) ----------
const PingTrip: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.ping1 - 0.1, T.entre - 0.05, 0.35, 0.3);
  if (o <= 0) return null;
  const t0 = T.paquete0;
  const go = io(t, t0, 0.9);
  const ret = io(t, t0 + 1.15, 0.9);
  const x = ret > 0 ? 830 - ret * 580 : 250 + go * 580;
  const y = ret > 0 ? 920 : 780;
  const ms = Math.round(clamp01((t - t0) / 2.05) * 12);
  const done = t > t0 + 2.05;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <Laptop x={200} y={860} s={1.15} />
      <Server x={880} y={860} s={1.15} />
      <MonoTxt x={200} y={980} txt="TU MAC" size={26} col="#9FB3C8" />
      <MonoTxt x={880} y={980} txt="GOOGLE" size={26} col="#9FB3C8" />
      <path d="M290 780 H790" stroke={TEAL} strokeWidth={3} strokeDasharray="10 12" opacity={0.6 * outc(t, t0 - 0.1, 0.3)} />
      <path d="M790 920 H290" stroke={GREEN} strokeWidth={3} strokeDasharray="10 12" opacity={0.6 * outc(t, t0 + 1.0, 0.3)} />
      <MonoTxt x={540} y={755} txt="ECHO REQUEST" size={26} col={TEAL} o={outc(t, t0, 0.3)} />
      <MonoTxt x={540} y={965} txt="ECHO REPLY" size={26} col={GREEN} o={outc(t, t0 + 1.1, 0.3)} />
      {t > t0 - 0.05 && !done ? <rect x={x - 22} y={y - 16} width={44} height={32} rx={6} fill={ret > 0 ? GREEN : TEAL} /> : null}
      {/* cronómetro */}
      <g opacity={outc(t, T.cronometra - 0.1, 0.3)}>
        <circle cx={540} cy={620} r={70} fill="none" stroke={AMBER} strokeWidth={5} />
        <path d={`M540 620 L${540 + 52 * Math.sin(ms * 0.5)} ${620 - 52 * Math.cos(ms * 0.5)}`} stroke={AMBER} strokeWidth={5} strokeLinecap="round" />
        <rect x={526} y={536} width={28} height={14} rx={3} fill={AMBER} />
        <MonoTxt x={540} y={1120} txt={`${ms} ms`} size={86} col={done ? AMBER : WHITE} w={800} />
        <MonoTxt x={540} y={1170} txt="IDA Y VUELTA" size={26} col="#9FB3C8" />
      </g>
    </svg>
  );
};

const Hops: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.c117 - 0.15, T.time - 0.1, 0.35, 0.3);
  if (o <= 0) return null;
  const n = 11;
  const prog = clamp01((t - T.c117) / (T.saltos - T.c117 + 0.2));
  const lit = Math.floor(prog * n + 0.0001);
  const ttl = 128 - lit;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <Laptop x={120} y={860} s={0.62} />
      <Server x={965} y={860} s={0.62} />
      {Array.from({ length: n }, (_, k) => {
        const x = 220 + k * 64;
        const on = k < lit;
        return (
          <g key={k}>
            <path d={`M${x - 32} 860 H${x + 32}`} stroke={on ? PURPLE : "rgba(255,255,255,0.2)"} strokeWidth={3} />
            <circle cx={x} cy={860} r={on ? 15 : 11} fill={on ? PURPLE : "rgba(255,255,255,0.15)"} />
          </g>
        );
      })}
      <MonoTxt x={540} y={1050} txt={`TTL ${ttl}`} size={92} w={800} col={lit === n ? PURPLE : WHITE} />
      <MonoTxt x={540} y={760} txt="CADA ROUTER RESTA 1" size={28} col="#9FB3C8" />
      <MonoTxt x={540} y={1150} txt="128 − 117 ≈ 11 SALTOS" size={44} col={PURPLE} o={outc(t, T.unos, 0.3)} />
    </svg>
  );
};

const Gauge: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.menos - 0.15, T.con1 - 0.05, 0.35, 0.3);
  if (o <= 0) return null;
  const X0 = 110;
  const X1 = 970;
  const sx = (ms: number) => X0 + ((X1 - X0) * ms) / 200;
  const g = outc(t, T.menos, 0.5);
  const r = outc(t, T.pasa, 0.5);
  const mk = io(t, T.menos, 0.8);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <MonoTxt x={540} y={700} txt="TU PING EN JUEGOS (ms)" size={28} col="#9FB3C8" />
      <rect x={X0} y={820} width={X1 - X0} height={40} rx={20} fill="rgba(255,255,255,0.08)" />
      <rect x={X0} y={820} width={(sx(30) - X0) * g} height={40} rx={20} fill={GREEN} />
      <rect x={sx(100)} y={820} width={(X1 - sx(100)) * r} height={40} fill={RED} rx={0} />
      {[0, 30, 100, 200].map((v) => (
        <MonoTxt key={v} x={sx(v)} y={910} txt={`${v}`} size={28} col="#C9D3DE" />
      ))}
      <MonoTxt x={sx(15)} y={790} txt="GENIAL" size={30} col={GREEN} o={outc(t, T.genial - 0.1, 0.3)} />
      <MonoTxt x={sx(150)} y={790} txt="SE NOTA" size={30} col={RED} o={outc(t, T.shooter - 0.1, 0.3)} />
      {/* tu ping de antes: 12 ms */}
      <g opacity={mk} transform={`translate(${sx(12 * mk)},0)`}>
        <path d="M0 872 L-14 900 H14 Z" fill={WHITE} />
        <MonoTxt x={0} y={1010} txt="12 ms" size={56} w={800} />
      </g>
    </svg>
  );
};

const Keys: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.control - 0.1, T.sale + 0.15, 0.2, 0.25);
  if (o <= 0) return null;
  const k1 = back(t, T.control - 0.05, 0.35);
  const k2 = back(t, T.c - 0.05, 0.35);
  const press = t > T.c + 0.1 && t < T.c + 0.3 ? 8 : 0;
  const cap = (x: number, label: string, s: number, w: number) => (
    <div style={{ position: "absolute", left: x - w / 2, top: 780 + press, width: w, height: 170, transform: `scale(${s})`, borderRadius: 26, background: "linear-gradient(180deg,#3A404A,#2A2F37)", border: "2px solid rgba(255,255,255,0.2)", boxShadow: `0 ${14 - press}px 0 #15181D`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: label.length > 2 ? 44 : 84, color: WHITE }}>
      {label}
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {cap(400, "control", k1, 280)}
      <div style={{ position: "absolute", left: 590, top: 820, fontFamily: SANS, fontWeight: 800, fontSize: 70, color: "#9FB3C8", opacity: k2 }}>+</div>
      {cap(760, "C", k2, 170)}
    </div>
  );
};

const Jitter: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.salta - 0.1, T.ahora - 0.05, 0.35, 0.3);
  if (o <= 0) return null;
  const pts = (vals: number[], y0: number, h: number) => vals.map((v, k) => `${120 + k * (840 / (vals.length - 1))},${y0 + h - (v / 200) * h}`).join(" ");
  const stable = [20, 21, 19, 20, 22, 20, 19, 21, 20, 20, 21, 19];
  const jumpy = [10, 180, 15, 200, 12, 140, 10, 190, 30, 160, 10, 200];
  const a = io(t, T.mejor - 0.1, 0.7);
  const b = io(t, T.diez - 0.2, 0.7);
  const clip = (p: number) => `inset(0 ${100 - p * 100}% 0 0)`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <MonoTxt x={540} y={560} txt="STDDEV = CUÁNTO SALTA" size={30} col="#9FB3C8" />
        <rect x={100} y={600} width={880} height={260} rx={14} fill="rgba(61,220,151,0.06)" stroke="rgba(61,220,151,0.35)" strokeWidth={2} />
        <rect x={100} y={900} width={880} height={300} rx={14} fill="rgba(255,77,94,0.06)" stroke="rgba(255,77,94,0.35)" strokeWidth={2} />
      </svg>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, clipPath: clip(a) }}>
        <polyline points={pts(stable, 640, 200)} fill="none" stroke={GREEN} strokeWidth={6} strokeLinejoin="round" />
        <MonoTxt x={140} y={660} txt="20 ms ESTABLE" size={30} col={GREEN} anchor="start" />
      </svg>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, clipPath: clip(b) }}>
        <polyline points={pts(jumpy, 960, 220)} fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
        <MonoTxt x={140} y={945} txt="DE 10 A 200 ms" size={30} col={RED} anchor="start" />
      </svg>
    </div>
  );
};

// veredicto grande (icono + texto)
const Verdict: React.FC<{ t: number; at: number; until: number; y: number; col: string; txt: string; icon: "wifi" | "isp" }> = ({ t, at, until, y, col, txt, icon }) => {
  const o = win(t, at, until, 0.25, 0.3);
  if (o <= 0) return null;
  const s = back(t, at, 0.4);
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", justifyContent: "center", opacity: o, transform: `scale(${0.8 + 0.2 * s})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(8,14,20,0.92)", border: `3px solid ${col}`, padding: "16px 34px 16px 22px" }}>
        <svg width={110} height={110} viewBox="-60 -60 120 120">{icon === "wifi" ? <WifiIcon x={0} y={-6} s={0.95} col={col} /> : <Building x={0} y={0} s={0.9} col={col} />}</svg>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: "#fff", letterSpacing: -1 }}>{txt}</div>
      </div>
    </div>
  );
};

// ---------- escena principal ----------
const Stage: React.FC = () => {
  const { t } = useT();
  const phase = t < T.ahora ? 1 : t < T.si2 ? 2 : t < T.manda ? 3 : 4;
  const c = camAt(t);
  // desenfoque de la terminal cuando sale un esquema encima
  const dim = Math.max(
    win(t, T.ping1 - 0.1, T.entre - 0.05, 0.35, 0.3),
    win(t, T.c117 - 0.15, T.time - 0.1, 0.35, 0.3),
    win(t, T.menos - 0.15, T.sale - 0.05, 0.35, 0.3),
    win(t, T.salta - 0.1, T.ahora - 0.05, 0.35, 0.3),
  );
  const clearFlash = Math.max(0, 1 - Math.abs(t - T.ahora - 0.05) / 0.12);
  const ent = outc(t, -0.2, 0.3);

  // cajas de la fase 1
  const seqO = (k: number) => win(t, T.cada0 + 0.15 + k * 0.22, T.ves - 0.05, 0.2, 0.2);
  const seqRows = [2, 3, 5, 6];
  const preview = (k: number) => win(t, T.pero + 0.1 + k * 0.28, T.pero + 0.45 + k * 0.28, 0.12, 0.15);

  return (
    <>
      {phase <= 2 || phase === 4 ? (
        <div style={{ position: "absolute", left: 0, top: 400, width: 1080, height: 940, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -400, width: TW, height: WIN_H, transformOrigin: "0 0", transform: `translate(${540 - c.fx * c.s}px, ${c.cy - c.fy * c.s}px) scale(${c.s * (0.96 + 0.04 * ent)})`, filter: dim > 0.01 ? `blur(${dim * 7}px) brightness(${1 - dim * 0.55})` : undefined, opacity: ent }}>
          {phase === 2 ? (
            <div style={{ opacity: outc(t, T.haz - 0.25, 0.3) }}><Window lines={S2} t={t} h={WIN_H} title="Terminal — zsh" caret /></div>
          ) : (
            <Window lines={S1} t={phase === 4 ? 1e9 : t} h={WIN_H} title="Terminal — zsh" caret={phase === 1 && t < T.sale} />
          )}
        </div>
        </div>
      ) : null}

      {phase === 1 ? (
        <>
          {/* gancho: el timeout parpadea en rojo */}
          <Sel c={c} r={fld(S1, 4, "Request timeout for icmp_seq 2")} col={RED} o={win(t, T.culpa0 - 0.1, T.pero, 0.15, 0.2)} tag="¿WIFI O COMPAÑÍA?" />
          {/* "saber leerlo": repaso rápido de los campos */}
          {[fld(S1, 1, "(142.250.184.174)"), fld(S1, 2, "icmp_seq=0"), fld(S1, 2, "ttl=117"), fld(S1, 2, "time=12.345 ms")].map((r, k) => (
            <Sel key={k} c={c} r={r} col={[BLUE, AMBER, PURPLE, TEAL][k]} o={preview(k)} />
          ))}
          {/* IP y DNS */}
          <Sel c={c} r={fld(S1, 1, "(142.250.184.174)")} col={BLUE} o={win(t, T.entre + 0.1, T.cada0 - 0.1, 0.25, 0.2)} tag="IP DEL SERVIDOR" />
          <Sel c={c} r={fld(S1, 1, "google.com")} col={BLUE} o={win(t, T.dns, T.cada0 - 0.1, 0.25, 0.2)} tag="DNS: NOMBRE → IP" tagSide="up" />
          {/* números de paquete */}
          {seqRows.map((row, k) => (
            <Sel key={row} c={c} r={fld(S1, row, `icmp_seq=${row === 2 ? 0 : row === 3 ? 1 : row === 5 ? 3 : 4}`)} col={AMBER} o={seqO(k)} tag={k === 0 ? "Nº DE PAQUETE" : undefined} tagSide="up" />
          ))}
          <Sel c={c} r={fld(S1, 4, "icmp_seq 2")} col={AMBER} o={win(t, T.cada0 + 0.15 + 2 * 0.22 + 0.1, T.ves - 0.05, 0.2, 0.2)} />
          {/* timeout */}
          <Sel c={c} r={fld(S1, 4, "Request timeout")} col={RED} o={win(t, T.request - 0.05, T.ttl - 0.1, 0.2, 0.2)} tag={t > T.ese - 0.05 ? "SE PERDIÓ" : undefined} />
          {/* ttl */}
          <Sel c={c} r={fld(S1, 2, "ttl=117")} col={PURPLE} o={win(t, T.ttl, T.c117 - 0.05, 0.2, 0.2)} tag="TIME TO LIVE" />
          {/* time */}
          <Sel c={c} r={fld(S1, 2, "time=12.345 ms")} col={TEAL} o={win(t, T.time, T.menos - 0.1, 0.2, 0.2)} tag={t > T.juegos - 0.4 ? "TU PING" : "IDA Y VUELTA"} />
          {/* resumen */}
          <Sel c={c} r={fld(S1, 9, "20.0% packet loss")} col={RED} o={win(t, T.packet - 0.05, T.stddev - 0.1, 0.2, 0.2)} tag={t > T.siempre0 - 0.1 ? "LO SANO: 0.0%" : "PAQUETES PERDIDOS"} />
          <Sel c={c} r={fld(S1, 10, "stddev")} col={GREEN} o={win(t, T.stddev, T.salta - 0.1, 0.2, 0.2)} tagSide="up" tag="DESVIACIÓN" />
          <Sel c={c} r={fld(S1, 10, "0.835")} col={GREEN} o={win(t, T.stddev + 0.25, T.salta - 0.1, 0.2, 0.2)} />
          <PingTrip t={t} />
          <Hops t={t} />
          <Gauge t={t} />
          <Keys t={t} />
          <Jitter t={t} />
        </>
      ) : null}

      {phase === 2 ? (
        <>
          <Suspects t={t} />
          <Sel c={c} r={fld(S2, 0, "192.168.1.1")} col={BLUE} o={win(t, T.haz + 0.6, T.si1, 0.25, 0.2)} tag="TU ROUTER" tagSide="down" />
          <Sel c={c} r={fld(S2, 3, "Request timeout")} col={RED} o={win(t, T.si1, T.si2, 0.2, 0.2)} />
          <Sel c={c} r={fld(S2, 5, "Request timeout")} col={RED} o={win(t, T.si1 + 0.12, T.si2, 0.2, 0.2)} />
          <Sel c={c} r={fld(S2, 8, "40.0% packet loss")} col={RED} o={win(t, T.si1 + 0.24, T.si2, 0.2, 0.2)} />
          <Verdict t={t} at={T.wifi - 0.35} until={T.si2 + 0.05} y={1180} col={RED} txt="TU WIFI" icon="wifi" />
        </>
      ) : null}

      {phase === 3 ? <TwoPings t={t} /> : null}

      {phase === 4 ? <Outro t={t} /> : null}

      {clearFlash > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${clearFlash})` }} /> : null}
    </>
  );
};

// "Ahora, la culpa": los dos sospechosos, antes del ping al router
const Suspects: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.ahora + 0.05, T.haz + 0.1, 0.25, 0.25);
  if (o <= 0) return null;
  const a = back(t, T.ahora + 0.05, 0.4);
  const b = back(t, T.culpa1 - 0.1, 0.4);
  const q = back(t, T.culpa1 + 0.15, 0.4);
  const card = (col: string, txt: string, icon: "wifi" | "isp", k: number) => (
    <div style={{ width: 400, height: 380, transform: `scale(${0.7 + 0.3 * k})`, opacity: k, background: "rgba(8,14,20,0.92)", border: `3px solid ${col}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <svg width={180} height={180} viewBox="-60 -60 120 120">{icon === "wifi" ? <WifiIcon x={0} y={-6} s={1} col={col} /> : <Building x={0} y={0} s={0.95} col={col} />}</svg>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#fff" }}>{txt}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: o }}>
      {card(RED, "TU WIFI", "wifi", a)}
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 90, color: "#9FB3C8", opacity: q }}>?</div>
      {card(AMBER, "TU COMPAÑÍA", "isp", b)}
    </div>
  );
};

// router bien / 8.8.8.8 mal, una ventana encima de otra
const MiniWin: React.FC<{ lines: Ln[]; t: number; top: number; at: number; ok: boolean }> = ({ lines, t, top, at, ok }) => {
  const s = 0.86;
  const h = TOP + lines.length * LH + 22;
  const o = outc(t, at - 0.1, 0.35);
  const y = top + (1 - o) * 60;
  const last = lines.length - 1;
  const lossLine = lines.findIndex((l) => l.s.includes("packet loss"));
  const lossTxt = lines[lossLine].s.match(/[\d.]+% packet loss/)![0];
  const r = fld(lines, lossLine, lossTxt);
  const so = win(t, lines[lossLine].at + 0.1, 1e9, 0.25, 0.1);
  void last;
  return (
    <div style={{ position: "absolute", left: 540 - (TW * s) / 2, top: y, width: TW, height: h, transformOrigin: "0 0", transform: `scale(${s})`, opacity: o }}>
      <Window lines={lines} t={t} h={h} title="Terminal — zsh" />
      {so > 0 ? (
        <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, border: `3px solid ${ok ? GREEN : RED}`, background: `${ok ? GREEN : RED}22`, opacity: so }} />
      ) : null}
    </div>
  );
};
const TwoPings: React.FC<{ t: number }> = ({ t }) => (
  <>
    <MiniWin lines={ROUTER_OK} t={t} top={500} at={T.si2} ok />
    <MiniWin lines={GOOGLE_KO} t={t} top={830} at={T.ocho - 0.2} ok={false} />
    <Verdict t={t} at={T.es_comp - 0.4} until={T.manda + 0.1} y={1150} col={AMBER} txt="TU COMPAÑÍA" icon="isp" />
  </>
);

// cierre: vuelve la terminal del principio (bucle) con los dos culpables
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const o = outc(t, T.manda - 0.05, 0.4);
  return (
    <div style={{ position: "absolute", left: 0, top: 1190, width: 1080, display: "flex", justifyContent: "center", gap: 40, opacity: o }}>
      {[
        { c: RED, txt: "WIFI", i: "wifi" as const },
        { c: AMBER, txt: "COMPAÑÍA", i: "isp" as const },
      ].map((v) => (
        <div key={v.txt} style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(8,14,20,0.92)", border: `3px solid ${v.c}`, padding: "10px 24px 10px 14px" }}>
          <svg width={70} height={70} viewBox="-60 -60 120 120">{v.i === "wifi" ? <WifiIcon x={0} y={-6} s={0.95} col={v.c} /> : <Building x={0} y={0} s={0.9} col={v.c} />}</svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>{v.txt}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- mascota abajo en el centro ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.culpa0, g: "shrug" },
  { at: T.pero, g: "point" },
  { at: T.ping1, g: "explain" },
  { at: T.entre, g: "point" },
  { at: T.cada0, g: "explain" },
  { at: T.ves, g: "point" },
  { at: T.ese, g: "shrug" },
  { at: T.ttl, g: "explain" },
  { at: T.time, g: "point" },
  { at: T.genial, g: "cheer" },
  { at: T.pasa, g: "shrug" },
  { at: T.con1, g: "explain" },
  { at: T.packet, g: "point" },
  { at: T.stddev, g: "explain" },
  { at: T.ahora, g: "point" },
  { at: T.wifi, g: "shrug" },
  { at: T.si2, g: "explain" },
  { at: T.es_comp, g: "point" },
  { at: T.manda, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = React.useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.58;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.genial, T.wifi, T.es_comp];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 30 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.3];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  const base = 2010 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  ping: TEAL, culpa: RED, paquete: AMBER, ip: BLUE, dns: BLUE, timeout: RED, perdio: RED, ttl: PURPLE, "117": PURPLE,
  "11": PURPLE, time: TEAL, "30": GREEN, genial: GREEN, "100": RED, resumen: WHITE, loss: RED, "0": GREEN, stddev: GREEN,
  estable: GREEN, router: BLUE, wifi: RED, "8.8.8.8": AMBER, compania: AMBER, mandaselo: TEAL,
};
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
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
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  // "Ping" al inicio de frase y "ping" de los juegos también llevan caja; solo la primera palabra clave de cada trozo
  let boxed = false;
  return (
    <Abs style={{ top: 300, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const nk = norm(w.w);
        let key = KEY[nk];
        if (key && boxed) key = undefined as unknown as string;
        if (key) boxed = true;
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 54,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}2E` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

const Grain: React.FC = () => {
  const { frame } = useT();
  const seed = frame % 8;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
      </filter>
      <rect width="100%" height="100%" filter={`url(#g${seed})`} />
    </svg>
  );
};

export const PingReel: React.FC = () => {
  const { t } = useT();
  const fadeOut = clamp01((DURATION - t) / 0.45);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(34,211,238,0.10) 0%, rgba(10,26,36,0) 55%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
      <Stage />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,26,36,0.92) 0%, rgba(10,26,36,0) 22%, rgba(10,26,36,0) 70%, rgba(10,26,36,0.75) 100%)", pointerEvents: "none" }} />
      <Abs style={{ left: 40, top: 1480, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>Ejemplo en macOS</Abs>
      <Abs style={{ right: 40, top: 1480, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Presenter />
      <Captions />
      <Grain />
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/leer-ping.wav")} />
    </AbsoluteFill>
  );
};
