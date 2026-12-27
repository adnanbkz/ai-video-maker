// Reel "Loyal 6GB" rehecho en estilo SPEEDY 3D (2026-12-27): misma voz y mismo guion que src/reels/loyal6gb
// (Explicación 2D), animación nueva. 1 cubo = 1 GB; 1 punto = 1 millón de parámetros.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, MONO, SANS, Timing, clamp01, ease, norm, useT } from "../../kit/motion";
import { useGLB } from "../../kit/glb";
import { GPU, bakeGPU } from "./gpu";
import timingJson from "../loyal6gb/timing.json";

type P3 = [number, number, number];
const timing = timingJson as Timing;
const last = timing.words[timing.words.length - 1];
export const DURATION = last.end + 1.1;
const A = (w: string, n = 0) => {
  const h = timing.words.filter((x) => norm(x.w) === norm(w))[n];
  if (!h) throw new Error(`Palabra no encontrada: ${w} #${n}`);
  return h.start;
};
const T = {
  ahora: A("ahora"), seis: A("seis"), cabe: A("cabe"), ocho0: A("ocho"),
  s2: A("es"), alibaba: A("alibaba"), veinti: A("veintisiete"), lo: A("lo"), comprimido: A("comprimido"),
  s3: A("el"), numeros: A("numeros"), menos: A("menos"), cero: A("cero"), uno1: A("uno", 1),
  s4: A("vale"), segun: A("segun"), empata: A("empata"), seisde: A("seis", 1), pero: A("pero"), falta: A("falta"),
  s5: A("y", 3), contratos: A("contratos"), nominas: A("nominas"), sin: A("sin"),
  s6: A("la"), ollama: A("ollama"), no: A("va"), bajas: A("bajas"), parche: A("parche"), arrancas: A("arrancas"), gpu: A("gpu"),
  s7: A("si"), ocho2: A("ocho", 2), mandaselo: A("mandaselo"), sigueme: A("sigueme"),
};

