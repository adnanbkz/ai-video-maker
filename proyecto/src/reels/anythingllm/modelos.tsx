// Modelos de Sketchfab del reel "AnythingLLM", normalizados a las medidas de la escena (1 mesa = 9,8 de largo, tablero en y = 0).
// Créditos en guiones/2026-12-28_anythingllm.md.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SH, SW } from "./tex";

export type V = [number, number, number];
export type Modelos = Record<"martillo" | "router" | "portatil" | "mesa" | "archivador" | "carpeta" | "micro" | "componentes" | "palanca" | "cerebro", THREE.Group>;

export const sombra = (g: THREE.Object3D) =>
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
    }
  });
const mats = (g: THREE.Object3D, f: (m: THREE.MeshStandardMaterial, mesh: THREE.Mesh) => void) =>
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.material = (m.material as THREE.Material).clone();
    f(m.material as THREE.MeshStandardMaterial, m);
  });
// centra en x/z, apoya en y = 0 y escala para que `axis` mida `size`
export const prepare = (src: THREE.Object3D, size: number, axis: "x" | "y" | "z", rot: V = [0, 0, 0]) => {
  const inner = new THREE.Group();
  inner.add(src.clone(true));
  inner.rotation.set(...rot);
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner, true);
  const s = box.getSize(new THREE.Vector3());
  const m = box.getCenter(new THREE.Vector3());
  const k = size / s[axis];
  inner.scale.setScalar(k);
  inner.position.set(-m.x * k, -box.min.y * k, -m.z * k);
  const g = new THREE.Group();
  g.add(inner);
  g.updateMatrixWorld(true);
  sombra(g);
  return g;
};
export const Prim: React.FC<{ o: THREE.Object3D; pos?: number[]; rot?: number[]; s?: number }> = ({ o, pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const inv = useThree((x) => x.invalidate);
  useLayoutEffect(() => inv());
  return s <= 0.001 ? null : <primitive object={o} position={pos as V} rotation={rot as V} scale={s} />;
};

// ---------- portátil: 2,4 de ancho; la pantalla real se tapa con `tex` ----------
export const LAP_K = 2.4 / 35.48;
export const Portatil: React.FC<{ m: Modelos; pos: number[]; rotY?: number; tex: THREE.Texture }> = ({ m, pos, rotY = 0, tex }) => {
  const root = useMemo(() => {
    const c = m.portatil.clone(true);
    sombra(c);
    return c;
  }, [m]);
  const tilt = Math.atan2(7.6, 20.91);
  return (
    <group position={pos as V} rotation={[0, rotY, 0]}>
      <group scale={LAP_K} position={[0, 1.07 * LAP_K, 0]}>
        <primitive object={root} />
        <mesh position={[0, 11.75 + 0.35 * Math.sin(tilt), -16.96 + 0.35 * Math.cos(tilt)]} rotation={[-tilt, 0, 0]}>
          <planeGeometry args={[34.4, (34.4 * SH) / SW]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- martillo: origen = extremo del mango a la altura de la cara que golpea ----------
export const useMartillo = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const inner = new THREE.Group();
    const c = m.martillo.clone(true);
    inner.add(c);
    inner.rotation.z = 0.5;
    inner.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(inner, true);
    const k = 2.7 / (b.max.x - b.min.x);
    inner.scale.setScalar(k);
    inner.position.set(-b.max.x * k, -b.min.y * k, (-(b.min.z + b.max.z) / 2) * k);
    mats(inner, (mt) => {
      mt.color.set("#ffffff").multiplyScalar(1.7);
      mt.envMapIntensity = 1.4;
    });
    const g = new THREE.Group();
    g.add(inner);
    sombra(g);
    return g;
  }, [m]);

// ---------- router entero y roto ----------
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
export type Trozo = { mesh: THREE.Mesh; c: THREE.Vector3; v: THREE.Vector3; w: THREE.Vector3; r: number };
export const useRouter = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const entero = prepare(m.router, 1.5, "x", [0, Math.PI, 0]);
    mats(entero, (mt) => {
      const n = mt.name;
      if (/^Black/.test(n)) {
        mt.map = null;
        mt.color.set("#DDE3E6");
        mt.roughness = 0.38;
        mt.metalness = 0.02;
      }
    });
    entero.updateMatrixWorld(true);
    // triángulos en coordenadas de escena, repartidos por la semilla más cercana
    const N = 46;
    const box = new THREE.Box3().setFromObject(entero, true);
    const seeds = Array.from({ length: N }).map((_, i) => {
      const ant = i >= 34; // las antenas se parten en trozos propios
      const h = ant ? 0.25 + rand(i + 300) * (box.max.y - 0.3) : rand(i + 300) * 0.24;
      const x = ant ? (i % 2 ? 0.66 : -0.66) : box.min.x + rand(i) * (box.max.x - box.min.x);
      const z = ant ? box.min.z + 0.05 : box.min.z + rand(i + 100) * (box.max.z - box.min.z);
      return new THREE.Vector3(x, h, z);
    });
    type Acc = { p: number[]; n: number[]; mat: THREE.MeshStandardMaterial };
    const acc = new Map<string, Acc>();
    entero.traverse((o) => {
      const me = o as THREE.Mesh;
      if (!me.isMesh) return;
      const g = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone();
      g.applyMatrix4(me.matrixWorld);
      const P = g.getAttribute("position");
      const NN = g.getAttribute("normal");
      const c = new THREE.Vector3();
      for (let i = 0; i < P.count; i += 3) {
        c.set((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3);
        let bi = 0;
        let bd = 1e9;
        seeds.forEach((s, k) => {
          const d = s.distanceToSquared(c);
          if (d < bd) {
            bd = d;
            bi = k;
          }
        });
        const key = bi + "|" + (me.material as THREE.Material).name;
        if (!acc.has(key)) acc.set(key, { p: [], n: [], mat: me.material as THREE.MeshStandardMaterial });
        const a = acc.get(key)!;
        for (let k = 0; k < 3; k++) {
          a.p.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k));
          a.n.push(NN.getX(i + k), NN.getY(i + k), NN.getZ(i + k));
        }
      }
    });
    const hit = new THREE.Vector3(0, 0.0, 0);
    const trozos: Trozo[] = [];
    let idx = 0;
    acc.forEach((a, key) => {
      const bi = +key.split("|")[0];
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(a.n, 3));
      g.computeBoundingBox();
      const c = g.boundingBox!.getCenter(new THREE.Vector3());
      const sz = g.boundingBox!.getSize(new THREE.Vector3());
      g.translate(-c.x, -c.y, -c.z);
      const mt = a.mat.clone();
      mt.side = THREE.DoubleSide;
      const mesh = new THREE.Mesh(g, mt);
      mesh.castShadow = mesh.receiveShadow = true;
      const dir = c.clone().sub(hit).setY(0);
      if (dir.length() < 0.05) dir.set(rand(bi) - 0.5, 0, rand(bi + 9) - 0.5);
      dir.normalize();
      const sp = 0.7 + rand(bi + 40) * 1.5;
      trozos.push({
        mesh,
        c,
        v: new THREE.Vector3(dir.x * sp, 2.0 + rand(bi + 70) * 2.6, dir.z * sp * 0.8 + 0.25),
        w: new THREE.Vector3((rand(bi + 5) - 0.5) * 14, (rand(bi + 6) - 0.5) * 12, (rand(bi + 7) - 0.5) * 14),
        r: Math.max(0.02, Math.min(sz.x, sz.y, sz.z) * 0.5 + 0.015),
      });
      idx++;
    });
    return { entero, trozos };
  }, [m]);

