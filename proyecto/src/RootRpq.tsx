import React from "react";
import { Composition } from "remotion";
import { RpqReel, END } from "./rpq/RpqReel";
import { RpqThumb } from "./rpq/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Rpq" component={RpqReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="RpqThumb" component={RpqThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
