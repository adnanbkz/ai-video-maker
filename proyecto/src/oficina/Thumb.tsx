// Miniatura colorida del reel Oficina (wifi sin internet): Laura de bloques en 3D con el portátil, icono wifi tachado,
// titular pegatina y mascota. Estilo obligatorio de miniaturas (src/kit/thumb.ts).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { Person } from "./voxel";

const wifi = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  c.save();
  c.translate(x, y);
  c.lineCap = "round";
  for (const [r, lw, col] of [
    [s, 0.2 * s + 16, "#1A1030"],
    [s, 0.2 * s, "#FFF3D6"],
  ] as const) {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.arc(0, 0, r * (0.35 + k * 0.32), -Math.PI * 0.75, -Math.PI * 0.25);
      c.lineWidth = lw * 0.55;
      c.strokeStyle = col;
      c.stroke();
    }
    c.beginPath();
    c.arc(0, -4, s * 0.09 + (col === "#1A1030" ? 8 : 0), 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  // aspa roja
  c.translate(s * 0.55, -s * 0.15);
  c.beginPath();
  c.arc(0, 0, s * 0.3, 0, Math.PI * 2);
  c.fillStyle = "#E23B3B";
  c.fill();
  c.lineWidth = 12;
  c.strokeStyle = "#1A1030";
  c.stroke();
  c.beginPath();
  c.moveTo(-s * 0.13, -s * 0.13);
  c.lineTo(s * 0.13, s * 0.13);
  c.moveTo(s * 0.13, -s * 0.13);
  c.lineTo(-s * 0.13, s * 0.13);
  c.lineWidth = 22;
  c.strokeStyle = "#fff";
  c.stroke();
  c.restore();
};

const LAURA = { skin: "#e9b48c", hair: "#5a2f1c", shirt: "#c4473a", pants: "#2c3446", long: true, lanyard: true };

export const OficinaThumb: React.FC = () => {
  const bg = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const b = bg.current!.getContext("2d")!;
      thumbBg(b, PAL.alerta, 1600);
      burst(b, 700, 1250, "255,210,140");
      floorShadow(b, 760, 1735, 520);
      const c = fg.current!.getContext("2d")!;
      sticker(c, 540, 330, "¿QUÉ HARÍAS TÚ?", { size: 58, bg: "#E23B3B", rot: -0.04 });
      headline(
        c,
        [
          { s: "CONECTADO...", size: 118, rot: -0.03 },
          { s: "SIN INTERNET", size: 140, color: "#FF5A5A", glow: "rgba(255,80,80,1)", rot: -0.03 },
        ],
        510,
      );
      wifi(c, 270, 1180, 230);
      thumbMascot(c, { x: 190, y: 1890, s: 0.34, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.3 });
      starBurst(c, 900, 900, 105, "169.254", { rot: 0.12 });
      sparkle(c, 990, 1150, 30);
      sparkle(c, 110, 860, 26);
      thumbFinish(c);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={bg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
      <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
        <ambientLight intensity={0.7} />
        <hemisphereLight args={["#fff3e0", "#2a1840", 1.1]} />
        <directionalLight position={[-3, 5, 6]} intensity={2.2} />
        <directionalLight position={[4, 1.5, -3]} intensity={2.0} color="#FFB060" />
        <group scale={1.75} position={[0.75, -2.85, 0]}>
          <Person look={LAURA} ry={-0.35} holding="laptop" pose={{ armL: [-0.75, 0, 0.15], armR: [-0.75, 0, -0.15], mouth: 1, surprise: 1, head: [0.05, -0.15, 0] }} />
        </group>
      </ThreeCanvas>
      <canvas ref={fg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
