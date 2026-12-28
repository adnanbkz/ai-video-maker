// Reel speedy: Theo enseña un hilo de T3 Code movido a otra máquina (2026-12-28).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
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

const lineAt = (n: number) => {
  const hit = timing.words.find((w) => w.line === n);
  if (!hit) throw new Error(`Línea no encontrada: ${n}`);
  return hit.start;
};

const T = {
  theo: A("theo"),
  captura: A("captura"),
  lightbook: A("lightbook"),
  enlazada: A("enlazada"),
  subido: A("subido"),
  tarjeta: A("tarjeta"),
  pregunta: A("pregunta"),
  quieto: A("quieto"),
  env: A("env"),
  programadas: A("programadas"),
  lectura: A("lectura"),
  amigo: A("amigo"),
  sigueme: A("sigueme"),
  linea: {
    captura: lineAt(1),
    docs: lineAt(2),
    lleva: lineAt(3),
    tarjeta: lineAt(4),
    menu: lineAt(5),
    env: lineAt(6),
    tareas: lineAt(7),
    lectura: lineAt(8),
    amigo: lineAt(9),
    cierre: lineAt(10),
  },
};

const BG = "#0A1A24";
const BLUE = "#3B9EFF";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  theo: BLUE,
  lightbook: BLUE,
  tarjeta: BLUE,
  env: AMBER,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];
const win = (t: number, a: number, b: number, f = 0.25) => clamp01((t - a) / f) * clamp01((b - t) / f);

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts t3hilo"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("700 30px 'JetBrains Mono'")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

const SHOTS_SRC = ["prompt", "moved", "docs", "lleva", "tarjeta", "menu", "env", "tareas", "lectura"] as const;
type ShotName = (typeof SHOTS_SRC)[number];

const useShots = () => {
  const [shots, setShots] = useState<Record<ShotName, THREE.Texture> | null>(null);
  const [h] = useState(() => delayRender("t3hilo shots"));
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    Promise.all(
      SHOTS_SRC.map(
        (name) =>
          new Promise<THREE.Texture>((resolve, reject) => {
            loader.load(
              staticFile(`t3hilo/${name}.png`),
              (tx) => {
                tx.colorSpace = THREE.SRGBColorSpace;
                tx.anisotropy = 8;
                resolve(tx);
              },
              undefined,
              () => reject(new Error(`No carga t3hilo/${name}.png`)),
            );
          }),
      ),
    ).then((list) => {
      if (cancelled) return;
      const next = {} as Record<ShotName, THREE.Texture>;
      SHOTS_SRC.forEach((name, i) => {
        next[name] = list[i];
      });
      setShots(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (shots) continueRender(h);
  }, [shots, h]);
  return shots;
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

const labelTex = (l1: string, l2?: string) =>
  canvasTex(1024, 256, (c) => {
    c.font = "700 64px 'JetBrains Mono'";
    c.fillStyle = "#FFFFFF";
    c.textBaseline = "top";
    (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "6px";
    c.fillText(l1, 20, 40);
    if (l2) {
      c.font = "700 52px 'JetBrains Mono'";
      c.fillStyle = "rgba(255,255,255,0.78)";
      c.fillText(l2, 20, 128);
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
  const tex = useMemo(() => labelTex(txt, sub), [txt, sub]);
  const stroke = col ?? "#FFFFFF";
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - 0.04, at[1], at[2])]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: stroke, transparent: true, opacity: 0.95, depthTest: false }));
  }, [anchor, at, stroke]);
  if (o <= 0.01) return null;
  (line.material as THREE.LineBasicMaterial).opacity = 0.95 * o;
  return (
    <group renderOrder={10}>
      <primitive object={line} />
      <mesh position={anchor} renderOrder={11}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshBasicMaterial color={stroke} transparent opacity={o} depthTest={false} />
      </mesh>
      <sprite position={[at[0] + w / 2, at[1] - w * 0.06, at[2]]} scale={[w, w / 4, 1]} renderOrder={12}>
        <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
      </sprite>
    </group>
  );
};

