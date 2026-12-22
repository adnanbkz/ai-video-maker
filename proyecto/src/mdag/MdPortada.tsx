import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World, C, useFonts } from "./MdReel";

// Portada 1080x1920: los tres documentos en 3D + título corto. Sin cara, sin subtextos.
export const MdPortada: React.FC = () => {
  const fonts = useFonts();
  const t = 3.9;
  return (
    <AbsoluteFill style={{ background: "#0E0B0A" }}>
      {fonts && (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.05, 10.6], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World t={t} boca={0} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.92) 0%, rgba(10,7,6,0.6) 30%, rgba(10,7,6,0) 48%)" }} />
      <div style={{ position: "absolute", top: 170, width: 1080, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", letterSpacing: -3 }}>
        <div style={{ fontSize: 120, lineHeight: 1.0 }}>¿POR QUÉ</div>
        <div style={{ display: "inline-block", marginTop: 22, fontSize: 190, lineHeight: 1.0, background: C.claude, color: "#fff", borderRadius: 34, padding: "4px 46px 22px", transform: "rotate(-2deg)", fontFamily: "'JetBrains Mono'", fontWeight: 800, letterSpacing: -6 }}>.md?</div>
      </div>
    </AbsoluteFill>
  );
};
