// Reel speedy: Microsoft mide el servidor de T3 Code en TypeScript 7.1 (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_t3codebench.mjs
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

const A = makeA(timing.words);
const S = (word: string, back = 0, n = 0) => {
  const alts = word.split("|").map(norm);
  let seen = 0;
  const i = timing.words.findIndex((w) => alts.includes(norm(w.w)) && seen++ === n);
  if (i < 0) throw new Error(`Palabra no encontrada: ${word}`);
  return timing.words[Math.max(0, i - back)].start - 0.15;
};

const T = {
  post: S("browne", 1),
  circulo: S("circulo", 4),
  anuncio: S("anuncio", 3),
  fecha: S("diciembre", 3),
  cinco: S("cinco", 2),
  hilos: S("hilos", 2),
  cifra: S("169", 6),
  pct: S("265", 3),
  mem: S("29", 3),
  build: S("build", 6),
  metodo: S("encima", 3),
  repo: S("repositorio", 3),
  mide: S("proyecto", 4),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const KEY: Record<string, string> = {
  "169": BLUE, "23": BLUE, "265": BLUE, "29": BLUE, "7.1": BLUE, "17": BLUE,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NAMES = ["post", "anuncio", "graficaoficial", "metodo", "tabla", "memoria"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("t3codebench assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`t3codebench/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga t3codebench/${n}.png`))),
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

type Pose = "full" | "low" | "none";
type Sc = { at: number; img?: Name; box?: [number, number]; rot?: number; pose?: Pose; hl?: [number, number, number, number]; cam: V3; cam2: V3 };
const SC: Sc[] = [
  { at: -1, cam: [0.16, 0.22, 8.15], cam2: [0.02, 0.12, 7.85] },
  { at: T.post, img: "post", box: [2.05, 2.55], rot: -0.08, pose: "low", cam: [-0.1, 0.18, 8.1], cam2: [0.04, 0.14, 7.95] },
  { at: T.circulo, img: "post", box: [2.05, 2.55], rot: 0.08, pose: "low", hl: [0.08, 0.145, 0.84, 0.1], cam: [0.08, 0.16, 8.05], cam2: [-0.04, 0.12, 7.9] },
  { at: T.anuncio, img: "anuncio", box: [2.85, 0.7], rot: -0.06, pose: "low", hl: [0.02, 0.42, 0.72, 0.42], cam: [-0.06, 0.14, 8.05], cam2: [0.05, 0.12, 7.9] },
  { at: T.fecha, img: "anuncio", box: [2.85, 0.7], rot: 0.05, pose: "low", hl: [0.02, 0.12, 0.38, 0.28], cam: [0.1, 0.1, 7.7], cam2: [0.02, 0.14, 7.5] },
  { at: T.cinco, img: "graficaoficial", box: [2.85, 1.7], rot: -0.08, pose: "low", cam: [-0.12, 0.16, 8.1], cam2: [0.06, 0.14, 7.95] },
  { at: T.hilos, img: "metodo", box: [2.9, 0.55], rot: 0.04, pose: "low", hl: [0.52, 0.06, 0.46, 0.86], cam: [0.06, 0.14, 8.0], cam2: [-0.08, 0.12, 7.85] },
  { at: T.cifra, img: "tabla", box: [2.85, 1.4], rot: -0.05, pose: "low", hl: [0.02, 0.66, 0.96, 0.16], cam: [0.08, 0.12, 7.75], cam2: [-0.04, 0.1, 7.5] },
  { at: T.pct, img: "tabla", box: [2.85, 1.4], rot: 0.06, pose: "low", hl: [0.78, 0.66, 0.2, 0.16], cam: [-0.04, 0.12, 7.75], cam2: [0.08, 0.14, 7.55] },
  { at: T.mem, img: "memoria", box: [2.85, 1.5], rot: -0.05, pose: "low", hl: [0.76, 0.64, 0.22, 0.16], cam: [0.06, 0.14, 8.05], cam2: [-0.04, 0.12, 7.9] },
  { at: T.build, img: "graficaoficial", box: [2.85, 1.7], rot: 0.07, pose: "low", hl: [0.03, 0.02, 0.7, 0.1], cam: [-0.1, 0.14, 8.0], cam2: [0.04, 0.12, 7.85] },
  { at: T.metodo, img: "metodo", box: [2.9, 0.55], rot: -0.04, pose: "low", hl: [0.28, 0.48, 0.2, 0.42], cam: [0.08, 0.14, 8.0], cam2: [-0.06, 0.12, 7.85] },
  { at: T.repo, cam: [0.14, 0.2, 7.9], cam2: [-0.12, 0.16, 8.35] },
  { at: T.mide, cam: [0.08, 0.16, 8.05], cam2: [-0.1, 0.14, 7.9] },
  { at: T.cta, cam: [0.18, 0.22, 8.05], cam2: [-0.16, 0.16, 8.25] },
];
const idx = (t: number) => SC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const endOf = (i: number) => SC[i + 1]?.at ?? DURATION;
const camOf = (i: number, t: number): V3 => {
  const a = Math.max(0, SC[i].at);
  return mix3(SC[i].cam, SC[i].cam2, io(t, a, endOf(i) - a));
};

const placeCam = (cam: THREE.PerspectiveCamera, t: number) => {
  const i = idx(t);
  const [ang, h, d] = i === 0 ? camOf(0, t) : mix3(camOf(i - 1, t), camOf(i, t), io(t, SC[i].at, 0.9));
  cam.fov = 40;
  cam.aspect = 1080 / 1920;
  cam.position.set(Math.sin(ang) * d + Math.sin(t * 0.6) * 0.06, h + Math.cos(t * 0.8) * 0.05, Math.cos(ang) * d);
  cam.lookAt(0, 0.05, 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};
const projCam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 100);
const toPx = (p: V3, t: number) => {
  placeCam(projCam, t);
  const v = new THREE.Vector3(...p).project(projCam);
  return [(v.x + 1) * 540, (1 - v.y) * 960];
};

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
  const pos: V3 = [(1 - kin - kout) * 3, box[2], -(1 - kin + kout) * 1.5];
  const rot: V3 = [0, (s.rot ?? 0) - (1 - kin) * 1.1 + kout * 1.1 + Math.sin(t * 0.5) * 0.03, 0];
  return { w, h, pos, rot, on: t > s.at - 0.05 && kout < 1 };
};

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
      {s.hl && <Highlight t={t - s.at} hl={s.hl} w={w} h={h} />}
    </group>
  );
};

type Lay = { at: V3; cy: number; pose: Pose }[];
const FOOT = -1.55, TOP = 1.72;
const poseOf = (i: number): Pose => SC[i].pose ?? "full";
const LIM: Record<Pose, [number, number]> = { full: [-1.45, 1.62], low: [-0.72, 0.78], none: [0, 0] };
const layout = (texs: Texs): Lay =>
  SC.map((s, i) => {
    const pose = poseOf(i);
    const h = s.img ? fit(texs[s.img], [s.box![0], s.box![1], 0]).h : 0;
    if (pose === "none") return { at: [0, 0, 0], cy: (TOP + FOOT) / 2, pose };
    const [b, u] = LIM[pose];
    const sep = s.img ? 0.34 : 0;
    const sc = Math.min(pose === "full" ? 1.02 : 0.48, (TOP - FOOT - h - sep) / (u - b), 2.9 / (pose === "full" ? 2.5 : 1.7));
    const total = h + sep + (u - b) * sc;
    const top = (TOP + FOOT) / 2 + total / 2;
    const x = pose === "low" ? 0.42 : 0.04;
    return { at: [x, top - h - sep - u * sc, sc], cy: top - h / 2, pose };
  });
const blend = (t: number) => {
  const i = idx(t);
  return { i, j: Math.max(0, i - 1), k: i === 0 ? 1 : io(t, SC[i].at - 0.1, 0.55) };
};
const watchAt = (L: Lay, t: number): V3 => {
  const { i, j, k } = blend(t);
  return mix3(L[j].at, L[i].at, k);
};

const Stopwatch: React.FC<{ L: Lay; t: number }> = ({ L, t }) => {
  const at = watchAt(L, t);
  const shadow = useMemo(() => radial("rgba(0,0,0,0.75)"), []);
  const face = useMemo(() => canvasTex(1024, 1024, (c) => {
    c.clearRect(0, 0, 1024, 1024);
    c.beginPath();
    c.arc(512, 512, 470, 0, Math.PI * 2);
    c.fillStyle = "#102433";
    c.fill();
    c.lineWidth = 18;
    c.strokeStyle = "#8FB4D4";
    c.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const long = i % 5 === 0;
      c.beginPath();
      c.moveTo(512 + Math.cos(a) * (long ? 400 : 424), 512 + Math.sin(a) * (long ? 400 : 424));
      c.lineTo(512 + Math.cos(a) * 448, 512 + Math.sin(a) * 448);
      c.strokeStyle = long ? "#D5E6F5" : "rgba(180,205,225,0.55)";
      c.lineWidth = long ? 8 : 3;
      c.stroke();
    }
    c.fillStyle = "#4DA3FF";
    c.font = "800 168px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("16,9", 512, 640);
    c.fillStyle = "#E7F1FA";
    c.font = "700 48px JetBrains Mono";
    c.fillText("SEGUNDOS", 512, 740);
    c.fillStyle = "rgba(190,210,226,0.8)";
    c.font = "600 32px JetBrains Mono";
    c.fillText("TYPESCRIPT 7.1", 512, 810);
  }), []);
  if (at[2] < 0.03) return null;
  const hand = t * 0.85;
  return (
    <group position={[at[0], at[1], 0]} scale={at[2]} rotation={[0.08, 0.32 + Math.sin(t * 0.35) * 0.05, 0]}>
      <mesh position={[0, -1.42, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.28, 24]} />
        <meshStandardMaterial color="#D5E0EA" roughness={0.28} metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.58, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.16, 20]} />
        <meshStandardMaterial color="#4DA3FF" roughness={0.32} metalness={0.45} />
      </mesh>
      <mesh position={[0.98, 0.78, 0]} rotation={[0, 0, -0.7]}>
        <cylinderGeometry args={[0.08, 0.08, 0.22, 16]} />
        <meshStandardMaterial color="#C5D4E2" roughness={0.3} metalness={0.65} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.22, 1.22, 0.28, 64]} />
        <meshStandardMaterial color="#C9D6E2" roughness={0.26} metalness={0.72} />
      </mesh>
      <mesh position={[0, 0, 0.16]}>
        <circleGeometry args={[1.08, 64]} />
        <meshBasicMaterial map={face} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.2]} rotation={[0, 0, -hand]}>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.045, 0.56, 0.03]} />
          <meshStandardMaterial color="#4DA3FF" roughness={0.35} metalness={0.2} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.22]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#E7F1FA" roughness={0.25} metalness={0.4} />
      </mesh>
    </group>
  );
};

