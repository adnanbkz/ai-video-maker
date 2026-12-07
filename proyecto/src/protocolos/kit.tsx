// Piezas comunes de los dos vídeos de "los 5 protocolos de internet" (2026-10-29). Recreación del reel DfBECFfMS99:
// fondo oscuro con foco de luz en diagonal (aquí con color de atardecer y grano), fuente pixel, barra de pestañas
// DNS · IP · TCP · TLS · HTTP arriba que se enciende con el protocolo del que se habla, la mascota presentando a la izquierda.
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";

export const PIX = "Silkscreen, monospace";
export const CREAM = "#FFF8EC";
export const INK = "#141026";
export const PC = { DNS: "#FFB547", IP: "#FF5FA2", TCP: "#3DF5A0", TLS: "#5FB8FF", HTTP: "#FFF1D6" } as const;
export type Proto = keyof typeof PC;
export const PROTOS: Proto[] = ["DNS", "IP", "TCP", "TLS", "HTTP"];

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const makeA = (timing: Timing) => (word: string, n = 0, fb?: number): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  if (fb !== undefined) return fb;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

// ---------- fondo: atardecer morado oscuro, foco cálido en diagonal, polvo, grano ----------
const DUST = Array.from({ length: 70 }).map((_, i) => ({ x: rnd(i * 7 + 1) * 1080, y: rnd(i * 11 + 2) * 1920, r: 1 + rnd(i * 3) * 2.4, ph: rnd(i) * 6, sp: 6 + rnd(i + 9) * 14 }));
const BOKEH = Array.from({ length: 16 }).map((_, i) => ({ x: rnd(i + 3) * 1080, y: 300 + rnd(i + 70) * 1400, r: 20 + rnd(i + 40) * 60, ph: rnd(i + 90) * 6 }));
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

export const DuskBg: React.FC = () => {
  const { t, frame } = useT();
  const sway = Math.sin(t * 0.25) * 4;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #0d0a26 0%, #1a1240 38%, #2c1a52 68%, #4a2350 88%, #7a3a48 100%)" }}>
      {/* foco de luz cálido en diagonal, como el reel original */}
      <div style={{ position: "absolute", left: -500, top: -700, width: 1100, height: 3200, transformOrigin: "50% 0%", transform: `rotate(${-28 + sway}deg)`, background: "linear-gradient(90deg, transparent 0%, rgba(255,190,140,0.10) 30%, rgba(255,210,170,0.16) 50%, rgba(255,190,140,0.10) 70%, transparent 100%)", filter: "blur(30px)" }} />
      <div style={{ position: "absolute", left: 540 - 650, top: 900 - 650, width: 1300, height: 1300, borderRadius: "50%", background: "radial-gradient(circle, rgba(140,110,255,0.16) 0%, transparent 62%)" }} />
      <div style={{ position: "absolute", left: 540 - 600, top: 1700 - 400, width: 1200, height: 800, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,150,100,0.28) 0%, transparent 65%)" }} />
      {BOKEH.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x - b.r + Math.sin(t * 0.3 + b.ph) * 20, top: b.y - b.r - ((t * 8 + b.ph * 40) % 200), width: b.r * 2, height: b.r * 2, borderRadius: "50%", background: i % 3 ? "radial-gradient(circle, rgba(255,200,150,0.22), transparent 70%)" : "radial-gradient(circle, rgba(140,180,255,0.25), transparent 70%)", opacity: 0.4 + 0.3 * Math.sin(t * 1.3 + b.ph), filter: "blur(3px)" }} />
      ))}
      {DUST.map((d, i) => (
        <div key={i} style={{ position: "absolute", left: d.x + Math.sin(t * 0.5 + d.ph) * 12, top: ((d.y - t * d.sp) % 1920 + 1920) % 1920, width: d.r * 2, height: d.r * 2, background: "#efe6ff", opacity: 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.7 + d.ph)) }} />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.12, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- barra de pestañas de protocolos ----------
export type TabCue = { at: number; on: Proto[] };
export const TabBar: React.FC<{ cues: TabCue[]; tIn?: number }> = ({ cues, tIn = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  const cur = cues.reduce<Proto[]>((a, c) => (t >= c.at - 0.05 ? c.on : a), []);
  const lastChange = cues.reduce((a, c) => (t >= c.at - 0.05 ? c.at : a), -10);
  return (
    <Abs style={{ top: 190, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14 }}>
      {PROTOS.map((p, i) => {
        const pin = sp(tIn + i * 0.07, 180, 14);
        const on = cur.includes(p);
        const pulse = on ? sp(lastChange, 260, 10) : 1;
        const col = PC[p];
        return (
          <div
            key={p}
            style={{
              fontFamily: PIX,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: 2,
              color: on ? INK : col,
              background: on ? col : "rgba(16,12,40,0.75)",
              border: `3px solid ${on ? col : col + "55"}`,
              borderRadius: 12,
              padding: "8px 18px 10px",
              boxShadow: on ? `0 0 30px ${col}99, 0 8px 20px rgba(0,0,0,0.4)` : "0 6px 16px rgba(0,0,0,0.35)",
              transform: `translateY(${(1 - pin) * -80}px) scale(${on ? 1.02 + 0.1 * (1 - pulse) : 1})`,
              opacity: clamp01(pin * 2),
              position: "relative",
            }}
          >
            {p}
            <div style={{ position: "absolute", left: 14, right: 14, bottom: 5, height: 3, borderRadius: 2, background: col, opacity: on ? 0 : 0.7 }} />
          </div>
        );
      })}
    </Abs>
  );
};

// ---------- mascota presentadora (izquierda, abajo) ----------
export type G = keyof typeof GEST;
export const Presenter: React.FC<{ env: number[]; gests: { at: number; g: G }[]; x?: number; foot?: number; s?: number; look?: [number, number] }> = ({ env, gests, x = 200, foot = 1450, s = 0.52, look = [0.35, -0.15] }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 160, 13);
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const g = gests.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
  const talk = env[Math.floor(t * 30)] ?? 0;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk, blink: blinkAt(t, 2), aura: 0.45, look, ...GEST[g](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: x - 170, top: foot - 40, width: 340, height: 54, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(5,5,20,0.6), transparent 70%)" }} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: x - W / 2, top: foot - H + 20, transform: `translateX(${(1 - p) * -300}px)`, opacity: clamp01(p * 2) }} />
    </>
  );
};

