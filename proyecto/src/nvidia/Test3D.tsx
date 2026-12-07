import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useGLB } from "../fijo/glb";
import { GLBX, PX, PY } from "./glbx";
const M = ["gpu5090", "safe", "safe", "safe", "safe", "padlock"].map((n) => `modelos3d/nvidia/${n}.glb`);
export const Test3D: React.FC = () => {
  const s = M.map((m) => useGLB(m));
  const ready = s.every(Boolean);
  return (
    <AbsoluteFill style={{ background: "#203060" }}>
      {ready ? (
        <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }}>
          <ambientLight intensity={0.6} />
          <hemisphereLight args={["#ffffff", "#223", 1]} />
          <directionalLight position={[-3, 5, 5]} intensity={2.4} />
          {s.map((sc, i) => (
            <GLBX key={i} scene={sc} size={1.5} pose={{ p: [PX(270 + (i % 2) * 540), PY(300 + Math.floor(i / 2) * 600), 0], r: [0.15, i>0&&i<5 ? (i-1)*Math.PI/2 : 0, 0], s: 1 }} each={i===0 ? (o)=>{o.traverse((n)=>{ if(n.name==='Fan1'||n.name==='Fan2'){ n.rotation.y = 0.7; } });} : undefined} />
          ))}
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};
