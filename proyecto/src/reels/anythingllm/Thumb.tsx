import React from "react";
import { AbsoluteFill } from "remotion";
import { Escena } from "./AnythingReel";
import { RED } from "./tex";

// Portada: el martillo sobre el router + título corto. Sin cara ni mascota.
export const AnythingThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1A24" }}>
    <Escena noLabels />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.94) 0%, rgba(6,14,20,0.6) 26%, rgba(6,14,20,0) 44%, rgba(6,14,20,0) 80%, rgba(6,14,20,0.7) 100%)" }} />
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", fontSize: 124, lineHeight: 1.04, letterSpacing: -3, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
      IA
      <br />
      <span style={{ display: "inline-block", marginTop: 14, background: RED, textShadow: "none", color: "#1A0306", padding: "4px 30px", borderRadius: 14 }}>SIN INTERNET</span>
    </div>
  </AbsoluteFill>
);
