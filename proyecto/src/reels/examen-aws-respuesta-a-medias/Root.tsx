import React from "react";
import { Composition } from "remotion";
import { DURATION, ExamenRazonar } from "./ExamenRazonar";
export const Root: React.FC = () => (
  <Composition id="ExamenRazonar" component={ExamenRazonar} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
