// Reel speedy: Theo publica un plazo de la App Store para T3 Code (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_t3appleplazo.mjs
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
  horas: S("24", 4),
  resolver: S("resolver", 5),
  diciembre: S("diciembre", 5),
  claude: S("claude", 9),
  escribe: S("escribe", 3),
  ficha: S("ficha", 2),
  ver: S("2.6.2", 9),
  quince: S("15", 2),
  envio: S("2.6.3", 6),
  prueba: S("desaparecer", 9),
  plazo: S("plazo", 8, 1),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const AMBER = "#FFB547";
const RED = "#FF6B6B";
const KEY: Record<string, string> = {
  "30": AMBER, "24": AMBER, claude: BLUE, "2.6.2": BLUE, "2.6.3": AMBER, "15": BLUE,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NAMES = ["post", "captura", "nombre", "version"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("t3appleplazo assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`t3appleplazo/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga t3appleplazo/${n}.png`))),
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
type Sc = { at: number; img?: Name; box?: [number, number]; rot?: number; pose?: Pose; hl?: [number, number, number, number]; hlAt?: number; cam: V3; cam2: V3 };
const SC: Sc[] = [
  { at: -1, cam: [0.16, 0.22, 8.15], cam2: [0.02, 0.12, 7.85] },
  { at: T.post, img: "post", box: [2.15, 2.45], rot: -0.08, pose: "low", cam: [-0.1, 0.18, 8.1], cam2: [0.04, 0.14, 7.95] },
  { at: T.horas, img: "post", box: [2.15, 2.45], rot: 0.08, pose: "low", hl: [0.17, 0.115, 0.76, 0.085], cam: [0.08, 0.16, 8.05], cam2: [-0.04, 0.12, 7.9] },
  { at: T.resolver, img: "captura", box: [2.9, 1.55], rot: -0.06, pose: "low", hl: [0.74, 0.355, 0.24, 0.055], cam: [-0.06, 0.14, 8.05], cam2: [0.05, 0.12, 7.9] },
  { at: T.diciembre, img: "captura", box: [2.9, 1.55], rot: 0.05, pose: "low", hl: [0.41, 0.345, 0.2, 0.06], cam: [0.1, 0.1, 7.7], cam2: [0.02, 0.14, 7.5] },
  { at: T.claude, img: "post", box: [2.15, 2.45], rot: -0.1, pose: "low", hl: [0.17, 0.168, 0.7, 0.05], cam: [-0.12, 0.16, 8.1], cam2: [0.06, 0.14, 7.95] },
  { at: T.escribe, img: "captura", box: [2.9, 1.55], rot: 0.08, pose: "low", cam: [0.06, 0.14, 8.0], cam2: [-0.08, 0.12, 7.85] },
  { at: T.ficha, img: "nombre", box: [2.7, 0.95], rot: -0.08, pose: "low", hl: [0.5, 0.28, 0.36, 0.28], cam: [0.08, 0.16, 8.05], cam2: [0.0, 0.12, 7.85] },
  { at: T.ver, img: "version", box: [2.75, 1.15], rot: 0.06, pose: "low", hl: [0.8, 0.46, 0.18, 0.22], cam: [-0.04, 0.12, 7.75], cam2: [0.08, 0.14, 7.55] },
  { at: T.quince, img: "version", box: [2.75, 1.15], rot: -0.05, pose: "low", hl: [0.8, 0.62, 0.16, 0.16], cam: [0.06, 0.14, 8.05], cam2: [-0.04, 0.12, 7.9] },
  { at: T.envio, img: "captura", box: [2.9, 1.55], rot: 0.07, pose: "low", hl: [0.24, 0.888, 0.15, 0.05], cam: [-0.1, 0.14, 8.0], cam2: [0.04, 0.12, 7.85] },
  { at: T.prueba, cam: [0.14, 0.2, 7.9], cam2: [-0.12, 0.16, 8.35] },
  { at: T.plazo, img: "captura", box: [2.9, 1.55], rot: -0.06, pose: "low", hl: [0.41, 0.345, 0.2, 0.06], cam: [0.08, 0.14, 8.05], cam2: [-0.02, 0.12, 7.9] },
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
      {s.hl && <Highlight t={t - (s.hlAt ?? s.at)} hl={s.hl} w={w} h={h} />}
    </group>
  );
};

type Lay = { at: V3; cy: number; pose: Pose }[];
const FOOT = -1.55, TOP = 1.72;
const poseOf = (i: number): Pose => SC[i].pose ?? "full";
const LIM: Record<Pose, [number, number]> = { full: [-1.55, 1.7], low: [-0.85, 0.82], none: [0, 0] };
const layout = (texs: Texs): Lay =>
  SC.map((s, i) => {
    const pose = poseOf(i);
    const h = s.img ? fit(texs[s.img], [s.box![0], s.box![1], 0]).h : 0;
    if (pose === "none") return { at: [0, 0, 0], cy: (TOP + FOOT) / 2, pose };
    const [b, u] = LIM[pose];
    const sep = s.img ? 0.38 : 0;
    const sc = Math.min(pose === "full" ? 1.05 : 0.46, (TOP - FOOT - h - sep) / (u - b), 2.9 / (pose === "full" ? 2.6 : 1.8));
    const total = h + sep + (u - b) * sc;
    const top = (TOP + FOOT) / 2 + total / 2;
    const x = pose === "low" ? 0.55 : 0.08;
    return { at: [x, top - h - sep - u * sc, sc], cy: top - h / 2, pose };
  });
const blend = (t: number) => {
  const i = idx(t);
  return { i, j: Math.max(0, i - 1), k: i === 0 ? 1 : io(t, SC[i].at - 0.1, 0.55) };
};
const glassAt = (L: Lay, t: number): V3 => {
  const { i, j, k } = blend(t);
  return mix3(L[j].at, L[i].at, k);
};

const GLASS = (() => {
  const pts = [
    new THREE.Vector2(0.62, 1.12),
    new THREE.Vector2(0.7, 0.92),
    new THREE.Vector2(0.58, 0.48),
    new THREE.Vector2(0.09, 0.05),
    new THREE.Vector2(0.09, -0.05),
    new THREE.Vector2(0.58, -0.48),
    new THREE.Vector2(0.7, -0.92),
    new THREE.Vector2(0.62, -1.12),
  ];
  return new THREE.LatheGeometry(pts, 64);
})();

const Hourglass: React.FC<{ L: Lay; t: number }> = ({ L, t }) => {
  const at = glassAt(L, t);
  const shadow = useMemo(() => radial("rgba(0,0,0,0.75)"), []);
  const disc = useMemo(() => canvasTex(512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.beginPath();
    c.arc(256, 256, 236, 0, Math.PI * 2);
    c.fillStyle = "#123044";
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = "#FFB547";
    c.stroke();
    c.fillStyle = "#FFB547";
    c.font = "800 168px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("30", 256, 230);
    c.fillStyle = "#E7F1FA";
    c.font = "700 42px JetBrains Mono";
    c.fillText("DIC 2026", 256, 340);
  }), []);
  if (at[2] < 0.03) return null;
  const left = 0.2 + 0.03 * Math.sin(t * 0.8);
  const pile = 0.42 + 0.02 * Math.sin(t * 0.5);
  return (
    <group position={[at[0], at[1], 0]} scale={at[2]} rotation={[0.04, 0.28 + Math.sin(t * 0.35) * 0.06, 0]}>
      <mesh position={[0, -1.28, -0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <mesh position={[-0.78, 0.08, -0.7]}>
        <circleGeometry args={[1.02, 64]} />
        <meshBasicMaterial map={disc} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.74, 0.78, 0.1, 40]} />
        <meshStandardMaterial color="#D5E0EA" roughness={0.26} metalness={0.64} />
      </mesh>
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[0.78, 0.74, 0.1, 40]} />
        <meshStandardMaterial color="#D5E0EA" roughness={0.26} metalness={0.64} />
      </mesh>
      <mesh geometry={GLASS}>
        <meshPhysicalMaterial color="#E7F6FF" roughness={0.06} metalness={0.02} transmission={0.86} thickness={0.28} transparent opacity={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.42, 0]} scale={[0.85, left, 0.85]}>
        <coneGeometry args={[0.38, 0.62, 32]} />
        <meshStandardMaterial color="#E2B15A" roughness={0.7} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.92, 0]} scale={[1, pile, 1]}>
        <coneGeometry args={[0.46, 0.38, 32]} />
        <meshStandardMaterial color="#D7A24A" roughness={0.72} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.7, 8]} />
        <meshStandardMaterial color="#F0C56A" roughness={0.45} emissive="#FFB547" emissiveIntensity={0.25} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const k = (t * 0.55 + i / 7) % 1;
        return (
          <mesh key={i} position={[(rnd(i, 3) - 0.5) * 0.04, 0.18 - k * 0.7, 0]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshStandardMaterial color="#F3C56E" roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

type Assets = { texs: Texs; L: Lay };
const World: React.FC<Assets> = ({ texs, L }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  const tint = t >= T.resolver && t < T.ficha ? "#6A4A1C" : t >= T.prueba && t < T.plazo ? "#1D5C8F" : "#1D5C8F";
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 10, 22]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[3, 5, 6]} intensity={1.55} />
      <directionalLight position={[-4, 3, -3]} intensity={2.3} color="#7FDBDA" />
      <Backdrop t={t} tint={tint} />
      {SC.map((s, j) => s.img && t > s.at - 0.1 && t < endOf(j) + 0.2 && <Panel key={j} i={j} t={t} tex={texs[s.img]} box={[s.box![0], s.box![1], L[j].cy]} />)}
      <Hourglass L={L} t={t} />
    </>
  );
};

