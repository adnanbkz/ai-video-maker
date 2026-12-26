import React from "react";
import { Composition } from "remotion";
import { SistemasReel, SistemasThumb, DURATION } from "./SistemasReel";
export const Root: React.FC = () => (
  <>
    <Composition id="SistemasDiseno" component={SistemasReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
    <Composition id="SistemasDisenoThumb" component={SistemasThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
