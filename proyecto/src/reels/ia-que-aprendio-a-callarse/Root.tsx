import React from "react";
import { Composition } from "remotion";
import { DURATION, IaCallada } from "./IaCallada";
export const Root: React.FC = () => (
  <Composition id="IaCallada" component={IaCallada} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
