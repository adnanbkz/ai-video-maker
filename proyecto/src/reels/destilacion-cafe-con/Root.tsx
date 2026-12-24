import React from "react";
import { Composition } from "remotion";
import { DURATION, Destilacion } from "./Destilacion";
export const Root: React.FC = () => (
  <Composition id="Destilacion" component={Destilacion} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
