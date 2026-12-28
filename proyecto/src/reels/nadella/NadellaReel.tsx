// Reel speedy: el ensayo de Satya Nadella sobre la IA y los agentes (2026-12-28).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, SANS, clamp01, ease, norm, useT } from "../../kit/motion";
import timingJson from "./timing.json";

type Wd = { w: string; start: number; end: number; line: number };
const timing = timingJson as { duration: number; placeholder?: boolean; words: Wd[] };
export const DURATION = timing.duration + 1.2;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const T = {
  freno: A("freno"),
  nadella: A("nadella"),
  blog: A("blog"),
  renacimiento: A("renacimiento"),
  peste: A("peste"),
  admite: A("admite"),
  medirla: A("medirla"),
  riesgo: A("riesgo"),
  identidad: A("identidad"),
  acceso: A("acceso"),
  registro: A("registro"),
  freno2: A("freno", 1),
  tirar: A("tirar"),
  empresa: A("empresa"),
  sigueme: A("sígueme"),
};

const BG = "#0A1A24";
const GOLD = "#E8B44A";
const CYAN = "#3DDC97";
const RED = "#FF5C5C";
const KEY: Record<string, string> = {
  microsoft: CYAN,
  freno: RED,
  nadella: CYAN,
  renacimiento: GOLD,
  peste: RED,
  benchmarks: CYAN,
  riesgo: RED,
  identidad: CYAN,
  acceso: CYAN,
  registro: CYAN,
  jefe: GOLD,
};

const FRAME = { x: -1.7, y: 0.35, w: 2.4, h: 1.2 };
const AGENT: [number, number, number] = [1.5, -0.45, 0];
const LEVER: [number, number, number] = [2.4, -1.05, 0.45];

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];
const win = (t: number, a: number, b: number, f = 0.25) => clamp01((t - a) / f) * clamp01((b - t) / f);

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts nadella"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("700 30px 'JetBrains Mono'")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

const useShot = (src: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender(src));
  useEffect(() => {
    new THREE.TextureLoader().load(
      staticFile(src),
      (tx) => {
        tx.colorSpace = THREE.SRGBColorSpace;
        tx.anisotropy = 8;
        setTex(tx);
        continueRender(h);
      },
      undefined,
      () => continueRender(h),
    );
  }, [h, src]);
  return tex;
};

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
    (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "6px";
    c.fillText(l1, 20, 40);
    if (l2) {
      c.font = "700 40px 'JetBrains Mono'";
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.fillText(l2, 20, 130);
    }
  });

