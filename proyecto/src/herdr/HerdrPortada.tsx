import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// Portada 1080x1920: un visual (el carnero de herdr con las tres IAs) y un título corto. Sin cara, sin subtextos.
const AMBER = "#FFB547";
const Chip: React.FC<{ logo: string; name: string; col: string; filter: string; rot: number }> = ({ logo, name, col, filter, rot }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "18px 30px", borderRadius: 22, background: "#23262E", border: "3px solid rgba(255,255,255,0.12)", boxShadow: "0 20px 50px rgba(0,0,0,0.55)", transform: `rotate(${rot}deg)` }}>
    <Img src={staticFile(logo)} style={{ width: 56, height: 56, filter }} />
    <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 60, color: col }}>{name}</span>
  </div>
);
export const HerdrPortada: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #23242B 0%, #121317 60%, #08090B 100%)" }}>
    <div style={{ position: "absolute", top: 250, width: 1080, textAlign: "center", fontFamily: "Inter", fontWeight: 900, color: "#fff", letterSpacing: -3 }}>
      <div style={{ fontSize: 132, lineHeight: 1.0 }}>3 IAS QUE</div>
      <div style={{ display: "inline-block", marginTop: 18, fontSize: 132, lineHeight: 1.0, background: AMBER, color: "#1A1206", borderRadius: 30, padding: "8px 40px 18px", transform: "rotate(-2deg)" }}>SE HABLAN</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 230, top: 800, width: 460, height: 460, borderRadius: 100, overflow: "hidden", boxShadow: `0 0 90px rgba(255,181,71,0.35), 0 40px 90px rgba(0,0,0,0.7)`, border: `5px solid ${AMBER}` }}>
      <Img src={staticFile("herdr/logo.png")} style={{ width: 460, height: 460 }} />
    </div>
    <div style={{ position: "absolute", left: 50, top: 1330 }}><Chip logo="herdr/claude.svg" name="Claude" col="#D97757" filter="invert(58%) sepia(48%) saturate(900%) hue-rotate(335deg) brightness(95%)" rot={-4} /></div>
    <div style={{ position: "absolute", right: 50, top: 1330 }}><Chip logo="herdr/openai.svg" name="Codex" col="#fff" filter="invert(1)" rot={4} /></div>
    <div style={{ position: "absolute", left: 0, width: 1080, textAlign: "center", top: 1500 }}><Chip logo="herdr/opencode.svg" name="OpenCode" col="#fff" filter="invert(1)" rot={-1} /></div>
  </AbsoluteFill>
);
