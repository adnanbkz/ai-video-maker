import React from "react";
import { Composition } from "remotion";
import { DURATION, ZipPortada, ZipReel } from "./ZipReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Zip" component={ZipReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="ZipPortada" component={ZipPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
