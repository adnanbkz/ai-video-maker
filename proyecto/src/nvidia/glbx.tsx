// GLB con acceso a sus nodos por nombre (para girar ventiladores, etc.). Basado en src/fijo/glb.tsx.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type Pose = { p: [number, number, number]; r: [number, number, number]; s: number };

export const GLBX: React.FC<{
  scene: THREE.Group | null;
  size?: number;
  pose: Pose | null;
  tweak?: (o: THREE.Mesh) => void;
  each?: (root: THREE.Object3D) => void; // se llama en cada fotograma con el clon
}> = ({ scene, size = 2, pose, tweak, each }) => {
  const obj = useMemo(() => {
    if (!scene) return null;
    const c = scene.clone(true);
    const box = new THREE.Box3().setFromObject(c);
    const s = new THREE.Vector3();
    const ctr = new THREE.Vector3();
    box.getSize(s);
    box.getCenter(ctr);
    const k = size / Math.max(s.x, s.y, s.z);
    c.position.sub(ctr.multiplyScalar(k));
    c.scale.multiplyScalar(k);
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
        m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
        if (tweak) tweak(m);
      }
    });
    const g = new THREE.Group();
    g.add(c);
    return g;
  }, [scene, size, tweak]);
  const invalidate = useThree((st) => st.invalidate);
  useLayoutEffect(() => invalidate(), [obj, invalidate]);
  if (!obj) return null;
  if (each) each(obj);
  const vis = !!pose && pose.s > 0.002;
  return (
    <group visible={vis} position={pose?.p ?? [0, 0, 0]} rotation={pose?.r ?? [0, 0, 0]} scale={vis ? pose!.s : 0.001}>
      <primitive object={obj} />
    </group>
  );
};

// keyframes: [t, x(px), y(px), z, rx, ry, rz, escala]; fuera del rango → oculto
export type Key = [number, number, number, number, number, number, number, number];
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const PX = (px: number) => ((px - 540) / 1080) * 3.684;
export const PY = (py: number) => ((960 - py) / 1920) * 6.55;
export const kf = (t: number, keys: Key[]): Pose | null => {
  if (t < keys[0][0] || t > keys[keys.length - 1][0]) return null;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[i + 1] ?? a;
  const u = b[0] === a[0] ? 1 : io(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  const L = (k: number) => a[k] + (b[k] - a[k]) * u;
  return { p: [PX(L(1)), PY(L(2)), L(3)], r: [L(4), L(5), L(6)], s: L(7) };
};
