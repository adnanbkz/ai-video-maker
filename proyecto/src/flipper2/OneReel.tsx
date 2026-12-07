// Reel 2/2: "¿Para qué sirve de verdad el Flipper One?" (2026-11-08). ~85 s, voz Emilio. 2D.
// Mundo visual: centro de operaciones de red (cables y paquetes que circulan, terminales), renders reales del
// Flipper One (CNX Software) y fotos reales; ventanas grafito con barra naranja; fondos que cambian por bloque.
import React from "react";
import { AbsoluteFill, Audio } from "remotion";
import { Timing } from "../kit/motion";
import timingJson from "../fone.timing.json";
import envJson from "../fone.env.json";
import { T, CUTS, END, SHAKES } from "./oneData";
import {
  Abs, Captions, Check, CommentBar, Cross, DH, DW, DTOP, GRAIN, IGComment, INK, MONO, MONT, ORANGE, ORANGE2, Outro, Photo, Poll, RED, GREEN, YEL, TEAL,
  SANS, SideMascot, Side, Skin, Stamp, Waves, Win, clamp01, ease, ref, ref1, rnd, useDetailX, usePalette, useShow, useSp, useT, G, Img, Easing, staticFile,
} from "./engine";
export { SFX } from "./oneData";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.0;

const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "R" },
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
];
const GESTS: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.garaje, g: "shrug" }, { at: T.mucha, g: "explain" }, { at: T.pues, g: "shrug" }, { at: T.movil, g: "point" }, { at: T.todo, g: "cheer" },
  { at: T.uso1, g: "point" }, { at: T.entre, g: "explain" }, { at: T.permiso, g: "point" }, { at: T.uso2, g: "explain" }, { at: T.vpn, g: "cheer" },
  { at: T.vale, g: "shrug" }, { at: T.uso3, g: "point" }, { at: T.uso4, g: "explain" }, { at: T.linux, g: "cheer" }, { at: T.quinto, g: "point" },
  { at: T.modular, g: "explain" }, { at: T.hackear, g: "shrug" }, { at: T.navaja, g: "explain" }, { at: T.p379, g: "cheer" }, { at: T.comprarias, g: "shrug" }, { at: T.comentarios2, g: "point" }, { at: T.sigueme, g: "wave" },
];
const HOPS = [T.todo, T.vpn, T.linux, T.p379];
const SKIN: Skin = { bar: ORANGE, barText: "#120A02", body: "#1A2129", border: "#0B0F14", font: MONO, radius: 16, shadow: "0 0 0 2px rgba(255,130,0,0.25), 0 24px 60px rgba(0,0,0,0.5)" };

