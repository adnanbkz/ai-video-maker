// Reel "Tu wifi va lento y Claude Code sabe por qué" (2026-12-20). Voz IA Emilio (tomas por frase).
// Animaciones copiadas del reel de referencia DgvvayYg9Dv (router con cara, ventana de Claude escribiendo, velocímetro,
// monstruos que se comen la conexión, autopista de canales, lista de arreglos con "¿Aplico?", antes/después,
// aparato desconocido bloqueado), pero en un mundo 3D mucho más colorido (Adnan: "más vibrant y coloreado").
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useT } from "../kit/motion";
import { Gesto3D } from "../kit/mascota3d";
import { StudioSky, StudioFloor, CodeBot, GestoBot } from "./escena2";
import timingJson from "../wifi.timing.json";
import envJson from "../wifi.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  claude: A("claude", 0),
  sabe: A("sabe"),
  asi: A("así"),
  reinicies: A("reinicies"),
  le: A("le", 0),
  averigua: A("averigua"),
  mide: A("mide"),
  pilla: A("pilla"),
  luego: A("luego"),
  vecinos: A("vecinos"),
  mismo: A("mismo"),
  atasco: A("atasco"),
  cambiarte: A("cambiarte"),
  entra: A("entra"),
  clave: A("clave", 0),
  pegatina: A("pegatina"),
  propone: A("propone"),
  pero: A("pero"),
  si: A("sí", 1),
  ahora: A("ahora"),
  reinicia: A("reinicia"),
  cuanto: A("cuánto"),
  casa: A("casa"),
  va2: A("va", 2),
  pro: A("pro"),
  extra: A("extra"),
  aparatos: A("aparatos"),
  suena: A("suena"),
  fuera: A("fuera"),
  cambias: A("cambias"),
  comenta: A("comenta"),
  mensajes: A("mensajes"),
  end: timing.words[timing.words.length - 1].end,
};

// ---------- paleta vibrante ----------
export const C = {
  sky0: "#1B0B4D",
  sky1: "#5B1CB8",
  sky2: "#FF4FA8",
  grid: "#36F1FF",
  pink: "#FF4FA8",
  cyan: "#22E4FF",
  lime: "#7CFF6B",
  green: "#2BEA8A",
  yellow: "#FFD23F",
  orange: "#FF8A3D",
  red: "#FF3D6E",
  violet: "#9B6BFF",
  blue: "#3D8BFF",
  claude: "#D97757",
  white: "#FFFFFF",
};

// fases (escenas que evolucionan)
const PH = {
  hook: [0, T.le - 0.05],
  chat: [T.le - 0.05, T.mide - 0.05],
  speed: [T.mide - 0.05, T.luego - 0.05],
  road: [T.luego - 0.05, T.entra - 0.05],
  router: [T.entra - 0.05, T.cuanto - 0.05],
  compare: [T.cuanto - 0.05, T.extra - 0.05],
  devices: [T.extra - 0.05, T.comenta - 0.05],
  cta: [T.comenta - 0.05, 999],
} as const;
type PhK = keyof typeof PH;
const inPh = (t: number, k: PhK) => t >= PH[k][0] && t < PH[k][1];
const phIn = (t: number, k: PhK, d = 0.35) => ease(t, PH[k][0], d);

// ================= 3D =================
const useMat = (color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25, ...opts }), [color]);

const RoundBox: React.FC<{ w: number; h: number; d: number; r?: number; color: string; emissive?: string; ei?: number; position?: [number, number, number]; rotation?: [number, number, number] }> = ({
  w, h, d, r = 0.12, color, emissive, ei = 0, position, rotation,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 2, bevelSegments: 5, curveSegments: 10 });
    g.center();
    return g;
  }, [w, h, d, r]);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, emissive: emissive ?? "#000000", emissiveIntensity: ei }),
    [color, emissive, ei],
  );
  return <mesh geometry={geo} material={mat} position={position} rotation={rotation} />;
};

// Suelo: plano brillante + rejilla de neón
const Floor: React.FC = () => {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(80, 80, "#FF6FD8", "#FF6FD8");
    (g.material as THREE.Material).transparent = true;
    (g.material as THREE.Material).opacity = 0.5;
    return g;
  }, []);
  const mat = useMat("#3A1693", { roughness: 0.22, clearcoat: 1, metalness: 0.05 });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={mat}>
        <planeGeometry args={[80, 80]} />
      </mesh>
      <primitive object={grid} position={[0, 0.005, 0]} />
    </group>
  );
};

