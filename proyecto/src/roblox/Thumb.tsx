// Miniatura colorida del reel Roblox (Daud y el PDF de los calzoncillos): Daud de bloques en 3D con cara de susto,
// calzoncillos volando, titular pegatina y mascota. Estilo obligatorio de miniaturas (src/kit/thumb.ts).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { Avatar, Briefs, Look } from "./rbx";

const DAUD: Look = { skin: "#f5cd3a", shirt: "#1c1d22", pants: "#1c1d22", shoes: "#111", design: "suit", hair: "slick", hairC: "#4a2b17", shades: true };

export const RobloxThumb: React.FC = () => {
  const bg = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const b = bg.current!.getContext("2d")!;
      thumbBg(b, PAL.alerta, 1600);
      burst(b, 640, 1250, "255,210,140");
      floorShadow(b, 640, 1760, 560);
      const c = fg.current!.getContext("2d")!;
      sticker(c, 540, 330, "¿QUÉ HARÍAS TÚ?", { size: 58, bg: "#E23B3B", rot: -0.04 });
      headline(
        c,
        [
          { s: "EL JEFE", size: 130, rot: -0.03 },
          { s: "LA HA LIADO", size: 132, color: "#FF5A5A", glow: "rgba(255,80,80,1)", rot: -0.03 },
        ],
        520,
      );
      thumbMascot(c, { x: 190, y: 1890, s: 0.34, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.3 });
      starBurst(c, 880, 1010, 110, "PDF", { rot: 0.12 });
      sparkle(c, 990, 1180, 30);
      sparkle(c, 110, 880, 26);
      thumbFinish(c);
      continueRender(h);
    });
  }, [h]);
  const briefs: [number, number, number, string][] = [
    [-1.35, 0.1, 0.4, "#ff5fa2"], [1.45, -1.1, -0.6, "#3b82f6"], [-1.2, -1.5, 0.9, "#facc15"], [1.3, -2.4, 1.2, "#22c55e"], [-1.5, -2.6, -0.3, "#a855f7"],
  ];
  return (
    <AbsoluteFill>
      <canvas ref={bg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
      <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
        <ambientLight intensity={0.8} />
        <hemisphereLight args={["#fff3e0", "#2a1840", 1.2]} />
        <directionalLight position={[-3, 5, 6]} intensity={2.2} />
        <directionalLight position={[4, 1.5, -3]} intensity={2.0} color="#FFB060" />
        <group scale={1.55} position={[0.35, -2.6, 0]}>
          <Avatar look={DAUD} ry={-0.3} pose={{ face: "shock", mouth: 1, armL: [0, 0, -2.3], armR: [0, 0, 2.3], head: [-0.1, 0.15, 0.05] }} />
        </group>
        {briefs.map(([x, y, r, col], i) => (
          <group key={i} position={[x, y, 1]} scale={1.8}>
            <Briefs p={[0, 0, 0]} r={[r, r * 1.3, r * 0.6]} c={col} />
          </group>
        ))}
      </ThreeCanvas>
      <canvas ref={fg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
