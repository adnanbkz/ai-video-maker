import React from "react";
import { Composition } from "remotion";
import { DURATION, TcpPortada, TcpReel } from "./TcpReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TcpReel" component={TcpReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
    <Composition id="TcpPortada" component={TcpPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
