import React from "react";
import { Composition } from "remotion";
import { RocVideo, DURATION } from "./roc/RocVideo";
export const Root: React.FC = () => (
  <>
    <Composition id="Roc" component={RocVideo} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1920} height={1080} />
  </>
);
