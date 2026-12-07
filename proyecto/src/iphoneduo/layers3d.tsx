// Piezas 3D (three.js dentro de Remotion con @remotion/three) para el vídeo del iPhone plegable.
// Imitan los renders de la referencia: capas finísimas azul acero que se doblan en U, se bloquean en rojo
// o se deslizan en azul, pila de capas que se separa, panel que se dobla y móvil plegable.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// ---------- cámara ----------
export const Cam: React.FC<{ pos: [number, number, number]; look?: [number, number, number]; fov?: number }> = ({ pos, look = [0, 0, 0], fov = 32 }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.position.set(...pos);
  c.lookAt(...look);
  c.updateProjectionMatrix();
  return null;
};

// Lienzo 3D a pantalla completa con la iluminación del original: llave fría arriba-izquierda, contraluz y brillo
export const Stage: React.FC<{ children: React.ReactNode; glare?: [number, number, number]; glareI?: number }> = ({ children, glare = [-1.6, 2.2, 2.4], glareI = 26 }) => (
  <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
    <ambientLight intensity={0.35} color="#9fb3d6" />
    <hemisphereLight args={["#c8d6f0", "#05070b", 0.55]} />
    <directionalLight position={[-3, 5, 4]} intensity={2.1} color="#e8f0ff" />
    <directionalLight position={[3, -1, -4]} intensity={1.3} color="#6f8cc4" />
    <pointLight position={glare} intensity={glareI} distance={7} decay={1.6} color="#ffffff" />
    {children}
  </ThreeCanvas>
);

// ---------- capas dobladas ----------
// Línea media de un pliegue en U: arco de ángulo `theta` y radio R en el fondo, brazos rectos a los lados.
// s = longitud de arco desde el fondo (negativa a la izquierda). Devuelve punto, tangente y normal hacia fuera.
const center = (s: number, theta: number, R: number) => {
  const sg = s < 0 ? -1 : 1;
  const a = Math.abs(s);
  const half = (R * theta) / 2;
  let px: number, py: number, tx: number, ty: number, phi: number;
  if (a <= half || theta < 1e-4) {
    phi = theta < 1e-4 ? 0 : a / R;
    if (theta < 1e-4) {
      px = a;
      py = 0;
    } else {
      px = R * Math.sin(phi);
      py = R * (1 - Math.cos(phi));
    }
    tx = Math.cos(phi);
    ty = Math.sin(phi);
  } else {
    phi = theta / 2;
    tx = Math.cos(phi);
    ty = Math.sin(phi);
    px = R * Math.sin(phi) + (a - half) * tx;
    py = R * (1 - Math.cos(phi)) + (a - half) * ty;
  }
  // normal hacia fuera (lejos del centro de curvatura)
  const nx = ty;
  const ny = -tx;
  return { x: sg * px, y: py, tx: sg * tx, ty, nx: sg * nx, ny };
};

// Posición de un punto material `u` de la capa con desplazamiento `d` desde la línea media.
// slide = 0: capas bloqueadas (el punto queda en la misma radial que la línea media: las de fuera se estiran).
// slide = 1: cada capa conserva su propia longitud (las de fuera recorren más y sus extremos quedan escalonados).
const layerPoint = (u: number, d: number, theta: number, R: number, slide: number) => {
  const half = (R * theta) / 2;
  const Rl = R + d;
  const a = Math.abs(u);
  // longitud propia de la capa → parámetro s de la línea media
  let sSlide: number;
  if (theta < 1e-4) sSlide = a;
  else {
    const halfL = Rl * (theta / 2);
    sSlide = a <= halfL ? (a / Rl) * R : half + (a - halfL);
  }
  const s = (1 - slide) * a + slide * sSlide;
  const c = center(u < 0 ? -s : s, theta, R);
  return { x: c.x + c.nx * d, y: c.y + c.ny * d, nx: c.nx, ny: c.ny, tx: c.tx, ty: c.ty };
};

type FoldProps = {
  n?: number; // número de capas
  gap?: number; // separación entre capas
  thick?: number; // grosor de cada capa
  half?: number; // media longitud de cada capa
  depth?: number; // fondo (eje z)
  R?: number;
  theta: number; // 0 = plano, PI = U cerrada
  slide?: number;
  red?: number; // 0..1 capas en rojo (bloqueadas / tensión)
  blue?: number; // 0..1 marcas azules de deslizamiento
  ticks?: number[]; // marcas transversales en coordenada material
  paper?: boolean; // hojas blancas (taco de folios)
  highlightTop?: number; // brillo de la capa interior (cristal)
  crack?: number; // 0..1 grieta en el pliegue
};

const STEEL = new THREE.Color("#4a5a74");
const STEEL_HI = new THREE.Color("#93a6c6");
const RED = new THREE.Color("#e2563f");
const PAPER = new THREE.Color("#dfe6f2");

