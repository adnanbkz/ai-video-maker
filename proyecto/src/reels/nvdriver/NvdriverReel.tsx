// Reel "nvdriver: el driver de NVIDIA reescrito con IA" (2026-12-25). ~42 s, voz IA Emilio (eleven_v4, calmada).
// Estilo speedy (estilos/speedy/direccion.md): una gráfica grande en 3D, cámara que no para, etiquetas finas y
// subtítulos arriba con caja de selección. Las piezas se modelan en Blender (tools/reels/blender_nvdriver.py →
// public/nvdriver/piezas.glb + .blend) y aquí se animan con three.js.
// Fuente: github.com/nvdriver/nvdriver (antes QuixiAI/nvdriver), free-linux.com, wccftech. El reel de referencia
// Dg_GWaFzzJU solo como fuente de la noticia.
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";

// La portada oculta las etiquetas 3D para que no choquen con el título.
const NoLabels = createContext(false);
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, MONO, SANS, Timing, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import { useGLB } from "../../kit/glb";
import timingJson from "./timing.json";
import {
  ACC, AMBER, GREEN, RED, RUST,
  aiTex, bitsTex, boxFaceTex, capTex, fnTex, frozenTex, gameTex, glowTex, labelTex, moboTex, screenOkTex,
} from "./tex";

const timing = timingJson as Timing;
export const DURATION = timing.duration + 1.4;
const A = makeA(timing.words);

export const T = {
  leer: A("leer"),
  hasta: A("hasta"),
  ahora: A("ahora"),
  el0: A("el", 0),
  driver: A("driver"),
  juegos: A("juegos"),
  programas: A("programas"),
  idioma: A("idioma"),
  grafica1: A("grafica", 1),
  el1: A("el", 1),
  nvidia: A("nvidia"),
  linux: A("linux"),
  cerrada: A("cerrada"),
  la0: A("la", 1),
  usas: A("usas"),
  pero: A("pero", 0),
  abres: A("abres"),
  unos: A("unos"),
  agentes: A("agentes"),
  desmontado: A("desmontado"),
  funcion: A("funcion", 0),
  funcion2: A("funcion", 1),
  reescrito: A("reescrito"),
  rust: A("rust"),
  comparando: A("comparando"),
  pieza: A("pieza"),
  original: A("original"),
  se: A("se", 0),
  nvdriver: A("nvdriver"),
  menos: A("menos"),
  diezmil: A("diez mil|10000|10.000"),
  estrellas: A("estrellas"),
  github: A("github"),
  y2: A("y", 2),
  dentro: A("dentro"),
  candados: A("candados"),
  segun: A("segun"),
  sin: A("sin"),
  dos: A("dos", 0),
  datos: A("datos"),
  directamente: A("directamente"),
  profesionales: A("profesionales"),
  pero2: A("pero", 1),
  colgarte: A("colgarte"),
  pruebalo: A("pruebalo"),
  pc: A("pc"),
  si: A("si"),
  amigo: A("amigo"),
  mandaselo: A("mandaselo"),
  sigueme: A("sigueme"),
};

const BG = "#0A1A24";
type SceneId = "hook" | "ahora" | "traduce" | "cerrada" | "abres" | "desmonta" | "rust" | "nombre" | "dentro" | "dos" | "cuelga" | "prueba" | "amigo" | "fin";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "hook", at: 0 },
  { id: "ahora", at: T.hasta - 0.12 },
  { id: "traduce", at: T.el0 - 0.12 },
  { id: "cerrada", at: T.el1 - 0.12 },
  { id: "abres", at: T.la0 - 0.1 },
  { id: "desmonta", at: T.unos - 0.12 },
  { id: "rust", at: T.reescrito - 0.55 },
  { id: "nombre", at: T.se - 0.12 },
  { id: "dentro", at: T.y2 - 0.1 },
  { id: "dos", at: T.segun - 0.1 },
  { id: "cuelga", at: T.pero2 - 0.1 },
  { id: "prueba", at: T.pruebalo - 0.15 },
  { id: "amigo", at: T.si - 0.12 },
  { id: "fin", at: T.sigueme - 0.12 },
];
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const startOf = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
const endOf = (id: SceneId) => {
  const i = SCENES.findIndex((s) => s.id === id);
  return SCENES[i + 1]?.at ?? DURATION;
};
const HARD_CUTS = [startOf("cuelga")];
const SHAKES = [T.abres, T.candados + 0.1, T.colgarte];

const V3 = (a: number[]) => a as [number, number, number];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const inc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.in(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.6)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => outc(t, a, fi) * (1 - outc(t, b - fo, fo));

// ---------- disposición del mundo ----------
const FLOOR_Y = -0.62;
const GPU_A = [0, 0, 0];
const GPU_B = [0, 0, -1.1];
const BOX = { pos: [0, 1.3, 0.2], s: 0.7 };
const LOCK = { pos: [0, 1.27, 0.6], s: 0.5 };
const PANEL_Y = 3.05;
const GRID = Array.from({ length: 12 }).map((_, i) => [(i % 3) - 1, Math.floor(i / 3)]).map(([c, r]) => [c * 0.75, 2.35 + r * 0.6, 0.2]);
const FN_NAMES = ["init", "irq", "mmu", "dma", "fifo", "p2p", "clk", "bar1", "gsp", "pci", "vram", "nvenc"];
const CAP = { pos: [0, 3.25, 0.2], w: 2.4 };
const MON = { pos: [-4.0, FLOOR_Y, 0], rot: 0.25 };
const TOW = { pos: [-6.4, FLOOR_Y, -0.3], rot: Math.PI / 2 - 0.35 };
const LOCKS_IN = (() => {
  const out: number[][] = [];
  [-0.34, -0.12, 0.12, 0.34].forEach((x) =>
    [-0.3, -0.1, 0.1, 0.3].forEach((y) => {
      if (Math.abs(x) < 0.2 && Math.abs(y) < 0.2) return;
      out.push([x, y + 0.02, 0.07]);
    }),
  );
  return out;
})();
const ARC = new THREE.CubicBezierCurve3(new THREE.Vector3(0.75, 0.62, 0.05), new THREE.Vector3(1.6, 1.7, 0.3), new THREE.Vector3(1.6, 1.7, -1.3), new THREE.Vector3(0.75, 0.62, -1.05));

