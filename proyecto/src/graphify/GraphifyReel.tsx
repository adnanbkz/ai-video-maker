// Reel "Graphify: el mapa que hace que Claude Code gaste 71 veces menos tokens" (2026-12-20).
// Copia las animaciones del reel de referencia (IG Dg8jZ_ihQ7D): lluvia de archivos, barra del límite al 100 %,
// nube de nodos de colores que se conecta, contador gigante, terminal con la instalación. Guion propio.
// Estilo speedy pero "vibrante": fondo violeta/azul con manchas de color, nodos multicolor. Voz IA (Emilio).
// Todo anclado a las palabras de src/graphify.timing.json.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, MONO, SANS, clamp01, ease, norm, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timing from "../graphify.timing.json";

type Wd = { w: string; line: number; start: number; end: number };
const WORDS = timing.words as Wd[];
export const DURATION = Math.ceil((WORDS[WORDS.length - 1].end + 1.1) * 30) / 30;

const at = (w: string, n = 1) => {
  const p = norm(w);
  let k = 0;
  for (const x of WORDS) if (norm(x.w) === p && ++k === n) return x.start;
  throw new Error(`palabra no encontrada: ${w} #${n}`);
};

// ---------- tiempos de escena (anclados a la voz) ----------
// los nombres de escena se conservan de la v1; cada uno apunta a su palabra del guion v2 (arranque de Adnan)
const T = {
  tokens0: at("tokens"), // "Si se te acaban los tokens"
  esto: at("esto"), // "esto te puede interesar"
  herramienta: at("herramienta"),
  claude1: at("claude"),
  g71: at("70"),
  clave: at("clave"), // "La clave está en cómo hace la búsqueda"
  busca: at("busqueda"),
  para: at("cada"), // "cada pregunta lee todo tu contexto"
  todos: at("y", 1), // "Y es un gasto enorme"
  limite: at("enorme"),
  arregla: at("graphify"),
  mapa: at("sencilla"),
  escribes: at("escribes"),
  barra: at("/graphify"),
  lee: at("lee", 2),
  codigo: at("codigo"),
  notas: at("notas"),
  docs: at("pdf"),
  fotos: at("fotos"),
  pizarra: at("pizarra"),
  guarda: at("convierte"),
  conectadas: at("conectadas"),
  claude2: at("despues"),
  mapa2: at("mapa", 2),
  noA: at("solo", 1),
  q71: at("¿siempre"),
  prueba: at("prueba"),
  grande: at("grande"),
  pocos: at("pocos"),
  nada: at("ahorra"),
  instala: at("instalalo"),
  ies: at("ies"),
  elUna: at("el", 2),
  oficial: at("oficial"),
  manda: at("mandaselo"),
  fin: at("tiempo", 2),
};
export const TIMES = T;

// ---------- paleta vibrante ----------
const PINK = "#FF4FA3";
const CYAN = "#22D3EE";
const LIME = "#9BFF57";
const AMBER = "#FFB547";
const VIOLET = "#9D7BFF";
const RED = "#FF4D5E";
const ORANGE = "#FF8A3D";
const CLAUDE = "#E3794F";
const PAL = [PINK, CYAN, LIME, AMBER, VIOLET];
const KEY: Record<string, string> = {
  graphify: PINK,
  "/graphify": PINK,
  "71": LIME,
  "¿71": LIME,
  tokens: CYAN,
  plan: AMBER,
  limite: RED,
  mapa: CYAN,
  conectadas: VIOLET,
  grande: LIME,
  nada: RED,
  griegas: PINK,
  oficial: RED,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const out = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.6)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// ventana de visibilidad: entra en a (dur fi), sale en b (dur fo)
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(out(t, a, fi), 1 - io(t, b - fo, fo));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes graphify"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 40px Inter"),
      document.fonts.load("900 40px Inter"),
      document.fonts.load("700 30px 'JetBrains Mono'"),
      document.fonts.load("800 30px 'JetBrains Mono'"),
    ]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// =====================================================================================
// texturas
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
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// tipos de archivo: código, nota, documento, foto de pizarra
type Kind = 0 | 1 | 2 | 3;
const KIND = [
  { tag: "</>", name: "CÓDIGO", col: CYAN },
  { tag: "MD", name: "NOTAS", col: LIME },
  { tag: "PDF", name: "DOCUMENTOS", col: PINK },
  { tag: "IMG", name: "PIZARRA", col: AMBER },
];
const docTex = (k: Kind, grey = false) =>
  canvasTex(320, 420, (c) => {
    const col = grey ? "#8C93A6" : KIND[k].col;
    c.fillStyle = grey ? "#C9CEDA" : "#FFFFFF";
    rr(c, 0, 0, 320, 420, 34);
    c.fill();
    c.fillStyle = col;
    rr(c, 0, 0, 320, 92, 34);
    c.fill();
    c.fillRect(0, 50, 320, 42);
    c.fillStyle = "#14121F";
    c.font = "800 50px 'JetBrains Mono'";
    c.textBaseline = "middle";
    c.fillText(KIND[k].tag, 28, 48);
    if (k === 3) {
      // pizarra: dibujito de cajas y flechas
      c.strokeStyle = grey ? "#9AA1B2" : "#3B3F55";
      c.lineWidth = 9;
      c.strokeRect(40, 140, 90, 70);
      c.strokeRect(190, 250, 90, 70);
      c.beginPath();
      c.moveTo(130, 175);
      c.lineTo(235, 175);
      c.lineTo(235, 250);
      c.stroke();
      c.beginPath();
      c.arc(85, 320, 40, 0, Math.PI * 2);
      c.stroke();
    } else {
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 3 === 0 && !grey ? col : grey ? "#AEB4C2" : "#D5D9E4";
        const w = [220, 160, 250, 120, 200, 240, 140][i];
        rr(c, 32 + (k === 0 ? (i % 3) * 22 : 0), 128 + i * 38, w - (k === 0 ? (i % 3) * 22 : 0), 18, 9);
        c.fill();
      }
    }
  });

