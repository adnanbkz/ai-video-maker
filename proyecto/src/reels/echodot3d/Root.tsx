import React from "react";
import { Composition } from "remotion";
import { DURATION, EchoDot3DPortada, EchoDot3DReel } from "./EchoDot3DReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EchoDot3DReel" component={EchoDot3DReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
    <Composition id="EchoDot3DPortada" component={EchoDot3DPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