// ---------- recursos ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts nvdriver"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 60px Inter"),
      document.fonts.load("600 60px Inter"),
      document.fonts.load("900 60px Inter"),
      document.fonts.load("800 60px 'JetBrains Mono'"),
      document.fonts.load("700 60px 'JetBrains Mono'"),
      document.fonts.load("600 60px 'JetBrains Mono'"),
    ]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};
const useImg = (file: string) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [h] = useState(() => delayRender("img " + file));
  useEffect(() => {
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(h);
    };
    im.onerror = () => {
      console.error("No carga " + file);
      continueRender(h);
    };
    im.src = staticFile(file);
  }, [file, h]);
  return img;
};

const buildTexs = (cap: HTMLImageElement) => ({
  mobo: moboTex(),
  glow: glowTex(),
  face: boxFaceTex(),
  game: gameTex(),
  ai: aiTex(),
  bits: bitsTex(),
  frozen: frozenTex(),
  ok: screenOkTex(),
  cap: capTex(cap),
  fnG: FN_NAMES.map((n) => fnTex(n, false)),
  fnR: FN_NAMES.map((n) => fnTex(n, true)),
  lbl: {
    driver: labelTex("DRIVER", "traductor entre programa y chip", ACC),
    gpu: labelTex("GPU", "solo entiende su idioma"),
    nvidia: labelTex("DRIVER DE NVIDIA", "Linux · se usa, no se lee"),
    agentes: labelTex("AGENTES DE IA", "lo descompilan función a función", ACC),
    rust: labelTex("REESCRITO EN RUST", "cada pieza contra la original", RUST),
    chip: labelTex("CANDADOS DE SOFTWARE", "el chip sí puede", RED),
    p2p: labelTex("P2P DIRECTO", "como las profesionales", GREEN),
    cuelga: labelTex("VERSIÓN 0.x", "puede colgar el equipo", RED),
    prueba: labelTex("PC DE PRUEBAS", "no en el tuyo de diario", GREEN),
    abierto: labelTex("NVDRIVER", "código abierto", ACC),
  },
});
type Texs = ReturnType<typeof buildTexs>;

// ---------- piezas ----------
const Glow: React.FC<{ x: Texs; color: string; pos: number[]; size: number; o: number }> = ({ x, color, pos, size, o }) =>
  o <= 0.01 ? null : (
    <sprite position={V3(pos)} scale={[size, size, 1]}>
      <spriteMaterial map={x.glow} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );

const Shadow: React.FC<{ x: Texs; pos: number[]; w: number; d: number; o?: number }> = ({ x, pos, w, d, o = 0.8 }) =>
  o <= 0.01 ? null : (
    <mesh position={V3(pos)} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={x.glow} color="#000000" transparent opacity={o} depthWrite={false} />
    </mesh>
  );

// etiqueta: punto en la pieza, línea fina y texto (primero el punto, luego la línea, luego el texto)
const Label: React.FC<{ tex: THREE.Texture; at: number[]; anchor?: number[]; w?: number; o: number }> = ({ tex, at, anchor, w = 2.0, o }) => {
  if (useContext(NoLabels)) o = 0;
  const line = useMemo(() => {
    if (!anchor) return null;
    return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - w * 0.49, at[1] + w * 0.085, at[2])]);
  }, [anchor, at, w]);
  if (o <= 0.01) return null;
  const oDot = clamp01(o * 3);
  const oLine = clamp01(o * 3 - 1);
  const oTxt = clamp01(o * 3 - 2);
  return (
    <group>
      {oTxt > 0 ? (
        <sprite position={V3(at)} scale={[w, w / 4, 1]} renderOrder={20}>
          <spriteMaterial map={tex} transparent opacity={oTxt} depthTest={false} />
        </sprite>
      ) : null}
      {line && oLine > 0 ? (
        // @ts-ignore
        <line geometry={line} renderOrder={19}>
          <lineBasicMaterial color="#ffffff" transparent opacity={oLine * 0.7} depthTest={false} />
        </line>
      ) : null}
      {anchor ? (
        <mesh position={V3(anchor)} renderOrder={21}>
          <sphereGeometry args={[w * 0.014, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={oDot} depthTest={false} />
        </mesh>
      ) : null}
    </group>
  );
};

const cloneDeep = (o: THREE.Object3D) => {
  const c = o.clone(true);
  c.traverse((m) => {
    const mesh = m as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.material = (mesh.material as THREE.Material).clone();
      mesh.castShadow = false;
    }
  });
  return c;
};
const byName = (root: THREE.Object3D) => {
  const map: Record<string, THREE.Object3D> = {};
  root.traverse((o) => (map[o.name] = o));
  return map;
};
const matOf = (o?: THREE.Object3D) => ((o as THREE.Mesh)?.material as THREE.MeshStandardMaterial) ?? null;