// =====================================================================================
// piezas 3D
// =====================================================================================
const Sprite: React.FC<{ map: THREE.Texture; pos: [number, number, number]; scale: [number, number]; o: number; add?: boolean; color?: string; rot?: number }> = ({ map, pos, scale, o, add, color, rot = 0 }) =>
  o <= 0.005 ? null : (
    <sprite position={pos} scale={[scale[0], scale[1], 1]}>
      <spriteMaterial map={map} transparent opacity={o} depthWrite={false} color={color ?? "#ffffff"} rotation={rot} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </sprite>
  );

// Documento 3D: una tarjeta gruesa redondeada con la textura en la cara
const docGeo = new RoundedBoxGeometry(0.62, 0.82, 0.06, 4, 0.05);
const Doc: React.FC<{ tex: THREE.Texture; pos: [number, number, number]; rot?: [number, number, number]; s?: number; o?: number }> = ({ tex, pos, rot = [0, 0, 0], s = 1, o = 1 }) =>
  o <= 0.01 || s <= 0.01 ? null : (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={docGeo}>
        <meshStandardMaterial color="#F4F2FF" roughness={0.45} transparent opacity={o} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[0.6, 0.79]} />
        <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} />
      </mesh>
    </group>
  );

// ---------- el grafo ----------
const N = 150;
const NODES = (() => {
  const pts: { p: THREE.Vector3; col: string; r: number; hub: boolean }[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = 1.55 + rnd(i) * 0.75;
    const hub = i % 23 === 0;
    pts.push({
      p: new THREE.Vector3(Math.cos(th) * rad * R, y * R * 0.95, Math.sin(th) * rad * R),
      col: PAL[Math.floor(rnd(i + 7) * PAL.length)],
      r: hub ? 0.14 : 0.05 + rnd(i + 3) * 0.045,
      hub,
    });
  }
  return pts;
})();
const EDGES = (() => {
  const e: [number, number][] = [];
  NODES.forEach((a, i) => {
    const d = NODES.map((b, j) => ({ j, d: a.p.distanceTo(b.p) })).filter((x) => x.j !== i).sort((x, y) => x.d - y.d);
    for (let k = 0; k < 2; k++) if (!e.some(([p, q]) => (p === d[k].j && q === i) || (p === i && q === d[k].j))) e.push([i, d[k].j]);
  });
  // cada nodo se une también a su "hub" más cercano: estructura de comunidades
  const hubs = NODES.map((n, i) => (n.hub ? i : -1)).filter((i) => i >= 0);
  NODES.forEach((a, i) => {
    if (a.hub || rnd(i + 11) > 0.45) return;
    const h = hubs.reduce((best, j) => (a.p.distanceTo(NODES[j].p) < a.p.distanceTo(NODES[best].p) ? j : best), hubs[0]);
    e.push([i, h]);
  });
  // orden de aparición: de dentro hacia fuera según el índice del primer nodo
  return e.sort((x, y) => Math.min(...x) - Math.min(...y));
})();
// camino que recorre Claude por el mapa (escena "Claude va al mapa")
const PATH = (() => {
  // nodos interiores (cerca del centro), así el recorrido se ve entero y no se sale de pantalla
  const inner = NODES.map((n, i) => ({ i, r: n.p.length() })).sort((x, y) => x.r - y.r).map((x) => x.i);
  return [inner[0], inner[4], inner[9], inner[14]];
})();

