// Reel "Protocolos que vas a elegir como ingeniero de software" (2026-12-22).
// Voz IA emocionada (Emilio, eleven_v4 con etiquetas de tono, receta del reel de Graphify).
// Estilo speedy 3D: un objeto grande por escena, cámara que no para, subtítulos arriba con caja, mascota abajo.
// Escenas: videollamada pixelada (gancho) → fila de protocolos → HTTP (cliente/servidor, cookie y token) →
// chat: polling que ahoga al servidor → túnel WebSocket → gRPC entre servicios (binario vs JSON) →
// MQTT (sensores → broker → suscriptores, cabecera de 2 bytes) → UDP: paquetes que se pierden y la cara
// pixelada que sigue frente a la congelada → CTA. Todo anclado a src/protocolos.timing.json.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, SANS, clamp01, ease, norm, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { GLB } from "../fijo/glb";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import timing from "../protocolos.timing.json";

type Wd = { w: string; line: number; start: number; end: number };
const WORDS = timing.words as Wd[];
export const DURATION = Math.ceil((WORDS[WORDS.length - 1].end + 1.0) * 30) / 30;

const at = (w: string, n = 1) => {
  const p = norm(w);
  let k = 0;
  for (const x of WORDS) if (norm(x.w) === p && ++k === n) return x.start;
  throw new Error(`palabra no encontrada: ${w} #${n}`);
};

const T = {
  pixele: at("pixele"),
  congelarse: at("congelarse"),
  fallo: at("fallo"),
  alguien: at("alguien"),
  protocolo: at("protocolo"),
  ingeniero: at("ingeniero"),
  elegiras: at("elegiras"),
  primero: at("primero"),
  http: at("http"),
  pides: at("pides"),
  responde: at("responde"),
  pero: at("pero"),
  quien: at("quien"),
  cookies: at("cookies"),
  tokens: at("tokens"),
  chat: at("chat"),
  pregunta: at("pregunta"),
  segundo: at("segundo"),
  ahoga: at("ahoga"),
  pues: at("pues"),
  websocket: at("websocket"),
  abierta: at("abierta"),
  mensaje: at("mensaje"),
  solo: at("solo"),
  entre: at("entre"),
  backend: at("backend"),
  grpc: at("grpc"),
  binarios: at("binarios"),
  pequenos: at("pequenos"),
  json: at("json"),
  sensores: at("sensores"),
  bateria: at("bateria"),
  cobertura: at("cobertura"),
  mqtt: at("mqtt"),
  cabecera: at("cabecera"),
  dos: at("dos"),
  broker: at("broker"),
  reparte: at("reparte"),
  vid2: at("videollamada", 2),
  udp: at("udp"),
  reenvia: at("reenvia"),
  pierde: at("pierde"),
  mejor: at("mejor"),
  pixelado: at("pixelado"),
  congelada: at("congelada"),
  manda: at("mandaselo"),
  programar: at("programar"),
};
export const TIMES = T;

// ---------- paleta: azul petróleo con un color por protocolo ----------
const C_HTTP = "#38BDF8";
const C_WS = "#A78BFA";
const C_GRPC = "#4ADE80";
const C_MQTT = "#FBBF24";
const C_UDP = "#FB7185";
const RED = "#FF4D5E";
const GREEN = "#3DDC84";
const INK = "#0B1E29";
const PROTOS = [
  { name: "HTTP", col: C_HTTP },
  { name: "WebSocket", col: C_WS },
  { name: "gRPC", col: C_GRPC },
  { name: "MQTT", col: C_MQTT },
  { name: "UDP", col: C_UDP },
];
const KEY: Record<string, string> = {
  pixele: C_UDP,
  protocolo: "#FFFFFF",
  http: C_HTTP,
  cookies: C_MQTT,
  tokens: C_MQTT,
  ahoga: RED,
  websocket: C_WS,
  abierta: C_WS,
  grpc: C_GRPC,
  binarios: C_GRPC,
  json: "#FFFFFF",
  mqtt: C_MQTT,
  bytes: C_MQTT,
  broker: C_MQTT,
  udp: C_UDP,
  pixelado: GREEN,
  congelada: RED,
  mandaselo: C_WS,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const out = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(0.8)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.3) => Math.min(out(t, a, fi), 1 - io(t, b - fo, fo));
const winS = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(out(t, a, fi), 1 - io(t, b - fo, fo));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type V3 = [number, number, number];

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes protocolos"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("900 40px Inter"), document.fonts.load("800 30px 'JetBrains Mono'")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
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
const labelTex = (txt: string, col: string, bg = "rgba(0,0,0,0)", size = 120, w = 1024, h = 256, font = "Inter", weight = 900) =>
  canvasTex(w, h, (c) => {
    if (bg !== "rgba(0,0,0,0)") {
      c.fillStyle = bg;
      rr(c, 0, 0, w, h, h * 0.28);
      c.fill();
    }
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = `${weight} ${size}px ${font}`;
    c.fillStyle = col;
    c.fillText(txt, w / 2, h / 2 + 6);
  });
const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// cara de la videollamada: se dibuja a baja resolución y se amplía sin suavizado (píxeles de verdad)
const drawFace = (c: CanvasRenderingContext2D, W: number, H: number, t: number, frozen: boolean) => {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, frozen ? "#3A4652" : "#2B6CB0");
  g.addColorStop(1, frozen ? "#232B33" : "#1A365D");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // estantería del fondo
  c.fillStyle = frozen ? "#4A5560" : "#F6AD55";
  c.fillRect(W * 0.06, H * 0.2, W * 0.08, H * 0.32);
  c.fillStyle = frozen ? "#566270" : "#68D391";
  c.fillRect(W * 0.15, H * 0.26, W * 0.07, H * 0.26);
  c.fillStyle = frozen ? "#4A5560" : "#FC8181";
  c.fillRect(W * 0.8, H * 0.22, W * 0.12, H * 0.3);
  const bob = frozen ? 0 : Math.sin(t * 3.1) * H * 0.02;
  const tilt = frozen ? 0.12 : Math.sin(t * 1.7) * 0.06;
  const cx = W / 2;
  const cy = H * 0.5 + bob;
  c.save();
  c.translate(cx, cy);
  c.rotate(tilt);
  // hombros
  c.fillStyle = frozen ? "#5B6670" : "#E53E3E";
  c.beginPath();
  c.ellipse(0, H * 0.48, W * 0.3, H * 0.26, 0, 0, Math.PI * 2);
  c.fill();
  // cabeza
  c.fillStyle = frozen ? "#9AA5AE" : "#F2C29B";
  c.beginPath();
  c.ellipse(0, 0, W * 0.13, H * 0.22, 0, 0, Math.PI * 2);
  c.fill();
  // pelo
  c.fillStyle = frozen ? "#3D464E" : "#2D1B12";
  c.beginPath();
  c.ellipse(0, -H * 0.13, W * 0.14, H * 0.12, 0, Math.PI, Math.PI * 2);
  c.fill();
  // ojos
  const blink = !frozen && Math.floor(t * 10) % 31 === 0;
  c.fillStyle = "#1A202C";
  if (frozen) {
    c.fillRect(-W * 0.06, -H * 0.02, W * 0.035, H * 0.012);
    c.fillRect(W * 0.03, -H * 0.04, W * 0.035, H * 0.04);
  } else {
    c.fillRect(-W * 0.06, -H * 0.03, W * 0.03, blink ? H * 0.008 : H * 0.04);
    c.fillRect(W * 0.03, -H * 0.03, W * 0.03, blink ? H * 0.008 : H * 0.04);
  }
  // boca: habla
  const m = frozen ? 0.5 : 0.25 + 0.75 * Math.abs(Math.sin(t * 9));
  c.fillStyle = "#7B2E2E";
  c.beginPath();
  c.ellipse(0, H * 0.1, W * 0.04, H * 0.035 * m + H * 0.006, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
};

