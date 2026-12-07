// Vídeo: NVIDIA llega a SteamOS (2026-11-07). ~50 s, voz Emilio. Recreado de la referencia DfbC59ECrFg.
// Estilo: "escaparate gamer 3D": modelos GLB reales (RTX 5090, Steam Deck, Tux, caja fuerte, candado) en un lienzo three.js
// que recorre todo el vídeo, con pantallas HUD de cristal que se abren y se sustituyen cada 2–3 s, fondos que cambian por bloque
// y la mascota con capa explicando a un lado (cambia de lado en cada bloque).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { useGLB } from "../fijo/glb";
import { GLBX, Key, kf } from "./glbx";
import timingJson from "../nvidia-steamos.timing.json";
import envJson from "../nvidia-steamos.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const GREEN = "#76B900";
const GLOW = "#9BFF3A";
const STEAM = "#66C0F4";
const RED = "#FF4D5E";
const WBLUE = "#2D8CFF";
const ARCH = "#1793D1";
const INK = "#0B1020";

export const T = {
  siete: A("7|siete"),
  diez: A("10|diez"),
  nvidia0: A("nvidia", 0),
  sistema: A("sistema"),
  lleva: A("lleva", 0),
  porque: A("por", 0),
  muchos: A("muchos"),
  linux0: A("linux", 0),
  noDel: A("del", 0),
  linux1: A("linux", 1),
  medias: A("medias"),
  drivers0: A("drivers"),
  abiertos: A("abiertos"),
  rinden: A("rinden"),
  oficiales: A("oficiales"),
  cerrados: A("cerrados"),
  caja: A("caja"),
  pero: A("pero", 0),
  valve1: A("valve", 1),
  confirmado: A("confirmado"),
  el: A("el", 1),
  driver1: A("driver", 0),
  dentro: A("dentro"),
  steamOs: A("steam", 1),
  lo: A("lo", 1),
  pierre: A("pierre"),
  ingeniero: A("ingeniero"),
  graficas: A("graficas"),
  arrancan: A("arrancan"),
  imagen: A("imagen"),
  vale: A("vale"),
  borrar: A("borrar"),
  windows0: A("windows", 0),
  calma: A("calma"),
  rinde: A("rinde"),
  mejor: A("mejor"),
  propio: A("propio"),
  anos: A("anos"),
  importante: A("importante"),
  direccion: A("direccion"),
  steam2: A("steam", 2),
  basado: A("basado"),
  arch: A("arch"),
  mejora: A("mejora"),
  resto: A("resto"),
  windows1: A("windows", 1),
  mandando: A("mandando"),
  pero2: A("pero", -1),
  rival: A("rival"),
  te: A("te", 0),
  steam3: A("steam", 3),
  windows2: A("windows", 2),
  muerte: A("muerte"),
  sigueme: A("sigueme"),
};
// cortes de bloque (estructura de engagement)
const CUTS = [T.porque - 0.08, T.pero - 0.1, T.vale - 0.1, T.importante - 0.25, T.sigueme - 0.15];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;

// ---------- fondos por bloque ----------
type Theme = { a: string; b: string; c: string; glow1: string; glow2: string; grid: string };
const THEMES: Theme[] = [
  { a: "#0d2a10", b: "#07150c", c: "#030a08", glow1: "rgba(118,185,0,0.42)", glow2: "rgba(20,211,214,0.22)", grid: "rgba(155,255,58,0.30)" }, // NVIDIA verde
  { a: "#1d1a4a", b: "#100c2c", c: "#07061a", glow1: "rgba(139,124,255,0.40)", glow2: "rgba(255,181,71,0.22)", grid: "rgba(160,150,255,0.28)" }, // Linux violeta
  { a: "#173a5e", b: "#1b2838", c: "#0b1420", glow1: "rgba(102,192,244,0.45)", glow2: "rgba(118,185,0,0.20)", grid: "rgba(102,192,244,0.32)" }, // Steam azul
  { a: "#4a2a12", b: "#2a1a10", c: "#120a08", glow1: "rgba(255,150,60,0.40)", glow2: "rgba(45,140,255,0.28)", grid: "rgba(255,170,90,0.28)" }, // Windows ámbar/azul
  { a: "#3a1650", b: "#1d0d33", c: "#0b0618", glow1: "rgba(23,147,209,0.42)", glow2: "rgba(255,120,200,0.24)", grid: "rgba(120,200,255,0.30)" }, // Arch morado
];
const blockAt = (t: number) => CUTS.reduce((a, c, i) => (t >= c && i < 4 ? i + 1 : a), 0);

const Floor: React.FC<{ th: Theme; t: number }> = ({ th, t }) => (
  <div style={{ position: "absolute", left: -600, right: -600, top: 1180, height: 1400, perspective: 700, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: "rotateX(72deg)",
        transformOrigin: "50% 0%",
        backgroundImage: `linear-gradient(${th.grid} 2px, transparent 2px), linear-gradient(90deg, ${th.grid} 2px, transparent 2px)`,
        backgroundSize: "110px 110px",
        backgroundPosition: `0 ${(t * 60) % 110}px`,
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0) 85%)",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0) 85%)",
      }}
    />
  </div>
);

