// Reel "La RAM bajará en 2028" (2026-12-07), voz de Adnan.
// Estilo firewall con CAPTURAS REALES (Tom's Hardware, Notebookcheck, 3DMGame) con la frase marcada en la propia web.
// Zonas: pantalla principal y 250–720 · detalle y 760–1290 · subtítulos ~1330 · mascota lateral.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "../ram-baja-2028.timing.json";
import envJson from "../ram-baja-2028.env.json";
import { Timing, FollowPhone } from "../kit/motion";
import {
  Abs, Captions, CommentBar, Cross, DW, DTOP, GRAIN, MONO, MONT, Poll, RED, GREEN, YEL, SANS, SideMascot, Side,
  Stamp, clamp01, ease, makeAnchor, useDetailX, usePalette, useShow, useSp, useT, G,
} from "../flipper2/engine";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeAnchor(timing.words);
export const DURATION = timing.duration + 0.6;
const r = (f: string) => staticFile(`ramb/${f}`);
const PCB = "#1aa36b";
const AMBER = "#ffb02e";

type M = [number, number, number, number];
const MK: Record<string, M[]> = {
  nbc_price: [[0.589, 0.382, 0.247, 0.101], [0.038, 0.382, 0.941, 0.234]],
  nbc_doble: [[0.03, 0.273, 0.952, 0.167]],
  th_bajan: [[0.231, 0.504, 0.385, 0.094]],
  th_tienda: [[0.137, 0.429, 0.321, 0.137]],
  th_china: [[0.022, 0.274, 0.9, 0.291]],
  th_fabricas: [[0.406, 0.267, 0.314, 0.133]],
  d3_precios: [[0.797, 0.257, 0.035, 0.19], [0.221, 0.533, 0.025, 0.19]],
  d3_pcs: [[0.021, 0.165, 0.943, 0.3]],
};
const SZ: Record<string, [number, number]> = {
  d3_head: [852, 472], d3_pcs: [2250, 348], d3_precios: [2250, 224], mi_head: [1240, 1260], nbc_doble: [1618, 694],
  nbc_head: [1512, 660], nbc_price: [1296, 476], tg_head: [1240, 1120], th_bajan: [2250, 640], th_china: [2250, 438],
  th_fabricas: [2250, 451], th_head: [1240, 1340], th_tienda: [2250, 438],
};

// ---------- tiempos (anclados a la voz real) ----------
const T = {
  cuesta: A("cuesta"),
  seis: A("600"),
  octubre: A("octubre"),
  noventa: A("90"),
  pregunta: A("pregunta"),
  acaba: A("acaba"),
  micron: A("micron"),
  y2028a: A("2028", 0),
  ahora: A("ahora", 0),
  dos: A("dos"),
  segun: A("según"),
  frena: A("frena"),
  y2027: A("2027"),
  y2028b: A("2028", 1),
  bajar: A("bajar"),
  jeff: A("jeff"),
  securities: A("securities"),
  alla: A("allá"),
  giga: A("giga"),
  mitad: A("mitad"),
  justo: A("justo"),
  gente: A("gente"),
  pcs: A("pcs"),
  moviles: A("móviles"),
  nubes: A("nubes"),
  menos: A("menos"),
  y2028c: A("2028", 2),
  encienden: A("encienden"),
  clave: A("clave"),
  ia: A("ia"),
  servidores: A("servidores"),
  deprisa: A("deprisa"),
  ojo: A("ojo"),
  marcas: A("marcas"),
  tienda: A("tienda"),
  meses: A("meses"),
  asi: A("así"),
  doble: A("doble"),
  compras: A("compras"),
  aguantas: A("aguantas"),
  comentarios: A("comentarios"),
  sigueme: A("sígueme"),
};
const POR = T.justo - 0.5; // "¿Y por qué justo ahora?"
const LA_IA = T.ia - 0.15;
const END = timing.duration;
const CUTS = [T.pregunta, T.micron, T.ahora, T.segun, T.jeff, POR, T.gente, T.nubes, T.y2028c - 0.2, T.clave - 0.4, LA_IA, T.ojo, T.asi, T.compras];
const SHAKES = [T.seis, T.y2028a, T.mitad, T.clave, T.doble];

