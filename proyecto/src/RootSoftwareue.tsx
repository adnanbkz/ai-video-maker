import React from "react";
import { Composition } from "remotion";
import { SoftReel, SoftThumb, DURATION as dur } from "./softwareue/SoftReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SoftwareUE" component={SoftReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="SoftwareUEThumb" component={SoftThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
