// Modelos de Sketchfab del reel, preparados por tools/reels/blender_humano.py (1 = altura del robot, +Z al frente).
// Créditos en guiones/2026-12-28_chatgpt-humano-un-dia.md.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CARAS, Cara, caraTex, chapaTex } from "./tex";

export type V = [number, number, number];
export const NOMBRES = ["bot", "banco", "farol", "maleta", "arce1", "arce2", "espejo", "globo", "palanca", "movil"] as const;
export type Modelos = Record<(typeof NOMBRES)[number], THREE.Group>;
export type Mat = THREE.MeshStandardMaterial;

export const clon = (src: THREE.Object3D, f?: (m: Mat, mesh: THREE.Mesh) => void) => {
  const g = src.clone(true);
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = m.receiveShadow = true;
    if (f) {
      m.material = (m.material as Mat).clone();
      f(m.material as Mat, m);
    }
  });
  return g;
};
export const Prim: React.FC<{ o: THREE.Object3D; pos?: number[]; rot?: number[]; s?: number }> = ({ o, pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const inv = useThree((x) => x.invalidate);
  useLayoutEffect(() => inv());
  return s <= 0.001 ? null : <primitive object={o} position={pos as V} rotation={rot as V} scale={s} />;
};
export const Copia: React.FC<{ src: THREE.Object3D; pos?: number[]; rot?: number[]; s?: number; f?: (m: Mat, mesh: THREE.Mesh) => void }> = ({ src, f, ...r }) => {
  const o = useMemo(() => clon(src, f), [src]);
  return <Prim o={o} {...r} />;
};

type Pieza = { geo: THREE.BufferGeometry; mat: Mat; pos: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
type Nom = "cuerpo" | "cabeza" | "brazoI" | "brazoD";
export type Kit = { n: Record<Nom, Pieza>; cara: Record<Cara, THREE.Texture>; cuatro: THREE.Texture; cor: THREE.Texture; visor: THREE.BufferGeometry };
export const useKit = (m: Modelos): Kit =>
  useMemo(() => {
    const n = {} as Kit["n"];
    m.bot.traverse((o) => {
      const q = o as THREE.Mesh;
      if (!q.isMesh) return;
      n[q.name as Nom] = { geo: q.geometry, mat: (q.material as Mat).clone(), pos: q.position, q: q.quaternion, s: q.scale };
    });
    const visor = new THREE.CircleGeometry(1, 48);
    const P = visor.getAttribute("position");
    for (let i = 0; i < P.count; i++) P.setZ(i, -0.13 * (P.getX(i) ** 2 + P.getY(i) ** 2));
    visor.computeVertexNormals();
    return { n, cara: Object.fromEntries(CARAS.map((c) => [c, caraTex(c)])) as unknown as Kit["cara"], cuatro: chapaTex(false), cor: chapaTex(true), visor };
  }, [m]);

export type Pose = { p: number[]; ry: number; rx?: number; rz?: number; s?: number; cara?: Cara; cor?: number; bi?: number; bd?: number; fi?: number; fd?: number; hx?: number; hy?: number; hz?: number; luz?: number };
export const VISOR = { y: 0.366, z: 0.293, r: 0.16 };
export const Bot: React.FC<{ kit: Kit; o: Pose; children?: React.ReactNode }> = ({ kit, o, children }) => {
  const k = kit.n;
  const pieza = (n: Nom, rot: V, extra?: React.ReactNode) => (
    <group position={k[n].pos} rotation={rot}>
      <mesh geometry={k[n].geo} material={k[n].mat} quaternion={k[n].q} scale={k[n].s} castShadow receiveShadow />
      {extra}
    </group>
  );
  const cor = o.cor ?? 0;
  const giro = Math.abs(Math.cos(cor * Math.PI)); // la chapa se da la vuelta: «4o» por un lado, corazón por el otro
  return (
    <group position={o.p as V} rotation={[o.rx ?? 0, o.ry, o.rz ?? 0]} scale={o.s ?? 1}>
      {pieza("cuerpo", [0, 0, 0])}
      <mesh position={[0, 0.314, 0.215]} rotation={[-0.1, 0, 0]} scale={[Math.max(0.05, giro), 1, 1]}>
        <circleGeometry args={[0.088, 40]} />
        <meshStandardMaterial map={cor > 0.5 ? kit.cor : kit.cuatro} emissive="#ffffff" emissiveMap={cor > 0.5 ? kit.cor : kit.cuatro} emissiveIntensity={0.35} roughness={0.4} polygonOffset polygonOffsetFactor={-4} />
      </mesh>
      {pieza("brazoI", [-1.35 * (o.fi ?? 0), 0, 2.5 * (o.bi ?? 0)])}
      {pieza("brazoD", [-1.35 * (o.fd ?? 0), 0, -2.5 * (o.bd ?? 0)])}
      {pieza(
        "cabeza",
        [o.hx ?? 0, o.hy ?? 0, o.hz ?? 0],
        <>
          <mesh geometry={kit.visor} position={[0, VISOR.y, VISOR.z]} scale={VISOR.r}>
            <meshStandardMaterial map={kit.cara[o.cara ?? "ok"]} emissive="#ffffff" emissiveMap={kit.cara[o.cara ?? "ok"]} emissiveIntensity={o.luz ?? 1} roughness={0.25} envMapIntensity={0.5} />
          </mesh>
          {children}
        </>,
      )}
    </group>
  );
};