const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: T.micron, side: "R" },
  { at: T.segun, side: "L" },
  { at: T.gente, side: "R" },
  { at: LA_IA, side: "L" },
  { at: T.asi, side: "R" },
  { at: T.compras, side: "L" },
];
const GESTS: { at: number; g: G }[] = [
  { at: 0, g: "wave" },
  { at: T.octubre + 0.3, g: "point" },
  { at: T.pregunta, g: "shrug" },
  { at: T.micron, g: "explain" },
  { at: T.ahora, g: "point" },
  { at: T.segun + 0.4, g: "explain" },
  { at: T.mitad, g: "cheer" },
  { at: POR, g: "shrug" },
  { at: T.gente + 0.3, g: "explain" },
  { at: T.clave, g: "point" },
  { at: T.ia + 0.5, g: "explain" },
  { at: T.ojo, g: "point" },
  { at: T.doble, g: "shrug" },
  { at: T.compras, g: "explain" },
  { at: T.sigueme, g: "wave" },
];
const HOPS = [T.seis, T.y2028a, T.mitad, T.clave, T.doble, T.sigueme];

// ---------- fondo: verde placa base / ámbar, cambia por bloque ----------
const PALS = [
  ["#03140d", "#0a3a26", "#127a4f"],
  ["#1a0f03", "#4a2a06", "#b5700f"],
  ["#0b0f24", "#1d2a63", "#3a55c9"],
  ["#03140d", "#0c4a30", "#1aa36b"],
  ["#22060c", "#56101f", "#b3283f"],
  ["#071a1f", "#0d4752", "#1597a8"],
  ["#1a1203", "#4d3507", "#d18f12"],
];
const Bg: React.FC = () => {
  const { t, frame } = useT();
  const [a, b, c] = usePalette(PALS, CUTS);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${a} 0%, ${b} 60%, ${c} 100%)` }}>
      {/* módulos de RAM borrosos que suben */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = ((i * 197) % 1080) - 120 + Math.sin(t * 0.35 + i) * 40;
        const y = 2000 - (((i * 331) + t * (26 + (i % 4) * 9)) % 2300);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 380, height: 96, borderRadius: 8, border: "5px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.035)", filter: "blur(3px)", transform: `rotate(${(i % 3) * 5 - 5}deg)` }}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <div key={k} style={{ position: "absolute", left: 20 + k * 58, top: 16, width: 42, height: 44, background: "rgba(255,255,255,0.08)", borderRadius: 4 }} />
            ))}
            <div style={{ position: "absolute", left: 10, right: 10, bottom: 6, height: 10, background: "repeating-linear-gradient(90deg, rgba(255,210,80,0.16) 0 6px, transparent 6px 10px)" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 240, top: 260 + Math.cos(t * 0.3) * 160, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,90,0.10) 0%, rgba(255,200,90,0.03) 35%, transparent 65%)", filter: "blur(30px)" }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

type Enter = "spring" | "zoom" | "left" | "right" | "up" | "drop";

// ---------- captura real dentro de una ventana de navegador, con zoom centrado en la marca ----------
const Browser: React.FC<{
  f: string; url: string; from: number; to: number; enter?: Enter;
  x?: number; y?: number; w?: number; h?: number;
  zoom?: { at: number; mark: number; s: number }; scroll?: number; photo?: boolean;
}> = ({ f, url, from, to, enter = "spring", x = 40, y = 250, w = 1000, h = 470, zoom, scroll = 0, photo }) => {
  const s = useShow(from, to, enter);
  const { t } = useT();
  if (!s.vis) return null;
  const bar = 54;
  const ch = h - bar;
  const [iw, ih] = SZ[f] ?? [1, 1];
  const imgH = (w * ih) / iw;
  let z = 1, ox = 0, oy = 0;
  // scroll suave hacia abajo si la captura es más alta que la ventana
  if (scroll && imgH > ch) oy = -Math.min(imgH - ch, scroll * Math.max(0, t - from));
  if (zoom) {
    const m = MK[f][zoom.mark];
    const p = ease(t, zoom.at, 0.55);
    const mx = (m[0] + m[2] / 2) * w;
    const my = (m[1] + m[3] / 2) * imgH;
    z = 1 + (zoom.s - 1) * p;
    const tx = w / 2 - mx * zoom.s;
    const ty = ch / 2 - my * zoom.s;
    ox = ox * (1 - p) + tx * p;
    oy = oy * (1 - p) + ty * p;
  }
  const float = Math.sin(t * 1.3 + from) * 4;
  const mark = zoom ? MK[f][zoom.mark] : null;
  const mp = zoom ? ease(t, zoom.at + 0.45, 0.25) : 0;
  return (
    <Abs style={{ left: x, top: y + float, width: w, opacity: s.op, transform: s.tr, transformOrigin: "50% 50%" }}>
      <div style={{ width: w, borderRadius: 22, overflow: "hidden", border: "3px solid rgba(255,255,255,0.18)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", background: "#fff" }}>
        <div style={{ height: bar, background: "#e9eaee", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
          {["#ff5f57", "#ffbd2e", "#28c840"].map((col) => (
            <div key={col} style={{ width: 15, height: 15, borderRadius: 8, background: col }} />
          ))}
          <div style={{ flex: 1, marginLeft: 14, marginRight: 30, height: 34, borderRadius: 17, background: "#fff", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#555" }}>🔒 {url}</div>
        </div>
        <div style={{ position: "relative", width: w, height: ch, overflow: "hidden", background: "#fff" }}>
          {photo ? (
            <Img src={r(f)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + 0.05 * clamp01((t - from) / 4)})` }} />
          ) : (
            <div style={{ position: "absolute", left: 0, top: 0, width: w, height: imgH, transformOrigin: "0 0", transform: `translate(${ox}px, ${oy}px) scale(${z})` }}>
              <Img src={r(`${f}.png`)} style={{ width: w, height: imgH, display: "block" }} />
              {mark ? (
                <div style={{ position: "absolute", left: mark[0] * w - 8, top: mark[1] * imgH - 6, width: mark[2] * w + 16, height: mark[3] * imgH + 12, border: `${4 / zoom!.s}px solid ${RED}`, borderRadius: 10 / zoom!.s, opacity: mp, boxShadow: `0 0 ${18 / zoom!.s}px rgba(255,77,79,0.6)` }} />
              ) : null}
            </div>
          )}
        </div>
      </div>
    </Abs>
  );
};

