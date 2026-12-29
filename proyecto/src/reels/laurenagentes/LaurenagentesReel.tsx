// Reel speedy: Lauren Tan enseña las cifras de su proyecto con 67.223 agentes (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_laurenagentes.mjs
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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
const numOr = (alts: string, fallback: () => number) => (timing.words.some((w) => alts.split("|").includes(norm(w.w))) ? A(alts) : fallback());

const T = {
  lanza: A("agentes"),
  post: S("dirige"),
  filtros: S("pero"),
  docs: S("usan"),
  coord: A("coordinador"),
  projects: S("ella"),
  otros: A("otros"),
  reglas: S("laminas", 1),
  blinded: S("diagrama", 1),
  programar: A("programar"),
  revisan: A("revisan"),
  gate: S("luego"),
  os: [A("linux"), A("macos"), A("windows")],
  substance: S("graficos", 1),
  velocity: S("commits", 2),
  uno: A("uno"),
  billing: S("eso"),
  loop: S("entonces"),
  setup: S("ningun", 1),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};
const N227 = numOr("227|doscientos", () => A("fallos") - 0.5);
const N4654 = numOr("4.654|4654|cuatro", () => A("commits") - 0.6);

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const GREEN = "#3DDC97";
const RED = "#FF5C6C";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  "67.223": BLUE, filtros: BLUE, projects: BLUE, coordinador: BLUE, pruebas: BLUE, revisan: GREEN,
  "227": RED, "4.654": BLUE, uno: GREEN, gasta: AMBER, ningun: BLUE, copiar: BLUE,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const NAMES = ["post", "filtros", "docs", "projects", "reglas", "blinded", "gate", "substance", "velocity", "billing", "setup"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

// Cajas de recorte (coordenadas 1024x576) que coinciden con material_laurenagentes.mjs.
const CROP: Partial<Record<Name, [number, number, number, number]>> = { blinded: [30, 192, 530, 332], gate: [700, 272, 205, 252] };

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("laurenagentes assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`laurenagentes/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga laurenagentes/${n}.png`))),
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
type Swarm = "cloud" | "fan" | "none" | "rings";
type Prop = "core" | "trio" | "discs" | "duo" | "none";
type Sc = { at: number; img?: Name; box?: [number, number, number]; rot?: number; prop: Prop; core: [number, number]; swarm: Swarm; cam: [number, number, number]; cam2: [number, number, number] };
// box = [ancho máx, alto máx, centro y]; core = [y, escala]; cam = [órbita en rad, altura, distancia]
const SC: Sc[] = [
  { at: -1, prop: "core", core: [-0.42, 1.0], swarm: "cloud", cam: [-0.12, 0.4, 7.4], cam2: [0.15, 0.6, 8.3] },
  { at: T.post, img: "post", box: [2.8, 1.75, 0.62], rot: 0.16, prop: "core", core: [-0.8, 0.48], swarm: "rings", cam: [-0.08, 0.1, 8.1], cam2: [-0.02, 0.1, 7.85] },
  { at: T.filtros, img: "filtros", box: [2.6, 2.2, 0.2], rot: -0.2, prop: "none", core: [-1.2, 0.4], swarm: "none", cam: [0.1, -0.2, 7.8], cam2: [0.12, -0.1, 7.65] },
  { at: T.docs, img: "docs", box: [2.7, 1.5, 0.72], rot: 0.14, prop: "core", core: [-0.45, 0.36], swarm: "fan", cam: [-0.1, 0.3, 8.2], cam2: [0.04, 0.2, 8] },
  { at: T.projects, img: "projects", box: [2.7, 1.45, 0.75], rot: -0.16, prop: "trio", core: [-0.35, 0.36], swarm: "none", cam: [0.08, 0.2, 8.1], cam2: [0.14, 0.3, 8] },
  { at: T.reglas, img: "reglas", box: [2.8, 0.9, 1.0], rot: 0.12, prop: "discs", core: [-0.2, 1], swarm: "none", cam: [-0.15, 1.0, 8], cam2: [0.1, 1.3, 7.9] },
  { at: T.blinded, img: "blinded", box: [2.8, 1.9, 0.2], rot: 0.08, prop: "none", core: [-1.2, 0.4], swarm: "none", cam: [-0.08, 0, 7.9], cam2: [0.08, 0, 7.8] },
  { at: T.gate, img: "gate", box: [2.1, 2.4, 0.2], rot: -0.18, prop: "none", core: [-1.2, 0.4], swarm: "none", cam: [0.14, 0.2, 7.9], cam2: [0.18, 0.1, 7.7] },
  { at: T.substance, img: "substance", box: [2.6, 1.4, 0.1], rot: 0.14, prop: "discs", core: [-1.15, 0.55], swarm: "none", cam: [-0.1, 0.5, 8], cam2: [-0.04, 0.6, 7.9] },
  { at: T.velocity, img: "velocity", box: [2.85, 1.3, 0.15], rot: -0.1, prop: "discs", core: [-1.15, 0.55], swarm: "none", cam: [0.02, 0.5, 7.9], cam2: [0.1, 0.9, 7.9] },
  { at: T.billing, img: "billing", box: [2.8, 1.65, 0.68], rot: 0.14, prop: "core", core: [-0.75, 0.55], swarm: "cloud", cam: [-0.05, 0.2, 7.8], cam2: [-0.05, 0.5, 8.6] },
  { at: T.loop, img: "setup", box: [1.55, 1.75, 0.65], rot: -0.18, prop: "duo", core: [-0.95, 0.5], swarm: "none", cam: [0.08, 0.2, 8.1], cam2: [0.12, 0.3, 8] },
  { at: T.cta, prop: "core", core: [-0.3, 0.95], swarm: "rings", cam: [-0.2, 0.9, 7.8], cam2: [0.2, 0.5, 8.5] },
];
const idx = (t: number) => SC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const endOf = (i: number) => SC[i + 1]?.at ?? DURATION;
const camOf = (i: number, t: number): V3 => {
  const a = Math.max(0, SC[i].at);
  const d = i === 10 ? 1.2 : endOf(i) - a;
  return mix3(SC[i].cam, SC[i].cam2, io(t, a, d));
};
const SCENES_SETUP = 11;

const placeCam = (cam: THREE.PerspectiveCamera, t: number) => {
  const i = idx(t);
  const [ang, h, d] = i === 0 ? camOf(0, t) : mix3(camOf(i - 1, t), camOf(i, t), io(t, SC[i].at, 0.9));
  const hit = [N227 + 0.3, N4654 + 0.3, T.os[2]].find((s) => t > s && t < s + 0.35);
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

// ---------- fondo: pasillo de servidores ----------
const Backdrop: React.FC<{ t: number; warm: number }> = ({ t, warm }) => {
  const rack = useMemo(
    () =>
      canvasTex(256, 1024, (c) => {
        c.fillStyle = "#0B1820";
        c.fillRect(0, 0, 256, 1024);
        for (let r = 0; r < 32; r++) {
          c.fillStyle = "#132530";
          c.fillRect(14, r * 32 + 5, 228, 22);
          for (let k = 0; k < 8; k++) {
            const v = rnd(r * 8 + k, 3);
            c.fillStyle = v > 0.8 ? "rgba(110,180,255,0.55)" : "rgba(140,170,190,0.13)";
            c.fillRect(26 + k * 26, r * 32 + 13, 14, 6);
          }
        }
      }),
    [],
  );
  const glow = useMemo(() => radial("rgba(255,255,255,0.9)"), []);
  const leds = useMemo(() => Array.from({ length: 46 }, (_, i) => i), []);
  const drift = t * 0.12;
  return (
    <group position={[0, drift % 4, 0]}>
      <sprite position={[0, -drift % 4, -9]} scale={[9, 13, 1]}>
        <spriteMaterial map={glow} color={new THREE.Color("#1D5C8F").lerp(new THREE.Color("#8A5A1C"), warm)} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {[-1.7, 0, 1.7].flatMap((x) =>
        [-3, -2, -1, 0, 1].map((r) => (
          <mesh key={`w${x}${r}`} position={[x, r * 4 + 2, -8.5]}>
            <planeGeometry args={[1.55, 3.85]} />
            <meshBasicMaterial map={rack} color="#4A6276" transparent opacity={0.55} depthWrite={false} />
          </mesh>
        )),
      )}
      {[-1, 1].map((side) =>
        [-3, -2, -1, 0, 1].map((r) => (
          <group key={`${side}${r}`} position={[side * 3.3, r * 4 + 2, -4.5]} rotation={[0, -side * 0.9, 0]}>
            <mesh>
              <boxGeometry args={[1.6, 3.96, 0.6]} />
              <meshStandardMaterial color="#0D1C26" roughness={0.6} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.31]}>
              <planeGeometry args={[1.5, 3.85]} />
              <meshBasicMaterial map={rack} color="#7C93A6" />
            </mesh>
          </group>
        )),
      )}
      {leds.map((i) => {
        const x = (rnd(i, 1) - 0.5) * 7;
        const y = ((rnd(i, 2) * 12 - drift + 60) % 12) - 6 - (drift % 4);
        return (
          <sprite key={i} position={[x, y, -2 - rnd(i, 4) * 5]} scale={[0.09, 0.09, 1]}>
            <spriteMaterial map={glow} color="#7FB6E8" transparent opacity={0.15 + 0.25 * Math.sin(t + i)} depthWrite={false} />
          </sprite>
        );
      })}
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
const inAt = (i: number) => (i === SCENES_SETUP ? T.setup : SC[i].at);

const panelGeo = (tex: THREE.Texture, i: number, t: number) => {
  const s = SC[i];
  const { w, h } = fit(tex, s.box!);
  const start = inAt(i) + (i === SCENES_SETUP ? 0.2 : -0.05);
  const kin = ease(t, start, 0.45);
  const kout = ease(t, endOf(i) - 0.2, 0.25, Easing.in(Easing.cubic));
  // Las pantallas recorren el pasillo: entran por la derecha y salen por la izquierda.
  const pos: V3 = [(1 - kin) * 3 + -kout * 3, s.box![2], -(1 - kin + kout) * 1.5];
  const rot: V3 = [0, (s.rot ?? 0) - (1 - kin) * 1.1 + kout * 1.1 + Math.sin(t * 0.5) * 0.03, 0];
  return { w, h, pos, rot, on: t > start && kout < 1 };
};
const onPanel = (i: number, x: number, y: number, t: number, texs: Texs): V3 => {
  const g = panelGeo(texs[SC[i].img!], i, t);
  const v = new THREE.Vector3(x, y, 0.02).applyEuler(new THREE.Euler(...g.rot));
  return [v.x + g.pos[0], v.y + g.pos[1], v.z + g.pos[2]];
};
// Punto de la lámina original -> coordenadas locales de la pantalla.
const cropPt = (n: Name, tex: THREE.Texture, w: number, h: number, x: number, y: number): V3 => {
  const img = tex.image as { width: number; height: number };
  const [cx, cy, cw] = CROP[n]!;
  const pad = 48, s = (img.width - pad * 2) / cw;
  return [((pad + (x - cx) * s) / img.width - 0.5) * w, (0.5 - (pad + (y - cy) * s) / img.height) * h, 0.015];
};

const Ring: React.FC<{ p: V3; r: number; k: number; col: string }> = ({ p, r, k, col }) =>
  k <= 0.01 ? null : (
    <mesh position={p} scale={0.6 + 0.4 * k} rotation={[0, 0, Math.PI / 2]}>
      <ringGeometry args={[r * 0.8, r, 48, 1, 0, Math.PI * 2 * k]} />
      <meshBasicMaterial color={col} toneMapped={false} />
    </mesh>
  );

const Frame: React.FC<{ p: V3; w: number; h: number; k: number; col: string }> = ({ p, w, h, k, col }) => {
  if (k <= 0.01) return null;
  const e = 0.022;
  const bars: [number, number, number, number][] = [[0, h / 2, w, e], [0, -h / 2, w, e], [-w / 2, 0, e, h], [w / 2, 0, e, h]];
  return (
    <group position={p}>
      {bars.map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <planeGeometry args={[bw, bh]} />
          <meshBasicMaterial color={col} transparent opacity={k} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

const Panel: React.FC<{ i: number; t: number; tex: THREE.Texture }> = ({ i, t, tex }) => {
  const g = panelGeo(tex, i, t);
  const { w, h } = g;
  const body = useMemo(() => new RoundedBoxGeometry(w + 0.12, h + 0.12, 0.1, 4, 0.045), [w, h]);
  if (!g.on) return null;
  const n = SC[i].img!;
  const pt = (x: number, y: number) => cropPt(n, tex, w, h, x, y);
  const unit = (v: number) => (CROP[n] ? pt(CROP[n]![0] + v, 0)[0] - pt(CROP[n]![0], 0)[0] : 0);
  return (
    <group position={g.pos} rotation={g.rot}>
      <mesh geometry={body} position={[0, 0, -0.055]}>
        <meshStandardMaterial color="#35506A" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {n === "blinded" && (
        <>
          <Ring p={pt(196, 300)} r={unit(27)} k={ease(t, T.programar - 0.6, 0.4)} col={BLUE} />
          <Ring p={pt(196, 428)} r={unit(27)} k={ease(t, T.programar - 0.4, 0.4)} col={BLUE} />
          <Ring p={pt(440, 300)} r={unit(27)} k={ease(t, T.revisan - 0.7, 0.4)} col={GREEN} />
          <Ring p={pt(440, 428)} r={unit(27)} k={ease(t, T.revisan - 0.5, 0.4)} col={GREEN} />
        </>
      )}
      {n === "gate" &&
        [313, 364, 416].map((y, k) => <Frame key={y} p={pt(788, y)} w={unit(132)} h={unit(50)} k={ease(t, T.os[k] - 0.12, 0.25)} col={GREEN} />)}
    </group>
  );
};

// ---------- el objeto: núcleo coordinador ----------
const shell = { color: "#24384A", roughness: 0.38, metalness: 0.25 };

const Core: React.FC<{ t: number; pos: V3; s: number; col?: string; power?: number }> = ({ t, pos, s, col = BLUE, power = 1 }) => {
  const cap = useMemo(() => new THREE.LatheGeometry([[0, 0.5], [0.18, 0.48], [0.3, 0.36], [0.32, 0.3], [0.2, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 40), []);
  if (s <= 0.01) return null;
  return (
    <group position={pos} scale={s}>
      <mesh>
        <sphereGeometry args={[0.36, 40, 32]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.35 * power} roughness={0.3} />
      </mesh>
      {[1, -1].map((d) => (
        <mesh key={d} geometry={cap} rotation={[d < 0 ? Math.PI : 0, 0, 0]}>
          <meshStandardMaterial {...shell} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh rotation={[1.25, 0.2, t * 0.4]}>
        <torusGeometry args={[0.56, 0.045, 16, 80]} />
        <meshStandardMaterial color="#A9BCCB" roughness={0.3} metalness={0.45} emissive="#1A2A38" />
      </mesh>
      <mesh rotation={[0.3, 1.1 + t * 0.5, 0]}>
        <torusGeometry args={[0.7, 0.03, 12, 80]} />
        <meshStandardMaterial {...shell} emissive="#0E2233" />
      </mesh>
      <mesh rotation={[0, t * 0.5 + 0.3, 0.4]}>
        <torusGeometry args={[0.8, 0.018, 10, 80]} />
        <meshStandardMaterial color="#A9BCCB" roughness={0.3} metalness={0.45} emissive="#1A2A38" />
      </mesh>
    </group>
  );
};

const Link: React.FC<{ a: V3; b: V3; col?: string; r?: number; o?: number }> = ({ a, b, col = BLUE, r = 0.012, o = 1 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  if (len < 0.01 || o <= 0.01) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={va.lerp(vb, 0.5)} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 8]} />
      <meshBasicMaterial color={col} transparent opacity={o} toneMapped={false} />
    </mesh>
  );
};

const Pill: React.FC<{ p: V3; s?: number; col?: string }> = ({ p, s = 1, col = "#C9D6E2" }) => (
  <mesh position={p} scale={Math.max(0.001, s)}>
    <sphereGeometry args={[0.05, 16, 12]} />
    <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} roughness={0.3} toneMapped={false} />
  </mesh>
);

// ---------- enjambre ----------
const N = 420;
const FAN: V3[] = [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].map((x) => [x, -1.08 + Math.abs(x) * 0.12, 0.4 - Math.abs(x) * 0.25]);
const swarmPos = (mode: Swarm, i: number, t: number, c: [number, number], spread: number): V3 => {
  const [cy, s] = c;
  if (mode === "none") return [0, cy, -0.5];
  if (mode === "fan") {
    const f = FAN[i % 6];
    const a = rnd(i, 5) * 6.28 + t * 0.8, r = 0.05 + rnd(i, 6) * 0.09;
    return [f[0] + Math.cos(a) * r, f[1] + (rnd(i, 7) - 0.5) * 0.16, f[2] + Math.sin(a) * r];
  }
  if (mode === "rings") {
    const ring = i % 4, a = (Math.floor(i / 4) / (N / 4)) * Math.PI * 2 + t * (0.35 - ring * 0.05);
    const r = (0.95 + ring * 0.14) * Math.max(s, 0.75);
    return [Math.cos(a) * r * (s < 0.9 ? 1.2 : 0.9), cy - 0.2 * s + (ring - 1.5) * 0.07 * s + Math.sin(a) * 0.3 * r, Math.sin(a) * r * 0.8];
  }
  // nube esférica algo alargada en vertical
  const u = rnd(i, 1), v = rnd(i, 2);
  const th = u * Math.PI * 2 + t * (0.15 + rnd(i, 3) * 0.2), ph = Math.acos(2 * v - 1);
  const r = (0.85 + rnd(i, 4) * 0.55) * s * spread;
  const squash = s < 1 ? [1.9, 0.6] : [1.1, 0.75];
  return [Math.cos(th) * Math.sin(ph) * r * squash[0], cy + Math.cos(ph) * r * squash[1], Math.sin(th) * Math.sin(ph) * r * 0.8];
};

const SwarmField: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const m = ref.current!;
    const i = idx(t), cur = SC[i], prev = SC[Math.max(0, i - 1)];
    const moveAt = i === 3 ? cur.at + 0.2 : cur.at;
    const from = prev;
    const spread = (j: number) => (j === 0 ? mix(0.92, 1, ease(t, 0, T.lanza)) : 1);
    const fade = i === 10 ? ease(t, cur.at + 0.6, 1.8) : 0;
    for (let k = 0; k < N; k++) {
      const e = i === 0 ? 1 : io(t, moveAt + rnd(k, 8) * 0.25, 0.7);
      const p = mix3(swarmPos(from.swarm, k, t, from.core, spread(i - 1)), swarmPos(cur.swarm, k, t, cur.core, spread(i)), e);
      const vis = mix(from.swarm === "none" ? 0 : 1, cur.swarm === "none" ? 0 : 1, e);
      dummy.position.set(...p);
      const big = mix(from.core[1] < 1 ? 0.7 : 1.15, cur.core[1] < 1 ? 0.7 : 1.15, e);
      dummy.scale.setScalar(Math.max(0.0001, vis * big * (0.6 + rnd(k, 9) * 0.8)));
      dummy.updateMatrix();
      m.setMatrixAt(k, dummy.matrix);
      col.set(k % 5 === 0 ? BLUE : k % 3 === 0 ? "#D7E3EE" : "#6F8BA3");
      if (fade > 0) col.lerp(new THREE.Color(k % 5 === 0 ? AMBER : "#2A3640"), fade);
      m.setColorAt(k, col);
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
  }, [t, dummy, col]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
      <icosahedronGeometry args={[0.026, 1]} />
      <meshStandardMaterial color="#FFFFFF" emissive="#1E3446" roughness={0.35} toneMapped={false} />
    </instancedMesh>
  );
};

// ---------- columna de filtros ----------
const Discs: React.FC<{ t: number; y: number; s: number; open: number; mode: "pass" | "block" | "go"; k: number }> = ({ t, y, s, open, mode, k }) => {
  if (k <= 0.01) return null;
  const gap = mix(0.12, 0.42, open);
  const col = mode === "block" ? RED : mode === "go" ? GREEN : BLUE;
  const count = mode === "pass" ? 3 : 1;
  return (
    <group position={[0, y, 0]} scale={s * k} rotation={[0.32, 0, 0]}>
      {Array.from({ length: count }, (_, d) => (
        <group key={d} position={[0, (1 - d) * (count === 1 ? 0 : gap), 0]} rotation={[0, t * 0.4 + d, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.85, 0.06, 14, 72]} />
            <meshStandardMaterial color="#A9BCCB" roughness={0.3} metalness={0.45} emissive="#1A2A38" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.82, 6]} />
            <meshBasicMaterial color={col} wireframe transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.85, 0.85, 0.02, 48]} />
            <meshBasicMaterial color={col} transparent opacity={0.13} depthWrite={false} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: mode === "pass" ? 10 : 14 }, (_, j) => {
        const a = rnd(j, 11) * 6.28, r = 0.15 + rnd(j, 12) * 0.55;
        const ph = (t * 0.55 + rnd(j, 13)) % 1;
        const bad = mode === "block" ? j % 2 === 0 : mode === "pass" && j % 4 === 0;
        const top = count === 1 ? 0.55 : 0.85;
        const stop = count === 1 ? 0.08 : gap + 0.08;
        let py = mix(top, -top, ph);
        let sc = mode === "pass" ? 1.1 : 1.4;
        if (bad && py < stop) {
          py = stop;
          sc *= clamp01((1 - ph) * 3);
        }
        return <Pill key={j} p={[Math.cos(a) * r * 1.0, py, Math.sin(a) * r]} s={sc} col={bad ? RED : mode === "go" ? GREEN : "#CFE3F7"} />;
      })}
    </group>
  );
};

const enter = (t: number, i: number) => ease(t, SC[i].at, 0.45) * (1 - ease(t, endOf(i) - 0.1, 0.3, Easing.in(Easing.cubic)));

const heroAt = (t: number) => {
  const i = idx(t), cur = SC[i], prev = SC[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : io(t, cur.at, 0.6);
  const sc = (s: Sc) => (s.prop === "core" ? s.core[1] : 0);
  return { y: mix(sc(prev) ? prev.core[0] : cur.core[0], sc(cur) ? cur.core[0] : prev.core[0], k), s: mix(sc(prev), sc(cur), k), i };
};
const trioSide = (t: number, d: number): V3 => {
  const k = ease(t, T.otros - 0.5 + (d > 0 ? 0.1 : 0), 0.5);
  return [d * 0.8 * k, mix(-0.35, -0.95, k), 0.2];
};
const duoPos = (t: number): [V3, V3] => {
  const k = io(t, T.setup - 0.1, 0.7);
  return [[mix(0, -0.7, k), mix(0.1, -0.82, k), 0], [mix(0, 0.7, k), mix(0.1, -0.82, k), 0]];
};
const Pedestal: React.FC<{ k: number; y: number }> = ({ k, y }) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [1.05, 0], [1.1, 0.05], [1.05, 0.12], [0.8, 0.14], [0.75, 0.2], [0, 0.22]].map(([x, r]) => new THREE.Vector2(x, r)), 64), []);
  const sh = useMemo(() => radial("rgba(0,0,0,0.9)"), []);
  if (k <= 0.01) return null;
  return (
    <group position={[0, y - (1 - k) * 3, 0]} scale={0.85}>
      <mesh geometry={geo}>
        <meshStandardMaterial {...shell} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.15, 0]}>
        <torusGeometry args={[0.95, 0.018, 8, 80]} />
        <meshBasicMaterial color={BLUE} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[5, 5]} />
        <meshBasicMaterial map={sh} transparent depthWrite={false} />
      </mesh>
    </group>
  );
};