// ---------- subtítulo abajo: 1–3 palabras en una caja oscura, la clave resaltada ----------
export const Captions: React.FC<{ timing: Timing; keys: string[]; top?: number }> = ({ timing, keys, top = 1500 }) => {
  const { t } = useT();
  const KEY = new Set(keys.map(norm));
  const chunks = React.useMemo(() => {
    const out: { w: string; start: number; end: number }[][] = [];
    let cur: { w: string; start: number; end: number }[] = [];
    timing.words.forEach((w) => {
      const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
      if (cur.length && (gap > 0.16 || cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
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
  }, [timing]);
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top, left: 330, right: 30, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
      <div style={{ display: "flex", gap: 14, background: "rgba(14,10,34,0.82)", border: "2px solid rgba(255,255,255,0.12)", borderRadius: 16, padding: "10px 22px 12px", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const raw = w.w.replace(/[,.:;¿?¡!…"«»]+$/g, "").replace(/^[¿¡"«]+/, "");
          const key = KEY.has(norm(raw));
          const pc = (PC as Record<string, string>)[raw.toUpperCase()];
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: -0.5, color: said ? (pc && key ? pc : key ? K.amber : CREAM) : "rgba(255,248,236,0.35)", whiteSpace: "nowrap", textShadow: said ? "0 2px 12px rgba(0,0,0,0.6)" : "none" }}>
              {w.w === "noticiasde.ia" ? w.w : raw}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

// ---------- piezas ----------
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; k?: number }> = ({ at, children, style, k = 170 }) => {
  const sp = useSp();
  const p = sp(at, k, 13);
  return <Abs style={{ ...style, opacity: clamp01(p * 2), transform: `${style?.transform ?? ""} scale(${0.6 + 0.4 * p})` }}>{children}</Abs>;
};

// título en fuente pixel que se "teclea" letra a letra
export const PixTitle: React.FC<{ at: number; text: string; sub?: string; color: string; x?: number; y: number; size?: number }> = ({ at, text, sub, color, x = 540, y, size = 150 }) => {
  const { t } = useT();
  if (t < at - 0.05) return null;
  const n = Math.min(text.length, Math.floor((t - at) * 14) + 1);
  const cur = n < text.length || Math.sin(t * 8) > 0;
  const subO = ease(t, at + 0.35, 0.3);
  return (
    <Abs style={{ left: x - 500, width: 1000, top: y, textAlign: "center" }}>
      <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: size, lineHeight: 1, color, letterSpacing: 8, textShadow: `0 0 40px ${color}99, 0 8px 0 rgba(0,0,0,0.45)` }}>
        {text.slice(0, n)}
        <span style={{ display: "inline-block", width: size * 0.45, height: size * 0.8, marginLeft: 8, background: CREAM, opacity: cur ? 0.9 : 0, verticalAlign: "baseline" }} />
      </div>
      {sub ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: CREAM, opacity: subO * 0.85, marginTop: 14, letterSpacing: 1 }}>{sub}</div> : null}
    </Abs>
  );
};

