// Carga de los modelos GLB de Adnan (public/modelos3d/) dentro de @remotion/three.
// Se cargan una sola vez (caché por URL), se centran y se escalan para que su lado mayor mida `size`.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { continueRender, delayRender, staticFile } from "remotion";

const cache = new Map<string, Promise<THREE.Group>>();
const load = (file: string) => {
  if (!cache.has(file)) {
    cache.set(
      file,
      new Promise((res, rej) => new GLTFLoader().load(staticFile(file), (g) => res(g.scene), undefined, rej)),
    );
  }
  return cache.get(file)!;
};

export const useGLB = (file: string) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender("GLB " + file, { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    load(file)
      .then((s) => setScene(s))
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [file, handle]);
  useEffect(() => {
    if (scene) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
  }, [scene, handle]);
  return scene;
};

// Modelo centrado en el origen y normalizado; `tweak` permite cambiar materiales del clon
// Ojo: useGLB() se llama FUERA del <ThreeCanvas> (en el componente del reel) y se pasa la escena como prop;
// dentro del lienzo el delayRender no llega a tiempo y el modelo no sale.
export const GLB: React.FC<{
  scene: THREE.Group | null;
  size?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  tweak?: (o: THREE.Mesh) => void;
}> = ({ scene, size = 2, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, tweak }) => {
  const obj = useMemo(() => {
    if (!scene) return null;
    const c = scene.clone(true);
    c.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(c);
    const s = new THREE.Vector3();
    const ctr = new THREE.Vector3();
    box.getSize(s);
    box.getCenter(ctr);
    const k = size / Math.max(s.x, s.y, s.z);
    c.position.sub(ctr.multiplyScalar(k));
    c.scale.setScalar(k);
    if (tweak) {
      c.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
          tweak(m);
        }
      });
    }
    const g = new THREE.Group();
    g.add(c);
    return g;
  }, [scene, size, tweak]);
  // el lienzo de Remotion solo pinta al cambiar de fotograma: forzar un repintado al montar el modelo
  const invalidate = useThree((st) => st.invalidate);
  useLayoutEffect(() => invalidate(), [obj, invalidate]);
  if (!obj) return null;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={obj} />
    </group>
  );
};

export const PHONE = "modelos3d/phone-fijo.glb";
export const IPHONE = "modelos3d/iphone18promax.glb";
