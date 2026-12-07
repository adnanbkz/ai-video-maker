import React from "react";
import { Composition } from "remotion";
import { RamReel, DURATION } from "./ramb/RamReel";
import { RamThumb } from "./ramb/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="RamBaja" component={RamReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="RamBajaThumb" component={RamThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