// pantalla de videollamada que se redibuja cada fotograma
const useCallScreen = (t: number, px: number, frozen: number, label: string) => {
  const big = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 640;
    return c;
  }, []);
  const small = useMemo(() => document.createElement("canvas"), []);
  const tex = useMemo(() => {
    const tx = new THREE.CanvasTexture(big);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, [big]);
  const c = big.getContext("2d")!;
  const isFrozen = frozen > 0.5;
  // pixelado: dibuja la cara a pocos píxeles y la amplía
  const res = Math.max(10, Math.round(lerp(240, 16, clamp01(px))));
  small.width = res;
  small.height = Math.round((res * 2) / 3);
  const sc = small.getContext("2d")!;
  drawFace(sc, small.width, small.height, isFrozen ? 2.3 : t, isFrozen);
  c.imageSmoothingEnabled = res > 200;
  c.drawImage(small, 0, 0, 960, 640);
  if (isFrozen) {
    c.fillStyle = "rgba(10,14,20,0.45)";
    c.fillRect(0, 0, 960, 640);
    c.strokeStyle = "rgba(255,255,255,0.9)";
    c.lineWidth = 14;
    c.lineCap = "round";
    c.beginPath();
    const a = t * 5;
    c.arc(480, 300, 60, a, a + Math.PI * 1.4);
    c.stroke();
  }
  // barra de la llamada
  c.fillStyle = "rgba(8,12,18,0.72)";
  rr(c, 300, 548, 360, 72, 36);
  c.fill();
  c.fillStyle = RED;
  rr(c, 440, 558, 80, 52, 26);
  c.fill();
  c.fillStyle = "#E2E8F0";
  c.beginPath();
  c.arc(360, 584, 16, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(600, 584, 16, 0, Math.PI * 2);
  c.fill();
  // etiqueta (nombre del estado)
  if (label) {
    c.font = "800 38px Inter";
    c.fillStyle = "rgba(8,12,18,0.72)";
    const w = c.measureText(label).width + 40;
    rr(c, 24, 24, w, 60, 18);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.textBaseline = "middle";
    c.fillText(label, 44, 56);
  }
  tex.needsUpdate = true;
  return tex;
};

// =====================================================================================
// piezas 3D
// =====================================================================================
const Sprite: React.FC<{ map: THREE.Texture; pos: V3; scale: [number, number]; o: number; add?: boolean; color?: string }> = ({ map, pos, scale, o, add, color }) =>
  o <= 0.005 ? null : (
    <sprite position={pos} scale={[scale[0], scale[1], 1]}>
      <spriteMaterial map={map} transparent opacity={o} depthWrite={false} color={color ?? "#ffffff"} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </sprite>
  );

const Box: React.FC<{ size: V3; pos?: V3; rot?: V3; col: string; o?: number; r?: number; emissive?: string; ei?: number; rough?: number }> = ({ size, pos = [0, 0, 0], rot = [0, 0, 0], col, o = 1, r = 0.06, emissive, ei = 0, rough = 0.55 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 4, Math.min(r, size[0] / 2.2, size[1] / 2.2, size[2] / 2.2)), [size[0], size[1], size[2], r]); // eslint-disable-line react-hooks/exhaustive-deps
  if (o <= 0.01) return null;
  return (
    <mesh geometry={geo} position={pos} rotation={rot}>
      <meshStandardMaterial color={col} roughness={rough} metalness={0.05} transparent={o < 1} opacity={o} emissive={emissive ?? "#000000"} emissiveIntensity={ei} />
    </mesh>
  );
};

// cara plana con textura (etiquetas, pantallas)
const Face: React.FC<{ tex: THREE.Texture; w: number; h: number; pos: V3; rot?: V3; o?: number }> = ({ tex, w, h, pos, rot = [0, 0, 0], o = 1 }) =>
  o <= 0.01 ? null : (
    <mesh position={pos} rotation={rot}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} />
    </mesh>
  );

// chip de protocolo: pastilla gruesa de color con el nombre
const Chip: React.FC<{ i: number; pos: V3; s: number; rot?: V3; o?: number; glow?: number }> = ({ i, pos, s, rot = [0, 0, 0], o = 1, glow = 0 }) => {
  const tex = useMemo(() => labelTex(PROTOS[i].name, INK, "rgba(0,0,0,0)", PROTOS[i].name.length > 5 ? 150 : 190), [i]);
  if (s <= 0.01 || o <= 0.01) return null;
  return (
    <group position={pos} scale={s} rotation={rot}>
      <Box size={[1.6, 0.5, 0.22]} col={PROTOS[i].col} r={0.1} o={o} emissive={PROTOS[i].col} ei={0.12 + glow * 0.5} rough={0.4} />
      <Face tex={tex} w={1.5} h={0.375} pos={[0, 0, 0.115]} o={o} />
    </group>
  );
};

