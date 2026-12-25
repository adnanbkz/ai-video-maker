import React from "react";
import { Composition } from "remotion";
import { FileeReel, FileeThumb, END } from "./FileeReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Filee" component={FileeReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="FileeThumb" component={FileeThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
