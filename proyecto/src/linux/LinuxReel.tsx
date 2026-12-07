// Reel "Una IA de OpenAI ha encontrado 948 formas de hackear Linux" (2026-11-14). ~57 s, voz Emilio (eleven_v3).
// Fuente: OpenAI "A thousand fewer paths to root" (4 nov 2026) + AI News. Mundo: "kernel de noche": columnas de
// código C desenfocadas, terminales verdes, fondos que cambian por bloque (índigo, azul, dinero, violeta, verde, alerta).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Abs, K, SANS, MONO, clamp01, ease, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import WORDS from "./words.json";
import envJson from "../linux.env.json";

type Wd = { w: string; s: number; e: number };
const words = WORDS as Wd[];
const ENV = envJson as number[];
const S = (i: number) => words[i].s;
export const DURATION = words[words.length - 1].e + 2.0;

const MONT = "Montserrat, sans-serif";
const RED = "#FF3B4E";
const GRN = "#3DFF8A";
const AMB = "#FFC24A";
const TEAL = "#14D3D6";
const INK = "#0B0E18";
const img = (f: string) => staticFile(`refs/linux/${f}`);

// ---------- tiempos (índices de words.json) ----------
const T = {
  openai: S(3), n948: S(6), hackear: S(9), todas: S(12),
  b2: S(14), nucleo: S(22), protecciones: S(28), cada: S(31), usuario: S(36), root1: S(39), manda: S(42),
  b3: S(47), precio: S(53), campana: S(54), millon: S(58), unos: S(62), mil3: S(63), concursos: S(69), valdria: S(74), m66: S(77),
  b4: S(79), agentes: S(87), leen: S(88), m40: S(92), lineas: S(95), otros1: S(98), aisladas: S(104), otros2: S(106), completo: S(110),
  b5: S(111), arreglar: S(114), humanos: S(119), linux2: S(128), p61: S(135), avisa: S(136), actualizas: S(140), root2: S(152),
  cta: S(153), miedo: S(162), comentarios: S(165), sigueme: S(169),
};
const CUTS = [T.b2, T.b3, T.b4, T.b5, T.avisa, T.cta];

// ---------- utilidades ----------
const out = (t: number, b: number, d = 0.25) => 1 - ease(t, b - d, d, Easing.in(Easing.cubic));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// panel con entrada de muelle y salida: a = entra, b = sale
const Pop: React.FC<{ a: number; b: number; x: number; y: number; w: number; h?: number; from?: "up" | "down" | "left" | "right" | "zoom"; rot?: number; z?: number; children: React.ReactNode }> = ({ a, b, x, y, w, h, from = "zoom", rot = 0, z = 1, children }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < a - 0.05 || t > b + 0.05) return null;
  const p = sp(a, 190, 14);
  const o = out(t, b);
  const v = Math.min(1, p) * o;
  const d = (1 - p) * 520;
  const tr =
    from === "up" ? `translateY(${-d}px)` : from === "down" ? `translateY(${d}px)` : from === "left" ? `translateX(${-d * 1.6}px)` : from === "right" ? `translateX(${d * 1.6}px)` : `scale(${0.55 + 0.45 * p})`;
  const float = Math.sin(t * 1.6 + x * 0.01) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: y + float, width: w, height: h, zIndex: z, opacity: clamp01(v * 1.4), transform: `${tr} rotate(${rot + Math.sin(t * 1.1 + y) * 0.4}deg) scale(${0.9 + 0.1 * o})`, transformOrigin: "50% 50%" }}>
      {children}
    </div>
  );
};