const World: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  const warm = win(t, T.billing, T.loop + 0.3, 0.6);
  const hero = heroAt(t);
  const fan = enter(t, 3) * ease(t, T.docs + 0.3, 0.6);
  const trio = enter(t, 4);
  const duo = enter(t, 11);
  const [da, db] = duoPos(t);
  const split = ease(t, T.setup - 0.25, 0.6);
  const second = ease(t, T.setup + 0.3, 0.4);
  const ped = Math.max(1 - ease(t, T.post - 0.2, 0.4), ease(t, T.cta, 0.6));
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 11, 22]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[3, 5, 6]} intensity={1.5} />
      <directionalLight position={[-4, 2, -3]} intensity={2.2} color={warm > 0.5 ? AMBER : "#7FDBDA"} />
      <directionalLight position={[0, -2, 4]} intensity={0.35} />
      <Backdrop t={t} warm={warm} />
      {SC.map((s, i) => (s.img && t > inAt(i) - 0.1 && t < endOf(i) + 0.4 ? <Panel key={i} i={i} t={t} tex={texs[s.img]} /> : null))}
      <Pedestal k={ped} y={-1.95} />
      <Core t={t} pos={[0, hero.y, 0]} s={hero.s} col={warm > 0.5 ? AMBER : BLUE} />
      <SwarmField t={t} />
      {fan > 0.01 && FAN.map((f, i) => (
        <group key={i}>
          <Link a={[0, -0.5, 0]} b={mix3([0, -0.5, 0], f, fan)} r={0.008} o={0.8 * fan} />
          {t > T.coord - 0.15 && <Pill p={mix3([0, -0.5, 0], f, (t * 1.1 + i * 0.17) % 1)} s={0.9 * fan} col="#FFFFFF" />}
        </group>
      ))}
      {trio > 0.01 && (
        <group>
          <Core t={t} pos={[0, -0.35, 0]} s={0.36 * trio} />
          {[-1, 1].map((d) => (
            <group key={d}>
              <Link a={[0, -0.35, 0]} b={trioSide(t, d)} o={trio} />
              <Core t={t + d} pos={trioSide(t, d)} s={0.3 * trio} />
            </group>
          ))}
        </group>
      )}
      <Discs t={t} y={-0.35} s={0.95} open={io(t, T.reglas + 0.3, 0.9)} mode="pass" k={enter(t, 5)} />
      <Discs t={t} y={-1.12} s={0.8} open={1} mode="block" k={enter(t, 8)} />
      <Discs t={t} y={-1.0} s={0.9} open={1} mode="go" k={enter(t, 9)} />
      {duo > 0.01 && (
        <group>
          <Core t={t} pos={da} s={mix(1, 0.48, io(t, T.setup - 0.1, 0.7)) * duo} col={split < 0.5 ? AMBER : BLUE} />
          {split < 1 && (
            <mesh position={da} rotation={[0, 0, -t * 1.5]} scale={mix(1, 0.6, split) * duo}>
              <torusGeometry args={[1.1, 0.03, 10, 90, Math.PI * 1.8 * (1 - split) + 0.01]} />
              <meshBasicMaterial color={AMBER} toneMapped={false} />
            </mesh>
          )}
          {split > 0.01 && (
            <>
              <Link a={da} b={db} col={GREEN} r={0.015} o={duo * second} />
              <Pill p={mix3(da, db, (t * 0.9) % 1)} col={GREEN} s={1.6 * duo * second} />
              <Core t={t + 1} pos={db} s={0.48 * second * duo} col={GREEN} />
            </>
          )}
        </group>
      )}
    </>
  );
};