const Graph: React.FC<{ t: number; build: number; o: number; scale: number; pos?: [number, number, number]; spin: number; pulse?: number; dimOthers?: number; target?: number }> = ({ t, build, o, scale, pos = [0, 0, 0], spin, pulse = 0, dimOthers = 0, target = -1 }) => {
  const glow = useMemo(glowTex, []);
  const inst = useRef<THREE.InstancedMesh>(null);
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 20, 16), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, emissiveIntensity: 0.6, transparent: true }), []);
  const lines = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(EDGES.length * 6);
    const c = new Float32Array(EDGES.length * 6);
    EDGES.forEach(([a, b], k) => {
      const A = NODES[a].p;
      const B = NODES[b].p;
      p.set([A.x, A.y, A.z, B.x, B.y, B.z], k * 6);
      const ca = new THREE.Color(NODES[a].col);
      const cb = new THREE.Color(NODES[b].col);
      c.set([ca.r, ca.g, ca.b, cb.r, cb.g, cb.b], k * 6);
    });
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  }, []);
  const pts = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(N * 3);
    const c = new Float32Array(N * 3);
    NODES.forEach((n, i) => {
      p.set([n.p.x, n.p.y, n.p.z], i * 3);
      const cc = new THREE.Color(n.col);
      c.set([cc.r, cc.g, cc.b], i * 3);
    });
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, map: glow, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  }, [glow]);
  useLayoutEffect(() => {
    const m = inst.current;
    if (!m) return;
    const d = new THREE.Object3D();
    NODES.forEach((n, i) => {
      const appear = clamp01((build * 1.15 - i / N) * 6);
      const pl = 1 + pulse * 0.35 * Math.max(0, Math.sin(t * 6 - i * 0.4));
      const isT = PATH.includes(i) && target >= 0 && PATH.indexOf(i) <= target;
      d.position.copy(n.p);
      d.scale.setScalar(n.r * Easing.out(Easing.back(2))(appear) * pl * (isT ? 1.5 : 1));
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      const col = new THREE.Color(isT ? CLAUDE : n.col);
      if (dimOthers > 0 && !isT) col.lerp(new THREE.Color("#3A3550"), dimOthers * 0.75);
      m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const nE = Math.floor(EDGES.length * clamp01((build - 0.15) / 0.85));
  lines.geometry.setDrawRange(0, nE * 2);
  (lines.material as THREE.LineBasicMaterial).opacity = o * (0.45 + pulse * 0.35) * (1 - dimOthers * 0.6);
  pts.geometry.setDrawRange(0, Math.floor(N * clamp01(build * 1.1)));
  (pts.material as THREE.PointsMaterial).opacity = o * 0.75 * (1 - dimOthers * 0.6);
  mat.opacity = o;
  if (o <= 0.01 || scale <= 0.01) return null;
  return (
    <group position={pos} scale={scale} rotation={[0.25 + Math.sin(t * 0.4) * 0.08, spin, 0]}>
      <instancedMesh ref={inst} args={[sphere, mat, N]} />
      <primitive object={lines} />
      <primitive object={pts} />
    </group>
  );
};

// posición en mundo de un nodo del grafo (para que la luz de Claude lo recorra)
const nodeWorld = (i: number, spin: number, scale: number, pos: [number, number, number], t: number) => {
  const v = NODES[i].p.clone();
  v.applyEuler(new THREE.Euler(0.25 + Math.sin(t * 0.4) * 0.08, spin, 0));
  return v.multiplyScalar(scale).add(new THREE.Vector3(...pos));
};

// ---------- barra de límite 3D ----------
const barLabelTex = (pct: number, red: boolean) =>
  canvasTex(1024, 220, (c) => {
    c.textBaseline = "middle";
    c.font = "800 66px Inter";
    c.fillStyle = "#FFFFFF";
    c.fillText("Tu límite de uso", 10, 70);
    c.font = "900 92px Inter";
    c.fillStyle = red ? RED : "#FFFFFF";
    const s = `${Math.round(pct)} %`;
    c.fillText(s, 1014 - c.measureText(s).width, 74);
  });
const UsageBar: React.FC<{ pct: number; pos: [number, number, number]; s: number; o: number; shake?: number }> = ({ pct, pos, s, o, shake = 0 }) => {
  const red = pct >= 99;
  const key = `${Math.round(pct)}-${red}`;
  const tex = useMemo(() => barLabelTex(pct, red), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const track = useMemo(() => new RoundedBoxGeometry(3.4, 0.42, 0.3, 6, 0.2), []);
  const k = clamp01(pct / 100);
  const fillCol = new THREE.Color(CYAN).lerp(new THREE.Color(RED), clamp01((pct - 55) / 40));
  if (o <= 0.01) return null;
  return (
    <group position={[pos[0] + Math.sin(shake * 60) * 0.06 * shake, pos[1], pos[2]]} scale={s}>
      <mesh geometry={track}>
        <meshStandardMaterial color="#2A2346" roughness={0.6} transparent opacity={o} />
      </mesh>
      {k > 0.01 ? (
        <mesh position={[-1.62 + 1.62 * k, 0, 0.04]} scale={[k, 1, 1]}>
          <boxGeometry args={[3.24, 0.3, 0.3]} />
          <meshStandardMaterial color={fillCol} emissive={fillCol} emissiveIntensity={0.7} roughness={0.3} transparent opacity={o} />
        </mesh>
      ) : null}
      <mesh position={[0, 0.62, 0]}>
        <planeGeometry args={[3.4, 0.73]} />
        <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ---------- panel plano con textura (terminal, tarjetas) ----------
const Panel: React.FC<{ tex: THREE.Texture; w: number; h: number; pos: [number, number, number]; rot?: [number, number, number]; s?: number; o: number; depth?: number; frame?: string }> = ({ tex, w, h, pos, rot = [0, 0, 0], s = 1, o, depth = 0.12, frame = "#1A1530" }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(w + 0.08, h + 0.08, depth, 5, 0.06), [w, h, depth]);
  if (o <= 0.01 || s <= 0.01) return null;
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={frame} roughness={0.5} transparent opacity={o} />
      </mesh>
      <mesh position={[0, 0, depth / 2 + 0.002]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} />
      </mesh>
    </group>
  );
};

// terminal: se redibuja en cada fotograma (texto que se escribe)
type TLine = { txt: string; col?: string; hl?: [number, number, string]; strike?: boolean; at: number; cps?: number };
const useTerminal = (lines: TLine[], t: number, title: string) => {
  const cv = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 640;
    return c;
  }, []);
  const tex = useMemo(() => {
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return tx;
  }, [cv]);
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, 1280, 640);
  c.fillStyle = "#120F1F";
  rr(c, 0, 0, 1280, 640, 36);
  c.fill();
  c.fillStyle = "#221C38";
  rr(c, 0, 0, 1280, 86, 36);
  c.fill();
  c.fillRect(0, 50, 1280, 36);
  [RED, AMBER, LIME].forEach((col, i) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(52 + i * 46, 43, 14, 0, Math.PI * 2);
    c.fill();
  });
  c.font = "700 34px 'JetBrains Mono'";
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.textBaseline = "middle";
  c.fillText(title, 640 - c.measureText(title).width / 2, 44);
  c.font = "700 50px 'JetBrains Mono'";
  lines.forEach((l, i) => {
    if (t < l.at) return;
    const n = Math.max(0, Math.floor((t - l.at) * (l.cps ?? 26)));
    const s = l.txt.slice(0, n);
    const y = 170 + i * 92;
    if (l.hl && n >= l.hl[1]) {
      const x0 = 48 + c.measureText(l.txt.slice(0, l.hl[0])).width;
      const w = c.measureText(l.txt.slice(l.hl[0], l.hl[1])).width;
      c.fillStyle = l.hl[2] + "40";
      c.fillRect(x0 - 8, y - 38, w + 16, 76);
      c.strokeStyle = l.hl[2];
      c.lineWidth = 5;
      c.strokeRect(x0 - 8, y - 38, w + 16, 76);
      c.fillStyle = "#FFFFFF";
      [
        [x0 - 8, y - 38],
        [x0 + w + 8, y - 38],
        [x0 - 8, y + 38],
        [x0 + w + 8, y + 38],
      ].forEach(([x, yy]) => {
        c.fillRect(x - 7, yy - 7, 14, 14);
        c.strokeRect(x - 7, yy - 7, 14, 14);
      });
    }
    c.fillStyle = l.col ?? "#F3F0FF";
    c.fillText(s, 48, y);
    if (l.strike && n >= l.txt.length) {
      c.strokeStyle = RED;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(40, y);
      c.lineTo(56 + c.measureText(l.txt).width, y);
      c.stroke();
    }
    const typing = n < l.txt.length || (i === lines.length - 1) || (lines[i + 1] && t < lines[i + 1].at);
    if (typing && Math.floor(t * 2.5) % 2 === 0) {
      c.fillStyle = PINK;
      c.fillRect(52 + c.measureText(s).width, y - 30, 26, 60);
    }
  });
  tex.needsUpdate = true;
  return tex;
};

