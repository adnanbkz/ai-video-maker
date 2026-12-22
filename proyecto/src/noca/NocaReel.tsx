// Reel "OpenAI deja que una IA use tu ordenador. NVIDIA prefiere darle otro." (2026-12-22, NOCA de NVIDIA).
// Voz IA (Emilio, eleven_v4 por frase, tono más contenido que el del wifi). Estilo speedy 3D: azul petróleo,
// un objeto grande por escena, cámara que no para, subtítulos arriba con caja, mascota abajo en el centro.
// Escenas: tu portátil con un cursor-IA (gancho) → aparece un segundo ordenador en una urna verde → Skydive
// ve tu pantalla en directo → ventanas de correo y banco al descubierto → NOCA (kit abierto) → la IA encerrada
// en la sandbox maneja otra máquina → la llave rebota y se queda en el router → permiso → 9 de cada 10 →
// la máquina se rompe, se borra y vuelve nueva → CTA. Todo anclado a src/noca.timing.json.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, norm, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timing from "../noca.timing.json";

type Wd = { w: string; line: number; start: number; end: number };
const WORDS = timing.words as Wd[];
const PLACEHOLDER = (timing as { placeholder?: boolean }).placeholder === true;
export const DURATION = Math.ceil((WORDS[WORDS.length - 1].end + 1.0) * 30) / 30;

const at = (w: string, n = 1) => {
  const p = norm(w);
  let k = 0;
  for (const x of WORDS) if (norm(x.w) === p && ++k === n) return x.start;
  throw new Error(`palabra no encontrada: ${w} #${n}`);
};
const endOf = (w: string, n = 1) => {
  const p = norm(w);
  let k = 0;
  for (const x of WORDS) if (norm(x.w) === p && ++k === n) return x.end;
  throw new Error(`palabra no encontrada: ${w} #${n}`);
};

const T = {
  ia1: at("ia", 1),
  ordenador1: at("ordenador", 1),
  nvidia1: at("nvidia", 1),
  otro: at("otro"),
  lo1: at("lo", 1),
  skydive: at("skydive"),
  chatgpt: at("chatgpt"),
  directo: at("directo"),
  clics: at("clics"),
  escribe: at("escribe"),
  pero: at("pero"),
  todo: at("todo"),
  correo: at("correo"),
  banco: at("banco"),
  nvidia2: at("nvidia", 2),
  contrario: at("contrario"),
  noca1: at("noca", 1),
  kit: at("kit"),
  investigadores: at("investigadores"),
  vive: at("vive"),
  sandbox: at("sandbox"),
  maneja: at("maneja"),
  otra: at("otra"),
  tuya: at("tuya"),
  claves: at("claves"),
  nunca: at("nunca"),
  quiere: at("quiere"),
  permiso: at("permiso"),
  funciona: at("funciona"),
  segun: at("segun"),
  nueve: at("nueve"),
  tareas: at("tareas"),
  lia: at("lia"),
  borras: at("borras"),
  listo: at("listo"),
  comenta: at("comenta"),
  enlace: at("enlace"),
  antes: at("antes"),
  nadie: endOf("nadie"),
};
export const TIMES = T;

// ---------- paleta ----------
const NV = "#76B900"; // verde NVIDIA
const NVL = "#A6F23A";
const OAI = "#E9EEF2"; // lado OpenAI: blanco frío
const RED = "#FF4D5E";
const AMBER = "#FFC24A";
const SKY = "#38BDF8";
const KEY: Record<string, string> = {
  openai: OAI,
  nvidia: NV,
  otro: NV,
  skydive: OAI,
  directo: RED,
  todo: RED,
  correo: RED,
  banco: RED,
  noca: NV,
  abierto: NV,
  sandbox: NV,
  claves: AMBER,
  permiso: AMBER,
  nueve: NV,
  borras: SKY,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const out = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.7)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(back(t, a, fi), 1 - io(t, b - fo, fo));
const winS = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(out(t, a, fi), 1 - io(t, b - fo, fo));
type V3 = [number, number, number];
const lv = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes noca"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("900 40px Inter"), document.fonts.load("800 30px 'JetBrains Mono'")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// =====================================================================================
// fases y cámara
// =====================================================================================
// A: gancho (portátil) · B: dos ordenadores · C: Skydive mira tu pantalla · D: ventanas expuestas
// E: NOCA · F: sandbox + otra máquina · G: llave/router · H: permiso · I: 9 de 10 · J: borrar · K: CTA
const PH = {
  A: [0, T.nvidia1 - 0.1],
  B: [T.nvidia1 - 0.1, T.lo1 - 0.1],
  C: [T.lo1 - 0.1, T.pero - 0.1],
  D: [T.pero - 0.1, T.nvidia2 - 0.1],
  E: [T.nvidia2 - 0.1, T.vive - 0.1],
  F: [T.vive - 0.1, T.claves - 0.1],
  G: [T.claves - 0.1, T.quiere - 0.1],
  H: [T.quiere - 0.1, T.funciona - 0.1],
  I: [T.funciona - 0.1, T.lia - 0.15],
  J: [T.lia - 0.15, T.comenta - 0.1],
  K: [T.comenta - 0.1, 999],
} as const;
type PhK = keyof typeof PH;
const inPh = (t: number, k: PhK) => t >= PH[k][0] && t < PH[k][1];
const phase = (t: number): PhK => (Object.keys(PH) as PhK[]).find((k) => inPh(t, k)) ?? "K";

// posiciones fijas del mundo
const LAPTOP: V3 = [0, -0.2, 0];
const LAPTOP_SIDE: V3 = [-0.1, -1.55, 1.2];
const VM: V3 = [2.2, -0.15, 0];
const BOX: V3 = [-1.1, 0.35, 0.2];

