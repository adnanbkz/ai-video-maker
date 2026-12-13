// Pruebas de estilo "speedy" (2026-12-13) para el reel del PLC TP-Link: 3 variantes de ~11 s con el gancho.
// A = 3D puro sobre negro (copia directa de @speedy_devv) · B = esquema 2D vectorial sobre negro · C = foto generada
// con IA de gancho + 3D, con fondo de color de la marca (azul petróleo + grano) en vez de negro.
// Comunes: subtítulos ARRIBA palabra a palabra con caja de selección (esquinas tipo Figma), etiquetas técnicas finas
// con línea guía, mascota abajo en el centro de cintura para arriba cambiando de gesto, cámara que no para.
// SIN VOZ: los tiempos de palabra son simulados (~3,3 palabras/s); el vídeo real se sincroniza con su grabación.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { useGLB, GLB } from "../fijo/glb";

export type V = "A" | "B" | "C";

// ---------- texto y tiempos simulados ----------
const LINES: { at: number; end: number; txt: string }[] = [
  { at: 0.15, end: 2.35, txt: "¿Cómo amplificas el wifi enchufando esto?" },
  { at: 2.5, end: 5.3, txt: "Tu router está en el salón y el wifi no llega a tu cuarto." },
  { at: 5.45, end: 7.6, txt: "Enchufas uno de estos y, de repente, tienes internet." },
  { at: 7.75, end: 8.85, txt: "Pues no amplifica nada." },
  { at: 9.0, end: 11.2, txt: "Tu internet viaja por los cables de la luz." },
];
export const DURATION = 12.0;
type Wd = { w: string; start: number; end: number; line: number };
const WORDS: Wd[] = LINES.flatMap((l, li) => {
  const ws = l.txt.split(" ");
  const tot = ws.reduce((a, w) => a + w.length + 2, 0);
  let acc = l.at;
  return ws.map((w) => {
    const d = ((l.end - l.at) * (w.length + 2)) / tot;
    const o = { w, start: acc, end: acc + d, line: li };
    acc += d;
    return o;
  });
});
const S = LINES.map((l) => l.at); // inicio de cada escena = inicio de cada frase
const BLUE = "#4DA3FF";
const CYAN = "#22D3EE";
const GREEN = "#3DDC97";
const RED = "#FF4D5E";
const AMBER = "#FFB547";
const KEY: Record<string, string> = { wifi: BLUE, esto: BLUE, router: BLUE, cuarto: RED, internet: GREEN, nada: RED, luz: AMBER };

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts speedy"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("700 30px 'JetBrains Mono'")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// =====================================================================================
// 3D (variantes A y C)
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
const labelTex = (l1: string, l2?: string, col = "#FFFFFF") =>
  canvasTex(1024, 256, (c) => {
    c.font = "700 64px 'JetBrains Mono'";
    c.fillStyle = col;
    c.textBaseline = "top";
    (c as any).letterSpacing = "6px";
    c.fillText(l1, 20, 40);
    if (l2) {
      c.font = "700 40px 'JetBrains Mono'";
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.fillText(l2, 20, 130);
    }
  });

// etiqueta técnica: punto en el ancla + línea fina + texto monoespaciado
const Label: React.FC<{ txt: string; sub?: string; anchor: [number, number, number]; at: [number, number, number]; o: number; w?: number; col?: string }> = ({ txt, sub, anchor, at, o, w = 1.6, col }) => {
  const tex = useMemo(() => labelTex(txt, sub, col), [txt, sub, col]);
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - 0.04, at[1], at[2])]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthTest: false }));
  }, [anchor, at]);
  if (o <= 0.01) return null;
  (line.material as THREE.LineBasicMaterial).opacity = 0.8 * o;
  return (
    <group renderOrder={10}>
      <primitive object={line} />
      <mesh position={anchor} renderOrder={11}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={o} depthTest={false} />
      </mesh>
      <sprite position={[at[0] + w / 2, at[1] - w * 0.06, at[2]]} scale={[w, w / 4, 1]} renderOrder={12}>
        <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
      </sprite>
    </group>
  );
};