const BgLayer: React.FC<{ th: Theme; o: number }> = ({ th, o }) => {
  const { t } = useT();
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse at 50% 30%, ${th.a} 0%, ${th.b} 48%, ${th.c} 100%)` }}>
      <div style={{ position: "absolute", left: 540 - 760 + Math.sin(t * 0.5) * 180, top: 120 + Math.cos(t * 0.4) * 120, width: 1520, height: 1520, borderRadius: "50%", background: `radial-gradient(circle, ${th.glow1} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 300 + Math.cos(t * 0.3) * 160, top: 1000, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${th.glow2} 0%, transparent 62%)` }} />
      {/* haces de luz de escaparate */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 120 + i * 330 + Math.sin(t * 0.6 + i) * 40, top: -200, width: 160, height: 1500, background: `linear-gradient(to bottom, ${th.glow1}, transparent 80%)`, transform: `rotate(${(i - 1) * 14}deg)`, filter: "blur(30px)", opacity: 0.55 }} />
      ))}
      <Floor th={th} t={t} />
      {/* cajas desenfocadas que suben: profundidad */}
      {Array.from({ length: 10 }).map((_, i) => {
        const w = 90 + rnd(i) * 180;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 20) * 1080 - 80 + Math.sin(t * 0.3 + i) * 30,
              top: 1900 - ((t * 26 * (1 + (i % 3)) + rnd(i + 40) * 1900) % 2100),
              width: w,
              height: w * 0.62,
              borderRadius: 18,
              border: `3px solid ${th.grid}`,
              background: "rgba(255,255,255,0.04)",
              filter: "blur(8px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Background: React.FC = () => {
  const { t, frame } = useT();
  // fundido de 0,5 s entre temas en cada corte
  const layers = THEMES.map((th, i) => {
    const start = i === 0 ? -1 : CUTS[i - 1];
    const end = i === 4 ? 999 : CUTS[i];
    const o = Math.min(clamp01((t - start) / 0.5), 1 - clamp01((t - end) / 0.5));
    return <BgLayer key={i} th={th} o={i === 0 ? (t < CUTS[0] + 0.5 ? 1 - clamp01((t - CUTS[0]) / 0.5) : 0) : o} />;
  });
  // en la caja fuerte el fondo se tiñe de rojo
  const vault = ease(t, T.oficiales - 0.2, 0.4) * (1 - ease(t, T.pero - 0.2, 0.3));
  return (
    <AbsoluteFill style={{ background: INK }}>
      {layers}
      {vault > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,40,60,0.35), rgba(60,0,10,0.5) 70%)", opacity: vault }} /> : null}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.13, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- escena 3D ----------
const MODELS = {
  gpu: "modelos3d/nvidia/gpu5090.glb",
  deck: "modelos3d/nvidia/steamdeck.glb",
  tux: "modelos3d/nvidia/tux.glb",
  safe: "modelos3d/nvidia/safe.glb",
  lock: "modelos3d/nvidia/padlock.glb",
};
type Scenes = Record<keyof typeof MODELS, THREE.Group | null>;

const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    return () => {
      scene.environment = null;
      tex.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

const gpuTweak = (m: THREE.Mesh) => {
  const mat = m.material as THREE.MeshStandardMaterial;
  if (mat.color) mat.color.multiplyScalar(1.6);
  mat.metalness = 0.75;
  mat.roughness = 0.32;
  mat.envMapIntensity = 1.4;
};
const safeTweak = (m: THREE.Mesh) => {
  const mat = m.material as THREE.MeshStandardMaterial;
  mat.color = new THREE.Color("#5a6270");
  mat.metalness = 0.85;
  mat.roughness = 0.3;
};
const lockTweak = (m: THREE.Mesh) => {
  if (m.name.startsWith("Key")) m.visible = false;
  const mat = m.material as THREE.MeshStandardMaterial;
  mat.metalness = 0.6;
  mat.roughness = 0.35;
};
const noTweak = (m: THREE.Mesh) => {
  const mat = m.material as THREE.MeshStandardMaterial;
  mat.envMapIntensity = 0.8;
};

const sway = (t: number, a = 0.18, f = 0.7) => Math.sin(t * f) * a;

// keyframes de cada modelo: [t, x, y(px), z, rx, ry, rz, escala]
const gpuKeys = (): Key[] => [
  [0, 540, 960, 2.2, 0.15, -0.6, 0, 1.25],
  [1.6, 540, 930, 0, 0.12, -0.15, 0, 1.25],
  [T.sistema - 0.1, 540, 820, 0, 0.1, 0.1, 0, 1.2],
  [T.sistema + 0.4, 330, 760, 0, 0.1, 0.45, 0, 0.8],
  [T.porque - 0.05, 330, 760, 0, 0.1, 0.45, 0, 0.8],
  [T.porque + 0.25, 330, 760, 0, 0.1, 0.45, 0, 0],
  [T.linux1 - 0.05, 330, 820, 0, 0.1, 0.3, 0, 0],
  [T.linux1 + 0.35, 340, 820, 0, 0.1, 0.3, 0, 0.75],
  [T.drivers0 - 0.1, 340, 800, 0, 0.1, 0.2, 0, 0.75],
  [T.drivers0 + 0.2, 340, 800, 0, 0.1, 0.2, 0, 0],
  [T.el - 0.1, 270, 760, 0, 0.1, 0.5, 0, 0],
  [T.el + 0.3, 270, 760, 0, 0.1, 0.5, 0, 0.7],
  [T.lo - 0.1, 300, 700, 0, 0.1, 0.4, 0, 0.7],
  [T.lo + 0.2, 300, 700, 0, 0.1, 0.4, 0, 0],
  [T.graficas - 0.15, 540, 760, 0, 0.1, -0.3, 0, 0],
  [T.graficas + 0.3, 540, 760, 0, 0.12, -0.15, 0, 1.15],
  [T.vale - 0.1, 540, 740, 0, 0.12, 0.1, 0, 1.15],
  [T.vale + 0.15, 540, 740, 0, 0.12, 0.1, 0, 0],
  [T.rinde - 0.15, 540, 560, 0, 0.12, -0.2, 0, 0],
  [T.rinde + 0.25, 540, 560, 0, 0.12, -0.2, 0, 0.9],
  [T.propio - 0.1, 540, 560, 0, 0.12, 0.2, 0, 0.9],
  [T.propio + 0.2, 540, 560, 0, 0.12, 0.2, 0, 0],
];
const deckKeys = (): Key[] => [
  [T.sistema - 0.05, 760, 760, 0, 0.1, -0.5, 0, 0],
  [T.sistema + 0.35, 760, 760, 0, 0.1, -0.4, 0, 0.8],
  [T.porque - 0.05, 760, 760, 0, 0.1, -0.35, 0, 0.8],
  [T.porque + 0.25, 760, 760, 0, 0.1, -0.35, 0, 0],
  [T.el - 0.1, 790, 760, 0, 0.1, -0.5, 0, 0],
  [T.el + 0.3, 790, 760, 0, 0.1, -0.45, 0, 0.85],
  [T.dentro, 790, 760, 0, 0.1, -0.3, 0, 0.85],
  [T.steamOs + 0.2, 640, 780, 0.6, 0.1, -0.05, 0, 1.0],
  [T.lo - 0.1, 640, 760, 0.6, 0.1, 0.1, 0, 1.0],
  [T.lo + 0.2, 640, 760, 0.6, 0.1, 0.1, 0, 0],
  [T.steam2 - 0.15, 540, 560, 0, 0.25, -0.4, 0, 0],
  [T.steam2 + 0.3, 540, 560, 0, 0.25, -0.2, 0, 1.0],
  [T.mejora, 540, 520, 0, 0.25, 0.1, 0, 0.95],
  [T.mejora + 0.4, 540, 470, 0, 0.25, 0.15, 0, 0.75],
  [T.windows1 - 0.1, 540, 470, 0, 0.25, 0.15, 0, 0.75],
  [T.windows1 + 0.2, 540, 470, 0, 0.25, 0.15, 0, 0],
  [T.pero2 - 0.05, 800, 800, 0, 0.1, -0.6, 0, 0],
  [T.rival, 790, 780, 0, 0.1, -0.5, 0, 0.75],
  [T.te - 0.1, 800, 760, 0, 0.1, -0.3, 0, 0.75],
  [T.te + 0.3, 760, 640, 0, 0.1, -0.2, 0, 0.6],
  [T.sigueme - 0.25, 760, 640, 0, 0.1, 0.0, 0, 0.6],
  [T.sigueme + 0.05, 760, 640, 0, 0.1, 0.0, 0, 0],
];
const tuxKeys = (): Key[] => [
  [T.linux0 - 0.25, 540, 760, 0, 0, 0.6, 0, 0],
  [T.linux0 + 0.2, 540, 760, 0, 0.05, 0.25, 0, 1.0],
  [T.noDel - 0.05, 540, 760, 0, 0.05, 0.1, 0, 1.0],
  [T.noDel + 0.3, 540, 760, 0, 0.05, -0.15, 0.18, 1.0],
  [T.linux1 - 0.05, 540, 760, 0, 0.05, -0.1, 0, 1.0],
  [T.linux1 + 0.35, 770, 800, 0, 0.05, -0.35, 0, 0.6],
  [T.drivers0 - 0.1, 770, 800, 0, 0.05, -0.3, 0, 0.6],
  [T.drivers0 + 0.2, 770, 800, 0, 0.05, -0.3, 0, 0],
  [T.resto - 0.6, 540, 900, 0, 0.05, 0.4, 0, 0],
  [T.resto - 0.1, 540, 900, 0, 0.05, 0.0, 0, 0.75],
  [T.windows1 - 0.1, 540, 900, 0, 0.05, -0.2, 0, 0.75],
  [T.windows1 + 0.2, 540, 900, 0, 0.05, -0.2, 0, 0],
];
const safeKeys = (): Key[] => [
  [T.oficiales - 0.2, 540, 760, 0, 0.2, 0.9, 0, 0],
  [T.oficiales + 0.25, 540, 760, 0, 0.18, 0.5, 0, 1.25],
  [T.caja, 540, 760, 0, 0.18, 0.35, 0, 1.25],
  [T.pero - 0.15, 540, 760, 0, 0.18, 0.3, 0, 1.25],
  [T.pero + 0.15, 540, 760, 0, 0.18, 0.3, 0, 0],
];
const lockKeys = (): Key[] => [
  [T.cerrados - 0.05, 560, 300, 1.5, 0, 0.3, 0, 0],
  [T.cerrados + 0.25, 560, 860, 1.5, 0, 0.05, 0, 0.95],
  [T.pero - 0.15, 560, 860, 1.5, 0, -0.05, 0, 0.95],
  [T.pero + 0.15, 560, 860, 1.5, 0, 0, 0, 0],
];

const ALLKEYS = [gpuKeys(), deckKeys(), tuxKeys(), safeKeys(), lockKeys()];

const Stage3D: React.FC<{ sc: Scenes }> = ({ sc }) => {
  const { t } = useT();
  const gk = useMemo(gpuKeys, []);
  const dk = useMemo(deckKeys, []);
  const tk = useMemo(tuxKeys, []);
  const sk = useMemo(safeKeys, []);
  const lk = useMemo(lockKeys, []);
  // ventiladores: giran despacio y se aceleran cuando "arrancan"
  const fanSpeed = 1.2 + ease(t, T.arrancan - 0.2, 0.6) * 14 * (1 - ease(t, T.vale, 0.4)) + ease(t, T.rinde, 0.3) * 3;
  const fanAngle = t * fanSpeed;
  const spinFans = (o: THREE.Object3D) =>
    o.traverse((n) => {
      if (n.name === "Fan1" || n.name === "Fan2") n.rotation.y = fanAngle * (n.name === "Fan1" ? 1 : -1);
    });
  const add = (p: ReturnType<typeof kf>, dy = 0, dry = 0, drz = 0) =>
    p ? { ...p, p: [p.p[0], p.p[1] + dy, p.p[2]] as [number, number, number], r: [p.r[0], p.r[1] + dry, p.r[2] + drz] as [number, number, number] } : null;
  const shakeLock = t > T.cerrados + 0.25 && t < T.cerrados + 0.6 ? Math.sin(t * 80) * 0.08 * (1 - (t - T.cerrados - 0.25) / 0.35) : 0;
  return (
    <>
      <Env />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#e8f4ff", "#101024", 0.7]} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[4, 1.5, -3]} intensity={3.2} color={GLOW} />
      <directionalLight position={[-4, -1, -3]} intensity={2.4} color={STEAM} />
      <pointLight position={[0, -2.5, 3]} intensity={6} distance={10} color="#ffcc88" />
      <GLBX scene={sc.gpu} size={2.6} pose={add(kf(t, gk), Math.sin(t * 1.6) * 0.06, sway(t, 0.12, 0.9))} tweak={gpuTweak} each={spinFans} />
      <GLBX scene={sc.deck} size={2.3} pose={add(kf(t, dk), Math.sin(t * 1.4 + 1) * 0.06, sway(t, 0.1, 0.8))} tweak={noTweak} />
      <GLBX scene={sc.tux} size={2.2} pose={add(kf(t, tk), Math.abs(Math.sin(t * 4)) * 0.05, sway(t, 0.15, 1.1))} tweak={noTweak} />
      <GLBX scene={sc.safe} size={2.3} pose={add(kf(t, sk), 0, sway(t, 0.06, 0.8))} tweak={safeTweak} />
      <GLBX scene={sc.lock} size={1.75} pose={add(kf(t, lk), 0, 0, shakeLock)} tweak={lockTweak} />
    </>
  );
};

// halo verde detrás de la gráfica (DOM, más barato que bloom)
const GpuGlow: React.FC = () => {
  const { t } = useT();
  const p = kf(t, gpuKeys());
  if (!p || p.s < 0.05) return null;
  const x = (p.p[0] / 3.684) * 1080 + 540;
  const y = 960 - (p.p[1] / 6.55) * 1920;
  const boost = 1 + ease(t, T.arrancan - 0.2, 0.5) * 0.6 * (1 - ease(t, T.vale, 0.4));
  const r = 520 * p.s * boost;
  return <div style={{ position: "absolute", left: x - r, top: y - r * 0.7, width: r * 2, height: r * 1.4, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(118,185,0,${0.55 * Math.min(1, p.s)}) 0%, rgba(118,185,0,0.15) 40%, transparent 70%)`, filter: "blur(10px)" }} />;
};

