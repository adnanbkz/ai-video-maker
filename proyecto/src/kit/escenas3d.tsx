// Piezas 3D reutilizables de los reels speedy/Gotham de la tanda 2 (2026-12-31): entradas y salidas, hojas de calendario,
// fichas con texto, pantalla de móvil. Se apoya en speedy3d.tsx.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useT } from "./motion";
import { V3, back, canvasTex, io, out, rnd } from "./speedy3d";

export const between = (t: number, a: number, b: number) => t > a - 0.35 && t < b + 0.12;
/** Escena que entra desde abajo y sale hacia arriba; fuera de su tramo no se dibuja. */
export const Sc: React.FC<{ a: number; b: number; y?: number; ry?: number; s?: number; children: React.ReactNode }> = ({ a, b, y = 0, ry = 0.12, s = 1, children }) => {
  const { t } = useT(); if (!between(t, a, b)) return null;
  const inn = a <= 0 ? 1 : out(t, a - 0.32, 0.5);
  return <group position={[0, y + (1 - inn) * -7 + io(t, b - 0.28, 0.4) * 8 + Math.sin(t * 1.5) * 0.04, 0]} rotation={[0, Math.sin(t * 0.8) * ry, 0]} scale={s}>{children}</group>;
};
export const txt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, z: number, col: string, w = 800, al: CanvasTextAlign = "center", fam = "Inter") => { c.fillStyle = col; c.font = `${w} ${z}px ${fam}`; c.textAlign = al; c.textBaseline = "alphabetic"; c.fillText(s, x, y); };

export const Sheet: React.FC<{ n: string; at: number; p?: V3; r?: number; s?: number; top?: string; col?: string }> = ({ n, at, p = [0, 0, 0], r = 0, s = 1, top = "DICIEMBRE", col = "#C8102E" }) => {
  const { t } = useT(), k = back(t, at, 0.4);
  const map = useMemo(() => canvasTex(560, 640, (c) => { c.fillStyle = "#F5F1E8"; c.fillRect(0, 0, 560, 640); c.fillStyle = col; c.fillRect(0, 0, 560, 160); txt(c, top, 280, 112, 84, "#fff"); txt(c, n, 280, n.length > 2 ? 470 : 530, n.length > 2 ? 210 : 380, "#1A1E26", 900); }), [n, top, col]);
  if (k < 0.01) return null;
  return <group position={[p[0], p[1] + (1 - k) * 3, p[2]]} rotation={[0.05, r + Math.sin(t * 1.2 + p[0]) * 0.12, Math.sin(t * 1.6 + p[0]) * 0.04]} scale={s}><mesh><boxGeometry args={[1.68, 1.92, 0.09]} /><meshStandardMaterial color="#D9D2C4" /></mesh><mesh position={[0, 0, 0.05]}><planeGeometry args={[1.68, 1.92]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>{[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.98, 0]}><torusGeometry args={[0.09, 0.022, 10, 24]} /><meshStandardMaterial color="#D8E0E6" metalness={1} roughness={0.2} /></mesh>)}</group>;
};

/** Ficha gruesa de esquinas redondas con una textura delante. */
export const Tile: React.FC<{ w: number; h: number; d?: number; r?: number; map: THREE.Texture; side?: string; p?: V3; rot?: V3; s?: number }> = ({ w, h, d = 0.16, r = 0.12, map, side = "#1B2B38", p = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, d / 2)), [w, h, d, r]);
  return s < 0.01 ? null : <group position={p} rotation={rot} scale={s}><mesh geometry={geo}><meshStandardMaterial color={side} roughness={0.35} metalness={0.5} /></mesh><mesh position={[0, 0, d / 2 + 0.004]}><planeGeometry args={[w * 0.97, h * 0.97]} /><meshBasicMaterial map={map} transparent toneMapped={false} /></mesh></group>;
};
export const useCanvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, deps: unknown[] = []) => useMemo(() => canvasTex(w, h, draw), deps); // eslint-disable-line