type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, L: Lay) => V3; pos?: [number, number]; col?: string };
const onGlass = (t: number, L: Lay): V3 => {
  const [x, y, s] = glassAt(L, t);
  return [x, y - 1.05 * s, 0.4];
};
const LOW: [number, number] = [64, 1455];
const LABELS: Lab[] = [
  { a: -1, b: T.post, txt: "PLAZO EN LA CAPTURA", sub: "30 de diciembre de 2026", at: onGlass, col: AMBER },
  { a: T.post + 0.35, b: T.horas, txt: "@THEO", sub: "29 dic, 21:55 (Madrid)", at: onGlass },
  { a: T.horas + 0.25, b: T.resolver, txt: "SOLO SU VERSIÓN", sub: "la ficha no anuncia un veto", at: onGlass, col: AMBER },
  { a: T.resolver + 0.3, b: T.diciembre, txt: "SIN RESOLVER", sub: "así lo marca la captura", at: onGlass, col: RED },
  { a: T.diciembre + 0.25, b: T.claude, txt: "FIN DEL PLAZO", sub: "30 dic 2026, en la captura", at: onGlass, col: AMBER },
  { a: T.claude + 0.3, b: T.escribe, txt: "LO DICE THEO", sub: "la captura no da el motivo", at: onGlass, col: AMBER },
  { a: T.escribe + 0.3, b: T.ficha, txt: "SIN NOMBRAR A CLAUDE", sub: "en la captura que publicó", at: onGlass },
  { a: T.ficha + 0.3, b: T.ver, txt: "FICHA PÚBLICA", sub: "el nombre todavía dice Claude", at: onGlass },
  { a: T.ver + 0.3, b: T.quince, txt: "VERSIÓN 2.6.2", sub: "la que muestra la ficha", at: onGlass },
  { a: T.quince + 0.25, b: T.envio, txt: "15 DE DICIEMBRE", sub: "fecha de esa versión", at: onGlass },
  { a: T.envio + 0.3, b: T.prueba, txt: "ENVÍO 2.6.3", sub: "sin resolver, en la captura", at: onGlass, col: RED },
  { a: T.prueba + 0.3, b: T.plazo, txt: "SIGUE EN LA TIENDA", sub: "un plazo no es una expulsión", at: onGlass },
  { a: T.plazo + 0.3, b: T.cta, txt: "MIRA EL PLAZO", sub: "si tu app está en revisión", at: onGlass, col: AMBER },
  { a: T.cta + 0.4, b: T.cierre + 2.2, txt: "MÁNDASELO", sub: "a quien espera una revisión", at: onGlass },
];

const Labels: React.FC<{ L: Lay }> = ({ L }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {LABELS.map((l, i) => {
        const o = win(t, l.a, l.b - 0.15, 0.15);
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
            {w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "")}
            {key ? ["left", "right"].flatMap((x) => ["top", "bottom"].map((y) => <Corner key={x + y} x={x} y={y} col={key} />)) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const T3appleplazoReel: React.FC = () => {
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
        <filter id="gr-t3appleplazo"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-t3appleplazo)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};
