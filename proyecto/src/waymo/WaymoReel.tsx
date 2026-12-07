import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { CanvasReel } from "../kit/CanvasReel";
import { LOGOS, LOGO_FILES, SCENES, drawThumb } from "./scenes";
import timing from "../waymo.timing.json";

// Carga los logos (Waymo, Uber, WeRide) antes de dibujar
const loadLogos = () =>
  Promise.all(
    Object.entries(LOGO_FILES).map(
      ([k, f]) =>
        new Promise<void>((res, rej) => {
          if (LOGOS[k]) return res();
          const img = new Image();
          img.onload = () => {
            LOGOS[k] = img;
            res();
          };
          img.onerror = rej;
          img.src = staticFile(f);
        }),
    ),
  );

export const WaymoReel: React.FC = () => {
  const [h] = useState(() => delayRender("logos"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    loadLogos().then(() => {
      setReady(true);
      continueRender(h);
    });
  }, [h]);
  if (!ready) return null;
  return <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/waymo.wav" />;
};

export const WaymoThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat"), loadLogos()]).then(() => {
      drawThumb(ref.current!.getContext("2d")!, 0.6);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