// ---------- mascota a un lado con capa; cambia de lado en cada bloque ----------
type G = keyof typeof GEST;
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 1.7, side: "R" }, // entra cuando el gancho ya está en pantalla (regla 0b)
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
];
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.sistema, g: "shrug" },
  { at: T.porque, g: "explain" },
  { at: T.noDel, g: "shrug" },
  { at: T.linux1, g: "explain" },
  { at: T.oficiales, g: "point" },
  { at: T.pero, g: "cheer" },
  { at: T.driver1, g: "point" },
  { at: T.pierre, g: "explain" },
  { at: T.arrancan, g: "cheer" },
  { at: T.vale, g: "shrug" },
  { at: T.calma, g: "explain" },
  { at: T.anos, g: "shrug" },
  { at: T.importante, g: "point" },
  { at: T.basado, g: "explain" },
  { at: T.windows1, g: "point" },
  { at: T.rival, g: "cheer" },
  { at: T.te, g: "explain" },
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
  if (t < SIDES[0].at - 0.05) return <canvas ref={cv} width={W} height={H} style={{ display: "none" }} />;
  const idx = SIDES.reduce((a, x, i) => (t >= x.at ? i : a), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  const pin = sp(cur.at + (idx === 0 ? 0 : 0.12), 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1610 + Math.sin(t * 3.1) * 7;
  const hops = [T.pero, T.arrancan, T.rival];
  const hop = hops.reduce((a, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : a), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: vis }} />
      <MascotCanvas cv={cv} W={W} H={H} s={s} t={t} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%" }} />
    </>
  );
};
const MascotCanvas: React.FC<{ cv: React.RefObject<HTMLCanvasElement>; W: number; H: number; s: number; t: number }> = ({ cv, W, H, s, t }) => {
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], viento: 0.9, ...GEST[gestAt(t)](t) });
  });
  return null;
};

// ---------- piezas HUD ----------
const Glass: React.FC<{ w: number; h?: number; accent?: string; children?: React.ReactNode; style?: React.CSSProperties; title?: string }> = ({ w, h, accent = GLOW, children, style, title }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 34,
      background: "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04))",
      border: `3px solid ${accent}`,
      boxShadow: `0 0 40px ${accent}55, inset 0 0 40px ${accent}22, 0 30px 80px rgba(0,0,0,0.5)`,
      boxSizing: "border-box",
      position: "relative",
      overflow: "hidden",
      ...style,
    }}
  >
    {title ? (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 24px 0", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: accent, letterSpacing: 3, textTransform: "uppercase" }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: accent, boxShadow: `0 0 12px ${accent}` }} />
        {title}
      </div>
    ) : null}
    {children}
  </div>
);