// barra de progreso dentro del terminal (escena "lo lee todo una vez")
const progressLine = (t: number, t0: number, t1: number) => {
  const k = clamp01((t - t0) / (t1 - t0));
  const n = Math.round(k * 16);
  return `[${"█".repeat(n)}${"·".repeat(16 - n)}] ${Math.round(k * 52)}/52`;
};

// tarjeta de número (cifras gigantes en 3D)
const bigTex = (txt: string, sub: string, col: string) =>
  canvasTex(1024, 512, (c) => {
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = "900 300px Inter";
    c.fillStyle = col;
    c.fillText(txt, 512, 220);
    c.font = "800 64px Inter";
    c.fillStyle = "#FFFFFF";
    c.fillText(sub, 512, 440);
  });
const smallTex = (txt: string, col = "#FFFFFF", size = 64) =>
  canvasTex(1024, 160, (c) => {
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = `800 ${size}px Inter`;
    c.fillStyle = col;
    c.fillText(txt, 512, 80);
  });

// avión de papel (mándaselo)
const Plane: React.FC<{ pos: [number, number, number]; rot: [number, number, number]; s: number }> = ({ pos, rot, s }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v = new Float32Array([0, 0, 1, -0.7, 0, -0.6, 0, -0.08, -0.4, 0, 0, 1, 0, -0.08, -0.4, 0.7, 0, -0.6, 0, 0, 1, 0, -0.08, -0.4, 0, -0.3, -0.5]);
    g.setAttribute("position", new THREE.BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  if (s <= 0.01) return null;
  return (
    <mesh geometry={geo} position={pos} rotation={rot} scale={s}>
      <meshStandardMaterial color="#FFFFFF" side={THREE.DoubleSide} roughness={0.4} emissive={CYAN} emissiveIntensity={0.15} />
    </mesh>
  );
};

// =====================================================================================
// cámara: se mueve siempre
// =====================================================================================
type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d?: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [0.0, 0.3, 13.8], look: [0, 0.2, 0] },
  { at: 0.2, pos: [0.4, 0.4, 12.2], look: [0, 0.2, 0], d: 2.2 },
  { at: T.esto - 0.1, pos: [-0.4, 0.4, 11.1], look: [0, 0.3, 0], d: 0.8 },
  { at: T.clave, pos: [0.3, 0.3, 11.4], look: [0, 0.4, 0], d: 0.8 },
  { at: T.busca, pos: [0.5, 0.2, 11.7], look: [0, 0.4, 0], d: 0.9 },
  { at: T.para, pos: [0.9, 0.2, 12.9], look: [0, 0.6, 0], d: 1.2 },
  { at: T.todos, pos: [-0.8, 0.4, 12.3], look: [0, 0.6, 0], d: 1.2 },
  { at: T.arregla, pos: [0.2, 0.4, 12.0], look: [0, 0.3, 0], d: 1.2 },
  { at: T.escribes, pos: [0.0, 0.3, 11.6], look: [0, 0.3, 0], d: 0.7 },
  { at: T.lee, pos: [-0.4, 0.3, 12.0], look: [0, 0.3, 0], d: 1.2 },
  { at: T.codigo, pos: [0.0, 0.5, 11.9], look: [0, 0.4, 0], d: 0.8 },
  { at: T.pizarra, pos: [0.3, 0.3, 11.1], look: [0, 0.3, 0], d: 0.8 },
  { at: T.guarda, pos: [-0.6, 0.5, 11.2], look: [0, 0.3, 0], d: 1.4 },
  { at: T.claude2, pos: [0.5, 0.2, 10.6], look: [0, 0.3, 0], d: 1.4 },
  { at: T.q71, pos: [0.0, 0.3, 10.5], look: [0, 0.3, 0], d: 0.6 },
  { at: T.prueba, pos: [0.9, 0.6, 12.0], look: [0, 0.5, 0], d: 0.9 },
  { at: T.pocos, pos: [-0.9, 0.5, 11.4], look: [0, 0.4, 0], d: 1.2 },
  { at: T.instala, pos: [0.0, 0.3, 11.6], look: [0, 0.3, 0], d: 0.7 },
  { at: T.elUna, pos: [0.3, 0.2, 11.0], look: [0, 0.3, 0], d: 1.0 },
  { at: T.manda, pos: [0.0, 0.4, 12.6], look: [0, 0.4, 0], d: 1.2 },
];
const CamRig: React.FC = () => {
  const { t } = useT();
  const { camera } = useThree();
  let p = SHOTS[0].pos;
  let l = SHOTS[0].look;
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const k = io(t, s.at, s.d ?? 1);
    if (k <= 0) break;
    p = p.map((v, j) => lerp(v, s.pos[j], k)) as [number, number, number];
    l = l.map((v, j) => lerp(v, s.look[j], k)) as [number, number, number];
  }
  // deriva continua (la cámara nunca está quieta)
  camera.position.set(p[0] + Math.sin(t * 0.7) * 0.12, p[1] + Math.sin(t * 0.9) * 0.06, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  return null;
};

// =====================================================================================
// mundo
// =====================================================================================
const Bokeh: React.FC<{ t: number }> = ({ t }) => {
  const glow = useMemo(glowTex, []);
  return (
    <>
      {[...Array(22)].map((_, i) => {
        const x = (rnd(i) - 0.5) * 16;
        const y = (rnd(i + 50) - 0.5) * 14 + Math.sin(t * 0.3 + i) * 0.3;
        const z = -6 - rnd(i + 90) * 6;
        const s = 0.8 + rnd(i + 20) * 2.2;
        return <Sprite key={i} map={glow} pos={[x + Math.sin(t * 0.2 + i) * 0.4, y, z]} scale={[s, s]} o={0.28 + 0.12 * Math.sin(t * 0.8 + i)} add color={PAL[i % PAL.length]} />;
      })}
    </>
  );
};

