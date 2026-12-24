import React from "react";
import { Composition } from "remotion";
import { BolsaTres, DURATION } from "./BolsaTres";
export const Root: React.FC = () => (
  <Composition id="BolsaTres" component={BolsaTres} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
