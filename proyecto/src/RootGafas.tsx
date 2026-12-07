import React from "react";
import { Composition } from "remotion";
import { GafasReel, DURATION } from "./gafas/GafasReel";
import { GafasThumb } from "./gafas/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Gafas" component={GafasReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="GafasThumb" component={GafasThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
