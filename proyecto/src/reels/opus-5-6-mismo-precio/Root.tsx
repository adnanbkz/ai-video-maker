import React from "react";
import { Composition } from "remotion";
import { DURATION, OpusPrecio } from "./OpusPrecio";
export const Root: React.FC = () => (
  <Composition id="OpusPrecio" component={OpusPrecio} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
