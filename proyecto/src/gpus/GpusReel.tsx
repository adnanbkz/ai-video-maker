// Reel "Las empresas no meten tu IA en una gráfica" (cómo se reparte una IA gigante entre varias GPUs), 2026-12-15.
// Voz de Adnan. Estilo speedy variante C sin imagen IA (gancho directamente en 3D), fondo azul petróleo + viñeta + grano,
// subtítulos arriba con caja de selección, mascota abajo, cámara que no para.
// Escenas ancladas a las frases reales de la grabación (src/gpus.timing.json). Base de código: src/plc/PlcReel.tsx.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timing from "../gpus.timing.json";

type Wd = { w: string; start: number; end: number; line: number };
const WORDS = (timing as any).words as Wd[];
export const DURATION = (timing as any).duration + 0.9;
const L: number[] = [];
WORDS.forEach((w) => {
  if (L[w.line] === undefined) L[w.line] = w.start;
});
const A = (word: string, n = 0) => {
  const alts = word.split("|").map(norm);
  const hits = WORDS.filter((x) => alts.includes(norm(x.w)));
  if (!hits[n]) throw new Error("Palabra no encontrada: " + word + " #" + n);
  return hits[n].start;
};

const BLUE = "#4DA3FF";
const CYAN = "#22D3EE";
const GREEN = "#3DDC97";
const RED = "#FF4D5E";
const AMBER = "#FFB547";
const BG = "#0A1A24";
const KEY: Record<string, string> = {
  ia: CYAN,
  ocho: RED,
  tortuga: RED,
  "3.1": CYAN,
  "810": AMBER,
  h100: BLUE,
  "80": BLUE,
  "640": AMBER,
  capas: CYAN,
  troceando: CYAN,
  directos: GREEN,
  "18": RED,
  lenta: RED,
  segunda: CYAN,
  mitad: CYAN,
  sola: GREEN,
  mezclar: CYAN,
  "16": GREEN,
  vuela: GREEN,
  amigo: CYAN,
};
// un color por gráfica (los trozos de cada capa)
const HUES = ["#22D3EE", "#4DA3FF", "#8B7CFF", "#C77DFF", "#FF7AC6", "#FFB547", "#3DDC97", "#7CF2D5"];

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

const SC = {
  hook: [0, L[1]],
  nums: [L[1], L[2]],
  layers: [L[2], L[3]],
  slice: [L[3], L[4]],
  tensor: [L[4], L[5]],
  pipe: [L[5], L[8]],
  mix: [L[8], L[9]],
  fly: [L[9], L[10]],
  end: [L[10], 999],
} as const;
type SN = keyof typeof SC;
const sceneAt = (t: number): SN => {
  let cur: SN = "hook";
  (Object.keys(SC) as SN[]).forEach((k) => {
    if (t >= SC[k][0] - 0.02) cur = k;
  });
  return cur;
};

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts gpus"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("700 30px 'JetBrains Mono'"), document.fonts.load("800 104px 'JetBrains Mono'"), document.fonts.load("700 60px 'JetBrains Mono'"), document.fonts.load("800 220px Inter")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// =====================================================================================
// piezas 3D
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
    c.font = "800 104px 'JetBrains Mono'";
    c.fillStyle = col;
    c.textBaseline = "top";
    (c as any).letterSpacing = "6px";
    c.shadowColor = "rgba(0,0,0,0.8)";
    c.shadowBlur = 14;
    c.fillText(l1, 20, 30);
    if (l2) {
      c.font = "700 60px 'JetBrains Mono'";
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.fillText(l2, 20, 165);
    }
  });

const Label: React.FC<{ txt: string; sub?: string; anchor: V3; at: V3; o: number; w?: number; col?: string; left?: boolean }> = ({ txt, sub, anchor, at, o, w = 1.6, col, left }) => {
  const tex = useMemo(() => labelTex(txt, sub, col), [txt, sub, col]);
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] + (left ? 0.04 : -0.04), at[1], at[2])]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthTest: false }));
  }, [anchor, at, left]);
  if (o <= 0.01) return null;
  (line.material as THREE.LineBasicMaterial).opacity = 0.85 * o;
  return (
    <group renderOrder={10}>
      <primitive object={line} />
      <mesh position={anchor} renderOrder={11}>
        <sphereGeometry args={[0.03 * (w / 1.6) + 0.01, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={o} depthTest={false} />
      </mesh>
      <sprite position={[at[0] + (left ? -w / 2 : w / 2), at[1] - w * 0.06, at[2]]} scale={[w, w / 4, 1]} renderOrder={12}>
        <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
      </sprite>
    </group>
  );
};

// texto suelto (sprite) para cifras grandes
const bigTex = (s: string, col: string, sub?: string) =>
  canvasTex(1024, 384, (c) => {
    c.textAlign = "center";
    c.shadowColor = "rgba(0,0,0,0.7)";
    c.shadowBlur = 20;
    c.font = "800 220px Inter";
    c.fillStyle = col;
    c.fillText(s, 512, 230);
    if (sub) {
      c.font = "700 64px 'JetBrains Mono'";
      c.fillStyle = "rgba(255,255,255,0.8)";
      (c as any).letterSpacing = "8px";
      c.fillText(sub, 512, 340);
    }
  });
const Big: React.FC<{ s: string; col: string; sub?: string; pos: V3; w: number; o: number }> = ({ s, col, sub, pos, w, o }) => {
  const tex = useMemo(() => bigTex(s, col, sub), [s, col, sub]);
  useEffect(() => () => tex.dispose(), [tex]);
  if (o <= 0.01) return null;
  return (
    <sprite position={pos} scale={[w, (w * 384) / 1024, 1]} renderOrder={20}>
      <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
    </sprite>
  );
};

const stampTex = (s: string, col: string) =>
  canvasTex(1024, 256, (c) => {
    c.strokeStyle = col;
    c.lineWidth = 14;
    c.fillStyle = col + "22";
    c.beginPath();
    (c as any).roundRect(14, 14, 996, 228, 40);
    c.fill();
    c.stroke();
    c.font = "800 128px Inter";
    c.fillStyle = col;
    c.textAlign = "center";
    c.fillText(s, 512, 175);
  });
const Stamp: React.FC<{ s: string; col: string; pos: V3; w: number; o: number; rot?: number }> = ({ s, col, pos, w, o, rot = 0 }) => {
  const tex = useMemo(() => stampTex(s, col), [s, col]);
  if (o <= 0.01) return null;
  const k = 1.25 - 0.25 * clamp01(o);
  return (
    <sprite position={pos} scale={[w * k, (w * k) / 4, 1]} renderOrder={25}>
      <spriteMaterial map={tex} transparent opacity={clamp01(o)} depthTest={false} rotation={rot} />
    </sprite>
  );
};

const Glow: React.FC<{ color: string; pos: V3; size: number; o: number }> = ({ color, pos, size, o }) => {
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

const Tube: React.FC<{ pts: V3[]; r: number; color: string; o?: number; emissive?: number }> = ({ pts, r, color, o = 1, emissive = 0.6 }) => {
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(c, Math.max(32, pts.length * 2), r, 8, false);
  }, [pts, r]);
  useEffect(() => () => geo.dispose(), [geo]);
  if (o <= 0.01) return null;
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissive} transparent opacity={o} roughness={0.4} />
    </mesh>
  );
};


