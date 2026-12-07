import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { PAL, burst, curvyArrow, floorShadow, headline, sparkle, starBurst, sticker, thumbBg, thumbFinish, thumbMascot } from "../kit/thumb";
import { Carti } from "./SwitchReel";

// Miniatura colorida: el cartucho salta de la Switch a un iPhone. "JUEGOS DE SWITCH / EN TU IPHONE".
export const SwitchThumb: React.FC = () => {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
      const b = back.current!.getContext("2d")!;
      thumbBg(b, PAL.dusk, 1500);
      burst(b, 640, 1150, PAL.dusk.burst);
      floorShadow(b, 330, 1560, 460);
      floorShadow(b, 800, 1500, 300);
      curvyArrow(b, [330, 1150], [640, 930], [380, 880]);
      const f = front.current!.getContext("2d")!;
      sticker(f, 540, 330, "SIN EMULADOR", { size: 58, bg: "#e23b4a", rot: -0.04 });
      headline(
        f,
        [
          { s: "JUEGOS DE SWITCH", size: 104, rot: -0.03 },
          { s: "EN TU IPHONE", size: 132, color: "#7ff3f0", glow: "rgba(20,211,214,1)", rot: -0.03 },
        ],
        470,
      );
      starBurst(f, 900, 1660, 120, "60 FPS", { rot: 0.12 });
      thumbMascot(f, { x: 170, y: 1800, s: 0.4, talk: 1, look: [0.7, -0.6], armR: 0.2, armL: 1.3 });
      sparkle(f, 990, 1000, 30);
      sparkle(f, 90, 1250, 26);
      sparkle(f, 560, 880, 22);
      thumbFinish(f);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={back} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
      <Img src={staticFile("refs/switch/switch_docked_t.png")} style={{ position: "absolute", left: 20, top: 1250, width: 620, transform: "rotate(-6deg)", filter: "drop-shadow(0 20px 0 #12081a) drop-shadow(0 30px 40px rgba(0,0,0,0.5))" }} />
      <div style={{ position: "absolute", left: 640, top: 780, width: 330, transform: "rotate(9deg)" }}>
        <div style={{ position: "absolute", left: -120, top: -120, width: 570, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(20,211,214,0.55), transparent 65%)" }} />
        <Img src={staticFile("refs/switch/iphone15pro.png")} style={{ width: 330, position: "relative" }} />
        <div style={{ position: "absolute", left: 22, top: 22, width: 286, height: 630, borderRadius: 40, background: "linear-gradient(160deg, #3B2D7A, #14D3D6)" }} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 900, transform: "rotate(-14deg)" }}>
        <Carti s={1.45} mood="wow" arms={1} />
      </div>
      <canvas ref={front} width={1080} height={1920} style={{ position: "absolute", width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
