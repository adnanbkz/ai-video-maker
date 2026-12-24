import React from "react";
import { Composition } from "remotion";
import { CandadoRsa, DURATION } from "./CandadoRsa";
export const Root: React.FC = () => (
  <Composition id="CandadoRsa" component={CandadoRsa} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
