// Modelos de Sketchfab (CC-BY 4.0) normalizados a las medidas de la escena de nvdriver.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type Modelos = { rtx: THREE.Group; lock: THREE.Group; desk: THREE.Group; tux: THREE.Group };
type V = [number, number, number];

// Clona, centra en x/z, apoya la base en y=0 y escala. `axis` es el lado que debe medir `size`.
const prepare = (src: THREE.Group, size: number, axis: "x" | "y", rot: V = [0, 0, 0], hide?: RegExp) => {
  const c = src.clone(true);
  const drop: THREE.Object3D[] = [];
  c.traverse((o) => {
    if (hide?.test(o.name)) drop.push(o);
  });
  drop.forEach((o) => o.removeFromParent());
  const inner = new THREE.Group();
  inner.add(c);
  inner.rotation.set(...rot);
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const s = box.getSize(new THREE.Vector3());
  const m = box.getCenter(new THREE.Vector3());
  const k = size / s[axis];
  inner.scale.setScalar(k);
  inner.position.set(-m.x * k, -box.min.y * k, -m.z * k);
  const g = new THREE.Group();
  g.add(inner);
  g.updateMatrixWorld(true);
  return g;
};
const find = (root: THREE.Object3D, re: RegExp) => {
  let r: THREE.Object3D | null = null;
  root.traverse((o) => {
    if (!r && re.test(o.name)) r = o;
  });
  return r as THREE.Object3D | null;
};

// RTX 5090 de 2,7 de largo, con los ventiladores mirando a +z y los contactos abajo
export const Rtx: React.FC<{ m: Modelos; pos: number[]; spin: number; rot?: number[] }> = ({ m, pos, spin, rot = [0, 0, 0] }) => {
  const { root, fans } = useMemo(() => {
    const r = prepare(m.rtx, 2.7, "x", [0, 0, Math.PI]);
    const f = [find(r, /^Fan1/), find(r, /^Fan2/)].filter(Boolean) as THREE.Object3D[];
    return { root: r, fans: f.map((o) => ({ o, q: o.quaternion.clone() })) };
  }, [m]);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    fans.forEach(({ o, q }, i) => o.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spin * (i ? -1.07 : 1))));
    invalidate();
  });
  return <primitive object={root} position={pos as V} rotation={rot as V} />;
};

// Candado de latón sin la llave; open: el arco sube y gira sobre su pata
export const Candado: React.FC<{ m: Modelos; pos: number[]; rot?: number[]; s: number; open: number }> = ({ m, pos, rot = [0, 0, 0], s, open }) => {
  const { root, arc, q, p, up } = useMemo(() => {
    const r = prepare(m.lock, 0.95, "y", [0, 0, 0], /^Key/);
    const a = find(r, /^Shakle/)!;
    const inv = a.parent!.matrixWorld.clone().invert();
    const o0 = new THREE.Vector3(0, 0, 0).applyMatrix4(inv);
    return { root: r, arc: a, q: a.quaternion.clone(), p: a.position.clone(), up: new THREE.Vector3(0, 0.17, 0).applyMatrix4(inv).sub(o0) };
  }, [m]);
  const invalidate = useThree((st) => st.invalidate);
  useLayoutEffect(() => {
    arc.position.copy(p).addScaledVector(up, open);
    arc.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), open * 0.9));
    invalidate();
  });
  if (s <= 0.001) return null;
  return <primitive object={root} position={pos as V} rotation={rot as V} scale={s} />;
};

// Escritorio con PC gaming y monitor; el frente mira a +z. La pantalla se cubre con `screen`.
export const DESK_S = 0.3;
export const Escritorio: React.FC<{ m: Modelos; pos: number[]; screen: THREE.Texture; bright: number }> = ({ m, pos, screen, bright }) => {
  const root = useMemo(() => m.desk.clone(true), [m]);
  return (
    <group position={pos as V} rotation={[0, -Math.PI / 2, 0]} scale={DESK_S}>
      <primitive object={root} />
      <mesh position={[-1.215, 3.0, 3.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.18, 3.4]} />
        <meshBasicMaterial map={screen} color={new THREE.Color(bright, bright, bright)} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Tux: React.FC<{ m: Modelos; pos: number[]; h: number; rotY?: number }> = ({ m, pos, h, rotY = 0 }) => {
  const root = useMemo(() => prepare(m.tux, 1, "y"), [m]);
  if (h <= 0.001) return null;
  return <primitive object={root} position={pos as V} rotation={[0, rotY, 0]} scale={h} />;
};

// Cara de la caja: el nombre del archivo va abajo para que no lo tapen la tapa ni el candado
export const caraTex = (estado: string, color: string, nombre = "nv-kernel.o") => {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 716;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0D1216";
  g.fillRect(0, 0, 1024, 716);
  g.textAlign = "center";
  g.fillStyle = "#E8F0F2";
  g.font = "800 104px 'JetBrains Mono'";
  g.fillText(nombre, 512, 565);
  g.fillStyle = color;
  g.font = "800 64px 'JetBrains Mono'";
  g.fillText(estado, 512, 655);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
