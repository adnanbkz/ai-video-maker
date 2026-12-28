// Portada: el gancho (billetes saliendo de la pantalla, cámara acorazada cerrada) con título corto tipo pegatina morado y ámbar.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../../kit/motion";

const st = (size: number, bg: string, color: string, rot: number): React.CSSProperties => ({
  display: "inline-block", padding: "10px 38px 16px", borderRadius: 26, background: bg, color, border: "9px solid #fff", transform: `rotate(${rot}deg)`,
  fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -4, lineHeight: 1.05, boxShadow: "0 18px 44px rgba(0,0,0,0.6)", whiteSpace: "nowrap",
});

export const HackeoPagosThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1A24" }}>
    <Img src={staticFile("hackeopagos/thumb.png")} style={{ width: 1080, height: 1920, filter: "saturate(1.2) contrast(1.06)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(43,12,92,0.75) 0%, rgba(43,12,92,0.12) 38%, rgba(0,0,0,0) 62%, rgba(43,12,92,0.72) 100%)" }} />
    <div style={{ position: "absolute", top: 270, width: 1080, textAlign: "center" }}><span style={st(126, "#6D28D9", "#fff", -3)}>+50 hackeos</span></div>
    <div style={{ position: "absolute", top: 1450, width: 1080, textAlign: "center" }}><span style={st(134, "#FFB020", "#1B0B33", 2)}>0 bancos</span></div>
  </AbsoluteFill>
);