export const Chip: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; solid?: boolean; size?: number }> = ({ at, x, y, children, color = CREAM, solid, size = 30 }) => (
  <Pop at={at} style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: size, color: solid ? INK : color, background: solid ? color : "rgba(14,10,34,0.85)", border: `3px solid ${color}`, borderRadius: 10, padding: "6px 16px 8px", whiteSpace: "nowrap", boxShadow: solid ? `0 0 24px ${color}88` : "0 8px 20px rgba(0,0,0,0.4)" }}>{children}</div>
  </Pop>
);

// ordenador retro (como el del reel) — x,y = centro
export const RetroPC: React.FC<{ x: number; y: number; s?: number; screen?: React.ReactNode; label?: string; glow?: string }> = ({ x, y, s = 1, screen, label, glow }) => (
  <div style={{ position: "absolute", left: x - 130 * s, top: y - 130 * s, width: 260 * s }}>
    <div style={{ width: 260 * s, height: 200 * s, background: "linear-gradient(180deg,#f3ead2,#d7cba8)", border: `${5 * s}px solid ${INK}`, borderRadius: 18 * s, boxSizing: "border-box", padding: 18 * s, boxShadow: glow ? `0 0 40px ${glow}` : "0 20px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 10 * s, background: "linear-gradient(160deg,#3a5cff,#1a2a9a)", border: `${4 * s}px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", position: "relative" }}>{screen}</div>
    </div>
    <div style={{ width: 120 * s, height: 22 * s, margin: "0 auto", background: "#cbbf9c", borderLeft: `${5 * s}px solid ${INK}`, borderRight: `${5 * s}px solid ${INK}` }} />
    <div style={{ width: 230 * s, height: 46 * s, margin: "0 auto", background: "linear-gradient(180deg,#efe5c9,#cdbf9b)", border: `${5 * s}px solid ${INK}`, borderRadius: 10 * s, position: "relative" }}>
      <div style={{ position: "absolute", right: 20 * s, top: 14 * s, width: 12 * s, height: 12 * s, borderRadius: 6 * s, background: K.red }} />
      <div style={{ position: "absolute", left: 24 * s, top: 16 * s, width: 90 * s, height: 8 * s, borderRadius: 4 * s, background: INK, opacity: 0.6 }} />
    </div>
    {label ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28 * Math.max(0.8, s), color: CREAM, textAlign: "center", marginTop: 12, opacity: 0.85 }}>{label}</div> : null}
  </div>
);

// servidor tipo rack con lucecitas
export const Rack: React.FC<{ x: number; y: number; s?: number; label?: string; color?: string }> = ({ x, y, s = 1, label, color = PC.TCP }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x - 85 * s, top: y - 150 * s, width: 170 * s }}>
      <div style={{ width: 170 * s, height: 300 * s, background: "linear-gradient(180deg,#2c2f4a,#1a1c30)", border: `${5 * s}px solid ${INK}`, borderRadius: 12 * s, boxSizing: "border-box", padding: `${14 * s}px ${14 * s}px`, display: "flex", flexDirection: "column", gap: 10 * s, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ height: 30 * s, borderRadius: 6 * s, background: "#383c5e", display: "flex", alignItems: "center", gap: 8 * s, padding: `0 ${10 * s}px` }}>
            <div style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, background: color, opacity: Math.sin(t * 6 + i * 1.7) > 0 ? 1 : 0.25, boxShadow: `0 0 8px ${color}` }} />
            <div style={{ flex: 1, height: 5 * s, borderRadius: 3, background: "#4b5078" }} />
          </div>
        ))}
      </div>
      {label ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28 * Math.max(0.8, s), color: CREAM, textAlign: "center", marginTop: 12, opacity: 0.85, whiteSpace: "nowrap", marginLeft: -60, marginRight: -60 }}>{label}</div> : null}
    </div>
  );
};

