import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { GLB, useGLB } from "../../kit/glb";

const F = ["gpu5090", "gpu3080", "gpu_ventana", "gamingpc", "padlock", "tux"];
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  React.useMemo(() => {
    const p = new THREE.PMREMGenerator(gl);
    scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  return null;
};
export const ModelPreview: React.FC = () => {
  const f = useCurrentFrame();
  const g = F.map((n) => useGLB(`nvdriver2/${n}.glb`));
  return (
    <AbsoluteFill style={{ background: "#0A1A24" }}>
      {g.every(Boolean) ? <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }}>
        <Env />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 5]} intensity={2} />
        {g.map((s, i) => (
          <GLB key={i} scene={s} size={2.2} position={[(i % 2) * 2.8 - 1.4, 2.8 - Math.floor(i / 2) * 2.8, 0]} rotation={[0.3, 0.6 + f * 0.05, 0]} />
        ))}
      </ThreeCanvas> : null}
    </AbsoluteFill>
  );
};
