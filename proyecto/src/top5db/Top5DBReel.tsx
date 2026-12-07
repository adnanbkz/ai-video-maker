// Vídeo: top 5 de DB-Engines (noviembre 2026) y el intruso: 4 relacionales + MongoDB documental (2026-11-11). ~54 s, voz Emilio.
// Estilo Firewall (regla 0): "sala de servidores": ventanas con capturas REALES de db-engines.com, logos reales,
// tarjetas nativas (Google, oferta de empleo, Stack Overflow), hoja de cálculo, documento JSON tipo Compass.
// Fondo que cambia de color por bloque (el color de cada marca) con tablas, cilindros y llaves desenfocados.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../top5db.timing.json";
import envJson from "../top5db.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.5;
const img = (f: string) => staticFile(`top5db/${f}`);

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  cinco: A("cinco", 0),
  diferente: A("diferente"),
  quedate: A("quedate"),
  cada: A("cada", 0),
  dbe: A("db-engines", 1),
  n442: A("442"),
  habla: A("habla"),
  google: A("google"),
  ofertas: A("ofertas"),
  stack: A("stack"),
  arriba: A("y", 2),
  oracle: A("oracle"),
  bancos: A("bancos"),
  aerolineas: A("aerolineas"),
  hospitales: A("hospitales"),
  segunda: A("segunda"),
  mysql: A("mysql"),
  wordpress: A("wordpress"),
  internet: A("internet"),
  tercera: A("tercera"),
  sqlserver: A("sql"),
  microsoft: A("microsoft"),
  ojo: A("ojo"),
  postgres: A("postgresql"),
  sube: A("sube"),
  estas: A("estas"),
  tablas: A("tablas", 0),
  filas: A("filas"),
  columnas: A("columnas"),
  excel: A("excel"),
  clientes: A("clientes"),
  pedidos: A("pedidos", 0),
  numero: A("numero"),
  quinta: A("y", 8),
  mongo: A("mongodb"),
  notablas: A("tablas", 1),
  documento: A("documento"),
  pedidos2: A("pedidos", 1),
  ficha: A("ficha", 0),
  relacional: A("relacional"),
  encaja: A("encaja"),
  documental: A("documental"),
  distinta: A("distinta"),
  tu: A("tu"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cambio de fondo + mascota cambia de lado)
