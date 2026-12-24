import React from "react";
import { Composition } from "remotion";
import { DURATION, IaCaseta } from "./IaCaseta";
export const Root: React.FC = () => (
  <Composition id="IaCaseta" component={IaCaseta} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