// ---------- fondo: red de nodos con paquetes que circulan ----------
const PALS = [
  ["#0b2236", "#124a5c", "#1f8a8a"],
  ["#1a1440", "#3a2a7a", "#7a5cff"],
  ["#082a26", "#0f5a4a", "#22b37a"],
  ["#2a1a10", "#6a3a14", "#ff9a3d"],
  ["#10183a", "#24407a", "#3fb4ff"],
];
const NODES = Array.from({ length: 16 }).map((_, i) => ({ x: 60 + rnd(i) * 960, y: 80 + rnd(i + 30) * 1760 }));
const EDGES = NODES.flatMap((a, i) => NODES.map((b, j) => ({ i, j, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter((e) => e.j > i && e.d < 520).map((e) => [e.i, e.j]));
const Bg: React.FC = () => {
  const { t, frame } = useT();
  const [a, b, c] = usePalette(PALS, CUTS);
  const dx = Math.sin(t * 0.2) * 30;
  const dy = Math.cos(t * 0.17) * 30;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${a} 0%, ${b} 58%, ${c} 100%)` }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 240, top: 300 + Math.cos(t * 0.3) * 160, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,140,40,0.10) 0%, rgba(255,140,40,0.04) 35%, transparent 65%)", filter: "blur(30px)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: dx, top: dy, filter: "blur(1.5px)" }}>
        {EDGES.map(([i, j], k) => (
          <line key={k} x1={NODES[i].x} y1={NODES[i].y} x2={NODES[j].x} y2={NODES[j].y} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={3} />
        ))}
        {EDGES.map(([i, j], k) => {
          const p = (t * (0.25 + rnd(k) * 0.35) + rnd(k + 7)) % 1;
          return <circle key={`p${k}`} cx={NODES[i].x + (NODES[j].x - NODES[i].x) * p} cy={NODES[i].y + (NODES[j].y - NODES[i].y) * p} r={7} fill={k % 3 ? ORANGE2 : TEAL} opacity={0.75} />;
        })}
        {NODES.map((n, i) => (
          <circle key={`n${i}`} cx={n.x} cy={n.y} r={14 + Math.sin(t * 2 + i) * 3} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={4} />
        ))}
      </svg>
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const Box: React.FC<{ x?: number; y?: number; w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x = 0, y = 0, w, h, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = "#fff", size = 36 }) => (
  <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: size, color, textAlign: "center", textShadow: "0 4px 0 rgba(0,0,0,0.35)" }}>{children}</div>
);
const Free: React.FC<{ from: number; to: number; enter?: "spring" | "zoom" | "left" | "right" | "up" | "drop"; children: React.ReactNode }> = ({ from, to, enter = "spring", children }) => {
  const { t } = useT();
  const dx = useDetailX(SIDES);
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return <Abs style={{ left: dx, top: DTOP + Math.sin(t * 1.5 + from) * 5, width: DW, height: DH, opacity: s.op, transform: s.tr }}>{children}</Abs>;
};
const Card: React.FC<{ from: number; to: number; title: string; enter?: "spring" | "zoom" | "left" | "right" | "up" | "drop"; children?: React.ReactNode; bodyBg?: string; h?: number }> = ({ from, to, title, enter = "spring", children, bodyBg, h = DH }) => {
  const { t } = useT();
  const dx = useDetailX(SIDES);
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return (
    <Abs style={{ left: dx, top: DTOP + Math.sin(t * 1.6 + from) * 6, opacity: s.op, transform: `${s.tr} rotate(${Math.sin(t * 1.1 + from) * 0.6}deg)` }}>
      <Win skin={SKIN} title={title} w={DW} h={h} bodyBg={bodyBg}>
        {children}
      </Win>
    </Abs>
  );
};
// número de uso grande
const UseNum: React.FC<{ at: number; n: number; label: string }> = ({ at, n, label }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 260, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, height: DH }}>
      <div style={{ width: 230, height: 230, borderRadius: 40, background: `linear-gradient(140deg, ${ORANGE2}, ${ORANGE})`, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * -30 + Math.sin(t * 2) * 3}deg)`, boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 170, color: INK, lineHeight: 1 }}>{n}</div>
      </div>
      <div style={{ opacity: clamp01((t - at - 0.2) * 4), maxWidth: 380 }}>
        <Label size={52}>{label}</Label>
      </div>
    </div>
  );
};
const Tile: React.FC<{ at: number; src: string; label?: string; w?: number; h?: number; fit?: "cover" | "contain"; bg?: string }> = ({ at, src, label, w = 200, h = 200, fit = "cover", bg = "#fff" }) => {
  const sp = useSp();
  const { t } = useT();
  const p = t >= at ? sp(at, 240, 14) : 0;
  return (
    <div style={{ width: w, transform: `scale(${p})`, textAlign: "center" }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 18, overflow: "hidden", border: `5px solid ${INK}`, background: bg, boxShadow: "0 10px 26px rgba(0,0,0,0.4)" }}>
        <Photo src={src} from={at} fit={fit} />
      </div>
      {label ? <div style={{ marginTop: 10 }}><Label size={30}>{label}</Label></div> : null}
    </div>
  );
};
const Phone: React.FC = () => (
  <div style={{ width: 150, height: 270, borderRadius: 28, background: "#15181f", border: `6px solid ${INK}`, padding: 10, boxSizing: "border-box" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 18, background: "linear-gradient(180deg,#7FD8FF,#8B7CFF)" }} />
  </div>
);
const Laptop: React.FC<{ w?: number; screen?: React.ReactNode }> = ({ w = 220, screen }) => (
  <div style={{ width: w }}>
    <div style={{ width: w * 0.86, height: w * 0.56, margin: "0 auto", background: "#222833", border: `6px solid ${INK}`, borderRadius: "14px 14px 0 0", padding: 8, boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg,#1f8a8a,#124a5c)", borderRadius: 4, overflow: "hidden", position: "relative" }}>{screen}</div>
    </div>
    <div style={{ width: w, height: w * 0.08, background: "#C9CED6", border: `6px solid ${INK}`, borderRadius: "0 0 18px 18px", boxSizing: "border-box" }} />
  </div>
);
const Garage: React.FC<{ w?: number }> = ({ w = 330 }) => (
  <svg width={w} height={w * 0.9} viewBox="0 0 330 300">
    <polygon points="10,110 165,20 320,110" fill="#B5543C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={30} y={108} width={270} height={182} fill="#F2E6D3" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={62} y={140 + i * 25} width={206} height={25} fill="#D8DEE6" stroke={INK} strokeWidth={4} />)}
  </svg>
);
const WifiIcon: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    {[42, 28, 14].map((r, i) => <path key={i} d={`M ${50 - r} ${78 - r * 0.7} A ${r * 1.2} ${r * 1.2} 0 0 1 ${50 + r} ${78 - r * 0.7}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />)}
    <circle cx={50} cy={82} r={7} fill={color} />
  </svg>
);
const CableIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M50 96 V60" stroke="#3B9BFF" strokeWidth={14} strokeLinecap="round" />
    <rect x={28} y={14} width={44} height={50} rx={6} fill="#BFE6FF" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={35 + i * 8} y={20} width={4} height={14} fill="#C9A030" />)}
  </svg>
);
const Bars5G: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  return (
    <svg width={260} height={200}>
      {[0, 1, 2, 3].map((i) => {
        const p = ease(t, at + i * 0.15, 0.3);
        const h = (50 + i * 40) * p;
        return <rect key={i} x={i * 62} y={190 - h} width={46} height={h} rx={8} fill={GREEN} stroke={INK} strokeWidth={5} />;
      })}
    </svg>
  );
};
const Chip: React.FC<{ s: number; glow: number; label?: string }> = ({ s, glow, label = "NPU" }) => (
  <div style={{ position: "relative", width: s, height: s }}>
    <svg width={s} height={s} viewBox="0 0 200 200" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          <rect x={40 + i * 22} y={4} width={10} height={30} fill="#C9A030" />
          <rect x={40 + i * 22} y={166} width={10} height={30} fill="#C9A030" />
          <rect x={4} y={40 + i * 22} width={30} height={10} fill="#C9A030" />
          <rect x={166} y={40 + i * 22} width={30} height={10} fill="#C9A030" />
        </g>
      ))}
      <rect x={30} y={30} width={140} height={140} rx={16} fill="#222833" stroke={INK} strokeWidth={7} style={{ filter: `drop-shadow(0 0 ${30 * glow}px ${TEAL})` }} />
      <rect x={52} y={52} width={96} height={96} rx={10} fill="none" stroke={TEAL} strokeWidth={5} opacity={0.5 + 0.5 * glow} />
    </svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: s * 0.14, color: TEAL }}>{label}</div>
  </div>
);
const Tux: React.FC<{ at: number; s: number }> = ({ at, s }) => {
  const sp = useSp();
  const { t } = useT();
  const p = t >= at ? sp(at, 240, 11) : 0;
  return <Img src={ref1("tux.png")} style={{ width: s, transform: `scale(${p}) rotate(${Math.sin(t * 3) * 4}deg)` }} />;
};
const Terminal: React.FC<{ lines: string[]; from: number; cps?: number; color?: string; size?: number }> = ({ lines, from, cps = 40, color = GREEN, size = 26 }) => {
  const { t } = useT();
  let budget = Math.max(0, (t - from) * cps);
  return (
    <div style={{ padding: "18px 22px", fontFamily: MONO, fontSize: size, color, lineHeight: 1.45, whiteSpace: "pre" }}>
      {lines.map((l, i) => {
        if (budget <= 0) return null;
        const n = Math.min(l.length, Math.floor(budget));
        budget -= l.length;
        return <div key={i}>{l.slice(0, n)}{n < l.length ? "█" : ""}</div>;
      })}
    </div>
  );
};

// ---------- pantalla de arriba ----------
const Render: React.FC<{ from: number; to: number; src: string; w: number; x?: number; y?: number; enter?: "zoom" | "drop" | "left" | "right"; children?: React.ReactNode }> = ({ from, to, src, w, x = 540, y = 495, enter = "zoom", children }) => {
  const { t } = useT();
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return (
    <Abs style={{ left: x - w / 2, top: y - 220 + Math.sin(t * 1.4 + from) * 10, width: w, height: 440, display: "flex", alignItems: "center", justifyContent: "center", opacity: s.op, transform: `${s.tr} rotate(${Math.sin(t * 0.8 + from) * 2}deg)` }}>
      <div style={{ position: "absolute", left: "10%", right: "10%", bottom: 10, height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.45), transparent 70%)" }} />
      <Img src={src} style={{ maxWidth: w, maxHeight: 430, objectFit: "contain", filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.45))" }} />
      {children}
    </Abs>
  );
};
const TopWin: React.FC<{ from: number; to: number; title: string; children: React.ReactNode; enter?: "zoom" | "drop" | "left" | "right"; bodyBg?: string }> = ({ from, to, title, children, enter = "drop", bodyBg }) => {
  const { t } = useT();
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return (
    <Abs style={{ left: 110, top: 270 + Math.sin(t * 1.3) * 6, opacity: s.op, transform: `${s.tr} rotate(${Math.sin(t * 0.8) * 1}deg)` }}>
      <Win skin={SKIN} title={title} w={860} h={440} bodyBg={bodyBg}>
        {children}
      </Win>
    </Abs>
  );
};
// esquema router — Flipper One — ordenador con paquetes
const NetDiagram: React.FC = () => {
  const { t } = useT();
  const through = t > T.entre;
  const packets = Array.from({ length: 6 }).map((_, i) => ((t - T.entre) * 0.45 + i / 6) % 1);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={850} height={388} style={{ position: "absolute", inset: 0 }}>
        <line x1={170} y1={210} x2={680} y2={210} stroke="#3B9BFF" strokeWidth={14} strokeLinecap="round" />
        {through
          ? packets.map((p, i) => <rect key={i} x={170 + p * 510 - 14} y={196} width={28} height={28} rx={6} fill={i % 2 ? ORANGE2 : TEAL} stroke={INK} strokeWidth={3} />)
          : null}
      </svg>
      <Box x={30} y={110}><Tile at={T.puertos - 0.3} src={ref("router2.jpg")} w={180} h={150} label="router" /></Box>
      <Box x={330} y={100} w={210} style={{ textAlign: "center", transform: `scale(${through ? 1 : 0.8})`, opacity: t > T.entre - 0.2 ? 1 : 0.0 }}>
        <Img src={ref1("one_ports.png")} style={{ width: 210, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.5))" }} />
        <Label size={28} color={ORANGE2}>Flipper One</Label>
      </Box>
      <Box x={620} y={120}><Laptop w={200} /><Label size={28}>PC</Label></Box>
    </div>
  );
};
// televisor con HDMI y Linux
const TVTop: React.FC = () => {
  const { t } = useT();
  const on = ease(t, T.hdmi, 0.4);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 250, top: 26, width: 560, height: 320, background: "#111", border: `9px solid ${INK}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: on, transform: `scaleY(${0.02 + 0.98 * on})` }}>
          {t > T.linux - 0.1 ? <Photo src={ref("linuxdesk.jpg")} from={T.linux} /> : <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,#ff9a3d,#7a5cff)" }} />}
        </div>
      </div>
      <div style={{ position: "absolute", left: 470, top: 352, width: 120, height: 26, background: INK, borderRadius: 6 }} />
      <svg width={860} height={388} style={{ position: "absolute", inset: 0 }}>
        <path d={`M 150 300 C 200 ${300 - 60 * ease(t, T.enchufas, 0.5)} 230 200 ${150 + 100 * ease(t, T.enchufas, 0.6)} 200`} stroke="#222" strokeWidth={14} fill="none" strokeLinecap="round" />
      </svg>
      <Box x={10} y={230}><Img src={ref1("one_side.png")} style={{ width: 200, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.5))" }} /></Box>
    </div>
  );
};
const Top: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Render from={-0.4} to={CUTS[0]} src={ref1("one_front.png")} w={860} />
      <TopWin from={CUTS[0] + 0.05} to={T.entonces - 0.2} title="¿Zero 2?" enter="left" bodyBg="#10161d">
        <Box x={20} y={40} w={360} h={300} style={{ borderRadius: 14, overflow: "hidden", border: `4px solid ${INK}` }}><Photo src={ref1("zero_photo.jpg")} from={CUTS[0]} /></Box>
        <Box x={470} y={40} w={360} h={300}><Img src={ref1("one_front.png")} style={{ width: 360, height: 300, objectFit: "contain" }} /></Box>
        <Box x={385} y={110} w={80}><Label size={100} color={t > T.pues ? RED : "#fff"}>{t > T.pues ? "≠" : "="}</Label></Box>
      </TopWin>
      <Render from={T.entonces - 0.15} to={CUTS[1]} src={ref1("one_side.png")} w={760} enter="right" />
      <TopWin from={CUTS[1] + 0.05} to={T.uso2 - 0.2} title="Uso 1 · revisar redes" enter="drop">
        <NetDiagram />
      </TopWin>
      <TopWin from={T.uso2 - 0.15} to={CUTS[2]} title="Uso 2 · router de bolsillo" enter="right">
        <Photo src={ref("hotel.jpg")} from={T.uso2} />
        <Box x={560} y={150}><Img src={ref1("one_front.png")} style={{ width: 280, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.6))", transform: `translateY(${(1 - ease(t, T.hotel, 0.6)) * 300}px)` }} /></Box>
      </TopWin>
      <Render from={CUTS[2] + 0.05} to={T.uso4 - 0.2} src={ref1("one_m2.png")} w={820} enter="drop">
        {t > T.modem ? <Box x={560} y={60}><Stamp at={T.modem} text="5G" color={GREEN} x={100} y={40} size={90} rot={-8} /></Box> : null}
      </Render>
      <TopWin from={T.uso4 - 0.15} to={CUTS[3]} title="Uso 4 · ordenador" enter="left" bodyBg="#2a1a10">
        <TVTop />
      </TopWin>
      <TopWin from={CUTS[3] + 0.05} to={T.modular - 0.2} title="Uso 5 · IA sin internet" enter="drop" bodyBg="#0d1420">
        <Box x={330} y={70}><Chip s={240} glow={0.5 + 0.5 * Math.sin(t * 4)} /></Box>
        <Box x={80} y={110}><WifiIcon s={150} color="#9aa6b8" /></Box>
        <Cross at={T.sin} size={180} x={155} y={190} />
      </TopWin>
      <Render from={T.modular - 0.15} to={T.asi - 0.2} src={ref1("one_back.png")} w={860} enter="right" />
      <Render from={T.asi - 0.15} to={T.zero2 - 0.2} src={ref1("one_front.png")} w={820} enter="zoom" />
      <TopWin from={T.zero2 - 0.15} to={T.desde - 0.2} title="Zero vs One" enter="drop" bodyBg="#10161d">
        <Box x={20} y={30} w={380} h={240} style={{ borderRadius: 14, overflow: "hidden", border: `4px solid ${INK}` }}><Photo src={ref1("zero_photo.jpg")} from={T.zero2} /></Box>
        <Box x={20} y={290} w={380}><Label size={38}>aparatos</Label></Box>
        <Box x={440} y={30} w={380} h={240} style={{ opacity: t > T.one3 - 0.1 ? 1 : 0.15 }}><Img src={ref1("one_front.png")} style={{ width: 380, height: 240, objectFit: "contain" }} /></Box>
        {t > T.one3 ? <Box x={440} y={290} w={380}><Label size={38} color={ORANGE2}>redes enteras</Label></Box> : null}
      </TopWin>
      <Render from={T.desde - 0.15} to={END} src={ref1("one_front.png")} w={720} x={540} enter="zoom" />
    </>
  );
};

