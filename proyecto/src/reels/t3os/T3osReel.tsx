// Reel speedy: t3os, el sistema de Theo para agentes (2026-12-28).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, norm, useT } from "../../kit/motion";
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
  theo: A("theo"),
  t3os: A("t3os"),
  usuario: A("usuario"),
  ubuntu: A("ubuntu"),
  ordenador: A("ordenador"),
  sobra: A("sobra"),
  borra: A("borra"),
  setenta: A("70"),
  triple: A("triple"),
  cifras: A("cifras"),
  alpha: A("alpha"),
  amigo: A("amigo"),
  instalarías: A("instalarías"),
  sigueme: A("sígueme"),
};

const BG = "#0A1A24";
const CYAN = "#3DDC97";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  theo: CYAN,
  t3os: CYAN,
  agente: CYAN,
  ubuntu: CYAN,
  "70": CYAN,
  triple: CYAN,
  disco: AMBER,
  alpha: AMBER,
  ordenador: AMBER,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts t3os"));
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
    const loader = new THREE.TextureLoader();
    loader.load(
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

const Tower: React.FC<{
  t: number;
  open: number;
  wipe: number;
  screens: number;
  dim: number;
  shot: THREE.Texture | null;
  inner: THREE.Texture | null;
}> = ({ t, open, wipe, screens, dim, shot, inner }) => {
  const glassGeo = useMemo(() => new RoundedBoxGeometry(0.04, 1.85, 1.22, 3, 0.02), []);
  const shell = { color: "#2C4252", roughness: 0.36, metalness: 0.42 } as const;
  const led = 0.55 + 0.45 * Math.sin(t * 3.2);
      const diskX = 0.15 + wipe * 1.15;
  return (
    <group rotation={[0, -0.32, 0]}>
      <mesh position={[-0.58, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 2.15, 1.42]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[1.22, 0.06, 1.42]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh position={[0, -1.05, 0]} castShadow>
        <boxGeometry args={[1.22, 0.06, 1.42]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh position={[0, 0, -0.68]} castShadow>
        <boxGeometry args={[1.22, 2.15, 0.06]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh position={[0, 0, 0.72]}>
        <boxGeometry args={[1.05, 1.95, 0.04]} />
        <meshStandardMaterial color="#1A2A36" roughness={0.42} metalness={0.25} />
      </mesh>
      {[-0.55, -0.35, -0.15, 0.05, 0.25, 0.45].map((y) => (
        <mesh key={y} position={[0, y, 0.75]}>
          <boxGeometry args={[0.72, 0.035, 0.02]} />
          <meshStandardMaterial color="#2A3C4A" roughness={0.4} metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[0.38, 0.82, 0.75]}>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={led * 1.6} roughness={0.3} />
      </mesh>
      {[-0.42, 0.42].map((x) =>
        [-0.48, 0.48].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -1.14, z]}>
            <cylinderGeometry args={[0.07, 0.08, 0.08, 16]} />
            <meshStandardMaterial color="#0C141C" roughness={0.7} />
          </mesh>
        )),
      )}
      {open < 0.98 ? (
        <mesh geometry={glassGeo} position={[0.64, 0.02, 0]}>
          <meshStandardMaterial color="#8ECAE0" roughness={0.12} metalness={0.15} transparent opacity={0.34 * (1 - open)} />
        </mesh>
      ) : null}
      <mesh position={[-0.28, 0.12, 0.02]} rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.05, 1.35, 0.95]} />
        <meshStandardMaterial color="#1E6B45" roughness={0.5} />
      </mesh>
      <mesh position={[-0.22, 0.38, 0.05]}>
        <boxGeometry args={[0.08, 0.28, 0.28]} />
        <meshStandardMaterial color="#12161C" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[diskX, -0.42, 0.12]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.08, 0.28, 0.72]} />
        <meshStandardMaterial color={wipe > 0.85 ? "#3A2220" : "#C5CDD4"} metalness={0.8} roughness={0.28} />
      </mesh>
      {shot ? (
        <mesh position={[0, 0.12, 0.76]}>
          <planeGeometry args={[0.98, 0.78]} />
          <meshBasicMaterial map={shot} toneMapped={false} />
        </mesh>
      ) : null}
      {[0, 1, 2].map((i) => {
        const rise = clamp01((screens - i * 0.18) / 0.45);
        const y = -0.15 + i * 0.42 + (1 - rise) * -0.8;
        return (
          <group key={i} position={[0.62, y, -0.12 + i * 0.06]} visible={rise > 0.02}>
            <mesh>
              <boxGeometry args={[0.04, 0.32, 0.5]} />
              <meshStandardMaterial color="#0E1820" roughness={0.4} />
            </mesh>
            <mesh position={[0.03, 0, 0]}>
              <planeGeometry args={[0.46, 0.28]} />
              {inner ? (
                <meshBasicMaterial map={inner} toneMapped={false} transparent opacity={rise * (1 - dim * 0.55)} />
              ) : (
                <meshBasicMaterial color={CYAN} transparent opacity={0.35 * rise} />
              )}
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const Laptop: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.01) return null;
  return (
    <group position={[-0.55, -0.82, 1.25]} rotation={[0, 0.2, 0]} scale={0.85}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[1.15, 0.05, 0.78]} />
        <meshStandardMaterial color="#8E99A4" roughness={0.35} metalness={0.6} transparent opacity={o} />
      </mesh>
      <mesh position={[0, 0.38, -0.36]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[1.15, 0.72, 0.04]} />
        <meshStandardMaterial color="#6E7A86" roughness={0.32} metalness={0.55} transparent opacity={o} />
      </mesh>
      <mesh position={[0, 0.4, -0.33]} rotation={[-0.35, 0, 0]}>
        <planeGeometry args={[1.02, 0.6]} />
        <meshBasicMaterial color="#12181E" transparent opacity={o} />
      </mesh>
    </group>
  );
};

const Lock: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.01) return null;
  return (
    <group position={[1.15, -0.15, 0.55]}>
      <mesh>
        <boxGeometry args={[0.28, 0.22, 0.12]} />
        <meshStandardMaterial color="#C9A15A" metalness={0.7} roughness={0.3} transparent opacity={o} />
      </mesh>
      <mesh position={[0.08, 0.2, 0]} rotation={[0, 0, -0.7]}>
        <torusGeometry args={[0.1, 0.025, 10, 24, Math.PI]} />
        <meshStandardMaterial color="#E2C48A" metalness={0.75} roughness={0.28} transparent opacity={o} />
      </mesh>
    </group>
  );
};

