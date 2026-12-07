// Vídeo: VisuAlgo + CS Vis Tool, dos webs gratis para aprender estructuras de datos y algoritmos (2026-11-11). ~30 s, voz Emilio.
// Estilo Firewall (regla 0): ventanas de navegador con grabaciones REALES de las dos webs (Playwright), que se abren,
// cierran y sustituyen; fondo "pizarra" que cambia de color por bloque con nodos y arrays desenfocados flotando;
// mascota a un lado que cambia de lado en cada bloque.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../visualgo.timing.json";
import envJson from "../visualgo.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.5;
const FPS = 30;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  animaciones: A("animaciones"),
  porque: A("porque"),
  arbol: A("arbol"),
  pdf: A("pdf"),
  imposible: A("imposible"),
  y0: A("y", 0),
  dos1: A("dos", 1),
  universidades: A("universidades"),
  alumnos: A("alumnos"),
  como: A("como"),
  metes: A("metes"),
  play: A("play"),
  comparacion: A("comparacion"),
  intercambio: A("intercambio"),
  codigo: A("codigo"),
  primera: A("la", 0),
  visualgo: A("visualgo"),
  singapur: A("singapur"),
  segunda: A("la", 2),
  cs: A("cs"),
  georgia: A("georgia"),
  guardalo: A("guardalo"),
  examen: A("examen"),
  sigueme: A("sigueme"),
};
// cortes de bloque (cambio de fondo + mascota cambia de lado)
const CUTS = [T.porque - 0.1, T.y0 - 0.1, T.como - 0.1, T.primera - 0.08, T.segunda - 0.08, T.guardalo - 0.1, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondo: pizarra que cambia de color por bloque ----------
const BGS: [string, string, string][] = [
  ["#1f5a4a", "#0f3a31", "#082520"], // pizarra verde (gancho)
  ["#3a3f52", "#22263a", "#141726"], // PDF a oscuras
  ["#7a4a2a", "#4a2a1e", "#241214"], // campus cálido
  ["#164a7a", "#0d2d55", "#071833"], // azul código
  ["#5a2a6a", "#33174a", "#1a0b2a"], // VisuAlgo (morado)
  ["#2a5aa8", "#173a78", "#0b1f48"], // CS Vis Tool (azul)
  ["#6a4a14", "#3d2a0c", "#1e1406"], // guardar (ámbar)
  ["#1f5a4a", "#0f3a31", "#082520"], // sígueme
];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c ? i + 1 : a), 0);
const Board: React.FC = () => {
  const { t, frame } = useT();
  const b = blockAt(t);
  const prev = Math.max(0, b - 1);
  const p = b === 0 ? 1 : ease(t, CUTS[b - 1], 0.35);
  const grad = (c: [string, string, string]) => `radial-gradient(ellipse at 50% 30%, ${c[0]} 0%, ${c[1]} 45%, ${c[2]} 100%)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: grad(BGS[prev]) }} />
      <AbsoluteFill style={{ background: grad(BGS[b]), opacity: p }} />
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.5) * 220, top: 150 + Math.cos(t * 0.4) * 160, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(140,255,240,0.16) 0%, transparent 60%)" }} />
      <div style={{ position: "absolute", left: Math.cos(t * 0.3) * 140, top: 1050, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.2) 0%, transparent 62%)" }} />
      {/* nodos, flechas y arrays de tiza desenfocados: profundidad */}
      {Array.from({ length: 14 }).map((_, i) => {
        const kind = i % 3;
        const s = 60 + rnd(i) * 110;
        const blur = 3 + rnd(i + 7) * 9;
        const x = rnd(i + 20) * 1180 - 60 + Math.sin(t * 0.35 + i) * 40;
        const y = ((rnd(i + 40) * 2200 - t * (18 + 14 * (i % 4))) % 2200 + 2200) % 2200 - 150;
        const chalk = "rgba(255,255,255,0.22)";
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, filter: `blur(${blur}px)`, transform: `rotate(${Math.sin(t * 0.4 + i) * 12}deg)` }}>
            {kind === 0 ? (
              <div style={{ width: s, height: s, borderRadius: "50%", border: `6px solid ${chalk}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: s * 0.38, color: chalk }}>{Math.floor(rnd(i + 3) * 90 + 9)}</div>
            ) : kind === 1 ? (
              <div style={{ display: "flex" }}>
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} style={{ width: s * 0.7, height: s * 0.7, border: `5px solid ${chalk}`, marginLeft: -5, fontFamily: MONO, fontWeight: 800, fontSize: s * 0.3, color: chalk, display: "flex", alignItems: "center", justifyContent: "center" }}>{Math.floor(rnd(i * 4 + k) * 9)}</div>
                ))}
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                {[0.4, 0.8, 0.55, 1, 0.3].map((h, k) => (
                  <div key={k} style={{ width: s * 0.26, height: s * h * 1.2, background: chalk }} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- ventana de navegador ----------
const Browser: React.FC<{ w: number; url: string; hideUrl?: number; children: React.ReactNode; ch: number; dark?: boolean; urlTyped?: number }> = ({ w, url, hideUrl = 0, children, ch, dark, urlTyped }) => {
  const { t } = useT();
  const shown = urlTyped === undefined ? url : url.slice(0, Math.max(0, Math.min(url.length, Math.floor((t - urlTyped) * 22))));
  return (
    <div style={{ width: w, borderRadius: 18, overflow: "hidden", background: dark ? "#202124" : "#dee1e6", boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 2px rgba(255,255,255,0.08)" }}>
      <div style={{ height: 64, display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
        ))}
        <div style={{ flex: 1, marginLeft: 10, height: 42, borderRadius: 21, background: dark ? "#35363a" : "#fff", display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
          <svg width="18" height="22" viewBox="0 0 18 22">
            <rect x="2" y="9" width="14" height="12" rx="2" fill={dark ? "#bbb" : "#5f6368"} />
            <path d="M5 9 V6 a4 4 0 0 1 8 0 V9" stroke={dark ? "#bbb" : "#5f6368"} strokeWidth="2.4" fill="none" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: dark ? "#e8eaed" : "#202124", filter: hideUrl ? `blur(${hideUrl * 9}px)` : undefined, whiteSpace: "nowrap" }}>{shown}</div>
        </div>
      </div>
      <div style={{ position: "relative", width: w, height: ch, overflow: "hidden", background: "#fff" }}>{children}</div>
    </div>
  );
};

// vídeo grabado de la web (1280×800) recortado/ampliado dentro de la ventana
const Rec: React.FC<{ src: string; at: number; from?: number; rate?: number; w: number; h: number; zoom?: number; fx?: number; fy?: number }> = ({ src, at, from = 0, rate = 1, w, h, zoom = 1, fx = 0.5, fy = 0.5 }) => {
  const sc = (w / 1280) * zoom;
  const vw = 1280 * sc;
  const vh = 800 * sc;
  return (
    <Sequence from={Math.round(at * FPS)} layout="none">
      <div style={{ position: "absolute", left: (w - vw) * fx, top: (h - vh) * fy, width: vw, height: vh }}>
        <OffthreadVideo src={staticFile(`visualgo/${src}.mp4`)} muted startFrom={Math.round(from * FPS)} playbackRate={rate} style={{ width: vw, height: vh }} />
      </div>
    </Sequence>
  );
};
const Shot: React.FC<{ src: string; w: number; h: number; zoom?: number; fx?: number; fy?: number; drift?: number }> = ({ src, w, h, zoom = 1, fx = 0.5, fy = 0.5, drift = 0 }) => {
  const { t } = useT();
  const z = zoom * (1 + drift * t * 0.02);
  const vw = w * z;
  const vh = vw * (1600 / 2560);
  return <Img src={staticFile(`visualgo/${src}.png`)} style={{ position: "absolute", left: (w - vw) * fx, top: (h - vh) * fy, width: vw, height: vh }} />;
};

// aparece con muelle y sale con zoom
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; rot?: number; children: React.ReactNode; from?: "L" | "R" | "B" | "Z" }> = ({ at, until = 999, x, y, rot = 0, children, from = "Z" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.25) return null;
  const p = sp(at, 200, 16);
  const out = ease(t, until, 0.22, Easing.in(Easing.cubic));
  const dx = from === "L" ? -900 : from === "R" ? 900 : 0;
  const dy = from === "B" ? 900 : 0;
  const s = from === "Z" ? 0.6 + 0.4 * p : 1;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p) - out * 60}px) scale(${s * (1 - out * 0.25)}) rotate(${rot + Math.sin(t * 1.3 + x) * 0.6}deg)`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: "50% 50%" }}>
      {children}
    </Abs>
  );
};

// ---------- escenas ----------
const MW = 960; // ventana principal
const MH = 600;
const MX = 60;
const MY = 270;

// 1. Gancho: las dos webs animando, con la URL escondida (se revela al final)
const Hook: React.FC = () => {
  const until = CUTS[0];
  return (
    <>
      <Pop at={0} until={until} x={MX} y={MY} rot={-1.5}>
        <Browser w={MW} url="visualgo.net/en/sorting" hideUrl={1} ch={MH}>
          <Rec src="va_sort" at={0} from={6} rate={1.6} w={MW} h={MH} zoom={1.25} fx={0.5} fy={0.25} />
        </Browser>
      </Pop>
      <Pop at={0.55} until={until} x={430} y={965} rot={2} from="R">
        <Browser w={590} url="csvistool.com/BST" hideUrl={1} ch={300}>
          <Rec src="cs_bst" at={0.55} from={8} rate={1.5} w={590} h={300} zoom={2.6} fx={0} fy={0.3} />
        </Browser>
      </Pop>
    </>
  );
};

// 2. PDF imposible
const PdfLines: React.FC<{ seed: number }> = ({ seed }) => (
  <div style={{ padding: "40px 54px" }}>
    <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 30, color: "#222", marginBottom: 18 }}>5.3 Árboles binarios de búsqueda</div>
    {Array.from({ length: 22 }).map((_, i) => (
      <div key={i} style={{ height: 11, margin: "11px 0", width: `${70 + rnd(i + seed) * 30}%`, background: i % 7 === 4 ? "transparent" : "#9a9a9a", borderRadius: 3 }} />
    ))}
    <div style={{ fontFamily: MONO, fontSize: 20, color: "#444", background: "#f1f1f1", padding: 14, lineHeight: 1.5, marginTop: 10 }}>
      {"procedure insert(node, k):\n  if node = NIL then return new(k)\n  if k < node.key then node.l ← insert(node.l, k)\n  else node.r ← insert(node.r, k)".split("\n").map((l, i) => (
        <div key={i} style={{ whiteSpace: "pre" }}>{l}</div>
      ))}
    </div>
  </div>
);
const Pdf: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const from = CUTS[0];
  const until = CUTS[1];
  const scroll = Math.max(0, t - from) * 90;
  const stamp = sp(T.imposible, 260, 12);
  return (
    <>
      <Pop at={from} until={until} x={MX + 40} y={MY - 10} rot={1.2} from="B">
        <div style={{ width: 880, height: 1000, borderRadius: 16, overflow: "hidden", background: "#525659", boxShadow: "0 40px 90px rgba(0,0,0,0.6)" }}>
          <div style={{ height: 64, background: "#323639", display: "flex", alignItems: "center", padding: "0 24px", gap: 18 }}>
            <div style={{ width: 30, height: 36, background: "#e8443a", borderRadius: 4, fontFamily: SANS, fontWeight: 900, fontSize: 11, color: "#fff", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 3, boxSizing: "border-box" }}>PDF</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#f1f1f1" }}>apuntes_tema5.pdf</div>
            <div style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 24, color: "#bbb" }}>{Math.min(214, 87 + Math.floor(scroll / 120))} / 214</div>
          </div>
          <div style={{ position: "relative", height: 936, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 50, top: 30 - scroll, width: 780 }}>
              {[0, 1].map((k) => (
                <div key={k} style={{ background: "#fff", marginBottom: 30, boxShadow: "0 6px 20px rgba(0,0,0,0.4)" }}>
                  <PdfLines seed={k * 50} />
                  {/* diagrama de árbol mini y aburrido */}
                  <svg width="780" height="240" viewBox="0 0 780 240">
                    {[[390, 40, 250, 120], [390, 40, 530, 120], [250, 120, 180, 200], [250, 120, 320, 200], [530, 120, 600, 200]].map(([a, b, c, d], i) => (
                      <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#777" strokeWidth="2" />
                    ))}
                    {[[390, 40], [250, 120], [530, 120], [180, 200], [320, 200], [600, 200]].map(([x, y], i) => (
                      <circle key={i} cx={x} cy={y} r="22" fill="#fff" stroke="#777" strokeWidth="2" />
                    ))}
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Pop>
      {t > T.imposible - 0.05 && t < until + 0.2 ? (
        <Abs style={{ left: 300, top: 640, transform: `scale(${2.2 - 1.2 * stamp}) rotate(-12deg)`, opacity: clamp01(stamp * 2) * (1 - ease(t, until, 0.2)) }}>
          <div style={{ border: "10px solid #e8232f", borderRadius: 18, padding: "10px 34px", fontFamily: SANS, fontWeight: 900, fontSize: 92, color: "#e8232f", letterSpacing: 2, background: "rgba(255,255,255,0.85)" }}>IMPOSIBLE</div>
        </Abs>
      ) : null}
    </>
  );
};

// 3. dos universidades top
const Card: React.FC<{ src: string; w: number; h: number; zoom?: number; fx?: number; fy?: number; logo: string; lw: number }> = ({ src, w, h, zoom, fx, fy, logo, lw }) => (
  <div style={{ width: w, background: "#fff", padding: 14, borderRadius: 10, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", borderRadius: 4 }}>
      <Shot src={src} w={w} h={h} zoom={zoom} fx={fx} fy={fy} drift={1} />
    </div>
    <div style={{ height: 96, display: "flex", alignItems: "center", paddingLeft: 8 }}>
      <Img src={staticFile(`visualgo/${logo}.png`)} style={{ width: lw }} />
    </div>
  </div>
);
const Unis: React.FC = () => {
  const from = CUTS[1];
  const until = CUTS[2];
  void T.dos1;
  return (
    <>
      <Pop at={from + 0.05} until={until} x={420} y={250} rot={3} from="R">
        <Card src="gatech" w={560} h={380} zoom={1.25} fx={0.15} fy={0.9} logo="gt_logo" lw={300} />
      </Pop>
      <Pop at={T.universidades + 0.15} until={until} x={60} y={790} rot={-3} from="L">
        <Card src="nus_soc" w={560} h={360} zoom={1.45} fx={0.92} fy={0.6} logo="nus_logo" lw={190} />
      </Pop>
    </>
  );
};

// 4. cómo funcionan
const PlayBtn: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(T.play - 0.05, 260, 11);
  const out = ease(t, T.play + 0.55, 0.2);
  if (t < T.play - 0.1 || out >= 1) return null;
  return (
    <Abs style={{ left: 540 - 110, top: 470, transform: `scale(${p * (1 + out * 0.8)})`, opacity: 1 - out }}>
      <div style={{ width: 220, height: 220, borderRadius: 110, background: "rgba(232,35,47,0.95)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
        <svg width="90" height="100" viewBox="0 0 90 100"><path d="M18 8 L84 50 L18 92 Z" fill="#fff" /></svg>
      </div>
    </Abs>
  );
};
const How: React.FC = () => {
  const { t } = useT();
  const from = CUTS[2];
  const until = CUTS[3];
  const k1 = ease(t, T.comparacion - 0.2, 0.4, Easing.inOut(Easing.cubic));
  const k2 = ease(t, T.codigo - 0.15, 0.45, Easing.inOut(Easing.cubic));
  const lerp = (a: number, b: number, c: number) => a + (b - a) * k1 + (c - b) * k2;
  return (
    <>
      {/* metes tus números: CS Vis Tool, se escribe la lista y se pulsa Sort */}
      <Pop at={from} until={until} x={MX} y={MY} rot={-1}>
        <Browser w={MW} url="csvistool.com/BubbleSort" hideUrl={1} ch={MH}>
          <Rec src="cs_sort" at={from} from={Math.max(0, 0.5 - (T.metes - from))} rate={1.2} w={MW} h={MH} zoom={lerp(2.0, 2.0, 1.6)} fx={lerp(0, 0, 1)} fy={lerp(0, 0.5, 0.67)} />
        </Browser>
      </Pop>
      {/* cada comparación y cada intercambio: VisuAlgo ordenando */}
      <Pop at={T.comparacion - 0.15} until={until} x={430} y={965} rot={2} from="R">
        <Browser w={590} url="visualgo.net/en/sorting" hideUrl={1} ch={300} dark>
          <Rec src="va_sort" at={T.comparacion - 0.15} from={2} rate={1.4} w={590} h={300} zoom={1.8} fx={0.45} fy={0.2} />
        </Browser>
      </Pop>
      <PlayBtn />
    </>
  );
};

// 5. respuesta
const Reveal: React.FC<{ from: number; until: number; url: string; rec: string; rec2: string; at2: number; logo: string; lw: number; side: "L" | "R"; dark?: boolean; z2?: number; fx2?: number; fy2?: number }> = ({ from, until, url, rec, rec2, at2, logo, lw, side, dark, z2 = 1.5, fx2 = 0.5, fy2 = 0.3 }) => (
  <>
    <Pop at={from} until={until} x={MX} y={MY} rot={side === "L" ? -1.2 : 1.2} from={side === "L" ? "L" : "R"}>
      <Browser w={MW} url={url} ch={MH} urlTyped={from + 0.1} dark={dark}>
        <Rec src={rec} at={from} from={0} rate={1.1} w={MW} h={MH} zoom={1.0} fx={0.5} fy={0.5} />
      </Browser>
    </Pop>
    <Pop at={at2} until={until} x={sideAt(at2) === "L" ? 430 : 60} y={965} rot={side === "L" ? 2 : -2} from="B">
      <Browser w={590} url={url} ch={300} dark={dark}>
        <Rec src={rec2} at={at2} from={4} rate={1.3} w={590} h={300} zoom={z2} fx={fx2} fy={fy2} />
      </Browser>
    </Pop>
    <Pop at={from + 0.5} until={until} x={side === "L" ? 640 : 80} y={110} rot={side === "L" ? 4 : -4} from="Z">
      <div style={{ background: "#fff", borderRadius: 12, padding: "12px 20px", boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
        <Img src={staticFile(`visualgo/${logo}.png`)} style={{ width: lw, display: "block" }} />
      </div>
    </Pop>
  </>
);

// guárdalo: aviso nativo de Instagram "Guardado"
const Save: React.FC = () => {
  const { t } = useT();
  const from = CUTS[5];
  const until = CUTS[6];
  const sp = useSp();
  const fill = t > T.guardalo + 0.35;
  const tap = sp(T.guardalo + 0.35, 300, 10);
  return (
    <>
      <Pop at={from} until={until} x={MX + 80} y={MY + 40} rot={-2} from="Z">
        <div style={{ width: 800, borderRadius: 30, overflow: "hidden", background: "#000", boxShadow: "0 40px 90px rgba(0,0,0,0.6)" }}>
          <div style={{ position: "relative", height: 640, overflow: "hidden" }}>
            <Shot src="va_home" w={800} h={640} zoom={1.7} fx={0.5} fy={0.05} />
          </div>
          <div style={{ height: 120, display: "flex", alignItems: "center", padding: "0 34px", gap: 34 }}>
            <svg width="54" height="50" viewBox="0 0 24 22"><path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" fill="none" stroke="#fff" strokeWidth="2" /></svg>
            <svg width="54" height="54" viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2-5.2A8.5 8.5 0 1 1 21 11.5z" fill="none" stroke="#fff" strokeWidth="2" /></svg>
            <svg width="54" height="54" viewBox="0 0 24 24"><path d="M22 3 9.2 10.1M22 3l-7 18-3.8-8.8L3 9z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /></svg>
            <div style={{ marginLeft: "auto", transform: `scale(${fill ? 0.8 + 0.2 * tap : 1})` }}>
              <svg width="54" height="60" viewBox="0 0 20 24"><path d="M3 2h14v20l-7-6-7 6z" fill={fill ? "#fff" : "none"} stroke="#fff" strokeWidth="2" strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </Pop>
      <Pop at={T.guardalo + 0.4} until={until} x={150} y={1000} from="B">
        <div style={{ width: 780, background: "rgba(38,38,38,0.96)", borderRadius: 22, padding: "26px 32px", display: "flex", alignItems: "center", gap: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ width: 80, height: 80, borderRadius: 12, overflow: "hidden", position: "relative" }}>
            <Shot src="cs_home" w={80} h={80} zoom={2.2} fx={0.4} fy={0.4} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "#fff" }}>Guardado</div>
          <div style={{ marginLeft: "auto", fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#4cb5f9" }}>Ver colección</div>
        </div>
      </Pop>
    </>
  );
};

// ---------- mascota a un lado; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: T.porque - 0.3, side: "L" }, // entra con el gancho ya en pantalla (regla 1)
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: CUTS[4], side: "L" },
  { at: CUTS[5], side: "R" },
];
const sideAt = (t: number) => SIDES.reduce<Side>((a, x) => (t >= x.at ? x.side : a), "L");
const GT: { at: number; g: G }[] = [
  { at: 0, g: "shrug" },
  { at: T.imposible, g: "shrug" },
  { at: T.y0, g: "point" },
  { at: T.alumnos, g: "cheer" },
  { at: T.como, g: "explain" },
  { at: T.play, g: "point" },
  { at: T.codigo, g: "explain" },
  { at: T.primera, g: "point" },
  { at: T.singapur, g: "explain" },
  { at: T.segunda, g: "point" },
  { at: T.georgia, g: "cheer" },
  { at: T.guardalo, g: "point" },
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
  const hops = [T.imposible, T.alumnos, T.play, T.visualgo, T.cs];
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
  // centrado en el lado contrario a la mascota (antes de que entre: centro)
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

export const VisualgoReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(1, clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.imposible, T.play, T.visualgo, T.cs].find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.035, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.01 + kick}) rotate(${Math.sin(t * 0.55) * 0.45}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#082520", overflow: "hidden" }}>
      <Board />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <Hook />
        <Pdf />
        <Unis />
        <How />
        <Reveal from={CUTS[3]} until={CUTS[4]} url="visualgo.net" rec="va_home" rec2="va_sort" at2={T.singapur - 0.6} logo="nus_logo" lw={170} side="L" dark z2={1.6} fx2={0.5} fy2={0.25} />
        <Reveal from={CUTS[4]} until={CUTS[5]} url="csvistool.com" rec="cs_home" rec2="cs_dijkstra" at2={T.georgia - 0.4} logo="gt_logo" lw={280} side="R" z2={1.5} fx2={0.0} fy2={0.75} />
        <Save />
        <Outro />
      </AbsoluteFill>
      <SideMascot />
      <OutroMascot />
      <Captions />
      <Brand />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,10,15,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/visualgo.wav")} />}
    </AbsoluteFill>
  );
};
