import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { rrShape } from "./util";

export const MW = 2.2, MH = 3.1, MD = 0.85;
const COL = "#E79A2B", LIN = "#1D4A60";
const ring = (depth: number) => {
  const s = rrShape(MW, MH, 0.26), h = rrShape(MW - 0.12, MH - 0.12, 0.21);
  s.holes.push(new THREE.Path(h.getPoints(12)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 12 });
};
const plate = () => new THREE.ExtrudeGeometry(rrShape(MW - 0.1, MH - 0.1, 0.22), { depth: 0.02, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 12 });
const Shell: React.FC = () => <meshStandardMaterial color={COL} roughness={0.34} metalness={0.12} envMapIntensity={0.9} />;
// open en radianes; led: color del candado; handle 0..1 asa extendida
export const Maleta: React.FC<{ open: number; led: string; ledI: number; handle: number; glow: string; glowI: number; children?: React.ReactNode }> = ({ open, led, ledI, handle, glow, glowI, children }) => {
  const g = useMemo(() => ({ back: ring(MD), front: ring(0.27), plate: plate(), rib: new RoundedBoxGeometry(0.17, MH - 0.62, 0.09, 4, 0.04), lin: new THREE.ShapeGeometry(rrShape(MW - 0.12, MH - 0.12, 0.21), 12), lock: new RoundedBoxGeometry(0.42, 0.66, 0.12, 4, 0.05), grip: new RoundedBoxGeometry(0.95, 0.13, 0.15, 4, 0.05), lug: new RoundedBoxGeometry(0.62, 0.1, 0.16, 4, 0.045) }), []);
  const hy = MH / 2 + 0.12 + handle * 0.85;
  return (
    <group>
      <mesh geometry={g.back} position={[0, 0, -MD]} castShadow receiveShadow><Shell /></mesh>
      <mesh geometry={g.plate} position={[0, 0, -MD - 0.02]} castShadow><Shell /></mesh>
      <mesh geometry={g.lin} position={[0, 0, -MD + 0.055]} receiveShadow><meshStandardMaterial color={LIN} roughness={0.9} emissive={glow} emissiveIntensity={0.05 * glowI} /></mesh>
      <pointLight position={[0, 0.75, 0.05]} color={glow} intensity={4.2 * glowI} distance={5} decay={1.6} />
      {/* tapa con bisagra a la izquierda */}
      <group position={[-MW / 2, 0, 0.005]} rotation={[0, -open, 0]}>
        <group position={[MW / 2, 0, 0]}>
          <mesh geometry={g.front} castShadow><Shell /></mesh>
          <mesh geometry={g.plate} position={[0, 0, 0.27]} castShadow><Shell /></mesh>
          <mesh geometry={g.lin} position={[0, 0, 0.21]} rotation={[0, Math.PI, 0]}><meshStandardMaterial color={LIN} roughness={0.9} /></mesh>
          {[-0.8, -0.48, -0.16, 0.16, 0.48].map((x) => <mesh key={x} geometry={g.rib} position={[x, 0, 0.35]} castShadow><Shell /></mesh>)}
          <group position={[0.82, 0, 0.36]}>
            <mesh geometry={g.lock} castShadow><meshStandardMaterial color="#20262E" roughness={0.3} metalness={0.7} /></mesh>
            {[-0.09, 0, 0.09].map((x, i) => <mesh key={i} position={[x, -0.1, 0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.075, 0.075, 0.07, 24]} /><meshStandardMaterial color="#C9CED6" metalness={0.8} roughness={0.28} /></mesh>)}
            <mesh position={[0, 0.17, 0.06]}><sphereGeometry args={[0.055, 20, 20]} /><meshStandardMaterial color={led} emissive={led} emissiveIntensity={0.9 * ledI} /></mesh>
            {ledI > 0.05 ? <pointLight position={[0, 0.17, 0.3]} color={led} intensity={0.7 * ledI} distance={2.2} /> : null}
          </group>
        </group>
      </group>
      {/* asas y ruedas */}
      <mesh geometry={g.lug} position={[0, MH / 2 + 0.06, -0.25]} castShadow><meshStandardMaterial color="#20262E" roughness={0.5} /></mesh>
      {[-0.38, 0.38].map((x) => <mesh key={x} position={[x, MH / 2 + (hy - MH / 2) / 2, -0.7]}><cylinderGeometry args={[0.03, 0.03, hy - MH / 2, 12]} /><meshStandardMaterial color="#AEB6C0" metalness={0.85} roughness={0.25} /></mesh>)}
      <mesh geometry={g.grip} position={[0, hy, -0.7]} castShadow><meshStandardMaterial color="#20262E" roughness={0.45} /></mesh>
      {[[-0.85, 0.12], [0.85, 0.12], [-0.85, -0.72], [0.85, -0.72]].map(([x, z], i) => (
        <group key={i} position={[x, -MH / 2 - 0.08, z]}><mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.11, 0.11, 0.13, 24]} /><meshStandardMaterial color="#15191F" roughness={0.6} /></mesh></group>
      ))}
      {children}
    </group>
  );
};
