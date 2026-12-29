// Reel speedy: Theo dice que Apple bloqueó una actualización de T3 Code (2026-12-29).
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

const lineAt = (n: number) => {
  const hit = timing.words.find((w) => w.line === n);
  if (!hit) throw new Error(`Línea no encontrada: ${n}`);
  return hit.start;
};

const T = {
  linea: {
    cerrado: lineAt(1),
    nuevos: lineAt(2),
    audio: lineAt(3),
    codigo: lineAt(4),
    archivo: lineAt(5),
    guia: lineAt(6),
    segundo: lineAt(7),
    declarar: lineAt(8),
    elige: lineAt(9),
    politica: lineAt(10),
    prompts: lineAt(11),
    ficha: lineAt(12),
    diciembre: lineAt(13),
    rechazo: lineAt(14),
    cta: lineAt(15),
    cierre: lineAt(16),
  },
};

const BG = "#0A1A24";
const BLUE = "#3B9EFF";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  theo: BLUE,
  apple: BLUE,
  audio: AMBER,
  codigo: BLUE,
  guia: BLUE,
  proveedores: AMBER,
  prompts: BLUE,
  "2.6.2": AMBER,
  diciembre: AMBER,
  rechazo: AMBER,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];
const win = (t: number, a: number, b: number, f = 0.25) => clamp01((t - a) / f) * clamp01((b - t) / f);

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts t3apple"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 40px Inter"), document.fonts.load("700 30px 'JetBrains Mono'")]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

const SHOTS_SRC = ["theo", "github", "apple254", "apple512", "privacy", "store"] as const;
type ShotName = (typeof SHOTS_SRC)[number];

