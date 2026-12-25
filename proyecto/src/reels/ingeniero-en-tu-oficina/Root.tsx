import React from "react";
import { Composition } from "remotion";
import { DURATION, IngenieroOficina } from "./IngenieroOficina";
export const Root: React.FC = () => (
  <Composition id="IngenieroOficina" component={IngenieroOficina} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
