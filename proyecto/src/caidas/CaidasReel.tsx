// Vídeo: caídas en cadena: Microsoft, aviones de EE. UU. y bancos en cinco días (2026-11-17). ~45 s, voz Marcos The Agent.
// Mundo visual: "sala de crisis": panel de estado arriba con los 3 sistemas que pasan a rojo, pantalla de detalle que cambia
// con cada frase (capturas reales de Al Jazeera, Fortune y Wikipedia, fotos reales de aeropuertos, router, cajero, dinero).
// Fondo distinto por bloque: rojo alarma (gancho), azul noche (Microsoft/aviones), rojo oscuro (bancos), gris acero (causa),
// ámbar (pregunta). Sin saltos de zoom en los cortes (feedback 2026-11-16).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../caidas.timing.json";
import envJson from "../caidas.env.json";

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
const img = (f: string) => staticFile(`caidas/${f}`);

const INK = "#141A26";
const RED = "#E5243B";
const GREEN = "#17B26A";
const GOLD = "#F2B33D";
const BLUE = "#1F6FEB";
const TEAL = "#14D3D6";

export const T = {
  cinco: A("5"),
  tres: A("3"),
  vida: A("vida"),
  primero: A("primero"),
  microsoft: A("microsoft"),
  outlook: A("outlook"),
  teams: A("teams"),
  medio: A("medio"),
  mas0: A("mas", 0),
  cienmil: A("100.000"),
  hora: A("hora"),
  despues: A("despues"),
  estados: A("estados"),
  aviones0: A("aviones", 0),
  tierra: A("tierra"),
  eso0: A("eso", 0),
  dos: A("dos"),
  una: A("una", 1),
  once: A("11"),
  y_lunes: A("y", 1),
  lunes: A("lunes"),
  bancos: A("bancos"),
  chase: A("chase"),
  grande: A("grande"),
  deja1: A("deja", 1),
  miles: A("miles"),
  mover: A("mover"),
  dinero: A("dinero"),
  ciber: A("ciberataque"),
  no: A("no"),
  eso1: A("eso", 1),
  miedo: A("miedo"),
  router: A("router"),
  saturo: A("saturo"),
  aviones1: A("aviones", 1),
  fallo: A("fallo"),
  software: A("software"),
  tumbo: A("tumbo"),
  todo: A("todo"),
  hilo: A("hilo"),
  asi: A("asi"),
  si: A("si"),
  manana: A("manana"),
  efectivo: A("efectivo"),
  te: A("te"),
  leo: A("leo"),
  comentarios: A("comentarios"),
};
// cortes de bloque
const CUTS = [T.primero - 0.15, T.y_lunes - 0.15, T.ciber - 0.15, T.todo - 0.15, END - 0.05];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
const BGS = [
  { a: "#8f1422", b: "#4a0912", c: "#1c0307", glow: "rgba(255,60,60,0.35)", warm: "rgba(255,160,60,0.18)" }, // alarma
  { a: "#1f3a74", b: "#101f45", c: "#060d22", glow: "rgba(90,160,255,0.30)", warm: "rgba(229,36,59,0.18)" }, // noche
  { a: "#6e1424", b: "#3a0a14", c: "#160409", glow: "rgba(255,90,90,0.28)", warm: "rgba(31,111,235,0.22)" }, // bancos
  { a: "#3d4a57", b: "#1f2730", c: "#0b1016", glow: "rgba(150,220,255,0.22)", warm: "rgba(229,36,59,0.20)" }, // acero
  { a: "#7a5222", b: "#3f2a12", c: "#1c1208", glow: "rgba(255,200,120,0.30)", warm: "rgba(229,36,59,0.16)" }, // ámbar
  { a: "#2b3a6e", b: "#161f40", c: "#0a0f22", glow: "rgba(20,211,214,0.30)", warm: "rgba(242,179,61,0.22)" }, // cierre
];
const BgLayer: React.FC<{ i: number; op: number }> = ({ i, op }) => {
  const { t } = useT();
  const g = BGS[i];
  // luz de alarma que gira (sirena) muy suave
  const siren = 0.5 + 0.5 * Math.sin(t * 4.2);
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse at 50% 30%, ${g.a} 0%, ${g.b} 45%, ${g.c} 100%)` }}>
      <div style={{ position: "absolute", left: -200 + Math.sin(t * 0.5 + i) * 200, top: 150 + Math.cos(t * 0.4) * 120, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${g.glow} 0%, transparent 60%)`, opacity: 0.7 + 0.3 * siren }} />
      <div style={{ position: "absolute", left: Math.cos(t * 0.3) * 140, top: 1050, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${g.warm} 0%, transparent 62%)` }} />
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1] - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b1018" }}>
      {b > 0 && p < 1 ? <BgLayer i={prev} op={1} /> : null}
      <BgLayer i={b} op={p} />
      {/* rejilla de sala de control + pantallas desenfocadas flotando: profundidad */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 12) % 90}px`, opacity: 0.8 }} />
      {Array.from({ length: 11 }).map((_, i) => {
        const w = 110 + rnd(i) * 170;
        const y = ((rnd(i + 40) * 2100 - t * 18 * (1 + (i % 3))) % 2100 + 2100) % 2100 - 150;
        const red = i % 3 === 0;
        const blink = red ? 0.5 + 0.5 * Math.sin(t * 6 + i) : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 80 + Math.sin(t * 0.3 + i) * 30,
              top: y,
              width: w,
              height: w * 0.62,
              borderRadius: 14,
              background: red ? `rgba(229,36,59,${0.35 * blink})` : "linear-gradient(135deg, rgba(255,255,255,0.18), rgba(120,170,255,0.10))",
              border: "5px solid rgba(255,255,255,0.10)",
              filter: `blur(${8 + (i % 4) * 3}px)`,
              opacity: 0.6,
              transform: `rotate(${Math.sin(t * 0.4 + i) * 8}deg)`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; children: React.ReactNode; origin?: string; instant?: boolean; from?: "up" | "zoom" | "left" | "right" }> = ({ at, until = 999, x, y, children, origin = "50% 50%", instant, from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  // sale del todo antes de "until": la siguiente pantalla nunca se solapa con esta (regla 12)
  if (t < at - 0.02 || t >= until) return null;
  const p = instant ? 1 : sp(at, 230, 16);
  const out = ease(t, until - 0.16, 0.16, Easing.in(Easing.cubic));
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
const Dot: React.FC<{ c: string; s?: number; t: number }> = ({ c, s = 18, t }) => (
  <div style={{ width: s, height: s, borderRadius: s, background: c, boxShadow: `0 0 ${s}px ${c}`, opacity: c === RED ? 0.6 + 0.4 * Math.abs(Math.sin(t * 5)) : 1 }} />
);
// ventana con barra tipo navegador
const Card: React.FC<{ title: string; w: number; h: number; children?: React.ReactNode; accent?: string; dark?: boolean; style?: React.CSSProperties; bodyBg?: string }> = ({ title, w, h, children, accent = BLUE, dark, style, bodyBg }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: dark ? "#111725" : "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 4px 0 rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
    <div style={{ height: 66, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", background: dark ? "#1a2233" : "#F3F5F9", borderBottom: `4px solid ${accent}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: dark ? "#fff" : INK, whiteSpace: "nowrap", overflow: "hidden", marginLeft: 8 }}>{title}</div>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: bodyBg }}>{children}</div>
  </div>
);
const Stamp: React.FC<{ at: number; text: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, text, color = RED, size = 70, rot = -10, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 18, padding: "4px 22px", letterSpacing: 2, whiteSpace: "nowrap", background: "rgba(255,255,255,0.9)", ...style }}>
      {text}
    </div>
  );
};
const Logo: React.FC<{ src: string; s: number; style?: React.CSSProperties; pad?: number; bg?: string; radius?: number }> = ({ src, s, style, pad = 0, bg = "#fff", radius }) => (
  <div style={{ width: s, height: s, borderRadius: radius ?? s * 0.22, overflow: "hidden", background: bg, boxShadow: "0 14px 34px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={img(src)} style={{ width: s - pad * 2, height: s - pad * 2, objectFit: "contain" }} />
  </div>
);
const Photo: React.FC<{ src: string; w: number; h: number; from: number; dur: number; z0?: number; z1?: number; ox?: string; style?: React.CSSProperties; dark?: number }> = ({ src, w, h, from, dur, z0 = 1.05, z1 = 1.18, ox = "50% 50%", style, dark = 0 }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.quad));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", ...style }}>
      <Img src={img(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z0 + (z1 - z0) * p})`, transformOrigin: ox }} />
      {dark ? <div style={{ position: "absolute", inset: 0, background: `rgba(10,5,10,${dark})` }} /> : null}
    </div>
  );
};
const Shot: React.FC<{ src: string; w: number; h: number; y0?: number; y1?: number; from: number; dur: number; style?: React.CSSProperties }> = ({ src, w, h, y0 = 0, y1 = 0, from, dur, style }) => {
  const { t } = useT();
  const p = ease(t, from, dur, Easing.inOut(Easing.cubic));
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#fff", ...style }}>
      <Img src={img(`shots/${src}`)} style={{ position: "absolute", left: 0, top: -(y0 + (y1 - y0) * p), width: w }} />
    </div>
  );
};
const XBadge: React.FC<{ s: number; at: number }> = ({ s, at }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.2, Easing.out(Easing.back(2.5)));
  return (
    <div style={{ position: "absolute", right: -s * 0.25, top: -s * 0.25, width: s, height: s, borderRadius: s, background: RED, border: "6px solid #fff", transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>
      <svg width={s * 0.5} height={s * 0.5} viewBox="0 0 20 20">
        <path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.primero, g: "explain" },
  { at: T.cienmil, g: "shrug" },
  { at: T.estados, g: "point" },
  { at: T.eso0, g: "explain" },
  { at: T.once, g: "shrug" },
  { at: T.y_lunes, g: "point" },
  { at: T.miles, g: "shrug" },
  { at: T.ciber, g: "explain" },
  { at: T.no, g: "shrug" },
  { at: T.router, g: "point" },
  { at: T.fallo, g: "explain" },
  { at: T.todo, g: "shrug" },
  { at: T.si, g: "point" },
  { at: T.leo, g: "explain" },
  { at: END, g: "wave" },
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
  const pin = idx < 0 ? 0 : sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next && idx >= 0 ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 105 : 105;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1640 + Math.sin(t * 3.1) * 7;
  const hops = [T.tierra, T.chase, T.no, T.efectivo];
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

// ---------- zonas ----------
const DW = 690;
const DH = 600;
const DTOP = 625;
const IW = DW;
const IH = DH - 66;
const useDetailX = () => {
  const { t } = useT();
  let x = 380;
  SIDES.forEach((s, i) => {
    if (i === 0) return;
    const target = s.side === "L" ? 380 : 10;
    const p = ease(t, s.at - 0.15, 0.4, Easing.inOut(Easing.cubic));
    x = x + (target - x) * p;
  });
  return x;
};
const Detail: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; accent?: string; dark?: boolean; bodyBg?: string; enter?: "zoom" | "up" | "left" | "right" }> = ({ from, to, title, children, accent, dark, bodyBg, enter }) => {
  const x = useDetailX();
  return (
    <Pop at={from} until={to} x={x} y={DTOP} from={enter}>
      <Card title={title} w={DW} h={DH} accent={accent} dark={dark} bodyBg={bodyBg}>
        {children}
      </Card>
    </Pop>
  );
};

// ---------- panel de estado: 3 sistemas ----------
type Sys = { k: string; logo: string; name: string; day: string; down: number; bg?: string; pad?: number };
const SYS: Sys[] = [
  { k: "ms", logo: "microsoft.svg", name: "Microsoft 365", day: "12 NOV", down: T.cinco + 0.05, pad: 16 },
  { k: "faa", logo: "fav_faa.gov.png", name: "Vuelos EE. UU.", day: "13 NOV", down: T.tres + 0.05, pad: 8 },
  { k: "bank", logo: "fav_chase.com.png", name: "Bancos", day: "16 NOV", down: T.vida - 0.1, pad: 0 },
];
const focusAt = (t: number) => (t < CUTS[0] ? -1 : t < T.despues - 0.1 ? 0 : t < CUTS[1] ? 1 : t < CUTS[2] ? 2 : t < T.fallo - 0.1 ? 1 : 2);
const SysRow: React.FC<{ s: Sys; big: boolean; focus: boolean; dim: boolean }> = ({ s, big, focus, dim }) => {
  const { t } = useT();
  const down = t >= s.down;
  const flip = ease(t, s.down, 0.2);
  const h = big ? 170 : 76;
  const L = big ? 116 : 54;
  return (
    <div style={{ height: h, borderRadius: big ? 26 : 18, background: focus ? "rgba(229,36,59,0.22)" : "rgba(255,255,255,0.06)", border: focus ? `3px solid ${RED}` : "3px solid transparent", display: "flex", alignItems: "center", gap: big ? 26 : 18, padding: big ? "0 26px" : "0 16px", opacity: dim ? 0.55 : 1, transform: `scale(${focus && !big ? 1.0 : 1})` }}>
      <Logo src={s.logo} s={L} pad={big ? s.pad ?? 0 : (s.pad ?? 0) / 2} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: big ? 46 : 30, color: "#fff", whiteSpace: "nowrap" }}>{s.name}</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: big ? 26 : 20, color: "rgba(255,255,255,0.6)" }}>{s.day} 2026</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Dot c={down ? RED : GREEN} s={big ? 24 : 16} t={t} />
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: big ? 36 : 24, color: down ? RED : GREEN, transform: `scaleY(${down ? flip : 1})`, whiteSpace: "nowrap", width: big ? 170 : 116 }}>{down ? "CAÍDO" : "OK"}</div>
      </div>
    </div>
  );
};
const StatusBoard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t > CUTS[3] - 0.05) return null;
  // del gancho (grande, centrado) al panel de arriba (pequeño)
  const m = sp(CUTS[0], 160, 18);
  const big = m < 0.5;
  const out = ease(t, CUTS[3] - 0.3, 0.25, Easing.in(Easing.cubic));
  const top = 300 + (270 - 300) * m;
  const h = big ? 680 : 330;
  const f = focusAt(t);
  const alarm = t > T.vida ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  return (
    <Abs style={{ left: 60, top, width: 960, opacity: (1 - out) * (big ? 1 - clamp01((m - 0.4) * 10) : clamp01((m - 0.5) * 10)), transform: `translateY(${-out * 300}px)` }}>
      <Card title={big ? "Estado de los sistemas · EE. UU." : "Estado de los sistemas"} w={960} h={h} accent={RED} dark>
        <div style={{ position: "absolute", right: 26, top: -50, fontFamily: SANS, fontWeight: 800, fontSize: 22, color: "rgba(255,255,255,0.55)" }}>noticiasde.ia</div>
        <div style={{ position: "absolute", left: 22, right: 22, top: big ? 26 : 16, display: "flex", flexDirection: "column", gap: big ? 26 : 10 }}>
          {SYS.map((s, i) => (
            <SysRow key={s.k} s={s} big={big} focus={f === i} dim={f >= 0 && f !== i} />
          ))}
        </div>
        {big ? <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 120px rgba(229,36,59,${alarm * 0.55})`, pointerEvents: "none" }} /> : null}
      </Card>
    </Abs>
  );
};