const Glow: React.FC<{ color: string; pos: [number, number, number]; size: number; o: number }> = ({ color, pos, size, o }) => {
  const tex = useMemo(
    () =>
      canvasTex(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
    [],
  );
  if (o <= 0.01) return null;
  return (
    <sprite position={pos} scale={[size, size, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
};

// adaptador PLC con wifi, hecho a mano (Sketchfab no tiene ninguno). explode 0..1 separa las piezas en z.
const Adapter: React.FC<{ pos: [number, number, number]; scale?: number; t: number; ledsOn: number; explode?: number; labels?: number }> = ({ pos, scale = 1, t, ledsOn, explode = 0, labels = 0 }) => {
  const shellGeo = useMemo(() => new RoundedBoxGeometry(1.0, 1.5, 0.42, 6, 0.12), []);
  const frontGeo = useMemo(() => new RoundedBoxGeometry(1.0, 1.5, 0.12, 6, 0.06), []);
  const e = explode;
  const zFront = 0.27 + e * 1.15;
  const zBoard = 0.02 + e * 0.45;
  const zPins = -0.21 - e * 0.55;
  const leds = [0, 1, 2].map((i) => clamp01((ledsOn - i * 0.33) * 3) * (0.75 + 0.25 * Math.sin(t * 7 + i * 2)));
  return (
    <group position={pos} scale={scale}>
      {/* carcasa trasera */}
      <mesh geometry={shellGeo} castShadow>
        <meshStandardMaterial color="#EDEFF2" roughness={0.38} metalness={0.05} transparent opacity={1 - e * 0.35} />
      </mesh>
      {/* tapa frontal con enchufe pasante y LEDs */}
      <group position={[0, 0, zFront]}>
        <mesh geometry={frontGeo}>
          <meshStandardMaterial color="#F7F8FA" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.2, 0.065]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.02, 48]} />
          <meshStandardMaterial color="#C9CDD3" roughness={0.5} />
        </mesh>
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.2, 0.078]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.02, 20]} />
            <meshStandardMaterial color="#2A2E35" />
          </mesh>
        ))}
        {leds.map((l, i) => (
          <group key={i} position={[0.3, -0.32 - i * 0.14, 0.07]}>
            <mesh>
              <sphereGeometry args={[0.028, 16, 16]} />
              <meshStandardMaterial color={l > 0.1 ? GREEN : "#3A3F47"} emissive={GREEN} emissiveIntensity={l * 2.4} />
            </mesh>
            <Glow color={GREEN} pos={[0, 0, 0.02]} size={0.22} o={l * 0.7} />
          </group>
        ))}
      </group>
      {/* placa + chip + acoplador (solo se ven al explotar) */}
      {e > 0.02 ? (
        <group position={[0, 0, zBoard]}>
          <mesh>
            <boxGeometry args={[0.82, 1.25, 0.04]} />
            <meshStandardMaterial color="#0F5E3A" roughness={0.6} />
          </mesh>
          <mesh position={[-0.12, 0.18, 0.04]}>
            <boxGeometry args={[0.3, 0.3, 0.05]} />
            <meshStandardMaterial color="#111317" roughness={0.4} />
          </mesh>
          <mesh position={[0.2, -0.3, 0.09]} rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.18, 24]} />
            <meshStandardMaterial color="#D9822B" roughness={0.45} metalness={0.3} />
          </mesh>
          {[...Array(6)].map((_, i) => (
            <mesh key={i} position={[-0.3 + i * 0.12, -0.5, 0.03]}>
              <boxGeometry args={[0.06, 0.12, 0.03]} />
              <meshStandardMaterial color="#B9BEC6" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* pines Schuko */}
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.1, zPins - 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.38, 16]} />
          <meshStandardMaterial color="#C7CBD1" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      {/* puerto RJ45 abajo */}
      <mesh position={[0, -0.76, 0.02]}>
        <boxGeometry args={[0.22, 0.04, 0.18]} />
        <meshStandardMaterial color="#1B1E24" />
      </mesh>
      {labels > 0.01 ? (
        <>
          <Label txt="CARCASA" anchor={[0.45, 0.6, zFront + 0.06]} at={[0.85, 0.95, zFront]} o={clamp01(labels * 3)} w={1.1} />
          <Label txt="CHIP HOMEPLUG" sub="AV2" anchor={[-0.12, 0.18, zBoard + 0.07]} at={[1.25, 0.35, zBoard]} o={clamp01(labels * 3 - 0.5)} w={1.5} col={CYAN} />
          <Label txt="ACOPLADOR" anchor={[0.2, -0.3, zBoard + 0.18]} at={[0.75, -0.3, zBoard]} o={clamp01(labels * 3 - 1)} w={1.2} />
          <Label txt="PINES 230 V" anchor={[0.1, 0.1, zPins - 0.3]} at={[0.6, -0.95, zPins]} o={clamp01(labels * 3 - 1.5)} w={1.3} col={AMBER} />
        </>
      ) : null}
    </group>
  );
};

const WallSocket: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(1.3, 1.3, 0.12, 6, 0.08), []);
  return (
    <mesh position={pos} geometry={geo}>
      <meshStandardMaterial color="#D4D8DE" roughness={0.45} />
    </mesh>
  );
};

