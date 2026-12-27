// Reel "GPU Unlock" rehecho en speedy 3D (2026-12-27). Mismo guion y voz que el de noviembre.
// Idea visual: el ventilador de la RTX 4090 es un cuentarrevoluciones clavado en el 50 %; dentro del chip, un muro rojo
// apaga media plantilla de núcleos. GPU Unlock levanta el muro y la aguja llega al 100 %.
// Modelos de Sketchfab (CC-BY) en public/modelos3d/gpuunlock/; créditos en la descripción.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, Timing, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const A = makeA(timing.words);
export const DURATION = timing.duration + 1.3;

const T = {
  gas: A("gas"), proposito: A("propósito"), piensas: A("piensas"), barata: A("barata"), chip: A("chip"), pues: A("pues"),
  mismo: A("mismo"), silicio: A("silicio"), profesionales: A("profesionales"), cuestan: A("cuestan"), mas: A("más", 1),
  la: A("la", 1), limite: A("límite"), nucleos: A("núcleos"), capados: A("capados"), mitad: A("mitad"), quitar: A("quitar"),
  un: A("un", 2), quitado: A("quitado"), gpu: A("gpu"), diecinueve: A("19.000"), estrellas: A("estrellas"),
  como: A("cómo"), driver0: A("driver", 0), carga: A("carga"), encender: A("encender"), antes: A("antes"), driver1: A("driver", 1),
  levanta: A("levanta"), limite1: A("límite", 1), flashear: A("flashear"), bios: A("bios"), repetirlo: A("repetirlo"), cada: A("cada"),
  en: A("rtx", 0) - 0.3, treinta: A("30"), cuarenta: A("40"), doble: A("doble"), generar: A("generar"), pct: A("55%"),
  eso: A("eso", 1), linux: A("linux"), rtx50: A("50"), juegos: A("juegos"), nada: A("nada"),
  lo: A("lo", 2), sigueme: A("sígueme"),
};

const BG = "#0A1A24";
const GREEN = "#8BE04E";
const RED = "#FF4D5E";
const CYAN = "#22D3EE";
type V3 = [number, number, number];

// ---------- escenas y cámara (función pura de t: las etiquetas DOM usan la misma cámara) ----------
type Scene = "hero" | "pair" | "die" | "repo" | "boot" | "bench" | "limits";
const CUT = {
  pair: T.mismo - 0.35, die: T.la - 0.12, repo: T.un - 0.1, boot: T.como - 0.25, lift: T.levanta - 0.2,
  boot2: T.flashear - 0.35, bench: T.en - 0.1, limits: T.eso - 0.1, end: T.lo - 0.12,
};
const SCENES: [number, Scene][] = [
  [0, "hero"], [CUT.pair, "pair"], [CUT.die, "die"], [CUT.repo, "repo"], [CUT.boot, "boot"], [CUT.lift, "die"],
  [CUT.boot2, "boot"], [CUT.bench, "bench"], [CUT.limits, "limits"], [CUT.end, "hero"],
];
const sceneAt = (t: number) => SCENES.reduce<[number, Scene]>((a, s) => (t >= s[0] ? s : a), SCENES[0]);

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const out = (t: number, t0: number, d: number) => ease(t, t0, d);
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.6)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Shot = { at: number; d: number; p: V3; l: V3 };
const SHOTS: Shot[] = [
  { at: 0, d: 0, p: [1.0, 1.7, 7.9], l: [0, 1.0, 0] },
  { at: 0.02, d: T.piensas - 0.3, p: [0.3, 1.2, 8.9], l: [0, 0.75, 0] },
  { at: T.piensas - 0.1, d: 1.5, p: [0.4, 0.8, 13.4], l: [0.0, 0.3, 0] }, // vista explotada
  { at: T.chip - 0.5, d: 0.85, p: [-0.87, 0.7, 2.27], l: [1.17, 0.3, -0.70] }, // entra al chip
  { at: CUT.pair, d: 0, p: [0.6, 0.5, 12.6], l: [0, 0.4, 0] },
  { at: CUT.pair + 0.02, d: 4.2, p: [-0.5, 0.65, 11.3], l: [0, 0.4, 0] },
  { at: CUT.die, d: 0, p: [0, 9.2, 5.6], l: [0, 0, -0.5] },
  { at: CUT.die + 0.02, d: 1.5, p: [0.8, 7.0, 9.4], l: [0, 0, -0.9] },
  { at: T.capados - 0.3, d: 0.8, p: [-0.5, 7.8, 10.2], l: [0, 0, -1.1] },
  { at: T.mitad + 0.35, d: 1.1, p: [0, 2.6, 6.2], l: [0, 0.9, 0] }, // al muro
  { at: CUT.repo, d: 0, p: [1.4, 0.3, 11.2], l: [0, 0.1, 0] },
  { at: CUT.repo + 0.02, d: 3.0, p: [0.3, 0.15, 10.2], l: [0, 0.1, 0] },
  { at: T.diecinueve - 0.35, d: 0.9, p: [-0.35, 0.3, 10.1], l: [0, 0.0, 0] },
  { at: CUT.boot, d: 0, p: [1.2, 1.9, 13], l: [0, 0.35, 0] },
  { at: CUT.boot + 0.02, d: 2.2, p: [0.2, 1.2, 11.6], l: [0, 0.35, 0] },
  { at: T.antes - 0.3, d: 0.8, p: [0.5, 0.7, 10.6], l: [0, 0.4, 0.3] },
  { at: CUT.lift, d: 0, p: [0, 3.2, 8.2], l: [0, 0.6, 0] },
  { at: CUT.lift + 0.02, d: 1.3, p: [0, 7.6, 10.4], l: [0, 0, -1.1] },
  { at: CUT.boot2, d: 0, p: [0.9, -1.4, 5.2], l: [0.55, -1.75, 0.4] },
  { at: CUT.boot2 + 0.02, d: 1.2, p: [0.5, -1.5, 4.4], l: [0.45, -1.75, 0.4] },
  { at: T.repetirlo - 0.4, d: 0.6, p: [0.3, 0.6, 10.6], l: [0, 0.4, 0.3] },
  { at: CUT.bench, d: 0, p: [1.0, 0.9, 11.9], l: [0, 0.5, 0] },
  { at: CUT.bench + 0.02, d: 2.2, p: [-0.4, 0.8, 11.0], l: [0, 0.5, 0] },
  { at: T.doble - 0.75, d: 0.8, p: [4.3, 1.0, 10.0], l: [4.6, 0.55, 0] },
  { at: T.generar - 0.35, d: 0.9, p: [9.2, 0.1, 10.0], l: [9.2, 0, 0] },
  { at: CUT.limits, d: 0, p: [0.9, 0.5, 9.8], l: [0, 0.05, 0] },
  { at: CUT.limits + 0.02, d: 1.4, p: [-0.2, 0.4, 8.8], l: [0, 0.05, 0] },
  { at: T.rtx50 - 1.15, d: 0.9, p: [4.6, 0.3, 9.2], l: [4.6, 0.05, 0] },
  { at: T.juegos - 0.75, d: 0.9, p: [9.5, 0.9, 9.0], l: [9.6, 0.1, 0] },
  { at: CUT.end, d: 0, p: [-0.9, 1.0, 9.8], l: [0, 0.75, 0] },
  { at: CUT.end + 0.02, d: DURATION - CUT.end, p: [0.7, 1.5, 8.1], l: [0, 0.95, 0] },
];
const camPose = (t: number): { p: V3; l: V3 } => {
  let cur = { p: SHOTS[0].p, l: SHOTS[0].l };
  for (const s of SHOTS) {
    if (t < s.at) break;
    const k = s.d ? io(t, s.at, s.d) : 1;
    cur = { p: s.p.map((v, i) => mix(cur.p[i], v, k)) as V3, l: s.l.map((v, i) => mix(cur.l[i], v, k)) as V3 };
  }
  const p: V3 = [cur.p[0] + Math.sin(t * 0.6) * 0.06, cur.p[1] + Math.cos(t * 0.8) * 0.05, cur.p[2]];
  return { p, l: cur.l };
};
const FOV = 40;
const aim = (cam: THREE.PerspectiveCamera, t: number) => {
  const { p, l } = camPose(t);
  cam.fov = FOV;
  cam.near = 0.1;
  cam.far = 80;
  cam.position.set(...p);
  cam.lookAt(...l);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};