// Gráfica. explode: capas separadas en z; clear: las capas de delante se apartan para dejar ver la placa.
type GpuP = { glb: THREE.Group; pos: number[]; rot?: number[]; explode?: number; clear?: number; spin?: number; led?: string; ledI?: number; vis?: boolean };
const Gpu: React.FC<GpuP> = ({ glb, pos, rot = [0, 0, 0], explode = 0, clear = 0, spin = 0, led = ACC, ledI = 4, vis = true }) => {
  const { root, n, base } = useMemo(() => {
    const src = glb.getObjectByName("GPU")!;
    const r = cloneDeep(src);
    r.position.set(0, 0, 0);
    const nm = byName(r);
    const b: Record<string, THREE.Vector3> = {};
    Object.keys(nm).forEach((k) => (b[k] = nm[k].position.clone()));
    return { root: r, n: nm, base: b };
  }, [glb]);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const set = (k: string, dz: number, dy = 0, dx = 0) => {
      const o = n[k];
      if (!o) return;
      o.position.set(base[k].x + dx, base[k].y + dy, base[k].z + dz);
    };
    const e = explode;
    const c = clear;
    ["carcasa", "aro_0", "aro_1", "led"].forEach((k) => set(k, 1.3 * e + 1.2 * c, 2.6 * c, 0));
    set("ventilador_0", 1.65 * e + 1.2 * c, 2.2 * c, -1.6 * c);
    set("ventilador_1", 1.65 * e + 1.2 * c, 2.2 * c, 1.6 * c);
    set("aletas", 0.75 * e + 0.6 * c, 0, 3.4 * c);
    set("heatpipes", 0.5 * e + 0.4 * c, 0, -3.4 * c);
    set("trasera", -0.5 * e, 0, 0);
    set("soporte", 0.2 * e, 0, -0.4 * e);
    n["ventilador_0"] && (n["ventilador_0"].rotation.z = spin);
    n["ventilador_1"] && (n["ventilador_1"].rotation.z = -spin * 1.07);
    const dm = matOf(n["die"]);
    if (dm) {
      dm.roughness = 0.5;
      dm.metalness = 0.6;
    }
    const lm = matOf(n["led"]);
    if (lm) {
      lm.color.set(led);
      lm.emissive.set(led);
      lm.emissiveIntensity = ledI;
    }
    invalidate();
  });
  return <primitive object={root} position={V3(pos)} rotation={V3(rot)} visible={vis} />;
};

// Caja del driver: tapa con bisagra atrás, cara con el nombre del archivo, brillo dentro al abrirse.
const Box: React.FC<{ glb: THREE.Group; x: Texs; open: number; jolt: number; s: number; glow: number }> = ({ glb, x, open, jolt, s, glow }) => {
  const { root, tapa } = useMemo(() => {
    const r = cloneDeep(glb.getObjectByName("CAJA")!);
    r.position.set(0, 0, 0);
    return { root: r, tapa: r.getObjectByName("caja_tapa")! };
  }, [glb]);
  const invalidate = useThree((st) => st.invalidate);
  useLayoutEffect(() => {
    tapa.rotation.x = -(open * 1.95 + jolt * 0.14);
    invalidate();
  });
  if (s <= 0.001) return null;
  return (
    <group position={V3(BOX.pos)} scale={BOX.s * s}>
      <primitive object={root} />
      <mesh position={[0, 0.36, 0.501]}>
        <planeGeometry args={[0.94, 0.66]} />
        <meshStandardMaterial map={x.face} roughness={0.45} metalness={0.1} />
      </mesh>
      <Glow x={x} color={ACC} pos={[0, 0.85, 0]} size={2.2} o={glow * 0.8} />
      {glow > 0.01 ? <pointLight color={ACC} intensity={glow * 6} distance={4} position={[0, 0.9, 0]} /> : null}
    </group>
  );
};

const Padlock: React.FC<{ glb: THREE.Group; pos: number[]; rot?: number[]; s: number; open: number; red?: number }> = ({ glb, pos, rot = [0, 0, 0], s, open }) => {
  const { root, arco } = useMemo(() => {
    const r = cloneDeep(glb.getObjectByName("CANDADO")!);
    r.position.set(0, 0, 0);
    return { root: r, arco: r.getObjectByName("candado_arco")! };
  }, [glb]);
  const invalidate = useThree((st) => st.invalidate);
  useLayoutEffect(() => {
    arco.position.y = 0.42 + open * 0.16;
    arco.rotation.y = open * 1.2;
    invalidate();
  });
  if (s <= 0.001) return null;
  return <primitive object={root} position={V3(pos)} rotation={V3(rot)} scale={s} />;
};

// pieza única clonada del GLB (monitor, torre)
const Piece: React.FC<{ glb: THREE.Group; name: string; pos: number[]; rot?: number[]; s?: number; tweak?: (n: Record<string, THREE.Object3D>) => void }> = ({ glb, name, pos, rot = [0, 0, 0], s = 1, tweak }) => {
  const { root, n } = useMemo(() => {
    const r = cloneDeep(glb.getObjectByName(name)!);
    r.position.set(0, 0, 0);
    return { root: r, n: byName(r) };
  }, [glb, name]);
  const invalidate = useThree((st) => st.invalidate);
  useLayoutEffect(() => {
    tweak?.(n);
    invalidate();
  });
  return <primitive object={root} position={V3(pos)} rotation={V3(rot)} scale={s} />;
};

