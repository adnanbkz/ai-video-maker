import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { useGLB } from "../fijo/glb";
import { GLBX, PX, PY } from "../nvidia/glbx";

// Miniatura Quick Sort (2026-11-10): capibara grande (coral, mayor), pequeña (turquesa, menor) y la del pivote (dorada).
const CAPIS: { v: number; x: number; y: number; size: number; bg: string; st: string; fg: string }[] = [
  { v: 8, x: 245, y: 1170, size: 2.8, bg: "#FF7A5C", st: "#7A2414", fg: "#fff" },
  { v: 2, x: 548, y: 1370, size: 1.3, bg: "#2EC9D6", st: "#0B4E57", fg: "#fff" },
  { v: 5, x: 850, y: 1270, size: 2.05, bg: "#FFC93A", st: "#7A4A00", fg: "#3A2200" },
];

export const QuickThumb: React.FC = () => {
  const bg = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  const capi = useGLB("modelos3d/capibaras/capibara.glb");
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const b = bg.current!.getContext("2d")!;
      thumbBg(b, PAL.dusk, 1560);
      burst(b, 540, 1250, "255,220,120");
      floorShadow(b, 540, 1640, 640);
      const c = fg.current!.getContext("2d")!;
      sticker(c, 540, 330, "CON CAPIBARAS", { size: 56, bg: "#E23B3B", rot: -0.04 });
      headline(
        c,
        [
          { s: "ASÍ FUNCIONA", size: 112, rot: -0.03 },
          { s: "QUICK SORT", size: 160, color: "#14D3D6", glow: "rgba(20,211,214,1)", rot: -0.03 },
        ],
        500,
      );
      // números en la barriga
      CAPIS.forEach(({ v, x, y, size, bg, st, fg }) => {
        const r = 34 + size * 8;
        const by = y + size * 70;
        c.beginPath();
        c.arc(x, by, r, 0, Math.PI * 2);
        c.fillStyle = bg;
        c.fill();
        c.lineWidth = 8;
        c.strokeStyle = st;
        c.stroke();
        c.fillStyle = fg;
        c.font = `900 ${Math.round(r * 1.35)}px Montserrat`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(v), x, by + r * 0.08);
      });
      sticker(c, 850, 905, "PIVOTE", { size: 50, bg: "#FFC93A", fg: "#3A2200", rot: 0.06 });
      curvyArrow(c, [560, 1290], [330, 1060], [470, 1120], "#2EC9D6", 16);
      thumbMascot(c, { x: 170, y: 1880, s: 0.36, talk: 1, look: [0.8, -0.6], armR: 0.2, armL: 1.3 });
      starBurst(c, 890, 1700, 110, "¿SABÍAS ESTO?", { rot: 0.1 });
      sparkle(c, 990, 1020, 30);
      sparkle(c, 90, 1100, 26);
      thumbFinish(c);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={bg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
      {capi ? (
        <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 9], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
          <ambientLight intensity={0.6} />
          <hemisphereLight args={["#fff3e0", "#2a1840", 1.1]} />
          <directionalLight position={[-3, 5, 6]} intensity={2.4} />
          <directionalLight position={[4, 1.5, -3]} intensity={2.2} color="#FFB060" />
          {CAPIS.map(({ v, x, y, size }) => (
            <GLBX key={v} scene={capi} size={size} pose={{ p: [PX(x), PY(y), 0], r: [0.05, 0, 0], s: 1 }} />
          ))}
        </ThreeCanvas>
      ) : null}
      <canvas ref={fg} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