type Cam = { pos: V3; look: V3 };
const camKey = (k: PhK, t: number): Cam => {
  const s = Math.sin(t * 0.7) * 0.25;
  const lt = t - PH[k][0];
  switch (k) {
    case "A":
      return { pos: [0.6 + s, 0.9, 6.4 - lt * 0.35], look: [0, 0.2, 0] };
    case "B":
      return { pos: [0.1 + s, 1.3, 12.2 - lt * 0.2], look: [0.0, 0.1, 0] };
    case "C":
      return { pos: [-0.5 + s, 0.8, 5.0 - lt * 0.12], look: [0, 0.35, 0] };
    case "D":
      return { pos: [0.3 + s, 1.0, 6.6 - lt * 0.1], look: [0, 0.55, 0] };
    case "E":
      return { pos: [2.2 + s, 1.2, 6.6 - lt * 0.15], look: [2.0, 0.4, 0] };
    case "F":
      return { pos: [0.1 + s, 1.6, 10.6 - lt * 0.12], look: [0.05, 0.0, 0] };
    case "G":
      return { pos: [0.0 + s, 1.4, 9.6 - lt * 0.15], look: [0.0, 0.2, 0] };
    case "H":
      return { pos: [0.1 + s, 1.6, 10.4 - lt * 0.1], look: [0.05, 0.2, 0] };
    case "I":
      return { pos: [0 + s, 1.0, 7.2 - lt * 0.1], look: [0, 0.4, 0] };
    case "J":
      return { pos: [2.2 + s, 0.9, 5.6 - lt * 0.12], look: [2.2, 0.3, 0] };
    case "K":
    default:
      return { pos: [0.4 + s, 0.9, 6.2 - lt * 0.15], look: [0, 0.3, 0] };
  }
};
// transición suave de 0,45 s entre fases (whip-pan)
const OFF = (c: Cam): Cam => ({ pos: [c.pos[0], c.pos[1] - 0.2, c.pos[2] + 1.9], look: [c.look[0], c.look[1] - 0.85, c.look[2]] });
const camAt = (t: number): Cam => {
  const k = phase(t);
  const c = OFF(camKey(k, t));
  const t0 = PH[k][0];
  const keys = Object.keys(PH) as PhK[];
  const prev = keys[keys.indexOf(k) - 1];
  if (!prev || t - t0 > 0.45) return c;
  const p = OFF(camKey(prev, t));
  const m = io(t, t0, 0.45);
  return { pos: lv(p.pos, c.pos, m), look: lv(p.look, c.look, m) };
};

const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camAt(t);
    camera.position.set(...c.pos);
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
  });
  return null;
};

// proyección 3D → píxeles (mismo encuadre que la cámara del lienzo) para colocar etiquetas HTML finas
const FOV = 40;
const projCam = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.1, 100);
const proj = (t: number, p: V3): [number, number] => {
  const c = camAt(t);
  projCam.position.set(...c.pos);
  projCam.lookAt(...c.look);
  projCam.updateMatrixWorld();
  projCam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(projCam);
  return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
};

// =====================================================================================
// texturas
// =====================================================================================
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// escritorio del portátil: ventanas genéricas (sin datos reales)
const drawDesktop = (c: CanvasRenderingContext2D, W: number, H: number) => {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#1E3A5F");
  g.addColorStop(1, "#3B2A5E");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,0.12)";
  c.fillRect(0, 0, W, 34);
  const winD = (x: number, y: number, w: number, h: number, title: string, col: string, lines: number) => {
    c.fillStyle = "rgba(0,0,0,0.35)";
    rr(c, x + 6, y + 8, w, h, 14);
    c.fill();
    c.fillStyle = "#F4F6F8";
    rr(c, x, y, w, h, 14);
    c.fill();
    c.fillStyle = col;
    rr(c, x, y, w, 44, 14);
    c.fill();
    c.fillRect(x, y + 24, w, 20);
    c.fillStyle = "#fff";
    c.font = "800 24px Inter";
    c.textBaseline = "middle";
    c.fillText(title, x + 18, y + 23);
    for (let i = 0; i < lines; i++) {
      c.fillStyle = i % 3 === 0 ? "#B8C2CC" : "#D5DCE3";
      rr(c, x + 18, y + 64 + i * 30, w * (0.55 + 0.35 * ((i * 37) % 10) / 10), 14, 7);
      c.fill();
    }
  };
  winD(40, 70, 470, 330, "Correo", "#3B82F6", 8);
  winD(560, 60, 420, 280, "Banco", "#10B981", 6);
  winD(380, 360, 560, 300, "Documentos", "#8B5CF6", 7);
};
// pantalla de la otra máquina (la que controla NOCA): editor + navegador simples
const drawVm = (c: CanvasRenderingContext2D, W: number, H: number, broken: boolean) => {
  c.fillStyle = broken ? "#3A0E14" : "#0F1A12";
  c.fillRect(0, 0, W, H);
  c.fillStyle = broken ? "#5A1520" : "#1B2B1F";
  c.fillRect(0, 0, W, 40);
  c.fillStyle = broken ? "#FF8A95" : NVL;
  c.font = "800 22px 'JetBrains Mono'";
  c.textBaseline = "middle";
  c.fillText(broken ? "ERROR  ERROR  ERROR" : "máquina de pruebas", 20, 21);
  if (broken) {
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 60;
      const y = 70 + i * 52;
      c.fillStyle = "#F4F6F8";
      rr(c, x, y, 420, 120, 10);
      c.fill();
      c.fillStyle = RED;
      rr(c, x, y, 420, 32, 10);
      c.fill();
      c.fillStyle = "#fff";
      c.font = "800 20px Inter";
      c.fillText("Algo ha salido mal", x + 14, y + 17);
      c.fillStyle = "#333";
      c.font = "700 20px Inter";
      c.fillText("No responde", x + 14, y + 70);
    }
    return;
  }
  c.fillStyle = "#F4F6F8";
  rr(c, 30, 70, W - 60, H - 100, 12);
  c.fill();
  c.fillStyle = "#DDE3E8";
  rr(c, 30, 70, W - 60, 40, 12);
  c.fill();
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 4 === 0 ? "#9CCB3C" : "#C3CCD4";
    rr(c, 60, 130 + i * 34, (W - 160) * (0.4 + 0.5 * (((i * 53) % 10) / 10)), 16, 8);
    c.fill();
  }
};

// =====================================================================================
// piezas 3D
// =====================================================================================
const mat = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.35, ...o });

const Box: React.FC<{ size: V3; pos?: V3; col: string; r?: number; rot?: V3; emissive?: string; ei?: number; opacity?: number }> = ({ size, pos = [0, 0, 0], col, r = 0.05, rot = [0, 0, 0], emissive, ei = 0, opacity = 1 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 4, Math.min(r, Math.min(...size) / 2 - 0.001)), [size[0], size[1], size[2], r]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = useMemo(() => mat(col, { emissive: emissive ?? "#000", emissiveIntensity: ei, transparent: opacity < 1, opacity }), [col, emissive, ei, opacity]);
  return <mesh geometry={geo} material={m} position={pos} rotation={rot} />;
};