type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [1.7, 0.35, 5.7], look: [0, 0.02, 0], d: 0 },
  { at: 0.05, pos: [1.35, 0.25, 5.15], look: [0, 0.06, 0], d: 2.6 },
  { at: T.t3os, pos: [0.85, 0.15, 4.55], look: [-0.05, 0.08, 0.35], d: 1.5 },
  { at: T.usuario, pos: [2.55, 0.28, 5.0], look: [0.25, 0.02, 0], d: 1.4 },
  { at: T.ubuntu, pos: [2.85, 0.45, 4.85], look: [0.2, 0.0, 0], d: 1.5 },
  { at: T.ordenador, pos: [-0.2, 0.15, 7.3], look: [-0.25, -0.2, 0.55], d: 1.5 },
  { at: T.sobra, pos: [2.45, -0.05, 4.9], look: [0.45, -0.28, 0.05], d: 1.3 },
  { at: T.setenta, pos: [1.45, 0.4, 5.5], look: [0, 0.1, 0], d: 1.4 },
  { at: T.triple, pos: [2.7, 0.32, 4.8], look: [0.35, 0.12, 0], d: 1.3 },
  { at: T.cifras, pos: [1.85, 0.42, 5.4], look: [0.08, 0.08, 0], d: 1.4 },
  { at: T.alpha, pos: [2.55, 0.05, 4.9], look: [0.55, -0.12, 0.2], d: 1.3 },
  { at: T.amigo, pos: [1.35, 0.55, 6.5], look: [0, 0.04, 0], d: 1.6 },
  { at: T.instalarías, pos: [1.55, 0.35, 5.7], look: [0.02, 0.08, 0], d: 1.4 },
  { at: T.sigueme, pos: [1.75, 0.22, 5.15], look: [0, 0.1, 0], d: 1.8 },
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
  const br = [Math.sin(t * 0.6) * 0.06, Math.cos(t * 0.8) * 0.05, 0];
  camera.position.set(p[0] + br[0], p[1] + br[1], p[2]);
  camera.lookAt(new THREE.Vector3(...l));
  (camera as THREE.PerspectiveCamera).fov = 40;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