// portátil (cliente)
const Laptop: React.FC<{ pos: V3; s: number; screen?: string; screenTex?: THREE.Texture | null }> = ({ pos, s, screen = "#0F2A3A", screenTex }) =>
  s <= 0.01 ? null : (
    <group position={pos} scale={s} rotation={[0.12, 0.35, 0]}>
      <Box size={[1.3, 0.07, 0.9]} pos={[0, -0.42, 0.2]} col="#CBD5E1" r={0.03} />
      <group position={[0, -0.4, -0.22]} rotation={[-0.25, 0, 0]}>
        <Box size={[1.3, 0.86, 0.05]} pos={[0, 0.43, 0]} col="#CBD5E1" r={0.03} />
        <Box size={[1.18, 0.74, 0.01]} pos={[0, 0.43, 0.027]} col={screen} r={0.01} emissive={screen} ei={0.4} />
        {screenTex ? <Face tex={screenTex} w={1.14} h={0.7} pos={[0, 0.43, 0.035]} /> : null}
      </group>
    </group>
  );

// servidor (torre con luces)
const Server: React.FC<{ pos: V3; s: number; led: string; shake?: number; heat?: number }> = ({ pos, s, led, shake = 0, heat = 0 }) => {
  const { t } = useT();
  if (s <= 0.01) return null;
  const dx = shake * Math.sin(t * 60) * 0.05;
  return (
    <group position={[pos[0] + dx, pos[1], pos[2]]} scale={s} rotation={[0.05, -0.35, 0]}>
      <Box size={[0.85, 1.6, 0.85]} col={heat > 0.5 ? "#4A1D24" : "#1E293B"} r={0.07} emissive={RED} ei={heat * 0.35} />
      {[0, 1, 2, 3].map((k) => (
        <group key={k} position={[0, 0.52 - k * 0.34, 0.43]}>
          <Box size={[0.7, 0.22, 0.02]} col="#334155" r={0.02} />
          <Box size={[0.08, 0.08, 0.03]} pos={[-0.24, 0, 0.015]} col={led} emissive={led} ei={1.2 + Math.sin(t * 7 + k) * 0.6} r={0.03} />
          <Box size={[0.08, 0.08, 0.03]} pos={[-0.1, 0, 0.015]} col={led} emissive={led} ei={0.8 + Math.sin(t * 9 + k * 2) * 0.6} r={0.03} />
        </group>
      ))}
    </group>
  );
};

// paquete: cubito redondeado con etiqueta encima
const Packet: React.FC<{ pos: V3; col: string; tex?: THREE.Texture; s?: number; o?: number; w?: number }> = ({ pos, col, tex, s = 1, o = 1, w = 0.7 }) =>
  s <= 0.01 || o <= 0.01 ? null : (
    <group position={pos} scale={s}>
      <Box size={[w, 0.34, 0.2]} col={col} r={0.08} emissive={col} ei={0.35} o={o} rough={0.35} />
      {tex ? <Face tex={tex} w={w * 0.92} h={w * 0.23} pos={[0, 0, 0.105]} o={o} /> : null}
    </group>
  );

// cookie y token
const Cookie: React.FC<{ pos: V3; s: number }> = ({ pos, s }) =>
  s <= 0.01 ? null : (
    <group position={pos} scale={s} rotation={[1.2, 0, 0.3]}>
      <mesh>
        <cylinderGeometry args={[0.3, 0.3, 0.09, 32]} />
        <meshStandardMaterial color="#D69E5E" roughness={0.8} />
      </mesh>
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} position={[Math.cos(k * 1.3) * 0.16, 0.05, Math.sin(k * 1.3) * 0.16]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#4A2A12" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );

// tubo entre dos puntos
const Tube: React.FC<{ a: V3; b: V3; r: number; col: string; o: number; ei?: number; k?: number }> = ({ a, b, r, col, o, ei = 0.6, k = 1 }) => {
  if (o <= 0.01 || k <= 0.01) return null;
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const Bk = A.clone().lerp(B, k);
  const mid = A.clone().add(Bk).multiplyScalar(0.5);
  const len = A.distanceTo(Bk);
  const dir = Bk.clone().sub(A).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 24, 1, true]} />
      <meshStandardMaterial color={col} emissive={col} emissiveIntensity={ei} transparent opacity={o} side={THREE.DoubleSide} roughness={0.3} depthWrite={false} />
    </mesh>
  );
};
const along = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.12, lerp(a[2], b[2], k)];

// avión de papel
const Plane: React.FC<{ pos: V3; rot: V3; s: number }> = ({ pos, rot, s }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v = new Float32Array([0, 0, 1, -0.7, 0, -0.6, 0, -0.08, -0.4, 0, 0, 1, 0, -0.08, -0.4, 0.7, 0, -0.6, 0, 0, 1, 0, -0.08, -0.4, 0, -0.3, -0.5]);
    g.setAttribute("position", new THREE.BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  if (s <= 0.01) return null;
  return (
    <mesh geometry={geo} position={pos} rotation={rot} scale={s}>
      <meshStandardMaterial color="#FFFFFF" side={THREE.DoubleSide} roughness={0.4} emissive={C_WS} emissiveIntensity={0.15} />
    </mesh>
  );
};

// =====================================================================================
// cámara
// =====================================================================================
type Shot = { at: number; pos: V3; look: V3; d?: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [0.0, 0.0, 10.4], look: [0, 0, 0] },
  { at: 0.05, pos: [0.3, 0.2, 9.4], look: [0, 0, 0], d: 3.0 },
  { at: T.alguien - 0.1, pos: [-0.3, 0.3, 11.6], look: [0, 0.1, 0], d: 0.8 },
  { at: T.elegiras, pos: [0.3, 0.2, 10.8], look: [0, 0.1, 0], d: 1.0 },
  { at: T.primero, pos: [0.0, 0.5, 11.8], look: [0, 0.1, 0], d: 0.9 },
  { at: T.pero, pos: [0.2, 0.4, 11.4], look: [0.1, 0.1, 0], d: 1.0 },
  { at: T.cookies, pos: [-0.2, 0.3, 11.2], look: [0, 0.1, 0], d: 0.8 },
  { at: T.chat, pos: [-0.5, 0.6, 12.0], look: [0, 0.1, 0], d: 0.9 },
  { at: T.ahoga, pos: [0.5, 0.3, 10.9], look: [0.4, 0.1, 0], d: 0.4 },
  { at: T.pues, pos: [0.0, 0.5, 11.6], look: [0, 0.1, 0], d: 0.8 },
  { at: T.mensaje, pos: [-0.4, 0.2, 10.9], look: [-0.3, 0.1, 0], d: 1.0 },
  { at: T.entre, pos: [0.4, 0.8, 11.8], look: [0, 0.1, 0], d: 0.9 },
  { at: T.binarios, pos: [-0.3, 0.4, 11.0], look: [0, 0.1, 0], d: 1.0 },
  { at: T.pequenos, pos: [0.0, 0.2, 10.4], look: [0, 0.1, 0], d: 0.8 },
  { at: T.sensores, pos: [-0.5, 0.5, 11.9], look: [0, 0.1, 0], d: 0.9 },
  { at: T.dos, pos: [-0.2, 0.2, 10.8], look: [-0.1, 0.1, 0], d: 0.6 },
  { at: T.broker, pos: [0.4, 0.5, 11.8], look: [0.2, 0.1, 0], d: 0.8 },
  { at: T.vid2, pos: [0.0, 0.2, 11.0], look: [0, 0.1, 0], d: 0.8 },
  { at: T.reenvia, pos: [0.2, 0.1, 10.6], look: [0, 0.0, 0], d: 1.2 },
  { at: T.mejor, pos: [0.0, 0.3, 11.6], look: [0, 0.1, 0], d: 0.7 },
  { at: T.manda, pos: [0.0, 0.4, 12.2], look: [0, 0.2, 0], d: 1.0 },
];
const CamRig: React.FC = () => {
  const { t } = useT();
  const { camera } = useThree();
  let p = SHOTS[0].pos;
  let l = SHOTS[0].look;
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const k = io(t, s.at, s.d ?? 1);
    if (k <= 0) break;
    p = p.map((v, j) => lerp(v, s.pos[j], k)) as V3;
    l = l.map((v, j) => lerp(v, s.look[j], k)) as V3;
  }
  camera.position.set(p[0] + Math.sin(t * 0.5) * 0.08, p[1] + 0.35 + Math.sin(t * 0.6) * 0.04, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  return null;
};