// ventana de navegador oscura con barra de dirección que se teclea
export const Browser: React.FC<{ x: number; y: number; w?: number; h?: number; url?: string; typeAt?: number; children?: React.ReactNode }> = ({ x, y, w = 760, h = 470, url = "", typeAt = 0, children }) => {
  const { t } = useT();
  const n = Math.max(0, Math.min(url.length, Math.floor((t - typeAt) * 16)));
  const cur = Math.sin(t * 8) > 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 22, background: "linear-gradient(180deg,#1f1d38,#14122a)", border: "3px solid rgba(255,255,255,0.14)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", overflow: "hidden" }}>
      <div style={{ height: 56, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", background: "rgba(255,255,255,0.05)" }}>
        {[K.red, K.amber, K.green].map((c) => (
          <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
        ))}
        <div style={{ marginLeft: 16, fontFamily: SANS, fontSize: 20, color: CREAM, opacity: 0.6 }}>Nueva pestaña</div>
      </div>
      <div style={{ margin: "18px 22px", height: 64, borderRadius: 32, background: "#0c0b1c", border: "2px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", padding: "0 26px", fontFamily: MONO, fontSize: 34, color: CREAM }}>
        <span style={{ opacity: 0.5, marginRight: 14 }}>⌕</span>
        {url.slice(0, n)}
        <span style={{ display: "inline-block", width: 3, height: 38, marginLeft: 3, background: K.teal, opacity: cur ? 1 : 0 }} />
      </div>
      <div style={{ position: "relative", height: h - 56 - 100 }}>{children}</div>
    </div>
  );
};

// sobre / paquete con dirección
export const Envelope: React.FC<{ x: number; y: number; w?: number; rot?: number; to?: string; stamp?: string; color?: string }> = ({ x, y, w = 360, rot = 0, to = "wikipedia.org", stamp = "???", color = PC.IP }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.32, width: w, height: w * 0.64, transform: `rotate(${rot}deg)`, borderRadius: 12, background: "linear-gradient(180deg,#fbf3df,#e9dcbc)", border: `4px solid ${INK}`, boxShadow: "0 24px 50px rgba(0,0,0,0.5)", overflow: "hidden" }}>
    <svg width={w} height={w * 0.64} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M0 0 L${w / 2} ${w * 0.3} L${w} 0`} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />
    </svg>
    <div style={{ position: "absolute", right: w * 0.06, top: w * 0.06, background: color, border: `3px solid ${INK}`, borderRadius: 6, padding: "2px 10px", fontFamily: MONO, fontWeight: 800, fontSize: w * 0.06, color: INK, transform: "rotate(6deg)" }}>{stamp}</div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: w * 0.12, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: w * 0.075, color: INK }}>{to}</div>
  </div>
);

// paquetito de datos (cuadrado con etiqueta)
export const Packet: React.FC<{ x: number; y: number; s?: number; color?: string; label?: string; ghost?: boolean; rot?: number; o?: number }> = ({ x, y, s = 1, color = PC.IP, label, ghost, rot = 0, o = 1 }) => (
  <div style={{ position: "absolute", left: x - 40 * s, top: y - 40 * s, width: 80 * s, height: 80 * s, borderRadius: 12 * s, background: ghost ? "transparent" : color, border: ghost ? `4px dashed ${color}` : `4px solid ${INK}`, boxShadow: ghost ? "none" : `0 0 24px ${color}88, 0 10px 20px rgba(0,0,0,0.4)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PIX, fontWeight: 700, fontSize: 40 * s, color: INK, transform: `rotate(${rot}deg)`, opacity: o, boxSizing: "border-box" }}>
    {ghost ? <span style={{ color }}>{label}</span> : label}
  </div>
);

