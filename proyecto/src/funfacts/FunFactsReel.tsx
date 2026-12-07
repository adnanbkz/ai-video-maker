import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { CanvasReel } from "../kit/CanvasReel";
import { SCENES, drawThumb } from "./scenes";
import timing from "../funfacts.timing.json";

export const FunFactsReel: React.FC = () => <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/funfacts.wav" />;

export const FunFactsThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("900 60px Montserrat"), document.fonts.load("800 60px Montserrat")]).then(() => {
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