const Bokeh: React.FC<{ t: number }> = ({ t }) => {
  const glow = useMemo(glowTex, []);
  return (
    <>
      {[...Array(18)].map((_, i) => {
        const x = (rnd(i) - 0.5) * 14;
        const y = (rnd(i + 50) - 0.5) * 12 + Math.sin(t * 0.3 + i) * 0.3;
        const z = -6 - rnd(i + 90) * 6;
        const s = 0.8 + rnd(i + 20) * 2;
        return <Sprite key={i} map={glow} pos={[x + Math.sin(t * 0.2 + i) * 0.4, y, z]} scale={[s, s]} o={0.16 + 0.08 * Math.sin(t * 0.8 + i)} add color={PROTOS[i % 5].col} />;
      })}
    </>
  );
};

// =====================================================================================
// mundo
// =====================================================================================
const CLIENT: V3 = [-1.3, -0.3, 0];
const SERVER: V3 = [1.4, -0.15, -0.3];
const HEADER_Y = 1.55;

const Floor: React.FC = () => {
  const tex = useMemo(
    () =>
      canvasTex(1024, 1024, (c) => {
        c.fillStyle = "#1A1412";
        c.fillRect(0, 0, 1024, 1024);
        c.strokeStyle = "rgba(255,110,80,0.28)";
        c.lineWidth = 2;
        for (let i = 0; i <= 16; i++) {
          c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 1024); c.stroke();
          c.beginPath(); c.moveTo(0, i * 64); c.lineTo(1024, i * 64); c.stroke();
        }
      }),
    []
  );
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, -2]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial map={tex} roughness={0.95} />
    </mesh>
  );
};

const NAMES = ["laptop", "rack", "movil", "router", "sensor", "monitor"] as const;
let modelsP: Promise<THREE.Group[]> | null = null;
const useModels = (): Models | null => {
  const [m, setM] = useState<Models | null>(null);
  const [h] = useState(() => delayRender("modelos protocolos", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    modelsP =
      modelsP ??
      Promise.all(NAMES.map((n) => new Promise<THREE.Group>((res, rej) => new GLTFLoader().load(staticFile(`protocolos/glb/${n}.glb`), (g) => res(g.scene), undefined, rej))));
    modelsP
      .then((arr) => {
        const o = {} as Models;
        NAMES.forEach((n, i) => (o[n] = arr[i]));
        setM(o);
      })
      .catch((e) => {
        console.error("GLB", e);
        continueRender(h);
      });
  }, [h]);
  useEffect(() => {
    if (m) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
  }, [m, h]);
  return m;
};