const ribbonGeom = (pts: { x: number; y: number; nx: number; ny: number }[], thick: number, depth: number) => {
  // caja curvada: 4 caras largas + 2 tapas
  const z0 = -depth / 2;
  const z1 = depth / 2;
  const pos: number[] = [];
  const idx: number[] = [];
  const ring = (p: (typeof pts)[0]) => {
    const ix = p.x - (p.nx * thick) / 2;
    const iy = p.y - (p.ny * thick) / 2;
    const ox = p.x + (p.nx * thick) / 2;
    const oy = p.y + (p.ny * thick) / 2;
    return [
      [ix, iy, z1],
      [ox, oy, z1],
      [ox, oy, z0],
      [ix, iy, z0],
    ];
  };
  // vértices duplicados por cara para normales nítidas
  const faces: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ];
  faces.forEach(([a, b]) => {
    const base = pos.length / 3;
    pts.forEach((p) => {
      const r = ring(p);
      pos.push(...r[a], ...r[b]);
    });
    for (let i = 0; i < pts.length - 1; i++) {
      const k = base + i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  });
  [0, pts.length - 1].forEach((j, e) => {
    const base = pos.length / 3;
    ring(pts[j]).forEach((v) => pos.push(...v));
    if (e === 0) idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    else idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const Fold: React.FC<FoldProps> = ({
  n = 10,
  gap = 0.1,
  thick = 0.055,
  half = 2.6,
  depth = 1.1,
  R = 0.75,
  theta,
  slide = 0,
  red = 0,
  blue = 0,
  ticks = [],
  paper = false,
  highlightTop = 0,
  crack = 0,
}) => {
  const SEG = 90;
  const layers = useMemo(() => {
    return Array.from({ length: n }).map((_, i) => {
      const d = (i - (n - 1) / 2) * gap; // i=0 capa interior
      const pts = Array.from({ length: SEG + 1 }).map((__, k) => layerPoint(-half + (2 * half * k) / SEG, d, theta, R, slide));
      const geo = ribbonGeom(pts, thick, depth);
      const tickGeos = ticks.map((u) => {
        const p = layerPoint(u, d, theta, R, slide);
        const w = 0.018;
        const t2 = [p.x - p.tx * w, p.y - p.ty * w, p.x + p.tx * w, p.y + p.ty * w];
        const z = depth / 2 + 0.004;
        const g = new THREE.BufferGeometry();
        const ix = (x: number, y: number, s: number) => [x - (p.nx * thick * 0.75) * s, y - (p.ny * thick * 0.75) * s];
        const a = ix(t2[0], t2[1], 1);
        const b = ix(t2[0], t2[1], -1);
        const c = ix(t2[2], t2[3], -1);
        const e = ix(t2[2], t2[3], 1);
        g.setAttribute("position", new THREE.Float32BufferAttribute([...a, z, ...b, z, ...c, z, ...e, z], 3));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        return g;
      });
      return { d, geo, tickGeos, i };
    });
  }, [n, gap, thick, half, depth, R, theta, slide, ticks.join(","), SEG]);

  return (
    <group>
      {layers.map(({ geo, tickGeos, i }) => {
        const k = i / Math.max(1, n - 1);
        // bandas alternas claras/oscuras como en los renders de la referencia
        const base = paper ? PAPER.clone() : STEEL.clone().lerp(STEEL_HI, i % 2 ? 0.05 : 0.55 + 0.4 * (1 - k)).multiplyScalar(i % 2 ? 0.6 : 1);
        // capas rojas alternas, como en la referencia
        const isRed = i % 2 === 1 || paper ? red : red * 0.25;
        const col = base.clone().lerp(RED, isRed);
        const top = i === 0 ? highlightTop : 0;
        return (
          <group key={i}>
            <mesh geometry={geo}>
              <meshStandardMaterial
                color={col}
                metalness={paper ? 0.0 : 0.35}
                roughness={paper ? 0.75 : 0.32}
                emissive={new THREE.Color(isRed > 0.3 ? "#7a1a10" : top > 0 ? "#c9dcff" : "#000000")}
                emissiveIntensity={isRed > 0.3 ? isRed * 0.6 : top * 0.45}
              />
            </mesh>
            {tickGeos.map((tg, j) => (
              <mesh key={j} geometry={tg}>
                <meshBasicMaterial color={new THREE.Color("#ffffff").lerp(new THREE.Color("#6fa8ff"), blue)} transparent opacity={0.92} />
              </mesh>
            ))}
          </group>
        );
      })}
      {crack > 0 ? <Crack amount={crack} y={-((n - 1) / 2) * gap - thick} depth={depth} /> : null}
    </group>
  );
};

// Grieta en zigzag en el fondo del pliegue
const Crack: React.FC<{ amount: number; y: number; depth: number }> = ({ amount, y, depth }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const z = -depth / 2 + (depth * i) / N;
      pts.push(new THREE.Vector3((i % 2 ? 1 : -1) * 0.05, y - 0.005, z));
    }
    return new THREE.BufferGeometry().setFromPoints(pts.slice(0, Math.max(2, Math.round(pts.length * amount))));
  }, [amount, y, depth]);
  return (
    // @ts-ignore: <line> de three, no el SVG
    <line geometry={geo}>
      <lineBasicMaterial color="#ff6a4d" />
    </line>
  );
};

