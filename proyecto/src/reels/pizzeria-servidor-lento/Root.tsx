import React from "react";
import { Composition } from "remotion";
import { DURATION, PizzeriaCola } from "./PizzeriaCola";
export const Root: React.FC = () => (
  <Composition id="PizzeriaCola" component={PizzeriaCola} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