// anillos de wifi que salen de un punto y se apagan a cierta distancia
const WifiRings: React.FC<{ pos: [number, number, number]; t: number; from: number; maxR: number; color: string; o?: number; flat?: boolean }> = ({ pos, t, from, maxR, color, o = 1, flat }) => {
  if (t < from) return null;
  return (
    <group position={pos} rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
      {[0, 1, 2, 3].map((i) => {
        const k = (((t - from) * 0.75 + i / 4) % 1 + 1) % 1;
        const r = 0.2 + k * maxR;
        return (
          <mesh key={i}>
            <torusGeometry args={[r, 0.025, 8, 96]} />
            <meshBasicMaterial color={color} transparent opacity={o * (1 - k) * 0.9} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// onda de la luz (50 Hz, lenta y enorme) + vibraciones de datos (rápidas) encima
const PowerWave: React.FC<{ t: number; t0: number; o: number }> = ({ t, t0, o }) => {
  const N = 600;
  const big = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: AMBER, transparent: true }));
  }, []);
  const data = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: CYAN, transparent: true }));
  }, []);
  const ph = (t - t0) * 2.2;
  const dataIn = clamp01((t - t0 - 0.9) / 0.6);
  const reveal = clamp01((t - t0) / 0.8);
  const pa = big.geometry.getAttribute("position") as THREE.BufferAttribute;
  const pd = data.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < N; i++) {
    const x = -6 + (12 * i) / (N - 1);
    const vis = (i / N) <= reveal ? 1 : 0;
    const y = Math.sin(x * 0.9 - ph) * 0.9 * vis;
    pa.setXYZ(i, x, y, 0.3);
    pd.setXYZ(i, x, y + Math.sin(x * 26 - ph * 9) * 0.07 * dataIn * vis, 0.32);
  }
  pa.needsUpdate = true;
  pd.needsUpdate = true;
  (big.material as THREE.LineBasicMaterial).opacity = o;
  (data.material as THREE.LineBasicMaterial).opacity = o * dataIn;
  return (
    <group>
      <primitive object={big} />
      <primitive object={data} />
      {/* los 3 cables de la pared: fase (marrón), neutro (azul), tierra (verde-amarillo) */}
      {[
        ["#8A5A2B", -1.9],
        ["#2E6FD8", -2.08],
        ["#B8C43A", -2.26],
      ].map(([c, y]) => (
        <mesh key={c as string} position={[0, y as number, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 12, 24]} />
          <meshStandardMaterial color={c as string} roughness={0.5} transparent opacity={o} />
        </mesh>
      ))}
      <Label txt="LUZ · 50 Hz" sub="sube y baja 50 veces/s" anchor={[-1.0, Math.sin(-0.9 - ph) * 0.9, 0.3]} at={[-2.1, 1.7, 0.3]} o={o * clamp01((t - t0 - 0.4) / 0.4)} w={1.7} col={AMBER} />
      <Label txt="DATOS · 2-86 MHz" anchor={[1.2, Math.sin(1.08 - ph) * 0.9 + Math.sin(1.2 * 26 - ph * 9) * 0.07, 0.32]} at={[-0.2, -1.25, 0.3]} o={o * dataIn} w={2.0} col={CYAN} />
    </group>
  );
};

type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d?: number };
const camShots = (v: V): Shot[] => [
  // 1 gancho: adaptador en la pared, push-in
  { at: 0, pos: [1.6, 0.7, 7.6], look: [0, 0.2, 0] },
  { at: 0.05, pos: [1.0, 0.45, 6.0], look: [0, 0.15, 0], d: 2.4 },
  // 2 casa vista desde arriba (corte duro al empezar la frase 2)
  { at: S[1], pos: [0, 24, -20 + 12], look: [0, 0, -20 - 0.4], d: 0 },
  { at: S[1] + 0.02, pos: [0.6, 22, -20 + 11], look: [0, 0, -20 - 0.4], d: 2.8 },
  // 3 sigue en la casa, gira hacia el cuarto
  { at: S[2], pos: [-0.6, 21, -20 + 10.5], look: [0, 0, -20 - 0.6], d: 2.2 },
  // 4 vuelve al adaptador y lo explota
  { at: S[3], pos: [3.2, 1.2, 6.0], look: [0.5, 0.05, 0.4], d: 0 },
  { at: S[3] + 0.02, pos: [4.0, 1.4, 6.6], look: [0.6, 0.05, 0.5], d: 1.2 },
  // 5 entra en la pared: la onda
  { at: S[4], pos: [0, -20 + 0.3, 12 + 30], look: [0, -20 + 0.1, 30], d: 0 },
  { at: S[4] + 0.02, pos: [0.3, -20 + 0.2, 10.5 + 30], look: [0, -20 + 0.1, 30], d: 2.3 },
].map((s) => ({ ...s, pos: [s.pos[0], s.pos[1], s.pos[2]] as [number, number, number] })).filter(() => v !== "B");