const CUTS = [T.cada - 0.1, T.arriba - 0.1, T.segunda - 0.1, T.tercera - 0.1, T.ojo - 0.1, T.estas - 0.1, T.quinta - 0.1, T.relacional - 0.1, T.sigueme - 0.45];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondo: sala de datos que cambia de color por bloque ----------
const BGS: [string, string, string][] = [
  ["#8a1a22", "#4e0e16", "#22060c"], // gancho: rojo DB-Engines
  ["#1d3f73", "#11264a", "#08132a"], // método: azul noche
  ["#a3262a", "#5c1218", "#260709"], // Oracle
  ["#1e6a86", "#0f4058", "#06202e"], // MySQL
  ["#5a5e6e", "#33364a", "#181a28"], // SQL Server
  ["#2f5f9e", "#1a3a6c", "#0b1c3a"], // PostgreSQL
  ["#1f6e45", "#11442a", "#062214"], // tablas (Excel)
  ["#2c8a4e", "#145232", "#06261a"], // MongoDB
  ["#4a2a7a", "#2a1650", "#140a2a"], // comparación
  ["#1f6e45", "#11442a", "#062214"], // sígueme
];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const Room: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1], 0.35);
  const grad = (c: [string, string, string]) => `radial-gradient(ellipse at 50% 30%, ${c[0]} 0%, ${c[1]} 45%, ${c[2]} 100%)`;
  const ink = "rgba(255,255,255,0.2)";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: grad(BGS[prev]) }} />
      <AbsoluteFill style={{ background: grad(BGS[b]), opacity: p }} />
      {/* racks de servidores muy desenfocados con LEDs */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: -40 + i * 300 + Math.sin(t * 0.3 + i) * 20, top: 120, width: 200, height: 1700, filter: "blur(14px)", opacity: 0.35, background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0.25))", borderRadius: 10 }}>
          {Array.from({ length: 22 }).map((_, k) => (
            <div key={k} style={{ position: "absolute", left: 30 + (k % 3) * 50, top: 40 + k * 74, width: 14, height: 14, borderRadius: 7, background: rnd(i * 30 + k) > 0.5 ? "#4cff9a" : "#5ad1ff", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * (2 + rnd(k + i)) + k)) }} />
          ))}
        </div>
      ))}
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 220, top: 150 + Math.cos(t * 0.4) * 160, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(140,230,255,0.15) 0%, transparent 60%)" }} />
      <div style={{ position: "absolute", left: Math.cos(t * 0.3) * 140, top: 1050, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.18) 0%, transparent 62%)" }} />
      {/* tablas, cilindros y llaves { } flotando desenfocados */}
      {Array.from({ length: 13 }).map((_, i) => {
        const kind = i % 3;
        const s = 70 + rnd(i) * 110;
        const blur = 3 + rnd(i + 7) * 9;
        const x = rnd(i + 20) * 1180 - 60 + Math.sin(t * 0.35 + i) * 40;
        const y = ((rnd(i + 40) * 2200 - t * (18 + 14 * (i % 4))) % 2200 + 2200) % 2200 - 150;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, filter: `blur(${blur}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 12}deg)` }}>
            {kind === 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", width: s * 1.3, border: `4px solid ${ink}` }}>
                {Array.from({ length: 9 }).map((__, k) => (
                  <div key={k} style={{ height: s * 0.3, border: `2px solid ${ink}`, background: k < 3 ? ink : "transparent" }} />
                ))}
              </div>
            ) : kind === 1 ? (
              <svg width={s} height={s * 1.2} viewBox="0 0 100 120">
                <ellipse cx="50" cy="18" rx="44" ry="14" fill="none" stroke={ink} strokeWidth="6" />
                <path d="M6 18 V100 A44 14 0 0 0 94 100 V18 M6 46 A44 14 0 0 0 94 46 M6 74 A44 14 0 0 0 94 74" fill="none" stroke={ink} strokeWidth="6" />
              </svg>
            ) : (
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: s, color: ink }}>{"{ }"}</div>
            )}
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- ventana de navegador ----------
const Browser: React.FC<{ w: number; url: string; children: React.ReactNode; ch: number; urlTyped?: number }> = ({ w, url, children, ch, urlTyped }) => {
  const { t } = useT();
  const shown = urlTyped === undefined ? url : url.slice(0, Math.max(0, Math.min(url.length, Math.floor((t - urlTyped) * 26))));
  return (
    <div style={{ width: w, borderRadius: 18, overflow: "hidden", background: "#dee1e6", boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 2px rgba(255,255,255,0.08)" }}>
      <div style={{ height: 64, display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
        ))}
        <div style={{ flex: 1, marginLeft: 10, height: 42, borderRadius: 21, background: "#fff", display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
          <svg width="18" height="22" viewBox="0 0 18 22">
            <rect x="2" y="9" width="14" height="12" rx="2" fill="#5f6368" />
            <path d="M5 9 V6 a4 4 0 0 1 8 0 V9" stroke="#5f6368" strokeWidth="2.4" fill="none" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#202124", whiteSpace: "nowrap" }}>{shown}</div>
        </div>
      </div>
      <div style={{ position: "relative", width: w, height: ch, overflow: "hidden", background: "#fff" }}>{children}</div>
    </div>
  );
};

// aparece con muelle y sale con zoom
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; rot?: number; children: React.ReactNode; from?: "L" | "R" | "B" | "Z" }> = ({ at, until = 999, x, y, rot = 0, children, from = "Z" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.05) return null;
  const p = sp(at, 200, 16);
  const out = ease(t, until - 0.2, 0.22, Easing.in(Easing.cubic));
  const dx = from === "L" ? -900 : from === "R" ? 900 : 0;
  const dy = from === "B" ? 900 : 0;
  const s = from === "Z" ? 0.6 + 0.4 * p : 1;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p) - out * 60}px) scale(${s * (1 - out * 0.25)}) rotate(${rot + Math.sin(t * 1.3 + x) * 0.6}deg)`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: "50% 50%" }}>
      {children}
    </Abs>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: T.quedate - 0.2, side: "R" }, // entra con el gancho ya en pantalla (regla 1)
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: CUTS[4], side: "L" },
  { at: CUTS[5], side: "R" },
  { at: CUTS[6], side: "L" },
  { at: CUTS[7], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "R");
// x de la zona de detalle (lado contrario a la mascota)
const detX = (t: number, w: number) => (sideAt(t) === "L" ? 1080 - 40 - w : 40);

const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.cada, g: "explain" },
  { at: T.n442, g: "cheer" },
  { at: T.google, g: "point" },
  { at: T.oracle, g: "point" },
  { at: T.bancos, g: "explain" },
  { at: T.mysql, g: "point" },
  { at: T.wordpress, g: "explain" },
  { at: T.sqlserver, g: "point" },
  { at: T.ojo, g: "shrug" },
  { at: T.sube, g: "cheer" },
  { at: T.estas, g: "explain" },
  { at: T.numero, g: "point" },
  { at: T.quinta, g: "shrug" },
  { at: T.mongo, g: "cheer" },
  { at: T.documento, g: "explain" },
  { at: T.relacional, g: "point" },
  { at: T.documental, g: "explain" },
  { at: T.tu, g: "shrug" },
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
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    if (idx < 0) return;
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST[gestAt(t)](t) });
  });
  const cur = SIDES[Math.max(0, idx)];
  const next = SIDES[idx + 1];
  const pin = idx < 0 ? 0 : sp(cur.at + 0.12, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1590 + Math.sin(t * 3.1) * 7;
  const hops = [T.n442, T.oracle, T.sube, T.mongo];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  if (t > T.sigueme - 0.2) return null;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 140, top: base - 34, width: 280, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};

// ---------- piezas ----------
const MX = 60;
const MY = 250;
const MW = 960;

// captura real: filas 1–5 de DB-Engines (1100×362) con fila resaltada y columna de modelo borrosa hasta el final
const ROWS = [
  [12, 72],
  [72, 132],
  [132, 245],
  [245, 302],
  [302, 362],
];
const Top5: React.FC<{ w: number; hl?: number; reveal?: number; dim?: boolean }> = ({ w, hl = -1, reveal = 0, dim }) => {
  const { t } = useT();
  const sc = w / 1100;
  const h = 362 * sc;
  return (
    <div style={{ position: "relative", width: w, height: h, background: "#fff", overflow: "hidden" }}>
      <Img src={img("dbe_top5_blur.png")} style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} />
      <Img src={img("dbe_top5.png")} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: reveal }} />
      {ROWS.map(([a, b], i) =>
        i === hl ? (
          <div key={i} style={{ position: "absolute", left: 0, top: a * sc, width: w, height: (b - a) * sc, background: `rgba(255,200,40,${0.28 + Math.sin(t * 6) * 0.06})`, boxShadow: "inset 0 0 0 4px rgba(240,160,0,0.9)" }} />
        ) : dim && hl >= 0 ? (
          <div key={i} style={{ position: "absolute", left: 0, top: a * sc, width: w, height: (b - a) * sc, background: "rgba(255,255,255,0.55)" }} />
        ) : null,
      )}
    </div>
  );
};

// tarjeta blanca de logo con puesto
const LogoCard: React.FC<{ logo: string; rank: number; name: string; lw: number; score: string }> = ({ logo, rank, name, lw, score }) => (
  <div style={{ width: 600, background: "#fff", borderRadius: 26, padding: "26px 34px", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#1b1f2a", letterSpacing: -4, width: 120 }}>{rank}</div>
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
      <Img src={img(logo)} style={{ width: lw, display: "block" }} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#5f6368" }}>
        {name} · <span style={{ fontFamily: MONO, color: "#1b1f2a" }}>{score}</span>
      </div>
    </div>
  </div>
);

// foto real en marco tipo polaroid
const Photo: React.FC<{ src: string; w: number; h: number; label: string; fy?: number }> = ({ src, w, h, label, fy = 50 }) => {
  const { t } = useT();
  return (
    <div style={{ width: w, background: "#fff", padding: 12, paddingBottom: 0, borderRadius: 8, boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
      <div style={{ width: w, height: h, overflow: "hidden", position: "relative" }}>
        <Img src={img(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${fy}%`, transform: `scale(${1.05 + Math.sin(t * 0.6) * 0.03})` }} />
      </div>
      <div style={{ height: 62, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#222" }}>{label}</div>
    </div>
  );
};