// aparece con muelle y desaparece encogiendo
const Pop: React.FC<{ at: number; until: number; x: number; y: number; children: React.ReactNode; from?: "up" | "down" | "left" | "right" | "zoom" }> = ({ at, until, x, y, children, from = "zoom" }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02 || t > until + 0.25) return null;
  const p = sp(at, 220, 15);
  const out = ease(t, until, 0.22, Easing.in(Easing.cubic));
  const d = 1 - p;
  const tr =
    from === "up" ? `translateY(${-d * 260}px)` : from === "down" ? `translateY(${d * 260}px)` : from === "left" ? `translateX(${-d * 400}px)` : from === "right" ? `translateX(${d * 400}px)` : `scale(${0.4 + 0.6 * p})`;
  return <Abs style={{ left: x, top: y, transform: `${tr} scale(${1 - out * 0.5}) rotate(${d * (from === "zoom" ? -6 : 0)}deg)`, opacity: clamp01(p * 3) * (1 - out), transformOrigin: "50% 50%" }}>{children}</Abs>;
};

const Logo: React.FC<{ name: string; s: number; color?: string; glow?: boolean }> = ({ name, s, color = "#fff", glow = true }) => (
  <div
    style={{
      width: s,
      height: s,
      backgroundColor: color,
      WebkitMaskImage: `url(${staticFile(`logos/nvidia/${name}.svg`)})`,
      maskImage: `url(${staticFile(`logos/nvidia/${name}.svg`)})`,
      WebkitMaskSize: "contain",
      maskSize: "contain",
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      maskPosition: "center",
      filter: glow ? `drop-shadow(0 0 18px ${color})` : undefined,
    }}
  />
);
const NvLogo: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "flex", alignItems: "center", gap: s * 0.18 }}>
    <Logo name="nvidia" s={s} color={GREEN} />
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s * 0.72, letterSpacing: s * 0.03, color: "#fff", textShadow: `0 0 20px ${GREEN}` }}>NVIDIA</div>
  </div>
);
const SteamOsLogo: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "flex", alignItems: "center", gap: s * 0.2 }}>
    <Logo name="steam" s={s} color="#fff" />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: s * 0.6, letterSpacing: s * 0.06, color: "#fff" }}>STEAMOS</div>
  </div>
);
const WinLogo: React.FC<{ s: number }> = ({ s }) => {
  const g = s * 0.06;
  const q = (s - g) / 2;
  return (
    <div style={{ width: s, height: s, position: "relative", filter: `drop-shadow(0 0 ${s * 0.12}px ${WBLUE})` }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: (i % 2) * (q + g), top: Math.floor(i / 2) * (q + g), width: q, height: q, background: "linear-gradient(135deg, #5fc3ff, #0a6cff)", borderRadius: s * 0.02 }} />
      ))}
    </div>
  );
};
const Badge: React.FC<{ children: React.ReactNode; color?: string; size?: number; solid?: boolean }> = ({ children, color = GLOW, size = 34, solid }) => (
  <div style={{ display: "inline-block", padding: `${size * 0.2}px ${size * 0.6}px`, borderRadius: size, border: `3px solid ${color}`, background: solid ? color : "rgba(0,0,0,0.35)", color: solid ? INK : color, fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: 2, textTransform: "uppercase", boxShadow: `0 0 24px ${color}66`, whiteSpace: "nowrap" }}>
    {children}
  </div>
);
const Person: React.FC<{ s: number; color: string; lit: boolean }> = ({ s, color, lit }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: lit ? `drop-shadow(0 0 12px ${color})` : undefined }}>
    <circle cx={50} cy={32} r={18} fill={lit ? color : "rgba(255,255,255,0.18)"} />
    <path d="M18 92 C18 62 82 62 82 92 Z" fill={lit ? color : "rgba(255,255,255,0.18)"} />
  </svg>
);
const Stamp: React.FC<{ at: number; text: string; color: string; size?: number; rot?: number }> = ({ at, text, color, size = 70, rot = -8 }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ease(t, at, 0.18, Easing.out(Easing.back(2)));
  return (
    <div style={{ transform: `scale(${2.4 - 1.4 * p}) rotate(${rot}deg)`, opacity: clamp01(p * 2), display: "inline-block", padding: "10px 34px", border: `7px solid ${color}`, borderRadius: 18, color, fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: 4, textShadow: `0 0 20px ${color}`, boxShadow: `0 0 30px ${color}88, inset 0 0 20px ${color}55`, background: "rgba(0,0,0,0.35)" }}>
      {text}
    </div>
  );
};
const Gauge: React.FC<{ v: number; s: number; color: string; label?: string }> = ({ v, s, color, label }) => {
  const a = -120 + 240 * v;
  return (
    <svg width={s} height={s * 0.72} viewBox="0 0 200 144">
      <path d="M30 120 A80 80 0 1 1 170 120" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={18} strokeLinecap="round" />
      <path d="M30 120 A80 80 0 1 1 170 120" fill="none" stroke={color} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${v * 335} 999`} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      <g transform={`rotate(${a} 100 100)`}>
        <line x1={100} y1={100} x2={100} y2={38} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      </g>
      <circle cx={100} cy={100} r={11} fill="#fff" />
      {label ? (
        <text x={100} y={140} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={22}>
          {label}
        </text>
      ) : null}
    </svg>
  );
};
const Bolt: React.FC<{ w: number; color: string; broken?: boolean; t: number }> = ({ w, color, broken, t }) => {
  const pts = Array.from({ length: 9 }).map((_, i) => `${(i / 8) * w},${30 + (i % 2 ? -1 : 1) * (10 + Math.sin(t * 30 + i) * 8)}`);
  return (
    <svg width={w} height={60} style={{ overflow: "visible" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} strokeDasharray={broken ? `${w * 0.38} ${w * 0.24}` : undefined} />
    </svg>
  );
};

// ---------- escenas (pantallas HUD) ----------
// B1. Gancho: 7 de cada 10 jugadores → NVIDIA; y SteamOS no se lleva con ella
const HookPlayers: React.FC = () => {
  const { t } = useT();
  const lit = (i: number) => t > 0.15 + i * 0.22 && i < 7;
  const pct = Math.min(7, Math.floor(clamp01((t - 0.1) / 1.6) * 7.99));
  return (
    <Pop at={0} until={T.sistema - 0.15} x={90} y={260} from="down">
      <Glass w={900} h={330} title="Jugadores de Steam">
        <div style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: 22 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} style={{ transform: `translateY(${lit(i) ? -10 : 0}px) scale(${lit(i) ? 1.08 : 1})` }}>
              <Person s={80} color={GLOW} lit={lit(i)} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26, marginTop: 6 }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: GLOW, textShadow: `0 0 30px ${GREEN}`, lineHeight: 1 }}>
            {pct}
            <span style={{ fontSize: 64, color: "#fff" }}> / 10</span>
          </div>
          <div style={{ opacity: ease(t, T.nvidia0 - 0.1, 0.25) }}>
            <Logo name="nvidia" s={96} color={GREEN} />
          </div>
        </div>
      </Glass>
    </Pop>
  );
};
const HookClash: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.sistema - 0.05 || t > T.porque + 0.2) return null;
  const x = sp(T.lleva, 300, 10);
  return (
    <>
      <Pop at={T.sistema} until={T.porque} x={130} y={330} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
          <NvLogo s={70} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff" }}>+</div>
          <SteamOsLogo s={70} />
        </div>
      </Pop>
      <Abs style={{ left: 420, top: 690 }}>
        <Bolt w={240} color={RED} broken t={t} />
      </Abs>
      <Abs style={{ left: 465, top: 610, transform: `scale(${x})`, opacity: clamp01(x * 3) }}>
        <svg width={150} height={150} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 20px ${RED})` }}>
          <circle cx={50} cy={50} r={44} fill="rgba(40,0,8,0.8)" stroke={RED} strokeWidth={8} />
          <path d="M32 32 L68 68 M68 32 L32 68" stroke={RED} strokeWidth={11} strokeLinecap="round" />
        </svg>
      </Abs>
    </>
  );
};