// Arcos del wifi encima del router
const WifiArcs: React.FC<{ color: string; level: number; pulse: number; position: [number, number, number]; scale?: number }> = ({ color, level, pulse, position, scale = 1 }) => {
  const mats = useMemo(() => [0, 1, 2, 3].map(() => new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false })), []);
  const halos = useMemo(() => [0, 1, 2, 3].map(() => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), []);
  mats.forEach((m, i) => {
    m.color.set(color);
    const on = i === 0 ? 1 : level >= i ? 1 : 0.12;
    m.opacity = on * (0.8 + 0.2 * pulse);
    halos[i].color.set(color);
    halos[i].opacity = on * 0.22 * (0.7 + 0.3 * pulse);
  });
  return (
    <group position={position} scale={scale}>
      <mesh material={mats[0]}>
        <sphereGeometry args={[0.13, 16, 16]} />
      </mesh>
      <mesh material={halos[0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
      </mesh>
      {[1, 2, 3].map((i) => (
        <group key={i} rotation={[0, 0, Math.PI / 4]}>
          <mesh material={mats[i]}>
            <torusGeometry args={[0.32 * i + 0.05, 0.075, 10, 40, Math.PI / 2]} />
          </mesh>
          <mesh material={halos[i]}>
            <torusGeometry args={[0.32 * i + 0.05, 0.2, 10, 40, Math.PI / 2]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Router con cara (pantalla frontal). mood: -1 triste, 0 normal, 1 feliz. color = estado.
const Router: React.FC<{ t: number; mood: number; color: string; blinkOff?: number; position?: [number, number, number]; rotY?: number; bounce?: number }> = ({
  t, mood, color, blinkOff = 0, position = [0, 0, 0], rotY = 0, bounce = 0,
}) => {
  const face = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0C0A22", roughness: 0.3 }), []);
  const eye = useMemo(() => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4 }), []);
  eye.color.set(color);
  eye.emissive.set(color);
  eye.emissiveIntensity = 1.4 * (1 - blinkOff);
  const blink = (t * 30) % 110 > 104 ? 0.15 : 1;
  const leds = [color, color, C.lime, C.lime];
  const sq = 1 + Math.sin(bounce * Math.PI) * 0.08;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
      {/* cuerpo */}
      <RoundBox w={2.6} h={1.05} d={1.5} r={0.3} color="#BDB6AF" position={[0, 0.62, 0]} />
      {/* franja de color */}
      <RoundBox w={2.62} h={0.18} d={1.52} r={0.08} color="#3B3330" position={[0, 0.2, 0]} />
      {/* pantalla-cara */}
      <RoundBox w={1.7} h={0.72} d={0.1} r={0.08} color="#0C0A22" position={[0, 0.66, 0.74]} />
      <group position={[0, 0.66, 0.81]}>
        {[-0.38, 0.38].map((x, i) => (
          <mesh key={i} position={[x, 0.08 + (mood < 0 ? -0.02 : 0), 0]} scale={[1, blink * (mood > 0 ? 0.55 : 1), 1]} rotation={[0, 0, mood < 0 ? (i ? -0.35 : 0.35) : 0]} material={eye}>
            <capsuleGeometry args={[0.07, 0.14, 4, 10]} />
          </mesh>
        ))}
        {/* boca: arco que sonríe o se tuerce */}
        <mesh position={[0, mood >= 0 ? -0.1 : -0.2, 0]} rotation={[0, 0, mood >= 0 ? Math.PI : 0]} material={eye}>
          <torusGeometry args={[0.16, 0.03, 8, 24, Math.PI * (0.35 + 0.45 * Math.abs(mood || 0.4))]} />
        </mesh>
      </group>
      {/* leds */}
      {leds.map((c, i) => (
        <mesh key={i} position={[0.6 + i * 0.16, 0.32, 0.77]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={blinkOff > 0.5 ? 0 : 1.5 + Math.sin(t * 9 + i) * 0.6} />
        </mesh>
      ))}
      {/* antenas */}
      {[-0.95, 0, 0.95].map((x, i) => (
        <group key={i} position={[x, 1.1, -0.45]} rotation={[0, 0, (i - 1) * -0.28 + Math.sin(t * 3 + i) * 0.04]}>
          <mesh position={[0, 0.55, 0]}>
            <capsuleGeometry args={[0.07, 1.0, 4, 10]} />
            <meshStandardMaterial color="#8E8781" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <sphereGeometry args={[0.11, 14, 14]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2 * (1 - blinkOff)} />
          </mesh>
        </group>
      ))}
      {/* patas */}
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 0.05, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 0.12, 16]} />
          <meshStandardMaterial color="#2A1C5C" />
        </mesh>
      ))}
    </group>
  );
};

// Coche de juguete
const Car: React.FC<{ color: string; position: [number, number, number]; rotY?: number }> = ({ color, position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <RoundBox w={0.9} h={0.42} d={1.6} r={0.15} color={color} position={[0, 0.36, 0]} />
    <RoundBox w={0.72} h={0.36} d={0.85} r={0.14} color="#E9E4DE" position={[0, 0.72, -0.08]} />
    <mesh position={[0, 0.74, 0.36]}>
      <boxGeometry args={[0.6, 0.22, 0.02]} />
      <meshStandardMaterial color="#1C1715" roughness={0.3} />
    </mesh>
    {[-0.46, 0.46].map((x) =>
      [-0.5, 0.5].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.14, 16]} />
          <meshStandardMaterial color="#14102E" />
        </mesh>
      )),
    )}
    {[-0.28, 0.28].map((x) => (
      <mesh key={x} position={[x, 0.42, 0.81]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#FFF6C8" emissive="#FFF6C8" emissiveIntensity={1.2} />
      </mesh>
    ))}
  </group>
);