type Assets = { texs: Texs; L: Lay };
const World: React.FC<Assets> = ({ texs, L }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 10, 22]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[3, 5, 6]} intensity={1.55} />
      <directionalLight position={[-4, 3, -3]} intensity={2.3} color="#7FDBDA" />
      <Backdrop t={t} tint="#1D5C8F" />
      {SC.map((s, j) => s.img && t > s.at - 0.1 && t < endOf(j) + 0.2 && <Panel key={j} i={j} t={t} tex={texs[s.img]} box={[s.box![0], s.box![1], L[j].cy]} />)}
      <Stopwatch L={L} t={t} />
    </>
  );
};

type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, L: Lay) => V3; col?: string };
const onWatch = (t: number, L: Lay): V3 => {
  const [x, y, s] = watchAt(L, t);
  return [x, y - 1.15 * s, 0.4];
};
const LOW: [number, number] = [64, 1455];
const LABELS: Lab[] = [
  { a: -1, b: T.post, txt: "TYPESCRIPT 7.1", sub: "16,9 s en la tabla oficial", col: BLUE },
  { a: T.post + 0.35, b: T.circulo, txt: "@THEO", sub: "29 dic, 22:40 (Madrid)" },
  { a: T.circulo + 0.25, b: T.anuncio, txt: "LO DICE THEO", sub: "círculo completo, según él" },
  { a: T.anuncio + 0.3, b: T.fecha, txt: "ANUNCIO OFICIAL", sub: "TypeScript 7.1" },
  { a: T.fecha + 0.25, b: T.cinco, txt: "17 DE DICIEMBRE", sub: "fecha del anuncio" },
  { a: T.cinco + 0.3, b: T.hilos, txt: "CINCO PROYECTOS", sub: "uno es t3code-server" },
  { a: T.hilos + 0.25, b: T.cifra, txt: "CÓMO SE MIDIÓ", sub: "4 hilos y --noEmit" },
  { a: T.cifra + 0.3, b: T.pct, txt: "T3CODE-SERVER", sub: "de 23 s a 16,9 s" },
  { a: T.pct + 0.25, b: T.mem, txt: "26,5 %", sub: "menos tiempo, según Microsoft" },
  { a: T.mem + 0.3, b: T.build, txt: "MEMORIA", sub: "baja un 29 %" },
  { a: T.build + 0.25, b: T.metodo, txt: "LA GRÁFICA DICE BUILD", sub: "así titula el anuncio" },
  { a: T.metodo + 0.25, b: T.repo, txt: "LA FRASE DE ENCIMA", sub: "mide sin generar archivos" },
  { a: T.repo + 0.3, b: T.mide, txt: "CASO OFICIAL", sub: "clona el repositorio de T3 Code" },
  { a: T.mide + 0.3, b: T.cta, txt: "MIDE TU PROYECTO", sub: "cada fila de la tabla cambia" },
  { a: T.cta + 0.4, b: T.cierre + 2.2, txt: "MÁNDASELO", sub: "a quien espera la comprobación" },
].map((l) => ({ ...l, at: onWatch }));

const Labels: React.FC<{ L: Lay }> = ({ L }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {LABELS.map((l, i) => {
        const o = win(t, l.a, l.b - 0.15, 0.15);
        if (o <= 0.01) return null;
        const [ax, ay] = toPx(l.at(t, L), t);
        const [x, y] = LOW;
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

const chunks = (() => {
  const out: Wd[][] = [];
  const lines: Wd[][] = [[]];
  timing.words.forEach((w, i) => {
    if (i > 0 && w.line !== timing.words[i - 1].line && lines[lines.length - 1].length) lines.push([]);
    lines[lines.length - 1].push(w);
    if (/[.?!…]$/.test(w.w)) lines.push([]);
  });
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
            {w.w.replace(/(?<!\d),(?!\d)/g, "").replace(/[:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "")}
            {key ? ["left", "right"].flatMap((x) => ["top", "bottom"].map((y) => <Corner key={x + y} x={x} y={y} col={key} />)) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const T3codebenchReel: React.FC = () => {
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
        </>
      ) : null}
      <Captions />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr-t3codebench"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-t3codebench)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};
