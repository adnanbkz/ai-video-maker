import React from "react";
import { Composition } from "remotion";
import { Mac16Reel, END } from "./mac16/Mac16Reel";
import { Mac16Thumb } from "./mac16/Thumb";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Mac16" component={Mac16Reel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="Mac16Thumb" component={Mac16Thumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
