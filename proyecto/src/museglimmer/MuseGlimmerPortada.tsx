import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World, C } from "./MuseGlimmerReel";

// Portada 1080x1920: un visual (portátil 3D con el logo de Meta entrando) y un título corto. Sin cara, sin subtextos.
export const MuseGlimmerPortada: React.FC = () => {
  const t = 1.6;
  return (
    <AbsoluteFill style={{ background: "#0E0B0A" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.3, 11], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.9) 0%, rgba(10,7,6,0.0) 45%)" }} />
      <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", letterSpacing: -3 }}>
        <div style={{ display: "inline-block", fontSize: 96, background: "#fff", color: C.meta, borderRadius: 30, padding: "10px 40px", transform: "rotate(-2deg)" }}>La IA de Meta</div>
        <div style={{ fontSize: 140, lineHeight: 1.0, marginTop: 34, textShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>EN TU</div>
        <div style={{ display: "inline-block", marginTop: 16, fontSize: 140, lineHeight: 1.0, background: C.yellow, color: "#1C1530", borderRadius: 34, padding: "8px 46px 20px", transform: "rotate(2deg)" }}>ORDENADOR</div>
      </div>
    </AbsoluteFill>
  );
};
