import React from "react";
import { Composition } from "remotion";
import { DURATION, Tcp2DPortada, Tcp2DReel } from "./Tcp2DReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Tcp2D" component={Tcp2DReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="Tcp2DPortada" component={Tcp2DPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
