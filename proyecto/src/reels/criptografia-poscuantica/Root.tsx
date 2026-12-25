import React from "react";
import { Composition } from "remotion";
import { DURATION, Poscuantica } from "./Poscuantica";
export const Root: React.FC = () => (
  <Composition id="Poscuantica" component={Poscuantica} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
