import React from "react";
import { Composition } from "remotion";
import { DURATION, GpuUnlockReel, GpuUnlockThumb } from "./GpuUnlockReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GpuUnlock" component={GpuUnlockReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="GpuUnlockThumb" component={GpuUnlockThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
