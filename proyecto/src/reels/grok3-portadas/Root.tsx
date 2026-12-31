// Recortes con transparencia para las miniaturas (tools/portada) de los 3 reels de Grok. Fotograma 0: iPhone, 1: encapuchado con móvil, 2: torre de sesiones.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/jetbrains-mono/700.css";
import { GLB, useGLB } from "../../kit/glb";
import { Env, canvasTex, useImgs } from "../../kit/speedy3d";
import { Tower } from "../historialclaude/HistorialclaudeReel";

const J = "codexiphone/juego/030.jpg";
const Cut: React.FC = () => {
  const f = useCurrentFrame();
  const phone = useGLB("modelos3d/iphone18promax.glb"), cloak = useGLB("modelos3d/cloak2.glb"), im = useImgs([J]);
  const mat = useMemo(() => { if (!im) return null; const x = canvasTex(620, 1348, (c) => c.drawImage(im[J], 0, 0, 620, 1348)); x.flipY = false; return new THREE.MeshBasicMaterial({ map: x, toneMapped: false }); }, [im]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1A2130", roughness: 0.7 }), []);
  return (
    <AbsoluteFill>
      {phone && cloak && mat ? (
        <ThreeCanvas width={1400} height={1700} camera={{ position: [0, f === 2 ? 1.6 : 0, 9], fov: 32 }} gl={{ alpha: true }}>
          <Env i={0.8} /><ambientLight intensity={0.6} /><directionalLight position={[3, 5, 7]} intensity={2.2} />
          {f === 0 ? <group rotation={[0, -0.35, 0.06]}><GLB scene={phone} size={4.6} tweak={(m: THREE.Mesh) => { if ((m.material as THREE.Material).name === "COLOUR_Cherry_Screen") m.material = mat; }} /></group> : null}
          {f === 1 ? <group><GLB scene={cloak} size={4.7} rotation={[0, Math.PI + 0.25, 0]} tweak={(m: THREE.Mesh) => { m.material = dark; }} /><pointLight position={[3, 2, -2]} intensity={140} color="#FF4D5E" /><pointLight position={[-3, 1.5, -2]} intensity={120} color="#5AD1E6" /></group> : null}
          {f === 2 ? <group><Tower t={0} at={[-0.3, -1.05, 1.5]} n={7} disc={(k) => ({ col: k > 4 ? "#FF5A6A" : "#4DA3FF", hot: k > 4, out: k === 6 ? 0.75 : k === 5 ? 0.25 : 0 })} /></group> : null}
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Cut" component={Cut} width={1400} height={1700} fps={1} durationInFrames={3} />;
