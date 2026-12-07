import React from "react";
import { Composition } from "remotion";
import { LinuxReel, DURATION } from "./linux/LinuxReel";
import { LinuxThumb } from "./linux/Thumb";
export const RootLinux: React.FC = () => (
  <>
    <Composition id="Linux" component={LinuxReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil((DURATION + 0.3) * 30)} />
    <Composition id="LinuxThumb" component={LinuxThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