const Label: React.FC<{
  txt: string;
  sub?: string;
  anchor: [number, number, number];
  at: [number, number, number];
  o: number;
  w?: number;
  col?: string;
}> = ({ txt, sub, anchor, at, o, w = 1.6, col }) => {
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

const Picture: React.FC<{ tex: THREE.Texture | null; o: number; paper: string; z: number }> = ({ tex, o, paper, z }) => {
  if (!tex || o <= 0.01) return null;
  const img = tex.image as { width: number; height: number };
  const pad = 0.06;
  const iw = FRAME.w - pad * 2;
  const ih = FRAME.h - pad * 2;
  const k = Math.min(iw / img.width, ih / img.height);
  return (
    <group position={[0, 0, z]}>
      <mesh>
        <planeGeometry args={[FRAME.w, FRAME.h]} />
        <meshBasicMaterial color={paper} toneMapped={false} transparent opacity={o} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[img.width * k, img.height * k]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={o} />
      </mesh>
    </group>
  );
};

const GoldFrame: React.FC<{ glow: number; shots: Record<string, THREE.Texture | null>; which: string; swap: number }> = ({ glow, shots, which, swap }) => {
  const gold = { color: "#C9962F", metalness: 0.85, roughness: 0.28, emissive: GOLD, emissiveIntensity: 0.05 + glow * 0.35 } as const;
  const b = 0.1;
  const { w, h } = FRAME;
  const bars: [number, number, number, number][] = [
    [0, h / 2 + b / 2, w + b * 2, b],
    [0, -h / 2 - b / 2, w + b * 2, b],
    [-w / 2 - b / 2, 0, b, h],
    [w / 2 + b / 2, 0, b, h],
  ];
  const paper = which === "post" ? "#0B0B0B" : "#FFFDF7";
  return (
    <group position={[FRAME.x, FRAME.y, 0]} rotation={[0, 0.06, 0]}>
      {bars.map(([x, y, bw, bh], i) => (
        <group key={i} position={[x, y, 0]}>
          <mesh>
            <boxGeometry args={[bw, bh, 0.14]} />
            <meshStandardMaterial {...gold} />
          </mesh>
          <mesh position={[0, 0, 0.075]}>
            <boxGeometry args={[bw * (bw > bh ? 0.98 : 0.55), bh * (bh > bw ? 0.98 : 0.55), 0.03]} />
            <meshStandardMaterial color="#F0C766" metalness={0.9} roughness={0.22} emissive={GOLD} emissiveIntensity={0.1 + glow * 0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[w + b * 2, h + b * 2, 0.04]} />
        <meshStandardMaterial color="#1A1208" roughness={0.8} />
      </mesh>
      <Picture tex={shots[which]} o={swap} paper={paper} z={0.01} />
    </group>
  );
};

const Bars: React.FC<{ rise: number; dim: number }> = ({ rise, dim }) => {
  if (rise <= 0.01) return null;
  return (
    <group position={[-0.1, -1.2, 0.4]}>
      {[0.55, 0.85, 1.15].map((hh, i) => {
        const r = clamp01((rise - i * 0.15) / 0.55);
        const y = Math.max(0.01, hh * r);
        return (
          <mesh key={i} position={[(i - 1) * 0.28, y / 2, 0]}>
            <boxGeometry args={[0.2, y, 0.2]} />
            <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={0.5 * (1 - dim)} roughness={0.4} transparent opacity={1 - dim * 0.65} />
          </mesh>
        );
      })}
    </group>
  );
};

const screenTex = (off: boolean) =>
  canvasTex(512, 256, (c) => {
    c.fillStyle = off ? "#06090C" : "#0B1B16";
    c.fillRect(0, 0, 512, 256);
    c.font = "700 60px 'JetBrains Mono'";
    c.fillStyle = off ? "#3A4048" : CYAN;
    c.textBaseline = "middle";
    c.fillText(off ? "AGENTE · STOP" : "AGENTE", 36, 96);
    c.font = "700 30px 'JetBrains Mono'";
    c.fillStyle = off ? "#2A3038" : "rgba(61,220,151,0.6)";
    c.fillText(off ? "detenido" : "trabajando...", 36, 176);
  });

const idTex = () =>
  canvasTex(512, 320, (c) => {
    c.fillStyle = "#F4F6FA";
    c.fillRect(0, 0, 512, 320);
    c.fillStyle = "#14303F";
    c.fillRect(0, 0, 512, 70);
    c.font = "700 36px 'JetBrains Mono'";
    c.fillStyle = "#FFFFFF";
    c.textBaseline = "middle";
    c.fillText("ID", 28, 36);
    c.fillStyle = "#C9D3DC";
    c.fillRect(28, 100, 120, 150);
    c.fillStyle = "#14303F";
    c.font = "700 34px 'JetBrains Mono'";
    c.fillText("agente-01", 172, 130);
    c.font = "700 24px 'JetBrains Mono'";
    c.fillStyle = "#5A6A78";
    c.fillText("una identidad", 172, 190);
    c.fillText("por agente", 172, 226);
  });

const LOG = ["leer correo", "abrir ticket", "resumen ok", "pedir permiso", "editar doc", "enviar borrador", "cerrar tarea", "leer agenda"];
const logTex = () =>
  canvasTex(512, 1024, (c) => {
    c.fillStyle = "#F7F4EC";
    c.fillRect(0, 0, 512, 1024);
    c.font = "700 30px 'JetBrains Mono'";
    c.textBaseline = "middle";
    for (let i = 0; i < 16; i++) {
      c.fillStyle = "#8A96A2";
      c.fillText(`10:${String(10 + i * 3).padStart(2, "0")}`, 24, 40 + i * 62);
      c.fillStyle = "#14303F";
      c.fillText(LOG[i % LOG.length], 150, 40 + i * 62);
    }
  });

const Agent: React.FC<{ t: number; off: number; id: number; access: number; log: number }> = ({ t, off, id, access, log }) => {
  const idX = -0.55 + (1 - id) * -1.2 + log * 1.25;
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.05, 1.15, 0.8, 5, 0.09), []);
  const scrOn = useMemo(() => screenTex(false), []);
  const scrOff = useMemo(() => screenTex(true), []);
  const idT = useMemo(() => idTex(), []);
  const logT = useMemo(() => {
    const tx = logTex();
    tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(1, 0.5);
    return tx;
  }, []);
  logT.offset.y = -t * 0.06;
  const live = 1 - off;
  const blink = 0.6 + 0.4 * Math.sin(t * 4);
  const portCol = (i: number) => (i === 1 ? CYAN : access > 0.5 ? RED : "#7E8A96");
  return (
    <group position={AGENT} rotation={[0, -0.25, 0]}>
      <mesh geometry={bodyGeo}>
        <meshStandardMaterial color="#2C4252" roughness={0.36} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.16, 0.405]}>
        <planeGeometry args={[0.82, 0.41]} />
        <meshBasicMaterial map={off > 0.5 ? scrOff : scrOn} toneMapped={false} />
      </mesh>
      {[-0.3, -0.15, 0].map((x, i) => (
        <mesh key={x} position={[x, -0.32, 0.405]}>
          <circleGeometry args={[0.035, 20]} />
          <meshBasicMaterial color={off > 0.5 ? "#30363C" : i === 0 ? CYAN : `rgba(61,220,151,${blink})`} toneMapped={false} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0.12 + i * 0.13, -0.32, 0.41]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
            <meshStandardMaterial
              color={portCol(i)}
              emissive={portCol(i)}
              emissiveIntensity={access > 0.05 ? 0.9 * live : 0.1}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}
      {id > 0.01 && log < 0.99 ? (
        <group position={[idX, 0.05, 0.62]} rotation={[0, 0.35, 0]}>
          <mesh>
            <boxGeometry args={[0.52, 0.33, 0.015]} />
            <meshStandardMaterial color="#DDE3E8" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.009]}>
            <planeGeometry args={[0.5, 0.31]} />
            <meshBasicMaterial map={idT} toneMapped={false} />
          </mesh>
        </group>
      ) : null}
      {log > 0.01 ? (
        <group position={[-0.95, 0.15 + (1 - log) * -0.4, 0.15]} rotation={[0, 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.55, 1.05, 0.03]} />
            <meshStandardMaterial color="#14303F" roughness={0.5} transparent opacity={log} />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.5, 1.0]} />
            <meshBasicMaterial map={logT} toneMapped={false} transparent opacity={log} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

const Lever: React.FC<{ pull: number; hot: number; t: number }> = ({ pull, hot, t }) => {
  const a = 0.25 - pull * 1.2;
  const knob: [number, number, number] = [-Math.sin(a) * 0.53, 0.24 + Math.cos(a) * 0.53, 0];
  return (
    <group position={LEVER} rotation={[0, -0.2, 0]}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.5, 0.24, 0.42]} />
        <meshStandardMaterial color="#2C4252" roughness={0.4} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.245, 0]}>
        <boxGeometry args={[0.34, 0.01, 0.07]} />
        <meshBasicMaterial color="#05080A" />
      </mesh>
      {[-0.15, -0.05, 0.05, 0.15].map((x, i) => (
        <mesh key={x} position={[x, 0.245, 0.16]}>
          <boxGeometry args={[0.07, 0.008, 0.06]} />
          <meshBasicMaterial color={i % 2 ? "#111" : "#FFC83A"} />
        </mesh>
      ))}
      <group position={[0, 0.24, 0]} rotation={[0, 0, a]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.022, 0.028, 0.5, 14]} />
          <meshStandardMaterial color="#C5CDD4" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.53, 0]}>
          <sphereGeometry args={[0.075, 24, 24]} />
          <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.25 + hot * 0.6} roughness={0.3} />
        </mesh>
      </group>
      <Label txt="FRENO" sub="de emergencia" anchor={knob} at={[0.14, 0.5, 0.05]} o={win(t, T.freno + 0.2, T.nadella - 0.1)} w={0.55} col={RED} />
      <Label txt="PERSONA" sub="autorizada" anchor={knob} at={[0.18, 0.92, 0.1]} o={win(t, T.tirar + 0.5, T.empresa)} w={0.5} col="#FF8A8A" />
    </group>
  );
};

