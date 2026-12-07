import { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { IMG, REFS } from "./scenes";
import { drawThumb } from "./thumb";

export const InfluencersThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("miniatura"));
  useLayoutEffect(() => {
    Promise.all([
      ...REFS.map((k) => new Promise<void>((ok) => {
        const im = new Image();
        im.onload = () => { IMG[k] = im; ok(); };
        im.src = staticFile(`refs/${k}.jpg`);
      })),
      document.fonts.load("900 60px Montserrat"),
      document.fonts.load("800 60px Montserrat"),
    ]).then(() => {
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