const World: React.FC = () => {
  const { t } = useT();
  const glow = useMemo(glowTex, []);
  const texDocs = useMemo(() => [0, 1, 2, 3].map((k) => docTex(k as Kind)), []);
  const texGrey = useMemo(() => docTex(2, true), []);
  const texQ = useMemo(
    () =>
      canvasTex(640, 300, (c) => {
        c.fillStyle = "#FFFFFF";
        rr(c, 0, 0, 640, 240, 60);
        c.fill();
        c.beginPath();
        c.moveTo(120, 236);
        c.lineTo(110, 300);
        c.lineTo(190, 236);
        c.fill();
        c.fillStyle = "#14121F";
        c.textBaseline = "middle";
        c.font = "800 64px Inter";
        c.fillText("Tu pregunta", 60, 120);
        c.fillStyle = PINK;
        c.font = "900 90px Inter";
        c.fillText("?", 540, 118);
      }),
    [],
  );
  const texStamp = useMemo(
    () =>
      canvasTex(900, 200, (c) => {
        c.strokeStyle = RED;
        c.lineWidth = 14;
        rr(c, 10, 10, 880, 180, 30);
        c.stroke();
        c.fillStyle = RED;
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.font = "900 78px Inter";
        c.fillText("LÍMITE ALCANZADO", 450, 104);
      }),
    [],
  );
  const texClaude = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        // destello de Claude: estrella de 8 brazos
        c.translate(128, 128);
        c.fillStyle = CLAUDE;
        for (let i = 0; i < 8; i++) {
          c.rotate(Math.PI / 4);
          c.beginPath();
          c.ellipse(0, -62, 16, 62, 0, 0, Math.PI * 2);
          c.fill();
        }
      }),
    [],
  );
  const texCx = useMemo(() => smallTex("archivos abiertos", "#FFFFFF", 70), []);
  const tex71 = useMemo(() => bigTex("70×", "menos tokens", LIME), []);
  const texQ71 = useMemo(() => bigTex("70×", "¿siempre?", AMBER), []);
  const texBars = useMemo(
    () => [smallTex("52 archivos", "#FFFFFF", 80), smallTex("6 archivos", "#FFFFFF", 80), smallTex("71,5×", LIME, 130), smallTex("≈1×", RED, 130), smallTex("Prueba del creador", "rgba(255,255,255,0.75)", 64)],
    [],
  );
  const texX = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        c.strokeStyle = RED;
        c.lineWidth = 34;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(50, 50);
        c.lineTo(206, 206);
        c.moveTo(206, 50);
        c.lineTo(50, 206);
        c.stroke();
      }),
    [],
  );

  // ---------- grafo: estado por escena ----------
  const spin = t * 0.35;
  const hookO = win(t, T.esto - 0.1, T.clave + 0.1, 0.3, 0.35);
  const fixBuild = io(t, T.arregla, 1.4);
  const fixO = win(t, T.arregla - 0.05, T.escribes + 0.4, 0.3, 0.4);
  const termDim = win(t, T.escribes, T.codigo, 0.4, 0.4);
  const stillO = win(t, T.pizarra - 0.2, T.prueba + 0.2, 0.4, 0.4);
  const endO = out(t, T.manda - 0.1, 0.6);
  let gO = 0;
  let gScale = 1;
  let gBuild = 1;
  let gPos: [number, number, number] = [0, 0.3, 0];
  if (t < T.clave + 0.3) {
    gO = hookO;
    gScale = (0.92 + 0.08 * out(t, T.esto, 2)) * (1 - 0.6 * io(t, T.clave - 0.2, 0.35));
    gBuild = io(t, T.esto - 0.1, 1.0);
  } else if (t < T.codigo) {
    gO = Math.max(fixO, termDim > 0 ? 0.35 * termDim : 0);
    gBuild = fixBuild;
    gScale = 1 - 0.25 * termDim;
    gPos = [0, 0.3 + 0.3 * termDim, -2.2 * termDim];
  } else if (t < T.manda - 0.2) {
    gO = stillO * (1 - 0.6 * win(t, T.q71, T.prueba, 0.2, 0.3));
    gBuild = 1;
    gScale = 1.0 + 0.1 * io(t, T.guarda, 1.5) - 0.25 * io(t, T.claude2, 0.8) - 0.3 * io(t, T.q71 - 0.1, 0.4);
    gPos = [0, 0.25, -1.5 * io(t, T.q71 - 0.1, 0.4)];
  } else {
    gO = endO;
    gBuild = io(t, T.manda - 0.2, 1.2);
    gScale = 0.95;
  }
  const pathK = clamp01((t - T.claude2 - 0.3) / (T.noA - T.claude2 - 0.3)) * (PATH.length - 1);
  const target = t > T.claude2 && t < T.q71 ? Math.floor(pathK) : -1;
  const dim = t > T.claude2 && t < T.q71 ? io(t, T.claude2, 0.5) : 0;
  const pulse = win(t, T.guarda, T.claude2, 0.3, 0.3);

  // destello de Claude recorriendo el camino
  let claudePos: THREE.Vector3 | null = null;
  if (t > T.claude2 && t < T.q71) {
    const i = Math.min(PATH.length - 2, Math.floor(pathK));
    const f = Easing.inOut(Easing.cubic)(clamp01(pathK - i));
    const a = nodeWorld(PATH[i], spin, gScale, gPos, t);
    const b = nodeWorld(PATH[i + 1], spin, gScale, gPos, t);
    claudePos = t < T.claude2 + 0.3 ? new THREE.Vector3(2.6, 1.8, 1).lerp(a, io(t, T.claude2, 0.3)) : a.lerp(b, f);
  }

  // ---------- documentos que vuelan (escena del límite) ----------
  const rainO = win(t, T.para - 0.1, T.arregla + 1.3, 0.2, 0.5);
  const morph = io(t, T.arregla, 1.2); // los documentos se vuelven nodos
  const docsRain = [...Array(28)].map((_, i) => {
    const t0 = T.para + 0.1 + i * ((T.limite - T.para) / 30);
    const k = clamp01((t - t0) / 0.9);
    const lane = (rnd(i) - 0.5) * 3.6;
    const from = new THREE.Vector3(lane, -2.6, 1 + rnd(i + 4));
    const to = new THREE.Vector3((rnd(i + 9) - 0.5) * 1.4, 1.75 + (rnd(i + 2) - 0.5) * 0.3, 0.4);
    const p = from.clone().lerp(to, Easing.inOut(Easing.cubic)(k));
    p.y += Math.sin(k * Math.PI) * 0.8;
    // fase 2: vuelan a un nodo del grafo y se encogen
    const node = nodeWorld((i * 5) % N, spin, 1, [0, 0.3, 0], t);
    const q = p.clone().lerp(node, morph);
    return { q, k, rot: [Math.sin(t * 2 + i) * 0.3, (rnd(i) - 0.5) * 0.8 + t * 0.6 * (1 - k), (rnd(i + 1) - 0.5) * 0.6] as [number, number, number], s: (0.55 + rnd(i + 3) * 0.25) * (1 - morph * 0.95), kind: (i % 4) as Kind, vis: t > t0 ? 1 : 0 };
  });
  const opened = Math.round(48 * clamp01((t - T.para - 0.1) / (T.limite + 0.3 - T.para)));
  const counterO = win(t, T.para + 0.2, T.arregla, 0.25, 0.3);

  // ---------- barra de límite ----------
  const barA = 1 - io(t, T.esto - 0.1, 0.35);
  const barB = win(t, T.todos - 0.2, T.arregla, 0.3, 0.3);
  const pctA = lerp(55, 100, io(t, 0.1, T.tokens0 + 0.6));
  const pctB = lerp(64, 100, io(t, T.todos, 1.0));
  const stampO = win(t, T.tokens0 + 0.7, T.esto + 0.1, 0.15, 0.3);
  const planO = 0;
  const qO = win(t, T.clave, T.arregla, 0.3, 0.3);

  // ---------- terminal 1 (/graphify .) ----------
  const term1 = useTerminal(
    [
      { txt: "~/mi-proyecto  claude", col: "rgba(255,255,255,0.5)", at: T.escribes - 0.3, cps: 60 },
      { txt: "> /graphify .", at: T.barra, cps: 22, hl: [2, 11, PINK] },
      { txt: "leyendo código, notas, PDFs, fotos…", col: CYAN, at: T.lee - 0.2, cps: 60 },
      { txt: progressLine(t, T.lee, T.codigo - 0.1), col: LIME, at: T.lee + 0.1, cps: 200 },
    ],
    t,
    "Claude Code",
  );
  const t1O = win(t, T.escribes - 0.15, T.codigo + 0.1, 0.3, 0.35);
  const t1S = lerp(0.8, 1, back(t, T.escribes - 0.15, 0.45));

  // ---------- tipos de archivo ----------
  const kinds = [T.codigo, T.notas, T.docs, T.fotos].map((a, i) => {
    const appear = back(t, a - 0.05, 0.45);
    const gather = io(t, T.pizarra + 0.15, 0.7);
    const x = (i - 1.5) * 1.15;
    const p = new THREE.Vector3(x, 0.35 + (i % 2) * 0.18, 1.2).lerp(new THREE.Vector3(0, 0.3, 0), gather);
    return { p, s: appear * (1 - gather), rot: [0, Math.sin(t * 1.4 + i) * 0.25, Math.sin(t + i) * 0.06] as [number, number, number], o: appear > 0 ? 1 : 0 };
  });

  // ---------- pila de archivos tachada ("no a tus archivos") ----------
  const pileO = win(t, T.mapa2 - 0.2, T.q71, 0.3, 0.25);
  const xO = out(t, T.noA, 0.25) * pileO;

  // ---------- 71× ----------
  const big1 = win(t, T.g71 - 0.05, T.clave - 0.1, 0.25, 0.25);
  const big2 = win(t, T.q71 - 0.05, T.prueba, 0.25, 0.25);

  // ---------- barras de la prueba ----------
  const barsO = win(t, T.prueba - 0.1, T.instala, 0.35, 0.35);
  const hBig = 2.5 * io(t, T.prueba + 0.4, T.grande + 0.4 - T.prueba);
  const hSmall = 0.08 + 0.06 * io(t, T.pocos, 0.5);

  // ---------- terminal 2 (instalación) ----------
  const term2 = useTerminal(
    [
      { txt: "$ uv tool install graphifyy", at: T.instala - 0.1, cps: 30, hl: [25, 27, LIME] },
      { txt: "✓ graphifyy  · el oficial", col: LIME, at: T.ies + 0.25, cps: 60 },
      { txt: "✗ graphify   · no es el oficial", col: RED, at: T.elUna, cps: 40, strike: false },
    ],
    t,
    "terminal",
  );
  const t2O = win(t, T.instala - 0.2, T.manda + 0.1, 0.3, 0.35);
  const t2S = lerp(0.8, 1, back(t, T.instala - 0.2, 0.45));

  // ---------- avión de papel ----------
  const fly = clamp01((t - T.manda - 0.1) / 1.6);
  const planePos: [number, number, number] = [lerp(-0.2, 3.6, Easing.in(Easing.quad)(fly)), lerp(-1.6, 2.6, fly), lerp(2.5, -1, fly)];

  return (
    <>
      <CamRig />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <pointLight position={[-4, 1, 3]} intensity={18} color={PINK} />
      <pointLight position={[4, -1, 3]} intensity={18} color={CYAN} />
      <Bokeh t={t} />

      <Graph t={t} build={gBuild} o={gO} scale={gScale} pos={gPos} spin={spin} pulse={pulse} dimOthers={dim} target={target} />
      {/* logo de Claude Code (gancho) */}
      <Sprite map={texClaude} pos={[-1.9, 2.0 + Math.sin(t * 2) * 0.05, 1.2]} scale={[0.7, 0.7]} o={win(t, T.claude1 - 0.1, T.clave - 0.1, 0.2, 0.25)} rot={t * 0.6} />
      <Sprite map={tex71} pos={[0, 0.3, 2.2]} scale={[4.2 * (0.85 + 0.15 * back(t, T.g71, 0.4)), 2.1 * (0.85 + 0.15 * back(t, T.g71, 0.4))]} o={big1} />
      <Sprite map={texQ71} pos={[0, 0.3, 1.4]} scale={[4.6 * (0.85 + 0.15 * back(t, T.q71, 0.4)), 2.3 * (0.85 + 0.15 * back(t, T.q71, 0.4))]} o={big2} />

      {/* límite */}
      <UsageBar pct={pctA} pos={[0, 1.1 - 0.5 * planO, 0.5]} s={1.05 - 0.2 * planO} o={barA} shake={t > T.tokens0 + 0.6 && t < T.tokens0 + 1.1 ? 1 : 0} />
      <Sprite map={texStamp} pos={[0, 0.15 - 0.6 * planO, 1.2]} scale={[2.6 * (1.3 - 0.3 * back(t, T.tokens0 + 0.7, 0.3)), 0.58 * (1.3 - 0.3 * back(t, T.tokens0 + 0.7, 0.3))]} o={stampO * (1 - planO * 0.6)} rot={-0.08} />
      <Panel tex={texQ} w={2.3} h={1.08} pos={[0, 1.45, 0.2]} rot={[0, 0, 0]} s={back(t, T.clave, 0.4)} o={qO} frame="#FFFFFF" depth={0.05} />
      <UsageBar pct={pctB} pos={[0, -1.15, 1.0]} s={0.8} o={barB} shake={t > T.todos + 0.9 && t < T.todos + 1.3 ? 1 : 0} />
      {docsRain.map((d, i) => (d.vis ? <Doc key={i} tex={texDocs[d.kind]} pos={[d.q.x, d.q.y, d.q.z]} rot={d.rot} s={d.s} o={rainO} /> : null))}
      {counterO > 0.01 ? (
        <>
          <Sprite map={texCx} pos={[0, -0.35, 1.6]} scale={[2.2, 0.34]} o={counterO * (1 - barB)} />
        </>
      ) : null}

      {/* /graphify . */}
      <Panel tex={term1} w={3.6} h={1.8} pos={[0, 0.0, 1.3]} rot={[0, Math.sin(t * 0.5) * 0.06, 0]} s={t1S} o={t1O} />

      {/* código, notas, documentos, pizarra */}
      {kinds.map((k, i) => (k.s > 0.01 ? <Doc key={i} tex={texDocs[i]} pos={[k.p.x, k.p.y, k.p.z]} rot={k.rot} s={k.s * 1.25} o={1} /> : null))}

      {/* Claude recorriendo el mapa */}
      {claudePos ? (
        <>
          <Sprite map={glow} pos={[claudePos.x, claudePos.y, claudePos.z]} scale={[1.6, 1.6]} o={0.9} add color={CLAUDE} />
          <Sprite map={texClaude} pos={[claudePos.x, claudePos.y, claudePos.z + 0.05]} scale={[0.55, 0.55]} o={1} rot={t * 2} />
        </>
      ) : null}
      {/* pila de archivos tachada */}
      {[0, 1, 2, 3].map((i) =>
        pileO > 0.01 ? <Doc key={i} tex={texGrey} pos={[-1.25 + i * 0.05, -1.45 + i * 0.09, 1.6 + i * 0.02]} rot={[0, 0.35, (i - 1.5) * 0.12]} s={0.85 * out(t, T.mapa2 - 0.2, 0.3)} o={pileO} /> : null,
      )}
      <Sprite map={texX} pos={[-1.2, -1.25, 2.1]} scale={[1.1 * (1.4 - 0.4 * back(t, T.noA, 0.3)), 1.1 * (1.4 - 0.4 * back(t, T.noA, 0.3))]} o={xO} />

      {/* barras: 52 archivos vs 6 archivos */}
      {barsO > 0.01 ? (
        <group position={[0, -1.35, 0.6]} rotation={[0, Math.sin(t * 0.6) * 0.15, 0]}>
          <mesh position={[-0.95, hBig / 2, 0]}>
            <boxGeometry args={[1.1, Math.max(0.01, hBig), 0.6]} />
            <meshStandardMaterial color={LIME} emissive={LIME} emissiveIntensity={0.45} roughness={0.3} transparent opacity={barsO} />
          </mesh>
          <mesh position={[0.95, hSmall / 2, 0]}>
            <boxGeometry args={[1.1, hSmall, 0.6]} />
            <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.45} roughness={0.3} transparent opacity={barsO * clamp01((t - T.pocos + 0.3) * 4)} />
          </mesh>
          <Sprite map={texBars[0]} pos={[-0.95, -0.35, 0.4]} scale={[2.6, 0.41]} o={barsO} />
          <Sprite map={texBars[1]} pos={[0.95, -0.35, 0.4]} scale={[2.6, 0.41]} o={barsO * clamp01((t - T.pocos + 0.3) * 4)} />
          <Sprite map={texBars[2]} pos={[-0.95, hBig + 0.4, 0.3]} scale={[2.4, 0.38]} o={barsO * clamp01((t - T.grande) * 4)} />
          <Sprite map={texBars[3]} pos={[0.95, hSmall + 0.4, 0.3]} scale={[2.4, 0.38]} o={barsO * clamp01((t - T.nada + 0.2) * 4)} />
        </group>
      ) : null}

      {/* instalación */}
      <Panel tex={term2} w={3.6} h={1.8} pos={[0, 0.0, 1.3]} rot={[0, Math.sin(t * 0.5) * 0.06, 0]} s={t2S} o={t2O} />

      {/* mándaselo */}
      {fly > 0 && fly < 1 ? <Plane pos={planePos} rot={[-0.5, 0.9 + fly * 0.3, -0.3]} s={0.9} /> : null}
    </>
  );
};

