import React from "react";
import { Composition } from "remotion";
import { DockerReel, DURATION } from "./docker/DockerReel";
import { DockerThumb } from "./docker/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Docker" component={DockerReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="DockerThumb" component={DockerThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
