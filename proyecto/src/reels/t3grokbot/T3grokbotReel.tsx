// Reel speedy: Theo enseña cómo conectar T3 Code con Grok Bot por MCP (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_t3grokbot.mjs
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import timingJson from "./timing.json";

type Wd = { w: string; start: number; end: number; line: number };
type V3 = [number, number, number];
const timing = timingJson as { duration: number; placeholder?: boolean; words: Wd[] };
export const DURATION = timing.duration + 1.2;

// Anclas por palabra. `S(palabra, atrás)` devuelve el inicio de la frase: `atrás` palabras antes del ancla.
const A = makeA(timing.words);
const S = (word: string, back = 0, n = 0) => {
  const alts = word.split("|").map(norm);
  let seen = 0;
  const i = timing.words.findIndex((w) => alts.includes(norm(w.w)) && seen++ === n);
  if (i < 0) throw new Error(`Palabra no encontrada: ${word}`);
  return timing.words[Math.max(0, i - back)].start - 0.15;
};

// Inicio de la aparición de `word` posterior a `after` (para palabras repetidas).
const after = (word: string, from: number, fallback = 1) =>
  timing.words.find((w) => w.start >= from && word.split("|").includes(norm(w.w)))?.start ?? from + fallback;
const lanza = S("lanza", 3), riesgo = S("ultimo", 2, 1), superv = S("supervisado", 3);
const T = {
  puente: S("conecta", 1),
  ultimo: A("cuidado"),
  post: S("theo", 1),
  connect: S("activar", 1),
  buscar: S("buscador", 2),
  eliges: after("eliges", S("buscador", 2), 2.6),
  apps: S("marcas"),
  enviar: after("mensaje", S("marcas"), 2) - 0.45,
  mando: S("decides", 1),
  lectura: S("lectura", 2),
  lanza,
  claude: after("claude", lanza, 3) - 0.6,
  codex: after("codex", lanza, 3.8) - 0.3,
  consume: S("consume", 2),
  riesgo,
  total: after("acceso", riesgo, 1.65),
  supervisado: superv,
  super: A("supervisado"),
  revocar: S("arrepientes", 2),
  cortas: after("cortas", S("arrepientes", 2), 1.3),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const GREEN = "#3DDC97";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  cuatro: BLUE, "4": BLUE, mcp: BLUE, lectura: BLUE, total: AMBER, preguntarte: AMBER, supervisado: GREEN,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NAMES = ["post", "connect", "buscar", "apps", "conectar", "lectura", "revocar", "logo_grokbot", "logo_t3", "logo_claude", "logo_codex"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("t3grokbot assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`t3grokbot/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga t3grokbot/${n}.png`))),
      );
    Promise.all([...NAMES.map(load), document.fonts.load("800 40px Inter"), document.fonts.load("500 30px 'JetBrains Mono'"), document.fonts.load("700 30px 'JetBrains Mono'")])
      .then((list) => {
        setTexs(Object.fromEntries(NAMES.map((n, i) => [n, list[i]])) as Texs);
        continueRender(h);
      })
      .catch((e) => cancelRender(e));
  }, [h]);
  return texs;
};

