import React from "react";
import { Composition } from "remotion";
import { DURATION, UberCoche } from "./UberCoche";
export const Root: React.FC = () => (
  <Composition id="UberCoche" component={UberCoche} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
