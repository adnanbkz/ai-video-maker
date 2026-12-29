// Reel speedy: el prompt de Theo para conservar el historial y el límite de 30 días de Claude Code (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_historialclaude.mjs
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import timingJson from "./timing.json";

type Wd = { w: string; start: number; end: number; line: number };
type V3 = [number, number, number];
const timing = timingJson as { duration: number; placeholder?: boolean; words: Wd[] };
export const DURATION = timing.duration + 1.2;

// Anclas por palabra. `S(palabra, atrás)` devuelve el inicio de la frase: `atrás` palabras antes del ancla.
const A = makeA(timing.words);
const S = (word: string, back = 0, n = 0) => {
  const alts = word.split("|").map(norm);
  let seen = 0;
  const i = timing.words.findIndex((w) => alts.includes(norm(w.w)) && seen++ === n);
  if (i < 0) throw new Error(`Palabra no encontrada: ${word}`);
  return timing.words[Math.max(0, i - back)].start - 0.15;
};
const numOr = (alts: string, fallback: () => number) => (timing.words.some((w) => alts.split("|").includes(norm(w.w))) ? A(alts) : fallback());

const T = {
  aviso: S("avisar", 4),
  post: S("prompt", 4),
  prompt: S("pide", 1),
  mejora: S("otros"),
  ajuste: S("ajuste", 7),
  ejemplo: S("ejemplo", 1),
  cero: S("pongas", 2),
  escritorio: S("escritorio", 6),
  riesgo: S("riesgo", 6),
  cifra: S("documentacion", 1),
  comando: S("comando", 2),
  clave: A("clave"),
  pregunta: S("entonces"),
  justo: A("solo"),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};
const N365 = numOr("365|trescientos", () => T.ejemplo + 0.8);

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const GREEN = "#3DDC97";
const RED = "#FF5C6C";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  "30": RED, avisar: RED, seis: BLUE, "365": GREEN, cero: RED, error: RED, riesgo: AMBER, cifrar: AMBER, clave: AMBER,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NAMES = ["aviso", "post", "prompt", "defecto", "cero", "escritorio", "cifrado"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("historialclaude assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`historialclaude/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga historialclaude/${n}.png`))),
      );
    Promise.all([...NAMES.map(load), document.fonts.load("800 40px Inter"), document.fonts.load("500 30px 'JetBrains Mono'"), document.fonts.load("700 30px 'JetBrains Mono'")])
      .then((list) => {
        setTexs(Object.fromEntries(NAMES.map((n, i) => [n, list[i]])) as Texs);
        continueRender(h);
      })
      .catch((e) => cancelRender(e));
  }, [h]);
  return texs;
};