// ---------- BLOQUE 2: Microsoft ----------
const OutlookScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <Detail from={CUTS[0] + 0.1} to={T.medio - 0.1} title="outlook.live.com" accent={BLUE} bodyBg="#F4F6FA">
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center", gap: 46 }}>
        {[
          { src: "microsoft.svg", at: T.microsoft, pad: 26 },
          { src: "outlook.svg", at: T.outlook, pad: 22 },
          { src: "teams.png", at: T.teams, pad: 22 },
        ].map((l, i) => {
          const p = sp(l.at - 0.1, 240, 14);
          return (
            <div key={i} style={{ position: "relative", transform: `scale(${p}) translateY(${Math.sin(t * 2 + i) * 6}px)`, opacity: clamp01(p * 2) }}>
              <Logo src={l.src} s={170} pad={l.pad} />
              <XBadge s={66} at={l.at + 0.35} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 290, borderRadius: 22, background: "#fff", border: "2px solid #e1e5ee", padding: "30px 34px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)", opacity: clamp01((t - T.teams) * 4) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: INK }}>No se puede conectar</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#5b6476", marginTop: 12, lineHeight: 1.35 }}>Error 503 · Inténtalo más tarde</div>
        <div style={{ marginTop: 22, height: 14, borderRadius: 7, background: "#e8ebf2", overflow: "hidden" }}>
          <div style={{ width: `${30 + 20 * Math.sin(t * 3)}%`, height: "100%", background: RED, borderRadius: 7 }} />
        </div>
      </div>
    </Detail>
  );
};
const AJMsScene: React.FC = () => (
  <Detail from={T.medio - 0.1} to={T.mas0 - 0.12} title="aljazeera.com" accent="#FA9000" enter="right">
    <Shot src="aljazeera_ms.png" w={IW} h={IH} y0={120} y1={260} from={T.medio} dur={1.2} />
  </Detail>
);
const SpikeScene: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.mas0, 1.3, Easing.out(Easing.cubic));
  const n = Math.round(100000 * p);
  const pts = Array.from({ length: 40 }).map((_, i) => {
    const x = (i / 39) * 600;
    const k = i / 39;
    const spike = k > 0.55 ? Math.min(1, (k - 0.55) * 4) : 0;
    const y = 300 - (8 + rnd(i) * 14 + spike * 250 * p);
    return `${x},${y}`;
  });
  return (
    <Detail from={T.mas0 - 0.12} to={T.despues - 0.1} title="Informes de fallos · 1 hora" accent={RED} dark>
      <div style={{ position: "absolute", left: 40, top: 30, fontFamily: MONO, fontWeight: 800, fontSize: 92, color: RED, textShadow: "0 0 30px rgba(229,36,59,0.5)" }}>{n.toLocaleString("es-ES")}</div>
      <div style={{ position: "absolute", left: 44, top: 140, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.7)" }}>avisos de usuarios</div>
      <svg width={620} height={320} style={{ position: "absolute", left: 35, top: 210 }}>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="0" x2="600" y1={60 + i * 80} y2={60 + i * 80} stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        ))}
        <polyline points={`0,300 ${pts.join(" ")} 600,300`} fill="rgba(229,36,59,0.25)" stroke="none" />
        <polyline points={pts.join(" ")} fill="none" stroke={RED} strokeWidth="6" strokeLinejoin="round" />
      </svg>
    </Detail>
  );
};