/** Pantalla del iPhone (material COLOUR_Cherry_Screen del modelo iphone18promax), redibujada en cada fotograma. */
export const PW = 620, PH = 1340;
export const usePhone = (draw: (c: CanvasRenderingContext2D, t: number) => void) => {
  const { t } = useT();
  const mat = useMemo(() => { const x = canvasTex(PW, PH, () => {}); x.flipY = false; return new THREE.MeshBasicMaterial({ map: x, toneMapped: false }); }, []);
  useMemo(() => { const x = mat.map as THREE.CanvasTexture, c = (x.image as HTMLCanvasElement).getContext("2d")!; c.save(); draw(c, t); c.restore(); x.needsUpdate = true; }, [t, mat]); // eslint-disable-line
  return useMemo(() => (m: THREE.Mesh) => { if ((m.material as THREE.Material).name === "COLOUR_Cherry_Screen") m.material = mat; }, [mat]);
};
export const bx = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

/** Muchas copias de una caja o plano; f(i) da posición, escala y color. */
export const Inst: React.FC<{ n: number; geo: THREE.BufferGeometry; mat: THREE.Material; f: (i: number) => { p: V3; s: number; c?: string; r?: V3 } }> = ({ n, geo, mat, f }) => {
  const inv = useThree((s) => s.invalidate);
  const mesh = useMemo(() => new THREE.InstancedMesh(geo, mat, n), [geo, mat, n]);
  useMemo(() => { const o = new THREE.Object3D(), col = new THREE.Color(); for (let i = 0; i < n; i++) { const q = f(i); o.position.set(...q.p); o.rotation.set(...(q.r ?? [0, 0, 0])); o.scale.setScalar(Math.max(q.s, 1e-4)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); if (q.c) mesh.setColorAt(i, col.set(q.c)); } mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.frustumCulled = false; }, [f]); // eslint-disable-line
  React.useLayoutEffect(() => inv());
  return <primitive object={mesh} />;
};
export const Ring: React.FC<{ at: number; p: V3; c: string; R?: number; d?: number }> = ({ at, p, c, R = 3, d = 0.6 }) => {
  const { t } = useT(), k = (t - at) / d; if (k < 0 || k > 1) return null; const e = 1 - (1 - k) ** 3;
  return <mesh position={p}><ringGeometry args={[e * R, e * R + 0.16 * (1 - k) + 0.02, 72]} /><meshBasicMaterial color={c} transparent opacity={1 - k} depthWrite={false} toneMapped={false} /></mesh>;
};
export const Motes: React.FC<{ c?: string; n?: number }> = ({ c = "#8FC0EE", n = 46 }) => { const { t } = useT(); return <>{Array.from({ length: n }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 9, ((rnd(i + 50) * 9 + t * (0.15 + rnd(i) * 0.3)) % 9) - 4.5, -1.5 - rnd(i + 90) * 4]}><sphereGeometry args={[0.012 + rnd(i + 7) * 0.02, 8, 8]} /><meshBasicMaterial color={c} transparent opacity={0.45} /></mesh>)}</>; };
/** Cámara: un encuadre nuevo por escena más un acercamiento lento, siempre en movimiento. */
export const camKeys = (starts: number[], z = 9.4): number[][] => {
  const k: number[][] = [[0, 0, 0.5, 0.45, z + 0.3, 0, 0.1, 0]];
  starts.forEach((s, i) => { const d = (starts[i + 1] ?? s + 3) - s, sg = i % 2 ? 1 : -1; k.push([Math.max(0.02, s - 0.28), 0.65, sg * 0.55, i % 3 === 1 ? 0.65 : 0.3, z + 0.15, 0, 0.1, 0]); if (d > 1.2) k.push([s + 0.4, Math.max(0.6, d - 0.6), -sg * 0.35, 0.3, z - 0.75, 0, 0.05, 0]); });
  return k;
};