const BG = "#0A1A24";
const CYAN = "#22D3EE";
const SOLID = "#0AA5C6"; // el cian de los sólidos: con las luces se aclara hasta el de la interfaz
const RED = "#FF4D5E";
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const oc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.5)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const win = (t: number, a: number, b: number, f = 0.15) => Math.min(clamp01((t - a) / f), clamp01((b - t) / f));
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- escenas y cámara ----------
type Id = "hook" | "lattice" | "wall" | "duel" | "bars" | "laptop" | "ollama" | "explode" | "cta";
const SCENES: { id: Id; at: number }[] = [
  { id: "hook", at: 0 },
  { id: "lattice", at: T.s2 - 0.06 },
  { id: "wall", at: T.s3 - 0.06 },
  { id: "duel", at: T.s4 - 0.06 },
  { id: "bars", at: T.segun - 0.06 },
  { id: "laptop", at: T.s5 - 0.06 },
  { id: "ollama", at: T.s6 - 0.06 },
  { id: "explode", at: T.bajas - 0.16 },
  { id: "cta", at: T.s7 - 0.06 },
];
const idx = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
type Key = { at: number; d: number; pos: P3; look: P3 };
const at0 = (id: Id) => SCENES.find((s) => s.id === id)!.at;
const CAM: Record<Id, Key[]> = {
  hook: [
    { at: 0, d: 0, pos: [5.6, 3.2, 12.2], look: [0, 0.75, 0] },
    { at: 0, d: 2.4, pos: [4.6, 2.6, 10.6], look: [0, 0.9, 0] },
    { at: T.ahora - 0.1, d: 1.1, pos: [3.4, 3.4, 9.6], look: [0, 0.0, 0] },
    { at: T.cabe - 0.1, d: 1.2, pos: [2.0, 6.8, 9.4], look: [0, -1.1, 0] },
  ],
  lattice: [
    { at: at0("lattice"), d: 0, pos: [1.5, 1.2, 6.4], look: [0, 0, 0] },
    { at: at0("lattice"), d: 2.4, pos: [3.6, 2.4, 9.2], look: [0, 0, 0] },
    { at: T.veinti - 0.1, d: 2.2, pos: [-2.6, 3.0, 8.6], look: [0, 0, 0] },
    { at: T.lo, d: 1.4, pos: [-1, 1.4, 9.5], look: [0, 0, 0] },
  ],
  wall: [
    { at: at0("wall"), d: 0, pos: [-3.6, -1.6, 7.8], look: [0, 0.2, 0] },
    { at: at0("wall"), d: 1.6, pos: [-2.0, -0.4, 9.4], look: [0, 0.1, 0] },
    { at: T.numeros, d: 2.4, pos: [2.2, 0.9, 9.6], look: [0, 0.1, 0] },
  ],
  duel: [
    { at: at0("duel"), d: 0, pos: [-1.0, 1.0, 11.2], look: [0, 0.3, 0] },
    { at: at0("duel"), d: 1.7, pos: [1.0, 1.4, 9.8], look: [0.15, 0.2, 0] },
  ],
  bars: [
    { at: at0("bars"), d: 0, pos: [-4.6, 3.2, 10.2], look: [0, 1.2, 0] },
    { at: at0("bars"), d: 2.2, pos: [-1.0, 2.6, 11.4], look: [0, 1.4, 0] },
    { at: T.empata, d: 2.6, pos: [1.6, 2.2, 11.0], look: [0, 1.4, 0] },
    { at: T.pero - 0.1, d: 1.2, pos: [6.4, 2.2, 8.6], look: [5.5, 1.3, 0] },
  ],
  laptop: [
    { at: at0("laptop"), d: 0, pos: [-3.4, 3.4, 9.6], look: [0, 0.6, 0] },
    { at: at0("laptop"), d: 1.6, pos: [-1.2, 2.8, 9.4], look: [0, 0.7, 0] },
    { at: T.nominas, d: 1.8, pos: [2.6, 3.4, 10.6], look: [0, 0.6, 0] },
  ],
  ollama: [
    { at: at0("ollama"), d: 0, pos: [2.8, 2.4, 9.8], look: [0, 0.5, 0] },
    { at: at0("ollama"), d: 1.7, pos: [1.0, 1.6, 9.0], look: [0, 0.5, 0] },
  ],
  explode: [
    { at: at0("explode"), d: 0, pos: [3.4, 2.2, 10.4], look: [0, 0, 0] },
    { at: at0("explode"), d: 1.4, pos: [4.6, 3.4, 11.8], look: [0, 0.1, 0] },
    { at: T.parche - 0.2, d: 1.5, pos: [-4.2, 2.8, 11.8], look: [0, 0, 0] },
    { at: T.arrancas - 0.1, d: 1.2, pos: [1.6, 0.8, 11.8], look: [0, 0, 0] },
  ],
  cta: [
    { at: at0("cta"), d: 0, pos: [-3.4, 0.6, 9.4], look: [0, 0, 0] },
    { at: at0("cta"), d: 2.6, pos: [-1.4, 0.8, 10.6], look: [0, 0, 0] },
    { at: T.sigueme - 0.1, d: 3.8, pos: [2.4, 1.2, 11.6], look: [0, -0.2, 0] },
  ],
};
// el objeto manda en y≈900 de 1920: la mirada se baja un poco para subirlo en pantalla
const FAR: Record<Id, number> = { hook: 1.04, lattice: 2.0, wall: 1.95, duel: 1.55, bars: 1.4, laptop: 1.5, ollama: 1.55, explode: 1.24, cta: 1.25 };
// cuánto baja la mirada (sube el objeto) para dejar sitio al rótulo de abajo
const LIFT: Record<Id, number> = { hook: 0.25, lattice: -0.2, wall: 0.65, duel: 0.25, bars: 0.7, laptop: 0.25, ollama: 0.85, explode: 0.8, cta: 0.25 };
const camAt = (t: number) => {
  const id = SCENES[idx(t)].id;
  const ks = CAM[id];
  let p = ks[0].pos as number[];
  let l = ks[0].look as number[];
  for (const k of ks.slice(1)) {
    const e = io(t, k.at, k.d);
    p = p.map((v, i) => mix(v, k.pos[i], e));
    l = l.map((v, i) => mix(v, k.look[i], e));
  }
  p = p.map((v, i) => l[i] + (v - l[i]) * FAR[id]);
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 100);
  cam.position.set(p[0] + Math.sin(t * 0.6) * 0.06, p[1] + Math.cos(t * 0.8) * 0.05, p[2]);
  cam.lookAt(l[0], l[1] - LIFT[id], l[2]);
  cam.updateMatrixWorld(true);
  return cam;
};
const project = (cam: THREE.PerspectiveCamera, p: P3) => {
  const v = new THREE.Vector3(...p).project(cam);
  return [(v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920];
};
const CamRig: React.FC = () => {
  const { camera } = useThree();
  const { t } = useT();
  const c = camAt(t);
  camera.position.copy(c.position);
  camera.quaternion.copy(c.quaternion);
  (camera as THREE.PerspectiveCamera).fov = 40;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

// ---------- texturas y piezas ----------
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const x = new THREE.CanvasTexture(cv);
  x.colorSpace = THREE.SRGBColorSpace;
  x.anisotropy = 8;
  return x;
};
const Env: React.FC = () => {
  const { gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    invalidate();
  }, [gl, scene, invalidate]);
  return null;
};
const Shadow: React.FC<{ y: number; w: number; d: number; o?: number; x?: number }> = ({ y, w, d, o = 0.6, x = 0 }) => {
  const m = useMemo(() => tex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.9)");
    g.addColorStop(0.5, "rgba(0,0,0,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  }), []);
  return (
    <mesh position={[x, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={m} transparent opacity={o} depthWrite={false} />
    </mesh>
  );
};
const RB: React.FC<{ s: P3; r?: number; p?: P3; rot?: P3; k?: number; color: string; metal?: number; rough?: number; o?: number; glow?: number }> = ({ s, r = 0.06, p = [0, 0, 0], rot = [0, 0, 0], k = 1, color, metal = 0.2, rough = 0.35, o = 1, glow = 0 }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 4, r), [s[0], s[1], s[2], r]);
  return (
    <mesh geometry={g} position={p} rotation={rot} scale={k}>
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} transparent={o < 1} opacity={o} emissive={color} emissiveIntensity={glow} />
    </mesh>
  );
};
const Wire: React.FC<{ s: P3; p: P3; o: number; color?: string }> = ({ s, p, o, color = "#FFFFFF" }) => {
  const g = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...s)), [s[0], s[1], s[2]]);
  return (
    <lineSegments geometry={g} position={p}>
      <lineBasicMaterial color={color} transparent opacity={o} />
    </lineSegments>
  );
};
type Parts = ReturnType<typeof bakeGPU>;

