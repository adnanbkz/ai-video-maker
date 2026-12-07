import React from "react";
import { Composition } from "remotion";
import { GemmaReel, DURATION } from "./gemma/GemmaReel";
import { GemmaThumb } from "./gemma/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Gemma" component={GemmaReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="GemmaThumb" component={GemmaThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