type Models = Record<"laptop" | "rack" | "movil" | "router" | "sensor" | "monitor", THREE.Group | null>;
const World: React.FC<{ m: Models }> = ({ m }) => {
  const { t } = useT();
  const glow = useMemo(glowTex, []);
  const tx = useMemo(
    () => ({
      get: labelTex("GET /perfil", INK, "rgba(0,0,0,0)", 120, 1024, 256, "'JetBrains Mono'", 800),
      ok: labelTex("200 OK", INK, "rgba(0,0,0,0)", 150, 1024, 256, "'JetBrains Mono'", 800),
      q: labelTex("?", "#FFFFFF", "rgba(0,0,0,0)", 220, 256, 256),
      ask: labelTex("¿ALGO NUEVO?", INK, "rgba(0,0,0,0)", 110, 1024, 256, "'JetBrains Mono'", 800),
      hola: labelTex("¡Hola!", INK, "rgba(0,0,0,0)", 150, 1024, 256),
      bin: labelTex("01101", INK, "rgba(0,0,0,0)", 160, 1024, 256, "'JetBrains Mono'", 800),
      tok: labelTex("TOKEN", INK, "rgba(0,0,0,0)", 150, 1024, 256, "'JetBrains Mono'", 800),
      auth: labelTex("USUARIOS", "#FFFFFF", "rgba(0,0,0,0)", 130),
      pagos: labelTex("PAGOS", "#FFFFFF", "rgba(0,0,0,0)", 130),
      pedidos: labelTex("PEDIDOS", "#FFFFFF", "rgba(0,0,0,0)", 130),
      broker: labelTex("BROKER", "#FFFFFF", "rgba(0,0,0,0)", 150),
      temp: labelTex("21,5 °C", INK, "rgba(0,0,0,0)", 140, 1024, 256, "'JetBrains Mono'", 800),
      bytes: labelTex("2 BYTES", "#FFFFFF", "rgba(11,30,41,0.92)", 150),
      x: labelTex("✕", RED, "rgba(0,0,0,0)", 220, 256, 256),
      check: labelTex("✓", GREEN, "rgba(0,0,0,0)", 220, 256, 256),
      sigue: labelTex("SIGUE", GREEN, "rgba(0,0,0,0)", 150),
      parada: labelTex("CONGELADA", RED, "rgba(0,0,0,0)", 140),
      json: canvasTex(640, 760, (c) => {
        c.fillStyle = "#F8FAFC";
        rr(c, 0, 0, 640, 760, 40);
        c.fill();
        c.font = "800 44px 'JetBrains Mono'";
        c.textBaseline = "top";
        const L = ["{", '  "id": 4821,', '  "nombre": "Ana",', '  "pedido": {', '    "total": 39.9,', '    "pagado": true', "  },", '  "pais": "ES"', "}"];
        L.forEach((s, i) => {
          c.fillStyle = i === 0 || i === L.length - 1 ? "#334155" : "#0F172A";
          c.fillText(s, 34, 40 + i * 76);
        });
      }),
      jsonLbl: labelTex("JSON", "#FFFFFF", "rgba(0,0,0,0)", 160),
      binLbl: labelTex("BINARIO", C_GRPC, "rgba(0,0,0,0)", 150),
      binCard: canvasTex(320, 200, (c) => {
        c.fillStyle = "#052E16";
        rr(c, 0, 0, 320, 200, 28);
        c.fill();
        c.font = "800 40px 'JetBrains Mono'";
        c.fillStyle = C_GRPC;
        c.textBaseline = "top";
        ["0A 04 41", "6E 61 10", "B5 25 18"].forEach((s, i) => c.fillText(s, 34, 30 + i * 52));
      }),
    }),
    []
  );

  // ---------- 1. videollamada (gancho) y vuelta en UDP ----------
  const callHook = winS(t, -1, T.alguien + 0.15, 0.2, 0.45);
  const callUdp = winS(t, T.vid2 - 0.1, T.mejor + 0.05, 0.45, 0.35);
  const hookPx = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 5.2)) * (t < T.congelarse ? 1 : 0.7);
  const lossBurst = t > T.udp ? 0.25 + 0.5 * Math.max(0, Math.sin(t * 4.3)) : 0.05;
  const callTex = useCallScreen(t, callUdp > 0.01 ? lossBurst : hookPx, 0, callUdp > 0.01 ? "UDP" : "");
  const callO = Math.max(callHook, callUdp);
  const callS = (callHook > 0.01 ? lerp(0.8, 0.9, out(t, 0, 2.5)) * lerp(0.6, 1, callHook) : back(t, T.vid2 - 0.1, 0.5) * 0.84);
  // 6b. comparación final: pixelada (sigue) vs congelada
  const cmp = winS(t, T.mejor - 0.05, T.manda + 0.1, 0.45, 0.35);
  const texL = useCallScreen(t, 0.4 + 0.3 * Math.max(0, Math.sin(t * 4.3)), 0, "");
  const texR = useCallScreen(t, 0, 1, "");

  // ---------- 2. fila de protocolos ----------
  const rowIn = (i: number) => back(t, T.alguien + 0.12 * i, 0.45);
  const rowOut = io(t, T.primero - 0.1, 0.45);
  const sel = clamp01((t - T.elegiras) / 0.9); // cursor recorre la fila
  const selIdx = Math.min(4, Math.floor(sel * 5));
  const ctaIn = (i: number) => back(t, T.manda + 0.08 * i, 0.4);
  // cabecera de escena: el chip del protocolo activo, arriba
  const heads: { i: number; a: number; b: number }[] = [
    { i: 0, a: T.primero + 0.2, b: T.chat },
    { i: 1, a: T.pues, b: T.entre },
    { i: 2, a: T.grpc - 0.1, b: T.sensores },
    { i: 3, a: T.mqtt - 0.1, b: T.vid2 },
    { i: 4, a: T.udp - 0.1, b: T.mejor },
  ];

  // ---------- 3. HTTP ----------
  const http = winS(t, T.primero, T.entre + 0.1, 0.45, 0.4); // cliente y servidor siguen en el chat
  const kReq = io(t, T.pides, 0.55);
  const kRes = io(t, T.responde - 0.1, 0.55);
  const reqO = kReq > 0 && kReq < 1 ? 1 : 0;
  const resO = kRes > 0 && kRes < 1 ? 1 : 0;
  const qO = win(t, T.quien - 0.15, T.cookies + 0.2, 0.3, 0.25);
  const kCookie = io(t, T.cookies - 0.05, 0.75);
  const cookieO = kCookie > 0 && t < T.chat - 0.1 ? 1 : 0;
  const serverOk = t > T.tokens + 0.3 && t < T.chat;

  // ---------- 4. chat: polling y WebSocket ----------
  const poll = t > T.pregunta && t < T.pues + 0.2;
  const heat = clamp01((t - T.segundo) / 0.9) * (1 - io(t, T.pues, 0.5));
  const tube = winS(t, T.websocket - 0.05, T.entre + 0.1, 0.5, 0.4);
  const tubeK = io(t, T.websocket - 0.05, 0.6);
  const msgs = [T.mensaje - 0.1, T.mensaje + 0.45, T.solo];

  // ---------- 5. gRPC ----------
  const grpc = winS(t, T.entre - 0.05, T.pequenos - 0.05, 0.45, 0.35);
  const SV: V3[] = [
    [-1.35, 0.55, 0],
    [1.35, 0.55, 0],
    [0, -0.85, 0.2],
  ];
  const lit = io(t, T.grpc, 0.5);
  const cmpJ = winS(t, T.pequenos - 0.05, T.sensores + 0.05, 0.45, 0.35);
  const shrink = io(t, T.json - 0.2, 0.6);

  // ---------- 6. MQTT ----------
  const mq = winS(t, T.sensores - 0.05, T.vid2 + 0.05, 0.45, 0.4);
  const SEN: V3[] = [
    [-1.6, 0.85, 0],
    [-1.75, -0.1, 0],
    [-1.6, -1.05, 0],
  ];
  const BRK: V3 = [0, -0.1, 0];
  const SUB: V3[] = [
    [1.6, 0.8, 0],
    [1.75, -0.1, 0],
    [1.6, -1.0, 0],
  ];
  const zoomB = win(t, T.dos - 0.15, T.broker + 0.05, 0.3, 0.3);

  // ---------- CTA ----------
  const fly = clamp01((t - T.manda - 0.1) / 1.6);
  const planePos: V3 = [lerp(-2.6, 2.8, fly), lerp(-1.2, 1.4, fly) + Math.sin(fly * 6) * 0.15, 1.2];

  return (
    <>
      <CamRig />
      <fog attach="fog" args={["#141110", 9, 19]} />
      <hemisphereLight args={["#FFE9D6", "#3A2A22", 1.6]} />
      <directionalLight position={[3, 6, 5]} intensity={3.2} color="#FFD9B8" />
      <directionalLight position={[0, 1, 8]} intensity={1.2} color="#FFFFFF" />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#7FB8FF" />
      <pointLight position={[-4, 1, 4]} intensity={6} color={C_WS} />
      <Floor />

      {/* 1. videollamada */}
      {callO > 0.01 ? (
        <group position={[0, 0.05, 0]} scale={callS} rotation={[0, Math.sin(t * 0.6) * 0.08, 0]}>
          <Box size={[3.85, 2.65, 0.18]} col="#0F172A" r={0.14} o={callO} />
          <Face tex={callTex} w={3.6} h={2.4} pos={[0, 0, 0.095]} o={callO} />
        </group>
      ) : null}
      {/* UDP: paquetes que vuelan hacia la llamada; algunos se pierden y caen */}
      {callUdp > 0.01 && t > T.udp - 0.1
        ? [...Array(14)].map((_, i) => {
            const per = 0.42;
            const t0 = T.udp - 0.1 + i * per * 0.5;
            const k = (t - t0) / 0.9;
            if (k < 0 || k > 1.6) return null;
            const lost = i % 3 === 1;
            const x = lerp(-2.8, -0.2, Math.min(k, 1));
            const y = 1.45 - (i % 4) * 0.12 - (lost && k > 0.55 ? (k - 0.55) * (k - 0.55) * 7 : 0);
            const o = lost ? 1 - clamp01((k - 0.9) / 0.5) : k < 1 ? 1 : 0;
            return <Packet key={i} pos={[x, y, 0.6]} col={lost ? RED : C_UDP} s={0.42} o={o * callUdp} w={0.5} />;
          })
        : null}
      {callUdp > 0.01 ? <Sprite map={tx.x} pos={[-1.2, 0.3, 0.8]} scale={[0.5, 0.5]} o={win(t, T.reenvia, T.mejor - 0.1, 0.25, 0.2) * callUdp} /> : null}
      {/* comparación final */}
      {cmp > 0.01 ? (
        <>
          <group position={[-1.0, 0.1, 0]} scale={cmp * 0.9} rotation={[0, 0.18, 0]}>
            <Box size={[2.05, 1.45, 0.14]} col="#0F172A" r={0.1} />
            <Face tex={texL} w={1.92} h={1.28} pos={[0, 0, 0.075]} />
            <Face tex={tx.sigue} w={1.6} h={0.4} pos={[0, -1.05, 0.1]} o={out(t, T.pixelado, 0.3)} />
            <Sprite map={tx.check} pos={[0.85, 0.62, 0.3]} scale={[0.5, 0.5]} o={back(t, T.pixelado, 0.3)} />
          </group>
          <group position={[1.0, 0.1, 0]} scale={cmp * 0.9} rotation={[0, -0.18, 0]}>
            <Box size={[2.05, 1.45, 0.14]} col="#0F172A" r={0.1} />
            <Face tex={texR} w={1.92} h={1.28} pos={[0, 0, 0.075]} />
            <Face tex={tx.parada} w={1.6} h={0.4} pos={[0, -1.05, 0.1]} o={out(t, T.congelada, 0.3)} />
            <Sprite map={tx.x} pos={[0.85, 0.62, 0.3]} scale={[0.5, 0.5]} o={back(t, T.congelada, 0.3)} />
          </group>
        </>
      ) : null}

      {/* 2. fila de protocolos (presentación) */}
      {t > T.alguien - 0.05 && t < T.primero + 0.5
        ? PROTOS.map((_, i) => {
            const y = 0.95 - i * 0.58;
            const s = rowIn(i) * (1 - rowOut) * (selIdx === i && t > T.elegiras ? 1.12 : 1);
            return <Chip key={i} i={i} pos={[Math.sin(t * 1.3 + i) * 0.05 + (selIdx === i && t > T.elegiras ? 0.25 : 0), y, 0]} s={s * 0.95} rot={[0, Math.sin(t + i) * 0.15, 0]} glow={selIdx === i && t > T.elegiras ? 1 : 0} />;
          })
        : null}
      {/* cursor que elige */}
      {t > T.elegiras - 0.2 && t < T.primero + 0.1 ? (
        <group position={[1.1, 0.95 - lerp(0, 4, io(t, T.elegiras, 0.9)) * 0.58, 0.4]} scale={win(t, T.elegiras - 0.2, T.primero + 0.1, 0.25, 0.25) * 0.5} rotation={[0, 0, 0.6]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.22, 0.5, 3]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ) : null}
      {/* cabeceras */}
      {heads.map((h) => {
        const o = win(t, h.a, h.b, 0.4, 0.3);
        return o > 0.01 ? <Chip key={h.i} i={h.i} pos={[0, HEADER_Y, 0.2]} s={o * 0.82} rot={[0, Math.sin(t * 1.4) * 0.12, 0]} /> : null;
      })}
      {/* CTA: los cinco en fila */}
      {t > T.manda - 0.05
        ? PROTOS.map((_, i) => <Chip key={i} i={i} pos={[0, 0.95 - i * 0.55, 0]} s={ctaIn(i) * 0.85} rot={[0, Math.sin(t * 1.2 + i) * 0.2, 0]} />)
        : null}
      <Plane pos={planePos} rot={[-0.4, 1.2, -0.2]} s={fly > 0 && fly < 1 ? 0.8 : 0} />

      {/* 3-4. cliente y servidor */}
      {http > 0.01 ? <GLB scene={m.laptop} size={1.3} position={CLIENT} rotation={[0.1, 0.5, 0]} scale={http} /> : null}
      {http > 0.01 ? <GLB scene={m.rack} size={1.6} position={[SERVER[0] + heat * Math.sin(t * 60) * 0.04, SERVER[1], SERVER[2]]} rotation={[0, -0.45, 0]} scale={http} /> : null}
      {http > 0.01 ? <Sprite map={glow} pos={[SERVER[0], SERVER[1], -0.6]} scale={[2.6, 2.6]} o={http * Math.max(heat, serverOk ? 0.6 : 0, 0.2)} add color={heat > 0.4 ? RED : serverOk ? GREEN : C_HTTP} /> : null}
      {http > 0.01 ? (
        <>
          <Packet pos={along([-0.8, 0.45, 0.9], [0.9, 0.45, 0.9], kReq)} col={C_HTTP} tex={tx.get} o={reqO} w={1.0} />
          <Packet pos={along([0.9, -0.45, 0.9], [-0.8, -0.45, 0.9], kRes)} col={GREEN} tex={tx.ok} o={resO} w={0.9} />
          <Sprite map={tx.q} pos={[1.5, 1.1, 0.4]} scale={[0.7, 0.7]} o={qO} />
          <Cookie pos={along([-0.8, 0.5, 0.9], [0.95, 0.5, 0.9], kCookie)} s={cookieO * 0.9} />
          <Packet pos={along([-0.8, -0.05, 0.9], [0.95, -0.05, 0.9], io(t, T.tokens - 0.05, 0.75))} col={C_MQTT} tex={tx.tok} o={t > T.tokens - 0.05 && t < T.chat - 0.1 ? 1 : 0} w={0.9} />
          {/* polling: preguntas sin parar */}
          {poll
            ? [...Array(16)].map((_, i) => {
                const t0 = T.pregunta + i * 0.17;
                const k = (t - t0) / 0.7;
                if (k < 0 || k > 1) return null;
                return <Packet key={i} pos={along([-0.8, 0.6 - (i % 4) * 0.28, 0.9], [0.95, 0.6 - (i % 4) * 0.28, 0.9], k)} col={C_HTTP} tex={tx.ask} s={0.55} w={1.1} o={1 - io(t, T.pues, 0.3)} />;
              })
            : null}
          {/* WebSocket: túnel abierto y mensajes que llegan solos */}
          <Tube a={[0.95, 0.05, 0.1]} b={[-0.85, 0.05, 0.1]} r={0.3} col={C_WS} o={tube * 0.55} k={tubeK} ei={0.5} />
          <Tube a={[0.95, 0.05, 0.1]} b={[-0.85, 0.05, 0.1]} r={0.08} col="#FFFFFF" o={tube * 0.35} k={tubeK} ei={0.9} />
          {msgs.map((m, i) => {
            const k = io(t, m, 0.6);
            if (k <= 0 || k >= 1 || tube < 0.1) return null;
            return <Packet key={i} pos={[lerp(0.9, -0.8, k), 0.05, 0.1]} col="#F5F3FF" tex={tx.hola} s={0.8} w={0.9} />;
          })}
        </>
      ) : null}

      {/* 5. gRPC */}
      {grpc > 0.01 ? (
        <group scale={grpc}>
          {SV.map((p, i) => (
            <group key={i} position={p} rotation={[0, Math.sin(t * 0.5 + i) * 0.15 - 0.2, 0]}>
              <GLB scene={m.rack} size={1.0} position={[0, 0.12, 0]} />
              <Sprite map={glow} pos={[0, 0.1, -0.5]} scale={[1.6, 1.6]} o={0.15 + lit * 0.45} add color={C_GRPC} />
              <Face tex={[tx.auth, tx.pagos, tx.pedidos][i]} w={1.15} h={0.29} pos={[0, -0.52, 0.4]} />
            </group>
          ))}
          {[
            [0, 1],
            [1, 2],
            [2, 0],
          ].map(([a, b], i) => (
            <Tube key={i} a={SV[a]} b={SV[b]} r={0.05} col={lit > 0.5 ? C_GRPC : "#64748B"} o={0.9} k={io(t, T.backend + i * 0.15, 0.5)} ei={0.3 + lit * 0.9} />
          ))}
          {t > T.binarios - 0.2
            ? [0, 1, 2, 3, 4, 5].map((i) => {
                const pair = [
                  [0, 1],
                  [1, 2],
                  [2, 0],
                ][i % 3];
                const k = ((t - T.binarios + 0.2 - i * 0.18) / 0.8) % 1;
                if (t - T.binarios + 0.2 - i * 0.18 < 0) return null;
                return <Packet key={i} pos={along(SV[pair[0]], SV[pair[1]], k)} col={C_GRPC} tex={tx.bin} s={0.45} w={0.9} />;
              })
            : null}
        </group>
      ) : null}
      {cmpJ > 0.01 ? (
        <group scale={cmpJ}>
          <group position={[-0.95, 0.05, 0]} rotation={[0, 0.2, 0]}>
            <Box size={[1.7, 2.0, 0.1]} col="#E2E8F0" r={0.08} />
            <Face tex={tx.json} w={1.6} h={1.9} pos={[0, 0, 0.055]} />
            <Face tex={tx.jsonLbl} w={1.4} h={0.35} pos={[0, -1.3, 0.1]} />
          </group>
          <group position={[1.15, 0.05 + (1 - shrink) * 0.0, 0]} scale={lerp(1.0, 0.55, shrink)} rotation={[0, -0.2, 0]}>
            <Box size={[1.7, 1.06, 0.1]} col="#052E16" r={0.08} emissive={C_GRPC} ei={0.2} />
            <Face tex={tx.binCard} w={1.6} h={1.0} pos={[0, 0, 0.055]} />
          </group>
          <Face tex={tx.binLbl} w={1.4} h={0.35} pos={[1.15, -1.3, 0.1]} o={out(t, T.pequenos, 0.3)} />
        </group>
      ) : null}

      {/* 6. MQTT */}
      {mq > 0.01 ? (
        <group scale={mq}>
          {/* broker */}
          <GLB scene={m.router} size={1.3} position={BRK} rotation={[0.25, 0.3 + Math.sin(t * 0.6) * 0.2, 0]} />
          <Sprite map={glow} pos={[BRK[0], BRK[1], -0.6]} scale={[2.4, 2.4]} o={0.25 + (t > T.broker ? 0.4 : 0)} add color={C_MQTT} />
          <Sprite map={tx.broker} pos={[0, -0.72, 0.6]} scale={[1.3, 0.32]} o={out(t, T.broker - 0.1, 0.3)} />
          {/* sensores: termómetro con pila baja */}
          {SEN.map((p, i) => (
            <group key={i} position={p} scale={back(t, T.sensores + i * 0.12, 0.4) * 0.8}>
              <GLB scene={m.sensor} size={0.85} rotation={[0.9, 0.3, 0]} />
              {/* pila */}
              <group position={[0.36, 0.05, 0]} scale={out(t, T.bateria, 0.3)}>
                <Box size={[0.2, 0.36, 0.12]} col="#334155" r={0.03} />
                <Box size={[0.14, 0.08, 0.13]} pos={[0, -0.12, 0]} col={RED} r={0.02} emissive={RED} ei={0.6 + 0.6 * Math.sin(t * 8)} />
              </group>
              {/* cobertura: una barrita */}
              <group position={[-0.34, 0.05, 0]} scale={out(t, T.cobertura, 0.3)}>
                <Box size={[0.06, 0.1, 0.06]} pos={[-0.08, -0.08, 0]} col={C_MQTT} r={0.01} emissive={C_MQTT} ei={0.6} />
                <Box size={[0.06, 0.2, 0.06]} pos={[0, -0.03, 0]} col="#475569" r={0.01} />
                <Box size={[0.06, 0.3, 0.06]} pos={[0.08, 0.02, 0]} col="#475569" r={0.01} />
              </group>
            </group>
          ))}
          {/* sensores → broker */}
          {t > T.mqtt
            ? [0, 1, 2, 3, 4, 5].map((i) => {
                const raw = t - T.mqtt - i * 0.35;
                if (raw < 0) return null;
                const k = (raw / 0.9) % 1;
                const from = SEN[i % 3];
                return <Packet key={i} pos={along([from[0] + 0.3, from[1], 0.2], [BRK[0] - 0.5, BRK[1], 0.2], k)} col={C_MQTT} tex={tx.temp} s={0.36} w={1.0} />;
              })
            : null}
          {/* broker → suscriptores */}
          {SUB.map((p, i) => (
            <group key={i} position={p} scale={out(t, T.broker + i * 0.1, 0.4) * 0.85} rotation={[0, -0.4, 0]}>
              <GLB scene={[m.movil, m.monitor, m.laptop][i]} size={[0.75, 0.9, 0.85][i]} />
            </group>
          ))}
          {t > T.reparte - 0.1
            ? [0, 1, 2, 3, 4, 5].map((i) => {
                const raw = t - T.reparte + 0.1 - i * 0.22;
                if (raw < 0) return null;
                const k = (raw / 0.8) % 1;
                const to = SUB[i % 3];
                return <Packet key={i} pos={along([BRK[0] + 0.5, BRK[1], 0.2], [to[0] - 0.35, to[1], 0.2], k)} col={C_MQTT} tex={tx.temp} s={0.36} w={1.0} />;
              })
            : null}
          {/* zoom: el paquete de 2 bytes */}
          {zoomB > 0.01 ? (
            <group position={[0, 0.6, 2.2]} scale={zoomB * 0.9} rotation={[0.2, 0.4 + Math.sin(t) * 0.2, 0]}>
              <Box size={[0.5, 0.5, 0.5]} pos={[-0.29, 0, 0]} col={C_MQTT} r={0.08} emissive={C_MQTT} ei={0.4} />
              <Box size={[0.5, 0.5, 0.5]} pos={[0.29, 0, 0]} col={C_MQTT} r={0.08} emissive={C_MQTT} ei={0.4} />
            </group>
          ) : null}
          <Sprite map={tx.bytes} pos={[0, 0.0, 2.4]} scale={[1.2, 0.3]} o={zoomB} />
        </group>
      ) : null}

      <Sprite map={glow} pos={[0, 0, -2]} scale={[7, 7]} o={0.12} add color="#38BDF8" />
    </>
  );
};

