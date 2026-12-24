import React from "react";
import { Composition } from "remotion";
import { DURATION, EchoDotPortada, EchoDotReel } from "./EchoDotReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EchoDotReel" component={EchoDotReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
    <Composition id="EchoDotPortada" component={EchoDotPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