const G = 7.5;
export const Pedazos: React.FC<{ trozos: Trozo[]; pos: number[]; tau: number }> = ({ trozos, pos, tau }) => {
  const inv = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    trozos.forEach((p) => {
      const y0 = p.c.y;
      const land = (p.v.y + Math.sqrt(p.v.y * p.v.y + 2 * G * Math.max(0, y0 - p.r))) / G;
      const t = Math.min(tau, land);
      const after = Math.max(0, tau - land);
      const slide = 0.12 * (1 - Math.exp(-after * 6));
      const y = tau < land ? y0 + p.v.y * t - 0.5 * G * t * t : p.r + Math.max(0, Math.sin(Math.min(1, after / 0.22) * Math.PI)) * 0.06;
      p.mesh.position.set(p.c.x + p.v.x * (t + slide), y, p.c.z + p.v.z * (t + slide));
      p.mesh.rotation.set(p.w.x * (t + slide * 0.6), p.w.y * (t + slide * 0.6), p.w.z * (t + slide * 0.6));
      // al caer se tumba sobre su lado plano
      const k = Math.min(1, after / 0.2);
      if (k > 0) {
        const e = p.mesh.rotation;
        e.x += (Math.round(e.x / Math.PI) * Math.PI - e.x) * k * 0.85;
        e.z += (Math.round(e.z / Math.PI) * Math.PI - e.z) * k * 0.85;
      }
    });
    inv();
  });
  return (
    <group position={pos as V}>
      {trozos.map((p, i) => (
        <primitive key={i} object={p.mesh} />
      ))}
    </group>
  );
};