// imágenes de Adnan (public/refs/protocolos)
export const RefImg: React.FC<{ src: string; x: number; y: number; w: number; rot?: number; glow?: string }> = ({ src, x, y, w, rot = 0, glow }) => (
  <Img src={staticFile(`refs/protocolos/${src}`)} style={{ position: "absolute", left: x - w / 2, top: y - w / 2, width: w, height: w, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 20px 30px rgba(0,0,0,0.5))${glow ? ` drop-shadow(0 0 26px ${glow})` : ""}` }} />
);

// candado
export const Lock: React.FC<{ x: number; y: number; s?: number; open?: number; color?: string }> = ({ x, y, s = 1, open = 0, color = PC.TLS }) => (
  <svg width={200 * s} height={240 * s} viewBox="0 0 200 240" style={{ position: "absolute", left: x - 100 * s, top: y - 120 * s, overflow: "visible", filter: `drop-shadow(0 0 24px ${color}aa)` }}>
    <path d={`M55 110 L55 70 Q55 25 100 25 Q145 25 145 70 L145 ${110 - 40 * open}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" transform={`translate(${open * 40} ${-open * 30})`} />
    <path d={`M55 110 L55 70 Q55 25 100 25 Q145 25 145 70 L145 ${110 - 40 * open}`} fill="none" stroke="#dfe7ff" strokeWidth={18} strokeLinecap="round" transform={`translate(${open * 40} ${-open * 30})`} />
    <rect x={25} y={100} width={150} height={125} rx={22} fill={color} stroke={INK} strokeWidth={8} />
    <circle cx={100} cy={152} r={16} fill={INK} />
    <rect x={93} y={156} width={14} height={36} rx={6} fill={INK} />
  </svg>
);

// llave
export const Key: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = K.amber }) => (
  <svg width={220 * s} height={100 * s} viewBox="0 0 220 100" style={{ position: "absolute", left: x - 110 * s, top: y - 50 * s, transform: `rotate(${rot}deg)`, overflow: "visible", filter: `drop-shadow(0 0 18px ${color}99)` }}>
    <circle cx={50} cy={50} r={38} fill={color} stroke={INK} strokeWidth={8} />
    <circle cx={50} cy={50} r={14} fill="#2a1d4d" />
    <path d="M86 42 L205 42 L205 58 L190 58 L190 78 L172 78 L172 58 L156 58 L156 72 L140 72 L140 58 L86 58 Z" fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

// ojo que espía
export const Eye: React.FC<{ x: number; y: number; s?: number; open: number; look?: number }> = ({ x, y, s = 1, open, look = 0 }) => (
  <svg width={240 * s} height={140 * s} viewBox="-120 -70 240 140" style={{ position: "absolute", left: x - 120 * s, top: y - 70 * s, overflow: "visible", filter: "drop-shadow(0 0 20px rgba(255,92,108,0.6))" }}>
    <path d={`M-110 0 Q0 ${-80 * open} 110 0 Q0 ${80 * open} -110 0 Z`} fill="#fff8ec" stroke={INK} strokeWidth={8} />
    {open > 0.15 ? <circle cx={look * 30} cy={0} r={34 * open} fill={INK} /> : null}
    {open > 0.15 ? <circle cx={look * 30 + 10} cy={-10} r={9 * open} fill="#fff" /> : null}
  </svg>
);

// mano pixel (estilo del reel) apuntando a la derecha; flip para la otra
const HAND = ["....XXXX....", "..XXWWWWX...", ".XWWWWWWWXXXXXXX", "XWWWWWWWWWWWWWWX", "XWWWWWWWXXXXXXX.", "XWWWWWWWWWX.....", "XWWWWWWWXX......", ".XWWWWWWWX......", "..XXWWWWX.......", "....XXXX........"];
export const PixHand: React.FC<{ x: number; y: number; px?: number; flip?: boolean; color?: string }> = ({ x, y, px = 12, flip, color = "#fff8ec" }) => (
  <svg width={16 * px} height={10 * px} style={{ position: "absolute", left: x - 8 * px, top: y - 5 * px, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible", filter: "drop-shadow(0 0 14px rgba(255,255,255,0.35))" }}>
    {HAND.flatMap((row, r) =>
      row.split("").map((ch, c) => (ch === "." ? null : <rect key={`${r}-${c}`} x={c * px} y={r * px} width={px} height={px} fill={ch === "X" ? INK : color} />)),
    )}
  </svg>
);

// flecha animada entre dos puntos con etiqueta
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; dur?: number; color: string; label?: string; width?: number }> = ({ x1, y1, x2, y2, at, dur = 0.5, color, label, width = 7 }) => {
  const { t } = useT();
  const p = ease(t, at, dur, Easing.inOut(Easing.cubic));
  if (p <= 0) return null;
  const x = x1 + (x2 - x1) * p;
  const y = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const lp = ease(t, at + dur * 0.5, 0.25);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
        <path d={`M${x} ${y} L${x - 30 * Math.cos(ang - 0.45)} ${y - 30 * Math.sin(ang - 0.45)} M${x} ${y} L${x - 30 * Math.cos(ang + 0.45)} ${y - 30 * Math.sin(ang + 0.45)}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" />
      </svg>
      {label ? (
        <div style={{ position: "absolute", left: mx - 200, width: 400, top: my - 62, textAlign: "center", opacity: lp, transform: `rotate(${(ang * 180) / Math.PI > 90 || (ang * 180) / Math.PI < -90 ? (ang * 180) / Math.PI + 180 : (ang * 180) / Math.PI}deg) scale(${0.7 + 0.3 * lp})` }}>
          <span style={{ fontFamily: PIX, fontWeight: 700, fontSize: 38, color, background: "rgba(14,10,34,0.9)", border: `3px solid ${color}`, borderRadius: 8, padding: "2px 14px 4px" }}>{label}</span>
        </div>
      ) : null}
    </>
  );
};

// bloque de pila de protocolos
export const Block: React.FC<{ p: string; color: string; x: number; y: number; w?: number; h?: number; on?: number; o?: number; icon?: React.ReactNode }> = ({ p, color, x, y, w = 300, h = 90, on = 0, o = 1, icon }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 14, background: color, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: PIX, fontWeight: 700, fontSize: 40, color: INK, opacity: o, boxShadow: `0 0 ${10 + 40 * on}px ${color}${on ? "cc" : "55"}, 0 12px 24px rgba(0,0,0,0.4)`, transform: `scale(${1 + 0.08 * on})`, boxSizing: "border-box" }}>
    {icon}
    {p}
  </div>
);

// pieza de puzle (como en la imagen de capas de Adnan), relleno de color con contorno
export const Puzzle: React.FC<{ x: number; y: number; s?: number; color: string; label?: string; variant?: number; rot?: number; on?: number; o?: number }> = ({ x, y, s = 1, color, label, variant = 0, rot = 0, on = 0, o = 1 }) => {
  const D = [
    "M10 30 L45 30 Q40 10 60 10 Q80 10 75 30 L110 30 L110 65 Q130 60 130 80 Q130 100 110 95 L110 130 L10 130 Z",
    "M10 30 L110 30 L110 65 Q130 60 130 80 Q130 100 110 95 L110 130 L75 130 Q80 150 60 150 Q40 150 45 130 L10 130 Z",
    "M10 30 L45 30 Q40 10 60 10 Q80 10 75 30 L110 30 L110 130 L10 130 L10 95 Q-10 100 -10 80 Q-10 60 10 65 Z",
    "M10 30 L110 30 L110 130 L75 130 Q80 110 60 110 Q40 110 45 130 L10 130 L10 95 Q30 100 30 80 Q30 60 10 65 Z",
  ][variant % 4];
  return (
    <div style={{ position: "absolute", left: x - 70 * s, top: y - 80 * s, width: 140 * s, height: 160 * s, transform: `rotate(${rot}deg) scale(${1 + 0.1 * on})`, opacity: o }}>
      <svg width={140 * s} height={160 * s} viewBox="-15 0 150 160" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${8 + 30 * on}px ${color}${on ? "cc" : "44"}) drop-shadow(0 10px 14px rgba(0,0,0,0.45))` }}>
        <path d={D} fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      {label ? <div style={{ position: "absolute", left: -40, right: -40, top: 74 * s, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 30 * s, color: INK }}>{label}</div> : null}
    </div>
  );
};