const Panel: React.FC<{ tex: THREE.Texture; pos: number[]; w: number; h: number; o: number; s?: number; emissive?: number }> = ({ tex, pos, w, h, o, s = 1, emissive = 0.9 }) =>
  o <= 0.01 ? null : (
    <group position={V3(pos)} scale={s}>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[w + 0.06, h + 0.06, 0.04]} />
        <meshStandardMaterial color="#1A2026" roughness={0.4} metalness={0.6} transparent opacity={o} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={emissive} roughness={0.5} transparent opacity={o} />
      </mesh>
    </group>
  );

// bloque de función: cubo con su nombre en la cara de delante
const FnBlock: React.FC<{ tex: THREE.Texture; pos: number[]; s: number; rust?: boolean; rotY?: number }> = ({ tex, pos, s, rust, rotY = 0 }) =>
  s <= 0.001 ? null : (
    <group position={V3(pos)} scale={s} rotation={[0, rotY, 0]}>
      <mesh>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color={rust ? "#4A2A18" : "#1E242A"} roughness={0.4} metalness={rust ? 0.5 : 0.3} emissive={rust ? RUST : "#000"} emissiveIntensity={rust ? 0.12 : 0} />
      </mesh>
      <mesh position={[0, 0, 0.152]}>
        <planeGeometry args={[0.28, 0.28]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.5} />
      </mesh>
    </group>
  );

const Check: React.FC<{ pos: number[]; s: number }> = ({ pos, s }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.5, 0.05);
    sh.lineTo(-0.18, -0.3);
    sh.lineTo(0.5, 0.4);
    sh.lineTo(0.38, 0.52);
    sh.lineTo(-0.18, -0.06);
    sh.lineTo(-0.38, 0.17);
    sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false });
  }, []);
  if (s <= 0.001) return null;
  return (
    <mesh geometry={geo} position={V3(pos)} scale={s * 0.14}>
      <meshStandardMaterial color={GREEN} emissive={GREEN} emissiveIntensity={0.6} roughness={0.4} />
    </mesh>
  );
};

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    (scene as any).environmentIntensity = 0.35;
    scene.fog = new THREE.Fog(BG, 9, 22);
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

// ---------- cámara ----------
type Cam = { p: number[]; l: number[]; fov?: number };
const HERO_P = [3.3, 1.55, 4.9];
const HERO_L = [0, 0.75, 0];
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  const s = startOf(id);
  const e = endOf(id);
  switch (id) {
    case "hook": {
      const k = io(t, 0, e);
      return { p: lerp3(HERO_P, [2.85, 1.5, 4.25], k), l: HERO_L };
    }
    case "ahora": {
      const k = io(t, s, 0.75);
      return { p: lerp3([2.85, 1.5, 4.25], [1.05, 1.75, 2.55], k), l: lerp3(HERO_L, [0, 1.48, 0.55], k) };
    }
    case "traduce": {
      const k1 = io(t, s, 0.8);
      const k2 = io(t, T.idioma - 0.3, e - T.idioma + 0.3);
      const p = lerp3([1.05, 1.75, 2.55], [0.7, PANEL_Y + 0.15, 6.3], k1);
      const l = lerp3([0, 1.48, 0.55], [0, PANEL_Y - 0.1, 0.25], k1);
      return { p: lerp3(p, [1.2, 1.4, 6.6], k2), l: lerp3(l, [0, 0.85, 0.1], k2) };
    }
    case "cerrada":
    case "abres": {
      const s0 = startOf("cerrada");
      const k1 = io(t, s0, 0.8);
      const k2 = io(t, s0 + 0.6, endOf("abres") - s0 - 0.6);
      const ang = lerp(0.55, -0.35, k2);
      const d = lerp(3.0, 2.7, k2);
      const orb = [Math.sin(ang) * d, 1.85, BOX.pos[2] + Math.cos(ang) * d];
      return { p: lerp3([1.2, 1.4, 6.6], orb, k1), l: lerp3([0, 0.85, 0.1], [0, 1.55, 0.2], k1) };
    }
    case "desmonta": {
      const k = io(t, s, 1.0);
      const k2 = io(t, T.desmontado - 0.2, e - T.desmontado + 0.2);
      const p = lerp3([-0.95, 1.85, 2.9], [0.9, 2.6, 5.4], k);
      return { p: lerp3(p, [0.6, 3.55, 6.1], k2), l: lerp3(lerp3([0, 1.55, 0.2], [0, 2.4, 0.2], k), [0, 3.5, 0.2], k2) };
    }
    case "rust": {
      const k = io(t, s, 0.8);
      const k2 = io(t, T.comparando - 0.2, e - T.comparando + 0.2);
      const p = lerp3([0.6, 3.55, 6.1], [-0.9, 3.8, 5.1], k);
      return { p: lerp3(p, [0.9, 3.55, 5.2], k2), l: lerp3(lerp3([0, 3.5, 0.2], [-0.25, 3.65, 0.2], k), [0.25, 3.4, 0.2], k2) };
    }
    case "nombre": {
      const k = io(t, s, 0.9);
      const k2 = io(t, s + 0.9, e - s - 0.9);
      const p = lerp3([0.9, 3.55, 5.2], [0.35, 3.15, 6.6], k);
      return { p: lerp3(p, [0.15, 3.1, 6.15], k2), l: lerp3([0.25, 3.4, 0.2], [0, 3.05, 0.2], k) };
    }
    case "dentro": {
      const k = io(t, s, T.candados - s - 0.05);
      return { p: lerp3([0.15, 3.1, 6.15], [0.14, 0.1, 1.75], k), l: lerp3([0, 3.05, 0.2], [0, 0.03, 0], k) };
    }
    case "dos": {
      const k = io(t, T.sin - 0.05, 1.25);
      const k2 = io(t, T.sin + 1.2, e - T.sin - 1.2);
      const p = lerp3([0.14, 0.1, 1.75], [3.9, 3.7, 6.4], k);
      return { p: lerp3(p, [3.0, 3.9, 6.7], k2), l: lerp3([0, 0.03, 0], [0, 0.45, -0.55], k) };
    }
    case "cuelga": {
      const k = io(t, s, e - s);
      return { p: lerp3([-2.6, 0.75, 4.6], [-2.95, 0.65, 4.0], k), l: [MON.pos[0], 0.45, 0] };
    }
    case "prueba": {
      const k = io(t, s, 0.85);
      return { p: lerp3([-2.95, 0.65, 4.0], [-5.3, 0.6, 3.4], k), l: lerp3([MON.pos[0], 0.45, 0], [TOW.pos[0], 0.05, TOW.pos[2]], k) };
    }
    case "amigo":
    case "fin": {
      const s0 = startOf("amigo");
      const k = io(t, s0, 1.15);
      const k2 = io(t, s0 + 1.1, DURATION - s0 - 1.1);
      const ang = lerp(0.5, 0.34, k2);
      const d = lerp(8.0, 7.6, k2);
      const end = [Math.sin(ang) * d, 2.6, -0.5 + Math.cos(ang) * d];
      return { p: lerp3([-5.3, 0.6, 3.4], end, k), l: lerp3([TOW.pos[0], 0.05, TOW.pos[2]], [0, 0.85, -0.5], k) };
    }
  }
};

