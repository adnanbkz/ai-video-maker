// Modelos de Sketchfab del reel "La boda de las IA", preparados por tools/reels/blender_bodaia.py (1 = altura de un robot, +Z al frente).
// Créditos en guiones/2026-12-28_boda-ia.md.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CARAS, CIAN, Cara, caraTex, chapaTex, chipTex } from "./tex";

export type V = [number, number, number];
export const NOMBRES = ["bot", "botalta", "velo", "arco", "chip", "placa", "chistera", "casco", "farol", "loto", "tarta", "piano", "carrito", "gazebo", "banco", "rj45", "grulla", "anillo", "carta", "monitor"] as const;
export type Modelos = Record<(typeof NOMBRES)[number], THREE.Group>;

type Mat = THREE.MeshStandardMaterial;
// clona, activa sombras y deja retocar los materiales (cada clon tiene los suyos)
export const clon = (src: THREE.Object3D, f?: (m: Mat, mesh: THREE.Mesh) => void, sombra = true) => {
  const g = src.clone(true);
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = sombra;
    m.receiveShadow = sombra;
    m.frustumCulled = false;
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
export const Copia: React.FC<{ src: THREE.Object3D; pos?: number[]; rot?: number[]; s?: number; f?: (m: Mat) => void }> = ({ src, f, ...r }) => {
  const o = useMemo(() => clon(src, f), [src]);
  return <Prim o={o} {...r} />;
};

// ---------- robots ----------
type Pieza = { geo: THREE.BufferGeometry; mat: Mat; pos: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
export type Kit = {
  n: Record<"cuerpo" | "cabeza" | "brazoI" | "brazoD", Pieza>;
  a: Record<"cuerpo" | "cabeza" | "brazoI" | "brazoD", Pieza>;
  cara: Record<Cara, THREE.Texture>;
  engr: THREE.Texture;
  cor: THREE.Texture;
  visor: THREE.BufferGeometry;
};
const piezas = (g: THREE.Object3D) => {
  const out = {} as Kit["n"];
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = (m.material as Mat).clone();
    mat.envMapIntensity = 1.1;
    out[m.name as keyof Kit["n"]] = { geo: m.geometry, mat, pos: m.position, q: m.quaternion, s: m.scale };
  });
  return out;
};
export const useKit = (m: Modelos): Kit =>
  useMemo(() => {
    // visor: disco abombado que tapa la cara del modelo con la nuestra
    const visor = new THREE.CircleGeometry(1, 40);
    const P = visor.getAttribute("position");
    for (let i = 0; i < P.count; i++) P.setZ(i, -0.13 * (P.getX(i) ** 2 + P.getY(i) ** 2));
    visor.computeVertexNormals();
    return { n: piezas(m.bot), a: piezas(m.botalta), cara: Object.fromEntries(CARAS.map((c) => [c, caraTex(c)])) as unknown as Kit["cara"], engr: chapaTex("engr"), cor: chapaTex("cor"), visor };
  }, [m]);

