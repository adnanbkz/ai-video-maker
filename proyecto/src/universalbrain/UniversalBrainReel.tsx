// Reel "Meta quiere leerte la mente: Universal Brain Model" (2026-12-12), voz de Adnan.
// Fuentes: web oficial de Meta FAIR (aidemos.atmeta.com/universal-brain) y README de github.com/facebookresearch/universal-brain.
// Base: src/determinista (capturas reales con la frase marcada, mascota lateral). Ritmo tranquilo.
// Sin final de perfil (regla 2026-12-12): acaba ~1 s después de la última palabra con un fundido corto.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import timingJson from "../universalbrain.timing.json";
import envJson from "../universalbrain.env.json";
import { Timing, Word } from "../kit/motion";
import { SZ, MK } from "./assets";
import {
  Abs, Captions, Cross, DW, DTOP, GRAIN, MONO, RED, YEL, SANS, SideMascot, Side,
  clamp01, ease, makeAnchor, useDetailX, usePalette, useShow, useT, G, Easing,
} from "../flipper2/engine";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeAnchor(timing.words);
const END = timing.duration;
export const DURATION = END + 1.0;
const FPS = 30;
const r = (f: string) => staticFile(`universalbrain/${f}`);

// "71" + "%" en un solo subtítulo
const WORDS: Word[] = timing.words.reduce<Word[]>((acc, w) => {
  if (w.w === "%" && acc.length) {
    const p = acc[acc.length - 1];
    acc[acc.length - 1] = { ...p, w: `${p.w} %`, end: w.end };
  } else acc.push({ ...w });
  return acc;
}, []);

// ---------- tiempos (anclados a la voz real) ----------
const T = {
  mente: A("mente"),
  y1: A("y", 0),
  trece: A("13"),
  hasta: A("hasta"),
  cada: A("cada", 0),
  electro: A("electroencefalograma"),
  noSabia: A("no", 0),
  resonancia: A("resonancia"),
  esta: A("esta", 0),
  universal: A("universal"),
  cinco: A("cinco", 0),
  fijate: A("fijate"),
  gente: A("gente"),
  dentro: A("dentro"),
  solo: A("solo", 0),
  acierta: A("acierta"),
  n71: A("71"),
  letras: A("letras"),
  hecha: A("hecha"),
  n63: A("63"),
  vale: A("vale"),
  esa: A("esa"),
  aprende: A("aprende", 0),
  venga: A("venga", 0),
  asi: A("asi"),
  cinco2: A("cinco", 1),
  examen: A("examen"),
  n74: A("74"),
  gran: A("gran"),
  grande: A("grande"),
  mismo: A("mismo"),
  chatgpt: A("chatgpt"),
  ahora2: A("ahora", 1),
  eso2: A("eso", 1),
  publicado: A("publicado") - 0.18,
  version: A("version"),
  parte: A("parte"),
  y_solo: A("solo", 3),
  comercial: A("comercial"),
  noTe: A("te", 0) - 0.24,
  descifra: A("descifra"),
  pero2: A("pero", 1),
  soloUna: A("solo", 4),
  lentes: A("lentes"),
  avance: A("avance"),
  sigueme: A("sigueme"),
};
const CUTS = [T.hasta, T.esta, T.fijate, T.solo, T.esa, T.asi - 0.14, T.gran - 0.2, T.eso2, T.publicado, T.noTe, T.pero2, T.avance];

