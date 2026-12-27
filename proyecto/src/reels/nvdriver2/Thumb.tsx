import React from "react";
import { AbsoluteFill } from "remotion";
import { NvdriverScene } from "./NvdriverReel";
import { ACC, AMBER } from "../nvdriver/tex";

// Portada: fotograma 3D de los candados dentro del chip (renderizar en el segundo ~24,8) + título corto.
// Sin cara ni mascota.
export const NvdriverThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1A24" }}>
    <NvdriverScene noLabels />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.95) 0%, rgba(6,14,20,0.55) 34%, rgba(6,14,20,0) 55%, rgba(6,14,20,0) 75%, rgba(6,14,20,0.85) 100%)" }} />
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", fontSize: 108, lineHeight: 1.04, letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
      TU GRÁFICA
      <br />
      TENÍA
      <br />
      <span style={{ display: "inline-block", marginTop: 22, background: "#FF4D5E", color: "#1A0306", padding: "4px 26px", borderRadius: 14 }}>CANDADOS</span>
    </div>
    <div style={{ position: "absolute", top: 1470, right: 90, transform: "rotate(-6deg)", background: AMBER, color: "#1A1000", fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 40, padding: "12px 22px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      NVDRIVER · <span style={{ color: "#0B3B38" }}>CÓDIGO ABIERTO</span>
    </div>
    <div style={{ position: "absolute", top: 1600, left: 90, transform: "rotate(3deg)", background: ACC, color: "#04110F", fontFamily: "Inter", fontWeight: 900, fontSize: 44, padding: "10px 22px", borderRadius: 12 }}>
      HECHO CON IA
    </div>
    <div style={{ position: "absolute", bottom: 40, left: 40, fontFamily: "Inter", fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>Ilustración</div>
  </AbsoluteFill>
);
