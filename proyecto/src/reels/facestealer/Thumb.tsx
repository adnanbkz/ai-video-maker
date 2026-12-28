import React from "react";
import { AbsoluteFill } from "remotion";
import { Escena } from "./FaceReel";
import { RED } from "./tex";

// Portada: la sudadera vacía con la careta del amigo + título corto. Sin cara de Adnan ni mascota.
export const FaceThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1A24" }}>
    <Escena noLabels />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.94) 0%, rgba(6,14,20,0.55) 26%, rgba(6,14,20,0) 44%, rgba(6,14,20,0) 80%, rgba(6,14,20,0.7) 100%)" }} />
    <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", fontSize: 128, lineHeight: 1.04, letterSpacing: -4, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
      NO ES
      <br />
      <span style={{ display: "inline-block", marginTop: 14, background: RED, textShadow: "none", color: "#1A0306", padding: "4px 30px", borderRadius: 14 }}>TU AMIGO</span>
    </div>
  </AbsoluteFill>
);
