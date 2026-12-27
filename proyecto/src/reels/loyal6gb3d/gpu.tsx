// Tarjeta gráfica de Sketchfab (samuelsurovic, CC-BY) lista para el despiece: se hornea cada pieza en un mismo
// espacio (largo = X, alto = Y, grosor = Z) y se separa por capas. Los ventiladores venían con esqueleto: también se hornean.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

type Part = { name: string; geo: THREE.BufferGeometry; mat: THREE.Material; c: THREE.Vector3; fan: boolean; layer: number };

// Capas del despiece, de atrás (−) a delante (+), en unidades de separación.
const layerOf = (n: string) => {
  if (n.startsWith("fan_2") || n.startsWith("fan_holder_2") || n.startsWith("fan_ring_2001")) return 3;
  if (n.startsWith("cover") || n.startsWith("body001")) return -2;
  if (n.startsWith("fan")) return -3;
  if (n.startsWith("motherboard") || n.startsWith("ports") || n.startsWith("12_pin")) return -1;
  if (n.startsWith("coldplate")) return 0;
  if (n.startsWith("heat")) return 1;
  return 2; // body, back_shield, tornillos
};

export const bakeGPU = (scene: THREE.Group, length = 4.4): Part[] => {
  scene.updateMatrixWorld(true);
  const parts: Part[] = [];
  const all = new THREE.Box3();
  scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh) return;
    const g = m.geometry.clone();
    if (m.isSkinnedMesh) {
      const p = g.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(m.geometry.attributes.position, i);
        m.applyBoneTransform(i, v);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
    }
    g.applyMatrix4(m.matrixWorld);
    g.computeBoundingBox();
    all.union(g.boundingBox!);
    const n = m.name.replace(/\./g, "");
    parts.push({ name: n, geo: g, mat: m.material as THREE.Material, c: new THREE.Vector3(), fan: /^fan(_2)?_RTX/.test(n), layer: layerOf(n) });
  });
  const s = all.getSize(new THREE.Vector3());
  const ctr = all.getCenter(new THREE.Vector3());
  const order = (["x", "y", "z"] as const).slice().sort((a, b) => s[b] - s[a]);
  const e = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
  const X = e[order[0]].clone();
  const Y = e[order[1]].clone();
  const Z = new THREE.Vector3().crossVectors(X, Y);
  const rot = new THREE.Matrix4().makeBasis(X, Y, Z).transpose();
  const k = length / s[order[0]];
  const M = new THREE.Matrix4().makeScale(k, k, k).multiply(rot).multiply(new THREE.Matrix4().makeTranslation(-ctr.x, -ctr.y, -ctr.z));
  parts.forEach((p) => {
    p.geo.applyMatrix4(M);
    p.geo.computeBoundingBox();
    p.geo.boundingBox!.getCenter(p.c);
  });
  return parts;
};

export const GPU: React.FC<{ parts: Part[]; explode?: number; gap?: number; spin?: number; flip?: number }> = ({ parts, explode = 0, gap = 0.62, spin = 0, flip = 1 }) => {
  const invalidate = useThree((s) => s.invalidate);
  const objs = useMemo(
    () =>
      parts.map((p) => {
        const g = p.geo.clone().translate(-p.c.x, -p.c.y, -p.c.z);
        const mat = (p.mat as THREE.MeshStandardMaterial).clone();
        mat.envMapIntensity = 2.6;
        mat.emissiveIntensity = 1.2;
        const m = new THREE.Mesh(g, mat);
        return { p, m };
      }),
    [parts],
  );
  objs.forEach(({ p, m }) => {
    m.position.set(p.c.x, p.c.y, p.c.z + p.layer * gap * explode * flip);
    m.rotation.z = p.fan ? spin : 0;
  });
  useLayoutEffect(() => invalidate(), [objs, invalidate]);
  return (
    <>
      {objs.map(({ m }, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
};