// Monstruo que se come la conexión
const Monster: React.FC<{ t: number; color: string; position: [number, number, number]; s: number; phase: number }> = ({ t, color, position, s, phase }) => {
  const chomp = 0.5 + 0.5 * Math.sin(t * 14 + phase);
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.55, 0]} scale={[1, 0.9 + chomp * 0.08, 1]}>
        <sphereGeometry args={[0.55, 28, 22]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      {/* boca */}
      <mesh position={[0, 0.42, 0.42]} scale={[1, 0.25 + chomp * 0.55, 0.6]}>
        <sphereGeometry args={[0.3, 18, 14]} />
        <meshStandardMaterial color="#2A0418" />
      </mesh>
      {[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
        <mesh key={i} position={[x, 0.55, 0.55]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.05, 0.12, 6]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      ))}
      {[-0.2, 0.2].map((x, i) => (
        <group key={i} position={[x, 0.86, 0.38]}>
          <mesh>
            <sphereGeometry args={[0.12, 14, 14]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
      {[-0.32, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 1.05, 0]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}>
          <coneGeometry args={[0.1, 0.3, 10]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
};

// Aparatos
const Phone: React.FC<{ position: [number, number, number]; color: string }> = ({ position, color }) => (
  <group position={position}>
    <RoundBox w={0.62} h={1.15} d={0.12} r={0.12} color={color} position={[0, 0.7, 0]} />
    <mesh position={[0, 0.7, 0.07]}>
      <planeGeometry args={[0.5, 0.95]} />
      <meshStandardMaterial color="#FFB27A" emissive="#FF8A4C" emissiveIntensity={0.7} />
    </mesh>
  </group>
);
const Laptop: React.FC<{ position: [number, number, number]; color: string }> = ({ position, color }) => (
  <group position={position}>
    <RoundBox w={1.3} h={0.08} d={0.9} r={0.04} color={color} position={[0, 0.1, 0]} />
    <group position={[0, 0.12, -0.42]} rotation={[-0.25, 0, 0]}>
      <RoundBox w={1.3} h={0.85} d={0.06} r={0.04} color={color} position={[0, 0.45, 0]} />
      <mesh position={[0, 0.45, 0.04]}>
        <planeGeometry args={[1.15, 0.7]} />
        <meshStandardMaterial color="#FFE0C2" emissive="#FFB070" emissiveIntensity={0.5} />
      </mesh>
    </group>
  </group>
);
const Tv: React.FC<{ position: [number, number, number]; color: string }> = ({ position, color }) => (
  <group position={position}>
    <RoundBox w={1.6} h={1.0} d={0.1} r={0.06} color={color} position={[0, 0.9, 0]} />
    <mesh position={[0, 0.9, 0.06]}>
      <planeGeometry args={[1.45, 0.85]} />
      <meshStandardMaterial color="#FFCF8A" emissive="#FF9A40" emissiveIntensity={0.6} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.4, 8]} />
      <meshStandardMaterial color={color} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.35, 0.35, 0.04, 20]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </group>
);
const Unknown: React.FC<{ t: number; position: [number, number, number]; blocked: number }> = ({ t, position, blocked }) => {
  const col = new THREE.Color(C.red).lerp(new THREE.Color("#5A5470"), blocked);
  return (
    <group position={position} rotation={[0, Math.sin(t * 6) * 0.15 * (1 - blocked), 0]}>
      <RoundBox w={0.95} h={0.95} d={0.95} r={0.22} color={`#${col.getHexString()}`} position={[0, 0.5, 0]} />
      <mesh position={[0, 0.55, 0.5]}>
        <planeGeometry args={[0.6, 0.35]} />
        <meshStandardMaterial color="#1A0A1E" />
      </mesh>
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.58, 0.51]}>
          <circleGeometry args={[0.06, 12]} />
          <meshStandardMaterial color={blocked > 0.5 ? "#888" : "#FFEC5C"} emissive={blocked > 0.5 ? "#000" : "#FFEC5C"} emissiveIntensity={1} />
        </mesh>
      ))}
    </group>
  );
};

// Cable con pulsos de datos entre dos puntos
const Cable: React.FC<{ from: THREE.Vector3; to: THREE.Vector3; color: string; t: number; on?: number }> = ({ from, to, color, t, on = 1 }) => {
  const geo = useMemo(() => {
    const mid = from.clone().lerp(to, 0.5);
    mid.y += 0.4;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 32, 0.035, 8, false);
  }, [from.x, from.y, from.z, to.x, to.y, to.z]);
  const curve = useMemo(() => {
    const mid = from.clone().lerp(to, 0.5);
    mid.y += 0.4;
    return new THREE.QuadraticBezierCurve3(from, mid, to);
  }, [from.x, from.y, from.z, to.x, to.y, to.z]);
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6 * on} transparent opacity={0.85 * on} />
      </mesh>
      {[0, 0.33, 0.66].map((o) => {
        const p = curve.getPoint(((t * 0.9 + o) % 1 + 1) % 1);
        return (
          <mesh key={o} position={p} scale={on}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" emissive={color} emissiveIntensity={2} />
          </mesh>
        );
      })}
    </group>
  );
};

// cámara: siempre en movimiento, por fases
const camFor = (t: number): { pos: [number, number, number]; look: [number, number, number] } => {
  const sw = Math.sin(t * 0.6) * 0.35;
  if (inPh(t, "road")) {
    const k = ease(t, PH.road[0], 1.2);
    return { pos: [sw * 0.3, 6.6 - k * 0.6, 12.5 - k * 1.0], look: [0, 0, -7] };
  }
  if (inPh(t, "devices")) {
    const k = ease(t, PH.devices[0], 1.6);
    return { pos: [sw * 0.3, 8.0, 19.5 - k * 0.6], look: [0, 2.6, 1.2] };
  }
  if (inPh(t, "cta")) return { pos: [sw * 0.5, 4.6, 16.5], look: [0, 4.2, 0] };
  // escena base: router + mascota. Empuje lento hacia dentro
  const local = t % 6;
  return { pos: [sw * 0.6 + Math.sin(t * 0.25) * 0.3, 4.4 - local * 0.04, 16.6 - local * 0.15], look: [0, 3.6, 0] };
};

const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camFor(t);
    camera.position.set(...c.pos);
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
  });
  return null;
};

const SkyDome: React.FC = () => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 8;
    cv.height = 512;
    const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, C.sky0);
    gr.addColorStop(0.45, C.sky1);
    gr.addColorStop(0.62, C.sky2);
    gr.addColorStop(0.7, "#FFB36B");
    gr.addColorStop(1, "#2A0E6B");
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 512);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh>
      <sphereGeometry args={[60, 24, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} />
    </mesh>
  );
};

const gestureAt = (t: number): Gesto3D => {
  if (t > T.comenta) return "point";
  if (t > T.fuera && t < T.fuera + 1.2) return "stop";
  if (t > T.reinicia && t < T.cuanto) return "cheer";
  if (t > T.si - 0.1 && t < T.ahora) return "thumbs";
  if (t > T.asi && t < T.le) return "stop";
  if (t > T.mide && t < T.luego) return "point";
  if (t > T.cuanto && t < T.extra) return "explain";
  return "explain";
};