export type Pose = {
  p: number[];
  ry: number;
  s?: number;
  cara?: Cara;
  amor?: boolean; // chapa: corazón o engranaje
  bi?: number; // brazos: 0 abajo, 1 arriba
  bd?: number;
  frente?: number; // brazos hacia delante
  hx?: number; // cabeza: abajo +, arriba -
  hy?: number;
  hz?: number;
  lean?: number;
  casco?: number; // 0..1, cae sobre la cabeza
  chistera?: number;
  velo?: number;
};
export const VISOR = { y: 0.366, z: 0.293, r: 0.16 };
export const Bot: React.FC<{ kit: Kit; m: Modelos; o: Pose; hero?: boolean; children?: React.ReactNode }> = ({ kit, m, o, hero, children }) => {
  const k = hero ? kit.a : kit.n;
  const s = o.s ?? 1;
  if (s <= 0.01) return null;
  const cara = o.cara ?? "ok";
  const pieza = (n: keyof Kit["n"], rot: V, extra?: React.ReactNode) => (
    <group position={k[n].pos} rotation={rot}>
      <mesh geometry={k[n].geo} material={k[n].mat} quaternion={k[n].q} scale={k[n].s} castShadow receiveShadow frustumCulled={false} />
      {extra}
    </group>
  );
  const fr = o.frente ?? 0;
  return (
    <group position={o.p as V} rotation={[0, o.ry, 0]} scale={s}>
      <group rotation={[o.lean ?? 0, 0, 0]}>
        {pieza("cuerpo", [0, 0, 0])}
        <mesh position={[0, 0.314, 0.213]} rotation={[-0.1, 0, 0]}>
          <circleGeometry args={[0.086, 32]} />
          <meshBasicMaterial map={o.amor ? kit.cor : kit.engr} toneMapped={false} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
        {pieza("brazoI", [-1.35 * fr, 0, 2.5 * (o.bi ?? 0)])}
        {pieza("brazoD", [-1.35 * fr, 0, -2.5 * (o.bd ?? 0)])}
        {pieza(
          "cabeza",
          [o.hx ?? 0, o.hy ?? 0, o.hz ?? 0],
          <>
            <mesh geometry={kit.visor} position={[0, VISOR.y, VISOR.z]} scale={VISOR.r}>
              <meshStandardMaterial map={kit.cara[cara]} emissive="#ffffff" emissiveMap={kit.cara[cara]} emissiveIntensity={1.15} roughness={0.18} />
            </mesh>
            {o.casco ? <Copia src={m.casco} pos={[0, 0.4 + (1 - o.casco) * 1.6, 0.0]} rot={[-0.1, 0, 0]} s={o.casco > 0.02 ? 0.78 : 0} f={(mt) => mt.name === "blinn1SG" && mt.color.set("#F4B51E")} /> : null}
            {o.chistera ? <Copia src={m.chistera} pos={[0.02, 0.575, -0.02]} rot={[0, 0, -0.12]} s={1.25 * o.chistera} f={(mt) => mt.color.multiplyScalar(1.5)} /> : null}
          </>,
        )}
        {o.velo ? <Prim o={kitVelo(m)} s={o.velo} /> : null}
        {children}
      </group>
    </group>
  );
};
let velo: THREE.Object3D | null = null;
const kitVelo = (m: Modelos) =>
  (velo ??= clon(m.velo, (mt) => {
    mt.transparent = true;
    mt.opacity = 0.62;
    mt.side = THREE.DoubleSide;
    mt.color.set("#FFFFFF");
    mt.depthWrite = false;
    mt.roughness = 0.7;
  }));

// ---------- chip ----------
export const useChip = (m: Modelos) =>
  useMemo(() => {
    const src = m.chip.getObjectByProperty("isMesh", true) as THREE.Mesh;
        const cuerpo = new THREE.Mesh(src.geometry, new THREE.MeshStandardMaterial({ color: "#1B262D", metalness: 0.55, roughness: 0.42 }));
    cuerpo.castShadow = cuerpo.receiveShadow = true;
    return { cuerpo, tex: chipTex() };
  }, [m]);
export const CHIP_H = 2.3392;
export const Chip: React.FC<{ c: { cuerpo: THREE.Mesh; tex: THREE.Texture }; pos?: number[]; s?: number; luz?: number; lado?: number }> = ({ c, pos = [0, 0, 0], s = 1, luz = 0, lado = 4.4 }) => {
  const o = useMemo(() => c.cuerpo.clone(), [c]);
  return (
    <group position={pos as V} scale={s}>
      <primitive object={o} position={[0, -CHIP_H, 0]} />
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[lado, lado]} />
        <meshStandardMaterial map={c.tex} emissive={CIAN} emissiveMap={c.tex} emissiveIntensity={luz} roughness={0.6} metalness={0.15} />
      </mesh>
    </group>
  );
};