// ventana oscura tipo terminal
const Term: React.FC<{ title: string; children: React.ReactNode; h?: number; accent?: string }> = ({ title, children, h, accent = GRN }) => (
  <div style={{ height: h, borderRadius: 22, overflow: "hidden", background: "rgba(8,12,20,0.92)", border: `3px solid ${accent}55`, boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 60px ${accent}22` }}>
    <div style={{ height: 54, display: "flex", alignItems: "center", gap: 12, padding: "0 20px", background: "rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
      ))}
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.75)", marginLeft: 14 }}>{title}</div>
    </div>
    <div style={{ padding: "22px 28px" }}>{children}</div>
  </div>
);
// navegador claro con captura real
const Browser: React.FC<{ url: string; src: string; h: number; scroll?: number; children?: React.ReactNode }> = ({ url, src, h, scroll = 0, children }) => (
  <div style={{ height: h, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: "0 30px 90px rgba(0,0,0,0.55)", border: "3px solid rgba(255,255,255,0.6)", position: "relative" }}>
    <div style={{ height: 56, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", background: "#ECEEF3", borderBottom: "1px solid #d5d8e0" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
      ))}
      <div style={{ flex: 1, marginLeft: 12, height: 34, borderRadius: 17, background: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 20, color: "#555", display: "flex", alignItems: "center", padding: "0 18px", overflow: "hidden", whiteSpace: "nowrap" }}>{url}</div>
    </div>
    <div style={{ position: "absolute", top: 56, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      <Img src={src} style={{ width: "100%", transform: `translateY(${-scroll}px)` }} />
      {children}
    </div>
  </div>
);
const Line: React.FC<{ at: number; c?: string; size?: number; children: React.ReactNode }> = ({ at, c = "#E8F0FF", size = 34, children }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18);
  return <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, color: c, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, lineHeight: 1.45, whiteSpace: "nowrap" }}>{children}</div>;
};
const Chip: React.FC<{ c: string; size?: number; dark?: boolean; children: React.ReactNode }> = ({ c, size = 30, dark, children }) => (
  <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 800, fontSize: size, color: dark ? INK : c, background: dark ? c : `${c}22`, border: `3px solid ${c}`, borderRadius: 14, padding: "6px 18px", whiteSpace: "nowrap" }}>{children}</div>
);
const count = (t: number, a: number, d: number, to: number) => Math.round(to * ease(t, a, d, Easing.out(Easing.quad)));
const fmt = (n: number) => n.toLocaleString("es-ES").replace(/,/g, ".");

// ---------- fondo por bloques ----------
const BGS: [number, string, string, string][] = [
  [0, "#2a0d52", "#5b0f4f", "#ff3b6b"],
  [T.b2, "#071f45", "#0c5566", "#14d3d6"],
  [T.b3, "#0f3320", "#5a4410", "#ffc24a"],
  [T.b4, "#17124a", "#2a3a8f", "#8b7cff"],
  [T.b5, "#053a3c", "#0f6450", "#3dff8a"],
  [T.avisa, "#3d0710", "#6e1426", "#ff3b4e"],
  [T.cta, "#2b1150", "#7a3d1e", "#ffb547"],
];
const CODE = [
  "static int commit_creds(struct cred *new)", "if (!capable(CAP_SYS_ADMIN))", "return -EPERM;", "kfree(ptr); /* use-after-free */",
  "copy_from_user(buf, ubuf, len)", "struct task_struct *task = current;", "spin_lock(&lock);", "uid = make_kuid(ns, 0);",
  "if (len > PAGE_SIZE) goto out;", "atomic_dec_and_test(&ref)", "#include <linux/sched.h>", "rcu_read_lock();",
];
const Backdrop: React.FC = () => {
  const { t } = useT();
  let idx = 0;
  BGS.forEach((b, i) => { if (t >= b[0] - 0.15) idx = i; });
  const p = idx === 0 ? 1 : ease(t, BGS[idx][0] - 0.15, 0.45);
  const cur = BGS[idx], prev = BGS[Math.max(0, idx - 1)];
  const layer = (b: typeof cur, op: number) => (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse at 30% 20%, ${b[2]} 0%, ${b[1]} 45%, #070812 100%)` }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 220, top: 120 + Math.cos(t * 0.4) * 160, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${b[3]}38 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 300 + Math.cos(t * 0.33) * 200, top: 1000, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${b[3]}22 0%, transparent 62%)` }} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#070812" }}>
      {idx > 0 && p < 1 ? layer(prev, 1) : null}
      {layer(cur, p)}
      {/* columnas de código desenfocadas que suben */}
      {Array.from({ length: 14 }).map((_, i) => {
        const depth = 0.4 + rnd(i) * 0.6;
        const y = ((rnd(i + 3) * 2400 - t * 40 * depth) % 2400 + 2400) % 2400 - 300;
        return (
          <div key={i} style={{ position: "absolute", left: rnd(i + 9) * 900 - 100, top: y, fontFamily: MONO, fontWeight: 700, fontSize: 22 + depth * 16, color: cur[3], opacity: 0.1 + (1 - depth) * 0.12, filter: `blur(${(1 - depth) * 5 + 1}px)`, whiteSpace: "nowrap", lineHeight: 1.6 }}>
            {[0, 1, 2, 3].map((k) => <div key={k}>{CODE[(i * 3 + k) % CODE.length]}</div>)}
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 6px)" }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.22, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- mascota a un lado (cambia de lado por bloque) ----------
type G = keyof typeof GEST;
const SIDES: { at: number; side: "L" | "R" }[] = [
  { at: 1.05, side: "R" }, { at: T.b2, side: "L" }, { at: T.b3, side: "R" }, { at: T.b4, side: "L" }, { at: T.b5, side: "R" }, { at: T.cta, side: "L" },
];
const sideAt = (t: number) => SIDES.reduce<"L" | "R">((a, x) => (t >= x.at - 0.1 ? x.side : a), "R");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.todas, g: "shrug" }, { at: T.b2, g: "explain" }, { at: T.root1, g: "point" }, { at: T.b3, g: "shrug" },
  { at: T.millon, g: "explain" }, { at: T.m66, g: "cheer" }, { at: T.b4, g: "explain" }, { at: T.otros2, g: "point" }, { at: T.b5, g: "explain" },
  { at: T.p61, g: "cheer" }, { at: T.avisa, g: "point" }, { at: T.cta, g: "shrug" }, { at: T.comentarios, g: "explain" }, { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((a, x) => (t >= x.at - 0.1 ? x.g : a), "explain");
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.46;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), -1);
  const vis0 = idx < 0 ? 0 : 1;
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = vis0 * pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 150 : 150;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1630 + Math.sin(t * 3.1) * 7;
  const hops = [T.hackear, T.root1, T.precio, T.m66, T.p61];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: ENV[Math.floor(t * 30)] ?? 0, blink: blinkAt(t, 5), aura: 0.6, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  if (vis <= 0.001) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- BLOQUE 1: gancho ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const n = count(t + 0.12, 0, T.n948 + 0.8, 948);
  const shk = t > T.hackear && t < T.hackear + 0.5 ? Math.sin(t * 80) * 10 * (1 - (t - T.hackear) / 0.5) : 0;
  const grid = t >= T.todas;
  return (
    <>
      {/* contador */}
      <Pop a={-1} b={T.b2} x={60} y={270} w={600} h={330} from="left">
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: RED, letterSpacing: 2 }}>EXPLOITS QUE FUNCIONAN</div>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 250, lineHeight: 1, color: "#fff", textShadow: `0 0 50px ${RED}aa, 8px 8px 0 ${INK}` }}>{n}</div>
      </Pop>
      {/* Tux real */}
      <Pop a={-1} b={T.b2} x={700} y={260} w={320} h={380} from="right">
        <div style={{ position: "relative", width: 320, height: 380, transform: `translateX(${shk}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle, ${t > T.hackear ? RED : TEAL}66, transparent 65%)` }} />
          <Img src={img("tux.png")} style={{ position: "absolute", left: 40, top: 20, width: 240, filter: t > T.hackear ? "drop-shadow(0 0 30px #ff3b4e)" : "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }} />
          {t > T.hackear ? (
            <div style={{ position: "absolute", left: 60, top: 300, transform: `scale(${sp(T.hackear, 260, 12)}) rotate(-6deg)` }}>
              <Chip c={RED} dark size={34}>root #</Chip>
            </div>
          ) : null}
        </div>
      </Pop>
      {/* artículo real de OpenAI */}
      <Pop a={-1} b={T.todas + 0.05} x={70} y={660} w={940} from="down" rot={-2}>
        <Browser url="openai.com/index/a-thousand-fewer-paths-to-root" src={img("openai_post.png")} h={430} scroll={110}>
          {t > T.openai ? (
            <div style={{ position: "absolute", right: 24, top: 18, transform: `scale(${sp(T.openai, 240, 12)})` }}>
              <div style={{ width: 110, height: 110, borderRadius: 26, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
                <Img src={img("openai_blanco.png")} style={{ width: 80 }} />
              </div>
            </div>
          ) : null}
        </Browser>
      </Pop>
      {/* 948 de 948: todos en verde */}
      {grid ? (
        <Pop a={T.todas} b={T.b2} x={70} y={660} w={940} from="zoom">
          <Term title="resultados.log" h={430}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, width: 880 }}>
              {Array.from({ length: 948 }).map((_, i) => {
                const on = t > T.todas + (i / 948) * 0.9;
                return <div key={i} style={{ width: 12, height: 12, borderRadius: 3, background: on ? GRN : "rgba(255,255,255,0.12)", boxShadow: on ? `0 0 6px ${GRN}` : undefined }} />;
              })}
            </div>
            <div style={{ marginTop: 14 }}><Chip c={GRN} size={30}>{`${Math.min(948, count(t, T.todas, 0.9, 948))} / 948  OK`}</Chip></div>
          </Term>
        </Pop>
      ) : null}
    </>
  );
};

// ---------- BLOQUE 2: núcleo real + root ----------
const Kernel: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <>
      <Pop a={T.b2} b={T.cada} x={70} y={270} w={940} from="right" rot={1.5}>
        <Browser url="github.com/torvalds/linux" src={img("github_linux.png")} h={620} scroll={ease(t, T.b2, 6) * 60}>
          {t > T.nucleo ? (
            <div style={{ position: "absolute", left: 40, top: 300, transform: `scale(${sp(T.nucleo, 240, 12)}) rotate(-4deg)` }}>
              <Chip c="#0a7d3b" dark size={44}>master</Chip>
            </div>
          ) : null}
        </Browser>
      </Pop>
      <Pop a={T.protecciones} b={T.cada} x={330} y={925} w={690} from="down">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {["SMEP", "SMAP", "KASLR", "HARDENED"].map((s, i) => {
            const p = sp(T.protecciones + i * 0.12, 260, 12);
            return (
              <div key={s} style={{ transform: `scale(${p})`, display: "flex", alignItems: "center", gap: 10, background: "rgba(8,12,20,0.85)", border: `3px solid ${TEAL}`, borderRadius: 16, padding: "8px 16px" }}>
                <svg width="34" height="38" viewBox="0 0 34 38"><path d="M17 2 L31 8 V18 C31 27 25 33 17 36 C9 33 3 27 3 18 V8 Z" fill={TEAL} stroke="#fff" strokeWidth="2" /></svg>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#fff" }}>{s}</span>
              </div>
            );
          })}
        </div>
      </Pop>
      <Pop a={T.cada} b={T.b3} x={330} y={280} w={700} from="zoom">
        <Term title="usuario@escritorio: ~" h={560} accent={t > T.root1 ? RED : GRN}>
          <Line at={T.cada + 0.1}>$ whoami</Line>
          <Line at={T.usuario} c="#9fb3d1">usuario</Line>
          <Line at={T.usuario + 0.45}>$ ./exploit</Line>
          <Line at={T.usuario + 0.75} c={AMB}>[+] escalando privilegios...</Line>
          <Line at={T.root1 - 0.1} c={RED}># whoami</Line>
          <Line at={T.root1} c={RED} size={64}>root</Line>
        </Term>
      </Pop>
      <Pop a={T.manda - 0.3} b={T.b3} x={330} y={880} w={700} from="down">
        <div style={{ background: "rgba(8,12,20,0.85)", borderRadius: 20, padding: "18px 24px", border: "3px solid rgba(255,255,255,0.15)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#fff" }}>
            <span>usuario</span><span style={{ color: RED }}>root</span>
          </div>
          <div style={{ marginTop: 10, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div style={{ width: `${ease(t, T.manda - 0.2, 1.2) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${GRN}, ${AMB}, ${RED})` }} />
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- BLOQUE 3: el precio ----------
const Price: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const recH = 160 + ease(t, T.precio, 0.6) * 120 + ease(t, T.millon, 0.4) * 120 + ease(t, T.unos, 0.4) * 110 + ease(t, T.mil3, 0.4) * 130;
  const shk = t > T.m66 && t < T.m66 + 0.5 ? Math.sin(t * 80) * 12 * (1 - (t - T.m66) / 0.5) : 0;
  return (
    <>
      {/* ticket */}
      <Pop a={T.b3 + 0.05} b={T.valdria - 0.1} x={70} y={270} w={560} from="up" rot={-2}>
        <div style={{ height: recH, background: "#FBF7EC", borderRadius: "8px 8px 0 0", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", padding: "26px 30px", overflow: "hidden", fontFamily: MONO, color: "#222", maskImage: "linear-gradient(#000 92%, transparent)" }}>
          <div style={{ fontWeight: 800, fontSize: 30, textAlign: "center", letterSpacing: 2 }}>CAMPAÑA · OCTUBRE</div>
          <div style={{ borderTop: "3px dashed #999", margin: "14px 0" }} />
          {t > T.precio ? <div style={{ fontWeight: 700, fontSize: 28, color: "#555" }}>API créditos</div> : null}
          {t > T.millon ? <div style={{ fontWeight: 800, fontSize: 52 }}>{fmt(count(t, T.millon, 0.9, 1213430))} $</div> : null}
          {t > T.unos ? <div style={{ fontWeight: 700, fontSize: 30, color: "#555", marginTop: 14 }}>÷ 948 exploits</div> : null}
          {t > T.mil3 ? <div style={{ fontWeight: 800, fontSize: 48, color: "#0a7d3b", marginTop: 8 }}>= 1.279 $ / cada uno</div> : null}
        </div>
      </Pop>
      {/* fajos reales */}
      <Pop a={T.campana} b={T.valdria - 0.1} x={660} y={300} w={360} h={270} from="right" rot={4}>
        <div style={{ width: 360, height: 270, borderRadius: 18, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
          <Img src={img("cash.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + Math.sin(t) * 0.05})` }} />
        </div>
      </Pop>
      {/* concursos */}
      <Pop a={T.concursos} b={T.valdria - 0.1} x={660} y={620} w={360} from="right" rot={-3}>
        <div style={{ background: "rgba(8,12,20,0.9)", border: `3px solid ${AMB}`, borderRadius: 22, padding: "22px 20px", textAlign: "center", boxShadow: `0 0 50px ${AMB}44` }}>
          <svg width="120" height="120" viewBox="0 0 120 120">
            <path d="M30 14 H90 V44 C90 66 76 78 60 80 C44 78 30 66 30 44 Z" fill={AMB} stroke="#fff" strokeWidth="4" />
            <path d="M30 22 H12 C12 44 22 52 32 52 M90 22 H108 C108 44 98 52 88 52" fill="none" stroke={AMB} strokeWidth="7" />
            <rect x="52" y="80" width="16" height="18" fill={AMB} /><rect x="36" y="98" width="48" height="12" rx="3" fill="#fff" />
          </svg>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#fff", marginTop: 6 }}>Pwn2Own</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: AMB }}>TyphoonPWN</div>
        </div>
      </Pop>
      {/* comparación */}
      <Pop a={T.valdria} b={T.b4} x={70} y={280} w={940} from="zoom">
        <div style={{ height: 780, background: "rgba(8,12,20,0.88)", borderRadius: 28, border: "3px solid rgba(255,255,255,0.15)", padding: "40px 60px", position: "relative", transform: `translateX(${shk}px)` }}>
          <div style={{ position: "absolute", bottom: 120, left: 60, right: 60, display: "flex", alignItems: "flex-end", justifyContent: "space-around" }}>
            {[
              { l: "Coste", v: "1,2 M$", h: 34, c: "#9fb3d1", at: T.valdria + 0.1 },
              { l: "Valor", v: "66 M$", h: 520, c: AMB, at: T.m66 - 0.15 },
            ].map((b) => {
              const p = ease(t, b.at, 0.6, Easing.out(Easing.back(1.4)));
              return (
                <div key={b.l} style={{ width: 280, display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 72, color: b.c, opacity: clamp01(p * 2), marginBottom: 12, textShadow: `5px 5px 0 ${INK}` }}>{b.v}</div>
                  <div style={{ width: 220, height: Math.max(0, b.h * p), borderRadius: "16px 16px 0 0", background: `linear-gradient(${b.c}, ${b.c}88)`, boxShadow: `0 0 40px ${b.c}55` }} />
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", bottom: 50, left: 60, right: 60, display: "flex", justifyContent: "space-around", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff" }}>
            <span>Coste</span><span>Valor</span>
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- BLOQUE 4: equipo de agentes ----------
const AGENTS: { n: string; at: number; c: string }[] = [
  { n: "Lector", at: T.leen, c: TEAL },
  { n: "Probador", at: T.otros1, c: AMB },
  { n: "Atacante", at: T.otros2, c: RED },
];
const Agents: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const stage = t < T.otros1 ? 0 : t < T.otros2 ? 1 : 2;
  return (
    <>
      <Pop a={T.b4 + 0.05} b={T.agentes - 0.25} x={330} y={330} w={700} h={700} from="zoom">
        <div style={{ position: "relative", width: 700, height: 700 }}>
          <div style={{ position: "absolute", inset: 60, borderRadius: "50%", border: "6px dashed rgba(139,124,255,0.7)", transform: `rotate(${t * 40}deg)` }} />
          <div style={{ position: "absolute", inset: 140, borderRadius: "50%", border: "4px solid rgba(255,255,255,0.25)", transform: `rotate(${-t * 60}deg)` }} />
          <div style={{ position: "absolute", left: 210, top: 210, width: 280, height: 280, borderRadius: 70, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 90px rgba(139,124,255,0.6)", transform: `scale(${1 + Math.sin(t * 6) * 0.03})` }}>
            <Img src={img("openai_blanco.png")} style={{ width: 190 }} />
          </div>
          {[0, 1, 2, 3].map((k) => {
            const a = t * 1.4 + (k * Math.PI) / 2;
            return <div key={k} style={{ position: "absolute", left: 350 + Math.cos(a) * 300 - 30, top: 350 + Math.sin(a) * 300 - 50, fontFamily: MONT, fontWeight: 900, fontSize: 90, color: ["#8B7CFF", TEAL, AMB, "#fff"][k], textShadow: `5px 5px 0 ${INK}` }}>?</div>;
          })}
        </div>
      </Pop>
      <Pop a={T.agentes - 0.25} b={T.b5} x={330} y={270} w={700} from="up">
        <div style={{ display: "flex", gap: 20 }}>
          {AGENTS.map((a, i) => {
            const on = t >= a.at - 0.1;
            const p = sp(T.agentes - 0.2 + i * 0.12, 240, 12);
            return (
              <div key={a.n} style={{ width: 220, transform: `scale(${p * (on && stage === i ? 1.06 : 0.96)})`, background: "rgba(8,12,20,0.88)", borderRadius: 22, border: `4px solid ${on ? a.c : "rgba(255,255,255,0.15)"}`, boxShadow: on ? `0 0 40px ${a.c}66` : undefined, padding: "18px 10px", textAlign: "center" }}>
                <div style={{ width: 96, height: 96, margin: "0 auto", borderRadius: 48, background: on ? a.c : "#3a4256", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${on ? Math.sin(t * 3 + i) * 8 : 0}deg)` }}>
                  <Img src={img("openai_blanco.png")} style={{ width: 62, filter: on ? "brightness(0)" : undefined }} />
                </div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: on ? "#fff" : "rgba(255,255,255,0.5)", marginTop: 12 }}>{a.n}</div>
              </div>
            );
          })}
        </div>
      </Pop>
      {/* lector: código real del kernel con escáner */}
      <Pop a={T.leen} b={T.otros1} x={330} y={530} w={700} from="down">
        <div style={{ height: 520, borderRadius: 22, overflow: "hidden", position: "relative", border: `3px solid ${TEAL}88`, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
          <Img src={img("sys_c.png")} style={{ width: "100%", transform: `translateY(${-ease(t, T.leen, 4) * 500}px)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: ((t - T.leen) * 300) % 520, height: 70, background: `linear-gradient(transparent, ${TEAL}66, transparent)` }} />
          <div style={{ position: "absolute", left: 20, bottom: 20, right: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            {t > T.m40 ? <Chip c={TEAL} dark size={34}>{`${fmt(count(t, T.m40, 0.8, 40000000))} líneas`}</Chip> : <span />}
            {t > T.lineas ? <div style={{ transform: `scale(${sp(T.lineas, 260, 12)})` }}><Chip c={AMB} dark size={34}>5.034</Chip></div> : null}
          </div>
        </div>
      </Pop>
      {/* probador: máquinas aisladas */}
      <Pop a={T.otros1} b={T.otros2} x={330} y={530} w={700} from="zoom">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = T.otros1 + 0.15 + i * 0.25;
            const crash = t > a + 0.7;
            return (
              <div key={i} style={{ height: 160, transform: `scale(${sp(a, 240, 13)})`, borderRadius: 16, background: "rgba(8,12,20,0.92)", border: `3px solid ${crash ? RED : AMB}`, padding: "10px 14px", overflow: "hidden" }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 22, color: AMB }}>{`VM-0${i + 1}  aislada`}</div>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#9fb3d1", marginTop: 6 }}>$ ./prueba</div>
                {crash ? <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: RED, marginTop: 6 }}>KASAN: BUG</div> : null}
              </div>
            );
          })}
        </div>
      </Pop>
      {/* atacante: escribe el exploit */}
      <Pop a={T.otros2} b={T.b5} x={330} y={530} w={700} from="right">
        <Term title="exploit.c" h={520} accent={RED}>
          <Line at={T.otros2 + 0.1} size={28} c="#c5d4ff">int main(void) {"{"}</Line>
          <Line at={T.otros2 + 0.35} size={28} c="#c5d4ff">  spray_heap();</Line>
          <Line at={T.otros2 + 0.6} size={28} c="#c5d4ff">  trigger_bug();</Line>
          <Line at={T.otros2 + 0.85} size={28} c="#c5d4ff">  overwrite_cred();</Line>
          <Line at={T.otros2 + 1.1} size={28} c="#c5d4ff">  system("/bin/sh");</Line>
          <Line at={T.otros2 + 1.3} size={28} c="#c5d4ff">{"}"}</Line>
          <Line at={T.completo} size={54} c={RED}># root</Line>
        </Term>
      </Pop>
    </>
  );
};

// ---------- BLOQUE 5: para arreglarlo ----------
const Fix: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <>
      <Pop a={T.b5 + 0.05} b={T.linux2} x={70} y={270} w={760} from="left" rot={-1.5}>
        <Term title="fix.patch" h={560} accent={GRN}>
          <Line at={T.arreglar} size={28} c="#9fb3d1">@@ kernel/net/sock.c @@</Line>
          <Line at={T.arreglar + 0.2} size={28} c={RED}>-  kfree(ptr);</Line>
          <Line at={T.arreglar + 0.4} size={28} c={GRN}>+  if (refcount_dec_and_test(&r))</Line>
          <Line at={T.arreglar + 0.6} size={28} c={GRN}>+      kfree(ptr);</Line>
          <Line at={T.arreglar + 0.8} size={28} c={RED}>-  copy_from_user(b, u, len);</Line>
          <Line at={T.arreglar + 1.0} size={28} c={GRN}>+  if (len {">"} sizeof(b)) return -EINVAL;</Line>
        </Term>
      </Pop>
      <Pop a={T.humanos} b={T.linux2} x={70} y={870} w={760} from="down">
        <div style={{ display: "flex", gap: 18 }}>
          {[0, 1, 2].map((i) => {
            const ok = t > T.humanos + 0.5 + i * 0.35;
            return (
              <div key={i} style={{ flex: 1, transform: `scale(${sp(T.humanos + i * 0.12, 240, 12)})`, background: "rgba(8,12,20,0.88)", borderRadius: 20, border: `3px solid ${ok ? GRN : "rgba(255,255,255,0.2)"}`, padding: "14px 10px", display: "flex", alignItems: "center", gap: 12, justifyContent: "center" }}>
                <svg width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="20" r="12" fill="#e8d2b8" /><path d="M6 54 C8 36 48 36 50 54 Z" fill={["#4a7cff", "#ff8a3d", "#9b5cff"][i]} /></svg>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: ok ? GRN : "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ok ? sp(T.humanos + 0.5 + i * 0.35, 300, 10) : 1})` }}>
                  {ok ? <svg width="28" height="28" viewBox="0 0 28 28"><path d="M5 14 L11 20 L23 7" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" /></svg> : null}
                </div>
              </div>
            );
          })}
        </div>
      </Pop>
      <Pop a={T.linux2} b={T.avisa} x={70} y={270} w={940} from="right" rot={1}>
        <Browser url="lore.kernel.org/lkml" src={img("lore.png")} h={640} scroll={ease(t, T.linux2, 3) * 90}>
          {t > T.p61 - 0.2 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", justifyContent: "center", transform: `scale(${sp(T.p61 - 0.2, 260, 11)}) rotate(-5deg)` }}>
              <div style={{ background: "#0a7d3b", border: "8px solid #fff", borderRadius: 30, padding: "10px 50px", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
                <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 190, lineHeight: 1, color: "#fff" }}>{count(t, T.p61 - 0.2, 0.6, 61)}</div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#d6ffe6" }}>PARCHEADOS</div>
              </div>
            </div>
          ) : null}
        </Browser>
      </Pop>
      {/* sobres [PATCH] volando hacia Linux */}
      {t > T.linux2 - 0.3 && t < T.p61 ? (
        <>
          {Array.from({ length: 7 }).map((_, i) => {
            const p = ease(t, T.linux2 - 0.3 + i * 0.16, 0.7);
            if (p <= 0 || p >= 1) return null;
            return (
              <div key={i} style={{ position: "absolute", left: 100 + p * 700 + i * 20, top: 1000 - p * 700 + Math.sin(i) * 60, transform: `rotate(${-20 + i * 6}deg) scale(${1 - p * 0.4})`, opacity: 1 - p * 0.6 }}>
                <Chip c={AMB} dark size={26}>[PATCH]</Chip>
              </div>
            );
          })}
        </>
      ) : null}
    </>
  );
};

