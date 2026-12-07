import React from "react";
import { Composition } from "remotion";
import { UnslopReel, DURATION } from "./unslop/UnslopReel";
import { UnslopThumb } from "./unslop/Thumb";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Unslop" component={UnslopReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="UnslopThumb" component={UnslopThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