const dom = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.1, 80);
const project = (t: number, v: V3) => {
  aim(dom, t);
  const q = new THREE.Vector3(...v).project(dom);
  return { x: (q.x * 0.5 + 0.5) * 1080, y: (-q.y * 0.5 + 0.5) * 1920 };
};

const CamRig: React.FC = () => {
  const { camera } = useThree();
  const { t } = useT();
  aim(camera as THREE.PerspectiveCamera, t);
  return null;
};
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  const { t } = useT();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.fog = new THREE.Fog(BG, 14, 34);
  }, [gl, scene]);
  // la luz también cuenta: se enfría con el tope y se enciende al levantarlo
  scene.environmentIntensity = 0.5 - 0.2 * io(t, T.capados - 0.1, 0.5) * (1 - io(t, CUT.repo, 0.1));
  return null;
};

// ---------- texturas ----------
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};
const rng = (seed: number) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

const dieTex = () =>
  tex(1024, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 1024, 1024);
    ["#27455c", "#4a4f86", "#2d6f77", "#7a5a86", "#2a4a66"].forEach((k, i) => g.addColorStop(i / 4, k));
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    const r = rng(7);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 3; x++) {
        const X = 40 + x * 322;
        const Y = 40 + y * 240;
        c.fillStyle = "rgba(6,14,22,0.35)";
        c.fillRect(X, Y, 300, 218);
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 10; i++) {
            c.fillStyle = `rgba(210,235,255,${0.08 + r() * 0.22})`;
            c.fillRect(X + 8 + i * 29, Y + 8 + j * 34, 24, 28);
          }
      }
    c.strokeStyle = "rgba(255,255,255,0.5)";
    c.lineWidth = 6;
    c.strokeRect(10, 10, 1004, 1004);
  });
const pcbTex = () =>
  tex(1024, 2048, (c) => {
    c.fillStyle = "#0b1512";
    c.fillRect(0, 0, 1024, 2048);
    const r = rng(3);
    c.lineWidth = 3;
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = `rgba(90,150,110,${0.12 + r() * 0.2})`;
      let x = r() * 1024;
      let y = r() * 2048;
      c.beginPath();
      c.moveTo(x, y);
      const s = r() > 0.5 ? 1 : -1;
      c.lineTo(x, (y += (r() - 0.5) * 400));
      c.lineTo((x += 60 * s), (y += 60));
      c.lineTo((x += r() * 200 * s), y);
      c.stroke();
      c.fillStyle = "rgba(210,190,120,0.5)";
      c.fillRect(x - 5, y - 5, 10, 10);
    }
  });
const faceTex = (l1: string, l2: string, col: string, dark = false) =>
  tex(1024, 340, (c) => {
    c.fillStyle = dark ? "#16222b" : "#1b2a35";
    c.fillRect(0, 0, 1024, 340);
    c.fillStyle = col;
    c.fillRect(0, 0, 26, 340);
    c.fillStyle = "#fff";
    c.font = "800 104px Inter";
    c.fillText(l1, 80, 160);
    c.fillStyle = col;
    c.font = "700 58px 'JetBrains Mono'";
    c.fillText(l2, 80, 262);
  });
const blobTex = () =>
  tex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.75)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