// portátil (imagen de capas: emisor / receptor)
export const Laptop: React.FC<{ x: number; y: number; s?: number; screen?: React.ReactNode; label?: string; labelColor?: string }> = ({ x, y, s = 1, screen, label, labelColor = PC.TCP }) => (
  <div style={{ position: "absolute", left: x - 150 * s, top: y - 110 * s, width: 300 * s }}>
    <div style={{ width: 240 * s, height: 160 * s, margin: "0 auto", background: "#262447", border: `${8 * s}px solid #262447`, borderRadius: 10 * s, boxShadow: "0 20px 40px rgba(0,0,0,0.5)", boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: "100%", background: "#eef0ff", borderRadius: 4 * s, position: "relative", overflow: "hidden" }}>{screen}</div>
    </div>
    <svg width={300 * s} height={50 * s} viewBox="0 0 300 50">
      <path d="M30 0 L270 0 L295 40 L5 40 Z" fill="#262447" />
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 12 }).map((_, c) => <rect key={`${r}${c}`} x={48 + c * 17.5 - r * 4} y={6 + r * 10} width={13} height={6} rx={1} fill="#4a4878" />),
      )}
      <rect x={0} y={40} width={300} height={10} rx={3} fill="#1a1838" />
    </svg>
    {label ? (
      <div style={{ margin: "10px auto 0", width: "fit-content", fontFamily: SANS, fontWeight: 800, fontSize: 30 * Math.max(0.85, s), color: INK, background: labelColor, borderRadius: 40, padding: "6px 26px" }}>{label}</div>
    ) : null}
  </div>
);

