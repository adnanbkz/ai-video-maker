import React from "react";
import { Composition } from "remotion";
import { Boris2Portada, Boris2Reel, DURATION } from "./Boris2Reel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Boris2" component={Boris2Reel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="Boris2Portada" component={Boris2Portada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