const World: React.FC<{ shot: THREE.Texture | null; inner: THREE.Texture | null }> = ({ shot, inner }) => {
  const { t } = useT();
  const open = io(t, T.usuario - 0.15, 1.1);
  const wipe = io(t, T.borra - 0.1, 1.3);
  const screens = t < T.triple - 0.2 ? 0 : io(t, T.triple - 0.15, 1.2);
  const dim = t < T.cifras ? 0 : io(t, T.cifras, 0.6);
  const lap = t < T.ordenador - 0.2 ? 0 : t > T.sobra + 0.8 ? 1 - io(t, T.sobra + 0.8, 0.4) : io(t, T.ordenador - 0.15, 0.4);
  const lock = t < T.alpha ? 0 : io(t, T.alpha, 0.4);
  const cool = t >= T.cifras && t < T.amigo ? 0.72 : 1;
  return (
    <>
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.55 * cool} />
      <directionalLight position={[3, 5, 6]} intensity={1.7 * cool} />
      <directionalLight position={[-4, 2, -3]} intensity={1.15} color="#7FDBDA" />
      <pointLight position={[0.55, 0.15, 0.2]} intensity={open > 0.4 ? 0.7 : 0.15} color="#D7F6EA" distance={2.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.22, 0]} receiveShadow>
        <circleGeometry args={[6, 48]} />
        <meshStandardMaterial color="#07141C" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, -1.2, 0]}>
        <circleGeometry args={[1.15, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} />
      </mesh>
      <Tower t={t} open={open} wipe={wipe} screens={screens} dim={dim} shot={shot} inner={inner} />
      <Laptop o={lap} />
      <Lock o={lock} />
      <Label txt="PC DE SOBRA" anchor={[0.15, 0.95, 0.55]} at={[0.28, 0.55, 0.4]} o={clamp01((t - T.theo - 0.4) / 0.3) * (t < T.t3os ? 1 : 0)} w={1.25} />
      <Label txt="T3OS" sub="captura del tuit" anchor={[-0.35, -0.05, 0.78]} at={[0.2, -0.42, 0.5]} o={t >= T.t3os && t < T.usuario ? 1 : 0} w={1.1} col={CYAN} />
      <Label txt="UBUNTU 26.04" anchor={[0.2, 0.3, 0.2]} at={[0.35, -0.15, 0.1]} o={t >= T.ubuntu && t < T.ordenador ? 1 : 0} w={1.4} col={CYAN} />
      <Label txt="TU ORDENADOR" anchor={[-0.35, -0.45, 1.15]} at={[-0.15, -0.15, 0.9]} o={lap} w={1.25} col={AMBER} />
      <Label txt="DISCO" sub="se borra" anchor={[0.85, -0.35, 0.15]} at={[0.15, -0.85, 0.15]} o={wipe > 0.2 && t < T.setenta ? 1 : 0} w={1.05} col={AMBER} />
      <Label txt="SEGUN THEO" anchor={[0.15, 0.1, 0.4]} at={[0.25, -0.4, 0.25]} o={t >= T.setenta && t < T.triple ? 1 : 0} w={1.3} col={CYAN} />
      <Label txt="SIN PRUEBA" sub="independiente" anchor={[0.2, 0.2, 0.25]} at={[0.3, -0.3, 0.15]} o={t >= T.cifras && t < T.alpha ? 1 : 0} w={1.35} />
      <Label txt="ALPHA" anchor={[1.05, 0.05, 0.55]} at={[0.35, 0.4, 0.35]} o={lock} w={0.95} col={AMBER} />
      <Label txt="SIN CIFRAR" anchor={[0.7, -0.35, 0.15]} at={[0.15, -0.8, 0.15]} o={lock} w={1.2} col={AMBER} />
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
    if (/[.?!,]$/.test(w.w) && i < timing.words.length - 1) {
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

const Figure: React.FC = () => {
  const { t } = useT();
  if (t < T.setenta - 0.15 || t > T.triple) return null;
  const n = Math.round(70 * io(t, T.setenta - 0.15, 0.75));
  return (
    <Abs style={{ top: 1180, left: 0, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 120, color: "#fff" }}>
      {n}
      <span style={{ fontSize: 42, color: "rgba(255,255,255,0.6)" }}> %</span>
    </Abs>
  );
};

const Grain: React.FC = () => {
  const { frame, t } = useT();
  const fade = t > timing.duration ? clamp01((t - timing.duration) / 0.8) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(61,220,151,0.08) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr-t3os">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr-t3os)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};

export const T3osReel: React.FC = () => {
  const fonts = useFonts();
  const shot = useShot("t3os/tweet-web.jpg");
  const inner = useShot("t3os/tweet-readme.jpg");
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [1.7, 0.35, 5.7], fov: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World shot={shot} inner={inner} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      <Abs style={{ right: 40, top: 1470, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Abs style={{ left: 40, top: 1470, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>Captura del tuit</Abs>
      <Captions />
      <Figure />
      <Grain />
    </AbsoluteFill>
  );
};
