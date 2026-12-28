// Reel speedy: el aviso de SmartScreen sobre T3 Code (2026-12-28).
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

const T = {
  windows: A("windows"),
  captura: A("captura"),
  smart: A("smartscreen"),
  theo: A("theo", 1),
  millon: A("millón"),
  cifra: A("cifra"),
  azure: A("azure"),
  pide2: A("pide", 1),
  microsoft: A("microsoft", 1),
  firmada: A("firmada"),
  falsa: A("falsa"),
  firma: A("firma"),
  amigo: A("amigo"),
  sigueme: A("sígueme"),
};

const BG = "#0A1A24";
const BLUE = "#3B9EFF";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  windows: BLUE,
  theo: BLUE,
  smartscreen: AMBER,
  millón: AMBER,
  azure: BLUE,
  microsoft: BLUE,
  reputación: AMBER,
  falsa: AMBER,
  firma: BLUE,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];
const win = (t: number, a: number, b: number, f = 0.25) => clamp01((t - a) / f) * clamp01((b - t) / f);

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts t3smart"));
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

const Screen: React.FC<{ tex: THREE.Texture | null; w: number; h: number; o?: number }> = ({ tex, w, h, o = 1 }) => {
  if (!tex || o <= 0.01) return null;
  return (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={o} />
    </mesh>
  );
};

const Monitor: React.FC<{ tex: THREE.Texture | null; dim: number }> = ({ tex, dim }) => (
  <group position={[0, 0.15, 0]} rotation={[0, -0.28, 0]}>
    <mesh position={[0, 0, -0.04]}>
      <boxGeometry args={[3.35, 1.9, 0.08]} />
      <meshStandardMaterial color="#1A2833" roughness={0.35} metalness={0.45} />
    </mesh>
    <group position={[0, 0, 0.01]}>
      <Screen tex={tex} w={3.2} h={1.66} o={1 - dim * 0.35} />
    </group>
    <mesh position={[0, -1.12, 0.02]}>
      <boxGeometry args={[0.18, 0.35, 0.08]} />
      <meshStandardMaterial color="#243440" roughness={0.4} metalness={0.5} />
    </mesh>
    <mesh position={[0, -1.32, 0.15]}>
      <boxGeometry args={[0.9, 0.05, 0.4]} />
      <meshStandardMaterial color="#1A2833" roughness={0.4} metalness={0.4} />
    </mesh>
  </group>
);

const Seal: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.01) return null;
  return (
    <group position={[0.72, -0.92, 0.95]} rotation={[0.2, -0.35, 0]}>
      <mesh>
        <cylinderGeometry args={[0.28, 0.28, 0.06, 32]} />
        <meshStandardMaterial color="#C9A15A" metalness={0.75} roughness={0.28} transparent opacity={o} />
      </mesh>
      <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.18, 0.025, 10, 28]} />
        <meshStandardMaterial color="#F0D59A" metalness={0.8} roughness={0.25} transparent opacity={o} />
      </mesh>
    </group>
  );
};

const DocCard: React.FC<{ tex: THREE.Texture | null; o: number }> = ({ tex, o }) => {
  if (!tex || o <= 0.01) return null;
  const img = tex.image as { width: number; height: number };
  const w = 2.15;
  const h = w * (img.height / img.width);
  return (
    <group position={[0, 0.05, 1.15]} rotation={[0, 0.08, 0]}>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[w + 0.08, h + 0.08, 0.03]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.6} transparent opacity={o} />
      </mesh>
      <Screen tex={tex} w={w} h={h} o={o} />
    </group>
  );
};

const RepBar: React.FC<{ fill: number; o: number }> = ({ fill, o }) => {
  if (o <= 0.01) return null;
  return (
    <group position={[0, -0.78, 0.85]}>
      <mesh>
        <boxGeometry args={[2.2, 0.12, 0.06]} />
        <meshStandardMaterial color="#1A2833" roughness={0.5} transparent opacity={o} />
      </mesh>
      <mesh position={[-1.1 + 1.05 * fill, 0, 0.02]}>
        <boxGeometry args={[Math.max(0.02, 2.1 * fill), 0.08, 0.04]} />
        <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.35} roughness={0.4} transparent opacity={o} />
      </mesh>
    </group>
  );
};

type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [0.35, 0.2, 3.15], look: [0.05, 0.18, 0.2], d: 0 },
  { at: 0.05, pos: [0.2, 0.16, 2.85], look: [0.02, 0.18, 0.25], d: 2.2 },
  { at: T.captura - 0.15, pos: [0.7, 0.4, 5.0], look: [0, 0.12, 0], d: 1.1 },
  { at: T.smart - 0.1, pos: [0.25, 0.18, 3.15], look: [0.02, 0.16, 0.2], d: 1.0 },
  { at: T.theo - 0.1, pos: [1.15, 0.5, 5.4], look: [0.05, 0.08, 0], d: 1.3 },
  { at: T.cifra - 0.1, pos: [0.35, 0.4, 6.3], look: [0, 0.1, 0], d: 1.2 },
  { at: T.azure - 0.1, pos: [0.15, -0.15, 6.2], look: [0.15, -0.28, 0.3], d: 1.1 },
  { at: T.pide2 - 0.1, pos: [0.25, 0.16, 3.05], look: [0.02, 0.16, 0.2], d: 1.0 },
  { at: T.microsoft - 0.15, pos: [0.02, 0.08, 7.3], look: [0, 0.0, 1.1], d: 1.1 },
  { at: T.firmada - 0.1, pos: [0.05, -0.2, 6.6], look: [0, -0.25, 0.7], d: 1.1 },
  { at: T.falsa - 0.1, pos: [0.2, 0.16, 3.1], look: [0, 0.16, 0.2], d: 1.0 },
  { at: T.firma - 0.1, pos: [0.35, 0.1, 3.3], look: [0.02, 0.08, 0.2], d: 1.0 },
  { at: T.amigo - 0.1, pos: [1.15, 0.55, 5.6], look: [0.05, 0.05, 0], d: 1.4 },
  { at: T.sigueme, pos: [1.0, 0.42, 5.15], look: [0.02, 0.08, 0], d: 1.6 },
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