// ---------- escenas ----------
// D = 8: 1 unidad ≈ 330 px; y = 0 cae en el píxel 960.
// box = [ancho, alto máximo, borde superior]. La torre se encaja sola en el hueco que queda debajo.
// n = discos máximos de la escena, max = escala máxima, x = desplazamiento, foot = límite inferior.
type Sc = { at: number; img?: Name | "config"; box?: V3; rot?: number; top?: number; foot?: number; n: number; max: number; x?: number; cam: V3; cam2: V3 };
const SC: Sc[] = [
  { at: -1, top: 0.62, foot: -1.6, n: 12, max: 1.3, cam: [-0.15, 1.3, 7.9], cam2: [0.1, 1.5, 8.4] },
  { at: T.aviso, img: "aviso", box: [2.6, 1.65, 1.47], rot: 0.14, n: 8, max: 0.8, cam: [-0.1, 0.3, 8.3], cam2: [-0.04, 0.3, 8.1] },
  { at: T.post, img: "post", box: [2.8, 1, 1.42], rot: -0.14, n: 6, max: 1.15, cam: [0, 0.3, 8.1], cam2: [0.1, 0.4, 8.1] },
  { at: T.prompt, img: "prompt", box: [2.7, 1.5, 1.47], rot: 0.14, n: 6, max: 1, cam: [-0.08, 0.3, 8.35], cam2: [-0.02, 0.3, 8.05] },
  { at: T.mejora, top: 1.35, n: 10, max: 1.35, cam: [-0.15, 1.2, 8.1], cam2: [0.3, 1.6, 8.1] },
  { at: T.ajuste, img: "defecto", box: [2.7, 1.15, 1.47], rot: 0.14, n: 7, max: 1.05, cam: [0.1, 0.4, 8.05], cam2: [0.06, 0.2, 8.2] },
  { at: T.ejemplo, img: "config", box: [2.75, 0.65, 0.86], rot: -0.08, foot: -1.62, n: 11, max: 1.1, cam: [-0.06, 0.3, 8.25], cam2: [-0.02, 0.4, 8.05] },
  { at: T.cero, img: "cero", box: [2.8, 1.05, 1.47], rot: 0.14, n: 9, max: 1.1, cam: [0.02, 0.3, 8.1], cam2: [-0.1, 0.3, 8.1] },
  { at: T.escritorio, img: "escritorio", box: [2.8, 1.3, 1.47], rot: -0.12, n: 8, max: 1.1, cam: [0.06, 0.3, 8.3], cam2: [0, 0.3, 8.1] },
  { at: T.riesgo, top: 1.45, n: 8, max: 1.3, cam: [-0.1, 1.0, 6.9], cam2: [0, 1.5, 8.5] },
  { at: T.cifra, img: "cifrado", box: [2.9, 1.7, 1.47], rot: 0.12, n: 8, max: 0.9, cam: [-0.08, 0.3, 8.2], cam2: [0.06, 0.3, 8.05] },
  { at: T.comando, top: 1.3, n: 8, max: 0.9, x: -0.6, cam: [0, 1.2, 8.5], cam2: [-0.1, 1.5, 8.4] },
  { at: T.pregunta, top: 1.4, n: 12, max: 1.3, cam: [0.15, 1.5, 8.5], cam2: [0.05, 1.3, 8.05] },
  { at: T.cta, top: 1.4, n: 11, max: 1.35, cam: [-0.2, 1.3, 8.1], cam2: [0.25, 1.6, 8.3] },
];
const idx = (t: number) => SC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const endOf = (i: number) => SC[i + 1]?.at ?? DURATION;
const camOf = (i: number, t: number): V3 => {
  const a = Math.max(0, SC[i].at);
  const d = i === 9 ? 1.2 : endOf(i) - a;
  return mix3(SC[i].cam, SC[i].cam2, io(t, a, d));
};

const placeCam = (cam: THREE.PerspectiveCamera, t: number) => {
  const i = idx(t);
  const [ang, h, d] = i === 0 ? camOf(0, t) : mix3(camOf(i - 1, t), camOf(i, t), io(t, SC[i].at, 0.9));
  const hit = [N365, T.cero + 0.3].find((s) => t > s && t < s + 0.35);
  const sh = hit !== undefined ? (1 - (t - hit) / 0.35) * 0.04 : 0;
  cam.fov = 40;
  cam.aspect = 1080 / 1920;
  cam.position.set(Math.sin(ang) * d + Math.sin(t * 0.6) * 0.06 + Math.sin(t * 83) * sh, h + Math.cos(t * 0.8) * 0.05 + Math.cos(t * 71) * sh, Math.cos(ang) * d);
  cam.lookAt(0, 0, 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};
const projCam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 100);
const toPx = (p: V3, t: number) => {
  placeCam(projCam, t);
  const v = new THREE.Vector3(...p).project(projCam);
  return [(v.x + 1) * 540, (1 - v.y) * 960];
};

