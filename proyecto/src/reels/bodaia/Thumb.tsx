import React from "react";
import { AbsoluteFill } from "remotion";
import { Escena } from "./BodaReel";
import { ACC } from "./tex";

// Portada: la boda bajo el arco + título corto. Sin cara ni mascota.
export const BodaThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1A24" }}>
    <Escena noLabels />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.94) 0%, rgba(6,14,20,0.6) 24%, rgba(6,14,20,0) 40%, rgba(6,14,20,0) 80%, rgba(6,14,20,0.7) 100%)" }} />
    <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", fontSize: 124, lineHeight: 1.04, letterSpacing: -3, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
      17 IA
      <br />
      <span style={{ display: "inline-block", marginTop: 14, background: ACC, textShadow: "none", color: "#1A1203", padding: "4px 30px", borderRadius: 14 }}>UNA BODA</span>
    </div>
  </AbsoluteFill>
);