const CamRig: React.FC<{ v: V }> = ({ v }) => {
  const { camera } = useThree();
  const { t } = useT();
  const shots = useMemo(() => camShots(v), [v]);
  let i = 0;
  for (let k = 0; k < shots.length; k++) if (t >= shots[k].at) i = k;
  const s = shots[i];
  const prev = shots[Math.max(0, i - 1)];
  const k = s.d ? io(t, s.at, s.d) : 1;
  const p = s.d ? lerp3(prev.pos, s.pos, k) : s.pos;
  const l = s.d ? lerp3(prev.look, s.look, k) : s.look;
  // la cámara "respira" siempre un poco
  const br = [Math.sin(t * 0.9) * 0.04, Math.cos(t * 0.7) * 0.03, 0];
  camera.position.set(p[0] + br[0], p[1] + br[1], p[2]);
  camera.lookAt(new THREE.Vector3(...l));
  (camera as THREE.PerspectiveCamera).fov = 40;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

const floorTex = (bg: string) =>
  canvasTex(1024, 1024, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "rgba(255,255,255,0.05)";
    c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 64) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 1024);
      c.stroke();
      c.beginPath();
      c.moveTo(0, i);
      c.lineTo(1024, i);
      c.stroke();
    }
  });
const roomLabel = (s: string) =>
  canvasTex(512, 128, (c) => {
    c.font = "700 70px 'JetBrains Mono'";
    c.fillStyle = "rgba(255,255,255,0.75)";
    (c as any).letterSpacing = "10px";
    c.textAlign = "center";
    c.fillText(s, 256, 92);
  });
const stampTex = (s: string, col: string) =>
  canvasTex(512, 160, (c) => {
    c.strokeStyle = col;
    c.lineWidth = 8;
    c.strokeRect(8, 8, 496, 144);
    c.font = "800 70px Inter";
    c.fillStyle = col;
    c.textAlign = "center";
    c.fillText(s, 256, 105);
  });

// planta de la casa: salón (router) y cuarto (portátil), muros bajos
const House: React.FC<{ t: number; router: THREE.Group | null; laptop: THREE.Group | null; dark: boolean }> = ({ t, router, dark }) => {
  const ftx = useMemo(() => floorTex(dark ? "#15181E" : "#163447"), [dark]);
  const lbS = useMemo(() => roomLabel("SALÓN"), []);
  const lbC = useMemo(() => roomLabel("CUARTO"), []);
  const noSig = useMemo(() => stampTex("SIN WIFI", RED), []);
  const okSig = useMemo(() => stampTex("CONECTADO", GREEN), []);
  const wall = (x: number, z: number, w: number, d: number, key: string) => (
    <mesh key={key} position={[x, 0.35, z]}>
      <boxGeometry args={[w, 0.7, d]} />
      <meshStandardMaterial color={dark ? "#4A515E" : "#3E6378"} roughness={0.7} />
    </mesh>
  );
  const pIn = clamp01((t - S[2] - 0.1) / 0.5);
  const travel = clamp01((t - S[2] - 0.7) / 1.0);
  const connected = t > S[2] + 1.6;
  const cx = (a: number, b: number) => lerp(a, b, travel);
  return (
    <group position={[0, 0, -20]}>
      {/* etiquetas y avisos fuera del giro para que se lean de frente */}
      <mesh position={[-2.0, 0.02, 4.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 0.6]} />
        <meshBasicMaterial map={lbS} transparent />
      </mesh>
      <mesh position={[2.0, 0.02, -4.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 0.6]} />
        <meshBasicMaterial map={lbC} transparent />
      </mesh>
      <mesh position={[-1.6, 1.8, -2.0]} rotation={[-1.0, 0, 0]}>
        <planeGeometry args={[2.0, 0.62]} />
        <meshBasicMaterial map={connected ? okSig : noSig} transparent opacity={clamp01((t - S[1] - 1.6) / 0.3)} depthTest={false} />
      </mesh>
    <group rotation={[0, Math.PI / 2, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[22, 14]} />
        <meshStandardMaterial map={ftx} roughness={0.9} />
      </mesh>
      {wall(0, -3.2, 12, 0.18, "n")}
      {wall(0, 3.2, 12, 0.18, "s")}
      {wall(-6, 0, 0.18, 6.4, "w")}
      {wall(6, 0, 0.18, 6.4, "e")}
      {wall(1.2, -1.6, 0.18, 3.2, "m1")}
      {wall(1.2, 2.5, 0.18, 1.4, "m2")}
      <GLB scene={router} size={2.0} position={[-3.4, 0.6, -0.6]} rotation={[0, -1.0, 0]} />
      <group position={[3.9, 0.1, -0.3]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[1.8, 0.08, 1.2]} />
          <meshStandardMaterial color="#B8BEC8" metalness={0.5} roughness={0.35} />
        </mesh>
        <group position={[0, 0.1, -0.58]} rotation={[-0.35, 0, 0]}>
          <mesh position={[0, 0.58, 0]}>
            <boxGeometry args={[1.8, 1.15, 0.05]} />
            <meshStandardMaterial color="#9AA1AC" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.58, 0.03]}>
            <planeGeometry args={[1.66, 1.0]} />
            <meshStandardMaterial color="#0A0C10" emissive={connected ? GREEN : RED} emissiveIntensity={0.35} />
          </mesh>
        </group>
      </group>
      {/* el wifi del router se apaga antes de llegar al cuarto */}
      <WifiRings pos={[-3.4, 0.25, -0.6]} t={t} from={S[1] + 0.3} maxR={4.2} color={BLUE} flat o={t < S[2] + 0.6 ? 1 : 0.35} />
      {/* portátil: sin wifi → conectado */}
      {/* adaptadores en la pared de cada habitación + pulso por el cable de la pared */}
      {pIn > 0 ? (
        <>
          <group position={[-5.6, 0.7 + (1 - pIn) * 1.5, 1.6]} rotation={[0, -Math.PI / 2, 0]}><Adapter pos={[0, 0, 0]} scale={0.6} t={t} ledsOn={pIn} /></group>
          <group position={[5.6, 0.7 + (1 - pIn) * 1.5, 1.6]} rotation={[0, -Math.PI / 2, 0]}><Adapter pos={[0, 0, 0]} scale={0.6} t={t} ledsOn={clamp01((t - S[2] - 1.5) * 2)} /></group>
          <mesh position={[0, 0.05, 3.05]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 11.2, 12]} />
            <meshStandardMaterial color="#8A5A2B" emissive={CYAN} emissiveIntensity={travel > 0 ? 0.4 : 0} />
          </mesh>
          {travel > 0 && travel < 1 ? <Glow color={CYAN} pos={[cx(-5.6, 5.6), 0.1, 3.05]} size={1.4} o={0.95} /> : null}
          {connected ? <WifiRings pos={[5.6, 0.3, 1.6]} t={t} from={S[2] + 1.6} maxR={2.6} color={GREEN} flat /> : null}
        </>
      ) : null}
    </group>
    </group>
  );
};

