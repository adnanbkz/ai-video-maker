import React from "react";
import { Composition } from "remotion";
import { DURATION, ExamenNaranjas } from "./ExamenNaranjas";
export const Root: React.FC = () => (
  <Composition id="ExamenNaranjas" component={ExamenNaranjas} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