// ---------- escenas ----------
// D = 8: 1 unidad ≈ 330 px; y = 0 cae en el píxel 960.
// box = [ancho, alto máximo]. pose: "tall" en vertical, "wide" con los nodos a los lados, "solo" únicamente el núcleo, "none" oculto.
// hl = [x, y, ancho, alto] en fracción de la imagen para encuadrar un elemento.
type Pose = "tall" | "wide" | "solo" | "none";
type Sc = { at: number; img?: Name; box?: [number, number]; rot?: number; pose?: Pose; max?: number; hl?: [number, number, number, number]; hlAt?: number; cam: V3; cam2: V3; fast?: boolean };
const SC: Sc[] = [
  { at: -1, cam: [0.22, 0.35, 8.3], cam2: [0.08, 0.2, 8.0] },
  { at: T.puente, cam: [0.08, 0.2, 8.0], cam2: [-0.25, 0.3, 8.0] },
  { at: T.post, img: "post", box: [2.8, 1.1], rot: -0.14, pose: "wide", cam: [-0.08, 0.15, 8.2], cam2: [-0.02, 0.15, 8.05] },
  { at: T.connect, img: "connect", box: [2.7, 1.1], rot: 0.14, pose: "wide", cam: [0, 0.15, 8.1], cam2: [0.1, 0.15, 8.1] },
  { at: T.buscar, img: "buscar", box: [2.8, 1.2], rot: 0.12, pose: "wide", hl: [0.025, 0.55, 0.975, 0.215], hlAt: T.eliges, cam: [0.1, 0.15, 8.1], cam2: [0.16, 0.15, 8.05] },
  { at: T.apps, img: "apps", box: [2.95, 2.5], rot: -0.1, pose: "none", cam: [-0.06, 0.1, 8.2], cam2: [-0.02, 0.1, 8.05] },
  { at: T.enviar, img: "conectar", box: [2.95, 1.2], rot: 0.1, pose: "wide", hl: [0.012, 0.06, 0.976, 0.21], hlAt: T.enviar + 0.4, cam: [0.04, 0.15, 8.2], cam2: [0, 0.15, 8.05] },
  { at: T.mando, pose: "solo", cam: [-0.1, 0.3, 8.6], cam2: [-0.05, 0.2, 8.0] },
  { at: T.lectura, img: "lectura", box: [2.7, 1], rot: 0.12, pose: "wide", cam: [0.1, 0.15, 8.15], cam2: [0.04, 0.15, 8.05] },
  { at: T.lanza, cam: [-0.25, 0.3, 8.2], cam2: [0.1, 0.2, 8.1] },
  { at: T.consume, cam: [0.1, 0.2, 8.1], cam2: [0.18, 0.3, 8.5] },
  { at: T.riesgo, cam: [0.1, 0.2, 8.8], cam2: [-0.1, 0.1, 8.0] },
  { at: T.supervisado, cam: [-0.1, 0.1, 8.0], cam2: [-0.2, 0.3, 8.5], fast: true },
  { at: T.revocar, img: "revocar", box: [2.7, 1], rot: -0.12, pose: "wide", cam: [-0.1, 0.15, 8.1], cam2: [0, 0.15, 8.1] },
  { at: T.cta, cam: [-0.2, 0.35, 8.3], cam2: [0.2, 0.25, 8.2] },
];
const idx = (t: number) => SC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const endOf = (i: number) => SC[i + 1]?.at ?? DURATION;
const camOf = (i: number, t: number): V3 => {
  const a = Math.max(0, SC[i].at);
  const d = SC[i].fast ? 1.2 : endOf(i) - a;
  return mix3(SC[i].cam, SC[i].cam2, io(t, a, d));
};

const placeCam = (cam: THREE.PerspectiveCamera, t: number) => {
  const i = idx(t);
  const [ang, h, d] = i === 0 ? camOf(0, t) : mix3(camOf(i - 1, t), camOf(i, t), io(t, SC[i].at, 0.9));
  const hit = [T.total + 0.2].find((s) => t > s && t < s + 0.35);
  const sh = hit !== undefined ? (1 - (t - hit) / 0.35) * 0.04 : 0;
  cam.fov = 40;
  cam.aspect = 1080 / 1920;
  cam.position.set(Math.sin(ang) * d + Math.sin(t * 0.6) * 0.06 + Math.sin(t * 83) * sh, h + Math.cos(t * 0.8) * 0.05 + Math.cos(t * 71) * sh, Math.cos(ang) * d);
  cam.lookAt(0, 0, 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};
const projCam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 100);
const toPx = (p: V3, t: number) => {
  placeCam(projCam, t);
  const v = new THREE.Vector3(...p).project(projCam);
  return [(v.x + 1) * 540, (1 - v.y) * 960];
};