const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const c = camFor(t);
    const h = SHAKES.find((s) => t > s && t < s + 0.35);
    const sh = h !== undefined ? (1 - (t - h) / 0.35) * 0.05 : 0;
    const macro = SCENES[sceneAt(t)].id === "dentro" ? 0.3 : 1;
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.06 * macro + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.05 * macro + Math.cos(t * 71) * sh, c.p[2]);
    cam.lookAt(c.l[0], c.l[1], c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = c.fov ?? 41;
    pc.near = 0.05;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------- mundo ----------
const World: React.FC<{ x: Texs; glb: THREE.Group }> = ({ x, glb }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const L = x.lbl;
  const after = (sid: SceneId) => t >= startOf(sid);

  // luz: el giro malo enfría (rojo); la solución la enciende
  const bad = win(t, T.colgarte - 0.3, startOf("prueba") + 0.2, 0.4, 0.4);
  const rimCol = new THREE.Color(ACC).lerp(new THREE.Color(RED), bad);

  // caja y candado
  const boxOpen = outc(t, T.agentes - 0.1, 0.55) * (1 - outc(t, startOf("nombre"), 0.3)) + outc(t, startOf("amigo"), 0.5);
  const jolt =
    Math.max(0, Math.sin(clamp01((t - T.usas) / 0.25) * Math.PI)) * (t < T.usas + 0.25 ? 1 : 0) +
    Math.max(0, Math.sin(clamp01((t - T.abres + 0.05) / 0.3) * Math.PI)) * (t < T.abres + 0.25 ? 1.3 : 0) +
    (id === "ahora" ? 0.35 * Math.max(0, Math.sin((t - startOf("ahora")) * 30)) * (1 - outc(t, T.ahora + 0.2, 0.3)) : 0);
  const boxS = t < startOf("dentro") ? 1 - inc(t, startOf("nombre"), 0.35) : back(t, startOf("amigo"), 0.45);
  const lockFall = inc(t, T.unos + 0.12, 0.55);
  const lockOpen = outc(t, T.unos, 0.2);
  const lockShake = id === "ahora" ? Math.sin(t * 46) * 0.06 * (1 - outc(t, T.ahora + 0.3, 0.3)) : 0;
  const lockPos = [LOCK.pos[0] + lockFall * 0.6, LOCK.pos[1] - lockFall * 1.85, LOCK.pos[2] + lockFall * 0.5];
  const crack = win(t, T.ahora - 0.1, startOf("traduce") + 0.4, 0.2, 0.4) * 0.6;

  // gráfica A: vista explotada para "dentro"
  const explode = outc(t, T.y2, 0.45) * (1 - io(t, T.sin + 0.05, 0.7));
  const clear = io(t, T.y2 + 0.3, 0.75) * (1 - io(t, T.sin, 0.75));
  const spin = t * 9;
  const ledA = bad > 0.5 ? RED : ACC;
  const gpuB = after("dos") ? outc(t, T.dos - 0.15, 0.55) : after("amigo") ? 1 : 0;

  // paneles de "traduce"
  const pan = win(t, startOf("traduce") + 0.1, startOf("cerrada") + 0.1, 0.35, 0.3);
  const panG = outc(t, T.juegos - 0.15, 0.35);
  const panI = outc(t, T.programas - 0.15, 0.35);

  // bloques de función
  const fnRise = (i: number) => outc(t, T.desmontado - 0.2 + i * 0.085, 0.45);
  const fnGone = inc(t, startOf("nombre") + 0.02, 0.4);
  const rustIn = (i: number) => back(t, T.rust - 0.15 + i * 0.05, 0.35);
  const checkIn = (i: number) => back(t, T.pieza - 0.1 + i * 0.05, 0.3);
  const showFns = after("desmonta") && t < startOf("nombre") + 0.5;

  // captura de GitHub
  const capS = outc(t, startOf("nombre") + 0.15, 0.5) * (1 - inc(t, startOf("dentro"), 0.35));

  // candados dentro del chip
  const lockIn = (i: number) => back(t, T.candados - 0.08 + i * 0.035, 0.28);
  const lockOut = (i: number) => inc(t, T.sin - 0.05 + i * 0.025, 0.45);

  const showMain = id !== "cuelga" && id !== "prueba";
  return (
    <>
      <Env />
      <CamRig />
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.38} />
      <directionalLight position={[3, 5, 6]} intensity={1.45} />
      <directionalLight position={[-4, 2, -3]} intensity={1.0} color={rimCol} />
      <directionalLight position={[-3, 4, 4]} intensity={0.35} color="#9FB8C8" />
      <pointLight position={[0.6, 0.8, 1.2]} intensity={id === "dentro" ? 1.2 : 0} distance={3} color="#CFE7F0" />

      {/* suelo: placa base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={x.mobo} roughness={0.92} metalness={0.15} color="#9FB3B8" />
      </mesh>

      {/* gráficas */}
      {showMain || true ? (
        <>
          <Gpu glb={glb} pos={GPU_A} explode={explode} clear={clear} spin={spin} led={ledA} ledI={4 + 2 * win(t, T.directamente - 0.2, T.pero2, 0.2, 0.3)} />
          <Shadow x={x} pos={[0, FLOOR_Y + 0.005, 0.0]} w={3.6} d={1.4} />
          {gpuB > 0.001 ? (
            <>
              <Gpu glb={glb} pos={[GPU_B[0], lerp(-1.75, 0, gpuB), GPU_B[2]]} spin={spin * 1.1 + 1} ledI={4 + 2 * win(t, T.directamente - 0.2, T.pero2, 0.2, 0.3)} />
              <Shadow x={x} pos={[0, FLOOR_Y + 0.006, GPU_B[2]]} w={3.6} d={1.4} o={0.8 * gpuB} />
            </>
          ) : null}
        </>
      ) : null}

      {/* driver: caja cerrada + cable hacia la gráfica */}
      <Box glb={glb} x={x} open={boxOpen} jolt={jolt} s={boxS} glow={Math.max(crack, boxOpen * 0.7)} />
      {boxS > 0.01 ? (
        <mesh position={[0, (0.6 + BOX.pos[1]) / 2, 0.16]}>
          <cylinderGeometry args={[0.035 * boxS, 0.035 * boxS, BOX.pos[1] - 0.6, 16]} />
          <meshStandardMaterial color="#20282E" roughness={0.4} metalness={0.6} emissive={ACC} emissiveIntensity={0.25 + 0.6 * win(t, T.idioma - 0.4, startOf("cerrada"), 0.3, 0.3)} />
        </mesh>
      ) : null}
      {/* candado de la caja */}
      {t < T.agentes + 0.8 ? <Padlock glb={glb} pos={lockPos} rot={[lockFall * 1.2, lockShake, lockFall * 0.8]} s={LOCK.s} open={lockOpen} /> : null}
      {after("amigo") ? <Padlock glb={glb} pos={[1.05, FLOOR_Y, 1.0]} rot={[0, -0.5, Math.PI / 2]} s={0.5 * back(t, startOf("amigo") + 0.2, 0.4)} open={1} /> : null}

      {/* etiquetas del gancho y de la caja */}
      <Label tex={L.driver} anchor={[0.36, 1.62, 0.3]} at={[0.95, 1.95, 0.3]} w={1.15} o={win(t, T.idioma - 0.2, startOf("cerrada"), 0.45, 0.2)} />
      <Label tex={L.nvidia} anchor={[0.3, 1.42, 0.56]} at={[0.62, 1.12, 0.56]} w={0.9} o={win(t, T.nvidia - 0.1, T.usas, 0.45, 0.2)} />

      {/* traduce: juego e IA → driver → bits → gráfica */}
      <Panel tex={x.game} pos={[-0.62, PANEL_Y, 0.3]} w={1.1} h={0.69} o={pan * panG} s={0.85 + 0.15 * panG} />
      <Panel tex={x.ai} pos={[0.62, PANEL_Y, 0.3]} w={1.1} h={0.69} o={pan * panI} s={0.85 + 0.15 * panI} />
      {pan > 0.01
        ? Array.from({ length: 10 }).map((_, i) => {
            const side = i % 2 ? 0.62 : -0.62;
            const ph = ((t - T.programas) * 1.1 + i * 0.1) % 1;
            if (t < T.juegos + (i % 2) * 0.6) return null;
            const p = lerp3([side, PANEL_Y - 0.4, 0.3], [0, BOX.pos[1] + 0.62, 0.3], ph);
            return <Glow key={i} x={x} color={i % 2 ? ACC : "#9FD8FF"} pos={p} size={0.22} o={pan * (1 - ph * 0.3)} />;
          })
        : null}
      {pan > 0.01 && t > T.idioma - 0.3
        ? Array.from({ length: 3 }).map((_, i) => {
            const ph = ((t - T.idioma + 0.3) * 0.9 + i / 3) % 1;
            return (
              <sprite key={i} position={[0.05, lerp(BOX.pos[1] - 0.05, 0.62, ph), 0.45]} scale={[0.6, 0.15, 1]}>
                <spriteMaterial map={x.bits} transparent opacity={pan * Math.sin(ph * Math.PI)} depthWrite={false} />
              </sprite>
            );
          })
        : null}
      <Label tex={L.gpu} anchor={[1.05, 0.45, 0.33]} at={[1.75, 0.95, 0.33]} w={1.35} o={win(t, T.grafica1 - 0.3, startOf("cerrada") + 0.1, 0.45, 0.25)} />

      {/* desmontado: bloques de función que salen de la caja; agentes = destellos que los recogen */}
      {showFns
        ? GRID.map((g, i) => {
            const r = fnRise(i);
            const from = [0, BOX.pos[1] + 0.35, BOX.pos[2]];
            const sep = outc(t, T.rust - 0.2 + i * 0.05, 0.35);
            const gp = lerp3(from, [g[0] - 0.17 * sep, g[1], g[2]], r);
            const gone = fnGone;
            const toCap = lerp3(gp, CAP.pos, gone);
            const sc = r * (1 - gone);
            const rp = lerp3([g[0] - 0.17, g[1], g[2]], [g[0] + 0.17, g[1], g[2]], rustIn(i));
            const ag = win(t, T.desmontado - 0.35 + i * 0.085, T.desmontado + 0.4 + i * 0.085, 0.1, 0.2);
            return (
              <group key={i}>
                <FnBlock tex={x.fnG[i]} pos={toCap} s={sc} rotY={(1 - r) * 2.4} />
                {t > T.rust - 0.2 ? <FnBlock tex={x.fnR[i]} rust pos={lerp3(rp, CAP.pos, gone)} s={rustIn(i) * (1 - gone)} /> : null}
                <Check pos={[g[0] + 0.0, g[1] + 0.25, g[2] + 0.05]} s={checkIn(i) * (1 - gone)} />
                <Glow x={x} color={ACC} pos={[gp[0] + 0.18, gp[1] + 0.2, gp[2] + 0.2]} size={0.35} o={ag} />
              </group>
            );
          })
        : null}
      <Label tex={L.agentes} anchor={[0.75, 4.15, 0.2]} at={[0.5, 4.62, 0.2]} w={1.45} o={win(t, T.agentes - 0.1, startOf("rust"), 0.45, 0.25)} />

      {/* nombre: captura real de GitHub */}
      <Panel tex={x.cap} pos={CAP.pos} w={CAP.w} h={CAP.w * 0.64} o={capS} s={0.3 + 0.7 * capS} emissive={0.85} />

      {/* dentro del chip: candados */}
      {after("dentro") && t < startOf("cuelga")
        ? LOCKS_IN.map((p, i) => {
            const s = lockIn(i) * (1 - lockOut(i));
            if (s <= 0.001) return null;
            const o = lockOut(i);
            return <Padlock key={i} glb={glb} pos={[p[0] + p[0] * o * 3, p[1] - 0.07 + p[1] * o * 3, p[2] + o * 1.4]} rot={[0, o * 3, o * 2]} s={0.17 * s} open={o} />;
          })
        : null}
      <Label tex={L.chip} anchor={[0.12, 0.13, 0.09]} at={[0.05, 0.22, 0.12]} w={0.42} o={win(t, T.candados + 0.15, T.sin, 0.4, 0.2)} />

      {/* dos gráficas: datos directos de una a otra */}
      {t > T.datos - 0.3 && t < startOf("cuelga")
        ? Array.from({ length: 16 }).map((_, i) => {
            const ph = ((t - T.datos) * 0.75 + i / 16) % 1;
            const p = ARC.getPoint(clamp01(ph));
            const o = win(t, T.datos - 0.3, startOf("cuelga"), 0.3, 0.2) * Math.sin(ph * Math.PI);
            return <Glow key={i} x={x} color={i % 3 ? ACC : "#E8FFFC"} pos={[p.x, p.y, p.z]} size={0.42} o={o} />;
          })
        : null}
      {t > T.datos - 0.3 && t < startOf("cuelga") ? (
        <mesh>
          <tubeGeometry args={[ARC, 64, 0.02, 8, false]} />
          <meshBasicMaterial color={ACC} transparent opacity={0.55 * win(t, T.datos - 0.3, startOf("cuelga"), 0.4, 0.2)} />
        </mesh>
      ) : null}
      <Label tex={L.p2p} anchor={[1.38, 1.43, -0.5]} at={[1.0, 2.15, -0.5]} w={1.9} o={win(t, T.directamente - 0.2, startOf("cuelga"), 0.45, 0.1)} />

      {/* monitor colgado y PC de pruebas */}
      {after("cuelga") && t < startOf("amigo") + 0.6 ? (
        <>
          <Piece
            glb={glb}
            name="MONITOR"
            pos={MON.pos}
            rot={[0, MON.rot, 0]}
            tweak={(n) => {
              const m = matOf(n["monitor_pantalla"]);
              if (!m) return;
              const frozen = t > T.colgarte - 0.05;
              const tx = frozen ? x.frozen : x.ok;
              if (m.map !== tx) {
                m.map = tx;
                m.emissiveMap = tx;
                m.needsUpdate = true;
              }
              m.color.set("#ffffff");
              m.emissive.set("#ffffff");
              m.emissiveIntensity = frozen ? 0.85 + 0.15 * Math.sin(t * 40) : 0.8;
            }}
          />
          <group position={V3(MON.pos)} rotation={[0, MON.rot, 0]}>
            <mesh position={[0, 1.0, 0.047]}>
              <planeGeometry args={[1.8, 1.02]} />
              <meshBasicMaterial map={t > T.colgarte - 0.05 ? x.frozen : x.ok} color={new THREE.Color(1, 1, 1).multiplyScalar(t > T.colgarte - 0.05 ? 0.9 + 0.1 * Math.sin(t * 40) : 0.85)} toneMapped={false} />
            </mesh>
          </group>
          <Shadow x={x} pos={[MON.pos[0], FLOOR_Y + 0.005, 0.05]} w={2.4} d={0.9} />
          <Label tex={L.cuelga} anchor={[MON.pos[0] + 0.75, -0.08, 0.25]} at={[MON.pos[0] + 0.85, -0.42, 0.4]} w={1.0} o={win(t, T.colgarte - 0.1, startOf("prueba") + 0.3, 0.4, 0.25)} />
          <Piece
            glb={glb}
            name="TORRE"
            pos={TOW.pos}
            rot={[0, TOW.rot, 0]}
            tweak={(n) => {
              const m = matOf(n["torre_led"]);
              if (m) {
                m.color.set(GREEN);
                m.emissive.set(GREEN);
              }
            }}
          />
          <Shadow x={x} pos={[TOW.pos[0], FLOOR_Y + 0.005, TOW.pos[2]]} w={1.8} d={1.6} />
          <Label tex={L.prueba} anchor={[TOW.pos[0] + 0.12, 0.1, TOW.pos[2] + 0.55]} at={[TOW.pos[0] + 0.75, -0.3, TOW.pos[2] + 0.9]} w={0.95} o={win(t, T.pruebalo + 0.05, startOf("amigo") + 0.2, 0.4, 0.25)} />
        </>
      ) : null}

      {/* final */}
      <Label tex={L.abierto} anchor={[0.3, 1.95, 0.2]} at={[1.2, 2.25, 0.2]} w={1.5} o={win(t, T.amigo - 0.1, DURATION - 0.3, 0.45, 0.3)} />
    </>
  );
};

