import React from "react";
import { Composition } from "remotion";
import { DURATION, ModeloPcPortada, ModeloPcReel } from "./ModeloPcReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ModeloPc" component={ModeloPcReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="ModeloPcPortada" component={ModeloPcPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