const World: React.FC<{ v: V; router: THREE.Group | null; laptop: THREE.Group | null }> = ({ v, router, laptop }) => {
  const { t } = useT();
  const dark = v === "A";
  const bg = dark ? "#030405" : "#0A1A24";
  const explode = io(t, S[3] + 0.1, 0.7);
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 14, 60]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color={CYAN} />
      <directionalLight position={[2, 30, -12]} intensity={1.4} />
      <hemisphereLight args={["#ffffff", "#223344", 0.6]} />
      <CamRig v={v} />
      {/* pared con enchufe y adaptador (escenas 1 y 4) */}
      <group>
        <mesh position={[0, 0, -0.35]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color={dark ? "#0E1014" : "#12303F"} roughness={0.95} />
        </mesh>
        <WallSocket pos={[0, 0.1, -0.28]} />
        <Adapter pos={[0, 0.1, 0.0]} t={t} ledsOn={clamp01((t - 0.3) / 0.9)} explode={t > S[3] ? explode : 0} labels={t > S[3] ? clamp01((t - S[3] - 0.5) / 0.6) : 0} />
        {/* gancho: wifi que "sale" del adaptador (lo que la gente cree) */}
        {t < S[1] ? <WifiRings pos={[0, 0.3, 0.3]} t={t} from={0.9} maxR={2.2} color={BLUE} o={0.8} /> : null}
        {t < S[1] && v === "A" ? <Label txt="ADAPTADOR PLC" sub="+ wifi" anchor={[-0.35, 0.8, 0.3]} at={[-1.15, 1.05, 0.3]} o={clamp01((t - 1.0) / 0.4)} w={1.0} /> : null}
      </group>
      <House t={t} router={router} laptop={laptop} dark={dark} />
      <group position={[0, -20, 30]}>
        <mesh position={[0, 0, -1.2]}>
          <planeGeometry args={[40, 30]} />
          <meshStandardMaterial color={dark ? "#07080B" : "#0B2230"} roughness={1} />
        </mesh>
        {t > S[4] - 0.1 ? <PowerWave t={t} t0={S[4]} o={1} /> : null}
      </group>
    </>
  );
};