type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [3.05, -0.3, 2.75], look: [2.35, -0.6, 0.45], d: 0 },
  { at: 0.05, pos: [2.85, -0.35, 2.45], look: [2.35, -0.58, 0.45], d: 2.4 },
  { at: T.nadella - 0.1, pos: [-1.6, 0.4, 7.0], look: [-1.7, 0.35, 0], d: 1.0 },
  { at: T.blog, pos: [-1.65, 0.38, 6.6], look: [-1.7, 0.35, 0], d: 1.2 },
  { at: T.renacimiento, pos: [-1.1, 0.7, 7.1], look: [-1.65, 0.38, 0], d: 1.4 },
  { at: T.peste, pos: [-2.25, 0.15, 6.9], look: [-1.7, 0.32, 0], d: 1.3 },
  { at: T.admite, pos: [-1.7, 0.35, 5.9], look: [-1.7, 0.35, 0], d: 1.1 },
  { at: T.medirla, pos: [-0.85, 0.15, 6.6], look: [-0.9, -0.2, 0], d: 1.2 },
  { at: T.riesgo, pos: [2.05, 0.1, 4.6], look: [1.45, -0.35, 0], d: 1.4 },
  { at: T.identidad, pos: [1.2, 0.0, 3.8], look: [1.15, -0.35, 0.45], d: 1.0 },
  { at: T.acceso, pos: [2.1, -0.25, 3.3], look: [1.6, -0.65, 0.3], d: 1.0 },
  { at: T.registro, pos: [1.0, 0.15, 4.1], look: [0.85, -0.2, 0.2], d: 1.1 },
  { at: T.freno2 - 0.1, pos: [3.0, -0.2, 3.3], look: [2.62, -0.6, 0.45], d: 1.1 },
  { at: T.empresa, pos: [1.6, 0.45, 8.0], look: [1.5, -0.4, 0], d: 1.6 },
  { at: T.sigueme, pos: [1.55, 0.35, 7.5], look: [1.5, -0.38, 0], d: 1.8 },
];