// 1 · 54 cubos de 1 GB: 48 desaparecen y los 6 que quedan caben en los 8 huecos de la gráfica
const CUBE = 0.52;
const STEP = 0.58;
const Hook: React.FC<{ t: number; parts: Parts }> = ({ t, parts }) => (
  <group>
    <Shadow y={-2.35} w={9} d={6} />
    <group position={[0, -1.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <GPU parts={parts} spin={t * 5} />
    </group>
    {Array.from({ length: 8 }, (_, i) => (
      <Wire key={"w" + i} s={[CUBE, CUBE, CUBE]} p={slot(i)} o={0.85 * io(t, T.cabe - 0.35, 0.4)} color={i > 5 ? "#FFFFFF" : CYAN} />
    ))}
    {Array.from({ length: 54 }, (_, i) => {
      const ix = i % 3;
      const iz = Math.floor(i / 3) % 3;
      const iy = Math.floor(i / 9);
      const home: P3 = [(ix - 1) * STEP, -0.95 + iy * STEP, (iz - 1) * STEP];
      const keep = iy === 2 && iz < 2 ? ix + iz * 3 : -1;
      if (keep >= 0) {
        const go = io(t, T.ahora, 0.55);
        const mid: P3 = [(ix - 1) * STEP, 0.35, (iz - 0.5) * STEP];
        const dr = io(t, T.cabe + keep * 0.09, 0.45);
        const s = slot(keep);
        const p = home.map((v, a) => mix(mix(v, mid[a], go), s[a], dr)) as P3;
        return <RB key={i} s={[CUBE, CUBE, CUBE]} p={p} color={go > 0.3 ? SOLID : "#C9D6E2"} glow={0.25 * go} />;
      }
      const d0 = T.ahora + (5 - iy) * 0.05 + rnd(i) * 0.12;
      const k = 1 - io(t, d0, 0.5);
      if (k <= 0.01) return null;
      const p = home.map((v, a) => mix(v * (1 + (a === 1 ? 0 : 1.4 * (1 - k))), [0, 0.35, 0][a], (1 - k) * 0.7)) as P3;
      return <RB key={i} s={[CUBE, CUBE, CUBE]} p={p} k={k} rot={[0, (1 - k) * 3, (1 - k) * 2]} color="#C9D6E2" />;
    })}
  </group>
);
const slot = (i: number): P3 => [((i % 4) - 1.5) * 0.66, -1.3, (Math.floor(i / 4) - 0.5) * 0.66];

// 2 · 27.000 puntos (30×30×30), cada uno un millón de parámetros
const Lattice: React.FC<{ t: number }> = ({ t }) => {
  const [geo, home, away] = useMemo(() => {
    const n = 30;
    const h = new Float32Array(27000 * 3);
    const a = new Float32Array(27000 * 3);
    for (let i = 0; i < 27000; i++) {
      const c = [i % n, Math.floor(i / n) % n, Math.floor(i / 900)];
      for (let k = 0; k < 3; k++) {
        h[i * 3 + k] = (c[k] / (n - 1) - 0.5) * 3.5;
        a[i * 3 + k] = h[i * 3 + k] * (2 + rnd(i * 3 + k) * 2.4);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(h), 3));
    return [g, h, a];
  }, []);
  const k = oc(t, T.s2 - 0.3, 1.6);
  const sq = 1 - 0.515 * io(t, T.lo, 0.7); // 8,7 veces menos volumen
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.array.length; i++) (pos.array as Float32Array)[i] = mix(away[i], home[i], k);
  pos.needsUpdate = true;
  const done = io(t, T.lo, 0.7);
  return (
    <group rotation={[0, t * 0.35, 0]} scale={sq}>
      <points geometry={geo} frustumCulled={false}>
        <pointsMaterial size={0.055} color={new THREE.Color("#DCE9F4").lerp(new THREE.Color(CYAN), done)} sizeAttenuation transparent opacity={0.9} />
      </points>
      <Wire s={[3.75, 3.75, 3.75]} p={[0, 0, 0]} o={0.35 * k} color={CYAN} />
    </group>
  );
};

// 3 · pared de pesos: el número con decimales gira y detrás solo hay −1, 0 o +1
const COLS = 5;
const ROWS = 6;
const TRI = Array.from({ length: COLS * ROWS }, (_, i) => Math.floor(rnd(i + 4) * 3) - 1);
const faceTex = (s: string, size: number, bg: string, fg: string) =>
  tex(256, 256, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = fg;
    c.font = `800 ${size}px 'JetBrains Mono'`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, 128, 136);
  });
