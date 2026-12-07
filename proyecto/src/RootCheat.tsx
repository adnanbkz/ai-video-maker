import React from "react";
import { Composition } from "remotion";
import { CheatReel, END } from "./cheat/CheatReel";
import { CheatThumb } from "./cheat/Thumb";
import { CheatReelAdnan, END as END_A } from "./cheat/CheatReelAdnan";
export const Root: React.FC = () => (
  <>
    <Composition id="Cheat" component={CheatReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="CheatAdnan" component={CheatReelAdnan} durationInFrames={Math.ceil(END_A * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="CheatThumb" component={CheatThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
