// Modelos de Sketchfab del reel "FaceStealer". Recortes hechos en Blender: tools/reels/blender_facestealer.py.
// Créditos en guiones/2026-12-28_facestealer.md.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SH, SW } from "./tex";

export type V = [number, number, number];
export type Modelos = Record<
  "amigo" | "cara1" | "cara2" | "cara3" | "mini1" | "mini2" | "mini3" | "sudadera" | "caballo" | "webcam" | "moneda" | "mesa" | "ciudad" | "portatil" | "iphone",
  THREE.Group
>;

export const cadaMalla = (g: THREE.Object3D, f: (m: THREE.MeshStandardMaterial, mesh: THREE.Mesh) => void) =>
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.material = (m.material as THREE.Material).clone();
    f(m.material as THREE.MeshStandardMaterial, m);
  });
export const sombra = (g: THREE.Object3D) =>
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
    }
  });
// centra en x/z, apoya en y = 0 (o centra también en y) y escala para que `axis` mida `size`
export const prepare = (src: THREE.Object3D, size: number, axis: "x" | "y" | "z", rot: V = [0, 0, 0], centro = false) => {
  const inner = new THREE.Group();
  inner.add(src.clone(true));
  inner.rotation.set(...rot);
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner, true);
  const s = box.getSize(new THREE.Vector3());
  const m = box.getCenter(new THREE.Vector3());
  const k = size / s[axis];
  inner.scale.setScalar(k);
  inner.position.set(-m.x * k, (centro ? -m.y : -box.min.y) * k, -m.z * k);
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

// ---------- careta hueca: por fuera la textura, por dentro oscura ----------
const DENTRO = new THREE.MeshStandardMaterial({ color: "#0C1317", roughness: 0.75, side: THREE.BackSide });
export const careta = (src: THREE.Object3D, alto: number) => {
  const g = prepare(src, alto, "y", [0, 0, 0], true);
  const extra: [THREE.Object3D, THREE.Mesh][] = [];
  cadaMalla(g, (mt, me) => {
    mt.side = THREE.FrontSide;
    mt.roughness = Math.max(mt.roughness ?? 0.6, 0.5);
    mt.metalness = 0;
    if (!/Eyelash/i.test(me.name)) extra.push([me.parent!, me]);
    else mt.side = THREE.DoubleSide;
  });
  extra.forEach(([p, me]) => {
    const b = new THREE.Mesh(me.geometry, DENTRO);
    b.position.copy(me.position);
    b.quaternion.copy(me.quaternion);
    b.scale.copy(me.scale);
    b.frustumCulled = false;
    p.add(b);
  });
  return g;
};

// ---------- portátil: 2,4 de ancho; la pantalla real se tapa con `tex` y admite capas encima ----------
export const LAP_K = 2.4 / 35.48;
export const TILT = Math.atan2(7.6, 20.91);
export const Portatil: React.FC<{ m: Modelos; pos: number[]; rotY?: number; tex: THREE.Texture; children?: React.ReactNode }> = ({ m, pos, rotY = 0, tex, children }) => {
  const root = useMemo(() => {
    const c = m.portatil.clone(true);
    sombra(c);
    return c;
  }, [m]);
  return (
    <group position={pos as V} rotation={[0, rotY, 0]}>
      <group scale={LAP_K} position={[0, 1.07 * LAP_K, 0]}>
        <primitive object={root} />
        <group position={[0, 11.75 + 0.35 * Math.sin(TILT), -16.96 + 0.35 * Math.cos(TILT)]} rotation={[-TILT, 0, 0]}>
          <mesh>
            <planeGeometry args={[34.4, (34.4 * SH) / SW]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
          {children}
        </group>
      </group>
    </group>
  );
};
// de píxeles de la pantalla (origen arriba a la izquierda) a unidades del grupo de la pantalla
export const PX = 34.4 / SW;
export const enPantalla = (x: number, y: number, w: number, h: number) => ({ pos: [(x + w / 2 - SW / 2) * PX, (SH / 2 - y - h / 2) * PX] as [number, number], size: [w * PX, h * PX] as [number, number] });

// ---------- el amigo: el escaneo es una pieza, así que cabeza y mandíbula se mueven en el shader ----------
export const useAmigo = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const g = prepare(m.amigo, 1, "y", [0, 0, 0], true);
    const u = { giro: { value: new THREE.Vector3() }, boca: { value: 0 } };
    const HEAD = /* glsl */ `
uniform vec3 giro; uniform float boca;
mat3 gx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 gy(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 gz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
float peso(vec3 p){return smoothstep(.08,.2,p.y);}
mat3 cab(float w){return gy(giro.x*w)*gx(giro.y*w)*gz(giro.z*w);}
`;
    cadaMalla(g, (mt) => {
      mt.side = THREE.DoubleSide;
      mt.onBeforeCompile = (s) => {
        s.uniforms.giro = u.giro;
        s.uniforms.boca = u.boca;
        s.vertexShader = s.vertexShader
          .replace("#include <common>", "#include <common>\n" + HEAD)
          .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = cab(peso(position))*objectNormal;")
          .replace(
            "#include <begin_vertex>",
            `vec3 transformed = position;
float bw = smoothstep(.245,.215,position.y)*smoothstep(.13,.17,position.y)*smoothstep(.02,.1,position.z);
transformed.y -= boca*.016*bw;
float pw = peso(position);
vec3 piv = vec3(0.,.12,-.02);
transformed = piv + cab(pw)*(transformed-piv);`,
          );
      };
      mt.needsUpdate = true;
    });
    return { g, u };
  }, [m]);

// ---------- sudadera oscura con la capucha vacía ----------
export const useSudadera = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    const g = prepare(m.sudadera, 3, "y");
    cadaMalla(g, (mt) => {
      mt.color.set("#2B343B");
      mt.roughness = 0.92;
      mt.metalness = 0;
      mt.side = THREE.DoubleSide;
    });
    return g;
  }, [m]);
export const useCiudad = (m: Modelos | null) =>
  useMemo(() => {
    if (!m) return null;
    return [0, 1, 2, 3, 4, 5].map(() => {
      const g = prepare(m.ciudad, 1, "y");
      cadaMalla(g, (mt, me) => {
        mt.emissive = new THREE.Color("#FFFFFF");
        mt.emissiveMap = mt.map ?? mt.emissiveMap;
        mt.emissiveIntensity = 0.85;
        mt.roughness = 0.9;
        me.castShadow = me.receiveShadow = false;
      });
      return g;
    });
  }, [m]);
// todas las mallas con su transformación aplicada, para instanciarlas
export const mallasDe = (g: THREE.Object3D) => {
  const out: { geo: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial }[] = [];
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.geometry.getAttribute("position").count < 60) return;
    const geo = m.geometry.clone();
    geo.applyMatrix4(m.matrixWorld);
    out.push({ geo, mat: (m.material as THREE.MeshStandardMaterial).clone() });
  });
  return out;
};