// ---------- texturas dibujadas ----------
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
const radial = (inner: string) =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// ---------- fondo: suelo en perspectiva y polvo ----------
const Backdrop: React.FC<{ t: number; tint: string }> = ({ t, tint }) => {
  const grid = useMemo(() => canvasTex(1024, 1024, (c) => {
    c.strokeStyle = "rgba(120,170,220,0.38)";
    c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 48) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.moveTo(0, i); c.lineTo(1024, i); c.stroke();
    }
    const g = c.createRadialGradient(512, 512, 50, 512, 512, 500);
    g.addColorStop(0, "#000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
  }), []);
  const glow = useMemo(() => radial("rgba(255,255,255,0.9)"), []);
  return (
    <group>
      <sprite position={[0, 0, -6]} scale={[9, 12, 1]}>
        <spriteMaterial map={glow} color={tint} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <mesh rotation={[-1.25, 0, 0]} position={[0, -3.3, -4]}>
        <planeGeometry args={[16, 16]} />
        <meshBasicMaterial map={grid} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      {[4.2, 5.4, 6.8].map((r, i) => (
        <mesh key={i} position={[0, 0, -4 - i * 1.5]} rotation={[0, 0, t * (0.03 + i * 0.01)]}>
          <torusGeometry args={[r, 0.03 + i * 0.015, 8, 96]} />
          <meshStandardMaterial color="#14293A" roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: 36 }, (_, i) => (
        <sprite key={i} position={[(rnd(i, 1) - 0.5) * 6, ((rnd(i, 2) * 8 + t * 0.06) % 8) - 4, -1.5 - rnd(i, 4) * 3]} scale={[0.07, 0.07, 1]}>
          <spriteMaterial map={glow} color="#8FC0EE" transparent opacity={0.12 + 0.12 * Math.sin(t + i)} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

// ---------- pantalla con la captura real ----------
const fit = (tex: THREE.Texture, box: V3) => {
  const img = tex.image as { width: number; height: number };
  const ar = img.width / img.height;
  const w = Math.min(box[0], box[1] * ar);
  return { w, h: w / ar };
};
const panelGeo = (tex: THREE.Texture, i: number, t: number, box: V3) => {
  const s = SC[i];
  const { w, h } = fit(tex, box);
  const kin = ease(t, s.at - 0.05, 0.45);
  const kout = ease(t, endOf(i) - 0.2, 0.25, Easing.in(Easing.cubic));
  // Las pantallas entran por la derecha y salen por la izquierda.
  const pos: V3 = [(1 - kin - kout) * 3, box[2], -(1 - kin + kout) * 1.5];
  const rot: V3 = [0, (s.rot ?? 0) - (1 - kin) * 1.1 + kout * 1.1 + Math.sin(t * 0.5) * 0.03, 0];
  return { w, h, pos, rot, on: t > s.at - 0.05 && kout < 1 };
};

// Marco que señala un elemento de la captura.
const Highlight: React.FC<{ t: number; hl: [number, number, number, number]; w: number; h: number }> = ({ t, hl, w, h }) => {
  const o = clamp01(t / 0.25);
  if (o <= 0) return null;
  const bw = Math.min(hl[2], 0.995 - hl[0]) * w, bh = hl[3] * h, e = 0.022;
  const bars: [number, number, number, number][] = [[0, bh / 2, bw + e, e], [0, -bh / 2, bw + e, e], [-bw / 2, 0, e, bh], [bw / 2, 0, e, bh]];
  return (
    <group position={[(hl[0] - 0.5) * w + bw / 2, (0.5 - hl[1] - hl[3] / 2) * h, 0.02]} scale={1.08 - 0.08 * o}>
      {bars.map(([x, y, sw, sh], k) => (
        <mesh key={k} position={[x, y, 0]}><planeGeometry args={[sw, sh]} /><meshBasicMaterial color={BLUE} transparent opacity={o} toneMapped={false} /></mesh>
      ))}
    </group>
  );
};

const Panel: React.FC<{ i: number; t: number; tex: THREE.Texture; box: V3 }> = ({ i, t, tex, box }) => {
  const g = panelGeo(tex, i, t, box);
  const { w, h } = g;
  const s = SC[i];
  const body = useMemo(() => new RoundedBoxGeometry(w + 0.12, h + 0.12, 0.1, 4, 0.045), [w, h]);
  if (!g.on) return null;
  return (
    <group position={g.pos} rotation={g.rot}>
      <mesh geometry={body} position={[0, 0, -0.055]}>
        <meshStandardMaterial color="#35506A" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {s.hl && <Highlight t={t - (s.hlAt ?? s.at)} hl={s.hl} w={w} h={h} />}
    </group>
  );
};

// ---------- el objeto: distribuidor de tareas ----------
// [x, y, radio] de Grok Bot, Claude Code y Codex en cada pose, y límites [izq, der, abajo, arriba].
type PoseDef = { n: V3[]; lim: [number, number, number, number] };
const POSES: Record<Pose, PoseDef> = {
  tall: { n: [[0, 1.3, 0.3], [-0.95, -1.08, 0.29], [0.95, -1.08, 0.29]], lim: [-1.4, 1.4, -1.62, 1.64] },
  wide: { n: [[-1.25, 0, 0.28], [1.25, 0.56, 0.24], [1.25, -0.44, 0.24]], lim: [-1.68, 1.72, -0.9, 0.84] },
  solo: { n: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], lim: [-0.78, 0.78, -0.74, 0.74] },
  none: { n: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], lim: [-0.78, 0.78, -0.74, 0.74] },
};
const poseOf = (i: number): Pose => SC[i].pose ?? "tall";
type Lay = { at: V3; cy: number }[]; // [x, y, escala] del núcleo y altura de la pantalla
const FOOT = -1.3, TOP = 1.5;
const layout = (texs: Texs): Lay =>
  SC.map((s, i) => {
    const [l, r, b, u] = POSES[poseOf(i)].lim;
    const h = s.img ? fit(texs[s.img], [s.box![0], s.box![1], 0]).h : 0;
    if (poseOf(i) === "none") return { at: [0, (TOP + FOOT) / 2 - h / 2, 0], cy: (TOP + FOOT) / 2 };
    const sep = s.img ? 0.24 : 0;
    const room = TOP - FOOT - h - sep;
    const sc = Math.min(s.max ?? (poseOf(i) === "solo" ? 1.35 : 1.1), room / (u - b), (poseOf(i) === "tall" ? 2.8 : 2.85) / (r - l));
    const total = h + sep + (u - b) * sc;
    const top = (TOP + FOOT) / 2 + total / 2;
    return { at: [-((l + r) / 2) * sc, top - h - sep - u * sc, sc], cy: top - h / 2 };
  });
const blend = (t: number) => {
  const i = idx(t);
  return { i, j: Math.max(0, i - 1), k: i === 0 ? 1 : io(t, SC[i].at - 0.1, 0.6) };
};
const hubAt = (L: Lay, t: number): V3 => {
  const { i, j, k } = blend(t);
  return mix3(L[j].at, L[i].at, k);
};
const nodeAt = (m: number, t: number): V3 => {
  const { i, j, k } = blend(t);
  return mix3(POSES[poseOf(j)].n[m], POSES[poseOf(i)].n[m], k);
};
const tallness = (t: number) => {
  const { i, j, k } = blend(t);
  return mix(poseOf(j) === "tall" ? 1 : 0, poseOf(i) === "tall" ? 1 : 0, k);
};
const world = ([x, y, s]: V3, lx: number, ly: number): V3 => [x + lx * s, y + ly * s, 0];

// Permisos: solo lectura, supervisado, aceptar ediciones, auto y acceso total.
const LEVELS: [number, number, number][] = [
  [-1, 3, 0], [T.mando - 0.1, 0, 0.4], [T.mando + 0.6, 4, 0.6], [T.lectura - 0.6, 0, 0.5], [T.lectura + 0.3, 1, 0.5], [T.lanza + 0.3, 3, 0.8],
  [T.riesgo, 3, 0], [T.total - 0.35, 5, 0.6], [T.super - 0.2, 2, 0.7], [T.cortas - 0.1, 0, 0.6], [T.cta + 0.2, 2, 0.8],
];
const level = (t: number) => {
  let v = LEVELS[0][1];
  for (const [a, to, d] of LEVELS.slice(1)) if (t >= a) v = mix(v, to, d ? io(t, a, d) : 1);
  return v;
};
const live = (t: number) => 1 - io(t, T.cortas - 0.1, 0.5) * (1 - io(t, T.cta + 0.2, 0.6));
const stateCol = (t: number) => (t >= T.total - 0.1 && t < T.super ? AMBER : t >= T.super ? GREEN : BLUE);
const nodeOn = (m: number, t: number) => {
  if (m === 0) return 1;
  const off = m === 1 ? win(t, T.lanza, T.claude, 0.2) : t < T.post ? 1 : win(t, T.lanza, T.codex, 0.2);
  return 1 - off;
};

const NAME_TEX = (txt: string) => canvasTex(560, 100, (c) => {
  c.font = "800 64px Inter";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = "rgba(0,0,0,0.9)";
  c.shadowBlur = 12;
  c.fillStyle = "#FFFFFF";
  c.fillText(txt, 280, 52);
});

const Puck: React.FC<{ tex: THREE.Texture; rim: string; on: number; name?: THREE.Texture; nameO?: number; nameAt?: V3; nameW?: number }> = ({ tex, rim, on, name, nameO = 0, nameAt = [0, -1.42, 0.3], nameW = 3.7 }) => {
  const body = useMemo(() => new THREE.LatheGeometry([[0, -0.3], [0.86, -0.3], [1.04, -0.16], [1.08, 0.1], [1.0, 0.24], [0.9, 0.24]].map(([x, y]) => new THREE.Vector2(x, y)), 64), []);
  const g = 0.35 + 0.65 * on;
  return (
    <group>
      <mesh geometry={body} rotation={[Math.PI / 2, 0, 0]}><meshStandardMaterial color="#8FA3B5" roughness={0.32} metalness={0.5} emissive="#101C26" /></mesh>
      <mesh position={[0, 0, 0.245]}><circleGeometry args={[0.9, 64]} /><meshBasicMaterial map={tex} color={new THREE.Color(g, g, g)} toneMapped={false} /></mesh>
      <mesh position={[0, 0, 0.25]}><torusGeometry args={[0.95, 0.045, 12, 72]} /><meshBasicMaterial color={on > 0.5 ? rim : "#3A4C5C"} toneMapped={false} /></mesh>
      {name && nameO > 0.02 && (
        <mesh position={nameAt} scale={[nameW, nameW / 5.6, 1]} renderOrder={5}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={name} transparent opacity={nameO * (0.5 + 0.5 * on)} depthTest={false} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

const CORE = 0.46, RING = 0.62;
const SPAN = (360 / 5) * (Math.PI / 180);
const arc = (k: number) => new THREE.TorusGeometry(RING, 0.045, 12, 24, SPAN - 0.12).rotateZ(-(k + 1) * SPAN + 0.06 + Math.PI / 2);

const Pipe: React.FC<{ from: V3; to: V3; tall: number; t: number; col: string; flow: number }> = ({ from, to, tall, t, col, flow }) => {
  const a = new THREE.Vector3(from[0], from[1], -0.08), b = new THREE.Vector3(to[0], to[1], -0.08);
  // En vertical el tubo sale hacia arriba o abajo; en horizontal, hacia los lados.
  const bend = (p: THREE.Vector3, q: THREE.Vector3) => new THREE.Vector3(mix((p.x + q.x) / 2, p.x, tall), mix(p.y, (p.y + q.y) / 2, tall), p.z);
  const curve = new THREE.CubicBezierCurve3(a, bend(a, b), bend(b, a), b);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 28, 0.035, 10, false]} />
        <meshStandardMaterial color="#4A6177" roughness={0.4} metalness={0.4} emissive={col} emissiveIntensity={0.35 * flow} />
      </mesh>
      {flow > 0.05 && [0, 1, 2].map((k) => {
        const p = curve.getPoint((t * 0.55 + k / 3) % 1);
        return <mesh key={k} position={p} scale={0.07 * flow}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

const Hub: React.FC<{ texs: Texs; L: Lay; t: number }> = ({ texs, L, t }) => {
  const arcs = useMemo(() => [0, 1, 2, 3, 4].map(arc), []);
  const shadow = useMemo(() => radial("rgba(0,0,0,0.7)"), []);
  const names = useMemo(() => ["Grok Bot", "Claude Code", "Codex"].map(NAME_TEX), []);
  const at = hubAt(L, t), tall = tallness(t), lv = level(t), col = stateCol(t), on = live(t);
  const nodes: Name[] = ["logo_grokbot", "logo_claude", "logo_codex"];
  const warn = win(t, T.ultimo, T.post, 0.2);
  const zero: V3 = [0, 0, 0];
  if (at[2] < 0.02) return null;
  return (
    <group position={[at[0], at[1], 0]} scale={at[2]} rotation={[0, Math.sin(t * 0.7) * 0.08, 0]}>
      <mesh position={[0, -0.1, -0.4]}><planeGeometry args={[2.4, 2.4]} /><meshBasicMaterial map={shadow} transparent depthWrite={false} /></mesh>
      {nodes.map((nm, m) => {
        const n = nodeAt(m, t);
        if (n[2] < 0.03) return null;
        const o = Math.min(on, nodeOn(m, t));
        const flow = o * (m === 0 ? clamp01(lv) : clamp01(lv - 1.2));
        return (
          <group key={nm}>
            <Pipe from={m === 0 ? n : zero} to={m === 0 ? zero : n} tall={tall} t={t + m * 0.4} col={col} flow={flow} />
            <group position={[n[0], n[1], 0.02]} scale={n[2]}>
              <Puck tex={texs[nm]} rim={col} on={o} name={names[m]} nameW={mix(0.95, 1.1, tall) / Math.max(n[2], 0.15)} nameO={n[2] < 0.2 ? 0 : ease(Math.abs(tall - 0.5), 0.3, 0.2)} nameAt={m === 0 && tall > 0.5 ? [-2.3, 0, 0.3] : [0, -1.55, 0.3]} />
            </group>
          </group>
        );
      })}
      {arcs.map((g, k) => {
        const lit = clamp01(lv - k);
        const c = k === 4 && warn > 0.3 ? AMBER : lit > 0.5 ? col : "#33485A";
        return <mesh key={k} geometry={g} position={[0, 0, 0.05 + 0.05 * lit]}><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25 + lit * 0.6} roughness={0.35} /></mesh>;
      })}
      <mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.7, 0.66, 0.12, 72]} /><meshStandardMaterial color="#22364A" roughness={0.45} metalness={0.3} /></mesh>
      <group scale={CORE} position={[0, 0, 0.12]}><Puck tex={texs.logo_t3} rim={on > 0.5 ? col : "#3A4C5C"} on={0.4 + 0.6 * on} /></group>
    </group>
  );
};

type Assets = { texs: Texs; L: Lay };
const World: React.FC<Assets> = ({ texs, L }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  const col = stateCol(t);
  const tint = col === AMBER ? "#6A4A1C" : col === GREEN ? "#1C5E48" : "#1D5C8F";
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 10, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 3, -3]} intensity={2.4} color="#7FDBDA" />
      <Backdrop t={t} tint={tint} />
      {SC.map((s, j) => s.img && t > s.at - 0.1 && t < endOf(j) + 0.2 && <Panel key={j} i={j} t={t} tex={texs[s.img]} box={[s.box![0], s.box![1], L[j].cy]} />)}
      <Hub texs={texs} L={L} t={t} />
    </>
  );
};

// ---------- capa 2D anclada al 3D ----------
type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, L: Lay) => V3; pos?: [number, number]; col?: string };
const onRing = (deg = 240) => (t: number, L: Lay) => world(hubAt(L, t), Math.cos((deg * Math.PI) / 180) * RING, Math.sin((deg * Math.PI) / 180) * RING);
const LOW: [number, number] = [300, 1430];
const LABELS: Lab[] = [
  { a: -1, b: T.puente, txt: "CONEXIÓN POR MCP", sub: "vía T3 Code", at: onRing(270) },
  { a: T.puente + 0.1, b: T.post, txt: "T3 CODE HACE DE PUENTE", sub: "5 niveles de permiso", at: onRing(270) },
  { a: T.post + 0.45, b: T.connect, txt: "UNOS 4 CLICS", sub: "según @theo · 29 dic", at: onRing() },
  { a: T.connect + 0.45, b: T.buscar, txt: "T3 CONNECT", sub: "acceso remoto de T3 Code", at: onRing() },
  { a: T.buscar + 0.45, b: T.apps, txt: "CMD+K / CTRL+K", sub: "escribe «mcp»", at: onRing() },
  { a: T.enviar + 0.45, b: T.mando, txt: "PARA TODOS TUS BOTS", sub: "conexión de la cuenta", at: onRing() },
  { a: T.mando + 0.5, b: T.lectura, txt: "NIVELES DE PERMISO", sub: "de solo lectura a total", at: onRing() },
  { a: T.lectura + 0.45, b: T.lanza, txt: "1/5 · SOLO LECTURA", sub: "Read only", at: onRing() },
  { a: T.lanza + 0.8, b: T.consume, txt: "ELIGE EL AGENTE", sub: "los que tengas en T3 Code", at: onRing(270) },
  { a: T.consume + 0.2, b: T.riesgo, txt: "CONSUMO DEL AGENTE", sub: "corre en tu máquina", at: onRing(270) },
  { a: T.total + 0.1, b: T.supervisado, txt: "5/5 · FULL ACCESS", sub: "nivel máximo", at: onRing(270), col: AMBER },
  { a: T.super, b: T.revocar, txt: "2/5 · SUPERVISED", sub: "recomendación del vídeo", at: onRing(270), col: GREEN },
  { a: T.revocar + 0.45, b: T.cta, txt: "SHARING & ACCESS", sub: "en los ajustes de T3 Code", at: onRing() },
  { a: T.cta + 1, b: T.cierre + 2.6, txt: "EMPIEZA SUPERVISADO", sub: "t3.codes/docs", at: onRing(270), col: GREEN },
];