const CamRig: React.FC = () => {
  const { camera } = useThree();
  const { t } = useT();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at) i = k;
  const s = SHOTS[i];
  const prev = SHOTS[Math.max(0, i - 1)];
  const k = s.d ? io(t, s.at, s.d) : 1;
  const p = s.d ? lerp3(prev.pos, s.pos, k) : s.pos;
  const l = s.d ? lerp3(prev.look, s.look, k) : s.look;
  const pull = t >= T.tirar ? Math.max(0, 1 - (t - T.tirar) / 0.35) : 0;
  const shake = Math.sin(t * 70) * 0.025 * pull;
  const br = [Math.sin(t * 0.6) * 0.06, Math.cos(t * 0.8) * 0.05, 0];
  camera.position.set(p[0] + br[0] + shake, p[1] + br[1], p[2]);
  camera.lookAt(new THREE.Vector3(...l));
  (camera as THREE.PerspectiveCamera).fov = 40;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

const World: React.FC<{ shots: Record<string, THREE.Texture | null> }> = ({ shots }) => {
  const { t } = useT();
  const which = t < T.blog ? "post" : t < T.admite ? "cabecera" : "dudas";
  const swapAt = [T.blog, T.admite].filter((x) => t >= x).pop() ?? 0;
  const swap = swapAt ? io(t, swapAt, 0.35) : 1;
  const glow = t >= T.renacimiento && t < T.peste ? io(t, T.renacimiento, 0.6) : 0;
  const plague = t >= T.peste && t < T.admite ? io(t, T.peste, 0.5) : 0;
  const rise = t < T.medirla ? 0 : io(t, T.medirla, 1.0);
  const dim = t < T.medirla + 1.6 ? 0 : io(t, T.medirla + 1.6, 0.6);
  const gone = t < T.identidad ? 0 : io(t, T.identidad, 0.5);
  const id = t < T.identidad ? 0 : io(t, T.identidad - 0.1, 0.6);
  const access = t < T.acceso ? 0 : io(t, T.acceso + 0.2, 0.3);
  const log = t < T.registro ? 0 : io(t, T.registro - 0.1, 0.6);
  const pull = t < T.tirar - 0.05 ? 0 : io(t, T.tirar - 0.05, 0.6);
  const off = pull > 0.9 ? 1 : 0;
  const hot = t < T.freno + 0.3 ? 0 : t < T.nadella ? 1 : t >= T.freno2 ? 1 : 0;
  const amb = 0.6 * (1 - plague * 0.45);
  return (
    <>
      <color attach="background" args={[BG]} />
      <ambientLight intensity={amb} />
      <directionalLight position={[3, 5, 6]} intensity={1.6 * (1 - plague * 0.5)} />
      <directionalLight position={[-4, 2, -3]} intensity={1.1} color={plague > 0.1 ? "#FF6A5A" : "#7FDBDA"} />
      <pointLight position={[FRAME.x, FRAME.y + 0.2, 1.6]} intensity={glow * 2.2} color="#FFD27A" distance={4} />
      <pointLight position={[FRAME.x - 0.4, FRAME.y, 1.2]} intensity={plague * 1.8} color="#FF4A3A" distance={4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]}>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color="#07141C" roughness={0.95} />
      </mesh>
      <GoldFrame glow={glow} shots={shots} which={which} swap={swap} />
      <Bars rise={rise * (1 - gone)} dim={dim} />
      <Agent t={t} off={off} id={id} access={access} log={log} />
      <Lever pull={pull} hot={hot} t={t} />
      <Label txt="@SATYANADELLA" sub="CEO de Microsoft" anchor={[-2.55, 0.97, 0.1]} at={[-2.85, 1.45, 0.1]} o={win(t, T.nadella + 0.2, T.blog)} w={1.5} col={CYAN} />
      <Label txt="SU BLOG" sub="27 dic 2026" anchor={[-2.55, 0.97, 0.1]} at={[-2.85, 1.45, 0.1]} o={win(t, T.blog + 0.2, T.renacimiento)} w={1.2} col={CYAN} />
      <Label txt="DAVID · MONA LISA" sub="la decada de 1500" anchor={[-0.85, 1.02, 0.1]} at={[-2.75, 1.5, 0.1]} o={win(t, T.renacimiento + 0.4, T.peste)} w={1.75} col={GOLD} />
      <Label txt="PESTE Y GUERRAS" anchor={[-2.6, -0.3, 0.1]} at={[-2.8, -0.75, 0.1]} o={win(t, T.peste + 0.2, T.admite)} w={1.6} col={RED} />
      <Label txt="SUS PALABRAS" sub="en su blog" anchor={[-2.5, -0.33, 0.1]} at={[-2.7, -0.6, 0.1]} o={win(t, T.admite + 0.3, T.medirla)} w={1.25} />
      <Label txt="NO SOLO" sub="benchmarks" anchor={[-0.38, -0.62, 0.4]} at={[-1.75, -0.9, 0.4]} o={win(t, T.medirla + 0.6, T.riesgo)} w={1.3} col={CYAN} />
      <Label txt="RIESGO INTERNO" anchor={[1.5, 0.15, 0.3]} at={[0.7, 0.55, 0.3]} o={win(t, T.riesgo + 0.2, T.identidad)} w={1.5} col={RED} />
      <Label txt="IDENTIDAD" anchor={[0.9, -0.25, 0.75]} at={[0.78, 0.2, 0.7]} o={win(t, T.identidad + 0.3, T.acceso)} w={1.0} col={CYAN} />
      <Label txt="ACCESO JUSTO" anchor={[1.82, -0.76, 0.45]} at={[1.1, -1.0, 0.7]} o={win(t, T.acceso + 0.3, T.registro)} w={1.0} col={CYAN} />
      <Label txt="REGISTRO" sub="que se puede leer" anchor={[0.6, 0.25, 0.3]} at={[0.75, 0.32, 0.45]} o={win(t, T.registro + 0.4, T.freno2 - 0.1)} w={0.95} col={CYAN} />
      <CamRig />
    </>
  );
};