// ---------- escenas ----------
// 1. Gancho: la web real con las 5 primeras; la columna "modelo" borrosa; cinco logos con interrogante
const LOGOS5 = ["oracle-original.svg", "mysql-original.svg", "microsoftsqlserver-original.svg", "postgresql-original.svg", "mongodb-original.svg"];
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const until = CUTS[0];
  const z = 1 + ease(t, 0, 4, Easing.inOut(Easing.cubic)) * 0.9;
  const ch = 520;
  // dbe_full: 2200×2600; zoom hacia las filas 1–5 (y≈1150–1550)
  const sc = (MW / 2200) * z;
  const fy = 0 + ease(t, 0, 4, Easing.inOut(Easing.cubic)) * 1;
  const ty = -(1100 * sc - 80) * fy;
  return (
    <>
      <Pop at={0} until={until} x={MX} y={MY} rot={-1.2}>
        <Browser w={MW} url="db-engines.com/en/ranking" ch={ch}>
          <Img src={img("dbe_full_blur.png")} style={{ position: "absolute", left: -(2200 * sc - MW) * 0.62 * fy, top: ty, width: 2200 * sc }} />
        </Browser>
      </Pop>
      {LOGOS5.map((l, i) => {
        const at = T.cinco + 0.05 + i * 0.12;
        const p = sp(at, 220, 12);
        if (t < at || t > until + 0.05) return null;
        const out = ease(t, until - 0.2, 0.22);
        const q = sp(T.diferente + 0.1 + i * 0.05, 260, 10);
        return (
          <Abs key={l} style={{ left: 50 + i * 200, top: 930 + Math.sin(t * 2 + i) * 6, transform: `scale(${p * (1 - out * 0.3)}) rotate(${(i - 2) * 3}deg)`, opacity: 1 - out }}>
            <div style={{ width: 180, height: 180, borderRadius: 30, background: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Img src={img(l)} style={{ width: 120, height: 120 }} />
            </div>
            <div style={{ position: "absolute", left: 120, top: -34, width: 76, height: 76, borderRadius: 38, background: "#ffcc33", border: "5px solid #1b1f2a", transform: `scale(${q})`, fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#1b1f2a", display: "flex", alignItems: "center", justifyContent: "center" }}>?</div>
          </Abs>
        );
      })}
    </>
  );
};

// 2. Cómo se hace el ranking: web + contador 442 + fuentes
const Count: React.FC = () => {
  const { t } = useT();
  const n = Math.round(442 * ease(t, T.n442 - 0.2, 1.0));
  return (
    <div style={{ background: "#fff", borderRadius: 24, padding: "18px 36px", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", display: "flex", alignItems: "baseline", gap: 18 }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#c8161d", letterSpacing: -5, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#1b1f2a" }}>bases de datos</div>
    </div>
  );
};
const GoogleCard: React.FC = () => {
  const { t } = useT();
  const q = "postgresql vs mysql";
  const shown = q.slice(0, Math.max(0, Math.floor((t - T.google) * 24)));
  return (
    <div style={{ width: 600, background: "#fff", borderRadius: 22, padding: "26px 30px", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
      <Img src={img("google-original.svg")} style={{ width: 64, height: 64 }} />
      <div style={{ marginTop: 14, height: 70, borderRadius: 35, border: "2px solid #dfe1e5", display: "flex", alignItems: "center", padding: "0 26px", fontFamily: SANS, fontSize: 32, color: "#202124", boxShadow: "0 2px 8px rgba(32,33,36,0.18)" }}>
        {shown}
        <span style={{ width: 3, height: 36, background: "#1a73e8", marginLeft: 3, opacity: Math.floor(t * 3) % 2 }} />
      </div>
    </div>
  );
};
const JobCard: React.FC = () => (
  <div style={{ width: 600, background: "#fff", borderRadius: 22, padding: "24px 30px", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", display: "flex", gap: 22, alignItems: "center" }}>
    <Img src={img("linkedin-original.svg")} style={{ width: 84, height: 84 }} />
    <div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#191919" }}>Backend Developer</div>
      <div style={{ fontFamily: SANS, fontSize: 27, color: "#666", marginTop: 6 }}>Madrid · SQL, PostgreSQL</div>
      <div style={{ marginTop: 12, display: "inline-block", background: "#0a66c2", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 26, borderRadius: 24, padding: "6px 22px" }}>Solicitar</div>
    </div>
  </div>
);
const SOCard: React.FC = () => (
  <div style={{ width: 600, background: "#fff", borderRadius: 22, padding: "24px 30px", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", display: "flex", gap: 22 }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 90 }}>
      <Img src={img("stackoverflow-original.svg")} style={{ width: 70, height: 70 }} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#232629" }}>1.2k</div>
      <div style={{ fontFamily: SANS, fontSize: 20, color: "#6a737c" }}>votos</div>
    </div>
    <div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: "#0074cc", lineHeight: 1.2 }}>How do I JOIN two tables in MySQL?</div>
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        {["mysql", "sql", "join"].map((tag) => (
          <div key={tag} style={{ background: "#e1ecf4", color: "#39739d", fontFamily: SANS, fontSize: 22, borderRadius: 6, padding: "4px 12px" }}>{tag}</div>
        ))}
      </div>
    </div>
  </div>
);
const Method: React.FC = () => {
  const { t } = useT();
  const from = CUTS[0];
  const until = CUTS[1];
  const scroll = ease(t, from + 0.3, 3.5, Easing.inOut(Easing.cubic));
  const sc = MW / 2200;
  return (
    <>
      <Pop at={from} until={until} x={MX} y={MY} rot={1} from="B">
        <Browser w={MW} url="db-engines.com/en/ranking" ch={480} urlTyped={from + 0.05}>
          <Img src={img("dbe_full_blur.png")} style={{ position: "absolute", left: 0, top: -scroll * 300, width: MW, height: 2600 * sc }} />
        </Browser>
      </Pop>
      <Pop at={T.n442 - 0.15} until={T.google - 0.25} x={t < T.n442 ? 300 : detX(T.n442, 640)} y={880} rot={-2} from="Z">
        <Count />
      </Pop>
      <Pop at={T.google - 0.1} until={T.ofertas - 0.15} x={detX(T.google, 600)} y={860} rot={2} from="R">
        <GoogleCard />
      </Pop>
      <Pop at={T.ofertas - 0.05} until={T.stack - 0.2} x={detX(T.ofertas, 600)} y={860} rot={-2} from="L">
        <JobCard />
      </Pop>
      <Pop at={T.stack - 0.1} until={until} x={detX(T.stack, 600)} y={860} rot={1.5} from="B">
        <SOCard />
      </Pop>
    </>
  );
};

// 3–6. Puestos 1–4: captura real con la fila resaltada arriba + logo y detalle abajo
const RankWin: React.FC<{ from: number; until: number; hl: number }> = ({ from, until, hl }) => (
  <Pop at={from} until={until} x={MX} y={MY} rot={hl % 2 ? 1 : -1} from={hl % 2 ? "R" : "L"}>
    <Browser w={MW} url="db-engines.com/en/ranking" ch={316}>
      <Top5 w={MW} hl={hl} dim />
    </Browser>
  </Pop>
);
const Oracle: React.FC = () => {
  const from = CUTS[1];
  const until = CUTS[2];
  return (
    <>
      <RankWin from={from} until={until} hl={0} />
      <Pop at={T.oracle - 0.1} until={T.bancos - 0.15} x={240} y={700} rot={-2} from="Z">
        <LogoCard logo="oracle-original.svg" rank={1} name="Oracle" lw={330} score="1096" />
      </Pop>
      <Pop at={T.bancos - 0.1} until={until} x={40} y={690} rot={-3} from="B">
        <Photo src="banco.jpg" w={440} h={270} label="Bancos" />
      </Pop>
      <Pop at={T.aerolineas - 0.1} until={until} x={540} y={720} rot={3} from="R">
        <BoardingPass />
      </Pop>
      <Pop at={T.hospitales - 0.1} until={until} x={300} y={1120} rot={-2} from="B">
        <Photo src="hospital.jpg" w={400} h={190} label="Hospitales" fy={60} />
      </Pop>
    </>
  );
};
// tarjeta de embarque nativa (aerolíneas)
const BoardingPass: React.FC = () => (
  <div style={{ width: 460, borderRadius: 20, overflow: "hidden", background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
    <div style={{ background: "#c8102e", padding: "14px 24px", fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", display: "flex", justifyContent: "space-between" }}>
      <span>Tarjeta de embarque</span>
      <span>IB 3170</span>
    </div>
    <div style={{ padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#1b1f2a" }}>MAD</div>
      <svg width="70" height="40" viewBox="0 0 70 40"><path d="M4 22 L60 22 M44 8 L62 22 L44 36" stroke="#888" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#1b1f2a" }}>JFK</div>
    </div>
    <div style={{ padding: "0 24px 18px", display: "flex", gap: 3 }}>
      {Array.from({ length: 46 }).map((_, i) => (
        <div key={i} style={{ width: rnd(i) > 0.5 ? 6 : 3, height: 50, background: "#1b1f2a" }} />
      ))}
    </div>
  </div>
);

const MySQL: React.FC = () => {
  const { t } = useT();
  const from = CUTS[2];
  const until = CUTS[3];
  return (
    <>
      <RankWin from={from} until={until} hl={1} />
      <Pop at={T.mysql - 0.1} until={T.wordpress - 0.2} x={240} y={700} rot={2} from="Z">
        <LogoCard logo="mysql-original-wordmark.svg" rank={2} name="MySQL" lw={230} score="823" />
      </Pop>
      <Pop at={T.wordpress - 0.1} until={until} x={detX(T.wordpress, 620)} y={680} rot={-2} from="R">
        <div style={{ width: 620, borderRadius: 18, overflow: "hidden", background: "#f0f0f1", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ height: 70, background: "#1d2327", display: "flex", alignItems: "center", gap: 18, padding: "0 22px" }}>
            <Img src={img("wordpress-original.svg")} style={{ width: 46, height: 46, filter: "brightness(0) invert(1)" }} />
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#f0f0f1" }}>Escritorio</div>
          </div>
          <div style={{ display: "flex" }}>
            <div style={{ width: 150, background: "#2c3338", padding: "14px 0" }}>
              {["Entradas", "Medios", "Páginas", "Plugins"].map((m, i) => (
                <div key={m} style={{ fontFamily: SANS, fontSize: 21, color: i === 0 ? "#72aee6" : "#f0f0f1", padding: "10px 16px" }}>{m}</div>
              ))}
            </div>
            <div style={{ flex: 1, padding: 18 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#1d2327" }}>Entradas</div>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ height: 30, marginTop: 14, background: "#fff", borderRadius: 4, width: `${70 + rnd(i + 3) * 30}%`, opacity: clamp01((t - T.wordpress - 0.3 - i * 0.12) * 5) }} />
              ))}
            </div>
          </div>
        </div>
      </Pop>
      <Pop at={T.internet - 0.05} until={until} x={detX(T.wordpress, 620) + 330} y={1010} rot={4} from="Z">
        <div style={{ background: "#fff", borderRadius: 20, padding: "14px 24px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", gap: 14 }}>
          <svg width="56" height="56" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" stroke="#2271b1" strokeWidth="4" />
            <ellipse cx="28" cy="28" rx="11" ry="24" fill="none" stroke="#2271b1" strokeWidth="4" />
            <path d="M4 28 H52 M8 16 H48 M8 40 H48" stroke="#2271b1" strokeWidth="3" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#1d2327" }}>Internet</div>
        </div>
      </Pop>
    </>
  );
};

const MsLogo: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: s * 0.06, width: s, height: s }}>
    {["#f25022", "#7fba00", "#00a4ef", "#ffb900"].map((c) => (
      <div key={c} style={{ background: c }} />
    ))}
  </div>
);
const SQLServer: React.FC = () => {
  const from = CUTS[3];
  const until = CUTS[4];
  return (
    <>
      <RankWin from={from} until={until} hl={2} />
      <Pop at={T.sqlserver - 0.15} until={until} x={detX(T.sqlserver, 600)} y={700} rot={-2} from="Z">
        <LogoCard logo="microsoftsqlserver-plain-wordmark.svg" rank={3} name="SQL Server" lw={170} score="694" />
      </Pop>
      <Pop at={T.microsoft - 0.1} until={until} x={detX(T.sqlserver, 600) + 150} y={1000} rot={3} from="B">
        <div style={{ background: "#fff", borderRadius: 20, padding: "18px 28px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", gap: 20 }}>
          <MsLogo s={70} />
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: "#737373" }}>Microsoft</div>
        </div>
      </Pop>
    </>
  );
};

// cambio en un año (nov 2025 → nov 2026), datos de DB-Engines
const DELTAS = [
  { n: "Oracle", d: -143.6 },
  { n: "MySQL", d: -42.6 },
  { n: "SQL Server", d: -25.3 },
  { n: "PostgreSQL", d: 38.3 },
];
const Deltas: React.FC = () => {
  const { t } = useT();
  const g = ease(t, T.sube - 0.3, 0.8);
  return (
    <div style={{ width: 600, background: "#fff", borderRadius: 24, padding: "22px 28px", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#5f6368", marginBottom: 12 }}>Puntos en un año</div>
      {DELTAS.map((r, i) => {
        const pg = r.d > 0;
        const w = (Math.abs(r.d) / 143.6) * 200 * g;
        return (
          <div key={r.n} style={{ display: "flex", alignItems: "center", height: 58 }}>
            <div style={{ width: 170, fontFamily: SANS, fontWeight: 700, fontSize: 25, color: pg ? "#1b1f2a" : "#777" }}>{r.n}</div>
            <div style={{ position: "relative", width: 400, height: 40 }}>
              <div style={{ position: "absolute", left: 200, top: -8, width: 3, height: 56, background: "#ccc" }} />
              <div style={{ position: "absolute", top: 4, height: 32, borderRadius: 6, left: pg ? 203 : 200 - w, width: w, background: pg ? "#1aa64a" : "#d93025" }} />
              <div style={{ position: "absolute", top: 2, left: pg ? 210 + w : Math.max(0, 196 - w - 110), width: 110, textAlign: pg ? "left" : "right", fontFamily: MONO, fontWeight: 800, fontSize: 26, color: pg ? "#1aa64a" : "#d93025", opacity: g }}>
                {pg ? "+" : ""}
                {Math.round(r.d)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
const Postgres: React.FC = () => {
  const from = CUTS[4];
  const until = CUTS[5];
  return (
    <>
      <RankWin from={from} until={until} hl={3} />
      <Pop at={T.postgres - 0.15} until={T.sube - 0.6} x={240} y={700} rot={2} from="Z">
        <LogoCard logo="postgresql-original-wordmark.svg" rank={4} name="PostgreSQL" lw={150} score="690" />
      </Pop>
      <Pop at={T.sube - 0.5} until={until} x={detX(T.sube, 600)} y={660} rot={-1.5} from="R">
        <Deltas />
      </Pop>
    </>
  );
};

// 7. tablas relacionales: hoja de cálculo con clientes y pedidos unidos por un número
const Cell: React.FC<{ w: number; head?: boolean; hl?: boolean; children: React.ReactNode }> = ({ w, head, hl, children }) => (
  <div style={{ width: w, height: 56, borderRight: "2px solid #d0d7de", borderBottom: "2px solid #d0d7de", background: hl ? "#ffe58a" : head ? "#e8f3ec" : "#fff", fontFamily: head ? SANS : MONO, fontWeight: head ? 800 : 600, fontSize: 26, color: head ? "#1e6b41" : "#1b1f2a", display: "flex", alignItems: "center", padding: "0 14px", boxSizing: "border-box", whiteSpace: "nowrap" }}>{children}</div>
);
const Sheet: React.FC<{ title: string; cols: [string, number][]; rows: string[][]; at: number; hlCol?: number; hlRow?: number; colHl?: boolean; rowHl?: boolean }> = ({ title, cols, rows, at, hlCol = -1, hlRow = -1, colHl, rowHl }) => {
  const { t } = useT();
  return (
    <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
      <div style={{ height: 56, background: "#107c41", display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
        <div style={{ width: 30, height: 30, borderRadius: 5, background: "#fff", color: "#107c41", fontFamily: SANS, fontWeight: 900, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>X</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#fff" }}>{title}</div>
      </div>
      <div style={{ display: "flex" }}>
        {cols.map(([c, w], k) => (
          <Cell key={c} w={w} head hl={colHl && k === hlCol}>{c}</Cell>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", opacity: clamp01((t - at - 0.15 - i * 0.12) * 5), transform: `translateY(${(1 - clamp01((t - at - 0.15 - i * 0.12) * 5)) * 16}px)` }}>
          {r.map((v, k) => (
            <Cell key={k} w={cols[k][1]} hl={(k === hlCol && colHl) || (rowHl && i === hlRow)}>{v}</Cell>
          ))}
        </div>
      ))}
    </div>
  );
};
const Tables: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS[5];
  const until = CUTS[6];
  const link = ease(t, T.numero - 0.1, 0.5);
  const rowOn = t >= T.filas - 0.05 && t < T.columnas - 0.05;
  const colOn = t >= T.columnas - 0.05 && t < T.clientes - 0.1;
  const idOn = t >= T.numero - 0.1;
  return (
    <>
      {/* las cuatro relacionales en fila */}
      {LOGOS5.slice(0, 4).map((l, i) => {
        const at = from + 0.05 + i * 0.1;
        const p = sp(at, 220, 12);
        if (t < at || t > until + 0.05) return null;
        const out = ease(t, until - 0.2, 0.22);
        return (
          <Abs key={l} style={{ left: 150 + i * 200, top: 250, transform: `scale(${p * (1 - out * 0.3)})`, opacity: 1 - out }}>
            <div style={{ width: 150, height: 150, borderRadius: 26, background: "#fff", boxShadow: "0 16px 40px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Img src={img(l)} style={{ width: 100, height: 100 }} />
            </div>
          </Abs>
        );
      })}
      <Pop at={T.tablas - 0.1} until={until} x={MX + 20} y={450} rot={-1} from="B">
        <Sheet
          title="clientes"
          at={T.tablas}
          cols={[["id", 100], ["nombre", 280], ["ciudad", 260], ["email", 280]]}
          rows={[["1", "Lucía", "Madrid", "lucia@…"], ["2", "Omar", "Sevilla", "omar@…"], ["3", "Carla", "Bilbao", "carla@…"]]}
          hlCol={0}
          colHl={colOn || idOn}
          hlRow={1}
          rowHl={rowOn}
        />
      </Pop>
      <Pop at={T.pedidos - 0.1} until={until} x={detX(T.pedidos, 680) + 10} y={820} rot={1.5} from="R">
        <Sheet
          title="pedidos"
          at={T.pedidos}
          cols={[["id", 100], ["cliente_id", 200], ["producto", 230], ["€", 140]]}
          rows={[["101", "1", "Teclado", "49"], ["102", "3", "Monitor", "199"], ["103", "1", "Ratón", "19"]]}
          hlCol={1}
          colHl={idOn}
        />
      </Pop>
      {/* el número que las une */}
      {link > 0 && t < until + 0.2 ? (
        <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, opacity: 1 - ease(t, until - 0.2, 0.2) }}>
          <path
            d={sideAt(T.pedidos) === "L" ? "M 130 560 C 60 760, 300 900, 520 965" : "M 130 560 C 40 760, 120 900, 170 965"}
            stroke="#ffcc33"
            strokeWidth="9"
            fill="none"
            strokeDasharray="1400"
            strokeDashoffset={1400 * (1 - link)}
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </>
  );
};

// 8. ¿Y la quinta? MongoDB y el documento
const JsonDoc: React.FC = () => {
  const { t } = useT();
  const L: [number, string, string][] = [
    [0, "{", "#d4d4d4"],
    [1, '_id: ObjectId("6731…")', "#9cdcfe"],
    [1, 'nombre: "Lucía"', "#ce9178"],
    [1, 'ciudad: "Madrid"', "#ce9178"],
    [1, "pedidos: [", "#9cdcfe"],
    [2, '{ producto: "Teclado", precio: 49 }', "#b5cea8"],
    [2, '{ producto: "Ratón", precio: 19 }', "#b5cea8"],
    [1, "]", "#9cdcfe"],
    [0, "}", "#d4d4d4"],
  ];
  const t0 = T.documento - 0.1;
  const pedidosAt = T.pedidos2 - 0.1;
  return (
    <div style={{ width: 760, borderRadius: 18, overflow: "hidden", background: "#001e2b", boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 2px rgba(0,237,100,0.25)" }}>
      <div style={{ height: 60, background: "#023430", display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}>
        <Img src={img("mongodb-original.svg")} style={{ width: 36, height: 36 }} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#e3fcf7" }}>tienda.clientes</div>
        <div style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 22, color: "#00ed64" }}>1 documento</div>
      </div>
      <div style={{ padding: "20px 26px" }}>
        {L.map(([ind, s, c], i) => {
          const at = i >= 4 && i <= 7 ? pedidosAt + (i - 4) * 0.1 : t0 + i * 0.08;
          const v = clamp01((t - at) * 6);
          return (
            <div key={i} style={{ fontFamily: MONO, fontWeight: 600, fontSize: 29, lineHeight: 1.55, color: c, paddingLeft: ind * 34, opacity: v, transform: `translateX(${(1 - v) * 20}px)`, whiteSpace: "nowrap" }}>{s}</div>
          );
        })}
      </div>
    </div>
  );
};
const Mongo: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS[6];
  const until = CUTS[7];
  const rev = ease(t, T.mongo, 0.5);
  const big = sp(T.mongo - 0.05, 240, 11);
  return (
    <>
      <Pop at={from} until={T.documento - 0.3} x={MX} y={MY} rot={-1} from="Z">
        <Browser w={MW} url="db-engines.com/en/ranking" ch={316}>
          <Top5 w={MW} hl={4} reveal={rev} dim />
        </Browser>
      </Pop>
      {/* ¿? antes del nombre */}
      {t >= from && t < T.mongo + 0.1 ? (
        <Abs style={{ left: 440, top: 640, transform: `scale(${sp(from + 0.1, 260, 10) * (1 - ease(t, T.mongo - 0.1, 0.2))})` }}>
          <div style={{ width: 200, height: 200, borderRadius: 100, background: "#ffcc33", border: "8px solid #1b1f2a", fontFamily: SANS, fontWeight: 900, fontSize: 140, color: "#1b1f2a", display: "flex", alignItems: "center", justifyContent: "center" }}>?</div>
        </Abs>
      ) : null}
      {t >= T.mongo - 0.05 && t < T.documento + 0.1 ? (
        <Abs style={{ left: 190, top: 660, transform: `scale(${0.4 + 0.6 * big}) rotate(${(1 - big) * -8}deg)`, opacity: 1 - ease(t, T.documento - 0.3, 0.3) }}>
          <div style={{ width: 700, background: "#fff", borderRadius: 30, padding: "30px 40px", boxShadow: "0 30px 90px rgba(0,237,100,0.35), 0 30px 80px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#1b1f2a", width: 90 }}>5</div>
            <Img src={img("mongodb-original-wordmark.svg")} style={{ width: 300 }} />
            <div style={{ marginLeft: "auto", background: "#00684a", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 28, borderRadius: 14, padding: "8px 16px" }}>Document</div>
          </div>
        </Abs>
      ) : null}
      {/* no hay tablas: tabla tachada */}
      <Pop at={T.notablas - 0.15} until={T.documento - 0.2} x={detX(T.notablas, 300)} y={1090} rot={-4} from="Z">
        <div style={{ position: "relative", width: 300, height: 200 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", width: 300, background: "#fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
            {Array.from({ length: 12 }).map((_, k) => (
              <div key={k} style={{ height: 50, border: "2px solid #d0d7de", background: k < 3 ? "#e8f3ec" : "#fff" }} />
            ))}
          </div>
          <svg width="340" height="240" viewBox="0 0 340 240" style={{ position: "absolute", left: -20, top: -20 }}>
            <path d="M20 20 L320 220 M320 20 L20 220" stroke="#e8232f" strokeWidth="16" strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - ease(t, T.notablas + 0.1, 0.3))} />
          </svg>
        </div>
      </Pop>
      <Pop at={T.documento - 0.2} until={until} x={MX + 100} y={MY + 40} rot={1} from="B">
        <JsonDoc />
      </Pop>
      {/* como una ficha */}
      <Pop at={T.ficha - 0.1} until={until} x={detX(T.ficha, 420)} y={930} rot={-3} from="R">
        <div style={{ width: 420, background: "#fff8e1", borderRadius: 14, padding: "20px 26px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", borderTop: "14px solid #00684a" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#1b1f2a" }}>Lucía</div>
          <div style={{ fontFamily: SANS, fontSize: 26, color: "#555", marginTop: 4 }}>Madrid</div>
          <div style={{ marginTop: 12, borderTop: "2px dashed #c9b98a", paddingTop: 10, fontFamily: MONO, fontSize: 24, color: "#333", lineHeight: 1.5 }}>
            Teclado · 49 €<br />Ratón · 19 €
          </div>
        </div>
      </Pop>
    </>
  );
};

// 9. Relacional vs Documental
const Compare: React.FC = () => {
  const { t } = useT();
  const from = CUTS[7];
  const until = CUTS[8];
  const R = sideAt(from) === "R"; // mascota a la derecha: los paneles en vertical arriba
  void R;
  return (
    <>
      <Pop at={from} until={until} x={60} y={250} rot={-1.5} from="L">
        <div style={{ width: 720, background: "#fff", borderRadius: 24, padding: 24, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#1b4f9c", marginBottom: 14 }}>Relacional</div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ display: "flex" }}>
              {[150, 210, 180, 132].map((w, k) => (
                <div key={k} style={{ width: w, height: 48, border: "2px solid #c9d3e3", background: i === 0 ? "#dce7f7" : "#fff", boxSizing: "border-box", opacity: clamp01((t - from - 0.2 - i * 0.08) * 6) }} />
              ))}
            </div>
          ))}
          <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#333", opacity: clamp01((t - T.encaja + 0.2) * 4) }}>
            <svg width="40" height="40" viewBox="0 0 24 24"><path d="M4 12 L10 18 L20 6" stroke="#1aa64a" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Todo encaja
          </div>
        </div>
      </Pop>
      <Pop at={T.documental - 0.15} until={until} x={60} y={820} rot={1.5} from="R">
        <div style={{ width: 720, background: "#001e2b", borderRadius: 24, padding: 24, boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 0 2px rgba(0,237,100,0.3)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#00ed64", marginBottom: 14 }}>Documental</div>
          <div style={{ position: "relative", height: 350, transform: "scale(1.15)", transformOrigin: "0 0" }}>
            {[
              [0, 0, 250, 150],
              [270, 10, 280, 100],
              [20, 170, 200, 150],
              [250, 130, 300, 190],
            ].map(([x, y, w, h], i) => {
              const at = T.documental + 0.3 + i * 0.25;
              const v = clamp01((t - at) * 5);
              return (
                <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(t * 2 + i) * 6, width: w, height: h, borderRadius: 14, background: "#fff8e1", borderTop: "10px solid #00684a", opacity: v, transform: `scale(${0.7 + 0.3 * v}) rotate(${(i % 2 ? 2 : -2) + Math.sin(t + i) * 1.5}deg)`, padding: 14, boxSizing: "border-box" }}>
                  {Array.from({ length: 1 + (i % 3) + (i === 3 ? 2 : 0) }).map((__, k) => (
                    <div key={k} style={{ height: 14, marginTop: 10, borderRadius: 4, background: "#c9b98a", width: `${50 + rnd(i * 5 + k) * 45}%` }} />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- subtítulos estilo TikTok (2–3 palabras, sin cajas) ----------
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const pop = 0.9 + 0.1 * ease(t, c[0].start - 0.08, 0.12);
  const hasM = t >= SIDES[0].at;
  const side = sideAt(t);
  const left = !hasM ? 60 : side === "L" ? 300 : 40;
  const width = !hasM ? 960 : 740;
  return (
    <Abs style={{ top: 1385, left, width, display: "flex", justifyContent: "center", gap: 16, transform: `scale(${pop})` }}>
      {c.map((w, k) => {
        const now = t >= w.start - 0.03 && t < w.end + 0.05;
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, letterSpacing: -1, color: now ? K.teal : "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ top: 1790, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1 }}>noticiasde.ia</Abs>
);

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.85) translateX(95px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.3} top={380} />
    </Abs>
  );
};
const OutroMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], ...GEST.wave(t) });
  });
  if (t < T.sigueme - 0.2) return null;
  const p = sp(T.sigueme, 190, 13);
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: -300 + 400 * p, top: 1600 - H }} />;
};

export const Top5DBReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(1, clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.diferente, T.n442, T.oracle, T.sube, T.mongo].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.035, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.45}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#22060c", overflow: "hidden" }}>
      <Room />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <Method />
        <Oracle />
        <MySQL />
        <SQLServer />
        <Postgres />
        <Tables />
        <Mongo />
        <Compare />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <OutroMascot />
      <Captions />
      <Brand />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,10,15,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/top5db.wav")} />}
    </AbsoluteFill>
  );
};
