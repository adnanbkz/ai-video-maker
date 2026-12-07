// Miniatura YouTube 1280×720 clickbait: "SE ACABÓ EL MUNDO GAMING!" (2026-11-15)
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GEST, mascot } from "../kit/mascota";

const MONTS = "Montserrat, Inter, sans-serif";

const Burst: React.FC = () => {
  const rays = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      {rays.map((i) => {
        const a0 = (i / 28) * Math.PI * 2;
        const a1 = a0 + Math.PI / 28;
        const cx = 360, cy = 300, R = 1600;
        return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`} fill="rgba(255,220,120,0.10)" />;
      })}
    </svg>
  );
};

const Stroke: React.FC<{ text: string; size: number; color: string; rot?: number; stroke?: number }> = ({ text, size, color, rot = 0, stroke = 14 }) => (
  <div style={{ position: "relative", fontFamily: MONTS, fontWeight: 900, fontSize: size, lineHeight: 0.95, transform: `rotate(${rot}deg)`, letterSpacing: -1 }}>
    <div style={{ position: "absolute", inset: 0, color: "#140a1e", WebkitTextStroke: `${stroke}px #140a1e`, transform: "translate(6px,8px)" }}>{text}</div>
    <div style={{ position: "absolute", inset: 0, color, WebkitTextStroke: `${stroke}px #140a1e` }}>{text}</div>
    <div style={{ position: "relative", color }}>{text}</div>
  </div>
);

const MiniM: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const s = 0.27;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 10, s, t: 0.4, talk: 1, blink: false, aura: 0.6, look: [-0.6, -0.3], ...GEST.cheer(0.15) });
  });
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", right: 14, bottom: 0, transform: "scaleX(-1) rotate(4deg)" }} />;
};

export const GamingThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(135deg,#3b0f5c 0%,#8a1238 45%,#ff6a1a 100%)", overflow: "hidden" }}>
    <Burst />
    {/* ciudad/brillo desenfocado */}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 45%, rgba(255,190,90,0.45), transparent 45%)" }} />
    {/* Adnan recortado */}
    <Img src={staticFile("gaming/face62_cut.png")} style={{ position: "absolute", left: -330, top: 10, height: 760, filter: "brightness(1.35) contrast(1.12) saturate(1.1) drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }} />
    {/* RAM con precio */}
    <div style={{ position: "absolute", left: 560, top: 485, width: 310, height: 190, borderRadius: 18, overflow: "hidden", transform: "rotate(-6deg)", boxShadow: "0 0 0 7px #fff, 0 20px 40px rgba(0,0,0,0.5)" }}>
      <Img src={staticFile("gaming/crucial_pcgamer_og.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <div style={{ position: "absolute", left: 770, top: 440, transform: "rotate(8deg)", padding: "8px 22px", background: "#e0312b", borderRadius: 16, border: "6px solid #fff", boxShadow: "0 12px 26px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 64, color: "#fff", lineHeight: 1 }}>300$</div>
    </div>
    {/* flecha subida */}
    <svg width={130} height={150} viewBox="0 0 130 150" style={{ position: "absolute", left: 905, top: 500, transform: "rotate(18deg)" }}>
      <path d="M65 5 L125 70 H88 V145 H42 V70 H5 Z" fill="#ff2a2a" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
    </svg>
    {/* titular */}
    <div style={{ position: "absolute", left: 520, top: 28, width: 740 }}>
      <Stroke text="SE ACABÓ EL" size={92} color="#FFF4D6" rot={-3} />
      <div style={{ height: 12 }} />
      <Stroke text="MUNDO" size={150} color="#FFF4D6" rot={-3} />
      <div style={{ height: 6 }} />
      <Stroke text="GAMING!" size={150} color="#ff3b30" rot={-3} stroke={16} />
    </div>
    <MiniM />
    <div style={{ position: "absolute", left: 24, bottom: 16, fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 28, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>noticiasde<span style={{ color: "#14D3D6" }}>.ia</span></div>
  </AbsoluteFill>
);
