// Reel "Quick Sort con capibaras" (2026-11-10), episodio 2 del formato "algoritmo con animales" (plantilla:
// src/bubble/BubbleReel.tsx). Referencia de Adnan Dcej0rHipgX: partición de Lomuto, el último es el pivote, contadores
// de comparaciones/intercambios y frases cortas. Mismo escenario: balsa en la jungla, capibaras con su número en la
// barriga y altura proporcional. Pivote = placa dorada + gema encima; menores = turquesa; mayores = coral; colocados = verde.
// La traza sale de ./quickSort.ts. Sin voz: SFX del banco (tools/mix_quick.py).
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import "@fontsource/montserrat/900.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { GEST, mascot } from "../kit/mascota";
import { preparar } from "../bubble/algoritmos";
import { quickSort, PasoQ } from "./quickSort";

export const ALGO = quickSort([5, 2, 8, 1, 7, 3, 6, 4]);
const INICIO = 0.5; // el primer paso empieza aquí (el fotograma 0 ya enseña la escena: gancho)
const PLAN = preparar(ALGO, INICIO);
export const DURATION = PLAN.total + 0.1;
export const MIX = "mix/quick.wav";
const info = (t: number) => (PLAN.estado(t).paso as PasoQ).info;

const N = ALGO.inicial.length;
const SP = 0.84; // separación entre capibaras
const slotX = (k: number) => (k - (N - 1) / 2) * SP;
const altura = (v: number) => 0.62 + ((v - 1) / (N - 1)) * 0.72; // 1 = la más bajita, N = la más alta

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = clamp01(x);
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};

