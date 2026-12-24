import React from "react";
import { Composition } from "remotion";
import { GrokReel, GrokThumb, DURATION } from "./GrokReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Grok" component={GrokReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
    <Composition id="GrokThumb" component={GrokThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