const Screen: React.FC<{ map: THREE.Texture; w: number; h: number; pos: V3; o?: number }> = ({ map, w, h, pos, o = 1 }) => (
  <mesh position={pos}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={map} toneMapped={false} transparent={o < 1} opacity={o} />
  </mesh>
);

// tu portátil (gris claro), la pantalla abierta mirando a cámara
const Laptop: React.FC<{ pos: V3; s?: number; desk: THREE.Texture; rotY?: number; dim?: number }> = ({ pos, s = 1, desk, rotY = 0, dim = 0 }) => (
  <group position={pos} scale={s} rotation={[0, rotY, 0]}>
    <Box size={[2.6, 0.1, 1.7]} pos={[0, -0.85, 0.7]} col="#C9D1D9" r={0.05} />
    <Box size={[2.2, 0.02, 0.9]} pos={[0, -0.79, 0.55]} col="#9AA4AE" r={0.01} />
    <group position={[0, -0.8, -0.1]} rotation={[-0.18, 0, 0]}>
      <Box size={[2.6, 1.72, 0.08]} pos={[0, 0.86, 0]} col="#C9D1D9" r={0.05} />
      <Box size={[2.48, 1.6, 0.02]} pos={[0, 0.86, 0.04]} col="#0B0F14" r={0.02} />
      <Screen map={desk} w={2.4} h={1.5} pos={[0, 0.86, 0.056]} o={1 - dim * 0.6} />
    </group>
  </group>
);

// la otra máquina: monitor oscuro con borde verde
const VmPc: React.FC<{ pos: V3; s?: number; scr: THREE.Texture; scrBroken: THREE.Texture; broken: number; glitch?: number }> = ({ pos, s = 1, scr, scrBroken, broken, glitch = 0 }) => (
  <group position={pos} scale={s}>
    <Box size={[2.2, 1.45, 0.12]} pos={[0, 0.55, 0]} col="#1A2228" r={0.06} />
    <Box size={[2.24, 1.49, 0.06]} pos={[0, 0.55, -0.04]} col={NV} r={0.05} emissive={NV} ei={0.5} />
    <Screen map={broken > 0.5 ? scrBroken : scr} w={2.0} h={1.25} pos={[glitch * 0.05, 0.55, 0.065]} />
    <Box size={[0.18, 0.5, 0.18]} pos={[0, -0.4, -0.05]} col="#2A343C" r={0.04} />
    <Box size={[1.0, 0.07, 0.6]} pos={[0, -0.66, 0]} col="#2A343C" r={0.03} />
  </group>
);

// cursor-IA: flecha 3D gruesa con un brillo
const arrowShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, -0.62);
  s.lineTo(0.16, -0.47);
  s.lineTo(0.27, -0.72);
  s.lineTo(0.38, -0.67);
  s.lineTo(0.27, -0.43);
  s.lineTo(0.48, -0.43);
  s.closePath();
  return s;
})();
const Cursor: React.FC<{ pos: V3; col: string; s?: number; press?: number; rotY?: number }> = ({ pos, col, s = 1, press = 0, rotY = 0 }) => {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(arrowShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }), []);
  const m = useMemo(() => mat(col, { emissive: col, emissiveIntensity: 0.35 }), [col]);
  return (
    <group position={pos} scale={s * (1 - press * 0.15)} rotation={[0, rotY, 0.25]}>
      <mesh geometry={geo} material={m} />
    </group>
  );
};

// urna de cristal (sandbox)
const Glass: React.FC<{ pos: V3; size: V3; o: number; col?: string }> = ({ pos, size, o, col = NV }) => {
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...size)), [size[0], size[1], size[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={pos}>
      <mesh>
        <boxGeometry args={size} />
        <meshPhysicalMaterial color={col} transparent opacity={0.13 * o} roughness={0.05} metalness={0} clearcoat={1} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={col} transparent opacity={0.95 * o} toneMapped={false} />
      </lineSegments>
    </group>
  );
};

// llave 3D
const KeyMesh: React.FC<{ pos: V3; rot?: V3; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.2, 0.07, 12, 32]} />
      <meshPhysicalMaterial color={AMBER} metalness={0.7} roughness={0.25} emissive={AMBER} emissiveIntensity={0.15} />
    </mesh>
    <Box size={[0.62, 0.09, 0.09]} pos={[0.5, 0, 0]} col={AMBER} r={0.03} />
    <Box size={[0.08, 0.16, 0.09]} pos={[0.66, -0.1, 0]} col={AMBER} r={0.02} />
    <Box size={[0.08, 0.12, 0.09]} pos={[0.5, -0.08, 0]} col={AMBER} r={0.02} />
  </group>
);

// router (caja con antenas) donde se guardan las llaves
const RouterBox: React.FC<{ pos: V3; s?: number; led: number }> = ({ pos, s = 1, led }) => (
  <group position={pos} scale={s}>
    <Box size={[1.5, 0.4, 0.9]} col="#26323A" r={0.12} />
    {[-0.5, 0.5].map((x) => (
      <Box key={x} size={[0.08, 0.6, 0.08]} pos={[x, 0.45, -0.3]} col="#26323A" r={0.03} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[-0.45 + i * 0.3, 0.02, 0.46]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshBasicMaterial color={i < 2 ? AMBER : NV} toneMapped={false} transparent opacity={0.4 + 0.6 * led} />
      </mesh>
    ))}
  </group>
);