// ---------- carga de modelos ----------
const cache = new Map<string, Promise<THREE.Group>>();
const load = (file: string) => {
  if (!cache.has(file)) cache.set(file, new Promise((res, rej) => new GLTFLoader().load(staticFile(file), (g) => res(g.scene), undefined, rej)));
  return cache.get(file)!;
};
const useModels = (files: string[]) => {
  const [m, setM] = useState<Record<string, THREE.Group> | null>(null);
  const [h] = useState(() => delayRender("modelos capibaras quick", { timeoutInMilliseconds: 170000 }));
  useEffect(() => {
    Promise.all(files.map(load))
      .then((arr) => {
        const o: Record<string, THREE.Group> = {};
        files.forEach((f, i) => (o[f] = arr[i]));
        setM(o);
        requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
      })
      .catch((e) => {
        console.error(e);
        continueRender(h);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return m;
};

// saca un nodo (o la escena entera) con su transformación de mundo, lo centra en XZ, base en y=0 y alto = 1
const prep = (root: THREE.Object3D, name?: string, by: "h" | "max" = "h") => {
  root.updateMatrixWorld(true);
  const src = name ? root.getObjectByName(name) : root;
  if (!src) throw new Error("Nodo no encontrado: " + name);
  const c = src.clone(true);
  if (name) {
    src.matrixWorld.decompose(c.position, c.quaternion, c.scale);
  }
  const inner = new THREE.Group();
  inner.add(c);
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const s = new THREE.Vector3();
  const ctr = new THREE.Vector3();
  box.getSize(s);
  box.getCenter(ctr);
  const k = 1 / (by === "h" ? s.y : Math.max(s.x, s.y, s.z));
  const g = new THREE.Group();
  inner.position.set(-ctr.x, -box.min.y, -ctr.z);
  const sc = new THREE.Group();
  sc.add(inner);
  sc.scale.setScalar(k);
  g.add(sc);
  g.userData.size = s.clone().multiplyScalar(k);
  return g;
};

// las plantas del pack vienen en colores neón: se pintan en verdes planos (low-poly, como la referencia)
const VERDES = ["#3E9B4F", "#58B05A", "#2F8A55", "#6CBF5B", "#3A8F44", "#4FA866"];
const verde = (g: THREE.Group, i: number) => {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.material = new THREE.MeshStandardMaterial({ color: VERDES[i % VERDES.length], flatShading: true, roughness: 0.9, side: THREE.DoubleSide });
  });
  return g;
};

const M = {
  capi: "modelos3d/capibaras/capibara.glb",
  palm: "modelos3d/capibaras/palmeras.glb",
  exo: "modelos3d/capibaras/plantas-exoticas.glb",
  nen: "modelos3d/capibaras/nenufares.glb",
};

// ---------- texturas de canvas ----------
type Kind = "normal" | "fijo" | "piv" | "menor" | "mayor";
const BADGE: Record<Kind, [string, string, string]> = {
  normal: ["#FFF8EA", "#3A2414", "#20140B"],
  fijo: ["#2FD27A", "#0E5A33", "#fff"],
  piv: ["#FFC93A", "#7A4A00", "#3A2200"],
  menor: ["#2EC9D6", "#0B4E57", "#fff"],
  mayor: ["#FF7A5C", "#7A2414", "#fff"],
};
const badgeTex = (n: number, kind: Kind) => {
  const [bg, st, fg] = BADGE[kind];
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.beginPath();
  x.arc(128, 128, 118, 0, Math.PI * 2);
  x.fillStyle = bg;
  x.fill();
  x.lineWidth = 14;
  x.strokeStyle = st;
  x.stroke();
  x.fillStyle = fg;
  x.font = "900 170px Montserrat";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(String(n), 128, 140);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const ringTex = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 60, 128, 128, 126);
  g.addColorStop(0, "rgba(255,210,80,0)");
  g.addColorStop(0.62, "rgba(255,210,80,0.0)");
  g.addColorStop(0.75, "rgba(255,214,90,0.95)");
  g.addColorStop(0.86, "rgba(255,180,40,0.5)");
  g.addColorStop(1, "rgba(255,170,30,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
};
const shadowTex = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(20,12,4,0.55)");
  g.addColorStop(1, "rgba(20,12,4,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

// ---------- escena 3D ----------
type Kit = {
  capi: THREE.Group;
  palms: THREE.Group[];
  plants: THREE.Group[];
  pads: THREE.Group[];
  badges: Record<Kind, THREE.Texture[]>;
  ring: THREE.Texture;
  shadow: THREE.Texture;
};

const CAPI_ROT = 0; // giro del modelo para que mire a cámara (se ajusta con stills)

const Clone: React.FC<{ src: THREE.Group; p: [number, number, number]; s: number; ry?: number }> = ({ src, p, s, ry = 0 }) => {
  const o = useMemo(() => src.clone(true), [src]);
  return <primitive object={o} position={p} scale={s} rotation={[0, ry, 0]} />;
};

const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.fog = new THREE.Fog("#E9C58E", 40, 95);
  }, [scene]);
  cam.fov = 30;
  cam.position.set(Math.sin(t * 0.35) * 0.2, 3.0 + Math.sin(t * 0.5) * 0.05, 25.5);
  cam.lookAt(0, -1.75, 0);
  cam.updateProjectionMatrix();
  return null;
};

const Raft: React.FC<{ t: number }> = ({ t }) => {
  const w = N * SP + 0.9;
  const bob = Math.sin(t * 1.6) * 0.025;
  return (
    <group position={[0, bob, 0]} rotation={[0, 0, Math.sin(t * 1.1) * 0.006]}>
      {[-0.52, 0, 0.52].map((z, i) => (
        <group key={z}>
          <mesh position={[0, -0.27, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.27, 0.27, w + (i === 1 ? 0.25 : 0), 9]} />
            <meshStandardMaterial color={i === 1 ? "#8A5528" : "#7A4A22"} roughness={0.9} flatShading />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * ((w + (i === 1 ? 0.25 : 0)) / 2 + 0.002), -0.27, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.22, 0.22, 0.01, 9]} />
              <meshStandardMaterial color="#D9A15E" roughness={0.8} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {/* cuerdas */}
      {[-w / 2 + 0.35, w / 2 - 0.35].map((x) => (
        <mesh key={x} position={[x, -0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.035, 6, 16, Math.PI * 2]} />
          <meshStandardMaterial color="#D8C08A" roughness={1} />
        </mesh>
      ))}
      {/* tablón superior para que pisen plano */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[w - 0.1, 0.06, 1.25]} />
        <meshStandardMaterial color="#A86F37" roughness={0.85} flatShading />
      </mesh>
      {Array.from({ length: Math.floor(w / 0.42) }).map((_, i) => (
        <mesh key={i} position={[-w / 2 + 0.25 + i * 0.42, 0.012, 0]}>
          <boxGeometry args={[0.02, 0.005, 1.25]} />
          <meshStandardMaterial color="#6E431D" />
        </mesh>
      ))}
    </group>
  );
};

const Water: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh position={[0, -0.42, -10]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[80, 60, 1, 1]} />
      <meshStandardMaterial color="#2C9C8E" roughness={0.25} metalness={0.15} />
    </mesh>
    {/* reflejos que se mueven */}
    {Array.from({ length: 14 }).map((_, i) => {
      const x = ((i * 2.9 + t * (0.25 + (i % 3) * 0.08)) % 14) - 7;
      const z = -2 + ((i * 1.7) % 9) - 1;
      return (
        <mesh key={i} position={[x, -0.41, z + 3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.6 + (i % 4) * 0.25, 0.035]} />
          <meshBasicMaterial color="#BFF3E6" transparent opacity={0.45} />
        </mesh>
      );
    })}
  </group>
);

