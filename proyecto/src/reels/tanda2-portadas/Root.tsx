// Recortes con transparencia para las miniaturas de la tanda 2. Fotograma 0: botón STOP, 1: robots, 2: icono T3 y ficha Claude, 3: candado que caduca.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import { GLB, useGLB } from "../../kit/glb";
import { Env, canvasTex, useImgs } from "../../kit/speedy3d";
import { Tile, txt } from "../../kit/escenas3d";

const IC = "apple-claude/icono.png";
const Cut: React.FC = () => {
  const f = useCurrentFrame(), stop = useGLB("modelos3d/stop.glb"), bot = useGLB("modelos3d/police.glb"), lock = useGLB("modelos3d/padlock.glb"), im = useImgs([IC]);
  const m = useMemo(() => im ? {
    stop: canvasTex(840, 360, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 840, 360); txt(c, "STOP", 420, 300, 240, "#14181C", 900); }),
    icon: canvasTex(512, 512, (c) => { c.beginPath(); c.roundRect(0, 0, 512, 512, 116); c.clip(); c.drawImage(im[IC], 0, 0, 512, 512); }),
    cl: canvasTex(900, 300, (c) => { c.fillStyle = "#E8835F"; c.fillRect(0, 0, 900, 300); txt(c, "Claude", 450, 215, 210, "#1F0F08", 900); }),
    cad: canvasTex(1000, 330, (c) => { c.strokeStyle = "#FF3B52"; c.lineWidth = 22; c.fillStyle = "#3C050E"; c.beginPath(); c.roundRect(16, 16, 968, 298, 34); c.fill(); c.stroke(); txt(c, "CADUCA", 500, 232, 210, "#FF5468", 900); }) } : null, [im]);
  return <AbsoluteFill>{stop && bot && lock && m ? (
    <ThreeCanvas width={1400} height={1500} camera={{ position: [0, 0, 9], fov: 41 }} gl={{ alpha: true }}>
      <Env i={0.7} /><ambientLight intensity={0.5} /><directionalLight position={[3, 5, 7]} intensity={2} />
      {f === 0 ? <group rotation={[0.72, Math.PI / 2 + 0.25, 0]} position={[0, 0.1, 0]}><GLB scene={stop} size={3.9} tweak={(x) => { const q = x.material as THREE.MeshStandardMaterial; q.envMapIntensity = 0.4; q.color.multiplyScalar(0.72); }} /><mesh position={[-0.352 * 3.9, 0.058 * 3.9, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}><planeGeometry args={[0.42 * 3.9, 0.18 * 3.9]} /><meshStandardMaterial map={m.stop} color="#C9CCCF" roughness={0.6} polygonOffset polygonOffsetFactor={-4} /></mesh></group> : null}
      {f === 1 ? ([[0, -1.0, 1.2, 2.3], [-1.35, -0.35, 0.1, 1.9], [1.35, -0.35, 0.1, 1.9], [0, 0.45, -0.6, 1.8], [-1.75, 0.95, -1.4, 1.6], [1.75, 0.95, -1.4, 1.6], [0, 1.75, -2, 1.5]] as number[][]).map((p, i) => <group key={i} position={[p[0], p[1], p[2]]} rotation={[0, 0.35 - p[0] * 0.15, 0]}><GLB scene={bot} size={p[3]} /></group>) : null}
      {f === 2 ? <><Tile w={2.9} h={2.9} d={0.5} r={0.25} map={m.icon} side="#050608" p={[0.1, 0.35, 0]} rot={[0, -0.35, 0.08]} /><Tile w={3.5} h={1.17} map={m.cl} side="#9A4A2C" p={[-0.05, -1.45, 1]} rot={[0, 0.15, -0.09]} /></> : null}
      {f === 3 ? <><group position={[0, -1.5, 0]}><GLB scene={lock} size={7.2} position={[0, 0, 0]} tweak={(x) => { if (/^Key/.test(x.name)) x.visible = false; }} /></group><Tile w={3.7} h={1.22} d={0.12} map={m.cad} side="#5A1220" p={[0, -0.35, 1.3]} rot={[0, 0, -0.14]} /></> : null}
    </ThreeCanvas>) : null}</AbsoluteFill>;
};
export const RemotionRoot: React.FC = () => <Composition id="Cut" component={Cut} width={1400} height={1500} fps={1} durationInFrames={4} />;