// ---------- BLOQUE 2: aviones ----------
const BoardScene: React.FC = () => {
  const { t } = useT();
  return (
    <Detail from={T.despues - 0.1} to={T.aviones0 - 0.12} title="Salidas · Departures" accent={GOLD} dark>
      <Photo src="tablero_2.jpg" w={IW} h={IH} from={T.despues} dur={2.5} z0={1.1} z1={1.3} dark={0.2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.estados + 0.15} text="CANCELADO" size={74} rot={-8} style={{ position: "relative" }} />
      </div>
      <div style={{ position: "absolute", left: 24, bottom: 24, opacity: clamp01((t - T.estados) * 3) }}>
        <Logo src="fav_faa.gov.png" s={110} pad={6} />
      </div>
    </Detail>
  );
};
const PlanesScene: React.FC = () => (
  <Detail from={T.aviones0 - 0.12} to={T.eso0 - 0.12} title="Aeropuerto · 13 nov" accent={RED} dark enter="left">
    <Photo src="aviones_1.jpg" w={IW} h={IH} from={T.aviones0} dur={1.3} z0={1.05} z1={1.2} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
      <Stamp at={T.tierra} text="EN TIERRA" size={84} rot={-6} style={{ position: "relative" }} />
    </div>
  </Detail>
);
const TimelineScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const items = [
    { y: "2001", txt: "11-S", at: T.dos, hi: T.once - 0.1 },
    { y: "2023", txt: "Fallo NOTAM", at: T.dos + 0.25, hi: 999 },
    { y: "2026", txt: "13 nov", at: T.eso0 + 0.1, hi: 999 },
  ];
  return (
    <Detail from={T.eso0 - 0.12} to={CUTS[1]} title="Parones aéreos en todo EE. UU." accent={RED} dark>
      <div style={{ position: "absolute", left: 60, top: 70, bottom: 60, width: 8, borderRadius: 4, background: "rgba(255,255,255,0.15)" }} />
      {items.map((it, i) => {
        const p = sp(it.at, 240, 16);
        const hi = t > it.hi;
        const now = i === 2;
        return (
          <div key={i} style={{ position: "absolute", left: 40, top: 50 + i * 160, display: "flex", alignItems: "center", gap: 30, opacity: clamp01(p * 2), transform: `translateX(${(1 - p) * 120}px)` }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: now || hi ? RED : "#fff", border: "6px solid #111725", boxShadow: now || hi ? `0 0 24px ${RED}` : "none" }} />
            <div style={{ borderRadius: 20, padding: "14px 26px", background: hi ? "rgba(229,36,59,0.25)" : now ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)", border: hi ? `3px solid ${RED}` : "3px solid transparent", transform: `scale(${hi ? 1.06 : 1})`, transformOrigin: "0 50%" }}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: "#fff", lineHeight: 1 }}>{it.y}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: hi ? "#ffb3bd" : "rgba(255,255,255,0.7)", marginTop: 4 }}>{it.txt}</div>
            </div>
          </div>
        );
      })}
    </Detail>
  );
};

