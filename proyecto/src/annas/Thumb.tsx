import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/800.css";

export const AnnasThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#06101A", overflow: "hidden" }}>
    <Img src={staticFile("annas/sky.jpg")} style={{ position: "absolute", left: -110, top: -140, width: 1300, height: 2200 }} />
    <Img src={staticFile("annas/city_far.png")} style={{ position: "absolute", left: -110, top: -60, width: 1300, height: 2200 }} />
    <Img src={staticFile("annas/city_near.png")} style={{ position: "absolute", left: -110, top: 40, width: 1300, height: 2200 }} />
    <AbsoluteFill style={{ background: "rgba(4,8,12,0.45)" }} />
    <div style={{ position: "absolute", left: 540, top: 1180, transform: "translate(-50%,-50%) rotate(-3deg)", width: 960, borderRadius: 22, overflow: "hidden", border: "2px solid rgba(255,255,255,0.18)", boxShadow: "0 40px 120px rgba(0,0,0,0.8)" }}>
      <Img src={staticFile("annas/home.jpg")} style={{ width: "100%", display: "block", filter: "grayscale(1) brightness(0.5)" }} />
    </div>
    <div style={{ position: "absolute", left: 540, top: 1180, transform: "translate(-50%,-50%) rotate(-10deg)", fontFamily: "'JetBrains Mono'", fontWeight: 800, fontSize: 150, letterSpacing: 6, color: "#FF4D5E", border: "10px solid #FF4D5E", borderRadius: 18, padding: "4px 36px", background: "rgba(6,10,16,0.6)" }}>OFFLINE</div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 118, lineHeight: 1.02, color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>
      HAN CERRADO
      <br />
      <span style={{ background: "#FFB547", color: "#111", padding: "0 22px" }}>ANNA'S ARCHIVE</span>
    </div>
  </AbsoluteFill>
);