// vóxeles que salen volando al borrar la máquina
const Shatter: React.FC<{ pos: V3; k: number }> = ({ pos, k }) => {
  const cubes = useMemo(
    () =>
      Array.from({ length: 70 }).map((_, i) => {
        const r = (n: number) => {
          const x = Math.sin((i + 1) * 97.13 * n) * 43758.5453;
          return x - Math.floor(x);
        };
        return { o: [(r(1) - 0.5) * 2.1, (r(2) - 0.2) * 1.4, (r(3) - 0.5) * 0.3] as V3, d: [(r(4) - 0.5) * 3, r(5) * 2.2, r(6) * 2.5] as V3, s: 0.07 + r(7) * 0.1, c: r(8) > 0.5 ? NV : "#1A2228" };
      }),
    [],
  );
  if (k <= 0 || k >= 1) return null;
  return (
    <group position={pos}>
      {cubes.map((c, i) => (
        <mesh key={i} position={[c.o[0] + c.d[0] * k, c.o[1] + 0.3 + c.d[1] * 0.5 * k - 2.8 * k * k, c.o[2] + c.d[2] * k]} rotation={[k * 6 + i, k * 4, 0]} scale={c.s * (1 - k * 0.6)}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={c.c} emissive={c.c} emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
};

const Sprite: React.FC<{ map: THREE.Texture; pos: V3; scale: [number, number]; o?: number; color?: string }> = ({ map, pos, scale, o = 1, color = "#fff" }) => (
  <sprite position={pos} scale={[scale[0], scale[1], 1]}>
    <spriteMaterial map={map} transparent opacity={o} color={color} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </sprite>
);

// =====================================================================================
// mundo
// =====================================================================================
const World: React.FC = () => {
  const { t } = useT();
  const tx = useMemo(
    () => ({
      desk: canvasTex(1024, 640, (c) => drawDesktop(c, 1024, 640)),
      vm: canvasTex(1024, 640, (c) => drawVm(c, 1024, 640, false)),
      vmBroken: canvasTex(1024, 640, (c) => drawVm(c, 1024, 640, true)),
      glow: glowTex(),
    }),
    [],
  );
  const ph = phase(t);

  // portátil: centro en A, C, D, K; se aparta al lado en B, F y H; desaparece en E, G, I, J
  const lapCenter = ph === "A" || ph === "C" || ph === "D" || ph === "K";
  const lapSide = ph === "B" || ph === "F";
  const lapPos: V3 = ph === "K" ? [0, -0.75, 0] : lapCenter ? LAPTOP : lapSide ? (ph === "B" ? [-1.55, -0.2, 0] : LAPTOP_SIDE) : [0, -9, 0];
  const lapS = ph === "K" ? 0.8 : lapCenter ? 1 : ph === "B" ? 0.75 : 0.42;
  const lapIn = ph === "B" ? 1 : ph === "F" || ph === "H" ? back(t, PH[ph][0] + 0.1, 0.5) : ph === "K" ? back(t, PH.K[0], 0.5) : 1;

  // la otra máquina
  const vmShow = ph === "B" || ph === "E" || ph === "F" || ph === "H" || ph === "J";
  const vmPos: V3 = ph === "B" ? [1.55, -0.15, 0] : ph === "E" ? [2.0, -1.15, -0.6] : ph === "F" || ph === "H" ? [1.2, 0.25, 0] : VM;
  const vmS = ph === "B" ? 0.8 : ph === "E" ? 0.75 : ph === "F" || ph === "H" ? 0.75 : 1;
  const vmIn = ph === "B" ? back(t, PH.B[0] + 0.05, 0.55) : ph === "J" ? 1 : ph === "E" ? out(t, PH.E[0], 0.4) : 1;

  // borrar máquina (J): rota → se rompe en vóxeles → reaparece limpia
  const broken = ph === "J" && t < T.borras + 0.25 ? 1 : 0;
  const shatter = ph === "J" ? clamp01((t - (T.borras + 0.25)) / 0.8) : 0;
  const respawn = ph === "J" ? back(t, T.listo - 0.05, 0.5) : 1;
  const vmGone = ph === "J" && t > T.borras + 0.25 && t < T.listo - 0.05;
  const glitch = broken ? Math.sin(t * 60) : 0;

  // cursor-IA del gancho (lado OpenAI: blanco), haciendo clics en tu portátil
  const curIn = ph === "A" ? back(t, 0.15, 0.5) : 1;
  const clickT = [T.clics, T.clics + 0.35, T.escribe, T.escribe + 0.3];
  const press = clickT.reduce((a, c) => Math.max(a, 1 - Math.abs(t - c) / 0.12), 0);
  const curPath = (): V3 => {
    if (ph === "A") return [0.4 + Math.sin(t * 2) * 0.25, 0.5 + Math.cos(t * 1.7) * 0.15, 0.55];
    if (ph === "C") {
      const k = ((t - PH.C[0]) * 0.5) % 1;
      return [-0.7 + k * 1.2 + Math.sin(t * 3) * 0.1, 0.65 - Math.abs(Math.sin(t * 1.3)) * 0.4, 0.5];
    }
    if (ph === "D") return [0.2 + Math.sin(t * 2.5) * 0.6, 0.6 + Math.sin(t * 1.9) * 0.3, 0.6];
    return [0, 0.5, 0.6];
  };
  const curShow = ph === "A" || ph === "C" || ph === "D";

  // ojo "en directo" que mira la pantalla (C, D)
  const eyeO = ph === "C" ? back(t, T.directo - 0.1, 0.4) : ph === "D" ? 1 - io(t, PH.D[1] - 0.3, 0.3) : 0;

  // sandbox (F en adelante hasta H): urna + cursor verde dentro + cable a la otra máquina
  const boxShow = ph === "F" || ph === "G" || ph === "H";
  const boxIn = ph === "F" ? back(t, T.vive - 0.05, 0.5) : 1;
  const cableK = ph === "F" ? io(t, T.maneja - 0.1, 0.5) : ph === "H" ? 1 : 0;
  const lapCheck = ph === "F" ? back(t, T.tuya - 0.05, 0.4) : 0;

  // llave (G): vuela hacia la urna, rebota y cae en el router
  const keyT = ph === "G" ? (t - T.claves) / 1.4 : -1;
  const keyPos = (): V3 => {
    const k = clamp01(keyT);
    if (k < 0.45) {
      const m = io(k / 0.45, 0, 1);
      return lv([1.5, 0.0, 1.4], [BOX[0] + 1.05, 0.4, 0.4], m);
    }
    const m = (k - 0.45) / 0.55;
    const x = lerp(BOX[0] + 1.05, 0.95, m);
    const y = 0.4 + Math.sin(m * Math.PI) * 0.6 - m * 0.7;
    return [x, y, lerp(0.4, 0.6, m)];
  };
  const routerIn = ph === "G" ? back(t, T.claves + 0.4, 0.5) : 0;
  const bounceFlash = ph === "G" ? 1 - Math.abs(keyT - 0.45) / 0.08 : 0;

  // pasos de luz por el cable (paquetes de clic)
  const cableFrom: V3 = [BOX[0] + 0.75, BOX[1] - 0.3, 0.25];
  const cableTo: V3 = [vmPos[0] - 0.8, vmPos[1] + 0.05, 0.1];

  return (
    <>
      <CamRig t={t} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#CFE8FF", "#0A1A24", 0.6]} />
      <directionalLight position={[3, 5, 6]} intensity={1.7} />
      <directionalLight position={[-4, 2, -3]} intensity={0.7} color="#7FD4FF" />
      <pointLight position={[2.5, 1.5, 2.5]} intensity={vmShow ? 9 : 0} distance={7} color={NV} />
      <pointLight position={[-1, 1.5, 2.5]} intensity={ph === "D" ? 10 : 0} distance={6} color={RED} />
      <Sprite map={tx.glow} pos={[0, 0.3, -3]} scale={[9, 9]} o={0.18} color={ph === "D" ? RED : vmShow || boxShow ? NV : SKY} />

      {/* tu portátil */}
      {(lapCenter || lapSide) && (
        <group scale={lapIn}>
          <Laptop pos={lapPos} s={lapS} desk={tx.desk} rotY={ph === "B" ? 0.25 : lapSide ? 0.35 : -0.05} dim={ph === "F" || ph === "H" ? 0.4 : 0} />
        </group>
      )}

      {/* la otra máquina, en su urna verde en B */}
      {vmShow && !vmGone && (
        <group scale={ph === "J" && t >= T.listo - 0.05 ? respawn : vmIn}>
          <VmPc pos={vmPos} s={vmS} scr={tx.vm} scrBroken={tx.vmBroken} broken={broken} glitch={glitch} />
          {ph === "B" && <Glass pos={[vmPos[0], vmPos[1] + 0.3, vmPos[2]]} size={[2.0, 1.95, 1.2]} o={vmIn} />}
        </group>
      )}
      {ph === "J" && <Shatter pos={VM} k={shatter} />}
      {ph === "J" && broken > 0 && <Sprite map={tx.glow} pos={[VM[0], 0.5, 0.6]} scale={[4, 4]} o={0.35 + 0.15 * Math.sin(t * 20)} color={RED} />}

      {/* cursor-IA de OpenAI sobre tu pantalla */}
      {curShow && <Cursor pos={curPath()} col="#FFFFFF" s={0.55 * curIn} press={press} />}

      {/* ojo en directo */}
      {false && eyeO > 0.01 && (
        <group position={[1.0, 1.05, 0.9]} scale={eyeO * 0.55}>
          <mesh>
            <sphereGeometry args={[0.32, 32, 32]} />
            <meshPhysicalMaterial color="#F4F6F8" roughness={0.2} clearcoat={1} />
          </mesh>
          <mesh position={[Math.sin(t * 2.2) * 0.07, -0.05, 0.27]}>
            <sphereGeometry args={[0.13, 24, 24]} />
            <meshStandardMaterial color="#111" />
          </mesh>
          <mesh position={[Math.sin(t * 2.2) * 0.07 + 0.04, -0.01, 0.38]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color="#fff" />
          </mesh>
          <mesh position={[0, -0.9, -0.1]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[1.2, 1.5, 32, 1, true]} />
            <meshBasicMaterial color={RED} transparent opacity={0.1 + 0.05 * Math.sin(t * 6)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* sandbox con la IA encerrada */}
      {boxShow && (
        <group scale={boxIn}>
          <Glass pos={BOX} size={[1.5, 1.5, 1.2]} o={1} />
          <Box size={[1.5, 0.08, 1.2]} pos={[BOX[0], BOX[1] - 0.78, BOX[2]]} col="#1E2A22" r={0.03} />
          <Cursor pos={[BOX[0] - 0.15 + Math.sin(t * 2.4) * 0.18, BOX[1] + 0.35 + Math.sin(t * 3.1) * 0.12, BOX[2]]} col={NVL} s={0.6} rotY={Math.sin(t) * 0.4} />
          <Sprite map={tx.glow} pos={[BOX[0], BOX[1], BOX[2] + 0.1]} scale={[2.6, 2.6]} o={0.22} color={NV} />
        </group>
      )}
      {boxShow && cableK > 0 && vmShow && (
        <group>
          {Array.from({ length: 24 }).map((_, i) => {
            const k = i / 23;
            if (k > cableK) return null;
            const p = lv(cableFrom, cableTo, k);
            return (
              <mesh key={i} position={[p[0], p[1] - Math.sin(k * Math.PI) * 0.25, p[2]]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#2A343C" />
              </mesh>
            );
          })}
          {[0, 1, 2].map((i) => {
            const k = ((t * 0.9 + i / 3) % 1) * cableK;
            const p = lv(cableFrom, cableTo, k);
            return (
              <mesh key={`p${i}`} position={[p[0], p[1] - Math.sin(k * Math.PI) * 0.25, p[2]]}>
                <sphereGeometry args={[0.08, 12, 12]} />
                <meshBasicMaterial color={NVL} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      )}
      {lapCheck > 0.01 && (
        <group position={[LAPTOP_SIDE[0] - 0.55, LAPTOP_SIDE[1] + 0.1, LAPTOP_SIDE[2] + 0.4]} scale={lapCheck * 0.25}>
          <mesh>
            <circleGeometry args={[0.5, 32]} />
            <meshBasicMaterial color={NV} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* llave + router */}
      {ph === "G" && keyT >= 0 && <KeyMesh pos={keyPos()} rot={[0.3, t * 2, keyT < 0.45 ? -0.4 : t * 3]} s={0.9} />}
      {ph === "G" && routerIn > 0.01 && (
        <group scale={routerIn}>
          <RouterBox pos={[0.95, -0.85, 0.6]} led={0.5 + 0.5 * Math.sin(t * 7)} />
        </group>
      )}
      {ph === "G" && bounceFlash > 0 && <Sprite map={tx.glow} pos={[BOX[0] + 0.8, 0.4, 0.5]} scale={[1.6, 1.6]} o={bounceFlash * 0.8} color={AMBER} />}
    </>
  );
};

// =====================================================================================
// capa 2D: etiquetas finas, tarjetas, cifras
// =====================================================================================
const Label: React.FC<{ p: V3; text: string; o: number; side?: 1 | -1; col?: string; dy?: number }> = ({ p, text, o, side = 1, col = "#fff", dy = -70 }) => {
  const { t } = useT();
  if (o <= 0.01) return null;
  const [x, y] = proj(t, p);
  const len = 120 * o;
  const ex = x + side * len;
  const ey = y + dy * o;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
        <circle cx={x} cy={y} r={7} fill="#fff" stroke={col} strokeWidth={3} />
        <polyline points={`${x},${y} ${x + side * 30},${ey} ${ex},${ey}`} fill="none" stroke="#fff" strokeWidth={2.5} />
      </svg>
      <Abs style={{ left: side > 0 ? ex + 10 : undefined, right: side < 0 ? 1080 - ex + 10 : undefined, top: ey - 22, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: 1.5, whiteSpace: "nowrap", opacity: o, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
        <span style={{ borderBottom: `3px solid ${col}` }}>{text}</span>
      </Abs>
    </>
  );
};

const card: React.CSSProperties = {
  background: "rgba(11,22,30,0.92)",
  border: "2px solid rgba(255,255,255,0.14)",
  borderRadius: 26,
  boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
  fontFamily: SANS,
  color: "#fff",
};

const Overlay: React.FC = () => {
  const { t } = useT();
  const ph = phase(t);

  // A: rótulos del gancho
  const a1 = ph === "A" ? back(t, 0.1, 0.4) : 0;
  // B: chapas OpenAI / NVIDIA
  const bO = ph === "B" ? back(t, PH.B[0] + 0.05, 0.4) : 0;
  const bN = ph === "B" ? back(t, T.otro - 0.1, 0.4) : 0;
  // C: Skydive
  const cS = ph === "C" ? back(t, T.skydive - 0.05, 0.4) : 0;
  const cG = ph === "C" ? back(t, T.chatgpt - 0.05, 0.4) : 0;
  const live = ph === "C" ? back(t, T.directo - 0.05, 0.35) : ph === "D" ? 1 - io(t, PH.D[1] - 0.3, 0.3) : 0;
  const voice = ph === "C" && t > T.escribe - 0.2 ? out(t, T.escribe - 0.2, 0.3) : 0;
  // D: correo y banco salen de la pantalla
  const dM = ph === "D" ? back(t, T.correo - 0.08, 0.45) : 0;
  const dB = ph === "D" ? back(t, T.banco - 0.08, 0.45) : 0;
  // E: NOCA
  const eN = ph === "E" ? back(t, T.noca1 - 0.08, 0.45) : 0;
  const eK = ph === "E" ? back(t, T.kit - 0.05, 0.4) : 0;
  const eI = ph === "E" ? back(t, T.investigadores - 0.05, 0.4) : 0;
  // F
  const fS = ph === "F" ? back(t, T.sandbox - 0.05, 0.4) : 0;
  const fO = ph === "F" ? back(t, T.otra - 0.05, 0.4) : 0;
  const fT = ph === "F" ? back(t, T.tuya - 0.05, 0.4) : 0;
  // G
  const gR = ph === "G" ? back(t, T.claves + 0.5, 0.4) : 0;
  const gN = ph === "G" ? back(t, T.nunca - 0.05, 0.35) : 0;
  // H: tarjeta de permiso
  const hC = ph === "H" ? back(t, T.quiere - 0.05, 0.45) : 0;
  const hPress = ph === "H" ? out(t, T.permiso + 0.25, 0.25) : 0;
  const hOk = ph === "H" ? back(t, T.permiso + 0.45, 0.35) : 0;
  // I: 9 de 10
  const iC = ph === "I" ? back(t, T.funciona - 0.05, 0.45) : 0;
  const pct = ph === "I" ? 90.8 * io(t, T.nueve - 0.2, 1.1) : 0;
  const ticks = ph === "I" ? Math.floor(io(t, T.nueve - 0.1, 1.0) * 9.999) : 0;
  // J
  const jB = ph === "J" ? back(t, T.borras - 0.1, 0.35) : 0;
  const jPress = ph === "J" ? 1 - Math.abs(t - (T.borras + 0.15)) / 0.12 : 0;
  const jNew = ph === "J" ? back(t, T.listo, 0.35) : 0;
  // K
  const kC = ph === "K" ? back(t, T.comenta - 0.05, 0.45) : 0;
  const kL = ph === "K" ? back(t, T.enlace - 0.05, 0.4) : 0;

  return (
    <>
      {/* A */}
      <Label p={[0.6, 0.55, 0.6]} text="IA" o={a1} col={OAI} side={1} dy={-60} />
      <Label p={[-0.9, -0.95, 0.9]} text="TU ORDENADOR" o={ph === "A" ? back(t, T.ordenador1 - 0.05, 0.4) : 0} col={OAI} side={-1} dy={70} />

      {/* B */}
      {bO > 0.01 && (
        <Abs style={{ left: 90, top: 1150, ...card, padding: "12px 26px", fontSize: 40, fontWeight: 900, opacity: bO, transform: `scale(${0.7 + 0.3 * bO})` }}>OpenAI</Abs>
      )}
      {bN > 0.01 && (
        <Abs style={{ right: 90, top: 1150, ...card, border: `3px solid ${NV}`, padding: "12px 26px", fontSize: 40, fontWeight: 900, color: NVL, opacity: bN, transform: `scale(${0.7 + 0.3 * bN})` }}>NVIDIA</Abs>
      )}

      {/* C */}
      {cS > 0.01 && (
        <Abs style={{ left: 70, top: 470, ...card, padding: "16px 28px", opacity: cS, transform: `translateY(${(1 - cS) * -30}px)` }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)" }}>OpenAI</div>
          <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: -1 }}>Skydive</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4, opacity: cG, color: "#B9F3E4" }}>dentro de ChatGPT</div>
        </Abs>
      )}
      {live > 0.01 && (
        <Abs style={{ right: 70, top: 500, background: RED, borderRadius: 14, padding: "10px 22px", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", opacity: live, transform: `scale(${0.7 + 0.3 * live})`, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: "#fff", opacity: 0.5 + 0.5 * Math.sin(t * 8) }} /> EN DIRECTO
        </Abs>
      )}
      {voice > 0.01 && (
        <Abs style={{ left: 90, top: 1130, ...card, padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, opacity: voice }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} style={{ width: 9, height: 16 + Math.abs(Math.sin(t * 11 + i * 0.9)) * 44, borderRadius: 5, background: "#B9F3E4" }} />
          ))}
          <span style={{ fontSize: 28, fontWeight: 800, marginLeft: 10 }}>le hablas</span>
        </Abs>
      )}

      {/* D */}
      {dM > 0.01 && (
        <Abs style={{ left: 60, top: 520, width: 440, ...card, border: `3px solid ${RED}`, padding: 22, opacity: Math.min(1, dM), transform: `translate(${(1 - dM) * 200}px, ${(1 - dM) * 200}px) rotate(-3deg) scale(${0.6 + 0.4 * dM})` }}>
          <div style={{ fontSize: 34, fontWeight: 900 }}>Tu correo</div>
          {["Reunión del lunes", "Tu factura de diciembre", "Código de acceso"].map((x, i) => (
            <div key={i} style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "rgba(255,255,255,0.75)", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 8, filter: i === 2 ? "blur(0px)" : "none" }}>
              {x}
            </div>
          ))}
        </Abs>
      )}
      {dB > 0.01 && (
        <Abs style={{ right: 60, top: 620, width: 420, ...card, border: `3px solid ${RED}`, padding: 22, opacity: Math.min(1, dB), transform: `translate(${(1 - dB) * -200}px, ${(1 - dB) * 160}px) rotate(3deg) scale(${0.6 + 0.4 * dB})` }}>
          <div style={{ fontSize: 34, fontWeight: 900 }}>Tu banco</div>
          <div style={{ marginTop: 10, fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.6)" }}>Saldo disponible</div>
          <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: -1, filter: "blur(9px)" }}>12.480,35 €</div>
        </Abs>
      )}

      {/* E */}
      {eN > 0.01 && (
        <Abs style={{ left: 0, top: 470, width: 1080, textAlign: "center", opacity: Math.min(1, eN), transform: `scale(${0.6 + 0.4 * eN})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, letterSpacing: 6, color: NVL, lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>NOCA</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "rgba(255,255,255,0.8)", marginTop: 8 }}>NVIDIA Open Computer Agent</div>
        </Abs>
      )}
      {eK > 0.01 && (
        <Abs style={{ left: 80, top: 1130, ...card, border: `2px solid ${NV}`, padding: "12px 24px", fontSize: 34, fontWeight: 900, opacity: eK, transform: `scale(${0.7 + 0.3 * eK})` }}>Código abierto</Abs>
      )}
      {eI > 0.01 && (
        <Abs style={{ right: 80, top: 1130, ...card, padding: "12px 24px", fontSize: 34, fontWeight: 900, opacity: eI, transform: `scale(${0.7 + 0.3 * eI})` }}>Para investigadores</Abs>
      )}

      {/* F */}
      <Label p={[BOX[0] - 0.5, BOX[1] - 0.6, BOX[2] + 0.6]} text="SANDBOX" o={fS} col={NV} side={1} dy={150} />
      <Label p={[1.2, 0.9, 0]} text="OTRA MÁQUINA" o={fO} col={NV} side={-1} dy={-90} />
      <Label p={[LAPTOP_SIDE[0] + 0.45, LAPTOP_SIDE[1] - 0.1, LAPTOP_SIDE[2]]} text="LA TUYA, A SALVO" o={fT} col={NV} side={1} dy={40} />

      {/* G */}
      {gN > 0.01 && (
        <Abs style={{ left: 0, top: 440, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", opacity: gN, transform: `scale(${0.8 + 0.2 * gN})` }}>
          Tus claves, <span style={{ color: AMBER }}>fuera</span>
        </Abs>
      )}
      <Label p={[0.95, -0.6, 0.6]} text="ROUTER" o={gR} col={AMBER} side={-1} dy={120} />

      {/* H */}
      {hC > 0.01 && (
        <Abs style={{ left: 170, top: 930, width: 740, ...card, padding: "28px 34px", opacity: Math.min(1, hC), transform: `scale(${0.7 + 0.3 * hC})` }}>
          <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 800, color: NVL, letterSpacing: 1 }}>NOCA · APROBACIÓN</div>
          <div style={{ fontSize: 44, fontWeight: 900, marginTop: 10, lineHeight: 1.1 }}>¿Dejas que haga este cambio?</div>
          <div style={{ display: "flex", gap: 20, marginTop: 24 }}>
            <div style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 16, background: "rgba(255,255,255,0.1)", fontSize: 34, fontWeight: 900 }}>No</div>
            <div style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 16, background: hOk > 0.5 ? NVL : NV, color: "#0B1E12", fontSize: 34, fontWeight: 900, transform: `scale(${1 - hPress * 0.08 + hOk * 0.06})` }}>{hOk > 0.5 ? "Aprobado" : "Sí"}</div>
          </div>
        </Abs>
      )}
      {hC > 0.01 && hPress > 0 && hPress < 1 && (
        <Abs style={{ left: 700, top: 1170 - hPress * 30, width: 40, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.85)", boxShadow: "0 0 30px rgba(255,255,255,0.8)" }} />
      )}

      {/* I */}
      {iC > 0.01 && (
        <Abs style={{ left: 0, top: 470, width: 1080, textAlign: "center", opacity: Math.min(1, iC) }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 190, color: "#fff", letterSpacing: -6, lineHeight: 1 }}>
            {pct.toFixed(1).replace(".", ",")}
            <span style={{ fontSize: 110, color: NVL }}> %</span>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 26 }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{ width: 62, height: 62, borderRadius: 14, background: i < ticks ? NV : "rgba(255,255,255,0.12)", border: "2px solid rgba(255,255,255,0.2)", transform: `scale(${i === ticks - 1 ? 1.12 : 1})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900, color: "#0B1E12" }}>
                {i < ticks ? "✓" : ""}
              </div>
            ))}
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.7)", marginTop: 22 }}>OSWorld · 360 tareas reales · según NVIDIA</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 60 }}>
            {["Reservar un tren", "Rehacer una pieza 3D", "Arreglar una placa"].map((x, i) => {
              const o = back(t, T.tareas + i * 0.18, 0.35);
              return (
                <div key={i} style={{ ...card, padding: "12px 20px", fontSize: 27, fontWeight: 800, opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>
                  {x}
                </div>
              );
            })}
          </div>
        </Abs>
      )}

      {/* J */}
      {jB > 0.01 && (
        <Abs style={{ left: 330, top: 1140, width: 420, textAlign: "center", padding: "16px 0", borderRadius: 18, background: RED, fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#fff", opacity: jB * (1 - jNew), transform: `scale(${(0.7 + 0.3 * jB) * (1 - clamp01(jPress) * 0.1)})` }}>
          Borrar máquina
        </Abs>
      )}
      {jNew > 0.01 && (
        <Abs style={{ left: 330, top: 1140, width: 420, textAlign: "center", padding: "16px 0", borderRadius: 18, background: NV, fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#0B1E12", opacity: jNew, transform: `scale(${0.7 + 0.3 * jNew})` }}>
          Máquina nueva
        </Abs>
      )}

      {/* K */}
      {kC > 0.01 && (
        <Abs style={{ left: 0, top: 420, width: 1080, textAlign: "center", opacity: Math.min(1, kC), transform: `scale(${0.7 + 0.3 * kC})`, fontFamily: SANS }}>
          <div style={{ fontSize: 84, fontWeight: 900, color: "#fff" }}>Comenta</div>
          <div style={{ display: "inline-block", marginTop: 8, background: NV, color: "#0B1E12", borderRadius: 26, padding: "4px 54px 12px", fontSize: 140, fontWeight: 900, letterSpacing: 6, transform: "rotate(-2deg)" }}>NOCA</div>
        </Abs>
      )}
      {kL > 0.01 && (
        <Abs style={{ left: 190, top: 1150, width: 700, ...card, padding: "16px 24px", textAlign: "center", fontFamily: MONO, fontSize: 32, fontWeight: 800, opacity: kL, transform: `translateY(${(1 - kL) * 30}px)` }}>
          github.com/NVIDIA/NOCA
        </Abs>
      )}
    </>
  );
};

// =====================================================================================
// mascota, subtítulos, fondo
// =====================================================================================
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.nvidia1, g: "point" },
  { at: T.lo1, g: "explain" },
  { at: T.pero, g: "shrug" },
  { at: T.nvidia2, g: "cheer" },
  { at: T.vive, g: "explain" },
  { at: T.claves, g: "point" },
  { at: T.quiere, g: "explain" },
  { at: T.funciona, g: "shrug" },
  { at: T.nueve, g: "cheer" },
  { at: T.lia, g: "explain" },
  { at: T.comenta, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => {
  const w = WORDS.find((x) => t >= x.start && t < x.end);
  return w ? 0.35 + 0.35 * Math.abs(Math.sin(t * 17)) : 0;
};
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t, frame } = useT();
  const s = 0.6;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : back(t, MASCOT_IN, 0.5);
  const hops = [T.nvidia2, T.nueve, T.comenta];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  }, [frame]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = 1985 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const chunks = (() => {
  const outc: Wd[][] = [];
  let cur: Wd[] = [];
  WORDS.forEach((w, i) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 22 || cur[0].line !== w.line)) {
      outc.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w) && i < WORDS.length - 1) {
      outc.push(cur);
      cur = [];
    }
  });
  if (cur.length) outc.push(cur);
  return outc;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <span style={{ position: "absolute", [x]: -7, [y]: -7, width: 12, height: 12, background: "#fff", border: `2.5px solid ${col}` } as React.CSSProperties} />
);
const keyOf = (w: string) => KEY[norm(w.replace(/[¿?¡!,.:;]+/g, ""))];
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 10, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = keyOf(w.w);
        const txt = w.w.replace(/[,:;"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 56,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}33` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="top" col={key} />
                <Corner x="left" y="bottom" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

const Backdrop: React.FC = () => {
  const { t } = useT();
  const a = Math.sin(t * 0.25) * 60;
  const ph = phase(t);
  const warm = ph === "D" ? 1 : 0;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 45% at ${30 + a / 6}% 36%, ${warm ? "rgba(255,77,94,0.18)" : "rgba(56,189,248,0.20)"} 0%, rgba(0,0,0,0) 70%),
          radial-gradient(ellipse 70% 40% at ${72 - a / 8}% 62%, rgba(118,185,0,0.16) 0%, rgba(0,0,0,0) 70%),
          linear-gradient(180deg, #0A1A24 0%, #0D2230 50%, #081620 100%)`,
      }}
    />
  );
};
const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(2,8,14,0.65) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

export const NocaReel: React.FC<{ mix?: boolean }> = ({ mix = true }) => {
  const { t } = useT();
  const fonts = useFonts();
  const fade = clamp01((t - (DURATION - 0.45)) / 0.45);
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      <Backdrop />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 7], fov: FOV }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,12,18,0.75) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(4,12,18,0.6) 100%)", pointerEvents: "none" }} />
      {fonts ? <Overlay /> : null}
      <Presenter />
      <Captions />
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} /> : null}
      {PLACEHOLDER ? null : mix ? <Audio src={staticFile("mix/noca.wav")} /> : <Audio src={staticFile("voice/noca.wav")} />}
    </AbsoluteFill>
  );
};

