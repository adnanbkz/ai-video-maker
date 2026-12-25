import React from "react";
import { Composition } from "remotion";
import { BecarioIa, DURATION } from "./BecarioIa";
export const Root: React.FC = () => (
  <Composition id="BecarioIa" component={BecarioIa} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
