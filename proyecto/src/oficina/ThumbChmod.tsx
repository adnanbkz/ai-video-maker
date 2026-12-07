// Miniatura del quiz de oficina ep3 (chmod 777): Marc de bloques asustado, terminal con el comando,
// titular pegatina y mascota. Estilo obligatorio de miniaturas (src/kit/thumb.ts).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { Person } from "./voxel";

const terminal = (c: CanvasRenderingContext2D, x: number, y: number) => {
  c.save();
  c.translate(x, y);
  c.rotate(-0.05);
  c.fillStyle = "#1A1030";
  c.fillRect(-14, -14, 600, 250);
  c.fillStyle = "#0f1218";
  c.fillRect(0, 0, 572, 222);
  c.fillStyle = "#2a2f3d";
  c.fillRect(0, 0, 572, 40);
  ["#E23B3B", "#F2C230", "#2E8B3E"].forEach((col, i) => { c.beginPath(); c.arc(26 + i * 30, 20, 9, 0, Math.PI * 2); c.fillStyle = col; c.fill(); });
  c.font = "800 50px Montserrat";
  c.fillStyle = "#8b95a7";
  c.fillText("$", 24, 112);
  c.fillStyle = "#FF6B6B";
  c.fillText("sudo chmod -R", 66, 112);
  c.font = "800 34px Montserrat";
  c.fillStyle = "#F2C230";
  c.font = "900 60px Montserrat";
  c.fillText("777 /", 66, 186);
  c.restore();
};

const MARC = { skin: "#efc39d", hair: "#7a5a3a", shirt: "#e9ecf2", pants: "#2a2f3d", glasses: true };

export const ChmodThumb: React.FC = () => {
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
      sticker(c, 540, 330, "¿PERMISOS PARA TODO?", { size: 58, bg: "#E23B3B", rot: -0.04 });
      headline(
        c,
        [
          { s: "TU JEFE Y", size: 124, rot: -0.03 },
          { s: "EL CHMOD 777", size: 120, color: "#FF5A5A", glow: "rgba(255,80,80,1)", rot: -0.03 },
        ],
        510,
      );
      terminal(c, 60, 830);
      thumbMascot(c, { x: 190, y: 1890, s: 0.34, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.3 });
      starBurst(c, 920, 1500, 100, "LINUX", { rot: 0.12 });
      sparkle(c, 990, 1150, 30);
      sparkle(c, 110, 1250, 26);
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
        <group scale={1.6} position={[0.85, -3.55, 0]}>
          <Person look={MARC} ry={-0.35} pose={{ armL: [-1.4, 0, 0.7], armR: [-1.4, 0, -0.7], mouth: 1, surprise: 1, head: [0.05, -0.15, 0] }} />
        </group>
      </ThreeCanvas>
      <canvas ref={fg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
