// Miniatura colorida del reel fijo vs móvil: los dos modelos 3D de Adnan con flecha, mascota y titular pegatina
import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { Cam } from "../iphoneduo/layers3d";
import { GLB, IPHONE, PHONE, useGLB } from "./glb";

const useCanvas = (draw: (c: CanvasRenderingContext2D) => void) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      draw(ref.current!.getContext("2d")!);
      continueRender(h);
    });
  }, [h]);
  return ref;
};

export const FijoThumb: React.FC = () => {
  const phone = useGLB(PHONE);
  const iphone = useGLB(IPHONE);
  const back = useCanvas((ctx) => {
    thumbBg(ctx, PAL.dusk, 1480);
    burst(ctx, 540, 1100, PAL.dusk.burst);
    floorShadow(ctx, 300, 1400, 280);
    floorShadow(ctx, 800, 1430, 200);
  });
  const front = useCanvas((ctx) => {
    curvyArrow(ctx, [380, 900], [700, 880], [540, 780]);
    starBurst(ctx, 920, 760, 100, "SIN LUZ", { rot: 0.12 });
    thumbMascot(ctx, { x: 540, y: 1690, s: 0.38, talk: 1, look: [0.2, -0.8], armR: 0.15, armL: 1.25 });
    sparkle(ctx, 110, 1250, 30);
    sparkle(ctx, 990, 1300, 26);
    sticker(ctx, 540, 330, "SE VA LA LUZ…", { size: 46, bg: "#e23b4a", rot: -0.04 });
    headline(
      ctx,
      [
        { s: "FIJO vs", size: 150, rot: -0.03 },
        { s: "MÓVIL", size: 170, color: "#dffffb", glow: "rgba(40,230,220,1)", rot: -0.03 },
      ],
      385,
    );
    thumbFinish(ctx);
  });
  return (
    <AbsoluteFill>
      <canvas ref={back} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
      {phone && iphone ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
          <ambientLight intensity={0.7} color="#ffe2c4" />
          <hemisphereLight args={["#ffd9b0", "#2a1840", 0.8]} />
          <directionalLight position={[-3, 5, 5]} intensity={2.6} color="#fff0dc" />
          <directionalLight position={[4, 1, -4]} intensity={1.6} color="#40e0e4" />
          <Cam pos={[0, 0.8, 10]} look={[0, -0.6, 0]} fov={34} />
          <group position={[-1.15, -1.3, 0]} rotation={[0.35, 0.5, 0]}>
            <GLB scene={phone} size={2.3} />
          </group>
          <group position={[1.05, -0.95, 0]} rotation={[0.05, -0.35, -0.12]}>
            <GLB scene={iphone} size={1.95} />
          </group>
        </ThreeCanvas>
      ) : null}
      <canvas ref={front} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
