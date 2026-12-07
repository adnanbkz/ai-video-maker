import React from "react";
import { Composition } from "remotion";
import { SignalReel, END } from "./signal/SignalReel";
import { SignalThumb } from "./signal/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Signal" component={SignalReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="SignalThumb" component={SignalThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