// paisajes ilustrados para la escena de generar imágenes
const HUES = [205, 18, 275, 150, 340, 45, 190, 95];
const landTex = (k: number) =>
  tex(320, 320, (c) => {
    const h = HUES[k % HUES.length];
    const r = rng(11 + k * 17);
    const g = c.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, `hsl(${h},55%,28%)`);
    g.addColorStop(0.65, `hsl(${h + 35},70%,68%)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 320, 320);
    c.fillStyle = `hsl(${h + 45},85%,86%)`;
    c.beginPath();
    c.arc(70 + r() * 180, 110 + r() * 40, 26 + r() * 16, 0, 7);
    c.fill();
    for (let m = 0; m < 4; m++) {
      c.fillStyle = `hsl(${h + 10},${42 - m * 4}%,${44 - m * 10}%)`;
      c.beginPath();
      c.moveTo(0, 320);
      const a = 20 + r() * 26;
      const f = 0.012 + r() * 0.014;
      const o = r() * 9;
      for (let x = 0; x <= 320; x += 4) c.lineTo(x, 160 + m * 38 - Math.abs(Math.sin(x * f + o)) * a - Math.sin(x * 0.07 + o) * 4);
      c.lineTo(320, 320);
      c.fill();
    }
  });

type Tx = ReturnType<typeof buildTx>;
const buildTx = (gh: THREE.Texture, banner: THREE.Texture) => ({
  gh, banner, die: dieTex(), pcb: pcbTex(), blob: blobTex(),
  on: faceTex("Encendido", "PASO 1", CYAN),
  unlock: faceTex("GPU Unlock", "PASO 2 · MÓDULO", GREEN),
  driver: ["PASO 3 · ORIGINAL", "ACTUALIZADO", "ACTUALIZADO OTRA VEZ"].map((s) => faceTex("Driver Nvidia", s, "#9FB4C4")),
  bios: tex(512, 340, (c) => {
    c.fillStyle = "#101418";
    c.fillRect(0, 0, 512, 340);
    c.fillStyle = "#D6DEE6";
    c.font = "800 130px 'JetBrains Mono'";
    c.fillText("BIOS", 96, 200);
    c.beginPath();
    c.arc(56, 60, 18, 0, 7);
    c.fill();
  }),
  land: Array.from({ length: 8 }, (_, i) => landTex(i)),
});

// ---------- piezas ----------
const rbCache = new Map<string, RoundedBoxGeometry>();
const rb = (x: number, y: number, z: number, r = 0.05) => {
  const k = [x, y, z, r].join();
  if (!rbCache.has(k)) rbCache.set(k, new RoundedBoxGeometry(x, y, z, 4, r));
  return rbCache.get(k)!;
};
const Box: React.FC<{ s: V3; r?: number; p?: V3; c: string; rough?: number; metal?: number; em?: string; ei?: number; o?: number }> = ({ s, r, p, c, rough = 0.4, metal = 0.2, em = "#000", ei = 1, o = 1 }) => (
  <mesh position={p} geometry={rb(s[0], s[1], s[2], r)}>
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={em} emissiveIntensity={ei} transparent={o < 1} opacity={o} />
  </mesh>
);
const Floor: React.FC<{ y: number; tx: Tx; blobs?: [number, number, number][] }> = ({ y, tx, blobs = [[0, 0, 5]] }) => (
  <group position={[0, y, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8, 0, 0]}>
      <planeGeometry args={[90, 60]} />
      <meshStandardMaterial color="#11303f" roughness={0.95} />
    </mesh>
    {blobs.map(([x, z, s], i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, z]}>
        <planeGeometry args={[s, s * 0.7]} />
        <meshBasicMaterial map={tx.blob} transparent depthWrite={false} />
      </mesh>
    ))}
  </group>
);

// RTX 4090 de pie, con el ventilador visible arriba y su pivote para girarlo
type Card = { obj: THREE.Group; pivot: THREE.Group; fan: THREE.Vector3; r: number };
const CYC = new THREE.Quaternion(0.5, 0.5, 0.5, 0.5); // x→y, y→z, z→x
const prepCard = (src: THREE.Group, size: number): Card => {
  const c = src.clone(true);
  const box = new THREE.Box3().setFromObject(c);
  const s = box.getSize(new THREE.Vector3());
  const k = size / Math.max(s.x, s.y, s.z);
  c.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(k));
  c.scale.multiplyScalar(k);
  const g = new THREE.Group();
  g.add(c);
  g.updateMatrixWorld(true);
  let fan: THREE.Object3D | null = null;
  c.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const name = (m.material as THREE.Material).name;
    const mat = (m.material as THREE.MeshStandardMaterial).clone();
    if (name === "Plastic") Object.assign(mat, { color: new THREE.Color("#171b20"), roughness: 0.42, metalness: 0.35 });
    if (name === "Silver") Object.assign(mat, { color: new THREE.Color("#a9b2ba"), roughness: 0.28, metalness: 0.85 });
    if (/fan/i.test(m.name)) {
      fan = m;
      mat.color = new THREE.Color("#242a31");
    }
    m.material = mat;
  });
  const pivot = new THREE.Group();
  const fb = new THREE.Box3().setFromObject(fan!);
  fb.getCenter(pivot.position);
  const r = fb.getSize(new THREE.Vector3()).x / 2;
  g.add(pivot);
  g.updateMatrixWorld(true);
  pivot.attach(fan!);
  const local = pivot.position.clone().applyQuaternion(CYC);
  g.quaternion.copy(CYC);
  return { obj: g, pivot, fan: local, r };
};

// cuentarrevoluciones alrededor del ventilador
const Gauge: React.FC<{ card: Card; v: number; ok: number; t: number }> = ({ card, v, ok, t }) => {
  const R = card.r * 1.02;
  const N = 40;
  const a0 = Math.PI * 1.25;
  const span = Math.PI * 1.5;
  const z = card.fan.z + 0.24;
  const col = ok > 0.5 ? GREEN : "#FFFFFF";
  const na = a0 - span * v;
  return (
    <group position={[card.fan.x, card.fan.y, z]}>
      {Array.from({ length: N + 1 }, (_, i) => {
        const f = i / N;
        const a = a0 - span * f;
        const on = f <= v + 0.001;
        const big = i % 5 === 0;
        const c = on ? col : f > 0.5 && ok < 0.5 ? RED : "#3a4a55";
        return (
          <mesh key={i} position={[Math.cos(a) * R, Math.sin(a) * R, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[big ? 0.24 : 0.15, 0.035, 0.03]} />
            <meshBasicMaterial color={c} transparent opacity={on ? 1 : 0.75} toneMapped={false} />
          </mesh>
        );
      })}
      <group rotation={[0, 0, na]}>
        <mesh position={[R * 0.42, 0, 0.03]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.06, R * 0.9, 12]} />
          <meshBasicMaterial color={ok > 0.5 ? GREEN : RED} toneMapped={false} />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]}>
        <cylinderGeometry args={[0.16, 0.16, 0.08, 32]} />
        <meshStandardMaterial color="#d8dee4" metalness={0.8} roughness={0.3} />
      </mesh>
      <pointLight position={[0, 0, 1.1]} intensity={1.6 + Math.sin(t * 3) * 0.15} distance={4} color={ok > 0.5 ? GREEN : RED} />
    </group>
  );
};

const Chip: React.FC<{ tx: Tx; s?: number; glow?: number }> = ({ tx, s = 1, glow = 0 }) => (
  <group scale={s}>
    <Box s={[1.25, 1.25, 0.08]} r={0.03} c="#1c3a2c" rough={0.5} />
    <mesh position={[0, 0, 0.075]} geometry={rb(0.8, 0.8, 0.07, 0.015)}>
      <meshStandardMaterial color="#2c3a46" metalness={0.7} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0, 0.112]}>
      <planeGeometry args={[0.77, 0.77]} />
      <meshStandardMaterial map={tx.die} metalness={0.3} roughness={0.38} emissiveMap={tx.die} emissive="#ffffff" emissiveIntensity={0.25 + glow} />
    </mesh>
    {Array.from({ length: 28 }, (_, i) => {
      const side = Math.floor(i / 7);
      const u = -0.45 + (i % 7) * 0.15;
      const q: V3 = side === 0 ? [u, 0.53, 0.055] : side === 1 ? [u, -0.53, 0.055] : side === 2 ? [0.53, u, 0.055] : [-0.53, u, 0.055];
      return <Box key={i} s={[0.07, 0.05, 0.03]} r={0.008} p={q} c="#b59b63" metal={0.6} />;
    })}
  </group>
);
const Pcb: React.FC<{ tx: Tx; glow: number }> = ({ tx, glow }) => (
  <group>
    <Box s={[2.1, 4.0, 0.08]} r={0.03} c="#0b1512" rough={0.55} />
    <mesh position={[0, 0, 0.045]}>
      <planeGeometry args={[2.06, 3.96]} />
      <meshStandardMaterial map={tx.pcb} roughness={0.5} metalness={0.3} />
    </mesh>
    <group position={[0, 0.1, 0.08]}>
      <Chip tx={tx} s={0.95} glow={glow} />
    </group>
    {([[-0.8, 0.85], [-0.8, 0.35], [-0.8, -0.15], [-0.8, -0.65], [0.8, 0.85], [0.8, 0.35], [0.8, -0.15], [0.8, -0.65], [-0.45, 1.0], [0, 1.0], [0.45, 1.0]] as [number, number][]).map(([x, y], i) => (
      <Box key={i} s={[0.32, 0.4, 0.07]} r={0.02} p={[x, y, 0.08]} c="#15191d" rough={0.35} />
    ))}
    {Array.from({ length: 16 }, (_, i) => (
      <Box key={i} s={[0.2, 0.2, 0.16]} r={0.03} p={[-0.85 + (i % 8) * 0.243, i < 8 ? 1.5 : -1.15, 0.12]} c="#3b434b" metal={0.6} rough={0.35} />
    ))}
    {Array.from({ length: 14 }, (_, i) => (
      <mesh key={i} position={[-0.85 + (i % 7) * 0.28, i < 7 ? 1.78 : -1.45, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.2, 20]} />
        <meshStandardMaterial color="#8c959d" metalness={0.8} roughness={0.3} />
      </mesh>
    ))}
    <Box s={[0.12, 1.5, 0.05]} r={0.01} p={[-1.09, -0.6, 0]} c="#c9a24b" metal={0.8} rough={0.3} />
  </group>
);
const Sink: React.FC = () => (
  <group>
    {Array.from({ length: 34 }, (_, i) => (
      <Box key={i} s={[1.95, 0.035, 0.42]} r={0.01} p={[0, -1.85 + i * 0.112, 0]} c="#9aa4ad" metal={0.85} rough={0.3} />
    ))}
    {[-0.6, -0.2, 0.2, 0.6].map((x) => (
      <mesh key={x} position={[x, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 3.9, 16]} />
        <meshStandardMaterial color="#c77f4c" metalness={0.85} roughness={0.28} />
      </mesh>
    ))}
    <Box s={[1.1, 1.1, 0.08]} r={0.02} p={[0, 0.1, -0.24]} c="#c77f4c" metal={0.85} rough={0.25} />
  </group>
);

const lockBody = (m: THREE.Mesh) => {
  if (/key/i.test(m.name)) m.visible = false;
  (m.material as THREE.MeshStandardMaterial).envMapIntensity = 1.4;
};

type Models = Record<"fe4090" | "fe3090" | "gpu5090" | "gamingpc" | "mobo" | "padlock" | "tux", THREE.Group>;

// 1 y 10 · la tarjeta con el cuentarrevoluciones (y su vista explotada)
const Hero: React.FC<{ m: Models; tx: Tx }> = ({ m, tx }) => {
  const { t } = useT();
  const card = useMemo(() => prepCard(m.fe4090, 4.7), [m.fe4090]);
  const end = t >= CUT.end;
  const ok = end ? io(t, CUT.end + 0.35, 0.5) : 0;
  const v = end ? 0.5 + 0.5 * ease(t, CUT.end + 0.3, 1.0, Easing.inOut(Easing.cubic)) : 0.5 + 0.018 * Math.sin(t * 24) * (0.6 + 0.4 * Math.sin(t * 5));
  card.pivot.rotation.y = -(end ? (t - CUT.end) * 9 + ok * (t - CUT.end) * 9 : t * 3.2);
  const ex = end ? 0 : io(t, T.piensas - 0.1, 1.3);
  const gone = end ? 0 : io(t, T.chip - 0.55, 0.6);
  const lock = end ? 1 : back(t, T.proposito - 0.32, 0.36);
  const drop = end ? ease(t, CUT.end + 0.15, 0.9, Easing.in(Easing.cubic)) : 0;
  const hideGauge = clamp01((t - T.piensas + 0.15) / 0.25);
  const ry = end ? -0.3 + 0.18 * io(t, CUT.end, 4) : mix(-0.34, -0.8, ex);
  return (
    <group>
      <group rotation={[0.04, ry, mix(end ? -0.1 : -0.14, 0, ex)]} position={[0.45 * ex, 0.1, 0]}>
        <group position={[0, gone * 0.6, ex * 1.5 + gone * 5]}>
          <primitive object={card.obj} />
          {end || hideGauge < 1 ? <Gauge card={card} v={v} ok={ok} t={t} /> : null}
          {(end || t > T.proposito - 0.35) && drop < 1 && ex < 0.9 ? (
            <group position={[0.28 + drop * 1.2, 0.02 - drop * 5 - gone, 0.75 + (1 - lock) * 2.6 + drop]} rotation={[0, 0.2, -0.12 - drop * 1.4]}>
              <GLB scene={m.padlock} size={1.7} position={[0, -0.5, 0]} tweak={lockBody} />
            </group>
          ) : null}
        </group>
        {ex > 0.01 && !end ? (
          <>
            <group position={[0, gone * 0.3, ex * 0.25 + gone * 5]}><Sink /></group>
            <group position={[0, 0, -0.1 - ex * 1.1]}><Pcb tx={tx} glow={0.9 * io(t, T.chip - 0.1, 0.5)} /></group>
          </>
        ) : null}
      </group>
      <Floor y={-2.75} tx={tx} blobs={[[0, 0, 6]]} />
    </group>
  );
};

// 2 · dos tarjetas, el mismo silicio
const Pair: React.FC<{ m: Models; tx: Tx }> = ({ m, tx }) => {
  const { t } = useT();
  const pro = useMemo(() => (o: THREE.Mesh) => {
    const mat = o.material as THREE.MeshStandardMaterial;
    if (/tulisan|geforce/i.test(mat.name)) o.visible = false;
    if (!mat.color) return;
    const lum = mat.color.getHSL({ h: 0, s: 0, l: 0 }).l;
    if (mat.metalness > 0.4 && lum > 0.25) mat.color.set("#b8954c");
  }, []);
  const inn = out(t, CUT.pair, 0.6);
  const join = io(t, T.silicio - 0.55, 0.7);
  const dim = io(t, T.cuestan - 0.2, 0.5);
  const a = 0.08 * Math.sin(t * 0.9);
  return (
    <group>
      <GLB scene={m.fe4090} tweak={dark4090} size={3.7} position={[-0.0 - (1 - inn) * 3, 2.05, -0.2]} rotation={[0.95, 0.35 + a, 0]} />
      <GLB scene={m.fe3090} tweak={pro} size={3.7} position={[(1 - inn) * 3, -1.95, -0.2]} rotation={[0.95, 0.35 + a, 0]} />
      {[1, -1].map((s) => (
        <group key={s} position={[mix(0, s * 0.78, join), mix(s * 1.7, 0.25, join), mix(0, 1.1, join)]} rotation={[-0.35 * join, 0.25 + a * 2, 0]} scale={Math.max(0.001, join * (1 - dim)) * 0.95}>
          <Chip tx={tx} glow={0.7 * io(t, T.silicio, 0.4) * (1 - dim * 0.6)} />
        </group>
      ))}
      <Floor y={-3.4} tx={tx} blobs={[[0, 0, 6]]} />
    </group>
  );
};
const dark4090 = (o: THREE.Mesh) => {
  const mat = o.material as THREE.MeshStandardMaterial;
  if (mat.name === "Plastic") { mat.color.set("#171b20"); mat.roughness = 0.42; mat.metalness = 0.35; }
  if (mat.name === "Silver") { mat.color.set("#a9b2ba"); mat.roughness = 0.28; mat.metalness = 0.85; }
};

// 3 y 6b · dentro del chip: los núcleos y el muro
const NX = 15;
const NZ = 22;
const Die: React.FC<{ m: Models; tx: Tx }> = ({ m, tx }) => {
  const { t } = useT();
  const ref = useRef<THREE.InstancedMesh>(null);
  const lift = t >= CUT.lift;
  const wall = lift ? 1 - io(t, T.levanta - 0.05, 0.75) : back(t, T.limite - 0.3, 0.4);
  const geo = useMemo(() => rb(0.26, 0.16, 0.26, 0.02), []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const M = new THREE.Matrix4();
    const c = new THREE.Color();
    const dark = new THREE.Color("#1d2c37");
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const i = z * NX + x;
        const far = z < NZ / 2; // mitad de detrás del muro
        const d = far ? NZ / 2 - z : 0;
        const offK = !far ? 0 : lift ? 1 - out(t, T.levanta + 0.25 + d * 0.045 + x * 0.006, 0.25) : out(t, T.capados - 0.1 + d * 0.04, 0.25);
        const appear = lift ? 1 : back(t, CUT.die + 0.05 + (x + z) * 0.012, 0.35);
        const pulse = 0.5 + 0.5 * Math.sin(t * 5 - z * 0.7 + x * 0.5);
        M.makeScale(1, Math.max(0.01, appear) * (1 + (1 - offK) * (0.35 + pulse * 0.55)), 1);
        M.setPosition((x - (NX - 1) / 2) * 0.32, 0.08, (z - (NZ - 1) / 2) * 0.325);
        im.setMatrixAt(i, M);
        c.set(GREEN).multiplyScalar(0.28 + pulse * 0.62).lerp(dark, offK);
        im.setColorAt(i, c);
      }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  const wy = 0.95 + (1 - wall) * 4.4;
  return (
    <group>
      <Box s={[5.0, 0.24, 7.5]} r={0.08} p={[0, -0.14, 0]} c="#1b2b38" metal={0.7} rough={0.3} />
      {[-1, 1].map((s) => Array.from({ length: 18 }, (_, i) => <Box key={s + "" + i} s={[0.5, 0.07, 0.12]} r={0.02} p={[s * 2.75, -0.2, -3.4 + i * 0.4]} c="#c9a24b" metal={0.8} rough={0.3} />))}
      <instancedMesh ref={ref} args={[geo, undefined, NX * NZ]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.32} metalness={0.5} />
      </instancedMesh>
      {wall > 0.01 ? (
        <group position={[0, wy, 0]}>
          <Box s={[5.0, 1.7, 0.1]} r={0.03} c="#7c1723" em={RED} ei={0.55} o={0.62} rough={0.2} />
          <Box s={[5.2, 0.12, 0.2]} r={0.03} p={[0, 0.88, 0]} c="#e8ecef" metal={0.8} rough={0.3} />
          {[-2.6, 2.6].map((x) => <Box key={x} s={[0.16, 2.0, 0.24]} r={0.03} p={[x, 0, 0]} c="#c4ccd3" metal={0.8} rough={0.3} />)}
          <group position={[0, -0.05, 0.42]}><GLB scene={m.padlock} size={1.9} position={[0, -0.45, 0]} tweak={lockBody} /></group>
        </group>
      ) : null}
      <pointLight position={[0, 2.6, 2.6]} intensity={6} distance={8} color={GREEN} />
      <pointLight position={[0, 2.6, -2.6]} intensity={6 * (lift ? out(t, T.levanta + 0.3, 0.7) : 1 - out(t, T.capados, 0.6))} distance={8} color={GREEN} />
      <Floor y={-0.7} tx={tx} blobs={[[0, 0, 11]]} />
    </group>
  );
};

// 4 · el repositorio real
const Repo: React.FC<{ tx: Tx }> = ({ tx }) => {
  const { t } = useT();
  const k = out(t, CUT.repo, 0.55);
  const b = back(t, T.gpu - 0.3, 0.45);
  const W = 3.75;
  const H = (W * 940) / 1500;
  const BH = (W * 212) / 957;
  return (
    <group rotation={[0, -0.16 + 0.12 * io(t, CUT.repo, 3.5), 0]}>
      <group position={[0, mix(0.0, 0.75, io(t, T.gpu - 0.4, 0.5)) - (1 - k) * 2.5, 0]} rotation={[(1 - k) * -0.8, 0, 0]}>
        <Box s={[W + 0.16, H + 0.16, 0.14]} r={0.06} c="#2b3843" metal={0.7} rough={0.3} />
        <mesh position={[0, 0, 0.08]}><planeGeometry args={[W, H]} /><meshBasicMaterial map={tx.gh} toneMapped={false} /></mesh>
        <group position={[W * (0.928 - 0.5), H * (0.5 - 0.232), 0.1]} scale={back(t, T.diecinueve - 0.15, 0.35) + 0.0001}>
          {([[0, 0.085, 0.5, 0.022], [0, -0.085, 0.5, 0.022], [0.25, 0, 0.022, 0.19], [-0.25, 0, 0.022, 0.19]] as [number, number, number, number][]).map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={GREEN} toneMapped={false} /></mesh>
          ))}
        </group>
      </group>
      {b > 0.01 ? (
        <group position={[0, -1.12, 0.1]} scale={[b, b, b]}>
          <Box s={[W + 0.1, BH + 0.1, 0.12]} r={0.05} c="#2b3843" metal={0.7} rough={0.3} />
          <mesh position={[0, 0, 0.07]}><planeGeometry args={[W, BH]} /><meshBasicMaterial map={tx.banner} toneMapped={false} /></mesh>
        </group>
      ) : null}
      <Floor y={-2.5} tx={tx} blobs={[[0, 0.2, 6]]} />
    </group>
  );
};

// 5 y 7 · el arranque sobre la placa base
const Module: React.FC<{ map: THREE.Texture; y: number; k: number; col: string; lit: number; flip?: number }> = ({ map, y, k, col, lit, flip = 0 }) =>
  k > 0.01 ? (
    <group position={[0, y, 0.55 + (1 - k) * 1.5]} rotation={[flip, 0, 0]}>
      <Box s={[2.95, 1.02, 0.26]} r={0.08} c="#1b2a35" metal={0.4} rough={0.35} em={col} ei={lit * 0.35} />
      <mesh position={[0, 0, 0.135]}><planeGeometry args={[2.8, 0.93]} /><meshStandardMaterial map={map} roughness={0.5} emissiveMap={map} emissive="#fff" emissiveIntensity={0.35 + lit * 0.3} /></mesh>
    </group>
  ) : null;
const darkMobo = (o: THREE.Mesh) => { const q = o.material as THREE.MeshStandardMaterial; q.color.multiplyScalar(0.17); q.envMapIntensity = 0.7; };
const YS = [1.75, 0.35, -1.05];
const Boot: React.FC<{ m: Models; tx: Tx }> = ({ m, tx }) => {
  const { t } = useT();
  const second = t >= CUT.boot2;
  const on = io(t, T.encender - 0.1, 0.4);
  const ks = second ? [0, 0.08, 0.16].map((d) => back(t, T.repetirlo - 0.08 + d, 0.4)) : [back(t, T.encender - 0.35, 0.4), back(t, T.antes - 0.3, 0.4), back(t, T.driver1 - 0.3, 0.4)];
  const pulse = second ? 1 : 0.02 + 0.34 * io(t, T.encender, 0.5) + 0.32 * io(t, T.antes, 0.5) + 0.32 * io(t, T.driver1, 0.5);
  const u1 = T.cada - 0.15;
  const u2 = T.cada + 0.35;
  const ver = second ? (t > u2 + 0.18 ? 2 : t > u1 + 0.18 ? 1 : 0) : 0;
  const fl = (io(t, u1, 0.36) + io(t, u2, 0.36)) * Math.PI * 2;
  return (
    <group>
      <group rotation={[-0.12, 0.12, 0]}>
        <GLB scene={m.mobo} size={5.6} position={[0, -0.1, -0.35]} tweak={darkMobo} />
        <Box s={[0.07, 4.4, 0.05]} r={0.02} p={[-1.75, 0.2, 0.5]} c="#33434f" />
        <mesh position={[-1.75, 2.4 - (4.4 * pulse) / 2, 0.52]}>
          <boxGeometry args={[0.09, Math.max(0.01, 4.4 * pulse), 0.06]} />
          <meshBasicMaterial color={pulse > 0.38 ? GREEN : CYAN} toneMapped={false} />
        </mesh>
        {YS.map((y, i) => (
          <mesh key={i} position={[-1.75, y, 0.55]} scale={ks[i] > 0.01 ? 1 : 0.6}>
            <sphereGeometry args={[0.13, 24, 24]} />
            <meshBasicMaterial color={ks[i] > 0.6 ? (i === 1 ? GREEN : i === 0 ? CYAN : "#C9D6E0") : "#33434f"} toneMapped={false} />
          </mesh>
        ))}
        <Module map={tx.on} y={YS[0]} k={ks[0]} col={CYAN} lit={on} />
        <Module map={tx.unlock} y={YS[1]} k={ks[1]} col={GREEN} lit={1} />
        <Module map={tx.driver[ver]} y={YS[2]} k={ks[2]} col="#9FB4C4" lit={0.1} flip={second ? fl : 0} />
        {/* chip de la BIOS */}
        <group position={[0.55, -2.05, 0.35]}>
          <Box s={[0.95, 0.62, 0.16]} r={0.03} c="#101418" rough={0.35} />
          <mesh position={[0, 0, 0.082]}><planeGeometry args={[0.9, 0.58]} /><meshStandardMaterial map={tx.bios} roughness={0.5} emissiveMap={tx.bios} emissive="#fff" emissiveIntensity={0.3} /></mesh>
          {Array.from({ length: 8 }, (_, i) => <Box key={i} s={[0.1, 0.14, 0.05]} r={0.01} p={[-0.33 + (i % 4) * 0.22, i < 4 ? 0.36 : -0.36, -0.03]} c="#cfd6dc" metal={0.8} rough={0.25} />)}
        </group>
        <pointLight position={[-0.2, 1.6, 2.2]} intensity={3 * on} distance={6} color={CYAN} />
      </group>
      <Floor y={-3.3} tx={tx} blobs={[[0, 0, 7]]} />
    </group>
  );
};

// 8 · resultados: tarjetas, barras y generación de imágenes
const LANE = 0.62;
const Bench: React.FC<{ m: Models; tx: Tx }> = ({ m, tx }) => {
  const { t } = useT();
  const a = back(t, CUT.bench - 0.08, 0.5);
  const b = back(t, T.cuarenta - 0.3, 0.45);
  const g1 = out(t, T.doble - 0.55, 0.45);
  const g2 = io(t, T.doble - 0.1, 0.8);
  const H1 = 1.75;
  const g0 = T.generar - 0.1;
  const span = 2.7;
  return (
    <group>
      <GLB scene={m.fe3090} size={3.7} position={[(1 - a) * -5, 1.5, 0]} rotation={[0.95, 0.4 + (t - CUT.bench) * 0.06, 0]} />
      <GLB scene={m.fe4090} tweak={dark4090} size={3.7} position={[(1 - b) * 5, -1.25, 0]} rotation={[0.95, 0.4 + (t - CUT.bench) * 0.06, 0]} />
      <group position={[4.6, -2.2, 0]}>
        {[[-0.85, H1 * g1, "#8DA0AE", 0.1], [0.85, H1 * (g1 + (329 / 165 - 1) * g2), GREEN, 0.5]].map(([x, h, c, e], i) => (
          <mesh key={i} position={[x as number, Math.max(0.02, h as number) / 2, 0]} scale={[1, Math.max(0.02, h as number), 1]}>
            <boxGeometry args={[1.05, 1, 1.05]} />
            <meshStandardMaterial color={c as string} roughness={0.3} metalness={0.25} emissive={c as string} emissiveIntensity={e as number} />
          </mesh>
        ))}
        <Box s={[3.5, 0.14, 1.6]} r={0.05} p={[0, -0.08, 0]} c="#2b3843" metal={0.7} rough={0.3} />
      </group>
      {[0, 1].map((lane) => {
        const n = lane ? 6.2 : 4; // +55 % en el mismo tiempo
        const prog = clamp01((t - g0) / span) * n;
        return (
          <group key={lane} position={[9.2, lane ? -1.45 : 0.95, 0]}>
            {Array.from({ length: 8 }, (_, i) => {
              const k = clamp01(prog - i);
              const x = -1.29 + (i % 4) * 0.86;
              const y = i < 4 ? 0.43 : -0.43;
              return (
                <group key={i} position={[x, y, 0]}>
                  <Box s={[0.8, 0.8, 0.1]} r={0.04} c="#1b2a35" rough={0.5} em={lane ? GREEN : "#000"} ei={k > 0 && k < 1 ? 0.35 : 0} />
                  {k > 0 ? (
                    <mesh position={[0, 0.37 * (1 - k), 0.056]} scale={[1, k, 1]}>
                      <planeGeometry args={[0.74, 0.74]} />
                      <meshBasicMaterial map={cropTop(tx.land[i], k)} toneMapped={false} />
                    </mesh>
                  ) : null}
                </group>
              );
            })}
          </group>
        );
      })}
      <Floor y={-3.2} tx={tx} blobs={[[0, 0, 7], [4.6, 0, 6], [9.2, 0, 6]]} />
    </group>
  );
};
// la imagen se va revelando de arriba abajo sin deformarse
const cropTop = (src: THREE.Texture, k: number) => {
  if (k >= 1) return src;
  const c = src.clone();
  c.repeat.set(1, k);
  c.offset.set(0, 1 - k);
  c.needsUpdate = true;
  return c;
};

// 9 · los peros
const Limits: React.FC<{ m: Models; tx: Tx }> = ({ m, tx }) => {
  const { t } = useT();
  const inn = back(t, CUT.limits, 0.5);
  const off = io(t, T.rtx50 + 0.25, 0.5);
  return (
    <group>
      <GLB scene={m.tux} size={3.9} position={[0, 0.0 - (1 - inn) * 1.2, 0]} rotation={[0.05, -0.35 + 0.3 * io(t, CUT.limits, 2), 0]} />
      <group position={[4.6, 0.25 - off * 0.35, -off * 1.4]} rotation={[0.1, -0.45 + (t - T.linux) * 0.06, -1.2 - off * 0.1]}>
        <GLB scene={m.gpu5090} size={4.3} tweak={rim5090} />
      </group>
      <GLB scene={m.gamingpc} size={4.15} position={[9.6, -0.35, 0]} rotation={[0.42, -0.95 + (t - T.juegos) * 0.08, 0]} />
      <Floor y={-2.15} tx={tx} blobs={[[0, 0, 5], [4.6, 0, 6], [9.6, 0, 7]]} />
    </group>
  );
};
const rim5090 = (o: THREE.Mesh) => { (o.material as THREE.MeshStandardMaterial).envMapIntensity = 2.2; };

const World: React.FC<{ m: Models; tx: Tx; force?: number }> = ({ m, tx }) => {
  const { t } = useT();
  const s = sceneAt(t)[1];
  return (
    <>
      <CamRig />
      <Env />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 6]} intensity={1.7} />
      <directionalLight position={[-4, 2, -3]} intensity={2.4} color={CYAN} />
      <group visible={s === "hero"}><Hero m={m} tx={tx} /></group>
      <group visible={s === "pair"}><Pair m={m} tx={tx} /></group>
      {s === "die" ? <Die m={m} tx={tx} /> : null}
      <group visible={s === "repo"}><Repo tx={tx} /></group>
      {s === "boot" ? <Boot m={m} tx={tx} /> : null}
      <group visible={s === "bench"}><Bench m={m} tx={tx} /></group>
      <group visible={s === "limits"}><Limits m={m} tx={tx} /></group>
    </>
  );
};

// ---------- etiquetas y cifras (DOM, proyectadas con la misma cámara) ----------
const Lab: React.FC<{ v: V3; dx: number; dy: number; a: number; b: number; txt: string; sub?: string; col?: string }> = ({ v, dx, dy, a, b, txt, sub, col = "#fff" }) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  const { x, y } = project(t, v);
  const o = clamp01((b - t) / 0.15);
  const k = out(t, a + 0.08, 0.2);
  const right = dx > 0;
  const X = x + dx;
  const Y = y + dy;
  return (
    <div style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={x} cy={y} r={9 * out(t, a, 0.12)} fill={col} />
        <line x1={x} y1={y} x2={x + dx * k} y2={y + dy * k} stroke={col} strokeWidth={3} />
      </svg>
      <Abs style={{ top: Y - 26, ...(right ? { left: X + 14 } : { right: 1080 - X + 14 }), textAlign: right ? "left" : "right", opacity: out(t, a + 0.22, 0.18), textShadow: "0 2px 14px rgba(0,0,0,0.95)", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#fff", letterSpacing: 1 }}>{txt}</div>
        {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 29, color: "rgba(230,238,246,0.8)" }}>{sub}</div> : null}
      </Abs>
    </div>
  );
};
const Big: React.FC<{ a: number; b: number; y: number; x?: number; size?: number; col?: string; txt: string; sub?: string }> = ({ a, b, y, x = 540, size = 170, col = "#fff", txt, sub }) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  return (
    <Abs style={{ left: x - 540, width: 1080, top: y, textAlign: "center", opacity: a <= 0 ? 1 : Math.min(out(t, a, 0.15), clamp01((b - t) / 0.12)), textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, color: col, letterSpacing: -size * 0.03, fontVariantNumeric: "tabular-nums" }}>{txt}</div>
      {sub ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "rgba(235,241,248,0.85)", marginTop: 8 }}>{sub}</div> : null}
    </Abs>
  );
};
const es = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const Overlay: React.FC = () => {
  const { t } = useT();
  const usd1 = 1599 * out(t, T.cuestan - 0.2, 0.5);
  const usd2 = 6800 * io(t, T.cuestan, 0.95);
  const half = t >= CUT.lift ? 50 + 50 * io(t, T.levanta + 0.1, 0.8) : 100 - 50 * io(t, T.capados, T.mitad - T.capados + 0.1);
  const pct = 55 * io(t, T.pct - 0.3, 0.9);
  const endV = 50 + 50 * ease(t, CUT.end + 0.3, 1.0, Easing.inOut(Easing.cubic));
  return (
    <>
      <Big a={-1} b={T.piensas - 0.1} y={1335} txt="50 %" sub="de su cálculo de IA" col={RED} size={190} />
      <Big a={T.barata} b={T.chip - 0.35} y={1330} txt="Carcasa · disipador · chip" size={50} />
      <Lab v={[1.27, 0.45, -0.70]} dx={40} dy={-400} a={T.chip + 0.05} b={CUT.pair - 0.05} txt="CHIP AD102" sub="el de la RTX 4090" col={CYAN} />

      <Big a={T.profesionales - 0.15} b={T.cuestan - 0.2} y={1085} txt="RTX 6000 Ada, profesional" size={46} col="#E3BE6C" />
      <Big a={T.silicio + 0.1} b={T.profesionales - 0.2} y={1080} txt="El mismo chip" size={58} />
      <Big a={T.cuestan - 0.2} b={CUT.die} y={835} txt={`${es(usd1)} $`} size={96} sub="RTX 4090" />
      <Big a={T.cuestan} b={CUT.die} y={1005} txt={`${es(usd2)} $`} size={124} col="#E3BE6C" sub="RTX 6000 Ada · precio de salida" />

      <Lab v={[-0.6, 0.2, 3.2]} dx={60} dy={200} a={T.nucleos - 0.1} b={T.mitad + 0.4} txt="NÚCLEOS DE IA" col={GREEN} />
      <Big a={T.capados - 0.25} b={T.mitad + 0.75} y={440} txt={`${Math.round(half)} %`} col={half < 75 ? RED : "#fff"} size={190} />
      <Big a={T.levanta + 0.3} b={CUT.boot2} y={440} txt={`${Math.round(half)} %`} col={half > 60 ? GREEN : RED} size={190} />

      <Big a={T.diecinueve - 0.3} b={CUT.boot} y={1400} txt={`+${es(19000 * io(t, T.diecinueve - 0.3, 0.8))}`} size={140} sub="estrellas en GitHub" />

      <Lab v={[0.62, -2.28, 0.5]} dx={-70} dy={250} a={T.flashear - 0.05} b={T.repetirlo - 0.25} txt="SIN TOCAR" sub="la BIOS se queda como está" col={GREEN} />

      <Big a={T.doble + 0.1} b={T.generar - 0.35} y={440} txt="×2" col={GREEN} size={200} />
      <Big a={T.doble - 0.02} b={T.generar - 0.35} x={312} y={1400} txt={es(165 * out(t, T.doble - 0.55, 0.45))} size={76} sub="de serie" />
      <Big a={T.doble + 0.02} b={T.generar - 0.35} x={768} y={1400} txt={es(165 + 164 * io(t, T.doble - 0.1, 0.8))} size={76} sub="TFLOPS · RTX 4090" col={GREEN} />
      <Big a={T.generar + 0.45} b={CUT.limits} y={425} txt="De serie" size={48} />
      <Big a={T.generar + 0.45} b={CUT.limits} y={975} txt={t > T.pct - 0.3 ? `Con GPU Unlock: hasta +${Math.round(pct)} %` : "Con GPU Unlock"} size={52} col={GREEN} />

      <Big a={T.linux - 0.1} b={T.rtx50 - 1.0} y={1330} txt="Solo en Linux" size={84} />
      <Big a={T.rtx50 - 0.05} b={T.juegos - 0.65} y={1330} txt="RTX 50: no" size={84} col={RED} />
      <Big a={T.juegos - 0.1} b={CUT.end} y={1330} txt="Juegos: +0 FPS" size={84} />

      <Big a={CUT.end + 0.05} b={99} y={1335} txt={`${Math.round(endV)} %`} col={endV > 55 ? GREEN : RED} size={190} />
    </>
  );
};

// ---------- subtítulos speedy ----------
const KEY: Record<string, string> = {
  gas: RED, proposito: RED, chip: CYAN, silicio: CYAN, limite: RED, mitad: RED, quitar: GREEN, quitado: GREEN, unlock: GREEN, "19.000": GREEN,
  antes: GREEN, levanta: GREEN, bios: CYAN, doble: GREEN, "55": GREEN, linux: CYAN, entran: RED, nada: RED, "noticiasde.ia": CYAN,
};
const CHUNKS = (() => {
  const res: Timing["words"][] = [];
  let cur: Timing["words"] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 22) { res.push(cur); cur = []; }
    cur.push(w);
    if (/[.?,]$/.test(w.w)) { res.push(cur); cur = []; }
  });
  if (cur.length) res.push(cur);
  return res;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  const i = CHUNKS.findIndex((c, k) => t >= c[0].start - 0.04 && t < Math.min((CHUNKS[k + 1]?.[0].start ?? 1e9) - 0.04, c[c.length - 1].end + 0.7));
  if (i < 0) return null;
  const c = CHUNKS[i];
  return (
    <Abs style={{ top: 300, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 14px" }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < c[k + 1].start - 0.03;
        const key = KEY[norm(w.w)];
        return (
          <span key={k} style={{ position: "relative", fontFamily: SANS, fontWeight: curr || key ? 800 : 600, fontSize: 54, letterSpacing: -0.5, color: curr || key ? "#fff" : "rgba(235,240,248,0.6)", padding: key ? "0 10px" : 0, background: key ? `${key}30` : "transparent", outline: key ? `2.5px solid ${key}` : "none", transform: `scale(${0.92 + 0.08 * out(t, w.start - 0.05, 0.12)})`, textShadow: "0 3px 14px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>
            {w.w.replace(/[,;¿?]+/g, "").replace(/\.+$/, "").replace("55%", "55 %")}
            {key ? [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].map(([x, y]) => <span key={x + y} style={{ position: "absolute", [x]: -7, [y]: -7, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `2.5px solid ${key}`, boxSizing: "border-box" } as React.CSSProperties} />) : null}
          </span>
        );
      })}
    </Abs>
  );
};

const useAll = () => {
  const m = {
    fe4090: useGLB("modelos3d/gpuunlock/fe4090.glb"), fe3090: useGLB("modelos3d/gpuunlock/fe3090.glb"), gpu5090: useGLB("modelos3d/gpuunlock/gpu5090.glb"),
    gamingpc: useGLB("modelos3d/gpuunlock/gamingpc.glb"), mobo: useGLB("modelos3d/gpuunlock/mobo.glb"), padlock: useGLB("modelos3d/gpuunlock/padlock.glb"), tux: useGLB("modelos3d/gpuunlock/tux.glb"),
  };
  const tx = useTx();
  return Object.values(m).every(Boolean) && tx ? { m: m as Models, tx } : null;
};
const useTx = () => {
  const [tx, set] = React.useState<Tx | null>(null);
  const [h] = React.useState(() => delayRender("texturas", { timeoutInMilliseconds: 120000 }));
  React.useEffect(() => {
    const L = new THREE.TextureLoader();
    Promise.all([
      L.loadAsync(staticFile("gpuunlock/gh-top.png")), L.loadAsync(staticFile("gpuunlock/readme-top.png")),
      ...["900 80px Inter", "800 80px Inter", "700 80px Inter", "700 80px 'JetBrains Mono'", "800 80px 'JetBrains Mono'"].map((f) => document.fonts.load(f)),
    ]).then(([gh, ban]) => {
      [gh, ban].forEach((q) => { (q as THREE.Texture).colorSpace = THREE.SRGBColorSpace; (q as THREE.Texture).anisotropy = 16; });
      set(buildTx(gh as THREE.Texture, ban as THREE.Texture));
      requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
    });
  }, [h]);
  return tx;
};

const Shade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(34,211,238,0.05) 0%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)" }} />
  </>
);
const Canvas3D: React.FC<{ all: { m: Models; tx: Tx } | null }> = ({ all }) =>
  all ? (
    <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: FOV }} style={{ position: "absolute", left: 0, top: 0 }}>
      <World m={all.m} tx={all.tx} />
    </ThreeCanvas>
  ) : null;

export const GpuUnlockReel: React.FC = () => {
  const { t, frame } = useT();
  const all = useAll();
  const flash = [CUT.pair, CUT.die, CUT.repo, CUT.boot, CUT.lift, CUT.boot2, CUT.bench, CUT.limits, CUT.end].reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.03) / 0.1), 0);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Canvas3D all={all} />
      <Shade />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
      <Overlay />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.08})` }} /> : null}
      <AbsoluteFill style={{ background: BG, opacity: io(t, DURATION - 0.35, 0.33) }} />
      <Audio src={staticFile("mix/gpuunlock.wav")} />
    </AbsoluteFill>
  );
};

export const GpuUnlockThumb: React.FC = () => {
  const all = useAll();
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Canvas3D all={all} />
      <Shade />
      <Abs style={{ left: 60, width: 960, top: 1210, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 128, lineHeight: 0.98, letterSpacing: -5, color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>
        Tu gráfica va<br /><span style={{ color: RED }}>al 50 %</span>
      </Abs>
    </AbsoluteFill>
  );
};