// B2. ¿Por qué? → Linux → a medias → abiertos (lentos) → oficiales (caja fuerte)
const BigQ: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.porque - 0.05 || t > T.linux0 + 0.3) return null;
  const p = sp(T.porque, 260, 12);
  const out = ease(t, T.linux0 - 0.1, 0.3);
  return (
    <Abs style={{ left: 0, right: 0, top: T.muchos < t ? 250 : 520, display: "flex", justifyContent: "center", transform: `scale(${p * (1 - out * 0.4)}) rotate(${Math.sin(t * 5) * 6}deg)`, opacity: 1 - out }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: T.muchos < t ? 220 : 520, color: "#fff", textShadow: `0 0 50px #8B7CFF, 0 0 120px #8B7CFF`, lineHeight: 1 }}>?</div>
    </Abs>
  );
};
const LinuxBlame: React.FC = () => {
  const { t } = useT();
  return (
    <Pop at={T.muchos} until={T.linux1 - 0.1} x={360} y={300} from="up">
      <Glass w={560} h={170} accent="#B9AEFF" title="¿Culpa de Linux?">
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 26px" }}>
          <Logo name="linux" s={70} color="#fff" />
          <div style={{ flex: 1, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
            <div style={{ width: `${100 - 50 * ease(t, T.noDel, 0.4)}%`, height: "100%", background: t > T.noDel ? "#FFB547" : RED, boxShadow: `0 0 14px ${RED}` }} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", width: 110 }}>{t > T.noDel ? "50%" : "100%"}</div>
        </div>
      </Glass>
    </Pop>
  );
};
const HalfLink: React.FC = () => {
  const { t } = useT();
  const fill = 0.5 * ease(t, T.medias - 0.3, 0.6);
  return (
    <Pop at={T.linux1 + 0.15} until={T.drivers0 - 0.1} x={140} y={330} from="down">
      <Glass w={800} h={200} title="NVIDIA en Linux">
        <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 30px" }}>
          <Logo name="nvidia" s={80} color={GREEN} />
          <div style={{ flex: 1, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.12)", overflow: "hidden", border: "2px solid rgba(255,255,255,0.3)" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: `repeating-linear-gradient(45deg, ${GREEN}, ${GREEN} 18px, ${GLOW} 18px, ${GLOW} 36px)`, backgroundPosition: `${t * 60}px 0` }} />
          </div>
          <Logo name="linux" s={80} color="#fff" />
        </div>
        <div style={{ position: "absolute", right: 30, top: 14, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#FFB547" }}>{Math.round(fill * 100)}%</div>
      </Glass>
    </Pop>
  );
};
// cubo de cristal (drivers abiertos) que rinde menos
const GlassCube: React.FC<{ s: number; t: number }> = ({ s, t }) => (
  <div style={{ width: s, height: s, perspective: 900 }}>
    <div style={{ width: s, height: s, position: "relative", transformStyle: "preserve-3d", transform: `rotateX(-22deg) rotateY(${30 + t * 40}deg)` }}>
      {[
        `translateZ(${s / 2}px)`,
        `rotateY(180deg) translateZ(${s / 2}px)`,
        `rotateY(90deg) translateZ(${s / 2}px)`,
        `rotateY(-90deg) translateZ(${s / 2}px)`,
        `rotateX(90deg) translateZ(${s / 2}px)`,
        `rotateX(-90deg) translateZ(${s / 2}px)`,
      ].map((tr, i) => (
        <div key={i} style={{ position: "absolute", inset: 0, transform: tr, background: "rgba(140,200,255,0.16)", border: "3px solid rgba(170,220,255,0.8)", boxShadow: "inset 0 0 30px rgba(140,200,255,0.4)", fontFamily: MONO, color: "rgba(200,235,255,0.85)", fontSize: s * 0.13, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
          {["</>", "{ }", "fn()", "01", "#!", "</>"][i]}
        </div>
      ))}
    </div>
  </div>
);
const OpenDrivers: React.FC = () => {
  const { t } = useT();
  const v = 0.75 - 0.5 * ease(t, T.rinden, 0.5);
  return (
    <Pop at={T.drivers0 - 0.05} until={T.oficiales - 0.15} x={330} y={330} from="left">
      <Glass w={620} h={560} accent="#9FD4FF" title="Drivers abiertos">
        <div style={{ display: "flex", justifyContent: "center", marginTop: 50 }}>
          <GlassCube s={200} t={t} />
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
          <Gauge v={v} s={240} color={v < 0.4 ? RED : "#FFB547"} />
        </div>
      </Glass>
    </Pop>
  );
};
const ClosedLabel: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Pop at={T.oficiales} until={T.pero - 0.15} x={300} y={300} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Logo name="nvidia" s={70} color={GREEN} />
          <Badge color="#fff">Oficiales</Badge>
        </div>
      </Pop>
      {/* código cerrado: binario tachado que cae */}
      {t > T.oficiales && t < T.pero
        ? Array.from({ length: 12 }).map((_, i) => (
            <Abs key={i} style={{ left: 60 + i * 85, top: 420 + ((t * 160 + rnd(i) * 600) % 700), fontFamily: MONO, fontSize: 34, color: "rgba(255,90,100,0.45)", filter: "blur(1px)" }}>
              {rnd(i + 3) > 0.5 ? "1010" : "0110"}
            </Abs>
          ))
        : null}
      <Pop at={T.cerrados + 0.25} until={T.pero - 0.15} x={330} y={1130} from="zoom">
        <Stamp at={T.cerrados + 0.25} text="CERRADO" color={RED} size={64} />
      </Pop>
    </>
  );
};

// B3. Re-gancho: Valve lo confirma, driver dentro de SteamOS (main tree), Griffais, arrancan y dan imagen
const Confirm: React.FC = () => (
  <>
    <Pop at={T.pero} until={T.el - 0.1} x={190} y={480} from="zoom">
      <Glass w={700} h={420} accent={STEAM}>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 70 }}>
          <Logo name="valve" s={300} color="#fff" />
        </div>
      </Glass>
    </Pop>
    <Pop at={T.confirmado} until={T.el - 0.1} x={90} y={1000} from="zoom">
      <Stamp at={T.confirmado} text="CONFIRMADO" color={GLOW} size={72} />
    </Pop>
  </>
);
const DriverChip: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.16, background: "linear-gradient(145deg, #2b3a10, #10180a)", border: `4px solid ${GLOW}`, boxShadow: `0 0 34px ${GREEN}, inset 0 0 20px ${GREEN}66`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
    <Logo name="nvidia" s={s * 0.42} color={GLOW} />
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: s * 0.2, color: GLOW, marginTop: 4 }}>{"</>"}</div>
    {Array.from({ length: 5 }).map((_, i) => (
      <React.Fragment key={i}>
        <div style={{ position: "absolute", left: -14, top: s * (0.15 + i * 0.17), width: 12, height: 6, background: GLOW }} />
        <div style={{ position: "absolute", right: -14, top: s * (0.15 + i * 0.17), width: 12, height: 6, background: GLOW }} />
      </React.Fragment>
    ))}
  </div>
);
const ChipFly: React.FC = () => {
  const { t } = useT();
  if (t < T.driver1 - 0.1 || t > T.steamOs + 0.5) return null;
  // sale de la gráfica (izquierda) y entra en la Steam Deck (derecha)
  const p = ease(t, T.driver1 + 0.4, T.dentro + 0.3 - T.driver1 - 0.4, Easing.inOut(Easing.cubic));
  const x = 190 + (690 - 190) * p;
  const y = 540 - Math.sin(p * Math.PI) * 180 + p * 160;
  const s = 170 * (1 - p * 0.65);
  const o = ease(t, T.driver1 - 0.1, 0.2) * (1 - ease(t, T.steamOs + 0.1, 0.3));
  return (
    <Abs style={{ left: x - s / 2, top: y - s / 2, opacity: o, transform: `rotate(${p * 360}deg)` }}>
      <DriverChip s={s} />
    </Abs>
  );
};
const MainTree: React.FC = () => {
  const { t } = useT();
  const m = ease(t, T.steamOs - 0.1, 0.5);
  return (
    <Pop at={T.dentro - 0.2} until={T.lo - 0.1} x={30} y={1030} from="down">
      <Glass w={700} h={250} accent={STEAM} title="SteamOS · main">
        <svg width={700} height={190} viewBox="0 0 860 190">
          <line x1={40} y1={130} x2={820} y2={130} stroke={STEAM} strokeWidth={8} />
          {[90, 230, 370, 640, 780].map((x) => (
            <circle key={x} cx={x} cy={130} r={16} fill={INK} stroke={STEAM} strokeWidth={7} />
          ))}
          <path d={`M90 50 C 300 50, 380 50, ${370 + 140 * m} ${50 + 80 * m}`} fill="none" stroke={GLOW} strokeWidth={8} />
          <circle cx={90} cy={50} r={16} fill={INK} stroke={GLOW} strokeWidth={7} />
          <circle cx={510} cy={130} r={22 * m} fill={GLOW} style={{ filter: `drop-shadow(0 0 12px ${GLOW})` }} />
          <text x={130} y={36} fill={GLOW} fontFamily="JetBrains Mono" fontWeight={800} fontSize={26}>nvidia driver</text>
        </svg>
      </Glass>
    </Pop>
  );
};
const Griffais: React.FC = () => {
  const { t } = useT();
  return (
    <Pop at={T.lo} until={T.graficas - 0.15} x={120} y={330} from="right">
      <Glass w={840} h={420} accent={STEAM}>
        <div style={{ display: "flex", alignItems: "center", gap: 30, padding: 34 }}>
          <div style={{ width: 170, height: 170, borderRadius: 85, background: `radial-gradient(circle at 40% 35%, #2a475e, #0b1420)`, border: `5px solid ${STEAM}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Logo name="valve" s={110} color="#fff" glow={false} />
          </div>
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", lineHeight: 1.05 }}>
              Pierre-Loup
              <br />
              Griffais
            </div>
            <div style={{ marginTop: 14 }}>
              <Badge color={STEAM} size={30}>
                Ingeniero · Valve
              </Badge>
            </div>
          </div>
        </div>
        {/* onda de voz: lo ha dicho en una entrevista */}
        <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", height: 90 }}>
          {Array.from({ length: 34 }).map((_, i) => (
            <div key={i} style={{ width: 10, borderRadius: 5, background: STEAM, height: 14 + Math.abs(Math.sin(t * 9 + i * 0.7)) * 60 * (0.4 + rnd(i) * 0.6) }} />
          ))}
        </div>
      </Glass>
    </Pop>
  );
};
const Boot: React.FC = () => {
  const { t } = useT();
  const on = ease(t, T.imagen - 0.15, 0.3);
  return (
    <>
      <Pop at={T.arrancan - 0.15} until={T.vale - 0.1} x={25} y={1060} from="down">
        <div style={{ display: "flex", gap: 30, alignItems: "flex-end" }}>
          <Glass w={290} h={240} accent={GLOW} title="Ventilador">
            <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}>
              <Gauge v={0.15 + 0.75 * ease(t, T.arrancan - 0.1, 0.6)} s={200} color={GLOW} />
            </div>
          </Glass>
          {/* monitor que se enciende */}
          <div style={{ width: 400, height: 260, borderRadius: 22, border: "10px solid #1c2230", background: on > 0 ? `linear-gradient(160deg, #1b2838, #2a475e)` : "#05070c", boxShadow: on > 0 ? `0 0 60px ${STEAM}88` : "none", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ opacity: on, transform: `scale(${0.6 + 0.4 * on})` }}>
              <SteamOsLogo s={64} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: `${(1 - on) * 50}%`, bottom: `${(1 - on) * 50}%`, background: "rgba(255,255,255,0.0)", borderTop: on < 1 ? "3px solid #fff" : undefined }} />
          </div>
        </div>
      </Pop>
      <Pop at={T.imagen + 0.05} until={T.vale - 0.1} x={420} y={985} from="zoom">
        <Badge color={GLOW} solid size={36}>
          Imagen OK
        </Badge>
      </Pop>
    </>
  );
};

// B4. ¿Ya puedo borrar Windows? Calma. Rinde menos. Lleva años.
const Trash: React.FC<{ s: number; open: number }> = ({ s, open }) => (
  <svg width={s} height={s * 1.2} viewBox="0 0 100 120">
    <g transform={`rotate(${-open * 35} 18 22)`}>
      <rect x={10} y={14} width={80} height={12} rx={4} fill="#d9e2ee" stroke={INK} strokeWidth={4} />
      <rect x={38} y={6} width={24} height={10} rx={3} fill="#d9e2ee" stroke={INK} strokeWidth={4} />
    </g>
    <path d="M18 30 L26 112 L74 112 L82 30 Z" fill="#c4cfdd" stroke={INK} strokeWidth={4} />
    {[36, 50, 64].map((x) => (
      <line key={x} x1={x} y1={42} x2={x} y2={100} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    ))}
  </svg>
);
const Cursor: React.FC<{ s?: number }> = ({ s = 60 }) => (
  <svg width={s} height={s * 1.3} viewBox="0 0 30 40">
    <path d="M2 2 L2 32 L10 25 L15 37 L20 35 L15 23 L26 23 Z" fill="#fff" stroke="#000" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);
const DeleteWindows: React.FC = () => {
  const { t } = useT();
  if (t < T.vale - 0.05 || t > T.rinde + 0.2) return null;
  // arrastra el logo hacia la papelera; con "calma" vuelve a su sitio
  const drag = ease(t, T.borrar - 0.1, 0.8, Easing.inOut(Easing.cubic)) * (1 - ease(t, T.calma + 0.05, 0.35, Easing.out(Easing.back(1.6))));
  const wx = 200 + 420 * drag;
  const wy = 470 + 120 * drag;
  const o = ease(t, T.vale - 0.05, 0.2) * (1 - ease(t, T.rinde - 0.1, 0.25));
  const stop = ease(t, T.calma - 0.05, 0.2) * (1 - ease(t, T.rinde - 0.1, 0.25));
  return (
    <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <Abs style={{ left: 640, top: 500 }}>
        <Trash s={260} open={drag} />
      </Abs>
      <Abs style={{ left: wx, top: wy, transform: `scale(${1 - drag * 0.35}) rotate(${drag * -12}deg)` }}>
        <WinLogo s={250} />
        <Abs style={{ left: 170, top: 170 }}>
          <Cursor />
        </Abs>
      </Abs>
      {stop > 0 ? (
        <Abs style={{ left: 300, top: 980, transform: `scale(${0.5 + 0.5 * stop})`, opacity: stop }}>
          <svg width={180} height={180} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 18px ${RED})` }}>
            <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill={RED} stroke="#fff" strokeWidth={5} />
            <rect x={22} y={44} width={56} height={12} rx={4} fill="#fff" />
          </svg>
        </Abs>
      ) : null}
    </Abs>
  );
};
const PerfBars: React.FC = () => {
  const { t } = useT();
  const g = ease(t, T.rinde + 0.1, 0.7);
  const rows: [string, number, string, React.ReactNode][] = [
    ["Mejor driver", 0.95, GLOW, <Logo key="a" name="nvidia" s={46} color={GREEN} glow={false} />],
    ["SteamOS hoy", 0.6, STEAM, <Logo key="b" name="steam" s={46} color="#fff" glow={false} />],
  ];
  return (
    <Pop at={T.rinde} until={T.importante - 0.25} x={330} y={1000} from="down">
      <Glass w={720} h={300} accent="#FFB547" title="Rendimiento">
        {rows.map(([n, v, c, ic], i) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 28px 0" }}>
            {ic}
            <div style={{ width: 200, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#fff" }}>{n}</div>
            <div style={{ flex: 1, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ width: `${v * g * 100}%`, height: "100%", borderRadius: 12, background: c, boxShadow: `0 0 18px ${c}` }} />
            </div>
          </div>
        ))}
      </Glass>
    </Pop>
  );
};
const Years: React.FC = () => {
  const { t } = useT();
  const months = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  const k = Math.max(0, Math.floor((t - T.propio) * 14));
  return (
    <Pop at={T.propio} until={T.importante - 0.25} x={320} y={300} from="up">
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <div style={{ width: 230, height: 250, borderRadius: 24, background: "#fff", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", transform: `rotate(${Math.sin(t * 20) * 2}deg)` }}>
          <div style={{ height: 70, background: RED, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{months[k % 12]}</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: INK, textAlign: "center", lineHeight: "170px" }}>{((k * 7) % 28) + 1}</div>
        </div>
        {/* reloj de arena */}
        <svg width={150} height={220} viewBox="0 0 60 90" style={{ transform: `rotate(${Math.floor((t - T.propio) / 1.2) * 180 + ease((t - T.propio) % 1.2, 0.9, 0.3) * 180}deg)` }}>
          <path d="M8 4 H52 M8 86 H52 M12 4 C12 30 48 30 48 45 C48 60 12 60 12 86 M48 4 C48 30 12 30 12 45 C12 60 48 60 48 86" fill="none" stroke="#FFB547" strokeWidth={4} strokeLinecap="round" />
          <path d="M18 70 Q30 58 42 70 L44 82 H16 Z" fill="#FFB547" />
        </svg>
      </div>
    </Pop>
  );
};

// B5. La dirección: SteamOS sobre Arch Linux → el resto de Linux; Windows manda, pero hay rival; pregunta
const Compass: React.FC = () => {
  const { t } = useT();
  const a = -60 + 105 * ease(t, T.direccion - 0.1, 0.6, Easing.out(Easing.back(2)));
  return (
    <Pop at={T.importante - 0.1} until={T.steam2 - 0.1} x={340} y={430} from="zoom">
      <svg width={400} height={400} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 20px ${ARCH})` }}>
        <circle cx={50} cy={50} r={44} fill="rgba(10,10,40,0.6)" stroke={ARCH} strokeWidth={4} />
        {[0, 90, 180, 270].map((d) => (
          <line key={d} x1={50} y1={10} x2={50} y2={18} stroke="#fff" strokeWidth={3} transform={`rotate(${d} 50 50)`} />
        ))}
        <g transform={`rotate(${a} 50 50)`}>
          <polygon points="50,14 57,50 43,50" fill={GLOW} />
          <polygon points="50,86 57,50 43,50" fill="#fff" opacity={0.6} />
        </g>
        <circle cx={50} cy={50} r={5} fill="#fff" />
      </svg>
    </Pop>
  );
};
const ArchBase: React.FC = () => {
  const { t } = useT();
  return (
    <Pop at={T.basado - 0.1} until={T.windows1 - 0.1} x={140} y={830} from="down">
      <div style={{ width: 800, height: 210, borderRadius: 30, background: `linear-gradient(180deg, ${ARCH}, #0b4f78)`, boxShadow: `0 0 60px ${ARCH}aa, 0 30px 0 #07324d`, display: "flex", alignItems: "center", justifyContent: "center", gap: 30, transform: `perspective(900px) rotateX(${18 + Math.sin(t) * 3}deg)` }}>
        <Logo name="archlinux" s={130} color="#fff" />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#fff" }}>Arch Linux</div>
      </div>
    </Pop>
  );
};
const Spread: React.FC = () => {
  const { t } = useT();
  if (t < T.mejora - 0.1 || t > T.windows1 + 0.1) return null;
  const targets = [
    [130, 1180],
    [390, 1250],
    [650, 1180],
  ];
  const o = ease(t, T.mejora - 0.1, 0.3) * (1 - ease(t, T.windows1 - 0.15, 0.2));
  return (
    <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {targets.map(([x, y], i) => {
          const p = ease(t, T.mejora + i * 0.15, 0.6);
          const x0 = 540;
          const y0 = 640;
          const d = `M${x0} ${y0} Q ${(x0 + x) / 2} ${y0 + 100}, ${x0 + (x - x0) * p} ${y0 + (y - 120 - y0) * p}`;
          return <path key={i} d={d} fill="none" stroke={GLOW} strokeWidth={8} strokeDasharray="22 16" strokeDashoffset={-t * 120} style={{ filter: `drop-shadow(0 0 8px ${GLOW})` }} />;
        })}
      </svg>
      {targets.map(([x, y], i) => (
        <Pop key={i} at={T.mejora + 0.45 + i * 0.15} until={T.windows1 - 0.15} x={x - 70} y={y - 120} from="zoom">
          <div style={{ width: 140, height: 140, borderRadius: 34, background: "rgba(255,255,255,0.1)", border: `3px solid ${i === 1 ? "#fff" : ARCH}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 30px ${ARCH}88` }}>
            <Logo name={i === 0 ? "archlinux" : i === 1 ? "linux" : "steamdeck"} s={86} color="#fff" glow={false} />
          </div>
        </Pop>
      ))}
    </Abs>
  );
};
const Crown: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 0.7} viewBox="0 0 100 70" style={{ filter: "drop-shadow(0 0 16px #FFD24A)" }}>
    <path d="M6 62 L10 18 L32 40 L50 6 L68 40 L90 18 L94 62 Z" fill="#FFD24A" stroke="#7a4b00" strokeWidth={4} strokeLinejoin="round" />
    {[10, 50, 90].map((x, i) => (
      <circle key={i} cx={x} cy={[18, 6, 18][i]} r={6} fill="#fff4c2" stroke="#7a4b00" strokeWidth={3} />
    ))}
  </svg>
);
const WinKing: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const c = sp(T.mandando - 0.1, 240, 11);
  return (
    <Pop at={T.windows1 - 0.1} until={T.pero2 - 0.05} x={340} y={460} from="zoom">
      <div style={{ position: "relative", width: 400, height: 520 }}>
        <Abs style={{ left: 70, top: -40 - (1 - c) * 300, opacity: clamp01(c * 2), transform: `rotate(${Math.sin(t * 3) * 6}deg)` }}>
          <Crown s={260} />
        </Abs>
        <Abs style={{ left: 50, top: 170 }}>
          <WinLogo s={300} />
        </Abs>
      </div>
    </Pop>
  );
};
const Versus: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < T.pero2 - 0.05 || t > T.te + 0.2) return null;
  const p = sp(T.rival - 0.1, 260, 10);
  const o = 1 - ease(t, T.te - 0.1, 0.25);
  return (
    <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <Abs style={{ left: 70 - (1 - sp(T.pero2, 200, 14)) * 500, top: 640 }}>
        <WinLogo s={260} />
      </Abs>
      <Abs style={{ left: 380, top: 680, transform: `scale(${p}) rotate(${-8 + Math.sin(t * 14) * 3}deg)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontStyle: "italic", fontSize: 190, color: "#FFD24A", WebkitTextStroke: "8px #3a1800", textShadow: "0 0 50px #ff7a00, 8px 8px 0 #3a1800" }}>VS</div>
      </Abs>
      <Pop at={T.rival} until={T.te - 0.1} x={260} y={430} from="up">
        <Badge color="#FFD24A" size={44}>
          Rival de verdad
        </Badge>
      </Pop>
    </Abs>
  );
};
const Poll: React.FC = () => {
  const { t } = useT();
  const a = 0.5 + 0.08 * Math.sin(t * 2.4);
  const g = ease(t, T.te + 0.2, 0.6);
  const pick = t > T.windows2 ? 1 : t > T.steam3 ? 0 : -1;
  return (
    <Pop at={T.te - 0.05} until={T.sigueme - 0.2} x={30} y={900} from="down">
      <Glass w={720} h={330} accent="#FFD24A" title="¿Tú qué harías?">
        {[
          ["SteamOS", a, STEAM, "steam"],
          ["Windows", 1 - a, WBLUE, ""],
        ].map(([n, v, c, l], i) => (
          <div key={i} style={{ margin: "18px 28px 0", height: 92, borderRadius: 22, position: "relative", background: "rgba(255,255,255,0.08)", border: `3px solid ${pick === i ? "#fff" : "rgba(255,255,255,0.2)"}`, overflow: "hidden", transform: `scale(${pick === i ? 1.03 : 1})` }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(v as number) * g * 100}%`, background: `${c as string}88` }} />
            <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 18 }}>
              {l ? <Logo name={l as string} s={50} color="#fff" glow={false} /> : <WinLogo s={46} />}
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff" }}>{n as string}</div>
            </div>
            <div style={{ position: "absolute", right: 24, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>{Math.round((v as number) * g * 100)}%</div>
          </div>
        ))}
      </Glass>
    </Pop>
  );
};
const Skull: React.FC = () => (
  <Pop at={T.muerte - 0.05} until={T.sigueme - 0.2} x={760} y={430} from="zoom">
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff", padding: "10px 24px", borderRadius: 20, background: WBLUE, boxShadow: `0 0 30px ${WBLUE}`, transform: "rotate(8deg)" }}>Team Windows</div>
  </Pop>
);