// ---------- texturas dibujadas ----------
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
const radial = (inner: string) =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// ---------- fondo: suelo en perspectiva y polvo ----------
const Backdrop: React.FC<{ t: number; tint: string }> = ({ t, tint }) => {
  const grid = useMemo(() => canvasTex(1024, 1024, (c) => {
    c.strokeStyle = "rgba(120,170,220,0.38)";
    c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 48) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.moveTo(0, i); c.lineTo(1024, i); c.stroke();
    }
    const g = c.createRadialGradient(512, 512, 50, 512, 512, 500);
    g.addColorStop(0, "#000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
  }), []);
  const glow = useMemo(() => radial("rgba(255,255,255,0.9)"), []);
  return (
    <group>
      <sprite position={[0, 0, -6]} scale={[9, 12, 1]}>
        <spriteMaterial map={glow} color={tint} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <mesh rotation={[-1.25, 0, 0]} position={[0, -3.3, -4]}>
        <planeGeometry args={[16, 16]} />
        <meshBasicMaterial map={grid} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[(i % 2 ? 1 : -1) * (2.5 + rnd(i, 3) * 2.5), -2.6 + rnd(i, 5) * 1.5, -3 - rnd(i, 4) * 6]}>
          <cylinderGeometry args={[0.35, 0.35, 3 + rnd(i, 5) * 3, 20]} />
          <meshStandardMaterial color="#12293A" roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: 36 }, (_, i) => (
        <sprite key={i} position={[(rnd(i, 1) - 0.5) * 6, ((rnd(i, 2) * 8 + t * 0.06) % 8) - 4, -1.5 - rnd(i, 4) * 3]} scale={[0.07, 0.07, 1]}>
          <spriteMaterial map={glow} color="#8FC0EE" transparent opacity={0.12 + 0.12 * Math.sin(t + i)} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

// ---------- pantalla con la captura real ----------
const fit = (tex: THREE.Texture, box: V3) => {
  const img = tex.image as { width: number; height: number };
  const ar = img.width / img.height;
  const w = Math.min(box[0], box[1] * ar);
  return { w, h: w / ar };
};
const panelGeo = (tex: THREE.Texture, i: number, t: number, box: V3 = SC[i].box!) => {
  const s = SC[i];
  const { w, h } = fit(tex, box);
  const kin = ease(t, s.at - 0.05, 0.45);
  const kout = ease(t, endOf(i) - 0.2, 0.25, Easing.in(Easing.cubic));
  // Las pantallas entran por la derecha y salen por la izquierda.
  const pos: V3 = [(1 - kin - kout) * 3, box[2] - h / 2, -(1 - kin + kout) * 1.5];
  const rot: V3 = [0, (s.rot ?? 0) - (1 - kin) * 1.1 + kout * 1.1 + Math.sin(t * 0.5) * 0.03, 0];
  return { w, h, pos, rot, on: t > s.at - 0.05 && kout < 1 };
};

const Panel: React.FC<{ i: number; t: number; tex: THREE.Texture; box?: V3 }> = ({ i, t, tex, box }) => {
  const g = panelGeo(tex, i, t, box);
  const { w, h } = g;
  const body = useMemo(() => new RoundedBoxGeometry(w + 0.12, h + 0.12, 0.1, 4, 0.045), [w, h]);
  if (!g.on) return null;
  return (
    <group position={g.pos} rotation={g.rot}>
      <mesh geometry={body} position={[0, 0, -0.055]}>
        <meshStandardMaterial color="#35506A" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ---------- el objeto: torre de sesiones ----------
const metal = { color: "#9FB2C3", roughness: 0.3, metalness: 0.45, emissive: "#16242F" };
const MAX = 14;
type Disc = { col: string; out?: number; hot?: boolean };

const STEP = 0.135;
const OPEN = 0.1; // separación extra de la vista explotada
const TILT = 0.24; // la torre se inclina hacia la cámara para que se vean las caras de los discos
const discY = (k: number, gap = 0) => 0.12 + k * (STEP + gap);

type Lay = V3[]; // por escena: [x, y de la base, escala]
const layout = (texs: Texs, cfg: THREE.Texture): Lay =>
  SC.map((s) => {
    const tex = s.img === "config" ? cfg : s.img ? texs[s.img] : null;
    const top = tex ? s.box![2] - fit(tex, s.box!).h - 0.16 : s.top!;
    const foot = s.foot ?? -1.28;
    const e = TILT + Math.max(s.cam[1], s.cam2[1]) / 8;
    const c = Math.cos(e), k = Math.sin(e);
    // Altura que ocupa la torre en pantalla a escala 1, por encima y por debajo del origen.
    const up = (discY(s.n - 1, s.at === T.riesgo ? OPEN : 0) + 0.06) * c + 0.78 * k;
    const down = 0.14 * c + 0.82 * k;
    const sc = Math.min(s.max, (top - foot) / (up + down));
    return [s.x ?? 0, (top + foot) / 2 - ((up - down) / 2) * sc, sc];
  });
// Punto local de la torre → mundo, teniendo en cuenta la inclinación.
const tilt = ([x, y, s]: V3, lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(TILT), k = Math.sin(TILT);
  return [x + lx * s, y + (ly * c - lz * k) * s, (ly * k + lz * c) * s];
};

// n = número de discos (puede ser fraccionario); cada disco es una sesión.
const Tower: React.FC<{ t: number; at: V3; n: number; disc: (k: number) => Disc; gap?: number; scan?: number; scanCol?: string }> = ({ t, at, n, disc, gap = 0, scan = -1, scanCol = BLUE }) => {
  const base = useMemo(() => new THREE.LatheGeometry([[0, -0.14], [0.82, -0.14], [0.9, -0.08], [0.9, -0.02], [0.84, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 64), []);
  const shadow = useMemo(() => radial("rgba(0,0,0,0.85)"), []);
  const geo = useMemo(() => ({
    body: new THREE.CylinderGeometry(0.72, 0.72, 0.075, 48),
    rim: new THREE.TorusGeometry(0.72, 0.016, 8, 64),
    arc: new THREE.RingGeometry(0.4, 0.6, 32, 1, 0, Math.PI * 1.2),
  }), []);
  const step = STEP + gap;
  return (
    <group position={[at[0], at[1], 0]} scale={at[2]} rotation={[TILT, 0, 0]}>
      <mesh geometry={base}><meshStandardMaterial color="#2B4155" roughness={0.4} metalness={0.3} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}><planeGeometry args={[3.4, 3.4]} /><meshBasicMaterial map={shadow} transparent depthWrite={false} /></mesh>
      <mesh position={[0, (n * step) / 2, 0]}><cylinderGeometry args={[0.16, 0.16, Math.max(0.01, n * step + 0.12), 20]} /><meshStandardMaterial {...metal} /></mesh>
      {Array.from({ length: MAX }, (_, k) => {
        const d = disc(k);
        const v = clamp01(n - k);
        if (v <= 0.01) return null;
        const y = 0.12 + k * step;
        const lit = scan >= 0 ? clamp01(1 - Math.abs(y - scan) / 0.2) : 0;
        return (
          <group key={k} position={[d.out ?? 0, y + (1 - v) * 0.25, (d.out ?? 0) * 0.2]} rotation={[0, t * 0.5 + k * 1.7, 0]} scale={[0.4 + 0.6 * v, 1, 0.4 + 0.6 * v]}>
            <mesh geometry={geo.body}><meshStandardMaterial color={lit > 0.3 ? (scanCol === RED ? "#D9606C" : "#6FA6DE") : d.hot ? d.col : "#3B5670"} roughness={0.32} metalness={0.35} emissive={d.col} emissiveIntensity={(d.hot ? 0.35 : 0.08) + lit * 0.25} /></mesh>
            <mesh geometry={geo.rim} rotation={[-Math.PI / 2, 0, 0]}><meshBasicMaterial color={d.col} toneMapped={false} /></mesh>
            <mesh geometry={geo.arc} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><meshBasicMaterial color={d.col} transparent opacity={0.55} /></mesh>
          </group>
        );
      })}
      {scan >= 0 && (
        <group position={[0, scan, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh><torusGeometry args={[0.84, 0.025, 10, 64]} /><meshBasicMaterial color={scanCol} toneMapped={false} /></mesh>
          <mesh><circleGeometry args={[0.84, 48]} /><meshBasicMaterial color={scanCol} transparent opacity={0.15} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        </group>
      )}
    </group>
  );
};

const towerAt = (L: Lay, t: number): V3 => {
  const i = idx(t);
  return i === 0 ? L[0] : mix3(L[i - 1], L[i], io(t, SC[i].at - 0.15, 0.55));
};
const LEAK = 4;
const OUT = 1.25;
// Cuántas sesiones quedan en cada momento.
const count = (t: number) => {
  if (t < T.post) return mix(12, 6, clamp01((t - 0.3) / (T.post - 0.8)));
  if (t < T.mejora) return 6;
  if (t < T.ajuste) return mix(6, 10, ease(t, T.mejora + 0.1, 0.8));
  if (t < T.ejemplo) return mix(10, 7, io(t, T.ajuste - 0.3, 0.5));
  if (t < T.cero - 0.3) return mix(7, 11, io(t, N365 - 0.8, 0.9));
  if (t < T.escritorio - 0.2) return mix(11, 5, io(t, T.cero - 0.3, 0.6));
  if (t < T.riesgo) return mix(5, 8, ease(t, T.escritorio + 0.5, 0.9));
  if (t < T.pregunta) return 8;
  if (t < T.cta - 0.2) return t < T.justo - 0.3 ? mix(8, 12, io(t, T.pregunta, 0.7)) : mix(12, 7, io(t, T.justo - 0.3, 0.8));
  return mix(7, 11, io(t, T.cta, 1.2));
};

const configTex = () => canvasTex(1200, 280, (c) => {
  c.fillStyle = "#0E1C26";
  c.fillRect(0, 0, 1200, 280);
  c.font = "500 50px 'JetBrains Mono'";
  c.fillStyle = "rgba(225,235,245,0.7)";
  c.fillText("~/.claude/settings.json", 90, 100);
  c.font = "700 70px 'JetBrains Mono'";
  c.fillStyle = "#FFFFFF";
  c.fillText('"cleanupPeriodDays":', 90, 215);
  c.fillStyle = GREEN;
  c.fillText("365", 90 + c.measureText('"cleanupPeriodDays": ').width, 215);
});

type Assets = { texs: Texs; cfg: THREE.Texture; L: Lay };
const gapAt = (t: number) => OPEN * io(t, T.riesgo + 0.15, 0.7) * (1 - io(t, T.cifra - 0.4, 0.4));
const outAt = (t: number) => OUT * io(t, T.clave - 0.7, 0.7) * (1 - io(t, T.pregunta - 0.3, 0.3));

const World: React.FC<Assets> = ({ texs, cfg, L }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  const i = idx(t), at = towerAt(L, t), n = count(t);
  const risky = t >= T.riesgo && t < T.pregunta;
  const disc = (k: number): Disc => {
    if (i <= 1 && k >= Math.floor(n) - 1) return { col: RED };
    if (i === 3 && t > T.prompt + 1.5) return { col: GREEN };
    if (i === 6 && k >= 7) return { col: GREEN };
    if (i === 7 && t > T.cero - 0.3) return { col: RED };
    if (i === 8 && t > T.escritorio + 0.5) return { col: GREEN };
    if (risky && k === LEAK && t > T.riesgo + 0.9) return { col: AMBER, out: outAt(t), hot: true };
    if (t < T.cta && t > T.justo) return { col: GREEN };
    return { col: BLUE };
  };
  const tint = i <= 1 || i === 7 ? "#6A2230" : risky ? "#6A4A1C" : i === 6 || i === 8 ? "#1C5E48" : "#1D5C8F";
  const span = discY(n - 1);
  const scan = i <= 1 ? discY(n - 1) : i === 4 ? 0.1 + span * (0.5 + 0.5 * Math.cos((t - T.mejora) * 2.2)) : -1;
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 10, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 3, -3]} intensity={2.4} color="#7FDBDA" />
      <Backdrop t={t} tint={tint} />
      {SC.map((s, j) => s.img && t > s.at - 0.1 && t < endOf(j) + 0.2 && <Panel key={j} i={j} t={t} tex={s.img === "config" ? cfg : texs[s.img]} />)}
      <Tower t={t} at={at} n={n} disc={disc} gap={gapAt(t)} scan={scan} scanCol={i <= 1 ? RED : BLUE} />
    </>
  );
};

// ---------- capa 2D anclada al 3D ----------
type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, L: Lay) => V3; pos?: [number, number]; col?: string };
// Borde delantero izquierdo del pedestal, o de un disco concreto.
const onBase = (t: number, L: Lay) => tilt(towerAt(L, t), -0.62, 0, 0.62);
const onDisc = (k: number, side: number, dx: (t: number) => number) => (t: number, L: Lay) => tilt(towerAt(L, t), side * 0.6 + dx(t), discY(k, gapAt(t)), 0.4 + dx(t) * 0.2);
const LOW: [number, number] = [380, 1425];
const LABELS: Lab[] = [
  { a: T.aviso + 0.4, b: T.post, txt: "BORRA SIN AVISAR", sub: "docs de Claude Code", at: onBase, col: RED },
  { a: T.post + 0.45, b: T.prompt, txt: "@THEO", sub: "29 dic, 06:48 (Madrid)", at: onBase },
  { a: T.prompt + 0.45, b: T.mejora, txt: "6 MESES MÍNIMO", sub: "su prompt del 24 dic", at: onBase },
  { a: T.mejora + 0.9, b: T.ajuste, txt: "AUDITA EL HISTORIAL", sub: "consumo y esperas", at: onBase },
  { a: T.ajuste + 0.45, b: T.ejemplo, txt: "30 DÍAS POR DEFECTO", sub: "~/.claude/settings.json", at: onBase },
  { a: T.cero + 0.4, b: T.escritorio, txt: "MÍNIMO: 1 DÍA", sub: "0 da error", at: onBase, col: RED },
  { a: T.escritorio + 0.7, b: T.riesgo, txt: "APP DE ESCRITORIO", sub: "exenta por defecto", at: onBase, col: GREEN },
  { a: T.riesgo + 1.0, b: T.cifra, txt: "MÁS DÍAS", sub: "más datos guardados", at: onDisc(LEAK, -1, () => 0), pos: [220, 1425], col: AMBER },
  { a: T.cifra + 0.45, b: T.comando, txt: "SIN CIFRAR", sub: "docs de Claude Code", at: onBase, col: AMBER },
  { a: T.clave, b: T.pregunta, txt: "UNA CLAVE GUARDADA", sub: "ejemplo documentado", at: onDisc(LEAK, 0.2, outAt), pos: [400, 1425], col: AMBER },
  { a: T.justo, b: T.cta, txt: "A TU MEDIDA", sub: "recomendación del vídeo", at: onBase, col: GREEN },
  { a: T.cta + 1.2, b: T.cierre + 2.6, txt: "REVISA TU AJUSTE", sub: "cleanupPeriodDays", at: onBase },
];

const Labels: React.FC<{ L: Lay }> = ({ L }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {LABELS.map((l, i) => {
        const o = win(t, l.a, l.b - 0.2, 0.15);
        if (o <= 0.01) return null;
        const [ax, ay] = toPx(l.at(t, L), t);
        const line = ease(t, l.a + 0.05, 0.2), txt = ease(t, l.a + 0.2, 0.2);
        const [x, y] = l.pos ?? LOW;
        const col = l.col ?? "#FFFFFF";
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 1px 4px #000)" }}>
              <line x1={ax} y1={ay} x2={mix(ax, x, line)} y2={mix(ay, y + 18, line)} stroke="#fff" strokeOpacity={0.85} strokeWidth={2.5} />
              <circle cx={ax} cy={ay} r={7} fill={col} />
            </svg>
            <Abs style={{ left: x + 14, top: y, fontFamily: MONO, whiteSpace: "nowrap", opacity: txt, textShadow: "0 0 4px #000, 0 2px 12px #000", background: "rgba(5,14,20,0.72)", boxShadow: "0 0 24px 18px rgba(5,14,20,0.72)", borderRadius: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 31, lineHeight: "36px", letterSpacing: 2, color: col }}>{l.txt}</div>
              <div style={{ fontWeight: 500, fontSize: 26, color: "rgba(225,235,245,0.85)", marginTop: 4 }}>{l.sub}</div>
            </Abs>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

const Counter: React.FC = () => {
  const { t } = useT();
  const items = [
    { a: -1, b: T.aviso, n: 30, cap: "días sin usar una sesión", note: "valor por defecto en Claude Code", col: RED, size: 180 },
    { a: T.ejemplo, b: T.cero, n: mix(30, 365, ease(t, N365 - 0.7, 0.7)), cap: "días · ejemplo de un año", note: "", col: GREEN, size: 140 },
  ];
  return (
    <>
      {items.map((c) => {
        const o = win(t, c.a, c.b - 0.05, 0.12);
        if (o <= 0.01) return null;
        return (
          <Abs key={c.cap} style={{ top: 440, width: 1080, textAlign: "center", opacity: o, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: c.size, lineHeight: 1, letterSpacing: -4, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{Math.round(c.n)}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: c.col, marginTop: 10 }}>{c.cap}</div>
            {c.note && <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 28, color: "rgba(225,235,245,0.85)", marginTop: 6 }}>{c.note}</div>}
          </Abs>
        );
      })}
    </>
  );
};

// ---------- subtítulos ----------
const chunks = (() => {
  const out: Wd[][] = [];
  const lines: Wd[][] = [[]];
  timing.words.forEach((w, i) => {
    if (i > 0 && w.line !== timing.words[i - 1].line && lines[lines.length - 1].length) lines.push([]);
    lines[lines.length - 1].push(w);
    if (/[.?!…]$/.test(w.w)) lines.push([]);
  });
  // Cada frase se reparte en trozos de tamaño parecido para no dejar una palabra suelta.
  for (const ws of lines) {
    const len = ws.reduce((n, w) => n + w.w.length + 1, 0);
    const parts = Math.ceil(len / 32);
    let acc = 0, part = 0, cur: Wd[] = [];
    for (const w of ws) {
      const mid = Math.min(parts - 1, Math.floor(((acc + w.w.length / 2) * parts) / len));
      if (mid > part && cur.length) {
        out.push(cur);
        cur = [];
        part = mid;
      }
      cur.push(w);
      acc += w.w.length + 1;
    }
    if (cur.length) out.push(cur);
  }
  return out;
})();

const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `2.5px solid ${col}` } as React.CSSProperties} />
);