// lado de la mascota por bloque (la zona de detalle va al contrario)
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: T.esta, side: "R" },
  { at: T.solo, side: "L" },
  { at: T.esa, side: "R" },
  { at: T.gran - 0.2, side: "L" },
  { at: T.publicado, side: "R" },
  { at: T.pero2, side: "L" },
];
const GESTS: { at: number; g: G }[] = [
  { at: T.y1, g: "wave" },
  { at: T.hasta, g: "explain" },
  { at: T.electro, g: "point" },
  { at: T.esta, g: "explain" },
  { at: T.cinco, g: "point" },
  { at: T.fijate, g: "explain" },
  { at: T.n71, g: "point" },
  { at: T.vale, g: "shrug" },
  { at: T.esa, g: "explain" },
  { at: T.aprende, g: "point" },
  { at: T.cinco2, g: "cheer" },
  { at: T.gran, g: "explain" },
  { at: T.grande, g: "point" },
  { at: T.mismo, g: "explain" },
  { at: T.eso2, g: "shrug" },
  { at: T.version, g: "point" },
  { at: T.noTe, g: "shrug" },
  { at: T.pero2, g: "explain" },
  { at: T.avance, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const HOPS = [T.n71, T.cinco2];

// ---------- fondo oscuro con trazas de EEG muy tenues; cambia de tono por bloque (sin morados ni naranja) ----------
const PALS = [
  ["#05080d", "#0b1622", "#12324a"],
  ["#0a0d10", "#151b21", "#28323c"],
  ["#061014", "#0c222a", "#14485a"],
  ["#120707", "#240d0d", "#4d1919"],
  ["#120707", "#240d0d", "#4d1919"],
  ["#05080d", "#0b1622", "#12324a"],
  ["#07100a", "#10241a", "#1d4a33"],
  ["#0a0d10", "#151b21", "#28323c"],
  ["#0d0f14", "#1a1f2b", "#333c52"],
  ["#0d0f14", "#1a1f2b", "#333c52"],
  ["#061014", "#0c222a", "#14485a"],
  ["#05080d", "#0b1622", "#12324a"],
  ["#0a0d10", "#151b21", "#28323c"],
];
const Bg: React.FC = () => {
  const { t, frame } = useT();
  const [a, b, c] = usePalette(PALS, CUTS);
  const lines = [0, 1, 2, 3, 4, 5].map((i) => {
    const y0 = 260 + i * 290;
    const pts: string[] = [];
    for (let k = 0; k <= 60; k++) {
      const x = (k / 60) * 1080;
      const u = k * 0.55 + t * (0.9 + i * 0.17) + i * 7;
      const y = y0 + Math.sin(u) * 14 + Math.sin(u * 2.7 + i) * 7 + Math.sin(u * 6.1) * 3;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${a} 0%, ${b} 60%, ${c} 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {lines.map((p, i) => (
          <polyline key={i} points={p} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={2.5} />
        ))}
      </svg>
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.12, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ right: 52, top: 128, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.72)", letterSpacing: 0.5 }}>noticiasde.ia</Abs>
);

type Enter = "spring" | "zoom" | "left" | "right" | "up" | "drop";

// ---------- ventana de navegador con captura o grabación real, zoom centrado en la marca y recuadros exactos ----------
type Z = { at: number; mark?: number; s: number };
type Mk = { at: number; mark: number; to?: number };
const Shot: React.FC<{
  id: string; src: string; url: string; from: number; to: number; enter?: Enter; video?: number;
  x?: number; y?: number; w?: number; zooms?: Z[]; marks?: Mk[]; dark?: boolean; page?: string; footer?: React.ReactNode; vf?: string;
}> = ({ id, src, url, from, to, enter = "spring", video, x = 40, y = 215, w = 1000, zooms = [], marks = [], dark = true, page, footer, vf }) => {
  const s = useShow(from, to, enter);
  const { t } = useT();
  if (!s.vis) return null;
  const bar = 54;
  const [iw, ih] = SZ[id];
  const bh = (w * ih) / iw;
  const pageBg = page ?? (dark ? "#000" : "#fff");
  // estado de zoom: se encadena cada fotograma clave con una transición suave de 0,6 s
  let z = 1, tx = 0, ty = 0;
  zooms.forEach((k) => {
    const p = ease(t, k.at, 0.6, Easing.inOut(Easing.cubic));
    if (p <= 0) return;
    let nz = 1, ntx = 0, nty = 0;
    if (k.mark !== undefined && k.s > 1) {
      const m = MK[id][k.mark];
      const mx = (m[0] + m[2] / 2) * w;
      const my = (m[1] + m[3] / 2) * bh;
      nz = k.s;
      ntx = Math.min(0, Math.max(w - w * nz, w / 2 - mx * nz));
      nty = Math.min(0, Math.max(bh - bh * nz, bh / 2 - my * nz));
    }
    z += (nz - z) * p;
    tx += (ntx - tx) * p;
    ty += (nty - ty) * p;
  });
  return (
    <Abs style={{ left: x, top: y, width: w, opacity: s.op, transform: s.tr, transformOrigin: "50% 50%" }}>
      <div style={{ width: w, borderRadius: 22, overflow: "hidden", border: "2px solid rgba(255,255,255,0.14)", background: pageBg }}>
        <div style={{ height: bar, background: dark ? "#1b1e23" : "#e9eaee", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
          {["#ff5f57", "#ffbd2e", "#28c840"].map((col) => (
            <div key={col} style={{ width: 15, height: 15, borderRadius: 8, background: col }} />
          ))}
          <div style={{ flex: 1, marginLeft: 14, marginRight: 30, height: 34, borderRadius: 17, background: dark ? "#2a2e35" : "#fff", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: SANS, fontWeight: 600, fontSize: 22, color: dark ? "#b8bec7" : "#555" }}>{url}</div>
        </div>
        <div style={{ position: "relative", width: w, height: bh, overflow: "hidden", background: pageBg }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: w, height: bh, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
            {video !== undefined ? (
              <Sequence from={Math.round(from * FPS)} layout="none">
                <OffthreadVideo src={r(src)} startFrom={Math.round(video * FPS)} muted style={{ width: w, height: bh, display: "block", filter: vf }} />
              </Sequence>
            ) : (
              <Img src={r(src)} style={{ width: w, height: bh, display: "block" }} />
            )}
            {marks.map((mm, k) => {
              const m = MK[id][mm.mark];
              const mp = ease(t, mm.at, 0.25) * (mm.to ? 1 - ease(t, mm.to, 0.2) : 1);
              return mp > 0 ? (
                <div key={k} style={{ position: "absolute", left: m[0] * w - 7, top: m[1] * bh - 5, width: m[2] * w + 14, height: m[3] * bh + 10, border: `${4 / z}px solid ${RED}`, borderRadius: 8 / z, opacity: mp }} />
              ) : null;
            })}
          </div>
        </div>
        {footer}
      </div>
    </Abs>
  );
};

// ---------- tarjeta de detalle (al lado de la mascota), plana ----------
const Det: React.FC<{ from: number; to: number; enter?: Enter; w?: number; h?: number; y?: number; children: React.ReactNode; bg?: string }> = ({ from, to, enter = "spring", w = DW, h, y = 0, children, bg = "#000" }) => {
  const dx = useDetailX(SIDES);
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return (
    <Abs style={{ left: dx + (DW - w) / 2, top: DTOP + y, width: w, height: h, opacity: s.op, transform: s.tr }}>
      <div style={{ width: "100%", height: "100%", background: bg, borderRadius: 22, overflow: "hidden", position: "relative", border: "2px solid rgba(255,255,255,0.12)" }}>{children}</div>
    </Abs>
  );
};

// foto real con un rótulo pequeño abajo (sin pills)
const PhotoBox: React.FC<{ src: string; label?: string; pos?: string; from: number; style?: React.CSSProperties; dim?: number }> = ({ src, label, pos = "50% 50%", from, style, dim = 0 }) => {
  const { t } = useT();
  const z = 1.04 + 0.05 * clamp01((t - from) / 6);
  return (
    <div style={{ position: "relative", overflow: "hidden", background: "#111", ...style }}>
      <Img src={r(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, filter: dim ? `brightness(${1 - dim * 0.6}) saturate(${1 - dim * 0.6})` : undefined }} />
      {label ? (
        <div style={{ position: "absolute", left: 0, bottom: 0, padding: "8px 16px", background: "rgba(0,0,0,0.72)", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", borderTopRightRadius: 12 }}>{label}</div>
      ) : null}
    </div>
  );
};

// ---------- 2. cada aparato con su propia IA: fotos reales ----------
const DEV = [
  { src: "foto_eeg.jpg", label: "EEG", pos: "45% 40%" },
  { src: "foto_meg.jpg", label: "MEG", pos: "50% 52%" },
  { src: "foto_resonancia.jpg", label: "Resonancia", pos: "55% 55%" },
  { src: "foto_fnirs.jpg", label: "fNIRS", pos: "72% 40%" },
];
const Devices: React.FC = () => {
  const { t } = useT();
  const s = useShow(T.hasta, T.esta, "up");
  if (!s.vis) return null;
  const W = 1000, H = 760, gap = 12;
  const cw = (W - gap) / 2, ch = (H - gap) / 2;
  return (
    <Abs style={{ left: 40, top: 215, width: W, height: H, opacity: s.op, transform: s.tr }}>
      {DEV.map((d, i) => {
        const at = T.cada + i * 0.22;
        const p = ease(t, at, 0.35);
        const focus = i === 0 ? T.electro : i === 2 ? T.noSabia : 99;
        const dim = t > T.electro - 0.1 ? (t >= focus ? 0 : clamp01((t - T.electro + 0.1) / 0.3)) : 0;
        const on = t >= focus;
        return (
          <div key={d.src} style={{ position: "absolute", left: (i % 2) * (cw + gap), top: Math.floor(i / 2) * (ch + gap), width: cw, height: ch, opacity: p, transform: `scale(${0.94 + 0.06 * p})`, borderRadius: 18, overflow: "hidden", border: on ? `5px solid ${RED}` : "2px solid rgba(255,255,255,0.14)", boxSizing: "border-box" }}>
            <PhotoBox src={d.src} label={d.label} pos={d.pos} from={at} dim={dim} style={{ width: "100%", height: "100%" }} />
          </div>
        );
      })}
      {/* la IA del EEG no sabe leer la resonancia */}
      <Cross at={T.resonancia} size={190} x={(cw + gap) * 0.5} y={ch + gap + ch / 2} />
    </Abs>
  );
};

// ---------- 3. cinco aparatos (grabación de la web de Meta) con su nombre debajo ----------
const BRAINS = [
  { x: 0.113, l: "EEG", c: "#4F8DF7" },
  { x: 0.306, l: "MEG", c: "#2CC7A8" },
  { x: 0.498, l: "iEEG", c: "#9B7BF2" },
  { x: 0.691, l: "fMRI", c: "#EC5FA3" },
  { x: 0.883, l: "fNIRS", c: "#F0A23A" },
];
const BrainLabels: React.FC<{ w?: number }> = ({ w = 1000 }) => {
  const { t } = useT();
  const k = w / 1000;
  return (
    <div style={{ position: "relative", height: 74 * k, background: "#000" }}>
      {BRAINS.map((b, i) => {
        const p = ease(t, T.cinco + i * 0.2, 0.3);
        return (
          <div key={b.l} style={{ position: "absolute", left: b.x * w - 90, width: 180, top: 6 * k, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38 * k, color: b.c, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>{b.l}</div>
        );
      })}
    </div>
  );
};

// ---------- 8b. ChatGPT → el cerebro humano ----------
const LlmToBrain: React.FC = () => {
  const { t } = useT();
  const pa = ease(t, T.chatgpt - 0.45, 0.35);
  const pb = ease(t, T.ahora2, 0.4);
  return (
    <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <Img src={r("chatgpt.png")} style={{ width: 190, height: 190, filter: "invert(1)", opacity: pa, transform: `scale(${0.9 + 0.1 * pa})` }} />
      <svg width={110} height={40} style={{ opacity: pb }}>
        <path d="M4 20 H96 M80 6 L98 20 L80 34" stroke="#cfd6df" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Img src={r("cabeza.png")} style={{ width: 250, height: 228, objectFit: "cover", opacity: pb, transform: `scale(${0.9 + 0.1 * pb})`, filter: "brightness(1.6)" }} />
    </div>
  );
};

// ---------- 13. encuesta final, plana (sin sombras ni degradados) ----------
const PollCard: React.FC = () => {
  const s = useShow(T.avance - 0.05, DURATION + 1, "up");
  const { t } = useT();
  if (!s.vis) return null;
  const opts = ["Avance enorme", "Mucho humo"];
  return (
    <Abs style={{ left: 150, top: 380, width: 780, opacity: s.op, transform: s.tr }}>
      <div style={{ background: "#fff", borderRadius: 26, padding: "30px 30px 34px", fontFamily: SANS }}>
        <div style={{ fontWeight: 800, fontSize: 42, color: "#111", textAlign: "center", marginBottom: 22 }}>¿Avance enorme o mucho humo?</div>
        {opts.map((o, i) => {
          const p = ease(t, T.avance + 0.35 + i * 0.5, 0.3);
          return (
            <div key={o} style={{ height: 84, borderRadius: 16, border: "3px solid #d9dce2", marginTop: 16, display: "flex", alignItems: "center", padding: "0 28px", fontWeight: 800, fontSize: 36, color: "#111", opacity: p }}>{o}</div>
          );
        })}
      </div>
    </Abs>
  );
};

const Scenes: React.FC = () => {
  return (
    <>
      {/* 1. GANCHO: la portada real de Meta, con la cabeza que cambia de aparato */}
      <Shot id="hero" src="hero.mp4" video={0} url="aidemos.atmeta.com/universal-brain" from={0} to={T.hasta} enter="zoom" />
      <Det from={T.y1} to={T.hasta} h={DW * (SZ.data_titulo[1] / SZ.data_titulo[0]) + 40} y={40} enter="drop">
        <div style={{ padding: "20px 0" }}>
          <Img src={r("data_titulo.png")} style={{ width: DW, display: "block" }} />
        </div>
      </Det>

      {/* 2. Cada aparato tenía su propia IA; la del EEG no lee una resonancia */}
      <Devices />

      {/* 3. Universal Brain Model lee cinco tipos de escáner */}
      <Shot id="cerebros" src="cerebros.mp4" video={0.8} vf="brightness(1.7) contrast(1.1)" url="aidemos.atmeta.com/universal-brain" from={T.esta} to={T.fijate} enter="right" y={300} footer={<BrainLabels />} />
      <Det from={T.universal - 0.2} to={T.fijate} h={DW * (SZ.lockup[1] / SZ.lockup[0])} y={-10}>
        <Img src={r("lockup.png")} style={{ width: DW, display: "block" }} />
      </Det>

      {/* 4. RE-GANCHO: tecleando en español dentro de un escáner (MEG) */}
      <Abs style={{ left: 40, top: 215 }}>
        <MegBig />
      </Abs>
      <Shot
        id="tecleo" src="tecleo.mp4" video={0} url="aidemos.atmeta.com/universal-brain · Typing" from={T.solo} to={T.esa} enter="up" x={70} y={200} w={940}
        zooms={[{ at: T.solo + 0.7, mark: 2, s: 1.45 }, { at: T.n71 - 0.25, mark: 0, s: 2.3 }, { at: T.letras + 0.3, mark: 2, s: 1.45 }, { at: T.n63 - 0.3, mark: 1, s: 2.3 }, { at: T.vale, mark: 2, s: 1.45 }]}
        marks={[{ at: T.n71, mark: 0 }, { at: T.n63, mark: 1 }]}
      />
      <Det from={T.solo} to={T.esa} h={380} y={10} enter="drop">
        <PhotoBox src="foto_meg.jpg" label="MEG" pos="50% 50%" from={T.solo} style={{ width: "100%", height: "100%" }} />
      </Det>

      {/* 6. La clave: un solo modelo (encoder) para todos los aparatos */}
      <Shot id="diagrama" src="diagrama.png" url="aidemos.atmeta.com/universal-brain · Model" from={T.esa} to={T.asi - 0.14} enter="left" zooms={[{ at: T.esa + 0.5, mark: 2, s: 1.55 }]} marks={[{ at: T.aprende, mark: 0 }, { at: T.venga, mark: 1 }]} />
      <Det from={T.esa + 0.3} to={T.asi - 0.14} h={DW * (SZ.model_titulo[1] / SZ.model_titulo[0]) + 40} y={40} enter="drop">
        <div style={{ padding: "20px 0" }}>
          <Img src={r("model_titulo.png")} style={{ width: DW, display: "block" }} />
        </div>
      </Det>

      {/* 7. Primera en los cinco aparatos de NeuralBench, 74 pruebas */}
      <Shot
        id="results" src="results.png" url="aidemos.atmeta.com/universal-brain · Results" from={T.asi - 0.14} to={T.gran - 0.2} enter="right"
        zooms={[{ at: T.cinco2 - 0.5, mark: 2, s: 1.45 }, { at: T.examen - 0.1, mark: 6, s: 2.3 }]}
        marks={[0, 1, 2, 3, 4].map((k) => ({ at: T.cinco2 + k * 0.16, mark: k })).concat([{ at: T.n74, mark: 5 }])}
      />

      <Det from={T.asi} to={T.gran - 0.2} h={DW * (SZ.results_titulo[1] / SZ.results_titulo[0]) + 40} y={40} enter="drop">
        <div style={{ padding: "20px 0" }}>
          <Img src={r("results_titulo.png")} style={{ width: DW, display: "block" }} />
        </div>
      </Det>

      {/* 8. Escala: cuanto más grande, mejor (como los modelos de lenguaje) */}
      <Shot id="escala" src="escala.png" url="aidemos.atmeta.com/universal-brain · Model" from={T.gran - 0.2} to={T.eso2} enter="up" y={260} zooms={[{ at: T.grande - 0.3, mark: 0, s: 1.8 }]} />
      <Det from={T.grande - 0.3} to={T.chatgpt - 0.5} h={DW * (SZ.escala_titulo[1] / SZ.escala_titulo[0]) + 36} y={60} enter="drop">
        <div style={{ padding: "18px 0" }}>
          <Img src={r("escala_titulo.png")} style={{ width: DW, display: "block" }} />
        </div>
      </Det>
      <Det from={T.chatgpt - 0.5} to={T.eso2} h={300} y={20} enter="up" bg="#0b0d10">
        <LlmToBrain />
      </Det>

      {/* 9. Herramienta de investigación */}
      <Shot id="conclusion" src="conclusion.png" url="aidemos.atmeta.com/universal-brain" from={T.eso2} to={T.publicado} enter="left" y={330} />

      {/* 10. Primera versión (v0.1), con parte de los datos, y solo uso no comercial (README real) */}
      <Shot
        id="gh_model" src="gh_model.png" url="github.com/facebookresearch/universal-brain" from={T.publicado} to={T.noTe} enter="right" dark={false}
        zooms={[{ at: T.version - 0.35, mark: 0, s: 2.2 }, { at: T.parte - 0.45, mark: 1, s: 2.2 }]}
        marks={[{ at: T.version, mark: 0 }, { at: T.parte - 0.15, mark: 1 }]}
      />
      <Det from={T.y_solo - 0.25} to={T.noTe} h={DW * (SZ.gh_licencia[1] / SZ.gh_licencia[0]) + 40} y={40} enter="drop" bg="#fff">
        <LicenseLine />
      </Det>

      {/* 11. No lee la mente: patrones en experimentos de laboratorio */}
      <Abs style={{ left: 40, top: 215 }}>
        <LabBig />
      </Abs>

      {/* 12. Un futuro con un solo modelo que lee el cerebro a través de muchas lentes */}
      <Shot id="hero" src="hero.mp4" video={5} url="aidemos.atmeta.com/universal-brain" from={T.pero2} to={T.avance - 0.05} enter="zoom" />
      <CerebrosDet />

      {/* 13. Pregunta final */}
      <PollCard />
    </>
  );
};

const CerebrosDet: React.FC = () => {
  const from = T.soloUna - 0.3;
  const h = (DW * SZ.cerebros[1]) / SZ.cerebros[0];
  return (
    <Det from={from} to={T.avance - 0.05} h={h + 52} y={70}>
      <Sequence from={Math.round(from * FPS)} layout="none">
        <OffthreadVideo src={r("cerebros.mp4")} startFrom={Math.round(2 * FPS)} muted style={{ width: DW, height: h, display: "block", filter: "brightness(1.7) contrast(1.1)" }} />
      </Sequence>
      <BrainLabels w={DW} />
    </Det>
  );
};

const MegBig: React.FC = () => {
  const s = useShow(T.fijate, T.solo, "up");
  if (!s.vis) return null;
  return (
    <div style={{ width: 1000, height: 760, borderRadius: 22, overflow: "hidden", border: "2px solid rgba(255,255,255,0.14)", opacity: s.op, transform: s.tr }}>
      <PhotoBox src="foto_meg.jpg" label="MEG" pos="50% 52%" from={T.fijate} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

const LabBig: React.FC = () => {
  const s = useShow(T.noTe, T.pero2, "up");
  if (!s.vis) return null;
  return (
    <div style={{ width: 1000, height: 760, borderRadius: 22, overflow: "hidden", border: "2px solid rgba(255,255,255,0.14)", opacity: s.op, transform: s.tr }}>
      <PhotoBox src="foto_fnirs.jpg" label="fNIRS · laboratorio" pos="70% 45%" from={T.noTe} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

const LicenseLine: React.FC = () => {
  const { t } = useT();
  const [iw, ih] = SZ.gh_licencia;
  const h = (DW * ih) / iw;
  const m = MK.gh_licencia[0];
  const p = ease(t, T.comercial - 0.1, 0.25);
  return (
    <div style={{ position: "relative", width: DW, height: h, marginTop: 20 }}>
      <Img src={r("gh_licencia.png")} style={{ width: DW, height: h, display: "block" }} />
      {p > 0 ? <div style={{ position: "absolute", left: m[0] * DW - 7, top: m[1] * h - 5, width: m[2] * DW + 14, height: m[3] * h + 10, border: `4px solid ${RED}`, borderRadius: 8, opacity: p }} /> : null}
    </div>
  );
};

export const UniversalBrainReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.08), clamp01((DURATION - t) / 0.5));
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.012, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.005 + kick})`;
  return (
    <AbsoluteFill style={{ background: "#05080d", overflow: "hidden" }}>
      <Bg />
      <Brand />
      <AbsoluteFill style={{ transform: cam }}>
        <Scenes />
      </AbsoluteFill>
      <SideMascot sides={SIDES} gests={GESTS} env={ENV} hops={HOPS} enterAt={T.y1} until={DURATION + 1} />
      <Captions
        words={WORDS}
        sides={SIDES}
        hideAfter={END + 0.2}
        hookUntil={T.y1}
        accent={YEL}
        keys={["mente", "13", "electroencefalograma", "resonancia", "cinco", "español", "71 %", "63", "clave", "neuralbench", "74", "grande", "chatgpt", "investigacion", "comercial", "laboratorio", "lentes"]}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.3))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {withAudio ? <Audio src={staticFile("mix/universalbrain.wav")} /> : null}
    </AbsoluteFill>
  );
};