// ---------- BLOQUE 3: bancos ----------
const BanksScene: React.FC = () => {
  const { t } = useT();
  const L = [
    { src: "fav_chase.com.png", x: 40, y: 40 },
    { src: "fav_wellsfargo.com.png", x: 250, y: 40 },
    { src: "fav_bankofamerica.com.png", x: 460, y: 40 },
    { src: "fav_capitalone.com.png", x: 145, y: 260 },
    { src: "fav_zellepay.com.png", x: 355, y: 260 },
  ];
  return (
    <Detail from={CUTS[1] + 0.1} to={T.chase - 0.12} title="Banca online · 16 nov" accent={RED} bodyBg="#F4F6FA">
      {L.map((l, i) => {
        const at = T.y_lunes + 0.15 + i * 0.12;
        const p = ease(t, at, 0.35, Easing.out(Easing.back(1.6)));
        const fall = ease(t, T.bancos + 0.1 + i * 0.06, 0.5, Easing.in(Easing.quad));
        return (
          <div key={i} style={{ position: "absolute", left: l.x, top: l.y + fall * 40, transform: `scale(${p}) rotate(${fall * (i % 2 ? 8 : -8)}deg)`, opacity: clamp01(p * 2) }}>
            <div style={{ position: "relative" }}>
              <Logo src={l.src} s={180} />
              <XBadge s={60} at={T.bancos + 0.1 + i * 0.06} />
            </div>
          </div>
        );
      })}
    </Detail>
  );
};
const ChaseScene: React.FC = () => (
  <Detail from={T.chase - 0.12} to={T.deja1 - 0.12} title="aljazeera.com" accent="#FA9000" enter="left">
    <Shot src="aljazeera_bank.png" w={IW} h={IH} y0={120} y1={210} from={T.chase} dur={1.6} />
  </Detail>
);
const AppScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.mover - 0.1, 220, 14);
  const n = Math.round(20000 * ease(t, T.miles, 1.2));
  return (
    <Detail from={T.deja1 - 0.12} to={CUTS[2]} title="Tu app del banco" accent={RED} dark>
      <Photo src="atmoff_0.jpg" w={IW} h={IH} from={T.deja1} dur={3} z0={1.05} z1={1.2} dark={0.45} />
      <div style={{ position: "absolute", left: 40, top: 30, fontFamily: MONO, fontWeight: 800, fontSize: 64, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.8)" }}>
        +{n.toLocaleString("es-ES")} <span style={{ fontSize: 30, fontFamily: SANS, color: "#ffc2c9" }}>avisos en Chase</span>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 250, borderRadius: 28, background: "rgba(250,250,252,0.97)", padding: "28px 30px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `translateY(${(1 - p) * 300}px)`, opacity: clamp01(p * 2) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Logo src="fav_chase.com.png" s={70} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: INK }}>Transferencia</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: RED, marginTop: 20 }}>No se ha podido completar</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 25, color: "#5b6476", marginTop: 8 }}>Servicio no disponible en este momento</div>
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 4: la causa ----------
const HackScene: React.FC = () => {
  const { t } = useT();
  const lines = ["$ trace --origen", "> buscando atacante...", "> buscando atacante...", "> 0 intrusos encontrados"];
  return (
    <Detail from={CUTS[2] + 0.1} to={T.eso1 - 0.12} title="¿Ciberataque?" accent={GREEN} dark bodyBg="#0a0f0c">
      {lines.map((l, i) => {
        const at = T.ciber + i * 0.22;
        if (t < at) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 36, top: 36 + i * 62, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: i === 3 ? "#7dffb0" : "#4fd18b", whiteSpace: "nowrap" }}>
            {l.slice(0, Math.floor((t - at) * 40))}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
        <Stamp at={T.no} text="NO" size={150} rot={-8} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};
const MiedoScene: React.FC = () => (
  <Detail from={T.eso1 - 0.12} to={T.router - 0.15} title="Aeropuerto · colas" accent={RED} dark enter="right">
    <Photo src="terminal_1.jpg" w={IW} h={IH} from={T.eso1} dur={1.8} z0={1.05} z1={1.25} ox="50% 60%" />
  </Detail>
);
const RouterScene: React.FC = () => {
  const { t } = useT();
  const n = Math.floor(Math.max(0, t - T.router) * 900);
  return (
    <Detail from={T.router - 0.15} to={T.fallo - 0.35} title="Red de control aéreo" accent={GOLD} dark>
      <Photo src="router_0.jpg" w={IW} h={IH} from={T.router} dur={2.4} z0={1.05} z1={1.2} ox="40% 40%" dark={0.35} />
      {/* paquetes que saturan la red */}
      {Array.from({ length: 26 }).map((_, i) => {
        const st = T.saturo + rnd(i) * 1.2;
        if (t < st) return null;
        const k = ((t - st) * (0.9 + rnd(i + 5))) % 1;
        return <div key={i} style={{ position: "absolute", left: k * IW, top: 60 + rnd(i + 9) * (IH - 160), width: 36, height: 14, borderRadius: 7, background: i % 4 === 0 ? RED : GOLD, opacity: 0.85, boxShadow: "0 0 12px rgba(242,179,61,0.8)" }} />;
      })}
      <div style={{ position: "absolute", left: 30, bottom: 26, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(10,12,18,0.8)", borderRadius: 16, padding: "10px 20px" }}>
        conexiones: <span style={{ color: RED }}>{n.toLocaleString("es-ES")}</span>
      </div>
    </Detail>
  );
};
const BugScene: React.FC = () => {
  const { t } = useT();
  const code = ["procesar_pago(cuenta)", "  saldo = leer(cuenta)", "  enviar(saldo, destino)", "ERROR: hardware no responde", "ERROR: hardware no responde"];
  return (
    <Detail from={T.fallo - 0.35} to={CUTS[3]} title="core-banking.log" accent={RED} dark bodyBg="#0d1018">
      {code.map((l, i) => {
        const err = l.startsWith("ERROR");
        const at = T.fallo + i * 0.16 + (err ? 0.25 : 0);
        if (t < at) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 30 + i * 70, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: err ? "#fff" : "#9fb3d1", background: err ? "rgba(229,36,59,0.75)" : "transparent", borderRadius: 10, padding: "6px 12px", whiteSpace: "nowrap" }}>
            {l}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", gap: 26, alignItems: "center" }}>
        <Logo src="fav_chase.com.png" s={110} style={{ transform: `rotate(${ease(t, T.tumbo, 0.4) * 80}deg) translateY(${ease(t, T.tumbo, 0.5, Easing.in(Easing.quad)) * 30}px)` }} />
        <Stamp at={T.tumbo + 0.1} text="FUERA DE SERVICIO" size={42} rot={-4} style={{ position: "relative" }} />
      </div>
    </Detail>
  );
};

// ---------- BLOQUE 5: un hilo y la pregunta ----------
const HiloScene: React.FC = () => {
  const { t } = useT();
  const sway = Math.sin(t * 2.4) * 6;
  const snap = ease(t, T.hilo + 0.1, 0.25);
  const items = [
    { src: "outlook.svg", pad: 16 },
    { src: "fav_faa.gov.png", pad: 6 },
    { src: "fav_chase.com.png", pad: 0 },
  ];
  return (
    <Pop at={CUTS[3] + 0.1} until={T.asi - 0.15} x={sideAt(t) === "R" ? 60 : 290} y={300} from="up">
      <div style={{ width: 730, height: 820, position: "relative", transform: `rotate(${sway * 0.3}deg)`, transformOrigin: "50% 0" }}>
        <div style={{ position: "absolute", left: 361, top: 0, width: 8, height: 260, background: "linear-gradient(#fff, #d8dde8)", borderRadius: 4 }} />
        {/* hilo deshilachándose */}
        <svg width={60} height={40} style={{ position: "absolute", left: 335, top: 230 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M30 0 q${(i - 2) * 6 + Math.sin(t * 8 + i) * 3} 20 ${(i - 2) * 10} 40`} stroke="#fff" strokeWidth="3" fill="none" opacity={1 - snap * (i % 2)} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 40, right: 40, top: 270, height: 460, borderRadius: 36, background: "rgba(17,23,37,0.92)", border: "4px solid rgba(255,255,255,0.12)", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
          <div style={{ display: "flex", gap: 34 }}>
            {items.map((it, i) => (
              <div key={i} style={{ transform: `translateY(${Math.sin(t * 3 + i) * 8}px)` }}>
                <Logo src={it.src} s={150} pad={it.pad} />
              </div>
            ))}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 1 }}>correo · vuelos · dinero</div>
        </div>
      </div>
    </Pop>
  );
};
const CashScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(T.si - 0.05, 200, 13);
  const right = sideAt(t) === "R";
  return (
    <Pop at={T.asi - 0.15} until={T.te - 0.15} x={right ? 60 : 290} y={300} from="zoom">
      <div style={{ width: 730, height: 830, borderRadius: 36, overflow: "hidden", position: "relative", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
        <Photo src="cash.jpg" w={730} h={830} from={T.asi} dur={3.5} z0={1.05} z1={1.25} dark={0.3} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 210, borderRadius: 30, background: "rgba(255,255,255,0.96)", padding: "34px 30px", textAlign: "center", transform: `scale(${q})`, opacity: clamp01(q * 2), boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, lineHeight: 1.1 }}>
            ¿Tienes <span style={{ color: RED }}>efectivo</span> en casa?
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 30 }}>
            {["Sí", "No"].map((o, i) => {
              const p = sp(T.efectivo + i * 0.15, 240, 14);
              return (
                <div key={o} style={{ width: 200, height: 86, borderRadius: 22, background: i === 0 ? GREEN : RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
                  {o}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Pop>
  );
};
// hoja de comentarios de Instagram
const ComentScene: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const right = sideAt(t) === "R";
  const cs = [
    { u: "laura.mtz", txt: "Yo tengo 50 € debajo del colchón", at: T.leo + 0.1 },
    { u: "dani_tech", txt: "Cero. Todo lo pago con el móvil", at: T.comentarios },
    { u: "marta.g", txt: "Me voy al cajero ya", at: T.comentarios + 0.45 },
  ];
  return (
    <Pop at={T.te - 0.15} until={END - 0.1} x={right ? 60 : 290} y={420} from="up">
      <div style={{ width: 730, height: 640, borderRadius: 40, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", overflow: "hidden" }}>
        <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "2px solid #eee", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>Comentarios</div>
        {cs.map((c, i) => {
          const p = sp(c.at, 220, 15);
          return (
            <div key={i} style={{ display: "flex", gap: 20, padding: "26px 30px", alignItems: "center", opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 40}px)` }}>
              <div style={{ width: 72, height: 72, borderRadius: 36, background: ["#F2B33D", "#1F6FEB", "#17B26A"][i], flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 32, color: "#fff" }}>{c.u[0].toUpperCase()}</div>
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: INK }}>{c.u}</div>
                <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "#333", marginTop: 4 }}>{c.txt}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};

// ---------- GANCHO: la sirena ----------
const HookBanner: React.FC = () => {
  const { t } = useT();
  if (t > CUTS[0]) return null;
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(t * 6));
  return (
    <Abs style={{ left: 60, top: 1000, width: 960, display: "flex", justifyContent: "center", opacity: clamp01(t * 6) * (1 - ease(t, CUTS[0] - 0.2, 0.2)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, borderRadius: 20, padding: "14px 30px", background: `rgba(229,36,59,${0.85 * blink})`, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 2 }}>
        ALERTA · 5 DÍAS
      </div>
    </Abs>
  );
};

// ---------- subtítulos ----------
const KEY = new Set(["5", "3", "vida", "microsoft", "outlook", "teams", "100.000", "aviones", "tierra", "dos", "11", "septiembre", "bancos", "chase", "dinero", "ciberataque", "no", "miedo", "router", "software", "hilo", "efectivo", "comentarios"].map(norm));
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
  const dx = useDetailX();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > END - 0.1) return null;
  const c = chunks[i];
  const pop = 0.92 + 0.08 * ease(t, c[0].start - 0.08, 0.12);
  // gancho y bloque final ocupan el centro: subtítulos al lado libre
  const hook = t < CUTS[0];
  const fin = t >= CUTS[3];
  const left = hook ? 300 : fin ? (sideAt(t) === "R" ? 40 : 300) : dx;
  const width = hook || fin ? 740 : DW;
  const top = hook ? 1120 : fin ? (t >= T.te - 0.15 ? 1100 : 1170) : 1262;
  return (
    <Abs style={{ top, left, width, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const key = KEY.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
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

export const CaidasReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.4);
  const shakeAt = [T.cinco, T.tres, T.vida, T.tierra, T.bancos, T.no, T.tumbo].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 10 : 0;
  // cámara que respira, sin saltos de zoom en los cortes
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008}) rotate(${Math.sin(t * 0.55) * 0.35}deg)`;
  return (
    <AbsoluteFill style={{ background: "#0b1018", overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <StatusBoard />
        <HookBanner />
        <OutlookScene />
        <AJMsScene />
        <SpikeScene />
        <BoardScene />
        <PlanesScene />
        <TimelineScene />
        <BanksScene />
        <ChaseScene />
        <AppScene />
        <HackScene />
        <MiedoScene />
        <RouterScene />
        <BugScene />
        <HiloScene />
        <CashScene />
        <ComentScene />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,8,16,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/caidas.wav")} />
    </AbsoluteFill>
  );
};