// ---------- aviso de OpenAI ----------
const Warn: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <>
      <Pop a={T.avisa} b={T.cta} x={70} y={270} w={940} from="zoom">
        <div style={{ background: "rgba(20,4,8,0.92)", borderRadius: 26, border: `4px solid ${RED}`, boxShadow: `0 0 80px ${RED}55`, padding: "26px 34px", display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 120, height: 120, borderRadius: 30, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Img src={img("openai_blanco.png")} style={{ width: 86 }} />
          </div>
          <div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: RED, letterSpacing: 2 }}>AVISO DE OPENAI</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", lineHeight: 1.2, marginTop: 6 }}>Sin parches = root</div>
          </div>
        </div>
      </Pop>
      {/* notificación de actualización nativa */}
      <Pop a={T.actualizas - 0.1} b={T.cta} x={110} y={560} w={860} from="right">
        <div style={{ background: "rgba(245,246,250,0.96)", borderRadius: 30, padding: "24px 28px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
          <div style={{ width: 90, height: 90, borderRadius: 22, background: "linear-gradient(#ff9a3d, #ff5a1f)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="54" height="54" viewBox="0 0 54 54"><path d="M27 8 V36 M15 25 L27 37 L39 25" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><rect x="10" y="42" width="34" height="5" rx="2" fill="#fff" /></svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#111" }}>Actualizaciones disponibles</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#666", marginTop: 4 }}>Kernel de Linux · seguridad</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#fff", background: t > T.root2 - 0.6 ? "#999" : "#2F7BFF", borderRadius: 18, padding: "12px 22px" }}>{t > T.root2 - 0.6 ? "Más tarde" : "Instalar"}</div>
        </div>
      </Pop>
      <Pop a={T.root2 - 0.35} b={T.cta} x={110} y={820} w={620} from="down">
        <Term title="atacante" h={210} accent={RED}>
          <Line at={T.root2 - 0.3} size={60} c={RED}># root</Line>
        </Term>
      </Pop>
    </>
  );
};

// ---------- CTA: pregunta + Sígueme ----------
const Cta: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <>
      <Pop a={T.cta} b={T.sigueme - 0.3} x={330} y={300} w={690} from="zoom" rot={-2}>
        <div style={{ background: "#fff", borderRadius: 34, padding: "34px 34px 30px", boxShadow: "0 30px 90px rgba(0,0,0,0.5)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#111", textAlign: "center", lineHeight: 1.15 }}>¿Una IA cazando fallos?</div>
          {[
            { l: "Me parece bien", c: "#3DDC84", p: 0.54, at: T.cta + 0.6 },
            { l: "Me da miedo", c: "#FF5C6C", p: 0.46, at: T.miedo - 0.1 },
          ].map((o) => {
            const on = t > o.at;
            const w = ease(t, T.miedo + 0.2, 0.8) * o.p;
            return (
              <div key={o.l} style={{ position: "relative", marginTop: 22, height: 86, borderRadius: 43, background: "#F0F1F5", overflow: "hidden", transform: `scale(${on ? 1 + Math.max(0, 0.05 - (t - o.at) * 0.1) : 0.98})` }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w * 100}%`, background: `${o.c}66` }} />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#111" }}>
                  <span>{o.l}</span>
                  {w > 0.01 ? <span>{Math.round(w * 100)}%</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      </Pop>
      <Pop a={T.comentarios - 0.15} b={T.sigueme - 0.3} x={330} y={830} w={690} from="down">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ transform: `scale(${sp(T.comentarios - 0.1, 240, 12)})`, display: "flex", alignItems: "center", gap: 14, background: "rgba(245,246,250,0.95)", borderRadius: 40, padding: "14px 22px" }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: "linear-gradient(135deg, #14D3D6, #8B7CFF)", flexShrink: 0 }} />
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#333", flex: 1 }}>{"Yo creo que...".slice(0, Math.max(0, Math.floor((t - T.comentarios) * 14)))}<span style={{ opacity: Math.sin(t * 10) > 0 ? 1 : 0 }}>|</span></div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#2F7BFF" }}>Publicar</div>
          </div>
        </div>
      </Pop>
      {t > T.sigueme - 0.2 ? (
        <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.78) translateX(140px)", transformOrigin: "50% 20%" }}>
          <FollowPhone tIn={T.sigueme + 0.05} tTap={T.sigueme + 1.1} top={330} />
        </Abs>
      ) : null}
    </>
  );
};

// ---------- subtítulos (2–3 palabras) ----------
const KEY = new Set(["948", "openai", "linux", "root", "root.", "1.200.000", "1.300", "66", "agentes", "40", "61", "actualizas", "miedo", "funcionan", "precio", "ia"]);
const chunks: Wd[][] = (() => {
  const res: Wd[][] = [];
  let cur: Wd[] = [];
  words.forEach((w, i) => {
    if (!w.w) return;
    cur.push(w);
    const punct = /[.,?!:]$/.test(w.w);
    const next = words.slice(i + 1).find((x) => x.w);
    const gap = next ? next.s - w.e : 1;
    if (cur.length >= 3 || punct || gap > 0.3 || (cur.length >= 2 && w.w.length > 8)) { res.push(cur); cur = []; }
  });
  if (cur.length) res.push(cur);
  return res;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  if (t > T.sigueme - 0.15) return null;
  const i = chunks.findIndex((c, k) => t >= c[0].s - 0.05 && (k === chunks.length - 1 || t < chunks[k + 1][0].s - 0.05));
  if (i < 0) return null;
  const c = chunks[i];
  const side = sideAt(t);
  const cx = t < 1.05 ? 540 : side === "R" ? 380 : 700;
  const pop = 0.88 + 0.12 * ease(t, c[0].s - 0.05, 0.12);
  return (
    <Abs style={{ top: 1250, left: cx - 400, width: 800, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "nowrap" }}>
        {c.map((w, k) => {
          const txt = w.w.replace(/[,:;¿?¡!"«»]+/g, "").replace(/\.+$/, "");
          const key = KEY.has(txt.toLowerCase());
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, letterSpacing: -1, color: key ? "#7FF3F0" : "#fff", WebkitTextStroke: "10px #0B0E18", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ top: 175, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.8)", background: "rgba(0,0,0,0.3)", borderRadius: 16, padding: "6px 18px" }}>noticiasde.ia</div>
  </Abs>
);

export const LinuxReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const fade = clamp01((DURATION + 0.4 - t) / 0.5);
  const shakes = [T.hackear, T.root1, T.precio, T.m66, T.completo, T.avisa, T.root2];
  const sh0 = shakes.find((s) => t > s && t < s + 0.4);
  const sh = sh0 !== undefined ? (1 - (t - sh0) / 0.4) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.05) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#070812", overflow: "hidden" }}>
      <Backdrop />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <Kernel />
        <Price />
        <Agents />
        <Fix />
        <Warn />
        <Cta />
      </AbsoluteFill>
      <SideMascot />
      <Captions />
      <Brand />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,10,0.55))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {withAudio ? <Audio src={staticFile("mix/linux.wav")} /> : null}
    </AbsoluteFill>
  );
};