// contador de archivos abiertos (overlay HTML para que se lea perfecto)
const FileCounter: React.FC = () => {
  const { t } = useT();
  const o = win(t, T.para + 0.2, T.todos - 0.1, 0.25, 0.25);
  if (o <= 0.01) return null;
  const n = Math.round(48 * clamp01((t - T.para - 0.1) / (T.todos - T.para)));
  return (
    <Abs style={{ top: 1060, left: 0, width: 1080, textAlign: "center", opacity: o, fontFamily: SANS, fontWeight: 900, fontSize: 120, color: AMBER, textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
      {n}
    </Abs>
  );
};

// =====================================================================================
// mascota, subtítulos, fondo
// =====================================================================================
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.esto, g: "point" },
  { at: T.g71, g: "cheer" },
  { at: T.clave, g: "explain" },
  { at: T.para, g: "explain" },
  { at: T.todos, g: "shrug" },
  { at: T.arregla, g: "cheer" },
  { at: T.escribes, g: "point" },
  { at: T.codigo, g: "explain" },
  { at: T.guarda, g: "point" },
  { at: T.q71, g: "shrug" },
  { at: T.prueba, g: "explain" },
  { at: T.grande, g: "cheer" },
  { at: T.pocos, g: "shrug" },
  { at: T.instala, g: "point" },
  { at: T.manda, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => {
  const w = WORDS.find((x) => t >= x.start && t < x.end);
  return w ? 0.35 + 0.35 * Math.abs(Math.sin(t * 17)) : 0;
};
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t, frame } = useT();
  const s = 0.6;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : back(t, MASCOT_IN, 0.5);
  const hops = [T.arregla, T.grande, T.manda];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  }, [frame]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = 1985 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const chunks = (() => {
  const outc: Wd[][] = [];
  let cur: Wd[] = [];
  WORDS.forEach((w, i) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 22 || cur[0].line !== w.line)) {
      outc.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w) && i < WORDS.length - 1) {
      outc.push(cur);
      cur = [];
    }
  });
  if (cur.length) outc.push(cur);
  return outc;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <span style={{ position: "absolute", [x]: -7, [y]: -7, width: 12, height: 12, background: "#fff", border: `2.5px solid ${col}` } as React.CSSProperties} />
);
const keyOf = (w: string) => KEY[w.replace(/[,.:;?!]+$/, "")] ?? KEY[norm(w)];
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 10, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = keyOf(w.w);
        const txt = w.w.replace(/[,:;"«»]+/g, "").replace(/\.+$/, "");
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
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}33` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.85)",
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

const Backdrop: React.FC = () => {
  const { t } = useT();
  const a = Math.sin(t * 0.25) * 60;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 45% at ${30 + a / 6}% 32%, rgba(157,123,255,0.45) 0%, rgba(0,0,0,0) 70%),
          radial-gradient(ellipse 70% 40% at ${75 - a / 8}% 62%, rgba(255,79,163,0.30) 0%, rgba(0,0,0,0) 70%),
          radial-gradient(ellipse 60% 35% at 40% 78%, rgba(34,211,238,0.22) 0%, rgba(0,0,0,0) 70%),
          linear-gradient(180deg, #120B2E 0%, #1A1044 45%, #0B1636 100%)`,
      }}
    />
  );
};
const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(5,2,18,0.6) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