const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs key={i} style={{ top: 285, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 10, columnGap: 14 }}>
      {c.map((w, k) => {
        const shown = t >= w.start - 0.03;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        return (
          <span key={k} style={{ visibility: shown ? "visible" : "hidden", position: "relative", fontFamily: SANS, fontWeight: curr || key ? 800 : 600, fontSize: 54, letterSpacing: -0.5, color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)", padding: key ? "0 10px" : 0, background: key ? `${key}30` : "transparent", outline: key ? `2.5px solid ${key}` : "none", textShadow: "0 3px 14px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>
            {w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "")}
            {key ? ["left", "right"].flatMap((x) => ["top", "bottom"].map((y) => <Corner key={x + y} x={x} y={y} col={key} />)) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const HistorialclaudeReel: React.FC = () => {
  const texs = useAssets();
  const assets = useMemo<Assets | null>(() => {
    if (!texs) return null;
    const cfg = configTex();
    return { texs, cfg, L: layout(texs, cfg) };
  }, [texs]);
  const { t, frame } = useT();
  const fade = clamp01((t - (timing.words[timing.words.length - 1].end + 1)) / 0.7) * 0.6;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {assets ? (
        <>
          <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 40, near: 0.1, far: 60 }} style={{ position: "absolute", left: 0, top: 0 }}>
            <World {...assets} />
          </ThreeCanvas>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,14,20,0.9) 0%, rgba(5,14,20,0.7) 18%, rgba(5,14,20,0) 25%, rgba(5,14,20,0) 74%, rgba(5,14,20,0.7) 100%)" }} />
          <Labels L={assets.L} />
          <Counter />
        </>
      ) : null}
      <Captions />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr-historialclaude"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-historialclaude)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};