// ---------- subtítulos arriba, palabra a palabra, clave en caja de selección ----------
const KEY: Record<string, string> = {
  archivo: ACC, driver: ACC, cerrada: RED, agentes: ACC, rust: RUST, nvdriver: ACC, estrellas: AMBER,
  candados: RED, directamente: GREEN, colgarte: RED, pc: GREEN, mandaselo: ACC,
};
const chunks = (() => {
  const out: { w: string; start: number; end: number; key?: string }[][] = [];
  let cur: { w: string; start: number; end: number; key?: string }[] = [];
  const used = new Set<string>();
  timing.words.forEach((w) => {
    const nk = norm(w.w);
    let key: string | undefined = KEY[nk];
    if (key && used.has(nk)) key = undefined;
    if (key) used.add(nk);
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
      out.push(cur);
      cur = [];
    }
    cur.push({ ...w, key });
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = w.key;
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.92 + 0.08 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 54,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(225,232,242,0.6)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}2B` : "transparent",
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
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

// contador de estrellas, grande y en vivo
const Stars: React.FC = () => {
  const { t } = useT();
  const o = win(t, T.diezmil - 0.75, startOf("dentro") - 0.05, 0.25, 0.25);
  if (o <= 0.01) return null;
  const k = ease(t, T.diezmil - 0.75, 0.75, Easing.out(Easing.quad));
  const n = Math.round(10300 * k);
  const hit = 1 + 0.06 * (1 - outc(t, T.diezmil, 0.3)) * (t > T.diezmil ? 1 : 0);
  return (
    <Abs style={{ top: 1265, left: 0, width: 1080, textAlign: "center", opacity: o, transform: `scale(${hit})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 132, color: "#fff", letterSpacing: -3, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>
        <span style={{ color: AMBER }}>★ </span>
        {n.toLocaleString("es-ES").replace(/\u00a0/g, ".")}
      </span>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "rgba(235,240,246,0.75)", marginTop: -6 }}>ESTRELLAS EN GITHUB · MENOS DE UN MES</div>
    </Abs>
  );
};