export const GraphifyReel: React.FC<{ mix?: boolean }> = ({ mix = true }) => {
  const { t } = useT();
  const fonts = useFonts();
  const fade = clamp01((t - (DURATION - 0.45)) / 0.45);
  return (
    <AbsoluteFill style={{ background: "#120B2E", overflow: "hidden" }}>
      <Backdrop />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 13], fov: 40 }} style={{ position: "absolute", left: 0, top: -110 }}>
          <World />
        </ThreeCanvas>
      ) : null}
      <FileCounter />
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,4,24,0.75) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(8,4,24,0.6) 100%)", pointerEvents: "none" }} />
      <Presenter />
      <Captions />
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} /> : null}
      {mix ? <Audio src={staticFile("mix/graphify.wav")} /> : <Audio src={staticFile("voice/graphify.wav")} />}
    </AbsoluteFill>
  );
};

// ---------- portada 1080x1920 (sin cara): el mapa de nodos + título corto ----------
const ThumbWorld: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0.3, 0.2, 9.5);
  camera.lookAt(0, 0, 0);
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <pointLight position={[-4, 1, 3]} intensity={18} color={PINK} />
      <pointLight position={[4, -1, 3]} intensity={18} color={CYAN} />
      <Bokeh t={3} />
      <Graph t={3} build={1} o={1} scale={1.15} pos={[0, 0, 0]} spin={1.1} />
    </>
  );
};
export const GraphifyThumb: React.FC = () => {
  const fonts = useFonts();
  const box = (w: string, col: string) => (
    <span style={{ position: "relative", padding: "0 18px", background: `${col}33`, outline: `5px solid ${col}` }}>
      {w}
      <Corner x="left" y="top" col={col} />
      <Corner x="right" y="top" col={col} />
      <Corner x="left" y="bottom" col={col} />
      <Corner x="right" y="bottom" col={col} />
    </span>
  );
  return (
    <AbsoluteFill style={{ background: "#120B2E", overflow: "hidden" }}>
      <Backdrop />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 9.5], fov: 40 }} style={{ position: "absolute", left: 0, top: 480 }}>
          <ThumbWorld />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,11,46,0.95) 0%, rgba(18,11,46,0.75) 34%, rgba(18,11,46,0) 52%)" }} />
      <Abs style={{ top: 300, left: 60, width: 960, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 112, lineHeight: 1.12, color: "#fff", letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>
        CLAUDE CODE
        <br />
        GASTA {box("70×", LIME)}
        <br />
        MENOS TOKENS
      </Abs>
    </AbsoluteFill>
  );
};