// ---------- capa 2D anclada al 3D ----------
type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, x: Texs) => V3; pos: [number, number]; col?: string };
const edge = (i: number, fx = 0.8) => (t: number, x: Texs) => {
  const g = panelGeo(x[SC[i].img!], i, t);
  return onPanel(i, (-g.w / 2) * fx, -g.h / 2, t, x);
};
const L: [number, number] = [260, 1405];
const LABELS: Lab[] = [
  { a: -1, b: T.post, txt: "DATOS DE LAUREN", sub: "lanzados en 7 días", at: () => [-0.5, -0.85, 0.3], pos: [150, 1420] },
  { a: T.post + 0.45, b: T.filtros, txt: "@POTETO", sub: "29 dic, 04:17", at: () => [-0.9, -0.92, 0.2], pos: L },
  { a: T.filtros + 0.4, b: T.docs, txt: "ANTES DE INTEGRAR", sub: "su lámina Shift Left", at: edge(2), pos: [260, 1415] },
  { a: T.docs + 1.0, b: T.projects, txt: "AGENTES EN PARALELO", sub: "docs oficiales", at: () => FAN[0], pos: L },
  { a: T.otros, b: T.reglas, txt: "1 + 2 PROYECTOS", sub: "según Lauren", at: (t) => trioSide(t, -1), pos: [360, 1405] },
  { a: T.reglas + 1.1, b: T.blinded, txt: "FILTROS MECÁNICOS", sub: "código, tipos y tests", at: () => [-0.75, -0.7, 0.25], pos: [300, 1410] },
  { a: T.programar - 0.3, b: T.revisan - 0.75, txt: "2 CONSTRUYEN", sub: "en su diagrama", at: edge(6), pos: [200, L[1]] },
  { a: T.revisan - 0.6, b: T.gate, txt: "2 REVISAN", sub: "4 modelos distintos", at: edge(6), pos: [200, L[1]], col: GREEN },
  { a: T.gate + 0.45, b: T.substance, txt: "3 SISTEMAS", sub: "en su diagrama", at: edge(7, 1), pos: [300, 1410], col: GREEN },
  { a: T.billing + 0.6, b: T.loop, txt: "CLOUD AGENTS", sub: "docs oficiales", at: () => [-0.3, -1.0, 0.2], pos: [480, 1405], col: AMBER },
  { a: T.loop + 0.45, b: T.setup - 0.25, txt: "SE REVISA SOLO", sub: "mismo modelo", at: () => [-0.78, -0.68, 0], pos: [300, 1405], col: AMBER },
  { a: T.setup + 0.6, b: T.cta, txt: "OTRO MODELO REVISA", sub: "su consejo", at: () => [-0.7, -1.15, 0.1], pos: [360, 1410], col: GREEN },
  { a: T.cta + 0.6, b: T.cierre + 2.6, txt: "SIN AUTORREVISIÓN", sub: "consejo de Lauren", at: () => [-0.45, -0.75, 0.35], pos: [150, 1420] },
];

