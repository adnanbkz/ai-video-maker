import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Pico, buildTexs, useFonts, useImg } from "./PicoLlaveReel";
import { ACC, AMBER } from "./tex";

const BG = "#070B11";

const Cam: React.FC = () => {
  const cam = useThree((s) => s.camera);
  cam.position.set(0.2, 1.2, 5.6);
  cam.lookAt(0, -0.35, 0);
  cam.updateProjectionMatrix();
  return null;
};

// Portada: Pico 2 grande en 3D (ilustración) + título corto. Sin cara ni mascota.
export const PicoLlaveThumb: React.FC = () => {
  const fonts = useFonts();
  const cap = useImg("picollave/github_pico_fido.png");
  const x = useMemo(() => (fonts && cap ? buildTexs(cap) : null), [fonts, cap]);
  return (
    <AbsoluteFill style={{ background: BG }}>
      {x ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 1, 6], fov: 41 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <Cam />
          <color attach="background" args={[BG]} />
          <fog attach="fog" args={[BG, 9, 30]} />
          <ambientLight intensity={0.45} />
          <directionalLight position={[3, 5, 6]} intensity={1.4} color="#FFF1E0" />
          <pointLight position={[-4, 2.5, -3]} intensity={30} color="#4FD6E8" distance={20} />
          <pointLight position={[0, 2.5, 3]} intensity={10} color="#3BE38A" distance={12} />
          <mesh position={[0, 5.5, -16]}>
            <planeGeometry args={[44, 22]} />
            <meshBasicMaterial map={x.sky} fog={false} toneMapped={false} color="#B8C4D0" />
          </mesh>
          <Pico x={x} p2 pos={[0, -0.5, 0.2]} rot={[1.0, -0.45, 0.16]} s={0.6} led={1} glow={1} ring={1} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,11,17,0.92) 0%, rgba(7,11,17,0.0) 42%, rgba(7,11,17,0) 70%, rgba(7,11,17,0.85) 100%)" }} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", fontSize: 104, lineHeight: 1.05, letterSpacing: -2 }}>
        TU LLAVE
        <br />
        DE SEGURIDAD
        <br />
        <span style={{ display: "inline-block", marginTop: 22, background: ACC, color: "#04110F", padding: "4px 26px", borderRadius: 14 }}>POR 5 $</span>
      </div>
      <div style={{ position: "absolute", top: 1480, right: 110, transform: "rotate(-6deg)", background: AMBER, color: "#1A1000", fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 40, padding: "12px 22px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
        RASPBERRY PI PICO 2
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 40, fontFamily: "Inter", fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>Ilustración</div>
    </AbsoluteFill>
  );
};