const useShots = () => {
  const [shots, setShots] = useState<Record<ShotName, THREE.Texture> | null>(null);
  const [h] = useState(() => delayRender("t3apple shots"));
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    Promise.all(
      SHOTS_SRC.map(
        (name) =>
          new Promise<THREE.Texture>((resolve, reject) => {
            loader.load(
              staticFile(`t3apple/${name}.png`),
              (tx) => {
                tx.colorSpace = THREE.SRGBColorSpace;
                tx.anisotropy = 8;
                resolve(tx);
              },
              undefined,
              () => reject(new Error(`No carga t3apple/${name}.png`)),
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

const SCREEN_W = 2.85;
const SCREEN_H = 1.85;

const fit = (tex: THREE.Texture, maxW: number, maxH: number) => {
  const img = tex.image as { width: number; height: number } | undefined;
  const aspect = img && img.height ? img.width / img.height : 16 / 9;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return { w, h };
};

const Screen: React.FC<{ tex: THREE.Texture | null }> = ({ tex }) => {
  if (!tex) return null;
  const { w, h } = fit(tex, SCREEN_W, SCREEN_H);
  return (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const Monitor: React.FC<{ tex: THREE.Texture | null; children?: React.ReactNode }> = ({ tex, children }) => {
  const { w, h } = tex ? fit(tex, SCREEN_W, SCREEN_H) : { w: SCREEN_W, h: SCREEN_H };
  const bw = w + 0.2;
  const bh = Math.max(h + 0.22, 0.72);
  return (
    <group position={[0, 0.28, 0]} rotation={[0, -0.16, 0]}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[bw, bh, 0.08]} />
        <meshStandardMaterial color="#1A2833" roughness={0.35} metalness={0.45} />
      </mesh>
      <group position={[0, 0, 0.01]}>
        <Screen tex={tex} />
      </group>
      <mesh position={[0, -bh / 2 - 0.16, 0.02]}>
        <boxGeometry args={[0.18, 0.32, 0.08]} />
        <meshStandardMaterial color="#243440" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, -bh / 2 - 0.34, 0.15]}>
        <boxGeometry args={[0.9, 0.05, 0.4]} />
        <meshStandardMaterial color="#1A2833" roughness={0.4} metalness={0.4} />
      </mesh>
      {children}
    </group>
  );
};

type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [0.1, 0.2, 7.55], look: [0, 0.08, 0], d: 0 },
  { at: 0.04, pos: [0.05, 0.16, 7.15], look: [0, 0.06, 0], d: 1.8 },
  { at: T.linea.audio - 0.12, pos: [0.08, 0.16, 6.95], look: [0.02, 0.05, 0], d: 1.0 },
  { at: T.linea.codigo - 0.12, pos: [0.02, 0.12, 7.35], look: [0, 0.03, 0], d: 0.9 },
  { at: T.linea.guia - 0.12, pos: [0.04, 0.12, 6.5], look: [0, 0.03, 0], d: 1.0 },
  { at: T.linea.segundo - 0.12, pos: [0.04, 0.14, 7.25], look: [0, 0.04, 0], d: 0.9 },
  { at: T.linea.declarar - 0.12, pos: [0.04, 0.12, 6.7], look: [0, 0.02, 0], d: 1.0 },
  { at: T.linea.elige - 0.12, pos: [0.05, 0.14, 7.2], look: [0, 0.04, 0], d: 0.9 },
  { at: T.linea.politica - 0.1, pos: [0.04, 0.12, 7.05], look: [0, 0.02, 0], d: 1.0 },
  { at: T.linea.ficha - 0.1, pos: [0.04, 0.12, 6.6], look: [0, 0.03, 0], d: 1.0 },
  { at: T.linea.cta - 0.1, pos: [0.05, 0.15, 7.25], look: [0, 0.05, 0], d: 1.1 },
  { at: T.linea.cierre, pos: [0.05, 0.14, 7.55], look: [0, 0.05, 0], d: 1.3 },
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

const shotFor = (t: number): ShotName => {
  if (t < T.linea.codigo) return "theo";
  if (t < T.linea.guia) return "github";
  if (t < T.linea.segundo) return "apple254";
  if (t < T.linea.declarar) return "theo";
  if (t < T.linea.elige) return "apple512";
  if (t < T.linea.politica) return "theo";
  if (t < T.linea.ficha) return "privacy";
  if (t < T.linea.cta) return "store";
  return "theo";
};

const World: React.FC<Record<ShotName, THREE.Texture | null>> = (shots) => {
  const { t } = useT();
  const tex = shots[shotFor(t)];
  const screenH = tex ? fit(tex, SCREEN_W, SCREEN_H).h : SCREEN_H;
  const labelAnchor: [number, number, number] = [-0.2, -screenH / 2 - 0.18, 0.2];
  const labelAt: [number, number, number] = [-0.55, -screenH / 2 - 0.62, 0.32];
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
      <group scale={1.0} position={[0, -0.22, 0]}>
        <Monitor tex={tex}>
          <Label txt="POST" sub="Theo, 02:10" anchor={labelAnchor} at={labelAt} o={t < 0.05 ? 1 : win(t, 0, T.linea.audio)} w={1.55} col={BLUE} />
          <Label txt="AUDIO" sub="según Theo" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.audio, T.linea.codigo)} w={1.55} col={AMBER} />
          <Label txt="CODIGO" sub="pide el permiso" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.codigo, T.linea.guia)} w={1.6} col={BLUE} />
          <Label txt="GUIA" sub="usos previstos" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.guia, T.linea.segundo)} w={1.65} col={BLUE} />
          <Label txt="SEGUN THEO" sub="segundo motivo" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.segundo, T.linea.declarar)} w={1.75} col={AMBER} />
          <Label txt="TERCEROS" sub="también una IA" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.declarar, T.linea.elige)} w={1.7} col={BLUE} />
          <Label txt="DICE THEO" sub="elige el proveedor" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.elige, T.linea.politica)} w={1.8} col={AMBER} />
          <Label txt="POLITICA" sub="si tú lo pides" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.politica, T.linea.ficha)} w={1.65} col={BLUE} />
          <Label txt="APP STORE" sub="2.6.2, 15 dic" anchor={labelAnchor} at={labelAt} o={win(t, T.linea.ficha, T.linea.cta)} w={1.7} col={AMBER} />
        </Monitor>
      </group>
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
  const fadeFrom = timing.words[timing.words.length - 1].end + 1;
  const fade = t > fadeFrom ? clamp01((t - fadeFrom) / 0.7) * 0.55 : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(59,158,255,0.08) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr-t3apple">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr-t3apple)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};

export const T3appleReel: React.FC = () => {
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
