import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World, C, T } from "./TraceReel";

// Portada 1080x1920: el botón de descargar con el sello de multa encima y un título corto. Sin cara, sin subtextos.
export const TracePortada: React.FC = () => {
  const t = Math.min(T.diez + 0.7, T.pues - 0.1);
  return (
    <AbsoluteFill style={{ background: "#0E0B0A" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.3, 11], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.92) 0%, rgba(10,7,6,0.0) 42%)" }} />
      <div style={{ position: "absolute", top: 330, width: 1080, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", letterSpacing: -3 }}>
        <div style={{ fontSize: 120, lineHeight: 1.0, textShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>¿MULTA POR</div>
        <div style={{ display: "inline-block", marginTop: 20, fontSize: 120, lineHeight: 1.0, background: C.qwen, color: "#fff", borderRadius: 30, padding: "8px 44px 18px", transform: "rotate(-2deg)" }}>BAJAR UNA IA?</div>
      </div>
    </AbsoluteFill>
  );
};
