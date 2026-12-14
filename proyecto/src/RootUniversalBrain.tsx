import React from "react";
import { Composition } from "remotion";
import { UniversalBrainReel, DURATION } from "./universalbrain/UniversalBrainReel";
export const Root: React.FC = () => (
  <>
    <Composition id="UniversalBrain" component={UniversalBrainReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
  </>
);