// ---------- pila de capas (despiece) ----------
export const Stack: React.FC<{ n?: number; spread: number; w?: number; dpt?: number; glassAt?: number; glass?: number }> = ({ n = 10, spread, w = 2.4, dpt = 1.7, glassAt = 0, glass = 0 }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const y = (i - (n - 1) / 2) * (0.06 + spread * 0.32);
      const k = i / (n - 1);
      const isGlass = i === n - 1 - glassAt;
      return (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[w, 0.05, dpt]} />
          <meshStandardMaterial
            color={STEEL.clone().lerp(STEEL_HI, 0.2 + 0.6 * k)}
            metalness={0.35}
            roughness={0.3}
            emissive={new THREE.Color("#9fc3ff")}
            emissiveIntensity={isGlass ? glass * 0.5 : 0}
          />
        </mesh>
      );
    })}
  </group>
);

// ---------- panel que se dobla por la mitad (10.000 pliegues) ----------
export const FoldPanel: React.FC<{ angle: number; crease: number; w?: number; h?: number }> = ({ angle, crease, w = 1.6, h = 3.2 }) => {
  const mat = (
    <meshStandardMaterial color="#3a4c6c" metalness={0.4} roughness={0.35} />
  );
  return (
    <group>
      {/* mitad izquierda fija, mitad derecha gira sobre la bisagra (eje z) */}
      <mesh position={[-w / 2, 0, 0]}>
        <boxGeometry args={[w, 0.06, h]} />
        {mat}
      </mesh>
      <group rotation={[0, 0, angle]}>
        <mesh position={[w / 2, 0, 0]}>
          <boxGeometry args={[w, 0.06, h]} />
          {mat}
        </mesh>
      </group>
      {/* bordes de capas */}
      {[0.035, 0.045].map((y, i) => (
        <mesh key={i} position={[-w / 2, -y, 0]}>
          <boxGeometry args={[w, 0.008, h]} />
          <meshStandardMaterial color="#8aa0c4" metalness={0.5} roughness={0.25} />
        </mesh>
      ))}
      {/* línea del pliegue */}
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[0.035, 0.01, h * 0.98]} />
        <meshBasicMaterial color={new THREE.Color("#6d7c96").lerp(new THREE.Color("#ff5a3c"), crease)} />
      </mesh>
    </group>
  );
};

// ---------- móvil plegable (dos mitades con bisagra) ----------
export const FoldPhone: React.FC<{ open: number }> = ({ open }) => {
  // open: 0 = cerrado, 1 = abierto en plano
  const ang = Math.PI * (1 - open);
  const W = 1.25;
  const H = 2.7;
  const T = 0.05;
  const body = <meshStandardMaterial color="#5f6f8c" metalness={0.75} roughness={0.25} />;
  const screen = <meshStandardMaterial color="#0b1220" metalness={0.2} roughness={0.15} emissive="#13305a" emissiveIntensity={0.35} />;
  return (
    <group>
      <group position={[0, 0, 0]}>
        <mesh position={[-W / 2, 0, 0]}>
          <boxGeometry args={[W, T, H]} />
          {body}
        </mesh>
        <mesh position={[-W / 2 + 0.02, T / 2 + 0.002, 0]}>
          <boxGeometry args={[W - 0.08, 0.004, H - 0.08]} />
          {screen}
        </mesh>
      </group>
      <group rotation={[0, 0, ang]}>
        <mesh position={[W / 2, 0, 0]}>
          <boxGeometry args={[W, T, H]} />
          {body}
        </mesh>
        <mesh position={[W / 2 - 0.02, T / 2 + 0.002, 0]}>
          <boxGeometry args={[W - 0.08, 0.004, H - 0.08]} />
          {screen}
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[T * 0.7, T * 0.7, H, 16]} />
        {body}
      </mesh>
    </group>
  );
};

// ---------- lámina de adhesivo con celdas que se deslizan ----------
export const Adhesive: React.FC<{ shift: number; w?: number; dpt?: number }> = ({ shift, w = 5, dpt = 2 }) => {
  const cells = 9;
  return (
    <group>
      {[-0.32, 0.32].map((y, j) => (
        <mesh key={j} position={[0, y, 0]}>
          <boxGeometry args={[w, 0.4, dpt]} />
          <meshStandardMaterial color={j ? "#5d6d88" : "#3e4b62"} metalness={0.4} roughness={0.3} />
        </mesh>
      ))}
      <mesh>
        <boxGeometry args={[w, 0.22, dpt]} />
        <meshStandardMaterial color="#4f86d8" metalness={0.1} roughness={0.4} emissive="#2b5fb0" emissiveIntensity={0.4} transparent opacity={0.95} />
      </mesh>
      {Array.from({ length: cells }).map((_, i) => {
        const x = -w / 2 + (w * (i + 0.5)) / cells;
        return (
          <mesh key={i} position={[x, 0, dpt / 2 + 0.003]} rotation={[0, 0, shift * 0.5]}>
            <planeGeometry args={[0.018, 0.21]} />
            <meshBasicMaterial color="#cfe2ff" />
          </mesh>
        );
      })}
    </group>
  );
};
