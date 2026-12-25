import React from "react";
import { Composition } from "remotion";
import { DURATION, Singularidad } from "./Singularidad";
export const Root: React.FC = () => (
  <Composition id="Singularidad" component={Singularidad} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
