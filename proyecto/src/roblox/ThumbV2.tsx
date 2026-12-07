import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "@fontsource/montserrat/900.css";
const INK = "#14161c";
const outline = `-4px -4px 0 ${INK}, 4px -4px 0 ${INK}, -4px 4px 0 ${INK}, 4px 4px 0 ${INK}, 0 8px 0 ${INK}`;
export const RobloxThumbV2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("rbx2/thumb_alerta.png")} style={{ position: "absolute", width: 1080, height: 1920, filter: "saturate(1.2)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,24,0.95) 0%, rgba(10,14,24,0.85) 28%, rgba(10,14,24,0) 48%)" }} />
    <div style={{ position: "absolute", left: 60, top: 170 }}>
      <span style={{ background: "#e0302c", color: "#fff", fontFamily: "Montserrat", fontWeight: 900, fontSize: 52, padding: "10px 26px", borderRadius: 14, border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}` }}>¿QUÉ HARÍAS TÚ?</span>
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, fontFamily: "Montserrat", fontWeight: 900, fontSize: 132, lineHeight: 1.0, color: "#fff", textShadow: outline }}>
      EL JEFE <span style={{ color: "#FFD43B" }}>LA HA LIADO</span>
    </div>
    <div style={{ position: "absolute", left: 60, bottom: 120, width: 520, height: 620, borderRadius: 30, overflow: "hidden", border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, transform: "rotate(-4deg)" }}>
      <Img src={staticFile("rbx2/thumb_daud.png")} style={{ width: 620, marginLeft: -50, marginTop: -260 }} />
    </div>
    <Img src={staticFile("mascota/mascota_transparente.png")} style={{ position: "absolute", right: 40, bottom: 110, width: 360 }} />
  </AbsoluteFill>
);
