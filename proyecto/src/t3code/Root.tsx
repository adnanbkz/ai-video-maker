import React from "react";
import { Composition } from "remotion";
import { T3Reel, END } from "./T3Reel";
import { T3Thumb } from "./Thumb";
export const T3Root: React.FC = () => (
  <>
    <Composition id="T3Code" component={T3Reel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="T3Thumb" component={T3Thumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