export const World: React.FC<{ t: number; boca: number }> = ({ t, boca }) => {
  // estado del wifi: rojo y lento hasta el reinicio final
  const reboot = ease(t, T.reinicia, 0.5);
  const healthy = t > T.reinicia + 0.6;
  const rebootBlink = t > T.reinicia && t < T.reinicia + 0.8 ? (Math.floor((t - T.reinicia) * 8) % 2 ? 1 : 0) : 0;
  const wifiCol = healthy ? C.green : t < T.reinicia ? C.red : C.yellow;
  const mood = healthy ? 1 : t > T.si ? 0 : -1;
  const level = healthy ? 3 : 1 + (Math.sin(t * 5) > 0.6 ? 1 : 0);
  const base = !inPh(t, "road");
  const routerX = inPh(t, "devices") ? 0 : 1.35;
  const mascIn = clamp01((t - 0.9) / 0.4);
  const mascX = inPh(t, "devices") ? -2.95 : -1.95;
  // monstruos
  const mon = inPh(t, "speed") ? ease(t, T.pilla - 0.15, 0.35) : 0;
  const unknownBlocked = ease(t, T.fuera, 0.4);
  const dv = inPh(t, "devices") ? ease(t, PH.devices[0], 0.5) : 0;
  return (
    <>
      <StudioSky />
      <fog attach="fog" args={["#120D0C", 14, 42]} />
      <ambientLight intensity={0.35} color="#FFE2CC" />
      <hemisphereLight args={["#FFD9BF", "#2A1510", 0.6]} />
      <directionalLight position={[-5, 9, 7]} intensity={2.4} color="#FFE6CC" />
      <directionalLight position={[6, 4, -5]} intensity={1.0} color="#FF9A6B" />
      <pointLight position={[routerX, 3.6, 1.5]} intensity={14 * (healthy ? 1.2 : 0.8)} distance={9} color={wifiCol} />
      <CamRig t={t} />
      <StudioFloor />
      {base && (
        <group>
          <Router t={t} mood={mood} color={wifiCol} blinkOff={rebootBlink} position={[routerX, 0, 0]} bounce={t > T.reinicia + 0.6 && t < T.reinicia + 1.1 ? (t - T.reinicia - 0.6) / 0.5 : 0} />
          {!inPh(t, "cta") && !inPh(t, "compare") && !(inPh(t, "devices") && t > T.aparatos - 0.4) && <WifiArcs color={wifiCol} level={level} pulse={0.5 + 0.5 * Math.sin(t * 6)} position={[routerX, 2.95 + reboot * 0.05, -0.2]} scale={healthy ? 1.15 : 1} />}
          <group position={[mascX, 0, inPh(t, "devices") ? -1.8 : 0.4]} scale={1.1 * mascIn}>
            <group>
              <CodeBot t={t} gesto={gestureAt(t) as GestoBot} boca={boca} giro={0.3} />
            </group>
          </group>
          {mon > 0 && (
            <group>
              {[
                { x: -0.15, z: 3.7, c: "#D6453A" },
                { x: 1.25, z: 3.9, c: "#C9372F" },
                { x: 2.5, z: 3.6, c: "#E05A3F" },
              ].map((m, i) => (
                <group key={i}>
                  <Cable from={new THREE.Vector3(routerX + (i - 1) * 0.6, 0.12, 0.85)} to={new THREE.Vector3(m.x, 0.12, m.z - 0.3)} color="#FF9A5C" t={t} on={mon} />
                  <Monster t={t} color={m.c} position={[m.x, 0, m.z]} s={0.6 * ease(t, T.pilla - 0.15 + i * 0.18, 0.3)} phase={i * 2} />
                </group>
              ))}
            </group>
          )}
          {dv > 0 && (
            <group>
              <Cable from={new THREE.Vector3(0, 0.1, 0.85)} to={new THREE.Vector3(-2.3, 0.1, 3.0)} color="#FF9A5C" t={t} on={dv} />
              <Cable from={new THREE.Vector3(0, 0.1, 0.85)} to={new THREE.Vector3(2.85, 0.1, 2.8)} color="#FF9A5C" t={t} on={dv} />
              <Cable from={new THREE.Vector3(0, 0.1, 0.85)} to={new THREE.Vector3(1.25, 0.1, 3.4)} color="#FF9A5C" t={t} on={dv} />
              <Cable from={new THREE.Vector3(0, 0.1, 0.85)} to={new THREE.Vector3(-0.6, 0.1, 3.4)} color={C.red} t={t} on={dv * (1 - unknownBlocked)} />
              <group scale={dv}>
                <Phone position={[-2.3, 0, 3.2]} color="#4A4340" />
                <group position={[2.85, 0, 3.0]} scale={0.8}><Tv position={[0, 0, 0]} color="#3B3431" /></group>
                <Laptop position={[1.25, 0, 3.7]} color="#BDB6AF" />
              </group>
              <group position={[unknownBlocked * -0.2, -unknownBlocked * 0.0, unknownBlocked * 2.5]} scale={dv * (1 - unknownBlocked)}>
                <Unknown t={t} position={[-0.6, 0, 3.7]} blocked={unknownBlocked} />
              </group>
            </group>
          )}
        </group>
      )}
      {!base && <Road t={t} />}
    </>
  );
};