const Screen: React.FC<{ tex: THREE.Texture | null; w: number; h: number }> = ({ tex, w, h }) => {
  if (!tex) return null;
  return (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const SCREEN_W = 3.2;
const SCREEN_H = 1.66;
const onScreen = (u: number, v: number): [number, number, number] => [(u - 0.5) * SCREEN_W, (0.5 - v) * SCREEN_H, 0.04];

const Monitor: React.FC<{ tex: THREE.Texture | null; children?: React.ReactNode }> = ({ tex, children }) => (
  <group position={[0, 0.22, 0]} rotation={[0, -0.28, 0]}>
    <mesh position={[0, 0, -0.04]}>
      <boxGeometry args={[3.35, 1.9, 0.08]} />
      <meshStandardMaterial color="#1A2833" roughness={0.35} metalness={0.45} />
    </mesh>
    <group position={[0, 0, 0.01]}>
      <Screen tex={tex} w={SCREEN_W} h={SCREEN_H} />
    </group>
    <mesh position={[0, -1.12, 0.02]}>
      <boxGeometry args={[0.18, 0.35, 0.08]} />
      <meshStandardMaterial color="#243440" roughness={0.4} metalness={0.5} />
    </mesh>
    <mesh position={[0, -1.32, 0.15]}>
      <boxGeometry args={[0.9, 0.05, 0.4]} />
      <meshStandardMaterial color="#1A2833" roughness={0.4} metalness={0.4} />
    </mesh>
    {children}
  </group>
);

type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [0.16, 0.18, 8.7], look: [0, 0.08, 0], d: 0 },
  { at: 0.05, pos: [0.06, 0.14, 8.25], look: [0, 0.06, 0], d: 2.0 },
  { at: T.captura - 0.12, pos: [0.18, 0.16, 7.9], look: [0.02, 0.04, 0], d: 1.0 },
  { at: T.enlazada - 0.12, pos: [0.08, 0.12, 8.15], look: [0, 0.06, 0], d: 1.0 },
  { at: T.subido - 0.2, pos: [0.16, 0.16, 8.35], look: [0.04, 0.08, 0], d: 0.9 },
  { at: T.tarjeta - 0.12, pos: [0.1, 0.14, 8.05], look: [0, 0.05, 0], d: 1.0 },
  { at: T.quieto - 0.12, pos: [0.2, 0.16, 8.3], look: [0, 0.08, 0], d: 1.0 },
  { at: T.env - 0.12, pos: [0.08, 0.14, 8.0], look: [0, 0.05, 0], d: 1.0 },
  { at: T.programadas - 0.12, pos: [0.18, 0.16, 8.25], look: [0.02, 0.06, 0], d: 1.0 },
  { at: T.lectura - 0.12, pos: [0.1, 0.14, 8.1], look: [0, 0.06, 0], d: 1.0 },
  { at: T.amigo - 0.1, pos: [0.16, 0.16, 8.55], look: [0, 0.08, 0], d: 1.2 },
  { at: T.sigueme, pos: [0.12, 0.14, 8.15], look: [0, 0.06, 0], d: 1.4 },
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

const World: React.FC<Record<ShotName, THREE.Texture | null>> = (shots) => {
  const { t } = useT();
  const tex =
    t < T.linea.captura
      ? shots.prompt
      : t < T.linea.docs
        ? shots.moved
        : t < T.linea.lleva
          ? shots.docs
          : t < T.linea.tarjeta
            ? shots.lleva
            : t < T.linea.menu
              ? shots.tarjeta
              : t < T.linea.env
                ? shots.menu
                : t < T.linea.tareas
                  ? shots.env
                  : t < T.linea.lectura
                    ? shots.tareas
                    : t < T.linea.amigo
                      ? shots.lectura
                      : t < T.linea.cierre
                        ? shots.prompt
                        : shots.moved;
  return (
    <>
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[3, 5, 6]} intensity={1.35} />
      <directionalLight position={[-4, 2, -3]} intensity={1.05} color="#7FDBDA" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]}>
        <circleGeometry args={[7, 48]} />
        <meshStandardMaterial color="#07141C" roughness={0.95} />
      </mesh>
      <Monitor tex={tex}>
        <Label txt="PROMPT" sub="post de Theo" anchor={onScreen(0.16, 1.06)} at={[-1.15, -1.62, 0.32]} o={win(t, T.theo, T.linea.captura)} w={1.35} col={BLUE} />
        <Label txt="THREAD MOVED" sub="lightbook a bb-1" anchor={onScreen(0.18, 1.06)} at={[-1.2, -1.62, 0.32]} o={win(t, T.linea.captura, T.linea.docs)} w={1.55} col={BLUE} />
        <Label txt="DOCS" sub="máquina enlazada" anchor={onScreen(0.16, 1.06)} at={[-1.15, -1.62, 0.32]} o={win(t, T.linea.docs, T.linea.lleva)} w={1.45} col={BLUE} />
        <Label txt="CONVERSACIÓN" sub="y código sin subir" anchor={onScreen(0.16, 1.06)} at={[-1.2, -1.62, 0.32]} o={win(t, T.linea.lleva, T.linea.tarjeta)} w={1.55} col={BLUE} />
        <Label txt="TÚ CONFIRMAS" sub="el agente pregunta" anchor={onScreen(0.16, 1.06)} at={[-1.2, -1.62, 0.32]} o={win(t, T.linea.tarjeta, T.linea.menu)} w={1.55} col={AMBER} />
        <Label txt="HILO QUIETO" sub="menú del hilo" anchor={onScreen(0.16, 1.06)} at={[-1.15, -1.62, 0.32]} o={win(t, T.linea.menu, T.linea.env)} w={1.4} col={BLUE} />
        <Label txt=".ENV" sub="se queda aquí" anchor={onScreen(0.16, 1.06)} at={[-1.1, -1.62, 0.32]} o={win(t, T.linea.env, T.linea.tareas)} w={1.25} col={AMBER} />
        <Label txt="TAREAS" sub="se quedan aquí" anchor={onScreen(0.16, 1.06)} at={[-1.15, -1.62, 0.32]} o={win(t, T.linea.tareas, T.linea.lectura)} w={1.35} col={AMBER} />
        <Label txt="SOLO LECTURA" sub="la copia de aquí" anchor={onScreen(0.16, 1.06)} at={[-1.2, -1.62, 0.32]} o={win(t, T.linea.lectura, T.linea.amigo)} w={1.5} col={BLUE} />
      </Monitor>
      <CamRig />
    </>
  );
};

const chunks = (() => {
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  timing.words.forEach((w, i) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 34 || cur[0].line !== w.line)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!]$/.test(w.w) && i < timing.words.length - 1) {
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6));
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs key={i} style={{ top: 278, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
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

const Grain: React.FC = () => {
  const { frame, t } = useT();
  const fade = t > timing.duration ? clamp01((t - timing.duration) / 0.8) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(59,158,255,0.08) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr-t3hilo">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr-t3hilo)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};

export const T3hiloReel: React.FC = () => {
  const fonts = useFonts();
  const shots = useShots();
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {fonts && shots ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: SHOTS[0].pos, fov: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World {...shots} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      <Abs style={{ right: 40, top: 1548, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Captions />
      <Grain />
    </AbsoluteFill>
  );
};
