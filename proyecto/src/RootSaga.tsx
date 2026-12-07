import React from "react";
import { Composition } from "remotion";
import { SagaReel, DURATION } from "./saga/SagaReel";
import { SagaThumb } from "./saga/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Saga" component={SagaReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="SagaThumb" component={SagaThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