// ---------- archivador con cajones que se abren (frente hacia +x) ----------
export const Archivador: React.FC<{ m: Modelos; pos: number[]; rotY: number; s: number; open: number[] }> = ({ m, pos, rotY, s, open }) => {
  const { root, cajones } = useMemo(() => {
    const r = prepare(m.archivador, 1.75, "y");
    mats(r, (mt) => {
      mt.metalness = 0.35;
      mt.roughness = 0.5;
      mt.color.set("#ffffff").multiplyScalar(2.6);
    });
    const cs: { o: THREE.Object3D; x: number; k: number }[] = [];
    ["01", "02", "03", "04"].forEach((n) => {
      let f: THREE.Object3D | null = null;
      r.traverse((o) => {
        if (!f && o.name.startsWith("File_cabinet_" + n)) f = o;
      });
      if (f) cs.push({ o: f, x: (f as THREE.Object3D).position.x, k: 1 });
    });
    return { root: r, cajones: cs };
  }, [m]);
  const inv = useThree((x) => x.invalidate);
  useLayoutEffect(() => {
    // en el modelo los cajones vienen en metros y miran a +x
    cajones.forEach((c, i) => {
      const p = c.o.parent!;
      const d = new THREE.Vector3(1, 0, 0).transformDirection(new THREE.Matrix4());
      void p;
      c.o.position.x = c.x + d.x * open[i] * 0.3;
    });
    inv();
  });
  return s <= 0.001 ? null : <primitive object={root} position={pos as V} rotation={[0, rotY, 0]} scale={s} />;
};