// ---------- detalle ----------
const Scenes: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <>
      {/* BLOQUE 1 */}
      <Free from={T.garaje - 0.9} to={T.muchos - 0.15} enter="zoom">
        <Box x={DW / 2 - 165} y={40}><Garage /></Box>
        <Cross at={T.garaje} size={320} x={DW / 2} y={180} />
      </Free>
      <Free from={T.muchos - 0.1} to={CUTS[0]} enter="up">
        <Box x={30} y={40}>
          <IGComment at={T.muchos} user="pablo.sec" text="Vale, ¿pero para qué sirve el One?" hue={20} />
          <IGComment at={T.comentarios} user="irene_dev" text="Sin NFC no le veo el uso..." hue={260} />
        </Box>
      </Free>

      {/* BLOQUE 2 */}
      <Free from={CUTS[0] + 0.1} to={T.entonces - 0.2} enter="spring">
        <Box x={0} y={80} w={DW}><Label size={110}>¿Zero 2?</Label></Box>
        <Stamp at={T.pues} text="NO" x={DW / 2} y={150} size={120} />
      </Free>
      <Free from={T.entonces - 0.15} to={T.explico - 0.2} enter="up">
        <Box x={20} y={30} w={DW - 40} style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: 320 }}>
          {[
            [T.movil, <Phone key="p" />, "¿móvil?"],
            [T.mini, <Laptop key="l" w={210} />, "¿mini PC?"],
            [T.router, <Tile key="r" at={T.router} src={ref("router2.jpg")} w={190} h={150} />, "¿router?"],
          ].map(([at, el, lab], i) => {
            const p = t >= (at as number) ? sp(at as number, 240, 13) : 0;
            return (
              <div key={i} style={{ position: "relative", textAlign: "center", transform: `scale(${p})` }}>
                {el as React.ReactNode}
                <div style={{ marginTop: 12 }}><Label size={30}>{lab as string}</Label></div>
                <Check at={T.todo + i * 0.12} size={70} x={150} y={-10} />
              </div>
            );
          })}
        </Box>
      </Free>
      <Free from={T.explico - 0.15} to={CUTS[1]} enter="spring">
        <Box x={10} y={60} w={DW - 20} style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = t >= T.cinco + i * 0.2 ? sp(T.cinco + i * 0.2, 260, 12) : 0;
            return (
              <div key={i} style={{ width: 118, height: 118, borderRadius: 22, background: `linear-gradient(140deg, ${ORANGE2}, ${ORANGE})`, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
                <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 70, color: INK }}>{i + 1}</div>
              </div>
            );
          })}
        </Box>
        <Box x={0} y={230} w={DW}><Label size={46}>usos</Label></Box>
      </Free>

      {/* BLOQUE 3: usos 1 y 2 */}
      <Free from={T.uso1 - 0.1} to={T.puertos - 0.25} enter="zoom"><UseNum at={T.uso1} n={1} label="revisar redes" /></Free>
      <Card from={T.puertos - 0.2} to={T.ves - 0.15} title="2× Ethernet" enter="right" bodyBg="#e9edf2">
        <Photo src={ref1("one_ports.png")} from={T.puertos} fit="contain" />
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: 455 + i * 75, top: 300, width: 70, height: 60, borderRadius: 10, border: `6px solid ${ORANGE}`, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i)) }} />
        ))}
      </Card>
      <Card from={T.ves - 0.1} to={T.auditores - 0.6} title="tráfico en vivo" enter="left" bodyBg="#071017">
        <Terminal from={T.ves} cps={70} size={25} lines={["$ sudo tcpdump -i eth0", "12:01:03 PC > router  DNS", "12:01:03 router > PC  OK", "12:01:04 PC > web    HTTPS", "12:01:04 web > PC    HTTPS", "12:01:05 camara > ?? 23", "12:01:05 PC > router  NTP"]} />
      </Card>
      <Card from={T.auditores - 0.55} to={T.permiso - 0.35} title="auditoría" enter="right">
        <Photo src={ref("switch.jpg")} from={T.auditores} />
      </Card>
      <Free from={T.permiso - 0.3} to={T.uso2 - 0.15} enter="zoom">
        <Box x={DW / 2 - 170} y={20} w={340} h={420} style={{ background: "#FFF9EC", borderRadius: 14, border: `6px solid ${INK}`, padding: 30, boxSizing: "border-box", transform: "rotate(-3deg)" }}>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ height: 14, borderRadius: 7, background: "#C9CED6", marginBottom: 22, width: `${90 - (i % 3) * 15}%` }} />)}
          <svg width={200} height={60}><path d={`M 10 40 C 40 ${10 + Math.sin(t) * 2} 60 60 90 30 S 140 50 190 20`} fill="none" stroke="#1E3A8A" strokeWidth={5} strokeDasharray={300} strokeDashoffset={300 * (1 - ease(t, T.permiso - 0.2, 0.6))} /></svg>
        </Box>
        <Stamp at={T.permiso + 0.15} text="CON PERMISO" color={GREEN} x={DW / 2} y={330} size={58} rot={-10} />
      </Free>
      {/* el permiso dura hasta el uso 2 */}
      <Free from={T.uso2 - 0.1} to={T.hotel - 0.45} enter="zoom"><UseNum at={T.uso2} n={2} label="router de bolsillo" /></Free>
      <Card from={T.hotel - 0.4} to={T.trafico - 0.25} title="conectar" enter="left" bodyBg="#e9edf2">
        <Box x={30} y={80}><Img src={ref1("one_ports.png")} style={{ width: 380 }} /></Box>
        <Box x={330 + 300 * (1 - ease(t, T.conectas - 0.4, 0.5))} y={190}><Img src={ref("ethernet_cut.png")} style={{ width: 380, transform: "scaleX(-1)" }} /></Box>
        <Check at={T.conectas + 0.2} size={80} x={DW - 80} y={70} />
      </Card>
      <Free from={T.trafico - 0.2} to={CUTS[2]} enter="spring">
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="tun" x1="0" x2="1">
              <stop offset="0" stopColor={ORANGE} stopOpacity={0.9} />
              <stop offset="1" stopColor={TEAL} stopOpacity={0.9} />
            </linearGradient>
          </defs>
          <rect x={120} y={140} width={460 * ease(t, T.trafico, 0.8)} height={130} rx={65} fill="url(#tun)" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 5 }).map((_, i) => {
            const p = ((t - T.trafico) * 0.6 + i / 5) % 1;
            return t > T.trafico + 0.5 ? <rect key={i} x={140 + p * 400} y={190} width={30} height={30} rx={6} fill="#fff" stroke={INK} strokeWidth={3} /> : null;
          })}
          <circle cx={620} cy={205} r={70} fill="#3FB4FF" stroke={INK} strokeWidth={6} />
          <path d="M 560 205 H 680 M 620 140 C 590 170 590 240 620 270 M 620 140 C 650 170 650 240 620 270" stroke={INK} strokeWidth={5} fill="none" />
        </svg>
        <Box x={20} y={120}><Img src={ref1("one_front.png")} style={{ width: 170 }} /></Box>
        <Box x={0} y={320} w={DW}><Label size={64} color={t > T.vpn ? GREEN : "#fff"}>VPN</Label></Box>
      </Free>

      {/* BLOQUE 4: usos 3 y 4 */}
      <Free from={CUTS[2] + 0.1} to={T.uso3 - 0.2} enter="right">
        <Box x={110} y={80}><CableIcon s={200} /></Box>
        <Box x={400} y={80}><WifiIcon s={200} /></Box>
        <Cross at={T.cable2} size={220} x={210} y={180} />
        <Cross at={T.wifi} size={220} x={500} y={180} />
      </Free>
      <Free from={T.uso3 - 0.1} to={T.modem - 0.2} enter="zoom"><UseNum at={T.uso3} n={3} label="módem 5G" /></Free>
      <Card from={T.modem - 0.15} to={T.internet - 0.2} title="M.2 · 4G / 5G" enter="left">
        <Box x={0} y={0} w={DW - 10} h={DH - 52}><Photo src={ref("modem.jpg")} from={T.modem} /></Box>
        <Box x={400} y={200} style={{ background: "rgba(10,16,24,0.75)", borderRadius: 20, padding: 14 }}><Bars5G at={T.modem} /></Box>
      </Card>
      <Free from={T.internet - 0.15} to={T.uso4 - 0.2} enter="up">
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0 }}>
          <polygon points="40,420 230,140 340,280 450,170 660,420" fill="#3d6b5a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={30} y={420} width={640} height={30} fill="#2c4d40" />
        </svg>
        {[[200, 170, 0], [450, 200, 0.3], [580, 330, 0.6]].map(([x, y, d], i) => {
          const p = t >= T.internet + d ? sp(T.internet + d, 300, 11) : 0;
          return (
            <div key={i} style={{ position: "absolute", left: x - 30, top: y - 80, transform: `translateY(${(1 - p) * -200}px)`, opacity: clamp01(p * 3) }}>
              <svg width={60} height={80} viewBox="0 0 60 80"><path d="M30 78 C 10 50 2 36 2 26 a28 28 0 0 1 56 0 c0 10 -8 24 -28 52z" fill={RED} stroke={INK} strokeWidth={5} /><circle cx={30} cy={26} r={10} fill="#fff" /></svg>
            </div>
          );
        })}
      </Free>
      <Free from={T.uso4 - 0.1} to={T.linux - 0.25} enter="zoom"><UseNum at={T.uso4} n={4} label="HDMI a la tele" /></Free>
      <Free from={T.linux - 0.2} to={T.teclado - 0.25} enter="spring">
        <Box x={DW / 2 - 130} y={10}><Tux at={T.linux - 0.1} s={260} /></Box>
        <Box x={0} y={340} w={DW}><Label size={60}>Linux completo</Label></Box>
      </Free>
      <Card from={T.teclado - 0.2} to={CUTS[3]} title="programar" enter="right" bodyBg="#071017">
        <Box x={0} y={0} w={DW - 10} h={200}><Photo src={ref("keyboard.jpg")} from={T.teclado} pos="50% 75%" /></Box>
        <Box x={0} y={200}><Terminal from={T.programar - 0.2} cps={30} color={ORANGE2} size={30} lines={["def hola():", "    print('Flipper One')"]} /></Box>
      </Card>

      {/* BLOQUE 5 */}
      <Free from={CUTS[3] + 0.1} to={T.chip - 0.2} enter="zoom"><UseNum at={T.quinto} n={5} label="el más loco" /></Free>
      <Card from={T.chip - 0.15} to={T.modular - 0.25} title="IA local" enter="left" bodyBg="#0d1420">
        <Box x={30} y={40} style={{ background: "#2a3443", color: "#fff", borderRadius: 24, padding: "16px 22px", fontFamily: SANS, fontWeight: 600, fontSize: 30, maxWidth: 480, opacity: clamp01((t - T.modelos) * 4) }}>¿Cómo configuro la VPN?</Box>
        <Box x={170} y={190} style={{ background: ORANGE, color: INK, borderRadius: 24, padding: "16px 22px", fontFamily: SANS, fontWeight: 700, fontSize: 30, maxWidth: 480, opacity: clamp01((t - T.sin) * 4) }}>
          {"Paso 1: abre wg0.conf...".slice(0, Math.max(0, Math.floor((t - T.sin) * 22)))}
        </Box>
        <Box x={30} y={330} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#9aa6b8" }}>
          <WifiIcon s={60} color="#9aa6b8" />
          <span>sin conexión</span>
        </Box>
      </Card>
      <Free from={T.modular - 0.2} to={T.asi - 0.2} enter="up">
        <Box x={10} y={50} w={DW - 20} style={{ display: "flex", gap: 20, justifyContent: "center" }}>
          <Tile at={T.disco} src={ref("nvme.jpg")} w={200} h={180} label="disco" />
          <Tile at={T.sdr} src={ref("sdr.jpg")} w={200} h={180} label="radio SDR" />
          <div style={{ transform: `scale(${t >= T.acelerador ? sp(T.acelerador, 240, 14) : 0})`, textAlign: "center" }}>
            <div style={{ width: 200, height: 180, borderRadius: 18, background: "#0d1420", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Chip s={150} glow={0.6} label="IA" /></div>
            <div style={{ marginTop: 10 }}><Label size={30}>acelerador</Label></div>
          </div>
        </Box>
        <Box x={0} y={340} w={DW}><Label size={46} color={ORANGE2}>modular</Label></Box>
      </Free>
      <Card from={T.asi - 0.15} to={T.navaja - 0.25} title="mandos" enter="zoom">
        <Photo src={ref("remote.jpg")} from={T.asi} />
        <Cross at={T.hackear} size={380} x={DW / 2} y={DH / 2 - 30} />
      </Card>
      <Free from={T.navaja - 0.2} to={T.zero2 - 0.2} enter="spring">
        <Box x={20} y={30} w={DW - 40} style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
          {["LAN", "VPN", "5G", "PC", "IA"].map((w, i) => {
            const p = t >= T.navaja + i * 0.18 ? sp(T.navaja + i * 0.18, 260, 12) : 0;
            return (
              <div key={w} style={{ width: 190, height: 110, borderRadius: 55, background: i % 2 ? TEAL : ORANGE2, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
                <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 48, color: INK }}>{w}</div>
              </div>
            );
          })}
        </Box>
        <Box x={0} y={330} w={DW}><Label size={44}>navaja suiza de redes</Label></Box>
      </Free>
      <Free from={T.zero2 - 0.15} to={T.desde - 0.2} enter="up">
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2 + t * 0.3;
            const p = ease(t, T.one3 + i * 0.05, 0.4);
            const x = DW / 2 + Math.cos(a) * 250 * p;
            const y = 220 + Math.sin(a) * 170 * p;
            return (
              <g key={i}>
                <line x1={DW / 2} y1={220} x2={x} y2={y} stroke={ORANGE2} strokeWidth={5} opacity={0.8} />
                <circle cx={x} cy={y} r={22} fill={i % 2 ? TEAL : "#fff"} stroke={INK} strokeWidth={4} />
              </g>
            );
          })}
          <circle cx={DW / 2} cy={220} r={46} fill={ORANGE} stroke={INK} strokeWidth={6} />
        </svg>
      </Free>
      <Free from={T.desde - 0.15} to={T.cupon - 0.2} enter="drop">
        <Box x={DW / 2 - 150} y={40} w={300} h={320} style={{ background: "#fff", borderRadius: 26, border: `7px solid ${INK}`, overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>
          <div style={{ height: 90, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: 50, color: "#fff" }}>NOV</div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 170, color: INK, textAlign: "center", lineHeight: 1.3 }}>3</div>
        </Box>
      </Free>
      <Free from={T.cupon - 0.15} to={T.p379 - 0.3} enter="right">
        <Box x={DW / 2 - 260} y={90} w={520} h={240} style={{ background: `linear-gradient(135deg, ${YEL}, ${ORANGE2})`, borderRadius: 20, border: `7px dashed ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${-4 + Math.sin(t * 2) * 2}deg)` }}>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 130, color: INK }}>20 $</div>
        </Box>
        <Box x={0} y={370} w={DW}><Label size={44}>cupón de reserva</Label></Box>
      </Free>
      <Free from={T.p379 - 0.25} to={T.comprarias - 0.25} enter="zoom">
        <Box x={DW / 2 - 250} y={80} w={500} h={300} style={{ background: "#fff", borderRadius: "30px 120px 120px 30px", border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", transform: `rotate(${Math.sin(t * 2) * 3}deg)` }}>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 150, color: INK }}>379 $</div>
        </Box>
      </Free>
      <Free from={T.comprarias - 0.2} to={T.comentarios2 - 0.25} enter="spring">
        <Box x={40} y={40}><Poll at={T.comprarias} q="¿Te lo comprarías?" a="Me lo compro" b="Me quedo con el Zero" pickAt={T.zero3} /></Box>
      </Free>
      <Free from={T.comentarios2 - 0.2} to={END} enter="up">
        <Box x={30} y={120}><CommentBar at={T.comentarios2} text="Yo lo usaría para..." /></Box>
      </Free>
    </>
  );
};

export const OneReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.08), clamp01((DURATION + 0.3 - t) / 0.4));
  const shakeAt = SHAKES.find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#0b2236", overflow: "hidden" }}>
      <Bg />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        {t < END ? <Top /> : null}
        {t < END ? <Scenes /> : null}
        <Outro at={T.sigueme + 0.15} />
      </AbsoluteFill>
      <SideMascot sides={SIDES} gests={GESTS} env={ENV} hops={HOPS} enterAt={T.garaje + 0.6} until={DURATION + 1} />
      <Captions words={timing.words} sides={SIDES} hideAfter={END - 0.1} hookUntil={T.garaje + 0.8} accent={ORANGE2} keys={["flipper", "one", "garaje", "comentarios", "zero", "potente", "movil", "pc", "router", "todo", "cinco", "redes", "puertos", "cable", "permiso", "bolsillo", "hotel", "vpn", "wifi", "5g", "internet", "hdmi", "linux", "programar", "chip", "ia", "internet", "modular", "sdr", "navaja", "suiza", "enteras", "noviembre", "20", "379"]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,10,20,0.28))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/fone.wav")} />}
    </AbsoluteFill>
  );
};