const Hills: React.FC = () => (
  <group>
    {[
      [-11, -24, 7, "#2E7A4A"],
      [-3, -28, 9, "#276B43"],
      [6, -25, 8, "#2E7A4A"],
      [13, -22, 6, "#358A50"],
      [-15, -18, 5, "#3F9455"],
      [16, -17, 5, "#3F9455"],
    ].map(([x, z, r, c], i) => (
      <mesh key={i} position={[x as number, -2.2, z as number]} scale={[1.6, 0.3, 1]}>
        <icosahedronGeometry args={[r as number, 1]} />
        <meshStandardMaterial color={c as string} flatShading roughness={1} />
      </mesh>
    ))}
    {/* orillas con hierba a los lados */}
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 7.2, -0.9, -3.5]} scale={[2.6, 0.55, 3]}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#4E9A4A" flatShading roughness={1} />
      </mesh>
    ))}
  </group>
);

const Capi: React.FC<{ k: Kit; v: number; t: number }> = ({ k, v, t }) => {
  const st = PLAN.estado(t);
  const H = altura(v);
  const pos = st.orden.indexOf(v);
  let x = slotX(pos);
  let y = 0;
  let z = 0;
  let ry = 0;
  let rz = 0;
  let sy = 1;
  let sx = 1;
  const p = st.paso;
  const breathe = 1 + Math.sin(t * 3 + v) * 0.012;
  if (p.swap && (pos === p.swap[0] || pos === p.swap[1])) {
    const [a, b] = p.swap;
    const other = st.orden[pos === a ? b : a];
    const to = pos === a ? b : a;
    const u = smooth(st.u);
    x = slotX(pos) + (slotX(to) - slotX(pos)) * u;
    const arc = Math.sin(Math.PI * clamp01(st.u));
    const dist = Math.abs(to - pos);
    if (v > other) {
      // el grande salta por delante (más alto cuanto más lejos va)
      y = arc * (0.4 + H * 0.18); // techo fijo: la más alta no llega al título (regla 12)
      z = arc * (0.75 + Math.min(dist - 1, 3) * 0.12);
      ry = Math.sign(to - pos) * arc * 0.5;
      rz = -Math.sign(to - pos) * arc * 0.18;
    } else {
      // el pequeño pasa por detrás con un saltito (más atrás si cruza a otros)
      y = arc * (0.08 + (dist - 1) * 0.05);
      z = -arc * (dist > 1 ? 0.95 : 0.45);
      ry = Math.sign(to - pos) * arc * 0.35;
    }
    // anticipación y aplastado al aterrizar
    if (st.u < 0.15) {
      const q = Math.sin((st.u / 0.15) * Math.PI);
      sy = 1 - q * 0.1;
      sx = 1 + q * 0.06;
    }
    if (st.u > 0.85) {
      const q = Math.sin(((st.u - 0.85) / 0.15) * Math.PI);
      sy = 1 - q * 0.12;
      sx = 1 + q * 0.08;
    }
  } else if (p.cmp && (pos === p.cmp[0] || pos === p.cmp[1]) && !p.swap) {
    // comparados sin cambio: se miran y dan un botecito
    const q = Math.sin(Math.PI * clamp01(st.u));
    y = q * 0.06;
    ry = (pos === p.cmp[0] ? 1 : -1) * q * 0.35;
  }
  if (p.fin) {
    const ft = t - st.t0;
    const ph = ft * 7.5 - pos * 0.55;
    if (ph > 0) {
      y = Math.abs(Math.sin(ph)) * 0.32;
      ry = Math.sin(ph * 0.5) * 0.4;
      const land = Math.max(0, Math.cos(ph)) ** 8;
      sy = 1 - land * 0.08;
    }
  }
  const capi = useMemo(() => k.capi.clone(true), [k.capi]);
  const inf = (st.paso as PasoQ).info;
  const kind: Kind = st.fijos.has(v) ? "fijo" : inf.piv === v ? "piv" : inf.menores.includes(v) ? "menor" : inf.mayores.includes(v) ? "mayor" : "normal";
  const size = k.capi.userData.size as THREE.Vector3;
  const front = size.z / 2 + 0.02;
  return (
    <group position={[x, y, z]}>
      {/* sombra en el tablón */}
      <mesh position={[0, 0.02 - y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={(H * 0.75) / (1 + y * 1.4)}>
        <planeGeometry args={[1, 0.8]} />
        <meshBasicMaterial map={k.shadow} transparent depthWrite={false} />
      </mesh>
      <group rotation={[0, ry, rz]} scale={[H * sx, H * sy * breathe, H * sx]}>
        <primitive object={capi} rotation={[0, CAPI_ROT, 0]} />
        {kind === "piv" ? (
          <group position={[0, 1.18 + Math.sin(t * 4) * 0.04, 0]} rotation={[0, t * 2.2, 0]} scale={(0.17 / H) * (0.9 + 0.1 * Math.sin(t * 8))}>
            <mesh>
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#FFC93A" emissive="#B87400" emissiveIntensity={0.55} flatShading metalness={0.3} roughness={0.35} />
            </mesh>
          </group>
        ) : null}
        <mesh position={[0, 0.27, front]} scale={0.27}>
          <circleGeometry args={[0.5, 40]} />
          <meshBasicMaterial map={k.badges[kind][v - 1]} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const Rings: React.FC<{ k: Kit; t: number }> = ({ k, t }) => {
  const st = PLAN.estado(t);
  const c = st.paso.cmp;
  if (!c || st.paso.fin) return null;
  const a = smooth(st.u * 5) * (1 - smooth((st.u - 0.85) * 6.6));
  return (
    <group>
      {c.map((pos, i) => (
        <mesh key={i} position={[slotX(pos), 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.95 + Math.sin(t * 12) * 0.03}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={k.ring} transparent opacity={a} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// franja dorada en la balsa bajo el trozo lo..hi que se está ordenando
const Rango: React.FC<{ t: number }> = ({ t }) => {
  const r = info(t).rango;
  if (!r) return null;
  const x0 = slotX(r[0]) - SP / 2 + 0.04;
  const x1 = slotX(r[1]) + SP / 2 - 0.04;
  return (
    <mesh position={[(x0 + x1) / 2, 0.025, 0.42]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[x1 - x0, 0.22]} />
      <meshBasicMaterial color="#FFD86A" transparent opacity={0.55 + Math.sin(t * 5) * 0.1} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

const World: React.FC<{ k: Kit; t: number }> = ({ k, t }) => {
  const sway = (i: number) => Math.sin(t * 1.2 + i) * 0.025;
  return (
    <>
      <CamRig t={t} />
      <hemisphereLight args={["#FFE6C2", "#2E5A3A", 1.35]} />
      <directionalLight position={[-5, 9, 8]} intensity={2.1} color="#FFD7A0" />
      <directionalLight position={[6, 4, -6]} intensity={0.9} color="#9FE8FF" />
      <ambientLight intensity={0.35} />
      <Hills />
      <Water t={t} />
      {/* fondo de palmeras */}
      {[
        [-6.2, -6, 4.6, 0],
        [-4.4, -9, 5.4, 1],
        [5.8, -7, 5.0, 2],
        [3.6, -10, 5.8, 3],
        [-1.2, -13, 6.2, 4],
        [8.5, -11, 6.0, 5],
        [-9, -10, 5.5, 0],
      ].map(([x, z, s, i]) => (
        <group key={`${x}`} rotation={[0, 0, sway(i)]} position={[x, -0.5, z]}>
          <Clone src={k.palms[i % k.palms.length]} p={[0, 0, 0]} s={s} ry={i * 1.3} />
        </group>
      ))}
      {/* plantas en las orillas */}
      {[
        [-5.6, -1.2, 1.6, 0],
        [-3.3, -4.6, 2.2, 1],
        [5.7, -1.0, 1.7, 2],
        [3.1, -4.8, 2.0, 3],
        [-6.6, -3.6, 2.6, 4],
        [6.8, -4.2, 2.4, 5],
      ].map(([x, z, s, i]) => (
        <group key={`p${x}`} rotation={[sway(i + 3), 0, sway(i)]} position={[x, -0.5, z]}>
          <Clone src={k.plants[i % k.plants.length]} p={[0, 0, 0]} s={s} ry={i} />
        </group>
      ))}
      {/* nenúfares delante */}
      {[
        [-3.4, 2.2, 0.9, 0],
        [-1.4, 3.3, 0.7, 1],
        [-0.9, 2.5, 0.8, 2],
        [-2.6, 4.6, 0.6, 3],
        [-0.2, 5.6, 0.75, 4],
        [-4.6, 4.0, 0.8, 5],
        [1.6, 5.0, 0.7, 6],
      ].map(([x, z, s, i]) => (
        <Clone key={`n${x}`} src={k.pads[i % k.pads.length]} p={[x, -0.43 + Math.sin(t * 1.3 + i) * 0.01, z]} s={s} ry={i * 0.9 + t * 0.04} />
      ))}
      <Raft t={t} />
      <group position={[0, Math.sin(t * 1.6) * 0.025, 0]}>
        <Rings k={k} t={t} />
        <Rango t={t} />
        {ALGO.inicial.map((v) => (
          <Capi key={v} k={k} v={v} t={t} />
        ))}
      </group>
    </>
  );
};

// ---------- capas 2D ----------
const MONO = "'JetBrains Mono', monospace";
const KW = new Set(["for", "in", "if", "else", "break", "return", "while", "def", "and", "or", "not"]);
const BI = new Set(["len", "range", "print", "True", "False", "quick_sort"]);
const tokens = (line: string) => {
  const out: { s: string; c: string }[] = [];
  const ci = line.indexOf("#");
  const com = ci >= 0 ? line.slice(ci) : "";
  if (ci >= 0) line = line.slice(0, ci);
  const re = /(\s+|\d+|[A-Za-z_]+|.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const s = m[0];
    let c = "#F4F1EA";
    if (/^\d+$/.test(s)) c = "#FF9B6A";
    else if (KW.has(s)) c = "#FF7AC6";
    else if (BI.has(s)) c = "#7FE3FF";
    else if (/^[\[\]\(\),:=+\->]$/.test(s)) c = "#C9C2D8";
    out.push({ s, c });
  }
  if (com) out.push({ s: com, c: "#7C8A86" });
  return out;
};

const CODE_TOP = 968;
const HEAD = 56; // barra de ventana: nombre del archivo + contadores
const LH = 38;
const PAD = 14;
const VARS_H = 50;
const CARD_H = HEAD + PAD + LH * ALGO.codigo.length + VARS_H + 12;

const CodeCard: React.FC<{ t: number }> = ({ t }) => {
  const st = PLAN.estado(t);
  // la barra se desliza entre líneas
  const prevLine = st.idx > 0 ? ALGO.pasos[st.idx - 1].linea : st.paso.linea;
  const k = smooth(clamp01((t - st.t0) / 0.09));
  const line = t < INICIO ? 0 : prevLine + (st.paso.linea - prevLine) * k;
  const flash = st.paso.swap ? Math.sin(Math.PI * st.u) : 0;
  const enter = easeOutBack(clamp01(t / 0.35));
  return (
    <div
      style={{
        position: "absolute",
        left: 46,
        right: 46,
        top: CODE_TOP,
        height: CARD_H,
        borderRadius: 30,
        background: "linear-gradient(180deg, rgba(18,26,30,0.86), rgba(10,18,22,0.9))",
        border: "2px solid rgba(255,255,255,0.10)",
        boxShadow: "0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
        transform: `translateY(${(1 - enter) * 40}px)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 10,
          right: 10,
          top: HEAD + PAD + line * LH - 2,
          height: LH + 2,
          borderRadius: 10,
          background: `rgba(255,${206 - flash * 40},80,${0.2 + flash * 0.12})`,
          borderLeft: "6px solid #FFC94A",
          boxShadow: `0 0 ${18 + flash * 20}px rgba(255,200,70,${0.25 + flash * 0.25})`,
        }}
      />
      {ALGO.codigo.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 34, top: HEAD + PAD + i * LH, height: LH, lineHeight: `${LH}px`, fontFamily: MONO, fontWeight: 500, fontSize: 26, whiteSpace: "pre" }}>
          {tokens(l).map((tk, j) => (
            <span key={j} style={{ color: tk.c }}>
              {tk.s}
            </span>
          ))}
        </div>
      ))}
      <Header t={t} />
      <Vars t={t} />
    </div>
  );
};

// barra de la ventana: archivo a la izquierda, contadores a la derecha (saltan al cambiar)
const Header: React.FC<{ t: number }> = ({ t }) => {
  const st = PLAN.estado(t);
  const inf = info(t);
  const pulse = (campo: "nc" | "ns") => {
    const prev = st.idx > 0 ? (ALGO.pasos[st.idx - 1] as PasoQ).info[campo] : 0;
    return prev !== inf[campo] ? Math.sin(Math.PI * clamp01((t - st.t0) / 0.25)) : 0;
  };
  const chip = (lbl: string, n: number, c: string, p: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 14px", borderRadius: 12, background: "rgba(255,255,255,0.07)", border: `2px solid ${c}`, transform: `scale(${1 + p * 0.12})` }}>
      <span style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 19, letterSpacing: 1.5, color: "#C9D6D2" }}>{lbl}</span>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: c, minWidth: 32, textAlign: "right" }}>{n}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD, borderBottom: "2px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", padding: "0 18px 0 24px", gap: 12 }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
      ))}
      <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 22, color: "#9FB0AB", marginLeft: 8, flex: 1 }}>quick_sort.py</div>
      {chip("COMPARA", inf.nc, "#FFC94A", pulse("nc"))}
      {chip("CAMBIA", inf.ns, "#2EC9D6", pulse("ns"))}
    </div>
  );
};

// fila de variables al pie de la tarjeta (la consola del final ocupa este hueco)
const Vars: React.FC<{ t: number }> = ({ t }) => {
  const inf = info(t);
  if (!inf.vars || t >= PLAN.tFin) return null;
  return (
    <div style={{ position: "absolute", left: 18, right: 18, bottom: 12, height: VARS_H, borderRadius: 12, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", paddingLeft: 18, fontFamily: MONO, fontWeight: 700, fontSize: 25, color: "#7FE3FF", whiteSpace: "pre" }}>
      {inf.vars}
    </div>
  );
};

// frase corta (estilo subtítulo sobrio) en el agua, encima de la tarjeta y a la izquierda de la mascota
const Frase: React.FC<{ t: number }> = ({ t }) => {
  const st = PLAN.estado(t);
  const inf = info(t);
  if (!inf.frase) return null;
  // cuándo empezó esta frase
  let i = st.idx;
  while (i > 0 && (ALGO.pasos[i - 1] as PasoQ).info.frase === inf.frase) i--;
  const t0 = PLAN.starts[i];
  const e = easeOutBack(clamp01((t - t0) / 0.3));
  return (
    <div style={{ position: "absolute", left: 46, width: 760, top: 872, display: "flex", justifyContent: "flex-start" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 36, color: "#fff", background: "rgba(8,22,20,0.78)", borderRadius: 16, padding: "10px 22px", textShadow: "0 2px 6px rgba(0,0,0,0.4)", transform: `translateY(${(1 - e) * 18}px)`, opacity: clamp01((t - t0) / 0.15), whiteSpace: "nowrap" }}>
        {inf.frase}
      </div>
    </div>
  );
};

const Title: React.FC<{ t: number }> = ({ t }) => {
  const st = PLAN.estado(t);
  const party = st.paso.fin ? Math.sin(Math.PI * clamp01((t - st.t0) / 0.5)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", transform: `scale(${1 + party * 0.08})` }}>
      <div
        style={{
          fontFamily: "Montserrat",
          fontWeight: 900,
          fontSize: 104,
          letterSpacing: -1,
          lineHeight: 1,
          background: "linear-gradient(180deg, #FFF3B0 0%, #FFD24A 45%, #F59E1B 100%)",
          WebkitBackgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 5px 0 #6B3A0A) drop-shadow(0 12px 18px rgba(0,0,0,0.35))",
        }}
      >
        {ALGO.titulo}
      </div>
      <div style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 40, color: "#fff", marginTop: 8, textShadow: "0 3px 10px rgba(0,0,0,0.45)" }}>{ALGO.lenguaje}</div>
    </div>
  );
};

const Console: React.FC<{ t: number }> = ({ t }) => {
  const tf = PLAN.tFin;
  if (t < tf) return null;
  const e = easeOutBack(clamp01((t - tf) / 0.35));
  const chars = Math.floor(clamp01((t - tf - 0.15) / 0.5) * ALGO.salida.length);
  return (
    <div
      style={{
        position: "absolute",
        left: 46 + 18,
        top: CODE_TOP + CARD_H - VARS_H - 12 + 2,
        padding: "6px 22px",
        borderRadius: 18,
        background: "rgba(8,14,16,0.92)",
        border: "2px solid rgba(47,210,122,0.6)",
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 28,
        color: "#FFB46A",
        transform: `scale(${e})`,
        transformOrigin: "0% 0%",
        boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
      }}
    >
      <span style={{ color: "#2FD27A" }}>{">>> "}</span>
      {ALGO.salida.slice(0, chars)}
      <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: "#fff" }}>▌</span>
    </div>
  );
};

const COLORS = ["#FFD24A", "#FF6FA8", "#2FD27A", "#4FC3FF", "#FF8A3D", "#B78CFF", "#ffffff"];
const Confetti: React.FC<{ t: number }> = ({ t }) => {
  const tf = PLAN.tFin + 0.15;
  if (t < tf) return null;
  const dt = t - tf;
  const parts = Array.from({ length: 110 }).map((_, i) => {
    const r = (n: number) => {
      const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const side = i % 2 ? 1 : -1;
    const ang = (-60 - r(1) * 50) * (Math.PI / 180);
    const sp = 900 + r(2) * 900;
    const vx = Math.cos(ang) * sp * -side * 0.55;
    const vy = Math.sin(ang) * sp;
    const x0 = side < 0 ? 40 : 1040;
    const y0 = 820;
    const drag = 1 - Math.exp(-dt * 1.6);
    const x = x0 + (vx / 1.6) * drag + Math.sin(dt * 6 + i) * 18;
    const y = y0 + (vy / 1.6) * drag + 380 * dt * dt * 0.6;
    const rot = dt * (300 + r(3) * 500) * (r(4) > 0.5 ? 1 : -1);
    return { x, y, rot, c: COLORS[i % COLORS.length], w: 12 + r(5) * 12, h: 18 + r(6) * 14 };
  });
  return (
    <>
      {parts.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, background: p.c, borderRadius: 3, transform: `rotate(${p.rot}deg) rotateX(${p.rot * 1.7}deg)`, opacity: p.y > 1900 ? 0 : 1 }} />
      ))}
    </>
  );
};

// mascota pequeña, de pie sobre la esquina de la tarjeta del código: mira, señala en los saltos, celebra al final
const Mascot: React.FC<{ t: number }> = ({ t }) => {
  const cv = useRef<HTMLCanvasElement>(null);
  const s = 0.24;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const st = PLAN.estado(t);
  const tin = 1.6;
  const vis = easeOutBack(clamp01((t - tin) / 0.45));
  const gest = st.paso.fin ? "cheer" : st.paso.swap ? "point" : "idle";
  const hop = st.paso.fin ? Math.abs(Math.sin((t - st.t0) * 7)) * 26 : 0;
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    if (t < tin) return;
    mascot(c, { x: W / 2, y: H - 40 * s, s, t, talk: st.paso.fin ? 0.6 : 0, blink: Math.floor(t * 10) % 37 === 0, aura: 0.35, look: [-0.7, -0.6], dir: -1, viento: 0.9, ...GEST[gest](t) });
  });
  const restX = 1080 - 46 - 92;
  const x = 1180 + (restX - 1180) * vis;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: x - W / 2, top: CODE_TOP - H + 22 - hop }} />;
};

const Brand: React.FC = () => (
  <div style={{ position: "absolute", top: 176, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 28, color: "#fff", letterSpacing: 2, background: "rgba(12,40,34,0.5)", border: "2px solid rgba(20,211,214,0.55)", borderRadius: 40, padding: "6px 22px" }}>noticiasde.ia</div>
  </div>
);

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const done = () => {
      setOk(true);
      continueRender(h);
    };
    Promise.all(["900 100px Montserrat", "700 40px Montserrat", "500 30px 'JetBrains Mono'", "700 30px 'JetBrains Mono'"].map((f) => document.fonts.load(f)))
      .then(done)
      .catch(done);
  }, [h]);
  return ok;
};

export const QuickReel: React.FC<{ sinAudio?: boolean }> = ({ sinAudio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const fonts = useFonts();
  const models = useModels(Object.values(M));
  const kit = useMemo<Kit | null>(() => {
    if (!models || !fonts) return null;
    const palmScene = models[M.palm];
    const exo = models[M.exo];
    const nen = models[M.nen];
    return {
      capi: prep(models[M.capi]),
      palms: ["palm_tree", "palm_tree001", "palm_tree002", "palm_tree003", "palm_tree004", "palm_tree005"].map((n) => prep(palmScene, n)),
      plants: ["veg_fern01", "veg_plam01", "veg_jaguar01", "veg_plam02", "veg_fern01", "veg_plam01"].map((n, i) => verde(prep(exo, n), i)),
      pads: ["veg_nenufar01", "veg_nenufar02", "veg_flor_nenufar", "veg_nenufar03", "veg_flor_solilia", "veg_nenufar01", "veg_flor_xochiquetal"].map((n) => prep(nen, n, "max")),
      badges: Object.fromEntries((["normal", "fijo", "piv", "menor", "mayor"] as Kind[]).map((kd) => [kd, ALGO.inicial.map((_, i) => badgeTex(i + 1, kd))])) as unknown as Record<Kind, THREE.Texture[]>,
      ring: ringTex(),
      shadow: shadowTex(),
    };
  }, [models, fonts]);
  const fade = clamp01((DURATION - t) / 0.25);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0E3B33" }}>
      {/* cielo de jungla al atardecer */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1D5C5A 0%, #3E8C74 22%, #F2C27E 40%, #F5A464 47%, #2E6E4E 56%, #0F3A30 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 41%, rgba(255,236,170,0.85) 0%, rgba(255,200,120,0.35) 12%, transparent 30%)" }} />
      {kit ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 3, 28], fov: 30 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World k={kit} t={t} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, transparent 55%, rgba(4,20,16,0.5))" }} />
      <Brand />
      <Title t={t} />
      <CodeCard t={t} />
      <Frase t={t} />
      <Console t={t} />
      <Mascot t={t} />
      <Confetti t={t} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {sinAudio ? null : <Audio src={staticFile(MIX)} />}
    </AbsoluteFill>
  );
};