const Labels: React.FC<{ L: Lay }> = ({ L }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {LABELS.map((l, i) => {
        const o = win(t, l.a, l.b - 0.2, 0.15);
        if (o <= 0.01) return null;
        const [ax, ay] = toPx(l.at(t, L), t);
        const [x, y] = l.pos ?? LOW;
        const ex = poseOf(idx(t)) === "tall" ? ax : x;
        const line = ease(t, l.a + 0.05, 0.2), txt = ease(t, l.a + 0.2, 0.2);
        const col = l.col ?? "#FFFFFF";
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 1px 4px #000)" }}>
              <line x1={ax} y1={ay} x2={mix(ax, ex, line)} y2={mix(ay, ex === ax ? y - 22 : y + 18, line)} stroke="#fff" strokeOpacity={0.85} strokeWidth={2.5} />
              <circle cx={ax} cy={ay} r={7} fill={col} />
            </svg>
            <Abs style={{ left: x + 14, top: y, fontFamily: MONO, whiteSpace: "nowrap", opacity: txt, textShadow: "0 0 4px #000, 0 2px 12px #000", background: "rgba(5,14,20,0.72)", boxShadow: "0 0 24px 18px rgba(5,14,20,0.72)", borderRadius: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 31, lineHeight: "36px", letterSpacing: 2, color: col }}>{l.txt}</div>
              <div style={{ fontWeight: 500, fontSize: 26, color: "rgba(225,235,245,0.85)", marginTop: 4 }}>{l.sub}</div>
            </Abs>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};


// ---------- subtítulos ----------
const chunks = (() => {
  const out: Wd[][] = [];
  const lines: Wd[][] = [[]];
  timing.words.forEach((w, i) => {
    if (i > 0 && w.line !== timing.words[i - 1].line && lines[lines.length - 1].length) lines.push([]);
    lines[lines.length - 1].push(w);
    if (/[.?!…]$/.test(w.w)) lines.push([]);
  });
  // Cada frase se reparte en trozos de tamaño parecido para no dejar una palabra suelta.
  for (const ws of lines) {
    const len = ws.reduce((n, w) => n + w.w.length + 1, 0);
    const parts = Math.ceil(len / 32);
    let acc = 0, part = 0, cur: Wd[] = [];
    for (const w of ws) {
      const mid = Math.min(parts - 1, Math.floor(((acc + w.w.length / 2) * parts) / len));
      if (mid > part && cur.length) {
        out.push(cur);
        cur = [];
        part = mid;
      }
      cur.push(w);
      acc += w.w.length + 1;
    }
    if (cur.length) out.push(cur);
  }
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
    <Abs key={i} style={{ top: 285, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 10, columnGap: 14 }}>
      {c.map((w, k) => {
        const shown = t >= w.start - 0.03;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        return (
          <span key={k} style={{ visibility: shown ? "visible" : "hidden", position: "relative", fontFamily: SANS, fontWeight: curr || key ? 800 : 600, fontSize: 54, letterSpacing: -0.5, color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)", padding: key ? "0 10px" : 0, background: key ? `${key}30` : "transparent", outline: key ? `2.5px solid ${key}` : "none", textShadow: "0 3px 14px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>
            {w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "")}
            {key ? ["left", "right"].flatMap((x) => ["top", "bottom"].map((y) => <Corner key={x + y} x={x} y={y} col={key} />)) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const T3grokbotReel: React.FC = () => {
  const texs = useAssets();
  const assets = useMemo<Assets | null>(() => (texs ? { texs, L: layout(texs) } : null), [texs]);
  const { t, frame } = useT();
  const fade = clamp01((t - (timing.words[timing.words.length - 1].end + 1)) / 0.7) * 0.6;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {assets ? (
        <>
          <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 40, near: 0.1, far: 60 }} style={{ position: "absolute", left: 0, top: 0 }}>
            <World {...assets} />
          </ThreeCanvas>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,14,20,0.9) 0%, rgba(5,14,20,0.7) 18%, rgba(5,14,20,0) 25%, rgba(5,14,20,0) 80%, rgba(5,14,20,0.7) 100%)" }} />
          <Labels L={assets.L} />
        </>
      ) : null}
      <Captions />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr-t3grokbot"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-t3grokbot)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};

