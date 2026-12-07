import { useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { CanvasReel } from "../kit/CanvasReel";
import { IMG, REFS, SCENES } from "./scenes";
import timing from "../influencers.timing.json";

// Las capturas de referencia se cargan antes de dibujar el primer fotograma
const loadRefs = () =>
  Promise.all(
    REFS.map(
      (k) =>
        new Promise<void>((ok, ko) => {
          if (IMG[k]) return ok();
          const im = new Image();
          im.onload = () => {
            IMG[k] = im;
            ok();
          };
          im.onerror = ko;
          im.src = staticFile(`refs/${k}.jpg`);
        }),
    ),
  );

export const InfluencersReel: React.FC = () => {
  const [ready, setReady] = useState(() => REFS.every((k) => IMG[k]));
  useState(() => {
    if (ready) return;
    const h = delayRender("capturas");
    loadRefs().then(() => {
      setReady(true);
      continueRender(h);
    });
  });
  if (!ready) return null;
  return <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/influencers.wav" />;
};
