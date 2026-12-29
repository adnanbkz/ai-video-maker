// Reel speedy: Theo responde sobre el gasto de tokens de T3 Code frente a Codex (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_t3codextokens.mjs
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

const T = {
  post: S("theo", 1),
  cifras: S("10.000", 6),
  casos: S("cuatro", 1),
  version: S("medicion", 3),
  harness: S("sustituye", 4),
  cuenta: S("cuenta", 3),
  consumo: S("consumo", 5),
  uso: S("uso", 4),
  cache: S("cache", 1, 1),
  barato: S("barato", 8),
  pct: S("95", 5),
  repite: S("repite"),
  compara: S("compara"),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const GREEN = "#3DDC97";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  "10.000": BLUE, "11.000": AMBER, "90.000": AMBER, cache: GREEN, "95": GREEN, "%": GREEN,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NAMES = ["post", "harness", "precio", "cuenta", "uso", "cache"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("t3codextokens assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`t3codextokens/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga t3codextokens/${n}.png`))),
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
// pose: "full" balanza entera, "low" recogida bajo la captura, "none" oculta.
type Pose = "full" | "low" | "none";
type Sc = { at: number; img?: Name; box?: [number, number]; rot?: number; pose?: Pose; cam: V3; cam2: V3; fast?: boolean };
const SC: Sc[] = [
  { at: -1, cam: [0.18, 0.25, 8.2], cam2: [0.02, 0.15, 7.9] },
  { at: T.post, img: "post", box: [2.35, 1.7], rot: -0.1, pose: "low", cam: [-0.08, 0.2, 8.15], cam2: [0.02, 0.15, 8.0] },
  { at: T.cifras, cam: [-0.12, 0.2, 8.0], cam2: [0.16, 0.3, 7.7] },
  { at: T.casos, img: "post", box: [2.35, 1.7], rot: 0.1, pose: "low", cam: [0.08, 0.15, 8.1], cam2: [-0.02, 0.15, 8.0] },
  { at: T.version, img: "post", box: [2.35, 1.7], rot: -0.08, pose: "low", cam: [0, 0.1, 7.7], cam2: [0.06, 0.15, 7.55] },
  { at: T.harness, img: "harness", box: [2.7, 1.5], rot: 0.12, pose: "low", cam: [0.1, 0.15, 8.1], cam2: [0.16, 0.15, 8.05] },
  { at: T.cuenta, img: "cuenta", box: [2.7, 0.9], rot: -0.12, pose: "low", cam: [-0.06, 0.15, 8.15], cam2: [0.04, 0.15, 8.0] },
  { at: T.consumo, cam: [0.12, 0.2, 8.2], cam2: [-0.1, 0.25, 8.0] },
  { at: T.uso, img: "uso", box: [2.7, 1.3], rot: 0.1, pose: "low", cam: [0.08, 0.15, 8.05], cam2: [0.02, 0.15, 7.95] },
  { at: T.cache, cam: [-0.05, 0.15, 7.6], cam2: [0.2, 0.45, 7.2] },
  { at: T.barato, img: "cache", box: [2.8, 0.8], rot: -0.08, pose: "low", cam: [0.06, 0.15, 8.15], cam2: [-0.04, 0.15, 8.0] },
  { at: T.pct, pose: "low", cam: [0.1, 0.3, 7.8], cam2: [-0.08, 0.2, 8.3] },
  { at: T.repite, cam: [-0.16, 0.2, 8.1], cam2: [0.1, 0.15, 7.9] },
  { at: T.cta, cam: [0.14, 0.25, 8.0], cam2: [-0.16, 0.2, 8.25] },
];
const idx = (t: number) => SC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const endOf = (i: number) => SC[i + 1]?.at ?? DURATION;
const camOf = (i: number, t: number): V3 => {
  const a = Math.max(0, SC[i].at);
  const d = SC[i].fast ? 1.2 : endOf(i) - a;
  return mix3(SC[i].cam, SC[i].cam2, io(t, a, d));
};

const placeCam = (cam: THREE.PerspectiveCamera, t: number) => {
  const i = idx(t);
  const [ang, h, d] = i === 0 ? camOf(0, t) : mix3(camOf(i - 1, t), camOf(i, t), io(t, SC[i].at, 0.9));
  const hit = [T.pct + 0.15].find((s) => t > s && t < s + 0.35);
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
      {[3.4, 4.6, 6.0].map((r, i) => (
        <mesh key={i} position={[0, 0, -4 - i * 1.5]} rotation={[0, 0, t * (0.03 + i * 0.01)]}>
          <torusGeometry args={[r, 0.03 + i * 0.015, 8, 96]} />
          <meshStandardMaterial color="#14293A" roughness={0.6} />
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
const panelGeo = (tex: THREE.Texture, i: number, t: number, box: V3) => {
  const s = SC[i];
  const { w, h } = fit(tex, box);
  const kin = ease(t, s.at - 0.05, 0.45);
  const kout = ease(t, endOf(i) - 0.2, 0.25, Easing.in(Easing.cubic));
  // Las pantallas entran por la derecha y salen por la izquierda.
  const pos: V3 = [(1 - kin - kout) * 3, box[2], -(1 - kin + kout) * 1.5];
  const rot: V3 = [0, (s.rot ?? 0) - (1 - kin) * 1.1 + kout * 1.1 + Math.sin(t * 0.5) * 0.03, 0];
  return { w, h, pos, rot, on: t > s.at - 0.05 && kout < 1 };
};

// Marco que señala un elemento de la captura.
const Highlight: React.FC<{ t: number; hl: [number, number, number, number]; w: number; h: number }> = ({ t, hl, w, h }) => {
  const o = clamp01(t / 0.25);
  if (o <= 0) return null;
  const bw = Math.min(hl[2], 0.995 - hl[0]) * w, bh = hl[3] * h, e = 0.022;
  const bars: [number, number, number, number][] = [[0, bh / 2, bw + e, e], [0, -bh / 2, bw + e, e], [-bw / 2, 0, e, bh], [bw / 2, 0, e, bh]];
  return (
    <group position={[(hl[0] - 0.5) * w + bw / 2, (0.5 - hl[1] - hl[3] / 2) * h, 0.02]} scale={1.08 - 0.08 * o}>
      {bars.map(([x, y, sw, sh], k) => (
        <mesh key={k} position={[x, y, 0]}><planeGeometry args={[sw, sh]} /><meshBasicMaterial color={BLUE} transparent opacity={o} toneMapped={false} /></mesh>
      ))}
    </group>
  );
};

const Panel: React.FC<{ i: number; t: number; tex: THREE.Texture; box: V3 }> = ({ i, t, tex, box }) => {
  const g = panelGeo(tex, i, t, box);
  const { w, h } = g;
  const s = SC[i];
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
      {s.hl && <Highlight t={t - (s.hlAt ?? s.at)} hl={s.hl} w={w} h={h} />}
    </group>
  );
};
// ---------- el objeto: balanza de tokens ----------
// Cada ficha es una parte del gasto de una tarea. No representa una cifra exacta.
const ARM = 1.12, PAN = 0.5, CHIP = 0.1;
type Lay = { at: V3; cy: number; pose: Pose }[];
const FOOT = -1.28, TOP = 1.48;
const poseOf = (i: number): Pose => SC[i].pose ?? "full";
const LIM: Record<Pose, [number, number]> = { full: [-1.7, 1.85], low: [-0.7, 0.78], none: [0, 0] };
const layout = (texs: Texs): Lay =>
  SC.map((s, i) => {
    const pose = poseOf(i);
    const h = s.img ? fit(texs[s.img], [s.box![0], s.box![1], 0]).h : 0;
    if (pose === "none") return { at: [0, 0, 0], cy: (TOP + FOOT) / 2, pose };
    const [b, u] = LIM[pose];
    const sep = s.img ? 0.42 : 0;
    const sc = Math.min(pose === "full" ? 1.12 : 0.72, (TOP - FOOT - h - sep) / (u - b), 2.85 / (pose === "full" ? 3.35 : 1.85));
    const total = h + sep + (u - b) * sc;
    const top = (TOP + FOOT) / 2 + total / 2;
    return { at: [0, top - h - sep - u * sc, sc], cy: top - h / 2, pose };
  });
const blend = (t: number) => {
  const i = idx(t);
  return { i, j: Math.max(0, i - 1), k: i === 0 ? 1 : io(t, SC[i].at - 0.1, 0.55) };
};
const scaleAt = (L: Lay, t: number): V3 => {
  const { i, j, k } = blend(t);
  return mix3(L[j].at, L[i].at, k);
};

// Altura de cada columna, en fichas. Codex 10, T3 Code 11: la diferencia de las cifras de Theo.
const heights = (t: number): [number, number] => {
  // Fotograma 0 ya muestra las dos columnas. La de T3 Code sube una ficha con la cifra de Theo.
  if (t < T.cifras) return [10, 10];
  return [10, 10 + ease(t, A("11.000") - 0.2, 0.45)];
};
// 0 = fichas juntas, 1 = separadas para ver la caché.
// Se cierran antes de la captura de OpenAI para no tapar el texto.
const split = (t: number) => io(t, T.cache, 0.55) * (1 - io(t, T.barato - 0.2, 0.35));
const cached = (t: number) => ease(t, T.barato + 0.2, 0.4);
const tilt = (t: number) => {
  const [a, b] = heights(t);
  return Math.max(-0.16, Math.min(0.16, (b - a) * 0.09)) * (1 - split(t) * 0.6);
};

const NAME = (txt: string) => canvasTex(640, 120, (c) => {
  c.font = "800 68px Inter";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = "rgba(0,0,0,0.9)";
  c.shadowBlur = 14;
  c.fillStyle = "#FFFFFF";
  c.fillText(txt, 320, 64);
});

const Chips: React.FC<{ n: number; t: number; side: number; open: number; green: number }> = ({ n, t, side, open, green }) => {
  const count = Math.ceil(n);
  return (
    <group>
      {Array.from({ length: count }, (_, k) => {
        const v = clamp01(n - k);
        if (v <= 0.02) return null;
        const gap = open * (k < 6 ? 0.045 : 0.02);
        const y = 0.06 + k * (CHIP + gap);
        const isCache = k < 6;
        const col = isCache && green > 0.4 ? GREEN : BLUE;
        const lift = isCache ? 0 : open * 0.55;
        return (
          <group key={k} position={[side * open * 0.02, y + lift, 0]} scale={[0.35 + 0.65 * v, 1, 0.35 + 0.65 * v]}>
            <mesh>
              <cylinderGeometry args={[0.4, 0.4, CHIP * 0.84, 40]} />
              <meshStandardMaterial color={isCache && green > 0.4 ? "#2E6B52" : "#3B5670"} roughness={0.32} metalness={0.35} emissive={col} emissiveIntensity={0.12 + green * (isCache ? 0.35 : 0)} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.4, 0.014, 8, 40]} />
              <meshBasicMaterial color={col} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const Scale: React.FC<{ L: Lay; t: number }> = ({ L, t }) => {
  const at = scaleAt(L, t);
  const names = useMemo(() => [NAME("Codex"), NAME("T3 Code")], []);
  const shadow = useMemo(() => radial("rgba(0,0,0,0.75)"), []);
  const [left, right] = heights(t);
  const open = split(t), green = cached(t), ang = tilt(t);
  const labelO = poseOf(idx(t)) === "full" ? 1 : 0.0;
  if (at[2] < 0.03) return null;
  const pan = (side: -1 | 1, n: number, name: THREE.Texture) => {
    const x = side * ARM;
    const y = Math.sin(ang) * side * ARM * -1;
    return (
      <group position={[x, y, 0]}>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[PAN, PAN * 0.92, 0.06, 40]} />
          <meshStandardMaterial color="#8FA3B5" roughness={0.35} metalness={0.45} />
        </mesh>
        <Chips n={n} t={t} side={side} open={open} green={green} />
        {labelO > 0.5 && (
          <mesh position={[0, -0.55, 0.35]} scale={[1.55, 0.29, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={name} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </group>
    );
  };
  return (
    <group position={[at[0], at[1], 0]} scale={at[2]} rotation={[0.05, Math.sin(t * 0.45) * 0.06, 0]}>
      <mesh position={[0, -0.85, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 1.15, 20]} />
        <meshStandardMaterial color="#9FB2C3" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[0, -1.1, 0]}>
        <cylinderGeometry args={[0.42, 0.5, 0.12, 40]} />
        <meshStandardMaterial color="#2B4155" roughness={0.4} metalness={0.3} />
      </mesh>
      <group position={[0, 0.05, 0]} rotation={[0, 0, ang]}>
        <mesh>
          <boxGeometry args={[ARM * 2 + 0.2, 0.07, 0.1]} />
          <meshStandardMaterial color="#C5D2DE" roughness={0.28} metalness={0.55} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.09, 20, 16]} />
          <meshStandardMaterial color="#D5DEE6" roughness={0.25} metalness={0.6} />
        </mesh>
      </group>
      {pan(-1, left, names[0])}
      {pan(1, right, names[1])}
    </group>
  );
};

type Assets = { texs: Texs; L: Lay };
const World: React.FC<Assets> = ({ texs, L }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  const tint = t >= T.cache && t < T.cta ? "#1C5E48" : t >= T.cifras && t < T.harness ? "#6A4A1C" : "#1D5C8F";
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 10, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 3, -3]} intensity={2.4} color="#7FDBDA" />
      <Backdrop t={t} tint={tint} />
      {SC.map((s, j) => s.img && t > s.at - 0.1 && t < endOf(j) + 0.2 && <Panel key={j} i={j} t={t} tex={texs[s.img]} box={[s.box![0], s.box![1], L[j].cy]} />)}
      <Scale L={L} t={t} />
    </>
  );
};

// ---------- capa 2D anclada al 3D ----------
type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, L: Lay) => V3; pos?: [number, number]; col?: string };
const onScale = (t: number, L: Lay): V3 => {
  const [x, y, s] = scaleAt(L, t);
  return [x, y - 1.15 * s, 0.4];
};
const LOW: [number, number] = [300, 1430];
const LABELS: Lab[] = [
  { a: -1, b: T.post, txt: "TOKENS POR TAREA", sub: "la duda de partida", at: onScale },
  { a: T.post + 0.4, b: T.cifras, txt: "@THEO", sub: "29 dic, 08:39 (Madrid)", at: onScale },
  { a: T.cifras + 0.3, b: T.casos, txt: "CIFRAS DE THEO", sub: "sin medición publicada", at: onScale, col: AMBER },
  { a: T.version + 0.3, b: T.harness, txt: "SOLO SU VERSIÓN", sub: "no hay captura de la prueba", at: onScale, col: AMBER },
  { a: T.harness + 0.4, b: T.cuenta, txt: "NO ES EL HARNESS", sub: "docs de T3 Code", at: onScale },
  { a: T.cuenta + 0.4, b: T.consumo, txt: "MISMA CUENTA", sub: "el inicio de sesión de Codex", at: onScale },
  { a: T.uso + 0.4, b: T.cache, txt: "PANTALLA DE USO", sub: "tokens y aciertos de caché", at: onScale },
  { a: T.cache + 0.35, b: T.barato, txt: "LA CACHÉ", sub: "parte del gasto", at: onScale, col: GREEN },
  { a: T.barato + 0.35, b: T.pct, txt: "ENTRADA EN CACHÉ", sub: "docs de OpenAI", at: onScale, col: GREEN },
  { a: T.pct + 0.2, b: T.repite, txt: "HASTA UN 95 %", sub: "descuento máximo documentado", at: onScale, col: GREEN },
  { a: T.compara, b: T.cta, txt: "MIRA LAS DOS COSAS", sub: "tokens y caché", at: onScale },
  { a: T.cta + 0.8, b: T.cierre + 2.4, txt: "COMPARA TÚ", sub: "misma prueba, dos sitios", at: onScale, col: GREEN },
];

const Labels: React.FC<{ L: Lay }> = ({ L }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {LABELS.map((l, i) => {
        const o = win(t, l.a, l.b - 0.2, 0.15);
        if (o <= 0.01) return null;
        const [ax, ay] = toPx(l.at(t, L), t);
        const [x, y] = l.pos ?? LOW;
        const line = ease(t, l.a + 0.05, 0.2), txt = ease(t, l.a + 0.2, 0.2);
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
    { a: T.cifras, b: T.casos, left: mix(0, 10000, ease(t, A("10.000") - 0.15, 0.45)), right: t < A("11.000") - 0.05 ? -1 : mix(10000, 11000, ease(t, A("11.000") - 0.05, 0.4)), cap: "tokens por tarea · cifras de Theo" },
    { a: T.pct, b: T.repite, left: 0, right: mix(0, 95, ease(t, T.pct - 0.1, 0.6)), cap: "", single: true },
  ];
  return (
    <>
      {items.map((c) => {
        const o = win(t, c.a, c.b - 0.05, 0.12);
        if (o <= 0.01) return null;
        return (
          <Abs key={c.cap} style={{ top: 368, width: 1080, textAlign: "center", opacity: o, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: c.single ? 120 : 84, lineHeight: 1, letterSpacing: -3, color: "#fff", fontVariantNumeric: "tabular-nums" }}>
              {c.single ? `${Math.round(c.right)}%` : `${c.right < 0 ? Math.round(c.left).toLocaleString("es-ES") : `${Math.round(c.left).toLocaleString("es-ES")}  ·  ${Math.round(c.right).toLocaleString("es-ES")}`}`}
            </div>
            {c.cap ? <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: c.single ? GREEN : AMBER, marginTop: 10 }}>{c.cap}</div> : null}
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

export const T3codextokensReel: React.FC = () => {
  const texs = useAssets();
  const assets = useMemo<Assets | null>(() => (texs ? { texs, L: layout(texs) } : null), [texs]);
  const { t, frame } = useT();
  const fade = clamp01((t - (timing.words[timing.words.length - 1].end + 1)) / 0.7) * 0.6;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {assets ? (
        <>
          <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 40, near: 0.1, far: 60 }} style={{ position: "absolute", left: 0, top: 0 }}>
            <World {...assets} />
          </ThreeCanvas>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,14,20,0.9) 0%, rgba(5,14,20,0.7) 18%, rgba(5,14,20,0) 25%, rgba(5,14,20,0) 80%, rgba(5,14,20,0.7) 100%)" }} />
          <Labels L={assets.L} />
          <Counter />
        </>
      ) : null}
      <Captions />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr-t3codextokens"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-t3codextokens)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};