// =====================================================================================
// 2D (variante B): esquema vectorial sobre negro, todo se transforma sin cortes
// =====================================================================================
const AdapterIcon: React.FC<{ x: number; y: number; s?: number; leds: number; t: number; col?: string }> = ({ x, y, s = 1, leds, t, col = "#F2F4F7" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-105} width={140} height={210} rx={22} fill="none" stroke={col} strokeWidth={5} />
    <circle cx={0} cy={-25} r={40} fill="none" stroke={col} strokeWidth={4} opacity={0.8} />
    <circle cx={-14} cy={-25} r={6} fill={col} />
    <circle cx={14} cy={-25} r={6} fill={col} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={42} cy={45 + i * 20} r={6} fill={GREEN} opacity={clamp01((leds - i * 0.33) * 3) * (0.7 + 0.3 * Math.sin(t * 7 + i * 2))} />
    ))}
  </g>
);
const WifiArcs: React.FC<{ x: number; y: number; t: number; from: number; maxR: number; col: string; o?: number }> = ({ x, y, t, from, maxR, col, o = 1 }) =>
  t < from ? null : (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const k = (((t - from) * 0.75 + i / 4) % 1 + 1) % 1;
        return <circle key={i} cx={x} cy={y} r={20 + k * maxR} fill="none" stroke={col} strokeWidth={4} opacity={o * (1 - k) * 0.9} />;
      })}
    </g>
  );
