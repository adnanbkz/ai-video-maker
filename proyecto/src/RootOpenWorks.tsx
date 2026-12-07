import React from "react";
import { Composition } from "remotion";
import { OpenWorksReel, END } from "./openworks/OpenWorksReel";
import { OpenWorksThumb } from "./openworks/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="OpenWorks" component={OpenWorksReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="OpenWorksThumb" component={OpenWorksThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