const World: React.FC<{ shot: THREE.Texture | null; site: THREE.Texture | null; docs: THREE.Texture | null }> = ({ shot, site, docs }) => {
  const { t } = useT();
  const useSite = t >= T.cifra && t < T.azure;
  const tex = useSite ? site : shot;
  const dim = t >= T.microsoft && t < T.falsa ? 0.7 : 0;
  const seal = t < T.azure ? 0 : t > T.pide2 + 0.8 ? 1 - io(t, T.pide2 + 0.8, 0.35) : io(t, T.azure - 0.1, 0.4);
  const card = t < T.microsoft ? 0 : t > T.falsa ? 1 - io(t, T.falsa, 0.35) : io(t, T.microsoft - 0.05, 0.4);
  const bar = t < T.firmada ? 0 : t > T.falsa + 0.4 ? 1 - io(t, T.falsa + 0.4, 0.3) : io(t, T.firmada, 0.35);
  const fill = t < T.firmada ? 0 : io(t, T.firmada, 1.6);
  const cool = t >= T.smart && t < T.theo ? 0.78 : 1;
  return (
    <>
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.42 * cool} />
      <directionalLight position={[3, 5, 6]} intensity={1.35 * cool} />
      <directionalLight position={[-4, 2, -3]} intensity={1.05} color="#7FDBDA" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.45, 0]}>
        <circleGeometry args={[7, 48]} />
        <meshStandardMaterial color="#07141C" roughness={0.95} />
      </mesh>
      <Monitor tex={tex} dim={dim} />
      <Seal o={seal} />
      <DocCard tex={docs} o={card} />
      <RepBar fill={fill} o={bar} />
      
      <Label txt="SMARTSCREEN" anchor={[0.35, -0.28, 0.5]} at={[-0.15, -0.62, 0.55]} o={win(t, T.smart + 0.15, T.theo)} w={1.25} col={AMBER} />
      <Label txt="SEGUN THEO" sub="un millon" anchor={[0.02, -0.42, 0.18]} at={[-0.55, 1.2, 0.32]} o={win(t, T.millon + 0.2, T.cifra)} w={1.2} col={AMBER} />
      <Label txt="LA WEB" sub="mas de 500.000 devs" anchor={[-0.55, 0.32, 0.2]} at={[-0.95, 1.18, 0.3]} o={win(t, T.cifra + 0.35, T.azure)} w={1.55} />
      <Label txt="SEGUN THEO" sub="firma en Azure" anchor={[0.55, -0.78, 0.95]} at={[-0.55, -1.16, 0.75]} o={win(t, T.azure + 0.25, T.pide2)} w={1.45} col={BLUE} />
      <Label txt="MICROSOFT" sub="documentacion" anchor={[-0.7, 0.55, 1.15]} at={[-0.85, 0.98, 1.15]} o={win(t, T.microsoft + 0.25, T.firmada)} w={1.2} col={BLUE} />
      <Label txt="REPUTACION" anchor={[0.85, -0.78, 0.9]} at={[-0.95, -1.12, 0.95]} o={win(t, T.firmada + 0.25, T.falsa)} w={1.25} col={AMBER} />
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

const Figure: React.FC = () => {
  const { t } = useT();
  if (t < T.millon - 0.1 || t > T.cifra) return null;
  const n = Math.round(1000000 * io(t, T.millon - 0.1, 0.8));
  return (
    <Abs style={{ top: 1240, left: 0, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 92, color: "#fff" }}>
      {n.toLocaleString("es-ES")}
    </Abs>
  );
};

const Credit: React.FC = () => {
  const { t } = useT();
  const txt =
    t < T.cifra
      ? "Captura del post citado"
      : t < T.azure
        ? "Captura de t3.codes"
        : t >= T.microsoft && t < T.falsa
          ? "Captura de Microsoft Learn"
          : t < T.microsoft
            ? "Captura del post citado"
            : "";
  if (!txt) return null;
  return <Abs style={{ left: 40, top: 1548, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>{txt}</Abs>;
};

const Grain: React.FC = () => {
  const { frame, t } = useT();
  const fade = t > timing.duration ? clamp01((t - timing.duration) / 0.8) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(59,158,255,0.08) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr-t3smart">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr-t3smart)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};

export const T3smartReel: React.FC = () => {
  const fonts = useFonts();
  const shot = useShot("t3smart/quoted-warning.jpg");
  const site = useShot("t3smart/t3codes-500k.png");
  const docs = useShot("t3smart/ms-reputation.png");
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: SHOTS[0].pos, fov: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World shot={shot} site={site} docs={docs} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      <Abs style={{ right: 40, top: 1548, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Credit />
      <Captions />
      <Figure />
      <Grain />
    </AbsoluteFill>
  );
};