// =====================================================================================
// piezas 3D propias
// =====================================================================================
// Gráfica tipo H100 (módulo SXM visto de cerca): placa oscura, chip central y 4 memorias HBM. Tumbada en el plano XZ.
const GpuCard: React.FC<{ pos?: V3; rot?: V3; scale?: number; hue?: string; glow?: number; bad?: number; o?: number }> = ({
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  scale = 1,
  hue = CYAN,
  glow = 0.3,
  bad = 0,
  o = 1,
}) => {
  const board = useMemo(() => new RoundedBoxGeometry(0.34, 0.03, 0.42, 3, 0.012), []);
  if (o <= 0.01) return null;
  const col = bad > 0.5 ? RED : hue;
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh geometry={board}>
        <meshStandardMaterial color="#14241D" roughness={0.55} metalness={0.2} transparent={o < 1} opacity={o} />
      </mesh>
      {/* chip */}
      <mesh position={[0, 0.03, -0.01]}>
        <boxGeometry args={[0.13, 0.03, 0.13]} />
        <meshStandardMaterial color="#1A1D22" roughness={0.3} metalness={0.6} emissive={col} emissiveIntensity={glow} transparent={o < 1} opacity={o} />
      </mesh>
      <mesh position={[0, 0.046, -0.01]}>
        <boxGeometry args={[0.1, 0.002, 0.1]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.4 + glow * 1.6} transparent opacity={o * 0.9} />
      </mesh>
      {/* memorias HBM */}
      {[-0.095, 0.095].map((x) =>
        [-0.045, 0.025].map((z) => (
          <mesh key={x + "_" + z} position={[x, 0.028, z - 0.01]}>
            <boxGeometry args={[0.04, 0.025, 0.06]} />
            <meshStandardMaterial color="#2A2F37" roughness={0.4} metalness={0.5} transparent={o < 1} opacity={o} />
          </mesh>
        )),
      )}
      {/* conectores dorados */}
      <mesh position={[0, 0.017, 0.185]}>
        <boxGeometry args={[0.28, 0.004, 0.03]} />
        <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.25} transparent={o < 1} opacity={o} />
      </mesh>
      {glow > 0.05 ? <Glow color={col} pos={[0, 0.08, -0.01]} size={0.35} o={Math.min(1, glow) * 0.6 * o} /> : null}
    </group>
  );
};

// posiciones de las 8 gráficas dentro de un servidor (rejilla 4×2, tumbadas)
const CARD_POS: V3[] = [...Array(8)].map((_, i) => [-0.57 + (i % 4) * 0.38, 0.1, i < 4 ? -0.23 : 0.23]);

// servidor: bandeja con 8 gráficas, tapa de cristal y, si toca, el cableado directo (NVLink) entre ellas
const Server: React.FC<{
  pos: V3;
  t: number;
  o?: number;
  hues?: string[];
  glow?: number;
  link?: number;
  bad?: number;
  label?: string;
  labelO?: number;
  labelLeft?: boolean;
}> = ({ pos, t, o = 1, hues, glow = 0.25, link = 0, bad = 0, label, labelO = 0, labelLeft }) => {
  const base = useMemo(() => new RoundedBoxGeometry(1.62, 0.12, 1.0, 4, 0.04), []);
  const lid = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.62, 0.42, 1.0)), []);
  const ring = useMemo<V3[]>(() => {
    const r: V3[] = [];
    [0, 1, 2, 3, 7, 6, 5, 4].forEach((i) => r.push([CARD_POS[i][0], 0.17, CARD_POS[i][2] * 0.55]));
    r.push(r[0]);
    return r;
  }, []);
  if (o <= 0.01) return null;
  return (
    <group position={pos}>
      <mesh geometry={base}>
        <meshStandardMaterial color={bad > 0.5 ? "#3A1E24" : "#1C252E"} roughness={0.5} metalness={0.4} transparent={o < 1} opacity={o} />
      </mesh>
      <lineSegments geometry={lid} position={[0, 0.27, 0]}>
        <lineBasicMaterial color={bad > 0.5 ? RED : "#7FB8CC"} transparent opacity={0.45 * o} />
      </lineSegments>
      <mesh position={[0, 0.27, 0]}>
        <boxGeometry args={[1.6, 0.4, 0.98]} />
        <meshStandardMaterial color="#9FD8EA" transparent opacity={0.05 * o} depthWrite={false} />
      </mesh>
      {CARD_POS.map((p, i) => (
        <GpuCard key={i} pos={p} hue={hues ? hues[i % hues.length] : CYAN} glow={glow * (0.85 + 0.15 * Math.sin(t * 6 + i))} bad={bad} o={o} />
      ))}
      {link > 0.01 ? (
        <>
          <Tube pts={ring} r={0.012} color={GREEN} o={link * o} emissive={1.2} />
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const u = (((t * 1.6 + k / 6) % 1) + 1) % 1;
            const f = u * 8;
            const a = ring[Math.floor(f)];
            const b = ring[Math.floor(f) + 1];
            const p = lerp3(a, b, f - Math.floor(f));
            return <Glow key={k} color={GREEN} pos={[p[0], p[1] + 0.01, p[2]]} size={0.18} o={link * o} />;
          })}
        </>
      ) : null}
      {label ? <Label txt={label} anchor={[-0.3, -0.04, 0.5]} at={[-0.65, -0.5, 0.6]} o={labelO * o} w={1.3} /> : null}
    </group>
  );
};