const Wall: React.FC<{ t: number }> = ({ t }) => {
  const tiles = useMemo(
    () =>
      TRI.map((v, i) => {
        const real = (v * 0.7 + (rnd(i + 90) - 0.5) * 0.5).toFixed(3).replace(".", ",").replace("-", "−");
        return [faceTex(real, 62, "#1B3140", "#E9F2F9"), faceTex(v === 0 ? "0" : v > 0 ? "+1" : "−1", 132, "#123A4A", "#FFFFFF")] as const;
      }),
    [],
  );
  const body = useMemo(() => new RoundedBoxGeometry(0.82, 0.82, 0.22, 4, 0.06), []);
  const beat = t < T.menos ? null : t < T.cero ? -1 : t < T.uno1 ? 0 : 1;
  return (
    <group>
      {TRI.map((v, i) => {
        const x = ((i % COLS) - (COLS - 1) / 2) * 0.92;
        const y = ((ROWS - 1) / 2 - Math.floor(i / COLS)) * 0.92;
        const inn = back(t, T.s3 - 0.1 + (i % COLS) * 0.03 + Math.floor(i / COLS) * 0.04, 0.4);
        const f = io(t, T.numeros - 0.35 + (i % COLS) * 0.05 + Math.floor(i / COLS) * 0.05, 0.45);
        const lit = beat !== null && beat === v ? 1 : 0;
        const dim = beat !== null && beat !== v ? 0.38 : 1;
        return (
          <group key={i} position={[x, y, lit * 0.35 + (1 - inn) * -3]} rotation={[f * Math.PI, 0, 0]} scale={Math.max(0.001, inn)}>
            <mesh geometry={body}>
              <meshStandardMaterial color={lit ? SOLID : "#1B3140"} roughness={0.4} metalness={0.3} emissive={CYAN} emissiveIntensity={lit * 0.5} />
            </mesh>
            <mesh position={[0, 0, 0.113]}>
              <planeGeometry args={[0.7, 0.7]} />
              <meshBasicMaterial map={tiles[i][0]} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.113]} rotation={[Math.PI, 0, 0]}>
              <planeGeometry args={[0.7, 0.7]} />
              <meshBasicMaterial map={tiles[i][1]} toneMapped={false} color={new THREE.Color(dim, dim, dim)} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// 4 · el original y el pequeño, a escala de volumen (8,7 a 1)
const Duel: React.FC<{ t: number }> = ({ t }) => {
  const a = back(t, T.s4 - 0.15, 0.45);
  const b = back(t, T.s4 + 0.2, 0.45);
  return (
    <group position={[0, -0.9, 0]}>
      <Shadow y={-0.02} w={8} d={5} />
      <RB s={[2.3, 2.3, 2.3]} r={0.14} p={[-0.95, 1.15 * a, 0]} k={Math.max(0.001, a)} rot={[0, 0.3 + t * 0.12, 0]} color="#C9D6E2" />
      <RB s={[1.117, 1.117, 1.117]} r={0.09} p={[1.45, 0.56 * b + Math.abs(Math.sin((t - T.s4) * 5)) * 0.18 * b, 0.5]} k={Math.max(0.001, b)} rot={[0, -0.3 - t * 0.2, 0]} color={SOLID} glow={0.25} />
    </group>
  );
};

// 5 · pruebas (nota sobre 100 = altura) y, al lado, el hueco de la prueba de fuera
export const BENCH = [
  { n: "τ³", a: 72.8, b: 84.2 },
  { n: "BFCL v3", a: 71.2, b: 76.2 },
  { n: "IFEval", a: 91.3, b: 91.8 },
];
const H = 3.4;
const bx = (i: number) => (i - 1) * 1.55;
const Bars: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0, -0.6, 0]}>
    <RB s={[5.2, 0.12, 1.8]} p={[0, -0.06, 0]} color="#14303F" rough={0.6} />
    {BENCH.map((b, i) => {
      const ga = oc(t, T.segun + i * 0.16, 0.7);
      const gb = back(t, T.empata - 0.25 + i * 0.16, 0.7);
      return (
        <React.Fragment key={i}>
          <Bar x={bx(i) - 0.3} h={(b.a / 100) * H * ga} color="#B9C8D6" />
          <Bar x={bx(i) + 0.3} h={(b.b / 100) * H * gb} color={SOLID} glow={0.25} />
        </React.Fragment>
      );
    })}
    <RB s={[1.7, 0.12, 1.8]} p={[5.5, -0.06, 0]} color="#14303F" rough={0.6} o={0.99} />
    <Wire s={[0.9, 2.5, 0.6]} p={[5.5, 1.25, 0]} o={0.35 + 0.5 * Math.abs(Math.sin((t - T.pero) * 3))} />
  </group>
);
const Bar: React.FC<{ x: number; h: number; color: string; glow?: number }> = ({ x, h, color, glow = 0 }) => (
  <mesh position={[x, h / 2, 0]} scale={[1, Math.max(0.001, h), 1]}>
    <boxGeometry args={[0.5, 1, 0.5]} />
    <meshStandardMaterial color={color} roughness={0.3} metalness={0.25} emissive={color} emissiveIntensity={glow} />
  </mesh>
);

// 6 · portátil: los papeles entran y la cúpula los deja dentro
const docTex = (title: string) =>
  tex(512, 680, (c) => {
    c.fillStyle = "#F6F8FA";
    c.fillRect(0, 0, 512, 680);
    c.fillStyle = "#0A1A24";
    c.font = "800 66px Inter";
    c.fillText(title, 40, 110);
    c.fillStyle = "#22A9C2";
    c.fillRect(40, 140, 130, 12);
    c.fillStyle = "#B4C0CA";
    for (let i = 0; i < 9; i++) c.fillRect(40, 210 + i * 46, i % 3 === 2 ? 260 : 430, 16);
  });
const Laptop: React.FC<{ t: number }> = ({ t }) => {
  const docs = useMemo(() => [docTex("CONTRATO"), docTex("NÓMINA")], []);
  const kb = useMemo(() => tex(1024, 640, (c) => {
    c.fillStyle = "#8E9BA6";
    c.fillRect(0, 0, 1024, 640);
    c.fillStyle = "#12191F";
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) { c.beginPath(); c.roundRect(62 + k * 65, 40 + r * 66, 56, 56, 9); c.fill(); }
    c.beginPath(); c.roundRect(260, 372, 500, 50, 9); c.fill();
    c.fillStyle = "#7F8C97";
    c.beginPath(); c.roundRect(342, 448, 340, 170, 14); c.fill();
  }), []);
  const scr = useMemo(() => tex(1024, 640, (c) => {
    c.fillStyle = "#07131B";
    c.fillRect(0, 0, 1024, 640);
    c.fillStyle = CYAN;
    c.font = "800 84px 'JetBrains Mono'";
    c.textAlign = "center";
    c.fillText("loyal-6gb", 512, 300);
    c.fillStyle = "#9FB3C2";
    c.font = "700 44px 'JetBrains Mono'";
    c.fillText("en local", 512, 380);
  }), []);
  const dome = io(t, T.sin - 0.1, 0.6);
  const starts = [T.contratos - 0.35, T.nominas - 0.3];
  return (
    <group position={[0, -0.6, 0]}>
      <Shadow y={-0.12} w={9} d={7} />
      <RB s={[4.2, 0.16, 2.8]} r={0.07} color="#A9B5BF" metal={0.8} rough={0.3} />
      <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.0, 2.6]} />
        <meshStandardMaterial map={kb} roughness={0.45} metalness={0.5} />
      </mesh>
      <group position={[0, 0.08, -1.38]} rotation={[-0.28, 0, 0]}>
        <RB s={[4.2, 2.75, 0.1]} r={0.045} p={[0, 1.38, 0]} color="#A9B5BF" metal={0.8} rough={0.3} />
        <mesh position={[0, 1.38, 0.056]}>
          <planeGeometry args={[4.02, 2.56]} />
          <meshBasicMaterial map={scr} toneMapped={false} />
        </mesh>
      </group>
      {docs.map((m, i) => {
        const inn = oc(t, starts[i], 0.45);
        const go = io(t, starts[i] + 0.62, 0.55);
        if (inn <= 0 || go >= 1) return null;
        const sd = i ? 1 : -1;
        const p: P3 = [mix(mix(sd * 4, sd * 0.85, inn), 0, go), mix(mix(3.4, 2.0, inn), 1.45, go), mix(1.9, -1.6, go)];
        return (
          <mesh key={i} position={p} rotation={[mix(-0.05, -0.28, go), mix(-sd * 0.25, 0, go), mix(sd * 0.12, 0, go)]} scale={mix(1, 0.3, go)}>
            <boxGeometry args={[1.5, 2.0, 0.03]} />
            <meshStandardMaterial map={m} roughness={0.7} emissive="#ffffff" emissiveMap={m} emissiveIntensity={0.25} />
          </mesh>
        );
      })}
      {dome > 0 ? (
        <group scale={[dome, dome, dome]}>
          <mesh position={[0, 0, -0.3]}>
            <sphereGeometry args={[3.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color={CYAN} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, -0.3]}>
            <sphereGeometry args={[3.0, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// 7 · Ollama: el bloque baja, choca con la tapa y rebota
const Ollama: React.FC<{ t: number }> = ({ t }) => {
  const hit = T.no;
  const front = useMemo(() => tex(1024, 512, (c) => {
    c.fillStyle = "#EEF3F7";
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#0A1A24";
    c.font = "800 190px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("Ollama", 512, 268);
  }), []);
  const down = ease(t, T.s6, hit - T.s6, Easing.in(Easing.quad));
  const b = clamp01((t - hit) / 0.6);
  const y = t < hit ? mix(2.75, 1.72, down) : 1.72 + Math.sin(b * Math.PI * 0.6) * 0.55;
  const bad = clamp01((t - hit) / 0.08);
  return (
    <group position={[0, -0.8, 0]}>
      <Shadow y={-0.98} w={8} d={5} />
      <group position={[bad ? Math.sin((t - hit) * 60) * 0.07 * (1 - b) : 0, 0, 0]}>
        <RB s={[3.4, 1.9, 2.2]} r={0.12} color="#EEF3F7" />
        <mesh position={[0, 0, 1.106]}>
          <planeGeometry args={[3.1, 1.55]} />
          <meshBasicMaterial map={front} toneMapped={false} />
        </mesh>
        <Wire s={[3.5, 2.0, 2.3]} p={[0, 0, 0]} o={bad} color={RED} />
      </group>
      <RB s={[1.4, 1.4, 1.4]} r={0.1} p={[b * 0.5, y, 0]} rot={[b * 0.3, 0.5, -b * 0.35]} color={SOLID} glow={0.25} />
    </group>
  );
};

// 8 · despiece de la gráfica: el modelo entra en la capa de memoria, se parchea y se cierra
const Explode: React.FC<{ t: number; parts: Parts }> = ({ t, parts }) => {
  const e = oc(t, at0("explode") + 0.05, 0.7) * (1 - io(t, T.arrancas - 0.1, 0.55));
  const inn = io(t, T.bajas - 0.1, 0.75);
  const gone = io(t, T.arrancas - 0.05, 0.4);
  const run = Math.max(0, t - T.arrancas - 0.3);
  return (
    <group rotation={[-Math.PI / 2 * (1 - io(t, T.arrancas - 0.05, 0.75)), 0, 0]}>
      <GPU parts={parts} explode={e} gap={0.78} spin={t * 1.2 + run * run * 9} />
      <RB s={[0.8, 0.8, 0.3]} r={0.05} p={[mix(-5, -1.35, inn), -0.55, -0.4]} k={Math.max(0.001, 1 - gone)} color={SOLID} glow={0.45} />
    </group>
  );
};

const Cta: React.FC<{ t: number; parts: Parts }> = ({ t, parts }) => (
  <group rotation={[0.12, -0.25 + Math.sin((t - T.s7) * 0.55) * 0.5, 0.32]} scale={0.92 + 0.08 * back(t, T.s7 - 0.1, 0.4)}>
    <GPU parts={parts} spin={t * 9} />
  </group>
);

const World: React.FC<{ t: number; parts: Parts }> = ({ t, parts }) => {
  const id = SCENES[idx(t)].id;
  return (
    <>
      <Env />
      <CamRig />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 6]} intensity={1.5} />
      <directionalLight position={[-4, 2, -3]} intensity={1.6} color={CYAN} />
      <directionalLight position={[-3, 1, 7]} intensity={0.7} />
      {id === "hook" ? <Hook t={t} parts={parts} /> : null}
      {id === "lattice" ? <Lattice t={t} /> : null}
      {id === "wall" ? <Wall t={t} /> : null}
      {id === "duel" ? <Duel t={t} /> : null}
      {id === "bars" ? <Bars t={t} /> : null}
      {id === "laptop" ? <Laptop t={t} /> : null}
      {id === "ollama" ? <Ollama t={t} /> : null}
      {id === "explode" ? <Explode t={t} parts={parts} /> : null}
      {id === "cta" ? <Cta t={t} parts={parts} /> : null}
    </>
  );
};

// ---------- capa 2D: etiquetas, captura, subtítulos ----------
const Tag: React.FC<{ from: number; to: number; p: P3; x: number; y: number; txt: string; sub?: string; col?: string; big?: number }> = ({ from, to, p, x, y, txt, sub, col = "#fff", big = 34 }) => {
  const { t } = useT();
  if (t < from || t > to) return null;
  const [ax, ay] = project(camAt(t), p);
  const k = oc(t, from, 0.3);
  const o = win(t, from, to, 0.12);
  const right = x > 540;
  const ly = y + (ay > y ? (sub ? big + 58 : big + 14) : -8);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
        <line x1={ax} y1={ay} x2={mix(ax, right ? x - 0 : x, k)} y2={mix(ay, ly, k)} stroke={col} strokeWidth={2.5} opacity={0.8} />
        <circle cx={ax} cy={ay} r={8} fill={col} />
      </svg>
      <Abs style={{ [right ? "right" : "left"]: right ? 1080 - x : x, top: y, opacity: o * k, textAlign: right ? "right" : "left", fontFamily: MONO, whiteSpace: "nowrap", textShadow: "0 2px 14px rgba(0,0,0,0.95)" } as React.CSSProperties}>
        <div style={{ fontWeight: 800, fontSize: big, lineHeight: 1.1, color: col, letterSpacing: big > 50 ? -1 : 2 }}>{txt}</div>
        {sub ? <div style={{ fontWeight: 700, fontSize: 28, color: "rgba(235,242,248,0.85)", marginTop: 6 }}>{sub}</div> : null}
      </Abs>
    </>
  );
};
const Big: React.FC<{ from: number; to: number; y: number; txt: string; sub?: string; col?: string; size?: number }> = ({ from, to, y, txt, sub, col = "#fff", size = 96 }) => {
  const { t } = useT();
  if (t < from || t > to) return null;
  const k = back(t, from, 0.32);
  return (
    <Abs style={{ left: 0, width: 1080, top: y, textAlign: "center", opacity: win(t, from, to, 0.1), transform: `scale(${mix(0.8, 1, k)})`, textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -2, color: col, lineHeight: 1.05 }}>{txt}</div>
      {sub ? <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "rgba(235,242,248,0.9)", marginTop: 10 }}>{sub}</div> : null}
    </Abs>
  );
};
const Overlay: React.FC = () => {
  const { t } = useT();
  const cam = camAt(t);
  const id = SCENES[idx(t)].id;
  const cap = io(t, T.lo + 0.15, 0.5);
  const cd = (i: number, v: number, x: number, col: string, k: number) => {
    const [px, py] = project(cam, [x, -0.6 + (v / 100) * H * k + 0.1, 0.1]);
    return <Abs key={i + col} style={{ left: px - 80, width: 160, top: py - 46, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 36, color: col, opacity: k, textShadow: "0 2px 10px #000" }}>{(v * Math.min(1, k)).toFixed(1).replace(".", ",")}</Abs>;
  };
  return (
    <>
      <Tag from={0} to={T.ahora + 0.15} p={[0.85, 1.9, 0.85]} x={1010} y={560} txt="53,8 GB" sub="1 cubo = 1 GB" big={72} />
      <Tag from={T.seis - 0.15} to={T.cabe + 0.25} p={[0.85, 0.5, 0.6]} x={1010} y={620} txt="6,16 GB" sub="el mismo modelo" big={72} col={CYAN} />
      <Tag from={T.cabe + 0.75} to={T.s2 - 0.08} p={[1.3, -1.0, -0.33]} x={1010} y={600} txt="8 GB" sub="memoria de tu gráfica" big={72} />

      <Tag from={T.s2 + 0.3} to={T.veinti - 0.1} p={[0, 1.8, 0]} x={70} y={470} txt="QWEN 3.8" sub="de Alibaba" big={64} />
      <Tag from={T.veinti} to={T.lo + 0.1} p={[0, 1.8, 0]} x={70} y={470} txt="27.000 MILLONES" sub="1 punto = 1 millón de parámetros" big={56} />
      {id === "lattice" && cap > 0 ? (
        <Abs style={{ left: 90, top: 490, width: 900, transform: `perspective(1800px) translateY(${(1 - cap) * 900}px) rotateX(${(1 - cap) * 30}deg) rotateY(${mix(-9, -3, io(t, T.lo, 1.6))}deg)`, borderRadius: 22, overflow: "hidden", border: `3px solid ${CYAN}`, boxShadow: "0 30px 90px rgba(0,0,0,0.75)" }}>
          <Img src={staticFile("loyal6gb/hf-ficha.png")} style={{ width: 900, display: "block" }} />
        </Abs>
      ) : null}
      <Big from={T.comprimido + 0.3} to={T.s3 - 0.08} y={1375} txt="8,7× más pequeño" size={64} col={CYAN} />

      <Big from={T.menos - 0.05} to={T.s4 - 0.08} y={1325} txt={t < T.cero ? "−1" : t < T.uno1 ? "0" : "+1"} size={120} col={CYAN} />
      <Big from={T.s3 + 0.05} to={T.menos - 0.1} y={1350} txt="Los números del modelo" size={56} />

      <Tag from={T.s4 + 0.25} to={T.segun - 0.08} p={[-0.95, 1.4, 0]} x={70} y={560} txt="ORIGINAL" sub="53,8 GB" big={48} />
      <Tag from={T.s4 + 0.55} to={T.segun - 0.08} p={[1.45, 0.4, 0.5]} x={1010} y={1330} txt="LOYAL" sub="6,16 GB" big={48} col={CYAN} />

      {id === "bars" && t < T.pero + 0.15 ? BENCH.map((b, i) => {
        const [px, py] = project(cam, [bx(i), -0.75, 0.9]);
        return (
          <React.Fragment key={i}>
            {cd(i, b.a, bx(i) - 0.3, "#E1EAF1", oc(t, T.segun + i * 0.16, 0.7))}
            {cd(i, b.b, bx(i) + 0.3, CYAN, back(t, T.empata - 0.25 + i * 0.16, 0.7))}
            <Abs style={{ left: px - 120, width: 240, top: py + 14, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff" }}>{b.n}</Abs>
          </React.Fragment>
        );
      }) : null}
      {id === "bars" && t < T.pero - 0.1 ? (
        <Abs style={{ left: 0, width: 1080, top: 480, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "#E1EAF1" }}>
          <span>■ Original</span><span style={{ color: CYAN, marginLeft: 44 }}>■ Loyal 6 GB</span>
        </Abs>
      ) : null}
      <Big from={T.seisde - 0.05} to={T.pero - 0.1} y={1370} txt="6 de 6" sub="según sus propias pruebas" size={110} col={CYAN} />
      <Tag from={T.pero + 0.7} to={T.s5 - 0.08} p={[5.5, 1.9, 0]} x={1010} y={450} txt="PRUEBA DE FUERA" sub="todavía no hay ninguna" big={50} />

      <Tag from={T.s5 + 0.1} to={T.contratos - 0.3} p={[0, 2.2, -1.9]} x={70} y={450} txt="TU ORDENADOR" big={50} />
      <Big from={T.sin + 0.1} to={T.s6 - 0.08} y={1350} txt="No sale de aquí" size={84} col={CYAN} />

      <Big from={T.no} to={T.bajas - 0.2} y={1370} txt="No va tal cual" size={92} col={RED} />

      {t > T.bajas - 0.05 && t <= T.parche - 0.1 ? <Term t={t} t0={T.bajas - 0.05} head="1 · BÁJALO" cmd="loyal-6gb.gguf · 6,16 GB" sign="" /> : null}
      {t > T.parche - 0.1 && t < T.arrancas - 0.05 ? <Term t={t} t0={T.parche - 0.1} head="2 · PARCHEA" cmd="llama.cpp + su parche" sign="" /> : null}
      {t >= T.arrancas - 0.05 && t < T.s7 - 0.08 ? <Term t={t} t0={T.arrancas - 0.05} head="3 · TODO EN LA GPU" cmd="llama-server --gpu-layers 99" /> : null}

      <Tag from={T.ocho2 - 0.1} to={T.mandaselo - 0.05} p={[0.9, 0.8, 0]} x={1010} y={425} txt="8 GB" sub="con esto le vale" big={84} col={CYAN} />
      <Big from={T.mandaselo - 0.05} to={T.sigueme - 0.05} y={1290} txt="Mándaselo" size={120} col={CYAN} />
      <Big from={T.sigueme + 0.1} to={DURATION + 1} y={1270} txt="noticiasde.ia" sub="SÍGUEME" size={118} />
    </>
  );
};
const Term: React.FC<{ t: number; t0: number; head: string; cmd: string; sign?: string }> = ({ t, t0, head, cmd, sign = "$ " }) => {
  const k = oc(t, t0, 0.3);
  return (
    <Abs style={{ left: 80, width: 920, top: 1275 + (1 - k) * 80, opacity: k, background: "rgba(5,14,20,0.94)", border: `2.5px solid ${CYAN}`, borderRadius: 20, padding: "24px 32px", boxSizing: "border-box" }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 46, color: CYAN }}>{head}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#F2F7FA", marginTop: 10, minHeight: 54, whiteSpace: "pre" }}>{sign + cmd.slice(0, Math.max(0, Math.floor((t - t0 - 0.1) * 45)))}</div>
    </Abs>
  );
};

// subtítulos: los números hablados se escriben en cifra
type W = { w: string; start: number; end: number };
const WORDS: W[] = (() => {
  const src = timing.words as W[];
  const out: W[] = [];
  const join: [string[], string][] = [
    [["cincuenta", "y", "cuatro"], "54"],
    [["tres", "punto", "ocho,"], "3.8,"],
    [["veintisiete", "mil", "millones"], "27.000 millones"],
    [["menos", "uno,"], "−1,"],
    [["cero"], "0"],
    [["uno."], "1."],
    [["seis,"], "6,"],
    [["seis"], "6"],
    [["ocho."], "8."],
    [["ocho"], "8"],
  ];
  for (let i = 0; i < src.length; ) {
    const j = join.find(([k]) => k.every((x, a) => src[i + a]?.w === x));
    const n = j ? j[0].length : 1;
    out.push({ w: j ? j[1] : src[i].w, start: src[i].start, end: src[i + n - 1].end });
    i += n;
  }
  return out;
})();
const KEYS = ["54", "6", "8", "qwen", "27.000 millones", "loyalai", "numeros", "tonto", "gana", "fuera", "contratos", "nominas", "ordenador", "ollama", "parche", "llama.cpp", "gpu", "mandaselo", "noticiasde.ia"].map((k) => norm(k));
const CHUNKS = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  WORDS.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 23) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  const i = CHUNKS.findIndex((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 1e9) - 0.04);
  if (i < 0) return null;
  const c = CHUNKS[i];
  return (
    <Abs style={{ top: 300, left: 60, width: 960, display: "flex", justifyContent: "center", columnGap: 16 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < c[k + 1].start - 0.03;
        const key = KEYS.includes(norm(w.w));
        return (
          <span key={k} style={{ position: "relative", fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: -0.5, color: curr || key ? "#FFF" : "rgba(235,240,248,0.6)", padding: key ? "0 12px" : 0, background: key ? `${CYAN}30` : "transparent", outline: key ? `2.5px solid ${CYAN}` : "none", transform: `scale(${0.9 + 0.1 * oc(t, w.start - 0.05, 0.12)})`, textShadow: "0 3px 14px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>
            {w.w.replace(/[,:;¡!]+/g, "").replace(/\.$/, "")}
            {key ? (["left", "right"] as const).flatMap((x) => (["top", "bottom"] as const).map((y) => <div key={x + y} style={{ position: "absolute", [x]: -7, [y]: -7, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `2.5px solid ${CYAN}` } as React.CSSProperties} />)) : null}
          </span>
        );
      })}
    </Abs>
  );
};

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["800 80px Inter", "900 80px Inter", "700 80px 'JetBrains Mono'", "800 80px 'JetBrains Mono'"].map((f) => document.fonts.load(f, "aτ−"))).then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

