import React from "react";
import { Composition } from "remotion";
import { DURATION, TartaPasteleros } from "./TartaPasteleros";
export const Root: React.FC = () => (
  <Composition id="TartaPasteleros" component={TartaPasteleros} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
