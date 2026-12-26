import React from "react";
import { Composition } from "remotion";
import { AdaPortada, AdaReel, DURATION } from "./AdaReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ada" component={AdaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="AdaPortada" component={AdaPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
