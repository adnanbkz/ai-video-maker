import React from "react";
import { Composition } from "remotion";
import { AppleWatchReel, DURATION } from "./AppleWatchReel";
import { AppleWatchThumb } from "./Thumb";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AppleWatch" component={AppleWatchReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="AppleWatchThumb" component={AppleWatchThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