export const FiveGhosts: React.FC<{ at: number; y: number }> = ({ at, y }) => {
  // 5 "desconocidos" pixel que se pasan un sobre
  const { t } = useT();
  const sp = useSp();
  const xs = [140, 340, 540, 740, 940];
  const hop = clamp01((t - at - 0.4) / 2.2) * 4;
  const k = Math.min(3, Math.floor(hop));
  const f = hop - k;
  const ex = xs[k] + (xs[k + 1] - xs[k]) * Easing.inOut(Easing.cubic)(f);
  const ey = y - 120 - Math.sin(f * Math.PI) * 120;
  return (
    <>
      {PROTOS.map((p, i) => {
        const pin = sp(at + i * 0.08, 200, 12);
        const bob = Math.sin(t * 5 + i) * 6;
        return (
          <div key={p} style={{ position: "absolute", left: xs[i] - 60, top: y - 60 + bob, width: 120, height: 130, opacity: clamp01(pin * 2), transform: `scale(${pin})` }}>
            <svg width={120} height={130} viewBox="0 0 12 13" shapeRendering="crispEdges" style={{ filter: `drop-shadow(0 0 16px ${PC[p]}88)` }}>
              <path d="M3 0h6v1h1v1h1v9h-1v1h-1v1h-1v-1h-1v-1h-2v1h-1v1h-1v-1h-1v-1h-1v-9h1v-1h1z" fill={PC[p]} stroke={INK} strokeWidth={0.4} />
              <rect x={3} y={4} width={2} height={2} fill={INK} />
              <rect x={7} y={4} width={2} height={2} fill={INK} />
            </svg>
          </div>
        );
      })}
      {t > at + 0.3 ? <Envelope x={ex} y={ey} w={130} rot={Math.sin(t * 6) * 8} to="" stamp="✉" color={K.amber} /> : null}
    </>
  );
};

export const SceneLayer: React.FC<{ from: number; to: number; children: React.ReactNode; tr?: number }> = ({ from, to, children, tr = 0.3 }) => {
  const { t } = useT();
  if (t < from - 0.01 || t > to + tr) return null;
  const pin = from <= 0.01 ? 1 : ease(t, from, 0.32);
  const pout = ease(t, to, tr, Easing.in(Easing.cubic));
  const scale = (1.06 - 0.06 * pin) * (1 + 0.02 * clamp01((t - from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return <AbsoluteFill style={{ transform: `translateY(70px) scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Overlays: React.FC<{ starts: number[]; dur: number }> = ({ starts, dur }) => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((dur + 0.45 - t) / 0.45));
  const flash = starts.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.1) / 0.18), 0);
  return (
    <>
      <Abs style={{ top: 1640, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: K.teal, boxShadow: `0 0 14px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,248,236,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(5,3,20,0.6))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(200,180,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
    </>
  );
};