export const Loyal3DReel: React.FC<{ thumb?: boolean }> = ({ thumb }) => {
  const now = useT();
  const t = now.t;
  const fonts = useFonts();
  const glb = useGLB("modelos3d/loyal/gpu8.glb");
  const parts = useMemo(() => (glb ? bakeGPU(glb) : null), [glb]);
  const flash = SCENES.slice(1).reduce((a, s) => Math.max(a, 1 - Math.abs(t - s.at - 0.04) / 0.12), 0);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, #17465A 0%, ${BG} 62%, #050E14 100%)`, overflow: "hidden" }}>
      {fonts && parts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World t={t} parts={parts} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,9,13,0.75) 0%, rgba(3,9,13,0) 24%, rgba(3,9,13,0) 66%, rgba(3,9,13,0.6) 100%)" }} />
      {thumb ? null : (
        <>
          {/* capa nueva en cada fotograma: si se reutiliza, el navegador deja trozos de texto del fotograma anterior */}
          <AbsoluteFill key={now.frame} style={{ willChange: "transform" }}>
            <Overlay />
            <Captions />
          </AbsoluteFill>
          <Abs style={{ right: 40, top: 1490, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>{t < T.sigueme ? "noticiasde.ia" : ""}</Abs>
          {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})` }} /> : null}
          <Audio src={staticFile("mix/loyal6gb.wav")} />
        </>
      )}
    </AbsoluteFill>
  );
};

// Miniatura: el momento en que los 6 cubos están sobre la gráfica, con el titular grande
export const Loyal3DThumb: React.FC = () => (
  <AbsoluteFill>
    <Loyal3DReel thumb />
    <Abs style={{ left: 0, width: 1080, top: 250, textAlign: "center", fontFamily: SANS, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 92, color: "#fff" }}>De 54 GB a</div>
      <div style={{ fontSize: 250, color: CYAN }}>6 GB</div>
    </Abs>
    <Abs style={{ left: 0, width: 1080, top: 1570, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 78, letterSpacing: -2, lineHeight: 1.1, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>
      y cabe en tu gráfica
    </Abs>
  </AbsoluteFill>
);