const SvgLabel: React.FC<{ ax: number; ay: number; x: number; y: number; txt: string; col?: string; o: number; size?: number }> = ({ ax, ay, x, y, txt, col = "#fff", o, size = 30 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <line x1={ax} y1={ay} x2={x} y2={y} stroke="#fff" strokeWidth={2} opacity={0.8} />
      <circle cx={ax} cy={ay} r={6} fill="#fff" />
      <text x={x + (x < ax ? -10 : 10)} y={y + 10} fill={col} fontFamily={MONO} fontWeight={700} fontSize={size} letterSpacing={4} textAnchor={x < ax ? "end" : "start"}>
        {txt}
      </text>
    </g>
  );

const Scheme2D: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  // cámara 2D: zoom y desplazamiento continuos (como un push-in)
  const zA = lerp(1.25, 1.0, io(t, 0, S[1]));
  const zoom = t < S[1] ? zA : t < S[3] ? lerp(1.0, 0.92, io(t, S[1], 5)) : t < S[4] ? lerp(0.92, 1.2, io(t, S[3], 1.0)) : lerp(1.2, 1.0, io(t, S[4], 1.0));
  const draw = io(t, S[1], 1.1); // dibuja la planta
  const house = t >= S[1] - 0.3 && t < S[4] + 0.6;
  const hO = t < S[4] ? clamp01((t - S[1] + 0.3) / 0.3) : 1 - clamp01((t - S[4]) / 0.6);
  const big = t < S[1] ? 1 : 1 - io(t, S[1] - 0.2, 0.5); // el adaptador grande del gancho se encoge y se va
  const pIn = sp(S[2] + 0.1, 160, 15);
  const travel = clamp01((t - S[2] - 0.7) / 1.0);
  const connected = t > S[2] + 1.6;
  const bars = t < S[1] + 1.2 ? 4 : t < S[1] + 2.4 ? Math.max(0, 4 - Math.floor((t - S[1] - 1.2) * 4)) : connected ? 4 : 0;
  const strike = io(t, S[3] + 0.2, 0.35);
  // ola: el cable de la pared se convierte en la onda
  const waveK = io(t, S[4], 0.9);
  const ph = (t - S[4]) * 2.2;
  const dataIn = clamp01((t - S[4] - 0.9) / 0.6);
  const wpath = (data: boolean) => {
    let d = "";
    for (let i = 0; i <= 300; i++) {
      const x = 60 + (960 * i) / 300;
      const xx = (i / 300) * 12 - 6;
      const y = 880 - waveK * Math.sin(xx * 0.9 - ph) * 190 - (data ? Math.sin(xx * 26 - ph * 9) * 16 * dataIn * waveK : 0);
      d += (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
    }
    return d;
  };
  const per = 2400;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540,880) scale(${zoom}) translate(-540,-880)`}>
          {big > 0.01 ? (
            <g opacity={big} transform={`translate(540,880) scale(${0.6 + big * 0.4}) translate(-540,-880)`}>
              <rect x={440} y={700} width={200} height={200} rx={24} fill="none" stroke="#4A5160" strokeWidth={4} />
              <AdapterIcon x={540} y={860} s={1.5} leds={clamp01((t - 0.3) / 0.9)} t={t} />
              <WifiArcs x={540} y={860} t={t} from={0.9} maxR={330} col={BLUE} o={0.85} />
              <SvgLabel ax={615} ay={720} x={680} y={600} txt="ADAPTADOR PLC" o={clamp01((t - 1.0) / 0.4)} />
            </g>
          ) : null}
          {house ? (
            <g opacity={hO}>
              {/* planta: dos habitaciones dibujándose */}
              <path d="M90,620 H990 V1120 H90 Z M560,620 V860 M560,980 V1120" fill="none" stroke="#C9D1DD" strokeWidth={6} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} strokeLinejoin="round" />
              <text x={300} y={1090} fill="rgba(255,255,255,0.6)" fontFamily={MONO} fontWeight={700} fontSize={34} letterSpacing={8} textAnchor="middle" opacity={draw}>SALÓN</text>
              <text x={780} y={1090} fill="rgba(255,255,255,0.6)" fontFamily={MONO} fontWeight={700} fontSize={34} letterSpacing={8} textAnchor="middle" opacity={draw}>CUARTO</text>
              {/* router */}
              <g opacity={clamp01((t - S[1] - 0.4) / 0.3)}>
                <rect x={220} y={820} width={150} height={56} rx={12} fill="none" stroke="#F2F4F7" strokeWidth={5} />
                {[0, 1, 2].map((i) => <line key={i} x1={245 + i * 50} y1={820} x2={235 + i * 55} y2={770} stroke="#F2F4F7" strokeWidth={5} strokeLinecap="round" />)}
                <circle cx={350} cy={848} r={6} fill={GREEN} />
              </g>
              <clipPath id="salon"><rect x={90} y={620} width={560} height={500} /></clipPath>
              <g clipPath="url(#salon)">
                <WifiArcs x={295} y={848} t={t} from={S[1] + 0.6} maxR={360} col={BLUE} o={connected ? 0.3 : 1} />
              </g>
              {/* portátil en el cuarto */}
              <g opacity={clamp01((t - S[1] - 0.8) / 0.3)}>
                <rect x={710} y={790} width={150} height={95} rx={8} fill="none" stroke="#F2F4F7" strokeWidth={5} />
                <path d="M690,895 H880" stroke="#F2F4F7" strokeWidth={7} strokeLinecap="round" />
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={752 + i * 18} y={862 - i * 12} width={12} height={12 + i * 12} rx={3} fill={i < bars ? (connected ? GREEN : BLUE) : "#3A4050"} />
                ))}
                <g opacity={t > S[1] + 2.0 ? 1 : 0} transform="translate(785,740)">
                  <rect x={-120} y={-34} width={240} height={56} rx={28} fill={connected ? "#0F3B2A" : "#3B0F16"} />
                  <text x={0} y={4} fill={connected ? GREEN : RED} fontFamily={SANS} fontWeight={800} fontSize={28} letterSpacing={2} textAnchor="middle">{connected ? "CONECTADO" : "SIN WIFI"}</text>
                </g>
              </g>
              {/* los dos adaptadores + el cable de la pared */}
              {t > S[2] ? (
                <g>
                  <AdapterIcon x={150} y={1010 + (1 - pIn) * 300} s={0.42} leds={pIn} t={t} />
                  <AdapterIcon x={930} y={1010 + (1 - pIn) * 300} s={0.42} leds={clamp01((t - S[2] - 1.5) * 2)} t={t} />
                  <path d="M150,1120 V1150 H930 V1120" fill="none" stroke="#8A5A2B" strokeWidth={6} opacity={pIn} />
                  <path d="M150,1120 V1150 H930 V1120" fill="none" stroke={CYAN} strokeWidth={8} strokeDasharray="1000" strokeDashoffset={1000 * (1 - travel)} opacity={travel > 0 ? 1 : 0} />
                  {connected ? <WifiArcs x={930} y={1010} t={t} from={S[2] + 1.6} maxR={210} col={GREEN} /> : null}
                </g>
              ) : null}
              {/* "no amplifica": tachón rojo sobre las ondas del adaptador */}
              {strike > 0 ? (
                <g>
                  <text x={540} y={560} fill={RED} fontFamily={MONO} fontWeight={800} fontSize={46} letterSpacing={6} textAnchor="middle" opacity={strike}>AMPLIFICADOR</text>
                  <line x1={330} y1={545} x2={330 + 420 * strike} y2={545} stroke={RED} strokeWidth={8} />
                </g>
              ) : null}
            </g>
          ) : null}
          {t > S[4] - 0.05 ? (
            <g>
              <path d={wpath(false)} fill="none" stroke={AMBER} strokeWidth={7} strokeLinecap="round" />
              <path d={wpath(true)} fill="none" stroke={CYAN} strokeWidth={3.5} opacity={dataIn} />
              <SvgLabel ax={250} ay={880 - waveK * Math.sin(-4.0 * 0.9 - ph) * 190} x={330} y={560} txt="LUZ · 50 Hz" col={AMBER} o={clamp01((t - S[4] - 0.4) / 0.4)} />
              <SvgLabel ax={830} ay={880 - waveK * Math.sin(3.75 * 0.9 - ph) * 190} x={900} y={620} txt="DATOS" col={CYAN} o={dataIn} />
              <text x={540} y={1180} fill="rgba(255,255,255,0.85)" fontFamily={SANS} fontWeight={800} fontSize={84} textAnchor="middle" opacity={clamp01((t - S[4] - 0.6) / 0.3)}>
                {Math.min(50, Math.round(clamp01((t - S[4] - 0.6) / 1.0) * 50))}
                <tspan fontSize={40} fill="rgba(255,255,255,0.55)"> veces / s</tspan>
              </text>
            </g>
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================================
// variante C: gancho con foto generada (push-in + etiquetas sobre los LEDs)
// =====================================================================================
const PhotoHook: React.FC = () => {
  const { t } = useT();
  const z = lerp(1.0, 1.18, io(t, 0, S[1]));
  const out = clamp01((t - S[1] + 0.2) / 0.2);
  // centro del zoom en el adaptador (foto 1152x2048 → 1080x1920)
  const ox = 600;
  const oy = 1180;
  const P = (x: number, y: number) => [ox + (x - ox) * z, oy + (y - oy) * z];
  const leds = [
    { y: 1195, txt: "CORRIENTE" },
    { y: 1259, txt: "RED PLC" },
    { y: 1324, txt: "WIFI" },
  ];
  if (out >= 1) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Img src={staticFile("speedy/plc_ia.jpg")} style={{ position: "absolute", width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px` }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {leds.map((l, i) => {
          const [ax, ay] = P(722, l.y);
          const o = clamp01((t - 0.8 - i * 0.25) / 0.3);
          return <SvgLabel key={i} ax={ax} ay={ay} x={815} y={ay - 60 + i * 30} txt={l.txt} col={i === 2 ? BLUE : "#fff"} o={o} size={28} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================================
// comunes: mascota presentadora, subtítulos, marca
// =====================================================================================
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: S[1], g: "point" },
  { at: S[1] + 1.6, g: "shrug" },
  { at: S[2], g: "explain" },
  { at: S[2] + 1.6, g: "cheer" },
  { at: S[3], g: "shrug" },
  { at: S[4], g: "point" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => {
  const w = WORDS.find((x) => t >= x.start && t < x.end);
  return w ? 0.35 + 0.35 * Math.abs(Math.sin(t * 17)) : 0;
};
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.6;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [S[2] + 1.6, S[3]];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  const base = 1985 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const chunks = (() => {
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  WORDS.forEach((w, i) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 24 || cur[0].line !== w.line)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,]$/.test(w.w) && i < WORDS.length - 1) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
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
    <Abs style={{ top: 290, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 54,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.55)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}30` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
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

const Brand: React.FC<{ v: V }> = ({ v }) => {
  const { t } = useT();
  const tag = v === "C" && t < S[1] ? "Imagen generada con IA" : "Ilustración";
  return (
    <>
      <Abs style={{ left: 40, top: 1290, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>{tag}</Abs>
      <Abs style={{ right: 40, top: 1290, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Abs style={{ left: 40, top: 60, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.35)", letterSpacing: 3 }}>{`PRUEBA ${v} · SIN VOZ`}</Abs>
    </>
  );
};

// grano + viñeta (variante C: fondo de marca, nunca negro plano)
const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(34,211,238,0.10) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

export const SpeedyTest: React.FC<{ v: V }> = ({ v }) => {
  const { t } = useT();
  const fonts = useFonts();
  const router = useGLB("modelos3d/plc/router-tplink-archer-c7.glb");
  const laptop = useGLB("modelos3d/plc/portatil.glb");
  const cuts = v === "B" ? [] : [S[1], S[3], S[4]];
  const flash = cuts.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const bg = v === "A" ? "#030405" : v === "B" ? "#050507" : "#0A1A24";
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {fonts && v !== "B" ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 40 }} style={{ position: "absolute", left: 0, top: -120 }}>
          <World v={v} router={router} laptop={laptop} />
        </ThreeCanvas>
      ) : null}
      {v === "B" && fonts ? (
        <AbsoluteFill style={{ top: -40, transform: "scale(1.12)", transformOrigin: "540px 700px" }}>
          <Scheme2D />
        </AbsoluteFill>
      ) : null}
      {v === "C" ? <PhotoHook /> : null}
      {v === "C" ? <Grain /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      <Brand v={v} />
      <Presenter />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      <Audio src={staticFile(`speedy/sfx_${v}.wav`)} />
    </AbsoluteFill>
  );
};