// pila de capas: n placas; cada placa troceada en `cols` columnas (un color por gráfica)
const SLAB_H = 0.075;
const Stack: React.FC<{
  pos: V3;
  n?: number;
  w?: number;
  d?: number;
  gap?: number;
  cols?: number;
  cut?: number; // 0..1 separación de los trozos
  hueOff?: number;
  lit?: number; // placas iluminadas por la palabra (0..n)
  bad?: number; // 0..1 cortes mal hechos (placas desplazadas)
  red?: number;
  o?: number;
  t: number;
}> = ({ pos, n = 12, w = 1.5, d = 0.95, gap = 0.04, cols = 1, cut = 0, hueOff = 0, lit = -1, bad = 0, red = 0, o = 1, t }) => {
  if (o <= 0.01) return null;
  const pw = w / cols;
  return (
    <group position={pos}>
      {[...Array(n)].map((_, i) => {
        const y = i * (SLAB_H + gap);
        const jitter = bad * (Math.sin(i * 12.9898) * 0.35);
        const on = lit >= i ? clamp01(1 - (lit - i) * 0.25) : 0;
        return (
          <group key={i} position={[jitter, y, bad * Math.cos(i * 7.3) * 0.12]} rotation={[0, bad * Math.sin(i * 3.1) * 0.25, 0]}>
            {[...Array(cols)].map((__, c) => {
              const x = -w / 2 + pw * (c + 0.5) + (c - (cols - 1) / 2) * cut * 0.09;
              const base = cols > 1 ? HUES[(c + hueOff) % HUES.length] : CYAN;
              const col = red > 0.5 ? RED : base;
              return (
                <mesh key={c} position={[x, 0, 0]}>
                  <boxGeometry args={[pw - (cols > 1 ? 0.02 + cut * 0.03 : 0), SLAB_H, d]} />
                  <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.25 + on * 1.2 + 0.05 * Math.sin(t * 3 + i)} roughness={0.35} metalness={0.1} transparent opacity={o * (0.55 + on * 0.35)} depthWrite={false} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
const stackH = (n: number, gap: number) => n * SLAB_H + (n - 1) * gap;

// la palabra que viaja (bola de luz con su etiqueta)
const Token: React.FC<{ pos: V3; o?: number; label?: boolean; col?: string }> = ({ pos, o = 1, label = true, col = "#FFFFFF" }) => {
  const tex = useMemo(() => labelTex("PALABRA", undefined, "#FFFFFF"), []);
  if (o <= 0.01) return null;
  return (
    <group position={pos}>
      <mesh renderOrder={30}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshBasicMaterial color={col} transparent opacity={o} depthTest={false} />
      </mesh>
      <Glow color={AMBER} pos={[0, 0, 0]} size={0.6} o={o * 0.9} />
      {label ? (
        <sprite position={[0.72, 0.1, 0]} scale={[1.2, 0.3, 1]} renderOrder={31}>
          <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
        </sprite>
      ) : null}
    </group>
  );
};

// cable de red entre servidores: rojo, pulsos lentos
const NetCable: React.FC<{ a: V3; b: V3; t: number; o: number; speed?: number; col?: string }> = ({ a, b, t, o, speed = 0.35, col = RED }) => {
  const pts = useMemo<V3[]>(() => {
    const mid: V3 = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) - 0.15, (a[2] + b[2]) / 2 + 0.2];
    return [a, [lerp(a[0], mid[0], 0.5), lerp(a[1], mid[1], 0.8), lerp(a[2], mid[2], 0.5)], mid, [lerp(b[0], mid[0], 0.5), lerp(b[1], mid[1], 0.8), lerp(b[2], mid[2], 0.5)], b];
  }, [a, b]);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts]);
  if (o <= 0.01) return null;
  return (
    <group>
      <Tube pts={pts} r={0.022} color={col} o={o} emissive={0.7} />
      {[0, 1].map((k) => {
        const u = (((t * speed + k / 2) % 1) + 1) % 1;
        const p = curve.getPoint(u);
        return <Glow key={k} color={col} pos={[p.x, p.y, p.z]} size={0.3} o={o} />;
      })}
    </group>
  );
};

// =====================================================================================
// escenas
// =====================================================================================
// posiciones fijas del montaje de dos servidores
const SA: V3 = [-1.05, -0.75, 0];
const SB: V3 = [1.05, -0.75, 0];
const CAB_A: V3 = [-0.55, -0.7, 0.52];
const CAB_B: V3 = [0.55, -0.7, 0.52];

// 0 · gancho: la IA (pila enorme) no entra en una gráfica, ni en ocho; partida mal = tortuga
const SceneHook: React.FC<{ t: number }> = ({ t }) => {
  const tG = A("gráfica");
  const tO = A("ocho");
  const tP = A("parten");
  const tT = A("contesta");
  const drop = io(t, 0, 1.4);
  const eight = io(t, tO - 0.15, 0.4);
  const bad = io(t, tP, 0.35);
  const red = t > tG && t < tP ? 1 : 0;
  const stY = lerp(-0.05, -0.35, drop);
  // la palabra subiendo a paso de tortuga por la pila mal cortada
  const crawl = clamp01((t - tT) / 3.0);
  const nS = 10;
  const lit = t > tT ? crawl * 3 : -1;
  return (
    <group>
      <Stack pos={[0, stY, 0]} n={nS} w={1.9} d={1.2} gap={0.05} t={t} red={red} bad={bad} lit={lit} />
      {/* una gráfica sola, debajo */}
      <GpuCard pos={[0, -0.95, 0.15]} scale={lerp(2.2, 1.0, eight)} glow={0.5} bad={red} o={1} />
      <Label txt="TU IA" anchor={[-0.9, 0.5, 0.55]} at={[-0.45, 1.25, 0.6]} o={clamp01((t - 0.15) / 0.25) * (1 - clamp01((t - tG + 0.15) / 0.15))} w={1.15} col={CYAN} />
      <Label txt={t < tO - 0.15 ? "1 GRÁFICA" : "8 GRÁFICAS"} anchor={[0.3, -0.9, 0.3]} at={[0.4, -1.3, 0.6]} o={clamp01((t - tG + 0.2) / 0.25)} w={1.15} col={red ? RED : "#FFFFFF"} />
      {/* ocho gráficas */}
      {[...Array(8)].map((_, i) => {
        const p = CARD_POS[i];
        const k = clamp01((t - tO + 0.15 - i * 0.04) / 0.25);
        return i === 0 ? null : <GpuCard key={i} pos={[p[0] * 1.15, -0.95 + (1 - k) * -0.6, p[2] * 1.15 + 0.15]} glow={0.5} bad={red} o={k} />;
      })}
      {t > tT ? <Token pos={[-0.15 + Math.sin(t * 3) * 0.05, stY + crawl * 0.5, 0.75]} o={clamp01((t - tT) / 0.2)} /> : null}
    </group>
  );
};

// 1 · cifras: Llama 3.1 = 810 GB; H100 = 80 GB; servidor de 8 = 640 GB → no cabe
const SceneNums: React.FC<{ t: number }> = ({ t }) => {
  const tH = A("h100");
  const tS = A("servidor");
  const t6 = A("640");
  const card = io(t, tH - 0.1, 0.4);
  const srv = io(t, tS - 0.1, 0.5);
  const tooBig = t > t6 ? 1 : 0;
  return (
    <group>
      <Stack pos={[0, lerp(-0.2, 0.1, srv), 0]} n={10} w={1.5} d={0.95} t={t} red={tooBig} />
      <Label txt="LLAMA 3.1" sub="DE META" anchor={[0.5, 0.75, 0.48]} at={[0.6, 1.1, 0.5]} o={clamp01((t - L[1]) / 0.3) * (1 - clamp01((t - t6) / 0.2))} w={1.15} col={CYAN} />
      {/* la gráfica sola entra por la izquierda */}
      <GpuCard pos={lerp3([-3, -0.75, 0.6], [0, -0.75, 0.6], card)} scale={1.8} glow={0.6} o={card * (1 - srv)} />
      <Server pos={[0, lerp(-2.4, -0.95, srv), 0]} t={t} o={srv} glow={0.35} bad={tooBig} />
    </group>
  );
};

// 2 · por dentro: pila de capas; la palabra las atraviesa todas
const SceneLayers: React.FC<{ t: number }> = ({ t }) => {
  const tP = A("palabra");
  const ex = io(t, L[2], 0.8);
  const gap = lerp(0.04, 0.1, ex);
  const n = 12;
  const H = stackH(n, gap);
  const y0 = -0.95;
  const run = clamp01((t - tP) / (L[3] - 0.2 - tP));
  const ty = y0 - 0.15 + run * (H + 0.3);
  const lit = t > tP ? (ty - y0) / (SLAB_H + gap) : -1;
  return (
    <group>
      <Stack pos={[0, y0, 0]} n={n} gap={gap} t={t} lit={lit} />
      <Label txt="CAPA 1" anchor={[0.75, y0, 0.48]} at={[0.8, y0 - 0.25, 0.5]} o={clamp01((t - L[2] - 0.5) / 0.3)} w={1.0} />
      <Label txt="CAPA 2" anchor={[0.75, y0 + SLAB_H + gap, 0.48]} at={[0.8, y0 + 0.3, 0.5]} o={clamp01((t - L[2] - 0.8) / 0.3)} w={1.0} />
      <Label txt="ÚLTIMA" anchor={[0.75, y0 + H - SLAB_H, 0.48]} at={[0.8, y0 + H + 0.12, 0.5]} o={clamp01((t - L[2] - 1.1) / 0.3)} w={1.0} />
      {t > tP - 0.1 ? <Token pos={[-0.3, ty, 0.6]} o={clamp01((t - tP + 0.1) / 0.2)} /> : null}
    </group>
  );
};

// 3 · forma 1: trocear cada capa en 8 trozos, uno por gráfica
const SceneSlice: React.FC<{ t: number }> = ({ t }) => {
  const tT = A("troceando");
  const k = io(t, tT, 0.6);
  const cols = t > tT ? 8 : 1;
  return (
    <group>
      <Stack pos={[0, -0.75, 0]} n={8} gap={0.08} cols={cols} cut={k} t={t} />
      <Label txt="TENSOR" sub="PARALLELISM" anchor={[0.45, 0.5, 0.3]} at={[0.0, 0.8, 0.5]} o={clamp01((t - tT - 0.5) / 0.3)} w={1.15} col={CYAN} />
      {[...Array(8)].map((_, i) => (
        <GpuCard key={i} pos={[-0.66 + i * 0.19, -1.2, 0.3]} scale={0.48} hue={HUES[i]} glow={0.8 * k} o={k} />
      ))}
    </group>
  );
};

// 4 · tensor entre dos servidores: cables directos dentro, red lenta entre ellos, en cada capa
const SceneTensor: React.FC<{ t: number }> = ({ t }) => {
  const tD = A("dentro", 1);
  const tE = A("entre");
  const busy = 0.35 + 0.35 * Math.abs(Math.sin(t * 8));
  const lnk = io(t, tD - 0.1, 0.4);
  const net = io(t, tE - 0.1, 0.4);
  return (
    <group>
      <Stack pos={[0, -0.05, 0]} n={5} w={3.3} d={0.6} gap={0.06} cols={8} cut={1} t={t} o={0.6} />
      <Server pos={SA} t={t} hues={HUES} glow={busy} link={lnk} label="SERVIDOR 1" labelO={clamp01((t - L[4] - 0.2) / 0.3)} />
      <Server pos={SB} t={t} hues={HUES} glow={busy} link={lnk} label="SERVIDOR 2" labelO={clamp01((t - L[4] - 0.4) / 0.3)} />
      <Label txt="CABLE DIRECTO" anchor={[-1.05, -0.58, 0.12]} at={[-1.6, -0.15, 0.4]} o={clamp01((t - tD - 0.2) / 0.3) * (1 - clamp01((t - tE + 0.1) / 0.2))} w={1.0} col={GREEN} />
      <NetCable a={CAB_A} b={CAB_B} t={t} o={net} speed={0.25} />
      <Label txt="RED" sub="18× MÁS LENTA" anchor={[0, -0.85, 0.72]} at={[-0.6, -1.3, 0.8]} o={clamp01((t - A("18")) / 0.3)} w={1.2} col={RED} />
    </group>
  );
};

// 5-7 · forma 2: partir la pila; primera mitad en un servidor, el resto en el otro; la palabra cruza la red una vez
const HALF_Y = -0.55; // base de las medias pilas, encima de cada servidor
const SceneSplit: React.FC<{ t: number; mix?: boolean }> = ({ t, mix }) => {
  const tP = A("partir");
  const tM = A("mitad");
  const tC = A("cruza");
  const sp = mix ? 1 : io(t, tP, 0.6);
  const mv = mix ? 1 : io(t, tM - 0.2, 0.7);
  const gap = 0.05;
  const hH = stackH(6, gap);
  // durante el corte las dos mitades se separan en vertical; luego cada una va a su servidor
  const bot: V3 = lerp3(lerp3([0, -0.7, 0], [0, -0.85, 0], sp), [SA[0], HALF_Y, 0], mv);
  const top: V3 = lerp3(lerp3([0, -0.7 + hH + gap, 0], [0, -0.7 + hH + 0.25, 0], sp), [SB[0], HALF_Y, 0], mv);
  const srvO = mix ? 1 : io(t, tM - 0.3, 0.5);
  const cols = mix ? 8 : 1;
  const cut = mix ? io(t, A("troceo"), 0.5) : 0;
  // la palabra: sube por la mitad 1, cruza la red una vez, sube por la mitad 2 (en bucle en la mezcla)
  const t0 = mix ? L[8] : tC - 0.3;
  const per = mix ? 2.2 : L[8] - t0 - 0.1;
  const u = mix ? (((t - t0) / per) % 1 + 1) % 1 : clamp01((t - t0) / per);
  let tok: V3;
  if (u < 0.38) tok = [SA[0] + 0.2, HALF_Y - 0.1 + (u / 0.38) * (hH + 0.15), 0.6];
  else if (u < 0.62) {
    const k = (u - 0.38) / 0.24;
    tok = [lerp(SA[0] + 0.2, SB[0] - 0.2, k), HALF_Y + hH + 0.05 + Math.sin(k * Math.PI) * 0.35, 0.6];
  } else tok = [SB[0] - 0.2, HALF_Y - 0.1 + ((u - 0.62) / 0.38) * (hH + 0.15), 0.6];
  const crossing = u >= 0.38 && u < 0.62;
  const tokO = t > t0 ? clamp01((t - t0) / 0.2) : 0;
  return (
    <group>
      <Stack pos={bot} n={6} gap={gap} w={1.3} d={0.85} cols={cols} cut={cut} t={t} lit={u < 0.38 && tokO > 0 ? (tok[1] - HALF_Y) / (SLAB_H + gap) : u >= 0.38 ? 6 : -1} />
      <Stack pos={top} n={6} gap={gap} w={1.3} d={0.85} cols={cols} cut={cut} t={t} lit={u >= 0.62 && tokO > 0 ? (tok[1] - HALF_Y) / (SLAB_H + gap) : -1} />
      <Server pos={[SA[0], lerp(-2.6, SA[1], srvO), 0]} t={t} o={srvO} hues={mix ? HUES : undefined} link={mix ? 1 : 0} glow={0.35} />
      <Server pos={[SB[0], lerp(-2.6, SB[1], srvO), 0]} t={t} o={srvO} hues={mix ? HUES : undefined} link={mix ? 1 : 0} glow={0.35} />
      <Label txt="PRIMERA MITAD" anchor={[SA[0] - 0.4, HALF_Y + hH, 0.42]} at={[SA[0] - 0.55, HALF_Y + hH + 0.45, 0.45]} o={clamp01((t - tM) / 0.3) * (mix ? 0 : 1)} w={1.3} />
      <Label txt="EL RESTO" anchor={[SB[0] + 0.3, HALF_Y + hH, 0.42]} at={[SB[0] - 0.3, HALF_Y + hH + 0.45, 0.45]} o={clamp01((t - A("resto")) / 0.3) * (mix ? 0 : 1)} w={1.3} />
      <NetCable a={CAB_A} b={CAB_B} t={t} o={srvO * 0.9} speed={0.25} col={crossing ? AMBER : RED} />
      <Token pos={tok} o={tokO} label={!mix} />
      {mix ? (
        <>
          <Label txt="TENSOR" anchor={[SA[0] - 0.3, -0.8, 0.5]} at={[SA[0] - 0.65, -1.3, 0.6]} o={clamp01((t - A("troceo")) / 0.3)} w={1.3} col={CYAN} />
          <Label txt="PIPELINE" anchor={[0.05, -0.85, 0.72]} at={[0.1, -1.3, 0.8]} o={clamp01((t - A("pila", 2)) / 0.3)} w={1.3} col={AMBER} />
        </>
      ) : null}
    </group>
  );
};

// 9 · no cabía en ocho (un servidor, rojo) → con 16 y bien cortada, vuela
const SceneFly: React.FC<{ t: number }> = ({ t }) => {
  const t16 = A("16");
  const tV = A("vuela");
  const two = io(t, t16 - 0.1, 0.5);
  const fast = t > tV;
  const gap = 0.05;
  const hH = stackH(6, gap);
  const u = fast ? (((t - tV) / 0.7) % 1 + 1) % 1 : 0;
  let tok: V3 = [SA[0] + 0.2, HALF_Y, 0.6];
  if (fast) {
    if (u < 0.38) tok = [SA[0] + 0.2, HALF_Y - 0.1 + (u / 0.38) * (hH + 0.15), 0.6];
    else if (u < 0.62) {
      const k = (u - 0.38) / 0.24;
      tok = [lerp(SA[0] + 0.2, SB[0] - 0.2, k), HALF_Y + hH + 0.05 + Math.sin(k * Math.PI) * 0.35, 0.6];
    } else tok = [SB[0] - 0.2, HALF_Y - 0.1 + ((u - 0.62) / 0.38) * (hH + 0.15), 0.6];
  }
  // antes del 16: la pila entera encima del servidor 1, en rojo, desbordando
  const full: V3 = lerp3([SA[0] * (1 - two) + 0, HALF_Y, 0], [SA[0], HALF_Y, 0], two);
  return (
    <group>
      {two < 0.5 ? (
        <Stack pos={[lerp(0, SA[0], 0), HALF_Y, 0]} n={12} gap={gap} w={1.5} d={0.9} t={t} red={1} />
      ) : (
        <>
          <Stack pos={full} n={6} gap={gap} w={1.3} d={0.85} cols={8} cut={1} t={t} lit={fast ? 6 : -1} />
          <Stack pos={[SB[0], HALF_Y, 0]} n={6} gap={gap} w={1.3} d={0.85} cols={8} cut={1} t={t} lit={fast ? 6 : -1} />
        </>
      )}
      <Server pos={two < 0.5 ? [0, SA[1], 0] : SA} t={t} hues={two > 0.5 ? HUES : undefined} bad={two < 0.5 ? 1 : 0} link={two > 0.5 ? 1 : 0} glow={0.4} />
      <Server pos={[SB[0], lerp(-2.6, SB[1], two), 0]} t={t} o={two} hues={HUES} link={1} glow={0.4} />
      <NetCable a={CAB_A} b={CAB_B} t={t} o={two} speed={fast ? 1.4 : 0.25} col={fast ? GREEN : RED} />
      {fast ? <Token pos={tok} o={1} label={false} /> : null}
    </group>
  );
};

// 10 · cierre: el montaje bueno, con la palabra volando
const SceneEnd: React.FC<{ t: number }> = ({ t }) => <SceneSplit t={t} mix />;

// =====================================================================================
// cámara (keyframes: [tiempo, posición, mira a])
// =====================================================================================
type KF = [number, V3, V3];
// cámara en órbita: objetivo, distancia, acimut y elevación en grados
const C = (t: number, tg: V3, d: number, az: number, el: number): KF => {
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  return [t, [tg[0] + d * Math.cos(e) * Math.sin(a), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(e) * Math.cos(a)], tg];
};
const camKeys = (): KF[] => [
  // gancho
  C(0, [0, 0.35, 0], 8.6, 6, 8),
  C(A("ocho") - 0.1, [0, 0.3, 0], 9.2, 14, 14),
  C(L[1] - 0.02, [0, 0.3, 0], 9.6, 16, 10),
  // cifras
  C(L[1] + 0.001, [0, 0.35, 0], 9.2, -14, 8),
  C(A("h100") - 0.1, [0, 0.3, 0], 9.6, -4, 10),
  C(L[2] - 0.02, [0, 0.3, 0], 10.4, 10, 14),
  // capas
  C(L[2] + 0.001, [0, 0.05, 0], 9.0, 18, 6),
  C(L[3] - 0.02, [0, 0.05, 0], 9.6, -6, 12),
  // troceo
  C(L[3] + 0.001, [0, 0.05, 0], 8.8, -16, 14),
  C(A("troceando"), [0, 0.0, 0], 8.6, 0, 22),
  C(L[4] - 0.02, [0, 0.0, 0], 9.0, 12, 26),
  // tensor entre servidores
  C(L[4] + 0.001, [0, -0.3, 0], 11.2, 0, 24),
  C(A("dentro", 1) - 0.15, [0, -0.35, 0], 11.0, -4, 26),
  C(A("dentro", 1) + 0.35, [-1.05, -0.55, 0], 7.0, -10, 28),
  C(A("entre") - 0.1, [-1.05, -0.55, 0], 7.2, -2, 24),
  C(A("entre") + 0.35, [0, -0.45, 0], 10.8, 0, 24),
  C(A("18") - 0.1, [0, -0.45, 0.3], 9.8, 6, 20),
  C(A("cada", 2), [0, -0.45, 0.2], 10.2, 0, 22),
  C(L[5] - 0.02, [0, -0.35, 0], 11.0, 4, 24),
  // partir la pila
  C(L[5] + 0.001, [0, 0.3, 0], 9.8, -6, 10),
  C(A("mitad") - 0.2, [0, 0.05, 0], 10.0, 0, 16),
  C(A("mitad") + 0.5, [0, -0.2, 0], 10.6, 4, 26),
  C(L[8] - 0.02, [0, -0.2, 0], 10.8, -4, 28),
  // mezcla
  C(L[8] + 0.001, [0, -0.2, 0], 10.8, -12, 30),
  C(L[9] - 0.02, [0, -0.2, 0], 11.0, 10, 26),
  // no cabía en ocho → vuela
  C(L[9] + 0.001, [0, 0.3, 0], 10.2, -6, 10),
  C(A("16") - 0.15, [0, 0.3, 0], 10.0, 4, 12),
  C(A("16") + 0.4, [0, -0.2, 0], 10.8, 0, 28),
  C(L[10] - 0.02, [0, -0.2, 0], 10.8, 8, 26),
  // cierre
  C(L[10] + 0.001, [0, -0.2, 0], 11.0, -10, 28),
  C(DURATION, [0, -0.2, 0], 10.6, 10, 24),
];
const KEYS = camKeys();
KEYS.forEach((k, i) => {
  if (i && k[0] < KEYS[i - 1][0]) throw new Error("cámara fuera de orden en " + i);
});
const CamRig: React.FC = () => {
  const { camera } = useThree();
  const { t } = useT();
  let i = 0;
  for (let k = 0; k < KEYS.length; k++) if (t >= KEYS[k][0]) i = k;
  const a = KEYS[i];
  const b = KEYS[Math.min(KEYS.length - 1, i + 1)];
  const k = b[0] > a[0] ? Easing.inOut(Easing.sin)(clamp01((t - a[0]) / (b[0] - a[0]))) : 0;
  const p = lerp3(a[1], b[1], k);
  const l = lerp3(a[2], b[2], k);
  // si el siguiente keyframe es un corte (a menos de 2 ms), no interpolamos hacia él
  const cut = b[0] - a[0] < 0.01;
  const P = cut ? a[1] : p;
  const Lk = cut ? a[2] : l;
  camera.position.set(P[0] + Math.sin(t * 0.9) * 0.05, P[1] + Math.cos(t * 0.7) * 0.04, P[2]);
  camera.lookAt(new THREE.Vector3(...Lk));
  (camera as THREE.PerspectiveCamera).fov = 40;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};


const World: React.FC = () => {
  const { t } = useT();
  const s = sceneAt(t);
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 14, 40]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color={CYAN} />
      <hemisphereLight args={["#ffffff", "#223344", 0.6]} />
      <CamRig />
      {/* suelo tenue para que nada flote en el vacío */}
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color="#0F2733" roughness={0.95} transparent opacity={0.7} />
      </mesh>
      <gridHelper args={[12, 24, "#1E4456", "#143140"]} position={[0, -1.34, 0]} />
      {s === "hook" ? <SceneHook t={t} /> : null}
      {s === "nums" ? <SceneNums t={t} /> : null}
      {s === "layers" ? <SceneLayers t={t} /> : null}
      {s === "slice" ? <SceneSlice t={t} /> : null}
      {s === "tensor" ? <SceneTensor t={t} /> : null}
      {s === "pipe" ? <SceneSplit t={t} /> : null}
      {s === "mix" ? <SceneSplit t={t} mix /> : null}
      {s === "fly" ? <SceneFly t={t} /> : null}
      {s === "end" ? <SceneEnd t={t} /> : null}
    </>
  );
};

// =====================================================================================
// 2D encima: mascota, subtítulos, sellos, cifras
// =====================================================================================
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: A("ocho"), g: "shrug" },
  { at: A("tortuga"), g: "explain" },
  { at: L[1], g: "point" },
  { at: A("640"), g: "shrug" },
  { at: L[2], g: "explain" },
  { at: L[3], g: "point" },
  { at: L[4], g: "explain" },
  { at: A("18"), g: "shrug" },
  { at: L[5], g: "point" },
  { at: L[7], g: "explain" },
  { at: L[8], g: "point" },
  { at: L[9], g: "shrug" },
  { at: A("vuela"), g: "cheer" },
  { at: L[10], g: "point" },
  { at: A("mándaselo"), g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => {
  const w = WORDS.find((x) => t >= x.start && t < x.end);
  return w ? 0.35 + 0.35 * Math.abs(Math.sin(t * 17)) : 0;
};
const MASCOT_IN = 0.9;
const HOPS = [A("ocho"), A("640"), A("18"), A("sola"), A("vuela"), A("mándaselo")];
const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.6;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hop = HOPS.reduce((acc, h) => (t > h && t < h + 0.4 ? Math.sin(((t - h) / 0.4) * Math.PI) * 34 : acc), 0);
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 290, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)] ?? (norm(w.w).startsWith("noticiasde") ? CYAN : undefined);
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, (m) => (w.w.includes("noticiasde") ? m : ""));
        const shown = w.w.includes("noticiasde") ? "noticiasde.ia" : txt;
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
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.55)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}30` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {shown}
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


const Brand: React.FC = () => (
  <>
    <Abs style={{ left: 40, top: 1320, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>Ilustración</Abs>
    <Abs style={{ right: 40, top: 1320, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>noticiasde.ia</Abs>
  </>
);

type Bd = { a: number; b: number; s: string; col: string; icon?: string };
const BADGES: Bd[] = [
  { a: A("gráfica"), b: A("parten") - 0.05, s: "NO CABE", col: RED, icon: "✕" },
  { a: A("tortuga") - 0.1, b: L[1] - 0.05, s: "LENTÍSIMA", col: RED, icon: "✕" },
  { a: A("640") + 0.25, b: L[2] - 0.05, s: "NO CABE", col: RED, icon: "✕" },
  { a: A("dos") , b: A("troceando") - 0.05, s: "2 FORMAS", col: CYAN },
  { a: A("troceando"), b: L[4] - 0.05, s: "1 · TROCEAR CADA CAPA", col: CYAN },
  { a: A("segunda"), b: L[6] - 0.05, s: "2 · PARTIR LA PILA", col: CYAN },
  { a: A("sola"), b: L[8] - 0.05, s: "1 SOLA VEZ", col: GREEN, icon: "✓" },
  { a: A("mezclar"), b: L[9] - 0.05, s: "LAS DOS A LA VEZ", col: GREEN, icon: "✓" },
  { a: A("ocho", 1), b: A("16") - 0.05, s: "NO CABE", col: RED, icon: "✕" },
  { a: A("vuela"), b: L[10] - 0.05, s: "VUELA", col: GREEN, icon: "✓" },
];
const Badges: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  // siempre montado (opacidad 0 si no toca): al desmontarlo, Chrome dejaba un trozo del borde pintado en algunos fotogramas
  const b = BADGES.find((x) => t >= x.a && t < x.b) ?? { a: -9, b: -8, s: "", col: "#000000" };
  const k = b.s ? sp(b.a, 220, 12) : 0;
  const out = b.s ? clamp01((t - (b.b - 0.12)) / 0.12) : 1;
  return (
    <Abs style={{ top: 470, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px", borderRadius: 18, background: `${b.col}26`, border: `4px solid ${b.col}`, boxShadow: `0 0 40px ${b.col}55, 0 12px 30px rgba(0,0,0,0.5)`, transform: `rotate(-3deg) scale(${(0.4 + 0.6 * k) * (1 - out * 0.3)})`, opacity: k * (1 - out) }}>
        {b.icon ? <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: b.col }}>{b.icon}</span> : null}
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, letterSpacing: 2, color: "#fff", textShadow: `0 0 18px ${b.col}` }}>{b.s}</span>
      </div>
    </Abs>
  );
};
type Ct = { a: number; b: number; v: (t: number) => string; sub: string; col: string; strike?: (t: number) => number };
const fmt = (n: number) => Math.round(n).toString();
const COUNTERS: Ct[] = [
  { a: A("810") - 0.1, b: A("h100") - 0.1, v: (t) => fmt(clamp01((t - A("810") + 0.1) / 0.6) * 810) + " GB", sub: "LLAMA 3.1 · 16 BITS", col: AMBER },
  { a: A("h100") - 0.1, b: A("servidor") - 0.1, v: () => "80 GB", sub: "UNA H100", col: BLUE },
  { a: A("servidor") - 0.1, b: A("640") + 0.25, v: (t) => (t < A("640") - 0.05 ? "8 × 80 GB" : "640 GB"), sub: "UN SERVIDOR", col: BLUE },
  { a: A("640") + 0.25, b: L[2] - 0.05, v: () => "640 < 810", sub: "GB", col: RED },
  { a: A("cada", 2) - 0.05, b: L[5] - 0.05, v: (t) => "×" + fmt(1 + (t - A("cada", 2)) * 26), sub: "VECES POR LA RED · 1 PALABRA", col: RED },
  { a: A("16") + 0.2, b: A("vuela") - 0.05, v: () => "16 × 80 = 1.280 GB", sub: "AHORA SÍ CABE", col: GREEN },
];
const Counters: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const c = COUNTERS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const k = sp(c.a, 200, 13);
  const st = c.strike ? c.strike(t) : 0;
  return (
    <Abs style={{ top: 1165, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
      <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1, color: c.col, textShadow: `0 0 30px ${c.col}66, 0 6px 20px rgba(0,0,0,0.8)`, fontVariantNumeric: "tabular-nums", opacity: 1 - st * 0.35 }}>
        {c.v(t)}
        {st > 0 ? <div style={{ position: "absolute", left: -10, top: "50%", height: 10, width: `calc(${st * 100}% + 20px)`, background: RED, borderRadius: 5, transform: "rotate(-6deg)" }} /> : null}
      </div>
      <div style={{ marginTop: 8, fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>{c.sub}</div>
    </Abs>
  );
};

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


export const GpusReel: React.FC<{ mute?: boolean; thumb?: boolean }> = ({ mute, thumb }) => {
  const { t } = useT();
  const fonts = useFonts();
  const cuts = [L[1], L[2], L[3], L[4], L[5], L[8], L[9], L[10]];
  const flash = cuts.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.03) / 0.1), 0);
  const fadeOut = clamp01((t - (DURATION - 0.45)) / 0.4);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 40 }} style={{ position: "absolute", left: 0, top: -150 }}>
          <World />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      {thumb ? (
        <div style={{ position: "absolute", top: 1440, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, color: "#fff", letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>NO CABE EN UNA</div>
          <div style={{ position: "relative", fontFamily: SANS, fontWeight: 800, fontSize: 96, color: "#fff", letterSpacing: -2, padding: "0 22px", background: `${RED}30`, outline: `5px solid ${RED}`, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>
            NI EN OCHO GPUs
            <Corner x="left" y="top" col={RED} />
            <Corner x="right" y="top" col={RED} />
            <Corner x="left" y="bottom" col={RED} />
            <Corner x="right" y="bottom" col={RED} />
          </div>
        </div>
      ) : (
        <>
          <Brand />
          <Counters />
          <Badges />
          <Presenter />
          <Captions />
        </>
      )}
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fadeOut > 0 && !thumb ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fadeOut})` }} /> : null}
      {mute || thumb ? null : <Audio src={staticFile("mix/gpus.wav")} />}
    </AbsoluteFill>
  );
};