// ---------- portada 1080x1920 (sin cara): la IA encerrada en la urna verde ----------
const ThumbWorld: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0.8, 1.6, 8.6);
  camera.lookAt(0, 1.1, 0);
  const glow = useMemo(() => glowTex(), []);
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.7} />
      <pointLight position={[0, 1, 2.5]} intensity={14} distance={7} color={NV} />
      <Sprite map={glow} pos={[0, 0, -2]} scale={[8, 8]} o={0.35} color={NV} />
      <group rotation={[0, -0.35, 0]}>
        <Glass pos={[0, 0, 0]} size={[2.6, 2.6, 2.2]} o={1} />
        <Box size={[2.6, 0.12, 2.2]} pos={[0, -1.36, 0]} col="#1E2A22" r={0.04} />
        <Cursor pos={[-0.35, 0.65, 0.2]} col={NVL} s={1.6} rotY={-0.3} />
        <Sprite map={glow} pos={[0, 0, 0.3]} scale={[3.6, 3.6]} o={0.35} color={NV} />
      </group>
    </>
  );
};
export const NocaThumb: React.FC = () => {
  const fonts = useFonts();
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 62%, rgba(118,185,0,0.28) 0%, rgba(0,0,0,0) 70%), linear-gradient(180deg, #0A1A24 0%, #0D2230 50%, #081620 100%)" }} />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 7], fov: FOV }} style={{ position: "absolute", left: 0, top: 0 }}>
          <ThumbWorld />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <Abs style={{ left: 60, right: 60, top: 300, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 132, lineHeight: 0.98, letterSpacing: -4, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
        NVIDIA <span style={{ color: NVL }}>ENCIERRA</span>
        <br />A LA IA
      </Abs>
    </AbsoluteFill>
  );
};
