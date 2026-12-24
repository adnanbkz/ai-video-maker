import React from "react";
import { Composition } from "remotion";
import { DURATION, FotoCuadraditos } from "./FotoCuadraditos";
export const Root: React.FC = () => (
  <Composition id="FotoCuadraditos" component={FotoCuadraditos} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