// ---------- palanca: el brazo se separa del cuerpo por piezas conectadas ----------
export const usePalanca = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const base = prepare(m.palanca, 1.5, "y");
    let me: THREE.Mesh | null = null;
    base.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) me = o as THREE.Mesh;
    });
    const src = me! as THREE.Mesh;
    const g = src.geometry.index ? src.geometry.toNonIndexed() : src.geometry.clone();
    g.applyMatrix4(src.matrixWorld);
    const P = g.getAttribute("position");
    const parent: number[] = [];
    const ids = new Map<string, number>();
    const find = (a: number): number => (parent[a] === a ? a : (parent[a] = find(parent[a])));
    const vid: number[] = [];
    for (let i = 0; i < P.count; i++) {
      const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(3)).join();
      if (!ids.has(k)) {
        ids.set(k, parent.length);
        parent.push(parent.length);
      }
      vid.push(ids.get(k)!);
    }
    for (let i = 0; i < P.count; i += 3) {
      parent[find(vid[i])] = find(vid[i + 1]);
      parent[find(vid[i + 1])] = find(vid[i + 2]);
    }
    const comp = new Map<number, THREE.Box3>();
    for (let i = 0; i < P.count; i++) {
      const r = find(vid[i]);
      if (!comp.has(r)) comp.set(r, new THREE.Box3());
      comp.get(r)!.expandByPoint(new THREE.Vector3(P.getX(i), P.getY(i), P.getZ(i)));
    }
    const all = new THREE.Box3().setFromBufferAttribute(P as THREE.BufferAttribute);
    const cut = (arm: boolean) => {
      const out = new THREE.BufferGeometry();
      for (const n of ["position", "normal", "uv"]) {
        const A = g.getAttribute(n);
        if (!A) continue;
        const v: number[] = [];
        for (let i = 0; i < P.count; i += 3) {
          const b = comp.get(find(vid[i]))!;
          const isArm = b.max.z > all.max.z - 0.35;
          if (isArm !== arm) continue;
          for (let k = 0; k < 3; k++) for (let q = 0; q < A.itemSize; q++) v.push((A as any).array[(i + k) * A.itemSize + q]);
        }
        out.setAttribute(n, new THREE.Float32BufferAttribute(v, A.itemSize));
      }
      return out;
    };
    const mt = src.material as THREE.MeshStandardMaterial;
    return { cuerpo: cut(false), brazo: cut(true), mat: mt, box: all };
  }, [m]);

export const Palanca: React.FC<{ p: NonNullable<ReturnType<typeof usePalanca>>; pos: number[]; rotY: number; s: number; off: number }> = ({ p, pos, rotY, s, off }) => {
  // gira alrededor del eje x, a media altura del cuerpo
  const py = 0.52;
  const pz = p.box.min.z + 0.12;
  return s <= 0.001 ? null : (
    <group position={pos as V} rotation={[0, rotY, 0]} scale={s}>
      <mesh geometry={p.cuerpo} material={p.mat} castShadow receiveShadow />
      <group position={[0, py, pz]} rotation={[off * 1.35, 0, 0]}>
        <mesh geometry={p.brazo} material={p.mat} position={[0, -py, -pz]} castShadow />
      </group>
    </group>
  );
};

// ---------- micro: solo la cabeza y un tramo del mástil ----------
export const useMicro = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const g = prepare(m.micro, 1, "x");
    const k = 1.15;
    g.scale.setScalar(k);
    const b = new THREE.Box3().setFromObject(g, true);
    const o = new THREE.Group();
    g.position.y = -(b.max.y - 1.55); // el mástil atraviesa la mesa: solo asoma la parte de arriba
    o.add(g);
    mats(o, (mt) => {
      mt.color.set("#ffffff").multiplyScalar(2);
      mt.envMapIntensity = 1.8;
    });
    return o;
  }, [m]);

// ---------- disco duro del paquete de componentes, tumbado ----------
export const useDisco = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const g = new THREE.Group();
    m.componentes.traverse((o) => {
      if (/^35inch_HDD003_\d/.test(o.name)) {
        const c = (o as THREE.Mesh).clone();
        c.position.set(0, 0, 0);
        c.rotation.set(0, 0, 0);
        c.scale.set(1, 1, 1);
        g.add(c);
      }
    });
    return prepare(g, 3.3, "x", [-Math.PI / 2, 0, 0]);
  }, [m]);
export const useCerebro = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const g = prepare(m.cerebro, 1.25, "z");
    g.traverse((o) => {
      const me = o as THREE.Mesh;
      if (me.isMesh) me.material = new THREE.MeshStandardMaterial({ color: "#E79AA0", roughness: 0.42, metalness: 0.05, emissive: "#35C8F5", emissiveIntensity: 0 });
    });
    return g;
  }, [m]);