const chunks = (() => {
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  timing.words.forEach((w, i) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 24 || cur[0].line !== w.line)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w) && i < timing.words.length - 1) {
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
    <Abs key={i} style={{ top: 290, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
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

const Credit: React.FC = () => {
  const { t } = useT();
  const txt =
    t >= T.nadella && t < T.blog
      ? "Captura del post en X (vía Nitter)"
      : t >= T.blog && t < T.riesgo
        ? "Captura del blog de Satya Nadella"
        : "";
  if (!txt) return null;
  return <Abs style={{ left: 40, top: 1470, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>{txt}</Abs>;
};

const Grain: React.FC = () => {
  const { frame, t } = useT();
  const fade = t > timing.duration ? clamp01((t - timing.duration) / 0.8) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(232,180,74,0.07) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr-nadella">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr-nadella)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};

export const NadellaReel: React.FC = () => {
  const fonts = useFonts();
  const post = useShot("nadella/post-card.png");
  const cabecera = useShot("nadella/blog-cabecera.png");
  const dudas = useShot("nadella/blog-dudas.png");
  const shots = { post, cabecera, dudas };
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: SHOTS[0].pos, fov: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World shots={shots} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      <Abs style={{ right: 40, top: 1470, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Credit />
      <Captions />
      <Grain />
    </AbsoluteFill>
  );
};
