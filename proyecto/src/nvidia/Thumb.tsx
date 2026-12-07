import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import * as THREE from "three";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { useGLB } from "../fijo/glb";
import { GLBX, PX, PY } from "./glbx";

// Miniatura colorida: RTX 5090 + Steam Deck en 3D, titular pegatina y mascota.
const gpuTweak = (m: THREE.Mesh) => {
  const mat = m.material as THREE.MeshStandardMaterial;
  if (mat.color) mat.color.multiplyScalar(1.8);
  mat.metalness = 0.6;
  mat.roughness = 0.35;
};

export const NvidiaThumb: React.FC = () => {
  const bg = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  const gpu = useGLB("modelos3d/nvidia/gpu5090.glb");
  const deck = useGLB("modelos3d/nvidia/steamdeck.glb");
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const b = bg.current!.getContext("2d")!;
      thumbBg(b, PAL.dusk, 1500);
      burst(b, 540, 1150, "160,255,80");
      floorShadow(b, 540, 1520, 560);
      const c = fg.current!.getContext("2d")!;
      sticker(c, 540, 330, "CONFIRMADO POR VALVE", { size: 52, bg: "#5aa000", rot: -0.04 });
      headline(
        c,
        [
          { s: "NVIDIA LLEGA", size: 120, rot: -0.03 },
          { s: "A STEAMOS", size: 140, color: "#b6ff5a", glow: "rgba(118,185,0,1)", rot: -0.03 },
        ],
        480,
      );
      thumbMascot(c, { x: 190, y: 1800, s: 0.42, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      starBurst(c, 890, 1620, 120, "¿ADIÓS WINDOWS?", { rot: 0.1 });
      sparkle(c, 990, 1050, 30);
      sparkle(c, 90, 1250, 26);
      sparkle(c, 760, 880, 22);
      thumbFinish(c);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={bg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
      {gpu && deck ? (
        <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
          <ambientLight intensity={0.6} />
          <hemisphereLight args={["#fff3e0", "#2a1840", 1]} />
          <directionalLight position={[-3, 5, 6]} intensity={2.6} />
          <directionalLight position={[4, 1.5, -3]} intensity={3.5} color="#9BFF3A" />
          <directionalLight position={[-4, -1, -3]} intensity={2.4} color="#66C0F4" />
          <GLBX scene={gpu} size={3.4} pose={{ p: [PX(520), PY(1130), 0], r: [0.25, -0.35, 0.08], s: 1 }} tweak={gpuTweak} />
          <GLBX scene={deck} size={2.2} pose={{ p: [PX(700), PY(1420), 1], r: [0.15, -0.45, -0.1], s: 1 }} />
        </ThreeCanvas>
      ) : null}
      <canvas ref={fg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