// =====================================================================================
// mascota, subtítulos, fondo
// =====================================================================================
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.alguien, g: "point" },
  { at: T.elegiras, g: "cheer" },
  { at: T.primero, g: "explain" },
  { at: T.pero, g: "shrug" },
  { at: T.cookies, g: "point" },
  { at: T.chat, g: "explain" },
  { at: T.ahoga, g: "shrug" },
  { at: T.pues, g: "cheer" },
  { at: T.entre, g: "explain" },
  { at: T.pequenos, g: "point" },
  { at: T.sensores, g: "explain" },
  { at: T.dos, g: "point" },
  { at: T.vid2, g: "explain" },
  { at: T.mejor, g: "cheer" },
  { at: T.manda, g: "wave" },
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
  const hops: number[] = [];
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
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 45% at ${30 + a / 6}% 36%, rgba(255,140,90,0.14) 0%, rgba(0,0,0,0) 70%),
          radial-gradient(ellipse 70% 40% at ${72 - a / 8}% 62%, rgba(120,90,70,0.16) 0%, rgba(0,0,0,0) 70%),
          linear-gradient(180deg, #120F0E 0%, #1A1513 50%, #141110 100%)`,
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

export const ProtocolosReel: React.FC<{ mix?: boolean }> = ({ mix = true }) => {
  const { t } = useT();
  const fonts = useFonts();
  const models = useModels();
  const fade = clamp01((t - (DURATION - 0.45)) / 0.45);
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      <Backdrop />
      {fonts && models ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 11], fov: 40 }} style={{ position: "absolute", left: 0, top: -110 }}>
          <World m={models} />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,12,18,0.75) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(4,12,18,0.6) 100%)", pointerEvents: "none" }} />
      <Presenter />
      <Captions />
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} /> : null}
      {mix ? <Audio src={staticFile("mix/protocolos.wav")} /> : <Audio src={staticFile("voice/protocolos.wav")} />}
    </AbsoluteFill>
  );
};

