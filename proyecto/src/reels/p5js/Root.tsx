import React from "react";
import { Composition } from "remotion";
import { DURATION, P5jsPortada, P5jsReel } from "./P5jsReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="P5jsReel" component={P5jsReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
    <Composition id="P5jsPortada" component={P5jsPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
