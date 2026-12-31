// Reel speedy: Theo comparte una captura sobre las reglas de copyright atribuidas a Claude (2026-12-29).
// Tiempos provisionales hasta que Adnan grabe. Sin mezcla de audio.
// Material: node tools/reels/material_claudecopyright.mjs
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
const numOr = (alts: string, fallback: () => number) => (timing.words.some((w) => alts.split("|").includes(norm(w.w))) ? A(alts) : fallback());

const T = {
  palabras: A("palabras"),
  theo: S("theo"),
  opinion: A("segun"),
  captura: S("admite", 2),
  indice: S("pero"),
  falta: A("falta"),
  version: S("actuales", 3),
  fuera: A("fuera"),
  opus: S("fijate"),
  letras: S("prohibe", 1),
  fecha: S("excepcion", 1),
  personajes: S("tampoco"),
  pose: A("pose"),
  colores: A("colores"),
  pregunta: S("entonces"),
  crear: S("analice", 1),
  cta: S("mandaselo"),
  cierre: A("sigueme"),
};
const N1929 = numOr("1929", () => A("antes") + 0.5);

const BG = "#0A1A24";
const BLUE = "#4DA3FF";
const GREEN = "#3DDC97";
const RED = "#FF5C6C";
const AMBER = "#FFB547";
const KEY: Record<string, string> = {
  atribuida: AMBER, "14": BLUE, falta: AMBER, "1929": GREEN, prohibe: RED, original: GREEN, anthropic: BLUE,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const win = (t: number, a: number, b: number, f = 0.22) => clamp01((t - a) / f) * clamp01((b - t) / f);
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NAMES = ["theo", "citado", "captura", "indice", "version", "opus", "letras", "fecha", "personajes", "crear"] as const;
type Name = (typeof NAMES)[number];
type Texs = Record<Name, THREE.Texture>;

const useAssets = () => {
  const [texs, setTexs] = useState<Texs | null>(null);
  const [h] = useState(() => delayRender("claudecopyright assets"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const load = (n: Name) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(staticFile(`claudecopyright/${n}.png`), (tx) => {
          tx.colorSpace = THREE.SRGBColorSpace;
          tx.anisotropy = 8;
          res(tx);
        }, undefined, () => rej(new Error(`No carga claudecopyright/${n}.png`))),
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
// book = [y, escala] (escala 0 lo oculta)
type Sc = { at: number; img?: Name; img2?: [Name, V3]; box?: V3; rot?: number; book: [number, number]; cam: V3; cam2: V3 };
const SC: Sc[] = [
  { at: -1, book: [-0.22, 0.85], cam: [-0.1, 0.3, 7.8], cam2: [0.12, 0.4, 8.1] },
  { at: T.theo, img: "theo", box: [2.6, 1.6, 0.68], rot: 0.14, book: [-0.78, 0.55], cam: [-0.08, 0.1, 8.2], cam2: [0.06, 0.2, 7.9] },
  { at: T.captura, img: "captura", box: [2.85, 1.9, -0.18], img2: ["citado", [2.6, 0.62, 1.2]], rot: -0.1, book: [-1, 0], cam: [0.08, 0.1, 8.1], cam2: [0.1, 0.1, 7.9] },
  { at: T.indice, img: "indice", box: [2.7, 1.2, 0.95], rot: 0.14, book: [-0.4, 0.65], cam: [-0.1, 0.2, 7.9], cam2: [-0.04, 0.4, 8.2] },
  { at: T.version, img: "version", box: [2.8, 1.2, 0.9], rot: -0.12, book: [-0.42, 0.58], cam: [-0.02, 0.4, 8.2], cam2: [0.08, 0.8, 8.1] },
  { at: T.opus, img: "opus", box: [2.8, 1.1, 0.95], rot: 0.14, book: [-0.42, 0.78], cam: [-0.08, 0.3, 8.1], cam2: [0, 0.2, 7.9] },
  { at: T.letras, img: "letras", box: [2.6, 1.65, 0.65], rot: -0.12, book: [-0.8, 0.52], cam: [0.1, 0.1, 8], cam2: [0.05, 0.1, 7.9] },
  { at: T.fecha, img: "fecha", box: [2.6, 1.5, 0.12], rot: 0.12, book: [-1.13, 0.45], cam: [-0.06, 0.1, 7.9], cam2: [-0.02, 0.3, 8.3] },
  { at: T.personajes, img: "personajes", box: [2.7, 1.6, 0.68], rot: -0.12, book: [-0.75, 0.55], cam: [0.02, 0.2, 8.1], cam2: [0.16, 0.3, 8] },
  { at: T.pregunta, book: [0, 1.15], cam: [-0.15, 0.3, 8.3], cam2: [0, 0.3, 7.7] },
  { at: T.crear, img: "crear", box: [2.6, 1.7, 0.62], rot: 0.12, book: [-0.95, 0.5], cam: [-0.06, 0.3, 8.1], cam2: [0.04, 0.4, 8] },
  { at: T.cta, book: [-0.42, 0.9], cam: [-0.25, 0.9, 8], cam2: [0.25, 0.6, 8.6] },
];
const idx = (t: number) => SC.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const endOf = (i: number) => SC[i + 1]?.at ?? DURATION;
const camOf = (i: number, t: number): V3 => {
  const a = Math.max(0, SC[i].at);
  const d = i === 7 ? 1.2 : endOf(i) - a;
  return mix3(SC[i].cam, SC[i].cam2, io(t, a, d));
};

const placeCam = (cam: THREE.PerspectiveCamera, t: number) => {
  const i = idx(t);
  const [ang, h, d] = i === 0 ? camOf(0, t) : mix3(camOf(i - 1, t), camOf(i, t), io(t, SC[i].at, 0.9));
  const hit = [N1929 + 0.3, T.falta].find((s) => t > s && t < s + 0.35);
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


// ---------- fondo: estanterías en penumbra ----------
const Backdrop: React.FC<{ t: number; tint: THREE.Color }> = ({ t, tint }) => {
  const shelf = useMemo(
    () =>
      canvasTex(1024, 1024, (c) => {
        c.fillStyle = "#0A1720";
        c.fillRect(0, 0, 1024, 1024);
        for (let r = 0; r < 6; r++) {
          const base = (r + 1) * 170 - 10;
          for (let x = 0, i = 0; x < 1024; i++) {
            const w = 14 + rnd(i, r) * 26, h = 80 + rnd(i, r + 9) * 60, l = 13 + rnd(i, r + 20) * 10;
            c.fillStyle = `hsl(205, 38%, ${l}%)`;
            c.fillRect(x, base - h, w - 2, h);
            c.fillStyle = "rgba(120,170,220,0.12)";
            c.fillRect(x + 3, base - h + 14, w - 8, 4);
            x += w + (rnd(i, r + 4) > 0.85 ? 30 : 0);
          }
          c.fillStyle = "#1A2E3C";
          c.fillRect(0, base, 1024, 10);
        }
      }),
    [],
  );
  const veil = useMemo(() => canvasTex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 100);
    g.addColorStop(0, "rgba(10,26,36,0.35)");
    g.addColorStop(1, "rgba(10,26,36,1)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  }), []);
  const glow = useMemo(() => radial("rgba(255,255,255,0.9)"), []);
  return (
    <group>
      <mesh position={[0, 0, -8]}>
        <planeGeometry args={[14, 14]} />
        <meshBasicMaterial map={shelf} color="#8AA3B6" />
      </mesh>
      <mesh position={[0, 0, -7.9]}>
        <planeGeometry args={[14, 14]} />
        <meshBasicMaterial map={veil} transparent depthWrite={false} />
      </mesh>
      <sprite position={[0, 0, -6]} scale={[10, 13, 1]}>
        <spriteMaterial map={glow} color={tint} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {Array.from({ length: 40 }, (_, i) => (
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
const panelGeo = (tex: THREE.Texture, i: number, t: number, box: V3 = SC[i].box!) => {
  const s = SC[i];
  const { w, h } = fit(tex, box);
  const kin = ease(t, s.at - 0.05, 0.45);
  const kout = ease(t, endOf(i) - 0.2, 0.25, Easing.in(Easing.cubic));
  // Las pantallas entran por la derecha y salen por la izquierda.
  const pos: V3 = [(1 - kin - kout) * 3, box[2], -(1 - kin + kout) * 1.5];
  const rot: V3 = [0, (s.rot ?? 0) - (1 - kin) * 1.1 + kout * 1.1 + Math.sin(t * 0.5) * 0.03, 0];
  return { w, h, pos, rot, on: t > s.at - 0.05 && kout < 1 };
};

const Panel: React.FC<{ i: number; t: number; tex: THREE.Texture; box?: V3 }> = ({ i, t, tex, box }) => {
  const g = panelGeo(tex, i, t, box);
  const { w, h } = g;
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
    </group>
  );
};

// ---------- el objeto: libro con candado ----------
const metal = { color: "#B4C4D2", roughness: 0.3, metalness: 0.45, emissive: "#1A2A38" };

const Lock: React.FC<{ col: string; open: number; s?: number }> = ({ col, open, s = 1 }) => {
  const body = useMemo(() => new RoundedBoxGeometry(0.5, 0.4, 0.16, 4, 0.06), []);
  if (s <= 0.01) return null;
  return (
    <group scale={s}>
      <mesh geometry={body}>
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.25} roughness={0.35} />
      </mesh>
      <group position={[0.14, 0.18 + open * 0.14, 0]} rotation={[0, open * 2.6, 0]}>
        <group position={[-0.14, 0.06, 0]}>
          <mesh><torusGeometry args={[0.14, 0.04, 12, 32, Math.PI]} /><meshStandardMaterial {...metal} /></mesh>
          {[-0.14, 0.14].map((x) => (
            <mesh key={x} position={[x, -0.08, 0]}><cylinderGeometry args={[0.04, 0.04, 0.17, 12]} /><meshStandardMaterial {...metal} /></mesh>
          ))}
        </group>
      </group>
      <mesh position={[0, 0.03, 0.085]}><circleGeometry args={[0.05, 20]} /><meshBasicMaterial color="#0A141C" /></mesh>
      <mesh position={[0, -0.04, 0.085]}><planeGeometry args={[0.04, 0.1]} /><meshBasicMaterial color="#0A141C" /></mesh>
    </group>
  );
};

// Libro de pie; `open` abre el candado.
const Book: React.FC<{ pos: V3; s: number; rot: V3; col?: string; open?: number; dim?: boolean }> = ({ pos, s, rot, col = BLUE, open = 0, dim }) => {
  const geo = useMemo(() => ({
    cover: new RoundedBoxGeometry(1.3, 1.7, 0.07, 4, 0.03),
    pages: new RoundedBoxGeometry(1.2, 1.6, 0.34, 3, 0.02),
  }), []);
  const lines = useMemo(() => canvasTex(256, 16, (c) => {
    c.fillStyle = "#D8DEE4";
    c.fillRect(0, 0, 256, 16);
    c.fillStyle = "#B3BDC6";
    for (let x = 0; x < 256; x += 12) c.fillRect(x, 0, 3, 16);
  }), []);
  if (s <= 0.01) return null;
  const leather = { color: dim ? "#22303B" : "#24548A", roughness: 0.45, metalness: 0.1 };
  const W = 0.65, D = 0.2;
  return (
    <group position={pos} scale={s} rotation={rot}>
      <mesh geometry={geo.cover} position={[0, 0, -D]}><meshStandardMaterial {...leather} /></mesh>
      <group position={[0, 0, 0]}>
        <mesh geometry={geo.pages}><meshStandardMaterial color={dim ? "#56636E" : "#C3CCD5"} roughness={0.9} /></mesh>
        <mesh position={[0.602, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.3, 1.56]} /><meshBasicMaterial map={lines} color={dim ? "#46525C" : "#A5B1BC"} /></mesh>
      </group>
      <mesh position={[-W, 0, 0]}><cylinderGeometry args={[0.235, 0.235, 1.7, 24, 1, false, Math.PI, Math.PI]} /><meshStandardMaterial {...leather} side={THREE.DoubleSide} /></mesh>
      {[-0.6, 0.6].map((y) => (
        <mesh key={y} position={[-W, y, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}><torusGeometry args={[0.24, 0.018, 8, 20, Math.PI]} /><meshStandardMaterial {...metal} /></mesh>
      ))}
      <group position={[-W, 0, D]}>
        <group position={[W, 0, 0]}>
          <mesh geometry={geo.cover}><meshStandardMaterial {...leather} /></mesh>
          {[[0, 0.7, 1.02, 0.02], [0, -0.7, 1.02, 0.02], [-0.5, 0, 0.02, 1.42], [0.5, 0, 0.02, 1.42]].map(([x, y, a, b], i) => (
            <mesh key={i} position={[x + 0.03, y, 0.037]}><planeGeometry args={[a, b]} /><meshBasicMaterial color={dim ? "#3A4A58" : "#8CC2FF"} /></mesh>
          ))}
          <group position={[0.03, -0.08, 0.12]}><Lock col={dim ? "#4A5A68" : col} open={open} /></group>
        </group>
      </group>
    </group>
  );
};

const enter = (t: number, i: number) => (i === 0 ? 1 : ease(t, SC[i].at, 0.45)) * (1 - ease(t, endOf(i) - 0.15, 0.25, Easing.in(Easing.cubic)));

// Estado del libro principal en cada escena.
const heroState = (i: number) => {
  const [y, s] = SC[i].book;
  const x = i === 8 ? -0.6 : i === 3 || i === 4 ? -0.78 : i === 11 ? 0 : i === 10 ? -0.55 : 0;
  return { x, y, s };
};
const heroAt = (t: number) => {
  const i = idx(t), a = heroState(Math.max(0, i - 1)), b = heroState(i);
  const k = i === 0 ? 1 : io(t, SC[i].at - 0.15, 0.55);
  const from = a.s ? a : b, to = b.s ? b : a;
  return { i, x: mix(from.x, to.x, k), y: mix(from.y, to.y, k), s: mix(a.s, b.s, k) };
};

const World: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  placeCam(camera, t);
  const h = heroAt(t);
  const i = h.i;
  const freed = i === 7 ? ease(t, N1929, 0.5) : i >= 10 ? ease(t, T.crear + 0.2, 0.5) : 0;
  const col = i === 6 || i === 8 || (i === 7 && t < N1929) ? RED : (i === 7 || i >= 10) ? GREEN : i === 3 || i === 9 ? AMBER : BLUE;
  const tint = new THREE.Color(col === RED ? "#6A2230" : col === GREEN ? "#1C5E48" : col === AMBER ? "#6A4A1C" : "#1D5C8F");
  const lay = io(t, T.cta - 0.15, 1);
  const sway = Math.sin(t * 0.7) * 0.08;
  const pill = useMemo(() => new RoundedBoxGeometry(0.24, 0.08, 0.08, 3, 0.035), []);
  const drop = ease(t, T.palabras - 0.6, 0.9, Easing.in(Easing.quad));
  const hookK = enter(t, 0);
  const sideK = ease(t, T.falta - 0.6, 0.5) * (1 - ease(t, T.opus - 0.15, 0.25));
  const apart = io(t, T.indice + 0.6, 1);
  const mainX = i === 3 || i === 4 ? -0.78 * apart : h.x;
  const shape = enter(t, 8), twist = io(t, T.pose - 0.2, 0.6), recolor = t > T.colores - 0.1;
  const prism = i >= 10 ? ease(t, T.crear + 0.5, 0.7) : 0;
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 12, 26]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={2.4} color="#7FDBDA" />
      <directionalLight position={[-3, -1, 4]} intensity={0.45} />
      <Backdrop t={t} tint={tint} />
      {SC.map((s, j) => s.img && t > s.at - 0.1 && t < endOf(j) + 0.2 && (
        <group key={j}>
          <Panel i={j} t={t} tex={texs[s.img]} />
          {s.img2 && <Panel i={j} t={t} tex={texs[s.img2[0]]} box={s.img2[1]} />}
        </group>
      ))}
      <Book pos={[mainX, h.y, 0]} s={h.s} rot={[-0.06 - lay * 0.2, -0.42 + sway, 0]} col={col} open={freed} />

      {/* Gancho: 15 piezas, una por palabra, y la última se cae. */}
      {hookK > 0.01 && Array.from({ length: 15 }, (_, k) => {
        const last = k === 14, row = Math.floor(k / 8);
        const x = ((k % 8) - (row ? 3 : 3.5)) * 0.31;
        return (
          <mesh key={k} geometry={pill} scale={hookK} rotation={[0, 0, last ? drop * 2 : Math.sin(t * 2 + k * 0.5) * 0.06]}
            position={[x, -1.13 - row * 0.19 + Math.sin(t * 2 + k * 0.5) * 0.015 - (last ? drop * 1.5 : 0), 0.6]}>
            <meshStandardMaterial color={last ? RED : "#DCEBFF"} emissive={last ? RED : BLUE} emissiveIntensity={0.55} />
          </mesh>
        );
      })}

      {/* Libros de las otras versiones. */}
      {(i === 3 || i === 4) && [0.1, 0.95].map((x, k) => (
        <Book key={x} dim pos={[x * apart + 0.1, -0.45 - k * 0.05, -0.2 - k * 0.2]} s={(i === 3 ? 0.52 : 0.47) * sideK * (k ? ease(t, T.fuera - 0.5, 0.5) : 1)} rot={[-0.06, -0.5 + sway, 0]} />
      ))}

      {/* Figura genérica que cambia de pose y color. */}
      {shape > 0.01 && (
        <group position={[0.6, -0.75, 0]} scale={shape} rotation={[0.3 + twist * 0.8, t * 0.6 + twist * 1.5, twist * 0.7]}>
          <mesh><torusKnotGeometry args={[0.24, 0.08, 100, 14]} /><meshStandardMaterial color={recolor ? "#D9C27A" : "#7FA8CF"} roughness={0.35} /></mesh>
        </group>
      )}

      {/* Prisma original que sale del libro. */}
      {prism > 0.01 && (
        <group position={[i === 10 ? 0.6 : 0, i === 10 ? -0.85 - (1 - prism) * 0.2 : 0.92 + Math.sin(t * 1.5) * 0.05, 0.3]} scale={prism * (i === 10 ? 0.6 : 0.95)} rotation={[0, t * 0.8, 0]}>
          <mesh rotation={[0.35, 0, 0.25]}><octahedronGeometry args={[0.45, 0]} /><meshStandardMaterial color="#9FE8C8" emissive="#1E8A5C" emissiveIntensity={0.5} roughness={0.25} flatShading /></mesh>
          <mesh rotation={[1.2, 0, 0.3]}><torusGeometry args={[0.62, 0.02, 8, 64]} /><meshStandardMaterial {...metal} /></mesh>
        </group>
      )}
    </>
  );
};

// ---------- capa 2D anclada al 3D ----------
type Lab = { a: number; b: number; txt: string; sub: string; at: (t: number, x: Texs) => V3; pos: [number, number]; col?: string };
const edge = (i: number) => (t: number, x: Texs) => {
  const g = panelGeo(x[SC[i].img!], i, t);
  const v = new THREE.Vector3(-g.w * 0.4, -g.h / 2, 0.02).applyEuler(new THREE.Euler(...g.rot));
  return [v.x + g.pos[0], v.y + g.pos[1], v.z + g.pos[2]] as V3;
};
const onBook = (dx = -0.4, dy = -0.7) => (t: number): V3 => {
  const h = heroAt(t);
  return [h.x + dx * h.s, h.y + dy * h.s, 0.2];
};
const LOW: [number, number] = [330, 1415];
const LABELS: Lab[] = [
  { a: T.theo + 0.45, b: T.opinion + 0.1, txt: "@THEO", sub: "29 dic, 05:23", at: onBook(), pos: LOW },
  { a: T.opinion, b: T.captura, txt: "OPINIÓN DE THEO", sub: "CEO de T3", at: onBook(), pos: LOW, col: AMBER },
  { a: T.captura + 0.45, b: T.indice, txt: "1 CITA POR FUENTE", sub: "captura sin confirmar", at: edge(2), pos: [330, 1425], col: AMBER },
  { a: T.indice + 0.5, b: T.version, txt: "FUERA DEL ÍNDICE", sub: "25 modelos revisados", at: onBook(), pos: LOW, col: AMBER },
  { a: T.fuera - 0.3, b: T.opus, txt: "NO PUBLICADAS", sub: "según Anthropic", at: () => [0.95, -0.9, -0.2], pos: [300, 1415] },
  { a: T.opus + 0.45, b: T.letras, txt: "TEXTO OFICIAL", sub: "21 dic 2026", at: onBook(), pos: LOW },
  { a: T.letras + 0.45, b: T.fecha, txt: "LETRAS Y POEMAS", sub: "regla oficial", at: onBook(-0.3), pos: [380, 1420], col: RED },
  { a: T.personajes + 0.45, b: T.pregunta, txt: "PERSONAJES CONOCIDOS", sub: "tampoco transformados", at: onBook(-0.3), pos: [380, 1420], col: RED },
  { a: T.pregunta + 0.4, b: T.crear, txt: "OBRA PROTEGIDA", sub: "no se puede copiar", at: onBook(), pos: LOW, col: AMBER },
  { a: T.crear + 1, b: T.cta, txt: "PIEZA ORIGINAL", sub: "permitido", at: () => [0.45, -1.05, 0.3], pos: [330, 1420], col: GREEN },
  { a: T.cta + 1, b: T.cierre + 2.6, txt: "ANALIZA O CREA", sub: "regla oficial", at: onBook(0.1, -0.75), pos: [500, 1420], col: GREEN },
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
    { a: -1, b: T.theo, txt: "14", cap: "palabras como máximo por cita", note: "según una captura sin confirmar", col: AMBER, size: 190 },
    { a: N1929 - 0.6, b: T.personajes, txt: String(Math.round(mix(1800, 1929, ease(t, N1929 - 0.6, 0.8)))), cap: "permitido si salió antes", note: "", col: GREEN, size: 130 },
  ];
  return (
    <>
      {items.map((c) => {
        const o = win(t, c.a, c.b - 0.05, 0.12);
        if (o <= 0.01) return null;
        return (
          <Abs key={c.cap} style={{ top: 440, width: 1080, textAlign: "center", opacity: o, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: c.size, lineHeight: 1, letterSpacing: -4, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{c.txt}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: c.note ? "#fff" : c.col, marginTop: 10 }}>{c.cap}</div>
            {c.note && <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 28, color: c.col, marginTop: 6 }}>{c.note}</div>}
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

export const ClaudecopyrightReel: React.FC = () => {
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
        <filter id="gr-claudecopyright"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width="1080" height="1920" filter="url(#gr-claudecopyright)" />
      </svg>
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(10,26,36,${fade})` }} /> : null}
    </AbsoluteFill>
  );
};
