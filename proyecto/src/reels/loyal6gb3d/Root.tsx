import React from "react";
import { Composition } from "remotion";
import { Loyal3DReel, Loyal3DThumb, DURATION } from "./Loyal3DReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Loyal6GB3D" component={Loyal3DReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
    {/* se saca el fotograma 98 (los 6 cubos cian sobre la gráfica) */}
    <Composition id="Loyal6GB3DThumb" component={Loyal3DThumb} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
);