// ---------- subtítulos 1–3 palabras ----------
const KEY = new Set(["7", "10", "nvidia", "valve", "linux", "medias", "abiertos", "menos", "cerrados", "fuerte", "confirmado", "steam", "os", "arrancan", "imagen", "windows", "calma", "anos", "direccion", "arch", "rival", "muerte", "sigueme"].map(norm));
const FIX: Record<string, string> = { Pierre: "Pierre-Loup", "Lugrifé,": "Griffais," };
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w0) => {
    const w = { ...w0, w: FIX[w0.w] ?? w0.w };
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
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  return (
    <Abs style={{ top: 1395, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ display: "flex", gap: 12, background: "rgba(8,10,20,0.78)", border: "3px solid rgba(255,255,255,0.18)", borderRadius: 26, padding: "8px 20px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, letterSpacing: -1, color: !said ? "rgba(255,255,255,0.4)" : key ? INK : "#fff", background: said && key ? GLOW : "transparent", borderRadius: 14, padding: "0 10px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

// marca
const Brand: React.FC = () => (
  <Abs style={{ left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "rgba(255,255,255,0.75)", letterSpacing: 4, padding: "6px 18px", borderRadius: 14, background: "rgba(0,0,0,0.3)" }}>noticiasde.ia</div>
  </Abs>
);

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(-110px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={420} />
    </Abs>
  );
};

export const NvidiaReel: React.FC = () => {
  const { t } = useT();
  const gpu = useGLB(MODELS.gpu);
  const deck = useGLB(MODELS.deck);
  const tux = useGLB(MODELS.tux);
  const safe = useGLB(MODELS.safe);
  const lock = useGLB(MODELS.lock);
  const ready = gpu && deck && tux && safe && lock;
  const vis3d = ALLKEYS.some((k) => {
    const p = kf(t, k) ?? kf(t + 0.1, k) ?? kf(t - 0.1, k);
    return !!p;
  });
  const fade = Math.min(clamp01(t / 0.08), clamp01((DURATION + 0.4 - t) / 0.4));
  const shakeAt = [T.lleva, T.cerrados + 0.25, T.pero, T.confirmado, T.calma, T.rival].find((s) => t > s && t < s + 0.4);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 16 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.05, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.012 + kick}) rotate(${Math.sin(t * 0.55) * 0.5}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        <GpuGlow />
        <BigQ />
        {ready && vis3d ? (
          <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
            <Stage3D sc={{ gpu, deck, tux, safe, lock }} />
          </ThreeCanvas>
        ) : null}
        <HookPlayers />
        <HookClash />
        <LinuxBlame />
        <HalfLink />
        <OpenDrivers />
        <ClosedLabel />
        <Confirm />
        <ChipFly />
        <MainTree />
        <Griffais />
        <Boot />
        <DeleteWindows />
        <PerfBars />
        <Years />
        <Compass />
        <ArchBase />
        <Spread />
        <WinKing />
        <Versus />
        <Poll />
        <Skull />
        <Outro />
      </AbsoluteFill>
      <Brand />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,10,0.55))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/nvidia-steamos.wav")} />}
    </AbsoluteFill>
  );
};
