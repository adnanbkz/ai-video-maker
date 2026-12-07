import React from "react";
import { Composition } from "remotion";
import { NemotronReel, DURATION } from "./nemotron/NemotronReel";
import { NemotronThumb } from "./nemotron/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Nemotron" component={NemotronReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="NemotronThumb" component={NemotronThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