// Autopista de canales
const LANES = [-2.1, 0, 2.1]; // canal 1, 6, 11
const Road: React.FC<{ t: number }> = ({ t }) => {
  const free = ease(t, T.cambiarte, 0.6);
  const laneMat = (i: number) => (i === 2 ? new THREE.Color("#2C2422").lerp(new THREE.Color("#2E9E57"), free) : i === 1 ? new THREE.Color("#8E2A22") : new THREE.Color("#2C2422"));
  const youLane = THREE.MathUtils.lerp(LANES[1], LANES[2], ease(t, T.cambiarte, 0.8));
  const jam = ease(t, T.mismo - 0.1, 0.5);
  const neighbourCols = ["#C9C3BC", "#A9A29B", "#DAD5CF", "#8F8882", "#BFB8B1", "#D3CEC8", "#9C958F"];
  const cars: { lane: number; z: number; col: string }[] = [];
  // carril 6 lleno de vecinos (atasco)
  for (let i = 0; i < 9; i++) cars.push({ lane: 1, z: -2.9 - i * 2.1 + (1 - jam) * ((t * 2) % 2), col: neighbourCols[i % neighbourCols.length] });
  // carriles 1 y 11 con poco tráfico
  cars.push({ lane: 0, z: -1.2 - (t - PH.road[0]) * 0.5, col: "#B5AEA7" });
  return (
    <group>
      {LANES.map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -10]}>
          <planeGeometry args={[1.95, 40]} />
          <meshStandardMaterial color={laneMat(i)} emissive={laneMat(i)} emissiveIntensity={0.08} roughness={0.85} />
        </mesh>
      ))}
      {[-1.05, 1.05].map((x) =>
        Array.from({ length: 14 }).map((_, k) => (
          <mesh key={`${x}${k}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 4 - k * 3 + ((t * 3) % 3)]}>
            <planeGeometry args={[0.1, 1.4]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
          </mesh>
        )),
      )}
      {cars.map((c, i) => (
        <Car key={i} color={c.col} position={[LANES[c.lane], 0, c.z]} />
      ))}
      {/* tu coche */}
      <group position={[youLane, 0, -0.5 - ease(t, T.cambiarte + 0.3, 1.2) * 6]} scale={1.0}>
        <Car color="#E0805F" position={[0, 0, 0]} rotY={(ease(t, T.cambiarte, 0.4) - ease(t, T.cambiarte + 0.4, 0.4)) * -0.45} />
      </group>
    </group>
  );
};

// ================= HTML (UI) =================
const card: React.CSSProperties = {
  background: "#FFFFFF",
  borderRadius: 34,
  boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
  fontFamily: SANS,
  color: "#1C1530",
};

export const ClaudeMark: React.FC<{ s: number; col?: string }> = ({ s, col = C.claude }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100">
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-4} y={-46} width={8} height={36} rx={4} fill={col} transform={`rotate(${i * 30})`} />
    ))}
  </svg>
);

// pop de entrada/salida
const pop = (t: number, tin: number, tout: number) => {
  const a = ease(t, tin, 0.28);
  const b = 1 - ease(t, tout - 0.2, 0.2);
  return Math.min(a, b);
};

const ClaudeWindow: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.le - 0.05, T.mide - 0.05);
  if (v <= 0) return null;
  const prompt = "Averigua por qué va lento mi wifi";
  const typed = prompt.slice(0, Math.max(0, Math.floor((t - T.averigua + 0.05) * 30)));
  const sent = t > T.mide - 0.45;
  const tabCode = t > T.le + 0.25;
  return (
    <Abs style={{ left: 90, top: 470, width: 900, transform: `scale(${0.85 + 0.15 * v}) translateY(${(1 - v) * 60}px)`, opacity: v, ...card, padding: "26px 34px 34px" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 22 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
        ))}
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, background: "#F1EEF8", borderRadius: 20, padding: 6 }}>
          {["Chat", "Cowork", "Code"].map((x) => (
            <div
              key={x}
              style={{
                padding: "8px 20px",
                borderRadius: 14,
                fontWeight: 700,
                fontSize: 26,
                background: x === "Code" && tabCode ? C.claude : "transparent",
                color: x === "Code" && tabCode ? "#fff" : "#7A7290",
              }}
            >
              {x}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, marginBottom: 22 }}>
        <ClaudeMark s={48} /> ¿Qué hacemos hoy?
      </div>
      <div style={{ border: `3px solid ${typed ? C.claude : "#E3DEEF"}`, borderRadius: 22, padding: "22px 26px", minHeight: 150, fontSize: 40, fontWeight: 600, lineHeight: 1.25, position: "relative" }}>
        {typed || <span style={{ color: "#A59EBB" }}>Escribe a Claude…</span>}
        {!sent && Math.floor(t * 2) % 2 === 0 && typed ? <span style={{ color: C.claude }}>|</span> : null}
        <div style={{ position: "absolute", right: 18, bottom: 16, width: 54, height: 54, borderRadius: 16, background: sent ? C.claude : "#EDE9F5", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 34, fontWeight: 900 }}>↑</div>
      </div>
      <div style={{ marginTop: 16, fontSize: 22, color: "#8A83A0", fontWeight: 600 }}>Claude Code va con los planes de pago de Claude</div>
    </Abs>
  );
};

const Gauge: React.FC<{ value: number; max: number; label: string; color: string; size: number; sub?: string }> = ({ value, max, label, color, size, sub }) => {
  const a0 = -220, a1 = 40;
  const k = Math.min(1, value / max);
  const r = size * 0.38;
  const arc = (from: number, to: number) => {
    const p = (a: number) => [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r];
    const [x0, y0] = p(from);
    const [x1, y1] = p(to);
    const large = to - from > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
  };
  return (
    <div style={{ width: size, textAlign: "center", fontFamily: SANS }}>
      <div style={{ fontSize: size * 0.085, fontWeight: 800, color: "#fff", marginBottom: 6 }}>{label}</div>
      <svg width={size} height={size * 0.82} viewBox={`${-size / 2} ${-size / 2} ${size} ${size * 0.82}`}>
        <path d={arc(a0, a1)} stroke="rgba(255,255,255,0.18)" strokeWidth={size * 0.07} fill="none" strokeLinecap="round" />
        <path d={arc(a0, a0 + (a1 - a0) * Math.max(0.001, k))} stroke={color} strokeWidth={size * 0.07} fill="none" strokeLinecap="round" />
        <text x={0} y={size * 0.07} textAnchor="middle" fontSize={size * 0.26} fontWeight={900} fill="#fff" fontFamily="Inter">
          {Math.round(value)}
        </text>
        <text x={0} y={size * 0.17} textAnchor="middle" fontSize={size * 0.07} fontWeight={700} fill="rgba(255,255,255,0.75)" fontFamily="Inter">
          Mbps
        </text>
      </svg>
      {sub ? <div style={{ fontSize: size * 0.06, color: "rgba(255,255,255,0.8)", fontWeight: 700, marginTop: -6 }}>{sub}</div> : null}
    </div>
  );
};

const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(38,30,28,0.94), rgba(20,15,14,0.94))",
  border: "3px solid rgba(255,255,255,0.14)",
  borderRadius: 36,
  boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
};

const SpeedTest: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.mide - 0.05, T.pilla - 0.05);
  if (v <= 0) return null;
  const val = 14 * ease(t, T.mide + 0.1, 0.9) + Math.sin(t * 20) * 0.6 * ease(t, T.mide + 0.1, 0.9);
  return (
    <Abs style={{ left: 260, top: 480, width: 560, padding: "30px 0 26px", opacity: v, transform: `scale(${0.85 + 0.15 * v})`, ...darkCard, display: "flex", justifyContent: "center" }}>
      <Gauge value={val} max={100} label="Test de velocidad" color={C.red} size={460} sub="ejemplo" />
    </Abs>
  );
};

const Labels: React.FC<{ t: number }> = ({ t }) => {
  // etiquetas de los monstruos
  const v = pop(t, T.pilla, T.luego - 0.05);
  if (v <= 0) return null;
  const items = [
    { txt: "Copia en la nube", col: C.red, x: 70, y: 760 },
    { txt: "Actualización", col: C.pink, x: 400, y: 690 },
    { txt: "Vídeo en otra app", col: C.orange, x: 690, y: 780 },
  ];
  return (
    <>
      {items.map((it, i) => {
        const k = ease(t, T.pilla + i * 0.18, 0.25) * v;
        return (
          <Abs key={i} style={{ left: it.x, top: it.y, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, background: "#fff", borderRadius: 18, padding: "12px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#1C1530", borderLeft: `10px solid ${it.col}` }}>
            {it.txt}
          </Abs>
        );
      })}
    </>
  );
};

const RoadSigns: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.luego, T.entra - 0.05);
  if (v <= 0) return null;
  const free = ease(t, T.cambiarte, 0.5);
  const signs = [
    { n: "1", x: 150, col: "#2A2220" },
    { n: "6", x: 445, col: "#B8144A" },
    { n: "11", x: 740, col: free > 0.5 ? "#1FCB72" : "#2A2220" },
  ];
  const neighbours = ease(t, T.vecinos - 0.1, 0.3);
  const atasco = ease(t, T.atasco - 0.05, 0.25);
  return (
    <>
      <Abs style={{ left: 120, top: 470, width: 840, height: 16, background: "#E9E4FF", borderRadius: 8, opacity: v }} />
      {signs.map((s, i) => (
        <Abs key={i} style={{ left: s.x, top: 500, width: 190, opacity: v, transform: `scale(${0.8 + 0.2 * ease(t, T.luego + i * 0.1, 0.3)})`, background: s.col, border: "5px solid #fff", borderRadius: 22, padding: "10px 0 14px", textAlign: "center", fontFamily: SANS, color: "#fff" }}>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 2 }}>CANAL</div>
          <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1 }}>{s.n}</div>
        </Abs>
      ))}
      <Abs style={{ left: 300, top: 760, opacity: neighbours * v, background: "#fff", borderRadius: 18, padding: "10px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#1C1530" }}>Tus vecinos: canal 6</Abs>
      <Abs style={{ left: 360, top: 1380, opacity: atasco * v * (1 - free), transform: `rotate(-4deg) scale(${0.8 + 0.2 * atasco})`, background: C.red, borderRadius: 18, padding: "12px 30px", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff" }}>ATASCO</Abs>
      <Abs style={{ left: 640, top: 1380, opacity: free * v, transform: `scale(${0.8 + 0.2 * free})`, background: C.green, borderRadius: 18, padding: "12px 30px", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#06301A" }}>LIBRE</Abs>
      <Abs style={{ left: 150, top: 1540, opacity: v * ease(t, T.cambiarte + 0.3, 0.3), background: "rgba(24,18,16,0.88)", borderRadius: 16, padding: "10px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#fff" }}>En 2,4 GHz no se pisan el 1, el 6 y el 11</Abs>
    </>
  );
};

const PassCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.entra - 0.05, T.propone - 0.1);
  if (v <= 0) return null;
  const dots = Math.min(10, Math.max(0, Math.floor((t - T.pegatina) * 18)));
  const ok = t > T.pegatina + 0.65;
  return (
    <Abs style={{ left: 110, top: 470, width: 860, opacity: v, transform: `scale(${0.85 + 0.15 * v})` }}>
      <div style={{ ...card, padding: "26px 32px" }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: "#6B6385", marginBottom: 14 }}>Clave de administrador</div>
        <div style={{ display: "flex", alignItems: "center", border: `3px solid ${ok ? C.green : C.violet}`, borderRadius: 18, padding: "16px 22px", fontSize: 44, fontWeight: 900, letterSpacing: 8 }}>
          {"•".repeat(dots)}
          <span style={{ marginLeft: "auto", fontSize: 24, letterSpacing: 0, color: ok ? "#0E8A4C" : "#A59EBB", fontWeight: 800 }}>{ok ? "✓ Dentro" : "la pones tú"}</span>
        </div>
      </div>
      {/* pegatina de debajo del router */}
      <div style={{ marginTop: 26, marginLeft: 150, width: 560, opacity: ease(t, T.clave - 0.1, 0.3), transform: `rotate(-3deg)`, background: "#FFF6D6", borderRadius: 16, padding: "18px 24px", fontFamily: MONO, color: "#3B2F12", boxShadow: "0 18px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ fontSize: 24, fontWeight: 800 }}>Tu router · pegatina de abajo</div>
        <div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>Usuario: admin</div>
        <div style={{ fontSize: 24, fontWeight: 700 }}>
          Clave: <span style={{ background: "#3B2F12", color: "#3B2F12", borderRadius: 6, padding: "0 70px" }}>x</span>
        </div>
        <div style={{ height: 24, marginTop: 10, background: "repeating-linear-gradient(90deg,#3B2F12 0 3px,transparent 3px 7px)" }} />
      </div>
    </Abs>
  );
};

const FIXES = ["Cambiar al canal 11", "Pasar a la red de 5 GHz", "Pausar la copia en la nube", "Actualizar el router"];
const FixList: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.propone - 0.1, T.ahora - 0.05);
  if (v <= 0) return null;
  const ask = ease(t, T.pero, 0.3);
  const yes = t > T.si + 0.05;
  const applying = ease(t, T.si + 0.1, 0.6);
  const cursorK = ease(t, T.pero + 0.3, T.si - T.pero - 0.3, (x) => x * (2 - x));
  return (
    <Abs style={{ left: 110, top: 460, width: 860, opacity: v, transform: `scale(${0.85 + 0.15 * v})` }}>
      <div style={{ ...card, padding: "28px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 900, marginBottom: 16 }}>
          <ClaudeMark s={42} /> Arreglos para tu wifi
        </div>
        {FIXES.map((f, i) => {
          const k = ease(t, T.propone + i * 0.22, 0.25);
          const done = applying > (i + 1) / (FIXES.length + 1);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 6px", borderTop: i ? "2px solid #F0ECF7" : "none", opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: done ? C.green : ["#FFE1EC", "#E2F4FF", "#FFF1D6", "#EDE6FF"][i], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 900, color: "#fff" }}>{done ? "✓" : ""}</div>
              <div style={{ fontSize: 34, fontWeight: 700 }}>{f}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 16, opacity: ask, display: "flex", alignItems: "center", gap: 16, background: "#1C1530", borderRadius: 22, padding: "16px 22px", color: "#fff" }}>
          <div style={{ fontSize: 34, fontWeight: 800 }}>{yes ? "Aplicando…" : "¿Aplico los cambios?"}</div>
          <div style={{ marginLeft: "auto", padding: "10px 26px", borderRadius: 14, background: "rgba(255,255,255,0.12)", fontSize: 30, fontWeight: 800 }}>No</div>
          <div style={{ padding: "10px 30px", borderRadius: 14, background: yes ? C.green : C.claude, fontSize: 30, fontWeight: 900, transform: `scale(${yes ? 1 + 0.15 * (1 - ease(t, T.si + 0.05, 0.25)) : 1})` }}>Sí</div>
        </div>
      </div>
      {ask > 0 ? <Pointer x={760 + (1 - cursorK) * 120} y={350 + (1 - cursorK) * 220} press={t > T.si - 0.05 && t < T.si + 0.2} /> : null}
    </Abs>
  );
};

const Pointer: React.FC<{ x: number; y: number; press?: boolean }> = ({ x, y, press }) => (
  <svg style={{ position: "absolute", left: x, top: y, transform: `scale(${press ? 0.85 : 1})` }} width={64} height={74} viewBox="0 0 32 37">
    <path d="M2 2 L2 30 L9 23 L14 34 L19 32 L14 21 L24 21 Z" fill="#fff" stroke="#1C1530" strokeWidth={2.4} strokeLinejoin="round" />
  </svg>
);

const Compare: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.cuanto - 0.05, T.extra - 0.05);
  if (v <= 0) return null;
  const after = 14 + 46 * ease(t, T.cuanto + 0.3, 1.2);
  return (
    <Abs style={{ left: 70, top: 470, width: 940, opacity: v, transform: `scale(${0.88 + 0.12 * v})` }}>
      <div style={{ display: "flex", gap: 24, justifyContent: "center" }}>
        <div style={{ ...darkCard, padding: "22px 10px" }}>
          <Gauge value={14} max={100} label="Antes" color={C.red} size={400} />
        </div>
        <div style={{ ...darkCard, padding: "22px 10px", border: `3px solid ${C.green}` }}>
          <Gauge value={after} max={100} label="Después" color={C.green} size={400} />
        </div>
      </div>
      <div style={{ textAlign: "center", marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff" }}>
        Cifras de ejemplo · depende de tu casa y tu router
      </div>
      <div style={{ margin: "18px auto 0", width: 520, opacity: ease(t, T.va2, 0.3), transform: `scale(${0.8 + 0.2 * ease(t, T.va2, 0.3)})`, background: "#fff", borderRadius: 22, padding: "14px 0", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#1C1530", display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <ClaudeMark s={40} /> Con Claude Pro o superior
      </div>
    </Abs>
  );
};

const DeviceTags: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.aparatos - 0.05, T.comenta - 0.05);
  if (v <= 0) return null;
  const blocked = t > T.fuera;
  const newKey = ease(t, T.cambias, 0.3);
  const tag = (txt: string, x: number, y: number, col: string, d: number) => {
    const k = ease(t, T.aparatos + d, 0.25) * v;
    return (
      <Abs style={{ left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 16}px)`, background: "#fff", borderRadius: 16, padding: "8px 18px", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#1C1530", borderBottom: `6px solid ${col}` }}>
        {txt}
      </Abs>
    );
  };
  return (
    <>
      <Abs style={{ left: 110, top: 470, width: 860, opacity: v, ...card, padding: "22px 30px" }}>
        <div style={{ fontSize: 34, fontWeight: 900, marginBottom: 10 }}>Aparatos conectados a tu wifi</div>
        {[
          ["Tu móvil", C.blue, "conocido"],
          ["Portátil", C.violet, "conocido"],
          ["Tele", C.yellow, "conocido"],
        ].map(([n, c, s], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700, padding: "6px 0", opacity: ease(t, T.aparatos + i * 0.15, 0.2) }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: c }} /> {n}
            <span style={{ marginLeft: "auto", color: "#8A83A0", fontSize: 26 }}>{s}</span>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 800, padding: "8px 0", opacity: ease(t, T.suena - 0.3, 0.2), color: blocked ? "#8A83A0" : C.red }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: blocked ? "#B9B3C9" : C.red }} /> Desconocido
          <span style={{ marginLeft: "auto", padding: "6px 20px", borderRadius: 12, background: blocked ? "#E9E6F0" : C.red, color: blocked ? "#5A5470" : "#fff", fontSize: 26 }}>{blocked ? "Bloqueado" : "Bloquear"}</span>
        </div>
      </Abs>
      {tag("Tu móvil", 110, 1400, C.blue, 0.1)}
      {tag("Tele", 830, 1400, C.yellow, 0.25)}
      {tag("Portátil", 600, 1455, C.violet, 0.4)}
      <Abs style={{ left: 370, top: 1475, opacity: ease(t, T.suena - 0.3, 0.2) * v * (1 - ease(t, T.fuera, 0.3)), background: C.red, borderRadius: 16, padding: "8px 18px", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff" }}>¿Y este?</Abs>
      <Abs style={{ left: 270, top: 1590, opacity: newKey * v, transform: `scale(${0.8 + 0.2 * newKey})`, background: C.yellow, borderRadius: 18, padding: "12px 26px", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#3B2A00" }}>Y cambia la clave del wifi</Abs>
    </>
  );
};

const Cta: React.FC<{ t: number }> = ({ t }) => {
  const v = ease(t, T.comenta - 0.05, 0.35);
  if (v <= 0) return null;
  const guide = ease(t, T.mensajes - 0.1, 0.35);
  return (
    <>
      <Abs style={{ left: 0, top: 470, width: 1080, textAlign: "center", opacity: v, transform: `scale(${0.7 + 0.3 * v})`, fontFamily: SANS }}>
        <div style={{ fontSize: 92, fontWeight: 900, color: "#fff", letterSpacing: -2 }}>Comenta</div>
        <div style={{ display: "inline-block", marginTop: 6, background: C.yellow, color: "#1A1210", borderRadius: 30, padding: "6px 60px 14px", fontSize: 150, fontWeight: 900, letterSpacing: 4, transform: `rotate(-3deg) scale(${1 + Math.sin(t * 6) * 0.02})` }}>WIFI</div>
      </Abs>
      <Abs style={{ left: 250, top: 850, width: 580, opacity: guide, transform: `translateY(${(1 - guide) * 40}px) rotate(2deg)`, ...card, padding: "24px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 32, fontWeight: 900 }}>
          <ClaudeMark s={36} /> Los mensajes para copiar y pegar
        </div>
        {["Diagnóstico completo del wifi", "Cambiar de canal", "Ver aparatos conectados"].map((x, i) => (
          <div key={i} style={{ marginTop: 10, background: "#F4F1FA", borderRadius: 12, padding: "10px 16px", fontFamily: MONO, fontSize: 22, fontWeight: 700, color: "#4A4263" }}>
            {x}
          </div>
        ))}
      </Abs>
    </>
  );
};

// Gancho: barra lento/rápido + chapa de Claude Code + "no reinicies"
const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (t > T.le) return null;
  const v = 1 - ease(t, T.le - 0.25, 0.2);
  const cc = ease(t, T.claude - 0.05, 0.3);
  const no = ease(t, T.reinicies - 0.1, 0.25);
  const bars = 16;
  const lit = 3 + (Math.sin(t * 7) > 0 ? 1 : 0);
  return (
    <>
      <Abs style={{ left: 0, top: 470, width: 1080, textAlign: "center", opacity: v, fontFamily: SANS }}>
        <div style={{ fontSize: 112, fontWeight: 900, color: "#fff", lineHeight: 1, letterSpacing: -3 }}>Tu wifi,</div>
        <div style={{ fontSize: 112, fontWeight: 900, color: C.red, lineHeight: 1.05, letterSpacing: -3 }}>a paso de tortuga</div>
      </Abs>
      <Abs style={{ left: 170, top: 760, width: 740, opacity: v, display: "flex", alignItems: "center", gap: 10, background: "rgba(24,18,16,0.85)", borderRadius: 20, padding: "12px 18px", fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff" }}>
        <span>lento</span>
        {Array.from({ length: bars }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 22, borderRadius: 5, background: i < lit ? C.red : "rgba(255,255,255,0.15)" }} />
        ))}
        <span>rápido</span>
      </Abs>
      <Abs style={{ left: 110, top: 860, opacity: cc * v, transform: `scale(${0.6 + 0.4 * cc}) rotate(-2deg)`, background: "#fff", borderRadius: 24, padding: "14px 28px", display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#1C1530", boxShadow: "0 20px 60px rgba(0,0,0,0.35)" }}>
        <ClaudeMark s={50} /> Claude Code
      </Abs>
      <Abs style={{ left: 600, top: 1000, opacity: no * v, transform: `scale(${0.6 + 0.4 * no}) rotate(4deg)`, background: C.yellow, borderRadius: 20, padding: "10px 24px", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#3B2A00" }}>
        No lo reinicies aún
      </Abs>
    </>
  );
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  wifi: C.cyan, claude: C.claude, code: C.claude, router: C.violet, velocidad: C.yellow, canal: C.cyan, vecinos: C.orange,
  atasco: C.red, pegatina: C.yellow, arreglos: C.green, reinicia: C.lime, pro: C.claude, fuera: C.red, clave: C.yellow,
};
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;"]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const p = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 650,
              fontSize: 50,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(240,235,255,0.7)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}40` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${p})`,
              textShadow: "0 3px 14px rgba(20,0,50,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const WifiReel: React.FC = () => {
  const { t, frame } = useT();
  const boca = ENV[Math.min(ENV.length - 1, frame)] ?? 0;
  const fadeOut = clamp01((DURATION - t) / 0.35);
  const flashes = [T.le, T.mide, T.luego, T.entra, T.cuanto, T.extra, T.comenta];
  const flash = flashes.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s + 0.04) / 0.1), 0);
  return (
    <AbsoluteFill style={{ background: "#0E0B0A", overflow: "hidden" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.3, 9.6], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World t={t} boca={boca} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.55) 0%, rgba(10,7,6,0.25) 30%, rgba(10,7,6,0) 48%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.9) 0%, rgba(10,7,6,0) 22%)", pointerEvents: "none" }} />
      <Hook t={t} />
      <ClaudeWindow t={t} />
      <SpeedTest t={t} />
      <Labels t={t} />
      <RoadSigns t={t} />
      <PassCard t={t} />
      <FixList t={t} />
      <Compare t={t} />
      <DeviceTags t={t} />
      <Cta t={t} />
      <Captions t={t} />
      <Abs style={{ right: 40, top: 1790, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.6)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/wifi.wav")} />
    </AbsoluteFill>
  );
};