const Labels: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {LABELS.map((l, i) => {
        const o = win(t, l.a, l.b - 0.2, 0.15);
        if (o <= 0.01) return null;
        const [ax, ay] = toPx(l.at(t, texs), t);
        const line = ease(t, l.a + 0.05, 0.2), txt = ease(t, l.a + 0.2, 0.2);
        const [x, y] = l.pos;
        const col = l.col ?? "#FFFFFF";
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 1px 4px #000)" }}>
              <line x1={ax} y1={ay} x2={mix(ax, x, line)} y2={mix(ay, y + 18, line)} stroke="#fff" strokeOpacity={0.85} strokeWidth={2.5} />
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

const Counter: React.FC = () => {
  const { t } = useT();
  const items = [
    { a: -1, b: T.post, n: 67223, from: null, cap: "agentes en la nube", col: BLUE, top: 440, size: 170 },
    { a: N227 - 0.5, b: T.velocity, n: 227, from: N227 - 0.5, cap: "fallos bloqueados", col: RED, top: 440, size: 130 },
    { a: Math.max(T.velocity, N4654 - 0.5), b: T.billing, n: 4654, from: N4654 - 0.5, cap: "commits", col: BLUE, top: 440, size: 130 },
  ];
  return (
    <>
      {items.map((c) => {
        const o = win(t, c.a, c.b - 0.05, 0.12);
        if (o <= 0.01) return null;
        const v = c.from === null ? c.n : c.n * ease(t, c.from, 0.8, Easing.out(Easing.quad));
        return (
          <Abs key={c.n} style={{ top: c.top, width: 1080, textAlign: "center", opacity: o, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: c.size, lineHeight: 1, letterSpacing: -4, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{fmt(v)}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: c.col, marginTop: 10, letterSpacing: 1 }}>
              {c.cap}
              {c.n === 4654 && t > T.uno - 0.4 ? <span style={{ color: GREEN }}> · 1 deshecho</span> : null}
              {c.from !== null ? <span style={{ color: "rgba(225,235,245,0.8)", fontWeight: 500 }}> · sus datos</span> : null}
            </div>
          </Abs>
        );
      })}
    </>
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

export const LaurenagentesReel: React.FC = () => {
  const texs = useAssets();
  const { t, frame } = useT();
  const fade = clamp01((t - (timing.words[timing.words.length - 1].end + 1)) / 0.7) * 0.6;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {texs ? (
        <>
          <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 40, near: 0.1, far: 60 }} style={{ position: "absolute", left: 0, top: 0 }}>
            <World texs={texs} />
          </ThreeCanvas>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,14,20,0.9) 0%, rgba(5,14,20,0.7) 18%, rgba(5,14,20,0) 25%, rgba(5,14,20,0) 74%, rgba(5,14,20,0.7) 100%)" }} />
          <Labels texs={texs} />
          <Counter />
        </>
      ) : null}
      <Captions />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr-laurenagentes"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-laurenagentes)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};
