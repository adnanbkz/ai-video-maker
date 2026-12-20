import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World, C, ClaudeMark } from "./WifiReel";

// Portada 1080x1920: un visual (router enfadado en 3D + mascota) y un título corto. Sin cara, sin subtextos.
export const WifiPortada: React.FC = () => {
  const t = 3.2;
  return (
    <AbsoluteFill style={{ background: "#2A0E6B" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.3, 9.6], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World t={t} boca={0} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(30,8,80,0.85) 0%, rgba(30,8,80,0.0) 42%)" }} />
      <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", letterSpacing: -3 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 22, fontSize: 96, background: "#fff", color: "#1C1530", borderRadius: 30, padding: "10px 40px", transform: "rotate(-2deg)" }}>
          <ClaudeMark s={88} /> Claude Code
        </div>
        <div style={{ fontSize: 150, lineHeight: 1.0, marginTop: 34, textShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>ARREGLA</div>
        <div style={{ display: "inline-block", marginTop: 16, fontSize: 150, lineHeight: 1.0, background: C.yellow, color: "#2A0E6B", borderRadius: 34, padding: "8px 46px 20px", transform: "rotate(2deg)" }}>TU WIFI</div>
      </div>
    </AbsoluteFill>
  );
};
