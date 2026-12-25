// Portada: el primer fotograma de Blender (título 3D + portátil con la oferta real) y el sueldo en una caja de selección.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../../kit/motion";

const AMBER = "#FFB547";
const C: React.FC<{ x: string; y: string }> = ({ x, y }) => (
  <div style={{ position: "absolute", [x]: -10, [y]: -10, width: 16, height: 16, borderRadius: 8, background: "#fff", border: `3px solid ${AMBER}` } as React.CSSProperties} />
);

export const FDEThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1A24" }}>
    <Img src={staticFile("fde/plate/f0001.png")} style={{ width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.75) 100%)" }} />
    <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 62, color: "#fff", letterSpacing: -1, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
      El trabajo más caliente
    </div>
    <div style={{ position: "absolute", top: 1330, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", padding: "6px 26px", outline: `4px solid ${AMBER}`, background: "rgba(7,18,26,0.95)", fontFamily: SANS, fontWeight: 900, fontSize: 92, letterSpacing: -3, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
        hasta <span style={{ color: AMBER }}>325.000 $</span>/año
        <C x="left" y="top" />
        <C x="right" y="top" />
        <C x="left" y="bottom" />
        <C x="right" y="bottom" />
      </div>
    </div>
  </AbsoluteFill>
);