// ---------- tarjetas de detalle (al lado de la mascota) ----------
const Det: React.FC<{ from: number; to: number; enter?: Enter; w?: number; h?: number; y?: number; children: React.ReactNode; bg?: string; rot?: number }> = ({ from, to, enter = "spring", w = DW, h, y = 0, children, bg = "#fff", rot = 0 }) => {
  const dx = useDetailX(SIDES);
  const s = useShow(from, to, enter);
  const { t } = useT();
  if (!s.vis) return null;
  return (
    <Abs style={{ left: dx + (DW - w) / 2, top: DTOP + y + Math.sin(t * 1.6 + from) * 6, width: w, height: h, opacity: s.op, transform: `${s.tr} rotate(${rot}deg)` }}>
      <div style={{ width: "100%", height: "100%", background: bg, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.45)", position: "relative" }}>{children}</div>
    </Abs>
  );
};
const Pic: React.FC<{ f: string; from: number; pos?: string }> = ({ f, from, pos = "50% 50%" }) => {
  const { t } = useT();
  return <Img src={r(f)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.03 + 0.06 * clamp01((t - from) / 4)})` }} />;
};
const Logo: React.FC<{ f: string; size: number; color?: string }> = ({ f, size, color = "#fff" }) => (
  <div style={{ width: size, height: size, WebkitMaskImage: `url(${r(f)})`, maskImage: `url(${r(f)})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", background: color }} />
);
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 64, color = "#111" }) => (
  <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: size, color, lineHeight: 1.05, letterSpacing: -1 }}>{children}</div>
);
const Tag: React.FC<{ children: React.ReactNode; bg?: string; x: number; y: number; size?: number; at: number }> = ({ children, bg = RED, x, y, size = 40, at }) => {
  const sp = useSp();
  const p = sp(at, 260, 12);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * p})`, opacity: clamp01(p * 2), fontFamily: MONT, fontWeight: 900, fontSize: size, color: "#fff", background: bg, padding: "6px 22px", borderRadius: 14, boxShadow: "0 10px 24px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>{children}</div>
  );
};
const Num: React.FC<{ a: number; b: number; from: number; dur?: number; pre?: string; suf?: string }> = ({ a, b, from, dur = 0.9, pre = "", suf = "" }) => {
  const { t } = useT();
  const v = a + (b - a) * ease(t, from, dur);
  return <>{pre}{Math.round(v)}{suf}</>;
};

// Barras de precio por GB (GF Securities): 2027 = 16 $, 2028 = 8 $
const Bars: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const bars = [
    { lab: "2027", v: 16, at: T.jeff + 0.3, col: RED },
    { lab: "2028", v: 8, at: T.giga, col: GREEN },
  ];
  return (
    <div style={{ height: "100%", padding: "26px 40px", display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, color: "#111" }}>DRAM · precio por GB</div>
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "space-around", paddingBottom: 6 }}>
        {bars.map((b) => {
          const p = sp(b.at, 180, 16);
          return (
            <div key={b.lab} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: clamp01(p * 3) }}>
              <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 64, color: b.col }}>{b.v} $</div>
              <div style={{ width: 170, height: 14 * b.v * p, background: b.col, borderRadius: "14px 14px 0 0" }} />
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#333" }}>{b.lab}</div>
            </div>
          );
        })}
      </div>
      <Tag at={T.mitad} x={DW / 2} y={120} bg={GREEN} size={46}>−50 %</Tag>
      {t < 0 ? null : null}
    </div>
  );
};

// Línea de pedidos que se aplana (la IA ya no compra tan deprisa)
const Slow: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.servidores, 1.6);
  const pts = Array.from({ length: 30 }, (_, i) => {
    const x = i / 29;
    const y = x < 0.55 ? x * 1.5 : 0.825 + (x - 0.55) * 0.35;
    return [40 + x * 600, 330 - y * 240];
  }).filter((_, i) => i / 29 <= p);
  return (
    <div style={{ height: "100%", position: "relative", padding: "24px 36px" }}>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, color: "#111" }}>Compras de memoria para IA</div>
      <svg width={DW} height={380} style={{ position: "absolute", left: 0, top: 80 }}>
        <line x1={40} y1={340} x2={660} y2={340} stroke="#ccc" strokeWidth={4} />
        {pts.length > 1 ? <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={PCB} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <Tag at={T.deprisa} x={DW - 170} y={150} bg={AMBER} size={38}>FRENA</Tag>
    </div>
  );
};

const Scenes: React.FC = () => {
  const { t } = useT();
  return (
    <>
      {/* ===== 1. GANCHO: el kit de RAM y su precio real ===== */}
      <Browser f="crucial.jpg" url="notebookcheck.net" photo from={0} to={T.octubre} enter="zoom" />
      <Abs style={{ left: 0, right: 0, top: 780, display: "flex", justifyContent: "center", opacity: ease(t, 0.1, 0.25) * (1 - ease(t, T.octubre - 0.25, 0.2)) }}>
        <div style={{ transform: `scale(${0.75 + 0.25 * ease(t, 0.1, 0.4)}) rotate(-3deg)`, background: "#fff", borderRadius: 26, padding: "18px 44px", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#444" }}>RAM DDR5 · 32 GB</div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 150, color: RED, lineHeight: 1 }}>
            <Num a={89} b={549} from={0.1} dur={1.0} suf=" $" />
          </div>
        </div>
      </Abs>

      {/* ===== 2. El mismo kit costaba 89 $ ===== */}
      <Browser f="nbc_price" url="notebookcheck.net" from={T.octubre} to={T.pregunta} enter="left" zoom={{ at: T.octubre + 0.3, mark: 1, s: 1.0 }} />
      <Det from={T.octubre + 0.2} to={T.pregunta} h={420} enter="drop">
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 20px" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#666" }}>oct. 2025</div>
            <Big size={96} color={GREEN}>89 $</Big>
          </div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 80, color: "#bbb", opacity: ease(t, T.noventa, 0.25) }}>→</div>
          <div style={{ textAlign: "center", opacity: ease(t, T.noventa, 0.25) }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#666" }}>ahora</div>
            <Big size={96} color={RED}>549 $</Big>
          </div>
        </div>
      </Det>

      {/* ===== 3. ¿Cuándo se acaba esto? ===== */}
      <Browser f="chips.jpg" url="pcgamer.com" photo from={T.pregunta} to={T.micron} enter="up" />
      {t > T.pregunta - 0.1 && t < T.micron ? (
        <Abs style={{ left: 0, right: 0, top: 820, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 120, color: YEL, transform: `scale(${0.6 + 0.4 * ease(t, T.acaba - 0.3, 0.3)})`, opacity: ease(t, T.acaba - 0.3, 0.2), textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>¿HASTA<br />CUÁNDO?</Abs>
      ) : null}

      {/* ===== 4. Micron: escasez hasta 2028 ===== */}
      <Browser f="mi_head" url="tomshardware.com" from={T.micron} to={T.ahora} enter="right" scroll={40} />
      <Det from={T.micron + 0.2} to={T.ahora} h={400} enter="drop">
        <Pic f="micron_fab.jpg" from={T.micron} />
        {t < T.ahora ? <Tag at={T.y2028a} x={DW / 2} y={200} bg={RED} size={80}>HASTA 2028</Tag> : null}
      </Det>

      {/* ===== 5. Dos previsiones nuevas ===== */}
      <Browser f="th_head" url="tomshardware.com" from={T.ahora} to={T.segun} enter="drop" scroll={60} />
      <Det from={T.dos - 0.1} to={T.segun} h={360} enter="zoom">
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 20px" }}>
          <div style={{ textAlign: "center" }}>
            <Big size={56} color="#0b4a8b">TrendForce</Big>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#666", marginTop: 8 }}>Taiwán</div>
          </div>
          <div style={{ width: 4, height: 180, background: "#ddd" }} />
          <div style={{ textAlign: "center", opacity: ease(t, T.dos + 0.25, 0.25) }}>
            <Big size={56} color="#a1121f">GF Securities</Big>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#666", marginTop: 8 }}>Jeff Pu</div>
          </div>
        </div>
      </Det>

      {/* ===== 6. TrendForce: se frena en 2027, baja en 2028 ===== */}
      <Browser f="th_bajan" url="tomshardware.com" from={T.segun} to={T.jeff} enter="left" zoom={{ at: T.frena, mark: 0, s: 1.7 }} />
      <Det from={T.segun + 0.2} to={T.jeff} h={380} enter="up">
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 24px" }}>
          <div style={{ textAlign: "center", opacity: ease(t, T.y2027 - 0.1, 0.25) }}>
            <Big size={84} color="#111">2027</Big>
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 44, color: AMBER, marginTop: 6 }}>se frena</div>
          </div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 70, color: "#bbb", opacity: ease(t, T.y2028b - 0.1, 0.25) }}>→</div>
          <div style={{ textAlign: "center", opacity: ease(t, T.y2028b - 0.1, 0.25) }}>
            <Big size={84} color="#111">2028</Big>
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 44, color: GREEN, marginTop: 6 }}>↓ baja</div>
          </div>
        </div>
      </Det>

      {/* ===== 7. Jeff Pu: el giga a la mitad ===== */}
      <Browser f="d3_head" url="en.3dmgame.com" from={T.jeff} to={T.securities + 0.5} enter="right" />
      <Browser f="d3_precios" url="en.3dmgame.com" from={T.securities + 0.5} to={POR} enter="zoom" h={330} zoom={{ at: T.securities + 0.6, mark: 1, s: 2.6 }} />
      <Det from={T.jeff + 0.1} to={POR} h={440} enter="drop">
        <Bars />
      </Det>

      {/* ===== 8. ¿Y por qué justo ahora? ===== */}
      {t > POR - 0.1 && t < T.gente ? (
        <Abs style={{ left: 0, right: 0, top: 380, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 124, color: "#fff", transform: `scale(${0.6 + 0.4 * ease(t, POR, 0.3)}) rotate(-3deg)`, textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>
          ¿POR QUÉ<br /><span style={{ color: YEL }}>AHORA?</span>
        </Abs>
      ) : null}

      {/* ===== 9. Ya no se compran PCs ni móviles ===== */}
      <Browser f="d3_pcs" url="en.3dmgame.com" from={T.gente} to={T.nubes} enter="left" h={360} zoom={{ at: T.gente + 0.1, mark: 0, s: 2.0 }} />
      <Det from={T.gente + 0.1} to={T.nubes} h={420} enter="drop">
        <Pic f="phone.jpg" from={T.gente} />
        <Cross at={T.moviles} size={260} x={DW / 2} y={210} />
      </Det>

      {/* ===== 10. Las nubes chinas piden menos ===== */}
      <Browser f="th_china" url="tomshardware.com" from={T.nubes} to={T.y2028c - 0.2} enter="right" h={360} zoom={{ at: T.nubes + 0.1, mark: 0, s: 1.8 }} />
      <Det from={T.nubes + 0.1} to={T.y2028c - 0.2} h={420} enter="zoom">
        <Pic f="dc_china.jpg" from={T.nubes} />
        <Abs style={{ left: 30, top: 24, background: "rgba(255,255,255,0.92)", borderRadius: 16, padding: "10px 20px", display: "flex", alignItems: "center", gap: 18 }}>
          <Logo f="alibaba.svg" size={70} color="#FF6A00" />
          <Img src={r("tencent.png")} style={{ height: 40 }} />
        </Abs>
        <Tag at={T.menos} x={DW / 2} y={300} bg={RED} size={60}>↓ MENOS RAM</Tag>
      </Det>

      {/* ===== 11. En 2028 arrancan las fábricas nuevas ===== */}
      <Browser f="th_fabricas" url="tomshardware.com" from={T.y2028c - 0.2} to={T.clave - 0.4} enter="up" h={380} zoom={{ at: T.y2028c - 0.1, mark: 0, s: 2.2 }} />
      <Det from={T.y2028c} to={T.clave - 0.4} h={400} enter="drop">
        <Pic f="micron_fab.jpg" from={T.y2028c} pos="70% 50%" />
        <Tag at={T.encienden} x={DW / 2} y={300} bg={GREEN} size={56}>FÁBRICAS NUEVAS</Tag>
      </Det>

      {/* ===== 12. Esa es la clave ===== */}
      {t > T.clave - 0.45 && t < LA_IA ? (
        <Abs style={{ left: 0, right: 0, top: 430, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 130, color: YEL, transform: `scale(${0.6 + 0.4 * ease(t, T.clave - 0.45, 0.3)})`, textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>
          LA CLAVE
        </Abs>
      ) : null}

      {/* ===== 13. La IA se quedó la memoria y ahora compra más despacio ===== */}
      <Browser f="dc1.jpg" url="ai data center" photo from={LA_IA} to={T.ojo} enter="drop" />
      <Det from={LA_IA + 0.1} to={T.servidores} h={360} enter="zoom" bg="#111">
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 60 }}>
          <Logo f="openai.svg" size={150} color="#fff" />
          <Logo f="nvidia.svg" size={170} color="#76B900" />
        </div>
      </Det>
      <Det from={T.servidores} to={T.ojo} h={440} enter="up">
        <Slow />
      </Det>

      {/* ===== 14. Precio de contrato vs tienda ===== */}
      <Browser f="th_tienda" url="tomshardware.com" from={T.ojo} to={T.asi} enter="left" h={360} zoom={{ at: T.ojo + 0.3, mark: 0, s: 2.4 }} />
      <Det from={T.ojo + 0.1} to={T.asi} h={400} enter="drop">
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 18px" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 100 }}>🏭</div>
            <Big size={40}>Marcas</Big>
          </div>
          <div style={{ textAlign: "center", opacity: ease(t, T.meses - 0.1, 0.3) }}>
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 64, color: "#bbb" }}>→</div>
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, color: AMBER }}>meses</div>
          </div>
          <div style={{ textAlign: "center", opacity: ease(t, T.tienda - 0.1, 0.3) }}>
            <div style={{ fontSize: 100 }}>🛒</div>
            <Big size={40}>Tu tienda</Big>
          </div>
        </div>
      </Det>

      {/* ===== 15. Ni así vuelve: el doble que antes ===== */}
      <Browser f="nbc_doble" url="notebookcheck.net" from={T.asi} to={T.compras} enter="right" zoom={{ at: T.asi + 0.3, mark: 0, s: 1.25 }} />
      <Det from={T.asi + 0.2} to={T.compras} h={400} enter="zoom">
        <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#666" }}>en 2028, frente a antes de la crisis</div>
          <Big size={190} color={RED}>×2</Big>
        </div>
      </Det>

      {/* ===== 16. Pregunta ===== */}
      {t > T.compras - 0.1 && t < T.sigueme ? (
        <Abs style={{ left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${0.7 + 0.3 * ease(t, T.compras - 0.1, 0.35)})` }}>
            <Poll at={T.compras} q="¿Compras RAM ya o aguantas?" a="La compro ya" b="Aguanto a 2028" w={860} pickAt={T.aguantas} />
          </div>
        </Abs>
      ) : null}
      {t > T.comentarios - 0.4 && t < T.sigueme - 0.2 ? (
        <Abs style={{ left: 0, right: 0, top: 900, display: "flex", justifyContent: "center" }}>
          <CommentBar at={T.comentarios - 0.3} text="Yo aguanto con mis 16 GB" w={820} />
        </Abs>
      ) : null}
    </>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "translateX(90px) scale(0.8)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 0.7} top={330} />
    </Abs>
  );
};

export const RamReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.08), clamp01((DURATION - t) / 0.4));
  const shakeAt = SHAKES.find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 12 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#03140d", overflow: "hidden" }}>
      <Bg />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Scenes />
        <Outro />
      </AbsoluteFill>
      <SideMascot sides={SIDES} gests={GESTS} env={ENV} hops={HOPS} enterAt={T.octubre + 0.2} until={DURATION + 1} />
      <Captions
        words={timing.words}
        sides={SIDES}
        hideAfter={END + 0.3}
        hookUntil={T.octubre + 0.3}
        accent={AMBER}
        keys={["ram", "600", "90", "octubre", "micron", "escasez", "2028", "2027", "trendforce", "previsiones", "bajar", "frena", "jeff", "giga", "mitad", "pcs", "moviles", "nubes", "chinas", "fabricas", "clave", "ia", "servidores", "deprisa", "ojo", "marcas", "tienda", "meses", "doble", "compras", "aguantas", "comentarios"]}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,10,20,0.3))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {withAudio ? <Audio src={staticFile("mix/ram-baja-2028.wav")} /> : null}
    </AbsoluteFill>
  );
};
