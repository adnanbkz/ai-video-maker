import React from "react";
import { Composition } from "remotion";
import { DURATION, ElitistaPortada, ElitistaReel } from "./ElitistaReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Elitista" component={ElitistaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="ElitistaPortada" component={ElitistaPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