const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.07,
        mixBlendMode: "overlay",
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 9}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
      }}
    />
  );
};

export const NvdriverScene: React.FC<{ noLabels?: boolean }> = ({ noLabels }) => {
  const fonts = useFonts();
  const cap = useImg("nvdriver/github_nvdriver.png");
  const glb = useGLB("nvdriver/piezas.glb");
  const texs = useMemo(() => (fonts && cap ? buildTexs(cap) : null), [fonts, cap]);
  return texs && glb ? (
    <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 1, 6], fov: 41 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <NoLabels.Provider value={!!noLabels}>
        <World x={texs} glb={glb} />
      </NoLabels.Provider>
    </ThreeCanvas>
  ) : null;
};

export const NvdriverReel: React.FC<{ mute?: boolean }> = ({ mute }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const flash = HARD_CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const fadeOut = clamp01((DURATION - t) / 0.45);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <NvdriverScene />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.9) 0%, rgba(6,14,20,0) 24%, rgba(6,14,20,0) 72%, rgba(6,14,20,0.6) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Grain />
      <Abs style={{ left: 40, top: 1480, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.42)" }}>
        {id === "nombre" ? "github.com/nvdriver/nvdriver" : "Ilustración"}
      </Abs>
      <Stars />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      {mute ? null : <Audio src={staticFile("mix/nvdriver.wav")} />}
    </AbsoluteFill>
  );
};