// ---------- portada 1080x1920 (sin cara): los cinco protocolos + título ----------
const ThumbWorld: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0.3, 0.2, 9.0);
  camera.lookAt(0, 0, 0);
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <pointLight position={[-4, 1, 4]} intensity={14} color={C_WS} />
      <pointLight position={[4, -1, 4]} intensity={14} color={C_HTTP} />
      <Bokeh t={3} />
      {PROTOS.map((_, i) => (
        <Chip key={i} i={i} pos={[(i % 2 ? 0.35 : -0.35), 1.3 - i * 0.68, 0]} s={1.15} rot={[0.1, (i % 2 ? -0.25 : 0.25), (i % 2 ? 0.04 : -0.04)]} />
      ))}
    </>
  );
};
export const ProtocolosThumb: React.FC = () => {
  const fonts = useFonts();
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      <Backdrop />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 9], fov: 40 }} style={{ position: "absolute", left: 0, top: 330 }}>
          <ThumbWorld />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,26,36,0.96) 0%, rgba(10,26,36,0.8) 26%, rgba(10,26,36,0) 42%)" }} />
      <Abs style={{ top: 250, left: 60, width: 960, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 104, lineHeight: 1.1, color: "#fff", letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>
        5 PROTOCOLOS
        <br />
        <span style={{ position: "relative", padding: "0 18px", background: `${C_WS}33`, outline: `5px solid ${C_WS}` }}>
          QUE ELEGIRÁS
          <Corner x="left" y="top" col={C_WS} />
          <Corner x="right" y="top" col={C_WS} />
          <Corner x="left" y="bottom" col={C_WS} />
          <Corner x="right" y="bottom" col={C_WS} />
        </span>
      </Abs>
    </AbsoluteFill>
  );
};
