import React from "react";
import { AbsoluteFill } from "remotion";
import { Escena } from "./HumanoReel";
import { ACC } from "./tex";

// Portada: el banco del parque con el hueco libre + título corto. Sin cara de nadie ni mascota.
export const HumanoThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#F0A060" }}>
    <Escena portada />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(48,20,16,0.9) 0%, rgba(48,20,16,0.62) 26%, rgba(48,20,16,0) 44%, rgba(40,18,12,0) 78%, rgba(40,18,12,0.6) 100%)" }} />
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", fontSize: 122, lineHeight: 1.05, letterSpacing: -4, textShadow: "0 6px 30px rgba(30,10,4,0.8)" }}>
      ChatGPT
      <br />
      <span style={{ display: "inline-block", marginTop: 14, background: ACC, textShadow: "none", color: "#2B1B06", padding: "4px 30px", borderRadius: 14 }}>humano 1 día</span>
    </div>
  </AbsoluteFill>
);
